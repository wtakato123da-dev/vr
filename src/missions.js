// 物語と副業。手順 (steps) を順に実行する小さな仕組み
import { PLACES, line, PIER, N, EDGE, pushOut } from './world.js';
import { sfx } from './audio.js';
import { loop, START, roadAt } from './inaka.js';
import { SPOTS } from './outdoor.js';
import { BEAR } from './hits.js';
import { OX, STANDS, LAMPS, GATE, SHRINE } from './oldtown.js';
import { LOOKS } from './actors.js';
import { CAST, GATE as SLUICE } from './scenes.js';
import './episodes.js';
import './skytale.js';
import './dunetale.js';
import { DOOR, SHAFT } from './dune.js';
import { SLUICES } from './villains.js';
const L = line, W = PLACES, cine = id => ({ t: 'cine', id });
const say = (who, text) => ({ t: 'say', who, text });
// 峠: スタート線の少し手前に並び、一周して戻ればゴール
const SP = loop[START], wrap = d => ((d + loop.length / 2) % loop.length + loop.length) % loop.length - loop.length / 2, at = i => loop[((START + i) % loop.length + loop.length) % loop.length], side = (i, l) => { const s = at(i); return { x: s.x + Math.cos(s.h) * l, z: s.z - Math.sin(s.h) * l, h: s.h }; };
const CHAYA = side(-2, -8), GRID = side(-5, 0), spare = g => { const p = side(-7, 7.2); g.vehicle('sport', p.x, p.z, p.h, { col: '#f4c430' }); };
export const MISSIONS = [
  { name: 'はじめての出前', at: W.shokudo, pay: 400, steps: [cine('open'), cine('open2'), { t: 'do', f: g => g.how?.() },
    say('オバタ', 'ほら、ナギ。啖呵のあいだに、出前が冷めちまうよ!'), say('オバタ', '店の前の「出前号」を使いな。左側通行だよ、いいね。'),
    { t: 'ride', kind: 'scooter', text: '出前号に乗る' }, { t: 'go', x: L(3) + 36, z: L(4) - 9, r: 7, car: 1, time: 75, text: '時計塔の広場へ弁当を届ける' }, say('ナギ', '潮時計…針が下を向いたら、引き潮か。'), { t: 'go', x: L(6) + 11, z: L(1) + 36, r: 8, car: 1, time: 100, text: '北浜の公園へ二軒目を届ける' }, cine('qz01')] },
  { name: '水の底の近道', at: { x: L(4) + 11, z: L(8) - 26 }, pay: 900, steps: [
    cine('qo02'), { t: 'do', f: g => { g.setHour(17.7); g.vehicle('truck', L(4) - 5.5, L(8) - 40, Math.PI); } }, say('ミオ', '沈んだ荷を五つ拾って。潮が戻る前に!浜から運河へ降りられるよ。'),
    { t: 'pick', text: '運河の底の荷を拾う', tide: -3.3, pts: [[36, 262], [24, 170], [47, 60], [27, -60], [40, -190]] }, { t: 'go', x: 36, z: -EDGE - 48, r: 9, tide: -3, text: '北の浜へ抜ける' }, cine('qz02')] },
  { name: '借りもの競走', at: { x: L(1) + 36, z: L(5) + 11 }, pay: 1400, steps: [
    cine('qo03'), { t: 'do', f: g => { g.target = g.vehicle('sport', L(7) - 6, L(2) + 34, 0, { col: '#e2452c' }); } }, { t: 'ride', mine: 1, text: '北浜のトビウオに乗る' }, { t: 'do', f: g => g.crime(2.2, true) }, say('ナギ', '…警報つきだなんて聞いてない!'),
    { t: 'evade', text: '警備隊をまく', mine: 1 }, { t: 'go', x: W.garage.x, z: W.garage.z, r: 5, car: 1, mine: 1, text: '整備工場へ持ち込む' }, cine('qz03')] },
  { name: '波止場グランプリ', at: { x: L(5) + 11, z: L(8) - 24 }, pay: 2000, steps: [
    cine('qo04'), { t: 'do', f: g => { g.vehicle('sport', L(5) + 3, L(8) - 34, 0, { col: '#f4c430' }); } }, { t: 'ride', text: '好きな車に乗る' }, { t: 'go', x: L(5), z: L(8) - 18, r: 8, car: 1, text: 'スタート地点へ' },
    { t: 'race', text: '一位でゴールする', pts: [[L(8), L(8)], [L(8), L(4)], [L(6), L(4)], [L(6), L(1)], [L(2), L(1)], [L(2), L(5)], [L(0), L(5)], [L(0), L(8)], [L(3), L(8)], [L(5), L(8)]] }, cine('qz04')] },
  { name: '大潮の夜', at: { x: L(3) + 11, z: L(2) + 36 }, pay: 6000, steps: [
    cine('qo05'), { t: 'do', f: g => g.setHour(22.6) }, { t: 'go', x: W.hq.x, z: W.hq.z, r: 5, text: '警備本部へ向かう' }, { t: 'hold', x: W.hq.x, z: W.hq.z, r: 9, sec: 6, text: 'データを吸い出す — 離れるな' }, { t: 'do', f: g => { g.crime(4.3, true); g.vehicle('jet', 30, L(4) + 30, 0); g.vehicle('jet', 42, L(5) + 30, 0); } }, cine('qm05'),
    { t: 'ride', kind: 'jet', wet: 1, text: '運河のアメンボに乗る' }, { t: 'go', wet: 1, x: PIER.x + 27, z: PIER.z, r: 14, car: 1, text: '灯台の沖へ逃げきる' }, { t: 'do', f: g => g.clearHeat() }, cine('qz05'), cine('s5')] },
  { name: '隣町ゆき、各駅停車', at: W.shokudo, pay: 3000, steps: [
    cine('qo06'), { t: 'go', x: -106.7, z: -352, r: 15, text: '北の岬の潮時駅へ' }, { t: 'go', x: -106.7, z: -705, r: 13, stop: 1, text: '電車で凪野駅へ (車でもよい)' }, say('ナギ', '空が広い…。田んぼの匂いだ。'), { t: 'go', x: -161.5, z: -724, r: 5, text: '直売所に干物を届ける' },
    cine('qm06'), { t: 'do', f: spare }, { t: 'ride', text: '好きな車に乗る' }, { t: 'go', x: GRID.x, z: GRID.z, r: 9, car: 1, text: '峠のスタート地点へ' }, { t: 'touge', text: 'ソウタより先にゴールする', rivals: [['sport', '#e98fb0', 23, 8]] }, cine('qz06')] },
  { name: '夜の峠、黒い車', at: CHAYA, pay: 5000, steps: [
    cine('qo07'), { t: 'do', f: g => { g.setHour(20.5); spare(g); } }, { t: 'ride', text: '車に乗る' }, { t: 'do', f: g => { const p = side(14, 1.9); g.gangCar = g.vehicle('sedan', p.x, p.z, p.h, { col: '#15171c' }); Object.assign(g.gangCar, { mode: 'rival', road: loop, ri: (START + 14) % loop.length, dir: 1, sp: 21, gr: 8, flee: 1, hp: 100 }); } }, say('ナギ', 'あの黒い車だね。逃がさない!'),
    { t: 'chase', text: '黒い車にぶつけて止める' }, { t: 'do', f: g => { const c = g.gangCar; c.mode = 'loose'; c.road = null; c.t = 0; c.hp = Math.max(20, c.hp); c.ctl = { throttle: 0, steer: 0, hand: 1 }; c.vx *= .2; c.vz *= .2; for (const [a, b] of [[2, 0], [-2, 0], [1.6, 2.4]]) g.fight.add('goon', c.x + a, c.z + b, 0, { mode: 'brawl' }); } }, say('組員', '運び屋ふぜいが、いい気になるな!'), { t: 'beat', text: '組員を倒す' }, { t: 'pick', text: '密輸品を取り返す', here: 1, pts: [[0, 0]] }, cine('qz07'), cine('s7')] },
  { name: '海と川と、空の贈りもの', at: W.shokudo, pay: 8000, steps: [
    cine('qo08'), say('ナギ', 'まずは凪野の川魚だ。塩焼きにしたら最高だよ。'), { t: 'sport', kind: 'fish', spot: 2, n: 2, text: '凪川の淵で魚を2匹釣る' }, say('ソウタ', '峠の上から飛べば、里をひとっ飛びだよ。空からの景色も土産話にしなよ。'), { t: 'sport', kind: 'fly', rings: 4, land: 40, text: '輪を4つくぐり、駅前の的の近くに降りる' },
    say('ミオ', '最後は真珠。灯台の桟橋から潜れるわ。酸素に気をつけて。'), { t: 'sport', kind: 'dive', item: 'pearl', n: 3, text: '灯台の海で真珠を3つ拾う' }, { t: 'go', x: W.shokudo.x, z: W.shokudo.z, r: 6, text: '潮見食堂へ帰る' }, cine('qz08')] },
  /* 第三部 沈んだ町 */
  { name: '六十年前の消印', at: W.shokudo, pay: 6000, steps: [
    cine('qo09'), { t: 'do', f: g => { if (g.hour < 6 || g.hour > 15.5) g.setHour(10); } }, { t: 'go', x: -161.5, z: -724, r: 5, text: '凪野の直売所で、トメさんに会う' },
    cine('qm09'), cine('qn09'), { t: 'do', f: g => { g.vehicle('sedan', -150, -712, 1.2, { col: '#15171c' }); for (const [a, b] of [[8, 4], [9, 7], [5, 8]]) g.fight.add('goon', -161.5 + a, -724 + b, -2, { mode: 'brawl' }); } }, say('組員', 'その潮見図、クロシオさんが探してたやつだ。よこしな!'), { t: 'beat', text: '組員から潮見図を守る' }, { t: 'pick', text: '落とした潮見図を拾う', here: 1, pts: [[0, 0]] },
    cine('qz09')] },
  { name: '海の鍵', at: { x: PIER.x, z: 342 }, pay: 6500, steps: [
    cine('qo10'), { t: 'sport', kind: 'dive', item: 'key', n: 1, text: '灯台の海で「海の鍵」を拾う' }, { t: 'do', f: g => { const p = g.player; g.setHour(18.2); for (const [a, b] of [[4, -7], [7, -9], [1, -10], [5, -12]]) g.fight.add('goon', p.x + a, p.z + b, 0, { mode: 'brawl' }); } }, cine('qm10'), { t: 'beat', text: '桟橋の組員を倒す' },
    cine('qz10')] },
  { name: '空の鍵', at: { x: 612, z: -46 }, pay: 7000, steps: [
    cine('qo11'), { t: 'air', kind: 'balloon', text: '観測気球を追う' }, cine('qz11')] },
  { name: '雪の鍵', at: { x: -1516, z: 14 }, pay: 8000, steps: [
    cine('qo12'), { t: 'snow', kind: 'duel', text: 'クロシオと勝負する' }, cine('qz12'), cine('s12')] },
  /* 終章。end が付いた手順は、選んだ結末のときだけ進む */
  { name: '百年潮', sub: '終章', last: 1, at: { x: PIER.x, z: 352 }, pay: 20000, lost: g => g.state === 'play' && g.old.in && g.old.exit(), steps: [
    cine('qo13'), { t: 'do', f: g => g.setHour(23.2) }, { t: 'go', x: PIER.x, z: 377, r: 3.4, foot: 1, text: '桟橋の先へ歩く' }, { t: 'do', f: g => g.old.enter() }, say('ナギ', '海が…ない。道だ。海の底に、道がある。'), { t: 'go', x: OX, z: 66, r: 8, text: '海の道を下り、旧潮時の町へ' },
    say('ナギ', '屋根も、石段も、そのまま残ってる。'), say('ミオ', '鍵の台座は三つ。港の岸と、鐘つき堂の前と、丘の井戸のそばよ。'), { t: 'pick', keys: 1, text: '台座に鍵を納める', pts: STANDS.map(s => [OX + s[0], s[1]]) }, say('ナギ', '…鐘が鳴ってる。社のほうだ。'), { t: 'go', x: OX, z: -62, r: 7, text: '石段を上り、社へ' },
    cine('k13'), { t: 'do', f: g => { for (const [k, a, b] of [['boss', 0, 0], ['goon', -5, 2], ['goon', 5, 2]]) g.fight.add(k, OX + a, SHRINE[1] + b, 0, {}); } }, say('クロシオ', '来たな、運び屋。…いや、潮守か。'), say('クロシオ', 'この輪を止めれば、海は二度とここへ戻らない。行き場をなくした水は、今の街へ行くがな。'), say('ナギ', '街には、みんながいる。力ずくなら、わたしも引かない!'), { t: 'beat', text: 'クロシオを止める' }, say('クロシオ', '…くそ。じいさんに、見せてやりたかっただけなんだ。'),
    cine('qm13'), { t: 'ask', who: '古い手紙', job: '荷物の底にあった', look: { hair: '#4a4a50', bun: '#4a4a50', top: '#f8f4ea', bag: null }, text: '「この町に海を招いたのは、わたしです。あの夜の大潮から街を守るには、ここで水を受けとめるしかなかった。百年潮の夜、輪はもう一度だけ回せます。町を起こすか、眠らせるか。あなたが決めてください。── 潮守ナミより、孫のナギへ」', opts: [['…おばあちゃん', 0]] },
    { t: 'ask', fate: 1, who: 'クロシオ', job: '旧潮時の船大工の孫', look: { hair: '#b9b4aa', bun: '#b9b4aa', top: '#8e1f2c', bag: null }, text: '決めろ、潮守。…どっちでも、恨みっこなしだ。', opts: [['町を取り戻す ── 海を止め、灯をともす', 'a'], ['今の街を守る ── 海を迎え、町を眠らせる', 'b']] },
    { ...say('ナギ', 'どっちも、あきらめない。海は止める。街へ行く水は、みんなで開けた水門が逃がしてくれる!'), end: 'a' }, { ...say('ミオ', '水門は任せて! タツもルカもソウタも、もう走ってる!'), end: 'a' }, { ...say('クロシオ', '…俺も行く。船大工の孫だ、水には詳しい。'), end: 'a' }, { t: 'pick', end: 'a', lamps: 1, flood: [1.1, 80], time: 80, text: '海が来る前に、潮守の灯をともす', pts: LAMPS.map(s => [OX + s[0], s[1]]) },
    { ...say('ミオ', '水が、引いていく…。街は、ひざまで濡れただけ。全員、無事よ!'), end: 'a' }, { t: 'hold', end: 'a', x: OX, z: 30, r: 13, sec: 2, text: '町の広場へ' }, { t: 'do', end: 'a', f: g => { g.old.dawn = 1; g.setHour(5.7); sfx('win'); } }, { ...cine('qz13a'), end: 'a' },
    { ...say('ナギ', '海を、迎えよう。この町が守ってくれた街で、わたしは大きくなったんだ。'), end: 'b' }, { ...say('クロシオ', '…そうか。なら走れ、ナギ! 海は待ってくれんぞ!'), end: 'b' }, { t: 'go', end: 'b', x: OX + GATE[0], z: GATE[1] - 3, r: 6, flood: [9.4, 62], time: 62, text: '海が戻る前に、道を駆け上がる' }, { t: 'do', end: 'b', f: g => g.old.exit(() => g.setHour(5.4)) },
    { t: 'do', end: 'b', f: () => sfx('gong') }, { t: 'go', end: 'b', x: PIER.x, z: 340, r: 5, text: '朝の街へ帰る' }, { ...cine('qz13b'), end: 'b' }] },
  /* 第四部 黒い潮。cp の付いた手順からは、失敗してもやり直せる */
  { name: '帰ってきた男', at: W.shokudo, pay: 9000, steps: [
    say('オバタ', 'ナギ、のれんをしまっとくれ。…なんだろうね。今夜は、波の音がいやに近い。'), cine('a14'), { t: 'do', cp: 1, f: g => { put(g, -139, 108, 0); g.villains.add('genbu', -139, 115, Math.PI); } }, { t: 'beat', text: '若頭ゲンブを止める' }, cine('b14'), cine('qz14')] },
  { name: '金庫番の帳簿', at: { x: 84, z: -216 }, pay: 9500, steps: [
    say('クロシオ', 'ミギワは毎週、銀行の裏口に来る。帳簿は肌身はなさず、だ。'), cine('a15'), { t: 'do', f: g => { const c = g.gangCar = g.vehicle('sport', 118, L(1) - 3, Math.PI / 2, { col: '#f6f5f0' }); Object.assign(c, { mode: 'rival', keep: 1, flee: 1, sp: .62, k: 0, goal: null, crew: 0, hp: 100 }); if (!g.player.car) { put(g, 96, -217, Math.PI / 2); g.vehicle('sport', 101, L(1) + 3, Math.PI / 2, { col: '#17a2a8' }); g.ui.toast('そばの車で追いかけろ!'); } } }, say('ナギ', '白い車だね。借りた本は、逃がさない主義なんだ!'), { t: 'chase', text: 'ミギワの車を止める', time: 190 },
    { t: 'do', f: g => { const c = g.gangCar; c.mode = 'loose'; c.flee = 0; c.t = 0; c.hp = Math.max(20, c.hp); c.ctl = { throttle: 0, steer: 0, hand: 1 }; c.vx *= .2; c.vz *= .2; const s = g.heightAt(c.x + Math.cos(c.h) * 2, c.z - Math.sin(c.h) * 2, c.y) < c.y - 1 ? -1 : 1, X = a => c.x + Math.cos(c.h) * a * s, Z = a => c.z - Math.sin(c.h) * a * s; g.villains.gunner('migiwa', X(2), Z(2), { name: 'ミギワ', title: '黒潮組 金庫番', hpMax: 190, burst: 4, dmg: 4, slow: 1.1, y: c.y }); for (const a of [3.4, 4.6]) g.fight.add('goon', X(a), Z(a), 0, { mode: 'brawl', y: c.y }); } }, say('ミギワ', '護衛費は、前払いしてあります。…どうぞ、お仕事を。'), { t: 'beat', text: 'ミギワと護衛を倒す' }, cine('b15'), cine('qz15')] },
  { name: '海ほたるの夜', at: W.shokudo, pay: 10000, wear: ['umimen', '海ほたるの面'], steps: [
    say('オバタ', 'そんな怖い顔してないで、手伝っとくれ。アオイちゃんが来てるんだよ。'), cine('a16'), { t: 'do', f: g => g.setHour(0.9) }, { t: 'go', x: PIER.x, z: 340, r: 6, text: 'ひとりで灯台の桟橋へ行く' }, cine('b16'), { t: 'do', cp: 1, f: g => { g.setHour(1.2); put(g, PIER.x, 356, 0); g.villains.add('umi', PIER.x, 368, Math.PI); } }, { t: 'beat', text: '殺し屋ウミホタルを止める' }, cine('c16'),
    { t: 'ask', fate: 1, who: 'アオイ', job: 'いつもの席の、海ほたる', look: { ...CAST.aoi.look, mantle: '#1b2136', trim: '#2bd4f0', bun: null, bag: null }, text: '「…わたしは、負けた。どうしてくれても、いい。」 仮面を持つ手が、ふるえている。', opts: [['「うどん、冷めるよ。帰ろう」', 'free'], ['「罪は、つぐなわなきゃ」と、警備隊へつきそう', 'jail']] }, { t: 'do', f: g => { g.save.aoi = g.story.fate; } },
    { ...say('アオイ', '……大盛り、まだ、まにあう?'), end: 'free' }, { ...say('ナギ', 'まにあうよ。うちの店は、朝までやってることにする。'), end: 'free' }, { ...say('アオイ', '…うん。ちゃんと、数えてくる。わたしが、したこと。'), end: 'jail' }, { ...say('ナギ', '待ってる。席は、あけとくから。'), end: 'jail' }, say('アオイ', '…ひとつだけ。火薬は、もう島に着いてる。「赤い錆」が動く。'), cine('qz16')] },
  { name: '赤い錆', at: { x: 760, z: -548 }, pay: 11000, steps: [
    cine('a17'), { t: 'tank', kind: 'rust', text: '赤錆団の本隊を止める' }, cine('b17'), cine('qz17'), say('イワオ教官', '島の空港へ急げ! ハルカが、もう気づいとるはずだ!')] },
  { name: '空の火', at: { x: 918, z: 170 }, pay: 11000, steps: [
    cine('a18'), { t: 'air', kind: 'cargo', text: '黒い輸送機を止める' }, cine('b18')] },
  { name: '水門炎上', at: { x: 74, z: -278 }, pay: 13000, wear: ['visor', '赤い遮光眼鏡'], steps: [
    cine('qo19'), { t: 'do', f: g => { g.setHour(20.6); g.clearHeat(); for (const [x, z] of SLUICES) for (const [a, b] of [[4, 5], [7, -3]]) g.fight.add('goon', x + a, z + (z > 200 ? -Math.abs(b) - 3 : Math.abs(b) + 3), 0, { look: { ...CAST.r1.look } }); if (!g.player.car) g.vehicle('sport', 80, L(0) + 3, -Math.PI / 2, { col: '#17a2a8' }); } }, { t: 'bomb', time: 230, text: '水門の爆弾を止める', pts: SLUICES.map(s => [s[0] + 2.4, s[1]]) },
    say('ミオ', '三つとも止まった! …待って。北の水門に、まだ誰かいる。'), { t: 'go', x: SLUICE[0], z: SLUICE[1], r: 12, text: '北の水門へもどる' }, cine('a19'), { t: 'do', cp: 1, f: g => { g.setHour(21.4); put(g, SLUICE[0], SLUICE[1] + 5, Math.PI); g.villains.add('akagane', SLUICE[0], SLUICE[1] - 3, 0); } }, { t: 'beat', text: '総帥アカガネを止める' }, cine('b19'), cine('qz19')] },
  { name: '黒い潮', at: { x: 292, z: 152 }, pay: 30000, fin4: 1, wear: ['haori', '黒潮の羽織'], steps: [
    say('ミオ', '夜明け前に、海はもう一度だけ高くなる。それが、ほんとうの最後の波よ。'), cine('a20'), { t: 'do', f: g => g.setHour(23) }, { t: 'gun', kind: 'deck', lend: 'smg', text: '黒潮丸に乗りこむ' }, cine('b20'), { t: 'do', cp: 1, f: g => { g.setHour(23.6); put(g, 330, 182, 0, 5); g.villains.add('mizuchi', 330, 190, Math.PI, { y: 5 }); } }, { t: 'beat', text: '組長ミズチと戦う' }, cine('c20'), { t: 'do', cp: 1, f: g => { g.setHour(23.8); put(g, 330, 182, 0, 5); g.villains.add('mizuchi2', 330, 190, Math.PI, { y: 5 }); } }, { t: 'beat', text: 'ミズチを、海から連れもどす' }, cine('d20'), { t: 'do', f: g => { put(g, W.shokudo.x - 4, W.shokudo.z + 2, 1.2); g.setHour(7.2); } }, cine('end')] },
];
// 主人公を決まった場所へ立たせ、息を整える
// 砂漠では、いつでも足になる車をそばに置く
function wheels(g) { const p = g.player; if (p.car && !p.car.type.tank || g.cars.some(c => c.hp > 40 && c.mode === 'parked' && !c.type.tank && !c.type.boat && Math.hypot(c.x - p.x, c.z - p.z) < 30)) return; for (const a of [1, -1, 0, 2.4, -2.4, 3.1]) { const h = p.h + a, q = { x: p.x + Math.sin(h) * 6, z: p.z + Math.cos(h) * 6 }; if (pushOut({ ...q }, 2.4, p.y, {})) continue; g.vehicle('buggy', q.x, q.z, p.h, { col: '#1f9aa3' }); return; } g.vehicle('buggy', p.x + 5, p.z, p.h, { col: '#1f9aa3' }); }
function put(g, x, z, h, y = 1) { g.leave(true); if (g.air) { const c = g.air; g.wings.off(); g.wings.drop(c); } const p = g.player; Object.assign(p, { x, z, y: g.heightAt(x, z, y), h, v: 0, vx: 0, vy: 0, vz: 0, act: null, climb: null, swim: false, down: 0, downT: 0, pose: '', hp: Math.max(p.hp, 100) }); g.camYaw = h; g.camPitch = .2; g.peds = g.peds.filter(q => q.foe || Math.hypot(q.x - x, q.z - z) > 24); }
const LAST = MISSIONS.find(m => m.last), AGAIN = { ...LAST, again: 1, name: '百年潮 ・ もう一度', pay: 8000 }, ENDS = { a: ['灯のともる町', '旧潮時へは、桟橋の先からいつでも歩いて行ける。', 'shiomori', '潮守の羽織'], b: ['海に眠る町', '干潮のあいだだけ、桟橋の先に海の道が現れる。', 'nemuri', '海鳴りの長衣'] };
// いつでも受けられる大きな仕事。何度でも遊べる (二回目からは報酬が六割)
const DEAL = [262, 160], gang = g => { const F = g.fight, [x, z] = DEAL; g.gangCar = g.vehicle('sedan', x + 7, z - 3, Math.PI / 2, { col: '#15171c' }); g.vehicle('truck', x - 8, z + 2, Math.PI / 2, { col: '#5d7d52' }); g.boss = F.add('boss', x + 1.6, z, -Math.PI / 2); F.add('buyer', x - 1.6, z, Math.PI / 2); F.add('buyer', x - 3, z + 1.6, Math.PI / 2); for (const [a, b, h] of [[3.2, 2, -1.6], [3, -2.2, -1.6], [6, 5, 0], [-6, -4, 3.1]]) F.add('goon', x + a, z + b, h); };
export const SIDES = [
  { id: 'touge', name: '凪野峠 一本勝負', at: side(3, -8), pay: 1800, l: '峠', steps: [
    say('ソウタ', '一周1.7キロ、登って下って。三人とも、手加減なしだよ。'), { t: 'do', f: spare }, { t: 'ride', text: '好きな車に乗る' }, { t: 'go', x: GRID.x, z: GRID.z, r: 9, car: 1, text: '峠のスタート地点へ' }, { t: 'touge', text: '一位でゴールする', rivals: [['sport', '#e98fb0', 26, 9.5], ['sedan', '#2d5f7d', 23, 8.5], ['compact', '#e8b23a', 21, 8]] }, say('ソウタ', 'まいった。車をいじってきたら、もっと速くなるよ。')] },
  { id: 'mafia', name: '黒潮の取引', at: { x: L(7) - 11, z: L(6) - 26 }, pay: 3500, l: '闇', steps: [
    say('ミオ', '今夜、埠頭の倉庫裏で「黒潮組」が密輸の取引をするの。'), say('ミオ', '水門の鍵の複製よ。渡ったら運河が乗っ取られる。止めて!'), { t: 'do', f: g => { g.setHour(21.5); gang(g); } },
    { t: 'go', x: DEAL[0] - 1, z: DEAL[1] + 1, r: 21, text: '倉庫裏の取引現場へ' }, say('ナギ', 'いた…。ひい、ふう…七人か。'), { t: 'hold', x: DEAL[0], z: DEAL[1], r: 22, sec: 4, sneak: 9, text: '物陰から話を聞く — 近づきすぎるな' }, say('クロシオ', 'ブツは本物だ。…おい、誰かいるぞ!'), { t: 'do', f: g => g.fight.rouse() },
    { t: 'beat', text: '取引をぶち壊せ', spare: 'boss' }, { t: 'do', f: g => g.bossFlee() }, say('クロシオ', 'ちっ、鍵は渡さねえ! 車を出せ!'), { t: 'chase', text: 'クロシオの車を止める', time: 150 }, { t: 'do', f: g => g.bossOut() }, say('クロシオ', '若造が…! まとめて海に沈めてやる!'), { t: 'beat', text: 'クロシオを倒す' },
    { t: 'pick', text: '水門の鍵を拾う', here: 1, pts: [[0, 0]] }, { t: 'do', f: g => g.clearHeat() }, say('ミオ', '鍵は私が海に沈めておく。ありがとう、ナギ。…手、痛くない?')] },
];
SIDES.push(
  { id: 'under', name: '黒い招待状', at: { x: 224, z: 214 }, pay: 1200, l: '闘', steps: [
    say('タツ', 'なあ、ナギ。第三埠頭の倉庫の地下に、金網の闘技場があるって知ってるか?'), say('タツ', '「底潮」。入るには、門番に力を見せなきゃならねえ。'), { t: 'go', x: 252, z: 222, r: 5, foot: 1, text: '倉庫の赤い扉へ行く' }, say('門番', '招待状? …そんな紙より、拳を見せな。'), { t: 'do', f: g => { for (const i of [-1, 1]) g.fight.add('goon', 252 + i * 3, 216, 0); } }, { t: 'beat', text: '門番の腕試し' }, say('門番', '合格だ。受付で名前を言いな。大会は、浅瀬の部からだ。'), say('タツ', '言い忘れてたが、おれも出てるからな。手加減なしだぜ!')] },
  { id: 'cup', name: '潮騒杯 三人抜き', at: { x: -311, z: 90 }, pay: 3000, l: '拳', steps: [
    say('ゴンゾウ', '潮騒ジム主催、浜の三人抜きだ。逃げ回ったら失格だぞ。'), say('ゴンゾウ', '一人目、はやぶさの拳!'), { t: 'do', f: g => g.fight.add('boxer', -311, 80, 0) }, { t: 'beat', text: '拳闘家を倒す' }, say('ゴンゾウ', '二人目、投げの鬼!'), { t: 'do', f: g => { g.player.hp = Math.min(100, g.player.hp + 40); g.fight.add('wrestler', g.player.x, g.player.z - 9, 0); } }, { t: 'beat', text: 'レスラーを倒す' },
    say('ゴンゾウ', '最後は、この俺だ。来い!'), { t: 'do', f: g => { g.player.hp = Math.min(100, g.player.hp + 40); g.fight.add('champ', g.player.x, g.player.z - 9, 0); } }, { t: 'beat', text: '王者ゴンゾウを倒す' }, say('ゴンゾウ', '見事だ…。その拳、鍛えればまだまだ伸びるぞ。')] },
  { id: 'nushi', name: '凪川のヌシ釣り', at: { x: 34, z: SPOTS[2].z - 6 }, pay: 2500, l: '魚', steps: [
    say('川番の爺', '淵には百センチを超えるヌシがおる。わしは三十年、負けっぱなしじゃ。'), say('川番の爺', '暴れたら糸をゆるめ、おとなしくなったら巻く。これだけじゃ。'), { t: 'sport', kind: 'fish', spot: 2, n: 1, boss: 1, time: 240, text: '淵のヌシを釣り上げる' }, say('川番の爺', 'た、たまげた…! 写真を撮ったら、川へ帰してやっておくれ。')] },
  { id: 'letter', name: '沈んだ三通の手紙', at: { x: SPOTS[4].x + 14, z: 326 }, pay: 2800, l: '海', steps: [
    say('ミオ', '昔の船乗りが、家族への手紙を瓶に詰めて沈んだの。三本、まだ海の底にあるはず。'), { t: 'sport', kind: 'dive', item: 'bottle', n: 3, text: '海の底で手紙の瓶を3本見つけて戻る' }, say('ミオ', 'ありがとう。…「必ず帰る」って。六十年かかったけど、ちゃんと届けるね。')] },
  { id: 'sky', name: '空の道しるべ', at: { x: SPOTS[5].x + 26, z: SPOTS[5].z - 8 }, pay: 2600, l: '風', steps: [
    say('ソウタ', '空の輪をくぐって、駅前の的にぴたりと降りる。風読みの試験だよ。'), { t: 'sport', kind: 'fly', rings: 7, land: 12, text: '輪を7つ以上くぐり、的に着地する' }, say('ソウタ', '一発で合格者が出るなんて。もう潮も風も、きみの味方だ。')] });
SIDES.push(
  { id: 'gun1', name: 'はじめての引き金', at: { x: 301, z: -102 }, pay: 300, l: '銃', gift: 'pistol', steps: [
    say('シオン', '沖見射撃場へようこそ。撃つ相手は波の上の的だけ。まずは構えてみて。'), { t: 'gun', kind: 'range', mode: 'float', need: 40, text: '45秒で40点とる' }, say('シオン', '筋がいい。その「カモメ」はあげる。人に向けるときは、守るためだけにね。')] },
  { id: 'wharf', name: '埠頭の銃撃戦', at: { x: L(7) - 11, z: L(6) + 46 }, pay: 5000, l: '銃', gift: 'squall', steps: [
    say('ミオ', '黒潮組が銃を集めてる。今夜、コンテナの山で荷を開けるわ。'), say('ナギ', '街に出回る前に、ぜんぶ止める。'), { t: 'do', f: g => g.setHour(17.2) }, { t: 'go', x: 226, z: 207, r: 6, foot: 1, text: 'コンテナ置き場へ歩いて入る' }, say('組員', '誰だ! …運び屋だ、撃て!'), { t: 'gun', kind: 'wharf', lend: 'pistol', text: '組員を倒す' }, say('ミオ', '銃はぜんぶ海の底へ。ひとつだけ…これは、あなたが持ってて。')] },
  { id: 'crane', name: 'クレーンの見張り番', at: { x: 299, z: 178 }, pay: 4200, l: '狙', gift: 'vest', steps: [
    say('ミオ', '証拠の帳簿を、クレーンの下の船まで運ぶわ。通りを歩いて行くしかないの。'), say('ナギ', '上から見てる。ミオは前だけ見て歩いて。'), { t: 'do', f: g => g.setHour(14.5) }, { t: 'gun', kind: 'crane', lend: 'rifle', fit: ['rifle'], text: 'ミオを守る' }, say('ミオ', '一度も振り返らなかったわ。…信じてたから。')] },
  { id: 'wheel', name: '観覧車の密会', at: { x: 93, z: 254 }, pay: 4800, l: '狙', gift: 'moon', steps: [
    say('シオン', '武器の密売人が、観覧車で取引をする。空の上なら誰にも聞かれないと思ってる。'), say('シオン', '目印は、赤い上着に白い帽子。似た客もいるから気をつけて。係の人には、ゆっくり回すよう頼んである。'), { t: 'gun', kind: 'wheel', lend: 'moon', fit: ['rifle'], text: '密売人を狙撃する' }, say('シオン', '誰も気づいてない。…この銃、あなたに似合うわ。')] },
  { id: 'coaster', name: '絶叫の三秒', at: { x: 124, z: 255 }, pay: 4800, l: '銃', gift: 'fire', steps: [
    say('シオン', '黒潮組の殺し屋は、大潮コースターが大好きでね。目印は金色の帽子。'), say('シオン', '銃声を隠せるのは、みんなが絶叫している間だけ。落ちるときに撃って。'), { t: 'gun', kind: 'coaster', lend: 'pistol', fit: ['pistol'], text: '金色の帽子の男を撃つ' }, say('ナギ', '…もう一回乗りたいって言ったら、変かな。')] },
  { id: 'limo', name: '峠の黒塗り', at: side(12, -8.5), pay: 5200, l: '銃', gift: 'shades', steps: [
    say('タツ', '黒潮組の金庫番が峠を越える。俺が並んで走るから、助手席の窓から撃て。'), say('タツ', '後ろの席は防弾ガラスだ。葉巻の煙を逃がすとき、天井が開く。そこを狙え。'), { t: 'gun', kind: 'limo', lend: 'pistol', fit: ['pistol', 'smg'], text: '後ろの席の標的を撃つ' }, say('タツ', '見事だ。まぶしかったろ、これをやるよ。')] },
  { id: 'boar', name: '畑荒らしのイノシシ', at: { x: -186, z: -712 }, pay: 2600, l: '獣', gift: 'roar', steps: [
    say('川番の爺', 'イノシシの群れが、里の田畑を食い荒らしとる。このままじゃ冬が越せん。'), say('川番の爺', '頭が急所じゃ。鼻を鳴らしたら突っ込んでくる。横へ逃げい。'), { t: 'gun', kind: 'boar', lend: 'shot', text: 'イノシシを退治する' }, say('川番の爺', '助かった。今夜はぼたん鍋じゃ。わしの猟銃、持っていけ。')] },
  { id: 'bear', name: '山の主', at: { x: BEAR[0].x - Math.sin(BEAR[0].h) * 48 + Math.cos(BEAR[0].h) * 7, z: BEAR[0].z - Math.cos(BEAR[0].h) * 48 - Math.sin(BEAR[0].h) * 7 }, pay: 5500, l: '獣', gift: 'bear', steps: [
    say('ソウタ', '峠のてっぺんに、二メートル半の大グマが出たんだ。もう三台やられてる。'), say('ソウタ', '立ち上がって吠えたら、次は突進。止まった隙に頭を狙って。'), { t: 'gun', kind: 'bear', lend: 'shot', text: '大グマを倒す' }, say('ソウタ', 'すごい…。山の神さまに、ちゃんと手を合わせていこう。')] });
SIDES.push(
  { id: 'air1', name: 'はじめての空', at: { x: 612, z: 20 }, pay: 800, l: '翼', steps: [
    say('ハルカ', '鳶ノ島空港へようこそ。教官のハルカです。飛ぶのは、はじめて?'), say('ハルカ', '出力を上げて、速度がのったら手前に引く。戻すときは、そっとね。'), { t: 'air', kind: 'school', text: '輪をくぐって戻る' }, say('ハルカ', '上出来! 空港の機体は、いつでも好きに飛ばしていいわ。')] },
  { id: 'air2', name: '屋上ヘリポート', at: { x: 618, z: 48 }, pay: 1400, l: '救', gift: 'pilot', steps: [
    say('ハルカ', '凪野の里で急患です。山道を車で運んでいたら、間に合わない。'), say('ナギ', 'ヘリなら、数分だ。'), { t: 'air', kind: 'medic', text: '急患を運ぶ' }, say('ハルカ', '助かったって、病院から電話が。…この飛行帽、父のなの。使って。')] },
  { id: 'air3', name: '峠の山火事', at: { x: 612, z: 84 }, pay: 1700, l: '火', gift: 'badge', steps: [
    say('消防隊長', '峠で山火事だ! 消防車じゃ登れん。ヘリにバケツを付けた。'), say('消防隊長', '海で水をくんで、火の真上で落としてくれ。一度に三杯ぶんだ。'), { t: 'air', kind: 'fire', text: '山火事を消す' }, say('消防隊長', '里が助かった。あんたは名誉消防団員だ!')] },
  { id: 'air4', name: '空の一等賞', at: { x: 640, z: 150 }, pay: 2200, l: '輪', gift: 'smoke', steps: [
    say('ソラ', '海峡ひとまわり、空の草レース。ビルより低く飛ぶのがコツだよ。'), say('ソラ', '負けたら、明日の昼めしおごりね。'), { t: 'air', kind: 'cup', text: '空のレース' }, say('ソラ', 'うそ、抜かれた!? …虹の煙、きみのほうが似合うかも。')] },
  { id: 'air5', name: '標的機を撃て', at: { x: 918, z: 150 }, pay: 1800, l: '的', gift: 'pass', steps: [
    say('隊長', '民間人が基地に何の用だ。…ハルカの推薦? あの娘が褒めるとは珍しい。'), say('隊長', '戦闘機ハヤブサを貸す。標的機を六つ、ぜんぶ落としてみせろ。'), { t: 'air', kind: 'drone', text: '標的機を撃ち落とす' }, say('隊長', '…言うだけのことはある。通行証だ。基地の機体も使っていい。')] },
  { id: 'air6', name: '夕空の防衛線', at: { x: 918, z: 182 }, pay: 4000, l: '空', gift: 'ace', steps: [
    say('隊長', '黒潮組が、空から街に荷を落とす気だ。護衛に、元空軍の「黒凪」がいる。'), say('隊長', 'うちの隊は遠征中でな。飛べるのは、きみだけだ。'), { t: 'air', kind: 'raid', text: '街の空を守る' }, say('隊長', '黒凪を落としたか! 今日からきみが、この島のエースだ。')] },
  { id: 'air7', name: '沖の密輸船団', at: { x: 918, z: 194 }, pay: 3000, l: '船', gift: 'suit', steps: [
    say('ミオ', '沖に黒潮組の船が四隻。荷を積み替える前に、止められない?'), say('隊長', 'スズメバチを出そう。止まると狙われる。横に動きながら撃て。'), { t: 'air', kind: 'fleet', text: '船団を沈める' }, say('ミオ', '乗っていた連中は、救命いかだの上でおとなしくしてるわ。')] },
  { id: 'air8', name: '片肺の旅客機', at: { x: 612, z: -20 }, pay: 3500, l: '客', gift: 'watch', steps: [
    say('管制官', '緊急事態! 旅客機の片方のエンジンが止まり、機長も倒れた。'), say('管制官', '乗っていたのは…ナギさん、あなたですか! 操縦席へ。こちらで誘導します。'), { t: 'air', kind: 'glide', text: '旅客機を降ろす' }, say('機長', '百八十人ぶんの命の恩人だ。…この時計を、受け取ってほしい。')] });
SIDES.push( // 翼の章: 新しい機体を一つずつ使う、ひと続きの物語 (skytale.js)
  { id: 'sky1', once: 1, sub: '父の航路', name: '翼の章 一　赤い翼', at: { x: 627, z: 8 }, after: 'air1', pay: 1200, l: '赤', steps: [
    cine('wa'), { t: 'air', kind: 'stunt', text: '空港の上で曲技を見せる' }, say('ハルカ', '…いい音。十八年ぶりに、この子が笑ったわ。'), say('ハルカ', '航路帳の一枚目。「まず、空と仲よくなること」。…合格ね。')] },
  { id: 'sky2', once: 1, sub: '父の航路', name: '翼の章 二　風だけの飛行機', at: { x: 627, z: 8 }, after: 'sky1', pay: 1400, l: '風', steps: [
    say('ハルカ', '二枚目。「エンジンを切れ。風の声が聞こえる」。…グライダーの「ヒバリ」よ。'), say('ハルカ', '黄色く光って見えるのが、のぼっていく風。あの中で、輪をかくの。'), { t: 'air', kind: 'soar', text: '風だけで雲の底まで上がる' }, say('ナギ', '静かだった…。トンビと、しばらく並んで飛んでたよ。'), say('ハルカ', '父さんも、同じことを書いてる。「鳥に、道をゆずってもらった」って。')] },
  { id: 'sky3', once: 1, sub: '父の航路', name: '翼の章 三　風まかせの郵便', at: { x: 627, z: 8 }, after: 'sky2', pay: 1500, l: '球', steps: [
    say('ハルカ', '三枚目。「風には、段がある」。…熱気球「クラゲ」の出番ね。'), say('ハルカ', '沖の船に手紙を届けて。気球にハンドルはないわ。高さを変えて、風を乗りかえるの。'), { t: 'air', kind: 'post', text: '三隻の船に手紙を落とす' }, say('ナギ', '曲がれないのに、ちゃんと着いた。…なんだか、わたしの人生みたい。'), say('ハルカ', 'ぷっ。それ、父さんの欄外の落書きと、一字一句おなじよ。')] },
  { id: 'sky4', once: 1, sub: '父の航路', name: '翼の章 四　届かなかった手', at: { x: 627, z: 8 }, after: 'sky3', pay: 2600, l: '綱', steps: [
    cine('wb'), { t: 'air', kind: 'hoist', text: '沈む漁船から三人を救う' }, cine('wz4')] },
  { id: 'sky5', once: 1, sub: '父の航路', name: '翼の章 五　空飛ぶ橋げた', at: { x: 627, z: 8 }, after: 'sky4', pay: 2200, l: '橋', steps: [
    say('隊長', '嵐で、灰谷へ渡る橋が落ちた。車も戦車も渡れん。'), say('ハルカ', '五枚目。「重い荷ほど、やさしく」。…カブトムシ、借りられますか。'), say('隊長', '角をぶつけるなよ。基地で一番の力持ちだ。'), { t: 'air', kind: 'crane', text: '橋げたを三本運ぶ' }, say('隊長', '見事だ。日暮れには、子どもたちが渡っとるだろう。')] },
  { id: 'sky6', once: 1, sub: '父の航路', name: '翼の章 六　山を消すクジラ', at: { x: 627, z: 8 }, after: 'sky5', pay: 2400, l: '鯨', steps: [
    say('消防隊長', 'レーダー山が燃えとる! バケツじゃ、もう間に合わん!'), say('ハルカ', '六枚目。「海ごと運べ」。…飛行艇「クジラ」よ。海をすべれば、おなかに水がたまるわ。'), { t: 'air', kind: 'whale', text: '山火事を消す' }, say('消防隊長', '虹が出とる…。山ごと洗ったのは、あんたが初めてだ!')] },
  { id: 'sky7', once: 1, sub: '父の航路', name: '翼の章 七　落下傘の贈りもの', at: { x: 627, z: 8 }, after: 'sky6', pay: 2600, l: '傘', steps: [
    say('ハルカ', '七枚目。「届けるのは、荷じゃなくて、だいじょうぶ、の一言」。'), say('隊長', '灰谷の集落に薬と米を落とす。輸送機「ペリカン」だ。…黒い戦闘機が、うろついている。気をつけろ。'), { t: 'air', kind: 'supply', text: '三つの集落に荷を落とす' }, say('隊長', 'うちのハヤブサが間に合った。…集落から手紙だ。「お米、ふわふわ降ってきた」とさ。')] },
  { id: 'sky8', once: 1, sub: '父の航路', name: '翼の章 八　音のしない夜', at: { x: 627, z: 8 }, after: 'sky7', pay: 3000, l: '梟', steps: [
    cine('wc'), { t: 'air', kind: 'owl', text: '黒い船を三枚撮る' }, cine('wz8')] },
  { id: 'sky9', once: 1, sub: '父の航路', name: '翼の章 九　音より速い配達', at: { x: 627, z: 8 }, after: 'sky8', pay: 3200, l: '速', steps: [
    say('ナナミ先生', '毒きのこの急患よ! 解毒剤の効き目は、つくってから九十秒しかもたないの!'), say('ハルカ', '九枚目。「まにあえ」。…それしか、書いてないわ。ライチョウを出す!'), { t: 'air', kind: 'mach', text: '音の壁を越えて薬を運ぶ' }, say('ナナミ先生', '助かった…! 薬が着いてから、音が来たわよ!?'), say('ハルカ', 'これで九枚。…残りは、あの白い一枚だけ。')] },
  { id: 'sky10', once: 1, sub: '父の航路', name: '翼の章 十　父の航路', at: { x: 627, z: 8 }, after: 'sky9', pay: 6000, l: '灯', gift: 'log', wear: ['sora', '父の飛行外套'], steps: [
    cine('wd'), { t: 'air', kind: 'route', text: '霧の海で三隻をさがす' }, cine('wz10')] },
  { id: 'sky11', name: '空飛ぶ岡持ち', at: { x: -140, z: 112 }, pay: 1500, l: '丼', need: 1, steps: [
    cine('wx'), { t: 'air', kind: 'demae', text: '屋上へうどんを届ける' }, say('オバタ', '全部とどいたって。…どんぶりが、ちょっと焦げてたそうだけどね。')] });
SIDES.push(
  { id: 'snow1', name: 'はじめての雪', at: { x: -704, z: 14 }, pay: 700, l: '雪', gift: 'beanie', steps: [
    say('ユキ', 'いらっしゃい、白嶺へ。わたしはユキ。ここの指導員です。'), say('ユキ', 'ひだまりコースなら、転んでも痛くないわ。旗のあいだを、左右に曲がっておりてきて。'), { t: 'snow', kind: 'school', text: '初級コースを滑る' }, say('ユキ', 'もう立派な滑り手ね。これ、わたしが編んだの。かぶっていって。')] },
  { id: 'snow2', name: '旗門の夕べ', at: { x: -712, z: -36 }, pay: 1900, l: '旗', gift: 'wax', steps: [
    say('ゲンさん', '貸し板屋のゲンだ。その足、ちょいと見せてもらおうか。'), say('ゲンさん', 'かもめコースに旗門を立てた。百三十秒を切れたら、秘伝のワックスを分けてやる。'), { t: 'snow', kind: 'slalom', text: '回転競技' }, say('ゲンさん', '切りやがった! 約束だ、持ってけ。')] },
  { id: 'snow3', name: '雷神の壁', at: { x: -1532, z: -14 }, pay: 3600, l: '壁', gift: 'thunder', steps: [
    say('ハヤテ', '見ろよ、こぶだらけの崖だ。ここを一番で降りたやつが、雷神って呼ばれる。'), say('ナギ', 'いまの雷神は?'), say('ハヤテ', '俺だ。'), { t: 'snow', kind: 'wall', text: '上級コースのレース' }, say('ハヤテ', '…負けた。この板は、今日からおまえのだ、雷神。')] },
  { id: 'snow4', name: '月夜の大跳躍', at: { x: -1160, z: 24 }, pay: 2600, l: '跳', gift: 'spring', steps: [
    say('フブキ', '今夜は月面パークの大会。ジャンプ台は四つ、滑れるのは三本まで。'), say('フブキ', '高く跳んで、たくさん回って、板をつかむ。でも、降りるまでが技だからね。'), { t: 'snow', kind: 'air', text: '跳び技の大会' }, say('フブキ', 'いまの、月まで届いたんじゃない? このブーツ、あげる!')] },
  { id: 'snow5', name: '吹雪の三人', at: { x: -1556, z: 12 }, pay: 3800, l: '助', gift: 'patrol', steps: [
    say('ユキ', '山の天気が急に変わって、お客さんが三人もどらないの。'), say('ユキ', '発信器の音が速くなるほうへ。日が暮れる前に、お願い!'), { t: 'snow', kind: 'rescue', text: '遭難者を探す' }, say('ユキ', '三人とも、ロッジでココアを飲んでるわ。…ありがとう。')] },
  { id: 'snow6', name: '黒い雪上車', at: { x: -1532, z: -44 }, pay: 4200, l: '追', steps: [
    say('ミオ', '黒潮組が、ゴンドラの売上金を持って逃げたわ。雪上車でふもとへ向かってる。'), say('ナギ', '武器は…雪なら、いくらでもある。'), { t: 'snow', kind: 'chase', text: '雪上車を追う' }, say('ミオ', '雪玉で捕まった悪党なんて、はじめて聞いたわ。')] },
  { id: 'snow7', name: '白い波', at: { x: -1572, z: -20 }, pay: 4600, l: '逃', gift: 'gale', steps: [
    say('ゲンさん', '尾根の雪が割れとる。いま崩れたら、かもめコースは丸ごと飲まれるぞ。'), say('ナギ', 'もう遅いみたいだ。…聞こえる。'), { t: 'snow', kind: 'slide', text: '雪崩から逃げ切る' }, say('ゲンさん', '雪崩と競争して勝つとはな! その背中に、こいつを着ていけ。')] });
SIDES.push(
  { id: 'tv1', name: '旅番組 港町さんぽ', at: { x: -306.5, z: -291 }, pay: 2600, l: '旅', steps: [
    say('ディレクター', 'リポーターが急病でね。きみ、よく走ってるし声も通る。旅番組に出てくれ!'), say('ミオ', 'ナギ、受けて。黒潮組が、ロケ先であなたを狙ってる。生放送なら派手なことはできないはず。'), { t: 'tv', kind: 'trip', trip: 'city', text: '名所をリポートする' }, say('ディレクター', '最高の画だったよ! …後ろで何か倒れてなかった?')] },
  { id: 'tv2', name: '旅番組 里山グルメ紀行', at: { x: -306.5, z: -280 }, pay: 3400, l: '旅', steps: [
    say('ディレクター', '前回が大評判でね。今度は凪野の里で食べ歩きだ!'), say('ミオ', '食べ歩き…。いちばん狙われやすい企画ね。わたしの無線をよく聞いて。'), { t: 'tv', kind: 'trip', trip: 'inaka', text: '里の名所をリポートする' }, say('ディレクター', '団子の回、神回って言われてるよ!')] },
  { id: 'tv3', name: '生放送 白嶺岳の裏切り', at: { x: -306.5, z: -269 }, pay: 5200, l: '旅', wear: ['reporter', 'ロケ班のジャンパー'], steps: [
    say('ディレクター', '最終回は雪山から生放送だ。絶対に止められないぞ。'), say('ミオ', 'ロケの予定が、黒潮組に筒抜けなの。撮影班に内通者がいる。'), { t: 'tv', kind: 'trip', trip: 'snow', text: '雪山からリポートする' }, say('ミオ', '黒幕まで生中継で捕まえるなんて。…あなた、やっぱり出たがりね。')] },
  { id: 'tv4', name: '替え玉クイズ王', at: { x: -306.5, z: -255 }, pay: 5500, l: '替', wear: ['quizking', 'クイズ王の背広'], steps: [
    say('ディレクター', '大変だ! クイズ王のシラベが寝坊した。背格好の似たきみが、シラベになってくれ!'), say('ナギ', '…眼鏡をかければ、いいんですね。'), { t: 'tv', kind: 'fake', show: 'quiz', need: 8, text: 'シラベのふりでクイズに8問正解する' }, say('シラベ', 'ありがとう、恩に着る。賞金は…寝坊の罰金で消えたよ。')] },
  { id: 'tv5', name: '替え玉アイドル大追跡', at: { x: -306.5, z: -243 }, pay: 5800, l: '替', wear: ['idol', 'きらめく舞台衣装'], steps: [
    say('ルリ', '大追跡に出るはずなんだけど、脅迫状が来たの。「番組の中でさらう」って…。'), say('ナギ', 'わたしが代わりに走る。煙玉を三つ、借りていくね。'), { t: 'tv', kind: 'fake', show: 'chase', len: 90, text: 'ルリのふりで大追跡を逃げきる' }, { t: 'do', f: g => { for (const [x, z] of [[-308, -254], [-308, -270], [-303, -262]]) g.fight.add('goon', x, z, -1.57, { y: g.heightAt(x, z, 1) }); } }, say('組員', 'ルリだな! 車に乗れ! …あれ、髪が取れたぞ?'), { t: 'beat', text: '本物の誘拐犯を倒す' }, say('ルリ', 'すごい…! 次のライブ、踊り手で出ない?')] },
  { id: 'tv6', name: '替え玉の剛腕', at: { x: -306.5, z: -231 }, pay: 5600, l: '替', wear: ['kumagai', '剛腕の試合着'], steps: [
    say('クマガイ', '玉合戦の前に肩をやっちまった。相手には黒潮組の刺客、鉄の玉のクロガネがいる。'), say('クマガイ', 'あいつの玉は二発ぶん痛い。俺のふりをして、クロガネを退場させてくれ!'), { t: 'tv', kind: 'fake', show: 'ball', text: 'クマガイのふりでクロガネを退場させる' }, say('クマガイ', '俺より強いじゃねえか…。この試合着、もう着られねえや。')] });
const ROBBER = { hair: '#8a4a2a', bun: null, top: '#2b2f36', bag: null };
SIDES.push(
  { id: 'camp1', name: '大演習・鉄のカメ', at: { x: 751, z: -524 }, pay: 4200, l: '軍', gift: 'tanker', steps: [
    say('イワオ教官', '出前の嬢ちゃんか! 演習の相手役が足りん。戦車に乗ってみんか?'), say('ナギ', '…免許、いりますか?'), say('イワオ教官', '島の中なら要らん! まず的を撃ち、それから青組と模擬戦だ。弾は塗料だが、当たると痛いぞ。'), { t: 'tank', kind: 'drill', text: '的を撃つ' }, say('イワオ教官', '初めてで三台抜きだと! …その革帽子、持っていけ。戦車はいつでも貸してやる。')] },
  { id: 'camp2', name: '大演習・空の援護', at: { x: 704, z: -566 }, pay: 5000, l: '軍', steps: [
    say('イワオ教官', '次は空からだ。青組の車列が、尾根の切り通しを抜けて基地へ攻めてくる。'), say('イワオ教官', '一台でも門に着いたら負けだ。「スズメバチ」で道の上から止めろ!'), { t: 'air', kind: 'strike', text: '車列を止める' }, say('イワオ教官', '完敗だと青組が泣いとる。…今夜の飯は、嬢ちゃんのぶんもあるぞ。')] },
  { id: 'camp3', name: '灰谷の停戦', at: { x: 1001, z: -926 }, pay: 9000, l: '守', wear: ['beret', '監視団の青いベレー'], steps: [
    say('ハナ村長', '停戦の約束を、赤錆団が破りました。今夜、村を焼きに来ると…。'), say('監視団', '本隊が着くまで持ちこたえたい。武器は、守るためだけに使ってくれ。'), say('ナギ', '出前の帰りに、寄っただけなんだけどな。…わかった、やろう。'), { t: 'do', f: g => g.setHour(15.4) }, cine('rust1'), { t: 'gun', kind: 'haidani', lend: 'smg', text: '村を守る' }, say('監視団', '尾根のむこうにエンジンの音! 戦車隊だ!'), { t: 'tank', kind: 'border', text: '戦車隊を止める' }, say('ハナ村長', '村は、残りました。だれも、いなくなっていません。'), say('監視団', '赤錆団が停戦に応じた。…この青い帽子は、守った人のしるしだ。')] },
  { id: 'bank', name: '潮時銀行の朝', at: { x: 116, z: -224 }, pay: 5600, l: '守', gift: 'sheriff', steps: [
    say('支配人', '助けて! 覆面の一味が、金庫を開けさせてるんです!'), say('支配人', '警備隊は、潮のせいで橋の向こう。間に合いません…!'), say('ナギ', '伏せてて。…出前の時間、遅れるなあ。'), { t: 'do', f: g => g.setHour(9.2) }, { t: 'gun', kind: 'bank', lend: 'pistol', text: '強盗を止める' }, say('強盗の頭', 'ずらかるぞ! 金は積んだ!'),
    { t: 'do', f: g => { const c = g.gangCar = g.vehicle('sedan', 118, L(1) - 3, Math.PI / 2, { col: '#23262e' }); Object.assign(c, { mode: 'rival', keep: 1, flee: 1, sp: .6, k: 0, goal: null, crew: 0, hp: 100 }); if (!g.player.car) { const p = g.player; g.vehicle('sport', p.x + (p.x > 100 ? -5 : 5), L(1) + 3, Math.PI / 2, { col: '#17a2a8' }); g.ui.toast('そばの車で追いかけろ!'); } } }, { t: 'chase', text: '逃げる車を止める', time: 170 }, { t: 'do', f: g => { g.bossOut(); g.boss.look = { ...g.boss.look, ...ROBBER }; } }, say('強盗の頭', 'くそっ、ここまで来て…!'), { t: 'beat', text: '強盗の頭を倒す' },
    { t: 'ask', fate: 1, who: '金の袋', job: '後ろの席に三つ', look: { ...ROBBER, hat: '#23262e' }, text: '袋の口がゆるんで、札束がのぞいている。支配人は、いくらあったか覚えていないと言っていた。…どうする?', opts: [['ぜんぶ返す', 'keep'], ['ひと束だけ抜く (¥3,000・警戒+2)', 'take']] }, { t: 'do', f: g => { if (g.story.fate === 'take') { g.money(3000); g.crime(2, true); g.story.lines.push(say('ナギ', '…出前の遅れ代、ってことで。')); } else { g.trophy.add('honest'); g.story.lines.push(say('支配人', '一枚も欠けてない…! あなたこそ、この街の保安官です。')); } } }] },
  { id: 'ship', name: '黒潮丸の荷', at: { x: 297, z: 142 }, pay: 6400, l: '戦', steps: [
    say('ミオ', '黒潮組の貨物船が着いた。積み荷は、海の向こうの武器。朝には街じゅうに散らばるわ。'), say('ミオ', '仕切っているのは若頭のゲンブ。甲板のいちばん奥、船橋の前にいる。'), say('ナギ', 'タラップは一本。…正面から行くしかないね。'), { t: 'do', f: g => g.setHour(17.8) }, cine('ship1'), { t: 'gun', kind: 'ship', lend: 'smg', text: '黒潮丸に乗りこむ' }, say('ゲンブ', '運び屋ひとりに…この船が、沈められるとはな…。'), say('ミオ', '荷はぜんぶ押さえた。船は、街の倉庫として使わせてもらいましょ。')] },
  { id: 'wreck', name: '千潮丸の財宝', at: { x: PIER.x - 4, z: 368 }, pay: 5200, l: '宝', steps: [
    say('源さん', '百年前に沈んだ千潮丸を知っとるか。海王の冠を積んだまま、この沖で眠っとる。'), say('源さん', '宝物庫は船の底じゃ。赤い弁を三つ回さんと開かん。息が切れたら、天井の空気だまりを探せ。'), say('ナギ', 'サメは?'), say('源さん', 'おる。音がきらいじゃ。…ええ海じゃろ?'), { t: 'sport', kind: 'dive', spot: 6, item: 'crown', n: 1, text: '沈没船から「海王の冠」を持ち帰る' }, say('源さん', '本物じゃ…! わしの爺さんが、一生探しとった冠じゃよ。'), say('源さん', '船にはまだ十一の宝が眠っとる。ぜんぶ揃えたら、人魚に好かれるぞ。')] });
const PHONES = [[L(2) - 11, L(3) + 20], [L(7) - 11, L(4) + 22], [L(1) + 11, L(7) - 20], [L(6) - 11, L(2) - 20]];
const GOODS = ['焼き魚弁当', '調律済みのラジオ', '観覧車のネジ', '金魚三匹', '巨大な招き猫', '期限切れの恋文', '灯台の電球', '氷 30kg'];

// 連作「相棒と灯」: お人好しのハチと、自警団を名乗る仮面のトモシビ
const Hq = [252, 166], hire = (...L) => ({ t: 'do', f: g => { const p = g.player; L.forEach((k, i) => g.allies.add(k, p.x + (i ? -1.6 : 1.6), p.z + .8)); } }), bye = { t: 'do', f: g => g.allies.clear() }, thugs = (n, x, z, o) => ({ t: 'do', f: g => { for (let i = 0; i < n; i++) g.fight.add('goon', x + (i - (n - 1) / 2) * 1.7, z - (i % 2) * 1.4, 0, o); } }), stage = (h, x = 258, z = 162) => ({ t: 'do', f: g => { g.setHour(h); put(g, x, z, Math.PI); } }), meet = pt => ({ t: 'do', f: g => { const s = g.folk.s('hachi'); s.met = 1; s.pt = Math.min(100, s.pt + pt); } });
SIDES.push(
  { id: 't1', once: 1, name: 'まかせろ堂のハチ', sub: '相棒と灯 其の一', at: { x: -133, z: 53 }, pay: 1200, l: '友', need: 1, steps: [
    say('ハチ', '相棒! ちょうどよかった、助けてくれ! 頼まれごとを、同じ時間に三つ受けちまった!'), say('ナギ', '…断ればいいのに。'), say('ハチ', 'だって三人とも、困った顔してたんだぜ!? おれは迷子の犬! 相棒は、これを頼む! まかせ…られてくれ!'),
    { t: 'pick', text: '落とし物の鍵、傘、金魚鉢をひろう', pts: [[-133, 82], [-83, 84], [-61, 118]] }, say('ナギ', '三つともあった。…なんで金魚鉢なんて落とすの。'), { t: 'go', x: -61, z: 104, r: 5, foot: 1, text: '商店街でハチと落ち合う' }, say('チンピラ', 'じいさん、場所代だよ、場所代。'), say('ハチ', 'やめろぉ! 金なら、おれが…あっ、ない! 財布、さっき貸したんだった!'), meet(8), hire('hachi'), thugs(5, -61, 95), { t: 'beat', text: 'ハチと、じいさんを守る' }, bye, cine('m1'), say('ハチ', '今日の礼だ! おれのはんてん…は一着しかないから、握手! 困ったら、まかせろ堂な!')] },
  { id: 't2', once: 1, name: '保証人は、おひとよし', sub: '相棒と灯 其の二', at: { x: -133, z: 53 }, pay: 2600, l: '灯', need: 3, after: 't1', steps: [
    say('まかせろ堂の貼り紙', '「相棒へ。ちょっと保証人になったので、埠頭へ行ってきます。心配するな。まかせろ。ハチ」'), say('ナギ', '…心配しかないよ。'), { t: 'go', x: Hq[0], z: Hq[1], r: 7, text: '第三埠頭の倉庫街へ急ぐ' }, cine('m2'), stage(22.4), hire('tomo'), thugs(6, 258, 153), { t: 'beat', text: 'トモシビと共に、ハチを助け出す' }, bye,
    say('トモシビ', '証文は燃やした。…おまえ、三軒先の足音で、わたしに気づいたな。'), say('ナギ', '出前の耳だよ。あなたは?'), say('トモシビ', '名のるほどの者では、もうない。'), say('ハチ', '行っちまった…。あっ、見ろ! 借りたおっちゃんが、戻ってきた! ほらな、言ったろ! 逃げてなかったろ!'), say('ナギ', '(ハチの目は、まっ赤だ。…ほんとは、少しだけ、こわかったんだね)'), meet(6)] },
  { id: 't3', once: 1, name: '自警団の、やりかた', sub: '相棒と灯 其の三', at: { x: -133, z: 53 }, pay: 4200, l: '灯', need: 6, after: 't2', steps: [
    say('ハチ', '相棒、ガクって知ってるか。元・黒潮組で、いまはパン屋の見習い。あいつの朝の荷を、届けてやってくれよ。'), { t: 'go', x: -36, z: 18, r: 5, text: 'パン屋の裏で荷を受けとる' }, say('ガク', '…おれの荷なんか、運んでくれるんすか。'), say('ナギ', '荷物に、過去は書いてないからね。'), { t: 'go', x: Hq[0], z: Hq[1], r: 7, time: 150, text: '埠頭の朝市へ、ガクの荷を運ぶ' }, cine('m3'), stage(23.2), { t: 'do', f: g => g.villains.add('tomo', 258, 151, 0) }, { t: 'beat', text: 'トモシビを止める' }, cine('n3'), stage(6.2),
    { t: 'ask', fate: 1, who: 'ガク', job: 'パン屋の見習い', look: CAST.gaku.look, text: '「…なんで、かばったんすか。おれ、ほんとに店を焼いた人間すよ」', opts: [['パンが、おいしかったから', 'pan'], ['四年、いっしょに数えるよ', 'four'], ['かばったのは、ハチだよ', 'hachi']] }, { ...say('ガク', '…毎朝、焼きます。毎朝、いちばんのやつを。'), end: 'pan' }, { ...say('ガク', '四年…。長いって、思ってたんすけど。…短い気が、してきました。'), end: 'four' }, { ...say('ガク', 'あの人、おれに三回だまされてるんすよ。…なのに。…なのに、っすよ。'), end: 'hachi' }, meet(6)] },
  { id: 't4', once: 1, name: 'にせもの、あらわる', sub: '相棒と灯 其の四', at: { x: -133, z: 53 }, pay: 6200, l: '灯', need: 10, after: 't3', steps: [
    say('ハチ', '見てくれ相棒! じゃーん! 自警団ともしび、二号! 保育園の子が、夜がこわいって泣くから、慰問に行くんだ!'), say('ナギ', '…似てない。でも、うん。いい二号だ。'), { t: 'go', x: 112, z: 61, r: 7, text: '街角で、ハチの「慰問」を見守る' }, say('黒い車の男', 'いたぞ、ともしびだ! のせろ!'), say('ハチ', 'えっ、いや、おれは二号で…! 相棒ーーっ!'),
    { t: 'do', f: g => { const c = g.gangCar = g.vehicle('sedan', 122, L(5) - 3, Math.PI / 2, { col: '#15171c' }); Object.assign(c, { mode: 'rival', keep: 1, flee: 1, sp: .6, k: 0, goal: null, crew: 0, hp: 100 }); if (!g.player.car) { const p = g.player; g.vehicle('sport', p.x + 3, L(5) + 3, Math.PI / 2, { col: '#17a2a8' }); g.ui.toast('そばの車で追いかけろ!'); } } }, { t: 'chase', text: 'ハチを乗せた車を止める', time: 190 }, { t: 'do', f: g => { const c = g.gangCar; c.mode = 'loose'; c.flee = 0; c.ctl = { throttle: 0, steer: 0, hand: 1 }; } }, say('黒い車の男', 'へへ…。二号さんなら、もう埠頭でおろしたぜ。'), { t: 'go', x: Hq[0], z: Hq[1], r: 7, text: '埠頭へ急ぐ' }, say('トモシビ', '…わたしの名で、泣いた者がいるらしいな。'), say('ナギ', '泣きやんだ子なら、いるよ。…手伝って。'), stage(18.4), hire('tomo'), thugs(7, 258, 152, { hpMax: 74 }), { t: 'beat', text: 'トモシビと、二号を取り返す' }, bye, cine('m4'), say('ハチ', '相棒。あいつの手さ…すっげえ冷たかった。なのに、なんか、なつかしかったんだ。'), meet(8)] },
  { id: 't5', once: 1, name: '守れなかった灯', sub: '相棒と灯 其の五', at: { x: -133, z: 53 }, pay: 8000, l: '灯', need: 16, after: 't4', steps: [
    say('ハチ', '港の連中が言ってた。沖の船に、水門を飛ばす火薬が積んであるって。…それで、ともしびが、ひとりで行っちまった!'), say('ナギ', '止めるって、船を? …それとも、船に乗ってる人ごと?'), { t: 'go', x: Hq[0], z: Hq[1], r: 7, text: 'トモシビを追って、埠頭へ' }, cine('m5'), stage(23.4), { t: 'do', f: g => g.villains.add('tomo', 258, 151, 0, { hpMax: 450, hp: 450 }) }, { t: 'beat', text: 'トモシビと、もう一度向き合う' }, cine('n5'), stage(23.8), hire('tomo', 'hachi'), thugs(8, 258, 151, { hpMax: 74 }), { t: 'beat', text: '三人で、船の一味を止める' }, bye,
    { t: 'do', f: g => g.setHour(5) }, say('ミオ', '三十人、ぜんぶ岸に上がったわ。火薬は海水びたし。…だれも、沈まなかった。'), say('トモシビ', '…ぜんぶ、助かるのか。こんな夜も、あるのか。'), say('ハチ', 'だろ? だから言ったじゃん! …はー、ひざが笑ってる。見て、これ。'), say('ナギ', '(「六十年前、わたしは迷った」…。あの人は、たしかにそう言った)'), meet(8)] },
  { id: 't6', once: 1, name: '灯は、消えない', sub: '相棒と灯 最終話', at: { x: -133, z: 53 }, pay: 15000, l: '灯', need: 20, after: 't5', wear: ['tomo', 'ともしびの外套'], steps: [
    say('ハチ', '相棒。あいつ、来なくなった。…だれも、あいつのこと、知らないんだ。名前も、家も。そんなの、さびしいだろ。さがそうぜ!'), { t: 'go', x: W.shokudo.x, z: W.shokudo.z + 3, r: 5, foot: 1, text: 'オバタに、昔のともしびの話を聞く' }, say('オバタ', '「ともしび」? …なつかしいねえ。六十年前の、町の消防の名前だよ。灯台守の若いのが、ひとりでやってた。'),
    { t: 'go', x: -61, z: 118, r: 5, text: '商店街の、古い写真屋へ' }, say('写真屋', 'あるよ、六十年前の灯台の写真。…おや。この人、先週、フィルムを買いに来た人に、そっくりだ。'), cine('m6'), say('ナギ', '…行こう。灯台だ。'), { t: 'go', x: PIER.x, z: 350, r: 7, text: '灯台の桟橋へ' }, cine('n6'), cine('o6'), stage(1, PIER.x, 356), { t: 'do', f: g => { const v = g.villains.add('tomo2', PIER.x, 367, Math.PI); v.look = { ...CAST.toma.look }; } }, { t: 'beat', text: '灯台守トウマと、本気で' }, { t: 'do', f: g => g.trophy.set('tomo', 1) },
    say('トウマ', '…負けたな。ああ、負けた! 息が切れている。見てくれ、白い息だ…!'), stage(6.8, W.shokudo.x - 4, W.shokudo.z + 2), cine('p6'), say('ハチ', '相棒、これ! 本部から、正式な支給品だ! 自警団ともしび、三号どの!'), meet(15)] });
SIDES.push({ id: 'shadow', name: '影との再戦', at: { x: 246, z: 150 }, pay: 4000, l: '影', need: 20, steps: [
  { t: 'ask', fate: 1, who: 'ゲンブ', job: '皿洗い (元・若頭)', look: { ...CAST.genbu.look, hammer: null, bun: null, bag: null }, text: '「夜の埠頭で、もう一度だけ手合わせしねえか。…みんな、体がなまるって言うんでな。だれとやる?」', opts: [['ゲンブの大槌', 'genbu'], ['ウミホタルの刃', 'umi'], ['アカガネの鉄の腕', 'akagane'], ['ミズチの抜き身', 'mizuchi2']], more: g => [...g.save.side?.dune8 ? [['シャクドウの砂もぐり', 'shaku']] : [], ...g.save.side?.t6 ? [['トウマの、本気の手', 'tomo2']] : []] },
  { t: 'do', f: g => { put(g, 258, 162, Math.PI); const v = g.villains.add(g.story.fate, 258, 152, 0); if (g.story.fate === 'tomo2') v.look = { ...CAST.toma.look }; } }, { t: 'beat', text: '手合わせに勝つ' }, { t: 'do', f: g => { if (g.story.fate !== 'tomo2') g.trophy.set('re', g.story.fate); } }, say('ゲンブ', '…はっ、やっぱり勝てねえや。うどん、食ってけ。今日は俺のおごりだ。')] });
SIDES.push( // 砂の章: ラリー、遺跡、トロッコ、紛争、砦をつなぐ八つの話 (dunetale.js)
  { id: 'dune1', once: 1, sub: '乾いた海の心臓', name: '砂の章 一　招待状', at: { x: 134, z: 34 }, need: 1, pay: 1500, l: '砂', steps: [
    cine('da'), { t: 'do', f: g => { g.vehicle('rally', L(6) - 3, 52, Math.PI, { col: '#1f9aa3' }); } }, say('ナツメ', 'この青いのが、うちのラリー車「アオトカゲ」! 北のトンネルをぬけて、凪野の先まで、まっすぐね。'),
    { t: 'go', x: -60, z: -1130, r: 16, car: 1, text: '凪野の北、砂渡り大橋へ' }, say('ナツメ', 'この橋をわたったら、もう砂漠。…窓、閉めた? 口も、閉めた?'), say('ナギ', '口は、むり!'), { t: 'go', x: -66, z: -1630, r: 16, car: 1, text: 'オアシスの町 月ノ井へ' }, cine('db')] },
  { id: 'dune2', once: 1, sub: '乾いた海の心臓', name: '砂の章 二　砂の大波', at: { x: 34, z: -1628 }, after: 'dune1', pay: 2200, l: '砂', gift: 'goggle', steps: [
    cine('dc'), { t: 'rally', cp: 1, course: 's1', mode: 'gp', need: 3, ease: 1, field: g => g.race.field('s1', 5), text: '三位以内でゴールする' }, say('スナミ', 'やるじゃないか、新入り! 砂の目を、ちゃんと見てる。…ほら、このゴーグルをやるよ。'), say('ナツメ', '完走だー! 今日は、町のみんなでお祭りだよ!')] },
  { id: 'dune3', once: 1, sub: '乾いた海の心臓', name: '砂の章 三　蠍の夕暮れ', at: { x: -76, z: -1642 }, after: 'dune2', pay: 2600, l: '砂', gift: 'flask', steps: [
    cine('dd'), { t: 'gun', cp: 1, kind: 'oasis', lend: 'smg', text: '月ノ井の町を守る' }, cine('de'), cine('de2')] },
  { id: 'dune4', once: 1, sub: '乾いた海の心臓', name: '砂の章 四　潮の神殿', at: { x: DOOR.x + 6, z: DOOR.z + 9 }, after: 'dune3', pay: 3600, l: '砂', steps: [
    cine('df'), { t: 'ruin', cp: 1, from: 'gate', to: 'altar', text: '罠をくぐり、宝珠の間へ' }, { t: 'do', cp: 1, f: g => { if (!g.ruin.in) g.ruin.warp('altar'); } }, say('灼け蠍', '道をあけてくれて、ありがとうよ! 宝珠は、いただいていくぜ!'), { t: 'gun', kind: 'altar', lend: 'smg', text: '宝珠の間を守る' }, cine('dg'), { t: 'ruin', stay: 1, from: 'altar', to: 'exit', flood: .42 }, say('ナギ', 'ぷはっ! …砂って、泳げるんだ。')] },
  { id: 'dune5', once: 1, sub: '乾いた海の心臓', name: '砂の章 五　暴走トロッコ', at: { x: SHAFT.x + 16, z: SHAFT.z + 8 }, after: 'dune4', pay: 3200, l: '砂', steps: [
    cine('dh'), { t: 'cart', cp: 1, mode: 'flee', text: 'トロッコで追っ手を振りきる' }, cine('di')] },
  { id: 'dune6', once: 1, sub: '乾いた海の心臓', name: '砂の章 六　三つの旗', at: { x: -76, z: -1642 }, after: 'dune5', pay: 6000, l: '砂', steps: [
    cine('dj'), { t: 'do', cp: 1, f: wheels }, { t: 'gun', kind: 'post', post: 0, lend: 'smg', text: 'ヒナタ村' }, say('自警団の若者', '村に、水が戻った! …つぎは、丘の上の通信所だ。敵の目と耳を、ふさごう。'),
    { t: 'do', cp: 1, f: wheels }, { t: 'gun', kind: 'post', post: 1, lend: 'smg', text: '通信所' }, say('カラス', '…無線を聞いた。塩の平原から、戦車隊が来る。'), say('イワオ', '待っとったぞ。ナギ、鉄のカメの出番だ!'),
    { t: 'tank', cp: 1, kind: 'salt', text: '塩の平原の戦車戦' }, say('イワオ', 'はっは! 陸の戦艦が、ただの鉄くずだ。最後の旗は、おまえたちで上げてこい。'), { t: 'do', cp: 1, f: wheels }, { t: 'gun', kind: 'post', post: 2, lend: 'smg', text: '七つ井戸の宿' }, cine('dk')] },
  { id: 'dune7', once: 1, sub: '乾いた海の心臓', name: '砂の章 七　砂嵐の決勝', at: { x: 34, z: -1628 }, after: 'dune6', pay: 5000, l: '砂', steps: [
    cine('dl'), { t: 'rally', cp: 1, course: 'grand', mode: 'duel', need: 1, storm: .5, ease: 1, field: [{ n: 'カラス', car: 'gt', col: '#15171c', sp: .95, gr: 1.15 }], text: '砂嵐のなか、カラスより先にゴールする' }, cine('dm')] },
  { id: 'dune8', once: 1, sub: '乾いた海の心臓', name: '砂の章 八　乾いた海の心臓', at: { x: 226, z: -2222 }, after: 'dune7', pay: 12000, l: '砂', wear: ['sabaku', '砂渡りの外套'], steps: [
    cine('dn'), { t: 'gun', cp: 1, kind: 'mirage', lend: 'rifle', fit: ['rifle', 'beam'], text: '狙撃手カゲロウとの一騎打ち' }, cine('do8'), { t: 'gun', cp: 1, kind: 'keep', lend: 'smg', text: '鉄砂砦を攻める' }, say('ナツメ', 'あとは、あの大砲だけ! 台座のまわりに、太い線が三本!'),
    { t: 'do', cp: 1, f: g => { if (Math.hypot(g.player.x - 230, g.player.z + 2380) > 90) put(g, 230, -2352, Math.PI, 20); g.dune.charge = .85; } }, { t: 'bomb', time: 75, pts: [[217, -2396], [243, -2396], [230, -2411]], text: '渇き砲の動力線を切る' }, cine('dp'),
    { t: 'do', cp: 1, f: g => { g.setHour(19.4); put(g, 230, -2342, Math.PI, 20); g.villains.add('shaku', 230, -2360, 0); } }, { t: 'beat', text: '首領シャクドウを止める' }, cine('dq'),
    { t: 'do', cp: 1, f: g => { g.setHour(20.6); put(g, 224, -2352, 0, 20); g.vehicle('rally', 230, -2350, 0, { col: '#1f9aa3' }); g.war.quake = 60; } }, say('ナツメ', 'ナギ、乗って! 砦が、くずれる!!'), { t: 'go', x: 230, z: -2196, r: 17, car: 1, time: 45, text: '崩れる砦から脱出する' },
    { t: 'do', f: g => { g.war.quake = 0; g.war.fallen(); } }, cine('dr')] },
  { id: 'dune9', name: '拠点をまもれ', at: { x: -76, z: -1642 }, after: 'dune8', pay: 3000, l: '旗', steps: [
    say('ナツメ', '残党が、また旗を赤くしようとしてる! ナギ、行ける?'), { t: 'do', f: wheels }, { t: 'gun', kind: 'post', post: -1, lend: 'smg', text: '拠点を取り返す' }, say('自警団の若者', '助かった! この旗は、もう二度と渡さない。…たぶん!')] });
export class Story {
  static sides = SIDES;
  get sides() { const m = this.g.save.mission || 0, L = SIDES.filter(s => (!s.need || m >= s.need) && (!s.after || this.g.save.side?.[s.after]) && !(s.once && this.g.save.side?.[s.id])); if (m > MISSIONS.indexOf(LAST) && m < MISSIONS.length) L.push(AGAIN); return L; }
  constructor(g) { this.g = g; this.i = g.save.mission || 0; this.cur = null; this.step = null; this.lines = []; this.lineT = 0; this.streak = 0; this.cool = 0; const f = g.save.film ||= {}, see = M => M.steps.forEach(s => { if (s.t === 'cine' && (!s.end || (g.save.ends || { [g.save.end]: 1 })[s.end])) f[s.id] = 1; }); MISSIONS.slice(0, this.i).forEach(see); SIDES.filter(s => g.save.side?.[s.id]).forEach(see); } // 前の版で終えた話の場面も、名場面から見られる
  get main() { return MISSIONS[this.i] || AGAIN; } // 完結したあとは、終章をもう一度遊べる
  get markers() { // 地図と世界に出す目印
    const r = []; if (this.cur) { const s = this.step; if (s) { if (s.pos) r.push({ x: s.pos[0], z: s.pos[1], c: '#ffd23f', goal: 1, r: Math.min(s.r || 4, 9), y: s.y }); if (s.t === 'pick' || s.t === 'bomb') s.left.forEach(p => r.push({ x: p[0], z: p[1], c: '#ffd23f', goal: 1, r: 1.6, item: 1 })); } return r; }
    const M = this.main; r.push({ x: M.at.x, z: M.at.z, c: '#ff6b4a', r: 2, start: 1, l: M.again ? '潮' : '話' }); for (const s of this.sides) r.push({ x: s.at.x, z: s.at.z, c: '#c78bff', r: 2, start: 1, l: s.l }); PHONES.forEach(p => r.push({ x: p[0], z: p[1], c: '#4fd6c8', r: 1.6, job: 1, l: '配' })); return r;
  }
  prompt() { const p = this.g.player, x = p.x, z = p.z; if (this.cur || this.g.heat >= 1) return null; const M = this.main, d = (a, b) => Math.hypot(a - x, b - z); if (M && d(M.at.x, M.at.z) < 6) return [`「${M.name}」を始める`, () => this.start(M)]; for (const s of this.sides) if (d(s.at.x, s.at.z) < 5) return [`「${s.name}」を始める`, () => this.start(s)]; for (const a of PHONES) if (d(a[0], a[1]) < 5) return ['配達の電話に出る', () => this.job()]; return null; }
  start(M) { this.cur = M; this.n = -1; this.fate = null; this.g.target = null; this.g.fee = 0; this.rivals = []; this.g.ui.banner(M.name, M.sub || M.job ? M.sub || '配達' : M.id ? '大仕事' : `第${this.i + 1}話`); sfx('ui'); const c = this.g.save.cp; if (c && M === this.main && c.i === this.i && M.steps[c.n]?.cp) { this.n = c.n - 1; this.g.ui.toast('前に失敗したところから再開'); } const k = M.id && this.g.save.scp?.[M.id]; if (k && M.steps[k]?.cp) { this.n = k - 1; this.g.ui.toast('前に失敗したところから再開'); } this.next(); }
  job() { const p = this.g.player; let x, z, d, k = 0; do { const i = Math.random() * N | 0, j = Math.random() * (N + 1) | 0; if (i === 4) continue; x = L(i) + 20 + Math.random() * 32; z = L(j) + (j === N ? -11 : 11); d = Math.abs(x - p.x) + Math.abs(z - p.z); } while ((!(d > 220 && d < 560)) && k++ < 60); const item = GOODS[Math.random() * GOODS.length | 0]; this.start({ name: item, job: 1, pay: Math.round((d * .55 + 60) * (1 + this.streak * .15) / 10) * 10, steps: [{ t: 'go', x, z, r: 6, time: d / 11 + 22, text: `${item}を届ける` }] }); }
  next() {
    const g = this.g; this.n++; const s = this.cur.steps[this.n]; if (!s) return this.win(); if (s.end && s.end !== this.fate) return this.next(); if (s.cp) { if (this.cur === this.main) g.save.cp = { i: this.i, n: this.n }; else if (this.cur.id) (g.save.scp ||= {})[this.cur.id] = this.n; } this.step = { ...s, el: 0 }; this.g.wantStop = s.stop; const S = this.step; S.time0 = S.time;
    if (S.t === 'say') { this.lines.push(S); this.next(); } else if (S.t === 'do') { S.f(g); this.next(); } else { if (S.near) S.pts = g.folk.around(S.near); if (S.here) S.pts = [[g.player.x + Math.sin(g.player.h) * 5, g.player.z + Math.cos(g.player.h) * 5]]; if (S.t === 'pick' || S.t === 'bomb') S.left = S.pts.map(p => [...p]); if (S.x !== undefined) S.pos = [S.x, S.z]; if (S.t === 'race') this.raceStart(S); if (S.t === 'touge') this.tougeStart(S); if (S.t === 'gun') g.guns.begin(S); if (S.t === 'air') g.wings.begin(S); if (S.t === 'snow') g.slope.begin(S); if (S.t === 'tank') g.tanks.begin(S); if (S.t === 'rally') g.race.begin(S); if (S.t === 'ruin') g.ruin.begin(S); if (S.t === 'cart') g.cart.begin(S); }
  }
  raceStart(S) { const g = this.g; S.k = 0; S.pos = S.pts[0]; S.count = 3.2; S.r = 13; [['sport', '#17a2a8'], ['sedan', '#8f2f2b'], ['taxi', '#f2b632']].forEach(([t, c], i) => { const a = g.fleet.spawn(t, L(5) + (i % 2 ? 3 : -3), L(8) - 24 - i * 7, 0, 'rival', { col: c, k: 0, sp: [.62, .74, .7][i] }); if (a) this.rivals.push(a); }); }
  tougeStart(S) { const g = this.g, tr = g.inaka.train; if (tr.at < 0) { tr.at = 0; tr.z = -352; tr.v = 0; tr.dir = -1; } tr.wait = Math.max(tr.wait, 5); tr.hold = true; for (const c of [...g.cars]) if (c.mode === 'rural' || c.mode === 'parked' && !c.mine && roadAt(c.x, c.z, 5)) g.fleet.remove(c);
    const c = g.player.car, put = (c, i, l) => { const p = side(i, l), s = at(i); Object.assign(c, { x: p.x, z: p.z, h: p.h, y: s.y, vx: 0, vz: 0, vy: 0, vf: 0, air: 0 }); c.ctl = { throttle: 0, steer: 0, hand: 0 }; }; put(c, -7, -1.9); g.camYaw = c.h; S.li = (START - 7 + loop.length) % loop.length; S.prog = -7; S.off = 0; S.count = 3.2; S.put = put; S.clock = 0; S.r = 9; S.rivals.forEach(([t, col, sp, gr], i) => { const r = g.fleet.spawn(t, 0, 0, 0, 'rival', { col, road: loop, dir: 1, sp, gr, lane: i % 2 ? -1.7 : 1.9, keep: 1 }); if (!r) return; const k = -2 - i * 2; put(r, k, i % 2 ? -1.9 : 1.9); r.ri = (START + k + loop.length) % loop.length; r.li = r.ri; r.prog = k; this.rivals.push(r); }); }
  touge(S, dt, p, car, ui) { const g = this.g; if (S.count > 0) { const c = Math.ceil(S.count); S.count -= dt; if (car) car.vx = car.vz = 0; if (Math.ceil(S.count) !== c) sfx('ui'); return ui.task(S.count > 0 ? `用意… ${Math.ceil(S.count)}` : 'スタート!'); }
    S.clock += dt; const r = roadAt(p.x, p.z, 15); let ok = false; if (r && r.s.road === loop) { const d = wrap(r.s.i - S.li); if (Math.abs(d) < 25) { S.prog += d; S.li = r.s.i; ok = car || S.off < 0; } } S.off = ok ? 0 : S.off + dt; if (S.off > 4 && car || p.y < -1) { S.off = 0; const i = wrap(S.li - START); S.put(car || p, i, 0); ui.toast('コースに戻った'); }
    let pos = 1; for (const q of this.rivals) { const d = wrap(q.ri - q.li); q.prog += d; q.li = q.ri; if (q.prog > S.prog) pos++; const gap = (S.prog - q.prog) * 3; q.push = 1 + Math.max(-.12, Math.min(.16, gap / 500)); if (q.prog >= loop.length) return this.fail('先にゴールされた'); }
    if (S.prog >= loop.length) { const b = g.save.touge, t = Math.round(S.clock * 10) / 10; if (!b || t < b) { g.save.touge = t; ui.toast(`コースレコード ${t}秒!`); } sfx('win'); for (const q of this.rivals) { q.mode = 'rural'; q.sp = 12; q.keep = 0; } this.rivals = []; g.inaka.train.hold = false; return this.next(); }
    const k = at(Math.min(loop.length, (Math.floor(S.prog / 22) + 1) * 22)); S.pos = [k.x, k.z]; S.y = k.y; ui.task(S.text, `${pos}位 ・ ${Math.max(0, Math.floor(S.prog / loop.length * 100))}% ・ ${S.clock.toFixed(1)}秒${S.off > 1 ? ' ・ コースへ戻れ' : ''}`); }
  // 釣り・潜水・飛行からの知らせ
  sport(r) { const S = this.step, g = this.g; if (S?.t !== 'sport') return; if (S.kind === 'fish') { if (r.fish) { S.k = (S.k || 0) + 1; if (S.k >= S.n) this.next(); } }
    else if (S.kind === 'dive') { if (r.item === S.item) S.k = (S.k || 0) + 1; if (r.up) { if ((S.k || 0) >= S.n) this.next(); else { S.k = 0; g.ui.banner('もう一度', `あと少し。${S.n}つ集めて戻ろう`); } } }
    else { if (r.ring) S.k = r.ring; if (r.land !== undefined) { if ((S.k || 0) >= S.rings && r.land <= S.land) this.next(); else g.ui.banner('もう一度', (S.k || 0) < S.rings ? `輪が足りない ${S.k || 0}/${S.rings}` : `的まで ${Math.round(r.land)}m`); S.k = 0; } } }
  end() { this.g.villains.clear(); this.g.hydro.clear(); this.g.allies.clear(); this.g.guns.finish(); this.g.roke.finish(); this.g.wings.finish(); this.g.slope.finish(); this.g.tanks.finish(); this.g.race.finish(); this.g.cart.finish(); this.g.ruin.finish(); this.g.war.finish(); this.g.inaka.train.hold = false; this.g.wantStop = undefined; for (const c of this.rivals || []) { c.mode = 'loose'; c.keep = 0; c.ctl = { throttle: 0, steer: 0, hand: 0 }; } this.rivals = []; const G = this.g; G.peds = G.peds.filter(p => !p.foe || p.ko); if (G.gangCar) { G.gangCar.keep = 0; if (G.gangCar.mode === 'rival') { G.gangCar.mode = 'loose'; G.gangCar.ctl = { throttle: 0, steer: 0, hand: 1 }; } G.gangCar.flee = 0; G.gangCar = G.boss = null; } if (this.g.target) this.g.target.keep = 0; this.cur = this.step = null; this.g.target = null; this.g.route(); }
  win() { if (this.cur.fin) { const f = this.cur.fin; this.end(); f(); this.g.store(); return; } const g = this.g, M = this.cur, done = g.save.side ||= {}, pay = Math.round((M.id && done[M.id] ? M.pay * .6 : M.pay) * (g.guns.has('watch') ? 1.1 : 1) * (g.guns.has('crown') ? 1.2 : 1) * (M.job && g.guns.has('neko') ? 1.3 : 1)); g.money(pay); sfx('win'); g.feel?.(2, 6); if (M.id) { done[M.id] = (done[M.id] || 0) + 1; if (g.save.scp) delete g.save.scp[M.id]; g.ui.banner('大仕事 完了', `¥${pay}`); if (M.gift) g.guns.reward(M.gift); if (M.wear && !g.save.wear2?.[M.wear[0]]) { (g.save.wear2 ||= {})[M.wear[0]] = 1; setTimeout(() => g.ui.banner(M.wear[1], '特別報酬 ・ 家のたんすか服屋で着られる'), 4200); } } else if (M.job) { this.streak++; g.trophy?.job(this.streak); g.ui.banner('配達完了', `¥${pay} ・ ${this.streak}連続`); } else { if (!M.again) { this.i++; g.save.mission = this.i; delete g.save.cp; if (M.wear && !g.save.wear2?.[M.wear[0]]) { (g.save.wear2 ||= {})[M.wear[0]] = 1; setTimeout(() => g.ui.banner(M.wear[1], '特別報酬 ・ 家のたんすか服屋で着られる'), M.fin4 ? 9200 : 4500); } } g.ui.banner(M.last ? '終章 完' : '仕事完了', `¥${pay}`); if (M.last) { const E = ENDS[this.fate], W2 = g.save.wear2 ||= {}, first = !W2[E[2]]; g.save.end = this.fate; (g.save.ends ||= {})[this.fate] = 1; W2[E[2]] = 1; setTimeout(() => g.ui.banner(`結末「${E[0]}」`, E[1]), 4500); if (first) setTimeout(() => g.ui.banner(E[3], '特別報酬 ・ 家のたんすか服屋で着られる'), 9500); if (!M.again) setTimeout(() => g.ui.banner('第四部「黒い潮」', '潮見食堂の前に、黒い車が止まっている。'), 14500); } else if (M.fin4) setTimeout(() => g.ui.banner('第四部 完', '名場面は、メニューの「ストーリー」からいつでも見返せる。'), 4500); else if (this.i === 12) setTimeout(() => g.ui.banner('第三部 完', '三つの鍵がそろった。百年潮の夜、灯台の桟橋へ。'), 4500); else if (this.i === 8) setTimeout(() => g.ui.banner('第二部 完', '食堂に、ふしぎな荷物が届いている。'), 4500); else if (this.i === 5) setTimeout(() => g.ui.banner('第一部 完', '北のトンネルの先に、隣町がある。'), 4500); } this.end(); g.store(); }
  fail(why) { if (!this.cur) return; if (this.cur.job) this.streak = 0; this.lines = []; sfx('fail'); this.g.feel?.(6, 5); this.g.ui.banner(this.cur.fin ? 'お開き' : '失敗', why); this.cur.lost?.(this.g); this.end(); }
  update(dt) {
    const g = this.g, ui = g.ui; if (this.step?.t === 'cine' && !this.lines.length) { if (g.state === 'play' && !(g.player.downT > 0)) { ui.say(null); ui.task(''); this.step.t = 'wait'; g.cine.play(this.step.id, () => { if (this.cur) this.next(); }); } return; }
    if (this.lines.length) { const l = this.lines[0]; ui.say(l.who, l.text); this.lineT += dt; if (this.lineT > 1.9 + l.text.length * .075) { this.lineT = 0; this.lines.shift(); } } else ui.say(null);
    const S = this.step; if (!S) { if (!g.slope.stage?.cup) ui.task(''); return; } if (S.wet && g.hour > 3 && g.hour < 15) g.setHour(3); /* 船で進む間は、運河が干上がらないよう潮を止める */ const p = g.at(), car = p.car, D = S.pos ? Math.hypot(S.pos[0] - p.x, S.pos[1] - p.z) : 0; S.el += dt; let extra = '';
    if (S.time) { S.time -= dt; if (S.time <= 0) return this.fail('時間切れ'); extra = `${Math.ceil(S.time)}秒`; } if (S.tide !== undefined) { if (g.tide > S.tide) return this.fail('潮が満ちてしまった'); extra = `潮位 ${g.tide.toFixed(1)}m / ${S.tide.toFixed(1)}m`; }
    if (S.mine || g.target) { if (g.target && g.target.hp <= 0) return this.fail('車が壊れた'); }
    if (S.t === 'go') { if (S.mine && g.target && car !== g.target) { S.pos = [g.target.x, g.target.z]; ui.task('トビウオに戻る', extra); return; } if (S.x !== undefined) S.pos = [S.x, S.z]; ui.task(S.text, extra); const fly = g.air && !g.air.onG; if (D < S.r && fly) ui.task('水面か地面に降りる', extra); else if (D < S.r && (!S.car || car || g.air) && !(S.foot && car)) { sfx('pick'); this.next(); } else if (S.car && !car && !g.air && D < S.r) ui.task('乗り物で向かう', extra); }
    else if (S.t === 'ride') { let c = null; if (S.mine) c = g.target; else if (S.kind) c = g.cars.filter(c => c.type.key === S.kind && c.hp > 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (S.kind && !c) c = g.vehicle(S.kind, S.kind === 'jet' ? 36 : L(2) + 6.4, S.kind === 'jet' ? L(4) + 30 : L(5) + 30, 0); S.pos = c ? [c.x, c.z] : null; S.r = 2.4; ui.task(S.text); if (car && (c ? car === c || S.kind === car.type.key : !car.type.boat)) this.next(); }
    else if (S.t === 'pick') { const k = S.left.findIndex(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 3.6); if (k >= 0) { S.left.splice(k, 1); sfx('pick'); if (!S.left.length) return this.next(); } ui.task(`${S.text} ${S.pts.length - S.left.length}/${S.pts.length}`, extra); }
    else if (S.t === 'bomb') { for (const q of g.fight.foes()) if (q.mode === 'stand' && Math.hypot(q.x - p.x, q.z - p.z) < 15) q.mode = 'brawl'; const k = S.left.findIndex(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 3.4 && !car); if (k >= 0 && p.downT <= 0) { S.h = (S.h || 0) + dt; if ((S.bp = (S.bp || 0) - dt) < 0) { S.bp = .32; sfx('beep', .6); } if (S.h > 2.4) { S.h = 0; S.left.splice(k, 1); sfx('win'); if (!S.left.length) return this.next(); ui.toast(`止めた! あと${S.left.length}つ`); } } else S.h = 0; const q = [...S.left].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0]; S.pos = q; S.r = 3; ui.task(S.h ? `線を切っている… ${Math.min(100, Math.floor(S.h / 2.4 * 100))}%` : car && Math.hypot(q[0] - p.x, q[1] - p.z) < 14 ? '車を降りて、爆弾に近づく' : S.text, `${extra} ・ ${S.pts.length - S.left.length}/${S.pts.length}`); }
    else if (S.t === 'evade') { S.pos = null; ui.task(S.text); if (g.heat < 1) this.next(); }
    else if (S.t === 'beat') { const L = g.fight.foes().filter(q => q.kind !== S.spare), q = L[0]; S.pos = null; if (!S.go) { S.go = 1; g.fight.rouse(); } if (S.spare && g.boss && !g.boss.ko) { g.boss.hp = Math.max(g.boss.hp, 60); } if (!L.length) { sfx('pick'); return this.next(); } if (Math.min(...L.map(q => Math.hypot(q.x - p.x, q.z - p.z))) > 90) return this.fail('取り逃がした'); if (L.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 12)) S.pos = [q.x, q.z]; ui.task(S.text, `残り ${L.length}人`); }
    else if (S.t === 'chase') { const c = g.gangCar; if (!c || c.gone) return this.fail('逃げられた'); S.pos = [c.x, c.z]; const d = Math.hypot(c.x - p.x, c.z - p.z); if (c.road) {} else if (!c.goal || Math.hypot(c.goal[0] - c.x, c.goal[1] - c.z) < 22) { const o = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const e = Math.hypot(L(i) - c.x, L(j) - c.z); if (e > 60 && e < 260) o.push([L(i), L(j), Math.hypot(L(i) - p.x, L(j) - p.z)]); } o.sort((a, b) => b[2] - a[2]); c.goal = o[Math.random() * 6 | 0]; } c.push = d > 70 ? .72 : 1; ui.task(S.text, `${extra} ・ 車体 ${Math.max(0, Math.round(c.hp))}% ・ ${Math.round(d)}m`); if (d > 320) return this.fail('逃げられた'); if (c.hp <= 35) { sfx('crash'); this.next(); } }
    else if (S.t === 'hold') { if (S.sneak && (D < S.sneak || g.fight.foes().some(q => q.mode !== 'stand'))) { this.lines = []; return this.next(); } const near = D < S.r; S.h = Math.max(0, (S.h || 0) + (near ? dt : -dt)); ui.task(S.text, `${Math.floor(S.h / S.sec * 100)}%`); if (S.h >= S.sec) { sfx('pick'); this.next(); } }
    else if (S.t === 'sport') { const s = S.spot !== undefined ? SPOTS[S.spot] : SPOTS.find(s => s.k === S.kind); S.pos = g.sport ? null : [s.x, s.z]; S.r = 2; ui.task(S.text, `${S.kind === 'fly' ? '輪 ' : ''}${S.k || 0}/${S.kind === 'fly' ? S.rings : S.n}${extra ? ' ・ ' + extra : ''}`); }
    else if (S.t === 'gun' || S.t === 'air' || S.t === 'snow' || S.t === 'pal' || S.t === 'tv' || S.t === 'tank' || S.t === 'rally' || S.t === 'ruin' || S.t === 'cart') { const r = (S.t === 'rally' ? g.race : S.t === 'ruin' ? g.ruin : S.t === 'cart' ? g.cart : S.t === 'tank' ? g.tanks : S.t === 'pal' ? g.folk : S.t === 'tv' ? g.roke : S.t === 'air' ? g.wings : S.t === 'snow' ? g.slope : g.guns).tick(S, dt); if (r === true) { sfx('pick'); this.next(); } else if (typeof r === 'string') this.fail(r); else if (r) { S.pos = r[2] || null; S.r = 2; ui.task(r[0], r[1]); } }
    else if (S.t === 'ask') { S.pos = null; ui.task(''); if (this.lines.length || S.on || g.state !== 'play' || p.downT > 0) return; S.on = 1; const L = { ...LOOKS.player, ...S.look }; p.v = p.vx = p.vz = 0; g.folk.chat({ crew: 1, look: L, f: { name: S.who, job: S.job, o: {}, age: 60 } }, S.text, S.more ? [...S.opts, ...S.more(g)] : S.opts, v => { if (S.fate) this.fate = v; this.next(); }); }
    else if (S.t === 'touge') this.touge(S, dt, p, car, ui);
    else if (S.t === 'race') {
      if (S.count > 0) { const c = Math.ceil(S.count); S.count -= dt; if (car) { car.vx *= .9; car.vz *= .9; } if (Math.ceil(S.count) !== c) sfx('ui'); ui.task(S.count > 0 ? `用意… ${Math.ceil(S.count)}` : 'スタート!'); return; }
      const dist = (k, x, z) => -k * 1000 + Math.hypot(S.pts[Math.min(k, S.pts.length - 1)][0] - x, S.pts[Math.min(k, S.pts.length - 1)][1] - z), me = dist(S.k, p.x, p.z); let pos = 1;
      for (const r of this.rivals) { const t = S.pts[r.k]; if (Math.hypot(t[0] - r.x, t[1] - r.z) < 15) { r.k++; if (r.k >= S.pts.length) return this.fail('先にゴールされた'); } if (dist(r.k, r.x, r.z) < me) pos++; r.goal = S.pts[r.k]; r.push = dist(r.k, r.x, r.z) > me + 60 ? 1.18 : 1; }
      S.pos = S.pts[S.k]; if (D < S.r && car) { S.k++; sfx('pick'); if (S.k >= S.pts.length) { return this.next(); } S.pos = S.pts[S.k]; } ui.task(S.text, `${pos}位 ・ ${S.k}/${S.pts.length}`);
    }
  }
}
