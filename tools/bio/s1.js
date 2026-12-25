SC.heart={def:{cam:[0,.15,8.2],look:[0,.12,0],fov:31,ap:.05},glsl:`
#define BR 2.6
#define MS 130
#define STEP .62
float BT(){float b=fract(T);return exp(-pow((b-.12)/.07,2.))+.55*exp(-pow((b-.36)/.08,2.));}
vec3 VQ(vec3 p){p-=vec3(.08,-.42,0.);p.xy=ro(.36)*p.xy;return p;}
float vent(vec3 p){vec3 q=VQ(p);float k=1.+.045*BT();q*=k;float tp=1.-.50*smoothstep(.75,-1.45,q.y);vec3 r=q;r.xz/=tp;float lv=(el(r-vec3(.12,-.02,-.06),vec3(1.02,1.38,.92)))*.62;
 vec3 s=q;s.xz/=1.-.46*smoothstep(.7,-1.2,q.y);float rv=el(s-vec3(-.34,.10,.28),vec3(.86,1.10,.78))*.62;return smin(lv,rv,.16)+.0;}
float cor(vec3 p,out float w){vec3 q=VQ(p);float y=q.y;w=0.;float d=1e3;float wb=.055*sin(y*7.)+.03*sin(y*15.+1.);
 float g=abs(q.x-(.26-.10*y+wb));d=min(d,g-.045*smoothstep(-1.5,.6,y)-.012); // the groove between the ventricles
 for(int i=0;i<4;i++){float fi=float(i);float sd=i%2==0?1.:-1.;float y0=.50-fi*.40;float s=(q.x-(.26-.10*y0))*sd;float slope=.95+.35*hh(fi+2.);float yy=y0-s*slope-.13*sin(s*4.2+fi*1.9)-.03*sin(s*13.+fi);float e=abs(y-yy)*.72;d=min(d,max(e-.034*(1.-s*.85)-.003,max(-s,s-1.05)));
  float s2=s-.34;float yb=y0-.34*slope-.13*sin(.34*4.2+fi*1.9)-s2*(slope*.15)+.05*sin(s2*9.+fi);d=min(d,max(abs(y-yb)*.9-.020*(1.-s2*1.3)-.002,max(-s2,s2-.62)));}
 float av=abs(y-(.80+.07*sin(q.x*4.)))-.05;d=min(d,max(av,-q.z-.3));return d;}
float ves(vec3 p){float t;float a=bez(p,vec3(-.02,.45,.10),vec3(-.22,1.95,.18),vec3(.42,1.80,-.18),t)-.235;float a2=bez(p,vec3(.42,1.80,-.18),vec3(.92,1.70,-.42),vec3(.86,.75,-.62),t)-.205;return smin(a,a2,.05);}
float brs(vec3 p){return min(min(cap(p,vec3(-.10,1.65,.05),vec3(-.34,2.34,.02),.092),cap(p,vec3(.14,1.76,-.02),vec3(.10,2.42,-.06),.080)),cap(p,vec3(.40,1.76,-.15),vec3(.58,2.34,-.2),.078));}
float pul(vec3 p){float t;float a=bez(p,vec3(.16,.42,.62),vec3(.30,1.20,.60),vec3(.62,1.18,.02),t)-.215;float b=cap(p,vec3(.55,1.20,.10),vec3(1.22,1.24,-.12),.145);return smin(a,b,.10);}
float svc(vec3 p){return min(cap(p,vec3(-.74,.55,.0),vec3(-.70,1.95,-.04),.175),cap(p,vec3(-.70,-.35,-.42),vec3(-.70,-1.0,-.46),.17));}
float ra(vec3 p){float d=el(p-vec3(-.80,.42,.12),vec3(.50,.66,.56));vec3 q=p-vec3(-.36,.72,.48);q.xy=ro(-.5)*q.xy;d=smin(d,el(q,vec3(.40,.20,.17))+.028*sin(q.x*26.+3.*sin(q.y*9.)),.16);return d;}
float la(vec3 p){float d=el(p-vec3(.52,.62,-.36),vec3(.62,.42,.50));vec3 q=p-vec3(.88,.60,.18);q.xy=ro(.5)*q.xy;return smin(d,el(q,vec3(.30,.16,.17))+.026*sin(q.x*28.+3.*sin(q.y*11.)),.14);}
vec2 map(vec3 p){float bt=BT();vec2 r=vec2(vent(p),1.);float w;if(r.x<.2){float c=cor(p,w);vec3 q=VQ(p);float fat=smoothstep(.12,-.02,c)*(.4+1.*vn(p*9.));r.x-=.030*fat;r.x-=.026*smoothstep(.022,-.03,c);r.x+=.010*(fb3(p*vec3(5.,5.,5.))-.5);}
 float a=ra(p);if(a<.2)a+=.02*(fb3(p*6.)-.5);a-=.02*(1.-bt)*.6;r=vec2(smin(r.x,a,.10),a<r.x?2.:r.y);a=la(p);if(a<.2)a+=.02*(fb3(p*6.+4.)-.5);r=vec2(smin(r.x,a,.09),a<r.x?2.:r.y);
 float v=pul(p)-.012*bt;r=vec2(smin(r.x,v,.09),v<r.x?4.:r.y);v=min(ves(p)-.012*bt,1e3);v=smin(v,brs(p),.07);r=vec2(smin(r.x,v,.07),v<r.x?3.:r.y);v=svc(p);r=vec2(smin(r.x,v,.09),v<r.x?4.:r.y);
 float cut=max(p.y-2.02+.0*p.x,-9.);r.x=smax(r.x,cut,.03);return r;}
float mapD(vec3 p){vec2 m=map(p);float d=m.x;if(m.y<2.5){vec3 q=VQ(p);float an=.7;q.xy=ro(an)*q.xy;d-=.0050*(vn(q*vec3(46.,7.,20.))-.5)+.0035*(vn(p*30.)-.5)+.0016*vn(p*80.);}else d-=.0035*(vn(p*vec3(14.,60.,14.))-.5)+.0018*vn(p*70.);return d;}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.42;M.s=.85;M.sc=vec3(1.,.22,.16);M.coat=.85;M.e=vec3(0);float w;float mo=fb(p*3.2),fi=fb3(p*13.);
 vec3 mus=mix(vec3(.40,.040,.042),vec3(.62,.115,.095),smoothstep(.3,.7,mo));mus=mix(mus,vec3(.70,.24,.19),.35*smoothstep(.45,.75,fi));vec3 fat=mix(vec3(.86,.62,.30),vec3(.93,.74,.46),fi);
 if(m<1.5){float c=cor(p,w);float f=smoothstep(.12,.0,c+.20*(fb3(p*5.)-.46))*.80;M.c=mix(mus,fat,f);float ar=smoothstep(.014,-.004,c);M.c=mix(M.c,vec3(.60,.045,.05),ar);vec3 q=VQ(p);float v2=abs(vn(p*vec3(6.,5.,6.))-.5);M.c=mix(M.c,vec3(.33,.05,.12),.55*smoothstep(.022,.004,v2)*(1.-f));}
 else if(m<2.5){M.c=mix(mus,vec3(.55,.13,.13),.5);float v2=abs(vn(p*vec3(7.,6.,7.)+3.)-.5);M.c=mix(M.c,fat,.35*smoothstep(.62,.8,fi));M.c=mix(M.c,vec3(.35,.03,.07),.5*smoothstep(.02,.004,v2));}
 else if(m<3.5){M.c=mix(vec3(.70,.13,.11),vec3(.83,.38,.30),smoothstep(.35,.7,mo));float v2=abs(vn(p*9.)-.5);M.c=mix(M.c,vec3(.55,.05,.05),.45*smoothstep(.025,.004,v2));}
 else{M.c=mix(vec3(.16,.19,.42),vec3(.36,.36,.60),smoothstep(.35,.7,mo));M.sc=vec3(.45,.35,.9);}
 return M;}`};
// blood: biconcave discs, one white cell, platelets
SC.blood={def:{cam:[0,0,8.4],look:[0,0,0],fov:30,ap:.16,fd:7.3},seg:(t)=>{let s=11;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};const A=[];for(let i=0;i<900&&A.length<62;i++){const p=[(r()-.5)*6.4,(r()-.5)*6.4,-3.4+r()*4.6],q=.56+r()*.1;if(A.length>0&&A.some(a=>Math.hypot(a[0][0]-p[0],a[0][1]-p[1],(a[0][2]-p[2])*1.1)<.86))continue;if(Math.hypot(p[0]-.95,p[1]+.55,p[2]-.1)<1.25)continue;const a=r()*6.28,b=r()*3.14,sp=t*6.2832;const n=[Math.sin(b)*Math.cos(a+.25*Math.sin(sp+i)),Math.cos(b),Math.sin(b)*Math.sin(a+.25*Math.sin(sp+i))+.35];const l=Math.hypot(...n);p[1]+=.10*Math.sin(sp+i*1.7);p[0]+=.05*Math.cos(sp+i);A.push([p,n.map(v=>v/l),q,r()])}return A},glsl:`
#define BR 5.4
#define MS 120
float rb(vec3 p,vec3 n,float R0,float sd){float y=dot(p,n);float r=length(p-n*y);float an=.03*sin(dot(p,vec3(5.,3.,4.))+sd*20.);float x=clamp(r/R0,0.,1.);float h=R0*(.13+.20*smoothstep(0.,.72,x)*1.05)*sqrt(max(1.-pow(x,5.),0.));y+=an*.6;float d=abs(y)-h;if(r>R0*.80){vec2 q=vec2(r-R0*.80,y);d=length(q)-R0*.235;}return d*.72;}
float wb(vec3 p){p-=vec3(.95,-.55+.06*sin(T*6.2832),.1);float l=length(p)-.80;if(l>.25)return l-.1;vec3 q=p*7.5;float v=vor(q).x;return l+.10*v-.05+.02*sin(p.x*9.)*sin(p.y*8.);}
vec2 map(vec3 p){vec2 r=vec2(1e3,1.);for(int i=0;i<SN;i++){vec3 q=p-SA[i].xyz;float b=length(q)-SA[i].w-.12;if(b>r.x)continue;float d=b>.14?b:rb(q,SB[i].xyz,SA[i].w,SB[i].w);if(d<r.x)r=vec2(d,1.+SB[i].w*.5);}
 r=U(r,vec2(wb(p),2.));for(int i=0;i<7;i++){float k=float(i);vec3 c=vec3(hh(k)*5.-2.5,hh(k+7.)*5.-2.5,hh(k+3.)*2.2-1.);float d=length(p-c)-.3;if(d<.1)d=el(p-c,vec3(.17,.10,.15))+.03*vn(p*13.);r=U(r,vec2(d,3.));}return r;}
float mapD(vec3 p){vec2 m=map(p);float d=m.x;if(m.y<1.6)d-=.0035*fb3(p*13.)+.0009*vn(p*60.);else d-=.006*vn(p*36.);return d;}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.40;M.s=1.;M.sc=vec3(1.,.20,.13);M.coat=.45;M.e=vec3(0);if(m<1.6){M.c=mix(vec3(.60,.035,.035),vec3(.74,.075,.055),fract(m*7.));M.c*=.85+.3*fb3(p*5.);}else if(m<2.5){M.c=mix(vec3(.70,.62,.78),vec3(.86,.82,.90),fb3(p*6.));M.sc=vec3(.8,.55,1.);M.coat=.3;}else{M.c=vec3(.86,.66,.42);M.sc=vec3(1.,.6,.3);}return M;}`};
