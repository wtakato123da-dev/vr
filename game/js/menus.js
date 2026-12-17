/* menus.js — field menu (items, skills, equip, gems, jobs, abilities, status, formation, notes, config, save),
   shops, inns, forge, save/load slot menu. All screens are widgets on GAME.ui's stack. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const T=()=>G.ui;const SYS=()=>G.sys;const S=()=>G.state;
const F16=G.F16;
const push=w=>G.ui.push(w),close=(w,r)=>G.ui.close(w,r);
const cur=()=>D.config.currency||'G';
const STATN={hp:'HP',mp:'MP',str:'ちから',mag:'まりょく',vit:'たいりょく',spr:'せいしん',agi:'すばやさ',luck:'うん',atk:'こうげき',def:'ぼうぎょ',mdef:'まほうぼうぎょ',eva:'かいひ',meva:'まほうかいひ'};
const gemName=()=>D.config.gemName||'ジェム';

function drawCharRow(c,x,y,w){
  const st=SYS().stats(c);
  G.gfx.drawChar(G.ctx,c.sprite,'down',0,x+2,y+34);
  if(c.hp<=0){G.ctx.fillStyle='rgba(20,0,30,.55)';G.ctx.fillRect(x-2,y,40,54);}
  T().txt(c.name,x+52,y+2,'#fff');T().fit((SYS().jobDef(c).name||''),x+132,y+2,90,'#c8d0ff');T().txt(`Lv ${c.lv}`,x+w-10,y+2,'#ffe890',F16,'right');
  T().txt('HP',x+52,y+26,'#c8d0ff');T().txt(`${c.hp}/${st.mhp}`,x+210,y+26,c.hp<=0?'#ff7070':c.hp<st.mhp/4?'#ffe060':'#fff',F16,'right');T().bar(x+220,y+32,w-232,6,c.hp/st.mhp,'#58e070');
  T().txt('MP',x+52,y+48,'#c8d0ff');T().txt(`${c.mp}/${st.mmp}`,x+210,y+48,'#fff',F16,'right');T().bar(x+220,y+54,w-232,6,st.mmp?c.mp/st.mmp:0,'#68a8ff');
  const sm=Object.keys(c.status||{}).filter(k=>D.statuses[k]);sm.slice(0,3).forEach((k,i)=>T().txt(D.statuses[k].short,x+52+i*18,y+70,D.statuses[k].color,G.font(12)));
  if(c.row==='back')T().txt('後列',x+w-10,y+70,'#a8b0e0',G.font(12),'right');
}
/* ---------- field use of items/skills ---------- */
function fieldEffect(sk,t,caster){
  const st=SYS().stats(t);let used=false;
  if(sk.revive){if(t.hp<=0){t.hp=Math.max(1,Math.floor(st.mhp*sk.revive));delete t.status.ko;used=true;}else if(!sk.heal&&!sk.hp&&!sk.hpPct)return false;}
  if(t.hp<=0)return used;
  if(sk.heal!=null&&t.hp<st.mhp){const cs=caster?SYS().stats(caster):{mag:0,traits:[]};const h=G.rules.healAmount({st:cs,traits:cs.traits},{st},sk,{});t.hp=Math.min(st.mhp,t.hp+Math.round(h));used=true;}
  if(sk.hp&&t.hp<st.mhp){t.hp=Math.min(st.mhp,t.hp+sk.hp);used=true;}
  if(sk.hpPct&&t.hp<st.mhp){t.hp=Math.min(st.mhp,t.hp+Math.round(st.mhp*sk.hpPct/100));used=true;}
  if((sk.mpRestore||sk.mpPct)&&t.mp<st.mmp){t.mp=Math.min(st.mmp,t.mp+Math.round(sk.mpRestore||st.mmp*sk.mpPct/100));used=true;}
  for(const s of U.arr(sk.cure))if(t.status[s]){delete t.status[s];used=true;}
  if(typeof sk.fieldFn==='function'&&sk.fieldFn(t,caster,G))used=true;   // custom per-character effect (e.g. stat fruits)
  return used;
}
const fieldUsable=sk=>!!sk&&sk.field!==false&&(sk.heal!=null||sk.hp||sk.hpPct||sk.revive||sk.cure||sk.mpRestore||sk.mpPct||sk.fieldEvent||sk.fieldFn);
/* ---------- character picker (party panel) ---------- */
function pickChar(o={}){
  const list=o.list||SYS().party();
  const w={sel:o.sel||0,update(){this.sel=T().nav(this.sel,list.length);
      if(G.P('ok')){G.sfx('ok');close(this,list[this.sel]);}else if(G.P('cancel')){G.sfx('ok');close(this,null);}},
    draw(){if(o.drawBase)o.drawBase(this.sel);const y0=o.y0??24,sp=o.sp??108;T().hand(o.hx??4,y0+16+this.sel*sp);}};
  return push(w);
}
/* ---------- main menu ---------- */
const MAIN=[['item','どうぐ'],['skill','まほう'],['equip','そうび'],['gem',null],['job','ジョブ'],['ability','アビリティ'],['status','ステータス'],['order','ならびかえ'],['notes','きろく'],['hint','そうだん'],['config','コンフィグ'],['save','セーブ']];
function mainItems(){return MAIN.filter(([k])=>{
  if(k==='gem'&&D.config.noGems)return false;if(k==='job'&&(D.config.noJobs||!S().jobs.length))return false;if(k==='ability'&&D.config.noJobs)return false;if(k==='notes'&&!S().notes.length)return false;if(k==='hint'&&(!G.hint||D.config.noHint))return false;return true;}).map(([k,l])=>[k,G.T('menu_'+k,l)]);}
function canSave(){const M=G.field.map;return !!(G.field.onSave||(M&&M.def.save)||D.config.saveAnywhere||(G.debug&&G.debug.on));}
function drawPartyPanel(){
  T().win(8,8,360,H-16);
  SYS().party().forEach((c,i)=>drawCharRow(c,30,24+i*108,330));
}
function drawSide(sel,items,active){
  const n=items.length;T().win(376,8,128,n*26+24);
  items.forEach(([k,label],i)=>T().txt(label||gemName(),400,20+i*26,k==='save'&&!canSave()?'#8890b0':'#fff'));
  if(active)T().hand(378,20+sel*26);
  const by=n*26+40;T().win(376,by,128,H-by-8);
  T().txt('所持金',392,by+12,'#c8d0ff',G.font(13));T().txt(`${S().gold}${D.config.currency||'G'}`,490,by+30,'#fff',F16,'right');
  T().txt('じかん',392,by+56,'#c8d0ff',G.font(13));T().txt(SYS().fmtTime(S().playtime),490,by+56,'#fff',G.font(13),'right');
  if(G.field.map)T().fit(G.field.map.def.name||'',390,by+80,104,'#a8b0e0',13);
}
async function open(){
  const items=mainItems();
  const w={sel:0,update(){},draw(){drawPartyPanel();drawSide(this.sel,items,this.active!==false);}};
  w.update=function(){this.sel=T().nav(this.sel,items.length);if(G.P('cancel')){G.sfx('ok');close(this);return;}if(G.P('ok')){const k=items[this.sel][0];this.pending=k;}};
  const p=push(w);
  (async()=>{
    while(G.ui.stack.includes(w)){
      await U.nextFrame();
      if(!w.pending)continue;const k=w.pending;w.pending=null;
      if(k==='save'&&!canSave()){G.sfx('no');continue;}
      G.sfx('ok');w.active=false;
      try{await sub(k,w);}catch(e){console.error(e);}
      w.active=true;
    }
  })();
  return p;
}
async function choose(w,sel){w.active=false;const c=await pickChar({drawBase:()=>{drawPartyPanel();drawSide(w.sel,mainItems(),false);},sel});return c;}
async function sub(k,w){
  if(k==='item')return itemScreen();
  if(k==='notes')return notesScreen();
  if(k==='hint'){close(w);return G.hint&&G.hint();}
  if(k==='config')return configScreen();
  if(k==='order')return orderScreen();
  if(k==='save')return saveMenu('save');
  const pick=async()=>{let c=await choose(w);return c;};
  let c=await pick();if(!c)return;
  if(k==='skill')return skillScreen(c);
  if(k==='equip')return equipScreen(c);
  if(k==='gem')return gemScreen(c);
  if(k==='job')return jobScreen(c);
  if(k==='ability')return abilityScreen(c);
  if(k==='status')return statusScreen(c);
}
/* ---------- target picker for field use ---------- */
function useTarget(def,caster,onUse){
  const all=def.target==='allies';
  const list=SYS().party();
  const w={sel:0,update(){
      if(!all)this.sel=T().nav(this.sel,list.length);
      if(G.P('cancel')){G.sfx('ok');close(this);return;}
      if(G.P('ok')){const ts=all?list:[list[this.sel]];const r=onUse(ts);if(r===false)G.sfx('no');else{G.sfx('heal');if(r==='close')close(this);}}
    },
    draw(){T().win(130,8,374,H-16);list.forEach((c,i)=>drawCharRow(c,150,24+i*108,344));if(all)list.forEach((_,i)=>T().hand(134,40+i*108));else T().hand(134,40+this.sel*108);
      if(this.info)this.info();}};
  return push(w);
}
/* ---------- items ---------- */
function itemScreen(){
  const build=()=>{const keys=SYS().itemList();const norm=keys.filter(k=>(SYS().itemDef(k)||{}).type!=='key'),key=keys.filter(k=>(SYS().itemDef(k)||{}).type==='key');
    return[...norm,...key].map(k=>{const d=SYS().itemDef(k)||{};const sk=d.use?D.skills[d.use]:d;return{id:k,label:d.name||k,right:'×'+S().items[k],color:d.type==='key'?'#ffe890':fieldUsable(sk)?'#fff':'#a8b0d0'};});};
  const L=new (T().List)({x:8,y:72,w:W-16,rows:12,cols:2,rowH:28,items:build()});
  const w={update(){
      const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const it=L.current();if(!it)return;const d=SYS().itemDef(it.id);const sk=d.use?D.skills[d.use]:d;
        if(d.fieldEvent){G.sfx('ok');close(this);G.ui.clearAll();G.ev.run(d.fieldEvent);return;}
        if(!fieldUsable(sk)||d.type!=='item')return G.sfx('no');
        G.sfx('ok');useTarget(sk,null,ts=>{if(SYS().count(it.id)<=0)return false;let u=false;for(const t of ts)u=fieldEffect(sk,t,null)||u;if(!u)return false;SYS().take(it.id,1);L.items=build();if(SYS().count(it.id)<=0)return'close';return true;});}
    },
    draw(){T().win(8,8,W-16,60);const it=L.current();T().fit(it?(SYS().itemDef(it.id)||{}).desc||'':'どうぐを もっていない',28,26,W-56,'#e0e4ff');L.draw(true);}};
  return push(w);
}
/* ---------- skills (field) ---------- */
function skillScreen(c){
  const build=()=>SYS().knownSkills(c).map(s=>{const sk=D.skills[s.id];const mp=sk.mp||0;return{id:s.id,label:sk.name,right:mp,color:fieldUsable(sk)&&c.mp>=mp&&c.hp>0?'#fff':'#a8b0d0'};});
  const L=new (T().List)({x:8,y:132,w:W-16,rows:10,cols:2,items:build()});
  const w={update(){const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const it=L.current();if(!it)return;const sk=D.skills[it.id];if(!fieldUsable(sk)||c.hp<=0||c.mp<(sk.mp||0))return G.sfx('no');G.sfx('ok');
        useTarget(sk,c,ts=>{if(c.mp<(sk.mp||0))return false;let u=false;for(const t of ts)u=fieldEffect(sk,t,c)||u;if(!u)return false;c.mp-=sk.mp||0;L.items=build();return c.mp<(sk.mp||0)?'close':true;});}},
    draw(){T().win(8,8,W-16,120);drawCharRow(c,28,22,W-56);const it=L.current();if(it)T().fit(D.skills[it.id].desc||'',28,100,W-56,'#e0e4ff',15);else T().txt('つかえる まほう・わざは ない',28,100,'#a8b0d0');L.draw(true);}};
  return push(w);
}
/* ---------- equip ---------- */
function statPanel(x,y,c,prev){
  const st=SYS().stats(c);const keys=['atk','def','mdef','str','mag','vit','spr','agi'];
  T().win(x,y,W-x-8,keys.length*21+18);
  keys.forEach((k,i)=>{const yy=y+10+i*21;T().txt(STATN[k],x+16,yy,'#c8d0ff',G.font(14));T().txt(String(st[k]),x+150,yy,'#fff',G.font(14),'right');
    if(prev){const v=prev[k];const col=v>st[k]?'#80ff80':v<st[k]?'#ff8080':'#fff';T().txt('→',x+160,yy,'#a8b0e0',G.font(14));T().txt(String(v),x+214,yy,col,G.font(14),'right');}});
}
function equipScreen(c){
  const SL=SYS().SLOTS;
  const w={sel:0,stage:'slot',L:null,
    update(){
      if(this.stage==='slot'){this.sel=T().nav(this.sel,SL.length+1);
        if(G.P('prev')||G.P('next')){const P=SYS().party();const i=(P.indexOf(c)+(G.P('next')?1:P.length-1))%P.length;c=P[i];G.sfx('cur');}
        if(G.P('cancel')){G.sfx('ok');close(this);return;}
        if(G.P('ok')&&this.sel===SL.length){const n=SYS().optimizeEquip(c);G.sfx(n?'equip':'no');this.msg=n?'さいきょう装備にした！（綴石も移動）':'いまの装備が いちばん強い';this.msgT=1.6;return;}
        if(G.P('ok')){const slot=SL[this.sel];const cand=S().equips.filter(e=>SYS().canEquip(c,e.id,slot));
          this.L=new (T().List)({x:8,y:258,w:248,rows:6,items:[{label:'（はずす）',inst:null},...cand.map(e=>({label:SYS().equipLabel(e)+(e.gems.some(Boolean)?' ◆':''),inst:e}))]});
          this.stage='pick';G.sfx('ok');}
        return;}
      const r=this.L.update();
      if(r==='cancel'){G.sfx('ok');this.stage='slot';return;}
      if(r==='ok'){const it=this.L.current();SYS().equip(c,SL[this.sel],it.inst);G.sfx('equip');this.stage='slot';}
    },
    draw(){
      T().win(8,8,W-16,56);T().txt(c.name,28,24);T().txt(SYS().jobDef(c).name||'',140,24,'#c8d0ff');T().txt('Q/E:キャラ切替',W-28,26,'#8890b0',G.font(12),'right');
      T().win(8,68,W-16,186);
      if(this.msgT>0){this.msgT-=G.dt||.016;}
      T().fit(this.msgT>0?this.msg:'さいきょう装備',48,82+SL.length*25+2,300,this.msgT>0?'#ffe890':'#9fe0a0');
      SL.forEach((s,i)=>{const e=c.equip[s];const y=82+i*25;T().txt(SYS().SLOT_NAMES[s],48,y,'#c8d0ff');T().fit(e?SYS().equipLabel(e):'－',150,y,330,e?'#fff':'#8890b0');});
      const hy=82+this.sel*25+(this.sel===SL.length?2:0);if(this.stage==='slot')T().hand(16,hy);else{G.ctx.globalAlpha=.5;T().hand(16,hy);G.ctx.globalAlpha=1;}
      let prev=null,desc='';
      if(this.stage==='pick'){const it=this.L.current();prev=SYS().previewEquip(c,SL[this.sel],it?it.inst:null);this.L.draw(true);if(it&&it.inst)desc=(SYS().itemDef(it.inst.id)||{}).desc||'';}
      else if(this.sel===SL.length)desc='強い装備に 自動で付け替え';
      else{const e=c.equip[SL[this.sel]];if(e)desc=(SYS().itemDef(e.id)||{}).desc||'';}
      statPanel(260,258,c,prev);
      if(this.stage!=='pick'){T().win(8,258,248,182);T().fit(desc,24,272,220,'#e0e4ff',15);if(this.sel===SL.length)T().fit('付け替えた時、綴石は 新しい装備へ 移ります',24,300,220,'#ffe890',13);const e=this.sel<SL.length&&c.equip[SL[this.sel]];if(e){const tr=SYS().equipTraits(e);if(tr.length)T().fit('特性：'+tr.join(' '),24,300,220,'#ffe890',12);}}
    }};
  return push(w);
}
/* ---------- gems ---------- */
function gemInfo(g,x,y){
  const d=SYS().gemDef(g.id)||{};const lv=SYS().gemLevel(g),max=SYS().gemMaxLevel(g);
  T().txt(d.name||g.id,x,y,gemColor(d));T().txt(`Lv${lv}/${max}`,x+220,y,'#ffe890',F16,'right');
  const next=d.ap&&lv<max?d.ap[lv]-g.ap:0;T().txt(`${D.config.apName||'AP'} ${g.ap}`+(lv<max?`  次 ${next}`:'  MASTER'),x,y+24,'#c8d0ff',G.font(13));
  const sp=SYS().gemSpells(g).map(s=>(D.skills[s]||{}).name||s);
  let info=sp.length?sp.join(' '):d.type==='command'?'コマンド：'+((D.commands[d.command]||{}).name||d.command):d.type==='support'?'サポート：'+d.support:SYS().gemTraits(g).join(' ');
  T().fit(info,x,y+46,226,'#fff',13);
  if(d.stats){const s=Object.entries(d.stats).map(([k,v])=>`${STATN[k]||k}${v>0?'+':''}${v}${k==='hp'||k==='mp'?'%':''}`).join(' ');T().fit(s,x,y+66,226,'#a8b0e0',12);}
}
const GEMC={magic:'#70e070',command:'#f0e060',support:'#70a0ff',independent:'#e070e0',summon:'#ff7060'};
const gemColor=d=>d.color||GEMC[d.type]||'#fff';
function drawSocket(x,y,g,sel){
  const ctx=G.ctx;G.gfx.disc(ctx,x,y,8,'#a8b0e0');G.gfx.disc(ctx,x,y,6,'#141430');if(!g){ctx.fillStyle='#4a4a78';ctx.fillRect(x-1,y-1,2,2);}
  if(g){const d=SYS().gemDef(g.id)||{};G.gfx.disc(ctx,x,y,6,gemColor(d));ctx.fillStyle='#fff';ctx.fillRect(x-3,y-3,2,2);}
  if(sel){ctx.strokeStyle='#ffe060';ctx.lineWidth=2;ctx.strokeRect(x-10,y-10,20,20);}
}
function gemScreen(c){
  const SL=SYS().SLOTS;
  const w={row:0,col:0,stage:'sock',L:null,
    update(){
      if(this.stage==='sock'){
        if(G.P('up')){this.row=(this.row+SL.length-1)%SL.length;G.sfx('cur');}
        if(G.P('down')){this.row=(this.row+1)%SL.length;G.sfx('cur');}
        const e=c.equip[SL[this.row]];const n=e?SYS().sockets(e):0;
        if(G.P('left')){this.col=Math.max(0,this.col-1);G.sfx('cur');}
        if(G.P('right')){this.col=Math.min(Math.max(0,n-1),this.col+1);G.sfx('cur');}
        this.col=Math.min(this.col,Math.max(0,n-1));
        if(G.P('prev')||G.P('next')){const P=SYS().party();c=P[(P.indexOf(c)+(G.P('next')?1:P.length-1))%P.length];G.sfx('cur');}
        if(G.P('cancel')){G.sfx('ok');close(this);return;}
        if(G.P('ok')){if(!e||!n)return G.sfx('no');
          this.L=new (T().List)({x:8,y:258,w:250,rows:6,items:[{label:'（はずす）',g:null},...S().gems.map(g=>({label:(SYS().gemDef(g.id)||{}).name||g.id,right:'Lv'+SYS().gemLevel(g),g,color:gemColor(SYS().gemDef(g.id)||{})}))]});
          this.stage='pick';G.sfx('ok');}
        return;}
      const r=this.L.update();
      if(r==='cancel'){G.sfx('ok');this.stage='sock';return;}
      if(r==='ok'){const it=this.L.current();const e=c.equip[SL[this.row]];SYS().socketGem(null,e,this.col,it.g);G.sfx('equip');this.stage='sock';}
    },
    draw(){
      T().win(8,8,W-16,56);T().txt(c.name+' の '+gemName(),28,24);T().txt('Q/E:キャラ切替',W-28,26,'#8890b0',G.font(12),'right');
      T().win(8,68,W-16,186);
      SL.forEach((s,i)=>{const e=c.equip[s];const y=82+i*28;T().txt(SYS().SLOT_NAMES[s],40,y,'#c8d0ff',G.font(14));T().fit(e?SYS().equipLabel(e):'－',120,y,170,e?'#fff':'#8890b0',14);
        if(!e)return;const n=SYS().sockets(e);const L=SYS().links(e);
        for(const[a,b]of L){G.ctx.fillStyle='#c8c8e0';G.ctx.fillRect(320+a*30,y+7,30*(b-a),4);}
        for(let k=0;k<n;k++)drawSocket(320+k*30,y+9,e.gems[k],this.stage==='sock'&&i===this.row&&k===this.col);
        if(this.stage==='pick'&&i===this.row)drawSocket(320+this.col*30,y+9,e.gems[this.col],true);});
      T().hand(14,82+this.row*28);
      T().win(260,258,W-268,182);
      let g=null;if(this.stage==='pick'){const it=this.L.current();g=it&&it.g;this.L.draw(true);}else{const e=c.equip[SL[this.row]];g=e&&e.gems[this.col];
        T().win(8,258,250,182);T().txt('もちもの',24,272,'#c8d0ff');T().txt(String(S().gems.length)+'こ',240,272,'#fff',F16,'right');
        const e2=c.equip[SL[this.row]];if(e2){const p=SYS().linkedPartner(e2,this.col);if(p)T().fit('連結：'+((SYS().gemDef(p.id)||{}).name||p.id),24,300,220,'#a8c8ff',13);}}
      if(g)gemInfo(g,276,272);else T().txt('（空き）',276,272,'#8890b0');
    }};
  return push(w);
}
/* ---------- jobs ---------- */
function jobScreen(c){
  const jobs=S().jobs.filter(j=>D.jobs[j]&&(!D.jobs[j].only||D.jobs[j].only.includes(c.id)));
  const L=new (T().List)({x:8,y:68,w:190,rows:12,items:jobs.map(j=>({id:j,label:D.jobs[j].name,right:SYS().jobMastered(c,j)?'★':'Lv'+SYS().jobLevel(c,j),color:c.job===j?'#ffe890':'#fff'}))});
  L.sel=Math.max(0,jobs.indexOf(c.job));
  const w={update(){const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const it=L.current();if(!it)return;if(it.id===c.job)return G.sfx('no');SYS().changeJob(c,it.id);G.sfx('equip');L.items.forEach(x=>x.color=x.id===c.job?'#ffe890':'#fff');}},
    draw(){T().win(8,8,W-16,56);T().txt(c.name,28,24);T().txt(G.T('menu_curJob','いまのジョブ：')+(SYS().jobDef(c).name||''),140,24,'#c8d0ff');
      L.draw(true);const it=L.current();T().win(202,68,W-210,H-76);if(!it)return;const j=D.jobs[it.id];
      T().txt(j.name,220,82,'#ffe890');T().fit(j.desc||'',220,108,270,'#e0e4ff',15);
      const mods=Object.entries(j.mods||{}).filter(([k,v])=>v!==100).map(([k,v])=>`${STATN[k]||k}${v>100?'↑':'↓'}`).join(' ');T().fit(mods,220,130,270,'#a8b0e0',12);
      T().fit('そうび：'+(j.equip||[]).map(x=>(D.equipCats[x]||{}).name||x).join(' '),220,150,270,'#a8b0e0',12);
      const cmds=(j.commands||[]).map(x=>(D.commands[x]||{}).name||x).join(' ');if(cmds)T().fit('コマンド：'+cmds,220,170,270,'#a8b0e0',12);
      const js=SYS().jobState(c,it.id);T().txt(`${D.config.jpName||'JP'} ${js.jp}`,W-26,82,'#fff',G.font(13),'right');
      (j.abilities||[]).forEach((a,i)=>{const ab=D.abilities[a.id]||{};const got=c.learned.includes(a.id);const y=196+i*22;if(y>H-30)return;
        T().fit((got?'● ':'○ ')+(ab.name||a.id),222,y,190,got?'#fff':'#8890b0',13);T().txt(String(a.jp),W-26,y,'#c8d0ff',G.font(13),'right');});
    }};
  return push(w);
}
/* ---------- ability slots ---------- */
function abilityScreen(c){
  const w={sel:0,stage:'slot',L:null,
    update(){
      const n=SYS().slotCount(c);
      if(this.stage==='slot'){if(!n){if(G.P('cancel')||G.P('ok')){G.sfx('ok');close(this);}return;}this.sel=T().nav(this.sel,n);
        if(G.P('cancel')){G.sfx('ok');close(this);return;}
        if(G.P('ok')){const list=SYS().slottable(c);this.L=new (T().List)({x:8,y:200,w:W-16,rows:8,cols:2,items:[{label:'（はずす）',id:null},...list.map(a=>({label:(D.abilities[a]||{}).name||a,id:a,color:c.slots.includes(a)?'#ffe890':'#fff'}))]});this.stage='pick';G.sfx('ok');}
        return;}
      const r=this.L.update();if(r==='cancel'){G.sfx('ok');this.stage='slot';return;}
      if(r==='ok'){SYS().setSlot(c,this.sel,this.L.current().id);G.sfx('equip');this.stage='slot';}
    },
    draw(){
      T().win(8,8,W-16,188);T().txt(c.name,28,22);T().txt(SYS().jobDef(c).name||'',140,22,'#c8d0ff');
      const cmds=SYS().commandsOf(c).map(k=>(D.commands[k]||{}).name||k).join('・');T().fit('コマンド：'+cmds,28,48,W-56,'#a8b0e0',13);
      const n=SYS().slotCount(c);
      for(let i=0;i<n;i++){const a=c.slots[i];T().txt(`スロット${i+1}`,48,76+i*28,'#c8d0ff');T().fit(a?(D.abilities[a]||{}).name||a:'－',160,76+i*28,300,a?'#fff':'#8890b0');}
      if(!n)T().txt('このジョブには アビリティスロットが ない',48,76,'#8890b0');
      if(n)T().hand(16,76+this.sel*28);
      let id=this.stage==='pick'?this.L.current()&&this.L.current().id:c.slots[this.sel];
      if(this.stage==='pick')this.L.draw(true);else{T().win(8,200,W-16,240);T().txt(`おぼえた アビリティ ${SYS().slottable(c).length}こ`,28,214,'#c8d0ff');}
      if(id){const d=D.abilities[id]||{};T().win(8,H-60,W-16,52);T().fit(d.desc||'',28,H-44,W-56,'#e0e4ff',15);}
    }};
  return push(w);
}
/* ---------- status ---------- */
function statusScreen(c){
  const w={update(){if(G.P('cancel')||G.P('ok')){G.sfx('ok');close(this);return;}
      if(G.P('left')||G.P('right')||G.P('prev')||G.P('next')){const P=SYS().party();c=P[(P.indexOf(c)+((G.P('right')||G.P('next'))?1:P.length-1))%P.length];G.sfx('cur');}},
    draw(){
      const st=SYS().stats(c);T().win(8,8,W-16,H-16);
      drawCharRow(c,28,20,W-56);
      const nx=SYS().expTotal(c.lv+1)-c.exp;
      T().txt('けいけんち',40,110,'#c8d0ff');T().txt(String(c.exp),250,110,'#fff',F16,'right');T().txt('つぎのレベルまで',270,110,'#c8d0ff',G.font(13));T().txt(String(Math.max(0,nx)),W-40,110,'#fff',F16,'right');
      const L=['str','mag','vit','spr','agi','luck'],R=['atk','def','mdef','eva','meva'];
      L.forEach((k,i)=>{T().txt(STATN[k],40,144+i*26,'#c8d0ff');T().txt(String(st[k]),220,144+i*26,'#fff',F16,'right');});
      R.forEach((k,i)=>{T().txt(STATN[k],270,144+i*26,'#c8d0ff');T().txt(String(st[k]+(k==='atk'&&st.dual?'+'+st.atk2:'')),W-40,144+i*26,'#fff',F16,'right');});
      const js=SYS().jobState(c,c.job);T().txt(`${SYS().jobDef(c).name||''}  Lv${js.lv}  ${D.config.jpName||'JP'} ${js.jp}`,40,310,'#ffe890');
      const en=k=>st.el[k].map(e=>(D.elements[e]||{}).name||e).join('');
      T().fit(`弱点 ${en('weak')||'-'}  半減 ${en('resist')||'-'}  無効 ${en('immune')||'-'}  吸収 ${en('absorb')||'-'}`,40,338,W-80,'#a8b0e0',13);
      const tr=[...new Set(st.traits)].filter(t=>!/^equip:/.test(t));T().fit('特性 '+(tr.join(' ')||'-'),40,362,W-80,'#a8b0e0',13);
      T().fit('←→ でキャラ切替',40,H-40,W-80,'#8890b0',12);
    }};
  return push(w);
}
/* ---------- formation ---------- */
function orderScreen(){
  const w={sel:0,pick:-1,
    list(){const st=S();return[...st.party,...st.roster.filter(id=>!st.party.includes(id))];},
    update(){const L=this.list();this.sel=T().nav(this.sel,L.length);
      if(G.P('cancel')){if(this.pick>=0){this.pick=-1;G.sfx('ok');return;}G.sfx('ok');close(this);return;}
      if(G.P('ok')){
        if(this.pick<0){this.pick=this.sel;G.sfx('ok');return;}
        const st=S();const a=L[this.pick],b=L[this.sel];
        if(this.pick===this.sel){const c=st.chars[a];c.row=c.row==='front'?'back':'front';G.sfx('ok');this.pick=-1;SYS().dirty();return;}
        const arr=L.slice();arr[this.pick]=b;arr[this.sel]=a;
        const n=Math.min(D.config.partySize||4,Math.max(st.party.length,1));
        let active=arr.slice(0,n).filter(Boolean);if(!active.length)return G.sfx('no');
        st.party=active;st.roster=[...new Set([...active,...st.roster])];SYS().dirty();this.pick=-1;G.sfx('equip');}
    },
    draw(){const L=this.list(),st=S();T().win(8,8,W-16,H-16);T().txt('ならびかえ（同じキャラを2回選ぶと 前列/後列）',24,20,'#c8d0ff',G.font(13));
      L.forEach((id,i)=>{const c=st.chars[id];const y=44+i*48;const act=st.party.includes(id);
        G.gfx.drawChar(G.ctx,c.sprite,'down',0,64+(c.row==='back'?20:0),y-4);
        T().txt(c.name,130,y+8,act?'#fff':'#8890b0');T().txt(`Lv${c.lv}`,250,y+8,'#ffe890');T().txt(SYS().jobDef(c).name||'',310,y+8,'#c8d0ff');
        T().txt(act?(c.row==='back'?'後列':'前列'):'ひかえ',W-40,y+8,'#a8b0e0',F16,'right');
        if(i===this.pick){G.ctx.strokeStyle='#ffe060';G.ctx.strokeRect(40,y-2,W-72,44);}});
      T().hand(16,52+this.sel*48);}};
  return push(w);
}
/* ---------- notes ---------- */
function notesScreen(){
  const L=new (T().List)({x:8,y:64,w:W-16,rows:13,items:S().notes.map(n=>({label:(n.done?'✓ ':'・')+G.sys.interp(n.text),color:n.done?'#8890b0':'#fff'}))});
  const w={update(){const r=L.update();if(r==='cancel'||r==='ok'){G.sfx('ok');close(this);}},draw(){T().win(8,8,W-16,52);T().txt('きろく',28,24,'#ffe890');L.draw(true);}};
  return push(w);
}
/* ---------- config ---------- */
function configScreen(){
  const st=S();
  const rows=[
    ['ATBモード',()=>st.config.atb==='wait'?'ウェイト':'アクティブ',d=>{st.config.atb=st.config.atb==='wait'?'active':'wait';}],
    ['ゲーム倍速（F）',()=>'×'+G.timeScale,d=>{const L=G.speeds,i=L.indexOf(G.timeScale);G.setSpeed(L[U.clamp(i+d,0,L.length-1)]);}],
    ['カーソル位置',()=>st.config.cursor==='memory'?'記憶':'初期化',d=>{st.config.cursor=st.config.cursor==='memory'?'reset':'memory';}],
    ['戦闘スピード',()=>'●'.repeat(st.config.battleSpeed)+'○'.repeat(5-st.config.battleSpeed),d=>{st.config.battleSpeed=U.clamp(st.config.battleSpeed+d,1,5);}],
    ['メッセージ速度',()=>'●'.repeat(st.config.textSpeed)+'○'.repeat(5-st.config.textSpeed),d=>{st.config.textSpeed=U.clamp(st.config.textSpeed+d,1,5);}],
    ['サウンド',()=>st.config.sound!==false?'オン':'オフ',d=>{st.config.sound=st.config.sound===false;G.audio.refreshVolume();}],
    ['ダッシュ',()=>st.config.run==='auto'?'つねに走る':'Shift/X長押し',d=>{st.config.run=st.config.run==='auto'?'hold':'auto';}],
  ];
  const bst=()=>st.config.boost||(st.config.boost={exp:1,jp:1,gold:1,enc:1});const MUL=[0,1,2,4],ENC=[0,.5,1,2],ENCN=['なし','少ない','ふつう','多い'];
  const cyc=(L,v,d)=>L[U.clamp(Math.max(0,L.indexOf(v))+d,0,L.length-1)];
  rows.push(['ブースト：経験値',()=>'×'+bst().exp,d=>{bst().exp=cyc(MUL,bst().exp,d);}]);
  rows.push(['ブースト：熟練度',()=>'×'+bst().jp,d=>{bst().jp=cyc(MUL,bst().jp,d);}]);
  rows.push(['ブースト：お金',()=>'×'+bst().gold,d=>{bst().gold=cyc(MUL,bst().gold,d);}]);
  rows.push(['ブースト：エンカウント',()=>ENCN[Math.max(0,ENC.indexOf(bst().enc))],d=>{bst().enc=cyc(ENC,bst().enc,d);}]);
  if(G.musicUI)rows.push(['音楽設定',()=>'▶',d=>{if(d>0)G.musicUI.open();}]);  // js/music_ui.js
  const w={sel:0,update(){this.sel=T().nav(this.sel,rows.length);
      if(G.P('left')){rows[this.sel][2](-1);G.sfx('cur');}if(G.P('right')||G.P('ok')){rows[this.sel][2](1);G.sfx('cur');}
      if(G.P('cancel')){G.sfx('ok');close(this);}},
    draw(){const sp=Math.min(36,Math.floor((H-128)/rows.length));T().win(8,8,W-16,52);T().txt('コンフィグ',28,24,'#ffe890');T().win(8,64,W-16,rows.length*sp+24);
      rows.forEach((r,i)=>{T().txt(r[0],60,78+i*sp,r[0].startsWith('ブースト')?'#ffd890':'#c8d0ff');T().txt(r[1](),W-40,78+i*sp,'#fff',F16,'right');});T().hand(20,78+this.sel*sp);
      T().fit('←→ で変更　X でもどる',28,H-40,W-56,'#8890b0',13);}};
  return push(w);
}
/* ---------- save / load ---------- */
function drawSlot(n,x,y,w,h,sel){
  T().win(x,y,w,h);const hd=typeof n==='object'?n:SYS().slotHeader(n);
  T().txt(typeof n==='object'?(n.slotLabel||'?'):String(n),x+20,y+14,'#ffe890','20px '+G.FF);
  if(!hd){T().txt('－ データなし －',x+w/2,y+h/2-10,'#8890b0',F16,'center');return;}
  if(hd.text){T().fit(G.sys.interp(hd.text),x+56,y+14,w-80,hd.color||'#fff');}
  else{T().txt(hd.leader||'',x+56,y+14,'#fff');T().txt(`Lv ${hd.lv}`,x+190,y+14,'#ffe890');T().fit(hd.place||'',x+270,y+14,w-290,'#c8d0ff');}
  {const sc=h<110?.66:1;(hd.party||[]).slice(0,4).forEach((p,i)=>{try{G.gfx.drawChar(G.ctx,p.sprite,'down',0,x+48+i*Math.round(58*sc),y+h-40,{scale:sc});}catch(e){}});}
  T().txt('プレイ時間 '+SYS().fmtTime(hd.playtime),x+w-20,y+56,'#c8d0ff',G.font(14),'right');
  T().txt(typeof hd.time==='number'?SYS().fmtDate(hd.time):String(hd.time||''),x+w-20,y+80,'#a8b0e0',G.font(13),'right');
}
function saveMenu(mode='save'){
  // optional display-only 4th row (chapter additions): D.config.extraSaveSlot() -> header object or null
  const extra=()=>{try{return typeof D.config.extraSaveSlot==='function'?D.config.extraSaveSlot(mode)||null:null;}catch(e){return null;}};
  const w={sel:Math.max(0,(SYS().lastSlot()||1)-1),update(){const n=extra()?4:3;this.sel=T().nav(this.sel,n);
      if(G.P('cancel')){G.sfx('ok');close(this,null);return;}
      if(G.P('ok'))this.go=true;},
    draw(){T().win(8,8,W-16,48);T().txt(mode==='save'?'どこに 記録しますか？':'どの 記録を よみこみますか？',28,22,'#ffe890');
      const ex=extra();if(!ex){for(let i=0;i<3;i++)drawSlot(i+1,8,60+i*126,W-16,122,i===this.sel);T().hand(10,74+this.sel*126);return;}
      for(let i=0;i<3;i++)drawSlot(i+1,8,60+i*96,W-16,94,i===this.sel);drawSlot(ex,8,60+3*96,W-16,94,this.sel===3);T().hand(10,74+this.sel*96);}};
  const p=push(w);
  (async()=>{
    while(G.ui.stack.includes(w)){
      await U.nextFrame();if(!w.go)continue;w.go=false;const n=w.sel+1;
      if(n===4){const ex=extra();if(!ex)continue;
        if(typeof ex.pick==='function'){const r=await ex.pick(mode);if(r!=null&&r!==false){close(w,r===true?null:r);}continue;}
        G.sfx('no');if(ex.msg)await G.ui.say({text:G.sys.interp(ex.msg)});continue;}
      if(mode==='save'){
        const has=SYS().slotData(n);
        if(has){const r=await G.ui.choice({options:['上書きする','やめる'],cancel:1});if(r!==0)continue;}
        const ok=SYS().save(n);G.sfx(ok?'save':'no');
        await G.ui.say({text:ok?'記録しました。':'記録できませんでした。（ブラウザの保存領域が使えません）'});
        if(ok&&typeof D.config.afterSave==='function'){try{await D.config.afterSave(n);}catch(e){console.error(e);}}
        close(w,ok?n:null);
      }else{
        if(!SYS().slotData(n)&&!SYS().slotHeader(n)){G.sfx('no');continue;}
        G.sfx('ok');close(w,n);
      }
    }
  })();
  return p;
}
/* ---------- shop ---------- */
function shopStock(sh){
  let list=[];
  for(const s of sh.stock||[]){const o=typeof s==='string'?{id:s}:s;if(o.if&&!G.sys.cond(o.if))continue;list.push(o);}
  for(const r of sh.stockIf||[]){if(!G.sys.cond(r.if))continue;for(const a of U.arr(r.add)){const o=typeof a==='string'?{id:a}:a;if(!list.some(x=>x.id===o.id))list.push(o);}for(const x of U.arr(r.remove))list=list.filter(o=>o.id!==x);}
  return list.filter(o=>SYS().itemDef(o.id)||SYS().gemDef(o.id));
}
const priceOf=(o)=>{const d=SYS().itemDef(o.id)||SYS().gemDef(o.id)||{};return o.price!=null?o.price:(d.price||0);};
async function shop(id){
  const sh=typeof id==='object'?id:D.shops[id];if(!sh){console.warn('unknown shop',id);return;}
  const ep=G.ev.epoch;
  await G.ui.say({text:sh.greet||'いらっしゃいませ！',who:sh.who});
  for(;;){if(ep!==G.ev.epoch)return;
    const r=await G.ui.choice({options:sh.sell===false?['かう','やめる']:['かう','うる','やめる'],cancel:sh.sell===false?1:2,x:W-180,y:40});if(r==null)return;
    const k=sh.sell===false?['buy','exit'][r]:['buy','sell','exit'][r];
    if(k==='buy')await buyScreen(sh);else if(k==='sell')await sellScreen(sh);else break;
  }
  if(ep!==G.ev.epoch)return;
  await G.ui.say({text:sh.bye||'まいど ありがとうございました！',who:sh.who});
}
function equipCompare(id,x,y){
  const d=SYS().itemDef(id);if(!SYS().isEquipDef(d))return;
  const slot0=SYS().slotOfCat(d.cat);const slot=slot0==='acc'?'acc1':slot0;
  SYS().party().forEach((c,i)=>{const xx=x+i*60;G.gfx.drawChar(G.ctx,c.sprite,'down',0,xx,y);
    if(!SYS().canEquip(c,id,slot)&&!(slot0==='weapon'&&SYS().canEquip(c,id,'offhand'))){T().txt('×',xx+16,y+36,'#8890b0',F16,'center');return;}
    const inst=SYS().makeEquip(id);S().uid--;const pv=SYS().previewEquip(c,slot,inst);const cur=SYS().stats(c);
    const k=d.type==='weapon'?'atk':'def';const dv=pv[k]-cur[k]+(k==='def'?(pv.mdef-cur.mdef):0);
    T().txt(dv>0?'▲':dv<0?'▼':'＝',xx+16,y+36,dv>0?'#80ff80':dv<0?'#ff8080':'#fff',F16,'center');});
}
function buyScreen(sh){
  const stock=shopStock(sh);
  const L=new (T().List)({x:8,y:68,w:W-16,rows:8,items:stock.map(o=>({o,label:SYS().nameOf(o.id),right:priceOf(o)+cur()}))});
  const w={stage:'list',qty:1,update(){
      if(this.stage==='qty'){const o=L.current().o,p=priceOf(o);const max=Math.max(1,Math.min(99-SYS().count(o.id),Math.floor(S().gold/Math.max(1,p))));
        if(G.P('up')||G.P('right')){this.qty=Math.min(max,this.qty+(G.P('up')?1:10));G.sfx('cur');}
        if(G.P('down')||G.P('left')){this.qty=Math.max(1,this.qty-(G.P('down')?1:10));G.sfx('cur');}
        if(G.P('cancel')){this.stage='list';G.sfx('ok');return;}
        if(G.P('ok')){if(S().gold<p*this.qty)return G.sfx('no');S().gold-=p*this.qty;SYS().give(o.id,this.qty);G.sfx('buy');this.stage='list';}
        return;}
      const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const o=L.current().o;const p=priceOf(o);if(S().gold<p)return G.sfx('no');
        const d=SYS().itemDef(o.id);if(d&&!SYS().isEquipDef(d)){if(SYS().count(o.id)>=99)return G.sfx('no');this.stage='qty';this.qty=1;G.sfx('ok');return;}
        S().gold-=p;SYS().give(o.id,1);G.sfx('buy');}},
    draw(){T().win(8,8,W-16,56);T().txt(sh.name||'ショップ',28,24,'#ffe890');T().txt(`${S().gold}${cur()}`,W-28,24,'#fff',F16,'right');
      L.draw(this.stage==='list');const it=L.current();
      T().win(8,312,W-16,128);
      if(it){const d=SYS().itemDef(it.o.id)||SYS().gemDef(it.o.id)||{};T().fit(d.desc||'',24,324,W-48,'#e0e4ff',15);T().txt('もっている数 '+SYS().countAll(it.o.id),W-28,350,'#c8d0ff',G.font(13),'right');equipCompare(it.o.id,24,350);}
      if(this.stage==='qty'){const p=priceOf(it.o);T().win(W-220,200,200,90);T().txt(`× ${this.qty}`,W-200,218,'#fff');T().txt(`${p*this.qty}${cur()}`,W-36,250,'#ffe890',F16,'right');}
    }};
  return push(w);
}
function sellScreen(sh){
  const rate=sh.sellRate??.5;
  const build=()=>{const out=[];
    for(const k of SYS().itemList()){const d=SYS().itemDef(k)||{};if(d.type==='key'||d.noSell)continue;out.push({kind:'item',id:k,label:d.name||k,right:'×'+S().items[k],price:Math.floor((d.price||0)*rate)});}
    for(const e of S().equips){const d=SYS().itemDef(e.id)||{};if(d.noSell)continue;out.push({kind:'equip',e,label:SYS().equipLabel(e),right:Math.floor((d.price||0)*rate*(1+e.plus*.5))+cur(),price:Math.floor((d.price||0)*rate*(1+e.plus*.5))});}
    for(const g of S().gems){const d=SYS().gemDef(g.id)||{};out.push({kind:'gem',g,label:d.name||g.id,right:'Lv'+SYS().gemLevel(g),price:Math.floor((d.price||0)*rate*SYS().gemLevel(g))});}
    return out;};
  const L=new (T().List)({x:8,y:68,w:W-16,rows:8,items:build()});
  const w={update(){const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const it=L.current();if(!it)return;S().gold+=it.price;
        if(it.kind==='item')SYS().take(it.id,1);else if(it.kind==='equip'){S().equips.splice(S().equips.indexOf(it.e),1);for(const g of it.e.gems)if(g)S().gems.push(g);}else S().gems.splice(S().gems.indexOf(it.g),1);
        G.sfx('buy');L.items=build();}},
    draw(){T().win(8,8,W-16,56);T().txt('うる',28,24,'#ffe890');T().txt(`${S().gold}${cur()}`,W-28,24,'#fff',F16,'right');L.draw(true);
      const it=L.current();T().win(8,312,W-16,60);if(it)T().txt(`買取 ${it.price}${cur()}`,24,330,'#e0e4ff');}};
  return push(w);
}
/* ---------- inn ---------- */
async function inn(o={}){
  const price=o.price||0;const ep=G.ev.epoch;
  const r=await G.ui.say({text:G.sys.interp(o.text||`いらっしゃいませ。ひと晩 ${price}${cur()} です。\n泊まっていかれますか？`),who:o.who,choice:{options:['はい','いいえ'],cancel:1}});
  if(r==null||ep!==G.ev.epoch)return false;
  if(r!==0){await G.ui.say({text:o.no||'またどうぞ。',who:o.who});return false;}
  if(S().gold<price){await G.ui.say({text:o.poor||'お金が 足りないようですね…',who:o.who});return false;}
  S().gold-=price;
  await G.fx.fade(1,.5);G.audio.stop();G.sfx('inn');SYS().healAll();await U.wait(1600);
  if(G.field.map)G.field.playMapMusic();
  await G.fx.fade(0,.5);
  await G.ui.say({text:o.morning||'おはようございます！ いってらっしゃいませ。',who:o.who});
  if(o.save){const a=await G.ui.say({text:'冒険を 記録しますか？',choice:{options:['はい','いいえ'],cancel:1}});if(a===0)await saveMenu('save');}
  return true;
}
/* ---------- forge ---------- */
function costText(c){if(!c)return'－';const p=[`${c.gold||0}${cur()}`];for(const m in c.mats||{})p.push(`${SYS().nameOf(m)}×${c.mats[m]}(${SYS().count(m)})`);return p.join(' ');}
function allEquips(){const out=[];for(const c of SYS().party())for(const s of SYS().SLOTS)if(c.equip[s])out.push({e:c.equip[s],owner:c});for(const e of S().equips)out.push({e,owner:null});return out;}
async function forge(id){
  const st=typeof id==='object'?id:(D.forge[id]||{});
  const ep=G.ev.epoch;
  await G.ui.say({text:st.greet||'鍛冶屋だ。なにを する？',who:st.who});
  const ops=[];if(st.upgrade!==false)ops.push(['upgrade','きょうか']);if(st.socket!==false)ops.push(['socket','あなあけ']);if(st.link!==false)ops.push(['link','れんけつ']);
  if(st.imbue&&st.imbue.length)ops.push(['imbue','ふよ']);if(st.craft&&st.craft.length)ops.push(['craft','せいさく']);ops.push(['exit','やめる']);
  for(;;){if(ep!==G.ev.epoch)return;
    const r=await G.ui.choice({options:ops.map(o=>o[1]),cancel:ops.length-1,x:W-180,y:40});if(r==null)return;const k=ops[r][0];
    if(k==='exit')break;
    if(k==='craft'){await craftScreen(st);continue;}
    let rid=null;
    if(k==='imbue'){const list=st.imbue.filter(x=>D.recipes[x]&&(!D.recipes[x].if||SYS().cond(D.recipes[x].if)));const i=await G.ui.choice({options:[...list.map(x=>D.recipes[x].name+'  '+costText(D.recipes[x])),'やめる'],cancel:list.length});if(i==null)return;if(i>=list.length)continue;rid=list[i];}
    await forgeEquipScreen(st,k,rid);
  }
  if(ep!==G.ev.epoch)return;
  await G.ui.say({text:st.bye||'また来な。',who:st.who});
}
function forgeEquipScreen(st,op,rid){
  const cost=e=>op==='upgrade'?SYS().upgradeCost(e,st):op==='socket'?SYS().socketCost(e):op==='link'?(SYS().linkable(e)?SYS().forgeRules(e).linkCost:null):(SYS().canImbue(e,D.recipes[rid])?D.recipes[rid]:null);
  const build=()=>allEquips().map(x=>{const c=cost(x.e);return{x,label:SYS().equipLabel(x.e)+(x.owner?'（'+x.owner.name+'）':''),right:op==='socket'||op==='link'?`穴${SYS().sockets(x.e)}`:'',disabled:!c||!SYS().canAfford(c)};});
  const L=new (T().List)({x:8,y:68,w:W-16,rows:8,items:build(),allowDisabled:true});
  const title={upgrade:'きょうか',socket:'あなあけ',link:'れんけつ',imbue:'ふよ'}[op];
  const w={update(){const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const it=L.current();if(!it||it.disabled)return G.sfx('no');const e=it.x.e;
        const ok=op==='upgrade'?SYS().doUpgrade(e,st):op==='socket'?SYS().doSocket(e):op==='link'?SYS().doLink(e):SYS().doImbue(e,rid);
        if(ok){G.sfx('forge');G.fx.flash('#fff',.2);L.items=build();}else G.sfx('no');}},
    draw(){T().win(8,8,W-16,56);T().txt('鍛冶：'+title+(rid?' '+D.recipes[rid].name:''),28,24,'#ffe890');T().txt(`${S().gold}${cur()}`,W-28,24,'#fff',F16,'right');
      L.draw(true);const it=L.current();T().win(8,312,W-16,128);
      if(it){const e=it.x.e;const c=cost(e);T().fit('ひつよう：'+costText(c),24,326,W-48,c&&SYS().canAfford(c)?'#fff':'#ff9090',14);
        const d=SYS().itemDef(e.id)||{};const k=d.type==='weapon'?'atk':'def';
        if(op==='upgrade'&&c)T().txt(`${STATN[k]} ${SYS().equipStat(e,k)} → ${SYS().equipStat({...e,plus:e.plus+1},k)}`,24,352,'#c8d0ff');
        const tr=SYS().equipTraits(e);T().fit(`穴 ${SYS().sockets(e)}  連結 ${SYS().links(e).length}  特性 ${tr.join(' ')||'-'}${e.el?' 属性:'+((D.elements[e.el]||{}).name||e.el):''}`,24,378,W-48,'#a8b0e0',13);
        if(op==='imbue')T().fit(D.recipes[rid].desc||'',24,404,W-48,'#e0e4ff',15);}}};
  return push(w);
}
function craftScreen(st){
  const list=st.craft.filter(x=>D.recipes[x]&&(!D.recipes[x].if||SYS().cond(D.recipes[x].if)));
  const L=new (T().List)({x:8,y:68,w:W-16,rows:8,items:list.map(r=>({r,label:SYS().nameOf(D.recipes[r].make)+((D.recipes[r].n||1)>1?'×'+D.recipes[r].n:''),disabled:!SYS().canAfford(D.recipes[r])})),allowDisabled:true});
  const w={update(){const r=L.update();if(r==='cancel'){G.sfx('ok');close(this);return;}
      if(r==='ok'){const it=L.current();if(!it||!SYS().doCraft(it.r))return G.sfx('no');G.sfx('forge');L.items.forEach(x=>x.disabled=!SYS().canAfford(D.recipes[x.r]));}},
    draw(){T().win(8,8,W-16,56);T().txt('せいさく',28,24,'#ffe890');T().txt(`${S().gold}${cur()}`,W-28,24,'#fff',F16,'right');L.draw(true);
      const it=L.current();T().win(8,312,W-16,128);if(it){const rc=D.recipes[it.r];T().fit('ひつよう：'+costText(rc),24,326,W-48,'#fff',14);const d=SYS().itemDef(rc.make)||{};T().fit(d.desc||'',24,352,W-48,'#e0e4ff',15);}}};
  return push(w);
}
G.menu={open,saveMenu,shop,inn,forge,itemScreen,equipScreen,gemScreen,jobScreen,abilityScreen,statusScreen,orderScreen,configScreen,notesScreen,skillScreen,fieldEffect,canSave,drawCharRow};
})();
