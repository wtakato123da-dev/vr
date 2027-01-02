// 銃の依頼の舞台。start で並べ、tick が true なら成功、文字列なら失敗、配列なら表示
import { heightAt, clamp, line as L } from './world.js';
import { LOOKS } from './actors.js';
import { loop, START } from './inaka.js';
import { sfx } from './audio.js';
import { LOOK } from './scenes.js';
import { mane } from './manes.js';
import { RX } from './ruin.js';
const at = i => loop[((START + i) % loop.length + loop.length) % loop.length], rest = p => { p.v = p.vx = p.vz = p.vy = 0; p.pose = ''; p.downT = p.down = 0; };
export const still = (g, r = 999) => { g.quiet = true; const p = g.player; for (const c of [...g.cars]) if (c.mode === 'traffic' && Math.hypot(c.x - p.x, c.z - p.z) < r) g.fleet.remove(c); };
export const thug = (g, x, z, o) => { const q = g.fight.add(o?.kind || 'goon', x, z, 0, { mode: 'brawl', gun: 'pistol', gk: 'pistol', ...o }); if (q.gun === 'smg') q.gk = 'smg'; return q; };
/* ---------- 埠頭の銃撃戦 ---------- */
const WAVES = [
  { t: '見張りを片づけろ', L: [[262, 206], [274, 197], [246, 172], [234, 207]] },
  { t: '増援が来た!', L: [[274, 207], [226, 156], [241, 155], [276, 172], [255, 188, { gun: 'smg' }]] },
  { t: '親玉のおでましだ', L: [[262, 154, { kind: 'boss', gun: 'smg', hpMax: 230, burst: 6, dmg: 6, slow: 1.05 }], [275, 156], [246, 155], [226, 178, { gun: 'smg' }]] }];
/* ---------- 黒潮丸の荷 ---------- */
const HOLD = [
  { t: '岸壁の見張りを倒せ', L: [[299, 122], [300, 170], [302, 114]] },
  { t: 'タラップを上がって甲板へ', L: [[325, 130], [332, 146], [336, 141], [331, 160, { gun: 'smg' }]] },
  { t: '船首の組員を片づけろ', L: [[326, 168], [336, 164], [331, 178, { gun: 'smg' }], [325, 184], [337, 186]] },
  { t: '若頭ゲンブのおでましだ', L: [[330, 114, { kind: 'boss', name: 'ゲンブ', title: '黒潮組 若頭', vip: 1, mus: 'battle', scale: 1.24, look: { ...LOOK.genbu, hammer: null }, gun: 'smg', hpMax: 330, burst: 8, dmg: 6, slow: .95 }], [325, 113, { gun: 'smg' }], [336, 113], [331, 122]] }];
/* ---------- 黒い潮: 組長の近衛 ---------- */
const GUARDS = [
  { t: '岸壁の近衛を退ける', L: [[299, 122], [300, 170], [303, 132, { gun: 'smg' }]] },
  { t: 'タラップを上がって甲板へ', L: [[325, 130], [332, 146], [336, 141], [331, 158, { gun: 'smg' }], [326, 150]] },
  { t: '船首への道をひらく', L: [[326, 168], [336, 166, { gun: 'smg' }], [331, 178, { gun: 'smg' }], [325, 184], [337, 186], [331, 188]] }];
/* ---------- 銀行の前 ---------- */
const ROB = [
  { t: '覆面の強盗を止めろ', L: [[88, -222], [98, -223], [104, -214], [80, -213]] },
  { t: '中から出てきたぞ', L: [[91, -227, { gun: 'smg' }], [95, -227, { gun: 'smg' }], [84, -226], [112, -211], [74, -218]] }];
const HAIDANI = [
  { t: '村へ入る赤錆団を止める', L: [[1078, -930], [1092, -936], [1086, -922]] },
  { t: '西からも来る!', L: [[950, -930, { gun: 'smg' }], [940, -924], [946, -945], [1064, -905], [1050, -900]] },
  { t: '副団長の部隊だ', L: [[1012, -890, { kind: 'boss', name: '副団長', gun: 'smg', hpMax: 260, burst: 7, dmg: 6, slow: 1 }], [1000, -888], [1026, -890], [990, -910, { gun: 'smg' }]] }];
const A = (u, z, o) => [RX + u, z, o], ALTAR = [
  { t: '宝珠をねらう灼け蠍だ!', L: [A(-11, -296), A(11, -296), A(0, -308), A(-6, -310, { gun: 'smg' })] },
  { t: '奥からもう一隊', L: [A(-16, -300), A(16, -300), A(8, -311, { gun: 'smg' }), A(-8, -311, { gun: 'smg' }), A(0, -312)] },
  { t: '遺跡荒らしの隊長だ', L: [A(0, -306, { kind: 'boss', name: '隊長サソリ手', gun: 'smg', hpMax: 260, burst: 7, dmg: 6, slow: 1 }), A(-13, -310), A(13, -310), A(5, -313, { gun: 'smg' })] }];
export const scorp = q => q.kind === 'boss' ? { top: '#5a1f1a', bot: '#3a2a22', hat: '#c9a56c', sash: '#e8a53a' } : { top: '#9a4a2c', bot: '#5a4636', hat: '#c9a56c', hair: '#c9a56c', sash: '#5a1f1a', bag: null, bun: null };
// 波ごとに相手が出る撃ち合い
export const waves = (W, cx, cz, R, hint, dress, prep) => ({
  start(g, G, s) { still(g, 160); s.i = -1; s.w = 0; s.gap = .8; prep?.(g, G, s); },
  tick(g, G, s, dt) { const F = g.fight.foes(), p = g.player; if (Math.hypot(p.x - cx, p.z - cz) > R) return '戦場から離れた'; if (!F.length) { if ((s.gap -= dt) > 0) return [W[s.i]?.t || '来るぞ…', '']; s.gap = 1.6; if (++s.i >= W.length) return true; s.w = s.i; const w = W[s.i]; if (s.i) { p.hp = Math.min(100, p.hp + 50); g.ui.banner(w.t, `第${s.i + 1}波`); sfx('alert'); } for (const [x, z, o] of w.L) { const q = thug(g, x, z, o); q.y = heightAt(x, z, 4); if (dress) q.look = { ...q.look, ...dress(q) }; } g.fight.rouse(); } const q = g.fight.foes().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return [W[Math.max(0, s.i)].t, `残り ${g.fight.foes().length}人${hint ? ` ・ ${hint}` : ''}`, q && Math.hypot(q.x - p.x, q.z - p.z) > 22 ? [q.x, q.z] : null]; },
  end(g, G) { G.barrels.length = 0; } });
export const drums = (G, L, y = 1) => { for (const [x, z] of L) G.barrels.push({ x, z, y: heightAt(x, z, y), r: .55, up: .5, hp: 20, drum: 1 }); };
/* ---------- 観覧車 ---------- */
const seat = (g, i, s) => { const c = g.park.cab(i); return { x: c.x, y: c.y - 2.62, z: c.z + s * .74, h: s > 0 ? Math.PI : 0 }; };
/* ---------- 峠の車 ---------- */
const local = (c, x, y, z) => ({ x: c.x + Math.cos(c.h) * x + Math.sin(c.h) * z, y: c.y + y, z: c.z - Math.sin(c.h) * x + Math.cos(c.h) * z });
const SUMMIT = loop.reduce((b, s) => Math.hypot(s.x - 150, s.z + 880) < Math.hypot(b.x - 150, b.z + 880) ? s : b).i;
export const BEAR = [0, 26, 52].map(i => loop[(SUMMIT + i) % loop.length]), FARM = [-206, -744];

export const STAGES = {
  range: { start(g, G, s) { g.range.start(s.S.mode, true); }, tick(g, G, s) { const r = g.range; if (r.s) return null; if (!r.last) return 'やめてしまった'; if (r.last.score >= s.S.need) return true; const n = r.last.score; r.start(s.S.mode, true); g.ui.banner('もう一度', `${n}点。あと${s.S.need - n}点`); return null; }, end(g) { g.range.stop(true); } },
  wharf: {
    start(g, G, s) { still(g, 160); s.i = -1; s.w = 0; s.gap = .5; for (const [x, z] of [[236, 172], [255.5, 158], [246, 204], [264, 188], [276, 184], [229, 204], [270, 153], [247, 187]]) G.barrels.push({ x, z, y: heightAt(x, z, 1), r: .55, up: .5, hp: 20, drum: 1 }); },
    tick(g, G, s, dt) { const F = g.fight.foes(), p = g.player; if (Math.hypot(p.x - 250, p.z - 180) > 120) return '戦場から離れた'; if (!F.length) { if ((s.gap -= dt) > 0) return [WAVES[s.i]?.t || '来るぞ…', '']; s.gap = 1.6; if (++s.i >= WAVES.length) return true; s.w = s.i; const w = WAVES[s.i]; if (s.i) { p.hp = Math.min(100, p.hp + 45); g.ui.banner(w.t, `第${s.i + 1}波`); sfx('alert'); } for (const [x, z, o] of w.L) thug(g, x, z, o); g.fight.rouse(); } const q = F.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return [WAVES[Math.max(0, s.i)].t, `残り ${g.fight.foes().length}人 ・ 赤い樽は爆発する`, q && Math.hypot(q.x - p.x, q.z - p.z) > 24 ? [q.x, q.z] : null]; },
    end(g, G) { G.barrels.length = 0; } },
  ship: waves(HOLD, 318, 148, 110, '赤い樽は爆発する', null, (g, G) => drums(G, [[298, 134], [303, 158], [326, 138], [333, 130], [332, 158], [326, 178], [337, 180], [326.5, 116], [333, 115.5]], 4)),
  deck: waves(GUARDS, 318, 148, 110, '船首に、組長がいる', q => ({ top: '#1a1c24', bot: '#14151b', sleeve: '#1a1c24', shades: '#0c0d10', sash: '#a8283a' }), (g, G) => drums(G, [[298, 134], [303, 158], [326, 138], [333, 130], [332, 158], [326, 178]], 4)),
  bank: waves(ROB, 92, -218, 90, '車の陰に隠れよう', q => q.kind === 'boss' ? {} : { top: '#2b2f36', hat: '#23262e', hair: '#23262e', bot: '#3a3f46' }, g => { g.gangCar = null; for (const [t, x, z, h, c] of [['truck', 100, -219.5, 1.5, '#23262e'], ['sedan', 84, -219, 1.7, '#6a6f76'], ['compact', 108, -212, 1.2, '#d8b04a'], ['guard', 76, -211, .5]]) g.vehicle(t, x, z, h, c ? { col: c } : {}); }),
  /* 宝珠の間: 灼け蠍と撃ち合う */
  altar: waves(ALTAR, RX, -292, 60, '柱と石の陰に隠れよう', scorp, (g, G) => { for (const [u, z] of [[-10, -298], [10, -298], [0, -284], [-16, -282], [16, -282]]) G.barrels.push({ x: RX + u, z, y: heightAt(RX + u, z, 14), r: .55, up: .5, hp: 20, drum: 1 }); }),
  haidani: waves(HAIDANI, 1012, -930, 130, '土のうの陰から撃つ', q => ({ top: q.kind === 'boss' ? '#7a1f22' : '#8a5a3a', bot: '#4a4038', hat: '#a03a2c' }), (g, G) => { drums(G, [[1032, -932], [986, -926], [1070, -936], [962, -932]]); const p = g.player; g.leave(true); Object.assign(p, { x: 1012, z: -940, y: 0, h: 0 }); g.camYaw = 1.2; }),
  /* 高いクレーンから、荷を届けるミオを守る */
  crane: { fade: 1,
    start(g, G, s) { still(g); const p = g.player; s.back = { x: p.x, z: p.z }; g.perch = { at: () => ({ x: 306.4, y: 28, z: 206.6 }) }; g.camYaw = -Math.PI / 2; g.camPitch = .22; p.car = null; for (const q of g.peds) if (Math.abs(q.z - 216) < 16 && q.x > 150) q.dead = 1; s.life = 3; s.q = 0; s.plan = [4, 11, 18, 18.6, 26, 32, 32.8, 40, 46, 46.6, 53, 59, 59.5, 60].map(t => [t, Math.random() < .5 ? 1 : -1]);
      s.mio = { x: 164, z: 210.6, y: .12, h: Math.PI / 2, v: 0, ph: 0, look: { ...LOOKS.ped(), top: '#ffd23f', bot: '#2d5f7d', bun: null, ...mane('mio'), bag: '#e2452c', hat: null }, mode: 'act', keep: 1, t: 0, vx: 0, vz: 0, vy: 0, down: 0, scale: 1, on: () => { s.oops = 1; } }; g.peds.push(s.mio); },
    tick(g, G, s, dt) { const m = s.mio; if (s.oops) return 'ミオに当たってしまった'; if (!m) return null; const F = g.fight.foes().filter(q => q.rush), grab = F.filter(q => Math.hypot(q.x - m.x, q.z - m.z) < 1.3); m.v = grab.length ? 0 : 1.75; m.x += m.v * dt; m.ph += m.v * dt * 3.2; m.pose = grab.length ? 'stagger' : ''; for (const q of grab) { q.pose = 'fists'; if (q.at1 > 3.2) { q.at1 = 0; s.life--; sfx('hit'); g.ui.toast(s.life > 0 ? 'ミオが殴られた! 早く撃て' : ''); if (s.life <= 0) return 'ミオが捕まった'; } }
      while (s.q < s.plan.length && s.t > s.plan[s.q][0]) { const [, d] = s.plan[s.q++]; const x = clamp(m.x + d * (14 + Math.random() * 16), 156, 286); const q = thug(g, x, Math.random() < .35 ? 203.5 : 228.5, { rush: m, sp: 3.1, gun: 'pistol' }); q.gk = null; if (s.q % 4 === 1) sfx('alert'); }
      if (m.x > 284 && !F.length) return true; if (m.x > 284) m.v = 0; return ['ミオに近づく組員を狙撃する', `ミオ ${'●'.repeat(s.life)}${'○'.repeat(3 - s.life)} ・ あと ${Math.max(0, Math.round(284 - m.x))}m${F.length ? ` ・ 敵 ${F.length}人` : ''}`]; },
    end(g, G, s) { g.perch = null; g.peds = g.peds.filter(q => q !== s.mio); const p = g.player; rest(p); if (s.back) Object.assign(p, { x: s.back.x, z: s.back.z, y: .12 }); } },
  /* 観覧車: 向かいのゴンドラの取引相手だけを撃つ */
  wheel: { fade: 1, keep: 1,
    start(g, G, s) { s.on = 1; g.setHour(18.2); g.park.start(g, 'wheel'); g.park.turn(1.2, .12); g.camPitch = -.3; g.camYaw = -Math.PI / 2; const P = (i, k, top, hat, prey) => { const q = { i, k, look: { ...LOOKS.ped(), top, hat, bag: null, bun: null }, pose: '', v: 0, ph: 0, scale: .9, prey, on: () => { q.out = 1; q.down = 0; if (prey) { s.win = 1.3; g.ui.toast('仕留めた。何食わぬ顔で降りよう'); } else s.oops = 1; } }; G.extras.push(q); }; const red = '#e2452c', wh = '#f4efe0', blue = '#2d5f7d'; P(6, 1, red, wh, 1); P(6, -1, '#23262e', null); P(5, 1, red, null); P(5, -1, blue, wh); P(7, -1, red, '#23262e'); P(7, 1, '#e8b23a', wh); P(4, 1, blue, null); P(8, 1, red, null); P(3, -1, wh, wh); this.place(g, G); },
    place(g, G) { for (const q of G.extras) { Object.assign(q, seat(g, q.i, q.k)); if (q.out) q.y -= .8; } },
    tick(g, G, s, dt) { if (!s.on) return null; this.place(g, G); g.park.clear = G.scoped; if (s.oops) return '違う人を撃ってしまった'; if (s.win) { if ((s.win -= dt) <= 0) return true; return ['仕留めた', '']; } const left = 58 - s.t; if (left < 0 || s.done) return '取引が成立してしまった'; return ['向かいのゴンドラの密売人を狙撃する', `赤い印が密売人 ・ 取引成立まで ${Math.ceil(left)}秒`]; },
    over(s) { s.done = 1; }, end(g) { g.park.clear = false; g.park.turn(0, 1); if (g.ride) g.park.end(g); } },
  /* コースター: 悲鳴が銃声を隠す間だけ撃てる */
  coaster: { fade: 1, keep: 1,
    start(g, G, s) { s.on = 1; g.park.start(g, 'coaster'); g.ride.view = 0; g.ride.seat = 4; g.park.paint(5, '#ffd23f'); g.park.mark(2); s.hp = 3; s.bad = 0; s.o = [[2, 1, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1]].map(([c, k, prey]) => { const q = { c, k, r: prey ? .34 : .17, bad: !prey, on: () => { if (!prey) { sfx('clink'); return; } if (s.loud < .5) return; s.hp--; sfx('hit'); G.ping(false, s.hp <= 0); const f = q; G.io.star(f.x, f.y, f.z, 1); if (s.hp <= 0) { s.win = 1; q.off = 1; g.park.mark(-1); } } }; G.orbs.push(q); return q; });
      s.shot = () => { if (s.loud < .5 && !s.win) { s.bad++; sfx('alert'); g.ui.toast(s.bad > 1 ? '' : '銃声に気づかれかけた! 悲鳴を待て'); } }; this.place(g, G, s); },
    place(g, G, s) { for (const q of s.o) Object.assign(q, g.park.rider(q.c, q.k)); const v = g.park.v, d = g.park.slope(); s.loud = clamp((v - 10) / 7, 0, 1) * (d < -.08 ? 1 : v > 17 ? .8 : .3); },
    tick(g, G, s) { if (!s.on) return null; this.place(g, G, s); if (s.bad > 1) return '銃声を聞かれた'; if (s.win) return s.done ? true : ['仕留めた。乗り場に着くまで景色を楽しもう', '']; if (s.done) return '逃げられた'; const n = Math.round(s.loud * 10); return [s.loud >= .5 ? 'いまだ、撃て!' : '悲鳴が上がるまで待つ', `金色の帽子 ${3 - s.hp}/3 ・ 悲鳴 ${'■'.repeat(n)}${'□'.repeat(10 - n)}`]; },
    over(s) { s.done = 1; }, end(g) { if (g.ride) g.park.end(g); g.park.mark(-1); g.park.paint(5, '#2f7fa8'); } },
  /* 峠: 走る車の窓から、走る車の客を撃つ */
  limo: { fade: 1, keep: 1,
    start(g, G, s) { g.setHour(16.8); still(g); const tr = g.inaka.train, p = g.player; p.car = null; if (tr.at < 0) { tr.at = 0; tr.z = -352; tr.v = 0; tr.dir = -1; } tr.wait = Math.max(tr.wait, 5); tr.hold = true; for (const c of [...g.cars]) if (c.mode === 'rural' || c.mode === 'parked' && !c.mine) g.fleet.remove(c);
      const put = (type, i, lane, o) => { const q = at(i), c = g.fleet.spawn(type, q.x + Math.cos(q.h) * lane, q.z - Math.sin(q.h) * lane, q.h, 'rival', { road: loop, ri: q.i, dir: 1, lane, gr: 8, keep: 1, hp: 999, ...o }); c.y = q.y; return c; }; s.limo = put('limo', 6, 1.9, { col: '#15171c', sp: 14 }); s.ours = put('sedan', 2, -1.9, { col: '#1f9aa3', sp: 14 }); s.li = s.limo.ri; s.prog = 0; s.h = s.ours.h; g.camYaw = s.h + .3; g.camPitch = .05; g.perch = { at: () => { const c = s.ours, d = Math.atan2(Math.sin(c.h - s.h), Math.cos(c.h - s.h)); s.h = c.h; g.camYaw += d; const q = local(c, .72, 0, .15); return { ...q, y: c.y - .02 }; } };
      const P = (x, z, look, o) => { const q = { sx: x, sz: z, look: { ...LOOKS.ped(), bag: null, bun: null, ...look }, pose: 'sit', scale: .92, hp: 40, on: d => { if (o.prey && !s.open) { sfx('clink'); if (!s.told) { s.told = 1; g.ui.toast('防弾ガラスだ。天井が開くのを待て'); } return; } if ((q.hp -= d) <= 0) { q.out = 1; o.die?.(); } }, ...o }; G.extras.push(q); return q; };
      P(-.42, .1, { top: '#23262e', hat: '#f0ead8' }, { hp: 1, die: () => { s.oops = 1; } }); s.guard = P(.42, .1, { top: '#5d7d52', hat: '#23262e' }, { hp: 60, prey1: 1 }); s.boss = P(0, -1.25, { top: '#f4efe4', hair: '#b9b4aa', hat: '#8e1f2c' }, { hp: 70, prey: 1, die: () => { s.win = 1.6; g.ui.toast('命中! 任務完了'); } }); s.cy = 2.5; s.open = false; s.tm = 6; },
    tick(g, G, s, dt) { const c = s.limo, o = s.ours; if (!c) return null; for (const q of G.extras) { const v = local(c, q.sx, .16, q.sz); Object.assign(q, v, { h: q === s.boss ? c.h : q === s.guard && s.tm < .9 ? Math.atan2(o.x - c.x, o.z - c.z) : c.h }); if (q.out) q.y -= .5; } G.dome.position.set(...Object.values(local(c, 0, 1.42, -1.25))); G.dome.rotation.y = c.h; G.dome.visible = !s.open;
      if (s.oops) return '運転手を撃ってしまった'; if (s.win) { if ((s.win -= dt) <= 0) return true; return ['標的を仕留めた', '']; } if ((s.cy -= dt) < 0) { s.open = !s.open; s.cy = s.open ? 3.4 : 2.8; if (s.open) sfx('bell', 2); }
      let d = c.ri - s.li; if (d < -loop.length / 2) d += loop.length; if (d > 0) { s.prog += d; s.li = c.ri; } if (s.prog > loop.length - 14) return '逃げ切られた'; const f = (c.x - o.x) * Math.sin(o.h) + (c.z - o.z) * Math.cos(o.h), want = 8 + Math.sin(s.t * .35) * 3.5; o.sp = clamp(14 + (f - want) * .9, 5, 24); c.sp = 13.5; if (Math.hypot(c.x - o.x, c.z - o.z) > 60) o.ri = (c.ri - 4 + loop.length) % loop.length;
      if (!s.guard.out) { s.tm -= dt; if (s.tm < .9) { const a = local(c, .42, 1.25, .1), p = g.player; G.seg(a, { x: p.x, y: p.y + 1.2, z: p.z }, '#ff3b2a', .001, .02); } if (s.tm <= 0) { s.tm = 3.6 + Math.random() * 2; sfx('shot', 0); G.io.jolt(.15); if (Math.random() < .6) g.hurt(12); } }
      return [s.open ? '天井が開いた! 後ろの席を撃て' : '天井が開くのを待つ', `残り ${Math.max(0, Math.round((loop.length - 14 - s.prog) * 3))}m${s.guard.out ? '' : ' ・ 用心棒に注意'}`]; },
    end(g, G, s) { g.inaka.train.hold = false; g.perch = null; const p = g.player; rest(p); for (const c of [s.limo, s.ours]) if (c) { c.mode = 'loose'; c.t = 0; c.road = null; c.hp = 100; c.ctl = { throttle: 0, steer: 0, hand: 1 }; c.vx *= .1; c.vz *= .1; } if (s.limo) g.fleet.remove(s.limo); if (s.ours) { const q = local(s.ours, 1.9, 0, 0); Object.assign(p, { x: q.x, z: q.z, y: heightAt(q.x, q.z, s.ours.y + 1) }); } } },
  boar: {
    start(g, G, s) { s.crop = 100; g.beasts.clear(); for (const [x, z] of [[0, 0], [9, 6], [-8, 9], [5, -13], [-6, -11], [11, 21], [-9, 26]]) g.beasts.add('boar', FARM[0] + x, FARM[1] + z); },
    tick(g, G, s, dt) { const L = g.beasts.list.filter(b => b.hp > 0), p = g.player; if (!L.length) return true; if (Math.hypot(p.x - FARM[0], p.z - FARM[1]) > 150) return '畑から離れてしまった'; for (const b of L) if (b.mode === 'eat' || b.mode === 'walk') s.crop -= dt * .22; if (s.crop <= 0) return '畑を食べ尽くされた'; const q = L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return ['畑のイノシシを退治する', `残り ${L.length}頭 ・ 作物 ${Math.ceil(s.crop)}%`, Math.hypot(q.x - p.x, q.z - p.z) > 22 ? [q.x, q.z] : null]; },
    end(g) { for (const b of g.beasts.list) if (b.hp > 0) { b.mode = 'run'; b.to = null; b.hp = 0; b.t = 9; } } },
  bear: {
    start(g, G, s) { s.ph = 0; g.beasts.clear(); const q = BEAR[0]; s.b = g.beasts.add('bear', q.x, q.z, { h: q.h }); },
    tick(g, G, s) { const b = s.b, p = g.player; if (!b) return null; const D = Math.hypot(b.x - p.x, b.z - p.z); if (b.hp <= 0) return b.t > 1.5 ? true : ['山の主が倒れた', '']; if (D > 260) return '山から離れてしまった'; const n = b.hp < b.max * .33 ? 2 : b.hp < b.max * .67 ? 1 : 0; if (n > s.ph) { s.ph = n; const q = BEAR[n]; b.mode = 'run'; b.t = 0; b.to = [q.x, q.z]; p.hp = Math.min(100, p.hp + 30); sfx('growl'); g.ui.toast('手負いのクマが道の先へ逃げた。追え!'); } return ['山の主、大グマを倒す', `体力 ${Math.ceil(b.hp / b.max * 100)}%${b.mode === 'warn' ? ' ・ 突進が来る! 横へ走れ' : ''}`, D > 26 ? [b.x, b.z] : null]; },
    end(g) { for (const b of g.beasts.list) if (b.hp > 0) { b.hp = 0; b.t = 9; } } },
};
