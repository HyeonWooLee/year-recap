// 카드와 화면 코드를 합쳐 index.html 한 파일로 만든다. 영상 파일이 없으면 끝 화면에서 그 묶음을 뺀다
import fs from 'node:fs';
import path from 'node:path';
import { build } from './cards.mjs';
import { lang } from './lang.mjs';
const P = new URL('../assets/page/', import.meta.url), rd = f => fs.readFileSync(new URL(f, P), 'utf8');
export const THEMES = new Function(rd('fx.js') + rd('themes.js') + ';return{THEMES,THEME0,KEY,TONES}')();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'];
export const page = (R, dir, theme = THEMES.THEME0) => {
  if (!THEMES.THEMES[theme]) throw Error(`모르는 테마: ${theme}. 쓸 수 있는 것: ${Object.keys(THEMES.THEMES).join(', ')}`);
  const C = build(R), L = lang(R.lang, R.text), t = (k, v) => esc(L.t(k, v)), N = C.length, T = C.map(c => esc(c.title)), all = L.ko ? CNT[C.length] : C.length, Y = R.year, has = f => fs.existsSync(path.join(dir, f)), full = has('full.mp4'), loops = C.every((_, i) => has(`loop${i}.mp4`)), sec = Math.round(C.reduce((a, c) => a + c.dur, 0) + (N - 1 - C.filter(c => c.link).length) * 1.25), title = R.name ? t('recapOf', { name: R.name, year: R.year }) : t('recap', { year: R.year });
  const li = (i, m, g) => `<li>${m}<b>${T[i]}</b><button type="button" data-get="${g}" data-i="${i}" aria-label="${t('saveOne', { t: C[i].title })}">${t('save')}</button></li>`;
  const themes = Object.entries(THEMES.THEMES).sort(([a], [b]) => (b == theme) - (a == theme)).map(([k, h]) => `<button type="button" data-t="${k}"><span aria-hidden="true">${[3, 4, 2, 5].map(i => `<b style="background:${h.c[i]}"></b>`).join('')}</span>${t(k)}</button>`).join('');
  const css = rd('page.css'), js = [`const TX=${JSON.stringify(L.T).replace(/</g, '\\u003c')},tx=(k,v={})=>TX[k].replace(/\\{(\\w+)\\}/g,(_,n)=>v[n]);`, rd('fx.js'), rd('themes.js').replace(/const THEME0='\w+'/, `const THEME0='${theme}'`), rd('trans.js'), rd('grain.js'), rd('player.js').replace('/*OUT*/', () => rd('out.js'))].join('\n');
  return `<!DOCTYPE html>
<html lang="${esc(L.tag)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${t('desc', { year: Y, n: N - 1 })}">
${/^(ja|zh)/.test(L.tag) ? '' : '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">'}
<style>
${css}
</style></head><body data-on="dark">
<main><h1 class="vh">${title}</h1><nav id="bars" aria-label="${t('bars')}">${C.map((c, i) => `<button type="button" aria-label="${t('page', { n: i + 1, t: c.title })}"><i></i></button>`).join('')}</nav>
<div class="pic"><canvas id="stage" width="720" height="1280" aria-hidden="true"></canvas><canvas id="gl" width="720" height="1280" aria-hidden="true" hidden></canvas><div class="gr" id="gr" aria-hidden="true"></div></div>
<div id="theme" role="group" aria-label="${t('themeLabel')}">${themes}</div>
<div class="ctl"><button type="button" id="prev">${t('prev')}</button><button type="button" id="play">${t('stop')}</button><button type="button" id="next">${t('next')}</button><button type="button" id="take">${t('take')}</button></div>
<p class="vh" id="say" aria-live="polite"></p></main>
<section id="out" aria-labelledby="outh" hidden><div>
<header><h2 id="outh" tabindex="-1">${t('outTitle', { year: Y })}</h2><p>${t('outLead')}</p></header>
${full ? `<article class="full"><video src="full.mp4" data-of="0" muted loop playsinline preload="none" aria-label="${t('fullPreview')}"></video><div><h3>${t('full')}</h3><p>${t('fullBody', { n: sec })}</p><p>${t('fullFor')}</p><button type="button" data-get="full">${t('fullSave')}</button></div></article>` : ''}
${loops ? `<article><h3>${t('loops')}</h3><p>${t('loopsBody')}</p><ul>${C.map((c, i) => li(i, `<video src="loop${i}.mp4" data-of="${i}" muted loop playsinline preload="none" aria-label="${t('loopAlt', { t: c.title })}"></video>`, 'loop')).join('')}</ul><button type="button" data-get="loops">${t('loopsSave', { n: all })}</button></article>` : ''}
${full || loops ? `<p id="videocolor" hidden>${t('videoColor', { t: L.t(theme) })}</p>` : ''}
<article><h3>${t('stills')}</h3><p>${t('stillsBody')}</p><ul>${T.map((c, i) => li(i, `<img data-still alt="${c}">`, 'still')).join('')}</ul><button type="button" data-get="stills">${t('stillsSave', { n: all })}</button></article>
<p id="nosave">${t('noSave')}</p>
<nav><button type="button" id="again">${t('again')}</button><button type="button" id="back">${t('back')}</button></nav></div>
<p id="outnote" role="status"></p></section>
<script id="recap">
const CARDS=${JSON.stringify(C).replace(/</g, '\\u003c')};
${js}
</script></body></html>`;
};
