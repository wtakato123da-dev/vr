/* data/main/ch1.js — 第1章「やられ役たちの村」 (chapter-1 builder). Design: design/chapters/ch1.md.
   Art / UI commands used here (c1_narr, c1_tut, c1_pic, c1_mirror, c1_cards, c1_crackhud, c1_goal) live in ch1_art.js.
   Flow: world_main (C1-01) → yarare (C1-02..07) → gakuya_b1/b2/core (C1-08/09) → checkpoint (C1-10) → mitra (C1-11..14)
         → ferry_n (C1-15) → hand-off: sets var chapter=2 + f_c1_done while the party rides the turtle on world_main (33,23);
         then calls event 'ev_c2_start' if chapter 2 defines it, else lands the party at ferry_s.
   Flags: f_c1_start f_c1_narr_lie f_c1_yarare f_c1_arrive f_c1_school f_c1_thomas f_s5_1 f_s5_mom f_s1_1 f_s7_1 f_c1_guards
          f_c1_b1_talk f_c1_seri1..3 f_c1_bridge f_c1_bm_feel f_c1_gakuya f_c1_gama f_c1_checkpoint f_c1_mitra f_s4_1 f_s6_1 f_s2_1
          f_c1_bertrand f_c1_hunters f_c1_save_intact f_c1_save_cracked f_c1_night f_c1_broadcast f_c1_pepo_bread f_c1_ferry
          f_c1_done f_c1_kokka.  Vars: c1_crack (B04 count 0..5), c1_b0, _c1hero.
   Debug: GAMEDEBUG.startChapter(1[,stage]) — stage: 'start' 'gakuya' 'checkpoint' 'mitra' 'bertrand' 'night' 'ferry'. */
(()=>{
const G=GAME,D=G.def,U=G.U;
const E=D.events;
/* ---------------- speech helpers ---------------- */
const sh=(t,f)=>({say:t,who:'@shiori',face:f});
const th=(t)=>({say:t,who:'@shiori',color:'#c4c8d8'});              // inner voice (grey)
const mi=(t,f)=>({say:t,who:'@milka',face:f});
const ho=(t,f)=>({say:t,who:'@honest',face:f});
const N=(who,face)=>(t,f)=>({say:t,who,face:f||face});
const DOSSUN=N('ドッスン','dossun'),HOTAI=N('ホータイ先生','hotai'),THOMAS=N('トマス','thomas'),PURURU=N('プルル','pururu'),
  SURAKO=N('スラ子','surako'),POKKO=N('ポッコ','pokko'),KANA=N('カナヅチ','kanazuchi'),GAMA=N('ガマ親分','c1_gama_field'),
  SOLD=N('王国兵','soldier'),JOHAN=N('村長ヨハン','johan'),DAHLIA=N('ダリア','dahlia'),TIMO=N('ティモ','timo'),
  BERT=N('ベルトラン','bertrand'),JEAN=N('ジャン','jean'),HERO=N('{var:_c1hero}','kaito_minister_smile'),
  OKAME=N('オカメさん','okame'),TEA=N('茶屋の主人','oldwoman'),VILL=N('村人たち','townman');
const PL='{name:shiori}';
const ch1={var:'chapter',eq:1};
const back={js:G=>G.field.moveEnt('player',{up:'D',down:'U',left:'R',right:'L'}[G.field.pl.dir])};
const spawnParty=(x1,y1,d1,x2,y2,d2)=>[{spawn:{id:'c1_mi',sprite:'mirka',x:x1,y:y1,dir:d1}},{spawn:{id:'c1_ho',sprite:'honest',x:x2,y:y2,dir:d2}}];
const unParty=[{remove:'c1_mi',persist:false},{remove:'c1_ho',persist:false}];
const rm=(...ids)=>ids.map(id=>({remove:id,persist:false}));
const heroName=()=>{const s=G.state;return s.vars.heroName||s.vars.hero||s.vars.HERO||(s.chars.leon&&s.chars.leon.name)||(s.chars.kaito&&s.chars.kaito.name)||(D.chars.leon&&D.chars.leon.name)||'レオン';};
// stage switch on three flags: before 楽屋洞 / after 楽屋洞 / after the broadcast
const stage3=(a,b,c)=>({if:'f_c1_broadcast',then:c,else:[{if:'f_c1_gama',then:b,else:a}]});
// Mitra: before the 栞狩り battle / after it / after the broadcast
const mstage=(a,b,c)=>({if:'f_c1_broadcast',then:c,else:[{if:'f_c1_bertrand',then:b,else:a}]});

/* ---------------- UI text & sounds ---------------- */
Object.assign(D.text,{menu_job:'ロール',menu_curJob:'いまのロール：'});
D.sfx.c1_trumpet=a=>{const t=a.now();[[523,0,.14],[523,.16,.08],[659,.26,.1],[784,.38,.45],[659,.86,.12],[784,1,.5]].forEach(([f,d,l])=>a.tone(f,t+d,l,'sawtooth',.045));};
D.sfx.c1_crack=a=>{a.noise(.25,.6,2600);a.tone(140,a.now(),.3,'square',.06,.4);};

/* =====================================================================================
   C1-01 雪原へ (world_main)
   ===================================================================================== */
E.ev_c1_start=[
  {set:'f_c1_start'},
  {if:{var:'chapter',lt:1},then:[{chapter:1}]},
  {js:G=>{G.state.vars.c1_b0=G.state.battles;}},
  mi('まずはヤラレ村じゃ。\n南の関所へ抜けるには\n楽屋洞を通らねばならん。'),
  ho('村はすぐ西でございます。\n雪にはお気をつけて。'),
  th('（ワールドマップ……\n懐かしい感じの見下ろし型\nだな）'),
];
E.ev_c1_narr_lie=[
  {set:'f_c1_narr_lie'},
  sh('今の、ゴブリン……\nさっきのポッコの仲間？'),
  mi('うむ。野に出て旅人を襲うのが\nやられ役の「出番」じゃ。\n遠慮はいらんぞ。'),
  {c1_narr:'魔王軍の魔物たちは、\n長きにわたり人々を\n苦しめてきた。'},
  sh('……今の誰？','shiori_surprise'),
  mi('ん？ 何がじゃ？'),
  th('（今、誰か喋ったよな……\nしかも、なんか嘘っぽい\nこと言ってた）'),
];
E.ev_c1_block_pass=[th('（峠道は 深い雪で 埋まっている……。\n南へ抜けるには、楽屋洞を\n通るしかなさそうだ）'),back];
E.ev_c1_block_snow=[th('（雪が深くて、\nこれ以上は 進めない……）'),back];
E.ev_c1_block_river=[th('（この先は 大河の流れが 速い……。\n渡し場を 探そう）'),back];
/* map fix: the 楽屋洞 north mouth (42,11) is walled in by mountains in the generated layout; open the tile below it */
for(const id of ['world_main','world_main_c5','world_white','world_recolor']){const m=D.maps[id];if(!m||!m.rows||!m.rows[12])continue;
  const r=m.rows[12];if(r[42]==='^'&&m.rows[11]&&m.rows[11][42]==='C'){const ch=(m.rows[13]&&m.rows[13][42]!=='^'&&m.rows[13][42])||'.';m.rows[12]=r.slice(0,42)+ch+r.slice(43);}}
GAME.patchMap('world_main',{
  onEnter:[{event:'ev_c1_start',if:{all:['f_p_done','!f_c1_start']}}],
  triggers:[
    {id:'c1_pass',x:31,y:14,on:'step',if:{all:[ch1,'!f_c1_gama']},event:'ev_c1_block_pass'},
    ...[[4,2],[30,1],[32,1],[51,10]].map(([x,w])=>({id:'c1_snow'+x,x,y:15,w,on:'step',if:{all:[{var:'chapter',lte:1},'!f_c1_checkpoint']},event:'ev_c1_block_snow'})),
    {id:'c1_river',x:7,y:23,w:9,on:'step',if:{var:'chapter',lte:1},event:'ev_c1_block_river'},
    {id:'c1_narr',x:0,y:0,w:64,h:48,on:'step',if:{all:['f_c1_start','!f_c1_narr_lie',()=>G.state.battles>(G.state.vars.c1_b0||0)]},event:'ev_c1_narr_lie'},
  ],
});

/* =====================================================================================
   魔王城（第1章：1Fホールのみ）
   ===================================================================================== */
E.ev_c1_demon_goblin=[stage3([N('ゴブリン劇団員','tr_goblin')('魔王様、いってらっしゃい！')],
  [N('ゴブリン劇団員','tr_goblin')('役札戻ったって！')],
  [N('ゴブリン劇団員','tr_goblin')('捕まってないのに処刑……\n人間の芝居は雑だなあ')])];
E.ev_c1_demon_slime=[stage3([N('スライム劇団員','tr_slime')('ぷるぷる。お城の お留守番は\nまかせてね！')],
  [N('スライム劇団員','tr_slime')('ぷるぷる。役札って\nおいしいの？')],
  [N('スライム劇団員','tr_slime')('ぷるぷる。魔王様の にせもの？\nぼくのほうが うまく 化けられるよ')])];
E.ev_c1_demon_skeleton=[stage3([N('ガイコツ劇団員','tr_skeleton')('ホネスト様の お部屋の掃除は\n私が。……骨の折れる\n仕事ですが')],
  [N('ガイコツ劇団員','tr_skeleton')('楽屋洞が 開いたそうですね。\nさすがは 魔王様')],
  [N('ガイコツ劇団員','tr_skeleton')('処刑ですって？\n魔王様は ここに いらっしゃるのに')])];
E.ev_c1_demon_gate=[N('見送りの劇団員','tr_goblin')('いってらっしゃいませ！\n雪道に 気をつけて！')];
E.ev_c1_demon_stairs=[th('（今は 旅の途中だ。\n上の階は 後回しにしよう）'),back];
GAME.patchMap('demon_1f',{
  variants:{goblin1:[{if:ch1,talk:'ev_c1_demon_goblin'}],slime1:[{if:ch1,talk:'ev_c1_demon_slime'}],skeleton1:[{if:ch1,talk:'ev_c1_demon_skeleton'}]},
  triggers:[{id:'c1_st2',x:32,y:19,w:2,on:'step',if:ch1,event:'ev_c1_demon_stairs'},{id:'c1_stb',x:2,y:19,w:2,on:'step',if:ch1,event:'ev_c1_demon_stairs'}],
});
for(const w of D.maps.demon_1f.warps||[])if(w.to==='demon_2f'||w.to==='demon_b1'){const c={var:'chapter',ne:1};w.if=w.if?{all:[w.if,c]}:c;}
GAME.patchMap('demon_gate',{variants:{gate_goblin:[{if:ch1,talk:'ev_c1_demon_gate'}]}});

/* =====================================================================================
   C1-02 ヤラレ村到着
   ===================================================================================== */
E.ev_c1_yarare_arrive=[
  {set:'f_c1_yarare'},
  {spawn:{id:'c1_kida',sprite:'goblin_kid',x:14,y:22,dir:'right'}},{spawn:{id:'c1_kidb',sprite:'goblin_kid',x:16,y:22,dir:'left'}},
  {move:'player',path:'U2',face:'up'},
  {emote:'c1_kida',icon:'!'},
  {say:'やられたー！\n……つぎ、おまえ勇者な！',who:'村のゴブリン（子）',face:'goblin_kid'},
  {move:'c1_kida',path:'L3U3',wait:false,speed:5},{move:'c1_kidb',path:'R3U3',speed:5},
  ...rm('c1_kida','c1_kidb'),
  sh('平和だな……。'),
  ...spawnParty(14,24,'up',16,24,'up'),
  mi('ここは余の劇団員たちの村。\n舞台を降りた魔物たちが\n暮らしておる。','mirka_smile'),
  {emote:'dossun',icon:'!'},
  {move:'dossun',path:'to 15,22',speed:6,face:'down'},
  DOSSUN('魔王様！ 大変だ！\n王国の兵隊が楽屋洞を\n占拠しやがった！'),
  DOSSUN('南の公演に行く連中が\n出番に行けねえ！\n組合として抗議する！'),
  mi('楽屋洞を？\nあそこには役碑が――','mirka_surprise'),
  ho('第一幕の役札が\n保管されております。'),
  sh('役札？'),
  ho('役札に触れれば、\n新しい役……「ロール」を\n演じられるようになります。'),
  ho('詳しくは村の役者学校で。\nホータイ先生の授業は\nわかりやすいですよ。','honest_smile'),
  {set:'f_c1_arrive'},
  {move:'dossun',path:'to 8,9',wait:false},
  ...unParty,
  {c1_goal:'楽屋洞の兵士を追い払う'},
];
/* village NPCs */
E.ev_c1_yarare_dossun=[stage3([DOSSUN('組合として抗議する！')],[DOSSUN('さすが魔王様だ！\n出番が戻ったぜ')],[DOSSUN('公開処刑？ 魔王様の代役なら\n組合を通せってんだ')])];
E.ev_c1_union_board=[{if:'f_c1_gama',then:[{say:'【組合の掲示板】\n本日の出番：\n峠道 栞狩り兵の追い返し（臨時）'}],else:[{say:'【組合の掲示板】\n本日の出番：\n雪原東 ゴブリン三等兵×20'}]}];
E.ev_c1_yarare_zombie=[{if:'f_c1_broadcast',then:[N('洗濯屋の客','tr_zombie')('魔王様、捕まったの？\n違う？ よかったぁ')],else:[N('洗濯屋の客','tr_zombie')('包帯、真っ白に\nしてもらうんだ')]}];
E.ev_c1_yarare_kid=[stage3([N('ゴブリンの子','goblin_kid')('おまえ勇者な！')],[N('ゴブリンの子','goblin_kid')('つぎはおれが勇者！')],[N('ゴブリンの子','goblin_kid')('勇者ってさ、ほんとはいいやつ？\nわるいやつ？')])];
E.ev_c1_yarare_pururu=[stage3([PURURU('勇者になりたい！')],[PURURU('ぼくも洞窟行きたかった！')],[PURURU('王都行くの？ いいなあ！','pururu_smile')])];
E.ev_c1_yarare_orc=[stage3([N('オークの村人','tr_orc')('出番がないと 体が なまるぜ。\n楽屋洞さえ 通れりゃなあ')],
  [N('オークの村人','tr_orc')('出番が戻ったぜ！\nさっそく やられに 行ってくる！')],
  [N('オークの村人','tr_orc')('魔王様が 処刑？\n……その台本、だれが 書いたんだ')])];
E.ev_c1_yarare_mummy=[stage3([N('ミイラの村人','tr_mummy')('包帯は 毎朝 スラ子さんの店で\n洗ってもらうのさ。\nやられ役は 身だしなみが 大事')],
  [N('ミイラの村人','tr_mummy')('役碑が 無事で よかった。\nあれは 一座の 宝だからねえ')],
  [N('ミイラの村人','tr_mummy')('映し鏡の 放送？ 村には\n鏡がないから 見てないよ')])];
E.ev_c1_yarare_bat=[stage3([N('コウモリの子','tr_bat')('キィキィ！ 雪原で 旅人を\nおどかすのが ぼくの 出番！')],
  [N('コウモリの子','tr_bat')('キィ！ 魔王様、\n洞窟の ガマ親分を\nやっつけたって ほんと？')],
  [N('コウモリの子','tr_bat')('キィ！ 魔王様、\n本物だよね？')])];
E.ev_c1_union_clerk=[stage3([N('組合の受付ゴブリン','tr_goblin')('やられ役組合へ ようこそ。\n楽屋洞が 通れないので、\n出番の振り替えで 大忙しです')],
  [N('組合の受付ゴブリン','tr_goblin')('出番表、書き直しです！\n峠道に 臨時の出番が\n入りましたので')],
  [N('組合の受付ゴブリン','tr_goblin')('魔王様の 代役の申し込みが\n殺到してます。……処刑の')])];
E.ev_c1_union_m1=[stage3([N('組合員（オーク）','tr_orc')('出番が なきゃ ギャラも\n出ねえ。王国の兵隊め……')],
  [N('組合員（オーク）','tr_orc')('楽屋洞が 開いた！\nこれで 今月の ギャラも 安心だ')],
  [N('組合員（オーク）','tr_orc')('凱旋祭？ 人間の祭りの\n出番は 組合に 来てねえぞ')])];
E.ev_c1_union_m2=[N('組合員（ミイラ）','tr_mummy')('組合規約 第三条。\n「やられたら、必ず\n起き上がること」')];
GAME.patchMap('yarare',{
  onEnter:[{event:'ev_c1_yarare_arrive',if:'!f_c1_yarare'}],
  variants:{
    dossun:[{if:ch1,talk:'ev_c1_yarare_dossun'}],
    thomas:[{if:ch1,talk:'ev_c1_thomas'},{if:{all:[ch1,'f_c1_thomas']},hidden:true}],
    goblin_kid:[{if:ch1,talk:'ev_c1_yarare_kid'}],
    zombie_client:[{if:ch1,talk:'ev_c1_yarare_zombie'}],
    pururu:[{if:ch1,talk:'ev_c1_yarare_pururu'},{if:{all:[ch1,'!f_s5_1']},hidden:true}],
    orc_walker:[{if:ch1,talk:'ev_c1_yarare_orc'}],
    mummy_walker:[{if:ch1,talk:'ev_c1_yarare_mummy'}],
    bat_kid:[{if:ch1,talk:'ev_c1_yarare_bat'}],
  },
  npcs:[{id:'c1_bm',sprite:'savepoint',x:15,y:12,dir:'down',static:true,noTurn:true,talk:'ev_c1_yarare_bm',if:{var:'chapter',gte:1,lte:5}}],
});
E.ev_yarare_board=[{call:'ev_c1_union_board'}];
E.ev_yarare_union_board=[{call:'ev_c1_union_board'}];
E.ev_c1_yarare_bm=[{say:'村の栞だ。劇団員たちが\n色とりどりのリボンで\n飾っている。'},{saveMenu:true}];
E.ev_yarare_bookmark=[{call:'ev_c1_yarare_bm'}];
GAME.patchMap('yarare_union',{variants:{clerk:[{if:ch1,talk:'ev_c1_union_clerk'}],member1:[{if:ch1,talk:'ev_c1_union_m1'}],member2:[{if:ch1,talk:'ev_c1_union_m2'}]}});

/* ---------------- C1-04 トマス爺さん ---------------- */
const THOMAS_FIRST=[
  THOMAS('おお、おぬし。\n前にも来たのう。'),
  sh('え？ 初めてですけど。','shiori_surprise'),
  THOMAS('いやいや、来た来た。\n百回くらい来た。'),
  sh('百回は来てない。'),
  THOMAS('そうかのう。\n……まあよい。栞は\n大事にするんじゃぞ。'),
];
E.ev_c1_thomas=[...THOMAS_FIRST,{move:'self',path:'D4',speed:2.5},{set:'f_c1_thomas'},{remove:'thomas',persist:false}];

/* ---------------- C1-03 役者学校 ---------------- */
const SCHOOL_TUT={c1_tut:[
  {title:'ロール',icon:'role',text:'人には 生まれつきの「役（ロール）」がある。\n役札に触れると、代役として 別のロールを 演じられる。\nメニューの「ロール」から いつでも 役替えができる（戦闘中は不可）。'},
  {title:'稽古点（JP）',icon:'jp',text:'戦闘に勝つと 稽古点が たまる。\n稽古点は いま演じている ロールに入り、\n一定量で 技を ひとつ 身につける。'},
  {title:'自由枠',icon:'slot',text:'身についた技は 自由枠に セットすれば、\n別のロールを 演じていても 使える。\nメニューの「アビリティ」から セットしよう。\n役のない エキストラは、自由枠が 4つ。'},
],head:'役者学校'};
E.ev_c1_hotai=[{if:'!f_c1_school',then:[
    HOTAI('よいかね。人には誰しも\n生まれつきの「役」がある。'),
    HOTAI('じゃが役札に触れれば、\n代役として別の役も\n演じられる。'),
    HOTAI('演じて稽古を積めば技が身に\nつく。身についた技は、別の\n役を演じても使えるのじゃ。'),
    HOTAI('……おや、そこの君は\n役が書いておらんのう。'),
    sh('モブなんで。'),
    HOTAI('ほっほ。役のない者は、\nどんな役でも抱えられる。\n羨ましいのう。'),
    SCHOOL_TUT,
    {set:'f_c1_school'},
    {give:'i_jpbook'},
  ],else:[
    stage3([HOTAI('ほっほ。授業は 何度でも\n聞いてよいのじゃぞ。')],[HOTAI('役札が戻ったか。よい稽古を')],[HOTAI('赤い字か……昔、王家の筆が\n同じ色じゃったのう')]),
    {choice:'もう一度 授業を 聞くかね？',who:'ホータイ先生',face:'hotai',options:['聞く','やめておく'],cancel:1,then:[[SCHOOL_TUT],[]]},
  ]}];
E.ev_c1_student1=[{if:'f_c1_gama',then:[N('生徒ゴブリン','tr_goblin')('役札が 戻ったって！\n先生、今日は 機嫌がいいんだ')],else:[N('生徒ゴブリン','tr_goblin')('先生の授業、眠くなるんだよなあ。\n……「やられ方の基本」は\n得意なんだけど')]}];
E.ev_c1_student2=[N('生徒スライム','tr_slime')('ぷるぷる。「③起き上がる」が\nいちばん むずかしいの')];
E.ev_yarare_school_blackboard=[{say:'黒板に 書いてある。\n「やられ方の基本：\n①叫ぶ ②倒れる ③起き上がる」'}];
E.ev_yarare_book_yarare=[{say:'『やられ方入門』\n「倒れる時は、観客に\n顔を向けること」'}];
GAME.patchMap('yarare_school',{variants:{hotai:[{if:ch1,talk:'ev_c1_hotai'}],student1:[{if:ch1,talk:'ev_c1_student1'}],student2:[{if:ch1,talk:'ev_c1_student2'}]}});

/* ---------------- C1-05 S5 プルル（スライム洗濯屋） ---------------- */
E.ev_c1_s5=[
  PURURU('ねえねえ！ 魔王様の新しい\n劇団員でしょ？\nぼく、勇者になりたいんだ！'),
  SURAKO('またそんなこと言って！\nスライムはやられ役って\n千年前から決まってるの！'),
  PURURU('やだ！ ぼくは勇者になって\n「ここは通さない！」って\n言うんだ！'),
  th('（それ、ポッコも\n言ってたな……）'),
  {choice:null,options:['夢は大事だよ','お母さんの言う通りかも'],then:[
    [PURURU('でしょ！','pururu_smile'),SURAKO('もう、甘やかさないでちょうだい')],
    [PURURU('ぶー！','pururu_sad'),SURAKO('あら、話が分かるわね。\nお茶でもどう？'),{set:'f_s5_mom'}]]},
  SURAKO('……台所の古い本、あげるわ。\n死んだ亭主の推敲メモよ'),
  {give:'k_hiden4'},
  {set:'f_s5_1'},
  {remove:'c1_pururu_in',persist:false},
];
E.ev_c1_surako=[{if:'!f_s5_1',then:[{call:'ev_c1_s5'}],else:[
  {if:'f_c1_broadcast',then:[SURAKO('魔王様が 捕まったって 噂だけど……\nここに いらっしゃるわよねえ？')],
   else:[{if:'f_s5_mom',then:[SURAKO('お茶、もう一杯 いかが？\nうちの子にも あなたくらい\n分別があればねえ')],else:[SURAKO('プルルったら、また 外で\n勇者ごっこよ。……誰に\n似たのかしらねえ')]}]}]}];
E.ev_yarare_laundry_kitchen_book=[{if:'f_s5_1',then:[{say:'台所だ。鍋で 何かが\nぐつぐつ 煮えている。'}],else:[{say:'台所だ。古い本が 積んである。\n……勝手に読むのは\nやめておこう。'}]}];
GAME.patchMap('yarare_laundry',{
  variants:{surako:[{if:ch1,talk:'ev_c1_surako'}]},
  npcs:[{id:'c1_pururu_in',sprite:'pururu',x:6,y:5,dir:'down',talk:'ev_c1_s5',if:{all:[ch1,'!f_s5_1']}}],
});

/* ---------------- C1-06 S1 ポッコ（ゴブリン長屋） ---------------- */
E.ev_c1_pokko=[{if:'!f_s1_1',then:[
    POKKO('あ、'+PL+'さん！\n見てください、これ。','pokko_smile'),
    {c1_pic:'kakizome'},
    POKKO('おれ、やられ役になって\n十二年。台詞は\n「ぐわー」だけです。'),
    POKKO('いつか王都の大劇場で、\nちゃんとした台詞のある役を\nやるのが夢なんです。'),
    mi('……王都の大劇場か。\n人間の劇場じゃぞ。\n魔物は入れん。'),
    POKKO('わかってます。\nへへっ……夢ですから。','pokko_smile'),
    {set:'f_s1_1'},
  ],else:[stage3([POKKO('へへっ……今日も\n「ぐわー」の 稽古です')],
    [POKKO('楽屋洞が 開いたから、\n明日から また「ぐわー」の\n出番です。へへっ','pokko_smile')],
    [POKKO('王都の凱旋祭……\n大劇場でも、お芝居を\nやるのかなあ')])]}];
E.ev_yarare_longhouse_kakizome=[{c1_pic:'kakizome'},th('（「台詞がほしい」……か）')];
E.ev_c1_goblin_mom=[stage3([N('ゴブリンのおかみさん','tr_goblin')('うちのポッコ、毎晩\n台詞の稽古してるのよ。\n「ぐわー」しかないのにねえ')],
  [N('ゴブリンのおかみさん','tr_goblin')('楽屋洞を 取り返して くれたんだって？\nポッコが 大喜びでねえ')],
  [N('ゴブリンのおかみさん','tr_goblin')('魔王様が 処刑なんて……\n人間の 考えることは\nわからないねえ')])];
GAME.patchMap('yarare_longhouse',{variants:{pokko:[{if:ch1,talk:'ev_c1_pokko'}],goblin_mom:[{if:ch1,talk:'ev_c1_goblin_mom'}]}});

/* ---------------- C1-07 S7 カナヅチの推敲屋 ---------------- */
const FORGE_TUT={c1_tut:[
  {title:'強化',icon:'forge',text:'推敲師は 武具の「銘」を 槌と羽ペンで 書き直す職人。\n推敲砥と リーフで 武具を 強化できる。\n段階は 初稿→二稿→三稿→四稿→五稿→決定稿。\nカナヅチの店では +2 まで。'},
  {title:'銘入れ',icon:'imbue',text:'モンスターの 落とす素材は「言葉の残りカス」。\n銘に混ぜると、武具に 属性や 特性が 宿る。\n銘入れは カンナの里の 親方の技だ。'},
  {title:'連綴',icon:'link',text:'綴穴を 糸で綴じると、二つの綴石が 一つの文になる。\n「全の添石」と「炎の語石」なら「全てを・焼く」。\n穴の追加や 連綴は、腕のいい推敲師に 頼もう。'},
],head:'推敲'};
E.ev_c1_kanazuchi=[{if:'!f_s7_1',then:[
    KANA('いらっしゃい。推敲二稿までなら\nうちでやれるよ。'),
    KANA('本格的にやるなら、東の山の\nカンナの里の親方に頼みな。\nグスタフって頑固ジジイだ。'),
    KANA('弟子が逃げたって、\n最近は機嫌が悪いらしいけど。'),
    {set:'f_s7_1'},
    FORGE_TUT,
  ]},{forge:'forge_kanazuchi'}];
GAME.patchMap('yarare_forge',{npc:{kanazuchi:{talk:'ev_c1_kanazuchi'}}});
E.ev_yarare_forge_kanazuchi=[{call:'ev_c1_kanazuchi'}];

/* =====================================================================================
   C1-08 楽屋洞
   ===================================================================================== */
E.ev_c1_gakuya_guard=[
  {face:'player',dir:'up'},
  SOLD('こ、ここは王国軍が占拠した！\n魔物は通さ……うわあ、\n本物の魔王だ！'),
  {battle:['e12','e12'],noFlee:true,bg:'cave',win:[SOLD('ひ、ひいい！\n本物には かなわない！'),{set:'f_c1_guards'}]},
];
E.ev_c1_gakuya_slime=[{if:'f_c1_guards',then:[N('栞を守る村人','tr_slime')('ぷるぷる。兵隊さん、\n逃げてったね！ 栞は\nぼくが 守ってるよ')],
  else:[N('栞を守る村人','tr_slime')('ぷるぷる。兵隊さんが 奥へ\n通してくれないの。\n栞だけは ぼくが 守ってるよ')]}];
E.ev_c1_b1_talk=[
  ho('ここは昔、劇団の衣装部屋\nでした。勇者役の衣装も\nございますよ。'),
  sh('勇者役？'),
  mi('勇者が来ない年は、\n劇団員が勇者役をやって\n芝居を回しておったのじゃ。'),
  mi('……千年、ずっとな。','mirka_sad'),
];
GAME.patchMap('gakuya_b1',{
  npcs:[{id:'c1_sold1',sprite:'soldier',x:11,y:14,dir:'down',talk:'ev_c1_gakuya_guard',if:{all:['!f_c1_guards',{var:'chapter',lte:1}]}},
        {id:'c1_sold2',sprite:'soldier',x:13,y:14,dir:'down',talk:'ev_c1_gakuya_guard',if:{all:['!f_c1_guards',{var:'chapter',lte:1}]}}],
  triggers:[{id:'c1_guard',x:12,y:14,on:'step',if:{all:['!f_c1_guards',{var:'chapter',lte:1}]},event:'ev_c1_gakuya_guard'},
            {id:'c1_b1talk',x:2,y:9,w:20,on:'step',once:'f_c1_b1_talk',if:{var:'chapter',lte:1},event:'ev_c1_b1_talk'}],
  variants:{guard_slime:[{if:ch1,talk:'ev_c1_gakuya_slime'}]},
});
E.ev_gakuya_b1_guard_slime=[{call:'ev_c1_gakuya_slime'}];
/* B2: three 迫り switches raise the lift to the inner room */
const seri=n=>[{if:'f_c1_seri'+n,then:[{say:'カチッ……。\nこのスイッチは もう 踏んである。'}],else:[
  {set:'f_c1_seri'+n},{sfx:'equip'},{shake:.3,power:3},
  {js:G=>{G.state.vars.c1_seri=[1,2,3].filter(i=>G.state.flags['f_c1_seri'+i]).length;}},
  {say:'迫りのスイッチを 踏んだ！（{var:c1_seri}/3）\nどこかで 歯車の 回る音がする。'},
  {if:{all:['f_c1_seri1','f_c1_seri2','f_c1_seri3']},then:[{sfx:'quake'},{shake:1,power:5},
    {say:'ゴゴゴゴ……！\nオーケストラピットの 迫りが\nせり上がった！'},{set:'f_c1_bridge'}]}]}];
E.ev_gakuya_b2_switch1=seri(1);E.ev_gakuya_b2_switch2=seri(2);E.ev_gakuya_b2_switch3=seri(3);
E.ev_gakuya_b2_pit_gate=[{say:'迫りが 下がっていて、\n奥へ 進めない。\nどこかに 迫りの スイッチが あるはずだ。'},back];
E.ev_c1_bm_feel=[th('（栞に触ると、なんか……\n帰ってきた気がする）')];
GAME.patchMap('gakuya_b2',{saves:[{x:23,y:13}],triggers:[{id:'c1_bmfeel',x:23,y:13,on:'step',once:'f_c1_bm_feel',event:'ev_c1_bm_feel'}]});

/* =====================================================================================
   C1-09 ガマ親分
   ===================================================================================== */
E.ev_c1_gama=[
  {move:'player',path:'to 6,8',face:'up'},
  ...spawnParty(5,8,'up',7,8,'up'),
  {shake:.4,power:4},
  GAMA('ゲコ……本番五分前！\n本番五分前だぁ！\n部外者は出ていけぇ！'),
  mi('ガマ親分！ 余じゃ！\n魔王じゃ！','mirka_angry'),
  GAMA('ゲコォ……魔王……？\n知らん……！　台本に\nそんな役は無い……！'),
  ho('背中の赤い字……\n大道具の魔像と同じです。','honest_serious'),
  sh('誰かが中身を書き換えてる\nってことか……！','shiori_serious'),
  {battle:'gb_b03',events:[
    {when:{enemyHpBelow:100,enemy:'b03b'},do:[{say:'背中から何か出た！\nあっちが本体か！',who:'@shiori',face:'shiori_surprise',pos:'top'}]},
    {when:{enemyDead:'b03b',cond:()=>{const g=G.battle.B&&G.battle.B.enemies.find(e=>e.id==='b03');return !!g&&g.hp>0;}},do:[
      {say:'……はっ、わしは何を',who:'ガマ親分',pos:'top'},
      {js:G=>{const g=G.battle.B.enemies.find(e=>e.id==='b03');if(g){g.st.def=Math.round(g.st.def*.7);delete g.status.berserk;}}},
      {battleMsg:'ガマ親分の 防御が 下がった！'}]},
  ]},
  GAMA('ゲ、ゲコ……？\nわしは何を……\nおお、魔王様！'),
  GAMA('赤い小鬼が背中に飛び乗って\nきて……それから、何も\n覚えとりませんで。'),
  mi('赤い小鬼……赤字じゃな。','mirka_serious'),
  GAMA('お詫びに、役札を。\n魔王様のお連れなら、\n役碑も喜びましょう。'),
  {sfx:'holy'},{flash:'#fff8c0',time:.5},{emote:'stele',icon:'!'},
  {c1_cards:true},
  {give:'k_yakufuda1'},
  {unlockJob:['swordsman','guardian','priest','curser','thief'],silent:true},
  {c1_tut:[{title:'新しいロール',icon:'role',text:'剣士・守り手・祈祷師・呪言師・怪盗\n\n新しいロールを演じられるようになりました！\nメニュー『ロール』から代役を立てられます'}],head:'システム'},
  sh('これで、ジョブチェンジ\n解禁か。'),
  mi('ジョ……なんじゃそれは。\n「代役」と言え、代役と。','mirka_pout'),
  {set:['f_c1_gakuya','f_c1_gama']},
  ...unParty,
  {c1_goal:'南口を抜け、北の関所へ',silent:true},
];
E.ev_c1_gama_after=[GAMA('ゲコ。楽屋番として、\n役碑は わしが お守りしますぞ。\n南口は 開いておりますでな')];
E.ev_c1_stele=[{if:'f_c1_gama',then:[{say:'役碑は 静かに 光っている。'}],else:[{say:'大きな石碑だ。\n色とりどりの札が 挟まっている……'}]}];
GAME.patchMap('gakuya_core',{
  npc:{gama_boss:{sprite:'c1_gama_field',scale:.5,y:5,talk:'ev_c1_gama_after',if:{var:'chapter',lte:5}},stele:{sprite:'c1_stele',talk:'ev_c1_stele'}},
});
E.ev_gakuya_core_gama_boss=[{call:'ev_c1_gama_after'}];
E.ev_gakuya_core_stele=[{call:'ev_c1_stele'}];

/* =====================================================================================
   C1-10 北の関所（変装）
   ===================================================================================== */
E.ev_c1_cp_choice=[
  {choice:'魔王様は何に\n化けられますか？',who:'@honest',options:['村娘','旅の芸人',{text:'鎧の中身',if:'!f_c1_armor'}],var:'c1_dis',then:[[],[],[
    mi(PL+'の鎧の中に入る！','mirka_smug'),
    sh('入れるか！','shiori_angry'),
    {set:'f_c1_armor'},
    {call:'ev_c1_cp_choice'},
  ]]},
];
E.ev_c1_checkpoint=[
  {move:'player',path:'to 7,3',face:'down'},
  ...spawnParty(6,3,'right',8,3,'left'),
  ho('魔王様の角と、わたくしの\n骨は、いささか目立ちます。\n変装いたしましょう。'),
  {give:'k_disguise'},
  {unset:'f_c1_armor'},
  {call:'ev_c1_cp_choice'},
  {move:'player',path:'D2',face:'down'},{move:'c1_mi',path:'D2',face:'down',wait:false},{move:'c1_ho',path:'D2',face:'down'},
  {face:'soldier1',dir:'right'},{face:'soldier2',dir:'left'},
  {switch:'c1_dis',cases:{
    0:[{sprite:'mirka_disguise',who:'c1_mi'},{emote:'soldier1',icon:'?'},
       SOLD('……角、出てない？'),mi('お、おしゃれじゃ！','mirka_disguise_surprise'),SOLD('最近の流行りは分からんなあ……\n通ってよし')],
    1:[SOLD('芸人？ じゃあ何かやってみろ'),
       {sprite:'mirka_laugh',who:'c1_mi'},
       mi('ふははははは！ 余は暗黒魔王\nヴァルゴルドなるぞ！','mirka_laugh'),
       {emote:'soldier1',icon:'!'},
       SOLD('……うまい！ 本物みたいだ！\n通ってよし！'),
       {sprite:'mirka',who:'c1_mi'},
       th('（本物だからな）')],
  }},
  {face:'soldier2',dir:'up'},
  SOLD('そっちのあんたは？'),
  ho('ものすごく痩せた\n紳士でございます。'),
  SOLD('……確かにすごく痩せてるな。\nちゃんと食ってるか？'),
  ho('骨身を惜しまず働いて\nおりますので。'),
  SOLD('大変だな……通っていいぞ。'),
  SOLD('お前は……ああ、うちの兵士か。\nご苦労さん。'),
  th('（モブ、便利だな）'),
  {set:'f_c1_checkpoint'},
  ...unParty,
  {face:'soldier1',dir:'right'},{face:'soldier2',dir:'left'},
  {c1_goal:'南のミトラ村へ',silent:true},
];
E.ev_c1_cp_soldier1=[SOLD('通ってよし、と言ったろう？\n最近は 栞狩りで\nどこも ぴりぴりしててな')];
E.ev_c1_cp_soldier2=[SOLD('南の ミトラ村に、\n栞狩り隊が 向かったらしい。\n物騒な ご時世だねえ')];
E.ev_c1_cp_captain=[N('関所の隊長','soldier')('関所の隊長だ。\n勅令が 出てからというもの、\n書類仕事が 山積みでな……')];
GAME.patchMap('checkpoint',{
  remove:{triggers:['gate']},
  triggers:[{id:'c1_gate',x:1,y:5,w:14,on:'step',if:{all:['!f_c1_checkpoint',{var:'chapter',lte:1}]},event:'ev_c1_checkpoint'}],
  variants:{soldier1:[{if:ch1,talk:'ev_c1_cp_soldier1'}],soldier2:[{if:ch1,talk:'ev_c1_cp_soldier2'}],captain:[{if:ch1,talk:'ev_c1_cp_captain'}]},
});

/* =====================================================================================
   C1-11 ミトラ村到着 / 村人
   ===================================================================================== */
E.ev_c1_mitra_arrive=[
  {set:'f_c1_mitra'},
  {spawn:{id:'c1_v1',sprite:'townman',x:12,y:19,dir:'right'}},{spawn:{id:'c1_v2',sprite:'townwoman',x:13,y:19,dir:'left'}},
  {spawn:{id:'c1_v3',sprite:'farmer',x:17,y:18,dir:'left'}},
  {move:'player',path:'U2',face:'up'},
  {emote:'c1_v1',icon:'…',wait:false},{emote:'c1_v2',icon:'…',wait:false},{emote:'c1_v3',icon:'?'},
  {spawn:{id:'c1_johan',sprite:'johan',x:15,y:17,dir:'down'}},
  {move:'c1_johan',path:'D2',face:'left'},
  {face:'player',dir:'right'},
  JOHAN('旅の方ですか。今日は\n騒がしくてすみません。\n王都から兵隊が来るそうで。'),
  JOHAN('栞を折りに来るんです。\nこの村の栞は、百年、\n村を見守ってきたのに。'),
  th('（栞狩り……もう始まって\nるのか）','shiori_serious'),
  {move:'c1_johan',path:'U3',wait:false},{move:'c1_v1',path:'L2',wait:false},{move:'c1_v3',path:'R3'},
  ...rm('c1_johan','c1_v1','c1_v2','c1_v3'),
  {c1_goal:'ミトラ村で 宿に泊まるか、広場の栞を 調べる',silent:true},
];
/* 広場の栞（オブジェクト）: C1-12 trigger "広場の栞に触れる" */
E.ev_c1_mitra_bm=[{if:{all:['f_c1_mitra','!f_c1_bertrand']},then:[{say:'村の栞だ。カボチャのランタンと\n花で 飾られている。'},{call:'ev_c1_hunters'}],else:[
  {if:'f_c1_save_cracked',then:[{say:'ヒビの入った 村の栞。\n……それでも、まだ 灯っている。'}],else:[{say:'村の栞だ。カボチャのランタンと\n花で 飾られている。'}]},
  {saveMenu:true}]}];
E.ev_mitra_bookmark=[{call:'ev_c1_mitra_bm'}];
E.ev_c1_pepo=[{if:{all:['f_c1_broadcast','!f_c1_pepo_bread']},then:[N('カボチャ農家ペポ','pepo')('兵隊を追い払ってくれた礼だ、\n持ってきな'),{give:'i_bread',n:3},{set:'f_c1_pepo_bread'}],
  else:[N('カボチャ農家ペポ','pepo')('うちのカボチャは世界一さ')]}];
E.ev_c1_popo=[N('カボチャ農家ポポ','popo')('カボチャおばけ？ あれは\nうちの畑から逃げたやつだ')];
E.ev_c1_papa=[mstage([N('カボチャ農家パパ','papa')('ペポも ポポも わしの弟でな。\n三人で この畑を 守っとる')],
  [N('カボチャ農家パパ','papa')('栞を 守ってくれたそうじゃな。\n兄弟を 代表して 礼を言うぞ')],
  [N('カボチャ農家パパ','papa')('凱旋祭か……。王都へ\nカボチャを 売りに行くかのう')])];
E.ev_c1_mitra_thomas=[{if:'!f_c1_thomas',then:[...THOMAS_FIRST,{set:'f_c1_thomas'}],else:[
  {if:'f_c1_broadcast',then:[THOMAS('……はて、どなたじゃったかの')],else:[
    {if:'f_c1_save_cracked',then:[THOMAS('……ヒビかの？ わしの頭も\nヒビだらけじゃ')],else:[THOMAS('栞はいいのう。\n百回見てもいい')]}]}]}];
E.ev_c1_mitra_villager=[mstage([N('村の女性','townwoman')('王都から 兵隊が 来るって……\n栞を 折られたら、旅の人が\n迷子に なっちゃうわ')],
  [N('村の女性','townwoman')('栞を 守ってくれて\nありがとう！')],
  [N('村の女性','townwoman')('魔王が 捕まったなんて……\n本当なら、いいことなのよね？')])];
E.ev_c1_mitra_kid=[mstage([N('村の子供','kid_boy')('ぼく、栞にさわって\n「ここまで来た」って言うの\n好きなんだ！')],
  [N('村の子供','kid_boy')('兵隊、やっつけたの？\nかっこいい！')],
  [N('村の子供','kid_boy')('鏡の 勇者さま、見たよ！\nキラキラしてた！')])];
E.ev_c1_priest=[{if:'f_c1_broadcast',then:[N('神父','priest')('勇者様が魔王を……\n本当でしょうか')],else:[N('神父','priest')('栞は神様のしるし。\n折るなど……')]}];
E.ev_mitra_church_book=[{say:'『栞神さまのおはなし』\n「かみさまは わすれんぼうです\nでも たいせつなことは\nわすれません」'}];
E.ev_c1_johan=[mstage([JOHAN('栞狩り隊が 来たら……\nこの村は どうなるのか')],
  [{if:'f_c1_save_cracked',then:[JOHAN('ヒビは 入りましたが……\nこの栞は まだ 村を\n見守ってくれています')],else:[JOHAN('栞を 守っていただいて、\n本当に ありがとうございました')]}],
  [JOHAN('魔王が 捕まったとは……。\nしかし、あの兵隊たちを 見ると\n素直には 喜べません')])];
E.ev_mitra_tower=[{say:'見張り台だ。\nカボチャ畑が 一望できる。'}];
E.ev_mitra_timo_paintings=[{say:'壁一面に 絵が 飾ってある。\n村の 景色ばかりだ。'}];
/* S6 ティモ（広場の外れ） */
E.ev_c1_timo=[{if:'!f_s6_1',then:[
    {emote:'self',icon:'!'},
    TIMO('……あ。'),
    {say:'（ティモは スケッチブックを 隠した）'},
    sh('何描いてるの？'),
    TIMO('……旅の人。\n変な三人組だったから。'),
    {c1_pic:'sketch'},
    mi('変とはなんじゃ！\n……まあ、よく描けておる。','mirka_pout'),
    TIMO('……ありがと。','timo_smile'),
    {set:'f_s6_1'},
  ],else:[{if:'f_c1_broadcast',then:[TIMO('王都……行ってみたいな')],else:[TIMO('……描いてる。\nじゃま、しないでね')]}]}];
GAME.patchMap('mitra',{
  onEnter:[{event:'ev_c1_mitra_arrive',if:'!f_c1_mitra'},{event:'ev_c1_broadcast',if:{all:['f_c1_night','!f_c1_broadcast']}}],
  variants:{
    pepo:[{if:ch1,talk:'ev_c1_pepo'}],popo:[{if:ch1,talk:'ev_c1_popo'}],papa:[{if:ch1,talk:'ev_c1_papa'}],
    thomas:[{if:ch1,talk:'ev_c1_mitra_thomas'}],villager1:[{if:ch1,talk:'ev_c1_mitra_villager'}],kid1:[{if:ch1,talk:'ev_c1_mitra_kid'}],
  },
  npcs:[
    {id:'c1_bm',sprite:'savepoint',x:15,y:12,dir:'down',static:true,noTurn:true,talk:'ev_c1_mitra_bm',if:{all:[{var:'chapter',gte:1,lte:5},'!f_c1_save_cracked']}},
    {id:'c1_bm_cracked',sprite:'savepoint_cracked',x:15,y:12,dir:'down',static:true,noTurn:true,talk:'ev_c1_mitra_bm',if:{all:[{var:'chapter',gte:1,lte:5},'f_c1_save_cracked']}},
    {id:'c1_lantern1',sprite:'c1_lantern',x:14,y:11,static:true,noTurn:true,talk:[{say:'カボチャのランタンだ。\n栞を 照らしている。'}],if:{var:'chapter',gte:1,lte:5}},
    {id:'c1_lantern2',sprite:'c1_lantern',x:16,y:11,static:true,noTurn:true,talk:[{say:'カボチャのランタンだ。\n栞を 照らしている。'}],if:{var:'chapter',gte:1,lte:5}},
    {id:'c1_timo',sprite:'timo',x:26,y:14,dir:'left',talk:'ev_c1_timo',if:ch1},
    {id:'c1_mirror',sprite:'c1_mirror',x:11,y:13,dir:'down',static:true,noTurn:true,talk:[{say:'映し鏡だ。\n今は 何も 映っていない。'}],if:{all:[ch1,'f_c1_night']}},
  ],
});
GAME.patchMap('mitra_church',{variants:{priest:[{if:ch1,talk:'ev_c1_priest'}]}});
GAME.patchMap('mitra_chief',{variants:{johan:[{if:ch1,talk:'ev_c1_johan'}]}});
GAME.patchMap('mitra_timo',{variants:{timo:[{if:ch1,hidden:true}]}});

/* =====================================================================================
   ねむり亭（S4 ダリア / 宿泊で C1-12・C1-13 へ）
   ===================================================================================== */
E.ev_c1_dahlia_intro=[
  {set:'f_s4_1'},
  {move:'player',path:'to 4,4',face:'up'},
  DAHLIA('毎度！ ねむり亭へ\nようこそ！ 一泊20L、\n宿帳への記帳無料！','dahlia_smile'),
  DAHLIA('栞が折られても、うちの宿帳が\nあれば旅の記録は残せるよ。\nこれからは宿屋の時代さ！'),
  th('（商魂たくましい……）'),
  DAHLIA('いずれ王都にも支店を\n出すつもりさ。\n覚えといておくれ！','dahlia_smile'),
];
const sleep=[{gold:-20,silent:true},{fade:'out',time:.6},{stopMusic:true},{sfx:'inn'},{heal:'all',sfx:false},{wait:1.4}];
E.ev_c1_mitra_inn=[
  {if:'!f_s4_1',then:[{call:'ev_c1_dahlia_intro'}]},
  {if:'f_c1_broadcast',then:[DAHLIA('王都の凱旋祭か！ 稼ぎ時だね、\n支店を急がなきゃ！','dahlia_smile')]},
  {choice:'ひと晩 20L だよ。\n泊まっていくかい？',who:'ダリア',face:'dahlia',options:['泊まる','やめておく'],cancel:1,then:[[
    {if:{gold:20},else:[DAHLIA('おや、お代が 足りないね……。\nまた おいで'),{end:true}]},
    {if:{all:['f_c1_mitra','!f_c1_bertrand']},then:[...sleep,{call:'ev_c1_hunters_morning'},{end:true}]},
    {if:{all:['f_c1_bertrand','!f_c1_night']},then:[...sleep,{call:'ev_c1_night'},{end:true}]},
    ...sleep,{restoreMusic:true},{fade:'in',time:.6},
    DAHLIA('おはよう！ よく眠れたかい？\nいってらっしゃい！','dahlia_smile'),
    {choice:'冒険を 記録しますか？',options:['はい','いいえ'],cancel:1,then:[[{saveMenu:true}],[]]},
  ],[DAHLIA('またおいで！')]]},
];
E.ev_c1_inn_guest=[mstage([N('宿の客','townman')('王都から 兵隊が 来るんだって？\n宿で じっとしてるに 限るよ')],
  [N('宿の客','townman')('あの騒ぎ、窓から 見てたよ！\nあんたたち、強いんだなあ')],
  [N('宿の客','townman')('魔王が 捕まったって？\n……なんだか 出来すぎた\n話だねえ')])];
GAME.patchMap('mitra_inn',{
  onEnter:[{event:'ev_c1_dahlia_intro',if:{all:[ch1,'f_c1_mitra','!f_s4_1']}}],
  variants:{dahlia:[{if:ch1,talk:'ev_c1_mitra_inn'}],guest:[{if:ch1,talk:'ev_c1_inn_guest'}]},
});

/* =====================================================================================
   C1-12 栞狩り隊（B04）
   ===================================================================================== */
E.ev_c1_hunters_morning=[
  {warp:'mitra_inn',x:6,y:7,dir:'up',fade:false,enterEvents:false},
  {fade:'in',time:.5},
  {sfx:'c1_trumpet'},{wait:1.2},
  {say:'（パッパラパー！）\n……外から ラッパの音が 聞こえる！'},
  {warp:'mitra',x:15,y:15,dir:'down',enterEvents:false},
  {call:'ev_c1_hunters'},
];
/* hammer: every action advances the crack count (var c1_crack, 0..5) */
D.skills.c1_uchikomi={...D.skills.b_uchikomi,hit:200,effect:async(u,t,sk,B)=>{
  const st=G.state;if((st.vars.c1_crack|0)>=5)return;
  st.vars.c1_crack=(st.vars.c1_crack|0)+1;G.sfx('c1_crack');
  if(st.vars.c1_crack>=5){
    st.flags.f_c1_save_cracked=true;G.fx.flash('#fff',.3);
    await G.battle.message('村の栞に ヒビが 入った……！',1.2);
    const b=B.enemies.find(e=>e.id==='b04');
    if(b&&b.hp>0){b.st.atk=Math.round(b.st.atk*1.5);b.st.str=Math.round((b.st.str||0)*1.5);await G.ui.say({text:'任務達成！',who:b.name,face:'bertrand',pos:'top'});}
  }else await G.battle.message(`栞粉砕カウント ${st.vars.c1_crack}/5`,.8);
}};
D.enemies.b04b.ai=[{use:'c1_uchikomi'}];
/* B03 tuning for the ATB engine (SYSTEMS §17.2: 8–10 turns, ~20% party HP per turn at Lv8–9): slower toad, the red imp
   re-inks him every other turn. */
Object.assign(D.enemies.b03,{agi:15,atk:30,def:12});Object.assign(D.enemies.b03b,{atk:22,def:12,agi:14});
D.enemies.b03.ai=[{once:true,use:'b_gofun'},{chance:30,use:'b_shitamuchi'},{if:{turnEvery:3},use:'b_gamaabura'},{use:'attack'}];
D.enemies.b03b.ai=[{if:{turnEvery:2},use:'b_akaire_gama',target:'allAllies'},{use:'attack'}];
E.ev_c1_hunters=[
  {music:null},
  {fade:'out',time:.3},{place:true,x:15,y:15,dir:'down'},{fade:'in',time:.3},
  {sfx:'c1_trumpet'},
  ...spawnParty(14,15,'down',16,15,'down'),
  {spawn:{id:'c1_bert',sprite:'bertrand',x:15,y:22,dir:'up'}},{spawn:{id:'c1_hammer',sprite:'c1_hammer_field',scale:.45,x:15,y:23,dir:'up'}},
  {spawn:{id:'c1_hs1',sprite:'hunter',x:13,y:22,dir:'up'}},{spawn:{id:'c1_hs2',sprite:'hunter',x:17,y:23,dir:'up'}},
  {spawn:{id:'c1_jean',sprite:'jean',x:16,y:22,dir:'up'}},
  {music:'bgm22'},
  {move:'c1_hs1',path:'U4',wait:false},{move:'c1_hs2',path:'U4',wait:false},{move:'c1_jean',path:'U4',wait:false},{move:'c1_hammer',path:'U3',wait:false},
  {move:'c1_bert',path:'U4'},
  {wait:.3},
  BERT('グランデ王国栞狩り隊、\n隊長ベルトランである！\n規則により、栞を折る！'),
  {spawn:{id:'c1_johan',sprite:'johan',x:20,y:13,dir:'left'}},
  {move:'c1_johan',path:'L4D1',speed:6,face:'down'},
  JOHAN('お待ちください！\nこの栞は村の宝で――'),
  BERT('規則第一条！\n勅令は絶対である！'),
  {face:'c1_jean',dir:'left'},
  JEAN('（隊長……村の人たち、\n泣いてますよ……）','jean_sad'),
  {emote:'c1_bert',icon:'💢'},
  BERT('規則第四条！\n私語は慎め、ジャン！'),
  {face:'c1_jean',dir:'up'},
  JEAN('（……ミーナ、ぼくは何を\nやってるんだろう）','jean_sad'),
  {set:'f_s2_1'},
  {move:'player',path:'D1',face:'down'},
  sh('ちょっと待った。'),
  BERT('なんだ貴様は！\n……む、うちの兵士か？\n所属と階級を言え！'),
  sh('所属は……\nセーブポイント。'),
  {emote:'c1_bert',icon:'!'},
  BERT('規則にない所属だ！\n怪しい！'),
  {move:'c1_mi',path:'D1',face:'down'},
  mi('ええい、まどろっこしい！\n栞を折ると言うなら、\n余が相手じゃ！','mirka_angry'),
  BERT('規則第九条！\n抵抗する者は――\n排除する！'),
  {var:'c1_crack',set:0},{unset:'f_c1_save_cracked'},
  {battle:'gb_b04',endOn:{enemyHpBelow:20,enemy:'b04'},rewardsOnEnd:true,bg:'field',events:[
    {when:{start:true},do:[{c1_crackhud:true},{say:'ハンマー1号が栞を叩くと、\n栞にヒビが入ります\n（右上のカウント）',who:'システム',pos:'top'}]},
  ]},
  {c1_crackhud:false},
  {emote:'c1_bert',icon:'💢'},
  BERT('き、規則第十二条！\n負傷時は撤退！\n撤退するぅ！'),
  BERT('覚えておれ！ 規則に\n則って、必ずまた来る！'),
  {move:'c1_bert',path:'D6',speed:6,wait:false},{move:'c1_hammer',path:'D6',speed:5,wait:false},{move:'c1_hs1',path:'D6',speed:6,wait:false},{move:'c1_hs2',path:'D6',speed:6,wait:false},
  {move:'c1_jean',path:'D2',speed:5},
  {face:'c1_jean',dir:'up'},{wait:.4},
  {emote:'c1_jean',icon:'…'},
  {say:'（ジャンは 振り返り、\n村長に ぺこりと 頭を下げた）'},
  {move:'c1_jean',path:'D5',speed:6},
  ...rm('c1_bert','c1_hammer','c1_hs1','c1_hs2','c1_jean'),
  {face:'player',dir:'up'},
  {if:{var:'c1_crack',gte:5},then:[
    {js:G=>G.field.refresh()},
    JOHAN('ヒビが入ってしまったが……\nまだ灯っている。\n守ってくださって感謝します。'),
  ],else:[
    JOHAN('栞が……無事だ！\nありがとうございます！'),
    {if:{var:'c1_crack',eq:0},then:[JOHAN('これは村からのお礼です。'),{give:'g_hp'},{set:'f_c1_save_intact'}]},
  ]},
  th('（ヒビが入った栞を見ると、\nなんか……胸のあたりが\n痛い気がする）'),
  {set:['f_c1_bertrand','f_c1_hunters']},
  {move:'c1_johan',path:'R4',wait:false},
  ...unParty,{remove:'c1_johan',persist:false},
  {restoreMusic:true},
  {c1_goal:'ねむり亭で 休む',silent:true},
];

/* =====================================================================================
   C1-13 夜話（ねむり亭 2階）
   ===================================================================================== */
E.ev_c1_night=[
  {warp:'mitra_inn',x:9,y:2,dir:'left',fade:false,enterEvents:false},
  {tint:'#0a1440a0'},
  {spawn:{id:'c1_mi_n',sprite:'mirka',x:8,y:1,dir:'up'}},
  {spawn:{id:'c1_ho_n',sprite:'honest_sleep',x:11,y:1,static:true,noTurn:true}},
  {npc:'dahlia',set:{hidden:true}},{npc:'guest',set:{hidden:true}},
  {music:'bgm30'},
  {fade:'in',time:.8},
  {wait:.6},
  sh('眠れないのか？'),
  {face:'c1_mi_n',dir:'right'},
  mi('魔王は夜型じゃ。'),
  sh('……なあ。あの勇者、\n「百回目」って言ってた。'),
  sh('百回、魔王を倒したって。\nお前、百回倒されたのか？'),
  {face:'c1_mi_n',dir:'up'},{wait:1.2},
  mi('…………。','mirka_sad'),
  mi('勇者というものは、\n大げさなことを言うものじゃ。'),
  sh('はぐらかしたな。'),
  {face:'c1_mi_n',dir:'right'},
  mi('ほれ、栞。\nそなた、自分が栞なら、\n寝なくてもよいのか？','mirka_smug'),
  sh('……セーブ中は息止めてる\n気がする。'),
  mi('ふふ。なんじゃそれは。','mirka_smile'),
  {face:'c1_mi_n',dir:'up'},{wait:.8},
  {say:'……そなたが来てくれて、\nよかった。',who:'@milka',face:'mirka_teary',color:'#b8b8d8'},
  sh('ん？ 何か言った？'),
  {face:'c1_mi_n',dir:'right'},
  mi('寝ろ、と言うたのじゃ！','mirka_angry'),
  {set:'f_c1_night'},
  {fade:'out',time:1},
  ...rm('c1_mi_n','c1_ho_n'),
  {npc:'dahlia',set:{hidden:false}},{npc:'guest',set:{hidden:false}},
  {tint:null},{wait:.6},
  {warp:'mitra_inn',x:6,y:7,dir:'up',fade:false,enterEvents:false},
  {restoreMusic:true},
  {fade:'in',time:.6},
  DAHLIA('おはよう！ よく眠れたかい？\nいってらっしゃい！','dahlia_smile'),
];

/* =====================================================================================
   C1-14 映し鏡の放送
   ===================================================================================== */
E.ev_c1_broadcast=[
  {js:G=>{G.state.vars._c1hero=heroName();}},
  {spawn:{id:'c1_cr1',sprite:'townman',x:10,y:15,dir:'up'}},{spawn:{id:'c1_cr2',sprite:'townwoman',x:13,y:15,dir:'up'}},
  {spawn:{id:'c1_cr3',sprite:'farmer',x:10,y:14,dir:'right'}},{spawn:{id:'c1_cr4',sprite:'kid_boy',x:12,y:15,dir:'up'}},
  {move:'player',path:'to 11,16',face:'up'},
  ...spawnParty(10,16,'up',12,16,'up'),
  {emote:'c1_cr1',icon:'?',wait:false},{emote:'c1_cr4',icon:'!'},
  {stopMusic:true},{wait:.5},
  {music:'bgm01'},
  {c1_mirror:'hero'},
  HERO('王国の皆さん、こんにちは。\n勇者宰相の{var:_c1hero}です。'),
  HERO('今日は、うれしいお知らせが\nあります。'),
  HERO('暗黒魔王ヴァルゴルドは、\n昨夜、王国軍が捕らえました。'),
  {c1_mirror:'maou'},
  {emote:'c1_cr1',icon:'!',wait:false},{emote:'c1_cr2',icon:'!',wait:false},{emote:'c1_cr3',icon:'!'},
  VILL('おおおお！'),
  mi('……は？','mirka_surprise'),
  {c1_mirror:'hero'},
  HERO('七日後、王都で\n勇者凱旋祭を開きます。'),
  HERO('祭りの最後に、魔王の\n公開処刑を行います。\n皆さん、ぜひ王都へ。'),
  {emote:'c1_cr4',icon:'♪',wait:false},
  VILL('魔王が捕まった！\n戦争が終わるぞ！\n勇者様ばんざい！'),
  {shake:.3,power:3},
  mi('余、捕まったことに\nなっとる！？','mirka_angry'),
  ho('しかも処刑されることに\nなっておりますね。'),
  sh('……嘘のニュースで、\n民衆を黙らせる気か。','shiori_serious'),
  mi('しかもなんじゃ、\nあの安っぽい鎧は！\n余の衣装はもっと格好いい！','mirka_pout'),
  sh('怒るとこそこ？'),
  {stopMusic:true},
  {c1_mirror:'stare'},{wait:.8},
  HERO('それと――\nモブの兵士さん。'),
  HERO('……見てるよね？'),
  {c1_mirror:'off'},
  {music:'bgm32'},
  {wait:.6},
  sh('…………。'),
  mi('……王都じゃ。\n七日後、祭りの日に\n乗り込むぞ。','mirka_serious'),
  {set:'f_c1_broadcast'},
  ...unParty,...rm('c1_cr1','c1_cr2','c1_cr3','c1_cr4'),
  {restoreMusic:true},
  {c1_goal:'大河の渡し場へ向かう'},
];

/* =====================================================================================
   C1-15 渡し場（北）→ 第2章
   ===================================================================================== */
E.ev_c1_ferry_meet=[
  {set:'f_c1_ferry'},
  {move:'player',path:'to 7,4',face:'down'},
  ...spawnParty(6,4,'down',8,4,'down'),
  TEA('オカメさんかい？\nさっきまで昼寝してたが、\nあんたらの声で起きたよ。'),
  {emote:'okame',icon:'…'},
  OKAME('ふあぁ……\nお客さんかい……\n向こう岸だよう……？'),
  mi('王都まで頼む！'),
  OKAME('はいはい……乗っとくれ……\n落ちても拾わないよう……'),
  {give:'k_ferry'},
  ...unParty,
  {call:'ev_c1_ride'},
];
E.ev_c1_ride=[
  {choice:'オカメさんに乗って、\n向こう岸へ渡りますか？',options:['渡る','まだ準備する'],cancel:1,then:[[{call:'ev_c1_depart'}],[OKAME('はいはい……\n待ってるよう……')]]},
];
E.ev_c1_okame=[{if:{all:[{var:'chapter',lte:1},'!f_c1_broadcast']},then:[{say:'オカメさんは ぐうぐう 眠っている……。\n（お昼寝中で、起きそうにない）'}],
  else:[{if:{var:'chapter',lte:1},then:[{if:'f_c1_ferry',then:[{call:'ev_c1_ride'}],else:[{call:'ev_c1_ferry_meet'}]}],
    else:[OKAME('向こう岸かい……？\nはいはい……'),{warp:'ferry_s',x:6,y:5,dir:'down'}]}]}];
E.ev_c1_teahouse=[{if:'f_c1_broadcast',then:[TEA('気をつけて 行っておいで。\nオカメさんは のんびり屋だけど、\n落とされたことは ないよ')],
  else:[TEA('オカメさんかい？ さっきから\nずうっと 昼寝してるよ。\n起きるまで 茶でも 飲んでおいき')]}];
E.ev_c1_depart=[
  {set:'f_c1_done'},
  {c1_goal:'大河の渡し場へ向かう',done:true},
  {fade:'out',time:.6},
  {vehicle:'boat',map:'world_main',x:33,y:22,dir:'down'},
  {warp:'world_main',x:33,y:22,dir:'down',vehicle:'boat',fade:false,enterEvents:false},{js:G=>G.field.refresh()},
  {sfx:'boat'},
  {fade:'in',time:.8},
  {move:'player',path:'D1',speed:2},
  {chapter:2,title:'第二章　王都グランデリア、偽りの凱旋祭',time:4},
  {if:()=>!!(D.events.ev_c2_start&&D.events.ev_c2_start.length),then:[{call:'ev_c2_start'}],else:[
    {move:'player',path:'D1',speed:2},
    {fade:'out',time:.5},
    {vehicle:'boat',map:'world_main',x:33,y:23,dir:'up'},
    {js:G=>{G.state.vehicle=null;}},
    {warp:'ferry_s',x:6,y:5,dir:'down',fade:false},
    {fade:'in',time:.5},
  ]},
];
E.ev_ferry_n_okame=[{call:'ev_c1_okame'}];E.ev_ferry_n_ride=[{call:'ev_c1_okame'}];E.ev_ferry_n_teahouse=[{call:'ev_c1_teahouse'}];
GAME.patchMap('ferry_n',{onEnter:[{event:'ev_c1_ferry_meet',if:{all:[ch1,'f_c1_broadcast','!f_c1_ferry']}}]});

/* =====================================================================================
   風見の丘：風見鶏の向きクイズ（コッカの客演石）— only if no later chapter defines it
   ===================================================================================== */
if(!(E.ev_wind_hill_weathercock&&E.ev_wind_hill_weathercock.length)){
  const DIRS=['up','right','down','left'];
  const round=async(G)=>{
    const e=G.field.ent('weathercock');if(!e)return false;
    for(let i=0;i<12;i++){e.dir=DIRS[i%4];G.sfx('cur');await U.waitSec(.06+i*.01);}
    const d=U.pick(DIRS);e.dir=d;G.sfx('ok');await U.waitSec(.45);
    G.fx.flash('#ffffff',.25);G.sfx('wind');
    for(let i=0;i<10;i++){e.dir=DIRS[(i+1)%4];await U.waitSec(.05);}e.dir='down';
    const r=await G.ui.say({text:'コケーッ！ さっき わしが\n止まったのは どっちを 向いた時だ？',who:'風見鶏',face:'c1_weathercock',choice:{options:['北','東','南','西'],cancel:null}});
    return DIRS[r]===d;
  };
  E.ev_wind_hill_weathercock=[{if:'f_c1_kokka',then:[N('風見鶏','c1_weathercock')('コケーッ。風は 今日も\n気まぐれじゃ。')],else:[
    N('風見鶏','c1_weathercock')('コケーッ！ わしは 風見鶏の コッカ。\nわしの 向きを 三回 続けて\n当てられたら、褒美をやろう！'),
    {choice:'挑戦する？',options:['挑戦する','やめておく'],cancel:1,then:[[
      {js:async(G)=>{let ok=0;for(let i=0;i<3;i++){if(await round(G))ok++;else break;}G.state.vars.c1_kokka_ok=ok;}},
      {if:{var:'c1_kokka_ok',gte:3},then:[N('風見鶏','c1_weathercock')('コケコッコー！ 見事じゃ！\n約束の 褒美じゃ！'),{give:'g_kokka'},{set:'f_c1_kokka'}],
        else:[N('風見鶏','c1_weathercock')('コケッ、はずれじゃ！\n風を 読むには 修行が 足りんのう')]},
    ],[]]}]}];
  GAME.patchMap('wind_hill',{npc:{weathercock:{sprite:'c1_weathercock'}}});
}

/* =====================================================================================
   Debug helper: GAMEDEBUG.startChapter(1[,stage])
   ===================================================================================== */
function startC1(stage='start'){
  const S=G.sys;G.ev.abort();G.ui.clearAll();
  S.newGame();const st=G.state;
  st.roster=[];st.party=[];st.chars={};st.jobs=[];st.items={};st.equips=[];st.gems=[];st.notes=[];
  const LV={start:[4,6],gakuya:[6,7],core:[8,9],checkpoint:[9,9],mitra:[9,10],bertrand:[10,10],night:[10,11],ferry:[10,11]}[stage]||[4,6];
  S.join('shiori',{lv:LV[0]});S.join('milka',{lv:LV[1]});S.join('honest',{lv:LV[1]});
  for(const c of S.party())S.healChar(c);
  S.give('b_practice',1);S.give('i_bread',5);S.give('i_ink',2);S.give('i_bell',1);S.give('k_edict',1);
  const fire=S.give('g_fire',2),heal=S.give('g_heal',1);
  const mk=st.chars.milka,hn=st.chars.honest;
  try{if(mk.equip.weapon&&S.sockets(mk.equip.weapon)>0)S.socketGem(mk,'weapon',0,fire[0]);}catch(e){}
  try{if(hn.equip.weapon&&S.sockets(hn.equip.weapon)>0)S.socketGem(hn,'weapon',0,heal[0]);}catch(e){}
  st.gold=500;
  for(const f of ['f_p_hero_named','f_p_player_named','f_p_costume','f_p_practice','f_p_boss','f_p_decree','f_p_done'])st.flags[f]=true;
  st.vars.chapter=1;
  const order=['start','gakuya','core','checkpoint','mitra','bertrand','night','ferry'];const k=Math.max(0,order.indexOf(stage));
  const F=(...a)=>a.forEach(f=>st.flags[f]=true);
  if(k>=1){F('f_c1_start','f_c1_narr_lie','f_c1_yarare','f_c1_arrive');st.vars.c1_b0=0;}
  if(k>=2)F('f_c1_guards','f_c1_b1_talk','f_c1_seri1','f_c1_seri2','f_c1_seri3','f_c1_bridge','f_c1_bm_feel');
  if(k>=3){F('f_c1_gakuya','f_c1_gama');S.give('k_yakufuda1',1);for(const j of ['swordsman','guardian','priest','curser','thief'])if(!st.jobs.includes(j))st.jobs.push(j);}
  if(k>=4)F('f_c1_checkpoint'),S.give('k_disguise',1);
  if(k>=5)F('f_c1_mitra','f_s4_1');
  if(k>=6){F('f_c1_bertrand','f_c1_hunters','f_s2_1');st.vars.c1_crack=3;}
  if(k>=7)F('f_c1_night','f_c1_broadcast');
  const POS={start:['world_main',31,5,'down'],gakuya:['gakuya_b1',12,17,'up'],core:['gakuya_b2',22,12,'up'],checkpoint:['world_main',31,13,'down'],
    mitra:['world_main',30,18,'down'],bertrand:['mitra',15,15,'up'],night:['mitra_inn',6,7,'up'],ferry:['world_main',33,19,'down']}[stage]||['world_main',31,5,'down'];
  G.field.enter(...POS);G.fx.setFade(0);
  return G.ev.run(async()=>{await G.field.runEnterEvents();});
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===1?startC1(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
