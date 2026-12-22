// Action motions: guns, sword, rolls, flips and jump attacks.
// Same conventions as motions.js (VRM 1.0 orientation, model faces +Z, model's left = +X).
// Motions may declare `props` ([[handBone, 'gun' | 'sword'], ...]) that the viewer attaches,
// and set P.fx.flash = [handBone] for a muzzle flash.
import { stand, keyPose, smooth, KF } from './motions.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a)); // 0..1 progress of p inside [a, b]

// knees to chest (k = 0..1)
function tuck(P, k) {
  P.set('leftUpperLeg', -2.0 * k, 0, 0.1 * k);
  P.set('rightUpperLeg', -2.0 * k, 0, -0.1 * k);
  P.set('leftLowerLeg', 2.4 * k, 0, 0);
  P.set('rightLowerLeg', 2.4 * k, 0, 0);
  P.set('spine', 0.5 * k, 0, 0);
  P.set('chest', 0.3 * k, 0, 0);
  P.set('neck', 0.3 * k, 0, 0);
  P.set('head', 0.3 * k, 0, 0);
  P.set('leftUpperArm', -1.2 * k, 0, -1.25 + 0.4 * k);
  P.set('rightUpperArm', -1.2 * k, 0, 1.25 - 0.4 * k);
  P.set('leftLowerArm', 0, -1.6 * k, 0);
  P.set('rightLowerArm', 0, 1.6 * k, 0);
}

// bent knees, for take-off and landing (k = 0..1)
function crouch(P, k) {
  P.set('leftUpperLeg', -0.8 * k, 0, 0);
  P.set('rightUpperLeg', -0.8 * k, 0, 0);
  P.set('leftLowerLeg', 1.4 * k, 0, 0);
  P.set('rightLowerLeg', 1.4 * k, 0, 0);
  P.set('leftFoot', -0.5 * k, 0, 0);
  P.set('rightFoot', -0.5 * k, 0, 0);
  P.add('spine', 0.3 * k, 0, 0);
  P.move(0, -0.22 * P.h * k, 0);
}

// Generic jump timeline. Returns { air: 0..1 progress in the air (or -1), up: height factor }
function jumpPhase(P, p, takeoff = 0.2, land = 0.7) {
  if (p < takeoff) {
    crouch(P, smooth(p / takeoff));
    return { air: -1, up: 0 };
  }
  if (p < land) {
    const a = (p - takeoff) / (land - takeoff);
    return { air: a, up: Math.sin(a * Math.PI) };
  }
  crouch(P, 1 - smooth((p - land) / (1 - land)));
  return { air: -1, up: 0 };
}

// ---------- guns ----------
function aimRight(P, recoil) {
  P.set('rightUpperArm', -0.05 - recoil * 0.15, 1.45, 0.05);
  P.set('rightLowerArm', 0, 0, 0);
  P.set('rightHand', 0, 0, -recoil * 0.25);
}
function aimLeft(P, recoil) {
  P.set('leftUpperArm', -0.05 - recoil * 0.15, -1.45, -0.05);
  P.set('leftLowerArm', 0, 0, 0);
  P.set('leftHand', 0, 0, recoil * 0.25);
}
const recoilAt = (t, period, offset = 0) => Math.max(0, 1 - (((t + offset) % period) / period) * 6);

// ---------- sword ----------
const SWORD = {
  ready: {
    rightUpperArm: [0.1, 0.9, 1.0],
    rightLowerArm: [0, 0.9, 0],
    rightHand: [0, 0, -0.6],
    leftUpperArm: [0, 0, -1.2],
    leftLowerArm: [0, -0.3, 0],
    spine: [0, 0.15, 0],
    head: [0, -0.15, 0],
  },
  raise: {
    rightUpperArm: [-0.4, 0.4, -1.1],
    rightLowerArm: [0, 0, -1.2],
    rightHand: [0, 0, -0.4],
    leftUpperArm: [0, -0.4, -0.9],
    leftLowerArm: [0, -0.8, 0],
    spine: [-0.1, 0.35, 0.05],
    head: [0, -0.3, 0],
  },
  cut: {
    rightUpperArm: [0.2, 1.2, 1.15],
    rightLowerArm: [0, 0.3, 0],
    rightHand: [0, 0, 0.5],
    leftUpperArm: [0.3, 0, -1.3],
    leftLowerArm: [0, -0.3, 0],
    spine: [0.25, -0.35, -0.05],
    head: [0, 0.3, 0],
  },
};

export const ACTION_MOTIONS = [
  {
    id: 'gun',
    label: '銃撃',
    icon: '🔫',
    props: [['rightHand', 'gun']],
    fn(P, t) {
      stand(P, t);
      const r = recoilAt(t, 0.45);
      aimRight(P, r);
      P.set('leftUpperArm', 0, -0.9, -0.55);
      P.set('leftLowerArm', 0, -1.2, 0);
      P.set('spine', 0, 0.25, 0);
      P.set('head', -0.05, -0.25, 0);
      P.set('leftUpperLeg', -0.15, 0, 0.12);
      P.set('rightUpperLeg', 0.15, 0, -0.08);
      P.hand('right', 'fist');
      if (r > 0.75) P.fx.flash = ['rightHand'];
      P.face('angry', 0.5);
    },
  },
  {
    id: 'gun2',
    label: '二丁拳銃',
    icon: '🔫',
    props: [
      ['rightHand', 'gun'],
      ['leftHand', 'gun'],
    ],
    fn(P, t) {
      stand(P, t);
      const rr = recoilAt(t, 0.3);
      const rl = recoilAt(t, 0.3, 0.15);
      aimRight(P, rr);
      aimLeft(P, rl);
      P.add('rightUpperArm', 0, -0.15, 0);
      P.add('leftUpperArm', 0, 0.15, 0);
      P.set('leftUpperLeg', -0.2, 0, 0.15);
      P.set('rightUpperLeg', 0, 0, -0.15);
      P.set('leftLowerLeg', 0.3, 0, 0);
      P.set('rightLowerLeg', 0.2, 0, 0);
      P.move(0, -0.03 * P.h, 0);
      P.set('head', -0.05, Math.sin(t * 2) * 0.1, 0);
      P.hand('both', 'fist');
      const flash = [];
      if (rr > 0.75) flash.push('rightHand');
      if (rl > 0.75) flash.push('leftHand');
      if (flash.length) P.fx.flash = flash;
      P.face('angry', 0.4);
      P.face('happy', 0.3);
    },
  },
  {
    id: 'slash',
    label: '斬撃',
    icon: '⚔️',
    props: [['rightHand', 'sword']],
    fn(P, t) {
      stand(P, t);
      keyPose(P, (t / 1.6) % 1, [
        [0, SWORD.ready],
        [0.3, SWORD.raise],
        [0.45, SWORD.raise],
        [0.55, SWORD.cut],
        [0.75, SWORD.cut],
        [1, SWORD.ready],
      ]);
      P.set('leftUpperLeg', -0.3, 0, 0.1);
      P.set('rightUpperLeg', 0.2, 0, -0.1);
      P.set('leftLowerLeg', 0.3, 0, 0);
      P.hand('right', 'fist');
      P.face('angry', 0.7);
    },
  },
  {
    id: 'spinslash',
    label: '回転斬り',
    icon: '🌀',
    props: [['rightHand', 'sword']],
    fn(P, t) {
      stand(P, t);
      const p = (t / 2) % 1;
      const s = seg(p, 0.25, 0.6);
      const spin = smooth(s) * TAU;
      keyPose(P, p, [
        [0, SWORD.ready],
        [0.2, { ...SWORD.ready, rightUpperArm: [0, 0.6, 0.2], rightLowerArm: [0, 0.2, 0], rightHand: [0, 0, -0.2] }],
        [0.6, { ...SWORD.ready, rightUpperArm: [0, 0.6, 0.2], rightLowerArm: [0, 0.2, 0], rightHand: [0, 0, -0.2] }],
        [0.8, SWORD.ready],
        [1, SWORD.ready],
      ]);
      P.set('hips', 0, -spin, 0);
      const bend = Math.sin(s * Math.PI);
      crouch(P, 0.35 * bend);
      P.hand('right', 'fist');
      P.face('angry', 0.8);
    },
  },
  {
    id: 'roll',
    label: '前転・後転',
    icon: '🔄',
    fn(P, t) {
      stand(P, t);
      const cycle = (t / 5) % 1;
      const back = cycle >= 0.5;
      const p = (cycle % 0.5) * 2; // 0..1 within one roll
      const dist = 0.6 * P.h;
      const down = seg(p, 0, 0.2) - seg(p, 0.75, 0.95);
      const roll = smooth(seg(p, 0.2, 0.75));
      if (p < 0.2 || p > 0.75) crouch(P, smooth(down));
      else tuck(P, 1);
      if (p >= 0.15 && p <= 0.8) tuck(P, Math.min(1, Math.sin(seg(p, 0.15, 0.8) * Math.PI) * 1.6));
      const lowY = -0.55 * P.h * Math.sin(seg(p, 0.15, 0.8) * Math.PI);
      const z = back ? dist * (1 - roll) : dist * roll;
      P.move(0, lowY, z);
      P.set('hips', (back ? -1 : 1) * roll * TAU, 0, 0);
      P.face('surprised', 0.3);
    },
  },
  {
    id: 'cartwheel',
    label: '側転',
    icon: '🤸',
    fn(P, t) {
      stand(P, t);
      const cycle = (t / 4) % 1;
      const back = cycle >= 0.5;
      const p = (cycle % 0.5) * 2;
      const turn = smooth(seg(p, 0.15, 0.8));
      const open = Math.sin(seg(p, 0.1, 0.85) * Math.PI);
      const dist = 1.0 * P.h;
      const dir = back ? -1 : 1;
      P.set('leftUpperArm', 0, 0, -1.25 + 2.7 * open);
      P.set('rightUpperArm', 0, 0, 1.25 - 2.7 * open);
      P.set('leftLowerArm', 0, 0, 0);
      P.set('rightLowerArm', 0, 0, 0);
      P.set('leftUpperLeg', 0, 0, 0.6 * open);
      P.set('rightUpperLeg', 0, 0, -0.6 * open);
      P.hand('both', 'open');
      const x = back ? dist * (1 - turn) : dist * turn;
      P.move(x, 0.05 * P.h * open, 0);
      P.set('hips', 0, 0, -dir * turn * TAU);
      if (p < 0.15) crouch(P, 0.4 * Math.sin(seg(p, 0, 0.15) * Math.PI));
      else if (p > 0.8) crouch(P, 0.4 * Math.sin(seg(p, 0.8, 1) * Math.PI));
      P.face('happy', 0.6);
    },
  },
  {
    id: 'backflip',
    label: 'バク宙',
    icon: '🤾',
    fn(P, t) {
      stand(P, t);
      const p = (t / 2.2) % 1;
      const j = jumpPhase(P, p, 0.25, 0.72);
      if (j.air >= 0) {
        const a = j.air;
        P.set('leftUpperArm', 0, 0, -1.25 + 2.6 * Math.min(1, a * 4));
        P.set('rightUpperArm', 0, 0, 1.25 - 2.6 * Math.min(1, a * 4));
        tuck(P, Math.sin(a * Math.PI));
        P.set('hips', -smooth(a) * TAU, 0, 0);
        P.move(0, j.up * 0.7 * P.h, -0.15 * P.h * a);
      }
      P.face('happy', 0.5);
    },
  },
  {
    id: 'spinjump',
    label: 'スピンジャンプ',
    icon: '💫',
    fn(P, t) {
      stand(P, t);
      const p = (t / 2) % 1;
      const j = jumpPhase(P, p, 0.25, 0.7);
      if (j.air >= 0) {
        const a = j.air;
        P.set('hips', 0, smooth(a) * TAU * 2, 0);
        P.move(0, j.up * 0.7 * P.h, 0);
        P.set('leftUpperArm', -0.5, -0.9, -1.1);
        P.set('rightUpperArm', -0.5, 0.9, 1.1);
        P.set('leftLowerArm', 0, -1.8, 0);
        P.set('rightLowerArm', 0, 1.8, 0);
        P.set('leftUpperLeg', 0, 0, -0.05);
        P.set('rightUpperLeg', 0, 0, 0.05);
        P.set('leftFoot', 0.5, 0, 0);
        P.set('rightFoot', 0.5, 0, 0);
      }
      P.face('happy', 0.8);
    },
  },
  {
    id: 'flykick',
    label: '飛び蹴り',
    icon: '🦶',
    fn(P, t) {
      stand(P, t);
      const p = (t / 2.4) % 1;
      const j = jumpPhase(P, p, 0.22, 0.62);
      const fwd = Math.min(seg(p, 0.22, 0.62), 1 - seg(p, 0.7, 1));
      if (j.air >= 0) {
        const k = Math.min(1, Math.sin(j.air * Math.PI) * 1.8);
        P.set('rightUpperLeg', -1.5 * k, 0, 0);
        P.set('rightLowerLeg', 0.1, 0, 0);
        P.set('rightFoot', 0.5 * k, 0, 0);
        P.set('leftUpperLeg', -1.3 * k, 0, 0);
        P.set('leftLowerLeg', 2.1 * k, 0, 0);
        P.set('spine', -0.35 * k, 0, 0);
        P.set('head', 0.3 * k, 0, 0);
        P.set('leftUpperArm', -0.3, 0, -0.5);
        P.set('rightUpperArm', 0.6, 0, 0.6);
        P.move(0, j.up * 0.6 * P.h, 0);
        P.hand('both', 'fist');
      }
      P.move(0, 0, fwd * 0.7 * P.h);
      P.face('angry', 0.8);
      P.face('aa', j.air >= 0 ? 0.7 : 0);
    },
  },
  {
    id: 'spinkick',
    label: '旋風脚',
    icon: '🌪️',
    fn(P, t) {
      stand(P, t);
      const p = (t / 2.2) % 1;
      const j = jumpPhase(P, p, 0.22, 0.68);
      if (j.air >= 0) {
        const a = j.air;
        const k = Math.min(1, Math.sin(a * Math.PI) * 2);
        P.set('hips', 0, -smooth(a) * TAU, 0.25 * k);
        P.set('rightUpperLeg', -0.2 * k, 0, -1.5 * k);
        P.set('rightLowerLeg', 0.05, 0, 0);
        P.set('leftUpperLeg', -1.0 * k, 0, 0);
        P.set('leftLowerLeg', 1.8 * k, 0, 0);
        P.set('leftUpperArm', 0, 0, -0.3);
        P.set('rightUpperArm', 0, 0, 0.6);
        P.set('spine', 0, 0, -0.2 * k);
        P.move(0, j.up * 0.6 * P.h, 0);
        P.hand('both', 'fist');
      }
      P.face('angry', 0.8);
    },
  },
  {
    id: 'jumpslash',
    label: 'ジャンプ斬り',
    icon: '🗡️',
    props: [['rightHand', 'sword']],
    fn(P, t) {
      stand(P, t);
      const p = (t / 2.2) % 1;
      keyPose(P, p, [
        [0, SWORD.ready],
        [0.2, SWORD.ready],
        [0.4, SWORD.raise],
        [0.55, SWORD.raise],
        [0.65, SWORD.cut],
        [0.85, SWORD.cut],
        [1, SWORD.ready],
      ]);
      const j = jumpPhase(P, p, 0.2, 0.62);
      if (j.air >= 0) {
        P.move(0, j.up * 0.8 * P.h, 0.3 * P.h * j.air);
        P.set('leftUpperLeg', -0.9 * j.up, 0, 0);
        P.set('leftLowerLeg', 1.6 * j.up, 0, 0);
        P.set('rightUpperLeg', -0.3 * j.up, 0, 0);
        P.set('rightLowerLeg', 1.2 * j.up, 0, 0);
      } else if (p >= 0.62) {
        P.move(0, 0, 0.3 * P.h * (1 - seg(p, 0.75, 1)));
      }
      P.hand('right', 'fist');
      P.face('angry', 0.9);
    },
  },
];

// ---------- battle (one-shot moves used by the 2-character fight) ----------
const FIGHT = {
  ...KF.stance,
  leftUpperArm: [0, -1.0, -0.7],
  leftLowerArm: [0, -1.5, 0],
  rightUpperArm: [0, 1.0, 0.8],
  rightLowerArm: [0, 1.7, 0],
};
const once = (t, dur) => Math.min(1, t / dur);

export const BATTLE_MOTIONS = {
  fight: {
    id: 'b_fight',
    label: 'ファイティングポーズ',
    icon: '🥊',
    fn(P, t) {
      stand(P, t);
      keyPose(P, 0, [[0, FIGHT], [1, FIGHT]]);
      P.move(0, -Math.abs(Math.sin(t * 4)) * 0.02 * P.h, 0);
      P.hand('both', 'fist');
      P.face('angry', 0.4);
    },
  },
  punch: {
    id: 'b_punch',
    label: 'パンチ',
    icon: '👊',
    dur: 0.6,
    impact: 0.22,
    dmg: 8,
    fn(P, t) {
      stand(P, t);
      keyPose(P, once(t, 0.6), [
        [0, FIGHT],
        [0.3, KF.punchR],
        [0.6, KF.punchR],
        [1, FIGHT],
      ]);
      P.move(0, 0, Math.sin(once(t, 0.6) * Math.PI) * 0.12 * P.h);
      P.hand('both', 'fist');
      P.face('angry', 0.9);
    },
  },
  kick: {
    id: 'b_kick',
    label: 'キック',
    icon: '🦵',
    dur: 0.9,
    impact: 0.4,
    dmg: 13,
    fn(P, t) {
      stand(P, t);
      keyPose(P, once(t, 0.9), [
        [0, FIGHT],
        [0.3, KF.kickChamber],
        [0.45, KF.kick],
        [0.7, KF.kick],
        [1, FIGHT],
      ]);
      P.hand('both', 'fist');
      P.face('angry', 0.9);
      P.face('aa', 0.5);
    },
  },
  special: {
    id: 'b_special',
    label: '必殺',
    icon: '🌪️',
    dur: 1.3,
    impact: 0.8,
    dmg: 24,
    fn(P, t) {
      stand(P, t);
      const p = once(t, 1.3);
      keyPose(P, 0, [[0, FIGHT], [1, FIGHT]]);
      const air = p > 0.2 && p < 0.85 ? (p - 0.2) / 0.65 : -1;
      if (air >= 0) {
        const k = Math.min(1, Math.sin(air * Math.PI) * 2);
        P.set('hips', 0, -smooth(air) * Math.PI * 2, 0.25 * k);
        P.set('rightUpperLeg', -0.2 * k, 0, -1.5 * k);
        P.set('rightLowerLeg', 0.05, 0, 0);
        P.set('leftUpperLeg', -1.0 * k, 0, 0);
        P.set('leftLowerLeg', 1.8 * k, 0, 0);
        P.set('leftUpperArm', 0, 0, -0.3);
        P.set('rightUpperArm', 0, 0, 0.6);
        P.move(0, Math.sin(air * Math.PI) * 0.45 * P.h, Math.sin(air * Math.PI) * 0.15 * P.h);
      }
      P.hand('both', 'fist');
      P.face('angry', 1);
      P.face('aa', air >= 0 ? 0.8 : 0);
    },
  },
  ko: {
    id: 'b_ko',
    label: 'ダウン',
    icon: '😵',
    fn(P, t) {
      stand(P, 0, 0);
      const k = smooth(once(t, 0.8));
      P.set('hips', -1.45 * k, 0, 0);
      P.move(0, -(P.h - 0.13) * k, -0.25 * P.h * k);
      P.set('leftUpperArm', 0, 0, -1.25 + 0.9 * k);
      P.set('rightUpperArm', 0, 0, 1.25 - 0.9 * k);
      P.set('leftUpperLeg', 0, 0, 0.15 * k);
      P.set('rightUpperLeg', -0.3 * k, 0, -0.1 * k);
      P.set('rightLowerLeg', 0.6 * k, 0, 0);
      P.set('head', -0.2 * k, 0.4 * k, 0);
      P.hand('both', 'open');
      P.face('blink', k);
      P.face('sad', 0.6 * k);
    },
  },
};

// ---------- battle v2: more moves, guard, steps ----------
const JAB_R = { ...FIGHT, rightUpperArm: [0, 1.5, 0.1], rightLowerArm: [0, 0, 0], spine: [0, 0.25, 0], head: [0, -0.2, 0] };
const JAB_L = { ...FIGHT, leftUpperArm: [0, -1.5, -0.1], leftLowerArm: [0, 0, 0], spine: [0, -0.25, 0], head: [0, 0.2, 0] };
const UPPER_LOAD = {
  ...FIGHT,
  rightUpperArm: [0.5, 0.6, 1.2],
  rightLowerArm: [0, 1.9, 0],
  spine: [0.25, 0.2, 0],
  leftUpperLeg: [-0.8, 0, 0.3],
  rightUpperLeg: [-0.8, 0, -0.3],
  leftLowerLeg: [1.5, 0, 0],
  rightLowerLeg: [1.5, 0, 0],
  _hips: [0, -0.2, 0],
};
const UPPER_HIT = {
  ...FIGHT,
  rightUpperArm: [-1.1, 1.5, 0],
  rightLowerArm: [0, 1.0, 0],
  spine: [-0.2, -0.1, 0],
  head: [-0.2, 0, 0],
  leftUpperLeg: [-0.1, 0, 0.15],
  rightUpperLeg: [0.1, 0, -0.15],
  leftLowerLeg: [0.1, 0, 0],
  rightLowerLeg: [0.1, 0, 0],
  leftFoot: [0.3, 0, 0],
  rightFoot: [0.3, 0, 0],
  _hips: [0, 0.03, 0],
};
const GUARD = {
  ...KF_LEGS_LIGHT(),
  rightUpperArm: [-0.55, 1.15, 0.35],
  rightLowerArm: [0, 2.0, 0],
  leftUpperArm: [-0.55, -1.15, -0.35],
  leftLowerArm: [0, -2.0, 0],
  spine: [0.15, 0, 0],
  head: [0.2, 0, 0],
};
function KF_LEGS_LIGHT() {
  return {
    leftUpperLeg: [-0.45, 0, 0.25],
    rightUpperLeg: [-0.45, 0, -0.25],
    leftLowerLeg: [0.8, 0, 0],
    rightLowerLeg: [0.8, 0, 0],
    leftFoot: [-0.35, 0, -0.15],
    rightFoot: [-0.35, 0, 0.15],
    _hips: [0, -0.12, 0],
  };
}

// Every attack: dur (s), impact (s), dmg, range (× hips height), stun (s), push (× hips height), gain (special gauge)
Object.assign(BATTLE_MOTIONS, {
  jabR: {
    id: 'b_jabR', label: 'ジャブ', icon: '👊', dur: 0.42, impact: 0.15, dmg: 5, range: 1.05, stun: 0.3, push: 0.08, gain: 8,
    fn(P, t) {
      stand(P, t);
      keyPose(P, once(t, 0.42), [[0, FIGHT], [0.3, JAB_R], [0.55, JAB_R], [1, FIGHT]]);
      P.hand('both', 'fist');
      P.face('angry', 0.8);
    },
  },
  jabL: {
    id: 'b_jabL', label: 'ジャブ', icon: '👊', dur: 0.42, impact: 0.15, dmg: 5, range: 1.05, stun: 0.3, push: 0.08, gain: 8,
    fn(P, t) {
      stand(P, t);
      keyPose(P, once(t, 0.42), [[0, FIGHT], [0.3, JAB_L], [0.55, JAB_L], [1, FIGHT]]);
      P.hand('both', 'fist');
      P.face('angry', 0.8);
    },
  },
  upper: {
    id: 'b_upper', label: 'アッパー', icon: '⬆️', dur: 0.75, impact: 0.33, dmg: 12, range: 0.95, stun: 0.6, push: 0.25, gain: 14, launch: true,
    fn(P, t) {
      stand(P, t);
      keyPose(P, once(t, 0.75), [[0, FIGHT], [0.25, UPPER_LOAD], [0.45, UPPER_HIT], [0.7, UPPER_HIT], [1, FIGHT]]);
      P.hand('both', 'fist');
      P.face('angry', 1);
      P.face('aa', once(t, 0.75) > 0.35 && once(t, 0.75) < 0.7 ? 0.7 : 0);
    },
  },
  dashkick: {
    id: 'b_dashkick', label: '飛び蹴り', icon: '🦶', dur: 0.85, impact: 0.42, dmg: 14, range: 1.45, stun: 0.5, push: 0.3, gain: 14, advance: 0.7,
    fn(P, t) {
      stand(P, t);
      const p = once(t, 0.85);
      const air = p > 0.15 && p < 0.75 ? (p - 0.15) / 0.6 : -1;
      keyPose(P, 0, [[0, FIGHT], [1, FIGHT]]);
      if (air >= 0) {
        const k = Math.min(1, Math.sin(air * Math.PI) * 1.8);
        P.set('rightUpperLeg', -1.5 * k, 0, 0);
        P.set('rightLowerLeg', 0.1, 0, 0);
        P.set('rightFoot', 0.5 * k, 0, 0);
        P.set('leftUpperLeg', -1.3 * k, 0, 0);
        P.set('leftLowerLeg', 2.1 * k, 0, 0);
        P.set('spine', -0.35 * k, 0, 0);
        P.set('head', 0.3 * k, 0, 0);
        P.move(0, Math.sin(air * Math.PI) * 0.35 * P.h, 0);
      }
      P.hand('both', 'fist');
      P.face('angry', 1);
      P.face('aa', air >= 0 ? 0.7 : 0);
    },
  },
  guard: {
    id: 'b_guard', label: 'ガード', icon: '🛡️',
    fn(P, t) {
      stand(P, t);
      keyPose(P, 0, [[0, GUARD], [1, GUARD]]);
      P.hand('both', 'fist');
      P.face('angry', 0.6);
      P.face('blink', 0.3);
    },
  },
  step: {
    id: 'b_step', label: 'ステップ', icon: '👣',
    fn(P, t) {
      stand(P, t);
      keyPose(P, 0, [[0, FIGHT], [1, FIGHT]]);
      const s = Math.sin(t * 12);
      P.add('leftUpperLeg', -Math.max(0, s) * 0.35, 0, 0);
      P.add('rightUpperLeg', -Math.max(0, -s) * 0.35, 0, 0);
      P.add('leftLowerLeg', Math.max(0, s) * 0.5, 0, 0);
      P.add('rightLowerLeg', Math.max(0, -s) * 0.5, 0, 0);
      P.move(0, Math.abs(s) * 0.02 * P.h, 0);
      P.hand('both', 'fist');
      P.face('angry', 0.4);
    },
  },
});
// existing moves get range/stun/push/gain
Object.assign(BATTLE_MOTIONS.kick, { range: 1.3, stun: 0.45, push: 0.18, gain: 12 });
Object.assign(BATTLE_MOTIONS.special, { dmg: 26, range: 1.4, stun: 0.9, push: 0.5, gain: 0, launch: true });
Object.assign(BATTLE_MOTIONS.punch, { range: 1.1, stun: 0.35, push: 0.12, gain: 10 });

// ---------- battle v3: throw, juggle, knockdown ----------
const GRAB = {
  ...FIGHT,
  rightUpperArm: [0.1, 1.35, 0.15],
  rightLowerArm: [0, 0.4, 0],
  leftUpperArm: [0.1, -1.35, -0.15],
  leftLowerArm: [0, -0.4, 0],
  spine: [0.15, 0, 0],
};
const TWIST = { ...GRAB, spine: [0.1, 0.7, 0], chest: [0, 0.3, 0], rightUpperArm: [0.2, 0.6, 0.6], leftUpperArm: [0.1, -1.6, -0.3], head: [0, -0.5, 0] };
const TOSS = { ...GRAB, spine: [-0.1, -0.3, 0], rightUpperArm: [-0.5, 1.5, 0], leftUpperArm: [-0.5, -1.5, 0], rightLowerArm: [0, 0, 0], leftLowerArm: [0, 0, 0] };

Object.assign(BATTLE_MOTIONS, {
  throw: {
    id: 'b_throw', label: '投げ', icon: '🤼', dur: 0.95, impact: 0.28, dmg: 15, range: 0.8, stun: 0, push: 0, gain: 14, isThrow: true,
    fn(P, t) {
      stand(P, t);
      keyPose(P, once(t, 0.95), [[0, FIGHT], [0.28, GRAB], [0.55, TWIST], [0.75, TOSS], [1, FIGHT]]);
      P.hand('both', 'open');
      P.face('angry', 0.9);
      P.face('aa', once(t, 0.95) > 0.6 && once(t, 0.95) < 0.85 ? 0.8 : 0);
    },
  },
  air: {
    id: 'b_air', label: '空中', icon: '🌀',
    fn(P, t) {
      stand(P, 0, 0);
      const f = Math.sin(t * 14);
      P.set('spine', -0.4, 0, 0);
      P.set('chest', -0.2, 0, 0);
      P.set('head', -0.35, 0, 0);
      P.set('leftUpperLeg', -0.7, 0, 0.15);
      P.set('rightUpperLeg', -0.4, 0, -0.15);
      P.set('leftLowerLeg', 1.1, 0, 0);
      P.set('rightLowerLeg', 0.7, 0, 0);
      P.set('leftUpperArm', 0, 0, 0.6 + f * 0.3);
      P.set('rightUpperArm', 0, 0, -0.6 - f * 0.3);
      P.hand('both', 'open');
      P.face('surprised', 1);
      P.face('blink', 0.5);
      P.face('aa', 0.6);
    },
  },
  down: {
    id: 'b_down', label: 'ダウン', icon: '😵',
    fn(P, t) {
      stand(P, 0, 0);
      const fall = smooth(Math.min(1, t / 0.35));
      const rise = smooth(Math.max(0, Math.min(1, (t - 1.0) / 0.5)));
      const k = fall * (1 - rise);
      P.set('hips', -1.45 * k, 0, 0);
      P.move(0, -(P.h - 0.13) * k, -0.2 * P.h * k);
      P.set('leftUpperArm', 0, 0, -1.25 + 0.9 * k);
      P.set('rightUpperArm', 0, 0, 1.25 - 0.9 * k);
      P.set('leftUpperLeg', -0.4 * rise, 0, 0.15 * k);
      P.set('rightUpperLeg', -0.3 * k - 0.4 * rise, 0, -0.1 * k);
      P.set('rightLowerLeg', 0.6 * k + 0.8 * rise * (1 - rise) * 4, 0, 0);
      P.set('leftLowerLeg', 0.8 * rise * (1 - rise) * 4, 0, 0);
      P.set('head', -0.2 * k, 0.3 * k, 0);
      P.hand('both', 'open');
      P.face('blink', 0.8 * k);
      P.face('sad', 0.5 * k);
    },
  },
});
// launchers keep the opponent close so you can follow up in the air
Object.assign(BATTLE_MOTIONS.upper, { push: 0.06 });

// ---------- battle v4: d-pad moves (jump / crouch / guard variants / air & low attacks) ----------
const CROUCH_POSE = {
  ...FIGHT,
  leftUpperLeg: [-1.25, 0, 0.3],
  rightUpperLeg: [-1.25, 0, -0.3],
  leftLowerLeg: [2.1, 0, 0],
  rightLowerLeg: [2.1, 0, 0],
  leftFoot: [-0.85, 0, -0.15],
  rightFoot: [-0.85, 0, 0.15],
  spine: [0.3, 0, 0],
  head: [-0.1, 0, 0],
  _hips: [0, -0.38, 0],
};
const CROUCH_GUARD = {
  ...CROUCH_POSE,
  rightUpperArm: [-0.55, 1.15, 0.35],
  rightLowerArm: [0, 2.0, 0],
  leftUpperArm: [-0.55, -1.15, -0.35],
  leftLowerArm: [0, -2.0, 0],
  head: [0.2, 0, 0],
};
const JUMP_POSE = {
  ...FIGHT,
  leftUpperLeg: [-1.2, 0, 0.1],
  rightUpperLeg: [-0.9, 0, -0.1],
  leftLowerLeg: [1.9, 0, 0],
  rightLowerLeg: [1.7, 0, 0],
  leftFoot: [0.3, 0, 0],
  rightFoot: [0.3, 0, 0],
  spine: [0.15, 0, 0],
};
// scale the hips drop of crouching poses by the model size
function poseH(P, pose) {
  const out = { ...pose };
  if (pose._hips) out._hips = pose._hips.map((v) => v * P.h);
  return out;
}
const hold = (pose, extra) => ({
  ...extra,
  fn(P, t) {
    stand(P, t);
    const ps = poseH(P, pose);
    keyPose(P, 0, [[0, ps], [1, ps]]);
    P.hand('both', 'fist');
    if (extra.face) extra.face(P, t);
  },
});
const attackKeys = (dur, keys, faceK = 0.9) => (P, t) => {
  stand(P, t);
  keyPose(P, once(t, dur), keys.map(([p, pose]) => [p, poseH(P, pose)]));
  P.hand('both', 'fist');
  P.face('angry', faceK);
};

Object.assign(BATTLE_MOTIONS, {
  crouch: hold(CROUCH_POSE, { id: 'b_crouch', label: 'しゃがみ', face: (P) => P.face('angry', 0.4) }),
  crouchGuard: hold(CROUCH_GUARD, { id: 'b_cguard', label: 'しゃがみガード', face: (P) => P.face('angry', 0.6) }),
  jump: hold(JUMP_POSE, { id: 'b_jump', label: 'ジャンプ', face: (P) => P.face('angry', 0.5) }),
  // punch family: fast, short, light
  crouchPunch: {
    id: 'b_cpunch', label: 'しゃがみパンチ', dur: 0.4, impact: 0.14, dmg: 4, range: 0.95, stun: 0.28, push: 0.06, gain: 7, level: 'mid',
    fn: attackKeys(0.4, [[0, CROUCH_POSE], [0.3, { ...CROUCH_POSE, rightUpperArm: [0, 1.5, 0.1], rightLowerArm: [0, 0, 0], spine: [0.2, 0.25, 0] }], [0.6, { ...CROUCH_POSE, rightUpperArm: [0, 1.5, 0.1], rightLowerArm: [0, 0, 0], spine: [0.2, 0.25, 0] }], [1, CROUCH_POSE]]),
  },
  airPunch: {
    id: 'b_apunch', label: '空中チョップ', dur: 0.45, impact: 0.16, dmg: 7, range: 1.05, stun: 0.4, push: 0.1, gain: 9, level: 'overhead',
    fn: attackKeys(0.45, [[0, JUMP_POSE], [0.3, { ...JUMP_POSE, rightUpperArm: [0.35, 1.4, 0], rightLowerArm: [0, 0.1, 0], spine: [0.3, 0.2, 0] }], [0.7, { ...JUMP_POSE, rightUpperArm: [0.35, 1.4, 0], rightLowerArm: [0, 0.1, 0], spine: [0.3, 0.2, 0] }], [1, JUMP_POSE]]),
  },
  // kick family: slower, longer, heavier
  sweep: {
    id: 'b_sweep', label: '足払い', dur: 0.85, impact: 0.36, dmg: 10, range: 1.3, stun: 0, push: 0.1, gain: 12, level: 'low', knockdown: true,
    fn: attackKeys(0.85, [
      [0, CROUCH_POSE],
      [0.25, { ...CROUCH_POSE, rightUpperLeg: [-1.0, 0, -0.9], rightLowerLeg: [0.6, 0, 0] }],
      [0.42, { ...CROUCH_POSE, rightUpperLeg: [-1.45, 0, -0.2], rightLowerLeg: [0.05, 0, 0], rightFoot: [0.4, 0, 0], spine: [0.45, -0.3, 0], _hips: [0, -0.45, 0] }],
      [0.7, { ...CROUCH_POSE, rightUpperLeg: [-1.45, 0, -0.2], rightLowerLeg: [0.05, 0, 0], rightFoot: [0.4, 0, 0], spine: [0.45, -0.3, 0], _hips: [0, -0.45, 0] }],
      [1, CROUCH_POSE],
    ]),
  },
  airKick: {
    id: 'b_akick', label: '空中キック', dur: 0.6, impact: 0.2, dmg: 11, range: 1.35, stun: 0.5, push: 0.18, gain: 12, level: 'overhead',
    fn: attackKeys(0.6, [
      [0, JUMP_POSE],
      [0.25, { ...JUMP_POSE, rightUpperLeg: [-1.3, 0, 0], rightLowerLeg: [0.1, 0, 0], rightFoot: [0.5, 0, 0], spine: [-0.2, 0, 0] }],
      [0.85, { ...JUMP_POSE, rightUpperLeg: [-1.3, 0, 0], rightLowerLeg: [0.1, 0, 0], rightFoot: [0.5, 0, 0], spine: [-0.2, 0, 0] }],
      [1, JUMP_POSE],
    ]),
  },
});
// attack heights: high (blocked standing or crouching), mid, low (crouch guard only), overhead (standing guard only)
for (const [k, lv] of [['jabR', 'high'], ['jabL', 'high'], ['upper', 'mid'], ['kick', 'mid'], ['dashkick', 'overhead'], ['special', 'mid'], ['punch', 'high']]) {
  BATTLE_MOTIONS[k].level = lv;
}

// =====================================================================
// battle v5: 弱中強 normals, special moves and a super (fighting-game style)
// Each move: { id, label, kind: 'normal'|'special'|'super', tier (1..3 for normals),
//   dur, hits: [{ t, dmg, stun, push, level, launch?, knockdown? }], range,
//   gain, advance?, invuln?: [t0, t1], projectile?: { t, speed }, beam?: { t0, t1, n }, fn }
// =====================================================================
const MP_POSE = { ...FIGHT, rightUpperArm: [0, 1.55, 0.05], rightLowerArm: [0, 0, 0], spine: [0.05, 0.45, 0], chest: [0, 0.15, 0], head: [0, -0.45, 0] };
const HP_WIND = { ...FIGHT, rightUpperArm: [0.6, 0.3, 1.15], rightLowerArm: [0, 1.9, 0], spine: [0, -0.35, 0], head: [0, 0.3, 0] };
const HP_POSE = {
  ...FIGHT,
  rightUpperArm: [0.1, 1.5, 0.15],
  rightLowerArm: [0, 0, 0],
  leftUpperArm: [0.4, -0.4, -1.1],
  leftLowerArm: [0, -1.8, 0],
  spine: [0.3, 0.55, 0],
  chest: [0.1, 0.2, 0],
  head: [-0.2, -0.6, 0],
  leftUpperLeg: [-0.95, 0, 0.25],
  leftLowerLeg: [1.0, 0, 0],
  rightUpperLeg: [0.35, 0, -0.25],
  rightLowerLeg: [0.35, 0, 0],
  _hips: [0, -0.16, 0.1],
};
const LK_POSE = { ...FIGHT, rightUpperLeg: [-0.95, 0, 0], rightLowerLeg: [0.25, 0, 0], rightFoot: [0.4, 0, 0], spine: [-0.08, 0, 0] };
const HK_CHAMBER = { ...FIGHT, rightUpperLeg: [-1.2, 0, -0.5], rightLowerLeg: [1.7, 0, 0], hips: [0, -0.35, 0], spine: [0, 0.2, 0] };
const HK_POSE = {
  ...FIGHT,
  rightUpperLeg: [-1.45, 0, -0.75],
  rightLowerLeg: [0.05, 0, 0],
  rightFoot: [0.5, 0, 0],
  leftUpperLeg: [0.05, 0, 0.15],
  leftLowerLeg: [0.15, 0, 0],
  hips: [0, -0.6, 0.15],
  spine: [-0.15, 0.4, 0.2],
  head: [0, 0.3, 0],
};
const C_MP = { ...CROUCH_POSE, rightUpperArm: [0, 1.55, 0.05], rightLowerArm: [0, 0, 0], spine: [0.25, 0.45, 0], head: [-0.1, -0.4, 0] };
const C_LK = { ...CROUCH_POSE, rightUpperLeg: [-1.4, 0, -0.15], rightLowerLeg: [0.6, 0, 0], rightFoot: [0.3, 0, 0] };
const C_MK = { ...CROUCH_POSE, rightUpperLeg: [-1.55, 0, -0.1], rightLowerLeg: [0.05, 0, 0], rightFoot: [0.45, 0, 0], spine: [0.4, 0, 0], _hips: [0, -0.44, 0] };
const J_LP = { ...JUMP_POSE, rightUpperArm: [0.2, 1.4, 0], rightLowerArm: [0, 0.2, 0] };
const J_HP = { ...JUMP_POSE, rightUpperArm: [0.5, 1.3, 0], rightLowerArm: [0, 0, 0], leftUpperArm: [0.5, -1.3, 0], leftLowerArm: [0, 0, 0], spine: [0.35, 0, 0] };
const J_LK = { ...JUMP_POSE, rightUpperLeg: [-1.1, 0, 0], rightLowerLeg: [0.4, 0, 0], rightFoot: [0.4, 0, 0] };
const J_HK = { ...JUMP_POSE, rightUpperLeg: [-1.35, 0, -0.3], rightLowerLeg: [0.05, 0, 0], rightFoot: [0.5, 0, 0], spine: [-0.25, 0.2, 0], hips: [0, -0.3, 0] };
const FB_WIND = {
  ...FIGHT,
  rightUpperArm: [0.6, 0.6, 1.1],
  rightLowerArm: [0, 1.8, 0],
  leftUpperArm: [0.5, -0.2, -1.0],
  leftLowerArm: [0, -1.7, 0],
  spine: [0, 0.5, 0],
  head: [0, -0.4, 0],
};
const FB_PUSH = {
  ...FIGHT,
  rightUpperArm: [0.05, 1.3, 0.1],
  rightLowerArm: [0, 0.15, 0],
  leftUpperArm: [0.05, -1.3, -0.1],
  leftLowerArm: [0, -0.15, 0],
  rightHand: [0, 0, -0.9],
  leftHand: [0, 0, 0.9],
  spine: [0.1, 0.25, 0],
  head: [0, -0.2, 0],
  leftUpperLeg: [-0.9, 0, 0.25],
  leftLowerLeg: [0.9, 0, 0],
  rightUpperLeg: [0.35, 0, -0.25],
  rightLowerLeg: [0.3, 0, 0],
  _hips: [0, -0.16, 0],
};
const DP_RISE = { ...UPPER_HIT, rightUpperArm: [-1.45, 1.5, 0], rightLowerArm: [0, 0.2, 0], leftUpperLeg: [-1.2, 0, 0.1], leftLowerLeg: [1.9, 0, 0], rightUpperLeg: [-0.2, 0, -0.1], rightLowerLeg: [0.3, 0, 0] };

const mv = (o) => o;
// attack easing: wind-ups start fast, strikes snap out with a little overshoot, recoveries ease back
const easeOut = (x) => 1 - (1 - x) * (1 - x);
const easeBack = (x) => {
  const c = 1.15;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function keyPoseStrike(P, phase, keys) {
  let i = 0;
  while (i < keys.length - 2 && phase >= keys[i + 1][0]) i++;
  const [p0, A] = keys[i];
  const [p1, B] = keys[i + 1];
  const x = p1 > p0 ? Math.min(1, Math.max(0, (phase - p0) / (p1 - p0))) : 0;
  const last = i === keys.length - 2;
  const strike = !last && keys[i + 2] && keys[i + 2][1] === B; // the next key holds this pose: it's the hit
  const k = last ? easeInOut(x) : strike ? easeBack(x) : easeOut(x);
  const bones = new Set([...Object.keys(A), ...Object.keys(B)]);
  for (const b of bones) {
    const a = A[b] || B[b];
    const c = B[b] || A[b];
    const v = [0, 1, 2].map((j) => a[j] + (c[j] - a[j]) * k);
    if (b === '_hips') P.move(v[0], v[1], v[2]);
    else P.set(b, v[0], v[1], v[2]);
  }
}
function seq(dur, keys, face = 0.9, hand = 'fist') {
  const ks = keys.map(([p, pose]) => [p, pose]);
  return (P, t) => {
    stand(P, t);
    // keep pose identity for hold detection, scale the hips per model
    const cache = new Map();
    keyPoseStrike(P, once(t, dur), ks.map(([p, pose]) => {
      if (!cache.has(pose)) cache.set(pose, poseH(P, pose));
      return [p, cache.get(pose)];
    }));
    P.hand('both', hand);
    P.face('angry', face);
  };
}
const H = (t, dmg, stun, push, level, extra = {}) => ({ t, dmg, stun, push, level, ...extra });

export const FG = {
  // ---- standing ----
  st_LP: mv({ id: 'f_stLP', label: '弱P', kind: 'normal', tier: 1, dur: 0.34, range: 1.0, gain: 5, hits: [H(0.1, 4, 0.26, 0.06, 'high')], fn: seq(0.34, [[0, FIGHT], [0.28, JAB_L], [0.55, JAB_L], [1, FIGHT]], 0.7) }),
  st_MP: mv({ id: 'f_stMP', label: '中P', kind: 'normal', tier: 2, dur: 0.5, range: 1.15, gain: 8, advance: 0.08, hits: [H(0.18, 8, 0.36, 0.12, 'high')], fn: seq(0.5, [[0, FIGHT], [0.33, MP_POSE], [0.6, MP_POSE], [1, FIGHT]]) }),
  st_HP: mv({ id: 'f_stHP', label: '強P', kind: 'normal', tier: 3, dur: 0.78, range: 1.25, gain: 12, advance: 0.15, hits: [H(0.32, 13, 0.5, 0.32, 'mid')], fn: seq(0.78, [[0, FIGHT], [0.25, HP_WIND], [0.42, HP_POSE], [0.68, HP_POSE], [1, FIGHT]], 1) }),
  st_LK: mv({ id: 'f_stLK', label: '弱K', kind: 'normal', tier: 1, dur: 0.4, range: 1.15, gain: 5, hits: [H(0.13, 5, 0.28, 0.08, 'mid')], fn: seq(0.4, [[0, FIGHT], [0.32, LK_POSE], [0.6, LK_POSE], [1, FIGHT]], 0.7) }),
  st_MK: mv({ id: 'f_stMK', label: '中K', kind: 'normal', tier: 2, dur: 0.62, range: 1.35, gain: 9, hits: [H(0.26, 9, 0.4, 0.18, 'mid')], fn: seq(0.62, [[0, FIGHT], [0.3, KF.kickChamber], [0.45, KF.kick], [0.7, KF.kick], [1, FIGHT]]) }),
  st_HK: mv({ id: 'f_stHK', label: '強K', kind: 'normal', tier: 3, dur: 0.9, range: 1.45, gain: 13, hits: [H(0.38, 14, 0.55, 0.38, 'high')], fn: seq(0.9, [[0, FIGHT], [0.25, HK_CHAMBER], [0.42, HK_POSE], [0.66, HK_POSE], [1, FIGHT]], 1) }),
  // ---- crouching ----
  cr_LP: mv({ id: 'f_crLP', label: 'しゃがみ弱P', kind: 'normal', tier: 1, dur: 0.34, range: 0.95, gain: 5, crouch: true, hits: [H(0.1, 4, 0.26, 0.05, 'mid')], fn: BATTLE_MOTIONS.crouchPunch.fn }),
  cr_MP: mv({ id: 'f_crMP', label: 'しゃがみ中P', kind: 'normal', tier: 2, dur: 0.5, range: 1.1, gain: 8, crouch: true, hits: [H(0.18, 7, 0.36, 0.1, 'mid')], fn: seq(0.5, [[0, CROUCH_POSE], [0.33, C_MP], [0.6, C_MP], [1, CROUCH_POSE]]) }),
  cr_HP: mv({ id: 'f_crHP', label: '対空アッパー', kind: 'normal', tier: 3, dur: 0.75, range: 1.0, gain: 12, crouch: true, hits: [H(0.3, 12, 0.6, 0.06, 'mid', { launch: 3.4 })], fn: BATTLE_MOTIONS.upper.fn }),
  cr_LK: mv({ id: 'f_crLK', label: 'しゃがみ弱K', kind: 'normal', tier: 1, dur: 0.38, range: 1.15, gain: 5, crouch: true, hits: [H(0.12, 4, 0.26, 0.05, 'low')], fn: seq(0.38, [[0, CROUCH_POSE], [0.3, C_LK], [0.6, C_LK], [1, CROUCH_POSE]], 0.7) }),
  cr_MK: mv({ id: 'f_crMK', label: 'しゃがみ中K', kind: 'normal', tier: 2, dur: 0.6, range: 1.35, gain: 9, crouch: true, hits: [H(0.24, 7, 0.4, 0.12, 'low')], fn: seq(0.6, [[0, CROUCH_POSE], [0.35, C_MK], [0.65, C_MK], [1, CROUCH_POSE]]) }),
  cr_HK: mv({ id: 'f_crHK', label: '足払い', kind: 'normal', tier: 3, dur: 0.85, range: 1.35, gain: 12, crouch: true, hits: [H(0.36, 10, 0, 0.1, 'low', { knockdown: true })], fn: BATTLE_MOTIONS.sweep.fn }),
  // ---- jumping (overheads) ----
  j_LP: mv({ id: 'f_jLP', label: 'ジャンプ弱P', kind: 'normal', tier: 1, air: true, dur: 0.4, range: 1.0, gain: 5, hits: [H(0.12, 5, 0.35, 0.08, 'overhead')], fn: seq(0.4, [[0, JUMP_POSE], [0.3, J_LP], [0.75, J_LP], [1, JUMP_POSE]], 0.7) }),
  j_MP: mv({ id: 'f_jMP', label: 'ジャンプ中P', kind: 'normal', tier: 2, air: true, dur: 0.45, range: 1.05, gain: 8, hits: [H(0.16, 8, 0.4, 0.1, 'overhead')], fn: BATTLE_MOTIONS.airPunch.fn }),
  j_HP: mv({ id: 'f_jHP', label: 'ジャンプ強P', kind: 'normal', tier: 3, air: true, dur: 0.55, range: 1.1, gain: 11, hits: [H(0.2, 12, 0.5, 0.18, 'overhead')], fn: seq(0.55, [[0, JUMP_POSE], [0.3, J_HP], [0.8, J_HP], [1, JUMP_POSE]], 1) }),
  j_LK: mv({ id: 'f_jLK', label: 'ジャンプ弱K', kind: 'normal', tier: 1, air: true, dur: 0.45, range: 1.15, gain: 5, hits: [H(0.13, 6, 0.35, 0.08, 'overhead')], fn: seq(0.45, [[0, JUMP_POSE], [0.3, J_LK], [0.8, J_LK], [1, JUMP_POSE]], 0.7) }),
  j_MK: mv({ id: 'f_jMK', label: 'ジャンプ中K', kind: 'normal', tier: 2, air: true, dur: 0.6, range: 1.35, gain: 9, hits: [H(0.2, 9, 0.45, 0.15, 'overhead')], fn: BATTLE_MOTIONS.airKick.fn }),
  j_HK: mv({ id: 'f_jHK', label: 'ジャンプ強K', kind: 'normal', tier: 3, air: true, dur: 0.65, range: 1.45, gain: 12, hits: [H(0.24, 13, 0.55, 0.22, 'overhead')], fn: seq(0.65, [[0, JUMP_POSE], [0.3, J_HK], [0.85, J_HK], [1, JUMP_POSE]], 1) }),
  // ---- specials ----
  fireball: mv({
    id: 'f_fireball', label: '気功弾', kind: 'special', dur: 0.85, range: 0, gain: 8, hits: [], projectile: { t: 0.3 },
    fn: (P, t) => {
      seq(0.85, [[0, FIGHT], [0.22, FB_WIND], [0.38, FB_PUSH], [0.8, FB_PUSH], [1, FIGHT]], 1, 'open')(P, t);
      P.face('aa', t > 0.25 && t < 0.6 ? 0.9 : 0);
    },
  }),
  shoryu: mv({
    id: 'f_shoryu', label: '昇龍拳', kind: 'special', dur: 1.05, range: 1.05, gain: 10, invuln: [0, 0.28],
    hits: [H(0.14, 9, 0.6, 0.05, 'mid', { launch: 3.6 }), H(0.3, 5, 0.6, 0.05, 'mid', { launch: 3.2 })],
    fn: (P, t) => {
      const p = once(t, 1.05);
      seq(1.05, [[0, UPPER_LOAD], [0.12, UPPER_LOAD], [0.3, DP_RISE], [0.7, DP_RISE], [1, FIGHT]], 1)(P, t);
      const lift = p < 0.12 ? 0 : p < 0.45 ? Math.sin(((p - 0.12) / 0.33) * Math.PI / 2) : p < 0.85 ? Math.cos(((p - 0.45) / 0.4) * Math.PI / 2) : 0;
      P.move(0, lift * 0.75 * P.h, 0);
      P.face('aa', p > 0.15 && p < 0.6 ? 0.9 : 0);
    },
  }),
  tatsu: mv({
    id: 'f_tatsu', label: '旋風脚', kind: 'special', dur: 1.15, range: 1.25, gain: 10, advance: 1.0,
    hits: [H(0.3, 5, 0.45, 0.06, 'mid'), H(0.52, 5, 0.45, 0.06, 'mid'), H(0.74, 6, 0.6, 0.35, 'mid', { knockdown: true })],
    fn: (P, t) => {
      stand(P, t);
      const p = once(t, 1.15);
      const k = p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 1;
      const spin = Math.max(0, Math.min(1, (p - 0.15) / 0.7));
      P.set('hips', 0, -spin * Math.PI * 6, 0.15 * k);
      P.set('rightUpperLeg', -0.2 * k, 0, -1.45 * k);
      P.set('rightLowerLeg', 0.05, 0, 0);
      P.set('rightFoot', 0.4 * k, 0, 0);
      P.set('leftUpperLeg', -1.2 * k, 0, 0.1);
      P.set('leftLowerLeg', 2.0 * k, 0, 0);
      P.set('leftUpperArm', 0, 0, -1.25 + 1.0 * k);
      P.set('rightUpperArm', 0, 0, 1.25 - 1.0 * k);
      P.move(0, Math.sin(Math.min(1, p / 0.9) * Math.PI) * 0.4 * P.h, 0);
      P.hand('both', 'fist');
      P.face('angry', 1);
      P.face('aa', 0.6 * k);
    },
  }),
  super: mv({
    id: 'f_super', label: '真・気功波', kind: 'super', dur: 2.1, range: 6, gain: 0, beam: { t0: 0.55, t1: 1.65, n: 6 },
    hits: [0.65, 0.82, 0.99, 1.16, 1.33, 1.5].map((tt, i, a) => H(tt, i === a.length - 1 ? 10 : 5, 0.6, i === a.length - 1 ? 0.6 : 0.03, 'mid', i === a.length - 1 ? { knockdown: true } : {})),
    fn: (P, t) => {
      seq(2.1, [[0, FIGHT], [0.18, FB_WIND], [0.26, FB_WIND], [0.32, FB_PUSH], [0.85, FB_PUSH], [1, FIGHT]], 1, 'open')(P, t);
      P.face('aa', t > 0.5 && t < 1.7 ? 1 : 0);
    },
  }),
};

// quick, smooth transitions in battle: attacks cut in fast, stances settle softly
for (const m of Object.values(FG)) m.blendIn = m.kind === 'super' ? 0.1 : 0.06;
for (const k of ['fight', 'step', 'guard', 'crouch', 'crouchGuard', 'jump', 'air']) if (BATTLE_MOTIONS[k]) BATTLE_MOTIONS[k].blendIn = 0.14;
for (const k of ['upper', 'sweep', 'airKick', 'airPunch', 'crouchPunch', 'dashkick', 'throw']) if (BATTLE_MOTIONS[k]) BATTLE_MOTIONS[k].blendIn = 0.06;

// ---------- 🕶️ bullet-time acrobatics (slow, dodging while shooting) ----------
// hips can take a quaternion so the whole body can tumble on two axes at once
const qAxis = (x, y, z, a) => {
  const s = Math.sin(a / 2);
  return { x: x * s, y: y * s, z: z * s, w: Math.cos(a / 2) };
};
const qMul = (a, b) => ({
  x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
  y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
  z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  isQuaternion: true,
});
const GUNS2 = [
  ['rightHand', 'gun'],
  ['leftHand', 'gun'],
];
// rapid alternating fire; returns [rightRecoil, leftRecoil]
function fireBoth(P, t, period = 0.22, on = true) {
  const rr = recoilAt(t, period);
  const rl = recoilAt(t, period, period / 2);
  if (on) {
    const f = [];
    if (rr > 0.75) f.push('rightHand');
    if (rl > 0.75) f.push('leftHand');
    if (f.length) P.fx.flash = f;
  }
  return [on ? rr : 0, on ? rl : 0];
}
const btFace = (P) => {
  P.face('angry', 0.45);
  P.face('surprised', 0.15);
};

ACTION_MOTIONS.push(
  {
    id: 'bt_lean',
    label: 'のけぞり回避撃ち',
    icon: '🕶️',
    bulletTime: true,
    props: GUNS2,
    fn(P, t) {
      stand(P, t);
      const p = (t / 6) % 1;
      // lean back slowly, hold while the bullets pass, come back up
      const k = smooth(seg(p, 0.12, 0.42)) * (1 - smooth(seg(p, 0.66, 0.88)));
      P.set('hips', -1.15 * k, 0, 0);
      P.move(0, -0.23 * P.h * k, -0.2 * P.h * k);
      P.set('leftUpperLeg', 0.35 * k, 0, 0.12 * k);
      P.set('rightUpperLeg', 0.35 * k, 0, -0.12 * k);
      P.set('leftLowerLeg', 1.1 * k, 0, 0);
      P.set('rightLowerLeg', 1.1 * k, 0, 0);
      P.set('leftFoot', -0.3 * k, 0, 0);
      P.set('rightFoot', -0.3 * k, 0, 0);
      P.set('spine', -0.3 * k, 0, 0);
      P.set('chest', -0.2 * k, 0, 0);
      P.set('neck', 0.35 * k, 0, 0);
      P.set('head', 0.3 * k, 0, 0);
      const [rr, rl] = fireBoth(P, t, 0.24, k < 0.15 || k > 0.6);
      // right gun keeps firing; the left arm swings out for balance at the deepest point
      aimRight(P, rr);
      P.add('rightUpperArm', -0.6 * k, 0, 0);
      const flail = k * (0.6 + 0.4 * Math.sin(t * 1.3));
      P.set('leftUpperArm', -0.05 - rl * 0.15 - 0.3 * flail, -1.45 * (1 - flail), -0.05 + 0.9 * flail);
      P.set('leftLowerArm', 0, -0.3 * flail, 0);
      P.set('leftHand', 0, 0, rl * 0.25);
      P.hand('both', 'fist');
      btFace(P);
    },
  },
  {
    id: 'bt_cork',
    label: 'きりもみ回転撃ち',
    icon: '🌪️',
    bulletTime: true,
    props: GUNS2,
    fn(P, t) {
      stand(P, t);
      const p = (t / 4.5) % 1;
      const j = jumpPhase(P, p, 0.15, 0.82);
      const [rr, rl] = fireBoth(P, t, 0.2);
      if (j.air >= 0) {
        const a = j.air;
        // tip over onto the side, then spin around the body's long axis
        const tilt = smooth(seg(a, 0, 0.22)) * (1 - smooth(seg(a, 0.82, 1)));
        const spin = smooth(seg(a, 0.08, 0.92)) * TAU * 2;
        P.setQ('hips', qMul(qAxis(0, 0, 1, (-Math.PI / 2) * tilt), qAxis(0, 1, 0, spin)));
        P.move(0.25 * P.h * Math.sin(a * Math.PI), j.up * 0.85 * P.h + 0.35 * P.h * tilt, 0);
        // arms out wide, both guns firing outward while spinning
        P.set('rightUpperArm', 0, 0.2, -rr * 0.2);
        P.set('leftUpperArm', 0, -0.2, rl * 0.2);
        P.set('rightLowerArm', 0, 0, 0);
        P.set('leftLowerArm', 0, 0, 0);
        for (const s of ['left', 'right']) {
          P.set(`${s}UpperLeg`, 0, 0, 0);
          P.set(`${s}LowerLeg`, 0.1, 0, 0);
          P.set(`${s}Foot`, 0.5, 0, 0);
        }
        P.set('head', 0, 0, 0.3 * tilt);
      } else {
        aimRight(P, rr);
        aimLeft(P, rl);
      }
      P.hand('both', 'fist');
      btFace(P);
    },
  },
  {
    id: 'bt_dive',
    label: '横っ飛び撃ち',
    icon: '🐬',
    bulletTime: true,
    props: GUNS2,
    fn(P, t) {
      stand(P, t);
      const p = (t / 4.2) % 1;
      const j = jumpPhase(P, p, 0.14, 0.62);
      const [rr, rl] = fireBoth(P, t, 0.2, p > 0.12 && p < 0.8);
      aimRight(P, rr);
      aimLeft(P, rl);
      let lie = 0;
      let x = 0;
      if (j.air >= 0) {
        const a = j.air;
        lie = smooth(seg(a, 0, 0.35));
        x = 1.5 * P.h * smooth(a);
        P.move(0, j.up * 0.45 * P.h, 0);
      } else if (p >= 0.62) {
        // slide on the floor, then get back up and return to the start
        const g = seg(p, 0.62, 1);
        lie = 1 - smooth(seg(g, 0.45, 0.85));
        x = 1.5 * P.h * (1 - smooth(seg(g, 0.4, 1)));
      }
      // body horizontal, head leading towards +X, face and guns towards the camera
      P.set('hips', 0, 0, -1.45 * lie);
      P.move(x, -(P.h - 0.24 * P.h) * lie, 0);
      P.set('spine', 0, 0, 0.15 * lie);
      P.set('neck', 0, 0, 0.35 * lie);
      P.set('head', 0, 0, 0.45 * lie);
      // aim back down to the target while lying sideways
      P.add('rightUpperArm', 0, 0, 0.35 * lie);
      P.add('leftUpperArm', 0, 0, 0.35 * lie);
      P.set('leftUpperLeg', -0.3 * lie, 0, -0.15 * lie);
      P.set('rightUpperLeg', 0.15 * lie, 0, -0.1 * lie);
      P.set('leftLowerLeg', 0.5 * lie, 0, 0);
      P.set('rightLowerLeg', 0.2 * lie, 0, 0);
      P.hand('both', 'fist');
      btFace(P);
    },
  },
  {
    id: 'bt_flip',
    label: 'バク宙撃ち',
    icon: '🎯',
    bulletTime: true,
    props: GUNS2,
    fn(P, t) {
      stand(P, t);
      const p = (t / 3.8) % 1;
      const j = jumpPhase(P, p, 0.2, 0.8);
      const [rr, rl] = fireBoth(P, t, 0.2);
      aimRight(P, rr);
      aimLeft(P, rl);
      if (j.air >= 0) {
        // a slow layout backflip, body straight, guns firing the whole way round
        const a = j.air;
        P.set('hips', -smooth(a) * TAU, 0, 0);
        P.move(0, j.up * 1.0 * P.h + Math.sin(a * Math.PI) * 0.15 * P.h, -0.2 * P.h * a);
        P.set('spine', -0.15 * Math.sin(a * Math.PI), 0, 0);
        for (const s of ['left', 'right']) {
          P.set(`${s}UpperLeg`, 0.1 * Math.sin(a * Math.PI), 0, 0);
          P.set(`${s}LowerLeg`, 0.15, 0, 0);
          P.set(`${s}Foot`, 0.5, 0, 0);
        }
      }
      P.hand('both', 'fist');
      btFace(P);
    },
  }
);
