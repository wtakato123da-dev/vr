// 砂潮ヶ原: 凪野の北の沖に広がる砂漠。昔は海だった。地形と道、橋、道案内
import * as T from '../vendor/three.module.min.js';
import { clamp, lerp, hook, near, SAND } from './world.js';
import './inaka.js';
import './camp.js';
export const C = 5, NX = (SAND.x1 - SAND.x0) / C + 1, NZ = (SAND.z1 - SAND.z0) / C + 1;
const H = new Float32Array(NX * NZ), NEAR = new Int16Array(NX * NZ).fill(-1), DIST = new Float32Array(NX * NZ).fill(99);
export const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, k = z - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
/* ---------- 場所 ---------- */
export const TOWN = { x: -90, z: -1640, y: 4 }, LAKE = { x: -138, z: -1592, r: 25 }, SALT = { x: -560, z: -2360, a: 205, b: 120 }, KEEP = { x0: 128, x1: 332, z0: -2476, z1: -2300, gx: 230, y: 18 }, SHRINE = { x: -150, z: -2092, y: 7 }, MINE = { x: -704, z: -2052, y: 11 }, PIT = { x: 28, z: -1652 };
export const DOOR = { x: SHRINE.x, z: SHRINE.z + 23.5 }, SHAFT = { x: -709, z: -2052 }, DESK = { x: 18, z: -1634, h: 0 }, GUNAT = { x: 230, z: -2396 };
// 紛争で取り合う三つの場所
export const POSTS = [{ id: 'hinata', name: 'ヒナタ村', x: 286, z: -1950, y: 9, r: 44 }, { id: 'radio', name: '風読み通信所', x: 44, z: -2176, y: 15, r: 30 }, { id: 'well', name: '七つ井戸の宿', x: -300, z: -2170, y: 6, r: 38 }];
const FLAT = [[TOWN.x, TOWN.z, 84, TOWN.y, 60], [PIT.x + 12, PIT.z, 40, 4, 34], [SHRINE.x, SHRINE.z, 42, SHRINE.y, 34], [MINE.x + 18, MINE.z, 24, MINE.y, 26], ...POSTS.map(p => [p.x, p.z, p.r, p.y, 30])];
/* ---------- 道 ---------- */
export const DS = []; // 三本の道を続けて並べた点
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
// 点の列から道を作る。k は曲がりのきつさ、g は坂
export function lane(pts, closed, step = 3) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])), closed, 'centripetal'); c.arcLengthDivisions = pts.length * 40; const len = c.getLength(), n = Math.round(len / step), a = c.getSpacedPoints(n), r = []; if (closed) a.pop();
  r.closed = closed; const N = a.length, at = i => a[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  a.forEach((p, i) => { const q = at(i + 1), o = at(i - 1), u = at(i + 3), v = at(i - 3), t = wrapA(Math.atan2(u.x - p.x, u.z - p.z) - Math.atan2(p.x - v.x, p.z - v.z)), flat = !closed && (i < 3 || i > N - 4); r.push({ x: p.x, y: p.y, z: p.z, h: Math.atan2(q.x - o.x, q.z - o.z), k: flat ? 0 : Math.abs(t) / (step * 3), t: flat ? 0 : t, i, road: r, g: (q.y - o.y) / (Math.hypot(q.x - o.x, q.z - o.z) || 1), rail: [0, 0], tun: false }); });
  r.step = len / n; r.len = len; return r; }
const own = (pts, closed, B) => { const r = lane(pts, closed); r.base = DS.length; for (const s of r) { s.B = typeof B === 'function' ? B(s) : B; DS.push(s); } return r; };
export const ring = own([[-60, 3, -1400], [40, 4, -1432], [150, 7, -1486], [258, 11, -1570], [326, 11, -1694], [306, 9, -1826], [250, 8, -1930], [268, 12, -2070], [232, 17, -2196], [120, 13, -2262], [-20, 9, -2236], [-150, 6, -2166], [-284, 5, -2226], [-420, 4, -2262], [-560, 6, -2196], [-650, 10, -2066], [-690, 16, -1930], [-640, 20, -1806], [-540, 16, -1736], [-566, 12, -1622], [-480, 8, -1522], [-340, 5, -1472], [-200, 4, -1420]], true, s => s.x < -430 && s.z > -2010 && s.z < -1500 ? 17 : 34);
export const spur = own([[-60, 3, -1346], [-60, 3, -1400], [-50, 4, -1480], [-34, 4, -1560], [-30, 4, -1640], [-42, 5, -1740], [-74, 8, -1840], [-104, 8, -1930], [-126, 7, -2020], [-108, 6, -2090], [-118, 6, -2140], [-150, 6, -2166]], false, 30);
export const gateRoad = own([[232, 17, -2196], [230, 18, -2240], [230, 18, -2312]], false, 22);
const ROADS = [ring, spur, gateRoad];
// 道のない所を走る競技の線。s1 は砂丘をならして、うねりと跳躍のある走路にする
export const STAGES = {
  s1: lane([[42, 4, -1652], [66, 4, -1652], [96, 9, -1646], [130, 19, -1622], [166, 11, -1596], [204, 21, -1598], [236, 13, -1628], [226, 23, -1668], [190, 13, -1690], [152, 21, -1684], [122, 12, -1710], [134, 20, -1746], [172, 11, -1756], [210, 22, -1744], [246, 12, -1764], [256, 19, -1802], [226, 11, -1832], [188, 20, -1822], [150, 10, -1806], [112, 19, -1822], [92, 10, -1858], [118, 19, -1892], [156, 11, -1886], [190, 19, -1868], [224, 11, -1888], [246, 8, -1926]], false),
  s3: lane([[-300, 5, -2227], [-350, 5, -2238], [-410, 4, -2290], [-470, 3, -2350], [-540, 2.5, -2424], [-620, 2.5, -2436], [-700, 2.6, -2390], [-706, 3, -2320], [-640, 3, -2290], [-570, 3, -2310], [-500, 3, -2300], [-480, 4, -2256], [-520, 5, -2214], [-590, 7, -2176], [-640, 9.4, -2090], [-672, 11, -2042]], false),
  oasis: lane([[20, 4, -1652], [-12, 4, -1651], [-60, 4, -1650], [-104, 4, -1650], [-117, 4, -1636], [-113, 4, -1622], [-97, 4, -1606], [-95, 4, -1570], [-93, 4, -1546], [-74, 4, -1531], [-40, 4, -1528], [2, 4, -1538], [26, 4, -1560], [44, 4, -1590], [57, 4, -1614], [54, 4, -1640], [40, 4, -1651]], true) };
export const stageAt = (x, z, m) => Object.values(STAGES).some(r => r.some(s => Math.abs(s.x - x) < m && Math.abs(s.z - z) < m && Math.hypot(s.x - x, s.z - z) < m));
/* ---------- 橋 ---------- */
export const BR = { x: -60, w: 6.6, z0: -1352, z1: -1047 }, deckY = z => { const t = clamp((BR.z1 - z) / (BR.z1 - BR.z0), 0, 1); return lerp(10, 3, t * t * (3 - 2 * t)) + 4 * Math.sin(Math.PI * t) ** 2; };
const inland = hook.h, onBridge = (x, z) => Math.abs(x - BR.x) < BR.w && z > BR.z0 && z < BR.z1;
export const bridgeY = (x, z) => z > BR.z1 - 18 ? lerp(inland(x, z, 60) ?? 10, deckY(z), ss(BR.z1, BR.z1 - 18, z)) : deckY(z);
/* ---------- 地形 ---------- */
const G = (x, z, a, b, s, h) => h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * s * s));
// 風が作る砂丘。風上はなだらかで、風下は切り立つ
const wave = (x, z, L, a) => { const f0 = (x * .82 + z * .57) / L + noise(x * .006 + 9, z * .006) * 2.6, f = f0 - Math.floor(f0), n = noise(x * .011 + 40, z * .011 + 7); return a * (.35 + n * .95) * (f < .7 ? ss(0, .7, f) : 1 - ss(.7, 1, f)); };
export const inCanyon = (x, z) => ss(-370, -450, x) * ss(-1440, -1500, z) * ss(-2000, -1940, z);
function natural(x, z) {
  const b = Math.min(x - SAND.x0, SAND.x1 - x, z - SAND.z0, SAND.z1 - z), cn = inCanyon(x, z), sl = 1 - ss(.72, 1.12, Math.hypot((x - SALT.x) / SALT.a, (z - SALT.z) / SALT.b)), big = ss(30, 110, x) * ss(-2020, -1900, z);
  let h = 3 + wave(x, z, 58, 3.4) * (1 - cn) * (1 - big) + wave(x, z, 104, 21) * big + noise(x * .05, z * .05) * .5;
  if (cn > 0) { const m = noise(x * .0135 + 3.3, z * .0135 + 1.7) + (noise(x * .06, z * .06) - .5) * .09; h += cn * (ss(.44, .5, m) * 24 + ss(.6, .655, m) * 13 + (noise(x * .09, z * .09) - .5) * 2.5 * ss(.5, .56, m)); }
  h += G(x, z, -776, -2060, 44, 58) + G(x, z, -790, -1960, 34, 34) + G(x, z, 44, -2176, 46, 13); h += (26 + 30 * noise(x * .017, z * .017 + 5)) * ss(-2470, -2530, z) * (.5 + noise(x * .04 + 8, z * .04));
  h = lerp(h, 2.4, sl); return h * ss(0, 52, b); }
{
  const wy = new Float32Array(NX * NZ), ww = new Float32Array(NX * NZ), hy = new Float32Array(NX * NZ);
  DS.forEach((s, gi) => { const B = s.B, sn = Math.sin(s.h), cs = Math.cos(s.h); for (let j = Math.max(0, Math.ceil((s.z - B - SAND.z0) / C)); j <= Math.min(NZ - 1, (s.z + B - SAND.z0) / C); j++) for (let i = Math.max(0, Math.ceil((s.x - B - SAND.x0) / C)); i <= Math.min(NX - 1, (s.x + B - SAND.x0) / C); i++) { const dx = SAND.x0 + i * C - s.x, dz = SAND.z0 + j * C - s.z, d = Math.hypot(dx, dz), k = j * NX + i; if (d > B) continue; const y = s.y + s.g * clamp(dx * sn + dz * cs, -2, 2), w = 1 / (d * d * d + 1); wy[k] += y * w; ww[k] += w; if (d < DIST[k]) { DIST[k] = d; hy[k] = y; NEAR[k] = gi; } } });
  const sd = new Float32Array(NX * NZ).fill(99), sy = new Float32Array(NX * NZ); for (const s of STAGES.s1) for (let j = Math.ceil((s.z - 24 - SAND.z0) / C); j <= (s.z + 24 - SAND.z0) / C; j++) for (let i = Math.ceil((s.x - 24 - SAND.x0) / C); i <= (s.x + 24 - SAND.x0) / C; i++) { const dx = SAND.x0 + i * C - s.x, dz = SAND.z0 + j * C - s.z, d = Math.hypot(dx, dz), k = j * NX + i; if (d < sd[k]) { sd[k] = d; sy[k] = s.y + s.g * clamp(dx * Math.sin(s.h) + dz * Math.cos(s.h), -2, 2); } }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = SAND.x0 + i * C, z = SAND.z0 + j * C, k = j * NX + i; let h = natural(x, z); for (const [a, b, r, y, w] of FLAT) { const d = Math.hypot(x - a, z - b); if (d < r + w) h = lerp(y, h, ss(r, r + w, d)); } { const d = Math.max(KEEP.x0 - x, x - KEEP.x1, KEEP.z0 - z, z - KEEP.z1); if (d < 40) h = lerp(KEEP.y, h, ss(4, 40, d)); }
    if (sd[k] < 24) h = lerp(h, sy[k], 1 - ss(8, 24, sd[k]));
    if (ww[k]) h = lerp(h, lerp(hy[k], wy[k] / ww[k], ss(6, 12, DIST[k])), 1 - ss(8, DS[NEAR[k]].B, DIST[k])); { const d = Math.hypot(x - LAKE.x, z - LAKE.z); if (d < LAKE.r + 8) h -= .75 * (1 - ss(LAKE.r - 6, LAKE.r + 2, d)); } H[k] = h; }
}
export const grid = (x, z) => { const u = clamp((x - SAND.x0) / C, 0, NX - 1.001), v = clamp((z - SAND.z0) / C, 0, NZ - 1.001), i = u | 0, j = v | 0, f = u - i, k = v - j, o = j * NX + i; return (H[o] * (1 - f) + H[o + 1] * f) * (1 - k) + (H[o + NX] * (1 - f) + H[o + NX + 1] * f) * k; };
export const H0 = H;
export const inSand = (x, z, m = 0) => x > SAND.x0 - m && x < SAND.x1 + m && z > SAND.z0 - m && z < SAND.z1 + m;
hook.h = (x, z, y) => { if (z < BR.z1 && onBridge(x, z)) { const h = bridgeY(x, z); if (y > h - 1.7) return h; } if (z < SAND.z1) { if (!inSand(x, z)) return null; const h = grid(x, z); if (y > h + 1.2) { let r = -99; for (const s of near(x, z)) if (s.roof && s.y1 > r && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y1 - 1.6) r = s.y1; if (r > h) return r; } return h; } return inland(x, z, y); };
// 近くの道
export function trackAt(x, z, max = 14) {
  if (!inSand(x, z)) return null; const k = NEAR[Math.round((z - SAND.z0) / C) * NX + Math.round((x - SAND.x0) / C)]; if (k < 0) return null; const s = DS[k], r = s.road, n = r.length; let b = s, bd = 1e9;
  for (let q = -3; q <= 3; q++) { const o = r[r.closed ? (s.i + q + n) % n : clamp(s.i + q, 0, n - 1)], d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; b = o; } }
  if (bd > max) return null; const dx = x - b.x, dz = z - b.z; return { s: b, d: bd, lat: dx * Math.cos(b.h) - dz * Math.sin(b.h) }; }
// 砂の上は、道の上より滑る
export const grip = (x, z) => { if (!inSand(x, z)) return 1; if (trackAt(x, z, 5.5) || Math.hypot(x - TOWN.x, z - TOWN.z) < 80) return .94; return Math.hypot((x - SALT.x) / SALT.a, (z - SALT.z) / SALT.b) < .8 ? .86 : .66; };
/* ---------- 場所の名前 ---------- */
export function duneName(x, z) {
  if (Math.abs(x - BR.x) < 12 && z > BR.z0 && z < BR.z1 - 20) return '砂渡り大橋'; if (!inSand(x, z, 30)) return null; if (Math.hypot(x - PIT.x - 12, z - PIT.z) < 44) return '砂潮ラリー会場'; if (Math.hypot(x - TOWN.x, z - TOWN.z) < 92) return 'オアシスの町 月ノ井'; for (const p of POSTS) if (Math.hypot(x - p.x, z - p.z) < p.r + 8) return p.name;
  if (x > KEEP.x0 - 12 && x < KEEP.x1 + 12 && z > KEEP.z0 - 12 && z < KEEP.z1 + 24) return '鉄砂砦'; if (Math.hypot(x - SHRINE.x, z - SHRINE.z) < 56) return '潮の神殿'; if (Math.hypot(x - MINE.x, z - MINE.z) < 60) return '鈴鳴り鉱山'; if (inCanyon(x, z) > .5) return '朱岩の峡谷'; if (Math.hypot((x - SALT.x) / SALT.a, (z - SALT.z) / SALT.b) < 1) return '鏡の塩原'; if (z < -2480) return '果ての岩山'; return x > 60 && z > -1960 ? '大砂丘' : '砂潮ヶ原'; }
/* ---------- 道案内 ---------- */
const best = (x, z) => { let b = DS[0], bd = 1e9; for (const s of DS) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; }, idx = (r, x, z) => r.reduce((b, s) => Math.hypot(s.x - x, s.z - z) < Math.hypot(b.x - x, b.z - z) ? s : b).i;
const J = [[ring, idx(ring, -60, -1400), spur, idx(spur, -60, -1400)], [ring, idx(ring, -150, -2166), spur, spur.length - 1], [ring, idx(ring, 232, -2196), gateRoad, 0]];
const seg = (r, i, j) => { const o = [], n = r.length; let d = Math.sign(j - i) || 1, m = Math.abs(j - i); if (r.closed && m > n / 2) { d = -d; m = n - m; } for (let q = 0, k = i; q <= m; q++, k = r.closed ? (k + d + n) % n : k + d) o.push([r[k].x, r[k].z]); return o; };
export function sandPath(px, pz, tx, tz) {
  const a = best(px, pz), b = best(tx, tz), jo = r => J.flatMap((j, q) => j[0] === r ? [[q, j[1]]] : j[2] === r ? [[q, j[3]]] : []); if (Math.hypot(px - tx, pz - tz) < 60) return [[px, pz], [tx, tz]]; let W = null; const add = p => { if (!W || p.length < W.length) W = p; };
  if (a.road === b.road) add(seg(a.road, a.i, b.i)); for (const [q, i] of jo(a.road)) { const o = J[q][0] === a.road ? [J[q][2], J[q][3]] : [J[q][0], J[q][1]], h = seg(a.road, a.i, i); if (o[0] === b.road) add([...h, ...seg(o[0], o[1], b.i)]); for (const [q2, i2] of jo(o[0])) { if (q2 === q) continue; const o2 = J[q2][0] === o[0] ? [J[q2][2], J[q2][3]] : [J[q2][0], J[q2][1]]; if (o2[0] === b.road) add([...h, ...seg(o[0], o[1], i2), ...seg(o2[0], o2[1], b.i)]); } }
  return [[px, pz], ...(W || []), [tx, tz]]; }
export function wayNorth(px, pz, tx, tz, way) { const N = z => z < -1085, A = N(pz), B = N(tz), S = [-60, -1040], E = [-60, -1346]; if (!A && !B) return way(px, pz, tx, tz); if (A && B) return pz > -1330 || tz > -1330 ? [[px, pz], [tx, tz]] : sandPath(px, pz, tx, tz); return B ? [...way(px, pz, ...S), E, ...(tz > -1346 ? [] : sandPath(...E, tx, tz).slice(1)), [tx, tz]] : [[px, pz], ...(pz > -1346 ? [] : sandPath(px, pz, ...E)), E, ...way(...S, tx, tz)]; }
