// 銃: 持ち替え、構え、弾の行き先、撃ち返してくる相手、身につける品
import { bare, HEADK } from './clothes.js';
import { bald } from './manes.js';
import * as T from '../vendor/three.module.min.js';
import { Builder, clamp, lerp, heightAt, near, blocked, pushOut, shoreDist } from './world.js';
import { LOOKS, angDiff, knock, scare } from './actors.js';
import { inRegion } from './inaka.js';
import { inCamp } from './camp.js';
import { sfx } from './audio.js';
import { STAGES } from './hits.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), $ = id => document.getElementById(id);
// d 威力 / rate 発射の間隔 / mag 弾数 / rel 込め直し / sp ばらつき / n 散弾の粒 / kick 反動 / scope 照準鏡の画角 / car 車から撃てる
export const GUNS = {
  pistol: { name: 'カモメ', kind: '拳銃', m: 'pistol', d: 24, rate: .2, mag: 12, rel: 1, sp: .008, range: 90, kick: .012, car: 1, yen: 2500, s: 0 },
  smg: { name: 'イワシ', kind: '短機関銃', m: 'smg', d: 12, rate: .08, mag: 32, rel: 1.6, sp: .022, range: 75, kick: .006, car: 1, yen: 8000, s: 1 },
  shot: { name: 'ハリセンボン', kind: '散弾銃', m: 'shot', d: 12, n: 8, rate: .75, mag: 6, rel: 1.9, sp: .045, range: 38, kick: .035, yen: 6500, s: 2 },
  rifle: { name: 'ダツ', kind: '狙撃銃', m: 'rifle', d: 120, rate: 1.1, mag: 5, rel: 2, sp: .05, range: 480, kick: .03, scope: [16, 7], yen: 14000, s: 3 },
  gold: { name: '黄金のカモメ', kind: '拳銃', m: 'pistol', tint: '#ffcf3a', d: 48, rate: .18, mag: 16, rel: .8, sp: .004, range: 120, kick: .012, car: 1, s: 0, from: '射撃場の三種目すべてで金' },
  moon: { name: '月影', kind: '消音狙撃銃', m: 'rifle', tint: '#a9c4ff', d: 150, rate: .7, mag: 7, rel: 1.6, sp: .04, range: 520, kick: .018, scope: [16, 7], hush: 1, s: 3, from: '「観覧車の密会」' },
  squall: { name: 'スコール', kind: '短機関銃', m: 'smg', tint: '#ff7a5a', d: 15, rate: .055, mag: 60, rel: 1.5, sp: .024, range: 85, kick: .005, car: 1, s: 1, from: '「埠頭の銃撃戦」' },
  roar: { name: '山鳴り', kind: '猟銃', m: 'shot', tint: '#e0a060', d: 18, n: 10, rate: .35, mag: 2, rel: 1.1, sp: .032, range: 60, kick: .045, s: 2, from: '「畑荒らしのイノシシ」' },
  fire: { name: 'オオタマヤ', kind: '花火砲', m: 'fire', d: 120, boom: 7, rate: 1.1, mag: 3, rel: 2.2, sp: .004, range: 120, kick: .05, s: 4, from: '「絶叫の三秒」' },
  wadatsumi: { name: 'ワダツミ', kind: '海神の水砲', m: 'fire', tint: '#6fd6ff', d: 95, boom: 5.5, sea: 1, rate: .45, mag: 6, rel: 1.6, sp: .004, range: 120, kick: .03, s: 4, from: 'トロフィー42個' },
  senrin: { name: '千輪の大筒', kind: '花火砲', does: '引き金をひくたび、夜空いっぱいの千輪菊。当たる広さは花火砲でいちばん', m: 'fire', tint: '#ff8ad8', d: 150, boom: 10, rate: .7, mag: 6, rel: 1.9, sp: .003, range: 140, kick: .05, s: 4, from: '遊技場の景品交換所' },
};
export const WEAR = {
  goggle: { name: '砂潮のゴーグル', does: '砂の上でも車がすべりにくい', from: '「砂の大波」' },
  flask: { name: '月ノ井の水筒', does: '力つきても、一度だけ立ち上がれる (三分でまた満ちる)', from: '「蠍の夕暮れ」' },
  mamori: { name: '潮の王のお守り', does: '遺跡の罠とトロッコで受ける傷が半分になる', from: '神殿の石板を8枚すべて読む' },
  mag: { name: '長い弾倉', does: 'すべての銃の弾数が1.5倍', from: '射撃場「浮き的」で金' },
  scarf: { name: '赤いマフラー', does: 'すばやさ +10。走るのが速くなる', from: '射撃場「皿撃ち」で金' },
  lens: { name: '鷹の目レンズ', does: '狙撃銃の倍率が二段階になる', from: '射撃場「遠当て」で金' },
  shades: { name: '水平線のサングラス', does: '弾のばらつきと反動が四割へる', from: '「峠の黒塗り」' },
  vest: { name: '黒潮の防弾ベスト', does: '防御力が約1.7倍。受ける傷がへる', from: '「クレーンの見張り番」' },
  pilot: { name: 'パイロットの飛行帽', does: '乗る機体の傷が三割へる', from: '「屋上ヘリポート」' },
  suit: { name: '耐Gスーツ', does: '飛行機とヘリの旋回が鋭くなる', from: '「沖の密輸船団」' },
  smoke: { name: '虹の煙', does: '飛行機が虹色の飛行機雲をひく', from: '「空の一等賞」' },
  badge: { name: '消防の銀バッジ', does: '治療費と反則金と修理代が半額', from: '「峠の山火事」' },
  tanker: { name: '戦車兵の革帽子', does: '戦車の装填と砲塔が速くなり、島の外へも持ち出せる', from: '「大演習・鉄のカメ」' },
  scale: { name: '人魚のうろこ', does: '潜れる時間が1.5倍になり、速く泳げる', from: '千潮丸の宝をすべて' },
  sheriff: { name: '銀の保安バッジ', does: '警備隊が半分ほどの時間であきらめる', from: '「潮時銀行の朝」' },
  pass: { name: '基地の通行証', does: '航空基地に入れて、軍の機体に乗れる', from: '「標的機を撃て」' },
  ace: { name: '金のハヤブサ章', does: '戦闘機が金色になり、ミサイルが8発', from: '「夕空の防衛線」' },
  watch: { name: '機長の腕時計', does: 'かせぐ力 +10。仕事の報酬がふえる', from: '「片肺の旅客機」' },
  wing: { name: '銀翼の章', does: '飛行機の最高速が上がる', from: '飛行クラブ「一等飛行士」' },
  log: { name: '父の航路帳', does: '乗っている機体の傷が、ひとりでに直る', from: '「父の航路」' },
  beanie: { name: 'ポンポンの毛糸帽', does: '雪山の技の点が二割ふえる', from: '「はじめての雪」' },
  wax: { name: '名人のワックス', does: '板が水色になり、よく滑る', from: '「旗門の夕べ」' },
  thunder: { name: '雷神の板', does: '金色の板。急な曲がりでも横すべりしない', from: '「雷神の壁」' },
  lunar: { name: '月面王者の板', does: '紫の板。空中で速く回り、着地のぶれを吸いこむ', from: '「月面グランプリ」' },
  spring: { name: '月面ブーツ', does: '雪の上のジャンプが高くなる', from: '「月夜の大跳躍」' },
  patrol: { name: '雪山救助隊の腕章', does: '転んでも早く起き上がれる', from: '「吹雪の三人」' },
  gale: { name: '追い風のウェア', does: '前傾で滑ると、さらに速い', from: '「白い波」' },
  bear: { name: '熊耳の帽子', does: '体力がひとりでに全快まで戻る', from: '「山の主」' },
  compass: { name: '潮見の羅針盤', does: 'つぎの満潮と干潮までの時間が、潮の目盛りに出る', from: 'トロフィー3個' },
  neko: { name: '金のまねき猫', does: '配達の報酬が三割ふえる', from: 'トロフィー8個' },
  kaze: { name: '風切りの靴', does: '金色の靴。高く跳べて、落ちてもけがをしない', from: 'トロフィー14個' },
  niji: { name: '虹うろこの塗料', does: 'マイカーが虹色に輝く', from: 'トロフィー20個' },
  awa: { name: '泡の小手', does: '衝撃波が二倍以上の速さでたまる', from: 'トロフィー27個' },
  shioneko: { name: '招き潮猫', does: 'スロットとパチンコが、いつでも満潮の当たりやすさになる', from: '遊技場の景品交換所' },
  kozuchi: { name: '打ち出の小づち', does: '敵を倒すたび、小判 (¥60〜140) がこぼれる', from: '遊技場の景品交換所' },
  sora: { name: '空踏みの足袋', does: '空中で、もう一度だけ跳べる。高い所から落ちても間に合う', from: '遊技場の景品交換所' },
  kinito: { name: '金の釣り糸', does: '釣った魚が、二倍の値で売れる', from: '遊技場の景品交換所' },
  crown: { name: '潮時の王冠', does: 'かせぐ力 +20。体力がひとりでに全快まで戻る', from: 'トロフィーをすべて' },
};
const HOT = '#ffb43a';
const M = new T.Matrix4(), Q = new T.Quaternion(), P0 = V(), S1 = V(1, 1, 1), C = new T.Color(), UP = V(0, 1, 0), Z = V(0, 0, 1);
function shapes() {
  const mk = f => { const b = new Builder(); f(b); return b.build(); }, dark = '#2b3238', wood = '#8a5a34', grey = '#c3cbd0';
  return { // 銃口は +z、上は +y、握りが原点
    pistol: mk(b => { b.box(-.018, .03, -.05, .018, .075, .16, grey); b.box(-.016, -.08, -.045, .016, .03, .01, dark); b.box(-.006, .075, .14, .006, .088, .155, dark); }),
    smg: mk(b => { b.box(-.026, .01, -.16, .026, .085, .22, grey); b.box(-.012, .03, .22, .012, .06, .34, dark); b.box(-.018, -.2, .06, .018, .01, .11, dark); b.box(-.016, -.09, -.05, .016, .01, 0, dark); b.box(-.014, .02, -.34, .014, .06, -.16, dark); }),
    shot: mk(b => { for (const s of [-1, 1]) b.box(s * .017 - .015, .03, .02, s * .017 + .015, .062, .72, grey); b.box(-.03, .005, .2, .03, .034, .44, wood); b.box(-.026, -.01, -.1, .026, .07, .06, dark); b.box(-.02, -.07, -.42, .02, .035, -.1, wood); }),
    rifle: mk(b => { b.box(-.012, .035, .1, .012, .06, .92, grey); b.box(-.018, .03, .86, .018, .066, 1, dark); b.box(-.025, -.01, -.14, .025, .06, .36, dark); b.box(-.021, -.075, -.46, .021, .03, -.12, wood); b.box(-.02, .085, -.08, .02, .125, .2, grey); b.box(-.027, .078, .16, .027, .132, .24, dark); b.box(-.01, .06, 0, .01, .09, .04, dark); }),
    fire: mk(b => { b.geo(new T.CylinderGeometry(.065, .075, .56, 12).rotateX(Math.PI / 2), '#e2452c', 0, .05, .2); b.geo(new T.CylinderGeometry(.078, .078, .06, 12).rotateX(Math.PI / 2), '#ffd23f', 0, .05, .46); b.geo(new T.CylinderGeometry(.08, .08, .06, 12).rotateX(Math.PI / 2), '#ffd23f', 0, .05, 0); b.box(-.018, -.1, -.03, .018, .02, .03, dark); b.box(-.02, -.02, -.34, .02, .05, -.06, wood); }) };
}
// 箱に当たるまでの長さ。中から出る弾は素通り
const slab = (o, d, s) => { let a = -1e9, b = 1e9; for (const [p, v, lo, hi] of [[o.x, d.x, s.x0, s.x1], [o.y, d.y, s.y0, s.y1], [o.z, d.z, s.z0, s.z1]]) { if (Math.abs(v) < 1e-7) { if (p < lo || p > hi) return -1; continue; } let t0 = (lo - p) / v, t1 = (hi - p) / v; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); } return a <= b && a > 0 ? a : -1; };

export class Guns {
  constructor(g, scene, io) {
    this.g = g; this.io = io; this.scene = scene; this.eq = null; this.lend = []; this.ammo = {}; this.cd = this.rel = this.hot = this.kickT = 0; this.aiming = false; this.zoom = 0; this.fov = 62; this.tmin = 0; this.first = false; this.want = 0; this.segs = []; this.shells = []; this.extras = []; this.orbs = []; this.barrels = []; this.stage = null; this.recoil = 0; this.dist = 3; this.mark = 0; this.marks = {}; this.o = V(); this.d = V(0, 0, 1);
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .35 }), im = (geo, m, n) => { const o = new T.InstancedMesh(geo, m, n); o.count = 0; o.frustumCulled = false; o.setColorAt(0, C.set('#fff')); scene.add(o); return o; };
    this.mesh = {}; const s = shapes(); for (const k in s) { this.mesh[k] = im(s[k], mat, 20); this.mesh[k].castShadow = true; }
    this.lines = im(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 60);
    const B = new Builder(); B.geo(new T.CylinderGeometry(.34, .34, .95, 14), '#e2452c', 0, .48, 0); for (const y of [.18, .48, .78]) B.geo(new T.CylinderGeometry(.36, .36, .05, 14), '#ffd23f', 0, y, 0); this.drum = im(B.build(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), 12); this.drum.castShadow = true;
    // 防弾ガラスの覆い (黒塗りの車)
    this.dome = new T.Mesh(new T.BoxGeometry(1.5, .72, 1.25), new T.MeshStandardMaterial({ color: '#9fd8ff', transparent: true, opacity: .42, roughness: .05, metalness: .4 })); this.dome.visible = false; scene.add(this.dome);
    const xh = $('xh'); this.xh = xh; this.dress();
  }
  /* ---------- 持ち物 ---------- */
  get bag() { const s = this.g.save; return s.guns ||= { own: [], wear: [], on: [], best: {} }; }
  has(k) { return this.bag.on.includes(k); }
  list() { return [...new Set([...this.bag.own, ...this.lend])]; }
  get gun() { return this.eq ? GUNS[this.eq] : null; }
  cap(k = this.eq) { return Math.round(GUNS[k].mag * (this.has('mag') ? 1.5 : 1)); }
  get armed() { const g = this.g, p = g.player; return !!this.eq && !g.air && g.state === 'play' && !g.inside && !g.sport && !p.swim && !p.climb && !(p.downT > 0) && (!p.car || GUNS[this.eq].car && !p.car.type.tank) && g.ride?.kind !== 'train' && g.ride?.kind !== 'cart'; }
  give(k) { const b = this.bag; if (GUNS[k]) { if (b.own.includes(k)) return false; b.own.push(k); } else { if (b.wear.includes(k)) return false; b.wear.push(k); b.on.push(k); this.dress(); } this.g.store(); return true; }
  wearName(k) { return (GUNS[k] || WEAR[k]).name; }
  reward(k, wait = 4200) { if (!this.give(k)) return; const w = GUNS[k] || WEAR[k]; setTimeout(() => { this.g.ui.banner(w.name, `特別報酬 ・ ${w.does || w.kind}`); sfx('rush'); }, wait); }
  dress() { this.g.mirror?.base(); const L = LOOKS.player, h = k => this.has(k); if (h('vest')) L.vest = '#2f3a48'; if (h('shades')) L.shades = '#15181d'; if (h('scarf')) L.scarf = '#e2452c'; if (h('bear')) L.ears = '#4a3226'; if (h('kaze')) L.shoe = '#ffcf3a'; if (h('crown')) { L.crown = '#ffcf3a'; L.hat = L.ears = null; for (const k of HEADK) L[k] = null; } if (this.g.disguise) Object.assign(bald(bare(L)), this.g.disguise); this.g.hydro?.suit(L); this.g.ken?.suit(L); }
  equip(k, quiet) { this.eq = k; this.aiming = false; this.rel = 0; this.zoom = 0; this.cd = .15; if (k) this.ammo[k] ??= this.cap(k); if (!quiet) { sfx('ui'); this.g.ui.toast(k ? `${GUNS[k].kind}「${GUNS[k].name}」` : '素手'); } }
  cycle(d = 1) { const g = this.g; if (g.state !== 'play') return; const L = [...(g.perch || this.stage?.keep ? [] : [null]), ...this.list().filter(k => !this.only || this.only.includes(k))]; if (!this.list().length) return g.ui.toast('銃はまだない。東の海辺の射撃場へ行こう'); if (!L.length) return; this.equip(L[(L.indexOf(this.eq) + d + L.length) % L.length]); }
  aim(v) { if (!this.armed || this.g.player.car) { this.aiming = false; return; } const was = this.aiming; this.aiming = v ?? !this.aiming; if (!this.aiming) this.zoom = 0; else if (!was && this.g.spot) { this.g.spot.swing = this.gun.scope || this.g.spot.kind ? .7 : 0; this.g.spot.hold = null; } }
  // 照準ボタン: 構える → (二段目) → 戻す
  aimKey() { if (this.aiming && this.gun?.scope && this.has('lens') && !this.zoom) { this.zoom = 1; return; } this.aim(); }
  reload() { const G = this.gun; if (!G || this.rel > 0 || this.ammo[this.eq] >= this.cap()) return; this.rel = G.rel; this.zoom = 0; sfx('reload'); }
  pull() { this.want = .12; }
  get scoped() { return this.aiming && !!this.gun?.scope && this.armed; }
  get guard() { return this.has('vest') ? .6 : 1; }
  reset() { this.finish(); this.eq = null; this.lend = []; this.only = null; this.ammo = {}; this.shells.length = this.segs.length = this.barrels.length = 0; this.dress(); }
  /* ---------- 視点 ---------- */
  steady(look, dt) { // 覗いているときと、的に重なったときは視点をゆっくりに
    const k = clamp(this.fov / 62, .09, 1); let s = k; if (this.io.touch && (this.aiming || this.g.perch || this.hot > 0) && this.near1(this.fov / 62 * .045)) s *= .55; look.x *= s; look.y *= s; }
  camera(cam, dt, look, s) { // 立っているとき・撃つ場所に固定されているとき。乗り物は元の視点のまま
    const g = this.g, p = g.player, G = this.gun; this.first = false; if (g.ride || p.car || !(this.armed || g.perch)) { if (!g.ride) this.fov = 62; return 0; }
    g.camYaw -= look.x * s; g.camPitch = clamp(g.camPitch + look.y * s, -1.1, 1.2); look.x = look.y = 0; look.idle = 0; this.zoomTo(dt); const c = Math.cos(g.camPitch), f = this.d.set(Math.sin(g.camYaw) * c, -Math.sin(g.camPitch), Math.cos(g.camYaw) * c), sway = this.scoped ? Math.min(1, this.fov / 16) * (this.has('shades') ? .6 : 1) : 0, t = g.time;
    if (sway) { f.x += Math.sin(t * 1.3) * .0009 * sway; f.y += Math.sin(t * 1.9) * .0011 * sway; f.z += Math.cos(t * 1.1) * .0009 * sway; f.normalize(); }
    this.follow(); if (g.perch || this.scoped || g.fp) { this.first = true; this.tmin = .3; this.o.set(p.x, p.y + 1.6, p.z); } else { const D = this.aiming ? 1.7 : 3, rx = -Math.cos(g.camYaw), rz = Math.sin(g.camYaw), w = this.aiming ? .5 : .62, X = p.x + rx * w, Y = p.y + 1.58, Zz = p.z + rz * w; let d = D; for (let q = .3; q < D + .3; q += .25) if (blocked(X - f.x * q, Y - f.y * q, Zz - f.z * q)) { d = Math.max(.35, q - .35); break; } this.dist = d < this.dist ? d : lerp(this.dist, d, 1 - Math.exp(-7 * dt)); this.tmin = this.dist + .35; this.o.set(X - f.x * this.dist, Y - f.y * this.dist, Zz - f.z * this.dist); this.o.y = Math.max(this.o.y, heightAt(this.o.x, this.o.z, p.y) + .25, shoreDist(p.x, p.z) > 0 ? g.tide + .3 : -99); }
    const k = this.io.shake() * (this.scoped ? .1 : .5); cam.up.set(0, 1, 0); cam.position.set(this.o.x + (Math.random() - .5) * k, this.o.y + (Math.random() - .5) * k, this.o.z); cam.lookAt(P0.copy(cam.position).add(f)); if (Math.abs(cam.fov - this.fov) > .02) { cam.fov = this.fov; cam.updateProjectionMatrix(); } return this.fov; }
  zoomTo(dt) { const G = this.gun, t = !this.aiming || !G ? 62 : G.scope ? G.scope[this.zoom] : 44; this.fov = lerp(this.fov, t, 1 - Math.exp(-16 * dt)); }
  rideCam(cam, dt) { this.zoomTo(dt); this.first = this.armed; this.tmin = .5; if (this.aiming || this.fov < 61) { cam.fov = this.fov; cam.updateProjectionMatrix(); } this.o.copy(cam.position); cam.getWorldDirection(this.d); }
  carCam(cam) { const p = this.g.player; this.o.copy(cam.position); cam.getWorldDirection(this.d); this.tmin = Math.max(0, (p.x - this.o.x) * this.d.x + (p.y + 1 - this.o.y) * this.d.y + (p.z - this.o.z) * this.d.z) + 1.5; this.first = false; }
  /* ---------- 弾の行き先 ---------- */
  wall(o, d, max) { // 壁・地面・水面
    let best = max, wet = false; const g = this.g; if (!g.perch?.clear && !g.ride) { const seen = new Set(); for (let t = 0; t < best + 6; t += 6) { const k = Math.min(t, max); for (const s of near(o.x + d.x * k, o.z + d.z * k)) { if (seen.has(s)) continue; seen.add(s); const v = slab(o, d, s); if (v > 0 && v < best) best = v; } } }
    for (let t = .6; t < best; t += t < 40 ? .5 : 1.5) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, h = heightAt(x, z, y + .2); if (y < h) { best = t; break; } if (y < g.tide && h < g.tide) { best = t; wet = true; break; } if (y > 90 && d.y > 0) break; } return [best, wet]; }
  body(o, d, q, max) { // 立った人は縦長の筒。頭に当たったかも返す
    const sit = q.pose === 'sit', s = q.scale || 1, lay = q.down > .5, y0 = q.y + (sit ? .35 : 0), y1 = q.y + (lay ? .5 : sit ? 1.46 : 1.74) * s, r = lay ? .6 : .3 * s, a = d.x * d.x + d.z * d.z; if (a < 1e-5) return null; const t = ((q.x - o.x) * d.x + (q.z - o.z) * d.z) / a; if (t < 0 || t > max + .5) return null; const lx = o.x + d.x * t - q.x, lz = o.z + d.z * t - q.z, l = lx * lx + lz * lz; if (l > r * r) return null; const h = Math.sqrt((r * r - l) / a), A = o.y + d.y * (t - h), B = o.y + d.y * (t + h); if (Math.max(A, B) < y0 || Math.min(A, B) > y1) return null; const y = o.y + d.y * t; return { t: Math.max(.01, t - h), head: !lay && y > y1 - .36 * s && l < .045 * s }; }
  trace(o, d, max, tmin = 0) {
    const g = this.g; let [t, wet] = this.wall(o, d, max), hit = { k: wet ? 'water' : t < max - .01 ? 'wall' : 'none', t }; const take = (k, q, r) => { if (r && r.t < hit.t && r.t > tmin) hit = { k, q, ...r }; };
    for (const q of g.peds) if (!q.ko && q.mode !== 'ko') take('body', q, this.body(o, d, q, hit.t)); for (const q of this.extras) if (!q.out) take('body', q, this.body(o, d, q, hit.t)); for (const b of g.beasts.list) if (b.hp > 0) take('beast', b, g.beasts.ray(o, d, b));
    for (const q of [...this.orbs, ...this.barrels]) { if (q.off) continue; const y = q.y + (q.up || 0), x = q.x - o.x, Y = y - o.y, z = q.z - o.z, k = x * d.x + Y * d.y + z * d.z, u = Math.sqrt(Math.max(0, x * x + Y * Y + z * z - k * k)); if (k > 0 && u < q.r) take(q.drum ? 'drum' : 'orb', q, { t: k, u }); }
    for (const c of g.cars) { if (c === g.player.car || c === this.stage?.ours || Math.hypot(c.x - o.x, c.z - o.z) > hit.t + 4) continue; const s = Math.sin(c.h), n = Math.cos(c.h), x = o.x - c.x, z = o.z - c.z, L = { x: x * n - z * s, y: o.y - c.y, z: x * s + z * n }, D = { x: d.x * n - d.z * s, y: d.y, z: d.x * s + d.z * n }, w = c.type.W / 2, k = slab(L, D, { x0: -w, x1: w, y0: .2, y1: c.type.two || c.type.open ? .95 : 1.45, z0: -c.type.L / 2, z1: c.type.L / 2 }); if (k > 0) take('car', c, { t: k }); }
    hit.x = o.x + d.x * hit.t; hit.y = o.y + d.y * hit.t; hit.z = o.z + d.z * hit.t; return hit; }
  // 照準の近くにいる相手 (指で狙うときの手助け)
  // ロックオンの方式 (設定): 0 標準 / 1 強力 / 2 近い敵優先 / 3 オフ
  pick(G) { const m = this.g.save.lockm || 0; if (m === 3) return null; if (this.scoped || !m) return this.io.touch ? this.near1(this.scoped ? this.fov / 62 * .02 : G.n ? .05 : .032) : null; return m === 1 ? this.near1(.22) : this.near1(.6, true); }
  follow() { const g = this.g, m = g.save.lockm; if (!this.aiming || this.scoped || (m !== 1 && m !== 2) || !this.o || !this.d) return; const t = this.pick(this.gun); if (!t) return; const d = Math.atan2(t.x, t.z) - g.camYaw; g.camYaw += Math.atan2(Math.sin(d), Math.cos(d)) * .12; }
  near1(ang, close) { const g = this.g; let b = null, bd = ang, bl = 1e9; const test = (x, y, z, q) => { const X = x - this.o.x, Y = y - this.o.y, Zz = z - this.o.z, l = Math.hypot(X, Y, Zz); if (l < this.tmin || l > (this.gun?.range || 60)) return; const a = Math.acos(clamp((X * this.d.x + Y * this.d.y + Zz * this.d.z) / l, -1, 1)); if (close ? a < ang && l < bl : a < bd) { bd = a; bl = l; b = { x: X / l, y: Y / l, z: Zz / l, l, q }; } }; for (const q of g.peds) if (q.foe && !q.ko && q.mode !== 'stand') !q.hide && test(q.x, q.y + 1.2, q.z, q); for (const q of g.beasts.list) if (q.hp > 0) test(q.x, q.y + q.kind.h * .6, q.z, q); for (const q of this.orbs) if (!q.off && !q.bad) test(q.x, q.y, q.z, q); for (const q of this.extras) if (q.prey && !q.out) test(q.x, q.y + 1.1, q.z, q); return b; }
  muzzle() { const g = this.g, p = g.player, d = this.d; if (this.first) return V(this.o.x + d.x * .7 - Math.cos(g.camYaw) * .12, this.o.y + d.y * .7 - .12, this.o.z + d.z * .7 + Math.sin(g.camYaw) * .12); const h = Math.atan2(d.x, d.z); return V(p.x - Math.cos(h) * .22 + d.x * .8, p.y + (p.car ? 1.2 : 1.38) + d.y * .8, p.z + Math.sin(h) * .22 + d.z * .8); }
  fire(aimAt) { // aimAt: 試験用に狙う点を直接わたす
    const g = this.g, G = this.gun, p = g.player; if (!this.armed || this.cd > 0 || this.rel > 0) return false; if (this.ammo[this.eq] <= 0) { this.reload(); return false; } if (aimAt) { this.o.set(p.x, p.y + 1.55, p.z); this.d.set(aimAt.x, aimAt.y, aimAt.z).sub(this.o).normalize(); this.tmin = .3; }
    this.cd = G.rate; this.ammo[this.eq]--; this.hot = .7; p.act = null; const cool = this.has('shades') ? .6 : 1, base = this.d.clone(), as = !aimAt && this.pick(G); if (as) { const w = this.trace(this.o, P0.set(as.x, as.y, as.z), as.l + 1, this.tmin); if (w.q === as.q) base.set(as.x, as.y, as.z); }
    const sp = G.sp * cool * (this.scoped ? .008 : this.aiming ? .45 : 1) * (p.v > 3 && !g.perch && !p.car ? 1.6 : 1), mz = this.muzzle(); this.kickT = 1; const kk = G.kick * cool * (this.scoped ? .35 : 1); if (g.ride?.kind === 'coaster') g.ride.pit += kk; else g.camPitch -= kk; this.io.jolt(G.kick * 2.2); this.io.buzz(G.s === 1 ? 12 : 25); sfx(G.hush ? 'hush' : 'shot', G.s); this.io.puff(mz.x, mz.y, mz.z, { s: .4, up: .2, r: .1, grow: .5, life: .09, c: '#ffe08a' });
    if (!G.hush && !g.perch && !this.stage && !inRegion(p.x, p.z) && !inCamp(p.x, p.z)) g.crime(.35); if (!G.hush) this.panic(p.x, p.z, 26);
    if (G.boom) { this.shells.push({ x: mz.x, y: mz.y, z: mz.z, vx: base.x * 42, vy: base.y * 42 + 2.2, vz: base.z * 42, t: 0, G }); } else for (let i = 0; i < (G.n || 1); i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * sp, u = V(-base.z, 0, base.x).normalize(), v = V().crossVectors(u, base), d = base.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r).normalize(), h = this.trace(this.o, d, G.range, this.tmin); if (!G.n || i % 2 === 0) this.seg(mz, h, G.hush ? '#8fb4ff' : '#ffd98a', G.hush ? .16 : .07, .025); this.apply(h, G, d); }
    this.stage?.shot?.(); if (this.ammo[this.eq] <= 0) this.reload(); return true; }
  seg(a, b, c, life, w) { if (this.segs.length < 50) this.segs.push({ a: V(a.x, a.y, a.z), b: V(b.x, b.y, b.z), c, t: life, l: life, w }); }
  apply(h, G, d) {
    const g = this.g, P = this.io.puff, near1 = Math.hypot(h.x - g.player.x, h.z - g.player.z), far = G.n && h.t > 14 ? Math.max(.35, 1 - (h.t - 14) / 60) : 1; if (h.k === 'none') return; g.beasts.noise(h.x, h.z);
    if (h.k === 'water') { P(h.x, g.tide, h.z, { s: .6, up: 3, g: 8, r: .12, life: .5, c: '#eaffff' }); return; } if (h.k === 'wall') { for (let i = 0; i < (G.n ? 1 : 3); i++) P(h.x - d.x * .1, h.y, h.z - d.z * .1, { s: 2.4, up: 1.4, g: 6, r: .05, grow: .15, life: .35, c: i ? '#cfc6b8' : HOT }); return; }
    if (h.k === 'orb') { h.q.on(h, G); return; } if (h.k === 'drum') { h.q.hp -= G.d; if (h.q.hp <= 0) this.pop(h.q); return; } if (h.k === 'car') { const c = h.q; P(h.x, h.y, h.z, { s: 3, up: 1, g: 6, r: .05, grow: 0, life: .3, c: HOT }); if (Math.random() < .5) sfx('clink'); if (c === this.stage?.limo) return; c.hp -= G.d * far * .3 / (c.type.armor || 1); if (c.mode === 'foe') { c.last = { mine: 1 }; this.ping(false, c.hp <= 0); } if (c.mode === 'traffic' || c.mode === 'rural') { c.wasDriven = true; c.mode = 'loose'; c.t = 0; g.crime(.6); } else if (c.mode === 'cop') g.crime(.6); return; }
    if (h.k === 'beast') { g.beasts.hit(h.q, G.d * far * (h.head ? h.q.k === 'bear' ? 1.5 : 2 : 1), d, h); this.ping(h.head, h.q.hp <= 0); return; }
    this.wound(h.q, G.d * far * (h.head ? 2.6 : 1), d, h.head, h); }
  ping(head, dead) { this.mark = dead ? 2 : head ? 1.5 : 1; this.markK = dead ? 'dead' : head ? 'head' : ''; if (head || dead) sfx('ping', dead ? 1.3 : 1); }
  wound(q, dmg, d, head, h) {
    const g = this.g; this.io.star(h?.x ?? q.x, h?.y ?? q.y + 1.2, h?.z ?? q.z, head); if (q.on) { q.on(dmg, head); this.ping(head, q.out); return; } q.hpMax ||= q.guard ? 62 : 34; if (q.hide) return; if (q.vil) g.villains.hurt(q, Math.min(46, dmg) * .62); else q.hp = (q.hp ?? q.hpMax) - (q.vip ? Math.min(70, dmg) : dmg); q.seen = 3; q.wind = q.swing = 0; if (q.foe) g.fight.rouse(); else g.crime(q.guard ? 1.1 : 1.3, true); const L = Math.hypot(d.x, d.z) || 1, x = d.x / L, z = d.z / L;
    if (q.hp <= 0) { q.ko = 1; q.shot = 1; knock(q, x * 4.5, z * 4.5); sfx('hit', .6); g.onKo?.(q); this.stage?.down?.(q); } else if (q.foe) { if (!q.vil && (q.kind !== 'boss' || head)) { q.mode = 'hurt'; q.t = .12; } q.vx = x * 2; q.vz = z * 2; } else if (!q.guard) scare(q, g.player.x, g.player.z); this.ping(head, q.hp <= 0); }
  panic(x, z, r) { for (const o of this.g.peds) if (!o.foe && !o.guard && Math.hypot(o.x - x, o.z - z) < r) scare(o, x, z); }
  pop(q) { if (q.off) return; q.off = 1; this.blast(q.x, q.y + .5, q.z, 6.5, 95, true); }
  blast(x, y, z, R, dmg, self, sea) { // 爆発。花火砲は色とりどり
    const g = this.g, P = this.io.puff, col = self ? [HOT, '#ff6b3a', '#6b625c'] : sea ? ['#eaffff', '#8fe8ff', '#38bcd8', '#c9f6ff', '#ffffff'] : ['#ff5fa2', '#ffd23f', '#4fd6c8', '#8fb4ff', '#ff7a4a']; for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, u = Math.random() * 1.6 - .5; P(x, y, z, { s: self ? 14 : 22, up: u * 9, g: 5, r: self ? .3 : .13, grow: self ? 1.5 : -.05, life: .5 + Math.random() * .6, c: col[i % col.length] }); } sfx('blast'); this.io.jolt(clamp(1.1 - Math.hypot(x - g.player.x, z - g.player.z) / 40, 0, .7)); this.panic(x, z, 40); g.beasts.noise(x, z);
    const f = q => Math.hypot(q.x - x, q.y + .8 - y, q.z - z); for (const q of [...g.peds, ...this.extras]) if (!q.ko && !q.out) { const d = f(q); if (d < R) { const v = V(q.x - x, 0, q.z - z); this.wound(q, dmg * (1 - d / R * .6), v, false); if (!q.on && !q.ko) knock(q, v.x / (d || 1) * 7, v.z / (d || 1) * 7); } } for (const b of g.beasts.list) if (b.hp > 0 && f(b) < R + 1) g.beasts.hit(b, dmg * .9, V(b.x - x, 0, b.z - z), b); for (const o of this.orbs) if (!o.off && f(o) < R) o.on({ u: o.r * .9 }, { boom: 1 }); for (const c of g.cars) { const d = f(c); if (d < R + 1.5 && c !== this.stage?.limo) { const a = c.type.armor || 1; c.hp -= (45 * (1 - d / (R + 2)) + 8) / a; if (a > 1) continue; c.vx += (c.x - x) / d * 7; c.vz += (c.z - z) / d * 7; c.vy = 3; if (c.mode === 'traffic' || c.mode === 'rural' || c.mode === 'parked') { c.wasDriven = c.mode !== 'parked'; c.mode = 'loose'; c.t = 0; } } }
    for (const b of this.barrels) if (!b.off && Math.hypot(b.x - x, b.z - z) < R * .8) { b.hp = 0; b.fuse = .18; } if (self && self !== 2) { const d = f(g.player); if (d < R * .8 && !g.perch && !g.ride) g.hurt(34 * (1 - d / R)); } }
  /* ---------- 撃ってくる相手 ---------- */
  foe(q, dt, busy) {
    const g = this.g, p = g.player; if (q.mode === 'brawl') { q.mode = 'gun'; q.st = 'go'; q.tm = Math.random() * .8; q.sd = Math.random() < .5 ? 1 : -1; } if (q.mode !== 'gun') return busy; q.t += dt; q.ph += q.v * dt * 2.4; if (q.al?.dn > 0 || q.al && !g.allies.L.includes(q.al)) q.al = null; const pp = q.al || p, T1 = q.rush || pp, dx = T1.x - q.x, dz = T1.z - q.z, D = Math.hypot(dx, dz) || 1, ox = q.x, oz = q.z; let vx = 0, vz = 0;
    q.h += angDiff(Math.atan2(dx, dz), q.h) * (1 - Math.exp(-9 * dt)); q.pose = q.rush ? '' : 'carry';
    if (q.rush) { if (D > .9) { vx = dx / D * q.sp; vz = dz / D * q.sp; } else q.at1 = (q.at1 || 0) + dt; } else {
      if ((q.lt = (q.lt ?? Math.random() * .3) - dt) < 0) { q.lt = .3; const o = V(q.x, q.y + 1.4, q.z), d = V(pp.x - q.x, pp.y + 1.1 - q.y - 1.4, pp.z - q.z), l = d.length(); d.divideScalar(l); q.los = this.wall(o, d, l)[0] >= l - .6; } q.tm -= dt;
      if (q.st === 'go') { const sp = q.los ? 2.2 : 3.8, a = q.los ? D > 26 ? .2 : D < 8 ? 2.4 : 1.5 : q.side > 0 ? 1.35 : 0; q.side = (q.side || 0) - dt; const c = Math.cos(a), s = Math.sin(a) * q.sd; vx = (dx / D * c - dz / D * s) * sp; vz = (dz / D * c + dx / D * s) * sp; if (q.los && q.tm <= 0 && D < 60 && busy < 2 + (this.stage?.w || 0) * .5 && g.state === 'play') { q.st = 'aim'; q.tm = q.slow || .75; busy++; } }
      else if (q.st === 'aim') { busy++; q.pose = 'gun'; q.aimP = Math.atan2(pp.y - q.y, D); this.seg({ x: q.x + dx / D * .7, y: q.y + 1.38, z: q.z + dz / D * .7 }, { x: q.x + dx * .9, y: lerp(q.y + 1.38, pp.y + 1.1, .9), z: q.z + dz * .9 }, q.al ? '#ff9a5a' : '#ff3b2a', .001, .012 + .02 * (1 - q.tm)); if (q.tm <= 0) { q.st = 'fire'; q.left = q.burst || 2; q.tm = 0; } }
      else { busy++; q.pose = 'gun'; q.aimP = Math.atan2(pp.y - q.y, D); if (q.tm <= 0) { q.tm = q.gun === 'smg' ? .1 : .24; const ok = q.los && Math.random() < clamp(.78 - D * .01, .25, .7) * (p.v > 5 ? .4 : p.v > 2 ? .7 : 1) * (p.car ? .6 : 1), o = { x: q.x + dx / D * .8, y: q.y + 1.38, z: q.z + dz / D * .8 }, m = () => (Math.random() - .5) * 2.4; sfx('shot', q.gun === 'smg' ? 1 : 0); this.io.puff(o.x, o.y, o.z, { s: .3, up: .1, r: .1, life: .08, c: '#ffe08a' }); this.seg(o, ok ? { x: pp.x, y: pp.y + 1.1, z: pp.z } : { x: pp.x + dx / D * 5 + m(), y: pp.y + 1.2 + m() * .5, z: pp.z + dz / D * 5 + m() }, '#ffb06a', .07, .025); if (ok && q.al) { if (!q.al.tough) g.allies.hurt(q.al, q, 4); } else if (ok && g.state === 'play') { this.io.jolt(.12); this.io.buzz(35); g.hurt(q.dmg || 7); } if (--q.left <= 0) { const A = g.allies.L.filter(a => a.gun && !(a.dn > 0) && Math.hypot(a.x - q.x, a.z - q.z) < 40); q.al = A.length && Math.random() < .5 ? A[Math.random() * A.length | 0] : null; q.st = 'go'; q.tm = 1.1 + Math.random() * 1.6; q.sd = Math.random() < .5 ? 1 : -1; } } } }
    q.x += vx * dt; q.z += vz * dt; for (const o of g.peds) if (o !== q && o.foe && !o.ko) { const ex = q.x - o.x, ez = q.z - o.z, e = Math.hypot(ex, ez); if (e < .8 && e > .01) { q.x += ex / e * (.8 - e) * .5; q.z += ez / e * (.8 - e) * .5; } } if (heightAt(q.x, q.z, q.y) - q.y > .7) { q.x = ox; q.z = oz; } if (pushOut(q, .32, q.y, {}) && (vx || vz)) { if (Math.hypot(q.x - ox, q.z - oz) < Math.hypot(vx, vz) * dt * .4) { q.side = 1.2; q.sd = Math.random() < .5 ? 1 : -1; } } q.y = heightAt(q.x, q.z, q.y); q.v = Math.hypot(vx, vz); return busy; }
  /* ---------- 毎フレーム ---------- */
  hold(dt) { // 決まった場所から撃つ間の立ち位置
    const p = this.g.player, f = this.g.perch, q = f.at(dt); p.x = q.x; p.y = q.y; p.z = q.z; p.v = p.vx = p.vz = p.vy = 0; p.h = this.g.camYaw; p.pose = ''; p.downT = p.down = 0; p.swim = false; p.climb = null; }
  step(dt, on) {
    const g = this.g, p = g.player, G = this.gun; this.cd -= dt; this.hot = Math.max(0, this.hot - dt); this.kickT = Math.max(0, this.kickT - dt * 7); this.want -= dt; if (this.rel > 0 && (this.rel -= dt) <= 0 && G) { this.ammo[this.eq] = this.cap(); sfx('pin'); } const A = this.armed; if (!A && this.aiming) this.aiming = false; this.face = A && !p.car && !g.ride && !g.perch && (this.aiming || this.hot > 0);
    if (A && !g.ride && !g.perch && !p.car && !p.act && p.pose !== 'air') { if (this.face) { p.h += angDiff(g.camYaw, p.h) * (1 - Math.exp(-18 * dt)); p.pose = 'gun'; p.aimP = -g.camPitch; } else if (p.pose !== 'swim') p.pose = this.rel > 0 ? 'load' : 'carry'; } p.gk = A && !p.act ? this.eq : null; if (A && (on || this.want > 0)) this.fire();
    let busy = 0; for (const q of g.peds) if (q.gun && !q.ko) busy = this.foe(q, dt, busy);
    for (const b of this.barrels) if (b.fuse > 0 && (b.fuse -= dt) <= 0) this.pop(b);
    for (let i = this.shells.length - 1; i >= 0; i--) { const s = this.shells[i], v = Math.hypot(s.vx, s.vy, s.vz), d = V(s.vx / v, s.vy / v, s.vz / v), h = this.trace(V(s.x, s.y, s.z), d, v * dt + .05); s.t += dt; s.vy -= 7 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; this.io.puff(s.x, s.y, s.z, { s: .5, up: .3, r: .12, grow: .2, life: .4, c: s.G.sea ? '#c9f6ff' : s.t * 20 & 1 ? '#ffd23f' : '#ff7a4a' }); if (h.k !== 'none' || s.t > 2.6) { this.shells.splice(i, 1); this.blast(h.x, h.y, h.z, s.G.boom, s.G.d, false, s.G.sea); } } }
  /* ---------- 依頼の舞台 ---------- */
  begin(S) { const st = STAGES[S.kind]; this.finish(); this.stage = { S, st, t: 0, w: 0 }; const L = S.lend; if (L && !this.bag.own.some(k => GUNS[k].m === GUNS[L].m)) this.lend = [L]; this.only = S.fit ? this.list().filter(k => S.fit.includes(GUNS[k].m)) : null; if (S.fit) { const b = this.only.at(-1); if (!this.only.includes(this.eq)) this.equip(b, true); } else if (this.list().length) { const f = L && this.list().filter(k => GUNS[k].m === GUNS[L].m).at(-1); if (!this.eq || f && GUNS[L].m === 'shot') this.equip(f || this.list().at(-1), true); } this.io.through(() => { if (this.stage?.S === S) st.start(this.g, this, this.stage); }); }
  tick(S, dt) { const s = this.stage; if (!s || s.S !== S) return '持ち場を離れた'; s.t += dt; const r = s.st.tick(this.g, this, s, dt); if (r === true) { this.finish(); return true; } return r; }
  finish() { const s = this.stage; this.g.quiet = false; if (!s) return; this.stage = null; this.lend = []; this.only = null; if (this.eq && !this.bag.own.includes(this.eq)) this.equip(null, true); this.aiming = false; this.orbs.length = 0; const g = this.g, f = () => { s.st.end?.(g, this, s); this.extras.length = 0; this.dome.visible = false; }; if (g.state === 'play' && s.st.fade) this.io.through(f); else f(); }
  rideOver() { this.stage?.over ? this.stage.over() : 0; }
  /* ---------- 見た目 ---------- */
  render(list, dt, cam) {
    const n = {}, put = (k, m) => { const G = GUNS[k] || GUNS.pistol, o = this.mesh[G.m], i = n[G.m] = (n[G.m] ?? -1) + 1; if (i >= 20) return; o.setMatrixAt(i, m); o.setColorAt(i, C.set(G.tint || '#ffffff')); }; const R = this.R ||= new T.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, -.27, .02);
    for (const a of list) if (a.gk && a.hand) put(a.gk, M.multiplyMatrices(a.hand, R));
    if (this.first && this.armed && !this.scoped) { const k = this.kickT, l = this.rel > 0 ? Math.sin(clamp(1 - this.rel / this.gun.rel, 0, 1) * Math.PI) : 0; put(this.eq, M.compose(P0.set(this.aiming ? .035 : .17, -.17 - l * .2, -.42 + k * .06).applyQuaternion(cam.quaternion).add(cam.position), Q.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(k * .12 - l * .7, Math.PI, 0))), this.sm ||= V(.72, .72, .72))); }
    for (const k in this.mesh) { const o = this.mesh[k]; o.count = Math.min(20, (n[k] ?? -1) + 1); o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; }
    let i = 0; for (let q = this.segs.length - 1; q >= 0; q--) { const s = this.segs[q], d = P0.copy(s.b).sub(s.a), l = d.length(); if (l > .01 && i < 60) { Q.setFromUnitVectors(Z, d.divideScalar(l)); const w = s.w * Math.max(.4, s.t / s.l); this.lines.setMatrixAt(i, M.compose(V().copy(s.a).add(s.b).multiplyScalar(.5), Q, V(w, w, l))); this.lines.setColorAt(i++, C.set(s.c)); } s.t -= dt; if (s.t <= 0) this.segs.splice(q, 1); } this.lines.count = i; this.lines.instanceMatrix.needsUpdate = this.lines.instanceColor.needsUpdate = true;
    i = 0; for (const b of this.barrels) if (!b.off) this.drum.setMatrixAt(i++, M.makeTranslation(b.x, b.y, b.z)); this.drum.count = i; this.drum.instanceMatrix.needsUpdate = true; }
  hud() {
    const A = this.armed, G = this.gun, s = this.scoped, m = this.marks, put = (k, v, f) => { if (m[k] !== v) { m[k] = v; f(v); } }; const K = this.g.tanks.on; put('x', A && !s || !!K, v => this.xh.hidden = !v); if (K) put('w', 9, v => this.xh.style.setProperty('--w', v + 'px')); put('s', A && s && this.fov < 40 || K && this.g.tanks.fov < 40, v => $('scope').hidden = !v); put('a', K ? this.g.tanks.state : A ? `${G.name}  ${this.rel > 0 ? '込め直し…' : this.ammo[this.eq] + ' / ' + this.cap()}` : '', v => { $('ammo').hidden = !v; $('ammo').textContent = v; });
    if (A) { const w = Math.round(6 + (G.sp * (this.aiming ? .45 : 1) * 620 + this.kickT * 8) * (this.has('shades') ? .6 : 1)); put('w', w, v => this.xh.style.setProperty('--w', v + 'px')); } this.mark = Math.max(0, this.mark - .06); put('h', this.mark > 0 ? this.markK || 'hit' : '', v => $('hitm').className = v); }
}
