// recap.json의 내용을 표지와 카드의 글자 윤곽으로 바꾼다. 내용은 여기에 적지 않는다.
import { line, one, glyph, cjk, useLang } from './font.mjs';
import { lang } from './lang.mjs';
import { drawn, letter, width } from './letters.mjs';
import { totals } from './totals.mjs';
const I = '#0b0b0d', Wt = '#f3f2ee', O = '#ff4a1c', B = '#1b2bff', Y0 = 52, H0 = 494, X0 = 14, W0 = 332;
export class RecapError extends Error { }
const bad = (id, m) => { throw new RecapError(`[${id}] ${m}`); };
const r4 = v => Math.round(v * 1e4) / 1e4;
// ---------- 글자 놓기
let block = false; // 라틴 글자를 표지와 같은 글자로 그릴지
let L; // 지금 만드는 리캡의 언어. build가 정한다
const full = c => /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(c) || cjk(c);
export const bare = t => [...String(t)].filter(c => !/[\s.,·"'“”‘’…:;()[\]{}\-_/、。，：；・「」『』（）《》]/.test(c)).join('');
const mark = c => /['’.,-]/.test(c);
const wt = c => mark(c) ? .3 : /[?!？！]/.test(c) ? .7 : full(c) ? 1 : Math.min(1.1, Math.max(.36, glyph('big', c).adv / 720));
// 낱말 속 부호(don't, 3.2, peut-être)는 남기고 나머지 부호는 뺀다
const KEEP = /(?<=\p{L})['’-](?=\p{L})|(?<=\d)[.,](?=\d)/gu;
const SP = .24, seq = t => { const s = String(t).trim().replace(/\s+/g, ' '), k = new Set([...s.matchAll(KEEP)].map(m => m.index)); let i = 0; return [...s].filter(c => { const at = i; i += c.length; return c == ' ' || k.has(at) || bare(c); }); };
export const units = t => seq(t).reduce((s, c) => c == ' ' ? s : s + wt(c), 0);
// 큰 글자의 길이 한도. 한 자가 넓은 한글, 한자, 가나보다 라틴 글자는 더 많이 들어간다
const room = (t, wide, narrow) => [...t].some(full) ? wide : narrow;
// 글자마다 제 윤곽을 칸에 꽉 채운다. 부호와 작은 가나, 'ー', '一'은 늘이면 다른 글자가 되므로 제 자리와 크기를 지킨다
const frame = c => { const [a, b, e, f] = one('big', c).box; return mark(c) ? [a, glyph('big', 'H').box[1], e, 0] : /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]/.test(c) || cjk(c) && (e - a < 600 || f - b < 600) ? [Math.min(a, 50), Math.min(b, -830), Math.max(e, 950), Math.max(f, 70)] : [a, b, e, f]; };
const stretch = (c, x, y, w, h, fill) => { const { d } = one('big', c), [a, b, e, f] = frame(c), sx = w / (e - a), sy = h / (f - b); return [d, [r4(sx), 0, 0, r4(sy), r4(x - a * sx), r4(y - b * sy)], fill]; };
// 한 줄을 왼쪽 끝에서 오른쪽 끝까지 채운다. 글자마다 윤곽을 늘이고, 띄어쓰기는 좁게 남긴다
const fill = (t, x, y, w, h, col, gap = 5) => { if (block) { const cs = seq(t), n = cs.filter(c => c != ' ').length, W = cs.map(c => c == ' ' ? .2 : width(c)), S = W.reduce((a, b) => a + b, 0), g = Math.max(2, Math.min(8.5, w / n * .15, h * .13)), u = (w - g * (cs.length - 1)) / S; return cs.flatMap((c, i) => { const v = u * W[i], p = c == ' ' ? [] : [[letter(c, x, y, v, h, g), [1, 0, 0, 1, 0, 0], col]]; x += v + g; return p; }); } const cs = seq(t), q = cs.map(c => c == ' ' ? SP : wt(c)), S = q.reduce((a, b) => a + b, 0), u = (w - gap * (cs.length - 1)) / S, out = []; cs.forEach((c, i) => { if (c != ' ') out.push(stretch(c, x, y, u * q[i], h, col)); x += u * q[i] + gap; }); return out; };
const wide = (t, s) => line('text', t).w * s / 1000;
const put = (t, x, y, s, c, a = 'start') => { const l = line('text', t), k = s / 1000, ox = a == 'end' ? -l.w * k : 0; return [l.d, [r4(k), 0, 0, r4(k), r4(x + ox), r4(y)], c]; };
// 작은 글: 자리보다 길면 조금 줄이고, 그래도 넘치면 고쳐 달라고 알린다
const cap = (id, t, x, y, c, s = 14, a = 'start', max = 328) => { const w = wide(t, s), k = Math.min(1, max / w); if (k < .84) bad(id, `글이 길어요: "${t}". ${Math.floor([...t].length * max / w)}자 안팎으로 줄여 주세요.`); return put(t, x, y, s * k, c, a); };
const edge = { [Wt]: [[0, Wt], [.26, '#b9c4ff'], [.48, O], [.72, B], [1, I]], [O]: [[0, O], [.3, '#ffd9cb'], [.5, '#b9c4ff'], [.72, B], [1, I]], [B]: [[0, B], [.24, I], [.5, O], [.74, '#ffd9cb'], [1, Wt]], [I]: [[0, I], [.24, B], [.5, O], [.74, '#ffd9cb'], [1, Wt]], '#e4e2dc': [[0, '#e4e2dc'], [.26, '#b9c4ff'], [.48, O], [.72, B], [1, I]], '#b9c4ff': [[0, '#b9c4ff'], [.26, '#ffd9cb'], [.48, O], [.72, B], [1, I]] };
const need = (id, a, lo, hi, what) => { if (!Array.isArray(a) || a.length < lo || a.length > hi) bad(id, `${what}${what == '카드' ? '는' : '은'} ${lo}개에서 ${hi}개까지예요. 지금은 ${a?.length ?? 0}개.`); return a; };
const word = (id, t) => { const max = room(t, 9, 14); if (!t || !bare(t)) bad(id, '큰 글자로 쓸 말이 비었어요.'); if (units(t) > max) bad(id, `"${t}"는 큰 글자로 쓰기에 길어요. 지금 ${[...bare(t)].length}자인데 ${Math.floor([...bare(t)].length * max / units(t))}자 안으로 줄여 주세요(띄어쓰기 빼고).`); return t; };
const day = (id, s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s ?? ''); if (!m) bad(id, `날짜는 2026-01-31 꼴로 적어 주세요: ${s}`); return Date.UTC(m[1], m[2] - 1, m[3]) / 864e5; };
// ---------- 카드 종류. 한 장에 한 주제, 같은 종류의 것을 순위로 늘어놓는다. 다른 것은 제목, 단위, 바탕색뿐이다
const KIND = {
  phrases: { base: Wt, ink: I, top: O },
  asks: { base: O, ink: I, top: Wt },
  work: { base: B, ink: Wt, top: '#b9c4ff' },
  longest: { base: I, ink: Wt, top: O },
  words: { base: '#e4e2dc', ink: I, top: O },
  worry: { base: '#b9c4ff', ink: I, top: B },
  swears: { base: I, ink: Wt, top: O },
};
const CALM = 13.85;
const TOP = 46, TH = 58, L0 = 120, L1 = 584, LB = 17; // 제목 자리와 높이, 목록의 위아래, 순위 줄의 높이
const list = (d, id, K, head, amount, i, n) => {
  const items = need(id, d.items, 3, 7, '항목').map(q => { let v = q.count; if (q.start || q.end) { const a = day(id, q.start), b = day(id, q.end); if (b < a) bad(id, `"${q.name}"의 끝나는 날이 앞서요.`); v = b - a + 1; } if (!(v > 0)) bad(id, `"${q.name}"의 횟수가 없어요. count를 적거나, 기간이면 start와 end를 적어 주세요.`); const w = L.up(q.name ?? ''); word(id, w); return { t: q.name, v, w: units(w) < 1.2 ? Array(3).fill(w.trim()).join(' ') : w }; }).sort((a, b) => b.v - a.v), m = items.length, u = q => units(q.w) + SP * (q.w.trim().split(/\s+/).length - 1);
  if (new Set(items.map(q => bare(q.t))).size < m) bad(id, '같은 항목이 두 번 있어요.');
  // 한 글자 말은 폭을 채우면 못 읽으므로 세 번 되풀이해 채운다(w). 순위가 높을수록 키가 크다. 짧은 말은 옆으로만 늘어나 못 읽게 되지 않도록 가장 낮은 키를 둔다
  const gap = m > 5 ? 7 : 10, H = L1 - L0 - m * LB - (m - 1) * gap, mx = items[0].v, low = items.map(q => Math.max(30, W0 / u(q) / 2.7)); if (items.reduce((a, q) => a + Math.max(30, W0 / u(q) / 2.3), 0) > H) bad(id, `짧은 말이 많아 ${m}줄은 눌려 보여요. 항목을 ${m - 1}개로 줄여 주세요.`);
  // 횟수가 같으면 키도 같게. 자리가 모자라면 저마다의 가장 낮은 키로 둔다
  const tie = items.map(q => Math.max(...items.map((z, j) => z.v == q.v ? low[j] : 0))); if (tie.reduce((a, b) => a + b, 0) <= H) low.splice(0, m, ...tie);
  let hs = items.map(q => .45 + .55 * (q.v / mx) ** .8), fix = new Set(), h; for (let k = 0; k <= m; k++) { const rest = H - [...fix].reduce((a, j) => a + low[j], 0), S = hs.reduce((a, v, j) => fix.has(j) ? a : a + v, 0); h = hs.map((v, j) => fix.has(j) ? low[j] : Math.min(124, v * rest / S)); const j = h.findIndex((v, j) => !fix.has(j) && v < low[j]); if (j < 0) break; fix.add(j); }
  // 위 순위가 아래 순위보다 낮아 보이지 않게
  for (let j = m - 2; j >= 0; j--) h[j] = Math.max(h[j], items[j].v > items[j + 1].v ? h[j + 1] + 1 : h[j + 1]); const k = Math.min(1, H / h.reduce((a, b) => a + b, 0)); h = h.map(v => v * k);
  const big = [], sm = [cap(id, `${d.year}`, 16, 34, K.ink, 15), put(`${d.sample ? L.t('sample') + '  ' : ''}${i + 1}/${n}`, 344, 34, 15, K.ink, 'end')]; let y = L0;
  items.forEach((q, j) => { sm.push(put(`${items.findIndex(z => z.v == q.v) + 1}`, 15, y + 12.5, 15, K.top), put(amount(q.v), 345, y + 12.5, 14, K.ink, 'end')); big.push(...fill(q.w, X0, y + LB, W0, h[j], K.ink)); y += LB + h[j] + gap; });
  const H1 = L.up(head); if (units(H1) > room(H1, 7, 15)) bad(id, `제목 "${head}"이 길어요. ${room(H1, 7, 15)}자 안으로 줄여 주세요.`); big.push(...fill(H1, X0, TOP, W0, TH, K.top, 6));
  if (!d.foot?.length || d.foot.length > 2) bad(id, 'foot은 한 줄이나 두 줄이어야 해요.'); d.foot.forEach((t, j) => sm.push(cap(id, t, 16, 606 + j * 18, K.ink, 13)));
  return { big, sm, items };
};
const TOTAL = totals({ lang: () => L, fill, put, cap, edge, bad, I, Wt, O, B, X0, W0, TOP, TH, CALM });
export const KINDS = [...Object.keys(TOTAL), ...Object.keys(KIND)];
export const build = R => {
  if (!Number.isInteger(R.year) || R.year < 2000 || R.year > 2099) throw new RecapError('year는 2026처럼 네 자리 숫자예요.');
  L = lang(R.lang, R.text); useLang(L.base, L.ko ? '' : L.up([L.days(2), L.hours(2), L.minutes(2), L.big(1e9), ...(Array.isArray(R.cards) ? R.cards : []).flatMap(d => [d.head ?? L.T[d.kind], ...(Array.isArray(d.items) ? d.items : []).map(q => q.name)])].join('')));
  const every = L.up([L.days(2), L.hours(2), L.minutes(2), L.big(1.2e9), ...(R.cards ?? []).flatMap(d => [d.head ?? L.T[d.kind], ...(d.items ?? []).map(q => q.name)])].join('')); block = process.env.RECAP_FACE == 'cover' && !L.ko && seq(every).every(c => c == ' ' || drawn(c));
  const D = need('cards', R.cards, 3, 10, '카드'), n = D.length, out = []; need('cards', D.filter(d => !TOTAL[d.kind]), 3, 7, '순위 카드');
  const c = R.cover ?? {}, NUM = ['', '', '', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n];
  out.push({ fx: 'fit', kind: 'cover', title: L.t('cover'), label: `Recap ${R.year}`, year: R.year, big: [], small: [cap('cover', c.head ?? 'Year in review', 16, 34, Wt, 16), ...(c.lines ?? [`${NUM} things from my year`]).slice(0, 2).map((t, i) => cap('cover', t, 16, 582 + i * 25, Wt, 17))], base: I, stops: [[0, I], [.37, B], [.555, '#b9c4ff'], [.685, '#ffd9cb'], [.95, O], [1, O]], dur: 5.6, beat: 1.5, clip: 1, back: '', ink: O, soft: 4, reach: 17000, trail: 1 });
  const seen = new Set();
  const errs = []; D.forEach((d, i) => { try { const K = KIND[d.kind] ?? TOTAL[d.kind]; if (!K) throw new RecapError(`모르는 카드: ${d.kind}. 쓸 수 있는 것: ${KINDS.join(', ')}`); if (seen.has(d.kind)) bad(d.kind, '같은 카드가 두 번 있어요.'); seen.add(d.kind); if (!d.sample && !d.evidence) bad(d.kind, 'evidence에 무엇을 어떻게 셌는지 적어 주세요. 지어낸 내용이면 sample: true.');
    if (TOTAL[d.kind]) { out.push(K({ ...d, year: R.year }, i, n, out.at(-1))); return; }
    const head = d.head ?? L.t(d.kind), amount = v => d.unit ? L.num(v) + d.unit : d.kind == 'longest' ? L.days(v) : L.t('times', { n: L.num(v) }), { big, sm, items } = list({ ...d, year: R.year }, d.kind, K, head, amount, i, n);
    // 글자는 가만히 두고 빛만 옮겨 다닌다. calm은 빛이 출발하는 자리, 스틸컷에서는 1위 둘레에 머문다
    out.push({ kind: d.kind, title: head, label: [`${head}. ${items.map(q => `${items.findIndex(z => z.v == q.v) + 1}${L.ko ? '위' : '.'} ${q.t} ${amount(q.v)}`).join(', ')}`, ...d.foot].join('. '), big, small: sm, base: K.base, stops: edge[K.base], fx: 'wave', calm: CALM, quiet: TOP + TH + 2, soft: 2, mild: .62, reach: 5500, dur: 5.2, beat: 2, clip: 0, back: '', ink: '', trail: 0 }); } catch (e) { if (e instanceof RecapError) errs.push(e.message); else errs.push(`[${d.kind}] ${e.message}`); } });
  if (errs.length) throw new RecapError(errs.join('\n'));
  return out;
};
