// 湾岸大環状線の形: 道すじ、高さ、出入口、路面の高さと壁の当たり。絵は expressway.js、走る車は hwylife.js
import { clamp, lerp, heightAt, shoreDist, roads, NAGIN } from './world.js';
import { lane } from './dune.js';
const PI = Math.PI, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/* ---------- 寸法 ---------- */
export const HW = 9.5, MED = .35, SLOW = 6.15, FAST = 2.65, BASE = 9, LOW = 1.6; // 本線の幅の半分 / 中央分離帯の半分 / 走行車線・追越車線の中心 / 本線の高さ / 出入口の島の高さ
export const RING = { R: 31, r: 17, mid: 24 }, LANE2 = 4.6; // 円形の交差点の外と内 / 陸へ渡る道の幅の半分
export const TUN = { x: -462, y: -12.6, H: 5.2, w: 10.1, roof: 214, top: 2.4, z0: 84, z1: 300, wide: 27 }; // 海底トンネル: 天井の高さ、屋根のある |z|、人工の島の範囲
/* ---------- 本線: 東の海を北へ、北の海を西へ、西の海を南へ、南の海を東へ (左手が街) ---------- */
const C = [[405, 130], [405, 0], [405, -130], [414, -260], [430, -400], [436, -560], [434, -760], [430, -900], [430, -1030], [415, -1106], [371, -1171], [306, -1215], [230, -1230], [90, -1230], [-60, -1230], [-190, -1230], [-315, -1230], [-402, -1230], [-475, -1215], [-536, -1174], [-577, -1113], [-592, -1040], [-592, -880], [-577, -716], [-530, -560], [-486, -430], [-462, -290], [-462, -120], [-462, 120], [-462, 320], [-447, 393], [-406, 454], [-345, 495], [-272, 510], [-160, 510], [-60, 510], [100, 510], [235, 510], [300, 497], [355, 460], [392, 405], [405, 340], [405, 240]];
// 高さの折れ線: [そこに一番近い点, 高さ]。あとで角を丸める
const YK = [[405, 62, 1.4], [405, -62, 1.4], [407, -192, BASE], [88, -1230, BASE], [-22, -1230, 1.7], [-98, -1230, 1.7], [-212, -1230, BASE], [-480, -408, BASE + .3], [-462, -76, TUN.y], [-462, 76, TUN.y], [-441, 408, BASE + .3], [405, 192, BASE]];
export const main = lane(C.map(p => [p[0], 0, p[1]]), true, 3), N = main.length, STEP = main.step, LEN = N * STEP;
const nearest = (x, z) => { let b = 0, bd = 1e9; for (const s of main) { const d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d < bd) { bd = d; b = s.i; } } return b; };
{ const K = YK.map(([x, z, y]) => [nearest(x, z), y]).sort((a, b) => a[0] - b[0]); let Y = main.map((_, i) => { let j = K.findIndex(k => k[0] > i); const b = j < 0 ? [K[0][0] + N, K[0][1]] : K[j], a = j === 0 ? [K[K.length - 1][0] - N, K[K.length - 1][1]] : K[(j < 0 ? K.length : j) - 1]; return lerp(a[1], b[1], (i - a[0]) / (b[0] - a[0] || 1)); });
  for (let q = 0; q < 2; q++) { const S = Y; Y = S.map((_, i) => { let a = 0; for (let k = -9; k <= 9; k++) a += S[(i + k + N) % N]; return a / 19; }); } main.forEach((s, i) => s.y = Y[i]); main.forEach((s, i) => { const a = main[(i + N - 1) % N], b = main[(i + 1) % N]; s.g = (b.y - a.y) / (STEP * 2); }); }
const wrap = s => ((s % LEN) + LEN) % LEN;
// 起点から s m の点。lat は進む向きの左がプラス
export function at(s, lat = 0, o = {}) { s = wrap(s) / STEP; const i = Math.floor(s) % N, t = s - Math.floor(s), a = main[i], b = main[(i + 1) % N], h = a.h + Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)) * t; o.h = h; o.x = lerp(a.x, b.x, t) + Math.cos(h) * lat; o.z = lerp(a.z, b.z, t) - Math.sin(h) * lat; o.y = lerp(a.y, b.y, t); o.i = i; return o; }
/* ---------- 出入口: 本線の下の丸い人工の島と、両がわに付く坂 ---------- */
// 坂は本線の (距離, 横ずれ) で決める。d は島の中心からの距離。240 で車線がふえ、168 で離れ、44 で島の高さ
export const HUBS = [['east', '東の海', -2], ['north', '北の岬', 0], ['west', '西の沖', 0], ['south', '潮風', 0]].map(([id, n], k) => { const [x, z] = [[430, -398], [-318, -1230], [-577, -716], [-60, 510]][k], i = nearest(x, z), s = main[i]; return { id, n, i, s: i * STEP, x: s.x, z: s.z, h: s.h, k }; });
const D0 = 236, D1 = 188, D2 = 172, D3 = 42; // 車線がふえ始める / ふえ終わる / 分かれる / 下り終わる
export const rampIn = d => d > D2 ? HW : lerp(HW, 10.7, ease((D2 - d) / 14)), rampOut = d => d > D1 ? lerp(HW, 14, ease((D0 - d) / (D0 - D1))) : lerp(14, 16.9, ease((D1 - d) / 40));
export const rampMid = d => d > D1 ? lerp(SLOW, 11.7, ease((D0 - d) / (D0 - D1))) : lerp(11.7, 13.9, ease((D1 - d) / 40));
export const rampY = (d, y) => d > D2 - 6 ? y : lerp(y, LOW, (t => t < .12 ? t * t / .24 / .88 : t > .88 ? 1 - (1 - t) ** 2 / .24 / .88 : (t - .06) / .88)(clamp((D2 - 6 - d) / (D2 - 6 - D3), 0, 1)));
const strips = []; // {pts:[{x,y,z,h,wl,wr,ql,qr,open}], closed, k}
const P = (x, y, z, h, wl, wr, ql = wl, qr = wr) => ({ x, y, z, h, wl, wr, ql, qr, open: 0 });
strips.push({ k: 'main', closed: true, pts: main.map(s => P(s.x, s.y, s.z, s.h, HW, HW)) });
export const ramps = [];
for (const H of HUBS) for (const side of [1, -1]) for (const e of [1, -1]) { // side: 本線の左か右 / e: 島の先 (入口か出口か)
  const pts = []; for (let d = 17; d <= D0; d += 3) { const q = at(H.s + e * d, 0), a = rampIn(d), b = rampOut(d), m = (a + b) / 2, w = (b - a) / 2, inner = d > D2 ? 5.2 : d > D2 - 12 ? lerp(a, 5.2, (d - D2 + 12) / 12) : a, L = side * m; pts.push({ ...P(q.x + Math.cos(q.h) * L, rampY(d, q.y), q.z - Math.sin(q.h) * L, q.h, w, w), d, in: a, out: b }); const p = pts[pts.length - 1], ex = m - inner; if (side > 0) { p.ql = w; p.qr = ex; } else { p.qr = w; p.ql = ex; } }
  if (e < 0) pts.reverse(); /* 点の向きは、いつも起点からの距離がふえる向き */ const r = { k: 'ramp', hub: H, side, e, pts, off: side * e < 0 }; ramps.push(r); strips.push(r); } // off: 本線から出ていく坂
/* ---------- 陸へ渡る道 ---------- */
// [島, 行き先, 通る点…]。はじめの点は島の中、終わりの点は行き先の道のふち
const LINKS = [['east', '潮時シティ', [[396, -384], [366, -344], [340, -270], [328, -214], [311, -190], [296, -189]]], ['east', '鳶ノ島', [[462, -370], [500, -330], [536, -284], [556, -262], [567, -258]]], ['east', '黒鉄島', [[462, -420], [505, -452], [542, -484], [567, -490]]], ['north', '砂潮ヶ原', [[-322, -1260], [-330, -1310], [-322, -1372], [-306, -1420], [-302, -1450]]], ['west', '凪野', NAGIN], ['west', '白嶺岳', [[-604, -696], [-622, -640], [-618, -560], [-602, -480], [-597, -400], [-597, -260], [-597, -110], [-597, -6]]], ['south', '潮時シティ', [[-74, 478], [-104, 436], [-134, 388], [-141, 340], [-141, 296]]]];
export const links = [];
function makeLinks() { // 地面の高さに合わせるので、地形がそろってから作る
  for (const [id, n, c] of LINKS) { const H = HUBS.find(h => h.id === id), a = Math.atan2(c[0][0] - H.x, c[0][1] - H.z), L = lane([[H.x + Math.sin(a) * 20, 0, H.z + Math.cos(a) * 20], ...c.map(q => [q[0], 0, q[1]])], false, 3), T = L.map(s => { let g = -99; for (const l of [-5, -2.5, 0, 2.5, 5]) g = Math.max(g, heightAt(s.x + Math.cos(s.h) * l, s.z - Math.sin(s.h) * l, 60)); return g; }), m = L.length, sea = L.map((s, i) => shoreDist(s.x, s.z) > 1 && T[i] < .9);
    const end = T[m - 1] + .05, Y = T.map((g, i) => i < 7 ? LOW : sea[i] ? Math.max(Math.min(LOW, end + (m - 1 - i) * .17), g + .5) : g + .16); for (const d of [1, -1]) for (let k = 1; k < m; k++) { const i = d > 0 ? k : m - 1 - k; Y[i] = Math.max(Y[i], Y[i - d] - .2); } let Z = Y; for (let q = 0; q < 3; q++) { const S = Z; Z = S.map((_, i) => { let a = 0, w = 0; for (let k = -4; k <= 4; k++) { const j = clamp(i + k, 0, m - 1); a += S[j]; w++; } return a / w; }); }
    Z = Z.map((y, i) => Math.max(i < 7 ? LOW : lerp(y, end, ease(1 - (m - 1 - i) / 14)), i > m - 15 ? T[i] + .05 : sea[i] ? 0 : T[i] + .12)); const pts = L.map((s, i) => { const p = P(s.x, Z[i], s.z, s.h, LANE2, LANE2); p.open = !sea[i] && Z[i] - T[i] < 1.1 ? 1 : 0; p.g = T[i]; return p; });
    const r = { k: 'link', hub: H, n, pts, len: L.len }; links.push(r); strips.push(r); } }
/* ---------- 島と休憩所 ---------- */
export const PA = { x0: -150, x1: 40, z0: 532, z1: 606 }; // 潮風PA (南の島の沖がわ)
const inPA = (x, z, m = 0) => x > PA.x0 - m && x < PA.x1 + m && z > PA.z0 - m && z < PA.z1 + m;
/* ---------- ます目の索引 ---------- */
const S = 16, GX = -700, GZ = -1500, NX = 86, NZ = 138, cell = Array(NX * NZ).fill(null), land = new Uint8Array(NX * NZ), key = (x, z) => { const i = Math.floor((x - GX) / S), j = Math.floor((z - GZ) / S); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
function index() { for (const r of strips) { const n = r.pts.length; for (let i = 0; i < n - (r.closed ? 0 : 1); i++) { const a = r.pts[i], b = r.pts[(i + 1) % n], w = Math.max(a.wl, a.wr, b.wl, b.wr, a.ql, a.qr) + 3, dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), g = { a, b, dx: dx / L, dz: dz / L, L, r, i }; for (let X = Math.floor((Math.min(a.x, b.x) - w - GX) / S); X <= Math.floor((Math.max(a.x, b.x) + w - GX) / S); X++) for (let Z = Math.floor((Math.min(a.z, b.z) - w - GZ) / S); Z <= Math.floor((Math.max(a.z, b.z) + w - GZ) / S); Z++) { const k = Z * NX + X; (cell[k] ||= []).push(g); } } }
  for (let k = 0; k < land.length; k++) { const x = GX + (k % NX + .5) * S, z = GZ + (Math.floor(k / NX) + .5) * S; land[k] = HUBS.some(H => Math.hypot(x - H.x, z - H.z) < RING.R + 20) || inPA(x, z, 20) || Math.abs(x - TUN.x) < TUN.wide + 12 && Math.abs(Math.abs(z) - (TUN.z0 + TUN.z1) / 2) < (TUN.z1 - TUN.z0) / 2 + 12 ? 1 : 0; } } // 人工の島のあるます目。道も島もない所では、何も調べない
/* ---------- 路面の高さ ---------- */
const UP = 5.5, DN = 1.6; // 足場にする範囲: 路面の少し下から、次の階に届かない高さまで
export function deckY(x, z, y) {
  const k = key(x, z); if (k < 0) return null; const L = cell[k]; let v = null;
  if (L) for (const g of L) { const a = g.a, b = g.b, px = x - a.x, pz = z - a.z, t = (px * g.dx + pz * g.dz) / g.L; if (t < -.09 || t > 1.09) continue; const l = px * g.dz - pz * g.dx, h = a.y + (b.y - a.y) * t; if (y < h - DN || y > h + UP || v !== null && h <= v) continue; if (l > lerp(a.wl, b.wl, t) + .5 || -l > lerp(a.wr, b.wr, t) + .5) continue; v = h; }
  return v; }
export const roadY = (x, z, y) => { const k = key(x, z); if (k < 0 || !cell[k] && !land[k]) return null; const v = deckY(x, z, y); return v === null ? pad(x, z, y) : v; };
function pad(x, z, y) { // 人工の島は、海から登れる地面
  if (y < LOW + UP) { let m = 99; for (const H of HUBS) { const d = Math.hypot(x - H.x, z - H.z); if (d < RING.r) return LOW + .22; m = Math.min(m, d - RING.R); } m = Math.min(m, Math.hypot(Math.max(PA.x0 - x, x - PA.x1, 0), Math.max(PA.z0 - z, z - PA.z1, 0))); if (m < 1.2) return z > 585 && z < 588 && x > -112 && x < -40 ? LOW + .18 : LOW; /* 店の前は一段高い */ if (m < 7) return LOW - (m - 1.2); /* ふちは消波ブロックの斜面 */ } const q = Math.abs(z); if (q > TUN.z0 && q < TUN.z1 && Math.abs(x - TUN.x) < TUN.wide && y < TUN.top + UP && y > TUN.top - 9 && (q < TUN.roof || Math.abs(x - TUN.x) > TUN.w)) return TUN.top; return null; }
/* ---------- 壁: 走れる所を全部合わせた形から、はみ出した分だけ押し返す ---------- */
const W = { d: 0, x: 0, z: 0 };
export function wall(p, r, y, out) {
  const k = key(p.x, p.z); if (k < 0 || !cell[k] && !land[k]) return false; const L = cell[k], x = p.x, z = p.z; let best = -1e9, nx = 0, nz = 0, open = 0;
  if (L) for (const g of L) { const a = g.a, b = g.b, px = x - a.x, pz = z - a.z, t = (px * g.dx + pz * g.dz) / g.L; if (t < -.09 || t > 1.09) continue; const h = a.y + (b.y - a.y) * t; if (y < h - 1.3 || y > h + .95) continue; const l = px * g.dz - pz * g.dx; let d = lerp(a.ql, b.ql, t) - l, s = -1; const e = l + lerp(a.qr, b.qr, t); if (e < d) { d = e; s = 1; } if (d < -3) continue;
    if (g.r.k === 'main') { const m = Math.abs(l) - MED; if (m < d) { d = m; s = l > 0 ? 1 : -1; } } if (d > best) { best = d; nx = g.dz * s; nz = -g.dx * s; open = a.open; } }
  if (best < r && y > LOW - 1.3 && y < LOW + .95) { for (const H of HUBS) { const dx = x - H.x, dz = z - H.z, q = Math.hypot(dx, dz); if (q > RING.R + 3) continue; const a = RING.R - q, b = q - RING.r, d = Math.min(a, b); if (d > best && b > -3) { best = d; open = 0; const s = a < b ? -1 : 1; nx = dx / q * s; nz = dz / q * s; } } if (inPA(x, z, 3)) { const e = [x - PA.x0, PA.x1 - x, z - PA.z0, PA.z1 - z], m = e.indexOf(Math.min(...e)); if (e[m] > best) { best = e[m]; open = 0; nx = m === 0 ? 1 : m === 1 ? -1 : 0; nz = m === 2 ? 1 : m === 3 ? -1 : 0; } } }
  if (best < -1.2 || best >= r || open) return false; p.x += nx * (r - best); p.z += nz * (r - best); out.nx = nx; out.nz = nz; return true; }
/* ---------- どこにいるか ---------- */
// 本線の上なら、起点からの距離と横ずれ
export function locate(x, z, y, o = {}) { const k = key(x, z), L = k < 0 ? null : cell[k]; if (!L) return null; for (const g of L) { if (g.r.k !== 'main') continue; const px = x - g.a.x, pz = z - g.a.z, t = (px * g.dx + pz * g.dz) / g.L; if (t < 0 || t > 1.02) continue; const l = px * g.dz - pz * g.dx, h = g.a.y + (g.b.y - g.a.y) * t; if (Math.abs(l) > 19 || y !== undefined && (y < h - 9 || y > h + 6)) continue; o.s = (g.i + t) * STEP; o.lat = l; o.y = h; return o; } return null; }
export const hubAt = (x, z, m = 0) => HUBS.find(H => Math.hypot(x - H.x, z - H.z) < RING.R + m);
export const inTun = (x, z, y) => y < (Math.abs(z) < TUN.z0 ? -5.4 : 2.2) && y > TUN.y - 2 && Math.abs(x - TUN.x) < TUN.w + 1 && Math.abs(z) < TUN.z1 + 30; // 海面より下でも水に沈まない所
export function placeHwy(x, z, y) { if (inPA(x, z, 2) && y < 12) return '潮風PA'; const on = roadY(x, z, y); if (on === null) return null; if (Math.abs(z) < TUN.z1 && Math.abs(x - TUN.x) < TUN.wide && z > -TUN.z1) return y < 1 && Math.abs(x - TUN.x) < TUN.w ? '潮風海底トンネル' : '風見の島'; const H = hubAt(x, z, 2); if (H && y < LOW + 3) return H.id === 'south' ? '潮風PA' : `${H.n} 出入口`; const r = links.find(r => r.pts.some(p => Math.abs(p.x - x) < 6 && Math.abs(p.z - z) < 6)); return r ? r.pts.find(p => Math.abs(p.x - x) < 6 && Math.abs(p.z - z) < 6).open && y < 6 && shoreDist(x, z) <= 0 ? null : `湾岸大環状線 ${r.n}連絡路` : '湾岸大環状線'; }
/* ---------- 道案内の線: 環状線の上にいるとき、または潮風PA へ行くとき ---------- */
const REST = [-60, 556], plen = L => { let a = 0; for (let i = 1; i < L.length; i++) a += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return a; };
export function wayRing(p, tx, tz, way) {
  const from = p.y < 24 && roadY(p.x, p.z, p.y) !== null && !(links.some(r => r.pts.some(q => q.open && Math.hypot(q.x - p.x, q.z - p.z) < 7))), rest = inPA(tx, tz, 9) || hubAt(tx, tz)?.id === 'south'; if (!from && !rest) return null; if (rest && (inPA(p.x, p.z, 4) || Math.hypot(p.x - HUBS[3].x, p.z - HUBS[3].z) < RING.R)) return [[p.x, p.z], [tx, tz]];
  const o = [[p.x, p.z]], far = (a, b, d) => wrap((b - a) * d), L = from ? locate(p.x, p.z, p.y) : null, end = r => r.pts[r.pts.length - 1], LW = links.map(r => { const e = end(r); return rest ? way(p.x, p.z, e.x, e.z) : way(e.x, e.z, tx, tz); }), LC = LW.map((w, i) => plen(w) + links[i].len), best = f => links.map((_, i) => [i, LC[i] + f(links[i].hub)]).sort((u, v) => u[1] - v[1])[0][0]; let A, a = 0, dir = 0, pre = [];
  if (L && p.y > LOW + 2.6 || L && Math.abs(L.lat) < HW && Math.abs(L.y - p.y) < 2) { dir = L.lat >= 0 ? 1 : -1; } else if (from) { A = HUBS.reduce((m, H) => Math.hypot(H.x - p.x, H.z - p.z) < Math.hypot(m.x - p.x, m.z - p.z) ? H : m, HUBS[0]); const k = links.map(r => r.pts.findIndex(q => Math.hypot(q.x - p.x, q.z - p.z) < 6)), j = k.findIndex(i => i > 8); if (j >= 0) { A = links[j].hub; if (!rest && j === best(H => H === A ? 0 : 600)) return [...o, ...links[j].pts.slice(k[j]).filter((_, i) => i % 3 === 0).map(q => [q.x, q.z]), ...LW[j].slice(1)]; pre = links[j].pts.slice(0, k[j]).reverse(); } }
  else { const j = best(H => Math.min(far(H.s, HUBS[3].s, 1), far(H.s, HUBS[3].s, -1))), r = links[j]; A = r.hub; o.push(...LW[j].slice(1)); pre = r.pts.slice().reverse(); }
  // 降りる島と、渡る道をえらぶ
  const S0 = A ? A.s : L.s, run = H => A === H ? [0, 1] : dir ? [far(S0, H.s, dir) < 190 ? far(S0, H.s, dir) + LEN : far(S0, H.s, dir), dir] : far(S0, H.s, 1) < far(S0, H.s, -1) ? [far(S0, H.s, 1), 1] : [far(S0, H.s, -1), -1]; let B = HUBS[3], out = null, oi = 0; if (!rest) { oi = best(H => run(H)[0]); out = links[oi]; B = out.hub; } const [D, d] = run(B);
  pre.forEach((q, i) => i % 3 || o.push([q.x, q.z])); const arc = (H, x, z) => { const q = o[o.length - 1], f = Math.atan2(q[1] - H.z, q[0] - H.x), g = Math.atan2(z - H.z, x - H.x), w = ((g - f) % (PI * 2) + PI * 2) % (PI * 2); for (let i = 1; i <= 6; i++) { const u = f + w * i / 7; o.push([H.x + Math.cos(u) * RING.mid, H.z + Math.sin(u) * RING.mid]); } };
  if (D > 0) { if (A) { const q = at(A.s + d * 30, d * rampMid(30)); arc(A, q.x, q.z); } for (let s = A ? 33 : 0; s < D - 30; s += 11) { const b = D - s, e = A ? Math.min(s, b) : b, q = at(S0 + d * s, d * (e < 236 ? rampMid(e) : 4.9)); o.push([q.x, q.z]); } }
  if (rest) { arc(B, B.x, B.z + 1); o.push([REST[0], 538], [tx, tz]); return o; } arc(B, out.pts[3].x, out.pts[3].z); out.pts.forEach((q, i) => i < 2 || i % 3 || o.push([q.x, q.z])); return [...o, ...LW[oi].slice(1)]; }
let done = false;
export function setup() { if (done) return; done = true; const h = roads.h; roads.h = null; makeLinks(); roads.h = h; index(); roads.h = roadY; roads.wall = wall; roads.tun = inTun; }
export { strips };
