// ---------- 전환 쉐이더(번짐): 앞 장(A)과 다음 장(B)을 사진 두 장으로 넘겨받아 GPU에서 섞는다.
// 같은 식이 scripts/melt.mjs에도 있다(영상용). 한쪽을 고치면 다른 쪽도 고친다
const TV='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const TH=`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float k;uniform vec2 o;uniform vec3 ca,cb,r0,r1,r2,r3;uniform float G;
const float S=1.7777778;
vec3 a(vec2 q){return texture2D(A,clamp(vec2(q.x,q.y/S),.001,.999)).rgb;}
vec3 b(vec2 q){return texture2D(B,clamp(vec2(q.x,q.y/S),.001,.999)).rgb;}
float far(vec2 c){return length(max(c,vec2(1.,S)-c));}
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.6+ns(p*2.1+7.3)*.28+ns(p*4.3+1.7)*.12;}
vec3 ramp(float t){vec3 c=mix(r0,r1,smoothstep(.0,.34,t));c=mix(c,r2,smoothstep(.3,.62,t));return mix(c,r3,smoothstep(.62,1.,t));}
float io(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
`;
// 글자 색수차를 넘기는 데 쓰기: MA, MB는 두 장의 글자 높이(또렷함, 조금 번짐, 많이 번짐, 글자까지의 거리), L은 두 장의 글자가 쓰는 색 띠
const TF=TH+`uniform sampler2D MA,MB,L;
vec3 la(float t){return texture2D(L,vec2(clamp(t,.002,.998),.25)).rgb;}vec3 lb(float t){return texture2D(L,vec2(clamp(t,.002,.998),.75)).rgb;}
vec4 fa(vec2 q){return texture2D(MA,clamp(vec2(q.x,q.y/S),0.,1.));}vec4 fd(vec2 q){return texture2D(MB,clamp(vec2(q.x,q.y/S),0.,1.));}
// 두 장의 색 띠 사이는 회색이 아니라 파랑, 연보라, 주황을 지나간다
vec3 mid(float f,float m){float t=pow(4.*m*(1.-m),.7),W=smoothstep(f*.35,.65+f*.35,t);vec3 z=mix(la(f),lb(f),m),r=mix(mix(la(0.),lb(0.),m),ramp(f),max(G,smoothstep(.04,.36,f)));vec3 c=mix(z,r,W);return mix(c,mix(r0,r2,smoothstep(.15,.75,W)),4.*W*(1.-W)*.9*smoothstep(.45,.85,f));}
float lv(vec4 f,float w){return w<1.?mix(f.x,f.y,w):mix(f.y,f.z,w-1.);}
`;
const MB=`vec2 n=vec2(fb(p*2.2+k*1.2),fb(p*2.2+9.-k*1.2))-.5;vec2 u=p+n*.08*w;
float f=mix(lv(fa(u),w),lv(fd(u),w),m);f=.5+(f-.5)*(1.+w*.42);
vec3 c=mid(f,m);c=mix(a(p),c,smoothstep(0.,.16,q));c=mix(b(p),c,1.-smoothstep(.84,1.,q));gl_FragColor=vec4(c,1.);}`;
// lag 가장 먼 곳의 시간차, cut 녹기가 끝나는 때, mix 두 장이 섞이는 구간, inn과 out은 녹기와 뭉치기의 곡선
const melt=({lag,cut,mix:[m0,m1],blur,inn,out})=>{const n=v=>v.toFixed(4);return TF+`float bz(float x,vec4 c){x=clamp(x,0.,1.);float t=x;for(int i=0;i<6;i++){float r=1.-t,X=3.*r*r*t*c.x+3.*r*t*t*c.z+t*t*t-x,D=3.*r*r*c.x+6.*r*t*(c.z-c.x)+3.*t*t*(1.-c.z);t=clamp(t-X/max(D,.05),0.,1.);}float r=1.-t;return 3.*r*r*t*c.y+3.*r*t*t*c.w+t*t*t;}
void main(){vec2 p=vec2(v.x,v.y*S);float l=length(p-o)/far(o),s=clamp((k-${n(lag)}*l)/${n(1-lag)},0.,1.);
float q=s<${n(cut)}?.5*bz(s/${n(cut)},vec4(${inn.map(n)})):.5+.5*bz((s-${n(cut)})/${n(1-cut)},vec4(${out.map(n)}));
float w=1.5*${n(blur)}*pow(max(0.,sin(q*3.14159)),.9),m=smoothstep(${n(m0)},${n(m1)},s);`+MB};
// 번짐: 글자 가장자리의 색이 부풀어 글자를 녹이고, 같은 색이 다시 뭉쳐 다음 장의 글자가 된다. [저절로 넘어갈 때 초, 쉐이더, 직접 넘길 때 초]
const MELT={lag:.12,cut:.42,mix:[.2,.66],blur:.8,inn:[.45,0,.8,.75],out:[.2,.35,.35,1]};
const TS={melt:[1.25,melt(MELT),.85]};
globalThis.TRANS={TV,TS,MELT};

const glInit=cv=>{const g=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});if(!g)return null;const sh=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);return h};
const P={};for(const m in TS){const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,TV));g.attachShader(p,sh(g.FRAGMENT_SHADER,TS[m][1]));g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;P[m]={p,u:Object.fromEntries(['A','B','k','o','ca','cb','MA','MB','L','r0','r1','r2','r3','G'].map(n=>[n,g.getUniformLocation(p,n)]))}}
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
const T=[0,1,2,3,4].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return t});let pal=[[0,0,0],[0,0,0],[0,0,0],[0,0,0],1],lost=false;cv.addEventListener('webglcontextlost',()=>lost=true);
const put=(i,c)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c)};
return{get lost(){return lost},load(a,b,w,h){if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}put(0,a);put(1,b)},fields(a,b,w,h,l){[a,b].forEach((d,i)=>{g.activeTexture(g.TEXTURE2+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d)});g.activeTexture(g.TEXTURE4);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,l.length/8,2,0,g.RGBA,g.UNSIGNED_BYTE,l)},draw(m,k,o,ca,cb){const{p,u}=P[m];g.viewport(0,0,cv.width,cv.height);g.useProgram(p);g.uniform1i(u.A,0);g.uniform1i(u.B,1);if(u.MA){g.uniform1i(u.MA,2);g.uniform1i(u.MB,3);g.uniform1i(u.L,4)}g.uniform1f(u.k,k);g.uniform2f(u.o,...o);if(u.ca)g.uniform3f(u.ca,...ca);if(u.cb)g.uniform3f(u.cb,...cb);['r0','r1','r2','r3'].forEach((n,i)=>u[n]&&g.uniform3f(u[n],...pal[i]));if(u.G)g.uniform1f(u.G,pal[4]);g.drawArrays(g.TRIANGLE_STRIP,0,4)},pal(v){pal=v}}};
