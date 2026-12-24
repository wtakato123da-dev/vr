// 水の竜アマリュウ: 長い体は、頭の通った道をたどってついてくる。波乗りで追い、背中の黒いトゲを水弾で抜く
import * as T from '../vendor/three.module.min.js';
import { Builder, heightAt, clamp } from './world.js';
import { sfx } from './audio.js';
const S = Math.sin, K = Math.cos, H = Math.hypot, R = Math.random, N = 34, GAP = 1.55, SPOT = [4, 9, 14, 19, 24, 29];
export class Ryu {
  constructor(g, scene, io) { this.g = g; this.io = io; this.scene = scene; this.show = 0; this.s = 0; this.gloom = 0; this.seg = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, h: 0, p: 0 })); this.th = []; }
  build() {
    if (this.all) return; const all = this.all = new T.Group(), M = this.mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .05, emissive: '#1c86b4', emissiveIntensity: .28, side: T.DoubleSide }), b = new Builder(), A = '#2f9fd0', B = '#e4f8fb', C = '#8fe4f6', D = '#ffd23f', sph = (r, sx, sy, sz, n = 12) => new T.SphereGeometry(r, n, n - 4).scale(sx, sy, sz);
    b.geo(sph(1, 1, .92, 1.2), A, 0, 0, 0); b.geo(sph(1, .8, .5, 1.16), B, 0, -.5, 0); for (const e of [-1, 1]) b.geo(sph(.34, .5, .8, 1, 8), C, e * .86, .2, -.1); b.geo(new T.ConeGeometry(.5, 1.25, 4).scale(.28, 1, 1.15).rotateX(-.55), C, 0, 1.18, -.25);
    this.body = new T.InstancedMesh(b.build(), M, N); this.body.instanceMatrix.setUsage(T.DynamicDrawUsage); this.body.frustumCulled = false; this.body.castShadow = true; for (let i = 0; i < N; i++) this.body.setColorAt(i, new T.Color('#fff')); all.add(this.body);
    /* 頭 */
    const h = new Builder(), rot = (g, x, y = 0, z = 0) => g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(x, y, z, 'YXZ'))); h.geo(sph(1.25, 1, .86, 1.15, 14), A, 0, .1, .2); h.geo(sph(.95, .86, .56, 1.5, 12), A, 0, -.02, 1.7); h.geo(sph(.82, .84, .34, 1.42, 12), B, 0, -.48, 1.55); h.geo(sph(.36, 1.5, .6, .8, 8), C, 0, .2, 2.86); for (const e of [-1, 1]) { h.geo(sph(.09, 1, 1, 1, 6), '#17323a', e * .26, .34, 3.02); h.geo(sph(.4, .55, 1, .85, 12), '#ffffff', e * .86, .5, 1.02); h.geo(sph(.27, .45, 1, .85, 10), '#17323a', e * 1.02, .48, 1.12); h.geo(sph(.1, .6, 1, 1, 6), '#ffffff', e * 1.12, .6, 1.2); h.geo(rot(new T.BoxGeometry(.18, .16, .95), .25, 0, e * .3), C, e * .84, .96, 1.02);
      h.geo(rot(new T.CylinderGeometry(.13, .2, 1.4, 7), -.75, 0, e * -.22), D, e * .55, 1.42, -.35); h.geo(rot(new T.ConeGeometry(.13, 1.2, 7), -1.2, 0, e * .1), D, e * .74, 2.12, -1.35); h.geo(rot(new T.ConeGeometry(.1, .7, 6), .1, 0, e * -.5), D, e * .78, 2.05, -.62);
      for (let i = 0; i < 4; i++) h.geo(rot(new T.CylinderGeometry(.045 - i * .008, .055 - i * .008, .85, 5), 1.25 - i * .28, e * (.9 + i * .16), 0), C, e * (.7 + i * .52), -.1 - S(i * .8) * .32, 2.55 - i * .62); h.geo(rot(new T.ConeGeometry(.55, 1.9, 4).scale(1, 1, .18), -1.25, e * .75, 0), C, e * 1.35, .4, -.75); }
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .42; h.geo(rot(new T.ConeGeometry(.36, 1.7, 5), -1.35, a * .55, 0), i % 2 ? '#ffffff' : C, S(a) * 1.02, .3 + K(a) * .82, -.95); } this.head = new T.Mesh(h.build(), M); this.head.castShadow = true; this.head.scale.setScalar(1.28); all.add(this.head);
    const t = new Builder(); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; t.geo(rot(new T.ConeGeometry(.42, 2.6, 4).scale(1, 1, .16).translate(0, 1.2, 0), -Math.PI / 2, a, 0), i % 2 ? '#ffffff' : C, 0, 0, 0); } this.tail = new T.Mesh(t.build(), M); all.add(this.tail); all.visible = false; this.scene.add(all); this.m4 = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(0, 0, 0, 'YXZ'); this.v = new T.Vector3(); this.k = new T.Vector3(); this.c = new T.Color(); }
  // 道に沿って、頭から尾までを並べる
  pose(P) { this.build(); let a = P(this.s + .4); for (let i = 0; i < N; i++) { const q = this.seg[i], b = P(this.s - i * GAP), dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2]; q.x = b[0]; q.y = b[1]; q.z = b[2]; q.h = Math.atan2(dx, dz); q.p = -Math.atan2(dy, H(dx, dz)); a = b; } this.show = 8; }
  // 輪をえがいて泳ぐ道
  static ring(cx, cy, cz, r, up = 5, wob = 12) { return s => { const a = s / r, e = r + wob * S(a * 3); return [cx + S(a) * e, cy + up * (1 + S(a * 5 + 1)) * .9 + S(s * .3) * .35, cz + K(a) * e]; }; }
  /* ---------- 課題 ---------- */
  begin(s) { const [x, z] = s.at, y = heightAt(x, z, 60); this.path = Ryu.ring(x, y + 1.9, z, s.r || 58, 4.2); this.s = (s.r || 58) * 2.75; this.pose(this.path); this.th = SPOT.slice(0, s.n || 6).map(i => { const q = this.seg[i], m = this.g.patrol.mark('thorn', q.x, q.z, { job: 1, y: q.y }); m.at = i; return m; }); this.cd = 3; this.spike = 0; this.gloom = 1; this.bump = 0; }
  tick(s, dt) {
    const g = this.g, p = g.player, h = this.seg[0], L = this.th.filter(m => !m.off), d = Math.min(...this.seg.map(q => H(q.x - p.x, q.z - p.z))); if (!L.length) { this.th = []; return true; }
    this.s += dt * (d > 60 ? 5.5 : d > 34 ? 8.5 : 11.4) * (.86 + (6 - L.length) * .03); this.pose(this.path); this.gloom += (L.length / (s.n || 6) - this.gloom) * Math.min(1, dt * 2);
    for (const m of this.th) { const q = this.seg[m.at]; m.x = q.x; m.y = q.y + 1.5; m.z = q.z; }
    if ((this.cd -= dt) < 0 && d < 46 && g.state === 'play') { this.cd = 3.6 + R() * 1.6; sfx('growl', .6); const to = Math.atan2(p.x - h.x, p.z - h.z); for (const a of [-.35, 0, .35]) g.villains.shots.push({ k: 'orb', pop: 1, dark: 1, home: 1.1, x: h.x, y: h.y, z: h.z, h: to + a, v: 12.5, r: .85, dmg: 10, t: 0, life: 4, f: (o, e) => { o.y += (p.y + 1.1 - o.y) * Math.min(1, e * 1.7); } }); }
    if ((this.bump -= dt) < 0 && p.downT <= 0) for (const q of this.seg) if (H(q.x - p.x, q.z - p.z) < 1.5 && Math.abs(q.y - p.y - .9) < 1.7) { this.bump = 1.6; g.villains.strike({ x: q.x, z: q.z }, 12, 1, 0); break; }
    const q = L.map(m => [m, H(m.x - p.x, m.z - p.z)]).sort((a, b) => a[1] - b[1])[0]; if (q[1] > 230) return '竜を見うしなった'; return [s.text, `黒いトゲ のこり${L.length}本`, q[1] > 24 ? [q[0].x, q[0].z] : null]; }
  spikes(A) { if (this.show > 0) for (let i = 0; i < (this.spike || 0); i++) { const s = this.seg[SPOT[i]]; A.put('ice', s.x, s.y + 1.75, s.z, .42, 1.75, .42, '#231a35', { h: i, p: S(i * 2.3) * .3 }); A.put('fire', s.x, s.y + .7, s.z, 1.5, 3, 1, '#1c1428', { a: .6, u: 1, o: i }); } }
  render(dt, night) {
    if (!this.all) return; const on = this.all.visible = (this.show -= 1) > 0; if (!on) return; const { m4, q, e, v, k, c } = this, D = this.g.hydro.fx, w = this.gloom; this.mat.emissiveIntensity = (.28 + night * .3) * (1 - w * .8);
    for (let i = 0; i < N; i++) { const s = this.seg[i], z = clamp(i < 5 ? .86 + i * .07 : 1.22 * (1 - ((i - 5) / (N - 4)) ** 1.6), .2, 2); this.body.setMatrixAt(i, m4.compose(v.set(s.x, s.y, s.z), q.setFromEuler(e.set(s.p, s.h, S(this.g.time * 2 + i * .4) * .12)), k.set(z, z, 1.02 * Math.max(z, 1.05)))); this.body.setColorAt(i, c.setRGB(1 - w * .62, 1 - w * .66, 1 - w * .5)); } this.body.instanceMatrix.needsUpdate = this.body.instanceColor.needsUpdate = true;
    const a = this.seg[0], b = this.seg[N - 1]; this.head.position.set(a.x + S(a.h) * 1.1, a.y + .25, a.z + K(a.h) * 1.1); this.head.rotation.set(a.p, a.h, 0, 'YXZ'); this.tail.position.set(b.x, b.y, b.z); this.tail.rotation.set(b.p, b.h, S(this.g.time * 2) * .3, 'YXZ'); this.tail.scale.setScalar(.95);
    if (R() < dt * 60) { const s = this.seg[R() * N | 0]; D.spray(s.x, s.y - .4, s.z, { n: 2, s: 1, up: .6, r: .09, life: 1.1, c: w > .5 && R() < .5 ? ['#3a2850', '#6a4a7a'] : undefined }); } }
}
