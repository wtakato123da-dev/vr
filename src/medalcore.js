// 大型メダル台「潮騒コンボ」の中身: メダルと玉の物理、スロット、羅針盤の抽選、二枚のビンゴ、灯台のぼり、三つのジャックポット。絵は medal.js
// 長さの単位はメダルの半径。x 左右、y 高さ、z 手前が正
export const FW = 15, BACK = -10, EDGE = 13, WALL = 8.5, UP = 1.8, TH = .3, BR = 2, STROKE = 2.6, GATE = 4.6, NOZ = 6.4, NZ = -7.4, H = 1 / 60;
const TAU = Math.PI * 2, G = 95, S2 = 1.7 * 1.7, { abs, sqrt, min, max, round, sin, cos, floor } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// 玉は五種類。落とすと、色ごとにちがう遊びが始まる
export const BALL = {
  shio: { n: '潮玉', m: '潮', c: '#ffbe12', d: '羅針盤で数字を引いて「大漁ビンゴ」。そろうとメダルが降る' },
  nami: { n: '波玉', m: '波', c: '#1f86ff', d: '羅針盤で数字を引いて「玉ビンゴ」。そろうと玉が増える' },
  tomo: { n: '灯玉', m: '灯', c: '#ff3326', d: '「灯台のぼり」。終わりを引くまで上がり、七階でJPチャンス' },
  tsuki: { n: '月玉', m: '月', c: '#dff4ff', d: '引いた数字と、そのとなりの数字が、両方のビンゴで開く' },
  niji: { n: '虹玉', m: '虹', c: '#ff7ad9', d: 'まっすぐJPチャンスへ' } };
export const BASE = [120, 300, 800], JPN = ['小潮JP', '中潮JP', '大潮JP'], FLOOR = [0, 10, 20, 35, 55, 80, 120], ODDS0 = 40;
// 抽選盤のポケット
export const NUM = ['JP', 1, 6, 3, 8, 5, 2, 7, 4, 9], CLIMB = [1, 2, '終', 1, 1, 3, '終', 1, 2, '終'], GRAND = ['大潮', 30, 'shio', '小潮', 50, 'nami', '中潮', 30, 'tsuki', '小潮', 50, 'tomo'];
// スロット: 絵柄と、そろう確率。大漁タイムのあいだは FEVER 倍
export const SYM = ['seven', 'shio', 'nami', 'tomo', 'ikari', 'sakana', 'kai'], RATE = [1 / 150, 1 / 34, 1 / 60, 1 / 85, 1 / 90, 1 / 38, 1 / 16], FEVER = 3, WIN = { ikari: 40, sakana: 15, kai: 6, seven: 50 }, KEEP = 8, PER = 3; // START を PER 枚通すと 1 回まわる
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const lines = m => LINES.filter(l => l.every(i => m >> i & 1));
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/* ---------- 抽選盤: 本物の玉のように、ふちを回って、ポケットに落ちる ---------- */
export const DISH = { R: 9.4, O: 7.5, I: 4.7, b: .85, stud: 7.95 };
export class Dish {
  constructor(L, R = Math.random, v0 = 23) { this.L = L; this.n = L.length; this.R = R; this.a = R() * TAU; const t = R() * TAU, v = v0 + R() * 8; this.x = cos(t) * DISH.R; this.z = sin(t) * DISH.R; this.vx = -sin(t) * v; this.vz = cos(t) * v; this.y = 0; this.vy = 0; this.t = 0; this.rest = 0; this.i = -1; this.hit = 0; }
  get at() { return floor((((Math.atan2(this.z, this.x) - this.a) % TAU + TAU) % TAU) / TAU * this.n) % this.n; }
  step(h) {
    this.t += h; const w = -.5; this.a += w * h; let r = Math.hypot(this.x, this.z) || .01, ux = this.x / r, uz = this.z / r; const D = DISH;
    if (this.i >= 0) { const k = this.a + (this.i + .5) / this.n * TAU, q = 1 - Math.exp(-9 * h); this.x += (cos(k) * 6 - this.x) * q; this.z += (sin(k) * 6 - this.z) * q; this.y = 0; return false; }
    let f = 0, drag = .17; if (r > D.O) f = -17; else if (r > D.I) { f = -10 * (r - 6); drag = 1.5; } else f = 26;
    this.vx += ux * f * h; this.vz += uz * f * h;
    if (r > D.O || this.y > .1) { const k = Math.exp(-drag * h); this.vx *= k; this.vz *= k; } else { const k = Math.exp(-drag * h), wx = -uz * r * w, wz = ux * r * w; this.vx = wx + (this.vx - wx) * k; this.vz = wz + (this.vz - wz) * k; }
    if (this.y > 0 || this.vy > 0) { this.vy -= 42 * h; this.y += this.vy * h; if (this.y <= 0) { this.y = 0; this.vy = 0; } }
    this.x += this.vx * h; this.z += this.vz * h; r = Math.hypot(this.x, this.z) || .01; ux = this.x / r; uz = this.z / r;
    if (r > D.R) { this.x = ux * D.R; this.z = uz * D.R; const n = this.vx * ux + this.vz * uz; if (n > 0) { this.vx -= ux * n * 1.3; this.vz -= uz * n * 1.3; } }
    if (this.y < .5) for (let i = 0; i < 6; i++) { const k = i / 6 * TAU + .3, dx = this.x - cos(k) * D.stud, dz = this.z - sin(k) * D.stud, d = Math.hypot(dx, dz); if (d < 1.15 && d > .01) { const nx = dx / d, nz = dz / d, n = this.vx * nx + this.vz * nz; this.x += nx * (1.15 - d); this.z += nz * (1.15 - d); if (n < 0) { this.vx -= nx * n * 1.65; this.vz -= nz * n * 1.65; if (n < -2) this.hit = 1; } } }
    if (r < D.O && r > D.I - .2 && this.y < .6) { // しきり
      const th = Math.atan2(this.z, this.x), s = TAU / this.n, q = (((th - this.a) % TAU) + TAU) % TAU, near = round(q / s), off = (q - near * s) * r; if (abs(off) < .9) { const sg = off < 0 ? -1 : 1, tx = -uz, tz = ux, vt = this.vx * tx + this.vz * tz - w * r; if (vt * sg < 0) { if (abs(vt) > 6) { this.vy = 7; this.y = .02; this.vx -= tx * vt * .3; this.vz -= tz * vt * .3; this.hit = 1; } else { this.vx -= tx * vt * 1.5; this.vz -= tz * vt * 1.5; if (abs(vt) > 1.2) this.hit = 1; } } if (abs(vt) <= 6) { const p = (sg * .9 - off) * .5; this.x += tx * p; this.z += tz * p; } } }
    const rvx = this.vx + uz * r * w, rvz = this.vz - ux * r * w; this.rest = r < D.O && r > D.I && this.y < .05 && rvx * rvx + rvz * rvz < .6 ? this.rest + h : 0;
    if (this.rest > .3 || this.t > 16) { this.i = this.at; return true; } return false;
  }
}

const disc = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0, mx: 0, mz: 0, ox: 0, oz: 0, rx: 0, rz: 0, wx: 0, wz: 0, a: 0, air: 1, g: 0, hv: 1 });
export class Sea {
  constructor(s, R = Math.random, cap = 380) {
    this.s = s; this.R = R; this.cap = cap; s.medal ||= 0; const mix = () => { const a = [1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 8; i > 0; i--) { const j = floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; this.mix = mix;
    const m = this.m = s.mdl ||= { jp: [max(BASE[0], round(s.medalJP || 0)), BASE[1], max(BASE[2], round(s.medalGold || 0))], red: 0, blue: 0, rc: mix(), bc: mix(), odds: ODDS0, n: { ball: 0, bingo: 0, jp: 0, best: 0 } }; delete s.medalJP; delete s.medalGold; delete s.lit;
    this.coins = []; this.balls = []; this.ev = []; this.t = 0; this.pz = 0; this.dp = 0; this.due = 0; this.won = 0; this.q = 0; this.lamp = 0; this.spin = null; this.reels = [6, 4, 5]; this.fever = 0; this.st = null; this.bq = []; this.out = []; this.rain = 0; this.lack = 0; this.acc = 0; this.pair = new Int16Array(12000); this.head = new Int16Array(16 * 16); this.next = new Int16Array(900);
    [this.q, this.lamp, this.fever] = m.k || [0, 0, 0]; if (lines(m.red).length) { m.red = 0; m.odds = ODDS0; } if (lines(m.blue).length) m.blue = 0; if (m.f) this.unpack(m.f, m.b || []); else this.seed();
  }
  say(k, v) { this.ev.push([k, v]); }
  /* ---- 台の上 ---- */
  seed() { const R = this.R; for (let l = 0; l < 3; l++) for (const [y, z0, z1] of [[0, 3.8, 12.4], [UP, -8.9, -.2]]) for (let z = z0, r = 0; z <= z1; z += 1.76, r++) for (let x = -13.9 + (r % 2); x < 14; x += 2.02) if (R() < [1, .8, .35][l]) this.coins.push(disc(x + R() * .1, y + l * TH, z + R() * .1 - l * .5)); for (const [k, x, z] of [['shio', -5, 7.4], ['nami', 5.5, 6.2], ['tomo', 0, -3]]) this.ball(k, x, z, z > 0 ? 3 : 5); for (const c of this.coins) { c.a = R() * 6; c.air = 0; } const w = this.s.medal; for (let i = 0; i < 260; i++) this.phys(H); this.s.medal = w; this.ev.length = 0; this.bq.length = 0; if (!this.balls.length) this.ball('shio', 0, 5, 3); }
  pack() { let f = ''; for (const c of this.coins) { if (c.y < -.2 || c.y > 9) continue; const v = [clamp(round((c.x + FW) / (2 * FW) * 511), 0, 511), clamp(round((c.z - BACK) / (EDGE + 1 - BACK) * 511), 0, 511), clamp(round(c.y / TH), 0, 63)], n = v[0] * 32768 + v[1] * 64 + v[2]; f += A64[n >> 18 & 63] + A64[n >> 12 & 63] + A64[n >> 6 & 63] + A64[n & 63]; } this.m.f = f; this.m.b = this.balls.filter(b => b.y > 0).map(b => [b.k, round(b.x * 10) / 10, round(b.z * 10) / 10]); this.m.due = round(this.due + this.out.reduce((a, o) => a + o.n, 0)); const s = this.st; this.m.q = [...this.bq]; if (s && !/show/.test(s.ph) || s?.next === 'jp') this.m.q.unshift(s.ph === 'grand' || s.ph === 'jroll' || s.next === 'jp' ? 'niji' : s.k); this.m.k = [this.q, this.lamp, round(this.fever)]; }
  unpack(f, b) { this.coins.length = 0; for (let i = 0; i + 3 < f.length; i += 4) { let n = 0; for (let j = 0; j < 4; j++) n = n * 64 + max(0, A64.indexOf(f[i + j])); const c = disc((n >> 15 & 511) / 511 * 2 * FW - FW, (n & 63) * TH, (n >> 6 & 511) / 511 * (EDGE + 1 - BACK) + BACK); c.a = this.R() * 6; c.air = 0; this.coins.push(c); } for (const [k, x, z] of b) if (BALL[k]) this.ball(k, x, z, 6); this.due = this.m.due || 0; this.won = this.due; for (const k of this.m.q || []) if (BALL[k]) this.bq.push(k); }
  ball(k, x = (this.R() - .5) * 21, z = -7.4, y = 11) { const b = disc(x, y, z); b.k = k; b.vz = z < -7 ? 3 : 0; b.rot = 0; b.qx = this.R(); b.qy = this.R(); b.qz = this.R(); b.qw = 1; this.balls.push(b); this.say('born', k); return b; }
  aim(k) { return (k - 1) * 9 + sin(this.t * 1.05 + k * 2.1) * 2.6; }
  insert(x) { const s = this.s, m = this.m; if (s.medal < 1) return false; s.medal--; m.jp[0] += .05; m.jp[1] += .05; m.jp[2] += .1; const c = disc(clamp(x, -13.6, 13.6) + (this.R() - .5) * .5, NOZ, NZ + (this.R() - .5) * .3); c.vx = (this.R() - .5) * 2; c.vy = -4; c.rx = Math.PI / 2; c.wx = 9 * (this.R() - .5); c.wz = 3 * (this.R() - .5); c.a = this.R() * 6; c.g = 1; this.coins.push(c); this.say('in'); return true; }
  pay(n, why) { n = round(n); this.due += n; this.won = max(this.won, 0) + n; while (this.due > 110 && this.out.length < 8) { this.due -= 70; this.out.push({ n: 70, w: .5 }); } this.say('pay', [n, why]); }
  drop() { const R = this.R, c = disc((R() - .5) * 26, 19 + R() * 6, -1.5 + R() * 11); c.vy = -8; c.vx = (R() - .5) * 2; c.rx = R() * 6; c.rz = R() * 6; c.wx = (R() - .5) * 18; c.wz = (R() - .5) * 18; c.a = R() * 6; this.coins.push(c); }
  tower() { const R = this.R, x0 = (R() - .5) * 18, z0 = 5.6 + R() * 2.6; for (let i = 0; i < 7; i++) { const a = i / 6 * TAU, x = x0 + (i < 6 ? cos(a) * 2.03 : 0), z = z0 + (i < 6 ? sin(a) * 2.03 : 0); for (let j = 0; j < 10; j++) { const c = disc(clamp(x, -13.9, 13.9) + (R() - .5) * .08, 15 + j * (TH + .01), z + (R() - .5) * .08); c.vy = -10; c.a = R() * 6; this.coins.push(c); } } this.say('tower'); }
  phys(h) {
    this.t += h; const C = this.coins, p0 = this.pz, pz = this.pz = STROKE * sin(this.t * 1.7), dp = pz - p0, { head, next, pair } = this; let np = 0; this.dp = dp;
    for (let i = 1; i < C.length; i++) { const c = C[i]; let j = i - 1; if (C[j].y <= c.y) continue; while (j >= 0 && C[j].y > c.y) { C[j + 1] = C[j]; j--; } C[j + 1] = c; }
    head.fill(-1);
    for (let i = 0; i < C.length; i++) {
      const c = C[i]; c.ox = c.x; c.oz = c.z; const cx = clamp(floor((c.x + 16) / 2.1), 0, 15), cz = clamp(floor((c.z + 11) / 2.1), 0, 15);
      const fl = c.z < pz && c.y > UP - .2 ? UP : c.z < EDGE && abs(c.x) < FW && c.y > -.2 ? 0 : -99; let top = fl, n = 0, sx = 0, sz = 0, vx = 0, vz = 0, air = 0, vy = 0;
      for (let a = max(0, cx - 1); a <= min(15, cx + 1); a++) for (let b = max(0, cz - 1); b <= min(15, cz + 1); b++) for (let j = head[a * 16 + b]; j >= 0; j = next[j]) { const o = C[j], dy = c.y - o.y, dx = o.x - c.x, dz = o.z - c.z, d = dx * dx + dz * dz; if (d > 4.3) continue; if (dy < TH * .55) { if (np < 11990 && dy > -TH * .55) { pair[np++] = i; pair[np++] = j; } } else if (d < S2) { const t = o.y + TH; if (t > top + .1) { top = t; n = 0; sx = sz = vx = vz = 0; } if (t > top - .1 && top > fl + .05) { n++; sx += dx; sz += dz; vx += o.mx; vz += o.mz; air = o.air; vy = o.vy; } } }
      if (c.y > top + .002) { c.vy -= G * h; c.y += c.vy * h; c.x += c.vx * h; c.z += c.vz * h; if (!c.air && top < c.y - TH * .6) { c.air = 1; c.wx = 5 + this.R() * 5; c.wz = (this.R() - .5) * 4; c.vz += 1.5; if (abs(c.x) > FW - .2 && c.z > WALL) { c.wz = c.x > 0 ? -7 : 7; c.wx = 0; c.vx = c.x > 0 ? 2.5 : -2.5; c.vz = 0; } } }
      if (c.g && c.y < GATE) { c.g = 0; for (let k = 0; k < 3; k++) if (abs(c.x - this.aim(k)) < 1.5) { this.say('gate', k); if (this.q < KEEP && ++this.lamp >= PER) { this.lamp = 0; this.q++; } break; } }
      if (c.y <= top + .002) { if (top - c.y > TH * .5) c.y += min(top - c.y, 7 * h); else c.y = top; if (c.air && c.vy < -7 && !(n && air)) { this.say('land', c.vy); c.vy *= -.16; c.y += .01; } else { c.vy = n && air ? vy : 0; if (!(n && air)) { c.air = 0; c.vx = c.vz = 0; } } }
      if (!c.air) { const k = .28; c.rx += (round(c.rx / Math.PI) * Math.PI - c.rx) * k; c.rz += (round(c.rz / Math.PI) * Math.PI - c.rz) * k; if (n) { c.x += vx / n * .97; c.z += vz / n * .97; sx /= 2 * n; sz /= 2 * n; const o = sqrt(sx * sx + sz * sz); if (o > .5) { c.x -= sx / o * 1.6 * h; c.z -= sz / o * 1.6 * h; c.rx -= sz / o * .1; c.rz += sx / o * .1; } } else if (top === UP) c.z += dp; } else { c.rx += c.wx * h; c.rz += c.wz * h; }
      c.hv = c.y < .1 && c.z > EDGE - 1.6 && c.z < EDGE ? 9 : 1; const q = cx * 16 + cz; next[i] = head[q]; head[q] = i;
    }
    const B = this.balls; for (const b of B) { b.ox = b.x; b.oz = b.z; let top = b.z < pz && b.y > UP + 1 ? UP + BR : b.z < EDGE && b.y > 0 ? BR : -99, on = top === UP + BR ? 2 : 0, d0 = 9, o = null; for (const c of C) { const dx = b.x - c.x, dz = b.z - c.z, d = dx * dx + dz * dz; if (d < 1.1 && c.y < b.y - BR * .6 && !c.air) { const t = c.y + TH + BR; if (t > top + .02) { top = t; on = 1; o = c; d0 = d; } else if (t > top - .1 && d < d0) { o = c; d0 = d; } } }
      if (b.z > pz && b.z < pz + BR && b.y > UP) { const e = b.z - pz, t = UP + sqrt(BR * BR - e * e); if (t > top && b.y > t - .4) { top = t; b.vz += 14 * h; on = 3; } }
      if (b.z > EDGE && b.y > 0 && b.z < EDGE + BR) { const e = b.z - EDGE; top = max(top, sqrt(BR * BR - e * e) + 0); b.vz += 22 * h; on = 3; }
      if (b.y > top + .01) { b.vy -= G * h; b.y += b.vy * h; b.air = 1; if (b.y < top) { b.y = top; if (b.vy < -8) this.say('thud', -b.vy / 40); b.vy *= b.vy < -8 ? -.3 : 0; } } else { b.y += (top - b.y) * .4; b.vy = 0; b.air = 0; }
      if (on === 1 && o) { b.x += o.mx; b.z += o.mz; const q = sqrt(d0); if (q > .3) { b.vx += (b.x - o.x) / q * 9 * h; b.vz += (b.z - o.z) / q * 9 * h; } } else if (on === 2) b.z += dp;
      b.x += b.vx * h; b.z += b.vz * h; const k = Math.exp(-(b.air ? .3 : 3.2) * h); b.vx *= k; b.vz *= k; }
    const near = B.map(b => { const L = []; for (const c of C) if (abs(c.x - b.x) < 3.3 && abs(c.z - b.z) < 3.3 && abs(c.y + .15 - b.y) < BR) L.push(c); return L; });
    const wall = c => { const lim = FW - 1; if (c.z < WALL || c.y > 2.5) { if (c.x > lim) { c.x = lim; if (c.vx > 0) c.vx *= -.3; } else if (c.x < -lim) { c.x = -lim; if (c.vx < 0) c.vx *= -.3; } } if (c.z < BACK + 1) c.z = BACK + 1; if (c.y < UP - .12 && c.z < pz + 1 && c.y > -1) c.z = pz + 1; };
    for (let it = 0; it < 5; it++) {
      for (let i = 0; i < np; i += 2) { const a = C[pair[i]], b = C[pair[i + 1]], dx = a.x - b.x, dz = a.z - b.z, d = dx * dx + dz * dz; if (d >= 4) continue; if (d < .001) { a.x += .05 * (this.R() - .5); a.z += .05; continue; } const l = sqrt(d), p = (2 - l) / l, u = a.hv, v = b.hv, k = v / (u + v), q = u / (u + v); a.x += dx * p * k; a.z += dz * p * k; b.x -= dx * p * q; b.z -= dz * p * q; }
      // 手前のふちは少し高い。下の段のメダルは、たやすくは越えられない
      for (let i = 0; i < B.length; i++) { const b = B[i]; if (b.y > -1) for (const c of near[i]) { const dy = c.y + .15 - b.y, r = sqrt(max(0, BR * BR - dy * dy)) + .96, dx = c.x - b.x, dz = c.z - b.z, d = dx * dx + dz * dz; if (d < r * r && d > .0001) { const l = sqrt(d), p = (r - l) / l; c.x += dx * p * .72; c.z += dz * p * .72; b.x -= dx * p * .28; b.z -= dz * p * .28; } }
        for (let j = i + 1; j < B.length; j++) { const o = B[j], dx = b.x - o.x, dz = b.z - o.z, dy = b.y - o.y, d = dx * dx + dz * dz, r = 4 * BR * BR - dy * dy; if (r > 0 && d < r && d > .0001) { const l = sqrt(d), p = (sqrt(r) - l) / l * .5; b.x += dx * p; b.z += dz * p; o.x -= dx * p; o.z -= dz * p; } }
        const lim = FW - BR; if (b.x > lim) { b.x = lim; b.vx = min(0, b.vx); } else if (b.x < -lim) { b.x = -lim; b.vx = max(0, b.vx); } if (b.z < BACK + BR) { b.z = BACK + BR; b.vz = max(0, b.vz); } const e = b.y > UP ? sqrt(max(0, BR * BR - (b.y - UP) ** 2)) : BR; if (b.y < UP + BR - .15 && b.y > 0 && b.z < pz + e) b.z = pz + e; }
      for (let i = 0; i < C.length; i++) { const c = C[i]; if (c.y > -1) wall(c); }
    }
    // 押し合って重なったら、うしろのメダルが上へ乗り上げる
    for (let i = 0; i < np; i += 2) { const a = C[pair[i]], b = C[pair[i + 1]]; if (a.air || b.air || a.y < -.1) continue; const dx = a.x - b.x, dz = a.z - b.z; if (dx * dx + dz * dz < 3) { const c = a.z < b.z ? a : b; if (c.y < 1.5 || c.z > pz + 1) c.y += TH * .62; } }
    for (let i = C.length - 1; i >= 0; i--) { const c = C[i]; c.mx = clamp(c.x - c.ox, -.2, .2); c.mz = clamp(c.z - c.oz, -.2, .2); if (c.y < -5) { if (c.z > EDGE - .6 && abs(c.x) < FW + .2) { this.s.medal++; this.say('get', c.x); } else this.say('lose', c.x); C.splice(i, 1); } }
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; b.mx = b.x - b.ox; b.mz = b.z - b.oz - (b.z < pz && b.y > UP + 1 ? dp : 0); if (b.y < -6) { B.splice(i, 1); this.bq.push(b.k); this.m.n.ball++; this.say('ball', b.k); } }
  }
  /* ---- 進み ---- */
  step(dt) { this.acc = min(this.acc + dt, .07); while (this.acc >= H) { this.acc -= H; this.tick(H); } }
  tick(h) {
    this.phys(h); const R = this.R; this.fever = max(0, this.fever - (this.st ? 0 : h));
    if (this.out.length && this.coins.length < this.cap - 40) { const o = this.out[0]; if ((o.w -= h) < 0) { this.out.shift(); this.tower(); this.won -= 70; } }
    if (this.due > 0 && this.coins.length < this.cap && (this.rain -= h) < 0) { this.rain = this.due > 40 ? .035 : .06; this.due--; this.won--; this.drop(); } if (this.due <= 0 && !this.out.length) this.won = 0;
    if (!this.balls.length && !this.bq.length && !this.st) { if ((this.lack += h) > 9) { this.lack = 0; this.ball('shio'); this.say('help'); } } else this.lack = 0;
    if (this.st) return this.stage(h); if (this.bq.length && !this.spin && (this.wait = (this.wait || 0) + h) > .9) { this.wait = 0; return this.start(this.bq.shift()); }
    if (!this.spin && this.q > 0 && !this.bq.length) this.roll(); if (this.spin) { const p = this.spin; p.t += h; for (let i = 0; i < 3; i++) if (!p.s[i] && p.t > p.e[i]) { p.s[i] = 1; this.reels[[0, 2, 1][i]] = p.r[i]; this.say('stop', i); if (i === 1 && p.reach) this.say('reach', p.r[0]); } if (p.t > p.e[2] + (p.hit ? .7 : .12)) { this.spin = null; if (p.hit) this.prize(SYM[p.r[0]]); } }
  }
  roll() { this.q--; const R = this.R; let u = R(), hit = -1; for (let i = 0; i < 7 && hit < 0; i++) if ((u -= RATE[i] * (this.fever && i ? FEVER : 1)) < 0) hit = i; let r; const any = () => floor(R() * 7); if (hit >= 0) r = [hit, hit, hit]; else { r = [any(), any(), any()]; if (R() < .1) r[1] = r[0]; if (r[0] === r[1] && r[1] === r[2]) r[2] = (r[2] + 1 + floor(R() * 6)) % 7; } const reach = r[0] === r[1], big = reach && r[0] < 4, fast = this.q > 3; this.spin = { t: 0, r, hit: hit >= 0, reach, s: [0, 0, 0], e: reach ? [.45, .8, big ? 2.5 : 1.6] : fast ? [.35, .5, .7] : [.5, .75, 1.05] }; this.say('spin'); }
  prize(k) { this.say('hit', k); if (BALL[k]) return this.ball(k); this.pay(WIN[k], k); if (k === 'seven') { this.fever = 45; this.ball('tsuki'); this.say('fever'); } }
  // 玉が落ちた: 抽選の場面へ
  start(k) { this.st = { k, t: 0, ph: 'in', f: 1, d: null }; this.say('stage', k); if (k === 'niji') this.st.ph = 'grand'; }
  stage(h) {
    const s = this.st; s.t += h; if (s.ph === 'in' && s.t > 1.1) { s.ph = 'roll'; s.t = 0; s.d = new Dish(s.k === 'tomo' ? CLIMB : NUM, this.R, s.f > 1 ? 11 : 20); s.res = null; this.say('roll', s.k); }
    if (s.ph === 'grand' && s.t > 1.8) { s.ph = 'jroll'; s.t = 0; s.d = new Dish(GRAND, this.R); s.res = null; this.say('jroll'); }
    if (s.d) { if (s.d.step(h)) { s.t = 0; const v = s.d.L[s.d.i]; if (s.ph === 'roll') { s.ph = 'show'; this.draw1(s, v); } else if (s.ph === 'jroll') { s.ph = 'jshow'; this.grand(s, v); } } else if (s.d.hit) { s.d.hit = 0; this.say('pin'); } }
    if (s.ph === 'show' && s.t > (s.line?.length ? 3.2 : 1.9)) { this.clear(s); if (s.next === 'jp') { s.ph = 'grand'; s.t = 0; s.d = null; this.say('chance'); } else if (s.next === 'again') { s.ph = 'in'; s.t = .7; s.next = null; } else this.end(); }
    if (s.ph === 'jshow' && s.t > 3.6) this.end();
  }
  end() { this.st = null; this.say('back'); this.say('save'); }
  clear(s) { const m = this.m; if (s.line?.length) { if (s.card === 'red') { m.red = 0; m.odds = ODDS0; m.rc = this.mix(); } else { m.blue = 0; m.bc = this.mix(); } } if (s.line2) { m.blue = 0; m.bc = this.mix(); } s.line = s.line2 = null; }
  draw1(s, v) {
    const m = this.m; if (s.k === 'tomo') { if (v === '終') { s.res = `${s.f}階で おわり`; this.pay(FLOOR[s.f], 'tomo'); s.next = null; } else { s.f = min(7, s.f + v); s.res = s.f > 6 ? '七階 到達!' : `${v}階 のぼった!`; s.next = s.f > 6 ? 'jp' : 'again'; } return this.say('res', s.res); }
    if (v === 'JP') { s.res = 'JPチャンス!'; s.next = 'jp'; return this.say('res', s.res); }
    s.next = null; s.num = s.k === 'tsuki' ? [v, v % 9 + 1] : [v]; const open = (card, mask) => { let m2 = mask, dup = 0; for (const n of s.num) { const b = 1 << card.indexOf(n); if (m2 & b) dup++; m2 |= b; } return [m2, dup]; };
    let pay = 0; const red = () => { const [q, d] = open(m.rc, m.red); m.red = q; if (d) { m.odds += 10 * d; s.up = 1; } const L = lines(q); if (L.length) { s.line = L; s.card = 'red'; pay += L.length * m.odds; m.n.bingo++; s.res = `大漁ビンゴ! ${L.length}列 × ${m.odds}枚`; } return d; }, blue = () => { const [q, d] = open(m.bc, m.blue); m.blue = q; const L = lines(q); if (L.length) { m.n.bingo++; if (s.line) s.line2 = L; else { s.line = L; s.card = 'blue'; } const g = L.length > 2 ? ['niji'] : L.length > 1 ? ['tsuki', 'shio'] : ['shio', 'shio']; for (const k of g) this.ball(k); s.res = (s.res ? `${s.res} + ` : '玉ビンゴ! ') + (g[0] === g[1] ? `${BALL[g[0]].n} 2つ` : g.map(k => BALL[k].n).join('と')); } return d; };
    s.up = 0; s.res = ''; let dup = 0; if (s.k !== 'nami') dup += red(); if (s.k !== 'shio') dup += blue(); if (!s.line) { pay += dup && s.k === 'nami' ? 12 : 5; s.res = dup ? s.k === 'nami' ? 'もう開いている ・ 12枚' : 'もう開いている ・ 倍率アップ!' : `${s.num.join('と')}が 開いた!`; } if (pay) this.pay(pay, 'bingo'); this.say('res', s.res); if (s.line) this.say('bingo', s.line.length);
  }
  grand(s, v) { const m = this.m, i = ['小潮', '中潮', '大潮'].indexOf(v); if (i >= 0) { const n = round(m.jp[i]); m.jp[i] = BASE[i]; m.n.jp++; if (i === 2) m.n.big = (m.n.big || 0) + 1; m.n.best = max(m.n.best, n); s.jp = i; s.res = `${JPN[i]}  ${n}枚!!`; this.pay(n, 'jp'); this.say('jackpot', [i, n]); } else if (BALL[v]) { const k = v === 'shio' ? 2 : 1; for (let j = 0; j < k; j++) this.ball(v); s.res = `${BALL[v].n} ${k}つ!`; } else { s.res = `${v}枚!`; this.pay(v, 'grand'); } this.say('res', s.res); }
}
