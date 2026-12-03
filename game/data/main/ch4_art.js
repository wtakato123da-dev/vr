/* data/main/ch4_art.js — chapter-4 art, overlays and small UI helpers (GAME.ch4). Loaded right after ch4.js.
   Event commands:
     {c4_goal:'text', done, silent}      objective banner + journal note (id 'c4_goal')
     {c4_doc:'bug'|'terminal'|'mirror'|'letter'|'scene', lines, title}   full-screen paper / monospace / red-ink page (waits for OK)
     {c4_cg:'room'|'room_light'|'hall'|'camp'|'sea'|'snow'|'fest'|'throne'|'staff'|'rewind'|'loop'|'dark'|null, time, sepia}
                                         flashback still layer (layer 'over', below windows pushed later); null fades it out
     {c4_map:true|false}                 world map with eroding white edges (projected on the graph-paper sky)
     {c4_airship:'in'|'off'}             the flying theatre crossing the sky above the field
     {c4_white:1|0, time}                full-screen white sheet fade (layer 'over')
     {c4_slot:true, manual}              slot reels; result index list in vars.c4_slot, payout (coins) in vars.c4_slotWin
   Sprites: c4_bubbles c4_pokko_bubble c4_letter c4_mirror c4_botsugon_field c4_legion_field c4_nocturne.
   GAME.ch4.legionHud(): battle HUD showing the HP recorded by 「セーブしました」 (B12). */
(()=>{
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const ui=()=>G.ui;
const C4=G.ch4=G.ch4||{};
const grid=(w,h,f)=>{const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s);}return r;};
const tween=(o,k,to,sec)=>new Promise(res=>{const from=o[k];let t=0;const w={modal:false,layer:'under',update(dt){t+=dt;const p=Math.min(1,t/Math.max(.001,sec));o[k]=from+(to-from)*p;if(p>=1){ui().close(this);res();}},draw(){}};ui().push(w);});
const waitOk=(min=.5)=>new Promise(res=>{let t=0;const w={modal:false,layer:'under',update(dt){t+=dt;if(t>min&&(G.P('ok')||G.P('cancel'))){G.sfx('ok');ui().close(this);res();}},draw(){}};ui().push(w);});
const txt=(g,s,x,y,col,size,align,font)=>{g.font=font?size+'px '+font:G.font(size||16);g.textBaseline='top';g.textAlign=align||'left';g.fillStyle=col||'#222';g.fillText(s,x,y);g.textAlign='left';};
const MONO='"Courier New",monospace';

/* ---------------------------------------------------------------- sfx */
D.sfx.c4_pencil=a=>{a.noise(.35,.25,5200);a.noise(.2,.18,3000);};
D.sfx.c4_heart=a=>{const t=a.now();a.tone(55,t,.18,'sine',.25,.2);a.tone(48,t+.22,.22,'sine',.2,.2);};
D.sfx.c4_paper=a=>{a.noise(.18,.3,2600);};
D.sfx.c4_reel=a=>{a.tone(880,a.now(),.04,'square',.03);};
D.sfx.c4_stop=a=>{a.tone(330,a.now(),.08,'square',.06);};
D.sfx.c4_jackpot=a=>{const t=a.now();[523,659,784,1046,784,1046].forEach((f,i)=>a.tone(f,t+i*.09,.12,'square',.05));};
D.sfx.c4_stamp=a=>{a.noise(.14,.8,500);a.tone(70,a.now(),.3,'square',.1,.3);};

/* ---------------------------------------------------------------- sprites (16px object grid, drawn at 2x like the other chapter objects) */
D.sprites.c4_bubbles={type:'static',scale:2,pal:{w:'*#fafaf4',k:'#2a2a34',g:'#b8b8c4'},
  rows:grid(16,16,(x,y)=>{const bub=(cx,cy,rx,ry)=>{const d=((x-cx)/rx)**2+((y-cy)/ry)**2;return d<=1?(d>.62?'k':'w'):null;};
    return bub(5,4,4.6,3.4)||bub(11,7,4.4,3.2)||bub(6,11,5.2,3.6)||((x===3&&y===8)||(x===13&&y===11)||(x===9&&y===15)?'k':null)||((y===4&&x>=3&&x<=7&&x%2)||(y===11&&x>=3&&x<=9&&x%2===0)?'g':null);})};
D.sprites.c4_pokko_bubble={type:'static',scale:2,pal:{w:'*#fff8e0',k:'#3a2a10',r:'#d04030'},
  rows:grid(16,16,(x,y)=>{if(y>=12)return(x===5&&y<14)||(x===4&&y===14)?'k':null;const d=((x-8)/6.5)**2+((y-6)/5)**2;if(d>1)return null;if(d>.7)return'k';
    return(y===5||y===7)&&x>=4&&x<=11&&(x%3)?'r':'w';})};
D.sprites.c4_letter={type:'static',scale:2,pal:{p:'*#f4f0e4',k:'#5a5040',r:'#c03040'},
  rows:grid(16,16,(x,y)=>{if(y<6||y>12||x<2||x>13)return null;if(y===6||y===12||x===2||x===13)return'k';if(Math.abs(x-7.5)===y-6.5&&y<10)return'k';if(x>=7&&x<=8&&y===10)return'r';return'p';})};
D.sprites.c4_mirror={type:'static',scale:2,pal:{g:'*#d8a830',m:'*#a8c8e0',r:'#d02030',k:'#4a3010'},
  rows:grid(16,16,(x,y)=>{const d=Math.hypot(x-8,y-6);if(d<4.2)return(y===5&&x>5&&x<11&&x%2)?'r':'m';if(d<5.4)return'g';if(y>11&&y<16&&x>=7&&x<=8)return y===15?'k':'g';return null;})};
D.sprites.c4_botsugon_field={type:'static',monster:'b11',scale:.6};
D.sprites.c4_legion_field={type:'static',monster:'b12',scale:.6};
// ノクターン号: the demon castle's stage block with curtains and a spotlight rig, flying (cutscene object)
D.sprites.c4_nocturne={type:'static',scale:2,pal:{s:'*#6a4a7a',r:'*#c02838',g:'#f0c040',w:'*#e8e0d0',k:'#20142a',b:'*#3a2a4a'},
  rows:grid(32,22,(x,y)=>{if(y<3)return(x===8||x===23)&&y>0?'k':(y===2&&x>5&&x<26?'k':null);
    if(y===3)return x>3&&x<28?'g':null;if(y<15){if(x<4||x>27)return null;if(x<7||x>24)return'r';if(y<5)return'r';return(x+y)%7===0?'w':'b';}
    if(y<18)return x>1&&x<30?(y===15?'g':'s'):null;if(y<20)return x>5&&x<26&&(x%5)?'s':null;return(x===9||x===22)&&y<21?'k':null;})};

/* ---------------------------------------------------------------- objective banner */
G.ev.register('c4_goal',async(c)=>{
  const text=G.sys.interp(c.c4_goal);const st=G.state;const n=st.notes.find(x=>x.id==='c4_goal');
  if(n){n.text=text;n.done=!!c.done;}else st.notes.push({id:'c4_goal',text,done:!!c.done});
  if(c.done||c.silent)return;
  G.sfx('c4_pencil');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>2.6||(this.t>.6&&G.P('ok'))){ui().close(this);res();}},
    draw(g){const a=Math.min(1,this.t*4,(2.6-this.t)*4);g.save();g.globalAlpha=Math.max(0,a);const tw=Math.min(W-16,ui().measure(text)+80);
      // pencil-sketch banner: graph paper with a scribbled border
      const x=(W-tw)/2,y=H/2-92;g.fillStyle='#f4f2ea';g.fillRect(x,y,tw,66);g.strokeStyle='rgba(90,120,180,.25)';g.lineWidth=1;
      for(let i=8;i<tw;i+=8){g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i,y+66);g.stroke();}for(let j=8;j<66;j+=8){g.beginPath();g.moveTo(x,y+j);g.lineTo(x+tw,y+j);g.stroke();}
      g.strokeStyle='#3a3a44';g.lineWidth=2;g.strokeRect(x+1,y+1,tw-2,64);g.strokeRect(x+4,y+3,tw-7,61);
      txt(g,'目的（仮）',W/2,y+8,'#6a6a7a',13,'center');ui().fit(text,W/2,y+30,tw-24,'#1a1a22',16,'center');g.restore();}};ui().push(w);});
});

/* ---------------------------------------------------------------- documents */
function paper(g,x,y,w,h,col){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+6,y+6,w,h);g.fillStyle=col||'#f6f4ec';g.fillRect(x,y,w,h);}
function drawDoc(g,k,o,t){
  const a=Math.min(1,t*3);g.save();g.globalAlpha=a;g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,0,W,H);
  const L=(o.lines||[]).map(s=>G.sys.interp(s));
  if(k==='bug'){ // bug report sheet, monospace
    const x=40,y=40,w=432,h=330;paper(g,x,y,w,h,'#fbfbf6');g.fillStyle='#c8d0e0';for(let i=0;i<12;i++)g.fillRect(x+12,y+62+i*22,w-24,1);
    g.fillStyle='#d03030';g.beginPath();g.arc(x+w-30,y+26,10,0,7);g.fill();
    txt(g,'BUG REPORT',x+18,y+14,'#3a3a50',14,'left',MONO);
    const rows=['#4096','件名：セーブポイントに触れると、','　　　まれにロードが走る','再現率：1/100','重要度：致命的','備考：スタッフロール中に発生した','　　　場合、ゲームが終わらなく','　　　なる恐れあり','報告者：'];
    rows.forEach((s,i)=>txt(g,s,x+20,y+44+i*30,i===0?'#c02020':'#1a1a24',i===0?22:17,'left',i===0?MONO:null));
    // the reporter field: rubbed out with an eraser
    g.fillStyle='#e8e8e2';g.fillRect(x+110,y+44+8*30-2,170,22);g.strokeStyle='rgba(120,120,130,.5)';for(let i=0;i<14;i++){g.beginPath();g.moveTo(x+112+i*12,y+44+8*30+18);g.lineTo(x+122+i*12,y+44+8*30);g.stroke();}
  }else if(k==='terminal'){ // CRT text
    const x=50,y=90,w=412,h=220;g.fillStyle='#1a1e1a';g.fillRect(x-14,y-14,w+28,h+28);g.fillStyle='#061208';g.fillRect(x,y,w,h);
    L.forEach((s,i)=>txt(g,s,x+18,y+24+i*30,'#7cff8a',17,'left'));
    g.fillStyle='rgba(124,255,138,.06)';for(let yy=y;yy<y+h;yy+=3)g.fillRect(x,yy,w,1);
    if(Math.floor(G.time*2)%2)g.fillRect(x+18,y+24+L.length*30,10,18);
  }else if(k==='mirror'){ // red ink bleeding up on the hand mirror
    const cx=W/2,cy=H/2-8;g.fillStyle='#d8a830';g.beginPath();g.ellipse(cx,cy,200,196,0,0,7);g.fill();g.fillStyle='#b8d0e0';g.beginPath();g.ellipse(cx,cy,186,182,0,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.ellipse(cx-70,cy-90,40,18,-.6,0,7);g.fill();
    const n=Math.min(L.length,Math.floor(t*4));for(let i=0;i<n;i++){const s=L[i];const fy=cy-150+i*28;txt(g,s,cx+(s.startsWith('　　')?60:-150),fy,'#b8101e',18,'left');
      g.fillStyle='rgba(184,16,30,.35)';g.fillRect(cx-150+((i*37)%220),fy+20,2,6+(i*13)%10);}
  }else if(k==='letter'){ // careful handwriting with corrections
    const x=60,y=24,w=392,h=380;paper(g,x,y,w,h,'#fdf8ee');g.strokeStyle='#e0c8b8';for(let i=0;i<15;i++){g.beginPath();g.moveTo(x+16,y+44+i*23);g.lineTo(x+w-16,y+44+i*23);g.stroke();}
    L.forEach((s,i)=>{txt(g,s,x+24,y+24+i*23,'#2a3050',16,'left');if(o.strike&&o.strike.includes(i)){g.strokeStyle='#2a3050';g.lineWidth=2;g.beginPath();g.moveTo(x+22,y+34+i*23);g.lineTo(x+24+ui().measure(s),y+34+i*23);g.stroke();g.lineWidth=1;}});
    g.fillStyle='rgba(60,70,120,.12)';g.beginPath();g.arc(x+w-60,y+150,14,0,7);g.fill();   // a small blot (rewritten)
  }else if(k==='scene'){ // a frozen grey scene (graveyard marker)
    const x=56,y=70,w=400,h=260;g.fillStyle='#3a3a44';g.fillRect(x-6,y-6,w+12,h+12);g.fillStyle='#8a8a94';g.fillRect(x,y,w,h);
    g.fillStyle='#6a6a74';g.fillRect(x,y+h-70,w,70);
    (o.figs||[]).forEach(f=>{g.save();g.filter='grayscale(1) contrast(.8)';G.gfx.drawChar(g,f[0],f[3]||'down',0,x+f[1],y+f[2],{scale:2});g.restore();});
    txt(g,o.title||'',x+12,y+10,'#e8e8f0',16);
    if(o.bubble){const bx=x+(o.bx||220),by=y+(o.by||40);g.fillStyle='#f0f0f0';g.fillRect(bx,by,150,40);g.fillStyle=o.cut?'#101014':'#f0f0f0';g.fillRect(bx+6,by+6,138,28);
      txt(g,o.bubble,bx+75,by+12,o.cut?'#f0f0f0':'#202024',15,'center');}
    L.forEach((s,i)=>txt(g,s,W/2,y+h+18+i*24,'#e8e8f0',16,'center'));
  }
  if(t>.6){const b=Math.floor(G.time*3)%2;txt(g,'▼',W/2,H-30+b*2,'#fff',14,'center');}
  g.restore();
}
G.ev.register('c4_doc',async(c)=>{
  const k=c.c4_doc;G.sfx(k==='terminal'?'c4_reel':k==='mirror'?'c4_heart':'c4_paper');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>.8&&(G.P('ok')||G.P('cancel'))){G.sfx('ok');ui().close(this);res();}},draw(g){drawDoc(g,k,c,this.t);}};ui().push(w);});
});

/* ---------------------------------------------------------------- flashback stills */
const CG={kind:null,prev:null,mix:1,a:0,sepia:true,t:0,w:null};
const ch=(g,id,x,y,dir,sc,fr)=>G.gfx.drawChar(g,id,dir||'down',fr||0,x,y,{scale:sc||2});
function bgGrad(g,a,b){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H);}
function still(g,k,t){
  if(k==='room'||k==='room_light'){
    bgGrad(g,'#141a34','#202848');
    g.fillStyle='#2c3460';g.fillRect(0,300,W,148);                                  // floor
    g.fillStyle='#0a1030';g.fillRect(300,60,150,120);g.fillStyle='#4a5480';g.fillRect(296,56,158,6);g.fillRect(296,180,158,6);g.fillRect(372,60,6,120);
    g.fillStyle='#fff6c8';g.beginPath();g.arc(410,96,18,0,7);g.fill();g.fillStyle='#0a1030';g.beginPath();g.arc(402,90,16,0,7);g.fill();   // crescent moon
    for(let i=0;i<12;i++){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(306+((i*53)%140),66+((i*29)%100),2,2);}
    g.fillStyle='#5a3a24';g.fillRect(60,250,200,16);g.fillRect(70,266,10,60);g.fillRect(240,266,10,60);   // desk
    g.fillStyle='#202028';g.fillRect(100,196,96,56);g.fillStyle='#3a6aa0';g.fillRect(106,202,84,42);    // small TV
    txt(g,'LAST BOSS',148,214,'#ffe0e0',11,'center',MONO);
    g.fillStyle='#7a3a3a';g.fillRect(330,250,160,60);g.fillStyle='#e8e0f0';g.fillRect(330,240,50,22);    // bed
    ch(g,'kaito_boy',150,254,'up',2.4);
    g.fillStyle='#e8c080';g.fillRect(20,260,24,30);txt(g,'ドア',32,296,'#8a90c0',11,'center');
    if(k==='room_light'){const r=40+t*260;const gr=g.createRadialGradient(166,290,4,166,290,r);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}
  }else if(k==='hall'){
    bgGrad(g,'#5a2a2a','#3a1818');g.fillStyle='#d8c8a0';for(let i=0;i<5;i++)g.fillRect(40+i*110,40,22,280);
    g.fillStyle='#a02028';g.fillRect(206,120,100,330);g.fillStyle='#e0b040';g.fillRect(206,120,4,330);g.fillRect(302,120,4,330);
    g.fillStyle='#806020';g.fillRect(226,70,60,60);g.fillStyle='#e0b040';g.fillRect(232,60,48,14);
    ch(g,'king',240,110,'down',2.2);ch(g,'lisette',150,170,'right',1.9);ch(g,'garon',340,170,'left',2.2);ch(g,'kaito_boy',240,300,'up',2.2);
  }else if(k==='camp'){
    bgGrad(g,'#0a1a2a','#0a2018');for(let i=0;i<7;i++){g.fillStyle='#102a18';g.beginPath();g.moveTo(i*80-20,300);g.lineTo(i*80+30,140+(i%3)*20);g.lineTo(i*80+80,300);g.fill();}
    g.fillStyle='#183a20';g.fillRect(0,300,W,148);const fl=Math.sin(t*12)*4;
    const gr=g.createRadialGradient(256,330,4,256,330,160);gr.addColorStop(0,'rgba(255,180,80,.55)');gr.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.fillStyle='#ff9030';g.beginPath();g.moveTo(240,350);g.lineTo(256,310+fl);g.lineTo(272,350);g.fill();g.fillStyle='#ffe080';g.beginPath();g.moveTo(248,350);g.lineTo(256,326-fl);g.lineTo(264,350);g.fill();
    ch(g,'kaito_boy',170,290,'right',2.2);ch(g,'lisette',310,290,'left',2);ch(g,'garon',240,250,'down',2.2);
  }else if(k==='sea'){
    bgGrad(g,'#80c0f0','#d0f0ff');g.fillStyle='#3a80c0';g.fillRect(0,220,W,90);g.fillStyle='#f0e0a8';g.fillRect(0,310,W,138);
    for(let i=0;i<8;i++){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(((i*71+t*30)%W),230+(i%3)*22,30,3);}
    ch(g,'kaito_boy',180,300,'down',2.2);ch(g,'lisette',250,300,'down',2);ch(g,'garon',320,300,'down',2.2);
  }else if(k==='snow'){
    bgGrad(g,'#a8b8d0','#e8f0f8');g.fillStyle='#f8fbff';g.beginPath();g.moveTo(0,300);g.lineTo(140,130);g.lineTo(260,260);g.lineTo(380,110);g.lineTo(512,290);g.lineTo(512,448);g.lineTo(0,448);g.fill();
    for(let i=0;i<40;i++){g.fillStyle='#fff';g.fillRect((i*47)%W,((i*31)+t*40)%H,3,3);}
    ch(g,'garon',200,310,'right',2.2);ch(g,'kaito_boy',260,310,'left',2.2);ch(g,'lisette',320,300,'left',2);
  }else if(k==='fest'){
    bgGrad(g,'#2a1840','#402050');for(let i=0;i<10;i++){g.fillStyle=['#ff6060','#ffd040','#60c0ff','#80ff80'][i%4];g.beginPath();g.arc(30+i*50,60+(i%2)*14,8,0,7);g.fill();}
    g.strokeStyle='#e0c080';g.beginPath();g.moveTo(0,52);for(let i=0;i<=10;i++)g.lineTo(i*52,62+(i%2)*14);g.stroke();
    g.fillStyle='#504060';g.fillRect(0,300,W,148);ch(g,'kaito_boy',200,290,'down',2.2);ch(g,'lisette',270,290,'down',2);ch(g,'townman',100,270,'right',2);ch(g,'townwoman',380,270,'left',2);
  }else if(k==='throne'||k==='loop'){
    bgGrad(g,'#2a0a18','#4a1020');g.fillStyle='#120408';g.fillRect(196,70,120,160);g.fillRect(176,50,160,30);
    ch(g,'mirka',240,170,'down',2.2);ch(g,'kaito_lv99',240,320,'up',2.4);
    if(k==='loop'){const n=Math.floor(t*6);g.fillStyle='rgba(255,255,255,.12)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1);
      txt(g,'第'+(10+n*3)+'回',W-20,20,'#ffffff',22,'right');txt(g,'▶▶',30,20,'#fff',26);
      g.fillStyle=`rgba(0,0,0,${Math.min(.5,t*.05)})`;g.fillRect(0,0,W,H);}
  }else if(k==='staff'){
    g.fillStyle='#000';g.fillRect(0,0,W,H);const off=(t*40)%400;
    ['STAFF','','企画','〈完〉','','シナリオ','〈完〉','','THANK YOU FOR PLAYING','','','','◀◀'].forEach((l,j)=>txt(g,l,W/2,H-off+j*30-40,'#d0d0e0',16,'center'));
  }else if(k==='rewind'){
    g.fillStyle='#101018';g.fillRect(0,0,W,H);U.srand(Math.floor(t*10));
    for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${U.sr()*.5})`;g.fillRect(0,Math.floor(U.sr()*H),W,1+Math.floor(U.sr()*3));}
    txt(g,'◀◀',W-110,40,'#fff',32);
  }else if(k==='corridor'){
    bgGrad(g,'#1a1030','#2a1840');for(let i=0;i<6;i++){g.fillStyle='#d02030';g.fillRect(60+i*76,90,6,200);}
    ch(g,'kaito_lv99',240,300,'up',2.2);
  }else if(k==='dark'){
    g.fillStyle='#000';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(256,300,10,256,300,120);gr.addColorStop(0,'rgba(80,80,120,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
    ch(g,'kaito_boy',240,260,'down',2.2);
  }
}
function ensureCG(){if(CG.w&&ui().stack.includes(CG.w))return;CG.w={modal:false,layer:'over',update(dt){CG.t+=dt;},draw(g){
  if(CG.a<=0)return;g.save();g.globalAlpha=CG.a;if(CG.sepia)g.filter='sepia(.85) saturate(.9) brightness(.92)';
  g.fillStyle='#000';g.fillRect(0,0,W,H);
  if(CG.prev&&CG.mix<1){g.globalAlpha=CG.a*(1-CG.mix);still(g,CG.prev,CG.t);}
  if(CG.kind){g.globalAlpha=CG.a*CG.mix;still(g,CG.kind,CG.t);}
  g.filter='none';g.globalAlpha=CG.a;
  // old-film vignette
  const v=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(20,10,0,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);
  g.restore();}};ui().push(CG.w);}
C4.cgOff=()=>{if(CG.w)ui().close(CG.w);CG.w=null;CG.kind=CG.prev=null;CG.a=0;};
G.ev.register('c4_cg',async(c)=>{
  const k=c.c4_cg,time=c.time??.8;ensureCG();if(c.sepia!=null)CG.sepia=!!c.sepia;
  if(!k){await tween(CG,'a',0,time);C4.cgOff();return;}
  if(CG.a<=0){CG.kind=k;CG.prev=null;CG.mix=1;CG.t=0;await tween(CG,'a',1,time);return;}
  CG.prev=CG.kind;CG.kind=k;CG.mix=0;CG.t=0;await tween(CG,'mix',1,time);CG.prev=null;
});

/* ---------------------------------------------------------------- world map with white edges */
let MAPW=null,mapImg=null;
function mapCanvas(){if(mapImg)return mapImg;const m=D.maps.world_main;const rows=m.rows;const h=rows.length,w=rows[0].length;
  const cv=document.createElement('canvas');cv.width=w*5;cv.height=h*5;const g=cv.getContext('2d');
  const col={'~':'#3a70b8','^':'#8a7a60','T':'#2a6a30','#':'#5a5a5a',',':'#c8b070',':':'#a0b060','r':'#a08050','=':'#a08050'};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=rows[y][x];g.fillStyle=col[c]||(/[A-Z]/.test(c)?'#d04040':'#5a9a40');g.fillRect(x*5,y*5,5,5);}
  return mapImg=cv;}
G.ev.register('c4_map',async(c)=>{
  if(!c.c4_map){if(MAPW){const w=MAPW;await tween(w,'a',0,.6);ui().close(w);MAPW=null;}return;}
  const img=mapCanvas();MAPW={modal:false,layer:'over',a:0,t:0,update(dt){this.t+=dt;},draw(g){if(this.a<=0)return;g.save();g.globalAlpha=this.a;
    const sw=img.width,sh=img.height,x=(W-sw)/2,y=40;g.fillStyle='rgba(10,10,30,.55)';g.fillRect(0,0,W,H);
    g.fillStyle='#e8e4d8';g.fillRect(x-8,y-8,sw+16,sh+16);g.drawImage(img,x,y);
    // the edges go blank, a bit more every second
    const e=6+Math.min(26,this.t*5);U.srand(4);g.fillStyle='#ffffff';
    for(let i=0;i<220;i++){const side=i%4,r=U.sr()*e+e*.4,p=U.sr();const px=side<2?x+p*sw:(side===2?x:x+sw),py=side<2?(side===0?y:y+sh):y+p*sh;g.beginPath();g.arc(px,py,r,0,7);g.fill();}
    g.strokeStyle='rgba(255,255,255,.8)';g.strokeRect(x-8,y-8,sw+16,sh+16);
    // the white tower in the southern sea
    g.fillStyle='#fff';g.fillRect(x+sw*.48,y+sh*.86,5,-26);g.restore();}};
  ui().push(MAPW);await tween(MAPW,'a',1,.8);
});

/* ---------------------------------------------------------------- the flying theatre */
let SHIP=null;
G.ev.register('c4_airship',async(c)=>{
  if(c.c4_airship==='off'){if(SHIP){ui().close(SHIP);SHIP=null;}return;}
  const img=G.gfx.charSet('c4_nocturne').front[0].n;
  SHIP={modal:false,layer:'under',y:-img.height*2-20,t:0,update(dt){this.t+=dt;},draw(g){
    const sc=2,iw=img.width*sc,ih=img.height*sc,x=W/2-iw/2,y=this.y+Math.sin(this.t*2)*4;
    g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(W/2,this.y+ih+150,iw*.45,16,0,0,7);g.fill();
    g.save();g.globalAlpha=.25;g.fillStyle='#fff8c0';[[-.3,-1],[.3,1]].forEach(([o,s])=>{g.beginPath();g.moveTo(W/2+o*iw,y+ih-10);g.lineTo(W/2+s*160,y+ih+170);g.lineTo(W/2+s*60,y+ih+170);g.fill();});g.restore();
    g.imageSmoothingEnabled=false;g.drawImage(img,x,y,iw,ih);}};
  ui().push(SHIP);G.sfx('c4_jackpot');await tween(SHIP,'y',36,3.2);
});

/* ---------------------------------------------------------------- white sheet */
let WHITE=null;
G.ev.register('c4_white',async(c)=>{
  if(!WHITE){WHITE={modal:false,layer:'over',a:0,update(){},draw(g){if(this.a<=0)return;g.globalAlpha=Math.min(1,this.a);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1;}};ui().push(WHITE);}
  if(!ui().stack.includes(WHITE))ui().push(WHITE);
  await tween(WHITE,'a',c.c4_white?1:0,c.time??.6);
  if(!c.c4_white){ui().close(WHITE);WHITE=null;}
});

/* ---------------------------------------------------------------- slot machine (ボツカジノ) */
const SYM=['７','★','ボ','ツ','仮','◎'];
const SCOL=['#ff3030','#ffd030','#40a0ff','#40a0ff','#a0a0b0','#ff5080'];
const PAY={0:50,1:15,2:6,3:6,4:3,5:2};
G.ev.register('c4_slot',async(c)=>{
  const manual=!!c.manual;const reels=[0,0,0].map(()=>({pos:U.ri(0,5),spin:true,sp:18+U.rnd(0,6)}));let stopped=0,t=0,auto=[1.1,1.7,2.3];
  const res=await new Promise(done=>{const w={update(dt){t+=dt;reels.forEach((r,i)=>{if(r.spin){r.pos=(r.pos+dt*r.sp)%6;if(Math.floor(t*14)!==Math.floor((t-dt)*14))G.sfx('c4_reel');}});
      const stop=i=>{const r=reels[i];r.spin=false;r.pos=Math.round(r.pos)%6;stopped++;G.sfx('c4_stop');};
      if(manual){if(G.P('ok')&&stopped<3&&t>.4)stop(stopped);}else if(stopped<3&&t>auto[stopped])stop(stopped);
      if(stopped===3&&!this.end)this.end=t;if(this.end&&t>this.end+.6){ui().close(this);done(reels.map(r=>r.pos));}},
    draw(g){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,W,H);ui().win(96,120,320,190);txt(g,manual?'イカサマ（目押し）モード：決定キーで止める':'自動停止',W/2,134,'#ffe890',13,'center');
      reels.forEach((r,i)=>{const x=126+i*92,y=166;g.fillStyle='#f4f0e4';g.fillRect(x,y,76,96);g.save();g.beginPath();g.rect(x,y,76,96);g.clip();
        for(let k=-1;k<=1;k++){const p=Math.floor(r.pos)+k;const s=((p%6)+6)%6;const off=(r.pos-Math.floor(r.pos))*48;txt(g,SYM[s],x+38,y+30-k*48+off-48+48,SCOL[s],32,'center');}
        g.restore();g.strokeStyle='#3a3a44';g.lineWidth=3;g.strokeRect(x,y,76,96);});
      g.fillStyle='rgba(255,60,60,.6)';g.fillRect(118,212,276,2);}};ui().push(w);});
  const [a,b,cc]=res;let win=0;if(a===b&&b===cc)win=PAY[a];else if(a===5||b===5||cc===5)win=(a===5)+(b===5)+(cc===5);   // cherries pay 1 each
  else if((a===2&&b===3)||(b===2&&cc===3))win=4;   // 「ボツ」 on a line
  G.state.vars.c4_slot=res.join(',');G.state.vars.c4_slotWin=win;if(win>=15)G.sfx('c4_jackpot');
});

/* ---------------------------------------------------------------- B12 HUD: recorded HP */
C4.legionHud=()=>{const w={modal:false,layer:'over',update(){if(!G.battle.B)ui().close(this);},draw(g){const B=G.battle.B;if(!B)return;const e=B.enemies.find(x=>x.id==='c4_b12');if(!e)return;
  const exact=G.sys.party().some(c=>c.id==='patty');const v=e._savedHp;const s=v==null?'――':exact?String(v):'約'+Math.round(v/500)*500;
  ui().win(W-178,4,174,44);txt(g,'SAVE DATA',W-168,10,'#9ad0ff',11,'left',MONO);ui().txt('記録HP '+s,W-168,24,'#fff',G.font(14));}};ui().push(w);};
})();
