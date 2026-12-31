{
// ---------- 도구
const {PI,sin,cos,abs,min,max,exp,floor,hypot}=Math,W=360,H=640,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,io=k=>(k=cl(k))<.5?4*k*k*k:1-(2-2*k)**3/2,back=k=>1+2.4*(cl(k)-1)**3+1.4*(cl(k)-1)**2,rnd=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-floor(v)};
const mk=(w,h,r)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',r?{willReadFrequently:true}:undefined);return{c,x,w,h}};
// 글꼴 윤곽을 촘촘한 점으로 풀기
const flat=(d,m)=>{const K=d.match(/[MLHVQCZ]|-?[\d.]+/g),P=[],X=(a,b)=>m[0]*a+m[2]*b+m[4],Y=(a,b)=>m[1]*a+m[3]*b+m[5],num=()=>+K[i++];let i=0,x=0,y=0,sx=0,sy=0,c='',cur;
const seg=(f,a,b,l)=>{const n=max(1,Math.ceil(l/7));for(let k=1;k<=n;k++){const[p,q]=f(k/n);cur.push(X(p,q),Y(p,q))}x=a;y=b},L=(a,b)=>{const x0=x,y0=y;seg(k=>[mix(x0,a,k),mix(y0,b,k)],a,b,hypot(X(a,b)-X(x,y),Y(a,b)-Y(x,y)))};
while(i<K.length){if(/[A-Z]/.test(K[i]))c=K[i++];if(c=='Z')L(sx,sy);else if(c=='M'){x=sx=num();y=sy=num();cur=[X(x,y),Y(x,y)];P.push(cur);c='L'}else if(c=='L')L(num(),num());else if(c=='H')L(num(),y);else if(c=='V')L(x,num());
else{const cubic=c=='C',a=num(),b=num(),p=cubic?num():a,q=cubic?num():b,e=num(),f=num(),x0=x,y0=y;seg(k=>{const r=1-k;return cubic?[r*r*r*x0+3*r*r*k*a+3*r*k*k*p+k*k*k*e,r*r*r*y0+3*r*r*k*b+3*r*k*k*q+k*k*k*f]:[r*r*x0+2*r*k*a+k*k*e,r*r*y0+2*r*k*b+k*k*f]},e,f,1.1*hypot(X(e,f)-X(x,y),Y(e,f)-Y(x,y)))}}return P.map(p=>Float32Array.from(p))};
const FW0=270,FH0=480,P2=([p,m,f])=>[new Path2D(p),m,f];
const scenes=CARDS.map(d=>{const G=d.big.map(([p,m,f])=>({c:flat(p,m),f}));for(const g of G){g.x0=g.y0=1e9;g.x1=g.y1=-1e9;for(const p of g.c)for(let k=0;k<p.length;k+=2){g.x0=min(g.x0,p[k]);g.x1=max(g.x1,p[k]);g.y0=min(g.y0,p[k+1]);g.y1=max(g.y1,p[k+1])}g.cx=(g.x0+g.x1)/2;g.cy=(g.y0+g.y1)/2}
const R=[];for(const g of[...G].sort((a,b)=>a.cy-b.cy)){let r=R.at(-1);if(!r||g.cy>r.y1)R.push(r={y0:g.y0,y1:g.y1,i:R.length});r.y0=min(r.y0,g.y0);r.y1=max(r.y1,g.y1);g.r=r}
const y0=R[0]?.y0??52,y1=R.at(-1)?.y1??(d.trail?382:546);const fine=cl((min(...G.map(g=>g.x1-g.x0),99)-14)/46,.4,1);return{...d,fine:fine*(d.mild??1),G,R,ink:G[0]?.f??d.ink,lut:ramp(d.stops),y0,y1,h:y1-y0,small:d.small.map(P2),late:(d.late||[]).map(P2),marks:d.grid&&d.grid.marks.map(m=>[P2(m[0]),m[1][1]]),was:d.link&&{big:d.link.big.map(P2),small:d.link.small.map(P2)},F:0,eg:mk(FW0,FH0)}});
let OX=0,OY=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fill=(x,S,f,col)=>{for(const g of S.G){x.fillStyle=col||g.f;x.beginPath();for(const p of g.c){for(let k=0;k<p.length;k+=2){if(f)f(p[k],p[k+1],g);else{OX=p[k];OY=p[k+1]}k?x.lineTo(OX,OY):x.moveTo(OX,OY)}x.closePath()}x.fill()}};
// ---------- 틀 채우기 레터링: 글자 칸은 늘고 줄어도 틈의 굵기는 늘 같다. 글자는 꽉 찬 칸에서 같은 굵기의 틈만 파낸 모양
const GAP=8.5;
const bar=(x,X0,Y0,X1,Y1)=>{const r=min(X1-X0,Y1-Y0)/2;x.roundRect(X0,Y0,X1-X0,Y1-Y0,r)};
const hs=(x,y,X0,X1,g)=>bar(x,X0,y-g/2,X1,y+g/2),vs=(x,c,Y0,Y1,g)=>bar(x,c-g/2,Y0,c+g/2,Y1);
const poly=(x,...P)=>{P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()};
// 칸마다: 모서리 둥글기 [왼위, 오위, 오아래, 왼아래]와 파낼 틈
const LET={
R:[[0,1,0,0],(x,X,Y,w,h,g)=>{hs(x,Y+h*.3,X+w*.36,X+w*.64,g);vs(x,X+w*.5,Y+h*.7,Y+h+30,g);x.moveTo(X+w+2,Y+h*.52);x.lineTo(X+w-g*2.6,Y+h*.565);x.lineTo(X+w+2,Y+h*.61);x.closePath()}],
E:[[0,0,0,0],(x,X,Y,w,h,g)=>{hs(x,Y+h*.34,X+w*.4,X+w+30,g);hs(x,Y+h*.66,X+w*.4,X+w+30,g)}],
C:[[1.25,.7,.7,1.25],(x,X,Y,w,h,g)=>hs(x,Y+h*.5,X+w*.42,X+w+30,g*1.5)],
A:[[1,1,0,0],(x,X,Y,w,h,g)=>{vs(x,X+w*.5,Y+h*.27,Y+h*.47,g);vs(x,X+w*.5,Y+h*.7,Y+h+30,g)}],
P:[[0,1,.55,0],(x,X,Y,w,h,g)=>hs(x,Y+h*.36,X+w*.38,X+w*.66,g)],
2:[[.7,1.1,0,0],(x,X,Y,w,h,g)=>{hs(x,Y+h*.34,X-30,X+w*.56,g);hs(x,Y+h*.67,X+w*.44,X+w+30,g)}],
0:[[1.25,1.25,1.25,1.25],(x,X,Y,w,h,g)=>vs(x,X+w*.5,Y+h*.27,Y+h*.73,g)],
6:[[1.25,.8,1.1,1.1],(x,X,Y,w,h,g)=>{hs(x,Y+h*.3,X+w*.45,X+w+30,g);hs(x,Y+h*.7,X+w*.36,X+w*.64,g)}],
1:[[1,0,0,0],(x,X,Y,w,h,g)=>poly(x,[X-2,Y+h*.34],[X+w*.36,Y+h*.34],[X+w*.36,Y+h+2],[X-2,Y+h+2])],
3:[[.7,1.1,1.1,.7],(x,X,Y,w,h,g)=>{hs(x,Y+h*.34,X-30,X+w*.56,g);hs(x,Y+h*.66,X-30,X+w*.56,g)}],
4:[[0,0,0,0],(x,X,Y,w,h,g)=>{vs(x,X+w*.48,Y-30,Y+h*.42,g);poly(x,[X-2,Y+h*.68],[X+w*.5,Y+h*.68],[X+w*.5,Y+h+2],[X-2,Y+h+2])}],
5:[[0,0,1.1,.7],(x,X,Y,w,h,g)=>{hs(x,Y+h*.34,X+w*.44,X+w+30,g);hs(x,Y+h*.67,X-30,X+w*.56,g)}],
7:[[0,.4,0,0],(x,X,Y,w,h,g)=>poly(x,[X-2,Y+h*.36],[X+w*.46,Y+h*.36],[X+w*.24,Y+h+2],[X-2,Y+h+2])],
8:[[1.1,1.1,1.1,1.1],(x,X,Y,w,h,g)=>{hs(x,Y+h*.3,X+w*.36,X+w*.64,g);hs(x,Y+h*.7,X+w*.36,X+w*.64,g)}],
9:[[1.1,1.1,.8,1.25],(x,X,Y,w,h,g)=>{hs(x,Y+h*.3,X+w*.36,X+w*.64,g);hs(x,Y+h*.7,X-30,X+w*.55,g)}]};
const letter=(x,ch,X,Y,w,h,notch)=>{const[r,cut]=LET[ch],R=min(w,h,150)*.34;x.save();x.beginPath();if(notch){const[sx,ny]=notch,q=R*.8;x.moveTo(X,Y);x.lineTo(X+w-R,Y);x.arcTo(X+w,Y,X+w,Y+R,R);x.arcTo(X+w,ny,X+w-q,ny,q);x.lineTo(sx,ny);x.lineTo(sx,Y+h);x.lineTo(X,Y+h);x.closePath();h=ny-Y}else x.roundRect(X,Y,w,h,r.map(v=>v*R));x.clip();x.beginPath();x.rect(X-60,Y-60,w+120,h+400);cut(x,X,Y,w,h,GAP);x.fill('evenodd');x.restore()};
const share=(ws,tot,gap)=>{const s=(tot-gap*(ws.length-1))/ws.reduce((p,q)=>p+q);let o=0;return ws.map(v=>{const r=[o,v*s];o+=v*s+gap;return r})};
// 박자마다 칸의 비율이 바뀌고, 마우스나 손가락이 닿은 쪽 칸이 커진다
let LP=null;const rep=n=>LP?((n%LP.n)+LP.n)%LP.n:n;
const sway=(ws,t,b,k,a)=>{const n=floor(t/b),q=back((t/b-n)*2.1),T=(m,i)=>1+a*sin(rep(m)*2.4+i*2.1+k);return ws.map((w,i)=>w*mix(T(n-1,i),T(n,i),q))};
const near=(ws,p,L,k)=>{if(k<.004)return ws;const c=share(ws,L,0);return ws.map((w,i)=>w*(1+1.5*k*exp(-(((c[i][0]+c[i][1]/2-p)/(L*.2))**2))))};
// ---------- 변형: a는 세기(0이면 원래 글자), t는 이 장에 머문 시간
// 표지: 빛이 옮겨 다니는 글자 순서
const HOP=[[95,125],[180,300],[300,470],[270,120],[60,300],[180,470],[300,260],[60,470]];
const SRC={trade:(S,t)=>({x:180+120*sin(t*1.7),y:S.y0+S.h*(.5+.42*sin(t*1.1)),k:.5}),pillar:(S,t)=>LP?{x:180+140*cos(t*LP.w),y:330,k:.7}:({x:180+170*sin(max(0,t-1)*.8),y:330,k:.7}),stack:(S,t)=>({x:230,y:150,k:.85}),dust:(S,t)=>LP?{x:285-55*cos(t*LP.w),y:300+130*sin(t*LP.w),k:.7}:({x:t>4?90+(t-4)*70:330-max(0,t-1.1)*190,y:300,k:.9*(1-cl((t-1.9)*1.6))+.9*cl((t-4.6)*2)}),wave:(S,t)=>({x:180+170*sin(t*1.3),y:300+170*cos(t*1.05),k:.7})};
const FX={
fit(x,S,t,a,p){x.fillStyle=S.ink;const[A0,A1]=[14,332],b=S.beat,q=S.q||(S.q={x:180,y:300,k:0});{const n=rep(floor(t/b)),H=HOP[((n%HOP.length)+HOP.length)%HOP.length],e=p||{x:H[0],y:S.y0+(H[1]-52)*S.h/494};if(x==sm.x){q.x+=(e.x-q.x)*.26;q.y+=(e.y-q.y)*.26;q.k+=((p?1:.62*a)-q.k)*.12}const f=t/b-floor(t/b);S.src={x:q.x,y:q.y,k:(.25+.6*exp(-f*3.2))*max(a,p?1:0)}}const py=q.y-S.y0,px=q.x-A0,rows=share(near(sway([1,1.12,.95],t,b,0,.16*a),py,S.h,q.k),S.h,GAP),at=i=>q.k*exp(-(((rows[i][0]+rows[i][1]/2-py)/(rows[i][1]*.6+20))**2));
const c0=share(near(sway([1.08,.92],t,b,1,.12*a),px,A1,at(0)),A1,GAP),c1=share(near(sway([1,1,1.06],t,b,2.2,.12*a),px,A1,at(1)),A1,GAP),c2=share(near(sway([1,.9,1,.98],t,b,4,.12*a),px,A1,at(2)),A1,GAP),y=rows.map(r=>r[0]+S.y0);
'RE'.split('').forEach((c,i)=>letter(x,c,A0+c0[i][0],y[0],c0[i][1],rows[0][1]));
// P의 빈 아래쪽으로 6이 올라와 맞물린다
const up=min(rows[1][1]*.3,rows[2][1]*.62),P=c1[2],s6=c2[3],stem=max(P[0]+min(P[1]*.34,30),min(s6[0]-GAP,A1-GAP-60));
'CA'.split('').forEach((c,i)=>letter(x,c,A0+c1[i][0],y[1],c1[i][1],rows[1][1]));letter(x,'P',A0+P[0],y[1],P[1],rows[1][1],[A0+stem,y[1]+rows[1][1]-up]);
if(x==sm.x){const z=share([1,.9,1,.98],A1,GAP);S.now=[[c2[0][0],c2[0][1],z[0][1]],[c2[1][0],c2[1][1],z[1][1]],[c2[2][0],stem-c2[2][0],z[2][1]],[stem+GAP,A1-stem-GAP,z[3][1]]].map(([X,w,w0])=>[(A0+X)/W*FW,(A0+X+w)/W*FW,92*(1+.8*cl(w/w0-1,-.3,.6))])}String(S.year).slice(0,3).split('').forEach((c,i)=>letter(x,c,A0+c2[i][0],y[2],i==2?stem-c2[2][0]:c2[i][1],rows[2][1]));letter(x,String(S.year)[3],A0+stem+GAP,y[2]-up,A1-stem-GAP,rows[2][1]+up)},
trade(x,S,t,a){const v=beatRows(S.R.map(r=>r.y1-r.y0),t+S.beat,S.beat).map((h,i)=>mix(S.R[i].y1-S.R[i].y0,h,a)),n=S.R.length,gap=n>1?S.R[1].y0-S.R[0].y1:0,s=(S.h-gap*(n-1))/v.reduce((p,q)=>p+q);let y=S.y0;const P=v.map(h=>{const o=y;y+=h*s+gap;return[o,h*s]});fill(x,S,(X,Y,g)=>{const r=g.r,p=P[r.i];OX=X;OY=p[0]+(Y-r.y0)/(r.y1-r.y0)*p[1]})},
pillar(x,S,t,a){const spin=LP?.28*sin(t*LP.w):max(0,t-1)*.8,z=LP?.72:1,rr=LP?192:174;for(let k=0;k<2;k++){if(k&&a<.02)break;fill(x,S,(X,Y,g)=>{const r=g.r,d=r.i%2?-1:1,o=(g.cx-180)/360*PI*z+d*spin+k*PI,c=((o+PI)%(2*PI)+2*PI)%(2*PI)-PI,q=cl(c+(X-g.cx)/360*PI*z,-PI/2,PI/2),m=(r.y0+r.y1)/2;OX=mix(X,180+rr*sin(q),k?1:a);OY=mix(Y,m+(Y-m)*(.8+.2*cos(q)),k?1:a);if(k&&a<1)OX=c>0?mix(420,OX,a):mix(-60,OX,a)})}},
lens(x,S,t,a,ptr){const c=ptr||{x:180+105*sin(t*1.1-.9),y:300+165*sin(t*.73+.2)};S.src={x:c.x,y:c.y,k:.95*a};fill(x,S,(X,Y)=>{const p=X-c.x,q=Y-c.y,k=(p*p+q*q)/22500,f=k<1?1+1.15*a*(1-k)*(1-k):1;OX=c.x+p*f;OY=c.y+q*f})},
stack(x,S,t,a){const N=13,w=t*.9;for(let k=N;k>=0;k--){if(k&&a<.01)continue;const l=k*5.7*a;x.save();x.translate(cos(w)*l,sin(w)*l);fill(x,S,null,k%2?S.back:null);x.restore()}},
dust(x,S,t,a){if(!S.dots){const s=mk(W,H,1);fill(s.x,S);const d=s.x.getImageData(0,0,W,H).data;S.dots=[];for(let y=38;y<H;y+=6)for(let q=3;q<W;q+=6)if(d[(y*W+q)*4+3]>120)S.dots.push(q,y)}
const k=max(0,t-1.1),m=LP?.1*(1-cos(t*LP.w)):k<2.2?io(k/2.2):1-io((k-2.4)/1.7);if(m<.002){fill(x,S);return}x.fillStyle=S.ink;x.beginPath();const d=S.dots;for(let j=0;j<d.length;j+=2){const r=rnd(j),q=cl(m*1.7-(1-d[j]/W)*.7),b=r*6.3+(LP?.4*sin(t*LP.w):t*.4),l=q*q*(40+150*rnd(j+.5)),s=6.2-3.4*q,X=d[j]+cos(b)*l+60*q*q,Y=d[j+1]+sin(b)*l-110*q*q*r;x.rect(X-s/2,Y-s/2,s,s)}x.fill()},
wave(x,S,t,a){fill(x,S,(X,Y)=>{OX=X+9*a*sin(Y*.021+t*2.1);OY=Y+17*a*sin(X*.018+t*1.9+Y*.004)})}};
// ---------- 가장자리 색: 글자를 흐린 높이로 보고, 글자색에서 바탕색까지를 여러 색으로 칠한다.
// 흐린 폭은 글자가 변하는 자리(S.src)에서만 넓어서, 나머지 글자는 단색에 또렷한 채로 남는다
const FW=FW0,FH=FH0,sm=mk(FW,FH,1),n1=new Float32Array(FW*FH),n2=new Float32Array(FW*FH),tm=new Float32Array(FW*FH),im=sm.x.createImageData(FW,FH);
const blur=(a,b,r)=>{const k=1/(2*r+1);for(let y=0;y<FH;y++){let s=0;const o=y*FW;for(let x=-r;x<=r;x++)s+=a[o+cl(x,0,FW-1)];for(let x=0;x<FW;x++){b[o+x]=s*k;s+=a[o+min(FW-1,x+r+1)]-a[o+max(0,x-r)]}}
const c=new Float32Array(FW);for(let y=-r;y<=r;y++){const o=cl(y,0,FH-1)*FW;for(let x=0;x<FW;x++)c[x]+=b[o+x]}for(let y=0;y<FH;y++){const o=y*FW,p=min(FH-1,y+r+1)*FW,q=max(0,y-r)*FW;for(let x=0;x<FW;x++){a[o+x]=c[x]*k;c[x]+=b[p+x]-b[q+x]}}};
const draw=(x,S,t,a,p)=>{x.save();if(S.clip){x.beginPath();x.rect(0,40,W,519);x.clip()}FX[S.fx](x,S,S.calm?0:t,S.calm?0:a,S.calm?null:p);x.restore()};
const bot=new Float32Array(FW),row=new Float32Array(FW+1);
// 표지의 흘러내린 색: 자리와 길이가 글자 칸을 그대로 따르고, 아래로 갈수록 조금씩 늦게(80, 160, 280ms) 따라온다
const LAG=[[0,0],[.12,.03],[.3,.08],[.55,.16],[1,.28]],HOLD=.015*FH,KN=9,kn=new Float32Array(FW/KN+2),Z=[0,1,2,3].map(()=>new Float32Array(3));
const lag=g=>{let i=0;while(i<LAG.length-2&&g>LAG[i+1][0])i++;return mix(LAG[i][1],LAG[i+1][1],cl((g-LAG[i][0])/(LAG[i+1][0]-LAG[i][0])))};
const pourB=(S,t,d)=>{const o=im.data,L=S.lut,top=(S.y1-62)*FH/H|0,e=(S.y1*FH/H)|0,now=S.now;o.fill(0);let y0=FH;for(let x=0;x<FW;x++){let y=FH-1;while(y>top&&d[(y*FW+x)*4+3]<128)y--;bot[x]=y>top?y:-1;if(y>top)y0=min(y0,y-4)}
const Q=S.hist||(S.hist=[]),z=Q.at(-1);if(z&&(t<z.t-1e-6||t>z.t+.3))Q.length=0;if(Q.length&&t<=Q.at(-1).t+1e-6)Q.at(-1).E=now;else Q.push({t,E:now});if(Q.length>60)Q.shift();
for(let y=max(0,y0);y<FH;y++){const g=cl((y-e-HOLD)/(FH-e-HOLD)),R=.5+20*g**.75,E=cl((y-352)/92),cap=mix(1,.27,E*E*(3-2*E)),b=y*FW,T=t-lag(cl((y-e)/(FH-e))),sp=.03*cl((y-e)/40);
for(const q of Z)q.fill(0);for(let k=-1;k<=1;k++){const T1=T+k*sp;let i=Q.length-1;while(i>0&&Q[i].t>T1)i--;const P=Q[i],P1=Q[min(Q.length-1,i+1)],f=P1.t>P.t?cl((T1-P.t)/(P1.t-P.t)):0;for(let n=0;n<4;n++)for(let m=0;m<3;m++)Z[n][m]+=mix(P.E[n][m],P1.E[n][m],f)/3}
for(let j=0;j<kn.length;j++){let s=0,k=0;for(const[l,r,c]of Z){const u=(j*KN*2-l-r)/(r-l),v=exp(-(u*u*u*u))+1e-6;s+=v*c;k+=v}kn[j]=k/s}
tm.fill(0,0,FW);for(let n=0;n<4;n++){const[l,r]=Z[n],[l1,r1]=now[n],lo=Math.ceil(l1)+2,hi=floor(r1)-3,m=(r1-l1)/(r-l);for(let x=max(0,floor(l)),X=min(FW-1,floor(r));x<=X;x++){const A=min(x+1,r)-max(x,l);if(A<=0||(A<1&&y<e+3))continue;const q=bot[cl(floor(l1+(x+.5-l)*m),lo,hi)];if(q<=0||y<q-4)continue;const h=y-q-HOLD,j=x/KN|0;tm[x]+=h>0?A*exp(-h*mix(kn[j],kn[j+1],x/KN-j)):A}}
for(let z=0;z<2;z++){row[0]=0;for(let x=0;x<FW;x++)row[x+1]=row[x]+tm[x];for(let x=0;x<FW;x++){const p=min(FW,x+.5+R),q=max(0,x+.5-R),i=min(FW-1,p|0),j=q|0;tm[x]=(row[i]+(row[i+1]-row[i])*(p-i)-row[j]-(row[j+1]-row[j])*(q-j))/(2*R)}}
const N=cap/(cap>.99?.7616:mix(1,.7616,cl((cap-.27)/.73)));for(let x=0;x<FW;x++){const v=N*Math.tanh(tm[x]/cap),c=((min(1,v)*1023)|0)*3,z=(b+x)*4;o[z]=L[c];o[z+1]=L[c+1];o[z+2]=L[c+2];o[z+3]=255*min(1,v*50)}}};
const glow=(S,t,a,p)=>{const x=sm.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,FW,FH);x.setTransform(FW/W,0,0,FH/H,0,0);draw(x,S,t,a,p);const d=x.getImageData(0,0,FW,FH).data,o=im.data,L=S.lut,g=S.calm?{x:180+135*sin(t*(LP?LP.w:.95)+S.calm),y:S.y0+S.h*(.5+.46*sin(t*(LP?LP.w:.67)+S.calm*1.7)),k:.85}:SRC[S.fx]&&SRC[S.fx](S,t),q=g?{...g,k:g.k*a}:S.src||{x:180,y:300,k:0},K=still?.8:min(1,q.k*1.5);S.F=1;S.lit=q;if(S.trail){pourB(S,t,d);S.eg.x.putImageData(im,0,0);return}
if(K<.01){o.fill(0)}else{for(let i=0;i<n1.length;i++)n1[i]=n2[i]=d[i*4+3]/255;blur(n1,tm,1);const r=S.soft;blur(n2,tm,r);blur(n2,tm,r);
for(let y=0,i=0;y<FH;y++){const e=y*H/FH-q.y,z0=S.quiet?cl((y*H/FH-S.quiet)/12):1;for(let x=0;x<FW;x++,i++){const h=x*W/FW-q.x,m=z0*K*exp(-(h*h+e*e)/S.reach),v=n1[i]+(n2[i]-n1[i])*m*S.fine,c=((v*1023)|0)*3,z=i*4;o[z]=L[c];o[z+1]=L[c+1];o[z+2]=L[c+2];o[z+3]=255*min(1,m*3.2,(1-v)*9,v*40)}}}
S.eg.x.putImageData(im,0,0)};
// 전환에 쓸 글자 높이: 또렷함, 조금 번짐, 많이 번짐, 글자까지의 거리(두 번 훑어 재기)
const f1=new Float32Array(FW*FH),ds=new Float32Array(FW*FH);
const field=(S,t,a)=>{if(S.fc)return S.fc;const x=sm.x,o=new Uint8Array(FW*FH*4);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,FW,FH);x.setTransform(FW/W,0,0,FH/H,0,0);draw(x,S,t,a,null);const d=x.getImageData(0,0,FW,FH).data,put=(c,b)=>{for(let i=0;i<b.length;i++)o[i*4+c]=255*b[i]+.5};
for(let i=0;i<f1.length;i++){f1[i]=d[i*4+3]/255;ds[i]=f1[i]>.5?0:400}put(0,f1);blur(f1,tm,5);blur(f1,tm,5);put(1,f1);blur(f1,tm,13);blur(f1,tm,13);put(2,f1);
const q=1.4142;for(let y=0,i=0;y<FH;y++)for(let x=0;x<FW;x++,i++){let v=ds[i];if(!v)continue;if(x)v=min(v,ds[i-1]+1);if(y){v=min(v,ds[i-FW]+1);if(x)v=min(v,ds[i-FW-1]+q);if(x<FW-1)v=min(v,ds[i-FW+1]+q)}ds[i]=v}
for(let y=FH-1,i=FW*FH-1;y>=0;y--)for(let x=FW-1;x>=0;x--,i--){let v=ds[i];if(!v)continue;if(x<FW-1)v=min(v,ds[i+1]+1);if(y<FH-1){v=min(v,ds[i+FW]+1);if(x<FW-1)v=min(v,ds[i+FW+1]+q);if(x)v=min(v,ds[i+FW-1]+q)}ds[i]=v}
for(let i=0;i<ds.length;i++)ds[i]=min(1,ds[i]/72);blur(ds,tm,2);put(3,ds);if(S.calm)S.fc=o;return o};
const luts=(A,B)=>{const o=new Uint8Array(1024*8);[A,B].forEach((S,j)=>{for(let i=0;i<1024;i++){for(let c=0;c<3;c++)o[(j*1024+i)*4+c]=S.lut[i*3+c];o[(j*1024+i)*4+3]=255}});return o};
// 이어지는 장(link): 번짐으로 넘어가지 않고 앞 장의 그림에서 시작한다. 달력은 그대로 있고 숫자만 바뀌며, 칸이 1월부터 차례로 짙어진 뒤 아래 숫자가 들어온다
const TURN=2.6,turn=(S,t)=>!S.was||LP||still?1:cl(t/TURN),put=(x,[q,m,f])=>{x.save();x.transform(...m);x.fillStyle=f;x.fill(q);x.restore()};
const lawn=(x,S,u)=>{const G=S.grid,T=S.tone,z=S.was?io(cl((u-.06)/.36)):0;G.cells.forEach(([X,w,y0,h0,y1,h1,v,top],i)=>{const k=S.was?io(cl((u-.2-.42*i/G.cells.length)/.2)):0,y=mix(y0,y1,z),h=mix(h0,h1,z);x.fillStyle=T[min(v,1)];x.beginPath();x.roundRect(X,y,w,h,2);x.fill();if(v>1&&k>0){x.globalAlpha=k;x.fillStyle=T[v];x.fill();x.globalAlpha=1}if(top&&k>0){x.fillStyle=S.dot;x.beginPath();x.arc(X+w/2,y+h/2,2.3*back(k),0,7);x.fill()}});for(const[q,m]of S.marks){x.save();x.transform(m?q[1][0]:1,0,0,q[1][3],q[1][4],mix(q[1][5],m[5],z));x.fillStyle=q[2];x.fill(q[0]);x.restore()}};
// 제목과 큰 숫자: 앞 장의 것은 위로 납작해지고 이 장의 것이 아래에서 자라난다
const morph=(x,S,u)=>{const k=io(cl(u/.34)),flat=(y0,y1,at,h,f)=>{if(h<.01)return;x.save();x.beginPath();x.rect(0,y0,W,y1-y0);x.clip();x.translate(0,at*(1-h));x.scale(1,h);f();x.restore()};for(const[y0,y1,i]of[[46,104,0],[122,234,1]]){const pick=(L,c)=>i?L.slice(c):L.slice(0,c);flat(y0,y1,y0,1-k,()=>pick(S.was.big,S.link.cut).forEach(q=>put(x,q)));flat(y0,y1,y1,k,()=>fill(x,{G:pick(S.G,S.cut)}))}x.globalAlpha=1-k;S.was.small.forEach(q=>put(x,q));x.globalAlpha=k;S.small.forEach(q=>put(x,q));x.globalAlpha=1};
const paint=(x,S,t,a,p)=>{const u=turn(S,t);x.fillStyle=S.base;x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';if(S.trail)x.drawImage(S.eg.c,0,0,W,H);if(S.grid)lawn(x,S,u);if(u<.34)morph(x,S,u);else{draw(x,S,t,a,p);if(!S.trail){x.globalAlpha=S.was?cl((u-.34)/.2):1;x.drawImage(S.eg.c,0,0,W,H);x.globalAlpha=1}S.small.forEach(q=>put(x,q))}S.late.forEach((q,i)=>{const k=io(cl((u-.66-.02*i)/.18));if(k>0){x.save();x.globalAlpha=k;x.translate(0,10*(1-k));put(x,q);x.restore()}})};
// 테마 바꾸기: 글자 모양은 그대로 두고 색만 갈아 끼운다
let theme=THEME0;const rgb01=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),lum=h=>{const[r,g,b]=hex(h);return .2126*r+.7152*g+.0722*b};
const palOf=()=>{const c=THEMES[theme].c;return[c[3],c[4],c[2],c[5]].map(rgb01).concat(THEMES[theme].g)};
const dress=k=>{theme=k;const T=THEMES[k],q=(h,o)=>h&&(o&&h=='#ff4a1c'&&o.base=='#1b2bff'?T.o2:T.c[KEY.indexOf(h)]||h);CARDS.forEach((d,i)=>{const S=scenes[i];S.base=q(d.base);S.back=q(d.back);S.lut=ramp(d.stops.map(([p,c])=>[p,q(c)]));S.G.forEach((g,j)=>g.f=q(d.big[j][2],d));S.ink=S.G[0]?.f??q(d.ink);S.small.forEach((m,j)=>m[2]=q(d.small[j][2]));S.late.forEach((m,j)=>m[2]=q(d.late[j][2]));if(d.grid){S.tone=d.grid.tone.map(([a,b,k])=>TINT(q(a),q(b),k));S.dot=q(d.grid.dot);S.marks.forEach(m=>m[0][2]=q(d.grid.marks[0][0][2]))}if(S.was)for(const n of['big','small'])S.was[n].forEach((m,j)=>m[2]=q(d.link[n][j][2]));S.F=0})};
// 장마다 몇 초마다 되풀이되는지: 모두 6초. 표지는 네 박자, 기둥은 좌우로 살짝 돌고, 흩어지는 글자는 오른쪽 끝만 날린다
const loopOf=S=>S.fx=='fit'?{T:S.beat*4,n:4,w:0,at:t=>[S.beat*4+t,1]}:{T:6,n:1,w:2*PI/6,at:t=>[t,1]};
// 스틸컷으로 남길 순간: 빛이 가장 큰 말을 비켜 가는 때
const STILL={fit:1.2,pillar:0,dust:0,trade:2.7};
const loopFrame=(x,S,t)=>{const L=loopOf(S),[u,a]=L.at(t);LP=L;glow(S,u,a,null);paint(x,S,u,a,null);LP=null};
// ---------- 이어 붙이기: 머문 시간이 끝나면 번짐으로 넘어간다. 쉐이더를 쓸 수 없는 기기에서는 앞 장이 납작해지고 다음 장이 늘어나며 올라온다
let TR=.95;const N=scenes.length,amp=t=>io((t-.75)/1.1);let cur=0,to=-1,dir=1,tl=0,k=0,ptr=null;
const mode='melt';let org=[.5,.9],tap=null,onGo=null;
// 번짐이 시작되는 점: 빛이 머무는 곳(또는 누른 곳)에서 가장 가까운 큰 글자의 한가운데
const aim=(S,x,y)=>{let b=null,d=1e9;const A=S.G.map(g=>(g.x1-g.x0)*(g.y1-g.y0)),M=max(0,...A)*.4;S.G.forEach((g,i)=>{const e=hypot(g.cx-x,g.cy-y);if(A[i]>=M&&e<d){d=e;b=g}});return b?[cl(b.cx/360,.1,.9),cl(b.cy/360,.2,1.5)]:[.5,.6]};
const go=(i,man)=>{if(i<0||i>=N||i==cur||to>=0)return;if(i==cur+1&&scenes[i].was){cur=i;tl=k=0;ptr=null;ui&&ui();return}dir=i>cur?1:-1;to=i;k=0;ptr=null;scenes[i].F=0;TR=man&&TS[mode][2]||TS[mode][0];const s=scenes[cur].lit||{x:180,y:300};org=aim(scenes[cur],...(tap?[tap[0]*360,tap[1]*360]:[s.x,s.y]));tap=null;if(onGo&&!onGo())TR=.95;ui&&ui()};
const step=(dt,play)=>{if(to>=0){k+=dt/TR;if(k>=1){cur=to;to=-1;tl=0;k=0;ui&&ui()}}else if(play){tl+=dt;if(tl>=scenes[cur].dur&&cur<N-1)go(cur+1)}};
const render=(c,x)=>{const Q=c.width/W;x.setTransform(Q,0,0,Q,0,0);const A=scenes[cur],a=still?0:amp(tl),ta=tl+(to<0?0:k*TR);glow(A,ta,a,ptr);if(to<0){paint(x,A,ta,a,ptr);return}const B=scenes[to];if(!B.F)glow(B,0,0,null);const e=io(k),part=(S,y,h,t,a)=>{if(h<.3)return;x.save();x.beginPath();x.rect(0,y,W,h);x.clip();x.translate(0,y);x.scale(1,h/H);paint(x,S,t,a,null);x.restore()};
if(dir>0){part(A,0,H*(1-e),ta,a);part(B,H*(1-e),H*e,0,0)}else{part(B,0,H*e,0,0);part(A,H*e,H*(1-e),ta,a)}};
let playing=!still,ui=null;
globalThis.RECAP={STILL,MELT,loopOf,loopFrame,dress,palOf,THEMES,field,luts,FW,FH,amp,adv(v){tl+=v},get mode(){return mode},get tr(){return TR},get org(){return org},get k(){return k},paint,glow,mk,scenes,step,render,go,N,TR,get cur(){return cur},ptr(p){ptr=p},get to(){return to},get tl(){return tl},still};
// ---------- 화면
const $=i=>document.getElementById(i),cv=$('stage');if(cv){const x=cv.getContext('2d'),gc=$('gl'),GL=still?null:glInit(gc);let nx=null,ni=-1,nf=null;const rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const ready=i=>{if(i<0||i>=N||ni==i&&nx&&nx.w==cv.width)return;if(!nx||nx.w!=cv.width)nx=mk(cv.width,cv.height);const S=scenes[i],Q=nx.w/W;glow(S,0,0,null);nx.x.setTransform(Q,0,0,Q,0,0);paint(nx.x,S,0,0,null);nf=null;ni=i};
onGo=()=>{if(!GL||GL.lost)return false;ready(to);GL.pal(palOf());GL.load(cv,nx.c,cv.width,cv.height);{const A=scenes[cur],B=scenes[to];GL.fields(field(A,tl,amp(tl)),nf||field(B,0,0),FW,FH,luts(A,B))}GL.draw(mode,0,org,rgbOf(scenes[cur].base),rgbOf(scenes[to].base));gc.hidden=false;ni=-1;return true};
const show=()=>{if(to>=0&&GL&&!GL.lost&&!gc.hidden){GL.draw(mode,cl(k),org,rgbOf(scenes[cur].base),rgbOf(scenes[to].base));return}render(cv,x);if(!gc.hidden)gc.hidden=true;if(playing&&to<0&&tl>.5&&tl<1&&cur<N-1){ready(cur+1);if(!nf)nf=field(scenes[cur+1],0,0)}};
const fit=()=>{const w=cv.getBoundingClientRect().width||360,q=min(3,(devicePixelRatio||1)*w/W);cv.width=Math.round(W*max(1,q));cv.height=Math.round(cv.width*16/9);render(cv,x)};
const bars=[...document.querySelectorAll('#bars button')];
ui=()=>{const i=to>=0?to:cur,S=scenes[i];document.body.style.background=S.base;const dark=lum(S.base)<.18;document.body.dataset.on=dark?'dark':'light';bars.forEach((b,j)=>{b.setAttribute('aria-current',j==i?'step':'false');b.firstChild.style.transform=`scaleX(${j<i?1:0})`});$('say').textContent=S.label;$('prev').disabled=i==0;$('next').textContent=i==N-1?'가져가기':'다음';$('play').textContent=playing?'멈춤':'재생'};
const pr=()=>{if(to<0)bars[cur].firstChild.style.transform=`scaleX(${cl(tl/scenes[cur].dur)})`},next=()=>{const i=to>=0?to:cur;if(i==N-1)openOut();else jump(i+1)},prev=()=>jump((to>=0?to:cur)-1);
const jump=i=>{if(i<0||i>=N)return;if(to>=0){cur=to;to=-1;tl=0}if(still||!playing){cur=i;tl=still?0:min(2.6,scenes[i].dur*.4);ui();gc.hidden=true;render(cv,x);pr()}else go(i,1)};
let last=0,skip=0;const loop=now=>{if(!playing)return;requestAnimationFrame(loop);const dt=now-last;if(dt<skip)return;last=now;const s=performance.now();step(min(.05,dt/1000),true);show();pr();skip=min(70,skip*.8+max(0,(performance.now()-s)*1.3-9)*.2)};
const setPlay=v=>{playing=v;ui();if(v){last=performance.now();requestAnimationFrame(loop)}};
$('next').onclick=next;$('prev').onclick=prev;$('play').onclick=()=>setPlay(!playing);bars.forEach((b,i)=>b.onclick=()=>jump(i));
let down=null,hold=0;cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,t:performance.now(),p:playing};hold=setTimeout(()=>{if(down&&!'lens fit'.includes(scenes[cur].fx)){down.h=1;setPlay(false)}},260)};
cv.onpointermove=e=>{if('lens fit'.includes(scenes[cur].fx)&&(e.pointerType=='mouse'||down)){const r=cv.getBoundingClientRect();ptr={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.width*W}}};cv.onpointerleave=()=>{ptr=null;clearTimeout(hold)};cv.onpointercancel=()=>{clearTimeout(hold);if(down?.h)setPlay(down.p);down=null};
cv.onpointerup=e=>{clearTimeout(hold);const d=down;down=null;if(!d)return;if(d.h){setPlay(d.p);return}if(hypot(e.clientX-d.x,e.clientY-d.y)>12){const v=e.clientY-d.y,h=e.clientX-d.x;if(max(abs(v),abs(h))>40)(abs(v)>abs(h)?v:h)<0?next():prev();return}const r=cv.getBoundingClientRect();const f=(e.clientX-r.left)/r.width,h=(e.clientY-r.top)/r.width;if(f<.33)prev();else{tap=[f,h];next();tap=null}};
addEventListener('keydown',e=>{if(!$('out').hidden){if(e.key=='Escape')closeOut(null);return}if(e.target.closest?.('button')&&e.key==' ')return;if(['ArrowRight','ArrowDown'].includes(e.key))next();else if(['ArrowLeft','ArrowUp'].includes(e.key))prev();else if(e.key==' ')setPlay(!playing);else return;e.preventDefault()});
addEventListener('resize',fit);document.addEventListener('visibilitychange',()=>{last=performance.now()});
/*OUT*/
const th=[...document.querySelectorAll('#theme button')],wear=v=>{dress(v);ni=-1;nf=null;th.forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==v));ui()};th.forEach(b=>b.onclick=()=>{if(to>=0){cur=to;to=-1;tl=0;k=0;gc.hidden=true}wear(b.dataset.t);if(still){render(cv,x);return}render(cv,x);if(!playing)setPlay(true);if(cur==N-1)go(1);else tl=max(tl,scenes[cur].dur-1.1)});wear(THEME0);
fit();ui();if(playing)setPlay(true)}
}
