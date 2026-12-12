/* core.js — namespace, data registry, utilities, input, timers, screen effects, main loop.
   Everything hangs off window.GAME (alias G). Content registers into GAME.def.* */
(()=>{
'use strict';
const G=window.GAME=window.GAME||{};
const D=G.def=G.def||{};
const CATS=['maps','tilesets','items','skills','abilities','jobs','chars','enemies','groups','encounters','shops','events',
  'gems','songs','sprites','monsters','equipCats','forge','statuses','elements','commands','vehicles','bgs','credits',
  'text','config','rules','npcHeads','npcBodies','recipes','portraits','sfx','fx','aliases','mapPatches'];
for(const k of CATS)D[k]=D[k]||{};
/* asset fallback: D.aliases[cat][id]='otherId' is used only when D[cat][id] is missing (cat = sprites|monsters|songs|portraits).
   D.aliases[cat]['*'] is a last-resort default for that category. Lookups also try the id lower/upper-cased. */
G.resolveAsset=(cat,id)=>{
  const T=D[cat]||{},A=D.aliases[cat]||{};let cur=id;
  for(let i=0;i<6&&cur!=null;i++){
    if(T[cur])return cur;
    if(typeof cur==='string'){const lo=cur.toLowerCase(),up=cur.toUpperCase();if(T[lo])return lo;if(T[up])return up;}
    cur=A[cur]!==undefined?A[cur]:(typeof cur==='string'?(A[cur.toLowerCase()]??A[cur.toUpperCase()]):undefined);
  }
  return A['*']&&T[A['*']]?A['*']:null;
};
G.hasAsset=(cat,id)=>!!G.resolveAsset(cat,id);
/* map patches: separate files add npcs/triggers/variants to a map without editing it (applied at boot, see ENGINE.md §4.1) */
G.patchMap=(id,patch)=>{(D.mapPatches[id]=D.mapPatches[id]||[]).push(patch);};
G.W=512;G.H=448;G.TS=32;
G.FF='"DotGothic16","Hiragino Kaku Gothic ProN","Yu Gothic",monospace';
G.F16='16px '+G.FF;
G.font=n=>n+'px '+G.FF;

/* ---------- utils ---------- */
let _seed=0;
function random(){
  if(!_seed)return Math.random();
  _seed=(_seed*16807)%2147483647;return(_seed-1)/2147483646;
}
const U=G.U={
  random,
  seed(n){_seed=n?(Math.abs(n|0)%2147483646)+1:0;},
  rnd:(a,b)=>a+random()*(b-a),
  ri:(a,b)=>Math.floor(a+random()*(b-a+1)),
  pick:a=>a[Math.floor(random()*a.length)],
  chance:p=>random()*100<p,
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  lerp:(a,b,t)=>a+(b-a)*t,
  clone:o=>o==null?o:JSON.parse(JSON.stringify(o)),
  arr:v=>v==null?[]:Array.isArray(v)?v:[v],
  weighted(list,wf){let t=0;for(const x of list)t+=wf(x);let r=random()*t;for(const x of list){r-=wf(x);if(r<0)return x;}return list[list.length-1];},
  mk(w,h,fn){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(fn)fn(g,c);return c;},
};
/* deterministic per-tile RNG used by procedural art (kept separate from gameplay RNG) */
let pseed=1;
U.srand=s=>{pseed=(Math.abs(s*9301+49297)%2147483646)+1;};
U.sr=()=>{pseed=pseed*16807%2147483647;return(pseed-1)/2147483646;};

/* ---------- timers (advance with the game clock) ---------- */
const timers=[];
U.wait=ms=>new Promise(r=>timers.push({t:(ms||0)/1000,r}));
U.waitSec=s=>U.wait((s||0)*1000);
U.nextFrame=()=>U.wait(0);
G.timeScale=1;
G.speeds=[1,2,3];
try{const v=+localStorage.getItem('gameSpeed');if([1,2,3].includes(v))G.timeScale=v;}catch(e){}
G.setSpeed=v=>{G.timeScale=v;G.speedToastT=1.5;try{localStorage.setItem('gameSpeed',String(v));}catch(e){}};
G.cycleSpeed=()=>{const i=G.speeds.indexOf(G.timeScale);G.setSpeed(G.speeds[(i+1)%G.speeds.length]);};

/* ---------- input ---------- */
const held={},pressed={},rep={};
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  KeyZ:'ok',Enter:'ok',Space:'ok',NumpadEnter:'ok',KeyX:'cancel',Escape:'cancel',Backspace:'cancel',
  ShiftLeft:'run',ShiftRight:'run',KeyQ:'prev',PageUp:'prev',KeyE:'next',PageDown:'next',KeyC:'menu',KeyR:'repeat'};
const I=G.input={held,pressed,
  press(k){if(!held[k]){pressed[k]=true;rep[k]=0;}held[k]=true;if(G.audio)G.audio.init();},
  release(k){held[k]=false;},
  P:k=>!!pressed[k],
  H:k=>!!held[k],
  tick(dt){for(const k of ['up','down','left','right']){if(held[k]){rep[k]+=dt;if(rep[k]>.32){rep[k]-=.085;pressed[k]=true;}}}},
  endFrame(){for(const k in pressed)pressed[k]=false;},
  clear(){for(const k in held)held[k]=false;for(const k in pressed)pressed[k]=false;},
  consume(k){pressed[k]=false;},
  dirHeld(){for(const d of ['up','down','left','right'])if(held[d])return d;return null;},
};
G.P=I.P;
addEventListener('keydown',e=>{
  if(e.code==='KeyF'){if(!e.repeat)G.cycleSpeed();e.preventDefault();return;}
  if(e.code==='KeyM'){if(G.audio)G.audio.toggleMute();e.preventDefault();return;}
  if(e.code==='Backquote'||e.code==='F9'){if(G.debug)G.debug.toggleOverlay();e.preventDefault();return;}
  const k=KEYMAP[e.code];if(!k)return;e.preventDefault();I.press(k);
});
addEventListener('keyup',e=>{const k=KEYMAP[e.code];if(k)I.release(k);});
addEventListener('blur',()=>{for(const k in held)held[k]=false;});

/* ---------- screen effects ---------- */
const FX=G.fx={
  fadeA:0,fadeTarget:0,fadeSpeed:3.5,fadeCol:'#000',fadeRes:null,
  flashT:0,flashD:0,flashCol:'#fff',
  tintCol:[0,0,0,0],tintFrom:[0,0,0,0],tintTo:[0,0,0,0],tintT:0,tintD:0,
  shakeT:0,shakeP:0,
  glitchT:0,glitchP:0,glitchLevel:0,
  /* fade(1)=to black, fade(0)=back in. Returns a promise. */
  fade(target,sec=0.3,col){
    if(col)FX.fadeCol=col;
    FX.fadeTarget=target;FX.fadeSpeed=1/Math.max(.001,sec);
    if(FX.fadeRes){const r=FX.fadeRes;FX.fadeRes=null;r();}
    if(Math.abs(FX.fadeA-target)<.001){FX.fadeA=target;return Promise.resolve();}
    return new Promise(r=>FX.fadeRes=r);
  },
  setFade(a){FX.fadeA=FX.fadeTarget=a;},
  flash(col='#fff',sec=.3){FX.flashCol=col;FX.flashT=FX.flashD=sec;return U.waitSec(sec);},
  tint(col,sec=0){
    const to=col?parseColor(col):[0,0,0,0];
    FX.tintFrom=FX.tintCol.slice();FX.tintTo=to;FX.tintD=sec;FX.tintT=0;if(!sec)FX.tintCol=to.slice();
    return U.waitSec(sec);
  },
  shake(sec=.4,power=6){FX.shakeT=sec;FX.shakeP=power;return U.waitSec(sec);},
  glitch(sec=1,power=1){FX.glitchT=sec;FX.glitchP=power;return U.waitSec(sec);},
  update(dt){
    if(FX.fadeA!==FX.fadeTarget){const d=dt*FX.fadeSpeed;if(Math.abs(FX.fadeTarget-FX.fadeA)<=d)FX.fadeA=FX.fadeTarget;else FX.fadeA+=Math.sign(FX.fadeTarget-FX.fadeA)*d;}
    if(FX.fadeA===FX.fadeTarget&&FX.fadeRes){const r=FX.fadeRes;FX.fadeRes=null;r();}
    if(FX.flashT>0)FX.flashT=Math.max(0,FX.flashT-dt);
    if(FX.shakeT>0)FX.shakeT=Math.max(0,FX.shakeT-dt);
    if(FX.glitchT>0)FX.glitchT=Math.max(0,FX.glitchT-dt);
    if(FX.tintD>0&&FX.tintT<FX.tintD){FX.tintT=Math.min(FX.tintD,FX.tintT+dt);const t=FX.tintT/FX.tintD;FX.tintCol=FX.tintFrom.map((v,i)=>v+(FX.tintTo[i]-v)*t);}
  },
  offset(){if(FX.shakeT<=0)return[0,0];const p=FX.shakeP*Math.min(1,FX.shakeT*3);return[Math.round(U.rnd(-p,p)),Math.round(U.rnd(-p,p))];},
  draw(ctx){
    const c=FX.tintCol;if(c[3]>0){ctx.fillStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${c[3]})`;ctx.fillRect(0,0,G.W,G.H);}
    const gp=FX.glitchT>0?FX.glitchP:FX.glitchLevel;if(gp>0)drawGlitch(ctx,gp);
    if(FX.flashT>0){ctx.globalAlpha=FX.flashT/FX.flashD;ctx.fillStyle=FX.flashCol;ctx.fillRect(0,0,G.W,G.H);ctx.globalAlpha=1;}
    if(FX.fadeA>0){ctx.globalAlpha=U.clamp(FX.fadeA,0,1);ctx.fillStyle=FX.fadeCol;ctx.fillRect(0,0,G.W,G.H);ctx.globalAlpha=1;}
  },
  reset(){FX.flashT=0;FX.shakeT=0;FX.glitchT=0;FX.glitchLevel=0;FX.tintCol=[0,0,0,0];FX.tintD=0;},
};
function parseColor(s){
  if(Array.isArray(s))return s;
  s=String(s).replace('#','');
  if(s.length===3||s.length===4)s=[...s].map(c=>c+c).join('');
  const n=parseInt(s.slice(0,6),16);const a=s.length>=8?parseInt(s.slice(6,8),16)/255:.5;
  return[n>>16&255,n>>8&255,n&255,a];
}
U.parseColor=parseColor;
let gbuf=null;
function drawGlitch(ctx,p){
  if(!gbuf)gbuf=U.mk(G.W,G.H);
  const g=gbuf.getContext('2d');g.clearRect(0,0,G.W,G.H);g.drawImage(ctx.canvas,0,0);
  const n=Math.floor(3+p*10);
  for(let i=0;i<n;i++){
    if(random()>.35*Math.min(1,p)+.2)continue;
    const y=Math.floor(random()*G.H/2)*2,h=2+Math.floor(random()*(8+p*20))*2,off=Math.round(U.rnd(-1,1)*(6+p*40));
    ctx.drawImage(gbuf,0,y,G.W,h,off,y,G.W,h);
  }
  if(p>.4&&random()<.3*p){ctx.globalCompositeOperation='difference';ctx.fillStyle=U.pick(['#f0f','#0ff','#ff0','#0f0']);
    ctx.fillRect(0,Math.floor(random()*G.H),G.W,2+Math.floor(random()*30));ctx.globalCompositeOperation='source-over';}
  const blocks=Math.floor(p*14);
  for(let i=0;i<blocks;i++){ctx.fillStyle=U.pick(['#000','#fff','#f0f','#0ff','#204','#ff0','#08f']);
    ctx.fillRect(Math.floor(random()*G.W/8)*8,Math.floor(random()*G.H/8)*8,8*(1+Math.floor(random()*4)),8);}
  if(p>.7){ctx.globalAlpha=.15;ctx.globalCompositeOperation='lighter';ctx.drawImage(gbuf,3,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
}

/* ---------- scene management ---------- */
G.scene=null;
G.setScene=sc=>{if(G.scene&&G.scene.leave)G.scene.leave();G.scene=sc;if(sc&&sc.enter)sc.enter();};
G.time=0;G.frameCount=0;G.fps=60;

let errCount=0;
function safe(fn){try{fn();}catch(e){if(errCount++<20)console.error(e);}}
let last=0,fpsAcc=0,fpsN=0;
function frame(now){
  const rdt=Math.min(.05,Math.max(0,(now-last)/1000)),dt=rdt*G.timeScale;last=now;
  G.time+=dt;G.dt=dt;G.frameCount++;
  fpsAcc+=rdt;fpsN++;if(fpsAcc>=.5){G.fps=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;}
  I.tick(rdt);if(G.speedToastT>0)G.speedToastT-=rdt;
  for(let i=timers.length-1;i>=0;i--){timers[i].t-=dt;if(timers[i].t<=0){const r=timers[i].r;timers.splice(i,1);r();}}
  FX.update(dt);
  if(G.state&&G.scene&&G.scene.playtime)G.state.playtime+=dt;
  safe(()=>{
    if(G.scene&&G.scene.tick)G.scene.tick(dt);
    const ui=G.ui;
    if(ui){for(const w of ui.stack.slice())if(w.modal===false&&w.update)w.update(dt);}
    const top=ui&&ui.topModal();
    if(top)top.update(dt);
    else if(G.scene&&G.scene.update)G.scene.update(dt);
  });
  I.endFrame();
  const ctx=G.ctx;ctx.imageSmoothingEnabled=false;
  safe(()=>{
    const[ox,oy]=FX.offset();
    ctx.save();ctx.translate(ox,oy);
    if(G.scene&&G.scene.draw)G.scene.draw(ctx);else{ctx.fillStyle='#000';ctx.fillRect(0,0,G.W,G.H);}
    ctx.restore();
    if(G.ui)G.ui.drawStack(ctx,'under');
    FX.draw(ctx);
    if(G.ui)G.ui.drawStack(ctx,'over');
    if(G.timeScale!==1||G.speedToastT>0){const big=G.speedToastT>0,t='▶'.repeat(Math.min(3,G.timeScale))+' ×'+G.timeScale;
      ctx.save();ctx.font=(big?'bold 16px':'bold 12px')+' sans-serif';const w=ctx.measureText(t).width+14,h=big?26:18,x=6,y=G.H-h-6;
      ctx.globalAlpha=big?1:.7;ctx.fillStyle='rgba(10,16,48,.8)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#ffe890';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
      ctx.fillStyle='#ffe890';ctx.textBaseline='middle';ctx.fillText(t,x+7,y+h/2+1);ctx.restore();}
    if(G.debug)G.debug.draw(ctx);
  });
  requestAnimationFrame(frame);
}
G.startLoop=()=>{requestAnimationFrame(t=>{last=t;frame(t);});};

G.initCanvas=()=>{
  G.cv=document.getElementById('scr');G.ctx=G.cv.getContext('2d');G.ctx.imageSmoothingEnabled=false;
  document.querySelectorAll('#pad button').forEach(b=>{
    const k=b.dataset.k;
    if(k==='speed'){b.addEventListener('pointerdown',e=>{e.preventDefault();G.cycleSpeed();});return;}
    b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){ }b.classList.add('on');I.press(k);});
    const up=()=>{b.classList.remove('on');I.release(k);};
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
  });
  G.cv.addEventListener('pointerdown',()=>{if(G.audio)G.audio.init();});
};

/* safe localStorage */
G.store={
  get(k){try{return localStorage.getItem(k);}catch(e){return null;}},
  set(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}},
  del(k){try{localStorage.removeItem(k);return true;}catch(e){return false;}},
};
/* text lookup with override from GAME.def.text */
G.T=(k,fb)=>D.text[k]!=null?D.text[k]:fb;
G.cfg=(k,fb)=>D.config[k]!=null?D.config[k]:fb;
})();
