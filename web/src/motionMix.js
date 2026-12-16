// 🧩 Layered motion: pick a head move, an arm move, a leg move and a posture
// separately and play them at the same time. Each layer is evaluated on its
// own PoseBuilder and only its body part is copied into the final pose.
import { MOTIONS, PoseBuilder, stand } from './motions.js';

const byId = (id) => MOTIONS.find((m) => m.id === id);
const TAU = Math.PI * 2;

const HEAD_BONES = ['neck', 'head', 'leftEye', 'rightEye'];
const ARM_BONES = ['leftShoulder', 'rightShoulder', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand'];

// ---- legs (standing posture only) ----
const LEGS = {
  stride(P, t) {
    // walking in place with a real forward/back stride
    stand(P, t);
    const w = t * TAU * 0.95;
    const s = Math.sin(w);
    const c = Math.cos(w);
    P.set('leftUpperLeg', -s * 0.45, 0, 0);
    P.set('rightUpperLeg', s * 0.45, 0, 0);
    P.set('leftLowerLeg', Math.max(0, c) * 0.7 + 0.05, 0, 0);
    P.set('rightLowerLeg', Math.max(0, -c) * 0.7 + 0.05, 0, 0);
    P.set('leftFoot', s * 0.15, 0, 0);
    P.set('rightFoot', -s * 0.15, 0, 0);
    P.move(0, -Math.abs(c) * 0.015 * P.h, 0);
    P.set('leftUpperArm', s * 0.4, 0, -1.25);
    P.set('rightUpperArm', -s * 0.4, 0, 1.25);
    P.set('leftLowerArm', 0, -0.4, 0);
    P.set('rightLowerArm', 0, 0.4, 0);
    P.set('hips', 0, s * 0.1, 0);
    P.set('spine', 0.02, -s * 0.08, 0);
  },
  step(P, t) {
    // side-to-side dance step
    stand(P, t);
    const b = t * 2;
    const side = Math.sin(b * Math.PI * 0.5);
    const bounce = Math.abs(Math.sin(b * Math.PI));
    P.move(side * 0.05, -bounce * 0.035, 0);
    P.set('hips', 0, side * 0.15, side * 0.06);
    P.set('spine', 0, -side * 0.1, -side * 0.06);
    P.set('leftUpperLeg', -bounce * 0.25, 0, Math.max(0, side) * 0.25);
    P.set('rightUpperLeg', -bounce * 0.25, 0, -Math.max(0, -side) * 0.25);
    P.set('leftLowerLeg', bounce * 0.45, 0, 0);
    P.set('rightLowerLeg', bounce * 0.45, 0, 0);
  },
};

// ---- postures ----
const POSTURES = {
  squat(P, t) {
    stand(P, t);
    const br = Math.sin(t * 1.6);
    P.move(0, -0.38 * (P.h / 0.9), 0);
    P.set('leftUpperLeg', -1.55, 0, -0.1);
    P.set('rightUpperLeg', -1.55, 0, 0.1);
    P.set('leftLowerLeg', 2.3, 0, 0);
    P.set('rightLowerLeg', 2.3, 0, 0);
    P.set('leftFoot', -0.75, 0, 0);
    P.set('rightFoot', -0.75, 0, 0);
    P.set('spine', 0.35 + br * 0.01, 0, 0);
    P.set('head', 0.1, 0, 0);
    P.set('leftUpperArm', -0.8, -0.3, -1.1);
    P.set('rightUpperArm', -0.8, 0.3, 1.1);
    P.set('leftLowerArm', 0, -0.6, 0);
    P.set('rightLowerArm', 0, 0.6, 0);
  },
};

export const MIX_PARTS = [
  {
    key: 'head',
    label: '🙂 頭',
    options: [
      ['auto', 'おまかせ'],
      ['nod', 'うなずく'],
      ['shake', 'いやいや'],
      ['tilt', '首かしげ'],
      ['look', 'きょろきょろ'],
      ['sing', '歌う'],
    ],
  },
  {
    key: 'arms',
    label: '🙌 腕',
    options: [
      ['auto', 'おまかせ'],
      ['banzai', 'バンザイ'],
      ['stretch', 'のび'],
      ['wave', '手を振る'],
      ['bye', '両手バイバイ'],
      ['guts', 'ガッツポーズ'],
      ['peace', 'ピース'],
      ['clap', '拍手'],
      ['armcross', '腕組み'],
      ['salute', '敬礼'],
      ['pray', 'お祈り'],
      ['heart', 'ハート'],
      ['think', '考え中'],
      ['karaoke', 'カラオケのマイク'],
      ['popcorn', 'ポップコーン'],
    ],
  },
  {
    key: 'legs',
    label: '🦵 脚',
    options: [
      ['none', '止まる'],
      ['walk', '足ぶみ'],
      ['stride', '歩く'],
      ['dash', '走る'],
      ['jump', 'ジャンプ'],
      ['step', 'ステップ'],
    ],
  },
  {
    key: 'posture',
    label: '🧎 姿勢',
    options: [
      ['stand', '立つ'],
      ['squat', 'しゃがみ'],
      ['yankee', 'ヤンキー座り'],
      ['chairsit', 'イスに座る'],
      ['sidelie', '寝そべり'],
    ],
  },
];

export const MIX_DEFAULT = { head: 'auto', arms: 'auto', legs: 'none', posture: 'stand' };

function layer(fn, t, h) {
  const L = new PoseBuilder();
  L.h = h;
  fn(L, t);
  return L;
}
const fnOf = (id) => {
  if (LEGS[id]) return LEGS[id];
  if (POSTURES[id]) return POSTURES[id];
  const m = byId(id);
  return m ? m.fn.bind(m) : stand;
};

// Builds a motion object (same shape as the entries of MOTIONS).
export function makeMixMotion(sel) {
  const s = { ...MIX_DEFAULT, ...sel };
  const standing = s.posture === 'stand';
  const name = MIX_PARTS.map((p) => (p.options.find((o) => o[0] === s[p.key]) || [, ''])[1])
    .filter((l, i) => !(l === 'おまかせ' || (i === 2 && (!standing || l === '止まる')) || (i === 3 && l === '立つ')))
    .join('＋');
  return {
    id: 'mix',
    sitChair: s.posture === 'chairsit',
    props: s.arms !== 'auto' && byId(s.arms) && byId(s.arms).props ? byId(s.arms).props.filter(([b]) => b !== 'hips' || s.posture === 'chairsit') : undefined,
    label: name || '組み合わせ',
    icon: '🧩',
    mix: s,
    fn(P, t) {
      // base: the posture, or (when standing) the leg move
      const baseFn = !standing ? fnOf(s.posture) : s.legs === 'none' ? (Q, tt) => { stand(Q, tt); Q.set('neck', 0, Math.sin(tt * 0.4) * 0.05, 0); } : fnOf(s.legs);
      const base = layer(baseFn, t, P.h);
      for (const [b, r] of base.rot) P.rot.set(b, r);
      P.hips = base.hips.slice();
      Object.assign(P.expr, base.expr);
      P.hands = { ...base.hands };
      Object.assign(P.fx, base.fx);
      let face = null;
      if (s.arms !== 'auto') {
        const A = layer(fnOf(s.arms), t, P.h);
        for (const b of ARM_BONES) {
          if (A.rot.has(b)) P.rot.set(b, A.rot.get(b));
          else P.rot.delete(b);
        }
        P.hands = { ...A.hands };
        face = A.expr;
      }
      if (s.head !== 'auto') {
        const H = layer(fnOf(s.head), t, P.h);
        for (const b of HEAD_BONES) {
          if (H.rot.has(b)) P.rot.set(b, H.rot.get(b));
          else P.rot.delete(b);
        }
        face = H.expr;
      }
      if (face) {
        for (const k in P.expr) delete P.expr[k];
        Object.assign(P.expr, face);
      }
    },
  };
}
