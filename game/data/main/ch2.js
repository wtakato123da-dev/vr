/* data/main/ch2.js — 第2章 (chapter-2 builder). Design: design/chapters/ch2.md.
   UI / art commands (c2_goal c2_day c2_memo c2_deduce c2_meter c2_load c2_party c2_spot) live in ch2_art.js.
   Flow: world_main (ferry, C2-01) → ferry_s → road (C2-02) → sewer_1..3 (C2-03) → capital day 1 (C2-04..06)
         → inn → day 2 (C2-07..10, S1 S2 S6 S7, 奈落) → inn → (C2-11) day 3 (C2-13) → theater_stage (C2-14..17)
         → hand-off: var chapter=3, f_c2_done, party shiori/milka/patty (honest left WITH his equipment),
           player warped to castle_b1 (15,4) facing down; then 'ev_c3_start' is called if defined and non-empty.
   Vars: c2_day (1..3), c2_sign (署名 count), c2_meter (B06 観客メーター), c2_loads (B07 LOAD count), c2_lift (奈落),
         c2_pururu (S5 chase step), c2_ice_quest / c2_ice_done (氷屋), c2_prompt (S1 score), c2hero (hero name), c2_ans.
   Flags: f_c2_start f_c2_patty f_c2_patty_joined f_c2_sewer_open f_c2_lever1 f_c2_lever2 f_c2_hidden_shiori f_c2_ratking
          f_c2_script f_c2_capital f_c2_sewer_back f_s4_2 f_c2_bertrand f_s3_2 f_c2_mina_ask f_c2_clueA f_c2_clueB f_c2_clueC
          f_s7_2a f_s7_2 f_s2_2 f_s1_2 f_s1_2_bad f_c2_naraku_ok f_c2_lifts f_c2_yakufuda2 f_c2_deduce f_s6_2 f_c2_gustav
          f_c2_pururu_run f_s5_2 f_c2_festival f_s4_3 f_c2_stage_open f_c2_execution f_c2_betrayal f_c2_kaito f_c2_done
          f_c2_sig_<npc> f_c2_ice_<npc> f_c2_yukime f_c2_x01_take f_x01 f_capital_morning.
   Debug: GAMEDEBUG.startChapter(2[,stage]) — stage: 'start' 'road' 'sewer' 'boss' 'day1' 'day2' 'clues' 'day3' 'play'. */
(()=>{
const G=GAME,D=G.def,U=G.U;
const E=D.events;
/* ---------------------------------------------------------------- speakers */
const sh=(t,f)=>({say:t,who:'@shiori',face:f});
const th=(t)=>({say:t,who:'@shiori',face:'shiori',color:'#c4c8d8'});   // inner voice (grey)
const mi=(t,f)=>({say:t,who:'@milka',face:f});
const ho=(t,f)=>({say:t,who:'@honest',face:f});
const pa=(t,f)=>({say:t,who:'@patty',face:f});
const N=(who,face)=>(t,f)=>({say:t,who,face:f||face});
const OKAME=N('オカメさん','okame'),TEA=N('茶屋のおばあさん','oldwoman'),THUG=N('黒服','hunter'),DAHLIA=N('ダリア','dahlia'),
  PRIEST=N('神官','priest'),THOMAS=N('トマス','thomas'),BERT=N('ベルトラン','bertrand'),ANNE=N('アン','anne'),MINA=N('ミーナ','mina'),
  MANAGER=N('劇場支配人','theater_boss'),POKKO=N('ポッコ','pokko_hat'),DOMI=N('ドミニク','dominic'),GUSTAV=N('グスタフ','gustav'),
  PURURU=N('プルル','pururu'),KING=N('国王','king_red'),HERO=N('{var:c2hero}','kaito_minister'),CROWD=N('群衆','townman'),
  OFFICIAL=N('役人','noble_m'),VAL=N('ヴァレリウス','valerius'),FAKE=N('偽魔王','dominic'),AUD=N('客席','townwoman'),
  RAT=N('ドブネズミ大王','c2_rat_field'),TIMO=N('ティモ','timo'),GORDON=N('ゴードン','gordon'),EDITOR=N('編集長','editor_chief'),
  GRANNY=N('氷屋のおばあさん','ice_granny');
const ch2={var:'chapter',eq:2};
const dayIs=n=>({all:[ch2,{var:'c2_day',eq:n}]});
const dayGte=n=>({all:[ch2,{var:'c2_day',gte:n}]});
/* three-way day switch (day 1 / day 2 / day 3) */
const byDay=(a,b,c)=>({if:{var:'c2_day',gte:3},then:c,else:[{if:{var:'c2_day',gte:2},then:b,else:a}]});
const back={js:G=>G.field.moveEnt('player',{up:'D',down:'U',left:'R',right:'L'}[G.field.pl.dir])};
const rm=(...ids)=>ids.map(id=>({remove:id,persist:false}));
const heroName=()=>{const s=G.state;return s.vars.heroName||(s.chars.leon&&s.chars.leon.name)||(s.chars.kaito&&s.chars.kaito.name)||(D.chars.leon&&D.chars.leon.name)||'レオン';};
const setHero={js:G=>{G.state.vars.c2hero=heroName();}};
/* party members step out of the leader for a cutscene and merge back afterwards */
const OFF=[[-1,0,'up'],[1,0,'up'],[0,1,'up']];
const outParty=(offs=OFF)=>({js:async(G)=>{const p=G.field.pl;const ps=[];const ids=G.state.party.filter(id=>id!=='shiori');
  ids.forEach((id,i)=>{const o=offs[i]||[0,1,'up'];const c=G.state.chars[id];
    G.ev.one({spawn:{id:'c2_p_'+id,sprite:c.sprite,x:p.x,y:p.y,dir:p.dir,solid:false}},{});
    ps.push(G.ev.one({move:'c2_p_'+id,path:[[p.x+o[0],p.y+o[1]]],speed:5,face:o[2]||p.dir},{}));});
  await Promise.all(ps);}});
const backParty={js:async(G)=>{const p=G.field.pl;const ids=G.field.ents.filter(e=>/^c2_p_/.test(e.id)).map(e=>e.id);
  await Promise.all(ids.map(id=>G.ev.one({move:id,path:[[p.x,p.y]],speed:6},{})));for(const id of ids)await G.ev.one({remove:id,persist:false},{});}};
const pid=id=>'c2_p_'+id;
const note=(id,text,done)=>({note:text,id,done:!!done,toast:false});
const has=id=>({item:id});

/* ---------------------------------------------------------------- UI text, save / game over lines (SYSTEMS.md §12) */
D.text.p_saveLines=D.text.p_saveLines||{};D.text.p_gameOverLines=D.text.p_gameOverLines||{};
for(const c of [2,3]){
  Object.defineProperty(D.text.p_saveLines,c,{configurable:true,enumerable:true,get(){const v=G.state&&G.state.vars;
    if(v&&v._c2_inn)return['宿帳に書くのは邪道だけどな'];if(v&&G.state.map==='sewer_2')return['隠し栞、発見'];return['宿帳に書くのは邪道だけどな','隠し栞、発見'];}});
  D.text.p_gameOverLines[c]='……ここで終わりなもんか';
}

/* ---------------------------------------------------------------- data: enemies, groups, items */
D.enemies.c2_guard_a={...D.enemies.e18,name:'王国公報の用心棒',sprite:'e18',drops:[{item:'i_bread',rate:60}],steal:[{item:'m_notebook',rate:50}]};
D.enemies.c2_guard_b={...D.enemies.e12,name:'王国公報の用心棒',sprite:'e12',drops:[{item:'i_ink',rate:40}],
  ai:[{chance:30,use:'c2_shinbun_tataki'},{use:'attack'}]};
D.skills.c2_shinbun_tataki={name:'丸めた公報で殴る',type:'physical',power:130,target:'enemy',fx:'slash'};
D.groups.g_c2_guards={enemies:['c2_guard_a','c2_guard_b','c2_guard_b'],noFlee:true,bg:'field',music:'battle_main'};
// B05: fire burns the newspaper heap (removes 「新聞の山に隠れる」)
// B05 「子分を呼ぶ」: one ドブネズミ兵 at a time, at most three enemies on the field (SYSTEMS.md §16 B05)
D.skills.b_kobun={...D.skills.b_kobun,effect:(u,t,sk,B)=>{if(B.enemies.filter(G.battle.alive).length<3){G.battle.addEnemy('e22',{});}}};
// tuned for the gear reachable before the capital shops (SYSTEMS.md §17.2: B05 10〜12 turns at Lv14〜15)
D.enemies.c2_b05={...D.enemies.b05,sprite:'b05',hp:2400,atk:46,def:24,
  ai:[{if:{turnEvery:4},use:'b_kobun'},{chance:35,use:'b_shinbun'},{chance:30,use:'b_kushami'},{use:'attack'}]};
D.groups.g_c2_b05={...D.groups.gb_b05,enemies:['c2_b05',{id:'e22'}],events:[
  {when:{cond:{js:()=>{const B=G.battle.B;return!!(B&&B._c2burn);}}},once:false,do:[{js:G=>{G.battle.B._c2burn=false;}},{battleMsg:'新聞の山が 燃え上がった！ 大王が 丸見えだ！',time:1.4}]},
  {when:{enemyHpBelow:50,enemy:0},do:[{say:'チュウウ！ 我がコレクションに\n手を出す者は 許さんぞ！',who:'ドブネズミ大王',face:'c2_rat_field',pos:'top'}]},
]};
// B06: 観客メーター (handled in skill wrappers + these events)
D.enemies.b06.drops=[];
D.groups.g_c2_b06={...D.groups.gb_b06,bg:'theater',events:[
  {when:{start:true},do:[{c2_meter:true},{say:'観客メーター：魔王らしく 盛り上げると\n客席が 味方してくれる！\n（高笑い・大見得・闇の幕・会心・号外）',pos:'top'}]},
  {when:{cond:{js:()=>(G.state.vars.c2_meter||0)>=5}},do:[
    {battleMsg:'客席から 花が 投げ込まれた！',time:1.2},
    {js:G=>{const B=G.battle.B;if(!B)return;G.sfx('heal');for(const h of B.heroes)if(G.battle.alive(h))h.hp=Math.min(h.mhp,h.hp+Math.round(h.mhp*.3));
      const e=B.enemies.find(x=>x.id==='b06');if(e){e.status.armorDown={t:Infinity,perm:true};e.st.def=Math.floor(e.st.def/2);}G.state.vars.c2_meter_max=1;}},
    {battleMsg:'味方の HPが 回復！ ニセルカの 防御が 下がった！',time:1.4}]},
  {when:{cond:{js:()=>(G.state.vars.c2_meter||0)<=-5}},do:[
    {battleMsg:'客席の ブーイングに ニセルカが 開き直った！',time:1.2},
    {js:G=>{const B=G.battle.B;const e=B&&B.enemies.find(x=>x.id==='b06');if(e&&G.battle.alive(e)){e.hp=Math.min(e.mhp,e.hp+Math.round(e.mhp*.2));G.sfx('heal');}}},
    {battleMsg:'ニセルカの HPが 回復した！',time:1.2}]},
  {when:{enemyHpBelow:40,enemy:0},do:[{say:'ぐ、ぐははは……！\n台本では ここで 勝つ はず\nなんだが……！',who:'偽魔王',face:'dominic',pos:'top'}]},
]};
// B07: the hero — cannot be beaten; LOAD twice, then 周回の一撃
D.enemies.c2_b07={...D.enemies.b07,name:'勇者',drops:[],steal:[],exp:0,gold:0,jp:0,ap:0,weak:[],
  ai:[{if:{cond:{var:'c2_loads',gte:2}},use:'b_shuukai_ichigeki'},{if:{turnAfter:8},use:'b_shuukai_ichigeki'},{chance:30,use:'b_kouritsu'},{use:'b_sakutto'}]};
const loadEv=(n,lines)=>({when:{enemyHpBelow:60,enemy:0,cond:{var:'c2_loads',eq:n}},do:[
  {c2_load:true},
  {js:G=>{const B=G.battle.B;const e=B&&B.enemies[0];if(e){e.hp=e.mhp;for(const k in e.status)if(!e.status[k].perm)delete e.status[k];}G.state.vars.c2_loads=n+1;}},
  ...lines]});
D.groups.g_c2_b07={enemies:['c2_b07'],boss:true,noFlee:true,bg:'theater',music:'hero_theme',loseOk:true,noRewards:true,events:[
  loadEv(0,[{say:'今のナシで。',who:'{var:c2hero}',face:'kaito_minister_smile',pos:'top'},{say:'はあ!? HPが戻った!?',who:'@shiori',face:'shiori_surprise',pos:'top'}]),
  loadEv(1,[{say:'ごめん、もう一回。\n……ね？ 勝てないんだよ。\n僕には。',who:'{var:c2hero}',face:'kaito_minister_smile',pos:'top'},
    {say:'戦ってる途中で、\nやり直してる……!?',who:'@patty',face:'patty_surprise',pos:'top'}]),
]};
// damage hooks: B07 never drops to 0 (ダメージは「残りHP-1」で止まる), B05 burns, B06 crit → meter
const _pd=D.rules.physDamage,_md=D.rules.magDamage;
const isB07=t=>t&&t.side==='enemy'&&t.id==='c2_b07';
const meterOn=()=>{const B=G.battle.B;return!!(B&&B.enemies.some(e=>e.id==='b06'));};
const meterAdd=(n)=>{const v=G.state.vars;if(v.c2_meter_max&&n<0)return;v.c2_meter=U.clamp((v.c2_meter||0)+n,-5,5);if(v.c2_meter_max)v.c2_meter=5;
  const B=G.battle.B;if(B){const p=n>0?'観客 +'+n:'観客 '+n;B.pops.push({x:256,y:110,txt:p,col:n>0?'#ffe060':'#90a0ff',t:0});}};
D.rules.physDamage=function(a,t,o){let d=_pd.call(this,a,t,o);
  if(o&&o.crit&&a&&a.side==='hero'&&meterOn())meterAdd(1);
  if(isB07(t))d=Math.min(d,Math.max(0,t.hp-1));return d;};
D.rules.magDamage=function(a,t,sk,o){let d=_md.call(this,a,t,sk,o);
  if(t&&(t.id==='b05'||t.id==='c2_b05')&&t.status.guard&&sk&&U.arr(sk.el).includes('fire')){delete t.status.guard;if(G.battle.B)G.battle.B._c2burn=true;}
  if(isB07(t))d=Math.min(d,Math.max(0,t.hp-1));return d;};
// meter skill hooks (once per action)
const wrapFx=(id,fn)=>{const sk=D.skills[id];if(!sk)return;const prev=sk.effect;sk.effect=async(u,t,s,B,res)=>{if(prev)await prev(u,t,s,B,res);
  if(B&&meterOn()){const key=B.actions+':'+id;if(B._c2key!==key){B._c2key=key;fn(u);}}};};
wrapFx('t_takawarai',u=>u.side==='hero'&&meterAdd(2));
wrapFx('t_oomie',u=>u.side==='hero'&&meterAdd(2));
wrapFx('t_yaminomaku',u=>u.side==='hero'&&meterAdd(1));
wrapFx('t_gougai',u=>u.side==='hero'&&meterAdd(1));
wrapFx('b_appeal',u=>u.side==='enemy'&&meterAdd(-2));
// key items / chests
D.items.k_c2_ice={type:'key',name:'氷屋の氷',desc:'溶けかけの 氷の塊。魔王の 冷気で 冷やしながら 運ぶ'};
D.items.k_c2_wanted={type:'key',name:'手配書：ゴールデンカワウソ',desc:'大河の中州に 出没する 金色の大泥棒。賞金5000L'};

/* ================================================================ C2-01 亀の上で */
E.ev_c2_start=[
  {set:'f_c2_start'},setHero,{var:'c2_day',set:0},
  {music:'field_main'},
  OKAME('王都は……にぎやかだよう……\nあたしゃ、うるさいのは\n苦手でねえ……'),
  ho('オカメさんは何歳で\nいらっしゃるので？'),
  OKAME('さあねえ……\n魔王様が赤ん坊の頃に\nおしめを替えたよう……'),
  mi('言うなぁぁ！','mirka_angry'),
  th('（千年以上生きてんのか、\nこの亀……）'),
  {move:'player',path:'D1',speed:2},
  {fade:'out',time:.5},
  {vehicle:'boat',remove:true},
  {js:G=>{G.state.vehicle=null;}},
  {warp:'ferry_s',x:6,y:5,dir:'down',fade:false,enterEvents:false},
  {fade:'in',time:.5},
  OKAME('着いたよう……\n帰りも 乗せてあげるからねえ……\nふあぁ……'),
  mi('ここから南が 王都じゃ。\n勇者の顔を 拝みに\n行ってやろうではないか。','mirka_smug'),
  {c2_goal:'南の 王都グランデリアへ 向かう'},
];
/* 渡し場（南） */
E.ev_c2_ferry_s_okame=[{if:dayGte(3),then:[OKAME('今日は お祭りだろう……？\nあたしゃ 寝てるよう……')],else:[
  OKAME('向こう岸かい……？\nはいはい……乗っとくれ……'),
  {choice:'北岸へ 渡りますか？',options:['渡る','やめる'],cancel:1,then:[[{warp:'ferry_n',x:6,y:4,dir:'up'}],[OKAME('はいはい……\n待ってるよう……')]]}]}];
E.ev_ferry_s_okame=[{if:ch2,then:[{call:'ev_c2_ferry_s_okame'}],else:[OKAME('ふあぁ……\nのんびり 行こうねえ……')]}];
E.ev_ferry_s_ride=[{call:'ev_ferry_s_okame'}];
E.ev_c2_ferry_s_tea=[byDay([TEA('王都へ行くのかい？\n凱旋祭の準備で 大にぎわいさ。\n宿代が 高いのが 玉に瑕だねえ')],
  [TEA('正門で 検問を やってるよ。\n旅の人は 通してもらえないって\n噂だねえ')],[TEA('今日は 凱旋祭だねえ。\nここまで 花火の音が\n聞こえてくるよ')])];
E.ev_ferry_s_teahouse=[{if:ch2,then:[{call:'ev_c2_ferry_s_tea'}],else:[TEA('お茶でも 飲んでおいき')]}];
GAME.patchMap('ferry_s',{variants:{okame:[{if:ch2,talk:'ev_c2_ferry_s_okame'}],teahouse:[{if:ch2,talk:'ev_c2_ferry_s_tea'}]}});

/* ================================================================ C2-02 記者パティ */
E.ev_c2_patty_road=[
  {set:'f_c2_patty'},
  {face:'player',dir:'down'},
  {js:async G=>{const p=G.field.pl;await G.ev.one({spawn:{id:'c2_patty',sprite:'patty',x:p.x,y:p.y+4,dir:'up'}},{});}},
  {say:'ど、どいてどいてー！\n特ダネが逃げますー！',who:'？？？',face:'patty_surprise'},
  {js:async G=>{const p=G.field.pl;await G.field.moveEnt(G.field.ent('c2_patty'),[[p.x,p.y+1]],{speed:7});}},
  {shake:.3,power:4},{sfx:'hit'},
  {npc:'c2_patty',set:{dir:'up'}},
  {emote:'player',icon:'!'},
  {js:async G=>{const p=G.field.pl;for(let i=0;i<3;i++)await G.ev.one({spawn:{id:'c2_thug'+(i+1),sprite:i===2?'soldier':'hunter',x:p.x-1+i,y:p.y+5,dir:'up'}},{});}},
  {js:async G=>{const p=G.field.pl;await Promise.all([[-1,3],[0,3],[1,3]].map(([dx,dy],i)=>G.field.moveEnt(G.field.ent('c2_thug'+(i+1)),[[p.x+dx,p.y+dy]],{speed:5,face:'up'})));}},
  THUG('待て、グランデ日報の小娘！\nその記事は「王国公報」が\n預からせてもらう！'),
  pa('預かるって、\n燃やすつもりでしょう！','patty_angry'),
  outParty([[-1,0,'down'],[1,0,'down']]),
  mi('ふむ。三対一とは\n品がないのう。','mirka_smug'),
  THUG('なんだお前ら……\n邪魔するなら痛い目を\n見るぞ！'),
  backParty,
  {battle:'g_c2_guards',noFlee:true},
  ...rm('c2_thug1','c2_thug2','c2_thug3'),
  outParty([[-1,0,'down'],[1,0,'down']]),
  {npc:'c2_patty',set:{dir:'up'}},
  pa('た、助かりました……！\nグランデ日報のパティです！\n記者です！ 新米です！','patty_smile'),
  pa('あなたたち、旅の……\n……あれ？ その子の帽子、\n角が出てません？'),
  mi('お、おしゃれじゃ。','mirka_pout'),
  {sprite:'patty_memo',who:'c2_patty'},
  pa('……くんくん。\n特ダネの匂いがします。'),
  ho('鋭いお嬢さんだ。','honest_smile'),
  {choice:null,options:['正体を話す','ごまかす'],then:[[
    sh('こっちは魔王で、こっちは\n執事で、俺はセーブポイント。'),
    pa('…………。\nメモメモ……「魔王」……\n「執事」……「セーブ」……'),
    pa('特ダネどころじゃない！\n大特ダネです！\n魔王、捕まってないんですか!?','patty_surprise'),
  ],[
    sh('ただの旅芸人だよ。'),
    {sprite:'mirka_laugh',who:pid('milka')},
    mi('ふははははは！\n余は暗黒魔王なるぞ！','mirka_laugh'),
    {sprite:'mirka',who:pid('milka')},
    pa('……芸、うますぎません？\n本物みたい……って、\nまさか本物!?','patty_surprise'),
    th('（ごまかしの意味がない）'),
  ]]},
  {sprite:'patty',who:'c2_patty'},
  pa('わたし、勇者宰相と王様の\nことを調べてるんです。\n王様、もう三か月も人前に'),
  pa('出てないんですよ！\n勅書だけが、どんどん\n出てくるんです。','patty_serious'),
  pa('正門は検問中です。\n地下水路から入りましょう。\nついてきてください！','patty_smile'),
  {js:async G=>{const p=G.field.pl;await G.field.moveEnt(G.field.ent('c2_patty'),[[p.x,p.y]],{speed:5});}},
  {remove:'c2_patty',persist:false},
  backParty,
  {join:'patty',lv:12},
  {set:['f_c2_patty_joined','f_c2_sewer_open']},
  {give:'k_memo'},
  pa('あ、さっきの黒服に\n原稿を一束取られちゃって。\n地下水路のネズミが……'),
  pa('最近、新聞を盗んでいく\n大きなネズミがいるんです。\nついでに取り返したいです！'),
  pa('取材手帳は 「どうぐ」の\n「だいじなもの」から 見られます。\n手掛かりは ぜんぶ 書いときますね！','patty_smile'),
  {c2_goal:'正門の西、排水口から 地下水路へ'},
];
/* world: capital gate (K tiles) is closed in chapter 2; sewer mouth */
for(const w of D.maps.world_main.warps||[])if(w.to==='capital'){const c={not:ch2};w.if=w.if?{all:[w.if,c]}:c;}
E.ev_c2_world_gate=[
  {if:'!f_c2_patty',then:[{move:'player',path:'to 32,30',speed:5},{call:'ev_c2_patty_road'},{end:true}]},
  {if:'f_c2_sewer_back',then:[
    th('（正門は 検問中だ。\n下町の 抜け道から 入ろう）'),
    {warp:'capital',x:9,y:25,dir:'up'}],
   else:[
    {say:'正門の前には 長い行列が できている。\n衛兵が 旅人を 一人ずつ 調べている……。'},
    pa('検問です。見つかったら\n一発で アウトですよ！\n西の排水口へ 回りましょう！','patty_serious'),
    back]},
];
E.ev_world_sewer_mouth=[{if:'f_c2_sewer_open',then:[],else:[{say:'鉄格子のはまった 大きな排水口だ。\n中から ドブの匂いがする……。'}]}];
GAME.patchMap('world_main',{triggers:[{id:'c2_gate',x:31,y:33,w:2,h:2,on:'step',if:ch2,event:'ev_c2_world_gate'}]});

/* ================================================================ C2-03 王都地下水路 */
// 第1層: water gates. Base: the entrance ford is shallow. Lever 2 drains the west flood, lever 1 the east flood + the north bridge.
D.maps.sewer_1.tileIf=[
  {if:true,rects:[{x:7,y:23,w:2,h:5,ch:'.'}]},
  {if:'!f_c2_lever2',rects:[{x:2,y:14,w:4,h:2,ch:'~'}]},
  {if:'!f_c2_lever1',rects:[{x:10,y:14,w:4,h:2,ch:'~'},{x:6,y:6,w:4,h:1,ch:'~'}]},
];
GAME.patchMap('sewer_1',{
  npcs:[{id:'c2_lever1',sprite:'c2_lever',x:2,y:9,dir:'down',static:true,noTurn:true,talk:'ev_sewer_1_lever1',variants:[{if:'f_c2_lever1',sprite:'c2_lever_down'}]},
        {id:'c2_lever2',sprite:'c2_lever',x:13,y:20,dir:'down',static:true,noTurn:true,talk:'ev_sewer_1_lever2',variants:[{if:'f_c2_lever2',sprite:'c2_lever_down'}]}],
  onEnter:[{event:'ev_c2_sewer_in',once:'f_c2_sewer_in'}],
});
E.ev_c2_sewer_in=[
  pa('ここが 地下水路です！\n王都の下を ぐるっと\n通ってるんですよ。','patty_smile'),
  mi('……くさい。','mirka_pout'),
  ho('水位が 高うございますね。\nどこかに 水門の仕掛けが\nあるはずです。'),
  {c2_goal:'水門レバーで 水位を下げ、奥へ進む'},
];
E.ev_sewer_1_lever1=[
  {if:'f_c2_lever1',then:[{say:'水門レバーは 下がっている。'},{end:true}]},
  {if:'!f_c2_lever2',then:[{say:'錆びた 水門レバーだ。\n……向こう側の 水門が 閉じていて、\n今は 動かしても 意味がなさそうだ。'},{end:true}]},
  {say:'錆びた 水門レバーがある。'},
  {choice:'レバーを 引きますか？',options:['引く','やめる'],cancel:1,then:[[
    {sfx:'door'},{shake:.6,power:5},{set:'f_c2_lever1'},{remap:true},{js:G=>G.field.refresh()},{sfx:'water'},
    {say:'ゴゴゴゴ……！\n東側の水が 引いていき、\n北の橋が 姿を現した！'},
    pa('やった！ これで 奥へ\n行けますね！','patty_smile'),
  ],[]]},
];
E.ev_sewer_1_lever2=[
  {if:'f_c2_lever2',then:[{say:'水門レバーは 下がっている。'},{end:true}]},
  {say:'錆びた 水門レバーがある。'},
  {choice:'レバーを 引きますか？',options:['引く','やめる'],cancel:1,then:[[
    {sfx:'door'},{shake:.5,power:4},{set:'f_c2_lever2'},{remap:true},{js:G=>G.field.refresh()},{sfx:'water'},
    {say:'ザザーッ……！\n西側の水路の 水位が 下がった！'},
    ho('西の奥にも もう一つ\nレバーが ございましたね。'),
  ],[]]},
];
// 第2層: hidden bookmark (save point in the pipe shadow)
E.ev_sewer_2_hidden_shiori=[
  {emote:'player',icon:'!'},
  sh('……なんか、呼ばれてる。\nこっちだ。'),
  outParty([[-1,0,'right'],[0,1,'up'],[1,0,'left']]),
  pa('え？ うわ、栞！\nこんなところに！','patty_surprise'),
  sh('栞狩りから隠れてたのかもな。\n……よく頑張ったな、お前。'),
  {sprite:'patty_memo',who:pid('patty')},
  pa('栞に話しかけてる……\nメモメモ。'),
  {sprite:'patty',who:pid('patty')},
  mi('ふふ。そなたの仲間じゃからな。','mirka_smile'),
  backParty,
  {say:'隠し栞を 見つけた！\n（栞の上で セーブできる）'},
];
// 第3層: ドブネズミ大王
GAME.patchMap('sewer_3',{npc:{ratking:{sprite:'c2_rat_field',scale:.6}}});
E.ev_sewer_3_ratking=[{call:'ev_c2_ratking'}];
E.ev_c2_ratking=[
  {if:'f_c2_ratking',then:[{end:true}]},
  {face:'player',dir:'up'},{emote:'ratking',icon:'!'},
  RAT('チュウ！ ここは我が王国！\n地上の新聞は全て\n我がコレクションである！'),
  outParty([[-1,0,'up'],[1,0,'up'],[0,1,'up']]),
  pa('コレクションって、\n寝床にしてるだけでしょ！','patty_angry'),
  RAT('寝心地が良いのだ！\nチュウウウ！'),
  mi('ネズミの分際で 王を名乗るか。\n魔王の前で 良い度胸じゃ！','mirka_smug'),
  backParty,
  {battle:'g_c2_b05',boss:true,noFlee:true,music:'boss_main',bg:'dungeon'},
  {set:'f_c2_ratking'},
  {remove:'ratking',persist:false},
  outParty([[-1,0,'up'],[1,0,'up'],[0,1,'up']]),
  {if:has('k_dominik_script'),then:[
    pa('戦いの 最中に 盗み返しちゃいました！\n……記者の 嗜みです！','patty_smile'),
    sh('記者って そういう 職業だっけ？'),
  ],else:[
    {say:'新聞の山の中から、\n紙の束が 出てきた。'},{give:'k_dominik_script',silent:true},
  ]},
  pa('あった！ わたしの原稿！\n『宿帳税の黒幕は誰か』！','patty_smile'),
  ho('宿帳税……でございますか？'),
  pa('上に出たら 説明します！\nこの上が 下町の マンホールです！'),
  backParty,
  {set:'f_c2_script'},
  {c2_goal:'マンホールから 王都の下町へ'},
];

/* ================================================================ C2-04 王都に入る（1日目） */
E.ev_c2_capital_in=[
  {set:['f_c2_capital','f_c2_sewer_back']},{var:'c2_day',set:1},setHero,
  {music:'capital'},
  {say:'マンホールの ふたを 押し上げると――\n街じゅうに 旗と花が 揺れていた。'},
  outParty([[-1,0,'up'],[1,0,'up'],[0,1,'up']]),
  mi('……人間の都は、\n相変わらずうるさいのう。','mirka_pout'),
  pa('凱旋祭まであと三日です。\nまずは拠点を……','patty_smile'),
  pa('下町の「ねむり亭」っていう\n宿が 新しく できたんです。\nすぐ そこですよ！'),
  sh('ねむり亭……？\nどこかで 聞いたな。'),
  backParty,
  {c2_day:1,sub:'王都グランデリア　凱旋祭まで あと三日'},
  {c2_goal:'下町の 宿屋「ねむり亭」へ'},
];
GAME.patchMap('capital',{onEnter:[{event:'ev_c2_capital_in',if:{all:[ch2,'f_c2_ratking','!f_c2_capital']}}]});
E.ev_capital_manhole=[{say:'マンホールの ふただ。\n下水路に つながっている。'}];
/* ねむり亭王都店（ダリア / 宿 / 日の進行） */
E.ev_c2_dahlia_intro=[
  DAHLIA('毎度！ ミトラ村の兵隊を\n追い払ってくれた皆さんだね！\n王都店、開店したよ！','dahlia_smile'),
  DAHLIA('……ただね、宿代が高くなって\nごめんよ。「宿帳税」って\n税金ができちまってさ。'),
  pa('元老ヴァレリウス卿の\n発案です。栞が折られたら、\n記録を残せるのは宿だけ。','patty_serious'),
  pa('そこに税金をかけて、\n大儲けしてるんですよ！','patty_angry'),
  DAHLIA('署名を集めて元老会に\n突き出してやるつもりさ。\n手伝っておくれよ！'),
  {give:'k_tax_list'},
  {set:'f_s4_2'},{var:'c2_sign',set:0},
  DAHLIA('王都の みんなに 頼んでおくれ。\n十人 集まったら、\nあたしが 突き出してやるよ！'),
  {note:'宿帳税の署名を 王都の住人10人から集める（ダリア）',id:'c2_s4',toast:true},
  {c2_goal:'王都を 見て回る（宿に泊まると 2日目）'},
];
E.ev_c2_inn=[
  {if:'!f_s4_2',then:[{call:'ev_c2_dahlia_intro'}]},
  {if:{all:['f_s4_2',{var:'c2_sign',gte:10},'!f_c2_sign_full']},then:[{set:'f_c2_sign_full'},
    DAHLIA('署名、十人分 集まったのかい！\nあんたたち 最高だよ！\n凱旋祭の日に 突きつけてやるさ！','dahlia_smile'),
    {note:'宿帳税の署名：10人集まった（凱旋祭の日に ダリアが提出する）',id:'c2_s4',toast:true}]},
  {if:{all:[dayIs(2),'!f_c2_deduce']},then:[
    DAHLIA('おや、もう休むのかい？'),
    pa('ま、まだです！\n調査を終えるまで、\n寝てられません！','patty_angry'),
    {say:'（取材手帳の 手掛かりを\n三つ そろえよう）'},{end:true}]},
  {if:dayGte(3),then:[DAHLIA('今日は 凱旋祭だよ！\n休むなら 安くは ならないけど、\n泊まっていくかい？')],
   else:[DAHLIA('一泊 50L。それに 宿帳税が\n50L で、しめて 100L だよ。\n……ほんと、ごめんよ。')]},
  {choice:'泊まりますか？（100L）',options:['泊まる','やめる'],cancel:1,then:[[
    {if:{not:{gold:100}},then:[DAHLIA('お金が 足りないみたいだね……\nツケは きかないんだよ、\nごめんよ。'),{end:true}]},
    {if:dayIs(2),then:[
      {choice:'明日は 凱旋祭。祭りが始まると\n章の終わりまで 王都から 出られません。\n泊まりますか？',options:['泊まる','まだ準備する'],cancel:1,then:[[],[DAHLIA('いつでも おいで！'),{end:true}]]}]},
    {gold:-100,silent:true},{var:'c2_inn_nights',add:1},
    {fade:'out',time:.6},{stopMusic:true},{sfx:'inn'},{heal:'all',sfx:false},{wait:1.4},
    {if:dayIs(1),then:[{var:'c2_day',set:2},{set:'f_capital_morning'}],
     else:[{if:dayIs(2),then:[
       {if:{all:['f_s5_1','!f_s5_2']},then:[{call:'ev_c2_pururu_night'}]},
       {var:'c2_day',set:3},{set:'f_capital_morning'}]}]},
    {restoreMusic:true},{fade:'in',time:.6},
    {if:'f_c2_morning_done2',else:[{if:dayIs(2),then:[{set:'f_c2_morning_done2'},{call:'ev_c2_day2_morning'}]}]},
    {if:'f_c2_morning_done3',else:[{if:dayIs(3),then:[{set:'f_c2_morning_done3'},{call:'ev_c2_day3_morning'}]}]},
    {choice:'冒険を 記録しますか？',options:['はい','いいえ'],cancel:1,then:[[{js:G=>{G.state.vars._c2_inn=1;}},{saveMenu:true},{js:G=>{G.state.vars._c2_inn=0;}}],[]]},
  ],[DAHLIA('いつでも おいで！\nねむり亭は 年中無休さ！')]]},
];
GAME.patchMap('cap_inn',{variants:{dahlia:[{if:ch2,talk:'ev_c2_inn'}]}});

/* ---------------------------------------------------------------- signatures (S4) */
const SIGN_NPC=['laundry','master','fruit','fish','loupe','priest','noble_lady','senator','ice_granny','sailor'];
const signable=id=>({all:[ch2,'f_s4_2',{var:'c2_day',gte:2},'!f_c2_festival','!f_c2_sig_'+id]});
const sign=(id,lines)=>({if:signable(id),then:[
  ...lines,
  {sfx:'p_type'in D.sfx?'p_type':'ok'},{set:'f_c2_sig_'+id},{var:'c2_sign',add:1},
  {js:G=>{const n=G.state.vars.c2_sign;G.ui.toast(`署名簿に 名前を書いてもらった！（${Math.min(10,n)}/10）`,2);
    const nt=G.state.notes.find(x=>x.id==='c2_s4');if(nt)nt.text=`宿帳税の署名を 王都の住人10人から集める（${Math.min(10,n)}/10）`;}},
  {if:{var:'c2_sign',gte:10},then:[pa('十人 集まりました！\nダリアさんに 知らせましょう！','patty_smile')]},
  {end:true}]});

/* ================================================================ C2-05 大栞堂広場 / C2-06 正門 */
E.ev_c2_priest=[
  sign('priest',[PRIEST('宿帳税の 署名……？\n栞を 奪われた上に、\n宿まで 取り上げる気か。'),PRIEST('喜んで 書こう。\n栞神様も お許しくださる。')]),
  byDay([PRIEST('栞神様の大栞が……\n板で覆われてしまった。\n祈ることもできない。'),pa('大栞堂の 座り込み、\nもう 一か月 続いてるんです。','patty_serious')],
    [PRIEST('祈ることも できぬ。\nせめて 座って 抗議を\n続けるのみだ。')],[PRIEST('祭りなど……。\n大栞が 泣いておられる。')])];
E.ev_capital_priest=[{call:'ev_c2_priest'}];
E.ev_c2_notice=[
  {say:'【勅令】\n栞を見つけた者は 王国へ届け出よ\n報奨金 100L　　――国王の名において'},
  th('（俺の首、100Lかよ）'),
  {if:'f_c2_notice',else:[{set:'f_c2_notice'},pa('署名が 赤いインクなんです。\n王様の 勅書って、昔は\n黒インクだったのに。','patty_serious')]},
];
E.ev_capital_great_bookmark=[{if:ch2,then:[{call:'ev_c2_notice'}],else:[{say:'大栞堂広場の 掲示板だ。'}]}];
E.ev_c2_thomas=[byDay(
  [THOMAS('おお……ここの大栞は、\n立派じゃったのう……'),THOMAS('……わし、何しに来たんじゃったか。'),th('（ヤラレ村や ミトラ村にも いた\n爺さんだ……）')],
  [THOMAS('おぬし、誰じゃったか……\nいや、知っとる。\n知っとるぞ。'),THOMAS('……顔は 思い出せんが、\nなんだか 懐かしい 匂いがする。')],
  [THOMAS('百一回目の祭りじゃのう。'),sh('百一回目？ 凱旋祭って、\nそんなに 毎年 やってるのか？'),THOMAS('はて……\nわし、何か 言ったかの？')])];
E.ev_capital_thomas=[{call:'ev_c2_thomas'}];
E.ev_c2_church_priest_in=[byDay([N('大栞堂の神官','priest')('ここは 王都最大の栞……\nだったのだ。今は 板の下で\n眠っておられる。')],
  [N('大栞堂の神官','priest')('栞狩りが 始まってから、\n町の人は 宿帳に 記録を\n残すしか なくなった。')],
  [N('大栞堂の神官','priest')('凱旋祭……\n勇者様は 本当に 魔王を\n討ったのだろうか。')])];
E.ev_cap_church_priest_in=[{if:ch2,then:[{call:'ev_c2_church_priest_in'}],else:[{say:'……',who:'神官'}]}];
E.ev_cap_church_boarded=[{say:'大栞が 板で 打ち付けられている。\n板の すき間から、かすかに\n光が 漏れている……。'},
  {if:ch2,then:[th('（……苦しそうだ。\n栞の 気持ちが 分かる気がする）')]}];
/* 正門（ベルトラン） */
E.ev_c2_bertrand_first=[
  {set:['f_c2_bertrand','f_s3_2']},
  BERT('規則第二条！ 門番は\n門を守る！\n……左遷されたのである。'),
  BERT('む！ 貴様らは！\nミトラ村の……！'),
  sh('やべ。'),
  BERT('……今は勤務中ではない。\n休憩時間である。\n規則第五条、休憩は大事だ。'),
  BERT('規則第……規則第……\n……なあ、栞を折るのは\n本当に正しいことなのか。'),
  BERT('……今のは独り言だ。\n聞かなかったことにしろ。'),
];
E.ev_c2_bertrand=[
  {if:'!f_c2_bertrand',then:[{call:'ev_c2_bertrand_first'},{end:true}]},
  {if:{all:['f_c2_mina_ask','!f_s2_2',{noItem:'k_jean_letter'}]},then:[
    BERT('む。パン屋の娘が ジャンを\n探している？ ……ジャンは\n私の 元部下だ。'),
    BERT('ミトラ村で これを 落としていった。\n規則第九条、落とし物は\n持ち主の 関係者に 届けよ。'),
    {give:'k_jean_letter'},
    BERT('……私は 門を 離れられん。\n頼んだぞ。'),{end:true}]},
  byDay([BERT('規則第五条。\n休憩は 大事だ。\n……まだ 休憩中である。')],
    [{if:{all:['f_s5_1','!f_s5_2']},then:[BERT('プルル？ 知らん！\nスライムの 知り合いなど\nおらん！')],
      else:[BERT('規則第二条。門番は 門を守る。\n……守るべきものが 門だけ\nとは、限らんがな。')]}],
    [{if:'f_s5_2',then:[BERT('祭りの 警備中である。\n……こら、プルル。\n頭に 乗るな。'),PURURU('ししょー！\nお祭り、見えないよー！','pururu_smile')],
      else:[BERT('祭りの 警備中である。\n規則第一条……\n何だったかな。')]}])];
E.ev_capital_bertrand=[{call:'ev_c2_bertrand'}];
E.ev_c2_main_gate=[
  {if:dayGte(3),then:[{say:'凱旋祭の間、正門は 閉ざされている。'},pa('処刑劇が 終わるまで、\n外には 出られません！','patty_serious'),back,{end:true}]},
  {if:'!f_c2_bertrand',then:[{call:'ev_c2_bertrand_first'}]},
  {say:'正門は 検問中だ。\n内側からも 自由には 出られない。'},
  {choice:'下町の 抜け道から 外へ出ますか？',options:['外へ出る','やめる'],cancel:1,then:[[{warp:'world_main',x:30,y:35,dir:'down'}],[back]]},
];
E.ev_capital_main_gate=[{call:'ev_c2_main_gate'}];
// gate rows: the trigger in the map covers x16..19 only; block the whole southern square in chapter 2
GAME.patchMap('capital',{triggers:[{id:'c2_gate2',x:12,y:28,w:12,on:'step',if:{all:[ch2,'!f_c2_gate_ok']},event:'ev_c2_main_gate'},
  {id:'c2_manhole3',x:8,y:24,on:'step',if:{all:[dayGte(3),'f_c2_sewer_back']},event:'ev_c2_manhole3'}]});
for(const w of D.maps.capital.warps||[])if(w.to==='sewer_3'){const c={not:dayGte(3)};w.if=w.if?{all:[w.if,c]}:c;}
E.ev_c2_manhole3=[pa('今日は 凱旋祭です！\n地下に 戻ってる場合じゃ\nありませんよ！'),back];

/* ================================================================ 住人の会話 §7 */
// map fix: the 洗濯屋のおかみ slot (5,23) stood on the only tile leading to the ねむり亭 door — move her one tile east
GAME.patchMap('capital',{npc:{laundry:{x:6,y:23},mina_front:{x:5,y:19}}});   // (ミーナの朝の試食 also stood in the bakery doorway)
// map fix: the 服飾店 door (4,10) sat on a strip cut off by the canal — add a plank bridge at row 11
D.maps.capital.tileIf=(D.maps.capital.tileIf||[]).concat([{if:true,rects:[{x:6,y:11,w:4,h:1,ch:'='}]}]);
const npcTalk=(map,npc,id,script)=>{E[id]=script;GAME.patchMap(map,{variants:{[npc]:[{if:ch2,talk:id}]}});};
npcTalk('capital','laundry','ev_c2_laundry',[sign('laundry',[N('洗濯屋のおかみ','laundry_woman')('署名かい？ 書く書く！\n宿代が倍じゃ、旅の人が\nかわいそうだよ！')]),
  byDay([N('洗濯屋のおかみ','laundry_woman')('宿代が倍だよ、\n旅の人はかわいそうに。')],[N('洗濯屋のおかみ','laundry_woman')('今日も 洗濯日和だねえ。\n祭りの 晴れ着が たまって\n大忙しさ！')],
    [N('洗濯屋のおかみ','laundry_woman')('勇者様、素敵ねえ。\nあの方の マントも 一度\n洗ってみたいわ！')])]);
npcTalk('capital','fruit','ev_c2_fruit',[sign('fruit',[N('果物屋','fruit_seller')('署名？ いいとも！\nリンゴ一個 おまけしてやる\nくらいの 気持ちで 書くさ！')]),
  byDay([N('果物屋','fruit_seller')('凱旋祭でリンゴが売れるぞ！\n今のうちに 仕入れとかなきゃ！')],[N('果物屋','fruit_seller')('リンゴあめの 試作中さ。\n……ちょっと 焦げたな。')],
    [N('果物屋','fruit_seller')('リンゴあめ、どうだい！\n祭り価格で 一割引きだよ！')])]);
npcTalk('capital','fish','ev_c2_fish',[sign('fish',[N('魚屋','fish_seller')('宿帳税なんて、\n魚が腐るより たちが悪い！\nほらよ、名前 書いたぜ。')]),
  byDay([N('魚屋','fish_seller')('最近、王様が魚を\n食べなくなったって。\n城の 料理番が 嘆いてたよ。')],[N('魚屋','fish_seller')('今朝は いい アジが\n入ったんだ。……城には\n売れないけどな。')],
    [N('魚屋','fish_seller')('……王様、痩せたなあ。\nバルコニーで 見たかい？')])]);
npcTalk('capital','noble_lady','ev_c2_noble_lady',[sign('noble_lady',[N('貴族の老婦人','noble_lady')('孫が旅に出られないと泣くの……\n署名しましょう。'),N('貴族の老婦人','noble_lady')('宿に 泊まれないと、\n冒険の 記録も 残せない\nのですってね。')]),
  byDay([N('貴族の老婦人','noble_lady')('宿帳税？\n下々の話は分かりませんわ。')],[N('貴族の老婦人','noble_lady')('孫が 旅に 出たいと\n言うのだけれど……。')],
    [N('貴族の老婦人','noble_lady')('まあ、にぎやかなこと。\nわたくし、人混みは\n苦手ですの。')])]);
npcTalk('capital','senator','ev_c2_senator',[sign('senator',[N('元老会の若い議員','senator')('……こっそり署名しよう。\nヴァレリウス卿には\n内緒だぞ。')]),
  byDay([N('元老会の若い議員','senator')('ヴァレリウス卿には逆らえない。\n元老会は あの方の\n言いなりさ。')],[N('元老会の若い議員','senator')('……君たち、署名を\n集めているんだって？')],
    [N('元老会の若い議員','senator')('祭りの日に 騒ぎを起こせば、\n元老会も 無視は できない\nはずだ……。')])]);
npcTalk('capital','sailor','ev_c2_sailor',[sign('sailor',[N('船乗り','sailor')('宿帳税ぃ？ 港の宿も\n倍になって 迷惑してんだ。\n書いてやるよ！')]),
  byDay([N('船乗り','sailor')('海の向こうに、白い塔が\n見えたって噂が あるんだ。\n……霧の 見間違いかね。')],[N('船乗り','sailor')('また 白い塔の 話を\n聞いたよ。何なんだろうな。')],
    [N('船乗り','sailor')('祭りの日は 船も 休みさ。\n一杯 やるかね！')])]);
npcTalk('capital','gordon','ev_c2_gordon',[byDay([GORDON('グランデ日報？\n弱小紙が。'),pa('むっ……！ 王国公報の\nゴードン！ 政府の 御用新聞！','patty_angry')],
  [GORDON('パティ、深入りするなよ。\nこれは忠告だ。'),pa('……忠告、ですか？','patty_serious')],[{say:'…………。',who:'ゴードン',face:'gordon'},{say:'（ゴードンは パティを見て\n目をそらした）'}])]);
npcTalk('capital','valerius','ev_c2_valerius',[byDay([VAL('諸君！ 宿帳税は 国防のための\n尊い税でしてな、ほっほっ。'),VAL('栞が 折られた今、\n記録とは 宿に 泊まれる\n者の 特権なのです！'),pa('（ぐぬぬ……！）','patty_angry')],
  [VAL('処刑劇には 私財を\n投じましたぞ。ほっほっ。'),VAL('悪が 滅びる 物語は、\n民の 心を 安らかに\nするのでしてな。'),mi('……悪が 滅びる 物語、\nじゃと？','mirka_angry')],
  [VAL('ほっほっ。良い 祭りでしてな。')])]);
npcTalk('capital','gate_guard','ev_c2_gate_guard',[byDay([N('正門の衛兵','soldier')('門は 検問中だ。\n通行証の ない者は 通さん！')],[N('正門の衛兵','soldier')('ベルトラン隊長……\nいや、門番殿は 規則に\nうるさくてな。')],
  [N('正門の衛兵','soldier')('祭りの 間は 誰も\n出さんし 入れん！')])]);
npcTalk('capital','patrol','ev_c2_patrol',[byDay([N('巡回の兵士','soldier')('栞を 見かけたら 届け出よ！\n報奨金 100Lだ！')],[N('巡回の兵士','soldier')('ん？ その帽子……\nまあいい。祭りの 準備で\n忙しいんだ。')],
  [N('巡回の兵士','soldier')('処刑劇の 警備に 回されたよ。\n勇者様も ご観覧だそうだ。')])]);
npcTalk('capital','kid','ev_c2_kid',[byDay([N('王都の子供','kid_girl')('凱旋祭、楽しみ！\n勇者様に 会えるかな！')],[N('王都の子供','kid_girl')('ねえねえ、魔王って\nほんとに いたの？')],
  [{if:{all:['f_s5_1','!f_s5_2']},then:[N('王都の子供','kid_girl')('スライムだー！\nさっき 市場に スライムが\nいたんだよ！')],else:[N('王都の子供','kid_girl')('花火 きれい！\n勇者様ばんざーい！')]}])]);
npcTalk('capital','citizen1','ev_c2_citizen1',[byDay([N('王都の男','townman')('凱旋祭まで あと三日。\n町じゅう 旗だらけだ。')],[N('王都の男','townman')('王様、三か月も\n顔を 見せてないんだよな。\n明日は 出てくるらしいが。')],
  [N('王都の男','townman')('勇者様ばんざい！\n……で、いいんだよな？')])]);
npcTalk('capital','citizen2','ev_c2_citizen2',[byDay([N('王都の女','townwoman')('王立大劇場で 処刑劇を\nやるんですって。\nちょっと 悪趣味よね。')],[N('王都の女','townwoman')('グランデ日報？ 小さい\n新聞社だけど、記事は\n面白いのよ。')],
  [N('王都の女','townwoman')('処刑劇、チケット\n売り切れなんですって！')])]);
E.ev_c2_mina_front=[
  MINA('おはようございます！\n焼きたての 試食ですよ、\nおひとつ どうぞ！','mina_smile'),
  {give:'i_bread'},
  MINA('お店は 市場区です。\nよかったら 寄ってくださいね！'),
  {unset:'f_capital_morning'},
];
npcTalk('capital','mina_front','ev_c2_mina_front',E.ev_c2_mina_front);
/* interiors */
npcTalk('cap_nippo','editor','ev_c2_editor',[byDay([EDITOR('パティ！ 締め切りは！'),pa('ひゃっ！ い、今 書いてます！\n特ダネ 拾ってきました！','patty_surprise'),EDITOR('……そっちの 連中は 何だ。\n取材先か？ まあいい、\n茶でも 飲んでいけ。')],
  [EDITOR('赤筆？ 書けるのか、\nそんな記事。'),pa('書きます！\n真実は、足で 書くんです！','patty_angry'),EDITOR('……ふん。誰に 似たんだか。')],
  [EDITOR('無茶するなよ、パティ。'),pa('……はい、編集長。','patty_smile')])]);
npcTalk('cap_nippo_2f','printer','ev_c2_printer',[byDay([N('印刷工','townman')('輪転機の 調子が 悪くてな。\n号外を 刷る時は 言ってくれ。')],[N('印刷工','townman')('王国公報の 連中、うちの\n紙の 仕入れ先まで\n押さえやがった。')],
  [N('印刷工','townman')('いつでも 号外を 刷れるよう、\nインクは 満タンにしてある！')])]);
E.ev_c2_nippo_books=[{say:'『グランデ日報 縮刷版』\n「ミトラ村のカボチャ、今年も豊作」\n「王立大劇場、改修工事へ」……'},{say:'……三か月前から、王様の 記事が\n一つも ない。'}];
GAME.patchMap('cap_nippo',{signs:[{x:1,y:1,event:'ev_c2_nippo_books',draw:false},{x:2,y:1,event:'ev_c2_nippo_books',draw:false}]});
npcTalk('cap_lodging','landlady','ev_c2_landlady',[byDay([N('下宿のおばさん','oldwoman')('絵描きの坊やが ミトラ村から\n来るって 手紙が あってね。\n部屋を 空けといたのさ。')],
  [N('下宿のおばさん','oldwoman')('絵描きの坊や、着いたよ。\n朝から ずっと 描いてるのさ。')],[N('下宿のおばさん','oldwoman')('坊やは 祭りの 絵を\n描くんだって 張り切ってるよ。')])]);
E.ev_c2_timo=[
  {if:'f_s6_2',then:[TIMO('『ゆうしゃ？のぼうけん』、\nまだまだ 続くよ！\n次の ページも 楽しみにしててね！','timo_smile'),{end:true}]},
  TIMO('あっ、兵隊の お兄ちゃん！\n魔王の お姉ちゃんも！\n見て見て、絵本 描いたんだ！','timo_smile'),
  {say:'『ゆうしゃ？のぼうけん』\n――かぶとの 兵隊さんと、\nつのの 女の子と、ほねの 執事さん。'},
  {say:'「やられ役の 村から、\nたびに でました」\n「ガマの 親分を やっつけました」'},
  {say:'「ミトラ村で、\n栞を 守りました」'},
  {if:'f_c2_ratking',then:[{say:'最後の ページには、\n大きな ネズミと 赤い髪の\n女の子が 描きかけだ。'}]},
  pa('わ、わたしも いる！\n……ちょっと 鼻が 大きくない？','patty_surprise'),
  mi('ふむ。余の 角の 描き方が\nなかなか 分かっておる。','mirka_smug'),
  sh('（なんで ここまで 知ってるんだ……？）'),
  TIMO('えへへ。お兄ちゃんたちの\nこと 描いてると、手が\n勝手に 動くんだ！'),
  {set:'f_s6_2'},
];
npcTalk('cap_lodging','timo_c','ev_c2_timo',E.ev_c2_timo);
GAME.patchMap('cap_lodging',{variants:{timo_c:[{if:{all:[ch2,{var:'c2_day',lt:2}]},hidden:true}]}});
npcTalk('cap_tailor','tailor','ev_c2_tailor',[byDay([N('服飾店の店主','noble_f')('凱旋祭の 晴れ着の 注文で\n手が 回りませんの。')],[N('服飾店の店主','noble_f')('処刑劇の 魔王の 衣装？\nうちでは ございませんわ。\n安物ですもの、あれ。'),mi('……安物。','mirka_pout')],
  [N('服飾店の店主','noble_f')('祭りの 日は 店じまい。\n劇場へ 行かなくちゃ！')])]);
npcTalk('cap_senate','senator_a','ev_c2_senator_a',[byDay([N('議員','noble_m')('元老会は 本日 休会。\nヴァレリウス卿の 演説会だ。')],[N('議員','noble_m')('宿帳税の 収入は、\n半分が 「国防費」に……\nいや、何でもない。')],
  [N('議員','noble_m')('祭りの 日は 議会も 休みだ。')])]);
npcTalk('cap_senate','senator_b','ev_c2_senator_b',[N('議員','noble_m')('勅書の 赤い インク……\n最近の 法律は みんな\nあれで 書かれている。')]);
E.ev_cap_senate_records=[{say:'『元老会 議事録』\n「宿帳税 可決。賛成多数」\n「反対：一名（若手）」'},{say:'「処刑劇の 開催費用：\nヴァレリウス卿 私財より」'}];
npcTalk('valerius_manor','maid','ev_c2_maid',[byDay([N('ヴァレリウス家の侍女','townwoman')('旦那様は 演説に お出かけです。\nご用件は わたくしが。')],[N('ヴァレリウス家の侍女','townwoman')('旦那様、最近 金の 片眼鏡を\nもう一つ 買われまして……\n執事の方と 被るのが 嫌だとか。'),ho('……おや。','honest_smile')],
  [N('ヴァレリウス家の侍女','townwoman')('旦那様は お城の バルコニーです。')])]);
npcTalk('cap_anchor','master','ev_c2_master',[
  sign('master',[N('錨亭のマスター','barkeep')('署名か。……ダリアの 頼みなら\n断れねえな。'),N('錨亭のマスター','barkeep')('宿帳税で 泣いてる 船乗りは\n山ほど いる。書いとくぜ。')]),
  {if:{all:['f_x01','!f_c2_x01_paid']},then:[{set:'f_c2_x01_paid'},N('錨亭のマスター','barkeep')('ゴールデンカワウソを\nやっつけたって!? 本当かよ！\nほらよ、賞金だ！'),{gold:5000},{take:'k_c2_wanted'},{end:true}]},
  byDay([N('錨亭のマスター','barkeep')('手配書？ 掲示板を見な。')],[N('錨亭のマスター','barkeep')('いらっしゃい。\nミルクで いいか？\n……そっちの 骨の 旦那は 茶か。')],
    [N('錨亭のマスター','barkeep')('祭りの日は稼ぎ時だ。\n手が 足りねえ！')])]);
E.ev_cap_anchor_wanted=[
  {say:'【手配書】ゴールデンカワウソ\n大河の中州に 出没。\n旅人の 荷物を かっぱらう 金色の 大泥棒。'},
  {say:'賞金 5000L\n（退治したら 錨亭まで）'},
  {if:{any:['f_c2_x01_take',{not:ch2}]},then:[],else:[{choice:'手配書を もらっていきますか？',options:['もらう','やめる'],cancel:1,then:[[
    {set:'f_c2_x01_take'},{give:'k_c2_wanted'},
    pa('中州って、大河の 真ん中ですよね。\n……船が ないと 行けないかも。','patty_serious'),
    {note:'手配書：大河の中州のゴールデンカワウソを退治する（錨亭）',id:'c2_x01',toast:true}],[]]}]},
];
E.ev_capital_wanted_board=[{say:'港区の 掲示板だ。\n「手配書あり　詳しくは 錨亭まで」'}];
// 中州 (X01)
E.ev_sandbar_wanted=[
  {if:{any:['f_x01','!f_c2_x01_take']},then:[{end:true}]},
  {say:'砂の上に 金色の 足跡が 続いている……！'},
  {battle:'gb_x01',boss:true,noFlee:true},
  {if:{battle:'win'},then:[{set:'f_x01'},pa('やりました！ 錨亭で\n賞金を もらいましょう！','patty_smile'),{note:'手配書：ゴールデンカワウソを退治した（錨亭で賞金）',id:'c2_x01',toast:false}],
   else:[{say:'ゴールデンカワウソは 逃げてしまった……。\nまた 足跡を 探そう。'}]},
];
/* 綴石屋ルーペ（署名＋店） */
GAME.patchMap('cap_loupe',{variants:{loupe:[{if:ch2,talk:'ev_c2_loupe'}]}});
E.ev_c2_loupe=[
  {if:signable('loupe'),then:[N('石屋ルーペの店主','stone_seller')('署名？ ……綴石は 言葉の 結晶さ。\n名前も 言葉の 一つだ。\n喜んで 書くよ。'),
    {sfx:'ok'},{set:'f_c2_sig_loupe'},{var:'c2_sign',add:1},
    {js:G=>{const n=G.state.vars.c2_sign;G.ui.toast(`署名簿に 名前を書いてもらった！（${Math.min(10,n)}/10）`,2);const nt=G.state.notes.find(x=>x.id==='c2_s4');if(nt)nt.text=`宿帳税の署名を 王都の住人10人から集める（${Math.min(10,n)}/10）`;}},
    {if:{var:'c2_sign',gte:10},then:[pa('十人 集まりました！\nダリアさんに 知らせましょう！','patty_smile')]}],
   else:[byDay([N('石屋ルーペの店主','stone_seller')('綴石は言葉の結晶さ。')],[N('石屋ルーペの店主','stone_seller')('いい 石が 入ってるよ。')],[N('石屋ルーペの店主','stone_seller')('祭りで綴石が売れないんだよ。\n今日は 一割引きだ！')])]},
  {shop:'shop_cap_loupe'},
];
/* 氷屋（ユキメの客演石） */
const ICE_TO=[['fish','魚屋'],['master','錨亭のマスター'],['fruit','果物屋']];
E.ev_c2_ice_granny=[
  sign('ice_granny',[GRANNY('署名かい……？\nいいよ、書くとも。\n宿代が 高いと 客も 来ないしねえ。')]),
  {if:'f_c2_yukime',then:[GRANNY('おかげで 商売 繁盛さ。\nまた 寄っておくれ。'),{end:true}]},
  {if:{var:'c2_ice_done',gte:3},then:[
    GRANNY('ぜんぶ 届けてくれたのかい！\nしかも 溶けてない！\nあんたたち、何者だい？'),
    mi('ふふん。余の 冷気は\n千年ものじゃ。','mirka_smug'),
    GRANNY('お礼に これを あげよう。\nうちに 昔から 伝わる\n雪の 女の子の 石さ。'),
    {give:'g_yukime'},{set:'f_c2_yukime'},{take:'k_c2_ice'},
    {note:'氷の配達：3か所に届けた（ユキメの客演石）',id:'c2_ice',done:true,toast:false},{end:true}]},
  {if:{var:'c2_ice_quest'},then:[GRANNY('氷は まだ 届いてないかい？\n魚屋、錨亭、果物屋だよ。\n急いでおくれ……溶けちまう！'),{end:true}]},
  GRANNY('氷が溶けちまう、誰か……\n凱旋祭で 注文が 多くてねえ。\n配達が 間に合わないんだよ。'),
  GRANNY('魚屋、錨亭、果物屋に\n氷を 届けてくれないかい？\n……この 暑さじゃ すぐ 溶けちまうけど。'),
  mi('ふむ。冷やしながら 運べば\nよいのじゃな？ 余に\n任せるがよい。','mirka_smug'),
  {give:'k_c2_ice'},{var:'c2_ice_quest',set:1},{var:'c2_ice_done',set:0},
  {note:'氷の配達：魚屋・錨亭・果物屋に届ける（0/3）',id:'c2_ice',toast:true},
];
npcTalk('cap_ice','ice_granny','ev_c2_ice_granny',E.ev_c2_ice_granny);
const iceDeliver=(id,name)=>({if:{all:[{var:'c2_ice_quest'},has('k_c2_ice'),'!f_c2_ice_'+id]},then:[
  {say:'氷を 渡そうとすると……\n角が とろりと 溶けかけている！'},
  mi('任せよ。……凍てつけ！','mirka_smug'),{sfx:'ice'},{flash:'#c0f0ff',time:.3},
  {say:'ミルカの 冷気で、\n氷は かちかちに 固まった！'},
  N(name,null)('おお、氷屋の 氷か！\nしかも こんなに 冷えてる！\nありがとよ！'),
  {set:'f_c2_ice_'+id},{var:'c2_ice_done',add:1},
  {js:G=>{const n=G.state.vars.c2_ice_done;const nt=G.state.notes.find(x=>x.id==='c2_ice');if(nt)nt.text=`氷の配達：魚屋・錨亭・果物屋に届ける（${n}/3）`;G.ui.toast(`氷を 届けた！（${n}/3）`,1.8);}},
  {if:{var:'c2_ice_done',gte:3},then:[pa('三か所 ぜんぶ 届きました！\n氷屋さんに 報告しましょう！','patty_smile')]},
  {end:true}]});
for(const[id]of ICE_TO){const ev=id==='master'?'ev_c2_master':'ev_c2_'+id;E[ev].unshift(iceDeliver(id,ICE_TO.find(x=>x[0]===id)[1]));}
// fix the speaker face of the delivery thank-you lines
for(const[id,name]of ICE_TO){const ev=id==='master'?'ev_c2_master':'ev_c2_'+id;const c=E[ev][0];const face={fish:'fish_seller',master:'barkeep',fruit:'fruit_seller'}[id];c.then.forEach(x=>{if(x&&x.who===name)x.face=face;});}

/* ================================================================ C2-07 2日目：調査 */
E.ev_c2_day2_morning=[
  {c2_day:2,sub:'調査の日　凱旋祭まで あと二日'},
  pa('今日は調査です！\n王様がおかしくなった\n理由を探りましょう！','patty_smile'),
  pa('手掛かりは取材手帳に\nまとめていきますね。'),
  pa('お城に 出入りしてる 職人区の\nアンさん、市場区の パン屋さん、\nそれに 王立大劇場……'),
  ho('では、足で 稼ぐと\nいたしましょう。'),
  {c2_goal:'手掛かりを 三つ集める（取材手帳を 確認）'},
  {note:'手掛かり：職人区のアン工房／市場区のパン屋／王立大劇場',id:'c2_clues',toast:true},
];
const clueDone=[{if:{all:['f_c2_clueA','f_c2_clueB','f_c2_clueC','!f_c2_deduce']},then:[{call:'ev_c2_deduce'}]}];
const clueNote=t=>({js:G=>{const n=['f_c2_clueA','f_c2_clueB','f_c2_clueC'].filter(f=>G.state.flags[f]).length;G.ui.toast(t+`（手掛かり ${n}/3）`,2.2);
  const nt=G.state.notes.find(x=>x.id==='c2_clues');if(nt)nt.text=`手掛かりを集める（${n}/3）：取材手帳を確認`;}});
/* 手掛かりA：アン工房 */
E.ev_c2_anne=[
  {if:{all:[dayGte(2),'!f_c2_clueA']},then:[
    ANNE('いらっしゃい！ アン工房へ\nようこそ！ 推敲なら\nなんでも――','anne_smile'),
    {sfx:'fire'},{shake:.4,power:6},{flash:'#ffb060',time:.25},{sfx:'p_break'in D.sfx?'p_break':'hit'},
    ANNE('――やっちゃいました！','anne_surprise'),
    ANNE('あ、大丈夫です。\nたまにやっちゃうだけです。'),
    sh('（たまに……？）'),
    pa('アンさん、お城に納品に\n行ってましたよね？\n何か変わったことは？'),
    ANNE('うーん……宝物庫の\n「王家の赤筆」が、勇者様に\n下賜されたって聞きました。'),
    ANNE('赤筆って、王様が法律を\n書くための筆ですよね。\n人にあげていいのかなあ。'),
    {set:'f_c2_clueA'},{sfx:'p_type'in D.sfx?'p_type':'ok'},clueNote('手掛かりA「赤筆は勇者に渡った」'),
    mi('親方の 噂は 聞いておるぞ。\nヤラレ村の カナヅチが、\nカンナの里の 親方の話をな。'),
    ANNE('親方？ カンナのグスタフ親方は……\nあたしの師匠です。\n黙って出てきちゃって。','anne_surprise'),
    {set:'f_s7_2a'},
    ANNE('……あ、推敲も やってますよ！\n三稿までなら おまかせです！','anne_smile'),
    ...clueDone,
    {forge:'forge_anne'},{end:true}]},
  byDay([ANNE('いらっしゃい！ アン工房へ\nようこそ！ ……やっちゃいました！','anne_surprise'),ANNE('あ、大丈夫です。\n推敲は ちゃんと できますから！')],
    [ANNE('赤筆の 話？ あたしも\nそれ以上は 知らないんです。')],[ANNE('親方、来てくれないかなあ。\n……なんて ね！','anne_smile')]),
  {forge:'forge_anne'},
];
npcTalk('cap_anne','anne','ev_c2_anne',E.ev_c2_anne);
E.ev_cap_anne_diary=[{say:'アンの 日記だ。\n「〇月〇日　炉が 爆発。三回目」\n「〇月×日　親方の 夢を見た」'},{if:ch2,then:[th('（……三回目って）')]}];
/* 手掛かりB：ミーナのパン屋（S2） */
E.ev_c2_mina=[
  {if:{all:[dayGte(2),'!f_c2_clueB',has('k_jean_letter')]},then:[
    MINA('いらっしゃい！ 焼きたて\nですよ！ ……あら、\nその手紙。','mina'),
    sh('ミトラ村で 拾ったんだ。\nジャンって 兵士の……'),
    {take:'k_jean_letter'},
    MINA('ジャンの字……！\n「王様の目が赤かった。\n笑い方が、王様じゃない」','mina_sad'),
    MINA('「ぼくは何を守ってるのか\n分からない」……\nジャン……','mina_sad'),
    pa('王様の目が……赤い。\nメモします。','patty_serious'),
    {set:['f_c2_clueB','f_s2_2']},{sfx:'p_type'in D.sfx?'p_type':'ok'},clueNote('手掛かりB「王の目が赤い」'),
    MINA('届けてくれて、ありがとう。\nこれ、お礼です。\nうちの 自慢の パンです！','mina_smile'),
    {give:'i_bread2',n:5},{c2_goal:'手掛かりを 三つ集める（取材手帳を 確認）',silent:true},
    MINA('これからは ずっと\n割引しますね！\nまた 来てください！'),
    ...clueDone,{end:true}]},
  {if:{all:[dayGte(2),'!f_c2_clueB']},then:[
    MINA('いらっしゃい！ 焼きたて\nですよ！ ……あら、\nその兵隊さんの服。','mina'),
    MINA('ジャンって兵士を\n知りませんか？\n栞狩り隊にいるんです。'),
    sh('ジャン……ミトラ村の\n栞狩り隊に いたような。'),
    pa('栞狩り隊なら、正門の\nベルトランさんの 元部下かも\nしれません！'),
    {set:'f_c2_mina_ask'},
    {c2_goal:'正門のベルトランに ジャンのことを聞く',silent:true},{end:true}]},
  {if:{all:['f_s2_2',dayGte(3)]},then:[MINA('ジャン、どこにいるの……','mina_sad')]},
  {if:{not:dayGte(2)},then:[MINA('いらっしゃい！ 焼きたて\nですよ！','mina_smile'),MINA('……あら、その兵隊さんの服。\nジャンと 同じ……\nいえ、何でもないです。','mina_sad')]},
  {shop:'shop_cap_bakery'},
];
npcTalk('cap_bakery','mina','ev_c2_mina',E.ev_c2_mina);
/* 手掛かりC：王立大劇場 */
E.ev_c2_manager=[
  {if:{all:[dayGte(3),'f_c2_festival']},then:[MANAGER('いよいよ 開演だ！\n満員御礼だよ！\n舞台の 正面から どうぞ！'),{end:true}]},
  {if:dayGte(3),then:[MANAGER('開演は 凱旋式の 後だよ！')]},
  {if:{all:[dayGte(2),'!f_c2_clueC']},then:[
    MANAGER('凱旋祭の目玉、\n『魔王処刑劇』の稽古中だよ。\n出資は元老ヴァレリウス卿。'),
    pa('ヴァレリウス卿が……！','patty_surprise'),
    MANAGER('魔王役の役者？ 雇われの\nドミニクって男さ。\nギャラは破格だね。'),
    {set:'f_c2_clueC'},{sfx:'p_type'in D.sfx?'p_type':'ok'},clueNote('手掛かりC「処刑劇の出資者はヴァレリウス」'),
    MANAGER('さあさあ、手下役の\nオーディションも あるんだ。\n用が ないなら 出てっとくれ！'),
    ...clueDone,{end:true}]},
  {if:{all:['f_s1_2','!f_c2_naraku_ok']},then:[
    MANAGER('ポッコの 知り合いかい？\nあの子の 紹介なら 仕方ない。\nこれを 持っていきな。'),
    {give:'k_theater_pass'},{set:'f_c2_naraku_ok'},
    MANAGER('舞台の下の 奈落に 入れる\n通行証さ。古い 大道具が\n眠ってる。散らかすなよ！'),
    mi('奈落……。\n懐かしいのう。','mirka_smile'),
    {c2_goal:'劇場の 奈落を 調べる',silent:true},{end:true}]},
  byDay([MANAGER('処刑劇の稽古中だよ。\n関係者以外は 立入禁止！\n……見学なら 客席で 静かにね。')],
    [MANAGER('オーディションは 手下役だけだ。\n魔王役は もう 決まってる。')],[MANAGER('開演は 凱旋式の 後だ！')]),
];
npcTalk('theater_hall','manager','ev_c2_manager',E.ev_c2_manager);
npcTalk('theater_hall','dominic','ev_c2_dominic',[byDay([DOMI('ぐはは……違うな。\nぐははは！……違う。'),mi('…………。','mirka_pout')],
  [DOMI('魔王って、どういう気持ち\nなんだろうな。'),DOMI('悪いことして、笑って、\n最後は 勇者に 倒される。\n……割に 合わねえよな。'),mi('……ふん。','mirka_serious')],[DOMI('……出番前だ。話しかけるな。')])]);
GAME.patchMap('theater_hall',{variants:{
  dominic:[{if:dayGte(3),hidden:true}],
  pokko_audition:[{if:{var:'c2_day',lt:2},hidden:true},{if:dayGte(3),hidden:true},{if:'f_s1_2',x:4,y:6,dir:'down'}]}});
/* C2-08 S1 ポッコのオーディション */
E.ev_c2_pokko=[
  {if:'f_s1_2',then:[{if:'f_s1_2_bad',then:[POKKO('台詞は 「ぐわー」……\nいつもと 同じだけど、\n舞台に 立てるんだ！','pokko_smile')],else:[POKKO('台詞……台詞だ……！\n「ここは通さねえ！」\nへへっ、練習しなきゃ！','pokko_smile')]},{end:true}]},
  POKKO('あ、{name:shiori}さん！\nへへっ、来ちゃいました！\nオーディションです！','pokko_smile'),
  mi('ポッコ！ そなた、どうやって\n関所を……','mirka_surprise'),
  POKKO('やられ役は、\n隠れるのは得意なんで！'),
  MANAGER('次！ 「処刑劇」の\n魔王の手下役！\n台詞は一つだ！'),
  POKKO('は、はいっ！','pokko_surprise'),
  th('（ポッコ、ガチガチだ……。\n舞台袖から 台詞を 教えてやろう）'),
  {var:'c2_prompt',set:0},
  MANAGER('手下の登場！\n最初の一言は？'),
  {choice:'（ポッコに 教える台詞）',options:['「ここは通さねえ！」','「おなかすいた」','「ぐわー」'],var:'c2_q',then:[[{var:'c2_prompt',add:1},POKKO('こ、ここは通さねえ！','pokko_smile')],[POKKO('……おなかすいた。','pokko_sad'),MANAGER('素直か！')],[POKKO('ぐわー！','pokko_sad'),MANAGER('まだ 倒れるな！')]]},
  MANAGER('勇者に剣を向けられた！'),
  {choice:'（ポッコに 教える台詞）',options:['「ひいっ！」','「まだまだぁ！」','「ぐわー」'],var:'c2_q',then:[[POKKO('ひいっ！','pokko_surprise'),MANAGER('……逃げ腰だねえ。')],[{var:'c2_prompt',add:1},POKKO('ま、まだまだぁ！','pokko_smile')],[POKKO('ぐわー！','pokko_sad'),MANAGER('まだ だって！')]]},
  MANAGER('倒れる時の台詞は？'),
  {choice:'（ポッコに 教える台詞）',options:['「魔王様、ばんざい……！」','「ぐわー」','「おつかれっしたー」'],var:'c2_q',then:[[{var:'c2_prompt',add:1},POKKO('魔王様、ばんざい……！','pokko_smile'),mi('……ポッコ。','mirka_teary')],[POKKO('ぐわー！','pokko_sad'),MANAGER('……いつものやつだね。')],[POKKO('おつかれっしたー！','pokko_smile'),MANAGER('帰るな！')]]},
  {if:{var:'c2_prompt',gte:2},then:[
    MANAGER('……いいじゃないか！\n採用！ 手下その三！'),
    POKKO('やったあああ！\n台詞……台詞だ……！','pokko_smile'),
    {set:'f_s1_2'},
  ],else:[
    MANAGER('うーん、でも人手が\n足りないから採用！\n台詞は『ぐわー』で！'),
    POKKO('……いつもと同じだ。','pokko_sad'),
    {set:['f_s1_2','f_s1_2_bad']},
  ]},
  POKKO('{name:shiori}さん、ありがとう\nございました！ 本番、\n見に来てくださいね！'),
  MANAGER('で、あんたたち ポッコの\n知り合いかい？ 支配人室まで\n顔を 出しな。'),
];
npcTalk('theater_hall','pokko_audition','ev_c2_pokko',E.ev_c2_pokko);
E.ev_theater_naraku_locked=[{if:ch2,then:[{say:'「奈落・関係者以外 立入禁止」\n……通行証が 必要らしい。'},back],else:[{say:'立入禁止だ。'},back]}];
E.ev_theater_to_stage=[{if:'f_c2_stage_open',then:[],else:[{if:ch2,then:[{say:'舞台の 奥は 稽古場だ。\n「関係者以外 立入禁止」'}],else:[{say:'舞台の 奥には 入れない。'}]},back]}];
/* C2-09 第二幕の役札（奈落） */
D.maps.theater_naraku.tileIf=[{if:'!f_c2_lifts',tiles:[[8,6,'#'],[9,6,'#'],[10,6,'#'],[8,7,'#'],[10,7,'#'],[8,8,'#'],[9,8,'#'],[10,8,'#']]}];
const LIFTS=[['c2_lift_r',3,11,'上手'],['c2_lift_l',14,11,'下手'],['c2_lift_c',9,11,'中央']];   // correct order: 下手 → 上手 → 中央
GAME.patchMap('theater_naraku',{
  npcs:[...LIFTS.map(([id,x,y,name],i)=>({id,sprite:'c2_lift',x,y,dir:'down',static:true,noTurn:true,talk:'ev_c2_lift_'+i,variants:[{if:'f_c2_lifts',sprite:'c2_lift_on'}]})),
    {id:'c2_backdrop',sprite:'c2_backdrop',x:9,y:5,dir:'down',static:true,noTurn:true,talk:[{say:'古い 書き割りだ。\n森の絵が 描かれている。\n……ずいぶん 年季が 入っている。'}]}],
  chests:[{id:'c2_naraku_lute',x:2,y:12,item:'w_lute'}],
  signs:[{x:4,y:1,event:'ev_c2_cuesheet'}],
  onEnter:[{event:'ev_c2_naraku_in',once:'f_c2_naraku_in'}],
});
E.ev_c2_naraku_in=[
  mi('この劇場、昔は余の一座も\n使っておったのじゃ。\n役札を置いていったままでな。','mirka_smile'),
  sh('役札！？ ここに？'),
  mi('うむ。奥の 迫り……舞台の\n床ごと 上下する 仕掛けの\n下に しまったはずじゃ。'),
  ho('迫りの 操作盤が 三つ\nございますね。順番が\nあるのでしょう。'),
  {c2_goal:'奈落の 迫りを 正しい順に 上げる'},
];
E.ev_c2_cuesheet=[{say:'壁に 古い きっかけ表が 貼ってある。\n「第二幕 迫り上げの 順――\n下手、上手、そして 中央」'},
  {if:'f_c2_cue_hint',else:[{set:'f_c2_cue_hint'},pa('上手と 下手って、どっちが\nどっちでしたっけ……？','patty_stutter'),
    mi('客席から 見て 右が 上手、\n左が 下手じゃ。舞台の\n基本じゃぞ。','mirka_smug')]}];
LIFTS.forEach(([id,x,y,name],i)=>{
  const ORDER=[1,0,2];const step=ORDER.indexOf(i);
  E['ev_c2_lift_'+i]=[
    {if:'f_c2_lifts',then:[{say:`${name}の迫りの 操作盤だ。\n迫りは 上がっている。`},{end:true}]},
    {say:`${name}の 迫りの 操作盤だ。`},
    {choice:'ハンドルを 回しますか？',options:['回す','やめる'],cancel:1,then:[[
      {sfx:'door'},{shake:.3,power:3},
      {if:{var:'c2_lift',eq:step},then:[
        {var:'c2_lift',add:1},
        {if:{var:'c2_lift',gte:3},then:[
          {sfx:'p_lift'in D.sfx?'p_lift':'quake'},{shake:1,power:5},{set:'f_c2_lifts'},{remap:true},{js:G=>G.field.refresh()},
          {say:'ゴゴゴゴ……！\n中央の 迫りが せり上がってきた！'},
          mi('それじゃ！ あの 書き割りの\n裏じゃ！','mirka_smile')],
         else:[{say:'ガコン……！\nどこかの 迫りが 動いた 手ごたえがある。'}]}],
       else:[{var:'c2_lift',set:0},{say:'ガコン……プシュー。\n迫りが 元の 位置に\n戻ってしまった……。'}]},
    ],[]]},
  ];
});
E.ev_theater_naraku_yakufuda=[
  {if:'f_c2_yakufuda2',then:[{say:'役札が 置かれていた 台座だ。'},{end:true}]},
  {say:'古い 書き割りの 裏に、\n色あせた 札の束が\n大切に しまわれていた。'},
  mi('……あった。余の 一座の\n第二幕じゃ。','mirka_smile'),
  {sfx:'levelup'},{flash:'#fff0c0',time:.4},
  {give:'k_yakufuda2'},{set:'f_c2_yakufuda2'},
  {unlockJob:['monk','hunter','bard','alchemist'],silent:true},
  {say:'ロール「拳法家」「狩人」「楽士」「調合師」が\n演じられるようになった！'},
  ho('懐かしゅうございますね。\n楽士の 役は、昔 わたくしも\n演じましたよ。','honest_smile'),
  {remove:'yakufuda2',persist:true},
];

/* ================================================================ C2-10 推理 */
E.ev_c2_deduce=[
  pa('手掛かりが そろいました！\n……整理してみましょう。','patty_serious'),
  {c2_deduce:true},
  {if:{var:'c2_ans',eq:1},then:[
    pa('赤筆は、法を世界に書く筆。\n人の「銘」にだって、\n書けるはず……！','patty_serious'),
    ho('大道具の魔像、ガマ親分の\n背の赤い字……\n同じインクでございますね。'),
    sh('勇者が赤筆で、王様の中身を\n書き換えたんだ。','shiori_serious'),
    mi('……許さん。\n人の銘に落書きなど、\n物語への冒涜じゃ。','mirka_angry'),
    {set:'f_c2_deduce'},
    pa('明日の凱旋祭、王様が\nバルコニーに出ます。\n近くで確かめましょう！'),
    {note:'推理：王様は 赤筆で 書き換えられている',id:'c2_clues',done:true,toast:false},
    {c2_goal:'ねむり亭に泊まり、凱旋祭に備える'},
  ],else:[
    pa('うーん……でも、赤筆と赤い目と\n赤いインク……繋がりそうなん\nですけどね。','patty_stutter'),
    {call:'ev_c2_deduce'},
  ]},
];

/* ================================================================ C2-11 S5 プルル密航 */
E.ev_c2_pururu_night=[
  {fade:'in',time:.4},{tint:'#10183080'},
  {say:'……夜。\n荷物袋が もぞもぞと 動いている。'},
  {emote:'player',icon:'?'},
  PURURU('ぷはっ！\n……えへへ。来ちゃった！','pururu_smile'),
  mi('プルル！？ そなた、\nずっと袋の中におったのか！','mirka_surprise'),
  PURURU('勇者の都、見たかったんだ！'),
  sh('スラ子さんに 怒られるぞ……。'),
  PURURU('へーきへーき！\nおやすみー！'),
  {tint:null},{fade:'out',time:.4},
  {set:'f_c2_pururu_run'},{var:'c2_pururu',set:0},
];
E.ev_c2_day3_morning=[
  {c2_day:3,sub:'凱旋祭　当日'},
  {if:'f_c2_pururu_run',then:[
    {say:'……朝。荷物袋が 空っぽだ。'},
    pa('プ、プルルちゃんが いません！\n外から「スライムだー！」って\n声が……！','patty_surprise'),
    mi('あやつ……！\n市場の 方じゃな！','mirka_angry'),
    {c2_goal:'市場で 逃げ回る プルルを 捕まえる'},
  ],else:[
    pa('いよいよ凱旋祭です！\n大栞堂広場で、王様が\nバルコニーに 出ます！','patty_smile'),
    {c2_goal:'大栞堂広場の 凱旋式へ'},
  ]},
];
const PSPOT=[[7,13,'down'],[23,25,'left'],[35,24,'up']];
GAME.patchMap('capital',{npcs:[{id:'c2_pururu',sprite:'pururu',x:PSPOT[0][0],y:PSPOT[0][1],dir:'down',talk:'ev_c2_pururu_catch',move:'turn',
  if:{all:[ch2,'f_c2_pururu_run','!f_s5_2']},variants:PSPOT.map(([x,y,dir],i)=>({if:{var:'c2_pururu',eq:i},x,y,dir}))}]});
E.ev_c2_pururu_catch=[
  {switch:'c2_pururu',cases:{
    0:[PURURU('あっ、見つかった！\nこっちだよー！','pururu_smile'),{sfx:'p_pon'in D.sfx?'p_pon':'ok'},{move:'self',path:'R3',speed:7},{var:'c2_pururu',set:1},
       {remove:'c2_pururu',persist:false},{js:G=>G.field.refresh()},pa('大通りの 方へ 跳ねて\nいきました！','patty_surprise')],
    1:[PURURU('ぷるぷる〜！\nつかまらないよー！','pururu_smile'),{move:'self',path:'U2',speed:7},{var:'c2_pururu',set:2},
       {remove:'c2_pururu',persist:false},{js:G=>G.field.refresh()},mi('港区じゃ！ 追え！','mirka_angry')],
  },default:[
    PURURU('わわっ、行き止まり！','pururu_sad'),
    {spawn:{id:'c2_bert',sprite:'bertrand',x:35,y:27,dir:'up'}},
    {move:'c2_bert',path:'to 34,25',speed:4,face:'up'},
    BERT('規則第……スライムの\n迷子の規則は……ない。\n……私が預かろう。'),
    PURURU('おじさん、強そう！\n弟子にして！','pururu_smile'),
    BERT('き、規則にない！'),
    mi('ふふ。似合いの 二人じゃ。','mirka_smile'),
    BERT('……祭りが 終わるまでだ。\n規則第五条。迷子は\n保護する。……今 作った。'),
    {remove:'c2_bert',persist:false},{remove:'c2_pururu',persist:false},
    {set:'f_s5_2'},{unset:'f_c2_pururu_run'},
    pa('一件落着ですね！\nさあ、大栞堂広場へ！','patty_smile'),
    {c2_goal:'大栞堂広場の 凱旋式へ'},
  ]},
];

/* ================================================================ C2-12 カンナの里（任意） */
E.ev_c2_gustav=[
  {if:'!f_c2_gustav',then:[
    {set:'f_c2_gustav'},
    GUSTAV('なんだべ。推敲か？\n……モブ兵士の剣？\nなんでこんな安物を後生大事に。'),
    sh('売れないんだよ、それ。'),
    GUSTAV('……ほう。売れねえ剣か。\n面白え。いつか、\nちゃんと打ち直してやるべ。'),
    GUSTAV('ところで、王都でおさげの\n小娘を見なかったか。\nうちの馬鹿弟子だべ。'),
    {choice:null,options:[{text:'見た（アンの工房のことを話す）',if:'f_s7_2a'},'知らない'],then:[[
      sh('職人区で 工房を やってたよ。\nアンって 子だろ？\n……たまに 爆発してた。'),
      GUSTAV('……王都で独立だと？\nふん。勝手にしろ。'),
      {say:'（グスタフは なんだか\n嬉しそうだ）'},
      {set:'f_s7_2'}],
     [GUSTAV('そうか。……まあ、どこかで\n炉を 爆発させてるべ。')]]},
    GUSTAV('推敲なら 全部 引き受けるべ。\n強化、綴穴、銘入れ、\n秘伝の 改稿もな。'),
  ],else:[{if:{all:['f_s7_2a','!f_s7_2']},then:[
    GUSTAV('……おさげの 小娘、\n見なかったか？'),
    {choice:null,options:['見た（アンの工房のことを話す）','知らない'],then:[[GUSTAV('……王都で独立だと？\nふん。勝手にしろ。'),{say:'（グスタフは なんだか\n嬉しそうだ）'},{set:'f_s7_2'}],[GUSTAV('そうか。')]]}],
   else:[GUSTAV('いい武具ってのは、\n何回も書き直された\n武具だべ。')]}]},
  {forge:'forge_gustav'},
];
npcTalk('kanna_workshop','gustav','ev_c2_gustav',E.ev_c2_gustav);
npcTalk('kanna','dwarf1','ev_c2_dwarf1',[N('ドワーフ職人','dwarf_a')('ここは 推敲師の里 カンナだべ。\n親方の 工房は 北の\nいちばん 大きい 建物だ。')]);
npcTalk('kanna','dwarf2','ev_c2_dwarf2',[N('ドワーフ職人','dwarf_b')('東の インク鉱山は\n魔物が 出るべ。\n地下三階は 崩れて 通れねえ。')]);
npcTalk('kanna','dwarf3','ev_c2_dwarf3',[N('ドワーフの子','dwarf_a')('アン姉ちゃん、元気かなあ。\n王都に 行っちゃったんだ。')]);
npcTalk('kanna_house','dwarf_wife','ev_c2_dwarf_wife',[N('ドワーフのおかみさん','townwoman')('親方ったら、弟子が\n出てってから 毎晩 炉の前で\nため息ばっかりさ。')]);
E.ev_kanna_book_suikou=[{say:'『推敲の心得』\n「直せない武具はない。\n直す気のない職人がいるだけだ」'}];
E.ev_ink_mine_b2_blocked=[{say:'坑道が 崩れていて、\nこれ以上 先へは 進めない。'},back];

/* ================================================================ C2-13 凱旋祭 */
GAME.patchMap('capital',{triggers:[{id:'c2_festival',x:10,y:11,w:20,h:5,on:'step',
  if:{all:[dayGte(3),'!f_c2_festival','!f_c2_pururu_run']},event:'ev_c2_festival'}]});
E.ev_c2_festival=[
  {set:'f_c2_festival'},setHero,
  {music:'triumph_march'},
  {c2_party:true},{sfx:'p_pon'in D.sfx?'p_pon':'ok'},
  {say:'ドーン！ パパーン！\n花火が 上がり、紙吹雪が 舞う。\n凱旋祭の 始まりだ！'},
  {move:'player',path:'to 19,7',speed:3,face:'up'},
  {spawn:{id:'c2_crowd1',sprite:'townman',x:16,y:6,dir:'up'}},{spawn:{id:'c2_crowd2',sprite:'townwoman',x:18,y:6,dir:'up'}},
  {spawn:{id:'c2_crowd3',sprite:'kid_boy',x:21,y:6,dir:'up'}},{spawn:{id:'c2_crowd4',sprite:'oldman',x:23,y:6,dir:'up'}},
  {spawn:{id:'c2_crowd5',sprite:'townwoman',x:15,y:7,dir:'up'}},{spawn:{id:'c2_crowd6',sprite:'townman',x:24,y:7,dir:'up'}},
  {spawn:{id:'c2_king',sprite:'king_red',x:19,y:2,dir:'down'}},{spawn:{id:'c2_hero',sprite:'kaito_minister',x:21,y:2,dir:'down'}},
  {spawn:{id:'c2_val',sprite:'valerius',x:17,y:3,dir:'down'}},
  outParty([[-1,0,'up'],[1,0,'up'],[0,1,'up']]),
  {camera:[19,3],time:1},
  CROWD('勇者様ー！\n王様ー！'),
  KING('……民よ……\n……魔王は……\n討たれた……'),
  KING('……我に……従え……\n勇者を……讃えよ……'),
  {say:'（パティが 小声で ささやく）'},
  pa('目、赤いです……\n台詞も棒読み……！','patty_serious'),
  mi('……銘が、上から\n塗りつぶされておる。','mirka_angry'),
  HERO('みんな、ありがとう！\n今日の最後は、\n大劇場で「処刑劇」！','kaito_minister_smile'),
  CROWD('勇者様ー！\n勇者様ばんざーい！'),
  {emote:'c2_val',icon:'♪'},
  {face:'c2_hero',dir:'player'},{wait:.6},
  {emote:'player',icon:'…'},
  th('（今……こっちを 見た？）'),
  {face:'c2_hero',dir:'down'},
  {camera:'player',time:.6},
  {if:{var:'c2_sign',gte:10},then:[
    {spawn:{id:'c2_dahlia',sprite:'dahlia',x:12,y:7,dir:'right'}},{spawn:{id:'c2_official',sprite:'noble_m',x:16,y:4,dir:'down'}},
    {move:'c2_dahlia',path:'to 16,5',speed:4,face:'up'},
    DAHLIA('王都の皆の署名だよ！\n宿帳税なんて、\nやめておくれ！','dahlia_smile'),
    OFFICIAL('う……祭りの日に騒ぎは\nまずい……検討する！'),
    CROWD('そうだそうだー！\n宿代を 下げろー！'),
    {emote:'c2_val',icon:'💢'},
    {take:'k_tax_list'},{set:'f_s4_3'},
    {note:'宿帳税の署名：元老会に提出した',id:'c2_s4',done:true,toast:false},
    pa('やりましたね、ダリアさん！','patty_smile'),
    ...rm('c2_dahlia','c2_official'),
  ]},
  {fade:'out',time:.5},
  ...rm('c2_crowd1','c2_crowd2','c2_crowd3','c2_crowd4','c2_crowd5','c2_crowd6','c2_king','c2_hero','c2_val'),
  {c2_party:false},
  ...rm(pid('milka'),pid('patty'),pid('honest')),
  {set:'f_c2_stage_open'},
  {fade:'in',time:.5},
  pa('処刑劇……行きましょう。\n王立大劇場は 北東です！','patty_serious'),
  mi('……魔王の 処刑劇、のう。\nどれほどの 芝居か、\n見てやろうではないか。','mirka_serious'),
  {c2_goal:'王立大劇場の 処刑劇へ'},
];

/* ================================================================ C2-14 処刑劇 / C2-15 / C2-16 / C2-17 */
GAME.patchMap('theater_stage',{onEnter:[{event:'ev_c2_execution_play',if:{all:[ch2,'f_c2_festival','!f_c2_execution']}}]});
const AUD_SPOTS=[[3,9,'townman'],[5,9,'townwoman'],[7,9,'kid_boy'],[16,9,'oldman'],[18,9,'townwoman'],[20,9,'townman'],[3,11,'townwoman'],[6,11,'noble_m'],[15,11,'townman'],[17,11,'kid_girl'],[19,11,'oldwoman']];
E.ev_c2_execution_play=[
  {set:'f_c2_execution'},setHero,
  {music:'ominous'},
  ...AUD_SPOTS.map(([x,y,s],i)=>({spawn:{id:'c2_aud'+i,sprite:s,x,y,dir:'up',solid:false}})),
  {place:true,x:11,y:10,dir:'up'},
  {spawn:{id:pid('milka'),sprite:'mirka',x:12,y:10,dir:'up',solid:false}},
  {spawn:{id:pid('patty'),sprite:'patty',x:10,y:10,dir:'up',solid:false}},
  {spawn:{id:pid('honest'),sprite:'honest',x:13,y:10,dir:'up',solid:false}},
  {spawn:{id:'c2_fake',sprite:'dominic',x:11,y:4,dir:'down'}},
  {if:'f_s1_2',then:[{spawn:{id:'c2_pokko',sprite:'pokko_guard',x:14,y:5,dir:'left'}}]},
  {say:'満員の 客席。\nゆっくりと 幕が 上がる――'},
  {sfx:'p_curtain'in D.sfx?'p_curtain':'door'},
  {music:'slapstick'},
  FAKE('ぐははは！ 余こそは\n暗黒魔王……えーと……\nヴァルゴ……ルド！'),
  {if:'f_s1_2',then:[
    {if:'f_s1_2_bad',then:[{say:'ぐ、ぐわー！',who:'ポッコ（手下役）',face:'pokko_guard'},{say:'（客席から くすくす 笑い声。\nポッコは 胸を 張っている）'}],
     else:[{say:'こ、ここは通さねえ！',who:'ポッコ（手下役）',face:'pokko_guard'},{say:'（客席から 小さな 拍手。\nポッコが 泣きそうな顔で 笑った）'},{emote:'c2_pokko',icon:'♪'}]}]},
  FAKE('ぐははは！ 世界を闇に\n包んでやるぞー！\n（棒読み）'),
  {emote:pid('milka'),icon:'💢'},
  mi('…………。','mirka_angry'),
  sh('ミルカ、落ち着け。\nここで出たら全部台無しだ。'),
  mi('……なっとらん。','mirka_serious'),
  sh('え？'),
  mi('演技が！\nなっとらぁぁぁん！','mirka_angry'),
  {move:pid('milka'),path:[[12,8],[12,6],[11,6]],speed:7,face:'up'},
  {sprite:'mirka_laugh',who:pid('milka')},
  {c2_spot:pid('milka'),r:50},{sfx:'p_jaan'in D.sfx?'p_jaan':'magic'},
  {music:'mirka_theme_stage'},
  mi('そこな偽物！\n魔王の高笑いとは、\nこうやるのじゃ！','mirka_smug'),
  mi('ふははははははは！','mirka_laugh'),
  {shake:.5,power:4},
  AUD('おおお……！\nすごい！ 本物みたい！\n新しい演出か!?'),
  {c2_spot:false},
  {sprite:'mirka',who:pid('milka')},
  FAKE('な、なんだお前！\n台本にないぞ！\nええい、やってやる！'),
  {var:'c2_meter',set:0},{var:'c2_meter_max',set:0},
  {battle:'g_c2_b06',boss:true,noFlee:true,music:'boss_main',bg:'theater'},
  {c2_meter:false},
  {music:null},
  {sprite:'dominic_bare',who:'c2_fake'},
  {say:'ま、参った……！\n俺はただの役者だ！\nギャラが良かったんだよ！',who:'偽魔王（ドミニク）',face:'dominic_bare'},
  AUD('ブラボー！\n本物の魔王の勝ちだー！\n……あれ？'),
  {sfx:'p_shakin'in D.sfx?'p_shakin':'ok'},
  {say:'（舞台袖の 楽屋から、ドミニクの\n衣装が 転がり出てきた）'},
  {give:'b_villain_costume'},
  {call:'ev_c2_betrayal'},
];
E.ev_c2_betrayal=[
  {music:'ominous'},
  {say:'拍手の 中――\nホネストが すっと 舞台の 中央へ\n歩み出た。'},
  {move:pid('honest'),path:[[13,8],[13,6],[12,5]],speed:3,face:'down'},
  {wait:.3},
  ho('皆様――\n本日はご来場、\nまことにありがとうございます。','honest_smile'),
  ho('こちらにおわすのが、\n正真正銘、本物の\n暗黒魔王でございます。'),
  {face:pid('milka'),dir:pid('honest')},
  mi('……ホネスト？','mirka_surprise'),
  AUD('え……本物？\n本物の魔王……!?\nきゃあああ！'),
  {shake:.6,power:4},
  ...[[2,8],[21,8],[2,12],[21,12]].map(([x,y],i)=>({spawn:{id:'c2_gd'+i,sprite:'guard_royal',x,y,dir:x<10?'right':'left'}})),
  {parallel:[[{move:'c2_gd0',path:'to 8,8',speed:6,face:'right'}],[{move:'c2_gd1',path:'to 15,8',speed:6,face:'left'}],[{move:'c2_gd2',path:'to 9,12',speed:6,face:'up'}],[{move:'c2_gd3',path:'to 14,12',speed:6,face:'up'}]]},
  ho('長らくお仕えいたしましたが、\nわたくし、実は\n王国の密偵でございまして。'),
  sh('は……!?','shiori_surprise'),
  pa('う、うそでしょ!?','patty_surprise'),
  ho('骨の髄まで密偵で\nございます。','honest_smile'),
  mi('ホネスト……\n冗談じゃろ……？','mirka_teary'),
  ho('魔王様。\nお茶は、もう淹れて\n差し上げられません。','honest_sad'),
  {move:pid('honest'),path:[[12,3],[20,3]],speed:4},
  {remove:pid('honest'),persist:false},
  {leave:'honest',keepEquip:true,silent:true},
  {say:'ホネストが パーティから 離れました。'},
  {set:'f_c2_betrayal'},
  {call:'ev_c2_hero'},
];
E.ev_c2_hero=[
  {music:'hero_theme'},
  {move:'c2_gd0',path:'L2',speed:5,wait:false},{move:'c2_gd1',path:'R2',speed:5},
  {spawn:{id:'c2_hero',sprite:'kaito_minister',x:11,y:2,dir:'down'}},
  {move:'c2_hero',path:'D3',speed:2,face:'down'},
  HERO('やあ、魔王。\n今回は、ずいぶん\n早く会えたね。','kaito_minister_smile'),
  mi('……勇者。','mirka_angry'),
  {face:'c2_hero',dir:'player'},
  HERO('それと――\nモブ兵士くん。'),
  HERO('モブの兵士が、魔王と一緒に\nいる。おかしいよね。\n……バグかな？','kaito_minister_smile'),
  sh('お前に言われたくない。\nセーブ&ロードの悪用は、\n立派なバグ技だ。','shiori_angry'),
  {wait:.4},
  HERO('…………へえ。\n君、何を知ってるの？','kaito_minister_serious'),
  HERO('まあいいや。\nちょっと遊ぼうか。','kaito_minister_smile'),
  {js:G=>{D.enemies.c2_b07.name='勇者'+heroName();G.state.vars.c2_loads=0;}},
  {battle:'g_c2_b07',boss:true,noFlee:true,loseOk:true,noRewards:true,music:'hero_theme',bg:'theater'},
  {call:'ev_c2_capture'},
];
E.ev_c2_capture=[
  {fade:'out',time:.8},
  ...rm(...AUD_SPOTS.map((_,i)=>'c2_aud'+i),'c2_fake','c2_pokko','c2_gd0','c2_gd1','c2_gd2','c2_gd3','c2_hero',pid('milka'),pid('patty')),
  {warp:'capital',x:34,y:8,dir:'up',fade:false,enterEvents:false},
  {music:null},
  {tint:'#00000088'},
  {spawn:{id:'c2_hero2',sprite:'kaito_minister',x:34,y:7,dir:'down'}},
  {spawn:{id:'c2_mi_ko',sprite:'mirka',x:33,y:8,dir:'down'}},{spawn:{id:'c2_pa_ko',sprite:'patty',x:35,y:8,dir:'down'}},
  {spawn:{id:'c2_gdA',sprite:'guard_royal',x:32,y:8,dir:'right'}},{spawn:{id:'c2_gdB',sprite:'guard_royal',x:36,y:8,dir:'left'}},
  {fade:'in',time:1.2},
  {say:'（体が 動かない。\n視界が 暗く、揺れている……）'},
  {shake:.8,power:2},
  {say:'劇場前広場。\n勇者が しゃがみ込み、\n{name:shiori}の 兜の 縁を つまむ。'},
  HERO('……君、セーブポイントの\n匂いがするね。','kaito_minister_smile'),
  HERO('懐かしい匂いだ。\n百回、嗅いだ匂い。','kaito_minister_serious'),
  sh('……っ。','shiori_sad'),
  HERO('連れていって。\n地下牢でいい。\n……魔王は、殺しちゃだめだよ。'),
  {say:'まだ「エンディング」じゃ\nないからね。',who:'{var:c2hero}',face:'kaito_minister_blank'},
  {fade:'out',time:1.2},{tint:null},
  {sfx:'p_steps'in D.sfx?'p_steps':'stairs'},{wait:.8},
  {sfx:'door'},{shake:.3,power:3},{wait:1},
  ...rm('c2_hero2','c2_mi_ko','c2_pa_ko','c2_gdA','c2_gdB'),
  {set:['f_c2_kaito','f_c2_done']},
  {c2_goal:'王立大劇場の 処刑劇へ',done:true},
  {js:G=>{const st=G.state;for(const id of st.party){const c=st.chars[id];if(c){c.hp=Math.max(1,c.hp);delete c.status.ko;}}}},
  {chapter:3,title:'第三章　裏切りの執事と囚われの王女',time:4},
  {warp:'castle_b1',x:15,y:4,dir:'down',fade:false,enterEvents:false},
  {if:()=>!!(D.events.ev_c3_start&&D.events.ev_c3_start.length),then:[{call:'ev_c3_start'}],else:[{fade:'in',time:.8},{js:G=>G.field.runEnterEvents()},
    {if:()=>!!(D.events.ev_c3_jail_start&&D.events.ev_c3_jail_start.length&&!G.state.flags.f_c3_jail),then:[{set:'f_c3_jail'},{call:'ev_c3_jail_start'}]}]},
];
/* ================================================================ Debug helper: GAMEDEBUG.startChapter(2[,stage]) */
function startC2(stage='start'){
  const S=G.sys;G.ev.abort();G.ui.clearAll();
  S.newGame();const st=G.state;
  st.roster=[];st.party=[];st.chars={};st.jobs=[];st.items={};st.equips=[];st.gems=[];st.notes=[];
  const order=['start','road','sewer','boss','day1','day2','clues','day3','play'];const k=Math.max(0,order.indexOf(stage));
  const LV=[[10,12],[10,12],[11,12],[14,15],[14,15],[15,16],[15,16],[16,17],[16,17]][k];
  S.join('shiori',{lv:LV[0]});S.join('milka',{lv:LV[1]});S.join('honest',{lv:LV[1]});
  // end-of-chapter-1 equipment (shop + chest gear of ch1), first-act roles
  const eq=(id,slot,item)=>{try{const c=st.chars[id];const inst=S.give(item,1);const e=Array.isArray(inst)?inst[0]:inst;if(e&&S.canEquip(c,item,slot))S.equip(c,slot,e);}catch(err){}};
  eq('shiori','weapon','w_iron_sword');eq('shiori','offhand','s_buckler');eq('shiori','head','h_wool_hat');eq('shiori','acc1','a_power_charm');
  eq('milka','weapon','w_tinder_rod');eq('milka','head','h_flower_pin');eq('milka','acc1','a_magic_charm');
  eq('honest','weapon','w_dagger');eq('honest','offhand','s_buckler');eq('honest','head','h_wool_hat');eq('honest','acc1','a_leather_band');
  for(const j of ['swordsman','guardian','priest','curser','thief'])if(!st.jobs.includes(j))st.jobs.push(j);
  S.give('i_bread',8);S.give('i_bread2',2);S.give('i_ink',3);S.give('i_bell',2);S.give('i_antidote',3);S.give('i_eyedrop',2);
  for(const id of ['k_edict','k_yakufuda1','k_disguise','k_ferry'])S.give(id,1);
  const fire=S.give('g_fire',1),ice=S.give('g_ice',1),heal=S.give('g_heal',1);
  const sock=(id,slot,g)=>{try{const c=st.chars[id];const gg=Array.isArray(g)?g[0]:g;if(c.equip[slot]&&S.sockets(c.equip[slot])>0)S.socketGem(c,slot,0,gg);}catch(e){}};
  sock('milka','weapon',fire);sock('honest','weapon',heal);sock('shiori','weapon',ice);
  st.gold=[3000,3000,3200,5200,6800,8000,8500,9500,10000][k];
  const F=(...a)=>a.forEach(f=>st.flags[f]=true);
  F('f_p_hero_named','f_p_player_named','f_p_costume','f_p_practice','f_p_boss','f_p_decree','f_p_done',
    'f_c1_start','f_c1_narr_lie','f_c1_yarare','f_c1_arrive','f_c1_school','f_c1_thomas','f_s5_1','f_s5_mom','f_s1_1','f_s7_1','f_c1_guards',
    'f_c1_b1_talk','f_c1_seri1','f_c1_seri2','f_c1_seri3','f_c1_bridge','f_c1_bm_feel','f_c1_gakuya','f_c1_gama','f_c1_checkpoint','f_c1_mitra',
    'f_s4_1','f_s6_1','f_s2_1','f_c1_bertrand','f_c1_hunters','f_c1_save_intact','f_c1_night','f_c1_broadcast','f_c1_ferry','f_c1_done');
  st.vars.chapter=2;st.vars.c1_crack=0;st.vars.c2hero=heroName();st.vars.c2_day=0;
  if(k>=1)F('f_c2_start');
  if(k>=2){F('f_c2_patty','f_c2_patty_joined','f_c2_sewer_open');S.join('patty',{lv:Math.max(12,LV[1]-1)});S.give('k_memo',1);}
  if(k>=3)F('f_c2_sewer_in','f_c2_lever1','f_c2_lever2','f_c2_hidden_shiori');
  if(k>=4){F('f_c2_ratking','f_c2_script','f_c2_capital','f_c2_sewer_back','f_s4_2','f_c2_bertrand','f_s3_2');S.give('k_dominik_script',1);S.give('k_tax_list',1);S.give('g_drain',1);st.vars.c2_day=1;st.vars.c2_sign=0;
    st.notes.push({id:'c2_s4',text:'宿帳税の署名を 王都の住人10人から集める（0/10）',done:false});}
  if(k>=5){st.vars.c2_day=2;F('f_c2_morning_done2');st.notes.push({id:'c2_clues',text:'手掛かりを集める（0/3）：取材手帳を確認',done:false});}
  if(k>=6){F('f_c2_clueA','f_c2_clueB','f_s2_2','f_s7_2a','f_s1_2','f_c2_naraku_ok');S.give('k_theater_pass',1);}
  if(k>=7){F('f_c2_clueC','f_c2_deduce','f_c2_lifts','f_c2_yakufuda2','f_c2_morning_done3');S.give('k_yakufuda2',1);for(const j of ['monk','hunter','bard','alchemist'])if(!st.jobs.includes(j))st.jobs.push(j);st.vars.c2_day=3;st.vars.c2_sign=10;
    for(const n of SIGN_NPC)F('f_c2_sig_'+n);}
  if(k>=8)F('f_c2_festival','f_c2_stage_open','f_s4_3');
  for(const c of S.party())S.healChar(c);
  const POS=[['world_main',33,23,'down'],['world_main',32,27,'down'],['sewer_1',7,27,'up'],['sewer_3',10,10,'up'],['capital',6,25,'up'],['cap_inn',6,6,'up'],['capital',21,15,'up'],['cap_inn',6,6,'up'],['theater_hall',11,12,'up']][k];
  if(k===0){st.vehicles.boat={map:'world_main',x:33,y:23,dir:'down'};}
  G.field.enter(...POS);if(k===0)st.vehicle='boat';G.fx.setFade(0);
  if(k===0)return G.ev.run('ev_c2_start');
  return G.ev.run(async()=>{await G.field.runEnterEvents();});
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===2?startC2(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
