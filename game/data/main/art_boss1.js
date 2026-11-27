/* art_boss1.js — bosses B01–B10b (monster sprite ids, see ASSET_IDS.md). Large, face RIGHT. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,A=G.art2,R=A.R,T=A.tone;
const BASE={k:'#1a1024',z:'#ffffff',w:'#fffaf0'};
const eye=(p,x,y,c='k',hi='z')=>{p.rect(x,y,2,2,c).set(x+1,y,hi);};
/* character sprites -> boss-size: side view mirrored to face right, every pixel doubled */
const big=(rows,n=2)=>{const out=[];for(const r of rows){const m=[...r.padEnd(16,'.')].reverse().map(c=>c.repeat(n)).join('');for(let i=0;i<n;i++)out.push(m);}return out;};
const SK={1:'#ffe6c4',2:'#f4c090',3:'#d08a60',4:'#8e5040',k:'#1c1428',z:'#ffffff'};
const heroBoss=(id,spr,extra)=>{const s=D.sprites[spr];let rows=big(s.S);if(extra){const p=A.Pix.from(rows);extra(p);rows=p.rows();}D.monsters[id]={rows,pal:{...SK,...s.pal},opt:{ol:true},scale:2};};
const npcRows=(spr)=>{const s=D.sprites[spr];return[...D.npcHeads[s.head].S,...D.npcBodies[s.body].S];};

/* ---------------- B01 dark demon lord VALGOLD: black-gold colossal armour, crowned helm, red eyes,
   pipe-organ horns on the shoulders. Crack stages b01_c1..c3, b01_broken (shell open). ---------------- */
const VAL_PAL={...BASE,a:R('#4a4260'),A:T('a',1),B:T('a',2),g:R('#f0c040'),G:T('g',1),p:R('#c8b070'),r:'#ff2a2a',o:'#ffd0a0',c:R('#9a1a30'),
  d:'#0c0814',v:R('#2a2440'),x:'#fff6c0',m:R('#5a2a6a')};
function valgold(p,crack){
  // cape behind
  p.poly([[20,40],[100,36],[124,120],[110,126],[96,118],[80,126],[60,118],[40,126],[24,118],[10,124]],'c');
  // organ-pipe pauldrons
  for(let i=0;i<6;i++){p.rect(8+i*5,10+i*3,4,34-i*3,'g');p.ell(10+i*5,10+i*3,2,2,'d');}
  for(let i=0;i<6;i++){p.rect(94+i*5,22-i*3,4,22+i*3,'g');p.ell(96+i*5,22-i*3,2,2,'d');}
  p.ell(28,46,20,14,'a');p.ell(100,46,20,14,'a');p.on('a',q=>q.ring(28,46,20,14,'G',2).ring(100,46,20,14,'G',2));
  // torso
  p.poly([[34,40],[94,40],[100,90],[28,90]],'a');p.on('a',q=>{q.line(64,42,64,88,'A');q.ring(64,62,14,14,'g',2);});
  p.ell(64,62,7,7,'c');p.ell(62,60,2,2,'x');
  p.rect(28,88,72,8,'g');p.rect(60,86,8,12,'p');
  // tassets & legs
  p.poly([[30,96],[62,96],[58,118],[34,118]],'a');p.poly([[66,96],[98,96],[94,118],[70,118]],'a');p.on('a',q=>q.stripes('a','A',5,'h'));
  p.rect(36,116,20,12,'v').rect(72,116,20,12,'v');p.rect(30,124,30,4,'a').rect(68,124,30,4,'a');
  // arms + gauntlets, greatsword planted
  p.poly([[8,56],[26,52],[30,80],[14,86]],'a');p.ell(18,90,8,7,'a');p.poly([[102,52],[120,56],[116,86],[100,80]],'a');p.ell(112,90,8,7,'a');
  p.rect(118,20,6,100,'p');p.rect(116,16,10,4,'g');p.rect(110,84,22,5,'g');p.poly([[118,120],[124,120],[121,128]],'p');
  // helm with crown
  p.ell(64,26,17,17,'a');p.poly([[46,14],[50,0],[56,10],[64,-2],[72,10],[78,0],[82,14]],'g');p.on('g',q=>q.speckle('g','G',.1,2));
  p.ell(64,6,2,2,'c');p.rect(48,24,32,8,'d');p.rect(54,26,6,3,'r').rect(68,26,6,3,'r');p.set(56,26,'o').set(70,26,'o');
  p.rect(60,32,8,10,'B');p.poly([[46,30],[36,36],[46,38]],'g').poly([[82,30],[92,36],[82,38]],'g');
  if(crack>=1){p.path([[58,44],[62,54],[56,62],[60,72]],'d',1);p.path([[62,54],[70,58]],'d');}
  if(crack>=2){p.path([[70,12],[66,22],[72,30]],'d');p.path([[30,40],[38,52],[34,62]],'d');p.path([[90,60],[96,74],[92,84]],'d');}
  if(crack>=3){p.path([[44,70],[56,80],[50,92]],'d');p.path([[80,66],[74,80],[82,92]],'d');p.ell(64,62,10,10,'x');p.speckle('a','x',.02,5);}
}
A.mon('b01',136,130,VAL_PAL,p=>valgold(p,0),{r:9});
A.mon('b01_c1',136,130,VAL_PAL,p=>valgold(p,1),{r:9});
A.mon('b01_c2',136,130,VAL_PAL,p=>valgold(p,2),{r:9});
A.mon('b01_c3',136,130,VAL_PAL,p=>valgold(p,3),{r:9});
const GK='αβγδεζηθικλμνξοπρστυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠ';
const MK={},MP={};{const mp={...SK,...D.sprites.mirka.pal};let i=0;for(const k in mp){MK[k]=GK[i];MP[GK[i]]=mp[k];i++;}}
A.mon('b01_broken',136,130,{...VAL_PAL,...MP},p=>{
  valgold(p,3);p.poly([[40,40],[88,40],[92,96],[36,96]],'d');p.rect(48,14,32,22,'d');
  // fragments
  [[20,110],[108,104],[30,20],[100,14]].forEach(([x,y])=>p.poly([[x,y],[x+8,y+2],[x+4,y+8]],'a'));
  // Mirka small inside (doubled pixels)
  const s=D.sprites.mirka;const rows=big(s.F,2);p.stamp(rows,48,48,MK);
},{r:9});

/* ---------------- B02 papier-mâché demon statue; red text crawling on its surface (b02_rage: more) ---------------- */
const STATUE={...BASE,a:R('#9a8a7a'),A:T('a',1),b:R('#c8a878'),r:'#e01c2c',y:'#ffe040',d:'#2a1a1a',m:R('#6a5a4a')};
function statue(p,n){
  p.rect(20,104,88,20,'m');p.rect(14,118,100,8,'m');
  p.poly([[34,40],[94,40],[100,104],[28,104]],'a');p.ell(64,28,22,20,'a');p.poly([[44,18],[30,0],[50,12]],'b').poly([[84,18],[98,0],[78,12]],'b');
  p.ell(20,56,14,12,'a');p.ell(108,56,14,12,'a');p.poly([[8,60],[30,62],[26,96],[10,96]],'a');p.poly([[98,62],[120,60],[118,96],[102,96]],'a');
  p.on('a',q=>q.stripes('a','A',7,'d'));p.rect(52,24,8,6,'d').rect(70,24,8,6,'d');p.set(55,26,'y').set(73,26,'y');p.rect(54,38,22,4,'d');
  p.poly([[40,70],[60,50],[50,80]],'b');p.line(40,60,80,100,'m');p.line(30,80,50,100,'m');
  const r=A.rng(7);for(let i=0;i<n;i++){const x=20+Math.floor(r()*88),y=10+Math.floor(r()*96);p.on('aAb',q=>q.rect(x,y,1+Math.floor(r()*3),1,'r').rect(x+4,y,2,1,'r').set(x+2,y+1,'r'));}
}
A.mon('b02',128,128,STATUE,p=>statue(p,40),{r:8});
A.mon('b02_rage',128,128,{...STATUE,y:'#ff3030'},p=>statue(p,150),{r:8});

/* ---------------- B03 dressing-room toad boss on a cushion with a long pipe; b03_akaji = red imp splitting off ---------------- */
A.mon('b03',128,96,{...BASE,a:R('#8a7a4a'),A:T('a',1),b:R('#e8d8a0'),c:R('#c84a6a'),C:T('c',1),g:R('#ffd040'),p:R('#5a3a20'),y:'#ffe040',m:'#3a0a14',s:'#d8d8e0'},p=>{
  p.ell(60,84,50,10,'c');p.on('c',q=>q.stripes('c','C',6,'v'));p.ell(10,80,5,5,'g').ell(110,80,5,5,'g');
  p.ell(58,58,40,26,'a');p.ell(62,66,26,16,'b');p.ell(84,32,20,15,'a');p.ell(74,22,7,7,'a');p.ell(94,20,7,7,'a');
  eye(p,74,20,'y','k');eye(p,94,18,'y','k');p.rect(75,21,2,1,'k');p.path([[72,42],[90,44],[104,38]],'m');
  p.speckle('a','A',.12,4);p.ell(28,76,10,6,'a');p.ell(92,76,10,6,'a');
  p.path([[100,40],[118,34],[124,20]],'p',2);p.rect(121,14,6,6,'g');[[122,8],[124,4],[121,1]].forEach(([x,y])=>p.ell(x,y,2,1.5,'s'));
  p.ell(30,40,7,6,'c');p.set(28,38,'y').set(32,38,'y');
},{r:8});
A.mon('b03_akaji',32,32,{...BASE,a:R('#f03040'),A:T('a',1),y:'#ffe040',m:'#3a0010'},p=>{
  p.ell(16,20,8,8,'a');p.ell(16,10,7,6,'a');p.poly([[11,6],[8,0],[14,5]],'a').poly([[20,5],[24,0],[22,7]],'a');
  eye(p,15,9,'y','k');eye(p,19,9,'y','k');p.path([[14,14],[21,14]],'m');p.path([[8,22],[2,18]],'a',2);p.path([[24,22],[30,16]],'a',2);
  p.rect(11,27,3,4,'a').rect(18,27,3,4,'a');p.path([[6,26],[1,30]],'a');
},{r:5});

/* ---------------- B04 Bertrand (48) + Hammer No.1 (96): wooden machine with a huge mallet and chimney ---------------- */
{const s=D.sprites.bertrand;const rows=big(npcRows('bertrand'));D.monsters.b04_bertrand={rows,pal:{...SK,...s.pal},opt:{ol:true}};}
A.mon('b04_hammer',96,96,{...BASE,a:R('#b07a40'),A:T('a',1),m:R('#6a6a7a'),c:R('#8a5a30'),y:'#ffe060',r:'#ff6020',s:'#c8c8d0',g:R('#e0b040')},p=>{
  p.rect(14,12,8,20,'m');[[16,8],[14,4],[18,0]].forEach(([x,y])=>p.ell(x,y,3,2,'s'));
  p.rect(10,30,56,40,'a');p.on('a',q=>q.stripes('a','A',6,'v').rect(10,48,56,2,'A'));
  p.ell(30,44,6,6,'g');p.ell(30,44,3,3,'r');p.ell(50,44,6,6,'g');p.ell(50,44,3,3,'r');
  p.rect(8,70,60,6,'c');[[16,84],[38,84],[60,84]].forEach(([x,y])=>{p.ell(x,y,9,9,'m');p.ell(x,y,4,4,'c');});
  p.path([[60,40],[76,30],[82,14]],'c',4);p.rect(70,0,26,16,'m');p.rect(70,4,26,3,'s');p.rect(80,0,6,16,'g');
},{r:7});

/* ---------------- B05 king of the gutter rats on a heap of newspapers ---------------- */
A.mon('b05',96,96,{...BASE,a:R('#8a8098'),A:T('a',-1),n:R('#f0ecdc'),N:T('n',1),p:R('#f0a0b0'),c:R('#c83a3a'),y:'#ffe040',l:'#4a4a5a'},p=>{
  p.poly([[4,94],[10,70],[30,64],[60,66],[88,72],[94,94]],'n');p.on('n',q=>{for(let y=66;y<96;y+=3)q.line(0,y,95,y,'N');});
  p.poly([[20,40],[70,36],[80,80],[14,80]],'c');
  p.ell(46,50,22,20,'a');p.ell(48,56,12,12,'A');p.ell(64,28,14,12,'a');p.ell(78,32,3,3,'p');p.ell(58,16,5,5,'p');p.ell(70,14,4,4,'p');
  eye(p,68,24,'y','k');p.rect(74,36,4,4,'z');p.path([[74,34],[86,30]],'l');p.path([[74,36],[86,38]],'l');
  p.poly([[54,16],[56,2],[62,10],[66,0],[70,10],[76,2],[76,16]],'n');p.on('n',q=>q.stripes('n','N',2,'h'));
  p.path([[26,60],[8,66],[4,58]],'p',3);p.ell(72,56,5,4,'a');p.line(74,56,92,30,'n',2);
},{r:7});

/* ---------------- B06 the stand-in demon lord: cheap copy of Valgold, cardboard seams ---------------- */
A.mon('b06',96,96,{...BASE,a:R('#4a4a58'),A:T('a',1),g:R('#c8a060'),c:R('#c8a070'),r:'#ff6040',d:'#16121e',t:'#a07040'},p=>{
  p.poly([[16,30],[80,30],[88,92],[8,92]],'c');
  p.ell(22,36,14,10,'a');p.ell(74,36,14,10,'a');p.poly([[26,30],[70,30],[74,74],[22,74]],'a');
  p.line(48,30,48,74,'t');p.line(26,52,72,52,'t');p.line(22,36,36,30,'t');[[30,40],[60,60],[40,66]].forEach(([x,y])=>p.rect(x,y,6,1,'t'));
  p.rect(26,74,44,6,'g');p.rect(28,80,14,14,'a').rect(54,80,14,14,'a');
  p.ell(48,18,13,13,'a');p.poly([[36,10],[38,0],[44,8],[48,-2],[52,8],[58,0],[60,10]],'g');p.rect(38,16,20,6,'d');p.rect(41,18,4,2,'r').rect(51,18,4,2,'r');
  p.ell(8,58,6,6,'a');p.ell(88,58,6,6,'a');p.line(88,58,94,20,'g',3);
},{r:7});

/* ---------------- B07 / B15 the summoned hero (b15_broken = worn, no cape) ---------------- */
heroBoss('b07','kaito');D.monsters.b15=D.monsters.b07;
heroBoss('b15_broken','kaito_worn');

/* ---------------- B08 bookend statues (right / left, symmetric) ---------------- */
function bookend(p,flip){
  p.rect(8,80,72,14,'a');p.rect(54,10,26,72,'a');p.on('a',q=>q.stripes('a','A',8,'h'));
  [[10,30,10,'r'],[22,26,9,'b'],[33,34,8,'g']].forEach(([x,y,w,c])=>{p.rect(x,y,w,50,c);p.rect(x,y+6,w,2,'y');p.rect(x,y+40,w,2,'y');});
  p.ell(67,30,10,10,'s');p.rect(61,28,3,3,'e').rect(70,28,3,3,'e');p.rect(63,36,8,2,'d');p.poly([[58,22],[62,12],[66,22]],'s');p.poly([[70,22],[74,12],[78,22]],'s');
  if(flip)p.flipX();
}
const BE={...BASE,a:R('#a8a8b8'),A:T('a',1),s:R('#8a8a9a'),r:R('#c84a4a'),b:R('#4a6ac8'),g:R('#4a9a5a'),y:'#ffe080',e:'#ff4040',d:'#2a2a34'};
A.mon('b08_r',88,96,BE,p=>bookend(p,false),{r:7});
A.mon('b08_l',88,96,BE,p=>bookend(p,true),{r:7});

/* ---------------- B09 Garon (rewritten, red letters) ---------------- */
{const s=D.sprites.garon_red;const p=A.Pix.from(big(npcRows('garon_red')));
 p.line(3,10,3,40,'R').line(29,6,29,36,'R');[[2,8],[30,4],[4,42],[28,40]].forEach(([x,y])=>p.set(x,y,'R'));
 p.line(26,30,31,2,'b',2);
 D.monsters.b09={rows:p.rows(),pal:{...SK,...s.pal,R:'#ff3040'},opt:{ol:true}};}
/* ---------------- B10 Conqueror king (red eyes, aura of red letters) ---------------- */
{const s=D.sprites.king_red;const base=big(npcRows('king_red'));const p=new A.Pix(48,52);p.stamp(base,8,4);
 const r=A.rng(3);for(let i=0;i<40;i++){const x=Math.floor(r()*48),y=Math.floor(r()*52);if(p.get(x,y)==='.')p.rect(x,y,1+Math.floor(r()*2),1,'R');}
 D.monsters.b10={rows:p.rows(),pal:{...SK,...s.pal,R:'#ff3040'},opt:{ol:false}};}

/* ---------------- B10b the red-letter serpent (征服 / 従え) ---------------- */
A.mon('b10b',150,100,{...BASE,a:R('#d82030'),A:T('a',1),c:'#ffe0e0',y:'#ffe040',m:'#3a0008'},p=>{
  const pts=[];for(let i=0;i<=30;i++){const t=i/30;pts.push([8+t*112,70-Math.sin(t*Math.PI*2.2)*22-t*20]);}
  pts.forEach(([x,y],i)=>p.ell(x,y,7+i*.2,7+i*.2,'a'));
  pts.forEach(([x,y],i)=>{if(i%3===0)A.kanji(p,i%6?'征':'従',Math.round(x)-3,Math.round(y)-3,'c');});
  p.ell(128,30,16,13,'a');p.poly([[136,34],[150,40],[136,44]],'m');eye(p,128,22,'y','k');p.set(139,40,'z').set(143,41,'z');
  A.kanji(p,'従',118,30,'c');p.path([[144,44],[149,52],[146,54]],'y');
},{r:7});
})();
