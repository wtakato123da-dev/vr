// 物語と副業。手順 (steps) を順に実行する小さな仕組み
import { PLACES, line, PIER, N, EDGE } from './world.js';
import { sfx } from './audio.js';
const L = line, W = PLACES;
const say = (who, text) => ({ t: 'say', who, text });
export const MISSIONS = [
  { name: 'はじめての出前', at: W.shokudo, pay: 400, steps: [
    say('オバタ', 'ナギ、やっと来たね。出前がもう冷めちまうよ!'), say('オバタ', '店の前の「出前号」を使いな。左側通行だよ、いいね。'),
    { t: 'ride', kind: 'scooter', text: '出前号に乗る' }, { t: 'go', x: L(3) + 36, z: L(4) - 9, r: 7, car: 1, time: 75, text: '時計塔の広場へ弁当を届ける' }, say('ナギ', '潮時計…針が下を向いたら、引き潮か。'), { t: 'go', x: L(6) + 11, z: L(1) + 36, r: 8, car: 1, time: 100, text: '北浜の公園へ二軒目を届ける' }, say('オバタ', 'いい腕だ。運河の底の道を覚えりゃ、もっと稼げるよ。')] },
  { name: '水の底の近道', at: { x: L(4) + 11, z: L(8) - 26 }, pay: 900, steps: [
    say('ミオ', '引き潮のあいだだけ、運河の底が道になるの。'), { t: 'do', f: g => { g.setHour(17.7); g.vehicle('truck', L(4) - 5.5, L(8) - 40, Math.PI); } }, say('ミオ', '沈んだ荷を五つ拾って。潮が戻る前に!浜から運河へ降りられるよ。'),
    { t: 'pick', text: '運河の底の荷を拾う', tide: -3.3, pts: [[36, 262], [24, 170], [47, 60], [27, -60], [40, -190]] }, { t: 'go', x: 36, z: -EDGE - 48, r: 9, tide: -3, text: '北の浜へ抜ける' }, say('ミオ', '最高。潮を読める運び屋って、貴重なんだよ。')] },
  { name: '借りもの競走', at: { x: L(1) + 36, z: L(5) + 11 }, pay: 1400, steps: [
    say('タツ', '赤い「トビウオ」を一晩だけ借りてきてくれ。返すから。たぶんな。'), { t: 'do', f: g => { g.target = g.vehicle('sport', L(7) - 6, L(2) + 34, 0, { col: '#e2452c' }); } }, { t: 'ride', mine: 1, text: '北浜のトビウオに乗る' }, { t: 'do', f: g => g.crime(2.2, true) }, say('ナギ', '…警報つきだなんて聞いてない!'),
    { t: 'evade', text: '警備隊をまく', mine: 1 }, { t: 'go', x: W.garage.x, z: W.garage.z, r: 5, car: 1, mine: 1, text: '整備工場へ持ち込む' }, say('タツ', '傷は…まあ、海風のせいだな。')] },
  { name: '波止場グランプリ', at: { x: L(5) + 11, z: L(8) - 24 }, pay: 2000, steps: [
    say('ルカ', '三人抜いたら、この街で一番速いって認めてあげる。'), { t: 'do', f: g => { g.vehicle('sport', L(5) + 3, L(8) - 34, 0, { col: '#f4c430' }); } }, { t: 'ride', text: '好きな車に乗る' }, { t: 'go', x: L(5), z: L(8) - 18, r: 8, car: 1, text: 'スタート地点へ' },
    { t: 'race', text: '一位でゴールする', pts: [[L(8), L(8)], [L(8), L(4)], [L(6), L(4)], [L(6), L(1)], [L(2), L(1)], [L(2), L(5)], [L(0), L(5)], [L(0), L(8)], [L(3), L(8)], [L(5), L(8)]] }, say('ルカ', '負けたわ。…次は水の上で勝負ね。')] },
  { name: '大潮の夜', at: { x: L(3) + 11, z: L(2) + 36 }, pay: 6000, steps: [
    say('ミオ', '警備隊は水門を閉じて、運河を買い占める気よ。証拠は本部にある。'), { t: 'do', f: g => g.setHour(22.6) }, { t: 'go', x: W.hq.x, z: W.hq.z, r: 5, text: '警備本部へ向かう' }, { t: 'hold', x: W.hq.x, z: W.hq.z, r: 9, sec: 6, text: 'データを吸い出す — 離れるな' }, { t: 'do', f: g => { g.crime(4.3, true); g.vehicle('jet', 30, L(4) + 30, 0); g.vehicle('jet', 42, L(5) + 30, 0); } }, say('ナギ', 'もらった!満潮だ、水の上なら追ってこられない。'),
    { t: 'ride', kind: 'jet', text: '運河のアメンボに乗る' }, { t: 'go', x: PIER.x + 27, z: PIER.z, r: 14, car: 1, text: '灯台の沖へ逃げきる' }, { t: 'do', f: g => g.clearHeat() }, say('ミオ', '灯台から街じゅうに流したわ。水門は、もう誰のものでもない。'), say('オバタ', 'おかえり。さ、朝の出前が山ほどあるよ。')] },
];
// いつでも受けられる大きな仕事。何度でも遊べる (二回目からは報酬が六割)
const DEAL = [262, 160], gang = g => { const F = g.fight, [x, z] = DEAL; g.gangCar = g.vehicle('sedan', x + 7, z - 3, Math.PI / 2, { col: '#15171c' }); g.vehicle('truck', x - 8, z + 2, Math.PI / 2, { col: '#5d7d52' }); g.boss = F.add('boss', x + 1.6, z, -Math.PI / 2); F.add('buyer', x - 1.6, z, Math.PI / 2); F.add('buyer', x - 3, z + 1.6, Math.PI / 2); for (const [a, b, h] of [[3.2, 2, -1.6], [3, -2.2, -1.6], [6, 5, 0], [-6, -4, 3.1]]) F.add('goon', x + a, z + b, h); };
export const SIDES = [
  { id: 'mafia', name: '黒潮の取引', at: { x: L(7) - 11, z: L(6) - 26 }, pay: 3500, l: '闇', steps: [
    say('ミオ', '今夜、埠頭の倉庫裏で「黒潮組」が密輸の取引をするの。'), say('ミオ', '水門の鍵の複製よ。渡ったら運河が乗っ取られる。止めて!'), { t: 'do', f: g => { g.setHour(21.5); gang(g); } },
    { t: 'go', x: DEAL[0] - 1, z: DEAL[1] + 1, r: 21, text: '倉庫裏の取引現場へ' }, say('ナギ', 'いた…。ひい、ふう…七人か。'), { t: 'hold', x: DEAL[0], z: DEAL[1], r: 22, sec: 4, sneak: 9, text: '物陰から話を聞く — 近づきすぎるな' }, say('クロシオ', 'ブツは本物だ。…おい、誰かいるぞ!'), { t: 'do', f: g => g.fight.rouse() },
    { t: 'beat', text: '取引をぶち壊せ', spare: 'boss' }, { t: 'do', f: g => g.bossFlee() }, say('クロシオ', 'ちっ、鍵は渡さねえ! 車を出せ!'), { t: 'chase', text: 'クロシオの車を止める', time: 150 }, { t: 'do', f: g => g.bossOut() }, say('クロシオ', '小娘が…! まとめて海に沈めてやる!'), { t: 'beat', text: 'クロシオを倒す' },
    { t: 'pick', text: '水門の鍵を拾う', here: 1, pts: [[0, 0]] }, { t: 'do', f: g => g.clearHeat() }, say('ミオ', '鍵は私が海に沈めておく。ありがとう、ナギ。…手、痛くない?')] },
];
const PHONES = [[L(2) - 11, L(3) + 20], [L(7) - 11, L(4) + 22], [L(1) + 11, L(7) - 20], [L(6) - 11, L(2) - 20]];
const GOODS = ['焼き魚弁当', '調律済みのラジオ', '観覧車のネジ', '金魚三匹', '巨大な招き猫', '期限切れの恋文', '灯台の電球', '氷 30kg'];

export class Story {
  constructor(g) { this.g = g; this.i = g.save.mission || 0; this.cur = null; this.step = null; this.lines = []; this.lineT = 0; this.streak = 0; this.cool = 0; }
  get markers() { // 地図と世界に出す目印
    const r = []; if (this.cur) { const s = this.step; if (s) { if (s.pos) r.push({ x: s.pos[0], z: s.pos[1], c: '#ffd23f', goal: 1, r: Math.min(s.r || 4, 9), y: s.y }); if (s.t === 'pick') s.left.forEach(p => r.push({ x: p[0], z: p[1], c: '#ffd23f', goal: 1, r: 1.6, item: 1 })); } return r; }
    const M = MISSIONS[this.i]; if (M) r.push({ x: M.at.x, z: M.at.z, c: '#ff6b4a', r: 2, start: 1, l: '話' }); for (const s of SIDES) r.push({ x: s.at.x, z: s.at.z, c: '#c78bff', r: 2, start: 1, l: s.l }); PHONES.forEach(p => r.push({ x: p[0], z: p[1], c: '#4fd6c8', r: 1.6, job: 1, l: '配' })); return r;
  }
  prompt() { const p = this.g.player, x = p.x, z = p.z; if (this.cur || this.g.heat >= 1) return null; const M = MISSIONS[this.i], d = (a, b) => Math.hypot(a - x, b - z); if (M && d(M.at.x, M.at.z) < 6) return [`「${M.name}」を始める`, () => this.start(M)]; for (const s of SIDES) if (d(s.at.x, s.at.z) < 5) return [`「${s.name}」を始める`, () => this.start(s)]; for (const a of PHONES) if (d(a[0], a[1]) < 5) return ['配達の電話に出る', () => this.job()]; return null; }
  start(M) { this.cur = M; this.n = -1; this.g.target = null; this.g.fee = 0; this.rivals = []; this.g.ui.banner(M.name, M.job ? '配達' : M.id ? '大仕事' : `第${this.i + 1}話`); sfx('ui'); this.next(); }
  job() { const p = this.g.player; let x, z, d, k = 0; do { const i = Math.random() * N | 0, j = Math.random() * (N + 1) | 0; if (i === 4) continue; x = L(i) + 20 + Math.random() * 32; z = L(j) + (j === N ? -11 : 11); d = Math.abs(x - p.x) + Math.abs(z - p.z); } while ((!(d > 220 && d < 560)) && k++ < 60); const item = GOODS[Math.random() * GOODS.length | 0]; this.start({ name: item, job: 1, pay: Math.round((d * .55 + 60) * (1 + this.streak * .15) / 10) * 10, steps: [{ t: 'go', x, z, r: 6, time: d / 11 + 22, text: `${item}を届ける` }] }); }
  next() {
    const g = this.g; this.n++; const s = this.cur.steps[this.n]; if (!s) return this.win(); this.step = { ...s, el: 0 }; const S = this.step; S.time0 = S.time;
    if (S.t === 'say') { this.lines.push(S); this.next(); } else if (S.t === 'do') { S.f(g); this.next(); } else { if (S.here) S.pts = [[g.player.x + Math.sin(g.player.h) * 5, g.player.z + Math.cos(g.player.h) * 5]]; if (S.t === 'pick') S.left = S.pts.map(p => [...p]); if (S.x !== undefined) S.pos = [S.x, S.z]; if (S.t === 'race') this.raceStart(S); }
  }
  raceStart(S) { const g = this.g; S.k = 0; S.pos = S.pts[0]; S.count = 3.2; S.r = 13; [['sport', '#17a2a8'], ['sedan', '#8f2f2b'], ['taxi', '#f2b632']].forEach(([t, c], i) => { const a = g.fleet.spawn(t, L(5) + (i % 2 ? 3 : -3), L(8) - 24 - i * 7, 0, 'rival', { col: c, k: 0, sp: [.62, .74, .7][i] }); if (a) this.rivals.push(a); }); }
  end() { for (const c of this.rivals || []) { c.mode = 'loose'; c.ctl = { throttle: 0, steer: 0, hand: 0 }; } this.rivals = []; const G = this.g; G.peds = G.peds.filter(p => !p.foe || p.ko); if (G.gangCar) { G.gangCar.keep = 0; if (G.gangCar.mode === 'rival') { G.gangCar.mode = 'loose'; G.gangCar.ctl = { throttle: 0, steer: 0, hand: 1 }; } G.gangCar.flee = 0; G.gangCar = G.boss = null; } if (this.g.target) this.g.target.keep = 0; this.cur = this.step = null; this.g.target = null; this.g.route(); }
  win() { const g = this.g, M = this.cur, done = g.save.side ||= {}, pay = M.id && done[M.id] ? Math.round(M.pay * .6) : M.pay; g.money(pay); sfx('win'); if (M.id) { done[M.id] = (done[M.id] || 0) + 1; g.ui.banner('大仕事 完了', `¥${pay}`); } else if (M.job) { this.streak++; g.ui.banner('配達完了', `¥${M.pay} ・ ${this.streak}連続`); } else { this.i++; g.save.mission = this.i; g.ui.banner('仕事完了', `¥${M.pay}`); if (this.i === MISSIONS.length) setTimeout(() => g.ui.banner('潮は満ちた', '物語は完結。街はこれからも、きみのもの。'), 4500); } this.end(); g.store(); }
  fail(why) { if (!this.cur) return; if (this.cur.job) this.streak = 0; this.lines = []; sfx('fail'); this.g.ui.banner('失敗', why); this.end(); }
  update(dt) {
    const g = this.g, ui = g.ui; if (this.lines.length) { const l = this.lines[0]; ui.say(l.who, l.text); this.lineT += dt; if (this.lineT > 1.9 + l.text.length * .075) { this.lineT = 0; this.lines.shift(); } } else ui.say(null);
    const S = this.step; if (!S) { ui.task(''); return; } const p = g.at(), car = p.car, D = S.pos ? Math.hypot(S.pos[0] - p.x, S.pos[1] - p.z) : 0; S.el += dt; let extra = '';
    if (S.time) { S.time -= dt; if (S.time <= 0) return this.fail('時間切れ'); extra = `${Math.ceil(S.time)}秒`; } if (S.tide !== undefined) { if (g.tide > S.tide) return this.fail('潮が満ちてしまった'); extra = `潮位 ${g.tide.toFixed(1)}m / ${S.tide.toFixed(1)}m`; }
    if (S.mine || g.target) { if (g.target && g.target.hp <= 0) return this.fail('車が壊れた'); }
    if (S.t === 'go') { if (S.mine && g.target && car !== g.target) { S.pos = [g.target.x, g.target.z]; ui.task('トビウオに戻る', extra); return; } if (S.x !== undefined) S.pos = [S.x, S.z]; ui.task(S.text, extra); if (D < S.r && (!S.car || car)) { sfx('pick'); this.next(); } else if (S.car && !car && D < S.r) ui.task('乗り物で向かう', extra); }
    else if (S.t === 'ride') { let c = null; if (S.mine) c = g.target; else if (S.kind) c = g.cars.filter(c => c.type.key === S.kind && c.hp > 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (S.kind && !c) c = g.vehicle(S.kind, S.kind === 'jet' ? 36 : L(2) + 6.4, S.kind === 'jet' ? L(4) + 30 : L(5) + 30, 0); S.pos = c ? [c.x, c.z] : null; S.r = 2.4; ui.task(S.text); if (car && (c ? car === c || S.kind === car.type.key : !car.type.boat)) this.next(); }
    else if (S.t === 'pick') { const k = S.left.findIndex(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 3.6); if (k >= 0) { S.left.splice(k, 1); sfx('pick'); if (!S.left.length) return this.next(); } ui.task(`${S.text} ${S.pts.length - S.left.length}/${S.pts.length}`, extra); }
    else if (S.t === 'evade') { S.pos = null; ui.task(S.text); if (g.heat < 1) this.next(); }
    else if (S.t === 'beat') { const L = g.fight.foes().filter(q => q.kind !== S.spare), q = L[0]; S.pos = null; if (!S.go) { S.go = 1; g.fight.rouse(); } if (S.spare && g.boss && !g.boss.ko) { g.boss.hp = Math.max(g.boss.hp, 60); } if (!L.length) { sfx('pick'); return this.next(); } if (Math.min(...L.map(q => Math.hypot(q.x - p.x, q.z - p.z))) > 90) return this.fail('取り逃がした'); if (L.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 12)) S.pos = [q.x, q.z]; ui.task(S.text, `残り ${L.length}人`); }
    else if (S.t === 'chase') { const c = g.gangCar; if (!c || c.gone) return this.fail('逃げられた'); S.pos = [c.x, c.z]; const d = Math.hypot(c.x - p.x, c.z - p.z); if (!c.goal || Math.hypot(c.goal[0] - c.x, c.goal[1] - c.z) < 22) { const o = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const e = Math.hypot(L(i) - c.x, L(j) - c.z); if (e > 60 && e < 260) o.push([L(i), L(j), Math.hypot(L(i) - p.x, L(j) - p.z)]); } o.sort((a, b) => b[2] - a[2]); c.goal = o[Math.random() * 6 | 0]; } c.push = d > 70 ? .72 : 1; ui.task(S.text, `${extra} ・ 車体 ${Math.max(0, Math.round(c.hp))}% ・ ${Math.round(d)}m`); if (d > 320) return this.fail('逃げられた'); if (c.hp <= 35) { sfx('crash'); this.next(); } }
    else if (S.t === 'hold') { if (S.sneak && (D < S.sneak || g.fight.foes().some(q => q.mode !== 'stand'))) { this.lines = []; return this.next(); } const near = D < S.r; S.h = Math.max(0, (S.h || 0) + (near ? dt : -dt)); ui.task(S.text, `${Math.floor(S.h / S.sec * 100)}%`); if (S.h >= S.sec) { sfx('pick'); this.next(); } }
    else if (S.t === 'race') {
      if (S.count > 0) { const c = Math.ceil(S.count); S.count -= dt; if (car) { car.vx *= .9; car.vz *= .9; } if (Math.ceil(S.count) !== c) sfx('ui'); ui.task(S.count > 0 ? `用意… ${Math.ceil(S.count)}` : 'スタート!'); return; }
      const dist = (k, x, z) => -k * 1000 + Math.hypot(S.pts[Math.min(k, S.pts.length - 1)][0] - x, S.pts[Math.min(k, S.pts.length - 1)][1] - z), me = dist(S.k, p.x, p.z); let pos = 1;
      for (const r of this.rivals) { const t = S.pts[r.k]; if (Math.hypot(t[0] - r.x, t[1] - r.z) < 15) { r.k++; if (r.k >= S.pts.length) return this.fail('先にゴールされた'); } if (dist(r.k, r.x, r.z) < me) pos++; r.goal = S.pts[r.k]; r.push = dist(r.k, r.x, r.z) > me + 60 ? 1.18 : 1; }
      S.pos = S.pts[S.k]; if (D < S.r && car) { S.k++; sfx('pick'); if (S.k >= S.pts.length) { return this.next(); } S.pos = S.pts[S.k]; } ui.task(S.text, `${pos}位 ・ ${S.k}/${S.pts.length}`);
    }
  }
}
