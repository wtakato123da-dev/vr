/* boot.js — loads the selected content pack (data/manifest.js -> window.GAME_PACKS), applies defaults, validates,
   then starts the title screen. Pack selection: ?pack=name or #pack=name, else GAME_PACKS.default. */
(()=>{
'use strict';
const G=window.GAME;
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>res();s.onerror=()=>rej(new Error('failed to load '+src));document.body.appendChild(s);});}
function packName(){
  const P=window.GAME_PACKS||{};
  const q=new URLSearchParams(location.search).get('pack');
  const h=(location.hash.match(/pack=([\w-]+)/)||[])[1];
  return q||h||P.default||Object.keys(P).find(k=>k!=='default');
}
async function boot(){
  G.initCanvas();
  const P=window.GAME_PACKS||{};const name=packName();G.pack=name;
  const files=Array.isArray(P[name])?P[name]:(P[name]&&P[name].files)||[];
  // entries starting with '?' are optional (e.g. art/music files still being made): a missing file only logs an info line
  const prog=i=>{const c=G.ctx;if(!c)return;c.fillStyle='#000';c.fillRect(0,0,G.W,G.H);c.fillStyle='#c8d0ff';c.font='16px sans-serif';c.textAlign='center';c.fillText('読み込み中… '+Math.round(i/Math.max(1,files.length)*100)+'%',G.W/2,G.H/2);
    c.strokeStyle='#4a4890';c.strokeRect(G.W/2-100,G.H/2+16,200,8);c.fillStyle='#ffe890';c.fillRect(G.W/2-99,G.H/2+17,198*i/Math.max(1,files.length),6);c.textAlign='left';};
  let li=0;prog(0);
  for(const f of files){prog(li++);const opt=f[0]==='?';const src=opt?f.slice(1):f;try{await loadScript(src);}catch(e){if(opt)console.info('optional pack file not loaded:',src);else console.error(e);}}
  G.sys.applyDefaults();
  const warn=G.validate();if(warn.length){console.warn(`[content] ${warn.length} warning(s):\n`+warn.join('\n'));}
  const fontReady=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('16px "DotGothic16"'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
  await fontReady.catch(()=>{});
  G.fx.setFade(1);
  G.setScene(G.def.config.titleScene||G.scenes.TITLE);
  G.audio.play(G.def.config.titleMusic||'title');
  G.startLoop();
  G.fx.fade(0,.5);
  G.ready=true;
  const h=location.hash.slice(1).split(/[&,]/);
  if(h.includes('new'))G.scenes.newGame();
}
boot().catch(e=>console.error(e));
})();
