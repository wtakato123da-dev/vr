/* data/main/db_enemies.js — 63 normal enemies (SYSTEMS.md §15), bosses (§16), groups and encounter tables (WORLD.md §2.5).
   Enemy ids = ASSETS ids lower-cased (e01…e63, b02…b17c, x01…x04); their monster sprite has the same id (artist: art_enemy*.js /
   art_boss*.js). White chapter-6 clones: e01_w…e63_w (Lv+16, drops 白紙片). Boss gimmicks beyond plain AI are left to the
   chapter builders through battle `events` (hooks noted per boss). */
(()=>{
const D=GAME.def,U=GAME.U;
const EL={'炎':'fire','氷':'ice','雷':'bolt','水':'water','風':'wind','地':'earth','光':'holy','闇':'dark','墨':'ink'};
const els=s=>s?s.split('').map(c=>EL[c]).filter(Boolean):[];
const E={};
/* row: id name lv hp mp atk def mag mdef agi exp gold jp ap | weak resist absorb immune | steal[normal,rare] drops[[item,rate]] | ai | extra */
function en(id,name,lv,hp,mp,atk,def,mag,mdef,agi,exp,gold,jp,ap,o={}){
  const steal=[];if(o.rare)steal.push({item:o.rare,rate:8});if(o.steal)steal.push({item:o.steal,rate:50});
  E[id]={name,sprite:id,lv,hp,mp,atk,def,mag,mdef,agi,exp,gold,jp,ap,weak:els(o.w),resist:els(o.r),absorb:els(o.a),nullify:els(o.n),
    immune:o.im||[],steal,drops:(o.d||[]).map(([item,rate])=>({item,rate})),ai:o.ai||[{use:'attack'}],counter:o.counter,status:o.st,undead:o.undead,
    attack:o.attack,traits:o.traits};
}
en('e01','ゴブリン三等兵',2,44,18,13,7,11,7,12,6,11,1,1,{steal:'m_script',rare:'i_bread',d:[['m_script',50],['w_wood_great',5]],ai:[{if:{hpBelow:25},chance:30,use:'flee',msg:'「やられた〜」'},{use:'attack'}]});
en('e02','ゆきだまスライム',2,26,18,11,7,11,7,12,4,7,1,1,{w:'炎',a:'氷',steal:'i_bread',d:[['m_board',30]],ai:[{if:{enemies:3},once:true,use:'e_gattai',target:'self'},{use:'attack'}]});
en('e03','ハリボテ狼',3,46,22,16,7,13,8,20,10,16,1,1,{w:'炎風',im:['poison'],steal:'m_board',d:[['m_board',50],['m_fang',10]],ai:[{chance:40,use:'e_bite12'},{use:'attack'}]});
en('e04','コウモリ傘',4,60,26,18,8,15,9,21,14,21,1,1,{w:'雷',r:'地',st:['float'],steal:'i_eyedrop',d:[['m_script',30]],ai:[{chance:25,use:'e_amayadori',target:'allyLowest'},{use:'attack'}]});
en('e05','赤字の雫',3,41,22,9,6,17,9,13,10,16,1,1,{w:'光',im:['berserk'],steal:'i_antidote',d:[['m_redink',20]],ai:[{chance:45,use:'e_akaire',target:'allAllies'},{use:'attack'}]});
en('e06','衣装ミミック',5,111,30,27,11,18,10,12,21,28,1,1,{w:'炎',im:['confuse'],steal:'b_practice',d:[['m_script',50],['b_practice',8]],ai:[{if:{turn:3},use:'e_shichaku'},{chance:30,use:'e_kisekae'},{use:'attack'}]});
en('e07','照明ウィスプ',5,65,30,13,8,23,13,15,19,28,1,1,{w:'闇',r:'光',im:['blind'],steal:'i_eyedrop',d:[['m_light',40]],ai:[{chance:35,use:'e_spot'},{chance:40,use:'e_hikari_s'},{use:'attack'}]});
en('e08','奈落ムカデ',6,112,34,24,12,20,12,16,24,35,2,1,{w:'氷',r:'地',im:['poison'],steal:'i_antidote',d:[['m_centipede',40]],ai:[{chance:40,use:'e_poisonbite'},{use:'attack'}]});
en('e09','大道具ゴーレム',7,188,38,26,22,22,10,12,36,44,2,1,{w:'炎',r:'雷',im:['poison','sleep','confuse'],steal:'whet1',d:[['m_board',60],['whet1',15]],ai:[{if:{turnEvery:2},use:'e_tenkan'},{use:'attack'}]});
en('e10','カボチャおばけ',6,79,34,14,9,26,14,16,24,35,2,1,{w:'炎',r:'氷',steal:'m_pumpkin',d:[['m_pumpkin',40]],ai:[{once:true,chance:30,use:'e_lantern'},{chance:55,use:'e_hinoko'},{use:'attack'}]});
en('e11','野良ボア',6,135,34,31,12,20,12,13,27,35,2,1,{w:'氷',steal:'m_fang',d:[['m_fang',50]],ai:[{chance:40,use:'e_tosshin'},{use:'attack'}]});
en('e12','栞狩り兵',7,134,38,26,14,22,13,17,30,44,2,1,{steal:'m_notebook',rare:'i_bread',d:[['m_notebook',40],['w_iron_sword',3]],ai:[{chance:35,use:'e_shiorioru',target:'leader'},{use:'attack'}]});
en('e13','番犬ハウンド',8,126,42,29,12,24,14,27,37,53,2,2,{w:'炎',steal:'m_fang',d:[['m_fang',50]],ai:[{once:true,chance:50,use:'e_tooboe'},{use:'attack'}]});
en('e14','カワウソ盗賊',8,126,42,29,12,24,14,27,37,53,2,2,{w:'雷',r:'水',steal:'m_otter',rare:'a_thief_gloves',d:[['m_otter',40]],ai:[{if:{turn:3},use:'flee',msg:'カワウソ盗賊は 逃げていった'},{chance:40,use:'e_kapparai'},{use:'attack'}]});
en('e15','ぬまガエル',9,183,46,31,17,27,16,19,44,64,2,2,{w:'雷',r:'水',im:['silence'],steal:'m_throat',d:[['m_throat',40]],ai:[{chance:35,use:'e_geko'},{use:'attack'}]});
en('e16','甲羅ナイト',10,294,50,34,29,29,14,14,63,75,2,2,{w:'雷',r:'水氷',im:['poison'],steal:'m_shell',rare:'s_turtle_shield',d:[['m_shell',50]],ai:[{chance:25,use:'e_kokoru'},{use:'attack'}],counter:[{if:{hit:'physical',cond:{js:()=>false}},use:'attack'}]});
en('e17','霧の乙女',11,191,54,37,16,38,26,21,61,88,2,2,{w:'炎光',a:'水',im:['sleep'],steal:'m_mist',d:[['m_mist',40]],ai:[{chance:25,use:'e_nemuri_all'},{chance:40,use:'e_uzushio'},{use:'attack'}]});
en('e18','王国弓兵',11,239,54,37,19,31,18,21,61,88,2,2,{steal:'m_notebook',rare:'a_quiver',d:[['m_notebook',40]],ai:[{chance:20,use:'e_kagenui'},{use:'e_bowshot'}]});
en('e19','火薬モグラ',12,162,58,33,21,34,20,22,42,61,3,2,{w:'水',r:'炎',steal:'m_powder',d:[['m_powder',50]],ai:[{if:{turn:3,notSelfStatus:'silence'},use:'e_jibaku'},{use:'attack'}]});
en('e20','ヒナ飛竜',13,242,62,42,18,36,21,34,79,116,3,2,{w:'雷氷',r:'風',st:['float'],steal:'m_scale',d:[['m_scale',30]],ai:[{chance:15,use:'e_oya'},{chance:40,use:'e_tsumuji'},{use:'attack'}]});
en('e21','徴税ゴーレム',14,471,66,44,38,38,18,17,106,131,3,2,{w:'雷',im:['poison','sleep'],steal:'m_taxseal',d:[['m_taxseal',50]],ai:[{chance:35,use:'e_choushuu'},{use:'attack'}]});
en('e22','ドブネズミ兵',12,162,58,33,21,34,20,22,42,61,3,2,{w:'炎',im:['poison'],steal:'m_mud',d:[['m_mud',40]],attack:{onHit:{poison:20}}});
en('e23','汚泥スライム',13,302,62,42,22,36,21,23,79,116,3,2,{w:'炎',a:'水',im:['poison'],steal:'m_mud',d:[['m_mud',50]],traits:['physHalf'],ai:[{chance:30,use:'e_dokugiri_all'},{use:'attack'}]});
en('e24','下水ワニ',14,404,66,58,24,38,22,19,97,131,3,2,{w:'雷',r:'水',steal:'m_fang',rare:'a_croc_belt',d:[['m_fang',50]],ai:[{chance:35,use:'e_kamikudaki'},{use:'attack'}]});
en('e25','捨て台本の亡霊',15,298,70,47,20,49,33,25,99,148,3,2,{w:'炎光',a:'闇',im:['ko','poison'],undead:true,steal:'m_breath',d:[['m_breath',40]],ai:[{chance:30,use:'e_shijima'},{chance:30,use:'e_botsuserifu'},{use:'attack'}]});
en('e26','インク蝙蝠',15,298,70,47,20,40,24,38,99,148,3,2,{w:'光',r:'闇',im:['blind'],st:['float'],steal:'m_inkcrystal',d:[['m_inkcrystal',40]],ai:[{chance:35,use:'e_inkusui'},{use:'attack'}]});
en('e27','鉱石ガニ',16,575,74,50,42,43,20,18,132,165,3,3,{w:'雷',r:'地',im:['poison'],steal:'m_gem',rare:'g_fire',d:[['m_gem',40]],ai:[{if:{hpBelow:50},once:true,use:'e_kokoru'},{chance:40,use:'e_hasamu'},{use:'attack'}]});
en('e28','原石ゴーレム',17,630,78,52,44,45,21,19,145,184,3,3,{w:'水',r:'地炎',im:['poison','sleep','confuse','petrify'],steal:'whet2',d:[['whet2',20],['m_gem',40]],ai:[{chance:40,use:'e_iwaotoshi'},{use:'attack'}]});
en('e29','墨溜まり',18,344,82,33,20,62,33,28,133,203,4,3,{w:'光',a:'墨',im:['blind'],steal:'m_inkdrop',d:[['m_inkdrop',40]],ai:[{chance:55,use:'e_suminagashi'},{use:'attack'}]});
en('e30','ひそひそキノコ',16,246,74,42,26,43,25,26,66,99,3,3,{w:'炎',im:['sleep'],steal:'m_spore',d:[['m_spore',50]],ai:[{chance:35,use:'e_houshi'},{use:'attack'}]});
en('e31','うわさ鳥',17,360,78,52,22,45,26,40,121,184,3,3,{w:'雷氷',r:'風',st:['float'],steal:'m_rumor',d:[['m_rumor',40]],ai:[{once:true,chance:30,use:'e_uwasa'},{chance:35,use:'e_ohire'},{use:'attack'}]});
en('e32','おしゃべり樹',19,749,86,57,49,50,23,20,174,224,4,3,{w:'炎',r:'地',a:'水',im:['sleep','confuse'],steal:'m_oldwood',d:[['m_oldwood',50]],ai:[{chance:40,use:'e_makushitate'},{use:'attack'}]});
en('e33','栞の番兵',19,535,86,57,31,50,29,29,145,224,4,3,{w:'炎',r:'光',steal:'m_shiori',d:[['m_shiori',40]],ai:[{chance:30,use:'e_orime'},{use:'attack'}]});
en('e34','しおり蛇',20,464,90,60,26,52,30,45,157,245,4,3,{w:'炎',im:['stop'],steal:'m_shiori',rare:'m_thread',d:[['m_thread',15]],ai:[{chance:30,use:'e_makitsuku'},{use:'attack'}]});
en('e35','索引ゴースト',21,502,94,63,27,65,44,31,170,268,4,3,{w:'光',r:'闇',im:['ko'],undead:true,steal:'m_breath',d:[['m_breath',40]],ai:[{if:{turn:1},use:'e_kagami_self'},{chance:40,use:'e_shijima'},{use:'attack'}]});
en('e36','写本騎士',22,811,98,85,35,57,33,26,202,291,4,3,{w:'炎雷',im:['confuse'],steal:'m_thread',rare:'a_knight_codex',d:[['m_thread',30]],ai:[{chance:35,use:'e_utsushi'},{use:'attack'}]});
en('e37','近衛兵',21,627,94,63,33,54,31,31,170,268,4,3,{steal:'m_notebook',rare:'h_guard_helm',d:[['m_notebook',40]],ai:[{chance:20,use:'e_cover',target:'allyLowest'},{use:'attack'}]});
en('e38','赤字インプ',22,540,98,65,28,57,33,48,183,291,4,3,{w:'光水',r:'炎',im:['berserk'],steal:'m_redink',d:[['m_redink',50]],ai:[{if:{hpBelow:30},chance:50,use:'flee'},{chance:30,use:'e_akaire_p'},{chance:25,use:'e_kakitashi',target:'allyLowest'},{use:'attack'}]});
en('e39','甲冑の中身',23,1017,102,68,58,59,27,23,237,316,4,3,{w:'雷',im:['poison','sleep','ko'],steal:'whet2',d:[['whet2',25]],traits:['physHalf'],ai:[{chance:35,use:'e_gashan'},{use:'attack'}]});
en('e40','宮廷魔導人形',24,545,106,42,26,80,42,34,211,341,5,4,{w:'雷',r:'炎氷',im:['confuse','sleep'],steal:'m_gear',d:[['m_gear',40]],ai:[{use:['e_kaen','e_hyouga','e_raikou']}]});
en('e41','ボツスライム',23,436,102,58,36,59,34,33,118,189,4,3,{steal:'m_eraser',d:[['m_eraser',50]]});
en('e42','ENEMY_024',24,778,106,70,38,61,35,34,211,341,5,4,{steal:'m_grid',d:[['m_grid',40]],ai:[{if:{turn:3},use:'e_shiyou'},{use:'e_kariatk'}]});
en('e43','ラクガキ竜',25,999,110,95,39,63,36,28,248,368,5,4,{w:'水',r:'炎',steal:'m_eraser',rare:'a_graffiti_horn',d:[['m_eraser',40]],ai:[{chance:40,use:'e_rakugaki'},{use:'attack'}]});
en('e44','設定崩壊獣',27,1135,118,102,42,68,39,30,282,424,5,4,{steal:'m_grid',d:[['m_grid',50]]});
en('e45','上書き霊',26,711,114,76,32,79,53,36,241,395,5,4,{w:'光',r:'闇',im:['ko'],undead:true,steal:'m_overwrite',d:[['m_overwrite',40]],ai:[{once:true,if:{allyHurt:40},use:'e_saveover',target:'allyLowest'},{chance:30,use:'e_owari'},{use:'attack'}]});
en('e46','消し忘れの宝箱',28,804,122,81,43,70,40,49,543,1359,5,4,{im:['poison','sleep','silence','blind','confuse','berserk','stop','petrify','slow','doom','ko'],steal:'m_overwrite',rare:'whet3',d:[['whet3',30]],ai:[{if:{turn:1},use:'e_futatoji'},{if:{turn:2},use:'flee',msg:'消し忘れの宝箱は 消えていった'},{use:'attack'}]});
en('e47','ループ騎士',29,1280,126,108,45,73,42,31,316,484,5,4,{w:'光',r:'闇',im:['stop'],steal:'m_overwrite',rare:'h_loop_helm',d:[['m_overwrite',40]],ai:[{seq:['attack','attack','e_tame','e_hyakkai']}]});
en('e48','終わりガモメ',30,904,130,86,37,75,43,60,304,515,6,4,{w:'雷',r:'風',st:['float'],steal:'m_blank',d:[['m_blank',40]],ai:[{if:{hpBelow:30},chance:30,use:'e_sayonara'},{chance:40,use:'e_tsutsuku'},{use:'attack'}]});
en('e49','結びクラゲ',31,836,134,53,33,100,53,41,321,548,6,4,{w:'雷地',a:'水',im:['stop'],steal:'m_blank',d:[['m_blank',40]],ai:[{chance:30,use:'e_shibire'},{chance:40,use:'e_uzushio'},{use:'attack'}]});
en('e50','伏線ガーゴイル',32,1766,138,91,78,80,36,29,405,581,6,5,{w:'雷',r:'地',im:['petrify'],steal:'m_foreshadow',d:[['m_foreshadow',40]],ai:[{if:{turn:1},use:'e_fukusen_hari'},{if:{turn:4},use:'e_fukusen_kaishu'},{use:'attack'}]});
en('e51','打ち切り鬼',33,1596,142,122,50,82,47,34,391,616,6,5,{w:'光',im:['ko'],steal:'m_foreshadow',rare:'w_uchikiri_axe',d:[['m_foreshadow',40]],ai:[{chance:25,use:'e_uchikiri'},{use:'attack'}],attack:{power:1.3}});
en('e52','どんでん返し蛙',34,1400,146,96,52,84,48,44,373,651,6,5,{w:'雷',r:'水',steal:'m_foreshadow',rare:'a_reverse_ring',d:[['m_foreshadow',40]],ai:[{chance:30,use:'e_donden'},{use:'attack'}]});
en('e53','白紙ナイト',35,1767,150,129,53,86,50,36,430,688,6,5,{w:'墨',r:'光',im:['blank'],steal:'m_blank',d:[['m_blank',50]],ai:[{chance:35,use:'e_hakushi'},{use:'attack'}]});
en('e54','余白の獣',36,1237,154,102,44,89,51,69,410,725,7,5,{w:'墨',steal:'m_blank',d:[['m_blank',50]],ai:[{chance:30,use:'e_yohaku'},{use:'attack'}],attack:{hits:2}});
en('e55','消しゴム巨人',38,2379,162,107,92,93,43,34,537,803,7,5,{w:'墨炎',im:['poison','sleep','stop'],steal:'m_blank',rare:'whet3',d:[['whet3',20]],traits:['physHalf'],ai:[{if:{turnEvery:3},use:'e_kesu'},{use:'attack'}]});
en('e56','あらすじワーム',39,1779,166,109,59,96,55,49,467,844,7,5,{w:'墨',steal:'m_blank',d:[['m_blank',40]],ai:[{if:{hpBelow:50},once:true,use:'e_youyaku'},{chance:30,use:'e_arasuji'},{use:'attack'}]});
en('e57','その他大勢',39,1067,166,93,59,96,55,49,280,506,7,5,{steal:'m_kan',d:[['m_kan',20]]});
en('e58','スタッフロール',40,1302,170,67,42,127,67,50,487,885,7,6,{w:'墨',r:'光闇',im:['ko'],steal:'m_kan',d:[['m_kan',30]],ai:[{if:{turn:1},use:'e_kagami_self'},{chance:60,use:'e_credit'},{use:'attack'}]});
en('e59','エンドカード',42,2839,178,117,100,103,47,36,633,971,8,6,{w:'墨',r:'炎氷雷水風地光闇',im:['ko','stop'],steal:'m_kan',rare:'seal_final',d:[['seal_final',10]],ai:[{if:{turnEvery:3},use:'e_theend'},{use:'attack'}]});
en('e60','没ドラゴン',48,3088,202,173,71,116,66,46,722,1253,9,7,{w:'墨',r:'炎氷雷',im:['ko','petrify'],steal:'m_dragonscale',d:[['m_dragonscale',30]],ai:[{chance:30,use:'e_botsubreath'},{chance:20,use:'e_botsu'},{use:'attack'}]});
en('e61','NULL',50,2216,210,138,59,145,97,60,702,1355,9,7,{n:'炎氷雷水風地光闇',im:['poison','sleep','silence','blind','confuse','berserk','stop','petrify','slow','doom','ko'],undead:true,steal:'m_null',d:[['m_null',30]],ai:[{if:{turnEvery:3},use:'e_nurupo'},{use:'attack'}]});
en('e62','白紙の染み',28,603,122,69,43,70,40,38,163,272,5,4,{w:'墨炎',steal:'m_blank',d:[['m_blank',30]],ai:[{chance:35,use:'e_nijimu'},{use:'attack'}]});
en('e63','しみ食い',30,1130,130,86,46,75,43,40,304,515,6,4,{w:'墨',steal:'m_blank',d:[['m_blank',40]],ai:[{if:{hpBelow:50},once:true,use:'e_call_stain'},{chance:30,use:'e_kuu'},{use:'attack'}]});
/* white clones (chapter 6 revisits): Lv+16, name prefix 白い, drops 白紙片 */
for(let i=1;i<=40;i++){const id='e'+String(i).padStart(2,'0');const b=E[id];const sc=1+16*.12;
  E[id+'_w']={...b,name:'白い'+b.name,sprite:id,lv:b.lv+16,hp:Math.round(b.hp*sc*1.3),atk:Math.round(b.atk*sc),def:Math.round(b.def*sc),mag:Math.round(b.mag*sc),
    mdef:Math.round(b.mdef*sc),agi:Math.round(b.agi*1.2),exp:Math.round(b.exp*3),gold:Math.round(b.gold*2),jp:b.jp+3,ap:b.ap+2,weak:[...b.weak,'ink'],
    drops:[{item:'m_blank',rate:40}],steal:[{item:'m_blank',rate:50}]};}

/* ================= bosses (§16) ================= */
const BIMM=['stop','petrify','confuse','doom','ko','sleep'];
function boss(id,name,lv,hp,atk,def,mag,mdef,agi,rew,o={}){
  E[id]={name,sprite:o.sprite||id,lv,hp,mp:9999,atk,def,mag,mdef,agi,exp:rew[0],jp:rew[1],ap:rew[2],gold:rew[3],boss:true,
    weak:els(o.w),resist:els(o.r),absorb:els(o.a),nullify:els(o.n),immune:o.im||BIMM,steal:o.steal||[],drops:o.drops||[],ai:o.ai||[{use:'attack'}],
    phases:o.phases,counter:o.counter,status:o.st,undead:o.undead};
}
boss('b01','暗黒魔王ヴァルゴルド',99,30000,300,200,300,200,60,[0,0,0,0],{ai:[{if:{turnEvery:3},use:'b_yami_tamaza'},{chance:40,use:'b_nageki'},{use:'b_akiru'}]});
boss('b02','ハリボテ大魔像',4,380,22,12,18,11,15,[60,8,4,120],{w:'炎',r:'雷',ai:[{if:{turnEvery:2},use:'b_kakiwari'},{use:'b_punch'}],
  phases:[{hpBelow:50,sprite:'b02_rage',name:'ハリボテ大魔像（暴走）',stats:{atk:33},say:['ゴ……ゴゴ……！']}]});
boss('b03','楽屋番ガマ親分',9,1400,38,20,32,19,21,[420,30,10,600],{w:'氷',drops:[{item:'g_volca',rate:0}],
  ai:[{once:true,use:'b_gofun'},{chance:35,use:'b_shitamuchi'},{if:{turnEvery:3},use:'b_gamaabura'},{use:'attack'}],
  phases:[{hpBelow:50,say:['ぐえっ……背中が……！'],event:[{addEnemy:'b03b'}]}]});
boss('b03b','赤字',9,300,38,20,32,19,21,[0,0,0,0],{w:'光',ai:[{use:'b_akaire_gama',target:'allAllies'}]});
boss('b04','栞狩り隊長ベルトラン',10,1200,41,22,35,20,22,[500,35,12,800],{drops:[{item:'h_iron_helm',rate:100}],
  ai:[{if:{hpBelow:20},use:'nothing',msg:'規則第十二条：負傷時は撤退！'},{chance:30,use:'b_kisoku7',target:'allAllies'},{chance:50,use:'b_kisoku3'},{use:'attack'}]});
boss('b04b','栞砕き機ハンマー1号',10,900,41,22,35,20,22,[0,0,0,0],{w:'雷水',ai:[{use:'b_uchikomi'}]});
boss('b05','ドブネズミ大王',15,3200,56,30,49,28,28,[1300,45,15,1500],{w:'炎',r:'',im:[...BIMM,'poison'],steal:[{item:'h_rat_crown',rate:8},{item:'k_dominik_script',rate:50}],drops:[{item:'g_drain',rate:100}],
  ai:[{if:{turnEvery:3},use:'b_kobun'},{chance:40,use:'b_shinbun'},{chance:40,use:'b_kushami'},{use:'attack'}],phases:[{hpBelow:30,say:['新聞の山に 隠れたぞ！'],ai:[{once:true,use:'b_kakureru'},{chance:50,use:'b_shinbun'},{use:'b_kushami'}]}]});
boss('b06','替え玉魔王ニセルカ',16,3600,60,32,51,30,29,[1500,50,16,2000],{w:'光',drops:[{item:'b_villain_costume',rate:100}],ai:[{seq:['b_soreppoi','b_daihon','b_appeal','b_maoppoi']}]});
boss('b07','勇者レオン',99,9999,122,65,107,61,51,[0,0,0,0],{sprite:'b07',ai:[{if:{turnAfter:8},use:'b_shuukai_ichigeki'},{chance:30,use:'b_kouritsu'},{use:'b_sakutto'}]});
boss('b08','栞の番人ブックエンド（右）',21,4200,75,40,65,38,34,[2000,35,11,1750],{w:'炎',ai:[{chance:35,use:'b_shioribasami'},{chance:40,use:'b_hondana'},{use:'attack'}]});
boss('b08b','栞の番人ブックエンド（左）',21,4200,75,40,65,38,34,[2000,35,11,1750],{w:'炎雷',ai:[{if:{allyHurt:50},chance:50,use:'b_zousho',target:'allyLowest'},{chance:30,use:'b_sakuin'},{use:'e_raikou'}]});
boss('b09','近衛騎士団長ガロン',23,6500,81,43,71,41,36,[5200,80,25,4000],{drops:[{item:'h_knight_helm',rate:100}],
  ai:[{seq:['b_senpuu','b_chuugi','b_ikkatsu','b_garon_atk']}],counter:[{if:{hit:'physical',cond:{js:(G,c)=>false}},use:'attack',target:'attacker'}]});
boss('b10','征服王オーギュスト',24,5000,84,45,73,42,37,[0,0,0,0],{ai:[{chance:30,use:'b_hirefuse'},{chance:25,use:'b_akaichoku'},{use:'b_oushaku'}]});
boss('b10b','赤字の大蛇',24,9000,84,45,73,42,37,[7000,100,30,6000],{a:'炎氷雷水風地光闇墨',drops:[{item:'i_fruit_str',rate:100}],ai:[{seq:['b_honryuu','b_kakikae','b_tensaku','b_seifuku']}]});
boss('b11','没モンスター ボツゴン',26,8000,91,48,79,45,40,[6500,90,28,2400],{w:'水',drops:[{item:'g_mosso',rate:100}],ai:[{chance:50,use:'e_rakugaki'},{use:'attack'}],
  phases:[{hpBelow:66,sprite:'b11_b',name:'ボツゴン（案B）',weak:['bolt'],ai:[{use:'b_tsutsuku3'}]},{hpBelow:33,sprite:'b11_c',name:'ボツゴン（案C）',weak:['water','bolt'],ai:[{chance:60,use:'b_botsubeam'},{use:'attack'}]}]});
boss('b12','セーブデータ・レギオン',29,14000,100,54,87,50,43,[11000,120,35,0],{w:'光',r:'闇',drops:[{item:'k_return_seal',rate:100}],
  ai:[{if:{turnEvery:3},use:'b_saved',target:'self'},{if:{hpBelow:33},chance:40,use:'b_zenshoukyo'},{chance:25,use:'b_summon_ghost'},{use:'b_uwagaki'}],
  phases:[{hpBelow:66,heal:20,say:['ロードしました']},{hpBelow:33,heal:20,say:['ロードしました']}]});
boss('b13','カーテンフォール',32,15000,109,59,96,55,46,[13000,120,35,0],{w:'炎',drops:[{item:'g_kurokage',rate:100}],
  ai:[{if:{turnEvery:4},use:'b_makuai'},{chance:35,use:'b_anten'},{use:'b_makugaoriru'}],phases:[{hpBelow:5,heal:30,say:['カーテンコール！']}]});
boss('b14','姫騎士リゼット',33,16000,113,60,98,56,47,[14000,130,40,0],{sprite:'b14',drops:[{item:'w_princess_spear',rate:100},{item:'a_ribbon_scrap',rate:100}],
  ai:[{if:{turnEvery:3},use:'b_oumei'},{chance:25,use:'b_seisou',say:'槍を構えた！'},{chance:20,use:'b_oukenotate'},{chance:15,use:'b_chikai',say:'……守るって、決めたのに'},{use:'attack'}],
  phases:[{hpBelow:30,say:['ごめんなさい'],ai:[{chance:50,use:'b_hime'},{use:'attack'}]}]});
boss('b15','勇者カイト',36,24000,122,65,107,61,51,[20000,150,45,0],{sprite:'b15',w:'闇',a:'光',
  ai:[{if:{hpBelow:60},once:true,use:'b_kaifuku'},{chance:25,use:'b_saitekikai',target:'lowestHp'},{chance:20,use:'b_seinaru'},{use:'b_yuushanoken'}],
  phases:[{hpBelow:50,sprite:'b15_broken',say:['……は？ うそだろ'],stats:{agi:66},ai:[{if:{turnEvery:4},use:'b_seikenkaihou'},{chance:35,use:'b_yarinaoshi'},{use:['b_yuushanoken','b_saitekikai']}]}]});
boss('b16','ネタバレ獣スポイラー',38,22000,128,69,112,64,53,[22000,150,45,0],{w:'墨',drops:[{item:'w_yohaku_sword',rate:100}],
  ai:[{chance:30,use:'b_netabare'},{chance:30,use:'b_ketsumatsu'},{use:'b_sakiyomi'}]});
boss('b17a','ナレーター',42,26000,141,75,123,70,57,[0,0,0,0],{r:'光闇',ai:[{if:{turnEvery:4},use:'b_katsuai'},{chance:25,use:'b_jinobun'},{chance:20,use:'b_suikou'},{use:'b_arasuji'}]});
boss('b17b','エンドロール',42,36000,141,75,123,70,57,[0,0,0,0],{w:'墨',ai:[{if:{turnEvery:3},use:'b_thanks'},{chance:25,use:'b_staff'},{use:'b_cast'}]});
boss('b17c','完',43,45000,144,77,126,72,58,[0,0,0,0],{w:'墨',r:'炎氷雷水風地光闇',ai:[{chance:30,use:'b_yohaku'},{chance:25,use:'b_tojiru'},{use:'b_kanketsu'}]});
boss('x01','ゴールデンカワウソ',18,5000,66,35,57,33,31,[3000,50,20,5000],{w:'雷',drops:[{item:'a_gold_gloves',rate:100}],ai:[{if:{turn:3},use:'flee',msg:'ゴールデンカワウソは 逃げ出した！'},{chance:40,use:'e_kapparai'},{use:'attack'}]});
boss('x02','ダイヤモグラ',24,9000,84,135,73,42,37,[6000,80,30,0],{w:'水',drops:[{item:'a_diamond_lamp',rate:100},{item:'seal_final',rate:100}],ai:[{if:{turnEvery:2},use:'b_horisusumu'},{use:'b_dandan'}]});
boss('x03','霧の女王',34,18000,116,62,101,58,48,[15000,130,40,0],{w:'炎風',drops:[{item:'a_mist_veil',rate:100}],ai:[{chance:25,use:'b_kirigakure'},{chance:30,use:'e_nemuri_all'},{use:'b_ootsunami'}]});
boss('x04','ボツ魔王ヴァルゴルド（初期案）',60,120000,246,123,216,115,91,[60000,200,100,0],{r:'炎氷雷水風地光闇',im:['poison','sleep','silence','blind','confuse','berserk','stop','petrify','slow','doom','ko'],drops:[{item:'a_maou_draft',rate:100}],
  ai:[{use:'b_kikakusho'}],phases:[{hpBelow:75,sprite:'x04_2',name:'ボツ魔王（ラフ画）',ai:[{use:'b_rafuga'}]},{hpBelow:50,sprite:'x04_3',name:'ボツ魔王（設定資料）',ai:[{chance:50,use:'b_settei'},{use:'b_rafuga'}]},{hpBelow:25,sprite:'x04_4',name:'ボツ魔王（没）',ai:[{if:{turnEvery:5},use:'b_zenbotsu'},{chance:30,use:'e_botsu'},{use:'b_rafuga'}]}]});
Object.assign(D.enemies,E);

/* ================= groups ================= */
const GR={};const gid=[];
const grp=(list)=>{const id='g_'+list.join('_');if(!GR[id])GR[id]={enemies:list.flatMap(x=>{const m=/^(\w+?)x(\d)$/.exec(x);return m?Array(+m[2]).fill(m[1]):[x];})};return id;};
/* encounter table spec: [[ 'e01x2', w ], [ 'e01+e03', w ]] */
const tbl=(id,rate,bg,rows,music,lv)=>{D.encounters[id]={rate,bg,music,lv,groups:rows.map(([s,w,cond])=>{const g=grp(s.split('+'));return cond?{g,w,if:cond}:[g,w];})};};
tbl('enc_f1',40,'snow',[['e01x2',30],['e02x3',20],['e01+e03',20],['e04x2',15],['e03x2',10],['e05+e01',5]]);
tbl('enc_f2',40,'field',[['e10x2',25],['e11',20],['e10+e11',20],['e13x2',15],['e12x2',20,'f_c1_hunters'],['e10x3',20,'!f_c1_hunters']]);
tbl('enc_f3',40,'field',[['e14x2',25],['e15x3',20],['e16+e15',20],['e17x2',20],['e14+e16',15]]);
tbl('enc_f4',40,'field',[['e18x2+e12',20],['e19x3',20],['e20x2',20],['e21',15],['e13x2+e18',15],['e38x2',10,{var:'chapter',eq:3}],['e12x3',10,{var:'chapter',lte:2}]]);
tbl('enc_f5',40,'field',[['e26x3',30],['e28',25],['e20x2',25],['e26x2+e20',20]]);
tbl('enc_f6',32,'forest',[['e30x4',25],['e31x2',25],['e32',20],['e30x2+e31',20],['e32+e30x2',10]]);
tbl('enc_f7',40,'field',[['e48x3',35],['e49x2',35],['e48x2+e49',30]]);
tbl('enc_w5',36,'blank',[['e62x5',30],['e63x2',30],['e48x2+e63',20],['e53',20]]);
tbl('enc_f8',40,'blank',[['e54x2',30],['e55',20],['e56x2',20],['e54+e56',15],['e53x2',15]]);
tbl('enc_d1',28,'castle',[['e01',30],['e02x2',30],['e01x2',25],['e05',15]],'bgm23');
tbl('enc_d2',28,'cave',[['e06',15],['e07x2',25],['e08x3',25],['e09',15],['e07+e08',20]]);
tbl('enc_d3',28,'dungeon',[['e22x5',25],['e23x2',25],['e24',20],['e25x2',15],['e22x3+e24',15]]);
tbl('enc_d4',28,'cave',[['e26x3',20],['e27x2',25],['e28',20],['e29x2',20],['e27+e29',15]]);
tbl('enc_d5',28,'dungeon',[['e33x3',25],['e34x2',25],['e35',20],['e36',15],['e33x2+e35',15]]);
tbl('enc_d6',28,'castle',[['e37x3',25],['e38x2',20],['e39',20],['e40',15],['e37x2+e40',20]]);
tbl('enc_d7',28,'castle',[['e50',20],['e51x2',20],['e52x2',20],['e53',20],['e50+e52',20]]);
tbl('enc_d8',28,'endroll',[['e57x6',30],['e58x2',25],['e59',20],['e58+e59',25]]);
tbl('enc_o1',36,'graph',[['e41x4',25],['e42x2',25],['e43',20],['e44',15],['e41x2+e42',15]]);
tbl('enc_o2',28,'graph',[['e45x2',30],['e47',25],['e45+e47',25],['e46',10],['e42x2+e45',10]]);
tbl('enc_o3',28,'void',[['e60',40],['e61',30],['e60+e61',30]]);
/* white revisits (chapter 6) */
tbl('enc_d1_w',28,'castle',[['e01_wx2',50],['e02_wx2',30],['e05_w',20]]);
tbl('enc_d2_w',28,'cave',[['e06_w',30],['e07_wx2',35],['e08_wx2',35]]);
tbl('enc_d3_w',28,'dungeon',[['e22_wx3',40],['e23_wx2',30],['e24_w',30]]);
tbl('enc_d5_w',28,'dungeon',[['e33_wx2',30],['e34_wx2',30],['e35_w',20],['e36_w',20]]);
tbl('enc_d6_w',28,'castle',[['e37_wx2',30],['e38_wx2',25],['e39_w',25],['e40_w',20]]);
tbl('enc_sea',0,'sea',[['e15x2',1]]);
/* boss groups */
Object.assign(GR,{
  gb_b01:{enemies:['b01'],boss:true,noFlee:true,music:'bgm03',bg:'castle'},
  gb_b02:{enemies:['b02'],boss:true,noFlee:true,music:'bgm25',bg:'theater'},
  gb_b03:{enemies:['b03'],boss:true,noFlee:true,music:'bgm25',bg:'cave'},
  gb_b04:{enemies:['b04','b04b'],boss:true,noFlee:true,music:'bgm25',bg:'town'},
  gb_b05:{enemies:['b05',{id:'e22'}],boss:true,noFlee:true,music:'bgm25',bg:'dungeon'},
  gb_b06:{enemies:['b06'],boss:true,noFlee:true,music:'bgm25',bg:'theater'},
  gb_b07:{enemies:['b07'],boss:true,noFlee:true,music:'bgm26',bg:'theater'},
  gb_b08:{enemies:['b08','b08b'],boss:true,noFlee:true,music:'bgm25',bg:'dungeon'},
  gb_b09:{enemies:['b09','e38','e38'],boss:true,noFlee:true,music:'bgm25',bg:'castle'},
  gb_b10:{enemies:['b10'],boss:true,noFlee:true,music:'bgm27',bg:'castle'},
  gb_b10b:{enemies:['b10b'],boss:true,noFlee:true,music:'bgm27',bg:'castle'},
  gb_b11:{enemies:['b11'],boss:true,noFlee:true,music:'bgm25',bg:'graph'},
  gb_b12:{enemies:['b12'],boss:true,noFlee:true,music:'bgm25',bg:'graph'},
  gb_b13:{enemies:['b13'],boss:true,noFlee:true,music:'bgm25',bg:'castle'},
  gb_b14:{enemies:['b14'],boss:true,noFlee:true,music:'bgm25',bg:'castle'},
  gb_b15:{enemies:['b15'],boss:true,noFlee:true,music:'bgm26',bg:'castle'},
  gb_b16:{enemies:['b16'],boss:true,noFlee:true,music:'bgm25',bg:'void'},
  gb_b17a:{enemies:['b17a'],boss:true,noFlee:true,music:'bgm28',bg:'void'},
  gb_b17b:{enemies:['b17b'],boss:true,noFlee:true,music:'bgm29',bg:'endroll'},
  gb_b17c:{enemies:['b17c'],boss:true,noFlee:true,music:'bgm29',bg:'void'},
  gb_x01:{enemies:['x01'],boss:true,music:'bgm25',bg:'field'},
  gb_x02:{enemies:['x02'],boss:true,noFlee:true,music:'bgm25',bg:'cave'},
  gb_x03:{enemies:['x03'],boss:true,noFlee:true,music:'bgm25',bg:'sea'},
  gb_x04:{enemies:['x04'],boss:true,noFlee:true,music:'bgm43',bg:'void'},
  g_tutorial:{enemies:['e01'],noFlee:true,bg:'castle'},
  g_mimic_chest:{enemies:['e06'],bg:'cave'},
});
Object.assign(D.groups,GR);
D.vehicles.boat=Object.assign(D.vehicles.boat||{},{name:'オカメさん',sprite:'okame',music:'bgm07',speed:1.25,on:'boat',enc:false});
D.vehicles.airship=Object.assign(D.vehicles.airship||{},{name:'ノクターン号',sprite:'airship',music:'bgm40',speed:2.4,fly:true});
})();
