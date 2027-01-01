// メダル台の液晶と看板、札の絵。768×384 を基準に描く
import { FONT } from './world.js';
import { cutin, sym } from './arcade.js';
import { BALL, SYM, LINES, FLOOR, JPN, KEEP, PER, GRAND, SAFE } from './medalcore.js';
import * as show from './medalshow.js';
export const LW = 768, LH = 384;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ez = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
export const ZEN = '"Zen Kaku Gothic New","Noto Sans JP",sans-serif'; // 「玉」は、太い題字だと「王」に見えるので、こちらで書く
export const JPC = ['#8fd8ff', '#e6ecf5', '#ffcf3a']; // 小潮は水色、中潮は銀、大潮は金
export function word(c, s, x, y, px, f = '#fff', o = '#0a0620', al = 'center', mw) { c.font = /玉/.test(s) ? `900 ${px * 1.06}px ${ZEN}` : `${px}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(4, px * .2); c.strokeStyle = o; c.strokeText(s, x, y, mw); c.fillStyle = f; c.fillText(s, x, y, mw); }
const box = (c, x, y, w, h, r, f, s, lw = 4) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
export function orb(c, k, x, y, r, t = 0) {
  const B = BALL[k], g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); if (k === 'niji') { const h = t * 90; g.addColorStop(0, '#fff'); [0, 1, 2, 3].forEach(i => g.addColorStop(.25 + i * .25, `hsl(${h + i * 85},95%,62%)`)); } else if (k === 'tsuki') { g.addColorStop(0, '#fff'); g.addColorStop(.55, '#bfe6ff'); g.addColorStop(1, '#6a92d8'); } else { g.addColorStop(0, '#fff'); g.addColorStop(.3, B.c); g.addColorStop(1, { shio: '#9a5200', nami: '#06286e', tomo: '#6e0810' }[k]); }
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.font = `${r * .95}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = r * .16; c.strokeStyle = '#fffd'; c.strokeText(B.m, x, y + r * .04); c.fillStyle = '#1a1030'; c.fillText(B.m, x, y + r * .04);
}
function anchor(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; for (const [w, f] of [[13, '#0a0620'], [7, '#ffd76a']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(0, -20, 6, 0, TAU); c.moveTo(0, -13); c.lineTo(0, 24); c.moveTo(-14, -5); c.lineTo(14, -5); c.moveTo(-24, 6); c.quadraticCurveTo(-18, 25, 0, 25); c.quadraticCurveTo(18, 25, 24, 6); c.stroke(); } c.restore(); }
export function icon(c, i, x, y, r, t) { const k = SYM[i]; if (BALL[k]) orb(c, k, x, y, r * .86, t); else if (k === 'ikari') anchor(c, x, y, r / 30); else if (k === 'sakana') sym(c, 1, x, y, r / 27); else if (k === 'kai') sym(c, 0, x, y, r / 27); else word(c, '7', x, y + 3, r * 2, '#ff2e2e', '#ffe28a'); }
show.lend(orb, icon); const V = (c, f) => { c.save(); c.scale(LW / show.VW, LW / show.VW); f(c); c.restore(); };
// 海の底のような背景
function sea(c, t, hot) { const g = c.createLinearGradient(0, 0, 0, LH); (hot ? ['#5a1200', '#b8350a', '#3a0a2c'] : ['#07123f', '#0b3f78', '#120a3a']).forEach((f, i) => g.addColorStop(i / 2, f)); c.fillStyle = g; c.fillRect(0, 0, LW, LH); if (hot) { c.save(); c.translate(LW / 2, LH / 2); c.rotate(t * .3); c.fillStyle = '#ffd23f26'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 520, i * TAU / 12, (i + .5) * TAU / 12); c.fill(); } c.restore(); } for (let q = 0; q < 3; q++) { c.fillStyle = hot ? '#ffd23f14' : ['#3fc4ff18', '#1f86ff22', '#0a2a7a55'][q]; c.beginPath(); c.moveTo(0, LH); for (let x = 0; x <= LW; x += 32) c.lineTo(x, 250 + q * 38 + Math.sin(x * .012 + t * (1 + q * .4) + q * 2) * 16); c.lineTo(LW, LH); c.fill(); } for (let i = 0; i < 14; i++) { const y = LH - ((t * (18 + i % 5 * 9) + i * 71) % (LH + 30)); c.fillStyle = '#bff0ff30'; c.beginPath(); c.arc((i * 173) % LW + Math.sin(t + i) * 8, y, 2 + i % 4, 0, TAU); c.fill(); } }
// ビンゴの札
export function card(c, x, y, s, nums, mask, red, t, { hot = [], line = [], title = true, foot } = {}) {
  const g = s / 3, A = red ? ['#ff5a3c', '#7a1220', '#ffe28a'] : ['#3fa8ff', '#0c2f80', '#c9f3ff']; if (title) word(c, red ? '大漁ビンゴ' : '玉ビンゴ', x + s / 2, y - s * .145, s * .17, A[2]); box(c, x - 7, y - 7, s + 14, s + 14, 10, A[1], A[0], 5);
  for (let i = 0; i < 9; i++) { const cx = x + (i % 3) * g, cy = y + (i / 3 | 0) * g, on = mask >> i & 1, h = hot.includes(nums[i]), w = line.some(l => l.includes(i)), q = w && (t * 6 | 0) % 2; box(c, cx + 3, cy + 3, g - 6, g - 6, 7, q ? '#fff' : on ? A[0] : '#0a0c26', h && (t * 8 | 0) % 2 ? '#fff' : '#ffffff30', h ? 6 : 2); if (on && !red) orb(c, 'nami', cx + g / 2, cy + g / 2, g * .36); else if (on) { c.save(); sym(c, 1, cx + g / 2, cy + g * .5, g / 62); c.restore(); } word(c, String(nums[i]), on ? cx + g * .22 : cx + g / 2, on ? cy + g * .24 : cy + g / 2 + 1, on ? g * .28 : g * .56, on ? '#fff' : A[2]); }
  for (const l of line) { const p = l.map(i => [x + (i % 3 + .5) * g, y + ((i / 3 | 0) + .5) * g]), k = ez(t * 2); c.strokeStyle = '#ffe28a'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(...p[0]); c.lineTo(p[0][0] + (p[2][0] - p[0][0]) * k, p[0][1] + (p[2][1] - p[0][1]) * k); c.stroke(); }
  if (foot) word(c, foot, x + s / 2, y + s * 1.128, s * .145, '#ffe28a');
}
const SP = [0, 1, 6, 2, 5, 3, 4, 6, 1, 5];
function reels(c, M, t) {
  const p = M.spin, hot = M.hot; for (let i = 0; i < 3; i++) { const x = 226 + i * 108, w = 100, y = 60, h = 166, order = [0, 2, 1][i], run = p && !p.s[order]; box(c, x, y, w, h, 10, '#fff'); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0a1a4ab0'); g.addColorStop(.3, '#fff0'); g.addColorStop(.7, '#fff0'); g.addColorStop(1, '#0a1a4ab0'); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip();
    if (run) { const o = (t * 1100 + i * 40) % 1160; for (let q = -1; q < 4; q++) { const k = Math.floor(o / 116) + q; icon(c, SP[((k % 10) + 10) % 10], x + 50, y + 86 + (o % 116) - q * 116, 42, t); } } else { const e = p ? p.e[order] : 0, a = p ? p.t - e : 9, d = a < .18 ? Math.sin(a * 17) * 14 : 0; icon(c, M.reels[i], x + 50, y + 86 + d, p?.hit && p.s[2] && (t * 8 | 0) % 2 ? 52 : 46, t); }
    c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); box(c, x, y, w, h, 10, null, p?.reach && p.s[1] && i !== 1 ? `hsl(${t * 500 % 360},95%,62%)` : hot ? '#ffd23f' : '#9fd6ff', 6); }
  if (p?.reach && p.s[1] && !p.s[2]) word(c, 'リーチ!', 384, 30, 42, (t * 8 | 0) % 2 ? '#ffe28a' : '#ff6b4a'); else word(c, hot ? `${M.fv.n}連 大漁タイム ${Math.ceil(M.fever)}秒` : '3つ そろえ!', 384, 31, hot ? 30 : 31, hot ? '#ffe28a' : '#fff', hot ? '#a01020' : undefined, 'center', 330);
  for (let i = 0; i < KEEP; i++) { c.fillStyle = i < M.q ? '#ffd23f' : '#16245a'; c.beginPath(); c.arc(265 + i * 34, 248, 11, 0, TAU); c.fill(); c.strokeStyle = '#ffffff50'; c.lineWidth = 2; c.stroke(); }
  if (hot) { word(c, 'メダル 2倍!', 384, 284, 32, (t * 5 | 0) % 2 ? '#fff' : '#ffe28a', '#a01020'); if (M.fv.s > 0) word(c, `継続 ${M.fv.s}`, 524, 284, 22, '#7dffb0', undefined, 'center', 84); return; }
  word(c, 'START', 240, 283, 28, '#7dffb0', undefined, 'left'); for (let i = 0; i < PER; i++) box(c, 390 + i * 74, 270, 66, 25, 6, i < M.lamp ? '#7dffb0' : '#12301f', '#7dffb0', 2);
}
function tower(c, x, y, f, t, go) { // 灯台のぼり
  const h = 43, w = 290; c.fillStyle = '#ffe28a'; c.beginPath(); c.moveTo(x - 46, y - 7 * h + 4); c.lineTo(x, y - 7 * h - 34); c.lineTo(x + 46, y - 7 * h + 4); c.fill();
  for (let i = 1; i < 8; i++) { const k = w - i * 9, yy = y - i * h, on = i <= f, now = i === f && (t * 6 | 0) % 2; box(c, x - k / 2, yy, k, h - 4, 5, now ? '#fff' : on ? '#ff4a30' : i % 2 ? '#26306a' : '#1a2250', i > 6 ? '#ffe28a' : '#ffffff40', i > 6 ? 5 : 2); word(c, i > 6 ? 'JPチャンス' : `${i}階 ${FLOOR[i]}枚`, x, yy + h / 2, 28, i > 6 ? '#ffe28a' : '#fff'); }
}
function jps(c, M, t) { [2, 1, 0].forEach((i, r) => { const y = 124 + r * 84; box(c, 20, y - 36, 350, 74, 14, '#0a0c26e0', JPC[i], 6); word(c, JPN[i], 195, y - 20, 22, JPC[i], undefined, 'center', 300); word(c, String(Math.floor(M.m.jp[i])), 195, y + 15, 46, '#fff', undefined, 'center', 300); }); }
// 防波堤の残りと、外れメダルの溜まり
function wall(c, M, t) { const on = M.bar > 0 || M.hot, n = M.m.wl / SAFE; for (const x of [20, 568]) { box(c, x - 7, 286, 194, 20, 6, '#0a0c26d0', on ? '#ffd23f' : '#ffffff50', 2); if (on) { c.save(); c.beginPath(); c.roundRect(x - 7, 286, 194, 20, 6); c.clip(); for (let i = -2; i < 12; i++) { c.fillStyle = i % 2 ? '#ffd23f' : '#e2452c'; c.beginPath(); const q = x - 7 + i * 20 + (t * 20) % 40; c.moveTo(q, 306); c.lineTo(q + 10, 286); c.lineTo(q + 30, 286); c.lineTo(q + 20, 306); c.fill(); } c.restore(); word(c, M.bar > 0 ? `防波堤 ${Math.ceil(M.bar)}秒` : '防波堤', x + 90, 297, 18); } else { c.fillStyle = '#ff8a5a'; c.fillRect(x - 4, 289, 188 * n, 14); word(c, `防波堤まで ${SAFE - M.m.wl}枚`, x + 90, 297, 16); } } }
// 液晶の一枚。V2: { t, cut:{k,line,t}, msg, mt: 知らせを出してからの秒 }
export function lcd(c, M, V2) {
  const t = V2.t, s = M.st, m = M.m, p = M.spin;
  if (!s && M.sh) V(c, () => M.sh.k === 'bt' ? show.battle(c, M.sh, t, M.fv) : show.tale(c, M.sh, t));
  else if (!s && p?.sc && p.s[1]) V(c, () => show.reach(c, p, t));
  else if (!s) {
    V(c, () => show.back(c, m.tc, t, M.hot)); card(c, 20, 66, 180, m.rc, m.red, 1, t, { foot: `1列 ×${m.odds}枚` }); card(c, 568, 66, 180, m.bc, m.blue, 0, t, { foot: '1列で 玉2つ' }); reels(c, M, t); wall(c, M, t); box(c, 10, 314, LW - 20, 62, 12, '#05071ce0', '#ffffff30', 2);
    if (M.bank > 0) { word(c, '手元へ 直行!', 180, 346, 36, '#ffe28a'); word(c, `あと ${Math.ceil(M.bank)}枚`, 520, 347, 46, (t * 6 | 0) % 2 ? '#fff' : '#ffe28a'); } else if (M.won > 0) { word(c, '台へ 払い出し', 180, 346, 36, '#ffe28a'); word(c, `あと ${M.won}枚`, 520, 347, 46, (t * 6 | 0) % 2 ? '#fff' : '#ffe28a'); } else if (V2.mt < 3.2) word(c, V2.msg, LW / 2, 346, 34, '#fff', undefined, 'center', LW - 50); else { word(c, '航海記', 72, 334, 24, '#ffe28a'); word(c, M.hot ? '大漁タイム中は 停泊' : show.names[m.tc], 72, 360, 20, '#fff', undefined, 'center', 112); show.chart(c, 146, 352, 590, M, t); }
    if (p?.fl) V(c, () => show.flock(c, p.t / 1.5, t));
  }
  else if (s.ph === 'grand' || s.ph === 'jre') {
    sea(c, t, 1); const k = ez(s.t * 2); if (s.ph === 'jre') { word(c, `賞 ×${s.mul}`, LW / 2, 130, 120 + Math.sin(t * 8) * 8, '#fff', '#c0107a'); word(c, 'もう一度、大玉を 走らせろ!', LW / 2, 290, 46, '#ffe28a', undefined, 'center', LW - 40); } else { c.save(); c.translate(LW / 2, 96); c.scale(3 - 2 * k, 3 - 2 * k); word(c, 'JPチャンス!!', 0, 0, 96, `hsl(${t * 300 % 360},95%,66%)`, '#1a0420'); c.restore(); word(c, '大羅針盤、開帳!', LW / 2, 188, 52, '#ffe28a'); ['大潮', '宝船', '玉祭', '倍潮', '鯨', '宝塔', '金雨', '超漁'].forEach((v, i) => { const q = ez(s.t * 1.6 - .8 - i * .16); if (q > 0) show.badge(c, v, 76 + i * 88, 300 + (1 - q) * 120, 34, t); }); }
  }
  else if (s.ph === 'jroll' || s.ph === 'jstop') { const v = s.d ? GRAND[s.d.i >= 0 ? s.d.i : s.d.at] : '大潮', late = s.d?.late || s.ph === 'jstop'; sea(c, t, 1); if (late) V(c, () => show.peek(c, v, t, 1, s.mul)); else { jps(c, M, t); c.save(); c.beginPath(); c.roundRect(388, 88, 362, 242, 16); c.clip(); c.translate(388, 88); c.scale(1.006, 1.35); show.peek(c, v, t, 0, 0); c.restore(); word(c, s.mul > 1 ? `倍潮! 賞は ${s.mul}倍` : '大羅針盤 ・ 大玉が止まった所が賞!', LW / 2, 42, 38, '#ffe28a', undefined, 'center', LW - 40); } }
  else if (s.ph[0] === 'j') V(c, () => show.prize(c, s, t));
  else {
    sea(c, t, M.hot);
    const B = BALL[s.k], line = s.ph === 'show' ? s.line || [] : []; if (s.k === 'tomo') { tower(c, 596, 368, s.f, t); orb(c, 'tomo', 72, 76, 54, t); word(c, '灯台のぼり', 276, 76, 54, '#ffe28a', undefined, 'center', 290); word(c, '「終」まで 上がれ!', 222, 160, 36, '#fff', undefined, 'center', 400); } else if (s.k === 'tsuki') { card(c, 262, 62, 216, m.rc, m.red, 1, t, { hot: s.num, line: s.card === 'red' ? line : [] }); card(c, 522, 62, 216, m.bc, m.blue, 0, t, { hot: s.num, line: s.line2 && s.ph === 'show' ? s.line2 : s.card === 'blue' ? line : [] }); orb(c, 'tsuki', 124, 92, 68, t); word(c, '数字2つ', 124, 204, 44, '#ffe28a'); word(c, '両方で開く', 124, 254, 36); } else { const red = s.k === 'shio'; card(c, 448, 62, 264, red ? m.rc : m.bc, red ? m.red : m.blue, red, t, { hot: s.num, line }); orb(c, s.k, 86, 88, 62, t); word(c, B.n, 260, 90, 66, '#ffe28a'); word(c, red ? `1列 ×${m.odds}枚` : '1列で 玉2つ', 216, 190, 46); }
    if (s.ph === 'show') { const k = ez(s.t * 4), w = s.k === 'tsuki' ? LW : s.k === 'tomo' ? 430 : 410; c.save(); c.translate(w / 2 + 4, s.k === 'tsuki' ? 338 : 286); c.scale(2 - k, 2 - k); word(c, s.res, 0, 0, line.length || s.next === 'jp' ? 54 : 44, line.length || s.next === 'jp' ? '#ffe28a' : '#fff', '#a01020', 'center', w - 24); c.restore(); } else if (s.ph === 'roll') word(c, '玉が 回っている…', s.k === 'tsuki' ? LW / 2 : 214, s.k === 'tsuki' ? 338 : 286, 40, '#fff'); else word(c, 'スタート!', s.k === 'tsuki' ? LW / 2 : 214, s.k === 'tsuki' ? 338 : 286, 48, '#7dffb0');
  }
  const u = V2.cut, a = u ? t - u.t : 9; if (a < 1.5 && !M.sh) { c.save(); c.translate(0, 20 + (a > 1.25 ? (a - 1.25) * 900 : 0)); c.scale(LW / 360, LH / 236); cutin(c, u.k, u.line, a); c.restore(); }
}
// 看板のジャックポット三つ
export function marquee(c, w, h, jp) { c.fillStyle = '#0a0620'; c.fillRect(0, 0, w, h); [0, 2, 1].forEach((i, r) => { const k = w / 3, x = r * k, big = i === 2; box(c, x + 8, 8, k - 16, h - 16, 16, big ? '#4a1200' : i ? '#2c3348' : '#0c1c4c', JPC[i], big ? 8 : 5); word(c, JPN[i], x + k / 2, h * .25, h * .24, JPC[i]); word(c, String(Math.floor(jp[i])), x + k / 2, h * .66, h * (big ? .56 : .48), '#fff'); }); }
// 抽選盤の絵。角度は中身とそろえる (右が 0、下が +)
export function plate(c, w, L, kind) {
  const R = w / 2, s = TAU / L.length, u = R / 7.5; c.clearRect(0, 0, w, w); if (kind === 'grand') return great(c, R, s, u, L);
  L.forEach((v, i) => { const a = i * s, mid = a + s / 2, col = v === 'JP' ? '#ffb400' : v === '終' ? '#15151f' : kind === 'tomo' ? ['#c2301e', '#8e1c16'][i % 2] : kind === 'nami' ? ['#1458b8', '#0c3a86'][i % 2] : kind === 'tsuki' ? ['#4a62b0', '#2c3c86'][i % 2] : ['#b5401c', '#7c2414'][i % 2];
    c.fillStyle = col; c.beginPath(); c.moveTo(R, R); c.arc(R, R, R, a, a + s); c.fill(); c.save(); c.translate(R + Math.cos(mid) * u * 6.05, R + Math.sin(mid) * u * 6.05); c.rotate(mid - Math.PI / 2); word(c, kind === 'tomo' && v !== '終' ? `+${v}` : String(v), 0, 0, u * 1.75, v === 'JP' ? '#fff6c8' : v === '終' ? '#8a8aa0' : '#fff'); c.restore(); });
  c.strokeStyle = '#ffe28a'; c.lineWidth = u * .16; for (let i = 0; i < L.length; i++) { c.beginPath(); c.moveTo(R, R); c.lineTo(R + Math.cos(i * s) * R, R + Math.sin(i * s) * R); c.stroke(); }
}
// 大羅針盤: 区画ごとに、賞の絵と名前
const PL = { 大潮: ['#ffb400', '#b45a00'], 中潮: ['#dfe6f2', '#8290ac'], 小潮: ['#2f9ae0', '#0c4a90'], 宝船: ['#b0501c', '#5e2008'], 倍潮: ['#c0208a', '#5c0a58'], 玉祭: ['#5a34a8', '#28125c'], 宝塔: ['#a07818', '#4e3604'], 金雨: ['#c8641c', '#702a04'], 鯨: ['#1c7c98', '#083c54'], 超漁: ['#c42c1c', '#660c10'] };
function great(c, R, s, u, L) {
  L.forEach((v, i) => { const a = i * s, mid = a + s / 2, g = c.createRadialGradient(R, R, u * 4.4, R, R, u * 7.5); g.addColorStop(0, PL[v][1]); g.addColorStop(1, PL[v][0]); c.fillStyle = g; c.beginPath(); c.moveTo(R, R); c.arc(R, R, R, a, a + s); c.fill(); c.save(); c.translate(R + Math.cos(mid) * u * 6, R + Math.sin(mid) * u * 6); c.rotate(mid - Math.PI / 2); show.badge(c, v, 0, u * .52, u * .8); word(c, v === '鯨' ? 'くじら' : v === '玉祭' ? '玉祭り' : v, 0, -u * .78, u * (v === '鯨' ? .62 : .78), v === '中潮' ? '#fff' : show.C2[v], '#1a0420', 'center', u * 2.5); c.restore(); });
  c.strokeStyle = '#ffe28a'; c.lineWidth = u * .16; for (let i = 0; i < L.length; i++) { c.beginPath(); c.moveTo(R, R); c.lineTo(R + Math.cos(i * s) * R, R + Math.sin(i * s) * R); c.stroke(); }
}
