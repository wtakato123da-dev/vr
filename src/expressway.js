// 海上の湾岸環状線 (左側通行の2車線)、岸へ下りる4本の分岐、走る車
import * as T from '../vendor/three.module.min.js';
import { roads, solids, addSolid, line as grid0, N as GN, P } from './world.js';
import { shut } from './actors.js';
const ZS = 410, H = 10, W = 7, RW = 4.5, LEN = 150; // 北は街の北端の道の上 (凪野の山と潮テレビをよける)
const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// コースター・大橋・沖の物を越えるために、そこだけ高くする
const lift = (x, z) => 10 * Math.max(x > 300 ? sm((110 - Math.abs(z + 20)) / 70) : 0, z > 330 ? sm((110 - Math.abs(x + 232)) / 70) : 0);
// 本線の道すじを点の列で作る (東→南→西→北の順に1周)
const PTS = [];
const line = (x0, z0, x1, z1) => { for (let i = 0, n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2); i < n; i++) PTS.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); };
const arc = (x, z, a0) => { for (let i = 0; i < 80; i++) { const a = a0 + i / 80 * Math.PI / 2; PTS.push([x + Math.cos(a) * 100, z + Math.sin(a) * 100]); } };
line(350, -188, 350, 310); arc(250, 310, 0); line(250, 410, -290, 410); arc(-290, 310, Math.PI / 2); line(-390, 310, -390, 0);
for (let i = 0; i < 100; i++) PTS.push([-390 + 102 * sm(i / 100), -i * 1.8]); // 街の西端の道へ寄る
line(-288, -180, -288, -188); arc(-188, -188, Math.PI); line(-188, -288, 250, -288); arc(250, -188, Math.PI * 1.5);
const DIST = [0]; for (let i = 1; i <= PTS.length; i++) { const a = PTS[i - 1], b = PTS[i % PTS.length]; DIST.push(DIST[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
const TOTAL = DIST[PTS.length];
function at(d) {
  d = ((d % TOTAL) + TOTAL) % TOTAL; let lo = 0, hi = PTS.length;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (DIST[m] <= d) lo = m; else hi = m; }
  const a = PTS[lo], b = PTS[(lo + 1) % PTS.length], L = DIST[lo + 1] - DIST[lo] || 1, t = (d - DIST[lo]) / L;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / L, (b[1] - a[1]) / L];
}
const exit = (d0, IN, t) => { const [x, z, tx, tz] = at(d0 - t * LEN), o = IN * sm(t * 1.6); return [x - tz * o, H * (1 - sm((t - .3) / .7)), z + tx * o]; };

const PA = { x0: -10, x1: 100, z0: ZS + 6, z1: ZS + 50 }; // 潮風パーキングエリア (南の本線の外側)

// 海底トンネル: 西の本線の外側へ分かれ、海の下をくぐって本線へ戻る
const tunnel = t => { const m = Math.min(t, 1 - t) * 300; return [-390 - 24 * sm(m / 80), H - 17 * sm((m - 30) / 115), 305 - 300 * t]; };
export { at, exit, lift, TOTAL };

export function buildExpressway(scene, getG) {
  // 分岐の位置: 地上に下りる先が建物にかからない角度を、4方向から選ぶ
  // 分岐 [分かれる位置, 内側への寄り]: 街の建物やコースターに重ならない場所を調べて決めた
  const starts = [[464, 60], [972, 130], [2212, 75]];
  const paths = [{ w: W, pts: Array.from({ length: 1401 }, (_, i) => { const [x, z] = at(i / 1400 * TOTAL); return [x, H + lift(x, z), z]; }) },
    ...starts.map(([d0, IN]) => ({ w: RW, pts: Array.from({ length: 141 }, (_, i) => exit(d0, IN, i / 140)) })), { w: RW, tun: 1, pts: Array.from({ length: 251 }, (_, i) => tunnel(i / 250)) }];
  // 坂が下りている街の道は、街の車が通らないようにする
  for (const [d0, IN] of starts) for (let t = .3; t <= 1; t += .02) { const [x, y, z] = exit(d0, IN, t); if (y > 4.2) continue; for (let i = 0; i <= GN; i++) { const U = (z - grid0(0)) / P, V = (x - grid0(0)) / P, u = Math.floor(U), v = Math.floor(V), mid = q => q % 1 > .15 && q % 1 < .85; if (Math.abs(x - grid0(i)) < 11 && mid(U) && u >= 0 && u < GN) shut.add(`${i},${u},${i},${u + 1}`); if (Math.abs(z - grid0(i)) < 11 && mid(V) && v >= 0 && v < GN) shut.add(`${v},${i},${v + 1},${i}`); } }
  const grid = new Map(), key = (i, j) => i * 4096 + j; // ます目ごとに、まわり一つ分までの道を入れておき、一度で引く
  for (const p of paths) for (let i = 1; i < p.pts.length; i++) { const A = p.pts[i - 1], B = p.pts[i], s = { A, B, p }; const ci = Math.floor(A[0] / 16), cj = Math.floor(A[2] / 16); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = key(ci + a, cj + b); (grid.get(k) || grid.set(k, []).get(k)).push(s); } }
  // (x, z) にある路面の高さ。skip は自分の道を除くとき
  const find = (x, z, y, skip, m = 0) => { let v = null; const ci = Math.floor(x / 16), cj = Math.floor(z / 16); const L = grid.get(key(ci, cj)); if (L) for (const { A, B, p } of L) { if (p === skip) continue; const dx = B[0] - A[0], dz = B[2] - A[2], t = Math.min(1, Math.max(0, ((x - A[0]) * dx + (z - A[2]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - A[0] - dx * t, z - A[2] - dz * t) > p.w - m) continue; const h = A[1] + (B[1] - A[1]) * t; if (y > h - 1.6 && y < h + 3 && (v === null || h > v)) v = h; } if (x > PA.x0 && x < PA.x1 && z > PA.z0 && z < PA.z1 && y > H - 1.6 && y < H + 3) v = v === null ? H : Math.max(v, H); return v; };
  const road = [], wall = [], line = [], post = [], sign = [], glow = [];
  const box = (list, sx, sy, sz, x, y, z, ry = 0, rx = 0) => list.push([sx, sy, sz, x, y, z, ry, rx]);
  for (const p of paths) {
    let run = 0;
    for (let i = 1; i < p.pts.length; i++) {
      const [ax, ay, az] = p.pts[i - 1], [bx, by, bz] = p.pts[i], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), rx = -Math.atan2(by - ay, L), x = (ax + bx) / 2, y = (ay + by) / 2, z = (az + bz) / 2, nx = dz / L, nz = -dx / L;
      box(road, p.w * 2, .4, L + .5, x, y - (p.w === W ? .21 : .23), z, ry, rx);
      for (const s of [-1, 1]) { const ex = x + nx * s * p.w, ez = z + nz * s * p.w; if (find(ex, ez, y, p, .3) !== null) continue; // 合流の口は壁をあける
        box(wall, .4, 1, L + .3, ex, y + .5, ez, ry, rx); if (y > 1.2 || p.tun) { addSolid(ex - .35, ez - .35, ex + .35, ez + .35, y - 1, y + 1.4); solids[solids.length - 1].rail = 1; } }
      run += L; if (p.w === W) { if (run % 10 < 5) box(line, .2, .02, L, x, y + .01, z, ry); }
      box(wall, p.w * 2 + .5, .5, L + .5, x, y - .66, z, ry, rx); // 路面の下の桁
      if (i % (p.w === W ? 18 : 14) === 0 && y > 1.5 && Math.max(Math.abs(x), Math.abs(z)) > 306) { box(post, 2, y + 7, 2, x, (y - 8) / 2, z, ry); box(post, p.w * 1.7, .8, 2.2, x, y - 1.3, z, ry); } // 海の底からのT字の橋脚
      if (p.tun && y < 3.5) { // トンネルの壁・天井・明かり
        box(wall, p.w * 2 + 1.4, .5, L + .4, x, y + 5.4, z, ry, rx); for (const s of [-1, 1]) box(post, .5, 5.6, L + .4, x + nx * s * (p.w + .35), y + 2.6, z + nz * s * (p.w + .35), ry, rx);
        if (i % 4 === 0) for (const s of [-1, 1]) box(glow, .15, .25, 1.4, x + nx * s * (p.w + .05), y + 3.6, z + nz * s * (p.w + .05), ry, rx); }
      if (p.w === W && i % 175 === 0) { for (const s of [-1, 1]) box(post, .35, 5.6, .35, x + nx * s * (p.w + .3), y + 2.8, z + nz * s * (p.w + .3), ry); box(sign, p.w * 1.4, 1.6, .2, x, y + 5.4, z, ry); } // 案内標識
    }
  }
  roads.h = (x, z, y) => find(x, z, y);
  roads.tun = (x, z, y) => y < 3 && y > -11 && x < -398 && z > 0 && z < 310; // 海面より下でも水に沈まない
  const G = new T.BoxGeometry(), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
  const set = (mesh, i, sx, sy, sz, x, y, z, ry, rx = 0) => mesh.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, 0, 'YXZ')), sc.set(sx, sy, sz)));
  const make = (n, color) => { const m = new T.InstancedMesh(G, new T.MeshLambertMaterial({ color }), n); m.frustumCulled = false; m.userData.hw = 1; scene.add(m); return m; };
  // 動かない部品は色だけ変えて一つにまとめ、場所ごとに区切る。画面の外の区切りは描かれない
  { const M1 = new T.MeshLambertMaterial({ color: '#ffffff' }), K = new Map(), c = new T.Color(); for (const [list, color] of [[road, '#43474f'], [wall, '#b9bec6'], [line, '#f4f1e4'], [post, '#7d828c'], [sign, '#1f7a4d']]) for (const b of list) { const k = Math.floor(b[3] / 130) + ',' + Math.floor(b[5] / 130); (K.get(k) || K.set(k, []).get(k)).push([b, color]); }
    for (const L of K.values()) { const m = new T.InstancedMesh(G, M1, L.length); L.forEach(([b, color], i) => { set(m, i, ...b); m.setColorAt(i, c.set(color)); }); m.computeBoundingSphere(); m.userData.hw = 1; m.matrixAutoUpdate = false; scene.add(m); } }
  const lm = new T.InstancedMesh(G, new T.MeshBasicMaterial({ color: '#ffb347' }), glow.length); lm.userData.hw = 1; glow.forEach((b, i) => set(lm, i, ...b)); lm.computeBoundingSphere(); scene.add(lm);
  // 走る車 (左側通行: 外側の車線と内側の車線で向きが逆)
  const N = 24, body = make(N, '#ffffff'), cab = make(N, '#26313f'), C = new T.Color(), colors = ['#d8432f', '#f0ead8', '#2d6fb0', '#ffd23f', '#3a8a5a', '#c9ccd4'];
  for (let i = 0; i < N; i++) body.setColorAt(i, C.set(colors[i % colors.length]));
  body.onBeforeRender = () => { const t = performance.now() / 1000; for (let i = 0; i < N; i++) { const d = i % 2 ? -1 : 1, [px, pz, tx, tz] = at(i * TOTAL * .618 + d * t * (d > 0 ? 17 : 20)), x = px + tz * d * 3.5, z = pz - tx * d * 3.5, h = Math.atan2(d * tx, d * tz); set(body, i, 2, .7, 4.2, x, H + lift(x, z) + .65, z, h); set(cab, i, 1.8, .6, 2, x, H + lift(x, z) + 1.3, z, h); } body.instanceMatrix.needsUpdate = cab.instanceMatrix.needsUpdate = true; };
  race(scene, getG, make, set);
  parking(scene, getG, make, set);
}

// 首都高レース: ゲートの近くでボタンを押すと、並んで 3・2・1 のあと出走。1周してライバル3台と競う
function race(scene, getG, make, set) {
  const GZ = 150, XE = 350, START = 188 + GZ;
  const pts = Array.from({ length: 800 }, (_, i) => at(i / 800 * TOTAL));
  const where = (x, z) => { let b = 0, bd = 1e9; pts.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b / 800 * TOTAL; };
  const gate = make(8, '#f4f1e4'), flag = make(6, '#17222b');
  [-1, 1].forEach((s, i) => set(gate, i, .5, 6, .5, XE + s * 7.6, H + 3, GZ, 0));
  for (let i = 0; i < 6; i++) { set(gate, i + 2, 1.25, .6, .25, XE - 6.25 + i * 2.5, H + 6.2 - (i % 2) * .6, GZ, 0); set(flag, i, 1.25, .6, .25, XE - 6.25 + i * 2.5, H + 5.6 + (i % 2) * .6, GZ, 0); }
  const R = [['#d8432f', 'アカエイ', 29], ['#2d6fb0', 'アオザメ', 32], ['#ffd23f', 'キハダ', 35]].map(([c, name, v], i) => ({ name, v, off: (i - 1) * 3.6, body: make(1, c), top: make(1, '#26313f') }));
  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;top:22%;left:50%;transform:translateX(-50%);z-index:5;pointer-events:none;white-space:pre;text-align:center;color:#fff;font-weight:bold;font-size:18px;text-shadow:0 2px 6px #000';
  document.body.append(hud);
  const btn = document.createElement('button');
  btn.textContent = '首都高レースに挑戦'; btn.style.cssText = 'position:fixed;top:38%;left:50%;transform:translateX(-50%);z-index:6;font-size:18px;font-weight:bold;padding:12px 24px;border-radius:12px;border:0;background:#ffd23f;color:#17222b;display:none';
  btn.onclick = () => { const G = getG(), c = G.player.car; if (!c) return; if (G.story.cur) return G.ui.toast('仕事の途中だ。終わってからにしよう'); if (G.level) return G.ui.toast('警戒が解けてからにしよう'); run = { t: 0, me: 0, d: START, off: 0, wait: 3 }; R.forEach(r => r.s = 0); c.x = XE + 3.5; c.z = GZ; c.y = H; c.h = G.camYaw = 0; c.v = 0; hud.textContent = ''; };
  document.body.append(btn);
  let run = null, last = performance.now(), cool = 0;
  const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  const stop = (a, b) => { run = null; hud.textContent = ''; cool = 8; getG().ui.banner(a, b); };
  gate.onBeforeRender = () => {
    const g = getG(), now = performance.now(), dt = g.state === 'play' ? Math.min((now - last) / 1000, .1) : 0; last = now;
    hud.style.display = g.state === 'play' ? '' : 'none';
    const p = g.player, c = p?.car, on = c && c.y > H - 2 && c.y < H + 14;
    const d = on ? where(c.x, c.z) : 0;
    cool -= dt;
    btn.style.display = !run && cool <= 0 && g.state === 'play' && on && Math.abs(c.x - XE) < 8 && Math.abs(c.z - GZ) < 30 ? '' : 'none';
    if (run?.wait > 0) {
      const n = Math.ceil(run.wait); run.wait -= dt;
      if (c) { c.x = XE + 3.5; c.z = GZ; c.v = 0; }
      hud.textContent = String(n); if (run.wait <= 0) g.ui.banner('GO!', '首都高を1周');
    } else if (run) {
      run.t += dt; run.off = on ? 0 : run.off + dt;
      if (on) { let m = d - run.d; if (m > TOTAL / 2) m -= TOTAL; if (m < -TOTAL / 2) m += TOTAL; run.me += m; run.d = d; }
      R.forEach(r => r.s = Math.min(TOTAL, r.s + r.v * (1 + Math.sin(run.t * .4 + r.v) * .08) * dt));
      const rank = 1 + R.filter(r => r.s > run.me).length;
      if (run.off > 4 || !c) stop('レース中止', 'コースを外れた');
      else if (run.me >= TOTAL - 4) {
        const best = g.save.hwBest, t = run.t, prize = [3000, 1500, 500, 0][rank - 1];
        if (!best || t < best) g.save.hwBest = t; g.save.money += prize; g.store();
        stop(`${rank}位でゴール!`, `${fmt(t)} ・ ${!best || t < best ? '新記録' : 'ベスト ' + fmt(best)} ・ 賞金 ¥${prize}`);
      } else hud.textContent = `首都高レース ${rank}位/4台\n${fmt(run.t)}　残り ${Math.max(0, Math.round(TOTAL - run.me))}m`;
    }
    for (const r of R) {
      const [x, zz, tx, tz] = at(START + (run ? r.s : 0)), px = x + tz * r.off, pz = zz - tx * r.off, h = Math.atan2(tx, tz), k = run ? 1 : 0;
      set(r.body, 0, 2 * k, .7 * k, 4.4 * k, px, H + lift(px, pz) + .65, pz, h); set(r.top, 0, 1.8 * k, .55 * k, 1.9 * k, px, H + lift(px, pz) + 1.25, pz, h);
      r.body.instanceMatrix.needsUpdate = r.top.instanceMatrix.needsUpdate = true;
    }
  };
}

function parking(scene, getG, make, set) {
  const { x0, x1, z0, z1 } = PA, cx = (x0 + x1) / 2, W0 = x1 - x0, floor = make(1, '#4a4f58'), white = make(26, '#f4f1e4'), rail = make(7, '#b9bec6'), shop = make(1, '#efe3c8'), roof = make(1, '#1f9aa3'), wood = make(8, '#8a6242');
  set(floor, 0, W0, .5, z1 - ZS - W + .2, cx, H - .28, (ZS + W + z1) / 2, 0);
  for (let i = 0; i < 13; i++) set(white, i, .18, .02, 6, x0 + 14 + i * 4, H + .01, z0 + 12, 0);
  for (let i = 0; i < 13; i++) set(white, i + 13, 1.6, .02, .3, x0 + 8 + i * 8, H + .01, z0 + 2, 0);
  const wall = (i, ax, az, bx, bz) => { set(rail, i, bx - ax + .4, 1, bz - az + .4, (ax + bx) / 2, H + .5, (az + bz) / 2, 0); addSolid(ax - .3, az - .3, bx + .3, bz + .3, H - .5, H + 1.4); solids[solids.length - 1].rail = 1; };
  wall(0, x0, z1, x1, z1); wall(1, x0, z0 + 1.5, x0, z1); wall(2, x1, z0 + 1.5, x1, z1);
  set(shop, 0, 24, 4, 9, cx, H + 2, z1 - 6, 0); set(roof, 0, 26, .6, 11, cx, H + 4.3, z1 - 6.5, 0);
  addSolid(cx - 12, z1 - 10.5, cx + 12, z1 - 1.5, H - .5, H + 4); solids[solids.length - 1].rail = 1;
  for (let i = 0; i < 4; i++) { const x = x0 + 8 + (i % 2) * 7, z = z1 - 8 + (i > 1 ? 4 : 0); set(wood, i * 2, 3, .15, .8, x, H + .55, z, 0); set(wood, i * 2 + 1, 2.6, .5, .15, x, H + .25, z, 0); }
  for (let i = 3; i < 7; i++) set(rail, i, .25, 3, .25, x1 - 8 - (i - 3) * 3, H + 1.5, z1 - 3, 0);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const k = cv.getContext('2d'); k.fillStyle = '#1f7a4d'; k.fillRect(0, 0, 512, 128); k.fillStyle = '#fff'; k.font = 'bold 72px sans-serif'; k.textAlign = 'center'; k.fillText('P 潮風PA', 256, 90);
  const sign = new T.Mesh(new T.PlaneGeometry(12, 3), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), side: T.DoubleSide })); sign.position.set(cx, H + 6.2, z1 - 12); sign.userData.hw = 1; scene.add(sign);
  const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;top:36%;left:12px;z-index:6;display:none;flex-direction:column;gap:8px'; document.body.append(bar);
  const item = (label, yen, act) => { const b = document.createElement('button'); b.textContent = yen ? `${label} ¥${yen}` : label; b.style.cssText = 'font-size:16px;font-weight:bold;padding:10px 14px;border-radius:10px;border:0;background:#f7eeda;color:#17222b'; b.onclick = () => { const g = getG(); if (g.save.money < yen) return g.ui.toast('お金が足りない'); const msg = act(g, g.player); if (msg === false) return; g.save.money -= yen; g.store(); if (msg) g.ui.toast(msg); }; bar.append(b); };
  item('ベンチで休憩', 0, (g, p) => { p.hp = Math.max(p.hp, 100); return 'ひと休みして体力が回復した'; });
  item('浜焼き弁当', 600, (g, p) => { p.hp = Math.max(p.hp, 100); g.save.walk = (g.save.walk || 0) + 300; return 'おいしい! 体力回復・足腰の経験アップ'; });
  item('車の修理', 500, (g, p) => { if (!p.car) { g.ui.toast('車に乗って利用しよう'); return false; } p.car.hp = 100; return '車が直った'; });
  item('車の改造', 0, (g, p) => { if (!p.car) { g.ui.toast('車に乗って利用しよう'); return false; } g.tune.open(p.car); return ''; });
  floor.onBeforeRender = () => {};
  white.onBeforeRender = () => { const g = getG(), p = g.player, a = p?.car || p; bar.style.display = g.state === 'play' && a && a.y > H - 2 && a.x > x0 && a.x < x1 && a.z > z0 && a.z < z1 ? 'flex' : 'none'; };
  // 地図を開かなくても気づけるように、近づいたら一度だけ知らせる
  let told = false; const near = white.onBeforeRender; white.onBeforeRender = () => { near(); const g = getG(), a = g.player?.car; if (!told && a && a.y > H - 2 && Math.abs(a.z - ZS) < 8 && a.x > x1 && a.x < x1 + 90) { told = true; g.ui.toast('まもなく左に 潮風PA'); } if (a && a.x < x0 - 100) told = false; };
}
