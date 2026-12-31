// 카드와 화면 코드를 합쳐 index.html 한 파일로 만든다. 영상 파일이 없으면 끝 화면에서 그 묶음을 뺀다
import fs from 'node:fs';
import path from 'node:path';
import { build } from './cards.mjs';
const P = new URL('../assets/page/', import.meta.url), rd = f => fs.readFileSync(new URL(f, P), 'utf8');
export const THEMES = new Function(rd('fx.js') + rd('themes.js') + ';return{THEMES,THEME0,KEY,TONES}')();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'];
export const page = (R, dir, theme = THEMES.THEME0) => {
  if (!THEMES.THEMES[theme]) throw Error(`모르는 테마: ${theme}. 쓸 수 있는 것: ${Object.keys(THEMES.THEMES).join(', ')}`);
  const C = build(R), N = C.length, T = C.map(c => esc(c.title)), Y = R.year, has = f => fs.existsSync(path.join(dir, f)), full = has('full.mp4'), loops = C.every((_, i) => has(`loop${i}.mp4`)), sec = Math.round(C.reduce((a, c) => a + c.dur, 0) + (N - 1 - C.filter(c => c.link).length) * 1.25), name = R.name ? esc(R.name) + '님의 ' : '';
  const li = (i, m, g) => `<li>${m}<b>${T[i]}</b><button type="button" data-get="${g}" data-i="${i}" aria-label="${T[i]} 저장">저장</button></li>`;
  const themes = Object.entries(THEMES.THEMES).sort(([a], [b]) => (b == theme) - (a == theme)).map(([k, t]) => `<button type="button" data-t="${k}"><span aria-hidden="true">${[3, 4, 2, 5].map(i => `<b style="background:${t.c[i]}"></b>`).join('')}</span>${t.n}</button>`).join('');
  const css = rd('page.css'), js = [rd('fx.js'), rd('themes.js').replace(/const THEME0='\w+'/, `const THEME0='${theme}'`), rd('trans.js'), rd('grain.js'), rd('player.js').replace('/*OUT*/', () => rd('out.js'))].join('\n');
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}${Y} 리캡</title>
<meta name="description" content="${Y}년 한 해를 글자로 돌아보는 ${N - 1}장짜리 리캡">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
${css}
</style></head><body data-on="dark">
<main><h1 class="vh">${name}${Y} 리캡</h1><nav id="bars" aria-label="장 고르기">${T.map((t, i) => `<button type="button" aria-label="${i + 1}장 ${t}"><i></i></button>`).join('')}</nav>
<div class="pic"><canvas id="stage" width="720" height="1280" aria-hidden="true"></canvas><canvas id="gl" width="720" height="1280" aria-hidden="true" hidden></canvas><div class="gr" id="gr" aria-hidden="true"></div></div>
<div id="theme" role="group" aria-label="컬러 테마 고르기">${themes}</div>
<div class="ctl"><button type="button" id="prev">이전</button><button type="button" id="play">멈춤</button><button type="button" id="next">다음</button><button type="button" id="take">가져가기</button></div>
<p class="vh" id="say" aria-live="polite"></p></main>
<section id="out" aria-labelledby="outh" hidden><div>
<header><h2 id="outh" tabindex="-1">${Y}년 리캡 가져가기</h2><p>마음에 드는 걸 저장해서 원하는 곳에 직접 올려 보세요.</p></header>
${full ? `<article class="full"><video src="full.mp4" data-of="0" muted loop playsinline preload="none" aria-label="전체 영상 미리보기"></video><div><h3>전체 영상</h3><p>표지부터 마지막 장까지 이어지는 ${sec}초 영상이에요.</p><p>릴스, 쇼츠, 틱톡에 어울려요.</p><button type="button" data-get="full">전체 영상 저장</button></div></article>` : ''}
${loops ? `<article><h3>한 장씩 되풀이되는 영상</h3><p>은은한 움직임이 끊김 없이 이어져요. 스토리나 움직이는 배경화면에 어울려요.</p><ul>${T.map((t, i) => li(i, `<video src="loop${i}.mp4" data-of="${i}" muted loop playsinline preload="none" aria-label="${t}, 되풀이되는 영상"></video>`, 'loop')).join('')}</ul><button type="button" data-get="loops">${CNT[N]} 개 한 번에 저장</button></article>` : ''}
${full || loops ? `<p id="videocolor" hidden>영상은 ${THEMES.THEMES[theme].n} 색으로 만들어 두었어요. 고른 색은 아래 스틸컷에 들어가요.</p>` : ''}
<article><h3>스틸컷</h3><p>피드에 여러 장을 묶어 올리거나 메신저로 보내기 좋아요.</p><ul>${T.map((t, i) => li(i, `<img data-still alt="${t}">`, 'still')).join('')}</ul><button type="button" data-get="stills">${CNT[N]} 장 한 번에 저장</button></article>
<p id="nosave">저장은 Claude에 로그인한 상태로 이 페이지를 열었을 때 할 수 있어요.</p>
<nav><button type="button" id="again">처음부터 다시 보기</button><button type="button" id="back">보던 장으로</button></nav></div>
<p id="outnote" role="status"></p></section>
<script id="recap">
const CARDS=${JSON.stringify(C).replace(/</g, '\\u003c')};
${js}
</script></body></html>`;
};
