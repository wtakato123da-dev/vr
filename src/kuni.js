// アルトコロ王国の暮らし: 行き来、住人、宿屋、道具屋、仕事の段取り、世界のようす (余白)
import { heightAt, PLACES, line, clamp } from './world.js';
import { EX, GATE, INN, SHOP, ROCK, MAOU, TOWER, BLANK, U } from './ehon.js';
import { MOBS, MATAKA, YOKI, DAIJI, king } from './tenten.js';
import { LOOK } from './scenes.js';
import { sfx } from './audio.js';
const S = Math.sin, K = Math.cos, H = Math.hypot, R = Math.random, PI = Math.PI;
export const DINER = PLACES.shokudo, ROAD = line(2), TRUCK = [ROAD + 5.4, DINER.z + 17, PI];
const C = [38, 178]; // 消えてしまう、パン屋の家
export const LOST = C;
// 住人 [id, 名前, u, v, 向き, 姿, 大きさ, 構え, 顔, 台詞 (d: 進みぐあい, n: 話しかけた回数), いる条件]
export const FOLK = [
  ['a', '村人', -3.4, 194, .1, MOBS.a, 1, '', 1, (d, n) => n > 8 ? ['ここは モブノ村だよ。…10回も 聞く人、はじめてだよ。'] : d.i4 ? ['ここは モブノ村だよ。…ねえ。東のはしに、パン屋が なかったっけ?'] : ['ここは モブノ村だよ。', 'ここは モブノ村だよ。', 'ここは モブノ村だよ。', 'ここは モブ…。…ちがう台詞は、もらってないんだ。ごめんね。']],
  ['b', '村人', 4.6, 154, 1.2, MOBS.b, 1, '', 1, d => d.i5 ? ['きのう、空が ぱたんと とじかけたの。…ゆめかしら。', '魔王さまが、村に 手紙を くれたわ。「急に とじて すまん」ですって。'] : ['北へ いくと、川。川の東に、王都が あるわ。', '夜は、魔物が 強く…ならないわ。昼と おなじよ。親切でしょう?', 'その剣、岩が ついてるわよ。…そういう ものなの?']],
  ['c', 'パン屋', 32.5, 176, -1.7, MOBS.c, 1, '', 3, () => ['焼きたての パンだよ! うちの とりえは、耳まで おいしいこと!', '武器は 装備しないと 意味がないよ! …これ、一回 言ってみたかったんだ。', 'ここだけの話、ぼくの名前、まだ ないんだ。いい名前、思いついたら 教えてよ。'], d => !d.i4],
  ['oka', 'おかみ', INN[0] + 5.2, INN[1] - 3.4, 1.5, MOBS.oka, 1, '', 1, () => ['いらっしゃい。…おや。どこかで、会ったかい?']],
  ['dogu', '道具屋のドーグ', SHOP[0] - 5.6, SHOP[1] + 1, -1.6, MOBS.dogu, .98, 'cross', 0, () => ['いらっしゃい。円? …ああ、紙の お金か。紙なら、なんでも 使えるよ。']],
  ['chibi', '黄色い合羽の子', 7.6, 169.4, .6, MOBS.chibi, .6, '', 0, d => d.i5 ? ['つづくって! …やったあ。', 'まおうは、うどんを たべましたか?'] : d.i4 ? ['…しろいところ、こわい。', 'ねえ。このおはなし、おわっちゃうの?'] : ['ねえ、つづきは?', 'つづき、まだ?']],
  ['mon', '門番', 82.5, -14.6, -PI / 2, MOBS.mon, 1.04, '', 0, d => d.i2 ? ['勇者どの、とおってよし! …岩、門に ぶつけないで ください。'] : ['とおってよし! …と 言う係です。だめと 言ったことは、一度も ありません。']],
  ['yoki', '王様ヨキニハカ', 166.4, -20, -PI / 2, YOKI, 1, '', 1, d => d.i5 ? ['魔王と 手を組んだ? …よきに はからえ!'] : d.i3 ? ['姫が もどらん? 楽しそうだから よし! よきに はからえ!'] : ['よきに はからえ!', '…いまのは、「がんばれ」の 意味じゃ。だいたい なんにでも 使える。'], d => d.i2],
  ['daiji', '大臣', 162.6, -15.4, -1.9, DAIJI, .97, 'cross', 0, () => ['わたくし、大臣で ございます。…悪い大臣では、ございませんよ。みなさん、すぐ お疑いに なる。', '四点王なのに、「…」は 点が 三つ。合わせると 六点。…予算は、四点ぶんで お願いしたい。']],
  ['ki', '木の役の人', -92, -8, 1.1, MOBS.ki, 1.1, 'raise', 7, (d, n) => n > 3 ? ['(…腕が、しびれて きました)'] : ['……木です。', '……木は、しゃべりません。', '…夢は、走る木の役です。']],
  ['sen', '船頭', -7.5, 66, 2.6, MOBS.sen, 1, '', 7, () => ['川は、紙です。歩けます。', '船頭を 四十年 やってますが、お客は まだ いません。', '…わたしの 仕事は、いったい。']],
  ['marude', 'マルデ', 9, 74, -2.4, LOOK.marude, 1.14, 'cross', 6, () => ['負けた。だから、橋を みがいている。以上。', 'わたしが「。」を つけると、話が 終わる。魔王様は、それを いちばん おこる。'], d => d.i2],
  ['tende', 'テンデ', 70, -8, -1.2, LOOK.tende, 1.08, 'talk', 8, () => ['あ、勇者、聞いてよ、きのうの、晩ごはんの、つづきなんだけど、', '犬が、いたろう、その犬の、飼い主の、いとこが、つまり、わたしなんだ、', '話は、変わるけど、変わらないんだけど、'], d => d.i4],
  ['nagu', 'ナカとグロ', TOWER.u + 13, TOWER.v + 6, .9, LOOK.naka, .84, '', 1, () => ['ひま・だね。・ひま・だよ。', '姫さま、さらいに・きてくれないかな。・ぎゃくだよ。'], d => d.i3],
  ['nagu2', 'グロ', TOWER.u + 14.4, TOWER.v + 7.4, .9, LOOK.guro, .84, '', 1, null, d => d.i3],
  ['santen', 'サンテン', -22, -112, 0, LOOK.santen, 1.16, '', 0, (d, n) => n > 4 ? ['………………。…茶、のむ?'] : ['……。', '…………。', '………。(こくり)'], d => d.i4],
  ['mataka', 'マタカ姫', 14, MAOU.v + 6, -.4, MATAKA, 1, '', 1, d => ['ここ、眺めが いいんです。さらわれた お部屋の なかでも、三番目に。', d.i5 ? 'スタンプカード、二枚目に 入りました。三十八回目は、わたしから 出むきましたので。' : ''].filter(Boolean), d => d.i5, MAOU.h + 2.6],
  ['tsuzuku', '魔王ツヅーク', 0, MAOU.v - 7.5, 0, LOOK.tsuzuku, 1.24, '', 0, () => ['うどんは まだか! …いや、せかしては いない。ゆっくり 来い。ゆっくりな。', '勇者。寝る前に、続きを 考えて おけ。…宿題だ。', '勝つなよ。負けるなよ。…ひきわけで、たのむ。'], d => d.i5, MAOU.h + 2.6] ];
export const GOODS = { fusen: { name: '強化のふせん', max: 5, cost: n => 1500 + n * 1500, d: '剣と魔法の威力 +8%。岩に ぺたりと 貼る' }, nori: { name: 'のりしろの盾', max: 5, cost: n => 1500 + n * 1500, d: '受けるダメージ -7%。端を 折り返して 丈夫に' }, shiori: { name: 'しおり', max: 3, cost: () => 1200, d: '倒れたとき、はさんだ ところから 起きあがる (1枚ずつ使う)' } };
export class Kuni {
  constructor(g, io) { this.g = g; this.io = io; this.busy = 0; this.L = FOLK.map(([id, name, u, v, h, look, scale, pose, face, says, on, y], i) => ({ id, name, x: EX + u, z: v, yy: y, h, h0: h, look, scale, pose, face, says, on, n: 0, v: 0, ph: 0, ph2: i * 1.7 })); this.tr = null; }
  get d() { return this.g.save.side || {}; }
  get known() { return !!this.d.i1; }
  /* ---------- 行き来 ---------- */
  arrive(u = GATE[0], v = GATE[1] - 6, h = PI, y) { const g = this.g, p = g.player; g.wing.end?.(); g.hydro.set(0, 1); g.guns.equip?.(null, 1); g.leave(true); g.inside = null; g.home.stand?.(); if (g.folk.pal) g.folk.part?.(); g.clearHeat(); g.skylife.last = null; Object.assign(p, { x: EX + u, z: v, y: heightAt(EX + u, v, y ?? 1) + .02, h, v: 0, vx: 0, vy: 0, vz: 0, kx: 0, kz: 0, act: null, climb: null, swim: false, down: 0, downT: 0 }); g.camYaw = h; g.camPitch = .16; g.resetPop(); this.mood(); g.route(); }
  // 話の区切りで、場所と向きをととのえる
  stand(u, v, h, y) { const g = this.g, p = g.player; if (!g.ehon.in) this.arrive(u, v, h, y); Object.assign(p, { x: EX + u, z: v, y: heightAt(EX + u, v, y ?? 1) + .02, h, v: 0, vx: 0, vy: 0, vz: 0, act: null, climb: null, down: 0, downT: 0, hp: 100 }); g.ken.mp = g.ken.stat.mp; g.ken.reset(); g.camYaw = h; g.camPitch = .16; g.skylife.last = null; }
  leave() { const g = this.g, p = g.player; g.mamono.clear(); g.ken.reset(); g.skylife.last = null; Object.assign(p, { x: TRUCK[0] + 3, z: TRUCK[1] - 2, y: .12, h: PI, v: 0, vx: 0, vy: 0, vz: 0, act: null, climb: null, swim: false, slowT: 0 }); g.camYaw = PI; g.camPitch = .18; g.resetPop(); g.route(); }
  go() { const g = this.g; if (g.heat >= 1) return g.ui.toast('追われている。先に、姿を隠そう'); sfx('horn'); sfx('door'); this.io.through(() => { this.arrive(); g.trophy?.set('ex', 'go'); }); }
  back() { sfx('ui'); this.io.through(() => { this.leave(); this.g.ui.toast('ムジコさんが、無事故で送ってくれた'); }); }
  /* ---------- 世界のようす ---------- */
  // 話の進みに合わせて、余白を置く
  mood() { const d = this.d; U.uFold.value = 0; U.uPop.value = 1; this.blank(0, d.i4 ? [...C, 8.6] : null); this.blank(1, d.i4 ? [-206, -30, 17] : null); this.blank(2, d.i5 ? [96, 178, 15] : null); }
  blank(i, q) { const b = BLANK[i]; if (q) b.set(q[0], q[1], q[2], b.w); else b.set(0, 0, -99, 0); if (i === 0) this.wall(!q); }
  // 消えた家の壁
  wall(on) { const L = this.g.ehon.lost; if (!L) return; for (const s of L) { if (on && s.gone) { s.gone = 0; s.y0 = s.a; s.y1 = s.b; } else if (!on && !s.gone) { s.gone = 1; s.a = s.y0; s.b = s.y1; s.y0 = s.y1 = -999; } } }
  /* ---------- 話す、買う、泊まる ---------- */
  get all() { const d = this.d; return this.L.filter(q => !q.on || q.on(d)); }
  people() { const p = this.g.player; if (!this.g.ehon.in || this.hush) return []; return this.all.filter(q => H(q.x - p.x, q.z - p.z) < 95); }
  prompt(p) {
    const g = this.g, cur = g.story.cur, st = g.story.step; if (p.car || g.air || g.story.lines.length || g.state !== 'play') return null; if (!g.ehon.in) return this.known && !cur && H(p.x - TRUCK[0], p.z - TRUCK[1]) < 4.6 ? ['転生トラックに乗る (異世界へ)', () => this.go()] : null;
    const u = p.x - EX, v = p.z, near = (a, b, r) => H(a - u, b - v) < r; if (st?.kind === 'pull' && st.k < 3 && near(ROCK.u, ROCK.v, 3.6)) return ['聖剣を引っぱる', () => this.pull()];
    if (!cur && near(...GATE, 4.4)) return ['しおりの門をくぐる (潮時へ)', () => this.back()]; const b = g.mamono.m ? g.mamono.near(p) : -1; if (b >= 0 && Math.abs(p.y - heightAt(EX + u, v, p.y)) < 1) return ['宝箱をあける', () => g.mamono.open(b)];
    if (cur && !(st?.t === 'ken' && st.kind === 'talk')) return null; const q = this.all.find(q => q.says && H(q.x - p.x, q.z - p.z) < 2.7 && Math.abs((q.y ?? p.y) - p.y) < 3); if (!q) return null; if (q.id === 'oka' && !cur) return ['おかみと話す (宿屋)', () => this.inn(q)]; if (q.id === 'dogu' && !cur) return ['ドーグと話す (道具屋)', () => this.shop(q)]; return [`${q.name}と話す`, () => this.talk(q)]; }
  turn(q) { const p = this.g.player; q.h = Math.atan2(p.x - q.x, p.z - q.z); q.tt = 6; }
  talk(q) { const g = this.g, T = q.says(this.d, q.n); this.turn(q); g.story.lines.push({ who: q.name, text: T[q.n % T.length] }); q.n++; sfx('ui'); g.trophy?.set('kuni', q.id); const st = g.story.step; if (st?.kind === 'talk' && !st.met.includes(q.id)) st.met.push(q.id); if (q.id === 'a' && q.n >= 10) g.trophy?.set('ex', 'mobu'); }
  inn(q) { const g = this.g; this.turn(q); g.folk.chat({ crew: 1, look: q.look, f: { name: 'おかみ', job: '宿屋「かどの折り目」', o: {}, age: 60 } }, 'いらっしゃい。…おや。どこかで、会ったかい? 気のせいかねえ。一晩 ¥100。夕飯は うどんだよ。', [['泊まる ¥100', 1], ['やめておく', 0]], v => { if (!v) return; if (g.save.money < 100) { sfx('fail'); return g.ui.toast('お金が足りない'); } g.money(-100); sfx('bell'); this.io.through(() => { g.setHour(8); g.player.hp = 100; g.ken.mp = g.ken.stat.mp; g.mamono.clear(); Object.assign(g.player, { x: EX + INN[0] + 7.4, z: INN[1] - 3.4, y: 0, h: -PI / 2, v: 0 }); g.camYaw = -PI / 2; g.ui.banner('ぐっすり ねむった', '体力と魔力が、ぜんぶ もどった'); g.story.lines.push({ who: 'おかみ', text: ['おはよう。寝ぐせ、すごいよ。', 'おはよう。ゆうべの つづき、話そうかい? …あれ。なんの つづきだっけ。', 'おはよう。うどん、のびてるよ。'][R() * 3 | 0] }); g.trophy?.add('inn'); g.store(); }); }); }
  shop(q) { const g = this.g, s = g.ken.s, L = Object.keys(GOODS).map(k => { const G = GOODS[k], n = s[k] || 0; return n >= G.max ? null : [`${G.name}${G.max > 3 ? ` ${n + 1}枚目` : ` (いま ${n}枚)`} ¥${G.cost(n).toLocaleString()}`, k]; }).filter(Boolean); this.turn(q); if (!s.got) return this.talk(q); g.folk.chat({ crew: 1, look: q.look, f: { name: 'ドーグ', job: '道具屋', o: {}, age: 50 } }, `円? …紙の お金か。紙なら なんでも 使えるよ。\nふせん: 威力 +8% / のりしろ: 守り +7% / しおり: 倒れても 起きあがる`, [...L, ['服と装備を見る', 'wear'], ['また来る', 0]], k => { if (!k) return; if (k === 'wear') return g.mirror.open(12); const G = GOODS[k], c = G.cost(s[k] || 0); if (g.save.money < c) { sfx('fail'); return g.ui.toast('お金が足りない'); } g.money(-c); s[k] = (s[k] || 0) + 1; sfx('pick'); g.ui.banner(G.name, G.d); g.trophy?.set('ex', 'buy'); g.store(); }); }
  /* ---------- 倒れたとき ---------- */
  // しおりがあれば、その場で起きあがる
  save() { const g = this.g, s = g.ken.s, p = g.player; if (!(s.shiori > 0)) return false; s.shiori--; p.hp = 65; p.regen = 0; p.downT = 0; sfx('bell'); g.ui.toast(`しおりを はさんだ ところから、起きあがった (のこり ${s.shiori}枚)`); return true; }
  get bed() { const x = EX + INN[0] + 7.4, z = INN[1] - 3.4; return [x, z, heightAt(x, z, 1)]; }
  /* ---------- 仕事の段取り ---------- */
  begin(s) {
    const g = this.g; this.busy = 1; s.wave = -1; if (s.kind === 'truck') { s.pass = 0; s.wait = 1.2; } if (s.kind === 'talk') s.met = []; if (s.kind === 'pull') s.k = 0; if (g.ehon.in) for (const q of g.peds) if (q.wild) q.dead = 1; }
  tick(s, dt) {
    const g = this.g, p = g.player; if (p.downT > 0) return ['', ''];
    if (s.kind === 'mono') { const L = g.peds.filter(q => q.paper && !q.ko && !q.dead && q.job); if (!L.length) { if (++s.wave >= s.waves.length) return true; let i = 0; for (const [k, n, o] of s.waves[s.wave]) for (let j = 0; j < n; j++, i++) { const a = i * 2.4 + s.wave, r = 3 + i * .9; g.mamono.add(k, s.at[0] + S(a) * r, s.at[1] + K(a) * r, { job: 1, lv: s.lv || 1, y: s.y, pen: s.pen, ...o }); } if (s.wave) sfx('alert', .4); return [s.text, '']; } const q = L.map(q => [q, H(q.x - p.x, q.z - p.z)]).sort((a, b) => a[1] - b[1])[0]; if (q[1] > 95) return '魔物を 見うしなった'; return [s.text, `残り ${L.length}ひき${s.waves.length > 1 ? ` ・ ${s.wave + 1}/${s.waves.length}` : ''}`, q[1] > 11 ? [q[0].x, q[0].z] : null]; }
    if (s.kind === 'talk') { if (s.met.length >= s.n && !g.story.lines.length) return true; const q = this.all.filter(q => q.says && !s.met.includes(q.id) && H(q.x - EX, q.z - 172) < 46).sort((a, b) => H(a.x - p.x, a.z - p.z) - H(b.x - p.x, b.z - p.z))[0]; return [s.text, `${Math.min(s.n, s.met.length)}/${s.n}`, s.met.length < s.n && q ? [q.x, q.z] : null]; }
    if (s.kind === 'pull') { if (s.k >= 3 && s.done) return true; return [s.text, `${s.k}/3`, [EX + ROCK.u, ROCK.v]]; }
    if (s.kind === 'truck') return this.drive(s, dt);
    if (s.kind === 'run') { const b = BLANK[3]; if (s.r === undefined) { s.r = s.r0 || 6; } s.r += dt * (s.v || 3.4); b.set(s.at[0], s.at[1], s.r, 0); const d = H(p.x - EX - s.at[0], p.z - s.at[1]); if (d < s.r - 1.5) { this.blank(3, null); return '余白に、のみこまれた'; } if (H(p.x - EX - s.to[0], p.z - s.to[1]) < (s.tr || 6)) { this.blank(3, null); return true; } return [s.text, `余白まで ${Math.max(0, Math.round(d - s.r))}m`, [EX + s.to[0], s.to[1]]]; }
    return true; }
  finish() { this.busy = 0; if (this.tr) { this.g.fleet.remove(this.tr); this.tr = null; } this.blank(3, null); const g = this.g; for (const q of g.peds) if (q.paper && q.job && !q.ko) q.dead = 1; this.mood(); }
  pull() { const g = this.g, s = g.story.step, p = g.player; if (!s || s.kind !== 'pull' || s.k >= 3 || this.g.time < (s.gap || 0)) return; s.k++; s.gap = g.time + .8; sfx('kick'); sfx('crash', .4); this.io.jolt(.2 + s.k * .1); p.h = Math.atan2(EX + ROCK.u - p.x, ROCK.v - p.z); g.ken.pose = { k: 'heave', t: .6, d: .6 }; g.villains.dust(EX + ROCK.u, heightAt(EX + ROCK.u, ROCK.v, 5), ROCK.v, 1.4 + s.k * .5); g.story.lines.push({ who: 'ナギ', text: ['んっ…! …ぴくりとも、しない。', 'せーのっ! …あ。いま、ちょっと動いた。岩が。', 'もう一回! …ふんぬぬぬ…!'][s.k - 1] }); if (s.k >= 3) g.hydro.later.push({ t: 1.6, f: () => { s.done = 1; } }); }
  // 転生トラック: 猛スピードで来て、かならずよける
  drive(s, dt) {
    const g = this.g, p = g.player; let c = this.tr; if (!c || c.gone) { if ((s.wait -= dt) > 0) return [s.text, `${s.pass}/${s.n}`, s.to]; const dir = s.pass % 2 ? -1 : 1; c = this.tr = g.vehicle('truck', ROAD, clamp(p.z - dir * 46, -280, 280), dir > 0 ? 0 : PI, { col: '#f4f0e6' }); if (!c) return [s.text, `${s.pass}/${s.n}`, s.to]; Object.assign(c, { hung: 1, mode: 'rival', keep: 1, dir, t0: 0, side: 0, lane: clamp(p.x - ROAD, -4.2, 4.2), y: heightAt(c.x, c.z, 1) }); sfx('horn'); s.said = 0; }
    c.t0 += dt; const v = 17, dz = (p.z - c.z) * c.dir, close = clamp(1 - (dz - 5) / 9, 0, 1) * (dz > -9 ? 1 : 0), sd = p.x - ROAD > 0 ? -1 : 1, want = dz < -9 ? 0 : clamp(p.x - ROAD, -4.2, 4.2) + sd * close * close * (3 - 2 * close) * 4.2, ox = c.x; if (dz > 14) c.lane += (clamp(p.x - ROAD, -4.2, 4.2) - c.lane) * (1 - Math.exp(-2 * dt)); c.x += (ROAD + (dz > 14 ? c.lane : want) - c.x) * (1 - Math.exp(-6 * dt)); c.z += v * dt * c.dir; c.h = (c.dir > 0 ? 0 : PI) + clamp((c.x - ox) / dt / v, -.5, .5) * c.dir; c.roll = clamp((c.x - ox) / dt * -.02, -.16, .16); c.vf = v; c.vx = c.vz = 0; c.ctl = { throttle: 0, steer: 0, hand: 0 }; if (c.y !== undefined) c.y = heightAt(c.x, c.z, 1);
    if (!s.said && dz < 13) { s.said = 1; sfx('horn'); sfx('squeal'); const T = [['ムジコ', 'あぶなーい! …ふう。無事故、三十年!'], ['？？？', 'なんで よけるのよーっ!'], ['ムジコ', '人が いたら、よける! 当たり前でしょう!'], ['？？？', 'だから、そこで よけるなーっ!!']][s.pass % 4]; g.story.lines.unshift({ who: T[0], text: T[1] }); g.story.lineT = 0; for (let i = 0; i < 10; i++) this.io.puff(c.x + (R() - .5) * 2, .2, c.z, { s: 2, up: 1, r: .25, grow: 1.2, life: .8, c: '#d8d4cc' }); }
    if (dz < -38 || Math.abs(c.z) > 284) { g.fleet.remove(c); this.tr = null; s.pass++; s.wait = 1.6; if (s.pass >= s.n) return true; } return [s.text, `${s.pass}/${s.n}`, s.to]; }
  /* ---------- 毎こま ---------- */
  step(dt) { const g = this.g, p = g.player; if (g.ehon.in !== this.inn0) { this.inn0 = g.ehon.in; g.guns.dress(); if (!g.ehon.in) { g.mamono.clear(); g.ken.reset(); } } for (const q of this.L) { q.ph2 += dt; if (q.tt > 0) q.tt -= dt; else q.h += S(q.h0 - q.h) * Math.min(1, dt * 2); }
    if (g.ehon.in) { for (const q of this.L) q.y ??= heightAt(q.x, q.z, q.yy ?? 3); if (!g.story.cur && g.state === 'play') { const u = p.x - EX; if (H(u, p.z - MAOU.v) < 14 && p.y > 20) g.trophy?.set('ex', 'top'); } }
    // 街に止まっている転生トラック
    if (!this.known || g.story.cur && this.busy) return; const near = !g.ehon.in && !g.cine.on && H(p.x - TRUCK[0], p.z - TRUCK[1]) < 130 && p.y < 60, c = this.park; if (near && (!c || c.gone)) { const c = this.park = g.vehicle('truck', TRUCK[0], TRUCK[1], TRUCK[2], { col: '#f4f0e6' }); if (c) Object.assign(c, { hung: 1, mode: 'rival', keep: 1, vf: 0, vx: 0, vz: 0, ctl: { throttle: 0, steer: 0, hand: 1 } }); } else if (!near && c && !c.gone) { g.fleet.remove(c); this.park = null; } }
  // 地図の印 (街の側)
  get pins() { return this.known && !this.g.ehon.in && !this.g.story.cur ? [{ x: TRUCK[0], z: TRUCK[1], c: '#ff9ec4', r: 2.4, start: 1, l: '転' }] : this.g.ehon.in && !this.g.story.cur ? [{ x: EX + GATE[0], z: GATE[1], c: '#ff9ec4', r: 2.6, start: 1, l: '門' }] : []; }
  // 左下の地図の印
  marks(dot) { const g = this.g, d = this.d; if (!g.story.cur) { dot(EX + GATE[0], GATE[1], 4, '#ff6f9f', '門'); dot(EX + INN[0], INN[1], 4, '#d8643f', '宿'); dot(EX + SHOP[0], SHOP[1], 4, '#4f8a7a', '道'); } for (const q of g.peds) if (q.foe && !q.ko && !q.hide) dot(q.x, q.z, q.vil ? 4 : 2.4, '#e2452c'); for (const m of g.story.markers) dot(m.x, m.z, 4.5, m.c, m.l || '', m.goal); void d; }
  kings(...a) { return king(...a); }
  get card() { const s = this.g.ken.s; return Object.keys(GOODS).map(k => [GOODS[k].name, s[k] || 0, GOODS[k].d]); }
}
export { king };
