// 👊 ベルトスクロール・アクション: walk right through the streets and beat up the gang, with a partner.
// Side view with a depth band (x = along the street, z = depth). Sizes are in u = hip height / 0.9.
import { bdmg } from './boost.js';
import * as THREE from 'three';
import { clone as skelClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { sfx, unlockAudio, isMuted, setMuted } from './sfx.js';
import { music } from './music.js';
import { BATTLE_MOTIONS as BM, FG } from './actions.js';
import { MOTIONS, stand, smooth } from './motions.js';
import { BRAWL_STORY } from './brawlStory.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const $ = (id) => document.getElementById(id);
const M = (id) => MOTIONS.find((m) => m.id === id) || MOTIONS[0];

// quick-blend copies of motions for snappy attacks
const fastCache = new Map();
const fast = (m, blend = 0.06) => {
  const k = `${m.id}:${blend}`;
  if (!fastCache.has(k)) fastCache.set(k, { ...m, blendIn: blend });
  return fastCache.get(k);
};

// ---------- extra motions: attacks behind you ----------
const BACK_ELBOW = {
  id: 'bs_backElbow',
  label: '',
  icon: '',
  fn(P, t) {
    stand(P, t);
    const k = smooth(clamp01(t / 0.12)) * (1 - smooth(clamp01((t - 0.3) / 0.15)));
    P.set('spine', 0.05, -0.55 * k, 0);
    P.set('chest', 0, -0.3 * k, 0);
    P.set('head', 0, -1.0 * k, 0);
    P.set('rightUpperArm', 0.9 * k, -0.2 * k, 1.05 - 0.2 * k);
    P.set('rightLowerArm', 0, 2.1 * k, 0);
    P.set('leftUpperArm', -0.3, -0.6, -0.9);
    P.set('leftLowerArm', 0, -1.4, 0);
    P.set('leftUpperLeg', -0.2, 0, 0.1);
    P.set('rightUpperLeg', 0.15, 0, -0.1);
    P.hand('both', 'fist');
    P.face('angry', 0.8);
  },
};
const BACK_KICK = {
  id: 'bs_backKick',
  label: '',
  icon: '',
  fn(P, t) {
    stand(P, t);
    const k = smooth(clamp01(t / 0.14)) * (1 - smooth(clamp01((t - 0.32) / 0.15)));
    P.set('spine', -0.45 * k, 0, 0);
    P.set('head', -0.2 * k, -0.9 * k, 0);
    P.set('rightUpperLeg', 1.3 * k, 0, 0);
    P.set('rightLowerLeg', 0.15 * k, 0, 0);
    P.set('rightFoot', -0.3 * k, 0, 0);
    P.set('leftUpperLeg', -0.25 * k, 0, 0);
    P.set('leftLowerLeg', 0.3 * k, 0, 0);
    P.set('leftUpperArm', -0.4 * k, -0.3, -1.0);
    P.set('rightUpperArm', -0.4 * k, 0.3, 1.0);
    P.hand('both', 'fist');
    P.face('angry', 0.8);
  },
};

// ---------- moves ----------
// t = hit time (or multi = times), dur = length, dmg, range (in u), knock = knock down
const COMBO = [
  { m: FG.st_LP, dur: 0.3, t: 0.1, dmg: 5, range: 1.05 },
  { m: FG.st_MP, dur: 0.36, t: 0.14, dmg: 6, range: 1.1 },
  { m: FG.st_HP, dur: 0.5, t: 0.22, dmg: 9, range: 1.2 },
  { m: FG.st_HK, dur: 0.62, t: 0.3, dmg: 13, range: 1.4, knock: true },
];
const PIPE = [
  { m: FG.st_MP, dur: 0.42, t: 0.18, dmg: 12, range: 1.55 },
  { m: FG.st_HP, dur: 0.5, t: 0.22, dmg: 14, range: 1.6 },
  { m: FG.st_HP, dur: 0.6, t: 0.26, dmg: 18, range: 1.7, knock: true },
];
const MOVES = {
  jumpKick: { m: FG.j_HK, dur: 0.55, t: 0.18, dmg: 12, range: 1.35, knock: true },
  jumpElbow: { m: FG.j_HP, dur: 0.5, t: 0.2, dmg: 11, range: 1.1, knock: true },
  dashKick: { m: BM.dashkick, dur: 0.7, t: 0.3, dmg: 14, range: 1.5, knock: true, advance: 3.2 },
  knee: { m: FG.st_LK, dur: 0.32, t: 0.12, dmg: 6, range: 0.9 },
  backElbow: { m: BACK_ELBOW, dur: 0.45, t: 0.13, dmg: 9, range: 1.15, back: true },
  backKick: { m: BACK_KICK, dur: 0.48, t: 0.15, dmg: 11, range: 1.3, back: true, knock: true },
};
// specials: [neutral, forward] for star levels 1..3 — they grow flashier as you level up
const SPECIALS = {
  around: [
    { name: '旋風脚', m: FG.tatsu, dur: 1.0, multi: [0.25, 0.5, 0.75], dmg: 11, range: 1.7, knock: true, around: true },
    { name: '大旋風脚', m: FG.tatsu, dur: 1.1, multi: [0.2, 0.4, 0.6, 0.8], dmg: 14, range: 2.3, knock: true, around: true, ring: 1 },
    { name: '天翔・大旋風', m: FG.tatsu, dur: 1.25, multi: [0.2, 0.38, 0.56, 0.74, 1.0], dmg: 16, range: 3.0, knock: true, around: true, ring: 2, blast: true },
  ],
  forward: [
    { name: '昇龍拳', m: FG.shoryu, dur: 0.95, multi: [0.14, 0.3], dmg: 14, range: 1.35, knock: true, rise: true },
    { name: '気功弾', m: FG.fireball, dur: 0.85, ball: 0.3, dmg: 28, range: 0, ballSize: true },
    { name: '真・気功波', m: FG.super, dur: 1.9, beam: [0.6, 0.75, 0.9, 1.05, 1.2, 1.35], dmg: 12, range: 11, cutin: true },
  ],
};
// 流派 (style): which specials you get. kenpo = the classic set above.
//   stun: enemies freeze in place (s) · freeze: frozen solid, the next hit shatters for double damage
//   bolts: lightning strikes ahead · ice: icicles along the ground · wall: an ice wall that stops projectiles
//   clone: shadow copies on the next lanes copy your attacks · blink: warp behind enemies and strike
const STYLES = {
  kenpo: { name: '拳法', icon: '👊', desc: 'バランス型。回転蹴りと、気の弾・ビーム', around: SPECIALS.around, forward: SPECIALS.forward },
  rai: {
    name: '雷', icon: '⚡', desc: '敵をしびれさせて止める。前方は突進と落雷',
    around: [
      { name: '放電', m: BM.special, dur: 0.8, multi: [0.3, 0.5], dmg: 8, range: 2.1, around: true, stun: 1.6, ring: 1, ringColor: 0xffe040, spark: 'rai' },
      { name: '大放電', m: BM.special, dur: 0.9, multi: [0.25, 0.45, 0.65], dmg: 9, range: 2.7, around: true, stun: 2.0, ring: 2, ringColor: 0xffe040, spark: 'rai' },
      { name: '雷神陣', m: BM.special, dur: 1.1, multi: [0.2, 0.4, 0.6, 0.85], dmg: 11, range: 3.3, around: true, stun: 2.4, ring: 2, ringColor: 0xfff080, spark: 'rai', boltsAround: 0.5, blast: true },
    ],
    forward: [
      { name: '稲妻突き', m: BM.dashkick, dur: 0.7, multi: [0.15, 0.35], dmg: 10, range: 1.6, reachBack: 1.6, advance: 6, stun: 1.2, trail: 0xffe040, spark: 'rai' },
      { name: '迅雷突き', m: BM.dashkick, dur: 0.8, multi: [0.12, 0.3, 0.48], dmg: 10, range: 1.8, reachBack: 2.4, advance: 8.5, stun: 1.5, trail: 0xffe040, spark: 'rai' },
      { name: '三連落雷', m: FG.fireball, dur: 1.3, dmg: 0, range: 0, bolts: [[0.35, 2.2], [0.6, 4.2], [0.85, 6.2]], boltDmg: 24, cutin: true },
    ],
  },
  kori: {
    name: '氷', icon: '❄', desc: '凍らせてから殴ると砕けて大ダメージ。氷の壁で飛び道具も防ぐ',
    around: [
      { name: '冷気の輪', m: BM.special, dur: 0.8, multi: [0.35], dmg: 6, range: 2.1, around: true, freeze: 2.2, ring: 1, ringColor: 0x80e0ff },
      { name: '氷結陣', m: BM.special, dur: 0.9, multi: [0.3, 0.55], dmg: 7, range: 2.7, around: true, freeze: 2.8, ring: 2, ringColor: 0x80e0ff },
      { name: '氷華繚乱', m: BM.special, dur: 1.1, multi: [0.25, 0.5, 0.8], dmg: 8, range: 3.3, around: true, freeze: 3.4, ring: 2, ringColor: 0xc0f4ff, blast: true },
    ],
    forward: [
      { name: '氷柱走り', m: FG.fireball, dur: 0.8, dmg: 0, range: 0, ice: { t: 0.3, lanes: [0], dmg: 12, freeze: 2.4 } },
      { name: '氷柱三連', m: FG.fireball, dur: 0.85, dmg: 0, range: 0, ice: { t: 0.3, lanes: [-0.9, 0, 0.9], dmg: 12, freeze: 2.8 } },
      { name: '氷壁・氷柱', m: FG.super, dur: 1.2, dmg: 0, range: 0, ice: { t: 0.55, lanes: [-0.9, 0, 0.9], dmg: 14, freeze: 3.2 }, wall: 6, cutin: true },
    ],
  },
  kage: {
    name: '影', icon: '🌙', desc: '分身がとなりの列で同じ攻撃。瞬間移動で敵の背後をとる（タテガードに強い）',
    around: [
      { name: '分身', m: BM.guard, dur: 0.6, dmg: 0, range: 0, clone: { n: 1, dur: 7 } },
      { name: '二重分身', m: BM.guard, dur: 0.6, dmg: 0, range: 0, clone: { n: 2, dur: 8 } },
      { name: '影分身・極', m: BM.guard, dur: 0.7, dmg: 0, range: 0, clone: { n: 2, dur: 11, power: 0.8 } },
    ],
    forward: [
      { name: '瞬身', m: FG.st_HK, dur: 0.6, dmg: 0, range: 0, blink: [0.12], blinkDmg: 18 },
      { name: '瞬身・二連', m: FG.st_HK, dur: 0.9, dmg: 0, range: 0, blink: [0.12, 0.45], blinkDmg: 16 },
      { name: '影渡り', m: FG.st_HK, dur: 1.5, dmg: 0, range: 0, blink: [0.15, 0.45, 0.75, 1.05], blinkDmg: 16, cutin: true },
    ],
  },
};
export const BRAWL_STYLES = Object.entries(STYLES).map(([id, st]) => ({ id, name: st.name, icon: st.icon, desc: st.desc }));
const STAR_EXP = [0, 10, 26];
// dash attacks level up on their own: land them to grow them (👟1..3)
const DASH = [
  { name: 'ダッシュキック', m: BM.dashkick, dur: 0.7, t: 0.3, dmg: 14, range: 1.5, knock: true, advance: 3.2, dash: 1 },
  { name: '疾風キック', m: BM.dashkick, dur: 0.75, multi: [0.2, 0.42], dmg: 11, range: 1.7, knock: true, advance: 4.2, dash: 2, trail: 0x80c0ff },
  { name: '烈風・突進脚', m: BM.dashkick, dur: 0.85, multi: [0.14, 0.28, 0.42, 0.58], dmg: 9, range: 1.9, knock: true, advance: 5.4, dash: 3, trail: 0xffb030, blast: true, ring: 2 },
];
const DASH_EXP = [0, 6, 16];

// ---------- stages ----------
// A section can be more than "beat everyone up" (so a stage never feels the same all the way through):
//   enemies: 'punk' | { t: 'bruiser', elite: '名前' }  (elite = a named mid-boss: tougher, drops food)
//   ambush: 'side' (from both sides at once) | 'drop' (they jump down from above)
//   hazard: { kind: 'car' | 'crate' | 'vent', every } — a stage gimmick that hurts enemies too
//   bonus: { time, n } — no enemies: smash n crates before the time runs out
//   wall: { to, speed } — a wall closes in from behind and the screen scrolls on its own
// stage: theme ('city' | 'site' | 'factory' | 'park'), vehicle {name, color}, vent color, belts [[x0, x1, speed]]
export const BRAWL_STAGES = [
  {
    id: 'street',
    name: 'ステージ1　ネオン横丁',
    sky: 0x101830,
    fog: 0x101830,
    ground: '#3a3d46',
    walk: '#6a6560',
    facade: ['#4a3a5a', '#3a4a5a', '#5a4a3a', '#3a3a4a'],
    neon: ['BAR', 'ラーメン', 'GAME', 'カラオケ', '24H', 'コロッケ'],
    vehicle: { name: '暴走スクーター', color: 0xe04060, len: 1.6 },
    length: 76,
    sections: [
      { at: 10, enemies: ['punk', 'punk'] },
      { at: 24, enemies: ['punk', 'kicker', 'punk'] },
      { at: 40, enemies: ['kicker', 'punk', 'kicker', 'punk'], ambush: 'side' },
      { at: 56, enemies: ['punk', { t: 'bruiser', elite: '商店街の番長' }, 'punk'], hazard: { kind: 'car', every: 6 } },
      { at: 70, boss: { kind: 'robot', name: '用心棒ロボ ガンテツ' }, enemies: ['punk', 'punk'] },
    ],
    drums: [6, 18, 31, 47, 62],
  },
  {
    id: 'dock',
    name: 'ステージ2　港の倉庫街',
    sky: 0x0c1c28,
    fog: 0x0c1c28,
    ground: '#4a4a44',
    walk: '#5a5a52',
    facade: ['#6a3a2a', '#2a4a6a', '#3a6a3a', '#7a6a2a'],
    neon: ['WAREHOUSE', '第3倉庫', 'DANGER', '関係者以外'],
    vehicle: { name: 'フォークリフト', color: 0xf0b020, len: 2.2 },
    length: 84,
    sections: [
      { at: 10, enemies: ['punk', 'thrower'] },
      { at: 26, enemies: ['bruiser', 'punk', 'punk'], hazard: { kind: 'car', every: 5.5 } },
      { at: 42, enemies: ['kicker', 'thrower', 'punk', 'thrower'], hazard: { kind: 'crate', every: 4.5 } },
      { at: 58, enemies: [], bonus: { time: 14, n: 8 } },
      { at: 66, enemies: ['kicker', { t: 'thrower', elite: '投げ屋のビンジロー' }, 'punk', 'punk'], ambush: 'side' },
      { at: 78, boss: { kind: 'model', name: '倉庫の親分' }, enemies: ['kicker', 'punk'] },
    ],
    drums: [8, 20, 36, 52, 70],
  },
  {
    id: 'roof',
    name: 'ステージ3　アジトの屋上',
    sky: 0x2a1830,
    fog: 0x2a1830,
    ground: '#55505a',
    walk: '#6a6470',
    facade: ['#3a2a4a', '#4a2a3a', '#2a2a4a'],
    neon: ['逆襲団', 'HQ', 'ぷにぷに万歳', 'VIP'],
    vent: 0xd8e8ff,
    length: 90,
    sections: [
      { at: 10, enemies: ['punk', 'shield', 'punk'] },
      { at: 28, enemies: ['bruiser', 'shield', 'thrower'], hazard: { kind: 'vent', every: 4 } },
      { at: 46, enemies: ['kicker', 'kicker', 'kicker', 'punk'], ambush: 'drop' },
      { at: 64, enemies: ['bruiser', 'thrower', { t: 'shield', elite: '鉄壁のカタイ' }, 'punk', 'punk'] },
      { at: 84, boss: { kind: 'model', name: '最強の番人' }, enemies: ['bruiser', 'kicker'] },
    ],
    drums: [6, 22, 38, 56, 74],
  },
  {
    id: 'site',
    name: 'ステージ4　夜の工事現場',
    theme: 'site',
    sky: 0x141a22,
    fog: 0x141a22,
    ground: '#5a4c3a',
    walk: '#6a6050',
    facade: ['#3a3a40', '#4a4030', '#30343a'],
    neon: ['工事中', '安全第一', 'ご安全に', '立入禁止', 'ぷにぷにランド建設予定地'],
    vehicle: { name: 'ダンプカー', color: 0xe0a020, len: 3 },
    length: 100,
    sections: [
      { at: 10, enemies: ['punk', 'shield', 'thrower'] },
      { at: 26, enemies: ['kicker', 'punk', 'bruiser', 'punk'], hazard: { kind: 'crate', every: 3.8 } },
      { at: 42, enemies: [], bonus: { time: 13, n: 9 } },
      { at: 50, enemies: ['thrower', 'thrower', 'shield', 'kicker'], ambush: 'drop', hazard: { kind: 'car', every: 6 } },
      { at: 68, enemies: ['punk', { t: 'bruiser', elite: '鉄骨のテツ' }, 'shield', 'punk'], hazard: { kind: 'crate', every: 4.2 } },
      { at: 94, boss: { kind: 'robot', name: '現場監督ロボ ドカタン' }, enemies: ['shield', 'thrower'] },
    ],
    drums: [6, 20, 36, 60, 82],
  },
  {
    id: 'factory',
    name: 'ステージ5　ぷにぷに工場',
    theme: 'factory',
    sky: 0x1a1420,
    fog: 0x1a1420,
    ground: '#4a4650',
    walk: '#5a5462',
    facade: ['#4a4a58', '#3a4250', '#50404a'],
    neon: ['ぷにぷに', '製造ライン', '品質第一', 'ぷるぷる注意', '検品中'],
    vent: 0xff9a50,
    belts: [[20, 34, 1.8], [56, 70, -2.2], [104, 116, 2.4]],
    length: 124,
    sections: [
      { at: 12, enemies: ['punk', 'kicker', 'thrower'] },
      { at: 30, enemies: ['shield', 'kicker', 'punk', 'thrower'], hazard: { kind: 'vent', every: 3.6 } },
      { at: 46, enemies: ['kicker', 'punk', 'bruiser', 'thrower', 'punk'], wall: { to: 84, speed: 1.7 } },
      { at: 92, enemies: ['punk', 'punk', 'kicker', 'kicker', 'thrower'], ambush: 'side' },
      { at: 108, enemies: ['shield', { t: 'kicker', elite: '検品係ケリコ' }, 'thrower'], hazard: { kind: 'vent', every: 3.2 } },
      { at: 118, boss: { kind: 'model', name: 'ぷにぷに工場長' }, enemies: ['shield', 'thrower'] },
    ],
    drums: [8, 26, 40, 88, 100],
  },
  {
    id: 'park',
    name: 'ステージ6　夜の遊園地',
    theme: 'park',
    sky: 0x1a0c2a,
    fog: 0x1a0c2a,
    ground: '#4a3a52',
    walk: '#6a5070',
    facade: ['#7a3a5a', '#3a5a7a', '#7a6a3a', '#4a3a7a'],
    neon: ['ぷにぷにランド', 'わたあめ', 'コーヒーカップ', 'お化け屋敷', 'ようこそ'],
    vehicle: { name: 'パレードカー', color: 0xff70c0, len: 3 },
    vent: 0xffd040,
    length: 116,
    sections: [
      { at: 10, enemies: ['punk', 'kicker', 'thrower', 'punk'], ambush: 'drop' },
      { at: 26, enemies: ['shield', 'shield', 'thrower', 'kicker'], hazard: { kind: 'vent', every: 3.5 } },
      { at: 42, enemies: ['bruiser', 'kicker', 'punk', 'thrower', 'punk'], hazard: { kind: 'car', every: 5.5 } },
      { at: 58, enemies: [], bonus: { time: 12, n: 10 } },
      { at: 66, enemies: [{ t: 'bruiser', elite: 'ぷにぷに四天王 ドスコイ' }, { t: 'kicker', elite: 'ぷにぷに四天王 ハヤテ' }, 'punk'], ambush: 'side' },
      { at: 84, enemies: ['thrower', 'shield', 'kicker', 'bruiser', 'punk'], ambush: 'drop', hazard: { kind: 'vent', every: 3.2 } },
      { at: 108, boss: { kind: 'model', name: 'ぷにぷに総帥', final: true }, enemies: ['shield', 'kicker'] },
    ],
    drums: [6, 22, 38, 54, 80, 100],
  },
];

// enemy attack patterns. seq: motion changes during the attack (for model enemies)
const ATK = {
  punch: { dur: 0.75, hits: [0.35], dmg: 6, range: 1.0, seq: [[0, FG.st_HP]] },
  combo: { dur: 1.0, hits: [0.25, 0.5, 0.78], dmg: 4, range: 1.05, seq: [[0, FG.st_LP], [0.33, FG.st_MP], [0.62, FG.st_HP]], lastKnock: false },
  sweep: { dur: 0.85, hits: [0.36], dmg: 8, range: 1.3, knock: true, low: true, seq: [[0, FG.cr_HK]] },
  dash: { dur: 1.0, hits: [0.55], dmg: 10, range: 1.3, knock: true, move: [0.3, 0.75, 6], seq: [[0, BM.dashkick]] },
  jump: { dur: 1.0, hits: [0.5, 0.65], dmg: 11, range: 1.2, knock: true, leap: true, seq: [[0, BM.air], [0.35, FG.j_HK]] },
  spin: { dur: 0.9, hits: [0.38], dmg: 10, range: 1.45, knock: true, seq: [[0, FG.st_HK]] },
  heavy: { dur: 1.0, hits: [0.5], dmg: 18, range: 1.2, knock: true, seq: [[0, FG.st_HP]] },
  charge: { dur: 1.2, hits: [0.4, 0.55, 0.7, 0.85, 1.0], dmg: 14, range: 1.0, knock: true, move: [0.3, 1.05, 6.5], once: true, seq: [[0, BM.guard], [0.3, M('run')]] },
  hug: { dur: 0.9, hits: [0.35], dmg: 0, range: 0.95, hug: true, seq: [[0, BM.throw]] },
  upper: { dur: 0.8, hits: [0.33], dmg: 14, range: 1.0, knock: true, seq: [[0, BM.upper]] },
  shoryu: { dur: 1.0, hits: [0.15, 0.3], dmg: 9, range: 1.15, knock: true, seq: [[0, FG.shoryu]] },
  tatsu: { dur: 1.15, hits: [0.3, 0.52, 0.74], dmg: 6, range: 1.3, knock: true, move: [0.15, 0.95, 3], seq: [[0, FG.tatsu]] },
  ball: { dur: 0.9, hits: [], ball: 0.3, dmg: 12, seq: [[0, FG.fireball]] },
  super: { dur: 2.1, hits: [], beam: [0.65, 0.85, 1.05, 1.25, 1.45], dmg: 7, range: 11, seq: [[0, FG.super]] },
  toss: { dur: 0.8, hits: [], ball: 0.35, bottle: true, dmg: 8, seq: [[0, FG.fireball]] },
};
const ENEMY = {
  punk: { name: 'チンピラロボ', hp: 38, speed: 1.5, scale: 1, color: 0xc0392b, range: 1.0, score: 100, moves: ['punch', 'combo', 'combo', 'sweep'] },
  kicker: { name: 'ケリタロウ', hp: 34, speed: 2.4, scale: 0.95, color: 0x2a7ab8, range: 1.3, score: 150, moves: ['spin', 'dash', 'jump', 'sweep'] },
  thrower: { name: 'ナゲール', hp: 30, speed: 1.7, scale: 0.95, color: 0x3a9a4a, range: 1.0, score: 200, keep: 3.6, moves: ['toss', 'toss', 'punch'] },
  shield: { name: 'タテガード', hp: 60, speed: 1.1, scale: 1.1, color: 0x5a6a7a, range: 1.1, score: 250, shield: true, moves: ['punch', 'heavy', 'charge'] },
  bruiser: { name: 'デカマッチョ', hp: 90, speed: 1.0, scale: 1.3, color: 0x8a5a2a, range: 1.15, score: 300, moves: ['heavy', 'charge', 'hug', 'heavy'] },
  boss: { name: 'BOSS', hp: 260, speed: 1.45, scale: 1.45, color: 0x6a2a8a, range: 1.3, score: 3000, moves: ['combo', 'upper', 'shoryu', 'tatsu', 'heavy', 'dash'] },
};
const TYPES = [
  ['punk', 'チンピラ'],
  ['kicker', 'ケリタロウ'],
  ['bruiser', 'デカマッチョ'],
];

const LINES = {
  hit: ['いたっ！', 'やったなー！', 'うっ…！'],
  item: ['いただきまーす！', 'おいしい！ 元気出た！'],
  weapon: ['いいもの拾った！', 'これで殴っちゃう！'],
  clear: ['ステージクリア！', '楽勝、楽勝！'],
  go: ['こっちだね！', 'どんどん行くよ！'],
  star: ['技が冴えてきた！', 'なんだか強くなった気がする！'],
  hug: ['はなしてー！', 'ぐ、ぐるじい…！'],
};
const BUDDY_LINES = {
  go: ['先に行くよ！', 'まだまだ！', 'ナイス！'],
  special: ['いっくよー！', 'まとめて吹き飛べ！'],
  down: ['いたた…すぐ戻る！', 'ちょっと休憩…'],
  back: ['おまたせ！', '復活！'],
  help: ['今助ける！', 'その手を離して！'],
};
const ENEMY_LINES = {
  enter: ['なんだぁ？', 'ここは通さねぇ！', 'やっちまえ！', '二人まとめてかかってこい！'],
  ko: ['ぐえっ', 'お、覚えてろ～', 'ばたんきゅ～'],
  boss: ['よくここまで来たな！', 'オレが相手だ！'],
  bossKo: ['ま、参った…', 'ぷにぷにに栄光あれ…がくっ'],
  super: ['これで終わりだ！', '必殺…！'],
};

// ---------- robot thug ----------
function thugMesh(type, u) {
  const d = ENEMY[type];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const jacket = new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.6, metalness: 0.2 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.6, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6 });
  const eye = new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0xff3030, emissiveIntensity: 1.4 });
  const box = (w, h, dd, x, y, z, m, parent) => {
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), m);
    mm.position.set(x, y, z);
    parent.add(mm);
    return mm;
  };
  const torso = new THREE.Group();
  torso.position.y = 0.95;
  body.add(torso);
  box(0.5, 0.6, 0.32, 0, 0.3, 0, jacket, torso);
  const head = new THREE.Group();
  head.position.y = 0.72;
  torso.add(head);
  box(0.3, 0.3, 0.3, 0, 0.12, 0, metal, head);
  box(0.24, 0.06, 0.02, 0, 0.15, 0.16, eye, head);
  if (type === 'punk') box(0.08, 0.18, 0.32, 0, 0.34, 0, new THREE.MeshStandardMaterial({ color: 0xff5ac8 }), head); // mohawk
  if (type === 'kicker') box(0.34, 0.06, 0.34, 0, 0.3, 0, new THREE.MeshStandardMaterial({ color: 0xffffff }), head); // headband
  if (type === 'thrower') box(0.36, 0.08, 0.4, 0, 0.3, 0.04, new THREE.MeshStandardMaterial({ color: 0xf0e040 }), head); // cap
  if (type === 'shield') {
    const sm = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 0.7, roughness: 0.3 });
    box(0.62, 0.8, 0.06, 0, 0.25, 0.32, sm, torso);
    box(0.5, 0.06, 0.07, 0, 0.3, 0.355, new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0x804000 }), torso);
  }
  const limb = (x, y, len, w, m, parent) => {
    const piv = new THREE.Group();
    piv.position.set(x, y, 0);
    box(w, len, w, 0, -len / 2, 0, m, piv);
    parent.add(piv);
    return piv;
  };
  const armL = limb(0.32, 0.55, 0.6, 0.14, jacket, torso);
  const armR = limb(-0.32, 0.55, 0.6, 0.14, jacket, torso);
  box(0.16, 0.16, 0.16, 0, -0.62, 0, metal, armL);
  box(0.16, 0.16, 0.16, 0, -0.62, 0, metal, armR);
  const legL = limb(0.13, 0.95, 0.92, 0.17, dark, body);
  const legR = limb(-0.13, 0.95, 0.92, 0.17, dark, body);
  root.scale.setScalar(u * d.scale);
  return { obj: root, body, parts: { torso, head, armL, armR, legL, legR } };
}

// ---------- scenery ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildScenery(st, u, root) {
  const L = st.length * u;
  // road + sidewalk
  const road = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = st.ground;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      c.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
      c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(0, h * 0.85, w * 0.5, 6);
  });
  road.wrapS = road.wrapT = THREE.RepeatWrapping;
  road.repeat.set(L / (4 * u), 3);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(L + 40 * u, 12 * u), new THREE.MeshStandardMaterial({ map: road, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(L / 2, 0, 1 * u);
  root.add(ground);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(L + 40 * u, 0.15 * u, 2.2 * u), new THREE.MeshStandardMaterial({ color: st.walk, roughness: 0.9 }));
  walk.position.set(L / 2, 0.075 * u, -3.4 * u);
  root.add(walk);
  // building facades with windows
  let x = -20 * u;
  let i = 0;
  while (x < L + 20 * u) {
    const w = rand(4, 7) * u;
    const h = rand(6, 11) * u;
    const col = st.facade[i % st.facade.length];
    const theme = st.theme || 'city';
    const tex = canvasTex(128, 256, (c, cw, ch) => {
      c.fillStyle = col;
      c.fillRect(0, 0, cw, ch);
      if (theme === 'factory') {
        // panels, pipes and warning stripes instead of windows
        for (let yy = 0; yy < ch; yy += 64) {
          c.fillStyle = 'rgba(0,0,0,0.25)';
          c.fillRect(0, yy, cw, 3);
        }
        for (let k = 0; k < 3; k++) {
          c.fillStyle = pick(['#8a8f98', '#a07040', '#6a7a6a']);
          c.fillRect(0, 40 + k * 55 + Math.random() * 10, cw, 9);
        }
        for (let xx = 0; xx < cw; xx += 16) {
          c.fillStyle = (xx / 16) % 2 ? '#e0b020' : '#222';
          c.fillRect(xx, ch - 52, 16, 12);
        }
        c.fillStyle = 'rgba(255,170,80,0.85)';
        c.fillRect(cw * 0.3, 18, cw * 0.4, 10);
        c.fillStyle = 'rgba(0,0,0,0.5)';
        c.fillRect(0, ch - 38, cw, 38);
        return;
      }
      if (theme === 'park') {
        // a festival stall: striped awning, lit counter
        const hue = pick(['#ff5a8a', '#5ac8ff', '#ffd040', '#8aff6a']);
        for (let xx = 0; xx < cw; xx += 16) {
          c.fillStyle = (xx / 16) % 2 ? hue : '#fff';
          c.fillRect(xx, ch - 110, 16, 26);
        }
        c.fillStyle = 'rgba(255,230,160,0.9)';
        c.fillRect(8, ch - 84, cw - 16, 40);
        for (let k = 0; k < 6; k++) {
          c.fillStyle = `hsl(${Math.random() * 360},80%,65%)`;
          c.beginPath();
          c.arc(16 + k * 19, ch - 64, 6, 0, TAU);
          c.fill();
        }
        c.fillStyle = 'rgba(0,0,0,0.5)';
        c.fillRect(0, ch - 38, cw, 38);
        return;
      }
      for (let yy = 20; yy < ch - 40; yy += 30) {
        for (let xx = 12; xx < cw - 20; xx += 28) {
          c.fillStyle = Math.random() < 0.45 ? `rgba(255,${200 + Math.random() * 55},${120 + Math.random() * 80},0.9)` : 'rgba(10,12,20,0.85)';
          c.fillRect(xx, yy, 16, 18);
        }
      }
      if (theme === 'site') {
        // scaffolding over the half-built walls
        c.strokeStyle = 'rgba(200,170,90,0.8)';
        c.lineWidth = 3;
        for (let yy = 10; yy < ch; yy += 40) {
          c.beginPath();
          c.moveTo(0, yy);
          c.lineTo(cw, yy);
          c.stroke();
        }
        for (let xx = 6; xx < cw; xx += 40) {
          c.beginPath();
          c.moveTo(xx, 0);
          c.lineTo(xx, ch);
          c.stroke();
        }
      }
      c.fillStyle = 'rgba(0,0,0,0.5)';
      c.fillRect(0, ch - 38, cw, 38);
    });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, theme === 'park' ? h * 0.45 : h, 3 * u), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    b.position.set(x + w / 2, (theme === 'park' ? h * 0.45 : h) / 2, -6 * u);
    root.add(b);
    // neon sign
    if (Math.random() < 0.7) {
      const text = pick(st.neon);
      const hue = pick(['#ff3cc8', '#3cf0ff', '#ffe03c', '#7cff5a', '#ff6a3c']);
      const nt = canvasTex(256, 64, (c, cw, ch) => {
        c.fillStyle = 'rgba(0,0,0,0.6)';
        c.fillRect(0, 0, cw, ch);
        c.font = 'bold 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = hue;
        c.shadowBlur = 16;
        c.fillStyle = hue;
        c.fillText(text, cw / 2, ch / 2 + 2);
        c.strokeStyle = hue;
        c.lineWidth = 3;
        c.strokeRect(3, 3, cw - 6, ch - 6);
      });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4 * u, 0.6 * u), new THREE.MeshBasicMaterial({ map: nt, transparent: true }));
      sign.position.set(x + w / 2, rand(2.6, 4) * u, -4.45 * u);
      root.add(sign);
    }
    x += w + rand(0, 0.6) * u;
    i++;
  }
  themeProps(st, u, root, L);
  // street lamps
  const pole = new THREE.MeshStandardMaterial({ color: 0x333840, metalness: 0.6 });
  const bulb = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xfff0c0, emissiveIntensity: 1.5 });
  for (let lx = 4 * u; lx < L; lx += 12 * u) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * u, 0.08 * u, 4 * u, 8), pole);
    p.position.set(lx, 2 * u, -2.6 * u);
    root.add(p);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.2 * u, 12, 8), bulb);
    bl.position.set(lx, 4 * u, -2.4 * u);
    root.add(bl);
  }
}

// big background pieces so each stage has its own skyline
function themeProps(st, u, root, L) {
  const theme = st.theme || 'city';
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  if (theme === 'site') {
    const yel = std(0xe0a020, { metalness: 0.4 });
    for (let x = 14 * u; x < L; x += 34 * u) {
      // a tower crane
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.5 * u, 16 * u, 0.5 * u), yel);
      mast.position.set(x, 8 * u, -10 * u);
      root.add(mast);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(12 * u, 0.4 * u, 0.4 * u), yel);
      jib.position.set(x + 3 * u, 16 * u, -10 * u);
      root.add(jib);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25 * u, 8, 6), std(0xff3030, { emissive: 0xff2020, emissiveIntensity: 2 }));
      lamp.position.set(x, 16.5 * u, -10 * u);
      root.add(lamp);
    }
    const cone = std(0xff7020);
    for (let x = 3 * u; x < L; x += 7 * u) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.22 * u, 0.6 * u, 10), cone);
      c.position.set(x + rand(-1, 1) * u, 0.45 * u, -3.1 * u);
      root.add(c);
    }
  } else if (theme === 'factory') {
    const pipe = std(0x8a8f98, { metalness: 0.7, roughness: 0.35 });
    for (const [y, r] of [[5.5, 0.35], [7.2, 0.22], [8.4, 0.5]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(r * u, r * u, L + 40 * u, 12), pipe);
      p.rotation.z = Math.PI / 2;
      p.position.set(L / 2, y * u, -4.6 * u);
      root.add(p);
    }
    const tank = std(0xc8b0d8, { metalness: 0.3 });
    for (let x = 10 * u; x < L; x += 26 * u) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(2 * u, 2 * u, 7 * u, 20), tank);
      t.position.set(x, 3.5 * u, -9 * u);
      root.add(t);
    }
  } else if (theme === 'park') {
    // a ferris wheel and a roller coaster rail far behind, strings of lights
    const wheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(9 * u, 0.18 * u, 8, 64), std(0xffffff, { emissive: 0xff70c0, emissiveIntensity: 0.8 }));
    wheel.add(rim);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1 * u, 9 * u, 0.1 * u), std(0xcccccc));
      sp.rotation.z = a;
      sp.position.set(Math.sin(-a) * 4.5 * u, Math.cos(a) * 4.5 * u, 0);
      wheel.add(sp);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9 * u, 0.9 * u, 0.9 * u), std(new THREE.Color().setHSL(k / 12, 0.7, 0.6), { emissive: new THREE.Color().setHSL(k / 12, 0.8, 0.3) }));
      cab.position.set(Math.sin(a) * 9 * u, Math.cos(a) * 9 * u, 0);
      wheel.add(cab);
    }
    wheel.position.set(L * 0.55, 11 * u, -16 * u);
    wheel.userData.spin = true;
    root.add(wheel);
    const bulbs = [0xff5a8a, 0x5ac8ff, 0xffd040, 0x8aff6a].map((c) => std(c, { emissive: c, emissiveIntensity: 1.6 }));
    for (let x = 0; x < L; x += 0.9 * u) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09 * u, 6, 4), bulbs[Math.floor(x / (0.9 * u)) % 4]);
      b.position.set(x, (4.2 + Math.sin((x / u) * 0.35) * 0.35) * u, -4.4 * u);
      root.add(b);
    }
  }
}

function itemMesh(kind, u) {
  const g = new THREE.Group();
  if (kind === 'meat') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0xa0522d }));
    m.scale.set(1.3, 0.9, 1);
    g.add(m);
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xfff8e8 }));
    bone.rotation.z = Math.PI / 2;
    bone.position.x = 0.28;
    g.add(bone);
  } else if (kind === 'apple') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe02020 })));
  } else if (kind === 'money') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe0b030, metalness: 0.6, roughness: 0.3 })));
  } else if (kind === 'pipe') {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.8, roughness: 0.3 }));
    p.rotation.z = Math.PI / 2;
    g.add(p);
  }
  g.position.y = 0.2;
  const wrap = new THREE.Group();
  wrap.add(g);
  wrap.scale.setScalar(u);
  return wrap;
}

function drumMesh(u) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0x2a6a3a, metalness: 0.5, roughness: 0.5 }));
  m.position.y = 0.45;
  g.add(m);
  for (const y of [0.2, 0.7]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.02, 6, 20), new THREE.MeshStandardMaterial({ color: 0x1a3a22 }));
    r.rotation.x = Math.PI / 2;
    r.position.y = y;
    g.add(r);
  }
  g.scale.setScalar(u);
  return g;
}

// ---------- the game ----------
export class Brawler {
  /** ctx: { scene, camera, controls, grid, fx, vrm(), hipsY(), baseRotY(), setMotion(m), react(kind,dur), libraryRecs(), loadModel(id), playerName(), setOrientation(mode), onExit() } */
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.g = null;
    this.input = { mx: 0, my: 0, dir: 0 };
    this.opts = { stage: 0, types: {}, double: false, buddy: null, boss: null };
    try {
      const o = JSON.parse(localStorage.getItem('vrmviewer.brawlOpts') || '{}');
      Object.assign(this.opts, o);
      if (!this.opts.types || typeof this.opts.types !== 'object' || Array.isArray(this.opts.types)) this.opts.types = {};
    } catch {
      /* ignore */
    }
    this.music = music;
    this.bindUI();
  }

  loadSave() {
    try {
      return { cleared: 0, best: 0, ...JSON.parse(localStorage.getItem('vrmviewer.brawlSave') || '{}') };
    } catch {
      return { cleared: 0, best: 0 };
    }
  }
  storeSave(sv) {
    try {
      localStorage.setItem('vrmviewer.brawlSave', JSON.stringify(sv));
    } catch {
      /* ignore */
    }
  }

  // ----- setup -----
  async openSetup() {
    const recs = await this.ctx.libraryRecs();
    const ids = new Set(recs.map((r) => r.id));
    for (const [t] of TYPES) if (this.opts.types[t] && !ids.has(this.opts.types[t])) this.opts.types[t] = null;
    if (this.opts.boss && !ids.has(this.opts.boss)) this.opts.boss = null;
    if (this.opts.buddy && !ids.has(this.opts.buddy)) this.opts.buddy = null;
    const save = this.loadSave();
    const card = (r, active, onClick, none = '🤖', noneLabel = 'ロボット') => {
      const b = document.createElement('button');
      b.className = 'sh-bcard' + (active ? ' active' : '');
      b.innerHTML = r && r.thumb ? `<img src="${r.thumb}" alt="">` : `<div class="sh-bico">${none}</div>`;
      const n = document.createElement('div');
      n.textContent = r ? r.title : noneLabel;
      b.append(n);
      b.addEventListener('click', onClick);
      return b;
    };
    const row = (boxId, key, sub, none, noneLabel) => {
      const box = $(boxId);
      box.innerHTML = '';
      const cur = sub ? this.opts.types[sub] : this.opts[key];
      const set = (v) => {
        if (sub) this.opts.types[sub] = v;
        else this.opts[key] = v;
        render();
      };
      box.append(card(null, !cur, () => set(null), none, noneLabel));
      for (const r of recs) box.append(card(r, cur === r.id, () => set(r.id)));
    };
    const render = () => {
      const sb = $('bs-stages');
      sb.innerHTML = '';
      BRAWL_STAGES.forEach((st, i) => {
        const b = document.createElement('button');
        const locked = i > save.cleared;
        b.className = 'sh-ch' + (i === this.opts.stage ? ' active' : '') + (locked ? ' locked' : '');
        b.textContent = (locked ? '🔒 ' : i < save.cleared ? '✅ ' : '▶ ') + st.name;
        b.disabled = locked;
        b.onclick = () => ((this.opts.stage = i), render());
        sb.append(b);
      });
      const sty = $('bs-styles');
      if (sty) {
        sty.innerHTML = '';
        for (const [id, S] of Object.entries(STYLES)) {
          const b = document.createElement('button');
          b.className = 'sh-ch' + ((this.opts.style || 'kenpo') === id ? ' active' : '');
          b.textContent = `${S.icon} ${S.name}　${S.desc}`;
          b.onclick = () => ((this.opts.style = id), render());
          sty.append(b);
        }
      }
      row('bs-buddylist', 'buddy', null, '🙅', 'ひとりで');
      for (const [t] of TYPES) row(`bs-type-${t}`, null, t);
      row('bs-bosslist', 'boss', null);
      $('bs-double').checked = !!this.opts.double;
      $('bs-best').textContent = save.best ? `ハイスコア ${save.best.toLocaleString()}` : '';
    };
    if (this.opts.stage > save.cleared) this.opts.stage = 0;
    render();
    $('bs-setup').hidden = false;
  }

  async startFromSetup() {
    this.opts.double = $('bs-double').checked;
    try {
      localStorage.setItem('vrmviewer.brawlOpts', JSON.stringify(this.opts));
    } catch {
      /* ignore */
    }
    const btn = $('bs-start');
    btn.disabled = true;
    btn.textContent = 'モデル読み込み中…';
    const load = async (id) => {
      try {
        return await this.ctx.loadModel(id);
      } catch (e) {
        console.warn('brawl model', e);
        return null;
      }
    };
    this.disposeLoaded();
    const pools = {};
    for (const [t] of TYPES) {
      pools[t] = [];
      const id = this.opts.types[t];
      if (!id) continue;
      for (let i = 0; i < (this.opts.double ? 2 : 1); i++) {
        const pt = await load(id);
        if (pt) pools[t].push(pt);
      }
    }
    const boss = this.opts.boss ? await load(this.opts.boss) : null;
    const buddy = this.opts.buddy ? await load(this.opts.buddy) : null;
    btn.disabled = false;
    btn.textContent = 'スタート！';
    $('bs-setup').hidden = true;
    this.loaded = { pools, boss, buddy };
    this.start(this.opts.stage);
  }

  disposeLoaded() {
    if (!this.loaded) return;
    for (const list of Object.values(this.loaded.pools)) for (const pt of list) pt.dispose();
    if (this.loaded.boss) this.loaded.boss.dispose();
    if (this.loaded.buddy) this.loaded.buddy.dispose();
    this.loaded = null;
  }

  newFighter(kind, x, z) {
    return {
      kind, x, z, y: 0, vy: 0, facing: 1, hp: 100, state: 'idle', t: 0, act: null, combo: 0, comboT: 0, invuln: 2, weapon: null, run: false,
      grab: null, knees: 0, grabT: 0, pushV: 0, jumpVX: 0, airAtk: false, queued: null, motion: null, sp: 100, star: 1, starExp: 0, dashLv: 1, dashExp: 0, mash: 0, backAlt: 0, cd: 0,
    };
  }

  // ----- lifecycle -----
  start(stageIdx = 0, keep = null) {
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    unlockAudio();
    if (this.g) this.cleanup();
    const u = c.hipsY() / 0.9;
    const st = BRAWL_STAGES[stageIdx];
    const root = new THREE.Group();
    c.scene.add(root);
    this.active = true;
    const L = this.loaded || { pools: {}, boss: null, buddy: null };
    const g = (this.g = {
      u, st, stageIdx, lv: st.level ?? stageIdx, root, t: 0,
      p: this.newFighter('player', 2 * u, 0.4 * u),
      b: null,
      lives: keep ? keep.lives : 3, score: keep ? keep.score : 0,
      enemies: [], items: [], drums: [], projectiles: [], shots: [],
      section: -1, lockX: null, camX: 3 * u, queue: [], cleared: false, over: false, hitStop: 0, boss: null, lastHit: null, lastHitT: 0, sayCd: 0,
      pools: L.pools || {}, bossModel: L.boss, poolUsed: new Set(), talk: null, shake: 0,
      hz: [], hzT: 0, tossCd: 0, bonus: null, wall: null, belts: [], spin: [], guardSayT: 0,
    });
    g.p.style = STYLES[this.opts.style] ? this.opts.style : 'kenpo';
    if (keep) Object.assign(g.p, { star: keep.star, starExp: keep.starExp, dashLv: keep.dashLv || 1, dashExp: keep.dashExp || 0 });
    if (L.buddy && L.buddy.vrm) {
      const b = (g.b = this.newFighter('buddy', 1 * u, -0.8 * u));
      b.partner = L.buddy;
      b.name = (L.buddy.rec && (L.buddy.rec.title || L.buddy.rec.fileName)) || '相棒';
      L.buddy.vrm.scene.visible = true;
      if (keep && keep.buddyStar) Object.assign(b, { star: keep.buddyStar });
    }
    buildScenery(st, u, root);
    g.spin = root.children.filter((o) => o.userData.spin);
    for (const [x0, x1, sp] of st.belts || []) g.belts.push(this.beltMesh(x0 * u, x1 * u, sp * u));
    for (const dx of st.drums) {
      const d = drumMesh(u);
      d.position.set(dx * u, 0, rand(-1.6, 1.2) * u);
      root.add(d);
      g.drums.push({ obj: d, x: d.position.x, z: d.position.z, hp: 2 });
    }
    this.saved = { bg: c.scene.background, fog: c.scene.fog, grid: c.grid.visible, fov: c.camera.fov };
    c.scene.background = new THREE.Color(st.sky);
    c.scene.fog = new THREE.Fog(st.fog, 16 * u, 40 * u);
    c.grid.visible = false;
    c.controls.enabled = false;
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = false;
    for (const list of Object.values(g.pools)) for (const pt of list) pt.vrm && (pt.vrm.scene.visible = false);
    if (g.bossModel && g.bossModel.vrm) g.bossModel.vrm.scene.visible = false;
    c.setOrientation && c.setOrientation('landscape');
    document.body.classList.add('in-battle', 'in-brawl');
    for (const id of ['bs-hud', 'bs-pad']) $(id).hidden = false;
    $('bs-result').hidden = true;
    $('bs-boss').hidden = true;
    $('bs-enemy').hidden = true;
    $('bs-go').hidden = true;
    $('bs-buddy').hidden = !g.b;
    $('bs-mute').textContent = isMuted() ? '🔇' : '🔊';
    $('bs-name').textContent = c.playerName();
    if (g.b) $('bs-buddy-name').textContent = g.b.name;
    this.setFMotion(g.p, BM.fight, 0.1, true);
    if (g.b) this.setFMotion(g.b, BM.fight, 0.1, true);
    music.play('brawl');
    this.title(st.name);
    this.renderHUD();
    // the story first
    setTimeout(() => {
      if (this.g !== g) return;
      this.dialog(BRAWL_STORY[stageIdx].intro, () => {
        const help = $('bs-help');
        help.hidden = false;
        clearTimeout(this._helpT);
        this._helpT = setTimeout(() => (help.hidden = true), 7000);
      });
    }, 1400);
    this.checkRotate();
  }

  checkRotate() {
    $('bs-rotate').hidden = !(this.active && window.innerHeight > window.innerWidth);
  }

  stop() {
    if (!this.active) return;
    const c = this.ctx;
    this.cleanup();
    this.disposeLoaded();
    this.active = false;
    music.stop();
    const vrm = c.vrm();
    if (vrm) {
      vrm.scene.position.set(0, 0, 0);
      vrm.scene.rotation.y = c.baseRotY();
      vrm.scene.visible = true;
    }
    if (this.saved) {
      c.scene.background = this.saved.bg;
      c.scene.fog = this.saved.fog;
      c.grid.visible = this.saved.grid;
      c.camera.fov = this.saved.fov;
      c.camera.updateProjectionMatrix();
    }
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = true;
    c.controls.enabled = true;
    c.setOrientation && c.setOrientation('auto');
    document.body.classList.remove('in-battle', 'in-brawl');
    for (const id of ['bs-hud', 'bs-pad', 'bs-result', 'bs-help', 'bs-say', 'bs-boss', 'bs-enemy', 'bs-go', 'bs-title', 'bs-rotate', 'bs-cutin', 'sh-talk']) $(id).hidden = true;
    $('bs-marks').innerHTML = '';
    c.onExit();
  }

  cleanup() {
    const g = this.g;
    if (!g) return;
    for (const e of g.enemies) if (e.partner) e.partner.vrm.scene.visible = false;
    if (g.b && g.b.partner) g.b.partner.vrm.scene.visible = false;
    this.ctx.scene.remove(g.root);
    g.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    for (const pr of g.projectiles) pr.ball.remove();
    for (const pr of g.shots) pr.ball.remove();
    for (const f of [g.p, g.b]) if (f) this.dropClones(f);
    this.ctx.fx.clear();
    $('bs-marks').innerHTML = '';
    $('sh-talk').hidden = true;
    this.evText('');
    this.g = null;
  }

  // ----- UI -----
  bindUI() {
    const pad = $('bs-stick');
    const knob = $('bs-knob');
    let pid = null;
    const upd = (e) => {
      const r = pad.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const max = r.width * 0.36;
      const len = Math.hypot(dx, dy);
      const k = len > max ? max / len : 1;
      knob.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
      const m = Math.min(1, len / max);
      const mx = len > 6 ? (dx / len) * m : 0;
      // a quick double push left/right = dash
      const dir = Math.abs(mx) > 0.7 ? Math.sign(mx) : 0;
      if (dir && dir !== this.input.dir && this.g) {
        const p = this.g.p;
        if (p.tapDir === dir && performance.now() - p.tapT < 320) p.run = true;
        p.tapDir = dir;
        p.tapT = performance.now();
      }
      this.input.dir = dir;
      this.input.mx = mx;
      this.input.my = len > 6 ? (-dy / len) * m : 0;
    };
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      unlockAudio();
      pid = e.pointerId;
      pad.setPointerCapture && pad.setPointerCapture(pid);
      upd(e);
    });
    pad.addEventListener('pointermove', (e) => e.pointerId === pid && upd(e));
    const end = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      knob.style.transform = 'translate(-50%, -50%)';
      this.input.mx = this.input.my = 0;
      this.input.dir = 0;
      if (this.g) this.g.p.run = false;
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    const tap = (id, fn) =>
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        if (this.g && !this.g.talk) fn();
      });
    tap('bs-atk', () => this.fAttack(this.g.p));
    tap('bs-jump', () => this.fJump(this.g.p));
    tap('bs-sp', () => this.fSpecial(this.g.p, this.input.mx * this.g.p.facing > 0.5));
    $('bs-quit').addEventListener('click', () => this.stop());
    $('bs-mute').addEventListener('click', () => {
      setMuted(!isMuted());
      $('bs-mute').textContent = isMuted() ? '🔇' : '🔊';
    });
    $('bs-start').addEventListener('click', () => this.startFromSetup());
    $('bs-setup-close').addEventListener('click', () => ($('bs-setup').hidden = true));
    $('bs-again').addEventListener('click', () => this.start(this.g ? this.g.stageIdx : this.opts.stage));
    $('bs-next').addEventListener('click', () => {
      const g = this.g;
      const keep = g ? { lives: g.lives, score: g.score, star: g.p.star, starExp: g.p.starExp, dashLv: g.p.dashLv, dashExp: g.p.dashExp, buddyStar: g.b && g.b.star } : null;
      this.start(Math.min(BRAWL_STAGES.length - 1, (g ? g.stageIdx : 0) + 1), keep);
    });
    $('bs-end').addEventListener('click', () => this.stop());
    $('bs-rotate').addEventListener('click', () => ($('bs-rotate').hidden = true));
    window.addEventListener('resize', () => this.active && this.checkRotate());
    $('sh-talk').addEventListener('pointerdown', (e) => {
      if (!this.active || !this.g || !this.g.talk) return;
      e.preventDefault();
      this.talkTap();
    });
    $('sh-talk-skip').addEventListener('pointerdown', (e) => {
      if (!this.active || !this.g || !this.g.talk) return;
      e.preventDefault();
      e.stopPropagation();
      this.talkEnd();
    });
  }

  // ----- story dialogue (the same talk box as the other games) -----
  dialog(lines, done) {
    const g = this.g;
    if (!g) return;
    const list = lines.filter((l) => l[0] !== 'BUDDY' || g.b);
    if (!list.length) return done && done();
    g.talk = { lines: list, i: -1, done, chars: 0, text: '' };
    this.input.mx = this.input.my = 0;
    $('bs-pad').hidden = true;
    $('bs-help').hidden = true;
    $('sh-talk').hidden = false;
    this.nextLine();
  }
  nextLine() {
    const g = this.g;
    const T = g.talk;
    T.i++;
    if (T.i >= T.lines.length) return this.talkEnd();
    const [who, face, text] = T.lines[T.i];
    const me = who === 'ME';
    const bossName = g.boss ? g.boss.name : 'BOSS';
    const name = me ? this.ctx.playerName() : who === 'BUDDY' ? g.b.name : who.replace('{BOSS}', bossName);
    $('sh-talk-name').textContent = (me ? '' : (who === 'BUDDY' ? '🤝' : face) + ' ') + name;
    $('sh-talk').classList.toggle('me', me);
    T.text = text.replace(/\{BOSS\}/g, bossName);
    T.chars = 0;
    T.speaker = me ? g.p : who === 'BUDDY' ? g.b : null;
    $('sh-talk-text').textContent = '';
    sfx.pop();
  }
  talkTap() {
    const T = this.g && this.g.talk;
    if (!T) return;
    if (T.chars < T.text.length) T.chars = T.text.length;
    else this.nextLine();
  }
  talkEnd() {
    const g = this.g;
    if (!g || !g.talk) return;
    const done = g.talk.done;
    g.talk = null;
    $('sh-talk').hidden = true;
    if (!g.over && !g.cleared) $('bs-pad').hidden = false;
    done && done();
  }

  say(text, sec = 2) {
    const el = $('bs-say');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => (el.hidden = true), sec * 1000);
    if (this.g) this.g.sayCd = 2.5;
  }
  fighterSay(f, text, sec = 1.6) {
    if (f.kind === 'player') return this.say(text, sec);
    f.sayText = text;
    f.sayT = sec;
  }

  title(text) {
    const el = $('bs-title');
    el.textContent = text;
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(this._titleT);
    this._titleT = setTimeout(() => (el.hidden = true), 2400);
  }

  cutin(f, text) {
    const el = $('bs-cutin');
    el.innerHTML = '';
    const a = document.createElement('div');
    a.textContent = f.kind === 'player' ? this.ctx.playerName() : f.name;
    const b = document.createElement('b');
    b.textContent = text;
    el.append(a, b);
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    $('bs-flash').classList.remove('on');
    void $('bs-flash').offsetWidth;
    $('bs-flash').classList.add('on');
    clearTimeout(this._cutT);
    this._cutT = setTimeout(() => (el.hidden = true), 1400);
  }

  renderHUD() {
    const g = this.g;
    if (!g) return;
    const p = g.p;
    $('bs-hp').style.width = `${Math.max(0, p.hp)}%`;
    $('bs-spgauge').style.width = `${p.sp}%`;
    $('bs-spgauge').classList.toggle('full', p.sp >= 100);
    $('bs-sp').classList.toggle('ready', p.sp >= 100);
    $('bs-stars').textContent = '★'.repeat(p.star) + '☆'.repeat(3 - p.star) + ` 👟${p.dashLv} ${(STYLES[p.style] || STYLES.kenpo).icon}`;
    $('bs-lives').textContent = '♥'.repeat(Math.max(0, g.lives));
    $('bs-score').textContent = g.score.toLocaleString();
    $('bs-weapon').textContent = p.weapon ? `🔧 鉄パイプ ×${p.weapon.uses}` : '';
    if (g.b) {
      $('bs-buddy-hp').style.width = `${Math.max(0, g.b.hp)}%`;
      $('bs-buddy-stars').textContent = '★'.repeat(g.b.star);
    }
    const e = g.lastHit;
    if (e && !e.isBoss && g.t - g.lastHitT < 3 && e.hp > 0) {
      $('bs-enemy').hidden = false;
      $('bs-enemy-name').textContent = e.name;
      $('bs-enemy-hp').style.width = `${(e.hp / e.maxHp) * 100}%`;
    } else $('bs-enemy').hidden = true;
    if (g.boss && g.boss.hp > 0 && g.boss.state !== 'enter') {
      $('bs-boss').hidden = false;
      $('bs-boss-name').textContent = g.boss.name;
      $('bs-boss-hp').style.width = `${(g.boss.hp / g.boss.maxHp) * 100}%`;
    } else $('bs-boss').hidden = true;
  }

  // ----- fighters (you and your partner) -----
  fighters() {
    const g = this.g;
    return g.b ? [g.p, g.b] : [g.p];
  }

  setFMotion(f, m, blend = 0.08, force = false) {
    if (f.motion === m && !force && (m === BM.fight || m.id === 'walk' || m.id === 'run')) return;
    f.motion = m;
    let mm = fast(m, blend);
    if (f.weapon) {
      const k = `${m.id}:pipe:${blend}`;
      if (!fastCache.has(k)) fastCache.set(k, { ...mm, props: [['rightHand', 'pipe']] });
      mm = fastCache.get(k);
    }
    if (f.kind === 'player') this.ctx.setMotion(mm);
    else f.partner.setMotion(mm, true);
  }

  canAct(f) {
    return !this.g.over && !this.g.cleared && ['idle', 'walk'].includes(f.state);
  }

  nearestEnemy(f, filter = () => true) {
    let best = null;
    let bd = Infinity;
    for (const e of this.g.enemies) {
      if (e.hp <= 0 || ['dead', 'enter'].includes(e.state) || !filter(e)) continue;
      const d = Math.abs(e.x - f.x) + Math.abs(e.z - f.z) * 1.5;
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  }

  fAttack(f) {
    const g = this.g;
    const u = g.u;
    if (f.state === 'held') {
      f.mash++;
      return;
    }
    if (f.state === 'grab') return this.grabAttack(f);
    if (f.state === 'jump' && !f.airAtk) {
      f.airAtk = true;
      this.doMove(f, Math.abs(f.jumpVX) > 0.5 * u ? MOVES.jumpKick : MOVES.jumpElbow, true);
      return;
    }
    if (f.state === 'attack' && f.act && !f.act.move.knock && f.act.t > (f.act.move.t || 0) && f.queued == null && !f.act.special) {
      f.queued = true; // buffer the next hit of the combo
      return;
    }
    if (!this.canAct(f)) return;
    // pick up a weapon lying at your feet
    const it = g.items.find((i) => i.kind === 'pipe' && Math.abs(i.x - f.x) < 0.8 * u && Math.abs(i.z - f.z) < 0.6 * u);
    if (it && !f.weapon && f.kind === 'player') {
      this.removeItem(it);
      f.weapon = { uses: 10 };
      sfx.reload(1);
      if (g.sayCd <= 0) this.say(pick(LINES.weapon), 1.4);
      this.setFMotion(f, BM.fight, 0.1, true);
      this.renderHUD();
      return;
    }
    if (f.run) {
      f.run = false;
      const mv = DASH[clamp(f.dashLv || 1, 1, 3) - 1];
      if (mv.dash >= 3) f.invuln = Math.max(f.invuln, mv.dur * 0.8);
      if (mv.dash >= 2) this.popMark(new THREE.Vector3(f.x, 2.3 * g.u, f.z), `👟${mv.dash} ${mv.name}`, 'sp');
      return this.doMove(f, mv);
    }
    // someone right behind you and nobody in front: hit backwards
    const lane = (e) => Math.abs(e.z - f.z) < 0.5 * u && !['down', 'air', 'thrown'].includes(e.state);
    const behind = this.nearestEnemy(f, (e) => lane(e) && (e.x - f.x) * f.facing < 0 && Math.abs(e.x - f.x) < 1.2 * u);
    const front = this.nearestEnemy(f, (e) => lane(e) && (e.x - f.x) * f.facing >= 0 && Math.abs(e.x - f.x) < 1.4 * u);
    if (behind && !front) {
      f.backAlt = (f.backAlt + 1) % 2;
      return this.doMove(f, f.backAlt ? MOVES.backElbow : MOVES.backKick);
    }
    const chain = f.weapon ? PIPE : COMBO;
    if (f.comboT <= 0) f.combo = 0;
    const mv = chain[Math.min(f.combo, chain.length - 1)];
    f.combo = (f.combo + 1) % chain.length;
    f.comboT = 0.7;
    this.doMove(f, mv);
  }

  doMove(f, move, air = false, special = false) {
    f.act = { move, t: 0, done: new Set(), special };
    f.queued = null;
    if (!air) f.state = 'attack';
    this.setFMotion(f, move.m, 0.04, true);
    sfx.whoosh(move.knock ? 2 : 1);
  }

  fJump(f) {
    const g = this.g;
    if (f.state === 'grab') {
      const back = f.kind === 'player' && this.input.mx * f.facing < -0.5;
      return this.throwGrabbed(f, back);
    }
    if (f.state === 'held') {
      f.mash += 2;
      return;
    }
    if (!this.canAct(f)) return;
    f.state = 'jump';
    f.vy = 7.2 * g.u;
    f.airAtk = false;
    f.jumpVX = (f.kind === 'player' ? this.input.mx : f.intentX || 0) * 2.6 * g.u * (f.run ? 1.6 : 1);
    this.setFMotion(f, BM.air, 0.06, true);
    sfx.jump();
  }

  // specials: free when the gauge is full, otherwise they cost a little life
  fSpecial(f, forward) {
    const g = this.g;
    if (!(this.canAct(f) || (f.state === 'attack' && !f.act.special)) || f.state === 'grab') return;
    const lv = clamp(f.star, 1, 3);
    const mv = (STYLES[f.style] || STYLES.kenpo)[forward ? 'forward' : 'around'][lv - 1];
    if (f.sp >= 100) f.sp = 0;
    else {
      if (f.hp <= 9) return;
      f.hp -= 8;
    }
    f.invuln = Math.max(f.invuln, mv.dur + 0.1);
    this.doMove(f, mv, false, true);
    if (mv.cutin) {
      this.cutin(f, `★${lv} ${mv.name}`);
      g.hitStop = 0.5;
      sfx.superFlash();
    } else {
      sfx.superFlash();
      this.popMark(new THREE.Vector3(f.x, 2.3 * g.u, f.z), `★${lv} ${mv.name}`, 'sp');
    }
    if (f.kind === 'buddy') this.fighterSay(f, pick(BUDDY_LINES.special), 1.2);
    this.renderHUD();
  }

  gainDash(f, n) {
    if ((f.dashLv || 1) >= 3) return;
    f.dashExp = (f.dashExp || 0) + n;
    if (f.dashExp >= DASH_EXP[f.dashLv]) {
      f.dashLv++;
      sfx.levelUp();
      this.popMark(new THREE.Vector3(f.x, 2.6 * this.g.u, f.z), `👟 ダッシュ Lv${f.dashLv}「${DASH[f.dashLv - 1].name}」！`, 'gold');
      if (f.kind === 'player') this.say(f.dashLv >= 3 ? '足が風になった！' : 'ダッシュが速くなった！', 1.6);
      this.renderHUD();
    }
  }

  gainStar(f, n) {
    if (f.star >= 3) return;
    f.starExp += n;
    if (f.starExp >= STAR_EXP[f.star]) {
      f.star++;
      sfx.levelUp();
      this.popMark(new THREE.Vector3(f.x, 2.5 * this.g.u, f.z), `★${f.star} LEVEL UP!`, 'gold');
      if (f.kind === 'player') this.say(pick(LINES.star), 1.6);
      this.renderHUD();
    }
  }

  grabAttack(f) {
    const e = f.grab;
    if (!e || f.act) return;
    f.knees++;
    if (f.knees >= 4) return this.throwGrabbed(f, false);
    f.act = { move: MOVES.knee, t: 0, done: new Set(), grab: true };
    this.setFMotion(f, MOVES.knee.m, 0.04, true);
  }

  startGrab(f, e) {
    f.state = 'grab';
    f.grab = e;
    f.grabT = 0;
    f.knees = 0;
    f.act = null;
    e.state = 'grabbed';
    e.t = 0;
    e.facing = -f.facing;
    this.setFMotion(f, BM.guard, 0.08, true);
    sfx.whoosh(1);
  }

  throwGrabbed(f, back) {
    const g = this.g;
    const e = f.grab;
    if (!e) return;
    f.grab = null;
    f.state = 'throw';
    f.t = 0;
    if (back) {
      // turn round and throw them behind you
      f.facing = -f.facing;
      e.x = f.x + f.facing * 0.6 * g.u;
    }
    this.setFMotion(f, BM.throw, 0.05, true);
    e.state = 'thrown';
    e.t = 0;
    e.vx = f.facing * 6.5 * g.u;
    e.vy = 4.5 * g.u;
    e.facing = -f.facing;
    e.thrownHit = new Set();
    this.damage(e, 14, f.facing, { knock: true, noAnim: true }, f);
    sfx.throwHit();
  }

  // ----- update -----
  update(dt) {
    const g = this.g;
    if (!this.active || !g) return;
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    if (g.talk) {
      const T = g.talk;
      if (T.chars < T.text.length) {
        T.chars = Math.min(T.text.length, T.chars + dt * 32);
        $('sh-talk-text').textContent = T.text.slice(0, Math.floor(T.chars));
      }
      if (g.b) g.b.partner.update(dt, {});
      for (const e of g.enemies) if (e.partner) e.partner.update(dt, {});
      this.placeFighter(g.p, vrm);
      if (g.b) this.placeFighter(g.b, g.b.partner.vrm);
      this.updateCamera(dt);
      return;
    }
    if (g.hitStop > 0) {
      g.hitStop -= dt;
      dt *= 0.05;
    }
    g.t += dt;
    g.sayCd -= dt;
    const p = g.p;
    const intent = g.over || g.cleared ? { mx: 0, mz: 0 } : { mx: this.input.mx, mz: -this.input.my };
    this.updateFighter(p, dt, intent);
    this.placeFighter(p, vrm);
    if (g.b) {
      this.updateFighter(g.b, dt, this.buddyAI(g.b, dt));
      this.placeFighter(g.b, g.b.partner.vrm);
      g.b.partner.update(dt, { lookTarget: null });
    }
    this.updateSections(dt);
    this.updateEvents(dt);
    this.updateStyle(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateItems(dt);
    this.updateCamera(dt);
    this.updateMarks();
    c.fx.update(dt);
    if (Math.floor(g.t * 5) !== Math.floor((g.t - dt) * 5)) this.renderHUD();
  }

  placeFighter(f, vrm) {
    const g = this.g;
    vrm.scene.position.set(f.x, f.y, f.z);
    vrm.scene.rotation.y = (f.kind === 'player' ? this.ctx.baseRotY() : f.partner.baseRotY) + (f.facing > 0 ? Math.PI / 2 : -Math.PI / 2);
    vrm.scene.visible = !(f.invuln > 0 && f.invuln < 1.2 && !f.act && Math.floor(g.t * 16) % 2 === 0);
  }

  bounds() {
    const g = this.g;
    const u = g.u;
    const hw = this.halfWidth();
    return [Math.max(0.5 * u, g.camX - hw + 0.6 * u), Math.min(g.st.length * u, (g.lockX != null ? g.lockX + hw : g.camX + hw) - 0.6 * u)];
  }

  updateFighter(f, dt, intent) {
    const g = this.g;
    const u = g.u;
    f.t += dt;
    f.invuln -= dt;
    f.comboT -= dt;
    f.cd -= dt;
    f.sayT = (f.sayT || 0) - dt;
    if (f.sp < 100) f.sp = Math.min(100, f.sp + dt * (100 / 7));
    const [minX, maxX] = this.bounds();
    if (f.state === 'idle' || f.state === 'walk') {
      const mx = intent.mx;
      const mz = intent.mz;
      const moving = Math.hypot(mx, mz) > 0.15;
      const sp = (f.run ? 4.2 : 2.3) * u;
      if (moving) {
        f.x += mx * sp * dt;
        f.z += mz * 1.6 * u * dt;
        if (Math.abs(mx) > 0.2) f.facing = Math.sign(mx);
        if (f.state !== 'walk' || f.wasRun !== f.run) this.setFMotion(f, f.run ? M('run') : M('walk'), 0.15, true);
        f.state = 'walk';
        f.wasRun = f.run;
        // walking into an enemy grabs it
        for (const e of g.enemies) {
          if (e.isBoss || !['walk', 'idle', 'hurt'].includes(e.state)) continue;
          if (Math.abs(e.x - f.x) < 0.7 * u && Math.abs(e.z - f.z) < 0.35 * u && Math.sign(e.x - f.x) === f.facing && mx * f.facing > 0.3) {
            this.startGrab(f, e);
            break;
          }
        }
      } else if (f.state !== 'idle') {
        f.state = 'idle';
        f.run = false;
        this.setFMotion(f, BM.fight, 0.2);
      }
    } else if (f.state === 'attack') {
      const A = f.act;
      A.t += dt;
      const mv = A.move;
      if (mv.advance && A.t < mv.dur * 0.7) {
        f.x += f.facing * mv.advance * u * dt;
        // the stronger dashes leave a streak behind
        if (mv.trail && Math.floor(A.t * 30) !== Math.floor((A.t - dt) * 30)) this.ctx.fx.spark(new THREE.Vector3(f.x - f.facing * 0.4 * u, 0.5 * u + Math.random() * 0.6 * u, f.z), 1, mv.dash >= 3 ? 'counter' : 'guard');
      }
      if (mv.rise) f.y = Math.max(0, Math.sin(clamp01(A.t / mv.dur) * Math.PI) * 0.8 * u);
      this.checkHits(f, A);
      if (A.t >= mv.dur) {
        f.act = null;
        f.y = 0;
        f.state = 'idle';
        if (f.queued) {
          f.queued = null;
          this.fAttack(f);
        } else this.setFMotion(f, BM.fight, 0.12, true);
      }
    } else if (f.state === 'jump') {
      f.vy -= 18 * u * dt;
      f.y += f.vy * dt;
      f.x += f.jumpVX * dt;
      if (f.act) {
        f.act.t += dt;
        this.checkHits(f, f.act);
        if (f.act.t >= f.act.move.dur) f.act = null;
      }
      if (f.y <= 0) {
        f.y = 0;
        f.act = null;
        f.state = 'idle';
        f.run = false;
        sfx.land();
        this.setFMotion(f, BM.fight, 0.1, true);
      }
    } else if (f.state === 'grab') {
      const e = f.grab;
      f.grabT += dt;
      if (!e || e.hp <= 0 || e.state !== 'grabbed') {
        f.grab = null;
        f.state = 'idle';
        this.setFMotion(f, BM.fight, 0.1, true);
      } else {
        e.x = f.x + f.facing * 0.62 * u;
        e.z = f.z;
        if (f.act) {
          f.act.t += dt;
          if (f.act.t >= f.act.move.t && !f.act.hitDone) {
            f.act.hitDone = true;
            this.damage(e, MOVES.knee.dmg, f.facing, { noPush: true }, f);
          }
          if (f.act.t >= f.act.move.dur) {
            f.act = null;
            this.setFMotion(f, BM.guard, 0.08, true);
          }
        }
        if (f.grabT > 2.6 && !f.act) {
          f.grab = null;
          f.state = 'idle';
          e.state = 'walk';
          e.cd = 0.6;
          this.setFMotion(f, BM.fight, 0.1, true);
        }
      }
    } else if (f.state === 'throw') {
      if (f.t > 0.9) {
        f.state = 'idle';
        this.setFMotion(f, BM.fight, 0.12, true);
      }
    } else if (f.state === 'hurt') {
      f.x += f.pushV * dt;
      f.pushV *= Math.exp(-dt * 8);
      if (f.t > 0.35) {
        f.state = 'idle';
        this.setFMotion(f, BM.fight, 0.12, true);
      }
    } else if (f.state === 'held') {
      // squeezed in a bear hug: mash to break free
      if (Math.floor(f.t / 0.45) !== Math.floor((f.t - dt) / 0.45)) {
        f.hp -= 4;
        sfx.punch('light');
        if (f.kind === 'player') this.renderHUD();
      }
      if (f.kind === 'buddy' && f.t > rand(0.9, 1.6)) f.mash = 99;
      const e = f.heldBy;
      if (f.mash >= 6 || !e || e.hp <= 0 || e.state !== 'hugging' || f.hp <= 0) {
        if (e && e.state === 'hugging') {
          e.state = 'hurt';
          e.t = 0;
          e.pushV = -e.facing * 1.5 * u;
        }
        f.heldBy = null;
        f.state = 'idle';
        f.invuln = 0.6;
        if (f.hp <= 0) this.downFighter(f, 0);
        else this.setFMotion(f, BM.fight, 0.1, true);
      }
    } else if (f.state === 'down') {
      f.x += f.pushV * dt;
      f.pushV *= Math.exp(-dt * 4);
      if (f.t > 1.5) {
        if (f.hp <= 0) {
          if (f.kind === 'player') return this.loseLife();
          // your partner takes a short rest and comes back
          if (f.t < 3.5) return;
          f.hp = 60;
          this.fighterSay(f, pick(BUDDY_LINES.back));
        }
        f.state = 'idle';
        f.invuln = 1.2;
        this.setFMotion(f, BM.fight, 0.15, true);
      }
    } else if (f.state === 'dead') {
      if (f.t > 2.2 && $('bs-result').hidden && g.over) this.showResult(false);
    }
    f.x = clamp(f.x, minX, maxX);
    f.z = clamp(f.z, -2.2 * u, 2.2 * u);
  }

  // ----- your partner's brain -----
  buddyAI(b, dt) {
    const g = this.g;
    const u = g.u;
    const p = g.p;
    const out = { mx: 0, mz: 0 };
    b.intentX = 0;
    if (g.over || g.cleared || b.state === 'down' || b.state === 'held') return out;
    // help when you are caught
    let target = p.state === 'held' && p.heldBy ? p.heldBy : this.nearestEnemy(b, (e) => !['down', 'air', 'thrown', 'dead'].includes(e.state));
    if (target && p.state === 'held' && p.heldBy === target && !b.helpSaid) {
      b.helpSaid = true;
      this.fighterSay(b, pick(BUDDY_LINES.help));
    }
    if (p.state !== 'held') b.helpSaid = false;
    if (!target) {
      // follow you around
      const tx = p.x - p.facing * 1.4 * u;
      const tz = clamp(p.z + (p.z > 0 ? -1 : 1) * 0.9 * u, -2 * u, 2 * u);
      const dx = tx - b.x;
      const dz = tz - b.z;
      if (Math.abs(dx) > 0.4 * u) out.mx = clamp(dx / u, -1, 1);
      if (Math.abs(dz) > 0.3 * u) out.mz = clamp(dz / u, -1, 1) * 0.8;
      if (Math.abs(out.mx) < 0.2 && Math.abs(p.x - b.x) > 0.2 * u) b.facing = Math.sign(p.x - b.x) || b.facing;
      return out;
    }
    const side = b.x <= target.x ? -1 : 1;
    const tx = target.x + side * 0.95 * u * (target.isBoss ? 1.2 : 1);
    const dx = tx - b.x;
    const dz = target.z - b.z;
    if (Math.abs(dx) > 0.15 * u) out.mx = clamp(dx / (0.6 * u), -1, 1);
    if (Math.abs(dz) > 0.12 * u) out.mz = clamp(dz / (0.6 * u), -1, 1);
    b.intentX = out.mx;
    const lined = Math.abs(dz) < 0.35 * u;
    const close = Math.abs(target.x - b.x) < 1.25 * u;
    if (this.canAct(b) || b.state === 'attack') {
      // surrounded → special
      const around = g.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - b.x, e.z - b.z) < 1.8 * u && !['down', 'dead'].includes(e.state)).length;
      if (around >= 2 && b.sp >= 100 && this.canAct(b)) {
        b.facing = Math.sign(target.x - b.x) || b.facing;
        this.fSpecial(b, b.star >= 2 && Math.random() < 0.5);
        return { mx: 0, mz: 0 };
      }
      if (lined && close && b.cd <= 0) {
        b.facing = Math.sign(target.x - b.x) || b.facing;
        out.mx = 0;
        out.mz = 0;
        this.fAttack(b);
        b.cd = b.combo === 0 ? rand(0.5, 1.0) : 0.22;
      } else if (lined && !close && Math.abs(target.x - b.x) < 2.6 * u && b.cd <= 0 && this.canAct(b) && Math.random() < dt * 1.2) {
        b.facing = Math.sign(target.x - b.x) || b.facing;
        b.intentX = b.facing;
        this.fJump(b);
        b.jumpAtkT = 0.25;
        b.cd = 1.2;
      }
    }
    if (b.state === 'jump' && !b.airAtk && (b.jumpAtkT -= dt) <= 0) this.fAttack(b);
    return out;
  }

  // does the current move hit anything?
  checkHits(f, A) {
    const g = this.g;
    const u = g.u;
    const mv = A.move;
    this.styleHooks(f, A);
    // projectile / beam specials
    if (mv.ball && A.t >= mv.ball && !A.ballDone) {
      A.ballDone = true;
      const pos = new THREE.Vector3(f.x + f.facing * 0.6 * u, 1.2 * u, f.z);
      const ball = this.ctx.fx.ball(pos, true);
      ball.obj.scale.setScalar(1.6);
      g.shots.push({ ball, x: pos.x, z: pos.z, vx: f.facing * 9 * u, t: 0, dmg: mv.dmg, hit: new Set(), owner: f });
      sfx.fireball();
    }
    if (mv.beam) {
      if (!A.beamFx && A.t >= mv.beam[0] - 0.05) {
        A.beamFx = true;
        this.ctx.fx.beam(new THREE.Vector3(f.x + f.facing * 0.5 * u, 1.25 * u, f.z), f.facing, mv.range * u, mv.beam[mv.beam.length - 1] - mv.beam[0] + 0.3);
        sfx.beam();
        g.shake = 0.8;
      }
      mv.beam.forEach((ht, hi) => {
        if (A.t < ht || A.done.has(hi)) return;
        A.done.add(hi);
        for (const e of g.enemies) {
          if (e.hp <= 0 || ['dead', 'enter'].includes(e.state)) continue;
          const dx = (e.x - f.x) * f.facing;
          if (dx > 0 && dx < mv.range * u && Math.abs(e.z - f.z) < 0.8 * u) {
            this.damage(e, mv.dmg, f.facing, { knock: hi === mv.beam.length - 1, special: true }, f);
          }
        }
      });
      return;
    }
    const times = mv.multi || (mv.t != null ? [mv.t] : []);
    times.forEach((ht, hi) => {
      if (A.t < ht || A.done.has(hi)) return;
      A.done.add(hi);
      let any = false;
      const dirF = mv.back ? -f.facing : f.facing;
      for (const e of g.enemies) {
        if (e.hp <= 0 || e.invuln > 0 || ['down', 'thrown', 'dead', 'enter'].includes(e.state)) continue;
        const dx = (e.x - f.x) * dirF;
        const dz = Math.abs(e.z - f.z);
        const inRange = mv.around ? Math.hypot(e.x - f.x, e.z - f.z) < mv.range * u : dx > -(mv.reachBack || 0.2) * u && dx < mv.range * u * (e.isBoss ? 1.1 : 1) && dz < 0.5 * u;
        if (!inRange || Math.abs(e.y - f.y) > 1.2 * u) continue;
        any = true;
        const last = !mv.multi || hi === times.length - 1;
        this.damage(e, mv.dmg, mv.around ? Math.sign(e.x - f.x) || f.facing : dirF, { knock: mv.knock && last, special: A.special, noPush: (!!mv.dash || !!mv.stun || !!mv.freeze) && !last, stun: mv.stun, freeze: mv.freeze }, f);
        if (mv.spark === 'rai') this.ctx.fx.spark(new THREE.Vector3(e.x, 1.2 * u, e.z), 2, 'guard');
        if (mv.dash) {
          A.dashHit = A.dashHit || new Set();
          if (!A.dashHit.has(e)) {
            A.dashHit.add(e);
            this.gainDash(f, 1);
          }
        }
      }
      // shadow copies on the next lanes repeat your normal attacks
      if (f.clones && f.clones.length && !A.special && mv.dmg) {
        for (const c of f.clones) {
          const cz = f.z + c.dz;
          for (const e of g.enemies) {
            if (e.hp <= 0 || e.invuln > 0 || ['down', 'thrown', 'dead', 'enter'].includes(e.state)) continue;
            const dx = (e.x - f.x) * dirF;
            if (!(dx > -0.2 * u && dx < mv.range * u * 1.1 && Math.abs(e.z - cz) < 0.5 * u && Math.abs(e.z - f.z) >= 0.5 * u)) continue;
            any = true;
            this.damage(e, Math.round(mv.dmg * (f.clonePower || 0.6)), dirF, { knock: mv.knock && (!mv.multi || hi === times.length - 1) }, f);
            this.ctx.fx.spark(new THREE.Vector3(e.x, 1.2 * u, e.z), 1, 'counter');
          }
        }
      }
      if (mv.ring && hi === times.length - 1) this.ringFx(f, mv.range * u, mv.ring, mv.ringColor);
      if (mv.blast && hi === times.length - 1) {
        this.ctx.fx.spark(new THREE.Vector3(f.x, 1 * u, f.z), 3, 'counter');
        g.shake = 1;
        sfx.explode(1.5);
      }
      // breakable drums
      for (const d of g.drums) {
        if (d.broken) continue;
        const dx = (d.x - f.x) * dirF;
        if ((mv.around ? Math.hypot(d.x - f.x, d.z - f.z) < mv.range * u : dx > -0.2 * u && dx < mv.range * u) && Math.abs(d.z - f.z) < (mv.around ? 3 : 0.6) * u) {
          any = true;
          d.hp--;
          this.ctx.fx.spark(new THREE.Vector3(d.x, 0.6 * u, d.z), 1, 'guard');
          sfx.guard();
          if (d.hp <= 0) this.breakDrum(d);
        }
      }
      if (any) {
        g.hitStop = Math.max(g.hitStop, mv.knock ? 0.09 : 0.05);
        if (f.weapon && !A.grab) {
          f.weapon.uses--;
          if (f.weapon.uses <= 0) this.dropWeapon(f, true);
        }
      }
    });
  }

  ringFx(f, r, level, color) {
    const g = this.g;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.2 * g.u, 0.45 * g.u, 40),
      new THREE.MeshBasicMaterial({ color: color || (level >= 2 ? 0xffb030 : 0x80c0ff), transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(f.x, 0.08 * g.u, f.z);
    g.root.add(ring);
    const t0 = performance.now();
    const tick = () => {
      const k = (performance.now() - t0) / 450;
      if (!this.g || k >= 1) {
        ring.parent && ring.parent.remove(ring);
        ring.geometry.dispose();
        ring.material.dispose();
        return;
      }
      ring.scale.setScalar(1 + (k * r) / (0.3 * g.u));
      ring.material.opacity = 0.9 * (1 - k);
      requestAnimationFrame(tick);
    };
    tick();
  }

  dropWeapon(f, broken = false) {
    const g = this.g;
    if (!f.weapon) return;
    f.weapon = null;
    if (f.motion) this.setFMotion(f, f.motion, 0.05, true);
    if (broken) {
      this.ctx.fx.spark(new THREE.Vector3(f.x, 1.2 * g.u, f.z), 2, 'guard');
      if (f.kind === 'player') this.say('パイプが折れた！', 1.2);
    } else this.addItem('pipe', f.x - f.facing * 0.6 * g.u, f.z);
    this.renderHUD();
  }

  damage(e, dmg, dir, o = {}, by = null) {
    const g = this.g;
    const u = g.u;
    // frozen enemies shatter: double damage
    if (e.frozen && !o.freeze && !o.stun) {
      dmg = dmg * 2 + 6;
      o = { ...o, knock: true };
      this.unfreeze(e);
      this.popMark(new THREE.Vector3(e.x, 2.2 * u, e.z), '砕けた！', 'gold');
      this.ctx.fx.spark(new THREE.Vector3(e.x, 1.1 * u, e.z), 3, 'guard');
      sfx.guard();
    }
    // shields stop plain hits from the front: jump in, get behind it, throw it, or use a special
    if (e.def.shield && e.guardBreak <= 0 && !o.knock && !o.special && !o.hazard && !(by && by.weapon) && ['walk', 'idle', 'enter', 'hurt'].includes(e.state) && e.facing === -dir) {
      e.hp -= 1;
      e.guardHits++;
      e.x += dir * 0.12 * u;
      this.ctx.fx.spark(new THREE.Vector3(e.x - dir * 0.4 * u, 1.2 * u * (e.scale || 1), e.z + 0.3 * u), 1, 'guard');
      sfx.guard();
      if (e.guardHits >= 4) {
        e.guardBreak = 2.5;
        e.guardHits = 0;
        this.popMark(new THREE.Vector3(e.x, 2.2 * u, e.z), 'ガードブレイク！', 'gold');
      } else if (g.guardSayT <= 0) {
        g.guardSayT = 4;
        this.popMark(new THREE.Vector3(e.x, 2.2 * u, e.z), 'ガード！ 後ろかジャンプで！', 'heal');
      }
      g.lastHit = e;
      g.lastHitT = g.t;
      return;
    }
    dmg = bdmg(dmg, false);
    e.hp -= dmg;
    g.score += dmg * 10;
    if (e.isBoss && !e.phase2 && e.hp > 0 && e.hp < e.maxHp * 0.5) this.bossPhase2(e);
    g.lastHit = e;
    g.lastHitT = g.t;
    if (o.special && by) this.gainStar(by, 1);
    const at = new THREE.Vector3(e.x - dir * 0.15 * u, e.y + 1.2 * u * (e.scale || 1), e.z + 0.2 * u);
    this.ctx.fx.spark(at, o.knock ? 3 : 2, o.special ? 'counter' : 'hit');
    sfx.punch(by && by.weapon ? 'pipe' : o.knock || o.special ? 'heavy' : dmg >= 9 ? 'mid' : 'light');
    if (e.partner) e.partner.react('hit', 0.3);
    // hitting a hugging bruiser frees whoever it holds
    if (e.state === 'hugging') {
      for (const f of this.fighters()) if (f.heldBy === e) f.mash = 99;
    }
    if (o.noAnim) return;
    if (e.state === 'grabbed') {
      if (e.hp <= 0) this.knockDown(e, dir);
      return;
    }
    if (o.knock || e.hp <= 0) this.knockDown(e, dir);
    else {
      e.state = 'hurt';
      e.t = 0;
      e.pushV = o.noPush ? 0 : dir * 1.6 * u;
      e.facing = -dir;
      e.atk = null;
      if (e.partner) this.enemyMotion(e, BM.fight, true);
      if ((o.stun || o.freeze) && e.hp > 0) {
        e.state = 'stun';
        e.stunT = (o.stun || o.freeze) * (e.isBoss ? 0.35 : 1);
        e.pushV = 0;
        if (o.freeze) this.freeze(e);
        else this.popMark(new THREE.Vector3(e.x, 2.1 * u, e.z), 'しびれ！', 'gold');
      }
    }
  }

  freeze(e) {
    const g = this.g;
    const u = g.u;
    e.frozen = true;
    if (!e.iceMesh) {
      const h = 2 * u * (e.scale || 1);
      e.iceMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1 * u, h, 1 * u),
        new THREE.MeshStandardMaterial({ color: 0xa8e8ff, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.2, emissive: 0x3080a0, depthWrite: false })
      );
      e.iceMesh.position.set(e.x, h / 2, e.z);
      g.root.add(e.iceMesh);
      sfx.guard();
    }
  }

  unfreeze(e) {
    e.frozen = false;
    if (e.iceMesh) {
      this.fadeOut(e.iceMesh, 0);
      e.iceMesh = null;
    }
    if (e.state === 'stun') {
      e.state = 'walk';
      e.stunT = 0;
    }
  }

  // ----- style specials: lightning, ice, shadows -----
  styleHooks(f, A) {
    const g = this.g;
    const u = g.u;
    const mv = A.move;
    if (mv.bolts)
      mv.bolts.forEach(([t, d], i) => {
        if (A.t < t || A.done.has('b' + i)) return;
        A.done.add('b' + i);
        this.bolt(f, f.x + f.facing * d * u, f.z, mv.boltDmg);
      });
    if (mv.boltsAround && A.t >= mv.boltsAround && !A.done.has('ba')) {
      A.done.add('ba');
      const near = g.enemies.filter((e) => e.hp > 0 && !['dead', 'enter'].includes(e.state) && Math.hypot(e.x - f.x, e.z - f.z) < 6 * u).slice(0, 4);
      for (const e of near) this.bolt(f, e.x, e.z, 14);
    }
    if (mv.ice && A.t >= mv.ice.t && !A.done.has('ice')) {
      A.done.add('ice');
      for (const dz of mv.ice.lanes) {
        const z = clamp(f.z + dz * u, -2.2 * u, 2.2 * u);
        const pos = new THREE.Vector3(f.x + f.facing * 0.7 * u, 0.35 * u, z);
        g.shots.push({ ball: this.icicle(pos, f.facing), x: pos.x, z, y: 0.35 * u, vx: f.facing * 7 * u, t: 0, dmg: mv.ice.dmg, freeze: mv.ice.freeze, hit: new Set(), owner: f });
      }
      sfx.whoosh(2);
    }
    if (mv.wall && A.t >= 0.3 && !A.done.has('wall')) {
      A.done.add('wall');
      this.iceWall(f, mv.wall);
    }
    if (mv.clone && !A.done.has('clone')) {
      A.done.add('clone');
      this.makeClones(f, mv.clone);
    }
    if (mv.blink)
      mv.blink.forEach((t, i) => {
        if (A.t < t || A.done.has('k' + i)) return;
        A.done.add('k' + i);
        A.blinked = A.blinked || new Set();
        const cand = g.enemies.filter((e) => e.hp > 0 && !A.blinked.has(e) && !['dead', 'enter', 'down', 'air', 'thrown'].includes(e.state) && Math.abs(e.x - g.camX) < this.halfWidth());
        cand.sort((a, b) => Math.abs(a.x - f.x) + Math.abs(a.z - f.z) - (Math.abs(b.x - f.x) + Math.abs(b.z - f.z)));
        const e = cand[0];
        this.ctx.fx.spark(new THREE.Vector3(f.x, 1.1 * u, f.z), 2, 'counter');
        sfx.whoosh(2);
        if (!e) {
          if (i === 0) f.x += f.facing * 3 * u;
          return;
        }
        A.blinked.add(e);
        // appear right behind it, facing its back
        const back = e.facing || 1;
        f.x = e.x - back * 0.85 * u;
        f.z = e.z;
        f.facing = back;
        this.setFMotion(f, fast(i % 2 ? FG.st_HP : FG.st_HK, 0.03), 0.03, true);
        this.ctx.fx.spark(new THREE.Vector3(f.x, 1.1 * u, f.z), 2, 'counter');
        this.damage(e, mv.blinkDmg, back, { knock: true, special: true }, f);
        g.hitStop = Math.max(g.hitStop, 0.06);
      });
  }

  bolt(f, x, z, dmg) {
    const g = this.g;
    const u = g.u;
    const grp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff080, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    // a jagged bolt from the sky
    let px = 0;
    for (let k = 0; k < 6; k++) {
      const nx = (Math.random() - 0.5) * 0.6 * u;
      const y0 = 9 * u - k * 1.5 * u;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * u, 0.07 * u, 1.6 * u, 6), mat);
      seg.position.set((px + nx) / 2, y0 - 0.75 * u, 0);
      seg.rotation.z = Math.atan2(nx - px, 1.5 * u);
      grp.add(seg);
      px = nx;
    }
    grp.position.set(x, 0, z);
    g.root.add(grp);
    this.fadeOut(grp, 0.35);
    this.ctx.fx.spark(new THREE.Vector3(x, 0.4 * u, z), 3, 'counter');
    sfx.explode(0.7);
    g.shake = Math.max(g.shake, 0.5);
    for (const e of g.enemies) {
      if (e.hp <= 0 || ['dead', 'enter'].includes(e.state)) continue;
      if (Math.abs(e.x - x) < 1.1 * u && Math.abs(e.z - z) < 1.2 * u) this.damage(e, dmg, Math.sign(e.x - f.x) || f.facing, { knock: true, special: true }, f);
    }
    for (const d of g.drums) if (!d.broken && Math.abs(d.x - x) < 1.1 * u && Math.abs(d.z - z) < 1.2 * u) this.breakDrum(d);
  }

  icicle(pos, dir) {
    const g = this.g;
    const u = g.u;
    const obj = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xc0f0ff, emissive: 0x3090c0, transparent: true, opacity: 0.85, roughness: 0.1 }));
    obj.rotation.z = -dir * Math.PI / 2;
    obj.scale.setScalar(u);
    obj.position.copy(pos);
    g.root.add(obj);
    return {
      obj,
      remove: () => {
        this.ctx.fx.spark(obj.position.clone(), 1, 'guard');
        this.fadeOut(obj, 0);
      },
    };
  }

  iceWall(f, dur) {
    const g = this.g;
    const u = g.u;
    if (g.iceWall) this.fadeOut(g.iceWall.mesh, 0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5 * u, 2.4 * u, 4.8 * u), new THREE.MeshStandardMaterial({ color: 0xa8e8ff, transparent: true, opacity: 0.55, roughness: 0.05, emissive: 0x2070a0, depthWrite: false }));
    const x = f.x + f.facing * 1.6 * u;
    mesh.position.set(x, 1.2 * u, 0);
    g.root.add(mesh);
    g.iceWall = { x, t: dur, mesh };
    sfx.guard();
    this.popMark(new THREE.Vector3(x, 2.6 * u, 0), '氷の壁！', 'heal');
  }

  updateStyle(dt) {
    const g = this.g;
    const u = g.u;
    // ice wall: stops enemy projectiles, freezes whoever walks into it
    const W = g.iceWall;
    if (W) {
      W.t -= dt;
      g.projectiles = g.projectiles.filter((pr) => {
        if (Math.abs(pr.x - W.x) < 0.4 * u) {
          pr.ball.remove();
          return false;
        }
        return true;
      });
      for (const e of g.enemies) {
        if (e.hp <= 0 || e.frozen || !['walk', 'idle', 'attack'].includes(e.state) || (e.wallCd || 0) > g.t) continue;
        if (Math.abs(e.x - W.x) < 0.7 * u) {
          e.wallCd = g.t + 3;
          this.damage(e, 4, Math.sign(e.x - W.x) || 1, { freeze: 2, special: true }, g.p);
        }
      }
      if (W.t <= 0) {
        this.fadeOut(W.mesh, 0.4);
        g.iceWall = null;
      }
    }
    // ice blocks follow the frozen; stunned ones crackle
    for (const e of g.enemies) {
      if (e.iceMesh) e.iceMesh.position.set(e.x, e.iceMesh.position.y, e.z);
      if (e.state === 'stun' && !e.frozen && Math.random() < dt * 6) this.ctx.fx.spark(new THREE.Vector3(e.x + rand(-0.3, 0.3) * u, rand(0.6, 1.8) * u, e.z), 1, 'guard');
    }
    // shadow copies mirror your pose on the next lanes
    for (const f of this.fighters()) {
      if (!f.clones || !f.clones.length) continue;
      f.cloneT -= dt;
      const src = f.kind === 'player' ? this.ctx.vrm() : f.partner.vrm;
      if (f.cloneT <= 0 || !src) {
        this.dropClones(f);
        continue;
      }
      for (const c of f.clones) {
        const n = Math.min(c.srcBones.length, c.bones.length);
        for (let i = 0; i < n; i++) {
          c.bones[i].position.copy(c.srcBones[i].position);
          c.bones[i].quaternion.copy(c.srcBones[i].quaternion);
          c.bones[i].scale.copy(c.srcBones[i].scale);
        }
        let z = f.z + c.dz;
        if (z > 2.2 * u || z < -2.2 * u) z = f.z - c.dz;
        c.obj.position.set(f.x - f.facing * 0.25 * u, f.y, z);
        c.obj.rotation.copy(src.scene.rotation);
        c.mat.opacity = 0.42 * Math.min(1, f.cloneT / 1) + Math.sin(g.t * 10) * 0.04;
      }
    }
  }

  makeClones(f, o) {
    const g = this.g;
    const u = g.u;
    this.dropClones(f);
    const src = f.kind === 'player' ? this.ctx.vrm() : f.partner && f.partner.vrm;
    if (!src) return;
    const lanes = o.n >= 2 ? [0.95, -0.95] : [f.z > 0 ? -0.95 : 0.95];
    f.clones = [];
    for (const dz of lanes) {
      // the VRM look-at helper can't be cloned: lift it out while copying
      const odd = [];
      src.scene.traverse((o) => (o.type === 'VRMLookAtQuaternionProxy' || typeof o._applyToLookAt === 'function') && odd.push([o, o.parent]));
      for (const [o, par] of odd) par.remove(o);
      let obj;
      try {
        obj = skelClone(src.scene);
      } finally {
        for (const [o, par] of odd) par.add(o);
      }
      const mat = new THREE.MeshBasicMaterial({ color: 0x8a50ff, transparent: true, opacity: 0.42, depthWrite: false });
      obj.traverse((m) => {
        if (m.isMesh) {
          m.material = Array.isArray(m.material) ? m.material.map(() => mat) : mat;
          m.frustumCulled = false;
        }
      });
      const bones = [];
      const srcBones = [];
      src.scene.traverse((b) => b.isBone && srcBones.push(b));
      obj.traverse((b) => b.isBone && bones.push(b));
      this.ctx.scene.add(obj);
      f.clones.push({ obj, mat, bones, srcBones, dz: dz * u });
      this.ctx.fx.spark(new THREE.Vector3(f.x, 1.1 * u, f.z + dz * u), 2, 'counter');
    }
    f.cloneT = o.dur;
    f.clonePower = o.power || 0.6;
    sfx.superFlash();
  }

  dropClones(f) {
    if (!f.clones) return;
    for (const c of f.clones) {
      c.obj.parent && c.obj.parent.remove(c.obj);
      c.mat.dispose();
    }
    f.clones = null;
  }

  knockDown(e, dir) {
    const g = this.g;
    if (e.frozen) this.unfreeze(e);
    e.state = 'air';
    e.t = 0;
    e.vy = 4 * g.u;
    e.vx = dir * 3 * g.u;
    e.facing = -dir;
    e.atk = null;
    if (e.partner) this.enemyMotion(e, BM.down, true);
  }

  // ----- sections & spawning -----
  halfWidth() {
    const cam = this.ctx.camera;
    return Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * this.camDist() * cam.aspect * 0.92;
  }
  camDist() {
    const portrait = window.innerHeight > window.innerWidth;
    return (portrait ? 13 : 8.2) * this.g.u;
  }

  updateSections(dt) {
    const g = this.g;
    const u = g.u;
    const st = g.st;
    const next = st.sections[g.section + 1];
    const lead = Math.max(g.p.x, g.b && g.b.state !== 'down' ? -Infinity : -Infinity);
    if (g.lockX == null && next && lead > next.at * u - 2 * u) {
      g.section++;
      g.lockX = next.at * u;
      g.queue = next.enemies.slice();
      if (next.boss) g.queue.push({ boss: next.boss });
      g.spawnT = 0.4;
      g.side = Math.random() < 0.5 ? -1 : 1;
      $('bs-go').hidden = true;
      this.sectionStart(next);
    }
    if (g.lockX != null) {
      g.spawnT -= dt;
      const alive = g.enemies.filter((e) => e.hp > 0).length;
      const sec0 = st.sections[g.section];
      const max = (g.b ? 4 : 3) + (sec0.ambush ? 1 : 0);
      if (g.queue.length && g.spawnT <= 0 && alive < max) {
        g.spawnT = sec0.ambush ? rand(0.2, 0.45) : rand(0.6, 1.3);
        const q = g.queue.shift();
        if (q.boss) this.spawnBoss(q.boss);
        else if (typeof q === 'object') this.spawnEnemy(q.t, { ...q, ambush: sec0.ambush, wall: !!sec0.wall });
        else this.spawnEnemy(q, { ambush: sec0.ambush, wall: !!sec0.wall });
      }
      if (!g.queue.length && alive === 0 && !g.bonus && !(g.wall && !g.wall.done)) {
        const sec = st.sections[g.section];
        g.lockX = null;
        this.sectionEnd(sec);
        if (sec.boss) this.stageClear();
        else {
          $('bs-go').hidden = false;
          if (g.b && Math.random() < 0.5) this.fighterSay(g.b, pick(BUDDY_LINES.go));
          else if (g.sayCd <= 0) this.say(pick(LINES.go), 1.2);
          sfx.bell();
        }
      }
    }
  }

  spawnEnemy(type, o = {}) {
    const g = this.g;
    const u = g.u;
    let d = ENEMY[type] || ENEMY.punk;
    // ambushes come from both sides in turn; a closing wall sends them from the front
    let side = Math.random() < 0.5 ? -1 : 1;
    if (o.ambush === 'side') side = g.side = -(g.side || 1);
    if (o.wall) side = 1;
    const hw = this.halfWidth();
    const x = g.camX + side * (hw + 0.8 * u);
    const z = rand(-2, 2) * u;
    const pool = g.pools[type] || [];
    const partner = pool.find((pt) => !g.poolUsed.has(pt)) || null;
    let e;
    if (partner) {
      g.poolUsed.add(partner);
      partner.vrm.scene.visible = true;
      e = { obj: partner.vrm.scene, partner, rotBase: partner.baseRotY, name: `${d.name}（${(partner.rec && (partner.rec.title || partner.rec.fileName)) || ''}）`, scale: 1 };
    } else {
      const m = thugMesh(type, u);
      g.root.add(m.obj);
      e = { ...m, rotBase: 0, name: d.name, scale: d.scale };
    }
    // elites: named mid-bosses, plus the odd surprise "改" from stage 2 on
    const elite = o.elite || (!o.noElite && g.lv >= 1 && Math.random() < 0.07);
    let hp = d.hp + g.lv * 8;
    if (elite) {
      hp = Math.round(hp * (typeof elite === 'string' ? 2.8 : 1.9));
      d = { ...d, speed: d.speed * 1.15, score: d.score * 3 };
      e.name = typeof elite === 'string' ? `★${elite}` : `★${e.name}・改`;
      if (!e.partner) {
        e.obj.scale.multiplyScalar(1.15);
        e.scale *= 1.15;
        e.obj.traverse((m) => {
          if (m.material && m.material.color && m.material.color.getHex() === ENEMY[type].color) {
            m.material.color.setHex(0xd8a020);
            m.material.emissive = new THREE.Color(0x402800);
            m.material.metalness = 0.7;
          }
        });
      }
      if (typeof elite === 'string') {
        this.title(`中ボス  ${e.name}`);
        sfx.alarm();
      }
    }
    Object.assign(e, {
      type, x, z, y: 0, vy: 0, vx: 0, facing: -side, hp, maxHp: hp, state: 'enter', t: 0, cd: rand(0.6, 1.4),
      invuln: 0, def: d, isBoss: false, pushV: 0, motion: null, sayT: 0, walkPh: rand(0, 6), atk: null, elite: !!elite, guardHits: 0, guardBreak: 0,
    });
    e.enterX = g.camX + side * (hw - rand(0.6, 2) * u);
    if (o.ambush === 'drop') {
      // jumps down from above, somewhere on screen (not right on top of you)
      let dx = rand(-hw * 0.7, hw * 0.7);
      if (Math.abs(g.camX + dx - g.p.x) < 1.4 * u) dx += (dx < 0 ? -1.6 : 1.6) * u;
      e.x = clamp(g.camX + dx, g.camX - hw * 0.85, g.camX + hw * 0.85);
      e.y = 7 * u;
      e.state = 'air';
      e.dropIn = true;
      e.vx = 0;
      e.vy = 0;
      this.warnCircle(e.x, e.z, 0.9 * u, 0.9);
      if (e.partner) this.enemyMotion(e, BM.air, true);
    }
    g.enemies.push(e);
    if (Math.random() < 0.3 || elite) this.enemySay(e, pick(ENEMY_LINES.enter));
    return e;
  }

  spawnBoss(b) {
    const g = this.g;
    const u = g.u;
    let e;
    const pt = b.kind === 'model' && g.bossModel && g.bossModel.vrm ? g.bossModel : null;
    if (pt) {
      pt.vrm.scene.visible = true;
      e = { obj: pt.vrm.scene, partner: pt, rotBase: pt.baseRotY, name: `${b.name} ${(pt.rec && (pt.rec.title || pt.rec.fileName)) || ''}`.trim(), scale: 1 };
    } else {
      const m = thugMesh('boss', u);
      g.root.add(m.obj);
      e = { ...m, rotBase: 0, name: b.kind === 'model' ? `${b.name}ロボ` : b.name, scale: ENEMY.boss.scale };
    }
    const hp = ENEMY.boss.hp + g.lv * 90 + (b.final ? 120 : 0) + (g.b ? 80 : 0);
    const hw = this.halfWidth();
    const moves = [...ENEMY.boss.moves];
    if (g.lv >= 1) moves.push('ball', 'tatsu');
    Object.assign(e, {
      type: 'boss', x: g.camX + hw + 1 * u, z: 0, y: 0, vy: 0, vx: 0, facing: -1, hp, maxHp: hp, state: 'enter', t: 0, cd: 1.5,
      invuln: 0, def: { ...ENEMY.boss, moves }, isBoss: true, pushV: 0, motion: null, sayT: 0, walkPh: 0, enterX: g.camX + hw * 0.5, final: !!b.final, superT: 6, atk: null,
    });
    g.enemies.push(e);
    g.boss = e;
    music.play('boss');
    sfx.alarm();
    this.title(`BOSS  ${e.name}`);
    // the boss walks in, then the story
    setTimeout(() => this.g === g && this.dialog(BRAWL_STORY[g.stageIdx].preBoss, () => this.renderHUD()), 1600);
    this.renderHUD();
  }

  enemyMotion(e, m, restart = false) {
    if (!e.partner || (e.motion === m && !restart)) return;
    e.motion = m;
    e.partner.setMotion(fast(m, 0.08), true);
  }

  enemySay(e, text, sec = 1.8) {
    e.sayText = text;
    e.sayT = sec;
  }

  // the fighter an enemy goes after
  targetOf(e) {
    let best = null;
    let bd = Infinity;
    for (const f of this.fighters()) {
      if (['dead'].includes(f.state) || (f.state === 'down' && f.hp <= 0)) continue;
      const d = Math.abs(f.x - e.x) + Math.abs(f.z - e.z) * 1.5 + (f.state === 'down' ? 4 : 0) + (e.lastTarget === f ? -0.5 : 0);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    e.lastTarget = best;
    return best;
  }

  // ----- enemy AI -----
  updateEnemies(dt) {
    const g = this.g;
    const u = g.u;
    const attackers = g.enemies.filter((e) => e.token).length;
    for (const e of g.enemies) {
      e.t += dt;
      e.invuln -= dt;
      e.sayT -= dt;
      e.cd -= dt;
      if (e.guardBreak > 0) e.guardBreak -= dt;
      if (e.superT != null) e.superT -= dt;
      const d = e.def;
      const tgt = this.targetOf(e) || g.p;
      const toX = tgt.x - e.x;
      if (e.state === 'enter') {
        e.x += Math.sign(e.enterX - e.x) * d.speed * u * dt;
        e.facing = Math.sign(e.enterX - e.x) || e.facing;
        if (Math.abs(e.enterX - e.x) < 0.2 * u) {
          e.state = 'walk';
          e.t = 0;
        }
        this.animWalk(e, dt, true);
      } else if (e.state === 'walk' || e.state === 'idle') {
        e.facing = Math.sign(toX) || e.facing;
        const maxTok = (g.b ? 3 : 2) + (e.isBoss ? 1 : 0);
        if (!e.token && attackers < maxTok && e.cd <= 0) e.token = true;
        const want = e.token ? (d.keep ? d.keep * u : 0.95 * u * (e.isBoss ? 1.2 : 1)) : 2.6 * u;
        let tx = tgt.x - Math.sign(toX || 1) * want;
        // stay where you can be seen (and hit back): never hang around off screen
        const hwS = this.halfWidth();
        tx = clamp(tx, g.camX - hwS + 0.8 * u, g.camX + hwS - 0.8 * u);
        const tz = e.token ? tgt.z : tgt.z + (e.x < tgt.x ? -1 : 1) * 1.2 * u;
        const dx = tx - e.x;
        const dz = tz - e.z;
        const sp = d.speed * u * (tgt.state === 'down' ? 0.5 : 1);
        let moving = false;
        if (Math.abs(dx) > 0.15 * u) {
          e.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
          moving = true;
        }
        if (Math.abs(dz) > 0.1 * u) {
          e.z += Math.sign(dz) * Math.min(Math.abs(dz), sp * 0.7 * dt);
          moving = true;
        }
        e.state = moving ? 'walk' : 'idle';
        this.animWalk(e, dt, moving);
        if (e.token && e.cd <= 0 && tgt.state !== 'dead') this.chooseAttack(e, tgt, Math.abs(toX), Math.abs(tgt.z - e.z), dt);
      } else if (e.state === 'attack') {
        this.runAttack(e, dt);
      } else if (e.state === 'hugging') {
        const f = e.huggee;
        if (!f || f.state !== 'held') {
          e.state = 'walk';
          e.cd = 1;
          this.enemyMotion(e, BM.fight);
        } else if (e.t > 1.8) {
          // squeeze over: slam them down
          f.heldBy = null;
          this.downFighter(f, e.facing, 8);
          e.state = 'walk';
          e.cd = 1.2;
        }
        if (!e.partner) {
          e.parts.armL.rotation.x = e.parts.armR.rotation.x = -1.4;
          e.parts.armL.rotation.z = -0.4;
          e.parts.armR.rotation.z = 0.4;
        }
      } else if (e.state === 'hurt') {
        e.x += e.pushV * dt;
        e.pushV *= Math.exp(-dt * 8);
        if (!e.partner) e.body.rotation.x = -0.35 * Math.max(0, 1 - e.t / 0.35);
        if (e.t > 0.4) {
          e.state = 'walk';
          e.cd = Math.max(e.cd, 0.3);
          if (!e.partner) e.body.rotation.x = 0;
        }
      } else if (e.state === 'stun') {
        e.stunT -= dt;
        if (!e.partner) {
          e.body.rotation.z = e.frozen ? 0 : Math.sin(e.t * 40) * 0.05;
        }
        if (e.stunT <= 0) {
          if (e.frozen) this.unfreeze(e);
          e.state = 'walk';
          e.cd = Math.max(e.cd, 0.4);
          if (!e.partner) e.body.rotation.z = 0;
        }
      } else if (e.state === 'grabbed') {
        if (!e.partner) e.body.rotation.x = -0.25;
        else this.enemyMotion(e, BM.fight);
      } else if (e.state === 'air' || e.state === 'thrown') {
        e.vy -= 16 * u * dt;
        e.y += e.vy * dt;
        e.x += e.vx * dt;
        if (!e.partner && !e.dropIn) e.body.rotation.x = Math.max(-1.5, e.body.rotation.x - dt * 6);
        if (e.dropIn && e.y <= 0) {
          // landed on its feet
          e.y = 0;
          e.dropIn = false;
          e.state = 'walk';
          e.cd = 0.6;
          sfx.land();
          g.shake = Math.max(g.shake, 0.25);
          for (const f of this.fighters()) if (Math.abs(f.x - e.x) < 0.8 * u && Math.abs(f.z - e.z) < 0.6 * u && f.y < 0.5 * u) this.hurtFighter(f, 8, Math.sign(f.x - e.x) || 1, true);
          if (e.partner) this.enemyMotion(e, BM.fight, true);
        }
        if (e.state === 'thrown') {
          for (const o of g.enemies) {
            if (o === e || o.hp <= 0 || e.thrownHit.has(o) || ['down', 'air', 'thrown', 'enter'].includes(o.state)) continue;
            if (Math.abs(o.x - e.x) < 0.7 * u && Math.abs(o.z - e.z) < 0.6 * u) {
              e.thrownHit.add(o);
              this.damage(o, 10, Math.sign(e.vx) || 1, { knock: true });
            }
          }
        }
        if (e.y <= 0 && (e.state === 'air' || e.state === 'thrown')) {
          e.y = 0;
          e.state = 'down';
          e.t = 0;
          sfx.punch('thud');
          g.shake = Math.max(g.shake, 0.2);
          if (!e.partner) e.body.rotation.x = -1.5;
        }
      } else if (e.state === 'down') {
        if (!e.partner) e.body.rotation.x = -1.5;
        if (e.t > 1.0) {
          if (e.hp <= 0) {
            e.state = 'dead';
            e.t = 0;
            if (Math.random() < 0.5 || e.isBoss) this.enemySay(e, pick(e.isBoss ? ENEMY_LINES.bossKo : ENEMY_LINES.ko), 2);
            g.score += d.score;
            if (e.elite) this.addItem(Math.random() < 0.6 ? 'meat' : 'money', e.x, e.z);
            if (e.isBoss) this.bossDefeated(e);
          } else {
            e.state = 'walk';
            e.invuln = 0.6;
            e.cd = 0.8;
            if (!e.partner) e.body.rotation.x = 0;
            else this.enemyMotion(e, BM.fight, true);
          }
        }
      } else if (e.state === 'dead') {
        e.obj.visible = Math.floor(e.t * 12) % 2 === 0;
        if (e.t > 1.0) e.remove = true;
      }
      e.z = clamp(e.z, -2.2 * u, 2.2 * u);
      // the closing wall shoves enemies along too
      if (g.wall && e.hp > 0) e.x = Math.max(e.x, g.camX - this.halfWidth() + 0.6 * u);
      // safety net: anyone stuck off screen for a while comes back in from the edge
      if (e.hp > 0 && ['walk', 'idle'].includes(e.state) && Math.abs(e.x - g.camX) > this.halfWidth() + 0.3 * u) {
        e.offT = (e.offT || 0) + dt;
        if (e.offT > 2.5) {
          const side = Math.sign(e.x - g.camX) || 1;
          e.x = g.camX + side * (this.halfWidth() + 0.8 * u);
          e.enterX = g.camX + side * (this.halfWidth() - 1.2 * u);
          e.state = 'enter';
          e.offT = 0;
        }
      } else e.offT = 0;
      e.obj.position.set(e.x, e.y, e.z);
      if (!(e.atk && e.atk.spinning)) e.obj.rotation.y = (e.rotBase || 0) + (e.facing > 0 ? Math.PI / 2 : -Math.PI / 2);
      if (e.partner) e.partner.update(dt, { lookTarget: null });
      if (!['attack', 'walk', 'idle', 'enter'].includes(e.state)) e.token = false;
    }
    for (const e of g.enemies.filter((x) => x.remove)) {
      if (e.iceMesh) this.unfreeze(e);
      if (e.partner) {
        e.partner.vrm.scene.visible = false; // (obj is the same scene)
        g.poolUsed.delete(e.partner);
      } else {
        g.root.remove(e.obj);
        e.obj.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      }
    }
    g.enemies = g.enemies.filter((x) => !x.remove);
  }

  chooseAttack(e, tgt, adx, adz, dt) {
    const d = e.def;
    const g = this.g;
    const u = g.u;
    const inZ = adz < 0.4 * u;
    // ranged attacks only from inside the screen
    const onScreen = Math.abs(e.x - g.camX) < this.halfWidth() - 0.6 * u;
    const inX = adx < d.range * u * (e.isBoss ? 1.15 : 1) + 0.1 * u;
    const opts = [];
    for (const k of d.moves) {
      const A = ATK[k];
      if (k === 'dash' || k === 'charge') {
        if (inZ && adx > 1.6 * u && adx < 4.5 * u) opts.push(k);
      } else if (k === 'jump') {
        if (adx > 1.5 * u && adx < 3.5 * u && adz < 1 * u) opts.push(k);
      } else if (k === 'ball') {
        if (inZ && adx > 3 * u && onScreen) opts.push(k);
      } else if (k === 'toss') {
        if (inZ && adx > 1.8 * u && adx < 6 * u && onScreen && g.tossCd <= 0) opts.push(k);
      } else if (k === 'shoryu') {
        if (inX && inZ && tgt.y > 0.3 * u) opts.push(k, k, k);
        else if (inX && inZ && Math.random() < 0.3) opts.push(k);
      } else if (inX && inZ && !A.leap) opts.push(k);
    }
    // the boss's big move when it gets angry
    if (e.isBoss && e.hp < e.maxHp * 0.5 && e.superT <= 0 && inZ && adx < 8 * u) {
      e.superT = 14;
      return this.startEnemyAttack(e, 'super', tgt);
    }
    if (!opts.length) return;
    // occasionally hold back so it isn't a constant barrage
    if ((opts.includes('dash') || opts.includes('jump') || opts.includes('charge') || opts.includes('ball') || opts.includes('toss')) && !inX && Math.random() > dt * 2.5) return;
    this.startEnemyAttack(e, pick(opts), tgt);
  }

  startEnemyAttack(e, kind, tgt) {
    const def = ATK[kind];
    const g = this.g;
    const u = g.u;
    e.atk = { kind, def, t: 0, done: new Set(), seqI: -1, tgt, hitSet: new Set() };
    e.state = 'attack';
    e.facing = Math.sign(tgt.x - e.x) || e.facing;
    if (def.leap) {
      e.vy = 6.5 * u;
      e.vx = clamp((tgt.x - e.x) / 0.9, -5 * u, 5 * u);
    }
    if (kind === 'super') {
      this.enemySay(e, pick(ENEMY_LINES.super), 1.6);
      this.title('⚠ DANGER ⚠');
      g.hitStop = 0.3;
    } else if (e.isBoss && Math.random() < 0.35) this.enemySay(e, pick(['くらえっ！', 'これでも食らいな！', 'そらっ！', 'まだまだぁ！']), 1.2);
  }

  runAttack(e, dt) {
    const g = this.g;
    const u = g.u;
    const A = e.atk;
    const def = A.def;
    A.t += dt;
    // motions for model enemies
    if (e.partner) {
      let si = -1;
      def.seq.forEach(([t0], i) => A.t >= t0 && (si = i));
      if (si !== A.seqI && si >= 0) {
        A.seqI = si;
        this.enemyMotion(e, def.seq[si][1], true);
      }
    }
    if (def.move && A.t > def.move[0] && A.t < def.move[1]) e.x += e.facing * def.move[2] * u * dt;
    if (def.leap) {
      e.vy -= 16 * u * dt;
      e.y = Math.max(0, e.y + e.vy * dt);
      e.x += e.vx * dt;
    }
    if (def.ball && A.t >= def.ball && !A.ballDone) {
      A.ballDone = true;
      const pos = new THREE.Vector3(e.x + e.facing * 0.6 * u, 1.2 * u, e.z);
      if (def.bottle) {
        g.tossCd = rand(2.2, 3.2);
        g.projectiles.push({ ball: this.bottle(pos), x: pos.x, z: pos.z, vx: e.facing * 4.6 * u, t: 0, dmg: def.dmg, spin: true });
        sfx.whoosh(1);
      } else {
        const ball = this.ctx.fx.ball(pos, false);
        g.projectiles.push({ ball, x: pos.x, z: pos.z, vx: e.facing * 5.5 * u, t: 0, dmg: def.dmg });
        sfx.fireball();
      }
    }
    if (def.beam) {
      if (!A.beamFx && A.t >= def.beam[0] - 0.05) {
        A.beamFx = true;
        this.ctx.fx.beam(new THREE.Vector3(e.x + e.facing * 0.5 * u, 1.25 * u, e.z), e.facing, def.range * u, def.beam[def.beam.length - 1] - def.beam[0] + 0.3);
        sfx.beam();
        g.shake = 0.8;
      }
      def.beam.forEach((ht, hi) => {
        if (A.t < ht || A.done.has(hi)) return;
        A.done.add(hi);
        for (const f of this.fighters()) {
          const dx = (f.x - e.x) * e.facing;
          if (dx > 0 && dx < def.range * u && Math.abs(f.z - e.z) < 0.7 * u) this.hurtFighter(f, def.dmg, e.facing, hi === def.beam.length - 1, true);
        }
      });
    }
    def.hits.forEach((ht, hi) => {
      if (A.t < ht || A.done.has(hi)) return;
      A.done.add(hi);
      const last = hi === def.hits.length - 1;
      const reach = def.range * u * (e.isBoss ? 1.2 : 1);
      for (const f of this.fighters()) {
        if (def.once && A.hitSet.has(f)) continue;
        const dx = (f.x - e.x) * e.facing;
        if (!(dx > -0.25 * u && dx < reach && Math.abs(f.z - e.z) < 0.5 * u)) continue;
        if (def.low && f.y > 0.3 * u) continue; // jump over a sweep
        if (Math.abs(f.y - e.y) > 1.2 * u) continue;
        A.hitSet.add(f);
        if (def.hug) {
          if (f.invuln > 0 || !['idle', 'walk', 'attack', 'hurt'].includes(f.state)) continue;
          this.startHug(e, f);
          return;
        }
        this.hurtFighter(f, def.dmg, e.facing, (def.knock && (last || def.once)) || def.lastKnock);
      }
    });
    this.animAttack(e, A);
    if (A.t >= def.dur && e.state === 'attack') {
      e.state = 'walk';
      e.y = 0;
      e.atk = null;
      e.cd = rand(0.9, 1.8) * (e.isBoss ? 0.6 : 1);
      if (A.kind === 'toss') e.cd = rand(3, 4.5);
      e.token = Math.random() < 0.6;
      if (e.partner) this.enemyMotion(e, BM.fight, true);
      if (!e.partner) this.resetRobot(e);
    }
  }

  startHug(e, f) {
    e.state = 'hugging';
    e.t = 0;
    e.huggee = f;
    e.atk = null;
    f.state = 'held';
    f.t = 0;
    f.mash = 0;
    f.heldBy = e;
    f.act = null;
    if (f.grab) {
      f.grab.state = 'walk';
      f.grab = null;
    }
    f.x = e.x + e.facing * 0.6 * this.g.u;
    f.z = e.z;
    f.facing = -e.facing;
    this.setFMotion(f, M('banzai'), 0.1, true);
    if (f.kind === 'player') {
      this.say(pick(LINES.hug), 1.4);
      this.title('連打で振りほどけ！');
    }
    sfx.throwHit();
  }

  updateProjectiles(dt) {
    const g = this.g;
    const u = g.u;
    g.projectiles = g.projectiles.filter((pr) => {
      pr.t += dt;
      pr.x += pr.vx * dt;
      pr.ball.obj.position.set(pr.x, 1.2 * u, pr.z);
      if (pr.spin) pr.ball.obj.rotation.z += dt * 14;
      for (const f of this.fighters()) {
        if (Math.abs(pr.x - f.x) < 0.5 * u && Math.abs(pr.z - f.z) < 0.5 * u && f.y < 1.2 * u && f.invuln <= 0 && !['down', 'dead'].includes(f.state)) {
          this.hurtFighter(f, pr.dmg, Math.sign(pr.vx), true, true);
          pr.ball.remove();
          return false;
        }
      }
      if (pr.t > 3) {
        pr.ball.remove();
        return false;
      }
      return true;
    });
    // your own fireballs pierce through
    g.shots = g.shots.filter((pr) => {
      pr.t += dt;
      pr.x += pr.vx * dt;
      pr.ball.obj.position.set(pr.x, pr.y ?? 1.2 * u, pr.z);
      for (const e of g.enemies) {
        if (pr.hit.has(e) || e.hp <= 0 || ['dead', 'enter', 'down'].includes(e.state)) continue;
        if (Math.abs(pr.x - e.x) < 0.6 * u && Math.abs(pr.z - e.z) < 0.6 * u) {
          pr.hit.add(e);
          this.damage(e, pr.dmg, Math.sign(pr.vx), { knock: !pr.freeze, special: true, freeze: pr.freeze }, pr.owner);
        }
      }
      if (pr.t > 1.6) {
        pr.ball.remove();
        return false;
      }
      return true;
    });
  }

  // procedural animation for the robots
  animWalk(e, dt, moving) {
    if (e.partner) {
      this.enemyMotion(e, moving ? M('walk') : BM.fight);
      return;
    }
    const P = e.parts;
    e.walkPh += dt * (moving ? 9 : 2);
    const sw = moving ? Math.sin(e.walkPh) * 0.6 : 0;
    P.legL.rotation.x = sw;
    P.legR.rotation.x = -sw;
    P.armL.rotation.x = -0.4 - sw * 0.5;
    P.armR.rotation.x = -0.4 + sw * 0.5;
    P.armL.rotation.z = 0.15;
    P.armR.rotation.z = -0.15;
    e.body.position.y = moving ? Math.abs(Math.cos(e.walkPh)) * 0.03 : Math.sin(e.walkPh) * 0.01;
    e.body.rotation.x = 0;
    e.body.rotation.y = 0;
  }

  resetRobot(e) {
    const P = e.parts;
    for (const k of ['armL', 'armR', 'legL', 'legR', 'torso']) P[k].rotation.set(0, 0, 0);
    e.body.rotation.set(0, 0, 0);
    e.body.position.y = 0;
  }

  animAttack(e, A) {
    if (e.partner) return;
    const P = e.parts;
    const def = A.def;
    const k = A.kind;
    const h0 = def.hits[0] ?? def.ball ?? (def.beam ? def.beam[0] : 0.4);
    const pre = clamp01(A.t / h0);
    const aft = clamp01((A.t - h0) / 0.15);
    if (k === 'punch' || k === 'heavy' || k === 'upper') {
      P.armR.rotation.x = -0.4 + 0.8 * pre - (k === 'upper' ? 3.0 : 2.2) * aft;
      P.torso.rotation.y = 0.4 * pre - 0.6 * aft;
    } else if (k === 'combo') {
      const n = def.hits.filter((t) => A.t >= t).length;
      const arm = n % 2 ? P.armL : P.armR;
      const other = n % 2 ? P.armR : P.armL;
      arm.rotation.x = -1.6;
      other.rotation.x = -0.4;
      P.torso.rotation.y = n % 2 ? 0.4 : -0.4;
    } else if (k === 'sweep') {
      e.body.position.y = -0.35 * pre;
      P.legR.rotation.x = -1.5 * aft;
      P.legR.rotation.y = 1.2 * aft;
    } else if (k === 'dash' || k === 'spin') {
      P.legR.rotation.x = -1.5 * aft;
      e.body.rotation.x = 0.2 * aft;
    } else if (k === 'jump') {
      P.legL.rotation.x = -1.2;
      P.legR.rotation.x = A.t > 0.35 ? -1.5 : -1.0;
    } else if (k === 'charge') {
      e.body.rotation.x = 0.4 * pre;
      P.armL.rotation.x = P.armR.rotation.x = -1.3;
      P.legL.rotation.x = Math.sin(A.t * 20) * 0.7;
      P.legR.rotation.x = -Math.sin(A.t * 20) * 0.7;
    } else if (k === 'hug') {
      P.armL.rotation.x = P.armR.rotation.x = -1.5 * pre;
      P.armL.rotation.z = -0.5 * pre;
      P.armR.rotation.z = 0.5 * pre;
    } else if (k === 'shoryu') {
      P.armR.rotation.x = -3.0 * pre;
      e.body.position.y = Math.sin(clamp01(A.t / def.dur) * Math.PI) * 0.6;
    } else if (k === 'tatsu') {
      A.spinning = true;
      e.obj.rotation.y += 25 * (1 / 60);
      P.legR.rotation.z = -1.4;
      e.body.position.y = 0.3;
    } else {
      P.armL.rotation.x = P.armR.rotation.x = -1.6 * pre;
    }
  }

  hurtFighter(f, dmg, dir, heavy, ranged = false) {
    const g = this.g;
    if (f.invuln > 0 || ['down', 'dead', 'held'].includes(f.state) || g.cleared) return;
    if (f.grab) {
      f.grab.state = 'walk';
      f.grab = null;
    }
    dmg = bdmg(dmg, true);
    f.hp -= dmg;
    f.act = null;
    f.t = 0;
    f.combo = 0;
    sfx.punch(heavy ? 'heavy' : 'hurt');
    this.ctx.fx.spark(new THREE.Vector3(f.x, f.y + 1.3 * g.u, f.z + 0.2 * g.u), 2, 'hit');
    if (f.kind === 'player') {
      $('bs-hurt').classList.remove('on');
      void $('bs-hurt').offsetWidth;
      $('bs-hurt').classList.add('on');
    }
    if (f.weapon && heavy) this.dropWeapon(f, false);
    if (heavy || f.hp <= 0 || f.y > 0.1 * g.u) this.downFighter(f, dir);
    else {
      f.state = 'hurt';
      f.pushV = dir * 1.5 * g.u;
      if (f.kind === 'player') this.ctx.react('hit', 0.4);
      else f.partner.react('hit', 0.4);
    }
    if (f.kind === 'player' && g.sayCd <= 0 && Math.random() < 0.35) this.say(pick(LINES.hit), 1);
    if (f.kind === 'buddy' && f.hp <= 0) this.fighterSay(f, pick(BUDDY_LINES.down));
    this.renderHUD();
  }

  downFighter(f, dir, dmg = 0) {
    const g = this.g;
    f.hp -= dmg;
    f.state = 'down';
    f.t = 0;
    f.y = 0;
    f.act = null;
    f.pushV = dir * 3 * g.u;
    this.setFMotion(f, BM.down, 0.06, true);
    if (f.kind === 'player') this.renderHUD();
  }

  loseLife() {
    const g = this.g;
    const p = g.p;
    g.lives--;
    // like a real brawler: losing a life costs you a star
    if (p.star > 1) {
      p.star--;
      p.starExp = STAR_EXP[p.star - 1];
    }
    if (g.lives <= 0) {
      p.state = 'dead';
      p.t = 0;
      g.over = true;
      music.jingle('over', null);
      this.setFMotion(p, BM.ko, 0.1, true);
      this.say('うぅ…もう動けない…', 2.4);
      $('bs-pad').hidden = true;
    } else {
      p.hp = 100;
      p.sp = 100;
      p.state = 'idle';
      p.invuln = 2.5;
      this.title('もう一回！');
      sfx.bell();
      for (const e of g.enemies) if (e.hp > 0 && Math.abs(e.x - p.x) < 3 * g.u && !e.isBoss) this.knockDown(e, Math.sign(e.x - p.x) || 1);
      this.setFMotion(p, BM.fight, 0.15, true);
    }
    this.renderHUD();
  }

  // at half health the boss gets serious once: calls for backup and speeds up
  bossPhase2(e) {
    const g = this.g;
    // at half health the boss gets serious once: calls for backup and speeds up
    e.phase2 = true;
    e.def = { ...e.def, speed: e.def.speed * 1.25 };
    this.title('BOSS 本気モード！');
    this.enemySay(e, pick(['まだだ…！ 野郎ども、出てこい！', 'ここからが本番だ！', '手加減はおしまいだ！']), 2);
    sfx.alarm();
    g.shake = 0.6;
    for (const t of g.lv >= 3 ? ['shield', 'thrower'] : ['punk', 'kicker']) this.spawnEnemy(t, { noElite: true, ambush: g.lv >= 2 ? 'drop' : null });
  }

  bossDefeated(e) {
    const g = this.g;
    g.hitStop = 0.6;
    for (const o of g.enemies) if (o !== e && o.hp > 0) {
      o.hp = 0;
      this.knockDown(o, Math.sign(o.x - e.x) || 1);
    }
  }

  stageClear() {
    const g = this.g;
    if (g.cleared) return;
    g.cleared = true;
    music.jingle('clear', null);
    this.title('STAGE CLEAR!');
    this.setFMotion(g.p, M('peace'), 0.2, true);
    if (g.b) this.setFMotion(g.b, M('guts'), 0.2, true);
    $('bs-pad').hidden = true;
    const bonus = g.p.hp * 50 + g.lives * 1000 + (g.b ? Math.max(0, g.b.hp) * 20 : 0);
    g.score += bonus;
    const sv = this.loadSave();
    sv.cleared = Math.max(sv.cleared, g.stageIdx + 1);
    sv.best = Math.max(sv.best, g.score);
    this.storeSave(sv);
    setTimeout(() => {
      if (this.g !== g) return;
      this.dialog(BRAWL_STORY[g.stageIdx].outro, () => this.showResult(true, bonus));
    }, 2200);
  }

  showResult(ok, bonus = 0) {
    const g = this.g;
    const last = g.stageIdx === BRAWL_STAGES.length - 1;
    $('bs-r-title').textContent = ok ? (last ? '🎉 ALL CLEAR! 🎉' : 'STAGE CLEAR') : 'GAME OVER';
    $('bs-r-score').textContent = g.score.toLocaleString();
    $('bs-r-info').textContent = ok ? `ボーナス +${bonus.toLocaleString()}　必殺技 ★${g.p.star}` : `${g.st.name}で力尽きた…`;
    $('bs-next').hidden = !ok || last;
    $('bs-again').textContent = ok ? 'もう一回' : 'コンティニュー';
    $('bs-result').hidden = false;
    if (!ok) {
      const sv = this.loadSave();
      sv.best = Math.max(sv.best, g.score);
      this.storeSave(sv);
    }
  }

  // ----- section events & stage gimmicks -----
  sectionStart(sec) {
    const g = this.g;
    const u = g.u;
    g.hzT = 2.2;
    if (sec.ambush === 'side') this.title('挟み撃ち！');
    else if (sec.ambush === 'drop') this.title('上から来るぞ！');
    if (sec.hazard) {
      const v = g.st.vehicle;
      const msg = { car: `${v ? v.name : 'クルマ'}に注意！ 赤い線から逃げて`, crate: '落下物注意！ 影から離れて', vent: '足元注意！ 光った場所から離れて' }[sec.hazard.kind];
      setTimeout(() => this.g === g && !g.talk && this.say(`⚠ ${msg}（敵も巻き込めるよ）`, 2.6), sec.ambush ? 1300 : 300);
    }
    if (sec.bonus) {
      this.title('ボーナスタイム！');
      this.say(`時間内に箱を全部こわせ！（${sec.bonus.n}こ）`, 2.4);
      const hw = this.halfWidth();
      g.bonus = { t: sec.bonus.time, left: sec.bonus.n, n: sec.bonus.n, crates: [] };
      for (let i = 0; i < sec.bonus.n; i++) {
        const x = g.lockX - hw * 0.8 + (i + 0.5) * ((hw * 1.6) / sec.bonus.n) + rand(-0.3, 0.3) * u;
        const d = this.addCrate(x, rand(-1.8, 1.8) * u, { bonus: true });
        g.bonus.crates.push(d);
      }
      sfx.bell();
    }
    if (sec.wall) {
      g.wall = { to: sec.wall.to * u, speed: sec.wall.speed * u, done: false, mesh: this.wallMesh() };
      this.title('強制スクロール！');
      this.say('うしろから壁が迫ってくる！ 前へ進みながら戦え！', 2.6);
      sfx.alarm();
    }
  }

  sectionEnd(sec) {
    const g = this.g;
    if (g.wall) {
      const m = g.wall.mesh;
      g.wall = null;
      this.fadeOut(m);
    }
  }

  updateEvents(dt) {
    const g = this.g;
    const u = g.u;
    g.guardSayT -= dt;
    g.tossCd -= dt;
    for (const w of g.spin) w.rotation.z += dt * 0.12;
    // conveyor belts carry everyone standing on them
    for (const b of g.belts) {
      b.tex.offset.x -= (b.speed / (2 * u)) * dt;
      const hwB = this.halfWidth();
      // only what's on screen rides the belt (so nobody gets carried off for good)
      const ents = [...this.fighters(), ...g.enemies.filter((e) => e.hp > 0 && e.state !== 'enter' && Math.abs(e.x - g.camX) < hwB - 0.5 * u)];
      for (const f of ents) if (f.x > b.x0 && f.x < b.x1 && f.y < 0.1 * u && f.z > -2.4 * u && f.z < 2.4 * u) f.x += b.speed * dt;
    }
    const sec = g.st.sections[g.section];
    const live = g.lockX != null && sec && !g.cleared && !g.over && !(g.boss && g.boss.hp <= 0);
    // hazards fire on a timer while the section is on
    if (live && sec.hazard) {
      g.hzT -= dt;
      if (g.hzT <= 0) {
        g.hzT = sec.hazard.every || 5;
        this.fireHazard(sec.hazard.kind);
      }
    }
    g.hz = g.hz.filter((h) => h.tick(dt) !== false);
    // the bonus game
    if (g.bonus) {
      const B = g.bonus;
      B.t -= dt;
      this.evText(`🎁 ボーナス　⏱ ${Math.max(0, B.t).toFixed(1)}　のこり ${B.left}`);
      if (B.left <= 0 || B.t <= 0) {
        const perfect = B.left <= 0;
        for (const d of B.crates) if (!d.broken) {
          d.broken = true;
          this.fadeOut(d.obj);
        }
        g.bonus = null;
        this.evText('');
        if (perfect) {
          g.score += 5000;
          this.title('PERFECT! +5000');
          sfx.levelUp();
        } else this.title(`${B.n - B.left} / ${B.n} こわした！`);
      }
    }
    // the closing wall: the screen moves on its own
    if (g.wall && !g.wall.done) {
      const W = g.wall;
      if (live) g.lockX = Math.min(W.to, g.lockX + W.speed * dt);
      if (g.lockX >= W.to) W.done = true;
      const hw = this.halfWidth();
      W.mesh.position.x = g.camX - hw + 0.2 * u;
      W.mesh.children[1].material.opacity = 0.35 + Math.sin(g.t * 8) * 0.15;
      if (!g.queue.length && g.enemies.every((e) => e.hp <= 0) && W.done === false && g.lockX < W.to) W.speed = Math.max(W.speed, 3.5 * u); // nobody left: hurry on
    }
  }

  fireHazard(kind) {
    const g = this.g;
    const u = g.u;
    const hw = this.halfWidth();
    const alive = this.fighters().filter((f) => f.state !== 'dead');
    const tgt = pick(alive.length ? alive : [g.p]);
    if (kind === 'car') {
      // a vehicle tears across one lane: aimed at where you stand
      const z = clamp(tgt.z, -1.8 * u, 1.8 * u);
      const dir = Math.random() < 0.5 ? -1 : 1;
      const v = g.st.vehicle || { name: 'クルマ', color: 0xcc3030, len: 2.4 };
      const warn = this.warnLane(z, hw);
      sfx.alarm();
      let t = 0;
      let car = null;
      const hit = new Set();
      g.hz.push({
        tick: (dt) => {
          t += dt;
          if (t < 1.3) {
            warn.position.x = g.camX;
            warn.material.opacity = 0.25 + (Math.floor(t * 8) % 2) * 0.3;
            return true;
          }
          if (!car) {
            this.fadeOut(warn, 0);
            car = this.vehicleMesh(v);
            car.position.set(g.camX - dir * (hw + 3 * u), 0, z);
            car.rotation.y = dir > 0 ? 0 : Math.PI;
            sfx.dash();
          }
          car.position.x += dir * 15 * u * dt;
          const half = ((v.len || 2.4) / 2 + 0.3) * u;
          for (const f of this.fighters()) {
            if (hit.has(f) || Math.abs(f.x - car.position.x) > half || Math.abs(f.z - z) > 0.7 * u || f.y > 1 * u) continue;
            hit.add(f);
            this.hurtFighter(f, 18, dir, true);
          }
          for (const e of g.enemies) {
            if (hit.has(e) || e.hp <= 0 || ['dead', 'enter', 'down', 'air', 'thrown'].includes(e.state) || e.y > 1 * u) continue;
            if (Math.abs(e.x - car.position.x) > half || Math.abs(e.z - z) > 0.7 * u) continue;
            hit.add(e);
            this.damage(e, e.isBoss ? 40 : 45, dir, { knock: true, hazard: true });
            this.popMark(new THREE.Vector3(e.x, 2 * u, e.z), '巻き込み！', 'gold');
            g.score += 300;
          }
          if (Math.abs(car.position.x - g.camX) > hw + 4 * u && t > 1.6) {
            this.fadeOut(car, 0);
            return false;
          }
          return true;
        },
      });
    } else if (kind === 'crate') {
      // crates from a crane: a shadow grows, then it drops
      const spots = [[tgt.x, tgt.z], [g.camX + rand(-hw * 0.7, hw * 0.7), rand(-1.8, 1.8) * u]];
      if (Math.random() < 0.5) spots.push([tgt.x + rand(-2, 2) * u, clamp(tgt.z + rand(-1, 1) * u, -2 * u, 2 * u)]);
      for (const [x, z] of spots) this.dropCrate(x, z);
    } else if (kind === 'vent') {
      // steam / flames / fireworks burst from glowing spots on the floor
      const spots = [[tgt.x, tgt.z]];
      for (let i = 0; i < 3; i++) spots.push([g.camX + rand(-hw * 0.8, hw * 0.8), rand(-2, 2) * u]);
      for (const [x, z] of spots) this.burst(x, z);
    }
  }

  dropCrate(x, z) {
    const g = this.g;
    const u = g.u;
    const warn = this.warnCircle(x, z, 0.85 * u, 1.15);
    let t = 0;
    let box = null;
    g.hz.push({
      tick: (dt) => {
        t += dt;
        if (t < 0.8) return true;
        if (!box) {
          box = this.crateMesh();
          box.position.set(x, 7 * u, z);
          g.root.add(box);
        }
        box.position.y = Math.max(0, 7 * u * (1 - (t - 0.8) / 0.35));
        if (t < 1.15) return true;
        sfx.explode(0.5);
        g.shake = Math.max(g.shake, 0.35);
        this.ctx.fx.spark(new THREE.Vector3(x, 0.4 * u, z), 2, 'guard');
        for (const f of this.fighters()) if (Math.hypot(f.x - x, (f.z - z) * 1.3) < 0.95 * u) this.hurtFighter(f, 15, Math.sign(f.x - x) || 1, true);
        for (const e of g.enemies) {
          if (e.hp <= 0 || ['dead', 'enter', 'air', 'thrown'].includes(e.state)) continue;
          if (Math.hypot(e.x - x, (e.z - z) * 1.3) < 0.95 * u) {
            this.damage(e, 30, Math.sign(e.x - x) || 1, { knock: true, hazard: true });
            this.popMark(new THREE.Vector3(e.x, 2 * u, e.z), '巻き込み！', 'gold');
            g.score += 300;
          }
        }
        // some crates stay: smash them for goodies
        if (Math.random() < 0.4 && g.drums.length < 40) g.drums.push({ obj: box, x, z, hp: 1, empty: true });
        else this.fadeOut(box, 0.3);
        this.fadeOut(warn, 0);
        return false;
      },
    });
  }

  burst(x, z) {
    const g = this.g;
    const u = g.u;
    const col = g.st.vent || 0xffffff;
    const warn = this.warnCircle(x, z, 0.75 * u, 1.0, col);
    let t = 0;
    let pillar = null;
    const hit = new Set();
    g.hz.push({
      tick: (dt) => {
        t += dt;
        if (t < 1.0) {
          warn.material.opacity = 0.3 + (Math.floor(t * 10) % 2) * 0.35;
          return true;
        }
        if (!pillar) {
          this.fadeOut(warn, 0);
          pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5 * u, 0.75 * u, 4 * u, 16, 1, true),
            new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
          );
          pillar.position.set(x, 2 * u, z);
          g.root.add(pillar);
          sfx.breath(0.9);
          this.ctx.fx.spark(new THREE.Vector3(x, 1.5 * u, z), 2, 'counter');
        }
        const k = (t - 1.0) / 0.7;
        pillar.scale.set(1 + k * 0.3, 0.3 + Math.min(1, k * 4) * 0.7, 1 + k * 0.3);
        pillar.material.opacity = 0.7 * (1 - k);
        for (const f of this.fighters()) {
          if (hit.has(f) || Math.hypot(f.x - x, (f.z - z) * 1.3) > 0.8 * u) continue;
          hit.add(f);
          this.hurtFighter(f, 12, Math.sign(f.x - x) || 1, true);
        }
        for (const e of g.enemies) {
          if (hit.has(e) || e.hp <= 0 || ['dead', 'enter', 'down', 'air', 'thrown'].includes(e.state)) continue;
          if (Math.hypot(e.x - x, (e.z - z) * 1.3) > 0.8 * u) continue;
          hit.add(e);
          this.damage(e, 22, Math.sign(e.x - x) || 1, { knock: true, hazard: true });
          this.popMark(new THREE.Vector3(e.x, 2 * u, e.z), '巻き込み！', 'gold');
          g.score += 300;
        }
        if (k >= 1) {
          this.fadeOut(pillar, 0);
          return false;
        }
        return true;
      },
    });
  }

  warnCircle(x, z, r, life, color = 0xff3030) {
    const g = this.g;
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.05 * g.u, z);
    g.root.add(m);
    if (life) {
      let t = 0;
      m.scale.setScalar(0.3);
      g.hz.push({
        keep: true,
        tick: (dt) => {
          if (!m.parent) return false;
          t += dt;
          m.scale.setScalar(0.3 + 0.7 * Math.min(1, t / life));
          if (t > life + 0.6) {
            this.fadeOut(m, 0);
            return false;
          }
          return true;
        },
      });
    }
    return m;
  }

  warnLane(z, hw) {
    const g = this.g;
    const u = g.u;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2 + 4 * u, 1.3 * u), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.4, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(g.camX, 0.05 * u, z);
    g.root.add(m);
    return m;
  }

  fadeOut(m, delay = 0.25) {
    if (!m) return;
    const g = this.g;
    const kill = () => {
      if (!m.parent) return;
      m.parent.remove(m);
      m.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    };
    if (!delay) return kill();
    let t = 0;
    g.hz.push({
      keep: true,
      tick: (dt) => {
        t += dt;
        if (t >= delay) {
          kill();
          return false;
        }
        m.traverse((o) => o.material && ((o.material.transparent = true), (o.material.opacity = 1 - t / delay)));
        return true;
      },
    });
  }

  crateMesh() {
    const u = this.g.u;
    const g = new THREE.Group();
    const tex = canvasTex(64, 64, (c, w, h) => {
      c.fillStyle = '#a0763a';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#5a3a18';
      c.lineWidth = 6;
      c.strokeRect(3, 3, w - 6, h - 6);
      c.beginPath();
      c.moveTo(3, 3);
      c.lineTo(w - 3, h - 3);
      c.stroke();
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    m.position.y = 0.4;
    g.add(m);
    g.scale.setScalar(u);
    return g;
  }

  addCrate(x, z, o = {}) {
    const g = this.g;
    const obj = this.crateMesh();
    obj.position.set(x, 0, z);
    g.root.add(obj);
    const d = { obj, x, z, hp: 1, ...o };
    g.drums.push(d);
    return d;
  }

  vehicleMesh(v) {
    const g = this.g;
    const u = g.u;
    const len = v.len || 2.4;
    const car = new THREE.Group();
    const paint = new THREE.MeshStandardMaterial({ color: v.color, metalness: 0.4, roughness: 0.4 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x88c8ff, metalness: 0.5, roughness: 0.1 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(len, 0.7, 1.1), paint);
    body.position.y = 0.6;
    car.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.2, len * 0.45), 0.6, 1.0), glass);
    cab.position.set(len * 0.22, 1.2, 0);
    car.add(cab);
    for (const sx of [-0.35, 0.35]) for (const sz of [-0.5, 0.5]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 14), dark);
      w.rotation.x = Math.PI / 2;
      w.position.set(sx * len, 0.25, sz);
      car.add(w);
    }
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.8), new THREE.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xfff0b0, emissiveIntensity: 2 }));
    lamp.position.set(len / 2 + 0.02, 0.7, 0);
    car.add(lamp);
    car.scale.setScalar(u);
    g.root.add(car);
    return car;
  }

  wallMesh() {
    const g = this.g;
    const u = g.u;
    const w = new THREE.Group();
    const tex = canvasTex(64, 64, (c, cw, ch) => {
      for (let i = -ch; i < cw + ch; i += 16) {
        c.fillStyle = (i / 16) % 2 ? '#e0b020' : '#202020';
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + 8, 0);
        c.lineTo(i + 8 - ch, ch);
        c.lineTo(i - ch, ch);
        c.fill();
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 6);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.6 * u, 6 * u, 6 * u), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.5 }));
    slab.position.set(-0.3 * u, 3 * u, 0);
    w.add(slab);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * u, 6 * u), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(0.5 * u, 0.06 * u, 0);
    w.add(glow);
    g.root.add(w);
    return w;
  }

  beltMesh(x0, x1, speed) {
    const g = this.g;
    const u = g.u;
    const tex = canvasTex(64, 64, (c, w, h) => {
      c.fillStyle = '#2a2a30';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e0b020';
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        const ox = i * 32 + (speed > 0 ? 0 : 20);
        const d = speed > 0 ? 1 : -1;
        c.moveTo(ox + 6 - d * 4, 16);
        c.lineTo(ox + 6 + d * 8, 32);
        c.lineTo(ox + 6 - d * 4, 48);
        c.lineTo(ox + 6 - d * 4 + d * 6, 48);
        c.lineTo(ox + 6 + d * 14, 32);
        c.lineTo(ox + 6 - d * 4 + d * 6, 16);
        c.fill();
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set((x1 - x0) / (2 * u), 1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.06 * u, 4.8 * u), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
    m.position.set((x0 + x1) / 2, 0.03 * u, 0);
    g.root.add(m);
    return { x0, x1, speed, tex, mesh: m };
  }

  bottle(pos) {
    const g = this.g;
    const u = g.u;
    const obj = new THREE.Group();
    const glass = new THREE.MeshStandardMaterial({ color: 0x3aa050, transparent: true, opacity: 0.85, roughness: 0.2 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.32, 10), glass);
    obj.add(b);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.14, 8), glass);
    n.position.y = 0.22;
    obj.add(n);
    obj.scale.setScalar(u);
    obj.position.copy(pos);
    g.root.add(obj);
    return {
      obj,
      remove: () => {
        this.ctx.fx.spark(obj.position.clone(), 1, 'guard');
        sfx.guard();
        obj.parent && obj.parent.remove(obj);
      },
    };
  }

  evText(t) {
    let el = document.getElementById('bs-ev');
    if (!t) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'bs-ev';
      el.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:60;padding:6px 16px;border-radius:999px;background:rgba(20,10,30,.78);color:#ffe070;font:bold 18px sans-serif;pointer-events:none;border:2px solid #ffb020;white-space:nowrap';
      document.body.append(el);
    }
    el.textContent = t;
  }

  // ----- items -----
  breakDrum(d) {
    const g = this.g;
    d.broken = true;
    d.obj.visible = false;
    sfx.explode(0.6);
    this.ctx.fx.spark(new THREE.Vector3(d.x, 0.5 * g.u, d.z), 3, 'guard');
    if (d.bonus) {
      g.score += 500;
      this.popMark(new THREE.Vector3(d.x, 1.4 * g.u, d.z), '+500', 'gold');
      if (g.bonus) g.bonus.left--;
      return;
    }
    if (d.empty && Math.random() < 0.5) return;
    const r = Math.random();
    const kind = r < 0.4 ? 'meat' : r < 0.65 ? 'apple' : r < 0.85 ? 'money' : 'pipe';
    this.addItem(kind, d.x, d.z);
  }

  addItem(kind, x, z) {
    const g = this.g;
    const m = itemMesh(kind, g.u);
    m.position.set(x, 0, z);
    g.root.add(m);
    g.items.push({ kind, x, z, obj: m, t: 0 });
  }

  removeItem(it) {
    const g = this.g;
    g.root.remove(it.obj);
    g.items = g.items.filter((i) => i !== it);
  }

  updateItems(dt) {
    const g = this.g;
    const u = g.u;
    for (const it of g.items.slice()) {
      it.t += dt;
      it.obj.rotation.y += dt * 1.5;
      it.obj.children[0].position.y = 0.2 + Math.abs(Math.sin(it.t * 3)) * 0.06;
      if (it.kind === 'pipe') continue; // picked up with the attack button
      for (const f of this.fighters()) {
        if (!(Math.abs(it.x - f.x) < 0.6 * u && Math.abs(it.z - f.z) < 0.5 * u && f.y < 0.3 * u && !['down', 'dead'].includes(f.state))) continue;
        // your partner leaves the food for you unless it really needs it
        if (f.kind === 'buddy' && (it.kind === 'money' || f.hp > 50)) continue;
        this.removeItem(it);
        if (it.kind === 'money') {
          g.score += 1000;
          sfx.pickup();
          this.popMark(new THREE.Vector3(f.x, 2 * u, f.z), '+1000', 'gold');
        } else {
          const heal = it.kind === 'meat' ? 45 : 15;
          f.hp = Math.min(100, f.hp + heal);
          sfx.pickup();
          this.popMark(new THREE.Vector3(f.x, 2 * u, f.z), `+${heal}`, 'heal');
          if (f.kind === 'player' && g.sayCd <= 0) this.say(pick(LINES.item), 1.2);
        }
        this.renderHUD();
        break;
      }
    }
  }

  popMark(pos, text, cls) {
    const v = pos.clone().project(this.ctx.camera);
    const el = document.createElement('div');
    el.className = `bs-pop ${cls}`;
    el.textContent = text;
    el.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
    el.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
    document.body.append(el);
    setTimeout(() => el.remove(), 1100);
  }

  // ----- camera -----
  updateCamera(dt) {
    const g = this.g;
    const u = g.u;
    const cam = this.ctx.camera;
    const portrait = window.innerHeight > window.innerWidth;
    const fov = portrait ? 50 : 36;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const hw = this.halfWidth();
    let focus = g.p.x;
    if (g.b && g.b.state !== 'down') focus = g.p.x * 0.7 + g.b.x * 0.3;
    let want = focus + g.p.facing * 0.6 * u;
    if (g.lockX != null) want = clamp(want, g.lockX - hw * 0.15, g.lockX + hw * 0.15);
    want = clamp(want, hw - 1 * u, g.st.length * u - hw + 1 * u);
    // the screen never scrolls back
    g.camX = Math.max(g.camX, g.camX + (want - g.camX) * (1 - Math.exp(-dt * 4)));
    const dist = this.camDist();
    g.shake = Math.max(0, (g.shake || 0) - dt * 2);
    const sh = (g.hitStop > 0 ? 0.04 : 0) + g.shake * 0.05;
    cam.position.set(g.camX + rand(-sh, sh) * u, (portrait ? 5 : 2.9) * u + rand(-sh, sh) * u, dist);
    if (g.talk && g.talk.speaker) {
      // lean in on whoever is talking
      const s = g.talk.speaker;
      cam.position.set(s.x * 0.5 + g.camX * 0.5, 2.2 * u, dist * 0.6);
      cam.lookAt(s.x * 0.6 + g.camX * 0.4, 1.3 * u, s.z * 0.5);
      return;
    }
    cam.lookAt(g.camX, (portrait ? 0.6 : 1.0) * u, -0.6 * u);
  }

  updateMarks() {
    const g = this.g;
    const box = $('bs-marks');
    const cam = this.ctx.camera;
    let i = 0;
    const put = (x, y, z, text, cls) => {
      const v = new THREE.Vector3(x, y, z).project(cam);
      let el = box.children[i];
      if (!el) {
        el = document.createElement('div');
        box.append(el);
      }
      el.className = `bs-talk ${cls}`;
      el.textContent = text;
      el.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
      el.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
      i++;
    };
    for (const e of g.enemies) if (e.sayT > 0 && e.sayText) put(e.x, e.y + 2.2 * g.u * (e.scale || 1), e.z, e.sayText, e.isBoss ? 'boss' : '');
    if (g.b && g.b.sayT > 0 && g.b.sayText) put(g.b.x, g.b.y + 2.1 * g.u, g.b.z, g.b.sayText, 'buddy');
    for (const f of this.fighters()) if (f.state === 'held' && f.kind === 'player') put(f.x, 2.4 * g.u, f.z, `連打！ ${Math.min(6, f.mash)}/6`, 'boss');
    while (box.children.length > i) box.lastChild.remove();
  }
}
