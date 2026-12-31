// 총합 세 장: 함께한 날, 나눈 대화, 쓴 토큰. 앞은 센 것을 카드 내용으로 바꾸고, 뒤는 그 카드를 그린다
const r2 = v => Math.round(v * 100) / 100, num = v => v.toLocaleString('en-US');
const span = (a, b) => `${+a.slice(5, 7)}월 ${+a.slice(8)}일부터 ${+b.slice(5, 7)}월 ${+b.slice(8)}일까지`;
const NAME = { 'claude-code': '클로드 코드', codex: '코덱스' };
// 하루하루: { '2026-01-26': [말, 대화] }. 토큰은 컴퓨터마다 하나라, 같은 자리(id)는 두 계정이 읽어도 한 번만 센다
export const sumUp = P => { const days = {}, hours = Array(24).fill(0), tok = new Map; let chats = 0; for (const p of P) { chats += p.chats; p.hours.forEach((v, i) => hours[i] += v); for (const [d, [a, b]] of Object.entries(p.days)) { const q = days[d] ??= [0, 0]; q[0] += a; q[1] += b; } for (const t of p.tokens) if (!(tok.get(t.id)?.n >= t.n)) tok.set(t.id, t); } return { days, hours, chats, tokens: [...tok.values()] }; };
export const cards = T => {
  const D = Object.keys(T.days).sort(), out = [], ev = 'count.mjs totals'; if (D.length < 5) return out;
  let best = [0], a = 0; for (let i = 0; i < D.length; i++) { if (i && Date.parse(D[i]) - Date.parse(D[i - 1]) != 864e5) a = i; if (i - a + 1 > best[0]) best = [i - a + 1, D[a], D[i]]; }
  out.push({ kind: 'days', days: Object.fromEntries(D.map(d => [d, T.days[d][0]])), foot: [best[0] > 1 ? `가장 길게 이어 쓴 건 ${+best[1].slice(5, 7)}월 ${+best[1].slice(8)}일부터 ${best[0]}일이에요` : '칠한 칸이 이야기한 날이에요', span(D[0], D.at(-1))], evidence: ev });
  out.push({ kind: 'chats', count: T.chats, perDay: Math.round(D.reduce((s, d) => s + T.days[d][1], 0) / D.length * 10) / 10, hour: T.hours.indexOf(Math.max(...T.hours)), foot: ['색이 짙을수록 말을 많이 한 날이에요', span(D[0], D.at(-1))], evidence: ev });
  const n = T.tokens.reduce((s, t) => s + t.n, 0); if (n >= 1e5) out.push({ kind: 'tokens', count: n, from: [...new Set(T.tokens.filter(t => t.n).map(t => NAME[t.from]))].join('와 '), evidence: ev });
  return out;
};

const rr = (x, y, w, h, a) => { a = Math.min(a, w / 2, h / 2); const p = (...v) => v.map(r2).join(' '); return `M${p(x + a, y)}L${p(x + w - a, y)}Q${p(x + w, y, x + w, y + a)}L${p(x + w, y + h - a)}Q${p(x + w, y + h, x + w - a, y + h)}L${p(x + a, y + h)}Q${p(x, y + h, x, y + h - a)}L${p(x, y + a)}Q${p(x, y, x + a, y)}Z`; };
const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// 큰 글꼴에서 쉼표와 마침표가 사라지므로, 소수점 없이 읽히는 말로 적는다
export const big = n => { const m = Math.round(n / 1e4); if (m < 1e4) return `${m}만`; const e = Math.floor(m / 1e4), c = Math.floor(m % 1e4 / 1e3); return e >= 100 || !c ? `${e}억` : `${e}억 ${c}천만`; };
export const clock = h => `${!h ? '밤' : h < 6 ? '새벽' : h < 12 ? '아침' : h < 18 ? '낮' : h < 21 ? '저녁' : '밤'} ${h % 12 || 12}시`;
export const totals = ({ fill, put, cap, edge, wide, line, bad, I, Wt, O, B, X0, W0, TOP, TH, CALM }) => {
  const L = '#b9c4ff', E = '#e4e2dc', PALE = '#ffd9cb', X1 = X0 + W0, V0 = 256, V1 = 584, V2 = 498, UM = [1, 0, 0, 1, 0, 0], p = (d, c) => [d, UM, c];
  const card = (d, i, n, o, value, say) => { const foot = d.foot ?? o.foot; if (!foot?.length || foot.length > 2) bad(d.kind, 'foot은 한 줄이나 두 줄이어야 해요.');
    const head = fill(o.head, X0, TOP, W0, TH, o.top, 6); return { kind: d.kind, title: o.head, cut: head.length, label: [o.head, value, ...say, ...foot].join('. '), big: [...head, ...fill(value, X0, 122, W0, 112, o.ink)], small: [cap(d.kind, `${d.year}`, 16, 34, o.ink, 15), put(`${d.sample ? '예시  ' : ''}${i + 1}/${n}`, 344, 34, 15, o.ink, 'end'), ...foot.map((t, j) => cap(d.kind, t, 16, 606 + j * 18, o.ink, 13))], base: o.base, stops: edge[o.base], fx: 'wave', calm: CALM, quiet: TOP + TH + 2, soft: 2, mild: .62, reach: 5500, dur: 5.2, beat: 2, clip: 0, back: '', ink: '', trail: 0 }; };
  // 한 줄이 한 달, 한 칸이 하루. 나눈 대화에서는 아래에 숫자가 들어올 만큼 달력이 낮아진다
  const lawn = (year, days) => { const v = Object.values(days).sort((a, b) => a - b), cut = [.25, .5, .75].map(q => v[Math.floor(q * (v.length - 1))]), top = v.at(-1), x0 = X0 + 25, cw = (X1 - x0) / 31, row = y1 => (y1 - V0) / 12, cells = [], marks = []; let hot = false;
    for (let m = 0; m < 12; m++) { const at = y1 => [V0 + m * row(y1) + 1, row(y1) - 4.5], D = new Date(Date.UTC(year, m + 1, 0)).getUTCDate(); marks.push([V1, V2].map(y1 => put(`${m + 1}`, X0 + 15, V0 + (m + .5) * row(y1) + 2.6, 11.5, O, 'end')));
      for (let q = 1; q <= D; q++) { const k = `${year}-${String(m + 1).padStart(2, '0')}-${String(q).padStart(2, '0')}`, n = days[k] ?? 0, h = n == top && !hot; hot ||= h; cells.push([r2(x0 + (q - 1) * cw), r2(cw - 1.4), ...at(V1).map(r2), ...at(V2).map(r2), n ? 1 + cut.filter(c => n > c).length : 0, h ? 1 : 0]); } }
    return { cells, marks, tone: [[E, B, 0], [E, B, .34], [E, B, .67], [E, B, 1], [B, I, 1]], dot: Wt }; };
  // 아래 숫자 하나: 이름은 작게, 값은 큰 글꼴로 칸 폭에 맞춰
  const stat = (name, value, x, w) => { const l = line('big', value), s = Math.min(27, (w - 12) * 1000 / l.w) / 1000; return [put(name, x, 522, 11.5, I), [l.d, [r2(s * 1e4) / 1e4, 0, 0, r2(s * 1e4) / 1e4, x, 556], I]]; };
  return {
    days: (d, i, n) => { const K = Object.entries(d.days ?? {}).filter(([k, v]) => k.startsWith(`${d.year}-`) && v > 0); if (!K.length) bad(d.kind, 'days에 날짜마다 말의 수를 적어 주세요. count.mjs totals가 만들어 줘요.');
      return { ...card(d, i, n, { head: '함께한 날', base: Wt, ink: I, top: O }, `${K.length}일`, []), grid: lawn(d.year, Object.fromEntries(K)) }; },
    chats: (d, i, n, prev, prior) => { if (prev?.kind != 'days') bad(d.kind, '함께한 날(days) 바로 다음에 놓아 주세요. 같은 달력을 이어서 써요.'); if (!(d.count > 0)) bad(d.kind, 'count에 대화 수를 적어 주세요.');
      const [td, tn] = Object.entries(prior.days).filter(([k]) => k.startsWith(`${d.year}-`)).reduce((a, b) => b[1] > a[1] ? b : a), S = [['가장 많이 말한 날', `${+td.slice(5, 7)}월 ${+td.slice(8)}일`, `${num(tn)}마디`], d.perDay && ['하루 평균 대화', `${d.perDay}번`, '이야기한 날만'], d.hour != null && ['자주 말한 시간', clock(d.hour)]].filter(Boolean), g = S.map(q => q[0] == '가장 많이 말한 날' ? 1.35 : 1), w = g.map(v => v * W0 / g.reduce((a, b) => a + b, 0)), at = j => X0 + 2 + w.slice(0, j).reduce((a, b) => a + b, 0);
      const c = card(d, i, n, { head: '나눈 대화', base: Wt, ink: I, top: O }, `${d.count}번`, S.map(q => q.filter(Boolean).join(' ')));
      return { ...c, dur: 7.8, grid: prev.grid, link: { cut: prev.cut, big: prev.big, small: prev.small }, late: S.flatMap(([a, b, z], j) => [...stat(a, b, at(j), w[j]), ...z ? [put(z, at(j), 573, 11.5, B)] : []]) }; },
    tokens: (d, i, n) => { if (!(d.count >= 1e5)) bad(d.kind, '토큰이 10만 개가 안 되면 이 장은 빼 주세요.'); const books = Math.round(d.count / 1e5); let each = 1; for (let k = 0; books / each > 160; k++) each = [2, 5, 10][k % 3] * 10 ** Math.floor(k / 3); const N = Math.max(1, Math.round(books / each));
      const c = card(d, i, n, { head: '쓴 토큰', base: O, ink: I, top: Wt, foot: [`책 한 권이 10만 토큰이면 ${num(books)}권이에요`, [d.from && `${d.from}에서 쓴 토큰`, each > 1 && `그림 한 권이 ${num(each)}권`].filter(Boolean).join(', ') || '책장에 한 권씩 꽂았어요'] }, big(d.count), []), rows = N > 90 ? 4 : N > 40 ? 3 : N > 12 ? 2 : 1, rh = (V1 - V0) / Math.max(rows, 2), per = Math.ceil(N / rows); let k = 0;
      for (let r = 0; r < rows; r++) { const m = Math.min(per, N - k), base = V1 - rh * (rows - 1 - r) - 5, ws = Array.from({ length: per }, (_, j) => .7 + .9 * rnd(k + j + 1)), u = Math.min(26, (W0 - 1.6 * (per - 1)) / ws.reduce((a, b) => a + b, 0)); let x = X0; for (let j = 0; j < m; j++, k++) { const w = ws[j] * u, h = (rh - 14) * (.68 + .32 * rnd(k * 3 + 7)), q = [I, I, Wt, B, I, PALE][Math.floor(rnd(k * 5 + 2) * 6)]; c.small.push(p(rr(x, base - h, w, h, 1.2), q), p(rr(x + 2, base - h + 9, w - 4, 3, 0), q == I ? O : I)); x += w + 1.6; } c.small.push(p(rr(X0, base, W0, 4, 0), I)); }
      return c; },
  };
};
