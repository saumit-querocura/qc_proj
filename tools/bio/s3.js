const V3=(a,b,k=1)=>a.map((v,i)=>v+(b[i])*k),NR=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};const RNG=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// neurons: a cell body, dendrites that fork, one long axon that reaches the next cell
SC.neurons={def:{cam:[0,0,8.6],look:[0,0,0],fov:30,ap:.17,fd:8.3},seg:()=>{const r=RNG(77),A=[];const C=[[-1.05,.75,.25,.36],[1.15,1.05,-.75,.30],[.55,-.75,.35,.38],[-1.25,-1.3,-.7,.28]];
 const br=(p,d,len,w,dep)=>{const n=dep>1?2:3;for(let i=0;i<n;i++){const q=V3(p,d,len/n);const w2=w*.80;A.push([p,q,w,w2]);p=q;w=w2;d=NR(V3(d,[r()-.5,r()-.5,(r()-.5)*.6],.62));}if(dep<2&&A.length<172)for(const s of[-1,1]){const pv=NR([d[1],-d[0],(r()-.5)*.6]);br(p,NR(V3(d,pv,s*(.45+r()*.35))),len*.62,w*.78,dep+1)}};
 C.forEach((c,k)=>{const m=k==3?4:6;for(let i=0;i<m;i++){const a=i/m*6.283+k*.9+r()*.5;const d=NR([Math.cos(a),Math.sin(a),(r()-.5)*.8]);br(V3(c.slice(0,3),d,c[3]*.72),d,.78+r()*.3,c[3]*.30,0)}});
 const ax=(a,b,bend)=>{let p=C[a].slice(0,3);const e=C[b].slice(0,3);const N=6;for(let i=1;i<=N;i++){const t=i/N*.86;const q=[0,1,2].map(j=>C[a][j]+(e[j]-C[a][j])*t+Math.sin(t*3.14)*bend[j]);A.push([p,q,.050,.047]);p=q}A.push([p,p.map(v=>v+.001),.095,.095])};ax(0,1,[.1,.35,.2]);ax(1,2,[.5,.1,.1]);ax(0,2,[-.25,-.2,.2]);ax(2,3,[-.1,-.35,.2]);return A.slice(0,199)},glsl:`
#define BR 4.6
#define MS 110
#define STEP .8
vec4 C(int i){return i==0?vec4(-1.05,.75,.25,.36):i==1?vec4(1.15,1.05,-.75,.30):i==2?vec4(.55,-.75,.35,.38):vec4(-1.25,-1.3,-.7,.28);}
vec2 map(vec3 p){float d=1e3;for(int i=0;i<SN;i++){vec3 a=SA[i].xyz,b=SB[i].xyz;float e=rc(p,a,b,SA[i].w,SB[i].w);d=smin(d,e,.055);}float s=1e3;for(int i=0;i<4;i++){vec4 c=C(i);float e=length(p-c.xyz)-c.w;s=min(s,e);}if(s<.4)s+=.10*(fb3(p*3.+2.)-.5);float m=s<d?2.:1.;d=smin(d,s,.20);if(d<.12)d-=.012*vn(p*15.);return vec2(d,m);}
float mapD(vec3 p){float d=1e3;for(int i=0;i<SN;i++)d=smin(d,rc(p,SA[i].xyz,SB[i].xyz,SA[i].w,SB[i].w),.055);float s=1e3;for(int i=0;i<4;i++){vec4 c=C(i);s=min(s,length(p-c.xyz)-c.w);}s+=.10*(fb3(p*3.+2.)-.5);d=smin(d,s,.20)-.012*vn(p*15.);return d-.007*fb3(p*26.)-.002*vn(p*80.);}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.45;M.s=1.;M.coat=.45;M.e=vec3(0);float s=1e3;for(int i=0;i<4;i++){vec4 c=C(i);s=min(s,length(p-c.xyz)-c.w);}float k=smoothstep(.0,1.0,s);vec3 a=mix(vec3(.62,.20,.42),vec3(.86,.44,.28),k);a=mix(a,vec3(.92,.70,.42),smoothstep(.7,1.5,s));a*=.75+.5*fb3(p*7.);M.c=a;M.sc=vec3(1.,.55,.45);
 float w=fract(s*.42-T);M.e=vec3(1.7,.95,.40)*exp(-pow((w-.5)/.045,2.))*smoothstep(.12,.4,s)*.9;return M;}`};
// a capillary bed: artery in, finest vessels, vein out
SC.network={def:{cam:[0,0,8.6],look:[0,0,0],fov:30,ap:.12},seg:()=>{const r=RNG(42),A=[];const J=[];const go=(p,d,w,len,dep,sg)=>{const q=V3(p,d,len);const m=V3(p.map((v,i)=>(v+q[i])/2),[r()-.5,r()-.5,r()-.5],.26*len);A.push([p,m,w,w*.93]);A.push([m,q,w*.93,w*.86]);if(dep==0){J.push([q,sg,w*.86]);return}const s=.50+.12*(3-dep);for(const k of[-1,1])go(q,NR([d[0]*.8+.10*sg,d[1]+k*s,(d[2]+(r()-.5)*.9)*.8]),w*.70,len*.74,dep-1,sg)};
 go([-3.1,.55,0],NR([1,-.18,0]),.27,1.15,3,1);go([3.1,-.45,0],NR([-1,.16,0]),.31,1.15,3,-1);const a=J.filter(j=>j[1]>0),b=J.filter(j=>j[1]<0).sort((x,y)=>x[0][1]-y[0][1]);a.sort((x,y)=>x[0][1]-y[0][1]);a.forEach((x,i)=>{for(const o of[0,1]){const y=b[(i+o)%b.length];if(!y)return;let p=x[0];for(let t=1;t<=4;t++){const u=t/4;const q=[0,1,2].map(j=>x[0][j]+(y[0][j]-x[0][j])*u+Math.sin(u*3.14)*(r()-.5)*.5);A.push([p,q,.062,.062]);p=q}}});return A.slice(0,199)},glsl:`
#define BR 3.5
#define MS 110
#define STEP .85
vec2 map(vec3 p){float d=1e3;for(int i=0;i<SN;i++)d=smin(d,rc(p,SA[i].xyz,SB[i].xyz,SA[i].w,SB[i].w),.06);if(d<.1)d-=.010*vn(p*9.);return vec2(d,1.);}
float mapD(vec3 p){return map(p).x-.004*fb3(p*24.);}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.4;M.s=1.;M.coat=.75;M.e=vec3(0);float k=smoothstep(-.75,.75,p.x+.25*(fb3(p*2.)-.5));vec3 a=vec3(.66,.055,.055),b=vec3(.13,.16,.46);M.c=mix(a,b,k);M.c=mix(M.c,vec3(.55,.10,.32),.6*(1.-abs(k*2.-1.)));M.c*=.8+.4*fb3(p*6.);float v=abs(vn(p*8.)-.5);M.c=mix(M.c,M.c*.45,.5*smoothstep(.02,.004,v));M.sc=mix(vec3(1.,.25,.2),vec3(.5,.45,1.),k);return M;}`};
// a fingertip, close enough to count the ridges
SC.finger={def:{cam:[0,.25,8.],look:[0,.22,0],fov:17.5,ap:.10},glsl:`
#define BR 3.2
#define MS 120
#define STEP .7
float bs(vec3 p){float d=el(p-vec3(0,.15,-.35),vec3(1.22,1.72,.98));float b=rc(p,vec3(0,-.6,-.55),vec3(.02,-3.2,-.75),1.04,1.02);d=smin(d,b,.5);vec3 q=p-vec3(0,-1.62,.62);return d+.055*exp(-pow((q.y+.16*q.x*q.x)*7.,2.));}
float rd_(vec3 p){vec2 q=vec2(p.x*.98,p.y-.18);q+=.10*vec2(vn(p*1.6)-.5,vn(p*1.6+7.)-.5);float up=length(vec2(q.x,q.y*(q.y>0.?.80:.52)));float lo=q.y;float r=up+.07*sin(2.*atan(q.y,q.x)+.6)*smoothstep(.12,.7,up);r=mix(r,sqrt(q.x*q.x+.05)*.45-q.y*.62+.55,smoothstep(-.55,-1.35,lo));return r;}
float rg(vec3 p){float r=rd_(p);float w=.5+.5*cos(r*64.+1.6*(vn(p*3.2)-.5));w=smoothstep(.02,.98,w);w*=.86+.14*smoothstep(.2,.5,vn(p*11.));return w;}
vec2 map(vec3 p){float d=bs(p);if(d<.08){float f=smoothstep(-.1,.45,p.z);d-=.026*(rg(p)-.5)*f;}return vec2(d,1.);}
float mapD(vec3 p){float d=map(p).x;float w=rg(p);vec3 q=p*vec3(9.,9.,2.);vec2 v=vor(q);float pore=smoothstep(.17,.07,v.x)*w;return d+.006*pore-.0035*fb3(p*34.)-.0012*vn(p*95.);}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.42;M.s=1.;M.sc=vec3(1.,.36,.26);M.coat=.55;float w=rg(p);M.c=mix(vec3(.36,.135,.095),vec3(.60,.305,.215),.25+.75*w);M.c=mix(M.c,vec3(.70,.30,.24),.30*smoothstep(.6,1.6,p.y));M.c*=.88+.24*fb3(p*4.);float y=9.;float s=exp(-pow((p.y-y)/.055,2.)),g=exp(-pow((p.y-y)/.34,2.));M.e=vec3(.10,.95,.82)*(s*1.7+g*.24)*(.35+.65*w);return M;}`};

// the whole person: glass skin, and inside it what the site talks about
SC.body={def:{cam:[4.3,1.65,13.6],look:[0,1.32,0],fov:19,ap:.03},seg:()=>{const r=RNG(9),A=[];const CR=(a,b,c,d,t)=>a.map((_,k)=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t));
 const L=(P,w0,w1,n=2)=>{const Q=[];for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++)Q.push(CR(P[Math.max(i-1,0)],P[i],P[i+1],P[Math.min(i+2,P.length-1)],k/n));Q.push(P[P.length-1]);for(let i=0;i<Q.length-1;i++){const u=i/(Q.length-1),v=(i+1)/(Q.length-1);A.push([Q[i],Q[i+1],w0+(w1-w0)*u,w0+(w1-w0)*v])}};
 const both=(P,w0,w1,n)=>{L(P,w0,w1,n);L(P.map((p,i)=>[-p[0]*(1+(r()-.5)*.05),p[1]+(r()-.5)*.03,p[2]]),w0,w1,n)};
 both([[.09,1.02,.04],[.15,1.35,.0],[.19,1.75,.02],[.24,2.18,.05],[.30,2.42,.08]],.040,.027,3);both([[.30,2.42,.08],[.47,2.60,.14],[.53,2.84,.18],[.47,3.10,.12],[.33,3.30,.08]],.016,.004,3);both([[.53,2.84,.18],[.50,2.98,.38],[.36,3.14,.46]],.010,.003,2);
 both([[.10,1.04,.0],[.42,1.18,.0],[.84,1.12,-.02],[1.14,.80,-.02],[1.27,.26,.02],[1.36,-.40,.06],[1.43,-1.05,.12]],.040,.024,3);both([[1.14,.80,-.02],[1.36,.62,.06],[1.48,.26,.10],[1.46,-.1,.12]],.014,.004,2);both([[1.27,.26,.02],[1.19,-.14,.12],[1.20,-.55,.18],[1.27,-.9,.2]],.013,.004,2);both([[1.36,-.40,.06],[1.50,-.75,.14],[1.54,-1.15,.2]],.013,.005,1);both([[.60,1.17,.0],[.76,.86,.32],[.88,.46,.42],[.84,.10,.44]],.012,.003,2);
 L([[.05,.62,-.24],[.05,0,-.28],[.03,-.7,-.26],[.02,-1.5,-.20]],.070,.055,1);both([[.03,-.72,-.26],[.30,-.80,-.24],[.48,-.90,-.24]],.030,.018,1);return A.slice(0,199)},glsl:`
#define BR 4.4
#define MS 120
#define STEP .7
#define SKIN
float mx(vec3 p){return 0.;}
float skin(vec3 p){vec3 q=vec3(abs(p.x),p.y,p.z);float d=el(p-vec3(0,2.82,-.06),vec3(.62,.70,.76));
 d=smin(d,el(p-vec3(0,2.46,.16),vec3(.47,.62,.55)),.18);d=smin(d,el(p-vec3(0,2.10,.30),vec3(.30,.20,.30)),.22);d=smin(d,el(q-vec3(.30,2.42,.34),vec3(.20,.20,.28)),.16);
 d=smin(d,el(q-vec3(.17,2.80,.60),vec3(.24,.055,.10)),.12);d=smax(d,-(length(q-vec3(.215,2.64,.80))-.120),.12);d=smin(d,el(q-vec3(.205,2.635,.575),vec3(.135,.075,.10)),.035);
 d=smin(d,rc(p,vec3(0,2.72,.66),vec3(0,2.46,.82),.045,.078),.085);d=smin(d,length(q-vec3(.068,2.425,.745))-.050,.045);
 float lp=.018*cos(p.x*17.);d=smin(d,el(p-vec3(0,2.262+lp*.6,.665),vec3(.165,.034,.085)),.035);d=smin(d,el(p-vec3(0,2.195,.650),vec3(.135,.042,.085)),.035);d+=.022*exp(-pow((p.y-2.231)/.013,2.))*smoothstep(.19,.10,q.x)*smoothstep(.4,.6,p.z);
 vec3 e=q-vec3(.635,2.56,-.04);e.xz=ro(.35)*e.xz;float ear=el(e,vec3(.055,.185,.115));ear=smax(ear,-el(e-vec3(.05,.01,.02),vec3(.035,.12,.065)),.03);d=smin(d,ear,.05);
 d=smin(d,rc(p,vec3(0,2.15,-.12),vec3(0,1.22,-.16),.335,.40),.16);d=smin(d,rc(q,vec3(.16,1.62,-.22),vec3(1.02,1.14,-.16),.17,.24),.26);
 float t=el(p-vec3(0,.22,-.04),vec3(1.10,1.30,.64));t=smin(t,el(q-vec3(.46,.55,.36),vec3(.56,.44,.26)),.30);t=smin(t,el(p-vec3(0,-1.25,-.02),vec3(.92,1.25,.56)),.45);d=smin(d,t,.24);
 d=smin(d,length(q-vec3(1.24,.88,-.08))-.36,.26);d=smin(d,rc(q,vec3(1.34,.78,-.06),vec3(1.50,-1.0,.02),.31,.235),.14);d=smin(d,rc(q,vec3(1.50,-1.0,.02),vec3(1.52,-2.4,.24),.235,.17),.08);
 float cl=rc(q,vec3(.10,1.20,.30),vec3(1.02,1.24,.10),.045,.05);d=smin(d,cl,.15);d+=.030*exp(-pow(p.x/.16,2.))*smoothstep(.2,.45,p.z)*smoothstep(1.1,.7,p.y)*smoothstep(-1.6,-.6,p.y);return d;}
float gy(vec3 p){p.x=abs(p.x)+3.;vec3 q=p*13.+1.6*vec3(vn(p*4.4),vn(p*4.4+9.),vn(p*4.4+21.));vec3 S=sin(q),C=cos(q);float g=S.x*C.y+S.y*C.z+S.z*C.x;vec3 G=vec3(C.x*C.y-S.z*S.x,-S.x*S.y+C.y*C.z,-S.y*S.z+C.z*C.x);float d=abs(g)/max(length(G),.45)/13.;return .7*exp(-d*d/(.013*.013))+.3*exp(-d*d/(.036*.036));}
float brn(vec3 p){vec3 q=(p-vec3(0,2.99,-.12))*1.10;float sx=abs(q.x);float d=el(vec3(sx-.21,q.y,q.z),vec3(.29,.42,.60));d=smax(d,-(sx-.010),.04);d=smax(d,-(q.y+.27),.08);if(d<.12)d+=.034*gy(p)-.006;d=smin(d,el(vec3(sx-.15,q.y+.33,q.z+.34),vec3(.22,.15,.2)),.03);return smin(d,rc(p,vec3(0,2.62,-.20),vec3(0,2.08,-.30),.070,.030),.05);}
float spi(vec3 p){float y=p.y;float z=-.36-.10*sin((y+.2)*1.1)+.10*smoothstep(1.2,2.2,y);vec3 q=p-vec3(0,0,z);float s=mix(.23,.16,smoothstep(.2,1.9,y));float k=(fract(y/s)-.5)*s;float w=mix(.155,.10,smoothstep(0.,1.9,y));float d=smax(length(q.xz)-w,abs(k)-s*.36,.03);d=min(d,max(length(q.xz)-w*.8,-1.));float a=rc(vec3(abs(q.x),k,q.z),vec3(.06,0,-.08),vec3(w*1.75,.02,-.14),.035,.022);float b=rc(vec3(q.x,k,q.z),vec3(0,0,-.10),vec3(0,-.05,-.27),.034,.022);d=min(d,min(a,b));return max(d,max(y-2.2,-y-2.2));}
float rib(vec3 p){float d=1e3;float sx=abs(p.x);for(int i=0;i<9;i++){float f=float(i);float rx=mix(.50,.99,smoothstep(0.,4.5,f))*(1.-.06*smoothstep(5.,8.,f)),rz=mix(.34,.56,smoothstep(0.,4.,f));float yb=1.16-f*.205;vec2 c=vec2(sx/rx,(p.z+.05)/rz);float l=length(c);float an=atan(c.y,c.x);float y=yb-.16*(sin(an)+1.)-.10*cos(an)*0.-.05*f*.5*(sin(an)+1.);float ds=(l-1.)*min(rx,rz)*.9;vec2 q=vec2(ds,(p.y-y)*.85);float e=length(q*vec2(1.5,1.))-.030;float op=(an-(f<3.5?.15:.98-.05*f))*rz;d=min(d,max(e,op));}
 float st=el(p-vec3(0,.62,.525),vec3(.085,.44,.030));return d*.75;}
float lng(vec3 p){vec3 q=p;float s=p.x>0.?1.:-1.;q.x=abs(p.x);float br=1.+.022*0.;vec3 c=(q-vec3(.50,.28,-.02))/br;float ty=smoothstep(-.6,.9,c.y);float d=el(vec3(c.x/(1.-.34*ty)+.05*ty,c.y,c.z),vec3(.355,.80,.42))*.8;d=smax(d,-(q.x-.12),.08);if(s>0.)d=smax(d,-el(p-vec3(.14,.06,.26),vec3(.36,.42,.34)),.08);d=smax(d,-el(q-vec3(.45,-.72,0),vec3(.6,.36,.6)),.06);float f1=c.y+.0+.5*c.z+.2*c.x;d+=.02*smoothstep(.03,.0,abs(f1));return d*br;}
float hrt(vec3 p){float b=fract(T);float bt=exp(-pow((b-.12)/.07,2.))+.55*exp(-pow((b-.36)/.08,2.));vec3 q=(p-vec3(.13,.16,.30))*(1.+.05*bt);q.xy=ro(.62)*q.xy;float tp=1.-.42*smoothstep(.25,-.42,q.y);vec3 r=q;r.xz/=tp;float d=el(r,vec3(.29,.40,.255))*.75;d=smin(d,el(q-vec3(-.17,.26,-.02),vec3(.17,.17,.17)),.06);d=smin(d,el(q-vec3(.13,.29,-.06),vec3(.18,.13,.15)),.05);return d/(1.+.05*bt);}
float gv(vec3 p){float t;float a=bez(p,vec3(.06,.42,.26),vec3(.0,1.10,.24),vec3(.05,1.02,-.06),t)-.080;a=smin(a,bez(p,vec3(.05,1.02,-.06),vec3(.08,.95,-.26),vec3(.05,.60,-.25),t)-.078,.03);return a;}
float vn_(vec3 p){float a=cap(p,vec3(-.15,.40,.16),vec3(-.15,1.06,.08),.060);a=smin(a,cap(p,vec3(-.14,.0,.05),vec3(-.12,-1.6,-.18),.075),.05);float t;a=min(a,bez(p,vec3(.12,.44,.36),vec3(.16,.70,.30),vec3(.42,.66,.0),t)-.062);a=min(a,rc(vec3(abs(p.x),p.y,p.z),vec3(.14,1.08,.08),vec3(.33,2.62,.02),.036,.006));return a;}
float liv(vec3 p){vec3 q=p-vec3(-.24,-.62,.06);q.xy=ro(-.22)*q.xy;return smax(el(q,vec3(.56,.33,.40))*.8,-(q.y+.20-.28*q.x),.16);}
float sto(vec3 p){float t;float a=bez(p,vec3(.12,-.34,-.02),vec3(.72,-.42,.10),vec3(.36,-.92,.24),t);return smin(a-mix(.13,.20,sin(t*3.1)),bez(p,vec3(.36,-.92,.24),vec3(.18,-1.02,.26),vec3(-.05,-.86,.18),t)-.10,.08);}
float gut(vec3 p){if(p.y>-.92)return p.y+.95;vec3 q=p-vec3(0,0,.08);q.xy+=.06*vec2(sin(p.y*7.+p.z*5.),sin(p.x*8.));float a=abs(sin(q.x*7.5+1.5*sin(q.y*6.)))*.0;float s=length(vec2((fract(q.y/.20)-.5)*.20,(length(vec2(q.x*.8,q.z*1.25))-.34)*.75))-.088;s+=.012*sin(q.x*32.+q.z*20.);return max(s,p.y+1.0);}
float tr(vec3 p){float d=1e3;for(int i=0;i<SN;i++)d=min(d,rc(p,SA[i].xyz,SB[i].xyz,SA[i].w,SB[i].w));return d;}
float win(vec3 p){vec3 q=vec3(abs(p.x),p.y,p.z);float d=cap(p,vec3(0,2.05,.10),vec3(0,.86,.0),.068)-.006*sin(p.y*58.);d=smin(d,cap(q,vec3(.02,.86,0.),vec3(.34,.62,-.02),.042),.05);return d;}
vec2 map(vec3 p){vec2 r=vec2(brn(p),1.);r=U(r,vec2(spi(p),2.));r=U(r,vec2(rib(p),3.));r=U(r,vec2(lng(p),4.));r=U(r,vec2(hrt(p),5.));r=U(r,vec2(min(gv(p),tr(p)),6.));r=U(r,vec2(vn_(p),7.));r=U(r,vec2(liv(p),8.));r=U(r,vec2(sto(p),9.));r=U(r,vec2(win(p),10.));r=U(r,vec2(gut(p),11.));return r;}
float mapD(vec3 p){return map(p).x-.003*fb3(p*22.);}
vec4 veil(vec3 q,float d,float tot){float a=1.-exp(-d*.30);return vec4(mix(vec3(.90,.50,.40),vec3(1.,.72,.60),clamp(tot*.4,0.,1.)),a);}
vec4 skinShade(vec3 p,vec3 n,vec3 v){vec3 b=normalize(n+.03*(vec3(vn(p*40.),vn(p*40.+5.),vn(p*40.+9.))-.5));float nv=abs(dot(b,v));float f=pow(1.-nv,2.0);vec3 r=reflect(-v,b);float a=dot(r,normalize(vec3(-.55,.62,.58)));float s=smoothstep(.80,.96,a),s2=smoothstep(.78,.95,dot(r,normalize(vec3(.95,.12,-.05)))),s3=smoothstep(.7,.95,dot(r,normalize(vec3(-.9,.05,-.55))));vec3 c=mix(vec3(1.15,.74,.60),vec3(.80,.32,.24),f);float hd=smoothstep(1.7,2.3,p.y)*smoothstep(.0,.5,p.z);
 float ld=mix(.62,.30,hd)+mix(.45,.95,hd)*max(dot(b,normalize(vec3(-.70,.50,.42))),0.);float al=clamp(.11+.80*f+.60*hd,0.,.95);vec3 k=c*ld*al+vec3(1.9,1.75,1.7)*(s*.34+s2*.30+s3*.25)*(.35+f);return vec4(k,clamp(al+.25*(s+s2)*(.3+f),0.,.97));}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.4;M.s=1.;M.coat=.6;M.e=vec3(0);float f=fb3(p*9.);vec3 c;if(m<1.5){float g=gy(p);c=mix(vec3(.80,.48,.42),vec3(.52,.20,.18),g*.7);}else if(m<3.5){c=mix(vec3(.80,.70,.54),vec3(.90,.82,.68),f);M.coat=.2;M.r=.6;}else if(m<4.5){c=mix(vec3(.72,.27,.27),vec3(.84,.46,.42),f);vec2 v=vor(p*13.);c=mix(c,vec3(.45,.13,.17),.16*smoothstep(.14,.0,v.y));}
 else if(m<5.5){c=mix(vec3(.60,.03,.035),vec3(.80,.12,.09),f);{vec3 q=p-vec3(.13,.16,.30);q.xy=ro(.62)*q.xy;float w=.02*sin(q.y*26.);float a=abs(q.x-.05+.12*q.y+w);for(int i=0;i<4;i++){float y0=.18-float(i)*.12;float sx=(q.x-.05)*(i%2==0?1.:-1.);if(sx>0.)a=min(a,abs(q.y-y0+sx*.9+.02*sin(sx*30.))*.75);}a=min(a,abs(q.y-.23)*.9);c=mix(c,vec3(.66,.36,.22),.55*smoothstep(.045,.012,a+.03*(f-.5)));c=mix(c,vec3(.62,.03,.03),smoothstep(.013,.006,a));}float b=fract(T);M.e=vec3(.55,.05,.03)*exp(-pow((b-.12)/.08,2.));}else if(m<6.5)c=mix(vec3(.34,.022,.022),vec3(.50,.06,.05),f);else if(m<7.5)c=mix(vec3(.10,.12,.32),vec3(.18,.20,.42),f);else if(m<8.5)c=mix(vec3(.36,.07,.05),vec3(.48,.12,.08),f);else if(m<9.5)c=mix(vec3(.80,.42,.34),vec3(.88,.55,.44),f);else if(m<10.5)c=vec3(.84,.70,.60);else c=mix(vec3(.80,.40,.34),vec3(.88,.54,.44),f);M.c=c;M.sc=clamp(c*1.4+vec3(.25,.05,.03),0.,1.);return M;}`};
