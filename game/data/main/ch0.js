/* data/main/ch0.js — PROLOGUE「百回目の最終決戦」 (design: design/chapters/ch0_prologue.md).
   Story events, map patches, battles, rewards and castle NPC lines for chapter 0. Presentation helpers (title scene,
   crawl, staff roll, crash screen, cinematic overlay, narration window…) live in ch0_art.js (GAME.ch0).
   Hand-off to chapter 1: flag f_p_done, var chapter = 1, player on world_main (31,5) in front of the castle. */
(()=>{
const G=GAME,D=G.def,U=G.U;
const C0=()=>G.ch0;

/* ================================================================ speakers / helpers */
const HERO='@leon',LIS='@lisette_p',GAR='@garon_p',MIL='@milka',HON='@honest',PL='@shiori';
const VAL='ヴァルゴルド',POK='ポッコ',SYS='システム';
const S=(who,text,face)=>face===undefined?{say:text,who}:{say:text,who,face};
const think=(text,who)=>who?{say:text,who,face:'shiori',color:'#b8b8cc'}:{say:text,color:'#b8b8cc'};
const top=(who,text,face)=>({say:text,who,face,pos:'top'});
/* party members step out of the leader for a cutscene and merge back afterwards (SNES style) */
const out=(spec)=>({js:async(G)=>{const p=G.field.pl;const ps=[];
  for(const[id,sprite,dx,dy,dir]of spec){await G.ev.one({spawn:{id,sprite,x:p.x,y:p.y,dir:p.dir,solid:false}},{});ps.push(G.ev.one({move:id,path:[[p.x+dx,p.y+dy]],speed:5,face:dir||p.dir},{}));}
  await Promise.all(ps);}});
const back=(ids)=>({js:async(G)=>{const p=G.field.pl;await Promise.all(ids.map(id=>G.ev.one({move:id,path:[[p.x,p.y]],speed:5},{})));for(const id of ids)await G.ev.one({remove:id,persist:false},{});}});
const scr=(tx,ty)=>{const[cx,cy]=G.field.camera();return[tx*32-cx+16,ty*32-cy+16];};
const cover=(c,a)=>({js:()=>C0().cover(c,a)});
const uncover=(t)=>({js:()=>C0().uncover(t)});

/* ================================================================ data: prologue-only items / enemies / commands */
D.items.w_garon_great={...D.items.w_iron_lump,name:'ガロンの大剣',price:0,desc:'騎士ガロンの 愛用の大剣'};
D.chars.garon_p.equip={...D.chars.garon_p.equip,weapon:'w_garon_great'};
D.chars.leon.commands=['p_hissatsu'];
D.commands.p_hissatsu={name:'ひっさつ',kind:'skill',skill:'p_hissatsu'};
D.skills.p_hissatsu={name:'ひっさつ',target:'enemy',fx:'holy',fxTime:.5,sfx:'holy',screen:'beam',magic:false,desc:'勇者の 必殺の一撃',
  effect:async(u,t,sk,B)=>{
    await G.ui.say({text:'これで、終わりだ！',who:u.name,face:'kaito_lv99_serious',pos:'top'});
    G.sfx('p_shakin');G.fx.flash('#ffffff',.7);await U.waitSec(.35);G.sfx('crit');G.fx.shake(.5,9);
    t.hp=Math.max(1,t.hp-99999);t.flash=.6;t.shake=.6;B.pops.push({x:t.x,y:t.y-20,txt:'99999',col:'#ffe060',t:0});await U.waitSec(.5);}};
/* B01 (fake): huge internal HP; the kill is scripted by battle events (SYSTEMS.md §16 B01) */
D.enemies.p_b01={...D.enemies.b01,hp:9999999,name:'暗黒魔王ヴァルゴルド',immune:['stop','petrify','confuse','doom','ko','sleep','poison','slow','blind','silence','berserk']};
/* E01 as the tutorial partner (no fleeing, gentle) */
D.enemies.p_pokko={...D.enemies.e01,name:'ポッコ',exp:6,gold:11,drops:[],steal:[],ai:[{chance:30,use:'nothing',msg:'ポッコは 木の剣を 構えなおした'},{use:'attack'}]};
/* B02: red-ink runaway at 50 % — attack +50 % (phase stats) and takes more damage */
if(D.enemies.b02&&D.enemies.b02.phases&&D.enemies.b02.phases[0]){
  D.enemies.b02.phases[0].say=[{text:'ゴ……ゴゴ……！',who:'大魔像'}];
  D.enemies.b02.phases[0].event=[{battleMsg:'赤インクが 暴れだした！ 守りが もろくなった！',time:1.4},{js:(G)=>{const e=G.battle.B&&G.battle.B.enemies.find(x=>x.id==='b02');if(e){e.status.exposed={t:Infinity,perm:true};e.status.armorDown={t:Infinity,perm:true};}}}];
}
/* D1 encounter tables: 赤字の雫 (E05) only around the prop warehouse (P-13) */
D.encounters.enc_p_d1={rate:28,bg:'castle',music:'bgm23',groups:[['g_e01',35],['g_e02_e02',35],['g_e01_e01',30]]};
D.encounters.enc_p_d1_red={rate:24,bg:'castle',music:'bgm23',groups:[['g_e01',20],['g_e02_e02',20],['g_e01_e01',15],['g_p_e05',30],['g_p_e05_e01',15]]};
Object.assign(D.groups,{g_e01:D.groups.g_e01||{enemies:['e01']},g_e02_e02:D.groups.g_e02_e02||{enemies:['e02','e02']},g_e01_e01:D.groups.g_e01_e01||{enemies:['e01','e01']},
  g_p_e05:{enemies:['e05']},g_p_e05_e01:{enemies:['e05','e01']}});

/* scripted-battle damage: in the fake final battle every hero hit shows 9999 */
const fake99=()=>G.battle.B&&G.battle.B.opts&&G.battle.B.opts.fake99;
const _pd=D.rules.physDamage,_md=D.rules.magDamage;
D.rules.physDamage=function(a,t,o){if(fake99()&&a.side==='hero')return 9999;return(_pd||G.rules.physDamage).call(this,a,t,o);};
D.rules.magDamage=function(a,t,sk,o){if(fake99()&&a.side==='hero')return 9999;return(_md||G.rules.magDamage).call(this,a,t,sk,o);};

/* ================================================================ M08 / M09 (SYSTEMS.md §12): the protagonist's line on save / game over */
D.text.p_saveLines=D.text.p_saveLines||{0:['よし、覚えた','なんか懐かしい感覚','セーブ中は息止めてる'],1:['よし、覚えた','なんか懐かしい感覚','セーブ中は息止めてる']};
D.text.p_gameOverLines=D.text.p_gameOverLines||{0:'大丈夫、俺が覚えてる。栞から、やり直そう',1:'大丈夫、俺が覚えてる。栞から、やり直そう'};
const hasPlayer=()=>G.state&&G.state.roster.includes('shiori');
const chap=()=>(G.state&&G.state.vars.chapter)||0;
const prevAfterSave=D.config.afterSave;
D.config.afterSave=async(n)=>{
  // a slot that held the fake "ブレイヴ・クラウン" save loses that label once it is overwritten
  const m=G.sys.readMeta();const o=m.overrides&&m.overrides[n];if(o&&o.p0)G.sys.setSaveOverride(n,null,false);
  if(prevAfterSave)await prevAfterSave(n);
  const L=D.text.p_saveLines[chap()];if(hasPlayer()&&L&&L.length)await G.ui.say({text:'「'+U.pick(L)+'」',who:G.state.chars.shiori.name,face:'shiori'});
};
const prevGO=D.config.gameOverInfo;
D.config.gameOverInfo=()=>{const l=D.text.p_gameOverLines[chap()];if(hasPlayer()&&l)return{text:'全滅してしまった…',sub:'「'+l+'」'};return prevGO?prevGO():{};};
/* relabel fake saves after the prologue (P-04: 第1章以降「{PLAYER}　プロローグ」) */
function relabelFakeSaves(){const name=G.state.chars.shiori.name+'　プロローグ';const so=G.state.meta.saveOverride||{};
  for(const k in so)if(so[k]&&so[k].p0)so[k]={...so[k],leader:name,p0:2};
  const m=G.sys.readMeta();if(!m.overrides)return;for(const k in m.overrides){const o=m.overrides[k];if(o&&o.p0){o.leader=name;o.p0=2;}}G.sys.writeMeta(m);}

/* ================================================================ config: start of a new game */
Object.assign(D.config,{startMap:'title_fake',startX:7,startY:7,startDir:'down',startEvent:'ev_p_start',startFadeIn:false,titleMusic:'undecided'});

/* ================================================================ P-02 (name) → P-03 opening crawl */
D.events.ev_p_start=[
  {hidePlayer:true},{noMenu:true},{js:(G)=>{G.fx.setFade(0);if(G.state.config.textSpeed===3)G.state.config.textSpeed=4;}},
  {music:'brave_crown'},
  {js:(G)=>{for(const id of ['leon','lisette_p','garon_p']){const c=G.state.chars[id];if(c){c.bonus={...(c.bonus||{}),hp:4000};G.sys.dirty();G.sys.healChar(c);}}}},
  {nameEntry:'leon',def:'レオン',max:6,prompt:'勇者の名前を入力してください'},
  {set:'f_p_hero_named'},
  {warp:'opening_crawl',x:7,y:7,fade:false,enterEvents:false},{hidePlayer:true},
  {call:'ev_scene_opening_crawl'},
];
const CRAWL=['遥かなる昔――','千の頁よりなる世界ミルフォリアに','闇より這い出し者あり。','その名は暗黒魔王ヴァルゴルド。','',
  '魔王の軍勢は人々を苦しめ、','空は裂け、海は嘆き、','大地は七つに引き裂かれた。','',
  'されど人々は希望を捨てなかった。','グランデ王国の聖王は','古の儀により、異なる世界より','ひとりの勇者を呼び寄せた。','',
  '勇者{name:leon}は聖剣を授かり、','王女リゼット、騎士ガロンとともに','七つの光を求めて旅立った。','','最初の光は、東の――'];
D.events.ev_scene_opening_crawl=[
  {hidePlayer:true},
  {js:()=>C0().crawl(CRAWL,CRAWL.length-1)},
  {stopMusic:true},{wait:.9},
  {narr:'……と、ここから先は\n長いので割愛します。',y:300},
  {wait:1},
  {narr:'そして三年の旅の果て――',y:300},
  {set:'f_p_skip'},
  {sfx:'p_shakin'},cover('#fff',1),{js:()=>C0().crawlEnd()},{wait:.5},
  {call:'ev_p_arrive'},
];

/* ================================================================ P-04 栞の回廊 */
const CORRIDOR_TALK=[
  S(LIS,'勇者様。この先が\n魔王の玉座です。','lisette_lv99_serious'),
  S(GAR,'おう！ 三年ぶっ通しの旅も\n今日で終わりだ！\n腕が鳴るぜ！','garon'),
];
D.events.ev_p_arrive=[
  {warp:'demon_3f',x:9,y:26,dir:'up',fade:false,enterEvents:false},{hidePlayer:false},{noMenu:false},
  {music:'eve_of_battle',restart:true},
  uncover(.9),
  {wait:.4},
  {js:(G)=>G.ui.toast('決定：調べる　キャンセル：メニュー',3.5)},
  {call:'ev_p_corridor'},
];
D.events.ev_p_corridor=[
  {camera:[9.5,23],time:.6},
  out([['p_lis','lisette_lv99',-1,0,'up'],['p_gar','garon',1,0,'up']]),
  {face:'p_lis',dir:'right'},
  ...CORRIDOR_TALK,
  {face:'p_lis',dir:'up'},
  back(['p_lis','p_gar']),
  {camera:'player',time:.5},
  {set:'f_p_corridor'},
];
/* the original bookmark (原栞) */
D.events.ev_demon_3f_origin_shiori=[
  {if:'!f_p_hundredth',then:[
    {choice:'セーブポイントです。\nセーブしますか？',who:SYS,options:['はい','いいえ'],cancel:1,then:[[
      {js:async(G)=>{const n=await G.menu.saveMenu('save');if(n){G.sys.setSaveOverride(n,{leader:'ブレイヴ・クラウン　最終章',p0:true},true);G.state.flags.f_p_saved_fake=true;}}},
    ],[]]},
    {set:'f_p_touched'},
  ],else:[
    {if:{var:'chapter',lte:0},then:[think('（……真っ二つの台座。\nこれが、俺の抜け殻か。）')],else:[{say:'折れた栞の台座が 残っている。'}]},
  ]},
];
D.events.ev_p_origin_leave=[
  {face:'player',dir:'origin_shiori'},
  {camera:{npc:'origin_shiori'},time:1.2},
  {stopMusic:true},
  {cine:{zoom:1.7},time:2.2},
  {wait:.5},
  S(HERO,'……これで百回目、か。','kaito_lv99_blank'),
  {cine:{zoom:1},time:.7},{camera:'player',time:.6},
  {music:'eve_of_battle'},
  out([['p_lis','lisette_lv99',-1,0,'up']]),
  {face:'p_lis',dir:'right'},
  S(LIS,'勇者様？\nどうかなさいましたか？','lisette_lv99_surprise'),
  {face:'player',dir:'left'},
  S(HERO,'なんでもないよ。\n行こう。','kaito_lv99_smile'),
  back(['p_lis']),
  {set:'f_p_100'},
  {camera:[9.5,3],time:1},{sfx:'door'},{shake:.3,power:3},{wait:.5},{camera:'player',time:.8},
  {say:'北の扉が 開いた。'},
];
D.events.ev_p_3f_north_locked=[
  {say:'大きな扉は 固く閉ざされている。'},
  {move:'player',path:'D',speed:5},
];
D.events.ev_p_3f_south_block=[
  out([['p_gar','garon',0,-1,'down']]),
  S(GAR,'おいおい勇者殿、\n魔王の玉座は北だぞ！','garon'),
  back(['p_gar']),
  {move:'player',path:'U',speed:5},
];
D.events.ev_p_to_stage=[
  {if:'!f_p_final',then:[{call:'ev_p_stage_curtain'}],else:[{warp:'demon_4f',x:15,y:18,dir:'up',sfx:'door'}]},
];

/* ================================================================ P-05 玉座の舞台 */
const spotThrone={x:()=>scr(15.5,4.3)[0],y:()=>scr(15.5,4.3)[1],r:110};
const spotPlayer={x:()=>scr(G.field.pl.x,G.field.pl.y)[0],y:()=>scr(G.field.pl.x,G.field.pl.y)[1]+4,r:70};
D.events.ev_p_stage_curtain=[
  {sfx:'door'},{fade:'out',time:.5},{stopMusic:true},cover('#000',1),
  {warp:'demon_4f',x:15,y:18,dir:'up',fade:false,enterEvents:false},{stopMusic:true},
  {js:()=>{const c=C0();c.ensureCine();c.cine.curtain=1;c.cine.spots=[spotThrone,spotPlayer];c.cine.spot=0;G.fx.setFade(0);}},
  {wait:.7},{sfx:'p_buzzer'},{wait:2},
  uncover(.5),
  {cine:{spot:1},time:.5},
  {music:'valgold_battle',restart:true},{sfx:'p_curtain'},
  {cine:{curtain:0},time:3.4},
  {camera:[15.5,6],time:1.6},
  {wait:.3},{sfx:'dark'},{cine:{red:.28},time:.12},{cine:{red:0},time:.6},{wait:.5},
  {camera:'player',time:1.2},
  {cine:{spot:.55},time:.6},
];
D.events.ev_p_final_battle=[
  {if:'f_p_final',then:[{end:true}]},
  {camera:[15.5,7],time:1},
  out([['p_lis','lisette_lv99',-1,0,'up'],['p_gar','garon',1,0,'up']]),
  S(VAL,'よくぞ来た、勇者よ。\nよくぞ……この余の舞台へ\n上がってきた。'),
  S(VAL,'千の頁の果て、\n光と闇の決着を\nつけようではないか――'),
  S(HERO,'その台詞、\nもう聞き飽きたよ。','kaito_lv99_blank'),
  S(VAL,'…………。\n……奇遇だな。\n余もだ。'),
  {face:'p_lis',dir:'right'},
  S(LIS,'……え？','lisette_lv99_surprise'),
  {face:'p_lis',dir:'up'},
  S(VAL,'ふははははは！\nかかってくるがよい！'),
  {sfx:'dark'},{shake:.6,power:6},
  back(['p_lis','p_gar']),
  {cine:{spot:0},time:.3},
  {battle:{enemies:['p_b01']},boss:true,noFlee:true,noRewards:true,noVictory:true,loseOk:true,fake99:true,bg:'theater',music:'valgold_battle',
    events:[
      {when:{start:true},do:[{js:(G)=>{const B=G.battle.B;C0().bossGauge({name:'暗黒魔王ヴァルゴルド',max:99999,value:()=>{const e=B.enemies[0];if(B.p0dead)return 0;const d=e.mhp-e.hp;return Math.max(B.turn>=3?1:6000,Math.round(99999-d*99999/30000));}});}},
        top(VAL,'さあ、見せてみよ！')]},
      {when:{cond:(G)=>{const B=G.battle.B;return B.lastHit&&B.lastHit.by&&B.lastHit.by.id==='leon';}},do:[top(VAL,'……その剣筋、飽きるほど見たわ')]},
      {when:{turn:3},do:[top(LIS,'魔王の動き……どこか、迷っている？','lisette_lv99_serious')]},
      {when:{heroHpBelow:45},once:false,do:[{battleMsg:'勇者の加護！',time:.8},{js:(G)=>{const B=G.battle.B;G.sfx('heal');for(const h of B.heroes){if(h.hp<=0){h.hp=1;delete h.status.ko;}const v=h.mhp-h.hp;h.hp=h.mhp;h.flash=.3;}}}]},
      {when:{cond:(G)=>{const B=G.battle.B;if(!B)return false;const e=B.enemies[0];const d=e.mhp-e.hp;return(B.turn>=3&&d>=30000)||B.turn>6;}},do:'ev_p_b01_finish'},
    ]},
  {js:(G)=>{G.state.vars._musicOverride=null;}},
  {set:['f_p_final','f_p_battle_done']},
  {js:()=>C0().resetCine()},
  {warp:'staffroll_fake',x:7,y:7,fade:false,enterEvents:false},{hidePlayer:true},{noMenu:true},
  {music:'fake_ending',restart:true},{wait:1},
  {narr:'こうして魔王は倒れ、\n世界には光が戻った。'},
  {narr:'勇者{name:leon}の名は\n永く語り継がれるであろう。\n――めでたし、めでたし。'},
  {call:'ev_scene_staffroll_fake'},
];
D.events.ev_demon_4f_maou_stage=[{call:'ev_p_final_battle'}];
/* in-battle finale: B01 defeat → P-06 */
D.events.ev_p_b01_finish=[
  {js:(G)=>{const B=G.battle.B;B.queue=[];for(const u of[...B.heroes,...B.enemies])u.atb=0;}},
  {js:()=>C0().cutLine(VAL,'……百回目でも、手は抜かんぞ','……手は抜かんぞ')},
  {js:async(G)=>{const B=G.battle.B;const L=B.heroes.find(h=>h.id==='leon');const e=B.enemies[0];
    if(L){L.tox=-40;L.pose='attack';L.poseT=.6;}await U.waitSec(.2);G.sfx('crit');B.fx.push({k:'slash',x:e.x,y:e.y,t:0,d:.4});B.pops.push({x:e.x,y:e.y,txt:'9999',col:'#fff',t:0});e.flash=.4;e.shake=.4;G.fx.flash('#fff',.25);
    await U.waitSec(.6);if(L)L.tox=0;B.p0dead=true;}},
  {js:(G)=>{G.state.vars._musicOverride={map:'demon_4f',music:null};G.audio.stop();}},
  {wait:1},
  {js:async(G)=>{const e=G.battle.B.enemies[0];const st=async(spr,pw)=>{G.sfx('p_crack');e.sprite=spr;e.shake=.5;G.fx.shake(.35,pw);await U.waitSec(.9);};
    await st('b01_c1',3);await st('b01_c2',5);await st('b01_c3',7);
    G.sfx('p_break');G.fx.flash('#ffffff',.9);G.fx.shake(1,12);e.sprite='b01_broken';await U.waitSec(1.4);}},
  top(MIL,'ぐ……ぬぬぬ……！','mirka_teary'),
  top(GAR,'な、なんだ!?\n鎧の中から子供が！','garon'),
  top(MIL,'……なぜじゃ。\nなぜ、いつも……そんな顔で\n勝つのじゃ。','mirka_sad'),
  top(HERO,'…………。','kaito_lv99_crysmile'),
  {js:(G)=>{const L=G.battle.B.heroes.find(h=>h.id==='leon');if(L){L.tox=-30;L.pose='cast';L.poseT=99;}G.sfx('p_shakin');}},
  {wait:.6},
  top(LIS,'待ってください、勇者様！\n彼女は――','lisette_lv99_surprise'),
  top(HERO,'……ごめん。','kaito_lv99_blank'),
  {js:()=>C0().coverFade('#fff',.35)},
  {wait:.8},
  {endBattle:'win'},
];

/* ================================================================ P-07 偽スタッフロール → P-08 */
D.events.ev_scene_staffroll_fake=[
  {js:()=>C0().staffroll()},
  {set:['f_p_rewind','f_p_staffroll']},
  {call:'ev_p_hundredth'},
];
D.events.ev_p_hundredth=[
  {if:'f_p_hundredth',then:[{end:true}]},
  cover('#fff',1),
  {heal:'all',sfx:false},
  {warp:'demon_3f',x:9,y:26,dir:'up',fade:false,enterEvents:false},{hidePlayer:false},{noMenu:true},
  {music:'eve_of_battle',restart:true},
  {camera:[9.5,23]},
  uncover(1.2),
  {wait:.3},
  out([['p_lis','lisette_lv99',-1,0,'up'],['p_gar','garon',1,0,'up']]),
  {face:'p_lis',dir:'right'},
  ...CORRIDOR_TALK,
  {emote:'player',icon:'…',time:1.4},
  S(HERO,'……やっぱり、か。','kaito_lv99_blank'),
  S(LIS,'え？','lisette_lv99_surprise'),
  S(HERO,'百回。\n百回、勝ったんだよ。\nなのに、終わらない。','kaito_lv99_blank'),
  {face:'p_gar',dir:'left'},
  S(GAR,'はっはっは！ 勇者殿は\n緊張すると冗談が言えなく\nなるからなあ！','garon'),
  {face:'player',dir:'left'},
  S(HERO,'……ごめん、二人とも。\n先に城へ戻っててくれる？\n魔王は後回しにしよう。','kaito_lv99_smile'),
  S(LIS,'ですが、ここまで来て……','lisette_lv99_serious'),
  S(HERO,'お願い。\n王様に伝えて。\n「やることがある」って。','kaito_lv99_serious'),
  S(LIS,'……はい。','lisette_lv99_sad'),
  {parallel:[
    [{move:'p_gar',path:[[10,28],[10,29]],speed:3.2},{remove:'p_gar',persist:false}],
    [{wait:.3},{move:'p_lis',path:[[8,28]],speed:3},{face:'p_lis',dir:'up'},{wait:1},{move:'p_lis',path:[[9,28],[9,29]],speed:3},{remove:'p_lis',persist:false}],
  ]},
  {wait:.6},{face:'player',dir:'up'},
  {move:'player',path:[[9,15],[10,15],[10,14]],speed:3},{face:'player',dir:'up'},
  {camera:{npc:'origin_shiori'},time:1.4},
  {stopMusic:true},
  {cine:{zoom:1.5},time:2},
  {wait:.6},
  S(HERO,'最初は、エンディング条件を\n満たしてないんだと思った。\n仲間を全員そろえて、\n宝箱も全部開けて。','kaito_lv99_blank'),
  S(HERO,'魔王を見逃してもみた。\n説得もしてみた。\nわざと負けてもみた。','kaito_lv99_blank'),
  S(HERO,'でも、スタッフロールの\n最後の一文字で、\n必ずここに戻される。','kaito_lv99_sad'),
  S(HERO,'……犯人は、お前だったんだね。\nセーブポイント。','kaito_lv99_serious'),
  {js:async(G)=>{const[x,y]=scr(10,14);const c=C0().cine;const z=c.zoom;c.glowX=256+(x+8-256)*z;c.glowY=224+(y-22-224)*z;G.sfx('p_shakin');await C0().tween('glow',1,.4);}},
  {wait:.6},
  S(HERO,'ごめんね。\n僕は、家に帰りたいんだ。','kaito_lv99_sad'),
  S(HERO,'さよなら。','kaito_lv99_blank'),
  {js:async(G)=>{const c=C0();c.cine.slash=0;G.sfx('slash');await c.tween('slash',1,.45);c.cine.slash=-1;c.tween('glow',0,.2);
    G.sfx('p_crack');await G.ev.one({npc:'origin_shiori',set:{sprite:'savepoint_cracked'}},{});c.cine.crack=1;G.fx.shake(1.1,14);await U.waitSec(1.1);
    G.fx.flash('#ffffff',.25);await U.waitSec(.22);c.cover('#000',1);}},
  {set:'f_p_hundredth'},
  {js:()=>C0().resetCine()},{camera:'player'},
  {wait:.6},
  {call:'ev_scene_crash'},
];

/* ================================================================ P-09 偽クラッシュ → P-10 目覚め */
D.events.ev_scene_crash=[
  {stopMusic:true},
  {js:()=>C0().crash()},
  {set:'f_p_crash'},
  {wait:.2},
  {call:'ev_scene_void_wake'},
];
D.events.ev_scene_void_wake=[
  {if:'f_p_player_named',then:[{end:true}]},
  // the Brave Crown party leaves the save data (their names stay for later chapters)
  {js:(G)=>{for(const id of ['leon','lisette_p','garon_p'])G.sys.leave(id,{keepEquip:true});}},
  {warp:'void_wake',x:7,y:7,fade:false,enterEvents:false},{hidePlayer:true},{stopMusic:true},{noMenu:true},
  uncover(0),
  think('（……いてて。）\n（……ここ、どこだ。）\n（体の感覚が、ない。）'),
  think('（最後に覚えてるのは……\nバグ報告書と、エナジー\nドリンクと……）'),
  think('（徹夜三日目の、朝の光。）'),
  S('？？？','……おい。',null),
  S('？？？','起きよ。\n余の栞よ。',null),
  // set up the corridor under closed eyelids
  {js:()=>{const c=C0();c.ensureCine();c.cine.eyelid=1;c.cine.close='mirka_smile';c.cine.closeA=1;c.cine.zoom=1;}},
  {warp:'demon_3f',x:10,y:16,dir:'up',fade:false,enterEvents:false},{hidePlayer:true},
  {spawn:{id:'p_shard',sprite:'savepoint_shard',x:10,y:14,static:true,noTurn:true,solid:false}},
  {spawn:{id:'p_mil',sprite:'mirka',x:11,y:14,dir:'left'}},
  {camera:[10,13.6]},
  {cine:{eyelid:0},time:2.6},
  S(MIL,'ふむ。まだ灯っておるな。','mirka_smile'),
  {js:()=>{C0().cine.close='mirka_smug';}},
  S(MIL,'上出来じゃ。','mirka_smug'),
  think('（女の子……？　角、生えてる。）\n（え、でかい。いや俺が\n小さいのか？）'),
  {choice:'そなた、自分が何か\n分かっておるか？',who:MIL,face:'mirka',options:['人間……だと思う','分からない','夢オチ？'],then:[
    [S(MIL,'ふふん。残念ながらハズレじゃ','mirka_smug')],
    [S(MIL,'正直でよろしい','mirka_smile')],
    [S(MIL,'夢ならよかったのう','mirka_pout')],
  ]},
  {js:()=>{C0().cine.close='mirka';}},
  S(MIL,'そなたは「栞」。\nこの城の、いちばん古い\nセーブポイントじゃ。','mirka'),
  think('（…………。）\n（セーブポイント!?　俺が!?）'),
  S(MIL,'勇者めに斬られて、\nほれ、このとおり。\n欠片になってしもうた。','mirka_smug'),
  {cine:{closeA:0,closeY:40},time:1},
  {js:()=>{const c=C0().cine;c.close=null;c.closeY=0;c.zoom=2.2;}},
  {cine:{zoom:1},time:2.2},
  think('（嘘だろ……異世界転生って、\nもっとこう、勇者とか、\nせめてスライムとか……）'),
  think('（よりによって、\nセーブポイント……）'),
  S(MIL,'して、そなた。名は？','mirka'),
  think('（名前……）\n（……思い出せない。\n前の名前が、出てこない。）'),
  {js:async(G)=>{const st=G.state;const ch=st.chars.shiori||G.sys.makeChar('shiori');if(!st.chars.shiori)st.chars.shiori=ch;
    const p=G.ui.nameEntry({def:'シオリ',max:6,prompt:'主人公の名前を入力してください'});const off=C0().nameNote('※さきほどの名前は、別の人に使われてしまいました');
    const n=await p;off();ch.name=n;st.vars.playerName=n;st.vars.p_default_name=(n==='シオリ')?1:0;}},
  {if:{var:'p_default_name',eq:1},then:[
    S(MIL,'名がないなら、\nシオリでよいな！\n栞じゃからな！','mirka_laugh'),
    think('（安直！）'),
  ],else:[
    S(MIL,'{name:shiori}、か。\n……ふむ。よい名じゃ。\n余が覚えておいてやろう。','mirka_smile'),
    think('（どっちにしろ、\n覚えられる側なんだな、俺）'),
  ]},
  {set:'f_p_player_named'},
  {fade:'out',time:.8},
  {remove:'p_shard',persist:false},{remove:'p_mil',persist:false},{camera:'player'},
  {sfx:'p_steps'},{wait:1.2},{sfx:'p_steps'},{wait:1},
  {call:'ev_p_costume'},
];

/* ================================================================ P-11 兵士Aの衣装 */
D.events.ev_p_costume=[
  {if:'f_p_costume',then:[{end:true}]},
  {encounters:false},
  {warp:'demon_b1',x:19,y:6,dir:'up',fade:false,enterEvents:false},{hidePlayer:true},
  {spawn:{id:'p_mil',sprite:'mirka',x:20,y:8,dir:'up'}},
  {camera:[19.5,5]},
  {music:'mirka_theme'},
  {fade:'in',time:.6},
  {move:'p_mil',path:[[20,4]],speed:4},{face:'p_mil',dir:'left'},
  S(MIL,'欠片のままでは何もできん。\n器が要る。','mirka'),
  S(MIL,'これじゃ！\n劇団の衣装部屋で一番\n地味な衣装！','mirka_laugh'),
  think('（地味って言った。）'),
  S(MIL,'役の決まっておらぬ衣装には\n銘がない。銘のない器なら、\nそなたも入れるはずじゃ。','mirka_smug'),
  S(MIL,'ていっ。','mirka_angry'),
  {js:async(G)=>{G.sfx('magic');G.fx.flash('#ffffff',.6);await U.waitSec(.25);}},
  {set:'f_p_costume'},
  {js:(G)=>{G.sys.join('shiori',{lv:1});G.sys.healChar(G.state.chars.shiori);G.field.pl.sprite=null;G.state.vars._playerSprite=null;}},
  {place:true,x:19,y:3,dir:'down'},{hidePlayer:false},{js:(G)=>G.field.refresh()},
  {sfx:'p_pon'},{shake:.2,power:2},
  {wait:.6},
  S(PL,'…………。','shiori'),
  {move:'player',path:'D',speed:3},{face:'player',dir:'right'},{face:'player',dir:'left'},{face:'player',dir:'down'},
  S(PL,'動いた……！\n手がある！ 足がある！','shiori_surprise'),
  S(PL,'……って、\nモブじゃん！\n完全にモブ兵士じゃん！','shiori_angry'),
  {face:'player',dir:'right'},
  S(MIL,'モブを侮るでないぞ。\n役の決まっておらぬ者こそ、\n最強の代役になれる。','mirka_smug'),
  S(MIL,'剣士にも、魔法使いにも、\n盗賊にも、なんにでもな。','mirka_smug'),
  think('（ジョブチェンジ自由って\nことか。仕様としては\nありがたいけど……）',PL),
  // Honest arrives with tea
  {spawn:{id:'p_hon',sprite:'honest_tea',x:19,y:9,dir:'up'}},
  {sfx:'door'},
  {move:'p_hon',path:[[19,6]],speed:2.6},
  S(HON,'魔王様、お茶が入りました。\n……おや。','honest'),
  {face:'player',dir:'down'},{emote:'p_hon',icon:'?'},
  S(HON,'新しい劇団員で\nございますか。\nずいぶんと地味な。','honest'),
  {emote:'player',icon:'!'},
  S(PL,'骸骨が喋った！','shiori_surprise'),
  S(HON,'骸骨も喋ります。\n執事でございますから。\nホネストと申します。','honest_smile'),
  S(MIL,'ホネスト、こやつは余の栞じゃ。\n今日から余の相棒にする。','mirka_smug'),
  S(PL,'相棒？\nいや待って、勝手に――','shiori_surprise'),
  S(MIL,'決定じゃ！\n魔王の決定はぜったいじゃ！','mirka_angry'),
  S(HON,'骨身にしみるお言葉です。\nでは、まずは稽古から\nいたしましょう。','honest_smile'),
  {join:'milka',lv:5},
  {join:'honest',lv:5},
  {say:'名もなき兵士の剣、兵士Aの革兜、兵士Aの胴着を\n装備している。'},
  {move:'p_mil',path:[[19,3]],speed:5},{remove:'p_mil',persist:false},
  {move:'p_hon',path:[[19,3]],speed:5},{remove:'p_hon',persist:false},
  {camera:'player'},
  {restoreMusic:true},{noMenu:false},
  {note:'稽古場で ポッコと稽古をする',id:'p_main',toast:false},
];
D.events.ev_demon_b1_mannequin=[{say:'兵士Aの衣装が マネキンに 着せてある。'}];
D.events.ev_p_mirror=[
  {say:'鏡に、どこにでもいそうな兵士が映っている。'},
  S(PL,'……顔が見えない。','shiori'),
];

/* ================================================================ P-12 稽古（チュートリアル戦闘） */
function tutorialCtl(){
  const tips={
    t1:'ATBゲージが満タンになると行動できます',
    t2:'たたかう：武器で攻撃します',
    t3:'ミルカのロール固有コマンド『悪役』。\n高笑いで敵の注意を引きつけます',
    t4:'ホネストの『おもてなし』。\nお茶で味方を回復します',
    t5:'{name:shiori}だけの常設コマンド『しおり』。\nはさむ→ひらく で、はさんだ時の状態に戻せます'};
  const done={};let busy=false,lastCmd=null,shioriTurns=0;
  const w={modal:false,layer:'over',update(){const B=G.battle.B;if(!B){G.ui.close(w);return;}if(busy||B.phase!=='run'||B.evRunning)return;
      const c=B.cmd;if(c&&c!==lastCmd){lastCmd=c;if(c.u.id==='shiori')shioriTurns++;}
      let k=null;
      if(!done.t1)k='t1';
      else if(c&&c.stage==='main'){
        if(c.u.id==='shiori'&&!done.t2)k='t2';
        else if(c.u.id==='milka'&&!done.t3)k='t3';
        else if(c.u.id==='honest'&&!done.t4)k='t4';
        else if(c.u.id==='shiori'&&shioriTurns>=2&&done.t2&&!done.t5)k='t5';}
      if(!k)return;done[k]=true;busy=true;C0().tip(tips[k]).then(()=>{busy=false;});},draw(){}};
  G.ui.push(w);
}
D.events.ev_p_practice=[
  S(MIL,'ほれ、あそこにおるのが\n今日の稽古相手じゃ。','mirka'),
];
D.events.ev_demon_b1_pokko_b1=[
  {if:'f_p_tutorial',then:[S(POK,'次は もっと上手に\nやられてみせます！','pokko_smile'),{end:true}]},
  S(POK,'へへっ、ど、どうも！\nやられ役のポッコです！\n三等兵です！','pokko_smile'),
  S(POK,'稽古の相手を\n仰せつかりました！\n思いっきりどうぞ！','pokko'),
  S(PL,'え、殴っていいの？','shiori_surprise'),
  S(HON,'この城の魔物は皆、\n魔王一座の役者で\nございます。','honest'),
  S(HON,'倒されるのが仕事。\n倒れたら楽屋で起き上がる。\nご遠慮なく。','honest_smile'),
  S(POK,'はい！ やられるのは\n得意です！ セリフは\n一個もないですけど！','pokko_smile'),
  {battle:{enemies:['p_pokko']},noFlee:true,loseOk:true,bg:'castle',music:'battle_main',noAmbush:true,
    events:[{when:{start:true},do:[{js:(G)=>{const B=G.battle.B;for(const h of B.heroes)h.atb={shiori:100,milka:62,honest:30}[h.id]??0;for(const e of B.enemies)e.atb=0;tutorialCtl();}}]}]},
  S(POK,'や、やられたぁ～……\n（いい感じでしたか!?）','pokko_sad'),
  S(MIL,'うむ、六十点じゃな。\n倒れ方に品がない。','mirka_smug'),
  S(POK,'厳しい！','pokko_surprise'),
  {set:['f_p_tutorial']},
  S(POK,'あ、これ、お礼です！\n楽屋に落ちてたやつですけど！','pokko_smile'),
  {give:'g_fire'},
  S(HON,'武具の綴穴に綴石を\n嵌めると、魔法が使えます。\nメニューの「綴石」からどうぞ。','honest'),
  {js:()=>C0().tip('綴石：メニューの「綴石」で、武具の綴穴（○）に\n嵌めて使います。語石の魔法は、戦闘の「綴」から。\nミルカのロッドに 綴穴が ひとつ あります。')},
  {set:'f_p_practice'},
  {encounters:true},
  {note:'稽古場で ポッコと稽古をする',id:'p_main',done:true,toast:false},
  {note:'舞台裏の奥、迫り（昇降機）から 楽屋棟へ',id:'p_main2',toast:false},
];
D.events.ev_demon_b1_dummy_goblin=[
  {if:{var:'chapter',lte:0},then:[
    S('ゴブリン劇団員','うう、やられた～……っと。\n今の、どう？\n倒れ方の稽古中なんだ。'),
  ],else:[S('ゴブリン劇団員','倒れ方の稽古は 毎日やらなきゃ\n体が なまるんだ。')]},
];

/* ================================================================ P-13 舞台裏ダンジョン */
D.events.ev_p_small_shiori=[
  think('（……なんか、懐かしい感じ。\n同業者？）',PL),
];
D.events.ev_p_redink=[
  {if:'f_p_redink',then:[{say:'壁に、赤いインクの跡が 残っている。'},{end:true}]},
  S(PL,'これ……インク？\n赤い。','shiori_surprise'),
  S(HON,'おかしいですね。\nうちの劇団は、\n赤インクは使いませんが。','honest'),
  {set:'f_p_redink'},
];
D.events.ev_demon_b1_lift=[
  {say:'迫り（昇降機）だ。\n……巨大な張りぼてが 前を ふさいでいる。'},
];

/* ================================================================ P-14 ハリボテ大魔像 */
D.events.ev_p_boss=[
  {if:'f_p_boss',then:[{end:true}]},
  {camera:[23,21],time:1},
  {music:'ominous'},
  S(MIL,'大道具の大魔像ではないか。\n誰じゃ、勝手に動かしたのは！','mirka_angry'),
  S(HON,'目が赤うございますね。\n様子がおかしい。','honest'),
  {shake:.5,power:4},{sfx:'earth'},
  S('大魔像','ゴ……ゴゴ……\nフミ……コワセ……'),
  S(PL,'完全に暴走してるやつだ、\nこれ。','shiori_angry'),
  {camera:'player',time:.4},
  {battle:'gb_b02',bg:'theater',win:[]},
  S('大魔像','ゴ……ゴメ……ン……'),
  {camera:[24,21],time:.6},
  {js:async(G)=>{G.sfx('p_break');G.fx.shake(.8,6);const c=C0();await c.tween('red',.35,.3);await c.tween('red',0,1.2);}},
  {set:'f_p_boss'},{js:(G)=>G.field.refresh()},
  {say:'大魔像が崩れ、赤い文字が 煙のように\n天井へ 逃げていった……'},
  {camera:'player',time:.6},
  {restoreMusic:true},
  S(MIL,'……赤い字。\n誰かが、余の城に\n落書きをしていきおった。','mirka_serious'),
  {say:'崩れた大魔像の中から 何かが こぼれ落ちた。'},
  {give:'g_fire'},
  {note:'舞台裏の奥、迫り（昇降機）から 楽屋棟へ',id:'p_main2',toast:false},
];
D.events.ev_demon_b1_prop_bigstatue=[{call:'ev_p_boss'}];

/* ================================================================ P-15 王の勅書 */
D.events.ev_p_lift_up=[
  {if:'!f_p_boss',then:[{call:'ev_demon_b1_lift'},{end:true}]},
  {sfx:'p_lift'},{shake:1,power:2,wait:false},{fade:'out',time:.8},
  {warp:'demon_2f',x:4,y:4,dir:'down',fade:false,enterEvents:false},
  {fade:'in',time:.6},
  {if:'!f_p_edict',then:[{call:'ev_p_edict'}]},
];
D.events.ev_demon_2f_lift=[
  {choice:'迫り（昇降機）だ。\n舞台裏へ 降りますか？',options:['降りる','やめる'],cancel:1,then:[[
    {sfx:'p_lift'},{warp:'demon_b1',x:24,y:19,dir:'down',sfx:null},
  ],[]]},
];
const EDICT=[{t:'勅令',size:20},{t:'一、グランデ王国は魔王領に'},{t:'　　宣戦を布告する'},{t:'一、全国の栞（セーブポイント）は'},{t:'　　魔王の目である。'},{t:'　　これをことごとく折るべし'},
  {t:'一、勇者{name:leon}を'},{t:'　　勇者宰相に任ずる'},{t:'　　　　　国王オーギュスト十三世',c:'#b01818'}];
D.events.ev_p_edict=[
  {if:'f_p_edict',then:[{end:true}]},
  out([['p_mil','mirka',2,0,'left'],['p_hon','honest',1,1,'up']]),
  {move:'p_mil',path:[[7,4]],speed:4},{face:'p_mil',dir:'down'},
  {move:'player',path:[[6,5]],speed:4},{face:'player',dir:'up'},
  {move:'p_hon',path:[[8,6]],speed:4},{face:'p_hon',dir:'up'},
  {music:'mirka_theme'},
  {say:'千年分の公演ポスターと、お菓子の山。\nミルカの楽屋だ。'},
  // a crow comes in through the window and drops a scroll
  {sfx:'p_crow'},
  {spawn:{id:'p_crow',sprite:'p_crow',x:3,y:1,dir:'down',solid:false}},
  {move:'p_crow',path:[[3,3],[6,3]],speed:6},
  {sfx:'p_crow'},{emote:'player',icon:'!'},
  {move:'p_crow',path:[[11,3],[11,1]],speed:7},{remove:'p_crow',persist:false},
  {face:'p_hon',dir:'up'},
  S(HON,'王国からの勅書で\nございます。','honest'),
  S(MIL,'読め。','mirka_serious'),
  S(HON,'では。','honest'),
  {sfx:'p_flip'},
  {js:()=>C0().scroll(EDICT)},
  {give:'k_edict'},
  S(MIL,'はあ!?\nあの、うたた寝王が？','mirka_surprise'),
  S(HON,'園芸と昼寝がご趣味の、\nあのお方が。\n戦争とは。','honest'),
  S(PL,'……セーブポイントを、\n折る？','shiori_surprise'),
  think('（俺を斬ったあいつ……\n勇者宰相？\n何やってんだ、あいつ）',PL),
  S(MIL,'栞を折れば、世界は\n迷子になる。そんなことも\n知らんのか、人間どもは。','mirka_angry'),
  S(MIL,'……署名だけ、赤い。','mirka_serious'),
  S(HON,'大道具の魔像と、\n同じ色でございますね。','honest'),
  {move:'p_mil',path:'D',speed:4},{shake:.2,power:2},
  S(MIL,'決めた。\n余は王都へ行く！','mirka_angry'),
  S(MIL,'王の目を覚まさせて、\nついでに――\n勇者をぶっとばす！','mirka_laugh'),
  S(PL,'ついでの方が\n本命だろ、それ。','shiori'),
  S(MIL,'うむ！','mirka_smile'),
  S(HON,'お供いたします。\n……ところで魔王様、\n舞台の外では――','honest'),
  S(MIL,'分かっておる。\n余は舞台の外では、\n本来の力の十分の一じゃ。','mirka_pout'),
  S(PL,'十分の一!?','shiori_surprise'),
  S(MIL,'だからそなたがいるのじゃ、\n相棒。','mirka_smile'),
  S(PL,'…………。','shiori'),
  think('（勝手に相棒にされた……）',PL),
  {set:['f_p_decree','f_p_edict']},
  back(['p_mil','p_hon']),
  {restoreMusic:true},
  {note:'舞台裏の奥、迫り（昇降機）から 楽屋棟へ',id:'p_main2',done:true,toast:false},
  {note:'1Fの大劇場ホールを抜けて、正門から 王都へ向かう',id:'p_main3'},
];
D.events.ev_p_dresser=[
  {say:'千年分の公演ポスター。\nどれも『勇者に倒される魔王』の役だ。'},
];

/* ================================================================ P-16 城を出る・中盤タイトル */
D.events.ev_p_leave_castle=[
  {if:'f_p_done',then:[{end:true}]},
  {choice:'城を出ますと、しばらくは\n戻れません。準備はよろしい\nですか？',who:HON,face:'honest',options:['出発する','まだ準備する'],cancel:1,then:[
    [{call:'ev_p_departure'}],
    [{move:'player',path:'U',speed:5}],
  ]},
];
D.events.ev_p_departure=[
  {fade:'out',time:.5},
  {place:true,x:9,y:12,dir:'down'},
  {spawn:{id:'p_mil',sprite:'mirka',x:8,y:12,dir:'down'}},
  {spawn:{id:'p_hon',sprite:'honest',x:10,y:12,dir:'down'}},
  {camera:[9.5,9.5]},
  {sfx:'door'},{tint:'#e8f0ff60',time:0},
  {fade:'in',time:1.2},
  {tint:null,time:.8},
  {stopMusic:true},
  {parallel:[[{move:'player',path:'D',speed:2.4}],[{move:'p_mil',path:'D',speed:2.4}],[{move:'p_hon',path:'D',speed:2.4}]]},
  {js:()=>C0().slam()},
  {set:'f_p_done'},
  think('（……タイトル、長っ）',PL),
  {remove:'p_mil',persist:false},{remove:'p_hon',persist:false},{camera:'player'},
  {js:(G)=>{relabelFakeSaves();G.state.vars.chapter=1;}},
  {note:'1Fの大劇場ホールを抜けて、正門から 王都へ向かう',id:'p_main3',done:true,toast:false},
  {warp:'world_main',x:31,y:5,dir:'down',time:.6},
];

/* ================================================================ castle residents (§4) and small props */
const ch0=(lines,later)=>[{if:{var:'chapter',lte:0},then:lines,else:later||lines}];
D.events.ev_demon_1f_goblin1=ch0([S('ゴブリン劇団員','勇者さま、今日は来なかったな。'),S('ゴブリン劇団員','せっかく倒され方、\n練習したのになあ')]);
D.events.ev_demon_1f_slime1=ch0([S('スライム劇団員','ぷるぷる。新人さん？\n地味だね！')]);
D.events.ev_demon_1f_skeleton1=ch0([S('ガイコツ劇団員','ホネスト様は二百年、執事一筋。\n骨のある方ですよ')]);
D.events.ev_demon_1f_stage_door=[{say:'舞台への扉だ。\n今日は 公演が ないらしい。'}];
D.events.ev_demon_2f_orc1=ch0([S('オーク劇団員','魔王様、最近元気ないんだ。'),S('オーク劇団員','同じ芝居ばっかりだからかな')]);
D.events.ev_demon_2f_bat1=ch0([S('コウモリ劇団員','次の公演？\n千一年目も『勇者と魔王』だよ')]);
D.events.ev_demon_2f_mummy1=ch0([S('ミイラ劇団員','包帯の 巻きなおし中。\n出番がなくても、身だしなみは\n役者の基本だからね')]);
D.events.ev_demon_2f_pokko=ch0([
  {if:'!f_p_tutorial',then:[S(POK,'へへっ……','pokko'),{end:true}]},
  S(POK,'おれ、いつか台詞のある役を\nやるんです。','pokko_smile'),
  S(POK,'『ここは通さねえ！』とか\n言ってみたいなあ','pokko'),
  {set:'f_s1_pokko_dream'},
]);
D.events.ev_demon_gate_gate_goblin=ch0([S('見送りの劇団員','魔王様、いってらっしゃいませ！\n公演は しばらく お休みにして\nおきますね！')]);
D.events.ev_demon_4f_throne=[
  {if:{var:'chapter',lte:0},then:[{if:'f_p_hundredth',then:[think('（玉座だ。……座面が高い。\nあいつの足じゃ、\n床に届かないんだろうな。）',PL)],else:[{say:'魔王の玉座だ。'}]}],else:[{say:'魔王の玉座だ。'}]},
];

/* ================================================================ map patches */
GAME.patchMap('demon_3f',{
  set:{warps:[
    {x:9,y:29,w:2,to:'demon_2f',tx:6,ty:14,dir:'down',stairs:true,if:'f_p_hundredth'},
    {x:9,y:1,w:2,to:'demon_4f',tx:15,ty:18,dir:'up',if:'f_p_100',event:'ev_p_to_stage'},
  ]},
  variants:{origin_shiori:[{if:'!f_p_hundredth',sprite:'savepoint'},{if:'f_p_hundredth',sprite:'savepoint_broken'}]},
  triggers:[
    {id:'p_leave_origin',x:0,y:0,w:20,h:30,on:'step',if:{all:['f_p_touched','!f_p_100']},event:'ev_p_origin_leave'},
    {id:'p_north_locked',x:9,y:1,w:2,on:'step',if:'!f_p_100',event:'ev_p_3f_north_locked'},
    {id:'p_south_block',x:9,y:28,w:2,on:'step',if:'!f_p_hundredth',event:'ev_p_3f_south_block'},
  ],
  onEnter:[{event:[{js:()=>{const c=G.ch0&&G.ch0.cine;if(c){c.spot=0;c.curtain=0;}}}]}],
});
GAME.patchMap('demon_4f',{
  npc:{maou_stage:{talk:'ev_demon_4f_maou_stage'}},
});
GAME.patchMap('demon_b1',{
  set:{enc:{enc:'enc_p_d1',rate:28,bg:'castle'},zones:{rects:[{x:12,y:10,w:17,h:8,enc:'enc_p_d1_red',bg:'castle'}]},
    warps:[
      {x:4,y:1,to:'demon_1f',tx:2,ty:20,dir:'down',w:2,stairs:true},
      {x:24,y:18,to:'demon_2f',tx:4,ty:4,dir:'down',event:'ev_p_lift_up',if:'f_p_boss'},
    ]},
  remove:{triggers:['practice','redink']},
  triggers:[
    {id:'p_practice_hint',x:4,y:11,w:5,h:3,on:'step',if:{all:['f_p_costume','!f_p_tutorial']},once:'f_p_practice_hint',event:'ev_p_practice'},
    {id:'p_redink',x:27,y:12,h:3,on:'action',dir:'right',event:'ev_p_redink'},
    {id:'p_small_shiori',x:7,y:3,on:'step',if:{all:['f_p_costume',{var:'chapter',lte:0}]},once:'f_p_small_shiori',event:'ev_p_small_shiori'},
  ],
  npcs:[{id:'p_mirror',sprite:'p_mirror',x:26,y:2,dir:'down',static:true,noTurn:true,talk:'ev_p_mirror',if:{var:'chapter',lte:0}}],
});
GAME.patchMap('demon_2f',{
  triggers:[{id:'p_dresser',x:7,y:3,on:'action',event:'ev_p_dresser',if:{var:'chapter',lte:0}}],
});

/* standing mirror for the costume room */
D.sprites.p_mirror={type:'static',scale:2,pal:{f:'#6a4020',g:'#a07040',h:'#e0b060',m:'#9ac8e8',n:'#d8f0ff',o:'#5a88b0'},rows:[
  "....ffffffff....","...fhhhhhhhhf...","...fhmmmmmmhf...","...fhmnnmmmhf...","...fhmnmmmmhf...","...fhmmmmmohf...","...fhmmmmmohf...","...fhmmmmoohf...",
  "...fhmmmmoohf...","...fhmmmooohf...","...fhmmooooohf..","...fhhhhhhhhf...","....ffffffff....",".....f....f.....",".....f....f.....","....ggg..ggg...."]};
})();
