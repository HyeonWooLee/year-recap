#!/usr/bin/env node
// Year-recap end-to-end check with invented people. Usage: node e2e.mjs <year-recap folder> <scratch folder>
// Plants phrases with known counts in two invented accounts, runs gather/report/rank/tally/handoff, and compares every number with the planted truth.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const [skill, W] = process.argv.slice(2).map(p => path.resolve(p)), S = path.join(skill, 'scripts'); const { cards } = await import(path.join(S, 'totals.mjs'));
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W, { recursive: true });
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, pick = a => a[Math.floor(rnd() * a.length)];
const run = (s, ...a) => { const r = spawnSync(process.execPath, [path.join(S, s), ...a], { encoding: 'utf8' }); return { out: r.stdout, err: r.stderr, code: r.status }; };
const ok = (s, ...a) => { const r = run(s, ...a); assert.equal(r.code, 0, `${s} ${a.join(' ')}\n${r.err}`); return r.out; };
const J = (...a) => JSON.parse(ok(...a));
let passed = 0, failed = 0; const check = (name, f) => { try { f(); passed++; console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n').slice(0, 12).join('\n     ')); } };

const PLANT = {
  phrases: { '아무튼': ['아무튼 이 문단부터 보자', '아무튼 표로 뽑아'], '살짝': ['살짝 제목이 심심해', '색이 살짝 어두워'], '괜찮은 것 같아': ['첫 문장은 짧은 게 괜찮은 것 같아', '파란색이 괜찮은거 같아'], '딱 하나만': ['딱 하나만 더 고르자'] },
  asks: { '줄여줘': ['세 줄로 줄여줘', '제목 좀 줄여 줘'], '골라줘': ['초안 골라줘', '하나 골라 줄래'], '세어봐': ['비슷한 사례 세어봐'] },
  worry: { '제목 정하기': ['제목을 뭘로 할까?'], '순서 바꾸기': ['순서를 바꿔야 할까?'], '색 고르기': ['색은 무엇으로 고를까?'] },
  words: { '캐러셀': ['캐러셀 간격 줄여'], '발효종': ['발효종 사진 넣어'], '리텐션': ['리텐션 그래프 그려'] },
  swears: { '젠장': ['젠장 또 틀렸네'], '아 미치겠네': ['아 미치겠네 왜 안 되지'], '왜 이래': ['버튼이 왜 이래'] },
};
const RE = { '아무튼': '아무튼', '살짝': '살짝', '괜찮은 것 같아': '괜찮은 ?(것|거) ?같', '딱 하나만': '딱 하나만', '줄여줘': '줄여 ?(줘|줄래)', '골라줘': '골라 ?(줘|줄래)', '세어봐': '세어 ?봐', '제목 정하기': '제목.*할까', '순서 바꾸기': '순서.*할까', '색 고르기': '색은.*고를까', '캐러셀': '캐러셀', '발효종': '발효종', '리텐션': '리텐션', '젠장': '젠장', '아 미치겠네': '미치겠', '왜 이래': '왜 ?이래' };
const COUNT = { 회사: { '아무튼': 60, '살짝': 31, '괜찮은 것 같아': 22, '딱 하나만': 9, '줄여줘': 40, '골라줘': 25, '세어봐': 12, '제목 정하기': 11, '순서 바꾸기': 7, '색 고르기': 4, '캐러셀': 18, '발효종': 3, '리텐션': 14, '젠장': 8, '아 미치겠네': 5, '왜 이래': 6 },
  개인: { '아무튼': 12, '살짝': 44, '괜찮은 것 같아': 35, '딱 하나만': 6, '줄여줘': 10, '골라줘': 33, '세어봐': 15, '제목 정하기': 3, '순서 바꾸기': 9, '색 고르기': 8, '캐러셀': 5, '발효종': 21, '리텐션': 4, '젠장': 3, '아 미치겠네': 9, '왜 이래': 4 } };
const FILL = ['문단 간격 넓혀', '다음 단계로 가자', '저장했어', '링크 바꿨어', '글자 크기 키워', '배경은 흰색으로', '두 번째 안으로', '여백이 좁아', '사진 순서 맞춰', '표 머리글 굵게'];
const PROJ = { 회사: ['newsletter', 'landing', 'metrics'], 개인: ['bakery-map', 'recipes', 'newsletter'] };
const at = (m, d, h, mi = 0) => Date.UTC(2026, m - 1, d, h - 9, mi); // Seoul clock
const make = who => {
  const says = []; let n = 0;
  for (const [k, g] of Object.entries(PLANT)) for (const [name, forms] of Object.entries(g)) for (let i = 0; i < COUNT[who][name]; i++) says.push({ say: forms[i % forms.length], late: k == 'words' });
  for (let i = 0; i < 160; i++) says.push({ say: pick(FILL) });
  return says.map(s => { n++; const m = s.late ? 3 + Math.floor(rnd() * 9) : 1 + Math.floor(rnd() * 12); return { t: at(m, 1 + Math.floor(rnd() * 24), 9 + Math.floor(rnd() * 13), n % 60) + n * 7, say: s.say, p: pick(PROJ[who]) }; }).sort((a, b) => a.t - b.t);
};
const TITLES = { 회사: [['여름 특집호 초안', 5, 6, 8], ['가격표 화면', 2, 1, 5], ['가격표 화면 수정', 7, 20, 3], ['구독 지표 정리', 3, 3, 4]], 개인: [['발효종 키우기', 4, 2, 6], ['여름 특집호 사진', 8, 9, 4], ['빵집 지도 만들기', 1, 12, 5]] };
const write = who => {
  const all = make(who), dir = path.join(W, who); fs.mkdirSync(dir, { recursive: true });
  const cc = all.filter((_, i) => i % 3), web = all.filter((_, i) => i % 3 == 0);
  const row = r => JSON.stringify({ display: r.say, pastedContents: {}, timestamp: r.t, project: '/Users/x/dev/' + r.p, ...(r.t > at(6, 1, 0) || r.p == 'newsletter' ? { sessionId: `${who}-${r.p}-${new Date(r.t + 324e5).toISOString().slice(0, 10)}` } : {}) });
  const noise = [ { say: '/compact', t: at(3, 2, 10), p: 'x' }, { say: '작년에 아무튼 한 말', t: Date.UTC(2025, 5, 1), p: 'x' }, { say: '아무튼 '.repeat(300), t: at(3, 3, 10), p: 'newsletter' }, { say: '비밀작전 아무튼 회의록', t: at(3, 4, 10), p: 'newsletter' }, { say: '치과 병원 예약할까?', t: at(3, 5, 10), p: 'newsletter' }, { say: '<command-name>x</command-name>', t: at(3, 6, 10), p: 'x' }, { say: '[Pasted text #1 +30 lines]', t: at(3, 7, 10), p: 'newsletter' }, { say: '새해 첫날 새벽', t: at(1, 1, 0, 30), p: 'newsletter' } ];
  fs.writeFileSync(path.join(dir, 'history.jsonl'), [...cc, ...noise.map(r => ({ ...r, t: r.t + (who == '개인' ? 864e5 : 0) })).filter(r => who == '회사' || !r.say.includes('비밀'))].map(row).join('\n') + '\n{broken\n');
  const T = TITLES[who], conv = T.map(([name, m, d], i) => ({ uuid: `${who}-c${i}`, name, created_at: new Date(at(m, d, 10)).toISOString(), chat_messages: [] })); conv.push({ uuid: who + '-null', name: null, created_at: new Date(at(9, 9, 9)).toISOString(), chat_messages: [{ sender: 'human', text: '제목 없는 대화', created_at: new Date(at(9, 9, 9)).toISOString() }, { sender: 'assistant', text: '아무튼 아무튼 아무튼', created_at: new Date(at(9, 9, 9)).toISOString() }] });
  web.forEach((r, i) => { const c = conv[i % T.length]; c.chat_messages.push({ sender: 'human', text: i % 2 ? r.say : '', content: [{ type: 'text', text: r.say }], created_at: new Date(r.t).toISOString() }); });
  fs.writeFileSync(path.join(dir, 'conversations.json'), JSON.stringify(conv)); return all.length;
};
const sizes = Object.fromEntries(['회사', '개인'].map(w => [w, write(w)]));
const src = w => ['--history', path.join(W, w, 'history.jsonl'), '--export', path.join(W, w, 'conversations.json')], base = ['--year', '2026', '--tz', 'Asia/Seoul', '--skip', '비밀작전'];
const groups = (dir, pick2 = () => true) => { for (const [k, g] of Object.entries(PLANT)) fs.writeFileSync(path.join(dir, k + '.tsv'), Object.keys(g).filter(pick2).map(n => `${n}\t${RE[n]}`).join('\n') + '\n'); fs.writeFileSync(path.join(dir, 'longest.titles.tsv'), '여름 특집호\t여름 특집호\n가격표 화면\t가격표\n빵집 지도\t빵집 지도\n'); };
const labels = { newsletter: '뉴스레터', landing: '상세 페이지', metrics: '지표 보기', 'bakery-map': '빵집 지도', recipes: '요리법 찾기' };

const A = path.join(W, 'a'), B = path.join(W, 'b'), AB = path.join(W, 'ab'), H = path.join(W, 'recap-handoff-2026.json');
const g = J('count.mjs', 'gather', ...base, '--out', A, ...src('회사')); groups(A);
check('gather drops command, other year, skipped, automatic lines', () => { assert.equal(g.뺀것.명령, 1); assert.equal(g.뺀것.다른해, 1); assert.equal(g.뺀것.제외, 1); assert.equal(g.뺀것.자동, 1); });
check('Seoul new year dawn counts as Jan 1 of the year', () => assert.equal(g.처음, '2026-01-01'));
const dupes = g.뺀것.겹침; check('gather keeps every planted line except same-day repeats', () => assert.equal(g.말, sizes.회사 + 5 - dupes)); // dawn, long paste, clinic, pasted-text marker, untitled chat
const truth = (who, kind, R) => { for (const q of R) assert.ok(q.count <= COUNT[who][q.name] && q.count >= COUNT[who][q.name] * .8, `${q.name}: ${q.count}, planted ${COUNT[who][q.name]}`); };
check('rank finds planted counts', () => { for (const k of Object.keys(PLANT)) truth('회사', k, J('count.mjs', 'rank', '--out', A, path.join(A, k + '.tsv')).순위); });
check('report runs and hides private lines', () => { ok('count.mjs', 'report', '--out', A); const r = fs.readFileSync(path.join(A, 'report.json'), 'utf8'); JSON.parse(r); assert.ok(!/병원|치과|비밀작전/.test(r)); });
const lab = dir => { const seen = new Set(fs.readFileSync(path.join(dir, 'chats.tsv'), 'utf8').split('\n').slice(1).filter(Boolean).map(l => l.split('\t')[5])); fs.writeFileSync(path.join(dir, 'labels.tsv'), Object.entries(labels).filter(([k]) => seen.has(k)).map(([k, v]) => `제목:${k}\t${v}`).join('\n') + '\n'); }; lab(A);
check('tally has no unknown labels', () => { const t = J('count.mjs', 'tally', '--out', A, path.join(A, 'labels.tsv')); assert.deepEqual(t.못알아본줄, []); assert.ok(t.분류한대화 > 50); });

ok('handoff.mjs', 'add', H, '--out', A, '--label', '회사');
check('handoff holds no sentences or private words', () => { const t = fs.readFileSync(H, 'utf8'); assert.ok(!/비밀작전|병원|치과/.test(t)); });
check('same records under a second account are refused', () => { const r = run('count.mjs', 'gather', ...base, '--out', path.join(W, 'same'), ...src('회사'), '--handoff', H, '--label', '개인'); assert.equal(r.code, 2); assert.match(r.err, /이미 다 셌어요/); });
// 회사's skipped line is blocked by its mark
// second account also reads the first account's Claude Code file, as on a shared computer
const g2 = J('count.mjs', 'gather', '--year', '2026', '--tz', 'Asia/Seoul', '--out', B, ...src('개인'), '--history', path.join(W, '회사', 'history.jsonl'), '--handoff', H, '--label', '개인');
check('shared Claude Code lines and the line skipped earlier stay out', () => { assert.equal(g2.뺀것.다른계정, g.출처['claude-code'] + 2); // + the skipped line and the untitled chat that both exports hold
  const L = fs.readFileSync(path.join(B, 'says.jsonl'), 'utf8').split('\n').filter(l => l.includes('비밀작전')); assert.equal(L.length, 0); });
ok('handoff.mjs', 'groups', H, '--out', B); lab(B);
ok('handoff.mjs', 'add', H, '--out', B, '--label', '개인'); const once = ok('handoff.mjs', 'total', H); ok('handoff.mjs', 'add', H, '--out', B, '--label', '개인');
check('adding twice changes nothing', () => assert.equal(ok('handoff.mjs', 'total', H), once));
const T = JSON.parse(once), g3 = J('count.mjs', 'gather', ...base, '--out', AB, ...src('회사'), ...src('개인')); groups(AB); lab(AB);
for (const k of [...Object.keys(PLANT)]) check(`merged ${k} equals counting both at once`, () => { const m = J('count.mjs', 'rank', '--out', AB, path.join(AB, k + '.tsv')).순위, v = k == 'worry' ? '줄' : 'count', f = L => Object.fromEntries(L.map(q => [q.name, q]).sort()); const x = f(T.순위[k]), y = f(m); // counting at once also merges the same long line said in both accounts on one day
  const slack = g3.뺀것.겹침 - g2.뺀것.겹침; for (const n of Object.keys(y)) { assert.deepEqual([n, x[n].처음, x[n].마지막], [n, y[n].처음, y[n].마지막]); const d = x[n].count - y[n][v]; assert.ok(d >= 0 && d <= slack, `${n}: merged ${x[n].count}, at once ${y[n][v]}`); } });
check('merged longest equals counting both at once', () => { const m = J('count.mjs', 'rank', '--out', AB, path.join(AB, 'longest.titles.tsv')).순위; for (const q of m) { const z = T.순위.longest.find(p => p.name == q.name); assert.deepEqual([z.처음, z.마지막, z.가장긴쉼.날], [q.처음, q.마지막, q.가장긴쉼.날], q.name); } });
check('merged work equals counting both at once', () => { const t = J('count.mjs', 'tally', '--out', AB, path.join(AB, 'labels.tsv')).분야; assert.deepEqual(Object.fromEntries(T.순위.work.map(q => [q.name, q.count]).sort()), Object.fromEntries(Object.entries(t).sort())); });
check('drop removes a word everywhere', () => { const H2 = path.join(W, 'drop.json'); fs.copyFileSync(H, H2); ok('handoff.mjs', 'drop', H2, '젠장'); assert.ok(!fs.readFileSync(H2, 'utf8').includes('젠장')); });

// merged recap.json, taken from `total` the way references/accounts.md says
const card = (kind, foot) => ({ kind, items: T.순위[kind].slice(0, 7).map(q => kind == 'longest' ? { name: q.name, start: q.처음, end: q.마지막 } : { name: q.name, count: q.count }), foot, evidence: 'handoff total' }), span = '1월 1일부터 12월 24일까지', all = `두 계정에서 한 말 ${T.합계.말.toLocaleString('en-US')}마디에서 셌어요`;
fs.writeFileSync(path.join(W, 'recap.json'), JSON.stringify({ year: 2026, cover: { lines: ['Seven things from my year', 'Jan 1 to Dec 24'] }, cards: [card('phrases', [all, span]), card('asks', [all, span]), card('work', [`대화 ${T.합계.분류한대화}개를 분야로 나눠 셌어요`, span]), card('longest', ['처음과 마지막으로 이야기한 날 사이예요', span]), card('words', ['2월부터 처음 나온 말이에요', span]), card('worry', ['같은 고민으로 물은 말을 묶어 셌어요', span]), card('swears', [all, span])] }, null, 1));
check('page builds from the merged ranking', () => assert.match(ok('make.mjs', path.join(W, 'recap.json'), path.join(W, 'out'), '--page'), /8장/));
const colour = d => /const THEME0='(\w+)'/.exec(fs.readFileSync(path.join(W, d, 'index.html'), 'utf8'))[1], page = (d, ...a) => { ok('make.mjs', path.join(W, 'recap.json'), path.join(W, d), '--page', ...a); return colour(d); };
check('a new folder gets a random colour', () => assert.ok(new Set(Array.from({ length: 16 }, (_, i) => page('c' + i))).size > 1));
check('making it again keeps the colour, --theme changes it for good', () => { const a = page('c0'); for (let i = 0; i < 6; i++) assert.equal(page('c0'), a); const b = a == 'moss' ? 'dawn' : 'moss'; assert.equal(page('c0', '--theme', b), b); assert.equal(page('c0'), b); });
// invented Codex home: old and new line shapes, an editor wrapper, a fork, a scripted run, a subagent, a compressed file and a leftover history line
const CX = path.join(W, 'codex'), cid = n => `01a00000-0000-7000-8000-00000000000${n}`, iso = (d, s = 0) => new Date(at(5, d, 10) + s * 1000).toISOString();
const old = (d, s, message) => ({ timestamp: iso(d, s), type: 'event_msg', payload: { type: 'user_message', message } }), now = (d, s, text) => ({ timestamp: iso(d, s), type: 'event_msg', payload: { type: 'item_completed', item: { type: 'UserMessage', content: [{ type: 'text', text }] } } });
const roll = (sub, n, d, meta, L, zst) => { const dir = path.join(CX, sub); fs.mkdirSync(dir, { recursive: true }); const t = [{ timestamp: iso(d), type: 'session_meta', payload: { id: cid(n), cwd: '/Users/x/dev/teapot', source: 'cli', ...meta } }, { timestamp: iso(d), type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: '<environment_context>' }] } }, ...L].map(r => JSON.stringify(r)).join('\n') + '\n{broken'; fs.writeFileSync(path.join(dir, `rollout-2026-05-0${d}T10-00-00-${cid(n)}.jsonl` + (zst ? '.zst' : '')), zst ? zlib.zstdCompressSync(Buffer.from(t)) : t); }, day = d => `sessions/2026/05/0${d}`;
roll(day(1), 1, 1, {}, [old(1, 1, '살짝 줄여줘'), now(1, 1, '살짝 줄여줘'), old(1, 60, '# Context from my IDE setup:\n\n## Open tabs:\n- a.md\n\n## My request for Codex:\n아무튼 가자')]);
roll(day(2), 2, 2, { forked_from_id: cid(1) }, [old(2, 1, '살짝 줄여줘'), old(2, 1, '# Context from my IDE setup:\n\n## Open tabs:\n- a.md\n\n## My request for Codex:\n아무튼 가자'), now(2, 90, '갈라서 한 말')]);
roll(day(3), 3, 3, { source: 'exec' }, [now(3, 1, '스크립트가 한 말')]); roll(day(3), 4, 3, { source: { subagent: { thread_spawn: { parent_thread_id: cid(1), depth: 1 } } } }, [now(3, 2, '나눠 맡긴 말')]);
const Z = !!zlib.zstdCompressSync; roll('archived_sessions', 5, 4, {}, [old(4, 1, '보관한 말')], Z);
fs.writeFileSync(path.join(CX, 'history.jsonl'), [[1, 1, '살짝 줄여줘'], [6, 5, '지워진 대화의 말']].map(([n, d, text]) => JSON.stringify({ session_id: cid(n), ts: at(5, d, 10) / 1000, text })).join('\n') + '\n');
check('Codex: only what the person typed, each once', () => { const O = path.join(W, 'cx'), q = J('count.mjs', 'gather', '--year', '2026', '--tz', 'Asia/Seoul', '--out', O, '--codex', CX), L = fs.readFileSync(path.join(O, 'says.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)); assert.deepEqual(L.map(r => r.say), ['살짝 줄여줘', '아무튼 가자', '갈라서 한 말', '보관한 말', '지워진 대화의 말']); assert.deepEqual(q.출처, { codex: 5 }); assert.equal(q.뺀것.자동, 2); assert.equal(L[0].where, 'teapot'); });
check('a missing Codex folder stops with a plain message', () => { const r = run('count.mjs', 'gather', '--year', '2026', '--out', path.join(W, 'cx2'), '--codex', path.join(W, 'nope')); assert.equal(r.code, 2); assert.match(r.err, /코덱스 기록 자리가 없어요/); });
check('the same export message in two files counts once', () => { const c = [{ uuid: 'c', name: '빵', created_at: iso(1), chat_messages: [{ uuid: 'm1', sender: 'human', text: '줄여줘', created_at: iso(1) }, { uuid: 'm2', sender: 'human', text: '줄여줘', created_at: iso(1, 50) }] }], F = [1, 2].map(n => { const f = path.join(W, `part${n}.json`); fs.writeFileSync(f, JSON.stringify(c)); return ['--export', f]; }).flat(); assert.equal(J('count.mjs', 'gather', '--year', '2026', '--tz', 'Asia/Seoul', '--out', path.join(W, 'two'), ...F).말, 2); });
// an invented home folder: two Claude Code folders, desktop app and scripted sessions, Codex, a zipped export and a zip that is something else
const HM = path.join(W, 'home'), put = (f, L) => { const p = path.join(HM, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof L == 'string' ? L : L.map(r => JSON.stringify(r)).join('\n') + '\n'); };
const line = (d, sessionId, content, x = {}) => ({ type: 'user', message: { role: 'user', content }, timestamp: iso(d), sessionId, cwd: '/Users/x/dev/kettle', entrypoint: 'claude-desktop', ...x });
const term = [{ display: '터미널 말', timestamp: at(5, 1, 9), project: '/Users/x/dev/cup', sessionId: 's1' }]; put('.claude/history.jsonl', term); put('.claude-work/history.jsonl', [...term, { display: '다른 폴더 말', timestamp: at(5, 1, 10), project: '/Users/x/dev/cup', sessionId: 's2' }]);
put('.claude/projects/p/s1.jsonl', [line(1, 's1', '터미널 말', { entrypoint: 'cli' })]); put('.claude/projects/p/s3.jsonl', [line(6, 's3', '앱에서 한 말'), line(6, 's3', [{ type: 'text', text: '그림과 한 말' }, { type: 'image' }], { timestamp: iso(6, 9) }), line(6, 's3', [{ type: 'tool_result', content: '도구' }]), line(6, 's3', '숨은 말', { isMeta: true }), line(6, 's3', '곁가지 말', { isSidechain: true })]); put('.claude/projects/p/s4.jsonl', [line(7, 's4', '스크립트 말', { entrypoint: 'sdk-cli' })]);
fs.cpSync(CX, path.join(HM, '.codex'), { recursive: true }); put('Downloads/x/conversations.json', JSON.stringify([{ uuid: 'c', name: '빵', created_at: iso(8), chat_messages: [{ uuid: 'm9', sender: 'human', text: '채팅에서 한 말', created_at: iso(8) }] }])); put('Downloads/x/other.txt', 'x');
for (const [z, f] of [['data [1].zip', 'conversations.json'], ['other.zip', 'other.txt']]) spawnSync('zip', ['-qj', path.join(HM, 'Downloads', z), path.join(HM, 'Downloads/x', f)]);
check('--auto finds every record on the computer, each line once', () => { const O = path.join(W, 'auto'), r = spawnSync(process.execPath, [path.join(S, 'count.mjs'), 'gather', '--year', '2026', '--tz', 'Asia/Seoul', '--out', O, '--auto'], { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: HM } }); assert.equal(r.status, 0, r.stderr); assert.deepEqual(JSON.parse(r.stdout).출처, { 'claude-code': 4, codex: 5, 'claude.ai': 1 }); const L = fs.readFileSync(path.join(O, 'says.jsonl'), 'utf8'); for (const w of ['터미널 말', '다른 폴더 말', '앱에서 한 말', '그림과 한 말', '채팅에서 한 말']) assert.equal(L.split(w).length, 2, w); assert.ok(!/스크립트|숨은|곁가지|도구/.test(L)); });
// totals: days, chats and tokens
const tot = dir => JSON.parse(ok('count.mjs', 'totals', '--out', dir)).cards, said = dir => fs.readFileSync(path.join(dir, 'says.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
check('totals counts every day and chat', () => { const L = said(A), [d, c] = tot(A), n = {}; for (const r of L) n[r.d] = (n[r.d] ?? 0) + 1; assert.deepEqual(d.days, n); assert.deepEqual(Object.keys(c.minutes), Object.keys(d.days)); });
check('time: short gaps count, long ones add five minutes, side-by-side chats once', () => { const raw = (k, L) => { const H = path.join(W, k), O = path.join(H, 'out'); fs.mkdirSync(path.join(H, '.claude'), { recursive: true }); fs.writeFileSync(path.join(H, '.claude/history.jsonl'), L.map(([t, sessionId], i) => JSON.stringify({ display: `말 ${i}`, timestamp: t, project: '/x', sessionId })).join('\n') + '\n'); const go = (...a) => { const r = spawnSync(process.execPath, [path.join(S, 'count.mjs'), ...a], { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: H } }); assert.equal(r.status, 0, r.stderr); return r.stdout; }; go('gather', '--year', '2026', '--tz', 'Asia/Seoul', '--out', O, '--auto'); return JSON.parse(go('totals', '--out', O, '--raw')); };
  const p = raw('time', [[at(12, 20, 9), 'a'], [at(12, 20, 9, 5), 'b'], [at(12, 20, 9, 10), 'a'], [at(12, 20, 11), 'b'], [at(12, 21, 9), 'a'], [at(12, 21, 9, 30), 'a']]); assert.deepEqual(p.days, { '2026-12-20': [4, 20], '2026-12-21': [2, 35] }); assert.equal(p.timed, true); assert.equal(raw('flat', [0, 1, 2].map(() => [at(12, 20, 9), 'a'])).timed, false); });
check('no message times: the chats page shows the number of chats', () => { const c = cards({ days: Object.fromEntries([1, 2, 3, 4, 5].map(d => [`2026-12-0${d}`, [2, 5]])), chats: 7, timed: false, tokens: [] })[1]; assert.equal(c.count, 7); assert.equal(c.minutes, undefined); });
check('merged totals equal counting both at once', () => { const [d, c] = T.총합카드, [x, y] = tot(AB), slack = g3.뺀것.겹침 - g2.뺀것.겹침; assert.deepEqual(Object.keys(d.days).sort(), Object.keys(x.days).sort()); const z = Object.keys(d.days).reduce((s, k) => s + d.days[k] - x.days[k], 0); assert.ok(z >= 0 && z <= slack, `off by ${z}`); assert.deepEqual(Object.keys(c.minutes).sort(), Object.keys(y.minutes).sort()); });
const use = (day, id, n) => ({ type: 'assistant', timestamp: `2026-12-${day}T03:00:00.000Z`, requestId: 'r' + id, message: { id, model: 'm', usage: { input_tokens: n, output_tokens: 1, cache_creation_input_tokens: 2, cache_read_input_tokens: 3 } } }), tk = (day, v) => ({ timestamp: `2026-12-${day}T03:00:00.000Z`, type: 'event_msg', payload: { type: 'token_count', info: { total_token_usage: { total_tokens: v } } } });
check('tokens: old days from the stats file, newer ones from transcripts, each reply once', () => { const HT = path.join(W, 'tok'), w = (f, L) => { fs.mkdirSync(path.dirname(path.join(HT, f)), { recursive: true }); fs.writeFileSync(path.join(HT, f), typeof L == 'string' ? L : L.map(r => JSON.stringify(r)).join('\n') + '\n'); };
  w('.claude/history.jsonl', [{ display: '말', timestamp: at(12, 20, 9), project: '/x', sessionId: 's' }]); w('.claude/stats-cache.json', JSON.stringify({ firstSessionDate: '2025-02-01T00:00:00.000Z', lastComputedDate: '2026-12-20', countedBefore: '2026-12-21T00:00:00.000Z', dailyModelTokens: [{ date: '2025-12-31', tokensByModel: { m: 9e9 } }, { date: '2026-03-01', tokensByModel: { m: 1000, z: 500 } }, { date: '2026-12-20', tokensByModel: { m: 100 } }] }));
  w('.claude/projects/p/s.jsonl', [use(20, 'a', 7777), use(22, 'b', 10), use(22, 'b', 10)]); w('.claude/projects/p/s/subagents/x.jsonl', [use(23, 'c', 20)]); fs.cpSync(path.join(HT, '.claude'), path.join(HT, '.claude-copy'), { recursive: true });
  w(`.codex/sessions/2026/12/01/rollout-2026-12-01T10-00-00-${cid(7)}.jsonl`, [{ type: 'session_meta', payload: { id: cid(7) } }, tk('01', 100), tk('01', 100), tk('02', 250)]); w(`.codex/sessions/2026/12/02/rollout-2026-12-02T10-00-00-${cid(8)}.jsonl`, [{ type: 'session_meta', payload: { id: cid(8), forked_from_id: cid(7) } }, tk('02', 100), tk('02', 250), tk('03', 300)]);
  const O = path.join(W, 'tk'), r = spawnSync(process.execPath, [path.join(S, 'count.mjs'), 'gather', '--year', '2026', '--tz', 'Asia/Seoul', '--out', O, '--auto'], { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: HT } }); assert.equal(r.status, 0, r.stderr); const by = Object.fromEntries(JSON.parse(r.stdout).토큰.map(t => [t.id, t.n])); assert.deepEqual(Object.values(by).sort((a, b) => a - b), [300, 1600 + 16 + 26]); });
const RT = path.join(W, 'totals.json'), R0 = JSON.parse(fs.readFileSync(path.join(W, 'recap.json'), 'utf8')), three = [...tot(A), { kind: 'tokens', count: 3.21e9, from: '클로드 코드', evidence: 'x' }];
check('page builds with the three totals in front', () => { fs.writeFileSync(RT, JSON.stringify({ ...R0, cards: [...three, ...R0.cards] })); assert.match(ok('make.mjs', RT, path.join(W, 'out3'), '--page'), /11장/); });
check('chats without days stops with a plain message', () => { fs.writeFileSync(RT, JSON.stringify({ ...R0, cards: [three[1], ...R0.cards] })); const r = run('make.mjs', RT, path.join(W, 'out4'), '--page'); assert.equal(r.code, 1); assert.match(r.err, /함께한 날/); });
console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
