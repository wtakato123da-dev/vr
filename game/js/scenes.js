/* scenes.js — title screen, new game / continue, game over, credits/ending, and META scenes
   (fake title, fake game over, fake reset). */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const T=()=>G.ui;const F16=G.F16;
const STARS=Array.from({length:90},()=>({x:Math.random()*W,y:Math.random()*300,s:Math.random()<.2?2:1,p:Math.random()*6}));
function drawSky(ctx,cols){
  const c=cols||D.config.titleSky||['#05061a','#1a1a4a','#3a2a5a'];
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c[0]);g.addColorStop(.6,c[1]);g.addColorStop(1,c[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(const s of STARS){ctx.globalAlpha=.4+.6*Math.abs(Math.sin(G.time+s.p));ctx.fillStyle='#fff';ctx.fillRect(Math.round(s.x),Math.round(s.y),s.s*2,s.s*2);}ctx.globalAlpha=1;
  ctx.fillStyle='#0c0a20';for(let x=0;x<W;x+=2){const h=70+Math.sin(x*.013)*30+Math.sin(x*.041)*14;ctx.fillRect(x,H-h,2,h);}
  ctx.fillStyle='#07061a';for(let x=0;x<W;x+=2){const h=36+Math.sin(x*.03+2)*12;ctx.fillRect(x,H-h,2,h);}
}
function drawEmblem(ctx){
  const b=Math.sin(G.time*1.5)*3;
  ctx.save();ctx.globalAlpha=.25;G.gfx.disc(ctx,W/2,128+Math.round(b)&~1,40,D.config.emblemGlow||'#7ad8ff');ctx.restore();
  ctx.fillStyle=D.config.emblemLight||'#bdf2ff';ctx.beginPath();ctx.moveTo(W/2,80+b);ctx.lineTo(W/2+24,128+b);ctx.lineTo(W/2,176+b);ctx.lineTo(W/2-24,128+b);ctx.closePath();ctx.fill();
  ctx.fillStyle=D.config.emblemDark||'#4ab0e0';ctx.beginPath();ctx.moveTo(W/2,80+b);ctx.lineTo(W/2+24,128+b);ctx.lineTo(W/2,176+b);ctx.closePath();ctx.fill();
}
function drawTitleArt(ctx,o={}){
  if(D.config.titleDraw){D.config.titleDraw(ctx,G.time,o);}
  else{drawSky(ctx,o.sky);if(!o.noEmblem)drawEmblem(ctx);}
  T().fit(G.sys.interp(o.title||D.config.title||''),W/2,196,W-40,o.color||'#f8e8a8',38,'center');
  if(o.subtitle!==''&&(o.subtitle||D.config.subtitle))T().fit(G.sys.interp(o.subtitle||D.config.subtitle),W/2,246,W-40,'#a8b0e0',13,'center');
}
/* ---------- title ---------- */
const TITLE={name:'title',sel:0,busy:false,
  opts(){const o=[['new','はじめから']];if(G.sys.hasAnySave())o.push(['load','つづきから']);for(const x of D.config.titleExtra||[])o.push(x);return o;},
  enter(){this.sel=G.sys.hasAnySave()?1:0;this.busy=false;},
  update(){if(this.busy)return;const o=this.opts();this.sel=T().nav(U.clamp(this.sel,0,o.length-1),o.length);
    if(G.P('ok')){G.sfx('ok');G.audio.init();const k=o[this.sel][0];this.busy=true;
      const done=()=>{this.busy=false;};
      if(k==='new')newGame().catch(e=>console.error(e)).finally(done);
      else if(k==='load')continueGame().catch(e=>console.error(e)).finally(done);
      else if(typeof o[this.sel][2]==='function')Promise.resolve(o[this.sel][2]()).finally(done);
      else done();}},
  draw(ctx){drawTitleArt(ctx);const o=this.opts();o.forEach(([k,s],i)=>T().txt(s,W/2-40,300+i*30));if(!this.busy||G.ui.topModal()===null)T().hand(W/2-72,300+this.sel*30);
    T().txt(D.config.titleHint||'Z / Enter で決定　・　M で音のオン/オフ',W/2,H-30,'#8a84b0',G.font(13),'center');}};
const BLANK={name:'blank',color:'#000',draw(ctx){ctx.fillStyle=this.color;ctx.fillRect(0,0,W,H);}};
async function newGame(){
  await G.fx.fade(1,.4);
  G.ev.abort();G.ui.clearAll();G.fx.reset();
  G.sys.newGame();
  G.field.pl.sprite=null;G.field.pl.hidden=false;
  G.audio.stop();
  const c=D.config;
  if(c.startMap){G.field.enter(c.startMap,c.startX,c.startY,c.startDir);G.fx.setFade(c.startEvent&&c.startFadeIn===false?1:1);
    if(c.startFadeIn!==false)await G.fx.fade(0,.5);
    if(c.startEvent)await G.ev.run(c.startEvent);
    await G.field.runEnterEvents();
  }else{
    G.setScene(BLANK);G.fx.setFade(0);
    if(c.startEvent)await G.ev.run(c.startEvent);
    if(G.scene===BLANK)console.warn('startEvent did not warp to a map');
  }
}
async function continueGame(){
  const n=await G.menu.saveMenu('load');if(!n)return;
  await loadSlot(n);
}
async function loadSlot(n){
  await G.fx.fade(1,.4);
  const r=G.sys.load(n);if(!r){await G.fx.fade(0,.2);G.sfx('no');return false;}
  G.ev.abort();G.ui.clearAll();G.fx.reset();
  const st=G.state;G.field.pl.sprite=st.vars._playerSprite||null;G.field.pl.hidden=false;
  G.field.enter(st.map,st.x,st.y,st.dir);
  await G.fx.fade(0,.4);
  if(r&&r.event)await G.ev.run(r.event);
  return true;
}
function toTitle(){
  G.ev.abort();G.ui.clearAll();G.fx.reset();G.fx.setFade(1);
  if(G.battle.B)G.battle.B=null;
  G.setScene(D.config.titleScene||TITLE);G.audio.play(D.config.titleMusic||'title',true);G.fx.fade(0,.5);
}
/* ---------- game over (real) ---------- */
function gameOverWidget(o){
  return{layer:'under',t:0,sel:0,opts:o.options,update(dt){this.t+=dt;if(this.t<1.2)return;
      if(!this.opts){if(G.P('ok')||G.P('cancel')||(o.hold&&this.t>o.hold)){G.sfx('ok');G.ui.close(this,0);}return;}
      this.sel=T().nav(this.sel,this.opts.length);if(G.P('ok')){G.sfx('ok');G.ui.close(this,this.sel);}},
    draw(ctx){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const a=Math.min(1,this.t/1);ctx.globalAlpha=a;
      T().fit(G.sys.interp(o.text||'全滅してしまった…'),W/2,H/2-60,W-40,o.color||'#e8e0ff',28,'center');
      if(o.sub)T().fit(G.sys.interp(o.sub),W/2,H/2-16,W-40,'#a8a0c8',14,'center');
      ctx.globalAlpha=1;
      if(this.t>=1.2&&this.opts){this.opts.forEach((s,i)=>T().txt(s,W/2-60,H/2+30+i*30));T().hand(W/2-92,H/2+30+this.sel*30);}
      else if(this.t>=1.2&&!o.hold)T().txt('Z で つづける',W/2,H/2+40,'#8a84b0',G.font(14),'center');}};
}
async function gameOver(){
  G.ui.clearAll();G.audio.play(D.config.gameoverMusic||'gameover',true);
  G.setScene(BLANK);G.fx.setFade(0);
  const last=G.sys.lastSlot();const hasLast=last&&G.sys.slotData(last);
  const opts=hasLast?['さいごの記録から','タイトルへ']:['タイトルへ'];
  const go=typeof D.config.gameOverInfo==='function'?(D.config.gameOverInfo()||{}):{};
  const r=await G.ui.push(gameOverWidget({options:opts,text:go.text,sub:go.sub,color:go.color}));
  if(hasLast&&r===0){await loadSlot(last);}
  else toTitle();
}
/* ---------- credits ---------- */
function creditLines(src){
  if(!src)return[];if(typeof src==='string'){const c=D.credits[src];return c?(c.lines||c):[src];}
  return src;
}
async function credits(o={}){
  const def=typeof o.lines==='string'?D.credits[o.lines]||{}:{};
  const lines=creditLines(o.lines);
  const speed=o.speed||def.speed||36;const music=o.music||def.music||'ending';
  const prevSong=G.audio.current;
  await G.fx.fade(1,.6);
  G.audio.play(music,true);
  const items=[];let y=0;
  for(const l of lines){
    const it=typeof l==='string'?{text:l}:l;
    if(it.party){items.push({...it,y,h:70});y+=80;continue;}
    const parts=String(it.text||'').split('\n');
    for(const p of parts){items.push({...it,text:p,y,h:it.size?it.size+14:30});y+=it.size?it.size+14:30;}
    y+=it.gap??14;
  }
  const total=y+H;
  const w={layer:'under',t:0,y:0,done:false,update(dt){
      this.t+=dt;const sp=G.input.H('ok')?speed*4:speed;this.y+=dt*sp;
      if(this.y>=total-H/2+40){this.done=true;}
      if(this.done){if(o.fake||def.fake){if(this.y>=total)G.ui.close(this);}else if(G.P('ok')&&this.t>2)G.ui.close(this);}
    },
    draw(ctx){
      if(def.bg||o.bg)ctx.drawImage(G.battle.makeBG(def.bg||o.bg),0,0,W,H);else drawSky(ctx,def.sky);
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);
      for(const it of items){const yy=H+it.y-this.y;if(yy<-80||yy>H+40)continue;
        if(it.party){G.sys.party().forEach((c,i,arr)=>G.gfx.drawChar(ctx,c.sprite,'down',Math.floor(G.time*4+i)%4,W/2-arr.length*32+i*64,yy));continue;}
        if(it.sprite){G.gfx.drawChar(ctx,it.sprite,'down',Math.floor(G.time*4)%4,W/2-16,yy-20);continue;}
        T().fit(G.sys.interp(it.text),W/2,yy,W-40,it.color||'#f0ecff',it.size||16,'center');}
      if(this.done&&!(o.fake||def.fake)){T().fit(G.sys.interp(o.title||def.end||'おしまい'),W/2,H/2-40,W-40,'#f8e8a8',32,'center');T().txt('Z でタイトルへ',W/2,H-40,'#8a84b0',G.font(13),'center');}
    }};
  const p=G.ui.push(w);
  await G.fx.fade(0,.6);
  await p;
  if(o.fake||def.fake){
    const cover={layer:'under',update(){},draw:c=>w.draw(c)};G.ui.push(cover);await G.fx.fade(1,.6);G.ui.close(cover);
    if(prevSong)G.audio.play(prevSong,true);
    await G.fx.fade(0,.6);
  }else{
    const cover={layer:'under',update(){},draw:c=>w.draw(c)};G.ui.push(cover);await G.fx.fade(1,.8);G.ui.close(cover);toTitle();
  }
}
/* ---------- META ---------- */
/* a convincing title screen that returns the chosen option index instead of starting a game */
async function fakeTitle(o={}){
  const prev=G.audio.current;
  await G.fx.fade(1,o.fadeTime??.6);
  if(o.music!==null)G.audio.play(o.music||D.config.titleMusic||'title',true);
  const options=o.options||(G.sys.hasAnySave()?['はじめから','つづきから']:['はじめから']);
  const w={layer:'under',sel:o.sel||0,t:0,update(dt){this.t+=dt;if(o.auto&&this.t>o.auto){G.ui.close(this,-1);return;}
      this.sel=T().nav(this.sel,options.length);if(G.P('ok')){G.sfx('ok');G.ui.close(this,this.sel);}},
    draw(ctx){drawTitleArt(ctx,o);options.forEach((s,i)=>T().txt(G.sys.interp(s),W/2-40,300+i*30,o.optColor));T().hand(W/2-72,300+this.sel*30);
      T().txt(o.hint||D.config.titleHint||'Z / Enter で決定　・　M で音のオン/オフ',W/2,H-30,'#8a84b0',G.font(13),'center');}};
  if(o.glitch)G.fx.glitchLevel=o.glitch;
  const p=G.ui.push(w);
  await G.fx.fade(0,.6);
  const r=await p;
  if(o.glitch)G.fx.glitchLevel=0;
  if(o.keepBlack){G.fx.setFade(1);}
  else{const cover={layer:'under',update(){},draw:c=>w.draw(c)};G.ui.push(cover);await G.fx.fade(1,.4);G.ui.close(cover);if(o.restoreMusic!==false&&prev)G.audio.play(prev,true);await G.fx.fade(0,.5);}
  return r;
}
async function fakeGameOver(o={}){
  const prev=G.audio.current;
  if(o.flash!==false)await G.fx.fade(1,.8);
  G.audio.play(o.music||D.config.gameoverMusic||'gameover',true);
  const w=gameOverWidget({text:o.text,sub:o.sub,options:o.options||null,hold:o.hold,color:o.color});
  const p=G.ui.push(w);
  await G.fx.fade(0,.4);
  const r=await p;
  const cover={layer:'under',update(){},draw:c=>w.draw(c)};G.ui.push(cover);await G.fx.fade(1,.6);G.ui.close(cover);
  if(o.restoreMusic!==false&&prev)G.audio.play(prev,true);
  if(o.fadeIn!==false)await G.fx.fade(0,.6);
  G.state.vars._fakeGameOver=r;
  return r;
}
/* screen snaps to black as if the game crashed/reset, optional boot text, optional fake title, then back */
async function fakeReset(o={}){
  const prev=G.audio.current;
  G.audio.stop();G.sfx('glitch');
  await G.fx.glitch(o.glitchTime??.6,o.power||1.5);
  G.fx.setFade(1);
  await U.waitSec(o.blackTime??1.2);
  if(o.lines&&o.lines.length){
    const w={layer:'under',t:0,i:0,shown:0,update(dt){this.t+=dt;this.shown+=dt*30;if(G.P('ok')&&this.t>.5)this.shown=1e9;if(this.shown>=this.total()+20||this.t>(o.linesTime||6))G.ui.close(this);},
      total(){return o.lines.join('').length;},
      draw(ctx){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);let n=Math.floor(this.shown);o.lines.forEach((l,i)=>{const s=G.sys.interp(l);T().txt(s.slice(0,Math.max(0,n)),24,24+i*22,o.color||'#c0c0c0',G.font(14));n-=s.length;});}};
    const p=G.ui.push(w);G.fx.setFade(0);await p;G.fx.setFade(1);
  }
  let r=null;
  if(o.title!==false){r=await fakeTitle({...(o.titleOpts||{}),fadeTime:.01,restoreMusic:false,keepBlack:true});}
  if(o.music!==null&&prev)G.audio.play(o.music||prev,true);
  await G.fx.fade(0,.6);
  return r;
}
G.scenes={TITLE,BLANK,drawSky,drawTitleArt,newGame,continueGame,loadSlot,toTitle,gameOver,credits,fakeTitle,fakeGameOver,fakeReset};
})();
