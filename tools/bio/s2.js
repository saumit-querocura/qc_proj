SC.brain={def:{cam:[6.6,1.5,4.0],look:[0,-.14,-.10],fov:28,ap:.05},glsl:`
#define BR 2.6
#define MS 120
#define STEP .55
float gn(vec3 p){vec3 q=p*1.5+.42*vec3(vn(p*1.6),vn(p*1.6+9.),vn(p*1.6+21.));return vn(q*1.75+4.)*.86+vn(q*3.3+1.)*.14;}
float gy(vec3 p){p.x=abs(p.x)+3.;vec3 q=p*8.6+1.9*vec3(vn(p*1.9),vn(p*1.9+9.),vn(p*1.9+21.))+.5*vec3(vn(p*5.),vn(p*5.+3.),vn(p*5.+7.));vec3 S=sin(q),C=cos(q);float g=S.x*C.y+S.y*C.z+S.z*C.x;vec3 G=vec3(C.x*C.y-S.z*S.x,-S.x*S.y+C.y*C.z,-S.y*S.z+C.z*C.x);float d=abs(g)/max(length(G),.45)/8.6;return .7*exp(-d*d/(.024*.024))+.3*exp(-d*d/(.062*.062));}
float hem(vec3 p,out float g){float sx=abs(p.x);vec3 q=vec3(sx-.50,p.y-.18,p.z);q.y+=.10*q.z*q.z*.3;float d=el(q,vec3(.72,1.02,1.48));d=smin(d,el(vec3(sx-.64,p.y+.42,p.z-.35),vec3(.46,.42,.82)),.18);d=smax(d,-(sx-.028),.09);d=smax(d,-(p.y+.62+.12*p.z),.2);g=0.;if(d<.3){g=gy(vec3(p.x+sign(p.x)*.0,p.y,p.z));d+=.085*g-.02;}return d;}
float cbl(vec3 p,out float g){vec3 q=p-vec3(0,-.72,-.92);float d=el(vec3(abs(q.x)-.36,q.y,q.z),vec3(.56,.40,.52));g=pow(1.-abs(sin((q.y+.25*q.z*q.z+.05*vn(q*5.))*34.)),2.);return d+.035*g;}
float stm(vec3 p){return rc(p,vec3(0,-.45,-.32),vec3(0,-1.72,-.62),.27,.17);}
vec2 map(vec3 p){float g;vec2 r=vec2(hem(p,g),1.);r=U(r,vec2(cbl(p,g),2.));float s=stm(p);r=vec2(smin(r.x,s,.06),s<r.x?3.:r.y);r.x=smax(r.x,-(p.y+1.62),.04);return r;}
float mapD(vec3 p){return map(p).x-.004*fb3(p*17.)-.0012*vn(p*70.);}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.4;M.s=1.;M.sc=vec3(1.,.42,.34);M.coat=.8;M.e=vec3(0);float g=0.;float f=fb3(p*4.);if(m<1.5){hem(p,g);M.c=mix(vec3(.74,.40,.34),vec3(.84,.54,.45),f);M.c=mix(M.c,vec3(.42,.13,.13),smoothstep(.15,.95,g)*.8);float v=abs(vn(p*vec3(4.4)+vec3(3.))-.5),v2=abs(vn(p*8.5+8.)-.5);M.c=mix(M.c,vec3(.55,.05,.07),.75*smoothstep(.020,.006,v)*(1.-g));M.c=mix(M.c,vec3(.42,.10,.24),.5*smoothstep(.022,.005,v2)*(1.-g));}
 else if(m<2.5){cbl(p,g);M.c=mix(vec3(.72,.38,.33),vec3(.38,.13,.12),g*.8);}else M.c=mix(vec3(.86,.68,.56),vec3(.80,.52,.44),f);return M;}`};
SC.lungs={def:{cam:[0,.1,8.6],look:[0,.12,0],fov:31,ap:.05},glsl:`
#define BR 2.7
#define MS 120
#define STEP .6
float lobe(vec3 p,float s,out float fis){vec3 q=p;q.x=q.x*s;float br=1.+.02*sin(T*6.2832);q/=br;vec3 c=q-vec3(.98,-.22,0);float ty=smoothstep(-.9,1.6,c.y);float d=el(vec3(c.x/(1.-.26*ty)+.20*ty,c.y*(c.y>0.?1.06:1.),c.z/(1.-.25*ty)),vec3(.80,1.55,.86))*.72;d=smax(d,-(q.x-.20-.10*smoothstep(-.2,.9,q.y)),.16);
 if(s<0.)d=smax(d,-el(q-vec3(.12,-.62,.45),vec3(.62,.66,.6)),.14);d=smax(d,-el(q-vec3(.95,-2.05,-.05),vec3(1.1,.62,.95)),.12);
 float f1=c.y-.10+.75*c.z*.7+.25*c.x+.03*sin(c.x*6.);fis=abs(f1);if(s>0.){float f2=c.y-.28-.10*c.x+.03*sin(c.x*5.);if(f1>0.||c.z>.1)fis=min(fis,max(abs(f2),-(c.z)));}
 return (d+.055*smoothstep(.07,.0,fis))*br;}
float tra(vec3 p,out float rg){rg=0.;float w=.0;float d=cap(p,vec3(0,2.05,-.02),vec3(0,.72,-.02),.215);rg=smoothstep(-.2,.6,sin(p.y*44.));float t;float b=min(bez(p,vec3(0,.78,-.02),vec3(-.12,.50,0),vec3(-.62,.22,0),t)-.155,bez(p,vec3(0,.78,-.02),vec3(.12,.50,0),vec3(.62,.20,0),t)-.145);float rb=smoothstep(-.2,.6,sin(length(p-vec3(0,.8,0))*46.));if(b<d)rg=rb;d=smin(d,b,.12);return d-.016*rg;}
vec2 map(vec3 p){float f,g;vec2 r=vec2(min(lobe(p,1.,f),lobe(p,-1.,g)),1.);if(r.x<.2)r.x+=.012*(fb3(p*4.)-.5);r=U(r,vec2(smax(tra(p,g),p.y-2.0,.03),2.));return r;}
float mapD(vec3 p){vec2 m=map(p);if(m.y<1.5){vec2 v=vor(p*6.5);return m.x+.0016*smoothstep(.14,.0,v.y)-.0025*vn(p*55.);}return m.x-.002*vn(p*50.);}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.44;M.s=1.;M.sc=vec3(1.,.42,.38);M.coat=.8;M.e=vec3(0);float f=fb(p*2.6);if(m<1.5){vec2 v=vor(p*6.5+.25*vn(p*9.));M.c=mix(vec3(.62,.20,.20),vec3(.80,.40,.36),smoothstep(.3,.7,f));M.c=mix(M.c,vec3(.45,.13,.17),.24*smoothstep(.16,.0,v.y));float a=abs(vn(p*3.6+5.)-.5);M.c=mix(M.c,vec3(.50,.09,.12),.45*smoothstep(.02,.004,a));}
 else{float g;tra(p,g);M.c=mix(vec3(.74,.36,.32),vec3(.90,.80,.72),g);}return M;}`};
SC.dna={def:{cam:[0,0,8.4],look:[0,0,0],fov:30,ap:.10},glsl:`
#define BR 4.2
#define MS 130
#define STEP .55
const float K=1.55,DY=.262;
vec3 W(vec3 p){p.xy=ro(-.52)*p.xy;return p;}
vec2 map(vec3 p0){vec3 p=W(p0);if(abs(p.y)>3.3)return vec2(abs(p.y)-3.2,1.);float a=p.y*K+T*6.2832;vec3 q=p;q.xz=ro(-a)*q.xz;vec2 r=vec2(1e3,1.);float cs=.62;for(int k=0;k<2;k++){float s=k==0?1.:-1.;vec2 c=k==0?vec2(1.,0.):vec2(cos(2.35),sin(2.35));vec2 e=q.xz-c;float d=length(e)-.125;d*=cs;
  for(int j=-1;j<=1;j++){float yi=(floor(p.y/DY)+.5+float(j))*DY;float an=yi*K+T*6.2832;vec3 o=vec3(ro(an)*c,yi).xzy;d=smin(d,length(p-o)-.172,.13);vec3 o2=vec3(ro(an+.11*s)*(c*.80),yi+.06*s).xzy;d=smin(d,length(p-o2)-.135,.06);}r=U(r,vec2(d,1.+float(k)));}
 for(int j=-1;j<=1;j++){float id=floor(p.y/DY)+float(j);float yi=(id+.5)*DY;float an=yi*K+T*6.2832;vec2 a1=ro(an)*vec2(1.,0.),a2=ro(an)*vec2(cos(2.35),sin(2.35));vec2 md=mix(a1,a2,.5+.07*(hh(id)>.5?1.:-1.));for(int k=0;k<2;k++){vec2 A=k==0?a1:a2;vec2 B=md+(A-md)*.045;vec3 pa=p-vec3(A.x,yi,A.y)*vec3(.82,1.,.82),ba=vec3(B.x,yi,B.y)-vec3(A.x,yi,A.y)*vec3(.82,1.,.82);float L=length(ba);vec3 u=ba/L;vec3 s=normalize(cross(u,vec3(0,1,0)));vec3 l=vec3(dot(pa,u)-L*.5,pa.y,dot(pa,s));vec3 bx=abs(l)-vec3(L*.5-.03,.028,.150);float d=length(max(bx,0.))+min(max(bx.x,max(bx.y,bx.z)),0.)-.030;d-=.020*sin(l.x*24.)*sin(l.z*20.+1.)*step(d,.08);float ty=floor(hh(id*1.7)*2.);float m=3.+ty*2.+float(k);r=U(r,vec2(d*.8,m));}}
 return r;}
float mapD(vec3 p){return map(p).x-.0035*fb3(p*16.);}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.34;M.s=1.;M.coat=.6;M.e=vec3(0);vec3 c;if(m<1.5)c=vec3(.20,.10,.30);else if(m<2.5)c=vec3(.44,.07,.13);else if(m<3.5)c=vec3(.07,.27,.27);else if(m<4.5)c=vec3(.62,.40,.17);else if(m<5.5)c=vec3(.13,.22,.38);else c=vec3(.62,.28,.25);M.c=c*(.8+.4*fb3(p*5.));M.sc=clamp(c*1.7+.12,0.,1.);return M;}`};
SC.capsule={def:{cam:[.0,1.5,8.2],look:[0,-.05,0],fov:29,ap:.07},glsl:`
#define BR 3.3
#define MS 120
#define STEP .75
#define SKIN
#define CHECK0
vec3 W(vec3 p){p-=vec3(0,.12,0);p.y-=.05*sin(T*6.2832);p.xy=ro(.72)*p.xy;p.yz=ro(-.16)*p.yz;return p;}
float body(vec3 p,float r,float h){p.y-=clamp(p.y,-h,h);return length(p)-r;}
float skin(vec3 p){vec3 q=W(p);return smax(body(q,.80,1.02),q.y-.02,.01);}
float gr(vec3 p,out float id){float s=.205;vec3 i=floor(p/s);float d=1e3;id=0.;for(int k=0;k<27;k++){vec3 c=i+vec3(k%3-1,(k/3)%3-1,k/9-1);vec3 o=vec3(h3(c),h3(c+17.),h3(c+43.));vec3 x=(c+.5+(o-.5)*.38)*s;if(body(x,.80,1.02)>-.125||x.y>.1)continue;float e=length(p-x)-(.082+.018*o.x);if(e<d){d=e;id=h3(c+71.);}}return min(d,s*.55);}
float tab(vec3 p,vec3 c,float a,float b){p-=c;p.xz=ro(a)*p.xz;p.yz=ro(b)*p.yz;float r=length(p.xz);float d=smax(length(vec3(p.x,p.y+1.15,p.z))-1.34,length(vec3(p.x,p.y-1.15,p.z))-1.34,.03);d=smax(d,r-.56,.05);d=smax(d,-(length(vec2(p.x,p.y-.225))-.045),.03);return d;}
vec2 map(vec3 p){vec3 q=W(p);float id;float c=smax(body(q,.835,1.02),-(q.y+.10),.02);c=smax(c,-body(q,.79,1.02),.01);float gv=abs(q.y-.12)-.02;c+=.012*smoothstep(.03,.0,gv);vec2 r=vec2(c,1.);r=U(r,vec2(max(gr(q,id),body(q,.80,1.02)+.02),2.+id*.9));r=U(r,vec2(tab(p,vec3(-1.30,-1.22,.35),.5,.75),3.));r=U(r,vec2(tab(p,vec3(1.32,1.20,-.35),1.6,-1.0),3.2));return r;}
float mapD(vec3 p){vec2 m=map(p);return m.x-(m.y>=3.?.0045*fb3(p*26.)+.002*vn(p*90.):m.y>=2.?.002*vn(p*50.):0.);}
vec4 veil(vec3 q,float d,float tot){return vec4(.96,.90,.86,.10);}
vec4 skinShade(vec3 p,vec3 n,vec3 v){float f=pow(1.-abs(dot(n,v)),3.);vec3 r=reflect(-v,n);vec3 e=vec3(0);float a=dot(r,normalize(vec3(-.55,.62,.58)));e+=5.*smoothstep(.88,.93,a);e+=vec3(2.4,1.8,1.6)*smoothstep(.84,.9,dot(r,normalize(vec3(.95,.12,-.05))));vec3 c=vec3(1.,.93,.88)*(.10+.9*f)+e*(.08+.8*f);return vec4(c*.9,clamp(.07+.62*f+.2*max(e.x,0.)*(.08+f),0.,.95));}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.3;M.s=.6;M.sc=vec3(1.,.3,.25);M.coat=1.;M.e=vec3(0);if(m<1.5){M.c=vec3(.62,.035,.06);M.r=.16;}else if(m<3.){float id=(m-2.)/.9;M.c=id<.38?vec3(.86,.80,.74):id<.70?vec3(.80,.10,.12):vec3(.86,.52,.10);M.coat=.35;M.sc=vec3(1.,.7,.5);}else{M.c=mix(vec3(.82,.78,.74),vec3(.88,.85,.82),vn(p*30.));M.coat=0.;M.r=.8;M.s=.35;M.sc=vec3(1.,.9,.85);}return M;}`};
SC.cell={def:{cam:[0,.7,8.2],look:[0,0,0],fov:30,ap:.09},glsl:`
#define BR 2.5
#define MS 120
#define STEP .6
#define SKIN
float skin(vec3 p){float l=length(p);if(l>2.35)return l-2.2;return l-1.98-.10*(fb3(p*1.5+T*.0)-.5)-.012*vn(p*13.)-.03*sin(T*6.2832+p.x*2.)*.5;}
float nuc(vec3 p){p-=vec3(-.25,.12,-.1);float d=length(p)-.80;d=d+.018*sin(p.x*6.)*sin(p.y*5.+1.);vec2 v=vor(p*5.2);d+=.028*smoothstep(.17,.06,v.x);vec3 q=p;q.xy=ro(.5)*q.xy;float cut=dot(p,normalize(vec3(.62,.30,.73)))-.30;float sh=smax(d,cut,.03);float core=length(p)-.72;return min(max(sh,-core),1e3);}
float nin(vec3 p){p-=vec3(-.25,.12,-.1);return length(p)-.70+.03*fb3(p*9.);}
float ncl(vec3 p){p-=vec3(-.10,.26,.36);return length(p)-.25-.05*fb3(p*8.);}
float er(vec3 p){vec3 q=p-vec3(-.25,.12,-.1);float l=length(q);float w=.10*fb3(p*2.5);float s=abs(fract((l+w)/.115)-.5)*.115-.018;float reg=max(1.0-l,l-1.42);reg=max(reg,q.y*.8+q.x*.6-.25+.4*vn(p*2.));reg=max(reg,.18-abs(vn(p*2.2+3.)-.45)*2.);return max(s,reg)*.6;}
float mito(vec3 p,vec3 c,vec3 a,out float g){vec3 q=p-c;q.xy=ro(a.x)*q.xy;q.yz=ro(a.y)*q.yz;q.x+=.25*q.y*q.y;float d=cap(q,vec3(0,-.20,0),vec3(0,.20,0),.135);g=sin(q.y*46.+2.*sin(q.x*13.));if(d<.1)d+=.012*g;return d*.8;}
vec2 map(vec3 p){vec2 r=vec2(nuc(p),1.);r=U(r,vec2(ncl(p),3.));vec3 pn=p-vec3(-.25,.12,-.1);r=U(r,vec2(smax(nin(p),dot(pn,normalize(vec3(.62,.30,.73)))-.26,.03),2.));r=U(r,vec2(er(p),4.));float g;
 r=U(r,vec2(mito(p,vec3(1.18,.55,.55),vec3(.6,.3,0),g),5.));r=U(r,vec2(mito(p,vec3(.75,-1.05,.75),vec3(1.5,.2,0),g),5.));r=U(r,vec2(mito(p,vec3(-.55,1.25,.75),vec3(1.2,-.4,0),g),5.));r=U(r,vec2(mito(p,vec3(1.30,-.35,-.1),vec3(-.4,.5,0),g),5.));r=U(r,vec2(mito(p,vec3(-1.35,-.75,.55),vec3(.8,.5,0),g),5.));r=U(r,vec2(mito(p,vec3(.55,1.35,-.1),vec3(-1.,.5,0),g),5.));
 for(int i=0;i<4;i++){float k=float(i);vec3 q=p-vec3(.82+k*.085,.0-.02*k,1.05-k*.05);q.xy=ro(-.25)*q.xy;q.x+=.55*q.y*q.y;r=U(r,vec2((el(q,vec3(.030,.36-.04*k,.24)))*.6,6.));}
 for(int i=0;i<26;i++){float k=float(i);vec3 d=normalize(vec3(hh(k)-.5,hh(k+9.)-.5,hh(k+21.)-.35));vec3 c=d*(1.22+.45*hh(k+4.));r=U(r,vec2(length(p-c)-.045-.055*hh(k+33.),7.+hh(k+2.)*.9));}return r;}
float mapD(vec3 p){return map(p).x-.004*fb3(p*20.)-.0015*vn(p*70.);}
vec4 veil(vec3 q,float d,float tot){float a=1.-exp(-d*.075);return vec4(vec3(.42,.72,.70),a);}
vec4 skinShade(vec3 p,vec3 n,vec3 v){vec3 b=normalize(n+.22*(vec3(vn(p*12.),vn(p*12.+5.),vn(p*12.+9.))-.5));float f=pow(1.-abs(dot(b,v)),2.4);vec3 r=reflect(-v,b);float a=dot(r,normalize(vec3(-.55,.62,.58)));float s=smoothstep(.86,.95,a);vec3 c=mix(vec3(.30,.70,.68),vec3(.05,.45,.46),f);c=c*(.35+.9*f)+s*1.6;return vec4(c,clamp(.03+.86*f+.35*s,0.,.97));}
Mt mat(float m,vec3 p,vec3 n){Mt M;M.r=.4;M.s=1.;M.coat=.5;M.e=vec3(0);vec3 c;if(m<1.5)c=vec3(.40,.17,.50);else if(m<2.5)c=mix(vec3(.55,.24,.58),vec3(.70,.38,.68),fb3(p*9.));else if(m<3.5)c=vec3(.42,.06,.26);else if(m<4.5)c=mix(vec3(.80,.40,.42),vec3(.88,.55,.50),fb3(p*7.));else if(m<5.5){c=vec3(.86,.40,.10);c*=.75+.5*fb3(p*10.);}else if(m<6.5)c=vec3(.88,.64,.20);else c=m>7.45?vec3(.16,.45,.72):vec3(.86,.34,.40);M.c=c;M.sc=clamp(c*1.4+.15,0.,1.);return M;}`};
