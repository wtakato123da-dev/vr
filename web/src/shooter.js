// 🔫 ガンアクション: a third-person shooter starring the loaded character.
// Left stick moves, drag (or drag the fire button) to aim, waves of robot enemies.
// All sizes are in "u" = the character's hip height / 0.9, so tiny and huge models both work.
import { bdmg } from './boost.js';
import * as THREE from 'three';
import { stand, smooth } from './motions.js';
import { sfx, unlockAudio, isMuted, setMuted } from './sfx.js';
import { music } from './music.js';
import { CHAPTERS } from './story.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const wrapAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const $ = (id) => document.getElementById(id);

export const WEAPONS = {
  pistol: { id: 'pistol', name: 'ハンドガン', mag: 12, rate: 0.2, dmg: 30, spread: 0.008, pellets: 1, reload: 1.0, hold: 'one', unlock: 1,
    props: [['rightHand', 'gun']], snd: 'pistol' },
  dual: { id: 'dual', name: '二丁拳銃', mag: 24, rate: 0.11, dmg: 17, spread: 0.03, pellets: 1, reload: 1.4, hold: 'dual', unlock: 1,
    props: [['rightHand', 'gun'], ['leftHand', 'gun']], snd: 'pistol' },
  mg: { id: 'mg', name: 'マシンガン', mag: 45, rate: 0.075, dmg: 13, spread: 0.04, pellets: 1, reload: 1.8, hold: 'rifle', unlock: 3,
    props: [['rightHand', 'rifle']], snd: 'mg' },
  shotgun: { id: 'shotgun', name: 'ショットガン', mag: 6, rate: 0.7, dmg: 13, spread: 0.085, pellets: 9, reload: 2.0, hold: 'rifle', unlock: 5,
    props: [['rightHand', 'shotgun']], snd: 'shotgun' },
  missile: { id: 'missile', name: 'マルチミサイル', mag: 8, rate: 0.3, dmg: 60, spread: 0, pellets: 1, reload: 2.4, hold: 'rifle', unlock: 4,
    multi: 6, props: [['rightHand', 'launcher']], snd: 'missile' },
};
const WEAPON_ORDER = ['pistol', 'dual', 'mg', 'shotgun', 'missile'];

const LINES = {
  start: ['いくよ！', 'ターゲット確認！', 'ぜんぶ片付けちゃうね！', '準備OK！'],
  clear: ['クリア！', '余裕よゆう！', '次いってみよう！', 'ふぅ…片付いた！'],
  hurt: ['いたっ！', 'きゃっ！', 'やったなー！', 'うっ…！'],
  low: ['ちょっとピンチかも…', '回復どこー！？', 'まだ倒れないよ…！'],
  reload: ['リロード！', '弾切れ！', '装填中…！'],
  combo: ['連続撃破！', '止まらないよ！', 'まとめてどうぞ！'],
  boss: ['でっかいのが来た！', 'ボス戦だね…！', 'あれは手ごわそう…'],
  bossDown: ['ボス撃破！やったー！', '大物しとめた！'],
  weapon: ['新しい武器ゲット！', 'これ使ってみたかったんだ！'],
  heal: ['回復！助かった～', 'よし、元気出た！'],
  over: ['うぅ…やられちゃった…', 'もう一回やらせて！', 'くやしい～！'],
  dodge: ['よっと！', 'あぶない！'],
  lock: ['ロックオン！', '逃がさないよ！'],
  multi: ['まとめてロックオン！', '全弾発射～！'],
  item: ['回復っと！', 'ごくごく…ぷはー！'],
};
const BOSS_LINES = {
  start: ['ふふん、ここから先は通さないよ！', 'わたしがボスだよ！びっくりした？', '勝負だよっ！'],
  hurt: ['いたた…やるじゃん！', 'ちょっ、本気出すからね！'],
  taunt: ['こっちこっち～！', '当たらないよーだ！', 'その程度？'],
  down: ['うそ…負けちゃった…', '覚えてなさいよ～！', 'きゅう…'],
};

// ---------- growth: level, money, shop (kept between games) ----------
const SAVE_KEY = 'vrmviewer.shooterSave';
const DEFAULT_SAVE = {
  level: 1, exp: 0, money: 0,
  up: { dmg: 0, mag: 0, reload: 0, hp: 0, psy: 0, pills: 0 },
  armor: 0, weapons: [], powers: ['shot'], power: 'shot',
};
function loadSave() {
  try {
    const v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (v) return { ...DEFAULT_SAVE, ...v, up: { ...DEFAULT_SAVE.up, ...(v.up || {}) } };
  } catch {
    /* ignore */
  }
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}
const expNeed = (lv) => Math.round(120 * Math.pow(lv, 1.45));

export const POWERS = {
  shot: { name: 'サイキックショット', icon: '💫', cost: 25, desc: '敵をつらぬく光の弾', price: 0 },
  heal: { name: 'ヒーリング', icon: '💚', cost: 40, desc: '体力を35回復', price: 600 },
  barrier: { name: 'バリア', icon: '🛡️', cost: 45, desc: '6秒間ダメージを受けない', price: 900 },
  slow: { name: 'スロウタイム', icon: '⏳', cost: 55, desc: '5秒間、敵と弾がゆっくりに', price: 1200 },
  burst: { name: 'サイコバースト', icon: '💥', cost: 70, desc: '周りの敵をまとめて吹き飛ばす', price: 1600 },
};
const ARMORS = [
  { name: 'なし', cut: 0, price: 0 },
  { name: 'ジャケット', cut: 0.1, price: 500 },
  { name: 'ボディアーマー', cut: 0.2, price: 1500 },
  { name: 'パワースーツ', cut: 0.32, price: 3500 },
];
const UPGRADES = {
  dmg: { name: '攻撃力アップ', desc: '銃のダメージ +10%', max: 10, price: (lv) => 250 + lv * 200 },
  mag: { name: '装弾数アップ', desc: '弾の数 +20%', max: 5, price: (lv) => 300 + lv * 250 },
  reload: { name: 'リロード短縮', desc: 'リロード時間 -10%', max: 5, price: (lv) => 300 + lv * 250 },
  hp: { name: '最大体力アップ', desc: '最大体力 +15', max: 8, price: (lv) => 400 + lv * 300 },
  psy: { name: 'サイ能力アップ', desc: 'サイゲージ +20・回復が速くなる', max: 5, price: (lv) => 400 + lv * 300 },
  pills: { name: '回復薬の持ち込み', desc: 'スタート時の💊 +1', max: 4, price: (lv) => 200 + lv * 200 },
};
const WEAPON_PRICE = { mg: 800, shotgun: 1200, missile: 2000 };

// ---------- pose (read by the motion function every frame) ----------
const S = {
  hold: 'one', props: WEAPONS.pistol.props, move: 0, mAng: 0, phase: 0, pitch: 0, psy: 0, talkFace: null, talking: false,
  recoil: 0, recoilL: 0, flash: [], flashT: 0, roll: -1, air: 0, reload: 0, dead: -1, cheer: 0,
};

export const RIFLE = {
  rightUpperArm: [-0.5, 0, 1.2],
  rightLowerArm: [0, 1.3, 0],
  rightHand: [1.4, 0, 0],
  leftUpperArm: [-0.2, -1.3, -0.9],
  leftLowerArm: [0, -1.4, 0],
  leftHand: [0, 0, 0],
};

function tuck(P, k) {
  P.set('leftUpperLeg', -2.0 * k, 0, 0.1 * k);
  P.set('rightUpperLeg', -2.0 * k, 0, -0.1 * k);
  P.set('leftLowerLeg', 2.4 * k, 0, 0);
  P.set('rightLowerLeg', 2.4 * k, 0, 0);
  P.set('spine', 0.5 * k, 0, 0);
  P.set('chest', 0.3 * k, 0, 0);
  P.set('head', 0.3 * k, 0, 0);
  P.set('leftUpperArm', -1.2 * k, 0, -1.25 + 0.4 * k);
  P.set('rightUpperArm', -1.2 * k, 0, 1.25 - 0.4 * k);
  P.set('leftLowerArm', 0, -1.6 * k, 0);
  P.set('rightLowerArm', 0, 1.6 * k, 0);
}

function shooterPose(P, t) {
  stand(P, t);
  const h = P.h;
  if (S.dead >= 0) {
    const k = smooth(clamp01(S.dead / 0.7));
    P.set('leftUpperLeg', -1.35 * k, 0, 0.12 * k);
    P.set('rightUpperLeg', -1.35 * k, 0, -0.12 * k);
    P.set('leftLowerLeg', 2.4 * k, 0, 0);
    P.set('rightLowerLeg', 2.4 * k, 0, 0);
    P.set('leftFoot', 0.6 * k, 0, 0);
    P.set('rightFoot', 0.6 * k, 0, 0);
    P.move(0, -0.5 * h * k, -0.05 * h * k);
    P.set('spine', 0.4 * k, 0, 0);
    P.set('chest', 0.25 * k, 0, 0);
    P.set('head', 0.45 * k, 0, 0.15 * k);
    P.set('leftUpperArm', 0.35 * k, 0, -1.3);
    P.set('rightUpperArm', 0.35 * k, 0, 1.3);
    P.face('sad', 0.8 * k);
    P.face('blink', 0.55 * k);
    return;
  }
  if (S.roll >= 0) {
    const p = S.roll;
    const k = Math.min(1, Math.sin(seg(p, 0.03, 0.97) * Math.PI) * 1.7);
    tuck(P, k);
    P.set('hips', smooth(seg(p, 0.08, 0.9)) * TAU, 0, 0);
    P.move(0, -0.5 * h * Math.sin(seg(p, 0.03, 0.97) * Math.PI), 0);
    P.face('surprised', 0.35);
    return;
  }

  // ----- legs -----
  if (S.air > 0) {
    const a = S.air;
    P.set('leftUpperLeg', -0.9 * a, 0, 0.06);
    P.set('rightUpperLeg', -0.35 * a, 0, -0.06);
    P.set('leftLowerLeg', 1.4 * a, 0, 0);
    P.set('rightLowerLeg', 0.9 * a, 0, 0);
    P.set('leftFoot', 0.3 * a, 0, 0);
  } else if (S.move > 0.05) {
    const a = S.move;
    const back = Math.abs(S.mAng) > Math.PI / 2 + 0.25;
    const legAng = back ? wrapAng(S.mAng - Math.PI) : S.mAng;
    const yaw = clamp(legAng, -1.1, 1.1);
    const ph = S.phase;
    const sw = Math.sin(ph);
    P.set('leftUpperLeg', -0.8 * sw * a, 0, 0.03);
    P.set('rightUpperLeg', 0.8 * sw * a, 0, -0.03);
    P.set('leftLowerLeg', a * (0.3 + 0.95 * Math.max(0, Math.cos(ph))), 0, 0);
    P.set('rightLowerLeg', a * (0.3 + 0.95 * Math.max(0, -Math.cos(ph))), 0, 0);
    P.set('leftFoot', -0.2 * sw * a, 0, 0);
    P.set('rightFoot', 0.2 * sw * a, 0, 0);
    P.move(0, -0.05 * h * a + Math.abs(Math.cos(ph)) * 0.035 * h * a, 0);
    P.set('hips', 0, yaw, 0);
    P.add('spine', 0.1 * a * (back ? -0.5 : 1), -yaw, 0);
  } else {
    // ready stance
    P.set('leftUpperLeg', -0.12, 0, 0.1);
    P.set('rightUpperLeg', 0.12, 0, -0.08);
    P.set('leftLowerLeg', 0.2, 0, 0);
    P.set('rightLowerLeg', 0.1, 0, 0);
    P.move(0, -0.015 * h, 0);
  }

  // ----- upper body: aim -----
  const pit = S.pitch;
  P.add('spine', -pit * 0.3, 0, 0);
  P.add('chest', -pit * 0.35, 0, 0);
  P.set('neck', -pit * 0.15, 0, 0);
  const rc = S.recoil;
  const rl = S.recoilL;
  if (S.reload > 0) {
    const k = Math.sin(clamp01(S.reload) * Math.PI);
    P.set('rightUpperArm', 0.1, 0.55, 1.0);
    P.set('rightLowerArm', 0, 1.6, 0);
    P.set('leftUpperArm', 0.1, -0.55, -1.0);
    P.set('leftLowerArm', 0, -1.6, 0);
    P.set('rightHand', 0, 0, 0.3 * k);
    P.add('head', 0.35, 0, 0);
    P.hand('both', 'fist');
  } else if (S.hold === 'one') {
    P.set('rightUpperArm', -0.05 - rc * 0.15, 1.42, 0.05);
    P.set('rightLowerArm', 0, 0, 0);
    P.set('rightHand', 0, 0, -rc * 0.3);
    P.set('leftUpperArm', 0, -0.9, -0.55);
    P.set('leftLowerArm', 0, -1.2, 0);
    P.add('spine', 0, 0.22, 0);
    P.add('head', 0, -0.22, 0);
    P.hand('right', 'fist');
  } else if (S.hold === 'dual') {
    P.set('rightUpperArm', -0.05 - rc * 0.15, 1.32, 0.05);
    P.set('rightLowerArm', 0, 0, 0);
    P.set('rightHand', 0, 0, -rc * 0.3);
    P.set('leftUpperArm', -0.05 - rl * 0.15, -1.32, -0.05);
    P.set('leftLowerArm', 0, 0, 0);
    P.set('leftHand', 0, 0, rl * 0.3);
    P.hand('both', 'fist');
  } else {
    // rifle / shotgun: both hands
    for (const [b, v] of Object.entries(RIFLE)) P.set(b, v[0], v[1], v[2]);
    P.add('rightUpperArm', -rc * 0.1, 0, 0);
    P.add('leftUpperArm', -rc * 0.1, 0, 0);
    P.add('spine', -rc * 0.05, 0.2, 0);
    P.add('head', 0.05, -0.2, 0.05);
    P.hand('right', 'fist');
    P.hand('left', 'relax');
  }
  if (S.psy > 0) {
    const k = Math.sin(clamp01(S.psy) * Math.PI);
    P.set('rightUpperArm', -0.15 * k, 1.35 * k, 1.25 * (1 - k));
    P.set('leftUpperArm', -0.15 * k, -1.35 * k, -1.25 * (1 - k));
    P.set('rightLowerArm', 0, 0.15, 0);
    P.set('leftLowerArm', 0, -0.15, 0);
    P.set('rightHand', 0, 0, 0.9 * k);
    P.set('leftHand', 0, 0, -0.9 * k);
    P.hand('both', 'open');
    P.face('angry', 0.8 * k);
  }
  if (S.cheer > 0) {
    const k = Math.sin(clamp01(S.cheer) * Math.PI);
    P.set('leftUpperArm', -0.3 * k, -0.3 * k, -0.9 + 2.1 * k);
    P.set('leftLowerArm', 0, -0.5 * k, 0);
    P.hand('left', 'fist');
    P.face('happy', 0.9 * k);
  }
  if (S.flashT > 0) P.fx.flash = S.flash;
  if (S.talkFace) P.face(S.talkFace, 0.85);
  else P.face('angry', 0.3);
  if (S.talking) P.face('aa', 0.25 + 0.35 * Math.abs(Math.sin(t * 16)));
}

export const SHOOTER_MOTION = {
  id: '_shooter',
  label: '',
  icon: '',
  blendIn: 0.15,
  get props() {
    return S.props;
  },
  fn: shooterPose,
};

// ---------- enemy models ----------
function std(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.45, emissive: 0x000000, ...extra });
}
function glowMat(color) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.6 });
}

function makeEnemyMesh(type, u) {
  const g = new THREE.Group();
  const parts = {};
  const mats = [];
  const M = (m) => (mats.push(m), m);
  if (type === 'drone' || type === 'boss') {
    const s = type === 'boss' ? 3.2 : 1;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26 * s, 20, 14), M(std(type === 'boss' ? 0x5a3a8a : 0x4a5263)));
    g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38 * s, 0.035 * s, 8, 28), M(std(0x9aa3b5)));
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09 * s, 12, 10), glowMat(type === 'boss' ? 0xff3cf0 : 0xff3030));
    eye.position.z = 0.22 * s;
    g.add(eye);
    parts.eye = eye;
    const rotors = new THREE.Group();
    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.55 * s, 0.015 * s, 0.05 * s), M(std(0x222222)));
      r.rotation.y = (i * Math.PI) / 2;
      rotors.add(r);
    }
    rotors.position.y = 0.3 * s;
    g.add(rotors);
    parts.rotors = rotors;
    if (type === 'boss') {
      for (const x of [-1, 1]) {
        const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s * 0.4, 0.12 * s * 0.4, 0.5 * s * 0.5, 10), M(std(0x333333)));
        gun.rotation.x = Math.PI / 2;
        gun.position.set(x * 0.3 * s, -0.12 * s, 0.25 * s);
        g.add(gun);
      }
    }
  } else if (type === 'walker') {
    const metal = M(std(0x6b7a5a));
    const dark = M(std(0x2e3330));
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.42), metal);
    body.position.y = 1.05;
    g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.3), metal);
    head.position.y = 1.5;
    g.add(head);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.02), glowMat(0xffb020));
    visor.position.set(0, 1.52, 0.16);
    g.add(visor);
    parts.eye = visor;
    parts.legs = [];
    for (const x of [-0.17, 0.17]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.74, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.74, 0.18), dark);
      leg.position.y = -0.37;
      pivot.add(leg);
      g.add(pivot);
      parts.legs.push(pivot);
    }
    parts.arms = [];
    for (const x of [-0.42, 0.42]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 1.28, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.6, 0.15), dark);
      arm.position.y = -0.3;
      pivot.add(arm);
      g.add(pivot);
      parts.arms.push(pivot);
    }
  } else if (type === 'bomber') {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), M(std(0x30343d)));
    ball.position.y = 0.26;
    g.add(ball);
    parts.ball = ball;
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), M(std(0x9aa3b5)));
      const a = (i / 6) * TAU;
      sp.position.set(Math.cos(a) * 0.25, 0.26, Math.sin(a) * 0.25);
      sp.rotation.z = -Math.PI / 2;
      sp.rotation.y = -a;
      g.add(sp);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glowMat(0xff7a00));
    lamp.position.y = 0.5;
    g.add(lamp);
    parts.eye = lamp;
  }
  if (type === 'blob' || type === 'slime') {
    const sc = type === 'blob' ? 1 : 0.34;
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(1.1 * sc, 24, 18),
      M(new THREE.MeshStandardMaterial({ color: type === 'blob' ? 0x5fe07a : 0x8af06a, transparent: true, opacity: 0.82, roughness: 0.15, emissive: 0x000000 }))
    );
    body.position.y = 0.95 * sc;
    g.add(body);
    parts.body = body;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.32 * sc, 12, 10), glowMat(0xff4fa0));
    core.position.y = 0.85 * sc;
    g.add(core);
    parts.eye = core;
    parts.pupils = [];
    for (const x of [-0.36, 0.36]) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.24 * sc, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      w.position.set(x * sc, 1.45 * sc, 0.8 * sc);
      g.add(w);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.11 * sc, 10, 8), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      pu.position.set(x * sc, 1.45 * sc, 1.0 * sc);
      g.add(pu);
      parts.pupils.push(pu);
    }
  }
  g.scale.setScalar(u);
  return { g, parts, mats };
}

const ENEMY = {
  drone: { hp: 45, r: 0.42, score: 100, y: [1.5, 2.5] },
  walker: { hp: 80, r: 0.5, score: 150, y: [0, 0] },
  bomber: { hp: 22, r: 0.36, score: 80, y: [0, 0] },
  boss: { hp: 700, r: 1.25, score: 3000, y: [2.6, 3.2] },
  blob: { hp: 650, r: 1.05, score: 3000, y: [0, 0] },
  slime: { hp: 26, r: 0.38, score: 60, y: [0, 0] },
  model: { hp: 900, r: 0.5, score: 4000, y: [0, 0] },
};
const BOSS_TYPES = ['boss', 'blob', 'model'];

function makeCrate(u) {
  const g = new THREE.Group();
  const w = rand(0.7, 1.1) * u;
  const hgt = rand(0.6, 1.1) * u;
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a6a3e, roughness: 0.85 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, w), mat);
  m.position.y = hgt / 2;
  g.add(m);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x3a2a15 }));
  edge.position.copy(m.position);
  g.add(edge);
  g.userData = { half: w / 2, hx: w / 2, hz: w / 2, h: hgt };
  return g;
}

function makePickup(u) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x1a8a44, emissiveIntensity: 0.9 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.09), mat);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.09), mat);
  g.add(a, b);
  g.scale.setScalar(u);
  return g;
}

// ---------- the game ----------
export class Shooter {
  /**
   * ctx: { scene, camera, controls, fx, vrm(), hipsY(), baseRotY(), setMotion(m), react(kind, dur),
   *        prepareStage(), restoreStage(), onExit(), playerName() }
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.g = null;
    this.input = { mx: 0, my: 0, fire: false };
    this.rifle = RIFLE; // for tuning
    this.music = music;
    this.save = loadSave();
    this.opts = { stage: 'random', bossId: null, mode: 'endless', chapter: 0, hero: 'ミナ' };
    try {
      Object.assign(this.opts, JSON.parse(localStorage.getItem('vrmviewer.shooterOpts') || '{}'));
    } catch {
      /* ignore */
    }
    this.tmp = new THREE.Vector3();
    this.bindUI();
  }

  // ----- setup screen -----
  async openSetup() {
    const c = this.ctx;
    const panel = $('sh-setup');
    const stBox = $('sh-stages');
    stBox.innerHTML = '';
    const stages = [{ id: 'random', label: 'ランダム', icon: '🎲' }, ...c.stages().filter((st) => st.id !== 'none')];
    for (const st of stages) {
      const b = document.createElement('button');
      b.className = 'chip' + (this.opts.stage === st.id ? ' active' : '');
      b.innerHTML = `<span class="ic">${st.icon}</span>${st.label}`;
      b.addEventListener('click', () => {
        this.opts.stage = st.id;
        stBox.querySelectorAll('.chip').forEach((x) => x.classList.toggle('active', x === b));
      });
      stBox.append(b);
    }
    const bBox = $('sh-bosslist');
    bBox.innerHTML = '';
    const recs = await c.libraryRecs();
    if (this.opts.bossId && !recs.some((r) => r.id === this.opts.bossId)) this.opts.bossId = null;
    const add = (id, label, thumb) => {
      const b = document.createElement('button');
      b.className = 'sh-bcard' + (this.opts.bossId === id ? ' active' : '');
      b.innerHTML = thumb ? `<img src="${thumb}" alt="">` : '<div class="sh-bico">🤖</div>';
      const n = document.createElement('div');
      n.textContent = label;
      b.append(n);
      b.addEventListener('click', () => {
        this.opts.bossId = id;
        bBox.querySelectorAll('.sh-bcard').forEach((x) => x.classList.toggle('active', x === b));
      });
      bBox.append(b);
    };
    add(null, 'ロボットのみ', null);
    for (const r of recs) add(r.id, r.title, r.thumb);
    this.recTitles = new Map(recs.map((r) => [r.id, r.title]));
    $('sh-hero').value = this.opts.hero || 'ミナ';
    this.renderMode();
    this.renderSetupInfo();
    panel.hidden = false;
  }

  renderMode() {
    const story = this.opts.mode === 'story';
    document.querySelectorAll('#sh-mode .chip').forEach((c) => c.classList.toggle('active', c.dataset.mode === this.opts.mode));
    $('sh-story-box').hidden = !story;
    $('sh-stage-box').hidden = story;
    $('sh-boss-head').textContent = story ? '第3話のボスに使うモデル' : 'ボスに使うモデル';
    const box = $('sh-chapters');
    box.innerHTML = '';
    const cleared = this.save.storyCleared || 0;
    if (this.opts.chapter > cleared) this.opts.chapter = Math.min(cleared, CHAPTERS.length - 1);
    CHAPTERS.forEach((ch, i) => {
      const b = document.createElement('button');
      const locked = i > cleared;
      b.className = 'sh-ch' + (i === this.opts.chapter ? ' active' : '') + (locked ? ' locked' : '');
      b.textContent = (locked ? '🔒 ' : i < cleared ? '✅ ' : '▶ ') + ch.title;
      b.disabled = locked;
      b.addEventListener('click', () => {
        this.opts.chapter = i;
        this.renderMode();
      });
      box.append(b);
    });
  }

  renderSetupInfo() {
    const sv = this.save;
    const pw = POWERS[sv.power];
    $('sh-setup-info').textContent = `Lv.${sv.level}　💰${sv.money.toLocaleString()}G　超能力：${pw.icon}${pw.name}　防具：${ARMORS[sv.armor].name}`;
  }

  // ----- shop -----
  openShop(tab = 'weapon') {
    this.shopTab = tab;
    $('sh-shop').hidden = false;
    this.renderShop();
  }

  renderShop() {
    const sv = this.save;
    $('sh-shop-money').textContent = `💰 ${sv.money.toLocaleString()}G　Lv.${sv.level}（次まで ${expNeed(sv.level) - sv.exp} EXP）`;
    document.querySelectorAll('#sh-shop-tabs .chip').forEach((c) => c.classList.toggle('active', c.dataset.tab === this.shopTab));
    const list = $('sh-shop-list');
    list.innerHTML = '';
    const row = (icon, name, desc, state, price, onBuy, owned = false) => {
      const r = document.createElement('div');
      r.className = 'sh-item-row';
      r.innerHTML = `<span class="ic">${icon}</span><div class="sh-item-txt"><b></b><small></small></div>`;
      r.querySelector('b').textContent = name + (state ? `　${state}` : '');
      r.querySelector('small').textContent = desc;
      const b = document.createElement('button');
      b.className = 'small' + (owned ? '' : ' accent');
      if (owned) {
        b.textContent = typeof owned === 'string' ? owned : '購入済み';
        b.disabled = owned === true;
      } else {
        b.textContent = `${price.toLocaleString()}G`;
        b.disabled = sv.money < price;
      }
      b.addEventListener('click', () => {
        if (!owned && sv.money < price) return;
        if (!owned) sv.money -= price;
        onBuy();
        sfx.pickup();
        this.persist();
        this.renderShop();
      });
      r.append(b);
      list.append(r);
    };
    if (this.shopTab === 'weapon') {
      for (const id of ['mg', 'shotgun', 'missile']) {
        const w = WEAPONS[id];
        const has = sv.weapons.includes(id);
        row('🔫', w.name, `最初から使える（通常はWAVE${w.unlock}で入手）`, '', WEAPON_PRICE[id], () => sv.weapons.push(id), has);
      }
    } else if (this.shopTab === 'up') {
      for (const [id, u] of Object.entries(UPGRADES)) {
        const lv = sv.up[id];
        const max = lv >= u.max;
        row('⬆️', u.name, u.desc, `Lv.${lv}/${u.max}`, max ? 0 : u.price(lv), () => sv.up[id]++, max ? true : false);
      }
    } else if (this.shopTab === 'armor') {
      ARMORS.forEach((a, i) => {
        if (i === 0) return;
        const has = sv.armor >= i;
        row('🦺', a.name, `受けるダメージ -${Math.round(a.cut * 100)}%`, sv.armor === i ? '装備中' : '', a.price, () => (sv.armor = i), has);
      });
    } else if (this.shopTab === 'psy') {
      for (const [id, pw] of Object.entries(POWERS)) {
        const has = sv.powers.includes(id);
        const eq = sv.power === id;
        row(pw.icon, pw.name, `${pw.desc}（サイ ${pw.cost}）`, eq ? '装備中' : '', pw.price, () => {
          if (!sv.powers.includes(id)) sv.powers.push(id);
          sv.power = id;
        }, has ? (eq ? true : '装備する') : false);
      }
    }
  }

  startFromSetup() {
    $('sh-setup').hidden = true;
    this.opts.hero = ($('sh-hero').value || '').trim() || 'ミナ';
    try {
      localStorage.setItem('vrmviewer.shooterOpts', JSON.stringify(this.opts));
    } catch {
      /* ignore */
    }
    this.start();
  }

  // ----- lifecycle -----
  start() {
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    unlockAudio();
    if (this.g) this.cleanup();
    const u = c.hipsY() / 0.9;
    const root = new THREE.Group();
    c.scene.add(root);
    this.active = true;
    this.g = {
      u, root, t: 0, hp: 100, score: 0, kills: 0, combo: 0, comboT: 0, wave: 0, toSpawn: 0, spawnT: 0, waveState: 'intro', waveT: 0,
      pos: new THREE.Vector3(0, 0, 0), vy: 0, air: false, yaw: 0, pitch: 0.05, bodyYaw: 0, camPos: null,
      weapon: WEAPONS.pistol, ammo: {}, cool: 0, reloadT: 0, rollT: -1, rollDir: new THREE.Vector3(), rollCd: 0,
      enemies: [], bullets: [], tracers: [], pickups: [], crates: [], blasts: [], unlocked: ['pistol', 'dual'],
      hurtT: 0, shake: 0, over: false, overT: 0, lastLow: 0, sayCd: 0, boss: null, slow: 0,
      lock: null, lockTap: 0, paint: [], paintT: 0, painting: false, missiles: [], puffs: [], corpses: [], items: 2,
      pendingBoss: false, bossCount: 0,
      maxHp: 100, psy: 0, maxPsy: 100, psyPose: 0, psyShots: [], barrier: 0, barrierObj: null, slowEnemies: 0,
      gotExp: 0, gotMoney: 0, startLevel: this.save.level,
    };
    const g0 = this.g;
    g0.maxHp = g0.hp = this.maxHpOf();
    g0.maxPsy = this.maxPsyOf();
    g0.psy = g0.maxPsy * 0.5;
    g0.items = 2 + this.save.up.pills;
    for (const id of this.save.weapons) if (!g0.unlocked.includes(id)) g0.unlocked.push(id);
    for (const id of WEAPON_ORDER) this.g.ammo[id] = this.magOf(WEAPONS[id]);
    this.setWeapon('pistol', true);
    // arena: a ring on the floor and some crates for cover
    const map = this.opts.map;
    const ar = map ? Math.min(this.opts.arena || 30, (map.size / 2) * 0.92) : this.opts.arena || 13;
    this.g.R = ar * u;
    if (map) this.buildMap(map, u, root);
    // おさんぽの「その場で」から：その場の壁や台を、見えない障害物にする
    const ex = !map && c.obstacles ? c.obstacles() : null;
    if (ex) {
      this.g.R = Math.min(this.g.R, ex.R * u);
      for (const b of ex.boxes) {
        const grp = new THREE.Group();
        grp.position.set(b.x, 0, b.z);
        grp.userData = { half: Math.max(b.hx, b.hz), hx: b.hx, hz: b.hz, h: Math.min(b.h, 6) };
        root.add(grp);
        this.g.crates.push(grp);
      }
    }
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(this.g.R - 0.4 * u, this.g.R, 160),
      new THREE.MeshBasicMaterial({ color: 0xff5050, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    root.add(ring);
    const nCr = ex ? 0 : map ? 4 : Math.round(7 * (ar / 13) ** 2 * 0.6) || 7;
    for (let i = 0; i < nCr; i++) {
      const cr = makeCrate(u);
      const a = (i / nCr) * TAU + rand(-0.3, 0.3);
      const d = rand(3.5, Math.max(9, ar * 0.7)) * u;
      if (this.g.crates.some((o) => Math.abs(o.position.x - Math.cos(a) * d) < o.userData.hx + u && Math.abs(o.position.z - Math.sin(a) * d) < o.userData.hz + u)) continue;
      cr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      cr.rotation.y = rand(0, 0) ; // axis-aligned so collisions stay simple
      root.add(cr);
      this.g.crates.push(cr);
    }
    const story = this.opts.mode === 'story' ? CHAPTERS[this.opts.chapter] : null;
    c.prepareStage(story ? story.stage : this.opts.stage);
    if (map && c.clearStageNear) c.clearStageNear(this.g.R);
    vrm.scene.position.set(0, 0, 0);
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = false;
    this.savedFov = c.camera.fov;
    c.camera.fov = 60;
    c.camera.updateProjectionMatrix();
    c.controls.enabled = false;
    Object.assign(S, { move: 0, roll: -1, air: 0, reload: 0, dead: -1, cheer: 0, recoil: 0, recoilL: 0, flashT: 0, pitch: 0 });
    c.setMotion(SHOOTER_MOTION);
    document.body.classList.add('in-battle', 'in-shooter');
    $('sh-hud').hidden = false;
    $('sh-pad').hidden = false;
    $('sh-touch').hidden = false;
    $('sh-cross').hidden = false;
    $('sh-result').hidden = true;
    $('sh-name').textContent = c.playerName();
    const help = $('sh-help');
    help.hidden = false;
    clearTimeout(this._helpT);
    this._helpT = setTimeout(() => (help.hidden = true), 7000);
    this.renderHUD();
    music.play('battle');
    $('sh-next').hidden = true;
    $('sh-r-title').textContent = 'RESULT';
    if (story) {
      this.g.story = { ch: this.opts.chapter, wi: -1, preBossDone: false };
      this.g.waveState = 'talk';
      help.hidden = true;
      this.banner(story.title);
      setTimeout(() => {
        if (!this.g || !this.g.story) return;
        this.dialog(story.intro, () => {
          this.g.waveState = 'intro';
          this.g.waveT = 1.2;
          this.say(pick(LINES.start));
        });
      }, 900);
    } else {
      this.say(pick(LINES.start));
      this.banner('READY…');
    }
    $('sh-mute').textContent = isMuted() ? '🔇' : '🔊';
    this.g.waveT = 1.6;
  }

  // A map handed over by the host game: a top-down picture of where the hero stands, and its buildings / rocks as cover.
  // map = { img: dataURL, size: metres across the picture, boxes: [{ x, z, w, d, h, c }] } in metres, centred on the hero (1 m ≈ 1 u)
  buildMap(map, u, root) {
    const k = u * (map.scale || 1);
    const tex = new THREE.TextureLoader().load(map.img);
    tex.colorSpace = THREE.SRGBColorSpace;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(map.size * k, map.size * k), new THREE.MeshBasicMaterial({ map: tex }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.005 * u;
    root.add(ground);
    // beyond the picture: a wide floor in the picture's edge colour
    const far = new THREE.Mesh(new THREE.CircleGeometry(400 * u, 48), new THREE.MeshBasicMaterial({ color: map.edge == null ? 0x6a6a6a : map.edge }));
    far.rotation.x = -Math.PI / 2;
    far.position.y = -0.01 * u;
    root.add(far);
    const R = this.g.R;
    for (const b of map.boxes || []) {
      const x = b.x * k,
        z = b.z * k,
        hx = (b.w / 2) * k,
        hz = (b.d / 2) * k;
      if (Math.abs(x) - hx > R || Math.abs(z) - hz > R) continue;
      if (Math.abs(x) < hx + 1.2 * u && Math.abs(z) < hz + 1.2 * u) continue; // never box the hero in
      const h = Math.min(Math.max(b.h, 0.6), 6) * k;
      const grp = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: b.c == null ? 0x9a8a7a : b.c, roughness: 0.9, transparent: true, opacity: 0.82 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, h, hz * 2), mat);
      m.position.y = h / 2;
      grp.add(m);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x2a2420 }));
      edge.position.copy(m.position);
      grp.add(edge);
      grp.position.set(x, 0, z);
      grp.userData = { half: Math.max(hx, hz), hx, hz, h };
      root.add(grp);
      this.g.crates.push(grp);
    }
  }

  stop() {
    if (!this.active) return;
    const c = this.ctx;
    this.cleanup();
    this.active = false;
    music.stop();
    this.persist();
    document.body.classList.remove('sh-slowmo');
    const vrm = c.vrm();
    if (vrm) {
      vrm.scene.position.set(0, 0, 0);
      vrm.scene.rotation.y = c.baseRotY();
    }
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = true;
    c.camera.fov = this.savedFov || 30;
    c.camera.updateProjectionMatrix();
    c.controls.enabled = true;
    document.body.classList.remove('in-battle', 'in-shooter');
    for (const id of ['sh-hud', 'sh-pad', 'sh-touch', 'sh-cross', 'sh-result', 'sh-help', 'sh-boss', 'sh-say', 'sh-say2', 'sh-lockmark', 'sh-setup']) $(id).hidden = true;
    $('sh-paints').innerHTML = '';
    $('sh-arrows').innerHTML = '';
    c.restoreStage();
    c.onExit();
  }

  cleanup() {
    const g = this.g;
    if (!g) return;
    this.ctx.scene.remove(g.root);
    g.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    for (const b of g.bullets) this.removeObj(b.obj);
    for (const b of g.puffs) this.removeObj(b.obj);
    for (const e of g.enemies) if (e.partner) e.partner.dispose();
    for (const ps of g.psyShots) ps.ball.remove();
    for (const k of g.corpses) k.partner.dispose();
    this.ctx.fx.clear();
    this.g = null;
  }

  removeObj(o) {
    if (!o) return;
    o.parent && o.parent.remove(o);
    o.traverse((x) => {
      if (x.geometry) x.geometry.dispose();
      if (x.material) x.material.dispose();
    });
  }

  // ----- UI -----
  bindUI() {
    // movement stick
    const pad = $('sh-stick');
    const knob = $('sh-knob');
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
    const endStick = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      knob.style.transform = 'translate(-50%, -50%)';
      this.input.mx = this.input.my = 0;
    };
    pad.addEventListener('pointerup', endStick);
    pad.addEventListener('pointercancel', endStick);

    // aiming: drag anywhere (and on the fire button)
    const aimDrag = (el, onDown, onUp) => {
      const ptrs = new Map();
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        el.setPointerCapture && el.setPointerCapture(e.pointerId);
        onDown && onDown();
      });
      el.addEventListener('pointermove', (e) => {
        const p = ptrs.get(e.pointerId);
        if (!p || !this.g) return;
        if (this.g.lock) {
          // while locked on, a sideways flick switches target
          p.acc = (p.acc || 0) + (e.clientX - p.x);
          if (Math.abs(p.acc) > 60) {
            this.switchLock(Math.sign(p.acc));
            p.acc = 0;
          }
          p.x = e.clientX;
          p.y = e.clientY;
          return;
        }
        const k = 0.0055;
        this.g.yaw -= (e.clientX - p.x) * k;
        this.g.pitch = clamp(this.g.pitch - (e.clientY - p.y) * k, -0.55, 0.75);
        p.x = e.clientX;
        p.y = e.clientY;
      });
      const up = (e) => {
        if (!ptrs.delete(e.pointerId)) return;
        if (!ptrs.size) onUp && onUp();
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    };
    aimDrag($('sh-touch'));
    aimDrag(
      $('sh-fire'),
      () => (this.input.fire = true),
      () => (this.input.fire = false)
    );
    const tap = (id, fn) =>
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        fn();
      });
    tap('sh-jump', () => this.jump());
    tap('sh-roll', () => this.roll());
    tap('sh-reload', () => this.startReload(true));
    tap('sh-weapon', () => this.nextWeapon());
    tap('sh-lock', () => this.toggleLock());
    tap('sh-item', () => this.useItem());
    $('sh-start').addEventListener('click', () => this.startFromSetup());
    tap('sh-psybtn', () => this.usePower());
    document.querySelectorAll('#sh-mode .chip').forEach((c) =>
      c.addEventListener('click', () => {
        this.opts.mode = c.dataset.mode;
        this.renderMode();
      })
    );
    $('sh-talk').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.talkTap();
    });
    $('sh-talk-skip').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.talkEnd();
    });
    $('sh-next').addEventListener('click', () => {
      this.opts.chapter = Math.min(CHAPTERS.length - 1, this.opts.chapter + 1);
      this.start();
    });
    $('sh-psyname').addEventListener('click', () => this.nextPower());
    $('sh-open-shop').addEventListener('click', () => this.openShop());
    $('sh-r-shop').addEventListener('click', () => this.openShop());
    $('sh-shop-close').addEventListener('click', () => {
      $('sh-shop').hidden = true;
      if (!$('sh-setup').hidden) this.renderSetupInfo();
    });
    document.querySelectorAll('#sh-shop-tabs .chip').forEach((c) =>
      c.addEventListener('click', () => {
        this.shopTab = c.dataset.tab;
        this.renderShop();
      })
    );
    $('sh-setup-close').addEventListener('click', () => ($('sh-setup').hidden = true));
    $('sh-quit').addEventListener('click', () => this.stop());
    $('sh-mute').addEventListener('click', () => {
      setMuted(!isMuted());
      $('sh-mute').textContent = isMuted() ? '🔇' : '🔊';
    });
    $('sh-again').addEventListener('click', () => this.start());
    $('sh-r-setup').addEventListener('click', () => {
      this.stop();
      this.openSetup();
    });
    $('sh-end').addEventListener('click', () => this.stop());
  }

  say(text, sec = 2.2) {
    const el = $('sh-say');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => (el.hidden = true), sec * 1000);
    if (this.g) this.g.sayCd = 2.5;
  }

  sayBoss(text, sec = 2.4) {
    const el = $('sh-say2');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._say2T);
    this._say2T = setTimeout(() => (el.hidden = true), sec * 1000);
  }

  banner(text, cls = '') {
    const b = $('sh-banner');
    b.textContent = text;
    b.className = cls;
    b.hidden = false;
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
    clearTimeout(this._banT);
    this._banT = setTimeout(() => (b.hidden = true), 1600);
  }

  popText(pos, text, cls = '') {
    const v = pos.clone().project(this.ctx.camera);
    if (v.z > 1) return;
    const el = document.createElement('div');
    el.className = `sh-pop ${cls}`;
    el.textContent = text;
    el.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
    el.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
    document.body.append(el);
    setTimeout(() => el.remove(), 900);
  }

  renderHUD() {
    const g = this.g;
    if (!g) return;
    $('sh-hp').style.width = `${Math.max(0, (g.hp / g.maxHp) * 100)}%`;
    $('sh-hp').classList.toggle('low', g.hp <= g.maxHp * 0.3);
    $('sh-psy').style.width = `${(g.psy / g.maxPsy) * 100}%`;
    const pw = POWERS[this.save.power];
    $('sh-psybtn').firstChild.textContent = pw.icon;
    $('sh-psybtn').classList.toggle('off', g.psy < pw.cost);
    $('sh-psyname').textContent = `${pw.name}（${pw.cost}）`;
    $('sh-lv').textContent = `Lv.${this.save.level}`;
    $('sh-money').textContent = `${this.save.money.toLocaleString()}G`;
    $('sh-score').textContent = g.score.toLocaleString();
    $('sh-wave').textContent = g.story
      ? `第${g.story.ch + 1}話 ${Math.max(0, g.story.wi) + 1}/${CHAPTERS[g.story.ch].waves.length}`
      : g.wave ? `WAVE ${g.wave}` : 'READY';
    const left = g.enemies.length + g.toSpawn;
    $('sh-left').textContent = g.wave ? `のこり ${left}` : '';
    const w = g.weapon;
    $('sh-wname').textContent = w.name;
    $('sh-ammo').textContent = g.reloadT > 0 ? 'リロード中…' : `${g.ammo[w.id]} / ${this.magOf(w)}`;
    $('sh-ammo').classList.toggle('empty', g.ammo[w.id] === 0 && g.reloadT <= 0);
    $('sh-combo').textContent = g.combo >= 2 ? `${g.combo} COMBO ×${this.mult().toFixed(1)}` : '';
    $('sh-item').querySelector('span').textContent = `×${g.items}`;
    $('sh-item').classList.toggle('off', g.items === 0);
    $('sh-lock').classList.toggle('on', !!g.lock);
    if (g.boss) {
      $('sh-boss').hidden = false;
      $('sh-boss-name').textContent = g.boss.name || 'BOSS';
      $('sh-boss-hp').style.width = `${Math.max(0, (g.boss.hp / g.boss.maxHp) * 100)}%`;
    } else $('sh-boss').hidden = true;
  }

  mult() {
    return 1 + Math.min(this.g.combo - 1, 10) * 0.2;
  }

  // ----- player actions -----
  setWeapon(id, silent = false) {
    const g = this.g;
    g.weapon = WEAPONS[id];
    g.reloadT = 0;
    S.reload = 0;
    S.hold = g.weapon.hold;
    S.props = g.weapon.props;
    if (!silent) sfx.reload && sfx.reload(0.3);
    this.renderHUD();
  }

  nextWeapon() {
    const g = this.g;
    if (!g || g.over) return;
    const list = WEAPON_ORDER.filter((id) => g.unlocked.includes(id));
    const i = list.indexOf(g.weapon.id);
    this.setWeapon(list[(i + 1) % list.length]);
    this.popWeapon();
  }

  popWeapon() {
    const el = $('sh-wpop');
    el.textContent = this.g.weapon.name;
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(this._wpT);
    this._wpT = setTimeout(() => (el.hidden = true), 900);
  }

  startReload(manual = false) {
    const g = this.g;
    if (!g || g.over || g.reloadT > 0) return;
    if (g.ammo[g.weapon.id] >= this.magOf(g.weapon)) return;
    g.reloadT = this.reloadOf(g.weapon);
    sfx.reload && sfx.reload(0);
    if (!manual && g.sayCd <= 0 && Math.random() < 0.4) this.say(pick(LINES.reload), 1.2);
    this.renderHUD();
  }

  jump() {
    const g = this.g;
    if (!g || g.over || g.air || g.rollT >= 0) return;
    g.air = true;
    g.vy = 4.6 * g.u;
    sfx.jump();
  }

  roll() {
    const g = this.g;
    if (!g || g.over || g.air || g.rollT >= 0 || g.rollCd > 0) return;
    const { fwd, right } = this.camBasis();
    const d = new THREE.Vector3();
    if (Math.hypot(this.input.mx, this.input.my) > 0.2) d.addScaledVector(fwd, this.input.my).addScaledVector(right, this.input.mx);
    else d.copy(fwd);
    d.y = 0;
    d.normalize();
    g.rollDir.copy(d);
    g.rollT = 0;
    g.reloadT = g.reloadT > 0 ? g.reloadT : 0;
    sfx.dash();
  }

  // ----- story dialogue -----
  storyBossName() {
    return (this.opts.bossId && this.recTitles && this.recTitles.get(this.opts.bossId)) || 'ガードンMk-II';
  }

  dialog(lines, done) {
    const g = this.g;
    if (!g) return;
    g.talk = { lines, i: -1, done, chars: 0, text: '' };
    this.input.fire = false;
    this.input.mx = this.input.my = 0;
    $('sh-pad').hidden = true;
    $('sh-cross').hidden = true;
    $('sh-lockmark').hidden = true;
    $('sh-arrows').innerHTML = '';
    $('sh-paints').innerHTML = '';
    $('sh-talk').hidden = false;
    this.nextLine();
  }

  nextLine() {
    const g = this.g;
    const T = g.talk;
    T.i++;
    if (T.i >= T.lines.length) return this.talkEnd();
    const [who, face, text] = T.lines[T.i];
    const boss = this.storyBossName();
    const me = who === 'ME';
    const name = me ? this.opts.hero : who.replace('{BOSS}', boss);
    $('sh-talk-name').textContent = (me ? '' : face + ' ') + name;
    $('sh-talk').classList.toggle('me', me);
    T.text = text.replace(/\{ME\}/g, this.opts.hero).replace(/\{BOSS\}/g, boss);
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
    if (!g.over) {
      $('sh-pad').hidden = false;
      $('sh-cross').hidden = false;
    }
    done && done();
  }

  updateTalk(dt) {
    const T = this.g.talk;
    if (T.chars < T.text.length) {
      T.chars = Math.min(T.text.length, T.chars + dt * 32);
      $('sh-talk-text').textContent = T.text.slice(0, Math.floor(T.chars));
      if (T.chars >= T.text.length) S.talking = false;
    }
  }

  storyNextWave() {
    const g = this.g;
    const st = g.story;
    const ch = CHAPTERS[st.ch];
    const wi = st.wi + 1;
    const def = ch.waves[wi];
    if (def.boss && !st.preBossDone) {
      st.preBossDone = true;
      g.waveState = 'talk';
      this.dialog(ch.preBoss, () => this.storyNextWave());
      return;
    }
    st.wi = wi;
    g.wave = st.ch * 2 + wi + 1; // difficulty
    g.waveState = 'fight';
    g.toSpawn = def.n;
    g.spawnT = 0.3;
    g.storyTypes = def.types;
    if (def.boss) {
      if (def.boss === 'model' && this.opts.bossId) this.spawnModelBoss();
      else {
        const e = this.spawn(def.boss === 'model' ? 'boss' : def.boss);
        e.name = def.boss === 'model' ? this.storyBossName() : def.bossName;
        if (def.hpMul) e.hp = e.maxHp = Math.round(e.maxHp * def.hpMul);
        if (def.ice && e.parts.body) e.parts.body.material.color.set(0xa8ecff);
        if (def.cat && e.parts.body) {
          e.parts.body.material.color.set(0xffb05a);
          const earM = new THREE.MeshStandardMaterial({ color: 0xff9a40 });
          for (const x of [-0.55, 0.55]) {
            const ear = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 4), earM);
            ear.position.set(x, 1.85, 0.1);
            ear.rotation.z = -x * 0.5;
            e.obj.add(ear);
          }
        }
      }
      this.banner('BOSS!', 'red');
      music.play('boss');
      sfx.alarm();
    } else {
      this.banner(`WAVE ${wi + 1} / ${ch.waves.length}`);
      sfx.bell();
    }
    this.renderHUD();
  }

  storyFinish() {
    const g = this.g;
    const st = g.story;
    const ch = CHAPTERS[st.ch];
    g.waveState = 'done';
    S.cheer = 1;
    this.banner('CHAPTER CLEAR!', 'gold');
    music.jingle('clear', null);
    setTimeout(() => {
      if (this.g !== g) return;
      this.dialog(ch.outro, () => this.chapterClear());
    }, 1800);
  }

  chapterClear() {
    const g = this.g;
    const st = g.story;
    const last = st.ch === CHAPTERS.length - 1;
    this.gain(250 * (st.ch + 1), 400 * (st.ch + 1), null);
    this.save.storyCleared = Math.max(this.save.storyCleared || 0, st.ch + 1);
    this.persist();
    g.cleared = true;
    $('sh-pad').hidden = true;
    $('sh-cross').hidden = true;
    this.showResult();
    $('sh-r-title').textContent = last ? '🎉 THE END 🎉' : 'CHAPTER CLEAR';
    $('sh-next').hidden = last;
    if (last) $('sh-r-best').textContent = 'ぜんぶの話をクリア！ エンドレスモードでさらに腕をみがこう';
  }

  // ----- growth -----
  persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch {
      /* ignore */
    }
  }
  magOf(w) {
    return Math.max(1, Math.round(w.mag * (1 + 0.2 * this.save.up.mag)));
  }
  reloadOf(w) {
    return w.reload * (1 - 0.1 * this.save.up.reload);
  }
  dmgMul() {
    return (1 + 0.1 * this.save.up.dmg) * (1 + 0.02 * (this.save.level - 1));
  }
  maxHpOf() {
    return 100 + 15 * this.save.up.hp + 4 * (this.save.level - 1);
  }
  maxPsyOf() {
    return 100 + 20 * this.save.up.psy;
  }

  gain(exp, money, pos) {
    const g = this.g;
    const sv = this.save;
    sv.exp += exp;
    sv.money += money;
    g.gotExp += exp;
    g.gotMoney += money;
    if (pos && money) this.popText(pos.clone().setY(pos.y - 0.3 * g.u), `+${money}G`, 'coin');
    while (sv.exp >= expNeed(sv.level)) {
      sv.exp -= expNeed(sv.level);
      sv.level++;
      g.maxHp = this.maxHpOf();
      g.hp = g.maxHp;
      g.psy = g.maxPsy;
      this.banner(`LEVEL UP!  Lv.${sv.level}`, 'gold');
      sfx.levelUp();
      S.cheer = 1;
      this.say(pick(['レベルアップ！', '強くなった気がする！', 'まだまだ伸びるよ！']), 1.6);
      this.persist();
    }
    this.renderHUD();
  }

  // ----- psychic powers -----
  usePower() {
    const g = this.g;
    if (!g || g.over) return;
    const id = this.save.power;
    const pw = POWERS[id];
    if (!pw) return;
    if (g.psy < pw.cost) {
      sfx.empty();
      this.popText(g.pos.clone().setY(g.pos.y + 1.9 * g.u), 'サイが足りない…', 'low');
      return;
    }
    g.psy -= pw.cost;
    S.psy = 0.001;
    g.psyPose = 0.6;
    const u = g.u;
    const chest = g.pos.clone().setY(g.pos.y + 1.2 * u);
    sfx.psy();
    this.ctx.fx.spark(chest, 2, 'guard');
    if (id === 'shot') {
      const cp = Math.cos(g.pitch);
      let dir = new THREE.Vector3(Math.sin(g.yaw) * cp, Math.sin(g.pitch), Math.cos(g.yaw) * cp);
      if (g.lock) dir = this.targetPoint(g.lock).sub(chest).normalize();
      const ball = this.ctx.fx.ball(chest.clone().addScaledVector(dir, 0.4 * u), true);
      g.psyShots.push({ ball, dir, t: 0, hit: new Set() });
    } else if (id === 'heal') {
      g.hp = Math.min(g.maxHp, g.hp + 35);
      this.popText(chest.clone().setY(chest.y + 0.6 * u), '+35 HP', 'heal');
      for (let i = 0; i < 6; i++) setTimeout(() => this.g === g && this.ctx.fx.spark(chest.clone().add(new THREE.Vector3(rand(-0.4, 0.4), rand(-0.6, 0.6), rand(-0.4, 0.4)).multiplyScalar(u)), 1, 'guard'), i * 70);
    } else if (id === 'barrier') {
      g.barrier = 6;
      if (!g.barrierObj) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.9 * u, 24, 16),
          new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        g.root.add(m);
        g.barrierObj = m;
      }
      g.barrierObj.visible = true;
    } else if (id === 'slow') {
      g.slowEnemies = 5;
      document.body.classList.add('sh-slowmo');
    } else if (id === 'burst') {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.3 * u, 0.7 * u, 40), new THREE.MeshBasicMaterial({ color: 0xc080ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(g.pos).setY(0.4 * u);
      g.root.add(ring);
      g.blasts.push({ obj: ring, t: 0, life: 0.5, burst: true });
      g.shake = 1;
      for (const e of g.enemies.slice()) {
        if (e.dead) continue;
        const d = Math.hypot(e.obj.position.x - g.pos.x, e.obj.position.z - g.pos.z);
        if (d < 4.5 * u) {
          this.damageEnemy(e, 120 * this.dmgMul(), this.targetPoint(e));
          if (!e.isBoss && !e.dead) {
            const push = e.obj.position.clone().sub(g.pos).setY(0).normalize().multiplyScalar(2 * u);
            e.obj.position.add(push);
          }
        }
      }
      g.bullets = g.bullets.filter((b) => {
        if (b.obj.position.distanceTo(chest) < 4.5 * u) {
          this.ctx.scene.remove(b.obj);
          b.obj.material.dispose();
          return false;
        }
        return true;
      });
    }
    this.say(pw.name + '！', 1.0);
    this.renderHUD();
  }

  nextPower() {
    const own = Object.keys(POWERS).filter((id) => this.save.powers.includes(id));
    const i = own.indexOf(this.save.power);
    this.save.power = own[(i + 1) % own.length];
    this.persist();
    if (this.g) {
      this.popText(this.g.pos.clone().setY(this.g.pos.y + 1.9 * this.g.u), POWERS[this.save.power].name);
      this.renderHUD();
    }
  }

  updatePowers(dt) {
    const g = this.g;
    const u = g.u;
    if (!g.over) g.psy = Math.min(g.maxPsy, g.psy + dt * (2.5 + this.save.up.psy * 0.6));
    if (g.psyPose > 0) {
      g.psyPose -= dt;
      S.psy = clamp01(1 - g.psyPose / 0.6);
      if (g.psyPose <= 0) S.psy = 0;
    }
    if (g.barrier > 0) {
      g.barrier -= dt;
      g.barrierObj.position.copy(g.pos).setY(g.pos.y + 0.9 * u);
      g.barrierObj.material.opacity = 0.3 + Math.sin(g.t * 12) * 0.06 + (g.barrier < 1.5 && Math.sin(g.t * 30) > 0 ? -0.1 : 0);
      if (g.barrier <= 0) g.barrierObj.visible = false;
    }
    if (g.slowEnemies > 0) {
      g.slowEnemies -= dt;
      if (g.slowEnemies <= 0) document.body.classList.remove('sh-slowmo');
    }
    g.psyShots = g.psyShots.filter((ps) => {
      ps.t += dt;
      ps.ball.obj.position.addScaledVector(ps.dir, 14 * u * dt);
      const p = ps.ball.obj.position;
      for (const e of g.enemies) {
        if (e.dead || ps.hit.has(e)) continue;
        if (this.targetPoint(e).distanceTo(p) < e.r * u + 0.35 * u) {
          ps.hit.add(e);
          this.damageEnemy(e, 90 * this.dmgMul(), p.clone());
        }
      }
      if (ps.t > 1.6 || p.y < 0) {
        ps.ball.remove();
        return false;
      }
      return true;
    });
  }

  // ----- items -----
  useItem() {
    const g = this.g;
    if (!g || g.over || g.items <= 0 || g.hp >= g.maxHp) return;
    g.items--;
    g.hp = Math.min(g.maxHp, g.hp + 40);
    sfx.pickup();
    this.popText(g.pos.clone().setY(g.pos.y + 1.8 * g.u), '+40 HP', 'heal');
    if (g.sayCd <= 0) this.say(pick(LINES.item), 1.2);
    this.renderHUD();
  }

  // ----- lock-on -----
  targetPoint(e) {
    return e.obj.position.clone().setY(e.obj.position.y + e.cy);
  }

  relAngle(e) {
    const g = this.g;
    const p = e.obj.position;
    return wrapAng(Math.atan2(p.x - g.pos.x, p.z - g.pos.z) - g.yaw);
  }

  bestTarget(exclude = null) {
    const g = this.g;
    let best = null;
    let bestS = Infinity;
    for (const e of g.enemies) {
      if (e.dead || e === exclude) continue;
      const d = e.obj.position.distanceTo(g.pos) / g.u;
      const sc = Math.abs(this.relAngle(e)) * 6 + d * 0.3 - (e.isBoss ? 2 : 0);
      if (sc < bestS) {
        bestS = sc;
        best = e;
      }
    }
    return best;
  }

  toggleLock() {
    const g = this.g;
    if (!g || g.over) return;
    const now = g.t;
    if (g.lock && now - g.lockTap < 0.35) {
      g.lock = null; // double tap: release
      sfx.empty();
    } else if (!g.lock) {
      g.lock = this.bestTarget();
      if (g.lock) {
        sfx.lock();
        if (g.sayCd <= 0 && Math.random() < 0.4) this.say(pick(LINES.lock), 1.2);
      }
    } else this.switchLock(1);
    g.lockTap = now;
    this.renderHUD();
  }

  // dir > 0: the next target to the right on screen
  switchLock(dir) {
    const g = this.g;
    const list = g.enemies.filter((e) => !e.dead).sort((a, b) => this.relAngle(b) - this.relAngle(a)); // left→right
    if (!list.length) return;
    const i = list.indexOf(g.lock);
    const j = i < 0 ? 0 : (i + (dir > 0 ? 1 : -1) + list.length) % list.length;
    g.lock = list[j];
    sfx.lock();
    this.renderHUD();
  }

  updateLock(dt) {
    const g = this.g;
    if (g.lock && (g.lock.dead || !g.enemies.includes(g.lock))) {
      g.lock = this.bestTarget();
      this.renderHUD();
    }
    g.paint = g.paint.filter((e) => !e.dead);
    const mark = $('sh-lockmark');
    if (g.lock && !g.over) {
      // turn the view (and so the character) towards the target
      const t = this.targetPoint(g.lock);
      const c = g.camPos || this.ctx.camera.position;
      const yawT = Math.atan2(t.x - c.x, t.z - c.z);
      const pitchT = clamp(Math.atan2(t.y - c.y, Math.hypot(t.x - c.x, t.z - c.z)), -0.55, 0.75);
      const k = 1 - Math.exp(-dt * 9);
      g.yaw += wrapAng(yawT - g.yaw) * k;
      g.pitch += (pitchT - g.pitch) * k;
      const v = t.project(this.ctx.camera);
      if (v.z < 1) {
        mark.hidden = false;
        mark.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
        mark.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
        mark.classList.toggle('boss', !!g.lock.isBoss);
      } else mark.hidden = true;
    } else mark.hidden = true;
    // multi-lock markers
    const box = $('sh-paints');
    const counts = new Map();
    for (const e of g.paint) counts.set(e, (counts.get(e) || 0) + 1);
    let i = 0;
    for (const [e, n] of counts) {
      let el = box.children[i];
      if (!el) {
        el = document.createElement('div');
        el.className = 'sh-paint';
        box.append(el);
      }
      const v = this.targetPoint(e).project(this.ctx.camera);
      el.style.display = v.z < 1 ? '' : 'none';
      el.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
      el.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
      el.textContent = n > 1 ? `×${n}` : '';
      i++;
    }
    while (box.children.length > i) box.lastChild.remove();
  }

  paintCandidate() {
    const g = this.g;
    const cands = g.enemies.filter((e) => {
      if (e.dead) return false;
      const d = e.obj.position.distanceTo(g.pos) / g.u;
      return d < 24 && Math.abs(this.relAngle(e)) < 0.75;
    });
    if (g.lock && !g.lock.dead && !cands.includes(g.lock)) cands.push(g.lock);
    if (!cands.length) return null;
    const count = (e) => g.paint.filter((x) => x === e).length;
    cands.sort((a, b) => count(a) - count(b) || (b === g.lock) - (a === g.lock) || Math.abs(this.relAngle(a)) - Math.abs(this.relAngle(b)));
    return cands[0];
  }

  launchMissiles() {
    const g = this.g;
    const w = g.weapon;
    let targets = g.paint.slice();
    if (!targets.length) targets = [g.lock || null];
    const { fwd, right } = this.camBasis();
    let n = 0;
    for (const t of targets) {
      if (g.ammo[w.id] <= 0) break;
      g.ammo[w.id]--;
      const from = this.muzzle('right');
      const vel = fwd.clone().multiplyScalar(5 * g.u).add(new THREE.Vector3(0, rand(2.5, 4.5) * g.u, 0)).addScaledVector(right, rand(-3, 3) * g.u);
      const body = new THREE.Group();
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * g.u, 0.035 * g.u, 0.26 * g.u, 8), new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.4 }));
      m.rotation.x = Math.PI / 2;
      body.add(m);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035 * g.u, 0.08 * g.u, 8), new THREE.MeshStandardMaterial({ color: 0xd03030 }));
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 0.17 * g.u;
      body.add(tip);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.05 * g.u, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb040, blending: THREE.AdditiveBlending, transparent: true }));
      flame.position.z = -0.16 * g.u;
      body.add(flame);
      body.position.copy(from);
      body.visible = false;
      g.root.add(body);
      g.missiles.push({ obj: body, vel, target: t, t: 0, delay: n * 0.08, puffT: 0, dir: fwd.clone() });
      n++;
    }
    g.paint = [];
    if (n) {
      S.recoil = 1;
      S.flash = ['rightHand'];
      S.flashT = 0.08;
      sfx.missile();
      g.cool = w.rate;
      if (n >= 3 && g.sayCd <= 0) this.say(pick(LINES.multi), 1.2);
    }
    if (g.ammo[w.id] <= 0) this.startReload();
    this.renderHUD();
  }

  updateMissiles(dt) {
    const g = this.g;
    const u = g.u;
    const keep = [];
    for (const m of g.missiles) {
      if (m.delay > 0) {
        m.delay -= dt;
        m.obj.position.copy(this.muzzle('right'));
        if (m.delay <= 0) m.obj.visible = true;
        keep.push(m);
        continue;
      }
      m.obj.visible = true;
      m.t += dt;
      const p = m.obj.position;
      const alive = m.target && !m.target.dead;
      const speed = (11 + m.t * 6) * u;
      if (alive) {
        const want = this.targetPoint(m.target).sub(p).normalize().multiplyScalar(speed);
        m.vel.lerp(want, 1 - Math.exp(-dt * (m.t < 0.25 ? 2 : 6)));
      } else if (m.t > 0.3) m.vel.setLength(speed);
      p.addScaledVector(m.vel, dt);
      m.obj.lookAt(p.clone().add(m.vel));
      m.puffT -= dt;
      if (m.puffT <= 0) {
        m.puffT = 0.035;
        const s = this.ctx.fx.sprite(this.ctx.fx.glowGold, 0x999999, 0.18 * u, p);
        s.material.blending = THREE.NormalBlending;
        g.puffs.push({ obj: s, t: 0, life: 0.45 });
      }
      let boom = m.t > 4 || p.y <= 0.05 * u;
      for (const cr of g.crates) {
        if (Math.abs(p.x - cr.position.x) < cr.userData.hx && Math.abs(p.z - cr.position.z) < cr.userData.hz && p.y < cr.userData.h) boom = true;
      }
      let direct = null;
      for (const e of g.enemies) {
        if (!e.dead && this.targetPoint(e).distanceTo(p) < e.r * u + 0.2 * u) {
          direct = e;
          boom = true;
          break;
        }
      }
      if (boom) {
        this.explosion(p.clone(), 0.8);
        const pos = p.clone();
        for (const e of g.enemies.slice()) {
          if (e.dead) continue;
          const d = this.targetPoint(e).distanceTo(pos);
          if (e === direct) this.damageEnemy(e, WEAPONS.missile.dmg * this.dmgMul(), pos);
          else if (d < 1.7 * u + e.r * u) this.damageEnemy(e, 25 * this.dmgMul(), pos);
        }
        this.removeObj(m.obj);
      } else keep.push(m);
    }
    g.missiles = keep;
  }

  camBasis() {
    const y = this.g.yaw;
    const fwd = new THREE.Vector3(Math.sin(y), 0, Math.cos(y));
    const right = new THREE.Vector3(-Math.cos(y), 0, Math.sin(y));
    return { fwd, right };
  }

  // ----- update -----
  update(dt) {
    const g = this.g;
    if (!this.active || !g) return;
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    const u = g.u;
    if (g.slow > 0) {
      g.slow -= dt;
      dt *= 0.35;
    }
    g.t += dt;
    g.sayCd -= dt;
    g.comboT -= dt;
    if (g.comboT <= 0 && g.combo) {
      g.combo = 0;
      this.renderHUD();
    }

    if (g.talk || g.cleared) {
      if (g.talk) this.updateTalk(dt);
      S.move = 0;
      S.flashT = 0;
      vrm.scene.position.copy(g.pos);
      vrm.scene.rotation.y = this.ctx.baseRotY() + g.bodyYaw;
      this.updateFx(dt);
      this.updateCamera(dt, vrm);
      c.fx.update(dt);
      return;
    }
    this.updateLock(dt);
    this.updatePlayer(dt, vrm);
    this.updatePowers(dt);
    this.updateMissiles(dt);
    this.updateWaves(dt);
    const edt = g.slowEnemies > 0 ? dt * 0.3 : dt;
    this.updateEnemies(edt);
    this.updateBullets(edt);
    if (Math.floor(g.t * 4) !== Math.floor((g.t - dt) * 4)) this.renderHUD();
    this.updatePickups(dt);
    this.updateFx(dt);
    this.updateCamera(dt, vrm);
    this.updateArrows();
    S.flashT -= dt;
    S.recoil = Math.max(0, S.recoil - dt * 7);
    S.recoilL = Math.max(0, S.recoilL - dt * 7);
    if (S.cheer > 0) S.cheer = Math.max(0, S.cheer - dt / 1.4);
    if (g.hurtT > 0) {
      g.hurtT -= dt;
      $('sh-hurt').style.opacity = String(clamp01(g.hurtT / 0.4) * 0.8);
    }
    c.fx.update(dt);
    if (g.over) {
      g.overT += dt;
      S.dead = g.overT;
      if (g.overT > 2.2 && $('sh-result').hidden) this.showResult();
    }
  }

  updatePlayer(dt, vrm) {
    const g = this.g;
    const u = g.u;
    const { fwd, right } = this.camBasis();
    let move = new THREE.Vector3();
    if (!g.over) move.addScaledVector(fwd, this.input.my).addScaledVector(right, this.input.mx);
    const amt = Math.min(1, move.length());
    let speed = 3.4 * u * amt;
    if (g.rollT >= 0) {
      g.rollT += dt / 0.55;
      move.copy(g.rollDir);
      speed = (2.8 * u) / 0.55;
      if (g.rollT >= 1) {
        g.rollT = -1;
        g.rollCd = 0.15;
      }
    } else if (amt > 0.01) move.normalize();
    g.rollCd -= dt;
    if (!g.over) g.pos.addScaledVector(move, speed * dt);
    // jump
    if (g.air) {
      g.vy -= 12 * u * dt;
      g.pos.y += g.vy * dt;
      if (g.pos.y <= 0) {
        g.pos.y = 0;
        g.air = false;
        g.vy = 0;
        sfx.land();
      }
    }
    // keep inside the arena and out of crates
    const R = g.R - 0.6 * u;
    const d = Math.hypot(g.pos.x, g.pos.z);
    if (d > R) g.pos.multiplyScalar(R / d).setY(g.pos.y);
    const pr = 0.3 * u;
    for (const cr of g.crates) {
      const hw = cr.userData.hx + pr;
      const hd = cr.userData.hz + pr;
      const dx = g.pos.x - cr.position.x;
      const dz = g.pos.z - cr.position.z;
      if (Math.abs(dx) < hw && Math.abs(dz) < hd && g.pos.y < cr.userData.h) {
        const ox = hw - Math.abs(dx);
        const oz = hd - Math.abs(dz);
        if (g.pos.y > cr.userData.h - 0.25 * u && g.vy <= 0) {
          // landed on top of the crate
          g.pos.y = cr.userData.h;
          g.air = false;
          g.vy = 0;
        } else if (ox < oz) g.pos.x += Math.sign(dx || 1) * ox;
        else g.pos.z += Math.sign(dz || 1) * oz;
      }
    }
    // standing on a crate? fall off when leaving it
    if (!g.air && g.pos.y > 0) {
      const on = g.crates.some((cr) => Math.abs(g.pos.x - cr.position.x) < cr.userData.hx + pr * 0.5 && Math.abs(g.pos.z - cr.position.z) < cr.userData.hz + pr * 0.5);
      if (!on) {
        g.air = true;
        g.vy = 0;
      }
    }

    // body facing: the roll direction while rolling, otherwise where we aim
    const targetYaw = g.rollT >= 0 ? Math.atan2(g.rollDir.x, g.rollDir.z) : g.yaw;
    g.bodyYaw += wrapAng(targetYaw - g.bodyYaw) * (1 - Math.exp(-dt * (g.rollT >= 0 ? 30 : 16)));
    vrm.scene.position.copy(g.pos);
    vrm.scene.rotation.y = this.ctx.baseRotY() + g.bodyYaw;

    // pose inputs
    S.move = g.rollT >= 0 || g.over ? 0 : amt;
    if (amt > 0.01) S.mAng = wrapAng(Math.atan2(move.x, move.z) - g.bodyYaw);
    const back = Math.abs(S.mAng) > Math.PI / 2 + 0.25;
    S.phase += dt * 11 * amt * (back ? -1 : 1);
    S.roll = g.rollT;
    S.air = g.air ? Math.min(1, S.air + dt * 6) : Math.max(0, S.air - dt * 8);
    S.pitch = g.pitch;

    // weapon
    g.cool -= dt;
    if (g.reloadT > 0) {
      g.reloadT -= dt;
      S.reload = 1 - g.reloadT / this.reloadOf(g.weapon);
      if (g.reloadT <= 0) {
        g.reloadT = 0;
        S.reload = 0;
        g.ammo[g.weapon.id] = this.magOf(g.weapon);
        sfx.reload && sfx.reload(1);
        this.renderHUD();
      }
    }
    const canAct = !g.over && !(g.show > 0.3) && g.rollT < 0 && g.reloadT <= 0 && g.waveState !== 'intro';
    if (g.weapon.multi) {
      // hold to lock on to several targets, release to fire
      const w = g.weapon;
      if (this.input.fire && canAct) {
        g.painting = true;
        g.paintT -= dt;
        const cap = Math.min(w.multi, g.ammo[w.id]);
        if (g.ammo[w.id] === 0) this.startReload();
        else if (g.paintT <= 0 && g.paint.length < cap) {
          const t = this.paintCandidate();
          if (t) {
            g.paint.push(t);
            sfx.lock();
            g.paintT = 0.15;
          }
        }
      } else if (g.painting) {
        g.painting = false;
        if (canAct && g.cool <= 0) this.launchMissiles();
        else g.paint = [];
      }
    } else if (this.input.fire && canAct && g.cool <= 0) {
      if (g.ammo[g.weapon.id] > 0) this.fire();
      else {
        g.cool = 0.3;
        sfx.empty && sfx.empty();
        this.startReload();
      }
    }
  }

  muzzle(side) {
    const vrm = this.ctx.vrm();
    const node = vrm.humanoid.getNormalizedBoneNode(side === 'left' ? 'leftHand' : 'rightHand');
    const p = node ? node.getWorldPosition(new THREE.Vector3()) : this.g.pos.clone().setY(1.3 * this.g.u);
    const { fwd } = this.camBasis();
    return p.addScaledVector(fwd, (this.g.weapon.hold === 'rifle' ? 0.45 : 0.2) * this.g.u);
  }

  fire() {
    const g = this.g;
    const w = g.weapon;
    const c = this.ctx;
    g.cool = w.rate;
    g.ammo[w.id]--;
    let side = 'right';
    if (w.hold === 'dual') {
      g.dualSide = !g.dualSide;
      side = g.dualSide ? 'left' : 'right';
    }
    if (side === 'left') S.recoilL = 1;
    else S.recoil = 1;
    S.flash = [side === 'left' ? 'leftHand' : 'rightHand'];
    S.flashT = 0.05;
    sfx.shot && sfx.shot(w.snd);
    g.shake = Math.max(g.shake, w.id === 'shotgun' ? 0.5 : 0.15);
    // aim ray from the camera through the crosshair, with a little aim assist
    // aim from where the camera sits, along the aim angles (not the camera object: other code may touch it)
    const origin = (g.camPos || c.camera.position).clone();
    const cp = Math.cos(g.pitch);
    const dir = new THREE.Vector3(Math.sin(g.yaw) * cp, Math.sin(g.pitch), Math.cos(g.yaw) * cp);
    const assist = g.lock ? null : this.assistTarget(origin, dir);
    if (g.lock) dir.copy(this.targetPoint(g.lock).sub(origin).normalize());
    if (assist) {
      // nudge the view towards the target
      const to = assist.obj.position.clone().setY(assist.obj.position.y + assist.cy).sub(origin).normalize();
      dir.copy(to);
      const yawTo = Math.atan2(to.x, to.z);
      g.yaw += wrapAng(yawTo - g.yaw) * 0.08;
    }
    const from = this.muzzle(side);
    for (let i = 0; i < w.pellets; i++) {
      const d = dir.clone();
      d.x += rand(-w.spread, w.spread);
      d.y += rand(-w.spread, w.spread) * 0.7;
      d.z += rand(-w.spread, w.spread);
      d.normalize();
      const hit = this.raycast(origin, d);
      this.tracer(from, hit.point);
      if (hit.enemy) this.damageEnemy(hit.enemy, w.dmg * this.dmgMul(), hit.point);
      else if (hit.solid && i % 3 === 0) c.fx.spark(hit.point, 1, 'guard');
    }
    if (g.ammo[w.id] === 0) this.startReload();
    this.renderHUD();
  }

  assistTarget(origin, dir) {
    let best = null;
    let bestA = 0.11;
    for (const e of this.g.enemies) {
      if (e.dead) continue;
      const to = e.obj.position.clone().setY(e.obj.position.y + e.cy).sub(origin);
      const dist = to.length();
      const a = to.normalize().angleTo(dir) - Math.atan((e.r * this.g.u) / dist);
      if (a < bestA) {
        bestA = a;
        best = e;
      }
    }
    return best;
  }

  raycast(origin, dir) {
    const g = this.g;
    const u = g.u;
    let tMax = 40 * u;
    let enemy = null;
    let solid = false;
    // floor
    if (dir.y < -1e-4) {
      const tf = -origin.y / dir.y;
      if (tf > 0 && tf < tMax) {
        tMax = tf;
        solid = true;
      }
    }
    const ray = new THREE.Ray(origin, dir);
    const box = new THREE.Box3();
    const hitP = new THREE.Vector3();
    for (const cr of g.crates) {
      box.min.set(cr.position.x - cr.userData.hx, 0, cr.position.z - cr.userData.hz);
      box.max.set(cr.position.x + cr.userData.hx, cr.userData.h, cr.position.z + cr.userData.hz);
      if (ray.intersectBox(box, hitP)) {
        const t = hitP.distanceTo(origin);
        if (t < tMax && t > 0.5 * u) {
          tMax = t;
          solid = true;
          enemy = null;
        }
      }
    }
    const sphere = new THREE.Sphere();
    for (const e of g.enemies) {
      if (e.dead) continue;
      sphere.center.copy(e.obj.position).setY(e.obj.position.y + e.cy);
      sphere.radius = e.r * u * 1.15;
      if (ray.intersectSphere(sphere, hitP)) {
        const t = hitP.distanceTo(origin);
        if (t < tMax) {
          tMax = t;
          enemy = e;
        }
      }
    }
    return { point: origin.clone().addScaledVector(dir, tMax), enemy, solid: solid && !enemy };
  }

  tracer(from, to) {
    const g = this.g;
    const len = from.distanceTo(to);
    if (len < 0.01) return;
    const mat = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * g.u, 0.012 * g.u, 1, 5, 1, true), mat);
    m.scale.y = len;
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    g.root.add(m);
    g.tracers.push({ obj: m, t: 0, life: 0.07 });
  }

  // ----- waves -----
  updateWaves(dt) {
    const g = this.g;
    if (g.over) return;
    if (g.waveState === 'intro' || g.waveState === 'break') {
      g.waveT -= dt;
      if (g.waveT <= 0) {
        if (g.story) this.storyNextWave();
        else this.beginWave(g.wave + 1);
      }
      return;
    }
    if (g.waveState === 'talk' || g.waveState === 'done') return;
    // spawning
    const alive = g.enemies.length;
    const maxAlive = Math.min(8, 2 + g.wave);
    g.spawnT -= dt;
    if (g.toSpawn > 0 && alive < maxAlive && g.spawnT <= 0) {
      g.spawnT = rand(0.6, 1.4);
      g.toSpawn--;
      this.spawn(this.pickType());
      this.renderHUD();
    }
    if (g.toSpawn === 0 && alive === 0 && !g.pendingBoss) {
      if (g.story && g.story.wi >= CHAPTERS[g.story.ch].waves.length - 1) {
        this.storyFinish();
        return;
      }
      g.waveState = 'break';
      g.waveT = 3.2;
      g.hp = Math.min(g.maxHp, g.hp + 20);
      this.banner('WAVE CLEAR!', 'gold');
      music.jingle('clear', 'battle');
      S.cheer = 1;
      this.say(pick(LINES.clear));
      // new weapons
      for (const id of WEAPON_ORDER) {
        const w = WEAPONS[id];
        if (!g.unlocked.includes(id) && g.wave + 1 >= w.unlock) {
          g.unlocked.push(id);
          setTimeout(() => {
            if (this.g !== g) return;
            this.banner(`NEW WEAPON：${w.name}`, 'gold');
            this.say(pick(LINES.weapon));
            this.setWeapon(id);
            this.popWeapon();
          }, 1500);
        }
      }
      this.renderHUD();
    }
  }

  beginWave(n) {
    const g = this.g;
    g.wave = n;
    g.waveState = 'fight';
    g.toSpawn = 3 + n * 2;
    g.spawnT = 0.3;
    if (n % 5 === 0) {
      g.toSpawn = 2 + n;
      const order = this.opts.bossId ? ['model', 'blob', 'boss'] : ['boss', 'blob'];
      const kind = order[g.bossCount % order.length];
      g.bossCount++;
      if (kind === 'model') this.spawnModelBoss();
      else this.spawn(kind);
      this.banner(`WAVE ${n}  BOSS!`, 'red');
      music.play('boss');
      sfx.alarm && sfx.alarm();
      setTimeout(() => this.g === g && this.say(pick(LINES.boss)), 900);
    } else {
      this.banner(`WAVE ${n}`);
      sfx.bell();
    }
    this.renderHUD();
  }

  pickType() {
    if (this.g.story && this.g.storyTypes) return pick(this.g.storyTypes);
    const w = this.g.wave;
    const pool = ['drone', 'drone'];
    if (w >= 2) pool.push('walker', 'walker');
    if (w >= 3) pool.push('bomber');
    if (w >= 6) pool.push('bomber', 'walker');
    return pick(pool);
  }

  spawnPoint() {
    const g = this.g;
    const u = g.u;
    const p = new THREE.Vector3();
    const R = g.R || 13 * u;
    for (let i = 0; i < 16; i++) {
      const a = rand(0, TAU);
      const r = rand(0.55, 0.92) * R;
      p.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      // not inside cover, not on top of the player, and not too far away in a big arena
      if (g.crates.some((cr) => Math.abs(p.x - cr.position.x) < cr.userData.hx + 0.6 * u && Math.abs(p.z - cr.position.z) < cr.userData.hz + 0.6 * u)) continue;
      const dp = p.distanceTo(g.pos);
      if (dp > 7 * u && dp < Math.max(14, R / u * 0.9) * u) break;
    }
    return p;
  }

  spawn(type, at = null) {
    const g = this.g;
    const u = g.u;
    const def = ENEMY[type];
    const { g: obj, parts, mats } = makeEnemyMesh(type, u);
    // spawn away from the player
    const p = at ? at.clone() : this.spawnPoint();
    const baseY = rand(def.y[0], def.y[1]) * u;
    p.y = type === 'drone' || type === 'boss' ? baseY + 2 * u : 0;
    obj.position.copy(p);
    g.root.add(obj);
    const scaleHp = 1 + (g.wave - 1) * 0.08;
    const isBoss = type === 'boss' || type === 'blob';
    const hp = isBoss ? def.hp + g.wave * 60 : Math.round(def.hp * scaleHp);
    const e = {
      type, obj, parts, mats, hp, maxHp: hp, r: def.r, score: def.score, t: rand(0, 5), baseY, isBoss,
      cy: type === 'walker' ? 1.05 * u : type === 'bomber' ? 0.26 * u : type === 'blob' ? 0.95 * u : type === 'slime' ? 0.32 * u : 0,
      cd: rand(2.0, 3.5), flashT: 0, strafe: Math.random() < 0.5 ? 1 : -1, wind: 0, dead: false,
      summonT: 6, splits: 0, hitCd: 0,
      name: type === 'boss' ? 'ギガ・ドローン' : type === 'blob' ? 'バイオスライム' : '',
    };
    g.enemies.push(e);
    if (isBoss) g.boss = e;
    this.ctx.fx.spark(p.clone().setY(p.y + e.cy), 2, 'guard');
    sfx.pop();
    return e;
  }

  // a boss made from one of the user's models
  async spawnModelBoss() {
    const g = this.g;
    const rec = this.opts.bossId;
    g.pendingBoss = true;
    let partner = null;
    try {
      partner = await this.ctx.loadBoss(rec);
    } catch (err) {
      console.warn('boss model', err);
    }
    if (this.g !== g) {
      if (partner) partner.dispose();
      return;
    }
    g.pendingBoss = false;
    if (!partner || !partner.vrm) {
      this.spawn('boss');
      return;
    }
    const u = g.u;
    const bu = (partner.hipsRest ? partner.hipsRest.y : 0.9) / 0.9;
    const obj = partner.vrm.scene;
    obj.position.copy(this.spawnPoint());
    const hp = ENEMY.model.hp + g.wave * 70;
    const e = {
      type: 'model', obj, parts: {}, mats: [], hp, maxHp: hp, r: (0.5 * bu) / u, score: ENEMY.model.score, t: 0, baseY: 0, isBoss: true,
      cy: 1.05 * bu, bu, partner, rotBase: partner.baseRotY, dead: false, flashT: 0, strafe: 1, hitCd: 0,
      state: 'taunt', stT: 1.6, stE: 0, fireT: 0, hand: 0, spoke: false,
      name: partner.rec ? partner.rec.title || partner.rec.fileName : 'BOSS',
    };
    partner.setMotion(this.ctx.motion('peace'), true);
    g.enemies.push(e);
    g.boss = e;
    this.ctx.fx.spark(this.targetPoint(e), 3, 'guard');
    sfx.pop();
    this.sayBoss(pick(BOSS_LINES.start));
    this.renderHUD();
  }

  bossEnter(e, state, dur, motionId) {
    e.state = state;
    e.stT = dur;
    e.stE = 0;
    e.fireT = 0.2;
    e.fired = false;
    if (motionId) e.partner.setMotion(this.ctx.motion(motionId), true);
  }

  updateModelBoss(e, dt, to, dist, chest) {
    const g = this.g;
    const u = g.u;
    const o = e.obj;
    e.stT -= dt;
    e.stE += dt;
    const face = (dir) => (o.rotation.y = e.rotBase + Math.atan2(dir.x, dir.z));
    const hand = (side) => {
      const n = e.partner.vrm.humanoid.getNormalizedBoneNode(side ? 'leftHand' : 'rightHand');
      return n ? n.getWorldPosition(new THREE.Vector3()) : this.targetPoint(e);
    };
    if (e.state === 'move') {
      const want = 7 * u;
      const side = new THREE.Vector3(-to.z, 0, to.x).multiplyScalar(e.strafe);
      const v = to.clone().multiplyScalar(clamp((dist - want) / u, -1, 1) * 2.4 * u).addScaledVector(side, 2.6 * u);
      o.position.addScaledVector(v, dt);
      face(v);
      if (Math.random() < dt * 0.4) e.strafe *= -1;
      if (e.stT <= 0) {
        const r = Math.random();
        if (r < 0.45) this.bossEnter(e, 'gun', 2.0, 'gun2');
        else if (r < 0.75) this.bossEnter(e, 'ball', 1.1, 'f_fireball');
        else if (r < 0.9) this.bossEnter(e, 'dash', 0.5, 'b_step');
        else this.bossEnter(e, 'taunt', 1.4, 'peace');
      }
    } else {
      face(to);
      if (e.state === 'gun') {
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = Math.max(0.14, 0.24 - g.wave * 0.004);
          e.hand = 1 - e.hand;
          const aim = chest.clone().add(new THREE.Vector3(rand(-0.4, 0.4), rand(-0.3, 0.2), rand(-0.4, 0.4)).multiplyScalar(u));
          this.enemyShot(hand(e.hand), aim, 6 * u, 6);
        }
      } else if (e.state === 'ball' && !e.fired && e.stE > 0.32) {
        e.fired = true;
        const from = hand(0).lerp(hand(1), 0.5);
        this.enemyShot(from, chest, 4.2 * u, 16, true, { size: 0.8, color: 0x80d0ff });
        sfx.fireball();
      } else if (e.state === 'dash') {
        const side = new THREE.Vector3(-to.z, 0, to.x).multiplyScalar(e.strafe);
        o.position.addScaledVector(side, 7 * u * dt);
      } else if (e.state === 'taunt' && !e.spoke) {
        e.spoke = true;
        if (Math.random() < 0.6) this.sayBoss(pick(BOSS_LINES.taunt));
      }
      if (e.stT <= 0) {
        e.spoke = false;
        this.bossEnter(e, 'move', rand(1.2, 2.2), 'run');
      }
    }
    // stay in the arena
    const d = Math.hypot(o.position.x, o.position.z);
    if (d > this.g.R - u) o.position.multiplyScalar((this.g.R - u) / d);
    o.position.y = 0;
  }

  updateEnemies(dt) {
    const g = this.g;
    const u = g.u;
    const pl = g.pos;
    const chest = pl.clone().setY(pl.y + 1.15 * u);
    for (const e of g.enemies) {
      e.t += dt;
      const o = e.obj;
      const to = new THREE.Vector3(pl.x - o.position.x, 0, pl.z - o.position.z);
      const dist = to.length();
      if (dist > 1e-3) to.divideScalar(dist);
      if (!e.partner) o.rotation.y = Math.atan2(to.x, to.z);
      e.hitCd -= dt;
      if (e.partner) {
        const head = this.ctx.vrm().humanoid.getNormalizedBoneNode('head');
        e.partner.update(dt, { lookTarget: head });
      }
      // hit flash
      if (e.flashT > 0) {
        e.flashT -= dt;
        const k = Math.max(0, e.flashT / 0.08);
        for (const m of e.mats) {
          m.emissive.setRGB(k, k, k);
        }
      }
      if (g.over) continue;
      if (e.type === 'model') this.updateModelBoss(e, dt, to, dist, chest);
      else if (e.type === 'blob' || e.type === 'slime') this.updateBlob(e, dt, to, dist, chest);
      else if (e.type === 'drone' || e.type === 'boss') {
        if (e.parts.rotors) e.parts.rotors.rotation.y += dt * 25;
        // descend into the arena, then keep a distance and circle
        const wantD = e.type === 'boss' ? 8 * u : 6.5 * u;
        const side = new THREE.Vector3(-to.z, 0, to.x).multiplyScalar(e.strafe);
        const v = new THREE.Vector3();
        v.addScaledVector(to, clamp((dist - wantD) / u, -1, 1) * 1.6 * u);
        v.addScaledVector(side, (e.type === 'boss' ? 0.8 : 1.4) * u);
        o.position.addScaledVector(v, dt);
        o.position.y += (e.baseY + Math.sin(e.t * 1.7) * 0.25 * u - o.position.y) * Math.min(1, dt * 1.5);
        if (Math.random() < dt * 0.25) e.strafe *= -1;
        e.cd -= dt;
        if (e.cd <= 0 && dist < 16 * u) {
          if (e.type === 'boss') this.bossAttack(e, chest);
          else {
            e.cd = rand(2.6, 4.0) / (1 + g.wave * 0.05);
            // not perfectly accurate: moving (or rolling) gets you out of the way
            const aim = chest.clone().add(new THREE.Vector3(rand(-0.35, 0.35), rand(-0.3, 0.2), rand(-0.35, 0.35)).multiplyScalar(u));
            this.enemyShot(o.position.clone(), aim, 4.6 * u, 6);
          }
        }
        if (e.type === 'boss') {
          e.summonT -= dt;
          if (e.summonT <= 0) {
            e.summonT = 9;
            this.spawn('bomber');
            this.spawn('bomber');
          }
        }
      } else if (e.type === 'walker') {
        const legs = e.parts.legs;
        const arms = e.parts.arms;
        if (e.wind > 0) {
          e.wind -= dt;
          arms[0].rotation.x = arms[1].rotation.x = -2.2 * (1 - e.wind / 0.55);
          if (e.wind <= 0) {
            arms[0].rotation.x = arms[1].rotation.x = 0.4;
            if (dist < 1.6 * u && Math.abs(pl.y) < 0.8 * u && g.rollT < 0) this.hurt(14, o.position);
            e.cd = 1.2;
          }
        } else {
          const sp = 1.25 * u * (1 + g.wave * 0.03);
          if (dist > 1.0 * u) o.position.addScaledVector(to, sp * dt);
          const sw = Math.sin(e.t * 7) * 0.5;
          legs[0].rotation.x = sw;
          legs[1].rotation.x = -sw;
          arms[0].rotation.x = -sw * 0.6;
          arms[1].rotation.x = sw * 0.6;
          e.cd -= dt;
          if (dist < 1.3 * u && e.cd <= 0) {
            e.wind = 0.55;
            sfx.whoosh(1);
          }
        }
      } else if (e.type === 'bomber') {
        const sp = 3.3 * u;
        o.position.addScaledVector(to, sp * dt);
        e.parts.ball.rotation.x += dt * 12;
        const blink = Math.sin(e.t * (dist < 3 * u ? 30 : 10)) > 0;
        e.parts.eye.material.emissiveIntensity = blink ? 2.5 : 0.3;
        if (dist < 0.9 * u) this.killEnemy(e, true, false);
      }
      // stay out of crates (ground enemies)
      if (e.type !== 'drone' && e.type !== 'boss' && !e.jump) {
        for (const cr of g.crates) {
          const hw = cr.userData.hx + e.r * u;
          const hd = cr.userData.hz + e.r * u;
          const dx = o.position.x - cr.position.x;
          const dz = o.position.z - cr.position.z;
          if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
            const ox = hw - Math.abs(dx);
            const oz = hd - Math.abs(dz);
            if (ox < oz) o.position.x += Math.sign(dx || 1) * ox;
            else o.position.z += Math.sign(dz || 1) * oz;
          }
        }
      }
      // hp bar
      if (e.hp < e.maxHp && !e.isBoss) this.hpBar(e);
    }
    // defeated model bosses lie there for a moment
    g.corpses = g.corpses.filter((k) => {
      k.t += dt;
      k.partner.update(dt, {});
      if (k.t > 3.5) {
        k.partner.dispose();
        return false;
      }
      return true;
    });
    const before = g.enemies.length;
    g.enemies = g.enemies.filter((e) => !e.dead);
    if (g.enemies.length !== before) this.renderHUD();
  }

  updateBlob(e, dt, to, dist, chest) {
    const g = this.g;
    const u = g.u;
    const o = e.obj;
    const big = e.type === 'blob';
    const body = e.parts.body;
    for (const pu of e.parts.pupils) pu.position.x = Math.sign(pu.position.x) * 0.36 * (big ? 1 : 0.34) + Math.sin(e.t * 9 + pu.position.x) * 0.04;
    if (e.jump) {
      const J = e.jump;
      J.t += dt;
      const k = Math.min(1, J.t / J.dur);
      o.position.lerpVectors(J.from, J.to, k);
      o.position.y = Math.sin(k * Math.PI) * J.h;
      body.scale.set(0.85, 1.2, 0.85);
      if (k >= 1) {
        e.jump = null;
        o.position.y = 0;
        e.squash = 0.4;
        if (big) {
          // landing shockwave
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.2 * u, 0.5 * u, 32),
            new THREE.MeshBasicMaterial({ color: 0x8aff80, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.copy(o.position).setY(0.05 * u);
          g.root.add(ring);
          g.blasts.push({ obj: ring, t: 0, life: 0.5, ring: true });
          g.shake = Math.max(g.shake, 1);
          sfx.explode(1.5);
          if (Math.hypot(g.pos.x - o.position.x, g.pos.z - o.position.z) < 3 * u && g.pos.y < 0.5 * u && g.rollT < 0) this.hurt(16, o.position);
        }
      }
      return;
    }
    e.squash = Math.max(0, (e.squash || 0) - dt * 2);
    const wob = Math.sin(e.t * 6) * 0.05;
    body.scale.set(1 + wob + e.squash * 0.4, 0.85 - wob - e.squash * 0.5, 1 + wob + e.squash * 0.4);
    if (!big) {
      o.position.addScaledVector(to, 1.7 * u * dt);
      o.position.y = Math.abs(Math.sin(e.t * 7)) * 0.15 * u;
      if (dist < 0.65 * u && e.hitCd <= 0 && g.pos.y < 0.6 * u && g.rollT < 0) {
        e.hitCd = 1;
        this.hurt(6, o.position);
      }
      return;
    }
    e.cd -= dt;
    o.position.addScaledVector(to, 0.6 * u * dt);
    if (e.cd <= 0) {
      if (Math.random() < 0.5) {
        e.jump = { t: 0, dur: 1.1, h: 3 * u, from: o.position.clone(), to: new THREE.Vector3(g.pos.x, 0, g.pos.z) };
        sfx.jump();
        e.cd = 2.6;
      } else {
        // spit acid globs in an arc
        for (let i = 0; i < 5; i++) {
          const tgt = new THREE.Vector3(g.pos.x + rand(-1.5, 1.5) * u, 0, g.pos.z + rand(-1.5, 1.5) * u);
          this.enemyShot(this.targetPoint(e).add(new THREE.Vector3(0, 0.6 * u, 0)), tgt, 5 * u, 8, true, { lob: true, color: 0x9cff60, size: 0.45 });
        }
        sfx.fireball();
        e.cd = 2.2;
      }
    }
    // split into small slimes as it gets hurt
    const th = e.hp / e.maxHp;
    while (e.splits < 2 && th < (e.splits === 0 ? 0.66 : 0.33)) {
      e.splits++;
      for (let i = 0; i < 3; i++) {
        const a = rand(0, TAU);
        this.spawn('slime', o.position.clone().add(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(1.6 * u)));
      }
      this.say('分裂した！？', 1.4);
    }
  }

  bossAttack(e, chest) {
    const g = this.g;
    const u = g.u;
    e.pattern = ((e.pattern || 0) + 1) % 3;
    const from = e.obj.position.clone().setY(e.obj.position.y - 0.3 * u);
    if (e.pattern === 0) {
      // ring burst
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        const target = from.clone().add(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(10 * u)).setY(chest.y);
        this.enemyShot(from, target, 4 * u, 12, true);
      }
      e.cd = 2.6;
    } else {
      // aimed spread
      const base = chest.clone().sub(from);
      const n = e.pattern === 1 ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * 0.22;
        const d = base.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
        this.enemyShot(from, from.clone().add(d), 6 * u, 12, true);
      }
      e.cd = 1.7;
    }
    sfx.fireball();
  }

  enemyShot(from, target, speed, dmg, big = false, o = {}) {
    const g = this.g;
    let vel;
    const grav = o.lob ? 9 * g.u : 0;
    if (o.lob) {
      const T = Math.max(0.6, from.distanceTo(target) / speed);
      vel = target.clone().sub(from).divideScalar(T);
      vel.y += 0.5 * grav * T;
    } else vel = target.clone().sub(from).normalize().multiplyScalar(speed);
    const s = this.ctx.fx.sprite(this.ctx.fx.glowGold, o.color || (big ? 0xff50e0 : 0xff7030), (o.size || (big ? 0.45 : 0.32)) * g.u, from);
    g.bullets.push({ obj: s, vel, dmg, t: 0, grav });
    if (!big) sfx.enemyShot && sfx.enemyShot();
  }

  updateBullets(dt) {
    const g = this.g;
    const u = g.u;
    const chest = g.pos.clone().setY(g.pos.y + 1.1 * u);
    const keep = [];
    for (const b of g.bullets) {
      b.t += dt;
      if (b.grav) b.vel.y -= b.grav * dt;
      b.obj.position.addScaledVector(b.vel, dt);
      const p = b.obj.position;
      let gone = b.t > 6 || p.y < 0;
      for (const cr of g.crates) {
        if (Math.abs(p.x - cr.position.x) < cr.userData.hx && Math.abs(p.z - cr.position.z) < cr.userData.hz && p.y < cr.userData.h) gone = true;
      }
      // the body is a capsule from the feet to the head
      const dxz = Math.hypot(p.x - chest.x, p.z - chest.z);
      if (!gone && !g.over && dxz < 0.32 * u && p.y > g.pos.y && p.y < g.pos.y + 1.6 * u) {
        if (g.rollT >= 0) {
          if (!b.dodged) {
            b.dodged = true;
            if (g.sayCd <= 0 && Math.random() < 0.3) this.say(pick(LINES.dodge), 1);
          }
        } else {
          this.hurt(b.dmg, p.clone().sub(b.vel));
          gone = true;
        }
      }
      if (gone && b.grav && p.y < 0.1) this.ctx.fx.spark(p.clone().setY(0.05), 1, 'guard');
      if (gone) {
        this.ctx.scene.remove(b.obj);
        b.obj.material.dispose();
      } else keep.push(b);
    }
    g.bullets = keep;
  }

  hurt(dmg, fromPos) {
    const g = this.g;
    if (g.over) return;
    if (g.barrier > 0) {
      this.ctx.fx.spark(g.pos.clone().setY(g.pos.y + 1.1 * g.u), 1, 'guard');
      sfx.guard();
      return;
    }
    dmg *= 1 - ARMORS[this.save.armor].cut;
    dmg = bdmg(dmg, true);
    g.hp -= dmg;
    g.hurtT = 0.45;
    g.shake = Math.max(g.shake, 0.6);
    g.combo = 0;
    sfx.hit(1);
    this.ctx.react('hit', 0.45);
    // which side was it?
    if (fromPos) {
      const a = wrapAng(Math.atan2(fromPos.x - g.pos.x, fromPos.z - g.pos.z) - g.yaw);
      const el = $('sh-dir');
      el.style.transform = `translate(-50%, -50%) rotate(${-a}rad)`;
      el.classList.remove('show');
      void el.offsetWidth;
      el.classList.add('show');
    }
    if (g.hp <= 0) {
      g.hp = 0;
      this.gameOver();
    } else if (g.hp <= g.maxHp * 0.3 && g.t - g.lastLow > 8) {
      g.lastLow = g.t;
      this.say(pick(LINES.low));
    } else if (g.sayCd <= 0 && Math.random() < 0.35) this.say(pick(LINES.hurt), 1.2);
    this.renderHUD();
  }

  damageEnemy(e, dmg, point) {
    if (e.dead) return;
    dmg = bdmg(dmg, false);
    e.hp -= dmg;
    e.flashT = 0.08;
    if (e.partner && e.hp > 0) {
      if (e.reactCd === undefined || e.reactCd < this.g.t) {
        e.partner.react('hit', 0.35);
        e.reactCd = this.g.t + 0.45;
      }
      if (!e.hurtSaid && e.hp < e.maxHp * 0.5) {
        e.hurtSaid = true;
        this.sayBoss(pick(BOSS_LINES.hurt));
      }
      if (e.state === 'move' && Math.random() < 0.04) this.bossEnter(e, 'dash', 0.45, 'b_step');
    }
    this.ctx.fx.spark(point, 1, 'hit');
    sfx.hitMark && sfx.hitMark();
    const hm = $('sh-cross');
    hm.classList.remove('hit');
    void hm.offsetWidth;
    hm.classList.add('hit');
    if (e.hp <= 0) this.killEnemy(e, false, true);
    else if (e === this.g.boss) this.renderHUD();
    else if (e.isBoss) this.renderHUD();
  }

  killEnemy(e, exploded, byPlayer) {
    const g = this.g;
    if (e.dead) return;
    e.dead = true;
    const u = g.u;
    const pos = e.obj.position.clone().setY(e.obj.position.y + e.cy);
    if (e.partner) {
      // the model boss falls down instead of exploding
      for (let i = 0; i < 4; i++) setTimeout(() => this.g === g && this.ctx.fx.spark(pos.clone().add(new THREE.Vector3(rand(-0.3, 0.3), rand(-0.3, 0.3), rand(-0.3, 0.3)).multiplyScalar(u)), 3, 'hit'), i * 90);
      sfx.ko();
      e.partner.setMotion(this.ctx.motion('b_ko'), true);
      g.corpses.push({ partner: e.partner, t: 0 });
      this.sayBoss(pick(BOSS_LINES.down), 3);
    } else {
      this.explosion(pos, e.type === 'boss' || e.type === 'blob' ? 2.5 : e.type === 'bomber' ? 1.4 : 1);
      this.removeObj(e.obj);
    }
    if (e.bar) this.removeObj(e.bar);
    // bombers hurt everything around them
    if (e.type === 'bomber') {
      if (g.pos.distanceTo(pos) < 1.7 * u && g.rollT < 0) this.hurt(exploded ? 20 : 12, pos);
      for (const o of g.enemies) {
        if (o !== e && !o.dead && o.obj.position.distanceTo(pos) < 2 * u) this.damageEnemy(o, 60, o.obj.position.clone().setY(o.obj.position.y + o.cy));
      }
    }
    if (!byPlayer && exploded) return;
    g.kills++;
    g.combo++;
    g.comboT = 3;
    const pts = Math.round(e.score * this.mult());
    g.score += pts;
    g.psy = Math.min(g.maxPsy, g.psy + (e.isBoss ? 50 : 6));
    this.gain(Math.round(e.score / 8) + (e.isBoss ? 200 : 0), Math.round((e.score / 10) * (1 + g.wave * 0.05)) + (e.isBoss ? 300 : 0), pos);
    this.popText(pos, `+${pts}`, g.combo >= 3 ? 'big' : '');
    if (g.combo === 5 || g.combo === 10) this.say(pick(LINES.combo), 1.4);
    if (e.isBoss) {
      g.boss = null;
      g.toSpawn = 0;
      g.slow = 1.2;
      this.banner('BOSS DOWN!', 'gold');
      this.say(pick(LINES.bossDown));
      S.cheer = 1;
      // the bombers it summoned go down with it
      for (const o of g.enemies) if (o !== e && !o.dead) this.killEnemy(o, true, true);
    }
    if (e.isBoss) {
      for (let i = 0; i < 2; i++) this.dropPickup(pos.clone().setY(0).add(new THREE.Vector3(rand(-1, 1), 0, rand(-1, 1)).multiplyScalar(u)));
    } else if (Math.random() < (g.hp < 50 ? 0.14 : 0.07)) this.dropPickup(pos.setY(0));
    this.renderHUD();
  }

  explosion(pos, size = 1) {
    const g = this.g;
    const fx = this.ctx.fx;
    fx.spark(pos, 3, 'hit');
    for (let i = 0; i < Math.round(2 + size * 2); i++) {
      const p = pos.clone().add(new THREE.Vector3(rand(-0.3, 0.3), rand(-0.2, 0.3), rand(-0.3, 0.3)).multiplyScalar(g.u * size));
      setTimeout(() => this.g === g && fx.spark(p, 2, 'hit'), i * 40);
    }
    const mat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5 * g.u * size, 16, 12), mat);
    ball.position.copy(pos);
    g.root.add(ball);
    g.blasts.push({ obj: ball, t: 0, life: 0.35 });
    const near = 1 - clamp01(pos.distanceTo(g.pos) / (10 * g.u));
    g.shake = Math.max(g.shake, 0.3 + near * 0.6 * size);
    sfx.explode ? sfx.explode(size) : sfx.fireballHit();
  }

  hpBar(e) {
    const u = this.g.u;
    if (!e.bar) {
      const bar = new THREE.Group();
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.6 * u, 0.07 * u), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6, depthTest: false }));
      const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.58 * u, 0.05 * u), new THREE.MeshBasicMaterial({ color: 0xff4060, depthTest: false }));
      fg.position.z = 0.001;
      bg.renderOrder = fg.renderOrder = 11;
      bar.add(bg, fg);
      bar.userData.fg = fg;
      this.g.root.add(bar);
      e.bar = bar;
    }
    const top = e.type === 'walker' ? 1.85 * u : e.cy + (e.r + 0.25) * u;
    e.bar.position.copy(e.obj.position).setY(e.obj.position.y + top);
    e.bar.quaternion.copy(this.ctx.camera.quaternion);
    const k = Math.max(0.001, e.hp / e.maxHp);
    e.bar.userData.fg.scale.x = k;
    e.bar.userData.fg.position.x = (-(1 - k) * 0.58 * u) / 2;
    if (e.dead) this.removeObj(e.bar);
  }

  dropPickup(pos) {
    const g = this.g;
    const p = makePickup(g.u);
    p.position.copy(pos).setY(0.45 * g.u);
    g.root.add(p);
    g.pickups.push({ obj: p, t: 0 });
  }

  updatePickups(dt) {
    const g = this.g;
    const keep = [];
    for (const p of g.pickups) {
      p.t += dt;
      p.obj.rotation.y += dt * 2.5;
      p.obj.position.y = (0.45 + Math.sin(p.t * 3) * 0.08) * g.u;
      const d = Math.hypot(p.obj.position.x - g.pos.x, p.obj.position.z - g.pos.z);
      if (d < 0.8 * g.u && !g.over) {
        sfx.pickup();
        if (g.items < 9) {
          g.items++;
          this.popText(p.obj.position.clone(), '💊 +1', 'heal');
        } else {
          g.hp = Math.min(g.maxHp, g.hp + 25);
          this.popText(p.obj.position.clone(), '+25 HP', 'heal');
        }
        if (g.sayCd <= 0) this.say(pick(LINES.heal), 1.4);
        this.removeObj(p.obj);
        this.renderHUD();
      } else if (p.t > 20) this.removeObj(p.obj);
      else keep.push(p);
    }
    g.pickups = keep;
  }

  updateFx(dt) {
    const g = this.g;
    for (const list of ['tracers', 'blasts', 'puffs']) {
      g[list] = g[list].filter((it) => {
        it.t += dt;
        const k = it.t / it.life;
        if (k >= 1) {
          this.removeObj(it.obj);
          return false;
        }
        it.obj.material.opacity = (list === 'blasts' ? 0.8 : list === 'puffs' ? 0.45 : 0.9) * (1 - k);
        if (list === 'blasts') it.obj.scale.setScalar(1 + k * (it.burst ? 9 : 1.6));
        if (list === 'puffs') it.obj.scale.setScalar(0.18 * g.u * (1 + k * 2));
        return true;
      });
    }
  }

  updateCamera(dt, vrm) {
    const g = this.g;
    const u = g.u;
    const cam = this.ctx.camera;
    const { fwd, right } = this.camBasis();
    const cp = Math.cos(g.pitch);
    const look = new THREE.Vector3(fwd.x * cp, Math.sin(g.pitch), fwd.z * cp);
    const pivot = g.pos.clone().setY(g.pos.y + 1.55 * u);
    const portrait = window.innerHeight > window.innerWidth;
    const dist = (portrait ? 3.2 : 2.6) * u;
    const want = pivot.clone().addScaledVector(look, -dist).addScaledVector(right, (portrait ? 0.62 : 0.7) * u);
    want.y = Math.max(0.25 * u, want.y);
    if (!g.camPos) g.camPos = want.clone();
    g.camPos.lerp(want, 1 - Math.exp(-dt * 14));
    // wave clear / game over: swing round to her face for a moment
    const showcase = g.over || !!g.talk || g.cleared || g.waveState === 'done' || (g.waveState === 'break' && g.waveT > 0.9);
    g.show = clamp01((g.show || 0) + (showcase ? dt * 1.6 : -dt * 3));
    if (g.show > 0) {
      const k = smooth(g.show);
      const bf = new THREE.Vector3(Math.sin(g.bodyYaw + 0.35), 0, Math.cos(g.bodyYaw + 0.35));
      const face = g.pos.clone().setY(g.pos.y + (g.over ? 0.55 : 1.3) * u);
      const front = face.clone().addScaledVector(bf, (g.over ? 2.0 : 2.1) * u).setY(face.y + 0.15 * u);
      cam.position.copy(g.camPos).lerp(front, k);
      const lookAt = g.camPos.clone().addScaledVector(look, 20 * u).lerp(face, k);
      cam.lookAt(lookAt);
      return;
    }
    cam.position.copy(g.camPos);
    if (g.shake > 0) {
      g.shake = Math.max(0, g.shake - dt * 2.5);
      const s = g.shake * 0.05 * u;
      cam.position.add(new THREE.Vector3(rand(-s, s), rand(-s, s), rand(-s, s)));
    }
    cam.lookAt(g.camPos.clone().addScaledVector(look, 20 * u).addScaledVector(right, 0));
  }

  // arrows at the screen edge for enemies you can't see
  updateArrows() {
    const g = this.g;
    const box = $('sh-arrows');
    const cam = this.ctx.camera;
    const W = window.innerWidth;
    const H = window.innerHeight;
    let i = 0;
    const els = box.children;
    for (const e of g.enemies) {
      if (i >= 8) break;
      const p = e.obj.position.clone().setY(e.obj.position.y + e.cy);
      const v = p.clone().project(cam);
      const onScreen = v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95;
      if (onScreen) continue;
      const a = wrapAng(Math.atan2(p.x - g.pos.x, p.z - g.pos.z) - g.yaw);
      let el = els[i];
      if (!el) {
        el = document.createElement('div');
        el.className = 'sh-arrow';
        box.append(el);
      }
      const r = Math.min(W, H) * 0.42;
      el.style.left = `${W / 2 - Math.sin(a) * r}px`;
      el.style.top = `${H / 2 - Math.cos(a) * r}px`;
      el.style.transform = `translate(-50%, -50%) rotate(${-a}rad)`;
      el.classList.toggle('boss', e.type === 'boss');
      el.style.display = '';
      i++;
    }
    for (let k = i; k < els.length; k++) els[k].style.display = 'none';
  }

  gameOver() {
    const g = this.g;
    g.over = true;
    g.overT = 0;
    this.input.fire = false;
    g.slow = 1.0;
    this.banner('GAME OVER', 'red');
    sfx.ko();
    music.jingle('over', null);
    this.say(pick(LINES.over), 2.5);
    $('sh-pad').hidden = true;
    $('sh-cross').hidden = true;
  }

  showResult() {
    const g = this.g;
    let best = 0;
    try {
      best = Number(localStorage.getItem('vrmviewer.shooterBest') || 0);
    } catch {
      /* ignore */
    }
    const isBest = g.score > best;
    if (isBest) {
      try {
        localStorage.setItem('vrmviewer.shooterBest', String(g.score));
      } catch {
        /* ignore */
      }
    }
    $('sh-r-score').textContent = g.score.toLocaleString();
    $('sh-r-wave').textContent = `WAVE ${g.wave}`;
    $('sh-r-kills').textContent = `${g.kills} 体`;
    $('sh-r-best').textContent = isBest ? '🏆 ハイスコア更新！' : `ハイスコア ${Math.max(best, g.score).toLocaleString()}`;
    const sv = this.save;
    $('sh-r-gain').textContent = `EXP +${g.gotExp}　💰 +${g.gotMoney}G` + (sv.level > g.startLevel ? `　⬆ Lv.${g.startLevel}→${sv.level}` : '');
    this.persist();
    $('sh-result').hidden = false;
  }
}
