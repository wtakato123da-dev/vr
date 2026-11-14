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
