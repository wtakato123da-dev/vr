/* data/main/ch0_art.js — prologue event/UI art drawn in code (owner: chapter-0 builder).
   Everything here is presentation: the boot/title scene (fake logo, fake title, mid title), the opening crawl, the
   narration window ({narr} command), a cinematic overlay (zoom, eyelids, close-up portrait, curtain, spotlight,
   crack overlay, slash), the fake staff roll with its rewind, the fake crash screen, the edict scroll, the mid-title
   slam, the boss HP gauge, tutorial tips and custom sound effects. Story data lives in ch0.js.
   Public helpers: GAME.ch0 (see the bottom of this file and ENGINE.md "Chapter additions"). */
(()=>{
'use strict';
const G=GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const C0=G.ch0=G.ch0||{};
const FF=G.FF;
const T=()=>G.ui;
const font=(n,b)=>(b?'bold ':'')+n+'px '+FF;
const ease=t=>t*t*(3-2*t);
const STORE_RELOAD=()=>(D.config.saveKey||'jrpg')+'-p_crash_reload';

/* ------------------------------------------------------------------ small drawing helpers */
function rows(g,rs,pal,x,y,s){for(let j=0;j<rs.length;j++){const r=rs[j];for(let i=0;i<r.length;i++){const c=pal[r[i]];if(!c)continue;g.fillStyle=c;g.fillRect(x+i*s,y+j*s,s,s);}}}
/* text with a thick outline (title logos) */
function outlined(g,s,x,y,f,fill,stroke,lw,align='center'){
  g.font=f;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  g.strokeStyle=stroke;g.lineWidth=lw;g.strokeText(s,x,y);g.fillStyle=fill;g.fillText(s,x,y);g.textAlign='left';
}
/* pixelate: draw fn into a half-size buffer and blow it up (gives the SNES chunky look to vector text) */
const pixCache={};
function pix(key,w,h,fn){if(!pixCache[key])pixCache[key]=U.mk(w,h,fn);return pixCache[key];}
function frameImg(id,dir,frame){const S=G.gfx.charSet(id);const a=dir==='up'?S.back:dir==='down'?S.front:S.side;return a[((frame%a.length)+a.length)%a.length].n;}
function charImg(id,dir,frame,scale){
  const img=frameImg(id,dir,frame);
  return pix('chr_'+id+dir+frame+scale,img.width*scale,img.height*scale,g=>{g.imageSmoothingEnabled=false;g.drawImage(img,0,0,img.width*scale,img.height*scale);});
}
function silhouette(id,dir,frame,col,scale){
  const img=frameImg(id,dir,frame);
  return pix('sil_'+id+dir+frame+col+scale,img.width*scale,img.height*scale,g=>{g.imageSmoothingEnabled=false;g.drawImage(img,0,0,img.width*scale,img.height*scale);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,9999,9999);});
}

/* ------------------------------------------------------------------ custom sound effects */
Object.assign(D.sfx,{
  // cheap FM-ish startup jingle of a 1994 publisher logo
  p_jingle({tone,now}){const t=now();[[523,0],[659,.09],[784,.18],[1046,.27],[988,.5],[1046,.62]].forEach(([f,d],i)=>{tone(f,t+d,i>3?.5:.12,'sawtooth',.045);tone(f*2.01,t+d,i>3?.4:.1,'square',.018);});tone(262,t+.5,.9,'triangle',.12);},
  // theatre buzzer "beeeee"
  p_buzzer({tone,now}){const t=now();tone(196,t,1.7,'square',.06);tone(198,t,1.7,'sawtooth',.03);},
  // "shakiin!" sword-light
  p_shakin({tone,noise,now}){const t=now();noise(.35,.25,6000,t);tone(1800,t,.5,'triangle',.08,2.2);tone(2600,t+.06,.6,'sine',.06,1.6);},
  // a book's pages flipped hard
  p_flip({noise,now}){const t=now();for(let i=0;i<7;i++)noise(.05,.35-i*.03,2600+i*300,t+i*.035);noise(.25,.2,1200,t+.25);},
  // silly "pon"
  p_pon({tone,now}){const t=now();tone(660,t,.12,'sine',.18,1.8);tone(1320,t+.02,.08,'sine',.06);},
  // anime-opening "jaaan!"
  p_jaan({tone,noise,now}){const t=now();noise(.6,.5,900,t);[262,330,392,523,659].forEach(f=>{tone(f,t,1.4,'sawtooth',.035);tone(f/2,t,1.4,'square',.02);});},
  // running footsteps
  p_steps({noise,now}){const t=now();for(let i=0;i<8;i++)noise(.05,.4,300+(i%2)*120,t+i*.13);},
  // glass / bookmark cracking
  p_crack({tone,noise,now}){const t=now();noise(.12,.7,4500,t);noise(.2,.5,2200,t+.05);tone(3200,t,.12,'square',.03,.4);for(let i=0;i<5;i++)noise(.04,.3,5000-i*500,t+.1+i*.05);},
  // heavy armour breaking apart
  p_break({tone,noise,now}){const t=now();noise(.8,.7,350,t);noise(.4,.5,1400,t+.1);tone(70,t,.8,'square',.1,.5);},
  // crow
  p_crow({tone,now}){const t=now();[0,.22].forEach(d=>tone(820,t+d,.16,'sawtooth',.06,.7));},
  // curtain swish
  p_curtain({noise,now}){const t=now();noise(1.6,.18,700,t);noise(1.2,.1,1500,t+.3);},
  // the lift (stage trap) going up
  p_lift({tone,noise,now}){const t=now();tone(90,t,1.4,'square',.05,1.6);noise(1.4,.12,400,t);},
  // TV static tick for the crash typing
  p_type({tone,now}){tone(1900,now(),.02,'square',.025);},
  // rewind whirr
  p_rewind({tone,now}){const t=now();for(let i=0;i<10;i++)tone(300+i*120,t+i*.18,.2,'sawtooth',.025,1.6);},
});

/* ------------------------------------------------------------------ tween helper (driven by the cine widget) */
const tweens=[];
function tween(obj,key,to,sec){
  return new Promise(res=>{
    for(let i=tweens.length-1;i>=0;i--)if(tweens[i].obj===obj&&tweens[i].key===key){tweens[i].res();tweens.splice(i,1);}
    if(!sec){obj[key]=to;res();return;}
    tweens.push({obj,key,from:obj[key]??0,to,t:0,d:sec,res});ensureCine();
  });
}
function tickTweens(dt){for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.d);w.obj[w.key]=w.from+(w.to-w.from)*ease(k);if(k>=1){tweens.splice(i,1);w.res();}}}

/* ------------------------------------------------------------------ cinematic overlay (layer 'under': above the map, below fades and windows) */
const CINE={zoom:1,zx:W/2,zy:H/2,eyelid:0,close:null,closeA:0,closeY:0,crack:0,curtain:0,spot:0,spots:[],slash:-1,glow:0,glowX:0,glowY:0,letter:0,red:0};
C0.cine=CINE;
let zbuf=null;
const cineW={modal:false,layer:'under',
  update(dt){tickTweens(dt);},
  draw(ctx){
    const c=CINE;
    if(c.zoom!==1){if(!zbuf)zbuf=U.mk(W,H);const zg=zbuf.getContext('2d');zg.clearRect(0,0,W,H);zg.drawImage(ctx.canvas,0,0);
      const z=c.zoom,sw=W/z,sh=H/z;const sx=U.clamp(c.zx-sw/2,0,W-sw),sy=U.clamp(c.zy-sh/2,0,H-sh);ctx.imageSmoothingEnabled=false;ctx.drawImage(zbuf,sx,sy,sw,sh,0,0,W,H);}
    if(c.red>0){ctx.fillStyle=`rgba(255,0,40,${c.red})`;ctx.fillRect(0,0,W,H);}
    if(c.spot>0)drawSpot(ctx,c);
    if(c.glow>0){const r=30+c.glow*60;const g=ctx.createRadialGradient(c.glowX,c.glowY,2,c.glowX,c.glowY,r);g.addColorStop(0,`rgba(255,255,255,${c.glow})`);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(c.glowX-r,c.glowY-r,r*2,r*2);}
    if(c.close&&c.closeA>0)drawCloseUp(ctx,c);
    if(c.slash>=0)drawSlash(ctx,c.slash);
    if(c.crack>0)drawCrack(ctx,c.crack);
    if(c.curtain>0)drawCurtain(ctx,c.curtain);
    if(c.letter>0){const h=Math.round(c.letter*48);ctx.fillStyle='#000';ctx.fillRect(0,0,W,h);ctx.fillRect(0,H-h,W,h);}
    if(c.eyelid>0)drawEyelids(ctx,c.eyelid);
  }};
function ensureCine(){if(!G.ui.stack.includes(cineW))G.ui.push(cineW);}
C0.ensureCine=ensureCine;
C0.resetCine=()=>{tweens.splice(0).forEach(t=>t.res());Object.assign(CINE,{zoom:1,zx:W/2,zy:H/2,eyelid:0,close:null,closeA:0,closeY:0,crack:0,curtain:0,spot:0,spots:[],slash:-1,glow:0,letter:0,red:0});};
C0.tween=(key,to,sec)=>{ensureCine();return tween(CINE,key,to,sec);};
function drawSpot(ctx,c){
  const b=U.mk(W,H,g=>{g.fillStyle=`rgba(0,0,8,${.82*c.spot})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
    for(const s of c.spots){const x=typeof s.x==='function'?s.x():s.x,y=typeof s.y==='function'?s.y():s.y;const gr=g.createRadialGradient(x,y,s.r*.45,x,y,s.r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,s.r,s.r*.8,0,0,7);g.fill();}});
  ctx.drawImage(b,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const s of c.spots){const x=typeof s.x==='function'?s.x():s.x,y=typeof s.y==='function'?s.y():s.y;const gr=ctx.createLinearGradient(x,0,x,y);gr.addColorStop(0,`rgba(255,240,200,${.0})`);gr.addColorStop(1,`rgba(255,240,200,${.10*c.spot})`);ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x-18,0);ctx.lineTo(x+18,0);ctx.lineTo(x+s.r*.9,y);ctx.lineTo(x-s.r*.9,y);ctx.fill();}
  ctx.restore();
}
function drawCloseUp(ctx,c){
  const img=G.ui.faceImg(c.close);if(!img)return;
  const s=5,w=img.width*s,h=img.height*s;ctx.save();ctx.globalAlpha=c.closeA;ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,Math.round(W/2-w/2),Math.round(H/2-h/2-40+c.closeY),w,h);ctx.restore();
}
function drawEyelids(ctx,e){
  const h=Math.round(e*(H/2+30));
  ctx.fillStyle='#000';
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,h-40);ctx.quadraticCurveTo(W/2,h+40,0,h-40);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(W,H);ctx.lineTo(W,H-h+40);ctx.quadraticCurveTo(W/2,H-h-40,0,H-h+40);ctx.closePath();ctx.fill();
  if(e<1){ctx.fillStyle=`rgba(0,0,0,${Math.min(.85,e*1.2)})`;ctx.fillRect(0,0,W,H);}
}
/* crack overlay (M05): jagged rays from the impact point, computed once */
let CR=null;
function buildCrack(){
  const rnd=(()=>{let s=77;return()=>((s=s*16807%2147483647)-1)/2147483646;})();
  const ox=W*.54,oy=H*.40;const rays=[];
  for(let i=0;i<13;i++){
    const a=i/13*Math.PI*2+rnd()*.35;let x=ox,y=oy;const pts=[[x,y]];let len=0;const max=180+rnd()*300;
    while(len<max&&x>-20&&x<W+20&&y>-20&&y<H+20){const st=10+rnd()*18;const aa=a+(rnd()-.5)*.9;x+=Math.cos(aa)*st;y+=Math.sin(aa)*st;len+=st;pts.push([x,y]);
      if(rnd()<.18){const b=[[x,y]];let bx=x,by=y;const ba=aa+(rnd()<.5?-1:1)*(.5+rnd()*.6);for(let k=0;k<3+rnd()*4;k++){bx+=Math.cos(ba+(rnd()-.5)*.6)*12;by+=Math.sin(ba+(rnd()-.5)*.6)*12;b.push([bx,by]);}rays.push({pts:b,w:1});}}
    rays.push({pts,w:2});
  }
  const rings=[];for(let r of [26,58,96]){const ring=[];for(let k=0;k<=16;k++){const a=k/16*Math.PI*2;const rr=r*(0.8+rnd()*.4);ring.push([ox+Math.cos(a)*rr,oy+Math.sin(a)*rr*.9]);}rings.push(ring);}
  CR={rays,rings,ox,oy};
}
function drawCrack(ctx,a){
  if(!CR)buildCrack();
  ctx.save();ctx.globalAlpha=Math.min(1,a);
  const line=(pts,w,col,dx,dy)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x+dx,y+dy):ctx.moveTo(x+dx,y+dy));ctx.stroke();};
  // faint shards
  ctx.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<CR.rays.length-1;i+=3){const p=CR.rays[i].pts,q=CR.rays[i+1].pts;if(p.length>2&&q.length>2){ctx.beginPath();ctx.moveTo(CR.ox,CR.oy);ctx.lineTo(...p[Math.min(p.length-1,4)]);ctx.lineTo(...q[Math.min(q.length-1,3)]);ctx.fill();}}
  for(const r of CR.rays){line(r.pts,r.w+2,'rgba(0,0,0,.75)',1,1);line(r.pts,r.w,'#f4f8ff',0,0);}
  for(const r of CR.rings){line(r,3,'rgba(0,0,0,.6)',1,1);line(r,1,'#e8f0ff',0,0);}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(CR.ox,CR.oy,5,0,7);ctx.fill();
  ctx.restore();
}
function drawSlash(ctx,p){
  // p 0..1 : a white diagonal cut sweeping from upper right to lower left, then fading
  const k=Math.min(1,p*2),fade=p<.5?1:1-(p-.5)*2;
  const x0=W*.85,y0=H*.05,x1=W*.2,y1=H*.8;const x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
  ctx.save();ctx.globalAlpha=fade;ctx.lineCap='round';
  ctx.strokeStyle='rgba(180,220,255,.6)';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke();
  ctx.restore();
}
function drawCurtain(ctx,c){
  // c = 1 fully down, 0 fully raised
  const off=Math.round(-H*(1-c));
  const b=pix('curtain',W,H,g=>{
    for(let x=0;x<W;x+=2){const ph=(x%48)/48;const sh=Math.cos(ph*Math.PI*2);const r=110+sh*50,gg=8+sh*8,bb=24+sh*12;g.fillStyle=`rgb(${r|0},${gg|0},${bb|0})`;g.fillRect(x,0,2,H);}
    for(let x=0;x<W;x+=48){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+22,0,4,H);g.fillStyle='rgba(255,180,190,.18)';g.fillRect(x+8,0,4,H);}
    g.fillStyle='#c8a040';g.fillRect(0,H-26,W,10);g.fillStyle='#f0d070';g.fillRect(0,H-24,W,3);
    for(let x=0;x<W;x+=8){g.fillStyle=x%16?'#b08830':'#e0c060';g.fillRect(x+2,H-16,4,14);}
    g.fillStyle='#3a0610';g.fillRect(0,0,W,6);
  });
  ctx.drawImage(b,0,off);
}

/* ------------------------------------------------------------------ narration window ({narr}) — gold frame, centred */
function narrWin(g,x,y,w,h,red){
  g.fillStyle='#000';g.fillRect(x-2,y-2,w+4,h+4);
  g.fillStyle=red?'#e05050':'#e8c060';g.fillRect(x,y,w,h);
  g.fillStyle=red?'#601010':'#6a4a14';g.fillRect(x+3,y+3,w-6,h-6);
  g.fillStyle=red?'#f09090':'#f8e090';g.fillRect(x+5,y+5,w-10,h-10);
  const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,red?'#3a0610':'#1a1430');gr.addColorStop(1,red?'#1a0206':'#0a0818');g.fillStyle=gr;g.fillRect(x+7,y+7,w-14,h-14);
  g.fillStyle=red?'#f09090':'#f8e090';for(const[cx,cy]of[[x+7,y+7],[x+w-11,y+7],[x+7,y+h-11],[x+w-11,y+h-11]])g.fillRect(cx,cy,4,4);
}
C0.narr=function(text,o={}){
  const pages=[];const raw=Array.isArray(text)?text:[text];
  for(const p of raw){const s=G.sys.interp(String(p));for(const pg of s.split('\f'))pages.push(pg.split('\n'));}
  const sp=()=>{const s=(G.state&&G.state.config.textSpeed)||3;return[14,22,34,60,999][U.clamp(s,1,5)-1];};
  const w={i:0,shown:0,t:0,update(dt){this.t+=dt;const len=pages[this.i].join('').length;
      if(this.shown<len){this.shown+=dt*sp();if(G.P('ok')||G.P('cancel'))this.shown=len;return;}
      if(o.auto){if(this.t>o.auto+len/sp()){this.t=0;if(this.i>=pages.length-1)G.ui.close(this);else{this.i++;this.shown=0;}}return;}
      if(G.P('ok')||G.P('cancel')){G.sfx('cur');if(this.i>=pages.length-1)G.ui.close(this);else{this.i++;this.shown=0;this.t=0;}}},
    draw(g){const pg=pages[this.i];const lw=Math.max(...pg.map(l=>T().measure(l,font(18))));const ww=Math.min(W-24,Math.max(300,lw+80)),hh=pg.length*30+44;
      const x=Math.round(W/2-ww/2),y=Math.round((o.y??(H/2-hh/2)));narrWin(g,x,y,ww,hh,o.red);
      let n=Math.floor(this.shown);pg.forEach((l,k)=>{const s=l.slice(0,Math.max(0,n));n-=l.length;T().txt(s,W/2,y+22+k*30,o.red?'#ffd0d0':'#fff4d0',font(18),'center');});
      if(this.shown>=pg.join('').length&&!o.auto&&Math.floor(G.time*3)%2)T().arrow(W/2,y+hh-16,true);}};
  return G.ui.push(w);
};
G.ev.register('narr',async(c)=>{await C0.narr(c.narr,c);});
/* {cine:{zoom:1.5, eyelid:0, ...}, time:1, wait:true} — tween cinematic overlay properties */
G.ev.register('cine',async(c)=>{ensureCine();const ps=[];for(const k in c.cine)ps.push(tween(CINE,k,c.cine[k],c.time||0));if(c.wait!==false)await Promise.all(ps);});

/* ------------------------------------------------------------------ full-screen colour cover (layer 'over': hides scene changes) */
let coverW=null;
C0.cover=(col='#000',a=1)=>{if(!coverW){coverW={modal:false,layer:'over',col,a,update(){},draw(g){if(this.a<=0)return;g.globalAlpha=this.a;g.fillStyle=this.col;g.fillRect(0,0,W,H);g.globalAlpha=1;}};}
  coverW.col=col;coverW.a=a;if(!G.ui.stack.includes(coverW))G.ui.push(coverW);};
C0.coverFade=async(col,sec)=>{C0.cover(col,0);await tween(coverW,'a',1,sec);};
C0.uncover=async(sec=0)=>{if(!coverW)return;if(sec){await tween(coverW,'a',0,sec);}G.ui.close(coverW);};

/* ------------------------------------------------------------------ battle: boss gauge for the scripted finale */
C0.bossGauge=function(o){
  const w={modal:false,layer:'under',shown:o.max,t:0,update(dt){this.t+=dt;const B=G.battle.B;if(!B){G.ui.close(this);return;}
      const target=o.value();this.shown+=(target-this.shown)*Math.min(1,dt*2.2);if(Math.abs(target-this.shown)<1)this.shown=target;},
    draw(g){const B=G.battle.B;if(!B||B.phase==='trans')return;const x=14,y=266,w=300;
      g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-4,y-20,w+8,40);
      T().txt(o.name,x,y-18,'#ffd0d0',font(13));T().txt(String(Math.max(0,Math.round(this.shown))).padStart(5,' ')+' / '+o.max,x+w,y-18,'#fff',font(13),'right');
      const v=this.shown/o.max,tv=o.value()/o.max;
      g.fillStyle='#000';g.fillRect(x-1,y-1,w+2,12);g.fillStyle='#401018';g.fillRect(x,y,w,10);
      g.fillStyle='#f0e060';g.fillRect(x,y,Math.round(w*U.clamp(v,0,1)),10);
      g.fillStyle=v>.5?'#e03040':'#ff6020';g.fillRect(x,y,Math.round(w*U.clamp(tv,0,1)),10);
      g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,Math.round(w*U.clamp(tv,0,1)),3);}};
  G.ui.push(w);return w;
};
/* rewrite a battle line: show text A for a blink, then replace it with text B (P-05 cut by the narrator) */
C0.cutLine=async function(who,a,b){
  const p=G.ui.say({text:a,who,pos:'top'});const w=G.ui.stack[G.ui.stack.length-1];w.shown=999;
  await U.waitSec(.45);G.sfx('glitch');G.fx.glitch(.25,.8);G.ui.close(w);await p;
  await G.ui.say({text:b,who,pos:'top'});
};

/* ------------------------------------------------------------------ name entry note (M06) */
C0.nameNote=function(text){const w={modal:false,layer:'over',update(){},draw(){T().txt(text,W/2,404,'#a8a8c0',font(13),'center');}};G.ui.push(w);return()=>G.ui.close(w);};

/* ------------------------------------------------------------------ tutorial tip box */
C0.tip=(text)=>G.ui.say({text,who:'チュートリアル',pos:'middle'});

/* ------------------------------------------------------------------ opening crawl (P-03) */
const STARS=Array.from({length:120},(_, i)=>({x:(i*97)%W,y:(i*53+i*i*7)%H,s:i%9===0?2:1,p:i*.7}));
function starfield(g,t){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#02020c');gr.addColorStop(1,'#0c0a28');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(const s of STARS){g.globalAlpha=.35+.65*Math.abs(Math.sin(t*.8+s.p));g.fillStyle=s.s>1?'#fff8d0':'#c8d0ff';g.fillRect(s.x&~1,s.y&~1,s.s*2,s.s*2);}g.globalAlpha=1;}
C0.crawl=function(lines,stopAt){
  // returns a promise resolved when the scroll has stopped at `stopAt` (index of the last line to show at screen middle)
  const LH=30;let y0=H+10;
  const w={t:0,off:0,stopped:false,layer:'under',update(dt){this.t+=dt;if(this.stopped)return;const sp=G.input.H('ok')?70:24;this.off+=dt*sp;
      const yStop=y0+stopAt*LH-this.off;if(yStop<=H*.56){this.stopped=true;G.ui.close(this,true);}},
    draw(g){starfield(g,G.time);lines.forEach((l,i)=>{const y=y0+i*LH-this.off;if(y<-30||y>H+30)return;let a=1;if(y<110)a=Math.max(0,(y-30)/80);
        g.globalAlpha=a;T().txt(G.sys.interp(l),W/2,y,'#f4e4b0',font(18),'center');g.globalAlpha=1;});}};
  C0.crawlW=w;const p=G.ui.push(w);
  // a frozen copy keeps drawing after the scroll stops
  return p.then(()=>{const fz={modal:false,layer:'under',update(){},draw:g=>w.draw(g)};C0.crawlFreeze=fz;G.ui.push(fz);});
};
C0.crawlEnd=()=>{if(C0.crawlFreeze)G.ui.close(C0.crawlFreeze);C0.crawlFreeze=null;};

/* ------------------------------------------------------------------ edict scroll (P-15) */
C0.scroll=function(lines){
  const w={t:0,update(dt){this.t+=dt;if(this.t>1.2&&(G.P('ok')||G.P('cancel'))){G.sfx('cur');G.ui.close(this);}},
    draw(g){const k=ease(Math.min(1,this.t/.6));const ww=380,hh=Math.round(300*k)+20,x=W/2-ww/2,y=H/2-170;
      g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,W,H);
      // parchment
      g.fillStyle='#5a3a1a';g.fillRect(x-4,y+6,ww+8,hh-12);
      g.fillStyle='#e8d8a8';g.fillRect(x,y+8,ww,hh-16);
      g.fillStyle='#d8c490';for(let i=0;i<hh-16;i+=6){const xx=(i*37)%ww;g.fillRect(x+xx,y+8+i,Math.min(40,ww-xx),2);}
      g.fillStyle='#c0a870';g.fillRect(x,y+8,ww,4);g.fillRect(x,y+hh-12,ww,4);
      // rollers
      for(const yy of [y,y+hh-14]){g.fillStyle='#4a2a10';g.fillRect(x-14,yy,ww+28,14);g.fillStyle='#8a5a28';g.fillRect(x-14,yy+2,ww+28,4);g.fillStyle='#c8a040';g.fillRect(x-20,yy+2,8,10);g.fillRect(x+ww+12,yy+2,8,10);}
      if(k<1)return;
      g.save();g.beginPath();g.rect(x,y+14,ww,hh-28);g.clip();
      lines.forEach((l,i)=>{const s=G.sys.interp(l.t||l);g.font=font(l.size||16);g.textBaseline='top';g.textAlign='left';g.fillStyle=l.c||'#2a1a10';g.fillText(s,x+24+(l.x||0),y+30+i*26,ww-40);});
      // red seal
      const sx=x+ww-56,sy=y+hh-46;g.fillStyle='#b01818';g.beginPath();g.arc(sx,sy,22,0,7);g.fill();g.fillStyle='#e04040';g.beginPath();g.arc(sx-3,sy-3,17,0,7);g.fill();
      g.fillStyle='#fff0f0';g.font=font(16,true);g.textAlign='center';g.textBaseline='middle';g.fillText('王',sx-2,sy-1);g.textAlign='left';
      g.restore();
      if(this.t>1.2&&Math.floor(G.time*3)%2)T().arrow(x+ww-20,y+hh-32,true);}};
  return G.ui.push(w);
};

/* ------------------------------------------------------------------ fake crash (P-09 / M05) */
C0.crash=function(){
  const lines=['FATAL ERROR 0x00000000','SAVE_POINT_00 (原栞) が破損しました。','セーブデータを読み込めません。','','> '];
  G.store.set(STORE_RELOAD(),'1');
  const w={t:0,n:0,update(dt){this.t+=dt;const n=Math.min(lines.length,Math.floor(this.t/.3)+1);if(n>this.n&&lines[n-1]){G.sfx('p_type');}this.n=n;
      if(this.t>=10){G.store.del(STORE_RELOAD());G.ui.close(this);} /* all input ignored for 10 s */},
    draw(g){g.fillStyle='#000';g.fillRect(0,0,W,H);
      for(let i=0;i<this.n;i++){let s=lines[i];if(i===lines.length-1&&Math.floor(G.time*2.5)%2===0)s+='_';T().txt(s,18,18+i*22,'#e8e8e8','15px "Courier New",monospace');}
      if(this.t>6){g.globalAlpha=Math.min(1,(this.t-6)/.6);T().txt('……いてて。',W/2,H-64,'#8a8a96',font(14),'center');g.globalAlpha=1;}}};
  return G.ui.push(w);
};
C0.reloadedDuringCrash=()=>G.store.get(STORE_RELOAD())==='1';

/* ------------------------------------------------------------------ fake staff roll (P-07 / M04) */
function stillTown(g,w,h){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f0a860');gr.addColorStop(1,'#f8d8a0');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){const x=i*22-6,hh=30+((i*13)%22),y=h-hh-18;g.fillStyle=['#8a4a3a','#6a3a3a','#9a5a3a'][i%3];g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y-14);g.lineTo(x+24,y);g.fill();g.fillStyle=['#e8d8b8','#d8c8a8'][i%2];g.fillRect(x+2,y,20,hh);g.fillStyle='#5a3a2a';g.fillRect(x+9,y+hh-10,6,10);g.fillStyle='#ffe890';g.fillRect(x+5,y+6,4,4);g.fillRect(x+15,y+6,4,4);}
  g.fillStyle='#8a7a6a';g.fillRect(0,h-18,w,18);g.fillStyle='#a89888';for(let x=0;x<w;x+=10)g.fillRect(x,h-14+(x%20?0:4),8,2);
  g.fillStyle='#4a3a5a';g.fillRect(w-40,10,6,h-28);g.beginPath();g.moveTo(w-46,14);g.lineTo(w-37,0);g.lineTo(w-28,14);g.fill();}
const STILLS=[['forest','森'],['sea','海'],['snow','雪山'],[null,'城下町']];
function stillImg(i){return pix('still'+i,176,104,g=>{const[id]=STILLS[i];if(id)g.drawImage(G.battle.makeBG(id),0,0,512,304,0,0,176,104);else stillTown(g,176,104);
  g.globalCompositeOperation='multiply';g.fillStyle='#f0d8b0';g.fillRect(0,0,176,104);g.globalCompositeOperation='source-over';
  const vg=g.createRadialGradient(88,52,30,88,52,110);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(20,10,0,.55)');g.fillStyle=vg;g.fillRect(0,0,176,104);});}
const GLY='◆■▲●★※＃＄％＆？！ΩΨЖ';
C0.staffroll=function(){
  const hero=()=>G.sys.interp('{name:leon}');
  const L=[{t:'ブレイヴ・クラウン',s:22,c:'#f8e8a8'},{t:'～聖王と七つの光～',s:14,c:'#c8c0a0'},{gap:40},{t:'STAFF',s:20,c:'#f8e8a8'},{gap:24},
    {t:'企画・監督',c:'#a8b0d0',s:13},{t:'語部 完'},{gap:20},{t:'シナリオ',c:'#a8b0d0',s:13},{t:'語部 完'},{gap:20},
    {t:'キャラクターデザイン',c:'#a8b0d0',s:13},{t:'栞田 ひらく'},{gap:20},{t:'音楽',c:'#a8b0d0',s:13},{t:'大団円 響'},{gap:20},
    {t:'プログラム',c:'#a8b0d0',s:13},{t:'鳥 居時'},{gap:20},{t:'デバッグ',c:'#a8b0d0',s:13},{t:'',debug:true},{gap:44},
    {t:'CAST',s:20,c:'#f8e8a8'},{gap:20},{t:'勇者　　　　',k:'hero'},{t:'王女　　　　リゼット',k:'lisette'},{t:'騎士　　　　ガロン',k:'garon'},{t:'魔王　　　　ヴァルゴルド',k:'maou'},{gap:30}];
  let y=0;for(const l of L){l.y=y;y+=l.gap||((l.s||16)+16);}
  const castEnd=y;const RX=352; // text column centre
  const w={t:0,off:0,mode:'roll',corrupt:0,mt:0,letters:0,ribbon:-1,rew:0,rate:1,debugFlash:0,maouFlip:0,
    update(dt){this.t+=dt;
      if(this.mode==='roll'){const sp=G.input.H('ok')?60:30;this.off+=dt*sp;
        const dbg=L.find(l=>l.debug);const dy=H+dbg.y-this.off;if(dy<H*.5&&dy>H*.5-12&&!this.dbgDone){this.dbgDone=true;this.debugFlash=.35;}
        if(this.debugFlash>0)this.debugFlash-=dt;
        if(H+castEnd-this.off<H*.62){this.mode='glitch';this.mt=0;}}
      else if(this.mode==='glitch'){this.mt+=dt;this.off+=dt*6;
        if(this.mt>.6&&this.mt<1.0)this.maouFlip=1;else this.maouFlip=0;
        this.corrupt=U.clamp((this.mt-1.4)/5,0,1);
        this.rate=1-.5*U.clamp(this.mt/8,0,1);G.audio.setRate(this.rate);
        if(this.mt>2)this.letters=U.clamp((this.mt-2)/6*3,0,3);
        if(this.mt>=8.2){this.mode='stop';this.mt=0;G.audio.stop();G.audio.setRate(1);}}
      else if(this.mode==='stop'){this.mt+=dt;if(this.mt>=.5&&this.ribbon<0){this.ribbon=0;G.sfx('p_flip');}
        if(this.ribbon>=0){this.ribbon+=dt/.55;if(this.ribbon>=1.6){this.mode='msg';this.mt=0;}}}
      else if(this.mode==='msg'){this.mt+=dt;if(this.mt>2.2){this.mode='rewind';this.mt=0;G.sfx('p_rewind');}}
      else if(this.mode==='rewind'){this.mt+=dt;this.rew=this.mt/2;this.off=Math.max(-H,this.off-dt*(this.off+H)*2.2-dt*300);
        if(this.mt>=2){G.ui.close(this);}}
    },
    textOf(l){
      let s=l.t;
      if(l.k==='hero')s+=hero();
      if(l.k==='maou'&&this.maouFlip)s='魔王　　　　ミルカ';
      if(this.corrupt>0&&s){const arr=[...s];const seed=Math.floor(G.time*8);for(let i=0;i<arr.length;i++){if(arr[i]==='　'||arr[i]===' ')continue;const h=((i*131+(l.y|0)*7+seed*17)%100)/100;if(h<this.corrupt*(l.k==='hero'?1.6:1))arr[i]=GLY[(i+seed)%GLY.length];}s=arr.join('');}
      return s;},
    draw(g){
      g.fillStyle='#000';g.fillRect(0,0,W,H);
      if(this.mode==='msg'||(this.mode==='stop'&&this.ribbon>=1)){}
      // stills (left)
      const sp=this.mode==='rewind'?-1:1;const idx=Math.floor((this.t*(this.mode==='rewind'?3:1))/5)%STILLS.length;const fadeT=(this.t%5)/5;
      if(this.mode!=='msg'&&!(this.mode==='stop'&&this.ribbon>=1)){
        const i=this.mode==='rewind'?(STILLS.length-1-Math.floor(this.mt*3)%STILLS.length):idx;
        const a=this.mode==='roll'?Math.min(1,Math.min(fadeT,1-fadeT)*6):this.mode==='glitch'?1-this.corrupt*.5:.8;
        g.globalAlpha=a;g.fillStyle='#3a2a18';g.fillRect(22,150,184,112);g.drawImage(stillImg(i),26,154);g.globalAlpha=1;
        if(this.corrupt>0){for(let k=0;k<this.corrupt*8;k++){const yy=154+((k*29+Math.floor(G.time*20)*13)%100);g.drawImage(stillImg(i),0,yy-154,176,4,26+((k%3)-1)*8*this.corrupt,yy,176,4);}}
      }
      // credits text (right)
      if(this.mode!=='msg'){
        for(const l of L){if(l.gap)continue;const yy=H+l.y-this.off;if(yy<-30||yy>H+30)continue;
          if(l.debug){if(this.debugFlash>0){g.fillStyle='#d02030';g.fillRect(RX-3,yy-4,6,26);g.fillRect(RX-8,yy+20,16,4);}continue;}
          T().fit(this.textOf(l),RX,yy,300,l.c||'#f0ecff',l.s||16,'center');}
        // THE END assembling
        if(this.letters>0){const parts=['THE','E','N'];const xs=[W/2-118,W/2-14,W/2+40];
          for(let i=0;i<3;i++){const k=U.clamp(this.letters-i,0,1);if(k<=0)continue;const fx=i%2?W+40:-90;const x=fx+(xs[i]-fx)*ease(k);
            g.globalAlpha=Math.min(1,k*1.5);T().txt(parts[i],x,H-120,'#ffffff',font(34,true),'left');g.globalAlpha=1;}}
      }
      // red ribbon sweeping right -> left
      if(this.ribbon>=0&&this.ribbon<1.6){const x=W+60-(W+500)*Math.min(1,this.ribbon);
        g.save();for(let i=0;i<W+500;i+=4){const yy=H/2+Math.sin((i+this.ribbon*300)*.02)*18;const xx=x+i;if(xx>W+20)break;const sh=Math.sin(i*.05)*.5+.5;g.fillStyle=`rgb(${160+sh*80|0},${10+sh*20|0},${30+sh*20|0})`;g.fillRect(xx,yy-14,4,28);}
        g.fillStyle='#ffd040';g.fillRect(x-6,H/2-18,8,36);g.restore();}
      if(this.mode==='msg'||(this.mode==='stop'&&this.ribbon>=1)){if(this.mode==='msg'){g.globalAlpha=Math.min(1,this.mt*2);T().txt('――栞から再開します',W/2,H/2-8,'#e8e0ff',font(14),'center');g.globalAlpha=1;}}
      // rewind: scanlines, white flash played backwards, ◀◀
      if(this.mode==='rewind'){g.fillStyle='rgba(255,255,255,.08)';for(let yy=(G.frameCount*7)%8;yy<H;yy+=8)g.fillRect(0,yy,W,2);
        const off=Math.sin(G.time*40)*6;g.drawImage(g.canvas,0,0,W,H,off,0,W,H);
        T().txt('◀◀',W-60,20,'#ffffff',font(22,true));
        const wf=U.clamp((this.mt-1.4)/.6,0,1);if(wf>0){g.fillStyle=`rgba(255,255,255,${wf})`;g.fillRect(0,0,W,H);}}
      if(this.t<1){g.fillStyle=`rgba(255,255,255,${1-this.t})`;g.fillRect(0,0,W,H);}
    }};
  return G.ui.push(w);
};

/* ------------------------------------------------------------------ mid-title art (M07) shared by the slam and the title screen */
function speedLines(g,cx,cy,t,col){g.save();g.fillStyle=col;for(let i=0;i<64;i++){const a=i/64*Math.PI*2+((i*7)%5)*.01;const r0=120+((i*37+Math.floor(t*12)*11)%70);const da=.012+(i%3)*.006;
  g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a-da)*700,cy+Math.sin(a-da)*700);g.lineTo(cx+Math.cos(a+da)*700,cy+Math.sin(a+da)*700);g.fill();}g.restore();}
function logoImg(){return pix('sebuten_logo',W,200,g=>{
  g.save();g.translate(W/2,92);g.rotate(-.10);
  outlined(g,'セーブポイントに転生したら',0,-34,font(30,true),'#fff6c8','#1a1030',9);
  const gr=g.createLinearGradient(0,-10,0,40);gr.addColorStop(0,'#ffe060');gr.addColorStop(.5,'#ff9020');gr.addColorStop(1,'#e04020');
  g.font=font(44,true);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#1a1030';g.lineWidth=12;g.strokeText('魔王の相棒にされました',0,22);g.fillStyle=gr;g.fillText('魔王の相棒にされました',0,22);
  // red bookmark ribbon under the logo
  g.fillStyle='#c81830';g.fillRect(-200,56,400,10);g.fillStyle='#ff5060';g.fillRect(-200,56,400,3);g.beginPath();g.moveTo(200,56);g.lineTo(226,61);g.lineTo(200,66);g.fill();
  g.restore();});}
function drawTrio(g,t,y,sil){
  // Milka mid laugh (into it), the protagonist standing stiff, Honest pouring tea
  const s=3;
  const imgs=[['honest_tea','down',0,-130],['shiori','down',0,0],['mirka_laugh','down',Math.floor(t*4)%2,130]];
  for(const[id,dir,fr,dx]of imgs){const img=sil?silhouette(id,dir,fr,'#1a1030',s):charImg(id,dir,fr,s);const bob=id==='mirka_laugh'?Math.abs(Math.sin(t*6))*-8:0;g.drawImage(img,W/2+dx-img.width/2,y-img.height+bob);}
}
C0.drawMidTitle=function(g,t,o={}){
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3a78d0');gr.addColorStop(.6,'#a8d8f8');gr.addColorStop(1,'#f4f8ff');g.fillStyle=gr;g.fillRect(0,0,W,H);
  speedLines(g,W/2,170,t,'rgba(255,255,255,.55)');
  // snowfield
  g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(0,330);for(let x=0;x<=W;x+=16)g.lineTo(x,322+Math.sin(x*.02)*8);g.lineTo(W,H);g.lineTo(0,H);g.fill();
  g.fillStyle='#c8d8f0';for(let x=0;x<W;x+=24)g.fillRect(x+((x*7)%13),350+((x*3)%40),10,2);
  drawTrio(g,t,o.trioY||384,!!o.sil);
  const L=logoImg();const sc=o.logoScale||1;g.save();g.translate(W/2,(o.logoY||110));g.rotate(o.logoRot||0);g.scale(sc,sc);g.drawImage(L,-W/2,-92);g.restore();
};

/* ------------------------------------------------------------------ title scene (P-01 / P-02 / mid title) */
function hasMainSave(){for(let i=1;i<=3;i++){const d=G.sys.slotData(i);if(d&&d.state&&d.state.flags&&d.state.flags.f_p_player_named)return true;}return false;}
C0.titleMode=()=>{const m=G.sys.readMeta();if(m.trueTitle&&D.config.trueTitleScene)return'true';return hasMainSave()?'mid':'fake';};
function drawGlobe(g,cx,cy,r,rot){
  for(let y=-r;y<r;y+=4)for(let x=-r;x<r;x+=4){const d=x*x+y*y;if(d>r*r)continue;const z=Math.sqrt(r*r-d);const lon=Math.atan2(x,z)+rot,lat=Math.asin(y/r);
    const land=Math.sin(lon*2.0)+Math.sin(lon*3.3+lat*2.2)*.8+Math.cos(lat*3.1+lon)*.7>.9;const sh=.55+.45*(z/r);
    g.fillStyle=land?`rgb(${60*sh|0},${200*sh|0},${80*sh|0})`:`rgb(${30*sh|0},${80*sh|0},${220*sh|0})`;g.fillRect(cx+x,cy+y,4,4);}
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,r+6,10,-.3,0,7);g.stroke();
}
const KNIGHT=["...........w..","...........w..","..........www.","...........w..","....kk.....w..","...kkkk...kw..","...kkkk..kk...","....kk..kk....","...kkkkkkk....","..kkkkkkk.....",".kkkkkkkk.....","kkkkkkkkk.....","kkkkkkkkk.....","kkk.kkkkk.....","kk..kkkkk.....","kk..kk.kk.....","k...kk.kk.....","....kk.kk.....","...kkk.kkk...."];
function drawFakeTitle(g,t,o){
  // sunset sky
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a0a3a');gr.addColorStop(.35,'#7a2a6a');gr.addColorStop(.6,'#e8603a');gr.addColorStop(.78,'#ffc060');gr.addColorStop(1,'#ffe8a0');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,240,200,.8)';for(let i=0;i<30;i++){const x=(i*71)%W,y=(i*37)%120;g.globalAlpha=.3+.4*Math.abs(Math.sin(t+i));g.fillRect(x&~1,y&~1,2,2);}g.globalAlpha=1;
  G.gfx.disc(g,170,330,46,'#fff0b0');G.gfx.disc(g,170,330,40,'#ffd870');
  g.fillStyle='rgba(255,200,120,.5)';for(let i=0;i<5;i++)g.fillRect(40+i*90,250+i*9,120,4);
  g.fillStyle='#4a2050';for(let x=0;x<W;x+=2){const h=60+Math.sin(x*.012)*26+Math.sin(x*.05)*8;g.fillRect(x,H-h-40,2,h+40);}
  g.fillStyle='#2a1030';for(let x=0;x<W;x+=2){const h=26+Math.sin(x*.03+1)*10;g.fillRect(x,H-h,2,h);}
  // cliff + knight
  g.fillStyle='#1a0820';g.beginPath();g.moveTo(330,H);g.lineTo(350,300);g.lineTo(372,282);g.lineTo(470,276);g.lineTo(500,300);g.lineTo(W,310);g.lineTo(W,H);g.fill();
  const turn=o.turnT>0;
  rows(g,KNIGHT,{k:'#140612',w:'#fff0c0'},408,200,4);
  if(turn){g.fillStyle='#ff4040';g.fillRect(420,220,4,4);g.fillRect(428,220,4,4);}
  // sword glint
  if(Math.floor(t*2)%4===0){g.fillStyle='#fff';g.fillRect(450,196,4,4);g.fillRect(446,200,12,2);g.fillRect(451,192,2,12);}
  // title rising
  const k=ease(U.clamp((t-.3)/2.2,0,1));const ty=Math.round(H+40-(H+40-150)*k);
  const crown=["..y...y...y..",".yyy.yyy.yyy.","yyyyyyyyyyyyy","yrryyybyyyrry","yyyyyyyyyyyyy"];rows(g,crown,{y:'#f8d040',r:'#e03040',b:'#4080f0'},W/2-26,ty-68,4);
  const tg=g.createLinearGradient(0,ty-26,0,ty+26);tg.addColorStop(0,'#fff8d0');tg.addColorStop(.5,'#f8c840');tg.addColorStop(1,'#a86010');
  g.font=font(46,true);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#2a0a10';g.lineWidth=10;g.strokeText('ブレイヴ・クラウン',W/2,ty);g.fillStyle=tg;g.fillText('ブレイヴ・クラウン',W/2,ty);g.textAlign='left';
  if(k>=1){g.globalAlpha=U.clamp((t-2.5)/.8,0,1);outlined(g,'～聖王と七つの光～',W/2,ty+44,font(18,true),'#fff0d0','#2a0a10',6);g.globalAlpha=1;}
  T().txt('© 1994 GRANDE SOFT',W/2,H-24,'#ffe8c0',font(12),'center');
}
const TITLE0={name:'title',
  enter(){this.t=0;this.phase='init';this.sel=0;this.idle=0;this.turnT=0;this.busy=false;},
  start(){
    this.mode=C0.titleMode();
    if(this.mode==='true'){G.setScene(D.config.trueTitleScene);return;}
    if(C0.reloadedDuringCrash()){this.phase='reload';this.t=0;G.audio.stop();return;}
    this.begin();
  },
  begin(){this.t=0;if(this.mode==='fake'&&!this.skipLogo){this.phase='black';G.audio.stop();}else this.toMenu();},
  toMenu(){this.t=0;this.idle=0;this.phase=this.mode==='fake'?'push':'menu';this.sel=this.mode==='mid'&&G.sys.hasAnySave()?1:0;
    G.audio.play(this.mode==='fake'?'brave_crown':'sebuten',true);},
  opts(){if(this.mode==='fake')return[['new','NEW GAME',true],['load','CONTINUE',G.sys.hasAnySave()]];return[['new','はじめから',true],['load','つづきから',G.sys.hasAnySave()]];},
  update(dt){
    if(this.phase==='init'){this.start();return;}
    this.t+=dt;
    if(this.phase==='reload'){if(this.t>.8&&(G.P('ok')||this.t>4.5)){G.store.del(STORE_RELOAD());this.begin();}return;}
    if(this.phase==='black'){if(this.t>1){this.phase='logo';this.t=0;G.sfx('p_jingle');}return;}
    if(this.phase==='logo'){if(this.t>3.3||(this.t>.5&&G.P('ok'))){this.skipLogo=true;this.toMenu();}return;}
    if(this.busy)return;
    if(this.mode==='fake'){this.idle+=dt;if(this.idle>60&&this.turnT<=0&&!this.turned){this.turned=true;this.turnT=.35;}if(this.turnT>0)this.turnT-=dt;}
    if(this.phase==='push'){if(this.t>1&&G.P('ok')){G.sfx('ok');G.audio.init();this.phase='menu';this.idle=0;}return;}
    const o=this.opts();
    const n=T().nav(this.sel,o.length);if(n!==this.sel)this.idle=0;this.sel=n;
    if(G.P('cancel')&&this.mode==='fake'){this.phase='push';return;}
    if(G.P('ok')){const it=o[this.sel];if(!it[2]){G.sfx('no');return;}G.sfx('ok');G.audio.init();this.busy=true;
      const done=()=>{this.busy=false;};
      if(it[0]==='new')G.scenes.newGame().catch(e=>console.error(e)).finally(done);
      else G.scenes.continueGame().catch(e=>console.error(e)).finally(done);}
  },
  draw(g){
    if(this.phase==='init'||this.phase==='black'){g.fillStyle='#000';g.fillRect(0,0,W,H);return;}
    if(this.phase==='reload'){g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalAlpha=Math.min(1,this.t/.6);T().txt('……今、ブラウザ更新したろ。',W/2,H/2-24,'#c8c8d8',font(16),'center');T().txt('大丈夫、壊れてないって',W/2,H/2+6,'#c8c8d8',font(16),'center');g.globalAlpha=1;return;}
    if(this.phase==='logo'){g.fillStyle='#000';g.fillRect(0,0,W,H);const a=Math.min(1,this.t/.4,Math.max(0,(3.3-this.t)/.5));g.globalAlpha=a;
      drawGlobe(g,W/2,H/2-58,36,this.t*2.4);
      const L=pix('grande_logo',256,40,q=>{const gr=q.createLinearGradient(0,4,0,34);gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#a8d0ff');gr.addColorStop(.55,'#3a60c0');gr.addColorStop(1,'#c8e0ff');q.font='italic bold 26px Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=5;q.strokeStyle='#081040';q.strokeText('GRANDE SOFT',128,20);q.fillStyle=gr;q.fillText('GRANDE SOFT',128,20);});
      g.imageSmoothingEnabled=false;g.drawImage(L,0,0,256,40,W/2-192,H/2+4,384,60);
      T().txt('© 1994 GRANDE SOFT',W/2,H/2+84,'#8890b0',font(12),'center');g.globalAlpha=1;return;}
    if(this.mode==='fake'){drawFakeTitle(g,this.t,{turnT:this.turnT});
      if(this.phase==='push'){if(this.t>2.8&&Math.floor(G.time*2.2)%2)outlined(g,'PUSH START',W/2,330,font(20,true),'#ffffff','#2a0a10',6);}
      else{const o=this.opts();g.fillStyle='rgba(20,6,20,.55)';g.fillRect(W/2-100,300,200,74);o.forEach(([k,s,en],i)=>T().txt(s,W/2-48,312+i*28,en?'#fff':'#7a6a7a',font(18)));if(!this.busy)T().hand(W/2-82,314+this.sel*28);}
      return;}
    C0.drawMidTitle(g,this.t);
    g.fillStyle='rgba(10,16,48,.7)';g.fillRect(W/2-96,390,192,54);
    const o=this.opts();o.forEach(([k,s,en],i)=>T().txt(s,W/2-48,396+i*22,en?'#fff':'#8890b0',font(16)));
    if(!this.busy)T().hand(W/2-82,398+this.sel*22);
  }};
C0.TITLE=TITLE0;C0.drawFakeTitle=drawFakeTitle;
D.config.titleScene=TITLE0;

/* ------------------------------------------------------------------ mid-title slam (P-16 / M07) */
C0.slam=function(){
  const freeze=U.mk(W,H,g=>g.drawImage(G.cv,0,0));
  const w={t:0,update(dt){this.t+=dt;if(this.t>.05&&!this.s){this.s=1;G.sfx('p_jaan');G.fx.shake(.45,10);}
      if(this.t>1.2&&!this.m){this.m=1;G.audio.play('sebuten_jingle',true);}
      if(this.t>9.5||(this.t>3.5&&G.P('ok')))G.ui.close(this);},
    draw(g){const t=this.t;
      if(t<.12){g.drawImage(freeze,0,0);g.fillStyle=`rgba(255,255,255,${t/.12})`;g.fillRect(0,0,W,H);return;}
      C0.drawMidTitle(g,t,{sil:t<1.2,logoScale:t<.5?1+(1-ease(Math.min(1,(t-.12)/.38)))*2.2:1+Math.sin(Math.min(1,(t-.5)/.3)*Math.PI)*.08,logoRot:t<.5?-.35*(1-ease(Math.min(1,(t-.12)/.38))):0});
      if(t<.3){g.fillStyle=`rgba(255,255,255,${1-(t-.12)/.18})`;g.fillRect(0,0,W,H);}
      if(t>1.6){g.globalAlpha=Math.min(1,(t-1.6)/.5);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,396,W,40);T().txt('第一章　やられ役たちの村',W/2,404,'#fff4c8',font(20,true),'center');g.globalAlpha=1;}}};
  return G.ui.push(w);
};

/* ------------------------------------------------------------------ small field sprites used by the prologue */
D.sprites.p_crow={type:'static',scale:2,pal:{k:'#141420',g:'#3a3a50',y:'#e0b030',w:'#fff'},rows:[
  "................","................","................","................","................","................",
  "....kk..........","...kkwk.........","..ykkkk.........","....kkkk......kk","....kkkkk...kkk.",".....kkkkkkkkk..",
  "......kgkkkkk...",".......kgkkk....","........kk......","........y.y....."]};
})();
