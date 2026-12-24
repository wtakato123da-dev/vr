// 天ノ海の暮らし: のぼり潮とくだり潮、しずくの子たち、波乗り輪くぐり、星見の台、海へ落ちたときの助け
import { heightAt, clamp, PIER } from './world.js';
import { LOOKS } from './actors.js';
import { SKY, TOWER, open, inSky, skyH, at, isle, UP, DOCK, DOWN } from './amano.js';
import { sfx } from './audio.js';
import { LOOK, CAST } from './scenes.js';
const S = Math.sin, K = Math.cos, H = Math.hypot, R = Math.random;
// しずくの子: 海の底に落ちていた「言えなかった言葉」が、空で人の形になったもの
const kid = (hair, top, o) => ({ ...LOOKS.ped(), skin: '#9fe2f6', hair: hair, bun: null, bag: null, hat: null, shades: null, mask: null, tie: null, scarf: null, top, sleeve: top, bot: '#4fa8cc', shoe: '#c9f4ff', long: null, pony: null, bob: null, afro: null, beard: null, coat: null, vest: null, skirt: null, ...o });
export const KIDS = [
  ['ポツリ', 'port', 4.5, -7, 2.9, kid('#d8f6ff', '#23a6d0', { bun: '#d8f6ff' }), ['ようこそ、天ノ海へ! ぼく、ポツリ。言えなかった「ありがとう」のしずく。', 'まん中の「天の窓」からは、町が見えるよ。のぞきすぎると、落ちるけど。']],
  ['ピチャン', 'fair', -4, -8.5, 3.1, kid('#fff0c0', '#ff9ec4', { bob: '#fff0c0' }), ['いらっしゃい! しずく屋のピチャンだよ。海の底のしずく、おひとついかが?']],
  ['ザブン', 'fair', 11, 9, -2.2, kid('#a8c8ff', '#e2452c', { spike: '#a8c8ff' }), ['ここのかき氷、とけないんだぜ。…とけたら、おれ、いなくなっちゃうからさ。なんてな!', '波乗りなら、船着きの青い輪から! 海をひとまわり、輪くぐりだ!']],
  ['シトシト', 'fair', -13, 10, 1.9, kid('#c8b8f0', '#8a74c4', { long: '#c8b8f0' }), ['わたしはね、「行かないで」って言えなかったしずく。…いまは、ここが好き。でも、ときどき、下を見るの。']],
  ['サラサラ', 'fall', -19, -14, .6, kid('#b8f0c8', '#3fae7a', { pony: '#b8f0c8' }), ['空蓮(そらはす)を、とんとん、って登ってごらん。とどかなかったら、水柱!', 'てっぺんには、星見の台。町のあかりも、星に見えるんだよ。']],
  ['ポロリ', 'lost', 9, 11, -2.6, kid('#ffd0b0', '#c08f3c'), ['傘に、時計に、ピアノ。みんな「あとで取りにくる」って言われた物たち。…「あとで」って、いつだろうね。']],
  ['ヒタヒタ', 'room', -9, -16, 2.6, kid('#e8eef4', '#5b6fa8', { bob: '#e8eef4' }), ['この岬には、波が来ない。…ヨドミちゃんが、ひとりで泣く場所だから。', 'さかさの灯台はね、下の町を照らしてるの。だれも気づかないけど。']]];
// 輪くぐりのコース: 島のまわりを一周。高さのある輪は、跳ぶか水柱で
const RING = [[0, -128, 0], [34, -124, 0], [62, -128, 2.6], [100, -126, 0], [134, -106, 0], [139, -66, 3.4], [150, -20, 0], [160, 24, 0], [158, 70, 3], [138, 106, 0], [98, 112, 0], [66, 78, 0], [40, 34, 5], [18, 26, 0], [-24, 24, 0], [-54, 34, 3], [-80, 34, 0], [-122, 34, 0], [-154, 46, 0], [-156, 4, 3.6], [-154, -40, 0], [-150, -86, 0], [-122, -120, 4], [-82, -122, 0], [-42, -132, 0], [0, -132, 5]].map(([x, z, y]) => [SKY.x + x, SKY.y + 1.5 + y, SKY.z + z]);
// 物語が進むと現れる住人: [条件, 名前, 島, x, z, h, look, scale, pose, 台詞]
const LATE = [
  ['h8', 'オキザリ', 'lost', 12, 15.5, 2.6, () => LOOK.okizari, .8, '', d => d.w7 ? ['くまきち、いい子。…したを みて、わらってる。', '「また くる」は、いい ことば。…ちゃんと、くるから。'] : ['名札の ついた子。…もう、とどけて いい。', 'まつの、おしまい。…いまは、みおくる ばん。']],
  ['h12', 'シオネ', 'room', 1.4, -20, 3.1, () => CAST.shione.look(), 1, '', d => d.w8 ? ['ナギ。…また、きた。', '波の音、きこえる? …わたしの、音なの。', '長ぐつ、そろったんだってね。…よかった。ほんとに。'] : ['ナギ。…また、きた。', '波の音、きこえる? …わたしの、音なの。', 'きょうの具は、なに? …ないしょ、がいいな。']],
  ['h12', '作者トバリ', 'stage', -14, 2, .6, () => LOOK.tobari, 1, '', () => ['つぎの芝居も、喜劇でしてね。題は「木、走る」。コゴエどのが、たいそう乗り気で。', '笑い声というのは、よいものですな。…書きとめても、書きとめても、足りない。']]];
export const MEDAL = [62, 74, 95], GO = at('port', 13, 5);
export class SkyLife {
  constructor(g, io) { this.g = g; this.io = io; this.kids = KIDS.map(([name, k, x, z, h, look, says], i) => { const [X, Z] = at(k, x, z); return { name, says, n: 0, x: X, z: Z, y: SKY.y + isle(k).h, h, h0: h, look, scale: .62, pose: '', v: 0, ph: 0, ph2: i, face: [0, 2, 8, 6, 0, 6, 7][i], sky: 1 }; }); this.safe = null; this.lift = 0; this.air = 0; this.run = null; this.late = null; }
  // いまいる住人 (しずくの子と、物語のあとから来た人)
  get all() { const d = this.g.save.side || {}, k = LATE.map(q => d[q[0]] ? 1 : 0).join('') + (d.w7 ? 1 : 0) + (d.w8 ? 1 : 0); if (this.late !== k) { this.late = k; this.more = LATE.filter(q => d[q[0]]).map(([, name, i, x, z, h, look, scale, pose, says]) => { const [X, Z] = at(i, x, z); return { name, says: says(d), n: 0, x: X, z: Z, y: skyH(X, Z, SKY.y + 9) ?? SKY.y + isle(i).h, h, h0: h, look: { ...look() }, scale, pose, v: 0, ph: 0, ph2: 3, face: 1, sky: 1, big: 1 }; }); if (d.w7) this.bear = at('lost', 13.6, 16.4); } return [...this.kids, ...this.more]; }
  get s() { return this.g.save.sky ||= {}; }
  get here() { const p = this.g.player; return inSky(p.x, p.z, p.y); }
  /* ---------- 行き帰り ---------- */
  rise(force) { const g = this.g, p = g.player; if (g.heat >= 1 && !force) return g.ui.toast('追われている。先に、姿を隠そう'); this.lift = .01; this.x = UP[0]; this.z = UP[1]; Object.assign(p, { x: UP[0], z: UP[1], v: 0, vx: 0, vz: 0 }); sfx('splash'); sfx('rush'); this.io.jolt(.3); }
  land(first) { const g = this.g, p = g.player; this.lift = 0; g.amano.grow(1); g.allies.clear?.(); Object.assign(p, { x: DOCK[0], z: DOCK[1], y: SKY.y + 2.4, h: 0, v: 0, vx: 0, vz: 0, vy: 6, climb: null }); g.camYaw = 0; g.camPitch = .1; this.safe = [DOCK[0], DOCK[1]]; sfx('splash'); g.hydro.fx.spray(p.x, SKY.y + 1, p.z, { n: 60, s: 6, up: 8, w: 2, r: .09 }); if (!this.s.met) { this.s.met = 1; g.store(); } void first; }
  ring(i) { return RING[i]; }
  drop() { const g = this.g; sfx('splash'); this.io.through(() => this.shore()); }
  shore(t) { const g = this.g, p = g.player; Object.assign(p, { x: PIER.x, z: 394, y: .2, h: Math.PI, v: 0, vx: 0, vz: 0, vy: 0, swim: false, climb: null }); g.camYaw = Math.PI; this.air = 0; if (t) g.ui.toast(t); }
  prompt(p) {
    const g = this.g; if (!open.on || p.car || g.air || this.lift || g.story.lines.length) return null; const cur = g.story.cur, near = (x, z, r = 2.6) => H(p.x - x, p.z - z) < r;
    if (p.y < 20) return !cur && near(...UP, 3) ? ['のぼり潮に乗る', () => this.rise()] : null; if (!this.here || cur) return null;
    if (near(...DOWN, 4.4)) return ['くだり潮で、桟橋へもどる', () => this.drop()]; if (near(...GO, 2.6)) return [`波乗り輪くぐり${this.s.ring ? ` (${this.s.ring.toFixed(1)}秒)` : ''}`, () => this.race()];
    const q = this.all.find(q => near(q.x, q.z, 2.3) && Math.abs(q.y - p.y) < 2); if (!q) return null; if (q.name === 'ピチャン' && this.s.pi && g.save.hero?.on) return ['しずくを買う ¥1,500', () => this.buy()]; return [`${q.name}と話す`, () => this.talk(q)]; }
  talk(q) { const g = this.g, p = g.player; q.h = Math.atan2(p.x - q.x, p.z - q.z); g.story.lines.push({ who: q.name, text: q.says[q.n % q.says.length] }); q.n++; sfx('ui'); if (!q.big) g.trophy.set('kids', q.name); if (q.name === 'ピチャン') { this.s.pi = 1; g.store(); } }
  buy() { const g = this.g; if (g.save.money < 1500) { sfx('fail'); return g.ui.toast('お金が足りない'); } g.money(-1500); g.save.hero.drop++; sfx('pick'); g.ui.toast(`しずくを1つ買った (いま ${g.save.hero.drop})`); g.store(); }
  /* ---------- 波乗り輪くぐり ---------- */
  race() { const g = this.g, p = g.player; if (!g.hydro.on) g.hydro.set(1); g.hydro.w = 100; Object.assign(p, { x: RING[0][0] - 9, z: RING[0][2] - 6, y: SKY.y, h: 1.1, v: 0 }); g.camYaw = 1.1; this.run = { n: 0, t: -3, k: 4 }; g.ui.banner('波乗り輪くぐり', `${RING.length}の輪 ・ 金は${MEDAL[0]}秒`); }
  quit(t) { if (!this.run) return; this.run = null; this.g.ui.task(''); if (t) { sfx('fail'); this.g.ui.toast(t); } }
  lap(dt) { const g = this.g, p = g.player, r = this.run, q = RING[r.n]; r.t += dt; if (r.t < 0) { const k = Math.ceil(-r.t); if (k !== r.k) { r.k = k; sfx('beep'); g.ui.toast(`${k}`); } p.x = RING[0][0] - 9; p.z = RING[0][2] - 6; p.vx = p.vz = 0; return; } if (r.k) { r.k = 0; sfx('go'); g.ui.toast('スタート!'); } if (!this.here || p.car || g.story.cur) return this.quit('輪くぐりを、やめた'); if (r.t > 150) return this.quit('時間切れ');
    if (H(p.x - q[0], p.z - q[2]) < 3.3 && Math.abs(p.y + 1 - q[1]) < 3) { r.n++; g.hydro.w = Math.min(100, g.hydro.w + 14); sfx('ring'); g.hydro.fx.spray(...q, { n: 26, s: 5, up: 3 }); if (r.n >= RING.length) { const t = r.t, was = this.s.ring || 999, m = MEDAL.findIndex(v => t <= v), pay = [3000, 1800, 900, 300][m < 0 ? 3 : m]; this.run = null; g.ui.task(''); if (t < was) this.s.ring = t; g.trophy.max('skyring', 3 - (m < 0 ? 3 : m)); g.money(pay); if (m >= 0 && g.save.hero?.on && !(this.s.rm <= m)) { this.s.rm = m; g.hydro.award(6, 3 - m); } sfx('win'); g.ui.banner(`${['金メダル', '銀メダル', '銅メダル', 'ゴール'][m < 0 ? 3 : m]} ${t.toFixed(1)}秒`, `¥${pay}${t < was ? ' ・ 新記録' : ''}`); g.store(); return; } }
    g.ui.task('輪をくぐって、海をひとまわり', `${r.n}/${RING.length} ・ ${r.t.toFixed(1)}秒`); }
  /* ---------- 毎こま ---------- */
  step(dt) {
    const g = this.g, p = g.player; open.on = !!(g.save.side?.h6 || this.force); if (!open.on || g.state === 'title') return; { const [x, y, z] = this.last || [p.x, p.y, p.z]; if (H(p.x - x, p.z - z) > 24 || Math.abs(p.y - y) > 24) this.air = 0; this.last = [p.x, p.y, p.z]; } if (this.run) this.lap(dt);
    if (this.lift) { const T = this.lift += dt; Object.assign(p, { x: this.x, z: this.z, vx: 0, vz: 0, vy: 9 + T * 13, climb: null, swim: false }); p.h += dt * 2.4; if (R() < dt * 60) g.hydro.fx.spray(p.x, p.y, p.z, { n: 2, s: 2.4, up: 3, w: .8, r: .08 }); if (T > 2.3) { this.lift = -1; this.io.through(() => this.land(1)); } if (this.lift < 0) this.lift = 0; return; }
    if (g.air || p.car || g.inside || g.cine.on) { this.air = 0; return; } const f = skyH(p.x, p.z, p.y);
    if (f !== null && p.y - f < 1.2) { this.air = 1; if (H(p.x - SKY.x, p.z - SKY.z) < SKY.r - 6 && H(p.x - SKY.x, p.z - SKY.z) > SKY.hole + 5) this.safe = [p.x, p.z, p.y]; if (!this.s.top && p.y > SKY.y + TOWER.top) { this.s.top = 1; g.trophy.set('sky', 'top'); g.ui.banner('星見の台', 'しずく +3 ・ 天ノ海の、いちばん高いところ'); sfx('win'); if (g.save.hero?.on) g.hydro.award(10, 3); g.store(); } }
    else if (this.air && p.y < SKY.y - 7) { this.quit(); const back = g.story.cur && this.safe && !this.free; if (back) { if (p.y < SKY.y - 34) { const [x, z, y] = this.safe; this.air = 0; this.io.through(() => { Object.assign(p, { x, z, y: (y ?? SKY.y) + 1.5, vx: 0, vz: 0, vy: 0, v: 0 }); g.hydro.fx.spray(x, SKY.y + .5, z, { n: 40, s: 4, up: 6 }); }); g.ui.toast('しずくたちが、受けとめてくれた'); } }
      else { if (this.air === 1) { this.air = 2; g.trophy.set('sky', 'dive'); g.wing.on || this.free ? 0 : g.ui.toast(g.wing.own && g.hydro.on ? '「跳ぶ」を長押しで、水の翼' : g.hydro.on ? '「跳ぶ」を押しつづけると、ゆっくり降りられる' : '落ちる──! 「変身」すれば、水柱で飛べる'); } if (p.y < g.tide + 1.4 || p.swim) { this.air = 0; if (H(p.x - PIER.x, p.z - 396) > 30 && p.z > 330) { sfx('splash'); this.io.through(() => this.shore('波が、桟橋まで運んでくれた')); } } } } }
  get pins() { if (!open.on || this.g.story.cur) return []; const L = [{ x: UP[0], z: UP[1], c: '#6fe0ff', r: 2, start: 1, l: '昇' }]; if (this.g.player.y > 100) L.push({ x: DOWN[0], z: DOWN[1], y: SKY.y + 3, c: '#6fe0ff', r: 1.8, start: 1, l: '降' }, { x: GO[0], z: GO[1], y: SKY.y + 3, c: '#4fd6c8', r: 1.8, start: 1, l: '輪' }); return L; }
  people() { const p = this.g.player; return open.on && p.y > 60 && !this.hush ? this.all.filter(q => H(q.x - p.x, q.z - p.z) < 130) : []; }
  draw(dt) { const g = this.g, A = g.hydro.fx, t = g.time; if (!open.on) return; for (const q of this.all) { q.ph2 += dt; if (H(q.x - g.player.x, q.z - g.player.z) > 4) q.h += S(q.h0 - q.h) * dt; }
    const c = g.cam.position; if (H(c.x - UP[0], c.z - UP[1]) < 260 && !g.inside) { A.put('col', UP[0], -4, UP[1], 1.9, 90, 1.9, '#5fd4f6', { a: .75, u: 1.4, w: -2.6, h: t }); A.put('col', UP[0], -4, UP[1], 1.1, 90, 1.1, '#e4fcff', { a: .7, u: 2, w: -3.6, h: -t, o: 2 }); A.put('ring', UP[0], .1, UP[1], 3, 1, 3, '#dffaff', { a: .8, u: .3 }); }
    if (c.y > 110 && this.bear && !this.hush) A.put('kuma', this.bear[0], skyH(this.bear[0], this.bear[1], SKY.y + 9) || SKY.y, this.bear[1], .62, .62, .62, '#b67a3e', { h: 2.7 });
    if (c.y > 110) { A.put('swirl', DOWN[0], SKY.y - .1, DOWN[1], 2.4, 1.6, 2.4, '#5fd4f6', { a: .8, u: 1.6, w: -2.4, h: t * 3 }); const r = this.run; if (r) for (let i = r.n; i < Math.min(RING.length, r.n + 4); i++) { const q = RING[i], n = RING[i + 1] || RING[i - 1], h = Math.atan2(n[0] - q[0], n[2] - q[2]), on = i === r.n; A.put('ring', q[0], q[1], q[2], on ? 3.4 + S(t * 6) * .12 : 2.9, 1, on ? 3.4 + S(t * 6) * .12 : 2.9, on ? '#ffd23f' : '#8fe9ff', { h, p: Math.PI / 2, a: on ? 1.6 : .7, u: .74, o: i }); } else A.put('ring', GO[0], SKY.y + 2.6, GO[1], 1.7, 1, 1.7, '#4fd6c8', { h: 1.1, p: Math.PI / 2, a: 1.2, u: .72 }); } }
}
