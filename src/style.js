// 彼女候補のイメチェン: おすすめの型、髪型と服の好み、みずから髪を変えてくる日
import { figure, STOCK, SUB } from './dress.js';
import { TASTE } from './dates.js';
import { MANE, brow } from './manes.js';
import { sfx } from './audio.js';
const S = (name, tag, o, v, line) => ({ name, tag, o, v, line }), no = { hat: 'none', acc: 'none', pin: 'none', gc: '#f0ead8' };
// [名前, ひとこと, 見た目, 気に入りかた, 返事]
export const STYLES = {
  sayo: [S('雨あがりのゆるふわ', 'やわらかい波の髪と、生成りのブラウス', { ...no, hair: 'wave', fr: 'C', hc: '#6b4a34', top: 'long', tc: '#f0ead8', bot: 'lskirt', bc: '#6f8a6a', shoe: 'loafer', sc: '#6b4632' }, 2, '「…お客さん、気づくかな。ふふ。あなたが、いちばんに見てくれたから、もういいや」'),
    S('祖母の店の、はじまりの日', '編みこみの髪と、深い緑の着物', { ...no, hair: 'amikomi', fr: 'C', hc: '#4a3426', top: 'kimono', tc: '#3f6a5c', shoe: 'geta' }, 2, '「おばあちゃんの、開店の日の写真と、同じ髪。…背すじが、しゃんとするね」'),
    S('思いきって、短く', '花を留めた短い髪と、オーバーオール', { ...no, hair: 'flick', fr: 'B', pin: 'flower', ac: '#ffd23f', hc: '#4a3426', top: 'overall', tc: '#f4f4f0', bot: 'pants', bc: '#3d5a80', shoe: 'snk', sc: '#f0ead8' }, 1, '「首が、すうすうする。…でも、なんだか、歩いて配達したくなるね」')],
  haruka: [S('非番の日', '肩に流す髪と、白いシャツ', { ...no, hair: 'nagashi', fr: 'C', hc: '#2f2622', ac: '#e8c25a', acc: 'neck', gc: '#e8c25a', top: 'long', tc: '#f7f5ee', bot: 'bell', bc: '#2d4a7d', shoe: 'loafer', sc: '#6b4632' }, 2, '「制服を脱ぐと、歩き方まで変わるのね。…今日は、あなたが先を歩いて」'),
    S('式典の夜', '夜会巻きにかんざし、紺のドレス', { ...no, hair: 'yakai', fr: 'C', hc: '#2f2622', ac: '#e8c25a', top: 'longd', tc: '#23406b', shoe: 'pumps', sc: '#23406b' }, 2, '「…じろじろ見ないの。減点よ。…もう少しだけなら、いいわ」'),
    S('風まかせのショート', '外はねの短い髪と、スカジャン', { ...no, hair: 'flick', fr: 'D', hc: '#6b3f2a', top: 'suka', tc: '#2f5f8a', bot: 'jeans', bc: '#3d5a80', shoe: 'high', sc: '#d8432f' }, 1, '「ヘルメットが、すっと入るわ。…ふふ、教え子に、だれですかって言われそう」')],
  yuki: [S('雪どけのハーフアップ', '大きなリボンと、白いセーター', { ...no, hair: 'half', fr: 'A', hc: '#7d5230', ac: '#5fa8dc', top: 'turtle', tc: '#f4f1ea', bot: 'pleat', bc: '#5f8fc0', shoe: 'fluff', sc: '#b98a5e' }, 2, '「リボン、自分で編んだの。…うしろ、ちゃんと見えてる?」'),
    S('夏のおだんごふたつ', 'お団子と、水色のワンピース', { ...no, hair: 'odango', fr: 'A', hc: '#7d5230', ac: '#ffd23f', top: 'onep', tc: '#8fd0e8', shoe: 'sandal', sc: '#c9a56a' }, 2, '「海に行く日の髪、ずっと練習してたの。…今日、なれたね」'),
    S('救助隊の前下がり', 'きりっとした髪と、赤い上着', { ...no, hair: 'maesa', fr: 'D', hc: '#5f3f28', top: 'down', tc: '#e2452c', bot: 'cargo', bc: '#3a4450', shoe: 'sboot', sc: '#3a2c26' }, 1, '「これなら、吹雪でも前が見えるよ。…た、たのもしい、かな」')],
  koto: [S('満員の夜の縦ロール', '巻いた髪と、まっ赤なドレス', { ...no, hair: 'roll', fr: 'A', hc: '#e07aa8', ac: '#ffd23f', top: 'longd', tc: '#d8344f', shoe: 'pumps', sc: '#d8344f' }, 2, '「見て見て! ぐるんぐるん! 歌うと、いっしょに揺れるの!」'),
    S('みなと保育園のせんせい', '低いふたつ結びと、黄色い前かけ', { ...no, hair: 'lowtw', fr: 'A', hc: '#e07aa8', ac: '#5fa8dc', top: 'overall', tc: '#fff6e0', bot: 'pants', bc: '#e8a93a', shoe: 'snk', sc: '#f0ead8' }, 2, '「これなら、ちびっ子に引っぱられない! …たぶん! きっと! …無理かも!」'),
    S('路上のウルフ', '片目のかくれる髪と、革の上着', { ...no, hair: 'wolf', fr: 'H', hc: '#8a5ad0', top: 'rider', tc: '#23242c', bot: 'torn', bc: '#39424f', shoe: 'gboot', sc: '#23242c' }, 1, '「だれ!?って言って。いいから、言って! …へへ、やった」')] };
// 好みの髪・苦手な髪、気持ちごとの返事 [苦手, ふつう, 好き]
const LIKE = {
  sayo: { yes: ['wave', 'amikomi', 'nagashi', 'bob', 'half', 'flick'], not: ['burst', 'afro', 'spike', 'twin'], say: ['「お客さん、びっくりしちゃわないかな…。でも、あなたが選んでくれたんだもんね」', '「ふうん、こういうのも、あるんだ。…湯気で、くずれないといいな」', '「…これ、わたし? ねえ、もう一回、鏡、見てもいい?」'] },
  haruka: { yes: ['pony', 'yakai', 'nagashi', 'flick', 'crest'], not: ['afro', 'roll', 'odango', 'twin'], say: ['「ヘルメットが、かぶれないわ。…地上にいるあいだだけ、ね」', '「悪くないわ。風の中で、ためしてみましょう」', '「合格。…ううん、満点。あなた、目がいいのね」'] },
  yuki: { yes: ['tailow', 'osage', 'half', 'odango', 'wave', 'maesa'], not: ['spike', 'burst', 'afro', 'wolf'], say: ['「め、目立つね…。ぼうし、かぶってていい?」', '「えへへ、なんだか、ちがう人みたい。…変じゃない?」', '「かわいい…! あっ、自分で言っちゃった」'] },
  koto: { yes: ['side', 'roll', 'twin', 'wolf', 'burst', 'afro', 'lowtw'], not: ['short', 'bun'], say: ['「地味…? ううん、これは『静かな曲の日』の髪ってことで!」', '「いいね! この髪で、一曲できそう!」', '「最っ高! これで歌う! いま歌う! ここで歌う!」'] } };
// みずから変えてくる日の、ひとこと [気づいたとき, おしいとき, はずしたとき]
const NEWS = {
  sayo: ['「…うん。開店前に、ちょっとだけ早起きしたの。気づいてくれて、うれしい」', '「おしい。前髪もだけど、ぜんぶ、だよ」', '「ふふ、豆のにおい? もう。髪だよ、髪」'],
  haruka: ['「目視確認、よし。…ありがとう。少し、勇気がいったの」', '「着眼点はいいわ。でも、半分だけね」', '「……減点二十。髪よ、髪」'],
  yuki: ['「き、気づいてくれた…! 朝から、どきどきしてたの」', '「そこも、少し切ったの。あとは…ほら、髪」', '「うう…。か、髪、なの」'],
  koto: ['「はい正解! 賞品は、わたしの笑顔! …えへへ、うれしい」', '「おしい! ヒント、首から上! ぜんぶ!」', '「ちょっとー! この髪! 二時間かかったんだから!」'] };
const KEYS = ['hair', 'fr', 'pin', 'hc', 'ac', 'es', 'ec', 'top', 'tc', 'bot', 'bc', 'shoe', 'sc', 'hat', 'acc', 'gc', ...Object.values(SUB)], pickk = o => Object.fromEntries(KEYS.filter(k => o[k] !== undefined).map(k => [k, o[k]])), HAIR = ['hair', 'fr', 'pin', 'hc', 'ac'];
const yen = id => { const o = id.o; return Math.round(['hair', 'top', 'bot', 'shoe', 'hat', 'acc'].reduce((n, k) => n + (STOCK[k].list.find(a => a[0] === o[k])?.[2] || 0), 600) * .07) * 10; };
export class Style {
  constructor(folk) { this.f = folk; this.g = folk.g; }
  // いつもの服に、えらんだ服、イメチェンの順に重ねる
  plain(q, w = this.f.s(q.id).fit) { return { sk: '#eebf97', hair: 'short', top: 'tee', bot: 'pants', ac: '#d8432f', gc: '#f0ead8', hat: 'none', shoe: 'snk', fr: 'none', pin: 'none', acc: 'none', ...q.f.o, ...((w ?? -1) < 0 ? {} : { hat: 'none', ...TASTE[q.id][w][3] }) }; }
  now(q) { return { ...this.plain(q), ...this.f.s(q.id).style }; }
  look(q, o = this.now(q)) { const L = figure(o); if (L.hat && L.shokkaku) L.bangC = null; /* 帽子から前髪が突きぬけない */ return { ...L, ...(q.f.love ? { she: 1, necklace: '#e8c768' } : MANE[q.id] ? { she: 1 } : {}), ...(o.es || o.ec ? { ey: { es: o.es || 0, ec: o.ec || '#6b4023', bc: brow(o.hc), ...(MANE[q.id]?.[7]) } } : {}), ch: q.id }; }
  // 店で見立てたぶんをしまう。いつもの姿と同じところは、覚えない
  save(q, o) { const s = this.f.s(q.id), b = this.plain(q), st = {}; for (const k of KEYS) if (o[k] !== undefined && o[k] !== b[k] && (o[k] || b[k])) st[k] = o[k]; s.style = Object.keys(st).length ? st : null; this.f.dress(q); }
  has(q) { return !!STYLES[q.id]; }
  // もっている服 (はじめからの服と、デートで選んだ服もふくむ)
  owned(q, k, a) { const s = this.f.s(q.id); return !a[2] && !a[4] || (s.cl ||= []).includes(k + ':' + a[0]) || (this.g.save.closet || []).includes(k + ':' + a[0]) || [q.f.o, ...(TASTE[q.id] || []).map(t => t[3])].some(o => o[k] === a[0]); }
  like(q, o) { const L = LIKE[q.id]; return L.yes.includes(o.hair) ? 2 : L.not.includes(o.hair) ? 0 : 1; }
  // 会話からはじまる、イメチェンの相談
  ask(q) {
    const f = this.f, s = f.s(q.id), g = this.g; if (g.crowd.cast.set[q.id]?.id) return g.ui.toast(`${q.f.name}は VRM モデルの姿なので、髪と服はモデルのまま`); f.mood = 2;
    f.chat(q, { sayo: 'え、わたしの髪? …うん。まかせてみようかな。', haruka: 'たまには、ちがう自分も悪くないわね。', yuki: 'い、いいの? じゃあ…おねがいします。', koto: 'イメチェン!? やるやる! いますぐやる!' }[q.id], [...STYLES[q.id].map((t, i) => [`${t.name}  ¥${yen(t).toLocaleString('ja-JP')}\n${t.tag}`, 10 + i]), ['鏡の前で、じっくりえらぶ', 1], ...(s.style ? [['いつもの姿にもどす', 2]] : []), ['また今度', 0]], v => {
      if (v >= 10) { const t = STYLES[q.id][v - 10], y = yen(t); if (g.save.money < y) { sfx('fail'); return g.ui.toast('お金が足りない'); } g.money(-y); for (const k of ['hair', 'top', 'bot', 'shoe', 'hat', 'acc']) { const c = k + ':' + t.o[k]; if (t.o[k] && !(s.cl ||= []).includes(c)) s.cl.push(c); } f.io.through(() => { this.wear(q, t.o); this.after(q, t.v, t.line, t.name); }); }
      if (v === 1) f.io.through(() => this.open(q)); if (v === 2) { s.style = null; this.stamp(q); f.dress(q); f.mood = 2; f.chat(q, '「うん。やっぱり、これがいちばん落ち着くね」', [['その髪も、好きだよ', 2]], () => g.store()); } }); }
  wear(q, o) { const s = this.f.s(q.id); s.style = { ...Object.fromEntries(Object.values(SUB).map(k => [k, ''])), ...pickk(o) }; this.stamp(q); this.f.dress(q); }
  stamp(q) { const s = this.f.s(q.id); s.iv = (s.iv || 0) + 1; s.id = this.f.day; s.nw = 0; s.old = undefined; }
  // 鏡の前で、ひとつずつ選ぶ (着替えの画面を、そのまま彼女のために使う)
  open(q) { const M = this.g.mirror, o = this.now(q), was = JSON.stringify(pickk(o)); M.her = { q, o, style: this }; M.herd = () => { M.her = null; if (JSON.stringify(pickk(o)) === was) { this.f.dress(q); return; } const v = this.like(q, o); this.wear(q, o); this.after(q, v, LIKE[q.id].say[v]); }; M.open(13); }
  // できあがり。半日に一度だけ、仲が深まる
  after(q, v, line, name) {
    const f = this.f, s = f.s(q.id), g = this.g, fresh = f.clock - (s.it ?? -99) > 12; if (fresh) s.it = f.clock; (g.save.cnt ||= {}).style = (g.save.cnt.style || 0) + 1; sfx(v ? 'win' : 'pick'); f.mood = v; f.chat(q, line, [['写真をとろう', 2], ['よし、行こう', 1]], r => { if (fresh) f.gain(q.id, [1, 4, 7][v]); g.store(); if (r > 1) { if (g.inside || g.player.car) return g.ui.toast('写真は、外に出てからにしよう'); f.kind = 'style'; f.name = name || 'イメチェン'; f.snap(q); } }); }
  // 仲が深まると、みずから髪を変えてくる (三日に一度、そばにいないときに)
  daily() {
    const f = this.f, p = this.g.player; if (this.g.state !== 'play' || this.g.story.cur || this.g.shot) return; for (const q of f.list) { const s = f.s(q.id); if (!STYLES[q.id] || s.pt < 45 || s.nw || q === f.pal || this.g.inside || f.day - (s.id ??= f.day) < (s.style ? 5 : 3) || Math.hypot(q.x - p.x, q.z - p.z) < 95) continue; const L = STYLES[q.id], i = s.sp = ((s.sp ?? -1) + 1) % L.length, o = L[i].o; if (o.hair === this.now(q).hair) continue; s.old = s.style ? { ...s.style } : null; s.style = { ...(s.style || {}), ...Object.fromEntries(HAIR.filter(k => o[k]).map(k => [k, o[k]])), hat: 'none' }; s.id = f.day; s.nw = 1; f.dress(q); } }
  news(q) {
    const f = this.f, s = f.s(q.id), N = NEWS[q.id]; s.nw = 0; f.mood = 1; f.chat(q, { sayo: '…ねえ。なにか、気づかない?', haruka: '点検よ。わたしの、どこが変わったでしょう。', yuki: 'あ、あのね…。その…どう、かな。', koto: 'じゃーん! さて、問題です! どこが変わったでしょう!' }[q.id], [['髪、変えたんだね。すごくいい', 2, N[0]], ['前髪、切った?', 1, N[1]], ['お腹がすいてる?', 0, N[2]]], v => { f.gain(q.id, [1, 3, 6][v]); f.mood = 1; f.chat(q, 'しばらく、この髪でいようかな。', [['うん。そのままがいい', 2], ['前の髪も、好きだったな', 1]], k => { if (k < 2) { s.style = s.old || null; f.dress(q); f.mood = 2; this.g.ui.toast(`${q.f.name}は、うれしそうに髪をほどいた`); } s.old = undefined; (this.g.save.cnt ||= {}).news = (this.g.save.cnt.news || 0) + 1; this.g.store(); }); }); }
}
