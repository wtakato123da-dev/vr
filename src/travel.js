// ファストトラベル: 地図の画面から、主な場所・自分の家・次の仕事へ一気に移る
import { PLACES as P, PIER, doors, heightAt, pushOut } from './world.js';
import { STN } from './alps.js';
import { STOPS } from './inaka.js';
import { SPOTS } from './outdoor.js';
import { HOMES } from './home.js';
import { DOOR, SHAFT, DESK as CUP } from './dune.js';
import { ISLES, SKY, open } from './amano.js';
import { sfx } from './audio.js';
const $ = id => document.getElementById(id), city = (k, n) => [n || P[k].name, P[k].x, P[k].z];
// [名前, x, z, 高さの手がかり]
export const areas = () => [ // 服屋などは街を作ったあとで決まる
  ['潮時シティ', [['潮見食堂', P.shokudo.x + 1, P.shokudo.z + 5], ['整備工場', P.garage.x + 2, P.garage.z + 9], city('gym'), city('wear', '服屋'), city('salon', '美容室'), ['パーラー満潮', P.parlor.x, P.parlor.z], ['潮風遊園地', 108, 254], ['第三埠頭', P.port.x, P.port.z], ['地下格闘技場の入口', 252, 224], ['灯台の桟橋', PIER.x, 336], ['射撃場', P.range.x, P.range.z + 3], ['潮時銀行', 92.8, -224], ['貨物船・黒潮丸', 300, 142], ['西浜の住宅地', -309, 160], ['潮テレビ', -312.5, -262]]],
  ['湾岸大環状線', [['潮風PA', -76, 580, 3], ['潮風PA 展望の広場', -132, 600, 3]]],
  ['隣町・凪野', [['凪野駅', -98, STOPS[1].z, 60], ['凪野 直売所', -159, -730, 60], ['峠の茶屋', -52, -790, 60], ['岬口駅', -98, STOPS[2].z, 60]]],
  ['鳶ノ島', [['空港', 606, 24, 1], ['航空基地', 918, 160, 1]]],
  ['黒鉄島', [['黒鉄駐屯地の門', 745, -522, 1], ['戦車射場', 1000, -524, 1], ['灰谷の村', 1002, -931, 1], ['黒鉄橋', 572, -484, 1]]],
  ['砂潮ヶ原', [['砂渡り大橋', -60, -1364, 60], ['月ノ井の町', -88, -1662, 60], ['レースの受付', CUP.x, CUP.z + 3.4, 60], ['潮の神殿', DOOR.x, DOOR.z + 8, 60], ['鈴鳴り鉱山', SHAFT.x + 12, SHAFT.z + 3, 60], ['ヒナタ村', 280, -1946, 60], ['七つ井戸の宿', -300, -2166, 60], ['鉄砂砦の門前', 230, -2270, 60]]],
  ['白嶺岳', STN.map(s => [s.n, s.x, 4, s.y])], ...(open.on ? [['天ノ海', ISLES.map(i => [i.n, SKY.x + i.x + (i.k === 'fall' ? -17 : 0), SKY.z + i.z - (i.k === 'port' ? 8 : i.k === 'fair' ? 24 : i.k === 'stage' ? 26 : i.k === 'fall' ? 17 : i.k === 'room' ? 18 : 0), 200])]] : [])];
export class Travel {
  constructor(g, io) { this.g = g; this.io = io; $('fast').onclick = () => this.show($('trav').hidden); }
  show(on) { $('trav').hidden = !on; $('map').hidden = $('mapt').hidden = $('maph').hidden = on; $('fast').textContent = on ? '地図にもどる' : 'ファストトラベル'; if (on) this.draw(); }
  // 行けないときは、その理由
  get no() { const g = this.g, c = g.story.cur; if (g.tv.show) return '番組の途中は使えない'; if (g.arena.live) return '試合の途中は使えない'; if (g.level) return '警戒中は使えない。先に姿を隠そう'; if (g.old.in) return '海の道を歩いてもどると使える'; if (g.ehon.in) return 'しおりの門から、潮時へもどると使える'; if (c && !c.pal && !c.free) return '仕事の途中は使えない'; if (g.air) return '着陸して、機体から降りると使える'; if (g.sport) return g.sport.kind === 'snow' ? '板を外すと使える' : '今していることを終えると使える'; if (g.ride || g.perch) return '降りると使える'; if (g.player.downT > 0) return '起き上がってから使える'; return ''; }
  // いま特別に出す行き先: デートの目的地か、次の仕事
  get now() { const g = this.g, s = g.story, S = s.step; if (s.cur?.free) return S?.t === 'go' ? [['届け先', S.x, S.z, S.y]] : []; if (s.cur) return s.cur.pal && S?.pos && !S.car && !g.inside ? [['お出かけの目的地', ...S.pos]] : []; const n = g.guide.target || g.guide.next; return n && !n.way ? [[n.name, n.x, n.z]] : []; }
  draw() {
    const g = this.g, L = $('trav'), no = this.no, own = Object.keys(g.save.homes || {}).map(id => { const d = doors.find(d => d.id === +id); return [HOMES[id].name, d.x + d.nx * 2, d.z + d.nz * 2, (d.y ?? 0) + 1]; }); L.textContent = ''; const p = document.createElement('p'); p.className = 'msg'; p.textContent = no || '行きたい場所を押すと、すぐに着く (無料)'; L.append(p);
    for (const [t, list] of [['おすすめ', this.now], ['わが家', own], ...(g.story.cur ? [] : areas())]) { if (!list.length) continue; const h = document.createElement('h3'), d = document.createElement('div'); h.textContent = t; for (const a of list) { const b = document.createElement('button'); b.className = 'b s'; b.textContent = a[0]; b.disabled = !!no; b.onclick = () => this.go(a); d.append(b); } L.append(h, d); } L.scrollTop = 0; }
  // 目印の近くで、壁にも段差にもかからない立ち位置
  settle(x, z, hint) { const far = x < -430 || z < -306, base = heightAt(x, z, hint ?? (far ? 60 : 1)); for (let r = 0; r < 9; r += 1) for (let i = 0; i < (r ? 12 : 1); i++) { const a = i * Math.PI / 6, q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }, y = heightAt(q.x, q.z, base + .5); if (Math.abs(y - base) < .7 && y > -1 && !pushOut({ ...q }, .5, y, {})) return { ...q, y }; } return { x, z, y: base }; }
  go([name, x, z, hint]) {
    const g = this.g; if (this.no) { sfx('fail'); return this.draw(); } this.io.close(); this.io.through(() => { const p = g.player; g.leave(true); g.home.stand(); g.inside = null; const s = this.settle(x, z, hint), dx = x - s.x, dz = z - s.z; Object.assign(p, { ...s, v: 0, vx: 0, vy: 0, vz: 0, act: null, climb: null, pose: '' }); if (Math.hypot(dx, dz) > .5) g.camYaw = p.h = Math.atan2(dx, dz); if (g.folk.pal) g.folk.near(g.folk.pal); if (g.way && Math.hypot(g.way[0] - x, g.way[1] - z) < 25) g.way = null; g.resetPop(); g.route(); g.ui.toast(`${name}に着いた`); g.store(); }); }
}
