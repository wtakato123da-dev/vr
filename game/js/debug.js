/* debug.js — window.GAMEDEBUG test hooks + optional overlay (#debug in the URL hash, toggle with ` or F9). */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U;
const hash=()=>location.hash.slice(1).split(/[&,]/);
const DBG=G.debug={on:hash().includes('debug'),overlay:hash().includes('debug'),god:false,noEnc:false,
  toggleOverlay(){if(DBG.on)DBG.overlay=!DBG.overlay;},
  draw(ctx){
    if(!DBG.overlay)return;
    const st=G.state,F=G.field,B=G.battle.B;
    const lines=[`${G.scene?G.scene.name:'-'} fps${G.fps} ev${G.ev.running} lock${F.lock} ui${G.ui.stack.length}`];
    if(st)lines.push(`${st.map} (${F.pl.x},${F.pl.y}) ${F.pl.dir}${st.vehicle?' ['+st.vehicle+']':''} ${G.sys.fmtTime(st.playtime)}`);
    if(B)lines.push(`battle ${B.phase} t${B.turn} q${B.queue.length}${B.busy?' busy':''}`);
    if(DBG.god)lines.push('GOD');if(DBG.noEnc)lines.push('NOENC');
    ctx.font='11px monospace';ctx.textBaseline='top';
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,300,lines.length*13+4);
    ctx.fillStyle='#7f7';lines.forEach((l,i)=>ctx.fillText(l,4,2+i*13));
  }};
const S=()=>G.state;
const charIds=w=>w==='all'||w==null?(S()?S().roster:[]):U.arr(w);
const API={
  get G(){return G;},
  state:()=>S(),
  info(){const st=S(),F=G.field,B=G.battle.B;return{scene:G.scene&&G.scene.name,map:st&&st.map,x:F.pl.x,y:F.pl.y,dir:F.pl.dir,moving:F.pl.moving,vehicle:st&&st.vehicle,
    events:G.ev.running,lock:F.lock,ui:G.ui.stack.length,top:(G.ui.topModal()||{}).constructor===Object?'widget':null,gold:st&&st.gold,party:st&&st.party.slice(),
    battle:B?{phase:B.phase,turn:B.turn,cmd:B.cmd?{who:B.cmd.u.id,stage:B.cmd.stage,cmds:B.cmd.cmds}:null,enemies:B.enemies.map(e=>({id:e.id,name:e.name,hp:e.hp,mhp:e.mhp,status:Object.keys(e.status)})),heroes:B.heroes.map(h=>({id:h.id,hp:h.hp,mhp:h.mhp,mp:h.mp,atb:Math.round(h.atb),status:Object.keys(h.status)}))}:null};},
  mode:()=>G.scene&&G.scene.name,
  newGame:()=>G.scenes.newGame(),
  toTitle:()=>G.scenes.toTitle(),
  warp(map,x,y,dir){if(!S())G.sys.newGame();G.ui.clearAll();G.field.enter(map,x,y,dir||'down');G.fx.setFade(0);return API.info();},
  setFlag(k,v=true){if(v)S().flags[k]=true;else delete S().flags[k];G.field.refresh();},
  getFlag:k=>!!S().flags[k],
  setVar(k,v){S().vars[k]=v;G.field.refresh();},getVar:k=>S().vars[k],
  giveItem(id,n=1){G.sys.give(id,n);return G.sys.countAll(id);},
  takeItem(id,n=1){G.sys.take(id,n);},
  giveGold(n){S().gold+=n;return S().gold;},
  giveAll(n=1){for(const k in D.items)if(D.items[k].type!=='key')G.sys.give(k,n);for(const k in D.gems)G.sys.give(k,1);},
  setLevel(who,lv){for(const id of charIds(who)){const c=S().chars[id];if(c)G.sys.setLevel(c,lv);}},
  addMember(id,o={}){const c=G.sys.join(id,o);G.sys.healChar(c);return c.id;},
  removeMember(id,keepEquip){G.sys.leave(id,{keepEquip});},
  setParty:ids=>G.sys.setParty(ids),
  setJob(who,job){for(const id of charIds(who)){const c=S().chars[id];if(c)G.sys.changeJob(c,job);}},
  unlockJob(j){for(const x of U.arr(j))if(!S().jobs.includes(x))S().jobs.push(x);},
  unlockAllJobs(){for(const j in D.jobs)if(!S().jobs.includes(j))S().jobs.push(j);},
  learn(who,ab){for(const id of charIds(who)){const c=S().chars[id];if(c)G.sys.learn(c,ab);}},
  giveJP(who,n){const out={};for(const id of charIds(who)){const c=S().chars[id];if(c)out[id]=G.sys.gainJP(c,n);}return out;},
  giveAP(n){for(const c of G.sys.party())for(const x of G.sys.equippedGems(c))x.gem.ap+=n;for(const g of S().gems)g.ap+=n;},
  heal(){G.sys.healAll();},
  startBattle(group,opts={}){G.ui.clearAll();return G.battle.run({group,...opts});},
  winBattle:()=>G.battle.debugWin(),
  loseBattle:()=>G.battle.debugLose(),
  battle:()=>API.info().battle,
  runEvent(e,ctx){return G.ev.run(e,ctx||{});},
  godMode(on){DBG.god=on===undefined?!DBG.god:!!on;if(G.battle.B)G.battle.B.god=DBG.god;return DBG.god;},
  noEncounters(on){DBG.noEnc=on===undefined?!DBG.noEnc:!!on;return DBG.noEnc;},
  encounterNow(){return G.field.checkEncounter&&(G.field.encStep=999,G.field.checkEncounter());},
  save:n=>G.sys.save(n||1),
  load:n=>G.scenes.loadSlot(n||1),
  clearSaves(){const k=D.config.saveKey||'jrpg';for(let i=1;i<=3;i++)G.store.del(k+'-slot'+i);G.store.del(k+'-meta');},
  seed:n=>U.seed(n),
  textSpeed(n=5){if(S())S().config.textSpeed=n;},
  battleSpeed(n=5){if(S())S().config.battleSpeed=n;},
  atb(m){if(S())S().config.atb=m;},
  press(k,ms=60){G.input.press(k);return new Promise(r=>setTimeout(()=>{G.input.release(k);r();},ms));},
  async tap(seq,gap=90){for(const k of U.arr(seq)){await API.press(k,50);await new Promise(r=>setTimeout(r,gap));}},
  idle(timeout=15000){return new Promise((res,rej)=>{const t0=performance.now();const iv=setInterval(()=>{const F=G.field;
    if(G.ev.running===0&&F.lock===0&&!G.ui.stack.length&&G.scene===F.SCENE&&!F.pl.moving&&G.fx.fadeA===0){clearInterval(iv);res(true);}
    else if(performance.now()-t0>timeout){clearInterval(iv);res(false);}},50);});},
  ui:()=>G.ui.stack.map(w=>w.constructor&&w.constructor.name||'w'),
  ents:()=>G.field.ents.map(e=>({id:e.id,kind:e.kind,x:e.x,y:e.y,dir:e.dir,sprite:e.sprite})),
  maps:()=>Object.keys(D.maps),
  validate:()=>G.validate(),
  glitch:(t=1,p=1)=>G.fx.glitch(t,p),
  stats(id){const c=S().chars[id];return c?G.sys.stats(c):null;},
  char:id=>S().chars[id],
};
/* which referenced sprite/monster/song ids are only shown through a fallback alias (for artists) */
API.assetReport=()=>{const out={sprites:new Set(),monsters:new Set(),songs:new Set()};
  const chk=(cat,id)=>{if(id&&!D[cat][id])out[cat].add(id+' -> '+(G.resolveAsset(cat,id)||'MISSING'));};
  for(const id in D.maps){const m=D.maps[id];chk('songs',m.music);for(const r of m.musicIf||[])chk('songs',r.music);for(const n of m.npcs||[]){chk('sprites',n.sprite);for(const v of n.variants||[])chk('sprites',v.sprite);}}
  for(const id in D.chars)chk('sprites',D.chars[id].sprite||id);
  for(const id in D.enemies){const e=D.enemies[id];chk('monsters',e.sprite||id);for(const p of e.phases||[])chk('monsters',p.sprite);}
  for(const id in D.groups)chk('songs',D.groups[id].music);
  for(const k of ['titleMusic','battleMusic','bossMusic','victoryMusic','gameoverMusic'])chk('songs',D.config[k]);
  return{sprites:[...out.sprites].sort(),monsters:[...out.monsters].sort(),songs:[...out.songs].sort()};};
window.GAMEDEBUG=API;

/* content validator: logs warnings for dangling references */
G.validate=()=>{
  const out=[];const w=m=>out.push(m);
  const ev=(e,where)=>{if(typeof e==='string'&&!D.events[e])w(`${where}: unknown event '${e}'`);};
  for(const id in D.maps){const m=D.maps[id];
    if(!D.tilesets[m.tileset||'town'])w(`map ${id}: unknown tileset ${m.tileset}`);
    for(const n of m.npcs||[]){if(n.sprite&&!G.hasAsset('sprites',n.sprite))w(`map ${id} npc ${n.id}: unknown sprite ${n.sprite}`);ev(n.talk,`map ${id} npc ${n.id}`);ev(n.touch,`map ${id} npc ${n.id}`);}
    for(const x of m.warps||[])if(x.to&&!D.maps[x.to])w(`map ${id}: warp to unknown map ${x.to}`);
    for(const t of m.triggers||[])ev(t.event,`map ${id} trigger`);
    for(const c of m.chests||[]){const i=c.item||c.equip||c.gem;if(i&&!D.items[i]&&!D.gems[i])w(`map ${id} chest: unknown item ${i}`);}
    for(const mu of [m.music,...(m.musicIf||[]).map(r=>r.music)])if(mu&&!G.hasAsset('songs',mu))w(`map ${id}: unknown song ${mu}`);
    for(const v of (m.npcs||[]).flatMap(n=>n.variants||[]))if(v.sprite&&!G.hasAsset('sprites',v.sprite))w(`map ${id}: variant uses unknown sprite ${v.sprite}`);
    const encs=[m.enc,...((m.zones&&m.zones.key)?Object.values(m.zones.key):[]),...((m.zones&&m.zones.rects)||[])];
    for(const z of encs)if(z&&typeof z.enc==='string'&&!D.encounters[z.enc])w(`map ${id}: unknown encounter table ${z.enc}`);
  }
  for(const id in D.encounters)for(const g of D.encounters[id].groups||[]){const gid=Array.isArray(g)?g[0]:g.g;if(typeof gid==='string'&&!D.groups[gid]&&!D.enemies[gid])w(`encounter ${id}: unknown group ${gid}`);}
  for(const id in D.groups)for(const e of D.groups[id].enemies||[]){const eid=typeof e==='string'?e:e.id;if(!D.enemies[eid])w(`group ${id}: unknown enemy ${eid}`);}
  for(const id in D.enemies){const e=D.enemies[id];if(!G.hasAsset('monsters',e.sprite||id))w(`enemy ${id}: unknown monster sprite ${e.sprite||id}`);
    for(const r of [...(e.ai||[]),...(e.counter||[]),...(e.phases||[]).flatMap(p=>p.ai||[])])for(const u of U.arr(r.use))if(u&&!['attack','nothing','wait','flee'].includes(u)&&!D.skills[u])w(`enemy ${id}: unknown skill ${u}`);
    for(const d of [...(e.drops||[]),...(e.steal||[])])if(!D.items[d.item]&&!D.gems[d.item])w(`enemy ${id}: unknown drop/steal ${d.item}`);}
  for(const id in D.shops)for(const s of D.shops[id].stock||[]){const i=typeof s==='string'?s:s.id;if(!D.items[i]&&!D.gems[i])w(`shop ${id}: unknown item ${i}`);}
  for(const id in D.jobs){const j=D.jobs[id];for(const a of j.abilities||[])if(!D.abilities[a.id])w(`job ${id}: unknown ability ${a.id}`);for(const c of j.commands||[])if(!D.commands[c])w(`job ${id}: unknown command ${c}`);for(const c of j.equip||[])if(!D.equipCats[c])w(`job ${id}: unknown equip category ${c}`);}
  for(const id in D.abilities){const a=D.abilities[id];if(a.type==='spell')for(const s of U.arr(a.skill||a.skills))if(!D.skills[s])w(`ability ${id}: unknown skill ${s}`);if(a.type==='command'&&!D.commands[a.command])w(`ability ${id}: unknown command ${a.command}`);}
  for(const id in D.commands){const c=D.commands[id];if(c.kind==='skill'&&!D.skills[c.skill])w(`command ${id}: unknown skill ${c.skill}`);}
  for(const id in D.gems){const g=D.gems[id];for(const s of [...(g.spells||[]),...(g.summons||[])].flat())if(!D.skills[s])w(`gem ${id}: unknown skill ${s}`);if(g.type==='command'&&!D.commands[g.command])w(`gem ${id}: unknown command ${g.command}`);}
  for(const id in D.chars){const c=D.chars[id];if(c.job&&!D.jobs[c.job])w(`char ${id}: unknown job ${c.job}`);if(!G.hasAsset('sprites',c.sprite||id))w(`char ${id}: unknown sprite ${c.sprite||id}`);for(const s in c.equip||{})if(!D.items[c.equip[s]])w(`char ${id}: unknown equip ${c.equip[s]}`);}
  for(const id in D.items){const it=D.items[id];if((it.type==='weapon'||it.type==='armor')&&!D.equipCats[it.cat])w(`item ${id}: unknown category ${it.cat}`);if(it.use&&!D.skills[it.use])w(`item ${id}: unknown skill ${it.use}`);}
  for(const id in D.recipes){const r=D.recipes[id];if(r.make&&!D.items[r.make]&&!D.gems[r.make])w(`recipe ${id}: unknown item ${r.make}`);for(const m in r.mats||{})if(!D.items[m])w(`recipe ${id}: unknown material ${m}`);}
  for(const id in D.groups){const g=D.groups[id];if(g.music&&!G.hasAsset('songs',g.music))w(`group ${id}: unknown song ${g.music}`);}
  const c=D.config;for(const k of ['titleMusic','battleMusic','bossMusic','victoryMusic','gameoverMusic'])if(c[k]&&!G.hasAsset('songs',c[k]))w(`config.${k}: unknown song ${c[k]}`);
  if(c.startMap&&!D.maps[c.startMap])w(`config.startMap unknown: ${c.startMap}`);ev(c.startEvent,'config.startEvent');
  for(const p of c.startParty||[])if(!D.chars[p])w(`config.startParty unknown char ${p}`);
  return out;
};
})();
