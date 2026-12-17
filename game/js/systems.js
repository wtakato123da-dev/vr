/* systems.js — game state, party/roster, stats, levels, jobs & abilities, equipment instances, gems, forge,
   inventory, save/load, conditions, text interpolation, and ALL battle formulas (GAME.rules). */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U;
const STATS=['hp','mp','str','mag','vit','spr','agi','luck'];
const SLOTS=['weapon','offhand','head','body','acc1','acc2'];
const SLOT_NAMES={weapon:'ぶき',offhand:'たて',head:'あたま',body:'からだ',acc1:'そうしょく',acc2:'そうしょく'};

/* ---------- engine defaults (content may override any key) ---------- */
const DEFAULT_STATUS={
  poison:{name:'毒',short:'毒',color:'#a0e070',persist:true,bad:true},
  sleep:{name:'睡眠',short:'眠',color:'#c0c0ff',time:20,bad:true},
  silence:{name:'沈黙',short:'黙',color:'#d0d0d0',time:30,bad:true},
  blind:{name:'暗闇',short:'闇',color:'#a0a0a0',time:40,bad:true},
  confuse:{name:'混乱',short:'混',color:'#ff90ff',time:20,bad:true},
  berserk:{name:'狂戦士',short:'狂',color:'#ff7060',time:40,bad:true},
  stop:{name:'ストップ',short:'止',color:'#a0c0ff',time:12,bad:true},
  petrify:{name:'石化',short:'石',color:'#b0a090',persist:true,bad:true,disables:true},
  doom:{name:'死の宣告',short:'宣',color:'#ff4060',count:10,bad:true},
  ko:{name:'戦闘不能',short:'倒',color:'#ff7070',persist:true,bad:true},
  haste:{name:'ヘイスト',short:'速',color:'#ffe060',time:45},
  slow:{name:'スロウ',short:'遅',color:'#80a0c0',time:30,bad:true},
  protect:{name:'プロテス',short:'守',color:'#80ffc0',time:60},
  shell:{name:'シェル',short:'魔',color:'#80c0ff',time:60},
  regen:{name:'リジェネ',short:'再',color:'#80ff80',time:40},
  reflect:{name:'リフレク',short:'反',color:'#f0f0ff',time:50},
  float:{name:'レビテト',short:'浮',color:'#c0f0ff',time:60},
};
const DEFAULT_ELEM={fire:{name:'炎',color:'#ff7040'},ice:{name:'氷',color:'#a0e8ff'},bolt:{name:'雷',color:'#ffe860'},water:{name:'水',color:'#60a0ff'},
  wind:{name:'風',color:'#a0ffb0'},earth:{name:'土',color:'#c09060'},holy:{name:'聖',color:'#fff8c0'},dark:{name:'闇',color:'#b080e0'},poison:{name:'毒',color:'#a0e070'}};
const DEFAULT_CMD={
  fight:{name:'たたかう',kind:'attack'},item:{name:'どうぐ',kind:'item'},defend:{name:'ぼうぎょ',kind:'defend'},
  row:{name:'たいれつ',kind:'row'},flee:{name:'にげる',kind:'flee'},magic:{name:'まほう',kind:'spells',cats:null},
  summon:{name:'しょうかん',kind:'summon'},
};
const DEFAULT_CATS={
  sword:{name:'剣',slot:'weapon'},knife:{name:'短剣',slot:'weapon'},axe:{name:'斧',slot:'weapon'},spear:{name:'槍',slot:'weapon'},
  staff:{name:'杖',slot:'weapon'},rod:{name:'ロッド',slot:'weapon'},bow:{name:'弓',slot:'weapon'},fist:{name:'爪',slot:'weapon'},
  shield:{name:'盾',slot:'offhand'},helm:{name:'兜',slot:'head'},hat:{name:'帽子',slot:'head'},
  heavy:{name:'鎧',slot:'body'},light:{name:'服',slot:'body'},robe:{name:'ローブ',slot:'body'},acc:{name:'装飾品',slot:'acc'},
};
const DEFAULT_CFG={
  title:'NEW JRPG',subtitle:'',gemName:'ジェム',jpName:'JP',apName:'AP',currency:'G',saveKey:'jrpg',
  startGold:100,startJobs:[],startParty:[],startItems:{},startMap:null,startX:0,startY:0,startDir:'down',startEvent:null,
  maxLevel:99,abilitySlots:2,partySize:4,rosterSize:8,maxItem:99,
  extraCommands:['defend','row','flee'],
  forgeRules:{statPct:10,maxPlus:5,upgradeCosts:[{gold:100},{gold:200},{gold:400},{gold:800},{gold:1600}],
    maxSockets:4,socketCosts:[{gold:150},{gold:300},{gold:600},{gold:1200}],linkCost:{gold:500}},
  encounterMin:6,preemptiveRate:6,backAttackRate:6,
  titleMenu:null,titleMusic:'title',gameoverMusic:'gameover',victoryMusic:'victory',battleMusic:'battle',bossMusic:'boss',
  windowColors:['#3048c0','#0c1458'],
};
function applyDefaults(){
  for(const k in DEFAULT_STATUS)if(!D.statuses[k])D.statuses[k]=DEFAULT_STATUS[k];
  for(const k in DEFAULT_ELEM)if(!D.elements[k])D.elements[k]=DEFAULT_ELEM[k];
  for(const k in DEFAULT_CMD)if(!D.commands[k])D.commands[k]=DEFAULT_CMD[k];
  for(const k in DEFAULT_CATS)if(!D.equipCats[k])D.equipCats[k]=DEFAULT_CATS[k];
  for(const k in DEFAULT_CFG)if(D.config[k]===undefined)D.config[k]=DEFAULT_CFG[k];
  if(D.config.forgeRules!==DEFAULT_CFG.forgeRules)D.config.forgeRules={...DEFAULT_CFG.forgeRules,...D.config.forgeRules};
  applyMapPatches();
}
/* map patches (GAME.patchMap / D.mapPatches): {npcs,chests,triggers,warps,signs,saves,labels,onEnter,musicIf:[...] appended,
   npc:{id:{...fields merged}}, variants:{npcId:[...] appended}, remove:{npcs:[ids],triggers:[ids],chests:[ids],warps:[ids]}, set:{mapField:value}} */
function applyMapPatches(){
  for(const id in D.mapPatches){const m=D.maps[id];const list=D.mapPatches[id]||[];
    if(!m){console.warn('patchMap: unknown map',id);continue;}
    for(const p of list){if(p._applied)continue;p._applied=true;
      for(const k of ['npcs','chests','triggers','warps','signs','saves','labels','onEnter','musicIf'])if(p[k]){m[k]=[...U.arr(m[k]||[]),...p[k]];}
      for(const nid in p.npc||{}){const n=(m.npcs||[]).find(x=>x.id===nid);if(n)Object.assign(n,p.npc[nid]);else console.warn('patchMap: unknown npc',id,nid);}
      for(const nid in p.variants||{}){const n=(m.npcs||[]).find(x=>x.id===nid);if(n)n.variants=[...(n.variants||[]),...p.variants[nid]];else console.warn('patchMap: unknown npc',id,nid);}
      for(const k in p.remove||{}){const ids=U.arr(p.remove[k]);if(m[k])m[k]=m[k].filter(x=>!ids.includes(x.id));}
      Object.assign(m,p.set||{});
    }
  }
}

/* ---------- state ---------- */
let S=null,ver=1;
const dirty=()=>{ver++;};
function blankState(){
  return{ver:1,flags:{},vars:{},gold:0,items:{},equips:[],gems:[],chars:{},roster:[],party:[],jobs:[],
    map:null,x:0,y:0,dir:'down',opened:{},npc:{},vehicles:{},vehicle:null,
    playtime:0,steps:0,battles:0,saves:0,encOff:false,
    config:{atb:'wait',battleSpeed:3,textSpeed:3,sound:true,run:'hold'},
    meta:{saveOverride:{}},notes:[],uid:1,lastSlot:null,visited:{}};
}
function newGame(){
  const c=D.config;S=G.state=blankState();
  S.gold=c.startGold||0;S.jobs=[...(c.startJobs||[])];
  for(const id of c.startParty||[])join(id,{silent:true});
  for(const k in c.startItems||{})give(k,c.startItems[k]);
  S.map=c.startMap;S.x=c.startX;S.y=c.startY;S.dir=c.startDir||'down';
  dirty();return S;
}
const uid=()=>S.uid++;

/* ---------- lookup helpers ---------- */
const itemDef=id=>D.items[id]||null;
const isEquipDef=d=>!!d&&(d.type==='weapon'||d.type==='armor');
const gemDef=id=>D.gems[id]||null;
const nameOf=id=>{const d=D.items[id]||D.gems[id]||D.skills[id]||D.abilities[id]||D.jobs[id]||D.enemies[id]||D.chars[id];return d?(d.name||id):id;};
const slotOfCat=cat=>{const c=D.equipCats[cat];return c?c.slot:null;};

/* ---------- inventory ---------- */
function count(id){
  if(gemDef(id)&&!itemDef(id))return S.gems.filter(g=>g.id===id).length;
  if(isEquipDef(itemDef(id)))return S.equips.filter(e=>e.id===id).length;
  return S.items[id]||0;
}
function countAll(id){let n=count(id);if(isEquipDef(itemDef(id))){for(const c of Object.values(S.chars))for(const s of SLOTS)if(c.equip[s]&&c.equip[s].id===id)n++;}return n;}
function makeEquip(id,o={}){return{uid:uid(),id,plus:o.plus||0,sockets:o.sockets??null,links:o.links||null,traits:o.traits||[],el:o.el||null,onHit:o.onHit||null,gems:[]};}
function makeGem(id,o={}){return{uid:uid(),id,ap:o.ap||0};}
function give(id,n=1,o={}){
  if(n<0)return take(id,-n);
  if(id==='gold'){S.gold+=n;return;}
  const d=itemDef(id);
  if(isEquipDef(d)){const out=[];for(let i=0;i<n;i++){const e=makeEquip(id,o);S.equips.push(e);out.push(e);}return out;}
  if(gemDef(id)&&!d){const out=[];for(let i=0;i<n;i++){const g=makeGem(id,o);S.gems.push(g);out.push(g);}return out;}
  if(!d&&!gemDef(id))console.warn('give: unknown id',id);
  S.items[id]=Math.min(d&&d.max||D.config.maxItem||99,(S.items[id]||0)+n);
}
function take(id,n=1){
  if(id==='gold'){S.gold=Math.max(0,S.gold-n);return;}
  const d=itemDef(id);
  if(isEquipDef(d)){for(let i=0;i<n;i++){const k=S.equips.findIndex(e=>e.id===id);if(k<0)break;const e=S.equips.splice(k,1)[0];for(const g of e.gems)if(g)S.gems.push(g);}return;}
  if(gemDef(id)&&!d){for(let i=0;i<n;i++){const k=S.gems.findIndex(g=>g.id===id);if(k<0)break;S.gems.splice(k,1);}return;}
  S.items[id]=Math.max(0,(S.items[id]||0)-n);if(!S.items[id])delete S.items[id];
}
function itemList(filter){return Object.keys(S.items).filter(k=>S.items[k]>0&&(!filter||filter(itemDef(k)||{},k)));}

/* ---------- characters ---------- */
function expNext(lv){return D.rules.expNext?D.rules.expNext(lv):Math.round(8*lv*lv+12*lv);}
function expTotal(lv){let t=0;for(let i=1;i<lv;i++)t+=expNext(i);return t;}
function makeChar(id,o={}){
  const d=D.chars[id];if(!d)throw new Error('unknown character '+id);
  const c={id,name:d.name||id,sprite:d.sprite||id,lv:o.lv||d.lv||1,exp:0,hp:1,mp:0,job:d.job||Object.keys(D.jobs)[0]||null,jobs:{},
    learned:[...(d.learned||[])],slots:[],equip:{},row:d.row||'front',status:{}};
  for(const s of SLOTS)c.equip[s]=null;
  c.exp=expTotal(c.lv);
  if(d.jobs)for(const j in d.jobs)c.jobs[j]={jp:0,lv:0,...d.jobs[j]};
  for(const s in d.equip||{}){const e=makeEquip(d.equip[s]);c.equip[s]=e;}
  for(const ab of d.slots||[])c.slots.push(ab);
  if(c.job&&!S.jobs.includes(c.job)&&D.config.autoUnlockJobs!==false)S.jobs.push(c.job);
  dirty();const st=stats(c);c.hp=st.mhp;c.mp=st.mmp;
  return c;
}
const char=id=>S.chars[id];
const party=()=>S.party.map(id=>S.chars[id]).filter(Boolean);
const roster=()=>S.roster.map(id=>S.chars[id]).filter(Boolean);
const leader=()=>party().find(c=>c.hp>0&&!c.status.petrify)||party()[0];
function join(id,o={}){
  if(!S.chars[id])S.chars[id]=makeChar(id,o);
  const c=S.chars[id];
  if(o.lv&&o.lv>c.lv){c.lv=o.lv;c.exp=expTotal(o.lv);dirty();const st=stats(c);c.hp=st.mhp;c.mp=st.mmp;}
  if(!S.roster.includes(id)){if(S.roster.length>=(D.config.rosterSize||8))console.warn('roster full');S.roster.push(id);}
  if(o.active!==false&&!S.party.includes(id)&&S.party.length<(D.config.partySize||4))S.party.push(id);
  dirty();return c;
}
function leave(id,o={}){
  const c=S.chars[id];if(!c)return;
  S.party=S.party.filter(x=>x!==id);S.roster=S.roster.filter(x=>x!==id);
  if(!o.keepEquip){for(const s of SLOTS){if(c.equip[s]){S.equips.push(c.equip[s]);c.equip[s]=null;}}}
  if(o.forget)delete S.chars[id];
  dirty();
}
function setParty(ids){S.party=ids.filter(id=>S.roster.includes(id)).slice(0,D.config.partySize||4);dirty();}

/* ---------- jobs & abilities ---------- */
const jobDef=c=>D.jobs[c.job]||{name:'-',mods:{},equip:[]};
function jobState(c,j){if(!c.jobs[j])c.jobs[j]={jp:0,lv:0};return c.jobs[j];}
function learn(c,abId){if(!c.learned.includes(abId)){c.learned.push(abId);dirty();return true;}return false;}
function gainJP(c,n){
  const j=D.jobs[c.job];if(!j)return[];
  const js=jobState(c,c.job);js.jp+=n;const got=[];
  const list=j.abilities||[];
  while(js.lv<list.length&&js.jp>=(list[js.lv].jp||0)){js.jp-=list[js.lv].jp||0;const ab=list[js.lv].id;js.lv++;if(learn(c,ab))got.push(ab);}
  if(js.lv>=list.length)js.jp=Math.min(js.jp,99999);
  return got;
}
const jobLevel=(c,j)=>jobState(c,j||c.job).lv;
const jobMastered=(c,j)=>{const d=D.jobs[j||c.job];return !!d&&jobLevel(c,j)>=(d.abilities||[]).length;};
function slotCount(c){const j=jobDef(c);return j.slots!=null?j.slots:D.config.abilitySlots;}
function slottable(c){return c.learned.filter(a=>{const d=D.abilities[a];return d&&d.type!=='spell'&&d.slot!==false;});}
function setSlot(c,i,abId){while(c.slots.length<slotCount(c))c.slots.push(null);if(abId&&c.slots.includes(abId)&&c.slots[i]!==abId)c.slots[c.slots.indexOf(abId)]=null;c.slots[i]=abId||null;dirty();}
function changeJob(c,j){
  if(!D.jobs[j]||(D.jobs[j].only&&!D.jobs[j].only.includes(c.id)))return false;c.job=j;jobState(c,j);
  c.slots=c.slots.slice(0,slotCount(c));
  for(const s of SLOTS){const e=c.equip[s];if(e&&!canEquip(c,e.id,s,true)){S.equips.push(e);c.equip[s]=null;}}
  dirty();const st=stats(c);c.hp=Math.min(c.hp,st.mhp);c.mp=Math.min(c.mp,st.mmp);return true;
}
function activeAbilities(c){
  const j=jobDef(c);const out=[];
  for(const a of j.innate||[])out.push(a);
  for(const a of c.slots)if(a&&c.learned.includes(a))out.push(a);
  for(const a of c.learned){const d=D.abilities[a];if(d&&d.always)out.push(a);}
  return[...new Set(out)];
}

/* ---------- gems ---------- */
function gemLevel(g){const d=gemDef(g.id);if(!d)return 1;const th=d.ap||[0];let lv=0;for(const t of th)if(g.ap>=t)lv++;return Math.max(1,lv);}
const gemMaxLevel=g=>{const d=gemDef(g.id);return d&&d.ap?d.ap.length:1;};
function gemCumulative(list,lv){const out=[];(list||[]).slice(0,lv).forEach(e=>{for(const x of U.arr(e))out.push(x);});return out;}
function gemSpells(g){const d=gemDef(g.id);if(!d)return[];if(d.type==='summon')return gemCumulative(d.summons,gemLevel(g));return gemCumulative(d.spells,gemLevel(g));}
function gemTraits(g){const d=gemDef(g.id);if(!d||!d.traits)return[];const lv=gemLevel(g);const t=d.traits;if(Array.isArray(t[0]))return t[Math.min(lv,t.length)-1]||[];return t;}
const sockets=e=>{const d=itemDef(e.id)||{};return e.sockets!=null?e.sockets:(d.sockets||0);};
const links=e=>{const d=itemDef(e.id)||{};return e.links||d.links||[];};
function equippedGems(c){const out=[];for(const s of SLOTS){const e=c.equip[s];if(!e)continue;(e.gems||[]).forEach((g,i)=>{if(g)out.push({gem:g,equip:e,slot:s,index:i});});}return out;}
function linkedPartner(e,i){for(const[a,b]of links(e)){if(a===i)return e.gems[b]||null;if(b===i)return e.gems[a]||null;}return null;}
/* returns modifiers supplied by support gems linked to gem at e.gems[i] */
function supportMods(e,i){
  const p=linkedPartner(e,i);if(!p)return null;const pd=gemDef(p.id);if(!pd||pd.type!=='support')return null;
  return{kind:pd.support,gem:p,lv:gemLevel(p),def:pd};
}
function socketGem(c,slot,idx,gem){
  const e=c?c.equip[slot]:slot;if(!e)return false;
  while(e.gems.length<sockets(e))e.gems.push(null);
  const old=e.gems[idx];if(old)S.gems.push(old);
  if(gem){const k=S.gems.indexOf(gem);if(k>=0)S.gems.splice(k,1);}
  e.gems[idx]=gem||null;dirty();return true;
}

/* ---------- equipment ---------- */
function equipCatsFor(c){
  const j=jobDef(c);const set=new Set(j.equip||[]);
  const d=D.chars[c.id]||{};for(const x of d.equipAlways||[])set.add(x);
  for(const t of traitsOf(c,true))if(t.startsWith('equip:'))set.add(t.slice(6));
  return set;
}
function canEquip(c,itemId,slot,skipTraitCheck){
  const d=itemDef(itemId);if(!isEquipDef(d))return false;
  const cats=equipCatsFor(c);if(!cats.has(d.cat)&&!(d.anyone))return false;
  if(d.only&&!d.only.includes(c.id))return false;
  if(!slot)return true;
  const s=slotOfCat(d.cat);
  if(s==='acc')return slot==='acc1'||slot==='acc2';
  if(slot==='offhand'){if(s==='offhand')return !(c.equip.weapon&&(itemDef(c.equip.weapon.id)||{}).twoHanded);if(s==='weapon')return !d.twoHanded&&hasTrait(c,'dualWield');return false;}
  return s===slot;
}
/* gems never stay on equipment that goes back to the bag: they move to the new piece (same socket when free, else the
   first free one), and whatever does not fit returns to the gem bag */
function moveGems(from,to){
  if(!from||!from.gems)return;const left=[];
  if(to){const n=sockets(to);while(to.gems.length<n)to.gems.push(null);
    from.gems.forEach((g,i)=>{if(!g)return;if(i<n&&!to.gems[i]){to.gems[i]=g;}else left.push(g);});
    for(const g of left.slice()){const k=to.gems.findIndex((x,i)=>!x&&i<n);if(k<0)break;to.gems[k]=g;left.splice(left.indexOf(g),1);}}
  else from.gems.forEach(g=>{if(g)left.push(g);});
  for(const g of left)S.gems.push(g);
  from.gems=from.gems.map(()=>null);
}
function toBag(e){if(!e)return;moveGems(e,null);S.equips.push(e);}
function equip(c,slot,inst){
  const old=c.equip[slot];
  if(inst){const k=S.equips.indexOf(inst);if(k>=0)S.equips.splice(k,1);}
  if(old){moveGems(old,inst);S.equips.push(old);}
  c.equip[slot]=inst||null;
  if(inst&&slot==='weapon'&&(itemDef(inst.id)||{}).twoHanded&&c.equip.offhand){toBag(c.equip.offhand);c.equip.offhand=null;}
  dirty();
  // re-validate (e.g. lost dualWield)
  for(const s of SLOTS){const e=c.equip[s];if(e&&!canEquip(c,e.id,s)){toBag(e);c.equip[s]=null;dirty();}}
  const st=stats(c);c.hp=Math.min(c.hp,st.mhp);c.mp=Math.min(c.mp,st.mmp);
}
function plusBonus(base,plus){if(!plus||!base)return 0;const p=D.config.forgeRules.statPct||10;return Math.max(plus,Math.ceil(base*p*plus/100));}
function equipStat(e,k){const d=itemDef(e.id)||{};const b=d[k]||0;return b+plusBonus(b,e.plus);}
function equipTraits(e){const d=itemDef(e.id)||{};return[...(d.traits||[]),...(e.traits||[])];}

/* ---------- stats ---------- */
function traitsOf(c,noEquip){
  const out=[];const j=jobDef(c);
  for(const t of j.traits||[])out.push(t);
  for(const a of activeAbilities(c)){const d=D.abilities[a];if(d&&d.traits)for(const t of d.traits)out.push(t);}
  if(!noEquip){for(const s of SLOTS){const e=c.equip[s];if(e)for(const t of equipTraits(e))out.push(t);}
    for(const x of equippedGems(c)){const d=gemDef(x.gem.id);if(d&&d.type==='independent')for(const t of gemTraits(x.gem))out.push(t);}}
  return out;
}
function hasTrait(c,t){return traitsOf(c).includes(t);}
const statCache=new Map();
function stats(c){
  const key=c.id;const hit=statCache.get(key);if(hit&&hit.ver===ver&&hit.lv===c.lv&&hit.job===c.job)return hit.st;
  const d=D.chars[c.id]||{base:{},growth:{}};const j=jobDef(c);const base=d.base||{},gr=d.growth||{};
  const st={lv:c.lv};
  for(const k of STATS){let v=D.rules.charStat?D.rules.charStat(c,d,k,c.lv,j):(base[k]||0)+(gr[k]||0)*(c.lv-1);v=v*((j.mods&&j.mods[k]!=null?j.mods[k]:100)/100);st[k]=Math.floor(v);}
  st.atk=0;st.atk2=0;st.def=0;st.mdef=0;st.eva=0;st.meva=0;st.hit=95;st.hit2=95;
  const el={weak:new Set(d.weak||[]),resist:new Set(),absorb:new Set(),immune:new Set()},immune=new Set();
  const atkEl=new Set(),atkEl2=new Set(),onHit={},onHit2={};
  let pctHp=0,pctMp=0;
  for(const s of SLOTS){const e=c.equip[s];if(!e)continue;const id=itemDef(e.id)||{};
    for(const k of STATS)if(id.stats&&id.stats[k])st[k]+=id.stats[k];
    if(id.type==='weapon'){
      const a=equipStat(e,'atk');const off=s==='offhand';
      if(off){st.atk2=a;st.hit2=id.hit||95;}else{st.atk=a;st.hit=id.hit||95;}
      for(const x of U.arr(id.el))(off?atkEl2:atkEl).add(x);if(e.el)(off?atkEl2:atkEl).add(e.el);
      Object.assign(off?onHit2:onHit,id.onHit||{},e.onHit||{});
    }else{st.def+=equipStat(e,'def');st.mdef+=equipStat(e,'mdef');}
    st.eva+=id.eva||0;st.meva+=id.meva||0;
    for(const x of id.resist||[])el.resist.add(x);for(const x of id.absorb||[])el.absorb.add(x);for(const x of id.nullify||[])el.immune.add(x);
    for(const x of id.immune||[])immune.add(x);for(const x of id.weak||[])el.weak.add(x);
    // gems in this item
    (e.gems||[]).forEach((g,i)=>{if(!g)return;const gd=gemDef(g.id);if(!gd)return;
      for(const k in gd.stats||{}){if(k==='hp')pctHp+=gd.stats[k];else if(k==='mp')pctMp+=gd.stats[k];else st[k]=(st[k]||0)+gd.stats[k];}
      const sm=supportMods(e,i);
      if(sm&&(sm.kind==='element'||sm.kind==='status')){
        const isW=id.type==='weapon';const gEl=gd.el,gSt=gd.status;
        if(sm.kind==='element'&&gEl){if(isW)(s==='offhand'?atkEl2:atkEl).add(gEl);else{if(sm.lv>=3)el.absorb.add(gEl);else if(sm.lv>=2)el.immune.add(gEl);else el.resist.add(gEl);}}
        if(sm.kind==='status'&&gSt){if(isW)(s==='offhand'?onHit2:onHit)[gSt]=Math.max((onHit[gSt]||0),20+sm.lv*10);else immune.add(gSt);}
      }
    });
  }
  const tr=traitsOf(c);
  for(const t of tr){
    let m=/^(hp|mp|str|mag|vit|spr|agi|luck)([+-]\d+)(%?)$/.exec(t);
    if(m){const n=+m[2];if(m[1]==='hp')pctHp+=n;else if(m[1]==='mp')pctMp+=n;else st[m[1]]+=m[3]?Math.floor(st[m[1]]*n/100):n;continue;}
    m=/^(resist|absorb|nullify|weak):(\w+)$/.exec(t);if(m){(m[1]==='nullify'?el.immune:el[m[1]]).add(m[2]);continue;}
    m=/^immune:(\w+)$/.exec(t);if(m){immune.add(m[1]);continue;}
    m=/^el:(\w+)$/.exec(t);if(m){atkEl.add(m[1]);continue;}
    if(t==='float')immune.add('earthquake');
  }
  st.mhp=Math.max(1,Math.floor(st.hp*(1+pctHp/100)));st.mmp=Math.max(0,Math.floor(st.mp*(1+pctMp/100)));
  st.mhp=Math.min(st.mhp,D.config.maxHp||9999);st.mmp=Math.min(st.mmp,D.config.maxMp||999);
  st.def+=Math.floor(st.vit/2);st.mdef+=Math.floor(st.spr/2);st.eva+=Math.floor(st.agi/4);st.meva+=Math.floor(st.spr/4);
  if(!c.equip.weapon&&!(c.equip.offhand&&(itemDef(c.equip.offhand.id)||{}).type==='weapon'))st.atk=Math.max(st.atk,Math.floor(st.str/2)+(hasTraitIn(tr,'martial')?st.lv*2:0));
  st.el={weak:[...el.weak],resist:[...el.resist],absorb:[...el.absorb],immune:[...el.immune]};
  st.immune=[...immune];st.atkEl=[...atkEl];st.atkEl2=[...atkEl2];st.onHit=onHit;st.onHit2=onHit2;st.traits=tr;
  st.dual=!!(c.equip.offhand&&(itemDef(c.equip.offhand.id)||{}).type==='weapon');
  st.ranged=!!(c.equip.weapon&&(equipTraits(c.equip.weapon).includes('ignoreRow')||(itemDef(c.equip.weapon.id)||{}).ranged))||tr.includes('ignoreRow');
  statCache.set(key,{ver,lv:c.lv,job:c.job,st});
  return st;
}
const hasTraitIn=(tr,t)=>tr.includes(t);
/* preview stats as if `inst` were equipped in `slot` */
/* best gear: per slot, the bag piece that raises a weighted stat score most (accessories with special traits are kept) */
function optimizeEquip(c){
  const st0=stats(c);const phys=(st0.atk||0)>=(st0.mag||0);
  const score=st=>(st.atk||0)*(phys?2:.4)+(st.mag||0)*(phys?.4:2)+(st.def||0)+(st.mdef||0)+(st.agi||0)*.8+(st.mhp||0)/12+(st.mmp||0)/8;
  let changed=0;
  for(const slot of SLOTS){
    if(slot==='offhand'&&c.equip.weapon&&(itemDef(c.equip.weapon.id)||{}).twoHanded)continue;
    const cur=c.equip[slot];if(cur&&slot.startsWith('acc')&&equipTraits(cur).length)continue;
    let best=cur,bs=score(previewEquip(c,slot,cur));
    for(const e of S.equips){if(!canEquip(c,e.id,slot))continue;if(slot.startsWith('acc')&&equipTraits(e).length)continue;
      const v=score(previewEquip(c,slot,e));if(v>bs+0.01){bs=v;best=e;}}
    if(best!==cur){equip(c,slot,best);changed++;}
  }
  return changed;
}
function previewEquip(c,slot,inst){
  const save={...c.equip};c.equip[slot]=inst||null;dirty();const st=stats(c);c.equip=save;dirty();return st;
}
/* ---------- battle commands & spells for a character ---------- */
function commandsOf(c){
  const j=jobDef(c);const out=[];
  if(!j.noFight)out.push('fight');
  for(const x of j.commands||[])out.push(x);
  for(const x of (D.chars[c.id]||{}).commands||[])out.push(x);   // character-innate commands (any job)
  for(const a of activeAbilities(c)){const d=D.abilities[a];if(d&&d.type==='command'&&d.command)out.push(d.command);}
  for(const x of equippedGems(c)){const d=gemDef(x.gem.id);if(d&&d.type==='command'&&d.command)out.push(d.command);}
  const gs=equippedGems(c);
  if(gs.some(x=>{const d=gemDef(x.gem.id);return d&&d.type==='magic';})&&!out.some(k=>{const cd=D.commands[k]||{};return cd.kind==='spells'&&cd.gemSpells!==false;}))out.push('magic');
  if(gs.some(x=>{const d=gemDef(x.gem.id);return d&&d.type==='summon';}))out.push('summon');
  out.push('item');
  for(const x of D.config.extraCommands||[])out.push(x);
  return[...new Set(out)].filter(k=>D.commands[k]);
}
/* every spell/skill the character can use: [{id, src:'learned'|'gem', gem, equip, idx, mods:{all,drain,quick,...}}] */
function knownSkills(c){
  const out=[],seen=new Map();
  const add=(id,info)=>{if(!D.skills[id])return;const prev=seen.get(id);if(prev){if(info.mods)Object.assign(prev.mods,info.mods);return;}const e={id,mods:{},...info};seen.set(id,e);out.push(e);};
  for(const a of c.learned){const d=D.abilities[a];if(d&&d.type==='spell')for(const s of U.arr(d.skill||d.skills))add(s,{src:'learned'});}
  for(const s of D.chars[c.id]&&D.chars[c.id].skills||[])add(s,{src:'learned'});
  for(const x of equippedGems(c)){const d=gemDef(x.gem.id);if(!d||(d.type!=='magic'&&d.type!=='summon'))continue;
    const sm=supportMods(x.equip,x.index);const mods={};if(sm)mods[sm.kind]=sm.lv;
    for(const s of gemSpells(x.gem))add(s,{src:'gem',gem:x.gem,mods:{...mods},summon:d.type==='summon'});}
  return out;
}
function skillsForCommand(c,cmdId){
  const cmd=D.commands[cmdId]||{};const all=knownSkills(c);
  if(cmd.kind==='summon')return all.filter(s=>s.summon);
  if(cmd.kind==='spells'){
    const cats=cmd.cats;
    return all.filter(s=>{if(s.summon)return false;const sk=D.skills[s.id];if(s.src==='gem'&&cmd.gemSpells===false)return false;if(s.src==='gem')return !cats||cats.includes(sk.cat)||cmdId==='magic';return !cats||cats.includes(sk.cat);});
  }
  if(cmd.kind==='list'){const fixed=(cmd.skills||[]).filter(id=>D.skills[id]&&!all.some(s=>s.id===id)).map(id=>({id,mods:{},src:'cmd'}));
    return[...fixed,...all.filter(s=>(cmd.cats||[]).includes(D.skills[s.id].cat))];}
  return[];
}
function counterSkills(c){const out=[];for(const x of equippedGems(c)){const sm=supportMods(x.equip,x.index);if(sm&&sm.kind==='counter'){const sp=gemSpells(x.gem);const d=gemDef(x.gem.id);if(d&&d.type==='command'&&d.command)out.push({command:d.command});else if(sp.length)out.push({skill:sp[sp.length-1],lv:sm.lv});}}return out;}

/* ---------- exp / levels ---------- */
function gainExp(c,n){
  const ups=[];c.exp+=n;const max=D.config.maxLevel||99;
  while(c.lv<max&&c.exp>=expTotal(c.lv+1)){const before=stats(c);c.lv++;dirty();const after=stats(c);c.hp+=after.mhp-before.mhp;c.mp+=after.mmp-before.mmp;ups.push(c.lv);
    const d=D.chars[c.id];if(d&&d.learnAt&&d.learnAt[c.lv])for(const a of U.arr(d.learnAt[c.lv]))learn(c,a);}
  return ups;
}
function setLevel(c,lv){c.lv=U.clamp(lv,1,D.config.maxLevel||99);c.exp=expTotal(c.lv);dirty();const st=stats(c);c.hp=st.mhp;c.mp=st.mmp;}
function healChar(c,full=true){const st=stats(c);c.hp=st.mhp;c.mp=st.mmp;if(full)c.status={};}
function healAll(){for(const c of roster())healChar(c,true);}

/* ---------- forge ---------- */
function forgeRules(e){const d=itemDef(e.id)||{};return{...D.config.forgeRules,...(d.forge||{})};}
function canAfford(cost){if(!cost)return true;if((cost.gold||0)>S.gold)return false;for(const m in cost.mats||{})if(count(m)<cost.mats[m])return false;return true;}
function pay(cost){if(!cost)return;S.gold-=cost.gold||0;for(const m in cost.mats||{})take(m,cost.mats[m]);}
function upgradeCost(e,station){const r=forgeRules(e);const max=Math.min(r.maxPlus,(station&&station.upgrade&&station.upgrade.max)||r.maxPlus);if(e.plus>=max)return null;return r.upgradeCosts[e.plus]||r.upgradeCosts[r.upgradeCosts.length-1];}
function socketCost(e){const r=forgeRules(e);const n=sockets(e);if(n>=r.maxSockets||r.noSocket)return null;return r.socketCosts[n]||r.socketCosts[r.socketCosts.length-1];}
function linkable(e){const n=sockets(e);const L=links(e);const used=new Set(L.flat());for(let i=0;i+1<n;i++)if(!used.has(i)&&!used.has(i+1))return[i,i+1];return null;}
function doUpgrade(e,station){const c=upgradeCost(e,station);if(!c||!canAfford(c))return false;pay(c);e.plus++;dirty();return true;}
function doSocket(e){const c=socketCost(e);if(!c||!canAfford(c))return false;pay(c);e.sockets=sockets(e)+1;while(e.gems.length<e.sockets)e.gems.push(null);dirty();return true;}
function doLink(e){const p=linkable(e);const c=forgeRules(e).linkCost;if(!p||!canAfford(c))return false;pay(c);e.links=[...links(e).map(x=>x.slice()),p];dirty();return true;}
function canImbue(e,r){const d=itemDef(e.id)||{};if(r.cats&&!r.cats.includes(d.cat))return false;if(r.types&&!r.types.includes(d.type))return false;
  for(const t of r.traits||[])if(equipTraits(e).includes(t))return false;if(r.el&&e.el===r.el)return false;return true;}
function doImbue(e,rid){const r=D.recipes[rid];if(!r||!canImbue(e,r)||!canAfford(r))return false;pay(r);e.traits=[...(e.traits||[]),...(r.traits||[])];if(r.el)e.el=r.el;if(r.onHit)e.onHit={...(e.onHit||{}),...r.onHit};dirty();return true;}
function doCraft(rid){const r=D.recipes[rid];if(!r||!canAfford(r))return false;pay(r);give(r.make,r.n||1);dirty();return true;}
function equipLabel(e){const d=itemDef(e.id)||{};return(d.name||e.id)+(e.plus?' +'+e.plus:'');}

/* ---------- conditions ---------- */
function cmp(v,c){
  if(c.eq!==undefined)return v==c.eq;if(c.is!==undefined)return v===c.is;if(c.ne!==undefined)return v!=c.ne;
  if(c.gte!==undefined&&!(v>=c.gte))return false;if(c.gt!==undefined&&!(v>c.gt))return false;
  if(c.lte!==undefined&&!(v<=c.lte))return false;if(c.lt!==undefined&&!(v<c.lt))return false;
  if(c.eq===undefined&&c.gte===undefined&&c.gt===undefined&&c.lte===undefined&&c.lt===undefined&&c.is===undefined&&c.ne===undefined)return !!v;
  return true;
}
function cond(c,ctx){
  if(c==null||c===true)return true;if(c===false)return false;
  if(typeof c==='function')return !!c(G,ctx);
  if(typeof c==='string'){if(c[0]==='!')return !S.flags[c.slice(1)];return !!S.flags[c];}
  if(Array.isArray(c))return c.every(x=>cond(x,ctx));
  if(c.all)return c.all.every(x=>cond(x,ctx));
  if(c.any)return c.any.some(x=>cond(x,ctx));
  if(c.not!==undefined)return !cond(c.not,ctx);
  if(c.flag!==undefined)return U.arr(c.flag).every(f=>!!S.flags[f]);
  if(c.notFlag!==undefined)return U.arr(c.notFlag).every(f=>!S.flags[f]);
  if(c.var!==undefined)return cmp(S.vars[c.var]??0,c);
  if(c.item!==undefined)return countAll(c.item)>=(c.n||1);
  if(c.noItem!==undefined)return countAll(c.noItem)<1;
  if(c.gold!==undefined)return S.gold>=c.gold;
  if(c.inParty!==undefined)return U.arr(c.inParty).every(id=>S.party.includes(id));
  if(c.inRoster!==undefined)return U.arr(c.inRoster).every(id=>S.roster.includes(id));
  if(c.partySize!==undefined)return cmp(S.party.length,c.partySize);
  if(c.job!==undefined){const ch=S.chars[c.who||S.party[0]];return !!ch&&ch.job===c.job;}
  if(c.jobUnlocked!==undefined)return S.jobs.includes(c.jobUnlocked);
  if(c.level!==undefined){const ch=c.who?S.chars[c.who]:leader();return !!ch&&ch.lv>=c.level;}
  if(c.chance!==undefined)return U.chance(c.chance);
  if(c.hour!==undefined){const h=new Date().getHours();const[a,b]=c.hour;return a<=b?(h>=a&&h<b):(h>=a||h<b);}
  if(c.weekday!==undefined)return U.arr(c.weekday).includes(new Date().getDay());
  if(c.saveCount!==undefined)return cmp(S.saves,c.saveCount);
  if(c.hasSave!==undefined)return !!hasAnySave()===!!c.hasSave;
  if(c.playtime!==undefined)return cmp(S.playtime/60,c.playtime);
  if(c.vehicle!==undefined)return S.vehicle===c.vehicle;
  if(c.map!==undefined)return S.map===c.map;
  if(c.chest!==undefined)return !!S.opened[c.chest];
  if(c.visited!==undefined)return !!S.visited[c.visited];
  if(c.battle!==undefined)return S.vars._battle===c.battle;
  if(c.js)return !!c.js(G,ctx);
  console.warn('unknown condition',c);return false;
}

/* ---------- text interpolation ---------- */
function fmtTime(sec){sec=Math.floor(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec/60)%60;return h+':'+String(m).padStart(2,'0');}
function fmtDate(t){const d=new Date(t);const p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;}
function daypart(){const h=new Date().getHours();return h<5?'夜明け前':h<11?'朝':h<16?'昼':h<19?'夕方':'夜';}
function interp(s){
  if(typeof s!=='string'||s.indexOf('{')<0)return s;
  return s.replace(/\{(\w+)(?::([^}]*))?\}/g,(m,k,a)=>{
    try{
      switch(k){
        case'name':{const c=S&&S.chars[a];return c?c.name:(D.chars[a]?D.chars[a].name:a);}
        case'leader':{const l=S&&leader();return l?l.name:'';}
        case'player':return(S&&S.vars.playerName)||(S&&leader()?leader().name:'');
        case'gold':return String(S?S.gold:0);
        case'var':return String(S&&S.vars[a]!=null?S.vars[a]:0);
        case'item':return nameOf(a);
        case'count':return String(S?countAll(a):0);
        case'time':{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
        case'date':{const d=new Date();return`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;}
        case'weekday':return'日月火水木金土'[new Date().getDay()]+'曜日';
        case'hour':return String(new Date().getHours());
        case'daypart':return daypart();
        case'playtime':return fmtTime(S?S.playtime:0);
        case'saves':return String(S?S.saves:0);
        case'battles':return String(S?S.battles:0);
        case'steps':return String(S?S.steps:0);
        case'slotName':{const h=slotHeader(+a);return h?h.leader:'---';}
        case'slotTime':{const h=slotHeader(+a);return h?fmtTime(h.playtime):'--:--';}
        case'slotPlace':{const h=slotHeader(+a);return h?h.place:'---';}
        case'lastSave':{const h=latestHeader();return h?fmtDate(h.time):'---';}
        case'lastPlace':{const h=latestHeader();return h?h.place:'---';}
        case'cur':return D.config.currency||'G';
        case'gem':return D.config.gemName||'ジェム';
      }
    }catch(e){}
    return m;
  });
}

/* ---------- save / load ---------- */
const key=n=>(D.config.saveKey||'jrpg')+'-slot'+n;
const metaKey=()=>(D.config.saveKey||'jrpg')+'-meta';
function readMeta(){try{return JSON.parse(G.store.get(metaKey())||'{}')||{};}catch(e){return{};}}
function writeMeta(m){G.store.set(metaKey(),JSON.stringify(m));}
function placeName(){const m=S&&S.map&&D.maps[S.map];return m?(m.name||S.map):'';}
function save(n){
  S.saves++;S.lastSlot=n;
  if(G.field&&G.field.syncState)G.field.syncState();
  const l=leader();
  const header={time:Date.now(),leader:l?l.name:'',lv:l?l.lv:1,place:placeName(),playtime:S.playtime,party:party().map(c=>({sprite:c.sprite,name:c.name,lv:c.lv})),gold:S.gold};
  const ok=G.store.set(key(n),JSON.stringify({header,state:S}));
  if(ok){const m=readMeta();m.last=n;writeMeta(m);}
  else S.saves--;
  return ok;
}
function slotData(n){try{const s=G.store.get(key(n));return s?JSON.parse(s):null;}catch(e){return null;}}
function slotHeader(n){
  const d=slotData(n);const h=d?{...d.header}:null;
  const o=(S&&S.meta.saveOverride&&S.meta.saveOverride[n])||(readMeta().overrides||{})[n];
  if(o){if(o.empty)return null;return{...(h||{time:Date.now(),leader:'',lv:1,place:'',playtime:0,party:[]}),...o,overridden:true};}
  return h;
}
function latestHeader(){let best=null;for(let i=1;i<=3;i++){const d=slotData(i);if(d&&(!best||d.header.time>best.time))best=d.header;}return best;}
function hasAnySave(){for(let i=1;i<=3;i++)if(G.store.get(key(i)))return true;return false;}
function load(n){
  const d=slotData(n);if(!d||!d.state)return false;
  const o=(S&&S.meta.saveOverride&&S.meta.saveOverride[n])||(readMeta().overrides||{})[n];
  if(o&&o.loadEvent){G.state=S=migrate(d.state);S.lastSlot=n;dirty();return{event:o.loadEvent};}
  G.state=S=migrate(d.state);S.lastSlot=n;dirty();return true;
}
function migrate(st){const b=blankState();for(const k in b)if(st[k]===undefined)st[k]=b[k];st.config={...b.config,...st.config};st.meta={...b.meta,...st.meta};return st;}
function lastSlot(){return readMeta().last||null;}
function setSaveOverride(slot,o,persist){
  if(!S.meta.saveOverride)S.meta.saveOverride={};
  if(o==null){delete S.meta.saveOverride[slot];}else S.meta.saveOverride[slot]=o;
  if(persist!==undefined){const m=readMeta();m.overrides=m.overrides||{};if(o==null||!persist)delete m.overrides[slot];else m.overrides[slot]=o;writeMeta(m);}
}
function snapshot(){return JSON.parse(JSON.stringify(S));}
function restore(snap){G.state=S=snap;dirty();}

/* ---------- RULES: every formula lives here. Override any by defining GAME.def.rules.<name> ---------- */
const R={
  /* a/t are battle units: {st:{str,mag,vit,spr,agi,luck,atk,def,mdef,eva,meva,hit,lv}, status:{}, row, side, defending, traits[]} */
  physDamage(a,t,o={}){
    const st=a.st,atk=o.atk!=null?o.atk:st.atk;
    let base=(atk*1.4+st.str*1.1+st.lv*0.6)*(o.power||1);
    let d=base*U.rnd(.9,1.1)-(o.ignoreDef?0:t.st.def*0.9);
    d=Math.max(1,d);
    if(o.crit)d*=2;
    if(!o.ranged&&!o.ignoreRow){if(a.row==='back')d*=.5;if(t.row==='back')d*=.5;}
    if(t.defending)d*=.5;
    if(t.status.protect&&!o.ignoreDef)d*=.5;
    if(a.status.berserk)d*=1.5;
    if(a.traits&&a.traits.includes('powerUp'))d*=1.25;
    return d;
  },
  magDamage(a,t,sk,o={}){
    let d=((sk.power||0)+a.st.mag*2.4)*U.rnd(.92,1.08)-(sk.ignoreDef?0:t.st.mdef*0.8);
    d=Math.max(1,d);
    if(o.spread)d*=.6;
    if(t.status.shell&&!sk.ignoreDef)d*=.5;
    if(a.traits&&a.traits.includes('magicUp'))d*=1.25;
    return d;
  },
  healAmount(a,t,sk,o={}){let h=((sk.heal||0)+a.st.mag*3)*U.rnd(.92,1.08);if(o.spread)h*=.7;if(a.traits&&a.traits.includes('healUp'))h*=1.25;return h;},
  critChance(a,t,o={}){return 4+(a.st.luck||0)/6+((a.traits||[]).includes('critUp')?15:0)+(o.critBonus||0);},
  physHit(a,t,o={}){
    if(t.status.sleep||t.status.stop||t.status.petrify)return 100;
    let h=(o.hit!=null?o.hit:a.st.hit||95)-(t.st.eva||0);if(a.status.blind)h*=.5;return U.clamp(h,5,99);
  },
  statusHit(a,t,sk,chance){return U.clamp(chance*(1-(t.st.meva||0)/200),0,100);},
  atbRate(u){const spd=[.6,.8,1,1.25,1.6][U.clamp((S&&S.config.battleSpeed)||3,1,5)-1];let r=(u.st.agi*1.3+22)*1.5*spd;if(u.status.haste)r*=1.5;if(u.status.slow)r*=.5;return r;},
  fleeChance(party,enemies){const a=party.reduce((s,x)=>s+x.st.agi,0)/Math.max(1,party.length),b=enemies.reduce((s,x)=>s+x.st.agi,0)/Math.max(1,enemies.length);return U.clamp(55+(a-b)*3,25,95);},
  stealChance(a,t,rate){return U.clamp(rate*(1+(a.st.agi-t.st.agi)/50)*((a.traits||[]).includes('stealUp')?1.5:1),1,100);},
  poisonTick(u){return Math.max(1,Math.floor(u.mhp/16));},
  regenTick(u){return Math.max(1,Math.floor(u.mhp/20));},
  enemyScale(d,lv){const b=d.lv||lv||1;return lv&&lv!==b?1+(lv-b)*0.12:1;},
  expNext,
};
G.rules=new Proxy(R,{get:(o,k)=>D.rules[k]||o[k]});

G.sys={STATS,SLOTS,SLOT_NAMES,applyDefaults,newGame,blankState,dirty,get ver(){return ver;},
  itemDef,gemDef,isEquipDef,nameOf,slotOfCat,count,countAll,give,take,itemList,makeEquip,makeGem,
  makeChar,char,party,roster,leader,join,leave,setParty,expNext,expTotal,gainExp,setLevel,healChar,healAll,
  jobDef,jobState,learn,gainJP,jobLevel,jobMastered,slotCount,slottable,setSlot,changeJob,activeAbilities,
  gemLevel,gemMaxLevel,gemSpells,gemTraits,sockets,links,equippedGems,linkedPartner,supportMods,socketGem,
  equipCatsFor,canEquip,equip,optimizeEquip,moveGems,equipStat,equipTraits,equipLabel,stats,previewEquip,traitsOf,hasTrait,
  commandsOf,knownSkills,skillsForCommand,counterSkills,
  forgeRules,canAfford,pay,upgradeCost,socketCost,linkable,doUpgrade,doSocket,doLink,canImbue,doImbue,doCraft,
  cond,interp,fmtTime,fmtDate,save,load,slotData,slotHeader,hasAnySave,lastSlot,setSaveOverride,readMeta,writeMeta,snapshot,restore,
};
})();
