/* data/main/ch5.js — 第5章 (written directly from design/chapters/ch5.md).
   Flow: ev_c5_start (called by ch4 at kanna, screen black) → airship deck (C5-01) → free roam on world_main (towns' chapter-5
   side events, C5-02; optional mist_shoal X03) → tower_1f..5f (C5-03..C5-06: door, 3F flip switches + B13, 4F B14, 5F B15)
   → C5-07 / C5-08 (narrator) → fake ending + staff roll + fake logo (C5-09) → second fake title (C5-10) → chapter 6.
   Hand-off: flags f_c5_* (tower_door curtain flipped lisette kaito narrator fake_end), f_c6_start, var chapter=6; then
   {call:'ev_c6_start'} if defined, else warp to black_resume (or castle_1f).
   Fake title persistence: meta key c5FakeTitle = slot number (set at the fake end, cleared on "はい"); while set, the title
   scene shows the C5-10 screen; "はい" loads that slot and runs ev_c5_resume.
   Debug: GAMEDEBUG.startChapter(5[,stage]) — stage: 'start' 'tower' 'flip' 'lisette' 'kaito' 'ending'. */
(()=>{
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const E=D.events;
const C5=G.ch5=G.ch5||{};
/* ---------------------------------------------------------------- speakers */
const sh=(t,f)=>({say:t,who:'@shiori',face:f||'shiori'});
const th=(t)=>({say:t,who:'@shiori',face:'shiori',color:'#c4c8d8'});
const mi=(t,f)=>({say:t,who:'@milka',face:f||'mirka'});
const ho=(t,f)=>({say:t,who:'@honest',face:f||'honest'});
const pa=(t,f)=>({say:t,who:'@patty',face:f||'patty'});
const li=(t,f)=>({say:t,who:'リゼット',face:f||'lisette'});
const ro=(t,f)=>({say:t,who:'@rough',face:f||'rough'});
const ka=(t,f)=>({say:t,who:'カイト',face:f||'kaito'});
const N=(who,face)=>(t)=>({say:t,who,face:face||null});
const sys=(t)=>({say:t,pos:'middle'});
const narr=(t,red)=>({narr:t,red:!!red});
const PL='{name:shiori}';
const ch5={var:'chapter',eq:5};
const note=(id,text,done)=>({note:text,id,done:!!done,toast:false});
const rm=(...ids)=>ids.map(id=>({remove:id,persist:false}));
const has=(id,n=1)=>G.sys.count(id)>=n;

/* ---------------------------------------------------------------- data */
if(!D.items.k_s6_draft)D.items.k_s6_draft={type:'key',name:'絵本の下書き',desc:'ティモが 白い窓の外を 描こうとした 下書き'};
D.text=D.text||{};D.text.p_saveLines=D.text.p_saveLines||{};D.text.p_gameOverLines=D.text.p_gameOverLines||{};
D.text.p_saveLines[5]='宿帳に、ちゃんと書いた。……栞じゃないけどな';
D.text.p_gameOverLines[5]='栞が……見つかりません……　なんてな。宿帳がある';
// bosses: database stats are tuned for a stronger party than the engine produces (see ch3/ch4 notes) — ~25 % lighter here
D.enemies.c5_b13={...D.enemies.b13,hp:11000,atk:92,mag:80};
D.enemies.c5_b14={...D.enemies.b14,hp:12000,atk:94,mag:82};
D.enemies.c5_b15={...D.enemies.b15,hp:14000,atk:86,mag:78,ai:[{if:{hpBelow:60},once:true,use:'b_kaifuku'},{chance:25,use:'b_saitekikai',target:'lowestHp'},{chance:10,use:'b_seinaru'},{use:'b_yuushanoken'}],phases:[{...D.enemies.b15.phases[0],stats:{agi:58},ai:[{if:{turnEvery:4},use:'b_seikenkaihou'},{chance:22,use:'b_yarinaoshi'},{chance:30,use:'b_saitekikai'},{use:'b_yuushanoken'}]}]};
D.enemies.c5_x03={...D.enemies.x03,hp:13500,atk:98,mag:86};
D.groups.g_c5_e62={enemies:['e62','e62','e62','e62','e62'],noFlee:true,bg:'field'};
D.groups.g_c5_b13={enemies:['c5_b13'],boss:true,noFlee:true,music:'bgm25',bg:'castle',events:[
  {when:{start:true},do:[{say:'……幕を……\n下ろす……時間だ……',who:'カーテンフォール',pos:'top'}]}]};
const b14Boost={js:G=>{const B=G.battle.B;const e=B&&B.enemies[0];const c=G.state.chars.lisette;if(!e||!c||!c.equip)return;
  let a=0,d=0;for(const k in c.equip){const it=c.equip[k];const def=it&&D.items[it.id||it];if(def){a+=def.atk||0;d+=def.def||0;}}
  e.atk=(e.atk||0)+Math.round(a*.6);e.def=(e.def||0)+Math.round(d*.6);}};
D.groups.g_c5_b14={enemies:['c5_b14'],boss:true,noFlee:true,music:'bgm25',bg:'castle',events:[
  {when:{start:true},do:[b14Boost,{say:'……来い。',who:'リゼット',face:'lisette',pos:'top'}]},
  {when:{enemyHpBelow:30,enemy:0},do:[{say:'ごめんなさい……\nごめんなさい！',who:'リゼット',face:'lisette',pos:'top'}]}]};
D.groups.g_c5_b15={enemies:['c5_b15'],boss:true,noFlee:true,music:'bgm26',bg:'castle',events:[
  {when:{enemyHpBelow:50,enemy:0},do:[
    {say:'……っ、ロード……！',who:'カイト',face:'kaito',pos:'top'},
    {flash:'#ffffff',time:.5},{battleMsg:'LOAD',time:1.0},{glitch:.8,power:1.2},
    {battleMsg:'ロードに失敗しました。栞が見つかりません。',time:1.8},
    {say:'……は？\nうそだろ。\n……ああ、そっか。そうだよね。',who:'カイト',face:'kaito',pos:'top'},
    {say:'僕が、全部折ったんだ。',who:'カイト',face:'kaito',pos:'top'},
    {say:'……やり直させろよ！',who:'カイト',face:'kaito',pos:'top'}]}]};
D.groups.g_c5_x03={enemies:['c5_x03'],boss:true,noFlee:true,music:'bgm25',bg:'sea'};
if(!D.sprites.c5_curtain_field)D.sprites.c5_curtain_field={type:'static',monster:'b13',scale:1};
if(!D.sprites.c5_mist_field)D.sprites.c5_mist_field={type:'static',monster:'x03',scale:1};

/* ---------------------------------------------------------------- 3F flip (M: upside-down room + inverted up/down) */
C5.flipOn=false;
const cv=()=>document.getElementById('scr');
const applyFlip=(vis)=>{const c=cv();if(c)c.style.transform=vis?'scaleY(-1)':'';};
const I=G.input;const _press=I.press.bind(I),_release=I.release.bind(I);
const SW={up:'down',down:'up'};
const flipKeys=()=>C5.flipOn&&G.field&&G.field.map&&G.field.map.id==='tower_3f'&&!G.ui.topModal()&&!G.battle.B;
I.press=k=>_press(flipKeys()&&SW[k]?SW[k]:k);
I.release=k=>{_release(k);if(SW[k])_release(SW[k]);};
if(G.field&&G.field.tickHooks)G.field.tickHooks.push(()=>{
  const onMap=G.field.map&&G.field.map.id==='tower_3f';
  if(!onMap&&C5.flipOn){C5.flipOn=false;}
  applyFlip(C5.flipOn&&onMap&&!G.ui.topModal()&&!G.battle.B);});
C5.setFlip=on=>{C5.flipOn=!!on;applyFlip(C5.flipOn);};

/* ---------------------------------------------------------------- C5-01 deck */
E.ev_c5_start=[
  {warp:'airship',x:12,y:8,dir:'up',fade:false,enterEvents:false},
  {fade:'in',time:1},
  sh('……しおり、出ない。\n力が入らない感じだ。'),
  ro('栞紐が無いと、栞は\nただの紙だもんね。'),
  sh('言い方。'),
  pa('リゼット様、本気で\n勇者の側に……？'),
  ho('本気の裏切りは、手紙に\n朝ごはんの心配など\n書きません。'),
  mi('……迎えに行くぞ。\n叱るのは、それからじゃ。'),
  sys('ゲームオーバー時：最後に宿屋などで\n記録した場所から再開します'),
  note('c5_goal','南の岩礁に現れた「終幕の塔」へ。リゼットと栞紐を取り戻す。各地の様子も気になる。'),
  {set:'f_c5_start'},
];
const N_HELM=N('操舵手のゴブリン');
GAME.patchMap('airship',{variants:{helmsman:[{if:ch5,talk:'ev_c5_helm'}]}});
E.ev_c5_helm=[N_HELM('魔王様の舞台を操縦できるなんて、\n組合で自慢できます！\n……降りるときは 甲板の端からどうぞ！')];

/* ---------------------------------------------------------------- C5-02 towns */
const T=(map,npc,id,script)=>{E[id]=script;GAME.patchMap(map,{variants:{[npc]:[{if:ch5,talk:id}]}});};
const SPAWN=(map,npcs)=>GAME.patchMap(map,{npcs:npcs.map(n=>({dir:'down',...n,if:n.if?{all:[ch5,n.if]}:ch5}))});
// 王都
T('capital','fruit','ev_c5_fruit',[N('果物屋')('店の裏が白くなっちまった。\nリンゴも白いよ。')]);
T('capital','fish','ev_c5_fish',[N('魚屋')('海の端が白いから、\n漁に出られねえんだ。')]);
T('capital','thomas','ev_c5_thomas',[
  N('トマス','thomas')('…………。\nわしは……誰じゃったかの。\n……おぬしは、誰じゃ。'),sh('……'+PL+'だよ。'),
  N('トマス','thomas')(PL+'……\nいい名前じゃのう。\n大事なものの名じゃ。')]);
T('capital','gordon','ev_c5_gordon',[
  {if:'f_c5_cutter',then:[N('ゴードン','gordon')('……グランデ日報、手伝わせて\nくれないか。王国公報は、\nもう誰も読まない。')],else:[
    N('ゴードン','gordon')('……グランデ日報、手伝わせて\nくれないか。王国公報は、\nもう誰も読まない。'),
    N('ゴードン','gordon')('日報社の編集長から、\n記者さんに 預かり物だ。\n「持ってけ。うちの紙を一番\n切ってきた刃だ」だとさ。'),
    pa('へ、編集長……！'),{give:'w_gougai_cutter'},{set:'f_c5_cutter'}]}]);
SPAWN('capital',[{id:'c5_valerius',sprite:'valerius',x:8,y:7,talk:'ev_c5_s8',if:'!f_s8_5'}]);
E.ev_c5_s8=[
  N('ヴァレリウス','valerius')('さあさあ！ 白紙保険で\nございますぞ！ 白紙になったら\n保険金が出ます、ほっほっ！'),
  pa('白紙になったら、\n受け取る人がいない\nでしょう！'),
  N('ヴァレリウス','valerius')('……そ、そこは規約の\n第八条に……'),
  {choice:null,options:['詐欺を暴く（パティの取材）','放っておく'],then:[[
    pa('取材です！ 規約の第八条、\n読み上げてください！\nはい、皆さんご一緒に！'),
    N('群衆')('金返せー！'),
    N('ヴァレリウス','valerius')('は、払い戻しますぞ！\n払い戻しますから！'),
    {set:'f_s8_5'},{remove:'c5_valerius',persist:false}],[
    th('（……今は、放っておこう）')]]}];
T('cap_lodging','timo_c','ev_c5_s6',[
  {if:'f_s6_5',then:[N('ティモ','timo')('描いてると、\nみんなの顔が 白くならない\n気がするんだ。')],else:[
    N('ティモ','timo')('……白いところは、\n描けないんだ。\n筆が、すべるの。'),
    N('ティモ','timo')('でも、描いてないと、\nみんなのこと、忘れちゃい\nそうで。'),
    N('ティモ','timo')('……これ、持ってて。\n途中までしか 描けて\nないけど。'),
    {give:'k_s6_draft'},{set:'f_s6_5'}]}]);
GAME.patchMap('castle_3f',{variants:{king_room:[{if:ch5,talk:'ev_c5_king'}]}});
E.ev_c5_king=[N('国王','king')('リゼットは……そうか。\nあの子なりに、考えたのじゃな。'),N('国王','king')('わしは昼寝しとる場合じゃ\nないのう。……でも眠いのう。')];
GAME.patchMap('castle_1f',{variants:{nyankov:[{if:ch5,talk:'ev_c5_nyankov'}]}});
E.ev_c5_nyankov=[sys('ニャンコフ卿は 玉座の上で\n白い毛玉を 吐いている……')];
// ミトラ村
T('mitra','pepo','ev_c5_pepo',[N('農家ペポ')('カボチャが白くなった。\n……でも甘い！')]);
T('mitra_chief','johan','ev_c5_johan',[N('村長ヨハン')('ヒビの入った栞が、\n村で一番明るい灯りに\nなりました。')]);
SPAWN('mitra_church',[{id:'c5_mina',sprite:'mina',x:6,y:4,dir:'up',talk:'ev_c5_s2',if:'!f_s2_5'},{id:'c5_jean',sprite:'jean',x:7,y:4,dir:'up',talk:'ev_c5_s2',if:'!f_s2_5'}]);
E.ev_c5_s2=[
  {if:'!f_s2_3',then:[N('ミーナ','mina')('世界がこんなだから、\n式を挙げたいんだけど……\nまだ、決心がつかなくて。'),{end:true}]},
  N('ミーナ','mina')('来てくれたんですね！\n世界がこんなだから、\n今のうちにって。'),
  N('ジャン','jean')('栞の前で式を挙げたくて。\nヒビは入ってるけど、\nこの村の栞は、まだ灯ってる。'),
  {music:'bgm19'},{fade:'out',time:.6},{fade:'in',time:.6},
  N('神父','priest')('健やかなる時も、病める時も、\n白紙になる時も……\n互いの名を、覚えていますか。'),
  N('ジャンとミーナ')('はい。'),
  {flash:'#ffffff',time:.4},sys('白紙の風が吹き、\nウェディングケーキの端が 白くなった。'),
  N('ミーナ','mina')('……まあいっか！\n食べちゃえ！'),
  {give:'i_wedding',n:3},{set:'f_s2_5'},{restoreMusic:true}];
SPAWN('mitra',[{id:'c5_bertrand',sprite:'bertrand',x:15,y:20,talk:'ev_c5_s35',if:'!f_s3_5'},{id:'c5_pururu',sprite:'pururu',x:13,y:20,talk:'ev_c5_s35',if:'!f_s3_5'}]);
E.ev_c5_s35=[
  N('ベルトラン','bertrand')('宿は、我々が守る。\n……来るぞ、白紙の染みだ！'),
  N('ベルトラン','bertrand')('心得第一条！\n盾は仲間のために！'),
  N('プルル','pururu')('ここは通さない！\n……言えたー！'),
  {battle:'g_c5_e62',guests:[{id:'bertrand',lv:30},{id:'pururu',lv:20}],noFlee:true,win:[
    N('プルル','pururu')('やった！ やったよ、\nベルトランさん！'),
    N('ベルトラン','bertrand')('……うむ。良い盾だった。'),
    {set:['f_s3_5','f_s5_5']},...rm('c5_bertrand','c5_pururu')]}];
T('mitra_inn','dahlia','ev_c5_s4',[
  {if:'f_s4_5',then:[N('ダリア','dahlia')('毎度！ 寝る子は育つ！\n……世界も、きっとね。'),{inn:{price:150}}],else:[
    N('ダリア','dahlia')('……う、うーん……'),
    N('宿の客')('宿帳が 唯一の記録手段で、\n全店に客が殺到して……\n女将さん、倒れちまったんだ。'),
    {choice:'ダリアに 何か渡しますか？',options:[{text:'濃いインク瓶を渡す',if:{js:()=>has('i_ink2')}},{text:'加護の包帯を渡す',if:{js:()=>has('i_bandage')}},'今は何もない'],then:[
      [{take:'i_ink2',n:1},N('ダリア','dahlia')('……ん、インクの匂い……\n毎度！ ……ありがとね。'),{set:'f_s4_5'}],
      [{take:'i_bandage',n:1},N('ダリア','dahlia')('……あったかい……\n毎度！ ……ありがとね。'),{set:'f_s4_5'}],
      [th('（濃いインク瓶か 加護の包帯が あれば……）')]]}]}]);
// ヤラレ村
T('yarare_longhouse','pokko','ev_c5_s1',[
  N('ポッコ','pokko')('ここは通さねえ……！\nここは通さねえ！\n……へへっ、毎日、言ってます。'),
  N('ポッコ','pokko')('言ってると、白いのが\n止まる気がするんです。'),
  {if:{all:['f_s1_4','!f_s1_5']},then:[
    sh('これ、没界で拾った。\nお前の、オーディションの\n時の台詞だ。'),
    N('ポッコ','pokko')('……おれの、声だ。\n……ちゃんと、残ってたんだ。'),
    N('ポッコ','pokko')('これ、最後の大舞台まで\n預かっといてください。\n本番で、もらいます！'),{set:'f_s1_5'}]}]);
T('yarare','dossun','ev_c5_dossun',[N('ドッスン')('組合員の三割が 白くなっちまった……\nでもな、やられ役は何度でも\n起き上がるのが仕事だ。')]);
T('yarare_school','hotai','ev_c5_hotai',[N('ホータイ先生')('物語の終わりか。\nわしは何度も終わりを見てきたが、\nこんなに急な終わりは初めてじゃ。')]);
T('yarare_laundry','surako','ev_c5_surako',[N('スラ子')('プルル？ ミトラ村で\n英雄ごっこしてるわよ。\n……もう、止めないわ。')]);
// カンナの里
T('kanna','dwarf1','ev_c5_dwarf',[{if:'f_s7_5',then:[N('ドワーフ職人')('親方が笑ってるの、\n初めて見たべ。')],else:[N('ドワーフ職人')('王都から 弟子っ子が来てるべ。\n親方、口きかねえけどな。')]}]);
SPAWN('kanna_workshop',[{id:'c5_anne',sprite:'anne',x:10,y:4,dir:'left',talk:'ev_c5_s7',if:'!f_s7_5'}]);
GAME.patchMap('kanna_workshop',{variants:{gustav:[{if:{all:[ch5,'!f_s7_5']},talk:'ev_c5_s7'}]}});
const MATS=[['m_inkdrop','墨の滴'],['m_shiori','栞紙'],['m_foreshadow','伏線の糸']];
E.ev_c5_s7=[
  N('アン','anne')('親方に 謝りに来たの。\n……でも、口で言っても\n伝わらない気がして。'),
  N('グスタフ','gustav')('…………。'),
  {if:{js:()=>MATS.every(([id])=>has(id))},then:[
    th('（墨の滴・栞紙・伏線の糸。\n　……二人に渡してみよう）'),
    ...MATS.map(([id])=>({take:id,n:1})),
    N('グスタフ','gustav')('……見て盗め、じゃ\n足りねえ時代だべな。'),
    N('アン','anne')('親方……。'),
    N('グスタフ','gustav')('一回しか言わねえ。\nよく見とけ、アン。'),
    {fade:'out',time:.5},{sfx:'hit'},{wait:.3},{sfx:'hit'},{wait:.3},{sfx:'hit'},{fade:'in',time:.5},
    {give:[['whet3',2],['seal_final',1]]},{set:'f_s7_5'},{remove:'c5_anne',persist:false}],
  else:[th('（墨の滴・栞紙・伏線の糸を\n　1つずつ 持ってくれば……）')]}];
// 霧の浅瀬 X03
SPAWN('mist_shoal',[{id:'c5_mist',sprite:'c5_mist_field',x:6,y:4,static:true,noTurn:true,talk:'ev_c5_x03',if:'!f_x03'}]);
GAME.patchMap('mist_shoal',{npcs:[]});
E.ev_c5_x03=[sys('霧の向こうで、誰かが 歌っている……'),N('霧の女王')('ネムレ……ネムレ……\n物語ガ 終ワル マデ……'),
  {battle:'g_c5_x03',win:[{set:'f_x03'},{remove:'c5_mist',persist:false},sys('霧が 晴れていく……')]}];

/* ---------------------------------------------------------------- C5-03 tower 1F/2F */
E.ev_tower_1f_door=[
  sys('扉に 文字が刻まれている。\n「むかしむかし」'),
  pa('壁の文字……上に行くほど、\n少なくなってます。'),
  ro('物語が、閉じかけてるんだよ。'),
  {set:'f_c5_tower_door'}];

/* ---------------------------------------------------------------- C5-04 3F */
E.ev_tower_3f_flip=[
  {sfx:'switch'},{shake:.4,power:2},
  {js:G=>{C5.setFlip(!C5.flipOn);if(C5.flipOn)G.state.flags.f_c5_flipped=true;G.sys.dirty&&G.sys.dirty();}},
  {if:{js:()=>C5.flipOn},then:[sys('部屋が ひっくり返った！\n（上下の操作が 逆になる）')],else:[sys('部屋が 元に戻った。')]}];
E.ev_c5_curtainfall=[
  {js:()=>C5.setFlip(false)},
  {say:'……幕を……\n下ろす……時間だ……',who:'カーテンフォール'},
  {battle:'g_c5_b13',win:[{set:'f_c5_curtain'},{give:'g_kurokage',silent:true},sys('上への 階段が 開いた。')]}];
GAME.patchMap('tower_3f',{npcs:[{id:'c5_curtain',sprite:'c5_curtain_field',x:21,y:3,static:true,noTurn:true,if:{all:[ch5,'!f_c5_curtain']}}]});

/* ---------------------------------------------------------------- C5-05 4F */
E.ev_tower_4f_lisette_boss=[{call:'ev_c5_lisette'}];
E.ev_c5_lisette=[
  {if:'f_c5_lisette',then:[{end:true}]},
  {if:'!f_c5_4f_seen',then:[
    sh('栞……？\nこんなところに。'),
    ho('折られておりませんね。\n……誰かが、わざと\n残したようです。'),{set:'f_c5_4f_seen'},
    sys('（この栞で セーブできる）')]},
  {move:'player',path:'to 12,8',speed:4,face:'up'},
  li('……来たのか。'),
  mi('来たぞ。\n叱りにな。'),
  li('私は、勇者様と\n約束した。'),
  li('白紙化は止まらない。\nなら、せめて物語をきれいに\n終わらせて、赤筆で書いてもらう。'),
  li('「みんな、幸せに暮らしました」\nと。'),
  li('……私は、姫だから。\n民が昼寝できる国に\nしなきゃいけないんだ。'),
  sh('最後の頁で止まった国で、\n誰が昼寝するんだよ。'),
  li('…………。'),
  li('……分かってる。\n分かってるよ！'),
  li('じゃあ、どうすればいい！？\n教えてくれ！'),
  sh('知らない。\nでも、終わらせない方法を\n一緒に探す。'),
  li('……それは、答えじゃない。\n来い。'),
  {battle:'g_c5_b14',win:[
    li('……強いな。\nあなたたちは。'),
    li('栞紐は……もう、\n勇者様に渡してしまった。'),
    li('……私は、上で見届ける。\n勇者様が、どうするのか。'),
    {npc:'lisette_boss',set:{hidden:true}},
    {js:G=>{const st=G.state,c=st.chars.lisette;if(c&&c.equip){for(const k in c.equip){if(c.equip[k]){st.equips.push(c.equip[k]);c.equip[k]=null;}}}G.sys.dirty&&G.sys.dirty();}},
    sys('リゼットが 持ち去った装備一式が 戻ってきた。'),
    pa('栞の前に、栞紐の切れ端……\n……リゼット様、\n止めてほしかったんですね。'),
    {set:'f_c5_lisette'},note('c5_goal','最上階へ。勇者カイトから 栞紐を取り戻す。')]}];

/* ---------------------------------------------------------------- C5-06 / 07 / 08 5F */
E.ev_tower_5f_kaito_stage=[{call:'ev_c5_kaito'}];
const MEMBERS=[['honest',10,9],['patty',14,9],['rough',11,10],['milka',13,8]];
E.ev_c5_kaito=[
  {if:'f_c5_kaito',then:[{end:true}]},
  {music:'bgm26'},
  {spawn:{id:'c5_lis_side',sprite:'lisette',x:21,y:4,dir:'left',solid:false},persist:false},
  {move:'player',path:'to 12,8',speed:4,face:'up'},
  ka('来たね。\n……いや、来てくれたね。'),
  sh('紐、返せ。'),
  ka('これを切れば、\nもうロードは起きない。'),
  ka('あとは僕が魔王を倒して、\nスタッフロールが流れて。\n「完」。それで帰れる。'),
  mi('……百一回目じゃな。'),
  ka('……君、覚えてるんでしょ？\n魔王。'),
  mi('全部な。'),
  ka('……そっか。\nごめんね。百回も。'),
  mi('謝るなら、やめよ。'),
  ka('やめないよ。\n僕は、家に帰りたいんだ。'),
  sh('……お前、自分が弱く\nなってるの、知ってるか？\n栞を折るたびに。'),
  ka('知ってる。\nもうLv99じゃない。\n……でも、君たちくらいなら。'),
  {battle:'g_c5_b15',win:[{call:'ev_c5_after_kaito'}]}];
E.ev_c5_after_kaito=[
  {set:'f_c5_kaito'},{stopMusic:true},
  {npc:'kaito_stage',set:{sprite:'kaito_worn'}},
  ka('……帰りたいだけ\nなんだ。','kaito_worn'),
  ka('母さんが、カレー作って\n待ってるんだよ。\n三年も。','kaito_worn'),
  ka('冷めちゃってるよ、\nもう。','kaito_worn'),
  sh('…………。'),
  th('（俺には、もう待ってる人は\n　いないけどな）'),
  ...MEMBERS.map(([id,x,y])=>({spawn:{id:'c5_m_'+id,sprite:id==='milka'?'mirka':id,x,y,dir:'up',solid:false},persist:false})),
  mi('…………。'),sys('（ミルカが、'+PL+'の手を握った）'),
  sh('……一緒に探そう。\n終わらせないで、帰る方法。'),
  ka('……そんなの、ない。\nないって、言われたんだ。','kaito_worn'),
  ka('「栞さえ無ければ、帰れる」\nって。','kaito_worn'),
  ka('……ごめん。','kaito_worn'),
  {sfx:'p_break'},{flash:'#ff3040',time:.3},{shake:.5,power:3},
  sh('……っ……'),
  mi(PL+'！'),
  {call:'ev_c5_narrator'}];
const clockLine=()=>{const h=new Date().getHours();if(h<5)return'こんな夜中、'+String(h).padStart(2,'0')+':'+String(new Date().getMinutes()).padStart(2,'0')+'まで。';if(h<11)return'朝早くから。';if(h<18)return'明るいうちから。';return'夕飯の後に。';};
const vanish=(id,line,who,face)=>[{say:line,who,face},{flash:'#ffffff',time:.25},{sfx:'p_pon'},{remove:id,persist:false},{wait:.8}];
E.ev_c5_narrator=[
  narr('――こうして、勇者は\n最後の栞を断ち切った。'),
  pa('……この声。'),
  ro('……来た。'),
  narr('さあ、いよいよ\n結末でございます。'),
  sh('……誰だ。'),
  narr('わたくしでございますか？'),
  narr('わたくしは、語り手。\nこの物語の、\n地の文でございます。',true),
  narr('はじめから、ずっと\n皆様のおそばに\nおりましたよ。',true),
  pa('「割愛します」……\n「魔王軍は人々を苦しめた」……\n全部、あなた……！'),
  narr('ええ。少々、話を急ぐ\n癖がございまして。',true),
  narr('物語というのは、\n終わってこそ\n美しいものでしょう？',true),
  ka('……あんた、知ってる声だ。\n「栞さえ無ければ、\n帰れる」って……','kaito_worn'),
  narr('ええ、申し上げました。\nご協力、まことに\nありがとうございました。',true),
  narr('では、結末を。',true),
  {sfx:'p_type'},narr('魔王は　倒れた。',true),
  {flash:'#ffffff',time:.3},{remove:'c5_m_milka',persist:false},
  sh('ミルカ！'),
  narr('仲間たちは\n光に包まれ\n消えていった。',true),
  ...vanish('c5_m_honest','魔王様……お茶を……','@honest','honest'),
  ...vanish('c5_m_patty','書かなきゃ……これは、記事に……','@patty','patty'),
  ...vanish('c5_m_rough','……やっぱり、ボツかぁ……','@rough','rough'),
  ...vanish('c5_lis_side','勇者様……！\nちがう、こんなの……！','リゼット','lisette'),
  ka('約束が違う！\n僕は、帰れるんだろ！？','kaito_worn'),
  narr('帰る？\n物語の外へ？',true),
  narr('……おやおや。',true),
  narr('終わった物語に、\n外などございません。',true),
  ka('……っ……！','kaito_worn'),
  {tint:'#ffffff40',time:1},
  narr('さて――主人公。',true),
  {say:'　',who:'@shiori',face:'shiori',auto:3},
  narr('主人公は、\n何も言えなかった。',true),
  narr('そして、あなた。\n画面の向こうの、あなた。',true),
  {js:G=>{G.state.vars.c5_clock=clockLine();}},
  narr('この物語に、\n{playtime}も\nお付き合いいただいて。\n{var:c5_clock}',true),
  narr('ありがとうございました。\nもう、休んでよろしいの\nですよ。',true),
  narr('物語は、ここで\nおしまいです。',true),
  {js:()=>{if(!C5.origTitle)C5.origTitle=document.title;document.title='完';}},
  {set:'f_c5_narrator'},
  {call:'ev_c5_fake_end'}];

/* ---------------------------------------------------------------- C5-09 fake ending, C5-10 fake title (2nd) */
const FONT=(s,b)=>(b?'bold ':'')+s+'px DotGothic16, monospace';
const CAST=[['{P}','主人公（セーブポイント）'],['ミルカ','魔王'],['ホネスト','執事'],['パティ','記者'],['リゼット','王女'],['ラフ','（ボツ）'],['カイト','勇者'],null,
  ['オーギュスト十三世','国王'],['ヴァレリウス','元老'],['ベルトラン','栞狩り隊長'],['ミーナ','パン屋'],['ジャン','兵士'],['ダリア','宿屋'],['ポッコ','やられ役'],
  ['プルル','スライム'],['ティモ','絵描き'],['グスタフ','推敲師'],['アン','推敲師見習い'],['トマス','老人'],['ニャンコフ卿','猫'],null,['語り','ナレーター']];
C5.staffroll=()=>new Promise(res=>{
  const P=(G.state.chars.shiori&&G.state.chars.shiori.name)||'シオリ';
  const w={modal:true,layer:'over',t:0,phase:'roll',
    update(dt){this.t+=dt;
      if(this.phase==='roll'&&this.t>this.dur){this.phase='end';this.t=0;}
      else if(this.phase==='end'&&this.t>10.8){this.phase='black';this.t=0;G.audio.stop();}
      else if(this.phase==='black'&&this.t>1){this.phase='logo';this.t=0;G.sfx('p_jingle');}
      else if(this.phase==='logo'&&this.t>3.2){G.ui.close(this);res();}},
    draw(g){
      if(this.phase==='black'){g.fillStyle='#000';g.fillRect(0,0,W,H);return;}
      if(this.phase==='logo'){g.fillStyle='#000';g.fillRect(0,0,W,H);const a=Math.min(1,this.t/.4,Math.max(0,(3.2-this.t)/.5));g.globalAlpha=a;
        g.font='italic bold 40px Georgia, serif';g.textAlign='center';g.fillStyle='#a8d0ff';g.fillText('GRANDE SOFT',W/2,H/2);
        g.font=FONT(12);g.fillStyle='#8890b0';g.fillText('© 1994 GRANDE SOFT',W/2,H/2+50);g.textAlign='left';g.globalAlpha=1;return;}
      g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.textBaseline='middle';
      if(this.phase==='end'){g.globalAlpha=Math.min(1,this.t/1.5);g.font=FONT(30,true);g.textAlign='center';g.fillStyle='#101010';g.fillText('THE END',W/2,H/2);g.textAlign='left';g.globalAlpha=1;return;}
      const sp=34,y0=H+20-this.t*44;
      g.font=FONT(20,true);g.textAlign='center';g.fillStyle='#101010';if(y0>-20)g.fillText('CAST',W/2,y0);
      CAST.forEach((r,i)=>{if(!r)return;const y=y0+(i+2)*sp;if(y<-20||y>H+20)return;
        const fade=U.clamp((y-H*.42)/(H*.25),0,1);g.globalAlpha=fade;g.font=FONT(17);
        g.textAlign='right';g.fillText(r[0].replace('{P}',P),W/2-24,y);g.textAlign='center';g.fillText('………',W/2,y);g.textAlign='left';g.fillText(r[1],W/2+24,y);g.globalAlpha=1;});
      g.textAlign='left';}};
  w.dur=(CAST.length+3)*34/44+H/44;
  G.ui.push(w);});
// the C5-10 screen: fake title with only NEW GAME; fake name entry; the red ribbon bottom-right → "しおりから再開しますか？"
C5.makeTitle2=(onYes)=>{
  const s={t:0,phase:'menu',sel:0,idle:0,ribbon:0,typed:'',lines:null,li:0,ask:0,ans:0,busy:false,
    update(dt){this.t+=dt;
      if(this.busy)return;
      if(this.phase==='menu'){
        this.idle+=dt;if(this.idle>30&&this.ribbon<1)this.ribbon=Math.min(1,this.ribbon+dt*.4);
        if(this.ribbon>0&&(G.P('down')||G.P('up'))){this.sel=this.sel?0:1;this.idle=0;G.sfx('cursor');}
        if(G.P('ok')){G.sfx('ok');this.idle=0;if(this.sel===0){this.phase='name';this.t=0;this.typed='';}else{this.phase='ask';this.ans=0;}}
        return;}
      if(this.phase==='name'){const n=Math.min(6,Math.floor((this.t-.8)/.2)+1);const full='まてまてまて';if(this.t>.8)this.typed=full.slice(0,Math.max(0,n));
        if(this.t>3.2){this.phase='lines';this.lines=['（押すなって言ったろ）','（……右下。見てくれ）'];this.li=0;this.t=0;}return;}
      if(this.phase==='lines'){if(this.t>.4&&G.P('ok')){this.li++;this.t=0;if(this.li>=this.lines.length){this.phase='menu';this.ribbon=1;this.sel=0;}}return;}
      if(this.phase==='ask'){if(G.P('left')||G.P('right')){this.ans=this.ans?0:1;G.sfx('cursor');}
        if(G.P('cancel')){this.phase='menu';return;}
        if(G.P('ok')){if(this.ans===0){G.sfx('ok');this.busy=true;onYes();}else{G.sfx('cancel');this.phase='menu';}}}
    },
    draw(g){
      if(G.ch0&&G.ch0.drawFakeTitle)G.ch0.drawFakeTitle(g,Math.max(3,this.t+3),{});else{g.fillStyle='#1a0a3a';g.fillRect(0,0,W,H);}
      const ui=G.ui;
      if(this.phase==='menu'||this.phase==='ask'){g.fillStyle='rgba(20,6,20,.55)';g.fillRect(W/2-100,300,200,46);ui.txt('NEW GAME',W/2-48,312,'#fff',FONT(18));
        if(this.sel===0&&this.phase==='menu')ui.hand(W/2-82,314);}
      if(this.ribbon>0){const len=Math.round(110*this.ribbon);const x=W-34,y0=H-150,ye=y0+len;g.fillStyle=this.sel===1?'#ff6070':'#c81e32';g.fillRect(x,y0,8,len);
        g.fillStyle='#000';g.beginPath();g.moveTo(x,ye);g.lineTo(x+8,ye);g.lineTo(x+4,ye-6);g.fill();
        if(this.sel===1){g.globalAlpha=.4+.3*Math.sin(G.time*6);g.fillStyle='#fff0a0';g.fillRect(x-4,y0,16,len+6);g.globalAlpha=1;}
        if(Math.floor(G.time*2)%2&&this.sel===0)ui.txt('↓',x-24,y0+len/2-8,'#fff',FONT(14));}
      if(this.phase==='name'){ui.win(56,150,W-112,120);ui.txt('勇者の名前を入力してください',W/2,170,'#fff',FONT(16),'center');
        g.fillStyle='#000a';g.fillRect(W/2-90,206,180,36);ui.txt(this.typed.split('').join(' '),W/2,214,'#fff',FONT(20),'center');}
      if(this.phase==='lines'){ui.win(16,H-120,W-32,104);ui.txt(this.lines[this.li],40,H-100,'#fff',FONT(18));}
      if(this.phase==='ask'){ui.win(W/2-150,190,300,96);ui.txt('しおりから再開しますか？',W/2,206,'#fff',FONT(17),'center');
        ui.txt('はい',W/2-56,246,'#fff',FONT(17));ui.txt('いいえ',W/2+36,246,'#fff',FONT(17));ui.hand(this.ans===0?W/2-86:W/2+6,248);}
    }};
  return s;};
C5.title2InEvent=()=>new Promise(res=>{const s=C5.makeTitle2(()=>{G.ui.close(w);res();});const w={modal:true,layer:'over',update:dt=>s.update(dt),draw:g=>s.draw(g)};G.audio.play('brave_crown',true);G.ui.push(w);});
// title scene wrapper: while meta.c5FakeTitle is set, the startup title is the C5-10 screen
const META_KEY='c5FakeTitle';
const TITLE5={name:'title',enter(){this.s=C5.makeTitle2(()=>this.yes());G.audio.play('brave_crown',true);},
  yes(){const m=G.sys.readMeta();const slot=m[META_KEY];G.scenes.loadSlot(slot).then(ok=>{if(ok)G.ev.run('ev_c5_resume');}).catch(e=>console.error(e));},
  update(dt){if(!this.s)this.enter();this.s.update(dt);},draw(g){if(!this.s)this.enter();this.s.draw(g);}};
const baseTitle=D.config.titleScene;
if(baseTitle){const be=baseTitle.enter,bu=baseTitle.update,bd=baseTitle.draw;
  const on=()=>{const m=G.sys.readMeta();return !!(m[META_KEY]&&G.sys.slotData(m[META_KEY]));};
  baseTitle.enter=function(){this._c5=on();if(this._c5){TITLE5.s=null;TITLE5.enter();}else return be&&be.call(this);};
  baseTitle.update=function(dt){if(this._c5)return TITLE5.update(dt);return bu.call(this,dt);};
  baseTitle.draw=function(g){if(this._c5)return TITLE5.draw(g);return bd.call(this,g);};}
E.ev_c5_fake_end=[
  {noMenu:true},{encounters:false},
  {fade:'out',time:2,color:'#ffffff'},
  {warp:'fake_ending',x:7,y:7,dir:'down',fade:false,enterEvents:false},{hidePlayer:true},
  {music:'brave_crown'},
  {js:async()=>{await C5.staffroll();}},
  {set:'f_c5_fake_end'},
  {js:G=>{const st=G.state;const slot=st.lastSlot||G.sys.lastSlot()||1;st.vars.c5_slot=slot;G.sys.save(slot);const m=G.sys.readMeta();m[META_KEY]=slot;G.sys.writeMeta(m);}},
  {fade:'in',time:.01},
  {js:async()=>{await C5.title2InEvent();}},
  {call:'ev_c5_resume'}];
E.ev_c5_resume=[
  {js:G=>{const m=G.sys.readMeta();delete m[META_KEY];G.sys.writeMeta(m);if(C5.origTitle)document.title=C5.origTitle;G.state.flags.f_c3_noFakeSlot=true;}},
  {stopMusic:true},{fade:'out',time:.6},{hidePlayer:false},{noMenu:false},{encounters:true},
  {set:'f_c6_start'},{set:'f_c5_done'},{chapter:6},
  {if:{js:()=>!!(D.events.ev_c6_start&&D.events.ev_c6_start.length)},then:[{call:'ev_c6_start'}],else:[
    {if:{js:()=>!!D.maps.black_resume},then:[{warp:'black_resume',x:7,y:7,dir:'down',fade:false}],else:[{warp:'castle_1f',x:20,y:10,dir:'up',fade:false}]},
    {fade:'in',time:.8}]}];

/* ---------------------------------------------------------------- Debug helper: GAMEDEBUG.startChapter(5[,stage]) */
function startC5(stage='start'){
  const S=G.sys;G.ev.abort();G.ui.clearAll();C5.setFlip(false);
  S.newGame();const st=G.state;
  const LV={start:30,tower:31,flip:32,lisette:33,kaito:36,ending:36}[stage]||30;
  st.flags.f_p_player_named=true;st.vars.chapter=5;
  for(const f of ['f_p_done','f_c1_done','f_c2_done','f_c3_done','f_c4_done','f_c4_airship','f_shiori_disabled','f_c4_lisette_betray','f_s1_4','f_s2_3'])st.flags[f]=true;
  for(const id of ['shiori','milka','honest','patty','rough','lisette'])S.join(id,{lv:LV,active:true,silent:true});
  S.leave('lisette',{keepEquip:true});
  st.party=['shiori','milka','honest','patty'];
  if(st.chars.shiori)st.chars.shiori.sprite='shiori_noribbon';
  for(const id of st.roster)S.healChar(st.chars[id]);
  st.gold=8000;S.give&&S.give('k_airship_key',1);S.give&&S.give('i_bread2',10);S.give&&S.give('i_bell',5);
  if(stage!=='start'){st.flags.f_c5_start=true;}
  if(['flip','lisette','kaito','ending'].includes(stage))st.flags.f_c5_tower_door=true;
  if(['lisette','kaito','ending'].includes(stage)){st.flags.f_c5_curtain=true;}
  if(['kaito','ending'].includes(stage)){st.flags.f_c5_lisette=true;st.flags.f_c5_4f_seen=true;}
  S.dirty&&S.dirty();
  const POS={start:['kanna',5,12,'down'],tower:['tower_1f',14,25,'up'],flip:['tower_3f',13,25,'up'],lisette:['tower_4f',12,20,'up'],kaito:['tower_5f',12,15,'up'],ending:['tower_5f',12,8,'up']}[stage]||['kanna',5,12,'down'];
  G.field.enter(...POS);G.fx.setFade(stage==='start'?1:0);
  if(stage==='start')return G.ev.run('ev_c5_start');
  if(stage==='ending')return G.ev.run('ev_c5_narrator');
  return G.ev.run(async()=>{await G.field.runEnterEvents();});
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===5?startC5(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
