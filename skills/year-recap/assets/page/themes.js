// ---------- 컬러 테마: 원래 색 아홉 개를 어떤 색으로 바꿀지만 적는다. g는 넘어갈 때 배경까지 물드는 정도
const KEY=['#0b0b0d','#f3f2ee','#ff4a1c','#1b2bff','#b9c4ff','#ffd9cb','#e4e2dc','#c9c8c4','#8d8c92'];
const THEMES={
dusk:{n:'노을',c:['#2b1420','#fbf3ea','#e0633c','#8e2f4f','#f4bd9d','#fde3cf','#f0e2d4','#dfcdbf','#b08f90'],o2:'#ffb08a',g:.25},
soft:{n:'연하게',c:['#1a1b26','#f4f1ec','#ee7655','#4b5ade','#c9cff6','#fbe0d4','#e6e3dc','#d3d0ca','#9a99a6'],o2:'#ffb59c',g:.25},
dawn:{n:'새벽',c:['#1b1a33','#f5f1f6','#d9638c','#5559cc','#cdd0f5','#f9dbe4','#e7e3ee','#d2cedd','#9c99b4'],o2:'#ffb9cf',g:.25},
moss:{n:'이끼',c:['#14231c','#f4f3e8','#a97c14','#2c6a52','#b5d6bf','#efe6bd','#e3e4d3','#cbd0be','#8b9a8c'],o2:'#ecca62',g:.25},
mono:{n:'파랑',c:['#0d1433','#f1f4fc','#5f7df0','#2740c4','#b9c7fb','#dde6ff','#dfe5f4','#c8d0e6','#8c97bd'],o2:'#a9bcff',g:.25},
now:{n:'선명하게',c:KEY,o2:'#ff4a1c',g:1}};
// 달력의 다섯 색: 빈 칸, 그리고 강조색에서 채도만 넷으로 올린 것. 밝기는 거의 그대로 둔다(fx.js의 lab, rgb)
const TONES=(off,on)=>{const[L,a,b]=lab(hex(on));return[off,...[0,1,2,3].map(i=>{const k=i/3,c=.2+.95*k;return'#'+rgb([L+(1-k)*.1,a*c,b*c]).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')})]};
const THEME0='dusk';// 만들 때 뽑힌 테마로 바뀐다(make.mjs). 나머지는 완성된 리캡에서 보는 사람이 고른다
