/* data/main/tilesets.js — tilesets used by the main pack maps (placeholder look built from the engine painters).
   The artist may replace any of them in art_tiles.js by defining the same id with the SAME tile characters
   (characters per set are listed in README.md). Also: placeholder sprites (ph_*) and sprite aliases for NPC ids the
   art pass has not delivered yet. */
(()=>{
const G=GAME,D=G.def,T=G.tiles,P=T.presets,U=G.U;
const {disc,speck,treeAt,mountainAt,brick,waterBox}=T;
const def=(id,v)=>{if(!D.tilesets[id])D.tilesets[id]=v;};

/* ---------- world: extra location icons ---------- */
const WP=P.WORLD_P;
function worldExtra(Pal){
  const sh=(g,x,y,w)=>T.art.shadowEl(g,x+17,y+29,w,2,.28);
  return{
    'G':{name:'gate',noEnc:true,terrain:'auto',tall:6,obj:(g,x,y,c)=>{sh(g,x,y,13);const k='#1a1424',A=T.art.AP(g,x,y),st=Pal.stone,ss=Pal.stoneSh;A(1,1,14,14,k);A(2,2,4,12,st);A(10,2,4,12,st);A(4,2,2,12,ss);A(12,2,2,12,ss);A(2,2,12,3,st);A(2,2,12,1,T.art.lt(st,.3));
      A(6,7,4,7,'#2a1810');A(6,6,4,1,ss);A(1,-2,14,3,k);A(2,-1,12,2,Pal.roof);A(2,-1,12,1,T.art.lt(Pal.roof,.25));for(let i=2;i<14;i+=3)A(i,0,1,2,T.art.dk(Pal.roof,.3));}},
    'Y':{name:'shrine',noEnc:true,terrain:'auto',tall:4,obj:(g,x,y,c)=>{const C=T.build.crownSpr;g.drawImage(C(Pal,4,1,0),x,y+4);g.drawImage(C(Pal,4,2,0),x+14,y+2);sh(g,x,y,8);
      const A=T.art.AP(g,x,y);A(4,2,8,13,'#1a1424');A(5,4,6,10,'#e8e0c8');A(9,4,2,10,'#c0b498');A(7,6,2,8,'#c83828');A(3,1,10,3,'#8a2a20');A(4,0,8,2,'#c83828');A(5,0,4,1,'#e85a48');}},
    'O':{name:'spot',noEnc:true,terrain:'auto',anim:2,objAnim:2,obj:(g,x,y,c)=>{const gr=g.createRadialGradient(x+16,y+16,1,x+16,y+16,14);gr.addColorStop(0,c.fr?'rgba(255,250,200,.9)':'rgba(255,230,120,.8)');gr.addColorStop(1,'rgba(255,230,120,0)');g.fillStyle=gr;g.fillRect(x,y,32,32);disc(g,x+16,y+16,3,'#ffffff');}},
    'Z':{name:'rift',terrain:'auto',anim:2,objAnim:2,obj:(g,x,y,c)=>{disc(g,x+16,y+16,12,'#000');disc(g,x+16,y+16,8,c.fr?'#ff60c0':'#a030a0');disc(g,x+16,y+16,4,'#000');}},
  };
}
def('tsw_main',{base:'world',tiles:worldExtra(WP)});
const WHITE={sea:'#8a9ab8',seaHi:'#b0c0d8',foam:'#ffffff',river:'#9aaac8',riverHi:'#c8d4e8',grass:'#eeeeea',grassHi:['#d8d8d4','#ffffff'],hill:'#c8c8c4',
  road:'#e0ded8',roadHi:['#cac8c2','#f4f2ee'],treeDark:'#9a9a9a',tree:'#d4d4d0',treeHi:'#f4f4f0',trunk:'#a0a0a0',mtnSnow:'#ffffff',mtnSnowSh:'#d0d0d8',
  mtnRock:'#c8c8c8',mtnRockSh:'#a0a0a8',mtnEdge:'#707078',sand:'#f0eee6',sandHi:['#dcdad2','#ffffff'],snow:'#fafafa',snowHi:['#e6e6ea','#ffffff'],
  swamp:'#d0d0cc',swampHi:['#e4e4e0','#b8b8b4'],wall:'#f4f4f4',roof:'#c0c0c0',stone:'#e0e0e0',stoneSh:'#b0b0b0'};
def('tsw_white',(()=>{const s=P.worldSet({...WP,...WHITE});Object.assign(s.tiles,worldExtra({...WP,...WHITE}));return s;})());
/* chapter 5: normal world + white variants of land tiles (a b e f g j u) for the W5 band */
def('tsw_c5',(()=>{const w=P.worldSet({...WP,...WHITE}).tiles;return{base:'tsw_main',tiles:{a:w['.'],b:w['T'],e:w['n'],f:w['s'],g:w['w'],j:w[':'],u:w['^']}};})());

/* ---------- the other world (没界): pencil sketch on paper ---------- */
const paper=(g,x,y,c,base)=>{g.fillStyle=base||'#e8e4d8';g.fillRect(x,y,32,32);};
def('tsw_other',{bg:'#101014',fill:'#',tiles:{
  '#':{solid:true,noFly:false,draw:(g,x,y)=>{g.fillStyle='#14141a';g.fillRect(x,y,32,32);}},
  ',':{land:true,draw:(g,x,y,c)=>{paper(g,x,y,c);U.srand?null:null;g.fillStyle='#9a9890';for(let i=0;i<5;i++){const a=(c.seed*7+i*13)%26,b=(c.seed*3+i*11)%24;g.fillRect(x+a+2,y+b+4,2,4);g.fillRect(x+a+4,y+b+2,2,4);}}},
  'x':{land:true,draw:(g,x,y)=>{g.fillStyle='#dfe4e8';g.fillRect(x,y,32,32);g.fillStyle='#a8c0d8';for(let i=0;i<32;i+=8){g.fillRect(x+i,y,1,32);g.fillRect(x,y+i,32,1);}}},
  '?':{land:true,draw:(g,x,y)=>{for(let j=0;j<2;j++)for(let i=0;i<2;i++){g.fillStyle=(i+j)%2?'#000':'#ff40d0';g.fillRect(x+i*16,y+j*16,16,16);}}},
  '^':{solid:true,draw:(g,x,y,c)=>{paper(g,x,y,c);g.fillStyle='#ffffff';g.fillRect(x+4,y+4,24,24);g.fillStyle='#c8b8b8';g.fillRect(x+4,y+26,24,2);g.fillRect(x+2,y+6,2,20);}},
  '-':{land:true,noEnc:true,draw:(g,x,y,c)=>{paper(g,x,y,c);g.fillStyle='#606068';g.fillRect(x,y+12,32,2);g.fillRect(x,y+20,32,2);g.fillStyle='#d0ccc0';g.fillRect(x,y+14,32,6);}},
  'B':{noEnc:true,draw:(g,x,y,c)=>{paper(g,x,y,c);g.strokeStyle='#505058';g.lineWidth=2;g.strokeRect(x+4,y+12,12,14);g.strokeRect(x+18,y+8,10,18);g.beginPath();g.moveTo(x+3,y+12);g.lineTo(x+10,y+5);g.lineTo(x+17,y+12);g.stroke();}},
  'c':{noEnc:true,anim:2,draw:(g,x,y,c)=>{paper(g,x,y,c);g.fillStyle=c.fr?'#ff60c0':'#ffe060';g.fillRect(x+4,y+8,24,18);g.fillStyle='#202028';g.fillRect(x+8,y+12,16,10);g.fillStyle='#fff';g.fillRect(x+10,y+14,3,6);g.fillRect(x+15,y+14,3,6);g.fillRect(x+20,y+14,3,6);}},
  'O':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#dfe4e8';g.fillRect(x,y,32,32);g.fillStyle='#808088';g.fillRect(x+8,y+6,16,22);g.fillStyle='#a0a0a8';g.fillRect(x+10,y+8,12,6);g.fillStyle='#404048';g.fillRect(x+12,y+18,8,10);}},
  'E':{noEnc:true,anim:2,draw:(g,x,y,c)=>{g.fillStyle='#dfe4e8';g.fillRect(x,y,32,32);g.fillStyle='#c02020';g.fillRect(x+6,y+4,20,26);g.fillStyle=c.fr?'#ffffff':'#ffe0e0';g.fillRect(x+10,y+8,12,22);}},
  'Z':{noEnc:true,anim:2,draw:(g,x,y,c)=>{for(let j=0;j<2;j++)for(let i=0;i<2;i++){g.fillStyle=(i+j+c.fr)%2?'#000':'#ff40d0';g.fillRect(x+i*16,y+j*16,16,16);}disc(g,x+16,y+16,6,'#fff');}},
}});

/* ---------- towns ---------- */
const TB=T.tileset("town").tiles;
def('ts_yarare',{base:'town',tiles:{
  '.':{draw:(g,x,y,c)=>speck(g,x,y,'#eef2f8',['#d6dce8','#ffffff'],7,c.seed)},
  ',':{draw:(g,x,y,c)=>speck(g,x,y,'#b8a888',['#c8b898','#a89878','#e8ecf4'],9,c.seed)},
  'T':{solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#eef2f8',['#d6dce8','#ffffff'],7,c.seed);treeAt(g,x,y,16,13,12,{tree:'#3a6a5a',treeDark:'#1e3a30',treeHi:'#f4f8ff',trunk:'#5a3a1a'});}},
  'q':{solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#eef2f8',['#d6dce8'],5,c.seed);g.fillStyle='#5a3a1a';g.fillRect(x+2,y+6,2,22);g.fillRect(x+28,y+6,2,22);g.fillRect(x+2,y+6,28,2);const cols=['#e05a5a','#5a8ae0','#f0c040','#60c070'];for(let i=0;i<4;i++){g.fillStyle=cols[(i+c.tx)%4];g.fillRect(x+5+i*6,y+8,5,10+((i+c.ty)%3)*2);}}},
  'm':{solid:true,draw:(g,x,y,c)=>{TB[','].draw(g,x,y,c);g.fillStyle='#3a2414';g.fillRect(x+2,y+4,28,18);g.fillStyle='#e8d090';g.fillRect(x+4,y+6,24,14);g.fillStyle='#5a3a1a';for(let i=0;i<3;i++)g.fillRect(x+7,y+9+i*4,18,2);g.fillStyle='#3a2414';g.fillRect(x+6,y+22,3,8);g.fillRect(x+23,y+22,3,8);}},
}});
def('ts_mitra',{base:'town',tiles:{
  'q':{draw:(g,x,y,c)=>{speck(g,x,y,'#6a4a2a',['#5a3a20','#7a5a34'],8,c.seed);g.fillStyle='#2e6e22';g.fillRect(x+14,y+6,4,6);disc(g,x+16,y+20,9,'#7a3a08');disc(g,x+16,y+19,7,'#e88a20');g.fillStyle='#f8b050';g.fillRect(x+11,y+15,4,4);}},
  'o':{draw:(g,x,y,c)=>{speck(g,x,y,'#6a4a2a',['#5a3a20','#7a5a34'],8,c.seed);g.fillStyle='#3a8a2a';for(let i=0;i<3;i++)g.fillRect(x+4+i*10,y+10+(i%2)*8,6,4);}},
  'j':{solid:true,anim:2,draw:(g,x,y,c)=>{TB['.'].draw(g,x,y,c);g.fillStyle='#2a2a34';g.fillRect(x+15,y+14,2,16);disc(g,x+16,y+12,7,'#7a3a08');disc(g,x+16,y+11,6,c.fr?'#ffb040':'#ff9020');g.fillStyle='#3a1808';g.fillRect(x+12,y+9,3,3);g.fillRect(x+18,y+9,3,3);g.fillRect(x+13,y+14,6,2);}},
}});
def('ts_capital',{base:'town',tiles:{
  ',':{draw:(g,x,y,c)=>{g.fillStyle='#c8c0b0';g.fillRect(x,y,32,32);g.fillStyle='#a8a090';g.fillRect(x,y+15,32,2);g.fillRect(x+((c.ty%2)?8:24),y,2,15);g.fillRect(x+((c.ty%2)?22:6),y+17,2,15);}},
  'n':{solid:true,draw:(g,x,y,c)=>{TB[','].draw(g,x,y,c);g.fillStyle='#5a5a6a';g.fillRect(x+15,y,2,30);g.fillStyle=c.tx%2?'#c83838':'#3858c8';g.fillRect(x+17,y+2,12,14);g.fillStyle='#f0c050';g.fillRect(x+21,y+6,4,4);}},
  'm':{solid:true,draw:(g,x,y,c)=>{TB[','].draw(g,x,y,c);const col=['#d84848','#4878d8','#48a858','#d8a838'][(c.tx+c.ty)%4];for(let i=0;i<4;i++){g.fillStyle=i%2?'#f4f0e0':col;g.fillRect(x+i*8,y+2,8,10);}g.fillStyle='#3a2414';g.fillRect(x,y+12,32,2);g.fillStyle='#a87444';g.fillRect(x+2,y+16,28,10);g.fillStyle='#e04040';disc(g,x+10,y+18,3,'#e04040');disc(g,x+20,y+18,3,'#f0a030');}},
  'q':{solid:true,draw:(g,x,y,c)=>{TB[','].draw(g,x,y,c);g.fillStyle='#e8e0c8';g.fillRect(x+6,y+2,20,28);g.fillStyle='#c83828';g.fillRect(x+14,y+4,4,26);g.fillStyle='#7a5a34';g.fillRect(x+4,y+10,24,3);g.fillRect(x+4,y+20,24,3);}},
}});
def('ts_kanna',{base:'town',tiles:{
  '.':{terrain:T.build.mkGrass({grass:'#6a6458',grassHi:['#7e7868','#56504a'],tufts:.35,flowerRate:0},'k_ground')},
  ',':{terrain:T.build.stoneTerr({id:'k_cob',pri:2,tones:['#8a7a62','#7e6e58','#968670'],mortar:'#5a4e40',rim:'#4a4034',cell:[5,4],row:true,s:9})},
  '~':{solid:true,anim:2,draw:(g,x,y,c)=>waterBox(g,x,y,c,'#1a1a3a','#4a4a8a','#3a3640',ch=>ch==='~'||ch==='=')},
  'L':{solid:true,anim:2,draw:(g,x,y,c)=>{brick(g,x,y,'#5a4a40','#3a2e28');g.fillStyle='#1a0a04';g.fillRect(x+6,y+10,20,20);disc(g,x+16,y+22,7,c.fr?'#ff9020':'#ffd040');}},
  'T':{solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#6a6458',['#7a7466'],8,c.seed);mountainAt(g,x,y,{mtnRock:'#7a6a5a',mtnRockSh:'#5a4a3a',mtnSnow:'#9a8a7a',mtnSnowSh:'#7a6a5a',mtnEdge:'#2a2018'});}},
}});
def('ts_botsu',{base:'town',bg:'#e8e4d8',tiles:{
  '.':{draw:(g,x,y,c)=>{g.fillStyle='#ece8dc';g.fillRect(x,y,32,32);g.fillStyle='#b4b0a4';g.fillRect(x+((c.seed*7)%24)+2,y+((c.seed*3)%20)+6,4,2);}},
  ',':{draw:(g,x,y)=>{g.fillStyle='#dfe4e8';g.fillRect(x,y,32,32);g.fillStyle='#a8c0d8';for(let i=0;i<32;i+=8){g.fillRect(x+i,y,1,32);g.fillRect(x,y+i,32,1);}}},
  'h':{solid:true,draw:(g,x,y,c)=>{const roof=!'hdw'.includes(c.at(c.tx,c.ty-1));g.fillStyle='#f4f2ec';g.fillRect(x,y,32,32);g.strokeStyle='#505058';g.lineWidth=2;
    if(roof){g.fillStyle=c.tx%3?'#f0c8c8':'#f4f2ec';g.fillRect(x,y+4,22,26);g.beginPath();g.moveTo(x,y+30);g.lineTo(x+32,y+4);g.stroke();return;}g.strokeRect(x+8,y+8,16,14);g.beginPath();g.moveTo(x+16,y+8);g.lineTo(x+16,y+22);g.stroke();}},
  'w':{solid:true,draw:(g,x,y)=>{g.fillStyle='#f4f2ec';g.fillRect(x,y,32,32);g.fillStyle='#c8e0f0';g.fillRect(x,y,14,32);g.strokeStyle='#505058';g.lineWidth=2;g.strokeRect(x+1,y+1,30,30);}},
  'd':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#f4f2ec';g.fillRect(x,y,32,32);g.strokeStyle='#505058';g.lineWidth=2;g.strokeRect(x+7,y+6,18,26);}},
  'T':{solid:true,draw:(g,x,y)=>{g.fillStyle='#ece8dc';g.fillRect(x,y,32,32);g.strokeStyle='#606068';g.lineWidth=2;g.beginPath();g.arc(x+16,y+12,10,0,7);g.stroke();g.beginPath();g.moveTo(x+16,y+22);g.lineTo(x+16,y+30);g.stroke();}},
  'W':{solid:true,draw:(g,x,y)=>{g.fillStyle='#e0dcd0';g.fillRect(x,y,32,32);g.fillStyle='#909098';g.fillRect(x,y+28,32,2);g.fillStyle='#c0bcb0';for(let i=4;i<28;i+=8)g.fillRect(x,y+i,32,1);}},
  'q':{solid:true,anim:2,draw:(g,x,y,c)=>{g.fillStyle='#dfe4e8';g.fillRect(x,y,32,32);g.fillStyle='#404048';g.fillRect(x+4,y+4,24,20);g.fillStyle=c.fr?'#40c060':'#30a050';g.fillRect(x+6,y+6,20,14);g.fillStyle='#202028';g.fillRect(x+10,y+24,12,6);g.fillStyle='#fff';g.fillRect(x+8,y+8,2,2);}},
  'm':{solid:true,draw:(g,x,y)=>{g.fillStyle='#ece8dc';g.fillRect(x,y,32,32);g.fillStyle='#f8f8f0';for(let i=0;i<4;i++){g.fillRect(x+3+i*2,y+4+i*6,22,8);}g.fillStyle='#c02020';g.fillRect(x+8,y+10,14,2);g.fillRect(x+14,y+4,2,14);}},
}});
/* white (chapter 6) versions of the towns use the same chars with a tint on the map: chapter builders set {tint} via patchMap */

/* ---------- castles / interiors ---------- */
def('ts_demon',{base:'castle',tiles:{
  '.':{draw:(g,x,y,c)=>{g.fillStyle='#3a2a3e';g.fillRect(x,y,32,32);g.fillStyle='#2e2032';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);g.fillStyle='#4a3a50';g.fillRect(x,y,15,2);}},
  '#':{solid:true,draw:(g,x,y)=>brick(g,x,y,'#2a1a2e','#1a0e1e','#4a2a4e')},
  'w':{solid:true,draw:(g,x,y)=>{brick(g,x,y,'#2a1a2e','#1a0e1e','#4a2a4e');g.fillStyle='#1a0e1e';g.fillRect(x+8,y+2,16,24);g.fillStyle='#c83838';g.fillRect(x+10,y+4,6,10);g.fillStyle='#f0c050';g.fillRect(x+16,y+4,6,10);g.fillStyle='#3858c8';g.fillRect(x+10,y+14,12,10);}},
  'S':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#1a0e1e';g.fillRect(x,y,32,32);for(let i=0;i<4;i++){g.fillStyle=i%2?'#6a4a6e':'#8a5a8e';g.fillRect(x+2,y+i*8,28,6);}}},
  'q':{solid:true,draw:(g,x,y)=>{g.fillStyle='#3a2a3e';g.fillRect(x,y,32,32);g.fillStyle='#5a1020';g.fillRect(x+2,y+4,28,24);g.fillStyle='#8a1a30';g.fillRect(x+4,y+6,24,10);g.fillStyle='#c8a040';g.fillRect(x+2,y+26,28,2);}},
  'z':{solid:true,anim:2,draw:(g,x,y,c)=>{g.fillStyle='#600818';g.fillRect(x,y,32,32);g.fillStyle='#8a1a2a';for(let i=0;i<32;i+=6)g.fillRect(x+i+(c.fr?1:0),y,3,32);g.fillStyle='#f0c050';g.fillRect(x,y+28,32,4);}},
  'm':{solid:true,draw:(g,x,y,c)=>{g.fillStyle='#3a2a3e';g.fillRect(x,y,32,32);g.fillStyle='#5a3a1a';g.fillRect(x+2,y+2,2,28);g.fillRect(x+28,y+2,2,28);g.fillRect(x+2,y+2,28,2);const cols=['#e05a5a','#5a8ae0','#f0c040','#60c070','#c060c0'];for(let i=0;i<4;i++){g.fillStyle=cols[(i+c.tx+c.ty)%5];g.fillRect(x+5+i*6,y+5,5,16+((i+c.ty)%3)*3);}}},
  'n':{draw:(g,x,y)=>{g.fillStyle='#7a5030';g.fillRect(x,y,32,32);g.fillStyle='#5a3820';for(let i=0;i<4;i++)g.fillRect(x,y+i*8+6,32,2);g.fillStyle='#9a6a40';g.fillRect(x,y,32,2);}},
  'Q':{draw:(g,x,y)=>{g.fillStyle='#3a2a3e';g.fillRect(x,y,32,32);g.fillStyle='#7a1a2a';g.fillRect(x+3,y+8,26,20);g.fillStyle='#a02838';g.fillRect(x+5,y+10,22,8);g.fillStyle='#2a1a2e';g.fillRect(x+3,y+26,26,4);}},
}});
def('ts_theater',{base:'ts_demon',tiles:{
  '.':{draw:(g,x,y)=>{g.fillStyle='#5a3a2a';g.fillRect(x,y,32,32);g.fillStyle='#4a2e20';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);}},
  '#':{solid:true,draw:(g,x,y)=>brick(g,x,y,'#6a4a3a','#4a3024','#8a6a52')},
}});
def('ts_grande',{base:'castle',tiles:{
  '.':{draw:(g,x,y,c)=>{g.fillStyle='#d8d8e4';g.fillRect(x,y,32,32);g.fillStyle='#c0c0d0';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);g.fillStyle='#ececf4';g.fillRect(x,y,15,2);}},
  'r':{draw:(g,x,y,c)=>{g.fillStyle='#d8d8e4';g.fillRect(x,y,32,32);const l=c.at(c.tx-1,c.ty)!=='r',r=c.at(c.tx+1,c.ty)!=='r';g.fillStyle='#2848a8';g.fillRect(x+(l?4:0),y,32-(l?4:0)-(r?4:0),32);g.fillStyle='#f0c050';if(l)g.fillRect(x+4,y,2,32);if(r)g.fillRect(x+26,y,2,32);}},
  '#':{solid:true,draw:(g,x,y)=>brick(g,x,y,'#a8a8bc','#8a8aa0','#c8c8dc')},
  'D':{solid:true,draw:(g,x,y)=>{g.fillStyle='#e8dcc0';g.fillRect(x,y,32,32);g.fillStyle='#3a2010';g.fillRect(x+1,y+1,30,30);g.fillStyle='#7a4a24';g.fillRect(x+3,y+3,26,26);for(let r=0;r<3;r++){for(let i=0;i<6;i++){g.fillStyle=['#c83838','#3858c8','#38a848','#d8b838','#8a48b8','#d87838'][(i+r)%6];g.fillRect(x+4+i*4,y+4+r*9,3,7);}g.fillStyle='#3a2010';g.fillRect(x+3,y+11+r*9,26,2);}}},
  'j':{solid:true,counter:true,draw:(g,x,y)=>{g.fillStyle='#5a5a6a';g.fillRect(x,y,32,32);for(let i=0;i<32;i+=6){g.fillStyle='#2a2a34';g.fillRect(x+i,y,3,32);}}},
  'b':{solid:true,draw:(g,x,y)=>{g.fillStyle='#d8d8e4';g.fillRect(x,y,32,32);g.fillStyle='#3a2010';g.fillRect(x+3,y+1,26,30);g.fillStyle='#f4f0e8';g.fillRect(x+5,y+3,22,8);g.fillStyle='#4a78c8';g.fillRect(x+5,y+12,22,17);}},
  'u':{solid:true,draw:(g,x,y)=>{g.fillStyle='#d8d8e4';g.fillRect(x,y,32,32);g.fillStyle='#3a2010';g.fillRect(x+2,y+6,28,20);g.fillStyle='#c89058';g.fillRect(x+4,y+8,24,12);g.fillStyle='#f4f0e8';g.fillRect(x+8,y+10,10,6);}},
}});
/* ---------- dungeons ---------- */
T.makeCave('ts_gakuya',{dark:'#1a1018',floor:'#5a4436',floorHi:['#6a5242','#4a362a'],wall:'#3a2620',wallHi:'#4e362c',wallSh:'#24160e',ledge:'#5a4030',crystal:'#e06080',crystalHi:'#ffc0d0'});
D.tilesets.ts_gakuya.tiles.m={solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#5a4436',['#6a5242'],6,c.seed);g.fillStyle='#3a2414';g.fillRect(x+2,y+4,2,26);g.fillRect(x+28,y+4,2,26);g.fillRect(x+2,y+4,28,2);const cols=['#e05a5a','#5a8ae0','#f0c040','#60c070','#c060c0'];for(let i=0;i<4;i++){g.fillStyle=cols[(i+c.tx+c.ty)%5];g.fillRect(x+5+i*6,y+7,5,15+((i+c.ty)%3)*3);}}};
D.tilesets.ts_gakuya.tiles.n={draw:(g,x,y)=>{g.fillStyle='#7a5030';g.fillRect(x,y,32,32);g.fillStyle='#5a3820';for(let i=0;i<4;i++)g.fillRect(x,y+i*8+6,32,2);}};
D.tilesets.ts_gakuya.tiles.o={noEnc:true,draw:(g,x,y)=>{g.fillStyle='#7a5030';g.fillRect(x,y,32,32);g.fillStyle='#e0c040';g.fillRect(x+8,y+8,16,16);g.fillStyle='#a08020';g.fillRect(x+10,y+10,12,12);}};
T.makeCave('ts_sewer',{dark:'#0c1014',floor:'#4a5048',floorHi:['#5a6056','#3a4038'],wall:'#3a3430',wallHi:'#4e4640',wallSh:'#221e1a',ledge:'#5a524a',water:'#3a5a3a',waterHi:'#7a9a6a',brick:true,crystal:'#c0b080',crystalHi:'#f0e8c0'});
D.tilesets.ts_sewer.tiles.n={solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#4a5048',['#5a6056'],6,c.seed);for(let i=0;i<5;i++){g.fillStyle=i%2?'#e8e4d8':'#c8c4b8';g.fillRect(x+3+i*2,y+6+i*4,24-i*2,6);}g.fillStyle='#404040';g.fillRect(x+8,y+10,14,1);g.fillRect(x+8,y+20,10,1);}};
T.makeCave('ts_mine',{dark:'#080814',floor:'#3a3a4e',floorHi:['#46465c','#2e2e40'],wall:'#24243a',wallHi:'#34344e',wallSh:'#16162a',ledge:'#3e3e58',water:'#101024',waterHi:'#3a3a6a',crystal:'#60e0ff',crystalHi:'#e0ffff'});
D.tilesets.ts_mine.tiles.n={draw:(g,x,y,c)=>{speck(g,x,y,'#3a3a4e',['#46465c'],6,c.seed);g.fillStyle='#5a3a1a';g.fillRect(x,y+8,32,3);g.fillRect(x,y+21,32,3);g.fillStyle='#8a8a9a';g.fillRect(x+4,y+6,3,20);g.fillRect(x+15,y+6,3,20);g.fillRect(x+26,y+6,3,20);}};
T.makeCave('ts_shrine',{dark:'#0e1410',floor:'#5a6a5a',floorHi:['#687a68','#4a5a4a'],wall:'#3a4a3e',wallHi:'#4a5e4e',wallSh:'#26322a',ledge:'#5a6e5e',water:'#2a5a7a',waterHi:'#7ab0d0',brick:true,crystal:'#f0e0a0',crystalHi:'#fffbe0'});
D.tilesets.ts_shrine.tiles.D={solid:true,draw:TB.D.draw};
D.tilesets.ts_shrine.tiles.P={solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#5a6a5a',['#687a68'],6,c.seed);g.fillStyle='#e8e0c8';g.fillRect(x+10,y+2,12,28);g.fillStyle='#c83828';g.fillRect(x+15,y+2,2,30);g.fillStyle='#bcb49c';g.fillRect(x+18,y+2,4,28);}};
D.tilesets.ts_shrine.tiles.o={noEnc:true,draw:(g,x,y,c)=>{g.fillStyle='#a89a70';g.fillRect(x,y,32,32);g.fillStyle='#e8e0c8';g.fillRect(x+3,y+3,26,26);g.fillStyle='#3a3020';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText('あいうえお'[(c.tx+c.ty)%5],x+16,y+23);g.textAlign='left';}};
D.tilesets.ts_shrine.tiles.T={solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#3a5a3a',['#4a6a4a'],6,c.seed);treeAt(g,x,y,16,13,12,{tree:'#2a6a40',treeDark:'#123a20',treeHi:'#4a9a5a',trunk:'#4a2a10'});}};
D.tilesets.ts_shrine.tiles[',']={draw:(g,x,y,c)=>speck(g,x,y,'#3e6a34',['#4e7e40','#2e5a26'],8,c.seed)};
T.makeCave('ts_tower',{dark:'#c8c8d4',floor:'#e8e8ee',floorHi:['#f4f4f8','#d8d8e0'],wall:'#b8b8c8',wallHi:'#d0d0dc',wallSh:'#9898a8',ledge:'#c8c8d4',water:'#8aa0c0',waterHi:'#c0d0e8',brick:true,crystal:'#ffe090',crystalHi:'#fffbe0'});
D.tilesets.ts_tower.tiles.a={draw:(g,x,y,c)=>{speck(g,x,y,'#e8e8ee',['#f4f4f8'],4,c.seed);g.fillStyle='#8a8aa0';g.beginPath();const d=c.ch;g.moveTo(x+16,y+6);g.lineTo(x+26,y+20);g.lineTo(x+6,y+20);g.fill();}};
for(const[ch,ang]of[['A',0],['V',Math.PI],['<',-Math.PI/2],['>',Math.PI/2]])D.tilesets.ts_tower.tiles[ch]={draw:(g,x,y,c)=>{speck(g,x,y,'#e8e8ee',['#f4f4f8'],4,c.seed);g.save();g.translate(x+16,y+16);g.rotate(ang);g.fillStyle='#7a8ab0';g.beginPath();g.moveTo(0,-10);g.lineTo(9,4);g.lineTo(3,4);g.lineTo(3,10);g.lineTo(-3,10);g.lineTo(-3,4);g.lineTo(-9,4);g.fill();g.restore();}};
D.tilesets.ts_tower.tiles.q={draw:(g,x,y,c)=>{speck(g,x,y,'#e8e8ee',['#f4f4f8'],4,c.seed);g.fillStyle='#c83838';g.fillRect(x+8,y+8,16,16);g.fillStyle='#f08080';g.fillRect(x+10,y+10,12,12);}};
T.makeCave('ts_endroll',{dark:'#000000',floor:'#18181e',floorHi:['#24242c','#101016'],wall:'#000000',wallHi:'#06060a',wallSh:'#000000',ledge:'#000000',water:'#000000',waterHi:'#202030',crystal:'#ffffff',crystalHi:'#ffffff'});
D.tilesets.ts_endroll.tiles['.']={draw:(g,x,y,c)=>{g.fillStyle='#101014';g.fillRect(x,y,32,32);g.fillStyle='#e8e8f0';const n=(c.seed*13)%5;for(let i=0;i<n+2;i++)g.fillRect(x+3+i*5,y+14,3,4);}};
D.tilesets.ts_endroll.tiles.o={draw:(g,x,y,c)=>{g.fillStyle='#302010';g.fillRect(x,y,32,32);g.fillStyle='#ffe090';for(let i=0;i<5;i++)g.fillRect(x+3+i*5,y+13,3,6);}};
D.tilesets.ts_endroll.tiles.n={draw:(g,x,y,c)=>{g.fillStyle='#101014';g.fillRect(x,y,32,32);g.fillStyle='#5a3020';for(let i=0;i<5;i++)g.fillRect(x+3+i*5,y+14,3,4);g.fillStyle='#1a0a06';g.fillRect(x+8,y+12,10,8);}};
T.makeCave('ts_grave',{dark:'#202428',floor:'#c8d0d8',floorHi:['#d8e0e8','#b8c0c8'],wall:'#5a6068',wallHi:'#6a7078',wallSh:'#3a4048',ledge:'#7a8088',water:'#3a4048',waterHi:'#8a9098',crystal:'#a0a8b0',crystalHi:'#e0e8f0'});
D.tilesets.ts_grave.tiles['.']={draw:(g,x,y)=>{g.fillStyle='#d8dee4';g.fillRect(x,y,32,32);g.fillStyle='#a8c0d8';for(let i=0;i<32;i+=8){g.fillRect(x+i,y,1,32);g.fillRect(x,y+i,32,1);}}};
D.tilesets.ts_grave.tiles.q={solid:true,draw:(g,x,y,c)=>{g.fillStyle='#d8dee4';g.fillRect(x,y,32,32);g.fillStyle='#707880';g.fillRect(x+4,y+2,24,26);g.fillStyle='#9aa0a8';g.fillRect(x+6,y+4,20,14);g.fillStyle='#505860';g.fillRect(x+10,y+8,4,8);g.fillRect(x+18,y+6,4,10);g.fillStyle='#e0e4e8';g.font='10px sans-serif';g.fillText('第'+((c.tx*7+c.ty*3)%99+1),x+5,y+26);}};
T.makeCave('ts_unimpl',{dark:'#000',floor:'#000',floorHi:['#000'],wall:'#ff40d0',wallHi:'#ff40d0',wallSh:'#c030a0',ledge:'#ff40d0',water:'#000',waterHi:'#ff40d0',crystal:'#fff',crystalHi:'#fff'});
D.tilesets.ts_unimpl.tiles['.']={draw:(g,x,y)=>{for(let j=0;j<2;j++)for(let i=0;i<2;i++){g.fillStyle=(i+j)%2?'#000':'#ff40d0';g.fillRect(x+i*16,y+j*16,16,16);}}};
D.tilesets.ts_unimpl.tiles['=']={solid:true,draw:D.tilesets.ts_unimpl.tiles['.'].draw};  // invisible wall
D.tilesets.ts_scene={bg:'#000',fill:'x',tiles:{'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},'.':{draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}}}};

/* ---------- adopt the artist's tilesets (art_tiles.js, ids in ASSET_IDS.md) when present ----------
   Map files keep the ts_* ids; each ts_* becomes {base: artist set} and only re-maps the few characters this pack uses
   differently (e.g. our 'q' seat -> artist 'a'). Without art_tiles.js the placeholder sets above are used. */
const has=id=>!!D.tilesets[id];
const res=(set,ch)=>{try{const t=T.tileset(set).tiles[ch];return t&&t.draw?t:null;}catch(e){return null;}};
const pick=(set,ch,flags)=>{const t=res(set,ch);if(!t)return null;const o={...t,...(flags||{})};delete o.ch;return o;};
function adopt(mine,base,map,keep){
  if(!has(base))return;const old=(D.tilesets[mine]&&D.tilesets[mine].tiles)||{};const tiles={};
  for(const ch of keep||[])if(old[ch])tiles[ch]=old[ch];
  for(const ch in map){const[src,flags]=[].concat(map[ch]);const t=pick(base,src,flags);if(t)tiles[ch]=t;}
  D.tilesets[mine]={base,tiles};
}
adopt('tsw_main','world_main',{},['G','Y','O','Z']);
adopt('tsw_white','world_blank',{},[]);if(has('world_blank'))Object.assign(D.tilesets.tsw_white.tiles,worldExtra({...WP,...WHITE}));
if(has('world_blank'))D.tilesets.tsw_c5={base:'tsw_main',tiles:Object.fromEntries([['a','.'],['b','T'],['e','n'],['f','s'],['g','w'],['j',':'],['u','^']].map(([k,v])=>{const t=res('world_blank',v);return[k,{...t,ch:undefined,solid:k==='u',land:k!=='u'}];}))};
if(has('world_other')){const O=D.tilesets.tsw_other.tiles;const a=pick('world_other','.',{land:true});if(a)O[',']=a;const q=pick('world_other','s',{land:true});if(q)O['?']=q;const c=pick('world_other','^',{solid:true});if(c)O['^']=c;}
adopt('ts_yarare','yarare',{},['q','m']);
adopt('ts_mitra','mitra',{q:'P',j:['l',{solid:true}]},['o']);
adopt('ts_capital','capital',{n:['G',{solid:true}],m:['M',{solid:true}]},['q']);
adopt('ts_botsu','botsu',{q:['M',{solid:true}]},['m']);
adopt('ts_demon','theater',{q:['a',{solid:true}],z:['C',{solid:true}],n:'f',m:['h',{solid:true}]},['Q']);
adopt('ts_theater','theater',{q:['a',{solid:true}],z:['C',{solid:true}],n:'f',m:['h',{solid:true}]},['Q']);
adopt('ts_grande','royal',{j:['j',{solid:true,counter:true}]},['b','u']);
if(D.tilesets.ts_grande.tiles.j)D.tilesets.ts_grande.tiles.j.counter=true;
adopt('ts_gakuya','backstage',{m:['h',{solid:true}]},['n','o']);
adopt('ts_sewer','sewer',{},[]);
adopt('ts_mine','mine',{n:'t'},[]);
if(has('temple')){const S=D.tilesets.ts_shrine.tiles;for(const[k,v,f]of[['D','D',{solid:true}],['P','P',{solid:true}],['o','i',{noEnc:true}],['T','W',{solid:true}]]){const t=pick('temple',v,f);if(t)S[k]=t;}}
for(const[i,src]of[['','tower'],['2','tower_2'],['3','tower_3'],['4','tower_4']]){const id='ts_tower'+i;if(id!=='ts_tower'&&!D.tilesets[id])D.tilesets[id]={base:'ts_tower',tiles:{}};
  if(has(src)){const f=pick(src,'.'),w=pick(src,'#',{solid:true});if(i===''){if(f)D.tilesets.ts_tower.tiles['.']=f;if(w)D.tilesets.ts_tower.tiles['#']=w;}else{if(f)D.tilesets[id].tiles['.']=f;if(w)D.tilesets[id].tiles['#']=w;}}}
if(has('endroll')){const E=D.tilesets.ts_endroll.tiles;const a=pick('endroll','.'),b=pick('endroll','*'),n=pick('endroll','b',{solid:false});if(a)E['.']=a;if(b)E.o=b;if(n)E.n=n;}
if(has('graveyard')){const S=pick('graveyard','S',{solid:true}),f=pick('graveyard','.');if(S)D.tilesets.ts_grave.tiles.q=S;if(f)D.tilesets.ts_grave.tiles['.']=f;}
def('ts_airship',has('airship_deck')?{base:'airship_deck',tiles:Object.fromEntries([['n','_'],['z','C'],['q','a'],['T','H'],['m','m']].map(([k,v])=>[k,pick('airship_deck',v,k==='n'?{}:{solid:true})]).filter(x=>x[1]))}:{base:'ts_demon',tiles:{}});
if(D.tilesets.ts_airship.base==='airship_deck'){D.tilesets.ts_airship.tiles['#']=pick('airship_deck','r',{solid:true});D.tilesets.ts_airship.tiles.x=pick('airship_deck','~',{solid:true});}
def('ts_japan',{base:has('japan')?'japan':'town',tiles:{}});

/* ---------- placeholder sprites and aliases (only used while an id is missing) ---------- */
Object.assign(D.sprites,{
  ph_slime:{type:'static',monster:'slime',scale:1},ph_bat:{type:'static',monster:'bat',scale:1},ph_imp:{type:'static',monster:'imp',scale:1},
  ph_cat:{base:'elder',pal:{n:'#9a9aa0',o:'#7a7a80',p:'#5a5a60',q:'#3a3a40',e:'#8a8a90',f:'#6a6a70',g:'#4a4a50',h:'#2a2a30'}},
  ph_dwarf:{base:'shop',pal:{e:'#8a5a2a',f:'#6a4220',g:'#4a2a10',h:'#2a1808'}},
  obj_bars:{type:'static',scale:2,pal:{a:'*#8a8aa0',k:'#2a2a34'},rows:["k..k..k..k..k..k",...Array(10).fill("a..a..a..a..a..a"),"kkkkkkkkkkkkkkkk"]},
  obj_grate:{type:'static',scale:2,pal:{a:'*#6a6a70',k:'#1a1a20'},rows:["kkkkkkkkkkkkkk","kakakakakakakk","kakakakakakakk","kakakakakakakk","kkkkkkkkkkkkkk"]},
  ph_white:{base:'boy',pal:{n:'#f0f0f0',o:'#d0d0d0',p:'#b0b0b0',q:'#909090',e:'#ffffff',f:'#e0e0e0',g:'#c0c0c0',h:'#a0a0a0',r:'#e0e0e0',s:'#c0c0c0',t:'#a0a0a0',w:'#d0d0d0',x:'#a0a0a0'}},
});
Object.assign(D.aliases.sprites,{
  // party
  milka:'mirka',shiori_ribbonless:'shiori_noribbon',
  // named NPCs the art pass may add later -> nearest existing look
  pururu:'ph_slime',surako:'ph_slime',tr_slime:'ph_slime',tr_bat:'ph_bat',tr_skeleton:'honest',kanazuchi:'tr_goblin',
  nyankov:'ph_cat',ruby:'townwoman',dwarf:'dwarf_a',editor_chief:'townman',innkeeper:'dahlia',shopkeeper:'merchant',
  village_chief_k:'temp_villager',villager_a:'temp_villager',villager_b:'temp_villager',hero_c:'hero_a',ice_granny:'oldwoman',
  laundry_woman:'townwoman',fruit_seller:'townman',fish_seller:'sailor',stone_seller:'merchant',senator:'noble_m',
  noble_lady:'noble_f',priest_shrine:'priest',pepo:'farmer',popo:'farmer',papa:'farmer',helmsman:'tr_goblin',
  goblin_kid:'tr_goblin',teacher:'hotai',jailer:'soldier',maid:'townwoman',ghost:'ph_white',
  // generic fallbacks for the built-ins (if the art files fail to load)
  shiori:'rei',mirka:'mira',honest:'gaz',patty:'girl',lisette:'girl',rough:'boy',kaito:'rei',kaito_lv99:'rei',lisette_lv99:'girl',
  garon:'guard',townman:'boy',townwoman:'girl',oldman:'elder',oldwoman:'elder',merchant:'shop',soldier:'guard',guard_royal:'guard',
  dahlia:'inn',priest:'elder',farmer:'boy',sailor:'boy',tr_goblin:'ph_imp',tr_orc:'ph_imp',tr_mummy:'elder',tr_zombie:'elder',
  okame:'boat',temp_villager:'ph_white',dwarf_a:'ph_dwarf',dwarf_b:'ph_dwarf',hotai:'elder',thomas:'elder',dossun:'guard',
});
})();
