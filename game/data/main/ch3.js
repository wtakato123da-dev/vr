/* data/main/ch3.js — 第3章 (chapter-3 builder). Design: design/chapters/ch3.md.
   UI / art commands (c3_goal c3_page c3_flash c3_botsu c3_fakego) and the M12 fake save slot live in ch3_art.js.
   Flow: castle_b1 (C3-01..03, stealth) → drain → castle_1f kitchen (chef, S1) → castle_2f library (C3-04) → hidden passage
         (C3-05, 執事室) → forest_path (C3-06) → shrine_1f (索引) → shrine_2f (役札・原典の頁) → shrine_3f (B08, C3-09)
         → forest (C3-10 号外) → capital (S2 S4 S5 S6 S7 S8, X02) → castle gate (C3-11) → castle_1f..3f (C3-12, B09)
         → castle_roof (B10, C3-15..17) → M13 fake game over → hand-off to chapter 4.
   Entry: 'ev_c3_start' (called by ch2.js with the player on castle_b1 (15,4), screen black).
   Hand-off: flags f_c3_done f_c3_conqueror f_c3_king f_c3_king_awake, var chapter=4, roster shiori milka patty honest lisette
     (all alive), screen black; then {call:'ev_c4_start'} if defined and non-empty, else warp to world_other (6,4) and
     call 'ev_c4_fall_point'. The chapter-4 title card has already been shown by the fake game over.
   Vars: c3hero (hero name), c3_stash (confiscated gear), c3_idx (索引 progress), c3_ko_<npc> (knocked-out watchers).
   Flags: f_c3_start f_c3_jail f_s3_3a f_s3_3 f_c3_honest f_c3_drain f_c3_b1_open f_c3_chef f_s1_3 f_c3_lisette f_c3_lizette
          f_c3_deja f_c3_lisette_shiori f_c3_passage f_c3_butler f_c3_escaped f_c3_forest f_c3_article f_c3_shrine f_c3_index
          f_c3_archive f_c3_yakufuda3 f_c3_page f_c3_ownpage f_c3_bookend f_c3_resonance f_c3_gougai f_c3_valerius_fled
          f_s4_3b (refund) f_s6_3 f_s8_3 f_s7_3 f_s2_3 f_s5_3 f_c3_x02_take f_x02 f_c3_x02_paid f_c3_marina f_c3_storm
          f_c3_storm1 f_c3_kingroom f_c3_garon f_c3_conqueror f_c3_king f_c3_king_awake f_c3_done.
   Debug: GAMEDEBUG.startChapter(3[,stage]) — stage: 'start' 'escape' 'castle' 'lisette' 'forest' 'shrine' 'archive' 'bookend'
          'gougai' 'capital' 'storm' 'garon' 'roof'. */
(()=>{
const G=GAME,D=G.def,U=G.U;
const E=D.events;
/* ---------------------------------------------------------------- speakers */
const sh=(t,f)=>({say:t,who:'@shiori',face:f});
const th=(t)=>({say:t,who:'@shiori',face:'shiori',color:'#c4c8d8'});   // inner voice (grey)
const mi=(t,f)=>({say:t,who:'@milka',face:f});
const ho=(t,f)=>({say:t,who:'@honest',face:f});
const pa=(t,f)=>({say:t,who:'@patty',face:f});
const li=(t,f)=>({say:t,who:'リゼット',face:f||'lisette'});
const N=(who,face)=>(t,f)=>({say:t,who,face:f||face});
const BERT=N('ベルトラン','bertrand_prison'),BERT2=N('ベルトラン','bertrand'),CHEF=N('料理長','chef'),POKKO=N('ポッコ','pokko_guard'),
  JAILER=N('看守','jailer'),GUARD=N('近衛兵','guard_royal'),LIZ=N('リゼット','lisette_dress'),THOMAS=N('トマス','thomas'),
  KING=N('国王','king_red'),KING2=N('国王','king'),GARON=N('ガロン','garon_red'),GARON2=N('ガロン','garon'),HERO=N('{var:c3hero}','kaito_minister'),
  BKR=N('ブックエンド右','c3_bookend_r'),BKL=N('ブックエンド左','c3_bookend_l'),SPRIEST=N('神殿の神官','priest_shrine'),TREE=N('森の木',null),
  DAHLIA=N('ダリア','dahlia'),TIMO=N('ティモ','timo'),GUSTAV=N('グスタフ','gustav'),ANNE=N('アン','anne'),JEAN=N('ジャン','jean'),MINA=N('ミーナ','mina'),
  PURURU=N('プルル','pururu'),GORDON=N('ゴードン','gordon'),EDITOR=N('編集長','editor_chief'),CROWD=N('群衆','townman'),GATE=N('門番','guard_royal'),
  MAID=N('侍女','maid'),HIRE=N('用心棒','hunter'),MASTER=N('錨亭のマスター','barkeep'),MARINA=N('人魚マリナ','townwoman'),OKAME=N('オカメさん','okame'),
  UNK=N('？？？',null);
const PL='{name:shiori}';
const ch3={var:'chapter',eq:3};
const back={js:G=>G.field.moveEnt('player',{up:'D',down:'U',left:'R',right:'L'}[G.field.pl.dir])};
const rm=(...ids)=>ids.map(id=>({remove:id,persist:false}));
const heroName=()=>{const s=G.state;return s.vars.c2hero||s.vars.heroName||(s.chars.leon&&s.chars.leon.name)||(s.chars.kaito&&s.chars.kaito.name)||(D.chars.leon&&D.chars.leon.name)||'レオン';};
const setHero={js:G=>{G.state.vars.c3hero=heroName();}};
const note=(id,text,done)=>({note:text,id,done:!!done,toast:false});
const goal=(t)=>({c3_goal:t});
const tip=(t)=>({say:t,who:'ヒント',pos:'middle'});
const SLOTS=['weapon','offhand','head','body','acc1','acc2'];
/* party members step out of the leader for a cutscene and merge back afterwards */
const OFF=[[-1,1,'up'],[1,1,'up'],[0,2,'up'],[-1,2,'up'],[1,2,'up']];
const pid=id=>'c3_p_'+id;
const outParty=(offs=OFF,face)=>({js:async(G)=>{const p=G.field.pl;const ps=[];const ids=G.state.party.filter(id=>id!=='shiori');
  if(G.state.roster.includes('lisette')&&!ids.includes('lisette')&&G.state.flags.f_c3_lisette)ids.push('lisette');
  ids.forEach((id,i)=>{const o=offs[i]||[0,1,'up'];const c=G.state.chars[id];let x=p.x+o[0],y=p.y+o[1];
    if(G.field.map.isSolid(x,y)||G.field.entAt(x,y,true)){x=p.x;y=p.y;}
    G.ev.one({spawn:{id:pid(id),sprite:c.sprite,x:p.x,y:p.y,dir:p.dir,solid:false}},{});
    ps.push(G.ev.one({move:pid(id),path:[[x,y]],speed:5,face:face||o[2]||p.dir},{}));});
  await Promise.all(ps);}});
const backParty={js:async(G)=>{const p=G.field.pl;const ids=G.field.ents.filter(e=>/^c3_p_/.test(e.id)).map(e=>e.id);
  await Promise.all(ids.map(id=>G.ev.one({move:id,path:[[p.x,p.y]],speed:6},{})));for(const id of ids)await G.ev.one({remove:id,persist:false},{});}};
const faceAll=(dir)=>({js:G=>{for(const e of G.field.ents)if(/^c3_p_/.test(e.id))e.dir=dir;}});

/* ================================================================ data: items, statuses, enemies, groups */
D.items.i_jean_bread={type:'item',name:'ジャンの手作りパン',target:'ally',hp:120,price:15,battle:true,field:true,desc:'HPを120回復（ジャンが こねた。形が 少し いびつ）'};
D.items.k_c3_wanted={type:'key',name:'手配書：ダイヤモグラ',desc:'インク鉱山の最深部に 出没。賞金 8000L（錨亭）'};
D.items.k_c3_extra={type:'key',name:'グランデ日報 号外',desc:'「王を操る赤筆！」　絵：ティモ'};
D.items.k_c3_memo={type:'key',name:'ヴァレリウスのメモ',desc:'「赤筆の件は 勇者殿の独断。私は 乗っただけですぞ」'};
D.items.c3_page_read={type:'item',name:'王の原典の頁を読む',target:'enemy',fixed:2000,fx:'holy',sfx:'holy',battle:true,field:false,noSell:true,price:0,
  desc:'原典の頁を 掲げて 読み上げる（赤字の大蛇に 2000）',
  effect:async(u,t)=>{if(!t||!t.d||t.id!=='c3_b10b'||t._c3read)return;t._c3read=true;
    t.el.absorb=[];t.el.weak=['holy','water'];t.st.def=Math.round(t.st.def/1.2);t.st.mdef=Math.round(t.st.mdef/1.2);
    await G.ui.say({text:'「オーギュスト十三世。\n花と昼寝と民を愛する、\n少し頼りない、優しい王」',who:G.state.chars.shiori.name,face:'shiori_serious',pos:'top'});
    await G.ui.say({text:'ギ……ギギギ……！\n上書キ……サレル……！',who:'赤字の大蛇',pos:'top'});
    await G.battle.message('全属性吸収が 消えた！　光と 水が 弱点になった！',1.6);}};
D.shops.shop_cap_bakery.stockIf=[...(D.shops.shop_cap_bakery.stockIf||[]),{if:'f_s2_3',add:['i_jean_bread']}];
D.statuses.c3_loyal={name:'忠義の構え',short:'忠',color:'#ffd060',time:60};
// 看守 / 用心棒 / 近衛兵 (E37 base, toned to the jailbreak level), boss clones tuned for SYSTEMS.md §17.2
D.enemies.c3_jailer={...D.enemies.e37,name:'看守',sprite:'e37',lv:18,hp:420,atk:66,def:30,mag:40,mdef:22,agi:24,exp:120,gold:150,jp:3,ap:2,
  drops:[{item:'i_bread',rate:50}],steal:[{item:'m_notebook',rate:50}],ai:[{chance:20,use:'e_cover',target:'allyLowest'},{use:'attack'}]};
D.enemies.c3_hired={...D.enemies.e37,name:'用心棒',sprite:'e37',lv:22,hp:700,atk:80,def:36,exp:260,gold:400,jp:4,ap:3,drops:[{item:'i_bread2',rate:40}],steal:[{item:'m_taxseal',rate:40}],
  ai:[{chance:30,use:'c3_kanegane'},{use:'attack'}]};
D.skills.c3_kanegane={name:'金貨袋ぶん回し',type:'physical',power:140,target:'enemy',fx:'slash'};
D.enemies.c3_imp={...D.enemies.e38,name:'赤字インプ',sprite:'e38',atk:80,ai:[{chance:30,use:'e_akaire_p'},{use:'attack'}]};
D.groups.g_c3_jailers={enemies:['c3_jailer','c3_jailer'],bg:'castle',music:'battle_main'};
D.groups.g_c3_patrol={enemies:['e37','e37'],bg:'castle',music:'battle_main',lv:19};
D.groups.g_c3_hired={enemies:['c3_hired','c3_hired'],noFlee:true,bg:'town',music:'battle_main'};
D.groups.g_c3_storm={enemies:['e37','c3_imp','c3_imp'],noFlee:true,bg:'castle',music:'battle_main'};
/* B08 栞の番人ブックエンド — killing one starts a two-turn countdown; the other re-shelves (revives at 50 %) its partner */
D.enemies.c3_b08r={...D.enemies.b08,sprite:'b08',hp:2000,atk:60};
D.enemies.c3_b08l={...D.enemies.b08b,sprite:'b08b',hp:1900,atk:58,mag:52};
const b08Tick=()=>{const B=G.battle.B;if(!B)return false;const s=B._c3=B._c3||{};const dead=B.enemies.filter(e=>!G.battle.alive(e)),live=B.enemies.filter(G.battle.alive);
  if(dead.length===1&&live.length===1){if(s.pend==null)return true;if(B.turn>=s.pend+2)return true;}else if(s.pend!=null&&live.length===2)s.pend=null;return false;};
D.groups.g_c3_b08={enemies:['c3_b08r','c3_b08l'],boss:true,noFlee:true,music:'boss_main',bg:'dungeon',events:[
  {when:{start:true},do:[{say:'覚悟のある者、挟む。',who:'ブックエンド左',face:'c3_bookend_l',pos:'top'}]},
  {when:{cond:{js:b08Tick}},once:false,do:[{js:async G=>{const B=G.battle.B;const s=B._c3;const dead=B.enemies.find(e=>!G.battle.alive(e)),live=B.enemies.find(G.battle.alive);
    if(s.pend==null){s.pend=B.turn;await G.battle.message(live.name+'が 本を 並べ直そうとしている！　急いで 倒せ！',1.8);return;}
    s.pend=null;dead.status={};dead.hp=Math.round(dead.mhp*.5);dead.fade=1;dead.atb=0;G.sfx('heal');
    await G.battle.message(live.name+'の 並べ直し！　'+dead.name+'が 本棚に 戻ってきた！',1.8);}}]},
]};
/* B09 ガロン — imps add 書き足し once per round (+25 % up to +75 %), 忠義の構え = 100 % physical counter until his next move */
D.skills.c3_senpuu={name:'大剣旋風',type:'physical',power:120,target:'enemies',fx:'slash',screen:'quake'};
D.skills.c3_chuugi={name:'忠義の構え',target:'self',fx:'buff',effect:async(u)=>{u.status.c3_loyal={t:60};await G.battle.message('ガロンは 剣を 構えた！（物理攻撃に 必ず 反撃する）',1.6);}};
D.skills.c3_ikkatsu={name:'団長の一喝',target:'enemies',fx:'debuff',screen:'quake',effect:(u,t)=>{delete t.status.haste;delete u.status.c3_loyal;}};
D.skills.c3_gouken={name:'剛剣',type:'physical',power:150,target:'enemy',fx:'slash'};
D.enemies.c3_b09={...D.enemies.b09,sprite:'b09',hp:4300,atk:66,drops:[],ai:[{seq:['c3_senpuu','c3_chuugi','c3_ikkatsu','c3_gouken']}],
  counter:[{if:{hit:'physical',selfStatus:'c3_loyal'},use:'attack',target:'attacker',say:'甘い！'}]};
const ktTick=()=>{const B=G.battle.B;if(!B)return false;const g=B.enemies.find(e=>e.id==='c3_b09');if(!g||!G.battle.alive(g))return false;
  if(!B.enemies.some(e=>e.id==='c3_imp'&&G.battle.alive(e)))return false;return(B._c3kt||0)<Math.floor(B.turn)&&(g._c3kt||0)<3;};
D.groups.g_c3_b09={enemies:['c3_b09','c3_imp','c3_imp'],boss:true,noFlee:true,music:'boss_main',bg:'castle',events:[
  {when:{cond:{js:ktTick}},once:false,do:[{js:async G=>{const B=G.battle.B;const g=B.enemies.find(e=>e.id==='c3_b09');B._c3kt=Math.floor(B.turn);
    g._c3kt=(g._c3kt||0)+1;g._c3atk=g._c3atk||g.st.atk;g.st.atk=Math.round(g._c3atk*(1+.25*g._c3kt));g.flash=.5;G.sfx('buff');
    await G.battle.message('赤字インプの 書き足し！　ガロンの 力が あがった！（+'+(25*g._c3kt)+'%）',1.4);}}]},
  {when:{enemyHpBelow:50,enemy:0},do:[{say:'我は……勇者の剣……\n……書いて、ある……！',who:'ガロン',face:'garon_red',pos:'top'}]},
]};
/* B10 征服王オーギュスト → 赤字の大蛇 (transform on KO; the page item is handed out at the change) */
D.enemies.c3_b10={...D.enemies.b10,sprite:'b10',hp:2200,atk:70};
D.enemies.c3_b10b={...D.enemies.b10b,sprite:'b10b',hp:4200,atk:70,mag:60,drops:[{item:'i_fruit_str',rate:100}]};
D.groups.g_c3_b10={enemies:['c3_b10'],boss:true,noFlee:true,music:'conqueror',bg:'castle',events:[
  {when:{enemyHpBelow:40,enemy:0},do:[{say:'従え……戦え……\n世界を、我が手に……',who:'征服王',face:'king_red',pos:'top'}]},
  {when:{enemyDead:0},do:[
    {battleMsg:'王の 背から 赤い文字が 溢れ出す……！',time:1.6},
    {js:G=>{const B=G.battle.B;G.battle.transform({index:0,to:'c3_b10b'});const e=B.enemies[0];e.status={};e.hp=e.mhp;e.fade=1;e.atb=0;e.turn=0;e.seqI={};e.flash=1;
      G.fx.flash('#ff2030',.5);G.sfx('dark');G.audio.play('conqueror_serpent',true);G.sys.give('c3_page_read',1);}},
    {say:'シャアアア……\n征服……征服……征服……',who:'赤字の大蛇',pos:'top'},
    {say:'{name:shiori}、頁を！\n父上の原典を 読んで！',who:'リゼット',face:'lisette_serious',pos:'top'},
    {battleMsg:'「どうぐ」に「王の原典の頁を読む」が 加わった！',time:1.8}]},
]};

/* ================================================================ C3-01 地下牢 */
// confiscated gear: everything equipped by the party + loose equipment and 綴石 (returned by Honest in C3-02)
const stashGear={js:G=>{const st=G.state,S=G.sys;if(st.vars.c3_stash)return;const out={chars:{},equips:st.equips.splice(0),gems:st.gems.splice(0)};
  for(const id of st.party){const c=st.chars[id];if(!c)continue;out.chars[id]={};for(const s of SLOTS)if(c.equip[s]){out.chars[id][s]=c.equip[s];c.equip[s]=null;}}
  st.vars.c3_stash=out;S.dirty();for(const c of S.party()){const m=S.stats(c);c.hp=Math.max(1,Math.min(c.hp,m.mhp));c.mp=Math.min(c.mp,m.mmp);}}};
const returnGear={js:G=>{const st=G.state,S=G.sys;const o=st.vars.c3_stash;if(!o)return;
  for(const id in o.chars){const c=st.chars[id];if(!c)continue;for(const s in o.chars[id]){const inst=o.chars[id][s];
    if(inst&&s==='weapon'&&(inst.plus||0)<3)inst.plus=(inst.plus||0)+1;   // 「ついでに磨いておきました」
    if(c.equip[s])st.equips.push(c.equip[s]);c.equip[s]=inst;}}
  st.equips.push(...o.equips);st.gems.push(...o.gems);delete st.vars.c3_stash;S.dirty();}};
GAME.patchMap('castle_b1',{
  npc:{bertrand_cell:{x:15,y:13,dir:'up'}},
  variants:{jailer:[{if:{all:[ch3,'f_c3_honest']},move:{type:'patrol',path:[[27,10],[3,10],[27,10],[27,5]],speed:2.2,wait:1.2}}]},
  triggers:[{id:'c3_desks',x:2,y:2,w:27,h:20,on:'action',event:'ev_c3_b1_desk'}],
});
E.ev_c3_jail_start=[{if:'!f_c3_start',then:[{call:'ev_c3_start'}]}];
E.ev_c3_start=[
  {set:['f_c3_start','f_c3_jail']},setHero,
  {js:G=>{if(G.state.vars.chapter!==3)G.state.vars.chapter=3;}},
  stashGear,
  {music:'prison'},
  {spawn:{id:'c3_mi_cell',sprite:'mirka',x:19,y:5,dir:'down'}},{spawn:{id:'c3_pa_cell',sprite:'patty',x:23,y:4,dir:'down'}},
  {face:'player',dir:'down'},
  {fade:'in',time:1.2},
  {wait:.6},
  sh('……ここ、どこ。','shiori_sad'),
  pa('お城の地下牢です。\nわたし、取材で入りたかった\nんですよ、ここ。'),
  sh('夢が叶ってよかったな。'),
  {say:'（ミルカは 牢の隅で 膝を抱えている……）'},
  mi('…………。','mirka_sad'),
  sh(`ミルカ。`),
  mi('……ホネストは二百年、\n余の執事だった。\n二百年じゃぞ。','mirka_teary'),
  {emote:'bertrand_cell',icon:'…'},
  BERT('……騒がしいな。'),
  {face:'player',dir:'down'},
  sh('ベルトラン!?\nなんでお前まで！','shiori_surprise'),
  BERT('大栞堂の大栞を折れ、と\n命じられた。\n……断った。'),
  BERT('規則第一条、勅令は絶対。\n……だが私は、あの大栞の前で\n娘の名前を付けたのだ。'),
  BERT('規則書に、\n「娘の思い出を折れ」とは\n書いていなかった。'),
  {set:'f_s3_3a'},
  BERT('……ところで、牢の看守は\n三分おきに巡回する。\n覚えておけ。'),
  {wait:.5},
  {call:'ev_c3_honest'},
];

/* ================================================================ C3-02 ホネスト */
E.ev_c3_honest=[
  {sfx:'p_steps'in D.sfx?'p_steps':'stairs'},{wait:.6},
  {spawn:{id:'c3_ho',sprite:'honest_tea',x:28,y:9,dir:'left'}},
  pa('……足音。看守ですか？','patty_serious'),
  {move:'c3_ho',path:'to 15,9',speed:3,face:'up'},
  {say:'燕尾服の 骸骨が 立っていた。\n片手に ティーポット、片手に 鍵束。\n背中には 大きな袋。'},
  ho('お待たせいたしました。\nお茶が冷めないうちに\n脱獄いたしましょう。','honest_smile'),
  pa('ホ、ホネストさん!?','patty_surprise'),
  {move:'c3_mi_cell',path:'U1',speed:6},
  mi('……き、貴様！\nどの面下げて――','mirka_angry'),
  ho('骨の面でございます。'),
  ho('密偵なのは本当でございます。\n王国の密偵として二百年、\nこの城に出入りしております。'),
  ho('……ただし、魔王様のご命令で。','honest_serious'),
  mi('…………は？','mirka_surprise'),
  ho('二百年前、魔王様が\nおっしゃいました。\n「王国に一人、潜り込ませよ。'),
  ho('いつか、王国がおかしくなった\n時のために」と。'),
  mi('…………。\n……そうじゃったか？','mirka_pout'),
  ho('そうでございました。','honest_smile'),
  sh('命じた本人が\n忘れてんのかよ！','shiori_angry'),
  ho('魔王様は物覚えが\n少々よろしくないので。'),
  mi('うるさい！','mirka_angry'),
  ho('劇場で皆様を売れば、\nわたくしは「功労者」として\n城に入れます。'),
  ho('皆様の装備も、\nわたくしが責任を持って\nお預かりしました。'),
  {sfx:'door'},{remove:'cell_door'},
  {fade:'out',time:.4},
  ...rm('c3_mi_cell','c3_pa_cell'),
  {place:true,x:15,y:8,dir:'down'},
  {spawn:{id:'c3_mi',sprite:'mirka',x:14,y:9,dir:'up'}},{spawn:{id:'c3_pa',sprite:'patty',x:16,y:9,dir:'up'}},
  {npc:'c3_ho',set:{x:15,y:10,dir:'up'}},
  {fade:'in',time:.4},
  {say:'袋の中から、全員分の 装備が\nきちんと 畳まれて 出てきた。\n綴石は 小箱に 整理済みだ。'},
  returnGear,
  {sfx:'equip'},
  ho('傷ひとつつけておりません。\nついでに磨いておきました。','honest_smile'),
  {say:'武器が ぴかぴかに 磨かれている！\n（装備していた武器が +1 された）'},
  pa('……メモメモ。\n「裏切り、実は忠義」。\n見出しは「骨の髄まで」で。','patty_memo'),
  mi('……ばか。\nばかばか！\n先に言え！','mirka_teary'),
  ho('敵を欺くには、まず味方から、\nでございます。\n……ご心配をおかけしました。','honest_smile'),
  {js:G=>{const st=G.state;const h=st.chars.honest,s=st.chars.shiori;st.vars._c3_holv=Math.max(h?h.lv:1,(s?s.lv:1)+1);}},
  {js:async G=>{await G.ev.one({join:'honest',lv:G.state.vars._c3_holv,silent:true},{});G.sys.setParty(['shiori','milka','honest','patty'].filter(id=>G.state.roster.includes(id)));}},
  {sfx:'join'},{say:'ホネストが 仲間に 戻った！'},
  {give:'k_jail_keys'},
  ho('まずは 一杯。\n牢屋の冷えには、\nあたたかい紅茶でございます。','honest_smile'),
  {heal:'all'},{say:'全員の HPと MPが 回復した。'},
  {set:'f_c3_honest'},
  // Bertrand
  {face:'player',dir:'down'},{face:'c3_ho',dir:'down'},
  {sfx:'door'},
  BERT('……私も出ていいのか。\n規則違反だぞ。'),
  sh('規則書、一枚くらい\n破いてもいいんじゃないか？'),
  BERT('…………。'),
  {sfx:'c3_rip'},{say:'ベルトランは 規則書から 一枚、\nびりっと 破り取った。'},
  BERT('……脱獄の規則は、今\n無くなった。\n私は王都で、娘の様子を見る。'),
  BERT('……礼は言わんぞ。\n規則にないからな。'),
  {move:'bertrand_cell',path:[[15,17],[12,17],[12,19]],speed:4},
  {remove:'bertrand_cell'},
  {set:'f_s3_3'},
  ho('看守は ただいま 交代の\n時間でございます。\n……戻ってくる前に 参りましょう。'),
  ho('看守の 前方三歩に 入らなければ\n見つかりません。\n出口は 南西の 排水溝でございます。'),
  pa('排水溝……また ドブ……','patty_sad'),
  {move:'c3_ho',path:[[15,9]],speed:5},
  {move:'c3_mi',path:[[15,9]],speed:5},{move:'c3_pa',path:[[15,9]],speed:5},
  ...rm('c3_ho','c3_mi','c3_pa'),
  goal('看守に 見つからずに、南西の 排水溝へ'),
  tip('看守の 向いている 方向の 前方3マス（奥は 左右にも 少し広がる）に 入ると 見つかります。\n東の 看守部屋の 前を 通って、南の 通路へ 回り込みましょう。'),
];
// 看守 (field watcher): caught → E37-type battle (escape allowed)
E.ev_c3_caught_b1=[
  {emote:'jailer',icon:'!'},
  JAILER('こらーっ！ 脱獄だーっ！\n……えっ、骸骨？ 執事？\nと、とにかく 止まれーっ！'),
  {battle:'g_c3_jailers',bg:'castle',
    win:[{say:'看守たちは 目を回して 伸びている……。'},ho('しばらくは 起きてこないでしょう。\n……お布団を かけて差し上げます。','honest_smile'),
      {remove:'jailer',persist:false},{js:G=>{G.state.vars.c3_ko_jailer=1;}}],
    flee:[{fade:'out',time:.3},{place:true,x:15,y:9,dir:'down'},{fade:'in',time:.3},{say:'なんとか 牢の前まで 逃げ戻った……。'}]},
];
E.ev_castle_b1_jailer=[{if:{all:[ch3,'f_c3_honest']},then:[{call:'ev_c3_caught_b1'}],else:[JAILER('静かにしろ！\n反省文の書き取りが\n終わっておらんぞ！')]}];
E.ev_castle_b1_cell_door=[{say:'頑丈な 鉄格子だ。\n鍵が かかっている……。'}];
E.ev_castle_b1_bertrand_cell=[{if:'f_c3_honest',then:[BERT('……行け。')],else:[BERT('……看守は 三分おきだ。')]}];
E.ev_castle_b1_cell_prisoner=[{random:[
  [N('反省文を書く囚人','oldman')('『二度と栞を拝みません』……\nこれで 六十三回目……\nあと 三十七回……。'),sh('拷問が 書き取りって、\n平和な国だな……')],
  [N('反省文を書く囚人','oldman')('わしは 家の 玄関に 小さな\n栞を 挿しとっただけなんじゃ。\n孫が 生まれた日の 記念にのう。')],
  [N('反省文を書く囚人','oldman')('看守の 兄ちゃんはな、\n誤字を 見つけると 喜ぶんじゃ。\nだから わざと 一個 入れとる。')]]}];
E.ev_c3_b1_desk=[{js:async G=>{const p=G.field.pl;const[dx,dy]=G.field.DIRS[p.dir];const ch=G.field.map.at(p.x+dx,p.y+dy);
  if(ch==='u')await G.ui.say({text:'反省文の 書き取り机だ。\n『二度と栞を拝みません』×100\n……字が 震えている。'});}}];
E.ev_castle_b1_storage_shelf=[{say:'看守部屋の 預かり棚だ。\n札だけが 残っていて、中身は 空っぽ。\n（ホネストが 全部 持ち出したらしい）'}];
E.ev_castle_b1_stairs_locked=[{if:'f_c3_honest',then:[ho('階段の上は 近衛兵の 詰所でございます。\n正面からは 無理ですな。\n排水溝へ 参りましょう。'),back],else:[back]}];
/* drain → kitchen */
E.ev_castle_b1_drain=[
  {if:'!f_c3_honest',then:[{end:true}]},
  {say:'床に 大きな 排水溝の 格子が ある。'},
  ho('鍵束の 一番小さい 鍵で……\nはい、開きました。','honest_smile'),
  pa('また ドブですか……\n大王のこと 思い出しちゃう……','patty_sad'),
  mi('ええい、泣き言を言うな。\n余も 嫌じゃ。','mirka_pout'),
  {set:['f_c3_drain','f_c3_b1_open']},
  {sfx:'stairs'},
  {warp:'castle_1f',x:5,y:24,dir:'up'},
];
E.ev_castle_b1_drain_grate=E.ev_castle_b1_drain;
/* ================================================================ C3-03 城1F（厨房・近道） */
GAME.patchMap('castle_1f',{
  onEnter:[{event:'ev_c3_chef_meet',if:{all:[ch3,'f_c3_drain','!f_c3_chef']}},{event:'ev_c3_storm_in',if:{all:[ch3,'f_c3_storm','!f_c3_storm1']}}],
  npcs:[{id:'c3_pokko',sprite:'pokko_guard',x:13,y:20,dir:'left',talk:'ev_c3_pokko',if:{all:[ch3,'f_s1_2','f_c3_drain','!f_c3_storm']}}],
  variants:{
    chef:[{if:ch3,talk:'ev_c3_chef'}],nyankov:[{if:ch3,talk:'ev_c3_nyankov'}],
    guard_p1:[{if:ch3,talk:'ev_c3_guard_talk'},{if:{all:[ch3,{any:['f_s1_3','f_c3_storm',{var:'c3_ko_guard_p1',gte:1}]}]},hidden:true}],
    guard_p2:[{if:ch3,talk:'ev_c3_guard_talk'},{if:{all:[ch3,{any:['f_s1_3','f_c3_storm',{var:'c3_ko_guard_p2',gte:1}]}]},hidden:true}],
    guard_gate:[{if:ch3,talk:'ev_c3_guard_gate'}]},
  triggers:[
    {id:'c3_front',x:18,y:28,w:4,on:'step',if:{all:[ch3,{any:['!f_c3_gougai','f_c3_storm']}]},event:'ev_c3_front_block'},
    {id:'c3_pokko_meet',x:11,y:22,w:2,on:'step',if:{all:[ch3,'f_s1_2','!f_s1_3','!f_c3_storm']},event:'ev_c3_pokko'},
  ],
});
E.ev_c3_chef_meet=[
  {set:'f_c3_chef'},
  {say:'排水溝を 抜けると、そこは\n湯気の立つ 厨房だった。'},
  {emote:'chef',icon:'!'},
  CHEF('あら、脱獄？\nちょうどいいわ、王様の\n晩ごはん、持っていって。'),
  sh('……え、通報しないの？','shiori_surprise'),
  CHEF('最近、王様、ほとんど\n召し上がらないのよ。\n昔は大食いだったのに。'),
  CHEF('魚の目玉の 煮付けなんて\n三杯は おかわりしたのよ。\n……心配でねえ。'),
  {give:'i_bread2',n:3},
  ho('料理長は 昔から、こういう方で\nございます。','honest_smile'),
  goal('2階の 書庫へ（東の 詰所に 階段がある）'),
];
E.ev_c3_chef=[{if:'f_c3_storm',then:[CHEF('王様、目を覚ました？\nじゃあ大盛りを作らなきゃ！\n……え、まだ？ 急いでちょうだい！')],
  else:[{random:[[CHEF('パンは 持った？\n脱獄は 体力勝負よ！')],[CHEF('近衛兵の 坊やたちも、\n夜食は 欠かさず 食べに来るの。\n悪い子たちじゃ ないのよ。')]]}]}];
E.ev_c3_nyankov=[{if:'f_c3_storm',then:[{say:'猫大臣ニャンコフ卿は、\n玉座の上で 丸くなって 寝ている。\n……騒ぎなど どこ吹く風だ。'}],
  else:[{say:'猫大臣ニャンコフ卿は、\n玉座の上で あくびをした。'},mi('……余の玉座より\n座り心地が よさそうじゃな。','mirka_pout')]}];
E.ev_c3_guard_gate=[{if:'f_c3_storm',then:[GUARD('姫様が お戻りに なられた……\n我々は 何を 守っていたのだ……')],
  else:[{say:'近衛兵は 立ったまま 寝ている……。\n「……ぐう……交代は まだか……」'}]}];
E.ev_c3_guard_talk=[{call:'ev_c3_caught_1f'}];
E.ev_c3_front_block=[{if:'f_c3_storm',then:[li('父上は 上だ。\n……ここで 引き返すわけには\nいかない。','lisette_serious'),back],
  else:[{say:'城の正門は 固く 閉ざされている。\n外には 衛兵が 大勢いる……。'},ho('正面は 危険でございます。\n上の階へ 参りましょう。'),back]}];
E.ev_c3_caught_1f=[
  {js:G=>{const id=G.state.vars.c3_seer||'guard_p1';G.state.vars._c3_seer=id;}},
  {emote:'guard_p1',icon:'!',wait:false},{emote:'guard_p2',icon:'!'},
  GUARD('む!? 地下牢の 囚人か！\n曲者だ、であえーっ！'),
  {battle:'g_c3_patrol',
    win:[{say:'近衛兵たちを 黙らせた！'},{js:G=>{const id=G.state.vars._c3_seer;G.state.vars['c3_ko_'+id]=1;}},{js:G=>G.field.refresh()}],
    flee:[{fade:'out',time:.3},{place:true,x:8,y:24,dir:'up'},{fade:'in',time:.3},{say:'厨房まで 逃げ戻った……。'}]},
];
/* S1 ポッコ（近衛兵の衣装） */
E.ev_c3_pokko=[
  {if:'f_s1_3',then:[POKKO('へへっ、みんな 「交代の時間」\nだって 信じてくれました！\n……演技、うまく なったかな。'),{end:true}]},
  {set:'f_s1_3'},
  {emote:'c3_pokko',icon:'!'},
  POKKO('へへっ、近衛兵の衣装、\n劇場から借りてきました！\nこっちの通路は見張りが'),
  POKKO('いません！ どうぞ！\n……「ここは通さねえ」\nじゃなくて、「どうぞ」です！'),
  sh('ポッコ!?\nお前、なんで ここに……','shiori_surprise'),
  POKKO('オーディションの あと、\n劇場の 衣装部屋の 番を\nしてたんです。'),
  POKKO('巡回の 兵隊さんたちには\n「交代の時間です！」って\n言っときました！','pokko_guard'),
  mi('……台詞が あるではないか。\nよい 声じゃ。','mirka_smile'),
  POKKO('……！\nえへへ……！'),
  {say:'巡回の 近衛兵たちが ぞろぞろと\n持ち場を 離れていく……。\n（1Fの 巡回が いなくなった）'},
  {js:G=>G.field.refresh()},
];

/* ================================================================ C3-04 王女リゼット / C3-05 隠し通路 (castle_2f) */
D.maps.castle_2f.tileIf=[...(D.maps.castle_2f.tileIf||[]),{if:'f_c3_passage',tiles:[[18,4,'_'],[20,4,'_'],[19,2,'s']]}];
GAME.patchMap('castle_2f',{
  variants:{lisette_lib:[{if:ch3,talk:'ev_c3_lisette'}]},
  onEnter:[{event:'ev_c3_2f_storm',if:{all:[ch3,'f_c3_storm','!f_c3_2f_storm']}}],
  triggers:[
    {id:'c3_lib_door',x:8,y:14,on:'step',if:{all:[ch3,'!f_c3_lisette']},event:'ev_c3_lisette'},
    {id:'c3_butler',x:21,y:3,w:9,h:6,on:'step',if:{all:[ch3,'!f_c3_butler']},event:'ev_c3_butler'},
    {id:'c3_escape',x:19,y:2,on:'step',if:{all:[ch3,'f_c3_passage','!f_c3_storm']},event:'ev_c3_escape'},
  ],
});
E.ev_castle_2f_lisette_lib=[{call:'ev_c3_lisette'}];
E.ev_c3_lisette=[
  {if:'f_c3_lisette',then:[{end:true}]},
  {set:'f_c3_lisette'},
  {move:'player',path:'to 6,13',speed:4,face:'left'},
  outParty([[1,0,'left'],[2,0,'left'],[1,-1,'left']],'left'),
  {say:'高い本棚に 囲まれた 書庫。\n机の上には 本の山。\n金髪の 三つ編みの 少女が 本を 読んでいる。'},
  {emote:'lisette_lib',icon:'!'},
  {face:'lisette_lib',dir:'right'},
  {sfx:'slash'},{say:'少女は 傍らの 槍を 掴んで 構えた！'},
  LIZ('誰だ！\n……近衛兵、ではないな。'),
  mi('…………。'),
  {emote:'lisette_lib',icon:'…',time:1.4},
  LIZ('……あなた。\nどこかで、会ったことが……','lisette_dress_stutter'),
  mi('……初対面じゃ。','mirka_serious'),
  LIZ('いや……でも……\n（こめかみを押さえる）\n……ごめんなさい。気のせいだ。','lisette_dress_sad'),
  {set:'f_c3_deja'},
  LIZ('私は第一王女リゼット。\n勇者様……いえ、勇者{var:c3hero}を\n疑ったせいで、ここに'),
  LIZ('閉じ込められている。\nあなたたちは、\n劇場の騒ぎの人たちだな。'),
  pa('王女殿下！ グランデ日報の\nパティです！ 取材を――','patty_smile'),
  LIZ('あ、あとで！','lisette_dress_stutter'),
  LIZ('父上は、勇者様の赤筆で\n書き換えられている。\n私はそれを調べていた。'),
  LIZ('……これを見てくれ。'),
  {c3_page:'history'},
  sh('原典の頁……\n人間のバックアップか。'),
  LIZ('ばっくあっぷ……？'),
  sh('こっちの話。'),
  LIZ('私も連れていってほしい。\n父上を、取り戻したい。','lisette_dress'),
  mi('……よかろう。\n姫の頼みを聞くのは、\n魔王の伝統じゃ。','mirka_smug'),
  LIZ('魔王!?\n……い、いや、今はいい！\n今は気にしない！','lisette_dress_stutter'),
  {fade:'out',time:.4},{remove:'lisette_lib'},{fade:'in',time:.4},
  {join:'lisette',lv:20,msg:'リゼットが 仲間に 加わった！'},
  {set:['f_c3_lizette']},
  {spawn:{id:pid('lisette'),sprite:'lisette',x:4,y:13,dir:'right'}},
  li('……着替えるのが 早い？\n姫は 早着替えも 嗜みだ。','lisette_smile'),
  ho('鎧の 下に ドレス……いえ、\nドレスの 下に 鎧でございましたか。','honest_smile'),
  li('それから……来てくれ。'),
  {move:pid('lisette'),path:'to 2,8',speed:4,face:'up'},
  {move:'player',path:'to 3,8',speed:4,face:'up'},
  {sfx:'save'},{set:'f_c3_lisette_shiori'},{js:G=>G.field.refresh()},
  {say:'本棚の 裏から、小さな 栞が 現れた。'},
  li('栞狩りの時、一本だけ\n本棚の裏に隠したんだ。\n……私の、小さな反抗だ。','lisette_smile'),
  th('（王家の 栞……\nちゃんと 生きてる）'),
  li('それと、ここから出る道もある。\n『王家の歴史 第十三巻』を\n引くと、隠し通路が開く。'),
  li('子どもの頃、父上と\nかくれんぼを した道だ。'),
  {move:pid('lisette'),path:[[3,8]],speed:6},...rm(pid('lisette')),
  backParty,
  goal('本棚の『王家の歴史 第十三巻』を 調べる'),
  tip('リゼットは 控えに 入りました。メニューの 並び替えで 戦闘メンバーを 入れ替えられます。'),
];
E.ev_castle_2f_book13=[
  {if:'!f_c3_lisette',then:[{say:'『王家の歴史 第十三巻』……\n分厚い本だ。\nなぜか 引き抜けない。'},{end:true}]},
  {if:'f_c3_passage',then:[{say:'『王家の歴史 第十三巻』だ。\n手前に 傾いている。'},{end:true}]},
  {say:'『王家の歴史 第十三巻』を\n手前に 引いた。'},
  {sfx:'door'},{shake:.6,power:3},
  {set:'f_c3_passage'},{remap:true},
  {say:'ごごごご……\n書庫の 東の壁が 横に 滑った！'},
  li('父上……\nこの音、昔と 変わらないな。','lisette_smile'),
  goal('隠し通路から 城の 外へ（執事室を 経由）'),
];
E.ev_castle_2f_book_summon=[{say:'『勇者召喚の儀　記録』\n……頁が ごっそり 破り取られている。'}];
E.ev_c3_butler=[
  {set:'f_c3_butler'},
  ho('懐かしい。二百年、\nここで王国の執事見習いも\n兼ねておりました。','honest_smile'),
  ho('……王様は、よく紅茶を\n褒めてくださいました。\nお優しい方です。'),
  mi('……二百年も 見習いか。','mirka_pout'),
  ho('はい。王国の 執事は 奥が深う\nございますので。','honest_smile'),
];
E.ev_c3_escape=[
  {say:'通路の 先に、地下へ 続く\n細い 隠し階段が ある。'},
  li('この先は 城の西、\nささやきの森へ 抜けられる。'),
  {choice:'城を 抜け出しますか？',options:['抜け出す','まだ'],cancel:1,then:[[
    {set:'f_c3_escaped'},{sfx:'stairs'},
    {warp:'forest_path',x:12,y:22,dir:'up'},
  ],[back]]},
];
E.ev_c3_2f_storm=[{set:'f_c3_2f_storm'},li('3階へは 西の 階段だ。\n父上の 私室と……\n近衛の 詰所がある。','lisette_serious')];

/* ================================================================ C3-06 ささやきの森 */
GAME.patchMap('forest_path',{
  onEnter:[{event:'ev_c3_forest_in',if:{all:[ch3,'f_c3_escaped','!f_c3_forest']}}],
  triggers:[
    {id:'c3_article',x:6,y:12,w:15,on:'step',if:{all:[ch3,'f_c3_forest','!f_c3_article']},event:'ev_c3_article'},
    {id:'c3_gougai',x:12,y:20,w:2,on:'step',if:{all:[ch3,'f_c3_resonance','!f_c3_gougai']},event:'ev_c3_gougai'},
    {id:'c3_back',x:12,y:23,w:2,on:'step',if:{all:[ch3,'!f_c3_resonance']},event:'ev_c3_forest_block'},
  ],
});
E.ev_c3_forest_in=[
  {set:'f_c3_forest'},
  {say:'隠し階段を 抜けると、\nそこは 深い森の 中だった。'},
  {wait:.4},
  {say:'……ひそひそ……ひそひそ……',who:'？？？'},
  pa('な、何か 聞こえません？','patty_surprise'),
  li('ささやきの森だ。\nここの木は、噂話が好きなんだ。','lisette'),
  li('森の奥に 栞神殿がある。\n原典の頁は そこに 眠っている。','lisette_serious'),
  goal('森の奥の 栞神殿へ'),
];
E.ev_c3_forest_block=[li('戻るのは 父上の 頁を\n手に入れてからだ。'),back];
const GOSSIP=[
  ['聞いた？','勇者様が 王様を……','聞いた聞いた'],
  ['魔王が 生きてるって','うそー','ほんとー'],
  ['お城の 骸骨の 執事、\n実は いい人なんだって','骨だけに 骨のある人','うまいこと言うねー'],
  ['姫様が 脱走したって','かっこいいー','三つ編み 揺れてたー'],
  ['兵士Aが 主役なんだって','誰それ','知らなーい'],
  ['号外が 出るらしいよ','号外ってなに？','すごい ニュースのことー'],
];
const gossip=(i)=>{const g=GOSSIP[i%GOSSIP.length];return g.map((t,k)=>({say:t,who:['木A','木B','木C'][k%3]}));};
E.ev_forest_path_talking_tree1=[{random:GOSSIP.map((_,i)=>gossip(i))}];
E.ev_forest_whisper1=[{if:{any:['f_c3_whisper1',{not:ch3}]},then:[{end:true}]},{set:'f_c3_whisper1'},...gossip(0),mi('……木のくせに 耳が早いのう。','mirka_pout')];
E.ev_forest_whisper2=[{if:{any:['f_c3_whisper2',{not:ch3}]},then:[{end:true}]},{set:'f_c3_whisper2'},...gossip(1),mi('生きとるわ！\n……あ。','mirka_angry'),ho('魔王様、木に 返事を なさっては……')];
E.ev_c3_article=[
  {set:'f_c3_article'},
  outParty(),
  pa('皆さん、ちょっと待って。\nわたし、記事を書きます。\n今のうちに。','patty_serious'),
  pa('王様は赤筆で操られてる。\n元老ヴァレリウスは\nそれで儲けてる。'),
  pa('……でも、わたしの新聞は\n小さいから、印刷所が\nないんです。','patty_sad'),
  sh('ダリアの宿の地下、\n広かったよな。'),
  pa('！ 宿の地下で刷れば！\nティモ君に挿絵を\n頼んで……！','patty_smile'),
  {sfx:'c3_coo'},{spawn:{id:'c3_pigeon',sprite:'c3_pigeon',x:12,y:9,dir:'down',solid:false}},
  {move:'c3_pigeon',path:'to 12,11',speed:4},
  pa('日報社の 伝書鳩、\nポッポちゃんです！\nお願い、ダリアさんの宿まで！','patty_smile'),
  {say:'パティは 原稿を 丸めて、\n鳩の 足に 結びつけた。'},
  {sfx:'c3_coo'},{move:'c3_pigeon',path:'U6',speed:7},...rm('c3_pigeon'),
  li('……記事で 城を 動かすのか。\n剣より 強いかも しれないな。','lisette_smile'),
  backParty,
  note('c3_article','パティの 記事を 伝書鳩に 託した（ダリアの宿の地下で 印刷）'),
];

/* ================================================================ C3-07 栞神殿 1F（索引）・2F（原典書庫） */
// index letter tiles (あいうえ on the four index plates; the door itself is 「お」)
const LET={'あ':13,'い':17,'う':11,'え':15};
for(const ch in LET){D.tilesets.ts_shrine.tiles[ch]={under:'o',noEnc:true,draw:(g,x,y)=>{g.font='bold 18px '+G.FF;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='rgba(30,20,60,.55)';g.fillText(ch,x+17,y+17);g.fillStyle='#fff6c8';g.fillText(ch,x+16,y+16);g.textAlign='left';}};}
D.maps.shrine_1f.tileIf=[...(D.maps.shrine_1f.tileIf||[]),{if:true,tiles:Object.entries(LET).map(([c,x])=>[x,9,c])}];
GAME.patchMap('shrine_1f',{onEnter:[{event:'ev_c3_shrine_in',if:{all:[ch3,'!f_c3_shrine']}}]});
E.ev_c3_shrine_in=[
  {set:'f_c3_shrine'},
  {say:'栞の形をした 柱が 並ぶ、\n白い 回廊。'},
  li('ここが 栞神殿……\n子どもの頃に 一度だけ 来た。','lisette'),
  ho('入口の 栞は 神官様が\n守っておられますな。'),
];
E.ev_shrine_1f_shrine_priest=[{if:ch3,then:[
  SPRIEST('ようこそ、栞神殿へ。\nこの栞だけは、勅令でも\n折らせませぬ。'),
  SPRIEST('奥の扉は 「索引」の扉。\n床の文字を 正しい順に\n踏めば 開きます。'),
  SPRIEST('……世の 始まりの 順番、\nと 申しましょうか。\n「あ」から 始まるのです。'),
  {if:'f_c3_index',then:[SPRIEST('原典書庫には 国民 全員の\n頁が 眠っています。\nどうか お静かに。')]}],
 else:[SPRIEST('栞神殿へ ようこそ。')]}];
const idxStep=(ch)=>[{js:async G=>{const v=G.state.vars;if(G.state.flags.f_c3_index)return;const order=['あ','い','う','え'];const n=v.c3_idx||0;
  if(order[n]===ch){v.c3_idx=n+1;G.sfx('ok');await G.ui.say({text:`「${ch}」の文字が 淡く 光った。`});
    if(v.c3_idx>=4){G.sfx('door');G.state.flags.f_c3_index=true;await G.ui.say({text:'奥の扉に 刻まれた 「お」の文字が\nまばゆく 光り――\n扉が 静かに 開いた！'});}}
  else{v.c3_idx=ch==='あ'?1:0;G.sfx(ch==='あ'?'ok':'no');await G.ui.say({text:ch==='あ'?'「あ」の文字が 淡く 光った。':'光が すうっと 消えてしまった……。'});}}}];
E.ev_shrine_1f_index1=idxStep('う');E.ev_shrine_1f_index2=idxStep('あ');E.ev_shrine_1f_index3=idxStep('え');E.ev_shrine_1f_index4=idxStep('い');
E.ev_shrine_1f_index_door=[{say:'扉には 大きく 「お」の 文字。\n床には 「う」「あ」「え」「い」の\n索引の 札が 並んでいる。'},
  pa('あいうえお順……？\n「お」が 最後、ってことですね！','patty_smile'),back];
// 2F
for(const w of D.maps.shrine_2f.warps||[])if(w.to==='shrine_3f'){const c={any:[{not:ch3},'f_c3_page']};w.if=w.if?{all:[w.if,c]}:c;}
GAME.patchMap('shrine_2f',{
  onEnter:[{event:'ev_c3_archive_in',if:{all:[ch3,'!f_c3_archive']}}],
  triggers:[
    {id:'c3_up_block',x:15,y:2,w:2,on:'step',if:{all:[ch3,'!f_c3_page']},event:'ev_c3_up_block'},
    {id:'c3_kingshelf',x:27,y:3,w:3,on:'action',if:ch3,event:'ev_c3_kingshelf'},
    {id:'c3_ownshelf',x:2,y:6,w:2,on:'action',if:ch3,event:'ev_c3_ownshelf'},
    {id:'c3_shelves',x:1,y:1,w:30,h:25,on:'action',if:ch3,event:'ev_c3_shelf'},
  ],
});
E.ev_c3_archive_in=[{set:'f_c3_archive'},{say:'見渡す限りの 書架。\n一冊一冊に、誰かの 名前が\n記されている……。'},
  li('国民 全員の 原典の頁……\n王家の頁は 奥、\n北東の 書架の はずだ。','lisette_serious'),goal('原典書庫の 北東の 書架で、王の頁を 探す')];
E.ev_c3_up_block=[li('待ってくれ、\n父上の頁を 先に！','lisette_serious'),back];
E.ev_c3_kingshelf=[
  {if:'f_c3_page',then:[{say:'王家の 書架だ。\n歴代の 王の 頁が 並んでいる。'},{end:true}]},
  li('オーギュスト……\nオーギュスト十三世……\nあった！ 父上の頁だ！','lisette_surprise'),
  {c3_page:'origin'},
  li('……少し頼りない、\nは余計だ。\nでも……父上だ。','lisette_smile'),
  {give:'k_original_page'},{set:'f_c3_page'},
  ho('王様らしい 頁で ございますな。','honest_smile'),
  goal('栞神殿の 最上階へ'),
];
E.ev_c3_ownshelf=[
  {if:'f_c3_ownpage',then:[{say:'「兵士A」の 書架だ。\n「名前なし。役なし。」'},{end:true}]},
  {set:'f_c3_ownpage'},
  sh('……俺の頁も、あるかな。'),
  {say:`「${PL}」の 書架……\n空っぽだ。一枚も ない。`},
  {say:'その隣、「兵士A」の 書架。\n一枚だけ 頁が 挟まっている。\n「名前なし。役なし。」'},
  sh('……はは。だよな。','shiori_sad'),
  mi('そなたの頁は、\n余が書いてやる。いつかな。','mirka_smile'),
  pa('わたしも 取材して\n書きます！ 号外で！','patty_smile'),
];
const PAGES=[['パン屋ミーナ','焼きたての匂いで\n人を 笑顔にする娘'],['ベルトラン','規則を愛し、\n規則に 悩む男'],['ダリア','どこにでも 宿を建てる、\n商魂たくましい 女将'],
  ['ティモ','見たものを ぜんぶ 描きたい、\n絵描きの 少年'],['ジャン','パン屋の 婚約者。\n気が弱いが、根は まっすぐ'],['アン','爆発を 恐れない、\n見習い 推敲師'],
  ['ゴードン','負けず嫌いの 記者。\n実は 誰より 号外を 待っていた'],['プルル','勇者に なりたい スライム'],['ポッコ','台詞の ない役者。\n声は 大きい'],
  ['ドッスン','やられ役組合の 長。\n誰より 倒れ方が うまい'],['ガロン','王の剣。\n豪快で、涙もろい'],['料理長','王の 胃袋を 四十年 守る女'],['ヴァレリウス','（頁の 後半が 金粉で 塗りつぶされている）']];
E.ev_c3_shelf=[{js:async G=>{const p=G.field.pl;const[dx,dy]=G.field.DIRS[p.dir];const ch=G.field.map.at(p.x+dx,p.y+dy);if(ch!=='D')return;
  const v=G.state.vars;v.c3_shelf=((v.c3_shelf||0)+1+Math.floor(Math.random()*3))%PAGES.length;const[n,t]=PAGES[v.c3_shelf];
  await G.ui.say({text:`原典の頁が 一枚 挟まっている。\n『${n}：${t.replace('\n','')}』`});}}];
E.ev_shrine_2f_yakufuda=[
  {if:'f_c3_yakufuda3',then:[{say:'書見台には もう 何も ない。'}],else:[
    {say:'中央の 書見台に、\n古びた 札が 置かれている。'},
    {give:'k_yakufuda3'},{set:'f_c3_yakufuda3'},
    {unlockJob:['timereader','director','shadow']},
    ho('第三幕の 役札……\n刻読み、座長、影法師。\n新しい ロールでございますな。'),
    li('役札……？\nロール……？\n……旅の人たちは 不思議だな。','lisette_surprise')]}];

/* ================================================================ C3-08 ブックエンド / C3-09 共鳴 (shrine_3f) */
GAME.patchMap('shrine_3f',{
  npc:{thomas:{if:{all:[ch3,'f_c3_thomas_here']}}},
  npcs:[{id:'c3_bkr',sprite:'c3_bookend_r',x:12,y:6,dir:'down',static:true,noTurn:true,talk:'ev_c3_bookend',if:{all:[ch3,'!f_c3_bookend']}},
        {id:'c3_bkl',sprite:'c3_bookend_l',x:8,y:6,dir:'down',static:true,noTurn:true,talk:'ev_c3_bookend',if:{all:[ch3,'!f_c3_bookend']}}],
});
E.ev_c3_bookend=[
  {if:'f_c3_bookend',then:[{end:true}]},
  {say:'栞神の間。\n生き残りの 大栞が、静かに 光っている。\n左右には、巨大な 本立ての 石像。'},
  {shake:.5,power:2},
  BKR('ここより先は、栞神の間。\n挟まれる覚悟のある者だけ\n進むがいい。'),
  BKL('覚悟のある者、挟む。\n覚悟のない者、もっと挟む。'),
  sh('どっちにしろ挟むんじゃん。','shiori_angry'),
  BKR('問答 無用。'),BKL('本は 静かに 読むもの。'),
  {battle:'g_c3_b08',boss:true,noFlee:true},
  {set:'f_c3_bookend'},{js:G=>G.field.refresh()},
  {say:'ブックエンドは 崩れ落ち、\nただの 本立てに 戻った。'},
  {call:'ev_c3_resonance'},
];
E.ev_c3_resonance=[
  {move:'player',path:'to 10,7',speed:3,face:'up'},
  outParty([[-1,1,'up'],[1,1,'up'],[0,2,'up'],[-1,2,'up']],'up'),
  {say:'大栞に、そっと 手を 触れた。'},
  {flash:'#fff',time:.4},{stopMusic:true},
  {c3_flash:true},
  {fade:'out',time:.01},{fade:'in',time:.6},
  sh('はぁっ……はぁっ……！','shiori_surprise'),
  pa(`${PL}さん!?`,'patty_surprise'),
  sh('……見えた。\n同じ場面が、何回も。\n何十回も。','shiori_serious'),
  sh('スタッフロールが流れて……\n最後で……\n巻き戻って……','shiori_sad'),
  mi('…………。','mirka_serious'),
  th('（俺、あの場所にいた……？\nあれは、栞から見た……）'),
  {set:'f_c3_thomas_here'},{spawn:{id:'c3_thomas',sprite:'thomas',x:11,y:5,dir:'down'}},
  {move:'c3_thomas',path:[[11,6]],speed:2,face:'down'},
  {music:'melancholy'},
  THOMAS('おお……おぬしか。\n……百一回目……\nいや、はじめましてかの。'),
  THOMAS('すまんのう。最近は、\n物忘れがひどくてのう。\n栞が、どんどん折れるから……'),
  sh('栞が折れると……\n爺さんの物忘れがひどくなる？','shiori_surprise'),
  THOMAS('はて……わし、\nそんなこと言うたかの。'),
  THOMAS('……ああ、そうじゃ。\nこれを。番人どもが\n挟んどった 栞じゃ。'),
  {give:'a_goldmark'},
  THOMAS('ほっほ。\nまたのう、……誰じゃったかの。'),
  {move:'c3_thomas',path:[[11,5],[12,5]],speed:2},{fade:'out',time:.5},...rm('c3_thomas'),{unset:'f_c3_thomas_here'},{fade:'in',time:.5},
  {set:'f_c3_resonance'},{js:G=>G.field.refresh()},
  li('……今の ご老人は？\nいつも 大栞堂に いる……','lisette_surprise'),
  ho('…………。\nさて。頁は 手に入りました。\n王都へ 戻りましょう。'),
  backParty,
  {restoreMusic:true},
  {say:'大栞が 温かく 光っている。\n（ここで セーブが できる）'},
  goal('森を 抜けて、王都へ 戻る'),
];
E.ev_shrine_3f_great_shiori=[{if:'f_c3_resonance',then:[{say:'生き残りの 大栞だ。\n触れると、ほんのり 温かい。'},{saveMenu:true}],else:[{say:'大きな 栞が、静かに 光っている。'}]}];
E.ev_shrine_3f_thomas=[THOMAS('……はて。')];

/* ================================================================ 自由航行（オカメさん, after the shrine） */
const sail=[{fade:'out',time:.5},{vehicle:'boat',map:'world_main',x:33,y:23,dir:'down'},
  {warp:'world_main',x:33,y:23,dir:'down',vehicle:'boat',fade:false,enterEvents:false},{js:G=>G.field.refresh()},{sfx:'boat'},{fade:'in',time:.6},
  {say:'オカメさんの 背中に 乗った。\n（川の上を 自由に 進める。岸に 寄せると 降りられる）'}];
const okameC3=(other,tx,ty,d)=>[{if:'!f_c3_resonance',then:[OKAME('ふあぁ……\n向こう岸かい……？'),{warp:other,x:tx,y:ty,dir:d}],else:[
  OKAME('おや……ずいぶん 顔つきが\n変わったねえ……\nどこへ 行こうかねえ……'),
  {choice:'どうしますか？',options:['向こう岸へ','川を 自由に 旅する','やめる'],cancel:2,then:[[{warp:other,x:tx,y:ty,dir:d}],
    [OKAME('中州も、小島も……\nのんびり 回ろうねえ……'),...sail],[OKAME('はいはい……\n待ってるよう……')]]}]}];
E.ev_c3_okame_n=okameC3('ferry_s',6,5,'down');E.ev_c3_okame_s=okameC3('ferry_n',6,4,'up');
GAME.patchMap('ferry_n',{variants:{okame:[{if:{var:'chapter',gte:3},talk:'ev_c3_okame_n'}]}});
GAME.patchMap('ferry_s',{variants:{okame:[{if:{var:'chapter',gte:3},talk:'ev_c3_okame_s'}]}});
/* マリナの客演石（浅瀬の小島） */
E.ev_shoal_island_mermaid=[
  {if:'f_c3_marina',then:[MARINA('ららら……\nまた 聞きにきてね。\n歌は 減らないから。')],else:[
    MARINA('あら、珍しい。\n亀に 乗って 来たの？\n……一曲、聞いていく？'),
    {music:'blessing'},
    {say:'♪ 波の 頁を めくっても\n　 同じ 歌は 二度と ない',who:'マリナ'},
    {choice:'歌を 聞き続けますか？',options:['聞き続ける','立ち去る'],cancel:1,then:[[],[{restoreMusic:true},MARINA('……そう。\nまた 来てね。'),{end:true}]]},
    {say:'♪ 栞を 挟んで 眠っても\n　 朝は ちゃんと 続きから',who:'マリナ'},
    mi('……良い 声じゃな。','mirka_smile'),
    {choice:'歌を 聞き続けますか？',options:['聞き続ける','立ち去る'],cancel:1,then:[[],[{restoreMusic:true},MARINA('最後まで 聞かない人、\n多いのよね。'),{end:true}]]},
    {say:'♪ ららら　終わりの 先にも\n　 波は 寄せて 返すから',who:'マリナ'},
    {restoreMusic:true},
    MARINA('最後まで 聞いてくれたのは\nあなたたちが 初めて。\nお礼に、これ あげる。'),
    {give:'g_marina'},{set:'f_c3_marina'},
    pa('人魚の 歌……\n特ダネです！','patty_smile')]}];

/* ================================================================ C3-10 号外と王都 */
E.ev_c3_gougai=[
  {set:'f_c3_gougai'},
  {sfx:'c3_coo'},
  {spawn:{id:'c3_pigeon',sprite:'c3_pigeon',x:12,y:15,dir:'down',solid:false}},
  {move:'c3_pigeon',path:'to 12,18',speed:5},
  {spawn:{id:'c3_bundle',sprite:'c3_bundle',x:13,y:19,dir:'down',solid:false}},
  pa('ポッポちゃん！\n……この 束は……！','patty_surprise'),
  {c3_page:'extra'},
  pa('刷れたーっ！\nダリアさん、ティモ君、\nありがとうー！','patty_smile'),
  {give:'k_c3_extra'},
  li('「王を操る赤筆」……\n……ありがとう、パティ。','lisette_smile'),
  ho('ダリア様の 手紙も ございます。\n「王都は 大騒ぎ。民が\n城の前に 集まってるよ」と。'),
  mi('ほう、ヴァレリウスとやらは\n……「夜逃げ」と 書いてあるぞ。','mirka_smug'),
  {set:'f_c3_valerius_fled'},
  li('……民が、城の前に。\n王都へ 行こう。私が 門を\n開けさせる。','lisette_serious'),
  ho('オカメさんに 頼めば、\n大河の 中州や 小島へも\n足を 延ばせますな。'),
  ...rm('c3_pigeon','c3_bundle'),
  goal('王都へ。城門の前で リゼットと 話す'),
  note('c3_capital','号外で 王都が 大騒ぎ。城門の前に 民衆が 集まっている'),
];
// world/capital: castle warp opens only after the gate scene; capital NPCs (chapter-3 second half)
for(const w of D.maps.capital.warps||[])if(w.to==='castle_1f'){const c={any:[{not:ch3},'f_c3_storm']};w.if=w.if?{all:[w.if,c]}:c;}
const T=(map,npc,id,script,extra)=>{E[id]=script;GAME.patchMap(map,{variants:{[npc]:[{if:ch3,talk:id},...(extra||[])]}});};
const C=(t,face)=>N('',face)(t);
T('capital','laundry','ev_c3_laundry',[N('洗濯屋のおかみ','laundry_woman')('王様が操られてたなんて！\n号外、三回読んだよ。\n四回目は 洗濯しながら 読むよ！')]);
T('capital','fruit','ev_c3_fruit',[N('果物屋','fruit_seller')('赤いリンゴが 売れなくなった。\n赤は 縁起が悪いってさ。\n……青リンゴ、どうだい？')]);
T('capital','fish','ev_c3_fish',[N('魚屋','fish_seller')('王様、昔は魚の目玉が\n好物だったんだ。\n戻ってくるといいなあ。')]);
T('capital','priest','ev_c3_cap_priest',[N('大栞堂の神官','priest')('板を外す許可を、王様に……\n……いや、王様が 戻られたら\n真っ先に お願いしよう。')]);
T('capital','thomas','ev_c3_cap_thomas',[THOMAS('……あんた、誰じゃったかの。\nいや、知っとる。\n……知っとるはずなんじゃ。'),sh('……爺さん。','shiori_sad')]);
T('capital','noble_lady','ev_c3_noble',[N('貴族の老婦人','noble_lady')('ヴァレリウス卿が夜逃げ\nですって。まあ、下品。\n……孫が 旅に 出られるわ。')]);
T('capital','senator','ev_c3_senator',[N('元老会の若い議員','senator')('宿帳税は 撤回だ！\n私は 最初から 反対票を……\nほ、本当だぞ！')]);
T('capital','gordon','ev_c3_gordon',[GORDON('……書いたのか、パティ。\n……書いちまったか。'),pa('書きました。\n……ゴードンさんの 分まで。','patty_serious'),
  GORDON('……ふん。\n王国公報は 明日、訂正記事だ。\n……一面でな。')]);
T('capital','sailor','ev_c3_sailor',[N('船乗り','sailor')('南の海の白い塔、\n近づくと文字が\n書いてあるって話だ。')]);
T('capital','gate_guard','ev_c3_gate_guard',[N('正門の衛兵','soldier')('城の前が 大騒ぎで、\n正門は 開けっ放しだ。\n……誰も 止める気が ないのさ。')]);
T('capital','patrol','ev_c3_patrol',[N('巡回の兵士','soldier')('抗議の 民には 手を出すな、\nと 言われている。\n……出す気も ないけどな。')]);
T('capital','kid','ev_c3_kid',[N('王都の子供','kid_girl')('号外の 絵、かっこいい！\n赤い羽ペンが ぐにゃーって\nなってるの！')]);
T('capital','citizen1','ev_c3_citizen1',[N('王都の男','townman')('勇者宰相の 肖像画？\nうちは 昨日 外したよ。\n今は カボチャの 絵を 飾ってる。')]);
T('capital','citizen2','ev_c3_citizen2',[N('王都の女','townwoman')('姫様が 戻ってくるって 噂よ。\nあたし、旗を 縫ってきたの！')]);
GAME.patchMap('capital',{
  npcs:[
    {id:'c3_gk1',sprite:'guard_royal',x:19,y:2,dir:'down',talk:'ev_c3_gk',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_gk2',sprite:'guard_royal',x:20,y:2,dir:'down',talk:'ev_c3_gk',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_crowd1',sprite:'townman',x:16,y:5,dir:'up',talk:'ev_c3_crowd1',move:'turn',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_crowd2',sprite:'townwoman',x:23,y:5,dir:'up',talk:'ev_c3_crowd2',move:'turn',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_crowd3',sprite:'c3_crowd_sign',x:17,y:4,dir:'up',talk:'ev_c3_crowd3',static:true,if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_crowd4',sprite:'oldman',x:22,y:4,dir:'up',talk:'ev_c3_crowd4',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_crowd5',sprite:'kid_boy',x:15,y:6,dir:'up',talk:'ev_c3_crowd5',move:{type:'wander',radius:1},if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    {id:'c3_crowd6',sprite:'farmer',x:24,y:6,dir:'up',talk:'ev_c3_crowd6',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']}},
    // S7 グスタフとアン（アン工房の前）
    {id:'c3_gustav',sprite:'gustav',x:31,y:15,dir:'right',talk:'ev_c3_s7',if:{all:[ch3,'f_c3_gougai','!f_s7_3']}},
    {id:'c3_anne',sprite:'anne',x:33,y:15,dir:'left',talk:'ev_c3_s7',if:{all:[ch3,'f_c3_gougai','!f_s7_3']}},
    // S2 ジャン（パン屋の裏）
    {id:'c3_jean',sprite:'jean',x:2,y:19,dir:'right',talk:'ev_c3_s2',if:{all:[ch3,'f_c3_gougai','f_s2_2','!f_s2_3']}},
    // S5 ベルトランとプルル（下町の空き地）
    {id:'c3_bertrand',sprite:'bertrand',x:7,y:25,dir:'right',talk:'ev_c3_s5',if:{all:[ch3,'f_c3_gougai','f_s3_3']}},
    {id:'c3_pururu',sprite:'pururu',x:9,y:25,dir:'left',talk:'ev_c3_s5',if:{all:[ch3,'f_c3_gougai','f_s3_3','f_s5_2']}},
  ],
  triggers:[{id:'c3_gate',x:18,y:3,w:4,on:'step',if:{all:[ch3,'f_c3_gougai','!f_c3_storm']},event:'ev_c3_gate'}],
  onEnter:[{event:'ev_c3_capital_in',if:{all:[ch3,'f_c3_gougai','!f_c3_capital']}}],
});
E.ev_c3_capital_in=[{set:'f_c3_capital'},
  {say:'王都は 号外の 話で 持ちきりだ。\n城の 方から、大勢の 声が 聞こえる。'},
  {say:'「王様を返せ！」\n「赤筆反対！」',who:'群衆'},
  li('……みんな。','lisette_surprise'),
  pa('お店も 普通に 開いてます！\n新しい 品も 入ってるみたい！','patty_smile')];
E.ev_c3_gk=[GATE('こ、ここは 通せん！\n勇者宰相の ご命令で……\n……う、うう、怖い……')];
E.ev_c3_crowd1=[CROWD('王様を返せー！\n……王様の 昼寝を 返せー！')];
E.ev_c3_crowd2=[N('群衆','townwoman')('赤筆反対！\n……あ、あんた 号外の 記者さん？\nサインちょうだい！'),pa('わ、わたしの サイン!?','patty_surprise')];
E.ev_c3_crowd3=[{say:'プラカードには 大きく\n「赤筆 反対」と 書いてある。\n（裏には「晩ごはん 何にする？」）'}];
E.ev_c3_crowd4=[N('群衆','oldman')('わしは 王様が 子どもの頃、\n城の 庭で 一緒に 昼寝したんじゃ。\n……あの子が 戦争なんぞ するものか。')];
E.ev_c3_crowd5=[N('群衆','kid_boy')('お城の 前で 叫ぶと、\nお菓子が もらえるって 聞いた！\n……もらえないの？')];
E.ev_c3_crowd6=[N('群衆','farmer')('ミトラ村から 荷車で 来ただ。\nカボチャも 抗議しとるだ！')];
/* S7 グスタフとアン */
E.ev_c3_s7=[
  {set:'f_s7_3'},
  GUSTAV('勝手に出ていって、\n王都で店だと!?\n三年早いべ！'),
  ANNE('親方が何も教えて\nくれないからです！\n「見て盗め」ばっかり！','anne_surprise'),
  GUSTAV('……見て盗むのが推敲だべ！'),
  ANNE('もういいです！\n親方のわからずや！'),
  {move:'c3_anne',path:'L1U1',speed:5},{sfx:'door'},...rm('c3_anne'),
  {remove:'c3_anne'},
  GUSTAV('……ふん。\n……あいつの 炉、また\n爆発しとらんべか……'),
  sh('……心配なら そう言えよ。'),
  GUSTAV('な、何のことだべ！\nわしは カンナに 帰るべ！'),
  {move:'c3_gustav',path:'D2L3',speed:4},{remove:'c3_gustav'},
  ho('不器用な 師弟で ございますな。','honest_smile'),
  note('c3_s7','グスタフとアンが 大喧嘩。……いつか 仲直りできるだろうか'),
];
T('cap_anne','anne','ev_c3_anne',[{if:'f_s7_3',then:[ANNE('親方なんか知りません！\n……知りませんけど、\n炉の 掃除だけは 毎日 してます。')],
  else:[ANNE('い、今 外が 騒がしくて……\nあとで 来てください！')]}],[{if:{all:[ch3,'f_c3_gougai','!f_s7_3']},hidden:true}]);
/* S2 ジャンとミーナ */
E.ev_c3_s2=[
  {set:'f_s2_3'},
  JEAN('隊を抜けてきました……\nもう、栞は折れない。\nミーナ、ごめん。','jean_sad'),
  {spawn:{id:'c3_mina',sprite:'mina',x:4,y:19,dir:'left'}},{move:'c3_mina',path:[[3,19]],speed:4,face:'left'},
  MINA('ばか！\n……おかえり。','mina_sad'),
  JEAN('……ただいま。','jean_smile'),
  pa('……メモ、メモ……\nいえ、これは 書きません。\n二人だけの 記事です。','patty_smile'),
  DAHLIA('脱走兵を 匿うなら、\nうちの宿が いちばんさ。\n夜は うちで、昼は パン屋だね！'),
  {say:'ジャンは ダリアの 宿に 匿われ、\nミーナの パン屋を 手伝うことに なった。'},
  ...rm('c3_mina'),{remove:'c3_jean'},
  note('c3_s2','ジャンが 王都へ 戻ってきた。昼は ミーナのパン屋を 手伝っている'),
];
T('cap_bakery','mina','ev_c3_mina',[{if:'f_s2_3',then:[MINA('ジャンが こねたパン、\n形は いびつだけど、\n美味しいんですよ！','mina_smile'),{shop:'shop_cap_bakery'}],
  else:[MINA('号外、読みました！\n……ジャン、どこに いるのかな。','mina_sad'),{shop:'shop_cap_bakery'}]}]);
GAME.patchMap('cap_bakery',{npcs:[{id:'c3_jean_shop',sprite:'jean',x:7,y:3,dir:'down',talk:'ev_c3_jean_shop',if:{all:[ch3,'f_s2_3']}}]});
E.ev_c3_jean_shop=[JEAN('い、いらっしゃいませ！\n……粉だらけで すみません。\n夜は ダリアさんの 宿で 寝てます。','jean_smile')];
/* S5 ベルトランとプルル */
E.ev_c3_s5=[{if:'!f_s5_2',then:[BERT2('……娘の顔は 見てきた。\n元気だった。'),BERT2('規則書は 一枚 減った。\n……妙に 軽いな。'),{end:true}]},
  {if:'f_s5_3',then:[BERT2('心得 第二条！\n……まだ 考え中だ。'),PURURU('はいっ、師匠！\n考え中、です！','pururu_smile'),{end:true}]},
  {set:'f_s5_3'},
  BERT2('規則第……いや、\n「心得」第一条！\n盾は仲間のために構えよ！'),
  PURURU('はいっ、師匠！','pururu_smile'),
  sh('……師匠？','shiori_surprise'),
  BERT2('……頼まれたのだ。\n「勇者に なりたい」と。\n規則書には 断る項目が なかった。'),
  PURURU('ぼく、盾の 持ち方 覚えたよ！\n……体に 刺さるけど！'),
  note('c3_s5','プルルが ベルトランに 弟子入りした'),
];
/* S4 ダリアの宿（宿帳税廃止・差額返金・地下の隠し栞） */
T('cap_inn','dahlia','ev_c3_inn',[
  {if:{all:['f_c3_gougai','!f_s4_3b']},then:[{set:'f_s4_3b'},
    DAHLIA('おかえり！ 号外、刷っといたよ！\n地下の 印刷機、まだ 温かいさ。','dahlia_smile'),
    {if:'f_s4_3',then:[
      DAHLIA('それと、宿帳税は 廃止だってさ！\nあんたたちの 署名の おかげだよ。','dahlia_smile'),
      DAHLIA('差額は返すよ！ 毎度！'),
      {js:async G=>{const n=Math.max(1,G.state.vars.c2_inn_nights||0);const g=n*50;G.state.gold+=g;G.sfx('buy');await G.ui.say({text:`差額返金 ${g}L を 受け取った！`});}},
      {give:'i_ticket',n:1},
      DAHLIA('おまけの おかわり自由券も\nつけとくよ！')]},
    DAHLIA('地下の 印刷機の 横に、\n栞を 一本 挿しといた。\n内緒で 使っとくれ。'),
    th('（隠し栞、発見）')]},
  {if:'f_s4_3',then:[{inn:{price:50,save:true}}],else:[DAHLIA('宿帳税は まだ 取られちまうんだ……\nごめんよ。'),{inn:{price:100,save:true}}]}]);
/* S6 ティモ */
T('cap_lodging','timo_c','ev_c3_timo',[{if:'f_s6_3',then:[TIMO('次は、お姫様を 描くんだ。\n……槍、かっこいいから。','timo_smile')],else:[
  {set:'f_s6_3'},
  TIMO('……ぼくの絵本、\n王国公報の人に\n取り上げられたんだ。'),
  TIMO('「勇者を悪く描くな」って。\n……でも、号外の絵は\nぼくが描いた。'),
  TIMO('……ちょっと、かっこよかった。','timo_smile'),
  pa('ティモ君の 絵、すっごく\n評判だよ！ 増刷 決定！','patty_smile'),
  TIMO('ほんと……？\n……えへへ。','timo_smile')]}]);
T('cap_lodging','landlady','ev_c3_landlady',[N('下宿のおばさん','oldwoman')('うちの 坊やの 絵が 号外に！\n額に 入れて 飾ってるよ。\n……新聞を 額に 入れたのは 初めてさ。')]);
/* S8 ヴァレリウス邸（用心棒×2、金庫） */
T('valerius_manor','maid','ev_c3_maid',[{if:'f_c3_valerius_fled',then:[MAID('旦那様は 夜逃げ なさいました。\n……お給金も 払わずに。'),
  MAID('二階には 雇われの 用心棒が\nまだ 居座っております。\n金庫を 守れ、と 言われたそうで。')],else:[MAID('旦那様は お留守です。')]}]);
GAME.patchMap('valerius_manor',{triggers:[{id:'c3_hired1',x:14,y:1,w:3,h:2,on:'step',if:{all:[ch3,'f_c3_valerius_fled','!f_c3_hired1']},event:'ev_c3_hired1'}]});
GAME.patchMap('valerius_manor_2f',{remove:{chests:['val_safe']},
  chests:[{id:'val_safe',x:2,y:6,look:'chest',event:'ev_c3_safe',if:{var:'chapter',gte:3}}],
  triggers:[{id:'c3_hired2',x:5,y:2,w:4,h:6,on:'step',if:{all:[ch3,'f_c3_valerius_fled','!f_c3_hired2']},event:'ev_c3_hired2'}]});
E.ev_c3_hired1=[{set:'f_c3_hired1'},HIRE('おっと、ここから先は\n通行料が いるぜ。\n……前金は もう もらってるがな！'),
  {battle:'g_c3_hired',noFlee:true},HIRE('く……二階の 兄貴が\n黙っちゃいねえぞ……！')];
E.ev_c3_hired2=[{set:'f_c3_hired2'},HIRE('金庫には 指一本 触れさせねえ！\n……給料 まだ もらってねえけど！'),
  {battle:'g_c3_hired',noFlee:true},HIRE('……やっぱり 給料、\nもらってから 戦えば よかった……')];
E.ev_c3_safe=[
  {if:{chest:'val_safe'},then:[{say:'金庫は 空っぽだ。'},{end:true}]},
  {js:G=>{G.state.opened.val_safe=true;}},
  {sfx:'chest'},{say:'ヴァレリウスの 金庫を 開けた。'},
  {give:'g_gold'},
  {say:'金庫の 底に、走り書きの\nメモが 残っている。'},
  {c3_page:'memo'},
  {give:'k_c3_memo',silent:true},
  li('……卑怯者め。\n父上に 何を 吹き込んだのか、\nいずれ 聞かせてもらう。','lisette_serious'),
  ho('「乗っただけ」の 方ほど、\nよく 喋るものでございます。'),
  {set:'f_s8_3'},
  note('c3_s8','ヴァレリウスは 逃亡。金庫に「赤筆は 勇者の 独断」のメモ'),
];
/* 職人区・その他 */
T('cap_nippo','editor','ev_c3_editor',[EDITOR('パティ！ 号外、王国公報より\n売れたぞ！ 増刷だ！'),pa('へへ……\n締め切り、守りましたよ！','patty_smile'),EDITOR('……無茶しやがって。\nよくやった。')]);
T('cap_nippo_2f','printer','ev_c3_printer',[N('印刷工','townman')('号外の 増刷で 三日 寝てねえ！\n……最高の 三日だ！')]);
T('cap_anchor','master','ev_c3_master',[
  {if:{all:['f_x01','f_c2_x01_take','!f_c2_x01_paid']},then:[{set:'f_c2_x01_paid'},MASTER('ゴールデンカワウソを\nやっつけたって!? ほらよ、賞金だ！'),{gold:5000},{take:'k_c2_wanted'}]},
  {if:{all:['f_x02','!f_c3_x02_paid']},then:[{set:'f_c3_x02_paid'},MASTER('ダイヤモグラを 倒しただと!?\n鉱夫たちが 泣いて 喜ぶぜ。\n賞金 8000L だ！'),{gold:8000},{take:'k_c3_wanted'},
    note('c3_x02','手配書：ダイヤモグラを 退治した',true),{end:true}]},
  MASTER('勇者宰相の肖像画、\n店から外したよ。\n代わりに 号外を 貼ってある。'),
  {if:'!f_c3_x02_take',then:[MASTER('……それと、新しい 手配書だ。\nインク鉱山の 最深部に\nダイヤモグラが 出るらしい。'),
    {choice:'手配書を もらっていきますか？',options:['もらう','やめる'],cancel:1,then:[[{set:'f_c3_x02_take'},{give:'k_c3_wanted'},
      MASTER('物理は ほとんど 効かねえ\nって話だ。魔法で 攻めな。\n弱点は 水だとよ。'),
      note('c3_x02','手配書：インク鉱山の最深部のダイヤモグラを退治する（錨亭・賞金 8000L）')],[]]}]},
  {if:{all:['!f_c2_x01_take','!f_x01']},then:[MASTER('中州の ゴールデンカワウソも\nまだ 捕まってねえ。\n……手配書、持ってくかい？'),
    {choice:null,options:['もらう','やめる'],cancel:1,then:[[{set:'f_c2_x01_take'},{give:'k_c2_wanted'},note('c2_x01','手配書：大河の中州のゴールデンカワウソを退治する（錨亭）')],[]]}]},
]);
E.ev_ink_mine_b3_wanted=[
  {if:'f_x02',then:[{end:true}]},
  {if:'!f_c3_x02_take',then:[{if:'f_c3_x02_hint',then:[{end:true}]},{set:'f_c3_x02_hint'},{say:'地面に 大きな 穴が いくつも 開いている。\n奥で 何かが 光った……ような。'}]},
  {else:[]},
  {if:'f_c3_x02_take',then:[
    {shake:.6,power:4},{say:'地面が 盛り上がり、\nダイヤの 爪を 持つ 巨大な\nモグラが 飛び出した！'},
    {battle:'gb_x02',boss:true,noFlee:true},
    {set:'f_x02'},
    pa('やりました！\n錨亭で 賞金を もらいましょう！','patty_smile'),
    note('c3_x02','手配書：ダイヤモグラを 退治した（錨亭で 賞金）')]},
];
T('cap_ice','ice_granny','ev_c3_granny',[N('氷屋のおばあさん','ice_granny')('号外の 騒ぎで、冷たい 飲み物が\n飛ぶように 売れてねえ。\n氷が 足りないよ！')]);
T('cap_church','priest_in','ev_c3_priest_in',[N('大栞堂の神官','priest')('大栞には まだ 板が……\n王様の お許しが あれば、\nすぐにでも 外せるのですが。')]);
T('cap_senate','senator_a','ev_c3_senator_a',[N('議員','noble_m')('ヴァレリウス派は 全員 雲隠れだ。\n議会が 空っぽで、\n椅子が 寂しそうだよ。')]);
T('cap_senate','senator_b','ev_c3_senator_b',[N('議員','noble_m')('勅書の 赤い インクで 書かれた\n法律は、全部 見直しだ。\n……徹夜だな、こりゃ。')]);
T('cap_tailor','tailor','ev_c3_tailor',[N('服飾店の店主','noble_f')('姫様の 旗を 縫う 注文が\n殺到してますの！\n……三つ編み柄が 一番人気。')]);
T('theater_hall','manager','ev_c3_manager',[N('劇場支配人','theater_boss')('処刑劇は 中止、払い戻しで\n大赤字だよ……。\n次は 喜劇を やりたいねえ。')]);
T('theater_hall','dominic','ev_c3_dominic',[N('ドミニク','dominic')('ぐははは……\nいや、もう 魔王役は 懲り懲りだ。\n次は 村人Aでも いい。'),mi('……村人Aを 舐めるでないぞ。','mirka_pout')]);
T('theater_hall','pokko_audition','ev_c3_pokko_aud',[POKKO('へへっ、衣装部屋の 番です！')],[{if:{all:[ch3,'f_s1_2']},hidden:true}]);
T('cap_gear','clerk','ev_c3_gear',[N('武具屋','townman')('号外の おかげで 検閲が 外れてな、\n新しい 品が 入ったよ！'),{shop:'shop_cap_gear'}]);
T('cap_marche','clerk','ev_c3_marche',[N('マルシェの店員','townwoman')('いらっしゃいませ！\n号外記念の 新入荷も ありますよ！'),{shop:'shop_cap_marche'}]);
T('cap_loupe','loupe','ev_c3_loupe',[N('石屋ルーペの店主','stone_seller')('言葉は 自由が いちばん。\n綴石も、ほら、こんなに\n光り方が 違うだろう？'),{shop:'shop_cap_loupe'}]);
T('cap_goods','clerk','ev_c3_goods',[N('小物屋','townman')('ブローチが 入荷しましたよ。\n……姫様の 旗と お揃いの 色！'),{shop:'shop_cap_goods'}]);

/* ================================================================ C3-11 城への再突入（準備） */
E.ev_c3_gate=[
  li('正門は封鎖されている。\nでも、民衆が門の前に\n集まってくれている。','lisette_serious'),
  li('……私が、門番に命じる。\n王女として。'),
  li('準備はいいか？\n城に入ったら、\nもう戻れない。','lisette_serious'),
  {choice:null,options:['行こう','まだ準備する'],cancel:1,then:[[{call:'ev_c3_storm'}],[li('わかった。\n準備が できたら、ここへ。'),{move:'player',path:'D1',speed:5}]]},
];
E.ev_c3_storm=[
  {spawn:{id:'c3_liz',sprite:'lisette',x:19,y:3,dir:'up',solid:false}},
  {move:'player',path:'D1',speed:5,face:'up'},
  {move:'c3_liz',path:[[19,3]],speed:4,face:'up'},
  {say:'リゼットが、民衆の 前に 進み出た。'},
  li('門を開けなさい！\n第一王女リゼットが、\n父上に会いに来た！','lisette_serious'),
  GATE('ひ、姫様!?\n……し、しかし勇者宰相の\nご命令で……'),
  {say:'開けろー！\n姫様を通せー！',who:'群衆'},
  {shake:.6,power:2},
  GATE('…………！\n開門！'),
  {move:'c3_gk1',path:'L1',speed:4,face:'down'},{move:'c3_gk2',path:'R1',speed:4,face:'down'},
  {sfx:'door'},
  {say:'わああああっ！',who:'群衆'},
  {set:'f_c3_storm'},
  {js:G=>{const st=G.state;if(!st.party.includes('lisette')&&st.roster.includes('lisette')){const p=st.party.slice();if(p.length>=4)p[3]='lisette';else p.push('lisette');G.sys.setParty(p);st.vars._c3_swap=1;}}},
  {if:{var:'_c3_swap',eq:1},then:[{say:'リゼットが 戦闘メンバーに 加わった。\n（メニューの 並び替えで 変えられる）'}]},
  ...rm('c3_liz'),
  goal('城の 屋上「勅書の間」へ'),
  {warp:'castle_1f',x:19,y:27,dir:'up'},
];
E.ev_c3_storm_in=[
  {set:'f_c3_storm1'},
  GUARD('侵入者だ！\n……ひ、姫様まで!?'),
  {say:'赤い 文字を まとった インクの 小鬼が、\n兵士の 背後から 飛び出した！'},
  li('赤字……！\n城の中まで 書き換えられて いるのか！','lisette_angry'),
  {battle:'g_c3_storm',noFlee:true},
  ho('上へ 参りましょう。\n2階から 3階へ……\n王様は 屋上でございます。'),
];
/* ================================================================ C3-12 / C3-13 城3F（私室・ガロン） */
GAME.patchMap('castle_3f',{
  npcs:[{id:'c3_garon',sprite:'garon',x:22,y:3,dir:'down',talk:'ev_c3_garon_after',if:{all:[ch3,'f_c3_garon']}}],
  triggers:[{id:'c3_kingroom',x:2,y:3,w:10,h:7,on:'step',if:{all:[ch3,'!f_c3_kingroom']},event:'ev_c3_kingroom'}],
});
E.ev_c3_kingroom=[
  {set:'f_c3_kingroom'},
  {say:'鉢植えだらけの 部屋。\nベッドの 横に 「お昼寝の時間」の 札。'},
  li('父上は、この部屋で\n毎日花に水をやって、\nお昼寝をして。','lisette_sad'),
  li('……「リゼット、王様の\n仕事はね、民が昼寝できる\n国にすることだよ」って。'),
  li('そんな父上が、戦争なんて。','lisette_sad'),
  mi('……よい 王では ないか。\n余も 昼寝は 好きじゃ。','mirka_smile'),
];
E.ev_castle_3f_king_room=[KING2('……ふぁ。\nおお、リゼットの 友達か。\n花に 水を やっておくれ。','king_smile')];
E.ev_castle_3f_roof_locked=[{say:'屋上への 階段は 鍵が かかっている。\n近衛詰所の 団長が 鍵を 持っているはずだ。'},back];
E.ev_castle_3f_garon_boss=[{call:'ev_c3_garon'}];
E.ev_c3_garon=[
  {if:'f_c3_garon',then:[{end:true}]},
  {move:'player',path:'to 22,6',speed:4,face:'up'},
  outParty(),
  GARON('……姫様。\nお下がりください。'),
  li('ガロン！ 私だ！\nあなたは父上の剣だろう！','lisette_angry'),
  GARON('我は……勇者の剣。\n征服王の剣。\n……書いてある。そう、書いてある。'),
  {say:'ガロンの 鎧に、赤い 文字が\nびっしりと 這っている……。'},
  sh('こいつも書き換えられてる。','shiori_serious'),
  ho('……団長殿は 本来、\n涙もろい 方でございます。\nお目覚めを。'),
  {battle:'g_c3_b09',boss:true,noFlee:true},
  {js:async G=>{G.sys.give('h_knight_helm',1,{plus:2});await G.ui.say({text:'騎士の兜+2 を 手に入れた！'});}},
  {set:'f_c3_garon'},{js:G=>G.field.refresh()},
  {say:'赤い 文字が、ぱらぱらと 剥がれ落ちた。'},
  GARON2('……おう？\nなんだ、頭が軽くなった。\n……姫様？ なぜ泣いて……'),
  li('泣いてない！\n……おかえり、ガロン。','lisette_sad'),
  GARON2('……面目ない。\n上に、王様と……勇者殿が。'),
  GARON2('屋上の 鍵は 開けておく。\n……わしは ここで、\n下から 誰も 通さん。'),
  backParty,
  goal('屋上の「勅書の間」へ'),
];
E.ev_c3_garon_after=[{random:[[GARON2('姫様を 頼んだぞ。\n……わしの 分まで、\n王様を 叱ってやってくれ。')],
  [GARON2('……妙な 夢を 見ていた。\n勇者殿と 姫様と、\n魔王城で 戦う 夢だ。'),mi('…………。','mirka_serious')]]}];

/* ================================================================ C3-14〜C3-17 勅書の間 */
E.ev_castle_roof_king_red=[{call:'ev_c3_conqueror'}];
E.ev_c3_conqueror=[
  {if:'f_c3_conqueror',then:[{end:true}]},
  {move:'player',path:'to 10,7',speed:3,face:'up'},
  outParty([[-1,1,'up'],[1,1,'up'],[-1,0,'up'],[1,0,'up']],'up'),
  {say:'赤い 絨毯、巨大な 書見台。\n国王が 立っている。目が 真っ赤だ。'},
  {say:'全身から、赤い 文字が\n煙のように 立ち上る。\n「征服」「従え」「戦え」――'},
  KING('……来たか。\n我は征服王オーギュスト。\n世界を、我が手に。'),
  li('父上！\n目を覚ましてください！','lisette_angry'),
  KING('父……？\n我に娘など……\n……書いて、いない。'),
  li('……っ！','lisette_sad'),
  mi('外道め。人の頁の\nいちばん大事な行を\n消しおったか。','mirka_angry'),
  {battle:'g_c3_b10',boss:true,noFlee:true},
  {take:'c3_page_read',n:9},
  // C3-15 うたた寝王
  {npc:'king_red',set:{sprite:'king'}},
  {flash:'#fff',time:.4},
  {say:'赤い 文字が、すべて 霧のように\n消えていく……。'},
  {say:'王が 膝をつき、\nゆっくりと 顔を 上げた。\n目の色が 元に 戻っている。'},
  KING2('……ふぁ。\n……よく寝た。'),
  KING2('……リゼット？\nどうしたんじゃ、そんな顔して。\nお昼寝の時間かの？','king_smile'),
  li('父上ぇぇ……！','lisette_sad'),
  {move:pid('lisette'),path:[[10,5]],speed:6,face:'up'},
  {music:'family'},
  {say:'リゼットが 王に 抱きついた。'},
  KING2('……そうか。\nわしは、ずっと悪い夢を\n見とったんじゃな。','king_sad'),
  KING2('勇者殿に、赤い筆で……\n……そうじゃ。\nあの子は、泣いておったよ。','king_sad'),
  sh('泣いてた？','shiori_surprise'),
  KING2('筆を走らせながら、\n「ごめんなさい、ごめんなさい、\n帰りたいんです」と。','king_sad'),
  KING2('……わしは、あの子を\n息子のように思っておった。\nそれなのに……','king_sad'),
  {set:['f_c3_king','f_c3_king_awake']},
  // C3-16 栞くん
  {stopMusic:true},
  {sfx:'door'},{wait:.6},
  {say:'バルコニーの 扉が 開き、\n風が 吹き込んだ。'},
  {spawn:{id:'c3_hero',sprite:'kaito_minister',x:10,y:1,dir:'down'}},
  {move:'c3_hero',path:[[10,2]],speed:2,face:'down'},
  {faceAll:'up'},
  HERO('やあ。王様、\n起きちゃったんだ。','kaito_minister_smile'),
  li('勇者{var:c3hero}……！','lisette_angry'),
  HERO('いいよ、王様はもう。\n栞狩りはだいたい終わった。'),
  HERO('この国の栞は、\nほとんど全部折った。\n残りは――あと一本。','kaito_minister_serious'),
  {say:'勇者は、まっすぐ '+PL+'を 指さした。'},
  HERO('君だよ。\nシオ……{name:shiori}くん。','kaito_minister_smile'),
  sh('…………。','shiori_serious'),
  HERO('君、気づいてるでしょ？\n自分が何なのか。'),
  HERO('僕は百回、魔王を倒した。\n百回、スタッフロールを見た。\n百回、最後の一文字で――','kaito_minister_serious'),
  HERO('君に、巻き戻された。','kaito_minister_blank'),
  sh('……俺が？','shiori_surprise'),
  HERO('原栞。最初の栞。\n物語が終わりそうになると、\n勝手にロードする栞。'),
  HERO('君が、僕を\nこの世界に閉じ込めてたんだ。','kaito_minister_serious'),
  sh('……っ。','shiori_sad'),
  pa(`${PL}さん……？`,'patty_sad'),
  th('（……あの光景。\n栞から見た、勇者の顔。\nあれは、俺が――）'),
  mi('…………。','mirka_serious'),
  HERO('壊してもいいんだけど、\n壊すとまた別の栞に化けるかも\nしれないからね。','kaito_minister_smile'),
  HERO('ゴミ箱に、捨てさせてもらう。','kaito_minister_blank'),
  {say:'勇者が 赤い羽ペンを\n宙に 走らせた――'},
  {js:async G=>{const ids=G.field.ents.filter(e=>/^c3_p_/.test(e.id)).map(e=>e.id);await G.ev.one({c3_botsu:true,ids},{});}},
  {say:`${PL}！`,who:'@milka',face:'mirka_teary',pos:'top'},
  {say:'……ごめんね。',who:'{var:c3hero}',pos:'top'},
  // C3-17 偽ゲームオーバー
  {js:G=>{G.fx.setFade(1);G.ch3.unwhite();}},
  ...rm('c3_hero','c3_p_milka','c3_p_patty','c3_p_honest','c3_p_lisette'),
  {set:['f_c3_conqueror','f_c3_done']},
  {js:G=>{const m=G.sys.readMeta();m.c3FakeSlot=true;m.c3FakeHero=G.state.vars.c3hero;G.sys.writeMeta(m);}},
  {c3_fakego:true},
  {c3_goal:'',done:true,silent:true},
  {js:G=>{const st=G.state;st.notes=st.notes.filter(n=>n.id!=='c3_goal');st.vars.chapter=4;for(const id of st.roster){const c=st.chars[id];if(c){c.hp=Math.max(1,c.hp);delete c.status.ko;}}}},
  {if:{js:()=>!!(D.events.ev_c4_start&&D.events.ev_c4_start.length)},then:[{call:'ev_c4_start'}],else:[
    {warp:'world_other',x:6,y:4,dir:'down',fade:false,enterEvents:false},{fade:'in',time:.8},
    {if:{js:()=>!!(D.events.ev_c4_fall_point&&D.events.ev_c4_fall_point.length)},then:[{call:'ev_c4_fall_point'}]}]},
];
G.ev.register('faceAll',async(c)=>{for(const e of G.field.ents)if(/^c3_p_/.test(e.id))e.dir=c.faceAll;});

/* ================================================================ field watchers (看守 / 巡回の近衛兵) */
const WATCH=[
  {map:'castle_b1',npcs:['jailer'],cond:{all:[ch3,'f_c3_honest','!f_c3_drain',{not:{var:'c3_ko_jailer',gte:1}}]},ev:'ev_c3_caught_b1'},
  {map:'castle_1f',npcs:['guard_p1','guard_p2'],cond:{all:[ch3,'f_c3_drain','!f_c3_storm','!f_s1_3','!f_c3_escaped']},ev:'ev_c3_caught_1f'},
];
let cool=0;
const spotted=(F,e)=>{const p=F.pl;const[dx,dy]=F.DIRS[e.dir]||[0,1];const px=-dy,py=dx;const M=F.map;
  const at=[[p.x,p.y]];if(p.moving)at.push([p.x+p.mx,p.y+p.my]);
  for(let k=1;k<=3;k++){const cx=e.x+dx*k,cy=e.y+dy*k;if(M.isSolid(cx,cy))break;const lat=k===1?0:1;
    for(let l=-lat;l<=lat;l++){const x=cx+px*l,y=cy+py*l;if(l&&M.isSolid(x,y))continue;if(at.some(([a,b])=>a===x&&b===y))return true;}}
  return false;};
if(G.field&&G.field.tickHooks)G.field.tickHooks.push(dt=>{
  if(cool>0){cool-=dt;return;}
  const F=G.field;if(G.scene!==F.SCENE||!F.map||G.ev.running>0||G.ui.topModal()||G.battle.B||!G.state)return;
  for(const w of WATCH){if(F.map.id!==w.map||!G.sys.cond(w.cond))continue;
    for(const id of w.npcs){const e=F.ent(id);if(!e||e.gone)continue;if(spotted(F,e)){cool=1.5;G.state.vars.c3_seer=id;G.ev.run(w.ev);return;}}}
});

/* ================================================================ Debug helper: GAMEDEBUG.startChapter(3[,stage]) */
function startC3(stage='start'){
  const S=G.sys;G.ev.abort();G.ui.clearAll();
  S.newGame();const st=G.state;
  st.roster=[];st.party=[];st.chars={};st.jobs=[];st.items={};st.equips=[];st.gems=[];st.notes=[];
  const order=['start','escape','castle','lisette','forest','shrine','archive','bookend','gougai','capital','storm','garon','roof'];
  const k=Math.max(0,order.indexOf(stage));
  const LV=[17,17,17,18,18,19,19,20,21,21,22,23,24][k];
  S.join('shiori',{lv:LV});S.join('milka',{lv:LV+1});S.join('honest',{lv:LV+1});S.join('patty',{lv:LV});
  const eq=(id,slot,item,o)=>{try{const c=st.chars[id];const inst=S.give(item,1,o||{});const e=Array.isArray(inst)?inst[0]:inst;if(e&&S.canEquip(c,item,slot))S.equip(c,slot,e);}catch(err){}};
  // end-of-chapter-2 gear (capital shop + chest equipment)
  eq('shiori','weapon','w_knight_sword');eq('shiori','offhand','s_leather_buckler');eq('shiori','head','h_feather_hat');eq('shiori','body','b_band_costume');eq('shiori','acc1','a_power_charm');
  eq('milka','weapon','w_ink_rod');eq('milka','head','h_flower_pin');eq('milka','body','b_sage_robe');eq('milka','acc1','a_magic_charm');
  eq('honest','weapon','w_thief_knife');eq('honest','offhand','s_leather_buckler');eq('honest','head','h_feather_hat');eq('honest','body','b_tailcoat');eq('honest','acc1','a_leather_band');
  eq('patty','weapon','w_dip_pen');eq('patty','head','h_witch_hat');eq('patty','body','b_reporter_coat');eq('patty','offhand','s_leather_buckler');
  const sock=(id,slot,gid)=>{try{const c=st.chars[id];const g=S.give(gid,1);const gg=Array.isArray(g)?g[0]:g;if(gg)gg.ap=150;for(const sl of [slot,'body','head','offhand','weapon']){const e=c.equip[sl];if(e&&S.sockets(e)>0&&!(e.gems||[]).some(Boolean)){S.socketGem(c,sl,0,gg);break;}}}catch(e){}};
  for(const j of ['swordsman','guardian','priest','curser','thief','monk','hunter','bard','alchemist'])if(!st.jobs.includes(j))st.jobs.push(j);
  S.give('i_bread',8);S.give('i_bread2',4);S.give('i_ink',4);S.give('i_bell',3);S.give('i_antidote',3);S.give('i_eyedrop',2);S.give('i_candy',2);S.give('i_salt',2);
  for(const id of ['k_edict','k_yakufuda1','k_yakufuda2','k_disguise','k_ferry','k_memo'])S.give(id,1);
  S.give('g_drain',1);
  st.gold=12000+k*800;
  const F=(...a)=>a.forEach(f=>st.flags[f]=true);
  F('f_p_hero_named','f_p_player_named','f_p_costume','f_p_practice','f_p_boss','f_p_decree','f_p_done',
    'f_c1_start','f_c1_narr_lie','f_c1_yarare','f_c1_arrive','f_c1_school','f_c1_thomas','f_s5_1','f_s5_mom','f_s1_1','f_s7_1','f_c1_guards',
    'f_c1_b1_talk','f_c1_seri1','f_c1_seri2','f_c1_seri3','f_c1_bridge','f_c1_bm_feel','f_c1_gakuya','f_c1_gama','f_c1_checkpoint','f_c1_mitra',
    'f_s4_1','f_s6_1','f_s2_1','f_c1_bertrand','f_c1_hunters','f_c1_save_intact','f_c1_night','f_c1_broadcast','f_c1_ferry','f_c1_done',
    'f_c2_start','f_c2_patty','f_c2_patty_joined','f_c2_sewer_open','f_c2_sewer_in','f_c2_lever1','f_c2_lever2','f_c2_hidden_shiori','f_c2_ratking',
    'f_c2_script','f_c2_capital','f_c2_sewer_back','f_s4_2','f_c2_bertrand','f_s3_2','f_c2_clueA','f_c2_clueB','f_c2_clueC','f_s2_2','f_s7_2a','f_s7_2',
    'f_s1_2','f_c2_naraku_ok','f_c2_lifts','f_c2_yakufuda2','f_c2_deduce','f_s6_2','f_s5_2','f_c2_festival','f_s4_3','f_c2_stage_open','f_c2_execution',
    'f_c2_betrayal','f_c2_kaito','f_c2_done');
  st.vars.chapter=3;st.vars.c2_day=3;st.vars.c2_inn_nights=2;st.vars.c2hero=heroName();st.vars.c3hero=heroName();st.vars.c1_crack=0;
  // hand-off state: honest has left the roster WITH his equipment
  S.leave('honest',{keepEquip:true});
  const J=(id,lv)=>{S.join(id,{lv});};
  if(k>=1){F('f_c3_start','f_c3_jail','f_s3_3a','f_s3_3','f_c3_honest');J('honest',LV+1);S.setParty(['shiori','milka','honest','patty']);S.give('k_jail_keys',1);
    st.npc.castle_b1={cell_door:{hidden:true},bertrand_cell:{hidden:true}};}
  if(k>=2){F('f_c3_drain','f_c3_b1_open','f_c3_chef');S.give('i_bread2',3);}
  if(k>=3){F('f_s1_3');}
  if(k>=4){F('f_c3_lisette','f_c3_lizette','f_c3_deja','f_c3_lisette_shiori','f_c3_passage','f_c3_butler','f_c3_escaped');J('lisette',20);S.give('k_hiden6',1);}
  if(k>=5){F('f_c3_forest','f_c3_article','f_c3_whisper1','f_c3_whisper2');}
  if(k>=6){F('f_c3_shrine','f_c3_index');st.vars.c3_idx=4;}
  if(k>=7){F('f_c3_archive','f_c3_yakufuda3','f_c3_page','f_c3_ownpage');S.give('k_yakufuda3',1);S.give('k_original_page',1);S.give('k_hiden3',1);
    for(const j of ['timereader','director','shadow'])if(!st.jobs.includes(j))st.jobs.push(j);
    for(const[c,s,i] of [['milka','weapon','w_shiori_staff'],['shiori','offhand','s_shiori_buckler']])eq(c,s,i);S.give('g_light',1);S.give('g_time',1);S.give('g_quick',1);
    for(const id of ['s2_staff','s2_buckler','s2_light','s2_time','s2_quick','s2_hiden3','s2_seal'])st.opened[id]=true;}
  if(k>=8){F('f_c3_bookend','f_c3_resonance');S.give('a_goldmark',1);}
  if(k>=9){F('f_c3_gougai','f_c3_valerius_fled');S.give('k_c3_extra',1);}
  if(k>=10){F('f_c3_capital','f_c3_storm');S.setParty(['shiori','milka','honest','lisette']);
    eq('shiori','weapon','w_silver_sword');eq('honest','weapon','w_kagenui_knife');eq('patty','weapon','w_fountain_pen');eq('honest','body','b_antique_tailcoat');
    eq('lisette','offhand','s_knight_shield');eq('shiori','head','h_silk_hat');}
  if(k>=11){F('f_c3_storm1','f_c3_2f_storm','f_c3_kingroom');eq('shiori','weapon','w_thunder_sword');eq('milka','weapon','w_court_rod');S.give('g_mimic',1);S.give('a_gale_cape',1);
    for(const id of ['trs_thunder','trs_mimic','trs_court','trs_seal','roof_cape'])st.opened[id]=true;}
  if(k>=10)S.setLevel(st.chars.lisette,Math.max(20,LV-1));
  if(k>=12){F('f_c3_garon');eq('lisette','head','h_knight_helm',{plus:2});}
  for(const e of st.equips)for(let i=0;i<(e.gems||[]).length;i++)if(e.gems[i]){st.gems.push(e.gems[i]);e.gems[i]=null;}
  sock('milka','weapon','g_fire');sock('honest','weapon','g_heal');sock('shiori','weapon','g_ice');sock('patty','weapon','g_bolt');if(k>=4)sock('lisette','weapon','g_heal');
  for(const c of S.roster())S.healChar(c);
  const POS=[['castle_b1',15,4,'down'],['castle_b1',15,9,'down'],['castle_1f',5,24,'up'],['castle_2f',28,20,'left'],['forest_path',12,22,'up'],
    ['shrine_1f',14,21,'up'],['shrine_2f',15,24,'up'],['shrine_3f',9,16,'up'],['forest_path',12,18,'down'],['capital',18,26,'up'],['castle_1f',19,27,'up'],
    ['castle_3f',22,11,'up'],['castle_roof',9,13,'up']][k];
  G.field.enter(...POS);
  if(k===0){G.fx.setFade(1);return G.ev.run('ev_c3_start');}
  G.fx.setFade(0);
  return G.ev.run(async()=>{await G.field.runEnterEvents();});
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===3?startC3(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
