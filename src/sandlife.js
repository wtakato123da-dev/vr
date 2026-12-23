// 砂潮ヶ原の暮らし: 話しかけられる人たち、行き交う車、砂嵐
import { clamp, lerp, heightAt } from './world.js';
import { ring, spur, inSand, trackAt, POSTS, LAKE } from './dune.js';
import { sfx } from './audio.js';
export class SandLife {
  constructor(g, D, io) { this.g = g; this.D = D; this.io = io; this.t = 0; this.want = 0; this.next = 90 + Math.random() * 120; this.blow = 0; this.quiet = 0; }
  get near() { return this.g.player.z < -1000 && this.g.player.x < 700 && this.g.player.x > -1100; }
  prompt(p) { if (!this.near || p.car || this.g.story.cur || this.g.story.lines.length) return null; const q = this.D.folks.find(q => Math.hypot(q.x - p.x, q.z - p.z) < 2.3 && Math.abs(q.y - p.y) < 2); return q ? [`${q.name}と話す`, () => { q.h = Math.atan2(p.x - q.x, p.z - q.z); this.g.story.lines.push({ who: q.name, text: q.text }); sfx('ui'); }] : null; }
  // 砂嵐は、仕事が頼んだときと、ときどき気まぐれに来る
  step(dt) {
    const g = this.g, D = this.D, p = g.player; if (p.z < -520 && p.x < 800) D.grow(p.z < -1330); if (!this.near) { D.storm = 0; return; }
    if (!this.hold && !g.story.cur) { if ((this.next -= dt) < 0) { this.blow = this.blow ? 0 : .7 + Math.random() * .3; this.next = this.blow ? 28 + Math.random() * 20 : 150 + Math.random() * 160; if (this.blow) g.ui.toast('砂嵐が来る。視界に注意'); } } else if (!this.hold) this.blow = 0;
    const w = this.hold ?? this.blow; D.storm = lerp(D.storm, inSand(p.x, p.z, 20) ? w : 0, 1 - Math.exp(-.5 * dt));
    if (p.car && !p.car.type.boat && !g.air && Math.hypot(p.car.vx, p.car.vz) > 7 && inSand(p.x, p.z) && p.car.air <= 0 && Math.random() < dt * (trackAt(p.x, p.z, 5) ? 12 : 42)) { const c = p.car; this.io.puff(c.x - Math.sin(c.h) * 1.8 + (Math.random() - .5), c.y + .25, c.z - Math.cos(c.h) * 1.8, { s: 2.4, up: 1.1, r: .34, grow: 2.6, life: 1.3, c: Math.random() < .5 ? '#e0bd86' : '#cfa873' }); }
    if ((this.t -= dt) > 0) return; this.t = .5; if (this.quiet) return; const d = o => Math.hypot(o.x - p.x, o.z - p.z), n = g.cars.filter(c => c.mode === 'rural' && c.dune); if (g.quiet || !inSand(p.x, p.z) || n.length >= 5) return;
    const r = Math.random() < .7 ? ring : spur, s = r[Math.random() * r.length | 0], D0 = d(s), dir = Math.random() < .5 ? 1 : -1, L = 1.9 * dir, x = s.x + Math.cos(s.h) * L, z = s.z - Math.sin(s.h) * L; if (D0 < 100 || D0 > 200 || g.cars.some(c => Math.hypot(c.x - x, c.z - z) < 16)) return; const c = g.fleet.spawn(['truck', 'truck', 'compact', 'sedan', 'buggy'][Math.random() * 5 | 0], x, z, s.h + (dir < 0 ? Math.PI : 0), 'rural', { road: r, ri: s.i, dir, sp: 9 + Math.random() * 5, dune: 1 }); if (c) c.y = heightAt(x, z, 60); }
  // 道の端まで来た車は折り返す
  turn(c) { if (c.dune && !c.road.closed && (c.dir > 0 && c.ri > c.road.length - 4 || c.dir < 0 && c.ri < 3)) c.dir = -c.dir; }
}
