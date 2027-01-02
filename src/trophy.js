// トロフィー: たくさんの記録と、集めた数でもらえる宝
import { sfx } from './audio.js';
import { MISSIONS, SIDES } from './missions.js';
import { FISH } from './outdoor.js';
import { STOCK } from './dress.js';
import { GUNS, WEAR } from './guns.js';
import { body, TRACK, MAX } from './gym.js';
import { COURSES } from './alps.js';
import { MODES } from './range.js';
import { CUPS } from './furn.js';
import { TALES } from './dates.js';
import { HAUL } from './wreck.js';
import { SCENES } from './scenes.js';
import './episodes.js';
import { golds } from './skyclub.js';
const $ = id => document.getElementById(id), keys = o => Object.keys(o || {}), len = (o, f = v => v) => Object.values(o || {}).filter(f).length;
const TALEN = Object.values(TALES).reduce((a, t) => a + t.length, 0);
export const GRADE = ['', '銅', '銀', '金'], METAL = ['', '#d08a55', '#cfd8dd', '#ffcf3a'];
const snowWins = s => ['slope', 'big', 'snow'].reduce((a, k) => a + (s.scup?.[k] || []).reduce((x, y) => x + y, 0), 0);
const best = (s, k) => s.tv?.best?.[k] || 0, medal = (s, g) => COURSES.filter(c => (s.snow?.[c.id]?.m ?? 9) <= g).length;
// [id, 位, 名前, 条件, 目標, いまの値(save, 数えた記録), 秘密]
export const TROPHIES = [
  ['仕事と物語', [
    ['m1', 1, '最初の出前', '第1話を終える', 1, s => s.mission], ['m5', 2, '水門を開けた夜', '第5話「大潮の夜」を終える', 5, s => s.mission], ['m7', 2, 'ふたつの町', '第7話「夜の峠、黒い車」を終える', 7, s => s.mission], ['mall', 3, '潮は満ちた', '物語をすべて終える', MISSIONS.length, s => s.mission],
    ['enda', 2, '灯のともる町', '終章で、旧潮時の町を取り戻す', 1, s => s.ends?.a], ['endb', 2, '海に眠る町', '終章で、今の街を守る', 1, s => s.ends?.b],
    ['job10', 1, '街の配達人', '電話の配達を10回終える', 10, (s, c) => c.job], ['job50', 3, '伝説の運び屋', '電話の配達を50回終える', 50, (s, c) => c.job], ['run6', 2, '休まない足', '配達を6回続けて成功させる', 6, (s, c) => c.run],
    ['side5', 1, '頼れる人', '大仕事を5種類こなす', 5, s => len(s.side)], ['side15', 2, '何でも屋ナギ', '大仕事を15種類こなす', 15, s => len(s.side)], ['sideall', 3, '断れない性分', '大仕事をすべてこなす', SIDES.length, s => SIDES.filter(q => s.side?.[q.id]).length]]],
  ['乗り物', [
    ['km20', 1, '潮風ドライブ', '車やバイクで20km走る', 20, (s, c) => c.km], ['km100', 2, '走りつづける人', '車やバイクで100km走る', 100, (s, c) => c.km], ['fast', 2, '風より速く', '車で時速180kmを出す', 180, (s, c) => c.kmh], ['jump', 1, '空飛ぶ車', '車で1.4秒より長く跳ぶ', 1.4, (s, c) => c.jump], ['sea', 1, '運河の主', '水上バイクで5km走る', 5, (s, c) => c.sea],
    ['eye', 1, '運転席の景色', '一人称で5km運転する', 5, (s, c) => c.eye], ['touge', 2, '凪野峠の主', '峠を一周78秒以内で走る', 1, s => s.touge && s.touge <= 78 ? 1 : 0], ['tune', 3, '究極の一台', 'マイカーのエンジン、タイヤ、ブレーキ、補強、ニトロを最高にする', 12, s => Math.max(0, ...[s.car, ...(s.garage || [])].map(c => ['eng', 'tire', 'brk', 'body', 'nos'].reduce((a, k) => a + (c?.mods?.[k] || 0), 0)))], ['evade', 2, '潮にまぎれて', '警戒4以上から警備隊をまく', 4, (s, c) => c.evade]]],
  ['腕っぷしと銃', [
    ['ko30', 1, 'こぶしで語る', '30人を倒す', 30, (s, c) => c.ko], ['ko150', 2, '埠頭の嵐', '150人を倒す', 150, (s, c) => c.ko], ['gym1', 1, '鍛えた体', '鍛錬をどれか一つ極める', MAX, s => Math.max(...keys(TRACK).map(k => body(s)[k]))], ['gym3', 3, '心技体', '三つの鍛錬をすべて極める', MAX * 3, s => keys(TRACK).reduce((a, k) => a + body(s)[k], 0)],
    ['ring1', 1, 'はじめてのゴング', 'ジムか地下の試合で勝つ', 1, s => s.ring?.w], ['cup1', 2, '潮騒の新星', '勝ち抜き大会で優勝する', 1, s => ['box', 'wre', 'cage'].reduce((a, k) => a + (s.ring?.[k] || []).reduce((x, y) => x + y, 0), 0)], ['cup3', 3, '三冠王', '拳闘、プロレス、地下の頂上の大会をすべて制する', 3, s => ['box', 'wre', 'cage'].filter(k => s.ring?.[k]?.[2]).length], ['pro1', 1, 'プロのリング', 'プロボクサーとして5勝する', 5, s => s.pro?.rec[0]], ['pro2', 2, '内海の王者', '内海王座を手に入れる', 1, s => s.pro?.belts.u?.length], ['pro3', 3, '世界のてっぺん', 'ボクシングの世界王者になる', 1, s => s.pro?.belts.w?.length], ['star5', 2, '伝説の名勝負', 'プロレスで名勝負度4.5以上の試合をする', 4.5, s => s.ring?.star],
    ['aim1', 1, '的のまん中', '射撃場で金メダルを取る', 1, s => keys(MODES).filter(k => (s.guns?.best?.[k] || 0) >= MODES[k].medal[2]).length], ['aim3', 3, '百発百中', '射撃場の三種目すべてで金メダル', 3, s => keys(MODES).filter(k => (s.guns?.best?.[k] || 0) >= MODES[k].medal[2]).length], ['guns', 2, '海の生きもの図鑑', '銃を6丁集める', 6, s => len(s.guns?.own)]]],
  ['軍と守り', [
    ['tankin', 1, '鉄のカメに乗る', '戦車を動かす', 1, (s, c) => len(c.tankin)], ['tank20', 2, '鉄のカメの主', '戦車や武装車を20台止める', 20, (s, c) => c.tank], ['crush', 1, 'ぺしゃんこ', '戦車で車を5台踏みつぶす', 5, (s, c) => c.crush], ['peace', 3, '灰谷の守り人', '灰谷の村を守りきる', 1, s => s.side?.camp3], ['bank', 2, '街の保安官', '銀行の金を、一枚も抜かずに返す', 1, (s, c) => c.honest], ['cargo', 2, '黒潮丸 制圧', '貨物船の荷を押さえる', 1, s => s.side?.ship]]],
  ['砂漠とレース', [
    ['dune', 3, '海の帰る日', '砂の章「乾いた海の心臓」を最後まで見届ける', 1, s => s.side?.dune8 ? 1 : 0], ['posts', 2, '三つの青い旗', '砂漠の拠点を三つとも取り返す', 3, s => len(s.posts)], ['vshaku', 2, 'ひとくちの水', '首領シャクドウに勝つ', 1, (s, c) => c.vil?.shaku, 1], ['ruin', 2, '石のボールより速く', '潮の神殿に挑み、金メダルで脱出する', 4, (s, c) => c.ruin], ['tab', 2, '砂に海を聴く人', '神殿の石板を8枚すべて読む', 8, s => len(s.ruin?.tab)], ['cart', 1, '坑夫王', 'トロッコの四台レースで一位になる', 1, (s, c) => len(c.cart)], ['cart2', 2, '鈴の音をこえて', 'トロッコのタイムアタックで金メダル', 1, (s, c) => len(c.cart2)],
    ['race6', 1, '勝ちぐせ', '対戦レースで、6つのコースの一位になる', 6, s => Object.values(s.race?.pos || {}).filter(p => p === 1).length], ['duel', 2, '好敵手たち', '一騎打ちで5人に勝つ', 5, s => len(s.race?.duel)], ['cups', 3, '砂漠と街の王者', 'レースの杯を三つ優勝する', 3, s => Object.values(s.race?.cup || {}).filter(p => p === 1).length],
    ['tur3', 2, '三段のうなり', 'マイカーに、いちばん大きなターボを積む', 3, s => Math.max(0, s.car?.mods?.tur || 0, ...(s.garage || []).map(c => c?.mods?.tur || 0))], ['long3', 3, '道の終わりを知る人', '土地をまたぐ長いレース三本で、すべて一位になる', 3, s => ['oudan', 'juudan', 'zenbu'].filter(k => s.race?.pos?.[k] === 1).length]]],
  ['空と雪と海', [
    ['loot4', 1, '沈没船の探検家', '千潮丸の宝を4つ持ち帰る', 4, s => HAUL.filter(h => s.loot?.[h.id]).length], ['loot12', 3, '千潮丸の宝守', '千潮丸の宝を12すべて集める', 12, s => HAUL.filter(h => s.loot?.[h.id]).length],
    ['craft', 2, '空の万能選手', '飛行機とヘリを5機種飛ばす', 5, (s, c) => len(c.craft)], ['craft16', 3, '空の図鑑 完成', '16の機体をすべて飛ばす', 16, (s, c) => len(c.craft)], ['stunt5', 1, '空のおてんば', '曲技を5種類きめる', 5, (s, c) => len(c.stunt)], ['mach', 1, '音の壁のむこう', '飛行機で音より速く飛ぶ', 1, (s, c) => c.mach], ['hang', 1, '空飛ぶ車屋さん', 'ヘリで車を3台つり上げる', 3, (s, c) => c.hang], ['wings', 3, '父の航路', '「翼の章」を最後まで見届ける', 1, s => s.side?.sky10 ? 1 : 0], ['club', 3, '空の達人', '飛行クラブの種目すべてで金メダル', 8, s => golds(s)],
    ['alt', 1, '雲のとなり', '高さ250mまで上がる', 250, (s, c) => c.alt], ['para', 1, '風の便り', 'パラグライダーで500m飛ぶ', 500, s => s.fly],
    ['snow1', 1, 'はじめてのメダル', '雪山のどれかのコースで銅以上', 1, s => medal(s, 2)], ['snow4', 3, '白嶺岳の王者', '雪山の全コースで金メダル', COURSES.length, s => medal(s, 0)], ['trick', 2, '月までとどけ', '雪山の一回の技で800点', 800, s => s.snow?.trick], ['scup1', 2, '表彰台のまんなか', '雪の大会で優勝する', 1, s => snowWins(s)], ['scup3', 3, '白銀の三冠王', 'スロープスタイル、ビッグエア、雪合戦レースの最上位をすべて制する', 3, s => ['slope', 'big', 'snow'].filter(k => s.scup?.[k]?.[2]).length],
    ['fish6', 1, '釣り日和', '魚を6種類釣る', 6, s => FISH.filter(f => s.fish?.[f.id]).length], ['fish12', 3, '魚の図鑑 完成', '魚を12種類すべて釣る', 12, s => FISH.filter(f => s.fish?.[f.id]).length], ['dive', 2, '海の底の宝', '一度の潜水で¥800分を拾う', 800, s => s.dive]]],
  ['黒い潮', [
    ['vgen', 1, '大槌を止めた', '若頭ゲンブに勝つ', 1, (s, c) => c.vil?.genbu], ['vumi', 2, '海ほたるの夜明け', '殺し屋ウミホタルに勝つ', 1, (s, c) => c.vil?.umi], ['vaka', 2, '赤錆を洗う波', '総帥アカガネに勝つ', 1, (s, c) => c.vil?.akagane], ['vmiz', 3, '黒い潮が引いた朝', '組長ミズチに勝ち、第四部を終える', 20, s => s.mission],
    ['aoi', 2, 'いつもの席', 'アオイを食堂へ連れて帰る', 1, s => s.aoi === 'free' ? 1 : 0, 1], ['film10', 1, '映画好き', '名場面を10見る', 10, s => len(s.film)], ['filmall', 2, '潮時名画座', '名場面をすべて見る', keys(SCENES).length, s => len(s.film)], ['re4', 3, '影を越える者', '「影との再戦」で四人全員に勝つ', 4, (s, c) => len(c.re)]]],
  ['ヒーロー', [
    ['hero1', 1, '青い波のヒーロー', 'ヒーロー編 第一話「雫の降る朝」を終える', 1, s => s.side?.h1], ['hero6', 3, '五人目の手', 'ヒーロー編 第六話「動かない海」を終える', 1, s => s.side?.h6], ['hcity5', 1, 'ご近所のヒーロー', '街の事件を5件解決する', 5, s => s.hero?.n?.city], ['hcity30', 3, 'みんなの街', '街の事件を30件解決する', 30, s => s.hero?.n?.city],
    ['hfire', 1, '火消しの運び屋', '水弾で火を30か所消す', 30, (s, c) => c.fire], ['hwhirl', 1, '大うず', '一つのうず潮で5人を巻きこむ', 5, (s, c) => c.whirl], ['hriposte', 2, '返し波の名手', '「返し波」を20回きめる', 20, (s, c) => c.riposte], ['hcombo', 2, '手を合わせれば', '仲間五人との合わせ技を、ぜんぶ見る', 5, (s, c) => len(c.hcombo)],
    ['hart', 2, '潮守の手', '水の技を一つ、Lv5まで上げる', 5, s => s.hero ? Math.max(...Object.values(s.hero.lv || { a: 0 })) : 0], ['hre6', 3, '黒幕座の相手役', '「黒幕座、再演」で六人に勝つ', 6, (s, c) => len(c.hre)], ['hre9', 3, '千秋楽', '「黒幕座、再演」で九人全員に勝つ', 9, (s, c) => len(c.hre)],
    ['hero7', 1, '空へ、のぼる', 'ヒーロー編 第七話「のぼり潮」を終える', 1, s => s.side?.h7], ['hero9', 2, '竜のともだち', 'ヒーロー編 第九話「砂に降る海」を終える', 1, s => s.side?.h9], ['hero12', 3, '流れていい', 'ヒーロー編 最終話「流れていい」を終える', 1, s => s.side?.h12], ['hrain', 2, '一滴も、落とさない', '最終話で、黒いしずくをひとつも街に落とさない', 1, (s, c) => c.norain ? 1 : 0], ['fude', 2, '筆を折る', '作者トバリの「書き直し」を、攻めて止める', 1, (s, c) => c.fude ? 1 : 0]]],
  ['天ノ海', [
    ['skykids', 1, '言葉のしずくたち', '天ノ海の、七人のしずくの子と話す', 7, (s, c) => len(c.kids)], ['skytop', 2, '星見の台', 'さかさ滝のてっぺんまで登る', 1, (s, c) => c.sky?.top], ['skydive', 1, '天の窓から', '天ノ海から、地上へ飛び降りる', 1, (s, c) => c.sky?.dive], ['skyring', 3, '海をひとまわり', '波乗り輪くぐりで、金メダルをとる', 3, (s, c) => c.skyring],
    ['word1', 1, 'ことばの出前', '忘れものを、ひとつ持ち主へ届ける', 1, s => s.side?.w1], ['word8', 3, 'のびる前に、ぜんぶ', '八つの忘れものを、ぜんぶ届ける', 8, s => ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8'].filter(k => s.side?.[k]).length],
    ['wing1', 1, '竜の注文', '「めぐる空」を終えて、水の翼を手に入れる', 1, s => s.side?.f1], ['wing2', 2, 'ボツには、いたしません', '「ボツ鳥」を最後まで見届ける', 1, s => s.side?.f2], ['wfly', 2, '空が、近い', '水の翼で、あわせて30km飛ぶ', 30, (s, c) => c.fly], ['wslam', 1, '竜の急降下', '急降下で、3体を一度にまきこむ', 3, (s, c) => c.slam], ['wtori', 2, '読んで、ほしい', 'ボツ鳥を50羽、紙にもどす', 50, (s, c) => c.tori], ['wgold', 3, '風より速い', '空の輪くぐりの三コースで、金メダルをとる', 3, (s, c) => len(c.wgold)]]],
  ['異世界', [
    ['ise1', 1, '岩ごと、勇者', '異世界編 第一話を終える', 1, s => s.side?.i1], ['ise3', 2, '助けは、けっこうです', '異世界編 第三話を終える', 1, s => s.side?.i3], ['ise5', 3, 'つづく!!', '異世界編 前編を最後まで見届ける', 1, s => s.side?.i5], ['imagic', 1, '修行は、省略', '四つの魔法を、ぜんぶおぼえる', 4, s => len(s.ken?.sp)], ['ilv10', 2, 'レベル上げの達人', '聖剣のレベルを10まで上げる', 10, s => s.ken?.lv],
    ['imono', 1, '紙の魔物図鑑', '紙でできた六種類の魔物を、ぜんぶ倒す', 6, s => ['kusha', 'tsuru', 'choki', 'nori', 'gabyo', 'dan'].filter(k => s.ken?.ko?.[k]).length], ['ispin', 2, 'めくるめく回転', '回転斬り一回で、5体に当てる', 5, (s, c) => c.kspin], ['ibox', 2, '木の裏側まで', '十六の宝箱を、ぜんぶ開ける', 16, s => len(s.ken?.box)], ['ifolk', 1, 'モブにも、五分の魂', 'アルトコロ王国の、12人と話す', 12, (s, c) => len(c.kuni)], ['imobu', 1, '十回目の村人', '村の入口の人に、10回話しかける', 1, (s, c) => c.ex?.mobu], ['iinn', 1, '寝ぐせの勇者', '宿屋に3回泊まる', 3, (s, c) => c.inn],
    ['ise7', 2, 'えんぴつの勇者', '異世界編 第七話で、ミミさんを描きもどす', 1, s => s.side?.i7], ['ise10', 3, 'また、あした', '異世界編を、最終話まで見届ける', 1, s => s.side?.i10], ['iduo', 2, 'つ・づ・く!!', '魔王との合体技を、10回きめる', 10, (s, c) => c.duo], ['ikeshi', 1, '消しゴム大掃除', '消しゴムの国の四種類の魔物を、ぜんぶ倒す', 4, s => ['kasu', 'keshi', 'tape', 'oke'].filter(k => s.ken?.ko?.[k]).length], ['ilv20', 3, '書きこみだらけの勇者', '剣と魔法のレベルを20まで上げる', 20, s => s.ken?.lv], ['imate', 1, '魔王と、お散歩', 'クリアのあと、ツヅークかマタカ姫と いっしょに歩く', 1, (s, c) => c.ex?.mate], ['ire', 3, '好きなページ', '「あのページを もう一度」で、七人ぜんいんに勝つ', 7, (s, c) => len(c.ire)]]],
  ['街の暮らし', [
    ['cars2', 1, '二台目の相棒', '車庫にマイカーを2台そろえる', 2, s => s.garage?.length], ['cars8', 3, '夢の車庫', '車庫を8台でいっぱいにする', 8, s => s.garage?.length], ['home', 1, 'わが家', '家を買う', 1, s => len(s.homes)], ['home6', 3, '港町の大家さん', '六つの家をすべて買う', 6, s => len(s.homes)], ['wear', 1, 'おしゃれ番長', '服と髪型を10点買う', 10, s => len(s.closet)],
    ['walk3', 1, '三キロの靴', '自分の足で3km歩く', 3, s => (s.legs?.m || 0) / 1000], ['walk42', 3, '四十二キロの港町', '自分の足で42.195kmを歩ききる', 42.195, s => (s.legs?.m || 0) / 1000], ['style1', 1, '「似合ってる」', '彼女候補のだれかを、イメチェンさせる', 1, s => len(s.folk, q => q.iv)], ['style4', 2, '四人四色', '彼女候補の四人とも、イメチェンさせる', 4, s => len(s.folk, q => q.iv)],
    ['met', 1, '顔なじみ', '街の9人と知り合う', 9, s => len(s.folk, q => q.met)], ['pal', 2, '心の友', '誰かと親友か恋人になる', 75, s => Math.max(0, ...Object.values(s.folk || {}).map(q => q.pt || 0))],
    ['heart', 2, 'となりで聴く人', 'ヒロイン四人の「心の声」をすべて聞く', 8, s => Object.values(s.folk || {}).reduce((a, q) => a + (q.hc || 0), 0)], ['tomo', 3, '灯は、消えない', '「相棒と灯」を最後まで見届ける', 1, s => s.side?.t6 ? 1 : 0, 1],
    ['photo', 1, '思い出アルバム', 'だれかとの写真を10枚撮る', 10, (s, c) => c.photo], ['tale', 2, '九人の物語', '街の9人の物語をすべて見届ける', TALEN, s => Object.values(s.folk || {}).reduce((a, q) => a + (q.ch || 0), 0)], ['wed', 3, '海の色の指輪', '恋人に誓いの指輪をわたす', 1, s => len(s.folk, q => q.dear > 1)],
    ['ura1', 1, 'いつもの、ひとつ', '食堂の「裏品書き」第一話を終える', 1, s => s.side?.o1], ['ura6', 3, '先に行きな', '食堂の「裏品書き」を、六話とも終える', 6, s => ['o1', 'o2', 'o3', 'o4', 'o5', 'o6'].filter(k => s.side?.[k]).length], ['uwasa', 1, '町の耳', 'オバタさんから、町のうわさを30聞く', 30, s => len(s.sho?.r)], ['jouren', 2, '常連の席', '潮見食堂で、座って10回食べる', 10, s => s.sho?.p?.ate],
    ['quiz', 2, '十の扉の先', 'クイズで¥10,000を持ち帰る', 10000, s => best(s, 'quiz')], ['chase', 2, '逃げきった!', '大追跡で3分間逃げきる', 3600, s => best(s, 'chase')], ['rush', 1, '止まらない大当たり', '遊技場で5連チャンする', 5, (s, c) => c.rush], ['dotou', 1, '舵輪よ回れ', '「潮まわり」の怒涛タイム1回で、100回転を上乗せする', 100, (s, c) => c.dotou], ['fullm', 2, '満月の夜', '「潮まわり」で満月ラッシュに入る', 1, (s, c) => c.fullm], ['comp', 3, '潮を出しきった', '「潮まわり」を、一度のラッシュ8,000枚で完走する', 1, (s, c) => c.comp], ['goldr', 2, '黄金の海', '「大漁びより」で黄金ラッシュに入る', 1, (s, c) => c.goldr], ['kei', 1, '貯めて楽しむ', '景品交換所で、景品を1つもらう', 1, (s, c) => c.kei], ['keiset', 3, '晴れ着そろいぶみ', '景品交換所の衣装を、5組ともそろえる', 5, (s, c) => len(c.keiset)],
    ['mbin', 1, 'そろった!', '「潮騒コンボ」で、ビンゴを3回そろえる', 3, s => s.mdl?.n.bingo], ['mbal', 2, '玉ころがしの名人', '「潮騒コンボ」で、玉を50個落とす', 50, s => s.mdl?.n.ball], ['mjp', 3, '大潮、来たる', '「潮騒コンボ」の大潮JPを当てる', 1, s => s.mdl?.n.big], ['mren', 2, '止まらない大漁', '「潮騒コンボ」の大漁タイムを5連つなぐ', 5, s => s.mdl?.n.chain], ['mtale', 3, '海の主に会った', '「潮騒コンボ」の航海記を、最後の章まで進める', 1, s => s.mdl?.n.tale]]],
  ['秘密', [
    ['ride', 1, '乗りもの好き', '観覧車、コースター、電車、ゴンドラに乗る', 4, (s, c) => len(c.ride), 1], ['deep', 1, '海が道になる時', '干潮の運河の底を500m歩く', .5, (s, c) => c.deep, 1], ['rise', 1, '七転び八起き', '8回倒れて、8回起き上がる', 8, (s, c) => c.out, 1], ['cat', 2, '猫も家族', '家に猫と犬を迎える', 2, s => Math.max(0, ...Object.values(s.homes || {}).map(h => new Set(h?.pets || []).size)), 1], ['rich', 3, '港いちの金持ち', '所持金が¥100,000を超える', 100000, s => s.money, 1]]],
].flatMap(([cat, L]) => L.map(([id, g, name, how, goal, f, secret]) => ({ id, g, name, how, goal, f, secret, cat })));
// 数 → 宝。k は guns.js の品か、dress.js の服
export const PRIZES = [[3, 'compass'], [8, 'neko'], [14, 'kaze'], [20, 'niji'], [27, 'awa'], [34, 'hagoromo', 'top'], [42, 'wadatsumi'], [TROPHIES.length, 'crown']].map(([n, k, w]) => ({ n, k, wear: w, name: w ? STOCK[w].list.find(a => a[0] === k)[1] : (GUNS[k] || WEAR[k]).name, does: w ? '着ているあいだ、空中でふわりと落ちる' : WEAR[k]?.does || '海神の水砲。当たった所で大きな水の玉がはじける' }));
const cup = (g, on = 1) => `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="${METAL[g]}" opacity="${on ? 1 : .32}"><path d="M11 5h18v9c0 7-4 11-9 11s-9-4-9-11z"/><path d="M11 8H5c0 7 3 11 8 11v-3c-3 0-4-2-5-5h3zM29 8h6c0 7-3 11-8 11v-3c3 0 4-2 5-5h-3zM18 24h4v6h-4zM12 30h16v5H12z"/></g>${on ? '<path d="M15 8h3v11c-2-1-3-3-3-6z" fill="#fff" opacity=".55"/>' : ''}</svg>`;
export class Trophy {
  constructor(g) { this.g = g; this.wait = 1; this.q = []; this.show = 0; this.lost = 0; this.say = []; const over = g.onKo; g.onKo = q => { over?.(q); this.c.ko = (this.c.ko || 0) + 1; };  }
  get c() { return this.g.save.cnt ||= {}; }
  get got() { return this.g.save.trophy ||= {}; }
  get n() { return TROPHIES.filter(t => this.got[t.id]).length; }
  add(k, v = 1) { this.c[k] = (this.c[k] || 0) + v; }
  max(k, v) { if (v > (this.c[k] || 0)) this.c[k] = Math.round(v * 100) / 100; }
  set(k, v) { (this.c[k] ||= {})[v] = 1; }
  job(run) { this.add('job'); this.max('run', run); }
  value(t) { return Math.max(0, t.f(this.g.save, this.c) || 0); }
  // 毎こま: 走った距離、速さ、高さ、警戒の強さを数える
  step(dt) {
    const g = this.g, p = g.player, c = p.car; if (g.state === 'title') return;
    if (g.state === 'play') { const v = c ? Math.hypot(c.vx || 0, c.vz || 0) : 0; if (c && c.hp > 0) { const km = v * dt / 1000; this.add(c.type.boat ? 'sea' : 'km', km); if (g.fp) this.add('eye', km); if (!c.type.boat) this.max('kmh', Math.abs(c.vf || 0) * 3.6); }
      else if (!g.air && !g.ride && !g.sport && !g.inside && p.y < -1.5 && !p.swim && p.v > .5) this.add('deep', p.v * dt / 1000);
      if (g.air) { if (!g.air.onG) { this.max('alt', p.y); this.set('craft', g.air.t.name); } } if (g.ride) this.set('ride', g.ride.kind);
      if (g.level) this.top = Math.max(this.top || 0, g.level); else if (this.top) { this.top = 0; } }
    if (g.state === 'game' && g.arcade.m) this.max('rush', Math.max(g.arcade.m.chain || 0, g.arcade.m.best || 0));
    if ((this.wait -= dt) < 0) { this.wait = 1; this.check(); }
    if (this.show > 0 && (this.show -= dt) <= 0) $('trop').hidden = true; if (this.show <= 0 && this.q.length && g.state === 'play' && !document.body.classList.contains('show')) this.pop();
    if (this.say.length && this.show <= 0 && !this.q.length && g.state === 'play' && !g.story.lines.length) { const z = this.say.shift(); g.ui.banner(z.name, `トロフィー${z.n}個の宝 ・ ${z.does}`); sfx('rush'); this.show = 4.2; } }
  evaded() { this.max('evade', this.top || 0); this.top = 0; }
  check() {
    const s = this.g.save, fresh = TROPHIES.filter(t => !this.got[t.id] && this.value(t) >= t.goal - 1e-6); if (fresh.length) { for (const t of fresh) this.got[t.id] = 1; this.q.push(fresh); }
    const n = this.n; let gave = 0; for (const z of PRIZES) if (n >= z.n && !this.has(z)) { if (z.wear) (s.wear2 ||= {})[z.k] = 1; else this.g.guns.give(z.k); this.say.push(z); gave = 1; } if (fresh.length || gave) this.g.store(); CUPS.splice(0, CUPS.length, ...TROPHIES.filter(t => this.got[t.id]).map(t => t.g).sort((a, b) => b - a)); return fresh; }
  has(z) { const s = this.g.save; return z.wear ? !!s.wear2?.[z.k] : GUNS[z.k] ? this.g.guns.bag.own.includes(z.k) : this.g.guns.bag.wear.includes(z.k); }
  pop() { const L = this.q.shift(), many = L.length > 2, t = L[0]; if (L.length === 2) this.q.unshift([L[1]]); const g = many ? Math.max(...L.map(t => t.g)) : t.g, e = $('trop'); e.innerHTML = cup(g); const b = document.createElement('b'), i = document.createElement('span'); b.textContent = many ? `トロフィー ${L.length}個` : t.name; i.textContent = many ? 'これまでの記録で獲得' : `${GRADE[g]}のトロフィー ・ ${this.n}/${TROPHIES.length}`; const d = document.createElement('div'); d.append(b, i); e.append(d); e.hidden = false; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; this.show = 3.4; sfx(g > 2 ? 'rush' : 'win'); }
  // メニューの「トロフィー」: 見出しと中身
  tabs() { return [['near', 'あと少し'], ['prize', `宝 ${PRIZES.filter(z => this.has(z)).length}/${PRIZES.length}`], ...[...new Set(TROPHIES.map(t => t.cat))].map(c => { const L = TROPHIES.filter(t => t.cat === c); return [c, `${c} ${L.filter(t => this.got[t.id]).length}/${L.length}`]; })]; }
  page(k) {
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, n = this.n, L = [], next = PRIZES.find(z => n < z.n), fmt = v => v >= 1000 ? Math.floor(v).toLocaleString('ja-JP') : v % 1 ? (Math.floor(v * 10) / 10).toString() : v, Z = el('div', 'trZ');
    const card = t => { const on = this.got[t.id], v = Math.min(this.value(t), t.goal), hid = t.secret && !on, d = el('div', 'tr' + (on ? ' on' : '')), i = el('i'); i.innerHTML = cup(t.g, !!on); d.append(i, el('b', '', hid ? '？？？' : t.name), el('small', '', hid ? '秘密のトロフィー' : t.how)); if (!on && !hid && t.goal > 1) { const p = el('span', 'trP'), q = el('u'); q.style.width = v / t.goal * 100 + '%'; p.append(q); d.append(p, el('em', '', `${fmt(v)}/${fmt(t.goal)}`)); } return d; };
    if (k === 'near' || k === 'prize') { const count = el('p', 'trG'); for (const g of [3, 2, 1]) { const s = el('span'); s.innerHTML = cup(g); s.append(`${TROPHIES.filter(t => t.g === g && this.got[t.id]).length}/${TROPHIES.filter(t => t.g === g).length}`); count.append(s); } L.push(count, el('p', 'trS', next ? `あと${next.n - n}個で「${next.name}」がもらえる` : 'すべての宝を手に入れた')); }
    if (k === 'prize') { for (const z of PRIZES) { const have = this.has(z), d = el('div', 'tr' + (have ? ' on' : '')); d.append(el('i', '', z.n), el('b', '', z.name), el('small', '', z.does)); Z.append(d); } L.push(Z, el('p', 'trS', '左の数だけトロフィーを集めると、もらえる。身につける品と銃は「武器と装備」、羽衣は家の鏡か服屋で替えられる')); return L; }
    const list = k === 'near' ? TROPHIES.filter(t => !this.got[t.id] && !t.secret).sort((a, b) => this.value(b) / b.goal - this.value(a) / a.goal || a.g - b.g).slice(0, 10) : TROPHIES.filter(t => t.cat === k); Z.append(...list.map(card)); L.push(Z); return L; }
}
