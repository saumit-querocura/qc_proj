/* QueroCura: the stream.
 *
 * One vessel runs through the whole page.  It starts under the table in the opening picture, carries blood cells
 * past every section and ends by drawing a heart.  A lens rides along it; at each stop ([data-spec]) it settles on what that
 * section is about: nerve cells, a heart, DNA, a capsule, a fingertip.  Those are pictures made ahead of time (assets/bio,
 * 16 frames each, tools/bio has the models), so they can be as detailed as we like and cost the reader almost nothing.
 *
 * The page stays ordinary HTML.  This file only reads where things are:
 *   [data-body]             the opening section; inside it [data-heart] marks where the vessel begins
 *   [data-spec="heart"]     the lens stops here (a square, empty element) and shows this specimen
 *   [data-exit="left"]      on a stop: leave by this margin, so the vessel does not run under the words below it
 *   [data-via="left|right"] the vessel passes on this side of this element
 *   [data-heart-end]        the vessel ends here as a heart
 *   [data-wash="rose"]      the colour the page is stained with while this section is in view
 * Without WebGL the page is complete without it; with reduced motion it is drawn still.
 * Three.js (r170, MIT) is self-hosted, loaded after first paint, and drawing pauses in a hidden tab. */
const D = document, root = D.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isDark = () => { const t = root.getAttribute("data-theme"); return t ? t === "dark" : root.hasAttribute("data-auto-theme") && matchMedia("(prefers-color-scheme: dark)").matches; };
const WASH = { rose: ["#fbeee9", "#1e1019"], blue: ["#f0f1ea", "#151320"], lilac: ["#f5ece8", "#1b1023"], iodine: ["#f9efdf", "#201410"], teal: ["#ecf1eb", "#101a1b"], paper: ["#fdf8f3", "#170e1c"] };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

/* ------------------------------------------------------------------ the stain: works with no WebGL at all */
(function () {
  const secs = [...D.querySelectorAll("[data-wash]")];
  if (!secs.length) return;
  let cur = "";
  const paint = () => {
    const mid = innerHeight * 0.5; let w = secs[0].dataset.wash;
    for (const s of secs) if (s.getBoundingClientRect().top < mid) w = s.dataset.wash;
    const c = (WASH[w] || WASH.rose)[isDark() ? 1 : 0];
    if (c !== cur) { cur = c; root.style.setProperty("--wash", c); }
  };
  let q = false; const ask = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; paint(); }); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  new MutationObserver(ask).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  paint();
})();

const stops = () => [...D.querySelectorAll("[data-spec]")].filter((e) => e.offsetParent !== null || e.getClientRects().length);
function webgl() { try { return !!D.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } }
const wanted = stops().length || D.querySelector("[data-body],[data-heart-end],[data-via]");
if (wanted && webgl()) {
  const go = () => import("../vendor/three/three.module.min.js?v=170").then(start).catch((e) => { root.classList.add("no-flow"); if (window.console) console.warn("stream off:", e); });
  if (D.readyState === "complete") go(); else addEventListener("load", go, { once: true });
} else root.classList.add("no-flow");

/* the visitor's own rhythm, if they tapped it on the home page (assets/js/qc-beat.js): a push at each beat, then a glide */
let beat = null; try { const b = JSON.parse(sessionStorage.getItem("qc-beat")); if (b && b.bpm > 25 && b.bpm < 245) beat = b; } catch (e) { /* private mode */ }
addEventListener("qc-beat", (e) => { beat = e.detail; });
const phase = () => (((Date.now() - beat.at) * beat.bpm / 60000) % 1 + 1) % 1;

/* ================================================================== the specimens: 4 x 4 frames in one picture */
const TAU = Math.PI * 2, rnd = Math.random, FR = 16;
/* loop: seconds for one round (a beat, a breath); without it the 16 frames are a slow turn, and scrolling turns it too */
const CLIP = { heart: { loop: 1.05 }, lungs: { loop: 4.6, zoom: 1.08 }, neurons: { loop: 5 }, blood: { loop: 9 }, brain: { zoom: 1.02 }, dna: {}, capsule: { zoom: 1.03 }, finger: {}, cell: { zoom: 1.04 }, network: {} };
const art = (f) => new URL("../bio/" + f + "?v=1", import.meta.url).href;
if (root.classList.contains("no-flow")) stops().forEach((e) => { e.style.backgroundImage = "url(" + art((CLIP[e.dataset.spec] ? e.dataset.spec : "blood") + "-still.webp") + ")"; });

function start(T) {
  const small = innerWidth < 760;
  const cv = D.createElement("canvas"); cv.id = "qc-stream"; cv.setAttribute("aria-hidden", "true"); D.body.prepend(cv);
  const R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" });
  R.setClearColor(0, 0); R.autoClear = false; R.toneMapping = T.NoToneMapping;
  let W = 1, H = 1, dpr = 1; const S = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 50, 9000);

  /* a soft studio to reflect: window light, a warm wall, a cool wall */
  { const e = new T.Scene(); e.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p;void main(){vec3 c=mix(vec3(.62,.42,.46),vec3(.95,.95,1.05),smoothstep(-.5,.8,p.y));c+=vec3(5.)*smoothstep(.12,.0,abs(p.x+.55))*smoothstep(-.1,.2,p.y)*smoothstep(.0,.4,p.z);c+=vec3(2.6,2.2,2.)*smoothstep(.9,.96,dot(p,normalize(vec3(.6,.6,.5))));gl_FragColor=vec4(c,1.);}" })));
    const g = new T.PMREMGenerator(R); S.environment = g.fromScene(e, 0.02).texture; g.dispose(); }
  const key = new T.DirectionalLight("#fff2e6", 1.9); key.position.set(-400, 700, 900); S.add(key, new T.HemisphereLight("#ffffff", "#d9a3b4", 0.55));

  /* ---------------------------------------------------------------- the vessel and its red cells */
  const wallU = { uDark: { value: 0 }, uTime: { value: 0 } };
  const wallM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: wallU,
    vertexShader: "varying vec3 n;varying vec3 v;varying vec2 u;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}",
    fragmentShader: `varying vec3 n;varying vec3 v;varying vec2 u;uniform float uDark,uTime;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 N=normalize(n);float w=ns(vec2(u.x*900.,u.y*7.)),w2=ns(vec2(u.x*2600.,u.y*18.));N=normalize(N+vec3(w-.5,w2-.5,0.)*.16);float f=1.-abs(dot(N,v));float r=pow(f,2.2);
    vec3 c=mix(vec3(.93,.50,.50),vec3(.62,.12,.20),smoothstep(.15,.95,f));c=mix(c,mix(vec3(.42,.13,.24),vec3(.96,.42,.46),r),uDark);c*=.9+.2*w2;
    vec3 L=normalize(vec3(-.55,.35,.75));float hi=smoothstep(.955,.995,dot(N,L))+.35*smoothstep(.75,.98,dot(N,L));float b=smoothstep(.55,.95,dot(N,normalize(vec3(.8,-.3,.35))))*.35;
    float a=.13+.72*r+.05*w;a*=smoothstep(0.,.004,u.x);gl_FragColor=vec4(mix(c,vec3(1.,.97,.95),clamp(hi*.8+b*.5,0.,1.)),clamp(a+hi*.42+b*.2,0.,1.)*smoothstep(0.,.002,u.x));\n#include <colorspace_fragment>\n}` });
  let wall = null, L = 1, P = null; const PN = 1600; let rad = 24;
  const rbcG = (() => { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI, r = Math.sin(t); p.push(new T.Vector2(Math.max(r, 0.0001), Math.cos(t) * (0.24 + 0.22 * Math.pow(r, 3)))); } return new T.LatheGeometry(p.reverse(), 30); })();
  const rbc = new T.InstancedMesh(rbcG, new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.32 }), 520);
  rbc.instanceMatrix.setUsage(T.DynamicDrawUsage); rbc.frustumCulled = false; S.add(rbc);
  { const c = new T.Color(); for (let i = 0; i < 520; i++) rbc.setColorAt(i, i % 17 === 0 ? c.set("#e9def5") : c.setHSL(0.985 + rnd() * 0.015, 0.88, 0.30 + rnd() * 0.13)); }

  /* ---------------------------------------------------------------- what is under the lens */
  const none = new T.DataTexture(new Uint8Array(4), 1, 1); none.needsUpdate = true;
  const G = { tA: { value: none }, tB: { value: none }, fA: { value: new T.Vector3() }, fB: { value: new T.Vector3() }, zA: { value: 1 }, zB: { value: 1 }, nA: { value: 4 }, nB: { value: 4 }, uM: { value: 1 }, uBg: { value: new T.Color() }, uDark: { value: 0 } };
  const pics = new Map(); // name -> { t: texture (first one still picture, then all 16 frames), n: frames across, used }
  function fetchPic(p, k, f, n) {
    return fetch(art(f)).then((r) => { if (!r.ok) throw r.status; return r.blob(); }).then((b) => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "premultiply" })).then((im) => {
      if (p.n > n || pics.get(k) !== p) return im.close(); const old = p.t, t = new T.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; R.initTexture(t); p.t = t; p.n = n;
      if (cur === k) { G.tB.value = t; G.nB.value = n; } if (prev === k) { G.tA.value = t; G.nA.value = n; } if (old) { old.image.close(); old.dispose(); } run();
    });
  }
  function pic(k) {
    let p = pics.get(k); if (p) { p.used = performance.now(); return p; } p = { t: null, n: 0, used: performance.now() }; pics.set(k, p);
    fetchPic(p, k, k + "-still.webp", 1).catch(() => {}); fetchPic(p, k, k + (small ? "-s.webp" : ".webp"), 4).catch(() => {});
    if (pics.size > 5) { const o = [...pics].filter(([n, q]) => q.t && n !== cur && n !== prev && n !== k).sort((x, y) => x[1].used - y[1].used)[0]; if (o) { o[1].t.image.close(); o[1].t.dispose(); pics.delete(o[0]); } }
    return p;
  }
  let cur = null, prev = null, mT = 1;
  function show(k) {
    if (!CLIP[k]) k = "blood"; const p = pic(k); if (cur === k || !p.t || (mT < 1 && cur)) return; prev = cur; const a = prev && pics.get(prev);
    G.tA.value = a ? a.t : none; G.nA.value = a ? a.n : 1; G.zA.value = prev ? CLIP[prev].zoom || 1 : 1; G.tB.value = p.t; G.nB.value = p.n; G.zB.value = CLIP[k].zoom || 1; cur = k; mT = calm ? 1 : 0;
  }
  function at16(k, t, y, o) { const c = CLIP[k]; let f; if (pics.get(k).n < 4) { o.set(0, 0, 0); return; } if (c.loop) { f = calm ? 0 : (k === "heart" && beat ? phase() : t / c.loop % 1) * FR; o.set(Math.floor(f) % FR, (Math.floor(f) + 1) % FR, f % 1); } else { f = (0.5 + 0.5 * Math.sin((calm ? 0 : t * 0.45) + y * 0.0035)) * (FR - 1); const i = Math.min(FR - 2, Math.floor(f)); o.set(i, i + 1, f - i); } o.z = smooth(0.15, 0.85, o.z); }

  const lens = new T.Group(); S.add(lens); lens.renderOrder = 5;
  const glass = new T.Mesh(new T.CircleGeometry(1, 96), new T.ShaderMaterial({ transparent: true, uniforms: G, vertexShader: "varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 u;uniform sampler2D tA,tB;uniform vec3 fA,fB,uBg;uniform float zA,zB,nA,nB,uM,uDark;
    vec4 cell(sampler2D t,vec2 e,float i,float n,float b){e=clamp(e,.004,.996);return texture2D(t,vec2(mod(i,n)+e.x,n-1.-floor(i/n+.01)+e.y)/n,b);}
    vec4 pic(sampler2D t,vec2 e,vec3 f,float z,float n,float b){e=.5+e*z;if(max(abs(e.x-.5),abs(e.y-.5))>.5)return vec4(0.);return mix(cell(t,e,f.x,n,b),cell(t,e,f.y,n,b),f.z);}
    void main(){float r=length(u);vec2 e=u*.5*(1.-.12*pow(r,3.));float m=smoothstep(0.,1.,uM);
    vec3 bg=mix(uBg,mix(vec3(1.),vec3(.30,.18,.36),uDark),(1.-smoothstep(.0,.95,length(u-vec2(-.18,.24))))*mix(.85,.75,uDark));
    float sh=0.;if(m>.5)sh=pic(tB,e+vec2(-.022,.040),fB,zB,nB,4.5).a*(m*2.-1.);else sh=pic(tA,e+vec2(-.022,.040),fA,zA,nA,4.5).a*(1.-m*2.);bg*=1.-sh*mix(.16,.38,uDark);
    vec4 a=vec4(0.),b;if(m<.999)a=pic(tA,e,fA,zA*(1.-.22*m),nA,m*5.)*(1.-smoothstep(.1,.8,m));b=pic(tB,e,fB,zB*(1.+.22*(1.-m)),nB,(1.-m)*5.)*smoothstep(.2,.9,m);
    vec4 s=b+a*(1.-b.a);vec3 c=s.rgb+bg*(1.-s.a);
    c*=1.-mix(.24,.5,uDark)*smoothstep(.66,1.,r);float g=smoothstep(.0,.5,u.y-.42+.35*u.x*u.x)*smoothstep(1.,.86,r);c=mix(c,vec3(1.),g*mix(.13,.07,uDark));c+=.35*smoothstep(.015,.0,abs(r-.955))*smoothstep(-.2,.9,dot(normalize(u),vec2(-.6,.8)));gl_FragColor=vec4(c,1.);}` }));
  const brass = new T.MeshPhysicalMaterial({ color: "#c9973f", metalness: 0.92, roughness: 0.3, envMapIntensity: 1.2 }), enamel = new T.MeshPhysicalMaterial({ color: "#0a5a52", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, metalness: 0.1 });
  const ring = new T.Mesh(new T.TorusGeometry(1.03, 0.044, 20, 128), brass), ring2 = new T.Mesh(new T.TorusGeometry(0.985, 0.013, 12, 128), enamel), ring3 = new T.Mesh(new T.TorusGeometry(1.088, 0.012, 10, 128), brass);
  const knurl = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.04, 0.05), brass, 72); { const m = new T.Matrix4(), q = new T.Quaternion(); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; q.setFromAxisAngle(new T.Vector3(0, 0, 1), a - Math.PI / 2); m.compose(new T.Vector3(Math.cos(a) * 1.035, Math.sin(a) * 1.035, 0.045), q, new T.Vector3(1, 1, 1)); knurl.setMatrixAt(i, m); } }
  const shade = new T.Mesh(new T.CircleGeometry(1.5, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uDark: G.uDark }, vertexShader: "varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float uDark;void main(){float r=length(u);gl_FragColor=vec4(.17,.06,.2,mix(.30,.6,uDark)*smoothstep(1.42,.95,r));}" }));
  shade.position.set(0.02, -0.12, -0.4); [glass, ring, ring2, ring3, knurl].forEach((m, i) => { m.position.z += 0.3 + i * 0.001; }); const dial = new T.Group(); dial.add(ring3, knurl); lens.add(shade, glass, ring, ring2, dial);

  /* ---------------------------------------------------------------- reading the page */
  const bodyEl = D.querySelector("[data-body]"), heartEl = bodyEl && bodyEl.querySelector("[data-heart]");
  let docks = [], first = true, dirty = true; const V = (x, y, z = 0) => new T.Vector3(x, -y, z);
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width, h: r.height, t: r.top + scrollY }; };
  function size() {
    W = root.clientWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75); R.setPixelRatio(dpr); R.setSize(W, H, false);
    cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(cam.fov * Math.PI / 360); cam.near = cam.position.z * 0.3; cam.far = cam.position.z * 3; cam.updateProjectionMatrix(); dirty = true;
  }
  function layout() {
    dirty = false; rad = clamp(W * 0.0175, 14, 26); const pts3 = [], nar = W <= 960;
    const edge = (s) => { const m = Math.max(rad * (W < 760 ? 0.2 : 1.7), (W - 1240) / 4); return s < 0 ? m : W - m; };
    if (heartEl) { const h = box(heartEl), b = box(bodyEl), o = h.w / 2; pts3.push(V(h.x, h.y, -90), V(h.x + o * 0.5, h.y + (b.t + b.h - h.y) * 0.45, -80), V(b.x + (nar ? 0 : o), b.t + b.h + 10, -60)); }
    const items = [...D.querySelectorAll("[data-spec],[data-via],[data-heart-end]")].filter((e) => e.getClientRects().length).map((e) => ({ e, b: box(e) })).sort((a, b) => a.b.y - b.b.y);
    docks = [];
    if (!heartEl && items.length) { const f = items[0].b, via = items[0].e.dataset.via; if (via || nar) pts3.push(V(edge(via === "left" && !nar ? -1 : 1), -60, -20)); else pts3.push(V(f.x > W / 2 ? W + 90 : -90, Math.max(10, f.y - f.h * 0.75), -20)); }
    for (const { e, b } of items) {
      if (e.dataset.via) { const s = nar ? 1 : e.dataset.via === "left" ? -1 : e.dataset.via === "right" ? 1 : 0, x = s ? edge(s) : b.x; const wob = Math.min(60, W * 0.03); if (b.h > H * 0.7) { const n = Math.max(2, Math.round(b.h / (H * 0.55))); for (let k = 0; k <= n; k++) pts3.push(V(x + (W <= 960 ? 0 : (k % 2 ? wob : -wob) * (s || 1) * -0.5), b.t + b.h * (0.04 + 0.92 * k / n), -30)); } else pts3.push(V(x, b.y, -30)); continue; }
      if (e.dataset.spec) {
        // come in and go out down the lens's own column, so the vessel crosses the page in the space between sections
        const r = Math.min(b.w, b.h) / 2, pv = pts3[pts3.length - 1], dx = nar ? 1 : pv ? Math.sign(pv.x - b.x) || 1 : 1, host = e.closest("section,[data-room]"), hb = host ? box(host) : null, top = b.y - r, bot = b.y + r;
        if (W <= 960) { const q = edge(dx); if (pv && -pv.y < b.y - r * 1.9) pts3.push(V(q, b.y - r * 1.75, -20)); }
        else if (hb && top - hb.t > 150) pts3.push(V(b.x + dx * r * 0.3, hb.t + 60, -20));
        pts3.push(V(b.x + dx * r * 0.45, b.y - r * 1.12, -10), V(b.x, b.y, -10)); docks.push({ e, x: b.x, y: b.y, r });
        if (W <= 960) { const q = edge(1); pts3.push(V(b.x + r * 0.62, b.y + r * 0.93, -10), V(q, b.y + r * 1.22, -20), V(q, b.y + r * 1.8, -20)); if (hb && hb.t + hb.h - bot > r * 2) pts3.push(V(q, hb.t + hb.h - 40, -20)); continue; }
        const ex = e.dataset.exit; if (ex) { const s = ex === "left" ? -1 : 1, q = edge(s); pts3.push(V(mix(b.x, q, 0.75), b.y + r * 0.95, -10), V(q, b.y + r * 1.5, -20), V(q + s * -8, b.y + r * 2.3, -20)); continue; }
        pts3.push(V(b.x - dx * r * 0.35, b.y + r * 1.14, -10)); if (hb && hb.t + hb.h - bot > 170) pts3.push(V(b.x - dx * r * 0.2, hb.t + hb.h - 80, -20)); continue;
      }
      const s = Math.min(b.w, b.h) / 34; const top = V(b.x, b.y - 5 * s, 0), q = edge(1); pts3.push(V(q, b.y - 26 * s, -20), V(q - (nar ? 0 : 30), b.y - 13 * s, -20), V(b.x + 13 * s, b.y - 5.5 * s, -20), top); for (let k = 1; k <= 40; k++) { const t = k / 40 * TAU; pts3.push(V(b.x + 16 * Math.pow(Math.sin(t), 3) * s, b.y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s, 6)); }
    }
    if (!D.querySelector("[data-heart-end]") && pts3.length) { const l = pts3[pts3.length - 1]; pts3.push(new T.Vector3(l.x < W / 2 ? -140 : W + 140, l.y - 260, -20)); }
    if (wall) { S.remove(wall); wall.geometry.dispose(); wall = null; } if (pts3.length < 2) { P = null; return; }
    const c = new T.CatmullRomCurve3(pts3, false, "centripetal"); c.arcLengthDivisions = 2400; L = c.getLength(); P = c.getSpacedPoints(PN);
    wall = new T.Mesh(new T.TubeGeometry(c, Math.min(1500, Math.round(L / 9)), rad, 18), wallM); wall.frustumCulled = false; wall.renderOrder = 2; S.add(wall);
    docks.forEach((d) => { let best = 0, bd = 1e9; for (let i = 0; i <= PN; i++) { const q = (P[i].x - d.x) ** 2 + (P[i].y + d.y) ** 2; if (q < bd) { bd = q; best = i; } } d.s = best / PN * L; });
  }
  const at = (s, o) => { const f = clamp(s / L, 0, 1) * PN, i = Math.min(PN - 1, f | 0); return o.copy(P[i]).lerp(P[i + 1], f - i); };

  /* ---------------------------------------------------------------- a frame */
  const v1 = new T.Vector3(), v2 = new T.Vector3(), tg = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), sc3 = new T.Vector3(), E = new T.Euler(), bgA = new T.Color();
  let off = 0, last = 0, ls = scrollY, vel = 0, T0 = performance.now(), docH = 0, dk = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; const t = (now - T0) / 1000; if (D.body.scrollHeight !== docH) { docH = D.body.scrollHeight; dirty = true; } if (dirty) layout(); if (!P) { R.clear(); return; }
    const y = scrollY, dy = y - ls; ls = y; vel = mix(vel, clamp(dy / 16, -12, 12), 0.12); cam.position.x = W / 2; cam.position.y = -(y + H / 2); key.position.y = cam.position.y + 900;
    const dark = isDark() ? 1 : 0; dk = calm ? dark : mix(dk, dark, 0.12); wallU.uDark.value = dk; G.uDark.value = dk; wallU.uTime.value = t;
    // red cells: carried by the stream, and by you
    const push = beat && !calm ? Math.exp(-phase() * 5.5) : 0; off += dt * (beat ? 14 + 230 * push : 46) + Math.abs(dy) * 0.35; const gap = rad * 1.02, n = Math.floor(L / gap); let c = 0; const y0 = -(y + H + 120), y1 = -(y - 120);
    for (let i = 0; i < n && c < 520; i++) { const s = (i * gap + off) % (n * gap); at(s, v1); if (v1.y < y0 || v1.y > y1) continue; at(s + 8, v2); tg.subVectors(v2, v1).normalize(); const h = Math.sin(i * 12.9898) * 43758.5453, r1 = h - Math.floor(h), r2 = (r1 * 57.3) % 1, a = r1 * TAU + t * 0.5, q = rad * 0.42 * r2; v1.x += -tg.y * Math.cos(a) * q; v1.y += tg.x * Math.cos(a) * q; v1.z += Math.sin(a) * q; Q.setFromUnitVectors(UP, tg); E.set(r1 * 6 + t * (0.7 + r2), r2 * 6 + t * 0.4, r1 * 3); Q.multiply(Q2.setFromEuler(E)); const k = rad * (0.46 + r2 * 0.14) * (1 + 0.13 * push) * smooth(0, 60, s) * smooth(n * gap, n * gap - 60, s); M.compose(v1, Q, sc3.setScalar(k)); rbc.setMatrixAt(c++, M); }
    rbc.count = c; rbc.instanceMatrix.needsUpdate = true;
    // the lens: settle at a stop, ride the vessel between stops
    if (docks.length) {
      const m = y + H / 2; let i = 0; while (i < docks.length - 1 && m > docks[i + 1].y) i++; const a = docks[i], b = docks[Math.min(i + 1, docks.length - 1)]; let u = b === a ? 0 : smooth(0.30, 0.74, (m - a.y) / (b.y - a.y)); if (m < a.y) u = 0;
      if (b.y - a.y > H * 2.2) u = m - a.y < (b.y - a.y) / 2 ? 0 : 1;            // too far apart to ride: wait at each end
      at(mix(a.s, b.s, u), v1); if (u <= 0) v1.set(a.x, -a.y, 0); if (u >= 1) v1.set(b.x, -b.y, 0); const trip = Math.sin(u * Math.PI), r = mix(a.r, b.r, u) * (1 - 0.52 * trip) * 0.90 * (1 + 0.012 * push);
      lens.position.set(v1.x, v1.y, 40); lens.scale.setScalar(r); lens.rotation.set(calm ? 0 : Math.sin(t * 0.5) * 0.035 + trip * 0.12, calm ? 0 : Math.cos(t * 0.43) * 0.05, 0); dial.rotation.z = y * 0.0022; lens.visible = v1.y < y1 + r * 2 && v1.y > y0 - r * 2;
      const d = u < 0.5 ? a : b; show(d.e.dataset.spec);
      if (i < docks.length - 1 && docks[i + 1].y - m < H * 1.6) pic(CLIP[docks[i + 1].e.dataset.spec] ? docks[i + 1].e.dataset.spec : "blood");
      if (lens.visible) {
        mT = Math.min(1, mT + dt / 0.9); G.uM.value = mT; if (cur) at16(cur, t, y, G.fB.value); if (prev && mT < 1) at16(prev, t, y, G.fA.value);
        bgA.set(d.e.dataset.field || (dk > 0.5 ? "#1c1030" : "#fbe9e6")); G.uBg.value.lerp(bgA, first ? 1 : 0.08); first = false;
      }
    } else lens.visible = false;
    R.clear(); R.render(S, cam);
  }
  let raf = 0, ready = false; const tick = (n) => { frame(n); raf = requestAnimationFrame(tick); };
  const run = () => { if (!ready) return; cancelAnimationFrame(raf); if (calm) { if (!run.q) { run.q = 1; requestAnimationFrame((n) => { run.q = 0; frame(n); }); } } else if (!D.hidden) raf = requestAnimationFrame(tick); };
  addEventListener("resize", () => { size(); run(); }); D.addEventListener("visibilitychange", run); addEventListener("load", () => { dirty = true; }); if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { dirty = true; run(); });
  if (calm) { addEventListener("scroll", run, { passive: true }); new MutationObserver(run).observe(root, { attributes: true }); }
  /* buttons that change what is on the slide: <button data-look="lungs"> next to a stop */
  D.querySelectorAll("[data-look]").forEach((b) => b.addEventListener("click", () => { const h = b.closest("[data-looks]"), s = h && h.querySelector("[data-spec]"); if (!s) return; s.dataset.spec = b.dataset.look; h.querySelectorAll("[data-look]").forEach((o) => { const on = o === b; o.setAttribute("aria-pressed", on ? "true" : "false"); }); const c = h.querySelector("[data-look-cap]"); if (c) c.textContent = b.dataset.cap || ""; run(); }));
  // shaders are built in the background first, so nothing stops the page while the reader scrolls
  const begin = () => { if (ready) return; ready = true; size(); run(); root.classList.add("flow-on"); };
  R.compileAsync(S, cam).then(begin, begin); if (/[?&]flow=debug/.test(location.search)) window.__flow = { frame, docks: () => docks, show, S, pics };
}
