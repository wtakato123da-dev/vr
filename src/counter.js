// 遊技台のデータカウンター: 回転数、当たり回数、当たりの履歴、スランプグラフ (差枚・差玉の動き)。数えるのは arcade.js が呼ぶ所だけで、台の中身には触れない
const ZEN = '"Zen Kaku Gothic New",sans-serif', num = v => Math.round(v).toLocaleString('ja-JP'), sgn = v => (v > 0 ? '+' : '') + num(v), { min, max, abs, floor, round, ceil } = Math, MAX = 240;
export const LINE = '#2e9fd6', HIT = '#d08a10'; // 折れ線と、当たりの点
export class Counter {
  constructor(slot) { Object.assign(this, { slot, tot: 0, nor: 0, cur: 0, diff: 0, x: 0, red: 0, bar: 0, first: 0, hits: 0, rush: 0, best: 0, top: 0, low: 0, hist: [], log: [[0, 0]], dots: [], gap: slot ? 2 : 25, n: 0 }); }
  // 1回転。hot はラッシュ中
  game(hot) { this.tot++; if (!hot) { this.nor++; this.cur++; } if (this.slot) this.go(1); }
  // 横軸を進める (スロットは回転数、パチンコは打った玉数)
  go(k) { this.x += k; if (this.x - this.log[this.log.length - 1][0] >= this.gap) this.mark(); }
  mark() { const L = this.log, e = L[L.length - 1]; if (e[0] === this.x && L.length > 1) e[1] = this.diff; else L.push([this.x, this.diff]); this.n++; if (L.length > MAX) { this.gap *= 2; this.log = L.filter((q, i) => i % 2 === 0 || i === L.length - 1); } }
  // 出入り。借りた分、精算した分は数えない
  move(d) { if (!d) return; this.diff += d; this.top = max(this.top, this.diff); this.low = min(this.low, this.diff); }
  hit(kind, open = true) { if (!open) return; this.first++; this.hist.unshift({ at: this.cur, kind, res: '' }); this.hist.length = min(this.hist.length, 30); this.cur = 0; this.mark(); this.dots.push([this.x, this.diff]); }
  end(res) { if (this.hist[0]) this.hist[0].res = res; this.cur = 0; this.mark(); }
  get rate() { return this.first ? '1/' + round(this.nor / this.first) : '—'; }
}
// 目もりの幅: 1, 2, 5 の並びから、線が 2〜4 本になるもの
const nice = v => { const p = 10 ** floor(Math.log10(v)); return [1, 2, 5, 10].map(k => k * p).find(k => k >= v); };
// スランプグラフ。o: full 目もりと文字つき / at 指でなぞっている横の位置 (0〜1)
export function graph(c, C, x, y, w, h, o = {}) {
  const pts = [...C.log, [C.x, C.diff]], X1 = max(C.slot ? 100 : 1000, C.x), lo = min(0, ...pts.map(p => p[1])), hi = max(0, ...pts.map(p => p[1])), st = nice(max(C.slot ? 100 : 500, (hi - lo) / 3)), y0 = floor(lo / st) * st - (lo >= 0 ? st : 0), y1 = ceil(hi / st) * st + (hi <= 0 ? st : 0), F = o.full, L = F ? 52 : 0, B = F ? 20 : 0, px = v => x + L + (w - L - (F ? 10 : 2)) * v / X1, py = v => y + 4 + (h - B - 8) * (1 - (v - y0) / (y1 - y0)), u = C.slot ? '枚' : '玉';
  c.save(); c.lineJoin = c.lineCap = 'round'; c.textBaseline = 'middle'; c.font = `700 12px ${ZEN}`;
  for (let v = y0; v <= y1 + 1; v += st) { const z = v === 0; c.strokeStyle = z ? '#ffffffa0' : '#ffffff24'; c.lineWidth = z ? 1.5 : 1; c.beginPath(); c.moveTo(px(0), py(v)); c.lineTo(px(X1), py(v)); c.stroke(); if (F) { c.fillStyle = '#b9c4cf'; c.textAlign = 'right'; c.fillText(z ? '0' : sgn(v), x + L - 7, py(v)); } }
  if (F) { c.fillStyle = '#b9c4cf'; c.textAlign = 'left'; c.fillText('0', px(0), y + h - 7); c.textAlign = 'right'; c.fillText(C.slot ? `${num(X1)}回転` : `${num(X1)}玉 打った`, px(X1), y + h - 7); }
  c.strokeStyle = LINE; c.lineWidth = o.lw || 2; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1]))); c.stroke();
  if (F) { for (const [a, b] of C.dots) { c.fillStyle = '#0c1022'; c.beginPath(); c.arc(px(a), py(b), 6, 0, 7); c.fill(); c.fillStyle = HIT; c.beginPath(); c.arc(px(a), py(b), 4, 0, 7); c.fill(); }
    if (o.at !== undefined) { const v = min(C.x, max(0, (o.at * w - L) / (w - L - 10) * X1)), q = pts.reduce((a, p) => abs(p[0] - v) < abs(a[0] - v) ? p : a), gx = px(q[0]), gy = py(q[1]), t = `${num(q[0])}${C.slot ? '回転' : '玉'}  ${sgn(q[1])}${u}`; c.strokeStyle = '#ffffff90'; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, y + 4); c.lineTo(gx, y + h - B); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(gx, gy, 5, 0, 7); c.fill(); c.font = `900 13px ${ZEN}`; const tw = c.measureText(t).width + 16, tx = min(x + w - tw, max(x + L, gx - tw / 2)), ty = gy < y + 44 ? gy + 14 : gy - 38; c.fillStyle = '#f8efda'; c.beginPath(); c.roundRect(tx, ty, tw, 24, 5); c.fill(); c.fillStyle = '#17323a'; c.textAlign = 'left'; c.fillText(t, tx + 8, ty + 13); } }
  else { c.fillStyle = '#fff'; c.beginPath(); c.arc(px(C.x), py(C.diff), 3.5, 0, 7); c.fill(); }
  c.restore();
}
// 台の上の表示 (512×188)。on: 光らせる色
export function lamp(c, C, t, on) {
  const S = C.slot, cell = (s, v, x, y, w, k, f = '#ffd23f', z = 17) => { c.textAlign = 'center'; c.font = `900 ${z}px ${ZEN}`; c.fillStyle = '#c8d4de'; c.fillText(s, x + w / 2, y); c.font = `900 ${k}px ${ZEN}`; c.fillStyle = f; c.fillText(v, x + w / 2, y + k * .5 + 15, w - 6); };
  c.fillStyle = '#080a18'; c.fillRect(0, 0, 512, 188); c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = on || '#3a4a7a'; c.strokeRect(4, 4, 504, 180); cell(on ? '連チャン' : 'いま', on ? num(C.ren || 1) : num(C.cur), 14, 26, 140, 62, on ? '#ff8ad8' : '#ff6a4a'); cell('総回転', num(C.tot), 154, 26, 116, 38, '#fff'); cell('確率', C.rate, 154, 96, 116, 30, '#fff');
  (S ? [['赤7', C.red], ['BAR', C.bar], ['ラッシュ', C.rush]] : [['初当たり', C.first], ['当たり', C.hits], ['ラッシュ', C.rush]]).forEach(([s, v], i) => cell(s, num(v), [10, S ? 52 : 60, S ? 94 : 104][i], 124, S ? [42, 42, 60][i] : [50, 44, 52][i], 26, '#ffd23f', S ? 12.5 : 11.5)); c.fillStyle = '#10142c'; c.fillRect(278, 16, 220, 156); graph(c, C, 284, 46, 208, 122, { lw: 3 }); c.textAlign = 'left'; c.font = `900 22px ${ZEN}`; c.fillStyle = '#fff'; c.fillText(`${sgn(C.diff)}${S ? '枚' : '玉'}`, 288, 34);
}
// 大きな画面。box の中に書く。all: 通算 (セーブに残る分)
export function panel(box, C, all, close) {
  const u = C.slot ? '枚' : '玉', tile = (s, v) => `<div><small>${s}</small><b>${v}</b></div>`, S = C.slot;
  box.innerHTML = `<div><h2>データカウンター</h2><div class="dc">${tile('総回転', num(C.tot))}${tile('いまの回転', num(C.cur))}${tile('初当たり', C.first + '回')}${tile('初当たり確率', C.rate)}${S ? tile('赤7', C.red + '回') + tile('BAR', C.bar + '回') : tile('大当たり', C.hits + '回')}${tile('ラッシュ', C.rush + '回')}${tile('最高連チャン', C.best + '連')}${S ? '' : tile('打った玉', num(C.x) + '玉')}</div><h3>スランプグラフ <span>差${u} ${sgn(C.diff)}${u}</span></h3><canvas class="sg" role="img" aria-label="差${u}の動き。いま ${sgn(C.diff)}${u}、最高 ${sgn(C.top)}${u}、最低 ${sgn(C.low)}${u}"></canvas><p class="lg"><i style="background:${LINE}"></i>差${u} <i class="o" style="background:${HIT}"></i>初当たり <span>最高 ${sgn(C.top)} ・ 最低 ${sgn(C.low)}</span></p><h3>当たりの履歴</h3><table><tr><th>何回転目</th><th>当たり</th><th>結果</th></tr>${C.hist.map((q, i) => `<tr><td>${num(q.at)}回転</td><td>${q.kind}</td><td>${q.res || (i ? '—' : C.on ? '継続中' : '—')}</td></tr>`).join('') || '<tr><td colspan="3">まだ当たっていない</td></tr>'}</table><h3>これまでの通算</h3><div class="dc">${tile('総回転', num(all.tot))}${tile('初当たり', num(all.first) + '回')}${tile('ラッシュ', num(all.rush) + '回')}${tile('最高連チャン', all.best + '連')}${tile('一度の最高', sgn(all.top) + u)}</div><button>台にもどる</button></div>`;
  const cv = box.querySelector('canvas'), dpr = min(3, devicePixelRatio || 1), draw = at => { const w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); graph(c, C, 0, 0, w, h, { full: 1, at }); }; draw(); const mv = e => { const r = cv.getBoundingClientRect(); draw((e.clientX - r.left) / r.width); }; cv.onpointerdown = cv.onpointermove = mv; cv.onpointerleave = () => draw(); box.querySelector('button').onclick = close; box.scrollTop = 0;
}
