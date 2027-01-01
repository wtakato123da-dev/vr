// 遊技場の景品交換所: カードの点 (スロット・パチンコ・メダルで貯める) を、ここだけの衣装、道具、家具、車と換える。画面は鏡 (dress.js) を借りる
import { PSETS, clad, setOf } from './dress.js';
import { GUNS, WEAR } from './guns.js';
import { FURN, make } from './furn.js';
import { TYPES, model } from './actors.js';
import * as T from '../vendor/three.module.min.js';
import { GMAX } from './tune.js';
import { sfx } from './audio.js';
const $ = id => document.getElementById(id), num = v => Math.floor(v).toLocaleString('ja-JP'), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// [id, 点, 種類]。種類: set 衣装一式 / wear 身につける品 / gun 武器 / furn 家具 / car 車 / eat その場で使う
export const KEI = [
  ['衣装', [['kmai', 4000, 'set'], ['kusa', 5000, 'set'], ['kkur', 7000, 'set'], ['kgin', 9000, 'set'], ['ktai', 15000, 'set']]],
  ['道具', [['ramune', 50, 'eat'], ['kinito', 3000, 'wear'], ['sora', 6000, 'wear'], ['kozuchi', 8000, 'wear'], ['shioneko', 10000, 'wear'], ['senrin', 12000, 'gun']]],
  ['家具と車', [['myama', 2500, 'furn'], ['mball', 3000, 'furn'], ['gneko', 4000, 'furn'], ['osuiso', 5000, 'furn'], ['deko', 20000, 'car']]]];
const info = ([id, , k]) => k === 'set' ? [setOf(id)[1], setOf(id)[2]] : k === 'wear' ? [WEAR[id].name, WEAR[id].does] : k === 'gun' ? [GUNS[id].name, GUNS[id].does] : k === 'furn' ? [FURN[id].name, '家の「遊び」の棚から、何度でもただで置ける'] : k === 'car' ? [TYPES[id].name, '電飾ぎらぎらの大型トラック。車庫に入る'] : ['冷えたラムネ', '体力が全部もどる'];
export const PRIZEN = KEI.flatMap(t => t[1]).filter(q => q[2] !== 'eat').length;
export class Keihin {
  constructor(g) { this.g = g; this.k = 0; this.who = 'kei'; const was = g.onKo; g.onKo = q => { was?.(q); if (g.guns.has('kozuchi')) { const y = 60 + Math.floor(Math.random() * 9) * 10; g.money(y); sfx('coin'); } }; }
  get pt() { return Math.floor(this.g.save.pt || 0); }
  get seen() { return KEI.flatMap(t => t[1]).filter(q => q[2] !== 'eat' && this.has(q)).length; }
  get max() { return PRIZEN; }
  has([id, , k]) { const s = this.g.save, b = this.g.guns.bag; return k === 'set' ? !!s.wear2?.[id] : k === 'wear' ? b.wear.includes(id) : k === 'gun' ? b.own.includes(id) : k === 'furn' ? !!s.wear2?.['f_' + id] : k === 'car' ? !!s.wear2?.['c_' + id] : false; }
  zoom() { return 0; }
  tall() { return 1.22; }
  leave() { this.drop(); }
  open() { const M = this.g.mirror; M.open(0); M.mk = this; this.sel = null; this.k = 0; $('drMk').hidden = true; sfx('pick'); this.draw(this.pt < 50 ? 'スロットやパチンコで勝ったら、「カードに貯める」で席を立とう' : ''); }
  drop() { this.show?.removeFromParent(); this.show = null; }
  // 選んだ品を見せる: 衣装は着てみる、家具と車は、自分の代わりに台の上へ出す (大きいものは縮めて)
  pick(q) {
    const M = this.g.mirror, [id, , k] = q; this.sel = id; this.drop(); M.tr = k === 'set' ? ['set', id] : null; M.hs = false; M.apply(); if (k === 'furn' || k === 'car') { const up = innerHeight > innerWidth ? 1.02 : .14, p = this.g.player, o = k === 'car' ? model(id) : make(id, 2.6, 0), m = this.show = new T.Group(), b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), s = Math.min(1, 1.75 / Math.hypot(z.x, z.z), (up > .5 ? 1.15 : 1.7) / z.y); o.position.set(-c.x, -b.min.y, -c.z); const i = new T.Group(); i.add(o); i.scale.setScalar(s); i.position.y = up; i.rotation.y = k === 'car' ? .6 : .2; m.add(i, new T.Mesh(new T.CylinderGeometry(.92, 1, up, 40), new T.MeshStandardMaterial({ color: '#d8a520', metalness: .7, roughness: .3 }))); m.children[1].position.y = up / 2; m.position.set(p.x, p.y, p.z); m.rotation.y = p.h; this.g.scene.add(m); }
    sfx('pick'); this.draw(this.has(q) ? `${info(q)[0]}。もう持っている` : k === 'set' ? `「${info(q)[0]}」を試着中。もう一度押すと交換` : `${info(q)[0]}。もう一度押すと交換`);
  }
  take(q) {
    const g = this.g, s = g.save, M = g.mirror, [id, pt, k] = q; if (this.pt < pt) { sfx('fail'); return this.draw(`あと${num(pt - this.pt)}点 足りない`); } if (k === 'car' && g.tune.cars.length >= GMAX) { sfx('fail'); return this.draw('車庫がいっぱい。一台手放してから来よう'); } if (k === 'eat' && g.player.hp > 99) { sfx('fail'); return this.draw('体力はいっぱいだ'); }
    s.pt = this.pt - pt; (s.wear2 ||= {}); if (k !== 'eat') g.trophy?.add('kei'); let t = `${info(q)[0]}と交換した`;
    if (k === 'set') { s.wear2[id] = 1; M.tr = null; Object.assign(M.o, clad(setOf(id))); M.o.n = (M.o.n || 0) + 1; M.apply(); t = `${info(q)[0]}を手に入れた! 家の鏡の「一式」でいつでも着られる`; g.trophy?.set('keiset', id); } else if (k === 'wear' || k === 'gun') { g.guns.give(id); t = `${info(q)[0]}を手に入れた! 「武器と装備」でつけ外しできる`; } else if (k === 'furn') { s.wear2['f_' + id] = 1; t = `${info(q)[0]}が、家の「遊び」の棚に届いた`; } else if (k === 'car') { s.wear2['c_' + id] = 1; const G = g.tune.cars; G.push({ type: id, col: TYPES[id].colors[0], mods: {} }); if (!s.car) { s.gi = G.length - 1; s.car = G[s.gi]; } t = '満潮丸が、車庫に届いた! メニューの車庫から乗りかえよう'; } else g.player.hp = 100;
    sfx(k === 'eat' ? 'pick' : 'rush'); if (k !== 'eat') sfx('cheer'); this.sel = null; if (k !== 'furn') this.drop(); g.store(); this.draw(t);
  }
  draw(msg = '') {
    const g = this.g, M = g.mirror, s = g.save, T = $('drTabs'), L = $('drList'), key = 'kei' + this.k, top = M.was === key ? L.scrollTop : 0; M.was = key; $('drMk').hidden = true; L.className = 'lst g2 kei'; T.textContent = L.textContent = ''; T.hidden = false; $('drName').textContent = '景品交換所'; $('drYen').textContent = `カード ${num(this.pt)}点`; $('drMsg').textContent = msg || (this.k === 3 ? 'メダルやお金と、点を入れかえる' : `押すと見本、もう一度押すと交換 (${this.seen}/${PRIZEN})`);
    [...KEI.map(t => t[0]), '両替'].forEach((t, i) => { const b = el('button', 'tb' + (i === this.k ? ' on' : ''), t); b.onclick = () => { this.k = i; this.sel = null; this.drop(); M.off(); sfx('ui'); this.draw(); }; T.append(b); });
    const card = (id, n, d, e, on, f, off) => { const b = el('button', 'tn st' + (on ? ' on try' : '')); b.dataset.id = id; b.append(el('b', '', n), el('small', '', d), el('em', '', e)); b.disabled = !!off; b.onclick = f; L.append(b); };
    if (this.k === 3) { const med = s.medal || 0, sw = (n, f) => () => { f(n); sfx('coin'); g.store(); this.draw(); }; card('m1', 'メダル100枚 → 200点', `メダル ${num(med)}枚`, '点にする', 0, sw(100, n => { s.medal -= n; s.pt = this.pt + n * 2; }), med < 100); card('m2', 'メダルを全部 → 点', `${num(med)}枚 → ${num(med * 2)}点`, '点にする', 0, sw(med, n => { s.medal -= n; s.pt = this.pt + n * 2; }), med < 1); card('y1', '1,000点 → ¥1,000', '点をお金にもどす', 'お金にする', 0, sw(1000, n => { s.pt = this.pt - n; g.money(n); }), this.pt < 1000); card('y2', '全部の点 → お金', `¥${num(this.pt)}になる`, 'お金にする', 0, sw(this.pt, n => { s.pt = 0; g.money(n); }), this.pt < 1); card('tide', '今日の潮目を聞く', '満潮のあいだは、どの台も当たりやすい', '聞く', 0, () => g.tideTalk?.()); return; }
    for (const q of KEI[this.k][1]) { const have = this.has(q), [n, d] = info(q), on = this.sel === q[0]; card(q[0], n, d, have ? '交換ずみ' : on ? `${num(q[1])}点で交換` : `${num(q[1])}点`, on, () => this.sel === q[0] && !have ? this.take(q) : this.pick(q)); } L.scrollTop = top;
  }
}
