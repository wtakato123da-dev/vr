/* data/main/ch6.js — 第6章 (written directly from design/chapters/ch6.md).
   Entry: ev_c6_start (called by ch5's ev_c5_resume; chapter=6, f_c6_start set).
   Flow: C6-01 black_resume (save-count lights) → C6-02/03 castle_1f white throne + true title → free roam on world_white:
   Patty (cap_nippo) / Lisette (shrine_2f) / Honest (yarare) / Milka (demon_4f → airship) / Rough (rift → world_other,
   debug_room exam) / residents S1–S8 (続きの頁) → 聖剣ツヅキ (kanna_workshop, 5+ pages) → Kaito (tower_5f) →
   スポイラー B16 (tower_5f stairs) → endroll_inn / cast / staff / thanks → endroll_core: B17 a/b/c → 一画 → つづく.
   Hand-off: f_c6_done, then {call:'ev_ep_start'} if defined.
   World: D.config.mapAlias sends world_main → world_main_c5 (chapter 5) / world_white (chapter 6 until f_c6_done).
   White towns: tinted until their 栞の跡 (static pedestal NPC `c6_mark_<town>`) gets a new bookmark (f_c6_bm_<town>).
   Debug: GAMEDEBUG.startChapter(6[,stage]) — 'start' 'roam' 'sword' 'kaito' 'endroll' 'final'. */
(()=>{
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const E=D.events;
const C6=G.ch6=G.ch6||{};
/* ---------------------------------------------------------------- speakers */
const sh=(t,f)=>({say:t,who:'@shiori',face:f||'shiori'});
const mi=(t,f)=>({say:t,who:'@milka',face:f||'mirka'});
const ho=(t,f)=>({say:t,who:'@honest',face:f||'honest'});
const pa=(t,f)=>({say:t,who:'@patty',face:f||'patty'});
const li=(t,f)=>({say:t,who:'@lisette',face:f||'lisette'});
const ro=(t,f)=>({say:t,who:'@rough',face:f||'rough'});
const ka=(t,f)=>({say:t,who:'@kaito',face:f||'kaito'});
const N=(who,face)=>(t)=>({say:t,who,face:face||null});
const KING=N('国王','king'),THO=N('トマス','thomas'),GOD=N('テスト用の神'),GUS=N('グスタフ','gustav'),NAR=(t)=>({narr:t});
const sys=(t)=>({say:t,pos:'middle'});
const PL='{name:shiori}';
const ch6={var:'chapter',eq:6};
const inP=id=>({js:()=>G.state.roster.includes(id)});
const note=(id,text)=>({note:text,id,toast:false});
const has=(id,n=1)=>G.sys.count(id)>=n;

/* ---------------------------------------------------------------- data */
const I=D.items;
if(!I.k_c6_picturebook)I.k_c6_picturebook={type:'key',name:'絵本『ゆうしゃ？のぼうけん』',desc:'ティモが描いた絵本。最後の頁に、みんなの絵'};
D.text=D.text||{};D.text.p_saveLines=D.text.p_saveLines||{};D.text.p_gameOverLines=D.text.p_gameOverLines||{};
D.text.p_saveLines[6]='挿した。この栞は、俺だ';
D.text.p_gameOverLines[6]='……栞なら、ここにある。もう一回だ';
// boss tuning (database stats assume a stronger party than the engine produces; see ch3–ch5 notes)
D.enemies.c6_b16={...D.enemies.b16,hp:15000,atk:104,mag:90};
D.enemies.c6_b17a={...D.enemies.b17a,hp:12000,atk:108,mag:94};
D.enemies.c6_b17b={...D.enemies.b17b,hp:14000,atk:108,mag:94};
D.enemies.c6_b17c={...D.enemies.b17c,hp:16000,atk:104,mag:86,ai:[{chance:25,use:'b_yohaku'},{chance:25,use:'b_tojiru'},{chance:20,use:'b_kanketsu'},{use:'attack'}]};
D.enemies.c6_golem={...D.enemies.e09,name:'没ゴーレム',lv:40,hp:8000,atk:96,def:60,mag:40,mdf:50,agi:40,exp:3000,jp:20,gold:0,drops:[],steal:null};
D.enemies.c6_actor={...D.enemies.e09,name:'劇団員',lv:38,hp:2600,atk:98,def:62,mag:40,mdf:50,agi:46,exp:900,jp:8,gold:300,drops:[],steal:null};
D.groups.g_c6_b16={enemies:['c6_b16'],boss:true,noFlee:true,music:'bgm25',bg:'void',events:[
  {when:{start:true},do:[{battleMsg:'スポイラーは、次に使うコマンドを ネタバレしてきます。',time:2.2}]},
  {when:{turn:3},do:[{say:'次は「たたかう」でしょ？\n知ってる知ってる！',who:'スポイラー',pos:'top'}]},
  {when:{enemyHpBelow:50,enemy:0},do:[{say:'この先、君たちは――',who:'スポイラー',pos:'top'},{say:'言うな！',who:'@shiori',face:'shiori',pos:'top'}]}]};
D.groups.g_c6_golem={enemies:['c6_golem'],noFlee:true,bg:'otherworld'};
D.groups.g_c6_actor={enemies:['c6_actor','c6_actor'],noFlee:true,bg:'snow'};
D.groups.g_c6_e54={enemies:['e54','e54'],noFlee:true,bg:'field'};
D.groups.g_c6_b17a={enemies:['c6_b17a'],boss:true,noFlee:true,music:'bgm28',bg:'void',events:[
  {when:{start:true},do:[{say:'では、物語を\n閉じましょう。',who:'ナレーター',pos:'top'}]},
  {when:{turn:4},do:[{battleMsg:'地の文「勇者は　倒れた。」',time:1.6},{say:'勇者は、そう簡単に\n倒れねえよ！',who:'@shiori',face:'shiori',pos:'top'}]}]};
D.groups.g_c6_b17b={enemies:['c6_b17b'],boss:true,noFlee:true,music:'bgm29',bg:'endroll',events:[
  {when:{start:true},do:[{battleMsg:'エンドロールが 流れはじめた……',time:1.8}]},
  {when:{enemyHpBelow:50,enemy:0},do:[{battleMsg:'ロールの中に、知っている名前が 流れていく。',time:1.8}]}]};
const VOICES=[['f_s1_6','ポッコ','ここは通さねえ！\n……'+PL+'さん、本番です！'],['f_s2_6','ミーナ','焼きたて、\nまだまだありますよ！'],
  ['f_s3_6','ベルトラン','心得第一条！\n人を、守れ！'],['f_s4_6','ダリア','毎度！\nまたのお越しを！'],['f_s5_6','プルル','ここは、通さない！'],
  ['f_s6_6','ティモ','……つづき、描くから！'],['f_s7_6','グスタフ・アン','打ち直せ！\n何回でも！'],['f_s8_6','ヴァレリウス','ほ、ほっほっ……\n投資しますぞ、未来に！']];
D.groups.g_c6_b17c={enemies:['c6_b17c'],boss:true,noFlee:true,music:'bgm29',bg:'void',events:[
  {when:{turn:3},do:[{battleMsg:'コマンドが 白く かすれていく……',time:1.6},{if:inP('honest'),then:[{say:'荷物が……白く……！',who:'@honest',face:'honest',pos:'top'}]},{if:inP('patty'),then:[{say:'メモが読めない！',who:'@patty',face:'patty',pos:'top'}]}]},
  {when:{enemyHpBelow:15,enemy:0},do:[
    {say:'……………………。',who:'完',pos:'top'},
    {battleMsg:'「たたかう」の文字が、白紙に なっていく……',time:2},
    {say:'……コマンドが、もう――',who:'@shiori',face:'shiori',pos:'top'},
    ...VOICES.map(([f,who,t])=>({if:f,then:[{say:t,who,pos:'top'}]})),
    {say:'勇者よ……\nいや、'+PL+'。\n……続けておくれ。',who:'国王',pos:'top'},
    {say:'はさむのじゃ。\nおぬしの栞を。',who:'トマス',pos:'top'},
    {flash:'#ffe070',time:.5},
    {js:()=>{D.commands.fight.name='つづける';}},
    {battleMsg:'つ　づ　け　る',time:2.2},
    {battleMsg:'「たたかう」は「つづける」になった！',time:1.8}]}]};

/* ---------------------------------------------------------------- world alias + white towns */
const prevAlias=D.config.mapAlias;
D.config.mapAlias=id=>{const st=G.state;if(prevAlias){const a=prevAlias(id);if(a&&a!==id)return a;}
  if(id!=='world_main'||!st)return id;const ch=st.vars.chapter;
  if(ch===5&&D.maps.world_main_c5)return 'world_main_c5';
  if(ch===6&&!st.flags.f_c6_done&&D.maps.world_white)return 'world_white';return id;};
const TOWNS={castle:'城',capital:'王都',mitra:'ミトラ村',yarare:'ヤラレ村',kanna:'カンナの里',tower:'終幕の塔'};
const townOf=id=>{if(!id)return null;if(id==='capital'||id.startsWith('cap_'))return'capital';const k=id.split('_')[0];return TOWNS[k]?k:null;};
if(G.field&&G.field.tickHooks)G.field.tickHooks.push(()=>{const F=G.field,st=G.state;if(!F.map||!st)return;const d=F.map.def;
  if(d._c6tint===undefined)d._c6tint=d.tint||null;
  const t=townOf(F.map.id);const white=st.vars.chapter===6&&!st.flags.f_c6_done&&t&&!st.flags['f_c6_bm_'+t];
  d.tint=white?'#f4f4ff88':d._c6tint;});
// 栞の跡 (bookmark pedestals): talk → insert a new bookmark once (colour returns), then save
const MARKS=[['castle','castle_1f',23,9],['capital','capital',17,14],['mitra','mitra',16,13],['yarare','yarare',16,13],['kanna','kanna',13,6],['tower','tower_5f',15,6]];
for(const [t,map,x,y] of MARKS){
  GAME.patchMap(map,{npcs:[{id:'c6_mark_'+t,sprite:'savepoint_shard',x,y,dir:'down',static:true,noTurn:true,talk:'ev_c6_mark_'+t,if:{var:'chapter',eq:6}}]});
  E['ev_c6_mark_'+t]=[
    {if:'!f_c6_bm_'+t,then:[
      sys('折られた栞の 台座がある。\n……「栞の跡」だ。'),
      {choice:'新しい栞を 挿しますか？',options:['挿す','やめる'],cancel:1,then:[[
        {sfx:'p_jingle'},{flash:'#ffffff',time:.5},{set:'f_c6_bm_'+t},
        sys(TOWNS[t]+'に、色が戻っていく……'),sh('挿した。\nこの栞は、俺だ。'),{heal:'all'}],[{end:true}]]}]},
    {saveMenu:true}];
}
GAME.patchMap('capital',{npc:{thomas:{if:{var:'chapter',lt:6}}}});

/* ---------------------------------------------------------------- pages (続きの頁) */
const PAGES={patty:'パティ：書き続ける人',lisette:'リゼット：民の名を読む姫',honest:'ホネスト：起き上がらせる人',milka:'ミルカ：仲間の役を初めて演じた魔王',
  rough:'ラフ：ボツでも、ここにいる',kaito:'カイト：もう一度、本番に立つ人',s1:'ポッコ：台詞をもらったやられ役',s2:'ミーナとジャン：何度でも誓う二人',
  s3:'ベルトラン：自分で規則を書いた男',s4:'ダリア：どこにでも宿を建てる人',s5:'プルル：勇者になったスライム',s6:'ティモ：つづきを描いた少年',
  s7:'グスタフとアン：一緒に打つ師弟',s8:'ヴァレリウス：未来に投資した元老'};
C6.pages=()=>(G.state.vars.c6_pages||[]);
const page=id=>[{js:G=>{const v=G.state.vars;v.c6_pages=v.c6_pages||[];if(!v.c6_pages.includes(id)){v.c6_pages.push(id);G.sys.give('k_page',1);}
    I.k_page.desc='集めた頁：'+v.c6_pages.length+'枚。最新「'+PAGES[id]+'」';}},
  {sfx:'p_jingle'},sys('続きの頁を 手に入れた！\n「'+PAGES[id]+'」')];
// join helper: level follows the protagonist (computed at run time)
const joinNow=(id)=>({js:G=>{const lv=Math.max(36,G.state.chars.shiori.lv);G.sys.join(id,{lv:Math.max(lv,(G.state.chars[id]&&G.state.chars[id].lv)||0),active:G.state.party.length<4});G.sys.healChar(G.state.chars[id]);
    G.ui.toast((G.state.chars[id].name||id)+'が 仲間に なった！',2);G.sfx('p_jingle');}});

/* ---------------------------------------------------------------- C6-01 black resume */
E.ev_scene_black_resume=[];
C6.lights=()=>new Promise(res=>{const n=G.state.saves||1,shown=Math.min(200,n);
  const pts=[];for(let i=0;i<shown;i++)pts.push({x:40+Math.random()*(W-80),y:60+Math.random()*(H-140),t:i*Math.min(.06,3/shown)});
  const w={modal:true,layer:'over',t:0,phase:0,
    update(dt){this.t+=dt;if(this.phase===0&&this.t>2.6&&G.P('ok')){this.phase=1;this.t=0;}
      else if(this.phase===1&&this.t>1.6&&G.P('ok')){this.phase=2;this.t=0;}
      else if(this.phase===2&&this.t>pts.length*Math.min(.06,3/shown)+3.2){G.ui.close(this);res();}},
    draw(g){g.fillStyle='#000';g.fillRect(0,0,W,H);const ui=G.ui,F=G.font?G.font(18):'18px DotGothic16';
      if(this.phase===0){g.globalAlpha=Math.min(1,this.t);ui.txt('あなたが この冒険で',W/2,150,'#fff',F,'center');ui.txt('栞をはさんだ回数――',W/2,182,'#fff',F,'center');
        if(this.t>1.4){g.globalAlpha=Math.min(1,this.t-1.4);ui.txt(n+'回',W/2,240,'#ffd0d0',G.font?G.font(26):F,'center');}g.globalAlpha=1;return;}
      if(this.phase===1){g.globalAlpha=Math.min(1,this.t);ui.txt('その全部が、まだ ここにある。',W/2,200,'#fff',F,'center');g.globalAlpha=1;return;}
      const gather=Math.max(0,Math.min(1,(this.t-pts.length*Math.min(.06,3/shown)-.6)/1.6));
      pts.forEach((p,i)=>{if(this.t<p.t)return;const tx=W/2-3+Math.sin(i*.7)*4,ty=90+i/Math.max(1,pts.length-1)*(H-200);
        const x=p.x+(tx-p.x)*gather,y=p.y+(ty-p.y)*gather;g.fillStyle='#ff3040';g.globalAlpha=.6+.4*Math.sin(G.time*4+i);g.fillRect(x,y,4,4);});
      g.globalAlpha=1;if(n>200)ui.txt('×'+n,W-90,H-40,'#ff8090',F);}};
  G.ui.push(w);});
const LEAVERS=['milka','honest','patty','rough','lisette'];
E.ev_c6_start=[
  {noMenu:true},
  {js:G=>{const st=G.state;for(const id of LEAVERS)if(st.roster.includes(id))G.sys.leave(id,{keepEquip:true});st.party=['shiori'];
    st.flags.f_shiori_disabled=false;st.flags.f_c6_resume=true;st.flags.f_c6_milka_stage=true;
    if(st.chars.shiori)st.chars.shiori.sprite='shiori_gold';delete st.vehicles.airship;if(st.vehicle==='airship')st.vehicle=null;G.sys.healAll();}},
  {warp:'black_resume',x:7,y:7,dir:'down',fade:false,enterEvents:false},{hidePlayer:true},{fade:'in',time:.01},
  {music:'bgm19'},
  {js:async()=>{await C6.lights();}},
  sh('……よう。\n待たせたな。'),
  sh('いや、待たせたのは\nあんたの方か。\n……どっちでもいいや。'),
  sh('あいつ――ナレーターは、\nこの世界の栞を\n全部折ったつもりでいる。'),
  sh('でも、一本だけ届かなかった。\nあんたが、あんたの側で\n挟んでくれた栞だ。'),
  sh('セーブデータってやつ。'),
  sh('俺の名前は'+PL+'。\n……あんたが付けてくれた\n名前だ。'),
  {if:{js:()=>(G.state.chars.shiori.name||'')==='シオリ'},then:[sh('……まあ、付けたのは\nミルカで、あんたは\n決定押しただけだけどな。')]},
  {choice:'もう一回だけ、\n付き合ってくれるか。',who:'@shiori',options:['もちろん','しかたないな'],then:[[],[]]},
  sh('……ありがとな。\nじゃ、つづきから。'),
  {fade:'out',time:.6,color:'#ffffff'},
  {hidePlayer:false},{noMenu:false},
  {warp:'castle_1f',x:19,y:10,dir:'up',fade:false,enterEvents:false},
  {fade:'in',time:1.2,color:'#ffffff'},
  {call:'ev_c6_white_throne'}];

/* ---------------------------------------------------------------- C6-02 / C6-03 throne + true title */
const FONT=(s,b)=>(b?'bold ':'')+s+'px DotGothic16, monospace';
const drawTrueLogo=(g,t,sub)=>{const a=Math.min(1,t/1.5);g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';
  g.font='bold 46px "Yuji Syuku", serif';g.lineWidth=6;g.strokeStyle='#4a0810';g.strokeText('ミルフォリア',W/2,150);
  const gr=g.createLinearGradient(0,125,0,175);gr.addColorStop(0,'#fff6c0');gr.addColorStop(.5,'#f0c040');gr.addColorStop(1,'#b06010');g.fillStyle=gr;g.fillText('ミルフォリア',W/2,150);
  g.font=FONT(22,true);g.fillStyle='#ff4060';g.strokeStyle='#200008';g.lineWidth=4;g.strokeText('―栞の勇者―',W/2,200);g.fillText('―栞の勇者―',W/2,200);
  if(sub){g.font=FONT(16);g.fillStyle='#fff';g.fillText(sub,W/2,250);}
  g.textAlign='left';g.globalAlpha=1;
  // the knight silhouette with a gold-edged ribbon, raising the sword
  const kx=W-140,ky=300;g.fillStyle='#141018';g.fillRect(kx,ky,22,40);g.fillRect(kx+4,ky-14,14,14);g.fillRect(kx+20,ky-30,4,30);g.fillRect(kx+16,ky-34,12,4);
  g.fillStyle='#e8c040';g.fillRect(kx-4,ky+4,4,34);g.fillStyle='#c81e32';g.fillRect(kx-3,ky+4,2,34);};
C6.trueTitleCard=()=>new Promise(res=>{const w={modal:true,layer:'over',t:0,
  update(dt){this.t+=dt;if(this.t>3&&G.P('ok')||this.t>7){G.ui.close(this);res();}},
  draw(g){g.fillStyle='rgba(250,250,255,.6)';g.fillRect(0,0,W,H);drawTrueLogo(g,this.t,this.t>2?'第六章　栞の勇者':null);}};G.ui.push(w);});
const TRUE6={name:'title',enter(){this.t=0;this.sel=G.sys.hasAnySave()?0:1;this.busy=false;},
  update(dt){this.t+=dt;if(this.busy||this.t<1)return;
    if(G.P('up')||G.P('down')){this.sel^=1;G.sfx('cursor');}
    if(G.P('ok')){G.sfx('ok');this.busy=true;const p=this.sel===0?G.scenes.continueGame():G.scenes.newGame();Promise.resolve(p).then(()=>{this.busy=false;});}},
  draw(g){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a2a6a');gr.addColorStop(.6,'#d06a50');gr.addColorStop(1,'#f8d088');g.fillStyle=gr;g.fillRect(0,0,W,H);
    drawTrueLogo(g,this.t,null);const ui=G.ui;
    ['つづきから','はじめから'].forEach((s,i)=>ui.txt(s,W/2-50,300+i*34,i===0&&!G.sys.hasAnySave()?'#888':'#fff',FONT(18)));
    if(this.t>1)ui.hand(W/2-84,302+this.sel*34);ui.txt('© MILFORIA PROJECT',W/2,H-36,'#fff',FONT(12),'center');}};
D.config.trueTitleScene=TRUE6;
E.ev_c6_white_throne=[
  {if:'f_c6_title',then:[{end:true}]},
  {music:'bgm19'},
  KING('……おお……\n誰か、そこにおるのか……'),
  THO('おるとも。来たぞ。\n……百一回目の、\nいや、一回目の、な。'),
  sh('爺さん……\n物忘れ、治ったのか？'),
  THO('おぬしが栞をはさんでくれた\nおかげで、少しだけな。'),
  THO('わしはトマス。\n……栞神、と呼ばれておる者の、\n欠片じゃ。'),
  sh('…………。\n神様だったのかよ。'),
  THO('ほっほ。忘れておった。'),
  THO('栞が折られるたび、わしは\n物を忘れていった。\n最後には、自分の名前もな。'),
  THO('じゃが、たった一本、\n世界の外に残った栞が\nあった。'),
  THO('その栞の持ち主が、\nおぬしを――'+PL+'を\n連れ戻してくれた。'),
  THO('……さあ。王よ。\n言うべきことが\nあるじゃろう。'),
  {music:'bgm06'},
  KING('……よくぞ参った。\n異なる世界より来たりし者よ。'),
  KING('千の頁よりなる\nこの世界に、今、\n終わりが迫っておる。'),
  KING('わしは一度、\n勇者を呼んだ。\n……そして、あの子を泣かせた。'),
  KING('もう一度だけ、\n頼ませてはくれんか。'),
  KING('勇者よ。\n……どうか、この世界を\n救ってほしい。'),
  sh('……俺、モブだぞ。'),
  KING('知っておるよ。'),
  KING('民の顔をした勇者が\nいてもよかろう。\n昼寝の好きな王がいるように。'),
  sh('…………。'),
  sh('……分かった。\nやるよ。勇者。'),
  {flash:'#ffe070',time:.6},{give:'k_yakufuda5',silent:true},
  {sfx:'p_jingle'},sys(PL+'は 勇者 の役を得た！\n（ロール「勇者」が 解禁された）'),
  {stopMusic:true},{wait:.6},{music:'brave_crown'},
  {js:async()=>{await C6.trueTitleCard();}},
  {js:G=>{document.title='ミルフォリア ―栞の勇者―';const m=G.sys.readMeta();m.trueTitle=true;G.sys.writeMeta(m);}},
  {set:'f_c6_title'},{music:'bgm19'},
  THO('栞を挿して回るのじゃ。\n挿した場所から、\n世界は思い出していく。'),
  THO('……そして、仲間を。\n物語は、一人では\n続かんからのう。'),
  sys('「栞の跡」（折られた栞の台座）を調べると\n新しい栞を挿せる。挿した町は色が戻り、\nそこでセーブができる。'),
  note('c6_goal','白紙の世界を回り、栞を挿して仲間を集める。まずは王都の日報社へ。'),
];
E.ev_castle_1f_king_c6=[{if:'!f_c6_title',then:[{call:'ev_c6_white_throne'}],else:[KING('勇者よ……いや、'+PL+'。\n民の昼寝を、頼んだぞ。\n……わしも少し、寝る。')]}];
E.ev_castle_1f_thomas_c6=[{if:'!f_c6_title',then:[{call:'ev_c6_white_throne'}],else:[
  {if:{js:()=>C6.pages().length<5},then:[THO('続きの頁は、今 '+'{var:c6_npages}'+'枚。\n5枚あれば、カンナの里で\n剣が打てるはずじゃ。')],else:[THO('頁は十分じゃ。\nカンナの里へ行くがよい。')]}]}];
E.ev_c6_thomas_plain=[];
// keep a page counter var for text tokens
if(G.field&&G.field.tickHooks)G.field.tickHooks.push(()=>{const st=G.state;if(st&&st.vars)st.vars.c6_npages=(st.vars.c6_pages||[]).length;});

/* ---------------------------------------------------------------- C6-04 Patty (cap_nippo) */
GAME.patchMap('cap_nippo',{npcs:[
  {id:'c6_patty',sprite:'patty',x:9,y:3,dir:'down',talk:'ev_c6_patty',if:{all:[ch6,'!f_c6_patty']}},
  {id:'c6_timo',sprite:'timo',x:11,y:3,dir:'down',talk:'ev_c6_patty',if:{all:[ch6,'!f_c6_patty']}}]});
E.ev_c6_patty=[
  N('パティ','patty')('刷って……刷って……\n書かなきゃ……\n誰かが、覚えてるうちに……'),
  N('ティモ','timo')('……パティさん、\nインクが、もう……'),
  sh('パティ。'),
  N('パティ','patty')('……'+PL+'、さん……？\n……ほんもの？'),
  N('パティ','patty')('取材させてください。\n……あなた、生きてます？'),
  sh('セーブポイントだから、\n生きてるかは微妙だな。'),
  N('パティ','patty')('…………っ、あは。\nその返し、本物だ……！'),
  N('パティ','patty')('わたし、ずっと書いてたんです。\n王都の人のこと。\n名前と、好きなものと、口癖。'),
  N('パティ','patty')('書いてるうちは、みんな、\n消えない気がして。'),
  sh('……それ、正解だよ。\nたぶん。'),
  {remove:'c6_patty',persist:false},joinNow('patty'),{give:'w_gold_quill'},...page('patty'),{set:'f_c6_patty'},
  N('ティモ','timo')('……ぼくも、描きに戻るね。\n下宿で、待ってる。'),{remove:'c6_timo',persist:false},
  note('c6_goal','仲間を探す：栞神殿・ヤラレ村・魔王城。カンナの里で 剣が打てるらしい（続きの頁5枚）。')];

/* ---------------------------------------------------------------- C6-05 Lisette (shrine_2f) */
E.ev_shrine_2f_lisette_c6=[
  {if:'f_c6_lisette',then:[{end:true}]},
  li('「パン屋のミーナ。焼きたての\n匂いで人を笑顔にする娘」……\n「魚屋のトニオ。魚の目玉を……」'),
  li('……読んでいる間だけ、\nその人は、ここにいる気がして。'),
  sh('リゼット。'),li('……！'),li('……合わせる顔が、ない。'),
  {if:inP('patty'),then:[pa('顔なら、ありますよ。\nほら、そこに。')]},
  li('……裏切った。\n栞紐を盗んだ。\nあなたを、消させた。'),
  sh('返すって書いてたろ。\n「いつか」って。\n今がその「いつか」だ。'),
  li('……もう、無い。\n切れてしまった。'),
  sh('新しいのがある。\nほら。'),sys('（'+PL+'は 背中の 金縁の栞紐を見せた）'),
  li('…………。'),li('ごめんなさい。\n……本当に、本当に、\nごめんなさい。'),
  li('もう一度……\n一緒に、行かせてほしい。'),
  {choice:null,options:['いいよ','朝ごはん付きなら'],then:[[],[li('……！ い、いくらでも作る！\n料理は、その、下手だけど！')]]},
  {npc:'lisette_c6',set:{hidden:true}},joinNow('lisette'),{give:[['w_oath_spear',1],['s_barrier_shield',1]]},...page('lisette'),{set:'f_c6_lisette'},
  sys('書架の奥、空だった棚に 一行だけ 書かれている。\n「'+PL+'：つづきを、はさむ人」'),
  sh('……書いてくれたんだな、\nいつの間にか。')];

/* ---------------------------------------------------------------- C6-06 Honest (yarare) */
GAME.patchMap('yarare',{npcs:[{id:'c6_honest',sprite:'honest',x:15,y:16,dir:'down',talk:'ev_c6_honest',if:{all:[ch6,'!f_c6_honest']}}]});
E.ev_c6_honest=[
  ho('はい、皆様！\nやられ役の心得、第一条！'),N('劇団員たち')('倒れても、起き上がる！'),
  ho('第二条！'),N('劇団員たち')('何度でも、起き上がる！'),
  ho('……よろしい。\n白くなっても、\n起き上がれば、よいのです。'),
  sh('ホネスト。'),
  ho('……おや。\nお茶の時間に、\nちょうど間に合いましたね。'),
  ho('お待ちしておりました。\n皆様も、魔王様も、\nきっとお戻りになると。'),
  N('ドッスン')('執事殿が言うんだ。\n「やられ役は何度でも\n立ち上がる。白紙もしかり」ってな。'),
  N('ドッスン')('……組合は全員、\n最後の舞台に出るぜ。\n出番をくれ。'),
  {remove:'c6_honest',persist:false},joinNow('honest'),{give:'g_nocturne'},...page('honest'),{set:'f_c6_honest'}];
const DOSSUN=N('ドッスン');
GAME.patchMap('yarare',{variants:{dossun:[{if:ch6,talk:'ev_c6_dossun'}]}});
E.ev_c6_dossun=[
  {if:'f_c6_trial',then:[DOSSUN('組合は全員、最後の舞台に\n出る。……出番、頼んだぜ。'),{end:true}]},
  {if:'!f_c6_honest',then:[DOSSUN('執事殿なら、村の真ん中で\n号令かけてるぜ。'),{end:true}]},
  DOSSUN('どうだ、ドッスンの試練！\n劇団員10連戦だ。\n勝ち抜いたら、いいもんやるぜ。'),
  {choice:'試練に 挑みますか？',options:['挑む','やめておく'],cancel:1,then:[[
    {var:'c6_trial_n',set:0},
    {repeat:5,do:[{battle:'g_c6_actor',lose:[{end:true}]},{var:'c6_trial_n',add:2},{if:{var:'c6_trial_n',lt:10},then:[sys('{var:c6_trial_n}人 倒した！\n次の劇団員が 出てきた！')]}]},
    DOSSUN('……見事だ！\n持ってけ、素手の極みだ！'),{give:'w_bare_master'},{set:'f_c6_trial'}],[]]}];

/* ---------------------------------------------------------------- C6-07 Milka (demon_4f) */
E.ev_demon_4f_milka_alone=[
  {if:'f_c6_milka',then:[{end:true}]},
  {stopMusic:true},
  mi('よくぞ来た、勇者よ……\n……よくぞ……\n……誰も、来ぬな。'),
  mi('ふははは……\n……ははは……'),
  mi('悪役は、勇者が来ねば\nやられることもできん。\n千年、そうじゃった。'),
  mi('……退場しろと言われても、\n観客がおらねば、\n退場もできぬではないか。'),
  sh('観客なら、いるぞ。'),mi('……え？'),
  sh('画面の向こうに、一人。\n……いや、この世界の外に。\nずっと見てた人が。'),
  mi('…………。'),
  sh('なあ、ミルカ。\n次の芝居なんだけど。'),
  sh('悪役じゃなくて、\n仲間の役で頼む。'),
  mi('…………。'),mi('……仲間、の役？'),
  mi('そんな役、\n千年、一度も\n演じたことがない。'),
  sh('俺もモブから勇者なんて\n初めてだよ。\n初演同士だ。'),
  mi('……ばか。'),mi('台本は、あるのか。'),
  sh('ない。アドリブで。'),
  mi('……ふ、ふふ。\nふははははは！','mirka_laugh'),
  mi('よかろう！\n余の初主演の「仲間」、\nとくと見るがよい！','mirka_laugh'),
  {flash:'#fff0a0',time:.5},{music:'bgm19'},
  {npc:'milka_alone',set:{hidden:true}},joinNow('milka'),...page('milka'),{set:['f_c6_milka','f_c6_airship']},
  {vehicle:'airship',map:'world_white',x:31,y:7,dir:'down'},
  sys('城の舞台が 浮上していく……\nノクターン号が 再び 飛べるようになった！'),
  mi('飛ぶぞ、相棒！\n……言うてみたかったのじゃ、\nこれ。'),
  note('c6_goal','ノクターン号で世界を回る。ゴミ箱の裂け目（南西の海）・カンナの里・終幕の塔。')];

/* ---------------------------------------------------------------- C6-08 Rough + exam (rift → world_other → debug_room) */
E.ev_world_rift=[
  {if:{js:()=>G.state.vars.chapter!==6},then:[{end:true}]},
  {choice:'ゴミ箱の裂け目が 口を開けている。\n飛び込みますか？',options:['飛び込む','やめる'],cancel:1,then:[[
    {fade:'out',time:.6},{js:G=>{G.state.vehicle=null;}},{warp:'world_other',x:7,y:6,dir:'down',fade:false},{fade:'in',time:.6},
    {if:'!f_c6_rough',then:[{call:'ev_c6_rough'}]}],[]]}];
GAME.patchMap('world_other',{npcs:[{id:'c6_rough',sprite:'rough',x:8,y:6,dir:'left',talk:'ev_c6_rough',if:{all:[ch6,'!f_c6_rough']}}]});
E.ev_c6_rough=[
  {if:'f_c6_rough',then:[{end:true}]},
  ro('おかえりー！\n……って、ラフも消えたと\n思ったでしょ？'),
  ro('ナレーターに消されたら、\nここに流れてきたの。\nボツだからね！'),
  ro('ボツって、案外\nしぶといんだよ！'),
  {remove:'c6_rough',persist:false},joinNow('rough'),...page('rough'),{set:'f_c6_rough'},
  sys('（デバッグルームの テスト用の神が 呼んでいる気がする）')];
GAME.patchMap('debug_room',{variants:{testgod:[{if:ch6,talk:'ev_c6_testgod'}]}});
E.ev_c6_testgod=[
  {if:'f_rough_hired',then:[
    GOD('採用おめでとう。\n……帰り道？ 送ってあげる。'),
    {choice:'白紙の世界へ 戻りますか？',options:['戻る','まだいる'],cancel:1,then:[[{call:'ev_c6_back_to_white'}],[]]},{end:true}]},
  {if:'!f_c6_rough',then:[GOD('ラフちゃんを 見なかった？\n落下地点の あたりに いるはずだよ。'),
    {choice:'白紙の世界へ 戻りますか？',options:['戻る','まだいる'],cancel:1,then:[[{call:'ev_c6_back_to_white'}],[]]},{end:true}]},
  GOD('ラフちゃん、採用試験、\n受けてみる？\n合格したら、（仮）が取れるよ。'),
  ro('……受ける！'),
  {choice:'採用試験を 始めますか？\n（試験1はラフ一人で戦います）',options:['始める','あとで'],cancel:1,then:[[],[
    {choice:'白紙の世界へ 戻りますか？',options:['戻る','まだいる'],cancel:1,then:[[{call:'ev_c6_back_to_white'}],[]]},{end:true}]]},
  GOD('試験1：戦闘。\n相手は 没ゴーレムだよ。'),
  {js:G=>{C6.savedParty=G.state.party.slice();G.state.party=['rough'];}},
  {battle:'g_c6_golem',loseOk:true},
  {js:G=>{G.state.party=C6.savedParty||G.state.party;G.sys.healAll();}},
  {if:{var:'_battle',ne:'win'},then:[GOD('おしい！\nまた いつでも 受けにおいで。'),{end:true}]},
  GOD('試験2：キャラ立て。\nラフちゃんの 決め台詞を 選んでね。'),
  {choice:null,options:['「ボツでも、ここにいる！」','「描きかけ上等！」','「（仮）は伊達じゃない！」'],then:[
    [{var:'f_rough_line',set:1}],[{var:'f_rough_line',set:2}],[{var:'f_rough_line',set:3}]]},
  GOD('合格！\n……じゃあ、最後の試験。\n「主人公より目立たない」こと。'),
  GOD('……ボツの理由だったよね。'),
  ro('……うん。'),ro('ラフ、がんばって\n地味にするね……！'),
  {choice:null,options:['「目立っていいよ」','「地味にしてくれ」'],then:[[],[
    ro('……う、うん。\n……地味……地味……'),GOD('……本当にそれでいい？'),
    {choice:null,options:['「目立っていいよ」'],then:[[]]}]]},
  sh('目立っていいよ。\n俺、モブだし。\n主役ってガラじゃないし。'),
  sh('……それに、目立つ仲間が\nいた方が、物語は面白い。'),
  GOD('…………。\n合格！'),
  {flash:'#ffffff',time:.5},{sfx:'p_jingle'},
  {js:G=>{const c=G.state.chars.rough;if(c){c.name=c.name.replace(/（仮）/g,'');if(D.sprites.rough_full)c.sprite='rough_full';}}},
  {give:[['k_rough_notice',1],['w_rough_pencil',1]]},{set:'f_rough_hired'},
  ro('……塗られた。\nラフ、ちゃんと、描けてる……！'),
  ro('やったー！\n採用！ 本採用！\n正社員！'),
  sh('最後のは違う。')];
E.ev_c6_back_to_white=[{fade:'out',time:.6},
  {vehicle:'airship',map:'world_white',x:21,y:37,dir:'down'},{js:G=>{G.state.vehicle='airship';}},
  {warp:'world_white',x:21,y:37,dir:'down',fade:false},{fade:'in',time:.6}];

/* ---------------------------------------------------------------- C6-09 聖剣ツヅキ (kanna_workshop) */
GAME.patchMap('kanna_workshop',{variants:{gustav:[{if:ch6,talk:'ev_c6_gustav'}]}});
E.ev_c6_gustav=[
  {if:'f_c6_sword',then:[GUS('頁が増えりゃ、\nツヅキも強くなる。\n……推敲もやってくべか？'),{forge:true},{end:true}]},
  GUS('来たか。\n……あの売れねえ剣、\n持ってきたべな。'),
  sh('ああ。\n名もなき兵士の剣。'),
  GUS('いい剣にはな、\n何回も書き直された\n銘が入ってるもんだ。'),
  GUS('その剣の銘は空っぽだ。\nだから、なんでも入る。'),
  GUS('おめえが集めてきた\n「続き」を、入れるべ。'),
  {if:{js:()=>C6.pages().length<5},then:[
    {js:G=>{G.state.vars.c6_need=5-C6.pages().length;}},
    GUS('……まだ足りねえ。\nあと{var:c6_need}枚、\n続きを集めてこい。'),{end:true}]},
  {fade:'out',time:.5},
  {js:async G=>{for(const id of C6.pages()){await G.ui.say({text:'「'+PAGES[id]+'」',pos:'middle',auto:1.1});G.sfx('hit');}}},
  {if:'f_s7_5',then:[N('アン','anne')('親方、羽ペン、\nここに入れます！'),...page('s7'),{set:'f_s7_6'}]},
  {fade:'in',time:.5},{flash:'#ffffff',time:.6},
  GUS('……銘は、おめえが付けろ。'),
  sh('……ツヅキ。\n聖剣、ツヅキ。'),
  {js:G=>{const st=G.state;for(const c of Object.values(st.chars))for(const k in c.equip||{})if(c.equip[k]&&(c.equip[k].id||c.equip[k])==='w_nameless')c.equip[k]=null;
    if(G.sys.count('w_nameless')>0)G.sys.take('w_nameless',1);}},
  {give:'w_tsuzuki'},{set:['f_c6_sword','f_c6_tsuzuki_ok']},
  sys('続きの頁は この後も 集められる。\n（頁1枚につき ツヅキの攻撃力+2）'),
  note('c6_goal','終幕の塔の頂上へ。カイトに会う。')];

/* ---------------------------------------------------------------- C6-10 Kaito (tower_5f) */
const ch5Kaito=E.ev_tower_5f_kaito_stage;
E.ev_tower_5f_kaito_stage=[{if:{var:'chapter',eq:6},then:[{call:'ev_c6_kaito'}],else:ch5Kaito||[]}];
E.ev_c6_kaito=[
  {if:'f_c6_kaito',then:[{end:true}]},
  {move:'player',path:'to 12,7',speed:4,face:'up'},
  ka('……来たんだ。'),sh('来たよ。'),
  ka('……僕、消えなかった。\n外の人だから、だって。\n終わった物語の中に、'),
  ka('一人で、ずっと残るんだって。\n……帰れもしないで。'),
  ka('笑っていいよ。\n全部、僕のせいだ。'),
  sh('笑わない。\n……半分は、俺のせいでもある。\n百回、閉じ込めたのは俺だ。'),
  ka('…………。'),
  sh('なあ。ナレーターは\n「終わった物語に外はない」\nって言ったよな。'),
  sh('じゃあ、終わらせなきゃいい。\n「完」じゃなくて、\n「つづく」で閉じる。'),
  ka('……そんな結末、\nあるの？'),
  sh('知らない。\nデバッガーの勘だ。'),
  sh('仕様にないなら、\n仕様を書き換える。\n……お前、筆持ってるだろ。'),
  ka('……これで、\n王様を書き換えた。\nリゼットを騙した。'),
  ka('この筆で、\n何か一つでも\nいいことができるかな。'),
  sh('できる。\n最後の一画は、\nいいことに使う。'),
  {if:inP('milka'),then:[mi('勇者。\n……百一回目は、\n余と同じ側で戦え。'),ka('……君に剣を向けずに\n済むの、初めてだ。')]},
  {if:inP('lisette'),then:[li('……カイト。\n帰りたいなら、\n一緒に帰り道を探そう。'),ka('……リゼット。\nごめん。'),li('私も。')]},
  ka('……分かった。\n最後まで、付き合う。'),
  ka('もうロードはできない。\n一回きりの、本番だ。'),
  sh('一回きりじゃないさ。\n……栞なら、ここにある。'),
  {npc:'kaito_stage',set:{hidden:true}},
  joinNow('kaito'),{js:G=>{const c=G.state.chars.kaito;if(c&&c.equip&&!c.equip.weapon){G.sys.give('w_crown_brave',1);if(G.sys.equip)G.sys.equip(c,'weapon','w_crown_brave');}}},
  {give:'k_red_brush'},...page('kaito'),{set:'f_c6_kaito'},
  note('c6_goal','塔の頂上の奥、白いスタッフロールの階段へ。')];

/* ---------------------------------------------------------------- C6-11 Spoiler (tower_5f stairs) */
E.ev_tower_5f_endroll_entry=[
  {if:'f_c6_spoiler',then:[{end:true}]},
  {if:'!f_c6_kaito',then:[sh('……空に、白い文字が\n逆さに伸びてる。\n先に、あいつと話さないと。'),{move:'player',path:'D',speed:4},{end:true}]},
  {if:'!f_c6_sword',then:[ka('文字が足場にならない……\n何か、物語を繋ぐものが要る。'),{move:'player',path:'D',speed:4},{end:true}]},
  sys('白いスタッフロールの足元が、\n階段になった。'),
  N('スポイラー')('おっと、ここから先は\nネタバレ注意だよ。'),
  N('スポイラー')('教えてあげようか？\nこの先、君たちは――'),
  {if:inP('patty'),then:[pa('言うな！')],else:[sh('言うな！')]},
  N('スポイラー')('えー？ 言いたいなあ。\n次に何をするかも、\n全部わかるんだよね。'),
  {battle:'g_c6_b16',win:[
    N('スポイラー')('……ちぇっ。\n結末、言いたかったのに。'),
    sh('結末は、自分で見る。'),
    {set:'f_c6_spoiler'},{warp:'endroll_inn',x:7,y:8,dir:'up'}]}];

/* ---------------------------------------------------------------- C6-12 endroll */
E.ev_inn_endroll_inn=[
  N('ダリア','dahlia')('毎度！ 最終店舗、\n開店だよ！ 世界の果てでも\n宿は要るさ！'),
  N('ダリア','dahlia')('お代はいらないよ。\n……全部終わったら、\nまた一号店に泊まりにおいで。'),
  {if:'!f_s4_6',then:[
    N('ダリア','dahlia')('……それとね。\n宿帳に、あんたたち全員の\n名前、書いてっておくれ。'),
    sys('宿帳に、仲間全員の名前を書いた。'),...page('s4'),{set:'f_s4_6'}]},
  {inn:{price:0}}];
E.ev_endroll_inn_dahlia=E.ev_inn_endroll_inn;
const THX=[['s1','ポッコ','最後の舞台、出番もらいます！'],['s2','ミーナ','健やかなる時も、白紙の時も――つづきの時も！'],['s3','ベルトラン','心得第一条：人を守れ。以下、余白。'],
  ['s4','ダリア','毎度！ 寝る子は育つ！'],['s5','プルル','ぼく、勇者スライム！'],['s6','ティモ','最後の頁、みんなを描いたよ。'],['s7','アン','親方と一緒に、打ちました！'],['s8','ヴァレリウス','未来に投資しますぞ、ほっほっ！']];
THX.forEach(([s,who,t],i)=>{E['ev_endroll_thanks'+(i+1)]=[{if:{all:['f_'+s+'_6','!f_c6_thx'+(i+1)]},then:[{set:'f_c6_thx'+(i+1)},{sfx:'p_jingle'},{say:t,who}]}];});
GAME.patchMap('endroll_cast',{triggers:[{id:'c6_pokko_line',x:1,y:24,w:22,on:'step',event:'ev_c6_cast_pokko',if:'!f_c6_cast_pokko'}]});
E.ev_c6_cast_pokko=[{set:'f_c6_cast_pokko'},sys('「ポッコ ……… やられ役」の行を踏んだ。\n……どこかで小さく「ぐわー」と聞こえた。')];
GAME.patchMap('endroll_staff',{triggers:[
  {id:'c6_director',x:1,y:24,w:22,on:'step',event:'ev_c6_staff_director',if:'!f_c6_staff1'},
  {id:'c6_debugger',x:1,y:14,w:22,on:'step',event:'ev_c6_staff_debug',if:'!f_c6_staff2'}]});
E.ev_c6_staff_director=[{set:'f_c6_staff1'},sys('「企画・監督　語部 完」\n……その行だけ、黒く焦げている。'),sh('……最初から、名乗ってたのか。')];
E.ev_c6_staff_debug=[{set:'f_c6_staff2'},sys('「デバッグ　（空欄）」'),sh('ここ、空欄だったな。'),
  {sfx:'p_type'},sys('（'+PL+'は 指で 空欄に 自分の名前を書いた）'),sh('……仕事はしたからな。')];
GAME.patchMap('endroll_thanks',{npcs:[{id:'c6_mark_last',sprite:'savepoint_shard',x:12,y:4,dir:'down',static:true,noTurn:true,talk:'ev_c6_mark_last',if:ch6}]});
E.ev_c6_mark_last=[{if:'!f_c6_bm_last',then:[sh('……最後の栞だ。\n挿しとくぞ。'),{flash:'#ffffff',time:.4},{set:'f_c6_bm_last'},{heal:'all'}]},{saveMenu:true}];

/* ---------------------------------------------------------------- C6-13 / C6-14 final */
C6.stroke=()=>new Promise(res=>{const strokes=6;
  const w={modal:true,layer:'over',t:0,n:0,done:0,
    update(dt){this.t+=dt;if(this.done){this.done+=dt;if(this.done>3.2){G.ui.close(this);res();}return;}
      if(G.P('ok')&&this.t>.3){this.n++;this.t=0;G.sfx('p_type');if(this.n>=strokes){this.done=.01;G.sfx('p_jingle');}}},
    draw(g){const d=this.done;g.fillStyle=d?`rgb(${255},${Math.round(255-60*Math.min(1,d))},${Math.round(255-120*Math.min(1,d))})`:'#ffffff';g.fillRect(0,0,W,H);
      g.textAlign='center';g.textBaseline='middle';const cx=W/2,cy=H/2-10;
      if(d>1){g.globalAlpha=Math.min(1,(d-1)/.6);g.font='bold 200px "Yuji Syuku", serif';g.fillStyle='#101018';g.fillText('続',cx,cy);g.globalAlpha=1;}
      else{g.font='bold 200px "Yuji Syuku", serif';g.fillStyle='#101018';g.fillText('完',cx+40,cy);
        // 糸偏: く, く, 横, 縦, 点, 点 drawn in red, left of 完
        g.strokeStyle='#d01828';g.lineWidth=12;g.lineCap='round';const L=cx-110,T=cy-80;
        const S=[[[L+30,T],[L+10,T+30],[L+34,T+44]],[[L+40,T+34],[L+14,T+70],[L+50,T+80]],[[L+8,T+96],[L+64,T+88]],[[L+36,T+90],[L+36,T+170]],[[L+18,T+120],[L+8,T+146]],[[L+54,T+120],[L+64,T+144]]];
        for(let i=0;i<Math.min(this.n,6);i++){g.beginPath();S[i].forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();}
        if(this.n<6&&Math.floor(G.time*2)%2){g.font=FONT(16);g.fillStyle='#606070';g.fillText('（決定ボタンで 一画ずつ 書き足す）　'+this.n+'／6',cx,H-40);}}
      g.textAlign='left';}};
  G.ui.push(w);});
const P=(id,line)=>({if:inP(id),then:[line]});
E.ev_c6_final=[
  {if:'f_c6_final',then:[{end:true}]},
  {move:'player',path:'to 9,9',speed:4,face:'up'},
  NAR('おや。\nまだ続いておりましたか。'),
  NAR('しつこい読者様ですね。\nもう、エンドロールは\n流れたというのに。'),
  sh('エンドロールのあとに\nおまけがあるのは、\nお約束だろ。'),
  NAR('…………。'),
  NAR('物語は、終わるから\n美しいのです。\n終わらない物語は、ただ腐る。'),
  P('milka',mi('腐らせはせん。\n余が、毎晩芝居を変えて\nやるからな。')),
  P('patty',pa('毎日、新しい記事を\n書きます。')),
  P('honest',ho('毎朝、お茶を淹れます。')),
  P('rough',ro('毎回、新しい案を出すよ！')),
  P('lisette',li('民が、毎日昼寝をします。')),
  P('kaito',ka('……毎日、帰る家がある。')),
  sh('毎回、ちゃんと保存しとく。'),
  sh('それが「続き」だ。\n地の文。'),
  NAR('……では。\n今度こそ、終わらせましょう。'),
  {battle:'g_c6_b17a',win:[
    {say:'……では、少し早いですが――\nエンドロールを。',who:'ナレーター'},
    {battle:'g_c6_b17b',win:[
      ka('……ロールが止まった。\n初めて見た。'),
      {js:G=>{for(const c of G.sys.party()){const st=G.sys.stats(c);if(c.hp>0){c.hp=Math.min(st.mhp,c.hp+Math.round(st.mhp*.5));c.mp=Math.min(st.mmp,c.mp+Math.round(st.mmp*.3));}else c.hp=Math.round(st.mhp*.3);}}},
      {say:'（仲間の声が、背中を押した。\n　体力が 少し 戻った）',pos:'middle'},
      {battle:'g_c6_b17c',win:[{call:'ev_c6_after_final'}]}]}]}];
E.ev_c6_after_final=[
  {set:'f_c6_final'},{stopMusic:true},{shake:.8,power:3},
  {say:'……なぜ……\n物語は、終わらねば……',who:'ナレーター'},
  sh('終わるよ。いつかは。\nでも、それはお前が\n決めることじゃない。'),
  ka('……'+PL+'。'),sys('（カイトが 王家の赤筆を 差し出した）'),
  ka('君が書け。'),sh('……いいのか。'),
  ka('僕が書いたら、\nまた「帰りたい」って\n書いちゃいそうだから。'),
  ka('君は、この世界の\n栞だろ。'),
  P('rough',ro('下書き、手伝うよ！')),
  {js:async()=>{await C6.stroke();}},
  {music:'bgm06'},
  {say:'……………………。',who:'ナレーション'},
  sh('こうして、\n物語は――'),
  sh('……いや。\nここは、みんなで言おう。'),
  {say:'つづく！',who:'全員'},
  {js:()=>{D.commands.fight.name='たたかう';}},
  {set:'f_c6_done'},
  {if:{js:()=>!!(D.events.ev_ep_start&&D.events.ev_ep_start.length)},then:[{call:'ev_ep_start'}],else:[
    {fade:'out',time:1.5},sys('（エピローグは 準備中です）'),{toTitle:true}]}];

/* ---------------------------------------------------------------- §5 residents (S1–S8) */
const T=(map,npc,id,script,cond)=>{E[id]=script;GAME.patchMap(map,{variants:{[npc]:[{if:cond?{all:[ch6,cond]}:ch6,talk:id}]}});};
const SPAWN=(map,npcs)=>GAME.patchMap(map,{npcs:npcs.map(n=>({dir:'down',...n,if:n.if?{all:[ch6,n.if]}:ch6}))});
// S1 pokko
T('yarare_longhouse','pokko','ev_c6_s1',[
  {if:'f_s1_6',then:[N('ポッコ','pokko')('最後の舞台、\n出番もらいます！'),{end:true}]},
  N('ポッコ','pokko')('……白い……\nおれ、台詞、なんだっけ……'),
  {if:'f_s1_5',then:[sh('預かってた台詞だ。\n本番で、もらうんだろ。')],else:[sys('（倉庫の奥で、ポッコの没台詞の紙を見つけた）'),sh('これ、お前の台詞だ。')]},
  {flash:'#ffffff',time:.3},
  N('ポッコ','pokko')('ここは通さねえ！\n……へへっ、色、戻った！\n最後の舞台、出番もらいます！'),
  ...page('s1'),{set:'f_s1_6'}]);
// S2 mina & jean (mitra_church)
SPAWN('mitra_church',[{id:'c6_mina',sprite:'mina',x:6,y:4,dir:'up',talk:'ev_c6_s2',if:'!f_s2_6'},{id:'c6_jean',sprite:'jean',x:7,y:4,dir:'up',talk:'ev_c6_s2',if:'!f_s2_6'}]);
E.ev_c6_s2=[
  N('ミーナ','mina')('白くなっちゃったけど……\nもう一回、誓い直したくて。'),
  N('神父','priest')('では……健やかなる時も、'),
  N('ジャン','jean')('白紙の時も。'),
  N('ミーナ','mina')('……つづきの時も！'),
  {flash:'#ffffff',time:.4},{give:'i_wedding',n:2},...page('s2'),{set:'f_s2_6'},{remove:'c6_mina',persist:false},{remove:'c6_jean',persist:false}];
// S3 bertrand (mitra_inn)
SPAWN('mitra_inn',[{id:'c6_bertrand',sprite:'bertrand',x:9,y:4,talk:'ev_c6_s3',if:'!f_s3_6'}]);
E.ev_c6_s3=[
  N('ベルトラン','bertrand')('規則書が、白紙になった。\n……ならば、書けばいい。'),
  sys('（ベルトランは 新しい規則書の 第一頁を書いた）\n「心得第一条：人を守れ。以下、余白」'),
  N('ベルトラン','bertrand')('……これを持っていけ。\n盾の心得だ。'),
  {give:'a_bertrand_rules'},...page('s3'),{set:'f_s3_6'},{remove:'c6_bertrand',persist:false}];
// S5 pururu (mitra outskirts)
SPAWN('mitra',[{id:'c6_pururu',sprite:'pururu',x:13,y:20,talk:'ev_c6_s5',if:'!f_s5_6'}]);
E.ev_c6_s5=[
  N('プルル','pururu')('白紙の獣が 村に来る！\n……ぼく、戦う！'),
  {battle:'g_c6_e54',guests:[{id:'pururu',lv:30}],win:[
    N('プルル','pururu')('ぼく、勇者スライム！'),{give:'i_bandage',n:5},...page('s5'),{set:'f_s5_6'},{remove:'c6_pururu',persist:false}]}];
// S6 timo (cap_lodging)
T('cap_lodging','timo_c','ev_c6_s6',[
  {if:'f_s6_6',then:[N('ティモ','timo')('絵本、読んでね。\n最後の頁が、いちばん好き。'),{end:true}]},
  {if:'!f_c6_patty',then:[N('ティモ','timo')('……パティさんが、\n日報社で ずっと刷ってるの。'),{end:true}]},
  {if:{js:()=>has('k_s6_draft')},then:[N('ティモ','timo')('あの下書き、\n持っててくれたんだ。\n……最後の頁、描くね。')],else:[N('ティモ','timo')('……一から、描くね。\n最後の頁。')]},
  {fade:'out',time:.4},{wait:.6},{fade:'in',time:.4},
  N('ティモ','timo')('白い窓に、\nみんなの絵。\n……できた！'),
  {give:'k_c6_picturebook'},...page('s6'),{set:'f_s6_6'}]);
// S8 valerius (capital)
SPAWN('capital',[{id:'c6_valerius',sprite:'valerius',x:8,y:7,talk:'ev_c6_s8',if:'!f_s8_6'}]);
E.ev_c6_s8=[
  N('ヴァレリウス','valerius')('金は白くならんと\n思っておりましたが……\n白くなりましたな。'),
  N('ヴァレリウス','valerius')('……ほっほ。\nならば、使い道は一つ。\n未来に、投資しますぞ。'),
  {gold:50000},...page('s8'),{set:'f_s8_6'},{remove:'c6_valerius',persist:false}];

/* ---------------------------------------------------------------- §7 town lines */
T('capital','fruit','ev_c6_fruit',[N('果物屋')('リンゴが赤い！\n……赤は縁起がいいんだ、やっぱり')],'f_c6_bm_capital');
T('capital','gordon','ev_c6_gordon',[N('ゴードン','gordon')('グランデ日報、手伝ってる。\n悪くないな、本当のことを書くのは')],'f_c6_bm_capital');
T('capital','priest','ev_c6_priest',[N('神官')('大栞堂の板、外しました。\n新しい栞を、ありがとう')],'f_c6_bm_capital');
T('castle_3f','garon_boss','ev_c6_garon',[N('ガロン','garon')('勇者殿……いや、'+PL+'殿。\n王都は俺が守る')]);
T('mitra_chief','johan','ev_c6_johan',[N('村長ヨハン')('ヒビの入った栞が、\nまだ灯っていますよ')]);
T('yarare_school','hotai','ev_c6_hotai',[N('ホータイ先生')('勇者のロールか。\nモブが勇者を演じる……\n良い配役じゃ')]);
T('yarare_laundry','surako','ev_c6_surako',[N('スラ子')('プルルが帰ってきたら、\n勇者のマント縫って\nあげなきゃね')]);
T('kanna','dwarf1','ev_c6_dwarf',[N('ドワーフ職人')('炉の火だけは、\n白くならなかったべ')]);
T('airship','helmsman','ev_c6_helm',[N('操舵手のゴブリン')('最後の舞台へ、\n全速前進！')]);
T('castle_1f','nyankov','ev_c6_nyankov',[sys('ニャンコフ卿は 玉座の足元で 寝ている。')]);

/* ---------------------------------------------------------------- Debug helper: GAMEDEBUG.startChapter(6[,stage]) */
function startC6(stage='start'){
  const S=G.sys;G.ev.abort();G.ui.clearAll();if(G.ch5&&G.ch5.setFlip)G.ch5.setFlip(false);
  S.newGame();const st=G.state;
  const LV={start:36,roam:38,sword:40,kaito:41,endroll:43,final:44}[stage]||36;
  st.flags.f_p_player_named=true;st.vars.chapter=6;
  for(const f of ['f_p_done','f_c1_done','f_c2_done','f_c3_done','f_c4_done','f_c5_done','f_c5_kaito','f_c5_lisette','f_c5_curtain','f_c6_start','f_s1_5','f_s2_5','f_s6_5','f_s7_5'])st.flags[f]=true;
  S.join('shiori',{lv:LV,active:true,silent:true});st.party=['shiori'];
  if(st.chars.shiori)st.chars.shiori.sprite='shiori_gold';
  st.gold=20000;S.give('i_bread2',10);S.give('i_bell',5);S.give('k_airship_key',1);
  if(stage!=='start'){Object.assign(st.flags,{f_c6_resume:true,f_c6_title:true,f_c6_milka_stage:true,f_c6_bm_castle:true});S.give('k_yakufuda5',1);}
  const joinAll=ids=>{for(const id of ids)S.join(id,{lv:LV,active:st.party.length<4,silent:true});};
  if(['sword','kaito','endroll','final'].includes(stage)){joinAll(['patty','milka','honest','lisette','rough']);
    Object.assign(st.flags,{f_c6_patty:true,f_c6_milka:true,f_c6_honest:true,f_c6_lisette:true,f_c6_rough:true,f_c6_airship:true,f_c6_milka_stage:false});
    st.vars.c6_pages=['patty','milka','honest','lisette','rough'];S.give('k_page',5);st.vehicles.airship={map:'world_white',x:31,y:7,dir:'down'};}
  if(['kaito','endroll','final'].includes(stage)){st.flags.f_c6_sword=true;S.give('w_tsuzuki',1);}
  if(['endroll','final'].includes(stage)){joinAll(['kaito']);st.flags.f_c6_kaito=true;st.flags.f_c6_spoiler=true;st.vars.c6_pages.push('kaito');S.give('k_page',1);}
  if(st.roster)for(const id of st.roster)S.healChar(st.chars[id]);
  const POS={start:['black_resume',7,7,'down'],roam:['castle_1f',19,12,'down'],sword:['kanna_workshop',8,9,'up'],kaito:['tower_5f',12,15,'up'],endroll:['endroll_inn',7,7,'up'],final:['endroll_core',9,13,'up']}[stage]||['castle_1f',19,12,'down'];
  G.field.enter(...POS);G.fx.setFade(0);
  if(stage==='start')return G.ev.run('ev_c6_start');
  return G.ev.run(async()=>{await G.field.runEnterEvents();});
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===6?startC6(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
