/* events.js — the event script DSL. A script is an array of commands; each command is an object whose
   "verb" key names the command, e.g. {say:'Hello', who:'Rei'}. Commands run sequentially and may await
   (dialogue, movement, battles, fades...). See ENGINE.md §Events for the full reference. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U;
const S=()=>G.state;
const END={end:true},RET={ret:true};
const EV=G.ev={cmds:{},running:0,log:[],epoch:1};
/* abort all running scripts (used by title/new game/load/game over) */
EV.abort=()=>{EV.epoch++;EV.running=0;if(G.field)G.field.lock=0;};
function resolve(script){
  if(script==null)return[];
  if(typeof script==='string'){const e=D.events[script];if(!e){console.warn('unknown event',script);return[];}return resolve(e);}
  if(typeof script==='function')return[{js:script}];
  if(Array.isArray(script))return script;
  if(script.do)return script.do;
  return[script];
}
async function run(script,ctx={}){
  const list=resolve(script);if(!list.length)return;
  const epoch=EV.epoch;
  EV.running++;if(G.field)G.field.lock++;
  ctx.depth=ctx.depth||0;ctx.epoch=epoch;
  try{await exec(list,ctx);}
  catch(e){if(e!==END&&e!==RET)console.error('event error',e);}
  finally{if(epoch===EV.epoch){EV.running--;if(G.field){G.field.lock--;if(G.scene===G.field.SCENE)G.field.refresh();}}}
}
async function exec(list,ctx){for(const c of list){if(ctx.stop||(ctx.epoch!=null&&ctx.epoch!==EV.epoch))throw END;await one(c,ctx);}}
async function one(c,ctx){
  if(c==null)return;
  if(typeof c==='string')return EV.cmds.say({say:c},ctx);
  if(typeof c==='function')return c(G,ctx);
  if(Array.isArray(c))return exec(c,ctx);
  const k=Object.keys(c).find(k=>EV.cmds[k]);
  if(!k){console.warn('unknown event command',c);return;}
  if(EV.trace)EV.log.push(k);
  return EV.cmds[k](c,ctx);
}
EV.run=run;EV.exec=exec;EV.one=one;EV.resolve=resolve;EV.END=END;
const reg=(name,fn)=>{EV.cmds[name]=fn;};
EV.register=reg;

/* helpers */
function who(c){
  let name=c.who,face=c.face;
  if(typeof name==='string'&&name[0]==='@'){const id=name.slice(1);const ch=S().chars[id];name=ch?ch.name:(D.chars[id]?D.chars[id].name:id);if(face===undefined||face===true)face=ch?ch.sprite:(D.chars[id]&&D.chars[id].sprite)||id;}
  if(typeof face==='string'&&face[0]==='@'){const id=face.slice(1);const ch=S().chars[id];face=ch?ch.sprite:(D.chars[id]&&D.chars[id].sprite)||id;}
  if(face===true)face=null;
  return{who:name?G.sys.interp(name):name,face};
}
function target(id,ctx){
  if(id==='player'||id==null)return'player';
  if(id==='self')return ctx.self||null;
  return G.field.ent(id);
}
const msg=(t)=>G.ui.say({text:t});

/* ---------- dialogue ---------- */
reg('say',async(c)=>{const w=who(c);await G.ui.say({text:c.say,who:w.who,face:w.face,pos:c.pos,auto:c.auto,box:c.box,color:c.color});});
reg('talk',async(c)=>{for(const line of c.talk){const[n,t,f]=line;const w=who({who:n,face:f});await G.ui.say({text:t,who:w.who,face:w.face,pos:c.pos});}});
reg('choice',async(c,ctx)=>{
  const w=who(c);const opts=[];const map=[];
  c.options.forEach((o,i)=>{if(typeof o==='object'){if(o.if&&!G.sys.cond(o.if))return;opts.push(o.text);}else opts.push(o);map.push(i);});
  let cancel=c.cancel;if(cancel!=null){cancel=map.indexOf(cancel);if(cancel<0)cancel=null;}
  const r=c.choice!=null&&c.choice!==true?await G.ui.say({text:c.choice,who:w.who,face:w.face,pos:c.pos,choice:{options:opts,cancel}}):await G.ui.choice({options:opts,cancel});
  const idx=map[r];
  if(c.var)S().vars[c.var]=idx;
  const br=c.then&&c.then[idx];
  const obj=c.options[idx];
  if(obj&&typeof obj==='object'&&obj.do)await exec(obj.do,ctx);
  else if(br)await exec(br,ctx);
});
/* ---------- flow ---------- */
reg('if',async(c,ctx)=>{if(G.sys.cond(c.if,ctx))await exec(U.arr(c.then),ctx);else if(c.else)await exec(U.arr(c.else),ctx);});
reg('switch',async(c,ctx)=>{const v=S().vars[c.switch];const b=c.cases&&(c.cases[v]??c.cases[String(v)]);await exec(U.arr(b||c.default),ctx);});
reg('call',async(c,ctx)=>{const list=resolve(c.call);try{await exec(list,{...ctx,depth:(ctx.depth||0)+1});}catch(e){if(e!==RET)throw e;}});
reg('parallel',async(c,ctx)=>{await Promise.all(c.parallel.map(l=>exec(U.arr(l),ctx).catch(e=>{if(e!==RET)throw e;})));});
reg('random',async(c,ctx)=>{const br=c.weights?U.weighted(c.random.map((b,i)=>i),i=>c.weights[i]):U.ri(0,c.random.length-1);await exec(U.arr(c.random[br]),ctx);});
reg('repeat',async(c,ctx)=>{for(let i=0;i<c.repeat;i++)await exec(c.do,ctx);});
reg('end',async()=>{throw END;});
reg('return',async()=>{throw RET;});
reg('wait',async(c)=>{await U.waitSec(c.wait);});
reg('js',async(c,ctx)=>{await c.js(G,ctx);});
reg('log',async(c)=>{console.log('[event]',c.log);});
/* ---------- flags / vars / items ---------- */
reg('set',async(c)=>{for(const f of U.arr(c.set))S().flags[f]=true;});
reg('unset',async(c)=>{for(const f of U.arr(c.unset))delete S().flags[f];});
reg('toggle',async(c)=>{for(const f of U.arr(c.toggle))S().flags[f]=!S().flags[f];});
reg('var',async(c)=>{const v=S().vars;const k=c.var;
  if(c.set!==undefined)v[k]=c.set;if(c.add!==undefined)v[k]=(v[k]||0)+c.add;if(c.sub!==undefined)v[k]=(v[k]||0)-c.sub;
  if(c.random)v[k]=U.ri(c.random[0],c.random[1]);if(c.copy)v[k]=v[c.copy];if(c.max!==undefined)v[k]=Math.min(v[k],c.max);if(c.min!==undefined)v[k]=Math.max(v[k],c.min);});
reg('chapter',async(c,ctx)=>{S().vars.chapter=c.chapter;if(c.title)await G.ui.titleCard({text:c.title,sub:c.sub,time:c.time||3.5});});
reg('gold',async(c)=>{S().gold=Math.max(0,S().gold+c.gold);if(c.gold>0&&!c.silent){G.sfx('chest');await msg(`${c.gold}${D.config.currency||'G'} を 手に入れた！`);}});
reg('give',async(c)=>{
  const list=Array.isArray(c.give)?c.give:[[c.give,c.n||1]];const lines=[];
  for(const it of list){const[id,n=1]=Array.isArray(it)?it:[it,1];G.sys.give(id,n,c.opts||{});lines.push(`${G.sys.nameOf(id)}${n>1?' を '+n+'こ':' を'} 手に入れた！`);}
  if(!c.silent){G.sfx('chest');await msg(lines.join('\n'));}
});
reg('take',async(c)=>{const list=Array.isArray(c.take)?c.take:[[c.take,c.n||1]];for(const it of list){const[id,n=1]=Array.isArray(it)?it:[it,1];G.sys.take(id,n);}if(c.msg)await msg(c.msg);});
/* ---------- party ---------- */
reg('join',async(c)=>{const ch=G.sys.join(c.join,{lv:c.lv,active:c.active});if(c.heal!==false)G.sys.healChar(ch,false);if(!c.silent){G.sfx('join');await msg(c.msg||`${ch.name}が 仲間に 加わった！`);}});
reg('leave',async(c)=>{const ch=S().chars[c.leave];if(!ch)return;G.sys.leave(c.leave,{keepEquip:!!c.keepEquip,forget:c.forget});if(!c.silent)await msg(c.msg||`${ch.name}が パーティから はなれた。`);});
reg('party',async(c)=>{G.sys.setParty(c.party);});
reg('row',async(c)=>{const ch=S().chars[c.row];if(ch){ch.row=c.to||(ch.row==='front'?'back':'front');}});
reg('job',async(c)=>{const ids=c.who==='all'?S().party:U.arr(c.who||S().party[0]);for(const id of ids){const ch=S().chars[id];if(ch)G.sys.changeJob(ch,c.job);}});
reg('unlockJob',async(c)=>{for(const j of U.arr(c.unlockJob)){if(!S().jobs.includes(j))S().jobs.push(j);if(!c.silent){G.sfx('levelup');await msg(c.msg||`ジョブ「${(D.jobs[j]||{}).name||j}」が つかえるようになった！`);}}});
reg('learn',async(c)=>{const ids=c.who==='all'?S().party:U.arr(c.who||S().party[0]);for(const id of ids){const ch=S().chars[id];if(ch)G.sys.learn(ch,c.learn);}if(!c.silent&&c.msg)await msg(c.msg);});
reg('jp',async(c)=>{for(const id of (c.who?U.arr(c.who):S().party)){const ch=S().chars[id];if(ch)G.sys.gainJP(ch,c.jp);}});
reg('exp',async(c)=>{for(const id of (c.who?U.arr(c.who):S().party)){const ch=S().chars[id];if(ch)G.sys.gainExp(ch,c.exp);}});
reg('level',async(c)=>{for(const id of (c.who?U.arr(c.who):S().party)){const ch=S().chars[id];if(ch&&ch.lv<c.level)G.sys.setLevel(ch,c.level);}});
reg('heal',async(c)=>{if(c.heal==='all'||c.heal===true)G.sys.healAll();else for(const id of U.arr(c.heal)){const ch=S().chars[id];if(ch)G.sys.healChar(ch);}if(c.sfx!==false)G.sfx('heal');});
reg('status',async(c)=>{for(const id of (c.who?U.arr(c.who):S().party)){const ch=S().chars[id];if(!ch)continue;if(c.remove)delete ch.status[c.status];else{ch.status[c.status]={t:999};if(c.status==='ko')ch.hp=0;}}});
reg('rename',async(c)=>{const ch=S().chars[c.rename];if(ch)ch.name=c.name;});
/* ---------- battle ---------- */
reg('battle',async(c,ctx)=>{
  const o={...c,group:c.battle};delete o.battle;
  const r=await G.battle.run(o);
  S().vars._battle=r;
  if(r==='win'&&c.win)await exec(c.win,ctx);
  else if(r==='lose'&&c.lose)await exec(c.lose,ctx);
  else if(r==='flee'&&c.flee)await exec(c.flee,ctx);
  else if(r==='end'&&(c.end||c.win))await exec(c.end||c.win,ctx);
  if(r==='gameover')throw END;
});
reg('endBattle',async(c)=>{if(G.battle.B)G.battle.endNow(c.endBattle||'end');});
reg('enemyUse',async(c)=>{if(G.battle.B)await G.battle.forceUse(c.enemyUse);});
reg('enemyTransform',async(c)=>{if(G.battle.B)G.battle.transform(c.enemyTransform);});
reg('addEnemy',async(c)=>{if(G.battle.B)G.battle.addEnemy(c.addEnemy,c);});
reg('battleMsg',async(c)=>{if(G.battle.B)await G.battle.message(c.battleMsg,c.time);});
/* ---------- field actors ---------- */
reg('move',async(c,ctx)=>{const t=target(c.move,ctx);if(!t)return;const p=G.field.moveEnt(t,c.path,{speed:c.speed,face:c.face});if(c.wait!==false)await p;});
reg('face',async(c,ctx)=>{
  const t=target(c.face,ctx);if(!t)return;let d=c.dir;
  const pos=o=>o==='player'?[G.field.pl.x,G.field.pl.y]:[o.x,o.y];
  if(d&&!['up','down','left','right'].includes(d)){const o=target(d,ctx);if(o){const[a,b]=pos(t),[x,y]=pos(o);const dx=x-a,dy=y-b;d=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}}
  if(t==='player')G.field.pl.dir=d;else t.dir=d;
});
reg('emote',async(c,ctx)=>{const t=target(c.emote,ctx);if(!t)return;const p=G.field.emote(t==='player'?'player':t,c.icon||'!',c.time||1.1);if(c.wait!==false)await p;});
reg('spawn',async(c)=>{
  const sp={...c.spawn};const st=S();const map=c.map||G.field.map.id;
  if(c.persist||sp.persist){st.vars._spawn=st.vars._spawn||{};const L=st.vars._spawn[map]=(st.vars._spawn[map]||[]).filter(x=>x.id!==sp.id);L.push(sp);}
  if(map===G.field.map.id){G.field.ents=G.field.ents.filter(e=>e.id!==sp.id);const e={kind:sp.kind||'npc',id:sp.id,def:sp,x:sp.x,y:sp.y,fx:sp.x,fy:sp.y,dir:sp.dir||'down',sprite:sp.sprite,solid:sp.solid!==false,moving:false,mt:0,speed:3,anim:0,home:{x:sp.x,y:sp.y},wT:1,pi:0,temp:!(c.persist||sp.persist)};G.field.ents.push(e);}
});
function npcOverride(map,id,props){const st=S();st.npc[map]=st.npc[map]||{};st.npc[map][id]={...(st.npc[map][id]||{}),...props};}
reg('remove',async(c)=>{
  const map=c.map||G.field.map.id;const id=c.remove;
  if(c.persist!==false){npcOverride(map,id,{hidden:true});const st=S();if(st.vars._spawn&&st.vars._spawn[map])st.vars._spawn[map]=st.vars._spawn[map].filter(x=>x.id!==id);}
  if(map===G.field.map.id)G.field.ents=G.field.ents.filter(e=>e.id!==id);
});
reg('show',async(c)=>{const map=c.map||G.field.map.id;npcOverride(map,c.show,{hidden:false});if(map===G.field.map.id)G.field.refresh();});
reg('npc',async(c)=>{const map=c.map||G.field.map.id;npcOverride(map,c.npc,c.set||{});if(map===G.field.map.id){const e=G.field.ent(c.npc);if(e){Object.assign(e.def,c.set||{});if(c.set&&c.set.sprite)e.sprite=c.set.sprite;if(c.set&&c.set.dir)e.dir=c.set.dir;if(c.set&&c.set.x!=null){e.x=e.fx=c.set.x;e.home.x=c.set.x;}if(c.set&&c.set.y!=null){e.y=e.fy=c.set.y;e.home.y=c.set.y;}}else G.field.refresh();}});
reg('sprite',async(c,ctx)=>{const t=target(c.who||'player',ctx);if(t==='player'){G.field.pl.sprite=c.sprite||null;S().vars._playerSprite=c.sprite||null;}else if(t){t.sprite=c.sprite;if(c.persist)npcOverride(G.field.map.id,t.id,{sprite:c.sprite});}});
reg('hidePlayer',async(c)=>{G.field.pl.hidden=!!c.hidePlayer;});
reg('place',async(c)=>{const p=G.field.pl;p.x=c.x;p.y=c.y;if(c.dir)p.dir=c.dir;});
/* ---------- map / screen ---------- */
reg('warp',async(c)=>{
  const fade=c.fade!==false;
  if(c.sfx)G.sfx(c.sfx);
  if(fade)await G.fx.fade(1,c.time||.3);
  G.field.enter(c.warp,c.x,c.y,c.dir,{});
  if(c.vehicle){S().vehicle=c.vehicle;}
  if(fade)await G.fx.fade(0,c.time||.3);
  if(c.enterEvents!==false)await G.field.runEnterEvents();
});
reg('fade',async(c)=>{const out=c.fade==='out'||c.fade===1||c.fade===true;await G.fx.fade(out?1:0,c.time??.4,c.color);});
reg('shake',async(c)=>{const p=typeof c.shake==='object'?c.shake:{time:c.shake};const pr=G.fx.shake(p.time||.5,c.power||p.power||6);if(c.wait!==false)await pr;});
reg('flash',async(c)=>{await G.fx.flash(c.flash===true?'#fff':c.flash,c.time||.3);});
reg('tint',async(c)=>{await G.fx.tint(c.tint,c.time||0);});
reg('music',async(c)=>{if(c.map){const st=S();st.vars._musicOverride=c.music?{map:G.field.map.id,music:c.music}:null;}if(c.music)G.audio.play(c.music,c.restart);else G.audio.stop();});
reg('remap',async()=>{if(G.field.remap)G.field.remap();});
reg('stopMusic',async()=>{G.audio.stop();});
reg('restoreMusic',async()=>{S().vars._musicOverride=null;G.field.playMapMusic();});
reg('sfx',async(c)=>{G.sfx(c.sfx);});
reg('titleCard',async(c)=>{await G.ui.titleCard({text:c.titleCard,sub:c.sub,time:c.time,color:c.color,bg:c.bg});});
reg('camera',async(c,ctx)=>{
  const v=c.camera;const t=c.time||0;
  if(v==='player'||v==null){await G.field.camFollow(t);return;}
  let x,y;if(Array.isArray(v))[x,y]=v;else if(v.npc){const e=target(v.npc,ctx);if(e&&e!=='player'){x=e.x;y=e.y;}}else{x=v.x;y=v.y;}
  if(x!=null)await G.field.panCamera(x,y,t);
});
reg('nameEntry',async(c)=>{
  const tgt=c.nameEntry;const st=S();
  if(typeof tgt==='string'){const ch=st.chars[tgt]||G.sys.makeChar(tgt);const n=await G.ui.nameEntry({def:c.def||ch.name,max:c.max,prompt:c.prompt,face:ch.sprite});ch.name=n;if(!st.chars[tgt]){st.chars[tgt]=ch;}}
  else{const n=await G.ui.nameEntry({def:c.def||'',max:c.max,prompt:c.prompt});st.vars[tgt.var]=n;}
});
reg('shop',async(c)=>{await G.menu.shop(c.shop);});
reg('inn',async(c)=>{await G.menu.inn(typeof c.inn==='object'?c.inn:{price:c.inn});});
reg('forge',async(c)=>{await G.menu.forge(c.forge);});
reg('saveMenu',async()=>{await G.menu.saveMenu('save');});
reg('openMenu',async()=>{await G.menu.open(true);});
reg('noMenu',async(c)=>{S().vars._noMenu=!!c.noMenu;});
reg('note',async(c)=>{const st=S();const id=c.id||c.note;const n=st.notes.find(x=>x.id===id);if(n){if(c.note&&c.note!==id)n.text=c.note;if(c.done!==undefined)n.done=c.done;}else st.notes.push({id,text:c.note,done:!!c.done});if(c.toast!==false)G.ui.toast(G.T('noteAdded','きろくが 更新された'));});
reg('encounters',async(c)=>{S().encOff=!c.encounters;});
reg('vehicle',async(c)=>{const st=S();const id=c.vehicle;if(c.remove){delete st.vehicles[id];if(st.vehicle===id)st.vehicle=null;}else st.vehicles[id]={map:c.map||G.field.map.id,x:c.x,y:c.y,dir:c.dir||'left'};if(G.field.map)G.field.refresh();});
reg('board',async(c)=>{G.field.board(c.board);});
reg('disembark',async()=>{G.field.disembark();});
/* ---------- meta / special effects ---------- */
reg('glitch',async(c)=>{
  const v=c.glitch;
  if(typeof v==='object'&&v.level!=null){G.fx.glitchLevel=v.level;return;}
  if(c.sfx!==false)G.sfx('glitch');
  const p=G.fx.glitch(typeof v==='number'?v:(v.time||1),c.power||(v&&v.power)||1);if(c.wait!==false)await p;
});
reg('fakeTitle',async(c)=>{const o=c.fakeTitle===true?{}:c.fakeTitle;const r=await G.scenes.fakeTitle(o);S().vars._fakeTitle=r;if(o.then&&o.then[r])await exec(o.then[r],{});});
reg('fakeGameOver',async(c)=>{await G.scenes.fakeGameOver(c.fakeGameOver===true?{}:c.fakeGameOver);});
reg('credits',async(c)=>{await G.scenes.credits({lines:c.credits,fake:c.fake!==false,music:c.music,speed:c.speed,title:c.title});});
reg('ending',async(c)=>{await G.scenes.credits({lines:c.ending,fake:false,music:c.music,speed:c.speed,title:c.title});throw END;});
reg('fakeReset',async(c)=>{await G.scenes.fakeReset(c.fakeReset===true?{}:c.fakeReset);});
reg('saveOverride',async(c)=>{const o=c.saveOverride;if(o.clear)G.sys.setSaveOverride(o.slot,null,c.persist?true:undefined);else{const{slot,...rest}=o;G.sys.setSaveOverride(slot,rest,c.persist);}});
reg('gameOver',async()=>{await G.scenes.gameOver();throw END;});
reg('toTitle',async()=>{G.scenes.toTitle();throw END;});
})();
