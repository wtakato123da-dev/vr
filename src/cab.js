// 遊技台の立体の土台: 場面、あかり、カメラ、紙吹雪、飛びだすメダルと玉、きらめき。slot3d.js と pachi3d.js が使う
import * as T from '../vendor/three.module.min.js';
import { LW, LH, text } from './lcd.js';
export { T };
export const TAU = Math.PI * 2, { sin, cos, min, max, abs, floor } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ez = k => 1 - (1 - clamp(k)) ** 3;
export const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f?.(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.x = x; return t; };
export const std = (color, o = {}) => new T.MeshStandardMaterial({ color, metalness: .4, roughness: .4, ...o }), lit = (color, k = 1, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), toneMapped: false, ...o });
export const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), V1 = new T.Vector3(1, 1, 1), C = new T.Color();
const HALO = () => cv(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffffff90'); g.addColorStop(.6, '#ffffff28'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

export class Cab {
  constructor(g) { this.g = g; this.t = 0; this.cf = []; this.fx = []; this.at = new T.Vector3(); this.eye = new T.Vector3(); this.pos = {}; this.shakeK = 0; this.slow = 0; }
  /* ---------- 組み立ての道具 ---------- */
  base(r, bg = '#0a0618') {
    const S = this.scene = new T.Scene(), low = this.low = document.body.classList.contains('touch'); S.background = new T.Color(bg); this.cam = new T.PerspectiveCamera(30, 1, .5, 200);
    { const e = new T.Scene(), add = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.add(new T.Mesh(new T.SphereGeometry(30, 16, 12), new T.MeshBasicMaterial({ color: '#3c3c58', side: T.BackSide }))); add('#fff6e4', 11, 16, 6, 0, 15, 4); add('#ffffff', 6, 3, 14, -13, 5, 7); add('#bfe4ff', 6, 3, 14, 13, 5, 7); add('#ffb060', 4, 14, 2, 0, 4, -15); add('#ff6ad0', 3, 3, 8, -14, 0, -8); add('#58b8ff', 3, 3, 8, 14, 0, -8); add('#e8ecff', 4, 22, 3, 0, 9, 15); const pg = new T.PMREMGenerator(r); S.environment = pg.fromScene(e, .02).texture; pg.dispose(); S.environmentIntensity = 1; }
    S.add(new T.HemisphereLight('#dfe4ff', '#3a1d50', 1.1)); const sun = this.sun = new T.DirectionalLight('#fff3dc', 2.1); sun.position.set(-7, 22, 26); sun.target.position.set(0, 6, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 20, bottom: -20, near: 5, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; S.add(sun, sun.target);
    this.halo = HALO(); this.gold = std('#ffc44a', { metalness: 1, roughness: .22 }); this.chrome = std('#dfe6f5', { metalness: 1, roughness: .18 }); this.dark = std('#15122c', { metalness: .6, roughness: .32 });
    this.conf = new T.InstancedMesh(new T.PlaneGeometry(.34, .2), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), 160); this.conf.frustumCulled = false; this.conf.count = 0; this.conf.setColorAt(0, C.set('#fff')); S.add(this.conf);
    this.spark = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this.halo, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 120); this.spark.frustumCulled = false; this.spark.count = 0; this.spark.setColorAt(0, C.set('#fff')); this.spark.renderOrder = 9; S.add(this.spark);
    // ホールの奥の、ぼやけたあかり
    { const n = 150, p = new Float32Array(n * 3), q = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * 90, (Math.random() - .35) * 60, -18 - Math.random() * 30], i * 3); C.setHSL([.08, .55, .85, .62][i % 4], .9, .3 + Math.random() * .22); q.set([C.r, C.g, C.b], i * 3); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(p, 3)); b.setAttribute('color', new T.BufferAttribute(q, 3)); S.add(new T.Points(b, new T.PointsMaterial({ size: 3.4, map: this.halo, vertexColors: true, transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending }))); }
  }
  add(geo, mat, x = 0, y = 0, z = 0, o = this.scene) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; o.add(m); return m; }
  box(x0, y0, z0, x1, y1, z1, mat, o) { const m = this.add(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o); m.castShadow = true; return m; }
  glow(x, y, z, s, c, o = this.scene, k = 1) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this.halo, color: new T.Color(c).multiplyScalar(k), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.scale.setScalar(s); m.position.set(x, y, z); m.renderOrder = 8; o.add(m); return m; }
  // 点の並びを電球にする
  bulbs(P, r = .13) { const I = new T.InstancedMesh(new T.SphereGeometry(r, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), P.length); P.forEach((p, i) => { I.setMatrixAt(i, M4.makeTranslation(...p)); I.setColorAt(i, C.set('#fff')); }); I.frustumCulled = false; this.scene.add(I); return I; }
  // 電球の点きかた。mode: 0 ふだん 1 にぎやか 2 虹
  twinkle(I, t, mode, a = '#fff0b0', b = '#5a3a10') { for (let i = 0; i < I.count; i++) { const o = (i + floor(t * (mode ? 16 : 5))) % 4; mode > 1 ? C.setHSL((i * .04 + t * .7) % 1, .95, o ? .46 : .82) : C.set(o ? b : a); I.setColorAt(i, C); } I.instanceColor.needsUpdate = true; }
  tube(pts, r, mat, o, n = 40) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .2), n, r, 8), mat, 0, 0, 0, o); }
  // 液晶: 360×206 の絵を貼る板
  lcdTex() { const k = this.low ? 1.8 : 2.4, t = cv(LW * k, LH * k); t.x.scale(k, k); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; }
  // 台の上のデータカウンター (counter.js の lamp を貼る)
  dataLamp(x, y, z, w, h) { this.box(x - w / 2 - .14, y - h / 2 - .14, z - .5, x + w / 2 + .14, y + h / 2 + .14, z - .03, this.dark); this.dl = cv(512, 188); const m = this.add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: this.dl, toneMapped: false }), x, y, z); m.receiveShadow = false; }
  dataDraw(dt, f) { if ((this.dq = (this.dq ?? 0) - dt) > 0) return; this.dq = .25; f(this.dl.x); this.dl.needsUpdate = true; }
  // 勝負どころでせり上がる PUSH ボタン
  pushBtn(x, y, z, r, o) { const q = new T.Group(); q.position.set(x, y, z); this.add(new T.CylinderGeometry(r * 1.25, r * 1.35, r * .3, 28), this.gold, 0, 0, 0, q); const d = q.dome = new T.Group(); q.add(d); d.mat = new T.MeshStandardMaterial({ color: '#ff2a1a', emissive: '#ff2a10', emissiveIntensity: .25, roughness: .18, metalness: .1 }); this.add(new T.CylinderGeometry(r * .98, r, r * .9, 32), d.mat, 0, r * .25, 0, d); this.add(new T.SphereGeometry(r * .98, 32, 12, 0, TAU, 0, Math.PI / 2).scale(1, .38, 1), d.mat, 0, r * .7, 0, d); const t = cv(256, 256, c => text(c, 'PUSH', 128, 132, 82, '#fff', '#7a0f0a')), l = this.add(new T.PlaneGeometry(r * 1.75, r * 1.75).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }), 0, r * 1.1, 0, d); l.renderOrder = 2; q.gl = this.glow(0, r * .9, 0, r * 7, '#ff5a2a', q); q.gl.rotation.x = -.9; q.h = 0; (o || this.scene).add(q); return q; }
  pushAnim(q, on, t, dt) { q.h += ((on ? 1 : 0) - q.h) * min(1, dt * 10); const s = on ? sin(t * 60) * .04 : 0; q.dome.position.set(s, q.h * .9 - (1 - q.h) * .42, s); q.dome.mat.emissiveIntensity = .2 + q.h * (.8 + .7 * sin(t * 12)); q.gl.visible = q.h > .05; q.gl.material.color.setRGB(1 * q.h, .35 * q.h, .12 * q.h); q.dome.scale.setScalar(1 + q.h * .18); }
  /* ---------- 絵 ---------- */
  // 点の集まり pts が画面におさまる目の位置。p は画面のふちに空ける割合
  fit({ at, dir, pts }, p) {
    const cam = this.cam, W = innerWidth, Ht = innerHeight, d = new T.Vector3(...dir).normalize(), c = new T.Vector3(...at); let D = 40; const wide = W / Ht; cam.aspect = wide; cam.fov = 30; cam.updateProjectionMatrix();
    for (let i = 0; i < 24; i++) { cam.position.copy(c).addScaledVector(d, D); cam.up.set(0, 1, 0); cam.lookAt(c); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of pts) { V.set(...q).project(cam); x0 = min(x0, V.x); x1 = max(x1, V.x); y0 = min(y0, V.y); y1 = max(y1, V.y); } const ax = 2 - 2 * (p.l + p.r), ay = 2 - 2 * (p.t + p.b), s = max((x1 - x0) / ax, (y1 - y0) / ay); D *= 1 + (s - 1) * .8; const th = Math.tan(cam.fov * Math.PI / 360) * D, cx = (x0 + x1) / 2 - (p.l - p.r), cy = (y0 + y1) / 2 - (p.b - p.t); V.setFromMatrixColumn(cam.matrixWorld, 0); c.addScaledVector(V, cx * th * wide * .8); V.setFromMatrixColumn(cam.matrixWorld, 1); c.addScaledVector(V, cy * th * .8); }
    return { at: c.clone(), eye: c.clone().addScaledVector(d, D) };
  }
  shake(v) { this.shakeK = max(this.shakeK, v); }
  party(n, w = 12, y = 22) { for (let i = 0; i < n && this.cf.length < 160; i++) this.cf.push({ x: (Math.random() - .5) * w, y: y + Math.random() * 7, z: 2 + Math.random() * 4, v: 4 + Math.random() * 5, a: Math.random() * 6, w: 3 + Math.random() * 6, h: Math.random(), t: 5 }); }
  burst(x, y, z, n, c, v = 8, s = .7) { for (let i = 0; i < n && this.fx.length < 120; i++) { const a = Math.random() * TAU, u = v * (.4 + Math.random() * .6); this.fx.push({ x, y, z, vx: cos(a) * u, vy: sin(a) * u, vz: Math.random() * 3, t: 0, d: .4 + Math.random() * .5, s: s * (.6 + Math.random() * .8), c }); } }
  frame(r, dt, views, K) {
    this.t += dt; if (!this.ratio0) { this.ratio0 = r.getPixelRatio(); this.ratio = min(devicePixelRatio, this.low ? 1.5 : 2); this.W = 0; }
    if (this.W !== innerWidth || this.H !== innerHeight || r.getPixelRatio() !== this.ratio) { this.W = innerWidth; this.H = innerHeight; r.setPixelRatio(this.ratio); r.setSize(this.W, this.H, false); const V2 = views(); for (const k in V2) this.pos[k] = this.fit(V2[k], V2[k].pad); this.jump = 1; }
    const P = this.pos[K] || this.pos.play; if (this.jump) { this.at.copy(P.at); this.eye.copy(P.eye); this.jump = 0; } const k = 1 - Math.exp(-6 * dt); this.at.lerp(P.at, k); this.eye.lerp(P.eye, k); this.shakeK = max(0, this.shakeK - dt * 1.6); const c = this.cam, D = this.eye.distanceTo(this.at), s = this.shakeK ** 2 * .9, q = this.still ? 0 : D * .035;
    c.position.copy(this.eye); c.position.x += sin(this.t * .45) * q + sin(this.t * 71) * s; c.position.y += sin(this.t * .33) * q * .5 + sin(this.t * 83) * s; c.up.set(0, 1, 0); c.lookAt(this.at);
    { const L = this.cf, I = this.conf; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t -= dt; q.y -= q.v * dt; q.x += sin(q.t * 3 + q.a) * dt * 1.5; if (q.t < 0) L.splice(i, 1); } I.count = L.length; I.visible = L.length > 0; L.forEach((q, i) => { M4.compose(V.set(q.x, q.y, q.z), Q.setFromEuler(E.set(q.t * q.w, q.a, q.t * q.w * .7)), V1); I.setMatrixAt(i, M4); I.setColorAt(i, C.setHSL(q.h, .95, .62)); }); I.instanceMatrix.needsUpdate = I.instanceColor.needsUpdate = true; }
    { const L = this.fx, I = this.spark; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.t += dt) > q.d) { L.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 9 * dt; } I.count = L.length; I.visible = L.length > 0; L.forEach((q, i) => { const k = 1 - q.t / q.d, a = q.s * k; M4.makeScale(a, a, a).setPosition(q.x, q.y, q.z); I.setMatrixAt(i, M4); I.setColorAt(i, C.set(q.c).multiplyScalar(k)); }); I.instanceMatrix.needsUpdate = I.instanceColor.needsUpdate = true; }
  }
  render(r) { const e = r.toneMappingExposure; r.toneMappingExposure = 1; r.render(this.scene, this.cam); r.toneMappingExposure = e; }
  // 画面の点が、立体の点 p のそばか (ボタンを直接さわるため)
  near(x, y, p, px) { V.set(...p).project(this.cam); return Math.hypot((V.x + 1) / 2 * innerWidth - x, (1 - V.y) / 2 * innerHeight - y) < px; }
  unit() { const D = this.eye.distanceTo(this.at); return innerHeight / (2 * Math.tan(this.cam.fov * Math.PI / 360) * D); } // 1 の長さが画面の何画素か
  close() { if (this.ratio0) this.g.setRatio(this.ratio0); this.ratio0 = null; this.cf.length = this.fx.length = 0; }
  // 重い端末では画素と影をへらす
  ease(raw) { this.slow = raw > .03 ? this.slow + min(20, raw / .03) : max(0, this.slow - 1); if (this.slow < 70) return; this.slow = 0; if (this.ratio > .75) this.ratio = max(.75, this.ratio * .8); else if (this.sun.castShadow) this.sun.castShadow = false; else return; console.info(`shiodoki:cab ratio=${this.ratio.toFixed(2)}`); }
}
