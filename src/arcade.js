// 遊技台の画面。中身は parlor.js、ここは描画と操作だけ
import { Slot, Pachi, STRIPS, LEN, BET, W, H, R, PR, PINS, BOX, START, SIDES, NET, MOUTHS, ST, CEIL } from './parlor.js';
import { sfx, audio } from './audio.js';
import * as L from './lcd.js';
import { text, CALM } from './lcd.js';
import { FONT } from './world.js';
const $ = id => document.getElementById(id), YEN = 4, LEND = 25; // 1 枚・1 玉 = 4 円
const G = { ink: '#17323a', paper: '#f8efda', red: '#e2452c', teal: '#1f9aa3', sun: '#ffd23f' };
// 絵柄: 貝・魚・波・灯台・満月・浮き玉。中心 (0,0)、半径 24 ほど
const SYM = [
  c => { c.fillStyle = '#f0a58a'; c.beginPath(); c.moveTo(0, 20); c.arc(0, 2, 22, 2.7, 6.72); c.closePath(); c.fill(); c.strokeStyle = '#a5522f'; c.lineWidth = 2.5; for (let q = -2; q < 3; q++) { c.beginPath(); c.moveTo(0, 18); c.lineTo(q * 9, -15 + Math.abs(q) * 3); c.stroke(); } },
  c => { c.fillStyle = '#2f7fa8'; c.beginPath(); c.ellipse(-3, 0, 19, 11, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(12, 0); c.lineTo(25, -11); c.lineTo(25, 11); c.fill(); c.fillStyle = '#cfe6e6'; c.beginPath(); c.ellipse(-4, 5, 13, 4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-13, -3, 3.6, 0, 7); c.fill(); c.fillStyle = G.ink; c.beginPath(); c.arc(-14, -3, 1.8, 0, 7); c.fill(); },
  c => { c.strokeStyle = G.teal; c.lineWidth = 6; c.lineCap = 'round'; for (const y of [-11, 2, 15]) { c.beginPath(); for (let x = -22; x <= 22; x += 2) c.lineTo(x, y + Math.sin(x * .29) * 5); c.stroke(); } },
  c => { c.fillStyle = G.sun; c.beginPath(); c.moveTo(0, -14); c.lineTo(-26, -22); c.lineTo(-26, -6); c.fill(); c.beginPath(); c.moveTo(0, -14); c.lineTo(26, -22); c.lineTo(26, -6); c.fill(); c.fillStyle = '#f4efe4'; c.fillRect(-8, -8, 16, 30); c.fillStyle = G.red; c.fillRect(-8, -2, 16, 7); c.fillRect(-8, 11, 16, 7); c.fillStyle = G.ink; c.fillRect(-9, -19, 18, 11); c.fillStyle = '#fff3c4'; c.fillRect(-5, -17, 10, 8); c.fillStyle = G.red; c.beginPath(); c.moveTo(-10, -19); c.lineTo(0, -27); c.lineTo(10, -19); c.fill(); },
  c => { c.fillStyle = G.red; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.fillStyle = G.sun; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.fillStyle = G.red; c.font = `24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('満', 0, 1); },
  c => { c.fillStyle = '#8fb8b0'; c.beginPath(); c.arc(0, 2, 18, 0, 7); c.fill(); c.strokeStyle = '#54706a'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 2, 18, 0, 7); c.moveTo(-18, 2); c.lineTo(18, 2); c.moveTo(0, -16); c.lineTo(0, 20); c.stroke(); c.fillStyle = '#54706a'; c.fillRect(-4, -23, 8, 6); }];
export const sym = (c, i, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); SYM[i](c); c.restore(); };

// スロットの絵柄: チェリー ベル スイカ BAR 7 リプレイ
function mark(c, s, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = 'round';
  const dot = (px, py, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); };
  if (s === 0) { c.strokeStyle = '#2f7d32'; c.lineWidth = 4; c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(-4, -18, 14, -22); c.moveTo(12, 10); c.lineTo(14, -22); c.stroke(); dot(-13, 10, 12, '#d81e2c'); dot(13, 12, 12, '#d81e2c'); }
  else if (s === 1) { c.fillStyle = '#f2b81c'; c.beginPath(); c.moveTo(-24, 14); c.quadraticCurveTo(-14, 8, -14, -6); c.arc(0, -6, 14, Math.PI, 0); c.quadraticCurveTo(14, 8, 24, 14); c.closePath(); c.fill(); dot(0, 19, 6, '#b9780c'); }
  else if (s === 2) { c.fillStyle = '#2f7d32'; c.beginPath(); c.arc(0, -10, 32, 0, Math.PI); c.fill(); c.fillStyle = '#e5383b'; c.beginPath(); c.arc(0, -10, 25, 0, Math.PI); c.fill(); for (const px of [-11, 0, 11]) dot(px, 0, 2.5, '#222'); }
  else if (s === 3) { c.fillStyle = '#17222b'; c.fillRect(-34, -15, 68, 30); c.fillStyle = '#fff'; c.font = 'bold 24px sans-serif'; c.fillText('BAR', 0, 2); }
  else if (s === 4) { c.font = '900 52px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#ffd23f'; c.strokeText('7', 0, 3); c.fillStyle = '#d81e2c'; c.fillText('7', 0, 3); }
  else { c.fillStyle = '#1f6fd0'; c.fillRect(-36, -14, 72, 28); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.fillText('REPLAY', 0, 1); }
  c.restore();
}

// AR・ラッシュ中のつぶやきと、ボーナス中の物語
const TALK = [['nagi', '潮見食堂の出前、急ぐよ!'], ['nagi', '波止場グランプリで会おう'], ['nagi', '首都高、飛ばしていくよ'], ['nagi', '潮風PAで弁当にしよう'], ['hero', '街の平和は任せて'], ['hero', '潮が満ちる、力もね'], ['isekai', '異世界でも出前は出前'], ['isekai', 'この剣、まだ冴えてる']];
const STORY = {
  red: [['nagi', '始まりは一件の出前'], ['hero', '潮の力で街を守る'], ['hero', '潮時シティ、大団円!']],
  bar: [['nagi', '気づけば見知らぬ空'], ['isekai', '剣を取って進むよ'], ['isekai', '帰り道は自分で開く!']],
  fever: [['hero', 'ふたつの力が重なる'], ['isekai', '世界を越えて来たよ'], ['nagi', '潮時フィーバー!']],
};
// ヒーローと異世界のカットイン (age は出てからの秒)
export function cutin(c, kind, line, age) {
  const hero = kind === 'hero', plain = kind === 'nagi', x = 70 - Math.max(0, 1 - age * 5) * 260, y = 108;
  const path = (f, p) => { c.fillStyle = f; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); };
  const dot = (f, a, b, r) => { c.fillStyle = f; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); };
  c.save(); path(hero ? '#0f6fa6ee' : plain ? '#b4561eee' : '#3a2466ee', [[0, 40], [360, 20], [360, 178], [0, 198]]);
  for (let i = 0; i < 9; i++) path('#ffffff22', [[x, y], [360, i * 34 - 40], [360, i * 34 - 28]]);
  c.translate(x, y);
  if (!plain) path(hero ? '#c9f7ff' : '#b5242f', [[-22, 4], [-64, 62], [-6, 46], [30, 62], [18, 4]]); // マフラー / マント
  path(hero ? '#19a7c8' : plain ? '#e2852c' : '#6b7a8f', [[-26, 8], [26, 8], [32, 66], [-32, 66]]);
  path('#ffd23f', hero ? [[0, 18], [11, 32], [0, 46], [-11, 32]] : [[-30, 46], [30, 46], [30, 54], [-30, 54]]);
  if (!hero && !plain) { c.save(); c.translate(42, 22); c.rotate(.5); path('#eef6ff', [[-6, -78], [0, -90], [6, -78], [6, 6], [-6, 6]]); path('#ffd23f', [[-18, 6], [18, 6], [18, 13], [-18, 13]]); path('#6b4023', [[-4, 13], [4, 13], [4, 34], [-4, 34]]); c.restore(); }
  dot('#4a3426', 0, -28, 38); dot('#f3c9a0', 0, -22, 31);
  path('#4a3426', [[-34, -30], [-24, -60], [6, -66], [34, -46], [32, -28], [16, -44], [8, -30], [-6, -46], [-20, -28]]);
  if (hero) { path('#0d6c9c', [[-30, -30], [-4, -24], [0, -27], [4, -24], [30, -30], [26, -14], [8, -12], [0, -18], [-8, -12], [-26, -14]]); }
  for (const q of [-12, 12]) { dot('#fff', q, -20, 7); dot(hero ? '#17222b' : '#2d6fb0', q + 1, -19, 4); dot('#fff', q + 2.5, -21, 1.5); }
  c.strokeStyle = '#8a4030'; c.lineWidth = 2; c.beginPath(); c.arc(0, -8, 6, .3, 2.8); c.stroke();
  c.restore();
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#000';
  for (const [t, ty, px, f] of [[hero ? 'ヒーロー ナギ' : plain ? '運び屋 ナギ' : '異世界の剣士 ナギ', 74, 14, '#ffd23f'], [line, 112, 24, '#fff']]) { c.font = `900 ${px}px sans-serif`; c.strokeText(t, 232, ty, 210); c.fillStyle = f; c.fillText(t, 232, ty, 210); }
  c.restore();
}

export class Arcade {
  constructor(g) {
    this.g = g; this.m = null; this.c = $('acv').getContext('2d'); const main = $('aPlay'), up = () => { this.held = false; };
    main.addEventListener('pointerdown', e => { e.preventDefault(); this.press(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) main.addEventListener(k, up); main.addEventListener('contextmenu', e => e.preventDefault());
    $('aBuy').onclick = () => { this.lend(); $('aBuy').blur(); }; $('aQuit').onclick = () => this.quit();
    addEventListener('keydown', e => { if (!this.m) return; if (e.code === 'Escape' || e.code === 'KeyE' && !e.repeat) { e.preventDefault(); return this.quit(); } if (e.code === 'KeyB' && !e.repeat) return this.lend(); if ((e.code === 'Space' || e.code === 'Enter') && !(e.target.tagName === 'BUTTON' && e.target !== main)) { e.preventDefault(); if (!e.repeat) this.press(); } }); addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') up(); }); addEventListener('blur', up);
  }
  // seat に台の状態を預けるので、席を立ってもラッシュは残る
  open(type, high, seat) {
    const slot = this.slot = type === 'slot'; this.m = seat?.m || (slot ? new Slot() : new Pachi()); if (seat) seat.m = this.m; this.ban = null; this.bits = []; this.tz = 0; this.sc = null; this.cut = null; this.pz = 0; this.gt = 0; this.run = 0; this.m.high = high; this.held = false; this.t = 0; this.flash = 0; this.pinT = 0; this.paid = 0; this.g.state = 'game'; this.unit = slot ? '枚' : '玉'; document.exitPointerLock?.();
    $('aName').textContent = slot ? '潮まわり' : '大漁びより'; $('aHow').textContent = slot ? '1回3枚。回して、左から順に止める。5ラインのどれかに同じ絵が揃えば当たり。チェリーは左の窓に出れば当たり。リプレイはもう1回無料。当選した役はどこで止めても引き込みます' : '押しつづけて玉を打つ。強さを調整し、中央の口へ入れると絵が回る'; $('aTide').hidden = !high; $('aHow').hidden = false; $('aPowBox').hidden = slot; $('aBuy').textContent = `¥${YEN * LEND}で${LEND}${this.unit}借りる`; $('arcade').hidden = false; this.auto = this.fast = false; this.bonus = this.who = null; this.speedButtons(); this.say(this.hot() ? 'ラッシュの続きだ! ' + this.unit + 'を借りて再開' : 'まず' + this.unit + 'を借りよう'); this.draw();
  }
  // オート (回して止めるまで自動) と早送り (3倍速)。スロットだけに出す
  speedButtons() {
    if (!this.spd) { const box = document.createElement('div'); box.style.cssText = 'display:flex;gap:8px;justify-content:center;margin:4px 0';
      const [a, f] = [0, 1].map(() => { const b = document.createElement('button'); b.className = 'b s'; box.append(b); return b; });
      a.onclick = () => { this.auto = !this.auto; this.aw = 0; sfx('ui'); this.speedButtons(); }; f.onclick = () => { this.fast = !this.fast; sfx('ui'); this.speedButtons(); };
      $('aData').after(box); this.spd = { box, a, f }; }
    this.spd.box.style.display = this.slot ? 'flex' : 'none'; this.spd.a.textContent = `オート: ${this.auto ? 'オン' : 'オフ'}`; this.spd.f.textContent = `早送り: ${this.fast ? 'オン' : 'オフ'}`;
  }
  autoPlay(dt) {
    const m = this.m; if ((this.aw -= dt) > 0 || m.cool > 0) return;
    if (!m.spinning && m.credit < BET && !m.replay) { this.auto = false; this.speedButtons(); return this.say('枚数が足りないのでオートを止めた'); }
    this.press(); this.aw = m.spinning ? .3 : .5;
  }
  hot() { const m = this.m; return !!m && (this.slot ? m.rushing : m.rush); }
  // 画面いっぱいの告知。tone: 0 紺 1 赤 2 金
  // 液晶の場面を差しこむ。draw(c, 進み 0-1, 時間)
  scene(dur, draw) { this.sc = { t: 0, dur, draw }; }
  show(main, sub = '', tone = 1, dur = 1.8, bits = 0, wait = 0) { this.ban = { t: -wait, main, sub, tone, dur }; for (let i = 0; i < bits; i++) this.bits.push({ x: Math.random() * W, y: -20 - Math.random() * 200, v: 150 + Math.random() * 150, a: Math.random() * 7, c: ['#ffd23f', '#fff3c4', '#ff8a5a', '#6ff0e2'][i % 4] }); }
  say(t) { this.msg = t; $('aMsg').textContent = t; }
  lend() { const s = this.g.save; if (s.money < YEN * LEND) return this.say('お金が足りない'); s.money -= YEN * LEND; this.paid += YEN * LEND; this.m.credit += LEND; $('aHow').hidden = true; sfx('pick'); this.say(this.slot ? '回してみよう' : '強さは目盛りの三分の一あたりが狙い目'); }
  quit() { const m = this.m; if (!m) return; const hot = this.hot(), back = m.credit * YEN, d = back - this.paid; m.credit = 0; this.g.save.money += back; this.m = null; audio.rush = false; this.held = false; $('arcade').hidden = true; this.g.state = 'play'; this.g.store(); this.g.ui.toast(!this.paid ? '席を立った' : d >= 0 ? `精算 ¥${back} (¥${d} の勝ち)` : `精算 ¥${back} (¥${-d} の負け)`); if (hot) this.g.ui.toast('ラッシュは残っている。同じ台に座れば続きから'); }
  press() {
    const m = this.m; if (!m) return; if (!this.slot) { this.held = true; if (m.credit < 1 && !m.balls.length) this.say('玉がない。借りて続けよう'); return; }
    if (m.spinning) { if (m.stop()) { sfx('ui'); if (!m.spinning && !m.win && !m.ev.length) this.say(m.stock >= 0 ? '潮の灯がともっている。当たりの絵を狙え!' : 'はずれ'); } }
    else if (m.credit < BET && !m.replay) this.say('枚数が足りない。借りて続けよう'); else if (m.spin()) { sfx('door'); this.gt = 0; this.say(m.rushing ? 'どこで止めても揃う! どんどん回そう' : m.lamp ? '潮の灯がともっている。当たりの絵を狙え!' : '左から順に止めよう'); }
  }
  step(dt) {
    const m = this.m; if (!m) return; if (this.slot && this.fast) dt *= 3; if (this.slot && this.auto) this.autoPlay(dt); this.t += dt; this.flash = Math.max(0, this.flash - dt); this.frz = Math.max(0, (this.frz || 0) - dt); this.pinT -= dt; if (this.rs > 0 && (this.rs -= dt) <= 0) sfx('rush'); if (!this.slot && this.held) m.fire($('aPow').value / 100); m.step(dt);
    for (const e of m.ev) this.slot ? this.slotEv(e) : this.pachiEv(e); m.ev.length = 0; if (this.sc && (this.sc.t += dt) > this.sc.dur) this.sc = null; if (this.cut && (this.cut.t += dt) > 1.5) this.cut = null; if (this.slot) { if (m.spinning) this.gt += dt, this.run += dt; else if (!m.drama && m.mode !== 'battle') this.run += dt * .25; } const pop = !this.slot && (m.reel?.called || m.reel?.kind === 4 || this.sc || this.ban) ? 1 : 0; this.pz += (pop - this.pz) * Math.min(1, dt * 9); audio.rush = this.hot() || this.slot && m.mode === 'cz'; if (this.ban && (this.ban.t += dt) > this.ban.dur) this.ban = null; for (const b of this.bits) { b.y += b.v * dt; b.a += dt * 5; } this.bits = this.bits.filter(b => b.y < H + 10); this.tz = Math.max(0, this.tz - dt); this.draw();
  }
  slotEv(e) {
    const m = this.m, big = (t, d) => { sfx(t); this.flash = d; };
    const any = Math.random() < .5 ? 'hero' : 'isekai', who = { lamp: [any, '当たりの気配!'], rush: ['hero', 'ラッシュ突入!'], next: ['hero', 'まだまだいくよ!'], cz: ['isekai', 'ここが勝負どころ!'], battle: ['isekai', '勝って続ける!'], add: [any, '上乗せ、いただき!'], win: e.n >= 50 && (e.s === 4 ? ['hero', '決めたよ、赤7!'] : ['isekai', 'BAR、討ち取った!']) }[e.k];
    if (who) this.who = { k: who[0], line: who[1], t: this.t };
    if (e.k === 'win' && e.n >= 50) { this.bonus = { t: this.t, n: e.n, kind: e.fever ? 'fever' : e.s === 4 ? 'red' : 'bar' }; m.cool = Math.max(m.cool, 4.5); }
    if (e.k === 'deli') { sfx('win'); this.who = { k: 'nagi', line: '出前20件達成! +30枚', t: this.t }; this.say('出前ボーナス 30枚!'); }
    if (e.k === 'ar') { sfx('pick'); this.who = { k: 'isekai', line: `ARタイム ${e.n}回!`, t: this.t + (e.n === 30 ? 4.3 : 1.9) }; this.say(`ARタイム突入。${e.n}回転はリプレイが続く`); } if (e.k === 'arend') this.say('ARタイム終了');
    if (e.k === 'win') { if (e.n >= 50) { big('win', 1.6); this.show(e.s === 4 ? '7 ビッグ!' : 'BAR ボーナス', `${e.n}枚`, 1, 1.5, 24); this.say(`${e.n}枚の払い出し!`); } else { big('pick', .5); this.say(`${e.n}枚の払い出し`); } }
    if (e.k === 'freeze') { sfx('freeze'); this.frz = 2.6; this.say('……!?'); } if (e.k === 'tease') { this.tn = e.n; this.tz = 2.4; if (!m.freeze) sfx('tease', e.n); } if (e.k === 'drama') { sfx('reach'); this.sc = null; this.show(L.DRAMA[e.n], '3回転の勝負!', 1, 1.1); this.say('勝負の演出! 勝てば潮の灯がともる'); } if (e.k === 'cut') { this.cut = { t: -.35, n: e.n, s: ['いける…!', '負けない!', '絶対に越える!!'][e.n - 1] }; sfx('tease', e.n); }
    if (e.k === 'dwin' || e.k === 'dlose') { const w = e.k === 'dwin'; sfx(w ? 'win' : 'end'); this.scene(w ? 2.2 : 1.7, (c, k, t) => L.drama(c, e.n, 2, 1, t, w ? 1 : -1, k)); this.say(w ? '勝利! 潮の灯がともった' : 'あと一歩だった…'); this.dw = w; }
    if (e.k === 'lamp') { if (this.sc) { this.ban = null; return this.say('潮の灯がともった! 灯台か満月を狙え'); } sfx('add'); this.show('潮の灯 点灯', '当たりの絵を狙え!', 0, 1.3); this.say('潮の灯がともった! 灯台か満月を狙え'); }
    if (e.k === 'cz') { big('alert', 1); this.show('高波チャンス', '8回転のうちに波を越えろ', 0, 1.6); this.say('高波チャンス! 越えればラッシュ'); } if (e.k === 'czend') { sfx('end'); this.scene(1.8, (c, k, t) => L.storm(c, 0, t, -1, k)); this.say('惜しい! また波を待とう'); }
    if (e.k === 'rush') { big(e.cz ? 'win' : 'rush', 2.2); if (e.cz) this.scene(1.5, (c, k, t) => L.storm(c, 0, t, 1, k)); this.show('大潮ラッシュ', `${m.left}回転 突入!`, 2, 2.1, 60, e.cz ? 1.3 : 0); this.rs = e.cz ? 1.3 : 0; this.say('大潮ラッシュ突入! どこで止めても揃う'); } if (e.k === 'add') { big('add', 1); this.scene(1.5, (c, k, t) => L.rush(c, t, m.chain, e.n, k)); this.show(`+${e.n}回転`, '上乗せ!', e.n >= 50 ? 2 : 1, 1.1, e.n >= 30 ? 50 : 16); this.say(`${e.n}回転の上乗せ!`); }
    if (e.k === 'battle') { sfx('alert'); this.show('継続バトル', '3回転 大波を越えろ!', 1, 1.5); this.say('継続バトル! 越えれば次のセット'); } if (e.k === 'next') { big('win', 2); this.scene(1.7, (c, k, t) => L.battle(c, 2, 1, t, 1, k)); this.rs = 1.4; this.show(`${e.n}連チャン!`, `ラッシュ継続 ${m.left}回転`, 2, 1.8, 60, 1.3); this.say(`継続! ${e.n}連チャン目`); } if (e.k === 'end') { sfx('end'); const res = `${e.n}連 ${e.gain >= 0 ? '+' : ''}${e.gain}枚`; this.scene(4.2, (c, k, t) => k < .36 ? L.battle(c, 2, 1, t, -1, k / .36) : L.finale(c, t, res)); this.show('ラッシュ終了', res, 0, 1.3, 0, 1.4); this.say(`${e.n}連チャンで終了。おつかれさま`); }
  }
  pachiEv(e) {
    const say = (k, line) => { this.who = { k, line, t: this.t }; };
    if (e === 'premium') { this.bonus = { t: this.t, n: 300, kind: 'fever' }; this.who = null; sfx('freeze'); return this.say('潮時プレミアム! 大当たり30個ぶん'); }
    if (e === 'deli50') { say('nagi', '出前30件達成! +50球'); sfx('win'); return this.say('出前ボーナス 50球!'); }
    if (e === 'herotime') { say('hero', 'ヒーロータイム20回!'); return this.say('20回転は当たりやすい'); }
    if (e === 'big' && !this.m.reel) this.bonus = { t: this.t, n: 200, kind: Math.random() < .5 ? 'red' : 'bar' };
    const C = { reach1: ['nagi', '出前の勘が騒ぐ!'], reach2: ['hero', '一本釣り、任せて!'], reach3: ['isekai', '大漁旗を掲げろ!'], hit: ['nagi', '大当たり、まいど!'], rush: ['hero', 'ラッシュ突入!'], again: ['isekai', 'まだ続くよ!'], hot: ['isekai', '気配がする…'] }[e]; if (C) say(...C);
    const m = this.m; if (e === 'pin') { if (this.pinT <= 0) { sfx('pin'); this.pinT = .06; } } else if (e === 'start' || e === 'side' || e === 'net') sfx('ui'); if (e === 'hot') { sfx('tease', 3); this.show(m.reel?.c === 3 ? '激アツ' : '大群接近', '', m.reel?.c === 3 ? 2 : 1, .8); }
    if (e === 'reach1') { sfx('reach'); this.say('リーチ!'); } if (e === 'reach2') { sfx('reach'); this.show('一本釣り勝負', '釣り上げろ!', 1, 1); this.say('一本釣り勝負! 期待できる'); } if (e === 'reach3') { sfx('rush'); this.show('大漁旗リーチ', '激アツ!', 2, 1.4, 30); this.say('大漁旗リーチ! 激アツ'); }
    if (e === 'hit' || e === 'big') { sfx('win'); this.sc = null; this.flash = 1.6; this.show(m.chain > 1 ? `${m.chain}連チャン!` : e === 'big' ? '特大漁!' : '大漁!', e === 'big' ? '網が長く開く 打ちこめ!' : '開いた網へ打ちこめ', 2, 1.6, 50); this.say('網が開いた! 打ちこめ'); } if (e === 'close') { sfx('pick'); this.say(`網が閉じた。ここまで${m.total}玉`); if (!m.rush && !m.up) this.show('通常へ', 'また狙おう', 0, 1.3); }
    if (e === 'rush' || e === 'promo') { const up = e === 'promo'; sfx(up ? 'freeze' : 'rush'); if (up) { this.scene(2, (c, k, t) => L.revive(c, k, t)); this.rs = 1.1; } this.show('大漁ラッシュ', up ? '逆転 突入!' : `${ST}回転 突入!`, 2, 1.8, 60, up ? 1.9 : 0); this.say('大漁ラッシュ! 両脇の魚の口も開いた'); } if (e === 'again') { sfx('rush'); this.show('ラッシュ継続', `残り${ST}回転に復活`, 2, 1.6, 40); this.say(`${m.chain}連チャン中! もう一度狙え`); } if (e === 'end') { sfx('end'); const res = `${m.chain}連 ${m.total >= 0 ? '+' : ''}${m.total}玉`; this.scene(3.4, (c, k, t) => L.finale(c, t, res)); this.show('ラッシュ終了', res, 0, 1.3); this.say(`${m.chain}連チャンで終了。おつかれさま`); }
  }
  overlay(c) {
    if (this.frz > 0 && this.slot) { c.fillStyle = '#04090d'; c.fillRect(0, 0, W, H); const k = 2.6 - this.frz; if (k > 1.6) { c.fillStyle = G.sun; c.beginPath(); c.arc(180, 240, 90 * Math.min(1, (k - 1.6) * 1.6), 0, 7); c.fill(); text(c, '満月', 180, 240, 60 * Math.min(1, (k - 1.6) * 1.6) + 1, G.red); } return; }
    for (const b of this.bits) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.c; c.fillRect(-4, -2.5, 8, 5); c.restore(); } const b = this.ban; if (!b || b.t < 0) return; const a = Math.min(1, b.t * 7, (b.dur - b.t) * 6), y = this.slot ? 104 : 157, z = 1 + Math.max(0, .18 - b.t) * 4, col = [['#17323a', G.teal, G.paper, G.ink], ['#8e1f16', G.red, '#fff', '#5a120c'], ['#c4341f', G.sun, '#fff6c8', '#8e1f16']][b.tone];
    c.save(); c.globalAlpha = Math.max(0, a); c.beginPath(); c.rect(0, y - 72, W, 144); c.clip(); c.fillStyle = col[0]; c.fillRect(0, y - 72, W, 144); c.fillStyle = col[1]; c.globalAlpha *= .5; for (let q = 0; q < 12; q++) { const r = q * Math.PI / 6 + (CALM ? 0 : this.t * .5); c.beginPath(); c.moveTo(180, y); c.arc(180, y, 300, r, r + .26); c.fill(); } c.globalAlpha = Math.max(0, a); c.fillRect(0, y - 72, W, 5); c.fillRect(0, y + 67, W, 5);
    c.translate(180, y - (b.sub ? 16 : 0)); c.scale(z, z); text(c, b.main, 0, 0, Math.min(62, 330 / [...b.main].length), col[2], col[3]); c.restore(); if (b.sub) { c.save(); c.globalAlpha = Math.max(0, a); text(c, b.sub, 180, y + 40, Math.min(25, 320 / [...b.sub].length), G.paper, col[3]); c.restore(); }
  }
  // スロット上部の液晶。差しこみの場面があればそれを、なければ今の状態の場面を描く
  lcd(c, m) {
    const t = this.t, k = Math.min(1, this.gt / 2.6), d = m.drama; c.save(); c.beginPath(); c.rect(0, 0, L.LW, L.LH); c.clip(); const hud = (a, b, e) => { c.fillStyle = '#17323ac8'; c.fillRect(0, 0, W, 27); text(c, a, 74, 14, 18, G.sun); text(c, b, 196, 14, 18, '#fff'); if (e) text(c, e, 298, 14, 16, '#fff'); };
    if (this.sc) this.sc.draw(c, this.sc.t / this.sc.dur, t); else if (m.mode === 'cz') { L.storm(c, m.left, t, 0, 0); hud('高波チャンス', `残り${m.left}`); } else if (m.mode === 'rush') { L.rush(c, t, m.chain, 0, 0); hud('大潮ラッシュ', `残り${m.left}`, `${m.chain}連 ${m.gain >= 0 ? '+' : ''}${m.gain}枚`); } else if (m.mode === 'battle') { L.battle(c, 3 - m.left, m.spinning ? k : 0, t, 0, 0); hud('継続バトル', `残り${m.left}`, `${m.chain}連 ${m.gain >= 0 ? '+' : ''}${m.gain}枚`); }
    else if (d) L.drama(c, d.id, Math.min(2, d.n), m.spinning ? k : 0, t, 0, 0); else { L.normal(c, (m.games / 25 | 0) % 3, t, this.run, m.lamp); if (!m.spinning && !this.tz) text(c, '潮まわり', 180, 66, 56, G.paper, G.red); if (m.lamp) text(c, '当たりの絵を狙え!', 180, 28, 24, '#fff', G.red); }
    if (this.tz > 0) L.school(c, this.tn, 1 - this.tz / 2.4, t); if (this.cut?.t > 0) L.cutin(c, this.cut.t / 1.5, this.cut.n, this.cut.s, t); c.restore();
  }
  // パチンコ中央の液晶。ふだんは役物の中、勝負どころで手前に大きくせり出す
  screen(c, m) {
    const t = this.t, z = this.pz, e = m.reel, lp = (a, b) => a + (b - a) * z, x = lp(BOX.x0 + 4, 8), y = lp(BOX.y0 + 5, 60), w = lp(BOX.x1 - BOX.x0 - 8, 344), h = w * L.LH / L.LW, q = m.rush ? .5 : 1, called = e?.called, from = m.rush ? .6 : 1.2, k = called ? (e.t - from) / (e.len - from) : 0, fin = k > .8, end = fin ? e.hit ? 1 : -1 : 0, ek = fin ? (k - .8) / .2 : 0;
    if (z > .03) { c.fillStyle = '#0d1f26'; c.beginPath(); c.roundRect(x - 6, y - 6, w + 12, h + 12, 8); c.fill(); c.strokeStyle = m.rush || e?.kind === 3 ? G.sun : '#c99a62'; c.lineWidth = 3; c.stroke(); } c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(w / L.LW, w / L.LW);
    const story = called && e.kind > 1; if (this.sc) this.sc.draw(c, this.sc.t / this.sc.dur, t); else if (m.net > 0) L.fleet(c, 1, t, 1, (t * .5) % 1); else if (e?.kind === 4) L.whale(c, e.t / e.len, t); else if (story && e.kind === 2) L.fight(c, Math.min(1, k / .8), t, end, ek, 1); else if (story) L.fleet(c, Math.min(1, k / .8), t, end, ek); else L.deep(c, t, m.rush, e?.c || 0);
    if (!this.sc && !(m.net > 0)) for (let i = 0; i < 3; i++) { const stop = e ? [.7 * q, 1.15 * q, e.len - (e.kind && e.kind < 4 ? .2 * (e.len - from) : .05)][i] : 0, going = e && e.t < stop, slow = i === 1 ? 0 : called && k > .45, s = going ? Math.floor(e.t * (i === 2 && slow ? 3 : 13) + i * 2) % 6 : e ? e.r[i] : m.show[i], ph = going && !(i === 2 && slow) ? (e.t * 13 % 1 - .5) * 40 : 0; if (story && i === 2 && !fin) continue; const px = story ? [34, 326, 180][i] : [68, 292, 180][i], py = story ? i === 2 ? 96 : 40 : 100 + ph, sc = story ? i === 2 ? 2.4 * (1 + (1 - Math.min(1, ek * 4))) : 1 : 1.9; c.fillStyle = '#fffaf0d8'; c.beginPath(); c.arc(px, py, sc * 29, 0, 7); c.fill(); c.globalAlpha = going && !slow ? .7 : 1; sym(c, s, px, py, sc * .92); c.globalAlpha = 1; }
    if (called && !story && !fin) text(c, 'リーチ!', 180, 182, 34, G.sun, G.red); if (story && fin) text(c, e.hit ? e.kind === 2 ? '釣った!!' : '大漁だ!!' : e.kind === 2 ? '逃げられた…' : 'あと少し…', 180, 180, 38, e.hit ? G.sun : '#dfe9ea', e.hit ? G.red : G.ink); if (story && !fin && k > .42 && k < .68) L.cutin(c, (k - .42) / .26, e.cut || 1, e.kind === 2 ? '逃がさない!' : 'みんな行くよ!', t); if (m.rush && !called && !this.sc && !m.net) text(c, `残り${m.st}`, 180, 184, 30, '#fff', G.red); c.restore();
  }
  draw() { const m = this.m; if (!m) return; $('aCredit').textContent = m.credit + this.unit; $('aData').textContent = this.slot ? m.rushing ? `ラッシュ ${m.chain}連目・残り${m.left}回転` : m.mode === 'ar' ? `ARタイム 残り${m.left}回転` : `${m.games}回転 (${CEIL}で必ずラッシュ)・最高${m.best}連` : m.rush ? `ラッシュ ${m.chain}連・残り${m.st}回転` : `${m.games}回転・当たり${m.hits}回・最高${m.best}連`; $('aYen').textContent = '所持金 ¥' + Math.round(this.g.save.money).toLocaleString('ja-JP'); const lab = this.slot ? m.spinning ? `止める (${m.n + 1}/3)` : '回す' : '打つ'; if (this.lab !== lab) $('aPlay').textContent = this.lab = lab; const c = this.c; c.setTransform(2, 0, 0, 2, 0, 0); this.slot ? this.drawSlot(c, m) : this.drawPachi(c, m); this.drawCast(c); this.overlay(c); }
  sky(c, h, r) { const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, r ? '#2a1050' : '#123a5a'); s.addColorStop(.6, r ? '#d8432f' : '#e0785a'); s.addColorStop(1, '#ffcf8a'); c.fillStyle = s; c.fillRect(0, 0, W, h); }
  lights(c, n, y) { for (let q = 0; q < n; q++) { c.fillStyle = (q + (this.t * (this.flash ? 14 : 3) | 0)) % 3 ? '#7a2a1c' : this.flash ? '#fff' : G.sun; c.beginPath(); c.arc(16 + q * (W - 32) / (n - 1), y, 4, 0, 7); c.fill(); } }
  drawSlot(c, m) {
    c.fillStyle = m.rushing ? '#a8301f' : m.mode === 'cz' ? '#24405e' : m.mode === 'ar' ? '#2f7d4a' : '#1b7f8c'; c.fillRect(0, 0, W, H); this.lcd(c, m);
    c.fillStyle = G.ink; c.beginPath(); c.roundRect(22, 221, 316, 184, 12); c.fill(); this.lights(c, 18, 213); const lamp = m.lamp; c.fillStyle = lamp ? (this.t * 4 | 0) % 2 ? '#fff' : '#6ff0e2' : '#24474f'; c.beginPath(); c.roundRect(120, 411, 120, 24, 12); c.fill(); text(c, '潮の灯', 180, 424, 15, lamp ? G.ink : '#4a7079');
    for (let k = 0; k < 3; k++) { const x = 36 + k * 98; c.save(); c.beginPath(); c.rect(x, 229, 92, 168); c.clip(); c.fillStyle = '#fbf6ea'; c.fillRect(x, 229, 92, 168); const p = m.pos[k], b = Math.floor(p), fast = m.spinning && m.stopAt[k] === null; c.globalAlpha = fast ? .65 : 1; for (let i = -2; i <= 3; i++) mark(c, STRIPS[k][(((b + i) % LEN) + LEN) % LEN], x + 46, 313 - (b + i - p) * 56); c.globalAlpha = 1; const s = c.createLinearGradient(0, 229, 0, 397); s.addColorStop(0, '#17323acc'); s.addColorStop(.25, '#17323a00'); s.addColorStop(.75, '#17323a00'); s.addColorStop(1, '#17323acc'); c.fillStyle = s; c.fillRect(x, 229, 92, 168); c.restore(); }
    c.strokeStyle = this.flash && (this.t * 5 | 0) % 2 ? G.sun : G.red; c.lineWidth = 3; c.strokeRect(32, 229, 296, 168); c.globalAlpha = .35; c.lineWidth = 2; for (const [l, r] of [[257, 257], [313, 313], [369, 369], [257, 369], [369, 257]]) { c.beginPath(); c.moveTo(26, l); c.lineTo(36, l); c.lineTo(324, r); c.lineTo(334, r); c.stroke(); } c.globalAlpha = 1; [[4, '160'], [3, '80'], [1, '9'], [2, '5'], [0, '2']].forEach(([s, v], i) => { const x = 32 + i * 69; mark(c, s, x, 457, .5); text(c, v, x + 31, 458, 14, G.paper, G.ink); });
  }
  drawCast(c) {
    if (!this.slot && this.m.rush) { const t = this.t; c.save(); c.textAlign = 'center'; c.font = '900 26px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#000'; c.fillStyle = `hsl(${(t * 240) % 360},95%,62%)`; const s = '右打ち ▶▶▶', x = 252 + Math.sin(t * 8) * 6; c.strokeText(s, x, 34); c.fillText(s, x, 34); c.lineWidth = 8; c.strokeStyle = c.fillStyle; c.strokeRect(4, 4, 352, 472); c.restore(); }
    if (!this.slot && this.bonus && this.t - this.bonus.t < 4.5) { const t = this.t; c.save(); c.translate(180, 240); for (let i = 0; i < 16; i++) { c.fillStyle = `hsla(${(i * 45 + t * 300) % 360},95%,60%,.3)`; c.beginPath(); c.moveTo(0, 0); const a = i * .393 + t * 1.5; c.arc(0, 0, 420, a, a + .2); c.fill(); } c.restore(); for (let i = 0; i < 40; i++) { c.fillStyle = '#e8eef5'; c.beginPath(); c.arc((i * 89) % 360, (i * 53 + t * 320) % 480, 5, 0, 7); c.fill(); } }
    const m = this.m, B = this.bonus, b = B ? this.t - B.t : 9;
    if (m.spinning && !this.wasSpin && (m.rushing || m.mode === 'ar') && Math.random() < .3) { const [k, line] = TALK[(Math.random() * TALK.length) | 0]; this.who = { k, line, t: this.t }; }
    this.wasSpin = m.spinning;
    if (b >= 0 && b < 4.5) { // ボーナス消化: 物語を3場面見ながら枚数が増える
      const page = Math.min(2, (b / 1.5) | 0), [k, line] = STORY[B.kind][page]; cutin(c, k, line, b - page * 1.5);
      c.save(); c.textAlign = 'center'; c.font = '900 34px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#000'; const t = `GET ${Math.round(B.n * Math.min(1, b / 4))}${this.slot ? '枚' : '球'}`; c.strokeText(t, 180, 208); c.fillStyle = '#ffd23f'; c.fillText(t, 180, 208); c.restore(); return;
    }
    const w = this.who, age = w ? this.t - w.t : 9; if (age >= 0 && age < 1.8) cutin(c, w.k, w.line, age);
  }
  drawPachi(c, m) {
    this.sky(c, H, m.rush); c.fillStyle = '#17697a'; c.beginPath(); c.moveTo(0, 290); for (let x = 0; x <= W; x += 6) c.lineTo(x, 290 + Math.sin(x * .04 + this.t) * 8); c.lineTo(W, H); c.lineTo(0, H); c.fill(); if (m.rush) { c.fillStyle = '#ffd23f2e'; for (let q = 0; q < 12; q++) { const r = q * Math.PI / 6 + (CALM ? 0 : this.t * .2); c.beginPath(); c.moveTo(180, 170); c.arc(180, 170, 420, r, r + .26); c.fill(); } text(c, '大漁ラッシュ', 180, 50, 36, G.sun, G.red); text(c, `${m.chain}連  残り${m.st}回転  ${m.total >= 0 ? '+' : ''}${m.total}玉`, 180, 84, 16, '#fff', G.ink); } else text(c, '大漁びより', 180, 62, 40, G.paper, G.red); this.lights(c, 18, 14); c.strokeStyle = '#c99a62'; c.lineWidth = 8; c.strokeRect(2, 2, W - 4, H - 4);
    const b = BOX, cx = 180; c.fillStyle = '#a5522f'; c.beginPath(); c.moveTo(b.x0 - 4, b.y0 + 2); c.lineTo(cx, b.y0 - 22); c.lineTo(b.x1 + 4, b.y0 + 2); c.fill(); c.fillStyle = G.ink; c.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); for (let q = 0; q < 4; q++) { const o = m.holds[q]; c.fillStyle = o ? ['#f4efe4', '#5fb8ff', '#ff4a30', '#ffd23f'][o.c] : '#3a5a62'; c.beginPath(); c.arc(cx - 24 + q * 16, b.y1 - 11, o?.c ? 6.5 : 4.5, 0, 7); c.fill(); }
    const cup = (o, f, t) => { c.fillStyle = f; c.beginPath(); c.moveTo(o.x - o.w - 3, o.y - 2); c.lineTo(o.x + o.w + 3, o.y - 2); c.lineTo(o.x + o.w - 1, o.y + 16); c.lineTo(o.x - o.w + 1, o.y + 16); c.fill(); if (t) text(c, t, o.x, o.y + 25, 12, G.paper, G.ink); }; cup(START, G.red, '始動'); SIDES.forEach(o => cup(o, G.teal)); if (m.rush) MOUTHS.forEach(o => { cup(o, G.sun); c.fillStyle = G.ink; for (const q of [-1, 1]) { c.beginPath(); c.arc(o.x + q * 5, o.y + 6, 2, 0, 7); c.fill(); } }); if (m.net > 0) { c.fillStyle = (this.t * 5 | 0) % 2 ? G.sun : '#fff3c4'; c.fillRect(NET.x - NET.w, NET.y - 3, NET.w * 2, 6); c.strokeStyle = '#fff'; c.lineWidth = 1.5; for (let q = -NET.w; q <= NET.w; q += 10) { c.beginPath(); c.moveTo(NET.x + q, NET.y); c.quadraticCurveTo(NET.x + q * .8, NET.y + 22, NET.x + q * .3, NET.y + 28); c.stroke(); } text(c, `あと${Math.ceil(m.net)}秒 ${m.total}玉`, 180, 408, 19, G.sun, G.ink); } else { c.fillStyle = '#6b4a2e'; c.fillRect(NET.x - NET.w, NET.y - 4, NET.w * 2, 9); text(c, '網', NET.x, NET.y, 11, '#c99a62'); }
    c.fillStyle = '#ffe9a8'; for (const [x, y] of PINS) { c.beginPath(); c.arc(x, y, PR, 0, 7); c.fill(); } for (const o of m.balls) { c.fillStyle = '#5a666c'; c.beginPath(); c.arc(o.x, o.y, R, 0, 7); c.fill(); c.fillStyle = '#eef6f8'; c.beginPath(); c.arc(o.x - 1.2, o.y - 1.4, R * .62, 0, 7); c.fill(); }
    this.screen(c, m);
  }
}
