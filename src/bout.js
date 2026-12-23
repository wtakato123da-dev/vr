// リングの試合の土台: 始まりと終わり、ボタンと方向盤、体力の表示、カメラ。中身は boxing.js と wrestle.js
import { clamp } from './world.js';
import { body } from './gym.js';
import { sfx } from './audio.js';
import { Boxing } from './boxing.js';
import { Wrestle } from './wrestle.js';
const $ = id => document.getElementById(id), R = Math.random;
export const RING = { x: 5000, z: 0, y: .9, r: 2.85 };
const MOVE = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] };
export class Bout {
  constructor(g, io) {
    this.g = g; this.io = io; this.on = 0; this.held = {}; this.pad = { x: 0, z: 0 }; this.dirs = new Set(); this.box = new Boxing(this); this.wre = new Wrestle(this); const B = $('bBtn'), pad = $('bPad'), knob = $('bKnob');
    B.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || !this.on) return; e.preventDefault(); this.held[b.dataset.k] = e.pointerId; this.press(b.dataset.k); });
    const move = e => { const r = pad.getBoundingClientRect(), q = r.width / 2; let x = (e.clientX - r.left) / q - 1, z = (e.clientY - r.top) / q - 1; const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; } this.pad.x = d < .22 ? 0 : x; this.pad.z = d < .22 ? 0 : z; knob.style.transform = `translate(${x * q * .6}px,${z * q * .6}px)`; };
    pad.addEventListener('pointerdown', e => { if (!this.on) return; e.preventDefault(); this.pid = e.pointerId; move(e); }); addEventListener('pointermove', e => { if (this.pid === e.pointerId) move(e); });
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { for (const q in this.held) if (this.held[q] === e.pointerId) this.held[q] = 0; if (this.pid === e.pointerId) this.still(); });
    addEventListener('keydown', e => { if (!this.on || g.state !== 'bout') return; if (e.code === 'Escape') { e.stopImmediatePropagation(); return this.quit(); } if (this.m.stick && MOVE[e.code]) { e.preventDefault(); e.stopImmediatePropagation(); this.dirs.add(e.code); return this.keys(); } const b = this.btns?.find(b => b.key?.includes(e.code)); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; this.held[b.k] = e.code; this.press(b.k); });
    addEventListener('keyup', e => { for (const q in this.held) if (this.held[q] === e.code) this.held[q] = 0; if (this.dirs.delete(e.code)) this.keys(); }); addEventListener('blur', () => { this.held = {}; this.dirs.clear(); this.still(); });
    $('bQuit').onclick = () => this.quit(); }
  still() { this.pid = null; this.pad.x = this.pad.z = 0; $('bKnob').style.transform = ''; }
  keys() { let x = 0, z = 0; for (const k of this.dirs) { x += MOVE[k][0]; z += MOVE[k][1]; } const d = Math.hypot(x, z) || 1; this.pad.x = x / d; this.pad.z = z / d; }
  /* ---------- 始まりと終わり ---------- */
  open(mode, foe, end, o = {}) {
    const g = this.g; this.mode = mode; this.m = this[mode]; this.F = foe; this.end = end; this.o = o; this.on = 1; this.t = 0; this.sure = 0; this.held = {}; this.dirs.clear(); this.still(); this.easy = foe.g < 1; this.b = body(g.save); this.bid = null; this.C = null; this.note = null; this.barOn = 0;
    $('bMe').querySelector('b').textContent = 'ナギ'; $('bFoe').querySelector('b').textContent = foe.name; $('bWhat').textContent = mode === 'box' ? '必殺' : '歓声'; $('bFoeT').textContent = foe.tag; $('bPad').hidden = !this.m.stick; g.state = 'bout'; $('bout').hidden = false; $('bout').dataset.m = mode; document.exitPointerLock?.(); this.m.open(foe, o); sfx('gong'); this.ui(); this.hud(); }
  get me() { return this.m.me; }
  get foe() { return this.m.foe; }
  quit() { if (!this.on || this.ph === 'end') return; if (!this.sure || this.t - this.sure > 3) { this.sure = this.t || .01; this.io.toast('もう一度押すと棄権する'); return; } this.finish(0, '棄権'); }
  finish(win, how, note) { if (this.ph === 'end') return; this.win = win; this.how = how; this.note = note; this.barOn = 0; this.go('end', note ? 4.6 : 3.6); this.m.over?.(); this.say(win ? 'ナギの勝ち!' : `${this.F.name}の勝ち`, 9, note ? `${how} ・ ${note}` : how); this.cue(''); sfx('gong'); if (win) { sfx('win'); this.io.cheer(1); } this.ui(); }
  close() { if (!this.on) return; this.on = 0; $('bout').hidden = true; this.g.state = 'play'; const f = this.end; this.end = null; f?.(this.win, this.how, this.m.result?.()); }
  abort() { if (!this.on) return; this.on = 0; this.end = null; $('bout').hidden = true; }
  go(ph, t = 0) { this.ph = ph; this.pt = 0; this.dur = t; }
  say(t, s = 1, sub = '') { this.bigT = s; $('bBig').textContent = t; $('bSub').textContent = sub; const p = $('bBig').parentNode; p.hidden = !t; p.classList.toggle('long', t.length > 6); }
  cue(t, c = '') { const e = $('bCue'); if (e.textContent !== t) e.textContent = t; if (e.className !== c) e.className = c; }
  /* ---------- 画面 ---------- */
  // ボタン: {k 名, t 文字, n 小さい字, p 置き場所, key キー, off 押せない, c 色}
  ui() {
    const [cls, L] = this.ph === 'end' ? ['one', []] : this.m.btns(), id = cls + L.map(b => b.k + (b.off ? 1 : 0) + b.t + (b.n || '') + (b.c || '')).join(); if (id === this.bid) return; this.bid = id; this.btns = L; const box = $('bBtn'); box.className = cls; const old = [...box.children], same = old.length === L.length && L.every((b, i) => old[i].dataset.k === b.k);
    const fill = (e, b) => { e.dataset.k = b.k; e.textContent = b.t; if (b.n) { const s = document.createElement('small'); s.textContent = b.n; e.append(s); } e.className = `k-${b.c || b.k}${b.off ? ' off' : ''}`; e.style.gridArea = b.p || ''; return e; }; if (same) L.forEach((b, i) => fill(old[i], b)); else box.replaceChildren(...L.map(b => fill(document.createElement('button'), b))); }
  hud() { const W = (id, v) => { v = clamp(v, 0, 100).toFixed(0) + '%'; const e = $(id); if (e.style.width !== v) e.style.width = v; }, h = this.m.hud(); W('bMeH', h.me); W('bFoeH', h.foe); W('bMeS', h.st); W('bFoeS', h.fst); W('bMeP', h.sp); if ($('bClock').textContent !== h.clock) $('bClock').textContent = h.clock; const g = $('bGauge'), b = h.bar; if (g.hidden === !!b) g.hidden = !b; if (b) { $('bZone').style.left = b.from * 100 + '%'; $('bZone').style.width = (b.to - b.from) * 100 + '%'; $('bZone').style.background = b.c || ''; $('bPin').style.left = b.v * 100 + '%'; } }
  press(k) { if (this.ph === 'end') { if (this.pt > 1) this.pt = this.dur; return; } this.m.key(k); }
  step(dt) { if (!this.on) return; this.t += dt; this.pt += dt; if (this.bigT > 0 && (this.bigT -= dt) <= 0) this.say(''); if (this.ph === 'end') { this.m.endStep?.(dt); if (this.pt >= this.dur) return this.close(); } else this.m.step(dt); this.ui(); this.hud(); }
  star(x, y, z, big, c) { this.io.star(x, y, z, big, c); }
  actors(time) { return this.m.actors(time); }
  referee(f) { return this.ref?.of === f.id ? this.ref : this.ref = { ...f.look, of: f.id, skin: '#e3b08a', hair: '#2a2523', top: '#f4f4f0', bot: '#23262e', shoe: '#23262e', sleeve: '#23262e', bun: null, pony: null, spike: null, long: null, bob: null, twin: null, afro: null, mask: null, sash: null, hat: null, shades: null, skirt: null }; }
  camera(cam, sh) { const n = this.m.view(clamp(1.25 - innerWidth / innerHeight, 0, .8)), c = this.C ||= [...n], e = this.t < .1 ? 1 : .11; for (let i = 0; i < 7; i++) c[i] += (n[i] - c[i]) * e; const j = () => (R() - .5) * sh * .5; cam.position.set(c[0] + j(), c[1] + j(), c[2]); cam.lookAt(c[3], c[4], c[5]); if (Math.abs(cam.fov - c[6]) > .05) { cam.fov = c[6]; cam.updateProjectionMatrix(); } return c[6]; }
}
