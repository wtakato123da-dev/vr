// 🚶 おさんぽモードの地図：背景ごとの「歩ける範囲」「ぶつかる／乗れる物」「座れる場所」。
// 背景そのもの（stages.js）は見た目だけ。おさんぽ中だけ、ここで作る物（階段・ベンチなど）を足す。
// 単位はメートル（キャラの腰の高さ ≒ 0.9）。
//   bounds: { x0, x1, z0, z1 }   歩ける四角（この外へは出られない）
//   boxes:  [{ x0, x1, z0, z1, y0, y1 }]  ぶつかる箱。上の面（y1）には乗れる（低い段なら歩いて、高いならジャンプで）
//   seats:  [{ x, z, y, yaw }]   座れる場所（y = 座面の高さ、yaw = 座ったときに向く方向）
//   spawn:  { x, z, yaw }        はじめに立つ場所（yaw = 0 で +z を向く、π で -z を向く）
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });

// 見た目と当たり判定をいっしょに作る小さな道具
function kit(root) {
  const boxes = [];
  const seats = [];
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    root.add(m);
    return m;
  };
  // 足もと y0 から高さ h の箱（見た目＋当たり判定）
  const block = (x, z, w, d, h, mat, y0 = 0, solid = true) => {
    const m = add(new THREE.BoxGeometry(w, h, d), mat, x, y0 + h / 2, z);
    if (solid) boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1: y0 + h });
    return m;
  };
  // 見た目だけ
  const deco = (x, z, w, d, h, mat, y0 = 0) => block(x, z, w, d, h, mat, y0, false);
  // 当たり判定だけ
  const solid = (x0, x1, z0, z1, y0, y1) => boxes.push({ x0, x1, z0, z1, y0, y1 });
  // 手すり（柵）。a→b の直線。見た目は棒と支柱、当たり判定は高い壁
  const rail = (ax, az, bx, bz, mat, h = 1.1) => {
    const len = Math.hypot(bx - ax, bz - az);
    const cx = (ax + bx) / 2;
    const cz = (az + bz) / 2;
    const ang = Math.atan2(bz - az, bx - ax);
    for (const y of [h, h / 2]) {
      const bar = add(new THREE.BoxGeometry(len, 0.06, 0.06), mat, cx, y, cz);
      bar.rotation.y = -ang;
    }
    const n = Math.max(2, Math.round(len / 0.5));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      add(new THREE.BoxGeometry(0.04, h, 0.04), mat, ax + (bx - ax) * k, h / 2, az + (bz - az) * k);
    }
    const t = 0.15;
    solid(Math.min(ax, bx) - t, Math.max(ax, bx) + t, Math.min(az, bz) - t, Math.max(az, bz) + t, 0, 2.4);
  };
  // 階段：(x0..x1) の幅で、z0 から dz 方向へ n 段。最後の段の上面が top
  const stairsZ = (x0, x1, z0, dz, n, top, mat) => {
    const rise = top / n;
    for (let i = 0; i < n; i++) {
      const za = z0 + dz * i;
      const zb = z0 + dz * (i + 1);
      block((x0 + x1) / 2, (za + zb) / 2, x1 - x0, Math.abs(dz), rise * (i + 1), mat);
    }
  };
  // ベンチ：中心 (x, z)、yaw の方向を向いて座る。座面の高さ 0.45
  const bench = (x, z, yaw, wood, iron) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    root.add(g);
    const b = (w, h, d, px, py, pz, m) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      o.position.set(px, py, pz);
      g.add(o);
    };
    for (let i = 0; i < 3; i++) b(1.6, 0.04, 0.12, 0, 0.43, -0.16 + i * 0.15, wood);
    for (let i = 0; i < 2; i++) b(1.6, 0.1, 0.03, 0, 0.62 + i * 0.16, -0.27, wood);
    for (const px of [-0.7, 0.7]) {
      b(0.05, 0.43, 0.4, px, 0.215, -0.02, iron);
      b(0.05, 0.5, 0.05, px, 0.7, -0.27, iron);
    }
    // 当たり判定：ベンチの向きに合わせた四角（90°単位の向きだけ想定）
    const c = Math.abs(Math.cos(yaw)) > 0.5;
    const hw = c ? 0.82 : 0.26;
    const hd = c ? 0.26 : 0.82;
    solid(x - hw, x + hw, z - hd, z + hd, 0, 0.45);
    seats.push({ x, z, y: 0.45, yaw });
  };
  return { boxes, seats, add, block, deco, solid, rail, stairsZ, bench };
}

export const WALKMAPS = {
  // 🌇 夕焼け屋上：南（-z）の手すりの向こうに夕日。塔屋（階段の小屋）の屋根まで階段でのぼれる
  sunset(root) {
    const K = kit(root);
    const railM = std(0x3b3f4a, { metalness: 0.6, roughness: 0.4 });
    const wall = std(0xb8b2ae);
    const wallD = std(0x8e8884);
    const steel = std(0x5a6070, { metalness: 0.5, roughness: 0.5 });
    const wood = std(0x9a6a3a, { roughness: 0.7 });
    const iron = std(0x2a2e36, { metalness: 0.6, roughness: 0.4 });
    const acM = std(0xdcdcd8);
    const green = std(0x4a7a3a);
    const pot = std(0x7a5a4a);
    // 屋上の広さ：x -9..9、z -3.5（夕日側の手すり）..11.3
    const X0 = -9.3;
    const X1 = 9.3;
    const Z0 = -3.5;
    const Z1 = 11.3;
    // もとの手すりは z = -3.5 の x -8..8。両はしを足して、ほかの三方にも手すり
    K.rail(X0, Z0, -8, Z0, railM);
    K.rail(8, Z0, X1, Z0, railM);
    K.solid(-8, 8, Z0 - 0.15, Z0 + 0.15, 0, 2.4);
    K.rail(X0, Z0, X0, Z1, railM);
    K.rail(X1, Z0, X1, Z1, railM);
    K.rail(X0, Z1, X1, Z1, railM);
    // 屋上のふち（低い立ち上がり）
    for (const [x, z, w, d] of [
      [0, Z1 + 0.25, 19.2, 0.3],
      [X0 - 0.25, 3.9, 0.3, 15.2],
      [X1 + 0.25, 3.9, 0.3, 15.2],
    ])
      K.deco(x, z, w, d, 0.35, wallD);

    // 塔屋：x 5.2..8.8、z 6.7..10.3、高さ 2.6。西側に外階段（南から北へのぼる）
    K.block(7, 8.5, 3.6, 3.6, 2.6, wall);
    K.deco(7, 8.5, 3.9, 3.9, 0.15, wallD, 2.6); // 屋根のふち
    K.solid(5.05, 8.95, 6.55, 10.45, 2.6, 2.75);
    K.deco(7, 6.68, 0.9, 0.04, 1.9, std(0x44505e, { metalness: 0.4 })); // とびら（南の面）
    K.deco(7.32, 6.64, 0.06, 0.04, 0.06, std(0xd8c070, { metalness: 0.8 })); // ドアノブ
    K.stairsZ(3.9, 5.1, 6.7, 0.4, 9, 2.75, steel);
    // 階段の手すり（見た目だけ。のぼる邪魔をしないよう当たり判定なし）
    {
      const len = Math.hypot(3.6, 2.75);
      const r = K.add(new THREE.BoxGeometry(0.05, 0.05, len), railM, 3.88, 1.45 + 0.9, 8.5);
      r.rotation.x = -Math.atan2(2.75, 3.6);
      for (let i = 0; i <= 3; i++) K.add(new THREE.BoxGeometry(0.04, 0.9, 0.04), railM, 3.88, (2.75 * i) / 3 + 0.45 + 0.15, 6.9 + (3.2 * i) / 3);
    }
    // 階段の上の柵（北と西。東の屋根へだけ進める）
    for (const [ax, az, bx, bz] of [
      [3.85, 10.35, 5.15, 10.35],
      [3.85, 9.1, 3.85, 10.35],
    ]) {
      const len = Math.hypot(bx - ax, bz - az);
      const bar = K.add(new THREE.BoxGeometry(len, 0.05, 0.05), railM, (ax + bx) / 2, 2.75 + 0.9, (az + bz) / 2);
      bar.rotation.y = -Math.atan2(bz - az, bx - ax);
      K.add(new THREE.BoxGeometry(0.04, 0.9, 0.04), railM, ax, 2.75 + 0.45, az);
      K.add(new THREE.BoxGeometry(0.04, 0.9, 0.04), railM, bx, 2.75 + 0.45, bz);
      K.solid(Math.min(ax, bx) - 0.08, Math.max(ax, bx) + 0.08, Math.min(az, bz) - 0.08, Math.max(az, bz) + 0.08, 2.5, 4.8);
    }
    // 塔屋の屋根の上：給水タンクと、柵（北と東と南。西は階段の出口）
    {
      const tank = K.add(new THREE.CylinderGeometry(0.75, 0.75, 1.5, 20), std(0x9ab0c0, { metalness: 0.3 }), 7.6, 2.75 + 0.2 + 0.75, 9.4);
      tank.castShadow = true;
      K.deco(7.6, 9.4, 1.4, 1.4, 0.2, steel, 2.75);
      K.solid(6.85, 8.35, 8.65, 10.15, 2.75, 4.5);
      const top = 2.75;
      for (const [ax, az, bx, bz] of [
        [5.15, 10.4, 8.85, 10.4],
        [8.85, 6.6, 8.85, 10.4],
        [5.15, 6.6, 8.85, 6.6],
      ]) {
        const len = Math.hypot(bx - ax, bz - az);
        const bar = K.add(new THREE.BoxGeometry(len, 0.05, 0.05), railM, (ax + bx) / 2, top + 0.9, (az + bz) / 2);
        bar.rotation.y = -Math.atan2(bz - az, bx - ax);
        const n = Math.round(len / 0.6);
        for (let i = 0; i <= n; i++) K.add(new THREE.BoxGeometry(0.04, 0.9, 0.04), railM, ax + ((bx - ax) * i) / n, top + 0.45, az + ((bz - az) * i) / n);
        K.solid(Math.min(ax, bx) - 0.08, Math.max(ax, bx) + 0.08, Math.min(az, bz) - 0.08, Math.max(az, bz) + 0.08, top, top + 2);
      }
      // アンテナ
      K.deco(5.6, 10, 0.05, 0.05, 1.8, iron, top);
      K.deco(5.6, 10, 0.6, 0.04, 0.04, iron, top + 1.5);
    }

    // 室外機（ジャンプで乗れる）。北西のすみに三台と、その上にもう一台
    for (let i = 0; i < 3; i++) {
      K.block(-7.8 + i * 1.05, 10.6, 0.95, 0.55, 0.72, acM);
      K.deco(-7.8 + i * 1.05, 10.32, 0.5, 0.02, 0.5, std(0x666a70), 0.11); // ファン
    }
    K.block(-6.75, 10.6, 0.95, 0.55, 0.72, acM, 0.72);
    // 配管のダクト（細長い台。ジャンプで乗って、上を歩ける）
    K.block(-5, 5, 7, 0.7, 0.5, steel);
    for (let i = 0; i < 5; i++) K.deco(-8 + i * 1.5, 5, 0.08, 0.8, 0.56, iron);
    // ベンチ（夕日のほうを向いて座る）
    K.bench(-3.2, -1.9, Math.PI, wood, iron);
    K.bench(1.6, -1.9, Math.PI, wood, iron);
    // プランター
    for (const [x, z] of [
      [-8.4, -2.6],
      [8.4, -2.6],
      [-8.4, 2.2],
    ]) {
      K.block(x, z, 0.8, 0.8, 0.5, pot);
      const bush = K.add(new THREE.SphereGeometry(0.42, 12, 10), green, x, 0.78, z);
      bush.scale.y = 0.8;
    }
    // 木の箱（段々にのぼれる）
    K.block(2.2, 9.6, 1.0, 1.0, 0.5, wood);
    K.block(3.2, 9.6, 1.0, 1.0, 1.0, wood);
    return { bounds: { x0: X0 + 0.15, x1: X1 - 0.15, z0: Z0 + 0.15, z1: Z1 - 0.15 }, boxes: K.boxes, seats: K.seats, spawn: { x: 0, z: 3, yaw: Math.PI } };
  },
};

// まだ地図のない背景：まわりの飾りにぶつからない広さで、平らに歩くだけ
export function walkMapFor(id, root) {
  if (WALKMAPS[id]) return { ...WALKMAPS[id](root), full: true };
  return { bounds: { x0: -6, x1: 6, z0: -5, z1: 6 }, boxes: [], seats: [], spawn: { x: 0, z: 0, yaw: Math.PI }, full: false };
}
