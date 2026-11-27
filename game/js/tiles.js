/* tiles.js — tilesets (procedural + pixel tiles), map compilation, chunked prerendering of static layers.
   A tileset: GAME.def.tilesets[id] = {bg:'#hex', fill:'ch', base:'otherTileset', tiles:{ch:spec}}
   Tile spec (all optional): draw(g,x,y,c) | lib:'name'+params | px:[16 rows]+pal | frames:[[rows],[rows]]+pal | fill:'#hex'
     under:'ch' (draw that tile first), solid, boat (navigable water), land (airship may land), noFly, noEnc, over (drawn above
     characters), counter (talk across), anim:N (frames), bg:'battleBg', damage:N (hp per step), name */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,TS=32,mk=U.mk;
const srand=U.srand,sr=U.sr;
const disc=(g,cx,cy,r,c)=>{g.fillStyle=c;for(let y=-r;y<=r;y+=2)for(let x=-r;x<=r;x+=2)if(x*x+y*y<=r*r)g.fillRect(cx+x,cy+y,2,2);};
function speck(g,x,y,base,cols,n,s){g.fillStyle=base;g.fillRect(x,y,32,32);srand(s);for(let i=0;i<n;i++){g.fillStyle=cols[Math.floor(sr()*cols.length)];g.fillRect(x+Math.floor(sr()*15)*2,y+Math.floor(sr()*15)*2,2,2);}}
function treeAt(g,x,y,cx,cy,r,P){g.fillStyle=P.trunk||'#5a3a1a';g.fillRect(x+cx-2,y+cy+r-4,4,6);disc(g,x+cx,y+cy,r,P.treeDark||'#0e3416');disc(g,x+cx,y+cy-1,r-2,P.tree||'#2a7a30');disc(g,x+cx-2,y+cy-3,Math.max(2,r-6),P.treeHi||'#44a040');}
function mountainAt(g,x,y,P){
  for(let i=0;i<14;i++){const yy=y+4+i*2,hw=(i+1)*2;
    g.fillStyle=P.mtnEdge||'#1e1810';g.fillRect(x+16-hw-2,yy,hw*2+4,2);
    g.fillStyle=i<4?(P.mtnSnow||'#eef2f8'):(P.mtnRock||'#9a8466');g.fillRect(x+16-hw,yy,hw,2);
    g.fillStyle=i<4?(P.mtnSnowSh||'#b8c4d8'):(P.mtnRockSh||'#6e5a44');g.fillRect(x+16,yy,hw,2);}
}
function houseIcon(g,x,y,P){g.fillStyle='#1a1010';g.fillRect(x-1,y+5,12,9);g.fillStyle=P.wall||'#e8d8b0';g.fillRect(x,y+6,10,7);g.fillStyle=P.roof||'#c83828';for(let i=0;i<4;i++)g.fillRect(x+4-i*2,y+i*2-1+2,2+i*4,2);g.fillStyle='#5a3a1a';g.fillRect(x+4,y+9,2,4);}
function brick(g,x,y,base,mortar,hi,rows=4){g.fillStyle=base;g.fillRect(x,y,32,32);g.fillStyle=mortar;for(let r=0;r<rows;r++){const h=32/rows;g.fillRect(x,y+r*h+h-2,32,2);g.fillRect(x+(r%2?6:22),y+r*h,2,h-2);}if(hi){g.fillStyle=hi;g.fillRect(x,y,32,2);}}
function waterBox(g,x,y,c,deep,light,edge,isW){
  g.fillStyle=edge;g.fillRect(x,y,32,32);
  const l=isW(c.at(c.tx-1,c.ty))?0:4,t=isW(c.at(c.tx,c.ty-1))?0:4,r=isW(c.at(c.tx+1,c.ty))?0:4,b=isW(c.at(c.tx,c.ty+1))?0:4;
  g.fillStyle=deep;g.fillRect(x+l,y+t,32-l-r,32-t-b);
  g.fillStyle=light;srand(c.seed+c.fr*13);for(let i=0;i<3;i++)g.fillRect(x+6+Math.floor(sr()*10)*2,y+6+Math.floor(sr()*10)*2,4,2);
}
/* ---------- library of parametric tile painters: lib:'name' ---------- */
const L={
  fill(g,x,y,c,p){g.fillStyle=p.color||'#000';g.fillRect(x,y,32,32);},
  speck(g,x,y,c,p){speck(g,x,y,p.base||'#4f9e34',p.cols||['#66b844','#3d8428'],p.n??7,c.seed);},
  brick(g,x,y,c,p){brick(g,x,y,p.base||'#545468',p.mortar||'#3a3a4c',p.hi,p.rows||4);},
  tree(g,x,y,c,p){if(p.big)treeAt(g,x,y,16,13,12,p);else{treeAt(g,x,y,10,12,8,p);treeAt(g,x,y,22,19,9,p);}},
  mountain(g,x,y,c,p){mountainAt(g,x,y,p);},
  water(g,x,y,c,p){const same=p.same||c.ch;const isW=ch=>same.includes(ch);waterBox(g,x,y,c,p.deep||'#3a8ad8',p.light||'#a8d8ff',p.edge||'#8a8a98',isW);},
  sea(g,x,y,c,p){
    g.fillStyle=p.sea||'#2a5cc8';g.fillRect(x,y,32,32);srand(c.seed);
    g.fillStyle=p.seaHi||'#5a8ce8';for(let i=0;i<3;i++){const wx=Math.floor(sr()*12)*2,wy=Math.floor(sr()*14)*2;g.fillRect(x+((wx+c.fr*4)%26),y+wy,6,2);}
    const same=p.same||'~r';const land=ch=>!same.includes(ch)&&ch!=='=';
    g.fillStyle=p.foam||'#c8e0f8';if(land(c.at(c.tx,c.ty-1)))g.fillRect(x,y,32,2);if(land(c.at(c.tx,c.ty+1)))g.fillRect(x,y+30,32,2);if(land(c.at(c.tx-1,c.ty)))g.fillRect(x,y,2,32);if(land(c.at(c.tx+1,c.ty)))g.fillRect(x+30,y,2,32);
  },
  /* draw a 16x16 pixel-art tile (2x); p.px rows, p.pal palette, '.' = transparent */
  px(g,x,y,c,p){const img=p._img||(p._img=G.gfx.flat(p.px,p.pal||{},2));g.drawImage(img,x,y);},
  frames(g,x,y,c,p){if(!p._imgs)p._imgs=p.frames.map(f=>G.gfx.flat(f,p.pal||{},2));g.drawImage(p._imgs[c.fr%p._imgs.length],x,y);},
};
G.tiles={lib:L,disc,speck,treeAt,mountainAt,houseIcon,brick,waterBox};

/* ---------- built-in tilesets ---------- */
function worldSet(P){
  const grass=(g,x,y,c)=>speck(g,x,y,P.grass,P.grassHi,7,c.seed);
  return{bg:P.sea,fill:'~',tiles:{
    '~':{name:'sea',solid:true,boat:true,anim:2,draw:(g,x,y,c)=>L.sea(g,x,y,c,P),bg:'sea'},
    'r':{name:'river',solid:true,boat:true,anim:2,draw:(g,x,y,c)=>L.sea(g,x,y,c,{...P,sea:P.river,seaHi:P.riverHi})},
    '.':{name:'plains',land:true,draw:grass},
    'H':{name:'hills',land:true,draw:(g,x,y,c)=>{grass(g,x,y,c);g.fillStyle=P.hill;for(const[a,b]of[[6,14],[18,22]]){g.fillRect(x+a,y+b,10,2);g.fillRect(x+a+2,y+b-2,6,2);}}},
    'T':{name:'forest',bg:'forest',draw:(g,x,y,c)=>{grass(g,x,y,c);treeAt(g,x,y,10,12,8,P);treeAt(g,x,y,22,19,9,P);}},
    '^':{name:'mountain',solid:true,draw:(g,x,y,c)=>{grass(g,x,y,c);mountainAt(g,x,y,P);}},
    'C':{name:'cave',noEnc:true,draw:(g,x,y,c)=>{grass(g,x,y,c);mountainAt(g,x,y,P);disc(g,x+16,y+26,8,'#1e1810');disc(g,x+16,y+26,6,'#000');g.fillStyle='#000';g.fillRect(x+10,y+26,12,6);}},
    ':':{name:'road',land:true,noEnc:true,draw:(g,x,y,c)=>speck(g,x,y,P.road,P.roadHi,8,c.seed)},
    's':{name:'desert',land:true,bg:'desert',draw:(g,x,y,c)=>{speck(g,x,y,P.sand,P.sandHi,6,c.seed);g.fillStyle=P.sandHi[0];g.fillRect(x+4,y+20,10,2);g.fillRect(x+18,y+8,8,2);}},
    'n':{name:'snow',land:true,bg:'snow',draw:(g,x,y,c)=>speck(g,x,y,P.snow,P.snowHi,6,c.seed)},
    'w':{name:'swamp',bg:'swamp',draw:(g,x,y,c)=>{speck(g,x,y,P.swamp,P.swampHi,10,c.seed);g.fillStyle=P.swampHi[1];g.fillRect(x+6,y+8,8,2);g.fillRect(x+18,y+22,8,2);}},
    '=':{name:'bridge',noEnc:true,draw:(g,x,y,c)=>{L.sea(g,x,y,c,P);g.fillStyle='#3a2414';g.fillRect(x,y+6,32,20);g.fillStyle='#9a6a3a';g.fillRect(x,y+8,32,16);g.fillStyle='#6a4424';for(let i=0;i<4;i++)g.fillRect(x+i*8+6,y+8,2,16);}},
    'P':{name:'pier',noEnc:true,draw:(g,x,y,c)=>{L.sea(g,x,y,c,P);g.fillStyle='#3a2414';g.fillRect(x+2,y,28,32);g.fillStyle='#a87444';g.fillRect(x+4,y,24,32);g.fillStyle='#6a4424';for(let i=0;i<4;i++)g.fillRect(x+4,y+i*8+6,24,2);}},
    'V':{name:'town',noEnc:true,draw:(g,x,y,c)=>{grass(g,x,y,c);houseIcon(g,x+3,y+4,P);houseIcon(g,x+18,y+12,P);houseIcon(g,x+5,y+18,P);}},
    'K':{name:'castle',noEnc:true,draw:(g,x,y,c)=>{grass(g,x,y,c);g.fillStyle='#1a1424';g.fillRect(x+3,y+7,26,23);g.fillStyle=P.stone;g.fillRect(x+5,y+12,22,16);g.fillRect(x+5,y+8,6,6);g.fillRect(x+21,y+8,6,6);g.fillRect(x+13,y+4,6,10);g.fillStyle=P.stoneSh;g.fillRect(x+16,y+12,11,16);g.fillStyle=P.roof;g.fillRect(x+13,y+2,6,2);g.fillRect(x+5,y+6,6,2);g.fillRect(x+21,y+6,6,2);g.fillStyle='#2a1810';g.fillRect(x+13,y+20,6,8);}},
    'X':{name:'tower',noEnc:true,draw:(g,x,y,c)=>{grass(g,x,y,c);g.fillStyle='#1a1424';g.fillRect(x+9,y+1,14,30);g.fillStyle=P.stone;g.fillRect(x+11,y+4,10,26);g.fillStyle=P.stoneSh;g.fillRect(x+16,y+4,5,26);g.fillStyle=P.roof;g.fillRect(x+9,y+2,14,4);g.fillStyle='#2a1810';g.fillRect(x+14,y+24,4,6);g.fillStyle='#ffe890';g.fillRect(x+14,y+10,2,4);}},
    'L':{name:'lava',solid:true,anim:2,draw:(g,x,y,c)=>{g.fillStyle='#b83010';g.fillRect(x,y,32,32);srand(c.seed+c.fr*7);for(let i=0;i<4;i++)disc(g,x+6+Math.floor(sr()*10)*2,y+6+Math.floor(sr()*10)*2,4,'#f89020');}},
    'x':{name:'void',solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}
const WORLD_P={sea:'#2a5cc8',seaHi:'#5a8ce8',foam:'#c8e0f8',river:'#3a78d8',riverHi:'#7aa8f0',grass:'#4f9e34',grassHi:['#66b844','#3d8428'],hill:'#2e6e22',
  road:'#c8a868',roadHi:['#b09050','#dcbc80'],treeDark:'#0e3416',tree:'#2a7a30',treeHi:'#44a040',trunk:'#5a3a1a',
  mtnSnow:'#eef2f8',mtnSnowSh:'#b8c4d8',mtnRock:'#9a8466',mtnRockSh:'#6e5a44',mtnEdge:'#1e1810',
  sand:'#e0c888',sandHi:['#cdb070','#f0dca0'],snow:'#eef4fa',snowHi:['#d0dcea','#ffffff'],swamp:'#4a5a34',swampHi:['#5e7040','#344428'],
  wall:'#e8d8b0',roof:'#c83828',stone:'#b8b8c8',stoneSh:'#7a7a90'};
const WORLD2_P={sea:'#3a1a5a',seaHi:'#7a4aa8',foam:'#d8a8f0',river:'#4a2a7a',riverHi:'#9a6ad0',grass:'#5a6a7a',grassHi:['#6e7e90','#46546a'],hill:'#3a4658',
  road:'#9a8aa8',roadHi:['#80708e','#b4a4c4'],treeDark:'#1a1030',tree:'#4a3a78',treeHi:'#7a6ab0',trunk:'#2a1a2a',
  mtnSnow:'#e8d8ff',mtnSnowSh:'#a898c8',mtnRock:'#6a5a7a',mtnRockSh:'#4a3e5a',mtnEdge:'#120a1a',
  sand:'#b89a9a',sandHi:['#a08484','#d0b4b4'],snow:'#d8e4f4',snowHi:['#b8c4dc','#f0f4ff'],swamp:'#3a2a3a',swampHi:['#5a3a5a','#2a1a2a'],
  wall:'#c8c0d8',roof:'#6a3a9a',stone:'#9a90b0',stoneSh:'#5a5070'};

function townSet(){
  const floor=(g,x,y,c)=>{g.fillStyle='#b8a888';g.fillRect(x,y,32,32);g.fillStyle='#a49474';g.fillRect(x,y+15,32,2);g.fillRect(x+((c.ty%2)?8:24),y,2,15);g.fillRect(x+((c.ty%2)?22:6),y+17,2,15);srand(c.seed);g.fillStyle='#ccbc9c';for(let i=0;i<3;i++)g.fillRect(x+Math.floor(sr()*15)*2,y+Math.floor(sr()*15)*2,2,2);};
  const grass=(g,x,y,c)=>speck(g,x,y,'#4f9e34',['#66b844','#3d8428'],7,c.seed);
  const wood=(g,x,y,c)=>{g.fillStyle='#a8743c';g.fillRect(x,y,32,32);g.fillStyle='#8a5a2c';for(let i=0;i<4;i++)g.fillRect(x,y+i*8+6,32,2);g.fillStyle='#7a4c24';g.fillRect(x+((c.ty%2)?10:24),y,2,32);g.fillStyle='#c08a50';g.fillRect(x+2,y+2,6,2);};
  const wallIn=(g,x,y)=>{g.fillStyle='#e8dcc0';g.fillRect(x,y,32,32);g.fillStyle='#c8b890';g.fillRect(x,y+24,32,8);g.fillStyle='#8a6a40';g.fillRect(x,y+24,32,2);g.fillRect(x,y+30,32,2);};
  const isHouse=ch=>'hdw'.includes(ch);
  return{bg:'#545468',fill:'#',tiles:{
    ',':{draw:floor},'.':{draw:grass},'_':{draw:wood},
    '#':{solid:true,draw:(g,x,y)=>{g.fillStyle='#545468';g.fillRect(x,y,32,32);g.fillStyle='#3a3a4c';for(let r=0;r<4;r++){g.fillRect(x,y+r*8+6,32,2);g.fillRect(x+(r%2?6:22),y+r*8,2,6);}g.fillStyle='#6e6e84';g.fillRect(x,y,32,2);}},
    'T':{solid:true,draw:(g,x,y,c)=>{grass(g,x,y,c);treeAt(g,x,y,16,13,12,{});}},
    'f':{solid:true,anim:2,draw:(g,x,y,c)=>waterBox(g,x,y,c,'#3a8ad8','#a8d8ff','#8a8a98',ch=>ch==='f')},
    '~':{solid:true,boat:true,anim:2,draw:(g,x,y,c)=>waterBox(g,x,y,c,'#2a6ac8','#90c8ff','#6a6a7a',ch=>ch==='~'||ch==='=')},
    '=':{draw:(g,x,y,c)=>{g.fillStyle='#2a6ac8';g.fillRect(x,y,32,32);g.fillStyle='#3a2414';g.fillRect(x,y,32,32);g.fillStyle='#9a6a3a';g.fillRect(x+2,y,28,32);g.fillStyle='#6a4424';for(let i=0;i<4;i++)g.fillRect(x+2,y+i*8+6,28,2);}},
    'h':{solid:true,draw:(g,x,y,c)=>{
      const roof=!isHouse(c.at(c.tx,c.ty-1));
      if(roof){g.fillStyle='#8a2a24';g.fillRect(x,y,32,32);g.fillStyle='#b23a30';for(let r=0;r<4;r++)g.fillRect(x,y+r*8,32,5);g.fillStyle='#5a1a14';g.fillRect(x,y+30,32,2);return;}
      g.fillStyle='#e0d0a8';g.fillRect(x,y,32,32);g.fillStyle='#c8b890';g.fillRect(x,y+30,32,2);g.fillRect(x,y,2,32);
      g.fillStyle='#3a2a1a';g.fillRect(x+8,y+8,16,14);g.fillStyle='#78b8f0';g.fillRect(x+10,y+10,12,10);g.fillStyle='#3a2a1a';g.fillRect(x+15,y+10,2,10);g.fillRect(x+10,y+14,12,2);}},
    'w':{solid:true,draw:(g,x,y)=>{g.fillStyle='#e0d0a8';g.fillRect(x,y,32,32);g.fillStyle='#c8b890';g.fillRect(x,y+30,32,2);g.fillRect(x,y,2,32);}},
    'd':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#e0d0a8';g.fillRect(x,y,32,32);g.fillStyle='#3a2414';g.fillRect(x+6,y+6,20,26);g.fillStyle='#7a4a24';g.fillRect(x+8,y+8,16,24);g.fillStyle='#f0c040';g.fillRect(x+20,y+20,2,2);}},
    'R':{over:true,draw:(g,x,y)=>{g.fillStyle='#8a2a24';g.fillRect(x,y,32,32);g.fillStyle='#b23a30';for(let r=0;r<4;r++)g.fillRect(x,y+r*8,32,5);}},
    'c':{solid:true,counter:true,draw:(g,x,y,c)=>{wood(g,x,y,c);g.fillStyle='#3a2010';g.fillRect(x,y+4,32,24);g.fillStyle='#c08a50';g.fillRect(x,y+6,32,10);g.fillStyle='#8a5a2c';g.fillRect(x,y+16,32,10);g.fillStyle='#e0b070';g.fillRect(x,y+6,32,2);}},
    'b':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#2a1408';g.fillRect(x+6,y+4,20,26);g.fillStyle='#9a6030';g.fillRect(x+8,y+6,16,22);g.fillStyle='#5a5a68';g.fillRect(x+8,y+10,16,2);g.fillRect(x+8,y+22,16,2);g.fillStyle='#c08048';g.fillRect(x+10,y+6,4,22);}},
    'k':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#2a1408';g.fillRect(x+4,y+6,24,24);g.fillStyle='#b88a50';g.fillRect(x+6,y+8,20,20);g.fillStyle='#7a5428';g.fillRect(x+6,y+17,20,2);g.fillRect(x+15,y+8,2,20);}},
    'F':{solid:true,draw:(g,x,y,c)=>{grass(g,x,y,c);g.fillStyle='#3a2414';g.fillRect(x,y+10,32,4);g.fillRect(x,y+20,32,4);g.fillStyle='#c8a070';g.fillRect(x+4,y+6,4,22);g.fillRect(x+24,y+6,4,22);g.fillStyle='#e0c090';g.fillRect(x,y+11,32,2);g.fillRect(x,y+21,32,2);}},
    '*':{draw:(g,x,y,c)=>{grass(g,x,y,c);srand(c.seed+3);for(let i=0;i<5;i++){const fx=x+4+Math.floor(sr()*12)*2,fy=y+4+Math.floor(sr()*12)*2;g.fillStyle=['#ff7a9a','#ffe060','#ffffff','#a8a0ff'][i%4];g.fillRect(fx,fy,4,4);g.fillStyle='#f8f8a0';g.fillRect(fx+1,fy+1,2,2);}}},
    'W':{solid:true,draw:wallIn},
    'v':{solid:true,draw:(g,x,y)=>{wallIn(g,x,y);g.fillStyle='#5a3a1a';g.fillRect(x+6,y+4,20,16);g.fillStyle='#a8d8ff';g.fillRect(x+8,y+6,16,12);g.fillStyle='#5a3a1a';g.fillRect(x+15,y+6,2,12);}},
    'S':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#3a2a1a';g.fillRect(x,y,32,32);for(let i=0;i<4;i++){g.fillStyle=i%2?'#a8743c':'#c08a50';g.fillRect(x+2,y+i*8,28,6);}}},
    'B':{solid:true,draw:(g,x,y,c)=>{wood(g,x,y,c);g.fillStyle='#3a2010';g.fillRect(x+3,y+1,26,30);g.fillStyle='#f4f0e8';g.fillRect(x+5,y+3,22,8);g.fillStyle='#4a78c8';g.fillRect(x+5,y+12,22,17);g.fillStyle='#6a98e8';g.fillRect(x+5,y+12,22,3);}},
    'D':{solid:true,draw:(g,x,y)=>{wallIn(g,x,y);g.fillStyle='#3a2010';g.fillRect(x+1,y+1,30,30);g.fillStyle='#7a4a24';g.fillRect(x+3,y+3,26,26);for(let r=0;r<3;r++){for(let i=0;i<6;i++){g.fillStyle=['#c83838','#3858c8','#38a848','#d8b838','#8a48b8','#d87838'][(i+r)%6];g.fillRect(x+4+i*4,y+4+r*9,3,7);}g.fillStyle='#3a2010';g.fillRect(x+3,y+11+r*9,26,2);}}},
    'p':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);disc(g,x+16,y+20,10,'#2a1408');disc(g,x+16,y+20,8,'#b8683a');g.fillStyle='#2a1408';g.fillRect(x+10,y+8,12,4);g.fillStyle='#d8884a';g.fillRect(x+12,y+16,4,4);}},
    't':{solid:true,draw:(g,x,y,c)=>{wood(g,x,y,c);g.fillStyle='#2a1408';g.fillRect(x+2,y+6,28,20);g.fillStyle='#c89058';g.fillRect(x+4,y+8,24,12);g.fillStyle='#8a5a2c';g.fillRect(x+4,y+20,24,4);}},
    'r':{draw:(g,x,y,c)=>{wood(g,x,y,c);g.fillStyle='#8a2030';g.fillRect(x,y+2,32,28);g.fillStyle='#c84050';g.fillRect(x,y+4,32,24);g.fillStyle='#f0c050';g.fillRect(x,y+6,32,2);g.fillRect(x,y+24,32,2);}},
    'u':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);disc(g,x+16,y+18,12,'#3a3a4c');disc(g,x+16,y+18,10,'#8a8a9a');disc(g,x+16,y+18,6,'#1a3a6a');g.fillStyle='#5a3a1a';g.fillRect(x+4,y+2,2,14);g.fillRect(x+26,y+2,2,14);g.fillRect(x+4,y+2,24,2);}},
    'l':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#2a2a34';g.fillRect(x+14,y+8,4,22);g.fillRect(x+10,y+28,12,2);g.fillStyle='#ffe890';g.fillRect(x+11,y+2,10,8);g.fillStyle='#2a2a34';g.fillRect(x+10,y,12,2);}},
    'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}
function castleSet(){
  const floor=(g,x,y,c)=>{g.fillStyle='#8a8aa0';g.fillRect(x,y,32,32);g.fillStyle='#74748a';g.fillRect(x,y+15,32,2);g.fillRect(x+15,y,2,32);g.fillStyle='#9e9eb4';g.fillRect(x,y,15,2);g.fillRect(x+17,y+17,15,2);srand(c.seed);g.fillStyle='#7e7e94';for(let i=0;i<3;i++)g.fillRect(x+Math.floor(sr()*15)*2,y+Math.floor(sr()*15)*2,2,2);};
  const wall=(g,x,y)=>{brick(g,x,y,'#5a5a78','#3c3c56','#7a7a98');};
  const carpet=(g,x,y,c)=>{floor(g,x,y,c);const l=c.at(c.tx-1,c.ty)!=='r',r=c.at(c.tx+1,c.ty)!=='r';g.fillStyle='#a81c2c';g.fillRect(x+(l?4:0),y,32-(l?4:0)-(r?4:0),32);g.fillStyle='#f0c050';if(l)g.fillRect(x+4,y,2,32);if(r)g.fillRect(x+26,y,2,32);};
  return{bg:'#141420',fill:'x',tiles:{
    '.':{draw:floor},'r':{draw:carpet},
    '_':{draw:(g,x,y,c)=>{g.fillStyle='#8a5a30';g.fillRect(x,y,32,32);g.fillStyle='#6a4220';for(let i=0;i<4;i++)g.fillRect(x,y+i*8+6,32,2);}},
    '#':{solid:true,draw:wall},
    'W':{solid:true,draw:(g,x,y)=>{g.fillStyle='#2a2a3e';g.fillRect(x,y,32,32);g.fillStyle='#3a3a52';g.fillRect(x,y+28,32,4);}},
    'w':{solid:true,draw:(g,x,y)=>{wall(g,x,y);g.fillStyle='#2a2a3e';g.fillRect(x+8,y+2,16,24);g.fillStyle='#78b0f0';g.fillRect(x+10,y+4,12,20);g.fillStyle='#b8e0ff';g.fillRect(x+10,y+4,4,20);g.fillStyle='#2a2a3e';g.fillRect(x+15,y+4,2,20);}},
    't':{solid:true,anim:2,draw:(g,x,y,c)=>{wall(g,x,y);g.fillStyle='#3a2a1a';g.fillRect(x+14,y+12,4,12);g.fillStyle=c.fr?'#ffb020':'#ff7010';disc(g,x+16,y+8,5,c.fr?'#ff7010':'#ffb020');g.fillStyle='#fff4a0';g.fillRect(x+15,y+6+c.fr*2,2,3);}},
    'B':{solid:true,draw:(g,x,y)=>{wall(g,x,y);g.fillStyle='#2a1030';g.fillRect(x+8,y+2,16,26);g.fillStyle='#8a2a9a';g.fillRect(x+10,y+2,12,22);g.fillStyle='#f0c050';g.fillRect(x+14,y+8,4,8);g.fillStyle='#8a2a9a';g.fillRect(x+10,y+24,4,4);g.fillRect(x+18,y+24,4,4);}},
    'P':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#2a2a3e';g.fillRect(x+6,y,20,32);g.fillStyle='#b8b8d0';g.fillRect(x+8,y,16,32);g.fillStyle='#d8d8ec';g.fillRect(x+10,y,4,32);g.fillStyle='#8a8aa8';g.fillRect(x+20,y,4,32);}},
    'T':{solid:true,draw:(g,x,y,c)=>{carpet(g,x,y,c);g.fillStyle='#3a2010';g.fillRect(x+4,y,24,30);g.fillStyle='#e0b040';g.fillRect(x+6,y+2,20,26);g.fillStyle='#a81c2c';g.fillRect(x+9,y+6,14,18);g.fillStyle='#fff0a0';g.fillRect(x+6,y+2,20,2);}},
    'S':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#2a2a3e';g.fillRect(x,y,32,32);for(let i=0;i<4;i++){g.fillStyle=i%2?'#9e9eb4':'#b8b8cc';g.fillRect(x+2,y+i*8,28,6);}}},
    's':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#101018';g.fillRect(x,y,32,32);for(let i=0;i<4;i++){g.fillStyle=['#8a8aa0','#6a6a80','#4a4a60','#2a2a40'][i];g.fillRect(x+2+i*2,y+i*8,28-i*4,6);}}},
    'D':{noEnc:true,draw:(g,x,y)=>{wall(g,x,y);g.fillStyle='#101018';g.fillRect(x+4,y+6,24,26);disc(g,x+16,y+10,10,'#101018');}},
    'c':{solid:true,counter:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#3a2010';g.fillRect(x,y+4,32,24);g.fillStyle='#b88050';g.fillRect(x,y+6,32,10);g.fillStyle='#7a4a24';g.fillRect(x,y+16,32,10);}},
    '~':{solid:true,boat:true,anim:2,draw:(g,x,y,c)=>waterBox(g,x,y,c,'#2a4ab8','#80a8f0','#4a4a60',ch=>ch==='~')},
    'k':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#1a1a28';g.fillRect(x+8,y+2,16,28);g.fillStyle='#c0c4d8';g.fillRect(x+10,y+4,12,10);g.fillRect(x+9,y+14,14,12);g.fillStyle='#1a1a28';g.fillRect(x+12,y+8,8,2);g.fillStyle='#8a8ea8';g.fillRect(x+16,y+14,7,12);g.fillStyle='#5a5a70';g.fillRect(x+10,y+26,4,4);g.fillRect(x+18,y+26,4,4);}},
    'p':{solid:true,draw:(g,x,y,c)=>{floor(g,x,y,c);g.fillStyle='#5a3020';g.fillRect(x+10,y+20,12,10);disc(g,x+16,y+12,10,'#1e5a24');disc(g,x+14,y+10,6,'#3a9a40');}},
    'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}
function caveSet(P){
  return{bg:P.dark,fill:'#',tiles:{
    '.':{draw:(g,x,y,c)=>speck(g,x,y,P.floor,P.floorHi,6,c.seed)},
    ':':{draw:(g,x,y,c)=>{speck(g,x,y,P.floor,P.floorHi,12,c.seed);g.fillStyle=P.wallHi;g.fillRect(x+6,y+8,6,4);g.fillRect(x+20,y+20,4,4);}},
    '#':{solid:true,draw:(g,x,y,c)=>{if(P.brick)brick(g,x,y,P.wall,P.wallSh,null);else speck(g,x,y,P.wall,[P.wallHi,P.wallSh],10,c.seed);if(c.at(c.tx,c.ty+1)!=='#'&&c.at(c.tx,c.ty+1)!=='x'){g.fillStyle=P.ledge;g.fillRect(x,y+26,32,6);g.fillStyle=P.dark;g.fillRect(x,y+30,32,2);}}},
    'L':{solid:true,anim:2,bg:'lava',draw:(g,x,y,c)=>{g.fillStyle='#b83010';g.fillRect(x,y,32,32);srand(c.seed+c.fr*7);for(let i=0;i<4;i++)disc(g,x+6+Math.floor(sr()*10)*2,y+6+Math.floor(sr()*10)*2,4,'#f89020');g.fillStyle='#ffe060';g.fillRect(x+8+c.fr*6,y+12,4,2);}},
    'X':{noEnc:true,draw:(g,x,y,c)=>{speck(g,x,y,P.floor,P.floorHi,6,c.seed);g.fillStyle='rgba(255,240,200,.25)';g.fillRect(x,y,32,32);}},
    'S':{noEnc:true,draw:(g,x,y)=>{g.fillStyle=P.dark;g.fillRect(x,y,32,32);for(let i=0;i<4;i++){g.fillStyle=i%2?P.floor:P.floorHi[0];g.fillRect(x+2,y+i*8,28,6);}}},
    's':{noEnc:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);for(let i=0;i<4;i++){g.fillStyle=G.gfx.mix(P.floor,'#000000',i*.22);g.fillRect(x+2+i*2,y+i*8,28-i*4,6);}}},
    '~':{solid:true,boat:true,anim:2,draw:(g,x,y,c)=>waterBox(g,x,y,c,P.water,P.waterHi,P.wallSh,ch=>ch==='~'||ch==='=')},
    '=':{draw:(g,x,y)=>{g.fillStyle=P.water;g.fillRect(x,y,32,32);g.fillStyle='#3a2414';g.fillRect(x,y+4,32,24);g.fillStyle='#8a6038';g.fillRect(x,y+6,32,20);g.fillStyle='#5a3a20';for(let i=0;i<4;i++)g.fillRect(x+i*8+6,y+6,2,20);}},
    '*':{solid:true,anim:2,draw:(g,x,y,c)=>{speck(g,x,y,P.floor,P.floorHi,6,c.seed);g.fillStyle='#1a1030';g.fillRect(x+9,y+4,14,26);g.fillStyle=P.crystal;g.fillRect(x+11,y+6,10,22);g.fillStyle=P.crystalHi;g.fillRect(x+11,y+6,4,22);if(c.fr){g.fillStyle='#fff';g.fillRect(x+12,y+8,2,2);g.fillRect(x+17,y+18,2,2);}}},
    'b':{solid:true,draw:(g,x,y,c)=>{speck(g,x,y,P.floor,P.floorHi,6,c.seed);disc(g,x+16,y+18,12,P.dark);disc(g,x+16,y+18,10,P.wall);disc(g,x+12,y+14,4,P.wallHi);}},
    'p':{solid:true,draw:(g,x,y,c)=>{speck(g,x,y,P.floor,P.floorHi,6,c.seed);for(let i=0;i<12;i++){const hw=2+Math.floor(i/2)*2;g.fillStyle=P.dark;g.fillRect(x+16-hw-2,y+6+i*2,hw*2+4,2);g.fillStyle=P.wall;g.fillRect(x+16-hw,y+6+i*2,hw,2);g.fillStyle=P.wallSh;g.fillRect(x+16,y+6+i*2,hw,2);}}},
    'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}
const CAVE_P={dark:'#1a100a',floor:'#4a3828',floorHi:['#5e4834','#3a2a1c'],wall:'#2a1c14',wallHi:'#3e2c20',wallSh:'#1c120c',ledge:'#4e3828',water:'#1a4a8a',waterHi:'#6aa0e0',crystal:'#6ad0f0',crystalHi:'#c8f8ff'};
const DUNGEON_P={dark:'#0c0c18',floor:'#4a4a5e',floorHi:['#5a5a70','#3c3c4e'],wall:'#34344a',wallHi:'#46465e',wallSh:'#22223a',ledge:'#52526a',water:'#1a3a7a',waterHi:'#5a8ad8',crystal:'#d06af0',crystalHi:'#f8c8ff',brick:true};
const reg=(id,v)=>{if(!D.tilesets[id])D.tilesets[id]=v;};
reg('world',worldSet(WORLD_P));reg('world2',worldSet(WORLD2_P));reg('town',townSet());reg('castle',castleSet());
reg('cave',caveSet(CAVE_P));reg('dungeon',caveSet(DUNGEON_P));
G.tiles.presets={worldSet,townSet,castleSet,caveSet,WORLD_P,WORLD2_P,CAVE_P,DUNGEON_P};
/* create a recoloured world/cave tileset: GAME.tiles.makeWorld('ice_world',{grass:'#...'}) */
G.tiles.makeWorld=(id,pal)=>{D.tilesets[id]=worldSet({...WORLD_P,...pal});};
G.tiles.makeCave=(id,pal)=>{D.tilesets[id]=caveSet({...CAVE_P,...pal});};

/* ---------- tileset resolution ---------- */
const tsCache={};
function tileset(id){
  if(tsCache[id])return tsCache[id];
  const d=D.tilesets[id];if(!d)throw new Error('unknown tileset '+id);
  const base=d.base?tileset(d.base):null;
  const ts={id,bg:d.bg||(base&&base.bg)||'#000',fill:d.fill||(base&&base.fill)||'x',tiles:{}};
  if(base)Object.assign(ts.tiles,base.tiles);
  for(const ch in d.tiles)ts.tiles[ch]=normTile(ts,ch,d.tiles[ch]);
  if(!ts.tiles[' '])ts.tiles[' ']={empty:true,draw:null};
  return tsCache[id]=ts;
}
function normTile(ts,ch,spec){
  if(typeof spec==='function')spec={draw:spec};
  const t={...spec,ch};
  let draw=null;
  if(typeof spec.draw==='function')draw=spec.draw;
  else if(spec.frames){draw=(g,x,y,c)=>L.frames(g,x,y,c,spec);if(!t.anim)t.anim=spec.frames.length;}
  else if(spec.px)draw=(g,x,y,c)=>L.px(g,x,y,c,spec);
  else if(spec.lib&&L[spec.lib])draw=(g,x,y,c)=>L[spec.lib](g,x,y,c,spec);
  else if(spec.fill)draw=(g,x,y)=>{g.fillStyle=spec.fill;g.fillRect(x,y,32,32);};
  if(spec.under){const u=spec.under,inner=draw;draw=(g,x,y,c)=>{const ut=ts.tiles[u];if(ut&&ut.draw)ut.draw(g,x,y,{...c,ch:u});if(inner)inner(g,x,y,c);};}
  t.draw=draw;t.anim=t.anim||1;
  return t;
}
G.tiles.tileset=tileset;
G.tiles.invalidate=()=>{for(const k in tsCache)delete tsCache[k];};

/* ---------- map compilation ---------- */
const CH=8; // chunk size in tiles
function padRows(rows,w,h,fill){const out=[];for(let y=0;y<h;y++){const r=(rows&&rows[y])||'';out.push((r+fill.repeat(w)).slice(0,w));}return out;}
function tileSig(id){const d=D.maps[id];if(!d||!d.tileIf||!G.sys||!G.state)return'';return d.tileIf.map(r=>G.sys.cond(r.if)?'1':'0').join('');}
function compile(id){
  const d=D.maps[id];if(!d)throw new Error('unknown map '+id);
  const ts=tileset(d.tileset||'town');
  const fill=d.fill||ts.fill;
  const rows=d.rows||[];
  const w=d.w||Math.max(1,...rows.map(r=>r.length)),h=d.h||rows.length||1;
  const M={id,def:d,ts,w,h,fill,name:d.name||id};
  M.ground=padRows(rows,w,h,fill);
  // conditional tile changes (chapter additions): d.tileIf=[{if:cond, tiles:[[x,y,ch],...], rects:[{x,y,w,h,ch}]}]
  M.tileSig=tileSig(id);
  if(d.tileIf)d.tileIf.forEach((r,i)=>{if(M.tileSig[i]!=='1')return;
    const put=(x,y,ch)=>{if(x>=0&&y>=0&&x<w&&y<h)M.ground[y]=M.ground[y].slice(0,x)+ch+M.ground[y].slice(x+1);};
    for(const[x,y,ch]of r.tiles||[])put(x,y,ch);
    for(const q of r.rects||[])for(let yy=q.y;yy<q.y+(q.h||1);yy++)for(let xx=q.x;xx<q.x+(q.w||1);xx++)put(xx,yy,q.ch);});
  M.deco=d.deco?padRows(d.deco,w,h,' '):null;
  M.over=d.over?padRows(d.over,w,h,' '):null;
  M.zoneRows=d.zones&&d.zones.rows?padRows(d.zones.rows,w,h,' '):null;
  const T=ch=>ts.tiles[ch]||ts.tiles[fill]||{};
  M.tile=(x,y)=>x<0||y<0||x>=w||y>=h?T(fill):T(M.ground[y][x]);
  M.decoTile=(x,y)=>{if(!M.deco||x<0||y<0||x>=w||y>=h)return null;const c=M.deco[y][x];return c===' '||c==='.'&&!ts.tiles['.']?null:(ts.tiles[c]||null);};
  M.at=(x,y)=>x<0||y<0||x>=w||y>=h?fill:M.ground[y][x];
  // passability grid
  M.solid=new Uint8Array(w*h);
  const forceSolid=d.solidChars||'',forceWalk=d.walkChars||'';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const ch=M.ground[y][x];let s=!!T(ch).solid;
    const dt=M.decoTile(x,y);if(dt&&dt.solid)s=true;
    if(dt&&dt.walk)s=false;
    if(forceSolid.includes(ch))s=true;if(forceWalk.includes(ch))s=false;
    M.solid[y*w+x]=s?1:0;
  }
  for(const p of d.passOverrides||[])if(p.x>=0&&p.y>=0&&p.x<w&&p.y<h)M.solid[p.y*w+p.x]=p.solid?1:0;
  M.isSolid=(x,y)=>x<0||y<0||x>=w||y>=h?true:M.solid[y*w+x]===1;
  M.prop=(x,y,k)=>{const dt=M.decoTile(x,y);if(dt&&dt[k]!=null)return dt[k];return M.tile(x,y)[k];};
  // chunks
  M.cw=Math.ceil(w/CH);M.chh=Math.ceil(h/CH);
  M.chunkAnim={under:new Uint8Array(M.cw*M.chh),over:new Uint8Array(M.cw*M.chh)};
  M.hasOver=new Uint8Array(M.cw*M.chh);
  for(let cy=0;cy<M.chh;cy++)for(let cx=0;cx<M.cw;cx++){
    let au=1,ao=1,ho=0;
    for(let y=cy*CH;y<Math.min(h,cy*CH+CH);y++)for(let x=cx*CH;x<Math.min(w,cx*CH+CH);x++){
      const gt=T(M.ground[y][x]);const dt=M.decoTile(x,y);
      if(gt.over){ho=1;ao=Math.max(ao,gt.anim);}else au=Math.max(au,gt.anim);
      if(dt){if(dt.over){ho=1;ao=Math.max(ao,dt.anim);}else au=Math.max(au,dt.anim);}
      if(M.over){const oc=M.over[y][x];if(oc!==' '){const ot=ts.tiles[oc];if(ot&&ot.draw){ho=1;ao=Math.max(ao,ot.anim);}}}
    }
    M.chunkAnim.under[cy*M.cw+cx]=au;M.chunkAnim.over[cy*M.cw+cx]=ao;M.hasOver[cy*M.cw+cx]=ho;
  }
  M.cache=new Map();
  return M;
}
function drawCell(M,g,layer,x,y,px,py,fr){
  const ts=M.ts;
  const ctxFor=(rows,ch)=>({tx:x,ty:y,fr,ch,seed:x*131+y*71,map:M,at:(ax,ay)=>ax<0||ay<0||ax>=M.w||ay>=M.h?(rows===M.ground?M.fill:' '):rows[ay][ax],ground:M.at});
  const gch=M.ground[y][x],gt=ts.tiles[gch]||ts.tiles[M.fill];
  if(layer==='under'){
    if(gt&&gt.draw&&!gt.over)gt.draw(g,px,py,ctxFor(M.ground,gch));
    if(M.deco){const dc=M.deco[y][x];const dt=dc!==' '?ts.tiles[dc]:null;if(dt&&dt.draw&&!dt.over)dt.draw(g,px,py,ctxFor(M.deco,dc));}
  }else{
    if(gt&&gt.draw&&gt.over)gt.draw(g,px,py,ctxFor(M.ground,gch));
    if(M.deco){const dc=M.deco[y][x];const dt=dc!==' '?ts.tiles[dc]:null;if(dt&&dt.draw&&dt.over)dt.draw(g,px,py,ctxFor(M.deco,dc));}
    if(M.over){const oc=M.over[y][x];const ot=oc!==' '?ts.tiles[oc]:null;if(ot&&ot.draw)ot.draw(g,px,py,ctxFor(M.over,oc));}
  }
}
function chunk(M,layer,cx,cy,fr){
  const key=layer+cx+','+cy+':'+fr;
  let c=M.cache.get(key);
  if(c){M.cache.delete(key);M.cache.set(key,c);return c;}
  c=mk(CH*TS,CH*TS,g=>{
    for(let y=cy*CH;y<Math.min(M.h,cy*CH+CH);y++)for(let x=cx*CH;x<Math.min(M.w,cx*CH+CH);x++)
      drawCell(M,g,layer,x,y,(x-cx*CH)*TS,(y-cy*CH)*TS,fr);
  });
  M.cache.set(key,c);
  if(M.cache.size>140){const k=M.cache.keys().next().value;M.cache.delete(k);}
  return c;
}
/* draw a static layer ('under' or 'over') for the camera at (camX,camY) */
function drawLayer(ctx,M,layer,camX,camY,t){
  const x0=Math.max(0,Math.floor(camX/(CH*TS))),y0=Math.max(0,Math.floor(camY/(CH*TS)));
  const x1=Math.min(M.cw-1,Math.floor((camX+G.W)/(CH*TS))),y1=Math.min(M.chh-1,Math.floor((camY+G.H)/(CH*TS)));
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
    const i=cy*M.cw+cx;if(layer==='over'&&!M.hasOver[i])continue;
    const n=M.chunkAnim[layer][i];const fr=n>1?Math.floor(t*2)%n:0;
    ctx.drawImage(chunk(M,layer,cx,cy,fr),cx*CH*TS-camX,cy*CH*TS-camY);
  }
}
/* tiny overview image (used by debug/minimap) */
function minimap(M,scale=2){
  return mk(M.w*scale,M.h*scale,g=>{for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){g.fillStyle=M.isSolid(x,y)?'#333':'#9c9';g.fillRect(x*scale,y*scale,scale,scale);}});
}
Object.assign(G.tiles,{compile,drawLayer,minimap,CH,tileSig});
})();
