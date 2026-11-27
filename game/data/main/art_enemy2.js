/* art_enemy2.js — normal enemies E22–E42 (monster sprite ids e22…e42). Face RIGHT. */
(()=>{
'use strict';
const G=window.GAME,A=G.art2,R=A.R,T=A.tone;
const BASE={k:'#1a1024',z:'#ffffff',w:'#fffaf0'};
const eye=(p,x,y,c='k',hi='z')=>{p.rect(x,y,2,2,c).set(x+1,y,hi);};

/* E22 gutter-rat soldier, newspaper helmet */
A.mon('e22',24,24,{...BASE,a:R('#8a8098'),A:T('a',-1),n:R('#f0ecdc'),N:T('n',1),p:R('#f0a0b0'),b:R('#a87040')},p=>{
  p.ell(10,15,7,6,'a');p.ell(17,12,4,4,'a');p.ell(21,13,1.5,1.5,'p');p.ell(15,7,2,2,'p');
  p.poly([[11,8],[17,2],[22,8]],'n');p.on('n',q=>q.stripes('n','N',2,'h'));eye(p,18,10);
  p.path([[3,18],[0,22],[2,23]],'p');p.rect(7,20,3,3,'a').rect(13,20,3,3,'a');p.line(16,16,22,22,'b');
},{r:4});

/* E23 sludge slime */
A.mon('e23',32,32,{...BASE,a:R('#8a7040'),A:T('a',1),g:R('#6a8a3a'),m:'#2a1a08'},p=>{
  p.ell(16,21,14,10,'a');p.poly([[6,14],[10,4],[14,12]],'a');p.rect(3,29,26,2,'a');p.speckle('a','A',.12,9);
  p.ell(9,24,3,2,'g');p.ell(23,26,2,1.5,'g');eye(p,15,17);eye(p,22,17);p.path([[16,23],[20,24],[24,22]],'m');
  p.rect(26,30,2,2,'a').rect(2,30,3,1,'g');
},{r:6});

/* E24 sewer crocodile */
A.mon('e24',64,40,{...BASE,a:R('#4a7a5a'),A:T('a',1),b:R('#c8c898'),y:'#ffe040',m:'#5a1018'},p=>{
  p.ell(26,24,20,9,'a');p.poly([[6,22],[0,20],[4,28],[12,30]],'a');
  p.poly([[40,18],[63,22],[63,26],[40,30]],'a');p.poly([[42,27],[63,26],[62,30],[42,32]],'b');
  for(let x=44;x<62;x+=3){p.set(x,26,'z');p.set(x+1,27,'z');}
  for(let x=10;x<44;x+=4)p.poly([[x,16],[x+2,12],[x+4,16]],'a');p.on('a',q=>q.checker('a','A',2));
  eye(p,44,17,'y','k');p.rect(14,30,5,8,'a').rect(32,30,5,8,'a');
},{r:5});

/* E25 ghost of a discarded script — crumpled paper spectre */
A.mon('e25',48,48,{...BASE,a:R('#f0ecdc'),A:T('a',1),l:'#7a7a8a',y:'#6af0ff'},p=>{
  p.poly([[14,6],[34,4],[40,16],[38,34],[44,44],[32,40],[26,47],[20,40],[8,44],[12,30],[8,16]],'a');
  p.on('a',q=>{q.line(14,8,30,20,'A');q.line(36,10,22,30,'A');q.line(12,28,34,36,'A');});
  for(let y=10;y<34;y+=4)p.on('aA',q=>q.line(16,y,34,y,'l'));
  p.ell(24,18,3,3,'k');p.ell(32,18,3,3,'k');p.set(25,17,'y').set(33,17,'y');p.ell(28,26,3,2,'k');
},{r:6});

/* E26 ink bat */
A.mon('e26',32,32,{...BASE,a:R('#2a3a7a'),A:T('a',-1),w:R('#1a2050'),y:'#ff5a5a',d:'#3a5ad8'},p=>{
  p.ell(16,15,6,6,'a');p.poly([[11,14],[0,6],[2,18],[6,16],[8,22]],'w').poly([[21,14],[32,6],[30,18],[26,16],[24,22]],'w');
  p.poly([[12,10],[13,5],[15,10]],'a').poly([[17,10],[19,5],[20,10]],'a');eye(p,14,13,'y','z');eye(p,19,13,'y','z');p.set(16,18,'z').set(18,18,'z');
  [[14,23],[15,26],[16,29],[19,24],[19,27]].forEach(([x,y])=>p.set(x,y,'d'));
},{r:5});

/* E27 ore crab with prose-crystals growing on its back */
A.mon('e27',48,40,{...BASE,a:R('#c8603a'),A:T('a',1),c:R('#8ae0ff'),C:T('c',-1),y:'#ffe040'},p=>{
  p.ell(22,26,15,8,'a');[[10,18,4,10],[16,14,4,12],[23,12,5,14],[30,15,4,11]].forEach(([x,y,w,h])=>p.poly([[x,y+h],[x+w/2,y],[x+w,y+h]],'c'));
  p.on('c',q=>q.line(18,14,16,24,'C').line(25,12,24,24,'C'));
  for(const x of[10,16,26,32])p.path([[x,32],[x-3,38],[x-5,39]],'a',2);
  p.ell(40,20,4,3,'a');p.ell(42,13,5,4,'a');p.poly([[42,13],[48,10],[46,15]],'_');p.rect(34,24,4,2,'a');
  p.line(33,23,32,17,'a');p.line(36,23,36,17,'a');eye(p,31,15,'k','z');eye(p,35,15,'k','z');
},{r:5});

/* E28 raw-ore golem */
A.mon('e28',64,64,{...BASE,a:R('#8a8098'),A:T('a',1),c:R('#c88ae8'),y:'#ffe040'},p=>{
  p.ell(32,30,17,15,'a');p.ell(32,12,9,8,'a');p.ell(14,28,7,9,'a');p.ell(50,28,7,9,'a');p.ell(12,44,7,6,'a');p.ell(52,44,7,6,'a');
  p.ell(24,52,8,9,'a');p.ell(42,52,8,9,'a');p.speckle('a','A',.15,11);
  [[26,24],[38,32],[20,40],[44,20]].forEach(([x,y])=>p.poly([[x,y+5],[x+2,y],[x+4,y+5]],'c'));
  p.rect(29,10,3,2,'y').rect(35,10,3,2,'y');
},{r:6});

/* E29 ink puddle with eyes and hands */
A.mon('e29',48,40,{...BASE,a:R('#24244a'),A:T('a',-1),y:'#fff080',h:'#5a5a9a'},p=>{
  p.ell(24,32,22,7,'a');p.ell(24,24,10,9,'a');p.ell(20,21,3,3,'A');
  p.ell(22,21,2.5,3,'y');p.ell(29,21,2.5,3,'y');p.set(23,22,'k').set(30,22,'k');
  p.path([[10,32],[6,22],[4,16]],'a',3);p.path([[38,32],[42,20],[44,14]],'a',3);
  [[2,14],[4,13],[6,14]].forEach(([x,y])=>p.line(x,y,x+1,y+3,'a'));[[42,12],[44,11],[46,12]].forEach(([x,y])=>p.line(x,y,x-1,y+3,'a'));
  p.speckle('a','h',.03,7);
},{r:6});

/* E30 whispering mushroom, hand over its mouth */
A.mon('e30',24,24,{...BASE,a:R('#e85a8a'),A:T('a',-1),s:R('#f4e8d0'),h:R('#f4c090')},p=>{
  p.ell(12,8,11,7,'a');p.rect(1,9,22,2,'a');[[6,5],[13,3],[17,7]].forEach(([x,y])=>p.ell(x,y,1.5,1.5,'z'));
  p.rect(7,11,10,11,'s');eye(p,10,13);eye(p,14,13);p.ell(15,17,3,2,'h');p.rect(6,22,12,2,'s');
},{r:4});

/* E31 rumour bird, tail feathers shaped like speech balloons */
A.mon('e31',32,32,{...BASE,a:R('#f0c040'),A:T('a',1),b:R('#ffffff'),r:R('#f07030'),y:'#3a2a1a'},p=>{
  p.ell(16,18,8,7,'a');p.ell(24,12,5,5,'a');p.poly([[28,12],[32,13],[28,15]],'r');eye(p,24,10,'k','z');
  p.ell(6,8,5,4,'b').ell(4,20,5,4,'b');p.poly([[8,11],[10,15],[6,11]],'b').poly([[7,18],[11,18],[8,16]],'b');
  p.text('!',5,6,'y');p.text('?',3,18,'y');p.ell(13,18,5,3,'A');p.rect(14,25,1,5,'r').rect(18,25,1,5,'r');
},{r:5});

/* E32 chattering tree with a huge mouth */
A.mon('e32',64,64,{...BASE,a:R('#8a5a34'),A:T('a',1),l:R('#4a9a4a'),L:T('l',1),m:'#2a0a10',t:'#ff7a8a',y:'#ffe040'},p=>{
  p.ell(32,14,26,13,'l');p.ell(14,18,10,8,'l');p.ell(50,18,10,8,'l');p.speckle('l','L',.2,4);
  p.poly([[20,24],[44,24],[46,56],[50,63],[14,63],[18,56]],'a');p.on('a',q=>q.stripes('a','A',4,'v'));
  p.path([[20,30],[6,26],[2,20]],'a',3);p.path([[44,32],[58,28],[62,22]],'a',3);
  p.ell(32,46,10,7,'m');p.ell(32,49,6,3,'t');for(let x=24;x<41;x+=3){p.set(x,40,'w');p.set(x+1,52,'w');}
  p.ell(26,32,3,2,'k');p.ell(38,32,3,2,'k');p.set(27,32,'y').set(39,32,'y');
},{r:6});

/* E33 bookmark sentry — soldier folded from paper */
A.mon('e33',32,32,{...BASE,a:R('#f4f0e4'),A:T('a',1),r:R('#e04050'),b:R('#a8a8b8')},p=>{
  p.poly([[10,2],[22,2],[16,-1]],'r');p.poly([[10,3],[22,3],[20,10],[12,10]],'a');eye(p,16,6);
  p.poly([[9,11],[23,11],[24,24],[8,24]],'a');p.on('a',q=>q.line(16,11,16,24,'A').line(9,11,16,18,'A'));
  p.rect(10,24,4,7,'a').rect(18,24,4,7,'a');p.line(24,14,24,30,'b');p.poly([[22,4],[26,4],[24,14]],'b');p.rect(13,12,6,2,'r');
},{r:4});

/* E34 bookmark-ribbon serpent */
A.mon('e34',48,48,{...BASE,a:R('#e83040'),A:T('a',1),y:'#ffe040',g:R('#ffd040')},p=>{
  p.curve([4,44],[20,20],[10,8],'a',3,3);p.curve([4,44],[36,46],[30,26],'a',3,3);
  p.path([[10,8],[26,6],[34,16],[30,26]],'a',4);p.ell(36,14,6,4,'a');p.poly([[40,12],[47,10],[44,15]],'a');
  p.set(37,12,'y').set(38,12,'k');p.path([[42,16],[46,19],[44,20],[47,22]],'g');
  p.rect(2,42,5,5,'g');p.on('a',q=>q.stripes('a','A',4,'d'));
},{r:3});

/* E35 index ghost wrapped in kana tabs */
A.mon('e35',48,48,{...BASE,a:R('#d8e0ff'),A:T('a',1),t1:'#e84a5a',b:R('#ff8a8a'),c:R('#8ad08a'),d:R('#8aa8ff'),e:R('#ffd860'),y:'#3a2a6a'},p=>{
  p.poly([[16,4],[32,4],[38,18],[40,40],[34,36],[28,46],[22,38],[14,44],[10,30],[10,16]],'a');p.on('a',q=>q.stripes('a','A',5,'d'));
  [['b',4,12],['c',4,20],['d',4,28],['e',38,16],['b',38,24]].forEach(([c,x,y])=>{p.rect(x,y,6,5,c);});
  p.ell(20,16,2.5,3,'y');p.ell(29,16,2.5,3,'y');p.ell(25,24,3,2,'y');
},{r:6});
delete G.def.monsters.e35.pal.t1;

/* E36 manuscript knight in parchment armour */
A.mon('e36',48,48,{...BASE,a:R('#e8d8b0'),A:T('a',1),c:R('#a87040'),r:'#a02030',b:R('#d0d4e4'),y:'#ffe040'},p=>{
  p.ell(24,9,7,7,'a');p.rect(19,9,12,2,'k');p.rect(20,4,2,4,'r');
  p.poly([[14,16],[34,16],[32,34],[16,34]],'a');p.on('a',q=>{for(let y=18;y<34;y+=3)q.line(17,y,31,y,'A');});
  p.rect(17,34,5,13,'a').rect(27,34,5,13,'a');p.ell(10,22,6,9,'c');p.on('c',q=>q.line(10,13,10,31,'r'));
  p.ell(37,22,3,3,'a');p.line(38,22,47,2,'b',2);p.rect(35,24,6,2,'y');
},{r:6});

/* E37 royal guard: blue & gold armour, spear */
A.mon('e37',32,32,{...BASE,a:R('#3a64e0'),g:R('#ffd040'),s:R('#f4c090'),b:R('#d0d4e4'),c:R('#a87040')},p=>{
  p.ell(15,8,6,6,'g');p.rect(10,9,11,2,'a');p.ell(17,12,3,2.5,'s');p.set(18,11,'k');p.rect(14,1,2,3,'a');
  p.rect(9,15,13,11,'a');p.rect(9,18,13,2,'g');p.rect(10,26,4,5,'a').rect(17,26,4,5,'a');
  p.line(26,0,26,31,'c');p.poly([[24,3],[26,-2],[28,3]],'b');p.ell(24,20,2.5,2.5,'s');
},{r:5});

/* E38 red-ink imp wielding a quill like a spear */
A.mon('e38',32,32,{...BASE,a:R('#e84050'),A:T('a',1),q:R('#fff4e0'),y:'#ffe040',m:'#5a0818'},p=>{
  p.ell(14,19,6,7,'a');p.ell(16,10,6,5,'a');p.poly([[11,7],[9,1],[14,6]],'a').poly([[19,6],[22,0],[21,7]],'a');
  p.poly([[8,17],[0,10],[2,20]],'a');eye(p,16,9,'y','k');eye(p,20,9,'y','k');p.path([[16,13],[21,13]],'m');
  p.rect(10,25,3,5,'a').rect(16,25,3,5,'a');p.path([[6,26],[2,30]],'a',2);
  p.line(20,26,31,4,'q');p.poly([[28,10],[31,2],[30,12]],'q');p.ell(21,20,2,2,'a');
},{r:5});

/* E39 empty armour (dark inside the helmet) */
A.mon('e39',48,48,{...BASE,a:R('#9aa4c4'),A:T('a',1),d:'#0a0614',r:'#ff4040',c:R('#7a4a2a')},p=>{
  p.ell(24,9,8,8,'a');p.rect(20,8,10,6,'d');p.set(23,10,'r').set(27,10,'r');
  p.ell(14,18,5,4,'a');p.ell(34,18,5,4,'a');p.poly([[16,18],[32,18],[30,34],[18,34]],'a');p.rect(19,20,10,1,'A');p.rect(18,34,12,3,'c');
  p.rect(18,37,5,10,'a').rect(26,37,5,10,'a');p.rect(10,22,5,12,'a');p.rect(34,22,5,10,'a');p.line(38,32,46,4,'a',2);p.rect(35,31,6,2,'c');
},{r:6});

/* E40 court magic doll (clockwork) */
A.mon('e40',48,48,{...BASE,a:R('#f4e0d0'),b:R('#7a4ac8'),g:R('#ffd040'),c:R('#c0c4d8'),y:'#6af0ff',r:'#ff6a8a'},p=>{
  p.poly([[17,2],[31,2],[24,-6]],'b');p.rect(15,2,18,2,'b');p.ell(24,10,7,7,'a');p.rect(20,9,2,2,'y').rect(27,9,2,2,'y');p.set(24,14,'r');
  p.line(17,10,17,16,'k');p.line(31,10,31,16,'k');
  p.poly([[16,18],[32,18],[38,42],[10,42]],'b');p.on('b',q=>q.stripes('b','g',6,'h'));
  p.ring(8,28,5,5,'g',2);p.rect(6,22,4,4,'c');p.line(38,20,45,30,'a',2);p.line(45,30,46,8,'c',2);p.ell(46,6,3,3,'y');
  p.rect(18,42,4,5,'a').rect(26,42,4,5,'a');
},{r:5});

/* E41 untextured slime (pink/black checker cube) */
A.mon('e41',32,32,{...BASE,a:'#ff40c8',b:'#100010',s:'#ffffff'},p=>{
  p.rect(4,8,24,22,'a');p.checker('a','b',4);p.rect(10,14,4,4,'s').rect(19,14,4,4,'s');p.rect(11,15,2,2,'b').rect(20,15,2,2,'b');
},{r:3,ol:true});

/* E42 ENEMY_024 — grey placeholder block with only eyes */
A.mon('e42',48,48,{...BASE,a:'#9a9aa4',b:'#7a7a84',c:'#3a3a44',s:'#ffffff',e:'#ff3030'},p=>{
  p.rect(4,6,40,38,'a');p.rect(4,6,40,1,'s');p.rect(4,43,40,1,'b');p.rect(43,6,1,38,'b');
  p.text('ENEMY',8,10,'c');p.text('_024',12,17,'c');
  p.rect(12,28,7,7,'s').rect(29,28,7,7,'s');p.rect(15,30,3,3,'e').rect(32,30,3,3,'e');
},{r:3});
})();
