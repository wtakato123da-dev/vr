// 遊技台「潮まわり」(スロット) と「大漁びより」(パチンコ)。中身は parlor.js、立体の台は slot3d.js と pachi3d.js。ここは操作、演出の順番、液晶の絵
import { Slot, Pachi, BET, LEFT, RIGHT, ST, GST, CEIL, PITY } from './parlor.js';
import { sfx, audio } from './audio.js';
import * as L from './lcd.js';
import { text, CALM } from './lcd.js';
import { FONT } from './world.js';
import { Counter, graph, panel } from './counter.js';
import { SlotCab } from './slot3d.js';
import { PachiCab } from './pachi3d.js';
const $ = id => document.getElementById(id), PRICE = 500, W = 360; // 一度に ¥500 ぶん借りる
export const RATE = { slot: 5, pachi: 1 }; // メダル1枚 ¥5、玉1つ ¥1。景品カードには、同じ数の「点」でたまる
const NONE = new Proxy({}, { get: () => () => {} }), G = { ink: '#17323a', paper: '#f8efda', red: '#e2452c', teal: '#1f9aa3', sun: '#ffd23f' }, yen = v => '¥' + Math.round(v).toLocaleString('ja-JP'), num = v => Math.round(v).toLocaleString('ja-JP');
const SYM = [
  c => { c.fillStyle = '#f0a58a'; c.beginPath(); c.moveTo(0, 20); c.arc(0, 2, 22, 2.7, 6.72); c.closePath(); c.fill(); c.strokeStyle = '#a5522f'; c.lineWidth = 2.5; for (let q = -2; q < 3; q++) { c.beginPath(); c.moveTo(0, 18); c.lineTo(q * 9, -15 + Math.abs(q) * 3); c.stroke(); } },
  c => { c.fillStyle = '#2f7fa8'; c.beginPath(); c.ellipse(-3, 0, 19, 11, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(12, 0); c.lineTo(25, -11); c.lineTo(25, 11); c.fill(); c.fillStyle = '#cfe6e6'; c.beginPath(); c.ellipse(-4, 5, 13, 4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-13, -3, 3.6, 0, 7); c.fill(); c.fillStyle = G.ink; c.beginPath(); c.arc(-14, -3, 1.8, 0, 7); c.fill(); },
  c => { c.strokeStyle = G.teal; c.lineWidth = 6; c.lineCap = 'round'; for (const y of [-11, 2, 15]) { c.beginPath(); for (let x = -22; x <= 22; x += 2) c.lineTo(x, y + Math.sin(x * .29) * 5); c.stroke(); } },
  c => { c.fillStyle = G.sun; c.beginPath(); c.moveTo(0, -14); c.lineTo(-26, -22); c.lineTo(-26, -6); c.fill(); c.beginPath(); c.moveTo(0, -14); c.lineTo(26, -22); c.lineTo(26, -6); c.fill(); c.fillStyle = '#f4efe4'; c.fillRect(-8, -8, 16, 30); c.fillStyle = G.red; c.fillRect(-8, -2, 16, 7); c.fillRect(-8, 11, 16, 7); c.fillStyle = G.ink; c.fillRect(-9, -19, 18, 11); c.fillStyle = '#fff3c4'; c.fillRect(-5, -17, 10, 8); c.fillStyle = G.red; c.beginPath(); c.moveTo(-10, -19); c.lineTo(0, -27); c.lineTo(10, -19); c.fill(); },
  c => { c.fillStyle = G.red; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.fillStyle = G.sun; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.fillStyle = G.red; c.font = `24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('満', 0, 1); },
  c => { c.fillStyle = '#8fb8b0'; c.beginPath(); c.arc(0, 2, 18, 0, 7); c.fill(); c.strokeStyle = '#54706a'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 2, 18, 0, 7); c.moveTo(-18, 2); c.lineTo(18, 2); c.moveTo(0, -16); c.lineTo(0, 20); c.stroke(); c.fillStyle = '#54706a'; c.fillRect(-4, -23, 8, 6); }];
export const sym = (c, i, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); SYM[i](c); c.restore(); };

// AR・ラッシュ中のつぶやきと、ボーナス中の物語
const TALK = [['nagi', '潮見食堂の出前、急ぐよ!'], ['nagi', '波止場グランプリで会おう'], ['nagi', '大環状線、飛ばしていくよ'], ['nagi', '潮風PAで弁当にしよう'], ['hero', '街の平和は任せて'], ['hero', '潮が満ちる、力もね'], ['isekai', '異世界でも出前は出前'], ['isekai', 'この剣、まだ冴えてる']];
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
    this.g = g; this.m = null; this.cabs = {}; this.power = LEFT; const el = this.el = $('arcade'), main = $('aPlay'), up = () => { this.held = false; }; this.up = up;
    main.addEventListener('pointerdown', e => { e.preventDefault(); this.press(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) main.addEventListener(k, up);
    // 台を直接さわる: スロットはレバーと三つのボタンと PUSH、パチンコは画面を押しているあいだ打つ
    el.addEventListener('pointerdown', e => { if (!this.m || e.target.closest('button,input,label,#aHow')) return; const h = this.cab.scene && this.cab.hit(e.clientX, e.clientY); if (h === 'push') return this.answer(); if (this.slot && typeof h === 'number' && this.m.spinning && !this.ask) return this.stop(h); this.press(); }); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
    const on = (id, f) => { $(id).onclick = () => { f(); $(id).blur(); }; }; on('aBuy', () => this.lend()); on('aQuit', () => this.quit()); on('aCard', () => this.quit(true)); on('aAuto', () => { this.auto = !this.auto; this.aw = 0; sfx('ui'); this.buttons(); }); on('aFast', () => { this.fast = !this.fast; sfx('ui'); this.buttons(); }); on('aHowB', () => { sfx('ui'); this.how(); }); on('aData2', () => this.datas()); on('aPowA', () => { this.manual = false; sfx('ui'); this.buttons(); }); $('aPow').oninput = () => { this.manual = true; this.buttons(); };
    addEventListener('keydown', e => { if (!this.m) return; if (e.code === 'Escape' || e.code === 'KeyE' && !e.repeat) { e.preventDefault(); return this.back(); } if (e.code === 'KeyB' && !e.repeat) return this.lend(); const d = { Digit1: 0, Digit2: 1, Digit3: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }[e.code]; if (d !== undefined && this.slot && e.target.type !== 'range') { e.preventDefault(); if (!e.repeat && this.m.spinning) this.stop(d); return; } if ((e.code === 'Space' || e.code === 'Enter') && !(e.target.tagName === 'BUTTON' && e.target !== main)) { e.preventDefault(); if (!e.repeat) this.press(); } }); addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') up(); }); addEventListener('blur', up);
  }
  get fxs() { return this.cab?.scene ? this.cab : NONE; } // 台がまだ描かれていないあいだは、何もしない
  get rate() { return RATE[this.slot ? 'slot' : 'pachi']; }
  get pack() { return PRICE / this.rate; }
  // seat に台の状態を預けるので、席を立ってもラッシュは残る
  open(type, high, seat) {
    const slot = this.slot = type === 'slot', A = slot ? Slot : Pachi, k = seat?.m instanceof A ? 'm' : seat?.m2 instanceof A ? 'm2' : seat?.m ? 'm2' : 'm'; this.m = seat?.[k] || new A(); if (seat) seat[k] = this.m; this.C = this.m.data ||= new Counter(slot); this.c1 = this.m.credit; this.re = null; this.cab = this.cabs[type] ||= slot ? new SlotCab(this.g) : new PachiCab(this.g); this.cab.jump = 1;
    Object.assign(this, { ban: null, tz: 0, sc: null, cut: null, pz: 0, gt: 0, run: 0, held: false, auto: false, fast: false, manual: false, t: 0, flash: 0, pinT: 0, netT: 0, paid: 0, frz: 0, frzT: 1, bonus: null, who: null, ask: null, todo: [], gate: 0, helm: 0, tai: 0, flags: 0, hitS: 0, lab: '', mus: null, up0: 0, got: 0 }); this.m.high = high; if (this.m.cr) this.pz = 0; if (slot && this.m.mode === 'dotou') this.helm = 1;
    this.g.state = 'game'; this.unit = slot ? '枚' : '玉'; document.exitPointerLock?.(); document.body.classList.add('ui'); $('aTide').hidden = !high; $('aPowBox').hidden = slot; $('aFast').hidden = false; this.el.classList.toggle('pa', !slot); $('aBuy').textContent = `${this.pack}${this.unit}借りる ${yen(PRICE)}`; $('aHow').hidden = true; $('aPow').value = LEFT * 100; this.el.hidden = false; this.buttons();
    const s = this.g.save.seen ||= {}, n = slot ? 'slot68' : 'pachi68'; if (!s[n]) { s[n] = 1; this.how(); } this.say(this.hot() ? `ラッシュの続きだ! ${this.unit}を借りて再開` : `まず${this.unit}を借りよう`); this.hud();
  }
  buttons() { const a = $('aAuto'), f = $('aFast'); a.textContent = `オート: ${this.auto ? 'オン' : 'オフ'}`; a.classList.toggle('on', this.auto); f.textContent = `早送り: ${this.fast ? 'オン' : 'オフ'}`; f.classList.toggle('on', this.fast); $('aPowT').textContent = this.manual ? `打つ強さ ${$('aPow').value}` : '打つ強さ おまかせ'; $('aPowA').hidden = !this.manual; }
  how() {
    const d = $('aHow'); d.hidden = false; d.innerHTML = this.slot ? `<div><h2>潮まわりの遊び方</h2><p>1回3枚。レバーか「回す」でドラムを回し、三つのボタンで止める。<b>どの順に止めても、当たりは必ずそろう。</b>「オート」「早送り」もある。</p><p><b>潮の灯</b> … 上の灯台が光ったら、次の回転でかならずボーナス。赤7はラッシュ直行、BARは高波チャンスへ。</p><p><b>高波チャンス</b> … 8回転のうちに波を越えれば、大潮ラッシュ。</p><p><b>大潮ラッシュ</b> … 20回転。ベルが15枚になり、どんどん増える。終わりの「継続バトル」に勝てば、次のセットへ。</p><p><b>怒涛タイム</b> … 舵輪が降りてくる5回転。毎回かならず回転数が上乗せ。最後の1回は大きい (最高 +300)。</p><p><b>満月ラッシュ</b> … ${5}連チャンか、ドラムの逆回転で突入。ベルは30枚、継続率85%。</p><p><b>大団円</b> … 一度のラッシュで約8,000枚出すと、完走。</p><p>${CEIL}回転当たらなければ、必ずラッシュ。メダルは1枚 ${yen(5)}。景品カードに貯めて、カウンターの景品と換えることもできる。</p><button>はじめる</button></div>` : `<div><h2>大漁びよりの遊び方</h2><p>「打つ」か画面を押しているあいだ、玉が出る。<b>強さはおまかせ</b>でよい (自分で変えることもできる)。「オート」なら打ちっぱなし。</p><p>弱く打つと左の道へ。まん中の下の「始動」に入ると、液晶の絵が回る。同じ絵が三つそろえば大当たり。</p><p><b>右打ち</b> … 大当たりとラッシュのあいだは、強く打って右の道へ。大漁網は1つ入るごとに15玉。10個で1ラウンド、大きい当たりは10ラウンドで約1,500玉。</p><p><b>大漁ラッシュ</b> … ${ST}回転。その間に当たれば、また${ST}回転にもどって連チャン。</p><p><b>渦潮の皿</b> … ラッシュ中の当たりのあと、皿が出ることがある。玉が金の穴に落ちれば、黄金ラッシュ。</p><p><b>黄金ラッシュ</b> … 当たりがすべて10ラウンド。「全回転」でも突入する。</p><p><b>海神タイム</b> … ${PITY}回転当たらなければ、とても当たりやすくなる。</p><p>玉は1つ ${yen(1)}。景品カードに貯めて、カウンターの景品と換えることもできる。</p><button>はじめる</button></div>`; d.querySelector('button').onclick = () => { sfx('ui'); d.hidden = true; };
  }
  // データカウンターを大きく見る
  get all() { const P = this.g.save.pd ||= {}; return P[this.slot ? 'slot' : 'pachi'] ||= { tot: 0, first: 0, rush: 0, best: 0, top: 0 }; }
  datas() { sfx('ui'); const d = $('aHow'), A = this.all, C = this.C; C.on = this.hot() || !this.slot && this.m.net > 0; d.hidden = false; panel(d, C, { tot: A.tot + C.tot - (C.s0?.tot || 0), first: A.first + C.first - (C.s0?.first || 0), rush: A.rush + C.rush - (C.s0?.rush || 0), best: Math.max(A.best, C.best), top: Math.max(A.top, C.top) }, () => { sfx('ui'); d.hidden = true; }); }
  // 席を立つときに、通算へ足す (同じ台を二度数えないように、前に足した分を覚えておく)
  book() { const A = this.all, C = this.C, o = C.s0 ||= { tot: 0, first: 0, rush: 0 }; for (const k in o) { A[k] += C[k] - o[k]; o[k] = C[k]; } A.best = Math.max(A.best, C.best); A.top = Math.max(A.top, C.top); }
  // 出入りと回転を数える
  count() { const m = this.m, C = this.C, d = m.credit - this.c1; this.c1 = m.credit; C.move(d); C.ren = m.chain; C.best = Math.max(C.best, m.best || 0); if (!this.slot && m.reel && m.reel !== this.re) { this.re = m.reel; C.game(m.rush); } }
  back() { if (!$('aHow').hidden) $('aHow').hidden = true; else this.quit(); }
  hot() { const m = this.m; return !!m && (this.slot ? m.rushing : m.rush); }
  // 液晶の場面を差しこむ。draw(c, 進み 0-1, 時間)
  scene(dur, draw) { this.sc = { t: 0, dur, draw }; }
  // 液晶いっぱいの告知。tone: 0 紺 1 赤 2 金
  show(main, sub = '', tone = 1, dur = 1.8, bits = 0, wait = 0) { this.ban = { t: -wait, main, sub, tone, dur }; if (bits) this.fxs.party(bits); }
  shout(t) { const e = $('aBig'); e.textContent = t; e.style.fontSize = `min(15vw,19vh,92px,${(88 / Math.max(...t.split('\n').map(q => [...q].length))).toFixed(1)}vw)`; e.classList.remove('on'); e.offsetWidth; e.classList.add('on'); }
  say(t) { this.msg = t; $('aMsg').textContent = t; }
  later(s, f) { this.todo.push([s, f]); }
  // PUSH を出して、押すか dur 秒たつと fn
  prompt(dur, fn) { this.ask = { t: 0, dur: this.auto || this.fast ? Math.min(dur, .8) : dur, fn }; sfx('heart'); }
  answer() { const a = this.ask; if (!a) return false; this.ask = null; sfx('stamp'); this.fxs.shake(.5); a.fn(); return true; }
  lend() { const s = this.g.save; if (s.money < PRICE) return this.say('お金が足りない'); s.money -= PRICE; this.paid += PRICE; this.count(); this.m.credit += this.pack; this.c1 = this.m.credit; this.fxs.pay(40); sfx('coin'); this.say(this.slot ? '回してみよう' : '「打つ」を押しつづけよう'); this.hud(); }
  quit(card) {
    const m = this.m; if (!m) return; const s = this.g.save, hot = this.hot(), back = m.credit * this.rate, d = back - this.paid, was = this.paid; this.count(); this.book(); m.credit = 0; if (card) s.pt = (s.pt || 0) + back; else s.money += back; if (d > 0) { s.cnt ||= {}; s.cnt.pwin = Math.max(s.cnt.pwin || 0, d); } this.m = null; this.ask = null; this.todo = []; this.mus = null; audio.rush = false; this.held = false; $('arcade').hidden = true; this.cab.close(); document.body.classList.remove('ui'); this.g.state = 'play'; this.g.store(); $('view').focus();
    this.g.ui.toast(!was && !back ? '席を立った' : card ? `景品カードに ${num(back)}点 貯めた (合計 ${num(s.pt)}点)` : d >= 0 ? `精算 ${yen(back)} (${yen(d)} の勝ち)` : `精算 ${yen(back)} (${yen(-d)} の負け)`); if (hot) this.g.ui.toast('ラッシュは残っている。同じ台に座れば続きから');
  }
  stop(i) { const m = this.m, n = m.n; if (m.stop(i)) { sfx(['clack', 'clack', 'stamp'][n], .8); this.fxs.burst([-2.66, 0, 2.66][m.last], 10, 1, 4, '#fff3c0', 5, .5); if (!m.spinning && !m.win && !m.ev.length) this.say(m.stock >= 0 ? '潮の灯がともっている。次で決めよう!' : 'はずれ'); return true; } }
  press() {
    const m = this.m; if (!m || !$('aHow').hidden) return; if (this.ask) return this.answer(); if (!this.slot) { this.held = true; if (m.credit < 1 && !m.balls.length) this.say('玉がない。借りて続けよう'); return; }
    if (m.spinning) this.stop(); else if (m.credit < BET && !m.replay) this.say('枚数が足りない。借りて続けよう'); else if (m.spin()) { this.C.game(m.rushing); sfx('door'); this.cab.lever0 = 1; this.gt = 0; if (m.mode === 'dotou') { this.fxs.spinWheel(26); this.fxs.sign2('?'); } this.say(m.rushing ? 'どこで止めてもそろう! どんどん回そう' : m.lamp ? '潮の灯がともっている。次で決めよう!' : 'ボタンは、どの順に押してもいい'); }
  }
  autoPlay(dt) { const m = this.m; if (this.ask || (this.aw -= dt) > 0 || m.cool > 0) return; if (!m.spinning && m.credit < BET && !m.replay) { this.auto = false; this.buttons(); return this.say('枚数が足りないのでオートを止めた'); } this.press(); this.aw = m.spinning ? .14 : .2; }
  step(dt) {
    const m = this.m; if (!m || !$('aHow').hidden) return; if (this.fast) dt *= this.slot ? 3 : 2; const c0 = m.credit; if (this.slot && this.auto) this.autoPlay(dt); this.t += dt; for (const k of ['flash', 'frz', 'tz', 'tai', 'flags', 'hitS']) this[k] = Math.max(0, this[k] - dt); this.pinT -= dt; this.netT -= dt; if (this.rs > 0 && (this.rs -= dt) <= 0) sfx('rush');
    for (const q of this.todo) q[0] -= dt; const due = this.todo.filter(q => q[0] <= 0); this.todo = this.todo.filter(q => q[0] > 0); for (const q of due) q[1](); if (this.ask) { if (this.slot) m.cool = Math.max(m.cool, .1); if ((this.ask.t += dt) > this.ask.dur) this.answer(); if (!this.slot && !m.ready) this.ask = null; }
    if (!this.slot) { this.power = this.manual ? $('aPow').value / 100 : m.right ? RIGHT : LEFT; if (this.auto && m.credit < 1 && !m.balls.length) { this.auto = false; this.buttons(); this.say('玉がなくなったのでオートを止めた'); } if (this.held || this.auto) for (let i = 0; i < (this.fast ? 2 : 1); i++) if (m.fire(this.power)) this.C.go(1); }
    if (this.slot) m.step(dt); else for (let n = Math.ceil(dt / .034), i = 0; i < n; i++) m.step(dt / n); for (const e of m.ev) this.slot ? this.slotEv(e) : this.pachiEv(e); m.ev.length = 0;
    this.count(); if (this.sc && (this.sc.t += dt) > this.sc.dur) this.sc = null; if (this.cut && (this.cut.t += dt) > 1.5) this.cut = null; if (this.ban && (this.ban.t += dt) > this.ban.dur) this.ban = null; if (this.slot) { if (m.spinning) this.gt += dt, this.run += dt; else if (!m.drama && m.mode !== 'battle') this.run += dt * .25; if (m.spinning && !this.wasSpin && (m.rushing || m.mode === 'ar') && Math.random() < .2) { const [k, line] = TALK[Math.random() * TALK.length | 0]; this.who = { k, line, t: this.t }; } this.wasSpin = m.spinning; }
    else { const pop = !m.cr && (m.reel?.called || m.reel?.kind === 4 || this.sc || this.ban && this.ban.tone > 0) && !(m.net > 0 && !this.sc && !this.ban) ? 1 : 0; this.pz += (pop - this.pz) * Math.min(1, dt * 9); if (m.ready && !this.ask && !this.asked) { this.asked = 1; this.prompt(9, () => m.push()); } if (!m.ready) this.asked = 0; const e = m.reel; if (e?.called && e.kind === 3 && e.t > 2.6 && !e.tai) { e.tai = 1; this.tai = 2.2; sfx('whoosh'); } }
    this.mus = this.slot ? m.mode === 'dotou' || this.ask ? 'hara' : m.full ? 'tairyo' : null : m.cr ? m.cr.ph === 'roll' ? 'hara' : 'shin' : m.gold ? 'tairyo' : m.reel?.called && m.reel.kind > 1 && m.reel.kind !== 4 ? 'hara' : null; audio.rush = !this.mus && (this.hot() || this.slot && m.mode === 'cz' || !this.slot && m.net > 0); if (m.credit > c0 + 100 && this.slot) this.got = m.credit; this.hud();
  }
  hud() {
    const m = this.m; if (!m) return; const put = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }, box = Math.floor(m.credit / (this.slot ? 1000 : 1500)); if (this.cr0 !== m.credit + this.unit) { this.cr0 = m.credit + this.unit; $('aCredit').innerHTML = `${num(m.credit)}<i>${this.unit}</i>`; } put('aYen', `所持金 ${yen(this.g.save.money)}${box ? ` ・ 箱 ${box}つ` : ''}`);
    put('aData', this.slot ? m.rushing ? `${m.full ? '満月' : '大潮'}ラッシュ ${m.chain}連・${m.mode === 'dotou' ? '怒涛' : '残り'}${m.left}回 ${m.gain >= 0 ? '+' : ''}${num(m.gain)}枚` : m.mode === 'ar' ? `ARタイム 残り${m.left}回転` : `${m.games}回転 (${CEIL}で必ずラッシュ)・最高${m.best}連` : m.rush ? `${m.gold ? '黄金' : '大漁'}ラッシュ ${m.chain}連・残り${m.st}回 ${m.total >= 0 ? '+' : ''}${num(m.total)}玉` : `${m.games}回転・当たり${m.hits}回・最高${m.best}連`);
    if ((this.gw = (this.gw || 0) - 1) < 0 && innerWidth > innerHeight) { this.gw = 20; const c = $('aMini').getContext('2d'); c.clearRect(0, 0, 340, 130); graph(c, this.C, 4, 4, 332, 122, { lw: 4 }); put('aMiniT', `総回転 ${num(this.C.tot)} ・ 差${this.unit} ${this.C.diff > 0 ? '+' : ''}${num(this.C.diff)}`); }
    const lab = this.ask ? 'PUSH!' : this.slot ? m.spinning ? `止める ${m.n + 1}/3` : m.lamp ? '狙え!' : '回す' : m.right ? '右打ち' : '打つ'; if (this.lab !== lab) { $('aPlay').textContent = this.lab = lab; $('aPlay').classList.toggle('push', !!this.ask); }
  }
  draw(r, dt) { if (this.m) this.cab.draw(r, dt, this); }
  ease(raw) { if (this.m) this.cab.ease(raw); }
  /* ---------- 出来事 ---------- */
  slotEv(e) {
    const m = this.m, B = this.fxs, big = (t, d) => { sfx(t); this.flash = d; };
    if (e.k === 'end') { this.count(); this.C.end(`${e.n}連 ${e.gain >= 0 ? '+' : ''}${num(e.gain)}枚`); }
    if (e.k === 'next' || e.k === 'end') { if (e.comp) return this.ending(e); return this.prompt(2.4, () => { m.cool = 2.2; this.over(e); }); }
    if ((e.k === 'dwin' || e.k === 'dlose') && !e.ok) { e.ok = 1; return this.prompt(1.9, () => { m.cool = 1.5; this.slotEv(e); }); }
    const any = Math.random() < .5 ? 'hero' : 'isekai', who = { lamp: [any, '当たりの気配!'], rush: ['hero', 'ラッシュ突入!'], cz: ['isekai', 'ここが勝負どころ!'], battle: ['isekai', '勝って続ける!'], add: [any, '上乗せ、いただき!'], dotou: ['hero', '大波に乗るよ!'], win: e.n >= 50 && (e.s === 4 ? ['hero', '決めたよ、赤7!'] : e.s === 3 && ['isekai', 'BAR、討ち取った!']) }[e.k];
    if (who) this.who = { k: who[0], line: who[1], t: this.t + (e.k === 'rush' || e.k === 'dotou' ? 1.9 : 0) };
    if (e.k === 'win') { B.pay(e.n); B.lines(e.s, m.stopAt); if (e.s > 2 && e.n >= 50) { this.count(); this.C[e.s === 4 ? 'red' : 'bar']++; this.C.hit(e.s === 4 ? '赤7' : 'BAR', !m.rushing || m.mode === 'rush' && m.chain === 1 && m.left === 20 && !m.gain); this.bonus = { t: this.t, n: e.n, kind: e.fever ? 'fever' : e.s === 4 ? 'red' : 'bar' }; m.cool = Math.max(m.cool, 2.8); big('win', 2.2); sfx('fan'); B.shake(.7); B.party(60); this.shout(e.s === 4 ? '赤7 ビッグ!' : 'BAR ボーナス'); this.say(`${e.n}枚の払い出し!`); } else { big('coin', .35); this.say(`${e.n}枚の払い出し`); } }
    if (e.k === 'deli') { sfx('win'); B.pay(30); this.who = { k: 'nagi', line: '出前20件達成! +30枚', t: this.t }; this.say('出前ボーナス 30枚!'); }
    if (e.k === 'ar') { sfx('pick'); this.who = { k: 'isekai', line: `ARタイム ${e.n}回!`, t: this.t + (e.n === 30 ? 3 : 1.9) }; this.say(`ARタイム突入。${e.n}回転はリプレイが続く`); } if (e.k === 'arend') this.say('ARタイム終了');
    // 逆回転: 水門が閉じ、暗い中でドラムが後ろへ流れて、7 でそろう
    if (e.k === 'freeze') { sfx('freeze'); this.frz = this.frzT = 3.4; this.gate = 1; this.ban = this.sc = null; B.shake(1); this.say('……!?'); this.later(1, () => { this.gate = 0; sfx('rumble'); this.scene(2.3, (c, k, t) => { c.fillStyle = '#04060d'; c.fillRect(0, 0, W, L.LH); const q = Math.min(1, Math.max(0, (k - .3) * 2)); L.moon(c, 180, 103, 80 * q + 1, G.sun); if (k > .55) text(c, '満月', 180, 106, 74 * Math.min(1, (k - .55) * 4), G.red, '#fff6c8'); }); }); this.later(2.7, () => { sfx('thunder'); sfx('fan'); this.shout('逆回転!!'); B.party(120); B.shake(1); this.flash = 1.2; }); }
    if (e.k === 'tease') { this.tn = e.n; this.tz = 2.4; if (!m.freeze) sfx('tease', e.n); } if (e.k === 'drama') { sfx('reach'); this.sc = null; this.show(L.DRAMA[e.n], '3回転の勝負!', 1, 1.1); this.say('勝負の演出! 勝てば潮の灯がともる'); } if (e.k === 'cut') { this.cut = { t: -.25, n: e.n, s: ['いける…!', '負けない!', '絶対に越える!!'][e.n - 1] }; sfx('tease', e.n); }
    if (e.k === 'dwin' || e.k === 'dlose') { const w = e.k === 'dwin'; sfx(w ? 'win' : 'end'); if (w) { this.flash = 1.4; B.party(50); B.shake(.6); } this.scene(w ? 2 : 1.4, (c, k, t) => L.drama(c, e.n, 2, 1, t, w ? 1 : -1, k)); this.say(w ? '勝利! 潮の灯がともった' : 'あと一歩だった…'); }
    if (e.k === 'lamp') { if (this.sc || this.ask) { this.ban = null; return this.say('潮の灯がともった! 次で決めよう'); } sfx('add'); this.show('潮の灯 点灯', '次でかならずそろう!', 0, 1.2); this.say('潮の灯がともった! 次で決めよう'); }
    if (e.k === 'cz') { big('alert', 1); this.show('高波チャンス', '8回転のうちに波を越えろ', 0, 1.4); this.say('高波チャンス! 越えればラッシュ'); } if (e.k === 'czend') { sfx('end'); this.scene(1.5, (c, k, t) => L.storm(c, 0, t, -1, k)); this.say('惜しい! また波を待とう'); }
    if (e.k === 'rush') { const H = this.C.hist[0]; this.C.rush++; if (H && !H.res && !this.C.cur) H.kind += ' → ラッシュ'; else this.C.hit(e.cz ? '高波 → ラッシュ' : 'ラッシュ'); big(e.cz ? 'win' : 'rush', 2.2); if (e.cz) this.scene(1.2, (c, k, t) => L.storm(c, 0, t, 1, k)); const w = e.cz ? 1 : 0; this.later(w, () => { this.shout(e.full ? '満月ラッシュ!!' : '大潮ラッシュ!'); B.party(e.full ? 150 : 90); B.shake(.9); sfx('cheer'); }); this.show(e.full ? '満月ラッシュ' : '大潮ラッシュ', e.full ? 'ベル30枚・継続85%' : `${m.left}回転 突入!`, 2, 1.9, 0, w); this.rs = w; this.say(e.full ? '満月ラッシュ! ベルが30枚になる' : '大潮ラッシュ突入! どこで止めてもそろう'); }
    if (e.k === 'add') { big('add', 1); this.scene(1.3, (c, k, t) => (m.full ? L.full : L.rush)(c, t, m.chain, e.n, k)); this.show(`+${e.n}回転`, '上乗せ!', e.n >= 50 ? 2 : 1, 1, e.n >= 30 ? 50 : 16); B.shake(.4); this.say(`${e.n}回転の上乗せ!`); }
    // 怒涛タイム: 水門 → 舵輪が降りる → 毎回の上乗せ → 合計
    if (e.k === 'dotou') { sfx('thunder'); this.gate = 1; B.shake(.8); this.bank = 0; this.dn = null; this.later(.9, () => { this.gate = 0; this.helm = 1; B.sign2('?'); B.spinWheel(14); this.shout('怒涛タイム!!'); sfx('rush'); B.party(80); }); this.say('怒涛タイム! 5回転、毎回かならず上乗せ'); }
    if (e.k === 'up') { this.bank = e.all; this.dn = { n: e.n, t: this.t }; B.sign2(`+${e.n}`, e.n >= 100 ? '#ff6ad0' : e.n >= 30 ? '#ffd23f' : '#fff'); B.wz = 1; B.spinWheel(5); big('add', .7); if (e.n >= 50) { sfx('fan'); this.shout(`+${e.n}!!`); } B.shake(Math.min(1, .3 + e.n / 100)); B.burst(0, 15.7, 3, Math.min(40, 8 + e.n), e.n >= 30 ? '#ffd23f' : '#8fe0ff', 11, .8); this.say(`${e.n}回転の上乗せ! 合計 +${e.all}`); }
    if (e.k === 'dend') { sfx('cheer'); sfx('win'); this.shout(`+${e.n}回転!!`); B.party(120); this.later(1.5, () => { this.helm = 0; }); this.say(`怒涛タイムで ${e.n}回転 上乗せ! ラッシュへもどる`); this.g.trophy?.max('dotou', e.n); }
    if (e.k === 'battle') { sfx('alert'); this.show('継続バトル', '3回転 大波を越えろ!', 1, 1.2); this.say('継続バトル! 越えれば次のセット'); }
  }
  // 継続バトルの結果 (PUSH のあと)
  over(e) {
    const m = this.m, B = this.fxs; if (e.k === 'next') { sfx('win'); this.flash = 2; B.shake(1); B.party(e.up ? 150 : 90); this.scene(1.4, (c, k, t) => L.battle(c, 2, 1, t, 1, k)); this.rs = .9; this.who = { k: 'hero', line: 'まだまだいくよ!', t: this.t + 3 }; this.shout(e.up ? '満月ラッシュ!!' : `${e.n}連チャン!`); if (e.up) { sfx('fan'); sfx('cheer'); this.g.trophy?.add('fullm'); } this.show(e.up ? '満月ラッシュ' : `${e.n}連チャン!`, e.up ? 'ベル30枚・継続85%' : `ラッシュ継続 ${m.left}回転`, 2, 1.8, 0, 1.1); this.say(e.up ? '5連チャン達成! 満月ラッシュに上がった' : `継続! ${e.n}連チャン目`); }
    else { sfx('end'); const res = `${e.n}連 ${e.gain >= 0 ? '+' : ''}${num(e.gain)}枚`; this.scene(3.2, (c, k, t) => k < .36 ? L.battle(c, 2, 1, t, -1, k / .36) : L.finale(c, t, res)); this.show('ラッシュ終了', res, 0, 1.2, 0, 1.1); this.say(`${e.n}連チャンで終了。おつかれさま`); }
  }
  ending(e) { const res = `${e.n}連 +${num(e.gain)}枚`; this.helm = this.gate = 0; this.ask = null; this.m.cool = 6; sfx('cheer'); sfx('fan'); this.flash = 4; this.scene(6, (c, k, t) => L.comp(c, k, t, res)); this.shout('大団円!!'); this.fxs.party(160); this.later(2.5, () => { this.fxs.party(120); sfx('cheer'); }); this.say('完走! 出しきった。おめでとう!'); this.g.trophy?.add('comp'); }
  pachiEv(e) {
    const m = this.m, B = this.fxs, say = (k, line) => { this.who = { k, line, t: this.t }; };
    if (e === 'pin') { if (this.pinT <= 0) { sfx('pin'); this.pinT = .05; } return; } if (e === 'net') { B.pay(15); if (this.netT <= 0) { this.netT = .07; sfx('coin', .7); } B.burst(6, -5.6, 1.5, 3, '#ffd88a', 6, .6); return; } if (e === 'start') { this.hitS = .25; B.pay(m.rush ? 1 : 4); return sfx('ui'); } if (e === 'side') { B.pay(3); return sfx('ui'); } if (e === 'warp') return sfx('whoosh', .5); if (e === 'round') return sfx('pick');
    if (e === 'premium') { this.bonus = { t: this.t, n: 300, kind: 'fever' }; this.who = null; B.pay(120); sfx('freeze'); return this.say('潮時プレミアム! +300玉'); }
    if (e === 'deli50') { say('nagi', '出前30件達成! +50玉'); B.pay(30); sfx('win'); return this.say('出前ボーナス 50玉!'); }
    if (e === 'herotime') { say('hero', 'ヒーロータイム20回!'); return this.say('20回転は当たりやすい'); } if (e === 'pity') { sfx('rumble'); sfx('horn'); this.show('海神タイム', '次の当たりはもうすぐ!', 2, 1.8, 30); this.shout('海神タイム!'); return this.say('海神タイム! とても当たりやすい'); }
    const C = { reach1: ['nagi', '出前の勘が騒ぐ!'], reach2: ['hero', '一本釣り、任せて!'], reach3: ['isekai', '大漁旗を掲げろ!'], rush: ['hero', 'ラッシュ突入!'], again: ['isekai', 'まだ続くよ!'], hot: ['isekai', '気配がする…'] }[e]; if (C) say(...C);
    if (e === 'hot') { sfx('tease', 3); this.show(m.reel?.c === 3 ? '激アツ' : '大群接近', '', m.reel?.c === 3 ? 2 : 1, .8); } if (e === 'reach1') { sfx('reach'); this.say('リーチ!'); } if (e === 'reach2') { sfx('reach'); this.show('一本釣り勝負', '釣り上げろ!', 1, 1); this.say('一本釣り勝負! 期待できる'); } if (e === 'reach3') { sfx('rush'); this.flags = 6; B.shake(.5); this.show('大漁旗リーチ', '激アツ!', 2, 1.2, 30); this.say('大漁旗リーチ! 激アツ'); }
    if (e === 'reach5') { sfx('fan'); sfx('cheer'); this.flags = 7; this.tai = 2; this.flash = 5; B.party(150); B.shake(1); this.ban = this.who = null; this.shout('全回転!!'); this.say('全回転! 黄金ラッシュ確定'); }
    if (e === 'hit' || e === 'big') { const b = e === 'big'; this.C.hits++; this.C.hit(`${m.cap / 10}ラウンド`, m.chain === 1); sfx('win'); sfx('fan'); this.sc = null; this.flash = 2; this.tai = 2.2; this.flags = 4; B.party(b ? 150 : 90); B.shake(.9); this.shout(m.chain > 1 ? `${m.chain}連チャン!` : b ? '特大漁!!' : '大漁!'); this.show(b ? '10ラウンド' : `${m.cap / 10}ラウンド`, '右打ち! 大漁網をねらえ', 2, 1.3); this.say('大当たり! 右の大漁網へ'); this.g.trophy?.add('pahit'); }
    if (e === 'close' && !m.rush && !m.up) this.C.end(`1連 +${num(m.total)}玉`); if ((e === 'rush' || e === 'promo' || e === 'gold') && !this.C.in) { this.C.in = 1; this.C.rush++; } if (e === 'end') { this.C.in = 0; this.count(); this.C.end(`${m.chain}連 ${m.total >= 0 ? '+' : ''}${num(m.total)}玉`); }
    if (e === 'close') { sfx('pick'); this.say(`ここまで ${num(m.total)}玉`); if (!m.rush && !m.up) this.show('通常へ', 'また狙おう', 0, 1.1); }
    // 渦潮の皿
    if (e === 'dish') { sfx('whoosh'); this.ban = this.sc = null; this.shout('渦潮の皿'); this.say('金の穴に落ちれば、黄金ラッシュ!'); this.later(1.5, () => sfx('roll')); } if (e === 'dishout') { sfx('clack'); this.later(.4, () => sfx('end')); this.shout('おしい!'); } if (e === 'dishwin') { sfx('clack'); this.later(.25, () => { sfx('blast'); sfx('cheer'); sfx('fan'); B.party(160); B.shake(1); this.flash = 3; this.shout('金の穴!!'); }); } if (e === 'dishno') this.say('ラッシュは、そのまま続く');
    if (e === 'gold') { sfx('rush'); sfx('cheer'); this.tai = .8; this.flags = 6; B.party(160); B.shake(1); this.scene(2.6, (c, k, t) => { L.golden(c, t); text(c, '黄金ラッシュ', 180, 92, 52 + Math.max(0, .15 - k) * 300, '#fff6c8', '#a81a0a'); text(c, `${GST}回転・当たりは全部10ラウンド`, 180, 146, 20, '#fff', '#6a1a00'); }); this.shout('黄金ラッシュ!!'); this.say('黄金ラッシュ! 当たりはすべて10ラウンド'); this.g.trophy?.add('goldr'); }
    if (e === 'rush' || e === 'promo') { const up = e === 'promo'; sfx(up ? 'freeze' : 'rush'); if (up) { this.scene(2, (c, k, t) => L.revive(c, k, t)); this.rs = 1.1; } this.later(up ? 1.1 : 0, () => { this.shout('大漁ラッシュ!'); B.party(110); B.shake(.7); this.flash = 1.6; }); this.show('大漁ラッシュ', up ? '逆転 突入!' : `${ST}回転 突入!`, 2, 1.6, 0, up ? 1.9 : 0); this.say('大漁ラッシュ! そのまま右打ち'); } if (e === 'again') { sfx('rush'); this.show('ラッシュ継続', `残り${m.st}回転にもどった`, 2, 1.1, 40); this.say(`${m.chain}連チャン中! もう一度狙え`); } if (e === 'end') { sfx('end'); const res = `${m.chain}連 ${m.total >= 0 ? '+' : ''}${num(m.total)}玉`; this.scene(3, (c, k, t) => L.finale(c, t, res)); this.show('ラッシュ終了', res, 0, 1.2); this.say(`${m.chain}連チャンで終了。おつかれさま`); }
  }
  /* ---------- 液晶 ---------- */
  lcd(c, m) { c.save(); c.beginPath(); c.rect(0, 0, L.LW, L.LH); c.clip(); this.slot ? this.lcdS(c, m) : this.lcdP(c, m); this.cast(c); this.banner(c); c.restore(); }
  lcdS(c, m) {
    const t = this.t, k = Math.min(1, this.gt / 2), d = m.drama, hud = (a, b, e) => { c.fillStyle = '#17323ac8'; c.fillRect(0, 0, W, 27); text(c, a, 74, 14, 18, G.sun); text(c, b, 196, 14, 18, '#fff'); if (e) text(c, e, 298, 14, 16, '#fff'); }, tot = `${m.chain}連 ${m.gain >= 0 ? '+' : ''}${m.gain}枚`;
    if (this.sc) this.sc.draw(c, this.sc.t / this.sc.dur, t); else if (m.mode === 'dotou' || this.helm) L.dotou(c, t, m.mode === 'dotou' ? m.left : 0, this.bank || 0, 0, 0); else if (m.mode === 'cz') { L.storm(c, m.left, t, 0, 0); hud('高波チャンス', `残り${m.left}`); } else if (m.mode === 'rush') { (m.full ? L.full : L.rush)(c, t, m.chain, 0, 0); hud(m.full ? '満月ラッシュ' : '大潮ラッシュ', `残り${m.left}`, tot); } else if (m.mode === 'battle') { L.battle(c, Math.min(2, 3 - m.left), m.spinning ? k : 0, t, 0, 0); hud('継続バトル', `残り${m.left}`, tot); }
    else if (d) L.drama(c, d.id, Math.min(2, d.n), m.spinning ? k : 0, t, 0, 0); else { L.normal(c, (m.games / 25 | 0) % 3, t, this.run, m.lamp); if (!m.spinning && !this.tz) text(c, '潮まわり', 180, 66, 56, G.paper, G.red); if (m.lamp) text(c, '次でかならずそろう!', 180, 28, 24, '#fff', G.red); }
    if (this.tz > 0) L.school(c, this.tn, 1 - this.tz / 2.4, t); if (this.cut?.t > 0) L.cutin(c, this.cut.t / 1.5, this.cut.n, this.cut.s, t); this.pushMark(c);
  }
  pushMark(c) { if (!this.ask) return; const t = this.t, z = 1 + Math.abs(Math.sin(t * 9)) * .12; c.fillStyle = '#0009'; c.fillRect(0, 0, W, L.LH); L.rays(c, 180, 103, '#ff5a2a44', t * 6, 14); c.save(); c.translate(180, 96); c.scale(z, z); text(c, 'PUSH!', 0, 0, 78, '#fff3b0', '#c8101a'); c.restore(); const k = 1 - this.ask.t / this.ask.dur; if (this.slot) { c.fillStyle = '#fff3'; c.fillRect(70, 160, 220, 10); c.fillStyle = G.sun; c.fillRect(70, 160, 220 * k, 10); } }
  // パチンコの液晶: 三つの絵と、リーチの物語
  lcdP(c, m) {
    const t = this.t, e = m.reel, q = m.rush ? m.gold ? .32 : .42 : .8, called = e?.called, from = m.from, k = called ? (e.t - from) / (e.len - from) : 0, fin = k > .8, end = fin ? e.hit ? 1 : -1 : 0, ek = fin ? (k - .8) / .2 : 0, story = called && e.kind > 1;
    if (this.sc) return this.sc.draw(c, this.sc.t / this.sc.dur, t); if (m.cr) { L.uzu(c, t, m.cr.win ? 1 : 0); text(c, m.cr.ph === 'end' ? m.cr.win ? '金の穴!!' : 'おしい…' : '金の穴へ入れ!', 180, 178, 32, m.cr.win ? G.sun : '#fff', G.ink); return; }
    if (m.net > 0) { L.fleet(c, 1, t, 1, (t * .5) % 1); c.fillStyle = '#17323ad0'; c.fillRect(0, 0, W, 44); text(c, `${m.round}/${m.cap / 10} ラウンド`, 110, 23, 28, G.sun, G.ink); text(c, `+${num(m.total)}玉`, 270, 23, 28, '#fff', G.red); return; }
    if (e?.kind === 5) { const z = Math.max(0, k); L.zen(c, z, t); if (z > .22) for (let i = 0; i < 3; i++) { const a = i * 2.094 + (1 - fin) * t * 2.2, f = fin ? Math.min(1, ek * 3) : 0, x = (1 - f) * (180 + Math.cos(a) * 96) + f * (74 + i * 106), y = (1 - f) * (103 + Math.sin(a) * 50) + f * 103, s = (e.r[0] + (fin ? 0 : Math.floor(t * 2.4))) % 6, u = 2.3 + f * .9; c.fillStyle = '#fffdf0e0'; c.beginPath(); c.arc(x, y, u * 28, 0, 7); c.fill(); sym(c, s, x, y, u * .92); } return; }
    if (e?.kind === 4) L.whale(c, e.t / e.len, t); else if (story && e.kind === 2) L.fight(c, Math.min(1, k / .8), t, end, ek, 1); else if (story) L.fleet(c, Math.min(1, k / .8), t, end, ek); else if (m.gold) L.golden(c, t); else L.deep(c, t, m.rush, e?.c || 0);
    for (let i = 0; i < 3; i++) { const stop = e ? [.55 * q, .95 * q, e.len - (e.kind && e.kind < 4 ? .2 * (e.len - from) : .05)][i] : 0, going = e && e.t < stop, slow = i === 1 ? 0 : called && k > .45, s = going ? Math.floor(e.t * (i === 2 && slow ? 3 : 15) + i * 2) % 6 : e ? e.r[i] : m.show[i], ph = going && !(i === 2 && slow) ? (e.t * 15 % 1 - .5) * 46 : 0; if (story && i === 2 && !fin) continue; const px = story ? [34, 326, 180][i] : [68, 292, 180][i], py = story ? i === 2 ? 96 : 40 : 100 + ph, sc = story ? i === 2 ? 2.4 * (1 + (1 - Math.min(1, ek * 4))) : 1 : 1.95; c.fillStyle = '#fffaf0d8'; c.beginPath(); c.arc(px, py, sc * 29, 0, 7); c.fill(); c.globalAlpha = going && !slow ? .7 : 1; sym(c, s, px, py, sc * .92); c.globalAlpha = 1; }
    if (called && !story && !fin) text(c, 'リーチ!', 180, 182, 34, G.sun, G.red); if (story && fin) text(c, e.hit ? e.kind === 2 ? '釣った!!' : '大漁だ!!' : e.kind === 2 ? '逃げられた…' : 'あと少し…', 180, 180, 38, e.hit ? G.sun : '#dfe9ea', e.hit ? G.red : G.ink); if (story && !fin && k > .36 && k < .6) L.cutin(c, (k - .36) / .24, e.cut || 1, e.kind === 2 ? '逃がさない!' : 'みんな行くよ!', t);
    if (!called) { if (m.rush) { c.fillStyle = '#17323ab8'; c.fillRect(0, 0, W, 30); text(c, m.gold ? '黄金ラッシュ' : '大漁ラッシュ', 76, 16, 21, G.sun, G.red); text(c, `残り${m.st}`, 198, 16, 22, '#fff', G.ink); text(c, `+${num(Math.max(0, m.total))}`, 300, 16, 22, '#fff', G.ink); } else if (m.pity) text(c, '海神タイム', 180, 20, 26, '#8fe0ff', G.ink); else if (m.heroLeft > 0) text(c, `ヒーロータイム ${m.heroLeft}`, 180, 20, 22, '#fff', G.ink); } this.pushMark(c);
  }
  banner(c) {
    const b = this.ban; if (!b || b.t < 0 || this.ask || this.helm) return; const a = Math.min(1, b.t * 7, (b.dur - b.t) * 6), y = 104, z = 1 + Math.max(0, .18 - b.t) * 4, col = [['#17323a', G.teal, G.paper, G.ink], ['#8e1f16', G.red, '#fff', '#5a120c'], ['#c4341f', G.sun, '#fff6c8', '#8e1f16']][b.tone];
    c.save(); c.globalAlpha = Math.max(0, a); c.beginPath(); c.rect(0, y - 72, W, 144); c.clip(); c.fillStyle = col[0]; c.fillRect(0, y - 72, W, 144); c.fillStyle = col[1]; c.globalAlpha *= .5; for (let q = 0; q < 12; q++) { const r = q * Math.PI / 6 + (CALM ? 0 : this.t * .5); c.beginPath(); c.moveTo(180, y); c.arc(180, y, 300, r, r + .26); c.fill(); } c.globalAlpha = Math.max(0, a); c.fillRect(0, y - 72, W, 5); c.fillRect(0, y + 67, W, 5);
    c.translate(180, y - (b.sub ? 16 : 0)); c.scale(z, z); text(c, b.main, 0, 0, Math.min(62, 330 / [...b.main].length), col[2], col[3]); c.restore(); if (b.sub) { c.save(); c.globalAlpha = Math.max(0, a); text(c, b.sub, 180, y + 40, Math.min(25, 320 / [...b.sub].length), G.paper, col[3]); c.restore(); }
  }
  // 人物のカットインと、ボーナス中の物語
  cast(c) {
    if (this.ask || this.helm) return; const B = this.bonus, b = B ? this.t - B.t : 9, w = this.who, age = w ? this.t - w.t : 9;
    if (b >= 0 && b < 2.7) { const page = Math.min(2, b / .9 | 0), [k, line] = STORY[B.kind][page]; cutin(c, k, line, b - page * .9); c.save(); c.textAlign = 'center'; c.font = '900 34px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#000'; const t = `GET ${Math.round(B.n * Math.min(1, b / 2.2))}${this.slot ? '枚' : '玉'}`; c.strokeText(t, 180, 184); c.fillStyle = '#ffd23f'; c.fillText(t, 180, 184); c.restore(); return; }
    if (age >= 0 && age < 1.5 && !this.sc && !(this.ban?.t >= 0) && !(this.m.reel?.called && this.m.reel.kind > 1)) cutin(c, w.k, w.line, age);
  }
}
