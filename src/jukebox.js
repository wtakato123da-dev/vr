// 音楽の画面: 曲えらび、自分のファイル、音量
import { audio, STATIONS, MINE, tune, skip, stationName, saveMusic, songReady, sfx } from './audio.js';
import * as my from './mymusic.js';
const $ = id => document.getElementById(id);
export class Jukebox {
  constructor(back) {
    this.shown = false; $('mxX').onclick = back; $('mxPrev').onclick = () => { skip(-1); this.draw(); }; $('mxNext').onclick = () => { skip(1); this.draw(); }; $('mxVol').value = audio.vol * 100; $('mxVol').oninput = e => { audio.vol = e.target.value / 100; saveMusic(); }; $('mxSh').onclick = () => { audio.shuffle = !audio.shuffle; saveMusic(); this.draw(); };
    $('mxAdd').onclick = () => $('mxFile').click(); $('mxFile').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (!f.length) return; this.msg('読み込み中…'); const r = await my.add(f); if (r.n) tune(MINE); this.msg(r.n ? `${r.n}曲を加えた${my.persists() ? '' : ' (この端末では次回に残せません)'}` : r.no ? '音楽ファイルではないようです' : 'その曲はもう入っています'); this.draw(); };
    my.onChange(t => { if (t) this.msg(t); if (this.shown) this.draw(); }); }
  msg(t) { $('mxMsg').textContent = t; }
  show(v) { this.shown = v; $('music').hidden = !v; if (v) { this.msg(''); this.draw(); clearInterval(this.iv); this.iv = setInterval(() => this.now(), 400); } else clearInterval(this.iv); }
  now() { const s = STATIONS[audio.station]; $('mxNow').textContent = !s.on ? '音楽は止まっています' : s.my ? my.list.length ? '♪ ' + stationName() : 'まだ曲がありません' : songReady() ? '♪ ' + s.name : `${s.name} ・ 演奏の準備中…`; }
  draw() {
    this.now(); $('mxSh').textContent = audio.shuffle ? '順番: シャッフル' : '順番: 上から'; const row = (name, sub, on, f, del) => { const d = document.createElement('div'), b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('small'); d.className = 'mr' + (on ? ' on' : ''); t.textContent = name; s.textContent = sub; b.append(t, s); b.onclick = () => { f(); sfx('ui'); this.draw(); }; if (on) b.setAttribute('aria-current', 'true'); d.append(b); if (del) { const x = document.createElement('button'); x.className = 'mdel'; x.textContent = '外す'; x.setAttribute('aria-label', name + 'を外す'); x.onclick = del; d.append(x); } return d; }, A = audio.station;
    $('mxRadio').replaceChildren(...STATIONS.slice(1, MINE).map((s, i) => row(s.name, ['ドライブに合うファンク', '夜のメロウ', '夏のディスコ'][i], A === i + 1, () => tune(i + 1))), row('音楽なし', '', A === 0, () => tune(0)));
    $('mxMine').replaceChildren(...my.list.map((s, i) => row(s.name, '', A === MINE && my.index() === i, () => { tune(MINE); my.play(i); }, async () => { await my.remove(i); if (!my.list.length && audio.station === MINE) tune(1); this.draw(); }))); $('mxNone').hidden = my.list.length > 0; }
}
