// the opening picture: a table in the morning (and in the evening). A small path tracer over distance fields; 1 unit = 10 cm.
const M_SRC=`#version 300 es
precision highp float;precision highp int;
#define SCN 0
out vec4 O;uniform vec2 R,OFF;uniform vec3 CP,CL;uniform float FOV,SEED,NIGHT;uniform vec3 SUN,SC,ET;uniform vec2 WO;
uint st;uint nx(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;return(w>>22u)^w;}float rn(){return float(nx())/4294967295.;}
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*vn(p);p=p*2.03+vec3(1.7,9.2,3.3);s*=.5;}return a;}
float vor(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.;for(int k=0;k<27;k++){vec3 g=vec3(k%3-1,(k/3)%3-1,k/9-1),c=i+g,o=vec3(h3(c),h3(c+31.4),h3(c+77.7));a=min(a,length(g+o*.8-f));}return a;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// 0 morning (home)  1 clinic  2 medicines  3 reading  4 family
const vec3 C1=vec3(.43,0,.62),C2=vec3(2.02,0,.78),LO=vec3(1.99,0,-.62);
#if SCN==1
const vec3 PH=vec3(.98,.012,.34);const vec2 HS=vec2(.90,.62);const float LEAN=.24,YAW=-.13;
#elif SCN==2
const vec3 PH=vec3(1.10,.012,.02);const vec2 HS=vec2(.42,.86);const float LEAN=.17,YAW=-.13;
#else
const vec3 PH=vec3(1.33,.012,-.02);const vec2 HS=vec2(.42,.86);const float LEAN=.17,YAW=-.13;
#endif
#if SCN==1
const int NC=1;const vec4 CU[4]=vec4[4](vec4(2.10,.74,.72,1.95),vec4(0),vec4(0),vec4(0));const vec4 CK=vec4(0,0,0,0);
#elif SCN==2
const int NC=1;const vec4 CU[4]=vec4[4](vec4(.26,.40,.93,2.55),vec4(0),vec4(0),vec4(0));const vec4 CK=vec4(1,0,0,0);
#elif SCN==3
const int NC=1;const vec4 CU[4]=vec4[4](vec4(.40,.42,.95,2.55),vec4(0),vec4(0),vec4(0));const vec4 CK=vec4(2,0,0,0);
#else
const int NC=4;const vec4 CU[4]=vec4[4](vec4(.36,.22,1.02,2.55),vec4(1.22,-.02,.92,2.2),vec4(.98,1.02,.62,.6),vec4(1.86,.74,.76,.5));const vec4 CK=vec4(0,2,3,1);
#endif
vec3 phL(vec3 p){p-=PH;p.xz=ro(YAW)*p.xz;p.yz=ro(-LEAN)*p.yz;p.y-=HS.y;return p;}
const int NF=8;
#if SCN==1
#define FX vec4(1.72,.115,1.16,.15)
#elif SCN==2
#define FX vec4(-.12,.115,1.02,.15)
#elif SCN==3
#define FX vec4(.62,.115,1.12,.15)
#elif SCN==4
#define FX vec4(.30,.115,1.14,.15)
#else
#define FX vec4(.98,.115,.98,.15)
#endif
const vec4 F[8]=vec4[8](vec4(1.72,1.52,-.42,.30),vec4(2.24,1.40,-.40,.27),vec4(1.98,1.96,-.66,.31),vec4(1.44,1.93,-.80,.25),vec4(2.42,1.86,-.85,.25),vec4(1.98,1.24,-.18,.23),vec4(1.70,2.28,-.95,.21),FX);
const vec3 FN[8]=vec3[8](vec3(-.45,.5,.8),vec3(.45,.45,.8),vec3(.05,.75,.7),vec3(-.6,.8,.45),vec3(.6,.8,.35),vec3(.05,.2,1.),vec3(-.2,1.,.3),vec3(-.35,.75,.6));
vec3 toF(vec3 p,int i){vec3 n=normalize(FN[i]),x=normalize(cross(n,vec3(.2,.1,1.))),z=cross(x,n);p-=F[i].xyz;return vec3(dot(p,x),dot(p,n),dot(p,z));}
float flower(vec3 p,float Rr,float sd){float d=1e9,ph=atan(p.z,p.x);for(int k=0;k<9;k++){float f=float(k)/8.,rk=Rr*(.12+.88*f),nn=5.+floor(f*8.);vec3 q=p*vec3(1.,1.22,1.);float l=length(q),e=q.y/max(l,.001);
 float w=ph+float(k)*2.4+sd;float sc=abs(sin(w*nn*.5));float rim=mix(.97,-.12,f*f*.55+f*.45)+.20*(1.-f*.4)*(sc-.6);
 float ru=Rr*.045*sin(w*nn)*smoothstep(rim-.7,rim,e)+Rr*.022*sin(w*nn*3.+f*9.)*smoothstep(rim-.35,rim,e)+Rr*.10*smoothstep(rim-.5,rim,e)*f;
 float s=abs(l-rk-ru)-.0035-.004*(1.-smoothstep(rim-.5,rim,e));d=min(d,max(s,(e-rim)*rk*.8));}return d*.55;}
const int NL=11;
const vec4 LA[11]=vec4[11](vec4(1.55,1.02,-.45,2.7),vec4(2.36,1.05,-.42,.5),vec4(2.32,1.24,-.32,.8),vec4(2.16,1.02,-.24,1.0),vec4(1.42,1.50,-.70,2.9),vec4(2.50,1.45,-.72,.25),vec4(1.90,1.70,-.62,2.0),vec4(2.24,1.72,-.75,.9),vec4(1.60,1.72,-.88,2.5),vec4(2.02,1.02,-.20,1.7),vec4(2.32,2.12,-.95,.9));
float leaf(vec3 p,int i){vec4 a=LA[i];p-=a.xyz;float R0=.24;float b=length(p)-R0*1.1;if(b>.12)return b;p.xz=ro(a.w-1.57)*p.xz;p.yz=ro(.55-.12*float(i%4))*p.yz;p.y+=p.z*p.z*1.1;float t=clamp(p.z/.44+.5,0.,1.);float w=.085*sin(3.1416*pow(t,.75))*(1.+.10*abs(sin(p.z*60.)));p.y-=abs(p.x)*.35;vec2 q=vec2(abs(p.x)-w,abs(p.z)-.22);return max(max(q.x,q.y)*.7,abs(p.y)-.004)*.6;}
float lota(vec3 p,out float m){float y=p.y,r=length(p.xz);m=0.;
 float body=length(vec2(r,(y-.42)*1.06))-.43;body=max(body,-(y-.03));float neck=max(abs(y-.86)-.10,r-(.235+.55*(y-.86)*(y-.86)*8.));float lip=length(vec2(r-.32,y-.955))-.022;float foot=max(abs(y-.03)-.03,r-.24+.4*y);
 float ring=length(vec2(r-.262,y-.79))-.018;float o=smin(smin(body,neck,.07),foot,.03);o=max(o,-max(r-(.21+.55*(y-.86)*(y-.86)*8.),-(y-.72)));return min(smin(o,lip,.03),ring)*.8;}
float cup(vec3 p,float s,float an,out float id){p/=s;float r=length(p.xz),y=p.y;float Ro=.36+.055*smoothstep(0.,.8,y);float o=bx(vec2(r,y-.40),vec2(Ro,.39),.10);float in_=bx(vec2(r,y-.52),vec2(Ro-.036,.44),.10);float d=length(max(vec2(o,-in_)+.012,0.))+min(max(o,-in_)+.012,0.)-.012;
 vec3 q=p;q.xz=ro(an)*q.xz;q-=vec3(.42,.42,0.);float h=length(vec2(bx(q.xy,vec2(.20,.225),.17),q.z*.8))-.040;h=max(h,-(r-Ro+.02));d=smin(d,h,.05);id=0.;float t=max(abs(y-.655)-.004,r-Ro+.03);if(t<d){d=t;id=1.;}return d*s*.9;}
float petal(vec3 p,vec3 c,float a,float s){p-=c;p.xz=ro(a)*p.xz;p/=s;p.y-=p.x*p.x*1.8+p.z*p.z*.9;float d=max(length(vec2(p.x*1.25,p.z+.02*sin(p.x*40.)))-.11,abs(p.y)-.004);return d*s*.6;}
float rb(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec2 book(vec3 p,vec3 c,vec3 h,float a,float id){p-=c;p.xz=ro(a)*p.xz;if(rb(p,h+.02,.01)>.12)return vec2(rb(p,h+.02,.01),id);float cv=max(rb(p,h,.012),-rb(p-vec3(.03,0,0),vec3(h.x+.01,h.y-.022,h.z+.05),.004));float sp=length(vec2(max(abs(p.y)-h.y+.05,0.),p.x+h.x-.035))-.05;cv=min(cv,max(sp,abs(p.z)-h.z));float pg=rb(p-vec3(.0,0,0),vec3(h.x-.035,h.y-.021,h.z-.03),.004);return U(vec2(cv,id),vec2(pg,45.));}
vec2 props(vec3 p){vec2 d=vec2(1e3,0.);
#if SCN==1
 // a stethoscope, put down for a moment
 float b=rb(p-vec3(.55,.08,1.12),vec3(1.05,.12,.52),.02);if(b>.08)return vec2(b,40.);
 vec3 a=vec3(1.30,.05,1.02);for(int i=1;i<=26;i++){float t=float(i)/26.;vec3 c=vec3(1.30-1.15*t+.10*sin(t*7.),.045+.05*exp(-pow((t-.55)/.09,2.)),1.02+.36*sin(t*6.6)*(1.-.3*t));d=U(d,vec2(cap(p,a,c,.034),40.));a=c;}
 vec3 e=a;for(int s=0;s<2;s++){float k=s==0?1.:-1.;vec3 m1=e+vec3(-.16,.0,.15*k),m2=e+vec3(-.44,.0,.17*k),m3=e+vec3(-.60,.03,.07*k);d=U(d,vec2(cap(p,e,m1,.026),40.));d=U(d,vec2(cap(p,m1,m2,.017),41.));d=U(d,vec2(cap(p,m2,m3,.017),41.));d=U(d,vec2(length((p-m3)*vec3(.8,1.,1.))-.036,40.));}
 {vec3 q=p-vec3(1.40,.06,1.04);float r=length(q.xz);float o=bx(vec2(r,q.y),vec2(.165,.045),.02);o=min(o,length(vec2(r-.16,q.y-.035))-.017);float f=max(r-.135,abs(q.y-.043)-.006);d=U(d,vec2(min(o,cap(q,vec3(0,.04,0),vec3(-.14,.01,0),.03)),41.));d=U(d,vec2(f,42.));}
#elif SCN==2
 // a week of doses, and today's two
 {vec3 q=p-vec3(1.80,.112,1.02);q.xz=ro(.12)*q.xz;q/=.85;float b=rb(q,vec3(.62,.13,.19),.03);if(b<.12){float o=rb(q+vec3(0,.03,0),vec3(.60,.10,.17),.03);d=U(d,vec2(o*.85,49.));float cx=clamp(floor((q.x+.595)/.17),0.,6.);vec3 c=q-vec3(-.51+cx*.17,.085,.0);float l=rb(c,vec3(.076,.034,.165),.022);l=min(l,rb(c-vec3(0,-.004,.172),vec3(.03,.012,.014),.008));d=U(d,vec2(l*.85,50.+cx*.01));}else d=U(d,vec2(b*.85,49.));}
 {vec3 q=p-vec3(.62,.045,1.12);q.xz=ro(.5)*q.xz;d=U(d,vec2(cap(q,vec3(-.06,0,0),vec3(.06,0,0),.043),q.x>0.?52.:51.));q=p-vec3(.88,.03,1.22);d=U(d,vec2(max(length(q*vec3(1.,1.9,1.))-.085,abs(q.y)-.028)*.6,51.));}
#elif SCN==3
 // three books, reading glasses, a pencil
 float b=rb(p-vec3(1.32,.35,.18),vec3(.85,.40,.75),.02);if(b<.15){d=U(d,book(p,vec3(1.30,.105,.10),vec3(.70,.105,.50),.10,60.));d=U(d,book(p,vec3(1.34,.295,.10),vec3(.62,.082,.45),-.09,61.));d=U(d,book(p,vec3(1.28,.450,.12),vec3(.54,.070,.40),.16,62.));
  vec3 q=p-vec3(1.27,.60,.20);q.xz=ro(-.22)*q.xz;vec3 g=q;g.x=abs(g.x)-.195;float w=length(g.xy*vec2(1.,1.12));float rim=length(vec2(w-.145,g.z))-.0125;d=U(d,vec2(rim*.85,46.));d=U(d,vec2(cap(vec3(abs(q.x),q.yz),vec3(0,.045,.012),vec3(.055,.025,0),.011),46.));d=U(d,vec2(cap(vec3(abs(q.x),q.yz),vec3(.335,.05,0),vec3(.33,-.02,-.42),.0105),46.));d=U(d,vec2(max(w-.137,abs(g.z)-.002)*.8,48.));}else d=U(d,vec2(b,60.));
 {vec3 q=p-vec3(1.62,.036,1.05);q.xz=ro(.14)*q.xz;vec2 h=abs(q.yz);float hx=max(h.x*.866+h.y*.5,h.y)-.033;float x=q.x+.62;float tip=(length(q.yz)-.034*clamp(x/.16,0.,1.))*.95;float o=max(max(hx,abs(q.x)-.62),tip);d=U(d,vec2(o*.9,x<.045?53.:x<.16?54.:x>1.12?55.:47.));}
#endif
 return d;}
vec2 map(vec3 p){vec2 d=vec2(p.y,1.);d=U(d,vec2(p.z+2.5,2.));d=U(d,vec2(max(p.y-.16,p.z+2.5-.05),3.));
#if SCN<3
 {vec3 q=phL(p);float b=length(max(abs(q)-vec3(HS,.05),0.));if(b<.1){float e=bx(q.xy,HS,HS.x>.6?.075:.115);vec2 w=vec2(e,abs(q.z)-.042)+.016;float f=min(max(w.x,w.y),0.)+length(max(w,0.))-.016;d=U(d,vec2(f,4.));}else d=U(d,vec2(b,4.));}
#endif
 float m;{vec3 q=p-LO;float b=length(q-vec3(0,.5,0))-.68;d=U(d,b>.1?vec2(b,5.):vec2(lota(q,m),5.));}
#if SCN==0
 {vec3 q=p-C1;float b=length(q-vec3(0,.42,0))-.78;if(b>.1)d=U(d,vec2(b,6.));else{float c=cup(q,1.,2.55,m);d=U(d,vec2(c,m>.5?8.:6.));}}
 {vec3 q=p-C2;float b=length(q-vec3(0,.3,0))-.58;if(b>.1)d=U(d,vec2(b,7.));else{float c=cup(q,.72,.5,m);d=U(d,vec2(c,m>.5?8.:7.));}}
#else
 for(int i=0;i<NC;i++){vec3 q=p-vec3(CU[i].x,0,CU[i].y);float k=CU[i].z,b=length(q-vec3(0,.42*k,0))-.78*k;if(b>.1)d=U(d,vec2(b,30.+float(i)));else{float c=cup(q,k,CU[i].w,m);d=U(d,vec2(c,m>.5?8.:30.+float(i)));}}
 d=U(d,props(p));
#endif
 for(int i=0;i<NF;i++){float b=length(p-F[i].xyz)-F[i].w*1.25;if(b>.06){d=U(d,vec2(b,10.+float(i)));}else d=U(d,vec2(flower(toF(p,i),F[i].w,float(i)*1.7),10.+float(i)));}
 float bb=length(p-vec3(1.95,1.4,-.6))-1.1;if(bb<.1){for(int i=0;i<NL;i++)d=U(d,vec2(leaf(p,i),9.));for(int i=0;i<7;i++){vec3 e=F[i].xyz-normalize(FN[i])*F[i].w*.8;d=U(d,vec2(cap(p,LO+vec3(0,.8,0)+(e-LO)*vec3(.12,0,.12),e,.018),9.));}}else d=U(d,vec2(bb,9.));
 if(p.y<.2){d=U(d,vec2(petal(p,vec3(.80,.012,1.22),.4,1.),20.));d=U(d,vec2(petal(p,vec3(1.30,.012,.86),1.9,.9),20.));d=U(d,vec2(petal(p,vec3(1.56,.012,1.16),2.8,1.05),21.));d=U(d,vec2(petal(p,vec3(.08,.012,.95),.9,.85),21.));}
 return d;}
float bump(vec3 p,float id){if(id>=60.)return .0022*vn(vec3(p.x*95.,p.y*95.,p.z*20.))+.0022*vn(vec3(p.x*20.,p.y*95.,p.z*95.));if(id==45.)return .004*vn(vec3(2.,p.y*260.,2.));if(id>=30.&&id<34.)return .003*vn(p*vec3(3.,26.,3.));if(id<1.5)return .0016*vn(vec3(p.x*3.,1.,p.z*60.));if(id<2.5)return .010*fb(p*3.2)+.0025*fb(p*21.);if(id==5.){vec3 q=p-LO;float y=q.y;return y<.72&&y>.10?-.012*smoothstep(.55,.1,vor(vec3(atan(q.z,q.x)*4.2,y*10.,0.))):0.;}if(id==6.||id==7.)return .003*vn(p*vec3(3.,26.,3.));if(id==8.)return .0008*vn(p*30.);if(id==9.)return .002*vn(p*40.);return 0.;}
vec3 N(vec3 p,float id){vec2 e=vec2(1.,-1.)*.0011;
#define G(k) k*(map(p+k).x+bump(p+k,id))
 return normalize(G(e.xyy)+G(e.yyx)+G(e.yxy)+G(e.xxx));}
float march(vec3 o,vec3 d,float b,int n){float t=.002;for(int i=0;i<n;i++){float h=map(o+d*t).x;if(h<.0006+.00008*t)return t;t+=h*.92;if(t>b)break;}return -1.;}
// SUN: where the sun is, SC: its colour, ET: the colour of the sky, WO: where the window sits; the time of day is these four
// the window: two tall panes with bars, and a branch outside it
float win(vec3 p){vec3 l=normalize(SUN),u=normalize(cross(vec3(0,1,0),l)),v=cross(l,u);float r1=sqrt(-2.*log(rn()+1e-6))*.026,a1=6.2832*rn();vec2 q=vec2(dot(p,u),dot(p,v))+r1*vec2(cos(a1),sin(a1));q-=WO;
 vec2 g=abs(q)-vec2(1.95,1.62);if(max(g.x,g.y)>0.)return 0.;if(abs(q.x)<.075||abs(q.y-.35)<.04||abs(abs(q.x)-1.0)<.032)return 0.;
 float s=1.;vec2 b=q-vec2(-2.05,.62);b=ro(-.16)*b;if(abs(b.y+.10*sin(b.x*2.))<.022&&b.x<2.9&&b.x>0.)s=0.;for(int i=0;i<13;i++){float f=float(i);vec2 c=b-vec2(.15+f*.2,-.10*sin((.15+f*.2)*2.));c=ro((i%2==0?1.:-1.)*(.85+.25*sin(f*3.)))*c;c.x-=.23;float w=.10*(1.-pow(abs(c.x)/.24,2.));if(abs(c.x)<.24&&abs(c.y)<w)s=0.;}return s;}
vec3 env(vec3 d){vec3 a=mix(vec3(.50,.40,.36),vec3(.86,.80,.78),smoothstep(-.4,.9,d.y));a+=vec3(5.2,5.4,6.0)*smoothstep(.62,.80,dot(d,normalize(vec3(-.86,.30,.42))))*step(.03,abs(fract(d.y*2.6)-.5));a+=vec3(1.5,1.15,.95)*smoothstep(.5,.9,dot(d,normalize(vec3(.6,.35,.75))));
 vec3 n=vec3(.042,.030,.085)+vec3(.10,.13,.26)*smoothstep(.62,.80,dot(d,normalize(vec3(-.86,.30,.42))))+vec3(.30,.13,.045)*smoothstep(.1,.95,dot(d,normalize(vec3(.75,.45,.5))));return mix(a*ET,n,NIGHT);}
const vec3 LP=vec3(2.75,3.05,.95);
vec3 cosd(vec3 n){float a=rn()*6.2832,u=rn()*2.-1.;return normalize(n+vec3(sqrt(1.-u*u)*vec2(cos(a),sin(a)),u)*.999);}
void mat(float id,vec3 p,out vec3 c,out float ro_,out float me,out float ct,out float tr){c=vec3(.8);ro_=.5;me=0.;ct=0.;tr=0.;
 if(id<1.5){float pl=floor((p.z+9.)/1.35);vec3 q=vec3(p.x*.55+pl*7.3,pl*3.1,p.z*5.);float w=fb(q*vec3(.8,1.,1.)),g=fract(w*7.+p.z*1.2);float f=fb(vec3(p.x*2.,pl,p.z*95.));c=mix(vec3(.46,.235,.11),vec3(.66,.385,.20),smoothstep(.1,.9,g)*.75+.25*w);c*=.72+.5*f;c*=.93+.14*h3(vec3(pl,1.,2.));float gp=abs(fract((p.z+9.)/1.35)-.5);c*=mix(1.,.35,smoothstep(.4965,.499,gp));ct=.5;ro_=.34;}
 else if(id<2.5){c=vec3(.88,.655,.55)*(.955+.08*fb(p*1.3));}
 else if(id<3.5)c=vec3(.93,.87,.82);
 else if(id>=30.&&id<34.){int i=int(id-29.5);vec3 q=p-vec3(CU[i].x,0,CU[i].y);float k=CU[i].z,y=q.y/k+.02*sin(atan(q.z,q.x)*3.+id);bool raw=y<.15;int kk=int(CK[i]+.5);vec3 g=kk==0?mix(vec3(.012,.22,.205),vec3(.04,.33,.30),fb(p*vec3(3.,7.,3.))):kk==1?vec3(.90,.82,.73):kk==2?mix(vec3(.62,.19,.10),vec3(.78,.30,.17),fb(p*vec3(3.,7.,3.))):mix(vec3(.88,.52,.12),vec3(.95,.66,.22),fb(p*4.));c=raw?vec3(.72,.50,.37)*(.8+.4*vn(p*60.)):g;if(!raw){if(vor(p*18.)<.13)c=mix(c,vec3(.12,.07,.06),.8);c=mix(c,vec3(.62,.42,.26),smoothstep(.755,.785,y)*.7);}ct=raw?0.:1.;ro_=.06;}
 else if(id>=60.){c=id<60.5?vec3(.05,.25,.24):id<61.5?vec3(.80,.36,.20):vec3(.88,.70,.42);ro_=.6;}
 else if(id>=40.&&id<56.){if(id<40.5){c=vec3(.03,.24,.23);ct=.7;ro_=.22;}else if(id<41.5){c=vec3(.88,.84,.80);me=1.;ro_=.12;}else if(id<42.5){c=vec3(.88,.86,.84);ct=.6;ro_=.2;}else if(id<45.5){c=vec3(.93,.86,.74)*(.86+.2*vn(vec3(2.,p.y*240.,2.)));}else if(id<46.5){c=vec3(.86,.56,.24);me=1.;ro_=.13;}else if(id<47.5){c=vec3(.95,.62,.08);ct=.8;ro_=.15;}else if(id<48.5){c=vec3(.96);}else if(id<49.5){c=vec3(.95,.92,.88);ct=.8;ro_=.12;}else if(id<50.5){float k=floor((id-50.)*100.+.5);c=.5+.45*cos(vec3(0.,1.7,3.0)+k*.62+.3);c=mix(c,vec3(.95,.75,.62),.35);tr=.3;ct=1.;ro_=.07;}else if(id<51.5){c=vec3(.95,.92,.88);ct=.7;ro_=.15;}else if(id<52.5){c=vec3(.86,.16,.12);ct=1.;ro_=.08;}else if(id<53.5){c=vec3(.07);}else if(id<54.5){c=vec3(.86,.66,.44);}else{c=vec3(.88,.42,.40);}}
 else if(id<4.5){vec3 q=phL(p);if(q.z>.035&&bx(q.xy,HS-.022,HS.x>.6?.055:.098)<0.){c=vec3(.93,.90,.90);ct=1.;ro_=.03;}else{c=vec3(.42,.36,.44);me=1.;ro_=.25;}}
 else if(id<5.5){c=mix(vec3(.93,.66,.27),vec3(.80,.48,.17),smoothstep(.45,.8,fb(p*4.)));me=1.;ro_=.17+.12*fb(p*9.);}
 else if(id<6.5){float y=p.y+.02*sin(atan(p.z-C1.z,p.x-C1.x)*3.);bool raw=y<.15;c=raw?vec3(.72,.50,.37)*(.8+.4*vn(p*60.)):mix(vec3(.012,.22,.205),vec3(.04,.33,.30),fb(p*vec3(3.,7.,3.)));if(!raw){float s=vor(p*17.);if(s<.13)c=vec3(.05,.12,.12);float rim=smoothstep(.755,.785,p.y);c=mix(c,vec3(.62,.42,.26),rim*.8);}ct=raw?0.:1.;ro_=.06;}
 else if(id<7.5){float y=p.y+.015*sin(atan(p.z-C2.z,p.x-C2.x)*3.+1.);bool raw=y<.10;c=raw?vec3(.72,.50,.37)*(.8+.4*vn(p*60.)):vec3(.90,.82,.73);if(!raw){if(vor(p*20.)<.15)c=vec3(.42,.26,.18);c=mix(c,vec3(.62,.42,.26),smoothstep(.54,.57,p.y)*.8);}ct=raw?0.:1.;ro_=.07;}
 else if(id<8.5){c=vec3(.62,.34,.17)*(.93+.14*fb(p*7.));
#if SCN==0
 vec3 k=p.x<1.3?C1:C2;float r=length(p.xz-k.xz)/(p.x<1.3?1.:.72);
#else
 float r=1e3;for(int i=0;i<NC;i++)r=min(r,length(p.xz-CU[i].xy)/CU[i].z);
#endif
 float bb=vor(p*46.);if(r>.33&&bb<.42)c=mix(c,vec3(.86,.66,.46),.75);ct=1.;ro_=.04;}
 else if(id<9.5){c=mix(vec3(.08,.24,.07),vec3(.20,.42,.12),fb(p*9.));tr=.35;ct=.3;ro_=.4;}
 else if(id<19.5){int i=int(id-10.+.5);vec3 q=toF(p,i);float l=length(q*vec3(1,1.22,1))/F[i].w;float k=smoothstep(.1,1.05,l);bool y=(i==1||i==3||i==6);c=y?mix(vec3(.86,.42,.02),vec3(1.,.74,.10),k):mix(vec3(.72,.13,.01),vec3(1.,.42,.03),k);c*=.88+.24*vn(q*22.);if(q.y<-.55*F[i].w&&length(q.xz)<F[i].w*.5)c=vec3(.18,.36,.10);tr=.42;}
 else{c=id<20.5?vec3(1.,.45,.04):vec3(1.,.72,.10);tr=.35;}}
vec3 direct(vec3 p,vec3 n,float tr){vec3 s=vec3(0);vec3 l=normalize(SUN);float nl=dot(n,l),k=nl>0.?nl*(1.-tr*.5):-nl*tr;if(k>0.){float w=win(p);if(w>0.){vec3 o=p+(nl>0.?n:-n)*.004;vec3 ld=normalize(l+.012*(vec3(rn(),rn(),rn())-.5));if(march(o,ld,6.,110)<0.)s+=k*mix(SC,vec3(.10,.15,.28),NIGHT);}}
 if(NIGHT>.5){vec3 q=LP+.28*(vec3(rn(),rn(),rn())-.5)-p;float d=length(q);q/=d;nl=dot(n,q);k=nl>0.?nl*(1.-tr*.5):-nl*tr;if(k>0.&&march(p+(nl>0.?n:-n)*.004,q,d-.1,100)<0.)s+=k*vec3(15.,7.6,3.3)/(d*d*(.7+.12*d)+.35);}return s;}
void main(){vec2 f=gl_FragCoord.xy+OFF;st=uint(f.x)*1973u+uint(f.y)*9277u+uint(SEED)*26699u|1u;nx();nx();vec2 u=(f+vec2(rn()+rn()-1.,rn()+rn()-1.)*.6-R*.5)/R.x*2.*tan(FOV*.00872665);
 vec3 w=normalize(CL-CP),x=normalize(cross(w,vec3(0,1,0))),y=cross(x,w),rd=normalize(w+u.x*x+u.y*y),o=CP;{float a=rn()*6.2832,r=sqrt(rn())*.055;vec3 fp=CP+rd*length(CP-vec3(1.2,.8,.3))/dot(rd,w);o+=(x*cos(a)+y*sin(a))*r;rd=normalize(fp-o);}
 vec3 L=vec3(0),T=vec3(1);for(int b=0;b<5;b++){float t=march(o,rd,30.,b==0?260:120);if(t<0.){L+=T*min(env(rd),b==0?vec3(1.):vec3(7.));break;}vec3 p=o+rd*t;float id=map(p).y;vec3 n=N(p,id);if(dot(n,rd)>0.)n=normalize(n-1.02*rd*dot(n,rd));vec3 c;float r,me,ct,tr;mat(id,p,c,r,me,ct,tr);
  if(id==48.){if(rn()<.09)rd=reflect(rd,n);else T*=.97;o=p+rd*.012;continue;}
  float F0=.04+.96*pow(1.-max(-dot(n,rd),0.),5.);vec3 rj=r*r*(vec3(rn(),rn(),rn())-.5)*2.4;
  if(me>.5){T*=c;rd=normalize(reflect(rd,n)+rj);if(dot(rd,n)<0.)rd=reflect(rd,n);o=p+n*.004;if(NIGHT>.5){vec3 q=normalize(LP-p);L+=T*vec3(5.,2.8,1.2)*pow(max(dot(rd,q),0.),260.);}else L+=T*SC*2.2*pow(max(dot(rd,normalize(SUN)),0.),240.)*win(p);continue;}
  if(ct>0.&&rn()<F0*ct){rd=normalize(reflect(rd,n)+rj);if(dot(rd,n)<0.)rd=reflect(rd,n);if(NIGHT>.5)L+=T*vec3(5.,2.8,1.2)*pow(max(dot(rd,normalize(LP-p)),0.),400.);o=p+n*.004;continue;}
  if(id==4.&&NIGHT>.5)L+=T*c*.55;
  T*=c;L+=T*min(direct(p,n,tr),vec3(9.));float q=max(T.x,max(T.y,T.z));if(b>1){if(rn()>q)break;T/=q;}if(rn()<tr*.45)n=-n;rd=cosd(n);o=p+n*.004;}
 if(any(isnan(L)))L=vec3(0);O=vec4(min(L,vec3(8.)),1.);}`;
const M_POST=`#version 300 es
precision highp float;uniform sampler2D A;uniform float K,EX;out vec4 O;void main(){vec3 c=texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb*K*EX;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);O=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
window.morning=async function(o){const w=o.w,h=o.h;cv=document.createElement('canvas');cv.width=w;cv.height=h;gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_float_blend');gl.bindVertexArray(gl.createVertexArray());const t0=performance.now(),P=prog(M_SRC.replace('SCN 0','SCN '+(o.scn||0))),Q=prog(M_POST);window.tc=performance.now()-t0;
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.useProgram(P);const u=k=>gl.getUniformLocation(P,k);gl.uniform2f(u('R'),o.vw||w,h);gl.uniform2f(u('OFF'),o.ox||0,0);gl.uniform3fv(u('CP'),o.cam);gl.uniform3fv(u('CL'),o.look);gl.uniform1f(u('FOV'),o.fov);gl.uniform1f(u('NIGHT'),o.night?1:0);gl.uniform3fv(u('SUN'),o.sun||[-.67,.5,.55]);gl.uniform3fv(u('SC'),o.sc||[6.6,5,3.5]);gl.uniform3fv(u('ET'),o.et||[1,1,1]);gl.uniform2fv(u('WO'),o.wo||[-.25,1.75]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.SCISSOR_TEST);const ts=128;let i=0;const T0=performance.now();
 // short batches, each waited for: a long queue makes the graphics driver give up
 const settle=async()=>{const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();const t=performance.now();for(;;){const r=gl.clientWaitSync(f,0,0);if(r===gl.ALREADY_SIGNALED||r===gl.CONDITION_SATISFIED)break;if(gl.isContextLost()||r===gl.WAIT_FAILED||performance.now()-t>15000)throw Error('lost');await new Promise(r=>setTimeout(r,0))}gl.deleteSync(f)};
 let q=0;for(;i<o.n;i++){gl.uniform1f(u('SEED'),i*7+1+(o.seed||0)*5001);for(let y=0;y<h;y+=ts)for(let x=0;x<w;x+=ts){gl.scissor(x,y,ts,ts);gl.drawArrays(gl.TRIANGLES,0,3);if(++q%12===0)await settle()}await settle()}
 window.spp=i;gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(Q);gl.uniform1f(gl.getUniformLocation(Q,'K'),1/i);gl.uniform1f(gl.getUniformLocation(Q,'EX'),o.ex||.30);gl.drawArrays(gl.TRIANGLES,0,3);const e=gl.getError();if(e)throw Error('gl '+e);const url=cv.toDataURL('image/png');gl.getExtension('WEBGL_lose_context').loseContext();return url};
