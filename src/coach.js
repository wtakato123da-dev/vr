// 乗り物の形と質感。横顔の多角形から、丸みのある車体・くり抜いたタイヤまわり・曲面の窓を組み立てる
// 一つの形に塗装・ガラス・灯り・部品をまとめ、頂点ごとの「種類」で質感を変える。だから一車種を一回で描ける
import * as T from '../vendor/three.module.min.js';
import { clamp, lerp } from './world.js';
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), C = new T.Color(), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// 種類: 0 つや消しの部品 / 1 車体 / 2 ボンネット / 3 屋根 / 4 下まわり / 5 ガラス / 6 めっき / 7 前の灯り / 8 後ろの灯り / 9 いつも光る / 10 方向指示 / 11 つやのある部品 / 12 ホイール / 13 つや消しの車体
export const TRIM = 0, BODY = 1, HOOD = 2, ROOF = 3, LOWER = 4, GLASS = 5, CHROME = 6, HEAD = 7, TAIL = 8, GLOW = 9, TURN = 10, GLOSS = 11, RIM = 12, MATTE = 13;
export const CUT = .8; // これより開いた角は、角として残す (向きの内積)

/* ---------- 形をためる箱 ---------- */
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; }
  tri(a, b, c, col, k, n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (x * x + y * y + z * z < 1e-12) return; this.p.push(...a, ...b, ...c); if (n) this.n.push(...n[0], ...n[1], ...n[2]); else this.n.push(0, 0, 0, 0, 0, 0, 0, 0, 0); C.set(col); for (let i = 0; i < 3; i++) this.c.push(C.r, C.g, C.b); this.k.push(k, k, k); }
  quad(a, b, c, d, col, k) { this.tri(a, b, c, col, k); this.tri(a, c, d, col, k); }
  // 左右対称に置く
  both(a, b, c, d, col, k) { this.quad(a, b, c, d, col, k); const m = q => [-q[0], q[1], q[2]]; this.quad(m(a), m(d), m(c), m(b), col, k); }
  geo(g, col, k = TRIM, x = 0, y = 0, z = 0) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position.array, N = g.attributes.normal.array; C.set(col); for (let i = 0; i < P.length; i += 3) { this.p.push(P[i] + x, P[i + 1] + y, P[i + 2] + z); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(C.r, C.g, C.b); this.k.push(k); } return this; }
  box(w, h, d, x, y, z, col, k = TRIM) { return this.geo(new T.BoxGeometry(w, h, d), col, k, x, y, z); }
  // 角の丸い箱: 上の面を小さくして、ふちを落とす
  soft(w, h, d, x, y, z, col, k = TRIM, r = Math.min(w, h, d) * .3) { const a = w / 2, b = h / 2, c = d / 2, P = (X, Y, Z) => [x + X, y + Y, z + Z]; for (const s of [1, -1]) { const q = (...v) => s > 0 ? this.quad(...v, col, k) : this.quad(...v.reverse(), col, k); q(P(-a + r, s * b, c - r), P(a - r, s * b, c - r), P(a - r, s * b, -c + r), P(-a + r, s * b, -c + r)); q(P(-a + r, -b + r, s * c), P(a - r, -b + r, s * c), P(a - r, b - r, s * c), P(-a + r, b - r, s * c)); q(P(s * a, -b + r, c - r), P(s * a, -b + r, -c + r), P(s * a, b - r, -c + r), P(s * a, b - r, c - r)); }
    for (const sy of [1, -1]) for (const sz of [1, -1]) { const v = [P(-a + r, sy * (b - r), sz * c), P(a - r, sy * (b - r), sz * c), P(a - r, sy * b, sz * (c - r)), P(-a + r, sy * b, sz * (c - r))]; sy * sz > 0 ? this.quad(...v, col, k) : this.quad(...v.reverse(), col, k); } for (const sx of [1, -1]) for (const sz of [1, -1]) { const v = [P(sx * a, -b + r, sz * (c - r)), P(sx * a, b - r, sz * (c - r)), P(sx * (a - r), b - r, sz * c), P(sx * (a - r), -b + r, sz * c)]; sx * sz > 0 ? this.quad(...v, col, k) : this.quad(...v.reverse(), col, k); } for (const sx of [1, -1]) for (const sy of [1, -1]) { const v = [P(sx * a, sy * (b - r), c - r), P(sx * a, sy * (b - r), -c + r), P(sx * (a - r), sy * b, -c + r), P(sx * (a - r), sy * b, c - r)]; sx * sy > 0 ? this.quad(...v, col, k) : this.quad(...v.reverse(), col, k); }
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) { const v = [P(sx * a, sy * (b - r), sz * (c - r)), P(sx * (a - r), sy * b, sz * (c - r)), P(sx * (a - r), sy * (b - r), sz * c)]; sx * sy * sz > 0 ? this.tri(...v, col, k) : this.tri(...v.reverse(), col, k); } return this; }
  tube(a, b, r, col, k = TRIM, n = 7, r2 = r) { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); return this.geo(new T.CylinderGeometry(r2, r, l, n).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.divideScalar(l))), col, k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
  // 丸い筒 (軸は x か z)
  disc(r, w, x, y, z, col, k = TRIM, ax = 'z', n = 14, r2 = r) { const g = new T.CylinderGeometry(r2, r, w, n); ax === 'z' ? g.rotateX(PI / 2) : g.rotateZ(PI / 2); return this.geo(g, col, k, x, y, z); }
  ball(a, h, d, x, y, z, col, k = BODY, n = 12, m = 8) { const g = new T.SphereGeometry(1, n, m), N = g.attributes.normal, v = V(0, 0, 0); for (let i = 0; i < N.count; i++) { v.fromBufferAttribute(N, i); v.set(v.x / a, v.y / h, v.z / d).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return this.geo(g.applyMatrix4(new T.Matrix4().makeScale(a, h, d)), col, k, x, y, z); }
  // 断面をつないだ胴。[z, y, 半幅, 高さの半分, 角ばり (2 = だ円)]。under で下半分の色と種類を変える
  blob(S, col, k = BODY, n = 12, X = 0, under = null) { const R = S.map(([z, y, w, h, e = 2.4]) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, c = Math.cos(a), s = Math.sin(a); return [X + w * Math.sign(c) * Math.abs(c) ** (2 / e), y + h * Math.sign(s) * Math.abs(s) ** (2 / e), z]; })); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const q = (i + 1) % n, low = under && i >= n / 2; this.quad(R[j][i], R[j][q], R[j + 1][q], R[j + 1][i], low ? under[0] : col, low ? under[1] : k); } for (const [r, e] of [[R[0], 1], [R.at(-1), 0]]) { const s = S[e ? 0 : S.length - 1], m = [X, s[1], s[0]]; for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n]; e ? this.tri(m, b, a, col, k) : this.tri(m, a, b, col, k); } } return this; }
  // 面の向きをなめらかにつなぎ、同じ頂点をまとめる
  build(shade = true) {
    const P = this.p, N = this.n, L = this.c, KD = this.k, n = P.length / 3, H = new Map(), F = new Float32Array(n * 3), own = new Uint8Array(n), id = new Int32Array(n);
    for (let t = 0; t < n; t += 3) { const a = t * 3, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (let i = 0; i < 3; i++) { F[a + i * 3] = x; F[a + i * 3 + 1] = y; F[a + i * 3 + 2] = z; } if (!N[a] && !N[a + 1] && !N[a + 2]) own[t] = own[t + 1] = own[t + 2] = 1; }
    const key = i => { const q = (Math.round(P[i * 3] * 800) + 8192) * 16384 + Math.round(P[i * 3 + 1] * 800) + 4096; return q * 32768 + Math.round(P[i * 3 + 2] * 800) + 16384; }, B = [];
    for (let i = 0; i < n; i++) { if (!own[i]) continue; const k = key(i); let b = H.get(k); if (b === undefined) { H.set(k, b = B.length); B.push([]); } B[b].push(i); id[i] = b; }
    const O = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = i * 3; if (!own[i]) { O[a] = N[a]; O[a + 1] = N[a + 1]; O[a + 2] = N[a + 2]; continue; } const x = F[a], y = F[a + 1], z = F[a + 2], l = Math.hypot(x, y, z); let X = 0, Y = 0, Z = 0; for (const j of B[id[i]]) { const b = j * 3, m = Math.hypot(F[b], F[b + 1], F[b + 2]); if ((F[b] * x + F[b + 1] * y + F[b + 2] * z) > CUT * l * m) { X += F[b]; Y += F[b + 1]; Z += F[b + 2]; } } const m = Math.hypot(X, Y, Z) || 1; O[a] = X / m; O[a + 1] = Y / m; O[a + 2] = Z / m; }
    const M = new Map(), ix = new Uint32Array(n), pick = []; for (let i = 0; i < n; i++) { const a = i * 3, k = own[i] ? id[i] * 64 + KD[i] : -1; let r = -1; if (k >= 0) { const s = M.get(k); if (s) { for (const j of s) { const b = pick[j] * 3; if (Math.abs(O[a] - O[b]) + Math.abs(O[a + 1] - O[b + 1]) + Math.abs(O[a + 2] - O[b + 2]) < .02 && L[a] === L[b] && L[a + 1] === L[b + 1] && L[a + 2] === L[b + 2]) { r = j; break; } } } } if (r < 0) { r = pick.length; pick.push(i); if (k >= 0) { const s = M.get(k); s ? s.push(r) : M.set(k, [r]); } } ix[i] = r; }
    const m = pick.length, gp = new Float32Array(m * 3), gn = new Float32Array(m * 3), gc = new Float32Array(m * 3), gk = new Float32Array(m); for (let j = 0; j < m; j++) { const i = pick[j], a = i * 3, b = j * 3, k = KD[i], s = shade && k > 0 && k < 5 ? lerp(.7, 1, sm((P[a + 1] - .14) / .5)) : 1; for (let q = 0; q < 3; q++) { gp[b + q] = P[a + q]; gn[b + q] = O[a + q]; gc[b + q] = L[a + q] * s; } gk[j] = k; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(gp, 3)); g.setAttribute('normal', new T.BufferAttribute(gn, 3)); g.setAttribute('color', new T.BufferAttribute(gc, 3)); g.setAttribute('kind', new T.BufferAttribute(gk, 1)); g.setIndex(new T.BufferAttribute(m > 65535 ? ix : new Uint16Array(ix), 1)); return g;
  }
}

/* ---------- 質感 ---------- */
// 空の色は world.js の空と同じ入れ物を使う。映りこみは絵を読まず、向きから式で出す
export const SKY = { uTop: { value: new T.Color('#5fa8dc') }, uHor: { value: new T.Color('#dfe9ea') }, uNight: { value: 0 }, uRef: { value: 1 } };
// 影は上の面から落とす (床下の面は地面に近すぎて、影に光がもれる)
export function gloss({ panel, parts, ...o } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: 0, shadowSide: T.FrontSide, ...o }), paint = m.userData.paint = { value: new T.Color('#fff') }, lamp = m.userData.lamp = { value: new T.Vector3() }, hood = m.userData.hood = { value: new T.Color(-1, -1, -1) }; if (parts) m.defines.PARTS = ''; if (panel) m.defines.PANEL = ''; // 外板の継ぎ目の線
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTop: SKY.uTop, uHor: SKY.uHor, uNight: SKY.uNight, uRef: SKY.uRef, uPaint: paint, uLamp: lamp, uHood: hood });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float kind; varying float vK; varying vec3 vLoc; varying vec4 vStr; varying vec3 vLamp; uniform vec3 uPaint, uHood, uLamp;
#ifdef PARTS
attribute vec3 iHood; attribute vec3 iRoof; attribute vec3 iLow; attribute vec3 iStr; attribute vec3 iLamp;
#endif`).replace('#include <color_vertex>', `vK = kind; vLoc = position; vColor = color; vStr = vec4( 0.0 );
#ifdef PARTS
  vLamp = iLamp; if ( kind > .5 && kind < 4.5 || kind > 11.5 ) { vec3 c = instanceColor; if ( kind > 1.5 && kind < 2.5 && iHood.r >= 0.0 ) c = iHood; if ( kind > 2.5 && kind < 3.5 && iRoof.r >= 0.0 ) c = iRoof; if ( kind > 3.5 && kind < 4.5 && iLow.r >= 0.0 ) c = iLow; vColor *= mix( c, c * c, .3 ) * .86; if ( iStr.r >= 0.0 && kind < 3.5 ) vStr = vec4( iStr, 1.0 ); }
#else
  vLamp = uLamp; if ( kind > .5 && kind < 4.5 || kind > 11.5 ) { vec3 c = kind > 1.5 && kind < 2.5 && uHood.r >= 0.0 ? uHood : uPaint;
#ifdef USE_INSTANCING_COLOR
    c *= instanceColor;
#endif
    vColor *= mix( c, c * c, .3 ) * .86; }
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vK; varying vec3 vLoc; varying vec4 vStr; varying vec3 vLamp; uniform vec3 uTop, uHor; uniform float uNight, uRef;`)
      .replace('#include <envmap_physical_pars_fragment>', T.ShaderChunk.envmap_physical_pars_fragment.replace('|| roughness < .5 ?', '?').replace('1.0 - roughness )', 'min( .5, 1.0 - roughness ) )'))
      .replace('#include <color_fragment>', `#include <color_fragment>
  if ( vStr.a > .5 ) { float ax = abs( vLoc.x ); if ( ax > .12 && ax < .3 ) diffuseColor.rgb = vStr.rgb; }
#ifdef PANEL
  if ( vK > .5 && vK < 1.5 ) { vec2 pq = vec2( vLoc.z * .62, vLoc.x * .55 ), fw = fwidth( pq ) + 1e-4, dl = abs( fract( pq ) - .5 ) / fw; float ln = ( 1.0 - min( dl.x, 1.0 ) ) * min( 1.0, .012 / fw.x ); if ( abs( vLoc.x ) > 1.3 ) ln = max( ln, ( 1.0 - min( dl.y, 1.0 ) ) * min( 1.0, .012 / fw.y ) ); diffuseColor.rgb *= 1.0 - ln * .34; }
#endif
  float coat = vK < .5 ? 0.0 : vK < 4.5 ? .05 : vK < 5.5 ? .1 : vK < 6.5 ? .75 : vK < 10.5 ? .06 : vK < 11.5 ? .05 : vK < 12.5 ? .3 : .01; vec3 lit = vec3( 0.0 );
  if ( vK > 6.5 && vK < 10.5 ) { float e = vK < 7.5 ? mix( .62, .14, uNight ) + vLamp.x * 1.9 : vK < 8.5 ? mix( .42, .1, uNight ) + vLamp.x * .5 + vLamp.y * 1.5 : vK < 9.5 ? 1.0 : vLamp.z * vLoc.x > 0.0 ? 1.7 : .3; lit = diffuseColor.rgb * e; diffuseColor.rgb *= .25; } else if ( vK > 5.5 && vK < 6.5 ) diffuseColor.rgb *= .3;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = vK < .5 || vK > 12.5 ? .78 : vK > 4.5 && vK < 5.5 ? .12 : roughnessFactor;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += lit;`)
      .replace('#include <opaque_fragment>', `if ( coat > 0.0 ) {
    vec3 vd = normalize( vViewPosition ), rw = inverseTransformDirection( reflect( - vd, normal ), viewMatrix ); float fr = 1.0 - saturate( dot( normal, vd ) ); fr *= fr; fr *= fr;
    vec2 ab = abs( rw.xz ); float a = ( ab.x > ab.y ? rw.z / rw.x : rw.x / rw.z + 3.0 ) * 5.0 + ( ab.x > ab.y ? sign( rw.x ) : sign( rw.z ) ) * 11.0, ht = .04 + .2 * fract( sin( floor( a ) * 12.9898 ) * 437.585 );
    vec3 sk = mix( uHor, uTop, smoothstep( 0.0, .75, rw.y ) ), gd = mix( uHor * .36, uHor * .17, smoothstep( .04, -.3, rw.y ) ); float town = smoothstep( ht + .03, ht - .03, rw.y );
    if ( uNight > .2 && town > .5 && rw.y > 0.0 ) gd += vec3( 1.0, .72, .38 ) * uNight * step( .62, fract( sin( dot( floor( vec2( a * 5.0, rw.y * 46.0 ) ), vec2( 12.99, 78.23 ) ) ) * 437.58 ) ) * .9;
    if ( vK > 4.5 && vK < 5.5 ) sk = mix( sk, vec3( dot( sk, vec3( .3, .5, .2 ) ) ), .35 ); outgoingLight += mix( sk, gd, town ) * ( coat + ( vK > 4.5 && vK < 5.5 ? .85 : .5 ) * fr ) * uRef * ( vK > 5.5 && vK < 6.5 || vK > 11.5 && vK < 12.5 ? diffuseColor.rgb * 2.4 + .2 : vec3( 1.0 ) ); }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'coach'; return m;
}
export const plain = g => { const o = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'kind']) if (g.attributes[k]) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); return o; };
