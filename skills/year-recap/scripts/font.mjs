// TTF에서 글자 윤곽을 꺼내 1000 단위, 아래가 +y인 경로 문자열로 바꾼다. 설치할 것이 없도록 직접 읽는다.
import fs from 'node:fs';
const F = {}, dir = new URL('../assets/fonts/', import.meta.url);
const FILE = { big: 'GasoekOne.ttf', text: 'GothicA1-Black.ttf', ja: 'DelaGothicOne.ttf', jaText: 'NotoSansJP-Black.ttf', hans: 'NotoSansSC-Black.ttf', hant: 'NotoSansTC-Black.ttf' };
// 같은 한자도 나라마다 모양이 달라서, 리캡의 언어에 맞는 글꼴을 먼저 찾는다
const HAN = { 'zh-Hans': ['hans', 'hant', 'ja'], 'zh-Hant': ['hant', 'hans', 'ja'] };
// 큰 글꼴에 없는 글자가 하나라도 있으면(베트남어, 폴란드어, 러시아어 같은 것) 낱말 안에서 두 글꼴이 섞이지 않게 큰 글자를 모두 본문 글꼴로 놓는다
let han, plain;
export const useLang = (base, big = '') => { plain = [...big].some(c => /\p{L}/u.test(c) && !cjk(c) && !has('big', c)); han = HAN[base] ?? ['ja', 'hant', 'hans']; cache.clear(); };
export const cjk = c => /[\u3000-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff00-\uff65]/.test(c);
const open = n => {
  if (F[n]) return F[n];
  const b = fs.readFileSync(new URL(FILE[n], dir)), v = new DataView(b.buffer, b.byteOffset, b.length), t = {};
  for (let i = 0; i < v.getUint16(4); i++) { const o = 12 + i * 16; t[b.toString('latin1', o, o + 4)] = v.getUint32(o + 8); }
  const upm = v.getUint16(t.head + 18), long = v.getInt16(t.head + 50), nh = v.getUint16(t.hhea + 34);
  let c = 0;
  for (let i = 0; i < v.getUint16(t.cmap + 2); i++) { const o = t.cmap + v.getUint32(t.cmap + 4 + i * 8 + 4); if (v.getUint16(o) == 4) c = o; }
  const sc = v.getUint16(c + 6) / 2, map = new Map();
  for (let s = 0; s < sc; s++) {
    const e = v.getUint16(c + 14 + s * 2), a = v.getUint16(c + 16 + sc * 2 + s * 2), d = v.getInt16(c + 16 + sc * 4 + s * 2), rp = c + 16 + sc * 6 + s * 2, r = v.getUint16(rp);
    for (let u = a; u <= e && u < 65535; u++) { let g = r ? v.getUint16(rp + r + (u - a) * 2) : u; if (g) g = (g + (r || true ? d : 0)) & 65535; if (r && !v.getUint16(rp + r + (u - a) * 2)) g = 0; if (g) map.set(u, g); }
  }
  const loca = g => long ? v.getUint32(t.loca + g * 4) : v.getUint16(t.loca + g * 2) * 2;
  const adv = g => v.getUint16(t.hmtx + Math.min(g, nh - 1) * 4) * 1000 / upm;
  // 점 목록: 윤곽마다 [x, y, 곡선 위 여부]
  const shape = g => {
    const s = loca(g), e = loca(g + 1); if (s == e) return [];
    let p = t.glyf + s; const n = v.getInt16(p); p += 10;
    if (n < 0) {
      const out = []; let fl;
      do {
        fl = v.getUint16(p); const sub = v.getUint16(p + 2); p += 4;
        let x, y; if (fl & 1) { x = v.getInt16(p); y = v.getInt16(p + 2); p += 4; } else { x = v.getInt8(p); y = v.getInt8(p + 1); p += 2; }
        const f = () => { const q = v.getInt16(p) / 16384; p += 2; return q; };
        let a = 1, b1 = 0, c1 = 0, d = 1; if (fl & 8) a = d = f(); else if (fl & 64) { a = f(); d = f(); } else if (fl & 128) { a = f(); b1 = f(); c1 = f(); d = f(); }
        for (const k of shape(sub)) out.push(k.map(([X, Y, o]) => [a * X + c1 * Y + x, b1 * X + d * Y + y, o]));
      } while (fl & 32);
      return out;
    }
    const ends = []; for (let i = 0; i < n; i++, p += 2) ends.push(v.getUint16(p));
    p += 2 + v.getUint16(p); const N = ends.at(-1) + 1, fs = [];
    while (fs.length < N) { const f = v.getUint8(p++); fs.push(f); if (f & 8) for (let r = v.getUint8(p++); r--;) fs.push(f); }
    const co = (s, m) => { let q = 0; return fs.map(f => { if (f & s) { const d = v.getUint8(p++); q += f & m ? d : -d; } else if (!(f & m)) { q += v.getInt16(p); p += 2; } return q; }); };
    const X = co(2, 16), Y = co(4, 32); let k = 0;
    return ends.map(e => { const r = []; for (; k <= e; k++) r.push([X[k], Y[k], fs[k] & 1]); return r; });
  };
  return F[n] = { map, adv, shape, k: 1000 / upm };
};
export const has = (n, ch) => open(n).map.has(ch.codePointAt(0));
// 큰 글꼴에 없는 글자는 본문 글꼴로 대신한다. 둘 다 없으면 멈춘다
const pick = (n, ch) => { for (const m of [...(cjk(ch) ? han.map(k => k == 'ja' && n == 'text' ? 'jaText' : k) : []), ...(plain ? ['text'] : []), n, 'text']) if (has(m, ch)) return m; throw Error(`글꼴에 없는 글자예요: "${ch}" (이모지와 특수 기호는 빼 주세요. 아랍어, 히브리어, 힌디어, 태국어 글자는 아직 못 그려요)`); };
const cache = new Map();
export const glyph = (n, ch) => {
  const id = n + ch; if (cache.has(id)) return cache.get(id);
  const f = open(pick(n, ch)), g = f.map.get(ch.codePointAt(0)), K = f.k, r = v => Math.round(v * K);
  let d = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const P = [];
  for (const c of f.shape(g)) {
    if (c.length < 2) continue;
    const q = []; c.forEach((a, i) => { const b = c[(i + 1) % c.length]; q.push(a); if (!a[2] && !b[2]) q.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]); });
    const s = q.findIndex(a => a[2]), z = [...q.slice(s), ...q.slice(0, s), q[s]].map(a => [r(a[0]), -r(a[1]), a[2]]); P.push(z);
    for (const [x, y] of z) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const o = { P, box: [x0, y0, x1, y1], adv: f.adv(g) }; cache.set(id, o); return o;
};
const cmd = (P, dx) => P.map(z => { let s = `M${z[0][0] + dx} ${z[0][1]}`; for (let i = 1; i < z.length; i++) if (z[i][2]) s += `L${z[i][0] + dx} ${z[i][1]}`; else { s += `Q${z[i][0] + dx} ${z[i][1]} ${z[i + 1][0] + dx} ${z[i + 1][1]}`; i++; } return s + 'Z'; }).join('');
// 글 한 줄: 경로 하나와 너비(1000 단위)
export const line = (n, t, track = -.02) => { let x = 0, d = ''; for (const ch of String(t).replace(/\s/g, ' ')) { const g = glyph(n, ch); d += cmd(g.P, Math.round(x)); x += g.adv + track * 1000; } return { d, w: x }; };
// 큰 글자의 악센트와 꼬리는 납작하게 눌러, 줄에 맞춰 늘여도 글자 몸통이 이웃과 비슷한 키로 남게 한다
const press = (ch, g) => { if (!/\p{Lu}/u.test(ch) || ch.normalize('NFD').length < 2) return g; const top = glyph('big', 'H').box[1], f = y => Math.round(y < top ? top + (y - top) * .45 : y > 0 ? y * .45 : y), [a, b, e, h] = g.box; return { P: g.P.map(z => z.map(([x, y, o]) => [x, f(y), o])), box: [a, f(b), e, f(h)] }; };
export const one = (n, ch) => { const g = n == 'big' ? press(ch, glyph(n, ch)) : glyph(n, ch); return { d: cmd(g.P, 0), box: g.box }; };
