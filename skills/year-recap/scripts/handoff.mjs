#!/usr/bin/env node
// 여러 계정의 순위를 하나로 합친다. 대화는 넘기지 않고 이름과 횟수만 핸드오프 파일 하나에 담는다. 흐름은 references/accounts.md
//   node handoff.mjs add    recap-handoff-2026.json --out work --label 회사   이 계정이 센 것을 담기. 같은 이름으로 다시 부르면 그 계정 것만 바뀐다
//   node handoff.mjs show   recap-handoff-2026.json   넘어가는 이름과 말을 모두 보기
//   node handoff.mjs drop   recap-handoff-2026.json "말" "이름"   그 말이 든 것을 핸드오프에서 빼기
//   node handoff.mjs groups recap-handoff-2026.json --out work   앞 계정이 세던 묶음을 이 계정의 작업 폴더에 꺼내기
//   node handoff.mjs total  recap-handoff-2026.json   모든 계정을 합친 순위
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cards, sumUp } from './totals.mjs';
const ME = fileURLToPath(import.meta.url), die = m => { console.error(m); process.exit(2); };
export const KINDS = ['phrases', 'asks', 'longest', 'words', 'worry', 'swears'];
const key = s => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
// 말 하나의 표시. 빼 달라고 한 말의 표시도 담아서, 다른 계정이 같은 기록을 읽을 때 되살아나지 않게 한다. 시각까지 섞어 만들므로 표시에서 말을 되돌릴 수 없다. 두 계정이 같은 기록을 읽었는지 이것으로 안다
export const mark = r => crypto.createHash('sha256').update(r.t + '|' + r.say).digest('base64url').slice(0, 9);
const read = f => { let h; try { h = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { die(`핸드오프 파일을 못 읽었어요: ${f}`); } if (h.kind != 'recap-handoff' || h.version != 2) die('이 스킬이 만든 핸드오프 파일이 아니거나 옛 판이에요. 첫 계정에서 다시 만들어 주세요.'); return h; };
export const seen = (f, label, year, tz) => { const h = read(f); if (h.year != year) die(`이 핸드오프는 ${h.year}년 것이에요. --year ${h.year}로 맞춰 주세요.`); if (h.tz != tz) die(`첫 계정과 시간대가 달라요. --tz ${h.tz}로 맞춰 주세요.`); return seenIn(h, label); };

const run = () => {
  const A = process.argv.slice(2), cmd = A.shift(), opt = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A.splice(i, 2)[1]; }, out = opt('out') ?? 'work', label = opt('label'), file = A.shift() ?? die('쓰는 법: node handoff.mjs add | show | drop | groups | total 핸드오프.json (파일 첫머리를 보세요)'), F = n => path.join(out, n);
  const count = (...a) => JSON.parse(execFileSync(process.execPath, [path.join(path.dirname(ME), 'count.mjs'), ...a, '--out', out], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] })), save = h => fs.writeFileSync(file, JSON.stringify(h) + '\n'), tsv = k => [`${k}.tsv`, `${k}.titles.tsv`].filter(n => fs.existsSync(F(n)));
  if (cmd == 'add') {
    if (!label) die('--label로 그 사람이 알아볼 이름을 적어 주세요. 예: 회사, 개인'); if (/@/.test(label)) die('메일 주소 말고 회사, 개인처럼 적어 주세요.');
    const g = JSON.parse(fs.readFileSync(F('gather.json'), 'utf8')), h = fs.existsSync(file) ? read(file) : { kind: 'recap-handoff', version: 2, year: g.year, tz: g.tz, parts: [] }, says = fs.readFileSync(F('says.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)), had = seenIn(h, label);
    if (h.year != g.year || h.tz != g.tz) die(`핸드오프는 ${h.year}년, ${h.tz} 것인데 이 기록은 ${g.year}년, ${g.tz}예요. 맞춰서 다시 모아 주세요.`);
    if (says.some(r => !r.k)) die('옛 판으로 모은 기록이에요. gather부터 다시 해 주세요.');
    const twice = says.filter(r => had.has(r.k)).length; if (twice) die(`다른 계정에서 이미 센 말이 ${twice}마디 있어요. gather에 --handoff ${file} --label ${label}을 붙여 다시 모으고 다시 세어 주세요.`);
    const groups = {}; for (const k of KINDS) { const f = tsv(k); if (f.length > 1) die(`${f.join('과 ')}이 둘 다 있어요. 하나만 남겨 주세요.`); if (!f.length) continue; const res = Object.fromEntries(fs.readFileSync(F(f[0]), 'utf8').split('\n').filter(l => l.trim()).map(l => l.split('\t').map(s => s.trim()))), R = count('rank', F(f[0]), ...(k == 'longest' ? ['--spans'] : [])); groups[k] = { titles: R.titles, items: R.순위.map(q => ({ name: q.name, re: res[q.name], n: k == 'worry' ? q.줄 : q.count, a: q.처음, b: q.마지막, ...(q.구간 ? { spans: q.구간 } : {}) })) }; }
    const T = fs.existsSync(F('labels.tsv')) ? count('tally', F('labels.tsv')) : null; if (!T && !Object.keys(groups).length) die(`담을 순위가 없어요. ${KINDS.join('.tsv, ')}.tsv나 labels.tsv를 작업 폴더에 두고 불러 주세요.`);
    const part = { label, a: g.처음, b: g.마지막, says: says.filter(r => !r.long).length, chats: g.대화, from: g.출처, marks: [...says.map(r => r.k), ...JSON.parse(fs.readFileSync(F('left.json'), 'utf8'))].join(''), totals: count('totals', '--raw'), groups, work: T ? { n: T.분야, sorted: T.분류한대화 } : null, pool: count('pool') };
    h.parts = [...h.parts.filter(p => p.label != label), part]; save(h); console.log(`${file}: ${h.parts.map(p => `${p.label} ${p.says}마디`).join(', ')}. 넘기기 전에 show로 보여 주세요.`);
  } else if (cmd == 'show') {
    for (const p of read(file).parts) { console.log(`\n[${p.label}] ${p.a}~${p.b}, 말 ${p.says}마디, 대화 ${p.chats}개${p.totals ? ', 날마다 말과 대화의 수, 시간대마다 말의 수, 토큰 합계' : ''}`); for (const [k, g] of Object.entries(p.groups)) console.log(`${k}: ${g.items.filter(q => q.n).map(q => k == 'longest' ? `${q.name} ${q.a}~${q.b}` : `${q.name} ${q.n}`).join(', ')}`); if (p.work) console.log(`work: ${Object.entries(p.work.n).map(([k, n]) => `${k} ${n}`).join(', ')}`); console.log(`되풀이한 짧은 말 ${p.pool.says.length}개: ${p.pool.says.map(q => q[0]).join(' / ')}`); console.log(`대화 제목에 되풀이된 낱말 ${p.pool.titles.length}개: ${p.pool.titles.map(q => q[0]).join(' / ')}`); }
  } else if (cmd == 'drop') {
    const h = read(file), ks = A.map(key).filter(Boolean); if (!ks.length) die('뺄 말을 적어 주세요.'); let n = 0; const ok = t => { const bad = ks.some(k => key(t).includes(k)); n += bad; return !bad; };
    for (const p of h.parts) { for (const g of Object.values(p.groups)) g.items = g.items.filter(q => ok(q.name + ' ' + q.re)); if (p.work) p.work.n = Object.fromEntries(Object.entries(p.work.n).filter(([k]) => ok(k))); for (const k of ['says', 'titles']) p.pool[k] = p.pool[k].filter(q => ok(q[0])); } save(h); console.log(`${n}개를 뺐어요. add를 다시 부르면 되살아나니, 작업 폴더의 tsv에서도 지워 주세요.`);
  } else if (cmd == 'groups') {
    const h = read(file); fs.mkdirSync(out, { recursive: true }); for (const k of KINDS) { const m = new Map, t = h.parts.some(p => p.groups[k]?.titles); for (const p of h.parts) for (const q of p.groups[k]?.items ?? []) if (!m.has(q.name)) m.set(q.name, q.re); if (!m.size) continue; if (tsv(k).length) { console.log(`${k}: 작업 폴더에 이미 있어 그대로 뒀어요`); continue; } const f = `${k}${t ? '.titles' : ''}.tsv`; fs.writeFileSync(F(f), [...m].map(q => q.join('\t')).join('\n') + '\n'); console.log(`${f}: ${[...m.keys()].join(', ')}`); }
    const w = [...new Set(h.parts.flatMap(p => Object.keys(p.work?.n ?? {})))]; if (w.length) console.log(`labels.tsv에 쓸 분야 이름: ${w.join(', ')}`);
  } else if (cmd == 'total') {
    const h = read(file), P = h.parts, sum = f => P.reduce((a, p) => a + f(p), 0), R = {}; const gap = L => { let b = null, w = { 날: 0 }; for (const [d, e] of L.map(x => x.split('~')).sort()) { const g = b ? Math.round((Date.parse(d) - Date.parse(b)) / 864e5) : 0; if (g > w.날) w = { 날: g, 사이: `${b}~${d}` }; if (!b || e > b) b = e; } return w; };
    for (const k of KINDS) { const names = [...new Set(P.flatMap(p => (p.groups[k]?.items ?? []).map(q => q.name)))]; if (!names.length) continue; const titles = P.some(p => p.groups[k]?.titles);
      R[k] = names.map(name => { let n = 0, a = null, b = null; const each = {}, blank = [], rough = [], spans = []; for (const p of P) { const q = p.groups[k]?.items.find(q => q.name == name) ?? null; if (q) { n += q.n; each[p.label] = q.n; if (q.a && (!a || q.a < a)) a = q.a; if (q.b && (!b || q.b > b)) b = q.b; spans.push(...q.spans ?? []); continue; }
          // 그 계정이 세지 않은 이름. 되풀이한 말에 똑같은 말이 있으면 그 횟수를 쓴다
          const z = ['longest', 'worry'].includes(k) ? null : p.pool[titles ? 'titles' : 'says'].find(q => key(q[0]) == key(name)); if (z) { n += z[1]; each[p.label] = z[1]; rough.push(p.label); if (!a || z[2] < a) a = z[2]; } else blank.push(p.label); }
        return { name, count: n, 처음: a, 마지막: b, 계정별: each, ...(spans.length ? { 가장긴쉼: gap(spans) } : {}), ...(rough.length ? { 어림: rough } : {}), ...(blank.length ? { 못센계정: blank } : {}) }; }).filter(q => q.count).sort((x, y) => k == 'longest' ? Date.parse(y.마지막) - Date.parse(y.처음) - Date.parse(x.마지막) + Date.parse(x.처음) : y.count - x.count); }
    if (P.some(p => p.work)) { const m = {}; for (const p of P) for (const [k, n] of Object.entries(p.work?.n ?? {})) { m[k] ??= { name: k, count: 0, 계정별: {} }; m[k].count += n; m[k].계정별[p.label] = n; } R.work = Object.values(m).sort((a, b) => b.count - a.count); }
    console.log(JSON.stringify({ 해: h.year, 계정: P.map(p => ({ 이름: p.label, 말: p.says, 대화: p.chats, 처음: p.a, 마지막: p.b, 출처: p.from })), 합계: { 말: sum(p => p.says), 대화: sum(p => p.chats), 분류한대화: sum(p => p.work?.sorted ?? 0), 처음: P.map(p => p.a).sort()[0], 마지막: P.map(p => p.b).sort().at(-1) }, 순위: R, ...(P.every(p => p.totals) ? { 총합카드: cards(sumUp(P.map(p => p.totals))) } : {}) }, null, 1));
  } else die('쓰는 법: node handoff.mjs add | show | drop | groups | total 핸드오프.json (파일 첫머리를 보세요)');
};
const seenIn = (h, label) => new Set(h.parts.filter(p => p.label != label).flatMap(p => p.marks.match(/.{9}/g) ?? []));
if (process.argv[1] && fs.realpathSync(process.argv[1]) == ME) run();
