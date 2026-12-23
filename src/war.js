// 砂漠の戦い: 拠点の旗を取り返す紛争制圧、狙撃手カゲロウ、鉄砂砦の攻略、町の自警隊
import * as T from '../vendor/three.module.min.js';
import { Builder, heightAt, addSolid, dropSolid, clamp, lerp } from './world.js';
import { LOOKS } from './actors.js';
import { LOOK, CAST } from './scenes.js';
import { STAGES, waves, drums, thug, still, scorp } from './hits.js';
import { BATTLES } from './battles.js';
import { ALLY } from './ally.js';
import { VIL, MOVES } from './villains.js';
import { POSTS, GUNAT, KEEP } from './dune.js';
import { sfx } from './audio.js';
const S = Math.sin, K = Math.cos, R0 = 13, smg = { gun: 'smg' }, sub = (name, o) => ({ kind: 'boss', name, gun: 'smg', hpMax: 260, burst: 7, dmg: 6, slow: 1, ...o });
/* ---------- 味方の兵士 ---------- */
const T1 = ['旗まで、あと少しだ!', '右はまかせろ!', '水を、取り返すんだ!'];
Object.assign(ALLY, { sol1: { d: 9, sp: 4.8, gap: 1.05, gun: 1, hp: 70, talk: T1, fell: [] }, sol2: { d: 9, sp: 4.6, gap: 1.2, gun: 1, hp: 80, talk: T1, fell: [] }, natsume: { d: 13, sp: 5.6, gap: .8, gun: 1, hp: 120, talk: ['次、左コーナーの先! …じゃなくて、敵!', '助手席より、いそがしい!', 'ナギ、前! 前だけ見てて!'], fell: [] } });
/* ---------- 制圧する三つの拠点 ---------- */ // 旗のまわりの円に立つと、旗が動く
const W = [
  { a: '村の広場に、赤い旗が立っている', L: [
    [[270, -1958], [292, -1966, smg], [300, -1948], [276, -1936], [302, -1930]],
    [[258, -1972], [262, -1984, smg], [310, -1916], [322, -1968], [250, -1950]],
    [[256, -1930], [312, -1958, smg], [290, -1990], [276, -1986, sub('村の占領隊長')]]], car: [[230, -1968, 1.4]] },
  { a: '通信所のアンテナが、敵の耳になっている', L: [
    [[30, -2172], [48, -2186, smg], [58, -2164], [36, -2196], [52, -2200]],
    [[20, -2160], [72, -2182, smg], [66, -2206], [22, -2198, smg], [44, -2208]],
    [[14, -2180, smg], [74, -2170], [58, -2212, sub('通信隊長')], [28, -2212]]], car: [[86, -2160, -1.6]] },
  { a: '井戸を取り返せば、三つの村に水が戻る', L: [
    [[-306, -2160], [-292, -2166, smg], [-312, -2176], [-296, -2184]],
    [[-314, -2188, smg], [-288, -2188], [-300, -2150], [-310, -2152, smg], [-290, -2154]],
    [[-300, -2138, smg], [-308, -2140], [-296, -2190, sub('井戸の番人')], [-286, -2176]]], car: [[-296, -2112, 3.1], [-318, -2116, 3.1]] }];
const LAY = [[[262, -1944], [286, -1970], [306, -1950], [280, -1926]], [[34, -2164], [56, -2176], [30, -2188], [60, -2194]], [[-312, -2168], [-288, -2172], [-300, -2186], [-306, -2152]]];
const near = (L, p) => [...L].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
const men = (g, L, dress = scorp) => { for (const [x, z, o] of L) { const q = thug(g, x, z, o); q.y = heightAt(x, z, 40); q.look = { ...q.look, ...dress(q) }; } g.fight.rouse(); };
const pals = (g, n = 2, who = ['natsume', 'sol1', 'sol2']) => { const p = g.player; g.allies.clear(); for (let i = 0; i < n; i++) g.allies.add(who[i], p.x - S(p.h + i - 1) * 3, p.z - K(p.h + i - 1) * 3); };
STAGES.post = {
  start(g, G, s) { const i = s.i = s.S.post < 0 ? Math.random() * 3 | 0 : s.S.post; g.quiet = true; s.P = POSTS[i]; s.W = W[i]; s.w = -1; s.n = -1; s.cap = 0; s.on = 0; g.dune.flags[i] = { k: 1, red: 1 }; g.war.ring = { x: s.P.x, z: s.P.z, c: '#ff5a2a' }; },
  tick(g, G, s, dt) {
    const p = g.player, P = s.P, F = g.fight.foes(), V = g.tanks.foes, D = Math.hypot(p.x - P.x, p.z - P.z), f = g.dune.flags[s.i]; if (!s.on) { if (D < 105) { s.on = 1; g.leave(true); p.v = 0; pals(g, s.S.pals ?? 3); drums(G, LAY[s.i], 40); g.ui.banner(P.name, s.W.a); this.next(g, s); } return [`${P.name}へ向かう`, `あと ${Math.round(D)}m`, [P.x, P.z]]; }
    if (D > 165) return '戦場から離れた'; const inn = D < R0 && !p.car, foe = F.filter(q => Math.hypot(q.x - P.x, q.z - P.z) < R0 + 1).length; let st = ''; if (s.cap < 100) { if (inn && !foe) { s.cap = Math.min(100, s.cap + dt * 5.2); st = '旗を動かしている'; if ((s.tk = (s.tk || 0) - dt) < 0) { s.tk = .5; sfx('beep', .3); } } else if (foe && !inn) s.cap = Math.max(0, s.cap - dt * 2.4); else if (foe && inn) st = '円の中に敵がいる!'; f.red = s.cap < 50 ? 1 : 0; f.k = Math.abs(s.cap - 50) / 50; if (s.cap >= 100) { sfx('win'); g.ui.banner('旗が上がった!', `${P.name}を取り返した`); p.hp = Math.min(100, p.hp + 40); } }
    g.war.ring.c = s.cap >= 100 ? '#3fd0ff' : foe && inn ? '#ffd23f' : inn ? '#3fd0ff' : '#ff5a2a'; if (s.n < s.W.L.length - 1 && (F.length < 2 && s.cap > [0, 12, 45][s.n + 1] || s.cap > [0, 34, 70][s.n + 1])) this.next(g, s); if (s.cap >= 100 && s.n >= s.W.L.length - 1 && !F.length && !V.length) return true;
    const q = near([...F, ...V], p); return s.cap >= 100 ? ['残った敵を片づける', `あと ${F.length + V.length}`, q && Math.hypot(q.x - p.x, q.z - p.z) > 20 ? [q.x, q.z] : null] : [st || (inn ? '旗を守る' : '旗の円に入る'), `旗 ${Math.round(s.cap)}% ・ 敵 ${F.length}${V.length ? `+車${V.length}` : ''}`, inn ? null : [P.x, P.z]]; },
  next(g, s) { s.n++; s.w = s.n; if (s.n) { g.player.hp = Math.min(100, g.player.hp + 35); g.ui.banner(['', '反撃が来た!', '敵の本隊だ!'][s.n], '円を守りながら戦う'); sfx('alert'); } men(g, s.W.L[s.n]); if (s.n === 2) for (const [x, z, h] of s.W.car) g.tanks.foe('truck', x, z, h, { col: '#9a4a2c', name: '灼け蠍の武装車', dmg: 5 }); },
  end(g, G, s) { G.barrels.length = 0; g.war.ring = null; g.allies.clear(); g.tanks.clear(); if (s.cap >= 100) { g.dune.flags[s.i] = { k: 1, red: 0 }; (g.save.posts ||= {})[s.i] = 1; } else g.war.flags(); } };
/* ---------- 月ノ井の攻防 ---------- */
STAGES.oasis = waves([
  { t: '井戸の広場を守れ', L: [[-84, -1664], [-70, -1652], [-100, -1668], [-62, -1668]] }, { t: '屋根づたいに来るぞ!', L: [[-112, -1650, smg], [-58, -1640], [-74, -1676, smg], [-96, -1682], [-110, -1672]] }, { t: '蠍の突撃隊だ', L: [[-84, -1690, sub('突撃隊長')], [-66, -1684, smg], [-102, -1692], [-56, -1662, smg], [-116, -1662]] }],
  -90, -1650, 95, '町の人を守ろう', scorp, (g, G) => { pals(g, 3); drums(G, [[-78, -1656], [-98, -1660], [-68, -1674], [-90, -1676]], 40); g.fight.calm = 0; });
STAGES.oasis.end = (e => (g, G) => { e(g, G); g.allies.clear(); })(STAGES.oasis.end);
/* ---------- 狙撃手カゲロウ ---------- */
const NEST = [[217.5, -2302], [242.5, -2302], [131, -2303], [329, -2303], [180, -2302.5], [282, -2302.5]], CRATE = [[214, -2240], [231, -2232], [248, -2242], [200, -2254], [263, -2255], [230, -2256]];
STAGES.mirage = { fade: 1,
  start(g, G, s) { still(g); g.leave(true); g.setHour(17.4); const p = g.player; s.hp = 4; s.ph = 'go'; s.tm = 2; s.at = 0; s.shots = 0; g.war.crates(CRATE); Object.assign(p, { x: 231, z: -2229.4, vx: 0, vz: 0, v: 0, h: Math.PI }); p.y = heightAt(p.x, p.z, 60); g.camYaw = Math.PI; g.camPitch = -.12; s.aim = { x: p.x, y: p.y + 1, z: p.z }; s.L = [0, 1, 2].map(i => { const q = { look: { ...LOOK.kage }, pose: 'gun', gk: 'rifle', v: 0, ph: 0, scale: 1, i: 0, off: i > 0, out: i > 0, on: (h, G2) => this.shot(g, G, s, q) }; G.extras.push(q); return q; }); this.move(g, s); },
  put(q, i) { const [x, z] = NEST[i]; q.i = i; q.x = x; q.z = z; q.y = heightAt(x, z, 90); },
  smoke(g, q) { for (let i = 0; i < 10; i++) g.war.io.puff(q.x, q.y + 1, q.z, { s: 2, up: 1.4, r: .3, grow: 1, life: .8, c: '#ffd9a0' }); },
  move(g, s) { const I = NEST.map((_, i) => i).filter(i => i !== s.L[0].i).sort(() => Math.random() - .5), n = s.hp <= 2 ? 3 : 1; s.L.forEach((q, i) => { if (!q.off) this.smoke(g, q); q.off = q.out = i >= n; if (i < n) { this.put(q, I[i]); this.smoke(g, q); } }); s.ph = 'go'; s.tm = 1.3; sfx('whoosh', .6); },
  shot(g, G, s, q) { if (q.off || s.ph === 'dead') return; if (q !== s.L[0]) { q.off = q.out = 1; this.smoke(g, q); g.ui.toast('かげろうの幻だ! 赤い光を放つのが本物'); return; } s.hp--; G.ping(true, s.hp <= 0); g.war.io.star(q.x, q.y + 1.5, q.z, 1); if (s.hp <= 0) { s.ph = 'dead'; s.tm = 1.6; q.pose = 'stagger'; g.fight.slow = .3; } else { g.ui.toast(`命中! あと${s.hp}発`); this.move(g, s); } },
  tick(g, G, s, dt) { const p = g.player, q = s.L[0], P = { x: p.x, y: p.y + 1.1, z: p.z }; if (!q) return null; if (Math.hypot(p.x - 231, p.z + 2240) > 62) return '持ち場から離れた'; s.tm -= dt; for (const a of s.L) if (!a.off) a.h = Math.atan2(p.x - a.x, p.z - a.z); if (s.ph === 'dead') return s.tm <= 0 ? true : ['カゲロウを退けた', ''];
    const o = new T.Vector3(q.x, q.y + 1.5, q.z), k = 1 - Math.exp(-(s.tm > .45 ? 3 : 1.1) * dt); if (s.ph === 'aim') { s.aim.x = lerp(s.aim.x, P.x, k); s.aim.y = lerp(s.aim.y, P.y, k); s.aim.z = lerp(s.aim.z, P.z, k); const d = new T.Vector3(s.aim.x - o.x, s.aim.y - o.y, s.aim.z - o.z), l = d.length(); d.divideScalar(l); const w = G.wall(o, d, l + 2)[0], e = Math.min(w, l + 2); G.seg(o, { x: o.x + d.x * e, y: o.y + d.y * e, z: o.z + d.z * e }, s.tm < .45 ? '#ffd23f' : '#ff3b2a', .001, .02 + .05 * clamp(1 - s.tm / 2, 0, 1)); if ((s.bp = (s.bp || 0) - dt) < 0) { s.bp = Math.max(.1, s.tm * .22); sfx('beep', .4); } if (s.tm <= 0) { sfx('shot', 2); G.seg(o, { x: o.x + d.x * e, y: o.y + d.y * e, z: o.z + d.z * e }, '#ffb06a', .14, .07); if (w >= l - .7 && Math.hypot(P.x - s.aim.x, P.z - s.aim.z) < 1.1) { g.hurt(34); g.war.io.jolt(.5); } s.ph = 'rest'; s.tm = 1.9; } }
    else if (s.tm <= 0) { if (s.ph === 'rest' && ++s.shots % 2 === 0) this.move(g, s); else { s.ph = 'aim'; s.tm = s.hp <= 2 ? 1.7 : 2.2; s.aim = { x: P.x + 6, y: P.y, z: P.z }; } }
    return [s.ph === 'rest' ? 'いまだ、撃て!' : s.ph === 'aim' ? '赤い光が来たら、木箱に隠れるか走る' : 'カゲロウをさがす', `カゲロウ ${'●'.repeat(s.hp)}${'○'.repeat(4 - s.hp)} ・ 砦の上`, s.ph === 'rest' && s.hp > 2 ? [q.x, q.z] : null]; },
  end(g) { g.war.crates(null); } };
/* ---------- 鉄砂砦 ---------- */
const KW = [
  { t: '門を守る蠍を倒せ', L: [[222, -2288], [239, -2290], [230, -2300, smg], [206, -2322], [254, -2324]] }, { t: '中庭の土のうを越えろ', L: [[196, -2330], [264, -2330, smg], [203, -2352, smg], [257, -2356], [230, -2342], [240, -2360]] },
  { t: '兵舎から増援だ!', L: [[186, -2378], [274, -2380, smg], [211, -2382, smg], [249, -2384], [180, -2366], [282, -2366, smg]] }, { t: '渇き砲の守備隊', L: [[212, -2408, smg], [248, -2408, smg], [216, -2436], [246, -2436, smg], [230, -2430, sub('砲兵長カラカラ', { hpMax: 330 })]] }];
STAGES.keep = {
  start(g, G, s) { still(g, 260); g.leave(true); g.setHour(18); g.player.hp = 100; s.w = -1; s.gap = .6; s.left = 260; pals(g, 3); drums(G, [[212, -2330], [250, -2334], [192, -2360], [268, -2362], [222, -2372], [240, -2374], [206, -2420], [254, -2418]], 60); g.dune.broken = 0; },
  tick(g, G, s, dt) { const p = g.player, F = g.fight.foes(); if (Math.hypot(p.x - 230, p.z + 2350) > 170) return '戦場から離れた'; s.left -= dt; g.dune.charge = clamp(1 - s.left / 260, 0, 1); if (s.left <= 0) return '渇き砲が撃たれた'; if (!F.length) { if ((s.gap -= dt) <= 0) { s.gap = 1.4; if (++s.w >= KW.length) return true; p.hp = Math.min(100, p.hp + (s.w ? 45 : 0)); if (s.w) { g.ui.banner(KW[s.w].t, `第${s.w + 1}陣`); sfx('alert'); } men(g, KW[s.w].L); } return [KW[Math.max(0, s.w)].t, '']; } const q = near(F, p); return [KW[s.w].t, `残り ${F.length}人 ・ 渇き砲の充填 ${Math.round(g.dune.charge * 100)}%`, Math.hypot(q.x - p.x, q.z - p.z) > 22 ? [q.x, q.z] : null]; },
  end(g, G) { G.barrels.length = 0; g.allies.clear(); } };
/* ---------- 塩の平原の戦車戦 ---------- */
BATTLES.salt = {
  start(g, A, s) { g.setHour(16.4); s.c = A.put(-424, -2300, -2); s.w = -1; s.gap = 1.4; A.area = [-690, -2440, -396, -2272]; s.pal = A.foe('tank', -430, -2326, -1.8, { ally: 1, col: '#d9b06a', name: '月ノ井の戦車', hp: 280 }); },
  tick(g, A, s, dt) { const p = g.player, F = A.foes; if (s.pal?.dead) s.pal = null; if (!F.length) { if ((s.gap -= dt) > 0) return ['塩の平原に、砂けむりが立つ…', '']; s.gap = 3; if (++s.w > 2) return true; s.c.hp = Math.min(100, s.c.hp + 60); g.ui.banner(['武装車の群れ', '戦車隊', '陸上戦艦「オオバサミ」'][s.w], `第${s.w + 1}波`); sfx('alert'); const Q = (t, L, o) => { for (const [x, z] of L) A.foe(t, x, z, 1.4, { col: '#9a4a2c', name: t === 'tank' ? '灼け蠍の戦車' : '灼け蠍の武装車', ...o }); };
    if (s.w === 0) Q('truck', [[-600, -2300], [-620, -2350], [-590, -2400], [-640, -2380]]); if (s.w === 1) { Q('tank', [[-610, -2310], [-630, -2400]], { dmg: 10, gap: 5 }); Q('truck', [[-560, -2425], [-650, -2350]]); } if (s.w === 2) { Q('tank', [[-630, -2350]], { hp: 420, col: '#6a1f16', name: 'オオバサミ', title: '灼け蠍の陸上戦艦', vip: 1, mus: 'last', dmg: 13, gap: 3.4, keepD: 50, boss: 1 }); Q('truck', [[-580, -2300], [-590, -2410]]); } return null; }
    const q = near(F, p); return [['武装車を止める', '戦車隊を止める', '「オオバサミ」を止める'][s.w], `残り ${F.length}台 ・ 車体 ${Math.max(0, Math.round(s.c.hp))}%`, q && Math.hypot(q.x - p.x, q.z - p.z) > 70 ? [q.x, q.z] : null]; } };
/* ---------- 首領シャクドウ ---------- */
VIL.shaku = { name: 'シャクドウ', title: '灼け蠍 首領', hp: 640, scale: 1.16, leash: 26, sp: 3.9, keep: 3.4, gap: .85, m: ['tail', 'dive', 'rush', 'knives'], m2: ['dive3', 'ring', 'tail'], mus: 'last', half: ['シャクドウ', '砂は…! 渇いた者だけの、味方だ!'], fire: 1 };
Object.assign(MOVES, {
  // 蠍の尾: まわりを低くはらう鎖。跳んでかわす
  tail(V, q, m, dt) { const p = V.g.player; q.v = 0; if (!m.on) { m.on = 1; m.n = 0; V.ring(q.x, q.z, 5, .8, { col: '#ff8a2a' }); sfx('whoosh', .6); } const T0 = .8 + m.n * .75; q.pose = m.t < T0 ? 'iai' : 'slash'; q.at = clamp((m.t - T0) / .25, 0, 1); if (m.t > T0) q.h += 18 * dt; if (m.t > T0 && m.hit !== m.n + 1) { m.hit = m.n + 1; sfx('blade'); V.ring(q.x, q.z, 5, .25, { wave: 1, col: '#ffcf8a' }); if (Math.hypot(p.x - q.x, p.z - q.z) < 5.1) V.strike({ x: q.x, z: q.z }, 18); if (q.half && !m.n) { m.n = 1; V.ring(q.x, q.z, 5, .72, { col: '#ff8a2a' }); } } m.rest = 1.35; return m.t > T0 + .35 && m.hit === m.n + 1; },
  // 砂もぐり: 姿を消し、足もとから突き上げる
  dive(V, q, m, dt) { return dig(V, q, m, dt, 2); }, dive3(V, q, m, dt) { return dig(V, q, m, dt, 4); } });
function dig(V, q, m, dt, n) { const p = V.g.player; q.v = 0; if (!m.on) { m.on = 1; m.n = 0; m.nx = .6; V.smoke(q.x, q.y, q.z, '#e0b878', 26); q.hide = q.off = 1; sfx('rumble', .6); } if (m.n < n && m.t > m.nx) { m.n++; m.nx = m.t + .95; m.last = V.ring(p.x + p.vx * .25, p.z + p.vz * .25, 2.3, .85, { col: '#ff8a2a' }); m.hit = 0; } const r = m.last; if (r && !m.hit) { for (let i = 0; i < 2; i++) V.io.puff(r.x + (Math.random() - .5) * 3, r.y + .1, r.z + (Math.random() - .5) * 3, { s: 1.5, up: 1.6, g: 3, r: .2, grow: .6, life: .5, c: '#e0b878' }); if (r.t > .83) { m.hit = 1; V.dust(r.x, r.y, r.z, 2.6); if (Math.hypot(p.x - r.x, p.z - r.z) < 2.45) V.strike({ x: r.x, z: r.z }, 20, 1, 0); if (m.n >= n) { q.x = r.x; q.z = r.z; q.y = heightAt(q.x, q.z, p.y + 1); q.hide = q.off = 0; m.end = m.t; V.smoke(q.x, q.y, q.z, '#e0b878', 26); } } } q.pose = m.end ? 'raise' : ''; m.rest = 1.7; return m.end && m.t > m.end + .4; }
/* ---------- まとめ ---------- */
export class War {
  constructor(g, scene, io) { this.g = g; this.io = io; const m = this.mark = new T.Mesh(new T.RingGeometry(R0 - .5, R0, 56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.visible = false; scene.add(m); this.scene = scene; this.quake = 0; this.flags(); }
  // 保存にあわせて旗の色を決める
  flags() { const s = this.g.save.posts || {}; POSTS.forEach((_, i) => this.g.dune.flags[i] = { k: 1, red: s[i] ? 0 : 1 }); this.g.dune.broken = this.g.save.side?.dune8 ? 1 : 0; this.g.dune.charge = this.g.dune.broken ? 0 : .25; }
  // 狙撃戦のあいだだけ置く木箱
  crates(L) { for (const s of this.box || []) dropSolid(s); this.box = []; if (this.cm) { this.scene.remove(this.cm); this.cm.geometry.dispose(); this.cm = null; } if (!L) return; const B = new Builder(); for (const [x, z] of L) { const y = heightAt(x, z, 60); B.box(x - 1.7, y - 1, z - .8, x + 1.7, y + 2.3, z + .8, '#8a6242'); for (const h of [.1, 1.1, 2.1]) B.box(x - 1.76, y + h, z - .86, x + 1.76, y + h + .16, z + .86, '#5a3f2a'); this.box.push(addSolid(x - 1.7, z - .8, x + 1.7, z + .8, y - 1, y + 2.3)); } this.cm = new T.Mesh(B.build(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); this.cm.castShadow = this.cm.receiveShadow = true; this.scene.add(this.cm); }
  // 砦が崩れる
  step(dt) { if (!(this.quake > 0)) return; const p = this.g.player; this.quake -= dt; if ((this.qt = (this.qt || 0) - dt) < 0) { this.qt = .9; sfx('blast', .5); this.io.jolt(.4); const a = Math.random() * 6.28, r = 9 + Math.random() * 14, x = p.x + S(a) * r, z = p.z + K(a) * r; this.g.villains.boom(x, heightAt(x, z, p.y + 2), z, 1.4); } }
  render() { const r = this.ring, m = this.mark; m.visible = !!r && !this.g.cine.on; if (!r) return; m.position.set(r.x, heightAt(r.x, r.z, 40) + .12, r.z); m.material.color.set(r.c); m.material.opacity = .6 + S(this.g.time * 4) * .25; }
  // 物語が終わる (やめる、しくじる) たびに、砂漠を保存どおりの姿へ戻す
  finish() { this.quake = 0; this.crates(null); this.flags(); }
  fallen() { this.g.dune.broken = 1; this.g.dune.charge = 0; for (const [a, b] of [[-14, -40], [12, -46], [0, -70], [-30, -60], [28, -58]]) this.g.villains.boom(230 + a, 20, -2340 + b, 2.4); }
}
export { GUNAT, KEEP, CAST, LOOKS };
