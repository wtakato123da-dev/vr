/* data/main/config.js — main pack: game config, formula overrides (SYSTEMS.md §1–3), statuses, elements, equipment
   categories, base commands, UI strings and asset fallbacks (aliases used until the artist's / composer's ids exist).
   Owner: content builder. Art lives in art_*.js / music_*.js (artist) and is referenced by id only. */
(()=>{
const G=GAME,D=G.def,U=G.U;

/* ================= config ================= */
Object.assign(D.config,{
  title:'ブレイヴ・クラウン',subtitle:'BRAVE CROWN',titleMusic:'bgm01',titleHint:'',
  saveKey:'millefolia',
  gemName:'綴石',jpName:'稽古点',apName:'AP',currency:'L',
  startGold:0,startJobs:[],startItems:{},
  // the prologue opens on the stage of the final battle; the chapter-0 builder owns the start event
  startParty:['leon','lisette_p','garon_p'],
  startMap:'demon_3f',startX:9,startY:26,startDir:'up',startEvent:'ev_p_start',
  maxLevel:99,abilitySlots:2,partySize:4,rosterSize:8,maxItem:99,maxHp:9999,maxMp:999,
  extraCommands:['defend','row','flee'],
  encounterMin:8,preemptiveRate:6,backAttackRate:5,
  battleMusic:'bgm23',bossMusic:'bgm25',victoryMusic:'bgm24',gameoverMusic:'bgm41',
  windowColors:['#2c3a9a','#0e1448'],
  saveAnywhere:false,autoUnlockJobs:true,
  // SYSTEMS.md §13: +1..+5 = +8/16/25/35/50% (approximated by 10%/level); per-item costs are set on each item (item.forge)
  forgeRules:{statPct:10,maxPlus:5,
    upgradeCosts:[{gold:100,mats:{whet1:1}},{gold:200,mats:{whet1:2}},{gold:400,mats:{whet2:2}},{gold:800,mats:{whet3:2}},{gold:1600,mats:{whet3:2,seal_final:1}}],
    maxSockets:4,socketCosts:[{gold:2000,mats:{m_thread:1}},{gold:4000,mats:{m_thread:1}},{gold:6000,mats:{m_thread:1}},{gold:8000,mats:{m_thread:1}}],
    linkCost:{gold:3000,mats:{m_thread:2}}},
});
Object.assign(D.text,{savePoint:'栞',chestEmpty:'からっぽだ。',noteAdded:'きろくに 書きとめた'});

/* ================= elements (§6) ================= */
Object.assign(D.elements,{
  fire:{name:'炎',color:'#ff7040'},ice:{name:'氷',color:'#a0e8ff'},bolt:{name:'雷',color:'#ffe860'},water:{name:'水',color:'#60a0ff'},
  wind:{name:'風',color:'#a0ffb0'},earth:{name:'地',color:'#c09060'},holy:{name:'光',color:'#fff8c0'},dark:{name:'闇',color:'#b080e0'},
  ink:{name:'墨',color:'#404058'},
});

/* ================= statuses (§5) — engine keys keep their engine behaviour, names follow the design ================= */
Object.assign(D.statuses,{
  poison:{name:'どく',short:'毒',color:'#a0e070',persist:true,bad:true},
  sleep:{name:'ねむり',short:'眠',color:'#c0c0ff',time:14,bad:true},
  silence:{name:'沈黙',short:'黙',color:'#d0d0d0',time:40,bad:true},
  blind:{name:'暗闇',short:'闇',color:'#a0a0a0',time:40,bad:true},
  confuse:{name:'混乱',short:'混',color:'#ff90ff',time:10,bad:true},
  berserk:{name:'激昂',short:'激',color:'#ff7060',time:40,bad:true},
  stop:{name:'停止',short:'止',color:'#a0c0ff',time:8,bad:true},
  petrify:{name:'石化',short:'石',color:'#b0a090',persist:true,bad:true,disables:true},
  doom:{name:'完結カウント',short:'完',color:'#ff4060',count:10,bad:true},
  ko:{name:'戦闘不能',short:'倒',color:'#ff7070',persist:true,bad:true},
  haste:{name:'加速',short:'速',color:'#ffe060',time:60},
  slow:{name:'減速',short:'遅',color:'#80a0c0',time:30,bad:true},
  protect:{name:'守護',short:'守',color:'#80ffc0',time:60},
  shell:{name:'結界',short:'結',color:'#80c0ff',time:60},
  regen:{name:'再生',short:'再',color:'#80ff80',time:18},
  reflect:{name:'反射',short:'反',color:'#f0f0ff',time:14},
  float:{name:'浮遊',short:'浮',color:'#c0f0ff',time:60},
  // design-only statuses (effects implemented in the rules below where noted)
  blank:{name:'白紙化',short:'白',color:'#ffffff',time:14,bad:true},
  invert:{name:'反転',short:'反',color:'#c080ff',time:14,bad:true},
  typo:{name:'誤字',short:'誤',color:'#ff8080',time:8,bad:true},
  exposed:{name:'暴露',short:'暴',color:'#ffb040',time:60,bad:true},      // +20% damage taken (rules)
  spotlight:{name:'スポットライト',short:'光',color:'#fff0a0',time:10},
  charge:{name:'ためる',short:'溜',color:'#ffd080',time:60},              // next physical hit x2.5 (rules)
  guard:{name:'見切り',short:'切',color:'#e0e0ff',time:8},                 // evasion +30 (rules)
  iron:{name:'鉄壁',short:'壁',color:'#c0c0ff',time:5},                   // def/mdef x2 (rules)
  brave:{name:'攻撃アップ',short:'攻',color:'#ff9060',time:18},          // +25% physical (rules)
  wall:{name:'防御アップ',short:'防',color:'#90c0ff',time:18},           // -25% damage taken (rules)
  weaken:{name:'攻撃ダウン',short:'弱',color:'#8080a0',time:18,bad:true}, // -25% physical dealt (rules)
  armorDown:{name:'防御ダウン',short:'崩',color:'#a08060',time:18,bad:true}, // +30% physical taken (rules)
});

/* ================= equipment categories (§7.2 / §10) ================= */
Object.assign(D.equipCats,{
  sword:{name:'剣',slot:'weapon'},greatsword:{name:'大剣',slot:'weapon'},knife:{name:'短剣',slot:'weapon'},spear:{name:'槍',slot:'weapon'},
  axe:{name:'斧槌',slot:'weapon'},bow:{name:'弓',slot:'weapon'},staff:{name:'杖',slot:'weapon'},rod:{name:'ロッド',slot:'weapon'},
  fist:{name:'拳',slot:'weapon'},instrument:{name:'楽器',slot:'weapon'},throw:{name:'投擲',slot:'weapon'},brush:{name:'筆',slot:'weapon'},
  whip:{name:'鞭',slot:'weapon'},
  shield:{name:'盾',slot:'offhand'},buckler:{name:'小盾',slot:'offhand'},
  helm:{name:'兜',slot:'head'},hat:{name:'帽子',slot:'head'},hairpin:{name:'髪飾り',slot:'head'},
  heavy:{name:'鎧',slot:'body'},light:{name:'服',slot:'body'},robe:{name:'ローブ',slot:'body'},costume:{name:'衣装',slot:'body'},
  acc:{name:'装飾品',slot:'acc'},
});

/* ================= base battle commands ================= */
Object.assign(D.commands,{
  fight:{name:'たたかう',kind:'attack'},item:{name:'アイテム',kind:'item'},defend:{name:'ぼうぎょ',kind:'defend'},
  row:{name:'列移動',kind:'row'},flee:{name:'にげる',kind:'flee'},
  magic:{name:'綴',kind:'spells',cats:null},           // spells granted by 語石 (gem magic)
  summon:{name:'客演',kind:'summon'},                  // 客演石
});

/* ================= formulas (SYSTEMS.md §2, §3) ================= */
const isHero=u=>u.side==='hero';
const weaponDef=u=>{const e=u.ch&&u.ch.equip&&u.ch.equip.weapon;return e?G.sys.itemDef(e.id)||{}:null;};
const lvMul=u=>1+((u.st&&u.st.lv)||1)/32;
const tr=(u,t)=>!!(u.traits&&u.traits.includes(t));
const cap=v=>Math.max(0,v);
Object.assign(D.rules,{
  /* §3.2 HP(L)=base+growth*L+0.5L², MP(L)=base+growth*L, others base+growth*(L-1); + mastery bonuses ★ + fruit bonuses;
     the extra role (主人公) inherits the highest modifier of every mastered role (FF5 freelancer style) */
  charStat(c,d,k,lv,j){
    const b=(d.base||{})[k]||0,g=(d.growth||{})[k]||0;
    let v=k==='hp'?b+g*lv+0.5*lv*lv:k==='mp'?b+g*lv:b+g*(lv-1);
    let pct=0;
    for(const jid in D.jobs){const jd=D.jobs[jid];if(!jd.master||!(jd.abilities||[]).length)continue;if(!c.jobs[jid]||!G.sys.jobMastered(c,jid))continue;
      const m=jd.master;if(m.all)v+=m.all;if(m[k])v+=m[k];if(k==='hp'&&m.hpPct)pct+=m.hpPct;if(k==='mp'&&m.mpPct)pct+=m.mpPct;}
    v+=((c.bonus||{})[k]||0);
    if(j&&j.inherit){let best=100;for(const jid in D.jobs){const jd=D.jobs[jid];if(jd===j||!jd.mods||jd.only)continue;if(c.jobs[jid]&&G.sys.jobMastered(c,jid))best=Math.max(best,jd.mods[k]??100);}v=v*best/100;}
    return v*(1+pct/100);
  },
  expNext(lv){return Math.round(9*Math.pow(lv,1.95)+16);},
  expMul:1.5,goldMul:1.3,   // balance pass: field battles were ~35% short of the SYSTEMS.md §17 level/money curve
  physDamage(a,t,o={}){
    const st=a.st;let atk;
    if(isHero(a)){
      const wd=weaponDef(a);let w=o.atk!=null?o.atk:st.atk;
      if(!wd&&!(a.st.dual))w=tr(a,'martial')?st.lv*1.5+5:0;
      if(wd&&(wd.twoHanded||tr(a,'twoHand'))&&!(a.ch.equip.offhand))w*=1.6;
      atk=w+((wd&&wd.cat==='brush')?st.mag:st.str);
    }else atk=(o.atk!=null?o.atk:st.atk);
    let def=o.ignoreDef?0:(t.st.def||0);
    if(t.status.iron)def*=2;
    let d=Math.max(1,atk*2-def)*lvMul(a)*(o.crit?1.125:U.rnd(.875,1.125))*(o.power||1);
    if(o.crit)d*=tr(a,'gamble')?3:2;else if(tr(a,'gamble'))d*=.8;
    if(!o.ranged&&!o.ignoreRow){if(a.row==='back')d*=.5;if(t.row==='back')d*=.5;}
    if(t.defending)d*=.5;
    if(t.status.protect&&!o.ignoreDef)d*=.67;
    if(a.status.berserk)d*=1.5;
    if(a.status.charge){d*=2.5;delete a.status.charge;}
    if(a.status.brave)d*=1.25;if(a.status.weaken)d*=.75;
    if(t.status.exposed)d*=1.2;if(t.status.armorDown)d*=1.3;if(t.status.wall)d*=.75;
    if(tr(a,'powerUp'))d*=1.25;
    if(tr(t,'physHalf'))d*=.5;
    if(isHero(a)&&tr(a,'lowHpPower')&&a.hp<=a.mhp/4)d*=1.5;
    return d;
  },
  magDamage(a,t,sk,o={}){
    const matk=a.st.mag||0,mdef=sk.ignoreDef?0:(t.st.mdef||0)*(t.status.iron?2:1);
    let d=Math.max(1,(sk.power||0)*2+matk*2-mdef)*lvMul(a)*U.rnd(.9,1.1);
    if(o.spread)d*=.6;
    if(t.status.shell&&!sk.ignoreDef)d*=.67;
    if(t.status.exposed)d*=1.2;if(t.status.wall)d*=.75;
    if(tr(a,'magicUp'))d*=1.25;
    if(sk.el&&a.traits&&a.traits.includes('elUp:'+U.arr(sk.el)[0]))d*=1.2;
    return d;
  },
  healAmount(a,t,sk,o={}){let h=((sk.heal||0)*2+(a.st.mag||0)*2)*lvMul(a)*U.rnd(.95,1.05);if(o.spread)h*=.6;if(tr(a,'healUp'))h*=1.25;return h;},
  critChance(a,t,o={}){return Math.min(50,3+(a.st.luck||0)/5)+(tr(a,'critUp')?10:0)+(tr(a,'critUp5')?5:0)+(o.critBonus||0);},
  physHit(a,t,o={}){
    if(t.status.sleep||t.status.stop||t.status.petrify)return 100;
    let h=(o.hit!=null?o.hit:a.st.hit||95)+((a.st.agi||0)-(t.st.agi||0))/2-(t.st.eva||0)-(t.status.guard?30:0);
    if(a.status.blind)h*=.5;return U.clamp(h,5,100);
  },
  statusHit(a,t,sk,chance){
    if(!sk||a.side===t.side)return chance;                       // weapon on-hit effects and buffs: fixed chance
    return U.clamp(chance*(1+((a.st.mag||0)-(t.st.mdef||0))/200),0,95);
  },
  atbRate(u){const spd=[.6,.8,1,1.25,1.5][U.clamp((G.state&&G.state.config.battleSpeed)||3,1,5)-1];
    let r=((u.st.agi||0)+30)*0.84*spd;if(u.status.haste)r*=1.5;if(u.status.slow)r*=.5;return r;},
  fleeChance(party,enemies){const av=l=>l.reduce((s,x)=>s+(x.st.agi||0),0)/Math.max(1,l.length);
    if(party.some(u=>tr(u,'fleeSure')))return 100;return U.clamp(50+(av(party)-av(enemies)),10,95);},
  stealChance(a,t,rate){return U.clamp(rate*(1+((a.st.luck||0)+(a.st.lv||1)-(t.st.lv||1))/100)*(tr(a,'stealUp')?1.5:1)*(tr(a,'stealPlus')?1.3:1),1,100);},
  poisonTick(u){return Math.max(1,Math.floor(u.mhp/16));},
  regenTick(u){return Math.max(1,Math.floor(u.mhp/20));},
});

/* ================= asset fallbacks =================
   Maps/enemies/characters reference the final art & music ids (ASSETS.md / data/main/ASSET_IDS.md). Until those exist the
   engine shows these placeholders (G.resolveAsset). Remove nothing here: an alias is ignored once the real id is defined. */
const A=D.aliases;A.sprites=A.sprites||{};A.monsters=A.monsters||{};A.songs=A.songs||{};
Object.assign(A.songs,{
  bgm01:'title',bgm02:'castle',bgm03:'boss',bgm04:'ending',bgm05:'fanfare',bgm06:'field',bgm07:'field',bgm08:'sad',bgm09:'town',
  bgm10:'town',bgm11:'town',bgm12:'fanfare',bgm13:'town',bgm14:'otherworld',bgm15:'mystery',bgm16:'dungeon',bgm17:'cave',
  bgm18:'mystery',bgm19:'castle',bgm20:'otherworld',bgm21:'dungeon',bgm22:'tension',bgm23:'battle',bgm24:'victory',bgm25:'boss',
  bgm26:'boss',bgm27:'boss',bgm28:'tension',bgm29:'boss',bgm30:'sad',bgm31:'title',bgm32:'tension',bgm33:'tension',bgm34:'town',
  bgm35:'sad',bgm36:'sad',bgm37:'fanfare',bgm38:'mystery',bgm39:'sad',bgm40:'airship',bgm41:'gameover',bgm42:'sad',bgm43:'boss',
  bgm44:'mystery','*':'field',
});
A.sprites['*']='__fallback';A.monsters['*']='__fallback';
})();
