// 狙う相手の目印: 居場所を画面と照準鏡の中に出し、画面の外にいれば矢印で教える。撃ってよい時・待つ時・撃ってはいけない人を、色と形で分ける
import * as T from '../vendor/three.module.min.js';
import { clamp } from './world.js';
const $ = id => document.getElementById(id), V = new T.Vector3(), D = new T.Vector3(), O = new T.Vector3(), MAX = 14;
// 目印を出す仕事。言葉は、始まりに一度だけ出す説明
const HOW = { crane: '赤い印が組員、青い印がミオ', wheel: '赤い印が密売人。矢印の方を向こう', coaster: '赤い印になったら撃てる。白い印のあいだは待とう', limo: '赤い印になったら撃てる。白い印は、天井が開くのを待とう', mirage: '赤い印がカゲロウ。「?」は幻かもしれない', boar: '赤い印がイノシシ', bear: '赤い印が大グマ' };
export class Spot {
  constructor(g) {
    this.g = g; this.L = []; this.cov = new WeakMap(); this.n = 0; this.swing = 0; const box = this.box = document.createElement('div'); box.id = 'spot'; box.hidden = true; $('hitm').before(box);
    this.E = Array.from({ length: MAX }, () => { const e = document.createElement('i'), u = document.createElement('u'), b = document.createElement('b'), s = document.createElement('s'); e.append(u, b, s); e.hidden = true; box.append(e); return { e, s, k: '', t: '' }; });
    const b = $('spotb'), t = () => b.textContent = `狙撃の目印: ${g.save.nospot ? '切' : '入'}`; b.onclick = () => { g.save.nospot = g.save.nospot ? 0 : 1; t(); g.store(); }; t(); }
  get kind() { const s = this.g.guns.stage; return s ? s.S.kind === 'range' ? this.g.range.s?.k === 'long' && 'long' : HOW[s.S.kind] && s.S.kind : this.g.range.s?.k === 'long' && 'long'; }
  // いま狙う相手。k: go 撃てる / wait まだ / maybe 本物か分からない / side ほかの敵 / ally 守る人 / no 撃たない人
  list() {
    const g = this.g, G = g.guns, s = G.stage, K = this.kind, L = [], put = (q, y, k, o) => L.push({ q, x: q.x, y, z: q.z, k, up: .95, t: '', ...o }), scope = G.gun?.scope && G.aiming, foes = () => { for (const q of g.peds) if (q.foe && !q.ko && !q.hide && q.mode !== 'stand') put(q, q.y + 1 * (q.scale || 1), 'go', { near: s?.mio ? Math.hypot(q.x - s.mio.x, q.z - s.mio.z) < 9 : false }); }, beasts = r => { for (const q of g.beasts.list) if (q.hp > 0 && Math.hypot(q.x - g.player.x, q.z - g.player.z) < r) put(q, q.y + q.kind.h * .6, 'go', { up: q.kind.h * .7 }); };
    if (K === 'crane') { foes(); if (s.mio) put(s.mio, s.mio.y + 1, 'ally', { t: 'ミオ' }); }
    else if (K === 'wheel') { if (s.on && !s.win) for (const q of G.extras) if (!q.out) put(q, q.y + .95, q.prey ? 'go' : 'no', { up: .7, t: q.prey ? '密売人' : '' }); }
    else if (K === 'coaster') { if (s.on && !s.win) for (const q of s.o || []) put(q, q.y, q.bad ? 'no' : s.loud >= .5 ? 'go' : 'wait', { up: .34, t: q.bad ? '' : s.loud >= .5 ? '撃て!' : '待て' }); }
    else if (K === 'limo') { if (s.boss && !s.win) for (const q of G.extras) if (!q.out) put(q, q.y + .95, q === s.boss ? s.open ? 'go' : 'wait' : q === s.guard ? 'side' : 'no', { up: .6, t: q === s.boss ? s.open ? '撃て!' : '待て' : q === s.guard ? '用心棒' : '' }); }
    else if (K === 'mirage') { const A = (s.L || []).filter(q => !q.off); if (s.ph !== 'dead') for (const q of A) { const real = q === s.L[0], sure = A.length < 2 || real && s.ph !== 'go'; put(q, q.y + 1, sure ? 'go' : 'maybe', { t: real && s.ph === 'rest' ? '撃て!' : sure ? '' : '?' }); } }
    else if (K === 'boar' || K === 'bear') beasts(260);
    else if (K === 'long') { for (const q of G.orbs) if (!q.off && !q.bad) put(q, q.y, 'go', { up: q.r }); }
    else if (scope) { foes(); beasts(220); }
    return L; }
  // 照準を構えた時に向く相手: 視線にいちばん近い、撃てる相手
  best(ang = .95) { const G = this.g.guns; let b = null, bd = ang; for (const m of this.L) { if (m.k === 'no' || m.k === 'ally' || m.k === 'side') continue; D.set(m.x, m.y, m.z).sub(G.o); const l = D.length(); if (l < 2) continue; const a = Math.acos(clamp(D.dot(G.d) / l, -1, 1)) * (m.near ? .5 : m.k === 'go' ? 1 : 1.6); if (a < bd) { bd = a; b = m; } } return b; }
  // 構えた瞬間だけ、視線を相手へ寄せる。指やマウスで動かしたらやめる
  lead(look, dt, s) { if (!(this.swing > 0)) return; const G = this.g.guns; if (!G.aiming || this.g.save.lockm === 3 || Math.hypot(look.x, look.y) > 5) { this.swing = 0; return; } this.swing -= dt; const m = this.hold && this.L.find(q => q.q === this.hold) || this.best(); if (!m) { this.swing = 0; return; } this.hold = m.q; D.set(m.x, m.y, m.z).sub(G.o).normalize(); let y = Math.atan2(D.x, D.z) - Math.atan2(G.d.x, G.d.z); y = Math.atan2(Math.sin(y), Math.cos(y)); const p = Math.asin(clamp(G.d.y, -1, 1)) - Math.asin(clamp(D.y, -1, 1)), k = 1 - Math.exp(-11 * dt); look.x -= y * k / s; look.y += p * k / s; }
  frame(cam) {
    const g = this.g, G = g.guns, on = g.state === 'play' && !g.cine.on && !g.save.nospot && !g.shot && (G.stage || g.range.s || G.gun?.scope && G.aiming) && !g.inside; if (!on) { if (!this.box.hidden) { this.box.hidden = true; } this.L.length = 0; return; }
    const L = this.L = this.list(), s = G.stage; if (s && this.kind && HOW[this.kind] && L.length && s.t > 1.6 && !s.how) { s.how = 1; g.ui.toast(HOW[this.kind]); } this.box.hidden = !L.length; if (!L.length) return;
    const W = innerWidth, H = innerHeight, m0 = Math.min(W, H), cx = W / 2, cy = H / 2, sc = G.scoped && G.fov < 40, tan = Math.tan(cam.fov * Math.PI / 360), cp = cam.position; cam.getWorldDirection(O);
    for (const m of L) { V.set(m.x, m.y, m.z); D.copy(V).sub(cp); m.d = D.length(); m.front = D.dot(O); m.a = Math.acos(clamp(m.front / (m.d || 1), -1, 1)); V.applyMatrix4(cam.matrixWorldInverse); m.vx = V.x; m.vy = V.y; const z = Math.max(.01, -V.z); m.px = V.z < -.05 ? cx + V.x / (z * tan * cam.aspect) * cx : 1e5; m.py = V.z < -.05 ? cy - V.y / (z * tan) * cy : 1e5; m.r = m.up / (z * tan) * cy; m.in = V.z < -.05 && (sc ? Math.hypot(m.px - cx, m.py - cy) < m0 * .39 : Math.abs(m.px - cx) < cx - 16 && m.py > 34 && m.py < H - 24); }
    // 物陰にいるか。一度に一人ずつ調べる
    if (++this.n % 3 === 0) { const m = L[(this.n / 3 | 0) % L.length]; D.set(m.x, m.y + m.up * .4, m.z).sub(cp); const l = D.length(); this.cov.set(m.q, l > 3 && l < 420 && G.wall(cp, D.divideScalar(l), l)[0] < l - 1.4); }
    const w = { go: 0, side: 1, wait: 1, maybe: 1, ally: 2, no: 3 }; L.sort((a, b) => w[a.k] - w[b.k] || (b.near | 0) - (a.near | 0) || a.a - b.a); let n = 0; const used = [], many = L.filter(m => m.k === 'go').length > 3;
    for (const m of L) { if (n >= MAX) break; if (m.k === 'no' && (!m.in || m.a > (sc ? .05 : .035) || !G.aiming)) continue; let x = m.px, y = m.py, off = !m.in, an = 0, z = clamp(m.r * (m.up < .5 ? 2.1 : 2.5), sc ? 30 : 22, 150); if (m.k === 'no') { y -= m.r * 1.5 + 12; z = 18; }
      if (off) { const l = Math.hypot(m.vx, m.vy) || 1, ux = m.vx / l, uy = -m.vy / l, rx = sc ? m0 * .35 : Math.min(cx * .7, H * .62), ry = sc ? m0 * .35 : cy * .56; an = Math.atan2(uy, ux); if (used.some(a => Math.abs(Math.atan2(Math.sin(a - an), Math.cos(a - an))) < .3) || used.length > 3) continue; used.push(an); x = cx + ux * rx; y = cy + uy * ry; }
      const e = this.E[n++], far = m.d < 9.5 ? '' : Math.round(m.d) + 'm', k = m.k + (off ? ' off' : '') + (this.cov.get(m.q) && !off ? ' cov' : '') + (m.near ? ' near' : '') + (off && Math.cos(an) < -.3 ? ' lf' : '') + (off && Math.abs(Math.sin(an)) > .9 ? ' ud' : ''), t = m.k === 'no' ? '撃たない' : [m.t, many && !off && n > 3 ? '' : far].filter(Boolean).join(' '); e.e.hidden = false; if (e.k !== k) e.e.className = e.k = k; if (e.t !== t) e.s.textContent = e.t = t; e.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.e.style.setProperty('--z', off ? '0px' : z.toFixed(0) + 'px'); e.e.style.setProperty('--a', off ? an.toFixed(2) + 'rad' : '1.571rad'); }
    for (; n < MAX; n++) this.E[n].e.hidden = true; }
}
