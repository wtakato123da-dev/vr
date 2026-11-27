/* data/main/db_items.js — consumables (SYSTEMS.md §14.1), materials (§14.2), key items (§14.4) and all equipment (§10).
   Sockets follow the design notation: ○ = single, ◎◎ = linked pair. Upgrade costs per item follow §13.2
   (price × 0.3/0.5/0.8/1.2/2.0, non-sale items use atk/def × 40). Traits without an engine effect are kept as tags
   (they document the design effect; see README "approximations"). */
(()=>{
const D=GAME.def;
const I={};
/* ================= consumables ================= */
const it=(id,o)=>I[id]={type:'item',battle:true,field:true,...o};
it('i_bread',{name:'やきたてパン',target:'ally',hp:120,price:20,desc:'HPを120回復'});
it('i_bread2',{name:'ふっくらパン',target:'ally',hp:500,price:150,desc:'HPを500回復'});
it('i_melon',{name:'王都メロンパン',target:'ally',hp:1500,price:600,desc:'HPを1500回復'});
it('i_melon_k',{name:'メロンパン（仮）',target:'ally',hp:1500,price:300,desc:'HPを1500回復（仮）'});
it('i_wedding',{name:'ウェディングパン',target:'allies',hpPct:100,price:0,noSell:true,desc:'味方全体のHPを全回復'});
it('i_ink',{name:'インク瓶',target:'ally',mpRestore:40,price:120,desc:'MPを40回復'});
it('i_ink2',{name:'濃いインク瓶',target:'ally',mpRestore:150,price:600,desc:'MPを150回復'});
it('i_bell',{name:'目覚まし鈴',target:'dead',revive:.25,price:300,desc:'戦闘不能からHP25%で復帰'});
it('i_bell2',{name:'大目覚まし鈴',target:'dead',revive:1,price:1500,desc:'戦闘不能からHP100%で復帰'});
it('i_antidote',{name:'毒消し草',target:'ally',cure:['poison'],price:15,desc:'毒を治す'});
it('i_eyedrop',{name:'目薬',target:'ally',cure:['blind'],price:15,desc:'暗闇を治す'});
it('i_candy',{name:'のど飴',target:'ally',cure:['silence'],price:20,desc:'沈黙を治す'});
it('i_salt',{name:'気付け塩',target:'ally',cure:['sleep','confuse'],price:25,desc:'睡眠・混乱を治す'});
it('i_clay',{name:'やわらか粘土',target:'ally',cure:['petrify'],price:80,desc:'石化を治す'});
it('i_poultice',{name:'万能湿布',target:'ally',cure:['poison','sleep','silence','blind','confuse','berserk','petrify','slow','blank','invert','typo'],price:250,desc:'戦闘不能以外の状態異常をすべて回復'});
it('i_firework',{name:'打ち上げ花火',target:'enemies',fixed:300,el:'fire',fx:'fire',field:false,price:200,desc:'敵全体に炎300'});
it('i_daifuku',{name:'雪見大福',target:'enemies',fixed:300,el:'ice',fx:'ice',field:false,price:200,desc:'敵全体に氷300'});
it('i_raiokoshi',{name:'雷おこし',target:'enemies',fixed:300,el:'bolt',fx:'bolt',field:false,price:200,desc:'敵全体に雷300'});
it('i_smoke',{name:'煙玉',target:'self',flee:true,fx:'poison',field:false,price:50,desc:'確実に逃げる（強制戦闘を除く）'});
it('i_picnic',{name:'ピクニックシート',target:'allies',hpPct:100,mpPct:100,battle:false,price:500,desc:'フィールドで 味方全員のHP・MPを全回復'});
it('i_openbell',{name:'開演ベル',target:'allies',status:{haste:100},field:false,price:800,desc:'味方全体に加速'});
it('i_charm',{name:'守り札',target:'allies',status:{protect:100},field:false,price:300,desc:'味方全体に守護'});
it('i_bandage',{name:'加護の包帯',target:'ally',status:{regen:100},field:false,price:200,desc:'味方ひとりに再生'});
it('i_mirror',{name:'鏡の破片',target:'ally',status:{reflect:100},field:false,price:400,desc:'味方ひとりに反射'});
it('i_cracker',{name:'拍手クラッカー',target:'enemies',status:{confuse:30},field:false,price:150,desc:'敵全体に混乱30%'});
it('i_plane',{name:'紙飛行機（投擲用）',target:'enemy',battle:false,field:false,price:30,desc:'「なげる」専用。攻撃力50扱い'});
it('i_shuriken',{name:'手裏剣型しおり（投擲用）',target:'enemy',battle:false,field:false,price:300,desc:'「なげる」専用。攻撃力120扱い'});
it('i_dart',{name:'万年筆ダーツ（投擲用）',target:'enemy',battle:false,field:false,price:1500,desc:'「なげる」専用。攻撃力300扱い'});
const fruit=(id,name,k,label)=>it(id,{name,target:'ally',battle:false,price:0,noSell:true,desc:label+'が 1 あがる（永続）',
  fieldFn:c=>{c.bonus=c.bonus||{};c.bonus[k]=(c.bonus[k]||0)+1;GAME.sys.dirty();return true;}});
fruit('i_fruit_str','力の果実','str','力');fruit('i_fruit_mag','魔の果実','mag','魔');fruit('i_fruit_vit','体の果実','vit','体');
fruit('i_fruit_spr','精の果実','spr','精');fruit('i_fruit_agi','速の果実','agi','速');fruit('i_fruit_luck','運の果実','luck','運');
it('i_jpbook',{name:'金の稽古帳',target:'ally',battle:false,price:0,noSell:true,desc:'使用者の いまのロールに 稽古点+100',fieldFn:c=>{GAME.sys.gainJP(c,100);return true;}});
it('i_gempowder',{name:'綴石の粉',target:'ally',battle:false,price:1000,desc:'その仲間が装備している綴石すべてに AP+50',fieldFn:c=>{const l=GAME.sys.equippedGems(c);for(const x of l)x.gem.ap+=50;return l.length>0;}});
it('i_ticket',{name:'おかわり自由券',target:'ally',battle:false,field:false,price:10,desc:'単体では効果なし（調合の素材）'});

/* ================= materials ================= */
const mat=(id,name,price,desc)=>I[id]={type:'material',name,price,desc:desc||'推敲・調合の素材'};
[['m_script','台本の切れ端',20],['m_board','ハリボテ板',20],['m_light','照明の欠片',40],['m_centipede','毒ムカデの節',40],['m_pumpkin','カボチャの種火',40],
 ['m_fang','獣の牙',40],['m_notebook','兵士の手帳',60],['m_otter','カワウソの毛皮',60],['m_throat','カエルの喉袋',60],['m_shell','甲羅片',80],
 ['m_mist','霧の雫',80],['m_powder','火薬袋',80],['m_scale','竜のうろこ',120],['m_taxseal','徴税印',120],['m_mud','ドブの泥',30],
 ['m_breath','亡霊の吐息',120],['m_inkcrystal','インク結晶',120],['m_gem','輝石',1000,'売却用の宝石（売値500L）／調合の素材'],['m_inkdrop','墨の滴',150],['m_spore','胞子袋',120],
 ['m_rumor','うわさ羽',150],['m_oldwood','古木の芯',150],['m_shiori','栞紙',200],['m_thread','写本の綴じ糸',300],['m_redink','赤インク',150],
 ['m_gear','魔導歯車',200],['m_eraser','ボツ消しカス',100],['m_grid','方眼の欠片',250],['m_overwrite','上書きの残滓',300],['m_blank','白紙片',300],
 ['m_foreshadow','伏線の糸',300],['m_kan','完の墨',400],['m_dragonscale','没ドラゴンの逆鱗',2000],['m_null','NULLの欠片',2000],['m_debug','デバッグの残りカス',0],
].forEach(a=>mat(...a));
mat('whet1','推敲砥・壱',80,'武具の強化（+1・+2）に使う砥石');mat('whet2','推敲砥・弐',400,'武具の強化（+3）に使う砥石');mat('whet3','推敲砥・参',1500,'武具の強化（+4・+5）に使う砥石');
mat('seal_final','決定稿の朱印',0,'決定稿（+5）への強化に必要な朱印');
I.m_gem.price=1000;

/* ================= key items ================= */
const key=(id,name,desc)=>I[id]={type:'key',name,desc:desc||'だいじなもの'};
key('k_edict','王の勅書','栞狩り令の内容が 書かれている');
key('k_yakufuda1','第一幕の役札','剣士・守り手・祈祷師・呪言師・怪盗の役が 記された札');
key('k_yakufuda2','第二幕の役札','拳法家・狩人・楽士・調合師の役が 記された札');
key('k_yakufuda3','第三幕の役札','刻読み・座長・影法師の役が 記された札');
key('k_yakufuda4','第四幕の役札','賭博師・推敲士の役が 記された札');
key('k_yakufuda5','終幕の役札','勇者の役が 記された札');
key('k_disguise','変装セット');key('k_ferry','渡し亀の乗船札');key('k_jean_letter','ジャンの手紙');
key('k_memo','グランデ日報 取材手帳','パティの取材メモ');key('k_theater_pass','劇場の通行証');key('k_tax_list','宿帳税の署名簿');
key('k_original_page','王の原典の頁');key('k_jail_keys','地下牢の鍵束');
for(let i=1;i<=8;i++)key('k_hiden'+i,'推敲師の秘伝帳 頁'+i,'推敲師の秘伝が 記された頁');
key('k_return_seal','差し戻し印');key('k_pokko_line','ポッコの没台詞');key('k_lisette_letter','リゼットの手紙');
key('k_airship_key','飛空劇場艇の鍵（ノクターン号）');key('k_page','続きの頁','物語の 続きが 書かれた頁');I.k_page.max=14;
key('k_red_brush','王家の赤筆');key('k_rough_notice','ラフの採用通知');
key('k_dominik_script','グランデ日報の原稿','盗まれた 記事の原稿');
key('k_casino_coin','ボツカジノのコイン','1枚20L相当。景品と交換できる');I.k_casino_coin.max=99999;

/* ================= equipment ================= */
const parseSock=s=>{let n=0;const links=[];let i=0;const ch=[...(s||'')];while(i<ch.length){if(ch[i]==='◎'&&ch[i+1]==='◎'){links.push([n,n+1]);n+=2;i+=2;}else if(ch[i]==='◎'||ch[i]==='○'){n++;i++;}else i++;}return{sockets:n,links};};
const MULT=[.3,.5,.8,1.2,2];
const MATS=[{whet1:1},{whet1:2},{whet2:2},{whet3:2},{whet3:2,seal_final:1}];
function forgeOf(price,stat,slot){const base=price||Math.max(100,stat*40);const f={upgradeCosts:MULT.map((m,i)=>({gold:Math.round(base*m/10)*10,mats:MATS[i]}))};
  if(slot==='acc')f.noSocket=true;else if(slot==='offhand'||slot==='head')f.maxSockets=3;return f;}
const RANGED=['bow','instrument','throw','whip'];
/* weapon row: [id, name, atk, hit, extra, sockets, price, desc]  extra: {el, onHit, stats, traits, ...} */
function W(cat,rows){for(const[id,name,atk,hit,x,sk,price,desc]of rows){const so=parseSock(sk);
  I[id]={name,type:'weapon',cat,atk,hit:hit||95,...so,price:price||0,desc:desc||'',ranged:RANGED.includes(cat)||undefined,twoHanded:cat==='greatsword'||undefined,
    forge:forgeOf(price,atk,'weapon'),...(x||{})};if(!price)I[id].noSell=true;}}
/* armor row: [id, name, def, mdef, eva, extra, sockets, price, desc] */
function A(cat,rows){const slot=D.equipCats[cat].slot;for(const[id,name,def,mdef,eva,x,sk,price,desc]of rows){const so=parseSock(sk);
  I[id]={name,type:'armor',cat,def,mdef,eva:eva||0,...so,price:price||0,desc:desc||'',forge:forgeOf(price,def,slot),...(x||{})};if(!price)I[id].noSell=true;}}

W('sword',[
 ['w_nameless','名もなき兵士の剣',6,95,{noThrow:true},'',0,'売却・投擲不可。聖剣の素体'],
 ['w_copper_sword','銅の剣',10,95,0,'○',120],['w_iron_sword','鉄の剣',16,95,0,'○',380],
 ['w_knight_sword','騎士剣',24,95,{stats:{vit:3}},'○○',1100,'体+3'],['w_stage_flame','炎の舞台剣',22,95,{el:'fire'},'○',1500,'炎属性'],
 ['w_silver_sword','白銀の剣',34,97,0,'◎◎',3200],['w_thunder_sword','雷鳴剣',38,95,{el:'bolt',traits:['chase:raikou']},'○○',0,'雷属性。ときどきライコウで追撃'],
 ['w_grid_sword','方眼の剣',46,95,{traits:['maxRoll']},'◎◎',4800,'ダメージの乱数が常に最大'],['w_musubi_sword','結びの剣',56,97,{el:'holy'},'◎◎○',9000,'光属性'],
 ['w_yohaku_sword','余白の剣',66,97,{el:'ink'},'◎◎○',0,'墨属性'],['w_crown_brave','聖剣クラウンブレイヴ',78,99,{el:'holy',stats:{str:10}},'◎◎◎◎',0,'光属性、力+10'],
 ['w_tsuzuki','聖剣ツヅキ',70,99,{el:['ink','holy'],traits:['pageAtk']},'◎◎◎◎',0,'墨＋光属性。続きの頁1枚につき攻+2'],
 ['w_guren_sword','紅蓮の舞台剣',60,95,{el:'fire',traits:['elUp:fire']},'◎◎○',0,'炎属性、炎魔法+20%'],
]);
W('greatsword',[
 ['w_wood_great','木の大剣',14,90,0,'○',300],['w_steel_great','鋼の大剣',26,90,0,'○○',1400],['w_iron_lump','鉄塊',40,80,{traits:['critUp']},'○○',3800,'会心+10%'],
 ['w_maou_great','魔王の大剣',50,90,{el:'dark'},'◎◎',0,'闇属性'],['w_finale_great','終幕の大剣',64,90,{immune:['doom']},'◎◎○',11000,'完結カウント無効'],
 ['w_kurogane','黒鉄の幕引き',82,92,{el:'dark',stats:{hp:500}},'◎◎◎◎',0,'闇属性、HP+500'],
]);
W('knife',[
 ['w_fruit_knife','果物ナイフ',7,99,0,'○',60],['w_dagger','ダガー',12,99,0,'○',250],['w_thief_knife','盗人の短刀',18,99,{traits:['stealPlus']},'○',900,'盗む成功率アップ'],
 ['w_poison_knife','毒の短剣',24,99,{onHit:{poison:15}},'○○',1300,'15%で毒'],['w_kagenui_knife','影縫いの短剣',32,99,{onHit:{stop:10}},'○○',2900,'10%で停止'],
 ['w_quick_knife','早業のナイフ',40,99,{stats:{agi:8}},'◎◎',5200,'速+8'],['w_sharpener','鉛筆削り',46,99,{traits:['preemptive']},'◎◎',0,'先制しやすい'],
 ['w_tsukikage','月影',58,89,{traits:['double']},'◎◎○',10500,'1回の攻撃で2回ヒット'],
 ['w_paperknife','骨董のペーパーナイフ',68,99,{onHit:{poison:5,blind:5,silence:5,sleep:5}},'◎◎○',0,'5%で毒・暗闇・沈黙・睡眠'],
]);
W('spear',[
 ['w_wood_spear','木の槍',9,95,0,'○',150],['w_iron_spear','鉄の槍',18,95,0,'○',700],['w_knight_spear','騎士の槍',28,95,{traits:['ignoreRow']},'○○',2000,'後列無視'],
 ['w_royal_spear','王家の長槍',36,97,{el:'holy',traits:['ignoreRow']},'◎◎',0,'光属性、後列無視'],['w_bolt_spear','稲妻の槍',48,95,{el:'bolt',traits:['ignoreRow']},'◎◎',6500,'雷属性、後列無視'],
 ['w_princess_spear','姫騎士の聖槍',62,97,{el:'holy',stats:{spr:10},traits:['ignoreRow']},'◎◎○',0,'光属性、後列無視、精+10'],
 ['w_oath_spear','誓いの槍',76,97,{traits:['ignoreRow','coverGuard']},'◎◎◎◎',0,'後列無視、かばう時の被ダメ減'],
]);
W('axe',[
 ['w_hatchet','薪割り斧',13,80,0,'○',200],['w_hammer','大槌',24,85,0,'○',1000],['w_suikou_hammer','推敲槌',34,85,{traits:['matDrop']},'○○',2600,'素材のドロップ率アップ'],
 ['w_uchikiri_axe','打ち切りの斧',50,80,{onHit:{ko:5}},'◎◎',0,'5%で即死（ボス無効）'],['w_kanna_hammer','カンナの大槌',66,85,{traits:['critUp5']},'◎◎○',12000,'会心+15%'],
 ['w_kouryou_hammer','校了の槌',82,88,{traits:['finisher']},'◎◎◎◎',0,'HP20%以下の敵に×2'],
]);
W('bow',[
 ['w_short_bow','短弓',8,90,0,'○',180],['w_hunter_bow','狩人の弓',16,92,0,'○',800],['w_sleep_bow','眠りの弓',24,92,{onHit:{sleep:20}},'○○',1800,'20%で睡眠'],
 ['w_mist_bow','霧の弓',32,92,{el:'water'},'○○',3000,'水属性'],['w_dragon_bow','竜骨の弓',44,92,{traits:['dragonKiller']},'◎◎',6000,'竜系へダメージ×2'],
 ['w_meteor_bow','流星の弓',56,95,{traits:['chase:hoshifuru']},'◎◎○',11000,'ときどきホシフルで追撃'],['w_fukusen_bow','伏線の弓',68,95,{traits:['echoHit']},'◎◎○',0,'2ターン後にもう一度当たる'],
]);
W('staff',[
 ['w_oak_staff','樫の杖',4,95,{stats:{mag:3}},'○',100,'魔+3'],['w_prayer_staff','祈りの杖',8,95,{stats:{mag:6}},'○',500,'魔+6'],
 ['w_spring_staff','春風の杖',12,95,{stats:{mag:10},traits:['healUp']},'○○',1600,'魔+10、回復量アップ'],['w_shiori_staff','栞の杖',16,95,{stats:{mag:14},traits:['mpSave:10']},'○○',0,'魔+14、時言のMP軽減'],
 ['w_cathedral_staff','聖堂の杖',20,95,{stats:{mag:18},el:'holy'},'◎◎',5400,'魔+18、光属性'],['w_blank_staff','白紙の杖',24,95,{stats:{mag:24},immune:['blank']},'◎◎○',9500,'魔+24、白紙化無効'],
 ['w_shiorigami_staff','栞神の杖',30,95,{stats:{mag:32},traits:['autoLife']},'◎◎◎◎',0,'魔+32、倒れた時に一度だけ復活'],
]);
W('rod',[
 ['w_branch_rod','枝のロッド',4,95,{stats:{mag:4}},'○',120,'魔+4'],['w_tinder_rod','火口のロッド',8,95,{stats:{mag:8},traits:['elUp:fire']},'○',700,'魔+8、炎魔法+20%'],
 ['w_icicle_rod','氷柱のロッド',8,95,{stats:{mag:8},traits:['elUp:ice']},'○',700,'魔+8、氷魔法+20%'],['w_rod_bolt','避雷針',8,95,{stats:{mag:8},traits:['elUp:bolt']},'○',700,'魔+8、雷魔法+20%'],
 ['w_ink_rod','インクのロッド',14,95,{stats:{mag:14},traits:['mpSave:15']},'○○',2200,'魔+14、消費MP-15%'],['w_court_rod','宮廷魔導杖',18,95,{stats:{mag:20}},'◎◎',4200,'魔+20'],
 ['w_suminagashi_rod','墨流しのロッド',22,95,{stats:{mag:26},traits:['elUp:ink']},'◎◎',0,'魔+26、墨魔法+30%'],['w_kari_rod','〈仮〉の杖',26,95,{stats:{mag:30},traits:['doubleCast']},'◎◎○',0,'魔+30、ときどき魔法が2回発動'],
 ['w_katari_rod','語部のロッド',30,95,{stats:{mag:38},traits:['magicCrit']},'◎◎◎◎',0,'魔+38、魔法が会心する'],
]);
W('fist',[
 ['w_cloth_gauntlet','布の手甲',8,99,0,'○',200],['w_iron_fist','鉄拳',18,99,0,'○',900],['w_tiger_claw','虎爪',28,99,{traits:['critUp5']},'○○',2400,'会心+5%'],
 ['w_hakkei_glove','発勁グローブ',38,99,{traits:['pierce']},'○○',4400,'ときどき防御無視'],['w_hyakuretsu_gauntlet','百烈手甲',50,99,{traits:['hyakuretsuUp']},'◎◎',0,'百烈拳の回数+2'],
 ['w_oni_hand','鬼の手',62,99,{traits:['drain']},'◎◎○',12000,'与ダメの一部を吸収'],['w_bare_master','素手の極み',75,99,{stats:{agi:10}},'◎◎◎◎',0,'速+10'],
]);
W('instrument',[
 ['w_wood_flute','木の笛',6,95,{stats:{mag:2}},'○',250,'魔+2'],['w_lute','リュート',14,95,{stats:{mag:5},traits:['songLong']},'○',1000,'魔+5、唄の効果が長い'],
 ['w_lullaby_harp','子守の竪琴',22,95,{stats:{mag:8},onHit:{sleep:15}},'○○',2300,'魔+8、攻撃時15%で睡眠'],['w_trumpet','劇場のラッパ',32,95,{stats:{mag:12}},'○○',3800,'魔+12'],
 ['w_requiem_cello','鎮魂のチェロ',42,95,{stats:{mag:16},traits:['undeadKiller']},'◎◎',0,'魔+16、アンデッドへ×2'],['w_opening_bell','開演の鐘',54,95,{stats:{mag:20},traits:['autoHaste']},'◎◎○',10000,'魔+20、戦闘開始時に加速'],
 ['w_endless_song','終わらない歌',66,95,{stats:{mag:26},traits:['songSilence']},'◎◎○',0,'魔+26、沈黙でも唄える'],
]);
W('throw',[
 ['w_paper_plane','紙飛行機',7,95,0,'○',80],['w_boomerang','ブーメラン',15,95,0,'○',600],['w_silver_tray','銀の盆',22,95,{stats:{vit:5}},'○○',1500,'防+5'],
 ['w_shuriken_mark','手裏剣型しおり',30,97,0,'○○',2700],['w_chakram','チャクラム',40,97,0,'◎◎',5000],['w_gougai_cutter','号外カッター',50,97,{stats:{mag:10}},'◎◎',0,'魔+10'],
 ['w_windmill','風車',62,97,{traits:['sweep']},'◎◎○',11500,'通常攻撃が敵全体（各0.5倍）'],
]);
W('brush',[
 ['w_pencil','鉛筆',6,99,0,'○',100],['w_dip_pen','つけペン',14,99,0,'○',600],['w_red_pen','赤ペン',24,99,{traits:['defShred']},'○○',1700,'ときどき防御を下げる'],
 ['w_fountain_pen','万年筆',34,99,{stats:{mag:5}},'○○',3400,'魔+5'],['w_drafting_pen','製図ペン',44,99,{traits:['rewriteLong']},'◎◎',6000,'書き換えの持続+1'],
 ['w_big_pencil','下書きの大鉛筆',44,99,0,'◎◎',0,'ラフの鉛筆'],['w_gold_quill','金の羽ペン',68,99,{stats:{mag:15}},'◎◎○',0,'魔+15、見出しの威力×1.5'],
 ['w_rough_pencil','ラフの完成鉛筆',74,99,{stats:{str:5,mag:5,vit:5,spr:5,agi:5,luck:5}},'◎◎◎◎',0,'全能力+5'],
]);
W('whip',[
 ['w_tamer_whip','調教の鞭',10,95,0,'○',400],['w_director_whip','座長の鞭',20,95,{traits:['summonUp10']},'○○',1800,'客演の威力+10%'],
 ['w_thorn_whip','茨の鞭',30,95,{onHit:{poison:20}},'○○',2800,'20%で毒'],['w_bolt_whip','雷鞭',42,95,{el:'bolt'},'◎◎',5600,'雷属性'],
 ['w_thousand_whip','千本鞭',54,95,{traits:['doubleChance']},'◎◎○',10500,'ときどき2回攻撃'],['w_applause_whip','喝采の鞭',66,97,{traits:['mpSave:10']},'◎◎○',0,'客演の消費MP-30%'],
]);

/* offhand: shields (盾) / bucklers (小盾) */
const SH=[
 ['s_potlid','鍋のふた','buckler',2,0,2,0,'○',50],['s_wood_shield','木の盾','shield',3,1,3,0,'○',120],['s_buckler','バックラー','buckler',5,2,4,0,'○',300],
 ['s_bronze_shield','青銅の盾','shield',7,2,5,0,'○',600],['s_leather_buckler','革の小盾','buckler',8,5,5,0,'○',900],['s_turtle_shield','亀甲の盾','shield',11,4,6,{resist:['water']},'○○',1400,'水半減'],
 ['s_knight_shield','騎士の盾','shield',15,6,7,0,'○○',2600],['s_silver_tray','銀のトレー','buckler',12,10,8,0,'○○',2400],['s_shiori_buckler','栞の小盾','buckler',15,12,8,{immune:['stop']},'◎◎',0,'停止無効'],
 ['s_royal_shield','王家の盾','shield',20,10,10,0,'◎◎',5800],['s_grid_buckler','方眼の小盾','buckler',20,16,10,{immune:['confuse']},'◎◎',5200,'混乱無効'],
 ['s_mirror_shield','鏡の盾','shield',25,15,10,{traits:['reflectChance']},'◎◎',9000,'ときどき魔法を反射'],['s_yohaku_buckler','余白の小盾','buckler',26,22,12,{immune:['blank']},'◎◎○',9500,'白紙化無効'],
 ['s_barrier_shield','結界の盾','shield',32,24,12,{stats:{spr:10}},'◎◎○',0,'魔防+10'],['s_unyielding','不屈の大盾','shield',40,20,8,{traits:['hp+10'],immune:['ko']},'◎◎◎◎',0,'HP+10%、即死無効'],
 ['s_legend_potlid','伝説の鍋のふた','buckler',40,40,20,{immune:['poison','sleep','silence','blind','confuse','berserk','stop','petrify','slow','blank','invert','doom']},'◎◎◎◎',0,'全状態異常無効'],
];
for(const[id,name,cat,def,mdef,eva,x,sk,price,desc]of SH)A(cat,[[id,name,def,mdef,eva,x,sk,price,desc]]);
/* head */
const HD=[
 ['h_soldier_cap','兵士Aの革兜','hat',2,1,{noRemoveLine:true},'',0,'主人公の 地味な兜'],['h_wool_hat','毛糸の帽子','hat',2,2,0,'○',80],['h_leather_helm','革の兜','helm',4,0,0,'○',200],
 ['h_flower_pin','花の髪飾り','hairpin',1,4,{stats:{spr:2}},'○',300,'精+2'],['h_iron_helm','鉄の兜','helm',7,1,0,'○',650],['h_feather_hat','羽根帽子','hat',6,5,{stats:{agi:2}},'○',900,'速+2'],
 ['h_deerstalker','鹿撃ち帽','hat',5,6,{stats:{luck:3}},'○',0,'運+3'],['h_knight_helm','騎士の兜','helm',11,3,0,'○○',1500],['h_witch_hat','魔女のとんがり帽','hat',6,10,{stats:{mag:3}},'○○',1800,'魔+3'],
 ['h_guard_helm','近衛の兜','helm',14,5,{immune:['blind']},'○○',2800,'暗闇無効'],['h_tiara','王女のティアラ','hairpin',8,14,{immune:['silence']},'◎◎',0,'沈黙無効'],
 ['h_silk_hat','シルクハット','hat',10,10,{traits:['teaUp']},'○○',3000,'執事のお茶が よく効く'],['h_grid_helm','方眼の兜','helm',18,6,{immune:['confuse']},'◎◎',4600,'混乱無効'],
 ['h_loop_helm','周回の兜','helm',20,8,{traits:['expUp']},'◎◎',0,'獲得EXPアップ'],['h_star_crown','星読みの冠','hairpin',12,20,{stats:{mag:5}},'◎◎',6000,'魔+5'],
 ['h_musubi_helm','結びの兜','helm',24,10,0,'◎◎○',8500],['h_yohaku_hat','余白の帽子','hat',18,18,{immune:['blank']},'◎◎',8000,'白紙化無効'],
 ['h_maou_horn','魔王の角飾り','hairpin',16,26,{stats:{mag:8}},'◎◎○',0,'魔+8'],['h_brave_helm','勇者の兜','helm',30,14,{immune:['doom']},'◎◎○',0,'完結カウント無効'],
 ['h_hundred_helm','百周目の兜','helm',32,16,{traits:['expUp','jpUp']},'◎◎○',0,'獲得EXP・JPアップ'],
 ['h_rat_crown','ネズミ王の冠','hat',8,8,{stats:{luck:5}},'○',0,'運+5'],
];
for(const[id,name,cat,def,mdef,x,sk,price,desc]of HD)A(cat,[[id,name,def,mdef,0,x,sk,price,desc]]);
/* body */
const BD=[
 ['b_soldier_vest','兵士Aの胴着','light',4,1,0,0,'○',0,'主人公の 地味な胴着'],['b_practice','練習着','costume',5,3,3,0,'○',150],['b_leather_armor','革の鎧','heavy',8,1,0,0,'○',300],
 ['b_travel_clothes','旅人の服','light',7,4,3,0,'○',280],['b_novice_robe','見習いのローブ','robe',4,8,2,{stats:{mag:2}},'○',350,'魔+2'],['b_chainmail','鎖かたびら','heavy',13,2,0,0,'○○',900],
 ['b_tailcoat','燕尾服','light',12,8,6,{stats:{agi:2}},'○○',0,'速+2'],['b_reporter_coat','記者のコート','light',10,8,5,0,'○',0],['b_knight_armor','騎士の鎧','heavy',20,4,0,0,'○○',2000],
 ['b_band_costume','楽団の衣装','costume',13,10,5,{traits:['songUp']},'○○',1900,'唄の効果アップ'],['b_sage_robe','賢者のローブ','robe',10,16,3,{stats:{mag:4}},'○○',2200,'魔+4'],
 ['b_fighter_gi','拳士の道着','light',16,6,8,{stats:{str:3}},'○○',2300,'力+3'],['b_villain_costume','悪役の衣装','costume',14,14,4,{traits:['spotGuard']},'◎◎',0,'スポットライト中、被ダメ減'],
 ['b_royal_light','王家の軽鎧','heavy',26,10,3,0,'◎◎',0],['b_mirage_robe','蜃気楼のローブ','robe',14,22,6,0,'◎◎',4500],['b_silver_armor','白銀の鎧','heavy',30,8,0,0,'◎◎',4800],
 ['b_shadow_garb','影の装束','light',22,12,15,0,'◎◎',4400],['b_grid_armor','方眼の鎧','heavy',36,12,0,{immune:['confuse']},'◎◎○',6800,'混乱無効'],
 ['b_draft_parka','下書きのパーカー','light',24,20,8,0,'◎◎',0],['b_lead_costume','主役の衣装','costume',30,30,10,{stats:{str:5,mag:5,vit:5,spr:5,agi:5,luck:5}},'◎◎○',0,'全能力+5'],
 ['b_musubi_armor','結びの鎧','heavy',44,14,0,0,'◎◎○',10500],['b_yohaku_robe','余白のローブ','robe',22,34,6,{immune:['blank'],traits:['mp+10']},'◎◎○',10000,'白紙化無効、MP+10%'],
 ['b_maou_dress','魔王のドレス','costume',34,40,8,{only:['milka'],absorb:['dark']},'◎◎◎',0,'ミルカ専用。闇吸収'],
 ['b_antique_tailcoat','骨董の燕尾服','light',36,30,14,{only:['honest']},'◎◎◎',0,'ホネスト専用'],
 ['b_brave_armor','勇者の鎧','heavy',52,22,2,{resist:['holy'],immune:['doom']},'◎◎◎◎',0,'光半減、完結カウント無効'],
 ['b_continue_cloak','続きの外套','light',44,40,12,{traits:['autoRegen']},'◎◎◎◎',0,'戦闘開始時から再生'],
];
for(const[id,name,cat,def,mdef,eva,x,sk,price,desc]of BD)A(cat,[[id,name,def,mdef,eva,x,sk,price,desc]]);
/* accessories */
const AC=[
 ['a_leather_band','革の腕輪',{def:3},150,'防+3'],['a_power_charm','力のお守り',{stats:{str:3}},600,'力+3'],['a_magic_charm','魔のお守り',{stats:{mag:3}},600,'魔+3'],
 ['a_poison_bell','毒除けの鈴',{immune:['poison']},400,'毒無効'],['a_swift_shoes','早足の靴',{stats:{agi:3}},900,'速+3'],['a_night_glasses','夜目の眼鏡',{immune:['blind']},800,'暗闇無効'],
 ['a_candy_case','のど飴ケース',{immune:['silence']},800,'沈黙無効'],['a_thief_gloves','盗人の手袋',{traits:['stealPlus']},0,'盗む成功率アップ'],['a_croc_belt','ワニ革の帯',{traits:['hp+10']},0,'HP+10%'],
 ['a_quiver','狩人の矢筒',{traits:['bowAtk']},0,'弓装備時の攻+10'],['a_alarm_clock','目覚まし時計',{immune:['sleep']},1200,'睡眠無効'],['a_guard_brooch','守りのブローチ',{traits:['autoProtect']},2500,'戦闘開始時に守護'],
 ['a_barrier_brooch','結界のブローチ',{traits:['autoShell']},2500,'戦闘開始時に結界'],['a_gale_cape','疾風のマント',{traits:['autoHaste']},0,'戦闘開始時に加速'],['a_knight_codex','騎士の写本',{traits:['cover']},0,'瀕死の仲間を自動でかばう'],
 ['a_goldmark','金の栞',{only:['shiori']},0,'しおり「ひらく」が1戦闘2回'],['a_star_pierce','星のピアス',{traits:['mp+15']},3500,'MP+15%'],['a_grid_ring','方眼の指輪',{immune:['confuse','berserk']},3000,'混乱・激昂無効'],
 ['a_debugger','デバッガーの眼鏡',{traits:['editorEye']},0,'敵のHPと弱点が分かる'],['a_reverse_ring','裏返しの指輪',{immune:['invert']},0,'反転状態無効'],['a_lucky_dice','幸運のサイコロ',{stats:{luck:30},traits:['slotUp']},0,'運+30'],
 ['a_ribbon_scrap','栞紐の切れ端',{immune:['doom']},0,'完結カウント無効'],['a_yohaku_charm','余白のお守り',{immune:['blank']},5000,'白紙化無効'],['a_life_bell','命の鈴',{traits:['autoLife']},8000,'1戦闘1回、自動で復活'],
 ['a_graffiti_horn','落書きの角',{absorb:['fire']},0,'炎吸収'],['a_gold_gloves','黄金の盗人手袋',{traits:['stealUp']},0,'盗む成功率アップ（大）'],['a_diamond_lamp','ダイヤの鉱夫ランプ',{traits:['preemptive','dropUp']},0,'先制しやすい・ドロップ率アップ'],
 ['a_mist_veil','霧のヴェール',{eva:15,absorb:['water']},0,'回避+15、水吸収'],['a_maou_draft','魔王の初期案',{stats:{str:15,mag:15,vit:15,spr:15,agi:15,luck:15}},0,'全能力+15'],
 ['a_bertrand_rules','ベルトランの規則書',{traits:['coverGuard']},0,'かばう時の被ダメ-50%'],['a_page_marker','続きの頁のしおり',{traits:['pageStats']},0,'続きの頁の枚数だけ 全能力アップ'],
];
for(const[id,name,x,price,desc]of AC){I[id]={name,type:'armor',cat:'acc',def:0,mdef:0,price,desc,forge:{noSocket:true,maxPlus:0},...x};if(!price)I[id].noSell=true;}

Object.assign(D.items,I);
})();
