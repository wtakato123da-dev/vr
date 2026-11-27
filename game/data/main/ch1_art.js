/* data/main/ch1_art.js — chapter 1 event/UI art (chapter-1 builder).
   Sprites: c1_stele (役碑), c1_mirror (映し鏡), c1_lantern (カボチャのランタン), c1_weathercock (風見鶏, 4 directions),
            c1_gama_field / c1_hammer_field (boss monsters shown on the field, use NPC scale ~.5).
   Event commands (registered with GAME.ev.register, all prefixed c1_):
     {c1_narr:'text'}                 gold-framed narration window in the centre of the screen
     {c1_tut:[{title,text,icon}], head} tutorial panels (OK = next page)
     {c1_pic:'kakizome'|'sketch'}     full-screen picture until OK
     {c1_mirror:'hero'|'maou'|'stare'|'off'}  映し鏡 broadcast overlay (non-modal, stays until 'off')
     {c1_cards:true}                  five 役札 circle the leader and are absorbed (awaits ~3 s)
     {c1_crackhud:true|false}         栞粉砕カウント HUD (top right) for the B04 battle (reads var c1_crack)
     {c1_goal:'text'}                 objective banner + きろく entry */
(()=>{
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
/* ---------- helpers ---------- */
const grid=(w,h,f)=>{const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s);}return r;};

/* ---------- sprites ---------- */
// 役碑: a large stone tablet with five coloured role cards wedged in it
D.sprites.c1_stele={type:'static',scale:2,pal:{a:'*#9a9080',b:'*#6a6458',k:'#4a443a',1:'#e05a5a',2:'#5a8ae0',3:'#f0c040',4:'#60c070',5:'#c060c0',w:'#fff8d0'},
  rows:grid(18,28,(x,y)=>{
    if(y>=24)return(x>=1&&x<=16)||y>=26?'b':'';
    const half=y<3?[6,5,3][y]:2;if(x<half||x>17-half)return'';
    if(y>=6&&y<=10&&x>=3&&x<=14&&(x-3)%3<2){const n=1+Math.floor((x-3)/3);if(n<=4)return y===6?'w':String(n);}
    if(y>=6&&y<=10&&x===15)return y===6?'w':'5';
    if((y===13||y===16||y===19)&&x>=4&&x<=13&&(x+y)%5)return'k';
    return'a';})};
// 映し鏡: oval mirror in a gilded frame on a stand
D.sprites.c1_mirror={type:'static',scale:2,pal:{g:'*#d8a830',m:'#a8d8f0',h:'#e8f8ff',w:'*#6a4424',k:'#3a2410'},
  rows:grid(18,30,(x,y)=>{
    const cx=8.5,cy=10,rx=8.5,ry=10;const d=((x-cx)/rx)**2+((y-cy)/ry)**2;
    if(y<=20){if(d<=.62)return(x-y/2>2&&x-y/2<5)?'h':'m';if(d<=1)return'g';}
    if(y>20&&y<27&&x>=7&&x<=10)return'w';
    if(y>=27&&x>=3&&x<=14)return y===27?'k':'w';
    return'';})};
// カボチャのランタン on a short post
D.sprites.c1_lantern={type:'static',scale:2,pal:{o:'*#e08020',s:'#4a8a30',f:'#ffe060',p:'*#6a4424'},
  rows:grid(14,22,(x,y)=>{
    if(y<2)return x===7||x===8?'s':'';
    const d=((x-7.5)/6.5)**2+((y-6)/4.5)**2;
    if(y<=10&&d<=1){if((y===5&&(x===4||x===10))||(y===8&&x>=4&&x<=10&&x%2===0))return'f';return'o';}
    if(y>10&&x>=6&&x<=8)return'p';if(y>=20&&x>=4&&x<=10)return'p';return'';})};
// 風見鶏: rooster on a pole; frames per direction (side = facing left)
const cock=(dir)=>grid(16,26,(x,y)=>{
  // pole + arrow
  if(x===8&&y>=12)return'p';
  if(y===15&&x>=2&&x<=14)return dir==='side'?((x<=3)?'r':'p'):(x>=7&&x<=9?'p':'');
  if(y>=24&&x>=5&&x<=11)return'p';
  // body
  const bx=dir==='side'?8:8,by=8;const d=((x-bx)/(dir==='side'?5:4))**2+((y-by)/3.2)**2;
  if(dir==='side'){if(y<=3&&x>=4&&x<=6)return'r';if(y>=3&&y<=6&&x>=3&&x<=7){if(x===4&&y===4)return'k';if(x===2||x===3&&y===5)return'o';return'y';}
    if(y===5&&x===2)return'o';if(x>=11&&x<=14&&y>=4&&y<=9&&(x-11)<=(y-3))return't';}
  else{if(y<=2&&x>=7&&x<=9)return'r';if(y>=2&&y<=5&&x>=6&&x<=10){if(dir==='front'&&y===3&&(x===7||x===9))return'k';if(dir==='front'&&y===5&&x===8)return'o';return'y';}
    if(dir==='back'&&x>=6&&x<=10&&y>=6&&y<=8)return't';}
  if(d<=1)return'y';return'';});
D.sprites.c1_weathercock={type:'frames',scale:2,pal:{y:'*#d8b040',r:'#e03028',k:'#201008',o:'#f08020',t:'*#c07020',p:'*#7a7a8a'},
  front:[cock('front')],side:[cock('side')],back:[cock('back')]};
D.sprites.c1_gama_field={type:'static',monster:'b03'};
D.sprites.c1_hammer_field={type:'static',monster:'b04b'};

/* ---------- UI helpers ---------- */
const ui=()=>G.ui;
function goldWin(g,x,y,w,h){
  g.fillStyle='#0a0806';ui().rr(g,x,y,w,h,8);g.fill();
  g.fillStyle='#c8a040';ui().rr(g,x+2,y+2,w-4,h-4,7);g.fill();
  g.fillStyle='#fff0b0';ui().rr(g,x+4,y+4,w-8,h-8,6);g.fill();
  g.fillStyle='#8a6820';ui().rr(g,x+6,y+6,w-12,h-12,5);g.fill();
  const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#2a1e3a');gr.addColorStop(1,'#120a1c');
  g.fillStyle=gr;ui().rr(g,x+8,y+8,w-16,h-16,4);g.fill();
  g.fillStyle='#e8c860';for(const[cx,cy]of[[x+10,y+10],[x+w-14,y+10],[x+10,y+h-14],[x+w-14,y+h-14]])g.fillRect(cx,cy,4,4);
}
function textSpeed(){const s=(G.state&&G.state.config&&G.state.config.textSpeed)||3;return[18,30,48,80,999][U.clamp(s,1,5)-1];}

/* narration: gold frame, centred */
G.ev.register('c1_narr',async(c)=>{
  const text=G.sys.interp(String(c.c1_narr));const lines=ui().wrap(text,W-120);
  const bw=W-64,bh=lines.length*30+44,bx=32,by=(H-bh)/2-30;
  const w={_c1:1,shown:0,update(dt){const n=text.length;if(this.shown<n){this.shown+=dt*textSpeed();if(G.P('ok')||G.P('cancel'))this.shown=n;return;}
      if(G.P('ok')||G.P('cancel')){G.sfx('cur');ui().close(this);}},
    draw(g){goldWin(g,bx,by,bw,bh);let n=Math.floor(this.shown);
      lines.forEach((l,i)=>{const s=l.slice(0,Math.max(0,n));n-=l.length;ui().txt(s,W/2-ui().measure(l)/2,by+22+i*30,'#fff4d0');});
      if(this.shown>=text.length)ui().arrow(W/2,by+bh-16,true);}};
  await ui().push(w);
});

/* tutorial panels */
const ICONS={
  role(g,x,y){const cols=['#e05a5a','#5a8ae0','#f0c040','#60c070','#c060c0'];cols.forEach((c,i)=>{g.save();g.translate(x+20+i*34,y+30);g.rotate((i-2)*.18);g.fillStyle='#000';g.fillRect(-13,-21,26,42);g.fillStyle='#fff8e0';g.fillRect(-12,-20,24,40);g.fillStyle=c;g.fillRect(-9,-16,18,32);g.fillStyle='#fff8e0';g.fillRect(-5,-10,10,2);g.fillRect(-5,-5,10,2);g.restore();});},
  jp(g,x,y){ui().bar(x+4,y+24,150,12,.65,'#ffd040');ui().txt('稽古点',x+4,y,'#ffe890');ui().txt('→ 技',x+110,y+44,'#fff');},
  slot(g,x,y){for(let i=0;i<4;i++){g.fillStyle='#000';g.fillRect(x+i*40-1,y+19,34,34);g.fillStyle=i<2?'#ffe890':'#3a4a90';g.fillRect(x+i*40,y+20,32,32);}ui().txt('自由枠',x,y,'#ffe890');},
  forge(g,x,y){g.fillStyle='#6a6a7a';g.fillRect(x+10,y+40,60,14);g.fillRect(x+20,y+30,40,10);g.fillStyle='#a05a2a';g.fillRect(x+80,y+10,8,40);g.fillStyle='#8a8a9a';g.fillRect(x+70,y+2,28,14);ui().txt('初稿→二稿→三稿…',x+110,y+24,'#fff');},
  link(g,x,y){g.fillStyle='#ff7040';g.beginPath();g.arc(x+20,y+30,12,0,7);g.fill();g.fillStyle='#80c0ff';g.beginPath();g.arc(x+80,y+30,12,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(x+32,y+30);g.lineTo(x+68,y+30);g.stroke();ui().txt('全てを・焼く',x+110,y+20,'#ffe890');},
  imbue(g,x,y){g.fillStyle='#c0c0d0';g.fillRect(x+10,y+28,70,6);g.fillStyle='#7a4a2a';g.fillRect(x+80,y+24,14,14);g.fillStyle='#ff7040';for(let i=0;i<5;i++)g.fillRect(x+14+i*14,y+18-(i%2)*6,4,8);ui().txt('残りカスで 銘を書く',x+110,y+20,'#ffe890');},
};
G.ev.register('c1_tut',async(c)=>{
  const pages=c.c1_tut;const head=c.head||'チュートリアル';
  const w={_c1:1,i:0,t:0,update(dt){this.t+=dt;if(this.t<.25)return;if(G.P('ok')||G.P('cancel')){G.sfx('cur');this.t=0;if(++this.i>=pages.length)ui().close(this);}},
    draw(g){const p=pages[Math.min(this.i,pages.length-1)];g.fillStyle='rgba(0,0,10,.55)';g.fillRect(0,0,W,H);
      ui().win(24,40,W-48,H-80);g.fillStyle='#ffe890';g.fillRect(40,86,W-80,2);
      ui().txt(head+'：'+p.title,44,58,'#ffe890');ui().txt(`${this.i+1}/${pages.length}`,W-44,58,'#c8d0ff',G.F16,'right');
      let y=100;if(p.icon&&ICONS[p.icon]){ICONS[p.icon](g,60,y);y+=80;}
      const lines=ui().wrap(G.sys.interp(p.text),W-100);lines.forEach((l,k)=>ui().txt(l,48,y+k*26,'#fff'));
      ui().arrow(W-56,H-70,true);}};
  await ui().push(w);
});

/* pictures */
const PICS={
  kakizome(g){g.fillStyle='#1a1410';g.fillRect(0,0,W,H);
    g.fillStyle='#3a2a1a';g.fillRect(W/2-110,20,220,10);
    g.fillStyle='#f4f0e2';g.fillRect(W/2-96,30,192,H-60);g.fillStyle='#e4dcc4';for(let i=0;i<40;i++)g.fillRect(W/2-96+((i*53)%190),40+((i*97)%(H-80)),2,2);
    g.fillStyle='#141010';g.font='bold 52px '+G.FF;g.textAlign='center';g.textBaseline='top';
    const ch=['台','詞','が','ほ','し','い'];ch.forEach((s,i)=>{g.fillText(s,W/2+10,44+i*60);});
    g.font='18px '+G.FF;g.fillText('ポ',W/2-66,H-140);g.fillText('ッ',W/2-66,H-118);g.fillText('コ',W/2-66,H-96);
    g.fillStyle='#c83030';g.fillRect(W/2-76,H-70,20,20);g.textAlign='left';},
  sketch(g){g.fillStyle='#2a2018';g.fillRect(0,0,W,H);
    g.fillStyle='#f6f0dc';g.fillRect(36,40,W-72,H-80);g.fillStyle='#8a7a60';for(let i=0;i<12;i++)g.fillRect(52+i*36,30,6,18);
    g.strokeStyle='#d8ccb0';g.lineWidth=1;for(let y=70;y<H-50;y+=22){g.beginPath();g.moveTo(48,y);g.lineTo(W-48,y);g.stroke();}
    const figs=['shiori','mirka_disguise','honest'];
    g.save();g.filter='grayscale(1) contrast(1.4) brightness(1.15)';g.globalAlpha=.85;
    figs.forEach((id,i)=>{try{const s=G.gfx.charSet(id).front[0].n;const sc=3;g.drawImage(s,96+i*120-s.width*sc/2+20,250-s.height*sc,s.width*sc,s.height*sc);}catch(e){}});
    g.restore();
    g.strokeStyle='#606060';g.lineWidth=2;g.beginPath();g.moveTo(70,262);g.lineTo(W-70,262);g.stroke();
    ui().txt('たびのひと',W-170,300,'#505050');ui().txt('ティモ',W-130,330,'#707070');},
};
G.ev.register('c1_pic',async(c)=>{
  const f=PICS[c.c1_pic];if(!f)return;
  const w={_c1:1,t:0,update(dt){this.t+=dt;if(this.t>.4&&(G.P('ok')||G.P('cancel'))){G.sfx('cur');ui().close(this);}},
    draw(g){g.save();g.globalAlpha=Math.min(1,this.t*3);f(g);g.restore();}};
  await ui().push(w);
});

/* 映し鏡 broadcast overlay */
let mirrorW=null;
function drawMirror(g,mode,t){
  const cx=W/2,cy=118,rx=118,ry=96;
  g.save();
  g.fillStyle='#000';g.beginPath();g.ellipse(cx,cy,rx+10,ry+10,0,0,7);g.fill();
  g.fillStyle='#d8a830';g.beginPath();g.ellipse(cx,cy,rx+8,ry+8,0,0,7);g.fill();
  g.fillStyle='#8a6018';g.beginPath();g.ellipse(cx,cy,rx+2,ry+2,0,0,7);g.fill();
  g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.clip();
  const gr=g.createRadialGradient(cx,cy-20,10,cx,cy,rx);gr.addColorStop(0,'#c8e8ff');gr.addColorStop(1,'#3a5a8a');g.fillStyle=gr;g.fillRect(cx-rx,cy-ry,rx*2,ry*2);
  g.imageSmoothingEnabled=false;
  if(mode==='hero'||mode==='stare'){
    // a little set: banners behind the speaker
    g.fillStyle='#c83040';for(let i=0;i<5;i++)g.fillRect(cx-rx+10+i*50,cy-ry,22,60);g.fillStyle='#ffe890';for(let i=0;i<5;i++)g.fillRect(cx-rx+10+i*50,cy-ry+54,22,4);
    const f=ui().faceImg(mode==='stare'?'kaito_minister_smile':'kaito_minister_smile')||ui().faceImg('kaito_minister');
    if(f){const sc=mode==='stare'?4.4:3.2;const fw=f.width*sc,fh=f.height*sc;g.drawImage(f,cx-fw/2,cy+ry-fh+(mode==='stare'?30:6),fw,fh);}
  }else if(mode==='maou'){
    g.fillStyle='#2a2a3a';g.fillRect(cx-rx,cy+30,rx*2,ry);
    try{const s=G.gfx.charSet('dominic').front[0].n;const sc=4;g.drawImage(s,cx-s.width*sc/2,cy+ry-10-s.height*sc,s.width*sc,s.height*sc);}catch(e){}
    g.strokeStyle='#b0b0c0';g.lineWidth=4;g.setLineDash([8,4]);
    for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*rx,cy-20);g.quadraticCurveTo(cx+s*40,cy+30,cx+s*16,cy+10);g.stroke();}
    g.setLineDash([]);
  }
  // scanlines + shimmer
  g.fillStyle='rgba(255,255,255,.06)';for(let y=cy-ry;y<cy+ry;y+=4)g.fillRect(cx-rx,y,rx*2,1);
  g.fillStyle='rgba(255,255,255,.12)';const sx=((t*80)%(rx*3))-rx;g.fillRect(cx-rx+sx,cy-ry,30,ry*2);
  g.restore();
  ui().txt('―― 映し鏡 ――',cx,cy+ry+14,'#ffe890',G.F16,'center');
}
G.ev.register('c1_mirror',async(c)=>{
  const m=c.c1_mirror;
  if(m==='off'){if(mirrorW){const w=mirrorW;w.off=0;await U.waitSec(.5);ui().close(w);mirrorW=null;}return;}
  if(!mirrorW){mirrorW={modal:false,layer:'under',t:0,mode:m,update(dt){this.t+=dt;if(this.off!=null)this.off+=dt;},
    draw(g){if(this.off!=null&&Math.floor(this.off*20)%2)return;g.save();g.globalAlpha=Math.min(1,this.t*2);drawMirror(g,this.mode,this.t);g.restore();}};ui().push(mirrorW);G.sfx('magic');}
  else{mirrorW.mode=m;}
  await U.waitSec(.3);
});

/* five role cards circle the leader and are absorbed */
G.ev.register('c1_cards',async()=>{
  const cols=['#e05a5a','#5a8ae0','#f0c040','#60c070','#c060c0'];
  await new Promise(res=>{const w={modal:true,layer:'under',t:0,update(dt){this.t+=dt;if(this.t>=3.2){ui().close(this);res();}},
    draw(g){const F=G.field;const[cx,cy,ox,oy]=F.camera();const px=ox-cx+16,py=oy-cy+8;const t=this.t;
      const r=t<1?40+t*50:Math.max(0,90-(t-1)*45);const a=t*3.2;
      for(let i=0;i<5;i++){const ang=a+i*Math.PI*2/5;const x=px+Math.cos(ang)*r,y=py+Math.sin(ang)*r*.55-(t<1?(1-t)*80:0);
        g.save();g.translate(x,y);g.rotate(Math.sin(t*4+i)*.4);g.fillStyle='#000';g.fillRect(-9,-13,18,26);g.fillStyle='#fff8e0';g.fillRect(-8,-12,16,24);g.fillStyle=cols[i];g.fillRect(-6,-10,12,20);
        g.globalAlpha=.5+.5*Math.sin(t*10+i);g.fillStyle='#fff';g.fillRect(-2,-8,4,4);g.restore();}
      if(t>2.9){g.fillStyle=`rgba(255,250,220,${(t-2.9)/.3})`;g.fillRect(0,0,W,H);}}};
    ui().push(w);G.sfx('magic');});
  G.fx.flash('#fff',.4);G.sfx('levelup');
});

/* B04 crack counter HUD (var c1_crack 0..5) */
let hudW=null;
G.ev.register('c1_crackhud',async(c)=>{
  if(!c.c1_crackhud){if(hudW){ui().close(hudW);hudW=null;}return;}
  if(hudW)return;
  hudW={modal:false,layer:'under',t:0,update(dt){this.t+=dt;if(!G.battle.B&&this.t>1){ui().close(this);if(hudW===this)hudW=null;}},
    draw(g){if(!G.battle.B)return;const n=(G.state.vars.c1_crack)|0;const x=W-120,y=6;
      ui().win(x,y,112,58);
      try{const s=G.gfx.charSet(n>=5?'savepoint_cracked':'savepoint').front[0].n;g.drawImage(s,x+10,y+8,s.width*.75,s.height*.75)}catch(e){}
      g.strokeStyle='#201810';g.lineWidth=2;
      const P=[[x+22,y+12],[x+18,y+20],[x+24,y+26],[x+19,y+34],[x+25,y+42],[x+21,y+50]];
      g.beginPath();g.moveTo(...P[0]);for(let i=1;i<=Math.min(5,n);i++)g.lineTo(...P[i]);if(n)g.stroke();
      ui().txt('ヒビ',x+46,y+10,'#c8d0ff',G.font(13));ui().txt(`${Math.min(5,n)}/5`,x+46,y+28,n>=5?'#ff7070':'#fff',G.font(18));}};
  ui().push(hudW);
});

/* objective banner */
G.ev.register('c1_goal',async(c)=>{
  const text=c.c1_goal;const st=G.state;const n=st.notes.find(x=>x.id==='c1_goal');
  if(n){n.text=text;n.done=!!c.done;}else st.notes.push({id:'c1_goal',text,done:!!c.done});
  if(c.done||c.silent)return;
  G.sfx('ok');
  await new Promise(res=>{const w={_c1:1,t:0,update(dt){this.t+=dt;if(this.t>2.6||(this.t>.6&&G.P('ok'))){ui().close(this);res();}},
    draw(g){const a=Math.min(1,this.t*4,(2.6-this.t)*4);g.save();g.globalAlpha=Math.max(0,a);const tw=ui().measure(text)+80;ui().win((W-tw)/2,H/2-90,tw,64);
      ui().txt('目的',W/2,H/2-80,'#ffe890',G.font(13),'center');ui().txt(text,W/2,H/2-58,'#fff',G.F16,'center');g.restore();}};ui().push(w);});
});
})();
