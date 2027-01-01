// 画質の自動調整: 一コマの時間の「まん中の値」で決めるので、読みこみの一瞬のひっかかりでは下がらない。余裕が続けば、もとの細かさへ戻す
const KEY = 'shiodoki-gfx', min = Math.min, max = Math.max;
// 調子を見る係。add に一コマの秒数を渡すと、下げたいとき 1 (とても重ければ 2)、戻してよいとき -1 を返す
export class Pace {
  constructor() { this.L = []; this.sum = 0; this.good = 0; this.need = 5; this.bad = 0; this.base = 1 / 60; this.up = -1e9; this.t = 0; this.was = null; this.same = this.long = 0; }
  add(raw) {
    this.t += raw; if (raw > .5) { this.L.length = this.sum = 0; if (++this.long < 4) return 0; this.long = 0; this.med = raw; return 2; } if (raw < .1) this.long = 0; // 半秒をこえるコマは読みこみとみなして数えないが、続くなら本当に遅い
    this.L.push(raw); this.sum += raw; if (this.L.length < 24 && this.sum < 3 || this.sum < 1.1) return 0;
    const L = this.L.sort((a, b) => a - b), m = this.med = L[L.length >> 1]; this.L = []; this.sum = 0;
    // 二度下げても時間が変わらず、ちょうど30コマなら、端末のほうで30コマに止めている (省電力など)。それ以上は下げない
    if (m < .02) this.base = 1 / 60; if (this.was) { this.same = Math.abs(m - 1 / 30) < .0016 && Math.abs(m - this.was) < .0016 ? this.same + 1 : 0; this.was = null; if (this.same > 1 && this.base < .02) { this.base = 1 / 30; this.bad = 0; return -9; } }
    if (m > this.base * 1.45) { this.good = 0; if (++this.bad < 2 && m < .2) return 0; this.bad = 0; if (this.t - this.up < 14) { this.need = min(300, this.need * 2.5); this.up = -1e9; } this.was = m; return m > this.base * 2.7 ? 2 : 1; } // 戻してすぐ重くなったら、次に戻すまでを長くする
    this.bad = 0; if (m < this.base * 1.14) { if (++this.good >= this.need) { this.good = 0; return -1; } } else this.good = 0; return 0;
  }
}
// 段: [解像度の上限, 影, 遠くの細かい物]。最後の段は、影を消しても 20コマほどしか出ないときだけ使う
const TIERS = [[1.6, 1, 1], [1.35, 1, 1], [1.15, 1, 1], [1, 1, 0], [.9, 1, 0], [.9, 0, 0], [.75, 0, 0]], PC = [[2, 1, 1], [1.5, 1, 1], [1.25, 1, 1], [1, 1, 1], [1, 1, 0], [.9, 0, 0], [.75, 0, 0]];
export const MODES = [['auto', '自動'], ['high', 'きれい'], ['mid', 'ふつう'], ['low', '軽さ優先']];
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export class Gfx {
  // slot: 街 t、スロットやパチンコの台 c、メダルの台 m。画質の好みは共通で、自動の段だけ別に覚える
  constructor(low, slot = 't') { const s = load(); this.slot = slot; this.T = low ? TIERS : PC; this.q = MODES.some(m => m[0] === s.q) ? s.q : 'auto'; this.auto = max(0, min(this.T.length - 1, s[slot] ?? (low ? 1 : 0))); this.pace = new Pace(); this.pace.base = s.b || 1 / 60; this.on = () => {}; }
  get tier() { return this.q === 'high' ? 0 : this.q === 'mid' ? 2 : this.q === 'low' ? this.T.length - 2 : this.auto; }
  get ratio() { return min(devicePixelRatio || 1, this.q === 'high' ? 2 : this.T[this.tier][0]); }
  get shadow() { return !!this.T[this.tier][1]; }
  get fine() { return !!this.T[this.tier][2]; }
  get name() { return MODES.find(m => m[0] === this.q)[1]; }
  save() { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), q: this.q, [this.slot]: this.auto, b: this.pace.base })); } catch { /* 保存できなくても遊べる */ } }
  set(q) { this.q = q; this.pace = new Pace(); this.save(); this.on(); }
  next() { this.set(MODES[(MODES.findIndex(m => m[0] === this.q) + 1) % MODES.length][0]); return this.name; }
  // busy: 先にほかの物 (人のモデルなど) を減らせたら true を返す
  frame(raw, busy) {
    if (this.q !== 'auto') return; const v = this.pace.add(raw); if (!v) return; const t = v === -9 ? max(0, this.auto - 2) : max(0, min(max(this.auto, this.T.length - (v > 1 ? 1 : 2)), this.auto + v)); if (v > 0 && busy?.()) return; if (t === this.auto) { if (v > 0) this.floor?.(); return; }
    if (v === -1) this.pace.up = this.pace.t; this.auto = t; this.save(); this.on(); console.info(`shiodoki:tune ${this.slot} tier=${t} ratio=${this.ratio.toFixed(2)} shadow=${this.shadow} frame=${Math.round(this.pace.med * 1000)}ms`);
  }
}
