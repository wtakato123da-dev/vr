/* art_portraits.js — dialogue portraits (GAME.def.portraits). 43x43 source px drawn at exactly 2x by the dialogue window.
   A portrait id equal to a sprite id is picked up automatically by `who:'@char'`; expressions use `<id>_<expr>`:
   smile angry surprise sad serious (+ character extras). Built with the art2 face kit; ids listed in ASSET_IDS.md. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,A=G.art2,R=A.R,T=A.tone;
const EX=['normal','smile','angry','surprise','sad','serious'];
const MOUTH_OF={normal:'normal',smile:'smile',angry:'angry',surprise:'open',sad:'sad',serious:'flat',smug:'smile',teary:'sad',pout:'pout',stutter:'wavy',crysmile:'smile',blank:'flat',panic:'open',laugh:'grin'};
const EYES_OF={normal:'normal',smile:'smile',angry:'angry',surprise:'surprise',sad:'sad',serious:'serious',smug:'smug',teary:'teary',pout:'angry',stutter:'sad',crysmile:'smile',blank:'blank',panic:'surprise',laugh:'closed'};
const BASEP={W:'#ffffff',z:'#ffffff',k:'#3a1a24',M:'#a0303c',b:'#ff9a9a',x:'#ffffff'};
/* ---------- kit ---------- */
function bust(p,o){ // shoulders/clothes + neck
  p.poly([[4,43],[8,35],[16,32],[26,32],[34,35],[38,43]],'c');
  if(o.collar)o.collar(p);
  p.rect(17,30,9,4,'s');}
function head(p,o){p.ell(21.5,21,10.5,11.5,'s');p.ell(10.5,23,2,3,'s');p.ell(32.5,23,2,3,'s');}
function eyes(p,ex,o){const st=A.EYES[EYES_OF[ex]||ex]||A.EYES.normal;const y=o.eyeY||20;
  const m={W:'W',E:'E',e:'e',z:'z',L:'L'};p.stamp(st,13,y,m);p.stamp(st,24,y,m,true);
  if(ex==='angry'||ex==='pout'){p.line(12,y-2,18,y,'L');p.line(31,y-2,25,y,'L');}
  if(ex==='sad'||ex==='teary'||ex==='stutter'){p.line(13,y-1,18,y-3,'L');p.line(30,y-1,25,y-3,'L');}
  if(ex==='teary'||ex==='crysmile'){p.set(14,y+5,'x').set(14,y+6,'x').set(29,y+5,'x').set(29,y+6,'x');}
  if(ex==='stutter'||ex==='smug'||ex==='laugh'||ex==='crysmile'||ex==='pout'){p.rect(12,y+6,3,1,'b').rect(28,y+6,3,1,'b');}
  if(ex==='panic'||ex==='surprise')p.set(33,14,'x').set(34,15,'x').set(33,16,'x');}
function mouth(p,ex,o){const m=A.MOUTHS[MOUTH_OF[ex]||'normal'];p.stamp(m,18,o.mouthY||28);p.set(21,25,'n');}
/* build all expressions for a character. o: {pal, back(p), front(p), collar, extra:{exprName:fn}, exprs:[...], post(p,ex)} */
function face(id,o){
  const list=o.exprs||[...EX,...(o.more||[])];
  for(const ex of list){const p=A.pix(43,43);
    if(o.back)o.back(p,ex);bust(p,o);if(o.head)o.head(p,ex);else head(p,o);
    if(!o.noEyes)eyes(p,ex,o);if(!o.noMouth)mouth(p,ex,o);
    if(o.front)o.front(p,ex);if(o.post)o.post(p,ex);
    const pid=ex==='normal'?id:id+'_'+ex;
    A.portrait(pid,p.rows(),{...BASEP,n:o.pal.s?A.mix(Array.isArray(o.pal.s)?o.pal.s[2]:o.pal.s.replace('*',''),'#5a2a20',.25):'#c08060',...o.pal},{r:8,bias:-.9,k:4});}
  for(const al of o.alias||[])for(const ex of list){const a=al+(ex==='normal'?'':'_'+ex),s=id+(ex==='normal'?'':'_'+ex);D.portraits[a]=D.portraits[s];}
}
const SKIN=R('#f8c8a0'),SKIN_D=R('#e8a878');
/* hair helpers */
const bangs=(p,y=13)=>{for(let x=11;x<33;x+=3)p.poly([[x,y-2],[x+4,y-2],[x+2,y+3+((x*7)%4)]],'h');};
const capHair=(p)=>{p.ell(21.5,14,11.5,9,'h');};

/* ===================== PARTY ===================== */
// Shiori: helm hides the eyes; expressions read through the mouth and marks. shiori_front: eye under the shadow.
face('shiori',{pal:{s:SKIN,c:R('#e4cc98'),h:R('#b07a48'),H:T('h',1),w:'#e8dcb4',d:'#4a2812',E:'#3a2a24',e:'#1a1014',L:'#2a1a14',r:'#e02c40',v:'#ff4040'},
  more:['front'],noEyes:true,
  head:(p,ex)=>{head(p,{});p.ell(21.5,13,13,11,'h');p.rect(7,19,30,3,'w');p.rect(8,22,28,3,'d');p.on('h',q=>q.stripes('h','H',5,'v'));
    if(ex==='front'){p.rect(13,22,7,3,'s');p.stamp(A.EYES.serious.slice(1,4),13,21);p.rect(9,21,6,4,'k');}},
  collar:p=>{p.path([[30,34],[36,30],[40,24],[42,20]],'r',2);},
  post:(p,ex)=>{if(ex==='angry')p.stamp(['v.v','.v.','v.v'],30,10);if(ex==='surprise')p.ell(33,27,1.2,2,'x');if(ex==='sad')p.rect(12,25,20,1,'d');}});
// Mirka
face('mirka',{pal:{s:R('#ffe0cc'),c:R('#d82c40'),h:R('#eceef8'),H:T('h',1),a:R('#3a3448'),E:'#ffcf30',e:'#c88a10',L:'#5a5070',f:'#ffffff',g:R('#ffe27a')},
  more:['smug','teary','pout','laugh'],
  back:p=>{p.poly([[8,16],[35,16],[40,43],[3,43]],'h');},
  collar:p=>{p.poly([[2,43],[6,34],[14,32],[12,43]],'c').poly([[41,43],[37,34],[29,32],[31,43]],'c');p.rect(18,33,7,3,'g');},
  front:(p,ex)=>{capHair(p);bangs(p,15);p.on('h',q=>q.stripes('h','H',4,'v'));
    p.path([[13,9],[9,5],[8,1],[11,-1]],'a',3);p.path([[30,9],[34,5],[35,1],[32,-1]],'a',3);
    if(ex!=='surprise'&&ex!=='laugh')p.set(24,29,'f');if(ex==='laugh'){p.set(23,31,'f');}}});
// Honest (skull butler) — expressions via the eye-lights
face('honest',{pal:{s:R('#f4ead4'),c:R('#40405c'),h:R('#f4ead4'),t:'#ffffff',r:'#d8283c',y:'#f8d050',g:'#7ae0ff',L:'#3a2c30',W:'#2a1c24',E:'#2a1c24',e:'#2a1c24',z:'#7ae0ff'},
  noMouth:true,
  head:(p,ex)=>{p.ell(21.5,19,11,12,'s');p.rect(15,28,13,5,'s');},
  collar:p=>{p.poly([[16,32],[21,40],[26,32]],'t');p.rect(19,33,5,2,'r');},
  post:(p,ex)=>{const y=ex==='surprise'?19:20;p.ell(16,y,3.4,3.6,'W');p.ell(27,y,3.4,3.6,'W');p.ring(16,y,4.6,4.8,'y',1);p.path([[11,22],[8,30],[9,38]],'y');
    const glow=(x)=>{if(ex==='smile'){p.line(x-2,y,x+2,y,'g');}else if(ex==='angry'){p.rect(x-1,y,2,1,'r');p.line(x-3,y-4,x+3,y-2,'L');}else if(ex==='sad'){p.rect(x-1,y+1,2,1,'g');}else if(ex==='serious'){p.rect(x-1,y,3,1,'g');}else{p.rect(x-1,y-1,2,2,'g');}};
    glow(16);glow(27);if(ex==='angry')p.line(31,16,25,18,'L');
    p.poly([[20,24],[23,24],[21.5,27]],'L');for(let x=15;x<29;x+=2)p.rect(x,30,1,3,'L');if(ex==='surprise')p.rect(16,33,11,2,'L');}});
// Patty
face('patty',{pal:{s:SKIN,c:R('#a8703e'),h:R('#f48a34'),H:T('h',1),i:R('#d8b47a'),j:'#8a6634',E:'#3a9a58',e:'#1e5a30',L:'#7e3410',f:'#c06a40',p:'#4a5ad8',r:R('#7ad88a')},
  more:['stutter'],
  back:p=>{p.ell(21.5,22,13,13,'h');},
  collar:p=>{p.poly([[16,32],[21,37],[26,32]],'r');},
  front:(p)=>{capHair(p);bangs(p,15);p.on('h',q=>q.stripes('h','H',4,'v'));
    p.ell(21.5,10,13,6,'i');p.rect(6,12,31,2,'i');p.on('i',q=>q.checker('i','j',2));p.poly([[8,14],[4,22],[9,22]],'i');
    p.line(33,18,38,10,'p',2);[[14,26],[16,27],[27,26],[29,27]].forEach(([x,y])=>p.set(x,y,'f'));}});
// Lisette (+ dress portrait, stutter)
const LIS={pal:{s:SKIN,c:R('#5a8af0'),h:R('#f8d464'),H:T('h',1),E:'#2aa8f0',e:'#1a6aa8',L:'#8c6418',g:R('#ffe27a'),w:R('#ffffff')},
  more:['stutter'],
  back:p=>{p.ell(21.5,20,12,12,'h');p.path([[30,26],[34,34],[33,43]],'h',4);},
  collar:p=>{p.poly([[2,43],[5,36],[12,34],[10,43]],'w').poly([[41,43],[38,36],[31,34],[33,43]],'w');p.rect(15,32,13,2,'g');},
  front:p=>{capHair(p);bangs(p,15);p.on('h',q=>q.stripes('h','H',4,'d'));}};
face('lisette',LIS);face('lisette_dress',{...LIS,pal:{...LIS.pal,c:R('#f4f8ff'),w:R('#c8dcff')},exprs:['normal','smile','sad','stutter']});
// Rough (half sketch) and rough_full
const ROUGH=(full)=>({pal:{s:SKIN,c:R('#ffd848'),h:R('#6adce4'),H:T('h',1),E:'#ff8a3a',e:'#c04a10',L:'#1a627c',g:A.R('#f4f4f0'),G:'#8a8a96',X:'#7aaef0',P:'#ff6aa0'},
  back:p=>{p.ell(21.5,20,12.5,12,'h');p.line(34,6,42,0,'P');},
  front:(p)=>{capHair(p);bangs(p,15);p.on('h',q=>q.stripes('h','H',5,'d'));
    if(full){p.rect(28,9,5,2,'P');return;}
    for(let y=0;y<43;y++)for(let x=22;x<43;x++){const c=p.get(x,y);if('shcH'.includes(c))p.set(x,y,'g');if('EeW'.includes(c))p.set(x,y,'G');}
    p.edge('g','G','all');p.line(21,12,21,34,'X');p.line(11,25,32,25,'X');}});
face('rough',ROUGH(false));face('rough_full',ROUGH(true));
// Kaito (+ crying smile, blank, panic)
face('kaito',{pal:{s:SKIN,c:R('#e2e6f6'),h:R('#bc7438'),H:T('h',1),E:'#6a9a3a',e:'#3a5a1a',L:'#522a10',f:R('#4a7ae4'),g:R('#ffe27a')},
  more:['crysmile','blank','panic'],alias:['kaito_lv99','kaito_worn'],
  back:p=>{p.ell(21.5,19,12,11,'h');},
  collar:p=>{p.rect(14,34,15,9,'f');p.rect(14,34,15,1,'g');},
  front:p=>{capHair(p);bangs(p,15);p.path([[22,3],[25,-1],[28,1]],'h',2);p.on('h',q=>q.stripes('h','H',4,'d'));}});
/* variant sprites reuse the base portraits */
const SUF=['',...[...EX,'front','smug','teary','pout','laugh','stutter','crysmile','blank','panic'].map(e=>'_'+e)];
const aliasAll=(to,from)=>{for(const suf of SUF){const k=from+suf;if(D.portraits[k]&&!D.portraits[to+suf])D.portraits[to+suf]=D.portraits[k];}};
['shiori_noribbon','shiori_gold','shiori_hero','shiori_white','shiori_gold_white','shiori_hero_white'].forEach(a=>aliasAll(a,'shiori'));
['mirka_disguise','mirka_half','mirka_star','mirka_laugh','mirka_white'].forEach(a=>aliasAll(a,'mirka'));
['honest_tea','honest_rattle','honest_white'].forEach(a=>aliasAll(a,'honest'));
['patty_memo','patty_extra','patty_flash','patty_white'].forEach(a=>aliasAll(a,'patty'));
['lisette_lv99','lisette_white'].forEach(a=>aliasAll(a,'lisette'));
['kaito_minister','kaito_white','kaito_boy','kaito_uniform','kaito_casual'].forEach(a=>aliasAll(a,'kaito'));
['rough_white'].forEach(a=>aliasAll(a,'rough'));['rough_full_white'].forEach(a=>aliasAll(a,'rough_full'));

/* ===================== NAMED NPCs (one portrait each, a few extras) ===================== */
const one=(id,o)=>face(id,{exprs:o.exprs||['normal'],...o});
const beard=(c='B')=>p=>{p.poly([[11,24],[32,24],[30,36],[21,42],[13,36]],c);};
one('king',{pal:{s:SKIN,c:R('#b02c3c'),h:R('#f4f4f4'),B:R('#ffffff'),g:R('#f0c040'),E:'#3a4a7a',e:'#1a2a4a',L:'#8a8a9a'},exprs:['normal','smile','sad'],
  back:p=>{p.ell(21.5,18,12,10,'h');},front:p=>{beard()(p);p.rect(17,28,9,1,'k');p.poly([[11,10],[13,0],[17,6],[21,-1],[25,6],[29,0],[32,10]],'g');}});
one('king_red',{pal:{s:SKIN,c:R('#901020'),h:R('#f4f4f4'),B:R('#ffffff'),g:R('#f0c040'),E:'#ff2030',e:'#a00010',L:'#8a8a9a',r:'#ff3040'},
  back:p=>{p.ell(21.5,18,12,10,'h');const r=A.rng(5);for(let i=0;i<30;i++)p.rect(Math.floor(r()*40),Math.floor(r()*40),2,1,'r');},front:p=>{beard()(p);p.poly([[11,10],[13,0],[17,6],[21,-1],[25,6],[29,0],[32,10]],'g');}});
D.portraits.king_apron=D.portraits.king;D.portraits.king_white=D.portraits.king;
one('valerius',{pal:{s:SKIN_D,c:R('#8050b0'),h:R('#4a4256'),H:T('h',1),y:'#ffd040',E:'#4a3a2a',e:'#2a1a1a',L:'#2e283a'},
  back:p=>{p.ell(21.5,16,11,9,'h');},front:p=>{p.on('h',q=>q.stripes('h','H',2,'h'));p.ring(27,22,4,4,'y',1);p.path([[31,23],[34,32]],'y');}});
one('bertrand',{pal:{s:SKIN,c:R('#c84a4a'),a:R('#c0c8dc'),r:R('#ff4a4a'),B:'#5a3a2a',E:'#3a2a24',e:'#1a1014',L:'#3a2a24'},
  front:p=>{p.ell(21.5,12,12,9,'a');p.rect(9,15,25,3,'a');p.ell(21.5,4,4,5,'r');p.path([[12,28],[8,26],[6,22]],'B',2);p.path([[31,28],[35,26],[37,22]],'B',2);p.rect(14,27,15,2,'B');}});
D.portraits.bertrand_prison=D.portraits.bertrand;
one('thomas',{pal:{s:SKIN,c:R('#a8a088'),h:R('#f4f4f4'),B:R('#ffffff'),i:R('#8a7a6a'),u:'#e83a4a',E:'#5a5a7a',e:'#2a2a4a',L:'#8a8a9a'},
  front:p=>{beard()(p);p.poly([[11,25],[32,25],[34,43],[9,43]],'B');p.ell(21.5,11,12,6,'i');p.rect(6,13,31,2,'i');p.rect(10,11,23,2,'u');}});
D.portraits.thomas_glow=D.portraits.thomas;
one('garon',{pal:{s:SKIN_D,c:R('#8a8a9a'),h:R('#3a3448'),B:R('#2a2436'),E:'#3a2a24',e:'#1a1014',L:'#1a1424'},back:p=>{p.ell(21.5,15,12,9,'h');},front:p=>{beard()(p);p.rect(17,29,9,2,'k');}});
one('garon_red',{pal:{s:SKIN_D,c:R('#a03a3a'),h:R('#3a3448'),B:R('#2a2436'),E:'#ff2030',e:'#a00010',L:'#1a1424',r:'#ff3040'},back:p=>{p.ell(21.5,15,12,9,'h');p.text('!!',2,2,'r');},front:p=>{beard()(p);}});
one('gustav',{pal:{s:R('#f8b890'),c:R('#5a4a3e'),h:R('#e87a3a'),B:R('#e87a3a'),y:'#d8d8e8',n:'#e86a5a',E:'#3a2a24',e:'#1a1014',L:'#7a2e0c'},
  back:p=>{p.ell(21.5,16,11,9,'h');},front:p=>{beard()(p);p.ring(16,21,3.6,3.6,'y',1);p.ring(27,21,3.6,3.6,'y',1);p.ell(21.5,25,2.5,2,'n');}});
one('anne',{pal:{s:SKIN,c:R('#c08a50'),h:R('#7e4c22'),H:T('h',1),E:'#5a3a1a',e:'#2a1a0a',L:'#301a06',m:'#9a8070'},exprs:['normal','smile','surprise'],
  back:p=>{p.ell(21.5,20,12,11,'h');p.path([[10,24],[6,34],[7,40]],'h',4);p.path([[33,24],[37,34],[36,40]],'h',4);},front:p=>{capHair(p);bangs(p,15);[[13,26],[15,27],[29,26]].forEach(([x,y])=>p.set(x,y,'m'));}});
one('dahlia',{pal:{s:SKIN,c:R('#a0563c'),h:R('#9a4420'),a:R('#ffffff'),E:'#4a2a1a',e:'#2a1a0a',L:'#3e1606'},exprs:['normal','smile'],back:p=>{p.ell(21.5,16,11,9,'h');p.ell(21.5,5,5,4,'h');},front:p=>{capHair(p);p.rect(14,36,15,7,'a');}});
one('mina',{pal:{s:SKIN,c:R('#f09a6a'),h:R('#9a5e2c'),t:R('#ffffff'),E:'#4a2a1a',e:'#2a1a0a',L:'#3e200a'},exprs:['normal','smile','sad'],back:p=>{p.ell(21.5,20,12,11,'h');},front:p=>{capHair(p);bangs(p,15);p.poly([[8,12],[21,4],[35,12],[21,10]],'t');p.ell(21.5,9,12,5,'t');}});
one('mina_bride',{pal:{s:SKIN,c:R('#ffffff'),h:R('#9a5e2c'),t:R('#f4f4ff'),E:'#4a2a1a',e:'#2a1a0a',L:'#3e200a',f:'#ffb0c8'},exprs:['normal','smile'],back:p=>{p.poly([[6,8],[37,8],[42,43],[1,43]],'t');p.ell(21.5,20,12,11,'h');},front:p=>{capHair(p);bangs(p,15);[[12,8],[16,6],[27,6],[31,8]].forEach(([x,y])=>p.ell(x,y,1.5,1.5,'f'));}});
one('jean',{pal:{s:SKIN,c:R('#c84a4a'),a:R('#c8b8a8'),E:'#4a3a2a',e:'#2a1a0a',L:'#3a2a1a'},exprs:['normal','sad','smile'],front:p=>{p.ell(21.5,12,12,9,'a');p.rect(9,15,25,3,'a');}});
one('jean_formal',{pal:{s:SKIN,c:R('#34344e'),h:R('#7a4a28'),t:R('#ffffff'),E:'#4a3a2a',e:'#2a1a0a',L:'#3a2a1a'},exprs:['normal','smile'],back:p=>{p.ell(21.5,17,11,9,'h');},front:p=>{capHair(p);bangs(p,14);p.poly([[17,32],[21,38],[25,32]],'t');}});
one('pokko',{pal:{s:R('#a8d070'),c:R('#9a7448'),a:R('#b0b0c0'),E:'#ffe040',e:'#c09010',L:'#3e6424'},exprs:['normal','smile','sad','surprise'],
  head:(p)=>{head(p,{});p.poly([[10,20],[1,14],[10,26]],'s').poly([[33,20],[42,14],[33,26]],'s');},front:p=>{p.ell(21.5,11,14,10,'a');p.rect(6,17,31,3,'a');}});
D.portraits.pokko_hat=D.portraits.pokko;D.portraits.pokko_guard=D.portraits.pokko;D.portraits.pokko_white=D.portraits.pokko;
const SLIMEH=(acorn)=>({pal:{s:R('#7ad8f8'),c:R('#7ad8f8'),E:'#1a2a48',e:'#1a2a48',L:'#3a4a7a',W:'#ffffff',a:R('#b07840'),d:'#6a4018',w:R('#ffffff')},
  head:(p)=>{p.ell(21.5,26,18,15,'s');p.rect(4,38,35,5,'s');},collar:()=>{},
  front:p=>{if(acorn){p.ell(21.5,10,9,5,'a');p.rect(13,10,17,2,'d');p.rect(21,3,2,3,'d');}else{p.ell(21.5,36,14,5,'w');}}});
one('pururu',{...SLIMEH(true),exprs:['normal','smile','sad']});D.portraits.pururu_cape=D.portraits.pururu;
one('surako',SLIMEH(false));
one('timo',{pal:{s:SKIN,c:R('#e8e4f0'),h:R('#7a4a28'),i:R('#b82c3c'),E:'#4a3a2a',e:'#2a1a0a',L:'#3a2a1a',u:'#4ab0ff',y:'#ffd040'},exprs:['normal','smile'],
  back:p=>{p.ell(21.5,19,12,11,'h');},front:p=>{p.ell(19,10,16,7,'i');p.set(21,2,'i');p.set(10,38,'u').set(28,40,'y').set(30,36,'u');}});
one('dossun',{pal:{s:R('#8aa8f0'),c:R('#9a7448'),h:R('#26263e'),u:R('#ffffff'),E:'#ffe040',e:'#c09010',L:'#16162a',W:'#ffffff'},back:p=>{p.ell(21.5,14,12,9,'h');},front:p=>{p.rect(9,12,25,4,'u');p.path([[33,14],[38,12],[40,16]],'u',2);p.poly([[16,30],[18,34],[20,30]],'W').poly([[23,30],[25,34],[27,30]],'W');}});
one('hotai',{pal:{s:R('#e8dcc4'),c:R('#665888'),y:'#d8d8e8',S:'#bcac90',E:'#ffe080',e:'#a88a20',L:'#847458'},front:p=>{p.on('s',q=>q.stripes('s','S',4,'d'));p.ring(16,21,3.6,3.6,'y',1);p.ring(27,21,3.6,3.6,'y',1);}});
one('dominic',{pal:{s:SKIN_D,c:R('#3e364c'),h:R('#4a3e30'),B:'#5a4a40',a:R('#4a4256'),E:'#4a3a2a',e:'#2a1a0a',L:'#2e261c'},
  back:p=>{p.ell(21.5,17,11,9,'h');},front:p=>{p.speckle('s','B',.25,3);p.on('B',()=>{});p.ell(4,38,6,6,'a');p.ell(39,38,6,6,'a');}});
D.portraits.dominic_bare=D.portraits.dominic;
one('gordon',{pal:{s:SKIN,c:R('#646474'),i:R('#32323e'),E:'#3a3a4a',e:'#1a1a2a',L:'#141020'},front:p=>{p.rect(12,0,19,11,'i');p.rect(7,10,29,3,'i');}});
one('johan',{pal:{s:SKIN_D,c:R('#8a7a5e'),h:R('#f4f4f4'),i:R('#e8c860'),u:'#6a9a4a',E:'#4a3a2a',e:'#2a1a0a',L:'#8a8a9a'},front:p=>{p.ell(21.5,11,17,5,'i');p.ell(21.5,8,9,6,'i');p.rect(13,10,17,2,'u');p.rect(15,30,13,1,'L');}});
one('nyankov',{pal:{s:R('#a8a8b8'),c:R('#a8a8b8'),S:T('s',1),r:R('#c83a4a'),y:'#ffe060',E:'#e8c040',e:'#8a6a10',L:'#2a2430',n:'#ff8aa0',p:'#ffb0c0'},exprs:['normal','smile'],
  head:(p)=>{p.ell(21.5,24,15,13,'s');p.poly([[8,16],[9,2],[18,12]],'s').poly([[35,16],[34,2],[25,12]],'s');p.set(10,8,'p').set(33,8,'p');p.on('s',q=>q.stripes('s','S',4,'h'));},
  collar:p=>{p.rect(12,36,19,3,'r');p.ell(21.5,39,3,3,'y');},post:(p,ex)=>{p.rect(13,21,6,2,'L');p.rect(25,21,6,2,'L');p.set(21,26,'n');p.line(4,27,12,28,'L');p.line(31,28,39,27,'L');}});
D.portraits.nyankov_talk=D.portraits.nyankov_smile;
one('okame',{pal:{s:R('#a8c890'),c:R('#7aa86a'),E:'#1a2018',e:'#1a2018',L:'#3a4a30',w:R('#d8b080'),r:R('#c84a3a')},front:p=>{p.rect(26,2,14,8,'w');p.poly([[24,3],[33,-3],[42,3]],'r');}});
one('testgod',{pal:{s:R('#ffffff'),c:R('#fff6c8'),k:'#5a5a7a',E:'#5a5a7a',e:'#5a5a7a',L:'#5a5a7a',W:'#ffffff'},noEyes:true,noMouth:true,
  head:p=>{p.ell(21.5,21.5,18,18,'c');p.ell(21.5,21.5,14,14,'s');},post:p=>{p.rect(13,19,5,2,'k');p.rect(25,19,5,2,'k');p.path([[17,27],[21.5,29],[26,27]],'k');}});
one('narrator',{pal:{s:R('#ffffff'),c:R('#7a3a2a'),E:'#1a1424',e:'#1a1424',L:'#1a1424',W:'#1a1424',q:R('#e8e8f8')},noMouth:true,
  head:p=>{p.ell(21.5,20,12,14,'s');},post:p=>{p.path([[16,30],[21.5,32],[27,30]],'L');p.path([[36,4],[40,0],[42,2],[36,16],[33,24]],'q',3);}});
/* generic white-world fallbacks for named NPCs */
for(const k of Object.keys(D.portraits)){if(D.sprites[k+'_white']&&!D.portraits[k+'_white'])D.portraits[k+'_white']=D.portraits[k];}
})();
/* ===================== art pass 2: redrawn portraits for the starting trio =====================
   Flat hand-placed tones (warm highlights, violet shadows), big glossy anime eyes; the engine adds a soft coloured
   outline. Same ids and expressions as before (+ the character extras). */
(()=>{
const G=window.GAME,D=G.def,A=G.art2;
const SKP={s:'#ffe4cc',S:'#f7c4a8',T:'#e59a8c',b:'#ff9aa0',k:'#5a2034',M:'#c8485a',W:'#ffffff',z:'#ffffff'};
/* eye 7x7 stamps (left eye; mirrored for the right). E iris, e iris dark, z shine, L lash, l lower lid */
const EY={
 normal:["..LLLL.",".LLLLLL","LzzEEeL","LzEEEeL","LEEEeeL",".EEeeE.","..llll."],
 smile:[".......",".......","..LLL..",".L...L.","L.....L",".......","......."],
 angry:["L......",".LL....","LLLLLLL","LzEEEeL","LEEEeeL",".EEeeE.","..llll."],
 surprise:["..LLL..",".L...L.","L.zE..L","L.EeE.L","L..E..L",".L...L.","..LLL.."],
 sad:["....LL.","..LL...",".LLLLLL","LzzEEeL","LEEEeeL",".EEeeE.","..llll."],
 serious:[".......",".......","LLLLLLL","LzEEEeL","LEEEeeL",".EEeeE.","..llll."],
 smug:[".......",".......",".......","LLLLLLL","LzEEeeL",".EEeeE.","..llll."],
 teary:["..LLLL.",".LLLLLL","LzzEEeL","LzEEEeL","LEEEeeL","zEEeeEz","zzllllz"],
 pout:["L......",".LL....","..LLLLL",".LLLLLL","LzEEeeL",".EEeeE.","..llll."],
 laugh:[".......","L.....L",".L...L.","..LLL..",".......",".......","......."],
 closed:[".......",".......",".......","LLLLLLL",".LLLLL.",".......","......."],
};
const MO={normal:["..kk..",],smile:["k....k",".kkkk."],angry:[".kkkk.","k....k"],surprise:[".kk.","kMMk",".kk."],sad:[".kk.","k..k"],
 serious:[".kkk."],smug:["....k","kkkk."],teary:[".kk.","k..k"],pout:[".kk.","k..k"],laugh:["kkkkkk","kMMMMk",".kMMk."],stutter:["k.k.k",".k.k."],front:[".kk."]};
function base(p,ex,o){
  if(o.back)o.back(p,ex);
  p.poly([[3,43],[7,36],[15,33],[28,33],[36,36],[40,43]],'c');p.poly([[3,43],[7,36],[12,34],[10,43]],'C');p.poly([[40,43],[36,36],[31,34],[33,43]],'C');
  if(o.collar)o.collar(p,ex);
  p.rect(18,29,7,5,'S');
  p.ell(21.5,21,11,11.5,'s');p.ell(21.5,24,10,9,'s');
  p.on('s',q=>{q.ell(29,24,4,6,'S');q.ell(22,32,8,2,'S');});
  if(o.head)o.head(p,ex);
  const ey=o.eyeY||20,st=EY[ex]||EY[o.eyeMap&&o.eyeMap[ex]]||EY.normal;
  if(!o.noEyes){p.stamp(st,12,ey);p.stamp(st,24,ey,null,true);
    if(['normal','smile','angry','sad','serious','smug','teary','pout','laugh','stutter'].includes(ex)||!EY[ex])p.rect(12,ey+8,3,1,'b').rect(29,ey+8,3,1,'b');
    if(ex==='angry'||ex==='pout'){p.line(11,ey-3,17,ey-1,'L');p.line(32,ey-3,26,ey-1,'L');}
    if(ex==='sad'||ex==='teary'){p.line(12,ey-1,17,ey-3,'L');p.line(31,ey-1,26,ey-3,'L');}}
  const m=MO[ex]||MO.normal;if(!o.noMouth)p.stamp(m,21-Math.floor(m[0].length/2)+(m[0].length%2?0:1),o.mouthY||30);
  if(o.front)o.front(p,ex);
  if(ex==='surprise')p.set(35,13,'W').set(36,14,'W').set(35,15,'W');
  if(ex==='pout'){p.ell(33,9,2,2,'M');}
}
function faces(id,o){for(const ex of o.exprs){const p=A.pix(43,43);base(p,ex,o);const k=ex==='normal'?id:id+'_'+ex;
  D.portraits[k]={rows:p.rows(),pal:{...SKP,...o.pal},scale:1,opt:{}};}
  for(const al of o.alias||[])for(const ex of o.exprs){const s=ex==='normal'?'':'_'+ex;if(D.portraits[id+s])D.portraits[al+s]=D.portraits[id+s];}}
const EX=['normal','smile','angry','surprise','sad','serious'];
/* Mirka */
faces('mirka',{exprs:[...EX,'smug','teary','pout','laugh'],
  pal:{c:'#d8304c',C:'#9c1c44',g:'#ffe680',G:'#d89a30',h:'#e6e6f8',H:'#b4b2e0',I:'#8a86c4',J:'#fbfaff',a:'#4e4268',A:'#8a7aa8',K:'#2c2240',
    E:'#ffcc3a',e:'#c4701a',L:'#4a1a3a',l:'#c08a7a',f:'#ffffff'},
  back:p=>{p.ell(21.5,20,15,15,'H');p.poly([[6,20],[37,20],[40,43],[3,43]],'H');p.on('H',q=>q.rect(0,24,43,19,'I'));p.ell(21.5,19,14,14,'h');},
  collar:p=>{p.poly([[15,34],[21.5,40],[28,34]],'K');p.ell(21.5,35,2.5,2,'g');p.set(21,35,'G').set(22,35,'G');},
  head:p=>{},
  front:(p,ex)=>{p.ell(21.5,11,13,8,'h');p.rect(8,10,28,4,'h');
    for(const x of [9,13,17,21,25,29,33])p.poly([[x-2,12],[x+3,12],[x+(x<21?0:1),17+((x*5)%3)]],'h');
    p.poly([[8,12],[11,12],[9,30]],'h');p.poly([[35,12],[32,12],[34,30]],'h');
    p.on('h',q=>{q.ell(16,8,6,2.2,'J');q.ell(30,13,4,5,'H');q.line(14,12,13,16,'H');q.line(25,12,26,16,'H');});
    // curled horns
    for(const fl of [0,1]){const X=x=>fl?42-x:x;p.curve([X(12),10],[X(3),9],[X(5),0],'K',5,2);p.curve([X(11),9],[X(4.5),8.5],[X(5.5),1],'a',2.6,1);p.set(X(5),5,'A').set(X(5),6,'A').set(X(6),3,'A');}
    if(ex!=='surprise'&&ex!=='laugh')p.set(23,31,'f').set(23,32,'f');else p.set(23,31,'f');}});
/* Honest */
faces('honest',{exprs:EX,noEyes:true,noMouth:true,
  pal:{s:'#f4ecd8',S:'#d8c8a8',c:'#44446e',C:'#262644',w:'#ffffff',r:'#e8344c',R:'#a01c3c',y:'#ffd860',Y:'#b08430',K:'#2a2038',g:'#9ff4ff',L:'#5a4a5a',B:'#fffaf0'},
  collar:p=>{p.poly([[16,34],[21.5,42],[27,34]],'w');p.poly([[17,34],[21,37],[17,39]],'r');p.poly([[26,34],[22,37],[26,39]],'r');p.rect(21,36,2,2,'R');},
  head:(p,ex)=>{p.ell(21.5,18,13,13,'s');p.rect(13,26,17,6,'s');p.ell(21.5,31,8,3,'s');p.ell(17,10,5,3,'B');
    p.on('s',q=>{q.ell(31,22,4,8,'S');});
    const y=ex==='surprise'?20:21;
    p.ell(15.5,y,4.2,4.4,'K');p.ell(27.5,y,4.2,4.4,'K');p.ring(15.5,y,5.6,5.8,'y',1.3);p.set(10,y+1,'Y').path([[11,y+5],[9,32],[11,40]],'Y');
    const glow=x=>{if(ex==='smile'){p.line(x-1.5,y,x+1.5,y,'g');p.set(x-2,y+1,'g').set(x+2,y+1,'g');}else if(ex==='angry'){p.rect(x-1,y,2,1,'r');p.line(x-4,y-5,x+3,y-3,'L');}
      else if(ex==='sad'){p.rect(x-1,y+1,2,1,'g');p.line(x-3,y-4,x+3,y-6,'L');}else if(ex==='serious')p.rect(x-1.5,y,3,1,'g');else if(ex==='surprise')p.set(x,y,'g');else{p.rect(x-1,y-1,2,2,'g');p.set(x-1,y-1,'w');}};
    glow(15.5);glow(27.5);
    p.poly([[20,26],[23,26],[21.5,28.5]],'K');
    for(let x=15;x<29;x+=2)p.rect(x,30,1,ex==='surprise'?3:2,'L');if(ex==='surprise')p.rect(16,33,11,1,'K');}});
/* Shiori (eyes under the helm brim; `front` shows them) */
faces('shiori',{exprs:[...EX,'front'],noEyes:true,mouthY:31,
  pal:{c:'#f0dfb4',C:'#c8a77c',h:'#e8b468',H:'#bc7a44',J:'#fff0b8',d:'#6e3a34',w:'#fff6dc',F:'#d8b88c',x:'#3a3050',X:'#a06a6a',r:'#e0344c',R:'#ff7484',E:'#5a4a7a',e:'#2a2040',L:'#3a2030',l:'#a87070',n:'#7a5848'},
  collar:p=>{p.poly([[14,34],[21.5,38],[29,34],[29,36],[21.5,40],[14,36]],'C');p.path([[31,36],[36,31],[40,28],[42,22]],'r',3);p.path([[33,35],[38,31]],'R');},
  head:(p,ex)=>{p.rect(9,18,4,10,'x');p.rect(30,18,4,10,'x');
    p.ell(21.5,12,15,11,'h');p.rect(6,12,31,4,'h');p.on('h',q=>{q.ell(15,7,6,3,'J');q.ell(31,11,5,6,'H');q.line(21,2,21,15,'H');});
    p.rect(4,15,35,3,'w');p.rect(4,18,35,2,'F');for(const x of [8,16,27,35])p.set(x,16,'F');
    p.rect(11,20,21,ex==='front'?3:5,'X');p.rect(11,20,21,1,'d');
    if(ex==='front'){p.stamp(EY.serious.slice(2),12,21);p.stamp(EY.serious.slice(2),24,21,null,true);}
    else{p.rect(15,23,2,1,'E');p.rect(27,23,2,1,'E');}
    p.rect(12,27,3,1,'b').rect(29,27,3,1,'b');
    if(ex==='angry'){p.line(13,21,18,23,'e');p.line(30,21,25,23,'e');}
    if(ex==='sad')p.rect(11,25,21,1,'X');
    if(ex==='smile'){p.set(15,23,'X').set(16,22,'E').set(28,22,'E').set(27,23,'X');}}});
for(const id of ['shiori','mirka','honest']){const SUF=['','_smile','_angry','_surprise','_sad','_serious','_front','_smug','_teary','_pout','_laugh'];
  const al={shiori:['shiori_noribbon','shiori_gold','shiori_hero','shiori_white','shiori_gold_white','shiori_hero_white','shiori_noribbon_white'],
    mirka:['mirka_disguise','mirka_half','mirka_star','mirka_laugh','mirka_white','mirka_disguise_white','mirka_star_white','mirka_laugh_white'],
    honest:['honest_tea','honest_rattle','honest_white','honest_tea_white','honest_rattle_white']}[id];
  for(const a of al)for(const s of SUF)if(D.portraits[id+s]&&D.portraits[a+s])D.portraits[a+s]=D.portraits[id+s];}
})();
