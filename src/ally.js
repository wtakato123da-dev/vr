// 共闘: となりで戦ってくれる人。敵は主人公だけでなく、この人たちもねらう
import { Vector3 } from '../vendor/three.module.min.js';
import { heightAt, pushOut } from './world.js';
import { angDiff } from './actors.js';
import { CAST } from './scenes.js';
import { sfx } from './audio.js';
const clamp1 = v => Math.max(0, Math.min(1, v)), S = Math.sin, K = Math.cos, V3 = (x, y, z) => new Vector3(x, y, z);
// d 威力 / sp 走る速さ / gap 打つ間 / leap 遠い敵へ跳ぶ / trip ころぶ割合 / tough 倒れない
export const ALLY = {
  hachi: { d: 11, sp: 5.6, gap: 1.05, trip: .22, hp: 70, rice: 16, talk: ['相棒には、指一本ふれさせねえ!', 'いてて…! でも、まかせろ!', '見たか、いまの! 見てなかった!? もう一回!'], fell: ['うおっ、石が! 石があったんだって!', 'だ、だいじょうぶ! 地面が近かっただけ!'] },
  tomo: { d: 24, sp: 8.5, gap: .85, leap: 1, tough: 1, talk: ['──この灯のとどく所で、悪さはさせない。', '息を合わせろ、運び屋。', '右の男は足を痛めている。…音で分かる。'] } };
export class Allies {
  constructor(g, io) { this.g = g; this.io = io; this.L = []; this.wait = 6; }
  add(k, x, z, o = {}) { const c = CAST[k], a = { ally: 1, id: k, ...ALLY[k], look: c.look, scale: c.o?.scale || 1, name: c.name, x, z, y: heightAt(x, z, this.g.player.y + 1), h: this.g.player.h, v: 0, ph: 0, ph2: 0, pose: 'fists', cd: .8, dn: 0, down: 0, snack: 5, face: k === 'hachi' ? 10 : 0, ...o }; a.max = a.hp || 1; this.L.push(a); this.puff(a); return a; }
  puff(a) { const l = a.id === 'tomo', w = { tsumuji: '#ffe27a', nabe: '#ffffff', tsuki: '#c9c2ff' }[a.id]; for (let i = 0; i < 12; i++) this.io.puff(a.x, a.y + .4 + Math.random(), a.z, { s: 2.6, up: 1.2, r: .14, grow: l ? 0 : .5, life: .7, c: l ? '#ffd98a' : w || '#e8e0d0' }); }
  clear() { for (const a of this.L) this.puff(a); this.L.length = 0; }
  // 敵がだれをねらうか。いなければ null (主人公)
  aim(q, dt) { if (!this.L.length || q.vil) return null; if ((q.aimT = (q.aimT || 0) - dt) < 0 || q.aim?.dn > 0 || q.aim && !this.L.includes(q.aim)) { q.aimT = 2.5 + Math.random() * 2; const c = this.L.filter(a => !(a.dn > 0) && Math.hypot(a.x - q.x, a.z - q.z) < 14); q.aim = c.length && Math.random() < .5 ? c[Math.random() * c.length | 0] : null; } return q.aim; }
  hurt(a, q, v) { if (a.dn > 0) return; if (a.tough) { sfx('clink'); this.io.puff(a.x, a.y + 1.2, a.z, { s: 2, up: 1, r: .1, grow: 0, life: .4, c: '#ffd98a' }); a.cd = Math.min(a.cd, .1); a.t = q; return; } sfx('punch', .7); a.hp -= v; a.x += S(q.h) * .3; a.z += K(q.h) * .3; if (a.hp <= 0) { a.dn = 6; a.hp = a.max; this.say(a, ['ぐえっ…。ちょ、ちょっとだけ、休憩…。']); } }
  say(a, L) { const s = this.g.story; if (!s.lines.length) s.lines.push({ who: a.name, text: L[Math.random() * L.length | 0] }); }
  step(dt) {
    const g = this.g, p = g.player; if (!this.L.length || g.state !== 'play') return; const F = g.fight.foes().filter(q => !q.hide && q.mode !== 'fly' && !(q.down > .4)); if (F.length && (this.wait -= dt) < 0) { this.wait = 9 + Math.random() * 6; const a = this.L[Math.random() * this.L.length | 0]; if (!(a.dn > 0)) this.say(a, a.talk); }
    this.L.forEach((a, i) => {
      a.ph2 += dt; a.cd -= dt; if (a.sw > 0) a.sw -= dt; if (a.dn > 0) { a.dn -= dt; a.down = a.dn > .4 ? Math.min(1, a.down + dt * 4) : Math.max(0, a.down - dt * 3); a.v = 0; a.pose = ''; if (a.dn <= 0) a.down = 0; return; }
      if (a.rice && (a.snack -= dt) < 0 && p.hp < 55 && p.downT <= 0) { a.snack = a.rice; p.hp = Math.min(100, p.hp + 30); sfx('pick'); g.ui.toast(a.give ? a.give[0] : 'ハチがおにぎりを投げてくれた! 体力 +30'); if (a.give && g.ken.live) g.ken.words.add({ w: 3, x: p.x, y: p.y + 2.3, z: p.z, s: 1.1, c: '#a8f0a0', life: 1 }); for (let k = 0; k < 8; k++) this.io.puff(p.x, p.y + 1.4, p.z, { s: 1.6, up: 1.4, r: .08, grow: 0, life: .7, c: a.give ? a.give[1] : '#ffffff' }); }
      if (a.air) { const A = a.air; A.t += dt * 2.4; const k = Math.min(1, A.t); a.x = A.x + (A.X - A.x) * k; a.z = A.z + (A.Z - A.z) * k; a.y = A.y + (A.Y - A.y) * k + S(k * 3.14) * 2.6; a.pose = 'air'; if (k >= 1) { a.air = null; a.y = heightAt(a.x, a.z, A.Y + .5); a.cd = 0; } return; }
      if (!a.t || a.t.ko || !F.includes(a.t) || (a.re = (a.re || 0) - dt) < 0) { a.re = 2; a.t = F.map(q => [q, Math.hypot(q.x - a.x, q.z - a.z) + (this.L.some(o => o !== a && o.t === q) ? 5 : 0)]).sort((x, y) => x[1] - y[1])[0]?.[0]; }
      const t = a.t, X = t ? t.x : p.x - S(p.h + i * 1.4 - .7) * 2.2, Z = t ? t.z : p.z - K(p.h + i * 1.4 - .7) * 2.2, dx = X - a.x, dz = Z - a.z, d = Math.hypot(dx, dz); if (Math.hypot(p.x - a.x, p.z - a.z) > 34 || Math.abs(p.y - a.y) > 4) { a.x = p.x - S(p.h) * 2; a.z = p.z - K(p.h) * 2; a.y = heightAt(a.x, a.z, p.y + .5); this.puff(a); return; }
      if (d > .2) a.h += angDiff(Math.atan2(dx, dz), a.h) * (1 - Math.exp(-10 * dt));
      if (t && a.leap && d > 6 && a.cd <= 0) { const e = d - 1.3, x = a.x + dx / d * e, z = a.z + dz / d * e, y = heightAt(x, z, t.y + .5); if (Math.abs(y - t.y) < .6 && !pushOut({ x, z }, .3, y, {})) { a.air = { t: 0, x: a.x, z: a.z, y: a.y, X: x, Z: z, Y: y }; sfx('whoosh'); return; } }
      if (a.gun && t && d < 27) { a.lt = (a.lt || 0) - dt; if (a.lt < 0) { a.lt = .3; const G = g.guns, o = V3(a.x, a.y + 1.4, a.z), v = V3(t.x - a.x, t.y + 1.1 - a.y - 1.4, t.z - a.z), l = v.length(); v.divideScalar(l); a.los = G.wall(o, v, l)[0] >= l - .6; } if (a.los) { a.v *= Math.exp(-8 * dt); a.gk = a.star ? null : 'smg'; a.pose = a.star ? 'cast' : 'gun'; if (a.star) a.at = clamp1(1 - a.cd / a.gap); a.aimP = Math.atan2(t.y - a.y, d); a.y = heightAt(a.x, a.z, a.y + .4); if (a.cd <= 0) { a.cd = a.gap * (.8 + Math.random() * .6); const u = { x: a.x + dx / d * .7, y: a.y + 1.38, z: a.z + dz / d * .7 }, ok = Math.random() < .75 - d * .012, n = () => (Math.random() - .5) * 1.6; g.guns.seg(u, ok ? { x: t.x, y: t.y + 1.1, z: t.z } : { x: t.x + n(), y: t.y + 1.2 + n(), z: t.z + n() }, a.star ? '#e6deff' : '#9fe0ff', a.star ? .16 : .07, a.star ? .05 : .022); if (a.star) sfx('blade', .3); else if (Math.random() < .6) sfx('shot', 1); if (ok && !t.vil) g.fight.hit(t, a.d, dx / d, dz / d, 1); } return; } }
      const stop = t ? 1.45 : .5, w = d > stop ? Math.min(a.sp, (d - stop) * 5 + .8) : 0; a.v += (w - a.v) * (1 - Math.exp(-9 * dt)); if (a.v < .1) a.v = 0;
      if (a.v) { const ox = a.x, oz = a.z; a.x += S(a.h) * a.v * dt; a.z += K(a.h) * a.v * dt; pushOut(a, .3, a.y, {}); if (heightAt(a.x, a.z, a.y + .4) < a.y - 2.5) { a.x = ox; a.z = oz; } a.ph += a.v * dt * 2.2; } const f = heightAt(a.x, a.z, a.y + .4); a.y = f > a.y ? Math.min(f, a.y + 6 * dt) : Math.max(f, a.y - 9 * dt);
      if (t && d < 1.9 && a.cd <= 0 && Math.abs(t.y - a.y) < 1.2) { a.cd = a.gap * (.8 + Math.random() * .5); a.n = (a.n || 0) + 1; const big = a.n % 3 === 0; a.big = big; a.sw = .32; if (a.trip && Math.random() < a.trip) { a.dn = 1.7; a.sw = 0; this.say(a, a.fell); sfx('kick', .6); return; } g.fight.hit(t, a.d * (big ? 1.7 : 1), S(a.h), K(a.h), big ? 6 : 2, big && !t.vil); }
      a.pose = a.sw > 0 ? a.big ? 'kick' : 'punch1' : t ? 'fists' : ''; a.at = a.sw > 0 ? 1 - a.sw / .32 : .4; }); }
}
