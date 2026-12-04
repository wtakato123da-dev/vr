/* data/main/epilogue.js — エピローグ (written directly from design/chapters/epilogue.md).
   Entry: ev_ep_start (called by ch6's ev_c6_after_final; f_c6_done set).
   E-01 world_recolor → E-02 after-story cuts (capital / mitra / yarare / kanna / ferry) → E-03 afterword_door →
   E-04 theater_new → E-05 end card (normal) | E-06 earth_home / earth_shop / "to you" (true end) → E-07 last save → title.
   True end: f_s1_6 … f_s8_6 all set + f_rough_hired.  Meta: cleared=true (title idle chatter), trueTitle stays on.
   No narration window in the epilogue (design rule) — party members narrate in normal windows.
   Debug: GAMEDEBUG.startChapter(7[,'true']) — jumps straight into the epilogue with a full party. */
(()=>{
const G=GAME,D=G.def,W=G.W,H=G.H;
const E=D.events;
const EP=G.ep=G.ep||{};
const sh=(t,f)=>({say:t,who:'@shiori',face:f||'shiori'});
const mi=(t,f)=>({say:t,who:'@milka',face:f||'mirka'});
const ho=(t)=>({say:t,who:'@honest',face:'honest'});
const pa=(t)=>({say:t,who:'@patty',face:'patty'});
const li=(t)=>({say:t,who:'@lisette',face:'lisette'});
const ro=(t)=>({say:t,who:'@rough',face:'rough'});
const ka=(t,f)=>({say:t,who:'@kaito',face:f||'kaito'});
const N=(who,face)=>(t)=>({say:t,who,face:face||null});
const PL='{name:shiori}';
const S8=[1,2,3,4,5,6,7,8].map(n=>'f_s'+n+'_6');
EP.isTrue=()=>{const f=G.state.flags;return S8.every(k=>f[k])&&!!f.f_rough_hired;};
const FONT=(s,b)=>(b?'bold ':'')+s+'px DotGothic16, monospace';
// a cut: warp to a map (no enter events), hide the player, fade in
const cut=(map,x,y)=>[{fade:'out',time:.5},{warp:map,x,y,dir:'down',fade:false,enterEvents:false},{hidePlayer:true},{fade:'in',time:.6}];
const other=(place)=>({say:place+'――それはまた、別のお話。',pos:'middle'});

/* card widget: centred handwriting-like text, optional hold seconds, optional ♪ */
EP.card=(lines,hold=5,note=false)=>new Promise(res=>{const w={modal:true,layer:'over',t:0,
  update(dt){this.t+=dt;if(this.t>hold+1.2&&(G.P('ok')||this.t>hold+6)){G.ui.close(this);res();}},
  draw(g){g.fillStyle='#0c0a14';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';
    lines.forEach((s,i)=>{const a=Math.max(0,Math.min(1,(this.t-i*.9)/1));g.globalAlpha=a;g.font=FONT(i===0?24:20,i===0);g.fillStyle='#f4ecd8';g.fillText(s,W/2,H/2-60+i*46);});
    if(note&&this.t>lines.length*.9+1){g.globalAlpha=Math.min(1,this.t-lines.length*.9-1);g.font=FONT(22,true);g.fillStyle='#ff8090';g.fillText('♪',W/2+86,H/2-60+(lines.length-1)*46);}
    g.globalAlpha=1;g.textAlign='left';}};G.ui.push(w);});

const MEMBERS=[['milka','mirka',6,5],['honest','honest',5,6],['patty','patty',10,6],['lisette','lisette',11,5],['rough','rough',4,5],['kaito','kaito',8,4]];
E.ev_ep_start=[
  {noMenu:true},{encounters:false},{stopMusic:true},
  {js:G=>{const st=G.state;if(G.ch5&&G.ch5.setFlip)G.ch5.setFlip(false);D.commands.fight.name='たたかう';st.vehicle=null;}},
  /* E-01 */
  ...cut('world_recolor',32,24),{music:'bgm31'},
  {camera:{x:18,y:8},time:3},{camera:{x:44,y:36},time:4},{camera:'player'},
  pa('こうして、白くなった世界は\n少しずつ、思い出していった。'),
  pa('――って書くと、\nナレーターみたいですね。\nやめときます。'),
  /* E-02 capital */
  ...cut('capital',19,15),
  N('国王','king')('ふぁ……よく寝た。\n……昼寝ができる国に、\n戻ったのう。'),
  N('ニャンコフ卿','nyankov')('……にゃ。\n……つづけ。'),
  N('ガロン','garon')('しゃ、喋ったぁぁ！？'),
  {if:'f_s8_6',then:[N('ヴァレリウス','valerius')('元老会、本日から全面公開ですぞ。\n……ほっほっ、見られていると\n緊張しますな。')],else:[other('元老会の行方は、')]},
  {if:'f_s6_6',then:[N('ティモ','timo')('絵本、本屋さんに並んだんだ。\n……題名の「？」、取ろうかな。\n……やっぱり、取らない。')],else:[other('少年の絵本の行方は、')]},
  {say:'グランデ日報　一面「世界、つづく」',pos:'middle'},
  N('編集長')('パティ！ 次の号は！'),pa('書きます！ 毎日！'),
  {if:'f_s2_6',then:[{say:'パン屋に、新しい看板。\n「ジャンとミーナの店」',pos:'middle'}],else:[other('パン屋の二人のことは、')]},
  /* mitra */
  ...cut('mitra',15,12),
  {if:{all:['f_s3_6','f_s5_6']},then:[N('ベルトラン','bertrand')('心得第一条！'),N('プルル','pururu')('人を守れ！')],else:[other('見張り台の上のことは、')]},
  {if:'f_s4_6',then:[N('ダリア','dahlia')('全国四十店舗突破！\n……没界の出張所も、\nちゃんと営業中だよ！')],else:[other('宿屋の女将のことは、')]},
  N('村長ヨハン')('ヒビも、村の歴史ですから。'),
  /* yarare */
  ...cut('yarare',15,14),
  {if:'f_s1_6',then:[{say:'王立大劇場『魔王と栞の物語』\n手下その一（台詞あり）：ポッコ',pos:'middle'},N('ポッコ','pokko')('台詞、三つに増えました！')],else:[other('やられ役の青年のことは、')]},
  N('ドッスン','dossun')('組合、今年も全員出番ありだ！'),
  /* kanna */
  ...cut('kanna',12,10),
  {if:'f_s7_6',then:[N('グスタフ','gustav')('アン、それは三稿だべ'),N('アン','anne')('四稿です！'),N('グスタフ','gustav')('……やるべ')],else:[other('推敲師の師弟のことは、')]},
  /* ferry */
  ...cut('ferry_n',6,5),
  N('オカメさん','okame')('にぎやかになったねえ……\nあたしゃ、うるさいのは\n嫌いじゃないよう……'),
  /* E-03 afterword door */
  {fade:'out',time:.6},{warp:'afterword_door',x:8,y:7,dir:'up',fade:false,enterEvents:false},{hidePlayer:false},
  ...MEMBERS.map(([id,sp,x,y])=>({if:{js:()=>G.state.roster.includes(id)||id==='kaito'},then:[{spawn:{id:'ep_'+id,sprite:sp,x,y,dir:'up',solid:false},persist:false}]})),
  {spawn:{id:'ep_thomas',sprite:'thomas',x:12,y:3,dir:'down',solid:false},persist:false},
  {if:'f_rough_hired',then:[{npc:'ep_rough',set:{sprite:'rough_full'}}]},
  {fade:'in',time:.6},
  N('トマス','thomas')('物語が「つづく」で\n閉じた時だけ、この扉は\n現れる。'),
  N('トマス','thomas')('外から来た者は、\nここから帰れる。\n……帰りたければ、の話じゃが。'),
  ka('…………。'),ka('……帰るよ。\nカレー、さすがに\n食べないと。'),
  mi('……ふん。\n次に来る時は、\n客として来い。'),
  ka('観光で来るよ。\n……チケット、取っといて。'),mi('最前列じゃ。'),
  ho('お茶菓子を、\nご用意しておきます。'),
  pa('帰ったら、こっちの話、\n誰かに話してください。\n取材料はいりません！'),
  ro('あっちの世界でも、\nラフのこと忘れないでね！\n採用されたんだから！'),
  li('カイト。\n……いつか、また。'),
  ka('うん。いつか、また。\n……リゼット、\n朝ごはん、ちゃんと食べてね。'),
  li('な……っ！\nあれは、その……！'),
  {face:'ep_kaito',dir:'down'},
  ka('……君は、帰らないの？'),
  sh('俺は向こうじゃ、\nもう終わってる側だからな。'),
  sh('それに――\n俺の帰る場所は、\nセーブポイントだ。'),
  ka('……そっか。\nじゃあ、ちゃんと\n保存しといてよ。この世界。'),
  sh('任せろ。\n仕事だ。'),
  {move:'ep_kaito',path:'to 8,2',speed:3},{flash:'#ffffff',time:.6},{sfx:'p_curtain'},{remove:'ep_kaito',persist:false},{wait:.8},
  {set:'f_e_kaito_home'},
  /* E-04 theater */
  {fade:'out',time:.8},{warp:'theater_new',x:15,y:16,dir:'up',fade:false,enterEvents:false},
  {spawn:{id:'ep_milka2',sprite:'mirka_star',x:16,y:16,dir:'left',solid:false},persist:false},
  {fade:'in',time:.8},{music:'bgm30'},
  mi('……緊張しておるのか、相棒。','mirka_star'),
  sh('モブが舞台袖で\n緊張してちゃダメか。'),
  mi('ダメじゃ。\nそなたは今日、\n主役の相棒の役じゃからな。','mirka_star'),
  sh('……結局、相棒は\n決定事項なんだな。'),
  mi('魔王の決定は、\nぜったいじゃ。','mirka_star'),
  ho('魔王様、開演五分前で\nございます。'),
  {if:'f_s1_6',then:[N('ポッコ','pokko')('本番五分前でーす！\n……ガマ親分の真似です！')]},
  {sfx:'p_curtain'},
  mi('行くぞ、'+PL+'。','mirka_star'),mi('余の相棒、\n出番じゃぞ。','mirka_star'),
  {parallel:[[{move:'player',path:'to 15,13',speed:3}],[{move:'ep_milka2',path:'to 16,13',speed:3}]]},
  {flash:'#fff8d0',time:.5},{say:'（拍手）',pos:'middle'},
  {if:'f_rough_hired',then:[
    {spawn:{id:'ep_rough2',sprite:'rough_full',x:18,y:11,dir:'down',solid:false},persist:false},
    {switch:{var:'f_rough_line'},cases:{1:[ro('ボツでも、ここにいる！')],2:[ro('描きかけ上等！')],3:[ro('（仮）は伊達じゃない！')]},default:[ro('ボツでも、ここにいる！')]}],
    else:[{say:'書き割りの隅に、半分 下書きの 女の子が 小さく 描かれている。',pos:'middle'}]},
  {fade:'out',time:1.2},{hidePlayer:true},
  {if:{js:()=>EP.isTrue()},then:[{call:'ev_ep_true'}],else:[
    {warp:'end_card',x:8,y:7,fade:false,enterEvents:false},{fade:'in',time:.01},
    {js:async()=>{await EP.card(['めでたし、めでたし。','――そして物語は、','　　　つづく。'],5);}}]},
  {stopMusic:true},
  {call:'ev_ep_save'}];
/* E-06 true ending */
E.ev_ep_true=[
  {set:'f_true_end'},
  {warp:'earth_home',x:7,y:8,dir:'up',fade:false,enterEvents:false},
  {spawn:{id:'ep_kaito_u',sprite:'kaito_uniform',x:7,y:7,dir:'up',solid:false},persist:false},
  {fade:'in',time:1},{music:'bgm36'},
  ka('…………。','kaito_uniform'),
  {spawn:{id:'ep_mom',sprite:'townwoman',x:7,y:2,dir:'down',solid:false},persist:false},
  N('母')('……海翔？\n遅かったね。'),
  N('母')('カレー、温め直すね。\n……三時間も、どこ\n行ってたの。'),
  ka('……三時間。','kaito_uniform'),
  ka('……うん。ちょっと、\n遠くまで。','kaito_uniform'),
  ka('……ただいま。','kaito_uniform'),
  {fade:'out',time:1.2},
  {warp:'earth_shop',x:7,y:8,dir:'up',fade:false,enterEvents:false},
  {spawn:{id:'ep_kaito_c',sprite:'kaito_casual',x:7,y:5,dir:'up',solid:false},persist:false},
  {fade:'in',time:.01},{titleCard:'数年後',time:2.2},{fade:'in',time:.8},
  ka('……こんなゲーム、\nあったっけ。','kaito_casual'),
  {say:'カセットのラベル『ミルフォリア』',pos:'middle'},
  {flash:'#ffffff',time:.4},
  sh('よう。\nつづき、やる？'),
  {fade:'out',time:1.2},
  {warp:'end_card',x:8,y:7,fade:false,enterEvents:false},{fade:'in',time:.8},{music:'bgm31'},
  sh('……なあ。\n最後に、あんたに。'),
  {js:G=>{G.state.vars.ep_saves=G.state.saves||1;}},
  sh('ここまで付き合ってくれて、\nありがとな。\n{var:ep_saves}回も、栞はさんでくれて。'),
  sh('あんたにも、あんたの\n物語がある。\nそっちは、ロードできない。'),
  sh('でも、つづきは\nちゃんとある。'),
  sh('……またな。'),
  {js:async()=>{await EP.card(['めでたし、めでたし。','――そして物語は、','　　　つづく。'],5,true);}}];
/* E-07 last save */
EP.saveWidget=()=>new Promise(res=>{const w={modal:true,layer:'over',t:0,sel:0,
  update(dt){this.t+=dt;if(this.t<.6)return;if(G.P('left')||G.P('right')){this.sel^=1;G.sfx('cursor');}
    if(G.P('ok')){G.sfx('ok');G.ui.close(this);res(this.sel===0);}},
  draw(g){g.fillStyle='#000';g.fillRect(0,0,W,H);const ui=G.ui;ui.win(W/2-150,H/2-70,300,140);
    ui.txt('この冒険を',W/2,H/2-52,'#fff',FONT(18),'center');ui.txt('栞にはさみますか？',W/2,H/2-24,'#fff',FONT(18),'center');
    ui.txt('はい',W/2-60,H/2+22,'#fff',FONT(18));ui.txt('いいえ',W/2+40,H/2+22,'#fff',FONT(18));ui.hand(this.sel===0?W/2-92:W/2+8,H/2+24);}};G.ui.push(w);});
E.ev_ep_save=[
  {warp:'save_prompt',x:8,y:7,fade:false,enterEvents:false},{fade:'in',time:.01},
  {js:async G=>{
    const st=G.state;st.flags.f_cleared=true;const m=G.sys.readMeta();m.cleared=true;m.trueTitle=true;if(st.flags.f_true_end)m.trueEnd=true;G.sys.writeMeta(m);
    const yes=await EP.saveWidget();
    if(yes){// clear data: resume at the endroll corridor entrance, final boss re-playable
      const keep={map:st.map,x:st.x,y:st.y};st.flags.f_c6_final=false;st.flags.f_c6_done=false;st.vars.chapter=6;st.map='endroll_inn';st.x=7;st.y=7;st.dir='up';
      st.vars.saveName=(st.chars.shiori&&st.chars.shiori.name||'シオリ')+'の物語'+(st.flags.f_true_end?' ★':'');
      const n=await G.menu.saveMenu('save');Object.assign(st,keep);
      await G.ui.say({text:n?'はさんだ。\n……ずっと、ここにある。':'……まあ、それもありか。\n覚えてるよ、俺が。',pos:'middle'});
    }else await G.ui.say({text:'……まあ、それもありか。\n覚えてるよ、俺が。',pos:'middle'});}},
  {noMenu:false},{encounters:true},
  {toTitle:true}];
/* map stubs that the design routes through: keep them inert (sequencing lives in ev_ep_start) */
for(const k of ['ev_epilogue_theater_new','ev_epilogue_earth_home','ev_epilogue_earth_shop','ev_scene_end_card','ev_scene_save_prompt','ev_scene_title_true'])E[k]=[];
E.ev_epilogue_afterword_door=[];

/* E-08 title idle chatter (after clearing): extends the true title scene from ch6 */
const T6=D.config.trueTitleScene;
if(T6){const bu=T6.update,bd=T6.draw,be=T6.enter;
  const CHAT=[['ミルカ','……遅いのう。まだ始めぬのか'],['ホネスト','お茶が冷めてしまいます'],['パティ','次の記事、まだ白紙なんですけど！'],['ラフ','新しい案、あるよ！（仮）'],['リゼット','……朝ごはん、作ってみたんだ'],[null,'急がなくていいよ。栞は、ここにある']];
  T6.enter=function(){this.idle=0;return be&&be.call(this);};
  T6.update=function(dt){const any=['up','down','left','right','ok','cancel'].some(k=>G.P(k));this.idle=any?0:(this.idle||0)+dt;return bu.call(this,dt);};
  T6.draw=function(g){bd.call(this,g);const m=G.sys.readMeta();if(!m.cleared||(this.idle||0)<60)return;
    const k=Math.min(CHAT.length,Math.floor((this.idle-60)/3)+1);const ui=G.ui;
    for(let i=0;i<k;i++){const [who,t]=CHAT[i];const name=who||(G.state&&G.state.chars&&G.state.chars.shiori&&G.state.chars.shiori.name)||'シオリ';
      const y=24+i*26;g.fillStyle='rgba(0,0,20,.55)';g.fillRect(12,y-2,W-24,24);ui.txt(name+'「'+t+'」',20,y+2,'#fff',FONT(14));}};}

/* Debug: GAMEDEBUG.startChapter(7[,'true']) */
function startEp(mode){
  const S=G.sys;G.ev.abort();G.ui.clearAll();S.newGame();const st=G.state;
  st.flags.f_p_player_named=true;st.vars.chapter=6;Object.assign(st.flags,{f_c6_done:true,f_c6_final:true,f_c6_title:true});
  for(const id of ['shiori','milka','honest','patty','lisette','rough','kaito'])S.join(id,{lv:44,active:st.party.length<4,silent:true});
  if(mode==='true'){for(const f of S8)st.flags[f]=true;st.flags.f_rough_hired=true;st.vars.f_rough_line=2;}
  G.field.enter('endroll_core',9,9,'up');G.fx.setFade(0);
  return G.ev.run('ev_ep_start');
}
if(window.GAMEDEBUG){const prev=GAMEDEBUG.startChapter;GAMEDEBUG.startChapter=(n,...a)=>n===7?startEp(...a):prev?prev(n,...a):console.warn('startChapter: no helper for chapter',n);}
})();
