// 街の生成: 地形の高さ、道路、建物、小物、当たり判定、海と空
import { sift } from './sieve.js';
import * as T from '../vendor/three.module.min.js';

export const N = 8, P = 72, HALF = N * P / 2, EDGE = HALF + 18;
export const line = i => (i - N / 2) * P;
export const CANAL = { x0: 16, x1: 56, bed: -4 };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ---------- 高さ ---------- */
// 橋や桟橋。下をくぐれるので、今いる高さによって足場になるかが決まる
export const decks = [];
for (let j = 0; j <= N; j++) decks.push({ x0: CANAL.x0, x1: CANAL.x1, z0: line(j) - 10, z1: line(j) + 10, y: 0 });
export const PIER = { x: -200, z: 396 };
decks.push({ x0: PIER.x - 6, x1: PIER.x + 6, z0: EDGE - 1, z1: 384, y: 0 });
decks.push({ x0: 298.4, x1: 314, z0: -124, z1: -93, y: 0 }); // 射撃場の床
decks.push({ x0: PIER.x - 16, x1: PIER.x + 16, z0: 380, z1: 412, y: 0 });
// ジャンプ台: dir は登る向き
export const ramps = [
  { x: 9, z: line(6) + 36, dir: Math.PI / 2, len: 13, w: 8, h: 3.4 },
  { x: 63, z: line(2) + 36, dir: -Math.PI / 2, len: 13, w: 8, h: 3.4 },
  { x: -301, z: -80, dir: 0, len: 13, w: 6, h: 2.8 },
  { x: 301, z: 120, dir: Math.PI, len: 13, w: 6, h: 2.8 },
  { x: -90, z: 301, dir: Math.PI / 2, len: 13, w: 6, h: 2.8 },
  { x: 150, z: -301, dir: -Math.PI / 2, len: 13, w: 6, h: 2.8 },
];
export const roads = { h: null, tun: () => false }; // 高速道路 (expressway.js)
export const INDOOR = 2000; // これより東は店の中
export const ISL = { x0: 560, x1: 1200, z0: -290, z1: 290 }; // 東の沖の島 (island.js)
export const CAMP = { x0: 560, x1: 1200, z0: -1060, z1: -470 }; // その北の黒鉄島 (camp.js)
export const SNOW = { x0: -1780, x1: -580, z0: -460, z1: 460 }; // 西の沖の雪山 (alps.js)
export const SAND = { x0: -820, x1: 420, z0: -2560, z1: -1330 }; // 北の沖の砂漠 (dune.js)
const boxDist = (x, z, r) => Math.hypot(Math.max(r.x0 - x, x - r.x1, 0), Math.max(r.z0 - z, z - r.z1, 0));
export const shoreDist = (x, z) => { if (x > INDOOR) return 0; if (z < -1130) return Math.min(boxDist(x, z, SAND), x > 430 ? boxDist(x, z, CAMP) : Math.hypot(Math.max(Math.abs(x) - EDGE, 0), -z - EDGE)); const c = Math.hypot(Math.max(Math.abs(x) - EDGE, 0), Math.max(Math.abs(z) - EDGE, 0)); return x > 430 ? Math.min(c, boxDist(x, z, ISL), z < -280 ? boxDist(x, z, CAMP) : 999) : x < -430 ? Math.min(c, boxDist(x, z, SNOW)) : c; };
export const hook = { h: null, car: null, tune: null, rims: null, air: null, snow: null, grip: null }; // 隣町 (inaka.js) が地形と路面をつなぐ
export function heightAt(x, z, y = 0) {
  if (y > 100 && hook.sky) { const v = hook.sky(x, z, y); if (v !== null) return v; } // 天ノ海 (amano.js)
  if (x > INDOOR) return x > 7000 && hook.old ? hook.old(x, z, y) : hook.room ? hook.room(x, z, y) : 0;
  if (roads.h) { const v = roads.h(x, z, y); if (v !== null) return v; } // 高速の路面
  if (z < -EDGE && hook.h) { const v = hook.h(x, z, y); if (v !== null) return v; }
  if (x > 300 && hook.air) { const v = hook.air(x, z, y); if (v !== null) return v; }
  if (x < -300 && hook.snow) { const v = hook.snow(x, z, y); if (v !== null) return v; }
  if (y > 5) { let r = -99; for (const s of near(x, z)) if (s.roof && s.y1 > r && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y1 - 1.6) r = s.y1; if (r > -99) return r; } // 屋上
  for (const d of decks) if (x > d.x0 && x < d.x1 && z > d.z0 && z < d.z1 && y > d.y - 1.6) return d.y;
  const s = shoreDist(x, z);
  let h = 0;
  if (s > 0) h = -Math.min(s / 60, 1) * 7;
  if (x > CANAL.x0 && x < CANAL.x1) return Math.min(h, CANAL.bed);
  if (s > 0) return h;
  for (const r of ramps) {
    const dx = x - r.x, dz = z - r.z, sn = Math.sin(r.dir), cs = Math.cos(r.dir);
    const a = dx * sn + dz * cs, b = dx * cs - dz * sn;
    if (Math.abs(a) < r.len / 2 && Math.abs(b) < r.w / 2) return (a / r.len + .5) * r.h;
  }
  const fx = ((x + HALF) % P + P) % P, fz = ((z + HALF) % P + P) % P;
  return (fx > 8 && fx < P - 8 && fz > 8 && fz < P - 8 && Math.abs(x) < HALF && Math.abs(z) < HALF) ? .12 : 0;
}

/* ---------- 当たり判定 ---------- */
const CELL = 24, grid = new Map();
const key = (a, b) => a * 4096 + b;
export const solids = [];
export function addSolid(x0, z0, x1, z1, y0 = -1, y1 = 99) {
  const s = { x0, z0, x1, z1, y0, y1 }; solids.push(s); // 外すときは dropSolid
  for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++)
    for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) {
      const k = key(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s);
    }
  return s;
}
export function dropSolid(s) { const i = solids.indexOf(s); if (i < 0) return; solids.splice(i, 1); for (let a = Math.floor(s.x0 / CELL); a <= Math.floor(s.x1 / CELL); a++) for (let b = Math.floor(s.z0 / CELL); b <= Math.floor(s.z1 / CELL); b++) { const L = grid.get(key(a, b)), k = L ? L.indexOf(s) : -1; if (k >= 0) L.splice(k, 1); } }
const EMPTY = [];
export const near = (x, z) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || EMPTY;
// 円を箱から押し出す。戻り値は最後に当たった法線
export function pushOut(p, r, y, out) {
  let hit = null;
  for (const ox of [-r, r]) for (const oz of [-r, r]) for (const s of near(p.x + ox, p.z + oz)) {
    if (y + 1 < s.y0 || y + .3 > s.y1) continue;
    if (!s.rail && y > 4 && roads.h && roads.h(p.x, p.z, y) !== null) continue; // 高速の上はビルを抜ける
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1);
    let dx = p.x - cx, dz = p.z - cz; const d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-5) { dx /= d; dz /= d; p.x = cx + dx * r; p.z = cz + dz * r; }
    else {
      const e = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], m = e.indexOf(Math.min(...e));
      dx = m === 0 ? -1 : m === 1 ? 1 : 0; dz = m === 2 ? -1 : m === 3 ? 1 : 0;
      if (dx) p.x = dx < 0 ? s.x0 - r : s.x1 + r; else p.z = dz < 0 ? s.z0 - r : s.z1 + r;
    }
    hit = out; out.nx = dx; out.nz = dz;
  }
  return hit;
}
export function blocked(x, y, z) {
  for (const s of near(x, z)) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < s.y1) return true;
  return false;
}

/* ---------- メッシュ組み立て ---------- */
const _c = new T.Color();
export class Builder {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, col, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const k = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
    _c.set(col);
    for (let q = 0; q < 4; q++) { this.n.push(nx / l, ny / l, nz / l); this.c.push(_c.r, _c.g, _c.b); }
    this.u.push(...uv); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  flat(x0, z0, x1, z1, y, col) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col); }
  // us: 1m あたりの UV。0 なら 0..1 を貼る。faces は使う面 (f=+z b=-z r=+x l=-x t=上 d=下)
  box(x0, y0, z0, x1, y1, z1, col, us = 0, faces = 'fbrltd') {
    const w = us ? Math.max(1, Math.round((x1 - x0) * us)) / 4 : 1, d = us ? Math.max(1, Math.round((z1 - z0) * us)) / 4 : 1;
    const h = us ? (y1 - y0) * us / 4 : 1;
    const U = w => [0, 0, w, 0, w, h, 0, h];
    if (faces.includes('f')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, U(w));
    if (faces.includes('b')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, U(w));
    if (faces.includes('r')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, U(d));
    if (faces.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, U(d));
    if (faces.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col);
    if (faces.includes('d')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col);
  }
  geo(g, col, x = 0, y = 0, z = 0) {
    g = g.index ? g.toNonIndexed() : g; const k = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal;
    _c.set(col);
    for (let q = 0; q < p.count; q++) {
      this.p.push(p.getX(q) + x, p.getY(q) + y, p.getZ(q) + z); this.n.push(n.getX(q), n.getY(q), n.getZ(q));
      this.u.push(0, 0); this.c.push(_c.r, _c.g, _c.b); this.i.push(k + q);
    }
  }
  build() {
    const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3));
    g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setIndex(this.i); return g;
  }
}
export const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
export function tex(c, rep = true) {
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
// 外壁: 4x4 窓ぶんを 1 枚に描く
function facade(kind, R) {
  const S = 512, B = S / 8, lit = [];
  for (let i = 0; i < 64; i++) lit.push(R() < .42 ? (R() < .75 ? '#ffd9a0' : '#bfe6ff') : null);
  const each = (g, fn) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) fn(x * B, y * B, lit[y * 8 + x]); };
  const rect = kind === 'glass' ? [3, 5, B - 6, B - 9] : kind === 'home' ? [15, 14, 34, 30] : [8, 14, B - 16, 32];
  const base = canvas(S, S, g => {
    g.fillStyle = kind === 'glass' ? '#c9d6da' : '#fff'; g.fillRect(0, 0, S, S);
    if (kind !== 'glass') for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(90,80,70,${R() * .05})`; g.fillRect(R() * S, R() * S, 2 + R() * 24, 2 + R() * 20); }
    each(g, (x, y) => {
      const [a, b, w, h] = rect, gr = g.createLinearGradient(x, y + b, x + w, y + b + h);
      gr.addColorStop(0, '#a9ccd4'); gr.addColorStop(1, '#4f7482');
      if (kind !== 'glass') { g.fillStyle = 'rgba(60,50,50,.16)'; g.fillRect(x, y + B - 5, B, 5); }
      g.fillStyle = '#e9e6df'; g.fillRect(x + a - 2, y + b - 2, w + 4, h + 4);
      g.fillStyle = gr; g.fillRect(x + a, y + b, w, h);
      g.fillStyle = '#ded9cf'; g.fillRect(x + a + w / 2 - 1, y + b, 2, h);
      if (kind === 'flat') { g.fillStyle = '#bfb9ae'; g.fillRect(x + 4, y + 42, B - 8, 12); g.fillStyle = 'rgba(0,0,0,.25)'; for (let q = 8; q < B - 8; q += 5) g.fillRect(x + q, y + 43, 1.5, 10); }
      if (kind === 'home') { g.fillStyle = 'rgba(80,50,40,.35)'; g.fillRect(x + 12, y + 46, 40, 3); }
    });
  });
  const em = canvas(S, S, g => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    each(g, (x, y, c) => { if (c) { g.fillStyle = c; g.fillRect(x + rect[0], y + rect[1], rect[2], rect[3]); } }); });
  return new T.MeshStandardMaterial({ map: tex(base), emissiveMap: tex(em), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true,
    roughness: kind === 'glass' ? .22 : .85, metalness: kind === 'glass' ? .3 : 0 });
}
export const SHOPS = [['潮見食堂', '#d8432f', '#fff6e0'], ['喫茶ネコゼ', '#284b44', '#f3e2b3'], ['ふくろ湯', '#2459a8', '#fff'], ['うみどり書房', '#f0c04a', '#3a2a1a'],
  ['でんき堂', '#f4f1e8', '#d9372a'], ['まるいち鮮魚', '#0d7f8c', '#fff'], ['ラーメン凪', '#b3202a', '#ffe08a'], ['カラオケ波音', '#e0529a', '#fff']];
export const FONT = '"Dela Gothic One","Hiragino Kaku Gothic StdN","Noto Sans JP",sans-serif';
function shopMats() {
  const W = 1024, H = 512, cell = (i, f) => f(i % 4 * 256, (i >> 2) * 256);
  const draw = night => canvas(W, H, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    SHOPS.forEach(([name, bg, fg], i) => cell(i, (x, y) => {
      if (!night) { g.fillStyle = '#8b8279'; g.fillRect(x, y, 256, 256); }
      g.fillStyle = bg; g.fillRect(x, y + 8, 256, 78);
      g.fillStyle = fg; g.font = `44px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + 128, y + 48, 236);
      const gr = g.createLinearGradient(0, y + 100, 0, y + 256); gr.addColorStop(0, night ? '#ffd48a' : '#8fb0b4'); gr.addColorStop(1, night ? '#b06a30' : '#3c5358');
      g.fillStyle = gr; g.fillRect(x + 12, y + 108, 150, 130); g.fillRect(x + 176, y + 108, 66, 148);
      g.fillStyle = night ? '#3a2412' : '#e9e2d4'; g.fillRect(x + 86, y + 108, 4, 130); g.fillRect(x + 176, y + 176, 66, 4);
      for (let q = 0; q < 8; q++) { g.fillStyle = q % 2 ? bg : (night ? '#998' : '#fff'); g.fillRect(x + q * 32, y + 86, 32, 20); }
    }));
  });
  return new T.MeshStandardMaterial({ map: tex(draw(false), false), emissiveMap: tex(draw(true), false), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: .7 });
}
function signMat() {
  const c = canvas(512, 512, g => { SHOPS.forEach(([name, bg, fg], i) => { const x = i * 64; g.fillStyle = bg; g.fillRect(x, 0, 64, 512); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(x + 5, 5, 54, 502);
    g.fillStyle = fg; g.font = `46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = [...name], st = Math.min(76, 480 / n.length); n.forEach((ch, k) => g.fillText(ch === 'ー' ? '｜' : ch, x + 32, 256 + (k - (n.length - 1) / 2) * st)); }); });
  const t = tex(c, false); return new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .15, roughness: .6 });
}

/* ---------- 街区 ---------- */
export const PLACES = {
  shokudo: { x: line(2) + 11, z: line(5) + 34, name: '潮見食堂' },
  garage: { x: line(6) - 5.4, z: line(4) + 36, name: '整備工場' },
  hq: { x: line(6) + 11, z: line(3) + 36, name: '港湾警備本部' },
  tower: { x: line(3) + 36, z: line(4) - 12, name: '潮時計塔' },
  light: { x: PIER.x, z: 388, name: '灯台' },
  port: { x: line(7) + 11, z: line(6) + 36, name: '第三埠頭' },
  parlor: { x: line(5) + 39, z: line(7) - 11, name: 'パーラー満潮' },
  gym: { x: -111.7, z: 85, name: '潮騒ジム' },
  wheel: { x: line(5) + 36, z: line(8) - 31, name: '潮風遊園地' },
  range: { x: 301.5, z: -119, name: '沖見射撃場' },
};
export const doors = []; // 店の入口 {x, z, nx, nz, id}
const PARKS = new Set(['1,3', '6,1', '3,6', '2,0', '0,6']), OPEN = new Set(['5,6', '5,7', '3,3']);
export const district = (c, r) => c >= 6 && r >= 5 ? '港' : c >= 1 && c <= 5 && r >= 1 && r <= 4 && c !== 4 ? '中央' : c <= 1 && r >= 4 ? '下町' : r <= 1 ? '北浜' : '運河町';
export function districtAt(x, z) {
  if (x > 80 && x < 136 && z > 224 && z < 280) return '潮風遊園地';
  if (shoreDist(x, z) > 0) return '潮時の浜'; if (x > 8 && x < 64) return '大運河';
  return { 港: '第三埠頭', 中央: '中央街', 下町: '下町', 北浜: '北浜', 運河町: '運河町' }[district(clamp(Math.floor((x + HALF) / P), 0, N - 1), clamp(Math.floor((z + HALF) / P), 0, N - 1))];
}

export function buildWorld(scene, low) {
  const R = rng(20417), pick = a => a[Math.floor(R() * a.length)];
  const G = new Builder(), M = new Builder(), S = new Builder(), F = { glass: new Builder(), flat: new Builder(), home: new Builder() }, SH = new Builder(), SG = new Builder(), MP = new Builder();
  const trees = [], lamps = [], signals = [];
  /* 地面 */
  G.flat(-EDGE, -EDGE, CANAL.x0, EDGE, 0, '#59595f'); G.flat(CANAL.x1, -EDGE, EDGE, EDGE, 0, '#59595f');
  const zEnd = EDGE + 60 * 4 / 7;
  G.flat(CANAL.x0, -zEnd, CANAL.x1, zEnd, CANAL.bed, '#8d8267');
  for (const [x, s] of [[CANAL.x0, 1], [CANAL.x1, -1]]) {
    const z0 = -EDGE, z1 = EDGE, b = CANAL.bed;
    const q = (a, b2, c, d, col) => s > 0 ? S.quad(a, b2, c, d, col) : S.quad(b2, a, d, c, col);
    for (let z = z0; z < z1; z += 12) {
      q([x, b, z + 12], [x, b, z], [x, -2.9, z], [x, -2.9, z + 12], '#5c6b52'); q([x, -2.9, z + 12], [x, -2.9, z], [x, 0, z], [x, 0, z + 12], (z / 12 & 1) ? '#a39a8c' : '#aaa193');
    }
    q([x, b, zEnd], [x, b, z1], [x, 0, z1], [x, 0, z1], '#b9a67c'); q([x, b, z0], [x, b, -zEnd], [x, 0, z0], [x, 0, z0], '#b9a67c');
    S.box(x - .35, 0, -EDGE, x + .35, .22, EDGE, '#d8d0c0');
  }
  // 浜辺
  const sand = d => d < 12 ? '#ecd9a8' : d < 34 ? '#d9c391' : '#b3a274', yS = d => -Math.min(d / 60, 1) * 7;
  const rings = [0, 6, 12, 20, 60 * 4 / 7, 45, 60, 260];
  for (let k = 0; k < rings.length - 1; k++) {
    const a = rings[k], b = rings[k + 1], ya = yS(a), yb = yS(b), E = EDGE, cut = b <= zEnd - EDGE + .01, col = sand(a);
    for (const s of [1, -1]) {
      for (const [x0, x1] of cut ? [[-E, CANAL.x0], [CANAL.x1, E]] : [[-E, E]]) {
        if (s > 0) G.quad([x0, yb, E + b], [x1, yb, E + b], [x1, ya, E + a], [x0, ya, E + a], col);
        else G.quad([x1, yb, -E - b], [x0, yb, -E - b], [x0, ya, -E - a], [x1, ya, -E - a], col);
      }
      if (s > 0) G.quad([E + b, yb, E], [E + b, yb, -E], [E + a, ya, -E], [E + a, ya, E], col);
      else G.quad([-E - b, yb, -E], [-E - b, yb, E], [-E - a, ya, E], [-E - a, ya, -E], col);
    }
    for (let q = 0; q < 4; q++) for (let w = 0; w < 6; w++) {
      const t0 = (q + w / 6) * Math.PI / 2, t1 = (q + (w + 1) / 6) * Math.PI / 2, cx = q === 0 || q === 3 ? E : -E, cz = q < 2 ? E : -E;
      const pt = (t, d, y) => [cx + Math.cos(t) * d, y, cz + Math.sin(t) * d];
      G.quad(pt(t1, b, yb), pt(t0, b, yb), pt(t0, a, ya), pt(t1, a, ya), col);
    }
  }
  for (const d of decks) {
    const pier = d.z0 > EDGE - 2;
    S.box(d.x0, -.6, d.z0, d.x1, 0, d.z1, pier ? '#9a7f5e' : '#59595f');
    if (!pier) for (const z of [d.z0, d.z1 - .4]) { S.box(d.x0, 0, z, d.x1, .85, z + .4, '#c96b4c'); addSolid(d.x0, z, d.x1, z + .4, 0, .95); for (const x of [26, 46]) S.box(x - .7, -4, z - .1, x + .7, -.6, z + .5, '#8f8779'); }
    else for (let z = d.z0 + 4; z < d.z1; z += 9) for (const x of [d.x0 + .4, d.x1 - .4]) S.box(x - .35, -8, z - .35, x + .35, .5, z + .35, '#6f5a42');
  }
  for (const r of ramps) {
    const sn = Math.sin(r.dir), cs = Math.cos(r.dir), pt = (a, b, y) => [r.x + a * sn + b * cs, y, r.z + a * cs - b * sn], l = r.len / 2, w = r.w / 2;
    S.quad(pt(-l, w, .02), pt(-l, -w, .02), pt(l, -w, r.h), pt(l, w, r.h), '#f2b632');
    for (const q of [-.3, .3]) M.quad(pt(-l + 1, q * r.w + .5, .35), pt(-l + 1, q * r.w - .5, .35), pt(l, q * r.w - .5, r.h + .04), pt(l, q * r.w + .5, r.h + .04), '#d8432f');
    S.quad(pt(l, w, 0), pt(l, w, r.h), pt(l, -w, r.h), pt(l, -w, 0), '#8c4a2a');
    S.quad(pt(-l, w, 0), pt(l, w, r.h), pt(l, w, 0), pt(-l, w, 0), '#a8612f'); S.quad(pt(-l, -w, 0), pt(l, -w, 0), pt(l, -w, r.h), pt(-l, -w, 0), '#a8612f');
  }
  /* 路面標示 */
  const W = '#e8e4da', inCanal = x => x > 10 && x < 62;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const x = line(i), z = line(j);
    if (j < N) for (let k = 12; k < P - 10; k += 6) M.flat(x - .1, z + k, x + .1, z + k + 3, .025, '#f2c14e');
    if (i < N) for (let k = 12; k < P - 10; k += 6) M.flat(x + k, z - .1, x + k + 3, z + .1, .025, '#f2c14e');
    for (let k = -6.4; k < 7; k += 1.6) {
      if (j < N) M.flat(x + k - .4, z + 8.4, x + k + .4, z + 11, .025, W); if (j > 0) M.flat(x + k - .4, z - 11, x + k + .4, z - 8.4, .025, W);
      if (i < N) M.flat(x + 8.4, z + k - .4, x + 11, z + k + .4, .025, W); if (i > 0) M.flat(x - 11, z + k - .4, x - 8.4, z + k + .4, .025, W);
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const bi = i - dx, bj = j - dz; if (bi < 0 || bi > N || bj < 0 || bj > N) continue;
      signals.push({ i, j, ax: dx ? 1 : 0, x: x - dx * 9.2 + dz * 9.2, z: z - dz * 9.2 - dx * 9.2, dx, dz });
    }
  }
  // 海沿いの遊歩道
  for (const s of [-1, 1]) for (let q = -EDGE; q < EDGE; q += 6) { const c = (q / 6 & 1) ? '#d9a883' : '#e2b892', a = s * (HALF + 8.2), b = s * (EDGE - .3); M.flat(Math.min(a, b), q, Math.max(a, b), q + 6, .02, c); if (q + 6 <= CANAL.x0 - .3 || q >= CANAL.x1) M.flat(q, Math.min(a, b), q + 6, Math.max(a, b), .021, c); }
  /* 街区 */
  const lamp = (x, z, dx, dz) => lamps.push({ x, z, dx, dz, fall: 0, vx: 0, vz: 0 });
  const tree = (x, z, s = 1) => { if (Math.abs(x - 87) < 4 && Math.abs(z - 303) < 4 || x > 298 && z > -126 && z < -91) { R(); R(); return; } trees.push([x, z, s * (.8 + R() * .5), R()]); addSolid(x - .25, z - .25, x + .25, z + .25, 0, 5); };
  const roofJunk = (x0, z0, x1, z1, y) => {
    const n = 1 + R() * 3 | 0;
    for (let q = 0; q < n; q++) { const w = 1.2 + R() * 1.6, x = lerp(x0 + w, x1 - w, R()), z = lerp(z0 + w, z1 - w, R()); S.box(x - w / 2, y, z - w / 2, x + w / 2, y + 1 + R(), z + w / 2, pick(['#b9b5ac', '#8f9a9c', '#cfcabd']), 0, 'fbrlt'); }
    if (R() < .35 && x1 - x0 > 8) S.geo(new T.CylinderGeometry(1.1, 1.1, 2, 10), '#d9e0dc', (x0 + x1) / 2, y + 1.7, (z0 + z1) / 2);
  };
  const tints = { glass: ['#8fc3c9', '#c9d3d8', '#7da5b8', '#e2d8c8', '#a5b9a9'], flat: ['#f3e6cf', '#e9b79a', '#cfdcd6', '#f0d28f', '#d9cfc4', '#e8a48b', '#bcd0d6'], home: ['#f6ead4', '#dfc4a4', '#c5d6cf', '#f1c9b2', '#e7dfd2'] };
  function building(x0, z0, x1, z1, h, kind, face) {
    const col = pick(tints[kind]), shop = kind !== 'home' && face && R() < .8, g = .12, base = shop ? 3.6 : 0, us = 1 / 3.2;
    h = Math.max(1, Math.round(h / 3.2)) * 3.2; { const t = g + base + h, s = addSolid(x0, z0, x1, z1, -1, kind === 'home' ? t + (z1 - z0) * .3 : t + .7); if (kind !== 'home') s.roof = 1; }
    if (shop) {
      S.box(x0, g, z0, x1, g + base, z1, '#8b8279', 0, 'fbrl');
      const put = (len, fn) => { const n = Math.max(1, Math.round(len / 5)); for (let q = 0; q < n; q++) { const r = R() * 8 | 0; fn(q / n, (q + 1) / n, r); } };
      const DOOR = .816, uvOf = id => { const u = id % 4 / 4, v = 1 - (id >> 2) / 2; return [u, v - .5, u + .25, v - .5, u + .25, v, u, v]; };
      const door = (x, z, nx, nz, r) => { const s = PLACES.shokudo, id = Math.hypot(x - s.x, z - s.z) < 9 ? 0 : r; doors.push({ x, z, nx, nz, id }); const a = x + nx * .8, b = z + nz * .8, w = nz ? .7 : .5, d = nz ? .5 : .7; M.flat(a - w, b - d, a + w, b + d, .15, SHOPS[id][1]); return uvOf(id); };
      const y0 = g, y1 = g + base, e = .06;
      put(x1 - x0, (a, b, r) => { const A = lerp(x0, x1, a), B = lerp(x0, x1, b); if (face.includes('f')) SH.quad([A, y0, z1 + e], [B, y0, z1 + e], [B, y1, z1 + e], [A, y1, z1 + e], '#fff', door(lerp(A, B, DOOR), z1, 0, 1, r)); if (face.includes('b')) SH.quad([B, y0, z0 - e], [A, y0, z0 - e], [A, y1, z0 - e], [B, y1, z0 - e], '#fff', door(lerp(B, A, DOOR), z0, 0, -1, r)); });
      put(z1 - z0, (a, b, r) => { const A = lerp(z0, z1, a), B = lerp(z0, z1, b); if (face.includes('r')) SH.quad([x1 + e, y0, B], [x1 + e, y0, A], [x1 + e, y1, A], [x1 + e, y1, B], '#fff', door(x1, lerp(B, A, DOOR), 1, 0, r)); if (face.includes('l')) SH.quad([x0 - e, y0, A], [x0 - e, y0, B], [x0 - e, y1, B], [x0 - e, y1, A], '#fff', door(x0, lerp(A, B, DOOR), -1, 0, r)); });
      if (h > 6 && R() < .6) { // 袖看板
        const id = R() * 8 | 0, uv = [id / 8, 0, (id + 1) / 8, 0, (id + 1) / 8, 1, id / 8, 1], ys = g + base + .6, ye = ys + Math.min(h - .8, 7), f = pick([...face]);
        const X = f === 'r' ? x1 : f === 'l' ? x0 : pick([x0 + .6, x1 - .6]), Z = f === 'f' ? z1 : f === 'b' ? z0 : pick([z0 + .6, z1 - .6]);
        if (f === 'f' || f === 'b') { const a = f === 'f' ? Z : Z - 1.2, b = a + 1.2; SG.quad([X + .15, ys, b], [X + .15, ys, a], [X + .15, ye, a], [X + .15, ye, b], '#fff', uv); SG.quad([X - .15, ys, a], [X - .15, ys, b], [X - .15, ye, b], [X - .15, ye, a], '#fff', uv); }
        else { const a = f === 'r' ? X : X - 1.2, b = a + 1.2; SG.quad([a, ys, Z + .15], [b, ys, Z + .15], [b, ye, Z + .15], [a, ye, Z + .15], '#fff', uv); SG.quad([b, ys, Z - .15], [a, ys, Z - .15], [a, ye, Z - .15], [b, ye, Z - .15], '#fff', uv); }
      }
    }
    F[kind].box(x0, g + base, z0, x1, g + base + h, z1, col, us, 'fbrl');
    const t = g + base + h;
    if (kind === 'home') { // 瓦屋根
      const c = pick(['#3f5a73', '#7a4034', '#4a4f55', '#9a5a3c', '#2f6b68']), o = .5, m = (z0 + z1) / 2, y = t + (z1 - z0) * .32;
      S.quad([x0 - o, t - .1, z1 + o], [x1 + o, t - .1, z1 + o], [x1 + o, y, m], [x0 - o, y, m], c); S.quad([x1 + o, t - .1, z0 - o], [x0 - o, t - .1, z0 - o], [x0 - o, y, m], [x1 + o, y, m], c);
      for (const [x, s] of [[x0, -1], [x1, 1]]) { const a = [x, t, z0], b = [x, t, z1], k = [x, y - .1, m]; s > 0 ? S.quad(b, a, k, k, col) : S.quad(a, b, k, k, col); }
      S.box(x0 - o, y - .12, m - .2, x1 + o, y + .16, m + .2, c);
    } else { S.box(x0 - .15, t - .1, z0 - .15, x1 + .15, t + .7, z1 + .15, kind === 'glass' ? '#7f8b8e' : '#d8cfc0'); roofJunk(x0, z0, x1, z1, t + .7); }
  }
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) {
    const X = line(c), Z = line(r), k = c + ',' + r, x0 = X + 8, z0 = Z + 8, x1 = X + P - 8, z1 = Z + P - 8;
    if (c === 4) {
      for (const [a, b] of [[x0, CANAL.x0], [CANAL.x1, x1]]) { G.box(a, 0, z0 + 2, b, .12, z1 - 2, '#cbbfa9', 0, 'fbrlt'); }
      for (let z = z0 + 6; z < z1; z += 12) { const rampRow = r === 6 || r === 2; if (!rampRow || Math.abs(z - (Z + 36)) > 10) { if (!(r === 6)) tree(x0 + 3, z, .8); if (r !== 2) tree(x1 - 3, z, .8); } }
      continue;
    }
    const park = PARKS.has(k), open = OPEN.has(k);
    G.box(x0, 0, z0, x1, .12, z1, '#c9c0b0', 0, 'fbrlt');
    for (const [a, b, e, f] of [[x0, z0, x1, z0 + .3], [x0, z1 - .3, x1, z1], [x0, z0, x0 + .3, z1], [x1 - .3, z0, x1, z1]]) M.flat(a, b, e, f, .14, '#e6dfd0');
    for (const t of [14, 42]) { lamp(x0 + 1, z0 + t, -1, 0); lamp(x1 - 1, z0 + t, 1, 0); lamp(x0 + t, z0 + 1, 0, -1); lamp(x0 + t, z1 - 1, 0, 1); }
    if (park) {
      M.flat(x0 + 5, z0 + 5, x1 - 5, z1 - 5, .15, '#7fae5a');
      if (k === '3,6') M.flat(x0, Z + 32, x1, Z + 40, .17, '#dcc79c'); else { M.flat(x0 + 5, Z + 34, x1 - 5, Z + 38, .17, '#dcc79c'); M.flat(X + 34, z0 + 5, X + 38, z1 - 5, .16, '#dcc79c'); }
      for (let q = 0; q < 26; q++) { const x = lerp(x0 + 7, x1 - 7, R()), z = lerp(z0 + 7, z1 - 7, R()); if (Math.abs(z - Z - 36) > 7 && Math.abs(x - X - 36) > 4) tree(x, z, 1.2); }
      continue;
    }
    if (k === '3,3') { // 潮時計塔の広場
      M.flat(x0 + 5, z0 + 5, x1 - 5, z1 - 5, .15, '#e2c7a3'); const cx = X + 36, cz = Z + 36;
      for (const [w, a, b, col] of [[7, 0, 5, '#8f4a37'], [5, 5, 44, '#f0e3cd'], [6, 44, 54, '#8f4a37'], [4, 54, 60, '#f0e3cd']]) S.box(cx - w, a, cz - w, cx + w, b, cz + w, col);
      S.geo(new T.ConeGeometry(6, 14, 4, 1).rotateY(Math.PI / 4), '#1f7a80', cx, 67, cz); addSolid(cx - 7, cz - 7, cx + 7, cz + 7, -1, 74);
      for (let q = 0; q < 12; q++) { const t = q / 12 * 6.283; tree(cx + Math.cos(t) * 20, cz + Math.sin(t) * 20); } continue;
    }
    if (open) {
      if (k === '5,7') { // 観覧車
        M.flat(x0 + 4, z0 + 4, x1 - 4, z1 - 4, .15, '#e8b99a'); const cx = X + 36, cz = Z + 30;
        for (const s of [-1, 1]) { S.geo(new T.CylinderGeometry(.5, .8, 27, 8).rotateZ(s * .32), '#f3ead8', cx + s * 4.3, 13, cz - 2.6); S.geo(new T.CylinderGeometry(.5, .8, 27, 8).rotateZ(s * .32), '#f3ead8', cx + s * 4.3, 13, cz + 2.6); addSolid(cx + s * 8.6 - 1, cz - 4, cx + s * 8.6 + 1, cz + 4, -1, 27); }
        for (const q of [0, 1, 2]) { const x = x0 + 8 + q * 14; building(x, z0 + 6, x + 9, z0 + 11, 3, 'home', ''); }
      } else for (let q = 0; q < 9; q++) for (const z of [z0 + 8]) M.flat(x0 + 5 + q * 5.2, z, x0 + 5.2 + q * 5.2, z + 5, .15, W);
      continue;
    }
    const D = district(c, r), a0 = x0 + 6, b0 = z0 + 6, a1 = x1 - 6, b1 = z1 - 6;
    if (k === '6,3') { // 警備本部
      S.box(a0 + 4, .12, b0 + 2, a1 - 4, 7, b1 - 2, '#eef0ee', 0, 'fbrlt'); F.glass.box(a0 + 10, 7, b0 + 8, a1 - 8, 26, b1 - 8, '#e8edf0', 1 / 3.2, 'fbrl'); S.box(a0 + 9.6, 26, b0 + 7.6, a1 - 7.6, 27, b1 - 7.6, '#ef6c2f');
      S.box(a0 + 3.8, 5, b0 + 1.8, a1 - 3.8, 6, b1 - 1.8, '#ef6c2f'); addSolid(a0 + 4, b0 + 2, a1 - 4, b1 - 2, -1, 7).roof = 1; addSolid(a0 + 9.6, b0 + 7.6, a1 - 7.6, b1 - 7.6, -1, 27).roof = 1; continue;
    }
    if (D === '港') {
      if ((c + r) % 2) { // コンテナ置き場
        const cs = ['#c8452f', '#1f7f8b', '#e8b23a', '#3b5fa3', '#e9e3d6', '#5b8a4a'];
        for (let x = a0; x < a1 - 5; x += 9) for (let z = b0; z < b1 - 11; z += 16) { if (R() < .12) continue; const h = 1 + R() * 3 | 0; for (let q = 0; q < h; q++) { S.box(x, .12 + q * 2.6, z, x + 5, 2.66 + q * 2.6, z + 12, pick(cs)); } addSolid(x, z, x + 5, z + 12, 0, h * 2.6); }
      } else for (const [z, e] of [[b0, b0 + 20], [b0 + 24, b1]]) {
        const col = pick(['#b9c4c2', '#c98562', '#8aa3a8']); S.box(a0, .12, z, a1, 8, e, col, 0, 'fbrl'); const m = (z + e) / 2; S.quad([a0 - .5, 7.9, e + .5], [a1 + .5, 7.9, e + .5], [a1 + .5, 11, m], [a0 - .5, 11, m], '#6b7f83'); S.quad([a1 + .5, 7.9, z - .5], [a0 - .5, 7.9, z - .5], [a0 - .5, 11, m], [a1 + .5, 11, m], '#6b7f83');
        for (const [x, s] of [[a0, 0], [a1, 1]]) s ? S.quad([x, 8, e], [x, 8, z], [x, 10.9, m], [x, 10.9, m], col) : S.quad([x, 8, z], [x, 8, e], [x, 10.9, m], [x, 10.9, m], col);
        for (let x = a0 + 5; x < a1 - 6; x += 12) for (const Zz of [z - .05, e + .05]) S.box(x, .12, Zz - .05, x + 6, 5, Zz + .05, '#48565a'); addSolid(a0, z, a1, e, -1, 10.5);
      }
      continue;
    }
    if (D === '下町' || D === '北浜' && R() < .6) {
      for (let x = a0; x < a1 - 6; x += 11.2) for (let z = b0; z < b1 - 6; z += 11.2) {
        if (x > a0 + 8 && x < a1 - 14 && z > b0 + 8 && z < b1 - 14) { if (R() < .5) tree(x + 4, z + 4, .8); continue; }
        building(x + R(), z + R(), x + 9 - R(), z + 8.5 - R(), R() < .5 ? 3 : 6.4, 'home', '');
      }
      continue;
    }
    const n = D === '中央' ? 2 : 3, sx = (a1 - a0) / n, tall = D === '中央' ? [22, 74] : [9, 24];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (n === 3 && a === 1 && b === 1) continue;
      const f = (a === 0 ? 'l' : '') + (a === n - 1 ? 'r' : '') + (b === 0 ? 'b' : '') + (b === n - 1 ? 'f' : ''), h = lerp(...tall, R() ** 1.7);
      const g = .4 + R() * .8; building(a0 + a * sx + (a ? g : 0), b0 + b * sx + (b ? g : 0), a0 + (a + 1) * sx - (a < n - 1 ? g : 0), b0 + (b + 1) * sx - (b < n - 1 ? g : 0), h, h > 34 || R() < .25 ? 'glass' : 'flat', f);
    }
  }
  for (let q = -276; q <= 276; q += 24) for (const s of [-1, 1]) { if (Math.abs(q - (-80)) > 14 && Math.abs(q - 120) > 14) tree(s * 303, q + 3, 1.1); if ((q < 6 || q > 62) && Math.abs(q + 90) > 14 && Math.abs(q - 150) > 14 && Math.abs(q + 200) > 10) tree(q + 3, s * 303, 1.1); }
  // 灯台・港のクレーン・整備工場の目印
  const L = PIER, stripe = ['#f4efe4', '#d8432f'];
  for (let q = 0; q < 6; q++) S.geo(new T.CylinderGeometry(3.4 - q * .28, 3.68 - q * .28, 4, 20), stripe[q & 1], L.x, 2 + q * 4, L.z + 5);
  S.geo(new T.CylinderGeometry(3, 3, .5, 20), '#3a4a50', L.x, 24.2, L.z + 5); S.geo(new T.ConeGeometry(2.4, 2.4, 16), '#d8432f', L.x, 28.4, L.z + 5); addSolid(L.x - 3.2, L.z + 1.8, L.x + 3.2, L.z + 8.2, -1, 30);
  for (const z of [110, 200]) { const x = 312; for (const [a, b] of [[-5, -7], [-5, 7], [5, -7], [5, 7]]) S.box(x + a - .5, -4, z + b - .5, x + a + .5, 26, z + b + .5, '#e8743a'); S.box(x - 6, 26, z - 8, x + 6, 28, z + 8, '#e8743a'); S.box(x - 14, 28, z - 1.4, x + 44, 30, z + 1.4, '#e8743a'); S.box(x - 1, 30, z - 1, x + 1, 42, z + 1, '#e8743a'); S.box(x + 20, 27, z - 2, x + 25, 28, z + 2, '#3a4a50'); addSolid(x - 5.5, z - 7.5, x - 4.5, z - 6.5, -1, 26); addSolid(x - 5.5, z + 6.5, x - 4.5, z + 7.5, -1, 26); }
  MP.flat(PLACES.garage.x - 2.6, PLACES.garage.z - 5, PLACES.garage.x + 2.6, PLACES.garage.z + 5, .03, '#1f7f8b');

  // 遊技場「パーラー満潮」: 5,6 街区の南側。北側は運河ジャンプの着地用に空けておく
  { const a = PLACES.parlor.x - 18, b = PLACES.parlor.x + 18, z0 = PLACES.parlor.z - 18, z1 = PLACES.parlor.z - 3, X = PLACES.parlor.x, NE = new Builder(); S.box(a, .12, z0, b, 9, z1, '#a83226'); S.box(a - .4, 9, z0 - .4, b + .4, 9.8, z1 + .4, '#ffd23f'); S.box(a, 3.7, z1, b, 4.1, z1 + 1.6, '#ffd23f'); addSolid(a, z0, b, z1, -1, 9.8).roof = 1;
    for (const [x0, x1] of [[a + 1.5, X - 2.2], [X + 2.2, b - 1.5]]) NE.box(x0, .5, z1, x1, 3.4, z1 + .06, '#ffd9a0'); NE.box(X - 1.5, .14, z1, X + 1.5, 3.4, z1 + .08, '#fff3d0'); S.box(X - .05, .14, z1 + .05, X + .05, 3.4, z1 + .14, '#a83226'); M.flat(X - 1.6, z1 + .3, X + 1.6, z1 + 1.8, .16, '#ffd23f');
    for (let q = 0; q < 10; q++) for (const s of [-1, 1]) { NE.box(X + s * (9.6 + q % 2 * .1) - .12, 4.4 + q * .45, z1 + .02, X + s * 9.7 + .12, 4.65 + q * .45, z1 + .14, ['#4fd6c8', '#ff8a5a', '#fff3c4'][q % 3]); NE.box(X + s * (10.6 + q * .7), 4.6 + Math.sin(q) * .3, z1 + .02, X + s * (10.6 + q * .7) + .4, 8.4 + Math.sin(q) * .3, z1 + .1, q % 2 ? '#4fd6c8' : '#ff8a5a'); }
    const nm = new T.MeshBasicMaterial({ vertexColors: true }), ne = new T.Mesh(NE.build(), nm); scene.add(ne); const st = tex(canvas(1024, 256, g => { g.fillStyle = '#17323a'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#1f9aa3'; g.beginPath(); g.moveTo(0, 190); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 190 + Math.sin(x * .03) * 14); g.lineTo(1024, 256); g.lineTo(0, 256); g.fill(); g.fillStyle = '#ffd23f'; g.font = `140px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('パーラー満潮', 512, 122, 960); }), false);
    for (const s of [1, -1]) { const m = new T.Mesh(new T.PlaneGeometry(18, 4.5), new T.MeshBasicMaterial({ map: st })); m.position.set(X, 6.6, s > 0 ? z1 + .1 : z0 - .1); m.rotation.y = s > 0 ? 0 : Math.PI; scene.add(m); } doors.push({ x: X, z: z1, nx: 0, nz: 1, id: 8 }); }
  // 潮騒ジム: 食堂の裏通りの店を二軒つぶした構え
  { const G = PLACES.gym, near = doors.filter(d => d.nz < 0 && Math.abs(d.z - 86) < 1 && Math.abs(d.x - G.x) < 3.5), Z = near[0].z, B = new Builder(), a = G.x - 4.6, b = G.x + 4.6; near.forEach(d => doors.splice(doors.indexOf(d), 1)); doors.push({ x: G.x, z: Z, nx: 0, nz: -1, id: 9 });
    B.box(a, .12, Z - .22, b, 4.6, Z - .02, '#23262e'); for (const [x0, x1] of [[a + .4, G.x - 1.2], [G.x + 1.2, b - .4]]) { B.box(x0, .7, Z - .26, x1, 2.7, Z - .2, '#bfe0e4'); B.box((x0 + x1) / 2 - .05, .7, Z - .28, (x0 + x1) / 2 + .05, 2.7, Z - .2, '#ffd23f'); } B.box(G.x - 1, .12, Z - .27, G.x + 1, 2.7, Z - .2, '#e2452c'); B.box(G.x - .04, .12, Z - .3, G.x + .04, 2.7, Z - .2, '#23262e'); B.box(a, 2.8, Z - 1, b, 2.95, Z - .1, '#ffd23f'); B.flat(G.x - 1.1, Z - 1.6, G.x + 1.1, Z - .3, .16, '#ffd23f'); const fm = new T.Mesh(B.build(), new T.MeshStandardMaterial({ vertexColors: true })); fm.castShadow = true; scene.add(fm);
    const sg = new T.Mesh(new T.PlaneGeometry(8.6, 1.5), new T.MeshBasicMaterial({ map: tex(canvas(1024, 180, g => { g.fillStyle = '#23262e'; g.fillRect(0, 0, 1024, 180); g.fillStyle = '#ffd23f'; g.font = `120px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('潮騒ジム', 512, 96, 960); for (const s of [-1, 1]) { g.fillStyle = '#e2452c'; g.beginPath(); g.arc(512 + s * 410, 84, 44, 0, 7); g.fill(); g.fillRect(512 + s * 410 - 24, 110, 48, 46); } }), false) })); sg.position.set(G.x, 3.78, Z - .24); sg.rotation.y = Math.PI; scene.add(sg); }

  // 服屋、美容室、アパート: 近くの店を二軒つぶした構え
  for (const [k, tx, tz, id, name, bg, fg, ac] of [['wear', 70, -60, 10, '服屋しおり', '#5a2f4c', '#ffe3ef', '#e8b23a'], ['salon', -140, -60, 11, '美容室なぎさ', '#e08aa0', '#ffffff', '#ffffff'], ['flat', -230, 130, 12, 'しおかぜ荘', '#3f5a52', '#f3ece0', '#c99a62']]) {
    const m = doors.filter(d => d.nz && d.id < 8 && d.id).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz))[0], X = m.x, Z = m.z, s = m.nz, near = doors.filter(d => d.nz === s && Math.abs(d.z - Z) < 1 && Math.abs(d.x - X) < 4), xs = near.map(d => d.x), cx = X, B = new Builder(), a = cx - 4.4, b = cx + 4.4, zz = (p, q) => s > 0 ? [Z + p, Z + q] : [Z - q, Z - p], bx = (x0, y0, p, x1, y1, q, c) => { const [e, f] = zz(p, q); B.box(x0, y0, e, x1, y1, f, c); }; near.forEach(d => doors.splice(doors.indexOf(d), 1)); doors.push({ x: cx, z: Z, nx: 0, nz: s, id }); PLACES[k] = { x: cx, z: Z + s * 2, name };
    bx(a, .12, .02, b, 4.5, .22, bg); for (const [x0, x1] of [[a + .4, cx - 1.2], [cx + 1.2, b - .4]]) { bx(x0, .7, .2, x1, 2.7, .26, id === 12 ? '#8a5a34' : '#d8ecee'); bx((x0 + x1) / 2 - .05, .7, .2, (x0 + x1) / 2 + .05, 2.7, .28, ac); } bx(cx - 1, .12, .2, cx + 1, 2.7, .27, ac); bx(cx - .04, .12, .2, cx + .04, 2.7, .3, bg); bx(a, 2.8, .1, b, 2.95, 1.1, ac); const fz = zz(.3, 1.6); B.flat(cx - 1.1, fz[0], cx + 1.1, fz[1], .16, ac); const fm = new T.Mesh(B.build(), new T.MeshStandardMaterial({ vertexColors: true })); fm.castShadow = true; scene.add(fm);
    const sg = new T.Mesh(new T.PlaneGeometry(8.2, 1.4), new T.MeshBasicMaterial({ map: tex(canvas(1024, 175, g => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 175); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, 1004, 155); g.fillStyle = fg; g.font = `112px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 512, 92, 940); }), false) })); sg.position.set(cx, 3.72, Z + s * .24); sg.rotation.y = s > 0 ? 0 : Math.PI; scene.add(sg); }

  const std = o => new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, ...o });
  const mats = { glass: facade('glass', R), flat: facade('flat', R), home: facade('home', R), shop: shopMats(), sign: signMat() };
  const add = (b, m, cast = true) => { const o = new T.Mesh(b.build(), m); o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); return o; };
  const deco = o => std({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
  add(G, std(), false); add(M, deco(), false); add(MP, deco(), false); add(S, std({ side: T.DoubleSide }));
  for (const k in F) add(F[k], mats[k]); add(SH, mats.shop, false); add(SG, mats.sign);

  /* 樹木・街灯・信号 */
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), v3 = new T.Vector3(), s3 = new T.Vector3(), up = new T.Vector3(0, 1, 0), col = new T.Color();
  const inst = (g, m, n, cast = true) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = cast; o.frustumCulled = false; scene.add(o); return o; };
  const trunk = inst(new T.CylinderGeometry(.14, .22, 2.4, 5).translate(0, 1.2, 0), new T.MeshStandardMaterial({ color: '#76583e', roughness: 1 }), trees.length);
  const lf = new Builder(); lf.geo(new T.IcosahedronGeometry(1.5, 1), '#fff', 0, 3.4, 0); lf.geo(new T.IcosahedronGeometry(1.05, 1), '#e8f0d8', .8, 4.3, .3); lf.geo(new T.IcosahedronGeometry(.95, 1), '#d8e4c8', -.7, 4.1, -.5);
  const leaf = inst(lf.build(), std({ flatShading: true }), trees.length);
  trees.forEach(([x, z, s, h], i) => { m4.compose(v3.set(x, .1, z), q4.setFromAxisAngle(up, h * 6.28), s3.setScalar(s)); trunk.setMatrixAt(i, m4); leaf.setMatrixAt(i, m4); leaf.setColorAt(i, col.setHSL(.22 + h * .1, .42, .34 + h * .12)); });
  const lb = new Builder(); lb.geo(new T.CylinderGeometry(.07, .11, 6, 6), '#44565a', 0, 3, 0); lb.box(-.06, 5.9, 0, .06, 6.02, 1.9, '#44565a'); lb.box(-.17, 5.78, 1.2, .17, 5.92, 2.1, '#2f3c40');
  const lampPole = inst(lb.build(), std(), lamps.length);
  const bulbMat = new T.MeshBasicMaterial({ color: '#ffe2ad' }), bulb = inst(new T.BoxGeometry(.28, .06, .8).translate(0, 5.75, 1.65), bulbMat, lamps.length, false);
  const glowTex = tex(canvas(128, 128, g => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(.4, 'rgba(255,255,255,.35)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); }), false);
  const poolMat = new T.MeshBasicMaterial({ map: glowTex, color: '#ffbf70', transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const pool = inst(new T.PlaneGeometry(15, 15).rotateX(-Math.PI / 2).translate(0, .06, 2), poolMat, lamps.length, false);
  const setLamp = i => { const l = lamps[i], rot = Math.atan2(l.dx, l.dz); q4.setFromAxisAngle(up, rot);
    if (l.fall) { const t = new T.Quaternion().setFromAxisAngle(new T.Vector3(l.vz, 0, -l.vx), l.fall); q4.premultiply(t); }
    m4.compose(v3.set(l.x, .1, l.z), q4, s3.setScalar(1)); lampPole.setMatrixAt(i, m4); bulb.setMatrixAt(i, m4); if (l.fall) m4.makeScale(0, 0, 0); pool.setMatrixAt(i, m4);
    lampPole.instanceMatrix.needsUpdate = bulb.instanceMatrix.needsUpdate = pool.instanceMatrix.needsUpdate = true; };
  lamps.forEach((l, i) => setLamp(i));
  const sb = new Builder(); sb.geo(new T.CylinderGeometry(.09, .12, 5.6, 6), '#5b686b', 0, 2.8, 0); sb.box(0, 5.3, -.06, 5, 5.42, .06, '#5b686b'); sb.box(4, 4.95, -.2, 5.5, 5.55, .1, '#263034');
  const sigPole = inst(sb.build(), std(), signals.length), sigLight = inst(new T.CylinderGeometry(.19, .19, .42, 14).rotateX(Math.PI / 2).translate(0, 0, -.05), new T.MeshBasicMaterial(), signals.length, false);
  signals.forEach((s, i) => { // 進行方向 d に向かう車と向き合う (+z 面を -d へ)
    q4.setFromAxisAngle(up, Math.atan2(-s.dx, -s.dz)); m4.compose(v3.set(s.x, .1, s.z), q4, s3.setScalar(1)); sigPole.setMatrixAt(i, m4); sigLight.setMatrixAt(i, m4.multiply(new T.Matrix4().makeTranslation(4.75, 5.25, 0))); sigLight.setColorAt(i, col.set('#f00')); });
  sigPole.material.side = T.DoubleSide; [trunk, leaf, lampPole, bulb, pool, sigPole, sigLight].forEach(sift);
  // 観覧車の輪
  const wb = new Builder(); wb.geo(new T.TorusGeometry(19, .3, 6, 48), '#f3ead8', 0, 0, -1.4); wb.geo(new T.TorusGeometry(19, .3, 6, 48), '#f3ead8', 0, 0, 1.4);
  for (let q = 0; q < 12; q++) { const t = q / 12 * 6.283; wb.geo(new T.BoxGeometry(.18, 19, .18).translate(0, 9.5, 0).rotateZ(t), '#e8743a'); pick([1, 2, 3]); }
  const wheel = new T.Mesh(wb.build(), std({ emissive: '#ff9a60', emissiveIntensity: 0 })); wheel.position.set(line(5) + 36, 25, line(7) + 30); wheel.castShadow = true; scene.add(wheel);
  // 灯台の光と、塔の潮時計
  const beam = new T.Mesh(new T.CylinderGeometry(.5, 9, 130, 16, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 65), new T.MeshBasicMaterial({ color: '#ffe9b8', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.set(L.x, 26, L.z + 5); scene.add(beam);
  const lampTop = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 2.6, 12), new T.MeshBasicMaterial({ color: '#ffedc2' })); lampTop.position.set(L.x, 25.8, L.z + 5); scene.add(lampTop);
  const dialC = canvas(256, 256, () => {}), dialT = tex(dialC, false), dialM = new T.MeshBasicMaterial({ map: dialT });
  for (let q = 0; q < 4; q++) { const d = new T.Mesh(new T.CircleGeometry(4.2, 32), dialM), t = q * Math.PI / 2; d.position.set(line(3) + 36 + Math.sin(t) * 6.1, 49, line(3) + 36 + Math.cos(t) * 6.1); d.rotation.y = t; scene.add(d); }
  let dialAt = -1;

  const phase = (i, j, time) => { const t = (time + (i * 3 + j * 5)) % 22; return t < 9 ? 0 : t < 11 ? 1 : t < 20 ? 2 : 3; };
  let sigT = 0;
  return {
    lamps, mats, phase, wheel,
    knockLamp(l, vx, vz) { if (l.fall) return false; const s = Math.hypot(vx, vz) || 1; l.vx = vx / s; l.vz = vz / s; l.fall = .05; return true; },
    green(i, j, ax, time) { const p = phase(i, j, time); return ax ? p === 2 : p === 0; },
    update(dt, time, night, hour, tide) {
      lamps.forEach((l, i) => { if (l.fall && l.fall < 1.5) { l.fall = Math.min(1.5, l.fall + dt * (1 + l.fall * 4)); setLamp(i); } });
      if ((sigT -= dt) < 0) { sigT = .25; signals.forEach((s, i) => { const p = phase(s.i, s.j, time), a = s.ax ? [2, 3] : [0, 1]; sigLight.setColorAt(i, col.set(p === a[0] ? '#25e0a0' : p === a[1] ? '#ffc53a' : '#ff3b30')); }); sigLight.instanceColor.needsUpdate = true; }
      for (const k of ['glass', 'flat', 'home']) mats[k].emissiveIntensity = night * .95; mats.shop.emissiveIntensity = night * 1.1; mats.sign.emissiveIntensity = .12 + night * 1.1;
      poolMat.opacity = night * .55; bulbMat.color.set(night > .3 ? '#ffe2ad' : '#8b9494'); wheel.material.emissiveIntensity = night * .2;
      beam.material.opacity = night * .1; beam.rotation.y = time * .5;
      if (Math.abs(hour - dialAt) > .1) { dialAt = hour; const g = dialC.getContext('2d'); g.fillStyle = '#f8efda'; g.fillRect(0, 0, 256, 256); g.save(); g.translate(128, 128);
        g.fillStyle = '#1f7a80'; g.beginPath(); g.arc(0, 0, 100, .5 * Math.PI - ((tide + 5) / 3.8) * 2.4 - .3, .5 * Math.PI + ((tide + 5) / 3.8) * 2.4 + .3); g.fill();
        g.strokeStyle = '#3a2a22'; g.lineWidth = 6; for (let q = 0; q < 12; q++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, -112); g.lineTo(0, -96); g.stroke(); }
        for (const [t, l, w] of [[hour / 12, 60, 13], [hour, 90, 8]]) { g.save(); g.rotate(t * 6.2832); g.lineWidth = w; g.beginPath(); g.moveTo(0, 12); g.lineTo(0, -l); g.stroke(); g.restore(); } g.restore(); dialT.needsUpdate = true; }
    },
  };
}

/* ---------- 空と海 ---------- */
const KEY = [ // 太陽の高さ, 天頂, 地平, 太陽光, 強さ, 環境光
  [-.35, '#0b1838', '#2c4a74', '#9db8ff', .9, 1.9], [-.08, '#2b3a70', '#d9788a', '#c9a8d8', .8, 2], [.1, '#4a6fae', '#ffb27a', '#ffab6b', 3, 2],
  [.35, '#3f93cf', '#cfe6e6', '#ffe6bd', 3.9, 2.1], [1, '#2f86cc', '#c5e6ee', '#fff4de', 4.1, 2.2]].map(k => k.map((v, i) => i > 0 && i < 4 ? new T.Color(v) : v));
export function buildSky(scene, low) {
  const U = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sun: { value: new T.Vector3() }, sunC: { value: new T.Color() }, night: { value: 0 }, star: { value: 0 }, time: { value: 0 }, tide: { value: -3 }, cam: { value: new T.Vector3() } };
  const noise = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*ns(p);p=p*2.03+7.1;w*=.5;}return a;}`;
  const dome = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,hor,sun,sunC;uniform float night,time,star;varying vec3 d;${noise}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.7,h),.65));float s=max(dot(v,sun),0.);
    c+=sunC*(pow(s,8.)*.16+pow(s,900.)*4.);
    if(v.y>.02){vec2 q=v.xz/(v.y+.18);float n=smoothstep(.5,.85,fb(q*1.4+time*.004));c=mix(c,mix(sunC*.95+.12,hor*.7,night),n*.62*smoothstep(.02,.25,v.y));
    vec2 g=v.xz/(v.y+.4)*90.;float st=step(.988,h2(floor(g)))*smoothstep(.45,.0,length(fract(g)-.5));c+=st*star*(1.-n);}
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  const sea = new T.Mesh(new T.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, uniforms: U,
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform vec3 top,hor,sun,sunC;uniform float night,time,tide;varying vec3 w;${noise}
    float wv(vec2 p){return fb(p*.16+time*vec2(.09,.05))*1.3+fb(p*.5-time*vec2(.12,.17))*.5;}
    void main(){vec2 e=max(abs(w.xz)-${EDGE}.,0.);float s=length(e);float g=-min(s/60.,1.)*7.;if(w.x>430.){vec2 i=max(max(vec2(560.,-290.)-w.xz,w.xz-vec2(1200.,290.)),0.);float q=length(i);if(q<=0.)discard;g=max(g,-min(q/60.,1.)*7.);}if(w.x<-430.){vec2 i=max(max(vec2(-1780.,-460.)-w.xz,w.xz-vec2(-580.,460.)),0.);float q=length(i);if(q<=0.)discard;g=max(g,-min(q/60.,1.)*7.);}bool can=w.x>${CANAL.x0}.&&w.x<${CANAL.x1}.;if(can)g=min(g,-4.);
    if(s<=0.&&!can)discard;float dep=tide-g;if(dep<=0.)discard;
    vec3 V=cameraPosition-w;float D=length(V);V/=D;float k=1./(1.+D*.012);float a=wv(w.xz),b=wv(w.xz+vec2(.6,0.)),c=wv(w.xz+vec2(0.,.6));
    vec3 n=normalize(vec3((a-b)*k*1.1,1.,(a-c)*k*1.1));float f=.04+.96*pow(1.-max(dot(n,V),0.),4.);vec3 r=reflect(-V,n);
    float lit=mix(1.,.16,night);vec3 deep=vec3(.01,.16,.2)*lit,sh=vec3(.08,.42,.4)*lit;vec3 col=mix(sh,deep,smoothstep(0.,5.,dep));
    col=mix(col,mix(hor,top,smoothstep(0.,.6,abs(r.y))),clamp(f,0.,.85));col+=sunC*pow(max(dot(r,sun),0.),180.)*1.6;
    float fm=smoothstep(.75,.0,dep+sin(time*.9+w.x*.05+w.z*.04)*.22)*smoothstep(.3,.62,fb(w.xz*.7+time*.12)+.12);col=mix(col,vec3(.95)*mix(1.,.35,night),fm);
    col=mix(col,hor,smoothstep(150.,760.,D));gl_FragColor=vec4(col,mix(.55,.96,smoothstep(0.,2.6,dep))+fm*.4);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  sea.renderOrder = 1; scene.add(sea);
  const sun = new T.DirectionalLight(0xffffff, 3), hemi = new T.HemisphereLight(0xffffff, 0x8a7a68, 1); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(low ? 1024 : 2048); const c = sun.shadow.camera, R = low ? 55 : 80; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 420; sun.shadow.normalBias = .06; sun.shadow.bias = -.0004;
  scene.add(sun, sun.target, hemi); scene.fog = new T.Fog(0xffffff, 130, low ? 520 : 720);
  const dir = new T.Vector3(), f = new T.Vector3();
  return { sea, sun, hemi, dome, haze: 0, hor: U.hor.value, U,
    update(hour, tide, time, cam, focus) {
      const e = Math.sin((hour - 6) / 12 * Math.PI), az = (hour - 6) / 12 * Math.PI; dir.set(Math.cos(az), 0, .45).normalize().multiplyScalar(Math.sqrt(1 - e * e * .92)); dir.y = e; dir.normalize();
      let i = 0; while (i < KEY.length - 2 && e > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], t = clamp((e - a[0]) / (b[0] - a[0]), 0, 1), mix = (q, o) => o.copy(a[q]).lerp(b[q], t);
      mix(1, U.top.value); mix(2, U.hor.value); mix(3, U.sunC.value); const night = clamp(.55 - e * 4, 0, 1); U.night.value = night; U.time.value = time; U.tide.value = tide;
      U.sun.value.copy(dir); const moon = e < -.04; if (moon) { dir.set(-dir.x, Math.abs(dir.y) + .3, .4).normalize(); U.sun.value.copy(dir); }
      const l = f.copy(dir); l.y = Math.max(l.y, .16); l.normalize();
      sun.color.copy(U.sunC.value); sun.intensity = lerp(a[4], b[4], t) * clamp(Math.abs(e + .04) * 12, .15, 1); hemi.intensity = lerp(a[5], b[5], t); hemi.color.copy(U.hor.value).lerp(U.top.value, .25).lerp(_c.set('#fff'), .3);
      const q = R * 2 / sun.shadow.mapSize.x * 4, fx = Math.round(focus.x / q) * q, fz = Math.round(focus.z / q) * q; const fy = Math.round(Math.max(0, focus.y || 0) / 4) * 4; sun.target.position.set(fx, fy, fz); sun.position.set(fx + l.x * 200, fy + l.y * 200, fz + l.z * 200);
      if (this.haze > .01) { const k = this.haze; U.hor.value.lerp(_c.set(night > .5 ? '#5d6c7c' : '#c3ccd0'), k * .62); U.top.value.lerp(U.hor.value, k * .9); }
      U.star.value = night * (1 - this.haze);
      scene.fog.color.copy(U.hor.value); dome.position.set(cam.x, Math.max(0, cam.y - 20), cam.z); sea.position.set(cam.x, tide, cam.z); return night;
    } };
}
