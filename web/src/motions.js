// Procedural motions for VRM normalized humanoid bones.
//
// Conventions (normalized rig, model faces +Z, model's left = +X):
//   head/spine  x+ = lean/look down,  y+ = turn to model's left,  z+ = tilt to model's right
//   left arm    z- = lower (from T-pose), z+ = raise;   right arm mirrored (z+ = lower)
//   arm/leg     x- = swing forward (Euler order XYZ, so x is applied after z)
//   lower leg   x+ = bend knee
//   fingers     right: z+ = curl, left: z- = curl

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (v) => {
  v = clamp01(v);
  return v * v * (3 - 2 * v);
};
// 0 -> 1 -> 0 over one period with holds, p in [0,1)
export const pulse = (p, rise = 0.25, hold = 0.35) => {
  if (p < rise) return smooth(p / rise);
  if (p < rise + hold) return 1;
  if (p < rise * 2 + hold) return 1 - smooth((p - rise - hold) / rise);
  return 0;
};

export class PoseBuilder {
  constructor() {
    this.rot = new Map(); // bone -> [x, y, z]
    this.hips = [0, 0, 0];
    this.expr = {};
    this.hands = { left: null, right: null };
    this.h = 0.9; // hips height of the model (set by the viewer), for scaling jumps/rolls
    this.fx = {}; // effects, e.g. { flash: ['rightHand'] }
  }
  // set a rotation given as a quaternion ({x, y, z, w, isQuaternion})
  setQ(bone, q) {
    this.rot.set(bone, q);
    return this;
  }
  set(bone, x = 0, y = 0, z = 0) {
    this.rot.set(bone, [x, y, z]);
    return this;
  }
  add(bone, x = 0, y = 0, z = 0) {
    const e = this.rot.get(bone) || [0, 0, 0];
    e[0] += x;
    e[1] += y;
    e[2] += z;
    this.rot.set(bone, e);
    return this;
  }
  move(x = 0, y = 0, z = 0) {
    this.hips[0] += x;
    this.hips[1] += y;
    this.hips[2] += z;
    return this;
  }
  face(name, w) {
    this.expr[name] = Math.max(this.expr[name] || 0, w);
    return this;
  }
  hand(side, shape) {
    if (side === 'both') {
      this.hands.left = shape;
      this.hands.right = shape;
    } else this.hands[side] = shape;
    return this;
  }
}

// ---------- hand shapes ----------
const FINGERS = ['Index', 'Middle', 'Ring', 'Little'];
const JOINTS = ['Proximal', 'Intermediate', 'Distal'];

const HAND_SHAPES = {
  open: { curl: [0.1, 0.1, 0.1, 0.1], thumb: 0.1, spread: 0.05 },
  relax: { curl: [0.3, 0.4, 0.5, 0.55], thumb: 0.25, spread: 0 },
  fist: { curl: [1.4, 1.4, 1.4, 1.4], thumb: 0.9, spread: 0 },
  peace: { curl: [0, 0, 1.4, 1.4], thumb: 0.9, spread: 0.2 },
  point: { curl: [0, 1.4, 1.4, 1.4], thumb: 0.9, spread: 0 },
};
export const HAND_SHAPE_LABELS = [
  ['auto', 'おまかせ'],
  ['open', 'パー'],
  ['fist', 'グー'],
  ['peace', 'ピース'],
  ['point', '指さし'],
];

export function applyHandShape(P, side, shapeName) {
  const s = HAND_SHAPES[shapeName];
  if (!s) return;
  const sign = side === 'right' ? 1 : -1;
  FINGERS.forEach((f, i) => {
    const c = s.curl[i];
    JOINTS.forEach((j, k) => {
      const spreadY = k === 0 ? (i === 0 ? s.spread : i === 1 ? -s.spread * 0.5 : 0) * sign : 0;
      P.set(`${side}${f}${j}`, 0, spreadY, sign * c * (k === 2 ? 0.8 : 1));
    });
  });
  P.set(`${side}ThumbMetacarpal`, 0, sign * s.thumb * 0.4, sign * s.thumb * 0.2);
  P.set(`${side}ThumbProximal`, 0, sign * s.thumb * 0.5, 0);
  P.set(`${side}ThumbDistal`, 0, sign * s.thumb * 0.6, 0);
}

// Mirror a pose front/back (negate x and z rotations, hips x/z offset).
export function mirrorPose(P) {
  for (const e of P.rot.values()) {
    if (e.isQuaternion) {
      e.x = -e.x;
      e.z = -e.z;
    } else {
      e[0] = -e[0];
      e[2] = -e[2];
    }
  }
  P.hips[0] = -P.hips[0];
  P.hips[2] = -P.hips[2];
  return P;
}

// Mirror a pose left/right (for the partner's ミラー mode): swap left*/right* bones,
// negate y and z rotations and the sideways hips offset.
export function mirrorLR(P) {
  const out = new Map();
  for (const [b, e] of P.rot) {
    const nb = b.startsWith('left') ? 'right' + b.slice(4) : b.startsWith('right') ? 'left' + b.slice(5) : b;
    if (e.isQuaternion) out.set(nb, { x: e.x, y: -e.y, z: -e.z, w: e.w, isQuaternion: true });
    else out.set(nb, [e[0], -e[1], -e[2]]);
  }
  P.rot = out;
  P.hips[0] = -P.hips[0];
  const h = P.hands;
  P.hands = { left: h.right, right: h.left };
  const ex = {};
  for (const [n, v] of Object.entries(P.expr)) {
    ex[n === 'blinkLeft' ? 'blinkRight' : n === 'blinkRight' ? 'blinkLeft' : n] = v;
  }
  P.expr = ex;
  return P;
}

// ---------- base stance ----------
export function stand(P, t, amount = 1) {
  const breath = Math.sin(t * 1.6) * amount;
  P.set('leftUpperArm', 0, 0, -1.25 + breath * 0.02);
  P.set('rightUpperArm', 0, 0, 1.25 - breath * 0.02);
  P.set('leftLowerArm', 0, -0.2, 0);
  P.set('rightLowerArm', 0, 0.2, 0);
  P.set('spine', breath * 0.01, 0, 0);
  P.set('chest', breath * 0.015, 0, 0);
  P.hand('both', 'relax');
}


// ---------- keyframe helper ----------
// keys: [[phase0..1, pose], ...]; pose = { bone: [x,y,z], _hips: [x,y,z] }
// Bones missing from one key hold the neighbour's value.
export function keyPose(P, phase, keys) {
  let i = 0;
  while (i < keys.length - 2 && phase >= keys[i + 1][0]) i++;
  const [p0, A] = keys[i];
  const [p1, B] = keys[i + 1];
  const k = smooth(p1 > p0 ? (phase - p0) / (p1 - p0) : 0);
  const bones = new Set([...Object.keys(A), ...Object.keys(B)]);
  for (const b of bones) {
    const a = A[b] || B[b];
    const c = B[b] || A[b];
    const v = [0, 1, 2].map((j) => a[j] + (c[j] - a[j]) * k);
    if (b === '_hips') P.move(v[0], v[1], v[2]);
    else P.set(b, v[0], v[1], v[2]);
  }
  return k;
}

// kung fu poses (VRM 1.0 orientation)
const KF_LEGS = {
  leftUpperLeg: [-0.5, 0, 0.35],
  rightUpperLeg: [-0.5, 0, -0.35],
  leftLowerLeg: [0.9, 0, 0],
  rightLowerLeg: [0.9, 0, 0],
  leftFoot: [-0.4, 0, -0.2],
  rightFoot: [-0.4, 0, 0.2],
  _hips: [0, -0.12, 0],
};
const KF_CHAMBER_R = { rightUpperArm: [0.5, 0, 1.25], rightLowerArm: [0, 1.8, 0] };
const KF_CHAMBER_L = { leftUpperArm: [0.5, 0, -1.25], leftLowerArm: [0, -1.8, 0] };
export const KF = {
  stance: {
    ...KF_LEGS,
    leftUpperArm: [0, -1.2, -0.3],
    leftLowerArm: [0, -0.3, 0],
    ...KF_CHAMBER_R,
    spine: [0, 0, 0],
    head: [0, 0, 0],
  },
  ready: { ...KF_LEGS, ...KF_CHAMBER_R, ...KF_CHAMBER_L, spine: [0, 0, 0], head: [0, 0, 0] },
  punchR: {
    ...KF_LEGS,
    rightUpperArm: [0, 1.5, 0.1],
    rightLowerArm: [0, 0, 0],
    ...KF_CHAMBER_L,
    spine: [0, 0.3, 0],
    head: [0, -0.25, 0],
  },
  punchL: {
    ...KF_LEGS,
    leftUpperArm: [0, -1.5, -0.1],
    leftLowerArm: [0, 0, 0],
    ...KF_CHAMBER_R,
    spine: [0, -0.3, 0],
    head: [0, 0.25, 0],
  },
  kickChamber: {
    leftUpperLeg: [-0.15, 0, 0.05],
    leftLowerLeg: [0.3, 0, 0],
    leftFoot: [-0.1, 0, 0],
    rightUpperLeg: [-1.4, 0, 0],
    rightLowerLeg: [1.9, 0, 0],
    rightFoot: [0.2, 0, 0],
    _hips: [0, -0.04, 0],
    leftUpperArm: [0, -1.0, -0.6],
    leftLowerArm: [0, -1.3, 0],
    rightUpperArm: [0, 1.0, 0.6],
    rightLowerArm: [0, 1.3, 0],
    spine: [-0.1, 0, 0],
    head: [0.05, 0, 0],
  },
  kick: {
    leftUpperLeg: [-0.1, 0, 0.05],
    leftLowerLeg: [0.2, 0, 0],
    leftFoot: [-0.1, 0, 0],
    rightUpperLeg: [-1.7, 0, 0],
    rightLowerLeg: [0.05, 0, 0],
    rightFoot: [0.4, 0, 0],
    _hips: [0, -0.02, 0],
    leftUpperArm: [0, -1.0, -0.6],
    leftLowerArm: [0, -1.3, 0],
    rightUpperArm: [0.3, 0.6, 1.0],
    rightLowerArm: [0, 0.6, 0],
    spine: [-0.25, 0, 0],
    head: [0.15, 0, 0],
  },
};

function kungfuFace(P, k = 0.6) {
  P.face('angry', k);
}

// ---------- motions ----------
// Each motion: { id, label, icon, fn(P, t) }  (t = seconds, already speed-scaled)
// singing: vowels following a little melody, head swaying to the beat
export function singFace(P, t) {
  const beat = t * 2.1;
  const sw = Math.sin(beat * Math.PI * 0.5);
  const VOW = ['aa', 'ih', 'ou', 'ee', 'oh', 'aa', 'oh', 'ih'];
  const note = Math.floor(beat * 2);
  const v = VOW[note % VOW.length];
  const f = beat * 2 - note;
  const open = Math.sin(Math.min(1, f / 0.85) * Math.PI) * (note % 8 === 7 ? 0.3 : 0.85);
  P.face(v, open);
  P.face('happy', 0.5);
  P.face('blink', 0.35 + (note % 16 >= 12 ? 0.55 : 0)); // eyes closed on the long notes
  P.set('neck', -0.05, sw * 0.08, sw * 0.06);
  P.set('head', -0.08 + Math.abs(Math.sin(beat * Math.PI)) * 0.05, sw * 0.1, sw * 0.1);
}

export const MOTIONS = [
  {
    id: 'idle',
    label: '待機',
    icon: '🧍',
    fn(P, t) {
      stand(P, t);
      const sway = Math.sin(t * 0.6);
      P.add('spine', 0, 0, sway * 0.015);
      P.set('neck', 0, Math.sin(t * 0.4) * 0.05, sway * 0.02);
    },
  },
  {
    // The "arms up" look from the VRM 0.x orientation bug, kept on request:
    // the idle motion mirrored (x/z negated). Tap reactions are mirrored too.
    id: 'armsup',
    label: '手を上げて待機',
    icon: '🙆',
    mirrorReactions: true,
    // in the original bug every tap landed on the "other" reaction (ほんわか face + hop)
    reactionPart: 'other',
    fn(P, t) {
      MOTIONS[0].fn(P, t);
      mirrorPose(P);
    },
  },
  {
    id: 'still',
    label: '静止',
    icon: '🗿',
    fn(P) {
      stand(P, 0, 0);
    },
  },
  {
    id: 'wave',
    label: '手を振る',
    icon: '👋',
    fn(P, t) {
      stand(P, t);
      const w = Math.sin(t * 7);
      P.set('rightUpperArm', 0, 0.3, 0.25);
      P.set('rightLowerArm', 0, 0, -Math.PI / 2 - 0.25 + w * 0.35);
      P.set('rightHand', 0, 0, w * 0.15);
      P.hand('right', 'open');
      P.set('head', 0, 0.05, 0.08);
      P.add('spine', 0, 0, -0.03);
      P.face('happy', 0.7);
    },
  },
  {
    id: 'bye',
    label: '両手でバイバイ',
    icon: '🙌',
    fn(P, t) {
      stand(P, t);
      const w = Math.sin(t * 7);
      P.set('rightUpperArm', 0, 0.3, 0.35);
      P.set('rightLowerArm', 0, 0, -Math.PI / 2 - 0.35 + w * 0.35);
      P.set('leftUpperArm', 0, -0.3, -0.35);
      P.set('leftLowerArm', 0, 0, Math.PI / 2 + 0.35 + w * 0.35);
      P.hand('both', 'open');
      P.set('head', 0, 0, Math.sin(t * 3.5) * 0.08);
      P.face('happy', 1);
    },
  },
  {
    id: 'nod',
    label: 'うなずく',
    icon: '🙂',
    fn(P, t) {
      stand(P, t);
      const p = (t * 0.7) % 1;
      const n = p < 0.5 ? Math.max(0, Math.sin((p / 0.5) * TAU)) : 0;
      P.set('neck', n * 0.15, 0, 0);
      P.set('head', n * 0.25, 0, 0);
      P.face('relaxed', 0.4);
    },
  },
  {
    id: 'shake',
    label: 'いやいや',
    icon: '🙅',
    fn(P, t) {
      stand(P, t);
      const s = Math.sin(t * 9) * (0.6 + 0.4 * Math.sin(t * 1.3));
      P.set('neck', 0, s * 0.2, 0);
      P.set('head', 0.05, s * 0.3, 0);
      P.face('angry', 0.5);
      P.face('sad', 0.3);
    },
  },
  {
    id: 'tilt',
    label: '首かしげ',
    icon: '🤔',
    fn(P, t) {
      stand(P, t);
      const s = Math.sin(t * 1.2);
      const k = Math.sign(s) * smooth(Math.abs(s) * 1.4);
      P.set('neck', 0, 0, k * 0.15);
      P.set('head', -0.05, k * 0.1, k * 0.25);
      P.add('spine', 0, 0, -k * 0.04);
      P.face('relaxed', 0.3);
    },
  },
  {
    id: 'think',
    label: '考え中',
    icon: '💭',
    fn(P, t) {
      stand(P, t);
      P.set('rightUpperArm', -0.35, 0, 1.15);
      P.set('rightLowerArm', 0, 2.3, 0);
      P.set('rightHand', 0, 0, -0.3);
      P.hand('right', 'point');
      P.set('leftUpperArm', -0.45, 0, -1.2);
      P.set('leftLowerArm', 0, -1.5, 0);
      const look = Math.sin(t * 0.5);
      P.set('head', -0.15, look * 0.2, 0.15);
      P.face('sad', 0.15);
    },
  },
  {
    id: 'bow',
    label: 'おじぎ',
    icon: '🙇',
    fn(P, t) {
      stand(P, t);
      const e = pulse((t / 3) % 1, 0.2, 0.25);
      P.set('spine', e * 0.45, 0, 0);
      P.set('chest', e * 0.2, 0, 0);
      P.set('head', e * 0.2, 0, 0);
      P.set('leftUpperArm', -e * 0.25, 0, -1.3);
      P.set('rightUpperArm', -e * 0.25, 0, 1.3);
      P.face('relaxed', 0.5 * e);
    },
  },
  {
    id: 'jump',
    label: 'ジャンプ',
    icon: '🦘',
    fn(P, t) {
      stand(P, t);
      const p = (t * 1.0) % 1;
      const s = Math.sin(p * TAU);
      const air = Math.max(0, s);
      const crouch = Math.max(0, -s);
      P.move(0, air * 0.3 - crouch * 0.1, 0);
      P.set('leftUpperLeg', -crouch * 0.7 - air * 0.15, 0, 0);
      P.set('rightUpperLeg', -crouch * 0.7 - air * 0.15, 0, 0);
      P.set('leftLowerLeg', crouch * 1.3 + air * 0.4, 0, 0);
      P.set('rightLowerLeg', crouch * 1.3 + air * 0.4, 0, 0);
      P.set('leftFoot', -crouch * 0.5 + air * 0.3, 0, 0);
      P.set('rightFoot', -crouch * 0.5 + air * 0.3, 0, 0);
      P.set('spine', crouch * 0.25, 0, 0);
      P.set('leftUpperArm', crouch * 0.4, 0, -1.25 + air * 2.4);
      P.set('rightUpperArm', crouch * 0.4, 0, 1.25 - air * 2.4);
      P.hand('both', 'open');
      P.face('happy', 0.4 + air * 0.6);
    },
  },
  {
    id: 'dance',
    label: 'ダンス',
    icon: '💃',
    fn(P, t) {
      stand(P, t);
      const beat = t * 2; // 120 BPM
      const bounce = Math.abs(Math.sin(beat * Math.PI));
      const side = Math.sin(beat * Math.PI * 0.5);
      P.move(side * 0.05, -bounce * 0.04, 0);
      P.set('hips', 0, side * 0.25, side * 0.08);
      P.set('spine', 0.05, -side * 0.15, -side * 0.08);
      P.set('chest', 0, -side * 0.1, -side * 0.05);
      P.set('head', bounce * 0.08, side * 0.1, side * 0.12);
      P.set('leftUpperLeg', -bounce * 0.25, 0, 0);
      P.set('rightUpperLeg', -bounce * 0.25, 0, 0);
      P.set('leftLowerLeg', bounce * 0.45, 0, 0);
      P.set('rightLowerLeg', bounce * 0.45, 0, 0);
      const armA = Math.sin(beat * Math.PI);
      P.set('leftUpperArm', -0.4, 0, -0.9 + armA * 0.6);
      P.set('rightUpperArm', -0.4, 0, 0.9 + armA * 0.6);
      P.set('leftLowerArm', 0, -1.4 - armA * 0.3, 0);
      P.set('rightLowerArm', 0, 1.4 - armA * 0.3, 0);
      P.hand('both', 'point');
      P.face('happy', 0.8);
    },
  },
  {
    id: 'walk',
    label: '足ぶみ',
    icon: '🚶',
    fn(P, t) {
      stand(P, t);
      const w = t * Math.PI * 2 * 0.9;
      const s = Math.sin(w);
      P.set('leftUpperLeg', -Math.max(0, s) * 0.6, 0, 0);
      P.set('rightUpperLeg', -Math.max(0, -s) * 0.6, 0, 0);
      P.set('leftLowerLeg', Math.max(0, s) * 1.0, 0, 0);
      P.set('rightLowerLeg', Math.max(0, -s) * 1.0, 0, 0);
      P.move(0, -Math.abs(Math.cos(w)) * 0.02, 0);
      P.set('leftUpperArm', s * 0.45, 0, -1.25);
      P.set('rightUpperArm', -s * 0.45, 0, 1.25);
      P.set('leftLowerArm', 0, -0.5, 0);
      P.set('rightLowerArm', 0, 0.5, 0);
      P.set('hips', 0, s * 0.08, 0);
      P.set('spine', 0.03, -s * 0.06, 0);
    },
  },
  {
    id: 'guts',
    label: 'ガッツポーズ',
    icon: '💪',
    fn(P, t) {
      stand(P, t);
      const p = (t * 1.2) % 1;
      const k = p < 0.15 ? smooth(p / 0.15) : p < 0.7 ? 1 : 1 - smooth((p - 0.7) / 0.3);
      P.set('rightUpperArm', 0, 0.2, 1.25 - k * 1.05);
      P.set('rightLowerArm', 0, 0, -k * (Math.PI / 2 + 0.2));
      P.hand('right', 'fist');
      P.set('spine', -k * 0.05, 0, -k * 0.05);
      P.set('head', -k * 0.12, 0, 0);
      P.face('happy', 0.3 + k * 0.7);
    },
  },
  {
    id: 'peace',
    label: 'ピース',
    icon: '✌️',
    fn(P, t) {
      stand(P, t);
      const b = Math.sin(t * 2) * 0.05;
      P.set('rightUpperArm', -0.5, 0, 1.15);
      P.set('rightLowerArm', 0, 2.2, 0);
      P.set('rightHand', 0, -0.6, 0);
      P.hand('right', 'peace');
      P.set('head', 0, 0.05, -0.15 + b);
      P.set('spine', 0, 0, 0.05);
      P.face('happy', 1);
    },
  },
  {
    id: 'banzai',
    label: 'バンザイ',
    icon: '🙌',
    fn(P, t) {
      stand(P, t);
      const e = pulse((t * 0.7) % 1, 0.2, 0.35);
      P.set('leftUpperArm', 0, 0, -1.25 + e * 2.65);
      P.set('rightUpperArm', 0, 0, 1.25 - e * 2.65);
      P.set('leftLowerArm', 0, -0.2 * (1 - e), 0);
      P.set('rightLowerArm', 0, 0.2 * (1 - e), 0);
      P.set('head', -e * 0.15, 0, 0);
      P.move(0, e * 0.02, 0);
      P.hand('both', 'open');
      P.face('happy', 0.3 + e * 0.7);
    },
  },
  {
    id: 'stretch',
    label: 'のび',
    icon: '🙆',
    fn(P, t) {
      stand(P, t);
      const p = (t / 4) % 1;
      const up = pulse(p, 0.2, 0.6);
      const side = Math.sin(p * TAU) * up;
      P.set('leftUpperArm', 0, 0, -1.25 + up * 2.75);
      P.set('rightUpperArm', 0, 0, 1.25 - up * 2.75);
      P.set('spine', -up * 0.08, 0, side * 0.2);
      P.set('chest', -up * 0.05, 0, side * 0.1);
      P.set('head', -up * 0.2, 0, 0);
      P.hand('both', 'open');
      P.face('blink', up * 0.9);
      P.face('aa', up * 0.4);
    },
  },
  {
    id: 'look',
    label: 'きょろきょろ',
    icon: '👀',
    fn(P, t) {
      stand(P, t);
      const p = (t / 3.2) % 1;
      const y = p < 0.1 ? smooth(p / 0.1) : p < 0.45 ? 1 : p < 0.55 ? 1 - 2 * smooth((p - 0.45) / 0.1) : p < 0.9 ? -1 : -1 + smooth((p - 0.9) / 0.1);
      P.set('neck', 0, y * 0.25, 0);
      P.set('head', -0.05, y * 0.4, 0);
      P.set('spine', 0, y * 0.08, 0);
      P.face('surprised', 0.25);
    },
  },
  {
    id: 'sit',
    label: 'しゃがむ',
    icon: '🧎',
    fn(P, t) {
      stand(P, t);
      const e = pulse((t / 4) % 1, 0.2, 0.5);
      P.move(0, -e * 0.38, 0);
      P.set('leftUpperLeg', -e * 1.55, 0, -e * 0.1);
      P.set('rightUpperLeg', -e * 1.55, 0, e * 0.1);
      P.set('leftLowerLeg', e * 2.3, 0, 0);
      P.set('rightLowerLeg', e * 2.3, 0, 0);
      P.set('leftFoot', -e * 0.75, 0, 0);
      P.set('rightFoot', -e * 0.75, 0, 0);
      P.set('spine', e * 0.35, 0, 0);
      P.set('leftUpperArm', -e * 0.8, 0, -1.25);
      P.set('rightUpperArm', -e * 0.8, 0, 1.25);
      P.set('leftLowerArm', 0, -e * 0.6, 0);
      P.set('rightLowerArm', 0, e * 0.6, 0);
      P.set('head', -e * 0.2, 0, 0);
    },
  },
  // ---------- kung fu ----------
  {
    id: 'kf_stance',
    label: 'カンフー構え',
    icon: '🥋',
    fn(P, t) {
      stand(P, t);
      keyPose(P, 0, [[0, KF.stance], [1, KF.stance]]);
      const b = Math.sin(t * 1.6);
      P.add('leftUpperArm', 0, b * 0.05, 0);
      P.add('chest', b * 0.02, 0, 0);
      P.move(0, b * 0.01, 0);
      P.hand('left', 'open');
      P.hand('right', 'fist');
      kungfuFace(P, 0.4);
    },
  },
  {
    id: 'kf_punch',
    label: '正拳突き',
    icon: '👊',
    fn(P, t) {
      stand(P, t);
      keyPose(P, (t / 1.2) % 1, [
        [0, KF.ready],
        [0.12, KF.punchR],
        [0.4, KF.punchR],
        [0.5, KF.ready],
        [0.62, KF.punchL],
        [0.9, KF.punchL],
        [1, KF.ready],
      ]);
      P.hand('both', 'fist');
      kungfuFace(P, 0.7);
    },
  },
  {
    id: 'kf_kick',
    label: '前蹴り',
    icon: '🦵',
    fn(P, t) {
      stand(P, t);
      keyPose(P, (t / 2) % 1, [
        [0, KF.stance],
        [0.2, KF.stance],
        [0.32, KF.kickChamber],
        [0.42, KF.kick],
        [0.62, KF.kick],
        [0.75, KF.kickChamber],
        [0.9, KF.stance],
        [1, KF.stance],
      ]);
      P.hand('both', 'fist');
      kungfuFace(P, 0.7);
    },
  },
  {
    id: 'kf_combo',
    label: 'カンフー演武',
    icon: '🐉',
    fn(P, t) {
      stand(P, t);
      keyPose(P, (t / 5) % 1, [
        [0, KF.stance],
        [0.12, KF.stance],
        [0.17, KF.punchR],
        [0.25, KF.punchR],
        [0.3, KF.punchL],
        [0.38, KF.punchL],
        [0.44, KF.ready],
        [0.52, KF.kickChamber],
        [0.58, KF.kick],
        [0.7, KF.kick],
        [0.77, KF.kickChamber],
        [0.86, KF.stance],
        [1, KF.stance],
      ]);
      P.hand('left', 'open');
      P.hand('right', 'fist');
      kungfuFace(P, 0.8);
    },
  },
  // ---------- more gestures ----------
  {
    id: 'clap',
    label: '拍手',
    icon: '👏',
    fn(P, t) {
      stand(P, t);
      const c = Math.abs(Math.sin(t * 6));
      P.set('rightUpperArm', -0.7, 0.25 + c * 0.3, 1.15);
      P.set('leftUpperArm', -0.7, -0.25 - c * 0.3, -1.15);
      P.set('rightLowerArm', 0, 1.5, 0);
      P.set('leftLowerArm', 0, -1.5, 0);
      P.hand('both', 'open');
      P.set('head', 0.05, 0, Math.sin(t * 3) * 0.05);
      P.face('happy', 1);
    },
  },
  {
    id: 'pray',
    label: 'お祈り',
    icon: '🙏',
    fn(P, t) {
      stand(P, t);
      P.set('rightUpperArm', -0.35, 0.4, 1.2);
      P.set('leftUpperArm', -0.35, -0.4, -1.2);
      P.set('rightLowerArm', 0, 1.8, 0);
      P.set('leftLowerArm', 0, -1.8, 0);
      P.set('rightHand', 0, 0, -0.3);
      P.set('leftHand', 0, 0, 0.3);
      P.hand('both', 'open');
      P.set('head', 0.2 + Math.sin(t) * 0.02, 0, 0);
      P.face('blink', 1);
      P.face('relaxed', 0.3);
    },
  },
  {
    id: 'armcross',
    label: '腕組み',
    icon: '😤',
    fn(P, t) {
      stand(P, t);
      P.set('rightUpperArm', -0.45, 0.9, 1.15);
      P.set('leftUpperArm', -0.4, -0.9, -1.15);
      P.set('rightLowerArm', 0, 1.75, 0);
      P.set('leftLowerArm', 0, -1.65, 0);
      P.hand('both', 'fist');
      const n = Math.sin(t * 0.8);
      P.set('head', -0.08, n * 0.1, 0.05);
      P.set('spine', -0.04, 0, 0);
      P.face('angry', 0.35);
    },
  },
  {
    id: 'salute',
    label: '敬礼',
    icon: '🫡',
    fn(P, t) {
      stand(P, t);
      P.set('rightUpperArm', 0, 0.5, -0.05);
      P.set('rightLowerArm', 0, 0, -2.4);
      P.set('rightHand', 0, 0.3, 0.2);
      P.hand('right', 'open');
      P.set('head', -0.05, 0, 0);
      P.face('relaxed', 0.3);
    },
  },
  {
    id: 'heart',
    label: 'ハート',
    icon: '🫶',
    fn(P, t) {
      stand(P, t);
      const b = Math.sin(t * 2.5);
      P.set('leftUpperArm', 0, 0, 1.3);
      P.set('rightUpperArm', 0, 0, -1.3);
      P.set('leftLowerArm', 0, 0, 1.3);
      P.set('rightLowerArm', 0, 0, -1.3);
      P.hand('both', 'relax');
      P.set('head', 0, 0, b * 0.1);
      P.set('spine', 0, 0, -b * 0.04);
      P.face('happy', 1);
    },
  },
  {
    id: 'kiss',
    label: '投げキッス',
    icon: '😘',
    fn(P, t) {
      stand(P, t);
      const p = (t / 2.4) % 1;
      const k = keyPose(P, p, [
        [0, { rightUpperArm: [0, 0, 1.25], rightLowerArm: [0, 0.2, 0] }],
        [0.2, { rightUpperArm: [-0.55, 0.45, 1.1], rightLowerArm: [0, 2.45, 0] }],
        [0.45, { rightUpperArm: [-0.55, 0.45, 1.1], rightLowerArm: [0, 2.45, 0] }],
        [0.6, { rightUpperArm: [0, 1.0, -0.4], rightLowerArm: [0, 0.2, 0] }],
        [0.85, { rightUpperArm: [0, 1.0, -0.4], rightLowerArm: [0, 0.2, 0] }],
        [1, { rightUpperArm: [0, 0, 1.25], rightLowerArm: [0, 0.2, 0] }],
      ]);
      P.hand('right', 'open');
      if (p > 0.15 && p < 0.5) P.face('ou', 1);
      else if (p >= 0.5 && p < 0.92) {
        P.face('happy', 0.8);
        P.face('blinkLeft', 1);
      }
      P.set('head', 0, 0, p > 0.5 && p < 0.9 ? 0.15 : 0);
      return k;
    },
  },
  {
    id: 'run',
    label: 'その場ダッシュ',
    icon: '🏃',
    fn(P, t) {
      stand(P, t);
      const w = t * Math.PI * 2 * 1.6;
      const s = Math.sin(w);
      P.set('leftUpperLeg', -Math.max(0, s) * 1.1 + Math.max(0, -s) * 0.2, 0, 0);
      P.set('rightUpperLeg', -Math.max(0, -s) * 1.1 + Math.max(0, s) * 0.2, 0, 0);
      P.set('leftLowerLeg', 0.3 + Math.max(0, s) * 1.4, 0, 0);
      P.set('rightLowerLeg', 0.3 + Math.max(0, -s) * 1.4, 0, 0);
      P.move(0, -0.03 + Math.abs(Math.sin(w)) * 0.05, 0);
      P.set('leftUpperArm', s * 0.8, 0, -1.25);
      P.set('rightUpperArm', -s * 0.8, 0, 1.25);
      P.set('leftLowerArm', 0, -1.5, 0);
      P.set('rightLowerArm', 0, 1.5, 0);
      P.set('spine', 0.15, -s * 0.1, 0);
      P.set('head', -0.1, s * 0.05, 0);
      P.hand('both', 'fist');
      P.face('angry', 0.2);
      P.face('aa', 0.3);
    },
  },
  {
    id: 'modelpose',
    label: 'モデル立ち',
    icon: '💁',
    fn(P, t) {
      stand(P, t);
      const b = Math.sin(t * 0.9);
      P.set('leftUpperArm', 0.25, 0, -0.75);
      P.set('leftLowerArm', 0, -0.6, -1.4);
      P.set('leftHand', 0, 0, -0.3);
      P.set('hips', 0, 0.1, 0.08 + b * 0.02);
      P.set('spine', 0, -0.05, -0.08);
      P.set('chest', 0, -0.05, -0.04);
      P.set('rightUpperLeg', -0.15, 0, -0.08);
      P.set('rightLowerLeg', 0.3, 0, 0);
      P.set('leftUpperLeg', 0, 0, 0.08);
      P.set('head', 0, 0.1, 0.12 + b * 0.03);
      P.hand('left', 'relax');
      P.face('relaxed', 0.4);
      P.face('happy', 0.3);
    },
  },
  {
    id: 'shrug',
    label: 'お手上げ',
    icon: '🤷',
    fn(P, t) {
      stand(P, t);
      const e = pulse((t / 2.5) % 1, 0.2, 0.4);
      P.set('leftShoulder', 0, 0, e * 0.15);
      P.set('rightShoulder', 0, 0, -e * 0.15);
      P.set('leftUpperArm', 0, -0.3 * e, -1.25 + e * 0.3);
      P.set('rightUpperArm', 0, 0.3 * e, 1.25 - e * 0.3);
      P.set('leftLowerArm', 0, -0.2 - e * 1.3, 0);
      P.set('rightLowerArm', 0, 0.2 + e * 1.3, 0);
      P.set('leftHand', 0, 0, e * 0.5);
      P.set('rightHand', 0, 0, -e * 0.5);
      P.hand('both', 'open');
      P.set('head', 0, 0, e * 0.15);
      P.face('sad', 0.3 * e);
      P.face('relaxed', 0.4 * e);
    },
  },
];

// ---------- tap reactions (additive, short) ----------
export const REACTIONS = {
  // knocked back by a hit (battle)
  hit(P, k) {
    P.add('spine', -0.3 * k, 0, 0.1 * k);
    P.add('chest', -0.15 * k, 0, 0);
    P.add('head', -0.3 * k, 0, -0.15 * k);
    P.add('leftUpperArm', 0.4 * k, 0, 0.5 * k);
    P.add('rightUpperArm', 0.4 * k, 0, -0.5 * k);
    P.move(0, -0.03 * k, -0.12 * k);
    P.face('surprised', k);
    P.face('blink', 0.6 * k);
    P.face('aa', 0.6 * k);
  },
  head(P, k) {
    P.add('neck', 0, 0, 0.12 * k);
    P.add('head', 0.1 * k, 0, 0.2 * k);
    P.face('happy', k);
  },
  body(P, k) {
    P.add('spine', -0.15 * k, 0, 0);
    P.add('head', -0.1 * k, 0, 0);
    P.add('leftUpperArm', -0.4 * k, 0, 0.3 * k);
    P.add('rightUpperArm', -0.4 * k, 0, -0.3 * k);
    P.face('surprised', k);
    P.face('aa', 0.5 * k);
  },
  other(P, k) {
    P.move(0, Math.sin(k * Math.PI) * 0.04, 0);
    P.add('head', -0.05 * k, 0, -0.12 * k);
    P.face('relaxed', k);
  },
};

// ---------- expression presets ----------
export const FACE_PRESETS = [
  { label: 'ふつう', icon: '😐', w: {} },
  { label: 'にっこり', icon: '😊', w: { happy: 1 } },
  { label: 'ほんわか', icon: '😌', w: { relaxed: 1 } },
  { label: 'おこる', icon: '😠', w: { angry: 1 } },
  { label: 'かなしい', icon: '😢', w: { sad: 1 } },
  { label: 'びっくり', icon: '😲', w: { surprised: 1 } },
  { label: 'ウインク', icon: '😉', w: { blinkLeft: 1, happy: 0.3 } },
  { label: '目とじ', icon: '😑', w: { blink: 1 } },
  { label: 'ドヤ', icon: '😏', w: { happy: 0.45, relaxed: 0.5 } },
  { label: 'ぷんぷん', icon: '😤', w: { angry: 0.8, ou: 0.6 } },
  { label: 'しょんぼり', icon: '🥺', w: { sad: 0.7, surprised: 0.2 } },
  { label: 'わーい', icon: '😆', w: { happy: 1, aa: 0.8 } },
];

export const MOUTH_PRESETS = [
  ['aa', 'あ'],
  ['ih', 'い'],
  ['ou', 'う'],
  ['ee', 'え'],
  ['oh', 'お'],
];

// ---------- pose editor targets ----------
export const POSE_BONES = [
  ['head', '頭'],
  ['neck', '首'],
  ['chest', '胸'],
  ['spine', 'お腹'],
  ['hips', '腰'],
  ['rightUpperArm', '右腕'],
  ['rightLowerArm', '右ひじ'],
  ['rightHand', '右手首'],
  ['leftUpperArm', '左腕'],
  ['leftLowerArm', '左ひじ'],
  ['leftHand', '左手首'],
  ['rightUpperLeg', '右もも'],
  ['rightLowerLeg', '右ひざ'],
  ['rightFoot', '右足首'],
  ['leftUpperLeg', '左もも'],
  ['leftLowerLeg', '左ひざ'],
  ['leftFoot', '左足首'],
];

// ---------- じゃんけん / くすぐり ----------
export const JANKEN_MOTIONS = {
  // 最初はグー: fist bobbing in front of the chest
  chant: {
    id: 'jk_chant',
    label: 'じゃんけん',
    fn(P, t) {
      stand(P, t);
      const bob = Math.max(0, Math.sin(t * Math.PI * 2.4));
      P.set('rightUpperArm', -0.5 - bob * 0.35, 0.6, 1.0);
      P.set('rightLowerArm', 0, 1.6 + bob * 0.2, 0);
      P.hand('right', 'fist');
      P.set('head', 0.05, 0, Math.sin(t * Math.PI * 1.2) * 0.06);
      P.face('happy', 0.5);
    },
  },
  // ぽん！: arm thrown forward showing the hand (shape set by the viewer)
  reveal: {
    id: 'jk_reveal',
    label: 'ぽん',
    fn(P, t) {
      stand(P, t);
      const k = smooth(Math.min(1, t / 0.15));
      P.set('rightUpperArm', -0.35 * k, 1.25 * k, 1.25 - 1.0 * k);
      P.set('rightLowerArm', 0, 0.35 * (1 - k) + 0.1, 0);
      P.set('rightHand', 0, 0, 0);
      P.set('spine', 0.05 * k, 0.15 * k, 0);
      P.hand('right', P.jkHand || 'fist');
      P.face('happy', 0.4);
    },
  },
  // being tickled. Driven by P.tk = { level 0..1, stage 0..3, variant, exposed } from the viewer:
  //   stage 0 ガマン (holding it in) → 1 クスクス → 2 大笑い → 3 限界
  tickled: {
    id: 'jk_tickled',
    label: 'くすぐられ',
    fn(P, t) {
      stand(P, t);
      const tk = P.tk || { level: 1, stage: 2, variant: 'laughUp', exposed: false };
      const k = tk.level;
      const st = tk.stage;
      const v = tk.variant;
      const amp = [0.22, 0.45, 0.75, 1.0][st] * k;
      const fq = [2.8, 3.2, 4.2, 5.2][st];
      const w = Math.sin(t * fq);
      const w2 = Math.sin(t * fq * 0.63 + 1);
      const shiver = Math.sin(t * 14) * 0.01 * (st + 1);

      // ---- arms ----
      if (tk.exposed && tk.xpose) {
        // 上下磔: 'x' = arms and legs spread in an X, 'i' = stretched straight up, legs together.
        // Can't move — just wriggles.
        const straight = tk.xpose === 'i';
        const sag = st >= 3 ? 0.1 + Math.abs(w2) * 0.12 : 0;
        const up = straight ? 1.6 : 1.05;
        P.set('leftUpperArm', shiver * 2, 0, up - sag);
        P.set('rightUpperArm', -shiver * 2, 0, -up + sag);
        P.set('leftLowerArm', 0, straight ? 0 : -0.1, w2 * 0.05 * amp);
        P.set('rightLowerArm', 0, straight ? 0 : 0.1, -w2 * 0.05 * amp);
        P.hand('both', st >= 2 ? 'fist' : 'open');
      } else if (tk.exposed && tk.upStyle === 'over') {
        // ひじ曲げバンザイ（頭上）: elbows bent, hands crossed over the head
        const sag = st >= 3 ? 0.1 + Math.abs(w2) * 0.15 : st * 0.03 * k;
        P.set('leftUpperArm', shiver * 2, 0, 1.35 - sag);
        P.set('rightUpperArm', -shiver * 2, 0, -1.35 + sag);
        P.set('leftLowerArm', 0, 0, 1.05 + w2 * 0.08 * amp);
        P.set('rightLowerArm', 0, 0, -1.05 - w2 * 0.08 * amp);
        P.hand('both', 'relax');
      } else if (tk.exposed && tk.upStyle === 'behind') {
        // ひじ曲げバンザイ（頭の後ろ）: elbows out to the sides, hands behind the head
        const sag = st >= 3 ? 0.08 + Math.abs(w2) * 0.12 : 0;
        P.set('leftUpperArm', shiver * 2, 0.5, 0.55 - sag);
        P.set('rightUpperArm', -shiver * 2, -0.5, -0.55 + sag);
        P.set('leftLowerArm', 0, -1.2, 1.6 + w2 * 0.05 * amp);
        P.set('rightLowerArm', 0, 1.2, -1.6 - w2 * 0.05 * amp);
        P.hand('both', 'relax');
      } else if (tk.exposed) {
        // hands up and defenceless — same base pose as 「手を上げて待機」 (the idle pose mirrored):
        // arms raised in a V, elbows slightly bent, hands relaxed. They tremble and sag as it gets harder.
        const sag = st >= 3 ? 0.15 + Math.abs(w2) * 0.2 : st * 0.04 * k;
        const breath = Math.sin(t * 1.6) * 0.02;
        P.set('leftUpperArm', shiver * 2, 0, 1.25 + breath - sag);
        P.set('rightUpperArm', -shiver * 2, 0, -1.25 - breath + sag);
        P.set('leftLowerArm', 0, -0.2, w2 * 0.06 * amp);
        P.set('rightLowerArm', 0, 0.2, -w2 * 0.06 * amp);
        P.hand('both', st >= 3 ? 'fist' : 'relax');
      } else if (tk.chair && tk.holdHands) {
        // イス: hands stay on the knees (the rule) — only the shoulders shake
        P.set('leftUpperArm', -0.65, -0.15, -1.2 + w2 * 0.04 * amp);
        P.set('rightUpperArm', -0.65, 0.15, 1.2 - w2 * 0.04 * amp);
        P.set('leftLowerArm', 0, -0.55, 0);
        P.set('rightLowerArm', 0, 0.55, 0);
        P.set('leftHand', 0.3, 0, 0);
        P.set('rightHand', 0.3, 0, 0);
        P.hand('both', st >= 2 ? 'fist' : 'relax');
      } else if (tk.guard === 'face') {
        // 顔を隠してガマン: both forearms up in front of the face
        P.set('rightUpperArm', -1.3, 1.1, 0.3 + shiver);
        P.set('leftUpperArm', -1.3, -1.1, -0.3 - shiver);
        P.set('rightLowerArm', 0, 2.1, 0);
        P.set('leftLowerArm', 0, -2.1, 0);
        P.set('rightHand', 0, 0, -0.4);
        P.set('leftHand', 0, 0, 0.4);
        P.hand('both', 'open');
      } else if (tk.guard === 'swat') {
        // 払いのけ: right hand ready in front of the chest, swings out on a swat (tk.swatK 0..1)
        const sw = tk.swatK || 0;
        P.set('rightUpperArm', -0.6 + sw * 0.3, 0.9 - sw * 1.2, 0.9 - sw * 0.6);
        P.set('rightLowerArm', 0, 1.5 - sw * 1.3, 0);
        P.set('rightHand', 0, 0, sw * 0.6);
        P.set('leftUpperArm', -0.3, -0.5, -1.2 + shiver);
        P.set('leftLowerArm', 0, -1.6, 0);
        P.hand('right', 'open');
        P.hand('left', 'fist');
      } else if (tk.guard === 'crouch') {
        // しゃがみガード: squatting, arms wrapped round the shins covering the feet
        P.set('leftUpperArm', -1.0, -0.2, -1.2 + shiver);
        P.set('rightUpperArm', -1.0, 0.2, 1.2 - shiver);
        P.set('leftLowerArm', 0, -1.0, 0);
        P.set('rightLowerArm', 0, 1.0, 0);
        P.hand('both', 'relax');
      } else if (tk.guard === 'hug') {
        // 抱え込みガード: arms crossed, hugging herself, shoulders hunched
        P.set('leftUpperArm', -0.45, -0.95, -1.12 + shiver);
        P.set('rightUpperArm', -0.4, 0.95, 1.12 - shiver);
        P.set('leftLowerArm', 0, -1.75, 0);
        P.set('rightLowerArm', 0, 1.65, 0);
        P.set('leftShoulder', 0, 0, 0.1);
        P.set('rightShoulder', 0, 0, -0.1);
        P.hand('both', 'relax');
      } else if (tk.guard === 'sides') {
        // わき腹ガード: elbows clamped tight against the sides
        P.set('leftUpperArm', -0.15, -0.25, -1.42 + shiver);
        P.set('rightUpperArm', -0.15, 0.25, 1.42 - shiver);
        P.set('leftLowerArm', 0, -1.35, 0);
        P.set('rightLowerArm', 0, 1.35, 0);
        P.set('leftShoulder', 0, 0, 0.12);
        P.set('rightShoulder', 0, 0, -0.12);
        P.hand('both', 'fist');
      } else if (tk.yankee) {
        // ヤンキー座り: elbows resting on the knees, squirming
        P.set('leftUpperArm', -0.45 + w2 * 0.06 * amp, -0.25, -1.25 + w * 0.08 * amp);
        P.set('rightUpperArm', -0.45 - w2 * 0.06 * amp, 0.25, 1.25 + w * 0.08 * amp);
        P.set('leftLowerArm', 0, -0.35 - Math.abs(w) * 0.3 * amp, 0.25);
        P.set('rightLowerArm', 0, 0.35 + Math.abs(w) * 0.3 * amp, -0.25);
        P.set('leftHand', 0.3, 0, -0.3);
        P.set('rightHand', 0.3, 0, 0.3);
        P.hand('both', st >= 2 ? 'fist' : 'relax');
      } else {
        // open: arms flapping loosely — the sides are reachable
        const fl = 0.15 + 0.2 * amp;
        P.set('leftUpperArm', -0.15, -0.2, -1.0 + w2 * fl);
        P.set('rightUpperArm', -0.15, 0.2, 1.0 + w2 * fl);
        P.set('leftLowerArm', 0, -0.7 - Math.abs(w) * 0.4 * amp, 0);
        P.set('rightLowerArm', 0, 0.7 + Math.abs(w) * 0.4 * amp, 0);
        P.hand('both', st >= 2 ? 'fist' : 'relax');
      }

      // ---- body ----
      P.set('spine', 0.12 * k + (st >= 1 ? 0.12 : 0) + w * 0.05 * amp, w * 0.3 * amp + shiver, w2 * 0.14 * amp);
      P.set('chest', 0.06 * k, w * 0.12 * amp, 0);
      P.set('hips', 0, -w * 0.14 * amp, w2 * 0.07 * amp);
      if (tk.exposed && tk.xpose) {
        // feet planted (apart for X, together for straight): only small wriggles of hips and knees
        const spread = tk.xpose === 'i' ? 0.02 : 0.32;
        P.set('leftUpperLeg', 0, 0, spread + w * 0.03 * amp);
        P.set('rightUpperLeg', 0, 0, -spread + w * 0.03 * amp);
        P.set('leftLowerLeg', Math.max(0, w) * 0.12 * amp, 0, 0);
        P.set('rightLowerLeg', Math.max(0, -w) * 0.12 * amp, 0, 0);
        P.set('leftFoot', 0, 0, -spread);
        P.set('rightFoot', 0, 0, spread);
        P.set('hips', 0, -w * 0.1 * amp, w2 * 0.08 * amp);
        P.move(0, -0.04 * P.h, 0);
      } else {
        const knee = (st >= 2 ? 0.45 : 0.15) * k;
        P.set('leftUpperLeg', -knee - Math.max(0, w) * 0.3 * amp, 0, 0.04);
        P.set('rightUpperLeg', -knee - Math.max(0, -w) * 0.3 * amp, 0, -0.04);
        P.set('leftLowerLeg', knee * 1.7 + Math.max(0, w) * 0.5 * amp, 0, 0);
        P.set('rightLowerLeg', knee * 1.7 + Math.max(0, -w) * 0.5 * amp, 0, 0);
        P.move(0, -knee * 0.13 * P.h + Math.abs(w2) * 0.02 * amp * P.h, 0);
      }

      // しゃがみ: blend the legs into a squat by tk.crouchK (0..1, eased by the viewer so she sinks slowly)
      const ck = tk.crouchK || 0;
      if (ck > 0.001) {
        const b = Math.abs(w2) * 0.05 * amp;
        const kick = tk.holdFeet ? 0 : 0.25 * amp;
        const squat = tk.chair
          ? {
              leftUpperLeg: [-1.57, 0, 0.05],
              rightUpperLeg: [-1.57, 0, -0.05],
              leftLowerLeg: [1.57 + Math.max(0, w) * kick, 0, 0],
              rightLowerLeg: [1.57 + Math.max(0, -w) * kick, 0, 0],
              leftFoot: [0, 0, 0],
              rightFoot: [0, 0, 0],
            }
          : tk.yankee
          ? {
              leftUpperLeg: [-1.75, 0, 0.5 + w * 0.04 * amp],
              rightUpperLeg: [-1.75, 0, -0.5 + w * 0.04 * amp],
              leftLowerLeg: [2.45 - b, 0, 0],
              rightLowerLeg: [2.45 - b, 0, 0],
              leftFoot: [-0.7, 0, -0.35],
              rightFoot: [-0.7, 0, 0.35],
            }
          : {
              leftUpperLeg: [-1.55, 0, -0.12 + w * 0.04 * amp],
              rightUpperLeg: [-1.55, 0, 0.12 + w * 0.04 * amp],
              leftLowerLeg: [2.3 - b, 0, 0],
              rightLowerLeg: [2.3 - b, 0, 0],
              leftFoot: [-0.75, 0, 0],
              rightFoot: [-0.75, 0, 0],
            };
        for (const [bone, sv] of Object.entries(squat)) {
          const e = P.rot.get(bone);
          const cur = e && !e.isQuaternion ? e : [0, 0, 0];
          P.set(bone, ...cur.map((v, i) => v + (sv[i] - v) * ck));
        }
        P.add('spine', (tk.chair ? 0 : tk.guard === 'crouch' ? 0.35 : 0.1) * ck, 0, 0);
        if (tk.chair) P.move(0, -0.45 * P.h * ck - P.hips[1] * ck, 0);
        else P.move(0, ((tk.yankee ? -0.44 : -0.38) * P.h + b * P.h * 0.3) * ck - P.hips[1] * ck * 0.7, 0);
      }

      // ---- head & face per expression variant ----
      const osc = Math.abs(Math.sin(t * (st >= 2 ? 6 : 4)));
      switch (v) {
        case 'hold': // ガマン: lips pressed, eyes squeezed, trembling
          P.set('neck', 0.1, 0, shiver * 4);
          P.set('head', 0.12, Math.sin(t * 1.5) * 0.05, shiver * 5);
          P.face('blink', 0.6);
          P.face('sad', 0.35);
          P.face('ih', 0.35);
          break;
        case 'giggle': // クスクス: closed-eye smile, head down, shoulders shaking
          P.set('neck', 0.15, 0, 0);
          P.set('head', 0.18 + osc * 0.04, 0, Math.sin(t * 1.8) * 0.08);
          P.add('spine', osc * 0.04, 0, 0);
          P.face('happy', 0.8);
          P.face('blink', 0.95);
          P.face('ih', 0.3 + osc * 0.3);
          break;
        case 'laughUp': // 上を向いて目を瞑って大笑い
          P.set('neck', -0.2, 0, 0);
          P.set('head', -0.4 - osc * 0.06, w * 0.1, w2 * 0.08);
          P.add('spine', -0.15, 0, 0);
          P.face('happy', 1);
          P.face('blink', 1);
          P.face('aa', 0.5 + osc * 0.5);
          break;
        case 'troubled': // 目を瞑って困り顔で笑う
          P.set('neck', 0.05, 0, 0.12);
          P.set('head', 0.1, -w * 0.15, 0.22 + w2 * 0.06);
          P.face('sad', 0.7);
          P.face('blink', 1);
          P.face('happy', 0.35);
          P.face('aa', 0.3 + osc * 0.35);
          break;
        case 'protest': // も、もう～！
          P.set('head', 0.05, Math.sin(t * 3.2) * 0.25, 0);
          P.face('angry', 0.45);
          P.face('happy', 0.35);
          P.face('ou', 0.6);
          P.face('blink', 0.3);
          break;
        case 'wince': // 片目をつむって
          P.set('head', 0.05, 0.12, -0.2);
          P.face('blinkLeft', 1);
          P.face('happy', 0.75);
          P.face('ee', 0.4 + osc * 0.3);
          break;
        case 'hysteric': // 限界: head swinging up and down
          P.set('neck', Math.sin(t * 2.4) * 0.25, 0, 0);
          P.set('head', Math.sin(t * 2.4) * 0.35, w * 0.15, w2 * 0.15);
          P.face('happy', 1);
          P.face('blink', 1);
          P.face('sad', 0.3);
          P.face('aa', 0.7 + osc * 0.3);
          break;
        case 'doubleOver': { // 前かがみ: bent forward, head tilted, shaking, 「え」の口
          const sh = Math.sin(t * 2.6);
          P.set('chest', 0.9, sh * 0.15, 0);
          P.add('spine', 0.15, 0, 0);
          P.set('neck', -0.25, sh * 0.2, 0.1);
          P.set('head', -0.2, sh * 0.35, 0.2 + sh * 0.08);
          P.face('happy', 0.35);
          P.face('ee', 0.55 + osc * 0.2);
          P.face('blink', 0.25);
          break;
        }
        case 'lookAway': { // 顔をそむけて首を振る
          const sh = Math.sin(t * 1.9);
          P.set('neck', 0, sh * 0.35, 0);
          P.set('head', 0.02, sh * 0.6, -sh * 0.08);
          P.face('surprised', 0.15);
          P.face('happy', 0.25);
          P.face('aa', 0.25 + osc * 0.15);
          P.face('blink', 0.15);
          break;
        }
        case 'eyesShutEe': { // 目をぎゅっと閉じて「え」の口で首を振る
          const sh = Math.sin(t * 2.8);
          P.set('neck', 0.08, sh * 0.25, 0);
          P.set('head', 0.1, sh * 0.4, 0.12 + sh * 0.06);
          P.face('blink', 1);
          P.face('ee', 0.85);
          P.face('sad', 0.2);
          break;
        }
        case 'iyaiya': { // 体力が少ない: 上を向いてイヤイヤ（首を振る）
          const sh = Math.sin(t * 3.2);
          P.set('neck', -0.2, sh * 0.25, 0);
          P.set('head', -0.35, sh * 0.45, sh * 0.1);
          P.add('spine', -0.08, 0, 0);
          P.face('sad', 0.6);
          P.face('happy', 0.45);
          P.face('blink', 0.9);
          P.face('aa', 0.35 + osc * 0.35);
          break;
        }
        case 'yadayada': { // 限界寸前: 正面を向いたまま激しくイヤイヤ（首と上体を左右に振る）
          const sh = Math.sin(t * 6.5);
          const sh2 = Math.sin(t * 6.5 - 0.6);
          P.add('spine', 0.04, sh2 * 0.12, sh2 * 0.05);
          P.add('chest', 0, sh2 * 0.1, 0);
          P.set('neck', 0.04, sh * 0.3, sh * 0.06);
          P.set('head', 0.08, sh * 0.5, sh * 0.12);
          P.add('leftShoulder', 0, 0, Math.max(0, sh) * 0.08);
          P.add('rightShoulder', 0, 0, -Math.max(0, -sh) * 0.08);
          P.face('sad', 0.55);
          P.face('happy', 0.5);
          P.face('blink', 1);
          P.face('ee', 0.4 + osc * 0.3);
          break;
        }
        case 'annoyed': { // 同じ所ばっかり！: pouting, half-angry, shaking her head
          const sh = Math.sin(t * 2.6);
          P.set('neck', 0.05, sh * 0.2, 0);
          P.set('head', 0.08, sh * 0.3, -0.12);
          P.face('angry', 0.55);
          P.face('happy', 0.25);
          P.face('ou', 0.55);
          P.face('blink', 0.25);
          break;
        }
        case 'troubledShut': { // 困った顔で目をぎゅっ
          const sh = Math.sin(t * 2);
          P.set('neck', 0.1, sh * 0.15, 0.1);
          P.set('head', 0.15, sh * 0.2, 0.18);
          P.face('sad', 0.8);
          P.face('blink', 0.9);
          P.face('ih', 0.4 + osc * 0.2);
          break;
        }
        case 'pant': { // ハァハァ: catching her breath
          const br = Math.sin(t * 2.4);
          P.set('spine', 0.18 + br * 0.04, 0, 0);
          P.set('chest', br * 0.05, 0, 0);
          P.set('neck', -0.05, 0, 0);
          P.set('head', -0.08 - br * 0.05, 0, 0.1);
          P.set('leftShoulder', 0, 0, br * 0.05);
          P.set('rightShoulder', 0, 0, -br * 0.05);
          P.face('happy', 0.45);
          P.face('blink', 0.55);
          P.face('sad', 0.2);
          P.face('aa', 0.35 + (br + 1) * 0.15);
          break;
        }
        default:
          P.face('happy', 0.7);
          P.face('blink', 0.7);
          P.face('aa', osc * 0.6);
      }
      if (tk.breath > 0.02) {
        // 息遣い: chest and shoulders heave, mouth opens with each breath
        const rate = 2.2 + tk.breath * 1.6;
        const br = Math.sin(t * rate);
        const inhale = Math.max(0, br);
        P.add('chest', -inhale * 0.06 * tk.breath, 0, 0);
        P.add('spine', br * 0.03 * tk.breath, 0, 0);
        P.add('leftShoulder', 0, 0, inhale * 0.08 * tk.breath);
        P.add('rightShoulder', 0, 0, -inhale * 0.08 * tk.breath);
        P.add('neck', -inhale * 0.04 * tk.breath, 0, 0);
        P.face('aa', (0.15 + inhale * 0.35) * tk.breath);
      }
      if (tk.facing === 'back' || tk.facing === 'side') {
        // turned away / sideways: twist back towards the viewer as much as possible
        const back = tk.facing === 'back';
        const k2 = back ? 1 : 0.75;
        const sway = Math.sin(t * 0.7) * 0.06;
        P.add('spine', 0, -0.32 * k2, 0);
        P.add('chest', 0, -0.28 * k2, 0);
        // damp the expression's own side-to-side head turn so the face keeps coming back to you
        for (const [bone, yaw] of [['neck', -0.45 * k2], ['head', -0.6 * k2]]) {
          const e = P.rot.get(bone) || [0, 0, 0];
          const cur = e.isQuaternion ? [0, 0, 0] : e;
          P.set(bone, cur[0], cur[1] * 0.25 + yaw + sway, cur[2] + (back && bone === 'head' ? 0.1 : 0));
        }
      }
    },
  },
  // nervous before the punishment
  nervous: {
    id: 'jk_nervous',
    label: 'ドキドキ',
    fn(P, t) {
      stand(P, t);
      const s = Math.sin(t * 20) * 0.02;
      P.set('leftUpperArm', -0.5, -0.7, -1.1);
      P.set('rightUpperArm', -0.5, 0.7, 1.1);
      P.set('leftLowerArm', 0, -1.8, 0);
      P.set('rightLowerArm', 0, 1.8, 0);
      P.set('spine', -0.08, 0, s);
      P.set('head', 0.05, 0, s * 3);
      P.hand('both', 'fist');
      P.face('surprised', 0.6);
      P.face('sad', 0.3);
    },
  },
  // the model tickling you (towards the camera). P.tkr = { variant, level } from the viewer;
  // the more you keep losing, the more playful / mischievous it gets.
  tickler: {
    id: 'jk_tickler',
    label: 'こちょこちょ',
    fn(P, t) {
      stand(P, t);
      const r = P.tkr || { variant: 'grin', level: 0.5 };
      const lv = r.level;
      const w = Math.sin(t * 5);
      const reach = 1.1 + 0.15 * lv;
      P.set('leftUpperArm', -0.25 + w * 0.08, -reach, -0.3);
      P.set('rightUpperArm', -0.25 - w * 0.08, reach, 0.3);
      P.set('leftLowerArm', 0, -0.6 - w * 0.2, 0);
      P.set('rightLowerArm', 0, 0.6 + w * 0.2, 0);
      P.set('leftHand', 0, 0, Math.sin(t * 7) * 0.25);
      P.set('rightHand', 0, 0, -Math.sin(t * 7 + 1) * 0.25);
      P.set('spine', 0.18 + 0.12 * lv, Math.sin(t * 1.3) * 0.12, 0);
      P.hand('both', Math.floor(t * 5) % 2 ? 'open' : 'relax');
      const o = Math.abs(Math.sin(t * 3));
      switch (r.variant) {
        case 'tease': // smirk + wink
          P.set('head', -0.05, 0.1, 0.18);
          P.face('happy', 0.55);
          P.face('blinkLeft', 1);
          P.face('ih', 0.3);
          break;
        case 'mischief': // half-closed eyes, sly smile
          P.set('head', 0.05, -0.12, -0.15 + Math.sin(t * 1.2) * 0.05);
          P.face('relaxed', 0.85);
          P.face('blink', 0.35);
          P.face('ou', 0.25);
          break;
        case 'laugh': // laughing along
          P.set('head', -0.2 - o * 0.05, 0, Math.sin(t * 1.5) * 0.1);
          P.face('happy', 1);
          P.face('blink', 1);
          P.face('aa', 0.4 + o * 0.4);
          break;
        case 'sneak': { // looks away... then pounces
          const away = (t % 3) < 1.2;
          P.set('head', 0, away ? 0.45 : 0, 0);
          P.face(away ? 'relaxed' : 'happy', away ? 0.6 : 1);
          P.face(away ? 'ou' : 'aa', away ? 0.4 : 0.7);
          if (!away) P.add('spine', 0.1, 0, 0);
          break;
        }
        case 'proud': // 得意げ
          P.set('head', -0.15, 0, 0.1);
          P.set('spine', 0.1, 0, 0);
          P.face('happy', 0.8);
          P.face('relaxed', 0.4);
          P.face('ee', 0.3);
          break;
        default: // grin
          P.set('head', -0.15, 0, Math.sin(t * 1.6) * 0.1);
          P.face('happy', 1);
          P.face('aa', 0.4 + 0.3 * o);
      }
    },
  },
  // collapsed after giving up
  giveup: {
    id: 'jk_giveup',
    label: 'ギブアップ',
    fn(P, t) {
      stand(P, t);
      const e = smooth(Math.min(1, t / 0.6));
      P.move(0, -0.38 * e * P.h, 0);
      P.set('leftUpperLeg', -1.5 * e, 0, -0.12 * e);
      P.set('rightUpperLeg', -1.5 * e, 0, 0.12 * e);
      P.set('leftLowerLeg', 2.3 * e, 0, 0);
      P.set('rightLowerLeg', 2.3 * e, 0, 0);
      P.set('leftFoot', -0.75 * e, 0, 0);
      P.set('rightFoot', -0.75 * e, 0, 0);
      P.set('spine', 0.4 * e, 0, Math.sin(t * 6) * 0.05);
      P.set('head', 0.2 * e, 0, 0.15 * e);
      P.set('leftUpperArm', -0.8 * e, -0.3, -1.1);
      P.set('rightUpperArm', -0.8 * e, 0.3, 1.1);
      P.hand('both', 'relax');
      P.face('happy', 0.7);
      P.face('blink', 0.8);
      P.face('aa', 0.3 + 0.3 * Math.abs(Math.sin(t * 5)));
    },
  },
};

// ---------- 座り系の追加モーション ----------
MOTIONS.push(
  {
    id: 'yankee',
    label: 'ヤンキー座り',
    icon: '🦵',
    fn(P, t) {
      stand(P, t);
      const br = Math.sin(t * 1.6);
      P.move(0, -0.44 * P.h, 0.02 * P.h);
      P.set('hips', 0.15, 0, 0);
      P.set('leftUpperLeg', -1.75, 0, 0.5);
      P.set('rightUpperLeg', -1.75, 0, -0.5);
      P.set('leftLowerLeg', 2.45, 0, 0);
      P.set('rightLowerLeg', 2.45, 0, 0);
      P.set('leftFoot', -0.7, 0, -0.35);
      P.set('rightFoot', -0.7, 0, 0.35);
      P.set('spine', 0.2 + br * 0.01, 0, 0);
      P.set('chest', 0.05, 0, 0);
      // elbows resting on the knees, hands hanging
      P.set('leftUpperArm', -0.45, -0.25, -1.25);
      P.set('rightUpperArm', -0.45, 0.25, 1.25);
      P.set('leftLowerArm', 0, -0.35, 0.25);
      P.set('rightLowerArm', 0, 0.35, -0.25);
      P.set('leftHand', 0.3, 0, -0.3);
      P.set('rightHand', 0.3, 0, 0.3);
      P.set('neck', -0.15, 0, 0);
      P.set('head', -0.2, Math.sin(t * 0.5) * 0.12, 0.05);
      P.hand('both', 'relax');
      P.face('relaxed', 0.4);
    },
  },
  {
    id: 'allfours',
    label: '四つん這い',
    icon: '🐾',
    fn(P, t) {
      stand(P, t);
      const br = Math.sin(t * 1.4);
      const sway = Math.sin(t * 0.7);
      P.move(0, -0.48 * P.h + br * 0.006 * P.h, -0.1 * P.h);
      P.set('hips', 1.45, sway * 0.03, 0);
      P.set('spine', -0.2 + br * 0.02, 0, sway * 0.02);
      P.set('chest', -0.1, 0, 0);
      // thighs straight down to the knees, shins flat behind
      P.set('leftUpperLeg', -1.45, 0, 0.06);
      P.set('rightUpperLeg', -1.45, 0, -0.06);
      P.set('leftLowerLeg', 1.55, 0, 0);
      P.set('rightLowerLeg', 1.55, 0, 0);
      P.set('leftFoot', 0.6, 0, 0);
      P.set('rightFoot', 0.6, 0, 0);
      // arms straight down to the floor
      P.set('leftUpperArm', 0, -1.35, -0.25);
      P.set('rightUpperArm', 0, 1.35, 0.25);
      P.set('leftLowerArm', 0, -0.1, 0);
      P.set('rightLowerArm', 0, 0.1, 0);
      P.set('leftHand', 0, 0, 1.2);
      P.set('rightHand', 0, 0, -1.2);
      // head up, looking ahead
      P.set('neck', -0.45, 0, 0);
      P.set('head', -0.45, sway * 0.15, 0);
      P.hand('both', 'open');
      P.face('happy', 0.3);
    },
  }
);

MOTIONS.push(
  {
    // sitting on a seat (the viewer puts a chair / the stage's seat under her)
    id: 'chairsit',
    label: 'イスに座る',
    icon: '💺',
    sitChair: true,
    fn(P, t) {
      stand(P, t);
      const br = Math.sin(t * 1.4);
      P.move(0, -0.45 * P.h, 0);
      P.set('spine', -0.06 + br * 0.01, 0, 0);
      P.set('chest', 0.02, 0, 0);
      P.set('leftUpperLeg', -1.5, 0, 0.04);
      P.set('rightUpperLeg', -1.5, 0, -0.04);
      P.set('leftLowerLeg', 1.45, 0, 0);
      P.set('rightLowerLeg', 1.45, 0, 0);
      P.set('leftFoot', 0.05, 0, 0);
      P.set('rightFoot', 0.05, 0, 0);
      // hands resting on the lap
      P.set('leftUpperArm', -0.6, -0.15, -1.2);
      P.set('rightUpperArm', -0.6, 0.15, 1.2);
      P.set('leftLowerArm', 0, -0.7, 0);
      P.set('rightLowerArm', 0, 0.7, 0);
      P.set('leftHand', 0.3, 0, 0);
      P.set('rightHand', 0.3, 0, 0);
      P.set('neck', 0, Math.sin(t * 0.35) * 0.06, 0);
      P.set('head', -0.03, Math.sin(t * 0.35) * 0.05, 0);
      P.hand('both', 'relax');
      P.face('relaxed', 0.3);
    },
  },
  {
    // 🍿 at the cinema: sitting, a bucket on the lap, eating while watching
    id: 'popcorn',
    label: 'ポップコーン',
    icon: '🍿',
    sitChair: true,
    props: [['hips', 'popcorn']],
    fn(P, t) {
      MOTIONS.find((m) => m.id === 'chairsit').fn(P, t);
      const per = 3.6;
      const ph = (t % per) / per;
      const REST = { rightUpperArm: [-0.5, 0.5, 1.25], rightLowerArm: [0, 0.7, 0], rightHand: [0.2, 0, 0] };
      const DIP = { rightUpperArm: [-0.55, 0.7, 1.2], rightLowerArm: [0, 0.9, 0], rightHand: [0.5, 0, 0] };
      const MOUTH = { rightUpperArm: [-0.7, 0.5, 1.18], rightLowerArm: [0, 2.3, 0], rightHand: [0, 0, -0.35] };
      keyPose(P, ph, [[0, REST], [0.15, DIP], [0.27, DIP], [0.45, MOUTH], [0.55, MOUTH], [0.75, REST], [1, REST]]);
      // the other hand steadies the bucket
      P.set('leftUpperArm', -0.6, -0.15, -1.2);
      P.set('leftLowerArm', 0, -0.7, 0);
      P.set('leftHand', 0.2, 0, 0.2);
      P.hand('right', 'relax');
      P.hand('left', 'relax');
      // lean in a little to meet the hand, then chew
      const bite = ph > 0.4 && ph < 0.58 ? Math.sin(((ph - 0.4) / 0.18) * Math.PI) : 0;
      P.set('head', 0.08 * bite, 0, 0);
      P.add('spine', 0.04 * bite, 0, 0);
      const chew = ph > 0.55 ? Math.abs(Math.sin(t * 9)) * 0.35 : 0;
      P.face('aa', bite * 0.6 + chew);
      P.face('happy', 0.45);
      // now and then the film surprises her
      const sur = Math.max(0, Math.sin(t * 0.37) - 0.92) * 12;
      P.face('surprised', Math.min(1, sur));
    },
  },
  {
    // 🎤 karaoke: mic in the right hand, the left hand swaying, singing
    id: 'karaoke',
    label: 'カラオケ',
    icon: '🎤',
    props: [['rightHand', 'mic']],
    fn(P, t) {
      stand(P, t);
      const beat = t * 2.1;
      const sw = Math.sin(beat * Math.PI * 0.5);
      P.set('rightUpperArm', -0.45, 0.05, 1.08);
      P.set('rightLowerArm', 0, 2.35, 0);
      P.set('rightHand', 0, 0, -0.3);
      P.hand('right', 'fist');
      // free hand: out to the side, swinging with the song
      P.set('leftUpperArm', -0.3 - Math.max(0, sw) * 0.5, -0.2, -0.75 + sw * 0.35);
      P.set('leftLowerArm', 0, -0.6 - Math.max(0, sw) * 0.5, 0);
      P.hand('left', 'open');
      singFace(P, t);
      P.add('spine', 0, 0, sw * 0.04);
    },
  },
  {
    // singing (head and face only; the body idles)
    id: 'sing',
    label: '歌う',
    icon: '🎵',
    fn(P, t) {
      stand(P, t);
      singFace(P, t);
    },
  },
  {
    id: 'aerobics',
    label: 'エアロビ',
    icon: '🤸',
    fn(P, t) {
      stand(P, t);
      const beat = t * 2.2; // steps per second
      const ph = beat % 2; // 0..2: left leg cycle then right
      const left = ph < 1;
      const k = Math.sin((ph % 1) * Math.PI); // 0 → 1 → 0 lift
      const s = left ? 1 : -1;
      // side leg lift
      P.set(left ? 'leftUpperLeg' : 'rightUpperLeg', -0.1 * k, 0, s * 0.95 * k);
      P.set(left ? 'leftLowerLeg' : 'rightLowerLeg', 0.1 * k, 0, 0);
      P.set(left ? 'rightUpperLeg' : 'leftUpperLeg', -0.15 * k, 0, 0);
      P.set(left ? 'rightLowerLeg' : 'leftLowerLeg', 0.3 * k, 0, 0);
      P.set('hips', 0, 0, -s * 0.12 * k);
      P.set('spine', 0, 0, s * 0.1 * k);
      P.move(0, -0.03 * P.h * k, 0);
      // arms swing up and out with the lift
      P.set('leftUpperArm', 0, 0, -1.25 + 1.6 * k);
      P.set('rightUpperArm', 0, 0, 1.25 - 1.6 * k);
      P.set('leftLowerArm', 0, -0.3 * (1 - k), 0);
      P.set('rightLowerArm', 0, 0.3 * (1 - k), 0);
      P.hand('both', 'open');
      P.set('head', -0.05, 0, s * 0.08 * k);
      P.face('happy', 0.8);
      P.face('aa', 0.25 * k);
    },
  },
  {
    id: 'sidelie',
    label: '横寝',
    icon: '🛋️',
    fn(P, t) {
      stand(P, 0, 0);
      const br = Math.sin(t * 1.2);
      // lying on her right side facing the viewer, propped up on the right elbow
      P.set('hips', 0, 0, 1.5);
      P.move(-0.12 * P.h, -(P.h - 0.2) + br * 0.004, 0);
      P.set('spine', 0, 0, -0.25);
      P.set('chest', br * 0.02, 0, -0.2);
      P.set('rightUpperArm', -0.15, 0.1, -0.15);
      P.set('rightLowerArm', 0, 0, -1.9);
      P.set('rightHand', 0, 0, -0.4);
      P.set('leftUpperArm', -0.3, 0, -1.2);
      P.set('leftLowerArm', 0, -0.4, 0);
      // knees a little bent, top leg forward
      P.set('leftUpperLeg', -0.45, 0, 0.05);
      P.set('leftLowerLeg', 0.7, 0, 0);
      P.set('rightUpperLeg', -0.2, 0, 0);
      P.set('rightLowerLeg', 0.45, 0, 0);
      P.set('leftFoot', Math.max(0, Math.sin(t * 0.9)) * 0.3, 0, 0);
      P.set('neck', 0, 0, -0.35);
      P.set('head', 0, Math.sin(t * 0.4) * 0.08, -0.35);
      P.hand('both', 'relax');
      P.face('relaxed', 0.7);
      P.face('blink', 0.2);
    },
  }
);
