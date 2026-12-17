/* battle.js — ATB battle: units, commands, skills/items, statuses, enemy AI rules & phases, counters, guests/ally AI,
   scripted battles (events, endOn, loseOk), steal/drops, victory rewards, procedural backgrounds, effects. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const ui=()=>G.ui;const S=()=>G.state;const SYS=()=>G.sys;
const BT=G.battle={B:null};
const wait=U.wait;
const F16=G.F16;

/* ---------- backgrounds ---------- */
const BGP={
  field:{kind:'outdoor',sky:['#4a88e0','#bfe4fa'],far:'#6a8ab0',near:'#3e7a3a',ground:['#5aa840','#2e6a22'],specks:['#6cbc4c','#28601e'],clouds:true},
  forest:{kind:'outdoor',sky:['#2a5a3a','#7ab07a'],far:'#1e4a28',near:'#163a1e',ground:['#3e7a30','#1e4a18'],specks:['#4e9a3a','#143010'],trees:'#0e2a14'},
  desert:{kind:'outdoor',sky:['#e0a050','#f8e0a0'],far:'#c08850',near:'#d0a060',ground:['#e8c880','#b08848'],specks:['#f0d898','#a07840']},
  snow:{kind:'outdoor',sky:['#8aa8d0','#e0ecf8'],far:'#b0c4e0',near:'#d8e4f4',ground:['#f0f4fa','#b8c8dc'],specks:['#ffffff','#a8b8d0'],clouds:true},
  swamp:{kind:'outdoor',sky:['#3a4a3a','#7a8a6a'],far:'#3a4a34',near:'#2a3a24',ground:['#4a5a34','#2a3420'],specks:['#5e7040','#1a2414'],trees:'#1a2414'},
  sea:{kind:'sea',sky:['#3a78d8','#c0e0f8'],water:['#2a5cc8','#163a8a'],foam:'#c8e0f8'},
  night:{kind:'outdoor',sky:['#05061a','#2a2a5a'],far:'#1a1a3a',near:'#10102a',ground:['#2a3a4a','#101820'],specks:['#3a4a5a','#0a1018'],stars:true},
  cave:{kind:'cave'},lava:{kind:'cave',lava:true},
  castle:{kind:'indoor',wall:'#5a5a78',mortar:'#3c3c56',floor:['#8a8aa0','#4a4a60'],pillar:'#b8b8d0',banner:'#a81c2c'},
  dungeon:{kind:'indoor',wall:'#34344a',mortar:'#22223a',floor:['#4a4a5e','#22222e'],pillar:'#5a5a70'},
  town:{kind:'indoor',wall:'#e0d0a8',mortar:'#b8a888',floor:['#b8a888','#7a6a50'],pillar:'#8a5a30'},
  void:{kind:'void',sky:['#0a0014','#3a1050'],c:['#7a3aa8','#d070f0','#4020a0']},
  otherworld:{kind:'outdoor',sky:['#1a0a2a','#6a3a7a'],far:'#3a2a5a',near:'#2a1a40',ground:['#5a6a7a','#2a3040'],specks:['#7a8aa0','#1a2030'],stars:true},
};
for(const k in BGP)if(!D.bgs[k])D.bgs[k]=BGP[k];
const bgCache={};
function makeBG(id){
  if(bgCache[id])return bgCache[id];
  let p=D.bgs[id]||D.bgs.field;
  if(p.base)p={...D.bgs[p.base],...p};
  const srand=U.srand,sr=U.sr;
  return bgCache[id]=U.mk(W,304,g=>{
    if(p.draw){p.draw(g,W,304);return;}
    if(p.kind==='outdoor'){
      let gr=g.createLinearGradient(0,0,0,120);gr.addColorStop(0,p.sky[0]);gr.addColorStop(1,p.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,120);
      if(p.stars){srand(9);for(let i=0;i<60;i++){g.fillStyle=sr()<.3?'#fff':'#a8a8d0';g.fillRect(Math.floor(sr()*W/2)*2,Math.floor(sr()*50)*2,2,2);}}
      if(p.clouds){g.fillStyle='#fff';[[60,30,40],[300,46,56],[430,22,34]].forEach(([x,y,w])=>{g.globalAlpha=.8;g.fillRect(x,y,w,8);g.fillRect(x+8,y-6,w-16,6);g.globalAlpha=1;});}
      g.fillStyle=p.far;for(let x=0;x<W;x+=2){const h=20+Math.sin(x*.02)*12+Math.sin(x*.057)*8;g.fillRect(x,120-h,2,h);}
      g.fillStyle=p.near;for(let x=0;x<W;x+=2){const h=8+Math.sin(x*.05+1)*5;g.fillRect(x,120-h,2,h);}
      if(p.trees){srand(4);g.fillStyle=p.trees;for(let i=0;i<16;i++){const x=Math.floor(sr()*W/2)*2,h=30+Math.floor(sr()*30)*2;for(let y=0;y<h;y+=2){const ww=Math.max(2,Math.round(14*(y/h)+2)&~1);g.fillRect(x-ww/2,120-h+y,ww,2);}}}
      gr=g.createLinearGradient(0,120,0,304);gr.addColorStop(0,p.ground[0]);gr.addColorStop(1,p.ground[1]);g.fillStyle=gr;g.fillRect(0,120,W,184);
      srand(7);for(let i=0;i<220;i++){const y=120+Math.pow(sr(),1.3)*184;g.fillStyle=sr()<.5?p.specks[0]:p.specks[1];g.fillRect(Math.floor(sr()*W/2)*2,Math.floor(y/2)*2,2+(y>220?2:0),2);}
    }else if(p.kind==='cave'){
      const lava=!!p.lava;
      let gr=g.createLinearGradient(0,0,0,304);gr.addColorStop(0,'#120a08');gr.addColorStop(.4,lava?'#3a1408':(p.mid||'#2e2018'));gr.addColorStop(1,lava?'#7a2a0a':(p.low||'#4a3626'));g.fillStyle=gr;g.fillRect(0,0,W,304);
      srand(lava?11:5);g.fillStyle='#0a0604';for(let i=0;i<14;i++){const x=Math.floor(sr()*W/2)*2,w=10+Math.floor(sr()*10)*2,h=20+Math.floor(sr()*30)*2;for(let y=0;y<h;y+=2){const ww=Math.max(2,Math.round(w*(1-y/h)/2)*2);g.fillRect(x-ww/2,y,ww,2);}}
      g.fillStyle=lava?'#5a2010':(p.ridge||'#3a2a1e');for(let x=0;x<W;x+=2){const h=40+Math.sin(x*.03)*14+Math.sin(x*.11)*6;g.fillRect(x,150-h*.4,2,h*.4+4);}
      g.fillStyle=lava?'#4a1a0a':(p.floor||'#3e2e22');g.fillRect(0,150,W,154);
      srand(3);for(let i=0;i<200;i++){g.fillStyle=sr()<.5?(lava?'#6a2a12':'#5a4432'):'#20160e';g.fillRect(Math.floor(sr()*W/2)*2,150+Math.floor(sr()*76)*2,2,2);}
      if(lava){for(let i=0;i<5;i++){const x=40+i*110,y=200+(i%2)*50;g.fillStyle='#c83a10';g.fillRect(x-30,y,60,8);g.fillStyle='#f8a020';g.fillRect(x-20,y+2,40,4);}}
    }else if(p.kind==='indoor'){
      g.fillStyle=p.wall;g.fillRect(0,0,W,140);g.fillStyle=p.mortar;for(let r=0;r<9;r++){g.fillRect(0,r*16+14,W,2);for(let x=(r%2)*16;x<W;x+=32)g.fillRect(x,r*16,2,14);}
      const gr=g.createLinearGradient(0,140,0,304);gr.addColorStop(0,p.floor[0]);gr.addColorStop(1,p.floor[1]);g.fillStyle=gr;g.fillRect(0,140,W,164);
      g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<9;i++){const y=140+i*i*2.2;g.fillRect(0,Math.round(y/2)*2,W,2);}
      for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(W/2+i*20,140);g.lineTo(W/2+i*90,304);g.lineTo(W/2+i*90+2,304);g.lineTo(W/2+i*20+2,140);g.fill();}
      for(const x of [40,200,330,470]){g.fillStyle='#1a1a28';g.fillRect(x-14,0,28,150);g.fillStyle=p.pillar;g.fillRect(x-12,0,24,148);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-10,0,6,148);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+4,0,8,148);}
      if(p.banner){for(const x of [120,400]){g.fillStyle=p.banner;g.fillRect(x-14,10,28,70);g.fillStyle='#f0c050';g.fillRect(x-4,30,8,14);}}
    }else if(p.kind==='sea'){
      let gr=g.createLinearGradient(0,0,0,120);gr.addColorStop(0,p.sky[0]);gr.addColorStop(1,p.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,120);
      gr=g.createLinearGradient(0,120,0,304);gr.addColorStop(0,p.water[0]);gr.addColorStop(1,p.water[1]);g.fillStyle=gr;g.fillRect(0,120,W,184);
      srand(2);g.fillStyle=p.foam;for(let i=0;i<70;i++){const y=124+Math.floor(Math.pow(sr(),1.4)*90)*2;g.fillRect(Math.floor(sr()*W/2)*2,y,4+Math.floor((y-120)/30)*2,2);}
      g.fillStyle='#7a4a24';g.fillRect(320,250,W-320,54);g.fillStyle='#a8703c';g.fillRect(320,254,W-320,8);
    }else if(p.kind==='void'){
      const gr=g.createRadialGradient(W/2,150,20,W/2,150,400);gr.addColorStop(0,p.sky[1]);gr.addColorStop(1,p.sky[0]);g.fillStyle=gr;g.fillRect(0,0,W,304);
      srand(13);for(let i=0;i<90;i++){g.fillStyle=p.c[i%3];const s=2+Math.floor(sr()*3)*2;g.globalAlpha=.3+sr()*.6;g.fillRect(Math.floor(sr()*W/2)*2,Math.floor(sr()*152)*2,s,s);}g.globalAlpha=1;
      g.strokeStyle='rgba(200,120,255,.25)';for(let i=0;i<8;i++){g.beginPath();g.ellipse(W/2,230,60+i*40,10+i*7,0,0,7);g.stroke();}
    }
  });
}
BT.makeBG=makeBG;

/* ---------- units ---------- */
function heroUnit(c,guest){
  const st=SYS().stats(c);
  const u={side:'hero',ch:c,id:c.id,name:c.name,sprite:c.sprite,st:{...st},hp:c.hp,mhp:st.mhp,mp:c.mp,mmp:st.mmp,
    status:{},row:c.row,atb:0,queued:false,traits:st.traits,el:st.el,immune:st.immune,ox:0,tox:0,pose:null,poseT:0,flash:0,shake:0,
    defending:false,guest:!!guest,tick:0,stats:st};
  for(const k in c.status||{})u.status[k]={...c.status[k]};
  if(u.hp<=0){u.hp=0;u.status.ko={};}
  const auto={autoHaste:'haste',autoProtect:'protect',autoShell:'shell',autoRegen:'regen',autoReflect:'reflect',autoFloat:'float',autoBerserk:'berserk'};
  for(const t of st.traits)if(auto[t])u.status[auto[t]]={t:Infinity,perm:true};
  if(typeof D.config.heroUnitHook==='function'){try{D.config.heroUnitHook(u,c,!!guest);}catch(e){console.error(e);}}   // chapter additions (ch4)
  return u;
}
function guestUnit(g){
  const o=typeof g==='string'?{id:g}:g;const d=D.chars[o.id];if(!d)return null;
  const c=SYS().makeChar(o.id,{lv:o.lv});const u=heroUnit(c,true);u.ai=o.ai||d.ai||'auto';u.guestDef=d;return u;
}
function enemyUnit(id,lv){
  const d=D.enemies[id];if(!d){console.warn('unknown enemy',id);return null;}
  const sc=lv?G.rules.enemyScale(d,lv):1;
  const n=v=>Math.round((v||0)*sc);
  const st={lv:lv||d.lv||1,atk:n(d.atk||8),str:n(d.str!=null?d.str:Math.round((d.atk||8)*.6)),mag:n(d.mag||4),def:n(d.def||0),mdef:n(d.mdef||0),
    agi:d.agi||8,eva:d.eva||0,meva:d.meva||0,luck:d.luck||5,hit:d.hit||95,vit:0,spr:0};
  const mhp=n(d.hp||10);
  const u={side:'enemy',id,d,name:d.name||id,sprite:d.sprite||id,st,hp:mhp,mhp,mp:n(d.mp||0)||d.mp||0,mmp:n(d.mp||0)||d.mp||0,
    status:{},row:'front',atb:U.rnd(0,55),queued:false,traits:d.traits||[],
    el:{weak:d.weak||[],resist:d.resist||[],absorb:d.absorb||[],immune:d.nullify||[]},immune:d.immune||(d.boss?['stop','petrify','doom','confuse','sleep']:[]),
    exp:n(d.exp||0),gold:n(d.gold||0),jp:d.jp??1,ap:d.ap??1,drops:d.drops||[],steal:(d.steal||[]).slice(),stolen:false,
    flash:0,shake:0,fade:1,turn:0,phase:-1,used:{},boss:!!d.boss,tick:0,scale:d.scale};
  for(const s of d.status||[])u.status[s]={t:Infinity,perm:true};
  return u;
}
const alive=u=>u&&!u.status.ko&&!u.status.petrify&&u.hp>0;
const canAct=u=>alive(u)&&!u.status.stop&&!u.status.sleep;
function heroes(){return BT.B.heroes;}
function liveHeroes(){return BT.B.heroes.filter(alive);}
function liveEnemies(){return BT.B.enemies.filter(alive);}
function sideOf(u,same){const h=u.side==='hero';return(same?h:!h)?BT.B.heroes:BT.B.enemies;}

/* ---------- layout ---------- */
const SLOTS={1:[[160,170]],2:[[100,140],[240,200]],3:[[100,110],[238,166],[108,236]],4:[[100,112],[238,168],[108,238],[236,262]],
  5:[[80,100],[210,120],[90,186],[230,206],[120,266]],6:[[80,96],[220,110],[80,180],[220,196],[80,262],[220,272]],
  7:[[60,100],[170,96],[280,120],[70,186],[190,196],[290,214],[130,268]],8:[[60,96],[170,96],[280,110],[60,180],[170,186],[280,200],[110,266],[230,272]]};
function layoutEnemies(B,grp){
  const n=B.enemies.length;const sl=SLOTS[Math.min(8,n)]||SLOTS[8];
  B.enemies.forEach((e,i)=>{const g=grp&&grp[i]&&typeof grp[i]==='object'?grp[i]:{};
    if(g.x!=null){e.x=g.x;e.y=g.y;}else if(n===1&&e.boss){e.x=160;e.y=150;}else{e.x=sl[i][0];e.y=sl[i][1];}
    e.bx=e.x;e.by=e.y;});
}
function heroXY(i,u){const B=BT.B;const n=B.heroes.length;const HL=D.config.battleHeroLayout;let sp=n>4?50:62,y0=n>4?100:110;
  if(HL){y0=HL.y0;sp=n>1?Math.min(HL.sp,(HL.y1-HL.y0)/(n-1)):0;}const back=(u.row==='back')!==!!B.backAttack;return[392+i*18+(back?28:0),y0+i*sp];}
function heroPos(u){const i=BT.B.heroes.indexOf(u);const[x,y]=heroXY(i,u);return[x+u.ox+16,y-20];}
function unitPos(u){return u.side==='hero'?heroPos(u):[u.x,u.y];}

/* ---------- setup ---------- */
function groupDef(g){
  if(!g)return{enemies:[]};
  if(typeof g==='string'){const d=D.groups[g];if(d)return d;if(D.enemies[g])return{enemies:[g]};console.warn('unknown group',g);return{enemies:[]};}
  if(Array.isArray(g))return{enemies:g};
  return g;
}
function setup(opts){
  const grp=groupDef(opts.group||opts.enemies);
  const o={...grp,...opts};
  const B={opts:o,heroes:[],enemies:[],queue:[],busy:false,cmd:null,pops:[],fx:[],msg:'',msgT:0,t:0,phase:'trans',actions:0,
    turn:1,firedEvents:new Set(),result:null,log:[],bg:o.bg||'field',evRunning:false,lastHit:null,stealLog:[],resolve:null,turnCount:0};
  for(const c of SYS().party())B.heroes.push(heroUnit(c));
  for(const g of U.arr(o.guests)){const u=guestUnit(g);if(u)B.heroes.push(u);}
  for(const c of SYS().party())for(const k in c.status)if(D.statuses[k]&&!D.statuses[k].persist)delete c.status[k];
  const lvRange=o.lv;
  for(const e of grp.enemies||[]){const id=typeof e==='string'?e:e.id;const u=enemyUnit(id,(typeof e==='object'&&e.lv)||lvRange);if(u)B.enemies.push(u);}
  // letter suffixes for duplicates
  const cnt={};B.enemies.forEach(e=>cnt[e.name]=(cnt[e.name]||0)+1);const seen={};
  B.enemies.forEach(e=>{if(cnt[e.name]>1){seen[e.name]=seen[e.name]||0;e.name+='ABCDEFGH'[seen[e.name]++];}});
  BT.B=B;layoutEnemies(B,grp.enemies);
  B.boss=!!o.boss||B.enemies.some(e=>e.boss);
  B.canFlee=!(o.noFlee||o.boss||B.boss&&o.noFlee!==false||grp.noFlee);
  // preemptive / back attack
  const tr=liveHeroes().flatMap(u=>u.traits);
  if(o.preempt||(o.random&&!o.noAmbush&&U.chance((D.config.preemptiveRate||6)*(tr.includes('preemptive')?3:1))))B.preempt=true;
  else if(o.back||(o.random&&!o.noAmbush&&!tr.includes('noBackAttack')&&U.chance(D.config.backAttackRate||6)))B.backAttack=true;
  B.heroes.forEach(h=>{h.atb=alive(h)?(B.preempt?100:B.backAttack?U.rnd(0,20):U.rnd(20,70)):0;});
  B.enemies.forEach(e=>{e.atb=B.preempt?0:B.backAttack?U.rnd(60,95):e.atb;});
  B.combatants=B.heroes.filter(alive).length+B.enemies.length;
  B.events=[...(grp.events||[]),...(opts.events&&opts.events!==grp.events?opts.events:[])];
  for(const e of B.enemies)for(const ev of e.d.events||[])B.events.push({...ev,enemy:ev.enemy??B.enemies.indexOf(e)});
  return B;
}
/* ---------- run ---------- */
async function run(opts={}){
  if(BT.B){console.warn('battle already running');return'busy';}
  const prev=G.scene;
  const snap=U.mk(W,H,g=>g.drawImage(G.cv,0,0));
  const B=setup(opts);
  if(!B.enemies.length){BT.B=null;console.warn('battle with no enemies');return'win';}
  S().battles++;
  B.snap=snap;B.prevScene=prev;
  G.audio.stop();
  if(!opts.noTransition){G.sfx('enc');B.phase='trans';G.setScene(SCENE);await wait(900);}
  else G.setScene(SCENE);
  G.fx.setFade(1);B.phase='intro';B.t=0;
  G.audio.play(B.opts.music||(B.boss?D.config.bossMusic:D.config.battleMusic)||'battle',true);
  await G.fx.fade(0,.3);
  const result=await new Promise(res=>{B.resolve=res;});
  // write back
  for(const u of B.heroes){if(u.guest)continue;const c=u.ch;c.hp=Math.max(0,Math.min(u.hp,u.mhp));c.mp=Math.max(0,Math.min(u.mp,u.mmp));
    c.status={};for(const k in u.status){const sd=D.statuses[k];if(sd&&sd.persist&&!u.status[k].perm)c.status[k]={};}if(u.status.ko||u.hp<=0){c.hp=0;c.status.ko={};}}
  let res=result;
  if(result==='lose'){
    if(B.opts.loseOk){for(const c of SYS().party())if(c.hp<=0){c.hp=1;delete c.status.ko;}}
    else{await G.fx.fade(1,.6);BT.B=null;await G.scenes.gameOver();return'gameover';}
  }
  await G.fx.fade(1,.3);
  BT.B=null;
  if(prev&&prev!==SCENE)G.setScene(prev);
  if(G.scene===G.field.SCENE)G.field.playMapMusic();
  G.input.clear();
  await G.fx.fade(0,.3);
  return res;
}
BT.run=run;
function finish(result){const B=BT.B;if(!B||B.result)return;B.result=result;B.phase='done';closeCmd();setTimeout(()=>{if(B.resolve)B.resolve(result);},0);}
BT.endNow=r=>{const B=BT.B;if(!B)return;B.forcedEnd=r;};
BT.damage=(t,a,o)=>damage(t,a,o);

/* ---------- messages & pops ---------- */
function pop(x,y,t,col){BT.B.pops.push({x,y,txt:String(t),col,t:0});}
function showMsg(s,t=1.2){BT.B.msg=s;BT.B.msgT=t;}
BT.message=async(s,t=1.4)=>{showMsg(s,t);await wait(t*1000);};
function fx(k,x,y,d=.6,extra){BT.B.fx.push({k,x,y,t:0,d,...extra});}
const setPose=(u,p,t)=>{u.pose=p;u.poseT=t;};

/* ---------- elements / statuses ---------- */
function elemMult(t,els){
  els=U.arr(els).filter(Boolean);if(!els.length)return 1;
  let m=1,abs=false,nul=false,weak=false,res=false;
  for(const el of els){if(t.el.absorb.includes(el))abs=true;else if(t.el.immune.includes(el)||(el==='earth'&&t.status.float))nul=true;else if(t.el.weak.includes(el))weak=true;else if(t.el.resist.includes(el))res=true;}
  if(abs)return -1;if(nul)return 0;if(weak)m=2;if(res)m*=.5;return m;
}
function addStatus(t,s,src){
  if(!alive(t)&&s!=='ko')return false;
  if(t.immune.includes(s))return false;
  const sd=D.statuses[s]||{};
  if(s==='ko'){t.hp=0;t.status={ko:{}};onKO(t);return true;}
  if(s==='petrify'){t.status.petrify={};t.atb=0;onKO(t);return true;}
  if(s==='haste')delete t.status.slow;if(s==='slow')delete t.status.haste;
  t.status[s]={t:sd.time||30,n:sd.count};
  if(s==='stop'||s==='sleep'){t.atb=Math.min(t.atb,99);dequeue(t);}
  if(s==='confuse'||s==='berserk')dequeue(t);
  return true;
}
function removeStatus(t,s){if(t.status[s]){delete t.status[s];return true;}return false;}
function dequeue(u){const B=BT.B;B.queue=B.queue.filter(q=>q.src!==u);u.queued=false;if(B.cmd&&B.cmd.u===u)closeCmd();}
function onKO(u){u.atb=0;dequeue(u);for(const k in u.status)if(k!=='ko'&&k!=='petrify')delete u.status[k];if(u.side==='enemy'){G.sfx('die');}}
function damage(t,amt,o={}){
  const B=BT.B;const[x,y]=unitPos(t);
  amt=Math.round(amt);
  if(amt<0){const h=Math.min(t.mhp-t.hp,-amt);t.hp+=h;pop(x,y,-amt,'#78f878');return-h;}
  if(o.mp){const v=Math.min(t.mp,amt);t.mp-=v;pop(x,y,v,'#88c8ff');return v;}
  amt=Math.min(9999,Math.max(0,amt));
  if(t.d&&t.d.metal&&amt>0)amt=o.crit?3:1;
  if(B.god&&t.side==='hero')amt=0;
  t.hp=Math.max(0,t.hp-amt);t.flash=.3;t.shake=.3;pop(x,y,amt,o.crit?'#ffe060':'#fff');
  if(t.status.sleep&&o.physical){delete t.status.sleep;}
  if(t.status.confuse&&o.physical&&U.chance(50))delete t.status.confuse;
  if(t.hp<=0&&!t.status.ko){t.status.ko={};onKO(t);}
  else if(t.side==='enemy')checkPhase(t);
  return amt;
}
function heal(t,amt){const[x,y]=unitPos(t);amt=Math.round(amt);const v=Math.min(t.mhp-t.hp,amt);t.hp+=v;pop(x,y,amt,'#78f878');return v;}

/* ---------- action execution ---------- */
function pickTargets(a){
  const B=BT.B,src=a.src;
  const sk=a.skill?D.skills[a.skill]:a.item?SYS().itemDef(a.item):null;
  const tg=a.tgt||(sk&&sk.target)||'enemy';
  const foes=sideOf(src,false),friends=sideOf(src,true);
  const liveF=foes.filter(alive),liveA=friends.filter(alive);
  const wantsDead=sk&&(sk.revive||tg==='dead');
  if(a.targets){
    let ts=a.targets.filter(t=>wantsDead?!alive(t)&&!t.status.petrify||alive(t)&&!sk.deadOnly:alive(t));
    if(!ts.length&&!a.all){const pool=a.targets[0]&&a.targets[0].side===src.side?(wantsDead?friends.filter(u=>!alive(u)):liveA):liveF;if(!pool.length)return[];ts=[U.pick(pool)];}
    if(a.all){const pool=a.targets[0]?sideOf(a.targets[0],true):liveF;return pool.filter(u=>wantsDead?true:alive(u));}
    return ts;
  }
  switch(tg){
    case'enemies':return liveF;case'allies':return liveA;case'self':return[src];
    case'everyone':return[...liveA,...liveF];
    case'dead':return friends.filter(u=>!alive(u)).slice(0,1);
    case'ally':return liveA.length?[liveA.reduce((a,b)=>b.hp/b.mhp<a.hp/a.mhp?b:a)]:[];
    default:return liveF.length?[U.pick(liveF)]:[];
  }
}
async function runAction(a){
  const B=BT.B;B.busy=true;
  try{await doAction(a);}catch(err){console.error(err);}
  if(BT.B!==B)return;
  if(a.src&&!a.counter&&!a.keepAtb){a.src.atb=a.quickAtb||0;a.src.queued=false;}
  if(a.src&&!a.counter)a.src.defending=a.type==='defend';
  if(!a.counter&&!a.phase){B.actions++;B.turn=1+Math.floor(B.actions/Math.max(1,B.combatants));}
  B.busy=false;
  await afterAction();
}
async function afterAction(){
  const B=BT.B;if(!B||B.result)return;
  await checkEvents();
  if(!BT.B||B.result)return;
  checkEnd();
}
function checkEnd(){
  const B=BT.B;if(B.result||B.phase!=='run')return;
  if(B.forcedEnd){const r=B.forcedEnd;B.forcedEnd=null;if(r==='win')return winBattle();if(r==='lose')return loseBattle();return finishEnd(r);}
  const eo=B.opts.endOn;
  if(eo){
    if(eo.turns&&B.turn>eo.turns)return finishEnd('end');
    if(eo.enemyHpBelow!=null){const list=eo.enemy!=null?[B.enemies[eo.enemy]||B.enemies.find(e=>e.id===eo.enemy)]:B.enemies;if(list.some(e=>e&&e.hp/e.mhp*100<=eo.enemyHpBelow))return finishEnd('end');}
    if(eo.partyHpBelow!=null&&B.heroes.some(h=>!h.guest&&h.hp/h.mhp*100<=eo.partyHpBelow))return finishEnd('end');
  }
  if(!liveEnemies().length)return winBattle();
  if(!B.heroes.some(h=>!h.guest&&alive(h)))return loseBattle();
}
function finishEnd(r){const B=BT.B;if(B.opts.rewardsOnEnd)return winBattle(r);B.phase='ending';closeCmd();B.queue=[];setTimeout(()=>finish(r),600);}
async function doAction(a){
  const B=BT.B,u=a.src;
  if(a.type==='phase')return doPhase(a);
  if(!alive(u)||(!a.counter&&!canAct(u)&&!a.forced))return;
  if(a.say){await sayLine(u,a.say);}
  switch(a.type){
    case'attack':return doAttack(a);
    case'skill':return doSkill(a);
    case'item':return doItem(a);
    case'defend':u.defending=true;showMsg(u.name+'は 身をまもっている',.9);await wait(400);return;
    case'row':u.row=u.row==='front'?'back':'front';if(u.ch)u.ch.row=u.row;showMsg(u.name+'は 隊列を かえた',.9);await wait(400);return;
    case'flee':return doFlee(a);
    case'eflee':{showMsg(a.msg||u.name+'は にげだした',1);G.sfx('flee');u.fled=true;u.exp=0;u.gold=0;u.jp=0;u.ap=0;u.drops=[];u.hp=0;u.status={ko:{}};u.fade=0;onKO(u);await wait(600);return;}
    case'wait':showMsg(a.msg||u.name+'は ようすを うかがっている',.9);await wait(500);return;
    case'nothing':if(a.msg){showMsg(a.msg,1);await wait(700);}return;
  }
}
async function sayLine(u,line){
  const lines=U.arr(line);
  for(const l of lines){const o=typeof l==='string'?{text:l,who:u.name}:l;await ui().say({text:o.text,who:o.who===undefined?u.name:o.who,face:o.face,pos:'top'});}
}
async function approach(u){if(u.side==='hero'){u.tox=-36;await wait(140);}else{u.flash=.35;await wait(260);}}
async function retreat(u){if(u.side==='hero'){await wait(200);u.tox=0;await wait(160);}else await wait(250);}
async function doAttack(a){
  const u=a.src;let ts=pickTargets({...a,tgt:'enemy'});
  if(u.status.confuse&&!a.targets){const pool=[...liveHeroes(),...liveEnemies()].filter(x=>x!==u);ts=pool.length?[U.pick(pool)]:[];}
  if(!ts.length)return;let t=ts[0];
  // cover: a front-row hero with 'cover' protects a low-HP ally from physical attacks
  if(t.side==='hero'&&t.hp<t.mhp/4){const cv=liveHeroes().find(h=>h!==t&&h.traits.includes('cover')&&canAct(h));if(cv){showMsg(cv.name+'が かばった！',.9);t=cv;}}
  await approach(u);
  const hits=[];
  if(u.side==='hero'){hits.push({atk:u.st.atk,el:u.st.atkEl,onHit:u.st.onHit,hit:u.st.hit});if(u.st.dual)hits.push({atk:u.st.atk2,el:u.st.atkEl2,onHit:u.st.onHit2,hit:u.st.hit2});
    if(u.traits.includes('double')||u.traits.includes('doubleHit'))hits.push({...hits[0]});}
  else{const at=u.d.attack||{};hits.push({atk:u.st.atk,el:at.el?[at.el]:[],onHit:at.onHit||at.status||{},hit:u.st.hit,power:at.power||1});for(let i=1;i<(at.hits||1);i++)hits.push({...hits[0]});}
  const at=u.side==='enemy'?u.d.attack||{}:{};
  if(at.name)showMsg(at.name,1);
  for(const h of hits){
    if(!alive(t)){const pool=sideOf(u,false).filter(alive);if(!pool.length)break;t=U.pick(pool);}
    const[x,y]=unitPos(t);
    if(u.side==='hero')setPose(u,'attack',.45);
    fx(at.fx||(u.side==='hero'?'slash':'claw'),x,y,.35);G.sfx(at.sfx||'slash');await wait(170);
    const o={atk:h.atk,ranged:u.side==='hero'?u.st.ranged:!!at.ranged,power:h.power||1};
    if(!U.chance(G.rules.physHit(u,t,{hit:h.hit}))){pop(x,y,'MISS','#c8d0ff');await wait(220);continue;}
    o.crit=U.chance(G.rules.critChance(u,t));
    let d=G.rules.physDamage(u,t,o);const m=elemMult(t,h.el);
    if(m===0){pop(x,y,'無効','#c8d0ff');await wait(250);continue;}
    d*=m;G.sfx(o.crit?'crit':'hit');
    const dealt=damage(t,d,{physical:true,crit:o.crit});
    if(m===2)pop(x,y-24,'弱点！','#ffe060');
    if(dealt>0&&u.traits.includes('drain')){heal(u,dealt/4);}
    for(const s in h.onHit||{})if(alive(t)&&U.chance(G.rules.statusHit(u,t,null,h.onHit[s])))if(addStatus(t,s,u))pop(x,y-40,(D.statuses[s]||{}).name||s,(D.statuses[s]||{}).color||'#fff');
    BT.B.lastHit={by:u,kind:'physical'};
    await wait(260);
    if(alive(t)&&dealt>0)queueCounter(t,u,'physical',h.el);
  }
  await retreat(u);
}
function skillMp(u,sk){let mp=sk.mp||0;if(u.traits&&u.traits.includes('mpHalf'))mp=Math.ceil(mp/2);if(u.traits&&u.traits.includes('mpQuarter'))mp=Math.ceil(mp/4);
  for(const t of u.traits||[]){const m=/^mpSave:(\d+)$/.exec(t);if(m)mp=Math.ceil(mp*(100-+m[1])/100);}return mp;}
async function doSkill(a){
  const B=BT.B,u=a.src,sk=D.skills[a.skill];if(!sk){console.warn('unknown skill',a.skill);return;}
  const mods=a.mods||{};
  const isMagic=sk.magic!=null?sk.magic:(sk.type!=='physical'&&!sk.special);
  if(isMagic&&u.status.silence&&!a.counter){showMsg(u.name+'は 魔法を ふうじられている！',1);await wait(700);return;}
  const mp=skillMp(u,sk);
  if(u.mp<mp&&!a.free){showMsg('MPが たりない',.8);await wait(500);return;}
  // item cost (e.g. mixing recipes): sk.items={itemId:n}
  if(sk.items&&u.side==='hero'&&!a.free){for(const k in sk.items)if(SYS().count(k)<sk.items[k]){showMsg('どうぐが たりない',.9);await wait(500);return;}for(const k in sk.items)SYS().take(k,sk.items[k]);}
  if(sk.once&&u.side==='hero'){B.onceUsed=B.onceUsed||{};const ok=u.id+':'+a.skill;if(B.onceUsed[ok]){showMsg('この戦闘では もう使えない',.9);await wait(500);return;}B.onceUsed[ok]=true;}
  if(!a.free)u.mp-=mp;
  showMsg(sk.name,1.4);
  if(u.side==='hero'){u.tox=-28;setPose(u,sk.type==='physical'?'attack':'cast',1.5);}else{u.flash=.4;}
  const[cx,cy]=unitPos(u);
  if(sk.type!=='physical'){fx('cast',cx,cy,.5);G.sfx('magic');}
  await wait(480);
  let ts=pickTargets(a);
  if(!ts.length){await retreat(u);return;}
  const spread=ts.length>1&&!!a.all&&!['enemies','allies','everyone'].includes(sk.target);
  // reflect: single-target magic bounces
  if(isMagic&&sk.reflectable!==false&&ts.length===1){const t=ts[0];if(t.status.reflect&&t!==u){const[x,y]=unitPos(t);fx('reflect',x,y,.4);await wait(300);const pool=sideOf(u,true).filter(alive);if(pool.length){ts=[U.pick(pool)];pop(x,y-30,'リフレク','#f0f0ff');}}}
  for(const t of ts){const[x,y]=unitPos(t);fx(sk.fx||(sk.heal||sk.revive?'heal':'cast'),x,y,sk.fxTime||.7);}
  G.sfx(sk.sfx||sk.fx||'magic');
  if(sk.screen)fx(sk.screen,0,0,.9);
  await wait(sk.fxTime?sk.fxTime*800:520);
  const drain=mods.drain||sk.drain;
  for(const t of ts){
    const r=await applyEffect(u,t,sk,{spread,isMagic});
    if(drain&&r.dmg>0){heal(u,r.dmg*(sk.drainRate||.5));}
    if(alive(t)&&r.dmg>0)queueCounter(t,u,isMagic?'magic':'physical',sk.el);
  }
  if(mods.quick)a.quickAtb=80;
  if(B.fleeOk){B.fleeOk=false;await fleeNow();return;}
  await wait(400);await retreat(u);
}
BT.applyEffect=(...a)=>applyEffect(...a);
async function applyEffect(u,t,sk,o={}){
  const[x,y]=unitPos(t);const res={dmg:0};
  if(sk.steal)return doSteal(u,t,sk);
  if(sk.scan){const w=t.el.weak.map(e=>(D.elements[e]||{}).name||e).join(' ')||'なし';await ui().say({text:`${t.name}　HP ${t.hp}/${t.mhp}\n弱点：${w}`,pos:'top'});return res;}
  if(sk.flee){if(BT.B.canFlee){BT.B.fleeOk=true;}return res;}
  if(sk.revive){if(!alive(t)&&!t.status.petrify){delete t.status.ko;t.hp=Math.max(1,Math.floor(t.mhp*sk.revive));t.atb=0;pop(x,y,'復活','#78f878');}else if(sk.target!=='dead'&&!sk.heal&&!sk.hp){pop(x,y,'MISS','#c8d0ff');}if(!sk.heal&&!sk.hp)return res;}
  if(!alive(t)&&!(sk.target==='dead'))return res;
  const hitCh=sk.hit!=null?sk.hit:100;
  if(sk.power!=null||sk.fixed||sk.gravity||sk.percent||sk.calc){
    if(sk.type==='physical'&&!U.chance(G.rules.physHit(u,t,{hit:hitCh}))){pop(x,y,'MISS','#c8d0ff');return res;}
    let d;
    if(sk.calc)d=sk.calc(u,t,sk,BT.B);
    else if(sk.fixed)d=sk.fixed;
    else if(sk.gravity)d=Math.floor(t.hp*sk.gravity/100);
    else if(sk.percent)d=Math.floor(t.mhp*sk.percent/100);
    else if(sk.type==='physical')d=G.rules.physDamage(u,t,{power:(sk.power||100)/100,ignoreDef:sk.ignoreDef,ranged:sk.ranged||sk.ignoreRow,crit:sk.crit&&U.chance(sk.crit)});
    else d=G.rules.magDamage(u,t,sk,{spread:o.spread});
    if((sk.gravity||sk.percent)&&(t.boss||t.immune.includes('gravity'))){pop(x,y,'無効','#c8d0ff');return res;}
    const m=(sk.fixed||sk.gravity||sk.percent)&&!sk.calc?1:elemMult(t,sk.el);
    if(m===0){pop(x,y,'無効','#c8d0ff');return res;}
    const hits=sk.hits||1;
    for(let i=0;i<hits;i++){
      if(!alive(t))break;
      if(sk.mpDmg){res.dmg+=damage(t,d*m,{mp:true});}
      else{res.dmg+=damage(t,d*m*(hits>1?U.rnd(.85,1.1):1),{physical:sk.type==='physical'});}
      if(m===2&&i===0)pop(x,y-24,'弱点！','#ffe060');
      if(hits>1)await wait(160);
    }
    if(m<0)res.dmg=0;
  }
  if(sk.heal!=null){if(alive(t)){const h=G.rules.healAmount(u,t,sk,{spread:o.spread});if(t.side==='enemy'&&t.d.undead)res.dmg+=damage(t,h);else heal(t,h);}}
  if(sk.hp){if(alive(t))heal(t,sk.hp);}
  if(sk.hpPct){if(alive(t))heal(t,t.mhp*sk.hpPct/100);}
  if(sk.mp&&sk.restoreMp){}
  if(sk.mpRestore||sk.mpPct){if(alive(t)){const v=Math.min(t.mmp-t.mp,Math.round(sk.mpRestore||t.mmp*sk.mpPct/100));t.mp+=v;pop(x,y,v,'#88c8ff');}}
  for(const s of U.arr(sk.cure)){if(removeStatus(t,s)&&s==='ko'){}}
  if(sk.cure&&U.arr(sk.cure).length)pop(x,y-36,'回復','#c8ffd0');
  const add=sk.status||(sk.add?Object.fromEntries(U.arr(sk.add).map(s=>[s,sk.chance||100])):null);
  if(add)for(const s in add){
    if(!alive(t)&&s!=='ko')continue;
    const ch=G.rules.statusHit(u,t,sk,add[s]);
    if(U.chance(ch)&&addStatus(t,s,u)){const sd=D.statuses[s]||{};pop(x,y-40,sd.name||s,sd.color||'#fff');G.sfx(sd.bad?'status':'buff');}
    else if(sk.power==null&&!sk.heal)pop(x,y-40,'MISS','#c8d0ff');
  }
  if(typeof sk.effect==='function'){try{await sk.effect(u,t,sk,BT.B,res);}catch(e){console.error('skill effect',e);}}
  return res;
}
async function doSteal(u,t,sk){
  const[x,y]=unitPos(t);G.sfx('steal');
  if(t.side!=='enemy'||t.stolen||!t.steal.length){showMsg('なにも もっていない',1);await wait(500);return{dmg:0};}
  for(const s of t.steal){if(U.chance(G.rules.stealChance(u,t,s.rate||25))){t.stolen=true;SYS().give(s.item,s.n||1);showMsg(`${SYS().nameOf(s.item)}を ぬすんだ！`,1.4);BT.B.stealLog.push(s.item);await wait(700);return{dmg:0};}}
  showMsg('ぬすめなかった…',1);await wait(500);return{dmg:0};
}
async function doItem(a){
  const u=a.src,id=a.item,d=SYS().itemDef(id);if(!d)return;
  if(u.side==='hero'&&SYS().count(id)<=0){showMsg('どうぐが ない',.8);await wait(400);return;}
  showMsg(d.name,1);u.tox=-28;await wait(250);setPose(u,u.side==='hero'?'item':'cast',.75);
  if(u.side==='hero')SYS().take(id,1);
  const sk=d.use?D.skills[d.use]:d;
  const ts=pickTargets({...a,tgt:a.tgt||sk.target||d.target||'ally'});
  for(const t of ts){const[x,y]=unitPos(t);fx(sk.fx||'heal',x,y,.7);}
  G.sfx(sk.sfx||(sk.power?'fire':'heal'));await wait(420);
  for(const t of ts)await applyEffect(u,t,{...sk,type:sk.type||'item',ignoreDef:sk.ignoreDef},{});
  if(BT.B.fleeOk){BT.B.fleeOk=false;await fleeNow();return;}
  await wait(350);await retreat(u);
}
async function fleeNow(){const B=BT.B;showMsg('うまく にげきれた！',.9);G.sfx('flee');B.heroes.forEach(x=>x.tox=30);B.phase='fled';closeCmd();B.queue=[];await wait(600);finish('flee');}
async function doFlee(a){
  const B=BT.B;showMsg('にげだした…',.9);B.heroes.forEach(x=>x.tox=30);await wait(500);
  if(B.canFlee&&U.chance(G.rules.fleeChance(liveHeroes(),liveEnemies()))){G.sfx('flee');B.phase='fled';closeCmd();B.queue=[];await wait(400);finish('flee');}
  else{showMsg(B.canFlee?'しかし まわりこまれた！':'にげられない！',1);B.heroes.forEach(x=>x.tox=0);await wait(600);}
}
/* ---------- counters / reactions ---------- */
function queueCounter(t,attacker,kind,els){
  const B=BT.B;if(!alive(t)||!canAct(t)||t.side===attacker.side)return;
  if(B.queue.some(q=>q.counter&&q.src===t))return;
  if(t.side==='enemy'){
    for(const r of t.d.counter||[]){
      const c=r.if||{};if(c.hit&&c.hit!=='any'&&c.hit!==kind)continue;if(c.el&&!U.arr(els).includes(c.el))continue;
      if(r.chance!=null&&!U.chance(r.chance))continue;if(!aiCond(t,c))continue;
      const act=buildEnemyAct(t,r,attacker);if(act){act.counter=true;B.queue.unshift(act);}return;
    }
    return;
  }
  // heroes: counter trait (physical only) or counter gems
  if(kind==='physical'&&t.traits.includes('counter')&&U.chance(50)){B.queue.unshift({type:'attack',src:t,targets:[attacker],counter:true});return;}
  if(t.ch){for(const cs of SYS().counterSkills(t.ch)){if(!U.chance(30+cs.lv*10))continue;
    if(cs.skill){const sk=D.skills[cs.skill];if(sk&&t.mp>=skillMp(t,sk)){B.queue.unshift({type:'skill',src:t,skill:cs.skill,targets:sk.target&&['ally','allies','self'].includes(sk.target)?[t]:[attacker],counter:true});return;}}}}
}
/* ---------- enemy AI ---------- */
function aiCond(e,c){
  if(!c)return true;const B=BT.B;
  const hpPct=e.hp/e.mhp*100;
  if(c.hpBelow!=null&&!(hpPct<=c.hpBelow))return false;
  if(c.hpAbove!=null&&!(hpPct>c.hpAbove))return false;
  if(c.turn!=null&&e.turn+1!==c.turn)return false;
  if(c.turnEvery!=null&&((e.turn+1)%c.turnEvery!==0))return false;
  if(c.turnAfter!=null&&!(e.turn+1>c.turnAfter))return false;
  if(c.battleTurn!=null&&B.turn<c.battleTurn)return false;
  if(c.alone&&liveEnemies().filter(x=>x!==e).length>0)return false;
  if(c.allyDead&&!B.enemies.some(x=>x!==e&&!alive(x)))return false;
  if(c.allyHurt!=null&&!sideOf(e,true).some(x=>alive(x)&&x.hp/x.mhp*100<=c.allyHurt))return false;
  if(c.partyStatus&&!liveHeroes().some(h=>h.status[c.partyStatus]))return false;
  if(c.selfStatus&&!e.status[c.selfStatus])return false;
  if(c.notSelfStatus&&e.status[c.notSelfStatus])return false;
  if(c.phase!=null&&e.phase+1!==c.phase)return false;
  if(c.partyHpBelow!=null&&!liveHeroes().some(h=>h.hp/h.mhp*100<=c.partyHpBelow))return false;
  if(c.enemies!=null&&liveEnemies().length!==c.enemies)return false;
  if(c.mpAbove!=null&&e.mp<c.mpAbove)return false;
  if(c.flag&&!SYS().cond(c.flag))return false;
  if(c.cond&&!SYS().cond(c.cond))return false;
  if(c.chance!=null&&!U.chance(c.chance))return false;
  return true;
}
function selectTargets(e,how,sk){
  const foes=sideOf(e,false).filter(alive),friends=sideOf(e,true).filter(alive);
  const B=BT.B;const lo=l=>l.reduce((a,b)=>b.hp/b.mhp<a.hp/a.mhp?b:a,l[0]);const hi=l=>l.reduce((a,b)=>b.hp>a.hp?b:a,l[0]);
  const st=sk&&sk.target;
  if(!how){if(st==='enemies')return{all:true,list:foes};if(st==='allies')return{all:true,list:friends};if(st==='self')return{list:[e]};if(st==='ally')return{list:[lo(friends)]};if(st==='dead'){const d=sideOf(e,true).filter(x=>!alive(x));return{list:d.length?[d[0]]:[]};}how='random';}
  switch(how){
    case'all':return{all:true,list:foes};case'allAllies':return{all:true,list:friends};case'self':return{list:[e]};
    case'lowestHp':return{list:[lo(foes)]};case'highestHp':return{list:[hi(foes)]};case'allyLowest':return{list:[lo(friends)]};
    case'front':{const f=foes.filter(x=>x.row!=='back');return{list:[U.pick(f.length?f:foes)]};}
    case'back':{const f=foes.filter(x=>x.row==='back');return{list:[U.pick(f.length?f:foes)]};}
    case'attacker':{const a=B.lastHit&&B.lastHit.by;return{list:[a&&alive(a)?a:U.pick(foes)]};}
    case'leader':return{list:[foes[0]]};
    case'strongest':return{list:[foes.reduce((a,b)=>b.st.atk+b.st.mag>a.st.atk+a.st.mag?b:a,foes[0])]};
    case'noStatus':{const s=sk&&sk.status?Object.keys(sk.status)[0]:null;const f=s?foes.filter(x=>!x.status[s]):foes;return{list:[U.pick(f.length?f:foes)]};}
    default:return{list:[U.pick(foes)]};
  }
}
function buildEnemyAct(e,r,attacker){
  let use=r.use;if(Array.isArray(use))use=U.pick(use);
  if(r.seq){e.seqI=e.seqI||{};const k=JSON.stringify(r.seq);const i=e.seqI[k]||0;use=r.seq[i%r.seq.length];e.seqI[k]=i+1;}
  if(!use||use==='attack'){const tg=r.target==='attacker'&&attacker?{list:[attacker]}:selectTargets(e,r.target);if(!tg.list.length||!tg.list[0])return null;return{type:'attack',src:e,targets:tg.list,say:r.say};}
  if(use==='nothing'||use==='wait')return{type:'nothing',src:e,msg:r.msg,say:r.say};
  if(use==='flee')return{type:'eflee',src:e,say:r.say,msg:r.msg};
  const sk=D.skills[use];if(!sk){console.warn('enemy skill missing',use);return{type:'attack',src:e,targets:selectTargets(e).list};}
  if(e.mp<(sk.mp||0)&&!r.free)return null;
  const tg=r.target==='attacker'&&attacker?{list:[attacker]}:selectTargets(e,r.target,sk);
  if(!tg.list.length||!tg.list[0])return null;
  return{type:'skill',src:e,skill:use,targets:tg.list,all:tg.all,say:r.say,free:r.free};
}
function enemyChoose(e){
  const ph=e.phase>=0&&e.d.phases?e.d.phases[e.phase]:null;
  const rules=(ph&&ph.ai)||e.d.ai||[{use:'attack'}];
  for(let i=0;i<rules.length;i++){
    const r=rules[i];const key=(e.phase)+':'+i;
    if(r.once&&e.used[key])continue;
    if(!aiCond(e,r.if))continue;
    if(r.chance!=null&&!U.chance(r.chance))continue;
    const act=buildEnemyAct(e,r);if(!act)continue;
    if(r.once)e.used[key]=true;
    return act;
  }
  return{type:'attack',src:e,targets:selectTargets(e).list};
}
/* phase changes */
function checkPhase(e){
  const ph=e.d.phases;if(!ph)return;
  for(let k=ph.length-1;k>e.phase;k--){
    const p=ph[k];if(p.hpBelow!=null&&e.hp/e.mhp*100<=p.hpBelow){
      e.phase=k;BT.B.queue.unshift({type:'phase',src:e,phase:p});return;}
  }
}
async function doPhase(a){
  const e=a.src,p=a.phase;
  if(!alive(e)&&!p.evenIfDead)return;
  e.flash=1;G.sfx(p.sfx||'magic');if(p.flash!==false)G.fx.flash(p.flashColor||'#fff',.4);
  await wait(500);
  if(p.sprite){e.sprite=p.sprite;}
  if(p.name)e.name=p.name;
  if(p.stats)Object.assign(e.st,p.stats);
  if(p.heal){e.hp=Math.min(e.mhp,e.hp+Math.round(e.mhp*p.heal/100));}
  if(p.weak)e.el.weak=p.weak;if(p.resist)e.el.resist=p.resist;if(p.absorb)e.el.absorb=p.absorb;
  if(p.music)G.audio.play(p.music,true);
  if(p.say)await sayLine(e,p.say);
  if(p.event)await runBattleEvent(p.event);
  await wait(200);
}
BT.transform=o=>{const B=BT.B;const e=typeof o.index==='number'?B.enemies[o.index]:B.enemies.find(x=>x.id===o.id)||B.enemies[0];if(!e)return;const n=enemyUnit(o.to,o.lv);if(!n)return;
  Object.assign(e,{id:n.id,d:n.d,name:n.name,sprite:n.sprite,st:n.st,mhp:n.mhp,hp:o.keepHp?Math.min(e.hp,n.mhp):n.mhp,el:n.el,immune:n.immune,exp:n.exp,gold:n.gold,drops:n.drops,steal:n.steal,phase:-1,used:{},boss:n.boss});};
BT.addEnemy=(id,o={})=>{const B=BT.B;const u=enemyUnit(id,o.lv);if(!u)return;B.enemies.push(u);u.x=o.x??U.ri(80,260);u.y=o.y??U.ri(100,260);u.bx=u.x;u.by=u.y;u.atb=0;};
BT.forceUse=async o=>{const B=BT.B;const e=typeof o.index==='number'?B.enemies[o.index]:B.enemies.find(x=>x.id===o.id)||liveEnemies()[0];if(!e)return;const sk=D.skills[o.skill];
  const tg=o.target?selectTargets(e,o.target,sk):selectTargets(e,null,sk);await doAction(o.skill==='attack'||!o.skill?{type:'attack',src:e,targets:tg.list,forced:true}:{type:'skill',src:e,skill:o.skill,targets:tg.list,all:tg.all,free:true,forced:true});};
/* ---------- guests / auto heroes ---------- */
function autoHeroAct(u){
  if(u.status.berserk){const f=liveEnemies();return f.length?{type:'attack',src:u,targets:[U.pick(f)]}:null;}
  if(u.status.confuse){return{type:'attack',src:u};}
  const ai=u.ai;
  if(Array.isArray(ai)){for(const r of ai){if(!aiCond(u,r.if))continue;if(r.chance!=null&&!U.chance(r.chance))continue;const a=buildEnemyAct(u,r);if(a)return a;}}
  // default: heal hurt allies if able, else strongest skill or attack
  const ks=u.ch?SYS().knownSkills(u.ch).map(s=>s.id):[];
  const hurt=liveHeroes().filter(h=>h.hp/h.mhp<.4);
  const healSk=ks.find(s=>D.skills[s].heal&&u.mp>=skillMp(u,D.skills[s]));
  if(hurt.length&&healSk)return{type:'skill',src:u,skill:healSk,targets:[hurt[0]]};
  const atkSk=ks.filter(s=>{const k=D.skills[s];return k.power&&u.mp>=skillMp(u,k)&&k.target!=='ally';});
  if(atkSk.length&&U.chance(50)){const s=U.pick(atkSk);return{type:'skill',src:u,skill:s,targets:D.skills[s].target==='enemies'?liveEnemies():[U.pick(liveEnemies())]};}
  return{type:'attack',src:u,targets:[U.pick(liveEnemies())]};
}
/* ---------- battle events ---------- */
async function runBattleEvent(script){const B=BT.B;B.evRunning=true;try{await G.ev.run(script,{battle:B});}finally{B.evRunning=false;}}
function evMatch(w){
  const B=BT.B;if(!w)return false;
  if(w.start)return B.started;
  if(w.turn!=null&&B.turn<w.turn)return false;
  if(w.enemyHpBelow!=null){const e=w.enemy!=null?(typeof w.enemy==='number'?B.enemies[w.enemy]:B.enemies.find(x=>x.id===w.enemy)):null;const list=e?[e]:B.enemies;if(!list.some(x=>x&&x.hp/x.mhp*100<=w.enemyHpBelow))return false;}
  if(w.heroHpBelow!=null){const list=w.who?B.heroes.filter(h=>h.id===w.who):B.heroes;if(!list.some(h=>h.hp/h.mhp*100<=w.heroHpBelow))return false;}
  if(w.enemyDead!=null){const e=typeof w.enemyDead==='number'?B.enemies[w.enemyDead]:B.enemies.find(x=>x.id===w.enemyDead);if(!e||alive(e))return false;}
  if(w.heroDead!=null){const h=B.heroes.find(x=>x.id===w.heroDead);if(!h||alive(h))return false;}
  if(w.enemiesLeft!=null&&liveEnemies().length>w.enemiesLeft)return false;
  if(w.cond&&!SYS().cond(w.cond))return false;
  return true;
}
async function checkEvents(){
  const B=BT.B;
  for(let i=0;i<B.events.length;i++){
    const ev=B.events[i];const once=ev.once!==false;
    if(once&&B.firedEvents.has(i))continue;
    let w=ev.when||ev;if(ev.at==='start')w={start:true};
    if(ev.enemy!=null&&w.enemyHpBelow!=null&&w.enemy==null)w={...w,enemy:ev.enemy};
    if(!evMatch(w))continue;
    if(!w.start&&!B.started)continue;
    B.firedEvents.add(i);
    await runBattleEvent(ev.do||ev.lines&&ev.lines.map(l=>typeof l==='string'?{say:l,pos:'top'}:{...l,pos:'top'}));
    if(!BT.B||B.result)return;
  }
}
/* ---------- victory / defeat ---------- */
function winBattle(kind){
  const B=BT.B;if(B.phase==='victory'||B.result)return;
  B.phase='victory';closeCmd();B.queue=[];B.heroes.forEach(h=>h.tox=0);
  if(B.opts.noRewards||B.opts.noVictory){setTimeout(()=>finish(kind||'win'),B.opts.noVictory?300:900);if(!B.opts.noVictory)G.audio.play(D.config.victoryMusic||'victory',true);return;}
  G.audio.play(D.config.victoryMusic||'victory',true);
  const ens=B.enemies;
  let exp=0,gold=0,jp=0,ap=0;const items=[];
  for(const e of ens){exp+=e.exp;gold+=e.gold;jp+=e.jp;ap+=e.ap;
    for(const d of e.drops){if(U.chance(d.rate??100)){items.push(d.item);break;}}}
  const BS=(G.state.config&&G.state.config.boost)||{};const bm=k=>BS[k]==null?1:BS[k];
  exp=Math.round(exp*(D.rules.expMul||1)*bm('exp'));gold=Math.round(gold*(D.rules.goldMul||1)*bm('gold'));jp=Math.round(jp*bm('jp'));ap=Math.round(ap*bm('jp'));
  const winners=B.heroes.filter(h=>!h.guest&&alive(h));
  const tr=winners.flatMap(h=>h.traits);
  if(tr.includes('goldUp'))gold*=2;
  S().gold+=gold;for(const it of items)SYS().give(it,1);
  const msgs=[];
  for(const h of winners){const c=h.ch;c.hp=h.hp;c.mp=h.mp;
    const e2=Math.round(exp*(h.traits.includes('expUp')?1.5:1));
    const ups=SYS().gainExp(c,e2);
    if(ups.length){h.hp=c.hp;h.mp=c.mp;msgs.push({t:`${c.name}は レベル ${c.lv} に あがった！`,sfx:'levelup'});}
    const j2=Math.round(jp*(h.traits.includes('jpUp')?2:1));
    const learned=SYS().gainJP(c,j2);
    for(const a of learned)msgs.push({t:`${c.name}は 「${SYS().nameOf(a)}」を おぼえた！`,sfx:'levelup'});
    for(const x of SYS().equippedGems(c)){const before=SYS().gemLevel(x.gem);const rate=((SYS().itemDef(x.equip.id)||{}).apRate||1)*(h.traits.includes('apUp')?2:1);x.gem.ap+=ap*rate;const after=SYS().gemLevel(x.gem);
      if(after>before)msgs.push({t:`${SYS().nameOf(x.gem.id)}が レベル ${after} に なった！${after>=SYS().gemMaxLevel(x.gem)?'（MASTER）':''}`,sfx:'levelup'});}
  }
  SYS().dirty();
  B.win={exp,gold,jp,ap,items,msgs,i:-1,t:0};
}
function loseBattle(){
  const B=BT.B;if(B.phase==='lose'||B.result)return;
  B.phase='lose';closeCmd();B.queue=[];
  if(B.opts.loseOk){setTimeout(()=>finish('lose'),900);return;}
  G.audio.stop();G.audio.play(D.config.gameoverMusic||'gameover',true);setTimeout(()=>finish('lose'),1800);
}
function winUpdate(dt){
  const B=BT.B,w=B.win;if(!w)return;w.t+=dt;if(w.t<.8)return;
  if(G.P('ok')||G.P('cancel')){G.sfx('cur');w.i++;w.t=.5;if(w.i<w.msgs.length){if(w.msgs[w.i].sfx)G.sfx(w.msgs[w.i].sfx);}if(w.i>=w.msgs.length){B.win=null;finish('win');}}
}
/* ---------- status ticking ---------- */
function statusTick(dt){
  const B=BT.B;
  for(const u of[...B.heroes,...B.enemies]){
    if(!alive(u))continue;
    for(const k of Object.keys(u.status)){const s=u.status[k];if(!s||s.t===Infinity||s.t==null)continue;
      if(k==='doom')continue;
      s.t-=dt;if(s.t<=0&&!(D.statuses[k]||{}).persist){delete u.status[k];if(k==='stop'||k==='sleep'){}}}
    u.tick+=dt;
    if(u.tick>=3){u.tick=0;const[x,y]=unitPos(u);
      if(u.status.poison){const d=G.rules.poisonTick(u);damage(u,d);}
      if(u.status.regen&&alive(u)){heal(u,G.rules.regenTick(u));}
      if(u.status.doom&&alive(u)){u.status.doom.n=(u.status.doom.n??10)-1;if(u.status.doom.n<=0){delete u.status.doom;u.hp=0;u.status.ko={};onKO(u);pop(x,y,'死の宣告','#ff4060');}}
    }
  }
}
/* ---------- command menu ---------- */
const CMEM={},LASTACT={};
function lastLabel(u){const L=LASTACT[u.id];if(!L)return null;const a=L.act;return a.type==='attack'?'たたかう':a.type==='defend'?'ぼうぎょ':a.type==='row'?'列移動':a.type==='skill'?(D.skills[a.skill]||{}).name:a.type==='item'?SYS().nameOf(a.item):null;}
function repeatLast(u){const B=BT.B,L=LASTACT[u.id];if(!L)return false;const a=L.act;
  if(a.type==='skill'){const sk=D.skills[a.skill];if(!sk||u.mp<skillMp(u,sk))return false;const known=SYS().commandsOf(u.ch).some(k=>{const cd=D.commands[k]||{};return cd.skill===a.skill||SYS().skillsForCommand(u.ch,k).some(x=>x.id===a.skill);});if(!known)return false;
    if(u.status.silence&&sk.cat&&sk.cat!=='shiori'&&SYS().commandsOf(u.ch).some(k=>(D.commands[k]||{}).kind==='spells'&&SYS().skillsForCommand(u.ch,k).some(x=>x.id===a.skill)))return false;if(a.skill==='t_hiraku'&&!B.shioriSnap)return false;}
  if(a.type==='item'&&!SYS().count(a.item))return false;
  const tg=L.tg;let targets;const E=liveEnemies(),H=liveHeroes();
  if(tg==='none')targets=[];else if(tg==='self')targets=[u];else if(tg==='everyone')targets=[...H,...E];else if(tg==='enemies')targets=E.slice();else if(tg==='allies'||tg==='allAllies')targets=H.slice();
  else if(tg==='dead'){const dd=B.heroes.filter(h=>!alive(h)&&!h.status.petrify);targets=dd.includes(L.t)?[L.t]:dd.slice(0,1);}
  else{const side=L.t&&L.t.side==='hero'?'hero':'enemy';const list=side==='enemy'?E:H;if(L.all)targets=list.slice();else if(L.t&&list.includes(L.t))targets=[L.t];else if(side==='enemy')targets=list.slice(0,1);else{let lo=list[0];for(const x of list)if(x.hp/x.mhp<lo.hp/lo.mhp)lo=x;targets=lo?[lo]:[];}}
  if(tg!=='none'&&!targets.length)return false;
  G.sfx('ok');queueHero(u,{...a,targets,all:L.all,tgt:tg,repeat:true});return true;}const memOn=()=>G.state&&G.state.config.cursor==='memory';const cmem=u=>CMEM[u.id]||(CMEM[u.id]={sk:{}});
function openCmd(u){const B=BT.B;const nc=SYS().commandsOf(u.ch).length;B.cmd={u,stage:'main',sel:memOn()&&cmem(u).cmd!=null?Math.min(cmem(u).cmd,nc-1):(u._lastCmd||0),cmds:SYS().commandsOf(u.ch)};u.tox=-20;G.sfx('cur');}
function closeCmd(){const B=BT.B;if(B&&B.cmd){B.cmd.u.tox=0;B.cmd=null;}}
function queueHero(u,act){if(act&&act.type!=='flee'&&!act.repeat)LASTACT[u.id]={act:{...act,targets:undefined},tg:act.tgt||(act.type==='defend'||act.type==='row'?'none':'enemy'),all:!!act.all,t:(act.targets||[])[0],sel:BT.B.cmd?BT.B.cmd.sel:0};u.queued=true;BT.B.queue.push({src:u,...act});const c=BT.B.cmd;if(c){c.u._lastCmd=c.sel;const m=cmem(c.u);m.cmd=c.sel;if(c.cmdId&&c.ssel!=null&&(c.prev==='skills'||c.stage==='skills'))m.sk[c.cmdId]=c.ssel;if(c.items&&c.isel!=null&&(c.prev==='items'||c.stage==='items'))m.item=c.items[c.isel];if(c.stage==='target'&&c.side==='enemy'&&!c.all)m.tgt=c.tsel;}closeCmd();}
function cmdUpdate(){
  const B=BT.B,c=B.cmd,u=c.u;
  if(c.stage==='main'){
    const n=c.cmds.length,cols=n>5?2:1;c.sel=ui().nav(U.clamp(c.sel,0,n-1),n,cols);
    if(G.P('cancel')){const others=B.heroes.filter(x=>x!==u&&!x.guest&&canAct(x)&&x.atb>=100&&!x.queued&&!x.status.confuse&&!x.status.berserk);if(others.length){u.tox=0;B.ready=B.ready.filter(x=>x!==others[0]);B.ready.push(u);openCmd(others[0]);}return;}
    if(G.P('repeat')){if(!repeatLast(u))G.sfx('no');return;}
    if(G.P('ok')){
      const id=c.cmds[c.sel],cd=D.commands[id]||{};
      if(cd.kind==='attack'){G.sfx('ok');beginTarget(c,{type:'attack'},'enemy');}
      else if(cd.kind==='spells'||cd.kind==='list'||cd.kind==='summon'){const list=SYS().skillsForCommand(u.ch,id);if(!list.length)return G.sfx('no');if(u.status.silence&&cd.kind!=='list'){G.sfx('no');showMsg('魔法を ふうじられている！',.9);return;}G.sfx('ok');c.stage='skills';c.list=list;c.ssel=memOn()?Math.min(cmem(u).sk[id]||0,list.length-1):0;c.cmdId=id;}
      else if(cd.kind==='skill'){const sk=D.skills[cd.skill];if(!sk)return G.sfx('no');if(u.mp<skillMp(u,sk))return G.sfx('no');G.sfx('ok');beginTarget(c,{type:'skill',skill:cd.skill},sk.target||'enemy');}
      else if(cd.kind==='item'){const items=battleItems();if(!items.length)return G.sfx('no');G.sfx('ok');c.stage='items';c.isel=memOn()?Math.max(0,items.indexOf(cmem(u).item)):0;c.items=items;}
      else if(cd.kind==='defend'){G.sfx('ok');queueHero(u,{type:'defend'});}
      else if(cd.kind==='row'){G.sfx('ok');queueHero(u,{type:'row'});}
      else if(cd.kind==='flee'){if(!B.canFlee){G.sfx('no');showMsg('にげられない！',.9);return;}G.sfx('ok');queueHero(u,{type:'flee'});}
    }
    return;
  }
  if(c.stage==='skills'){
    const n=c.list.length;c.ssel=ui().nav(c.ssel,n,2);
    if(G.P('cancel')){G.sfx('ok');c.stage='main';return;}
    if(G.P('ok')){const s=c.list[c.ssel],sk=D.skills[s.id];if(u.mp<skillMp(u,sk))return G.sfx('no');if(s.id==='t_hiraku'&&!B.shioriSnap){G.sfx('no');showMsg('まだ栞が ない！　先に「はさむ」',1.2);return;}G.sfx('ok');
      const allOk=!!(s.mods&&s.mods.all)&&['enemy','ally'].includes(sk.target||'enemy');
      beginTarget(c,{type:'skill',skill:s.id,mods:s.mods},sk.target||'enemy',allOk);}
    return;
  }
  if(c.stage==='items'){
    c.items=battleItems();const n=c.items.length;if(!n){c.stage='main';return;}c.isel=ui().nav(U.clamp(c.isel,0,n-1),n);
    if(G.P('cancel')){G.sfx('ok');c.stage='main';return;}
    if(G.P('ok')){const id=c.items[c.isel],d=SYS().itemDef(id);const sk=d.use?D.skills[d.use]:d;G.sfx('ok');beginTarget(c,{type:'item',item:id},sk.target||d.target||'ally');}
    return;
  }
  if(c.stage==='target'){
    const list=targetList(c.side);
    if(!list.length){c.stage=c.prev;return;}
    if(G.P('cancel')){G.sfx('ok');c.stage=c.prev;return;}
    if(!c.fixedAll){
      if(G.P('down')||G.P('up')){if(c.all&&c.allOk){c.all=false;}else{c.tsel=(c.tsel+(G.P('down')?1:list.length-1))%list.length;}G.sfx('cur');}
      if(G.P('left')||G.P('right')){
        const want=G.P('right')?'hero':'enemy';
        if(c.allOk&&want===c.side&&!c.all){c.all=true;G.sfx('cur');}
        else if(c.allOk&&c.all&&want!==c.side){c.all=false;G.sfx('cur');}
        else if(c.canSwitch&&want!==c.side&&targetList(want).length){c.side=want;c.tsel=0;c.all=false;G.sfx('cur');}
      }
    }
    c.tsel=U.clamp(c.tsel,0,list.length-1);
    if(G.P('ok')){G.sfx('ok');const L=targetList(c.side);queueHero(u,{...c.act,targets:c.all?L.slice():[L[c.tsel]],all:c.all&&!c.fixedAll?true:c.fixedAll?false:false,tgt:c.tgtKind});}
  }
}
function battleItems(){return SYS().itemList(d=>d.type==='item'&&d.battle!==false&&(d.use||d.heal!=null||d.hp||d.hpPct||d.revive||d.cure||d.power!=null||d.status||d.mpRestore||d.mpPct||d.fixed||d.add));}
function targetList(side){const B=BT.B;const c=B.cmd;if(side==='enemy')return liveEnemies();if(c&&c.dead)return B.heroes.filter(h=>!alive(h)&&!h.status.petrify);return liveHeroes();}
function beginTarget(c,act,tg,allOk){
  c.prev=c.stage;c.stage='target';c.act=act;c.tsel=0;c.tgtKind=tg;
  c.fixedAll=['enemies','allies','everyone'].includes(tg);c.all=c.fixedAll;c.allOk=!!allOk;c.dead=tg==='dead';
  c.side=tg==='enemy'||tg==='enemies'?'enemy':'hero';c.canSwitch=tg==='enemy'||tg==='ally'||tg==='any';
  if(tg==='self'){queueHero(c.u,{...act,targets:[c.u]});return;}
  if(tg==='everyone'){queueHero(c.u,{...act,targets:[...liveHeroes(),...liveEnemies()]});return;}
  if(c.side==='enemy'&&memOn()&&cmem(c.u).tgt!=null)c.tsel=Math.min(cmem(c.u).tgt,liveEnemies().length-1);
  if(tg==='ally'){const L=liveHeroes();let lo=0;L.forEach((x,i)=>{if(x.hp/x.mhp<L[lo].hp/L[lo].mhp)lo=i;});c.tsel=lo;}
  if(c.dead&&!targetList('hero').length){G.sfx('no');c.stage=c.prev;}
}
/* ---------- scene ---------- */
const SCENE={name:'battle',playtime:true,
  tick(dt){
    const B=BT.B;if(!B)return;B.t+=dt;
    for(const p of B.pops)p.t+=dt;B.pops=B.pops.filter(p=>p.t<1.1);
    for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.d);
    B.enemies.forEach(e=>{e.flash=Math.max(0,e.flash-dt);e.shake=Math.max(0,e.shake-dt);if(!alive(e))e.fade=Math.max(0,e.fade-dt*(e.boss?.6:1.6));});
    B.heroes.forEach(h=>{h.ox+=(h.tox-h.ox)*Math.min(1,dt*16);h.shake=Math.max(0,h.shake-dt);h.flash=Math.max(0,h.flash-dt);if(h.poseT>0&&(h.poseT-=dt)<=0)h.pose=null;});
    if(B.msgT>0){B.msgT-=dt;if(B.msgT<=0)B.msg='';}
  },
  update(dt){
    const B=BT.B;if(!B)return;
    if(B.phase==='intro'){if(B.t>.7&&!B.introDone){B.introDone=true;B.phase='run';B.started=true;B.ready=[];
      if(B.preempt)showMsg('先制攻撃のチャンス！',1.2);else if(B.backAttack)showMsg('背後を とられた！',1.2);
      B.busy=true;checkEvents().finally(()=>{if(BT.B===B)B.busy=false;});}return;}
    if(B.phase==='victory'){winUpdate(dt);return;}
    if(B.phase!=='run'||B.evRunning)return;
    if(B.cmd&&!canAct(B.cmd.u))closeCmd();
    if(B.cmd)cmdUpdate();
    const timeOn=S().config.atb==='active'?true:!(B.cmd&&B.cmd.stage!=='main');
    if(timeOn&&B.phase==='run'){
      statusTick(dt);
      for(const h of B.heroes){if(!canAct(h)||h.queued)continue;
        if(h.atb<100){h.atb=Math.min(100,h.atb+G.rules.atbRate(h)*dt);}
        if(h.atb>=100){
          if(h.guest||h.status.confuse||h.status.berserk||(B.autoBattle)){const a=autoHeroAct(h);h.queued=true;if(a)B.queue.push(a);else h.queued=false;}
          else if(!B.ready.includes(h)&&(!B.cmd||B.cmd.u!==h))B.ready.push(h);
        }}
      for(const e of B.enemies){if(!canAct(e)||e.queued)continue;
        e.atb+=G.rules.atbRate(e)*dt*(e.boss?.9:.85);
        if(e.atb>=100){e.atb=100;const a=e.status.confuse?{type:'attack',src:e,targets:[U.pick([...liveEnemies(),...liveHeroes()])]}:e.status.berserk?{type:'attack',src:e}:enemyChoose(e);e.queued=true;if(a){e.turn++;B.queue.push(a);}else{e.queued=false;e.atb=50;}}}
    }
    B.ready=B.ready.filter(h=>canAct(h)&&!h.queued&&h.atb>=100&&!h.status.confuse&&!h.status.berserk);
    if(!B.cmd&&B.ready.length)openCmd(B.ready.shift());
    if(!B.busy&&B.queue.length&&B.phase==='run'){const a=B.queue.shift();runAction(a);}
    if(!B.busy&&B.phase==='run'&&!B.queue.length)checkEnd();
  },
  draw(ctx){const B=BT.B;if(!B){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);return;}
    if(B.phase==='trans'){drawTrans(ctx,B);return;}
    drawBattle(ctx,B);}
};
BT.SCENE=SCENE;
let tiny=null;
function drawTrans(ctx,B){
  const t=Math.min(.9,B.t),bs=Math.max(1,Math.floor(1+t*36));
  if(!tiny)tiny=document.createElement('canvas');const tc=tiny.getContext('2d');
  tiny.width=Math.ceil(W/bs);tiny.height=Math.ceil(H/bs);tc.imageSmoothingEnabled=true;tc.drawImage(B.snap,0,0,tiny.width,tiny.height);
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(t*t*2);const sc=1+t*1.4;ctx.scale(sc,sc);ctx.drawImage(tiny,-W/2,-H/2,W,H);ctx.restore();
  ctx.fillStyle=t<.25&&Math.floor(t*24)%2?'rgba(255,255,255,.6)':'rgba(0,0,0,'+U.clamp((t-.3)/.5,0,1)+')';ctx.fillRect(0,0,W,H);
}
function drawBattle(ctx,B){
  const T=ui();
  ctx.drawImage(makeBG(B.bg),0,0);ctx.fillStyle='#000';ctx.fillRect(0,304,W,144);
  // enemies
  for(const e of B.enemies){
    if(!alive(e)&&e.fade<=0)continue;
    const s=G.gfx.monster(e.sprite);const sc=e.scale||1;const w=s.n.width*sc,h=s.n.height*sc;
    const bob=e.boss||e.d.float||e.status.float?Math.sin(G.time*2)*4:0;
    const sx=Math.round(e.x-w/2+(e.shake>0?Math.sin(e.shake*80)*4:0)),sy=Math.round(e.y-h/2+bob);
    ctx.save();
    if(!alive(e)){ctx.globalAlpha=e.fade;ctx.drawImage(s.d,sx,sy+(1-e.fade)*8,w,h);}
    else{ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(e.x,e.y+h/2-4,w*.35,6,0,0,7);ctx.fill();
      if(e.status.petrify)ctx.filter='grayscale(1)';
      ctx.drawImage(e.flash>0&&Math.floor(e.flash*20)%2?s.w:s.n,sx,sy,w,h);ctx.filter='none';
      if(e.status.doom)T.txt(String(e.status.doom.n),e.x,sy-18,'#ff4060',G.font(14),'center');}
    ctx.restore();
  }
  // heroes
  B.heroes.forEach((h,i)=>{
    const[hx,hy]=heroXY(i,h);
    const S2=G.gfx.charSet(h.sprite).bt,won=B.phase==='victory'&&alive(h);
    let bx=hx+16+h.ox,by=hy+2;if(h.shake>0)bx+=Math.sin(h.shake*90)*4;
    if(won)by-=Math.abs(Math.sin(G.time*8+i))*10;
    if(h.status.float&&alive(h))by-=8+Math.sin(G.time*3)*2;
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(hx+16+h.ox,hy+2,!alive(h)?20:13,4,0,0,7);ctx.fill();
    const draw=(s,img)=>{const flip=B.backAttack;if(flip){ctx.save();ctx.translate(Math.round(bx),0);ctx.scale(-1,1);ctx.drawImage(img,Math.round(-s.ax),Math.round(by-s.ay));ctx.restore();}else ctx.drawImage(img,Math.round(bx-s.ax),Math.round(by-s.ay));};
    if(h.status.ko||h.hp<=0){draw(S2.ko,S2.ko.d);return;}
    if(h.status.petrify){ctx.filter='grayscale(1) brightness(.8)';draw(S2.stand,S2.stand.n);ctx.filter='none';return;}
    const walking=Math.abs(h.tox-h.ox)>2;
    const pose=won?(S2.victory?(S2.victory2&&Math.floor(G.time*2+i)%2?'victory2':'victory'):(Math.floor(G.time*2+i)%2?'cast':'stand')):h.shake>0&&S2.hurt&&!(h.pose&&h.poseT>0)?'hurt':h.pose&&h.poseT>0?(S2[h.pose]?h.pose:h.pose==='item'?'cast':h.pose):h.defending&&S2.defend?'defend':walking?(Math.floor(G.time*10)%2?'step':'stand'):(h.hp<h.mhp/4||h.status.sleep)?'kneel':'stand';
    const s=S2[pose]||S2.stand;draw(s,h.flash>0?s.w:s.n);
    if(h.defending){ctx.strokeStyle='rgba(160,200,255,.7)';ctx.lineWidth=2;ctx.strokeRect(bx-20,by-50,40,54);}
    if(h.status.sleep)T.txt('Z',bx+8,by-58-Math.sin(G.time*3)*4,'#c0c0ff',G.font(14));
    if(h.status.doom)T.txt(String(h.status.doom.n),bx,by-66,'#ff4060',G.font(14),'center');
  });
  for(const f of B.fx)drawFx(ctx,f);
  for(const p of B.pops){const b=p.t<.3?-Math.sin(p.t/.3*Math.PI)*16:0;ctx.globalAlpha=p.t>.8?(1.1-p.t)/.3:1;T.txt(p.txt,p.x,p.y+b,p.col,'bold 20px '+G.FF,'center');ctx.globalAlpha=1;}
  if(B.msg){const w=T.measure(B.msg)+48;T.win(W/2-w/2,8,w,44);T.txt(B.msg,W/2,22,'#fff',F16,'center');}
  if(B.phase==='intro'&&B.t<.6){const n=B.boss?'強大な気配…！':'魔物が あらわれた！';const w=T.measure(n)+48;T.win(W/2-w/2,8,w,44);T.txt(n,W/2,22,'#fff',F16,'center');}
  // bottom windows
  const wy=304;T.win(0,wy,184,144);
  const groups={};liveEnemies().forEach(e=>{const k=e.d.name||e.id;groups[k]=(groups[k]||0)+1;});
  Object.entries(groups).slice(0,4).forEach(([n,c],i)=>{T.fit(n,18,wy+18+i*28,c>1?120:150,'#fff');if(c>1)T.txt('×'+c,168,wy+18+i*28,'#c8d0ff',F16,'right');});
  T.win(184,wy,328,144);
  T.txt('なまえ',200,wy+10,'#a8b0e0',G.font(12));T.txt('HP',306,wy+10,'#a8b0e0',G.font(12));T.txt('MP',386,wy+10,'#a8b0e0',G.font(12));T.txt('ターン',446,wy+10,'#a8b0e0',G.font(12));
  const rh=B.heroes.length>4?22:28;
  B.heroes.forEach((h,i)=>{const y=wy+30+i*rh,cur=B.cmd&&B.cmd.u===h;
    const dead=!alive(h);const sm=Object.keys(h.status).filter(k=>k!=='ko'&&D.statuses[k]&&!h.status[k].perm).slice(0,2);
    T.fit(h.name,204,y,sm.length?70:96,dead?'#ff7070':cur?'#ffe060':h.guest?'#a8f0c8':'#fff',rh<28?14:16);
    sm.forEach((k,j)=>T.txt(D.statuses[k].short||k,276+j*14,y+2,D.statuses[k].color||'#fff',G.font(12)));
    T.txt(`${h.hp}/${h.mhp}`,368,y,dead?'#ff7070':h.hp<h.mhp/4?'#ffe060':'#fff',rh<28?G.font(14):F16,'right');
    T.txt(`${h.mp}`,420,y,'#fff',rh<28?G.font(14):F16,'right');
    T.bar(436,y+5,64,8,h.atb/100,h.atb>=100?'#ffe060':h.status.stop?'#8090a0':'#7aa8ff');
  });
  drawCmd(ctx,B,wy);
  if(B.win)drawWin(ctx,B);
  if(B.phase==='lose'&&!B.opts.loseOk){ctx.fillStyle='rgba(0,0,0,'+Math.min(.6,B.t%10)+')';}
}
const TGT={enemy:'敵1体',enemies:'敵全体',ally:'味方1人',allies:'味方全体',allAllies:'味方全体',allyLowest:'弱った味方',self:'自分',dead:'戦闘不能の味方',lowestHp:'敵1体',attacker:'攻撃してきた敵',leader:'先頭'};
function helpBar(T,tg,ds){T.win(8,8,W-16,64);if(tg)T.txt('対象：'+(TGT[tg]||tg),26,20,'#ffe890',G.font(14));T.fit(ds,26,42,W-52,'#fff',17);}
function drawShiori(ctx,B){if(!B.shioriSnap)return;const T=ui();const max=SYS().countAll('a_goldmark')?2:1,left=max-(B.shioriUsed||0);
  const x=W-92,y=B.cmd&&(B.cmd.stage==='skills'||B.cmd.stage==='items')?78:8;ctx.fillStyle=left>0?'#c0392b':'#6a6070';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+84,y);ctx.lineTo(x+84,y+26);ctx.lineTo(x,y+26);ctx.lineTo(x+8,y+13);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ffe890';ctx.lineWidth=2;ctx.stroke();T.txt(left>0?'栞 はさみ中':'栞 使用済',x+46,y+6,'#fff',G.font(13),'center');}
function drawCmd(ctx,B,wy){drawShiori(ctx,B);
  const T=ui(),c=B.cmd;if(!c)return;const u=c.u;
  const showMain=c.stage==='main'||(c.stage==='target'&&c.prev==='main');
  if(showMain){const n=c.cmds.length,cols=n>5?2:1,rows=Math.ceil(n/cols),cw=cols>1?124:150,ww=cols*cw+(cols>1?16:0);
    T.win(6,wy-8,ww,Math.max(152,rows*26+24));
    c.cmds.forEach((k,i)=>{const cd=D.commands[k]||{};const x=40+(i%cols)*cw,y=wy+8+Math.floor(i/cols)*26;
      const dis=(cd.kind==='flee'&&!B.canFlee)||((cd.kind==='spells'||cd.kind==='summon')&&(u.status.silence||!SYS().skillsForCommand(u.ch,k).length));
      T.fit(cd.name||k,x,y,cw-36,dis?'#8890b0':'#fff');});
    if(c.stage==='main')T.hand(12+(c.sel%cols)*cw,wy+8+Math.floor(c.sel/cols)*26);
    const ll=lastLabel(u);if(ll&&c.stage==='main')T.fit('R：くりかえす（'+ll+'）',16,wy+Math.max(152,rows*26+24)-30,ww-20,'#ffe890',13);}
  if(c.stage==='skills'||(c.stage==='target'&&c.prev==='skills')){
    T.win(0,wy-8,330,152);const top=Math.max(0,Math.floor(c.ssel/2)-2)*2;
    c.list.slice(top,top+8).forEach((s,k)=>{const i=top+k;const sk=D.skills[s.id],x=36+(i%2)*150,y=wy+8+Math.floor(k/2)*24;const mp=skillMp(u,sk);const sdis=u.mp<mp||(s.id==='t_hiraku'&&(!B.shioriSnap||(B.shioriUsed||0)>=(SYS().countAll('a_goldmark')?2:1)));T.fit(sk.name,x,y,96,sdis?'#8890b0':'#fff');T.txt(String(mp),x+122,y,'#c8d0ff',F16,'right');});
    if(c.stage==='skills'){T.hand(8+(c.ssel%2)*150,wy+8+Math.floor((c.ssel-top)/2)*24);const sk=D.skills[c.list[c.ssel].id];let ds=sk.desc||'';if(sk.id==='t_hiraku'||c.list[c.ssel].id==='t_hiraku')ds=B.shioriSnap?((B.shioriUsed||0)>=(SYS().countAll('a_goldmark')?2:1)?'この戦闘では もう ひらけない':'はさんだ時のHP・MP・状態に 全員を戻す'):'まだ栞がない → 先に「はさむ」で記録しよう';else if(c.list[c.ssel].id==='t_hasamu')ds='いまのHP・MP・状態を記録。ピンチの時「ひらく」で戻せる';helpBar(T,sk.target,ds);}
  }
  if(c.stage==='items'||(c.stage==='target'&&c.prev==='items')){
    T.win(0,wy-8,330,152);const items=c.items||[];const top=Math.max(0,c.isel-3);
    items.slice(top,top+4).forEach((k,j)=>{T.fit(SYS().nameOf(k),40,wy+10+j*26,220);T.txt('×'+SYS().count(k),310,wy+10+j*26,'#fff',F16,'right');});
    if(c.stage==='items'&&items.length){T.hand(10,wy+10+(c.isel-top)*26);const idf=SYS().itemDef(items[c.isel])||{};helpBar(T,idf.target,idf.desc||'');}
  }
  if(c.stage==='target'){
    const L=targetList(c.side);
    L.forEach((t,i)=>{if(!c.all&&i!==c.tsel)return;
      if(c.side==='enemy'){const s=G.gfx.monster(t.sprite);T.hand(t.x-s.n.width*(t.scale||1)/2-22,t.y-8);}
      else{const pi=B.heroes.indexOf(t);const[x,y]=heroXY(pi,t);T.hand(x+t.ox-28,y-30);}
    });
    if(!c.all&&L[c.tsel]){const t=L[c.tsel];const sm=Object.keys(t.status).filter(k=>D.statuses[k]&&k!=='ko'&&!t.status[k].perm).map(k=>D.statuses[k].short).join('');const s=t.name+(sm?'  '+sm:'');const w=T.measure(s)+40;T.win(W/2-w/2,8,w,44);T.txt(s,W/2,22,'#fff',F16,'center');}
    else if(c.all){const s=c.side==='enemy'?'てき全体':'みかた全体';const w=T.measure(s)+40;T.win(W/2-w/2,8,w,44);T.txt(s,W/2,22,'#fff',F16,'center');}
  }
}
function drawWin(ctx,B){
  const T=ui(),w=B.win;
  if(w.i<0){
    T.win(40,24,W-80,170);
    T.txt('戦闘に 勝利した！',W/2,38,'#ffe890',F16,'center');
    T.txt('経験値',70,70,'#c8d0ff');T.txt(String(w.exp),250,70,'#fff',F16,'right');
    T.txt(D.config.currency||'G',290,70,'#c8d0ff');T.txt(String(w.gold),440,70,'#fff',F16,'right');
    T.txt(D.config.jpName||'JP',70,98,'#c8d0ff');T.txt(String(w.jp),250,98,'#fff',F16,'right');
    T.txt(D.config.apName||'AP',290,98,'#c8d0ff');T.txt(String(w.ap),440,98,'#fff',F16,'right');
    if(w.items.length)T.fit('入手：'+w.items.map(i=>SYS().nameOf(i)).join('、'),70,128,W-160,'#fff');
    if(w.t>.8)T.arrow(W-64,170,true);
  }else if(w.i<w.msgs.length){
    const m=w.msgs[w.i].t;T.win(8,8,W-16,60);T.fit(m,W/2,30,W-60,'#fff',16,'center');if(w.t>.8)T.arrow(W-34,52,true);
  }
}
/* ---------- effects ---------- */
function drawFx(ctx,f){
  const p=f.t/f.d;ctx.save();const disc=G.gfx.disc;
  switch(f.k){
    case'slash':ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.globalAlpha=1-p;ctx.beginPath();ctx.moveTo(f.x+30-p*10,f.y-30);ctx.lineTo(f.x-30+p*10,f.y+30);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x+40,f.y-20);ctx.lineTo(f.x-20,f.y+36);ctx.stroke();break;
    case'claw':ctx.strokeStyle='#ff5040';ctx.lineWidth=3;ctx.globalAlpha=1-p;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(f.x-14+i*10,f.y-20);ctx.lineTo(f.x-22+i*10+p*6,f.y+20);ctx.stroke();}break;
    case'bite':ctx.fillStyle='#fff';ctx.globalAlpha=1-p;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(f.x-24+i*12,f.y-20+p*14);ctx.lineTo(f.x-18+i*12,f.y-4+p*14);ctx.lineTo(f.x-12+i*12,f.y-20+p*14);ctx.fill();ctx.beginPath();ctx.moveTo(f.x-24+i*12,f.y+20-p*14);ctx.lineTo(f.x-18+i*12,f.y+4-p*14);ctx.lineTo(f.x-12+i*12,f.y+20-p*14);ctx.fill();}break;
    case'cast':for(let i=0;i<8;i++){const a=i/8*6.28+p*6,r=24*(1-p);ctx.fillStyle=i%2?'#fff':'#a8d0ff';ctx.fillRect(f.x+Math.cos(a)*r-2,f.y+Math.sin(a)*r-2,4,4);}break;
    case'fire':for(let i=0;i<6;i++){const a=i*1.7+p*3,r=8+p*26;ctx.globalAlpha=1-p;disc(ctx,Math.round(f.x+Math.cos(a)*r*.6)&~1,Math.round(f.y-p*20+Math.sin(a)*r*.4)&~1,Math.max(2,Math.round((1-p)*12)&~1),i%2?'#ffb020':'#ff4a10');}break;
    case'ice':ctx.globalAlpha=1-p*.6;ctx.fillStyle='#bff4ff';for(let i=0;i<6;i++){const a=i/6*6.28,r=30*(1-p)+6;ctx.save();ctx.translate(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);ctx.rotate(a);ctx.fillRect(-10,-2,20,4);ctx.restore();}ctx.fillStyle='rgba(140,220,255,.35)';ctx.fillRect(f.x-30,f.y-30,60,60);break;
    case'bolt':if(Math.floor(p*12)%2){ctx.strokeStyle='#fff8a0';ctx.lineWidth=4;ctx.beginPath();let x=f.x,y=f.y-120;ctx.moveTo(x,y);while(y<f.y){y+=16;x+=U.rnd(-12,12);ctx.lineTo(x,y);}ctx.stroke();ctx.fillStyle='rgba(255,255,200,.15)';ctx.fillRect(0,0,W,304);}break;
    case'heal':for(let i=0;i<7;i++){const yy=f.y+10-p*40-i*6,xx=f.x+Math.sin(i*2+p*8)*14;ctx.globalAlpha=1-p;ctx.fillStyle=i%2?'#c8ffd0':'#60f080';ctx.fillRect(xx-2,yy-2,4,4);ctx.fillRect(xx-4,yy,8,1);}break;
    case'holy':ctx.globalAlpha=1-p;ctx.fillStyle='#fffbe0';for(let i=0;i<8;i++){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(i/8*6.28+p);ctx.fillRect(0,-2,50*p+10,4);ctx.restore();}break;
    case'dark':ctx.globalAlpha=(1-p)*.9;for(let i=0;i<10;i++){const a=i/10*6.28-p*4,r=40*(1-p);disc(ctx,Math.round(f.x+Math.cos(a)*r)&~1,Math.round(f.y+Math.sin(a)*r)&~1,6,i%2?'#4a1a6a':'#1a0a2a');}break;
    case'water':ctx.globalAlpha=1-p;for(let i=0;i<10;i++){const a=i*.63,r=10+p*36;disc(ctx,Math.round(f.x+Math.cos(a)*r)&~1,Math.round(f.y+Math.sin(a)*r*.6-p*10)&~1,4,i%2?'#60a0ff':'#c0e0ff');}break;
    case'wind':ctx.strokeStyle='#c8ffd8';ctx.lineWidth=3;ctx.globalAlpha=1-p;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(f.x,f.y,10+i*8+p*10,p*8+i,p*8+i+2.4);ctx.stroke();}break;
    case'earth':ctx.globalAlpha=1-p;for(let i=0;i<8;i++){const x=f.x-30+i*8,y=f.y+20-Math.sin(p*3.14)*(20+(i%3)*10);ctx.fillStyle=i%2?'#a07840':'#6a4a24';ctx.fillRect(x,y,8,8);}break;
    case'poison':ctx.globalAlpha=1-p;for(let i=0;i<6;i++){disc(ctx,Math.round(f.x-16+i*6)&~1,Math.round(f.y+10-p*30-(i%3)*6)&~1,4,'#a0e070');}break;
    case'buff':ctx.globalAlpha=1-p;ctx.strokeStyle='#ffe890';ctx.lineWidth=2;ctx.strokeRect(f.x-20-p*6,f.y-30-p*6,40+p*12,56+p*12);for(let i=0;i<5;i++){ctx.fillStyle='#fff';ctx.fillRect(f.x-18+i*9,f.y+20-p*50,2,6);}break;
    case'debuff':ctx.globalAlpha=1-p;for(let i=0;i<5;i++){ctx.fillStyle='#a060ff';ctx.fillRect(f.x-18+i*9,f.y-30+p*50,2,6);}break;
    case'reflect':ctx.globalAlpha=1-p;ctx.strokeStyle='#e8f0ff';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<6;i++){const a=i/6*6.28;ctx.lineTo(f.x+Math.cos(a)*24,f.y+Math.sin(a)*30);}ctx.closePath();ctx.stroke();break;
    case'explode':ctx.globalAlpha=1-p;disc(ctx,Math.round(f.x)&~1,Math.round(f.y)&~1,Math.round(8+p*40)&~1,'#ffb020');disc(ctx,Math.round(f.x)&~1,Math.round(f.y)&~1,Math.round(4+p*26)&~1,'#fff8c0');break;
    case'beam':ctx.globalAlpha=1-p;ctx.fillStyle='#f0e0ff';ctx.fillRect(0,f.y-4-p*6,W,8+p*12);break;
    case'breath':{const x=-80+p*(W+80);const g=ctx.createLinearGradient(x-200,0,x,0);g.addColorStop(0,'rgba(255,60,0,0)');g.addColorStop(1,'rgba(255,170,40,.75)');ctx.fillStyle=g;ctx.fillRect(x-200,40,200,240);for(let i=0;i<10;i++)disc(ctx,(Math.round(x-U.rnd(0,180))&~1),(Math.round(U.rnd(60,270))&~1),6,'#ffd060');break;}
    case'quake':ctx.globalAlpha=(1-p)*.5;ctx.fillStyle='#6a4a24';ctx.fillRect(0,260+Math.sin(p*40)*4,W,44);break;
    default:{const fn=D.fx&&D.fx[f.k];if(fn)fn(ctx,f,p);else{ctx.globalAlpha=1-p;disc(ctx,Math.round(f.x)&~1,Math.round(f.y)&~1,12,'#fff');}}
  }
  ctx.restore();
}
D.fx=D.fx||{};
/* ---------- debug helpers ---------- */
BT.debugWin=()=>{const B=BT.B;if(!B||B.phase!=='run')return false;for(const e of B.enemies){e.hp=0;e.status.ko={};}B.queue=[];B.busy=false;closeCmd();winBattle();return true;};
BT.debugLose=()=>{const B=BT.B;if(!B)return false;for(const h of B.heroes){h.hp=0;h.status.ko={};}B.queue=[];closeCmd();loseBattle();return true;};
BT.alive=alive;BT.addStatus=(t,s)=>addStatus(t,s);
})();
