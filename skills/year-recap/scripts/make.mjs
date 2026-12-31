#!/usr/bin/env node
// 한 번에 만들기: node make.mjs recap.json <나올 폴더> [--theme dusk] [--page | --stills] [--width 1080]
//   색은 처음 만들 때 랜덤으로 뽑고, 같은 폴더에 다시 만들면 그 색을 그대로 쓴다. --theme을 적으면 그 색으로 바꾼다
//   --page 화면만, --stills 화면과 그림만(몇 초), 아무것도 없으면 영상까지(3분쯤)
// 다시 부르면 바뀐 장과 남은 것만 만든다. 할 수 없는 것은 빼고, 무엇을 왜 뺐는지 끝에 알린다
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { page, THEMES } from './page.mjs';
import { build } from './cards.mjs';
import { canvasLib } from './render.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; }, flag = k => { const i = A.indexOf('--' + k); return i >= 0 && !!A.splice(i, 1); };
const asked = opt('theme'), W = +opt('width', 1080), only = flag('page'), pics = flag('stills'), [src, dir] = A;
const last = () => { try { const t = /const THEME0='(\w+)'/.exec(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'))?.[1]; return THEMES.THEMES[t] && t; } catch { } }, dice = () => { const k = Object.keys(THEMES.THEMES); return k[crypto.randomInt(k.length)]; };
if (!src || !dir) { console.error('쓰는 법: node make.mjs recap.json <나올 폴더> [--theme dusk] [--page | --stills] [--width 1080]'); process.exit(2); }
const theme = asked ?? last() ?? dice();
try {
  const R = JSON.parse(fs.readFileSync(src, 'utf8')), C = build(R), N = C.length, keep = path.join(dir, '.parts'), P = f => path.join(dir, f); fs.mkdirSync(keep, { recursive: true });
  // 파일마다 무엇으로 만들었는지 적어 둔다. 그 장의 내용, 색, 그리는 코드가 그대로면 다시 만들지 않는다
  const here = new URL('.', import.meta.url), code = ['../assets/page/fx.js', '../assets/page/themes.js', '../assets/page/trans.js', '../assets/page/player.js', 'melt.mjs', 'render.mjs'].map(f => fs.readFileSync(new URL(f, here))), hash = v => crypto.createHash('sha1').update(JSON.stringify([v, theme, W])).update(Buffer.concat(code)).digest('hex').slice(0, 16);
  const markF = path.join(keep, 'made.json'), made = fs.existsSync(markF) ? JSON.parse(fs.readFileSync(markF, 'utf8')) : {}, fresh = (f, h) => made[f] == h && fs.existsSync(P(f)), done = (f, h) => { made[f] = h; fs.writeFileSync(markF, JSON.stringify(made)); };
  const cuts = []; for (let a = 0; a < N - 1; a++) cuts.push([a, a + 1]);
  const want = { 'full.mp4': hash(C) }; C.forEach((c, i) => want[`loop${i}.mp4`] = hash(c)); for (const f of fs.readdirSync(dir)) if (/^(full|loop\d+)\.mp4$/.test(f) && !fresh(f, want[f])) fs.rmSync(P(f));
  const put = () => fs.writeFileSync(P('index.html'), page(R, dir, theme)); put(); console.log(`화면: ${P('index.html')} (${N}장, ${THEMES.THEMES[theme].n})`);
  // 그림을 뽑을 수 없는 컴퓨터에서도 글자 배치는 볼 수 있게, 움직임 없는 SVG를 남긴다(표지 빼고)
  const T = THEMES.THEMES[theme], K = THEMES.KEY, q = (h, o) => o && h == '#ff4a1c' && o == '#1b2bff' ? T.o2 : T.c[K.indexOf(h)] ?? h; const lawn = ({ grid: g, link }, q) => !g ? '' : g.cells.map(([x, w, y0, h0, y1, h1, v]) => `<rect x="${x}" y="${link ? y1 : y0}" width="${w}" height="${link ? h1 : h0}" rx="2" fill="${(([a, b, k]) => THEMES.TINT(q(a), q(b), k))(g.tone[link ? v : Math.min(v, 1)])}"/>`).join('') + g.marks.map(m => m[link ? 1 : 0]).map(([d, m, f]) => `<path transform="matrix(${m.join(' ')})" d="${d}" fill="${q(f)}"/>`).join('');
  C.forEach((c, i) => i && fs.writeFileSync(path.join(keep, `${i}-${c.kind}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640" width="720" height="1280"><rect width="360" height="640" fill="${q(c.base)}"/>${lawn(c, q)}${[...c.big.map(b => [...b, 1]), ...c.small, ...c.late ?? []].map(([d, m, f, big]) => `<path transform="matrix(${m.join(' ')})" d="${d}" fill="${q(f, big && c.base)}"/>`).join('')}</svg>`));
  if (only) { console.log('영상과 그림은 건너뛰었어요(--page).'); process.exit(0); }
  const miss = []; if (!canvasLib(dir)) miss.push('@napi-rs/canvas'); if (spawnSync('ffmpeg', ['-version']).error) miss.push('ffmpeg');
  if (miss.includes('@napi-rs/canvas')) { console.log(`영상과 그림 파일은 못 만들었어요. 없는 것: ${miss.join(', ')}. 스틸컷은 화면의 '가져가기'에서 저장할 수 있어요. 글자 배치는 ${keep}의 svg로 볼 수 있어요.`); process.exit(0); }
  const me = fileURLToPath(new URL('render.mjs', here)), run = (f, args, to) => new Promise((ok, no) => { const p = spawn(process.execPath, [me, dir, ...args.map(String), ...(to ? [to] : [])], { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('close', c => c ? no(Error(`${f} 만들다 멈춤`)) : ok()); });
  const st = P('stills'), sh = hash(['그림', C]); fs.mkdirSync(st, { recursive: true });
  if (!fresh('stills', sh)) { for (const f of fs.readdirSync(st)) if (/^\d\d-\w+\.png$/.test(f)) fs.rmSync(path.join(st, f)); await run('stills', ['stills', W, theme, st]); done('stills', sh); } console.log(`됨: stills (${N}장)`);
  if (pics) process.exit(0); if (miss.length) { console.log(`스틸컷까지만 만들었어요. 없는 것: ${miss.join(', ')}`); process.exit(0); }
  const jobs = []; const add = (f, h, args) => fresh(f, h) || jobs.push({ f, h, args });
  if (!fresh('full.mp4', want['full.mp4'])) cuts.forEach(([a, b], i) => add(`.parts/${i}.mp4`, hash([a, b == N - 1, C[a], C[b]]), ['full', a, b, W, theme])); C.forEach((c, i) => add(`loop${i}.mp4`, want[`loop${i}.mp4`], ['loop', i, W, theme])); const all = jobs.length; let n = 0;
  // 한꺼번에 많이 돌리면 메모리가 모자라 죽을 수 있다
  const lanes = Math.max(1, Math.min(3, os.cpus().length - 1, Math.floor(os.totalmem() / 2 ** 31)));
  await Promise.all(Array.from({ length: lanes }, async () => { for (let j; j = jobs.shift();) { const tmp = P(j.f) + '.tmp'; await run(j.f, j.args, tmp); fs.renameSync(tmp, P(j.f)); done(j.f, j.h); console.log(`됨 ${++n}/${all}: ${j.f}`); } }));
  if (!fresh('full.mp4', want['full.mp4'])) { const L = path.join(keep, 'list.txt'); fs.writeFileSync(L, cuts.map((_, i) => `file '${i}.mp4'`).join('\n')); const q = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', L, '-c', 'copy', '-movflags', '+faststart', P('full.mp4')], { stdio: 'inherit' }); if (q.status) throw Error('전체 영상을 잇지 못했어요'); done('full.mp4', want['full.mp4']); }
  put(); console.log(`모두 됨: 전체 영상, 되풀이되는 영상 ${N}개, 스틸컷 ${N}장`);
} catch (e) { console.error(e.message); process.exit(1); }
