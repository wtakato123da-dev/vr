/* field.js — field scene: map entry, player movement & running, NPCs (idle/wander/patrol), chests, save points, signs,
   warps/exits, triggers, encounters & zones, vehicles (boat / airship), camera, emotes, rendering. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,TS=G.TS,W=G.W,H=G.H;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const BACK={up:'down',down:'up',left:'right',right:'left'};
const dirOf=(dx,dy)=>dx<0?'left':dx>0?'right':dy<0?'up':'down';

/* vehicle art */
const VPAL={a:'*#f4f0e0',k:'#5a3a1a',b:'*#a8703c',c:'*#7a4a24',d:'#3a2414',e:'*#d04848',f:'#4a2a14',g:'*#e0c060'};
if(!D.sprites.boat)D.sprites.boat={type:'frames',pal:VPAL,
  side:[["......k.............","......kaa...........","......kaaa..........","......kaaaa.........","......kaaaaa........","......kaaaaaa.......","......k.............","bbbbbbbbbbbbbbbbbbb.",".cbbbbbbbbbbbbbbbbc.","..cccccccccccccccc..","...dddddddddddddd..."]],
  front:[["......k......","....aakaa....","...aaakaaa...","...aaakaaa...","....aakaa....","..bbbbbbbbb..","..cbbbbbbbc..","...cbbbbbc...","....ccccc....",".....ddd....."]]};
if(!D.sprites.airship)D.sprites.airship={type:'frames',pal:VPAL,
  side:[["......eeeeeeeeeee.......","....eeeeeeeeeeeeeeee....","...eeeeeeeeeeeeeeeeeff..","....eeeeeeeeeeeeeeeef...","......f.....f....f......","....bbbbbbbbbbbbbbbbbb..",".bbbbbbbbbbbbbbbbbbbbbbg","..cccccccccccccccccccc..","....dddddddddddddddd...."]],
  front:[[".....eeeeeee.....","...eeeeeeeeeee...","..eeeeeeeeeeeee..","...eeeeeeeeeee...",".....f.....f.....","...bbbbbbbbbbb...","..bbbbbbbbbbbbb..","...ccccccccccc...","....ddddddddd...."]]};
const VDEF={boat:{name:'船',sprite:'boat',music:'ship',speed:1.25,on:'boat'},airship:{name:'飛空艇',sprite:'airship',music:'airship',speed:2,fly:true}};
for(const k in VDEF)if(!D.vehicles[k])D.vehicles[k]=VDEF[k];

const F=G.field={map:null,ents:[],pl:{x:0,y:0,dir:'down',moving:false,t:0,mx:0,my:0,walk:0,speed:1,sprite:null},
  cam:{mode:'follow',x:0,y:0,px:0,py:0},lock:0,tickHooks:[],encStep:0,mapCache:{},onSave:false,nameT:0,
  get busy(){return F.lock>0||!!G.ui.topModal();}};
const S=()=>G.state;

/* ---------- map entry ---------- */
function getMap(id){
  if(F.mapCache[id]&&F.mapCache[id].tileSig!==G.tiles.tileSig(id))delete F.mapCache[id];
  if(!F.mapCache[id]){const keys=Object.keys(F.mapCache);if(keys.length>=4)delete F.mapCache[keys[0]];F.mapCache[id]=G.tiles.compile(id);}
  return F.mapCache[id];
}
/* re-apply map.tileIf after flags changed (event command {remap:true}); keeps the player and entities in place */
function remap(){if(!F.map)return;const id=F.map.id;delete F.mapCache[id];F.map=getMap(id);}
function enter(id,x,y,dir,o={}){
  const st=S();
  if(D.config.mapAlias){const a=D.config.mapAlias(id);if(a&&a!==id){for(const k in st.vehicles){const v=st.vehicles[k];if(v.map===id)v.map=a;}id=a;}}
  const M=getMap(id);F.map=M;
  st.map=id;st.x=x;st.y=y;if(dir)st.dir=dir;
  st.visited[id]=true;
  const p=F.pl;p.x=x;p.y=y;p.dir=st.dir;p.moving=false;p.t=0;
  F.cam={mode:'follow',x:0,y:0};F.encStep=0;F.onSave=false;
  if(st.vehicle){const v=st.vehicles[st.vehicle];if(!v||v.map!==id||!vehicleOk(st.vehicle,x,y))st.vehicle=null;}
  buildEnts();
  F.nameT=M.def.showName===false?0:2.2;
  playMapMusic();
  if(G.scene!==SCENE)G.setScene(SCENE);
  checkSaveTile();
  return M;
}
function playMapMusic(){
  const st=S();
  if(st.vehicle){const vd=D.vehicles[st.vehicle];if(vd&&vd.music){G.audio.play(vd.music);return;}}
  const md=F.map.def;let m=md.music;
  if(md.musicIf)for(const r of md.musicIf)if(G.sys.cond(r.if)){m=r.music;break;}
  if(st.vars._musicOverride&&st.vars._musicOverride.map===F.map.id)m=st.vars._musicOverride.music;
  if(m)G.audio.play(m);else if(m===null)G.audio.stop();
}
/* run auto events for the map (called by warp/load after fade-in) */
async function runEnterEvents(){
  const d=F.map.def;
  for(const a of U.arr(d.onEnter)){
    if(typeof a==='string'||Array.isArray(a)){await G.ev.run(a);continue;}
    if(a.once&&S().flags[a.once])continue;
    if(a.if&&!G.sys.cond(a.if))continue;
    if(a.once)S().flags[a.once]=true;
    await G.ev.run(a.event||a.do);
  }
}
/* ---------- entities ---------- */
function npcProps(nd){
  let p={...nd};
  for(const v of nd.variants||[])if(G.sys.cond(v.if)){const{if:_,...rest}=v;p={...p,...rest};}
  const o=((S().npc[F.map.id])||{})[nd.id];if(o)p={...p,...o};
  return p;
}
function visible(p){if(p.hidden)return false;if(p.if&&!G.sys.cond(p.if))return false;return true;}
function makeEnt(kind,p){
  const e={kind,id:p.id,def:p,x:p.x,y:p.y,fx:p.x,fy:p.y,dir:p.dir||'down',sprite:p.sprite,solid:p.solid!==false,
    moving:false,mt:0,mfrom:null,speed:p.speed||3,emote:null,anim:U.random()*4,home:{x:p.x,y:p.y},wT:U.rnd(.5,3),pi:0};
  if(kind==='save')e.solid=false;
  if(p.below)e.below=true;
  return e;
}
function buildEnts(){
  const M=F.map,d=M.def,st=S();const ents=[];
  for(const nd of d.npcs||[]){const p=npcProps(nd);if(visible(p))ents.push(makeEnt(p.kind||'npc',p));}
  for(const c of d.chests||[]){if(c.if&&!G.sys.cond(c.if))continue;ents.push(makeEnt('chest',{...c,id:c.id||('chest_'+M.id+'_'+c.x+'_'+c.y)}));}
  for(const s of d.saves||[]){if(s.if&&!G.sys.cond(s.if))continue;ents.push(makeEnt('save',{...s,id:s.id||('save_'+s.x+'_'+s.y),below:true}));}
  for(const s of d.signs||[]){if(s.if&&!G.sys.cond(s.if))continue;ents.push(makeEnt('sign',{...s,id:s.id||('sign_'+s.x+'_'+s.y),solid:s.solid!==false&&s.draw!==false}));}
  for(const sp of (st.vars._spawn&&st.vars._spawn[M.id])||[])if(!ents.some(e=>e.id===sp.id))ents.push(makeEnt(sp.kind||'npc',sp));
  for(const vid in st.vehicles){const v=st.vehicles[vid];if(v.map===M.id&&st.vehicle!==vid&&!v.hidden)ents.push(makeEnt('vehicle',{id:'vehicle_'+vid,vehicle:vid,x:v.x,y:v.y,dir:v.dir||'left',sprite:(D.vehicles[vid]||{}).sprite||vid}));}
  // keep temp entities that were spawned during this visit
  for(const e of F.ents)if(e.temp&&F.entsMap===M.id&&!ents.some(x=>x.id===e.id))ents.push(e);
  F.ents=ents;F.entsMap=M.id;
}
/* re-evaluate npc conditions/variants without resetting positions of npcs that stay */
function refresh(){
  if(!F.map)return;
  const old=new Map(F.ents.map(e=>[e.id,e]));
  buildEnts();
  F.ents=F.ents.map(e=>{const o=old.get(e.id);if(o&&e.kind==='npc'&&o.def.x===e.def.x&&o.def.y===e.def.y&&o.sprite===e.sprite){o.def=e.def;o.solid=e.solid;return o;}return e;});
}
const ent=id=>F.ents.find(e=>e.id===id)||null;
function entAt(x,y,solidOnly){return F.ents.find(e=>!e.gone&&((e.x===x&&e.y===y)||(e.moving&&e.mfrom&&e.mfrom[0]===x&&e.mfrom[1]===y))&&(!solidOnly||e.solid))||null;}
function passable(x,y,forEnt){
  const M=F.map;if(x<0||y<0||x>=M.w||y>=M.h)return false;
  if(M.isSolid(x,y))return false;
  const e=entAt(x,y,true);if(e&&e!==forEnt)return false;
  if(forEnt&&forEnt!=='player'&&F.pl.x===x&&F.pl.y===y)return false;
  if(forEnt&&forEnt!=='player'&&F.pl.moving&&F.pl.x+F.pl.mx===x&&F.pl.y+F.pl.my===y)return false;
  return true;
}
/* ---------- vehicles ---------- */
function vehicleOk(vid,x,y){const vd=D.vehicles[vid]||{};const M=F.map;if(x<0||y<0||x>=M.w||y>=M.h)return false;
  if(vd.fly)return !M.prop(x,y,'noFly');return !!M.prop(x,y,vd.on||'boat');}
function board(vid){
  const st=S();const v=st.vehicles[vid];if(!v)return;
  st.vehicle=vid;F.pl.x=v.x;F.pl.y=v.y;F.ents=F.ents.filter(e=>e.def.vehicle!==vid);G.sfx((D.vehicles[vid]||{}).sfx||(vid==='airship'?'airship':'boat'));playMapMusic();
}
function disembark(x,y){
  const st=S();const vid=st.vehicle;if(!vid)return;
  st.vehicles[vid]={...st.vehicles[vid],map:F.map.id,x:F.pl.x,y:F.pl.y,dir:F.pl.dir};
  st.vehicle=null;F.ents.push(makeEnt('vehicle',{id:'vehicle_'+vid,vehicle:vid,x:F.pl.x,y:F.pl.y,dir:F.pl.dir,sprite:(D.vehicles[vid]||{}).sprite||vid}));
  if(x!=null){F.pl.x=x;F.pl.y=y;}
  playMapMusic();
}
/* ---------- player ---------- */
function runHeld(){const st=S();const r=G.input.H('run')||(G.input.H('cancel')&&G.input.dirHeld());return st.config.run==='auto'?!r:r;}
function tryMove(d){
  const p=F.pl,st=S();p.dir=d;const[dx,dy]=DIRS[d];const nx=p.x+dx,ny=p.y+dy,M=F.map;
  if(st.vehicle){
    const vd=D.vehicles[st.vehicle]||{};
    if(nx<0||ny<0||nx>=M.w||ny>=M.h){exitEdge(d,nx,ny);return;}
    if(vd.fly){if(!M.prop(nx,ny,'noFly'))startStep(dx,dy,vd.speed||2);return;}
    if(vehicleOk(st.vehicle,nx,ny)&&!entAt(nx,ny,true)){startStep(dx,dy,vd.speed||1.25);return;}
    if(!M.isSolid(nx,ny)&&!entAt(nx,ny,true)){disembark();startStep(dx,dy,1);return;}
    return;
  }
  if(nx<0||ny<0||nx>=M.w||ny>=M.h){exitEdge(d,nx,ny);return;}
  const e=entAt(nx,ny,true);
  if(e){
    if(e.kind==='vehicle'){board(e.def.vehicle);return;}
    if(e.def.touch&&!e.moving){runEntEvent(e,e.def.touch);return;}
    return;
  }
  if(M.isSolid(nx,ny))return;
  startStep(dx,dy,runHeld()?1.8:1);
}
function startStep(dx,dy,speed){const p=F.pl;p.moving=true;p.mx=dx;p.my=dy;p.t=0;p.speed=speed;}
function exitEdge(d,nx,ny){
  const ex=F.map.def.exits;if(!ex)return;const e=ex[d]||ex.any;if(!e)return;
  if(e.if&&!G.sys.cond(e.if))return;
  const tx=e.x!=null?e.x:U.clamp(nx,0,9999),ty=e.y!=null?e.y:U.clamp(ny,0,9999);
  G.ev.run([{warp:e.to,x:tx,y:ty,dir:e.dir||d}]);
}
async function onArrive(){
  const p=F.pl,st=S(),M=F.map;st.steps++;st.x=p.x;st.y=p.y;st.dir=p.dir;
  // poison steps
  if(st.steps%4===0&&!st.vehicle){for(const c of G.sys.party())if(c.status.poison&&c.hp>1){c.hp=Math.max(1,c.hp-Math.max(1,Math.floor(G.sys.stats(c).mhp/40)));}}
  const dmg=M.prop(p.x,p.y,'damage');if(dmg&&!st.vehicle){for(const c of G.sys.party())if(c.hp>0)c.hp=Math.max(1,c.hp-dmg);G.fx.flash('#f00',.15);}
  if(st.vehicle&&D.vehicles[st.vehicle]&&D.vehicles[st.vehicle].fly)return;
  // warps
  for(const w of M.def.warps||[]){
    const ww=w.w||1,wh=w.h||1;
    if(p.x>=w.x&&p.x<w.x+ww&&p.y>=w.y&&p.y<w.y+wh){
      if(w.if&&!G.sys.cond(w.if))continue;
      if(w.event){await G.ev.run(w.event);return;}
      await G.ev.run([{warp:w.to,x:w.tx+(w.keep?p.x-w.x:0),y:w.ty+(w.keep?p.y-w.y:0),dir:w.dir||p.dir,sfx:w.sfx||(w.stairs?'stairs':'door'),fade:w.fade!==false}]);return;
    }
  }
  if(await checkTriggers('step'))return;
  checkSaveTile();
  await checkEncounter();
}
function checkSaveTile(){const s=F.ents.find(e=>e.kind==='save'&&e.x===F.pl.x&&e.y===F.pl.y);const was=F.onSave;F.onSave=!!s;if(s&&!was&&G.scene===SCENE)G.ui.toast(G.T('savePoint','セーブポイント'),1.2);}
async function checkTriggers(on,tx,ty){
  const p=F.pl,M=F.map;const x=tx??p.x,y=ty??p.y;
  for(const t of M.def.triggers||[]){
    if((t.on||'step')!==on)continue;
    const tw=t.w||1,th=t.h||1;
    if(x<t.x||x>=t.x+tw||y<t.y||y>=t.y+th)continue;
    if(t.once&&S().flags[t.once])continue;
    if(t.if&&!G.sys.cond(t.if))continue;
    if(t.dir&&!U.arr(t.dir).includes(p.dir))continue;
    if(t.once)S().flags[t.once]=true;
    await G.ev.run(t.event||t.do);
    return true;
  }
  return false;
}
/* ---------- encounters ---------- */
function zoneAt(x,y){
  const M=F.map,d=M.def;
  if(M.zoneRows){const ch=M.zoneRows[y]&&M.zoneRows[y][x];const z=ch&&d.zones.key&&d.zones.key[ch];if(z)return z;}
  if(d.zones&&d.zones.rects)for(const r of d.zones.rects)if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return r;
  return d.enc||null;
}
async function checkEncounter(){
  const st=S(),p=F.pl,M=F.map;
  if(st.encOff||G.debug&&G.debug.noEnc)return;
  let z=zoneAt(p.x,p.y);
  if(st.vehicle){const vd=D.vehicles[st.vehicle]||{};if(vd.enc===false||vd.fly)return;const ve=(z&&z.boatEnc)||vd.enc;if(ve)z={...(z||{}),enc:ve,bg:(z&&z.boatEnc&&z.bg)||null};}
  if(!z||!z.enc)return;
  const tbl=typeof z.enc==='string'?D.encounters[z.enc]:z.enc;if(!tbl)return;
  const tile=M.tile(p.x,p.y);
  if(tile.noEnc&&!z.roads&&!st.vehicle)return;
  F.encStep++;
  let rate=z.rate||tbl.rate||24;
  const tr=G.sys.party().flatMap(c=>G.sys.stats(c).traits);
  if(tr.includes('noEncounter'))return;
  if(tr.includes('encHalf'))rate*=2;
  {const be=st.config&&st.config.boost&&st.config.boost.enc;if(be===0)return;if(be)rate/=be;}
  if(F.encStep<(D.config.encounterMin||6))return;
  if(U.random()>=1/Math.max(1,rate-(D.config.encounterMin||6)*0.5))return;
  F.encStep=0;
  const groups=(tbl.groups||[]).map(g=>Array.isArray(g)?{g:g[0],w:g[1]??10}:g).filter(g=>!g.if||G.sys.cond(g.if));
  if(!groups.length)return;
  const pick=U.weighted(groups,g=>g.w??10);
  const bg=z.bg||(tile.bg)||tbl.bg||M.def.bg||'field';
  const lv=tbl.lv?U.ri(tbl.lv[0],tbl.lv[1]):null;
  F.lock++;
  try{await G.battle.run({group:pick.g,bg,lv,random:true,music:tbl.music||z.music});}
  finally{F.lock=Math.max(0,F.lock-1);}
}
/* ---------- interaction ---------- */
async function runEntEvent(e,script){
  F.lock++;
  try{
    if(e.kind==='npc'&&!e.def.noTurn&&!e.def.static){e.dir=BACK[F.pl.dir];}
    await G.ev.run(script,{self:e});
  }finally{F.lock=Math.max(0,F.lock-1);}
}
async function interact(){
  const p=F.pl,st=S();const[dx,dy]=DIRS[p.dir];let tx=p.x+dx,ty=p.y+dy;
  if(st.vehicle){
    const vd=D.vehicles[st.vehicle]||{};
    if(vd.fly){if(F.map.prop(p.x,p.y,'land')&&!entAt(p.x,p.y,true)){G.sfx('ok');disembark();await checkTriggers('land');}else G.sfx('no');}
    return;
  }
  const here=F.ents.find(e=>e.kind==='save'&&e.x===p.x&&e.y===p.y);
  let e=entAt(tx,ty);
  if(!e&&F.map.prop(tx,ty,'counter'))e=entAt(tx+dx,ty+dy);
  if(e&&!e.gone){
    if(e.kind==='vehicle'){board(e.def.vehicle);return;}
    if(e.kind==='chest')return openChest(e);
    if(e.kind==='save')return savePoint(e);
    if(e.kind==='sign')return runEntEvent(e,e.def.event||[{say:e.def.text}]);
    if(e.def.talk)return runEntEvent(e,e.def.talk);
    return;
  }
  if(here)return savePoint(here);
  F.lock++;try{await checkTriggers('action',tx,ty);}finally{F.lock=Math.max(0,F.lock-1);}
}
async function openChest(e){
  const st=S(),d=e.def;
  F.lock++;
  try{
    if(st.opened[e.id]){await G.ui.say(G.T('chestEmpty','からっぽだ。'));return;}
    if(d.if2&&!G.sys.cond(d.if2)){await G.ev.run(d.locked||[{say:'かぎが かかっている。'}]);return;}
    st.opened[e.id]=true;G.sfx('chest');
    if(d.event){await G.ev.run(d.event,{self:e});return;}
    const lines=[];
    if(d.gold){st.gold+=d.gold;lines.push(`${d.gold}${D.config.currency||'G'} を 手に入れた！`);}
    const id=d.item||d.equip||d.gem;
    if(id){G.sys.give(id,d.n||1);lines.push(`${G.sys.nameOf(id)}${(d.n||1)>1?' を '+(d.n)+'こ':' を'} 手に入れた！`);}
    if(d.battle){await G.ev.run([{say:'宝箱は 魔物だった！'},{battle:d.battle}]);}
    await G.ui.say({text:'宝箱を開けた！\n'+lines.join('\n')});
  }finally{F.lock=Math.max(0,F.lock-1);}
}
async function savePoint(e){
  F.lock++;
  try{
    if(e.def.heal){G.sys.healAll();G.sfx('heal');}
    await G.menu.saveMenu('save');
  }finally{F.lock=Math.max(0,F.lock-1);}
}
/* ---------- scripted movement (used by events) ---------- */
function parsePath(path,from){
  const steps=[];
  if(typeof path==='string'){
    const m=/^to\s*(-?\d+)\s*,\s*(-?\d+)$/.exec(path.trim());
    if(m)return pathTo(from,[+m[1],+m[2]]);
    const re=/([UDLR])(\d*)/gi;let mm;
    while((mm=re.exec(path))){const d={U:'up',D:'down',L:'left',R:'right'}[mm[1].toUpperCase()];const n=mm[2]?+mm[2]:1;for(let i=0;i<n;i++)steps.push(d);}
    return steps;
  }
  if(Array.isArray(path)){
    let cur=[from[0],from[1]];
    for(const pt of path){
      if(typeof pt==='string'){steps.push(...parsePath(pt,cur));continue;}
      const[x,y]=pt;while(cur[0]!==x){const d=x>cur[0]?'right':'left';steps.push(d);cur[0]+=x>cur[0]?1:-1;}while(cur[1]!==y){const d=y>cur[1]?'down':'up';steps.push(d);cur[1]+=y>cur[1]?1:-1;}
    }
  }
  return steps;
}
function pathTo(from,to){
  const M=F.map;const key=(x,y)=>y*M.w+x;const prev=new Map();const q=[from];prev.set(key(...from),null);
  while(q.length){const[x,y]=q.shift();if(x===to[0]&&y===to[1])break;
    for(const d of ['up','down','left','right']){const[dx,dy]=DIRS[d];const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=M.w||ny>=M.h)continue;
      if(M.isSolid(nx,ny)&&!(nx===to[0]&&ny===to[1]))continue;const k=key(nx,ny);if(prev.has(k))continue;prev.set(k,[x,y,d]);q.push([nx,ny]);}}
  const out=[];let k=key(...to);if(!prev.has(k))return parsePath([to],from);
  while(prev.get(k)){const[x,y,d]=prev.get(k);out.unshift(d);k=key(x,y);}
  return out;
}
function moveEnt(e,path,o={}){
  const isP=e==='player';const from=isP?[F.pl.x,F.pl.y]:[e.x,e.y];
  const steps=parsePath(path,from);
  return new Promise(res=>{
    const job={steps,speed:o.speed||(isP?6.5:4),res,face:o.face,anim:o.anim!==false};
    if(isP)F.pl.job=job;else{e.job=job;e.moving=false;}
    if(!steps.length){if(isP)F.pl.job=null;else e.job=null;if(o.face){if(isP)F.pl.dir=o.face;else e.dir=o.face;}res();}
  });
}
function stepJob(o,dt,isP){
  const job=o.job;if(!job)return;
  if(!o.moving){
    if(!job.steps.length){o.job=null;if(job.face)o.dir=job.face;job.res();return;}
    const d=job.steps.shift();
    if(d==='wait'){return;}
    o.dir=d;const[dx,dy]=DIRS[d];
    if(isP){o.mx=dx;o.my=dy;o.t=0;o.moving=true;o.speed=job.speed/6.5;}
    else{o.mfrom=[o.x,o.y];o.x+=dx;o.y+=dy;o.mt=0;o.moving=true;o.mspeed=job.speed;}
  }
}
/* ---------- NPC autonomous movement ---------- */
function npcAI(e,dt){
  const mv=e.def.move;if(!mv||e.job||e.moving||F.lock>0)return;
  const m=typeof mv==='string'?{type:mv}:mv;
  e.wT-=dt;if(e.wT>0)return;
  if(m.type==='wander'){
    e.wT=U.rnd(m.min||1.2,m.max||3.5);const d=U.pick(['up','down','left','right']);const[dx,dy]=DIRS[d];const nx=e.x+dx,ny=e.y+dy;const r=m.radius??2;
    e.dir=d;if(Math.abs(nx-e.home.x)<=r&&Math.abs(ny-e.home.y)<=r&&passable(nx,ny,e))stepEnt(e,dx,dy,m.speed||2.5);
  }else if(m.type==='patrol'&&m.path&&m.path.length){
    e.wT=m.pause||0.05;const tgt=m.path[e.pi%m.path.length];
    if(e.x===tgt[0]&&e.y===tgt[1]){e.pi++;e.wT=m.wait||0.6;return;}
    const dx=Math.sign(tgt[0]-e.x),dy=dx?0:Math.sign(tgt[1]-e.y);
    if(passable(e.x+dx,e.y+dy,e))stepEnt(e,dx,dy,m.speed||2.5);else{e.dir=dirOf(dx,dy);e.wT=.5;}
  }else if(m.type==='turn'){e.wT=U.rnd(1.5,4);e.dir=U.pick(['up','down','left','right']);}
  else if(m.type==='face'){e.wT=.2;const dx=F.pl.x-e.x,dy=F.pl.y-e.y;e.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}
}
function stepEnt(e,dx,dy,speed){e.dir=dirOf(dx,dy);e.mfrom=[e.x,e.y];e.x+=dx;e.y+=dy;e.mt=0;e.moving=true;e.mspeed=speed;}
function entTick(e,dt){
  e.anim+=dt;
  if(e.emote){e.emote.t-=dt;if(e.emote.t<=0){const r=e.emote.res;e.emote=null;if(r)r();}}
  if(e.moving){e.mt+=dt*e.mspeed;if(e.mt>=1){e.moving=false;e.mt=0;e.mfrom=null;}
    const t=Math.min(1,e.mt);e.fx=e.mfrom?e.mfrom[0]+(e.x-e.mfrom[0])*t:e.x;e.fy=e.mfrom?e.mfrom[1]+(e.y-e.mfrom[1])*t:e.y;}
  else{e.fx=e.x;e.fy=e.y;}
  if(!e.moving)stepJob(e,dt,false);
  npcAI(e,dt);
}
/* ---------- camera ---------- */
function camera(){
  const M=F.map,p=F.pl;let ox,oy;
  const px=(p.x+(p.moving?p.mx*p.t:0))*TS,py=(p.y+(p.moving?p.my*p.t:0))*TS;
  if(F.cam.mode==='fixed'){ox=F.cam.x*TS;oy=F.cam.y*TS;}else{ox=px;oy=py;}
  let cx=ox-W/2+TS/2,cy=oy-H/2+TS/2;
  cx=M.w*TS<=W?(M.w*TS-W)/2:U.clamp(cx,0,M.w*TS-W);cy=M.h*TS<=H?(M.h*TS-H)/2:U.clamp(cy,0,M.h*TS-H);
  return[Math.round(cx),Math.round(cy),px,py];
}
function panCamera(x,y,sec){
  const[cx,cy]=camera();const from=[(cx+W/2-TS/2)/TS,(cy+H/2-TS/2)/TS];
  F.cam={mode:'fixed',x:from[0],y:from[1]};
  if(!sec){F.cam.x=x;F.cam.y=y;return Promise.resolve();}
  return new Promise(res=>{F.cam.pan={from,to:[x,y],t:0,d:sec,res};});
}
function camFollow(sec){
  if(!sec||F.cam.mode!=='fixed'){F.cam={mode:'follow'};return Promise.resolve();}
  return panCamera(F.pl.x,F.pl.y,sec).then(()=>{F.cam={mode:'follow'};});
}
/* ---------- scene ---------- */
const SCENE={name:'field',playtime:true,
  tick(dt){
    if(!F.map)return;
    for(const e of F.ents)entTick(e,dt);
    if(F.cam.pan){const pn=F.cam.pan;pn.t+=dt;const t=Math.min(1,pn.t/pn.d),s=t*t*(3-2*t);F.cam.x=pn.from[0]+(pn.to[0]-pn.from[0])*s;F.cam.y=pn.from[1]+(pn.to[1]-pn.from[1])*s;if(t>=1){F.cam.pan=null;pn.res();}}
    if(F.nameT>0)F.nameT-=dt;
    const p=F.pl;
    if(p.moving){
      p.t+=dt/0.15*p.speed;p.walk+=dt*p.speed;
      if(p.t>=1){p.moving=false;p.x+=p.mx;p.y+=p.my;p.t=0;
        if(p.job){/* scripted */}else{F.lock++;onArrive().catch(e=>console.error(e)).finally(()=>{F.lock=Math.max(0,F.lock-1);});}}
    }
    if(!p.moving&&p.job)stepJob(p,dt,true);
    for(const h of F.tickHooks)try{h(dt);}catch(e){console.error('field tick hook',e);}
  },
  update(dt){
    if(!F.map)return;const p=F.pl;
    if(p.moving||p.job||F.lock>0)return;
    const d=G.input.dirHeld();
    if(d){tryMove(d);return;}
    if(G.P('ok')){interact().catch(e=>console.error(e));return;}
    if(G.P('cancel')||G.P('menu')){if(!S().vars._noMenu){G.sfx('ok');G.menu.open();}}
  },
  draw(ctx){
    if(!F.map){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);return;}
    const M=F.map,st=S();const[cx,cy,ox,oy]=camera();
    ctx.fillStyle=M.def.bgColor||M.ts.bg;ctx.fillRect(0,0,W,H);
    G.tiles.drawLayer(ctx,M,'under',cx,cy,G.time);
    drawMarkers(ctx,M,cx,cy);
    const flying=st.vehicle&&(D.vehicles[st.vehicle]||{}).fly;
    const list=F.ents.filter(e=>!e.gone).map(e=>({e,y:e.below?-1e3+e.fy:e.fy}));
    list.push({p:true,y:p().y+(p().moving?p().my*p().t:0)});
    list.sort((a,b)=>a.y-b.y);
    for(const it of list){
      if(it.p){if(!flying)drawPlayer(ctx,ox-cx,oy-cy);continue;}
      drawEnt(ctx,it.e,it.e.fx*TS-cx,it.e.fy*TS-cy);
    }
    G.tiles.drawLayer(ctx,M,'over',cx,cy,G.time);
    if(flying)drawPlayer(ctx,ox-cx,oy-cy);
    for(const e of F.ents)if(e.emote)drawEmote(ctx,e.fx*TS-cx,e.fy*TS-cy,e.emote.icon);
    if(F.pl.emote)drawEmote(ctx,ox-cx,oy-cy,F.pl.emote.icon);
    for(const lb of M.def.labels||[]){if(lb.if&&!G.sys.cond(lb.if))continue;const sx=lb.x*TS-cx,sy=lb.y*TS-cy+6;ctx.font=G.F16;const tw=ctx.measureText(lb.text).width;const bx=sx+((lb.w||1)*TS-tw)/2-6;ctx.fillStyle='#2a1a10';ctx.fillRect(bx-2,sy-2,tw+16,24);ctx.fillStyle='#7a5434';ctx.fillRect(bx,sy,tw+12,20);G.ui.txt(lb.text,bx+6,sy+2,'#fff4d8');}
    if(M.def.dark){const g=ctx.createRadialGradient(ox-cx+16,oy-cy+12,M.def.darkInner||60,ox-cx+16,oy-cy+12,M.def.darkOuter||300);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${M.def.dark===true?.6:M.def.dark})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
    if(M.def.tint){const c=U.parseColor(M.def.tint);ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${c[3]})`;ctx.fillRect(0,0,W,H);}
    if(F.nameT>0&&M.def.name&&!G.ui.topModal()){ctx.globalAlpha=Math.min(1,F.nameT/.4);const tw=G.ui.measure(M.def.name)+40;G.ui.win(12,12,tw,40);G.ui.txt(M.def.name,32,23);ctx.globalAlpha=1;}
  }};
const p=()=>F.pl;
function leaderSprite(){if(F.pl.sprite)return F.pl.sprite;const l=G.sys.leader();return l?l.sprite:'__fallback';}
function drawPlayer(ctx,x,y){
  const st=S(),pl=F.pl;
  if(st.vehicle){const vd=D.vehicles[st.vehicle]||{};const spr=vd.sprite||st.vehicle;
    if(vd.fly){const bob=Math.sin(G.time*3)*2;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+16,y+26,18,6,0,0,7);ctx.fill();G.gfx.drawChar(ctx,spr,pl.dir,0,x,y,{lift:22+bob});}
    else{const bob=Math.sin(G.time*4)>0?1:0;G.gfx.drawChar(ctx,spr,pl.dir,0,x,y+bob);G.gfx.drawChar(ctx,leaderSprite(),pl.dir,0,x,y-8+bob);}
    return;}
  if(pl.hidden)return;
  const fr=pl.moving?(Math.floor(pl.walk*7)+1)%4:0;
  G.gfx.drawChar(ctx,leaderSprite(),pl.dir,fr,x,y,{scale:FS()});
}
const FS=()=>D.config.fieldScale||0.8;
/* treasure chest: overflows its tile upward, lid + bands + lock, sparkle while unopened */
function drawChest(ctx,x,y,open,col){const b=col||'#b0682a';
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x+1,y+27,30,4);
  ctx.fillStyle='#2a1408';ctx.fillRect(x,y+4,32,26);
  ctx.fillStyle=open?'#5a3218':b;ctx.fillRect(x+2,y+14,28,14);
  if(open){ctx.fillStyle='#1a0a04';ctx.fillRect(x+3,y+6,26,8);ctx.fillStyle=b;ctx.fillRect(x+2,y-2,28,8);ctx.fillStyle='#e8b838';ctx.fillRect(x+2,y-2,28,2);}
  else{ctx.fillStyle=b;ctx.fillRect(x+2,y+6,28,8);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x+4,y+7,24,2);ctx.fillStyle='#2a1408';ctx.fillRect(x+2,y+13,28,2);}
  ctx.fillStyle='#f0c040';ctx.fillRect(x+6,y+(open?14:6),4,open?14:22);ctx.fillRect(x+22,y+(open?14:6),4,open?14:22);
  if(!open){ctx.fillStyle='#ffe890';ctx.fillRect(x+13,y+11,6,8);ctx.fillStyle='#2a1408';ctx.fillRect(x+15,y+14,2,3);
    const t=G.time*2+x*.1;if(Math.sin(t)>.6){ctx.fillStyle='#fff';const sx=x+24,sy=y+2;ctx.fillRect(sx,sy-3,2,8);ctx.fillRect(sx-3,sy,8,2);}}
}
/* entrance / stairs / exit markers: a pulsing gold arrow on every warp tile and on open edge tiles with an exit */
function drawMarkers(ctx,M,cx,cy){
  if(D.config.entranceMarkers===false||(M.def.tileset||'').startsWith('tsw'))return;
  const p=F.pl,t=G.time,bob=Math.round(Math.sin(t*4)*2),a=.75+.25*Math.sin(t*3);
  const arrow=(px,py,dir,col)=>{const c=px+16,m=py+16;
    const bar=(o,w,fill)=>{ctx.fillStyle=fill;if(dir==='down')ctx.fillRect(c-w/2|0,m-6+o+bob,w,3);else if(dir==='up')ctx.fillRect(c-w/2|0,m+6-o-bob,w,3);
      else if(dir==='left')ctx.fillRect(px+10-o-bob+6,m-w/2|0,3,w);else ctx.fillRect(px+19+o+bob-6,m-w/2|0,3,w);};
    for(let i=0;i<6;i++)bar(i*2,18-i*3+2,'#1a1008');for(let i=0;i<6;i++)bar(i*2,Math.max(2,16-i*3),col);};
  ctx.save();ctx.globalAlpha=a;
  for(const w of M.def.warps||[]){if(w.if&&!G.sys.cond(w.if))continue;if(w.hide)continue;
    const n=w.w||1,hh=w.h||1;if(Math.abs(w.x-p.x)>10||Math.abs(w.y-p.y)>8)continue;
    for(let i=0;i<n;i++)for(let j=0;j<hh;j++){const px=(w.x+i)*TS-cx,py=(w.y+j)*TS-cy;
      if(w.stairs){ctx.fillStyle='rgba(255,236,150,.35)';ctx.fillRect(px+2,py+2,28,28);for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#fff4c0':'#e0b040';ctx.fillRect(px+4+k*3,py+6+k*6,24-k*6,4);}}
      else{ctx.fillStyle='rgba(255,224,120,.28)';ctx.fillRect(px+4,py+4,24,24);}
      if(i===(n>>1)&&j===0)arrow(px,py-(w.stairs?20:18),'down','#ffe070');}}
  const ex=M.def.exits;
  if(ex){const W2=M.w,H2=M.h;const edge={up:[0,0,1,0],down:[0,H2-1,1,0],left:[0,0,0,1],right:[W2-1,0,0,1]};
    for(const d of ['up','down','left','right']){if(!ex[d]&&!ex.any)continue;const[x0,y0,dx,dy]=edge[d];const len=dx?W2:H2;
      for(let k=0;k<len;k++){const x=x0+dx*k,y=y0+dy*k;if(Math.abs(x-p.x)>10||Math.abs(y-p.y)>8)continue;if(M.isSolid(x,y))continue;
        arrow(x*TS-cx,y*TS-cy,d,'#ffe070');}}}
  ctx.restore();
}
function drawEnt(ctx,e,x,y){
  const d=e.def;
  if(e.kind==='chest'){
    if(d.look==='none')return;
    const open=S().opened[e.id];
    drawChest(ctx,x,y,open,d.color);
    return;}
  if(e.kind==='save'){
    const t=G.time;ctx.save();ctx.globalAlpha=.35+.2*Math.sin(t*3);G.gfx.disc(ctx,x+16,y+18,12,'#9ef0ff');ctx.restore();
    for(let i=0;i<4;i++){const a=t*2+i*1.57,r=10;ctx.fillStyle=i%2?'#fff':'#bff4ff';ctx.fillRect(Math.round(x+16+Math.cos(a)*r)&~1,Math.round(y+14+Math.sin(a)*r*.5-((t*20+i*8)%16))&~1,2,2);}
    ctx.fillStyle='#e8fbff';ctx.fillRect(x+14,y+8,4,14);ctx.fillRect(x+10,y+12,12,4);
    return;}
  if(e.kind==='sign'&&!d.sprite){
    if(d.draw===false)return;
    ctx.fillStyle='#2a1408';ctx.fillRect(x+14,y+16,4,14);ctx.fillRect(x+4,y+4,24,14);ctx.fillStyle='#a8703c';ctx.fillRect(x+6,y+6,20,10);ctx.fillStyle='#6a4424';ctx.fillRect(x+8,y+9,16,2);ctx.fillRect(x+8,y+12,12,2);
    return;}
  if(e.kind==='vehicle'){const vd=D.vehicles[d.vehicle]||{};
    if(vd.fly){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+16,y+26,16,5,0,0,7);ctx.fill();G.gfx.drawChar(ctx,e.sprite,e.dir,0,x,y,{lift:6+Math.sin(G.time*2)*2});}
    else G.gfx.drawChar(ctx,e.sprite,e.dir,0,x,y+(Math.sin(G.time*3)>0?1:0));
    return;}
  if(!e.sprite)return;
  const set=G.gfx.charSet(e.sprite);
  const moving=e.moving||(e.def.move&&e.def.move!=='turn'&&e.def.move.type!=='turn'&&d.stepInPlace);
  const fr=set.static?0:e.moving?(Math.floor(e.anim*7)+1)%4:(d.stepInPlace?Math.floor(e.anim*3)%4:0);
  G.gfx.drawChar(ctx,set,e.dir,fr,x,y,{alpha:d.alpha,lift:d.lift,scale:(d.scale||1)*(set.static&&!d.scale?1:FS())});
}
function drawEmote(ctx,x,y,icon){
  const bx=x+18,by=y-34;
  ctx.fillStyle='#000';ctx.fillRect(bx-2,by-2,28,24);ctx.fillStyle='#fff';ctx.fillRect(bx,by,24,20);ctx.fillRect(bx+4,by+20,4,4);ctx.fillStyle='#000';ctx.fillRect(bx+2,by+24,2,2);
  const col={'!':'#e02030','?':'#2050e0','♪':'#e02090','…':'#202020','💢':'#e02030','!?':'#e02030'}[icon]||'#202020';
  ctx.font='bold 16px '+G.FF;ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=col;ctx.fillText(icon==='💢'?'#':icon,bx+12,by+2);ctx.textAlign='left';
}
function emote(target,icon,sec=1.1){
  const o=target==='player'?F.pl:target;G.sfx('emote');
  return new Promise(res=>{o.emote={icon,t:sec,res};if(o===F.pl){setTimeout(()=>{},0);}});
}
/* player emote ticking (player isn't an entity) */
const _tick=SCENE.tick;SCENE.tick=function(dt){_tick.call(this,dt);const pe=F.pl.emote;if(pe){pe.t-=dt;if(pe.t<=0){F.pl.emote=null;if(pe.res)pe.res();}}};
function syncState(){const st=S();if(!st||!F.map)return;st.x=F.pl.x;st.y=F.pl.y;st.dir=F.pl.dir;}
Object.assign(F,{SCENE,enter,refresh,ent,entAt,passable,moveEnt,panCamera,camFollow,emote,syncState,board,disembark,zoneAt,checkEncounter,runEnterEvents,playMapMusic,getMap,remap,DIRS,BACK,interact,camera});
})();
