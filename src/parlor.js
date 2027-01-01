// 遊技場「パーラー満潮」の台の中身。画面に依存しないので node だけで出玉率を測れる (tests/parlor.mjs)。立体の絵は slot3d.js と pachi3d.js
// スロット「潮まわり」: 3枚掛け・5ライン。当たった役は、どこで押しても引き込んで揃う (アシストリール)
export const KAI = 0, SAKANA = 1, NAMI = 2, TOU = 3, MICHI = 4, UKI = 5; // チェリー ベル スイカ BAR 7 リプレイ
// 7コマに全絵柄が1回ずつ以上あるので、必ず引き込める
const three = a => [...a, ...a, ...a];
export const STRIPS = [three([4, 1, 5, 2, 3, 0, 5]), three([4, 5, 1, 3, 2, 5, 0]), three([4, 2, 5, 1, 3, 5, 0])], LEN = 21;
export const PAY = [2, 9, 5, 100, 200, 0], BET = 3, BELL = [9, 15, 30]; // ベルの枚数: ふだん / 大潮ラッシュ / 満月ラッシュ
export const LINES = [[0, 0, 0], [1, 1, 1], [-1, -1, -1], [1, 0, -1], [-1, 0, 1]]; // 各リールの段 (1 = 上段)
const mod = i => ((i % LEN) + LEN) % LEN, pick = (r, L) => { for (const [v, p] of L) if ((r -= p) < 0) return v; return L[L.length - 1][0]; };
export const SET = 20, CEIL = 300, FULL = 5, DOTOU = 5, COMP = 8000; // 大潮ラッシュ 1 セットの回転数 / これだけ当たらなければ必ずラッシュ / 満月ラッシュに上がる連チャン数 / 怒涛タイムの回転数 / ここまで出たら完走
// 流れ: 通常 → (波・灯台) 高波チャンス → 大潮ラッシュ 20 回転 → 継続バトル 3 回転 → 勝てば次のセット。満月は必ずラッシュ
// 5連チャンか、逆回転 (フリーズ) で「満月ラッシュ」(ベル30枚・継続85%)。ラッシュ中の赤7などで「怒涛タイム」(5回転、毎回かならず上乗せ)
export class Slot {
  constructor(rand = Math.random) { this.rand = rand; this.pos = [0, 4, 9]; this.stopAt = [null, null, null]; this.n = 3; this.flag = -1; this.stock = -1; this.lamp = false; this.credit = 0; this.win = 0; this.high = false; this.cool = 0; this.ev = []; this.mode = 'normal'; this.left = 0; this.games = 0; this.chain = 0; this.gain = 0; this.rate = .5; this.tease = 0; this.best = 0; this.hits = 0; this.full = false; this.seq = [0, 1, 2]; }
  get spinning() { return this.n < 3; }
  get rushing() { return this.mode === 'rush' || this.mode === 'battle' || this.mode === 'dotou'; }
  get bell() { return BELL[this.rushing ? this.full ? 2 : 1 : 0]; }
  spin() {
    if (this.spinning || this.cool > 0 || (!this.replay && this.credit < BET)) return false; const R = this.rand, k = this.high ? 1.15 : 1, rush = this.rushing, m7 = this.mode === 'ar' ? 2 : 1; let hot = false; if (!this.replay) { this.credit -= BET; if (rush) this.gain -= BET; } this.replay = false; if (!rush) this.games++; this.win = 0; this.n = 0; this.stopAt = [null, null, null]; this.cool = .2; this.add = 0; this.czHit = false;
    if (this.stock < 0) { const r = R(); if (r < m7 * k / 700) this.stock = MICHI; else if (r < m7 * (k / 700 + k / 380)) this.stock = TOU; if (this.stock >= 0) { hot = true; if (this.stock === MICHI && !rush && R() < .25) { this.freeze = this.lamp = true; this.cool = 3.4; this.ev.push({ k: 'freeze' }); } } } // 当たりは揃うまで持ち越す
    this.flag = pick(R(), [[KAI, 1 / 40], [SAKANA, rush ? this.full ? .7 : .63 : 1 / 10], [NAMI, rush ? .08 : 1 / 80], [UKI, this.mode === 'ar' ? .6 : 1 / 7.3], [-1, 1]]); if (this.flag < 0) this.flag = this.stock; if (this.lamp && this.stock >= 0) this.flag = this.stock; // 灯がともったら、次の回は必ず揃えられる
    if (this.mode === 'dotou') { this.add = pick(R(), this.left === 1 ? [[10, .4], [20, .3], [30, .18], [50, .09], [100, .025], [300, .005]] : [[5, .48], [10, .34], [20, .12], [30, .04], [50, .015], [100, .005]]); hot = true; } else if (rush && this.flag === NAMI && R() < 1 / 8) { this.add = pick(R(), [[10, .66], [20, .2], [30, .09], [50, .04], [100, .01]]); hot = true; }
    if (this.mode === 'cz' && R() < k / 15) this.czHit = hot = true; if (this.mode === 'battle' && this.left === 3) this.survive = R() < (this.full ? .85 : this.rate);
    // 3 回転続く勝負の演出。当たりを引いた回から始まれば勝ち、そうでなければ負け (抽選そのものは変えない)
    if (this.mode === 'normal' && !this.lamp) { const fresh = hot && this.stock >= 0; if (this.drama) { if (fresh) this.drama.win = true; } else if (fresh ? R() < .65 : this.stock < 0 && R() < 1 / 100) { this.drama = { id: pick(R(), fresh ? [[0, .3], [1, .35], [2, .35]] : [[0, .6], [1, .3], [2, .1]]), n: 0, win: fresh }; this.ev.push({ k: 'drama', n: this.drama.id }); } } else this.drama = null;
    if (this.mode === 'battle' && this.left < 3) { const n = pick(R(), this.survive ? [[1, .3], [2, .45], [3, .25]] : [[1, .8], [2, .19], [3, .01]]); this.ev.push({ k: 'cut', n }); }
    if (this.drama || this.mode === 'battle' || this.mode === 'dotou') { if (this.drama?.n === 2) this.ev.push({ k: 'cut', n: pick(R(), this.drama.win ? [[1, .25], [2, .5], [3, .25]] : [[1, .75], [2, .24], [3, .01]]) }); this.tease = 0; return true; }
    this.tease = pick(R(), hot ? [[0, .1], [1, .15], [2, .35], [3, .3], [4, .1]] : [[0, .87], [1, .09], [2, .035], [3, .005]]); if (this.tease) this.ev.push({ k: 'tease', n: this.tease }); return true;
  }
  // どのボタンから止めてもよい。i を省くと、左から順に
  stop(i) {
    if (!this.spinning || this.cool > 0) return false; const k = i ?? [0, 1, 2].find(q => this.stopAt[q] === null); if (this.stopAt[k] !== null) return false; const strip = STRIPS[k], from = Math.ceil(this.pos[k]), at = (q, p, row) => STRIPS[q][mod(p + row)], rest = [0, 1, 2].filter(q => q !== k);
    let slip = -1, safe = -1;
    for (let i = 0; i < 7; i++) { const p = from + i; let bad = k === 0 && this.flag !== KAI && [-1, 0, 1].some(r => at(0, p, r) === KAI); const want = this.flag === KAI && (k > 0 || [-1, 0, 1].some(r => at(0, p, r) === KAI));
      if (this.n === 2) for (const L of LINES) { const [a, b] = rest.map(q => at(q, this.stopAt[q], L[q])), me = at(k, p, L[k]); if (a === b && me === a && me !== this.flag && me !== KAI) bad = true; } // 抽選していない役は揃えない
      if (!bad && safe < 0) safe = i; if (!bad && want) { slip = i; break; } }
    if (this.flag >= 0 && this.flag !== KAI) for (let i = 0; i < 7; i++) if (at(k, from + i, 0) === this.flag) { slip = i; break; } // 当たりは中段に引き込むので必ず揃う
    if (slip < 0) slip = Math.max(0, safe);
    this.stopAt[k] = from + slip; this.n++; this.last = k; this.cool = .08;
    if (this.n === 3) { let a = -1; for (const L of LINES) { const v = L.map((r, q) => at(q, this.stopAt[q], r)); if (v[0] !== KAI && v[0] === v[1] && v[1] === v[2]) a = v[0]; } if (this.flag >= 0 && this.flag !== KAI && LINES.some(L => L.every((r, q) => at(q, this.stopAt[q], r) === this.flag))) a = this.flag; if (a < 0 && [-1, 0, 1].some(r => at(0, this.stopAt[0], r) === KAI)) a = KAI; this.finish(a); }
    return true;
  }
  finish(a) {
    const R = this.rand, ev = this.ev, rush = this.rushing; let go = '', add = this.add || 0; this.cool = .12;
    // 出前ボーナス: ラッシュかAR中にベルを5回そろえると +60枚
    if (a === SAKANA && (this.rushing || this.mode === 'ar') && (this.deli = (this.deli || 0) + 1) >= 20) { this.deli = 0; this.credit += 30; if (this.rushing) this.gain += 30; this.ev.push({ k: 'deli' }); }
    if (a === UKI) this.replay = true; else if (a >= 0) { const fever = a === MICHI && R() < .2; this.win = (a === SAKANA ? this.bell : PAY[a]) + (fever ? 100 : 0); this.credit += this.win; if (rush) this.gain += this.win; ev.push({ k: 'win', n: this.win, s: a, fever }); /* 潮時フィーバー: 赤7の5回に1回は +100枚 */ if (this.win >= 50) this.cool = 1.6; if (a === this.stock) { this.stock = -1; this.lamp = false; this.hits++; } if (a === MICHI) { if (rush) this.surge = true; else go = 'rush'; } if (a === TOU) { if (rush) add += 20; else go = R() < .18 ? 'rush' : 'cz'; } if (a === NAMI && (this.mode === 'normal' || this.mode === 'ar') && R() < .1) go = 'cz'; }
    const d = this.drama; if (d) { d.n++; if (go || this.mode !== 'normal' || (d.win && this.stock < 0)) this.drama = null; else if (d.n >= 3) { this.drama = null; this.cool = 1.7; ev.push({ k: d.win ? 'dwin' : 'dlose', n: d.id }); } }
    if (this.stock >= 0 && !this.lamp && !this.drama) { this.lamp = true; ev.push({ k: 'lamp' }); }
    if (rush && this.gain >= COMP && this.mode !== 'battle') { this.mode = 'battle'; this.left = 1; } // 出しきったら、どこからでも大団円へ
    if (this.mode === 'cz') { if (this.czHit) go = 'rush'; else if (--this.left <= 0 && !go) { this.mode = 'normal'; ev.push({ k: 'czend' }); if (R() < .33) this.startAR(20); } }
    else if (this.mode === 'ar') { if (--this.left <= 0 && !go) { this.mode = 'normal'; ev.push({ k: 'arend' }); } }
    else if (this.mode === 'dotou') { this.bank += add; ev.push({ k: 'up', n: add, all: this.bank }); this.cool = Math.max(this.cool, .9); if (--this.left <= 0) { this.mode = 'rush'; this.left = this.keep + this.bank; this.cool = 2.4; ev.push({ k: 'dend', n: this.bank }); } }
    else if (this.mode === 'rush') { this.left += add; if (add) { ev.push({ k: 'add', n: add }); this.cool = Math.max(this.cool, .8); } if (this.surge || a === NAMI && R() < .04) { this.surge = false; this.mode = 'dotou'; this.keep = Math.max(1, this.left - 1); this.left = DOTOU; this.bank = 0; this.cool = 2.6; ev.push({ k: 'dotou' }); } else if (--this.left <= 0) { this.mode = 'battle'; this.left = 3; this.cool = Math.max(this.cool, 1.2); ev.push({ k: 'battle' }); } }
    else if (this.mode === 'battle') { if (this.surge) { this.surge = false; add += 50; } if (add) { this.survive = true; this.bonus = (this.bonus || 0) + add; ev.push({ k: 'add', n: add }); } if (--this.left <= 0) { this.cool = 2.4; const comp = this.gain >= COMP; if (this.survive && !comp) { this.mode = 'rush'; this.left = SET + (this.bonus || 0); this.chain++; const up = !this.full && this.chain >= FULL; if (up) { this.full = true; this.left += 10; } ev.push({ k: 'next', n: this.chain, up }); } else { this.mode = 'normal'; this.games = 0; this.full = false; ev.push({ k: 'end', n: this.chain, gain: this.gain, comp }); this.startAR(30); } this.bonus = 0; this.best = Math.max(this.best, this.chain); } }
    if (this.mode === 'normal' && this.games >= CEIL) go = 'rush';
    if (go === 'rush' && !this.rushing) { const fz = this.freeze; this.mode = 'rush'; this.left = SET; this.full = !!fz; this.surge = !!fz; this.rate = pick(R(), [[.5, .4], [.66, .4], [.8, .2]]); this.freeze = false; this.chain = 1; this.gain = 0; this.games = 0; this.best = Math.max(this.best, 1); this.cool = 2.6; ev.push({ k: 'rush', cz: this.czHit, full: this.full }); }
    else if (go === 'cz') { this.mode = 'cz'; this.left = 8; this.cool = 1.4; ev.push({ k: 'cz' }); }
  }
  // ARタイム: リプレイが続いてメダルが減りにくく、7 と BAR の当たりやすさが2倍
  startAR(n) { this.mode = 'ar'; this.left = n; this.ev.push({ k: 'ar', n }); }
  step(dt) { this.cool = Math.max(0, this.cool - dt); for (let k = 0; k < 3; k++) { const s = this.stopAt[k]; if (s === null && this.spinning) this.pos[k] += dt * 23; else if (s !== null && this.pos[k] < s) this.pos[k] = Math.min(s, this.pos[k] + dt * 42); } }
}

// パチンコ「大漁びより」: 釘と玉を実際に計算する。下の口に入ると絵柄が回り、揃うと右の網が開く
// 盤は W×H、上は丸いレール。弱く打つと左、強く打つと天井のレールを走って右へ落ちる
export const W = 360, H = 480, R = 5, PR = 2.4, ARC = { x: 180, y: 182, r: 172 }, LEFT = .2, RIGHT = .96; // LEFT / RIGHT は「おまかせ」で打つ強さ
export const BOX = { x0: 92, x1: 268, y0: 100, y1: 226, peak: 78 }, WARP = { y: 152, h: 9 }, STAGE = 236, START = { x: 180, y: 292, w: 9.5 }, SIDES = [{ x: 40, y: 352, w: 8 }, { x: 88, y: 372, w: 8 }, { x: 136, y: 360, w: 8 }], MOUTH = { x: 312, y: 262, w: 15 }, NET = { x: 300, y: 352, w: 36 }, MILLS = [{ x: 54, y: 246 }, { x: 308, y: 208 }], MR = 9;
export const PINS = (() => {
  const p = [], put = (x, y) => p.push([x, y]), line = (x0, y0, x1, y1, d) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / d); for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = 30 + c * 24 + (r & 1 ? 12 : 0), y = 128 + r * 26; if (x < 82) put(x, y); } // 左の道
  line(80, 166, 90, 160, 9); for (const [x, y] of [[27, 230], [34, 252], [30, 276], [74, 222], [86, 232]]) put(x, y);
  for (const s of [-1, 1]) put(START.x + s * (START.w + 4.5), START.y - 4);
  for (const o of SIDES) for (const s of [-1, 1]) put(o.x + s * (o.w + 4), o.y - 2); for (const [x, y] of [[26, 302], [48, 306], [68, 298], [92, 312], [116, 304], [140, 318], [30, 330], [62, 336], [112, 340], [160, 342], [186, 330], [212, 318], [236, 306], [200, 362], [226, 350], [248, 334], [60, 396], [110, 404], [164, 392], [212, 398], [252, 380]]) put(x, y);
  for (const [x, y] of [[330, 196], [284, 196], [286, 222], [335, 222], [304, 236], [320, 240], [284, 286], [300, 296], [318, 292], [336, 288], [290, 316], [312, 318], [325, 310]]) put(x, y); return p; // 右の道
})();
// 玉がころがる細いレール。左の道から始動口へ (とちゅうに、すき間がひとつ)、右の道の漏斗
export const RAILS = [[84, 260, 126, 274], [146, 280, 163, 287], [197, 287, 234, 274], [271, 236, 294, 254], [350, 236, 332, 254], [254, 316, 262, 342], [350, 320, 339, 343]].map(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b); return [a, b, (c - a) / l, (d - b) / l, l]; });
export const ST = 30, GST = 20, PITY = 180; // 大漁ラッシュの回転数 / 黄金ラッシュの回転数 / これだけ当たらなければ海神タイム
// 流れ: 絵柄が揃うと右の網が開く → 半分で「大漁ラッシュ」30回転 → その間に当たれば30回転に戻って連チャン
// ラッシュ中の当たりでは、ときどき「渦潮の皿」へ。玉がまん中の金の穴に落ちるか、全回転がそろえば「黄金ラッシュ」(当たりは全部10ラウンド)
export class Pachi {
  constructor(rand = Math.random) { this.rand = rand; this.balls = []; this.credit = 0; this.holds = []; this.reel = null; this.show = [1, 3, 5]; this.net = 0; this.caught = 0; this.cap = 0; this.high = false; this.wait = 0; this.ev = []; this.total = 0; this.rush = false; this.gold = false; this.st = 0; this.chain = 0; this.pause = 0; this.games = 0; this.best = 0; this.hits = 0; this.gap = 0; this.cr = null; this.heroLeft = 0; this.pity = false; this.mill = [0, 0]; this.spin = [1, -1]; }
  get odds() { return this.rush ? this.gold ? 1 / 10.5 : 1 / 21 : this.pity ? 1 / 12 : this.heroLeft > 0 ? 1 / 36 : this.high ? 1 / 48 : 1 / 56; }
  get right() { return this.rush || this.net > 0; } // いま右へ打つ時か
  get round() { return this.cap ? Math.min(this.cap / 10, (this.caught / 10 | 0) + 1) : 0; }
  fire(power) { if (this.wait > 0 || this.credit < 1) return false; this.wait = .2; this.credit--; if (this.right) this.total--; this.balls.push({ x: ARC.x - ARC.r + R, y: ARC.y, vx: 0, vy: -(380 + power * 200 + (this.rand() - .5) * 20), t: 0 }); return true; }
  hold() { if (this.holds.length >= 4) return; const r = this.rand(), hot = r < this.odds; this.holds.push({ r, c: pick(this.rand(), hot ? [[0, .3], [1, .2], [2, .28], [3, .22]] : [[0, .92], [1, .06], [2, .018], [3, .002]]) }); } // 保留玉の色: 白 < 青 < 赤 < 金
  draw(o) {
    const R = this.rand, hit = o.r < this.odds, f = () => Math.floor(R() * 6), rush = this.rush; let kind = 0; // 0 なし 1 リーチ 2 一本釣り 3 大漁旗 4 一発 5 全回転 (当たりのときだけ)
    if (hit) kind = rush ? pick(R(), [[4, .34], [1, .28], [2, .22], [3, .11], [5, .05]]) : pick(R(), [[1, .08], [2, .4], [3, .41], [4, .05], [5, .06]]); else if (R() < .1) kind = rush ? pick(R(), [[1, .85], [2, .15]]) : pick(R(), [[1, .78], [2, .19], [3, .03]]);
    const up = hit && (rush || kind === 5 || R() < .5), sure = up && (rush || kind === 5 || R() < .5); let a = f(), b = f(), c = f(); if (hit) a = b = c = kind === 5 ? 4 : sure ? 3 + Math.floor(R() * 2) : [0, 1, 2, 5][Math.floor(R() * 4)]; else if (kind) { b = a; if (c === a) c = (a + 1) % 6; } else if (b === a) b = (a + 1) % 6; // 灯台・満月で揃えばラッシュ確定
    this.games++; if (!rush && this.heroLeft > 0) this.heroLeft--; const big = hit && (kind === 5 || this.gold || R() < (rush ? .3 : .12)), q = this.gold ? .8 : 1;
    this.reel = { premium: hit && R() < .05, t: 0, len: kind === 4 ? .9 : (rush ? [.45, 1.9, 4, 4.6, 0, 6.4][kind] * q : [1.15, 3.2, 7, 7.6, 0, 7.4][kind]), r: [a, b, c], hit, up, sure, kind, c: o.c, cut: pick(R(), hit ? [[1, .2], [2, .5], [3, .3]] : [[1, .8], [2, .19], [3, .01]]), big, gold: kind === 5, dish: hit && rush && !this.gold && kind !== 5 && R() < .22 }; if (o.c > 1) this.ev.push('hot');
  }
  // 勝負どころで PUSH を押すと、すぐ結果が出る
  get from() { return this.rush ? .5 : 1; }
  push() { const e = this.reel; if (!e?.called || e.kind < 2 || e.kind === 4) return false; const at = this.from + (e.len - this.from) * .8; if (e.t > at || e.t < this.from + (e.len - this.from) * .6) return false; e.t = at; return true; }
  get ready() { const e = this.reel; if (!e?.called || e.kind < 2) return false; const k = (e.t - this.from) / (e.len - this.from); return k > .6 && k < .8; }
  logic(dt) {
    this.wait = Math.max(0, this.wait - dt); this.gap = Math.max(0, this.gap - dt);
    if (this.net > 0) { if (this.gap <= 0) this.net -= dt; if (this.net <= 0 || this.caught >= this.cap) { this.net = 0; this.pause = 1.4; this.ev.push('close'); if (this.dish) { this.dish = false; this.pause = 9; this.cr = { t: 0, x: .82, z: 0, vx: -.25, vz: 2.1 + this.rand() * .5, a: this.rand() * 6.28, ph: 'in' }; this.ev.push('dish'); } else this.after(); } }
    else if (this.cr) this.swirl(dt);
    else if (this.pause > 0) this.pause -= dt;
    else if (this.reel) { const e = this.reel; e.t += dt; if (e.kind && e.kind !== 4 && !e.called && e.t > this.from) { e.called = 1; this.ev.push('reach' + e.kind); }
      if (e.t >= e.len) { this.show = e.r; this.reel = null; if (e.hit) { if (!this.rush) { this.total = 0; this.chain = 0; } this.chain++; this.hits++; this.games = 0; this.pity = false; this.best = Math.max(this.best, this.chain); this.cap = e.big || e.premium ? 100 : this.rush ? 30 : 40; this.net = this.cap * .9; this.gap = .8; this.heroLeft = 0; this.up = e.up; this.sure = e.sure; this.dish = e.dish; this.goldUp = e.gold; this.caught = 0; this.ev.push(e.big || e.premium ? 'big' : 'hit'); if (e.premium) { this.gain(300, 'premium'); } } else if (this.rush && --this.st <= 0) { this.rush = this.gold = false; this.pause = 2; this.games = 0; this.heroLeft = 20; this.ev.push('end', 'herotime'); } else if (!this.rush && this.games >= PITY && !this.pity) { this.pity = true; this.ev.push('pity'); } } }
    else if (this.holds.length) this.draw(this.holds.shift());
  }
  // 網が閉じたあと: ラッシュに入る、続く、黄金に上がる
  after() { if (!this.up) return; const g = this.goldUp && !this.gold; if (g) this.gold = true; if (!this.rush && !this.sure) this.pause = 3.2; this.ev.push(g ? 'gold' : this.rush ? 'again' : this.sure ? 'rush' : 'promo'); if (g) this.pause = 3; this.rush = true; this.goldUp = false; this.st = this.gold ? GST : ST; }
  // 渦潮の皿: 半径1のすり鉢を玉が回り、三つの穴のどれかに落ちる。穴の輪はゆっくり回る
  swirl(dt) {
    const c = this.cr; c.t += dt; c.a += dt * .7; if (c.ph === 'in') { if (c.t > 1.6) c.ph = 'roll'; return; } if (c.ph === 'end') { if (c.t > c.end) { this.cr = null; this.pause = 1; if (!c.win) this.ev.push('dishno'); this.goldUp = c.win; this.after(); } return; }
    for (let n = Math.max(1, Math.ceil(dt / .005)), h = dt / n; n-- && c.ph === 'roll';) { const d = Math.hypot(c.x, c.z); c.vx -= c.x * 7.2 * h; c.vz -= c.z * 7.2 * h; const k = 1 - h * (.3 + d * .12); c.vx *= k; c.vz *= k; c.x += c.vx * h; c.z += c.vz * h; if (d > .95) { const m = .95 / d; c.x *= m; c.z *= m; }
      const sp = Math.hypot(c.vx, c.vz); for (let i = 0; i < 3; i++) { const a = c.a + i * 2.0944, dx = Math.sin(a) * .34 - c.x, dz = Math.cos(a) * .34 - c.z, q = Math.hypot(dx, dz); if (q < .17) { c.vx += dx * 26 * h; c.vz += dz * 26 * h; if (q < .1 && sp < .95) { c.ph = 'end'; c.hole = i; c.win = i === 0; c.end = c.t + 2; this.ev.push(c.win ? 'dishwin' : 'dishout'); break; } } }
      if (d < .16 && sp < .5) { const a = this.rand() * 6.28; c.vx += Math.sin(a) * .5; c.vz += Math.cos(a) * .5; } }
  }
  enter(k) { if (k === 'start') { if ((this.starts = (this.starts || 0) + 1) % 30 === 0 && !this.rush) this.gain(50, 'deli50'); this.hold(); this.gain(this.rush ? 1 : 4, k); } else if (k === 'side') this.gain(3, k); else { this.caught++; if (this.caught % 10 === 0 && this.caught < this.cap) { this.gap = .35; this.ev.push('round'); } this.gain(15, k); } }
  gain(n, e) { this.credit += n; if (this.right) this.total += n; this.ev.push(e); }
  step(dt) {
    this.logic(dt); for (let i = 0; i < 2; i++) { this.mill[i] += this.spin[i] * dt; this.spin[i] *= 1 - dt * .5; if (Math.abs(this.spin[i]) < 1) this.spin[i] = i ? -1 : 1; }
    for (let n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; n--;) for (const b of this.balls) this.move(b, h); this.balls = this.balls.filter(b => !b.out);
  }
  move(b, h) {
    if (b.out) return; b.t += h; if (b.t > 14) { b.out = 1; return; }
    if (b.s) { const s = b.s, d = b.x - 180; s.t += h; s.v -= d * 30 * h; s.v *= 1 - h * 1.1; b.x += s.v * h; b.y = STAGE - 6 - d * d / 260; if (s.t > s.end || s.t > .7 && Math.abs(d) < 4 && Math.abs(s.v) < 22) { b.s = null; b.y = STAGE + 2; b.vx = s.v * .2; b.vy = 20; } return; } // 役物の下の段をころがっている
    const y0 = b.y; b.vy += 560 * h; b.x += b.vx * h; b.y += b.vy * h;
    if (b.y < ARC.y) { const dx = b.x - ARC.x, dy = b.y - ARC.y, d = Math.hypot(dx, dy), m = ARC.r - R; if (d > m) { const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = ARC.x + nx * m; b.y = ARC.y + ny * m; if (v > 0) { const e = v > 90 ? 1.25 : 1; b.vx -= nx * v * e; b.vy -= ny * v * e; } } }
    else { const l = ARC.x - ARC.r + R, r = ARC.x + ARC.r - R; if (b.x < l) { b.x = l; b.vx = Math.abs(b.vx) * .5; } if (b.x > r) { b.x = r; b.vx = -Math.abs(b.vx) * .5; } }
    const hit = (x, y, r, k = 1.5) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d >= r || d < 1e-6) return 0; const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = x + nx * r; b.y = y + ny * r; if (v < 0) { b.vx -= nx * v * k; b.vy -= ny * v * k; b.vx += (this.rand() - .5) * 16; if (v < -60) this.ev.push('pin'); } return 1; };
    for (const [x, y] of PINS) if (Math.abs(b.y - y) < 9 && Math.abs(b.x - x) < 9) hit(x, y, R + PR);
    for (const [x, y, ux, uy, l] of RAILS) { const t = Math.max(0, Math.min(l, (b.x - x) * ux + (b.y - y) * uy)), px = x + ux * t, py = y + uy * t; if (Math.abs(b.x - px) < 7 && Math.abs(b.y - py) < 7) hit(px, py, R + 1.4, 1.35); }
    for (let i = 0; i < 2; i++) { const o = MILLS[i]; if (Math.abs(b.x - o.x) < 16 && Math.abs(b.y - o.y) < 16 && hit(o.x, o.y, MR + R, 1.3)) { const s = b.x < o.x ? -1 : 1; this.spin[i] += s * 3; b.vx += this.spin[i] * 5; } }
    // 役物の屋根と側面。左の横穴 (ワープ) に入ると、下の段へ出てくる
    const cx = 180, hw = (BOX.x1 - BOX.x0) / 2, k0 = Math.abs(b.x - cx) / hw, roof = BOX.y0 - (BOX.y0 - BOX.peak) * (1 - k0);
    if (Math.abs(b.x - cx) < hw + R && b.y > roof - R && b.y < BOX.y1) { const s = b.x < cx ? -1 : 1; if (y0 <= roof + 6 || b.y < BOX.y0) { b.y = roof - R; b.vx = b.vx * .8 + s * 22; b.vy = -Math.abs(b.vy) * .3; } else { if (s < 0 && Math.abs(b.y - WARP.y) < WARP.h) { b.s = { v: 150 + this.rand() * 60, t: 0, end: .6 + this.rand() * 1.7 }; b.x = 138; b.y = STAGE - 8; this.ev.push('warp'); return; } b.x = cx + s * (hw + R); b.vx = s * Math.abs(b.vx) * .4; } }
    const into = o => y0 < o.y && b.y >= o.y && Math.abs(b.x - o.x) < o.w;
    const k = into(START) || this.rush && !(this.net > 0) && into(MOUTH) ? 'start' : SIDES.some(into) ? 'side' : this.net > 0 && this.gap <= 0 && into(NET) ? 'net' : ''; if (k) { b.out = 1; this.enter(k); } else if (b.y > H + 8) b.out = 1;
  }
}
