// キャラメイクの絵のボタン: いまの顔に、その形を当てはめた小さな絵を描く
import { paint } from './faces.js';
import { NOSE, NL } from './clothes.js';
import { BAL } from './guys.js';
// どこを切り取るか: [左, 上, 幅, 高さ, 画面での幅]
const CUT = { es: [18, 66, 220, 112, 82], et: [18, 66, 220, 112, 82], el: [18, 66, 220, 112, 82], bs: [18, 34, 220, 112, 82], ms: [70, 176, 116, 64, 76], nz: [78, 124, 100, 66, 64], ck: [4, 84, 248, 164, 82], all: [2, 28, 252, 220, 84] };
const box = (w, h) => { const c = document.createElement('canvas'), z = 2; c.width = Math.round(w * z); c.height = Math.round(h * z); c.style.width = Math.round(w) + 'px'; c.style.height = Math.round(h) + 'px'; return c; };
export function look(kind, P, skin = '#eebf97', cell = 0) {
  const [x, y, w, h, W] = CUT[kind], cv = box(W, W * h / w), c = cv.getContext('2d'), z = cv.width / w, dot = P.et === 2 || P.et === 6; c.fillStyle = skin; c.fillRect(0, 0, cv.width, cv.height);
  if (dot) { const n = P.et === 2 ? 52 : 60, s = document.createElement('canvas'); s.width = s.height = n; const q = s.getContext('2d'); q.scale(n / 256, n / 256); paint(q, cell, { ...P, skin, et: P.et === 2 ? 1 : 3 }); c.imageSmoothingEnabled = false; c.drawImage(s, x * n / 256, y * n / 256, w * n / 256, h * n / 256, 0, 0, cv.width, cv.height); return cv; }
  c.scale(z, z); c.translate(-x, -y); paint(c, cell, { ...P, skin }); return cv; }
// 鼻は横顔の線で見せる。形は立体そのものから取る。絵の鼻は正面
const BASE = [[.138, .15], [.128, .157], [.116, .162], [.105, .158], [.097, .15]], ridge = i => { if (!i) return BASE; if (!NOSE[i]) return []; const P = NOSE[i]().attributes.position, m = new Map(); for (let k = 0; k < P.count; k++) { if (Math.abs(P.getX(k)) > .015) continue; const y = Math.round(P.getY(k) * 250) / 250; m.set(y, Math.max(m.get(y) ?? 0, P.getZ(k))); } let L = [...m].sort((a, b) => b[0] - a[0]); for (let n = 0; n < 4; n++) L = L.filter(([, z], j) => !(j && j < L.length - 1 && L[j - 1][1] > z && L[j + 1][1] > z)); return L; };
export function nose(i, P, skin = '#eebf97') {
  if (NL[i]) return look('nz', { ...P, nz: i, ck: {} }, skin); const cv = box(64, 42), c = cv.getContext('2d'), k = 2 * 300, X = z => 50 + (z - .15) * k, Y = y => (.2 - y) * k; c.fillStyle = '#2b4a52'; c.fillRect(0, 0, cv.width, cv.height);
  const L = [[.235, .149], ...ridge(i).map(([y, z]) => [y, Math.max(z, .15)]), [.05, .149]]; const go = () => { c.beginPath(); L.forEach(([y, z], j) => c[j ? 'lineTo' : 'moveTo'](X(z), Y(y))); }; go(); c.lineTo(0, cv.height); c.lineTo(0, 0); c.closePath(); c.fillStyle = skin; c.fill(); go(); c.strokeStyle = '#2b1b17'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); return cv; }
// 体のバランス: 頭と肩と脚の比を、そのまま影絵にする
export function body(i) {
  const b = BAL[i], cv = box(54, 74), c = cv.getContext('2d'), k = 2 * 41, m = cv.width / 2, floor = cv.height - 5, leg = .8 * b.leg, hip = floor - leg * k, tor = .5 * b.sy, sh = hip - tor * k, E = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }; c.fillStyle = '#2b4a52'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#f4ead2';
  const S = .19 * b.sh * k * (b.w ** .5), W = .115 * b.w * k, hr = .15 * b.h[0] * .84 * k, hy = .17 * b.h[1] * .88 * k; c.beginPath(); c.moveTo(m - S, sh + 5); c.quadraticCurveTo(m, sh - 5, m + S, sh + 5); c.lineTo(m + W, hip - tor * k * .35); c.lineTo(m + W * 1.15, hip + 4); c.lineTo(m - W * 1.15, hip + 4); c.lineTo(m - W, hip - tor * k * .35); c.closePath(); c.fill();
  c.strokeStyle = '#f4ead2'; c.lineCap = 'round'; c.lineWidth = .085 * k * b.l; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(m + s * (S - 2), sh + 7); c.lineTo(m + s * (S + 4), hip + .06 * k); c.stroke(); c.lineWidth = .1 * k * b.l; c.beginPath(); c.moveTo(m + s * W * .62, hip + 2); c.lineTo(m + s * W * .62, floor - 2); c.stroke(); c.lineWidth = .085 * k * b.l; } c.fillRect(m - 4, sh - 8, 8, 12); E(m, sh - 5 - hy, hr * 1.14, hy * 1.08); return cv; }
