/* data/main/ch4.js — 第4章 (chapter-4 builder). Design: design/chapters/ch4.md. Art / overlays / UI commands: ch4_art.js.
   Flow: world_other fall point (C4-01) → botsu_village (C4-02) → companions in any order: botsu_draft_pile (C4-03),
         botsu_voice_storage (C4-04), graffiti nest on world_other (C4-05, B11) → village after two (C4-06) → debug_room after
         three (C4-07, C4-08) → botsu_casino (optional, C4-09) → graveyard_outer (C4-10, C4-11) → graveyard_hall (C4-12) →
         graveyard_core (C4-13 B12, C4-14) → return_gate (C4-15) → kanna (C4-16) → kanna_inn night / morning (C4-17, C4-18).
   Entry: 'ev_c4_start' (called by ch3.js, screen black, roster shiori milka patty honest lisette).
   Hand-off: flags f_c4_done f_c4_lisette_betray f_shiori_disabled f_c4_airship (+ the chapter flags below), var chapter=5,
     roster shiori milka patty honest rough (lisette left WITH her equipment), party = the four first of those, protagonist sprite
     'shiori_noribbon', vehicle airship on world_main (53,28), key item k_airship_key, player on kanna (5,12) facing down, screen
     black (the chapter-5 title card has been shown). Then {call:'ev_c5_start'} if defined and non-empty; else fade in there.
   Vars: c4hero (hero name for text), c4_va/c4_vb/c4_hd (NPC talk counters), c4_pick (terminal), c4_slot/c4_slotWin (casino).
   Flags: f_c4_start f_c4_rough f_c4_village f_c4_patty f_c4_narr_absent f_c4_honest f_s1_4 f_c4_milka f_c4_dahlia_branch f_s4_4
          f_c4_debug_key f_c4_past f_c4_testgod f_c4_yakufuda4 f_kaito_named f_c4_flashback f_c4_lisette f_c4_lizette f_c4_confession
          f_c4_legion f_c4_whitening f_c4_return f_c4_airship f_c4_lisette_betray f_shiori_disabled f_c4_done.
   Debug: GAMEDEBUG.startChapter(4[,stage]) — stage: 'start' 'village' 'botsugon' 'debug' 'graveyard' 'legion' 'gate'. */
(()=>{
const G=GAME,D=G.def,U=G.U;
const E=D.events;
/* ---------------------------------------------------------------- speakers */
const sh=(t,f)=>({say:t,who:'@shiori',face:f||'shiori'});
const th=(t)=>({say:t,who:'@shiori',face:'shiori',color:'#c4c8d8'});   // inner voice (grey)
const mi=(t,f)=>({say:t,who:'@milka',face:f||'mirka'});
const ho=(t,f)=>({say:t,who:'@honest',face:f||'honest'});
const pa=(t,f)=>({say:t,who:'@patty',face:f||'patty'});
const li=(t,f)=>({say:t,who:'@lisette',face:f||'lisette'});
const ro=(t,f)=>({say:t,who:'@rough',face:f||'rough'});
const N=(who,face)=>(t,f)=>({say:t,who,face:f||face});
const VA=N('村人A（仮）'),VB=N('村人B（仮）'),CHIEF=N('村長（仮）'),DAHLIA=N('ダリア','dahlia'),GOD=N('テスト用の神','testgod'),
  BOY=N('少年','kaito_boy'),MOM=N('母の声（ドアの外）',null),KING=N('国王','king'),LIZ=N('リゼット','lisette'),GARON=N('ガロン','garon'),
  KAITO=N('カイト','kaito_boy'),KAITO_M=N('カイト（独白）','kaito_boy'),LEGION=N('レオン',null),LEG=N('レギオン',null),GUSTAV=N('グスタフ','gustav'),
  MERCH=N('ボツ商人',null),UNK=N('？？？',null);
const PL='{name:shiori}';
const ch4={var:'chapter',eq:4};
const back={js:G=>G.field.moveEnt('player',{up:'D',down:'U',left:'R',right:'L'}[G.field.pl.dir])};
const rm=(...ids)=>ids.map(id=>({remove:id,persist:false}));
const note=(id,text,done)=>({note:text,id,done:!!done,toast:false});
const goal=(t)=>({c4_goal:t});
const tip=(t)=>({say:t,who:'ヒント',pos:'middle'});
const sys=(t)=>({say:t,pos:'middle'});
const MATES=['patty','honest','milka'];
const found=()=>MATES.filter(id=>G.state.flags['f_c4_'+id]).length;
const heroName=()=>{const s=G.state;if(s.flags.f_kaito_named)return'カイト';return s.vars.c3hero||s.vars.c2hero||s.vars.heroName||(s.chars.leon&&s.chars.leon.name)||(D.chars.leon&&D.chars.leon.name)||'レオン';};
const BOTSU_MAPS=['world_other','botsu_village','botsu_shop','botsu_inn','botsu_forge','botsu_draft_pile','botsu_voice_storage','botsu_dahlia',
  'debug_room','botsu_casino','graveyard_outer','graveyard_hall','graveyard_core','return_gate','unimpl_1','unimpl_2'];
const inBotsu=()=>!!(G.field.map&&BOTSU_MAPS.includes(G.field.map.id));
/* party members step out of the leader for a cutscene and merge back afterwards */
const OFF=[[-1,1,'up'],[1,1,'up'],[0,2,'up'],[-1,2,'up'],[1,2,'up']];
const pid=id=>'c4_p_'+id;
const outParty=(offs=OFF,face)=>({js:async(G)=>{const p=G.field.pl;const ps=[];const ids=G.state.party.filter(id=>id!=='shiori');
  for(const id of G.state.roster)if(!ids.includes(id)&&id!=='shiori')ids.push(id);
  ids.forEach((id,i)=>{const o=offs[i]||[0,1,'up'];const c=G.state.chars[id];let x=p.x+o[0],y=p.y+o[1];
    if(G.field.map.isSolid(x,y)||G.field.entAt(x,y,true)){x=p.x;y=p.y;}
    G.ev.one({spawn:{id:pid(id),sprite:c.sprite,x:p.x,y:p.y,dir:p.dir,solid:false}},{});
    ps.push(G.ev.one({move:pid(id),path:[[x,y]],speed:5,face:face||o[2]||p.dir},{}));});
  await Promise.all(ps);}});
const backParty={js:async(G)=>{const p=G.field.pl;const ids=G.field.ents.filter(e=>/^c4_p_/.test(e.id)).map(e=>e.id);
  await Promise.all(ids.map(id=>G.ev.one({move:id,path:[[p.x,p.y]],speed:6},{})));for(const id of ids)await G.ev.one({remove:id,persist:false},{});}};
const faceAll=(dir)=>({js:G=>{for(const e of G.field.ents)if(/^c4_p_/.test(e.id))e.dir=dir;}});
const faceTo=(id,dir)=>({face:pid(id),dir});
/* re-join a scattered companion at (at least) the protagonist's level */
const rejoin=(id,face)=>({js:async G=>{const S=G.sys,st=G.state;const lv=Math.max(st.chars[id]?st.chars[id].lv:1,st.chars.shiori.lv+(id==='milka'||id==='honest'?1:0));
  const c=S.join(id,{lv,active:true});S.healChar(c,false);G.sfx('join');await G.ui.say({text:c.name+'が 仲間に 戻った！'});}});

/* ================================================================ chapter rules: M14 (no narration), M08 save lines, M17, しおり */
const prevNarr=G.ev.cmds.narr;
if(prevNarr)G.ev.register('narr',async(c,ctx)=>{if(!c.force&&inBotsu())return;return prevNarr(c,ctx);});
D.text.p_saveLines=D.text.p_saveLines||{};D.text.p_gameOverLines=D.text.p_gameOverLines||{};
Object.defineProperty(D.text.p_saveLines,4,{configurable:true,enumerable:true,get(){return inBotsu()?['このセーブは（仮）です','（仮）でも、記録は記録だ','……ちゃんと保存されてるよな？　（仮）']:['よし、覚えた','白くなる前に、記録しとこう','セーブ中は息止めてる'];}});
D.text.p_gameOverLines[4]='ボツになってたまるか。栞から、やり直そう';
// ラフ（仮）: each battle her 力〜運 vary by ±20 % until she is officially hired (flag f_rough_hired, chapter 6)
const prevHook=D.config.heroUnitHook;
D.config.heroUnitHook=(u,c,guest)=>{if(prevHook)prevHook(u,c,guest);if(c.id!=='rough'||(G.state.flags&&G.state.flags.f_rough_hired))return;
  for(const k of ['str','mag','vit','spr','agi','luck'])if(typeof u.st[k]==='number')u.st[k]=Math.max(1,Math.round(u.st[k]*(.8+Math.random()*.4)));};
// 「しおり」 command unusable while f_shiori_disabled (chapter 4 end → chapter 6)
const prevCmds=G.sys.commandsOf;
G.sys.commandsOf=(c)=>{const out=prevCmds(c);return G.state&&G.state.flags&&G.state.flags.f_shiori_disabled?out.filter(k=>k!=='shiori'):out;};
// M16: the save viewer in the debug room — the fake slot can be picked there only
const prevExtra=D.config.extraSaveSlot;
D.config.extraSaveSlot=(mode)=>{const r=prevExtra?prevExtra(mode):null;
  if(G.state&&G.state.vars&&G.state.vars.c4_viewer&&G.field.map&&G.field.map.id==='debug_room'){
    const name=G.state.vars.c3hero||heroName();
    return{...(r||{}),slotLabel:'?',leader:name,lv:99,place:'終幕の間',playtime:999*3600+59*60,time:'????/??/??  ??:??',party:[{sprite:'kaito_lv99',name,lv:99}],
      pick:async()=>{const a=await G.ui.say({text:'このデータを ロードしますか？',choice:{options:['はい','いいえ'],cancel:1}});if(a!==0)return false;G.state.vars.c4_pick=1;G.sfx('ok');return true;}};}
  return r;};

/* ================================================================ data: items, enemies, groups */
D.items.m_debug&&(D.items.m_debug.desc=D.items.m_debug.desc||'テスト用の神の おみやげ。何に使うかは（仮）');
// B11 ボツゴン — the 案 (form) changes every 3 battle turns: A 竜 (water) → B ガチョウ (bolt) → C ロボ (water+bolt)
const B11F=[
  {name:'ボツゴン（案A：竜）',sprite:'b11_a',weak:['water'],ai:[{chance:30,use:'c4_rakugaki'},{use:'attack'}],say:'案A：竜！　炎の らくがきだ！'},
  {name:'ボツゴン（案B：ガチョウ）',sprite:'b11_b',weak:['bolt'],ai:[{chance:55,use:'b_tsutsuku3'},{use:'attack'}],say:'案B：ガチョウ！　つつくぞ！'},
  {name:'ボツゴン（案C：ロボ）',sprite:'b11_c',weak:['water','bolt'],ai:[{chance:50,use:'b_botsubeam'},{use:'attack'}],say:'案C：ロボ！　ボツビーム充填！'}];
D.skills.c4_rakugaki={...D.skills.e_rakugaki,name:'炎のらくがき',power:22};
D.enemies.c4_b11={...D.enemies.b11,name:B11F[0].name,sprite:'b11_a',hp:7200,atk:82,mag:58,weak:['water'],ai:B11F[0].ai,phases:B11F.map(f=>({ai:f.ai}))};
const b11Form=()=>{const B=G.battle.B;return B?Math.floor((Math.max(1,B.turn)-1)/3)%3:0;};
D.groups.g_c4_b11={enemies:['c4_b11'],boss:true,noFlee:true,music:'boss_main',bg:'graph',events:[
  {when:{start:true},do:[{js:G=>{const e=G.battle.B.enemies[0];e.phase=0;e._form=0;}},{say:'ギャオ！　ガア！　ピピピ！',who:'ボツゴン',pos:'top'}]},
  {when:{cond:{js:()=>{const B=G.battle.B;if(!B)return false;const e=B.enemies[0];return e&&G.battle.alive(e)&&e._form!=null&&e._form!==b11Form();}}},once:false,do:[
    {js:async G=>{const e=G.battle.B.enemies[0];const k=b11Form();const f=B11F[k];e._form=k;e.phase=k;e.sprite=f.sprite;e.name=f.name;e.el.weak=f.weak.slice();e.flash=1;
      G.sfx('c4_pencil');G.fx.flash('#ffffff',.3);await G.battle.message('消しゴムで ゴシゴシ…… 描き直された！',1.2);await G.battle.message(f.say,1.4);}}]},
  {when:{enemyHpBelow:30,enemy:0},do:[{say:'ボツゴン、まだ 案が 決まって ないの！\nだから 何回でも 描き直されるの！',who:'@rough',face:'rough',pos:'top'}]},
]};
// B12 セーブデータ・レギオン — 「セーブしました」 records its HP; below 66 % / 33 % it loads that record once each
const loadEv=[{js:async G=>{const B=G.battle.B;const e=B&&B.enemies.find(x=>x.id==='c4_b12');if(!e)return;
  if(e._savedHp==null){await G.battle.message('ロード……シッパイ……（データが ありません）',1.4);return;}
  const to=Math.max(e.hp,e._savedHp);e.hp=Math.min(e.mhp,to);e.flash=1;G.fx.flash('#a0d0ff',.4);G.sfx('heal');
  await G.battle.message('ロードしました。（HP '+e.hp+' に 戻った）',1.6);}}];
D.enemies.c4_b12={...D.enemies.b12,hp:10500,atk:88,mag:68,
  ai:[{if:{turnEvery:3},use:'b_saved',target:'self'},{if:{hpBelow:33},chance:35,use:'b_zenshoukyo'},{chance:15,use:'b_c4_summon'},{chance:25,use:'b_c4_mimic'},{use:'b_uwagaki'}],
  phases:[{hpBelow:66,say:['ロード……シマス……'],event:loadEv},{hpBelow:33,say:['ロード……シマス……！'],event:loadEv}],drops:[{item:'k_return_seal',rate:100}]};
// 上書き: copies the element of the hero action that hit it last (power from its own stats)
D.skills.b_c4_summon={...D.skills.b_summon_ghost,effect:(u,t,sk,B)=>{if(B.enemies.filter(G.battle.alive).length<2)G.battle.addEnemy('e45',{});}};
D.skills.b_c4_mimic={name:'上書きコピー',type:'magic',power:90,target:'enemy',fx:'beam',desc:'直前の 技を 上書きして 真似る'};
D.groups.g_c4_b12={enemies:['c4_b12'],boss:true,noFlee:true,music:'boss_main',bg:'graph',events:[
  {when:{start:true},do:[{js:G=>{G.ch4.legionHud();}},{say:'ウワガキ……シマスカ……？\nハイ……ハイ……ハイ……',who:'レギオン',pos:'top'}]},
  {when:{enemyHpBelow:50,enemy:0},do:[{say:'「セーブしました」の 直後を 狙って！\n記録が 小さいほど 戻りも 小さいよ！',who:'@rough',face:'rough',pos:'top'}]},
]};

/* ================================================================ C4-01 鉛筆の手 */
// every companion is scattered; equipment stays on them (they come back with it)
const scatter={js:G=>{const S=G.sys,st=G.state;for(const id of st.roster.slice())if(id!=='shiori')S.leave(id,{keepEquip:true});
  if(!st.party.includes('shiori'))st.party.unshift('shiori');const c=st.chars.shiori;c.hp=Math.max(1,c.hp);delete c.status.ko;S.dirty();}};
E.ev_c4_start=[
  {set:'f_c4_start'},
  {js:G=>{G.fx.setFade(1);G.fx.fadeCol='#000';G.fx.tint(null,0);G.fx.glitchLevel=0;const st=G.state;st.vars.chapter=4;st.vars.c4hero=heroName();
    st.notes=st.notes.filter(n=>n.id!=='c3_goal');}},
  scatter,
  {stopMusic:true},
  {warp:'world_other',x:6,y:4,dir:'down',fade:false,enterEvents:false},
  {call:'ev_c4_fall_point'},
];
E.ev_c4_fall_point=[
  {if:'f_c4_rough',then:[{return:true}]},
  {hidePlayer:true},
  {c4_white:1,time:0},
  {js:G=>{G.fx.setFade(0);}},
  {spawn:{id:'c4_fall',sprite:'shiori',x:6,y:4,dir:'down',solid:false,lift:420}},
  {parallel:[[{c4_white:0,time:1.6}],[{wait:.6},{js:async G=>{const e=G.field.ent('c4_fall');if(!e)return;const t0=performance.now();
    for(;;){const t=(performance.now()-t0)/1000;const p=Math.min(1,t/.9);e.def.lift=Math.round(420*(1-p*p));if(p>=1)break;await U.nextFrame();}}}]]},
  {sfx:'c3_stamp'},{shake:.3,power:4},
  ...rm('c4_fall'),{hidePlayer:false},
  {music:'bgm14'},
  {emote:'player',icon:'…',time:.8},
  sh('いってえ……','shiori_sad'),
  sh('……ここ、どこだ。','shiori_surprise'),
  sh('……みんなは？','shiori_serious'),
  {say:'はいはーい、\nこっちこっち！',who:'？？？'},
  {face:'player',dir:'right'},
  {spawn:{id:'c4_rough',sprite:'rough',x:13,y:4,dir:'left',solid:false}},
  {sfx:'c4_pencil'},
  {move:'c4_rough',path:[[7,4]],speed:4.5,face:'left'},
  {emote:'c4_rough',icon:'♪',time:.6},
  {say:'やっほー！ 拾いに来たよ！\nゲームオーバーの紙、\n破っといたから！',who:'？？？',face:'rough_smile'},
  sh('……お前、半分描けてないぞ。','shiori_surprise'),
  {say:'うん！ ラフだからね！\n名前もラフ！\nよろしく（仮）！',who:'ラフ（仮）',face:'rough_smile'},
  sh('（仮）って口で言うな。','shiori_angry'),
  {say:'ここは没界。\nボツになったもの、上書きされた\nもの、消されたものが',who:'ラフ（仮）',face:'rough'},
  {say:'流れつく場所だよ。\nいわゆる、ゴミ箱！',who:'ラフ（仮）',face:'rough_smile'},
  sh('ゴミ箱……\nあいつ、本当に捨てたのか。','shiori_serious'),
  {say:'あなたの仲間もそのへんに\n散らばってるはず。\n一緒に探そ！',who:'ラフ（仮）',face:'rough'},
  {say:'ラフも行く！ 退屈してたし！\nラフね、昔「仲間キャラ」\nだったんだ。ボツだけど！',who:'ラフ（仮）',face:'rough_smile'},
  ...rm('c4_rough'),
  {js:G=>{const S=G.sys,st=G.state;const c=S.join('rough',{lv:25,active:true});c.name='ラフ（仮）';S.healChar(c,false);
    if(!st.jobs.includes('draft'))st.jobs.push('draft');S.dirty();}},
  {sfx:'join'},{say:'ラフ（仮）が 仲間に なった！'},
  {set:'f_c4_rough'},
  tip('ラフの「ツギハギ」は 敵の技を\nつなぎ合わせて 使う 技。\n稽古点（JP）で 覚えていくよ。'),
  goal('散らばった 仲間を 探そう（まずは 東の ボツ村（仮）へ）'),
  {note:'没界：ボツになったもの・上書きされたもの・消されたものが 流れつく場所。仲間が 散らばっている。',id:'c4_otherworld',toast:false},
];

/* ================================================================ C4-02 ボツ村（仮） */
GAME.patchMap('botsu_village',{onEnter:[
  {event:'ev_c4_village_arrive',if:{all:[ch4,'!f_c4_village']}},
  {event:'ev_c4_dahlia',if:{all:[ch4,'f_c4_village','!f_c4_dahlia_branch',{js:()=>found()>=2}]}},
]});
E.ev_c4_village_arrive=[
  {set:'f_c4_village'},
  {move:'player',path:'UUUU',speed:3},
  {face:'villager_a',dir:'player'},
  VA('ここにセリフが入ります。'),
  sh('入ってないじゃん。','shiori_angry'),
  {face:'villager_b',dir:'player'},
  VB('ここにもセリフが入ります。\n（予定）'),
  {face:'chief',dir:'player'},
  CHIEF('ようこそ、ボツ村（仮）へ。\n村の名前は、まだ決まって\nおりません。'),
  CHIEF('決まる前に、ボツに\nなりましたので。'),
  ro('ここが ラフの 地元！\n店（仮）も 宿屋（仮）も\nちゃんと 使えるよ！','rough_smile'),
  ro('村の 栞（仮）で セーブも できるよ。\n……（仮）だけど、たぶん 大丈夫！'),
  sh('たぶんって言うな。','shiori_serious'),
  {var:'c4_va',set:1},{var:'c4_vb',set:1},
  goal('仲間を 探そう（村の 没原稿置き場・未使用ボイス倉庫、荒野の 消しゴム崖）'),
];
E.ev_botsu_village_villager_a=[{if:{var:'c4_va',gte:1},then:[VA('……入りませんでした。')],else:[VA('ここにセリフが入ります。'),{var:'c4_va',set:1}]}];
E.ev_botsu_village_villager_b=[{if:{var:'c4_vb',gte:1},then:[VB('ラフちゃん、本編に出るの？\nいいなあ（仮）。'),{if:{inParty:'rough'},then:[ro('えへへー（仮）！','rough_smile')]}],
  else:[VB('ここにもセリフが入ります。\n（予定）'),{var:'c4_vb',set:1}]}];
E.ev_botsu_village_chief=[CHIEF('村の名前は、決まる前に\nボツになりました。'),CHIEF('……「ボツ村（仮）」。\n住めば都（仮）で ございますよ。')];
E.ev_botsu_village_hero_a=[N('勇者案A（筋肉）')('おれは 脳筋すぎて ボツ。\n……筋肉は 裏切らないのにな！'),N('勇者案A（筋肉）')('ふんっ！　ふんっ！\n（腕立て伏せ 仮・百回目）')];
E.ev_botsu_village_hero_b=[N('勇者案B（女の子）')('わたしは 他の作品と\n被って ボツ。'),N('勇者案B（女の子）')('……どの作品かは\n言えないの。大人の事情（仮）。')];
E.ev_botsu_village_hero_c=[N('勇者案C（犬）')('ワン（犬なので ボツ）。'),{if:{inParty:'rough'},then:[ro('かわいいのにねー。\nラフは 採用でいいと思う！','rough_smile')]}];
E.ev_botsu_village_hero_d=[{if:{var:'c4_hd',gte:1},then:[N('勇者案D（モブ顔）')('本編に出られるなんて、\n羨ましいよ。地味でもさ。')],
  else:[N('勇者案D（モブ顔）')('……おれは、地味すぎてボツ。'),sh('……他人と思えない。','shiori_sad'),{var:'c4_hd',set:1}]}];
E.ev_botsu_village_graffiti=[N('大人しいラクガキ')('ぼく、色を 塗って\nもらえなかったの。'),{if:{inParty:'rough'},then:[ro('ラフも 半分だけだよ！\nおそろい！','rough_smile'),N('大人しいラクガキ')('……おそろい。えへへ。')]}];
E.ev_botsu_book3=[{say:'『世界観設定（仮）』\n「ここに 世界観の 説明が\n入ります」'},{say:'……下に 小さく\n「入れる前に 予算が尽きた」と 書いてある。'}];
E.ev_botsu_voice_bubbles=[{say:'吹き出しが 山のように 積まれている。'},{say:'「やったな！」「ありがとう！」\n「さよなら」「また明日」……'},{say:'誰の声か 分からない台詞が、\n無数に 眠っている。'}];
E.ev_world_other_unimpl_block=[{say:'「未実装」と 書かれた 看板が\n立っている。'},ro('その先は まだ 作られて\nないんだって。入ったら\n戻れなくなるかもよ？','rough_serious'),back];

/* ================================================================ C4-03 パティ（没原稿置き場） */
GAME.patchMap('botsu_draft_pile',{npcs:[{id:'c4_patty',sprite:'patty_memo',x:6,y:3,dir:'up',if:{all:[ch4,'!f_c4_patty']},talk:'ev_c4_patty_pile'}]});
E.ev_c4_patty_pile=[
  {if:'f_c4_patty',then:[{return:true}]},
  {set:'f_c4_patty'},
  {sfx:'c4_paper'},
  pa('すごい……すごいです！\nボツ原稿の山！\nネタの宝庫です！','patty_smile'),
  sh('パティ！ 無事か！','shiori_surprise'),
  {face:'c4_patty',dir:'player'},{emote:'c4_patty',icon:'!',time:.5},
  pa(`${PL}さん！\n見てください、これ！\n「没企画書：魔王が勇者と`,'patty_smile'),
  pa('結婚するエンド」！\n「没：王様が全部黒幕」！\n「没：主人公が猫」！','patty_smile'),
  sh('最後のはちょっと見たい。','shiori_smile'),
  pa('……あと、気づきました？\nここ、「あの声」が\n聞こえないんです。','patty_serious'),
  sh('あの声？','shiori_serious'),
  pa('ときどき聞こえてた、\n誰でもない人の声。\n……ナレーション、っていうか。','patty_serious'),
  ro('あー、それね。ここには\n届かないよ。ボツは\n「物語」じゃないから。'),
  th('（ナレーションが……\n届かない？）'),
  ...rm('c4_patty'),
  rejoin('patty'),
  {set:'f_c4_narr_absent'},
  {note:'没界には「あの声」（ナレーション）が 届かない。ボツは「物語」ではないから。',id:'c4_narr',toast:false},
  {call:'ev_c4_after_mate'},
];
// shared: objective after each recovered companion
E.ev_c4_after_mate=[
  {if:{js:()=>found()>=3},then:[goal('仲間は そろった。ラフの とっておきの場所へ（ボツ村（仮）の 裏口）')],
   else:[{if:{js:()=>found()===2},then:[goal('あと ひとり。……ボツ村（仮）の 様子も 見に行こう')],else:[goal('仲間を 探そう（あと '+'{var:c4_left}'+' 人）')]}]},
];
E.ev_c4_after_mate.unshift({js:G=>{G.state.vars.c4_left=3-found();}});

/* ================================================================ C4-04 ホネスト（未使用ボイス倉庫） */
GAME.patchMap('botsu_voice_storage',{npcs:[
  {id:'c4_honest',sprite:'honest',x:6,y:4,dir:'up',if:{all:[ch4,'!f_c4_honest']},talk:'ev_c4_honest_storage'},
  {id:'c4_pokko_bub',sprite:'c4_pokko_bubble',x:12,y:1,dir:'down',static:true,noTurn:true,if:{all:[{var:'chapter',gte:4},'!f_s1_4']},talk:'ev_c4_pokko_bubble'},
  {id:'c4_bubbles1',sprite:'c4_bubbles',x:2,y:7,dir:'down',static:true,noTurn:true,talk:'ev_botsu_voice_bubbles'},
  {id:'c4_bubbles2',sprite:'c4_bubbles',x:11,y:6,dir:'down',static:true,noTurn:true,talk:'ev_botsu_voice_bubbles'},
]});
E.ev_c4_honest_storage=[
  {if:'f_c4_honest',then:[{return:true}]},
  {set:'f_c4_honest'},
  {face:'c4_honest',dir:'player'},
  ho('おや、皆様。\nご覧ください、未使用の台詞の\n山でございます。','honest_smile'),
  ho('「勇者よ、話を聞け」\n「余は、そなたを恨んでおらぬ」\n「もう、やめにせぬか」'),
  ho('……すべて、魔王様の声で\nございますね。','honest_serious'),
  sh('ミルカの……？\nいつ言った台詞だ、それ。','shiori_surprise'),
  ho('さあ。わたくしは一度も\nお聞きしておりません。','honest_sad'),
  ...rm('c4_honest'),
  rejoin('honest'),
  ho('では、整理の 続きは また 後日。\n……執事が 主人を 待たせては\nなりませんので。','honest_smile'),
  {if:'!f_s1_4',then:[ro('あ、隅っこに ちっちゃい\n吹き出しが 落ちてるよ。\n誰かの 没テイクかも？')]},
  {call:'ev_c4_after_mate'},
];
E.ev_c4_pokko_bubble=[
  {say:'小さな 吹き出しが 落ちている。\n「ここは通さねえ！」'},
  {say:'……どこかで 聞いた、\n舌足らずな 声だ。'},
  {remove:'c4_pokko_bub',persist:true},
  {give:'k_pokko_line'},{set:'f_s1_4'},
  ro('それ、誰かのオーディションの\n没テイクだね。\n持ち主に返してあげたら？'),
  sh('……ポッコの声だ。\n預かっとくよ。','shiori_smile'),
];

/* ================================================================ C4-05 ミルカ（ラクガキ竜の巣）+ B11 */
GAME.patchMap('world_other',{
  npcs:[{id:'c4_milka',sprite:'mirka',x:21,y:7,dir:'right',if:{all:[ch4,'!f_c4_milka']}},
        {id:'c4_botsugon',sprite:'c4_botsugon_field',x:22,y:8,dir:'left',static:true,noTurn:true,if:{all:[ch4,'!f_c4_milka']}}],
  // the graveyard opens after the debug-room flashback (chapter 4 only); the warp is kept for other chapters
  set:{warps:(D.maps.world_other.warps||[]).map(w=>w.to==='graveyard_outer'?{...w,if:{any:[{var:'chapter',ne:4},'f_c4_flashback']}}:w)},
  triggers:[{id:'c4_grave_gate',x:28,y:18,on:'step',if:{all:[ch4,'!f_c4_flashback']},event:'ev_c4_grave_gate'}],
});
E.ev_c4_grave_gate=[
  {say:'灰色の 静止した 場面が\n墓標のように 並んでいる……'},
  {if:{js:()=>found()<3},then:[ro('そっちは「上書きの墓場」。\n……先に、仲間を 全員\n見つけよ？','rough_serious')],
   else:[ro('墓場に 行く前に、\nラフの とっておきの場所、\n寄ってってほしいな！','rough_smile'),ro('ボツ村（仮）の 裏口だよ！')]},
  back,
];
E.ev_c4_graffiti_nest=[
  {if:{any:[{not:ch4},'f_c4_milka']},then:[{return:true}]},
  {music:'boss_main'},
  {camera:{x:21,y:7},time:.6},
  {emote:'c4_botsugon',icon:'💢',time:.6},
  mi('ええい、しつこい！\nなんじゃこの、竜だか\n鳥だか機械だか分からん奴は！','mirka_angry'),
  ro('あれ、ボツゴン！\nいろんな没案が\nくっついた子だよ！','rough_surprise'),
  sh('ミルカ！','shiori_surprise'),
  {face:'c4_milka',dir:'player'},{emote:'c4_milka',icon:'!',time:.4},
  mi(`${PL}！？\n……ええい、話は あとじゃ！\n手を 貸せ！`,'mirka_angry'),
  {camera:'player',time:.3},
  {js:G=>{const S=G.sys,st=G.state;const lv=Math.max(st.chars.milka?st.chars.milka.lv:1,st.chars.shiori.lv+1);const c=S.join('milka',{lv,active:false});S.healChar(c,false);
    const rest=st.party.filter(id=>id!=='shiori'&&id!=='rough'&&id!=='milka');st.party=['shiori','milka','rough',...rest].filter(id=>st.roster.includes(id)).slice(0,4);S.dirty();}},
  {say:'ミルカが 戦闘に 加わった！'},
  tip('ボツゴンは 3ターンごとに「案」が 変わる。\n敵の名前を 見て、弱点を 突こう。\n（案A：水／案B：雷／案C：水・雷）'),
  {battle:'g_c4_b11',boss:true,noFlee:true},
  {restoreMusic:true},
  ...rm('c4_botsugon'),
  {set:'f_c4_milka'},
  {face:'player',dir:'right'},
  mi(`……${PL}。\n無事じゃったか。`,'mirka'),
  sh('お前こそ。','shiori_smile'),
  {emote:'c4_milka',icon:'？',time:.5},
  mi('……なんじゃ、\nその半分しか描けておらぬ娘は。','mirka_pout'),
  ro('ラフです！\n魔王様、生で見るとちっちゃい！','rough_smile'),
  mi('ちっちゃい言うな！','mirka_angry'),
  ...rm('c4_milka'),
  {learn:'ab_tg_rakugaki',who:'rough',silent:true},
  {sfx:'levelup'},{say:'ラフ（仮）は ボツゴンの「らくがき」を\nツギハギで 覚えた！'},
  {say:'ミルカが 仲間に 戻った！'},
  {call:'ev_c4_after_mate'},
];

/* ================================================================ C4-06 ダリア出張所（仮） */
E.ev_c4_dahlia=[
  {set:['f_c4_dahlia_branch','f_s4_4']},
  {spawn:{id:'c4_dahlia',sprite:'dahlia',x:8,y:18,dir:'up',solid:false}},
  {sfx:'door'},
  {move:'c4_dahlia',path:'to 11,18',speed:4,face:'right'},
  {face:'player',dir:'left'},
  DAHLIA('毎度！ ねむり亭\n没界出張所（仮）、\n本日開店だよ！','dahlia_smile'),
  sh('なんでいるの!?','shiori_surprise'),
  DAHLIA('商売の匂いがしたのさ！\n城の地下牢に差し入れに\n行ったら、床が抜けてね。'),
  DAHLIA('落ちた先が商売の\n新天地とは、\nあたしもツイてるねえ！','dahlia_smile'),
  th('（たくましすぎる……）'),
  DAHLIA('ひと晩 30L！\n毎回 おかわり自由券つき！\n寄ってっておくれ！'),
  {move:'c4_dahlia',path:'to 8,18',speed:4},
  ...rm('c4_dahlia'),{sfx:'door'},
];
E.ev_inn_botsu_dahlia=[
  {if:{var:'chapter',eq:4},then:[DAHLIA('没界にも宿は必要さ！\n寝る子は育つ（仮）！','dahlia_smile')]},
  {js:async G=>{const ok=await G.menu.inn({price:30,save:true,who:'ダリア',text:'ひと晩 30L だよ！\nおかわり自由券つき。\n泊まってくかい？',morning:'おはよう！ ほら、おかわり自由券！'});
    if(ok){G.sys.give('i_ticket',1);G.sfx('item');await G.ui.say({text:'おかわり自由券を 手に入れた！'});}}},
];

/* ================================================================ C4-07 デバッグルーム */
E.ev_botsu_debug_locked=[
  {if:{js:()=>found()>=3},then:[
    {set:'f_c4_debug_key'},
    ro('ここ、ラフの\nとっておきの場所！','rough_smile'),
    ro('ラフの 鍵で……\nかちゃっと！'),
    {sfx:'door'},
    {say:'ラフの鍵で 裏口が 開いた。'},
    {warp:'debug_room',x:7,y:10,dir:'up'},
  ],else:[
    {say:'裏口だ。鍵が かかっている。'},
    {if:{inParty:'rough'},then:[ro('ここは ラフの とっておき！\nみんな そろったら\n案内するね！','rough_smile')]},
    back,
  ]},
];
GAME.patchMap('debug_room',{onEnter:[{event:'ev_c4_debug_enter',if:{all:[ch4,'!f_c4_past']}}]});
const BUG_REPORT={c4_doc:'bug'};
E.ev_c4_debug_enter=[
  {move:'player',path:'UUU',speed:3},
  outParty(),
  {wait:.3},
  sh('…………。','shiori_serious'),
  {move:'player',path:'to 3,2',speed:3,face:'up'},
  faceAll('up'),
  sh('……これ。\nバグ報告書。','shiori_surprise'),
  BUG_REPORT,
  sh('……これ、俺が書いた。','shiori_serious'),
  {face:'player',dir:'down'},
  pa('え？','patty_surprise'),
  sh('思い出した。\n俺、前の世界で、ゲームの\nデバッガーだったんだ。','shiori_serious'),
  sh('『ブレイヴ・クラウン』って\n古いゲームのリメイク版の\n検証してて。'),
  sh('徹夜三日目の朝、この報告書を\n書いて……送信して……\nそのまま、机で。','shiori_sad'),
  mi('…………。','mirka_teary'),
  sh('……はは。\n自分が書いたバグに\nなっちまったのか、俺。','shiori_sad'),
  ro('……「直す人」だったんだね。\nこの世界の、直す人に\nなったんだよ、きっと。','rough_smile'),
  {set:'f_c4_past'},
  backParty,
  {note:'前の世界の 記憶：ゲームのデバッガー。バグ報告書 #4096 を 書いたのは 自分だった。',id:'c4_past',toast:false},
  goal('部屋の 端末を 調べてみよう'),
];
E.ev_debug_room_bugreports=[{say:'壁一面に バグ報告書が 貼られている。'},BUG_REPORT,{if:'f_c4_past',then:[th('（……俺の 字だ。）')]}];
E.ev_debug_room_yakufuda4=[
  {sfx:'chest'},
  {say:'宝箱には「未実装ジョブ（実装予定）」と\n書かれた 札が 入っていた。'},
  {give:'k_yakufuda4'},
  {unlockJob:'gambler',msg:'ロール「賭博師」が つかえるようになった！'},
  {unlockJob:'editor',msg:'ロール「推敲士」が つかえるようになった！'},
  {set:'f_c4_yakufuda4'},
  ro('実装予定、だって！\n……予定は 未定だよねー。'),
];
E.ev_debug_room_testgod=[
  {if:'f_c4_testgod',then:[GOD('テストプレイ、がんばってね。\nバグを 見つけたら、\nちゃんと 報告するんだよ。')],else:[
    GOD('テストプレイ、おつかれさま。\n全アイテム、全魔法、\nレベル99、あげようか？'),
    {choice:null,options:['もらう','いらない'],then:[
      [sh('……いや、待った。\nそれやったら、デバッガーと\nして終わりだ。','shiori_serious'),GOD('そう？ じゃあ、\nこれだけあげる。')],
      [GOD('真面目だねえ。\nご褒美に、これあげる。')]]},
    {give:'m_debug'},{set:'f_c4_testgod'},
  ]},
];

/* ================================================================ C4-08 謎のセーブデータ（回想） */
E.ev_debug_room_terminal=[
  {say:'古い端末だ。画面に\n「セーブデータ閲覧機」と\n表示されている。'},
  {if:'f_c4_flashback',then:[{c4_doc:'terminal',lines:['周回データ保存先：栞（全栞に分散）','※栞が失われると周回データも','　失われます']},{return:true}]},
  {var:'c4_viewer',set:1},{var:'c4_pick',set:0},
  {js:async G=>{await G.menu.saveMenu('load');}},
  {var:'c4_viewer',set:0},
  {if:{var:'c4_pick',eq:1},then:[{call:'ev_c4_flashback'}],else:[{say:'……閲覧専用だ。\nここからは ロードできない。'}]},
];
const narr=(t)=>({narr:t,force:true});
E.ev_c4_flashback=[
  {sfx:'c4_reel'},{say:'ロードしています……',auto:1.2,box:true},
  {stopMusic:true},
  {c4_cg:'room',time:1.2,sepia:true},
  {music:'three_years_ago'},
  // 回想1：召喚
  BOY('……よし、ラスボス前。\nセーブして、今日は寝よ。'),
  MOM('海翔ー、明日学校でしょ！\nカレー、温めとくからね！'),
  BOY('はーい。','kaito_boy_smile'),
  {c4_cg:'room_light',time:.5},
  {sfx:'holy'},{wait:1.4},{flash:'#ffffff',time:.8},
  // 回想2：王城
  {c4_cg:'hall',time:1},
  KING('よくぞ参られた、勇者殿。\n……おや、まだ子供ではないか。\n腹は減っておらんかの？','king_smile'),
  BOY('え、えっと……\n御門、海翔です。\nカイトって呼んでください。','kaito_boy_surprise'),
  {set:'f_kaito_named'},
  {js:G=>{const st=G.state;st.vars.c4hero='カイト';st.vars.c3hero='カイト';st.vars.heroName='カイト';if(st.chars.leon)st.chars.leon.name='カイト';
    try{const m=G.sys.readMeta();if(m.c3FakeSlot){m.c3FakeHero='カイト';G.sys.writeMeta(m);}}catch(e){}}},
  KAITO('……本物のRPGだ。\nすごい……！','kaito_boy_smile'),
  // 回想3：旅
  {c4_cg:'camp',time:1},
  KAITO_M('楽しかった。'),
  {c4_cg:'sea',time:.8},{wait:.8},{c4_cg:'snow',time:.8},{wait:.8},{c4_cg:'fest',time:.8},
  KAITO_M('本当に、楽しかったんだ。'),
  // 回想4：一回目
  {c4_cg:'throne',time:.8},{sfx:'p_jaan'in D.sfx?'p_jaan':'holy'},{wait:.8},
  {c4_cg:'staff',time:.6},{wait:1.6},
  {c4_cg:'rewind',time:.3},{sfx:'p_rewind'in D.sfx?'p_rewind':'glitch'},{wait:.8},
  {c4_cg:'corridor',time:.5},
  KAITO('……あれ？\nバグ……？','kaito_boy_surprise'),
  // 回想5：何十回目
  {c4_cg:'loop',time:.4},
  KAITO_M('仲間を全員そろえた。\n宝箱も全部開けた。\n魔王を見逃した。わざと負けた。'),
  KAITO_M('何をしても、最後の一文字で\n戻される。'),
  {c4_cg:'dark',time:1.2},
  KAITO('……母さん。\nカレー、冷めちゃうよ。','kaito_boy_sad'),
  // 回想6：声 (the gold-framed window, the same format as the narration)
  {stopMusic:true},{wait:.8},
  narr('かわいそうに。'),
  narr('あなたを閉じ込めているのは、\n栞です。'),
  narr('栞さえ無ければ、\n物語は終わり、\nあなたは帰れますよ。'),
  KAITO('……ほんとに？','kaito_boy_blank'),
  narr('ええ。わたくしが\n保証いたしましょう。'),
  {c4_cg:null,time:1.2},
  {music:'bgm14'},
  outParty(),
  sh('…………。','shiori_serious'),
  pa('最後の声……\n没界に来てから、\n聞こえなくなった声と……','patty_serious'),
  ho('同じ響きでございましたね。','honest_serious'),
  mi('…………。','mirka_serious'),
  ro('……ねえ。それと、これ。','rough_serious'),
  {c4_doc:'terminal',lines:['周回データ保存先：栞（全栞に分散）','※栞が失われると周回データも','　失われます']},
  sh('……周回データが、栞に？','shiori_surprise'),
  sh('じゃあ、あいつ……\n栞を折れば折るほど、\n自分が弱くなってるのか。','shiori_serious'),
  mi('……それでも折ったのじゃ。\n帰りたい一心で。','mirka_sad'),
  backParty,
  {set:'f_c4_flashback'},
  {note:'勇者の本名は 御門海翔（カイト）。子供のころ 召喚され、百回 巻き戻された。周回データは 全ての栞に 分散している。',id:'c4_kaito',toast:false},
  goal('上書きの墓場へ（荒野の 南東）'),
];

/* ================================================================ C4-09 ボツカジノ */
E.ev_botsu_casino_exchange=[
  MERCH('当店のスロットは\nイカサマ禁止です。'),
  MERCH('……イカサマ師のロールを\nお持ちの方は、どうぞ\nご自由に。'),
  {choice:'コイン1枚＝20L です。（いま {count:k_casino_coin} 枚）',options:['10枚 買う（200L）','50枚 買う（1000L）','コインを 全部 Lに 戻す','やめる'],cancel:3,then:[
    [{if:{gold:200},then:[{gold:-200,silent:true},{give:'k_casino_coin',n:10,silent:true},{sfx:'buy'},{say:'コインを 10枚 手に入れた！'}],else:[MERCH('お金が 足りませんね（仮）。')]}],
    [{if:{gold:1000},then:[{gold:-1000,silent:true},{give:'k_casino_coin',n:50,silent:true},{sfx:'buy'},{say:'コインを 50枚 手に入れた！'}],else:[MERCH('お金が 足りませんね（仮）。')]}],
    [{js:async G=>{const n=G.sys.count('k_casino_coin');if(!n){await G.ui.say({text:'コインを 持っていない。'});return;}
      G.sys.take('k_casino_coin',n);G.state.gold+=n*20;G.sfx('buy');await G.ui.say({text:n+'枚の コインを '+(n*20)+'L に 戻した。\n（景品所では Lで 交換できます）'});}}],
    []]},
];
E.ev_botsu_casino_slot=[
  {if:{js:()=>G.field.pl.x>=10},then:[{call:'ev_c4_dice'},{return:true}]},
  {if:{noItem:'k_casino_coin'},then:[{say:'スロットだ。コインが 1枚 いる。\n（両替は ボツ商人へ）'},{return:true}]},
  {choice:'スロット（1回 コイン1枚）　いま {count:k_casino_coin} 枚',options:['まわす','やめる'],cancel:1,then:[[
    {take:'k_casino_coin',n:1},
    {js:async G=>{const manual=G.sys.party().some(c=>c.job==='gambler');await G.ev.one({c4_slot:true,manual},{});
      const w=G.state.vars.c4_slotWin;if(w>0){G.sys.give('k_casino_coin',w);await G.ui.say({text:(w>=15?'大当たり！　':'当たり！　')+'コインを '+w+'枚 手に入れた！'});}
      else await G.ui.say({text:'はずれ……（仮）'});}},
  ],[]]},
];
E.ev_c4_dice=[
  {if:{noItem:'k_casino_coin'},then:[{say:'丁半の 台だ。コインが いる。'},{return:true}]},
  {say:'壺振り（仮）「さあ 張った 張った！\n丁か 半か！（賭け金 コイン5枚）」',who:'壺振り（仮）'},
  {if:{item:'k_casino_coin',n:5},then:[
    {choice:null,options:['丁（偶数）','半（奇数）','やめる'],cancel:2,var:'c4_dice',then:[[],[],[{return:true}]]},
    {take:'k_casino_coin',n:5},
    {js:async G=>{const a=U.ri(1,6),b=U.ri(1,6);G.sfx('c4_stop');const even=(a+b)%2===0;const win=(G.state.vars.c4_dice===0)===even;
      await G.ui.say({text:'サイの目は '+a+'・'+b+'　……'+(even?'丁！':'半！'),who:'壺振り（仮）'});
      if(win){G.sys.give('k_casino_coin',10);G.sfx('c4_jackpot');await G.ui.say({text:'当たり！ コインを 10枚 手に入れた！'});}else await G.ui.say({text:'はずれ……（仮）'});}},
  ],else:[{say:'コインが 足りない。（5枚 いる）'}]},
];

/* ================================================================ C4-10 リゼット（墓場入口） / C4-11 外苑 */
GAME.patchMap('graveyard_outer',{npcs:[{id:'c4_lisette',sprite:'lisette',x:14,y:18,dir:'left',if:{all:[ch4,'!f_c4_lisette']}}]});
const SC12={c4_doc:'scene',title:'第12回',figs:[['kaito_lv99',80,140,'right'],['lisette',130,150,'right'],['garon',40,150,'right'],['mirka',290,120,'left']],bubble:'（カット）',cut:true,bx:220,by:40,
  lines:['魔王が 両手を広げて 何か 言っている。']};
E.ev_c4_lisette_gate=[
  {if:'f_c4_lisette',then:[{return:true}]},
  {set:['f_c4_lisette','f_c4_lizette']},
  {face:'player',dir:'up'},
  li(`……${PL}。\n見て。`,'lisette_sad'),
  {move:'player',path:'to 15,19',speed:3,face:'left'},
  SC12,
  {say:'静止した場面「第12回」。\n玉座の舞台、勇者とリゼットとガロン、\nそして魔王。全員、灰色だ。'},
  li('これ……私だ。\n私、この場面を……\n覚えてないのに、知ってる。','lisette_stutter'),
  sh('上書きされた、\n前のループの……','shiori_serious'),
  li('私は何度も、勇者様と\n魔王城へ行ったのか。\n……百回も。','lisette_sad'),
  ...rm('c4_lisette'),
  rejoin('lisette'),
  li('……行こう。この先に\n何があるのか、確かめたい。','lisette_serious'),
  goal('上書きの墓場の 奥へ'),
];
const scene=(title,figs,bubble,cut,lines,extra)=>[{c4_doc:'scene',title,figs,bubble,cut,lines},...(extra||[])];
E.ev_graveyard_scene1=scene('第3回',[['kaito_lv99',60,140,'left'],['mirka',290,120,'left']],'（カット）',true,['勇者が 魔王を 見逃して','帰ろうとしている。']);
E.ev_graveyard_scene2=scene('第12回',SC12.figs,'（カット）',true,['魔王が 両手を広げて 何か 言っている。'],[{if:{inParty:'lisette'},then:[li('……ここでも、何か\n言ってたんだ。','lisette_sad')]}]);
E.ev_graveyard_scene3=scene('第47回',[['kaito_lv99',90,150,'right'],['mirka',290,130,'down']],'（カット）',true,['魔王が 泣いている……','ように 見える。']);
E.ev_graveyard_scene4=scene('第73回',[['kaito_lv99',140,150,'right'],['mirka',260,170,'left']],'（カット）',true,['魔王が 玉座から降り、戦わずに','座り込んでいる。勇者は 剣を 下ろしている。']);
E.ev_graveyard_scene5=scene('第99回',[['mirka',180,130,'up'],['savepoint',230,110,'down']],'次こそ……',false,['魔王が 原栞に 手を当てている。','吹き出しの 文字だけが 読める。'],
  [{if:{inParty:'milka'},then:[mi('…………。','mirka_serious')]}]);

/* ================================================================ C4-12 ミルカの告白 */
E.ev_c4_confession=[
  {if:'f_c4_confession',then:[{return:true}]},
  {set:'f_c4_confession'},
  {stopMusic:true},
  outParty(),
  {wait:.5},
  {move:pid('milka'),path:'to 7,4',speed:2.5,face:'up'},
  {wait:.6},
  {music:'mirka_theme'},
  mi('……余は、覚えておる。','mirka_serious'),
  sh('……え？','shiori_surprise'),
  {face:pid('milka'),dir:'down'},
  mi('全部な。百回、全部。\n余は、この物語で一番古い\n登場人物じゃからな。','mirka_serious'),
  mi('舞台の上では、余は悪役を\n演じねばならん。勇者が来たら\n戦わねばならん。'),
  mi('……だから、百回、\n負けてやったのじゃ。','mirka_sad'),
  pa('わざと……？','patty_surprise'),
  mi('余が勝てば、勇者は死ぬ。\n死ねば、どうせロードで\n戻ってくる。痛いだけじゃ。','mirka_serious'),
  mi('だから負けて、毎回、\n話しかけた。\n「もうやめよう」と。'),
  mi('……一度も、届かなんだ。','mirka_sad'),
  ho('倉庫の、あの台詞。\n……「（カット）」の中身で\nございましたか。','honest_sad'),
  mi('そして毎回、あの栞に\n祈ったのじゃ。','mirka_serious'),
  mi('「誰か。\n誰でもいい。\nこの物語を、直してくれ」と。','mirka_teary'),
  sh('…………。','shiori_serious'),
  mi('百回目に、栞が答えた。\n……変な魂が、宿った。\n「デバッガー」とかいう。','mirka_smug'),
  sh('……じゃあ、俺がここに\nいるのは。','shiori_surprise'),
  mi('うむ。余のせいじゃ。','mirka'),
  mi('礼を言え。','mirka_smug'),
  sh('……なんで俺が礼を言う側\nなんだよ。','shiori_angry'),
  {emote:pid('milka'),icon:'♪',time:.5},
  mi('ふふ。','mirka_laugh'),
  sh('……ありがとな。\n呼んでくれて。','shiori_smile'),
  {face:pid('milka'),dir:'up'},
  mi('……ばか。\n礼を言えと言うたのは、\n冗談じゃ。','mirka_pout'),
  backParty,
  {restoreMusic:true},
  {note:'ミルカは 百回すべてを 覚えていた。わざと負け、物語を「直してくれ」と 栞に 祈り続けた。',id:'c4_confession',toast:false},
  goal('上書きの墓場の 最奥へ'),
];
E.ev_graveyard_hall_100th=[{say:'第100回の 台座だ。'},{say:'ここだけ、まだ何も描かれていない。'}];

/* ================================================================ C4-13 セーブデータ・レギオン / C4-14 白紙化 */
GAME.patchMap('graveyard_core',{npcs:[{id:'c4_legion',sprite:'c4_legion_field',x:9,y:6,dir:'down',static:true,noTurn:true,if:{all:[ch4,'!f_c4_legion']}}]});
E.ev_graveyard_core_room_locked=[{say:'セーブ画面の ウィンドウが\n何重にも 積み重なって、\n奥への 道を ふさいでいる。'},back];
E.ev_c4_legion=[
  {if:'f_c4_legion',then:[{return:true}]},
  {face:'player',dir:'up'},
  {camera:{x:9,y:8},time:.6},
  {sfx:'c4_reel'},{shake:.4,power:3},
  LEG('ウワガキ……シマスカ……？\nハイ……ハイ……ハイ……'),
  ro('上書きされたセーブの\n寄せ集めだよ！\nあの子、自分でロードするから','rough_surprise'),
  ro('気をつけて！\n「セーブしました」の直後を\n狙って！','rough_serious'),
  {camera:'player',time:.3},
  tip('レギオンは「セーブしました」で HPを 記録し、\nHPが 減ると 一度だけ その記録まで ロードする。\n記録の直後に 大ダメージを 入れよう。（弱点：光）'),
  {battle:'g_c4_b12',boss:true,noFlee:true},
  LEG('……ロード……シタク……\nナイ……'),
  LEG('……オワリ……タイ……'),
  {js:async G=>{const e=G.field.ent('c4_legion');if(!e)return;for(let i=0;i<10;i++){e.def.alpha=1-i/10;G.sfx('c4_reel');await U.wait(120);}}},
  ...rm('c4_legion'),
  {set:'f_c4_legion'},
  {say:'ウィンドウが 一枚ずつ 消えていく……\n最後に、赤い「差し戻し印」が 残った。'},
  {if:{noItem:'k_return_seal'},then:[{give:'k_return_seal'}]},
  {call:'ev_c4_whitening'},
];
E.ev_c4_whitening=[
  outParty(),
  ro('……ねえ、みんな。\n言いにくいんだけど。','rough_sad'),
  ro('原栞が物語の外……\nつまり、ここにあるとね。\n物語の方が、迷子になるの。','rough_serious'),
  sh('迷子？','shiori_surprise'),
  ro('白くなっていくの。\n端っこから。','rough_sad'),
  {c4_map:true},
  {say:'墓場の 天井――方眼の空に、\n主世界の地図が 映し出された。\n外周が、白く 欠けている。'},
  li('国が……！','lisette_surprise'),
  {c4_map:false},
  sh('戻るぞ。\n差し戻し門から。','shiori_serious'),
  ro('……うん。','rough'),
  ro('あのね。ラフも、\nついていっていい？','rough_sad'),
  sh('当たり前だろ。','shiori_smile'),
  ro('……ボツキャラはね、\n物語に出たら消えちゃうかも\nしれないんだ。','rough_sad'),
  ro('でも、いいの。\n一回くらい、本編に\n出てみたかったし！','rough_smile'),
  mi('……消えさせん。\n余が許さん。','mirka_serious'),
  backParty,
  {set:'f_c4_whitening'},
  {note:'原栞が 物語の外（没界）にあると、主世界は 端から 白くなっていく。差し戻し門から 帰ろう。',id:'c4_white',toast:false},
  goal('差し戻し門へ（荒野の 東、赤い判子の門）'),
];

/* ================================================================ C4-15 差し戻し門 */
E.ev_c4_return_gate=[
  {if:{not:ch4},then:[{say:'巨大な 赤い判子の形をした門だ。'},{return:true}]},
  {if:{noItem:'k_return_seal'},then:[{say:'巨大な 赤い判子の形をした門だ。\n……押すための 印が ない。'},
    {if:{inParty:'rough'},then:[ro('「差し戻し印」が いるの。\n墓場の いちばん奥に\nあるはず……','rough_serious')]},back,{return:true}]},
  {say:'差し戻し印を 押せば、門が 開きそうだ。'},
  {choice:'主世界へ戻ると、没界には\n第6章まで戻れません。',options:['戻る','準備する'],cancel:1,then:[[],[back,{return:true}]]},
  {sfx:'c4_stamp'},{shake:.4,power:5},
  {say:'ドン！　――「差し戻し」。'},
  {sfx:'holy'},
  {c4_white:1,time:1},
  {stopMusic:true},
  {set:'f_c4_return'},
  {c4_goal:'',done:true,silent:true},
  {warp:'kanna',x:13,y:5,dir:'down',fade:false,enterEvents:false},
  {call:'ev_c4_kanna'},
];

/* ================================================================ C4-16 カンナの里 */
E.ev_c4_kanna=[
  {hidePlayer:true},
  {tint:'#f4f4ff30'},
  {spawn:{id:'c4_fall',sprite:'shiori',x:13,y:5,dir:'down',solid:false,lift:420}},
  {parallel:[[{c4_white:0,time:1.4}],[{wait:.4},{js:async G=>{const e=G.field.ent('c4_fall');if(!e)return;const t0=performance.now();
    for(;;){const t=(performance.now()-t0)/1000;const p=Math.min(1,t/.8);e.def.lift=Math.round(420*(1-p*p));if(p>=1)break;await U.nextFrame();}}}]]},
  {sfx:'c3_stamp'},{shake:.3,power:4},
  ...rm('c4_fall'),{hidePlayer:false},
  {music:'ominous'},
  outParty(),
  {sfx:'door'},{spawn:{id:'c4_gustav',sprite:'gustav',x:14,y:5,dir:'left',solid:false}},{emote:'c4_gustav',icon:'!',time:.5},
  {face:'player',dir:'right'},
  GUSTAV('な、なんだべ!?\n空から人が降ってきたべ！'),
  sh('……戻ってこれた。','shiori_smile'),
  GUSTAV('戻ってきたって、どこからだ。\n……それより見ろ。\n世界の端っこが、白くなってる。'),
  GUSTAV('それと、あの塔。\n昨日、いきなり海から\n生えてきやがった。'),
  ho('終わりの気配が\nいたします。','honest_serious'),
  mi(`あそこに、勇者がいる。\n……${PL}、塔へ行くぞ。`,'mirka_serious'),
  sh('海の上だぞ。\nオカメさんでも、あの距離は……','shiori_serious'),
  mi('ふふん。\n魔王を誰だと思うておる。','mirka_smug'),
  {emote:pid('milka'),icon:'♪',time:.4},
  {say:'ミルカが 空に 手を掲げて 高笑いした。',pos:'top'},
  mi('来い！\n飛空劇場艇、ノクターン号！','mirka_laugh'),
  {music:'nocturne_ship'},
  {c4_airship:'in'},
  faceAll('up'),{face:'player',dir:'up'},
  sh('城の舞台、飛ぶのかよ！','shiori_surprise'),
  mi('千年に一度の大道具じゃ！','mirka_laugh'),
  {give:'k_airship_key'},
  {vehicle:'airship',map:'world_main',x:53,y:28,dir:'down'},
  {say:'飛空劇場艇ノクターン号が 使えるようになった！\n（里の外、南に 停泊している）'},
  {set:'f_c4_airship'},
  {c4_airship:'off'},
  {emote:pid('rough'),icon:'！',time:.5},
  ro('……消えてない！\nラフ、本編に出てる！\nやったー！','rough_smile'),
  li('ふふ。……よかったね。','lisette_smile'),
  GUSTAV('なんだか分からんが、\n今日は もう遅い。\n槌音亭に 泊まってけ。'),
  sh('出発は明日にしよう。','shiori'),
  ...rm('c4_gustav'),
  backParty,
  {tint:null,time:.5},
  {call:'ev_c4_night'},
];

/* ================================================================ C4-17 リゼットの夜 */
const SLEEP=[['shiori',8,1,'down'],['milka',10,1,'down'],['patty',8,3,'down'],['rough',10,3,'down']];
E.ev_c4_night=[
  {fade:'out',time:.8},
  {stopMusic:true},
  {warp:'kanna_inn',x:6,y:6,dir:'up',fade:false,enterEvents:false},
  {hidePlayer:true},
  {tint:'#000a30a0'},
  {js:G=>{for(const [id,x,y,d] of SLEEP){const c=G.state.chars[id];G.ev.one({spawn:{id:'c4_s_'+id,sprite:c?c.sprite:id,x,y,dir:d,solid:false}},{});}
    G.ev.one({spawn:{id:'c4_s_honest',sprite:'honest_sleep',x:2,y:6,dir:'down',solid:false}},{});
    G.ev.one({spawn:{id:'c4_s_lisette',sprite:'lisette',x:5,y:1,dir:'up',solid:false}},{});}},
  {camera:{x:6,y:3},time:0},
  {fade:'in',time:1.2},
  {say:'……夜。',pos:'middle',auto:1.4,box:false},
  {sfx:'c4_heart'},{wait:.9},{sfx:'c4_heart'},{wait:.9},
  {say:'窓辺で、リゼットが ひとり\n手鏡を 見つめている。'},
  {sfx:'c4_heart'},
  {say:'手鏡の 表面に、\n赤いインクの文字が\n滲み出てくる――'},
  {c4_doc:'mirror',lines:['リゼット。','白紙化は止まらない。','このままでは、国は端から消える。','','でも、物語をちゃんと終わらせれば、','赤筆で最後の頁に書ける。','「みんな幸せに暮らしました」と。','','最後の栞の、紐を持ってきて。','終幕の塔で待ってる。','　　　　　　　　カイト']},
  {sfx:'c4_heart'},
  li('…………。','lisette_sad'),
  li('……父上。\n民は、昼寝できる国が\nいいんですよね。','lisette_sad'),
  {move:'c4_s_lisette',path:[[6,1],[7,1]],speed:1.5,face:'right'},
  {sfx:'c4_heart'},
  {say:'リゼットは、眠っている '+PL+'の\n背中の 赤い栞紐に\nそっと 手を伸ばした。'},
  {say:'……ごめんなさい。',who:'@lisette',face:'lisette_sad'},
  {fade:'out',time:1.6},
  {wait:1},
  {call:'ev_c4_morning'},
];

/* ================================================================ C4-18 朝 */
E.ev_c4_morning=[
  ...rm('c4_s_lisette'),
  {tint:null},
  {js:G=>{G.state.chars.shiori.sprite='shiori_noribbon';G.sys.dirty();const e=G.field.ent('c4_s_shiori');if(e){e.sprite='shiori_noribbon';e.def.sprite='shiori_noribbon';}}},
  {spawn:{id:'c4_letter',sprite:'c4_letter',x:9,y:5,dir:'down',solid:false,static:true}},
  {music:'kanna'},
  {fade:'in',time:1},
  {say:'――朝。',pos:'middle',auto:1.2,box:false},
  {move:'c4_s_shiori',path:[[8,2]],speed:2,face:'down'},
  {emote:'c4_s_shiori',icon:'？',time:.6},
  sh('……あれ。\nなんか、背中が軽い。','shiori_noribbon_surprise'),
  {move:'c4_s_patty',path:'to 9,4',speed:5,face:'up'},
  pa(`${PL}さん！\nリゼット様が……！`,'patty_surprise'),
  {say:'リゼットの ベッドは 空。\n枕の上に、手紙が 一通。'},
  {sfx:'c4_paper'},
  {c4_doc:'letter',strike:[4],lines:['みなさんへ','','ごめんなさい。','裏切ります。','裏切りまし','白紙化から国を守るには、','勇者様の言う通りにするしか','ないと思いました。','',PL+'の栞紐は、','ちゃんと返します。','いつか。','　　　　　　　　　リゼット','追伸　本当に本当にごめんなさい。','朝ごはんは、宿の人に 頼んであります。']},
  sh('……律儀か。','shiori_noribbon_serious'),
  {move:'c4_s_milka',path:[[10,2]],speed:3,face:'left'},
  mi('……あの娘、\n嘘が下手すぎる。\n「いつか」と書いておる。','mirka_serious'),
  pa('裏切りの手紙に、\n朝ごはんの心配……\nメモメモ。','patty_sad'),
  {sprite:'honest',who:'c4_s_honest'},
  {move:'c4_s_honest',path:'to 6,3',speed:3,face:'right'},
  ho('わたくしの時より、\nずいぶん丁寧な裏切り方で\nございますね。','honest_smile'),
  sh('お前が言うな。','shiori_noribbon_angry'),
  {leave:'lisette',keepEquip:true,silent:true},
  {set:['f_c4_lisette_betray','f_shiori_disabled']},
  {give:'k_lisette_letter',silent:true},
  {sfx:'no'},
  sys('リゼットがパーティから離れました（装備ごと）'),
  sys(PL+'の『しおり』が使えなくなりました'),
  {say:'リゼットの手紙を 手に入れた。'},
  {note:'リゼットが 栞紐を持って 去った。行き先は 終幕の塔。「しおり」が 使えない。',id:'c4_betray',toast:false},
  {fade:'out',time:1},
  ...rm('c4_s_shiori','c4_s_milka','c4_s_patty','c4_s_rough','c4_s_honest','c4_letter'),
  {hidePlayer:false},
  {camera:'player',time:0},
  {js:G=>{const st=G.state;st.notes=st.notes.filter(n=>n.id!=='c4_goal');
    st.party=['shiori','milka','honest','patty','rough'].filter(id=>st.roster.includes(id)).slice(0,4);
    for(const id of st.roster){const c=st.chars[id];if(c){c.hp=Math.max(1,c.hp);delete c.status.ko;}}G.sys.dirty();}},
  {warp:'kanna',x:5,y:12,dir:'down',fade:false,enterEvents:false},
  {chapter:5,title:'第五章　終幕の塔'},
  {set:'f_c4_done'},
  {if:{js:()=>!!(D.events.ev_c5_start&&D.events.ev_c5_start.length)},then:[{call:'ev_c5_start'}],else:[
    {fade:'in',time:.8},{js:G=>G.field.runEnterEvents()}]},
];

/* ================================================================ Debug helper: GAMEDEBUG.startChapter(4[,stage]) */
function startC4(stage='start'){
  const S=G.sys;G.ev.abort();G.ui.clearAll();if(G.ch4&&G.ch4.cgOff)G.ch4.cgOff();
  S.newGame();const st=G.state;
  st.roster=[];st.party=[];st.chars={};st.jobs=[];st.items={};st.equips=[];st.gems=[];st.notes=[];
  const order=['start','village','botsugon','debug','graveyard','legion','gate'];
  const k=Math.max(0,order.indexOf(stage));
  const LV=[24,24,25,26,27,28,29][k];
  S.join('shiori',{lv:LV});S.join('milka',{lv:LV+1});S.join('honest',{lv:LV+1});S.join('patty',{lv:LV});S.join('lisette',{lv:LV-1});
  const eq=(id,slot,item,o)=>{try{const c=st.chars[id];const inst=S.give(item,1,o||{});const e=Array.isArray(inst)?inst[0]:inst;if(e&&S.canEquip(c,item,slot))S.equip(c,slot,e);}catch(err){}};
  // end-of-chapter-3 gear
  eq('shiori','weapon','w_thunder_sword');eq('shiori','offhand','s_shiori_buckler');eq('shiori','head','h_silk_hat');eq('shiori','body','b_band_costume');eq('shiori','acc1','a_power_charm');eq('shiori','acc2','a_goldmark');
  eq('milka','weapon','w_court_rod');eq('milka','head','h_flower_pin');eq('milka','body','b_sage_robe');eq('milka','acc1','a_magic_charm');
  eq('honest','weapon','w_kagenui_knife');eq('honest','offhand','s_leather_buckler');eq('honest','head','h_feather_hat');eq('honest','body','b_antique_tailcoat');eq('honest','acc1','a_gale_cape');
  eq('patty','weapon','w_fountain_pen');eq('patty','head','h_witch_hat');eq('patty','body','b_reporter_coat');eq('patty','offhand','s_leather_buckler');
  eq('lisette','offhand','s_knight_shield');eq('lisette','head','h_knight_helm',{plus:2});
  const sock=(id,gid)=>{try{const c=st.chars[id];const g=S.give(gid,1);const gg=Array.isArray(g)?g[0]:g;if(gg)gg.ap=200;for(const sl of ['weapon','body','head','offhand']){const e=c.equip[sl];if(e&&S.sockets(e)>0&&!(e.gems||[]).some(Boolean)){S.socketGem(c,sl,0,gg);break;}}}catch(e){}};
  for(const e of st.equips)for(let i=0;i<(e.gems||[]).length;i++)if(e.gems[i]){st.gems.push(e.gems[i]);e.gems[i]=null;}
  sock('milka','g_fire');sock('honest','g_heal');sock('shiori','g_ice');sock('patty','g_bolt');sock('lisette','g_heal');
  for(const j of ['swordsman','guardian','priest','curser','thief','monk','hunter','bard','alchemist','timereader','director','shadow'])if(!st.jobs.includes(j))st.jobs.push(j);
  S.give('i_bread',8);S.give('i_bread2',6);S.give('i_ink',5);S.give('i_bell',4);S.give('i_antidote',3);S.give('i_eyedrop',2);S.give('i_candy',2);S.give('i_salt',2);S.give('i_fruit_str',1);
  for(const id of ['k_edict','k_yakufuda1','k_yakufuda2','k_yakufuda3','k_disguise','k_ferry','k_memo','k_original_page','k_hiden3','k_hiden6','k_c3_extra'])S.give(id,1);
  S.give('g_drain',1);S.give('g_light',1);S.give('g_time',1);S.give('g_quick',1);S.give('g_mimic',1);
  st.gold=25000+k*1500;
  const F=(...a)=>a.forEach(f=>st.flags[f]=true);
  F('f_p_hero_named','f_p_player_named','f_p_costume','f_p_practice','f_p_boss','f_p_decree','f_p_done','f_c1_done','f_c2_done','f_c2_betrayal','f_c2_kaito',
    'f_c3_start','f_c3_jail','f_c3_honest','f_c3_drain','f_c3_lisette','f_c3_lizette','f_c3_escaped','f_c3_shrine','f_c3_yakufuda3','f_c3_bookend','f_c3_gougai',
    'f_c3_storm','f_c3_garon','f_c3_conqueror','f_c3_king','f_c3_king_awake','f_c3_done','f_s1_3','f_s2_3','f_s3_3a','f_s3_3','f_s4_3b','f_s5_3','f_s6_3','f_s7_3','f_s8_3');
  st.vars.chapter=4;st.vars.c3hero=heroName();st.vars.c4hero=heroName();
  for(const c of S.roster())S.healChar(c);
  if(k===0){G.field.enter('castle_roof',9,13,'up');G.fx.setFade(1);return G.ev.run('ev_c4_start');}
  // scattered, then the companions come back one by one
  for(const id of ['milka','honest','patty','lisette'])S.leave(id,{keepEquip:true});
  S.join('rough',{lv:25});st.chars.rough.name='ラフ（仮）';st.jobs.push('draft');F('f_c4_start','f_c4_rough');
  const J=(id)=>{S.join(id,{lv:Math.max(st.chars[id].lv,st.chars.shiori.lv)});};
  if(k>=2){F('f_c4_village','f_c4_patty','f_c4_narr_absent','f_c4_honest','f_s1_4');J('patty');J('honest');S.give('k_pokko_line',1);st.vars.c4_va=1;st.vars.c4_vb=1;}
  if(k>=3){F('f_c4_milka','f_c4_dahlia_branch','f_s4_4');J('milka');S.learn(st.chars.rough,'ab_tg_rakugaki');S.give('g_mosso',1);st.opened.hiden1=true;S.give('k_hiden1',1);
    st.party=['shiori','milka','honest','rough'];}
  if(k>=4){F('f_c4_debug_key','f_c4_past','f_c4_testgod','f_c4_yakufuda4','f_kaito_named','f_c4_flashback');S.give('k_yakufuda4',1);S.give('m_debug',1);S.give('w_sharpener',1);S.give('k_hiden8',1);
    for(const id of ['yakufuda4','dbg_sharpener','hiden8'])st.opened[id]=true;for(const j of ['gambler','editor'])st.jobs.push(j);st.vars.c4hero=st.vars.c3hero=st.vars.heroName='カイト';}
  if(k>=5){F('f_c4_lisette','f_c4_lizette','f_c4_confession');J('lisette');S.setParty(['shiori','milka','lisette','rough']);
    for(const[c,s,i] of [['shiori','weapon','w_maou_great'],['milka','weapon','w_suminagashi_rod']])eq(c,s,i);S.give('w_requiem_cello',1);S.give('g_usagi',1);
    for(const id of ['go_maou_great','go_sumi_rod','go_cello','go_usagi'])st.opened[id]=true;}
  if(k>=6){F('f_c4_legion','f_c4_whitening');S.give('k_return_seal',1);S.give('g_twice',1);S.give('k_hiden7',1);S.give('seal_final',1);for(const id of ['gc_twice','gc_hiden7','gc_seal'])st.opened[id]=true;}
  for(const id of st.roster)if(st.chars[id].lv<LV-1)S.setLevel(st.chars[id],LV-1);
  for(const c of S.roster())S.healChar(c);
  const POS=[null,['world_other',10,9,'down'],['world_other',18,7,'right'],['botsu_village',21,8,'up'],['world_other',28,20,'up'],['graveyard_core',9,16,'up'],['return_gate',8,8,'up']][k];
  G.field.enter(...POS);
  G.fx.setFade(0);
  return G.ev.run(async()=>{await G.field.runEnterEvents();});
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===4?startC4(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
