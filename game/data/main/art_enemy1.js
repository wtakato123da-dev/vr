/* art_enemy1.js — normal enemies E01–E21 (monster sprite ids e01…e21). Built with the art2 toolkit: each shaded
   palette char is a volume lit from the upper left; flat colours are hand-placed detail. All face RIGHT. */
(()=>{
'use strict';
const G=window.GAME,A=G.art2,R=A.R,T=A.tone;
const K='#1a1024',W='#ffffff';
/* shared detail stamps */
const eye=(p,x,y,c='k',hi='z')=>{p.rect(x,y,2,2,c).set(x+1,y,hi);};
const bigEye=(p,x,y,iris='i')=>{p.ell(x,y,2.6,2.6,'w').ell(x+.6,y+.4,1.5,1.7,iris).set(Math.round(x+.6),Math.round(y+.4),'k').set(Math.round(x-.6),Math.round(y-.8),'z');};
const BASE={k:K,z:W,w:'#fffaf0'};

/* E01 goblin private — green imp, oversized helmet, wooden sword, eager grin */
A.mon('e01',32,32,{...BASE,a:R('#7ac84a'),b:R('#9aa0b8'),c:R('#b07a40'),d:R('#a87040'),e:R('#6a8ad0'),A:T('a',1),y:'#ffe040',m:'#7a1a28'},p=>{
  p.ell(15,22,6,6,'d');p.rect(11,26,3,5,'a').rect(17,26,3,5,'a');p.rect(10,30,4,2,'c').rect(17,30,4,2,'c');
  p.ell(15,13,7,6,'a');p.poly([[8,12],[3,9],[8,15]],'a').poly([[22,12],[27,8],[22,15]],'a');
  p.ell(15,8,9,6,'b').rect(5,11,20,2,'b');p.on('b',q=>q.rect(6,12,18,1,'B'));
  eye(p,17,14);eye(p,22,14);p.path([[16,18],[19,19],[24,17]],'m');p.set(18,18,'z').set(22,18,'z');
  p.ell(9,21,2.5,2.5,'a');p.ell(22,21,2.5,2.5,'a');p.line(22,22,30,13,'c',2);p.line(21,21,24,24,'c');p.rect(20,20,4,1,'y');
},{r:5},{});
G.def.monsters.e01.pal.B=T('b',1);

/* E02 snowball slime — snowball with twig on top */
A.mon('e02',32,32,{...BASE,a:R('#f0f6ff'),A:T('a',1),t:R('#8a5a34'),m:'#3a4a7a',c:'#ff8a6a'},p=>{
  p.ell(16,20,13,11,'a').rect(4,29,24,2,'a');p.speckle('a','A',.05,3);
  p.path([[15,9],[16,4],[14,1]],'t',2).path([[16,5],[19,3]],'t');
  eye(p,15,17);eye(p,22,17);p.path([[16,22],[19,24],[23,22]],'m');p.set(12,21,'c').set(25,21,'c');
},{r:7});

/* E03 cardboard wolf — prop wolf made of cardboard on a wooden frame */
A.mon('e03',48,48,{...BASE,a:R('#c8a46a'),A:T('a',1),f:R('#8a6438'),y:'#ffe040',m:'#5a3418',r:'#c83a3a',n:'#4a3018'},p=>{
  p.poly([[6,18],[30,16],[36,10],[44,14],[46,22],[38,26],[34,32],[10,32]],'a');
  p.poly([[36,10],[38,3],[40,11]],'a').poly([[40,12],[44,6],[43,14]],'a');p.poly([[6,18],[0,12],[2,20],[8,24]],'a');
  p.on('a',q=>q.stripes('a','A',5,'v'));
  p.rect(10,32,3,12,'f').rect(16,32,3,12,'f').rect(26,32,3,12,'f').rect(32,32,3,12,'f');p.rect(6,42,32,3,'f');
  eye(p,39,16,'y','z');p.poly([[40,22],[46,22],[44,24]],'z');p.path([[38,23],[46,23]],'n');
  p.line(14,20,30,22,'m');p.line(30,22,34,28,'m');p.set(20,25,'n').set(24,26,'n');
},{r:5});

/* E04 bat umbrella — black umbrella whose canopy is bat wings */
A.mon('e04',32,32,{...BASE,a:R('#4a3a6a'),A:T('a',1),h:R('#c8a060'),y:'#ff4a4a',v:'#7a5aa0'},p=>{
  p.poly([[16,4],[1,16],[5,15],[8,19],[11,15],[16,18],[21,15],[24,19],[27,15],[31,16]],'a');
  p.on('a',q=>{q.line(16,4,8,19,'A');q.line(16,4,24,19,'A');q.line(16,4,16,18,'A');});
  p.rect(15,1,2,3,'h');p.rect(15,18,2,10,'h');p.path([[16,28],[17,31],[20,30],[20,28]],'h',1);
  eye(p,12,10,'y','z');eye(p,18,10,'y','z');p.set(15,13,'z').set(17,13,'z');
},{r:4});

/* E05 red-ink drop with a smirk */
A.mon('e05',24,24,{...BASE,a:R('#f04a5a'),A:T('a',-1),m:'#5a0818'},p=>{
  p.poly([[12,0],[3,14],[21,14]],'a');p.ell(12,15,9,8,'a');p.ell(8,10,2,3,'A');
  eye(p,10,13);eye(p,15,13);p.path([[10,18],[13,19],[17,16]],'m');
},{r:5});

/* E06 costume mimic — wardrobe with sleeves for arms */
A.mon('e06',48,48,{...BASE,a:R('#a8683a'),A:T('a',1),d:R('#7a4a24'),s:R('#d84a8a'),t:R('#5a8ad8'),y:'#ffd860',m:'#3a0a1a',r:'#ff7080'},p=>{
  p.rect(10,4,26,40,'a');p.rect(8,2,30,4,'d');p.rect(9,42,4,5,'d').rect(33,42,4,5,'d');
  p.rect(12,8,10,32,'A').rect(24,8,10,32,'A');p.rect(22,8,2,32,'m');
  p.poly([[34,14],[42,10],[47,16],[44,20],[38,18]],'s');p.curve([34,26],[42,30],[46,24],'t',5,3);p.ell(46,24,2,2,'w');p.ell(47,16,2,2,'w');
  p.rect(23,20,2,2,'y');eye(p,25,14,'y','z');eye(p,30,14,'y','z');p.poly([[24,30],[34,28],[33,32],[26,33]],'m');p.set(27,30,'z').set(30,30,'z');
},{r:6});

/* E07 spotlight wisp */
A.mon('e07',32,32,{...BASE,g:'#fff6b0',a:R('#ffe880'),A:T('a',-1),b:R('#5a5a6a')},p=>{
  p.ell(16,14,13,12,'g');p.ell(16,14,9,9,'a');p.ell(13,11,4,4,'A');
  p.rect(13,26,6,4,'b');p.rect(11,29,10,2,'b');eye(p,15,13);eye(p,20,13);p.rect(17,18,2,1,'k');
  [[2,4],[29,6],[4,26],[28,25]].forEach(([x,y])=>p.set(x,y,'a'));
},{r:6});

/* E08 abyss centipede — rising from floorboards */
A.mon('e08',48,48,{...BASE,a:R('#a04ac8'),A:T('a',1),f:R('#8a6438'),l:R('#ffb040'),y:'#fff060',m:'#3a0a28'},p=>{
  p.rect(0,40,48,8,'f');p.on('f',q=>q.stripes('f','F',8,'v'));
  const pts=[[10,42],[12,34],[16,27],[22,21],[29,17],[35,14]];
  pts.forEach(([x,y],i)=>{p.ell(x,y,5-i*.2,4.5-i*.2,'a');p.line(x-1,y+2,x-5,y+6,'l');p.line(x+1,y+2,x+5,y+6,'l');});
  p.ell(39,13,6,5,'a');p.line(41,8,44,2,'l').line(38,8,37,2,'l');eye(p,40,11,'y','z');p.poly([[43,15],[47,17],[43,18]],'m');p.line(44,17,46,20,'l');
},{r:4});
G.def.monsters.e08.pal.F=T('f',2);

/* E09 stage-prop golem — painted flats and crates stacked into a giant */
A.mon('e09',64,64,{...BASE,a:R('#c09060'),A:T('a',1),b:R('#7ab0e0'),c:R('#8ad070'),d:R('#a07040'),y:'#ffe040',m:'#4a2a14'},p=>{
  p.rect(18,40,10,22,'d').rect(36,40,10,22,'d');p.rect(14,58,16,6,'a').rect(34,58,16,6,'a');
  p.rect(12,16,40,26,'a');p.on('a',q=>q.stripes('a','A',6,'v').rect(12,28,40,1,'A'));
  p.poly([[14,18],[26,18],[22,10],[18,10]],'b');p.ell(40,22,6,5,'c');
  p.rect(22,2,22,15,'d');p.on('d',q=>q.stripes('d','m',5,'h'));p.rect(26,6,4,4,'y').rect(36,6,4,4,'y');p.set(28,8,'k').set(38,8,'k');
  p.rect(2,18,10,24,'d').rect(52,18,10,24,'d');p.rect(0,40,12,8,'a').rect(52,40,12,8,'a');
},{r:6});

/* E10 pumpkin ghost — jack-o'-lantern, leaf hands */
A.mon('e10',32,32,{...BASE,a:R('#f08a2a'),A:T('a',1),l:R('#5aa83a'),s:R('#6a4a20'),y:'#fff070',o:'#ffb030'},p=>{
  p.ell(16,18,12,10,'a');p.on('a',q=>q.line(10,9,10,27,'A').line(16,8,16,28,'A').line(22,9,22,27,'A'));
  p.rect(15,5,3,4,'s');p.ell(20,6,3,2,'l');
  p.poly([[9,15],[13,13],[13,17]],'y').poly([[18,15],[23,13],[22,17]],'y');p.poly([[9,21],[24,21],[22,25],[18,23],[14,25],[11,24]],'y');
  p.ell(3,21,3,2,'l');p.ell(29,20,3,2,'l');
},{r:6});

/* E11 wild boar */
A.mon('e11',48,48,{...BASE,a:R('#8a5a3a'),A:T('a',1),b:R('#6a4028'),h:R('#f4ecd8'),n:R('#d8a090'),y:'#ffd040'},p=>{
  p.ell(20,26,17,12,'a');p.ell(37,26,9,9,'a');p.ell(44,30,4,4,'n');p.set(45,29,'k').set(45,31,'k');
  p.poly([[8,15],[30,14],[20,10]],'b');p.speckle('a','A',.12,5);
  p.rect(8,34,5,12,'b').rect(16,35,5,11,'b').rect(28,34,5,12,'b').rect(34,34,5,11,'b');
  p.path([[41,33],[45,36],[47,32]],'h',2);eye(p,38,22,'y','z');p.poly([[32,16],[35,10],[37,17]],'a');p.path([[3,24],[0,22]],'b',2);
},{r:6});

/* E12 bookmark-hunter soldier with a big wooden mallet on the back */
A.mon('e12',32,32,{...BASE,a:R('#c84a4a'),b:R('#c0c4d8'),c:R('#a87040'),s:R('#f4c090'),r:R('#6a5a4a'),B:T('b',1)},p=>{
  p.rect(6,2,6,8,'c');p.line(8,8,16,22,'c',2);
  p.ell(16,9,6,6,'b');p.rect(10,10,13,2,'B');p.ell(18,13,4,3,'s');eye(p,19,12);
  p.rect(10,16,13,10,'a');p.rect(10,20,13,2,'c');p.rect(11,26,4,5,'r').rect(18,26,4,5,'r');p.ell(25,20,2.5,2.5,'s');p.line(26,19,31,14,'b',2);
},{r:5});

/* E13 kingdom hound with collar and crest */
A.mon('e13',48,48,{...BASE,a:R('#c8a878'),A:T('a',1),c:R('#3a5ac8'),y:'#ffe040',m:'#7a1a28',b:R('#a88a5a')},p=>{
  p.ell(20,26,15,9,'a');p.ell(37,18,8,7,'a');p.ell(44,21,4,3,'a');p.poly([[33,12],[30,4],[37,10]],'b');
  p.rect(8,32,4,13,'a').rect(15,32,4,13,'b').rect(26,32,4,13,'a').rect(32,32,4,13,'b');p.path([[5,24],[0,16]],'a',3);
  p.line(32,22,36,27,'c',3);p.ell(36,27,2,2,'y');eye(p,39,15,'y','z');p.set(47,20,'k');p.path([[40,24],[46,24]],'m');p.set(44,25,'z');
},{r:5});

/* E14 otter thief with bandana and bundle */
A.mon('e14',32,32,{...BASE,a:R('#9a6a42'),A:T('a',-1),r:R('#3a7ad8'),g:R('#5aa04a'),y:'#ffe040'},p=>{
  p.ell(15,20,7,9,'a');p.ell(13,22,4,6,'A');p.ell(17,10,6,5,'a');p.rect(11,6,12,3,'r');p.line(12,8,7,10,'r',2);
  eye(p,18,10);eye(p,21,10);p.set(23,12,'k');p.path([[20,13],[25,13]],'z');
  p.ell(6,17,5,5,'g');p.on('g',q=>q.speckle('g','y',.15,4));p.path([[10,14],[8,15]],'a',2);
  p.path([[9,26],[3,30],[1,26]],'a',3);p.rect(11,28,3,3,'a').rect(17,28,3,3,'a');
},{r:5});

/* E15 swamp frog */
A.mon('e15',32,32,{...BASE,a:R('#6a9a4a'),A:T('a',1),b:R('#e8e0a0'),y:'#ffd040',m:'#3a0a14'},p=>{
  p.ell(16,21,13,9,'a');p.ell(18,24,8,5,'b');p.ell(10,12,4,4,'a');p.ell(22,11,4,4,'a');
  eye(p,10,11,'y','k');eye(p,22,10,'y','k');p.path([[11,18],[20,19],[28,16]],'m');p.speckle('a','A',.1,8);
  p.ell(5,28,4,2,'a');p.ell(26,29,4,2,'a');
},{r:6});

/* E16 shell knight — turtle shell as armour */
A.mon('e16',48,48,{...BASE,a:R('#5a9a5a'),A:T('a',1),s:R('#c8a050'),S:T('s',1),b:R('#c0c4d8'),y:'#ffe040',m:'#6a4a20'},p=>{
  p.ell(20,24,14,15,'s');p.on('s',q=>{q.ring(20,24,8,8,'S',1);q.line(20,9,20,16,'S');q.line(20,32,20,39,'S');q.line(6,24,12,24,'S');});
  p.ell(32,14,7,6,'a');p.rect(26,9,12,4,'b');eye(p,34,14);p.rect(16,38,5,9,'a').rect(26,38,5,9,'a');
  p.ell(36,26,3,3,'a');p.line(37,25,46,6,'b',2);p.rect(34,27,7,2,'y');p.poly([[45,6],[47,0],[46,8]],'b');
},{r:6});

/* E17 maiden of mist — translucent woman of fog */
A.mon('e17',48,48,{...BASE,a:R('#c8d8f0'),A:T('a',-1),h:R('#e8f0ff'),y:'#7ad8ff',m:'#6a7aa0'},p=>{
  p.ell(24,10,5,6,'a');p.poly([[17,8],[24,2],[31,8],[33,24],[28,18],[20,18],[14,26]],'h');
  p.poly([[18,16],[30,16],[36,40],[30,46],[22,44],[14,47],[10,40]],'a');p.on('a',q=>q.stripes('a','A',4,'d'));
  p.curve([28,20],[38,22],[44,16],'a',3,1);p.curve([20,20],[12,26],[6,22],'a',3,1);
  p.set(25,9,'y').set(28,9,'y');p.set(26,12,'m').set(27,12,'m');
},{r:6});

/* E18 kingdom archer with plumed hat */
A.mon('e18',32,32,{...BASE,a:R('#3a7a4a'),b:R('#a87040'),s:R('#f4c090'),r:R('#e84a4a'),y:'#ffe040',c:R('#6a5a4a')},p=>{
  p.ell(14,8,6,3,'a');p.rect(8,9,13,2,'a');p.curve([10,7],[4,2],[2,6],'r',2,1);
  p.ell(15,13,4,3.5,'s');eye(p,16,12);p.rect(10,16,10,9,'a');p.rect(10,20,10,1,'y');p.rect(11,25,3,6,'c').rect(16,25,3,6,'c');
  p.path([[24,6],[28,16],[24,26]],'b',2);p.line(24,6,24,26,'z');p.line(18,16,30,16,'b');p.ell(19,17,2,2,'s');
},{r:5});

/* E19 gunpowder mole with a barrel on its back */
A.mon('e19',32,32,{...BASE,a:R('#6a5a7a'),A:T('a',1),b:R('#a8743a'),c:R('#5a5a6a'),n:R('#ffa0b0'),y:'#ffd040',r:'#ff6020'},p=>{
  p.ell(15,22,11,8,'a');p.ell(24,22,5,5,'a');p.ell(28,23,2.5,2,'n');p.set(23,20,'k');
  p.rect(6,6,12,12,'b');p.rect(6,8,12,1,'c').rect(6,15,12,1,'c');p.line(14,6,17,2,'k');p.set(17,1,'r').set(18,0,'y');
  p.poly([[20,27],[24,27],[26,30],[18,30]],'n');p.poly([[6,27],[10,27],[12,30],[4,30]],'n');
},{r:5});

/* E20 hatchling wyvern wearing its eggshell */
A.mon('e20',48,48,{...BASE,a:R('#7ac8a0'),A:T('a',1),e:R('#fff6e0'),E:T('e',1),w:R('#e8a070'),y:'#ffd040',m:'#7a1a28'},p=>{
  p.poly([[14,22],[2,8],[8,22],[2,26],[14,30]],'w');p.poly([[26,22],[30,6],[34,22]],'w');
  p.ell(22,30,11,10,'a');p.ell(34,20,7,6,'a');p.ell(41,22,4,3,'a');eye(p,35,17,'y','k');p.set(44,21,'k');
  p.ell(34,14,8,5,'e');p.poly([[26,14],[42,14],[40,17],[37,15],[34,18],[31,15],[28,17]],'e');
  p.ell(20,38,13,7,'e');p.poly([[8,36],[32,36],[30,33],[26,35],[22,32],[18,35],[13,32],[10,35]],'E');
  p.path([[10,28],[2,34]],'a',3);
},{r:6});

/* E21 tax golem — safe and scales, 税 on the chest */
A.mon('e21',64,64,{...BASE,a:R('#7a8aa0'),A:T('a',1),g:R('#e0b040'),d:R('#4a5468'),r:'#c82030',y:'#ffe880'},p=>{
  p.rect(14,18,34,30,'a');p.on('a',q=>q.rect(16,20,30,26,'A'));p.rect(18,22,26,22,'a');
  A.kanji(p,'税',27,27,'r');p.ell(40,40,3,3,'g');p.rect(39,36,2,8,'d');
  p.rect(22,6,18,12,'d');p.rect(25,10,4,3,'y').rect(33,10,4,3,'y');
  p.rect(18,48,10,14,'d').rect(34,48,10,14,'d');p.rect(4,20,10,22,'a');p.rect(48,20,10,22,'a');
  p.line(53,42,53,52,'g');p.line(46,52,62,52,'g',2);p.ell(46,56,4,2,'g');p.ell(61,56,4,2,'g');p.line(46,52,46,55,'g');p.line(61,52,61,55,'g');
  p.ell(8,46,5,3,'g');p.speckle('g','y',.1,2);
},{r:6});
})();
