// 遊技場「パーラー満潮」の台の中身。画面に依存しないので node だけで出玉率を測れる (tests/parlor.mjs)
// スロット「潮まわり」: 3枚掛け・5ライン。当たった役は、どこで押しても引き込んで揃う (アシストリール)
export const KAI = 0, SAKANA = 1, NAMI = 2, TOU = 3, MICHI = 4, UKI = 5; // チェリー ベル スイカ BAR 7 リプレイ
// 7コマに全絵柄が1回ずつ以上あるので、必ず引き込める
const three = a => [...a, ...a, ...a];
export const STRIPS = [three([4, 1, 5, 2, 3, 0, 5]), three([4, 5, 1, 3, 2, 5, 0]), three([4, 2, 5, 1, 3, 5, 0])], LEN = 21;
export const PAY = [2, 9, 5, 80, 160, 0], BET = 3;
export const LINES = [[0, 0, 0], [1, 1, 1], [-1, -1, -1], [1, 0, -1], [-1, 0, 1]]; // 各リールの段 (1 = 上段)
const mod = i => ((i % LEN) + LEN) % LEN, pick = (r, L) => { for (const [v, p] of L) if ((r -= p) < 0) return v; return L[L.length - 1][0]; };
export const SET = 20, CEIL = 400; // 大潮ラッシュ 1 セットの回転数 / これだけ当たらなければ必ずラッシュ
// 流れ: 通常 → (波・灯台) 高波チャンス → 大潮ラッシュ 20 回転 → 継続バトル 3 回転 → 勝てば次のセット。満月は必ずラッシュ
export class Slot {
  constructor(rand = Math.random) { this.rand = rand; this.pos = [0, 4, 9]; this.stopAt = [null, null, null]; this.n = 3; this.flag = -1; this.stock = -1; this.lamp = false; this.credit = 0; this.win = 0; this.high = false; this.cool = 0; this.ev = []; this.mode = 'normal'; this.left = 0; this.games = 0; this.chain = 0; this.gain = 0; this.rate = .5; this.tease = 0; this.best = 0; this.hits = 0; }
  get spinning() { return this.n < 3; }
  get rushing() { return this.mode === 'rush' || this.mode === 'battle'; }
  spin() {
    if (this.spinning || this.cool > 0 || (!this.replay && this.credit < BET)) return false; const R = this.rand, k = this.high ? 1.15 : 1, rush = this.rushing, m7 = this.mode === 'ar' ? 2 : 1; let hot = false; if (!this.replay) { this.credit -= BET; if (rush) this.gain -= BET; } this.replay = false; if (!rush) this.games++; this.win = 0; this.n = 0; this.stopAt = [null, null, null]; this.cool = .35; this.add = 0; this.czHit = false;
    if (this.stock < 0) { const r = R(); if (r < m7 * k / 1100) this.stock = MICHI; else if (r < m7 * (k / 1100 + k / 620)) this.stock = TOU; if (this.stock >= 0) { hot = true; if (this.stock === MICHI && !rush && R() < .25) { this.freeze = this.lamp = true; this.cool = 2.6; this.ev.push({ k: 'freeze' }); } } } // 当たりは揃うまで持ち越す
    this.flag = pick(R(), [[KAI, 1 / 40], [SAKANA, rush ? .63 : 1 / 10], [NAMI, rush ? .08 : 1 / 80], [UKI, this.mode === 'ar' ? .6 : 1 / 7.3], [-1, 1]]); if (this.flag < 0) this.flag = this.stock; if (this.lamp && this.stock >= 0) this.flag = this.stock; // 灯がともったら、次の回は必ず揃えられる
    if (rush && this.flag === NAMI && R() < 1 / 6) { this.add = pick(R(), [[10, .66], [20, .2], [30, .09], [50, .04], [100, .01]]); hot = true; }
    if (this.mode === 'cz' && R() < k / 15) this.czHit = hot = true; if (this.mode === 'battle' && this.left === 3) this.survive = R() < this.rate;
    // 3 回転続く勝負の演出。当たりを引いた回から始まれば勝ち、そうでなければ負け (抽選そのものは変えない)
    if (this.mode === 'normal' && !this.lamp) { const fresh = hot && this.stock >= 0; if (this.drama) { if (fresh) this.drama.win = true; } else if (fresh ? R() < .65 : this.stock < 0 && R() < 1 / 100) { this.drama = { id: pick(R(), fresh ? [[0, .3], [1, .35], [2, .35]] : [[0, .6], [1, .3], [2, .1]]), n: 0, win: fresh }; this.ev.push({ k: 'drama', n: this.drama.id }); } } else this.drama = null;
    if (this.mode === 'battle' && this.left < 3) { const n = pick(R(), this.survive ? [[1, .3], [2, .45], [3, .25]] : [[1, .8], [2, .19], [3, .01]]); this.ev.push({ k: 'cut', n }); }
    if (this.drama || this.mode === 'battle') { if (this.drama?.n === 2) this.ev.push({ k: 'cut', n: pick(R(), this.drama.win ? [[1, .25], [2, .5], [3, .25]] : [[1, .75], [2, .24], [3, .01]]) }); this.tease = 0; return true; }
    this.tease = pick(R(), hot ? [[0, .1], [1, .15], [2, .35], [3, .3], [4, .1]] : [[0, .87], [1, .09], [2, .035], [3, .005]]); if (this.tease) this.ev.push({ k: 'tease', n: this.tease }); return true;
  }
  stop() {
    if (!this.spinning || this.cool > 0) return false; const k = this.n, strip = STRIPS[k], from = Math.ceil(this.pos[k]), at = (q, p, row) => STRIPS[q][mod(p + row)];
    let slip = -1, safe = -1;
    for (let i = 0; i < 7; i++) { const p = from + i; let bad = k === 0 && this.flag !== KAI && [-1, 0, 1].some(r => at(0, p, r) === KAI), want = false;
      if (this.flag === KAI) { want = k > 0 || [-1, 0, 1].some(r => at(0, p, r) === KAI); }
      for (const L of LINES) { const prev = [0, 1].slice(0, k).map(q => at(q, this.stopAt[q], L[q])), me = at(k, p, L[k]);
        if (this.flag !== KAI && prev.every(v => v === this.flag) && me === this.flag) want = true;
        if (k === 2 && prev[0] === prev[1] && me === prev[0] && me !== this.flag && me !== KAI) bad = true; } // 抽選していない役は揃えない
      if (!bad && safe < 0) safe = i; if (!bad && want) { slip = i; break; } }
    if (this.flag >= 0 && this.flag !== KAI) for (let i = 0; i < 7; i++) if (at(k, from + i, 0) === this.flag) { slip = i; break; } // 当たりは中段に引き込むので必ず揃う
    if (slip < 0) slip = Math.max(0, safe);
    this.stopAt[k] = from + slip; this.n++; this.cool = .16;
    if (this.n === 3) { let a = -1; for (const L of LINES) { const v = L.map((r, q) => at(q, this.stopAt[q], r)); if (v[0] !== KAI && v[0] === v[1] && v[1] === v[2]) a = v[0]; } if (this.flag >= 0 && this.flag !== KAI && LINES.some(L => L.every((r, q) => at(q, this.stopAt[q], r) === this.flag))) a = this.flag; if (a < 0 && [-1, 0, 1].some(r => at(0, this.stopAt[0], r) === KAI)) a = KAI; this.finish(a); }
    return true;
  }
  finish(a) {
    const R = this.rand, ev = this.ev, rush = this.rushing; let go = '', add = this.add || 0; this.cool = .25;
    // 出前ボーナス: ラッシュかAR中にベルを5回そろえると +60枚
    if (a === SAKANA && (this.rushing || this.mode === 'ar') && (this.deli = (this.deli || 0) + 1) >= 20) { this.deli = 0; this.credit += 30; if (this.rushing) this.gain += 30; this.ev.push({ k: 'deli' }); }
    if (a === UKI) this.replay = true; else if (a >= 0) { const fever = a === MICHI && R() < .2; this.win = PAY[a] + (fever ? 100 : 0); this.credit += this.win; if (rush) this.gain += this.win; ev.push({ k: 'win', n: this.win, s: a, fever }); /* 潮時フィーバー: 赤7の5回に1回は +100枚 */ if (this.win >= 50) this.cool = 1.6; if (a === this.stock) { this.stock = -1; this.lamp = false; this.hits++; } if (a === MICHI) { if (rush) add += 30; else go = 'rush'; } if (a === TOU) { if (rush) add += 10; else go = R() < .18 ? 'rush' : 'cz'; } if (a === NAMI && (this.mode === 'normal' || this.mode === 'ar') && R() < .1) go = 'cz'; }
    const d = this.drama; if (d) { d.n++; if (go || this.mode !== 'normal' || (d.win && this.stock < 0)) this.drama = null; else if (d.n >= 3) { this.drama = null; this.cool = 1.7; ev.push({ k: d.win ? 'dwin' : 'dlose', n: d.id }); } }
    if (this.stock >= 0 && !this.lamp && !this.drama) { this.lamp = true; ev.push({ k: 'lamp' }); }
    if (this.mode === 'cz') { if (this.czHit) go = 'rush'; else if (--this.left <= 0 && !go) { this.mode = 'normal'; ev.push({ k: 'czend' }); if (R() < .33) this.startAR(20); } }
    else if (this.mode === 'ar') { if (--this.left <= 0 && !go) { this.mode = 'normal'; ev.push({ k: 'arend' }); } }
    else if (this.mode === 'rush') { this.left += add; if (add) { ev.push({ k: 'add', n: add }); this.cool = Math.max(this.cool, 1.1); } if (--this.left <= 0) { this.mode = 'battle'; this.left = 3; this.cool = Math.max(this.cool, 1.5); ev.push({ k: 'battle' }); } }
    else if (this.mode === 'battle') { if (add) { this.survive = true; this.bonus = (this.bonus || 0) + add; ev.push({ k: 'add', n: add }); } if (--this.left <= 0) { this.cool = 3; if (this.survive) { this.mode = 'rush'; this.left = SET + (this.bonus || 0); this.chain++; ev.push({ k: 'next', n: this.chain }); } else { this.mode = 'normal'; this.games = 0; ev.push({ k: 'end', n: this.chain, gain: this.gain }); this.startAR(30); } this.bonus = 0; this.best = Math.max(this.best, this.chain); } }
    if (this.mode === 'normal' && this.games >= CEIL) go = 'rush';
    if (go === 'rush' && !this.rushing) { this.mode = 'rush'; this.left = SET + (this.freeze ? 50 : 0); this.rate = this.freeze ? .8 : pick(R(), [[.5, .5], [.66, .35], [.8, .15]]); this.freeze = false; this.chain = 1; this.gain = 0; this.games = 0; this.best = Math.max(this.best, 1); this.cool = 3.2; ev.push({ k: 'rush', cz: this.czHit }); }
    else if (go === 'cz') { this.mode = 'cz'; this.left = 8; this.cool = 1.6; ev.push({ k: 'cz' }); }
  }
  // ARタイム: リプレイが続いてメダルが減りにくく、7 と BAR の当たりやすさが2倍
  startAR(n) { this.mode = 'ar'; this.left = n; this.ev.push({ k: 'ar', n }); }
  step(dt) { this.cool = Math.max(0, this.cool - dt); for (let k = 0; k < 3; k++) { const s = this.stopAt[k]; if (s === null && this.spinning) this.pos[k] += dt * 17; else if (s !== null && this.pos[k] < s) this.pos[k] = Math.min(s, this.pos[k] + dt * 30); } }
}

// パチンコ「大漁びより」: 釘と玉を実際に計算する。真ん中の口に入ると絵柄が回り、揃うと網が開く
export const W = 360, H = 480, R = 5, PR = 2.4;
export const BOX = { x0: 122, x1: 238, y0: 128, y1: 212 }, START = { x: 180, y: 262, w: 12.5 }, SIDES = [{ x: 62, y: 338, w: 8 }, { x: 298, y: 338, w: 8 }], NET = { x: 180, y: 352, w: 40 }, MOUTHS = [{ x: 124, y: 240, w: 9 }, { x: 236, y: 240, w: 9 }]; // MOUTHS は大漁ラッシュ中だけ開く魚の口
export const PINS = (() => {
  const p = [], clear = (x, y) => (x > BOX.x0 - 13 && x < BOX.x1 + 13 && y > BOX.y0 - 34 && y < BOX.y1 + 12) || [START, ...SIDES].some(o => Math.abs(x - o.x) < o.w + 14 && y > o.y - 26 && y < o.y + 22) || (Math.abs(x - NET.x) < NET.w + 10 && y > NET.y - 26 && y < NET.y + 24);
  for (let r = 0; r < 11; r++) for (let c = 0; c < 13; c++) { const x = 18 + c * 27 + (r & 1 ? 13.5 : 0), y = 118 + r * 28; if (x < W - 12 && !clear(x, y)) p.push([x, y]); }
  for (const s of [-1, 1]) p.push([START.x + s * (START.w + 4), START.y - 3], [START.x + s * (START.w + 13), START.y - 13]); // 始動口だけは寄せ釘つき
  for (const o of SIDES) for (const s of [-1, 1]) p.push([o.x + s * (o.w + 4), o.y - 2], [o.x + s * 5, o.y - 24]); return p;
})();
export const ST = 30;
// 流れ: 絵柄が揃うと網が開く → 6 割で「大漁ラッシュ」30 回転 (当たりやすく玉も減りにくい) → その間に当たれば 30 回転に戻って連チャン
export class Pachi {
  constructor(rand = Math.random) { this.rand = rand; this.balls = []; this.credit = 0; this.holds = []; this.reel = null; this.show = [1, 3, 5]; this.net = 0; this.caught = 0; this.high = false; this.wait = 0; this.ev = []; this.total = 0; this.rush = false; this.st = 0; this.chain = 0; this.pause = 0; this.games = 0; this.best = 0; this.hits = 0; }
  get odds() { return this.rush ? 1 / 20 : this.heroLeft > 0 ? 1 / 22 : this.high ? 1 / 30 : 1 / 34; }
  fire(power) { if (this.wait > 0 || this.credit < 1) return; this.wait = .3; this.credit--; if (this.rush) this.total--; const j = () => this.rand() - .5; this.balls.push({ x: 16, y: 92, vx: 60 + power * 400 + j() * 16, vy: -190 - power * 60 + j() * 14 }); }
  hold() { if (this.holds.length >= 4) return; const r = this.rand(), hot = r < this.odds; this.holds.push({ r, c: pick(this.rand(), hot ? [[0, .35], [1, .2], [2, .27], [3, .18]] : [[0, .92], [1, .06], [2, .018], [3, .002]]) }); } // 保留玉の色: 白 < 青 < 赤 < 金
  draw(o) {
    const R = this.rand, hit = o.r < this.odds, f = () => Math.floor(R() * 6), rush = this.rush; let kind = 0; // 0 なし 1 リーチ 2 一本釣り 3 大漁旗 4 一発
    if (hit) kind = rush ? pick(R(), [[4, .35], [1, .3], [2, .25], [3, .1]]) : pick(R(), [[1, .1], [2, .45], [3, .4], [4, .05]]); else if (R() < .11) kind = rush ? pick(R(), [[1, .85], [2, .15]]) : pick(R(), [[1, .8], [2, .18], [3, .02]]);
    const up = hit && (rush || R() < .6), sure = up && (rush || R() < .5); let a = f(), b = f(), c = f(); if (hit) a = b = c = sure ? 3 + Math.floor(R() * 2) : [0, 1, 2, 5][Math.floor(R() * 4)]; else if (kind) { b = a; if (c === a) c = (a + 1) % 6; } else if (b === a) b = (a + 1) % 6; // 灯台・満月で揃えばラッシュ確定
    this.games++; if (!rush && this.heroLeft > 0) this.heroLeft--; this.reel = { premium: hit && R() < .07, t: 0, len: kind === 4 ? 1.1 : (rush ? [.8, 2.4, 4.5, 5][kind] : [1.6, 3.8, 7.5, 8][kind]), r: [a, b, c], hit, up, sure, kind, c: o.c, cut: pick(R(), hit ? [[1, .2], [2, .5], [3, .3]] : [[1, .8], [2, .19], [3, .01]]), big: hit && R() < (rush ? .3 : .1) }; if (o.c > 1) this.ev.push('hot');
  }
  logic(dt) {
    this.wait = Math.max(0, this.wait - dt);
    if (this.net > 0) { this.net -= dt; if (this.net <= 0 || this.caught >= this.cap) { this.net = 0; this.pause = 2; this.ev.push('close'); if (this.up) { if (!this.rush && !this.sure) this.pause = 3.8; this.ev.push(this.rush ? 'again' : this.sure ? 'rush' : 'promo'); this.rush = true; this.st = ST; } } }
    else if (this.pause > 0) this.pause -= dt;
    else if (this.reel) { const e = this.reel; e.t += dt; if (e.kind && e.kind < 4 && !e.called && e.t > (this.rush ? .6 : 1.2)) { e.called = 1; this.ev.push('reach' + e.kind); }
      if (e.t >= e.len) { this.show = e.r; this.reel = null; if (e.hit) { if (!this.rush) { this.total = 0; this.chain = 0; } this.chain++; this.hits++; this.games = 0; this.best = Math.max(this.best, this.chain); this.net = e.premium ? 45 : e.big ? 30 : 16; this.cap = e.premium ? 30 : e.big ? 20 : 10; this.heroLeft = 0; this.up = e.up; this.sure = e.sure; this.caught = 0; this.ev.push(e.big || e.premium ? 'big' : 'hit'); if (e.premium) this.ev.push('premium'); } else if (this.rush && --this.st <= 0) { this.rush = false; this.pause = 2.5; this.games = 0; this.heroLeft = 20; this.ev.push('end', 'herotime'); } } }
    else if (this.holds.length) this.draw(this.holds.shift());
  }
  enter(k) { if (k === 'start') { if ((this.starts = (this.starts || 0) + 1) % 30 === 0) this.gain(50, 'deli50'); this.hold(); this.gain(this.rush ? 2 : 4, k); } else if (k === 'side') this.gain(2, k); else { this.caught++; this.gain(15, k); } }
  gain(n, e) { this.credit += n; if (this.rush || this.net > 0) this.total += n; this.ev.push(e); }
  step(dt) {
    this.logic(dt);
    for (let n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; n--;) for (const b of this.balls) this.move(b, h); this.balls = this.balls.filter(b => !b.out);
  }
  move(b, h) {
    if (b.out) return; const y0 = b.y; b.vy += 560 * h; b.x += b.vx * h; b.y += b.vy * h;
    if (b.x < R + 4) { b.x = R + 4; b.vx = Math.abs(b.vx) * .5; } if (b.x > W - R - 4) { b.x = W - R - 4; b.vx = -Math.abs(b.vx) * .5; } if (b.y < 26) { b.y = 26; b.vy = Math.abs(b.vy) * .4; }
    const hit = (x, y, r) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d >= r || d < 1e-6) return; const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = x + nx * r; b.y = y + ny * r; if (v < 0) { b.vx -= nx * v * 1.52; b.vy -= ny * v * 1.52; b.vx += (this.rand() - .5) * 14; if (v < -60) this.ev.push('pin'); } };
    for (const [x, y] of PINS) if (Math.abs(b.y - y) < 9 && Math.abs(b.x - x) < 9) hit(x, y, R + PR);
    // 役物の屋根と側面
    const cx = (BOX.x0 + BOX.x1) / 2, hw = (BOX.x1 - BOX.x0) / 2, roof = BOX.y0 - 22 * (1 - Math.abs(b.x - cx) / hw); if (Math.abs(b.x - cx) < hw + R && b.y > roof - R && b.y < BOX.y1) { if (y0 <= roof + 6 || b.y < BOX.y0) { b.y = roof - R; const s = b.x < cx ? -1 : 1; b.vx = b.vx * .8 + s * 22; b.vy = -Math.abs(b.vy) * .3; } else { const s = b.x < cx ? -1 : 1; b.x = cx + s * (hw + R); b.vx = s * Math.abs(b.vx) * .4; } }
    const into = o => y0 < o.y && b.y >= o.y && Math.abs(b.x - o.x) < o.w;
    const k = into(START) || (this.rush && MOUTHS.some(into)) ? 'start' : SIDES.some(into) ? 'side' : this.net > 0 && into(NET) ? 'net' : ''; if (k) { b.out = 1; this.enter(k); } else if (b.y > H + 8) b.out = 1;
  }
}
