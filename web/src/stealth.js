// 🕶️ 潜入アクション: sneak through a base without being seen.
// Grid map, patrolling guards with vision cones, alert phases, crouch / wall press,
// sleep chop from behind, tranquilizer gun, radar. Sizes are in u = hip height / 0.9.
import { BOOST, bdmg } from './boost.js';
import * as THREE from 'three';
import { stand, smooth } from './motions.js';
import { sfx, unlockAudio, isMuted, setMuted } from './sfx.js';
import { music } from './music.js';
import { STEALTH_CHAPTERS } from './stealthStory.js';
import { ACTION_MOTIONS } from './actions.js';

// ---------- difficulty (enemy count / vision / reinforcements / ammo / focus) ----------
export const ST_DIFF = {
  count: { label: '敵の数', opts: [['few', '少ない'], ['normal', '普通'], ['many', '多い']], def: 'normal' },
  vision: { label: '敵の視界', opts: [['narrow', 'せまい'], ['normal', '普通'], ['wide', '広い']], def: 'normal' },
  reinf: { label: '増援', opts: [['off', 'なし'], ['on', 'あり']], def: 'on' },
  ammo: { label: '弾の数', opts: [['low', '少ない'], ['normal', '普通'], ['high', '多い']], def: 'normal' },
  focus: { label: 'フォーカス', opts: [['fast', 'たまりやすい'], ['normal', '普通'], ['slow', 'たまりにくい']], def: 'normal' },
  autof: { label: '自動フォーカス', opts: [['on', '反撃＋回避'], ['dodge', '回避だけ'], ['off', '使わない']], def: 'on' },
  types: { label: '敵の種類', opts: [['basic', '兵士だけ'], ['mixed', '混成'], ['elite', '精鋭多め']], def: 'mixed' },
  radio: { label: '定時連絡', opts: [['off', 'なし'], ['on', 'あり']], def: 'on' },
  patrol: { label: '巡回ルート', opts: [['fixed', 'いつも同じ'], ['random', '毎回ランダム']], def: 'random' },
};
// 🎒 loadout (pick 2); some are unlocked by stars
export const ST_GEAR = {
  ammo: { icon: '💉', name: '麻酔弾+6', desc: '麻酔銃の弾が6発多い', stars: 0 },
  med: { icon: '🩹', name: '救急キット', desc: 'ライフが35を切ると1回だけ自動で+50', stars: 0 },
  silencer: { icon: '🔇', name: 'サプレッサー', desc: '実弾の銃声が小さくなる', stars: 3 },
  shoes: { icon: '👟', name: '静音シューズ', desc: '走っても足音がしない・少し速い', stars: 6 },
  focusup: { icon: '🕶️', name: 'フォーカス強化', desc: 'ゲージ満タンで開始・回復1.5倍', stars: 9 },
  armor: { icon: '🛡️', name: 'ボディアーマー', desc: '受けるダメージが4割減る', stars: 12 },
  sonar: { icon: '📡', name: 'ソナー', desc: '定時連絡の相手が5秒前にわかる・機密書類がレーダーに出る', stars: 15 },
};
const ST_TITLES = [[0, '新人'], [5, 'エージェント'], [12, 'ベテラン'], [20, 'エース'], [30, '伝説のエージェント']];
export function stealthProgress() {
  try {
    const p = JSON.parse(localStorage.getItem('vrmviewer.stealthProg') || '{}');
    const best = p.best || {};
    const stars = Object.values(best).reduce((a, b) => a + (b.stars || 0), 0);
    let title = ST_TITLES[0][1];
    for (const [n, t] of ST_TITLES) if (stars >= n) title = t;
    const next = ST_TITLES.find(([n]) => n > stars);
    return { best, stars, title, next };
  } catch {
    return { best: {}, stars: 0, title: ST_TITLES[0][1], next: ST_TITLES[1] };
  }
}
// 🎯 sub-objectives: three are drawn per mission
const ST_OBJ = {
  noalert: { label: '一度も見つからない', ok: (g) => g.alerts === 0, fail: (g) => g.alerts > 0 },
  nokill: { label: '誰も倒さない（眠らせるだけ）', ok: (g) => g.kills === 0, fail: (g) => g.kills > 0 },
  intel: { label: '機密書類を2つ回収', ok: (g) => g.intelGot >= 2, prog: (g) => `${g.intelGot}/2` },
  time: { label: '4分以内にクリア', ok: (g) => g.t <= 240, fail: (g) => g.t > 240, prog: (g) => `${Math.max(0, Math.ceil(240 - g.t))}秒` },
  nodmg: { label: 'ノーダメージ', ok: (g) => g.damage === 0, fail: (g) => g.damage > 0 },
  nofound: { label: '倒れた仲間を見つけさせない', ok: (g) => g.found === 0, fail: (g) => g.found > 0 },
  sleepN: { label: '眠らせる', ok: (g) => g.slept >= g.sleepGoal, prog: (g) => `${Math.min(g.slept, g.sleepGoal)}/${g.sleepGoal}` },
  heavy: { label: '重装兵を眠らせる', ok: (g) => g.sleptHeavy > 0, need: (g) => g.guards.some((x) => x.type === 'heavy') },
  fake: { label: '定時連絡をごまかす（ホールドアップ）', ok: (g) => g.faked > 0, need: (g) => g.diff.radio === 'on' },
  nofocus: { label: 'フォーカスを使わない', ok: (g) => g.focusUsed === 0, fail: (g) => g.focusUsed > 0 },
  nocaution: { label: '警戒態勢にさせない', ok: (g) => g.cautions === 0 && g.alerts === 0, fail: (g) => g.cautions > 0 || g.alerts > 0, need: (g) => g.diff.radio === 'on' },
};
const DIFF_K = {
  vision: { narrow: 0.8, normal: 1, wide: 1.25 },
  ammo: { low: 0.6, normal: 1, high: 1.6 },
  focus: { fast: 1.6, normal: 1, slow: 0.6 },
};
// 🕶️ focus costs
const FOCUS_REFLEX = 20;
const FOCUS_MARK = 40;
const FOCUS_DODGE = 10;
const FOCUS_REGEN = 1.2; // per second while nobody is hunting you
// 🪖 enemy types
const GUARD_TYPES = {
  soldier: { name: '兵士', color: 0x4f5b44, visor: 0x40e0ff, scale: 1, hp: 100, speed: 1, vision: 1, darts: 1 },
  heavy: { name: '重装兵', color: 0x6b3a2e, visor: 0xffb040, scale: 1.14, hp: 260, speed: 0.8, vision: 0.9, darts: 2 },
  scout: { name: '偵察兵', color: 0x34557a, visor: 0xfff060, scale: 0.96, hp: 80, speed: 1.25, vision: 1.35, darts: 1 },
};
const PHASE_CAUTION = 30;
// a bullet-time acrobatic, squeezed so its whole loop plays in `dur` seconds
function quickMotion(id, dur) {
  const base = ACTION_MOTIONS.find((m) => m.id === id);
  const period = { bt_lean: 6, bt_cork: 4.5, bt_dive: 4.2, bt_flip: 3.8 }[id] || dur;
  const k = period / dur;
  return { id: `_st_${id}`, label: '', icon: '', blendIn: 0.12, props: base.props, fn: (P, t) => base.fn(P, Math.min(t * k, period * 0.999)) };
}

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const wrapAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const $ = (id) => document.getElementById(id);

// ---------- maps ----------
// '#' wall, 'c' low crate (cover), '.' floor, 'P' start, 'E' exit
// patrols: [[col,row], ...] waypoints (looped). A single point = a sentry that looks around.
export const MAPS = {
  outer: {
    name: '基地の外周',
    floor: 0x7d7a68,
    wall: 0x8c8f96,
    sky: [0x8fb6d8],
    grid: [
      '########################',
      '#P.....#.......c.......#',
      '#......#.......c.......#',
      '#..cc..#...........##..#',
      '#......#....###....##..#',
      '#...........#.#........#',
      '#####..#....###...cc...#',
      '#......#...............#',
      '#..c.......cc....#######',
      '#..c.......cc....#.....#',
      '#.......##.......#.....#',
      '#.......##..........E..#',
      '#..####..........#.....#',
      '#..#..........c..#######',
      '#..#..........c........#',
      '#......cc..............#',
      '#......................#',
      '########################',
    ],
    patrols: [
      [[10, 2], [21, 2], [21, 7], [10, 7]],
      [[5, 9], [2, 16], [12, 16], [12, 11]],
      [[15, 14], [22, 14], [22, 16], [14, 16]],
      [[16, 11]],
    ],
    boss: { room: [18, 9, 22, 12], spawn: [21, 10], name: '番犬ロボ ガルム' },
    ammo: [[19, 9], [22, 12]],
  },
  snow: {
    name: '雪山の監視所',
    floor: 0xe9eef5,
    wall: 0x6c7a8c,
    sky: [0xbfd3ea],
    grid: [
      '########################',
      '#P....#................#',
      '#.....#...ccc....##....#',
      '#..#..#..........##....#',
      '#..#......##...........#',
      '#..#......##....cc..####',
      '#..####.........cc..#..#',
      '#...........#.......#..#',
      '#....cc.....#####......#',
      '#....cc................#',
      '#........###.....#######',
      '####.....#.......#.....#',
      '#........#..cc.........#',
      '#..cc....#..cc...#..E..#',
      '#........#.......#.....#',
      '#..............###.....#',
      '#......................#',
      '########################',
    ],
    patrols: [[[8, 1], [15, 1], [15, 4], [8, 4]],  [[2, 7], [11, 7], [11, 9], [2, 9]],  [[4, 12], [4, 16], [13, 16], [13, 14]],  [[18, 9], [22, 9]],  [[16, 13]]],
    boss: { room: [18, 11, 22, 16], spawn: [21, 12], name: '雪原ロボ ユキノシン' },
    ammo: [[18, 12], [22, 16]],
  },
  port: {
    name: '夜の港',
    floor: 0x3a4250,
    wall: 0x9a4a3a,
    sky: [0x0d1530],
    palette: [0x9a4a3a, 0x3a6a9a, 0x4a8a4a, 0xb08a30, 0x7a3a7a],
    grid: [
      '########################',
      '#P.........#...........#',
      '#..........#..##..##...#',
      '#..##..##..#..##..##...#',
      '#..##..##..............#',
      '#..............##..##..#',
      '######..####...##..##..#',
      '#...........#..........#',
      '#..cc..##...#..cc..#####',
      '#..cc..##...#..cc..#...#',
      '#...........#......#...#',
      '#..##..##..........#.E.#',
      '#..##..##...#..cc......#',
      '#...........#..cc..#...#',
      '#####..######......#...#',
      '#..................#####',
      '#......................#',
      '########################',
    ],
    patrols: [[[1, 4], [10, 4]],  [[13, 1], [22, 1], [22, 4], [13, 4]],  [[1, 7], [11, 7], [11, 10], [1, 10]],  [[14, 7], [18, 7], [18, 13], [14, 13]],  [[1, 15], [18, 15], [22, 16], [1, 16]],  [[18, 11]]],
    boss: { room: [20, 9, 22, 13], spawn: [21, 10], name: '港の番人ロボ イカリ' },
    ammo: [[20, 9], [22, 13]],
  },
  inside: {
    name: '地下基地 研究棟',
    indoor: true,
    floor: 0xb8c0c4,
    wall: 0xe6e8ea,
    sky: [0x20262c],
    grid: [
      '########################',
      '#P..#......#.......#...#',
      '#...#......#.......#...#',
      '#...#..cc..#..cc...#...#',
      '#..........#...........#',
      '#...#......#.......#...#',
      '##.###########.######.##',
      '#......................#',
      '#......................#',
      '##.######.#####.####.###',
      '#...#.....#...#....#...#',
      '#...#..cc.#...#.cc.#...#',
      '#.........#........#...#',
      '#...#.....#...#........#',
      '#####.#####...######.###',
      '#.....................E#',
      '#......................#',
      '########################',
    ],
    patrols: [[[5, 4], [10, 4], [10, 1], [5, 1]],  [[12, 1], [18, 1], [18, 5], [12, 5]],  [[1, 7], [22, 7]],  [[22, 8], [1, 8]],  [[5, 10], [9, 10], [9, 13], [5, 13]],  [[15, 10], [18, 10], [18, 13], [15, 13]],  [[11, 15], [19, 15]]],
    boss: { room: [14, 15, 22, 16], spawn: [18, 16], name: '研究棟ロボ ラボリン' },
    ammo: [[14, 16], [20, 15]],
  },
  canyon: {
    name: '渓谷の狙撃ポイント',
    floor: 0x8a6a48,
    wall: 0x7a4a2e,
    high: 0x5e3e26,
    highTop: 0xd8b888,
    sky: [0xe8a878],
    start: [3, 2],
    grid: [
      '##########################',
      '#hhhhhhh.................#',
      '#hhhhhhh..cc.......cc....#',
      '#hhhhhhh.................#',
      '#hhhhhhr.......##........#',
      '#hhhhhhh.......##...hhhhh#',
      '#hhhhhhh............hhhhh#',
      '#hhhhhhh....cc......hhhhh#',
      '########....cc......hhhhh#',
      '#...................r....#',
      '#......##.......cc.......#',
      '#......##.......cc.......#',
      '#..cc..........#####..####',
      '#..cc..........#.........#',
      '#..............#.........#',
      '#.....................E..#',
      '#..............#.........#',
      '##########################',
    ],
    patrols: [[[9, 1], [18, 1], [18, 3], [9, 3]], [[10, 6], [18, 6]], [[22, 6]], [[1, 9], [14, 9], [14, 11], [1, 11]], [[5, 13], [13, 13], [13, 16], [3, 16]], [[23, 9], [23, 11]]],
    boss: { room: [16, 13, 24, 16], spawn: [21, 14], name: '狙撃ロボ スコープン' },
    ammo: [[16, 13], [24, 16]],
  },
  facility: {
    name: '研究所の倉庫区画',
    floor: 0x6f747a,
    wall: 0xb9bec4,
    high: 0x4a5560,
    highTop: 0x8fa0b0,
    sky: [0x1c232b],
    indoor: true,
    start: [3, 15],
    grid: [
      '##########################',
      '#hhhhhhhhhh#.............#',
      '#hhhhhhhhhh#...TT........#',
      '#hh######hh#........cc...#',
      '#l..LLL..ss..............#',
      '#........................#',
      '#..........###.###.##....#',
      '#........................#',
      '#...c........D.D.......hh#',
      '#...c.................vhh#',
      '#............D.D.......hh#',
      '#...............####.#####',
      '#L....##.......#.........#',
      '#L....##.cc....#.........#',
      '#..............#......E..#',
      '#..............#.........#',
      '#..............#.........#',
      '##########################',
    ],
    patrols: [[[3, 1], [9, 1]],  [[13, 1], [23, 1], [23, 4], [13, 4]],  [[2, 7], [9, 7], [9, 10], [2, 10]],  [[12, 7], [17, 7], [17, 10], [12, 10]],  [[18, 8], [20, 8], [20, 10], [18, 10]],  [[2, 14], [12, 14], [12, 16], [2, 16]],  [[24, 9]]],
    boss: { room: [16, 12, 24, 16], spawn: [21, 13], name: '倉庫番ロボ ハコビー' },
    ammo: [[16, 12], [24, 16], [24, 8]],
  },
  core: {
    name: '最上階 総帥の間',
    indoor: true,
    floor: 0x3a3548,
    wall: 0x5a4a78,
    sky: [0x120c1e],
    grid: [
      '########################',
      '#P.......#....#........#',
      '#........#....#..cc....#',
      '#..cc....#....#..cc....#',
      '#........#.............#',
      '#.............#....#####',
      '#####..####...#....#...#',
      '#........#.........#...#',
      '#..cc....#...cc........#',
      '#........#...cc....#...#',
      '#....#####.........#####',
      '#........#.....#.......#',
      '#..........cc..#.......#',
      '####..#....cc..#...E...#',
      '#.....#.........#......#',
      '#.....#................#',
      '#......................#',
      '########################',
    ],
    patrols: [[[1, 4], [8, 4], [8, 1]],  [[11, 1], [13, 1], [12, 9], [11, 9]],  [[16, 1], [22, 1], [22, 4], [16, 4]],  [[1, 7], [8, 7], [8, 9], [1, 9]],  [[15, 6], [18, 6], [18, 9], [15, 9]],  [[1, 11], [8, 11], [8, 16], [1, 16]],  [[10, 14], [15, 14], [15, 16], [10, 16]],  [[17, 15]]],
    boss: { room: [17, 11, 22, 16], spawn: [21, 12], name: 'ボディーガードロボ' },
    ammo: [[17, 11], [22, 16]],
  },
};

// ---------- weapons ----------
export const ST_WEAPONS = {
  tranq: { name: '麻酔銃', icon: '💉', max: 20, snd: null },
  pistol: { name: 'ハンドガン', icon: '🔫', max: 30, dmg: 45, burst: 1, snd: 'pistol' },
  smg: { name: 'サブマシンガン', icon: '💥', max: 90, dmg: 22, burst: 3, snd: 'mg' },
  sniper: { name: 'スナイパー', icon: '🎯', max: 12, dmg: 300, snd: 'shotgun', scope: true },
};
const ST_ORDER = ['tranq', 'pistol', 'smg', 'sniper'];

// ---------- the player's pose ----------
const S = {
  move: 0, run: false, phase: 0, crouch: 0, wall: 0, wallLook: 0, chop: -1, aim: 0, recoil: 0,
  flash: [], flashT: 0, dead: -1, cheer: 0, props: [['rightHand', 'gun']], talkFace: null, talking: false,
  hold: 0, drag: 0, climb: 0, climbPhase: 0,
};

function sneakPose(P, t) {
  stand(P, t);
  const h = P.h;
  if (S.dead >= 0) {
    const k = smooth(clamp01(S.dead / 0.7));
    P.set('leftUpperLeg', -1.35 * k, 0, 0.12 * k);
    P.set('rightUpperLeg', -1.35 * k, 0, -0.12 * k);
    P.set('leftLowerLeg', 2.4 * k, 0, 0);
    P.set('rightLowerLeg', 2.4 * k, 0, 0);
    P.move(0, -0.5 * h * k, 0);
    P.set('spine', 0.4 * k, 0, 0);
    P.set('head', 0.45 * k, 0, 0.15 * k);
    P.face('sad', 0.8 * k);
    P.face('blink', 0.5 * k);
    return;
  }
  const c = S.crouch;
  const a = S.move;
  // legs
  if (a > 0.05) {
    const ph = S.phase;
    const sw = Math.sin(ph);
    const amp = (S.run ? 0.85 : 0.5) * (1 - 0.35 * c);
    P.set('leftUpperLeg', -amp * sw * a - 1.0 * c, 0, 0.04);
    P.set('rightUpperLeg', amp * sw * a - 1.0 * c, 0, -0.04);
    P.set('leftLowerLeg', a * (0.25 + 0.8 * Math.max(0, Math.cos(ph))) + 1.6 * c, 0, 0);
    P.set('rightLowerLeg', a * (0.25 + 0.8 * Math.max(0, -Math.cos(ph))) + 1.6 * c, 0, 0);
    P.set('leftFoot', -0.5 * c, 0, 0);
    P.set('rightFoot', -0.5 * c, 0, 0);
    P.move(0, -0.04 * h * a - 0.3 * h * c + Math.abs(Math.cos(ph)) * 0.03 * h * a, 0);
    P.add('spine', (S.run ? 0.15 : 0.08) * a + 0.3 * c, 0, 0);
  } else {
    P.set('leftUpperLeg', -1.05 * c, 0, 0.1);
    P.set('rightUpperLeg', -0.95 * c, 0, -0.1);
    P.set('leftLowerLeg', 1.75 * c, 0, 0);
    P.set('rightLowerLeg', 1.6 * c, 0, 0);
    P.set('leftFoot', -0.6 * c, 0, 0);
    P.set('rightFoot', -0.5 * c, 0, 0);
    P.move(0, -0.33 * h * c, 0);
    P.add('spine', 0.3 * c, 0, 0);
  }
  // arms: sneaking hands, or the gun
  if (S.aim > 0) {
    const k = S.aim;
    const rc = S.recoil;
    P.set('rightUpperArm', (-0.05 - rc * 0.15) * k, 1.42 * k, 1.25 * (1 - k) + 0.05 * k);
    P.set('rightLowerArm', 0, 0.2 * (1 - k), 0);
    P.set('rightHand', 0, 0, -rc * 0.3);
    P.set('leftUpperArm', 0, -0.9 * k, -1.25 + 0.7 * k);
    P.set('leftLowerArm', 0, -1.2 * k, 0);
    P.add('spine', 0, 0.2 * k, 0);
    P.add('head', 0, -0.2 * k, 0);
    P.hand('right', 'fist');
  } else {
    // ready hands, close to the body
    P.set('rightUpperArm', -0.2, 0.3, 1.05);
    P.set('rightLowerArm', 0, 1.3, 0);
    P.set('leftUpperArm', -0.2, -0.3, -1.05);
    P.set('leftLowerArm', 0, -1.3, 0);
    P.hand('both', 'relax');
  }
  // back against the wall
  if (S.wall > 0) {
    const k = S.wall;
    P.set('leftUpperArm', 0.45 * k, 0, -1.15);
    P.set('rightUpperArm', 0.45 * k, 0, 1.15);
    P.set('leftLowerArm', 0, -0.1, 0);
    P.set('rightLowerArm', 0, 0.1, 0);
    P.hand('both', 'open');
    P.add('spine', -0.08 * k, 0, 0);
    P.set('head', -0.05 * k, S.wallLook * 0.9 * k, 0);
  }
  // sleep chop
  if (S.chop >= 0) {
    const p = S.chop;
    const up = Math.sin(clamp01(p / 0.45) * Math.PI * 0.5);
    const down = smooth(clamp01((p - 0.45) / 0.2));
    P.set('rightUpperArm', -1.6 * up + 1.3 * down, 0.9, 0.6 * (1 - up));
    P.set('rightLowerArm', 0, 1.4 * up * (1 - down), 0);
    P.set('rightHand', 0, 0, 0);
    P.set('leftUpperArm', 0, -1.3, -0.2);
    P.set('leftLowerArm', 0, -0.6, 0);
    P.hand('right', 'open');
    P.face('angry', 0.8);
  }
  if (S.hold > 0) {
    const k = S.hold;
    P.set('rightUpperArm', -0.1 * k, 1.1 * k, 1.25 * (1 - k) + 0.2 * k);
    P.set('leftUpperArm', -0.1 * k, -1.1 * k, -1.25 * (1 - k) - 0.2 * k);
    P.set('rightLowerArm', 0, 1.2 * k, 0);
    P.set('leftLowerArm', 0, -1.2 * k, 0);
    P.hand('both', 'fist');
    P.face('angry', 0.6 * k);
  }
  if (S.drag) {
    P.set('rightUpperArm', 0.6, 0, 1.0);
    P.set('leftUpperArm', 0.6, 0, -1.0);
    P.set('rightLowerArm', 0, 0.3, 0);
    P.set('leftLowerArm', 0, -0.3, 0);
    P.add('spine', 0.25, 0, 0);
    P.hand('both', 'fist');
    P.face('surprised', 0.3);
  }
  if (S.climb) {
    const ph = S.climbPhase;
    const a = Math.sin(ph);
    P.set('rightUpperArm', -1.0 - 0.6 * a, 0.2, 0.3);
    P.set('leftUpperArm', -1.0 + 0.6 * a, -0.2, -0.3);
    P.set('rightLowerArm', 0, 0.9, 0);
    P.set('leftLowerArm', 0, -0.9, 0);
    P.set('rightUpperLeg', -0.6 - 0.5 * Math.max(0, -a), 0, 0);
    P.set('leftUpperLeg', -0.6 - 0.5 * Math.max(0, a), 0, 0);
    P.set('rightLowerLeg', 0.9, 0, 0);
    P.set('leftLowerLeg', 0.9, 0, 0);
    P.hand('both', 'fist');
  }
  if (S.cheer > 0) {
    const k = Math.sin(clamp01(S.cheer) * Math.PI);
    P.set('leftUpperArm', -0.3 * k, -0.3 * k, -1.05 + 2.2 * k);
    P.set('leftLowerArm', 0, -0.4 * k, 0);
    P.hand('left', 'peace');
    P.face('happy', 0.9 * k);
  }
  if (S.flashT > 0) P.fx.flash = S.flash;
  if (S.talkFace) P.face(S.talkFace, 0.85);
  if (S.talking) P.face('aa', 0.25 + 0.35 * Math.abs(Math.sin(t * 16)));
}

export const SNEAK_MOTION = {
  id: '_sneak',
  label: '',
  icon: '',
  blendIn: 0.15,
  get props() {
    return S.aim > 0.3 ? S.props : [];
  },
  fn: sneakPose,
};

// ---------- guards ----------
function guardMesh(u, type = 'soldier') {
  const T = GUARD_TYPES[type] || GUARD_TYPES.soldier;
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: T.color, metalness: 0.4, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2e2a, metalness: 0.5, roughness: 0.5 });
  const visorM = new THREE.MeshStandardMaterial({ color: T.visor, emissive: T.visor, emissiveIntensity: 1.4 });
  const box = (w, h, d, x, y, z, m, parent = g) => {
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mm.position.set(x, y, z);
    parent.add(mm);
    return mm;
  };
  const torso = new THREE.Group();
  torso.position.y = 0.95;
  g.add(torso);
  box(0.46, 0.55, 0.3, 0, 0.28, 0, body, torso);
  box(0.3, 0.26, 0.28, 0, 0.7, 0, body, torso);
  const visor = box(0.26, 0.07, 0.02, 0, 0.72, 0.15, visorM, torso);
  box(0.08, 0.1, 0.42, 0.2, 0.25, 0.25, dark, torso); // rifle
  if (type === 'heavy') {
    // shoulder plates and a chest plate
    for (const x of [-0.3, 0.3]) box(0.16, 0.12, 0.34, x, 0.52, 0, dark, torso);
    box(0.4, 0.3, 0.06, 0, 0.32, 0.17, dark, torso);
  } else if (type === 'scout') {
    // radio antenna and binoculars
    box(0.02, 0.4, 0.02, -0.12, 0.95, -0.1, dark, torso);
    box(0.14, 0.05, 0.08, 0, 0.78, 0.18, dark, torso);
  }
  const legs = [];
  for (const x of [-0.12, 0.12]) {
    const piv = new THREE.Group();
    piv.position.set(x, 0.95, 0);
    box(0.14, 0.9, 0.16, 0, -0.45, 0, dark, piv);
    g.add(piv);
    legs.push(piv);
  }
  g.scale.setScalar(u * T.scale);
  return { obj: g, torso, legs, visor };
}

function coneMesh(range, fov) {
  const geo = new THREE.CircleGeometry(range, 24, -Math.PI / 2 - fov / 2, fov);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffe060, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.03;
  return m;
}

const LINES = {
  start: ['潜入開始…しずかにね', 'よし、行こう', '見つからないように…'],
  spotted: ['見つかった！？', 'やばっ！', 'しまった！'],
  evaded: ['ふぅ…まいたかな', 'セーフ…！'],
  sleep: ['おやすみなさーい', 'ぐっすりどうぞ', 'しーっ…'],
  hurt: ['いたっ！', 'うっ…！'],
  clear: ['ミッションクリア！', '潜入成功！'],
  over: ['うぅ…捕まっちゃった…', 'もう一回…！'],
};
const BOSS_LINES = {
  start: ['ここから先へは行かせないよ！', 'よく来たね、侵入者さん！', '番人のお出ましだよ！'],
  taunt: ['こっちだよ～！', 'そんなの当たらないって！', '本気で来なさい！'],
  dizzy: ['ふにゃ…目が回る…', 'あれ…足が…'],
  down: ['むにゃ…もう食べられない…', 'ぐぅ…（寝た）'],
};
const GUARD_LINES = {
  sus: ['ん？', '今なにか…', '気のせいか…？', '誰かいるのか？'],
  alert: ['いたぞ！', '侵入者だ！', '止まれ！'],
  lost: ['見失った…', 'どこへ行った？'],
  back: ['異常なし、か', '持ち場に戻るか'],
  wake: ['はっ…寝てた！？', 'う～ん…'],
  body: ['おい、寝てる場合か！', '誰か倒れてるぞ！？'],
  plant: ['この植木…今動いた？', '植木って歩くっけ…？'],
};

function plantMesh(u) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0xb5643a, roughness: 0.8 }));
  pot.position.y = 0.2;
  g.add(pot);
  const leafM = new THREE.MeshStandardMaterial({ color: 0x3a9a48, roughness: 0.7 });
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), leafM);
    const a = (i / 9) * TAU;
    l.position.set(Math.cos(a) * 0.18, 0.75 + (i % 3) * 0.25, Math.sin(a) * 0.18);
    l.scale.set(1, 1.5, 0.6);
    l.rotation.y = -a;
    g.add(l);
  }
  // two curious eyes peeking out
  for (const x of [-0.07, 0.07]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    e.position.set(x, 0.95, 0.3);
    g.add(e);
  }
  g.scale.setScalar(u);
  return g;
}

// ---------- the game ----------
export class Stealth {
  /** ctx: { scene, camera, controls, fx, vrm(), hipsY(), baseRotY(), setMotion(m), react(kind, dur), grid, onExit(), playerName() } */
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.g = null;
    this.input = { mx: 0, my: 0 };
    this.music = music;
    this.cam = { yaw: 0, tilt: 0, zoom: 1, manual: false, override: 0 };
    try {
      this.cam.manual = localStorage.getItem('vrmviewer.stealthCamManual') === '1';
    } catch {
      /* ignore */
    }
    this.bindUI();
  }

  // ----- map helpers -----
  cellAt(x, z) {
    const g = this.g;
    const col = Math.floor(x / g.cs + g.cols / 2);
    const row = Math.floor(z / g.cs + g.rows / 2);
    return [col, row];
  }
  cellCenter(col, row) {
    const g = this.g;
    const v = new THREE.Vector3((col - g.cols / 2 + 0.5) * g.cs, 0, (row - g.rows / 2 + 0.5) * g.cs);
    v.y = this.floorAt(v.x, v.z);
    return v;
  }
  // height of the floor: 'h' = high ground, 'r' = ramp up to the neighbouring 'h'
  rampDir(col, row) {
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.tile(col + dc, row + dr) === 'h') return [dc, dr];
    return [0, 0];
  }
  floorAt(x, z) {
    const g = this.g;
    if (!g) return 0;
    const [c, r] = this.cellAt(x, z);
    const t = this.tile(c, r);
    if (t === 'h') return g.H;
    if (t === 'v') return g.elev ? g.elev.h : 0;
    if (t !== 'r' && t !== 's') return 0;
    const [dc, dr] = this.rampDir(c, r);
    const fx = x / g.cs + g.cols / 2 - c; // 0..1 inside the cell
    const fz = z / g.cs + g.rows / 2 - r;
    const k = dc > 0 ? fx : dc < 0 ? 1 - fx : dr > 0 ? fz : dr < 0 ? 1 - fz : 0;
    return g.H * clamp01(k);
  }
  level(col, row) {
    const t = this.tile(col, row);
    return t === 'h' ? 1 : t === 'r' || t === 's' ? 0.5 : t === 'v' ? 9 : 0;
  }
  tile(col, row) {
    const g = this.g;
    if (row < 0 || row >= g.rows || col < 0 || col >= g.cols) return '#';
    return g.map.grid[row][col];
  }
  solid(col, row, crateToo = true) {
    const t = this.tile(col, row);
    return t === '#' || (crateToo && (t === 'c' || t === 'L' || t === 'D' || t === 'T'));
  }
  // something at point p blocks a line of sight / a bullet?
  blocksAt(p) {
    const [c, r] = this.cellAt(p.x, p.z);
    const t = this.tile(c, r);
    if (t === '#') return true;
    if (t === 'c' && p.y < 0.95 * this.g.u) return true;
    if (t === 'L' && p.y < 2.0 * this.g.u) return true;
    if (t === 'D' && p.y < 0.8 * this.g.u) return true;
    if (t === 'T' && p.y < 1.9 * this.g.u) return true;
    return p.y < this.floorAt(p.x, p.z) - 0.05 * this.g.u;
  }
  // 3D line of sight on the grid (walls, crates and high ground block)
  sees(a, b) {
    const g = this.g;
    const d = b.clone().sub(a);
    const len = Math.hypot(d.x, d.z);
    const steps = Math.ceil(len / (g.cs * 0.15));
    for (let i = 1; i < steps; i++) {
      const p = a.clone().addScaledVector(d, i / steps);
      if (this.blocksAt(p)) return false;
    }
    return true;
  }
  // BFS path on the grid, returns list of cell centers
  path(from, to) {
    const g = this.g;
    const [c0, r0] = this.cellAt(from.x, from.z);
    const [c1, r1] = this.cellAt(to.x, to.z);
    const key = (c, r) => r * g.cols + c;
    const prev = new Map([[key(c0, r0), -1]]);
    const q = [[c0, r0]];
    while (q.length) {
      const [c, r] = q.shift();
      if (c === c1 && r === r1) break;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (this.solid(nc, nr) || prev.has(key(nc, nr))) continue;
        const la = this.level(c, r);
        const lb = this.level(nc, nr);
        if (lb === 9) continue; // guards don't ride the elevator
        if (la !== lb && la !== 0.5 && lb !== 0.5) continue; // high ground ↔ ground only by ramps / stairs
        prev.set(key(nc, nr), key(c, r));
        q.push([nc, nr]);
      }
    }
    if (!prev.has(key(c1, r1))) return [];
    const out = [];
    let k = key(c1, r1);
    while (k !== -1 && k !== key(c0, r0)) {
      out.unshift(this.cellCenter(k % g.cols, Math.floor(k / g.cols)));
      k = prev.get(k);
    }
    return out;
  }
  // push a circle out of walls / crates
  collide(pos, r) {
    const g = this.g;
    const [c, rw] = this.cellAt(pos.x, pos.z);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const cc = c + dc;
        const rr = rw + dr;
        const here = this.tile(c, rw);
        const high = this.tile(cc, rr) === 'h' && pos.y < g.H - 0.4 * g.u && here !== 'r' && here !== 's';
        if (!this.solid(cc, rr) && !high) continue;
        const ctr = this.cellCenter(cc, rr);
        const h = g.cs / 2;
        const qx = clamp(pos.x, ctr.x - h, ctr.x + h);
        const qz = clamp(pos.z, ctr.z - h, ctr.z + h);
        const dx = pos.x - qx;
        const dz = pos.z - qz;
        const d = Math.hypot(dx, dz);
        if (d < r) {
          if (d > 1e-5) {
            pos.x += (dx / d) * (r - d);
            pos.z += (dz / d) * (r - d);
          } else pos.x += r;
        }
      }
    }
  }

  // ----- lifecycle -----
  // ----- setup screen -----
  async openSetup() {
    const c = this.ctx;
    const recs = await c.libraryRecs();
    this.opts = this.opts || { guards: [], boss: null };
    try {
      Object.assign(this.opts, JSON.parse(localStorage.getItem('vrmviewer.stealthOpts') || '{}'));
    } catch {
      /* ignore */
    }
    const ids = new Set(recs.map((r) => r.id));
    this.opts.guards = (this.opts.guards || []).filter((id) => ids.has(id));
    if (this.opts.boss && !ids.has(this.opts.boss)) this.opts.boss = null;
    const card = (r, active, onClick) => {
      const b = document.createElement('button');
      b.className = 'sh-bcard' + (active ? ' active' : '');
      b.innerHTML = r && r.thumb ? `<img src="${r.thumb}" alt="">` : '<div class="sh-bico">🤖</div>';
      const n = document.createElement('div');
      n.textContent = r ? r.title : 'ロボット';
      b.append(n);
      b.addEventListener('click', onClick);
      return b;
    };
    this.opts.mode = this.opts.mode || 'story';
    this.opts.chapter = this.opts.chapter || 0;
    this.opts.map = this.opts.map || 'outer';
    const save = this.loadSave();
    const render = () => {
      document.querySelectorAll('#st-mode .chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.mode === this.opts.mode);
        c.onclick = () => ((this.opts.mode = c.dataset.mode), render());
      });
      const story = this.opts.mode === 'story';
      $('st-chapters').hidden = !story;
      $('st-story-head').hidden = !story;
      $('st-maps').hidden = story;
      const cb = $('st-chapters');
      cb.innerHTML = '';
      const chOk = (i) => (STEALTH_CHAPTERS[i] && STEALTH_CHAPTERS[i].extra ? save.cleared >= STEALTH_CHAPTERS[i].unlock : i <= save.cleared);
      if (!chOk(this.opts.chapter)) this.opts.chapter = 0;
      STEALTH_CHAPTERS.forEach((ch, i) => {
        const b = document.createElement('button');
        const locked = ch.extra ? save.cleared < ch.unlock : i > save.cleared;
        const done = ch.extra ? save.extra && save.extra[ch.map] : i < save.cleared;
        b.className = 'sh-ch' + (i === this.opts.chapter ? ' active' : '') + (locked ? ' locked' : '');
        b.textContent = (locked ? '🔒 ' : done ? '✅ ' : '▶ ') + ch.title + (locked && ch.extra ? `（第${ch.unlock}話クリアで解放）` : '');
        b.disabled = locked;
        b.onclick = () => ((this.opts.chapter = i), render());
        cb.append(b);
      });
      const mb = $('st-maps');
      mb.innerHTML = '';
      for (const [id, m] of Object.entries(MAPS)) {
        const b = document.createElement('button');
        b.className = 'chip' + (this.opts.map === id ? ' active' : '');
        b.textContent = m.name;
        b.onclick = () => ((this.opts.map = id), render());
        mb.append(b);
      }
      const gb = $('st-guardlist');
      gb.innerHTML = '';
      for (const r of recs) {
        gb.append(
          card(r, this.opts.guards.includes(r.id), () => {
            const i = this.opts.guards.indexOf(r.id);
            if (i >= 0) this.opts.guards.splice(i, 1);
            else if (this.opts.guards.length < 3) this.opts.guards.push(r.id);
            render();
          })
        );
      }
      const prog = stealthProgress();
      this.opts.gear = (this.opts.gear || ['ammo', 'med']).filter((k) => ST_GEAR[k] && prog.stars >= ST_GEAR[k].stars);
      $('st-prog').textContent = `🎖️ 称号「${prog.title}」　合計 ${prog.stars}★${prog.next ? `（あと${prog.next[0] - prog.stars}★で「${prog.next[1]}」）` : ''}`;
      const lb = $('st-loadout');
      lb.innerHTML = '';
      for (const [k, it] of Object.entries(ST_GEAR)) {
        const b = document.createElement('button');
        const locked = prog.stars < it.stars;
        const on = this.opts.gear.includes(k);
        b.className = 'st-gear' + (on ? ' active' : '') + (locked ? ' locked' : '');
        b.innerHTML = `<b>${locked ? '🔒' : it.icon} ${it.name}</b><span>${locked ? `${it.stars}★で解放` : it.desc}</span>`;
        b.disabled = locked;
        b.onclick = () => {
          const i = this.opts.gear.indexOf(k);
          if (i >= 0) this.opts.gear.splice(i, 1);
          else {
            if (this.opts.gear.length >= 2) this.opts.gear.shift();
            this.opts.gear.push(k);
          }
          render();
        };
        lb.append(b);
      }
      const db = $('st-diff');
      db.innerHTML = '';
      this.opts.diff = this.opts.diff || {};
      for (const [key, d] of Object.entries(ST_DIFF)) {
        const row = document.createElement('div');
        row.className = 'st-diff-row';
        const lab = document.createElement('span');
        lab.textContent = d.label;
        row.append(lab);
        const cur = this.opts.diff[key] || d.def;
        for (const [v, l] of d.opts) {
          const b = document.createElement('button');
          b.className = 'chip' + (cur === v ? ' active' : '');
          b.textContent = l;
          b.onclick = () => ((this.opts.diff[key] = v), render());
          row.append(b);
        }
        db.append(row);
      }
      $('st-guardcount').textContent = `（${this.opts.guards.length}/3）`;
      const bb = $('st-bosslist');
      bb.innerHTML = '';
      bb.append(card(null, !this.opts.boss, () => ((this.opts.boss = null), render())));
      for (const r of recs) bb.append(card(r, this.opts.boss === r.id, () => ((this.opts.boss = r.id), render())));
    };
    render();
    $('st-setup').hidden = false;
  }

  async startFromSetup() {
    const c = this.ctx;
    try {
      localStorage.setItem('vrmviewer.stealthOpts', JSON.stringify(this.opts));
    } catch {
      /* ignore */
    }
    const btn = $('st-start');
    btn.disabled = true;
    btn.textContent = 'モデル読み込み中…';
    const load = async (id) => {
      try {
        return await c.loadModel(id);
      } catch (e) {
        console.warn('stealth model', e);
        return null;
      }
    };
    const guards = [];
    for (const id of this.opts.guards) {
      const pt = await load(id);
      if (pt) guards.push(pt);
    }
    const boss = this.opts.boss ? await load(this.opts.boss) : null;
    btn.disabled = false;
    btn.textContent = 'スタート！';
    $('st-setup').hidden = true;
    this.start(null, { guards, boss });
  }

  loadSave() {
    try {
      return { cleared: 0, ...JSON.parse(localStorage.getItem('vrmviewer.stealthSave') || '{}') };
    } catch {
      return { cleared: 0 };
    }
  }

  heroName() {
    try {
      return JSON.parse(localStorage.getItem('vrmviewer.shooterOpts') || '{}').hero || 'ミナ';
    } catch {
      return 'ミナ';
    }
  }

  // ----- story dialogue (uses the same talk box as the gun game) -----
  bossName() {
    const g = this.g;
    const pt = g.bossPartner;
    return (pt && pt.rec && (pt.rec.title || pt.rec.fileName)) || (g.map.boss && g.map.boss.name) || 'BOSS';
  }

  dialog(lines, done) {
    const g = this.g;
    if (!g) return;
    this.exitScope();
    g.talk = { lines, i: -1, done, chars: 0, text: '' };
    this.input.mx = this.input.my = 0;
    $('st-pad').hidden = true;
    $('st-marks').innerHTML = '';
    $('sh-talk').hidden = false;
    this.nextLine();
  }

  nextLine() {
    const T = this.g.talk;
    T.i++;
    if (T.i >= T.lines.length) return this.talkEnd();
    const [who, face, text] = T.lines[T.i];
    const me = who === 'ME';
    const name = me ? this.heroName() : who.replace('{BOSS}', this.bossName());
    $('sh-talk-name').textContent = (me ? '' : face + ' ') + name;
    $('sh-talk').classList.toggle('me', me);
    T.text = text.replace(/\{BOSS\}/g, this.bossName());
    T.chars = 0;
    S.talkFace = me && face !== 'neutral' ? face : null;
    S.talking = me;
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
    S.talkFace = null;
    S.talking = false;
    $('sh-talk').hidden = true;
    if (!g.over && !g.clear) $('st-pad').hidden = false;
    done && done();
  }

  start(mapId = null, loaded = null) {
    const c = this.ctx;
    this.opts = this.opts || { mode: 'free', map: 'outer', guards: [], boss: null };
    const chapter = this.opts.mode === 'story' ? STEALTH_CHAPTERS[this.opts.chapter] : null;
    mapId = chapter ? chapter.map : mapId || this.opts.map || 'outer';
    if (!loaded && this.lastLoaded) loaded = this.reload();
    this.lastLoaded = loaded;
    if (c.beforeStart) c.beforeStart();
    const vrm = c.vrm();
    if (!vrm) return;
    unlockAudio();
    if (this.g) this.cleanup();
    const u = c.hipsY() / 0.9;
    const map = MAPS[mapId];
    this.lastMap = mapId;
    const root = new THREE.Group();
    c.scene.add(root);
    this.active = true;
    const g = (this.g = {
      u, map, root, cs: 2 * u, H: 1.6 * u, rows: map.grid.length, cols: map.grid[0].length, t: 0,
      pos: new THREE.Vector3(), yaw: 0, hp: 100, maxHp: 100, ammo: 8, crouch: false, wall: null, wallT: 0,
      weapon: 'tranq', real: { pistol: 15, smg: 45, sniper: 6 }, kills: 0, scope: null, headshots: 0,
      chopT: -1, aimT: 0, cool: 0, guards: [], bullets: [], marks: [], phase: 'normal', phaseT: 0,
      alerts: 0, slept: 0, damage: 0, over: false, overT: 0, clear: false, sayCd: 0, noiseT: 0,
      lastSeen: null, camPos: null, exit: null, hurtT: 0,
      partners: (loaded && loaded.guards) || [], bossPartner: (loaded && loaded.boss) || null,
      boss: null, bossStarted: false, bossDown: false, pickups: [], disguise: false,
      focus: 50, focusUsed: 0, intel: [], intelGot: 0, sleptHeavy: 0, faked: 0, medUsed: false, objs: [], cautions: 0, found: 0, radioT: rand(30, 45), radio: null, radioN: 0, reflex: null, focusMode: null, exec: null, dodge: null, dodgeCd: 0, reinfT: -1, reinfN: 0,
    });
    g.diff = { ...Object.fromEntries(Object.entries(ST_DIFF).map(([k, v]) => [k, v.def])), ...(this.opts.diff || {}) };
    const ak = DIFF_K.ammo[g.diff.ammo] || 1;
    g.ammo = Math.round(8 * ak);
    g.real = { pistol: Math.round(15 * ak), smg: Math.round(45 * ak), sniper: Math.max(3, Math.round(6 * ak)) };
    // 🎒 loadout
    const prog = stealthProgress();
    g.gear = new Set((this.opts.gear || ['ammo', 'med']).filter((k) => ST_GEAR[k] && prog.stars >= ST_GEAR[k].stars).slice(0, 2));
    if (g.gear.has('ammo')) g.ammo += 6;
    if (g.gear.has('focusup')) g.focus = 100;
    this.buildMap();
    this.pickObjectives();
    // save + replace the scene look
    this.savedLook = { bg: c.scene.background, fog: c.scene.fog, grid: c.grid.visible, fov: c.camera.fov };
    c.scene.background = new THREE.Color(map.sky[0]);
    c.scene.fog = new THREE.Fog(map.sky[0], 24 * u, 60 * u);
    g.story = chapter ? { ch: this.opts.chapter, radio: new Set() } : null;
    c.grid.visible = false;
    c.camera.fov = 58;
    c.camera.updateProjectionMatrix();
    c.controls.enabled = false;
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = false;
    Object.assign(S, { move: 0, crouch: 0, wall: 0, chop: -1, aim: 0, recoil: 0, dead: -1, cheer: 0, flashT: 0, props: [['rightHand', 'gun']], hold: 0, drag: 0, climb: 0 });
    c.setMotion(SNEAK_MOTION);
    document.body.classList.add('in-battle', 'in-stealth');
    for (const id of ['st-hud', 'st-pad', 'st-radar', 'st-touch', 'st-obj']) $(id).hidden = false;
    this.cam.override = 0;
    this.renderCamBtn();
    $('st-result').hidden = true;
    $('st-mute').textContent = isMuted() ? '🔇' : '🔊';
    const help = $('st-help');
    help.hidden = false;
    clearTimeout(this._helpT);
    this._helpT = setTimeout(() => (help.hidden = true), 8000);
    music.play('sneak');
    $('st-next').hidden = true;
    $('st-boss').hidden = true;
    $('st-phase').hidden = true;
    $('st-scope').hidden = true;
    $('st-peek').hidden = true;
    $('st-letterbox').classList.remove('on');
    this.renderHUD();
    if (chapter) {
      help.hidden = true;
      this.say(chapter.title, 2);
      setTimeout(() => this.g === g && this.dialog(chapter.intro, () => this.say(pick(LINES.start))), 1200);
    } else this.say(pick(LINES.start));
  }

  buildMap() {
    const g = this.g;
    const u = g.u;
    const map = g.map;
    const W = g.cols * g.cs;
    const D = g.rows * g.cs;
    // floor with a subtle tile pattern
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#' + map.floor.toString(16).padStart(6, '0');
    cx.fillRect(0, 0, 128, 128);
    cx.strokeStyle = 'rgba(0,0,0,0.18)';
    cx.lineWidth = 3;
    cx.strokeRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      cx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
      cx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(g.cols, g.rows);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, D * 3), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    tex.repeat.set(g.cols * 3, g.rows * 3);
    floor.rotation.x = -Math.PI / 2;
    g.root.add(floor);
    // walls and crates as instanced boxes
    const walls = [];
    const crates = [];
    const highs = [];
    const ramps = [];
    const stairs = [];
    const props = [];
    const ladders = [];
    g.spots = [];
    map.grid.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if (ch === '#') walls.push([c, r]);
        else if (ch === 'c') crates.push([c, r]);
        else if (ch === 'h') highs.push([c, r]);
        else if (ch === 'r') ramps.push([c, r]);
        else if (ch === 's') stairs.push([c, r]);
        else if (ch === 'L' || ch === 'D' || ch === 'T') props.push([c, r, ch]);
        else if (ch === 'l') ladders.push([c, r]);
        else if (ch === 'v') g.elev = { c, r, h: 0, target: 0, obj: null };
        else if (ch === 'P') {
          g.pos.copy(this.cellCenter(c, r));
          g.startCell = [c, r];
        }
        else if (ch === 'E') g.exit = this.cellCenter(c, r);
      })
    );
    if (map.start) {
      g.pos.copy(this.cellCenter(map.start[0], map.start[1]));
      g.startCell = [map.start[0], map.start[1]];
    }
    const m4 = new THREE.Matrix4();
    const wallH = 2.0 * u;
    // walls next to high ground are taller
    const nearHigh = (c, r) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => this.tile(c + a, r + b) === 'h');
    const wallTop = (c, r) => wallH + (nearHigh(c, r) ? g.H : 0);
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const wm = new THREE.InstancedMesh(unitBox, new THREE.MeshStandardMaterial({ color: map.wall, roughness: 0.8 }), walls.length);
    const col = new THREE.Color();
    const q0 = new THREE.Quaternion();
    walls.forEach(([c, r], i) => {
      const p = this.cellCenter(c, r);
      const hgt = wallTop(c, r);
      wm.setMatrixAt(i, m4.compose(new THREE.Vector3(p.x, hgt / 2, p.z), q0, new THREE.Vector3(g.cs, hgt, g.cs)));
      if (map.palette) wm.setColorAt(i, col.setHex(map.palette[(c * 7 + r * 3) % map.palette.length]));
    });
    if (map.palette) wm.material.color.setHex(0xffffff);
    g.root.add(wm);
    // top stripe so walls read well from above
    const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs * 1.001, 0.06 * u, g.cs * 1.001), new THREE.MeshStandardMaterial({ color: 0x5a5d63 }), walls.length);
    walls.forEach(([c, r], i) => {
      const p = this.cellCenter(c, r);
      tm.setMatrixAt(i, m4.makeTranslation(p.x, wallTop(c, r), p.z));
    });
    g.root.add(tm);
    // high ground: solid blocks with a lighter top, and ramps
    if (highs.length) {
      const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs, g.H, g.cs), new THREE.MeshStandardMaterial({ color: map.high || 0x8a7d66, roughness: 0.9 }), highs.length);
      const topM = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs * 0.98, 0.04 * u, g.cs * 0.98), new THREE.MeshStandardMaterial({ color: map.highTop || 0xa89a7e, roughness: 0.9 }), highs.length);
      highs.forEach(([c, r], i) => {
        const p = this.cellCenter(c, r);
        hm.setMatrixAt(i, m4.makeTranslation(p.x, g.H / 2, p.z));
        topM.setMatrixAt(i, m4.makeTranslation(p.x, g.H + 0.01 * u, p.z));
      });
      g.root.add(hm, topM);
    }
    for (const [c, r] of ramps) {
      const [dc, dr] = this.rampDir(c, r);
      const ctr = this.cellCenter(c, r);
      const len = Math.hypot(g.cs, g.H);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(g.cs, 0.12 * u, len), new THREE.MeshStandardMaterial({ color: 0x9a8a6a, roughness: 0.8 }));
      slab.position.set(ctr.x, g.H / 2, ctr.z);
      slab.rotation.order = 'YXZ';
      slab.rotation.y = Math.atan2(dc, dr);
      slab.rotation.x = -Math.atan2(g.H, g.cs);
      g.root.add(slab);
      // fill under the slope
      const wedgeShape = new THREE.Shape([new THREE.Vector2(-g.cs / 2, 0), new THREE.Vector2(g.cs / 2, 0), new THREE.Vector2(g.cs / 2, g.H)]);
      const wedge = new THREE.Mesh(new THREE.ExtrudeGeometry(wedgeShape, { depth: g.cs * 0.98, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x7a6a50, roughness: 0.9 }));
      wedge.rotation.y = Math.atan2(dc, dr) - Math.PI / 2;
      const off = new THREE.Vector3(0, 0, -g.cs * 0.49).applyAxisAngle(new THREE.Vector3(0, 1, 0), wedge.rotation.y);
      wedge.position.set(ctr.x + off.x, 0, ctr.z + off.z);
      g.root.add(wedge);
    }
    if (crates.length) {
      const ch = 0.95 * u;
      const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs * 0.92, ch, g.cs * 0.92), new THREE.MeshStandardMaterial({ color: 0x8a6a3e, roughness: 0.85 }), crates.length);
      crates.forEach(([c, r], i) => {
        const p = this.cellCenter(c, r);
        cm.setMatrixAt(i, m4.makeTranslation(p.x, ch / 2, p.z));
      });
      g.root.add(cm);
    }
    this.buildProps(stairs, props, ladders);
    // exit pad
    if (g.exit) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8 * u, 0.8 * u, 0.06 * u, 32),
        new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x1a8a44, emissiveIntensity: 1.2, transparent: true, opacity: 0.85 })
      );
      pad.position.copy(g.exit).setY(g.exit.y + 0.03 * u);
      g.root.add(pad);
      g.exitPad = pad;
    }
    // guards
    // how many of the map's patrols are used depends on the difficulty; spread the picks over the list
    let all = map.patrols;
    if (g.diff.patrol === 'random') {
      // shuffle which routes are used, and walk each the other way / from another corner
      all = all.map((pts) => {
        let q = pts.slice();
        if (q.length > 1) {
          if (Math.random() < 0.5) q.reverse();
          const k = Math.floor(Math.random() * q.length);
          q = q.slice(k).concat(q.slice(0, k));
        }
        return q;
      });
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j], all[i]];
      }
    }
    const n = all.length;
    const want = g.diff.count === 'few' ? Math.max(2, Math.round(n * 0.5)) : g.diff.count === 'many' ? n : Math.max(3, Math.round(n * 0.75));
    const chosen = [];
    for (let j = 0; j < want; j++) chosen.push(all[Math.floor((j * n) / want)]);
    const typeOf = (i) => {
      if (g.diff.types === 'basic') return 'soldier';
      const cyc = g.diff.types === 'elite' ? ['heavy', 'scout', 'soldier', 'heavy', 'scout'] : ['soldier', 'scout', 'soldier', 'heavy', 'soldier'];
      return cyc[i % cyc.length];
    };
    chosen.forEach((pts, i) => this.addGuard(pts.map(([c, r]) => this.cellCenter(c, r)), g.partners[i] || null, typeOf(i)));
    if (g.diff.count === 'many') {
      // two extra sentries somewhere away from the start
      const spots = this.freeCells((c, r) => Math.hypot(c - g.startCell[0], r - g.startCell[1]) > 8);
      for (let k = 0; k < 2 && spots.length; k++) {
        const [c, r] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
        this.addGuard([this.cellCenter(c, r)], g.partners[chosen.length + k] || null, typeOf(chosen.length + k));
      }
    }
    // the plant disguise
    g.plant = plantMesh(u);
    g.plant.visible = false;
    g.root.add(g.plant);
    // radar background
    this.drawRadarBase();
  }

  // stairs, ladders, the elevator and hiding places (lockers, desks, trucks)
  buildProps(stairs, props, ladders) {
    const g = this.g;
    const u = g.u;
    const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
    const box = (parent, w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
    // stairs: steps that climb towards the neighbouring high ground
    for (const [c, r] of stairs) {
      const [dc, dr] = this.rampDir(c, r);
      const ctr = this.cellCenter(c, r);
      const grp = new THREE.Group();
      grp.position.set(ctr.x, 0, ctr.z);
      grp.rotation.y = Math.atan2(dc, dr);
      const n = 6;
      for (let i = 0; i < n; i++) {
        const hh = (g.H * (i + 1)) / n;
        box(grp, g.cs, hh, g.cs / n, 0, hh / 2, -g.cs / 2 + (g.cs / n) * (i + 0.5), M(i % 2 ? 0x9aa0a8 : 0x8a9098));
      }
      g.root.add(grp);
    }
    // ladders lean against the high ground
    for (const [c, r] of ladders) {
      const [dc, dr] = this.rampDir(c, r);
      const ctr = this.cellCenter(c, r);
      const grp = new THREE.Group();
      grp.position.set(ctr.x + (dc * g.cs) / 2 - dc * 0.08 * u, 0, ctr.z + (dr * g.cs) / 2 - dr * 0.08 * u);
      grp.rotation.y = Math.atan2(dc, dr);
      const metal = M(0xd8b030, { metalness: 0.5 });
      for (const x of [-0.25, 0.25]) box(grp, 0.05 * u, g.H + 0.6 * u, 0.05 * u, x * u, (g.H + 0.6 * u) / 2, 0, metal);
      for (let y = 0.25; y < g.H / u + 0.5; y += 0.3) box(grp, 0.5 * u, 0.04 * u, 0.04 * u, 0, y * u, 0, metal);
      g.root.add(grp);
    }
    // the elevator: a platform inside a frame
    if (g.elev) {
      const ctr = this.cellCenter(g.elev.c, g.elev.r);
      const frameM = M(0x404850, { metalness: 0.6 });
      const top = g.H + 2.2 * u;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g.root, 0.08 * u, top, 0.08 * u, ctr.x + sx * g.cs * 0.47, top / 2, ctr.z + sz * g.cs * 0.47, frameM);
      const plat = new THREE.Group();
      box(plat, g.cs * 0.94, 0.12 * u, g.cs * 0.94, 0, -0.06 * u, 0, M(0x606a74, { metalness: 0.5 }));
      const lamp = box(plat, 0.25 * u, 0.06 * u, 0.25 * u, 0, 0.03 * u, 0, M(0x40ff90, { emissive: 0x40ff90, emissiveIntensity: 1.2 }));
      plat.position.set(ctr.x, 0, ctr.z);
      g.root.add(plat);
      g.elev.obj = plat;
      g.elev.lamp = lamp;
    }
    // hiding places
    const truckDone = new Set();
    for (const [c, r, ch] of props) {
      const ctr = this.cellCenter(c, r);
      if (ch === 'L') {
        const grp = new THREE.Group();
        grp.position.copy(ctr);
        box(grp, g.cs * 0.9, 2.0 * u, g.cs * 0.8, 0, u, 0, M(0x5a7a9a, { metalness: 0.4 }));
        for (let i = 0; i < 4; i++) box(grp, g.cs * 0.5, 0.03 * u, 0.02 * u, 0, (1.3 + i * 0.12) * u, g.cs * 0.41, M(0x2a3a4a));
        box(grp, 0.03 * u, 1.8 * u, 0.02 * u, 0, u, g.cs * 0.41, M(0x2a3a4a));
        g.root.add(grp);
        this.faceOpen(grp, c, r);
      } else if (ch === 'D') {
        const grp = new THREE.Group();
        grp.position.copy(ctr);
        const wood = M(0x8a6a48);
        box(grp, g.cs * 0.95, 0.08 * u, g.cs * 0.7, 0, 0.78 * u, 0, wood);
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(grp, 0.06 * u, 0.78 * u, 0.06 * u, x * g.cs * 0.42, 0.39 * u, z * g.cs * 0.3, wood);
        box(grp, 0.5 * u, 0.32 * u, 0.04 * u, 0, 1.0 * u, -0.1 * u, M(0x222831)); // monitor
        box(grp, 0.44 * u, 0.26 * u, 0.01 * u, 0, 1.0 * u, -0.075 * u, M(0x4a9adf, { emissive: 0x2a6aaf, emissiveIntensity: 0.8 }));
        g.root.add(grp);
      } else if (ch === 'T' && !truckDone.has(`${c},${r}`)) {
        // a truck made from two cells side by side
        const horiz = this.tile(c + 1, r) === 'T';
        truckDone.add(`${c},${r}`).add(horiz ? `${c + 1},${r}` : `${c},${r + 1}`);
        const other = horiz ? this.cellCenter(c + 1, r) : this.cellCenter(c, r + 1);
        const mid = ctr.clone().add(other).multiplyScalar(0.5);
        const grp = new THREE.Group();
        grp.position.copy(mid);
        grp.rotation.y = horiz ? Math.PI / 2 : 0;
        const L = g.cs * 2 * 0.95;
        box(grp, g.cs * 0.85, 1.5 * u, L * 0.62, 0, 1.15 * u, -L * 0.17, M(0x4a6a3a)); // cargo with tarp
        box(grp, g.cs * 0.85, 1.2 * u, L * 0.3, 0, 0.95 * u, L * 0.33, M(0x5a7a4a)); // cab
        box(grp, g.cs * 0.7, 0.4 * u, 0.02 * u, 0, 1.25 * u, L * 0.48, M(0x9fd8ff, { emissive: 0x204060 })); // windshield
        for (const zz of [-0.35, 0.3]) for (const xx of [-1, 1]) {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * u, 0.32 * u, 0.2 * u, 14), M(0x1a1a1a));
          w.rotation.z = Math.PI / 2;
          w.position.set(xx * g.cs * 0.43, 0.32 * u, zz * L);
          grp.add(w);
        }
        g.root.add(grp);
      }
      g.spots.push({ c, r, kind: ch, used: null });
    }
  }

  // turn a locker's door towards its open side
  faceOpen(grp, c, r) {
    for (const [dc, dr] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      if (!this.solid(c + dc, r + dr) && this.tile(c + dc, r + dr) !== 'h') {
        grp.rotation.y = Math.atan2(dc, dr);
        return;
      }
    }
  }

  addGuard(points, partner = null, type = 'soldier') {
    const g = this.g;
    const u = g.u;
    const T = GUARD_TYPES[type] || GUARD_TYPES.soldier;
    let m;
    if (partner && partner.vrm) {
      partner.vrm.scene.visible = true;
      const pu = (partner.hipsRest ? partner.hipsRest.y : 0.9) / 0.9;
      m = { obj: partner.vrm.scene, torso: null, legs: null, visor: null, partner, top: 2.0 * pu, rotBase: partner.baseRotY };
      partner.setMotion(this.ctx.motion('idle'), true);
    } else m = { ...guardMesh(u, type), top: 2.1 * u * T.scale, rotBase: 0 };
    const onHigh = points[0].y > g.H * 0.8;
    const vk = DIFF_K.vision[g.diff.vision] || 1;
    const cone = coneMesh(7 * u * (onHigh ? 1.8 : 1) * vk * T.vision, 1.45 * Math.min(1.15, Math.max(0.85, vk)));
    if (!m.partner) g.root.add(m.obj);
    g.root.add(cone);
    m.obj.position.copy(points[0]);
    const gd = {
      ...m, cone, points, motionId: null, wp: points.length > 1 ? 1 : 0, yaw: 0, state: 'patrol', stateT: 0, wait: 0, aware: 0,
      target: null, pathPts: [], repath: 0, look: 0, sleepT: 0, shootT: 1, sentry: points.length === 1, baseYaw: 0, phase: rand(0, 6),
      mark: null, sayT: 0, type, T, hp: T.hp, darts: 0, no: g.guards.length + 1,
    };
    if (gd.sentry) gd.yaw = gd.baseYaw = Math.atan2(-1, 0); // facing west
    else {
      const d = points[1].clone().sub(points[0]);
      gd.yaw = Math.atan2(d.x, d.z);
    }
    g.guards.push(gd);
    return gd;
  }

  reload() {
    return this.lastLoaded;
  }

  stop() {
    if (!this.active) return;
    const c = this.ctx;
    this.cleanup();
    if (this.lastLoaded) {
      for (const pt of this.lastLoaded.guards || []) pt.dispose();
      if (this.lastLoaded.boss) this.lastLoaded.boss.dispose();
    }
    this.lastLoaded = null;
    this.active = false;
    music.stop();
    const vrm = c.vrm();
    if (vrm) {
      vrm.scene.position.set(0, 0, 0);
      vrm.scene.rotation.y = c.baseRotY();
    }
    if (this.savedLook) {
      c.scene.background = this.savedLook.bg;
      c.scene.fog = this.savedLook.fog;
      c.grid.visible = this.savedLook.grid;
      c.camera.fov = this.savedLook.fov;
      c.camera.updateProjectionMatrix();
    }
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = true;
    c.controls.enabled = true;
    document.body.classList.remove('in-battle', 'in-stealth');
    for (const id of ['st-hud', 'st-pad', 'st-radar', 'st-result', 'st-help', 'st-say', 'st-phase', 'st-boss', 'sh-talk', 'st-scope', 'st-peek', 'st-touch', 'st-radio', 'st-obj']) $(id).hidden = true;
    $('st-letterbox').classList.remove('on');
    $('st-marks').innerHTML = '';
    c.onExit();
  }

  cleanup() {
    const g = this.g;
    if (!g) return;
    this.ctx.scene.remove(g.root);
    g.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    for (const b of g.bullets) this.ctx.scene.remove(b.obj);
    for (const pt of g.partners) pt.vrm && (pt.vrm.scene.visible = false);
    if (g.bossPartner && g.bossPartner.vrm) g.bossPartner.vrm.scene.visible = false;
    const vrm = this.ctx.vrm();
    if (vrm) vrm.scene.visible = true;
    this.ctx.fx.clear();
    $('st-marks').innerHTML = '';
    $('st-focus-marks').innerHTML = '';
    $('st-focus-ui').hidden = true;
    $('st-reflex').hidden = true;
    $('st-pad').classList.remove('dim');
    document.body.classList.remove('st-bullet');
    this.g = null;
  }

  // ----- UI -----
  bindUI() {
    const pad = $('st-stick');
    const knob = $('st-knob');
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
      this.input.mx = len > 4 ? (dx / len) * m : 0;
      this.input.my = len > 4 ? (-dy / len) * m : 0;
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
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    const tap = (id, fn) =>
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        fn();
      });
    tap('st-crouch', () => this.toggleCrouch());
    tap('st-act', () => this.action());
    tap('st-shoot', () => this.shoot());
    tap('st-hide', () => this.toggleDisguise());
    tap('st-weapon', () => this.nextWeapon());
    tap('st-focusbtn', () => this.startFocus());
    tap('st-fexec', () => this.execFocus());
    tap('st-fcancel', () => this.cancelFocus());
    {
      // swipe anywhere on the screen to move the camera; pinch to zoom; double tap to reset
      const el = $('st-touch');
      const ptrs = new Map();
      let pinch = 0;
      let lastTap = 0;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        el.setPointerCapture && el.setPointerCapture(e.pointerId);
        if (ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          pinch = Math.hypot(a.x - b.x, a.y - b.y);
        }
        const now = performance.now();
        if (ptrs.size === 1 && now - lastTap < 280) this.resetCam();
        lastTap = now;
      });
      el.addEventListener('pointermove', (e) => {
        const p = ptrs.get(e.pointerId);
        if (!p) return;
        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;
        p.x = e.clientX;
        p.y = e.clientY;
        if (ptrs.size >= 2) {
          const [a, b] = [...ptrs.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch > 0) this.cam.zoom = clamp(this.cam.zoom * (pinch / d), 0.45, 1.6);
          pinch = d;
          return;
        }
        this.cam.yaw -= dx * 0.008;
        this.cam.tilt = clamp(this.cam.tilt + dy * 0.004, -0.5, 1);
        if (Math.abs(dx) + Math.abs(dy) > 2) this.cam.override = 3;
      });
      const up = (e) => {
        ptrs.delete(e.pointerId);
        if (ptrs.size < 2) pinch = 0;
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    }
    $('st-camauto').addEventListener('click', () => {
      this.cam.manual = !this.cam.manual;
      try {
        localStorage.setItem('vrmviewer.stealthCamManual', this.cam.manual ? '1' : '0');
      } catch {
        /* ignore */
      }
      this.renderCamBtn();
    });
    tap('st-sfire', () => this.fireSniper());
    tap('st-sexit', () => this.exitScope());
    tap('st-szoom', () => {
      if (!this.g || !this.g.scope) return;
      this.g.scope.zoom = this.g.scope.zoom === 1 ? 2 : 1;
      this.renderScope();
    });
    {
      const el = $('st-sdrag');
      const ptrs = new Map();
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        el.setPointerCapture && el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        const p = ptrs.get(e.pointerId);
        const g = this.g;
        if (!p || !g || !g.scope) return;
        const k = (g.scope.zoom === 1 ? 0.0024 : 0.0012);
        g.scope.yaw -= (e.clientX - p.x) * k;
        g.scope.pitch = clamp(g.scope.pitch - (e.clientY - p.y) * k, -0.9, 0.6);
        p.x = e.clientX;
        p.y = e.clientY;
      });
      const up = (e) => ptrs.delete(e.pointerId);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    }
    $('st-start').addEventListener('click', () => this.startFromSetup());
    $('st-setup-close').addEventListener('click', () => ($('st-setup').hidden = true));
    $('st-quit').addEventListener('click', () => this.stop());
    $('st-again').addEventListener('click', () => this.start(this.lastMap || 'outer'));
    $('st-next').addEventListener('click', () => {
      this.opts.chapter = Math.min(STEALTH_CHAPTERS.length - 1, this.opts.chapter + 1);
      this.start();
    });
    $('sh-talk').addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      e.preventDefault();
      this.talkTap();
    });
    $('sh-talk-skip').addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      e.preventDefault();
      e.stopPropagation();
      this.talkEnd();
    });
    $('st-end').addEventListener('click', () => this.stop());
    $('st-mute').addEventListener('click', () => {
      setMuted(!isMuted());
      $('st-mute').textContent = isMuted() ? '🔇' : '🔊';
    });
  }

  resetCam() {
    Object.assign(this.cam, { yaw: 0, tilt: 0, zoom: 1, override: 0 });
    sfx.pop();
  }

  renderCamBtn() {
    $('st-camauto').textContent = this.cam.manual ? '🎥手動' : '🎥自動';
  }

  say(text, sec = 2) {
    const el = $('st-say');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => (el.hidden = true), sec * 1000);
    if (this.g) this.g.sayCd = 2.5;
  }

  // ----- boss -----
  startBoss() {
    const g = this.g;
    const u = g.u;
    const bm = g.map.boss;
    g.bossStarted = true;
    let b;
    const pt = g.bossPartner;
    if (pt && pt.vrm) {
      pt.vrm.scene.visible = true;
      const pu = (pt.hipsRest ? pt.hipsRest.y : 0.9) / 0.9;
      b = { obj: pt.vrm.scene, partner: pt, top: 2.0 * pu, rotBase: pt.baseRotY, name: (pt.rec && (pt.rec.title || pt.rec.fileName)) || bm.name };
    } else {
      const m = guardMesh(u * 1.35);
      m.visor.material.color.setHex(0xff3030);
      m.visor.material.emissive.setHex(0xff3030);
      g.root.add(m.obj);
      b = { ...m, top: 2.9 * u, rotBase: 0, name: bm.name };
    }
    Object.assign(b, { hp: 100, yaw: 0, state: 'enter', stT: 1.6, shootT: 0, motionId: null, sayT: 0, down: false, dizzyAt: [70, 40] });
    b.obj.position.copy(this.cellCenter(bm.spawn[0], bm.spawn[1]));
    g.boss = b;
    this.bossMotion(b, 'peace');
    this.guardSay(b, pick(BOSS_LINES.start));
    music.play('boss');
    sfx.alarm();
    this.say('ボスだ…！ 麻酔弾で眠らせよう', 2);
    $('st-boss').hidden = false;
    $('st-boss-name').textContent = b.name;
    this.renderHUD();
    // dart refills in the room
    for (const [c, r] of g.map.ammo || []) this.addPickup(this.cellCenter(c, r));
    const toP = g.pos.clone().sub(b.obj.position);
    g.cine = {
      type: 'boss', b, t: 0, dur: 2.8, base: Math.atan2(toP.x, toP.z),
      done: () => g.story && this.dialog(STEALTH_CHAPTERS[g.story.ch].preBoss),
    };
    if (g.drag) g.drag = null;
    if (g.hold) this.releaseHold(false);
    this.exitScope();
  }

  bossMotion(b, id) {
    if (!b.partner || b.motionId === id) return;
    b.motionId = id;
    b.partner.setMotion(this.ctx.motion(id), true);
  }

  addPickup(pos) {
    const g = this.g;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.35 * g.u, 0.25 * g.u, 0.25 * g.u),
      new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x1a8a44, emissiveIntensity: 1 })
    );
    m.position.copy(pos).setY(pos.y + 0.3 * g.u);
    g.root.add(m);
    g.pickups.push({ obj: m, pos: pos.clone(), cd: 0 });
  }

  updatePickups(dt) {
    const g = this.g;
    for (const pk of g.pickups) {
      if (pk.cd > 0) {
        pk.cd -= dt;
        pk.obj.visible = pk.cd <= 0;
        continue;
      }
      pk.obj.rotation.y += dt * 2;
      if (Math.hypot(pk.pos.x - g.pos.x, pk.pos.z - g.pos.z) < 0.8 * g.u) {
        g.ammo = Math.min(20, g.ammo + 3);
        g.real.pistol = Math.min(ST_WEAPONS.pistol.max, g.real.pistol + 6);
        g.real.smg = Math.min(ST_WEAPONS.smg.max, g.real.smg + 18);
        g.real.sniper = Math.min(ST_WEAPONS.sniper.max, g.real.sniper + 2);
        pk.cd = 10;
        pk.obj.visible = false;
        sfx.pickup();
        this.popMark(g.pos.clone().setY(g.pos.y + 2 * g.u), '💉+3 🔫+6 💥+18 🎯+2', 'knock');
        this.renderHUD();
      }
    }
  }

  damageBoss(n) {
    const g = this.g;
    const b = g.boss;
    if (!b || b.down) return;
    b.hp -= n;
    if (b.partner) b.partner.react('hit', 0.4);
    sfx.hit(1);
    if (b.hp <= 0) {
      b.hp = 0;
      b.down = true;
      b.state = 'down';
      g.bossDown = true;
      g.slept++;
      this.guardSay(b, pick(BOSS_LINES.down));
      this.bossMotion(b, 'sidelie');
      if (!b.partner) b.obj.rotation.x = -Math.PI / 2;
      music.play('sneak');
      sfx.win();
      this.say('やった！ 出口が開いた！', 2);
      S.cheer = 1;
    } else if (b.dizzyAt.length && b.hp <= b.dizzyAt[0]) {
      b.dizzyAt.shift();
      b.state = 'dizzy';
      b.stT = 3.5;
      this.bossMotion(b, 'shake');
      this.guardSay(b, pick(BOSS_LINES.dizzy));
      this.say('今だ！ 近づいて眠らせる！', 1.6);
    }
    this.renderHUD();
  }

  updateBoss(dt) {
    const g = this.g;
    const b = g.boss;
    if (!b) return;
    const u = g.u;
    b.sayT -= dt;
    if (b.partner) b.partner.update(dt, { lookTarget: b.down ? null : this.ctx.vrm().humanoid.getNormalizedBoneNode('head') });
    if (b.down) {
      if (Math.random() < dt * 0.8) this.popMark(b.obj.position.clone().setY(b.obj.position.y + 0.8 * u), 'Zzz', 'zzz');
      return;
    }
    if (g.over || g.clear) return;
    const p = b.obj.position;
    const to = g.pos.clone().sub(p).setY(0);
    const dist = to.length();
    to.normalize();
    b.stT -= dt;
    const face = (v) => (b.yaw = Math.atan2(v.x, v.z));
    if (b.state === 'enter') {
      face(to);
      if (b.stT <= 0) {
        b.state = 'move';
        b.stT = 1.5;
      }
    } else if (b.state === 'move') {
      const side = new THREE.Vector3(-to.z, 0, to.x).multiplyScalar(b.strafe || 1);
      const v = to.clone().multiplyScalar(clamp((dist - 4.5 * u) / u, -1, 1) * 2.2 * u).addScaledVector(side, 2.4 * u);
      p.addScaledVector(v, dt);
      face(v);
      this.bossMotion(b, 'run');
      if (Math.random() < dt * 0.5) b.strafe = -(b.strafe || 1);
      if (b.stT <= 0) {
        const r = Math.random();
        if (r < 0.55) {
          b.state = 'shoot';
          b.stT = 1.8;
          b.shootT = 0.3;
        } else if (r < 0.85) {
          b.state = 'windup';
          b.stT = 0.5;
          this.popMark(p.clone().setY(p.y + b.top), '！', 'alert');
          sfx.huh();
        } else {
          b.state = 'taunt';
          b.stT = 1.3;
          this.guardSay(b, pick(BOSS_LINES.taunt));
        }
      }
    } else if (b.state === 'shoot') {
      face(to);
      this.bossMotion(b, b.partner ? 'gun2' : 'idle');
      b.shootT -= dt;
      if (b.shootT <= 0) {
        b.shootT = 0.4;
        for (const a of [-0.25, 0, 0.25]) {
          const from = p.clone().setY(p.y + 1.25 * u).addScaledVector(to, 0.5 * u);
          const dir = to.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
          const s = this.ctx.fx.sprite(this.ctx.fx.glowGold, 0xff60a0, 0.26 * u, from);
          g.bullets.push({ obj: s, vel: dir.multiplyScalar(7 * u), t: 0 });
        }
        sfx.enemyShot();
      }
      if (b.stT <= 0) {
        b.state = 'move';
        b.stT = rand(1.2, 2);
      }
    } else if (b.state === 'windup') {
      face(to);
      b.dashDir = to.clone();
      this.bossMotion(b, 'b_fight');
      if (b.stT <= 0) {
        b.state = 'dash';
        b.stT = 0.6;
        b.hit = false;
        sfx.dash();
      }
    } else if (b.state === 'dash') {
      p.addScaledVector(b.dashDir, 8 * u * dt);
      face(b.dashDir);
      this.bossMotion(b, 'run');
      if (!b.hit && dist < 0.9 * u) {
        b.hit = true;
        this.hurt(15);
        g.pos.addScaledVector(b.dashDir, 1.2 * u);
      }
      if (b.stT <= 0) {
        b.state = 'move';
        b.stT = 1.5;
      }
    } else if (b.state === 'taunt') {
      face(to);
      this.bossMotion(b, 'peace');
      if (b.stT <= 0) {
        b.state = 'move';
        b.stT = 1.5;
      }
    } else if (b.state === 'dizzy') {
      if (Math.random() < dt * 2) this.popMark(p.clone().setY(p.y + b.top), '💫', 'zzz');
      if (b.stT <= 0) {
        b.state = 'move';
        b.stT = 1;
      }
    }
    // stay in the room
    const bm = g.map.boss.room;
    const a = this.cellCenter(bm[0], bm[1]);
    const z = this.cellCenter(bm[2], bm[3]);
    p.x = clamp(p.x, a.x, z.x);
    p.z = clamp(p.z, a.z, z.z);
    this.collide(p, 0.35 * u);
    p.y = this.floorAt(p.x, p.z);
    b.obj.rotation.y = (b.rotBase || 0) + b.yaw;
    if (b.legs) {
      const sw = b.state === 'move' || b.state === 'dash' ? Math.sin(g.t * 12) * 0.6 : 0;
      b.legs[0].rotation.x = sw;
      b.legs[1].rotation.x = -sw;
    }
  }

  renderHUD() {
    const g = this.g;
    if (!g) return;
    $('st-hp').style.width = `${Math.max(0, (g.hp / g.maxHp) * 100)}%`;
    $('st-focus').style.width = `${clamp(g.focus, 0, 100)}%`;
    $('st-focusbtn').classList.toggle('ready', g.focus >= FOCUS_MARK);
    $('st-focusbtn').querySelector('span').textContent = `フォーカス ${Math.floor(g.focus)}`;
    const w = ST_WEAPONS[g.weapon];
    const n = g.weapon === 'tranq' ? g.ammo : g.real[g.weapon];
    $('st-ammo').textContent = `${w.icon} ${w.name} ${n}`;
    $('st-shoot').firstChild.textContent = w.icon;
    $('st-shoot').querySelector('span').textContent = w.name;
    $('st-shoot').classList.toggle('real', g.weapon !== 'tranq');
    $('st-crouch').classList.toggle('on', g.crouch);
    if (g.boss) $('st-boss-hp').style.width = `${Math.max(0, g.boss.hp)}%`;
    $('st-crouch').querySelector('span').textContent = g.crouch ? 'たつ' : 'しゃがむ';
    this.renderObjectives();
  }

  // ----- 🎯 sub-objectives & intel -----
  pickObjectives() {
    const g = this.g;
    const keys = Object.keys(ST_OBJ).filter((k) => !ST_OBJ[k].need || ST_OBJ[k].need(g));
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    // intel shows up often: it gives the map something to explore
    const objs = Math.random() < 0.6 ? ['intel', ...keys.filter((k) => k !== 'intel')] : keys;
    g.objs = objs.slice(0, 3);
    g.sleepGoal = Math.max(2, Math.ceil(g.guards.length * 0.5));
    if (g.objs.includes('intel')) {
      const pc = g.startCell;
      const spots = this.freeCells((c, r) => Math.hypot(c - pc[0], r - pc[1]) > 6);
      for (let k = 0; k < 2 && spots.length; k++) {
        const [c, r] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
        const pos = this.cellCenter(c, r);
        const grp = new THREE.Group();
        const folder = new THREE.Mesh(
          new THREE.BoxGeometry(0.42 * g.u, 0.06 * g.u, 0.32 * g.u),
          new THREE.MeshStandardMaterial({ color: 0xf0c040, emissive: 0x8a6a10, emissiveIntensity: 0.9 })
        );
        grp.add(folder);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.4 * g.u, 0.025 * g.u, 6, 24),
          new THREE.MeshBasicMaterial({ color: 0xffe040, transparent: true, opacity: 0.7 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.25 * g.u;
        grp.add(ring);
        grp.position.copy(pos).setY(pos.y + 0.45 * g.u);
        g.root.add(grp);
        g.intel.push({ obj: grp, pos, got: false });
      }
    }
    this.renderObjectives();
  }

  updateIntel(dt) {
    const g = this.g;
    for (const it of g.intel) {
      if (it.got) continue;
      it.obj.rotation.y += dt * 1.5;
      it.obj.position.y = it.pos.y + (0.45 + Math.sin(g.t * 3) * 0.06) * g.u;
      if (Math.hypot(it.pos.x - g.pos.x, it.pos.z - g.pos.z) < 0.9 * g.u && Math.abs(it.pos.y - g.pos.y) < 1 * g.u) {
        it.got = true;
        it.obj.visible = false;
        g.intelGot++;
        sfx.pickup();
        this.popMark(g.pos.clone().setY(g.pos.y + 2 * g.u), `📁 機密書類 ${g.intelGot}/2`, 'focus');
        this.renderObjectives();
      }
    }
    if (Math.floor(g.t) !== this._objSec) {
      this._objSec = Math.floor(g.t);
      this.renderObjectives();
    }
  }

  objState(k) {
    const g = this.g;
    const o = ST_OBJ[k];
    if (o.fail && o.fail(g)) return 'fail';
    return o.ok(g) ? 'ok' : 'todo';
  }

  renderObjectives() {
    const g = this.g;
    const el = $('st-obj');
    if (!el || !g) return;
    el.innerHTML = g.objs
      .map((k) => {
        const o = ST_OBJ[k];
        const st = this.objState(k);
        const pre = o.label === '眠らせる' ? `${g.sleepGoal}人` : '';
        const mark = st === 'fail' ? '✖' : st === 'ok' && !o.fail ? '✔' : '・';
        return `<div class="${st}">${mark} ${pre}${o.label}${o.prog ? ` <b>${o.prog(g)}</b>` : ''}</div>`;
      })
      .join('');
  }

  // on clear: stars for objectives (+ rank), saved per map; returns what to show
  awardStars(rank) {
    const g = this.g;
    const before = stealthProgress();
    const done = g.objs.map((k) => [k, this.objState(k) === 'ok']);
    const stars = done.filter(([, ok]) => ok).length + (rank === 'S' ? 2 : rank === 'A' ? 1 : 0);
    const key = this.lastMap;
    let p = {};
    try {
      p = JSON.parse(localStorage.getItem('vrmviewer.stealthProg') || '{}');
    } catch {
      /* ignore */
    }
    p.best = p.best || {};
    const old = p.best[key] || { stars: 0 };
    const isBest = stars > (old.stars || 0);
    if (isBest) p.best[key] = { stars, rank };
    try {
      localStorage.setItem('vrmviewer.stealthProg', JSON.stringify(p));
    } catch {
      /* ignore */
    }
    const after = stealthProgress();
    const unlocked = Object.values(ST_GEAR).filter((it) => it.stars > before.stars && it.stars <= after.stars);
    return { done, stars, isBest, before, after, unlocked };
  }

  toggleDisguise(force) {
    const g = this.g;
    if (!g || g.over || g.clear) return;
    if (g.hold && force === undefined) return this.interrogate();
    if ((g.hide || g.climb || g.hold || g.drag) && force === undefined) return;
    g.disguise = force !== undefined ? force : !g.disguise;
    if (g.disguise) g.crouch = false;
    const vrm = this.ctx.vrm();
    if (vrm) vrm.scene.visible = !g.disguise;
    g.plant.visible = g.disguise;
    sfx.pop();
    if (g.disguise && g.sayCd <= 0) this.say('わたしは植木…わたしは植木…', 1.6);
    $('st-hide').classList.toggle('on', g.disguise);
    this.renderHUD();
  }

  toggleCrouch() {
    const g = this.g;
    if (!g || g.over || g.clear) return;
    if (g.hold) {
      this.guardSay(g.hold.gd, 'た、助かった…？ …あっ！');
      this.releaseHold(true);
      return;
    }
    if (g.hide || g.climb) return;
    if (g.disguise) this.toggleDisguise(false);
    g.crouch = !g.crouch;
    this.renderHUD();
  }

  // the context button: sleep chop from behind / knock on a wall
  setActionButton(a) {
    const btn = $('st-act');
    btn.classList.toggle('off', !a);
    const [ic, label] = this.actionLabel(a);
    btn.firstChild.textContent = ic;
    btn.querySelector('span').textContent = label;
    const g = this.g;
    // while holding a guard, two more buttons change meaning
    $('st-hide').firstChild.textContent = g.hold ? '💬' : '🪴';
    $('st-hide').querySelector('span').textContent = g.hold ? '聞き出す' : '植木';
    $('st-crouch').firstChild.textContent = g.hold ? '✋' : '🧎';
    $('st-crouch').querySelector('span').textContent = g.hold ? '放す' : g.crouch ? 'たつ' : 'しゃがむ';
  }

  updateClimb(dt, vrm) {
    const g = this.g;
    const C = g.climb;
    C.t += dt / 1.6;
    const k = clamp01(C.t);
    const p = C.up ? k : 1 - k;
    // walk to the ladder, climb it, then step off onto the top
    const a = C.bottom;
    const e = C.edge;
    const top = C.top;
    if (p < 0.15) g.pos.lerpVectors(a, e, p / 0.15).setY(0);
    else if (p < 0.85) g.pos.copy(e).setY(g.H * ((p - 0.15) / 0.7));
    else g.pos.lerpVectors(e.clone().setY(g.H), top, (p - 0.85) / 0.15);
    g.yaw = C.yaw;
    S.climb = p > 0.12 && p < 0.88 ? 1 : 0;
    S.climbPhase = p * 14;
    S.move = 0;
    vrm.scene.position.copy(g.pos);
    vrm.scene.rotation.y = this.ctx.baseRotY() + g.yaw;
    if (k >= 1) {
      g.climb = null;
      S.climb = 0;
      g.vy = 0;
    }
    this.setActionButton(null);
  }

  // the nearest hiding place next to you
  nearSpot(kinds) {
    const g = this.g;
    let best = null;
    let bd = 0.9 * g.u;
    for (const sp of g.spots) {
      if (!kinds.includes(sp.kind)) continue;
      const ctr = this.cellCenter(sp.c, sp.r);
      const d = Math.max(Math.abs(ctr.x - g.pos.x), Math.abs(ctr.z - g.pos.z)) - g.cs / 2;
      if (d < bd && Math.abs(g.pos.y - this.floorAt(ctr.x + 0.01, ctr.z)) < 0.5 * g.u) {
        bd = d;
        best = sp;
      }
    }
    return best;
  }

  contextAction() {
    const g = this.g;
    const u = g.u;
    if (g.climb) return null;
    if (g.hide) return { kind: 'unhide' };
    if (g.hold) return { kind: 'holdSleep' };
    if (g.drag) {
      const sp = this.nearSpot(['L']);
      if (sp && !sp.used) return { kind: 'stash', spot: sp };
      return { kind: 'drop' };
    }
    const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    if (g.boss && !g.boss.down && g.boss.state === 'dizzy' && g.boss.obj.position.distanceTo(g.pos) < 1.6 * u) return { kind: 'chop', gd: g.boss };
    for (const gd of g.guards) {
      if (gd.state === 'sleep' || gd.state === 'down' || gd.state === 'held' || gd.stashed) continue;
      const to = gd.obj.position.clone().sub(g.pos);
      const d = Math.hypot(to.x, to.z);
      if (d > 1.35 * u || Math.abs(to.y) > 0.5 * u) continue;
      // must be roughly behind the guard and facing it
      const gf = new THREE.Vector3(Math.sin(gd.yaw), 0, Math.cos(gd.yaw));
      const behind = gf.dot(to.clone().setY(0).normalize()) > 0.2; // guard looks away from us
      const facing = fwd.dot(to.clone().setY(0).normalize()) > 0.3;
      if ((behind || gd.state === 'sus') && facing && gd.state !== 'alert') return { kind: 'grab', gd };
    }
    // a body to drag
    for (const gd of g.guards) {
      if ((gd.state !== 'sleep' && gd.state !== 'down') || gd.stashed) continue;
      if (gd.obj.position.distanceTo(g.pos) < 1.3 * u) return { kind: 'drag', gd };
    }
    // ladders
    const [c, r] = this.cellAt(g.pos.x, g.pos.z);
    if (this.tile(c, r) === 'l' && g.pos.y < 0.3 * u) return { kind: 'climbUp', c, r };
    if (this.tile(c, r) === 'h') {
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (this.tile(c + dc, r + dr) !== 'l') continue;
        const lc = this.cellCenter(c + dc, r + dr);
        if (Math.hypot(lc.x - g.pos.x, lc.z - g.pos.z) < 2.3 * u) return { kind: 'climbDown', c: c + dc, r: r + dr };
      }
    }
    // the elevator
    if (this.tile(c, r) === 'v' && g.elev && Math.abs(g.elev.h - g.elev.target) < 0.01) return { kind: 'elev' };
    // hiding places
    const sp = this.nearSpot(['L', 'D', 'T']);
    if (sp && !sp.used) return { kind: 'hide', spot: sp };
    // near a wall → knock
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (this.tile(c + dc, r + dr) !== '#') continue;
      const ctr = this.cellCenter(c + dc, r + dr);
      const d = Math.max(Math.abs(ctr.x - g.pos.x), Math.abs(ctr.z - g.pos.z)) - g.cs / 2;
      if (d < 0.45 * u) return { kind: 'knock' };
    }
    return null;
  }

  actionLabel(a) {
    if (!a) return ['…', 'アクション'];
    const hideName = { L: ['🗄️', 'ロッカーに隠れる'], D: ['🪑', '机の下へ'], T: ['🚚', '荷台に隠れる'] };
    return {
      chop: ['😴', '眠らせる'], grab: ['🤼', 'つかむ'], holdSleep: ['😴', '眠らせる'], drag: ['🫳', '引きずる'], drop: ['⬇️', '置く'],
      stash: ['🗄️', 'ロッカーへ'], climbUp: ['🪜', 'のぼる'], climbDown: ['🪜', 'おりる'], elev: ['🛗', 'エレベーター'],
      unhide: ['🚪', '出る'], knock: ['✊', '壁を叩く'],
    }[a.kind] || (a.kind === 'hide' ? hideName[a.spot.kind] : ['…', 'アクション']);
  }

  action() {
    const g = this.g;
    if (!g || g.over || g.clear || g.chopT >= 0 || g.cine) return;
    if (g.disguise) this.toggleDisguise(false);
    const a = this.contextAction();
    if (!a) return;
    const u = g.u;
    if (a.kind === 'chop' || a.kind === 'holdSleep') {
      const gd = a.kind === 'holdSleep' ? g.hold.gd : a.gd;
      if (a.kind === 'holdSleep') this.releaseHold(false);
      g.chopT = 0;
      g.chopTarget = gd;
      const to = gd.obj.position.clone().sub(g.pos);
      g.yaw = Math.atan2(to.x, to.z);
      sfx.whoosh(1);
    } else if (a.kind === 'grab') {
      const gd = a.gd;
      g.hold = { gd, t: 0 };
      gd.state = 'held';
      gd.pathPts = [];
      gd.motionId = null;
      g.yaw = Math.atan2(gd.obj.position.x - g.pos.x, gd.obj.position.z - g.pos.z);
      sfx.hit(1);
      this.guardSay(gd, pick(['うわっ！？', 'な、なにを…！', 'ひぃっ！']));
      if (g.sayCd <= 0) this.say('動かないで…', 1.2);
    } else if (a.kind === 'drag') {
      g.drag = a.gd;
      sfx.whoosh(1);
    } else if (a.kind === 'drop') {
      g.drag = null;
      sfx.land();
    } else if (a.kind === 'stash') {
      const gd = g.drag;
      g.drag = null;
      gd.stashed = a.spot;
      a.spot.used = 'body';
      gd.obj.visible = false;
      gd.cone.visible = false;
      sfx.knock();
      this.say('ロッカーにしまっておこう…', 1.4);
    } else if (a.kind === 'hide') {
      this.enterHide(a.spot);
    } else if (a.kind === 'unhide') {
      this.exitHide();
    } else if (a.kind === 'climbUp' || a.kind === 'climbDown') {
      const [dc, dr] = this.rampDir(a.c, a.r);
      const bottom = this.cellCenter(a.c, a.r);
      bottom.y = 0;
      const top = this.cellCenter(a.c + dc, a.r + dr);
      top.y = g.H;
      const edge = bottom.clone().add(new THREE.Vector3(dc, 0, dr).multiplyScalar(g.cs * 0.38));
      g.climb = { t: 0, up: a.kind === 'climbUp', bottom, top, edge, yaw: Math.atan2(dc, dr) };
      g.crouch = false;
      g.wall = null;
    } else if (a.kind === 'elev') {
      g.elev.target = g.elev.h < 0.1 ? g.H : 0;
      sfx.elev();
    } else {
      sfx.knock();
      this.noise(g.pos.clone(), 7 * u, true);
      this.popMark(g.pos.clone().setY(g.pos.y + 2 * u), 'コンコン', 'knock');
    }
  }

  releaseHold(alertIt) {
    const g = this.g;
    if (!g.hold) return;
    const gd = g.hold.gd;
    g.hold = null;
    gd.motionId = null;
    if (alertIt) {
      gd.state = 'sus';
      gd.aware = 1;
      this.spotted(gd);
    } else gd.state = 'patrol';
  }

  interrogate() {
    const g = this.g;
    const gd = g.hold.gd;
    if (gd.talked) {
      this.guardSay(gd, 'も、もう何も知らない…！');
      return;
    }
    gd.talked = true;
    const tips = [
      ['ボスは甘いものに弱いらしい…', 0],
      ['ロッカーの中は意外と快適だぞ…', 0],
      ['麻酔弾ならポケットに…持ってけ！', 3],
      ['総帥のペンギン、実はカナヅチなんだ…', 0],
      ['実弾もあるぞ…これで許して…', 6],
    ];
    const [line, ammo] = pick(tips);
    this.guardSay(gd, line);
    if (ammo) {
      if (ammo === 3) g.ammo = Math.min(20, g.ammo + 3);
      else g.real.pistol = Math.min(ST_WEAPONS.pistol.max, g.real.pistol + ammo);
      this.popMark(g.pos.clone().setY(g.pos.y + 2 * g.u), ammo === 3 ? '💉+3' : '🔫+6', 'knock');
      sfx.pickup();
      this.renderHUD();
    }
  }

  // ----- hiding places -----
  enterHide(sp) {
    const g = this.g;
    const ctr = this.cellCenter(sp.c, sp.r);
    g.hide = { spot: sp, exitPos: g.pos.clone(), look: Math.atan2(g.pos.x - ctr.x, g.pos.z - ctr.z), seen: g.guards.some((gd) => gd.state !== 'sleep' && gd.state !== 'down' && this.visibility(gd) > 0) };
    sp.used = 'me';
    const vrm = this.ctx.vrm();
    if (vrm) vrm.scene.visible = false;
    g.crouch = false;
    g.wall = null;
    sfx.knock();
    $('st-peek').className = `peek-${sp.kind}`;
    $('st-peek').hidden = false;
    if (g.sayCd <= 0) this.say({ L: 'ロッカーの中…せまい…', D: '机の下でじっと…', T: '荷台にこっそり…' }[sp.kind], 1.4);
    // seen going in: they'll come and check
    if (g.hide.seen) for (const gd of g.guards) if (gd.state === 'sus' || gd.state === 'alert') gd.checkSpot = true;
  }

  exitHide() {
    const g = this.g;
    if (!g.hide) return;
    g.hide.spot.used = null;
    g.pos.copy(g.hide.exitPos);
    g.hide = null;
    const vrm = this.ctx.vrm();
    if (vrm && !g.disguise) vrm.scene.visible = true;
    $('st-peek').hidden = true;
    sfx.knock();
  }

  noise(pos, radius, knock = false) {
    for (const gd of this.g.guards) {
      if (gd.state === 'sleep' || gd.state === 'down' || gd.state === 'alert') continue;
      if (gd.obj.position.distanceTo(pos) < radius) this.suspect(gd, pos, knock ? 'knock' : 'noise');
    }
  }

  suspect(gd, pos, why) {
    if (gd.state === 'alert') return;
    const g = this.g;
    if (gd.state !== 'sus') {
      this.guardSay(gd, why === 'knock' ? '今の音は…？' : pick(GUARD_LINES.sus));
      sfx.huh();
    }
    gd.state = 'sus';
    gd.stateT = 6;
    gd.target = pos.clone();
    gd.pathPts = this.path(gd.obj.position, pos);
    g.lastSus = g.t;
  }

  nextWeapon() {
    const g = this.g;
    if (!g || g.over || g.clear) return;
    g.weapon = ST_ORDER[(ST_ORDER.indexOf(g.weapon) + 1) % ST_ORDER.length];
    sfx.reload(0.3);
    this.popMark(g.pos.clone().setY(g.pos.y + 2.1 * g.u), ST_WEAPONS[g.weapon].name, 'knock');
    S.props = g.weapon === 'smg' ? [['rightHand', 'gun'], ['leftHand', 'gun']] : [['rightHand', 'gun']];
    this.renderHUD();
  }

  // pick the best visible target in front of you
  aimTarget(range) {
    const g = this.g;
    if (g.reflex && g.reflex.gd.state !== 'down') return g.reflex.gd;
    const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    const eye = g.pos.clone().setY(g.pos.y + 1.2 * g.u);
    let best = null;
    let bestS = Infinity;
    for (const gd of [...g.guards, g.boss].filter(Boolean)) {
      if (gd.state === 'down' || gd.down) continue;
      if (gd.state === 'sleep' && g.weapon === 'tranq') continue;
      const to = gd.obj.position.clone().sub(g.pos);
      const d = Math.hypot(to.x, to.z);
      if (d > range * g.u) continue;
      const ang = Math.acos(clamp(fwd.dot(to.clone().setY(0).normalize()), -1, 1));
      if (ang > 1.0 || !this.sees(eye, gd.obj.position.clone().setY(gd.obj.position.y + 1.2 * g.u), false)) continue;
      const sc = ang * 4 + d / g.u + (gd.state === 'sleep' ? 20 : 0);
      if (sc < bestS) {
        bestS = sc;
        best = gd;
      }
    }
    return best;
  }

  shootReal() {
    const g = this.g;
    const w = ST_WEAPONS[g.weapon];
    if (g.real[g.weapon] <= 0) {
      sfx.empty();
      this.say('弾がない！', 1.2);
      return;
    }
    const best = this.aimTarget(13);
    if (best) g.yaw = Math.atan2(best.obj.position.x - g.pos.x, best.obj.position.z - g.pos.z);
    g.cool = w.burst > 1 ? 0.5 : 0.35;
    g.aimT = 1.0;
    const fire = (i) => {
      if (this.g !== g || g.over || g.real[g.weapon] <= 0) return;
      g.real[g.weapon]--;
      const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
      const from = g.pos.clone().setY(g.pos.y + 1.2 * g.u).addScaledVector(fwd, 0.4 * g.u);
      S.recoil = 1;
      S.flash = w.burst > 1 ? [i % 2 ? 'leftHand' : 'rightHand'] : ['rightHand'];
      S.flashT = 0.05;
      sfx.shot(w.snd);
      let to;
      if (best && !(best.state === 'down' || best.down)) {
        to = best.obj.position.clone().setY(best.obj.position.y + 1.2 * g.u).add(new THREE.Vector3(rand(-0.15, 0.15), rand(-0.1, 0.2), rand(-0.15, 0.15)).multiplyScalar(g.u));
        this.ctx.fx.spark(to, 1, 'hit');
        this.damageGuard(best, w.dmg);
      } else to = from.clone().addScaledVector(fwd, 10 * g.u);
      this.tracer(from, to, 0xffe08a);
      this.renderHUD();
    };
    for (let i = 0; i < w.burst; i++) setTimeout(() => fire(i), i * 90);
    // gunshots are loud (unless suppressed)
    this.noise(g.pos.clone(), (g.gear.has('silencer') ? 3 : 10) * g.u);
  }

  // ----- sniper scope (first person) -----
  enterScope() {
    const g = this.g;
    if (g.real.sniper <= 0) {
      sfx.empty();
      this.say('ライフルの弾がない！', 1.2);
      return;
    }
    g.scope = { yaw: g.yaw, pitch: -0.08, zoom: 1, cool: 0 };
    g.wall = null;
    const vrm = this.ctx.vrm();
    if (vrm) vrm.scene.visible = false;
    $('st-pad').hidden = true;
    $('st-scope').hidden = false;
    this.renderScope();
    sfx.reload(0.3);
  }

  exitScope() {
    const g = this.g;
    if (!g || !g.scope) return;
    g.yaw = g.scope.yaw;
    g.scope = null;
    const vrm = this.ctx.vrm();
    if (vrm && !g.disguise) vrm.scene.visible = true;
    $('st-scope').hidden = true;
    if (!g.over && !g.clear && !g.talk) $('st-pad').hidden = false;
    const cam = this.ctx.camera;
    cam.fov = 58;
    cam.updateProjectionMatrix();
    g.camPos = null;
    g.camLook = null;
  }

  renderScope() {
    const g = this.g;
    if (!g || !g.scope) return;
    $('st-sammo').textContent = `🎯 ${g.real.sniper}`;
    $('st-szoom').querySelector('span').textContent = g.scope.zoom === 1 ? '×4' : '×8';
  }

  scopeEye() {
    const g = this.g;
    return g.pos.clone().setY(g.pos.y + (g.crouch ? 0.85 : 1.5) * g.u);
  }

  scopeDir() {
    const sc = this.g.scope;
    const sway = this.g.t;
    const k = sc.zoom === 1 ? 0.004 : 0.0025;
    const yaw = sc.yaw + Math.sin(sway * 0.9) * k;
    const pitch = sc.pitch + Math.sin(sway * 1.3) * k;
    return new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  }

  fireSniper() {
    const g = this.g;
    if (!g || !g.scope || g.scope.cool > 0) return;
    if (g.real.sniper <= 0) {
      sfx.empty();
      return;
    }
    g.real.sniper--;
    g.scope.cool = 1.3;
    sfx.shot('shotgun');
    sfx.dart();
    const u = g.u;
    const eye = this.scopeEye();
    const dir = this.scopeDir();
    let hit = null;
    let head = false;
    let point = null;
    const step = 0.2 * u;
    for (let d = 0.6 * u; d < 45 * u; d += step) {
      const p = eye.clone().addScaledVector(dir, d);
      for (const gd of [...g.guards, g.boss].filter(Boolean)) {
        if (gd.state === 'down' || gd.down) continue;
        const base = gd.obj.position;
        const top = gd.top || 2.1 * u;
        const lying = gd.state === 'sleep';
        const dx = p.x - base.x;
        const dz = p.z - base.z;
        const hr = Math.hypot(dx, dz);
        const yy = p.y - base.y;
        if (lying ? hr < 0.6 * u && yy < 0.5 * u && yy > 0 : hr < 0.3 * u && yy > 0 && yy < top) {
          hit = gd;
          head = !lying && yy > top * 0.8;
          break;
        }
      }
      if (hit) {
        point = p;
        break;
      }
      if (this.blocksAt(p) || p.y < 0) {
        point = p;
        break;
      }
    }
    if (!point) point = eye.clone().addScaledVector(dir, 45 * u);
    this.tracer(eye.clone().addScaledVector(dir, 0.5 * u).add(new THREE.Vector3(0, -0.15 * u, 0)), point, 0xfff0b0);
    this.ctx.fx.spark(point, hit ? 2 : 1, hit ? 'hit' : 'guard');
    if (hit) {
      if (hit === g.boss) this.damageBoss(head ? 35 : 20);
      else {
        this.damageGuard(hit, ST_WEAPONS.sniper.dmg);
        if (head) {
          g.headshots++;
          this.popMark(point.clone().setY(point.y + 0.4 * u), 'HEADSHOT!', 'alert');
        }
      }
    }
    // the shot echoes: guards near the impact hear it, and a little around you
    this.noise(point.clone(), 5 * u);
    if (!g.gear.has('silencer')) this.noise(g.pos.clone(), 5 * u);
    $('st-scope').classList.remove('kick');
    void $('st-scope').offsetWidth;
    $('st-scope').classList.add('kick');
    this.renderScope();
    this.renderHUD();
  }

  damageGuard(gd, dmg) {
    const g = this.g;
    if (gd === g.boss) return this.damageBoss(dmg / 4);
    if (gd.state === 'down') return;
    gd.hp = (gd.hp === undefined ? 100 : gd.hp) - dmg;
    if (gd.type === 'heavy' && gd.hp > 0 && dmg < 999) this.popMark(gd.obj.position.clone().setY(gd.obj.position.y + (gd.top || 2.1 * g.u) + 0.3 * g.u), `装甲 ${Math.ceil(gd.hp)}`, 'alert');
    if (gd.partner) gd.partner.react('hit', 0.35);
    if (gd.hp <= 0) {
      if (!g.exec && gd.state !== 'alert') this.gainFocus(12, '');
      gd.state = 'down';
      gd.cone.visible = false;
      g.kills++;
      sfx.ko();
      this.ctx.fx.spark(gd.obj.position.clone().setY(gd.obj.position.y + 1.2 * g.u), 3, 'hit');
      if (gd.partner) {
        gd.motionId = null;
        this.guardMotion(gd, 'b_ko');
      }
      this.guardSay(gd, pick(['ぐはっ…', 'やられた…', 'む、無念…']));
    } else if (gd.state !== 'alert') {
      if (gd.state === 'sleep') {
        gd.state = 'sus';
        gd.obj.rotation.x = 0;
        gd.obj.position.y = this.floorAt(gd.obj.position.x, gd.obj.position.z);
        gd.cone.visible = true;
      }
      gd.aware = 1;
      this.spotted(gd);
    }
  }

  // ----- ⚡ caution & 📻 radio -----
  startCaution(why) {
    const g = this.g;
    if (g.phase === 'alert' || g.phase === 'evasion') return;
    if (g.phase !== 'caution') {
      g.cautions++;
      sfx.huh();
      this.say(pick(['警戒されちゃった…', '見回りが厳しくなった', 'ちょっと動きにくくなったね']), 1.6);
    }
    g.phase = 'caution';
    g.phaseT = Math.max(g.phaseT || 0, PHASE_CAUTION);
  }

  radioLine(text, sec = 3.2) {
    const el = $('st-radio');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._radioTo);
    this._radioTo = setTimeout(() => (el.hidden = true), sec * 1000);
  }

  // HQ calls one guard every so often; a guard who can't answer gets the base on edge
  updateRadio(dt) {
    const g = this.g;
    if (g.diff.radio === 'off' || g.over || g.clear || g.focusMode || g.exec) return;
    const R = g.radio;
    if (R) {
      R.t += dt;
      const gd = R.gd;
      const can = !gd.stashed && (gd.state === 'patrol' || gd.state === 'sus' || gd.state === 'alert');
      if (gd.state === 'held' && !R.forced && R.t > 1.2) {
        // held at gunpoint: make them say it's fine
        R.forced = true;
        this.guardSay(gd, 'こ、こちら異常なし…');
        this.radioLine(`📻 ${gd.no}番「こ…こちら異常なし…」（ホールドアップで言わせた）`);
        this.gainFocus(10, '偽装連絡');
        g.faked++;
        g.radio = null;
        return;
      }
      if (can && R.t > 1.4) {
        this.guardSay(gd, pick(['こちら異常なし', '異常なし、引き続き巡回する', '問題ない']));
        this.radioLine(`📻 ${gd.no}番「こちら異常なし」`, 2.2);
        g.radio = null;
        return;
      }
      if (!can && R.t > 2.5 && !R.warned) {
        R.warned = true;
        this.radioLine(`📻 HQ「${gd.no}番、応答せよ！ ${gd.no}番！」`, 3);
      }
      if (!can && R.t > 6) {
        g.radio = null;
        this.radioLine(`📻 HQ「${gd.no}番の応答なし。様子を見に行け！」`, 3.2);
        this.startCaution('radio');
        // the nearest active guard goes to check the last known spot
        const at = gd.stashed ? this.cellCenter(gd.stashed.c, gd.stashed.r) : gd.obj.position.clone();
        let best = null;
        let bd = Infinity;
        for (const o of g.guards) {
          if (o === gd || o.state !== 'patrol' || o.stashed) continue;
          const d = o.obj.position.distanceTo(at);
          if (d < bd) {
            bd = d;
            best = o;
          }
        }
        if (best) {
          this.suspect(best, at, 'radio');
          best.stateT = 14;
          if (!gd.stashed) best.wakeTarget = gd;
          this.guardSay(best, '了解、確認に向かう');
        }
      }
      return;
    }
    if (g.phase === 'alert' || g.phase === 'evasion' || g.cine || g.talk) return;
    g.radioT -= dt;
    if (g.gear.has('sonar') && g.radioT <= 5 && !g.radioNext) {
      // 📡 pick the target early and tell the player
      const pool = g.guards.filter((gd) => !gd.reinf && gd.state !== 'alert');
      const out = pool.filter((gd) => gd.state === 'sleep' || gd.state === 'down' || gd.state === 'held' || gd.stashed);
      g.radioNext = out.length && Math.random() < 0.6 ? pick(out) : pool.length ? pick(pool) : null;
      if (g.radioNext) this.radioLine(`📡 ソナー：5秒後に${g.radioNext.no}番へ定時連絡`, 2.6);
    }
    if (g.radioT > 0) return;
    g.radioT = rand(35, 50);
    const pool = g.guards.filter((gd) => !gd.reinf && gd.state !== 'alert');
    const nextPick = g.radioNext;
    g.radioNext = null;
    if (!pool.length) return;
    // prefer a guard who is out of action, so the system matters
    const out = pool.filter((gd) => gd.state === 'sleep' || gd.state === 'down' || gd.state === 'held' || gd.stashed);
    const gd = nextPick && pool.includes(nextPick) ? nextPick : out.length && Math.random() < 0.6 ? pick(out) : pick(pool);
    g.radioN++;
    g.radio = { gd, t: 0 };
    sfx.lock();
    this.radioLine(`📻 HQ「定時連絡。${gd.no}番、状況を報告せよ」`, 2.4);
    this.popMark(gd.obj.position.clone().setY(gd.obj.position.y + (gd.top || 2.1 * g.u) + 0.4 * g.u), '📻', 'focus');
  }

  // ----- 🕶️ focus (bullet time) -----
  timeScale() {
    const g = this.g;
    if (g.focusMode) return 0.04;
    if (g.exec) return 0.2;
    if (g.reflex) return 0.12;
    if (g.dodge) return 0.3;
    return 1;
  }

  gainFocus(n, why) {
    const g = this.g;
    const k = DIFF_K.focus[g.diff.focus] || 1;
    const before = g.focus;
    g.focus = Math.min(100, g.focus + n * k);
    if (why && g.focus > before) this.popMark(g.pos.clone().setY(g.pos.y + 2.2 * g.u), `${why} +FOCUS`, 'focus');
    if (before < FOCUS_MARK && g.focus >= FOCUS_MARK) this.say('フォーカスOK！ 🕶️で時間をゆっくりに', 1.8);
    this.renderHUD();
  }

  btLook(on) {
    document.body.classList.toggle('st-bullet', on);
    if (on) sfx.whoosh(2);
  }

  // a guard is about to raise the alarm
  trySpot(gd) {
    const g = this.g;
    if (g.reflex && g.reflex.gd === gd) return; // already in slow motion for this one
    if ((g.phase === 'normal' || g.phase === 'caution') && g.diff.autof === 'on' && !g.reflex && !g.exec && !g.focusMode && g.focus >= FOCUS_REFLEX && gd !== g.boss) {
      g.focus -= FOCUS_REFLEX;
      g.focusUsed++;
      g.reflex = { gd, t: 0, dur: 2.6 };
      this.exitScope();
      this.btLook(true);
      this.popMark(gd.obj.position.clone().setY(gd.obj.position.y + (gd.top || 2.1 * g.u) + 0.4 * g.u), '！？', 'alert');
      this.say('反撃チャンス！ 今のうちに撃て！', 1.8);
      $('st-reflex').hidden = false;
      this.renderHUD();
      return;
    }
    this.spotted(gd);
  }

  endReflex(ok) {
    const g = this.g;
    const R = g.reflex;
    if (!R) return;
    g.reflex = null;
    $('st-reflex').hidden = true;
    if (!g.focusMode && !g.exec && !g.dodge) this.btLook(false);
    if (ok) {
      this.say(pick(['セーフ…！', 'あぶなかった…', '気づかれる前に…！']), 1.5);
      this.gainFocus(8, '');
      for (const o of g.guards) if (o !== R.gd && o.state === 'patrol') o.aware = Math.min(o.aware, 0.5);
    } else if (R.gd.state !== 'sleep' && R.gd.state !== 'down' && R.gd.state !== 'alert') this.spotted(R.gd);
  }

  startDodge() {
    const g = this.g;
    g.focus -= FOCUS_DODGE;
    g.focusUsed++;
    g.dodgeCd = 2.2;
    g.dodge = { t: 0, dur: 1.3 };
    this.btLook(true);
    this.ctx.setMotion(quickMotion('bt_lean', 1.3));
    this.say(pick(['よけた！', 'おっと！', '見えてる！']), 1);
    this.renderHUD();
  }

  // mark up to 3 guards in slow motion, then take them all down in one acrobatic move
  startFocus() {
    const g = this.g;
    if (!g || g.over || g.clear || g.cine || g.talk || g.focusMode || g.exec || g.hide || g.climb || g.hold) return;
    if (g.focus < FOCUS_MARK) {
      this.say(`フォーカスが足りない（${FOCUS_MARK}必要）`, 1.4);
      return;
    }
    if (g.reflex) this.endReflex(true);
    this.exitScope();
    g.focus -= FOCUS_MARK;
    g.focusUsed++;
    g.focusMode = { t: 0, marks: [] };
    this.btLook(true);
    $('st-focus-ui').hidden = false;
    $('st-pad').classList.add('dim');
    this.renderFocusMarks();
    this.renderHUD();
  }

  focusCandidates() {
    const g = this.g;
    const eye = g.pos.clone().setY(g.pos.y + 1.2 * g.u);
    return g.guards.filter((gd) => {
      if (gd.state === 'sleep' || gd.state === 'down' || gd.stashed || gd.state === 'held') return false;
      if (gd.obj.position.distanceTo(g.pos) > 16 * g.u) return false;
      return this.sees(eye, gd.obj.position.clone().setY(gd.obj.position.y + 1.2 * g.u), false);
    });
  }

  renderFocusMarks() {
    const g = this.g;
    const F = g.focusMode;
    const box = $('st-focus-marks');
    if (!F) {
      box.innerHTML = '';
      return;
    }
    const cam = this.ctx.camera;
    const cands = this.focusCandidates();
    const W = window.innerWidth;
    const H = window.innerHeight;
    while (box.children.length < cands.length) {
      const b = document.createElement('button');
      b.className = 'st-fmark';
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const gd = b._gd;
        if (!gd || !this.g || !this.g.focusMode) return;
        const M = this.g.focusMode.marks;
        const i = M.indexOf(gd);
        if (i >= 0) M.splice(i, 1);
        else if (M.length < 3) {
          M.push(gd);
          sfx.lock();
        }
        if (M.length >= 3) this.execFocus();
      });
      box.append(b);
    }
    while (box.children.length > cands.length) box.lastChild.remove();
    cands.forEach((gd, i) => {
      const b = box.children[i];
      b._gd = gd;
      const v = gd.obj.position.clone().setY(gd.obj.position.y + 1.2 * g.u).project(cam);
      b.hidden = v.z > 1;
      b.style.left = `${((v.x + 1) / 2) * W}px`;
      b.style.top = `${((1 - v.y) / 2) * H}px`;
      const n = F.marks.indexOf(gd);
      b.classList.toggle('on', n >= 0);
      b.textContent = n >= 0 ? String(n + 1) : '';
    });
    $('st-fcount').textContent = `マーク ${F.marks.length}/3　残り ${Math.max(0, 7 - F.t).toFixed(1)}秒`;
    if (!cands.length) $('st-fcount').textContent = '見える敵がいない…（キャンセルで戻る）';
  }

  cancelFocus() {
    const g = this.g;
    if (!g || !g.focusMode) return;
    // nothing marked: give most of the focus back
    if (!g.focusMode.marks.length) {
      g.focus = Math.min(100, g.focus + FOCUS_MARK * 0.8);
      g.focusUsed = Math.max(0, g.focusUsed - 1);
    }
    this.endFocusMode();
    if (!g.reflex && !g.exec) this.btLook(false);
    this.renderHUD();
  }

  endFocusMode() {
    const g = this.g;
    g.focusMode = null;
    $('st-focus-ui').hidden = true;
    $('st-pad').classList.remove('dim');
    $('st-focus-marks').innerHTML = '';
  }

  execFocus() {
    const g = this.g;
    if (!g || !g.focusMode) return;
    const targets = g.focusMode.marks.filter((gd) => gd.state !== 'sleep' && gd.state !== 'down');
    if (!targets.length) return this.cancelFocus();
    this.endFocusMode();
    const id = targets.length === 1 ? 'bt_flip' : targets.length === 2 ? 'bt_dive' : 'bt_cork';
    const dur = 2.4;
    g.exec = { targets, t: 0, dur, shots: targets.map((_, i) => 0.55 + i * 0.5), fired: 0 };
    g.yaw = Math.atan2(targets[0].obj.position.x - g.pos.x, targets[0].obj.position.z - g.pos.z);
    for (const gd of targets) gd.aware = 0;
    this.ctx.setMotion(quickMotion(id, dur));
    this.say(pick(['いくよ…！', 'まとめて！', '見えてる！']), 1.2);
  }

  execShot(gd) {
    const g = this.g;
    const eye = g.pos.clone().setY(g.pos.y + 1.4 * g.u);
    const to = gd.obj.position.clone().setY(gd.obj.position.y + 1.4 * g.u);
    const tranq = g.weapon === 'tranq';
    this.tracer(eye, to, tranq ? 0xaaffcc : 0xffd080);
    S.flash = ['rightHand', 'leftHand'];
    S.flashT = 0.08;
    if (tranq) {
      sfx.dart();
      if (g.ammo > 0) g.ammo--;
      if (gd.T) gd.darts = Math.max(gd.darts, gd.T.darts - 1); // both guns: armor doesn't help
      this.sleepGuard(gd, true);
    } else {
      const w = ST_WEAPONS[g.weapon];
      if (w.snd) sfx.shot(w.snd);
      if (g.real[g.weapon] > 0) g.real[g.weapon]--;
      g.headshots++;
      this.damageGuard(gd, 999);
    }
    this.popMark(to.clone().setY(to.y + 0.6 * g.u), tranq ? 'Zzz' : 'HIT', tranq ? 'zzz' : 'alert');
    this.renderHUD();
  }

  updateFocus(dt, vrm) {
    const g = this.g;
    g.dodgeCd -= dt;
    if (g.reflex) {
      const R = g.reflex;
      R.t += dt;
      $('st-reflex').textContent = `🕶️ 反撃チャンス ${Math.max(0, R.dur - R.t).toFixed(1)}`;
      if (R.gd.state === 'sleep' || R.gd.state === 'down' || R.gd.state === 'held') this.endReflex(true);
      else if (R.t >= R.dur) this.endReflex(false);
    }
    if (g.focusMode) {
      g.focusMode.t += dt;
      this.renderFocusMarks();
      if (g.focusMode.t >= 7) {
        if (g.focusMode.marks.length) this.execFocus();
        else this.cancelFocus();
      }
    }
    if (g.exec) {
      const E = g.exec;
      E.t += dt;
      const nx = E.targets[E.fired];
      if (nx) g.yaw += wrapAng(Math.atan2(nx.obj.position.x - g.pos.x, nx.obj.position.z - g.pos.z) - g.yaw) * Math.min(1, dt * 6);
      while (E.fired < E.targets.length && E.t >= E.shots[E.fired]) this.execShot(E.targets[E.fired++]);
      if (E.t >= E.dur) {
        g.exec = null;
        this.ctx.setMotion(SNEAK_MOTION);
        if (!g.reflex && !g.dodge) this.btLook(false);
        this.say(pick(['クリア。', 'ふぅ…', '一瞬だったね']), 1.4);
      }
    }
    if (g.dodge) {
      g.dodge.t += dt;
      if (g.dodge.t >= g.dodge.dur) {
        g.dodge = null;
        this.ctx.setMotion(SNEAK_MOTION);
        if (!g.reflex && !g.exec && !g.focusMode) this.btLook(false);
      }
    }
    // slow regen while nobody is hunting you (faster when crouched or hidden)
    if (g.phase !== 'alert' && !g.focusMode && !g.exec && !g.reflex && !g.over && !g.clear && g.focus < 100) {
      const before = g.focus;
      g.focus = Math.min(100, g.focus + dt * FOCUS_REGEN * (g.crouch || g.hide ? 1.6 : 1) * (g.gear.has('focusup') ? 1.5 : 1) * (DIFF_K.focus[g.diff.focus] || 1));
      if (before < FOCUS_MARK && g.focus >= FOCUS_MARK) this.say('フォーカスOK！ 🕶️で時間をゆっくりに', 1.8);
      if (Math.floor(before) !== Math.floor(g.focus)) this.renderHUD();
    }
    this.updateRadio(dt);
    // reinforcements arrive a few seconds into an alert
    if (g.reinfT > 0) {
      g.reinfT -= dt;
      if (g.reinfT <= 0 && g.phase === 'alert') this.spawnReinforcements();
    }
  }

  freeCells(ok) {
    const g = this.g;
    const out = [];
    g.map.grid.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if ((ch === '.' || ch === 'c') && !this.solid(c, r) && this.level(c, r) === 0 && ok(c, r)) out.push([c, r]);
      })
    );
    return out;
  }

  spawnReinforcements() {
    const g = this.g;
    const pc = this.cellAt(g.pos.x, g.pos.z);
    const spots = this.freeCells((c, r) => Math.hypot(c - pc[0], r - pc[1]) > 9);
    let n = 0;
    for (let k = 0; k < 2 && spots.length && g.reinfN < 4; k++) {
      const [c, r] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
      const gd = this.addGuard([this.cellCenter(c, r)]);
      gd.reinf = true;
      gd.sentry = false;
      gd.state = 'alert';
      gd.shootT = 1.5;
      gd.repath = 0;
      g.reinfN++;
      n++;
    }
    if (n) {
      this.say('増援が来た！', 1.6);
      sfx.spotted();
    }
  }

  dismissReinforcements() {
    const g = this.g;
    g.guards = g.guards.filter((gd) => {
      if (!gd.reinf || gd.state === 'sleep' || gd.state === 'down' || gd.stashed) return true;
      g.root.remove(gd.obj);
      g.root.remove(gd.cone);
      if (g.drag === gd) g.drag = null;
      g.reinfN--;
      return false;
    });
  }

  shoot() {
    const g = this.g;
    if (!g || g.over || g.clear || g.cool > 0 || g.hide || g.climb || g.hold || g.cine) return;
    if (g.drag) g.drag = null;
    if (g.disguise) this.toggleDisguise(false);
    if (g.weapon === 'sniper') return this.enterScope();
    if (g.weapon !== 'tranq') return this.shootReal();
    if (g.ammo <= 0) {
      sfx.empty();
      this.say('麻酔弾がない！', 1.2);
      return;
    }
    // aim at the best visible guard in front, else straight ahead
    const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    let best = null;
    let bestS = Infinity;
    const eye = g.pos.clone().setY(g.pos.y + 1.2 * g.u);
    for (const gd of g.reflex && g.reflex.gd.state !== 'sleep' ? [g.reflex.gd] : [...g.guards, g.boss].filter(Boolean)) {
      if (gd.state === 'sleep' || gd.down) continue;
      const to = gd.obj.position.clone().sub(g.pos);
      const d = Math.hypot(to.x, to.z);
      if (d > (g.reflex ? 16 : 10) * g.u) continue;
      if (g.reflex) {
        best = gd;
        break;
      }
      const ang = Math.acos(clamp(fwd.dot(to.clone().setY(0).normalize()), -1, 1));
      if (ang > 1.0 || !this.sees(eye, gd.obj.position.clone().setY(gd.obj.position.y + 1.2 * g.u), false)) continue;
      const sc = ang * 4 + d / g.u;
      if (sc < bestS) {
        bestS = sc;
        best = gd;
      }
    }
    g.ammo--;
    g.cool = 0.45;
    g.aimT = 0.8;
    S.recoil = 1;
    S.flash = ['rightHand'];
    S.flashT = 0.06;
    sfx.dart();
    const from = eye.clone().addScaledVector(fwd, 0.4 * g.u);
    let to;
    if (best) {
      g.yaw = Math.atan2(best.obj.position.x - g.pos.x, best.obj.position.z - g.pos.z);
      to = best.obj.position.clone().setY(best.obj.position.y + 1.3 * g.u);
      setTimeout(() => {
        if (this.g !== g) return;
        if (best === g.boss) this.damageBoss(10);
        else this.sleepGuard(best, true);
      }, 250);
    } else to = from.clone().addScaledVector(fwd, 8 * g.u);
    this.tracer(from, to);
    this.renderHUD();
  }

  sleepGuard(gd, dart) {
    const g = this.g;
    if (gd.state === 'sleep') return;
    if (dart && gd.T && gd.darts + 1 < gd.T.darts) {
      // armored: one dart is not enough
      gd.darts++;
      this.popMark(gd.obj.position.clone().setY(gd.obj.position.y + (gd.top || 2.1 * g.u) + 0.3 * g.u), `あと${gd.T.darts - gd.darts}発`, 'focus');
      this.guardSay(gd, pick(['…なんだ、チクッと？', 'ん…眠い…？', '効かんな…']));
      if (gd.state === 'patrol') this.suspect(gd, g.pos, 'noise');
      return;
    }
    const wasAlert = gd.state === 'alert';
    if (!g.exec) this.gainFocus(wasAlert ? 6 : dart ? 20 : 30, wasAlert ? '' : dart ? 'ステルス' : 'サイレント');
    if (gd.type === 'heavy') g.sleptHeavy++;
    gd.state = 'sleep';
    gd.sleepT = rand(35, 45);
    gd.stateT = 0;
    g.slept++;
    sfx.zzz();
    if (g.sayCd <= 0) this.say(pick(LINES.sleep), 1.4);
    if (dart && !wasAlert) {
      // a sleeping body may be noticed later; for now nothing else happens
    }
  }

  tracer(from, to, color = 0xaaffcc) {
    const g = this.g;
    const len = from.distanceTo(to);
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01 * g.u, 0.01 * g.u, 1, 5, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    m.scale.y = len;
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    g.root.add(m);
    setTimeout(() => {
      g.root.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }, 90);
  }

  guardSay(gd, text) {
    gd.sayText = text;
    gd.sayT = 1.8;
  }

  popMark(pos, text, cls) {
    const g = this.g;
    g.marks.push({ pos, text, cls, t: 1.2 });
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
        if (T.chars >= T.text.length) S.talking = false;
      }
      S.move = 0;
      vrm.scene.position.copy(g.pos);
      vrm.scene.rotation.y = c.baseRotY() + g.yaw;
      for (const gd of g.guards) if (gd.partner) gd.partner.update(dt, {});
      if (g.boss && g.boss.partner) g.boss.partner.update(dt, {});
      this.updateCamera(dt);
      return;
    }
    if (g.cine) {
      const C = g.cine;
      C.t += dt;
      S.move = 0;
      vrm.scene.position.copy(g.pos);
      for (const gd of g.guards) if (gd.partner) gd.partner.update(dt * 0.4, {});
      if (g.boss && g.boss.partner) g.boss.partner.update(dt, {});
      this.updateCamera(dt);
      this.updateMarks();
      if (C.t >= C.dur) {
        g.cine = null;
        C.done && C.done();
      }
      return;
    }
    g.t += dt;
    g.sayCd -= dt;
    g.cool -= dt;
    this.cam.override -= dt;
    if (g.scope) {
      g.scope.cool -= dt;
      this.input.mx = this.input.my = 0;
      g.yaw = g.scope.yaw;
    }
    const wdt = dt * this.timeScale();
    this.updateFocus(dt, vrm);
    if (g.exec || g.dodge) {
      vrm.scene.position.copy(g.pos);
      vrm.scene.rotation.y = c.baseRotY() + g.yaw;
      S.move = 0;
    } else this.updatePlayer(g.focusMode ? 0 : g.reflex ? dt * 0.75 : dt, vrm);
    this.updateGuards(wdt);
    this.updateBullets(wdt);
    this.updatePhase(wdt);
    this.updateCamera(dt);
    this.updateMarks();
    this.drawRadar();
    c.fx.update(dt);
    S.flashT -= dt;
    S.recoil = Math.max(0, S.recoil - dt * 6);
    if (S.cheer > 0) S.cheer = Math.max(0, S.cheer - dt / 1.6);
    if (g.hurtT > 0) {
      g.hurtT -= dt;
      $('st-hurt').style.opacity = String(clamp01(g.hurtT / 0.4) * 0.8);
    }
    if (g.exitPad) {
      const open = !g.map.boss || g.bossDown;
      g.exitPad.material.color.setHex(open ? 0x3ddc84 : 0xdc3d3d);
      g.exitPad.material.emissive.setHex(open ? 0x1a8a44 : 0x8a1a1a);
      g.exitPad.material.emissiveIntensity = 1 + Math.sin(g.t * 4) * 0.5;
    }
    this.updateBoss(wdt);
    this.updatePickups(dt);
    this.updateIntel(dt);
    if (g.over) {
      g.overT += dt;
      S.dead = g.overT;
      if (g.overT > 2.2 && $('st-result').hidden) this.showResult(false);
    }
  }

  updatePlayer(dt, vrm) {
    const g = this.g;
    const u = g.u;
    // the elevator moves on its own once started
    if (g.elev) {
      const e = g.elev;
      if (Math.abs(e.h - e.target) > 1e-3) {
        const step = (g.H / 2.4) * dt;
        e.h = e.h < e.target ? Math.min(e.target, e.h + step) : Math.max(e.target, e.h - step);
      }
      e.obj.position.y = e.h;
      e.lamp.material.emissive.setHex(Math.abs(e.h - e.target) > 1e-3 ? 0xffb020 : 0x40ff90);
    }
    if (g.climb) return this.updateClimb(dt, vrm);
    if (g.hide) {
      S.move = 0;
      vrm.scene.position.copy(g.pos);
      const a = this.contextAction();
      this.setActionButton(a);
      return;
    }
    // screen up = away from the camera (the camera can be swung round with a swipe)
    let mv = new THREE.Vector3(this.input.mx, 0, -this.input.my).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cam.yaw);
    const amt = Math.min(1, mv.length());
    if (g.over || g.clear || g.chopT >= 0) mv.set(0, 0, 0);
    const run = amt > 0.85 && !g.crouch && !g.disguise && !g.hold && !g.drag;
    const slow = g.hold ? 1.0 : g.drag ? 1.1 : g.disguise ? 0.9 : g.crouch ? 1.4 : run ? (g.gear.has('shoes') ? 4 : 3.6) : 2.2;
    const speed = slow * u * (g.over || g.clear ? 0 : amt);
    // wall press: pushing into a wall for a moment sticks your back to it
    const [pc, pr] = this.cellAt(g.pos.x, g.pos.z);
    if (amt > 0.3 && !g.over && !g.clear) {
      const dir = mv.clone().normalize();
      const ac = Math.abs(dir.x) > Math.abs(dir.z) ? [Math.sign(dir.x), 0] : [0, Math.sign(dir.z)];
      const ctr = this.cellCenter(pc + ac[0], pr + ac[1]);
      const near = this.tile(pc + ac[0], pr + ac[1]) === '#' && Math.max(Math.abs(ctr.x - g.pos.x), Math.abs(ctr.z - g.pos.z)) - g.cs / 2 < 0.4 * u;
      if (near && Math.abs(dir.x * ac[0] + dir.z * ac[1]) > 0.85) {
        g.wallT += dt;
        if (g.wallT > 0.35 && !g.wall) g.wall = { n: new THREE.Vector3(-ac[0], 0, -ac[1]) };
      } else g.wallT = 0;
      // slide along the wall, leave it by pulling away
      if (g.wall && mv.clone().normalize().dot(g.wall.n) > 0.6) g.wall = null;
    } else g.wallT = 0;
    if (g.wall) {
      const n = g.wall.n;
      const along = mv.clone().sub(n.clone().multiplyScalar(mv.dot(n)));
      mv = along;
      g.wallLook = along.length() > 0.1 ? Math.sign(new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0)).dot(along)) : g.wallLook || 0;
    }
    if (mv.lengthSq() > 1e-4) {
      const m = mv.clone().normalize();
      g.pos.addScaledVector(m, speed * dt);
      if (!g.wall) g.yaw += wrapAng(Math.atan2(m.x, m.z) - g.yaw) * (1 - Math.exp(-dt * 14));
    }
    if (g.wall) g.yaw = Math.atan2(g.wall.n.x, g.wall.n.z);
    this.collide(g.pos, 0.3 * u);
    const fy = this.floorAt(g.pos.x, g.pos.z);
    if (g.pos.y > fy + 0.05 * u) {
      g.vy = (g.vy || 0) - 14 * u * dt; // falling off a ledge
      g.pos.y = Math.max(fy, g.pos.y + g.vy * dt);
      if (g.pos.y === fy) {
        g.vy = 0;
        sfx.land();
      }
    } else {
      g.pos.y = fy;
      g.vy = 0;
    }
    // running is noisy
    g.noiseT -= dt;
    if (run && amt > 0.1 && g.noiseT <= 0 && !g.gear.has('shoes')) {
      g.noiseT = 0.6;
      this.noise(g.pos.clone(), 3.2 * u);
    }
    // chop
    if (g.chopT >= 0) {
      g.chopT += dt / 0.7;
      S.chop = g.chopT;
      if (g.chopT >= 0.6 && g.chopTarget) {
        const gd = g.chopTarget;
        g.chopTarget = null;
        if (gd === g.boss) {
          if (gd.obj.position.distanceTo(g.pos) < 2 * u) {
            sfx.hit(2);
            this.ctx.fx.spark(gd.obj.position.clone().setY(gd.obj.position.y + 1.4 * u), 2, 'hit');
            this.damageBoss(30);
          }
        } else if (gd.state !== 'alert' && gd.obj.position.distanceTo(g.pos) < 1.8 * u) {
          sfx.hit(1);
          this.ctx.fx.spark(gd.obj.position.clone().setY(gd.obj.position.y + 1.6 * u), 1, 'hit');
          this.sleepGuard(gd, false);
        }
      }
      if (g.chopT >= 1) {
        g.chopT = -1;
        S.chop = -1;
      }
    }
    g.aimT -= dt;
    S.aim = clamp01(S.aim + (g.aimT > 0 ? dt * 8 : -dt * 4));
    S.move = g.wall ? Math.min(0.6, mv.length()) : speed > 0 ? amt : 0;
    S.run = run;
    S.phase += dt * (run ? 11 : 8) * S.move;
    S.crouch += ((g.crouch ? 1 : 0) - S.crouch) * (1 - Math.exp(-dt * 10));
    S.wall += ((g.wall ? 1 : 0) - S.wall) * (1 - Math.exp(-dt * 10));
    S.wallLook = g.wallLook || 0;
    vrm.scene.position.copy(g.pos);
    vrm.scene.rotation.y = this.ctx.baseRotY() + g.yaw;
    if (g.disguise) {
      g.plant.position.copy(g.pos);
      g.plant.rotation.y = g.yaw;
      g.plant.position.y = g.pos.y + (S.move > 0.05 ? Math.abs(Math.sin(g.t * 9)) * 0.06 * u : 0);
    }
    // holding a guard in front of you / dragging a body behind you
    if (g.hold) {
      const gd = g.hold.gd;
      g.hold.t += dt;
      const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
      gd.obj.position.copy(g.pos).addScaledVector(fwd, 0.5 * u);
      gd.yaw = g.yaw;
      gd.obj.rotation.y = (gd.rotBase || 0) + gd.yaw;
      gd.cone.visible = false;
      if (g.hold.t > 7) {
        this.guardSay(gd, 'えいっ！ 離せ！');
        this.releaseHold(true);
      } else if (g.hold.t > 5 && Math.random() < dt * 2) this.popMark(gd.obj.position.clone().setY(gd.obj.position.y + 1.9 * u), 'ジタバタ', 'knock');
    }
    if (g.drag) {
      const gd = g.drag;
      if (gd.state !== 'sleep' && gd.state !== 'down') g.drag = null;
      else {
        const back = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw)).multiplyScalar(-0.95 * u);
        const want = g.pos.clone().add(back);
        gd.obj.position.lerp(want, 1 - Math.exp(-dt * 8));
        gd.obj.position.y = this.floorAt(gd.obj.position.x, gd.obj.position.z) + (gd.partner ? 0 : 0.15 * u);
      }
    }
    S.hold = g.hold ? 1 : Math.max(0, S.hold - dt * 4);
    S.drag = g.drag ? 1 : 0;
    // the context button label
    const a = !g.over && !g.clear ? this.contextAction() : null;
    this.setActionButton(a);
    // radio calls in story mode
    if (g.story && !g.over && !g.clear) {
      const ch = STEALTH_CHAPTERS[g.story.ch];
      ch.radio.forEach((rd, i) => {
        if (g.story.radio.has(i)) return;
        const ctr = this.cellCenter(rd.at[0], rd.at[1]);
        if (Math.hypot(ctr.x - g.pos.x, ctr.z - g.pos.z) < 1.6 * g.cs && (g.phase === 'normal' || g.phase === 'caution')) {
          g.story.radio.add(i);
          sfx.lock();
          this.dialog(rd.lines);
        }
      });
    }
    // the boss room
    const bm = g.map.boss;
    if (bm && !g.bossStarted && !g.over) {
      const [c, r] = this.cellAt(g.pos.x, g.pos.z);
      if (c >= bm.room[0] && c <= bm.room[2] && r >= bm.room[1] && r <= bm.room[3]) this.startBoss();
    }
    // reached the exit?
    const exitOpen = !bm || g.bossDown;
    if (g.exit && exitOpen && !g.clear && !g.over && Math.hypot(g.pos.x - g.exit.x, g.pos.z - g.exit.z) < 0.8 * u) this.missionClear();
  }

  // how visible is the player to this guard right now (0 = not at all)
  visibility(gd) {
    const g = this.g;
    const u = g.u;
    if (g.hide || gd.state === 'held') return 0;
    const to = g.pos.clone().sub(gd.obj.position);
    const d = Math.hypot(to.x, to.z);
    const high = gd.obj.position.y > g.H * 0.8;
    const vk = DIFF_K.vision[g.diff.vision] || 1;
    const range = (gd.state === 'alert' ? 10 : gd.state === 'sus' ? 8 : 7) * u * (g.crouch ? 0.65 : 1) * (high ? 1.8 : 1) * vk * (gd.T ? gd.T.vision : 1) * (g.phase === 'caution' ? 1.15 : 1) * BOOST.sight;
    if (d > range) return 0;
    const ang = Math.abs(wrapAng(Math.atan2(to.x, to.z) - gd.yaw));
    const fov = (gd.state === 'alert' ? 1.2 : 0.73) * Math.min(1.15, Math.max(0.85, vk));
    if (ang > fov) return 0;
    const eye = gd.obj.position.clone().setY(gd.obj.position.y + 1.65 * u);
    const target = g.pos.clone().setY(g.pos.y + (g.crouch ? 0.6 : 1.3) * u);
    if (!this.sees(eye, target, g.crouch)) return 0;
    if (g.disguise) {
      // a plant that stands still is just a plant
      if (S.move < 0.05 || d > 4 * u) return 0;
      if (gd.state === 'patrol' && gd.sayT <= 0) this.guardSay(gd, pick(GUARD_LINES.plant));
      return 0.25;
    }
    let v = 1 - d / range;
    v = 0.35 + v * 0.9;
    if (g.crouch) v *= 0.6;
    if (S.move > 0.1 && !g.crouch) v *= 1.3;
    return v;
  }

  updateGuards(dt) {
    const g = this.g;
    const u = g.u;
    for (const gd of g.guards) {
      gd.sayT -= dt;
      gd.stateT -= dt;
      const p = gd.obj.position;
      let moveTo = null;
      let speed = 1.3 * u;
      if (gd.stashed) {
        // asleep in a locker; when it wakes up it climbs out
        if (gd.state === 'sleep') gd.sleepT -= dt;
        if (gd.state === 'sleep' && gd.sleepT <= 0) {
          const sp = gd.stashed;
          gd.stashed = null;
          sp.used = null;
          gd.obj.visible = true;
          let out = this.cellCenter(sp.c, sp.r);
          for (const [dc, dr] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (!this.solid(sp.c + dc, sp.r + dr)) {
            out = this.cellCenter(sp.c + dc, sp.r + dr);
            break;
          }
          gd.obj.position.copy(out);
          if (!gd.partner) gd.obj.rotation.x = 0;
          gd.state = 'sus';
          gd.stateT = 5;
          gd.target = out.clone();
          gd.pathPts = [];
          gd.cone.visible = true;
          this.guardSay(gd, 'せまっ！ ここどこ！？');
        }
        continue;
      }
      if (gd.partner) gd.partner.update(dt, { lookTarget: gd.state === 'patrol' || gd.state === 'sleep' || gd.state === 'held' ? null : this.ctx.vrm().humanoid.getNormalizedBoneNode('head') });
      if (gd.state === 'held') {
        this.guardMotion(gd, 'banzai');
        if (gd.legs) gd.legs[0].rotation.x = gd.legs[1].rotation.x = Math.sin(g.t * 20) * 0.2;
        continue;
      }
      // looking inside hiding places
      if (g.hide && (gd.state === 'sus' || gd.state === 'alert')) {
        const d = Math.hypot(gd.obj.position.x - g.hide.exitPos.x, gd.obj.position.z - g.hide.exitPos.z);
        if (d < 1.4 * u) {
          if (gd.checkSpot || g.hide.seen || (!gd.rolled && Math.random() < 0.35)) {
            this.guardSay(gd, pick(['みーつけた！', 'そこだな！', 'ここに隠れてたか！']));
            this.exitHide();
            gd.aware = 1;
            gd.checkSpot = false;
            this.spotted(gd);
          }
          gd.rolled = true;
        } else if (d > 3 * u) gd.rolled = false;
        if (gd.checkSpot && gd.state === 'sus') {
          gd.target = g.hide.exitPos.clone();
          if (!gd.pathPts.length) gd.pathPts = this.path(gd.obj.position, gd.target);
        }
      }
      if (gd.state === 'down') {
        if (!gd.partner) {
          gd.obj.rotation.x = THREE.MathUtils.lerp(gd.obj.rotation.x, Math.PI / 2, 1 - Math.exp(-dt * 6));
          gd.obj.position.y = this.floorAt(gd.obj.position.x, gd.obj.position.z) + 0.15 * u;
        }
        gd.cone.visible = false;
        continue;
      }
      if (gd.state === 'sleep') {
        gd.sleepT -= dt;
        if (gd.partner) this.guardMotion(gd, 'sidelie');
        else {
          gd.obj.rotation.x = THREE.MathUtils.lerp(gd.obj.rotation.x, -Math.PI / 2, 1 - Math.exp(-dt * 6));
          gd.obj.position.y = this.floorAt(gd.obj.position.x, gd.obj.position.z) + 0.15 * u;
        }
        gd.cone.visible = false;
        if (Math.random() < dt * 0.8) this.popMark(p.clone().setY(p.y + 0.8 * u), 'Zzz', 'zzz');
        if (gd.sleepT <= 0) {
          gd.state = 'sus';
          gd.stateT = 5;
          gd.target = p.clone();
          gd.pathPts = [];
          if (!gd.partner) gd.obj.rotation.x = 0;
          gd.obj.position.y = this.floorAt(gd.obj.position.x, gd.obj.position.z);
          gd.cone.visible = true;
          this.guardSay(gd, pick(GUARD_LINES.wake));
        }
        continue;
      }
      // seeing the player
      const vis = g.over || g.clear ? 0 : this.visibility(gd);
      if (vis > 0) {
        gd.aware = Math.min(1.2, gd.aware + vis * dt * (gd.state === 'sus' ? 2.2 : 1.5));
        if (gd.aware > 0.3 && gd.state === 'patrol') this.suspect(gd, g.pos, 'sight');
        if (gd.state === 'sus') {
          gd.target = g.pos.clone();
          gd.stateT = 6;
        }
        if (gd.aware >= 1 && gd.state !== 'alert') this.trySpot(gd);
        if (gd.state === 'alert') {
          g.lastSeen = g.pos.clone();
          g.phase = 'alert';
          g.phaseT = 20;
        }
      } else gd.aware = Math.max(0, gd.aware - dt * 0.25);

      if (gd.state === 'patrol' || gd.state === 'sus') {
        for (const o of g.guards) {
          if (o === gd || (o.state !== 'sleep' && o.state !== 'down') || o.stashed || (g.drag === o && o.obj.position.distanceTo(g.pos) < 1.5 * u && false)) continue;
          if (o.bodyCd > g.t) continue;
          const d = o.obj.position.distanceTo(p);
          if (o.state === 'down') {
            if (o.found) continue;
            if (gd.state === 'sus' && gd.wakeTarget === o && d < 1.6 * u) {
              o.found = true;
              gd.wakeTarget = null;
              this.guardSay(gd, '仲間がやられてる！ 警戒しろ！');
              g.found++;
              this.radioLine(`📻 ${gd.no}番「${o.no}番が倒れている！ 侵入者だ、全員捜索しろ！」`);
              if (g.phase === 'normal' || g.phase === 'caution') {
                g.phase = 'evasion';
                g.phaseT = 20;
                music.play('battle');
                // everyone searches around the body
                for (const q of g.guards) {
                  if (q === gd || q.state !== 'patrol' || q.stashed) continue;
                  if (q.obj.position.distanceTo(o.obj.position) < 18 * u) this.suspect(q, o.obj.position, 'body');
                }
              }
              continue;
            }
          }
          if (gd.state === 'sus' && gd.wakeTarget === o && d < 1.3 * u) {
            o.sleepT = 0;
            o.bodyCd = g.t + 30;
            gd.wakeTarget = null;
            g.found++;
            this.guardSay(gd, 'おい、起きろ！');
            this.radioLine(`📻 ${gd.no}番「${o.no}番が眠らされていた。誰か潜り込んでるぞ」`);
            this.startCaution('body');
          } else if ((gd.state === 'patrol' || (gd.state === 'sus' && !gd.wakeTarget)) && d < (g.phase === 'caution' ? 8 : 6) * u) {
            const to = o.obj.position.clone().sub(p);
            if (Math.abs(wrapAng(Math.atan2(to.x, to.z) - gd.yaw)) < 0.73 && this.sees(p.clone().setY(p.y + 1.6 * u), o.obj.position.clone().setY(o.obj.position.y + 0.3 * u), false)) {
              this.suspect(gd, o.obj.position, 'body');
              gd.wakeTarget = o;
              this.guardSay(gd, pick(GUARD_LINES.body));
            }
          }
        }
      }
      if (gd.state === 'patrol') {
        if (gd.sentry) {
          gd.look += dt;
          gd.yaw = gd.baseYaw + Math.sin(gd.look * 0.6) * 0.9;
          if (p.distanceTo(gd.points[0]) > 0.3 * u) moveTo = gd.points[0];
        } else if (gd.wait > 0) {
          gd.wait -= dt;
          gd.yaw += Math.sin(g.t * 1.5 + gd.phase) * dt * 0.8;
        } else {
          // walk the grid path to the next waypoint
          if (!gd.pathPts.length) gd.pathPts = this.path(p, gd.points[gd.wp]);
          if (gd.pathPts.length) {
            moveTo = gd.pathPts[0];
            if (p.distanceTo(moveTo) < 0.15 * u) gd.pathPts.shift();
          }
          if (!gd.pathPts.length && p.distanceTo(gd.points[gd.wp]) < 0.5 * u) {
            gd.wp = (gd.wp + 1) % gd.points.length;
            gd.wait = rand(1, 2.5);
            moveTo = null;
          }
        }
      } else if (gd.state === 'sus') {
        speed = 1.6 * u;
        if (gd.pathPts.length) {
          moveTo = gd.pathPts[0];
          if (p.distanceTo(moveTo) < 0.2 * u) gd.pathPts.shift();
        } else if (gd.target && p.distanceTo(gd.target) > 0.6 * u && this.sees(p.clone().setY(p.y + 1 * u), gd.target.clone().setY(gd.target.y + 1 * u), false)) {
          moveTo = gd.target;
        } else {
          gd.yaw += dt * 1.6; // look around
        }
        if (gd.stateT <= 0) this.backToPatrol(gd);
      } else if (gd.state === 'alert') {
        speed = 3.0 * u;
        const seeNow = vis > 0;
        const tgt = seeNow ? g.pos : g.lastSeen || g.pos;
        const d = p.distanceTo(tgt);
        gd.repath -= dt;
        if (gd.repath <= 0) {
          gd.repath = 0.5;
          gd.pathPts = this.path(p, tgt);
        }
        if (seeNow && d < 6 * u) {
          // stop and shoot
          gd.yaw = Math.atan2(g.pos.x - p.x, g.pos.z - p.z);
          gd.shootT -= dt;
          if (gd.shootT <= 0) {
            gd.shootT = rand(0.7, 1.2);
            this.guardShoot(gd);
          }
          if (d > 3 * u && gd.pathPts.length) moveTo = gd.pathPts[0];
        } else if (gd.pathPts.length) {
          moveTo = gd.pathPts[0];
          if (p.distanceTo(moveTo) < 0.2 * u) gd.pathPts.shift();
        } else gd.yaw += dt * 2;
        if (g.phase !== 'alert') {
          // the alert ended for everyone: search the area a little more
          gd.state = 'sus';
          gd.stateT = 6;
          gd.target = g.lastSeen ? g.lastSeen.clone() : p.clone();
          gd.pathPts = this.path(p, gd.target);
        }
      }
      if (gd.T) speed *= gd.T.speed;
      if (g.phase === 'caution' && gd.state === 'patrol') speed *= 1.25;
      // a suspicious scout radios it in
      if (gd.type === 'scout' && gd.state === 'sus' && g.phase === 'normal') {
        gd.scoutT = (gd.scoutT || 0) + dt;
        if (gd.scoutT > 2.2) {
          gd.scoutT = 0;
          this.radioLine(`📻 ${gd.no}番（偵察）「不審な気配あり。警戒を強めろ」`);
          this.startCaution('scout');
        }
      } else if (gd.type === 'scout') gd.scoutT = 0;
      if (moveTo) {
        const dir = moveTo.clone().sub(p).setY(0);
        const len = dir.length();
        if (len > 1e-3) {
          dir.divideScalar(len);
          p.addScaledVector(dir, Math.min(len, speed * dt));
          gd.yaw += wrapAng(Math.atan2(dir.x, dir.z) - gd.yaw) * (1 - Math.exp(-dt * 8));
        }
        gd.walk = (gd.walk || 0) + dt * speed * 4.5;
        if (gd.legs) {
          const sw = Math.sin(gd.walk) * 0.55;
          gd.legs[0].rotation.x = sw;
          gd.legs[1].rotation.x = -sw;
        }
        this.guardMotion(gd, gd.state === 'alert' ? 'run' : 'walk');
      } else {
        if (gd.legs) {
          gd.legs[0].rotation.x *= 0.85;
          gd.legs[1].rotation.x *= 0.85;
        }
        this.guardMotion(gd, gd.state === 'alert' ? 'gun' : gd.state === 'sus' ? 'look' : 'idle');
      }
      this.collide(p, 0.3 * u);
      p.y = this.floorAt(p.x, p.z);
      gd.obj.rotation.y = (gd.rotBase || 0) + gd.yaw;
      gd.cone.position.set(p.x, p.y + 0.03, p.z);
      gd.cone.rotation.z = gd.yaw;
      const col = gd.state === 'alert' ? 0xff3030 : gd.state === 'sus' ? 0xffa030 : 0xffe060;
      gd.cone.material.color.setHex(col);
      gd.cone.material.opacity = gd.state === 'alert' ? 0.3 : 0.22;
      if (gd.visor) {
        gd.visor.material.color.setHex(gd.state === 'alert' ? 0xff3030 : 0x40e0ff);
        gd.visor.material.emissive.setHex(gd.state === 'alert' ? 0xff3030 : 0x40e0ff);
      }
    }
  }

  guardMotion(gd, id) {
    if (!gd.partner || gd.motionId === id) return;
    gd.motionId = id;
    gd.partner.setMotion(this.ctx.motion(id));
  }

  spotted(gd) {
    const g = this.g;
    gd.state = 'alert';
    gd.shootT = 0.8;
    gd.pathPts = [];
    this.guardSay(gd, pick(GUARD_LINES.alert));
    if (g.reflex && g.reflex.gd !== gd) this.endReflex(false);
    if (g.phase !== 'alert') {
      g.alerts++;
      if (g.diff.reinf === 'on' && g.reinfN < 4) g.reinfT = 5;
      if (g.hold && g.hold.gd !== gd) this.releaseHold(false);
      this.exitScope();
      g.cine = { type: 'spot', gd, t: 0, dur: 1.1 };
      sfx.spotted();
      music.play('boss');
      this.say(pick(LINES.spotted), 1.4);
      $('st-flash').classList.remove('on');
      void $('st-flash').offsetWidth;
      $('st-flash').classList.add('on');
    }
    g.phase = 'alert';
    g.phaseT = 20;
    g.lastSeen = g.pos.clone();
    // call the others nearby
    for (const o of g.guards) {
      if (o === gd || o.state === 'sleep' || o.state === 'down' || o.state === 'alert') continue;
      if (o.obj.position.distanceTo(gd.obj.position) < 14 * g.u) {
        o.state = 'alert';
        o.shootT = 1.2;
        o.pathPts = [];
        o.repath = 0;
      }
    }
  }

  backToPatrol(gd) {
    gd.state = 'patrol';
    gd.aware = 0;
    gd.pathPts = [];
    // walk back to the nearest waypoint
    let bi = 0;
    let bd = Infinity;
    gd.points.forEach((pt, i) => {
      const d = pt.distanceTo(gd.obj.position);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    gd.wp = bi;
    if (Math.random() < 0.6) this.guardSay(gd, pick(GUARD_LINES.back));
  }

  updatePhase(dt) {
    const g = this.g;
    const el = $('st-phase');
    if (g.phase === 'alert') {
      const anySee = g.guards.some((gd) => gd.state === 'alert' && this.visibility(gd) > 0);
      if (!anySee) g.phaseT -= dt;
      if (g.phaseT <= 0) {
        g.phase = 'evasion';
        g.phaseT = 15;
        music.play('battle');
        for (const gd of g.guards) if (gd.state === 'alert') this.guardSay(gd, pick(GUARD_LINES.lost));
      }
    } else if (g.phase === 'evasion') {
      g.phaseT -= dt;
      if (g.phaseT <= 0) {
        g.phase = 'caution';
        g.phaseT = PHASE_CAUTION;
        music.play('sneak');
        if (g.sayCd <= 0) this.say(pick(LINES.evaded), 1.6);
        for (const gd of g.guards) if (gd.state === 'sus') this.backToPatrol(gd);
        this.radioLine('📻 HQ「警戒態勢を維持。見回りを強化せよ」');
      }
    } else if (g.phase === 'caution') {
      g.phaseT -= dt;
      if (g.phaseT <= 0) {
        g.phase = 'normal';
        this.radioLine('📻 HQ「警戒態勢を解除する」');
        this.dismissReinforcements();
      }
    }
    if (g.phase === 'normal') el.hidden = true;
    else {
      el.hidden = false;
      el.className = g.phase;
      el.textContent = `${g.phase === 'alert' ? '⚠ ALERT' : g.phase === 'evasion' ? '👀 EVASION' : '⚡ CAUTION'}  ${g.phaseT.toFixed(1)}`;
    }
  }

  guardShoot(gd) {
    const g = this.g;
    const u = g.u;
    const from = gd.obj.position.clone().setY(gd.obj.position.y + 1.25 * u).add(new THREE.Vector3(Math.sin(gd.yaw), 0, Math.cos(gd.yaw)).multiplyScalar(0.45 * u));
    const target = g.pos.clone().setY(g.pos.y + (g.crouch ? 0.6 : 1.1) * u).add(new THREE.Vector3(rand(-0.4, 0.4), 0, rand(-0.4, 0.4)).multiplyScalar(u));
    const vel = target.sub(from).normalize().multiplyScalar(9 * u);
    const s = this.ctx.fx.sprite(this.ctx.fx.glowGold, 0xffa040, 0.22 * u, from);
    g.bullets.push({ obj: s, vel, t: 0 });
    sfx.enemyShot();
  }

  updateBullets(dt) {
    const g = this.g;
    const u = g.u;
    g.bullets = g.bullets.filter((b) => {
      b.t += dt;
      b.obj.position.addScaledVector(b.vel, dt);
      const p = b.obj.position;
      let gone = b.t > 3 || this.blocksAt(p);
      const top = (g.crouch ? 0.9 : 1.6) * u;
      if (!gone && !g.over && !g.clear && Math.hypot(p.x - g.pos.x, p.z - g.pos.z) < 0.3 * u && p.y > g.pos.y && p.y < g.pos.y + top) {
        gone = true;
        if (g.exec || g.dodge) {
          // mid-acrobatics: it flies past
        } else if (g.diff.autof !== 'off' && g.focus >= FOCUS_DODGE && g.dodgeCd <= 0 && !g.hide && !g.climb && !g.hold) this.startDodge();
        else this.hurt(12);
      }
      if (gone) {
        this.ctx.scene.remove(b.obj);
        b.obj.material.dispose();
      }
      return !gone;
    });
  }

  hurt(dmg) {
    const g = this.g;
    if (g.over || g.clear) return;
    if (g.scope) this.exitScope();
    if (g.gear.has('armor')) dmg *= 0.6;
    dmg = bdmg(dmg, true);
    g.hp -= dmg;
    if (g.hp > 0 && g.hp < 35 && g.gear.has('med') && !g.medUsed) {
      g.medUsed = true;
      g.hp = Math.min(g.maxHp, g.hp + 50);
      sfx.pickup();
      this.popMark(g.pos.clone().setY(g.pos.y + 2 * g.u), '🩹 +50', 'knock');
    }
    g.damage += dmg;
    g.hurtT = 0.45;
    sfx.hit(1);
    this.ctx.react('hit', 0.4);
    if (g.hp <= 0) {
      g.hp = 0;
      g.over = true;
      g.overT = 0;
      sfx.ko();
      music.jingle('over', null);
      this.say(pick(LINES.over), 2.5);
      $('st-pad').hidden = true;
    } else if (g.sayCd <= 0 && Math.random() < 0.4) this.say(pick(LINES.hurt), 1);
    this.renderHUD();
  }

  missionClear() {
    const g = this.g;
    this.exitScope();
    g.clear = true;
    S.cheer = 1;
    sfx.win();
    music.jingle('clear', null);
    this.say(pick(LINES.clear), 2);
    $('st-pad').hidden = true;
    if (g.story) {
      const ch = STEALTH_CHAPTERS[g.story.ch];
      setTimeout(() => {
        if (this.g !== g) return;
        this.dialog(ch.outro, () => {
          const sv = this.loadSave();
          if (ch.extra) sv.extra = { ...(sv.extra || {}), [ch.map]: true };
          else sv.cleared = Math.max(sv.cleared, g.story.ch + 1);
          try {
            localStorage.setItem('vrmviewer.stealthSave', JSON.stringify(sv));
          } catch {
            /* ignore */
          }
          this.showResult(true);
          const nx = STEALTH_CHAPTERS[g.story.ch + 1];
          const last = !nx || nx.extra || ch.extra;
          $('st-next').hidden = last;
          if (!ch.extra && (!nx || nx.extra)) $('st-r-title').textContent = '🎉 THE END 🎉';
        });
      }, 1800);
    } else setTimeout(() => this.g === g && this.showResult(true), 2000);
  }

  rank() {
    const g = this.g;
    let pts = 100 - g.cautions * 5 - g.alerts * 25 - g.damage * 0.3 - Math.max(0, g.t - 120) * 0.2 - g.kills * 10 - g.focusUsed * 3;
    if (g.diff.count === 'many') pts += 5;
    if (g.diff.vision === 'wide') pts += 5;
    if (g.alerts === 0) pts += 10;
    if (pts >= 95) return ['S', '伝説の忍び'];
    if (pts >= 75) return ['A', 'プロの潜入員'];
    if (pts >= 50) return ['B', '新人エージェント'];
    return ['C', 'お散歩中の観光客'];
  }

  showResult(ok) {
    const g = this.g;
    $('st-r-title').textContent = ok ? 'MISSION CLEAR' : 'MISSION FAILED';
    const [r, title] = ok ? this.rank() : ['-', '捕まってしまった…'];
    $('st-r-rank').textContent = r;
    $('st-r-name').textContent = title;
    const m = Math.floor(g.t / 60);
    const s = Math.floor(g.t % 60);
    let extra = '';
    if (ok) {
      const A = this.awardStars(r);
      extra =
        '<div class="st-r-obj">' +
        A.done.map(([k, d]) => `<div class="${d ? 'ok' : 'fail'}">${d ? '⭐' : '✖'} ${k === 'sleepN' ? `${g.sleepGoal}人` : ''}${ST_OBJ[k].label}</div>`).join('') +
        `<div>ランクボーナス ${r === 'S' ? '⭐⭐' : r === 'A' ? '⭐' : 'なし'}</div>` +
        `<div class="st-r-stars">このマップ ${A.stars}★${A.isBest ? '（ベスト更新！）' : ''}　合計 ${A.after.stars}★　称号「${A.after.title}」</div>` +
        A.unlocked.map((it) => `<div class="st-r-unlock">🎁 新装備「${it.icon} ${it.name}」解放！</div>`).join('') +
        (A.after.title !== A.before.title ? `<div class="st-r-unlock">🎖️ 称号が「${A.after.title}」に上がった！</div>` : '') +
        '</div>';
    }
    $('st-r-stats').innerHTML = `タイム ${m}:${String(s).padStart(2, '0')}<br>発見された回数 ${g.alerts}　眠らせた数 ${g.slept}　倒した数 ${g.kills}${g.headshots ? `（ヘッドショット ${g.headshots}）` : ''}<br>受けたダメージ ${Math.round(g.damage)}　フォーカス使用 ${g.focusUsed}回<br>警戒態勢 ${g.cautions}回　見つかった仲間 ${g.found}人　定時連絡 ${g.radioN}回${extra}`;
    $('st-result').hidden = false;
  }

  updateCamera(dt) {
    const g = this.g;
    const u = g.u;
    const cam = this.ctx.camera;
    if (g.scope) {
      const eye = this.scopeEye();
      cam.position.copy(eye);
      cam.lookAt(eye.clone().add(this.scopeDir()));
      const fov = g.scope.zoom === 1 ? 16 : 8;
      if (cam.fov !== fov) {
        cam.fov = fov;
        cam.updateProjectionMatrix();
      }
      return;
    }
    const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    const portrait = window.innerHeight > window.innerWidth;
    let want;
    let look;
    let rate = 6;
    let fov = 58;
    const head = g.pos.clone().setY(g.pos.y + 1.3 * u);
    if (g.cine) {
      // cinematic cuts: someone spots you, or the boss walks in
      const C = g.cine;
      const k = clamp01(C.t / C.dur);
      if (C.type === 'spot') {
        const gp = C.gd.obj.position;
        const toP = g.pos.clone().sub(gp).setY(0).normalize();
        want = gp.clone().addScaledVector(toP, -1.4 * u).add(new THREE.Vector3(-toP.z, 0, toP.x).multiplyScalar(0.7 * u)).setY(gp.y + 1.9 * u);
        look = gp.clone().lerp(g.pos, 0.35 + 0.4 * k).setY(gp.y + 1.5 * u);
        fov = 45 - 12 * k;
        rate = 10;
      } else {
        const bp = C.b.obj.position;
        const a = -0.9 + k * 1.8 + C.base;
        want = bp.clone().add(new THREE.Vector3(Math.sin(a) * 3.2 * u, 0, Math.cos(a) * 3.2 * u)).setY(bp.y + (1.0 + k * 0.6) * u);
        look = bp.clone().setY(bp.y + 1.25 * u);
        fov = 42;
        rate = 4;
      }
    } else if (g.clear || g.over || g.talk) {
      // swing round to the face
      want = g.pos.clone().addScaledVector(fwd, 2.4 * u).setY(g.pos.y + (g.over ? 0.9 : 1.5) * u);
      look = g.pos.clone().setY(g.pos.y + (g.over ? 0.6 : 1.3) * u);
      rate = 3;
    } else if (g.hide) {
      // peek out from inside the hiding place (first person)
      const sp = g.hide.spot;
      const ctr = this.cellCenter(sp.c, sp.r);
      const out = new THREE.Vector3(Math.sin(g.hide.look), 0, Math.cos(g.hide.look));
      const eyeH = { L: 1.55, D: 0.45, T: 1.35 }[sp.kind] * u;
      want = ctr.clone().addScaledVector(out, g.cs * 0.42).setY(ctr.y + eyeH);
      look = want.clone().addScaledVector(out, 4 * u).setY(want.y - (sp.kind === 'D' ? -0.1 : 0.35) * u);
      fov = 70;
      rate = 12;
    } else if (g.climb && !(this.cam.manual || this.cam.override > 0)) {
      // from behind and a little to the side, looking up the ladder
      const side = new THREE.Vector3(Math.cos(g.climb.yaw), 0, -Math.sin(g.climb.yaw));
      want = g.climb.bottom.clone().addScaledVector(fwd, -4.2 * u).addScaledVector(side, 1.2 * u).setY(g.pos.y + 2.2 * u);
      look = head.clone().setY(head.y + 0.4 * u);
      fov = 55;
      rate = 5;
    } else if (g.wall && !(this.cam.manual || this.cam.override > 0)) {
      // back to the wall: a low camera that looks along the wall, to peek round the corner
      const n = g.wall.n;
      const along = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0)).multiplyScalar(g.wallLook || 1);
      want = g.pos.clone().addScaledVector(n, 2.6 * u).addScaledVector(along, -1.6 * u).setY(g.pos.y + 1.9 * u);
      look = g.pos.clone().addScaledVector(along, 2.8 * u).setY(g.pos.y + 1.0 * u);
      fov = 60;
      rate = 5;
    } else if (!(this.cam.manual || this.cam.override > 0) && g.elev && Math.abs(g.elev.h - g.elev.target) > 1e-3 && this.tile(...this.cellAt(g.pos.x, g.pos.z)) === 'v') {
      // a wide shot from below while the elevator moves
      want = g.pos.clone().add(new THREE.Vector3(-3.5 * u, 0, 5.5 * u)).setY(2.2 * u + g.pos.y * 0.5);
      look = head;
      fov = 55;
      rate = 3;
    } else {
      // high three-quarter view, closer indoors, tighter while you hold someone or in an alert
      look = g.pos.clone().addScaledVector(fwd, 0.8 * u);
      const cm = this.cam;
      // swipe: left/right swings round, up/down tilts between high and low, pinch zooms
      const dist = portrait ? 17.3 : 13;
      const elev = clamp(1.05 - cm.tilt * 0.75, 0.25, 1.4); // angle above the horizon
      let off = new THREE.Vector3(0, Math.sin(elev) * dist, Math.cos(elev) * dist).applyAxisAngle(new THREE.Vector3(0, 1, 0), cm.yaw);
      off.multiplyScalar(cm.zoom);
      if (g.map.indoor) off.multiplyScalar(0.8);
      if ((g.hold || g.drag) && !cm.manual) off.multiplyScalar(0.6);
      if (g.phase === 'alert' && !cm.manual) off.multiplyScalar(0.85);
      if (elev < 0.6) look.y += (0.6 - elev) * 1.5 * u;
      want = look.clone().add(off.multiplyScalar(u));
      rate = 6;
    }
    if (cam.fov !== fov) {
      cam.fov += (fov - cam.fov) * (1 - Math.exp(-dt * 6));
      if (Math.abs(cam.fov - fov) < 0.05) cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    if (!g.camPos) g.camPos = want.clone();
    g.camPos.lerp(want, 1 - Math.exp(-dt * rate));
    if (!g.camLook) g.camLook = look.clone();
    g.camLook.lerp(look, 1 - Math.exp(-dt * rate * 1.3));
    cam.position.copy(g.camPos);
    if (g.phase === 'alert' && !g.cine && !g.hide) cam.position.add(new THREE.Vector3(rand(-1, 1), rand(-1, 1), 0).multiplyScalar(0.015 * u));
    cam.lookAt(g.camLook);
    $('st-letterbox').classList.toggle('on', !!(g.cine || g.talk));
  }

  // "?" "!" marks and speech above guards
  updateMarks() {
    const g = this.g;
    const cam = this.ctx.camera;
    const box = $('st-marks');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const items = [];
    for (const gd of g.guards) {
      const top = gd.obj.position.clone().setY(gd.obj.position.y + (gd.top || 2.1 * g.u));
      if (gd.state === 'alert') items.push([top, '！', 'alert']);
      else if (gd.state === 'sus') items.push([top, '？', 'sus']);
      if (gd.sayT > 0 && gd.sayText) items.push([top.clone().setY(top.y + 0.5 * g.u), gd.sayText, 'talk']);
    }
    const b = g.boss;
    if (b && b.sayT > 0 && b.sayText) items.push([b.obj.position.clone().setY(b.obj.position.y + b.top + 0.4 * g.u), b.sayText, 'talk boss']);
    g.marks = g.marks.filter((m) => (m.t -= 1 / 60) > 0);
    for (const m of g.marks) items.push([m.pos, m.text, m.cls]);
    let i = 0;
    for (const [pos, text, cls] of items) {
      const v = pos.clone().project(cam);
      if (v.z > 1) continue;
      let el = box.children[i];
      if (!el) {
        el = document.createElement('div');
        box.append(el);
      }
      el.className = `st-mark ${cls}`;
      el.textContent = text;
      el.style.left = `${((v.x + 1) / 2) * W}px`;
      el.style.top = `${((1 - v.y) / 2) * H}px`;
      i++;
    }
    while (box.children.length > i) box.lastChild.remove();
  }

  // ----- radar -----
  drawRadarBase() {
    const g = this.g;
    const cv = document.createElement('canvas');
    const k = 6;
    cv.width = g.cols * k;
    cv.height = g.rows * k;
    const cx = cv.getContext('2d');
    cx.fillStyle = 'rgba(10,40,30,0.85)';
    cx.fillRect(0, 0, cv.width, cv.height);
    g.map.grid.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if (ch === '#') cx.fillStyle = 'rgba(120,255,180,0.55)';
        else if (ch === 'c') cx.fillStyle = 'rgba(120,255,180,0.25)';
        else if (ch === 'E') cx.fillStyle = 'rgba(255,255,120,0.8)';
        else if (ch === 'h') cx.fillStyle = 'rgba(120,200,255,0.25)';
        else if (ch === 'r') cx.fillStyle = 'rgba(120,200,255,0.15)';
        else return;
        cx.fillRect(c * k, r * k, k, k);
      })
    );
    g.radarBase = cv;
    g.radarK = k;
    const rc = $('st-radar');
    rc.width = cv.width;
    rc.height = cv.height;
  }

  drawRadar() {
    const g = this.g;
    const rc = $('st-radar');
    const cx = rc.getContext('2d');
    const k = g.radarK;
    if (g.phase === 'alert') {
      // jammed during an alert
      cx.fillStyle = '#111';
      cx.fillRect(0, 0, rc.width, rc.height);
      for (let i = 0; i < 300; i++) {
        cx.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`;
        cx.fillRect(Math.random() * rc.width, Math.random() * rc.height, 2, 2);
      }
      cx.fillStyle = '#ff5050';
      cx.font = 'bold 14px sans-serif';
      cx.fillText('JAMMING', rc.width / 2 - 34, rc.height / 2 + 5);
      return;
    }
    cx.drawImage(g.radarBase, 0, 0);
    const toR = (p) => [(p.x / g.cs + g.cols / 2) * k, (p.z / g.cs + g.rows / 2) * k];
    for (const gd of g.guards) {
      const [x, y] = toR(gd.obj.position);
      if (gd.state !== 'sleep' && gd.state !== 'down') {
        cx.fillStyle = gd.state === 'sus' ? 'rgba(255,170,50,0.35)' : 'rgba(255,240,120,0.3)';
        cx.beginPath();
        cx.moveTo(x, y);
        const r = (7 / 2) * k;
        // canvas angle: x right, y down (z). yaw is measured from +z towards +x
        const a0 = Math.PI / 2 - gd.yaw - 0.73;
        cx.arc(x, y, r, a0, a0 + 1.46);
        cx.closePath();
        cx.fill();
      }
      cx.fillStyle = gd.state === 'down' ? '#666' : gd.state === 'sleep' ? '#7a9' : gd.state === 'sus' ? '#ffb030' : '#ff4040';
      cx.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
    if (g.gear.has('sonar')) {
      for (const it of g.intel) {
        if (it.got) continue;
        const [ix, iy] = toR(it.pos);
        cx.fillStyle = '#ffe040';
        cx.fillRect(ix - 3, iy - 3, 6, 6);
      }
    }
    if (g.boss && !g.boss.down) {
      const [bx, by] = toR(g.boss.obj.position);
      cx.fillStyle = '#ff50e0';
      cx.fillRect(bx - 4, by - 4, 8, 8);
    }
    const [px, py] = toR(g.pos);
    cx.fillStyle = '#fff';
    cx.beginPath();
    cx.arc(px, py, 3.5, 0, TAU);
    cx.fill();
  }
}
