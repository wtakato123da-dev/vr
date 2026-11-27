/* data/main/ch2_art.js — chapter 2 event/UI art (chapter-2 builder).
   Sprites: c2_rat_field (B05 on the field), c2_niseruka_field (B06 on the field), c2_lever (水門レバー), c2_lift (迫りの操作盤),
            c2_ice (氷の塊), c2_backdrop (古い書き割り), c2_balcony_flag (祭りの旗).
   Event commands (GAME.ev.register, all prefixed c2_):
     {c2_goal:'text', done}        objective banner + きろく entry 'c2_goal'
     {c2_day:2, sub:'調査'}         day card (「2日目」)
     {c2_memo:true}                取材手帳: clue cards, signatures, deduction (also the k_memo field use)
     {c2_deduce:true}              deduction screen (three clue cards + 3-way conclusion) → vars.c2_ans (0..2)
     {c2_meter:true|false}         観客メーター HUD for B06 (reads vars.c2_meter, -5..+5)
     {c2_load:true}                "LOAD" flash (white flash + text + SFX) — battle or field
     {c2_party:true|false}         confetti + fireworks over the field (non-modal, layer 'under')
     {c2_spot:'npcId'|'player'|false, r}   spotlight darkness around an actor
   Shop prices: festival day (vars.c2_day 3, chapter 2) 10 % off everywhere; ミーナのパン屋 20 % off after f_s2_2. */
(()=>{
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const ui=()=>G.ui;
const grid=(w,h,f)=>{const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s);}return r;};

/* ---------------------------------------------------------------- sprites */
D.sprites.c2_rat_field={type:'static',monster:'b05'};
D.sprites.c2_niseruka_field={type:'static',monster:'b06'};
// 水門レバー: a red lever on an iron box (two looks: up / down via c2_lever_down)
const lever=(down)=>grid(16,22,(x,y)=>{
  if(y>=12&&y<=21&&x>=2&&x<=13)return(y===12||x===2||x===13)?'k':(y>=18?'d':'b');
  if(y>=15&&y<=16&&x>=5&&x<=10)return'k';
  const ly=down?y:y,lx=down?x:x;
  if(!down){if(x>=7&&x<=8&&y>=3&&y<=12)return'r';if(y>=1&&y<=3&&x>=6&&x<=9)return'h';}
  else{if(y>=11&&y<=12&&x>=8&&x<=15)return'r';if(y>=10&&y<=13&&x>=13&&x<=15)return'h';}
  return'';});
D.sprites.c2_lever={type:'static',scale:2,pal:{k:'#20242a',b:'*#6a7478',d:'*#4a5054',r:'*#c83828',h:'*#e8e0c0'},rows:lever(false)};
D.sprites.c2_lever_down={type:'static',scale:2,pal:{k:'#20242a',b:'*#6a7478',d:'*#4a5054',r:'*#c83828',h:'*#e8e0c0'},rows:lever(true)};
// 迫りの操作盤: wooden post with a brass wheel
D.sprites.c2_lift={type:'static',scale:2,pal:{w:'*#8a5a2a',k:'#3a2410',g:'*#d8a830',c:'#fff0a0'},
  rows:grid(16,24,(x,y)=>{
    const d=Math.hypot(x-7.5,y-6.5);
    if(d<=5.5&&d>=3.6)return'g';if(d<1.4)return'c';if(d<3.6&&(Math.abs(x-7.5)<.8||Math.abs(y-6.5)<.8))return'g';
    if(y>=12&&x>=6&&x<=9)return'w';if(y>=21&&x>=3&&x<=12)return y===21?'k':'w';return'';})};
D.sprites.c2_lift_on={base:'c2_lift',pal:{g:'*#80e0ff',c:'#ffffff'}};
// 氷の塊
D.sprites.c2_ice={type:'static',scale:2,pal:{a:'*#bfe8ff',b:'#ffffff',k:'#5a8ab0'},
  rows:grid(14,14,(x,y)=>{if(y<2||y>12||x<1||x>12)return'';if(y===2||x===1||x===12||y===12)return'k';if((x+y)%7===0&&y<8)return'b';return'a';})};
// 古い書き割り（森の絵）
D.sprites.c2_backdrop={type:'static',scale:2,pal:{f:'*#7a5a30',g:'*#4a8a48',s:'*#9ac8e8',k:'#2a1a0a',t:'*#6a4020'},
  rows:grid(16,24,(x,y)=>{if(x===0||x===15||y===0||y===19)return'f';if(y>19)return(x===3||x===12)?'t':'';
    if(y<8)return(x+y)%9===0?'g':'s';return((x*3+y*5)%7<4)?'g':'s';})};

/* ---------------------------------------------------------------- helpers */
function textSpeed(){const s=(G.state&&G.state.config&&G.state.config.textSpeed)||3;return[18,30,48,80,999][U.clamp(s,1,5)-1];}
function paperWin(g,x,y,w,h){
  g.fillStyle='#2a2010';ui().rr(g,x,y,w,h,6);g.fill();
  g.fillStyle='#f4ecd8';ui().rr(g,x+2,y+2,w-4,h-4,5);g.fill();
  g.strokeStyle='#d8ccb0';g.lineWidth=1;for(let yy=y+26;yy<y+h-6;yy+=22){g.beginPath();g.moveTo(x+8,yy+.5);g.lineTo(x+w-8,yy+.5);g.stroke();}
  g.fillStyle='#c83828';g.fillRect(x+w-26,y+2,8,18);
}
const ink=(s,x,y,col='#2a2018',f=G.F16,al='left')=>{const g=G.ctx;g.font=f;g.textBaseline='top';g.textAlign=al;g.fillStyle=col;g.fillText(s,x,y);g.textAlign='left';};

/* objective banner + notes entry */
G.ev.register('c2_goal',async(c)=>{
  const text=G.sys.interp(c.c2_goal);const st=G.state;const n=st.notes.find(x=>x.id==='c2_goal');
  if(n){n.text=text;n.done=!!c.done;}else st.notes.push({id:'c2_goal',text,done:!!c.done});
  if(c.done||c.silent)return;
  G.sfx('ok');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>2.6||(this.t>.6&&G.P('ok'))){ui().close(this);res();}},
    draw(g){const a=Math.min(1,this.t*4,(2.6-this.t)*4);g.save();g.globalAlpha=Math.max(0,a);const tw=Math.min(W-16,ui().measure(text)+80);ui().win((W-tw)/2,H/2-90,tw,64);
      ui().txt('目的',W/2,H/2-80,'#ffe890',G.font(13),'center');ui().fit(text,W/2,H/2-58,tw-24,'#fff',16,'center');g.restore();}};ui().push(w);});
});

/* day card: 「◆ 2日目 ◆」 with a small sun / moon */
G.ev.register('c2_day',async(c)=>{
  const n=c.c2_day;const T=c.time||2.6;const sub=c.sub||'';
  G.sfx('p_jingle'in D.sfx?'p_jingle':'ok');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>=T||(this.t>.8&&G.P('ok'))){ui().close(this);res();}},
    draw(g){const a=Math.max(0,Math.min(1,this.t/.5,(T-this.t)/.5));g.save();g.globalAlpha=a;
      g.fillStyle='rgba(8,10,30,.82)';g.fillRect(0,H/2-64,W,128);
      g.fillStyle='#ffe890';g.fillRect(0,H/2-64,W,2);g.fillRect(0,H/2+62,W,2);
      const sx=W/2-120,sy=H/2-6;g.fillStyle='#ffd040';g.beginPath();g.arc(sx,sy,14,0,7);g.fill();
      for(let i=0;i<8;i++){const an=i*Math.PI/4+this.t;g.fillRect(sx+Math.cos(an)*20-2,sy+Math.sin(an)*20-2,4,4);}
      ui().txt(`◆ ${n}日目 ◆`,W/2+10,H/2-30,'#fff4c0',G.font(28),'center');
      if(sub)ui().txt(sub,W/2+10,H/2+12,'#c8d0ff',G.F16,'center');
      g.restore();}};ui().push(w);});
});

/* ---------------------------------------------------------------- 取材手帳 */
const CLUES=[
  {f:'f_c2_clueA',t:'A：赤筆の行方',s:'宝物庫の「王家の赤筆」が\n勇者に下賜された。',who:'アン工房のアン'},
  {f:'f_c2_clueB',t:'B：王の目',s:'「王様の目が赤かった。\n笑い方が、王様じゃない」',who:'ジャンの手紙'},
  {f:'f_c2_clueC',t:'C：処刑劇の出資者',s:'凱旋祭の『魔王処刑劇』は\n元老ヴァレリウス卿の出資。',who:'劇場支配人'},
];
function drawCards(g,y,hl){
  const cw=152,gap=8,x0=(W-cw*3-gap*2)/2;
  CLUES.forEach((c,i)=>{const x=x0+i*(cw+gap),got=G.sys.cond(c.f);
    paperWin(g,x,y,cw,132);
    if(!got){ink('？？？',x+cw/2,y+52,'#a09880',G.font(20),'center');ink('（未取材）',x+cw/2,y+84,'#a09880',G.font(12),'center');return;}
    ink(c.t,x+10,y+8,'#8a2018',G.font(13));
    c.s.split('\n').forEach((l,j)=>ink(l,x+10,y+34+j*22,'#2a2018',G.font(12)));
    ink('― '+c.who,x+cw-10,y+108,'#6a5a40',G.font(11),'right');
    if(hl){g.strokeStyle='rgba(200,40,24,'+(.5+.5*Math.sin(G.time*6+i))+')';g.lineWidth=2;g.strokeRect(x+3,y+3,cw-6,126);}
  });
}
G.ev.register('c2_memo',async()=>{
  G.sfx('p_flip'in D.sfx?'p_flip':'ok');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>.3&&(G.P('ok')||G.P('cancel'))){G.sfx('cur');ui().close(this);res();}},
    draw(g){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,W,H);
      paperWin(g,16,16,W-32,64);ink('グランデ日報　取材手帳',32,24,'#8a2018',G.font(18));
      ink('記者：パティ　　「真実は、足で書く！」',32,52,'#4a3a28',G.font(13));
      drawCards(g,92,false);
      paperWin(g,16,236,W-32,180);
      const st=G.state,v=st.vars;const lines=[];
      lines.push(['取材メモ','#8a2018']);
      lines.push([G.sys.cond('f_c2_deduce')?'結論：王様は 赤筆で 書き換えられている！':(CLUES.every(c=>G.sys.cond(c.f))?'手掛かりは そろった。……結論は？':'王様が おかしくなった理由を 調べる。'),'#2a2018']);
      if(G.sys.cond('f_s4_2'))lines.push([`宿帳税の署名：${Math.min(10,v.c2_sign||0)} / 10 人${G.sys.cond('f_s4_3')?'（元老会に提出済み）':''}`,'#2a2018']);
      if(v.c2_ice_quest)lines.push([`氷の配達：${v.c2_ice_done||0} / 3 か所${G.sys.cond('f_c2_yukime')?'（完了）':''}`,'#2a2018']);
      if(G.sys.cond('f_c2_x01_take'))lines.push([G.sys.cond('f_x01')?'手配書：ゴールデンカワウソ（退治済み）':'手配書：ゴールデンカワウソ（大河の中州）','#2a2018']);
      lines.push([`凱旋祭まで：${Math.max(0,3-(v.c2_day||1))} 日`,'#6a5a40']);
      lines.forEach(([s,c],i)=>ink(s,32,244+i*24,c,i?G.font(14):G.font(15)));
      if(Math.floor(G.time*2)%2)ink('▼',W-40,396,'#8a2018',G.font(14));}};ui().push(w);});
});
D.events.ev_c2_memo=[{c2_memo:true}];
if(D.items.k_memo)D.items.k_memo.fieldEvent='ev_c2_memo';

/* deduction: cards on screen while a 3-way choice runs */
G.ev.register('c2_deduce',async()=>{
  const bg={modal:false,layer:'under',t:0,update(dt){this.t+=dt;},draw(g){g.fillStyle='rgba(10,8,20,.78)';g.fillRect(0,0,W,H);
    ink('― 推理 ―',W/2,22,'#ffe890',G.font(20),'center');drawCards(g,58,true);
    ink('三つの 手掛かりから 導かれる 結論は？',W/2,204,'#fff',G.F16,'center');}};
  ui().push(bg);
  G.sfx('p_flip'in D.sfx?'p_flip':'ok');
  const r=await G.ui.say({text:'王様は……',who:G.state.chars.patty?G.state.chars.patty.name:'パティ',face:'patty',
    choice:{options:['病気','赤筆で 書き換えられている','替え玉'],cancel:null}});
  ui().close(bg);
  G.state.vars.c2_ans=r;
});

/* ---------------------------------------------------------------- 観客メーター (B06) */
let meterW=null;
G.ev.register('c2_meter',async(c)=>{
  if(!c.c2_meter){if(meterW){ui().close(meterW);meterW=null;}return;}
  if(meterW)return;
  meterW={modal:false,layer:'under',t:0,shown:0,pulse:0,update(dt){this.t+=dt;const v=G.state.vars.c2_meter||0;
      if(Math.abs(this.shown-v)>.01){if(Math.round(this.shown)!==v)this.pulse=.6;this.shown+=(v-this.shown)*Math.min(1,dt*8);}this.pulse=Math.max(0,this.pulse-dt);
      if(!G.battle.B&&this.t>1){ui().close(this);if(meterW===this)meterW=null;}},
    draw(g){if(!G.battle.B)return;const v=G.state.vars.c2_meter||0;const x0=W/2-140,y0=58,cw=22;
      ui().win(x0-12,y0-8,304,46);
      ui().txt('観客',x0-2,y0+4,'#ffe890',G.font(13));
      for(let i=-5;i<=5;i++){const x=x0+34+(i+5)*cw,on=(i<0&&v<=i)||(i>0&&v>=i)||i===0;
        g.fillStyle='#000';g.fillRect(x,y0+2,cw-3,18);
        g.fillStyle=on?(i>0?'#ffd040':i<0?'#6080ff':'#ffffff'):'#2a2e50';g.fillRect(x+1,y0+3,cw-5,16);}
      const mx=x0+34+(U.clamp(this.shown,-5,5)+5)*cw+cw/2-2;
      g.fillStyle='#ff4060';g.beginPath();g.moveTo(mx-6,y0-6);g.lineTo(mx+6,y0-6);g.lineTo(mx,y0+2);g.fill();
      const face=v>=5?'喝采！':v>=3?'わくわく':v<=-5?'ブーイング':v<=-3?'ざわざわ':'……';
      ui().txt(face,x0+34+11*cw+6,y0+4,v>=3?'#ffe060':v<=-3?'#a0b0ff':'#c8d0ff',G.font(12));
      if(this.pulse>0){g.globalAlpha=this.pulse;g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x0-10,y0-6,300,42);g.globalAlpha=1;}}};
  ui().push(meterW);
});

/* ---------------------------------------------------------------- LOAD flash */
G.ev.register('c2_load',async(c)=>{
  G.sfx('glitch');G.fx.flash('#ffffff',.5);
  await new Promise(res=>{const w={modal:false,layer:'under',t:0,update(dt){this.t+=dt;if(this.t>1.6){ui().close(this);res();}},
    draw(g){const a=Math.max(0,Math.min(1,this.t*5,(1.6-this.t)*3));g.save();g.globalAlpha=a*.55;g.fillStyle='#ffffff';g.fillRect(0,0,W,304);g.globalAlpha=a;
      const s='LOAD';g.font='bold 56px '+G.FF;g.textAlign='center';g.textBaseline='middle';
      for(let i=0;i<3;i++){g.fillStyle=['#ff3050','#30c0ff','#202030'][i];g.fillText(s,W/2+(i-1)*3*Math.sin(this.t*40),150+(i===2?0:1));}
      g.font=G.font(14);g.fillStyle='#202030';g.fillText('― SLOT 1 ―',W/2,192);g.textAlign='left';g.restore();}};ui().push(w);});
  if(D.sfx.p_rewind)G.sfx('p_rewind');
});

/* ---------------------------------------------------------------- festival confetti & fireworks */
let partyW=null;
G.ev.register('c2_party',async(c)=>{
  if(!c.c2_party){if(partyW){ui().close(partyW);partyW=null;}return;}
  if(partyW)return;
  const bits=[];for(let i=0;i<70;i++)bits.push({x:U.rnd(0,W),y:U.rnd(-H,0),v:U.rnd(30,70),s:U.rnd(0,6),c:U.pick(['#ff6070','#ffd040','#60d0ff','#80ff90','#ffffff','#ff90e0'])});
  const bursts=[];
  partyW={modal:false,layer:'under',t:0,next:0,update(dt){this.t+=dt;
      for(const b of bits){b.y+=b.v*dt;b.x+=Math.sin(this.t*2+b.s)*20*dt;if(b.y>H)b.y=-8;}
      this.next-=dt;if(this.next<=0){this.next=U.rnd(.5,1.2);bursts.push({x:U.rnd(60,W-60),y:U.rnd(30,150),t:0,c:U.pick(['#ffd040','#ff6070','#80e0ff','#c080ff'])});if(G.sfx&&D.sfx.p_pon&&U.chance(50))G.sfx('p_pon');}
      for(const b of bursts)b.t+=dt;while(bursts.length&&bursts[0].t>1.2)bursts.shift();},
    draw(g){for(const b of bursts){const r=b.t*60;g.globalAlpha=Math.max(0,1-b.t/1.2);g.fillStyle=b.c;
        for(let i=0;i<14;i++){const a=i/14*Math.PI*2;g.fillRect(b.x+Math.cos(a)*r-2,b.y+Math.sin(a)*r+b.t*b.t*20-2,4,4);}}
      g.globalAlpha=1;for(const b of bits){g.fillStyle=b.c;g.fillRect(b.x,b.y,4,Math.abs(Math.sin(this.t*4+b.s))*5+1);}}};
  ui().push(partyW);
});

/* ---------------------------------------------------------------- spotlight */
let spotW=null;
G.ev.register('c2_spot',async(c)=>{
  if(!c.c2_spot){if(spotW){ui().close(spotW);spotW=null;}return;}
  const target=c.c2_spot,r=c.r||54;
  if(spotW)ui().close(spotW);
  spotW={modal:false,layer:'under',t:0,update(dt){this.t+=dt;},draw(g){
    let tx,ty;if(target==='player'){tx=G.field.pl.x;ty=G.field.pl.y;}else{const e=G.field.ent(target);if(!e)return;tx=e.fx!=null?e.fx:e.x;ty=e.fy!=null?e.fy:e.y;}
    const[cx,cy]=G.field.camera();const px=tx*32-cx+16,py=ty*32-cy+8;const a=Math.min(.78,this.t*2);
    g.save();g.fillStyle=`rgba(0,0,10,${a})`;g.beginPath();g.rect(0,0,W,H);g.arc(px,py,r+Math.sin(this.t*3)*2,0,Math.PI*2,true);g.fill('evenodd');
    const gr=g.createRadialGradient(px,py,4,px,py,r);gr.addColorStop(0,'rgba(255,250,200,.25)');gr.addColorStop(1,'rgba(255,250,200,0)');g.fillStyle=gr;g.beginPath();g.arc(px,py,r,0,7);g.fill();g.restore();}};
  ui().push(spotW);
});

/* ---------------------------------------------------------------- shop prices (festival / bakery) */
const shop0=G.menu.shop;
G.menu.shop=async function(id){
  const sh=typeof id==='object'?id:D.shops[id];if(!sh)return shop0.call(this,id);
  const st=G.state,fest=st&&st.vars.chapter===2&&(st.vars.c2_day||0)>=3;
  let rate=1;if(fest)rate*=.9;if(id==='shop_cap_bakery'&&G.sys.cond('f_s2_2'))rate*=.8;
  if(rate===1)return shop0.call(this,id);
  const def=o=>{const d=G.sys.itemDef(o.id)||G.sys.gemDef(o.id)||{};const p=o.price!=null?o.price:(d.price||0);return{...o,price:Math.max(1,Math.floor(p*rate))};};
  const conv=a=>typeof a==='string'?def({id:a}):def(a);
  const copy={...sh,greet:(fest?'凱旋祭の 祭り価格！ 全品 一割引きだよ！\n':'')+(id==='shop_cap_bakery'&&G.sys.cond('f_s2_2')?'ジャンの手紙の お礼です。\nずっと 割引しますね！':(sh.greet||'いらっしゃいませ！')),
    stock:(sh.stock||[]).map(conv),stockIf:(sh.stockIf||[]).map(r=>({...r,add:U.arr(r.add).map(conv)}))};
  return shop0.call(this,copy);
};
})();
