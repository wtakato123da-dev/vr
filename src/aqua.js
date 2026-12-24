// 水・炎・氷の見た目。毎こま put() で並べた形を、種類ごとにまとめて一度で描く
import * as T from '../vendor/three.module.min.js';
const TAU = Math.PI * 2, NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.6+ns(p*2.1+3.7)*.28+ns(p*4.3+9.1)*.12;}`;
const VERT = `attribute vec4 aux;varying vec2 vU;varying vec3 vP,vN,vE,vC;varying vec4 vA;
#include <fog_pars_vertex>
void main(){vU=uv;vP=position;vC=instanceColor;vA=aux;vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);vE=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
// 炎と煙: いつもこちらを向く板。縦だけは立てたまま
const FACEV = `attribute vec4 aux;varying vec2 vU;varying vec3 vC;varying vec4 vA;
#include <fog_pars_vertex>
void main(){vU=uv;vC=instanceColor;vA=aux;vec3 o=instanceMatrix[3].xyz;float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec4 mvPosition=viewMatrix*vec4(o+r*position.x*sx+vec3(0.,position.y*sy,0.),1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const HEAD = `uniform float t,lit;varying vec2 vU;varying vec3 vP,vN,vE,vC;varying vec4 vA;
#include <fog_pars_fragment>
${NOISE}
`, TAIL = `
#include <colorspace_fragment>
#include <fog_fragment>
}`;
// aux = [濃さ, ずらし, 形の変数1, 形の変数2]
const FRAG = {
  // 水のかたまり
  ball: `void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vE))),1.6),n=fb(vP.xy*2.6+vec2(t*1.3+vA.y*7.,-t*2.1)+vP.z);vec3 c=mix(vC*.5,vC*1.05,n);float d=smoothstep(.02,.16,dot(vC,vec3(.333)));c=mix(c,mix(vec3(.3,.22,.46),vec3(.93,1.,1.),d),clamp(f*.75+smoothstep(.6,.72,n)*.55,0.,1.)*mix(.7,1.,d));gl_FragColor=vec4(c*lit,vA.x*mix(.95,.6+f*.4,d));`,
  // 薄い膜: ふちが光り、波紋が走る
  dome: `void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vE))),2.2),r=sin(vP.y*16.+fb(vP.xz*3.+t*.6)*7.-t*5.),n=smoothstep(.86,1.,r);gl_FragColor=vec4(mix(vC,vec3(.95,1.,1.),clamp(f*.6+n*.5+vA.z,0.,1.))*lit,vA.x*clamp(.09+f*.85+n*.2+vA.z*.4,0.,1.));`,
  // うず: らせんの帯。vA.z=ねじれ vA.w=速さ
  swirl: `void main(){float s=vU.x*3.+vU.y*vA.z-t*vA.w,n=fb(vec2(s*3.,vU.y*5.-t*1.2+vA.y*5.)),b=abs(fract(s)-.5)*2.,k=smoothstep(.35,.95,b+n*.5-.2),e=smoothstep(0.,.12,vU.y)*smoothstep(1.,.86,vU.y);float d=smoothstep(.02,.16,dot(vC,vec3(.333)));vec3 c=mix(vC*.62,mix(vec3(.3,.22,.46),vec3(.94,1.,1.),d),k*.85);gl_FragColor=vec4(c*lit,vA.x*e*(.3+k*.6));`,
  // 大波: 奥から巻いて前へ落ちる壁。vA.z=泡の多さ
  wave: `void main(){vec3 d=normalize(cross(dFdx(vE),dFdy(vE)));float l=.55+.45*abs(d.y),y=vU.y,n=fb(vec2(vU.x*9.,y*4.-t*2.4)+vA.y*9.),st=smoothstep(.45,.8,fb(vec2(vU.x*26.,y*2.2-t*3.2))),cr=smoothstep(.34,.5,y)*smoothstep(.78,.56,y);float bk=smoothstep(.36,.2,y),rp=smoothstep(.62,.95,sin(y*46.+fb(vec2(vU.x*7.,t*.8+vA.y))*9.+t*5.)*.5+.5);vec3 c=mix(vC*.36,vC*1.1,l*(.5+n*.6));c=mix(c,vec3(.95,1.,1.),clamp(st*(.4+bk*.35)+bk*rp*.5+cr*(.35+n*.7)+vA.z*n,0.,1.));float e=smoothstep(0.,.07,y)*smoothstep(1.,.95,y)*smoothstep(1.,.9,abs(vU.x*2.-1.));gl_FragColor=vec4(c*lit,vA.x*e*(.8+cr*.2));`,
  // 地面に広がる輪、三日月の軌跡
  ring: `void main(){float r=length(vP.xz),k=smoothstep(vA.z,mix(vA.z,1.,.55),r)*smoothstep(1.,.93,r),n=fb(vec2(atan(vP.z,vP.x)*3.,r*5.-t*2.)+vA.y*9.);gl_FragColor=vec4(mix(vC,vec3(.95,1.,1.),n*.8)*lit,vA.x*k*(.45+n*.75));`,
  arc: `void main(){float e=sin(vU.x*3.1416),k=smoothstep(0.,.55,vU.y)*e,n=fb(vec2(vU.x*7.-t*5.,vU.y*2.)+vA.y*9.);gl_FragColor=vec4(mix(vC,vec3(.96,1.,1.),smoothstep(.55,1.,vU.y)*.8+n*.25)*lit,vA.x*k*(.35+n*.85));`,
  // 炎。vA.z=0 炎 / 1 黒い水の煙
  fire: `void main(){vec2 u=vec2(vU.x*2.-1.,vU.y);float n=fb(vec2(u.x*2.2+vA.y*9.,u.y*2.6-t*2.6)),m=fb(vec2(u.x*4.4-vA.y*5.,u.y*4.-t*4.2));float w=(1.-u.y)*(.95-.25*u.y)*smoothstep(-.02,.16,u.y)+.02,s=w-abs(u.x+(n-.5)*.85*u.y)-(1.-m)*.42*u.y-.05;float a=smoothstep(0.,.2,s);if(a<.01)discard;float k=smoothstep(.02,.6,s);vec3 c=mix(vC,mix(vec3(1.,.72,.16),vec3(1.,.97,.72),smoothstep(.45,.95,k)),smoothstep(.08,.5,k));c=mix(c,vC*(.5+m*.9),vA.z);gl_FragColor=vec4(c,a*vA.x);`,
  // 水の翼: 根もとから先へ流れる羽。vU.x=長さ vU.y=幅
  tsuba: `void main(){float e=1.-abs(vU.y*2.-1.),n=fb(vec2(vU.x*4.5-t*2.4+vA.y*7.,vU.y*2.6+vA.y)),s=smoothstep(.55,.9,fb(vec2(vU.x*9.-t*4.6,vU.y*7.+vA.y*5.))),r=smoothstep(.34,.0,e);float tip=smoothstep(1.,.62,vU.x+n*.16);vec3 c=mix(vC*(.55+n*.7),vec3(.94,1.,1.),clamp(r*.75+s*.55+pow(vU.x,3.)*.5,0.,1.));gl_FragColor=vec4(c*lit,vA.x*tip*smoothstep(0.,.1,e)*clamp(.42+r*.6+s*.4+n*.2,0.,1.));`,
  // しぶき
  drop: `void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vE))),1.5);float d=smoothstep(.02,.16,dot(vC,vec3(.333)));gl_FragColor=vec4(mix(vC,mix(vec3(.3,.22,.46),vec3(1.),d),f*.6+vA.z)*lit,vA.x);` };
// 大波の断面: 後ろの裾 → 背 → 巻いた先 → 内がわ → 前の裾
const PROF = [[-1.9, 0], [-1.2, .2], [-.62, .56], [-.2, .86], [.16, 1], [.5, .97], [.74, .8], [.76, .62], [.6, .7], [.38, .68], [.2, .5], [.16, .26], [.34, 0]];
function waveGeo() { const nx = 22, ny = PROF.length, P = [], U = [], I = []; for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, k = 1 - .62 * u ** 4, [z, y] = PROF[j]; const b = 1 + (Math.sin(u * 8.3 + j * .7) * .05 + Math.sin(u * 17 + j * 1.9) * .035) * (y > .05 ? 1 : 0); P.push(u, y * k * b, z * (.75 + k * .25) * b - u * u * .55); U.push(i / nx, j / (ny - 1)); } for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
function arcGeo() { const n = 24, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2.5; for (const [j, r] of [[0, .45], [1, 1]]) { P.push(Math.sin(a) * r, 0, Math.cos(a) * r); U.push(i / n, j); } if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
const KIND = { // [形, 最大の数, 奥行きを書く]
  ball: [() => new T.IcosahedronGeometry(1, 3), 64], dome: [() => new T.SphereGeometry(1, 32, 20), 10], swirl: [() => new T.CylinderGeometry(1, .3, 1, 30, 10, true).translate(0, .5, 0), 14], col: [() => new T.CylinderGeometry(.8, 1, 1, 22, 8, true).translate(0, .5, 0), 26, 0, 'swirl'], wave: [waveGeo, 10, 1], ring: [() => new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), 28], arc: [arcGeo, 12], tsuba: [wingGeo, 12], fire: [() => new T.PlaneGeometry(1, 1).translate(0, .5, 0), 90] };
// 水の翼の片方 (右向き)。五枚の羽が、扇のように重なる
function wingGeo() { const P = [], U = [], I = [], n = 9; [[.62, 2.35, .3], [.34, 2.3, .34], [.04, 2.05, .36], [-.28, 1.68, .34], [-.62, 1.25, .3]].forEach(([a, len, w], b) => { const k = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, r = len * t, c = a + (t * t) * -.34 - .1 * t, x = Math.cos(a) * r * .55 + Math.cos(c) * r * .45, y = Math.sin(a) * r * .55 + Math.sin(c) * r * .45, h = w * (.35 + 1.25 * Math.sin(Math.min(1, t * 1.15 + .12) * 2.6)) * (1 - t ** 5 * .8), nx = -Math.sin(c), ny = Math.cos(c), z = -b * .035 - t * t * .3; for (const e of [1, -1]) { P.push(x + nx * h * e * .62, y + ny * h * e * .62, z + (e > 0 ? .05 : 0)); U.push(t, e > 0 ? 0 : 1); } if (i < n) { const q = k + i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
// 紙を折ったような鳥の、羽の片方と体
const tris = L => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.flat(2), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(L.flat().flatMap(() => [0, 0]), 2)); g.computeVertexNormals(); return g; };
const haneGeo = () => { const a = [0, 0, .5], b = [.95, .2, .42], c = [2.1, .04, -.1], d = [1.7, .02, -.5], e = [1.25, .06, -.34], f = [.98, .02, -.78], h = [.62, .05, -.46], i = [.3, 0, -.82], j = [0, 0, -.5]; return tris([[a, b, h], [a, h, j], [h, i, j], [b, f, h], [b, e, f], [b, d, e], [b, c, d]]); };
const toriGeo = () => { const n = [0, .34, .78], b = [0, .24, 1.42], t = [0, .22, .2], u = [0, -.26, .12], l = [-.24, .04, .3], r = [.24, .04, .3], k = [0, .1, -.62], tl = [-.42, .16, -1.5], tr = [.42, .16, -1.5], tm = [0, .24, -1.25], cl = [-.17, .16, .82], cr = [.17, .16, .82], cb = [0, .04, .86]; return tris([[t, r, k], [t, k, l], [u, k, r], [u, l, k], [t, n, cr], [t, cr, r], [t, cl, n], [t, l, cl], [u, r, cr], [u, cr, cb], [u, cb, cl], [u, cl, l], [n, b, cr], [n, cl, b], [cb, cr, b], [cb, b, cl], [k, tm, tr], [k, tl, tm]]); };
const SOLID = { kasa: 1, bag: 1, page: 1, maku: 1, boot: 1, kuma: 1, tama: 1, tori: 1, hane: 1 };
export const WATER = '#27b9e6', DEEP = '#1186c4', PALE = '#8fe9ff';
export class Aqua {
  constructor(scene, low) {
    this.U = { t: { value: 0 }, lit: { value: 1 }, ...T.UniformsUtils.clone(T.UniformsLib.fog) }; this.m = {}; this.n = {}; this.p = []; this.props = []; this.max = low ? 190 : 360; this.scene = scene;
    const mat = (k, dw) => new T.ShaderMaterial({ uniforms: this.U, vertexShader: k === 'fire' ? FACEV : VERT, fragmentShader: (k === 'fire' ? HEAD.replace('vP,vN,vE,vC', 'vC') : HEAD) + FRAG[k] + TAIL, transparent: true, depthWrite: !!dw, side: T.DoubleSide, fog: true });
    const add = (k, geo, n, m) => { geo.setAttribute('aux', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage)); const o = new T.InstancedMesh(geo, m, n); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.setColorAt(0, new T.Color('#fff')); o.frustumCulled = false; o.count = 0; o.visible = false; o.renderOrder = k === 'fire' ? 4 : 5; o.cap = n; scene.add(o); this.m[k] = o; this.n[k] = 0; };
    for (const k in KIND) { const [g, n, dw, as] = KIND[k]; add(k, g(), n, mat(as || k, dw)); } add('drop', new T.IcosahedronGeometry(1, 1), this.max, mat('drop'));
    // 氷: 光を受ける、角ばったかたまり
    { const g = new T.IcosahedronGeometry(1, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (Math.sin(x * 9.1) + Math.sin(y * 7.7 + 2) + Math.sin(z * 8.3 + 4)) * .07; P.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); add('ice', g, 40, new T.MeshStandardMaterial({ color: '#ffffff', flatShading: true, transparent: true, opacity: .74, roughness: .12, metalness: .05, emissive: '#2f7fb0', emissiveIntensity: .35 })); this.m.ice.castShadow = true; }
    // 歯車
    { const s = new T.Shape(), n = 12; for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * TAU, r = i % 4 < 2 ? 1 : .8; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const h = new T.Path(); h.absarc(0, 0, .28, 0, TAU, true); s.holes.push(h); add('gear', new T.ExtrudeGeometry(s, { depth: .24, bevelEnabled: false }).translate(0, 0, -.12), 24, new T.MeshStandardMaterial({ color: '#ffffff', metalness: .55, roughness: .38 })); this.m.gear.castShadow = true; }
    // 傘、かばん、台本の紙、舞台の幕
    { const flat = o => new T.MeshStandardMaterial({ color: '#ffffff', roughness: .8, side: T.DoubleSide, flatShading: true, ...o }), k = new T.ConeGeometry(1, .5, 10, 1, true).translate(0, .1, 0).toNonIndexed(), s = new T.CylinderGeometry(.04, .04, 1.25, 5).translate(0, -.4, 0).toNonIndexed(), join = (...L) => { const g = new T.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const a = L.flatMap(q => [...q.attributes[n].array]); g.setAttribute(n, new T.Float32BufferAttribute(a, n === 'uv' ? 2 : 3)); } return g; }; add('kasa', join(k, s), 24, flat()); add('bag', join(new T.BoxGeometry(1, .68, .36).toNonIndexed(), new T.TorusGeometry(.16, .045, 5, 10, Math.PI).translate(0, .34, 0).toNonIndexed()), 24, flat()); { const S3 = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 10, 7).scale(sx, sy, sz).translate(x, y, z).toNonIndexed(), C3 = (a, b, h, x, y, z) => new T.CylinderGeometry(a, b, h, 10).translate(x, y, z).toNonIndexed(); add('boot', join(C3(.3, .27, .8, 0, .52, 0), C3(.33, .33, .08, 0, .92, 0), S3(.3, 0, .16, .16, .92, .55, 1.35), C3(.29, .29, .1, 0, .05, 0)), 6, flat({ flatShading: false, roughness: .35 })); add('kuma', join(S3(.32, 0, .34, 0, 1, 1.08, .9), S3(.27, 0, .84, .02), S3(.11, .2, 1.06, 0), S3(.12, 0, .78, .25), S3(.12, .32, .46, .1, 1.5, .8, 1), S3(.12, -.32, .46, .1, 1.5, .8, 1), S3(.14, .19, .12, .22, .9, .9, 1.4), S3(.14, -.19, .12, .22, .9, .9, 1.4)), 2, flat({ flatShading: false })); add('tama', S3(1, 0, 0, 0, 1, .8, 1), 14, flat({ flatShading: false })); } { const ink = () => flat({ roughness: .62 }); add('tori', toriGeo(), 40, ink()); add('hane', haneGeo(), 80, ink()); this.m.tori.castShadow = this.m.hane.castShadow = true; } add('page', new T.PlaneGeometry(1, 1), 60, flat({ emissive: '#6a6250', emissiveIntensity: .35 }));
      const m = new T.PlaneGeometry(1, 1, 14, 1).translate(0, .5, 0), P = m.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, (i % 15) % 2 ? .22 : -.22); m.computeVertexNormals(); add('maku', m, 14, flat()); for (const n of ['kasa', 'bag', 'maku', 'boot', 'kuma']) this.m[n].castShadow = true; }
    this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.E = new T.Euler(0, 0, 0, 'YXZ'); this.V = new T.Vector3(); this.S = new T.Vector3(); this.C = new T.Color(); this.Z = new T.Vector3(0, 0, 1); }
  // 形をひとつ並べる。o = {h, p(仰角), r(回し), a(濃さ), o(ずらし), u, w}
  put(k, x, y, z, sx, sy, sz, c = WATER, o = {}) { const m = this.m[k], i = this.n[k]; if (i >= m.cap) return; this.n[k] = i + 1; m.setMatrixAt(i, this.M.compose(this.V.set(x, y, z), this.Q.setFromEuler(this.E.set(o.p || 0, o.h || 0, o.r || 0)), this.S.set(sx, sy, sz))); m.setColorAt(i, this.C.set(c)); m.geometry.attributes.aux.setXYZW(i, o.a ?? 1, o.o || 0, o.u || 0, o.w || 0); }
  // 形を、行列のまま並べる
  mat(k, M, c = WATER, o = {}) { const m = this.m[k], i = this.n[k]; if (i >= m.cap) return; this.n[k] = i + 1; m.setMatrixAt(i, M); m.setColorAt(i, this.C.set(c)); m.geometry.attributes.aux.setXYZW(i, o.a ?? 1, o.o || 0, o.u || 0, o.w || 0); }
  // しぶき: n 粒。s 広がる速さ / up 上へ / dir 向き [x, z] と dv 前への速さ
  spray(x, y, z, o = {}) { const n = o.n ?? 12; for (let i = 0; i < n; i++) { if (this.p.length >= this.max) this.p.shift(); const a = Math.random() * TAU, s = (o.s ?? 3) * (.35 + Math.random() * .65), d = o.dv ? o.dv * (.6 + Math.random() * .5) : 0; this.p.push({ x: x + (Math.random() - .5) * (o.w ?? .3), y: y + (Math.random() - .5) * (o.w ?? .3), z: z + (Math.random() - .5) * (o.w ?? .3), vx: Math.sin(a) * s + (o.dir ? o.dir[0] * d : 0), vy: (o.up ?? 3) * (.4 + Math.random() * .8), vz: Math.cos(a) * s + (o.dir ? o.dir[1] * d : 0), g: o.g ?? 11, r: (o.r ?? .07) * (.6 + Math.random() * .8), t: 0, life: (o.life ?? .7) * (.7 + Math.random() * .5), c: Array.isArray(o.c) ? o.c[Math.random() * o.c.length | 0] : o.c || (Math.random() < .35 ? '#e9fdff' : WATER), k: o.k || 0 }); } }
  // 場面のあいだ置いておく飾り。{k, x, y, z, s:[], c, o, spin, life, grow}
  prop(q) { q.t = 0; this.props.push(q); return q; }
  // 炎ひとつ。板を重ねて厚みを出す
  flame(x, y, z, s, t, o = 0, far = 0, c, a = 1, dark = 0) { for (let i = 0; i < (far ? 2 : 4); i++) { const q = o + i * 2.1, r = i ? s * .3 : 0, k = s * (i ? .72 : 1.05) * (.94 + Math.sin(t * 9 + i * 2 + o) * .06); this.put('fire', x + Math.sin(q) * r, y - .1, z + Math.cos(q) * r, k * 1.15, k * 1.55, 1, c || '#f0431c', { a, o: o + i * .37, u: dark }); } }
  begin() { for (const k in this.n) this.n[k] = 0; }
  end(dt, time, night, fog, hide) {
    this.U.t.value = time % 900; this.U.lit.value = 1 - night * .22;
    for (const q of this.props) { q.t += dt; const g = q.grow ? Math.min(1, q.t / q.grow) : 1, f = q.life ? Math.min(1, Math.max(0, (q.life - q.t) * 3)) : 1, s = q.s || [1, 1, 1], o = q.o || {}; if (q.move) { q.x += q.move[0] * dt; q.y += q.move[1] * dt; q.z += q.move[2] * dt; if (q.y < q.stop) { q.y = q.stop; q.move = null; } } const w = SOLID[q.k] ? f : 1; this.put(q.k, q.x, q.y, q.z, s[0] * (q.flat ? 1 : g) * w, s[1] * g * w, s[2] * (q.flat ? 1 : g) * w, q.c, { ...o, a: (o.a ?? 1) * f, h: (o.h || 0) + (q.spin || 0) * q.t, r: (o.r || 0) + (q.turn || 0) * q.t }); } if (this.props.some(q => q.life && q.t > q.life)) this.props = this.props.filter(q => !(q.life && q.t > q.life));
    const D = this.m.drop, P = this.p; let n = 0; for (let i = 0; i < P.length; i++) { const q = P[i]; q.t += dt; if (q.t > q.life) continue; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; P[n] = q; const v = Math.hypot(q.vx, q.vy, q.vz), l = 1 + Math.min(2.2, v * .13), r = q.r * Math.min(1, (q.life - q.t) * 5); if (v > .3) this.Q.setFromUnitVectors(this.Z, this.V.set(q.vx / v, q.vy / v, q.vz / v)); else this.Q.identity(); D.setMatrixAt(n, this.M.compose(this.V.set(q.x, q.y, q.z), this.Q, this.S.set(r, r, r * l))); D.setColorAt(n, this.C.set(q.c)); D.geometry.attributes.aux.setXYZW(n, .88, 0, q.k, 0); n++; } P.length = n; this.n.drop = n;
    for (const k in this.m) { const m = this.m[k], c = hide ? 0 : this.n[k]; m.count = c; m.visible = c > 0; if (!c) continue; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.geometry.attributes.aux.needsUpdate = true; } }
  clear() { this.p.length = 0; this.props.length = 0; }
}
