// 画面表示: 潮位計、レーダー、街の地図、字幕
import { N, P, line, HALF, EDGE, CANAL, PLACES, PIER, solids, clamp } from './world.js';
import { node } from './actors.js';
const $ = id => document.getElementById(id), S = 960, K = 1.1; // 地図画像の大きさと 1m あたりの px
const mx = x => S / 2 + x * K;
function drawBase() {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#0f5f6b'; g.fillRect(0, 0, S, S);
  const rr = (d, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(mx(-EDGE - d), mx(-EDGE - d), (EDGE + d) * 2 * K, (EDGE + d) * 2 * K, d * K); g.fill(); }; rr(34, '#cdb685'); rr(10, '#e5d2a0'); rr(0, '#f3ece0');
  for (let c1 = 0; c1 < N; c1++) for (let r = 0; r < N; r++) { g.fillStyle = ['1,3', '6,1', '3,6', '2,0', '0,6'].includes(c1 + ',' + r) ? '#9dc27c' : '#dccfbb'; g.fillRect(mx(line(c1) + 8), mx(line(r) + 8), (P - 16) * K, (P - 16) * K); }
  g.fillStyle = '#b5a48f'; for (const s of solids) if (s.x1 - s.x0 > 3 && s.y1 > 1) g.fillRect(mx(s.x0), mx(s.z0), (s.x1 - s.x0) * K, (s.z1 - s.z0) * K);
  g.fillStyle = '#6d6a6c'; for (let i = 0; i <= N; i++) { g.fillRect(mx(line(i) - 7), mx(-HALF - 7), 14 * K, (HALF * 2 + 14) * K); g.fillRect(mx(-HALF - 7), mx(line(i) - 7), (HALF * 2 + 14) * K, 14 * K); }
  g.fillStyle = '#17818c'; g.fillRect(mx(CANAL.x0), mx(-EDGE - 34), 40 * K, (EDGE + 34) * 2 * K); g.fillStyle = '#6d6a6c'; for (let i = 0; i <= N; i++) g.fillRect(mx(CANAL.x0) - 1, mx(line(i) - 7), 40 * K + 2, 14 * K); g.fillStyle = '#9a7f5e'; g.fillRect(mx(PIER.x - 6), mx(EDGE), 12 * K, 80 * K); g.fillRect(mx(PIER.x - 16), mx(380), 32 * K, 32 * K); return c;
}
export class UI {
  constructor(g) { this.g = g; this.base = null; this.r = $('radar').getContext('2d'); this.big = $('map'); this.last = {}; this.bt = 0;
    this.big.addEventListener('click', e => { const b = this.big.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width * S - S / 2) / K, z = ((e.clientY - b.top) / b.height * S - S / 2) / K, w = g.way; g.way = w && Math.hypot(w[0] - x, w[1] - z) < 22 ? null : [x, z]; g.route(); this.drawBig(); }); }
  set(id, v) { if (this.last[id] !== v) { this.last[id] = v; $(id).textContent = v; } }
  say(who, text) { const k = who ? who + text : ''; if (this.last.say === k) return; this.last.say = k; $('talk').hidden = !who; if (who) { $('who').textContent = who; $('line').textContent = text; } }
  task(t, x = '') { this.set('goal', t); this.set('extra', x); $('task').hidden = !t; }
  banner(a, b) { $('b1').textContent = a; $('b2').textContent = b; const e = $('banner'); e.hidden = false; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; clearTimeout(this.bt); this.bt = setTimeout(() => e.hidden = true, 3900); }
  toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(this.tt); this.tt = setTimeout(() => e.hidden = true, 2600); }
  frame(g) {
    const p = g.player, h = g.hour, cap = 3 + (g.save.cap || 0); if ($('charge').children.length !== cap) $('charge').innerHTML = '<i></i>'.repeat(cap); const up = g.tideUp; this.set('yen', '¥' + Math.round(g.save.money).toLocaleString('ja-JP')); this.set('clock', `${String(h | 0).padStart(2, '0')}:${String(h % 1 * 60 | 0).padStart(2, '0')}`);
    this.set('tideN', g.tide > -2.4 ? '満潮' : g.tide < -4 ? '干潮' : up ? '上げ潮' : '下げ潮'); this.set('tideS', g.tide < -4.05 ? '運河の底を走れる' : g.tide > -3 ? '運河は船の道' : up ? '運河が沈む' : '底が見えてくる'); $('water').style.height = (g.tide + 5) / 3.8 * 78 + 14 + '%'; $('arrow').style.transform = up ? '' : 'scaleY(-1)';
    const lv = g.level; if (this.last.lv !== lv + (g.hidden > 0 ? 'h' : '')) { this.last.lv = lv + (g.hidden > 0 ? 'h' : ''); $('heat').hidden = !lv; $('heat').classList.toggle('lost', g.hidden > 0); [...$('heat').querySelectorAll('i')].forEach((e, i) => e.className = i < lv ? 'on' : ''); } this.set('heatT', g.hidden > 0 ? '見失った' : '警戒中');
    $('hp').style.width = p.hp + '%'; const c = p.car; const r = g.ride; $('dash').hidden = !c && !r; if (r) { const w = r.kind === 'wheel'; this.set('kmh', String(Math.round(w ? 0.9 * 1.8 : g.park.v * 3.6))); this.set('carN', w ? `高さ ${Math.max(0, Math.round(p.y))}m` : '大潮コースター'); $('chp').style.width = 100 * Math.min(1, w ? r.t / 72 : ((g.park.s - g.park.track.stop) / g.park.track.len)) + '%'; } if (c) { this.set('kmh', String(Math.round(Math.abs(c.vf || 0) * 3.6))); this.set('carN', c.type.name); $('chp').style.width = Math.max(0, c.hp) + '%'; } [...$('charge').children].forEach((e, i) => e.className = p.charge >= i + 1 ? 'on' : ''); this.set('floats', `浮き玉 ${g.save.floats.length}/20`);
    const pr = g.prompt; $('prompt').hidden = !pr; if (pr) this.set('ptext', pr[0]); this.radar(g); if (!$('mapbox').hidden && (this.mt = (this.mt || 0) + 1) % 12 === 0) this.drawBig();
  }
  icons(g, f, big) { for (const [k, c, t] of [['shokudo', '#f3ece0', '食'], ['garage', '#f3ece0', '修'], ['light', '#f3ece0', '灯'], ['parlor', '#ffd23f', '遊'], ['wheel', '#6ff0e2', '園'], ['hq', '#ef6c2f', '警']]) f(PLACES[k].x, PLACES[k].z, c, t); for (const m of g.story.markers) f(m.x, m.z, m.c, m.l || '', m.goal); if (g.way) f(g.way[0], g.way[1], '#ff5fa2', '', 1); }
  path(c, g, m) { if (!g.path?.length) return; c.strokeStyle = '#ff5fa2'; c.lineWidth = m; c.lineJoin = 'round'; c.beginPath(); g.path.forEach(([x, z], i) => i ? c.lineTo(mx(x), mx(z)) : c.moveTo(mx(x), mx(z))); c.stroke(); }
  radar(g) {
    this.base ||= drawBase(); const c = this.r, W = 220, p = g.at(), z = p.car ? 1.05 : 1.5, a = g.camYaw - Math.PI; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0f5f6b'; c.fillRect(0, 0, W, W); c.save(); c.translate(W / 2, W / 2 + 26); c.rotate(a); c.scale(z, z); c.translate(-mx(p.x), -mx(p.z)); c.drawImage(this.base, 0, 0);
    if (g.tide < -4.02) { c.fillStyle = '#c9b27c'; for (let j = 0; j < N; j++) c.fillRect(mx(16), mx(line(j) + 10), 40 * K, (P - 20) * K); } this.path(c, g, 7); for (const o of g.cars) if (o.mode === 'cop') { c.fillStyle = (g.time * 5 | 0) % 2 ? '#ff5a2a' : '#45d6ff'; c.beginPath(); c.arc(mx(o.x), mx(o.z), 7, 0, 7); c.fill(); } c.restore();
    const cs = Math.cos(a), sn = Math.sin(a); this.icons(g, (x, zz, col, t, goal) => { let dx = (x - p.x) * K * z, dy = (zz - p.z) * K * z, X = dx * cs - dy * sn, Y = dx * sn + dy * cs + 26; const far = Math.max(Math.abs(X), Math.abs(Y)); if (far > 98) { if (!goal && t !== '話' && t !== '闇' && t !== '峠') return; X *= 98 / far; Y *= 98 / far; } c.fillStyle = col; c.strokeStyle = '#17323a'; c.lineWidth = 2.5; c.beginPath(); c.arc(W / 2 + X, W / 2 + Y, t ? 11 : 8, 0, 7); c.fill(); c.stroke(); if (t) { c.fillStyle = '#17323a'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2 + X, W / 2 + Y + 1); } });
    c.save(); c.translate(W / 2, W / 2 + 26); c.rotate(a + Math.PI - p.h); this.me(c); c.restore();
  }
  me(c) { c.fillStyle = '#fff'; c.strokeStyle = '#17323a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath(); c.stroke(); c.fill(); }
  drawBig() { this.base ||= drawBase(); const g = this.g, c = this.big.getContext('2d'), p = g.at(); c.drawImage(this.base, 0, 0); this.path(c, g, 6);
    this.icons(g, (x, z, col, t, goal) => { c.fillStyle = col; c.strokeStyle = '#17323a'; c.lineWidth = 3; c.beginPath(); c.arc(mx(x), mx(z), t ? 17 : 11, 0, 7); c.fill(); c.stroke(); if (t) { c.fillStyle = '#17323a'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, mx(x), mx(z) + 1); } }); c.save(); c.translate(mx(p.x), mx(p.z)); c.rotate(Math.PI - p.h); c.scale(1.4, 1.4); this.me(c); c.restore(); }
}
export function gridPath(x, z, tx, tz) { // 道なりの案内線
  const i = node(x), j = node(z), a = node(tx), b = node(tz), r = [[x, z]]; if (Math.hypot(tx - x, tz - z) > 60) { const onX = Math.abs(z - line(j)) < Math.abs(x - line(i)); r.push(onX ? [x, line(j)] : [line(i), z], [line(i), line(j)]); if (onX) r.push([line(a), line(j)]); else r.push([line(i), line(b)]); r.push([line(a), line(b)]); const ex = Math.abs(tz - line(b)) < Math.abs(tx - line(a)); r.push(ex ? [tx, line(b)] : [line(a), tz]); } r.push([tx, tz]); return r;
}
