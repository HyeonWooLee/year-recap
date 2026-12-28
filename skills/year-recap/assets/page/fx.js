// 번짐 효과: 글자의 윤곽에서 색이 번져 나온다. 우리 코드.
const hex=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const lab=([r,g,b])=>{const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const rgb=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(c=>{c=Math.min(1,Math.max(0,c));return 255*(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055)})};
// 색 띠: 바탕과 속은 넓게, 그 사이 색은 가는 테두리로
const ramp=stops=>{const N=1024,o=new Uint8ClampedArray(N*3),S=stops.map(([p,c])=>[p,lab(hex(c))]);for(let i=0;i<N;i++){const x=i/(N-1);let k=0;while(k<S.length-2&&x>S[k+1][0])k++;let f=Math.min(1,Math.max(0,(x-S[k][0])/(S[k+1][0]-S[k][0])));f=f*f*(3-2*f);o.set(rgb(S[k][1].map((v,j)=>v+(S[k+1][1][j]-v)*f)),i*3)}return o};
// 박자: 글자 줄이 박자마다 높이를 주고받는다
const beatRows=(w,t,beat)=>{const n=Math.floor(t/beat),k=Math.min(1,(t/beat-n)*2.4),c=1.4,e=1+(c+1)*(k-1)**3+c*(k-1)**2,T=(m,i)=>1+.3*Math.sin(m*2.1+i*2.4);return w.map((x,i)=>x*(T(n-1,i)+(T(n,i)-T(n-1,i))*e))};
