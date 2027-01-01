// 隣町「凪野」: 街の北、山のトンネルの先にある田舎。地形、峠道、鉄道と電車
import * as T from '../vendor/three.module.min.js';
import { EDGE, clamp, lerp, rng, hook, heightAt, shoreDist, addSolid, pushOut, Builder, canvas, tex, FONT, line } from './world.js';
import { angDiff, pick, LOOKS, knock } from './actors.js';
import { gridPath } from './ui.js';
import { sfx, wind } from './audio.js';

export const R = { x0: -400, x1: 370, z0: -1130, z1: -305 }, TUN = { z0: -625, z1: -440, road: [-150, -138], rail: [-116, -108] }, RAIL = -112;
const C = 2.5, NW = (R.x1 - R.x0) / C + 1, NH = (R.z1 - R.z0) / C + 1, H = new Float32Array(NW * NH), NEAR = new Int16Array(NW * NH).fill(-1);
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, k = z - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };

/* ---------- 道 ---------- */
const LOOP = [[-150, 2, -770], [-90, 2, -782], [-20, 4, -770], [50, 9, -730], [130, 17, -706], [205, 26, -730], [238, 32, -785], [197, 37, -826], [130, 42, -800], [80, 47, -795], [48, 51, -830], [85, 55, -868], [150, 60, -880], [215, 60, -890], [245, 54, -935], [200, 46, -972], [140, 40, -945], [80, 34, -935], [35, 27, -968], [5, 19, -1016], [-60, 10, -1040], [-130, 5, -1010], [-185, 3, -950], [-205, 2.5, -870], [-190, 2, -805]];
const MAIN = [[-144, 0, -300], [-144, 0, -400], [-144, 0, -500], [-144, 0, -600], [-144, 0, -640], [-145, 1.6, -690], [-148, 2, -735], [-150, 2, -768]];
export const SAMPLES = []; // 二本の道を続けて並べた点。loop が先
function road(pts, closed) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed, 'centripetal'), n = Math.round(c.getLength() / 3), a = c.getSpacedPoints(n), r = []; if (closed) a.pop();
  r.closed = closed; r.base = SAMPLES.length; const N = a.length, at = i => a[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  a.forEach((p, i) => { const q = at(i + 1), o = at(i - 1), h = Math.atan2(q.x - o.x, q.z - o.z), u = at(i + 3), v = at(i - 3), k = Math.abs(angDiff(Math.atan2(u.x - p.x, u.z - p.z), Math.atan2(p.x - v.x, p.z - v.z))) / 9, s = { x: p.x, y: p.y, z: p.z, h, k, i, road: r, g: (q.y - o.y) / (Math.hypot(q.x - o.x, q.z - o.z) || 1), rail: [0, 0], tun: p.z < TUN.z1 + 1 && p.z > TUN.z0 - 1 && !closed }; r.push(s); SAMPLES.push(s); }); r.len = N * 3; return r;
}
export const loop = road(LOOP, true), main = road(MAIN, false);
export const START = loop.reduce((b, s) => Math.hypot(s.x + 66, s.z + 780) < Math.hypot(b.x + 66, b.z + 780) ? s : b).i, CROSS = loop.reduce((b, s) => s.z > -830 && Math.abs(s.x - RAIL) < Math.abs(b.x - RAIL) ? s : b);
const next = (r, i) => r.closed ? (i % r.length + r.length) % r.length : clamp(i, 0, r.length - 1);
export const railY = z => 2 * ss(-640, -690, z) ;
export const STOPS = [{ name: '潮時駅', z: -352 }, { name: '凪野駅', z: -705 }, { name: '岬口駅', z: -948 }];
const PLAT = { x0: -108.9, x1: -104.6, len: 20, h: .92 };

/* ---------- 川 ---------- */
export const riverZ = x => -648 + 7 * Math.sin(x * .035), WATER = 3.2, waterY = x => WATER - 5 * ss(215, 300, x);
export const riverD = (x, z) => Math.min(Math.hypot(x - 4, z - riverZ(4)) - 8, x < 4 ? 99 : Math.abs(z - riverZ(x)) * .97);
/* ---------- 地形 ---------- */
function natural(x, z) {
  const bx = Math.max(Math.abs(x + 145) - 95, 0), bz = Math.max(Math.abs(z + 400) - 110, 0), d1 = Math.min(Math.max(Math.abs(x + 145) - 95, Math.abs(z + 400) - 110), 0) * -1 - Math.hypot(bx, bz), d2 = (1 - Math.hypot((x + 10) / 330, (z + 780) / 300)) * 270, n = noise(x * .022, z * .022), d = Math.max(d1, d2) + (n - .5) * 26 * ss(-330, -400, z);
  let h = d < 0 ? Math.max(-7, d * .16) : Math.min(2, d * .14) * ss(-312, -350, z); const in_ = ss(0, 55, d), G = (cx, cz, s, a, sx = s) => a * Math.exp(-((x - cx) ** 2 / (2 * sx * sx) + (z - cz) ** 2 / (2 * s * s)));
  return h + in_ * (G(-60, -530, 43, 70, 150) * (.72 + .5 * n) + G(150, -850, 78, 66, 100) * (.9 + .2 * n) + G(-292, -890, 55, 46) + G(-40, -920, 26, 9) + (noise(x * .05, z * .05) - .5) * 1.6 * ss(4, 20, h + 40 * ss(60, 160, Math.hypot(x + 150, z + 740)))); }
{
  const dn = new Float32Array(NW * NH).fill(99), wy = new Float32Array(NW * NH), ww = new Float32Array(NW * NH), hy = new Float32Array(NW * NH), B = 42;
  for (const s of SAMPLES) { if (s.tun) continue; const gi = s.road.base + s.i, sn = Math.sin(s.h), cs = Math.cos(s.h); for (let j = Math.max(0, Math.ceil((s.z - B - R.z0) / C)); j <= Math.min(NH - 1, (s.z + B - R.z0) / C); j++) for (let i = Math.max(0, Math.ceil((s.x - B - R.x0) / C)); i <= Math.min(NW - 1, (s.x + B - R.x0) / C); i++) {
    const dx = R.x0 + i * C - s.x, dz = R.z0 + j * C - s.z, d = Math.hypot(dx, dz), k = j * NW + i; if (d > B) continue; const a = clamp(dx * sn + dz * cs, -2, 2), y = s.y + s.g * a, w = 1 / (d * d * d + 1); wy[k] += y * w; ww[k] += w; if (d < dn[k]) { dn[k] = d; hy[k] = y; NEAR[k] = gi; } } }
  for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) { const x = R.x0 + i * C, z = R.z0 + j * C, k = j * NW + i; let h = natural(x, z); const f = Math.max(ss(-262, -235, x) * ss(-40, -62, x) * ss(-640, -662, z) * ss(-850, -825, z), ss(-132, -122, x) * ss(-74, -90, x) * ss(-985, -970, z) * ss(-900, -925, z)); h = lerp(h, 2, f); // 里は平ら
    const inT = z < TUN.z1 && z > TUN.z0; if (!inT) { if (ww[k]) { const d = dn[k]; h = lerp(h, lerp(hy[k], wy[k] / ww[k], ss(6, 13, d)), 1 - ss(8, B, d)); } const rd = Math.abs(x - RAIL); if (z > -985 && rd < 24) h = lerp(railY(z), h, ss(6, 24, rd)); if (z > -430 && x > -112 && x < -60) h = lerp(h, 0, ss(-60, -76, x) * ss(-425, -400, z)); }
    else h = Math.max(h, 13.5 - Math.max(0, Math.abs(x + 130) - 42) * .7); if (x > -20 && x < 306) { const d = riverD(x, z); if (d < 12) { const w = waterY(x); h = Math.min(h, lerp(w - .95, Math.max(h, w + .3), ss(3.2, 10, d))); } } H[k] = h; }
}
const grid = (x, z) => { const u = clamp((x - R.x0) / C, 0, NW - 1.001), v = clamp((z - R.z0) / C, 0, NH - 1.001), i = u | 0, j = v | 0, f = u - i, k = v - j, o = j * NW + i; return (H[o] * (1 - f) + H[o + 1] * f) * (1 - k) + (H[o + NW] * (1 - f) + H[o + NW + 1] * f) * k; };
const inBore = (x, z) => z < TUN.z1 + .1 && z > TUN.z0 - .1 && (x > TUN.road[0] - .2 && x < TUN.road[1] + .2 || x > TUN.rail[0] - .2 && x < TUN.rail[1] + .2);
export const inTunnel = p => p.y < 9 && inBore(p.x, p.z);
export const inRegion = (x, z) => z < -EDGE && z > R.z0 && x > R.x0 && x < R.x1;
hook.h = (x, z, y) => {
  if (z < R.z0 || x < R.x0 || x > R.x1) return null; if (y < 9 && inBore(x, z)) return 0;
  if (x > PLAT.x0 && x < PLAT.x1 && y < 8) for (const s of STOPS) { const d = Math.abs(z - s.z) - PLAT.len; if (d < 7) return railY(s.z) + PLAT.h * (d < 0 ? 1 : 1 - d / 7); }
  const h = grid(x, z); return h <= -Math.min(shoreDist(x, z) / 60, 1) * 7 + .02 ? null : h; };
// 近くの道。lat は進行方向の左が正
export function roadAt(x, z, max = 40) {
  if (!inRegion(x, z)) return null; let k = NEAR[Math.round((z - R.z0) / C) * NW + Math.round((x - R.x0) / C)]; if (inBore(x, z) && x < -130) k = main.base + clamp(Math.round((-300 - z) / 3), 0, main.length - 1); if (k < 0) return null; let s = SAMPLES[k], bd = 1e9;
  for (let q = -3; q <= 3; q++) { const o = s.road[next(s.road, SAMPLES[k].i + q)], d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; s = o; } } const dx = x - s.x, dz = z - s.z; return bd > max ? null : { s, d: bd, lat: dx * Math.cos(s.h) - dz * Math.sin(s.h) }; }
for (const s of loop) for (const e of [0, 1]) { const m = e ? -1 : 1; s.drop = s.drop || []; const X = s.x + Math.cos(s.h) * 13 * m, Z = s.z - Math.sin(s.h) * 13 * m; s.drop[e] = s.y - grid(X, Z) > 1.8 && s.y > 5; }
for (const s of loop) for (const e of [0, 1]) { let v = 0; for (let q = -3; q <= 3; q++) v |= loop[next(loop, s.i + q)].drop[e]; s.rail[e] = v ? 1 : 0; }
for (const s of loop) if (Math.hypot(s.x + 60, s.z + 1040) < 11) s.rail[1] = 0; // 北の砂漠へ渡る橋の口
// 車: ガードレールと草むら
hook.car = (c, dt, g) => { const r = roadAt(c.x, c.z, 14); if (!r) { if (!inTunnel(c) && Math.hypot(c.vx, c.vz) > 11 && grid(c.x, c.z) > .3) { const k = Math.exp(-.7 * dt); c.vx *= k; c.vz *= k; } return; }
  const s = r.s, lim = 5 - c.type.W * .5, a = Math.abs(r.lat); if (a > lim && a < 9 && s.rail[r.lat > 0 ? 0 : 1] && Math.abs(c.y - s.y) < 2.5) { const m = Math.sign(r.lat), nx = -Math.cos(s.h) * m, nz = Math.sin(s.h) * m, o = a - lim; c.x += nx * o; c.z += nz * o; const vn = c.vx * nx + c.vz * nz; if (vn < 0) { c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25; const al = c.vx * Math.sin(s.h) + c.vz * Math.cos(s.h); c.h += angDiff(al >= 0 ? s.h : s.h + Math.PI, c.h) * Math.min(1, -vn * .035); if (-vn > 3.5) g.crash?.(c, -vn * .8); } }
  else if (a > 5.5 && a < 14 && Math.hypot(c.vx, c.vz) > 12 && !s.tun) { const k = Math.exp(-.5 * dt); c.vx *= k; c.vz *= k; } };
// 道なりに走る AI。c.road / c.ri / c.dir / c.lane
export function follow(c, dt, want, o = {}) {
  const r = c.road, d = c.dir || 1, D = i => { const s = r[next(r, i)]; return Math.hypot(s.x - c.x, s.z - c.z); }; let i = c.ri; for (let k = 0; k < 8 && D(i + d) < D(i); k++) i = next(r, i + d); c.ri = i;
  const v = Math.abs(c.vf || 0), a = r[next(r, i + d * Math.round((6 + v * .5) / 3))], L = (c.lane ?? 1.9) * d, tx = a.x + Math.cos(a.h) * L, tz = a.z - Math.sin(a.h) * L; let lim = want; for (let k = 0; k < 3 + v * .55; k++) { const s = r[next(r, i + d * k)]; lim = Math.min(lim, Math.sqrt((o.grip || 9) / Math.max(s.k, s.sk || 0, 1e-3)) + k * .45); }
  const u = c.ctl, e = angDiff(Math.atan2(tx - c.x, tz - c.z), c.h); u.hand = 0; if (c.rev > 0) { c.rev -= dt; u.throttle = -1; u.steer = clamp(e * 2, -1, 1); return; } u.steer = clamp(-e * 2.4, -1, 1); u.throttle = v < lim ? 1 : v > lim + 1.5 ? -.8 : 0;
  c.stuck = v < 1 && u.throttle > 0 && want > 2 && !c.stall ? (c.stuck || 0) + dt : 0; if (c.stuck > 1.6) { c.stuck = 0; c.rev = 1; } }
// 道案内: 街の格子 → 本道 → 周回路 → 目的地
export function route(px, pz, tx, tz) {
  const A = pz < -EDGE, B = tz < -EDGE; if (!A && !B) return gridPath(px, pz, tx, tz); const gate = [line(2), -300], mid = [...main].map(s => [s.x, s.z]), part = (x, z) => { let b = main[0], bd = 1e9; for (const s of SAMPLES) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; }, arc = (i, j) => { const n = loop.length, f = ((j - i) % n + n) % n, d = f <= n / 2 ? 1 : -1, r = []; for (let k = i, q = 0; q <= n; q++, k = next(loop, k + d)) { r.push([loop[k].x, loop[k].z]); if (k === j) break; } return r; };
  if (A && B) { const a = part(px, pz), b = part(tx, tz), r = [[px, pz]]; if (a.road === loop && b.road === loop) r.push(...arc(a.i, b.i)); else if (a.road === main && b.road === main) r.push(...(a.i < b.i ? mid.slice(a.i, b.i + 1) : mid.slice(b.i, a.i + 1).reverse())); else if (a.road === main) r.push(...mid.slice(a.i), ...arc(0, b.i)); else r.push(...arc(a.i, 0), ...mid.slice(b.i).reverse()); r.push([tx, tz]); return r; }
  if (B) return [...gridPath(px, pz, ...gate), ...route(line(2), -EDGE - 1, tx, tz).slice(1)]; return [...route(px, pz, line(2), -EDGE - 1), ...gridPath(...gate, tx, tz)]; }
export function placeName(x, z, y) {
  if (y < 9 && inBore(x, z)) return '潮凪トンネル'; for (const s of STOPS) if (Math.abs(x + 104) < 14 && Math.abs(z - s.z) < 30) return s.name; if (z > -440) return '潮凪の岬'; if (x > -20 && riverD(x, z) < 13) return '凪川'; const h = grid(x, z); return h < -.5 ? '凪野の浜' : h > 7 ? '凪野峠' : '凪野の里'; }
