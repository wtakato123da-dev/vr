/* art_tiles.js — tilesets TS01–TS19 for the main pack (ids and extra characters listed in ASSET_IDS.md).
   Each set extends a built-in set (so all built-in characters keep working) and adds location-specific tiles.
   `whiteOf(id)` makes a chapter-6 "blank page" line-art version of any tileset: `<id>_white`. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,TL=G.tiles,A=G.art2;
const {speck,brick,disc,treeAt,waterBox}=TL;
const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const srand=G.U.srand,sr=G.U.sr;
/* tile helpers that draw another tile of the same set first */
const under=(set,ch)=>(g,x,y,c)=>{const t=TL.tileset(set).tiles[ch];if(t&&t.draw)t.draw(g,x,y,{...c,ch});};
const glyphRow=(g,x,y,col,seed,n=4)=>{srand(seed);g.fillStyle=col;for(let i=0;i<n;i++){const w=4+Math.floor(sr()*4)*2;g.fillRect(x+2+i*8,y,Math.min(w,6),2);}};

/* ---------- TS01 world_main / TS02 world_blank / TS03 world_other ---------- */
TL.makeWorld('world_main',{grass:'#5aa83a',grassHi:['#72c04c','#46902e'],sea:'#2a64d0',seaHi:'#6a9af0',road:'#d8b878',sand:'#f0d898'});
TL.makeWorld('world_blank',{sea:'#e8e8f0',seaHi:'#c8c8d8',foam:'#9a9aaa',river:'#ececf4',riverHi:'#c8c8d8',grass:'#fafaff',grassHi:['#e4e4ee','#d0d0dc'],hill:'#b8b8c8',
  road:'#f0f0f6',roadHi:['#d8d8e2','#e8e8f0'],treeDark:'#8a8a9a',tree:'#f4f4fa',treeHi:'#ffffff',trunk:'#9a9aaa',mtnSnow:'#ffffff',mtnSnowSh:'#d8d8e4',mtnRock:'#f0f0f6',mtnRockSh:'#c8c8d4',mtnEdge:'#7a7a8a',
  sand:'#f6f6fa',sandHi:['#e0e0ea','#ffffff'],snow:'#ffffff',snowHi:['#e8e8f0','#f4f4fa'],swamp:'#e4e4ec',swampHi:['#cacad6','#f0f0f6'],wall:'#ffffff',roof:'#c8c8d4',stone:'#f0f0f6',stoneSh:'#c0c0cc'});
TL.makeWorld('world_other',{sea:'#101018',seaHi:'#2a2a3a',foam:'#5a5a6a',river:'#1a1a24',riverHi:'#3a3a4a',grass:'#f6f4e8',grassHi:['#dfe6f0','#c8d4e4'],hill:'#8a8a9a',
  road:'#e8e4d4',roadHi:['#d0ccbc','#f4f0e0'],treeDark:'#6a6a7a',tree:'#c8c8d0',treeHi:'#e8e8ee',trunk:'#7a7a8a',mtnSnow:'#fbfaf4',mtnSnowSh:'#d8d8dc',mtnRock:'#e8e6dc',mtnRockSh:'#b8b6ac',mtnEdge:'#5a5a68',
  sand:'#ffd0e8',sandHi:['#ff40c8','#100010'],snow:'#f8f8f8',snowHi:['#e0e0e8','#ffffff'],swamp:'#c8c8d4',swampHi:['#a8a8b8','#e0e0ea'],wall:'#fbfaf4',roof:'#9a9aaa',stone:'#e8e6dc',stoneSh:'#a8a6a0'});
{const gp=(g,x,y)=>{rect(g,'#f6f4e8',x,y,32,32);g.fillStyle='#d4e0ee';for(let i=0;i<32;i+=8){g.fillRect(x+i,y,1,32);g.fillRect(x,y+i,32,1);}g.fillStyle='#aac0dc';g.fillRect(x,y,2,32);g.fillRect(x,y,32,2);};
 Object.assign(D.tilesets.world_other.tiles,{
  '.':{name:'graph paper',land:true,draw:(g,x,y,c)=>{gp(g,x,y);srand(c.seed);if(sr()<.4){g.fillStyle='#8a8a98';g.fillRect(x+8+Math.floor(sr()*8)*2,y+18,2,6);g.fillRect(x+6+Math.floor(sr()*8)*2,y+20,2,4);}}},
  's':{name:'checker (missing texture)',land:true,draw:(g,x,y)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=(i+j)%2?'#ff40c8':'#100010';g.fillRect(x+i*8,y+j*8,8,8);}}},
  '~':{name:'blank void',solid:true,boat:true,draw:(g,x,y)=>{rect(g,'#0a0a10',x,y,32,32);}},
  '^':{name:'eraser cliff',solid:true,draw:(g,x,y,c)=>{gp(g,x,y);g.fillStyle='#e0dcd0';g.fillRect(x+2,y+8,28,22);g.fillStyle='#fbfaf4';g.fillRect(x+4,y+6,24,6);g.fillStyle='#5a5a68';g.fillRect(x+2,y+30,28,2);g.fillRect(x+2,y+8,2,22);g.fillRect(x+28,y+8,2,22);g.fillStyle='#c8c4b8';for(let i=0;i<5;i++)g.fillRect(x+6+i*5,y+14+(i%2)*6,3,2);}},
  'T':{name:'pencil forest',draw:(g,x,y,c)=>{gp(g,x,y);g.strokeStyle='#5a5a68';g.lineWidth=2;for(const[cx,cy,r]of[[10,12,7],[22,19,8]]){g.beginPath();g.arc(x+cx,y+cy,r,0,7);g.stroke();g.fillStyle='#5a5a68';g.fillRect(x+cx-1,y+cy+r,2,5);}}},
 });}

/* ---------- TS04 theater (demon castle = theatre) ---------- */
D.tilesets.theater={base:'castle',bg:'#140810',tiles:{
 '.':{draw:(g,x,y,c)=>{rect(g,'#2a2230',x,y,32,32);g.fillStyle='#3a3042';g.fillRect(x,y,15,15);g.fillRect(x+17,y+17,15,15);g.fillStyle='#d0a040';g.fillRect(x+15,y+15,2,2);}},
 'r':{draw:(g,x,y,c)=>{rect(g,'#2a2230',x,y,32,32);const l=c.at(c.tx-1,c.ty)!=='r',rr=c.at(c.tx+1,c.ty)!=='r';rect(g,'#9a1424',x+(l?3:0),y,32-(l?3:0)-(rr?3:0),32);g.fillStyle='#e0b040';if(l)g.fillRect(x+3,y,2,32);if(rr)g.fillRect(x+27,y,2,32);g.fillStyle='#b81c30';for(let i=0;i<32;i+=8)g.fillRect(x+8,y+i,16,2);}},
 '#':{solid:true,draw:(g,x,y)=>{brick(g,x,y,'#2e2838','#1a1622','#4a4058');g.fillStyle='#d0a040';g.fillRect(x,y+26,32,2);}},
 'C':{name:'curtain',solid:true,anim:1,draw:(g,x,y)=>{rect(g,'#7a0c1c',x,y,32,32);for(let i=0;i<32;i+=8){g.fillStyle='#b01828';g.fillRect(x+i,y,5,32);g.fillStyle='#d8304a';g.fillRect(x+i+1,y,2,32);}}},
 'c':{name:'curtain hem',solid:true,draw:(g,x,y)=>{rect(g,'#7a0c1c',x,y,32,24);for(let i=0;i<32;i+=8){g.fillStyle='#b01828';g.fillRect(x+i,y,5,24);}g.fillStyle='#f0c040';g.fillRect(x,y+22,32,4);for(let i=2;i<32;i+=6)g.fillRect(x+i,y+26,3,5);}},
 'a':{name:'audience seat',solid:true,draw:(g,x,y)=>{rect(g,'#2a2230',x,y,32,32);for(const ox of[2,17]){g.fillStyle='#1a0810';g.fillRect(x+ox,y+4,13,24);g.fillStyle='#a01830';g.fillRect(x+ox+1,y+5,11,12);g.fillStyle='#c83048';g.fillRect(x+ox+2,y+6,9,4);g.fillStyle='#7a1020';g.fillRect(x+ox+1,y+18,11,8);}}},
 'f':{name:'stage floor',draw:(g,x,y,c)=>{rect(g,'#a87444',x,y,32,32);g.fillStyle='#8a5a30';for(let i=0;i<32;i+=8)g.fillRect(x,y+i+6,32,2);g.fillStyle='#c08a54';g.fillRect(x+((c.ty%2)?6:20),y,2,32);}},
 'e':{name:'stage edge (footlights)',solid:true,anim:2,draw:(g,x,y,c)=>{rect(g,'#5a3418',x,y,32,32);g.fillStyle='#3a200c';g.fillRect(x,y+20,32,12);g.fillStyle=c.fr?'#fff4b0':'#ffd860';for(const ox of[6,22])g.fillRect(x+ox,y+12,6,6);}},
 'g':{name:'gold ornament wall',solid:true,draw:(g,x,y)=>{brick(g,x,y,'#2e2838','#1a1622','#4a4058');g.fillStyle='#e0b040';g.fillRect(x+12,y+4,8,20);g.fillStyle='#fff0a0';g.fillRect(x+14,y+6,2,16);g.fillStyle='#a07020';g.fillRect(x+10,y+22,12,4);}},
 'w':{name:'trapdoor scaffolding (naraku)',draw:(g,x,y)=>{rect(g,'#0e0808',x,y,32,32);g.fillStyle='#7a5430';g.fillRect(x,y+4,32,4);g.fillRect(x+4,y,4,32);g.fillRect(x+24,y,4,32);g.fillStyle='#5a3a20';for(let i=0;i<32;i+=2)g.fillRect(x+i,y+i,2,2);}},
 'h':{name:'costume rack',solid:true,draw:(g,x,y,c)=>{under('theater','.')(g,x,y,c);g.fillStyle='#5a5a6a';g.fillRect(x+2,y+2,28,2);g.fillRect(x+2,y+2,2,28);g.fillRect(x+28,y+2,2,28);
   [['#d84a8a',5],['#4a8ad8',12],['#e8c040',19]].forEach(([col,ox])=>{g.fillStyle=col;g.fillRect(x+ox,y+5,6,16);g.fillStyle='#ffffff40';g.fillRect(x+ox,y+5,2,16);});}},
 'm':{name:'mirror',solid:true,draw:(g,x,y)=>{brick(g,x,y,'#2e2838','#1a1622','#4a4058');g.fillStyle='#e0b040';g.fillRect(x+6,y+2,20,28);g.fillStyle='#a8d0f0';g.fillRect(x+8,y+4,16,24);g.fillStyle='#e0f4ff';g.fillRect(x+9,y+5,4,20);}},
 'L':{name:'spotlight',solid:true,draw:(g,x,y,c)=>{under('theater','f')(g,x,y,c);g.fillStyle='#3a3a48';g.fillRect(x+8,y+12,16,14);g.fillStyle='#fff6c0';disc(g,x+16,y+18,4,'#fff6c0');g.fillStyle='#2a2a34';g.fillRect(x+14,y+26,4,6);}},
}};

/* ---------- TS05 backstage cave ---------- */
function rackObj(g,x,y){TL.art.shadowEl(g,x+17,y+29,13,2,.32);g.fillStyle='#3a3a48';g.fillRect(x+2,y+2,28,2);g.fillRect(x+2,y+2,2,28);g.fillRect(x+28,y+2,2,28);g.fillStyle='#8a8a9a';g.fillRect(x+3,y+2,26,1);
  [['#d84a8a',5],['#4a8ad8',12],['#e8c040',19]].forEach(([col,ox])=>{g.fillStyle=TL.art.dk(col,.4);g.fillRect(x+ox-1,y+4,8,19);g.fillStyle=col;g.fillRect(x+ox,y+5,6,17);g.fillStyle=TL.art.lt(col,.35);g.fillRect(x+ox,y+5,2,17);g.fillStyle=TL.art.dk(col,.2);g.fillRect(x+ox+4,y+5,2,17);});}
TL.makeCave('backstage',{floor:'#5a4434',floorHi:['#6a5240','#4a3628'],wall:'#3a2a20',wallHi:'#4e3a2c',wallSh:'#24180e',ledge:'#5e4634'});
Object.assign(D.tilesets.backstage.tiles,{
 'h':{name:'costume rack',solid:true,terrain:'auto',obj:(g,x,y)=>{rackObj(g,x,y);}},
 'm':{name:'music stand',solid:true,terrain:'auto',obj:(g,x,y,c)=>{rect(g,'#2a2a34',x+15,y+14,2,16);rect(g,'#2a2a34',x+10,y+28,12,2);rect(g,'#1a1a24',x+6,y+4,20,12);rect(g,'#f4f0e0',x+8,y+6,16,8);g.fillStyle='#3a3a4a';for(let i=0;i<3;i++)g.fillRect(x+9,y+7+i*3,14,1);}},
 'i':{name:'old instrument',solid:true,terrain:'auto',obj:(g,x,y,c)=>{disc(g,x+14,y+22,8,'#3a1a08');disc(g,x+14,y+22,6,'#b8702a');disc(g,x+14,y+13,5,'#b8702a');rect(g,'#2a1408',x+13,y+2,3,12);rect(g,'#f0e0c0',x+14,y+2,1,22);disc(g,x+14,y+21,2,'#1a0a04');}},
});

/* ---------- TS06 snowy monster village ---------- */
const TB=TL.build,TP=TL.presets;
D.tilesets.yarare={base:'town',tiles:{...TP.townSet({grass:'#eef4fa',grassHi:['#ffffff','#d0dcea'],tufts:0,flowerRate:0,cob:['#c8b8a0','#b8a890','#d4c6ae','#c0b098'],mortar:'#8a7c68',
   roofStyle:'snow',roof:'#7a4a2a',roofs:['#7a4a2a','#6a4a5a','#5a5a3a'],wall:'#b8844c',wallSh:'#8a5a30',timber:'#5a3418',tree:'#3a6a5a',treeDark:'#1e3a30',treeHi:'#5a8a7a'}).tiles,
 'U':{name:'guild sign',solid:true,terrain:'auto',obj:(g,x,y,c)=>{TL.art.shadowEl(g,x+16,y+29,6,2,.25);rect(g,'#5a3418',x+14,y+12,4,18);rect(g,'#3a2010',x+2,y+2,28,14);rect(g,'#c8904a',x+4,y+4,24,10);rect(g,'#e0b070',x+4,y+4,24,2);g.fillStyle='#3a2010';g.fillRect(x+8,y+7,4,4);g.fillRect(x+14,y+7,10,1);g.fillRect(x+14,y+10,8,1);}},
 'L':{name:'laundry line',over:true,draw:(g,x,y)=>{rect(g,'#5a5a6a',x,y+6,32,1);[['#ff7a8a',2],['#7ad0ff',12],['#ffe070',22]].forEach(([col,ox])=>{g.fillStyle=col;g.fillRect(x+ox,y+7,7,10);g.fillStyle='rgba(0,0,40,.2)';g.fillRect(x+ox+5,y+7,2,10);});}},
 'B':{name:'colourful cloth awning',over:true,draw:(g,x,y)=>{for(let i=0;i<8;i++){g.fillStyle=['#ff5a6a','#ffd040','#5ac8ff','#8ae05a'][i%4];g.fillRect(x+i*4,y,4,14);}g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,32,2);for(let i=0;i<8;i++){g.fillStyle='#00000030';g.fillRect(x+i*4,y+12,4,2);}}},
}};

/* ---------- TS07 farming village ---------- */
D.tilesets.mitra={base:'town',tiles:{...TP.townSet({grass:'#5aa83a',grassHi:['#72c04c','#46902e'],roofStyle:'thatch',roof:'#c8a040',roofs:['#c8a040','#b89038','#d0aa50'],wall:'#ecdcbc',timber:'#7a4a24'}).tiles,
 'P':{name:'pumpkin field',draw:(g,x,y,c)=>{speck(g,x,y,'#6a4a2a',['#5a3a1e','#7a5634'],10,c.seed);for(let r=4;r<32;r+=8){g.fillStyle='#4a3018';g.fillRect(x,y+r,32,2);}for(const[cx,cy]of[[9,10],[23,22]]){disc(g,x+cx,y+cy,6,'#7a3008');disc(g,x+cx,y+cy,5,'#f08a2a');g.fillStyle='#ffb060';g.fillRect(x+cx-3,y+cy-3,2,2);g.fillStyle='#3a8a2a';g.fillRect(x+cx-1,y+cy-7,3,3);}}},
 'l':{name:'lantern post',solid:true,anim:2,objAnim:2,terrain:'auto',tall:10,obj:(g,x,y,c)=>{TL.art.shadowEl(g,x+18,y+29,5,2,.3);rect(g,'#3a2a1a',x+15,y+8,3,22);rect(g,'#7a5a3a',x+16,y+8,1,22);rect(g,'#3a2a1a',x+10,y-4,13,12);rect(g,c.fr?'#ffe890':'#ffd060',x+12,y-2,9,8);rect(g,'#fff8d0',x+12,y-2,2,8);rect(g,'#5a3a1a',x+9,y-6,15,2);}},
 'H':{name:'haystack',solid:true,terrain:'auto',obj:(g,x,y)=>{TL.art.shadowEl(g,x+18,y+29,12,3,.3);disc(g,x+16,y+18,12,'#8a6420');disc(g,x+16,y+16,11,'#e0bc58');disc(g,x+13,y+12,6,'#f0d070');g.fillStyle='#a88430';for(let i=6;i<28;i+=5)g.fillRect(x+i,y+18+(i%3),2,6);g.fillStyle='#fff0a0';g.fillRect(x+10,y+8,6,2);}},
}};

/* ---------- TS08 royal capital (outdoors) ---------- */
D.tilesets.capital={base:'town',tiles:{...TP.townSet({cob:['#c8c0b0','#bab2a2','#d4ccbc','#c0b6a4'],mortar:'#8a8274',roofs:['#b23a30','#3a5aa8','#2e7a5a','#8a3a6a'],wall:'#f0e6d0'}).tiles,
 'G':{name:'flag pole',solid:true,anim:2,objAnim:2,terrain:'auto',autoDefault:',',tall:4,obj:(g,x,y,c)=>{TL.art.shadowEl(g,x+10,y+29,4,2,.3);rect(g,'#4a4a5a',x+6,y-6,4,36);rect(g,'#b8b8c8',x+7,y-6,1,36);rect(g,'#e0c040',x+5,y-8,6,3);g.fillStyle='#2a44b0';g.fillRect(x+10,y-4,16+(c.fr?2:0),12);g.fillStyle='#3a64e0';g.fillRect(x+10,y-4,16+(c.fr?2:0),9);g.fillStyle='#ffd040';g.fillRect(x+15,y-1,6,4);}},
 'M':{name:'market awning',solid:true,terrain:'auto',autoDefault:',',obj:(g,x,y,c)=>{rect(g,'rgba(20,10,40,.25)',x+2,y+26,30,4);rect(g,'#5a3418',x+2,y+12,2,16);rect(g,'#5a3418',x+28,y+12,2,16);for(let i=0;i<8;i++){g.fillStyle=i%2?'#f8f0e0':'#d83a3a';g.fillRect(x+i*4,y,4,12);}g.fillStyle='rgba(0,0,30,.25)';g.fillRect(x,y+10,32,2);for(let i=0;i<8;i++){g.fillStyle=i%2?'#f8f0e0':'#d83a3a';g.fillRect(x+i*4,y+12,4,2+(i%2)*2);}
   rect(g,'#3a2010',x+2,y+16,28,10);rect(g,'#a8743c',x+3,y+17,26,8);rect(g,'#c89058',x+3,y+17,26,2);disc(g,x+9,y+19,3,'#ff9020');disc(g,x+16,y+19,3,'#8ad040');disc(g,x+23,y+19,3,'#e83a4a');}},
 'Q':{name:'theatre facade',solid:true,cast:4,draw:(g,x,y)=>{rect(g,'#e8dcc8',x,y,32,32);g.fillStyle='#c8b898';g.fillRect(x+4,y,4,32);g.fillRect(x+24,y,4,32);g.fillStyle='#f4ecdc';g.fillRect(x+4,y,1,32);g.fillRect(x+24,y,1,32);g.fillStyle='#9a1424';g.fillRect(x+10,y+6,12,26);g.fillStyle='#e0b040';g.fillRect(x+8,y+2,16,3);}},
 'Y':{name:'Great Bookmark Hall facade',solid:true,cast:4,draw:(g,x,y)=>{rect(g,'#f4f0e4',x,y,32,32);g.fillStyle='#d0c8b0';for(let i=0;i<32;i+=8)g.fillRect(x+i,y,2,32);g.fillStyle='#e02c40';g.fillRect(x+14,y,4,32);g.fillStyle='#ffd040';g.fillRect(x+12,y+2,8,4);}},
}};

/* ---------- TS09 capital interiors ---------- */
D.tilesets.capital_in={base:'town',tiles:{
 'a':{name:'theatre seat',solid:true,draw:D.tilesets.theater.tiles.a.draw},
 'P':{name:'parliament bench',solid:true,draw:(g,x,y,c)=>{D.tilesets.town&&TL.tileset('town').tiles._.draw(g,x,y,c);rect(g,'#3a2010',x+1,y+8,30,18);rect(g,'#8a5a30',x+2,y+9,28,8);rect(g,'#6a3a1a',x+2,y+18,28,6);}},
 'n':{name:'newspaper press',solid:true,draw:(g,x,y,c)=>{TL.tileset('town').tiles._.draw(g,x,y,c);rect(g,'#3a3a4a',x+2,y+6,28,22);rect(g,'#6a6a7a',x+4,y+8,24,10);disc(g,x+10,y+24,4,'#9a9aaa');disc(g,x+22,y+24,4,'#9a9aaa');rect(g,'#f4f0e0',x+6,y+2,20,6);}},
}};

/* ---------- TS10 royal castle (white stone, blue carpet) ---------- */
D.tilesets.royal={base:'castle',bg:'#1a2030',tiles:{...TP.castleSet({floor:['#e4e4ec','#dcdce6','#ececf4'],mortar:'#b4b4c4',wall:'#c8c8d8',wallSh:'#a0a0b4',mortar2:'#8a8aa0',top:'#4a4e66',trim:'#e0e0ec',
   carpet:'#2a4ab8',carpetHi:'#4a6ad8',carpetTrim:'#f0c050',pillar:'#e8e8f4'}).tiles,
 'j':{name:'cell bars',solid:true,draw:(g,x,y)=>{rect(g,'#2a2a34',x,y,32,32);g.fillStyle='#8a8a9a';for(let i=2;i<32;i+=6)g.fillRect(x+i,y,2,32);g.fillStyle='#c8c8d4';for(let i=2;i<32;i+=6)g.fillRect(x+i,y,1,32);g.fillStyle='#6a6a7a';g.fillRect(x,y+4,32,2);g.fillRect(x,y+26,32,2);}},
 'D':{name:'library shelf',solid:true,terrain:'auto',autoDefault:'.',tall:6,obj:TL.tileset('town').tiles.D.obj},
}};

/* ---------- TS11 sewer ---------- */
TL.makeCave('sewer',{dark:'#0c0c10',floor:'#5a5a50',floorHi:['#6a6a5e','#4a4a42'],wall:'#6a4434',wallHi:'#7e5444',wallSh:'#4a2c20',ledge:'#7a5a4a',water:'#3a5a3a',waterHi:'#6a8a5a',brick:true});
Object.assign(D.tilesets.sewer.tiles,{
 'o':{name:'pipe',solid:true,draw:(g,x,y,c)=>{brick(g,x,y,'#6a4434','#4a2c20');disc(g,x+16,y+16,11,'#3a3a44');disc(g,x+16,y+16,9,'#8a8a96');disc(g,x+16,y+16,6,'#0a0a10');g.fillStyle='#6a8a5a';g.fillRect(x+14,y+22,4,10);}},
 'n':{name:'newspaper heap',solid:true,draw:(g,x,y,c)=>{speck(g,x,y,'#5a5a50',['#6a6a5e'],5,c.seed);srand(c.seed);for(let i=0;i<6;i++){g.fillStyle=i%2?'#e8e4d4':'#d0ccbc';g.fillRect(x+2+Math.floor(sr()*8)*2,y+6+i*4,16,4);g.fillStyle='#6a6a6a';g.fillRect(x+4+Math.floor(sr()*6)*2,y+7+i*4,8,1);}}},
});

/* ---------- TS12 mountain village & ink mine ---------- */
TL.makeCave('mine',{floor:'#5a5048',floorHi:['#6a6058','#4a4038'],wall:'#3a3238',wallHi:'#4e4450',wallSh:'#241e26',water:'#14142a',waterHi:'#3a3a7a',crystal:'#8ae0ff',crystalHi:'#e0f8ff'});
Object.assign(D.tilesets.mine.tiles,{
 'K':{name:'forge',solid:true,anim:2,draw:(g,x,y,c)=>{brick(g,x,y,'#6a4a3a','#4a2e22');rect(g,'#2a1a14',x+6,y+10,20,18);rect(g,c.fr?'#ffb030':'#ff7010',x+9,y+14,14,10);rect(g,'#fff0a0',x+13,y+18,6,3);}},
 'W':{name:'workbench',solid:true,terrain:'auto',obj:(g,x,y,c)=>{rect(g,'rgba(10,6,20,.35)',x+2,y+24,30,4);rect(g,'#3a2010',x+1,y+8,30,16);rect(g,'#a8743c',x+2,y+9,28,6);rect(g,'#7a7a8a',x+6,y+4,6,6);rect(g,'#5a3a1a',x+18,y+2,2,8);rect(g,'#9a9aaa',x+16,y+2,6,3);}},
 't':{name:'mine cart rail',terrain:'auto',obj:(g,x,y,c)=>{g.fillStyle='#5a3a1a';for(let i=2;i<32;i+=8)g.fillRect(x+2,y+i,28,3);g.fillStyle='#9a9aaa';g.fillRect(x+6,y,2,32);g.fillRect(x+24,y,2,32);}},
 'T':{name:'mine cart',solid:true,terrain:'auto',obj:(g,x,y,c)=>{D.tilesets.mine.tiles.t.obj(g,x,y,c);rect(g,'#3a3a44',x+3,y+6,26,18);rect(g,'#7a7a88',x+5,y+8,22,8);disc(g,x+9,y+26,3,'#1a1a20');disc(g,x+23,y+26,3,'#1a1a20');disc(g,x+12,y+8,4,'#8ae0ff');}},
 'I':{name:'ink pool',solid:true,boat:true,terrain:TL.build.waterTerr('ink','#101028','#3a3aa0','#8a8ae0')},
});

/* ---------- TS13 temple & whispering forest ---------- */
D.tilesets.temple={base:'castle',bg:'#10142a',tiles:{
 '.':{draw:(g,x,y,c)=>{rect(g,'#d8d0c0',x,y,32,32);g.fillStyle='#c4bca8';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);}},
 'P':{name:'bookmark pillar',solid:true,draw:(g,x,y,c)=>{D.tilesets.temple.tiles['.'].draw(g,x,y,c);rect(g,'#7a6a5a',x+8,y,16,32);rect(g,'#fffaf0',x+10,y,12,32);rect(g,'#e0d8c4',x+18,y,4,32);disc(g,x+16,y+6,2,'#5a4a3a');rect(g,'#e02c40',x+15,y+8,2,24);}},
 'D':{name:'archive shelf',solid:true,terrain:'auto',tall:6,obj:TL.tileset('town').tiles.D.obj},
 'i':{name:'index tile',draw:(g,x,y,c)=>{D.tilesets.temple.tiles['.'].draw(g,x,y,c);rect(g,'#8a7aa8',x+4,y+4,24,24);rect(g,'#b8a8d8',x+6,y+6,20,20);g.fillStyle='#3a2a5a';const k=(c.tx*7+c.ty*3)%5;g.fillRect(x+12,y+10,8,2);g.fillRect(x+12+k,y+12,2,8);g.fillRect(x+10,y+18,12,2);}},
 'W':{name:'whispering tree',solid:true,terrain:'auto',tall:4,obj:(g,x,y,c)=>{TL.art.shadowEl(g,x+18,y+28,10,3,.3);treeAt(g,x,y,16,12,12,{tree:'#3a7a4a',treeDark:'#1e4a2a',treeHi:'#5aa86a',trunk:'#6a4424'});rect(g,'#2a1010',x+12,y+18,8,4);rect(g,'#ffffff',x+11,y+10,3,3);rect(g,'#ffffff',x+18,y+10,3,3);}},
 '.f':{},
}};delete D.tilesets.temple.tiles['.f'];

/* ---------- TS14 scrapped village & debug room ---------- */
D.tilesets.botsu={base:'town',bg:'#0a0a10',tiles:{
 ',':{draw:D.tilesets.world_other.tiles['.'].draw},'.':{draw:D.tilesets.world_other.tiles['.'].draw},
 'h':{solid:true,draw:(g,x,y,c)=>{const roof='hdw'.indexOf(c.at(c.tx,c.ty-1))<0;rect(g,'#fbfaf4',x,y,32,32);g.strokeStyle='#5a5a68';g.lineWidth=2;
   if(roof){g.beginPath();g.moveTo(x,y+30);g.lineTo(x+16,y+4);g.lineTo(x+32,y+30);g.stroke();g.fillStyle='#ff9a9a';g.fillRect(x+10,y+16,8,6);return;}
   g.strokeRect(x+1,y+1,30,30);g.strokeRect(x+9,y+9,14,12);g.fillStyle='#9ad0ff';g.fillRect(x+10,y+10,7,10);}},
 'w':{solid:true,draw:(g,x,y)=>{rect(g,'#fbfaf4',x,y,32,32);g.fillStyle='#5a5a68';g.fillRect(x,y,2,32);g.fillRect(x,y+30,32,2);}},
 'R':{over:true,draw:(g,x,y)=>{rect(g,'#fbfaf4',x,y,32,32);g.fillStyle='#5a5a68';for(let i=0;i<32;i+=4)g.fillRect(x+i,y+32-i,4,2);}},
 'p':{name:'half-painted ground',draw:(g,x,y,c)=>{D.tilesets.world_other.tiles['.'].draw(g,x,y,c);g.fillStyle='#8ad05a';g.fillRect(x,y,18+((c.tx*5)%10),32);}},
 'g':{name:'grid floor (debug room)',draw:(g,x,y)=>{rect(g,'#14142a',x,y,32,32);g.fillStyle='#3a5aa8';g.fillRect(x,y,32,1);g.fillRect(x,y,1,32);g.fillStyle='#2a3a6a';g.fillRect(x+16,y,1,32);g.fillRect(x,y+16,32,1);}},
 'M':{name:'CRT terminal',solid:true,anim:2,draw:(g,x,y,c)=>{D.tilesets.botsu.tiles.g.draw(g,x,y,c);rect(g,'#c8c0b0',x+3,y+4,26,22);rect(g,'#1a2a1a',x+6,y+7,20,14);g.fillStyle='#5aff7a';for(let i=0;i<3;i++)g.fillRect(x+8,y+9+i*4,4+((c.fr+i)%3)*4,2);rect(g,'#8a8478',x+8,y+26,16,4);}},
 'x':{solid:true,draw:(g,x,y)=>rect(g,'#000',x,y,32,32)},
}};

/* ---------- TS15 graveyard of overwritten saves ---------- */
D.tilesets.graveyard={base:'botsu',tiles:{
 '.':{draw:(g,x,y)=>{rect(g,'#d8d8dc',x,y,32,32);g.fillStyle='#c0c0c8';g.fillRect(x,y,32,1);g.fillRect(x,y,1,32);}},
 'S':{name:'frozen scene (grave marker)',solid:true,draw:(g,x,y,c)=>{D.tilesets.graveyard.tiles['.'].draw(g,x,y,c);rect(g,'#5a5a66',x+3,y+2,26,28);rect(g,'#9a9aa6',x+5,y+4,22,20);srand(c.seed);g.fillStyle='#6a6a76';for(let i=0;i<3;i++)g.fillRect(x+7+Math.floor(sr()*12),y+10+Math.floor(sr()*10),3,6);g.fillStyle='#c8c8d0';g.fillRect(x+7,y+26,18,2);}},
 'W':{name:'save-window tombstone',solid:true,draw:(g,x,y,c)=>{D.tilesets.graveyard.tiles['.'].draw(g,x,y,c);rect(g,'#2a3a8a',x+4,y+4,24,26);rect(g,'#8a9ad8',x+4,y+4,24,2);g.fillStyle='#ffffff';g.fillRect(x+7,y+9,10,2);g.fillRect(x+7,y+14,16,2);g.fillStyle='#ffe060';g.fillRect(x+20,y+9,4,2);}},
}};

/* ---------- TS16 final tower (white stone, spiral text; fewer letters higher up: tower_2..tower_4) ---------- */
function towerSet(id,dens,bg){D.tilesets[id]={base:'castle',bg,tiles:{
 '.':{draw:(g,x,y,c)=>{rect(g,'#f0eee8',x,y,32,32);g.fillStyle='#dcd8d0';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);if(dens)glyphRow(g,x,y+6,'#9a96a8',c.seed,Math.round(dens*3));}},
 '#':{solid:true,draw:(g,x,y,c)=>{brick(g,x,y,'#e4e0d8','#c4c0b8','#ffffff');if(dens){g.save();for(let i=0;i<4;i++)glyphRow(g,x,y+4+i*8,'#7a7690',c.seed+i,Math.round(dens*4));g.restore();}}},
 'W':{solid:true,draw:(g,x,y)=>{rect(g,'#c4c0b8',x,y,32,32);rect(g,'#e4e0d8',x,y+26,32,6);}},
 'v':{name:'inverted ceiling',solid:true,draw:(g,x,y,c)=>{rect(g,'#2a2840',x,y,32,32);g.fillStyle='#f0eee8';g.fillRect(x,y+24,32,8);glyphRow(g,x,y+27,'#9a96a8',c.seed,3);}},
 'O':{name:'spiral text',draw:(g,x,y,c)=>{rect(g,'#f0eee8',x,y,32,32);g.strokeStyle='#8a86a0';g.lineWidth=2;g.beginPath();for(let t=0;t<12;t+=.3){const r=1+t*1.2;g.lineTo(x+16+Math.cos(t)*r,y+16+Math.sin(t)*r);}g.stroke();}},
}};}
towerSet('tower',1,'#e8e4dc');towerSet('tower_2',.66,'#ecebe6');towerSet('tower_3',.33,'#f2f2ee');towerSet('tower_4',0,'#fafafa');

/* ---------- TS17 end-roll corridor (credits as tiles) ---------- */
D.tilesets.endroll={base:'dungeon',bg:'#05040c',fill:'x',tiles:{
 '.':{name:'credit line (walkable)',draw:(g,x,y,c)=>{rect(g,'#05040c',x,y,32,32);glyphRow(g,x,y+14,'#e8e8f4',c.seed,4);}},
 ':':{name:'name line',draw:(g,x,y,c)=>{rect(g,'#05040c',x,y,32,32);glyphRow(g,x,y+14,'#ffe080',c.seed,4);}},
 '*':{name:'glowing line',anim:2,draw:(g,x,y,c)=>{rect(g,c.fr?'#3a3418':'#2a2412',x,y,32,32);rect(g,'#fff6c0',x,y+13,32,6);glyphRow(g,x,y+14,'#a08020',c.seed,4);}},
 'b':{name:'burnt line',solid:true,draw:(g,x,y,c)=>{rect(g,'#05040c',x,y,32,32);glyphRow(g,x,y+14,'#5a3020',c.seed,4);g.fillStyle='#ff6020';g.fillRect(x+4+(c.seed%20),y+12,3,2);}},
 'x':{solid:true,draw:(g,x,y)=>rect(g,'#05040c',x,y,32,32)},
 '#':{solid:true,draw:(g,x,y)=>rect(g,'#05040c',x,y,32,32)},
}};

/* ---------- TS18 Japan (child's room, residential street, used-game shop) ---------- */
D.tilesets.japan={base:'town',tiles:{
 ',':{name:'asphalt',draw:(g,x,y,c)=>speck(g,x,y,'#6a6a72',['#5a5a62','#7a7a84'],10,c.seed)},
 '-':{name:'road marking',draw:(g,x,y,c)=>{speck(g,x,y,'#6a6a72',['#5a5a62'],8,c.seed);rect(g,'#f4f4f4',x+4,y+15,24,3);}},
 's':{name:'sidewalk',draw:(g,x,y)=>{rect(g,'#c8c4bc',x,y,32,32);g.fillStyle='#a8a49c';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);}},
 'b':{name:'concrete block wall',solid:true,draw:(g,x,y)=>brick(g,x,y,'#b8b4ac','#98948c','#d0ccc4',4)},
 'p':{name:'utility pole',solid:true,draw:(g,x,y,c)=>{D.tilesets.japan.tiles.s.draw(g,x,y,c);rect(g,'#8a8680',x+13,y,6,32);rect(g,'#2a2a2a',x,y+4,32,1);}},
 'v':{name:'vending machine',solid:true,anim:2,draw:(g,x,y,c)=>{D.tilesets.japan.tiles.s.draw(g,x,y,c);rect(g,'#e83a4a',x+4,y,24,30);rect(g,'#d8eef8',x+7,y+3,18,12);g.fillStyle=c.fr?'#ffffff':'#b8d8ff';g.fillRect(x+7,y+3,18,2);for(let i=0;i<4;i++){g.fillStyle=['#4a8ad8','#ffd040','#5ac85a','#ff8a3a'][i];g.fillRect(x+8+i*4,y+7,3,7);}}},
 't':{name:'tatami',draw:(g,x,y)=>{rect(g,'#c8c890',x,y,32,32);g.fillStyle='#b4b47a';for(let i=0;i<32;i+=2)g.fillRect(x,y+i,32,1);g.fillStyle='#3a5a3a';g.fillRect(x,y,32,2);}},
 'B':{solid:true,draw:(g,x,y,c)=>{D.tilesets.japan.tiles.t.draw(g,x,y,c);rect(g,'#f4f4f8',x+3,y+2,26,28);rect(g,'#6a9ad8',x+3,y+12,26,18);rect(g,'#ffffff',x+5,y+4,10,6);}},
 'T':{name:'TV + game console',solid:true,anim:2,draw:(g,x,y,c)=>{D.tilesets.japan.tiles.t.draw(g,x,y,c);rect(g,'#2a2a30',x+2,y+2,28,20);rect(g,c.fr?'#5a8ad8':'#4a7ac8',x+4,y+4,24,15);rect(g,'#c8c8d0',x+8,y+24,16,6);rect(g,'#e83a4a',x+10,y+26,3,2);}},
 'S':{name:'used game shop shelf',solid:true,draw:(g,x,y)=>{rect(g,'#8a6a4a',x,y,32,32);for(let r=0;r<3;r++){for(let i=0;i<7;i++){g.fillStyle=['#e83a4a','#3a6ad8','#f0c040','#5ac85a','#8a4ad8','#ffffff','#ff8a3a'][(i+r*2)%7];g.fillRect(x+2+i*4,y+2+r*10,3,8);}g.fillStyle='#5a3a1a';g.fillRect(x,y+10+r*10,32,2);}}},
}};

/* ---------- TS19 the flying theatre-ship deck ---------- */
D.tilesets.airship_deck={base:'town',bg:'#7ab8f0',fill:'~',tiles:{
 '~':{name:'sky',solid:true,anim:2,draw:(g,x,y,c)=>{rect(g,'#7ab8f0',x,y,32,32);srand(c.seed);if(sr()<.3){g.fillStyle='#ffffff';g.fillRect(x+((Math.floor(sr()*16)+c.fr*2)%24),y+Math.floor(sr()*24),10,4);}}},
 '_':{name:'stage deck',draw:D.tilesets.theater.tiles.f.draw},
 'a':{name:'audience seat',solid:true,draw:D.tilesets.theater.tiles.a.draw},
 'H':{name:'helm wheel',solid:true,draw:(g,x,y,c)=>{D.tilesets.theater.tiles.f.draw(g,x,y,c);g.strokeStyle='#5a3418';g.lineWidth=3;g.beginPath();g.arc(x+16,y+14,9,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;g.fillStyle='#8a5a30';g.fillRect(x+16+Math.cos(a)*12-1,y+14+Math.sin(a)*12-1,3,3);}disc(g,x+16,y+14,3,'#e0b040');rect(g,'#5a3418',x+14,y+22,4,10);}},
 'r':{name:'railing',solid:true,draw:(g,x,y,c)=>{D.tilesets.theater.tiles.f.draw(g,x,y,c);rect(g,'#e0b040',x,y+6,32,3);for(let i=2;i<32;i+=6)rect(g,'#c09030',x+i,y+9,2,16);rect(g,'#e0b040',x,y+24,32,2);}},
 'C':{name:'curtain',solid:true,draw:D.tilesets.theater.tiles.C.draw},
 'm':{name:'mast',solid:true,draw:(g,x,y,c)=>{D.tilesets.theater.tiles.f.draw(g,x,y,c);rect(g,'#6a4424',x+12,y,8,32);rect(g,'#8a5a30',x+13,y,3,32);}},
}};

/* ---------- chapter-6 white line-art version of any tileset ---------- */
function whiteOf(id){const nid=id+'_white';
  D.tilesets[nid]={base:id,bg:'#f4f4f8',post:'white',tiles:{}};   // whole chunks are converted (engine `post:'white'`), so blended edges stay consistent
  return nid;}
for(const id of ['world_main','theater','backstage','yarare','mitra','capital','capital_in','royal','sewer','mine','temple','tower','airship_deck'])whiteOf(id);
G.art2.whiteOf=whiteOf;
})();
