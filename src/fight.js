// 格闘: パンチ → パンチ → 回し蹴りの連続技と、囲んでくる相手の動き
import * as T from '../vendor/three.module.min.js';
import { clamp, heightAt, pushOut } from './world.js';
import { LOOKS, angDiff, knock, scare, pick } from './actors.js';
import { sfx } from './audio.js';
const MOVES = { // len: 全体の長さ hit: 当たる瞬間 r: 届く距離 d: 威力
  punch0: { len: .34, hit: .13, r: 1.75, d: 13, push: 2.2 }, punch1: { len: .36, hit: .14, r: 1.75, d: 15, push: 2.6 }, kick: { len: .56, hit: .22, r: 2.15, d: 28, push: 7.5, down: 1 }, jump: { len: .6, hit: .12, r: 2.3, d: 32, push: 9, down: 1 } };
const HP = p => p.hpMax ||= p.guard ? 62 : 34;
export const GANG = { // マフィア「黒潮組」
  goon: () => ({ ...LOOKS.ped(), top: '#23262e', bot: '#1b1e25', shoe: '#0e0f12', hat: Math.random() < .5 ? '#14161c' : null, bag: null, bun: null }), buyer: () => ({ ...LOOKS.ped(), top: '#e8e2d2', bot: '#c9b892', hat: '#e8e2d2', bag: null, bun: null }), boss: () => ({ ...LOOKS.ped(), hair: '#b9b4aa', top: '#8e1f2c', bot: '#23262e', hat: null, bag: null, bun: '#b9b4aa' }) };
export class Fight {
  constructor(g, scene, fx) { this.g = g; this.fx = fx; this.n = 0; this.slow = 0; const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ depthTest: false, transparent: true, fog: false }), 48); m.count = 0; m.frustumCulled = false; m.renderOrder = 5; m.setColorAt(0, new T.Color('#fff')); scene.add(m); this.bars = m; }
  foes() { return this.g.peds.filter(p => p.foe && !p.ko); }
  add(kind, x, z, h, o = {}) { const boss = kind === 'boss', p = { x, z, y: heightAt(x, z, 1), h, v: 0, ph: Math.random() * 6, look: GANG[kind](), mode: 'stand', foe: 1, kind, t: 0, vx: 0, vy: 0, vz: 0, down: 0, scale: boss ? 1.14 : 1 + Math.random() * .06, hpMax: boss ? 170 : 58, wait: 1 + Math.random(), ...o }; p.hp = p.hpMax; this.g.peds.push(p); return p; }
  rouse() { for (const p of this.foes()) if (p.mode === 'stand') { p.mode = 'brawl'; p.t = 0; } }
  // 攻撃ボタン。続けて押すと次の技へつながる
  attack() {
    const p = this.g.player; if (p.car || p.swim || p.downT > 0 || p.climb) return; const a = p.act; if (a && a.t < a.m.len * .6) { a.next = true; return; }
    const air = p.y - heightAt(p.x, p.z, p.y) > .3, seq = ['punch0', 'punch1', 'kick']; this.n = a || this.last > this.g.time - .45 ? (this.n + 1) % 3 : 0; const k = air ? 'jump' : p.v > 6.5 ? 'kick' : seq[this.n]; if (k === 'kick' && p.v > 6.5) this.n = 2;
    let b = null, bd = 3.4; for (const q of this.g.peds) { if (q.ko || q.down > .4 || Math.abs(q.y - p.y) > 1.5) continue; const d = Math.hypot(q.x - p.x, q.z - p.z), t = Math.abs(angDiff(Math.atan2(q.x - p.x, q.z - p.z), p.v > .5 ? p.h : this.g.camYaw)), s = d + t * (q.foe || q.guard ? .5 : 1.4); if (d < 3.4 && s < bd && (t < 1.9 || q.foe && d < 2)) { bd = s; b = q; } }
    if (b) p.h = Math.atan2(b.x - p.x, b.z - p.z); else if (p.v < .5) p.h = this.g.camYaw; p.act = { k: k === 'jump' ? 'kick' : k, m: MOVES[k], t: 0, tgt: b }; sfx('whoosh', k === 'kick' ? 1.4 : 1);
  }
  step(dt) {
    const g = this.g, p = g.player, a = p.act; p.guardT = Math.max(0, (p.guardT || 0) - dt); if (a) { const t0 = a.t; a.t += dt; const m = a.m; if (a.tgt && a.t < m.hit && Math.hypot(a.tgt.x - p.x, a.tgt.z - p.z) > 1.1) { p.lx = Math.sin(p.h) * 5.5; p.lz = Math.cos(p.h) * 5.5; } else p.lx = p.lz = 0; if (t0 < m.hit && a.t >= m.hit) this.land(a); if (a.t >= m.len) { p.act = null; this.last = g.time; p.lx = p.lz = 0; if (a.next) this.attack(); } }
    const L = this.foes().filter(q => q.mode === 'brawl' || q.mode === 'hurt'); let busy = L.filter(q => q.wind > 0).length; const free = !p.car && p.downT <= 0 && g.state === 'play' && !g.ride;
    for (const q of L) {
      q.t += dt; q.ph += q.v * dt * 2.6; q.vx *= Math.exp(-6 * dt); q.vz *= Math.exp(-6 * dt); const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz), ox = q.x, oz = q.z; if (q.mode === 'hurt') { q.v = 0; if (q.t > .38) { q.mode = 'brawl'; q.t = 0; } } else {
        q.h += angDiff(Math.atan2(dx, dz), q.h) * (1 - Math.exp(-9 * dt)); const want = q.kind === 'boss' ? 1.5 : 1.35, near = busy < 2 || q.wind > 0 ? want : 3;
        if (q.wind > 0) { q.v = 0; q.wind -= dt; if (q.wind <= 0) { q.swing = .3; q.wait = (q.kind === 'boss' ? .8 : 1.3) + Math.random() * 1.2; busy--; if (free && d < 2.05 && Math.abs(p.y - q.y) < 1) this.take(q, q.big ? 15 : 7 + Math.random() * 3); else sfx('whoosh', .6); } }
        else if (q.swing > 0) q.swing -= dt; else { q.ph0 ??= Math.random() * 9; q.wait -= dt; const t = d > near + .25 ? (d > 7 ? 5.4 : 3.4) : d < near - .3 ? -1.4 : 0; q.v += (Math.abs(t) - q.v) * (1 - Math.exp(-7 * dt)); const s = Math.sin(q.h) * Math.sign(t), c = Math.cos(q.h) * Math.sign(t), o = d < 4.5 ? Math.sin(g.time * .8 + q.ph0) * .9 : 0; q.x += (s * q.v + Math.cos(q.h) * o) * dt; q.z += (c * q.v - Math.sin(q.h) * o) * dt; if (free && d < 1.8 && q.wait <= 0 && busy < 2) { q.big = q.kind === 'boss' && Math.random() < .4; q.wind = q.big ? .55 : .36; busy++; } } }
      q.x += q.vx * dt; q.z += q.vz * dt; for (const o of L) if (o !== q) { const ex = q.x - o.x, ez = q.z - o.z, e = Math.hypot(ex, ez); if (e < .8 && e > .01) { q.x += ex / e * (.8 - e) * .5; q.z += ez / e * (.8 - e) * .5; } } if (d < .7 && d > .01 && free) { q.x -= dx / d * (.7 - d); q.z -= dz / d * (.7 - d); } if (heightAt(q.x, q.z, q.y) - q.y > .7) { q.x = ox; q.z = oz; } pushOut(q, .3, q.y, {}); q.y = heightAt(q.x, q.z, q.y);
      q.pose = q.mode === 'hurt' ? 'stagger' : q.wind > 0 ? q.big ? 'windkick' : 'wind' : q.swing > 0 ? q.big ? 'kick' : 'punch1' : 'fists'; q.at = q.swing > 0 ? 1 - q.swing / .3 : .4;
    }
  }
  land(a) {
    const g = this.g, p = g.player, fx = Math.sin(p.h), fz = Math.cos(p.h), m = a.m; let n = 0; for (const q of g.peds) { if (q.ko || q.down > .5 || Math.abs(q.y - p.y) > 1.6) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > m.r || d > .3 && (dx * fx + dz * fz) / d < (m.down ? .3 : .55) || !m.down && n) continue; n++; this.hit(q, m.d * (.9 + Math.random() * .2), fx, fz, m.push, m.down); }
    if (!n) for (const c of g.cars) { const dx = c.x - p.x - 0, dz = c.z - p.z, d = Math.hypot(dx, dz) - c.type.L * .35; if (d < m.r && (dx * fx + dz * fz) > 0) { c.hp -= m.down ? 5 : 2; c.vx += fx * m.push * .12; c.vz += fz * m.push * .12; if (c.mode === 'traffic') { c.wasDriven = true; c.mode = 'loose'; c.t = 0; } g.crime(.12); sfx('punch', .8); this.fx.shake(.06); n++; break; } }
    if (n) { p.charge = Math.min(3 + (g.save.cap || 0), p.charge + .12); this.fx.shake(m.down ? .2 : .09); this.slow = m.down ? .07 : .035; this.fx.buzz(m.down ? 40 : 20); }
  }
  hit(q, dmg, fx, fz, push, down) {
    const g = this.g; HP(q); q.hp = (q.hp ?? q.hpMax) - dmg; q.seen = 3; q.wind = q.swing = 0; sfx(down ? 'kick' : 'punch'); this.fx.star(q.x - fx * .2, q.y + (down ? 1 : 1.35), q.z - fz * .2, down); if (q.foe) this.rouse(); else g.crime(q.guard ? .6 : .4);
    if (q.hp <= 0) { q.ko = 1; q.wind = 0; knock(q, fx * push * 1.15, fz * push * 1.15); g.onKo?.(q); } else if (down && !(q.kind === 'boss' && Math.random() < .5)) knock(q, fx * push, fz * push); else if (q.foe) { q.mode = 'hurt'; q.t = 0; q.vx = fx * push * 1.5; q.vz = fz * push * 1.5; } else if (q.guard) { q.v = 0; q.x += fx * .3; q.z += fz * .3; } else { q.x += fx * .25; q.z += fz * .25; scare(q, g.player.x, g.player.z); }
    for (const o of g.peds) if (o !== q && !o.foe && !o.guard && Math.hypot(o.x - q.x, o.z - q.z) < 11) scare(o, q.x, q.z);
  }
  take(q, v) { const g = this.g, p = g.player; if (p.guardT > 0) return; p.guardT = .3; if (p.act && p.act.t < p.act.m.hit) p.act = null; const d = Math.hypot(p.x - q.x, p.z - q.z) || 1; p.kx = (p.x - q.x) / d * (q.big ? 7 : 3); p.kz = (p.z - q.z) / d * (q.big ? 7 : 3); if (q.big) { p.downT = 1; p.vx = p.kx; p.vz = p.kz; } sfx(q.big ? 'kick' : 'punch'); this.fx.shake(q.big ? .35 : .18); this.fx.buzz(50); g.hurt(v); }
  render(cam) { let n = 0; const M = new T.Matrix4(), C = new T.Color(), q4 = cam.quaternion, V = new T.Vector3(), S = new T.Vector3(), R = new T.Vector3(1, 0, 0).applyQuaternion(q4); for (const q of this.g.peds) { if (q.ko || n > 44 || !(q.foe && q.mode !== 'stand' || q.hp < q.hpMax)) continue; const w = q.kind === 'boss' ? 1.3 : .8, k = clamp(q.hp / q.hpMax, 0, 1), y = q.y + 2.05 * (q.scale || 1); this.bars.setMatrixAt(n, M.compose(V.set(q.x, y, q.z), q4, S.set(w + .06, .13, 1))); this.bars.setColorAt(n++, C.set('#17323a')); this.bars.setMatrixAt(n, M.compose(V.set(q.x, y, q.z).addScaledVector(R, -(1 - k) * w / 2), q4, S.set(Math.max(.01, w * k), .08, 1))); this.bars.setColorAt(n++, C.set(q.wind > 0 ? '#ffd23f' : '#e2452c')); } this.bars.count = n; this.bars.instanceMatrix.needsUpdate = true; if (this.bars.instanceColor) this.bars.instanceColor.needsUpdate = true; }
}
