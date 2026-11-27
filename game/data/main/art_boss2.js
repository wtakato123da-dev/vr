/* art_boss2.js — bosses B11–B17 and optional bosses X01–X04 (monster sprite ids, see ASSET_IDS.md). Face RIGHT.
   Also registers battle backgrounds used by the late bosses. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,A=G.art2,R=A.R,T=A.tone;
const BASE={k:'#1a1024',z:'#ffffff',w:'#fffaf0'};
const eye=(p,x,y,c='k',hi='z')=>{p.rect(x,y,2,2,c).set(x+1,y,hi);};
const big=(rows,n=2)=>{const out=[];for(const r of rows){const m=[...r.padEnd(16,'.')].reverse().map(c=>c.repeat(n)).join('');for(let i=0;i<n;i++)out.push(m);}return out;};
const SK={1:'#ffe6c4',2:'#f4c090',3:'#d08a60',4:'#8e5040',k:'#1c1428',z:'#ffffff'};

/* ---------------- B11 Botsugon: three scrapped designs of the same size ---------------- */
A.mon('b11_a',112,112,{...BASE,a:R('#5a9a6a'),A:T('a',1),w:R('#3a6a5a'),h:R('#f0e0b0'),y:'#ffe040',m:'#3a0a14',l:'#6a6a7a'},p=>{
  p.poly([[40,40],[8,4],[24,30],[0,26],[30,50]],'w');p.poly([[64,36],[90,4],[82,30],[104,22],[76,52]],'w');
  p.ell(50,66,30,22,'a');p.ell(52,74,18,12,'h');p.ell(84,40,14,12,'a');p.ell(98,46,10,7,'a');p.poly([[78,30],[74,14],[84,28]],'h');
  eye(p,86,36,'y','k');p.path([[92,52],[108,50]],'m');p.rect(30,84,12,24,'a').rect(60,84,12,24,'a');p.path([[22,66],[6,80],[2,72]],'a',6);
  p.on('a',q=>q.stripes('a','A',6,'d'));p.line(4,100,40,92,'l');p.text('A',4,104,'l');
},{r:8});
A.mon('b11_b',112,112,{...BASE,a:R('#fafaf4'),A:T('a',1),o:R('#ffa030'),y:'#3a2a1a',m:'#c03010',l:'#6a6a7a'},p=>{
  p.ell(48,70,32,26,'a');p.path([[64,50],[76,26],[80,14]],'a',12);p.ell(84,14,10,9,'a');p.poly([[92,12],[111,16],[92,22]],'o');eye(p,86,10,'y','z');
  p.poly([[20,60],[2,50],[10,72]],'a');p.on('a',q=>q.stripes('a','A',5,'d'));p.ell(40,64,16,10,'A');
  p.path([[40,94],[38,106]],'o',3).path([[60,94],[62,106]],'o',3);p.rect(32,106,12,4,'o').rect(56,106,12,4,'o');p.text('B',4,104,'l');
},{r:8});
A.mon('b11_c',112,112,{...BASE,a:R('#a8b0c8'),A:T('a',1),r:R('#e84a3a'),y:'#40f0ff',d:'#2a2a3a',g:R('#ffd040'),l:'#6a6a7a'},p=>{
  p.rect(28,36,52,46,'a');p.rect(34,10,40,26,'a');p.rect(40,18,28,10,'d');p.rect(44,20,6,5,'y').rect(58,20,6,5,'y');p.line(54,10,54,0,'d');p.ell(54,0,3,3,'r');
  p.rect(36,46,36,22,'r');p.ell(54,57,7,7,'g');p.rect(10,40,18,10,'a');p.rect(4,48,12,30,'a');p.rect(80,40,18,10,'a');p.rect(92,48,12,30,'a');
  p.ell(10,82,7,6,'g');p.ell(98,82,7,6,'g');p.rect(32,82,16,26,'a').rect(60,82,16,26,'a');p.rect(28,104,24,6,'d').rect(56,104,24,6,'d');
  p.on('a',q=>q.stripes('a','A',4,'h'));p.text('C',4,104,'l');
},{r:6});

/* ---------------- B12 save-data legion: giant built from stacked save windows ---------------- */
A.mon('b12',128,128,{...BASE,a:'#3048c0',b:'#1a2880',c:'#ffffff',g:'#a8b8ff',y:'#ffe060',r:'#ff3040'},p=>{
  const win=(x,y,w,h,n)=>{p.rect(x,y,w,h,'a');p.rect(x,y+h/2,w,h/2,'b');p.rect(x,y,w,1,'c').rect(x,y+h-1,w,1,'g').rect(x,y,1,h,'c').rect(x+w-1,y,1,h,'g');p.text('SAVE',x+3,y+3,'c');p.text(String(n).padStart(2,'0'),x+w-11,y+3,'y');};
  const blocks=[[44,4,40,22],[36,26,56,22],[20,48,40,22],[66,48,42,22],[4,40,16,30],[108,40,18,30],[30,70,68,22],[26,92,30,24],[72,92,30,24],[20,114,40,14],[68,114,40,14]];
  blocks.forEach(([x,y,w,h],i)=>win(x,y,w,h,i+1));
  p.rect(54,12,6,4,'r').rect(68,12,6,4,'r');
},{r:3});

/* ---------------- B13 curtain-fall: crimson stage curtain monster, tassels for arms ---------------- */
A.mon('b13',136,112,{...BASE,a:R('#c01830'),A:T('a',1),B:T('a',2),g:R('#ffd040'),G:T('g',1),y:'#ffe880',d:'#1a0408'},p=>{
  p.poly([[20,8],[116,8],[124,108],[12,108]],'a');for(let x=24;x<116;x+=10)p.on('a',q=>q.line(x,12,x+((x/10)%2?4:-4),106,'A'));
  p.rect(14,0,108,14,'a');p.on('a',q=>q.rect(14,0,108,4,'B'));for(let x=16;x<120;x+=12)p.ell(x+5,14,6,4,'g');p.rect(14,10,108,2,'g');
  p.poly([[50,40],[60,34],[62,46]],'d');p.poly([[86,40],[76,34],[74,46]],'d');p.rect(54,40,4,3,'y').rect(78,40,4,3,'y');
  p.poly([[52,62],[84,62],[78,78],[58,78]],'d');for(let x=56;x<82;x+=4)p.set(x,62,'z');
  p.path([[16,40],[4,70],[10,94]],'g',4);p.ell(10,98,6,8,'g');p.path([[120,40],[132,70],[126,94]],'g',4);p.ell(126,98,6,8,'g');
  p.on('g',q=>q.stripes('g','G',3,'h'));
},{r:8});

/* ---------------- B14 princess knight (boss-size) ---------------- */
{const s=D.sprites.lisette;D.monsters.b14={rows:big(s.S),pal:{...SK,...s.pal},opt:{ol:true}};}

/* ---------------- B16 Spoiler beast: huge mouth, tongue shaped like a speech balloon, script-page eyes ---------------- */
A.mon('b16',112,112,{...BASE,a:R('#6a4a9a'),A:T('a',1),m:'#2a0818',t:R('#ff7a9a'),s:'#fffaf0',l:'#3a3a4a',y:'#ffe040'},p=>{
  p.ell(50,60,38,34,'a');p.speckle('a','A',.1,9);p.poly([[26,30],[16,4],[38,24]],'a').poly([[60,24],[70,0],[74,28]],'a');
  p.rect(30,28,16,20,'s').rect(56,28,16,20,'s');for(let y=32;y<46;y+=3){p.line(32,y,44,y,'l');p.line(58,y,70,y,'l');}p.rect(36,38,4,4,'k').rect(62,38,4,4,'k');
  p.ell(58,74,30,14,'m');for(let x=32;x<88;x+=5){p.poly([[x,62],[x+2,68],[x+4,62]],'z');p.poly([[x,86],[x+2,80],[x+4,86]],'z');}
  p.ell(94,82,16,12,'t');p.poly([[80,86],[72,96],[86,90]],'t');p.ell(94,82,12,8,'s');p.text('...!',84,79,'l');
  p.rect(22,92,14,18,'a').rect(66,92,14,18,'a');
},{r:8});

/* ---------------- B17a the narrator: giant book, quill, white mask ---------------- */
A.mon('b17a',128,120,{...BASE,b:R('#7a3a2a'),B:T('b',1),p:R('#fffaf0'),P:T('p',1),g:R('#ffd040'),m:R('#ffffff'),M:T('m',1),q:R('#e8e8f8'),l:'#3a3a4a',r:'#c02030'},p=>{
  p.poly([[6,40],[64,50],[122,40],[122,112],[64,118],[6,112]],'b');p.on('b',q=>q.stripes('b','B',8,'v'));
  p.poly([[10,44],[62,52],[62,112],[10,108]],'p');p.poly([[66,52],[118,44],[118,108],[66,112]],'p');p.on('p',q=>{for(let y=58;y<106;y+=4){q.line(14,y-4+((y*3)%5),58,y,'l');q.line(70,y,114,y-4,'l');}});
  p.rect(62,50,4,66,'g');
  p.ell(64,22,20,22,'m');p.on('m',q=>q.rect(44,30,40,2,'M'));p.poly([[50,18],[58,14],[60,22],[52,24]],'k');p.poly([[78,18],[70,14],[68,22],[76,24]],'k');
  p.path([[56,34],[64,38],[72,34]],'l');p.ell(64,2,6,2,'g');
  p.path([[104,6],[116,0],[124,4],[110,30],[98,46]],'q',5);p.line(98,46,94,54,'l',2);p.on('q',q=>q.stripes('q','l',4,'d'));p.set(93,55,'r');
},{r:9});

/* ---------------- B17b end roll: glowing line in the middle of the scrolling credits (bg 'endroll') ---------------- */
A.mon('b17b',120,24,{...BASE,g:'#fff6c0',a:'#ffffff',y:'#ffe060'},p=>{
  p.ell(60,12,60,11,'g');p.rect(6,10,108,4,'a');p.text('THE END',36,3,'y');p.rect(20,18,80,1,'y');
},{r:3});
D.bgs.endroll={draw(g,W,H){g.fillStyle='#05040c';g.fillRect(0,0,W,H);const r=A.rng(11);g.font='12px monospace';
  for(let y=8;y<H;y+=18){const n=3+Math.floor(r()*8);const x=W/2-n*10;g.fillStyle=y%54===8?'#ffe080':'#8a8aa8';for(let i=0;i<n;i++)g.fillRect(x+i*20+Math.floor(r()*4),y,12+Math.floor(r()*6),3);}
  g.fillStyle='rgba(255,240,180,0.08)';g.fillRect(0,H/2-20,W,40);}};
D.bgs.blank={draw(g,W,H){g.fillStyle='#f6f6fa';g.fillRect(0,0,W,H);g.strokeStyle='#c8c8d4';g.lineWidth=2;g.beginPath();g.moveTo(0,H*.62);g.lineTo(W,H*.58);g.stroke();
  g.strokeStyle='#e0e0ea';for(let x=0;x<W;x+=32){g.beginPath();g.moveTo(x,H*.62);g.lineTo(x-60,H);g.stroke();}}};
D.bgs.graph={draw(g,W,H){g.fillStyle='#fbfaf2';g.fillRect(0,0,W,H);g.fillStyle='#d8e4f0';for(let x=0;x<W;x+=16)g.fillRect(x,0,1,H);for(let y=0;y<H;y+=16)g.fillRect(0,y,W,1);
  g.fillStyle='#a8c0e0';for(let x=0;x<W;x+=80)g.fillRect(x,0,2,H);for(let y=0;y<H;y+=80)g.fillRect(0,y,W,2);g.fillStyle='#8a8a98';g.fillRect(0,H*.66,W,2);}};
D.bgs.theater={draw(g,W,H){g.fillStyle='#1a0810';g.fillRect(0,0,W,H);g.fillStyle='#8a1428';for(let x=0;x<W;x+=24){g.fillRect(x,0,18,H*.7);}g.fillStyle='#b01c34';for(let x=4;x<W;x+=24)g.fillRect(x,0,6,H*.7);
  g.fillStyle='#e0b040';g.fillRect(0,0,W,14);g.fillStyle='#6a4424';g.fillRect(0,H*.7,W,H*.3);g.fillStyle='#4a2e18';for(let y=H*.7;y<H;y+=12)g.fillRect(0,y,W,2);
  g.fillStyle='rgba(255,240,180,0.12)';g.beginPath();g.moveTo(W*.3,0);g.lineTo(W*.4,0);g.lineTo(W*.55,H);g.lineTo(W*.05,H);g.fill();}};

/* ---------------- B17c 完 — giant ink character whose brush-stroke tails move like tentacles; b17c_zoku = 続 ---------------- */
const STROKES={
 '完':[[[68,6],[76,22]],[[22,28],[24,46]],[[22,28],[116,28],[108,46]],[[44,58],[96,58]],[[16,80],[124,80]],[[56,80],[52,104],[22,130]],[[86,80],[86,118],[96,128],[124,128],[126,110]]],
 '続':[[[26,8],[12,34],[36,40]],[[40,24],[10,60],[42,54]],[[26,60],[26,130]],[[12,86],[4,106]],[[40,86],[48,102]],
   [[58,16],[130,16]],[[94,4],[94,34]],[[68,34],[122,34]],[[60,50],[60,64]],[[60,50],[132,50],[126,64]],[[80,68],[76,100],[54,126]],[[106,68],[106,120],[114,128],[134,128],[134,112]]],
};
function bigGlyph(p,ch,ink){for(const st of STROKES[ch])p.path(st,ink,[13,8]);}
A.mon('b17c',140,140,{...BASE,a:R('#5a4a74'),A:T('a',-1),r:'#ff3040',y:'#fff6c0'},p=>{
  bigGlyph(p,'完','a');p.on('a',q=>q.speckle('a','A',.06,4));
  p.curve([22,130],[6,136],[2,124],'a',6,1);p.curve([124,128],[138,132],[136,139],'a',6,1);p.curve([118,30],[134,20],[138,4],'a',5,1);p.curve([22,46],[10,56],[4,50],'a',4,1);
  p.ell(54,58,4,4,'r');p.ell(84,58,4,4,'r');p.set(53,57,'y').set(83,57,'y');
},{r:6});
A.mon('b17c_zoku',140,140,{...BASE,a:R('#d82838'),A:T('a',-1),y:'#fff6c0'},p=>{bigGlyph(p,'続','a');p.on('a',q=>q.speckle('a','A',.06,4));},{r:6});

/* ---------------- X01 golden otter / X02 diamond mole / X03 queen of mist ---------------- */
A.mon('x01',48,48,{...BASE,a:R('#ffd040'),A:T('a',-1),r:R('#3a7ad8'),s:'#fffbe0',m:'#6a4a10'},p=>{
  p.ell(22,30,10,13,'a');p.ell(19,33,6,8,'A');p.ell(26,15,9,8,'a');p.rect(18,9,17,4,'r');p.line(19,12,12,16,'r',2);
  eye(p,27,14,'m','z');eye(p,32,14,'m','z');p.set(35,18,'m');p.path([[30,20],[36,20]],'z');
  p.path([[14,40],[6,46],[2,40]],'a',4);p.rect(16,42,4,5,'a').rect(26,42,4,5,'a');[[6,6],[40,4],[44,30],[4,26]].forEach(([x,y])=>p.set(x,y,'s').set(x+1,y,'s').set(x,y+1,'s'));
},{r:6});
A.mon('x02',96,80,{...BASE,a:R('#6a5a7a'),A:T('a',1),d:R('#bff4ff'),D:T('d',-1),n:R('#ffa0b0'),y:'#ffd040'},p=>{
  p.ell(44,52,36,22,'a');p.ell(76,52,14,12,'a');p.ell(88,54,5,4,'n');p.set(74,48,'k');p.speckle('a','A',.1,6);
  for(let i=0;i<6;i++){const x=16+i*10,y=30-(i%2)*6;p.poly([[x,y+8],[x+4,y-6],[x+8,y+8]],'d');}
  p.on('d',q=>q.stripes('d','D',3,'d'));p.poly([[70,64],[80,64],[86,76],[66,76]],'d');p.poly([[20,64],[30,64],[34,76],[14,76]],'d');
},{r:7});
A.mon('x03',96,96,{...BASE,a:R('#c8d8f0'),A:T('a',-1),h:R('#e8f0ff'),c:R('#a8c8ff'),y:'#7ad8ff',m:'#6a7aa0',g:'#fff6d0'},p=>{
  p.ell(48,22,10,12,'a');p.poly([[34,18],[48,4],[62,18],[66,50],[56,38],[40,38],[28,54]],'h');
  for(let i=0;i<5;i++)p.poly([[36+i*6,10],[39+i*6,-2],[42+i*6,10]],'c');
  p.poly([[36,34],[60,34],[74,84],[60,94],[46,88],[30,96],[20,84]],'a');p.on('a',q=>q.stripes('a','A',4,'d'));
  p.curve([58,40],[80,44],[92,30],'a',5,1);p.curve([38,40],[16,52],[4,44],'a',5,1);
  p.set(50,20,'y').set(55,20,'y');p.set(52,25,'m').set(53,25,'m');[[10,10],[86,12],[8,70],[88,76]].forEach(([x,y])=>p.ell(x,y,5,3,'h'));
},{r:8});

/* ---------------- X04 the earliest draft of Valgold: pencil underdrawing with red memo notes; 4 forms (parts added) ---------------- */
const X4={...BASE,a:'#fbfaf2',b:'#c8c8cc',l:'#5a5a68',L:'#9a9aa8',r:'#e02030',e:'#ff3030',g:'#d8d8d0'};
function draft(p,stage){
  p.on('.',q=>q.rect(0,0,150,130,'.'));
  const pen=(pts,w=1)=>p.path(pts,'l',w);
  // torso & helm sketch
  p.poly([[44,40],[106,40],[112,92],[38,92]],'a');pen([[44,40],[106,40],[112,92],[38,92],[44,40]]);
  p.ell(75,24,17,17,'a');p.ring(75,24,17,17,'l',1);pen([[58,18],[92,18]]);pen([[60,26],[90,26]]);p.rect(64,22,6,2,'e').rect(80,22,6,2,'e');
  pen([[75,7],[75,41]]);pen([[58,24],[92,24]]);
  pen([[60,92],[56,124]],2);pen([[90,92],[94,124]],2);pen([[46,124],[66,124]]);pen([[84,124],[104,124]]);
  if(stage>=2){p.ell(38,46,18,12,'a');p.ring(38,46,18,12,'l',1);p.ell(112,46,18,12,'a');p.ring(112,46,18,12,'l',1);pen([[22,54],[16,86],[28,90]],2);pen([[128,54],[134,86],[122,90]],2);}
  if(stage>=3){for(let i=0;i<5;i++){pen([[10+i*5,40],[10+i*5,12+i*3]]);pen([[118+i*5,40],[118+i*5,24-i*3]]);}pen([[58,8],[62,-2],[68,6],[75,-4],[82,6],[88,-2],[92,8]]);}
  if(stage>=4){pen([[136,20],[136,120]],3);pen([[126,84],[146,84]],2);p.ell(75,60,12,12,'b');p.ring(75,60,12,12,'r',1);
    p.text('MAX',2,104,'r');}
  // hatching + red memo notes
  p.on('a',q=>q.stripes('a','g',4,'d'));
  p.text('NG',4,4,'r');A.kanji(p,'没',4,12,'r');A.kanji(p,'強',130,4,'r');p.ring(134,7,7,6,'r',1);
  pen([[2,124],[30,118]]);p.text(['','I','II','III','IV'][stage],70,108,'L');
}
for(let s=1;s<=4;s++)A.mon('x04_'+s,150,130,X4,p=>draft(p,s),{r:3});
D.monsters.x04=D.monsters.x04_1;
/* aliases matching the database's boss ids (enemy sprite = enemy id) */
for(const[a,b]of[['b03b','b03_akaji'],['b04','b04_bertrand'],['b04b','b04_hammer'],['b08','b08_r'],['b08b','b08_l'],['b11','b11_a']])if(!D.monsters[a])D.monsters[a]=D.monsters[b];
})();
