// 遊技場「パーラー満潮」の台の中身。画面に依存しないので node だけで出玉率を測れる (tests/parlor.mjs)
// スロット「潮まわり」: 回す瞬間に役を抽選し、止めた位置から最大 4 コマ滑って揃う
export const KAI = 0, SAKANA = 1, NAMI = 2, TOU = 3, MICHI = 4, UKI = 5; // 貝 魚 波 灯台 満月 浮き玉(はずれ)
const S0 = [KAI, MICHI, SAKANA, TOU, NAMI, KAI, UKI, SAKANA, UKI, NAMI, KAI, UKI, SAKANA, TOU];
export const STRIPS = [S0, [...S0].reverse(), [...S0.slice(6), ...S0.slice(0, 6)]], LEN = S0.length;
export const PAY = [3, 6, 12, 50, 130, 0], BET = 3;
const ODDS = [[KAI, 1 / 8], [SAKANA, 1 / 9], [NAMI, 1 / 25]];
const mod = i => ((i % LEN) + LEN) % LEN;
export class Slot {
  constructor(rand = Math.random) { this.rand = rand; this.pos = [0, 4, 9]; this.stopAt = [null, null, null]; this.n = 3; this.flag = -1; this.stock = -1; this.credit = 0; this.win = 0; this.high = false; this.cool = 0; }
  get spinning() { return this.n < 3; }
  spin() {
    if (this.spinning || this.cool > 0 || this.credit < BET) return false; this.credit -= BET; this.win = 0; this.n = 0; this.stopAt = [null, null, null]; this.cool = .35;
    if (this.stock < 0) { const k = this.high ? 1.15 : 1, r = this.rand(); if (r < k / 140) this.stock = MICHI; else if (r < k / 140 + k / 75) this.stock = TOU; } // 当たりは揃うまで持ち越す
    this.flag = -1; let r = this.rand(); for (const [s, p] of ODDS) if ((r -= p) < 0) { this.flag = s; break; } if (this.flag < 0) this.flag = this.stock; return true;
  }
  stop() {
    if (!this.spinning || this.cool > 0) return false; const k = this.n, strip = STRIPS[k], from = Math.ceil(this.pos[k]), mid = q => STRIPS[q][mod(this.stopAt[q])], alive = [0, 1].slice(0, k).every(q => mid(q) === this.flag); let slip = 0;
    if (this.flag >= 0 && alive) for (let i = 0; i < 5; i++) if (strip[mod(from + i)] === this.flag) { slip = i; break; }
    if (k === 2 && mid(0) === mid(1) && !(alive && this.flag === mid(0))) while (strip[mod(from + slip)] === mid(0)) slip++; // 抽選していない役は揃えない
    this.stopAt[k] = from + slip; this.n++; this.cool = .16;
    if (this.n === 3) { const a = mid(0); if (a === mid(1) && a === mid(2)) { this.win = PAY[a]; this.credit += this.win; if (a === this.stock) this.stock = -1; } this.cool = this.win >= 50 ? 1.6 : .25; } return true;
  }
  step(dt) { this.cool = Math.max(0, this.cool - dt); for (let k = 0; k < 3; k++) { const s = this.stopAt[k]; if (s === null && this.spinning) this.pos[k] += dt * 17; else if (s !== null && this.pos[k] < s) this.pos[k] = Math.min(s, this.pos[k] + dt * 30); } }
}

// パチンコ「大漁びより」: 釘と玉を実際に計算する。真ん中の口に入ると絵柄が回り、揃うと網が開く
export const W = 360, H = 480, R = 5, PR = 2.4;
export const BOX = { x0: 122, x1: 238, y0: 128, y1: 212 }, START = { x: 180, y: 262, w: 10 }, SIDES = [{ x: 62, y: 338, w: 8 }, { x: 298, y: 338, w: 8 }], NET = { x: 180, y: 352, w: 40 };
export const PINS = (() => {
  const p = [], clear = (x, y) => (x > BOX.x0 - 13 && x < BOX.x1 + 13 && y > BOX.y0 - 34 && y < BOX.y1 + 12) || [START, ...SIDES].some(o => Math.abs(x - o.x) < o.w + 14 && y > o.y - 26 && y < o.y + 22) || (Math.abs(x - NET.x) < NET.w + 10 && y > NET.y - 26 && y < NET.y + 24);
  for (let r = 0; r < 11; r++) for (let c = 0; c < 13; c++) { const x = 18 + c * 27 + (r & 1 ? 13.5 : 0), y = 118 + r * 28; if (x < W - 12 && !clear(x, y)) p.push([x, y]); }
  for (const s of [-1, 1]) p.push([START.x + s * (START.w + 4), START.y - 3], [START.x + s * (START.w + 13), START.y - 13]); // 始動口だけは寄せ釘つき
  for (const o of SIDES) for (const s of [-1, 1]) p.push([o.x + s * (o.w + 4), o.y - 2], [o.x + s * 5, o.y - 24]); return p;
})();
export class Pachi {
  constructor(rand = Math.random) { this.rand = rand; this.balls = []; this.credit = 0; this.queue = 0; this.reel = null; this.show = [1, 3, 5]; this.net = 0; this.caught = 0; this.high = false; this.wait = 0; this.ev = []; this.total = 0; }
  fire(power) { if (this.wait > 0 || this.credit < 1) return; this.wait = .5; this.credit--; const j = () => this.rand() - .5; this.balls.push({ x: 16, y: 92, vx: 60 + power * 400 + j() * 16, vy: -190 - power * 60 + j() * 14 }); }
  draw() { const hit = this.rand() < (this.high ? 1 / 19 : 1 / 22), pick = () => Math.floor(this.rand() * 6), a = pick(); let b = pick(), c = pick(); const reach = hit || this.rand() < .13; if (reach) b = a; else if (b === a) b = (a + 1) % 6; if (hit) c = a; else if (reach && c === a) c = (a + 1 + Math.floor(this.rand() * 5)) % 6; this.reel = { t: 0, len: reach ? 4.2 : 1.7, r: [a, b, c], hit, reach }; }
  step(dt) {
    this.wait = Math.max(0, this.wait - dt);
    if (this.net > 0) { this.net -= dt; if (this.net <= 0 || this.caught >= 28) { this.net = 0; this.ev.push('close'); } }
    else if (this.reel) { const e = this.reel; e.t += dt; if (e.reach && !e.called && e.t > 1.3) { e.called = 1; this.ev.push('reach'); } if (e.t >= e.len) { this.show = e.r; this.reel = null; if (e.hit) { this.net = 26; this.caught = 0; this.total = 0; this.ev.push('hit'); } } } else if (this.queue) { this.queue--; this.draw(); }
    for (let n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; n--;) for (const b of this.balls) this.move(b, h); this.balls = this.balls.filter(b => !b.out);
  }
  gain(b, n, e) { b.out = 1; this.credit += n; this.ev.push(e); }
  move(b, h) {
    if (b.out) return; const y0 = b.y; b.vy += 560 * h; b.x += b.vx * h; b.y += b.vy * h;
    if (b.x < R + 4) { b.x = R + 4; b.vx = Math.abs(b.vx) * .5; } if (b.x > W - R - 4) { b.x = W - R - 4; b.vx = -Math.abs(b.vx) * .5; } if (b.y < 26) { b.y = 26; b.vy = Math.abs(b.vy) * .4; }
    const hit = (x, y, r) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d >= r || d < 1e-6) return; const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = x + nx * r; b.y = y + ny * r; if (v < 0) { b.vx -= nx * v * 1.52; b.vy -= ny * v * 1.52; b.vx += (this.rand() - .5) * 14; if (v < -60) this.ev.push('pin'); } };
    for (const [x, y] of PINS) if (Math.abs(b.y - y) < 9 && Math.abs(b.x - x) < 9) hit(x, y, R + PR);
    // 役物の屋根と側面
    const cx = (BOX.x0 + BOX.x1) / 2, hw = (BOX.x1 - BOX.x0) / 2, roof = BOX.y0 - 22 * (1 - Math.abs(b.x - cx) / hw); if (Math.abs(b.x - cx) < hw + R && b.y > roof - R && b.y < BOX.y1) { if (y0 <= roof + 6 || b.y < BOX.y0) { b.y = roof - R; const s = b.x < cx ? -1 : 1; b.vx = b.vx * .8 + s * 22; b.vy = -Math.abs(b.vy) * .3; } else { const s = b.x < cx ? -1 : 1; b.x = cx + s * (hw + R); b.vx = s * Math.abs(b.vx) * .4; } }
    const into = o => y0 < o.y && b.y >= o.y && Math.abs(b.x - o.x) < o.w;
    if (into(START)) { if (this.queue < 4) this.queue++; this.gain(b, 4, 'start'); } else if (SIDES.some(into)) this.gain(b, 2, 'side'); else if (this.net > 0 && into(NET)) { this.caught++; this.total += 12; this.gain(b, 12, 'net'); } else if (b.y > H + 8) b.out = 1;
  }
}
