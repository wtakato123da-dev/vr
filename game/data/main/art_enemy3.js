/* art_enemy3.js — normal enemies E43–E63 (monster sprite ids e43…e63, plus e44_b / e44_c part-swap frames). Face RIGHT. */
(()=>{
'use strict';
const G=window.GAME,A=G.art2,R=A.R,T=A.tone,D=G.def;
const BASE={k:'#1a1024',z:'#ffffff',w:'#fffaf0'};
const eye=(p,x,y,c='k',hi='z')=>{p.rect(x,y,2,2,c).set(x+1,y,hi);};
const LINE={a:'*#fbfaf4',A:T('a',1),l:'#5a5a6a',k:'#2a2a34',z:'#ffffff'};

/* E43 crayon doodle dragon */
A.mon('e43',64,48,{...BASE,a:'#5ad85a',b:'#ff5a3a',y:'#ffe040',l:'#2a8a2a',s:'#ffffff'},p=>{
  p.ell(26,28,16,11,'a');p.ell(46,16,9,8,'a');p.rect(16,38,5,8,'a').rect(30,38,5,8,'a');p.poly([[10,26],[0,18],[4,30]],'a');
  p.poly([[20,18],[24,4],[30,18]],'b').poly([[28,18],[34,8],[36,20]],'b');p.ring(26,28,16,11,'l',1);p.ring(46,16,9,8,'l',1);
  p.stripes('a','y',7,'d');p.ell(48,13,2.5,2.5,'s');p.set(49,13,'k');p.path([[50,20],[56,20]],'k');p.path([[56,18],[62,14],[60,20],[63,22]],'b',2);
},{r:4,sm:0,k:1});

/* E44 setting-collapse beast: head / body / legs from different animals; three part-swap frames */
const beast=(id,head,body,legs)=>A.mon(id,64,64,{...BASE,a:R('#c89058'),b:R('#7ab0e8'),c:R('#e8e0d0'),d:R('#6a9a4a'),e:R('#e85a8a'),f:R('#8a7a6a'),y:'#ffe040',m:'#5a1018'},p=>{
  // legs
  if(legs===0){p.rect(14,44,6,18,'a').rect(38,44,6,18,'a');p.rect(12,60,10,4,'f').rect(36,60,10,4,'f');}
  if(legs===1){[[12,46],[22,46],[34,46],[44,46]].forEach(([x,y])=>p.path([[x,y],[x-2,y+10],[x+2,y+16]],'d',3));}
  if(legs===2){p.path([[20,46],[18,56],[14,62]],'e',3).path([[38,46],[40,56],[44,62]],'e',3);p.rect(10,61,6,2,'y').rect(42,61,6,2,'y');}
  // body
  if(body===0)p.ell(30,36,20,12,'b');if(body===1){p.ell(30,36,18,13,'c');p.on('c',q=>q.speckle('c','f',.12,3));}if(body===2){p.ell(30,36,20,11,'d');p.on('d',q=>q.stripes('d','y',5,'v'));}
  p.line(10,40,30,30,'m');p.line(36,28,50,44,'m');
  // head
  if(head===0){p.ell(50,18,9,8,'e');p.poly([[46,12],[44,2],[50,10]],'e');eye(p,52,15,'y','k');p.path([[54,22],[60,22]],'m');}
  if(head===1){p.ell(50,20,8,9,'a');p.poly([[56,20],[63,22],[56,25]],'y');eye(p,51,16);}
  if(head===2){p.ell(50,18,10,7,'f');p.poly([[42,12],[40,4],[46,11]],'c').poly([[56,12],[60,4],[58,13]],'c');eye(p,52,16,'y','k');eye(p,56,16,'y','k');}
  p.path([[10,34],[2,28],[4,20]],'f',2);
},{r:5});
beast('e44',0,0,0);beast('e44_b',1,1,1);beast('e44_c',2,2,2);

/* E45 overwrite spirit: a ghost shaped like a save window */
A.mon('e45',48,48,{...BASE,a:'#3048c0',b:'#0c1458',c:'#ffffff',g:'#a8b8ff',y:'#ffe060'},p=>{
  p.poly([[4,4],[44,4],[44,32],[38,44],[32,36],[24,46],[16,36],[10,44],[4,32]],'a');
  p.on('a',q=>{for(let y=4;y<44;y++)if(y>20)q.line(4,y,44,y,'b');});p.edge('ab','c','all');
  p.text('SAVE',8,8,'c');p.text('01',30,8,'y');p.rect(8,16,30,1,'g');
  p.rect(14,24,5,5,'c').rect(28,24,5,5,'c');p.rect(16,26,2,2,'k').rect(30,26,2,2,'k');p.ell(24,33,3,2,'k');
},{r:3});

/* E46 half-erased treasure chest */
A.mon('e46',32,32,{...BASE,a:R('#c07838'),A:T('a',1),g:R('#ffd040'),m:'#3a0a14',l:'#9a9aa8'},p=>{
  p.rect(3,12,26,16,'a');p.ell(16,12,13,5,'a');p.rect(3,12,26,2,'g').rect(14,16,4,5,'g');p.rect(3,26,26,2,'A');
  p.rect(5,16,8,6,'m');for(let i=0;i<4;i++)p.set(6+i*2,16,'z');
  for(let y=2;y<30;y++)for(let x=18;x<32;x++)if((x+y)%3===0||x>22+((y*7)%5))p.set(x,y,'_');
  p.line(18,4,30,28,'l');p.line(22,2,31,18,'l');
},{r:5});

/* E47 loop knight (grey heavy knight with greatsword) */
A.mon('e47',48,48,{...BASE,a:R('#8a8a9a'),A:T('a',1),b:R('#b8b8c4'),d:'#2a2a34',r:'#c8c8d0'},p=>{
  p.ell(22,9,7,7,'a');p.rect(18,9,10,3,'d');p.set(24,10,'r');p.ell(13,18,6,5,'a');p.ell(31,18,6,5,'a');
  p.poly([[14,18],[30,18],[32,34],[12,34]],'a');p.rect(15,21,14,1,'A');p.rect(14,34,6,13,'a').rect(24,34,6,13,'a');
  p.ell(35,26,3,3,'a');p.line(36,26,46,0,'b',3);p.rect(32,26,8,2,'d');
  p.path([[4,40],[8,44],[12,40]],'l');p.path([[40,44],[44,46]],'l');
},{r:6});
D.monsters.e47.pal.l='#c8c8d0';

/* E48 "the end" gull — 完 pattern on its wings */
A.mon('e48',32,32,{...BASE,a:R('#f4f4f8'),A:T('a',1),g:R('#9aa0b8'),y:'#ffc030',r:'#c82030'},p=>{
  p.ell(16,18,8,5,'a');p.ell(25,13,4,4,'a');p.poly([[28,13],[32,14],[28,15]],'y');eye(p,25,11);
  p.poly([[12,16],[2,4],[18,12]],'g');p.poly([[14,18],[8,28],[20,20]],'a');A.kanji(p,'完',4,6,'r');
  p.rect(4,19,6,2,'a');
},{r:5});

/* E49 bow-knot jellyfish */
A.mon('e49',48,48,{...BASE,a:R('#c8a0ff'),A:T('a',-1),r:'#ff6aa0',y:'#fff4ff'},p=>{
  p.ell(24,14,16,12,'a');p.rect(8,14,32,6,'a');p.ell(20,10,5,4,'A');
  for(const x of[12,20,28,36])p.curve([x,20],[x-6,30],[x,40],'a',2,1);
  for(const x of[16,32]){p.poly([[x,40],[x-5,36],[x-5,44]],'r').poly([[x,40],[x+5,36],[x+5,44]],'r');p.path([[x,40],[x-2,47]],'r');p.path([[x,40],[x+2,47]],'r');}
  eye(p,22,14);eye(p,28,14);
},{r:6});

/* E50 foreshadowing gargoyle wrapped in threads */
A.mon('e50',48,48,{...BASE,a:R('#8a8aa0'),A:T('a',1),t:'#ff5a6a',y:'#ffe040'},p=>{
  p.poly([[8,14],[0,4],[2,20],[10,24]],'a').poly([[30,14],[44,2],[44,20],[32,24]],'a');
  p.ell(22,26,11,12,'a');p.ell(24,10,7,6,'a');p.poly([[19,6],[17,0],[22,5]],'a').poly([[27,5],[30,0],[29,7]],'a');eye(p,25,9,'y','k');
  p.rect(14,36,6,10,'a').rect(26,36,6,10,'a');p.rect(10,46,26,2,'A');
  p.line(4,10,40,40,'t');p.line(40,6,8,38,'t');p.line(14,20,36,22,'t');p.line(22,4,22,46,'t');p.path([[40,40],[46,46]],'t');
},{r:6});

/* E51 cancellation oni with giant scissors */
A.mon('e51',64,64,{...BASE,a:R('#e85a4a'),A:T('a',1),h:R('#3a3a4a'),b:R('#d0d4e4'),y:'#ffe040',m:'#3a0a10',g:R('#ffd040')},p=>{
  p.ell(26,12,9,9,'a');p.poly([[20,6],[18,-2],[24,5]],'g').poly([[30,5],[34,-2],[33,7]],'g');p.rect(18,4,16,3,'h');
  eye(p,27,10,'y','k');eye(p,32,10,'y','k');p.rect(26,16,9,3,'m');p.set(27,16,'z').set(33,16,'z');
  p.poly([[14,22],[38,22],[40,46],[12,46]],'a');p.rect(12,40,28,6,'h');p.rect(14,46,8,16,'a').rect(30,46,8,16,'a');
  p.ell(8,30,5,8,'a');p.ell(44,30,5,7,'a');
  p.line(44,34,63,20,'b',3);p.line(44,34,63,44,'b',3);p.ring(42,32,4,4,'g',2);p.ring(44,40,4,4,'g',2);
},{r:6});

/* E52 upside-down frog */
A.mon('e52',32,32,{...BASE,a:R('#5ac8a0'),A:T('a',1),b:R('#f0e0a0'),y:'#ffd040',m:'#3a0a14'},p=>{
  p.ell(16,12,13,9,'a');p.ell(18,9,8,5,'b');p.ell(10,21,4,4,'a');p.ell(22,22,4,4,'a');
  p.rect(9,21,2,2,'y').rect(21,22,2,2,'y');p.set(9,22,'k').set(22,23,'k');p.path([[11,15],[20,14],[28,17]],'m');
  p.ell(5,4,4,2,'a');p.ell(26,3,4,2,'a');
},{r:6});

/* E53 blank-paper knight */
A.mon('e53',48,48,{...LINE,...BASE,a:'*#ffffff',A:T('a',1),l:'#9a9aa8',b:'*#f0f0f4'},p=>{
  p.ell(22,9,7,7,'a');p.rect(18,9,10,2,'l');p.poly([[14,17],[30,17],[32,34],[12,34]],'a');p.on('a',q=>q.line(14,17,30,34,'A'));
  p.rect(14,34,6,13,'a').rect(24,34,6,13,'a');p.ell(9,24,6,8,'b');p.line(34,26,46,2,'b',2);p.rect(31,26,7,2,'l');
},{r:6});

/* E54 beast of the margins: white quadruped, outline only */
A.mon('e54',48,40,{...BASE,a:'#fdfdff',l:'#6a6a7a',y:'#7ad8ff'},p=>{
  p.ell(20,20,14,8,'a');p.ell(37,12,7,6,'a');p.poly([[34,7],[33,0],[38,6]],'a');
  p.rect(9,26,4,12,'a').rect(16,26,4,12,'a').rect(25,26,4,12,'a').rect(31,26,4,12,'a');p.path([[6,18],[0,12]],'a',2);
  p.edge('a','l','all');p.set(39,10,'y');p.path([[40,15],[44,15]],'l');
},{r:3});

/* E55 eraser giant */
A.mon('e55',96,96,{...BASE,a:R('#f4f0e8'),A:T('a',1),b:R('#3a6ad8'),s:R('#f4c090'),c:'#c8c4bc',y:'#ffe040',m:'#3a1a2a'},p=>{
  p.rect(24,10,48,70,'a');p.rect(24,34,48,22,'b');p.on('b',q=>q.text('GOMU',30,40,'z'));
  p.ell(36,22,4,4,'k');p.ell(56,22,4,4,'k');p.set(37,21,'y').set(57,21,'y');p.rect(40,28,14,3,'m');
  p.path([[24,30],[8,46],[6,70]],'s',8);p.path([[72,30],[88,44],[92,66]],'s',8);p.ell(6,74,6,6,'s');p.ell(92,70,6,6,'s');
  p.rect(30,80,12,14,'s').rect(54,80,12,14,'s');
  for(let i=0;i<10;i++)p.ell(10+i*8,92-(i%3)*2,2,1.5,'c');p.rect(70,10,2,70,'A');
},{r:8});

/* E56 synopsis worm made of condensed text */
A.mon('e56',64,48,{...BASE,a:R('#f0ecdc'),A:T('a',1),l:'#3a3a4a',y:'#ff5a5a'},p=>{
  const seg=[[8,36],[16,32],[24,30],[32,32],[40,30],[48,24],[54,16]];
  seg.forEach(([x,y],i)=>{p.ell(x,y,7-i*.2+(i===6?1:0),7,'a');});p.on('a',q=>{for(let y=0;y<48;y+=2)q.line(0,y,63,y,'A');});
  seg.forEach(([x,y])=>{for(let i=-3;i<=3;i+=2)p.set(x+i,y,'l');p.set(x-2,y+2,'l').set(x+1,y+2,'l');});
  eye(p,56,13,'y','k');p.path([[58,19],[62,18]],'l');
},{r:5});

/* E57 'and the rest' — the protagonist's soldier A, in black & white */
A.mon('e57',32,32,{...BASE,a:R('#9a9aa0'),b:R('#e8e8e8'),c:R('#5a5a60'),d:'#2a2a30',s:R('#c8c8c8')},p=>{
  p.ell(16,8,7,6,'a');p.rect(8,10,16,2,'b');p.rect(10,12,12,1,'d');p.ell(16,15,4,3,'s');p.rect(15,16,3,1,'d');
  p.rect(10,18,13,9,'b');p.rect(10,22,13,2,'c');p.rect(11,27,4,5,'c').rect(18,27,4,5,'c');p.ell(25,23,2,2,'s');p.line(26,22,31,16,'a',2);
},{r:5});

/* E58 staff-roll ghost: a ribbon of scrolling credits */
A.mon('e58',48,48,{...BASE,a:'#1a1a2a',b:'#3a3a5a',c:'#ffffff',g:'#9aa0c8',y:'#ffe080'},p=>{
  p.poly([[14,2],[34,2],[36,40],[30,47],[24,42],[18,47],[12,40]],'a');p.edge('a','b','all');
  for(let y=6;y<40;y+=4)p.rect(17+((y*3)%5),y,10+((y*7)%6),1,y%12===6?'y':'g');
  p.ell(20,10,2,2,'c');p.ell(28,10,2,2,'c');
},{r:3});

/* E59 end card: picture frame reading THE END */
A.mon('e59',64,48,{...BASE,g:R('#e0b040'),G:T('g',1),a:'#1a1428',c:'#ffffff',y:'#ffe080',m:'#7a1a28'},p=>{
  p.rect(2,4,60,40,'g');p.rect(7,9,50,30,'a');p.on('g',q=>q.stripes('g','G',3,'d'));
  p.text('THE',23,14,'c');p.text('END',23,24,'c');p.rect(18,32,28,1,'y');
  p.ell(32,2,4,3,'g');p.set(31,1,'k').set(34,1,'k');p.rect(10,44,4,4,'g').rect(50,44,4,4,'g');
},{r:4});

/* E60 scrapped dragon, crossed out in red pen */
A.mon('e60',96,80,{...BASE,a:R('#6a7ab8'),A:T('a',1),w:R('#4a4a8a'),h:R('#e8e0c8'),y:'#ffe040',m:'#3a0a14',r:'#ff2030'},p=>{
  p.poly([[30,28],[10,2],[22,14],[4,10],[20,30],[2,30],[24,40]],'w');p.poly([[52,26],[70,0],[66,18],[84,8],[70,30]],'w');
  p.ell(42,46,22,16,'a');p.ell(70,28,10,9,'a');p.ell(82,32,8,6,'a');p.poly([[66,20],[62,10],[70,18]],'h');p.poly([[74,20],[78,9],[78,21]],'h');
  p.ell(40,52,14,8,'h');p.on('h',q=>q.stripes('h','A',3,'h'));eye(p,72,26,'y','k');p.path([[78,36],[90,36]],'m');p.set(82,37,'z').set(86,37,'z');
  p.rect(26,58,8,18,'a').rect(48,58,8,18,'a');p.path([[20,46],[8,56],[2,52]],'a',5);
  p.line(10,10,90,72,'r',4);p.line(90,8,12,74,'r',4);
},{r:7});

/* E61 NULL: an empty frame */
A.mon('e61',48,48,{...BASE,a:'#c8c8d4',b:'#6a6a7a',c:'#ff3060',s:'#2a2a3a'},p=>{
  p.rect(4,4,40,40,'a');p.rect(7,7,34,34,'_');p.rect(7,7,34,34,'.');
  p.line(7,7,40,40,'b');p.line(40,7,7,40,'b');p.rect(13,20,23,9,'s');p.text('NULL',16,22,'c');
},{r:3});

/* E62 blank stain: white ink splotch */
A.mon('e62',24,24,{...BASE,a:R('#ffffff'),l:'#b8b8c8'},p=>{
  p.ell(12,14,9,7,'a');p.ell(5,8,3,3,'a');p.ell(20,7,2,2,'a');p.ell(19,20,3,2,'a');p.ell(3,20,2,2,'a');
  p.rect(9,12,2,2,'l').rect(14,12,2,2,'l');
},{r:4});

/* E63 silverfish (paper-eating insect) */
A.mon('e63',32,32,{...BASE,a:R('#b8c0d4'),A:T('a',1),l:'#6a7088'},p=>{
  for(let i=0;i<7;i++)p.ell(8+i*3,18-i*.3,4-i*.25+(i>4?0:.6),4-i*.3,'a');p.on('a',q=>q.stripes('a','A',3,'v'));
  p.path([[27,15],[31,8]],'l');p.path([[27,16],[32,12]],'l');p.path([[4,20],[0,24]],'l');p.path([[4,18],[0,16]],'l');p.path([[5,19],[0,20]],'l');
  for(const x of[10,14,18,22])p.path([[x,21],[x-1,25]],'l');eye(p,26,15);
},{r:4});
})();
