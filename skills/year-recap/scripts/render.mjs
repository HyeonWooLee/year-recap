// 완성된 index.html을 그대로 실행해 영상과 그림을 뽑는다. make.mjs가 부른다
// node render.mjs <폴더> <loop i | full a b | stills> <폭> <테마> <나올 파일>
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { melter } from './melt.mjs';
export const canvasLib = dir => { for (const b of [process.cwd(), path.resolve(dir), path.resolve(dir, '..'), process.env.RECAP_MODULES].filter(Boolean)) try { return createRequire(path.join(b, 'x.js'))('@napi-rs/canvas'); } catch { } return null; };
export const load = (dir, N) => { const h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), a = h.indexOf('<script id="recap">') + 19, src = h.slice(a, h.lastIndexOf('</script>')); new Function('document', 'Path2D', 'matchMedia', 'devicePixelRatio', src)({ createElement: () => N.createCanvas(1, 1), getElementById: () => null }, N.Path2D, () => ({ matches: false }), 2); return globalThis.RECAP; };
const FPS = 30;
const video = (out, W, H, fast) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', ...(fast ? ['-movflags', '+faststart'] : []), '-f', 'mp4', out], { stdio: ['pipe', 'inherit', 'inherit'] }); const done = new Promise((r, j) => { p.on('close', c => c ? j(Error('ffmpeg ' + c)) : r()); p.on('error', j); }); done.catch(() => { }); p.stdin.on('error', () => { }); return { put: b => p.stdin.write(b) ? null : new Promise(r => p.stdin.once('drain', r)), end: () => { p.stdin.end(); return done; } }; };
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const [dir, what, ...r] = process.argv.slice(2), N = canvasLib(dir), P = load(dir, N), out = r.pop(), theme = r.pop(), W = +r.pop(), H = W * 16 / 9;
  P.dress(theme); const c = N.createCanvas(W, H), x = c.getContext('2d'), raw = c => Buffer.from(c.getContext('2d').getImageData(0, 0, W, H).data.buffer), fit = x => x.setTransform(W / 360, 0, 0, W / 360, 0, 0);
  if (what == 'loop') {
    // 첫 바퀴는 버린다: 표지의 흘러내린 색이 자리를 잡은 뒤부터 담아야 이음매가 맞는다
    const S = P.scenes[+r[0]], T = P.loopOf(S).T, F = Math.round(T * FPS), v = video(out, W, H, true); let first;
    for (let f = S.fx == 'fit' ? 0 : F; f <= 2 * F; f++) { fit(x); P.loopFrame(x, S, S.fx == 'fit' ? f / FPS : f == 2 * F ? T - 1e-9 : (f % F) / FPS); if (f < F) continue; const b = raw(c); if (f == F) first = b; if (f == 2 * F) { let m = 0; for (let k = 0; k < b.length; k++) m = Math.max(m, Math.abs(b[k] - first[k])); if (m > 3) throw Error(`${r[0]}장의 처음과 끝이 이어지지 않아요(차이 ${m})`); break; } await v.put(b); }
    await v.end();
  } else if (what == 'full') {
    const [lo, hi] = r.map(Number), v = video(out, W, H, false); while (P.cur < lo) { P.go(P.cur + 1); while (P.to >= 0) P.step(1 / FPS, false); }
    while (true) {
      if (P.cur >= hi && hi < P.N - 1) break; while (P.tl < P.scenes[P.cur].dur) { P.render(c, x); await v.put(raw(c)); P.adv(1 / FPS); } if (P.cur >= hi) break;
      const i = P.cur + 1, a = P.cur, t = P.tl, A = raw(c), S = P.scenes[i]; P.go(i); const n = N.createCanvas(W, H), y = n.getContext('2d'); P.glow(S, 0, 0, null); fit(y); P.paint(y, S, 0, 0, null);
      const f = melter(P.MELT, W, H, A, raw(n), P.field(P.scenes[a], t, P.amp(t)), P.field(S, 0, 0), P.luts(P.scenes[a], S), P.palOf(), P.org); while (P.to >= 0) { await v.put(Buffer.from(f(Math.min(1, P.k)))); P.step(1 / FPS, false); }
    }
    await v.end();
  } else for (const [i, S] of P.scenes.entries()) { const t = P.STILL[S.fx] ?? 1, T = P.loopOf(S).T; fit(x); if (S.fx == 'fit') for (let k = 24; k > 0; k--) P.loopFrame(x, S, t - k / 30 + T); P.loopFrame(x, S, S.fx == 'fit' ? t + T : t); fs.writeFileSync(path.join(out, `${String(i).padStart(2, '0')}-${S.kind}.png`), c.toBuffer('image/png')); }
}
