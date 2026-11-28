/* art_npc.js — townsfolk (engine part/recolour system), the monster troupe, the scrapped-world drafts and the named NPCs.
   Every sprite also gets a chapter-6 white line-art version `<id>_white`. Ids: data/main/ASSET_IDS.md. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,A=G.art2,ov=G.gfx.ov;
const REG=[];
const H=D.npcHeads;
/* ---------- extra heads (overlays on the built-in head parts; rows 0-11) ---------- */
const hat=(base,o)=>({F:ov(H[base].F,o.F),S:ov(H[base].S,o.S),B:ov(H[base].B,o.B)});
H.crown=hat('elder',{F:{0:".....i.j.j......",1:"....ijijjjl.....",2:"....iiijjll.....",3:"....n1222223o..."},S:{0:"......i.jj......",1:".....iijjl......",2:".....iijjl......"},B:{0:".....i.j.j......",1:"....ijijjjl.....",2:"....iiijjll....."}});
H.tophat=hat('short',{F:{0:".....iiijjl.....",1:".....iiijjl.....",2:".....iiijjl.....",3:".....uuuvvv.....",4:"...iiiijjjllm...",5:"...nnoonnoopq..."},S:{0:"......iijjl.....",1:"......iijjl.....",2:"......iijjl.....",3:"......uuvvv.....",4:"...iiiijjjllm...",5:"...nnnonnoooopq."},B:{0:".....iiijjl.....",1:".....iiijjl.....",2:".....iiijjl.....",3:".....uuuvvv.....",4:"...iiiijjjllm...",5:"...nnnnnnooopq.."}});
H.beret=hat('short',{F:{1:"....iiiijj......",2:"..iiiiiijjjl....",3:".iiiiiijjjjllm..",4:"..ijjjjjjllllm..",5:"...nnoonnoopq..."},S:{1:".....iiijjj.....",2:"...iiiiijjjll...",3:"..iiiiijjjjllm..",4:"...jjjjjjlllm...",5:"...nnnonnoooopq."},B:{1:"....iiiijj......",2:"..iiiiiijjjl....",3:".iiiiiijjjjllm..",4:"..ijjjjjjllllm..",5:"...nnnnnnooopq.."}});
H.straw=hat('elder',{F:{1:".....iiijj......",2:"....iiijjjl.....",3:".iiiuuuuvvvjlm..",4:"iiijjjjjjjjlllm.",5:"...n1222223o...."},S:{1:"......iijj......",2:".....iiijjl.....",3:"..iiuuuvvvjlm...",4:"iiijjjjjjjjlllm."},B:{1:".....iiijj......",2:"....iiijjjl.....",3:".iiiuuuuvvvjlm..",4:"iiijjjjjjjjlllm."}});
H.oldhat=hat('elder',{F:{0:"......iijj......",1:"....iiijjjl.....",2:"...uuuuuvvvv....",3:"..iijjjjjjllm...",4:"...n1222223p...."},S:{0:".......iijj.....",1:".....iiijjjl....",2:"....uuuuvvvv....",3:"...iijjjjjjllm.."},B:{0:"......iijj......",1:"....iiijjjl.....",2:"...uuuuuvvvv....",3:"..iijjjjjjllm..."}});
H.goblin=hat('helm',{F:{5:"...abbbbbbbccd..",6:"1..cddddddddd..4",7:"12.b1k2222k3d.34",8:"...b1y2222y3d..."},S:{6:"...ddddbbbbcccd.",7:"...1k22cbbbccd4.",8:"..12222cbbbccd34"},B:{7:"1..bbbbbbbcccd.4",8:"12.bbbbbbbcccd34"}});
H.ahoge2=H.ahoge||H.short;
H.headband=hat('short',{F:{3:"...nnnnnnnoopp..",4:"...uuuuuuuvvvvv.",5:"...nnoonnoopq.vv"},S:{4:"..uuuuuuvvvvvvvv",5:"...nnnonnoooopqv"},B:{4:"...uuuuuuuvvvvv.",5:"...nnnnnnooopqvv"}});
H.mummy=hat('elder',{F:{2:".....aabba......",3:"....abbbbbbc....",4:"...aaabbbbbcc...",5:"...bbbbbbbbcc...",6:"...y1ky22yk3c...",7:"...ab22222bcd...",8:"...aabbbbbbccd..",9:"....abbbcbbcd...",10:".....abbbbcd...."},S:{3:".....abbbbb.....",4:"....abbbbbbc....",5:"...bbbbbbbbcc...",6:"...yky2bbbbcc...",7:"..ab222bbbccd..."},B:{3:"....abbbbbbc....",4:"...aaabbbbbcc...",5:"...bbbbbbbbcc...",6:"...abbbbbbbcc...",7:"...ababbbbbccd..",8:"...abbbbbbccd..."}});
H.glasses=hat('elder',{F:{6:"...ayykyyykc...."},S:{6:"...yyk22223c...."},B:{}});
H.kaiser=hat('helm',{F:{1:".......jj.......",2:"......jjjl......",9:"...bqq2222qqd...",10:"...qq224433qq..."},S:{9:"..qq222cbbbccd..",10:"...q223dcccdd..."},B:{}});
H.plumehelm=hat('helm',{F:{0:"......jjjl......",1:".....jjjjll.....",2:"......jjjl......"},S:{0:".......jjjll....",1:"......jjjjlll...",2:".......jjjl....."},B:{0:"......jjjl......",1:".....jjjjll.....",2:"......jjjl......"}});
H.scarf=H.bandana;
/* ---------- helpers ---------- */
const npc=(id,head,body,pal)=>{D.sprites[id]={type:'npc',head,body,pal};REG.push(id);};
const SKIN_GREEN={1:'#d8f0a0',2:'#a8d070',3:'#6a9a40',4:'#3e6424'};
const SKIN_BLUE={1:'#c8dcff',2:'#8aa8f0',3:'#5470c0',4:'#2e3e80'};
const P=(o)=>o;
/* body palettes */
const cl=(e,f,g,h)=>({e,f,g,h});
const hair=(n,o,p,q)=>({n,o,p,q});
const hatc=(i,j,l,m)=>({i,j,l,m});
const legs=(r,s,t)=>({r,s,t});
const shoes=(w,x)=>({w,x});
const BROWN_HAIR=hair('#a87048','#7a4a28','#4e2c14','#2e180a'),BLACK_HAIR=hair('#5a5468','#3a3448','#221e30','#141020'),
 BLOND=hair('#fff0a0','#e8c058','#b48a28','#6a4c10'),GREY=hair('#f4f4f4','#c8c8d0','#8a8a9a','#5a5a6a'),RED_HAIR=hair('#f08a5a','#c85a30','#8a3418','#521a08');
const LEG_BR=legs('#8a6a4a','#5e4630','#3a2a1c'),SH_BR=shoes('#7a4a2a','#42240e');

/* ======================= generic townsfolk ======================= */
npc('townman','short','tunic',{...BROWN_HAIR,...cl('#9ad08a','#5aa05a','#3a7040','#1e4424'),u:'#e8d0a0',v:'#a88a5a',...LEG_BR,...SH_BR});
npc('townwoman','long','dress',{...RED_HAIR,...cl('#f0b0c0','#d07090','#9a4a6a','#5e2440'),a:'#ffffff',b:'#f0e8f0',c:'#c8b8d0',d:'#8a7a9a',u:'#fff0c0',v:'#c0a060',...SH_BR});
npc('oldman','elder','robe',{...GREY,a:'#ffffff',b:'#e8e8f0',c:'#b0b0c0',d:'#7a7a8c',...cl('#c8a878','#9a7a4a','#6a5030','#3e2c18'),u:'#e0d0a0',v:'#9a8a5a',...SH_BR});
npc('oldwoman','bun','dress',{...GREY,...cl('#a8a0d0','#7a6aa8','#52467a','#2e264e'),a:'#ffffff',b:'#f0f0f4',c:'#c8c8d4',d:'#8a8a9a',u:'#e8e0f0',v:'#a8a0c0',...SH_BR});
npc('kid_boy','short','tunic',{...hair('#e0a060','#b87038','#7a4418','#46220a'),...cl('#8ac8ff','#4a90e0','#2a5aa8','#163070'),u:'#ffffff',v:'#c0d0e8',...legs('#c8a070','#9a7448','#5a4028'),...SH_BR});
npc('kid_girl','long','dress',{...BLOND,...cl('#ffd0a0','#f0a060','#c06a30','#7a3a14'),a:'#ffffff',b:'#fff4e8',c:'#e0c8b0',d:'#a08868',u:'#ff8a8a',v:'#c04a5a',...SH_BR});
npc('merchant','bandana','tunic',{...BLACK_HAIR,...hatc('#ffd070','#e0a030','#a06818','#603c0c'),...cl('#d86a3a','#a8482a','#78301c','#481a10'),u:'#f0d070',v:'#a88430',...legs('#6a5a4a','#4a3a2e','#2e2420'),...SH_BR});
npc('noble_m','short','robe',{...BLOND,...cl('#7a90e8','#4a5ac0','#2e3890','#1a2058'),u:'#ffe080',v:'#c09030',...SH_BR});
npc('noble_f','bun','dress',{...hair('#c88aa8','#a05a80','#703858','#401c30'),...cl('#ffc0e0','#f080b8','#c04a88','#7a2050'),a:'#ffffff',b:'#fff0f8',c:'#f0c8e0',d:'#b080a0',u:'#ffe080',v:'#c09030',...SH_BR});
npc('priest','elder','robe',{...GREY,a:'#ffffff',b:'#f0f0f8',c:'#c0c0d0',d:'#8a8aa0',...cl('#ffffff','#e4e4f0','#b4b4cc','#7a7a98'),u:'#ffd860',v:'#c09030',...SH_BR});
npc('soldier','helm','armor',{a:'#e8ecf8',b:'#b8c0d8',c:'#8890b0',d:'#56607e',j:'#3a6ad8',l:'#1e3a90',...cl('#5a8ae8','#3a64c0','#22408a','#142656'),u:'#ffe080',v:'#b89030',...legs('#6a6a80','#4a4a60','#2c2c40'),...SH_BR});
npc('hunter','helm','armor',{a:'#d8c8b8',b:'#a89888',c:'#786858',d:'#4e4034',j:'#c83a3a',l:'#7a1c22',...cl('#c84a4a','#982e34','#681e24','#3e1014'),u:'#e8d0a0',v:'#a8885a',...legs('#6a5a4a','#4a3a2e','#2e2420'),...SH_BR});
npc('guard_royal','helm','armor',{a:'#fff8e0',b:'#ffe080',c:'#c89a30',d:'#8a6418',j:'#3a64e0',l:'#1e3a9a',...cl('#4a7aec','#2e54c4','#1c368c','#0e1e58'),u:'#ffe080',v:'#c09030',...legs('#3a4a8a','#28346a','#1a2248'),...shoes('#c09030','#7a5a18')});
npc('sailor','bandana','tunic',{...BROWN_HAIR,...hatc('#f4f4ff','#c8d0e8','#8a94b8','#5a6488'),...cl('#ffffff','#dce4f4','#a8b4d0','#6a7898'),u:'#3a5ac8',v:'#1e3080',...legs('#3a5ac8','#26408e','#162658'),...SH_BR});
npc('farmer','straw','tunic',{...BROWN_HAIR,...hatc('#fff0a0','#e8c860','#b8963a','#7a5c1c'),u:'#d84a4a',v:'#8a2228',...cl('#c8a870','#9a7a48','#6a502c','#3e2c16'),...legs('#5a7ab0','#3e5888','#26385a'),...SH_BR});
npc('chef','bun','tunic',{...hair('#ffffff','#e8e8f0','#c0c0d0','#8a8aa0'),...cl('#ffffff','#e8e8f0','#c0c0d0','#8a8aa0'),u:'#e84a4a',v:'#9a2228',...legs('#3a3a4a','#26262e','#16161c'),...SH_BR});
npc('dwarf_a','elder','armor',{...hair('#e87a3a','#b84e1c','#7a2e0c','#4a1804'),a:'#e87a3a',b:'#c85a24',c:'#8a3a12',d:'#5a2008',...cl('#8a7a6a','#6a5a4a','#4a3e32','#2c241c'),u:'#ffd060',v:'#a07820',...LEG_BR,...SH_BR});
npc('dwarf_b','elder','armor',{...hair('#c8c8c8','#9a9aa0','#6a6a74','#40404a'),a:'#d8d8d8',b:'#b0b0b8',c:'#80808c',d:'#50505c',...cl('#6a8a5a','#4a6a3e','#2e4a26','#1a2c16'),u:'#c8a070',v:'#8a6a40',...LEG_BR,...SH_BR});
npc('barkeep','short','tunic',{...BLACK_HAIR,...cl('#ffffff','#e4e4ec','#b4b4c4','#7a7a90'),u:'#3a2a2a',v:'#1a1010',...legs('#3a3a4a','#26262e','#16161c'),...SH_BR});
npc('theater_boss','tophat','robe',{...GREY,...hatc('#5a4a6a','#3a2e4a','#241c30','#140e1c'),u:'#d83a4a',v:'#8a1a28',...cl('#b04ad0','#8030a8','#561c78','#300c48'),...SH_BR});
/* ======================= monster troupe ======================= */
npc('tr_goblin','goblin','tunic',{...SKIN_GREEN,a:'#c8c8d4',b:'#9a9aaa',c:'#6a6a7c',d:'#44445a',y:'#ffe040',...cl('#c8a070','#9a7448','#6a4c2c','#402c16'),u:'#8a6a4a',v:'#5a4430',...legs('#7a6a5a','#5a4a3e','#3a2e24'),...SH_BR});
npc('tr_orc','goblin','armor',{1:'#c8b890',2:'#a89060',3:'#7a6438',4:'#4a3a1e',a:'#8a8a9a',b:'#6a6a7a',c:'#4a4a5a',d:'#2a2a3a',y:'#ff6040',...cl('#8a6a4a','#6a4a30','#4a321e','#2c1c10'),u:'#c0a070',v:'#806040',...LEG_BR,...SH_BR});
npc('tr_mummy','mummy','robe',{a:'#fffaf0',b:'#e8dcc4',c:'#bcac90',d:'#847458',y:'#ffe080',...cl('#fffaf0','#e8dcc4','#bcac90','#847458'),u:'#d8c8a8',v:'#a89878',...SH_BR});
npc('tr_zombie','mummy','tunic',{1:'#c8e0b0',2:'#98b880',3:'#6a8858',4:'#405834',a:'#f0ead8',b:'#d0c8b0',c:'#a09880',d:'#6a6450',y:'#ff6a6a',...cl('#8a9a7a','#6a7a5a','#4a5a3e','#2c3a24'),u:'#f0ead8',v:'#b0a890',...legs('#6a6a7a','#4a4a5a','#2e2e3e'),...SH_BR});
{const b=D.sprites.honest_v1||D.sprites.honest;D.sprites.tr_skeleton={...b,pal:{...b.pal,y:'#ece0c8',u:'#ece0c8',e:'#a88a6a',f:'#7a5e44',g:'#54402c',h:'#30241a',r:'#8a6a4a',s:'#d8c8a8',t:'#a89878',w:'#ece0c8',x:'#c4b292'}};REG.push('tr_skeleton');}
/* blob-shaped troupe members are drawn with the toolkit */
function blobSprite(id,draw,pal,w=16,h=24){
  const mk=dir=>{const p=A.pix(w,h);draw(p,dir,0);return p.rows();},mk2=dir=>{const p=A.pix(w,h);draw(p,dir,1);return p.rows();};
  D.sprites[id]={type:'frames',pal,front:[mk('F'),mk2('F')],side:[mk('S'),mk2('S')],back:[mk('B'),mk2('B')]};REG.push(id);}
const slimeDraw=(sz,extra)=>(p,dir,f)=>{const cy=24-sz*.62+(f?1:0),rx=sz*.55+(f?.6:0),ry=sz*.6-(f?1:0);
  p.ell(8,cy,rx,ry,'a').rect(8-rx+1,23,rx*2-2,1,'a');
  if(dir==='F'){p.set(6,cy,'k').set(10,cy,'k').set(6,cy-1,'z').set(10,cy-1,'z').set(7,cy+2,'m').set(8,cy+2,'m').set(9,cy+2,'m');p.set(5,cy-3,'s').set(6,cy-4,'s');}
  if(dir==='S'){p.set(5,cy,'k').set(5,cy-1,'z').set(4,cy+2,'m').set(5,cy+2,'m');p.set(5,cy-3,'s');}
  if(extra)extra(p,dir,cy,rx,ry);};
const SLIME={a:'*#7ad8f8',k:'#1a2a48',z:'#ffffff',m:'#3a4a7a',s:'#e0fcff'};
blobSprite('tr_slime',slimeDraw(12),SLIME);
blobSprite('pururu',slimeDraw(10,(p,dir,cy,rx,ry)=>{const t=Math.round(cy-ry);p.ell(8,t,4,2.2,'c').rect(5,t,7,1,'d').set(8,t-3,'d').set(8,t-2,'c');}),{...SLIME,c:'*#b07840',d:'#6a4018'});
blobSprite('pururu_cape',slimeDraw(10,(p,dir,cy,rx,ry)=>{const t=Math.round(cy-ry);p.ell(8,t,4,2.2,'c').rect(5,t,7,1,'d').set(8,t-3,'d').set(8,t-2,'c');
  if(dir!=='F')p.poly([[3,cy-1],[13,cy-1],[15,23],[1,23]],'r');else{p.rect(3,cy+3,2,1,'r');p.rect(11,cy+3,2,1,'r');}}),{...SLIME,c:'*#b07840',d:'#6a4018',r:'*#e03a4a'});
blobSprite('surako',slimeDraw(15,(p,dir,cy)=>{if(dir!=='B'){p.on('a',q=>q.rect(2,cy+3,13,8,'w'));p.on('w',q=>q.rect(2,cy+3,13,1,'v'));}else p.on('a',q=>q.rect(3,cy+2,11,1,'w'));}),{...SLIME,a:'*#8ae4ff',w:'*#ffffff',v:'#c8d0e0'});
blobSprite('tr_bat',(p,dir,f)=>{const y=10+(f?1:0);p.ell(8,y,3.2,3,'a');const wy=f?y-3:y+1;
  p.poly([[6,y],[0,wy],[1,wy+3],[3,wy+2],[4,y+2]],'w').poly([[10,y],[16,wy],[15,wy+3],[13,wy+2],[12,y+2]],'w');
  p.set(7,y-3,'a').set(9,y-3,'a');if(dir==='F'){p.set(7,y,'y').set(9,y,'y').set(8,y+2,'z');}if(dir==='S'){p.set(6,y,'y');}},{a:'*#7a5aa0',w:'*#5a3e80',y:'#ffe040',z:'#ffffff'});
/* ======================= scrapped world (没界) ======================= */
{const base=D.sprites.townman;
 D.sprites.temp_villager={...base,pal:A.whitePal(base.pal)};REG.push('temp_villager');}
npc('hero_a','short','armor',{...hair('#5a4a3a','#3a2e22','#241a12','#140e08'),1:'#f8c890',2:'#e0a060',3:'#b06a3a',4:'#7a3e1c',a:'#f8c890',b:'#e0a060',c:'#b06a3a',d:'#7a3e1c',...cl('#d84a3a','#a8302a','#781c1c','#480c10'),u:'#ffe080',v:'#b89030',...LEG_BR,...SH_BR});
npc('hero_b','long','dress',{...hair('#ff9ad0','#f060a8','#b83a7a','#701c48'),...cl('#ffe0f0','#ffa8d0','#e070a8','#a03a70'),a:'#ffffff',b:'#fff0f8',c:'#ffc8e4',d:'#d890b8',u:'#ffe080',v:'#c09030',...shoes('#ff6aa0','#a02a5a')});
blobSprite('hero_c',(p,dir,f)=>{const s=f?1:0;
  if(dir==='S'||dir==='F'&&false){}
  p.ell(8,15,5,4,'a');p.ell(8,8,4,3.6,'a');p.ell(4,7,1.6,3,'e').ell(12,7,1.6,3,'e');
  p.rect(4,18,2,5-s,'a').rect(10,18,2,4+s,'a');p.rect(6,19,4,1,'r');
  if(dir==='F'){p.set(6,8,'k').set(10,8,'k').set(8,10,'k').set(8,11,'m');}
  if(dir==='B'){p.set(8,13,'e').set(8,12,'e');}
  if(dir==='S'){p.ell(4,10,2,1.5,'a');p.set(3,10,'k').set(6,8,'k');}
  p.rect(5,5,6,1,'h').set(7,4,'h');},{a:'*#e8c89a',e:'*#a8784a',k:'#1a1420',m:'#ff7a8a',r:'#d83a4a',h:'#c0c0d0'});
npc('hero_d','short','tunic',{...hair('#8a8a8a','#6a6a6a','#4a4a4a','#2e2e2e'),...cl('#b0b0b0','#8a8a8a','#646464','#404040'),u:'#c8c8c8',v:'#8a8a8a',...legs('#7a7a7a','#5a5a5a','#3a3a3a'),...shoes('#5a5a5a','#2e2e2e')});
{const base=D.sprites.merchant;D.sprites.botsu_merchant={...base,pal:A.sketchPal(base.pal)};REG.push('botsu_merchant');}
/* ======================= named NPCs ======================= */
const KINGPAL={...GREY,a:'#ffffff',b:'#f0f0f4',c:'#c8c8d4',d:'#8a8a9a',...hatc('#fff0a0','#f0c040','#b88a20','#7a5810'),...cl('#e84a5a','#b02c3c','#7a1a28','#4a0c18'),u:'#ffffff',v:'#c8c8d4',...shoes('#7a4a2a','#42240e')};
npc('king','crown','robe',KINGPAL);
npc('king_apron','crown','robe',{...KINGPAL,...cl('#8ad87a','#4aa84a','#2e7a34','#1a4a20'),u:'#f4f0d8',v:'#b8a878'});
npc('king_red','crown','robe',{...KINGPAL,k:'#ff2030',...cl('#c82030','#901020','#600814','#38040a'),u:'#ff4a4a',v:'#a01020'});
npc('valerius','glasses','robe',{...hair('#6a6070','#4a4256','#2e283a','#1a1424'),y:'#ffd040',...cl('#b080d8','#8050b0','#5a3480','#341c50'),u:'#ffe080',v:'#b89030',...SH_BR});
npc('bertrand','plumehelm','armor',{a:'#e8ecf8',b:'#b8c0d8',c:'#8890b0',d:'#56607e',j:'#ff4a4a',l:'#a01c28',...cl('#c84a4a','#982e34','#681e24','#3e1014'),u:'#ffe080',v:'#b89030',...LEG_BR,...SH_BR});
npc('bertrand_prison','short','tunic',{...hair('#6a5a4a','#4a3e30','#2e261c','#1a140c'),...cl('#f0f0e8','#c8c8c0','#9a9a92','#5a5a54'),u:'#5a5a54',v:'#3a3a34',...legs('#c8c8c0','#9a9a92','#5a5a54'),...SH_BR});
npc('thomas','oldhat','robe',{...GREY,a:'#ffffff',b:'#f0f0f4',c:'#c8c8d4',d:'#8a8a9a',...hatc('#8a7a6a','#6a5a4a','#4a3e30','#2e261c'),u:'#e83a4a',v:'#9a1c28',...cl('#a8a088','#7e7862','#565240','#343026'),...SH_BR});
npc('thomas_glow','oldhat','robe',{...GREY,a:'#ffffff',b:'#ffffff',c:'#e8f0ff',d:'#b8c8f0',...hatc('#fff8e0','#f0e8d0','#d0c8b0','#a8a090'),u:'#ff8a9a',v:'#e04a5a',...cl('#ffffff','#f4f4ff','#d8dcf4','#b0b8e0'),w:'#f0f0ff',x:'#c8d0f0'});
npc('garon','short','armor',{...BLACK_HAIR,4:'#3a2e2a',a:'#d8dce8',b:'#a0a8c0',c:'#707894',d:'#464e68',...cl('#8a8a9a','#646474','#444454','#2a2a38'),u:'#ffd060',v:'#b08a20',...legs('#5a5a6a','#3e3e4c','#26262e'),...SH_BR});
npc('garon_red','short','armor',{...BLACK_HAIR,k:'#ff2030',a:'#ffb0b0',b:'#e06060',c:'#a03030',d:'#601818',...cl('#a03a3a','#7a2a2a','#541c1c','#300e0e'),u:'#ff4a4a',v:'#a01020',...legs('#5a3a3a','#3e2626','#261616'),...SH_BR});
npc('gustav','glasses','armor',{...hair('#e87a3a','#b84e1c','#7a2e0c','#4a1804'),3:'#e8806a',y:'#d8d8e8',a:'#e87a3a',b:'#c85a24',c:'#8a3a12',d:'#5a2008',...cl('#7a6a5a','#5a4a3e','#3e3228','#241c16'),u:'#ffd060',v:'#a07820',...LEG_BR,...SH_BR});
npc('anne','long','tunic',{...hair('#a8703c','#7e4c22','#523010','#301a06'),3:'#a08070',...cl('#e8b880','#c08a50','#8a5e30','#543618'),u:'#6a5040',v:'#3a2a20',...legs('#6a6070','#4a4250','#2e2834'),...shoes('#8a6a5a','#4a3428')});
npc('dahlia','bun','dress',{...hair('#c86a3a','#9a4420','#6a2a10','#3e1606'),...cl('#c87a5a','#a0563c','#743826','#481e12'),a:'#ffffff',b:'#f4f0e8',c:'#d8ccb8',d:'#a89878',u:'#ffe080',v:'#b89030',...SH_BR});
npc('mina','bandana','dress',{...hair('#c88a50','#9a5e2c','#6a3c16','#3e200a'),...hatc('#ffffff','#eeeeee','#c8c8d0','#8a8a98'),...cl('#ffc8a0','#f09a6a','#c06a3e','#7a3a1c'),a:'#ffffff',b:'#fff4e8',c:'#e8d0b8',d:'#b09878',u:'#ffffff',v:'#d8d8e0',...SH_BR});
npc('mina_bride','long','dress',{...hair('#c88a50','#9a5e2c','#6a3c16','#3e200a'),...cl('#ffffff','#f0f0fa','#ccd0e4','#9a9ec0'),a:'#ffffff',b:'#fafaff',c:'#e0e4f4',d:'#b0b8d8',u:'#ffd0e0',v:'#e08aa8',...shoes('#ffffff','#c8c8d8')});
npc('jean','helm','armor',{a:'#d8c8b8',b:'#a89888',c:'#786858',d:'#4e4034',j:'#c83a3a',l:'#7a1c22',...cl('#c84a4a','#982e34','#681e24','#3e1014'),u:'#e8d0a0',v:'#a8885a',...LEG_BR,...SH_BR});
npc('jean_formal','short','robe',{...BROWN_HAIR,...cl('#4a4a6a','#34344e','#222236','#141424'),u:'#ffffff',v:'#d0d0dc',...SH_BR});
const POKKO={...SKIN_GREEN,a:'#c8c8d4',b:'#9a9aaa',c:'#6a6a7c',d:'#44445a',y:'#ffe040',...cl('#c8a070','#9a7448','#6a4c2c','#402c16'),u:'#c08a50',v:'#7a5430',...legs('#7a6a5a','#5a4a3e','#3a2e24'),...SH_BR};
npc('pokko','goblin','tunic',POKKO);
npc('pokko_hat','cap','tunic',{...POKKO,...hair('#d8f0a0','#a8d070','#6a9a40','#3e6424'),...hatc('#8a6ad8','#6a4ab0','#4a2e80','#2c1a50')});
npc('pokko_guard','goblin','armor',{...POKKO,a:'#fff8e0',b:'#ffe080',c:'#c89a30',d:'#8a6418',...cl('#4a7aec','#2e54c4','#1c368c','#0e1e58'),u:'#ffe080',v:'#c09030'});
npc('timo','beret','tunic',{...BROWN_HAIR,...hatc('#e84a5a','#b82c3c','#7a1a28','#4a0c18'),...cl('#ffffff','#e8e4f0','#c0b8d0','#8a80a0'),u:'#4ab0ff',v:'#ffd040',...legs('#6a7ab0','#4a5888','#2e3a5a'),...SH_BR});
npc('dossun','headband','armor',{...SKIN_BLUE,...hair('#3a3a5a','#26263e','#16162a','#0c0c18'),u:'#ffffff',v:'#d8d8e8',a:'#8aa8f0',b:'#5470c0',c:'#3a4e98',d:'#22306a',...cl('#c8a070','#9a7448','#6a4c2c','#402c16'),...legs('#6a5a4a','#4a3e30','#2e261c'),...SH_BR});
npc('hotai','mummy','robe',{a:'#fffaf0',b:'#e8dcc4',c:'#bcac90',d:'#847458',y:'#d8d8e8',...cl('#8a7ab0','#665888','#463c60','#2a223c'),u:'#ffe080',v:'#b89030',...SH_BR});
npc('dominic','helm','armor',{a:'#6a6070',b:'#4a4256',c:'#302a3c',d:'#1c1828',j:'#c8a040',l:'#8a6a20',...cl('#5a5068','#3e364c','#282234','#16121e'),u:'#c8a040',v:'#8a6a20',...legs('#3a3448','#26222e','#16141c'),...SH_BR});
npc('dominic_bare','short','armor',{...hair('#6a5a4a','#4a3e30','#2e261c','#1a140c'),4:'#5a4a40',a:'#6a6070',b:'#4a4256',c:'#302a3c',d:'#1c1828',...cl('#5a5068','#3e364c','#282234','#16121e'),u:'#c8a040',v:'#8a6a20',...legs('#3a3448','#26222e','#16141c'),...SH_BR});
npc('gordon','tophat','robe',{...BLACK_HAIR,...hatc('#4a4a5a','#32323e','#22222c','#14141c'),u:'#c8c8d4',v:'#8a8a9a',...cl('#8a8a9a','#646474','#444454','#2a2a38'),...SH_BR});
npc('johan','straw','tunic',{...GREY,...hatc('#fff0a0','#e8c860','#b8963a','#7a5c1c'),u:'#6a9a4a',v:'#3a6a2a',...cl('#b8a888','#8a7a5e','#5e523e','#383022'),...LEG_BR,...SH_BR});
/* cat minister, ferry turtle, the test god, the narrator: hand-built with the toolkit */
blobSprite('nyankov',(p,dir,f)=>{const s=f?1:0;
  p.ell(8,17,6.5,6+s*.3,'a');p.ell(8,9,5,4.2,'a');p.poly([[3,7],[4,2],[7,6]],'a').poly([[13,7],[12,2],[9,6]],'a');
  p.set(4,4,'e').set(12,4,'e');p.rect(4,22,3,2,'a').rect(10,22,3,2,'a');
  if(dir!=='B'){p.rect(5,13,7,1,'r');p.ell(8,15,1.6,1.6,'y');}
  if(dir==='F'){p.rect(5,9,2,1,'k').rect(10,9,2,1,'k');p.set(8,11,'n').set(7,12,'k').set(9,12,'k');p.set(2,11,'w').set(1,10,'w').set(14,11,'w').set(15,10,'w');p.on('a',q=>q.stripes('a','A',3,'h',1).rect(6,6,5,1,'a'));}
  if(dir==='S'){p.rect(4,9,2,1,'k');p.set(3,11,'n');}
  if(dir==='B'){p.path([[12,20],[15,17],[15,14]],'a',2);p.on('a',q=>q.stripes('a','A',3,'h',1));}
  },{a:'*#a8a8b8',A:{g:'a',o:1},e:'#ffb0c0',k:'#2a2430',n:'#ff8aa0',w:'#e8e8f0',r:'#c83a4a',y:'#ffe060'});
{const p=A.pix(36,30);
 p.ell(18,20,16,8,'s');p.on('s',q=>q.stripes('s','S',4,'d').stripes('s','S',4,'a'));
 p.ell(4,20,4,3.4,'h');p.set(2,19,'k');p.rect(6,26,4,3,'h').rect(26,26,4,3,'h');
 p.rect(10,6,16,9,'w').poly([[8,7],[18,0],[28,7]],'r');p.rect(16,10,4,5,'d');p.rect(11,9,3,3,'y').rect(22,9,3,3,'y');
 p.path([[27,8],[31,4]],'k').ell(31.5,6,1.6,2,'l');
 D.sprites.okame={type:'static',rows:p.rows(),pal:{s:'*#7aa86a',S:{g:'s',o:1},h:'*#a8c890',k:'#1a2018',w:'*#d8b080',r:'*#c84a3a',d:'#5a3a20',y:'#ffe890',l:'*#ff7050'},scale:2};REG.push('okame');}
{const p=A.pix(20,22);p.ell(10,10,9,9,'g');p.ell(10,10,7,7,'a');p.rect(6,9,2,1,'k').rect(12,9,2,1,'k').set(7,8,'k').set(12,8,'k');p.path([[8,13],[10,14],[12,13]],'k');
 D.sprites.testgod={type:'static',rows:p.rows(),pal:{a:'#ffffff',g:'#fff2b0',k:'#5a5a7a'},scale:2};REG.push('testgod');}
{const p=A.pix(26,30);p.poly([[2,10],[13,13],[24,10],[24,26],[13,29],[2,26]],'b');p.poly([[3,11],[12,13.5],[12,27],[3,25]],'p').poly([[14,13.5],[23,11],[23,25],[14,27]],'p');
 p.on('p',q=>q.stripes('p','P',2,'h'));p.ell(13,6,5,5.5,'m');p.rect(10,5,2,1,'k').rect(15,5,2,1,'k');p.path([[11,9],[13,10],[15,9]],'k');
 p.path([[20,2],[23,0],[25,1],[21,8],[19,12]],'q',2);
 D.sprites.narrator={type:'static',rows:p.rows(),pal:{b:'*#7a3a2a',p:'*#fffaf0',P:'#d8ccb8',m:'#f8f8ff',k:'#2a2034',q:'*#e8e8f8',h:'#ccc'},scale:2};REG.push('narrator');}
/* chapter-6 white versions */
npc('king_white','crown','robe',A.whitePal(KINGPAL));
npc('pokko_white','goblin','tunic',A.partWhite(POKKO,['1','2','e','f','g','h','r','s','t']));
for(const id of REG.slice()){const b=D.sprites[id];if(!b||id.endsWith('_white')||D.sprites[id+'_white'])continue;D.sprites[id+'_white']={...b,pal:A.whitePal(b.pal)};}
G.art2.npcIds=REG;
})();
