// 번짐 전환을 GPU 없이 그린다. assets/page/trans.js의 쉐이더와 같은 식이라, 한쪽을 고치면 다른 쪽도 고친다
const S = 16 / 9, FW = 270, FH = 480, { min, max, floor, sin, PI, pow, sqrt } = Math;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const h1 = (x, y) => { x *= 123.34; y *= 345.45; x -= floor(x); y -= floor(y); const d = x * (x + 34.345) + y * (y + 34.345); x += d; y += d; const v = x * y; return v - floor(v); };
const ns = (x, y) => { const i = floor(x), j = floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = h1(i, j), b = h1(i + 1, j), c = h1(i, j + 1), d = h1(i + 1, j + 1); return (a + (b - a) * f) * (1 - g) + (c + (d - c) * f) * g; };
const fb = (x, y) => ns(x, y) * .6 + ns(x * 2.1 + 7.3, y * 2.1 + 7.3) * .28 + ns(x * 4.3 + 1.7, y * 4.3 + 1.7) * .12;
const bez = ([a, b, c, d]) => x => { x = cl(x); let t = x; for (let i = 0; i < 6; i++) { const r = 1 - t; t = cl(t - (3 * r * r * t * a + 3 * r * t * t * c + t * t * t - x) / max(3 * r * r * a + 6 * r * t * (c - a) + 3 * t * t * (1 - c), .05)); } const r = 1 - t; return 3 * r * r * t * b + 3 * r * t * t * d + t * t * t; };
// A, B: 두 장의 그림(RGBA) / fa, fd: 두 장의 글자 높이 / L: 색 띠 둘 / pal: 네 색과 배경이 물드는 정도
export const melter = (M, W, H, A, B, fa, fd, L, pal, o) => {
  const { lag, cut, mix: [m0, m1], blur, inn, out } = M, b1 = bez(inn), b2 = bez(out), far = Math.hypot(max(o[0], 1 - o[0]), max(o[1], S - o[1])), P = pal.slice(0, 4).map(c => c.map(v => v * 255)), G = pal[4], Q = 8, gw = Math.ceil(W / Q) + 2, gh = Math.ceil(H / Q) + 2, na = new Float32Array(gw * gh), nb = new Float32Array(gw * gh), Z = Buffer.alloc(W * H * 4, 255);
  // 자주 쓰는 값은 표로: 시간차 → 진행, 색 띠의 가운데 색
  const la = i => L[i], lb = i => L[4096 + i], rmp = new Float32Array(1024 * 3); for (let i = 0; i < 1024; i++) { const t = i / 1023, a = ss(0, .34, t), b = ss(.3, .62, t), c = ss(.62, 1, t); for (let j = 0; j < 3; j++) { let v = P[0][j] + (P[1][j] - P[0][j]) * a; v += (P[2][j] - v) * b; rmp[i * 3 + j] = v + (P[3][j] - v) * c; } }
  const lv = (F, gx, gy, w) => { const x0 = floor(gx), y0 = floor(gy), x = gx - x0, y = gy - y0, i = (cl(y0, 0, FH - 1) * FW + cl(x0, 0, FW - 1)) * 4, j = (cl(y0, 0, FH - 1) * FW + cl(x0 + 1, 0, FW - 1)) * 4, k = (cl(y0 + 1, 0, FH - 1) * FW + cl(x0, 0, FW - 1)) * 4, l = (cl(y0 + 1, 0, FH - 1) * FW + cl(x0 + 1, 0, FW - 1)) * 4, s = c => (F[i + c] * (1 - x) + F[j + c] * x) * (1 - y) + (F[k + c] * (1 - x) + F[l + c] * x) * y; const c = w < 1 ? 0 : 1, f = w - c, u = s(c); return (u + (s(c + 1) - u) * f) / 255; };
  return k => {
    for (let j = 0, n = 0; j < gh; j++) for (let i = 0; i < gw; i++, n++) { const x = (i * Q + .5) / W * 2.2, y = (j * Q + .5) / H * S * 2.2; na[n] = fb(x + k * 1.2, y + k * 1.2) - .5; nb[n] = fb(x + 9 - k * 1.2, y + 9 - k * 1.2) - .5; }
    for (let Y = 0, z = 0; Y < H; Y++) {
      const py = (Y + .5) / H * S, gj = floor(Y / Q), gy = Y / Q - gj; for (let X = 0; X < W; X++, z += 4) {
        const px = (X + .5) / W, l = sqrt((px - o[0]) ** 2 + (py - o[1]) ** 2) / far, s = cl((k - lag * l) / (1 - lag)), q = s < cut ? .5 * b1(s / cut) : .5 + .5 * b2((s - cut) / (1 - cut));
        if (q <= 0) { Z[z] = A[z]; Z[z + 1] = A[z + 1]; Z[z + 2] = A[z + 2]; continue; } if (q >= 1) { Z[z] = B[z]; Z[z + 1] = B[z + 1]; Z[z + 2] = B[z + 2]; continue; }
        const w = 1.5 * blur * pow(max(0, sin(q * PI)), .9), m = ss(m0, m1, s), gi = floor(X / Q), gx = X / Q - gi, n = gj * gw + gi, bi = N => (N[n] * (1 - gx) + N[n + 1] * gx) * (1 - gy) + (N[n + gw] * (1 - gx) + N[n + gw + 1] * gx) * gy;
        const ux = cl(px + bi(na) * .08 * w), uy = cl((py + bi(nb) * .08 * w) / S), fx = ux * FW - .5, fy = uy * FH - .5; let f = m <= 0 ? lv(fa, fx, fy, w) : m >= 1 ? lv(fd, fx, fy, w) : lv(fa, fx, fy, w) * (1 - m) + lv(fd, fx, fy, w) * m; f = .5 + (f - .5) * (1 + w * .42);
        const T = pow(4 * m * (1 - m), .7), F = cl(f), V = ss(f * .35, .65 + f * .35, T), e = max(G, ss(.04, .36, f)), hot = 4 * V * (1 - V) * .9 * ss(.45, .85, f), hv = ss(.15, .75, V), li = floor(cl(f, .002, .998) * 1023 + .5) * 4, ri = floor(F * 1023 + .5) * 3, ia = 1 - ss(0, .16, q), ib = ss(.84, 1, q);
        for (let c = 0; c < 3; c++) { const zc = la(li + c) * (1 - m) + lb(li + c) * m, r0 = la(c + 8) * (1 - m) + lb(c + 8) * m, r = r0 + (rmp[ri + c] - r0) * e; let v = zc + (r - zc) * V; v += (P[0][c] + (P[2][c] - P[0][c]) * hv - v) * hot; if (ia > 0) v += (A[z + c] - v) * ia; if (ib > 0) v += (B[z + c] - v) * ib; Z[z + c] = v + .5; }
      }
    }
    return Z;
  };
};
