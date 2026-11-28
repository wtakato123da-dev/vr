/* data/main/ch3_art.js — chapter 3 event/UI art (chapter-3 builder). Story data lives in ch3.js.
   Sprites: c3_pigeon (伝書鳩), c3_bundle (号外の束), c3_bookend_r / c3_bookend_l (B08 on the field), c3_red_brush (赤筆),
            c3_crowd_sign (抗議のプラカード).
   SFX: c3_tear (paper tear), c3_rip (one page ripped out), c3_stamp (red stamp), c3_fall (falling whoosh), c3_coo (pigeon).
   Event commands (GAME.ev.register, all prefixed c3_):
     {c3_goal:'text', done, silent}   objective banner + きろく entry 'c3_goal'
     {c3_page:'kind', ...}            parchment / newspaper CG, waits for OK. kinds: 'history' (王家の歴史 第十三巻),
                                      'origin' (王の原典の頁), 'extra' (グランデ日報 号外), 'memo' (金庫のメモ), 'shelf' ({title,lines})
     {c3_flash:true}                  resonance montage (20 stills, 0.2 s each) — M-style flashback
     {c3_botsu:true, ids:[...]}       red 「ボツ」 strokes + red × over the given field actors / the party, then the floor
                                      turns white and everyone falls (screen ends white)
     {c3_fakego:true}                 M13 fake game over: crossed-out options, the pencil hand tears the text away,
                                      graph paper behind, 「？？？」 line, chapter-4 title card. Ends on a black screen.
   config.extraSaveSlot (M12): the save/load list shows a 4th, unusable slot 「{HERO}／999:59／終幕の間」 once chapter 3 is
   cleared (state flag f_c3_done in chapters 3–5, or meta key c3FakeSlot on the title screen). Later chapters may wrap
   D.config.extraSaveSlot (ch4 M16 can return a header with pick()). */
(()=>{
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const ui=()=>G.ui;
const C3=G.ch3=G.ch3||{};
let whiteW=null;
C3.white=()=>{if(!whiteW)whiteW={modal:false,layer:'over',update(){},draw(g){g.fillStyle='#fff';g.fillRect(0,0,W,H);}};if(!ui().stack.includes(whiteW))ui().push(whiteW);};
C3.unwhite=()=>{if(whiteW)ui().close(whiteW);};
const grid=(w,h,f)=>{const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s);}return r;};
const tween=(o,k,to,sec)=>new Promise(res=>{const from=o[k];let t=0;const w={modal:false,layer:'under',update(dt){t+=dt;const p=Math.min(1,t/Math.max(.001,sec));o[k]=from+(to-from)*p;if(p>=1){ui().close(this);res();}},draw(){}};ui().push(w);});
const waitOk=(min=.5)=>new Promise(res=>{let t=0;const w={modal:false,layer:'under',update(dt){t+=dt;if(t>min&&(G.P('ok')||G.P('cancel'))){G.sfx('ok');ui().close(this);res();}},draw(){}};ui().push(w);});

/* ---------------------------------------------------------------- sprites */
D.sprites.c3_pigeon={type:'static',scale:2,pal:{a:'*#e8e8f0',b:'*#9aa0b8',k:'#202030',o:'#f0a040',r:'#c04040'},
  rows:grid(16,14,(x,y)=>{const d=Math.hypot((x-8)/5.5,(y-8)/4.2);if(Math.hypot(x-11,y-4)<2.6)return(x===12&&y===4)?'k':'a';if(x===14&&y===4)return'o';
    if(d<1)return y>9?'b':'a';if(y===12&&(x===6||x===9))return'o';if(x<4&&y>5&&y<9&&x>0)return'b';if(x>=5&&x<=7&&y>=10&&y<=11)return'r';return'';})};
D.sprites.c3_bundle={type:'static',scale:2,pal:{p:'*#f0ecd8',l:'#5a5a6a',s:'#c03030'},
  rows:grid(16,12,(x,y)=>{if(y<2||x<1||x>14)return'';if(y===6||x===7)return's';return(y%3===0&&x>2&&x<13)?'l':'p';})};
D.sprites.c3_bookend_r={type:'static',monster:'b08',scale:.5};
D.sprites.c3_bookend_l={type:'static',monster:'b08b',scale:.5};
D.sprites.c3_red_brush={type:'static',scale:2,pal:{r:'*#d02838',g:'#ffd040',w:'#ffffff'},
  rows:grid(10,16,(x,y)=>{if(x+y>=9&&x+y<=11&&y>2)return y>12?'g':'r';if(y<4&&x>5&&x<9)return'w';return'';})};
D.sprites.c3_crowd_sign={type:'static',scale:2,pal:{b:'*#8a5a2a',p:'*#f4f0e0',r:'#d02020'},
  rows:grid(16,22,(x,y)=>{if(y<10&&x>0&&x<15)return(y===4&&x>3&&x<12)||(y===6&&x>4&&x<11)?'r':'p';if(x>=7&&x<=8&&y>=10)return'b';return'';})};

/* ---------------------------------------------------------------- sfx */
D.sfx.c3_tear=a=>{a.noise(.5,.5,3200);a.noise(.25,.35,1800);const t=a.now();a.tone(200,t,.4,'sawtooth',.02,.6);};
D.sfx.c3_rip=a=>{a.noise(.22,.45,4200);};
D.sfx.c3_stamp=a=>{a.noise(.12,.7,600);a.tone(90,a.now(),.25,'square',.08,.3);};
D.sfx.c3_fall=a=>{const t=a.now();for(let i=0;i<8;i++)a.tone(900-i*100,t+i*.08,.1,'triangle',.04);a.noise(.8,.2,900);};
D.sfx.c3_coo=a=>{const t=a.now();a.tone(420,t,.12,'sine',.08);a.tone(360,t+.14,.18,'sine',.07);};

/* ---------------------------------------------------------------- objective banner */
G.ev.register('c3_goal',async(c)=>{
  const text=G.sys.interp(c.c3_goal);const st=G.state;const n=st.notes.find(x=>x.id==='c3_goal');
  if(n){n.text=text;n.done=!!c.done;}else st.notes.push({id:'c3_goal',text,done:!!c.done});
  if(c.done||c.silent)return;
  G.sfx('ok');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>2.6||(this.t>.6&&G.P('ok'))){ui().close(this);res();}},
    draw(g){const a=Math.min(1,this.t*4,(2.6-this.t)*4);g.save();g.globalAlpha=Math.max(0,a);const tw=Math.min(W-16,ui().measure(text)+80);ui().win((W-tw)/2,H/2-90,tw,64);
      ui().txt('目的',W/2,H/2-80,'#ffe890',G.font(13),'center');ui().fit(text,W/2,H/2-58,tw-24,'#fff',16,'center');g.restore();}};ui().push(w);});
});

/* ---------------------------------------------------------------- parchment / newspaper CG */
function parchment(g,x,y,w,h,seed){
  g.fillStyle='#3a2a18';g.fillRect(x-4,y-4,w+8,h+8);
  const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'#f4e8c8');gr.addColorStop(1,'#e0cc9c');g.fillStyle=gr;g.fillRect(x,y,w,h);
  U.srand(seed||7);for(let i=0;i<140;i++){g.fillStyle=U.sr()<.5?'rgba(150,110,60,.18)':'rgba(255,255,255,.18)';g.fillRect(x+Math.floor(U.sr()*w),y+Math.floor(U.sr()*h),2,2);}
  g.strokeStyle='#a08050';g.lineWidth=2;g.strokeRect(x+8,y+8,w-16,h-16);
}
const ink=(s,x,y,col,size,align)=>{const g=G.ctx;g.font=G.font(size||16);g.textBaseline='top';g.textAlign=align||'left';g.fillStyle=col||'#3a2410';g.fillText(s,x,y);g.textAlign='left';};
function drawPage(g,k,o,t){
  const a=Math.min(1,t*3);g.save();g.globalAlpha=a;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,W,H);
  if(k==='extra'){ // グランデ日報 号外
    const x=56,y=34,w=400,h=360;g.fillStyle='#202020';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle='#f2efe4';g.fillRect(x,y,w,h);
    g.fillStyle='#c02020';g.fillRect(x+10,y+10,w-20,40);ink('グランデ日報　号外',x+w/2,y+18,'#fff',22,'center');
    ink('王を操る赤筆！',x+w/2,y+62,'#111',32,'center');
    ink('勇者宰相、国王の銘を改竄か',x+w/2,y+106,'#222',18,'center');
    g.fillStyle='#222';g.fillRect(x+16,y+136,w-32,2);
    // Timo's illustration: a crowned stick figure with a red quill hovering above
    const ix=x+30,iy=y+150;g.fillStyle='#fffdf4';g.fillRect(ix,iy,170,140);g.strokeStyle='#444';g.lineWidth=2;g.strokeRect(ix,iy,170,140);
    g.strokeStyle='#333';g.beginPath();g.arc(ix+85,iy+60,16,0,7);g.moveTo(ix+85,iy+76);g.lineTo(ix+85,iy+112);g.moveTo(ix+65,iy+90);g.lineTo(ix+105,iy+90);
    g.moveTo(ix+85,iy+112);g.lineTo(ix+70,iy+132);g.moveTo(ix+85,iy+112);g.lineTo(ix+100,iy+132);g.stroke();
    g.fillStyle='#e0b020';g.beginPath();g.moveTo(ix+70,iy+46);g.lineTo(ix+74,iy+34);g.lineTo(ix+80,iy+42);g.lineTo(ix+85,iy+30);g.lineTo(ix+90,iy+42);g.lineTo(ix+96,iy+34);g.lineTo(ix+100,iy+46);g.fill();
    g.strokeStyle='#d02020';g.lineWidth=3;g.beginPath();g.moveTo(ix+130,iy+20);g.lineTo(ix+108,iy+48);g.stroke();g.fillStyle='#d02020';g.fillRect(ix+126,iy+14,10,8);
    g.strokeStyle='rgba(208,32,32,.6)';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(ix+108,iy+50);g.lineTo(ix+90-i*6,iy+56+i*4);g.stroke();}
    ink('（絵：ティモ）',ix+85,iy+120,'#555',11,'center');
    const tx=x+216;['元老ヴァレリウス卿、','宿帳税と処刑劇で','巨額の利益','','大栞堂の板打ちも','「勅令」の名の下に','……王様は今どこに？'].forEach((l,i)=>ink(l,tx,y+156+i*22,'#222',15));
    ink('記者：パティ',x+w-20,y+h-30,'#444',13,'right');
  }else if(k==='memo'){
    const x=110,y=120,w=292,h=170;parchment(g,x,y,w,h,3);
    ink('（走り書きのメモ）',x+w/2,y+22,'#7a5a30',13,'center');
    ['「赤筆の件は 勇者殿の独断。','　私は 乗っただけですぞ」','','　　　　　　　　　――V.'].forEach((l,i)=>ink(l,x+24,y+52+i*24,'#3a2410',16));
  }else{
    const x=70,y=50,w=372,h=320;parchment(g,x,y,w,h,k==='origin'?11:5);
    if(k==='history'){
      ink('『王家の歴史　第十三巻』',x+w/2,y+26,'#5a3010',18,'center');g.fillStyle='#a08050';g.fillRect(x+40,y+54,w-80,2);
      ['……書き換えられた銘は、','原典の頁を 本人の前で','読み上げることで 元に戻る。','','原典は 栞神殿に眠る。','',' 　　　　　――王家書記官 記す'].forEach((l,i)=>ink(l,x+44,y+80+i*28,'#3a2410',17));
      g.strokeStyle='rgba(200,40,40,.5)';g.lineWidth=2;g.beginPath();g.moveTo(x+40,y+108);g.lineTo(x+w-50,y+108);g.stroke();
    }else if(k==='origin'){
      const glow=.5+.5*Math.sin(t*3);g.fillStyle=`rgba(255,230,140,${.12+.1*glow})`;g.fillRect(x+12,y+12,w-24,h-24);
      ink('原典の頁',x+w/2,y+26,'#7a5010',18,'center');g.fillStyle='#c0a060';g.fillRect(x+40,y+54,w-80,2);
      ink('オーギュスト十三世',x+w/2,y+92,'#3a2410',24,'center');
      ['花と 昼寝と 民を愛する、','少し頼りない、','優しい王'].forEach((l,i)=>ink(l,x+w/2,y+150+i*34,'#3a2410',20,'center'));
    }else if(k==='shelf'){
      ink(o.title||'',x+w/2,y+30,'#5a3010',18,'center');g.fillStyle='#a08050';g.fillRect(x+40,y+58,w-80,2);
      (o.lines||[]).forEach((l,i)=>ink(G.sys.interp(l),x+w/2,y+100+i*34,'#3a2410',19,'center'));
    }
  }
  if(t>.6){const b=Math.floor(G.time*3)%2;ink('▼',W/2,H-34+b*2,'#fff',14,'center');}
  g.restore();
}
G.ev.register('c3_page',async(c)=>{
  const k=c.c3_page;G.sfx(k==='extra'?'c3_rip':'ok');
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>.6&&(G.P('ok')||G.P('cancel'))){G.sfx('ok');ui().close(this);res();}},draw(g){drawPage(g,k,c,this.t);}};ui().push(w);});
});

/* ---------------------------------------------------------------- resonance montage (20 stills x 0.2 s) */
function still(g,i,t){
  const kind=['throne','sword','staff','ribbon','rewind','throne2','mirka','staff','rewind','throne','ribbon','staff','sword','rewind','throne2','mirka','staff','rewind','throne','face'][i];
  g.fillStyle='#000';g.fillRect(0,0,W,H);
  const face=(id,x,y,s)=>{const im=ui().faceImg(id);if(im){g.imageSmoothingEnabled=false;g.drawImage(im,x,y,im.width*s,im.height*s);}};
  if(kind==='throne'||kind==='throne2'){
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a0a18');gr.addColorStop(1,'#4a1020');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.fillStyle='#120408';g.fillRect(196,90,120,220);g.fillRect(176,70,160,40);g.fillRect(166,300,180,30);
    g.fillStyle='#a07020';g.fillRect(250,60,12,24);
    if(kind==='throne2'){g.fillStyle='rgba(255,255,255,.12)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1);}
    g.fillStyle='#e8e0d0';g.fillRect(120,330,8,60);g.fillRect(380,330,8,60);
  }else if(kind==='sword'){
    g.fillStyle='#180818';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=10;g.beginPath();g.moveTo(40,400);g.lineTo(470,60);g.stroke();
    g.strokeStyle='rgba(180,200,255,.5)';g.lineWidth=30;g.beginPath();g.moveTo(40,400);g.lineTo(470,60);g.stroke();
  }else if(kind==='staff'){
    g.fillStyle='#000';g.fillRect(0,0,W,H);const off=(t*400+i*37)%60;
    ['STAFF','','企画','　　〈完〉','','シナリオ','　　〈完〉','','THANK YOU FOR PLAYING'].forEach((l,j)=>ui().txt(l,W/2,120+j*30-off,'#c8c8d8',G.F16,'center'));
  }else if(kind==='ribbon'){
    g.fillStyle='#0a0408';g.fillRect(0,0,W,H);g.strokeStyle='#d02030';g.lineWidth=8;g.beginPath();g.moveTo(256,0);
    for(let y=0;y<=H;y+=16)g.lineTo(256+Math.sin(y/40+i)*80,y);g.stroke();
  }else if(kind==='rewind'){
    g.fillStyle='#101018';g.fillRect(0,0,W,H);U.srand(i*13);
    for(let k=0;k<40;k++){g.fillStyle=`rgba(255,255,255,${U.sr()*.5})`;g.fillRect(0,Math.floor(U.sr()*H),W,1+Math.floor(U.sr()*3));}
    ui().txt('◀◀',W-110,40,'#ffffff','32px '+G.FF);
  }else if(kind==='mirka'){
    g.fillStyle='#1a0a2a';g.fillRect(0,0,W,H);face('mirka_angry',W/2-86,H/2-100,4);
    g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,H-90,W,90);ui().txt('　　　　　　　',W/2,H-60,'#fff',G.F16,'center');
  }else if(kind==='face'){
    g.fillStyle='#0a0a12';g.fillRect(0,0,W,H);
    // seen from the bookmark: a tall slit with the face behind it, tear drops
    face('kaito_sad',W/2-86,H/2-110,4);
    g.fillStyle='#000';g.fillRect(0,0,W/2-60,H);g.fillRect(W/2+60,0,W/2,H);
    g.fillStyle='rgba(140,190,255,.8)';g.fillRect(W/2-24,H/2+10+((t*80)%40),4,8);g.fillRect(W/2+20,H/2+20+((t*60)%40),4,8);
  }
}
G.ev.register('c3_flash',async(c)=>{
  const N=c.n||20,dur=c.each||.2;
  await new Promise(res=>{const w={t:0,update(dt){this.t+=dt;if(this.t>=N*dur+.4){ui().close(this);res();}},
    draw(g){const i=Math.min(N-1,Math.floor(this.t/dur));const f=this.t-i*dur;still(g,i,this.t);
      if(f<.05){g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,0,W,H);}
      if(this.t>N*dur){g.fillStyle=`rgba(255,255,255,${Math.min(1,(this.t-N*dur)/.4)})`;g.fillRect(0,0,W,H);}}};
    let last=-1;const tick={modal:false,layer:'under',update(){const i=Math.floor(w.t/dur);if(i!==last&&i<N){last=i;G.sfx(i%4===3?'p_rewind'in D.sfx?'p_rewind':'glitch':'p_flip'in D.sfx?'p_flip':'cur');}if(!ui().stack.includes(w))ui().close(this);},draw(){}};
    ui().push(w);ui().push(tick);});
});

/* ---------------------------------------------------------------- 「ボツ」 stamp and the fall */
G.ev.register('c3_botsu',async(c)=>{
  const ids=c.ids||[];const pos=()=>{const[cx,cy]=G.field.camera();const out=[];const p=G.field.pl;out.push([p.x*32-cx+16,p.y*32-cy]);
    for(const id of ids){const e=G.field.ent(id);if(e)out.push([e.fx*32-cx+16,e.fy*32-cy]);}return out;};
  const st={t:0,phase:0,white:0,fall:0};
  const w={modal:true,layer:'under',update(dt){st.t+=dt;},draw(g){
    const P=pos();
    // red letters above each head (stroke-by-stroke reveal), then red crosses over the sprites
    const pr=Math.min(1,st.t/1.4);
    for(const[x,y]of P){
      g.save();g.translate(x,y-30-st.fall*0);g.font='bold 30px '+G.FF;g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='rgba(120,0,0,.6)';g.fillText('ボツ',2,2);g.fillStyle='#e01828';
      g.beginPath();g.rect(-40,-30,80*pr,60);g.clip();g.fillText('ボツ',0,0);g.restore();
      if(st.t>1.6){const q=Math.min(1,(st.t-1.6)/.4);g.strokeStyle='#e01828';g.lineWidth=5;g.beginPath();
        g.moveTo(x-16,y+2);g.lineTo(x-16+32*q,y+2+28*q);g.moveTo(x+16,y+2);g.lineTo(x+16-32*q,y+2+28*q);g.stroke();}
    }
    if(st.white>0){g.fillStyle=`rgba(255,255,255,${st.white})`;g.fillRect(0,H-H*Math.min(1,st.white*1.4),W,H*Math.min(1,st.white*1.4));}
    if(st.fall>0){g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#d8d8e8';for(let i=0;i<24;i++){const y=((i*53+st.fall*900)%(H+80))-40;g.fillRect((i*97)%W,H-y,2,40);}
      // tiny falling figures (party) drift down and away
      const im=id=>{try{return G.gfx.charSet(id).front[0].n;}catch(e){return null;}};
      const sp=[G.sys.leader()&&G.sys.leader().sprite,...G.sys.party().slice(1).map(c=>c.sprite)].filter(Boolean);
      sp.forEach((s,i)=>{const img=im(s);if(!img)return;const x=W/2-90+i*60+Math.sin(st.fall*3+i)*10,y=H*.3+i*14+st.fall*120;g.save();g.globalAlpha=Math.max(0,1-st.fall*.7);g.translate(x,y);g.rotate(Math.sin(st.fall*2+i)*.6);g.drawImage(img,-img.width/2,-img.height/2);g.restore();});}
  }};
  ui().push(w);
  G.sfx('c3_stamp');await U.wait(700);G.sfx('c3_stamp');await U.wait(900);G.sfx('c3_stamp');await U.wait(700);
  G.fx.shake(.6,4);await tween(st,'white',1,.9);
  G.sfx('c3_fall');await tween(st,'fall',1.4,1.8);
  ui().close(w);
  // leave the screen white for the caller: GAME.ch3.unwhite() removes the sheet
  C3.white();
});

/* ---------------------------------------------------------------- M13 fake game over */
function graph(g,x,y,w,h){g.fillStyle='#f6f6f0';g.fillRect(x,y,w,h);g.strokeStyle='#b8d0e8';g.lineWidth=1;
  for(let i=Math.floor(x/16)*16;i<x+w;i+=16){g.beginPath();g.moveTo(i+.5,y);g.lineTo(i+.5,y+h);g.stroke();}
  for(let j=Math.floor(y/16)*16;j<y+h;j+=16){g.beginPath();g.moveTo(x,j+.5);g.lineTo(x+w,j+.5);g.stroke();}
  g.strokeStyle='#90b0d8';for(let i=Math.floor(x/80)*80;i<x+w;i+=80){g.beginPath();g.moveTo(i+.5,y);g.lineTo(i+.5,y+h);g.stroke();}}
function tornPath(g,cx,cy,rw,rh,seed){U.srand(seed);g.beginPath();const n=28;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const r=1+(U.sr()-.5)*.25;const x=cx+Math.cos(a)*rw*r,y=cy+Math.sin(a)*rh*r;i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();}
function handText(g,s,x,y,t){ // hand-written look: pencil grey, jittered letters, written one by one
  const n=Math.min(s.length,Math.floor(t*12));g.font='28px '+G.FF;g.textBaseline='middle';const ws=[...s].map(ch=>g.measureText(ch).width);
  let tx=x-ws.reduce((a,b)=>a+b,0)/2;U.srand(9);
  for(let i=0;i<n;i++){const ch=s[i];const j=U.sr();g.save();g.translate(tx+ws[i]/2,y+(j-.5)*6);g.rotate((U.sr()-.5)*.25);g.fillStyle='#4a4a58';g.fillText(ch,-ws[i]/2,0);g.fillStyle='rgba(74,74,88,.35)';g.fillText(ch,-ws[i]/2+1,1);g.restore();tx+=ws[i];}
}
G.ev.register('c3_fakego',async(c)=>{
  const st={t:0,strike:0,hand:0,grab:0,tear:0,hole:0,write:-1,title:0,opts:0,sel:0};
  const O=['つづきから','タイトルへ'];
  const handImg=()=>{try{return G.gfx.charSet('rough_hand').front[0].n;}catch(e){return null;}};
  const w={modal:true,layer:'over',update(dt){st.t+=dt;if(st.write>=0)st.write+=dt;if(st.opts&&!st.lock)st.sel=ui().nav(st.sel,2);},
    draw(g){
      g.fillStyle='#000';g.fillRect(0,0,W,H);
      const cx=W/2,cy=H/2-60;
      // hole with graph paper behind the torn text
      if(st.hole>0){g.save();tornPath(g,cx,cy,170*st.hole,70*st.hole,4);g.clip();graph(g,0,0,W,H);
        g.strokeStyle='#6a6a7a';g.lineWidth=1.5;g.beginPath();for(let i=0;i<6;i++){g.moveTo(cx-140+i*50,cy+40);g.lineTo(cx-120+i*50,cy+10);}g.stroke();g.restore();
        g.save();tornPath(g,cx,cy,170*st.hole,70*st.hole,4);g.strokeStyle='#e8e4d8';g.lineWidth=3;g.stroke();g.restore();}
      // the GAME OVER text (moves with the hand while being torn)
      const tx=cx+st.tear*260,ty=cy-st.tear*230,rot=st.tear*.6;
      g.save();g.translate(tx,ty);g.rotate(rot);g.font='bold 52px '+G.FF;g.textAlign='center';g.textBaseline='middle';
      if(st.tear>0){g.fillStyle='#141414';tornPath(g,0,0,170,52,4);g.fill();}
      g.fillStyle='#600808';g.fillText('GAME OVER',3,3);g.fillStyle='#e02020';g.fillText('GAME OVER',0,0);g.restore();
      // options + strike lines
      if(st.opts>0){g.globalAlpha=st.opts;O.forEach((s,i)=>ui().txt(s,W/2-60,H/2+40+i*34,'#fff'));if(!st.lock)ui().hand(W/2-92,H/2+40+st.sel*34);
        if(st.strike>0){g.strokeStyle='#e02020';g.lineWidth=3;O.forEach((s,i)=>{const l=ui().measure(s)+16;g.beginPath();g.moveTo(W/2-68,H/2+50+i*34);g.lineTo(W/2-68+l*Math.min(1,st.strike*2-i*.6>0?st.strike*2-i*.6:0),H/2+48+i*34);g.stroke();});}
        g.globalAlpha=1;}
      // the pencil hand from the lower right
      const im=handImg();if(im&&st.hand>0){const hx=W+20-(W+20-(cx+120))*st.hand+st.tear*260,hy=H+20-(H+20-(cy+10))*st.hand-st.tear*230;
        g.save();g.translate(hx,hy);g.rotate(-.3+st.grab*.2);g.imageSmoothingEnabled=false;g.drawImage(im,-20,-10,im.width*1.6,im.height*1.6);g.restore();}
      if(st.write>=0)handText(g,'まだ終わってないよー！',W/2,H/2+70,st.write);
      if(st.title>0){g.globalAlpha=Math.min(1,st.title);g.fillStyle='rgba(246,246,240,.92)';g.fillRect(0,H-120,W,64);
        g.font='24px '+G.FF;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#303040';g.fillText('第四章　没界（ボツかい）',W/2,H-88);g.textAlign='left';g.globalAlpha=1;}
    }};
  ui().push(w);
  await G.fx.fade(0,.5);
  G.audio.play(D.config.gameoverMusic||'gameover',true);
  await U.wait(1200);await tween(st,'opts',1,.3);
  await U.wait(1000);st.lock=true;G.sfx('c3_stamp');await tween(st,'strike',1,.6);
  await U.wait(500);G.audio.stop();await U.wait(3000);
  await tween(st,'hand',1,1.2);await U.wait(300);st.grab=1;G.sfx('cur');await U.wait(400);
  G.sfx('c3_tear');st.hole=1;await tween(st,'tear',1.2,1.1);
  await U.wait(400);st.write=0;G.sfx('p_jingle'in D.sfx?'p_jingle':'ok');await U.wait(2400);
  await waitOk(.2);
  G.sfx('ok');await tween(st,'title',1,.8);await U.wait(2600);
  await G.fx.fade(1,1);ui().close(w);
});

/* ---------------------------------------------------------------- M12 fake save slot */
const heroNm=()=>{const s=G.state;return(s&&s.vars&&(s.vars.c3hero||s.vars.c2hero||s.vars.heroName))||(s&&s.chars&&s.chars.leon&&s.chars.leon.name)||(D.chars.leon&&D.chars.leon.name)||'レオン';};
const prevExtra=D.config.extraSaveSlot;
D.config.extraSaveSlot=(mode)=>{
  const r=prevExtra?prevExtra(mode):null;if(r)return r;
  const st=G.state;let on=false;
  if(st&&st.flags){const ch=st.vars&&st.vars.chapter;on=!!st.flags.f_c3_done&&ch>=3&&ch<=5&&!st.flags.f_c3_noFakeSlot;}
  if(!on&&(!st||!st.flags||!st.flags.f_p_done)){const m=G.sys.readMeta();on=!!m.c3FakeSlot;if(on&&m.c3FakeHero)return hdr(m.c3FakeHero);}
  return on?hdr(heroNm()):null;
};
function hdr(name){return{slotLabel:'?',leader:name,lv:99,place:'終幕の間',playtime:999*3600+59*60,time:'????/??/??  ??:??',party:[{sprite:'kaito_lv99',name,lv:99}],
  msg:'このデータは 他人のものです。'};}
})();
