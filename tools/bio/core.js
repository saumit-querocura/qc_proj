// offline signed-distance path-ish tracer. window.rayRender({scene,w,h,n,cam,look,fov,ap,t,out}) -> dataURL (premultiplied alpha png)
const LIB=`#version 300 es
precision highp float;precision highp int;
out vec4 O;uniform vec2 R,OFF;uniform vec3 CP,CL;uniform float FOV,AP,FD,T,SEED,NIGHT;uniform vec4 SA[200];uniform vec4 SB[200];uniform int SN;
float hh(float n){return fract(sin(n)*43758.5453);}
uint st;uint nx(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;return(w>>22u)^w;}float rn(){return float(nx())/4294967295.;}
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*vn(p);p=p*2.03+vec3(1.7,9.2,3.3);s*=.5;}return a;}
float fb3(vec3 p){return .57*vn(p)+.29*vn(p*2.03+3.1)+.14*vn(p*4.1+7.7);}
vec2 vor(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int k=0;k<27;k++){vec3 g=vec3(k%3-1,(k/3)%3-1,k/9-1);vec3 c=i+g;vec3 o=vec3(h3(c),h3(c+31.4),h3(c+77.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}float smax(float a,float b,float k){return -smin(-a,-b,k);}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float rc(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float bez(vec3 p,vec3 A,vec3 B,vec3 C,out float tt){vec3 a=B-A,b=A-2.*B+C;float m=1e9;tt=0.;vec3 q=A;for(int i=1;i<=14;i++){float t=float(i)/14.;vec3 c=A+2.*a*t+b*t*t;vec3 pa=p-q,ba=c-q;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float d=length(pa-ba*h);if(d<m){m=d;tt=t-(1.-h)/14.;}q=c;}return m;}
struct Mt{vec3 c;float r;float s;vec3 sc;float coat;vec3 e;};
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
`;
const MAIN=`
#ifndef SKIN
float skin(vec3 p){return 1e3;}
vec4 skinShade(vec3 p,vec3 n,vec3 v){return vec4(0);}
#endif
#ifndef STEP
#define STEP .8
#endif
vec3 N(vec3 p){vec2 e=vec2(1.,-1.)*.0012;return normalize(e.xyy*mapD(p+e.xyy)+e.yyx*mapD(p+e.yyx)+e.yxy*mapD(p+e.yxy)+e.xxx*mapD(p+e.xxx));}
vec3 NS(vec3 p){vec2 e=vec2(1.,-1.)*.002;return normalize(e.xyy*skin(p+e.xyy)+e.yyx*skin(p+e.yyx)+e.yxy*skin(p+e.yxy)+e.xxx*skin(p+e.xxx));}
vec3 env(vec3 d){vec3 c=mix(vec3(.46,.32,.36),vec3(.80,.84,.95),smoothstep(-.7,.8,d.y));float a=dot(d,normalize(vec3(-.55,.62,.58)));c+=vec3(7.,6.6,6.2)*smoothstep(.86,.93,a);
 c+=vec3(3.2,2.3,2.0)*smoothstep(.80,.90,dot(d,normalize(vec3(.95,.12,-.05))));c+=vec3(1.4,2.0,2.7)*smoothstep(.72,.9,dot(d,normalize(vec3(-.9,.05,-.55))));c+=vec3(2.2)*smoothstep(.9,.95,dot(d,normalize(vec3(.35,.2,.92))));return c;}
bool sph(vec3 o,vec3 d,out vec2 t){float b=dot(o,d),c=dot(o,o)-BR*BR,h=b*b-c;if(h<0.)return false;h=sqrt(h);t=vec2(max(-b-h,0.),-b+h);return t.y>0.;}
float march(vec3 o,vec3 d,float a,float b,int n){float t=a;for(int i=0;i<n;i++){float h=map(o+d*t).x;if(h<.0009*(1.+t*.15))return t;t+=h*STEP;if(t>b)break;}return -1.;}
vec3 cosd(vec3 n){float a=rn()*6.2832,u=rn()*2.-1.;return normalize(n+vec3(sqrt(1.-u*u)*vec2(cos(a),sin(a)),u)*.999);}
vec3 shade(vec3 p,vec3 rd){vec2 m=map(p);vec3 n=N(p);if(dot(n,rd)>0.)n=normalize(n-rd*dot(n,rd)*1.02);Mt M=mat(m.y,p,n);vec3 v=-rd;
 vec3 l=normalize(normalize(vec3(-.55,.62,.58))+.16*(vec3(rn(),rn(),rn())-.5)*2.);float nl=dot(n,l);vec2 bb;sph(p,l,bb);float sh=nl>-.3?(march(p+n*.012,l,.01,min(bb.y,2.6),48)<0.?1.:0.):0.;
 float th=clamp(-map(p+(l-n)*.11-n*.03).x/.16,0.,1.),th2=clamp(-map(p-n*.18+rd*.05).x/.18,0.,1.);
 vec3 wr=clamp((vec3(nl)+M.s*M.sc*.55)/(1.+M.s*M.sc*.55),0.,1.);vec3 c=M.c*wr*mix(vec3(sh),vec3(1.),M.s*M.sc*.22)*vec3(2.35,2.2,2.05);
 vec3 gd=cosd(n);float h=march(p+n*.012,gd,.01,1.1,34);vec3 amb=h<0.?min(env(gd),vec3(3.)):M.c*(.18+.5*smoothstep(0.,1.1,h));c+=M.c*amb*.74;
 c+=M.sc*M.c*M.s*((1.-th)*.9+(1.-th2)*.65);
 float F0=.04,F=F0+(1.-F0)*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(rd,n);vec3 r1=normalize(r+M.r*M.r*1.3*(vec3(rn(),rn(),rn())-.5)*2.);float ro_=march(p+n*.014,r1,.01,.9,26);if(ro_<0.)c+=env(r1)*F*(1.-M.r*.6)*(M.coat>0.?1.:1.);
 if(M.coat>0.){vec3 r2=normalize(r+.05*(vec3(rn(),rn(),rn())-.5));if(march(p+n*.014,r2,.01,.7,22)<0.)c+=min(env(r2),vec3(6.))*(.03+.6*pow(1.-max(dot(n,v),0.),4.))*M.coat;}
 return c+M.e;}
void main(){vec2 f=gl_FragCoord.xy+OFF;st=uint(f.x)*1973u+uint(f.y)*9277u+uint(SEED)*26699u|1u;nx();nx();
 vec2 u=(f+vec2(rn(),rn())-.5-R*.5)/R.y*2.*tan(FOV*.00872665);vec3 w=normalize(CL-CP),x=normalize(cross(w,vec3(0,1,0))),y=cross(x,w);vec3 rd=normalize(w+u.x*x+u.y*y);
 float a=rn()*6.2832,rr=sqrt(rn())*AP;vec3 fp=CP+rd*FD/dot(rd,w),o=CP+(x*cos(a)+y*sin(a))*rr;rd=normalize(fp-o);
 vec3 c=vec3(0);float al=0.;vec2 b;if(sph(o,rd,b)){float t0=b.x;
 #ifdef SKIN
  float t=b.x;bool in_=false;for(int i=0;i<110;i++){float h=skin(o+rd*t);if(h<.0012){in_=true;break;}t+=h*.85;if(t>b.y)break;}
  #ifdef CHECK0
  {float th=march(o,rd,b.x,in_?t:b.y,MS);if(th>0.){c+=shade(o+rd*th,rd);al=1.;in_=false;}}
  #endif
  if(in_){vec3 p=o+rd*t;vec4 s=skinShade(p,NS(p),-rd);c+=s.rgb*(1.-al);al+=(1.-al)*s.a;t0=t+.004;
   float te=t+.02;for(int i=0;i<90;i++){float h=-skin(o+rd*te);if(h<.0012)break;te+=max(h,.004)*.9;if(te>b.y)break;}
   float th=march(o,rd,t0,te,MS);if(th>0.){vec3 q=o+rd*th;vec3 k=shade(q,rd);vec4 vv=veil(q,th-t0,te-t0);k=mix(k,vv.rgb,vv.a);c+=k*(1.-al);al=1.;}
   else{vec4 vv=veil(o+rd*te,te-t0,te-t0);c+=vv.rgb*vv.a*(1.-al);al+=(1.-al)*vv.a;vec3 p2=o+rd*te;vec4 s2=skinShade(p2,-NS(p2),-rd);s2*=.55;c+=s2.rgb*(1.-al);al+=(1.-al)*s2.a;}}
  #ifndef CHECK0
  if(!in_)
  #else
  if(false)
  #endif
 #endif
  {float th=march(o,rd,t0,b.y,MS);if(th>0.){c+=shade(o+rd*th,rd)*(1.-al);al=1.;}}}
 O=vec4(min(c,vec3(9.)),al);}`;
let gl,cv,progs={},quad;
function sh(ty,s){const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(o),m=/0:(\d+)/.exec(e);throw Error(e.slice(0,500)+' >> '+(m?s.split('\n').slice(m[1]-2,+m[1]+1).join('\n').slice(0,700):''))}return o}
function prog(f){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
const POST=`#version 300 es
precision highp float;uniform sampler2D A;uniform float K,EX;out vec4 O;void main(){vec4 a=texelFetch(A,ivec2(gl_FragCoord.xy),0)*K;float al=clamp(a.a,0.,1.);vec3 c=al>.0005?a.rgb/al:vec3(0);c*=EX;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.55);float lu=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(lu),c,1.10),0.,1.);O=vec4(c*al,al);}`;
window.SC={};
window.rayRender=async function(o){const FW=o.w||512,FH=o.h||FW,CR=o.crop||[0,0,FW,FH],w=CR[2],h=CR[3],S=window.SC[o.scene];if(!cv){cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_float_blend');gl.bindVertexArray(gl.createVertexArray())}
 cv.width=w;cv.height=h;const T0=performance.now();const P=progs[o.scene]||(progs[o.scene]=prog(LIB+S.glsl+MAIN));const Q=progs._||(progs._=prog(POST));window.tc=performance.now()-T0;
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 const d=Object.assign({cam:[0,.2,7],look:[0,0,0],fov:30,ap:.05,t:0,n:24},S.def||{},o);gl.useProgram(P);const u=(k)=>gl.getUniformLocation(P,k);const yw=d.yaw||0,c=d.cam,cy=Math.cos(yw),sy=Math.sin(yw),lx=d.look;const cx=c[0]-lx[0],cz=c[2]-lx[2];const CP=[lx[0]+cx*cy+cz*sy,c[1],lx[2]-cx*sy+cz*cy];
 gl.uniform2f(u('R'),FW,FH);gl.uniform2f(u('OFF'),CR[0],FH-CR[1]-CR[3]);gl.uniform3fv(u('CP'),CP);gl.uniform3fv(u('CL'),lx);gl.uniform1f(u('FOV'),d.fov);gl.uniform1f(u('AP'),d.ap);gl.uniform1f(u('FD'),d.fd||Math.hypot(CP[0]-lx[0],CP[1]-lx[1],CP[2]-lx[2]));gl.uniform1f(u('T'),d.t);gl.uniform1f(u('NIGHT'),d.night?1:0);
 if(S.seg){const g=S.seg(d.t);const a=new Float32Array(800),b=new Float32Array(800);g.forEach((s,i)=>{a.set([...s[0],s[2]],i*4);b.set([...s[1],s[3]],i*4)});gl.uniform4fv(u('SA'),a);gl.uniform4fv(u('SB'),b);gl.uniform1i(u('SN'),g.length)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.SCISSOR_TEST);const ts=d.tile||256;for(let i=0;i<d.n;i++){gl.uniform1f(u('SEED'),i*7+1);for(let y=0;y<h;y+=ts)for(let x=0;x<w;x+=ts){gl.scissor(x,y,ts,ts);gl.drawArrays(gl.TRIANGLES,0,3)}const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.clientWaitSync(s,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,1));gl.deleteSync(s)}
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(Q);gl.uniform1f(gl.getUniformLocation(Q,'K'),1/d.n);gl.uniform1f(gl.getUniformLocation(Q,'EX'),d.ex||.29);gl.bindTexture(gl.TEXTURE_2D,tx);gl.drawArrays(gl.TRIANGLES,0,3);const r=cv.toDataURL('image/png');gl.deleteTexture(tx);gl.deleteFramebuffer(fb);const e=gl.getError();if(e)throw Error('gl '+e);return r};
