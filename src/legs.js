// 足で鍛える: 歩いた距離で 脚力・持久力・体力 が上がる。全力疾走、歩きながらの回復、道ばたの出来事、距離の節目のごほうび
import { SAND, SNOW, clamp, heightAt } from './world.js';
import { inRegion } from './inaka.js';
import { inSky } from './amano.js';
import { sfx } from './audio.js';
const R = Math.random, pick = a => a[R() * a.length | 0], KEYS = ['leg', 'sta', 'vit'];
export const TOP = 10, FULL = 42195;
// g: 何をすると、どれだけ伸びるか [歩く, 走る, 全力, 泳ぐ]
export const LEG = {
  leg: { n: '脚力', i: '脚', g: [1, 1, 1, .3], how: '歩く、走る', does: '歩くのも走るのも速くなる', now: v => `歩く 時速${kmh(4.8 * (1 + v * .04))}km ・ 走る 時速${kmh(8 * (1 + v * .03))}km` },
  sta: { n: '持久力', i: '息', g: [.4, 1, 1.5, 1.6], how: '走る、泳ぐ', does: '全力疾走が長くつづき、もぐれる時間ものびる', now: v => `全力疾走 ${breath(v).toFixed(1)}秒` },
  vit: { n: '体の強さ', i: '体', g: [1.5, .7, .9, 1.3], how: '歩く、泳ぐ', does: '体力の上限がふえる', now: v => `体力の上限 ${100 + v * 10}` } };
const kmh = v => (v * 3.6 * .8).toFixed(0);
export const toNext = lv => 300 + lv * 250, breath = lv => 5 + lv * 1.5;
export const legs = s => s.legs ||= { m: 0, w: 0, leg: 0, sta: 0, vit: 0, xp: { leg: 0, sta: 0, vit: 0 }, day: 0, dm: 0, got: 0 };
export const lifeMax = s => 100 + (s.legs?.vit || 0) * 10;
// 歩いた合計の節目。[m, 見出し, 文, 受け取るもの]
export const GOALS = [[1000, '1km 歩いた', '足が、街を覚えはじめた', { yen: 300 }], [3000, '3km 歩いた', '靴屋のおまけ「ランニングシューズ」', { wear: 'shoe:runs' }], [5000, '5km 歩いた', '食堂の出前より、遠くまで来た', { yen: 1500 }], [10000, '10km 歩いた', '肩書き「健脚」', { yen: 3000 }], [21097, 'ハーフマラソンの距離', '肩書き「街道の走り手」', { yen: 6000 }], [FULL, 'フルマラソンの距離', '「韋駄天のくつ」を受け取った。全力疾走が倍つづく', { key: 'idaten' }], [100000, '100km 歩いた', '肩書き「歩く伝説」', { yen: 30000 }]];
export const title = m => m >= 1e5 ? '歩く伝説' : m >= FULL ? '韋駄天' : m >= 21097 ? '街道の走り手' : m >= 10000 ? '健脚' : m >= 1000 ? '散歩好き' : 'かけだしの足';
// 道ばたの出来事。[文, お金, 体力, 足が軽い秒, 伸びる分(m)]
const WAY = {
  city: [['自動販売機の下に、¥50 光っていた', 50], ['常連さんに会った。「いつもの、頼むよ」 お駄賃 ¥120', 120], ['八百屋のおばあさんに、みかんをもらった', 0, 25], ['落とし物の財布を、交番へ届けた。お礼 ¥250', 250], ['追い風が吹いた。足が軽い', 0, 0, 25], ['猫が、しばらく ついてきた', 0, 10, 15], ['階段をひとつ飛ばしで上がった。いい運動だ', 0, 0, 0, 60], ['下校中の子どもたちと、電柱まで競走した', 0, 0, 0, 80], ['パン屋の前で、焼きたての匂い。元気が出た', 0, 20]],
  inaka: [['畑のおじさんに、きゅうりをもらった', 0, 25], ['直売所の荷物を運んだ。お礼 ¥200', 200], ['わき水を飲んだ。冷たくて、うまい', 0, 30], ['あぜ道を走るカエルに、つい つられた', 0, 0, 20, 40], ['坂道は、よく鍛えられる', 0, 0, 0, 90], ['トンボが肩にとまって、少しだけ いっしょに歩いた', 0, 15]],
  sand: [['砂の中に、古い銅貨を見つけた ¥200', 200], ['隊商に、水をひと口 分けてもらった', 0, 30], ['砂に足をとられる。そのぶん、強くなる', 0, 0, 0, 120], ['岩かげで ひと休み。風がすずしい', 0, 20, 15]],
  snow: [['雪の下に、だれかのゴーグル。届けてお礼 ¥250', 250], ['茶屋で、しょうが湯をもらった', 0, 30], ['新雪は、足が重い。いい鍛錬だ', 0, 0, 0, 120], ['雪うさぎが、先を走っていく', 0, 0, 25]],
  isle: [['滑走路のわきで、整備士さんに缶コーヒーをもらった', 0, 20, 15], ['海岸で、きれいなガラス玉をひろった ¥150', 150], ['島の風は、いつも追い風', 0, 0, 25]],
  sky: [['雲のはしっこを ひと口。あまい', 0, 30], ['「歩いて ここまで来たの?」と、空の子に おどろかれた', 0, 0, 30], ['風の郵便屋が、落とした切手をくれた ¥150', 150], ['足もとが ふわふわして、よい鍛錬になる', 0, 0, 0, 110]],
  ehon: [['草むらの宝箱 (小) から ¥100', 100], ['道ばたの薬草をかじった。にがい', 0, 30], ['旅の商人と、世間話をした', 0, 0, 15, 60], ['「歩くだけで強くなるのは、王道です」と、立て札にあった', 0, 0, 0, 100]] };
export class Legs {
  constructor(g, io) { this.g = g; this.io = io; this.st = breath(0); this.tired = 0; this.rush = 0; this.seen = 0; this.next = 260; this.say = []; }
  get L() { return legs(this.g.save); }
  get max() { return breath(this.L.sta); }
  // べつの数え方 (save.walk) で歩いた分と、弁当などで足された分を受けとる。設定の画面の一行も、ここで直す
  take() {
    const s = this.g.save, L = this.L, w = s.walk || 0, d = w - (L.wk || 0); if (d > 0) { const old = !L.wk && d > 300; L.wk = w; if (old) { L.m += d; L.w += d; } this.mute = old; this.add({ leg: d, sta: d * .8, vit: d }); this.mute = 0; if (old) this.say.push(`これまで歩いた ${(d / 1000).toFixed(1)}km を引きついだ`); }
    const t = `足腰 ── 脚力 Lv${L.leg} ・ 持久力 Lv${L.sta} ・ 体の強さ Lv${L.vit} (${(Math.floor(L.m / 100) / 10).toFixed(1)}km)`; if (t !== this.row) { this.row = t; const b = document.getElementById('train'); if (b) b.textContent = t; } }
  // いまの足の速さ。run のときは、息がつづく間だけ全力で走る
  pace(run) { const L = this.L; return run ? (1 + L.leg * .03) * (this.rush ? 1.22 : 1) : 1 + L.leg * .04; }
  // 強くなったぶん、受ける傷は浅くなる (体力の上限がふえたのと同じ)
  get soft() { return 100 / lifeMax(this.g.save); }
  // 歩く計算の前に: 全力で走るかどうか
  pre(dt, u, free) {
    const p = this.g.player, m = Math.hypot(u.x, u.y), L = this.L, on = free && u.run && m > .9 && !this.tired && this.st > 0; this.rush = on ? 1 : 0; const shoe = this.g.mirror?.o?.shoe === 'idaten' ? .5 : 1;
    if (on && p.v > 5) { this.st -= dt * shoe; this.seen = 2.2; if (this.st <= 0) { this.st = 0; this.tired = 1; } if (R() < dt * 9) this.io.puff(p.x - Math.sin(p.h) * .3, p.y + .1, p.z - Math.cos(p.h) * .3, { s: .8, up: .8, r: .13, grow: .5, life: .45, c: '#e9e2d2' }); }
    else if (!on) { this.st = Math.min(this.max, this.st + dt * (m < .1 ? 1.9 : u.run ? .35 : 1)); if (this.tired && this.st > this.max * .4) this.tired = 0; if (this.st < this.max - .05) this.seen = 1.2; } this.seen -= dt; }
  // 歩いたあとに: 進んだ距離だけ伸びる。d は本当に進んだ長さ
  step(dt, d, run, swim) {
    const g = this.g, p = g.player; if (!(d > 0) || d > dt * 22) return; const L = this.L, s = g.save, z = this.where(), hill = swim ? 1 : z === 'sand' || z === 'snow' ? 1.5 : 1 + clamp(Math.abs(heightAt(p.x + Math.sin(p.h), p.z + Math.cos(p.h), p.y + .8) - p.y), 0, .6), k = swim ? 3 : run ? this.rush ? 2 : 1 : 0;
    L.m += d; if (k === 0) L.w += d; this.add(Object.fromEntries(KEYS.map(q => [q, d * hill * LEG[q].g[k]])));
    // 歩くと、じわじわ元気になる
    if (p.regen > 0 && p.hp < 100) p.hp = Math.min(100, p.hp + dt * (k === 0 ? 2.2 : .9) * (1 + L.vit * .06));
    const day = (s.days || 0) + 1; if (L.day !== day) { L.day = day; L.dm = 0; } const a = L.dm; L.dm += d; if (a < 1000 && L.dm >= 1000) { g.money(200); this.say.push('きょうの1kmを歩ききった +¥200'); }
    const q = GOALS[L.got]; this.gw = (this.gw || 0) - dt; if (q && L.m >= q[0] && this.gw <= 0) { this.gw = 5; L.got++; const o = q[3]; if (o.yen) g.money(o.yen); if (o.wear && !(s.closet ||= []).includes(o.wear)) s.closet.push(o.wear); if (o.key) (s.wear2 ||= {})[o.key] = 1; g.ui.banner(q[1], `${q[2]}${o.yen ? ` +¥${o.yen.toLocaleString('ja-JP')}` : ''}`); sfx('win'); g.store(); }
    if ((this.next -= d) < 0) { this.next = 380 + R() * 260; if (this.calm) this.event(z); }
    if (this.say.length && this.calm && !this.g.story.lines.length) { g.ui.toast(this.say.shift()); } }
  get calm() { const g = this.g; return !g.level && !g.story.cur && !g.inside && !(g.fight.hot > 0) && g.state === 'play'; }
  where() { const { x, y, z } = this.g.player; return inSky(x, z, y) ? 'sky' : x > 2000 ? 'ehon' : z < SAND.z1 ? 'sand' : inRegion(x, z) ? 'inaka' : x < SNOW.x1 ? 'snow' : x > 430 ? 'isle' : 'city'; }
  event(z) { const g = this.g, L = WAY[z] || WAY.city; let e = pick(L); if (e === this.last) e = pick(L); this.last = e; const [t, yen, hp, light, m] = e, p = g.player; if (yen) g.money(yen); if (hp) p.hp = Math.min(100, p.hp + hp); if (light) p.boost = Math.max(p.boost || 0, light); if (m) this.add({ leg: m, sta: m, vit: m }); g.ui.toast(t); sfx(yen ? 'clink' : 'ui'); return e; }
  add(o) {
    const L = this.L; for (const k in o) { if (L[k] >= TOP) continue; L.xp[k] += o[k]; while (L[k] < TOP && L.xp[k] >= toNext(L[k])) { L.xp[k] -= toNext(L[k]); L[k]++; if (!this.mute) { this.g.ui.toast(`${LEG[k].n} Lv${L[k]}! ${LEG[k].now(L[k])}`); sfx('win'); } this.g.store(); } } }
}
