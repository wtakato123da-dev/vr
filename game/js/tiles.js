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

/* ======================================================================================================================
   ART TOOLKIT (16-bit look): every tile is 16x16 "art pixels" drawn at 2x. Deterministic hash/value noise in WORLD
   coordinates so textures, edges and variation continue seamlessly across tiles and chunks.
   ====================================================================================================================== */
const imul=Math.imul;
function h2(x,y,s){let n=imul(x|0,0x27d4eb2d)^imul(y|0,0x165667b1)^imul(((s|0)+0x3c6ef372)|0,0x85ebca6b);n^=n>>>15;n=imul(n,0x2c1b3c6d);n^=n>>>12;n=imul(n,0x297a2d39);n^=n>>>15;return(n>>>0)/4294967296;}
function vn(x,y,sc,s,per){const fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
  let x0=ix,x1=ix+1,y0=iy,y1=iy+1;if(per){const p=Math.max(1,Math.round(per/sc));x0=((x0%p)+p)%p;x1=((x1%p)+p)%p;y0=((y0%p)+p)%p;y1=((y1%p)+p)%p;}
  const a=h2(x0,y0,s),b=h2(x1,y0,s),c=h2(x0,y1,s),d=h2(x1,y1,s);const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;}
const fbm=(x,y,sc,s,per)=>vn(x,y,sc,s,per)*.6+vn(x,y,sc/2,s+11,per)*.28+vn(x,y,sc/4,s+23,per)*.12;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const bay=(x,y)=>(BAY[(y&3)*4+(x&3)]+.5)/16;
/* colours: '#rrggbb' <-> [r,g,b]; ramps lean dark->violet, light->warm like the sprite pipeline */
const HXC=new Map();
const hx=h=>{let v=HXC.get(h);if(v)return v;let s=String(h).replace('#','');if(s.length===3||s.length===4)s=s.split('').map(c=>c+c).join('');const n=parseInt(s.slice(0,6),16);v=[n>>16&255,n>>8&255,n&255];HXC.set(h,v);return v;};
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixA=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const MXC=new Map();
const mixH=(a,b,t)=>{const k=a+b+t;let v=MXC.get(k);if(!v){v=toHex(mixA(hx(a),hx(b),t));MXC.set(k,v);}return v;};
const DKC='#1c1034',LTC='#fffbe6';
const dk=(c,t)=>mixH(c,DKC,t),lt=(c,t)=>mixH(c,LTC,t);
const lum=c=>{const a=hx(c);return a[0]*.3+a[1]*.59+a[2]*.11;};
const pair=a=>{const[x,y]=a;return lum(x)>=lum(y)?[x,y]:[y,x];};   // -> [lighter, darker]
function canvasRW(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g];}
/* paint an art-pixel image (2x). fn(ax,ay)->'#hex'|[r,g,b]|null; post(set,get) for stamps. wrap: tileable */
function paintArt(aw,ah,fn,post,wrap){
  const W=aw*2,H=ah*2;const[c,g]=canvasRW(W,H);const id=g.createImageData(W,H),d=id.data;
  const set=(ax,ay,col)=>{if(wrap){ax=((ax%aw)+aw)%aw;ay=((ay%ah)+ah)%ah;}else if(ax<0||ay<0||ax>=aw||ay>=ah)return;
    const i=(ay*2*W+ax*2)*4;if(col==null){d[i+3]=d[i+7]=d[i+W*4+3]=d[i+W*4+7]=0;return;}const a=typeof col==='string'?hx(col):col;
    for(const o of[i,i+4,i+W*4,i+W*4+4]){d[o]=a[0];d[o+1]=a[1];d[o+2]=a[2];d[o+3]=255;}};
  const get=(ax,ay)=>{if(wrap){ax=((ax%aw)+aw)%aw;ay=((ay%ah)+ah)%ah;}else if(ax<0||ay<0||ax>=aw||ay>=ah)return null;const i=(ay*2*W+ax*2)*4;return d[i+3]?[d[i],d[i+1],d[i+2]]:null;};
  if(fn)for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){const v=fn(x,y);if(v!=null)set(x,y,v);}
  if(post)post(set,get);
  g.putImageData(id,0,0);return c;}
const SPR=new Map();
const spr=(key,aw,ah,fn,post)=>{let c=SPR.get(key);if(!c){c=paintArt(aw,ah,fn,post,false);SPR.set(key,c);}return c;};
const pidOf=(()=>{const m=new WeakMap();let n=0;return o=>{let v=m.get(o);if(!v){v=++n;m.set(o,v);}return v;};})();
/* art-pixel rect painter bound to an origin */
const AP=(g,x,y)=>(ax,ay,w,h,col)=>{g.fillStyle=col;g.fillRect(x+ax*2,y+ay*2,w*2,h*2);};
/* pixel rows sprite (2x), cached by key */
const rows2=(key,rows,pal)=>{let c=SPR.get(key);if(!c){c=G.gfx.flat(rows,pal,2);SPR.set(key,c);}return c;};
const shadowEl=(g,cx,cy,rx,ry,a)=>{g.fillStyle=`rgba(16,8,40,${a||.28})`;for(let y=-ry;y<ry;y++){const w=Math.round(rx*Math.sqrt(1-((y+.5)/ry)**2));g.fillRect(cx-w*2,cy+y*2,w*4,2);}};

/* ---------- terrains: textured ground classes that blend into lower-priority neighbours ----------
   terrain({pri, paint(ax,ay,fr)->col | tex(g,x,y,c), post, deco(g,x,y,c), frames, per (tiles), depth, rough, soft,
            rim, rimN (rim when spilling down from the tile above), rimWater, shadow (0..1 darkening just outside),
            water, shore{shallow,shallow2,foam}, recv (scale of edges spilling INTO this terrain), dir:[n,e,s,w] scales,
            blend:false (architectural: never blends), noAuto}) */
let TERRN=0;
function terrain(o){const T=Object.assign({pri:0,blend:true,depth:4.5,rough:2.5,soft:1.6,frames:1,per:8,shadow:0,recv:1},o);T.id=T.id||('terr'+(++TERRN));T.seed=TERRN*17+5;T.cv=[];
  T.rimA=T.rim&&hx(T.rim);T.rimNA=T.rimN&&hx(T.rimN);T.rimWA=T.rimWater&&hx(T.rimWater);return T;}
function drawTerr(T,g,x,y,c){
  if(T.tex)T.tex(g,x,y,c);
  else{const fr=T.frames>1?c.fr%T.frames:0;let cv=T.cv[fr];
    if(!cv)cv=T.cv[fr]=paintArt(T.per*16,T.per*16,(ax,ay)=>T.paint(ax,ay,fr),T.post&&((s,gt)=>T.post(s,gt,fr)),true);
    const P=T.per*32,sx=((c.tx*32)%P+P)%P,sy=((c.ty*32)%P+P)%P;g.drawImage(cv,sx,sy,32,32,x,y,32,32);}
  if(T.deco&&!c.overlay)T.deco(g,x,y,c);
}
G.tiles.art={h2,vn,fbm,bay,hx,toHex,mixH,dk,lt,lum,pair,paintArt,spr,rows2,AP,terrain,drawTerr,shadowEl,rampOf:c=>[dk(c,.6),dk(c,.32),c,lt(c,.28),lt(c,.55)]};

/* ======================================================================================================================
   RENDERER: per map a resolved terrain grid; chunk = ground pass (terrain + neighbour blending + cast shadows) then
   object pass (objects may overflow their cell; a one-tile ring around the chunk is drawn so overflow is seamless;
   `tall` objects also draw their upper part in the 'over' layer so they cover characters standing behind them).
   ====================================================================================================================== */
const OFF=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
function terrOf(ts,spec,depth=0){
  if(!spec||depth>4)return null;const t=spec.terrain;
  if(t)return t;
  if(spec.under){const u=ts.tiles[spec.under];if(u&&u!==spec)return terrOf(ts,u,depth+1);}
  return null;}
function buildTerr(M){
  const{w,h,ts}=M;const grid=new Array(w*h).fill(null);let auto=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=terrOf(ts,M.tile(x,y));if(t==='auto'||t==='autoW')auto.push(y*w+x);else grid[y*w+x]=t||null;}
  let tf=terrOf(ts,ts.tiles[M.fill]);M.terrFill=(tf&&typeof tf==='object')?tf:null;
  for(let pass=0;pass<12&&auto.length;pass++){const next=[],upd=[];
    for(const i of auto){const x=i%w,y=(i/w)|0,wantW=terrOf(ts,M.tile(x,y))==='autoW';const cnt=new Map();
      for(const[ox,oy]of OFF){const X=x+ox,Y=y+oy;const t=(X<0||Y<0||X>=w||Y>=h)?M.terrFill:grid[Y*w+X];if(!t||t.noAuto)continue;if(!!t.water!==wantW)continue;cnt.set(t,(cnt.get(t)||0)+(ox&&oy?1:2));}
      let best=null,bv=0;for(const[t,v]of cnt)if(v>bv){bv=v;best=t;}
      if(best)upd.push([i,best]);else next.push(i);}
    for(const[i,t]of upd)grid[i]=t;auto=next;}
  for(const i of auto){const sp=M.tile(i%w,(i/w)|0);let d=terrOf(ts,ts.tiles[sp.autoDefault||'.']);if(typeof d!=='object')d=null;grid[i]=d;}
  M.terr=grid;M.terrAt=(x,y)=>x<0||y<0||x>=w||y>=h?M.terrFill:grid[y*w+x];
}
function mkCtx(M,rows,x,y,fr,ch){const W=M.w,H=M.h,fill=rows===M.ground?M.fill:' ';
  return{tx:x,ty:y,fr,ch,seed:x*131+y*71,map:M,ground:M.at,at:(ax,ay)=>ax<0||ay<0||ax>=W||ay>=H?fill:rows[ay][ax],
    tile:(ax,ay)=>M.tile(ax,ay),terr:(ax,ay)=>M.terrAt(ax,ay),T:M.terrAt(x,y),h:s=>h2(x,y,(s|0)+7)};}
let CB=null,CBG,TM,TMG;
function bufs(){if(!CB){[CB,CBG]=canvasRW(32,32);[TM,TMG]=canvasRW(32,32);}}
/* signed distance-ish field of terrain T spilling into this cell: v<0 covered by T (v>-1: rim), src = nearest source dir */
function field(nb,T,c,me){
  const v=new Float32Array(256),src=new Int8Array(256),ks=[];for(let k=0;k<8;k++)if(nb[k]===T)ks.push(k);
  const sf=T.soft,dir=T.dir,sc=me.recv||1;
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const X=i+.5,Y=j+.5;let S=0,best=1e9,bk=1;
    for(const k of ks){const[ox,oy]=OFF[k];const dx=ox<0?X:ox>0?16-X:0,dy=oy<0?Y:oy>0?16-Y:0;let d=Math.sqrt(dx*dx+dy*dy);
      if(dir)d*=oy<0?dir[0]:oy>0?dir[2]:ox>0?dir[1]:dir[3];S+=Math.exp(-d/sf);if(d<best){best=d;bk=k;}}
    const ds=-sf*Math.log(S),wx=c.tx*16+i,wy=c.ty*16+j;
    const thr=(T.depth+T.rough*(vn(wx,wy,5,T.seed)*2-1))*sc-(h2(wx,wy,T.seed)<.1?1:0);
    v[j*16+i]=ds-thr;src[j*16+i]=bk;}
  return{v,src};}
const put4=(d,i,a)=>{const x=i&15,y=i>>4,o=(y*2*32+x*2)*4;for(const p of[o,o+4,o+128,o+132]){d[p]=a[0];d[p+1]=a[1];d[p+2]=a[2];d[p+3]=255;}};
const get4=(d,i)=>{const x=i&15,y=i>>4,o=(y*2*32+x*2)*4;return[d[o],d[o+1],d[o+2],d[o+3]];};
const FOAMW=[1.1,1.7,2.3,1.7];
function paintGround(M,g,x,y,px,py,c,me){
  const nb=new Array(8);let hi=null,shoreN=false;
  if(me.blend||me.shore)for(let k=0;k<8;k++){const t=M.terrAt(x+OFF[k][0],y+OFF[k][1]);nb[k]=t;
    if(!t||t===me)continue;
    if(me.blend&&t.blend&&t.pri>me.pri){if(!hi)hi=[];if(!hi.includes(t))hi.push(t);}
    if(me.shore&&!t.water&&t.pri>me.pri)shoreN=true;}
  if(!hi){drawTerr(me,g,px,py,c);return;}
  bufs();CBG.clearRect(0,0,32,32);drawTerr(me,CBG,0,0,c);
  const id=CBG.getImageData(0,0,32,32),d=id.data;hi.sort((a,b)=>a.pri-b.pri);
  const F=hi.map(T=>[T,field(nb,T,c,me)]);
  if(shoreN){const L=new Float32Array(256).fill(99);for(const[T,f]of F)if(!T.water)for(let i=0;i<256;i++)if(f.v[i]<L[i])L[i]=f.v[i];
    const S=me.shore,fw=FOAMW[c.fr%4],foam=hx(S.foam),sh1=hx(S.shallow),sh2=hx(S.shallow2||S.shallow);
    for(let i=0;i<256;i++){const l=L[i];if(l<0||l>8)continue;const wx=c.tx*16+(i&15),wy=c.ty*16+(i>>4);const p=get4(d,i);
      if(l<fw&&h2(wx,wy,91)>.12)put4(d,i,foam);
      else if(l<fw+1.6&&((wx+wy*3+c.fr*2)%7===0))put4(d,i,foam);
      else if(l<3.6)put4(d,i,mixA(p,sh1,.7));
      else if(l<6.2||(l<7.6&&bay(wx,wy)<.5))put4(d,i,mixA(p,sh2,.6));}}
  for(const[T,f]of F){
    if(T.shadow)for(let i=0;i<256;i++){const v=f.v[i];if(v>=0&&v<1.2){const p=get4(d,i);put4(d,i,[p[0]*(1-T.shadow),p[1]*(1-T.shadow),p[2]*(1-T.shadow*.7)]);}}
    TMG.clearRect(0,0,32,32);drawTerr(T,TMG,0,0,{...c,overlay:true,recv:me});const td=TMG.getImageData(0,0,32,32).data;
    const rimW=me.water&&T.rimWA;
    for(let i=0;i<256;i++){const v=f.v[i];if(v>=0)continue;
      if(v>-1){const r=rimW||(f.src[i]===1&&T.rimNA)||T.rimA;if(r){put4(d,i,r);continue;}}
      const p=get4(td,i);if(p[3])put4(d,i,p);}}
  CBG.putImageData(id,0,0);g.drawImage(CB,px,py);
}
/* SNES-style drop shadows cast by `cast` tiles (walls, houses) onto the cells below / to the right (light from upper-left) */
function castShadow(M,g,x,y,px,py,spec){
  if(spec&&spec.cast)return;const cs=(ax,ay)=>{if(ax<0||ay<0||ax>=M.w||ay>=M.h)return 0;const t=M.tile(ax,ay);const v=t&&t.cast;return v===true?4:(v|0);};
  const up=cs(x,y-1),lf=cs(x-1,y),ul=cs(x-1,y-1);if(!up&&!lf&&!ul)return;
  g.fillStyle=M.ts.shadowCol||'rgba(20,10,48,.32)';
  for(let j=0;j<16;j++){let a=16,b=0;
    if(up&&j<up){a=Math.min(a,ul?0:j);b=16;}
    if(lf){const e=ul?lf:Math.min(j,lf);if(e>0){a=0;b=Math.max(b,e);}}
    if(ul&&!up&&!lf&&j<ul){a=0;b=Math.max(b,ul);}
    if(b>a)g.fillRect(px+a*2,py+j*2,(b-a)*2,2);}
}
function groundCell(M,g,x,y,px,py,fr){
  const ts=M.ts,gch=M.ground[y][x],gt=ts.tiles[gch]||ts.tiles[M.fill]||{};
  const c=mkCtx(M,M.ground,x,y,fr,gch);const me=M.terr[y*M.w+x];
  if(gt.over){}
  else if(me){paintGround(M,g,x,y,px,py,c,me);if(gt.ground)gt.ground(g,px,py,c);}
  else if(gt.draw)gt.draw(g,px,py,c);
  if(!gt.over)castShadow(M,g,x,y,px,py,gt);
  if(M.deco){const dc=M.deco[y][x];const dt=dc!==' '?ts.tiles[dc]:null;if(dt&&dt.draw&&!dt.over&&!dt.obj)dt.draw(g,px,py,mkCtx(M,M.deco,x,y,fr,dc));}
}
function callObj(M,g,spec,x,y,px,py,c,over){
  const tall=spec.tall||0;if(over&&!tall)return;
  g.save();g.beginPath();
  if(over)g.rect(px-32,py-tall,96,tall);else if(spec.objClip==='cell')g.rect(px,py,32,32);else g.rect(px-32,py,96,64);
  g.clip();spec.obj(g,px,py,c);g.restore();}
function objCell(M,g,x,y,px,py,fr,over){
  if(x<0||y<0||x>=M.w||y>=M.h)return;const ts=M.ts,gch=M.ground[y][x],gt=ts.tiles[gch]||ts.tiles[M.fill];
  if(gt&&gt.obj&&!gt.over)callObj(M,g,gt,x,y,px,py,mkCtx(M,M.ground,x,y,fr,gch),over);
  if(M.deco){const dc=M.deco[y][x];const dt=dc!==' '?ts.tiles[dc]:null;if(dt&&dt.obj&&!dt.over)callObj(M,g,dt,x,y,px,py,mkCtx(M,M.deco,x,y,fr,dc),over);}
}
/* white "blank page" post filter (whiteOf): luminance edges -> pencil lines on white */
function whitePost(g,W,H){
  const im=g.getImageData(0,0,W,H),p=im.data,n=W*H,L=new Float32Array(n);
  for(let i=0;i<n;i++)L[i]=p[i*4+3]?(.3*p[i*4]+.59*p[i*4+1]+.11*p[i*4+2])/255:-1;
  for(let i=0;i<n;i++){if(L[i]<0)continue;const x=i%W,y=(i/W)|0;let e=0;
    if(x+1<W&&L[i+1]>=0)e=Math.max(e,Math.abs(L[i]-L[i+1]));if(x>0&&L[i-1]>=0)e=Math.max(e,Math.abs(L[i]-L[i-1]));
    if(y+1<H&&L[i+W]>=0)e=Math.max(e,Math.abs(L[i]-L[i+W]));if(y>0&&L[i-W]>=0)e=Math.max(e,Math.abs(L[i]-L[i-W]));
    const v=e>.12?150:e>.05?205:Math.round(244+L[i]*10);p[i*4]=p[i*4+1]=v;p[i*4+2]=Math.min(255,v+6);}
  g.putImageData(im,0,0);}

/* ======================================================================================================================
   SHARED OBJECT PAINTERS (clustered shading, coloured outlines - matches the character sprites)
   ====================================================================================================================== */
const W2S=(c,wx)=>(wx-c.tx*16)*2;   // world art x -> offset in px from the cell origin
/* tree crown with leaf clumps */
function crownSpr(P,r,v,snow){
  const S=2*r+1,ol=P.treeDark,c1=mixH(P.treeDark,P.tree,.45),c2=P.tree,c3=P.treeHi,c4=lt(P.treeHi,.32),sn=P.snowCap||'#f4f8ff',sn2=P.snowCapSh||'#c8d4ec';
  return spr('crown'+pidOf(P)+':'+r+':'+v+':'+(snow?1:0),S,S,(x,y)=>{
    const dx=x-r,dy=y-r,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    const rr=r*(.84+.16*vn(Math.cos(a)*2.4+4,Math.sin(a)*2.4+4,1,v*7+1));if(d>rr)return null;
    if(d>rr-1.1)return(dx+dy>-r*.3)?ol:c1;
    let d1=9,d2=9,lx=0,ly=0;const gx=Math.floor(x/3),gy=Math.floor(y/3);
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=gx+i,Y=gy+j,cx=X*3+1+(h2(X,Y,v)-.5)*1.6,cy=Y*3+1+(h2(X,Y,v+9)-.5)*1.6,e=Math.hypot(x-cx,y-cy);
      if(e<d1){d2=d1;d1=e;lx=x-cx;ly=y-cy;}else if(e<d2)d2=e;}
    let l=-(dx*.55+dy*.8)/r*.8+(-(lx*.6+ly*.8)/2)*.38+(bay(x,y)-.5)*.14;if(d2-d1<.55)l-=.28;
    if(snow&&l>.05&&dy<r*.35)return l>.35?sn:sn2;
    return l<-.42?c1:l<.04?c2:l<.42?c3:c4;});}
function trunkAt(g,px,py,P,h){const t=P.trunk||'#5a3a1a';g.fillStyle=dk(t,.45);g.fillRect(px-3,py,6,h*2);g.fillStyle=t;g.fillRect(px-2,py,2,h*2-2);g.fillStyle=lt(t,.3);g.fillRect(px-2,py,1,h*2-4);}
/* forest mass: crowns on a jittered world lattice, ordered by depth, clipped to own column band */
function forestObj(o){
  return(g,x,y,c)=>{
    const P=o.pal(c),F=(ax,ay)=>o.isF(c.at(ax,ay)),tx=c.tx,ty=c.ty,l=F(tx-1,ty),r=F(tx+1,ty),u=F(tx,ty-1),d=F(tx,ty+1);
    const snow=!!(c.T&&c.T.snowy),A=AP(g,x,y);
    if(o.single&&!l&&!r&&!u&&!d){shadowEl(g,x+18,y+28,8,3,.3);trunkAt(g,x+16,y+18,P,6);
      const R=o.single;g.drawImage(crownSpr(P,R,tx*7+ty*3&3,snow),x+16-R*2-1,y+14-R*2-2);return;}
    A(l?0:3,u?0:5,16-(l?0:3)-(r?0:3),16-(u?0:5)-(d?0:6),mixH(P.treeDark,P.tree,.25));
    g.save();g.beginPath();g.rect(x-(l?0:16),y-48,32+(l?0:16)+(r?0:16),128);g.clip();
    const wx0=tx*16,wy0=ty*16,sx=o.sx,sy=o.sy,list=[];
    for(let k=Math.floor(wy0/sy)-1;k<=Math.ceil((wy0+16)/sy)+1;k++)for(let m=Math.floor((wx0-20)/sx)-1;m<=Math.ceil((wx0+36)/sx)+1;m++){
      const cx=Math.round(m*sx+(k&1?sx/2:0)+(h2(m,k,o.seed)-.5)*o.j),cy=Math.round(k*sy+(h2(m,k,o.seed+5)-.5)*o.j);
      if(cy<wy0||cy>=wy0+16)continue;const X=Math.floor(cx/16);if(X<tx-1||X>tx+1||!F(X,ty))continue;
      const R=o.r[0]+Math.floor(h2(m,k,o.seed+2)*(o.r[1]-o.r[0]+1));if(Math.abs(cx-(wx0+8))>8+R+1)continue;
      list.push([cy,cx,R,(m*3+k)&3,X]);}
    list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    for(const[cy,cx,R,v,X]of list){const sx0=x+W2S(c,cx),sy0=y+(cy-wy0)*2;
      if(o.trunks&&!F(X,ty+1)&&cy>wy0+5){shadowEl(g,sx0+4,sy0+R*2+2,R,2,.25);trunkAt(g,sx0+1,sy0+R*2-4,P,3);}
      g.drawImage(crownSpr(P,R,v,snow),sx0-R*2,sy0-R*2);}
    g.restore();};}
/* mountain peak sprite: lit left face, shaded right, jagged ridge, gullies, snow cap */
function peakSpr(P,W,H,v,snow){
  return spr('peak'+pidOf(P)+':'+W+':'+H+':'+v+':'+snow,W,H,(x,y)=>{
    const A=W*(.42+.16*h2(v,1,3)),t=y/H,jl=(vn(y,v,2.2,v+1)-.5)*2.2,jr=(vn(y,v+9,2.2,v+2)-.5)*2.2;
    const xl=A-A*t+jl*(t>.15?1:0),xr=A+(W-1-A)*t+jr*(t>.15?1:0);if(y<1||x<xl-.5||x>xr+.5)return null;
    if(x<xl+.6||x>xr-.6)return P.mtnEdge;
    const rid=A+(vn(y,v+4,3,v+3)-.5)*2.4+t*1.5,lit=x<rid;
    const sl=H*(snow?.62:.36)+(vn(x,v,2,v+5)-.5)*3;
    if(y<sl)return lit?(x<rid-2&&y>2?P.mtnSnow:lt(P.mtnSnow,.3)):P.mtnSnowSh;
    if(Math.abs(x-rid)<.6)return lit?lt(P.mtnRock,.35):dk(P.mtnRockSh,.2);
    const gl=lit?((x+y*.9+v)%5<1&&vn(x,y,3,v)>.35):((x-y*.9+v+50)%5<1&&vn(x,y,3,v+1)>.3);
    if(lit)return gl?mixH(P.mtnRock,P.mtnRockSh,.6):(y>H-3?mixH(P.mtnRock,P.mtnRockSh,.5):(x<xl+2.5&&y<H*.8?lt(P.mtnRock,.22):P.mtnRock));
    return gl?dk(P.mtnRockSh,.3):(x>xr-2.5?dk(P.mtnRockSh,.18):P.mtnRockSh);});}
function drawPeak(g,c,x,y,P,wcx,wby,W,H,v,snow){g.drawImage(peakSpr(P,W,H,v,snow),x+W2S(c,wcx)-W,y+(wby-c.ty*16-H)*2);}
function mountainObj(isM,cave){
  return(g,x,y,c,P0)=>{const P=c.P||P0,tx=c.tx,ty=c.ty,M=(ax,ay)=>isM(c.at(ax,ay)),l=M(tx-1,ty),r=M(tx+1,ty),u=M(tx,ty-1),d=M(tx,ty+1);
    const snow=c.T&&c.T.snowy?1:0,A=AP(g,x,y),hh=k=>h2(tx,ty,k);
    A(l?0:4,u?0:8,16-(l?0:4)-(r?0:4),16-(u?0:8)-(d?0:2),dk(P.mtnRockSh,.25));
    if(u&&l)A(0,0,6,6,dk(P.mtnRockSh,.25));
    if(r){drawPeak(g,c,x,y,P,tx*16+16+Math.round(hh(1)*2-1),ty*16+10,15,11+Math.round(hh(2)*2),(tx+ty)&3,snow);}
    if(u&&!r){drawPeak(g,c,x,y,P,tx*16+12,ty*16+6,13,10,(tx*3+ty)&3,snow);}
    const W=19+Math.round(hh(3)*4),H=17+Math.round(hh(4)*4);
    drawPeak(g,c,x,y,P,tx*16+8+Math.round(hh(5)*3-1)+Math.floor(W/2)-9,ty*16+16,W,H,(tx*5+ty*3)&7,snow);
    if(cave){A(5,10,6,6,P.mtnEdge);A(6,11,4,5,'#08060c');A(6,10,4,1,dk(P.mtnRockSh,.4));A(5,15,6,1,dk(P.mtnRockSh,.5));}
  };}

/* ---------- world map ---------- */
function worldSet(P){
  const[gL,gD]=pair(P.grassHi),[sL,sD]=pair(P.sandHi),[rL,rD]=pair(P.roadHi),[nL,nD]=pair(P.snowHi),[wL,wD]=pair(P.swampHi);
    const grass=mkGrass(P,'w_grass'+pidOf(P),{rimWater:lt(P.sand,.25)}),g3=mixH(P.grass,gL,.5);
  const sand=terrain({id:'w_sand',pri:2,rim:mixH(P.sand,sD,.7),rimWater:lt(P.sand,.4),shadow:.1,
    paint:(x,y)=>{const r=(y+2.4*Math.sin(x*.19+vn(x,y,16,12,128)*5))%7;const n=vn(x,y,16,13,128)+(bay(x,y)-.5)*.15;
      if(r<1&&n>.3)return sD;if(r<2&&n>.3)return sL;return n<.35?mixH(P.sand,sD,.4):P.sand;}});
  const snow=terrain({id:'w_snow',pri:5,snowy:true,rim:nD,rimWater:nL,shadow:.08,
    paint:(x,y)=>{const n=fbm(x,y,32,14,128)*.8+vn(x,y,6,15,128)*.2,d=bay(x,y);
      if(h2(x,y,16)<.006)return'#ffffff';if(n<.34||(n<.4&&d<.5))return mixH(P.snow,nD,.55);if(n<.44&&d<.25)return mixH(P.snow,nD,.55);return n>.7?nL:P.snow;}});
  const road=terrain({id:'w_road',pri:1,recv:.55,rim:dk(rD,.15),shadow:.12,
    paint:(x,y)=>{const n=vn(x,y,8,17,128)+(bay(x,y)-.5)*.2,hh=h2(x,y,18);if(hh<.03)return rL;if(hh<.055)return dk(rD,.2);return n<.38?rD:n>.72?mixH(P.road,rL,.5):P.road;}});
  const swamp=terrain({id:'w_swamp',pri:3,rim:dk(wD,.3),shadow:.1,
    paint:(x,y)=>{const n=fbm(x,y,16,19,128)+(bay(x,y)-.5)*.12;if(n<.38)return h2(x,y,20)<.05?wL:dk(wD,.25);if(n<.44)return wD;
      return h2(x,y,21)<.06?wL:n>.66?mixH(P.swamp,wL,.5):P.swamp;},
    post:(set)=>{for(let k=0;k<12;k++)for(let m=0;m<12;m++){if(h2(m,k,22)>.4)continue;const x=m*11+Math.floor(h2(m,k,23)*6),y=k*11+Math.floor(h2(m,k,24)*6);
      for(let i=0;i<3;i++){set(x+i*2,y-i%2,wL);set(x+i*2,y+1-i%2,dk(wD,.2));}}}});
  const sD2=dk(P.sea,.22),sHi=P.seaHi,sMid=mixH(P.sea,P.seaHi,.45);
  const water=(id,col,hiC,pri,step)=>terrain({id,pri,water:true,frames:4,depth:3,rough:1.5,
    shore:{foam:P.foam,shallow:mixH(hiC,'#b8fff0',.25),shallow2:mixH(col,hiC,.4)},
    paint:(x,y)=>{const n=fbm(x,y,32,25+pri*8,128)+(bay(x,y)-.5)*.1;return n<.42?dk(col,.2):n>.7?mixH(col,hiC,.22):col;},
    post:(set,get,fr)=>{for(let k=0;k<18;k++)for(let m=0;m<11;m++){const x=m*step+(k&1)*5+Math.floor(h2(m,k,26)*4),y=k*7+Math.floor(h2(m,k,27)*3),st=(Math.floor(h2(m,k,28)*4)+fr)%4;
      if(st===1){set(x,y,mixH(col,hiC,.6));set(x+1,y,mixH(col,hiC,.6));}
      else if(st===2){set(x-1,y,hiC);set(x,y,lt(hiC,.3));set(x+1,y,lt(hiC,.3));set(x+2,y,hiC);set(x-2,y-1,mixH(col,hiC,.5));set(x+3,y-1,mixH(col,hiC,.5));}
      else if(st===3){set(x-1,y-1,mixH(col,hiC,.5));set(x+2,y-1,mixH(col,hiC,.5));}}}});
  const sea=water('w_sea',P.sea,P.seaHi,0,12),river=water('w_river',P.river,P.riverHi,.5,9);
  const lava=terrain({id:'w_lava',pri:.2,frames:2,rim:'#2a1008',shadow:.2,
    paint:(x,y,fr)=>{const n=fbm(x+fr*3,y,16,31,128);return n<.4?'#a02808':n<.55?'#d84818':n<.7?'#f88828':'#ffd860';}});
  const auto='auto',isT=ch=>ch==='T',isM=ch=>ch==='^'||ch==='C';
  const PT={...P,snowCap:P.snow,snowCapSh:nD};
  const forest=forestObj({pal:()=>PT,isF:isT,sx:8,sy:6,j:2,r:[5,6],seed:3,trunks:true});
  const mtn=mountainObj(isM),cave=mountainObj(isM,true);
  const house=(g,x,y,roof,wall)=>{const A=AP(g,x,y),k=dk(roof,.55);A(1,0,4,1,k);A(0,1,6,1,k);A(1,1,4,1,lt(roof,.2));A(0,2,6,1,roof);A(-1,2,1,1,k);A(6,2,1,1,k);A(-1,3,8,1,k);A(0,4,6,3,k);A(1,4,4,2,wall);A(1,4,4,1,dk(wall,.2));A(2,5,1,1,'#3a2414');A(4,5,1,1,'#ffe8a0');};
  return{bg:P.sea,fill:'~',tiles:{
    '~':{name:'sea',solid:true,boat:true,terrain:sea,bg:'sea'},
    'r':{name:'river',solid:true,boat:true,terrain:river},
    '.':{name:'plains',land:true,terrain:grass},
    'H':{name:'hills',land:true,terrain:auto,obj:(g,x,y,c)=>{for(const[cx,cy,w]of[[5,9,5],[11,13,4]]){const A=AP(g,x,y);
      for(let j=0;j<w;j++){const hw=Math.round(w*Math.sqrt(1-((w-j)/w)**2));A(cx-hw,cy-j,hw*2,1,j===w-1?P.hill:mixH(P.grass,P.hill,.25));A(cx-hw,cy-j,Math.max(1,hw-1),1,j>w-3?g3:P.grass);}
      A(cx-w,cy,w*2,1,dk(P.hill,.2));}}},
    'T':{name:'forest',bg:'forest',terrain:auto,obj:forest,tall:16},
    '^':{name:'mountain',solid:true,terrain:auto,obj:(g,x,y,c)=>mtn(g,x,y,c,P),tall:14},
    'C':{name:'cave',noEnc:true,terrain:auto,obj:(g,x,y,c)=>cave(g,x,y,c,P),tall:14},
    ':':{name:'road',land:true,noEnc:true,terrain:road},
    's':{name:'desert',land:true,bg:'desert',terrain:sand},
    'n':{name:'snow',land:true,bg:'snow',terrain:snow},
    'w':{name:'swamp',bg:'swamp',terrain:swamp},
    '=':{name:'bridge',noEnc:true,terrain:'autoW',obj:(g,x,y,c)=>{const A=AP(g,x,y),v=c.at(c.tx,c.ty-1)!=='='&&!'~r'.includes(c.at(c.tx,c.ty-1))||'~r'.includes(c.at(c.tx-1,c.ty));
      if(v){A(1,0,14,16,'#3a2414');A(2,0,12,16,'#9a6a3a');for(let j=0;j<16;j+=3)A(2,j,12,1,'#6a4424');A(2,0,1,16,'#c8945a');A(14,0,1,16,'#5a3418');}
      else{A(0,2,16,12,'#3a2414');A(0,3,16,10,'#9a6a3a');for(let i=0;i<16;i+=3)A(i,3,1,10,'#6a4424');A(0,3,16,1,'#c8945a');A(0,12,16,1,'#5a3418');A(0,14,16,1,'rgba(0,0,40,.25)');}}},
    'P':{name:'pier',noEnc:true,terrain:'autoW',obj:(g,x,y,c)=>{const A=AP(g,x,y);A(1,0,14,16,'#3a2414');A(2,0,12,16,'#a87444');for(let j=1;j<16;j+=3)A(2,j,12,1,'#6a4424');A(2,0,1,16,'#d09a60');A(1,15,14,1,'rgba(0,0,40,.3)');}},
    'V':{name:'town',noEnc:true,terrain:auto,obj:(g,x,y,c)=>{const A=AP(g,x,y);shadowEl(g,x+16,y+27,12,3,.22);
      house(g,x+4,y+4,P.roof,P.wall);house(g,x+18,y+8,mixH(P.roof,'#3050c0',.35),P.wall);house(g,x+8,y+16,P.roof,P.wall);
      g.drawImage(crownSpr(P,3,1,0),x+20,y+18);}},
    'K':{name:'castle',noEnc:true,terrain:auto,tall:12,obj:(g,x,y,c)=>{
      const K=(ax,ay)=>c.at(ax,ay)==='K',bx=K(c.tx-1,c.ty)?-1:0,by=K(c.tx,c.ty-1)?-1:0,big=K(c.tx+1,c.ty)||K(c.tx-1,c.ty)||K(c.tx,c.ty+1)||K(c.tx,c.ty-1);
      const s=big?2:1,ox=x+bx*32,oy=y+by*32,A=(ax,ay,w,h,col)=>{g.fillStyle=col;g.fillRect(ox+ax*s*2,oy+ay*s*2,w*s*2,h*s*2);};
      if(bx===0&&by===0||!big){const st=P.stone,sh=P.stoneSh,k=dk(sh,.5),rf=P.roof;
        shadowEl(g,ox+17*s,oy+30*s,13*s,2*s,.25);
        A(1,6,14,9,k);A(2,7,12,7,st);A(9,7,5,7,sh);for(let i=2;i<14;i+=2)A(i,6,1,1,st);
        A(0,3,4,12,k);A(1,4,2,10,st);A(2,4,1,10,sh);A(12,3,4,12,k);A(13,4,2,10,st);A(14,4,1,10,sh);
        A(0,2,4,2,dk(rf,.3));A(1,1,2,1,rf);A(12,2,4,2,dk(rf,.3));A(13,1,2,1,rf);
        A(5,2,6,6,k);A(6,3,4,4,st);A(8,3,2,4,sh);A(5,0,6,3,dk(rf,.3));A(6,0,3,2,rf);A(7,-1,2,1,lt(rf,.2));
        A(6,11,4,4,k);A(7,11,2,4,'#2a1810');A(7,5,1,1,'#ffe890');A(3,8,1,1,'#ffe890');A(13,8,1,1,'#ffe890');}
      }},
    'X':{name:'tower',noEnc:true,terrain:auto,tall:16,obj:(g,x,y)=>{const A=AP(g,x,y),k=dk(P.stoneSh,.5);shadowEl(g,x+18,y+29,7,2,.25);
      A(4,-4,8,19,k);A(5,-3,6,17,P.stone);A(8,-3,3,17,P.stoneSh);A(5,-3,1,17,lt(P.stone,.3));for(let j=0;j<16;j+=3)A(5,j-2,6,1,mixH(P.stone,P.stoneSh,.5));
      A(3,-7,10,4,k);A(4,-8,8,4,P.roof);A(5,-9,4,2,lt(P.roof,.25));A(10,-8,2,4,dk(P.roof,.3));A(7,10,2,4,'#2a1810');A(7,1,1,2,'#ffe890');}},
    'L':{name:'lava',solid:true,terrain:lava},
    'x':{name:'void',solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}

/* ---------- shared ground terrains ---------- */
function mkGrass(P,id,extra){const[gL,gD]=pair(P.grassHi),g1=mixH(P.grass,gD,.55),g3=mixH(P.grass,gL,.5),fl=P.flowers||['#fff8d8','#ffe060','#ff9ab8'];
  return terrain({id,pri:4,rim:dk(gD,.25),shadow:.14,...extra,
    paint:(x,y)=>{const n=fbm(x,y,32,4,128)*.7+vn(x,y,8,6,128)*.3+(bay(x,y)-.5)*.1;return n<.4?g1:n<.63?P.grass:g3;},
    post:(set,get)=>{for(let k=0;k<20;k++)for(let m=0;m<18;m++){const hh=h2(m,k,8);if(hh>(P.tufts||.55))continue;const x=m*7+(k&1)*3+Math.floor(h2(m,k,9)*4),y=k*6+Math.floor(h2(m,k,10)*3);
      const p=get(x,y)||hx(P.grass),D1=mixA(p,hx(dk(gD,.2)),.6),L1=mixA(p,hx(gL),.7);set(x,y,D1);set(x-1,y-1,D1);set(x+1,y-1,D1);set(x-1,y-2,L1);set(x+1,y-2,L1);
      if(hh<(P.flowerRate||.035)){set(x+3,y-3,fl[Math.floor(h2(m,k,11)*fl.length)]);set(x+3,y-2,dk(gD,.3));}}}});}
/* voronoi stones (cobble / flagstone / rubble), tileable */
function stoneTerr(o){const tones=o.tones,mort=o.mortar,cs=o.cell||[5,4];
  return terrain({pri:o.pri??2,blend:o.blend!==false,rim:o.rim,shadow:o.shadow||.12,recv:o.recv||1,id:o.id,
    paint:(x,y)=>{const gx=Math.floor(x/cs[0]),gy=Math.floor(y/cs[1]),NX=128/cs[0],NY=128/cs[1];let d1=99,d2=99,lx=0,ly=0,sid=0;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=gx+i,Y=gy+j,wX=((X%NX)+NX)%NX,wY=((Y%NY)+NY)%NY,
        cx=X*cs[0]+cs[0]/2+(h2(wX,wY,o.s||1)-.5)*cs[0]*.7+(o.row&&(Y&1)?cs[0]/2:0),cy=Y*cs[1]+cs[1]/2+(h2(wX,wY,(o.s||1)+3)-.5)*cs[1]*.6,e=Math.hypot((x+.5-cx)/cs[0],(y+.5-cy)/cs[1]);
        if(e<d1){d2=d1;d1=e;lx=x+.5-cx;ly=y+.5-cy;sid=wX*31+wY;}else if(e<d2)d2=e;}
      if(d2-d1<(o.gap||.14))return mort;
      const t=tones[Math.floor(h2(sid,0,o.s||1)*tones.length)],l=-(lx/cs[0]+ly/cs[1]);
      if(d2-d1<.3&&l<0)return dk(t,.22);if(l>.32&&d2-d1<.42)return lt(t,.28);
      return h2(x,y,77)<.04?dk(t,.12):t;}});}
function woodTerr(P,id){const w=P.wood,ws=P.woodSh||dk(P.wood,.35),gap=dk(ws,.45);
  return terrain({id,blend:false,pri:3,
    paint:(x,y)=>{const r=Math.floor(y/4),o=Math.floor(h2(r,0,41)*16),j=((x+o)%16+16)%16,pl=Math.floor((x+o)/16);
      if(y%4===3)return gap;if(j===0)return gap;const t=h2(pl,r,42);const base=t<.33?dk(w,.08):t>.7?lt(w,.08):w;
      const gr=vn(x*.35,y*2.2+r*5,1.6,43);if(gr>.72)return dk(base,.2);if(y%4===0&&j>0)return lt(base,.18);if(j===1)return lt(base,.1);return base;}});}
function waterTerr(id,col,hi,foam){return terrain({id,pri:0,water:true,frames:4,depth:3,rough:1.5,shore:{foam,shallow:mixH(hi,'#c8fff4',.2),shallow2:mixH(col,hi,.4)},
  paint:(x,y)=>{const n=fbm(x,y,16,25,128)+(bay(x,y)-.5)*.1;return n<.42?dk(col,.2):n>.68?mixH(col,hi,.25):col;},
  post:(set,get,fr)=>{for(let k=0;k<18;k++)for(let m=0;m<14;m++){const x=m*9+(k&1)*4+Math.floor(h2(m,k,26)*4),y=k*7+Math.floor(h2(m,k,27)*3),st=(Math.floor(h2(m,k,28)*4)+fr)%4;
    if(st===1){set(x,y,mixH(col,hi,.6));}else if(st===2){set(x-1,y,hi);set(x,y,lt(hi,.4));set(x+1,y,hi);}else if(st===3){set(x-1,y-1,mixH(col,hi,.5));set(x+1,y-1,mixH(col,hi,.5));}}}});}
/* wall that shows a FACE when the tile below is not a wall, otherwise its TOP (seen from above) */
const faceOf=(c,isW)=>!isW(c.at(c.tx,c.ty+1));
function wallTop(g,x,y,c,isW,top,trim){const A=AP(g,x,y),isTop=(ax,ay)=>isW(c.at(ax,ay))&&isW(c.at(ax,ay+1));A(0,0,16,16,top);
  const tx=c.tx,ty=c.ty;A(0,0,16,16,top);for(let i=0;i<16;i+=4)A(i+(ty&1)*2,((tx+i)&3)*4,1,1,lt(top,.08));
  if(!isTop(tx-1,ty))A(0,0,2,16,trim),A(0,0,1,16,lt(trim,.3));if(!isTop(tx+1,ty))A(14,0,2,16,trim),A(15,0,1,16,dk(trim,.3));
  if(!isTop(tx,ty-1))A(0,0,16,2,trim),A(0,0,16,1,lt(trim,.3));if(!isTop(tx,ty+1)&&!faceOf(c,isW)){A(0,14,16,2,trim);A(0,15,16,1,dk(trim,.35));}
  else if(isW(c.at(tx,ty+1))&&!isTop(tx,ty+1)){A(0,14,16,2,trim);A(0,15,16,1,dk(trim,.35));}}
function brickFace(g,x,y,c,P){const A=AP(g,x,y),b=P.brick,bs=P.brickSh,m=P.mortar;A(0,0,16,16,m);
  for(let r=0;r<4;r++){const o=((c.ty*4+r)&1)*4;for(let i=-1;i<4;i++){const bx=i*8+o-(c.tx&1)*0,t=h2(c.tx*4+i,c.ty*4+r,5);const col=t<.3?dk(b,.1):t>.75?lt(b,.08):b;
    const x0=Math.max(0,bx),x1=Math.min(16,bx+7);if(x1<=x0)continue;A(x0,r*4,x1-x0,3,col);A(x0,r*4,x1-x0,1,lt(col,.2));A(x0,r*4+2,x1-x0,1,mixH(col,bs,.5));}}
  A(0,0,16,1,dk(m,.3));A(0,15,16,1,dk(bs,.4));A(0,14,16,1,mixH(bs,m,.5));}

/* ---------- town ---------- */
const TOWN_P={grass:'#4f9e34',grassHi:['#66b844','#3d8428'],cob:['#b8a888','#a89878','#c4b498','#ae9c80'],mortar:'#7a6a52',wood:'#a8743c',woodSh:'#7a4c24',
  roof:'#b23a30',roof2:'#3a5aa8',wall:'#eadcb8',wallSh:'#c4ae84',timber:'#6a4424',found:'#8a8278',brick:'#6e6e84',brickSh:'#4a4a5e',mortar2:'#3a3a4c',
  inWall:'#e8d8b4',inWallSh:'#c8b088',inTop:'#3e2c28',inTrim:'#8a5a34',rug:'#a82838',rugHi:'#d04a58',rugTrim:'#f0c050',water:'#2e6ad0',waterHi:'#a8d8ff',foam:'#e8f4ff',
  tree:'#2a7a30',treeDark:'#0e3416',treeHi:'#4aa848',trunk:'#5a3a1a',roofStyle:'tile'};
function townSet(P0){const P={...TOWN_P,...(P0||{})};
  const grass=mkGrass(P,'t_grass'+pidOf(P));
  const cobble=stoneTerr({id:'t_cob'+pidOf(P),pri:2,tones:P.cob,mortar:P.mortar,rim:dk(P.mortar,.2),cell:[5,4],row:true,s:pidOf(P)});
  const wood=woodTerr(P,'t_wood'+pidOf(P)),water=waterTerr('t_water'+pidOf(P),P.water,P.waterHi,P.foam);
  const auto='auto',isH=ch=>'hdw'.includes(ch),isIW=ch=>'Wv'.includes(ch),isOW=ch=>ch==='#';
  const roofCols=c=>{const v=h2(c.tx-(c.tx%6),c.ty,3);return P.roofs?P.roofs[Math.floor(v*P.roofs.length)]:P.roof;};
  // house block helpers
  const hb=c=>{let x0=c.tx,x1=c.tx;while(x0>0&&isH(c.at(x0-1,c.ty)))x0--;while(x1<c.map.w-1&&isH(c.at(x1+1,c.ty)))x1++;let y0=c.ty;while(y0>0&&isH(c.at(c.tx,y0-1)))y0--;return{x0,x1,y0};};
  function roof(g,x,y,c){const A=AP(g,x,y),b=hb(c),R=roofCols(c),Rs=dk(R,.35),Rd=dk(R,.6),Rl=lt(R,.22),L=c.tx===b.x0,Rr=c.tx===b.x1,st=P.roofStyle;
    for(let j=-4;j<14;j++){const t=(j+4)/18,base=mixH(Rl,R,Math.min(1,t*1.3));
      for(let i=0;i<16;i++){const wx=c.tx*16+i;let col=base;
        if(st==='thatch'){const v=vn(wx*.9,j*2.6,1.4,c.ty);col=v>.62?lt(base,.15):v<.32?dk(base,.2):base;if((j+4)%4===3)col=dk(base,.25);}
        else{const course=Math.floor((j+4)/3),k=(j+4)%3,o=(course&1)*2;if(k===2)col=Rs;else if((wx+o)%4===0)col=k===0?Rs:dk(base,.12);else if(k===0)col=lt(base,.12);}
        if(st==='snow'&&j<4+Math.round(vn(wx,0,3,7)*3))col=j<1?'#ffffff':j<5?'#eef4ff':'#c8d8ee';
        g.fillStyle=col;g.fillRect(x+i*2,y+j*2,2,2);}}
    A(0,-5,16,1,Rd);A(0,-4,16,1,st==='snow'?'#ffffff':lt(R,.4));A(0,13,16,1,Rs);A(0,14,16,2,Rd);
    if(L){A(0,-5,1,21,Rd);A(1,-4,1,18,lt(R,.3));}if(Rr){A(15,-5,1,21,Rd);A(14,-4,1,18,Rs);}
    if(h2(b.x0,b.y0,9)<.55&&c.tx===b.x0+Math.min(b.x1-b.x0,1+Math.floor(h2(b.x0,b.y0,10)*Math.max(1,b.x1-b.x0-1)))){A(9,-8,4,8,'#3a2420');A(10,-8,2,7,'#a05a40');A(10,-8,1,7,'#c07a5a');A(9,-9,4,1,'#5a3a30');}}
  function hwall(g,x,y,c,kind){const A=AP(g,x,y),b=hb(c),tx=c.tx,ty=c.ty,W=P.wall,Ws=P.wallSh,tm=P.timber,below=!isH(c.at(tx,ty+1)),aboveRoof=ty-1===b.y0;
    A(0,0,16,16,W);for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(h2(tx*16+i,ty*16+j,61)<.06)A(i,j,1,1,mixH(W,Ws,.5));
    A(0,0,16,1,tm);if(tx===b.x0)A(0,0,2,16,tm),A(0,0,1,16,lt(tm,.25));if(tx===b.x1)A(14,0,2,16,tm),A(15,0,1,16,dk(tm,.3));
    if(aboveRoof)A(0,1,16,2,'rgba(30,10,30,.28)');
    if(below){A(0,13,16,3,P.found);for(let i=(ty&1)*2;i<16;i+=4)A(i,13,1,3,dk(P.found,.3));A(0,13,16,1,lt(P.found,.2));}
    if(kind==='win'){A(3,3,10,8,tm);A(4,4,8,6,'#28386a');A(4,4,8,2,'#5a8ad0');A(5,4,2,5,'#9ac8f8');A(7,4,2,6,tm);A(4,7,8,1,tm);A(2,11,12,1,dk(tm,.2));A(3,10,10,1,lt(tm,.3));
      A(1,3,2,7,dk(roofCols(c),.15));A(13,3,2,7,dk(roofCols(c),.15));A(1,3,1,7,dk(roofCols(c),.45));
      if(h2(tx,ty,4)<.5&&!below){A(3,11,10,2,'#6a4424');for(let i=3;i<13;i+=2)A(i,10,1,1,['#ff7a9a','#ffe060','#ffffff'][(i+tx)%3]);}}
    else if(kind==='door'){A(4,3,8,13,'#2a1810');A(5,4,6,12,'#7a4a24');A(5,4,6,1,'#9a6634');for(let i=6;i<11;i+=2)A(i,5,1,11,'#5a3418');A(9,10,1,1,'#f0c040');A(5,7,6,1,'#3a3a44');A(5,12,6,1,'#3a3a44');A(3,15,10,1,'#9a9488');
      if(h2(tx,ty,5)<.6){A(12,4,2,3,'#2a2a34');A(12,5,2,1,'#ffe890');}}
    else if(!below&&h2(tx,ty,6)<.3){A(5,4,6,6,dk(W,.2));A(6,5,4,4,'#c8a060');A(6,5,4,1,'#e8c890');}}
  const furniture=(fn,o={})=>({solid:true,terrain:auto,autoDefault:o.def||'_',obj:fn,...o});
  return{bg:'#4a4258',fill:'#',shadowCol:'rgba(24,12,48,.3)',tiles:{
    ',':{terrain:cobble},'.':{terrain:grass},'_':{terrain:wood},
    '#':{solid:true,cast:4,draw:(g,x,y,c)=>{if(faceOf(c,isOW)){brickFace(g,x,y,c,{brick:P.brick,brickSh:P.brickSh,mortar:P.mortar2});}
      else{wallTop(g,x,y,c,isOW,dk(P.brick,.15),lt(P.brick,.15));const A=AP(g,x,y);for(let i=2;i<16;i+=5)A(i,6,3,3,dk(P.brick,.3));}}},
    'T':{solid:true,terrain:auto,autoDefault:'.',tall:18,obj:forestObj({pal:()=>P,isF:ch=>ch==='T',sx:11,sy:7,j:2,r:[7,8],seed:5,trunks:true,single:9})},
    'f':{solid:true,anim:4,draw:(g,x,y,c)=>{drawTerr(water,g,x,y,c);const A=AP(g,x,y),F=(ax,ay)=>c.at(ax,ay)==='f',l=F(c.tx-1,c.ty),r=F(c.tx+1,c.ty),u=F(c.tx,c.ty-1),d=F(c.tx,c.ty+1),st='#c8c4bc',sd='#8a8478';
      if(!u){A(0,0,16,3,st);A(0,0,16,1,lt(st,.4));A(0,3,16,1,'rgba(0,0,40,.35)');}if(!d){A(0,13,16,3,st);A(0,15,16,1,sd);}if(!l){A(0,0,3,16,st);A(0,0,1,16,lt(st,.4));A(3,u?0:3,1,13,'rgba(0,0,40,.3)');}if(!r){A(13,0,3,16,st);A(15,0,1,16,sd);}
      if(l&&r&&!F(c.tx-2,c.ty)===false&&u===false){}
      let x0=c.tx,x1=c.tx,y0=c.ty,y1=c.ty;while(F(x0-1,c.ty))x0--;while(F(x1+1,c.ty))x1++;while(F(c.tx,y0-1))y0--;while(F(c.tx,y1+1))y1++;
      const cx=(x0+x1+1)*16-c.tx*32,cy=(y0+y1+1)*16-c.ty*32;g.save();g.beginPath();g.rect(x,y,32,32);g.clip();
      g.fillStyle='#8a8478';g.fillRect(x+cx-6,y+cy-8,12,12);g.fillStyle='#d8d4cc';g.fillRect(x+cx-4,y+cy-8,8,10);
      g.fillStyle='#e8f6ff';const s=c.fr%4;for(let i=0;i<5;i++){const a=i*1.26+s*.3;g.fillRect(x+cx+Math.round(Math.cos(a)*(6+s*2))-1,y+cy-12+Math.round(Math.sin(a)*3+s*2),2,2);}g.fillRect(x+cx-1,y+cy-16,2,8);g.restore();}},
    '~':{solid:true,boat:true,anim:4,draw:(g,x,y,c)=>{drawTerr(water,g,x,y,c);const A=AP(g,x,y),Wt=(ax,ay)=>'~='.includes(c.at(ax,ay)),st='#b0aca0',sd='#7a766c';
      if(!Wt(c.tx,c.ty-1)){A(0,0,16,3,st);A(0,0,16,1,lt(st,.35));A(0,3,16,2,'rgba(0,10,40,.35)');}if(!Wt(c.tx,c.ty+1)){A(0,13,16,3,sd);A(0,13,16,1,st);}
      if(!Wt(c.tx-1,c.ty)){A(0,0,3,16,st);A(3,0,1,16,'rgba(0,10,40,.3)');}if(!Wt(c.tx+1,c.ty)){A(13,0,3,16,sd);A(13,0,1,16,st);}}},
    '=':{draw:(g,x,y,c)=>{drawTerr(water,g,x,y,c);const A=AP(g,x,y);A(0,0,16,16,'#3a2414');A(1,0,14,16,'#9a6a3a');for(let j=0;j<16;j+=3)A(1,j,14,1,'#6a4424');A(1,0,1,16,'#c8945a');A(0,0,1,16,'#2a1408');A(15,0,1,16,'#2a1408');}},
    'h':{solid:true,cast:5,tall:20,obj:(g,x,y,c)=>{const b=hb(c);if(c.ty===b.y0){g.save();g.beginPath();g.rect(x,y-20,32,20);g.clip();roof(g,x,y,c);g.restore();}},
      draw:(g,x,y,c)=>{const b=hb(c);if(c.ty===b.y0){g.save();g.beginPath();g.rect(x,y,32,32);g.clip();roof(g,x,y,c);g.restore();}else hwall(g,x,y,c,'win');}},
    'w':{solid:true,cast:5,tall:20,obj:(g,x,y,c)=>{const b=hb(c);if(c.ty===b.y0){g.save();g.beginPath();g.rect(x,y-20,32,20);g.clip();roof(g,x,y,c);g.restore();}},
      draw:(g,x,y,c)=>{const b=hb(c);if(c.ty===b.y0){g.save();g.beginPath();g.rect(x,y,32,32);g.clip();roof(g,x,y,c);g.restore();}else hwall(g,x,y,c,'wall');}},
    'd':{noEnc:true,cast:5,draw:(g,x,y,c)=>hwall(g,x,y,c,'door')},
    'R':{over:true,draw:(g,x,y,c)=>{const cc={...c,at:(ax,ay)=>c.at(ax,ay)===' '?'.':'h',map:c.map};roof(g,x,y,cc);}},
    'c':furniture((g,x,y,c)=>{const A=AP(g,x,y),C=ch=>ch==='c',l=C(c.at(c.tx-1,c.ty)),r=C(c.at(c.tx+1,c.ty));A(0,13,16,3,'rgba(20,10,40,.25)');
      A(l?0:1,2,16-(l?0:1)-(r?0:1),12,'#3a2010');A(l?0:2,3,16-(l?0:2)-(r?0:2),4,'#c89058');A(l?0:2,3,16-(l?0:2)-(r?0:2),1,'#e8b880');A(l?0:2,7,16-(l?0:2)-(r?0:2),6,'#8a5a2c');
      for(let i=(c.tx&1)*4+2;i<16;i+=8)A(i,8,1,4,'#6a4220');A(l?0:2,7,16-(l?0:2)-(r?0:2),1,'#5a3418');},{counter:true}),
    'b':furniture((g,x,y)=>{shadowEl(g,x+18,y+29,8,2,.3);g.drawImage(spr('barrel',12,14,(i,j)=>{const e=Math.abs(i-5.5)/6;if(e>.95&&(j<1||j>12))return null;
      if(j<2)return j===0?'#2a1408':(i===0||i===11?'#2a1408':'#b07848');const s=i<1||i>10?'#2a1408':e>.72?'#6a3818':i<4?'#c88a50':e>.45?'#8a5428':'#a86a38';
      if(j===3||j===10)return i<1||i>10?'#2a1408':i<4?'#9a9aa8':'#5a5a6a';return j===13?'#2a1408':s;}),x+4,y+2);}),
    'k':furniture((g,x,y)=>{shadowEl(g,x+18,y+29,10,2,.3);const A=AP(g,x,y);A(1,3,14,12,'#3a2010');A(2,4,12,10,'#b88a50');A(2,4,12,2,'#e0b878');A(2,13,12,1,'#7a5428');A(2,8,12,1,'#7a5428');A(2,4,1,10,'#d0a468');A(13,4,1,10,'#7a5428');for(const[a,b]of[[3,5],[12,5],[3,12],[12,12]])A(a,b,1,1,'#5a5a68');}),
    'F':{solid:true,terrain:auto,autoDefault:'.',obj:(g,x,y,c)=>{const A=AP(g,x,y),Fc=ch=>ch==='F',l=Fc(c.at(c.tx-1,c.ty)),r=Fc(c.at(c.tx+1,c.ty));
      A(0,13,16,1,'rgba(20,10,40,.22)');A(l?0:6,5,16-(l?0:6)-(r?0:6),2,'#5a3418');A(l?0:6,5,16-(l?0:6)-(r?0:6),1,'#d8a870');A(l?0:6,9,16-(l?0:6)-(r?0:6),2,'#5a3418');A(l?0:6,9,16-(l?0:6)-(r?0:6),1,'#d8a870');
      for(const px of[2,7,12]){if(!l&&px<6||!r&&px>10)continue;A(px-1,2,3,11,'#3a2010');A(px,3,1,10,'#c8945a');A(px,2,1,1,'#e8c088');}}},
    '*':{terrain:auto,autoDefault:'.',obj:(g,x,y,c)=>{for(let i=0;i<7;i++){const fx=1+Math.floor(c.h(i)*13),fy=2+Math.floor(c.h(i+9)*12),col=(P.flowers||['#ff7a9a','#ffe060','#ffffff','#a8a0ff','#ff9a40'])[Math.floor(c.h(i+20)*5)%5];
      const A=AP(g,x,y);A(fx,fy+1,1,2,'#2a6a20');A(fx-1,fy,3,1,col);A(fx,fy-1,1,3,col);A(fx,fy,1,1,'#fff8a0');A(fx+1,fy+1,1,1,dk(col,.4));}}},
    'W':{solid:true,cast:3,draw:(g,x,y,c)=>{if(faceOf(c,ch=>isIW(ch)||ch==='x'))inFace(g,x,y,c,P,0);else wallTop(g,x,y,c,ch=>isIW(ch)||ch==='x'||ch==='#',P.inTop,P.inTrim);}},
    'v':{solid:true,cast:3,draw:(g,x,y,c)=>inFace(g,x,y,c,P,1)},
    'S':{noEnc:true,terrain:auto,autoDefault:'_',obj:(g,x,y)=>{const A=AP(g,x,y);A(1,0,14,16,'#2a1a14');for(let i=0;i<5;i++){A(2,i*3+1,12,2,i%2?'#a8743c':'#c08a50');A(2,i*3+1,12,1,'#e0b070');A(2,i*3+3,12,1,'#5a3418');}A(1,0,1,16,'#6a4424');A(14,0,1,16,'#6a4424');}},
    'B':furniture((g,x,y)=>{const A=AP(g,x,y);A(1,15,15,1,'rgba(20,10,40,.3)');A(1,0,14,16,'#3a2010');A(2,1,12,14,'#7a4a24');A(2,1,12,1,'#a86a38');A(3,2,10,5,'#f4f0e8');A(3,6,10,1,'#c8c0b0');A(4,3,4,2,'#ffffff');
      A(2,7,12,8,'#3a68b8');A(2,7,12,2,'#6a98e8');for(let i=3;i<14;i+=3)A(i,10,1,4,'#2a5098');A(2,14,12,1,'#24407a');}),
    'D':furniture((g,x,y,c)=>{const A=AP(g,x,y);A(0,15,16,1,'rgba(20,10,40,.3)');A(0,-3,16,18,'#2a1408');A(1,-2,14,16,'#7a4a24');A(1,-2,14,1,'#a86a38');
      for(let r=0;r<3;r++){let i=2;while(i<14){const w=1+Math.floor(h2(c.tx*20+i,c.ty*3+r,7)*2),hh=3+Math.floor(h2(c.tx*20+i,r,8)*2);const col=['#c83838','#3858c8','#38a848','#d8b838','#8a48b8','#d87838','#e8e0c8'][Math.floor(h2(i,c.tx+r,9)*7)];
        A(i,-1+r*5+(4-hh),w,hh,col);A(i,-1+r*5+(4-hh),1,hh,lt(col,.3));i+=w;}A(1,3+r*5,14,1,'#4a2810');A(1,4+r*5,14,1,'#a86a38');}},{tall:6}),
    'p':furniture((g,x,y)=>{shadowEl(g,x+18,y+29,8,2,.3);g.drawImage(spr('pot',12,13,(i,j)=>{const dx=i-5.5,dy=j-7.5;if(j<2)return Math.abs(dx)<3.5?(j===0?'#2a1408':'#d8884a'):null;
      if(j<3)return Math.abs(dx)<2.5?'#5a2810':null;const r=Math.hypot(dx/6,dy/5.5);if(r>1)return null;if(r>.88)return'#3a1808';const l=-(dx*.5+dy*.6)/6;return l>.35?'#f0a868':l>0?'#c87040':l>-.3?'#a05428':'#7a3a18';}),x+4,y+5);}),
    't':furniture((g,x,y,c)=>{const A=AP(g,x,y),Tt=ch=>ch==='t',l=Tt(c.at(c.tx-1,c.ty)),r=Tt(c.at(c.tx+1,c.ty));A(1,13,15,2,'rgba(20,10,40,.28)');
      A(l?0:1,2,16-(l?0:1)-(r?0:1),10,'#2a1408');A(l?0:2,3,16-(l?0:2)-(r?0:2),6,'#c89058');A(l?0:2,3,16-(l?0:2)-(r?0:2),1,'#e8b880');A(l?0:2,9,16-(l?0:2)-(r?0:2),2,'#7a4a24');
      if(!l)A(2,11,2,3,'#5a3418');if(!r)A(12,11,2,3,'#5a3418');if(h2(c.tx,c.ty,3)<.5){A(6,4,4,3,'#f4f0e8');A(7,4,2,1,'#c8c0b0');A(11,4,2,2,'#8ac0f0');}}),
    'r':{terrain:terrain({id:'t_rug'+pidOf(P),blend:false,tex:(g,x,y,c)=>rugTex(g,x,y,c,P,wood)})},
    'u':furniture((g,x,y)=>{const A=AP(g,x,y);shadowEl(g,x+18,y+29,11,3,.3);A(2,7,12,8,'#3a3a4c');A(3,7,10,7,'#9a9aaa');for(let i=3;i<13;i+=3)A(i,8,1,6,'#6a6a7a');A(3,7,10,1,'#c8c8d4');A(4,8,8,2,'#1a2a5a');
      A(2,-1,1,9,'#4a2a10');A(13,-1,1,9,'#4a2a10');A(1,-2,14,2,'#7a4a24');A(1,-2,14,1,'#a86a38');A(7,0,1,4,'#8a8a9a');A(6,3,3,2,'#7a5434');},{def:',',tall:4}),
    'l':furniture((g,x,y,c)=>{const A=AP(g,x,y);shadowEl(g,x+18,y+29,5,2,.3);g.fillStyle='rgba(255,220,120,.12)';g.beginPath();g.ellipse(x+16,y+26,20,9,0,0,7);g.fill();
      A(7,2,2,13,'#2a2a34');A(8,2,1,13,'#5a5a6a');A(5,14,6,1,'#2a2a34');A(5,-5,6,7,'#2a2a34');A(6,-4,4,5,c.fr%2?'#ffe890':'#ffd060');A(6,-4,1,5,'#fff8d0');A(4,-6,8,1,'#3a3a44');},{def:',',tall:12,anim:2,objAnim:2}),
    'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}
function inFace(g,x,y,c,P,win){const A=AP(g,x,y),W=P.inWall,Ws=P.inWallSh,t=P.inTrim;A(0,0,16,16,W);
  for(let i=(c.tx&1)?1:3;i<16;i+=4)A(i,2,1,8,mixH(W,Ws,.35));A(0,0,16,2,P.inTop);A(0,2,16,1,t);A(0,3,16,1,dk(W,.12));
  A(0,10,16,5,mixH(P.wood||'#a8743c',t,.4));A(0,10,16,1,lt(t,.35));for(let i=(c.tx&1)*4+1;i<16;i+=8){A(i,11,6,3,dk(t,.05));A(i,11,6,1,dk(t,.3));}A(0,15,16,1,dk(t,.45));
  if(win){A(3,3,10,7,'#4a2a14');A(4,4,8,5,'#9ad0ff');A(4,4,8,1,'#d8f0ff');A(5,5,2,3,'#e8f8ff');A(7,4,1,5,'#4a2a14');A(4,6,8,1,'#4a2a14');A(2,9,12,1,lt(t,.3));A(2,10,12,1,dk(t,.2));}}
function rugTex(g,x,y,c,P,floor){drawTerr(floor,g,x,y,c);const A=AP(g,x,y),R=(ax,ay)=>c.at(ax,ay)===c.ch,l=R(c.tx-1,c.ty),r=R(c.tx+1,c.ty),u=R(c.tx,c.ty-1),d=R(c.tx,c.ty+1);
  const x0=l?0:1,y0=u?0:1,x1=r?16:15,y1=d?16:15;A(x0,y0,x1-x0,y1-y0,dk(P.rug,.35));A(x0+(l?0:1),y0+(u?0:1),x1-x0-(l?0:1)-(r?0:1),y1-y0-(u?0:1)-(d?0:1),P.rug);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const wx=c.tx*16+i,wy=c.ty*16+j;if(i<x0+2&&!l||i>=x1-2&&!r||j<y0+2&&!u||j>=y1-2&&!d)continue;
    const m=(Math.abs((wx%8)-3.5)+Math.abs((wy%8)-3.5));if(m<1.2)A(i,j,1,1,P.rugTrim);else if(m>3&&m<4.1)A(i,j,1,1,P.rugHi);}
  g.fillStyle=P.rugTrim;if(!l)A(x0+2,y0,1,y1-y0,P.rugTrim);if(!r)A(x1-3,y0,1,y1-y0,P.rugTrim);if(!u)A(x0,y0+2,x1-x0,1,P.rugTrim);if(!d)A(x0,y1-3,x1-x0,1,P.rugTrim);
  if(!u)for(let i=x0;i<x1;i+=2)A(i,y0-1,1,1,lt(P.rugTrim,.3));if(!d)for(let i=x0;i<x1;i+=2)A(i,y1,1,1,lt(P.rugTrim,.3));}

/* ---------- castle ---------- */
const PLANT={treeDark:'#0e3416',tree:'#2a7a34',treeHi:'#4aa850'};
const CASTLE_P={floor:['#8a8aa0','#828298','#9292a8'],mortar:'#62627a',wall:'#6a6a88',wallSh:'#4a4a66',mortar2:'#3a3a52',top:'#2a2a3e',trim:'#7a7a98',
  carpet:'#a81c2c',carpetHi:'#c8384a',carpetTrim:'#f0c050',wood:'#8a5a30',woodSh:'#6a4220',water:'#2a4ab8',waterHi:'#80a8f0',foam:'#d8e8ff',pillar:'#b8b8d0'};
function castleSet(P0){const P={...CASTLE_P,...(P0||{})};
  const floor=terrain({id:'c_floor'+pidOf(P),blend:false,pri:2,paint:(x,y)=>{const r=Math.floor(y/8),o=(r&1)*4,sx=Math.floor((x+o)/8),i=(x+o)%8,j=y%8,t=h2(sx&15,r&15,3),
      b=P.floor[Math.floor(t*P.floor.length)];if(j===7||i===7)return P.mortar;if(j===0||i===0)return lt(b,.22);if(j===6||i===6)return dk(b,.1);
      if(vn(x,y,3,(sx&15)*7+r)>.78)return mixH(b,P.mortar,.25);if(h2(x,y,4)<.015)return lt(b,.4);return b;}});
  const wood=woodTerr(P,'c_wood'+pidOf(P)),water=waterTerr('c_water'+pidOf(P),P.water,P.waterHi,P.foam);
  const RP={rug:P.carpet,rugHi:P.carpetHi,rugTrim:P.carpetTrim};
  const carpet=terrain({id:'c_carpet'+pidOf(P),blend:false,tex:(g,x,y,c)=>{const cc={...c,ch:'r',at:(ax,ay)=>{const v=c.at(ax,ay);return v==='T'?'r':v;}};rugTex(g,x,y,cc,RP,floor);}});
  const isW=ch=>'#Wwt BD'.replace(' ','').includes(ch)||ch==='x';
  const face=(g,x,y,c)=>brickFace(g,x,y,c,{brick:P.wall,brickSh:P.wallSh,mortar:P.mortar2});
  const wallDraw=(extra)=>(g,x,y,c)=>{if(!faceOf(c,isW)&&!extra){wallTop(g,x,y,c,isW,P.top,P.trim);return;}face(g,x,y,c);const A=AP(g,x,y);A(0,0,16,2,P.trim);A(0,0,16,1,lt(P.trim,.3));if(extra)extra(g,x,y,c,A);};
  const auto='auto';
  return{bg:'#141420',fill:'x',shadowCol:'rgba(10,6,30,.34)',tiles:{
    '.':{terrain:floor},'r':{terrain:carpet},'_':{terrain:wood},
    '#':{solid:true,cast:4,draw:wallDraw()},'W':{solid:true,cast:4,draw:wallDraw()},
    'w':{solid:true,cast:4,draw:wallDraw((g,x,y,c,A)=>{A(4,2,8,12,'#2a2a3e');A(5,3,6,10,'#4a78c8');for(let j=3;j<13;j++)A(5,j,6,1,mixH('#9ad0ff','#4a78c8',j/13));A(5,3,2,10,'#c8e8ff');A(7,3,1,10,'#2a2a3e');A(5,7,6,1,'#2a2a3e');A(4,2,8,1,lt(P.wall,.3));A(3,13,10,1,lt(P.trim,.3));})},
    't':{solid:true,cast:4,anim:4,objAnim:4,draw:wallDraw((g,x,y,c,A)=>{A(7,7,2,6,'#3a2a1a');A(6,6,4,2,'#8a6a3a');const f=c.fr%4,fl=[[5,0,6,6],[6,-1,4,7],[5,1,6,5],[6,0,4,6]][f];
      A(fl[0],fl[1],fl[2],fl[3],'#ff7010');A(fl[0]+1,fl[1]+1,fl[2]-2,fl[3]-2,'#ffb020');A(7,fl[1]+2+(f&1),2,3,'#fff4a0');}),
      obj:(g,x,y,c)=>{const a=[.16,.2,.14,.19][c.fr%4];const gr=g.createRadialGradient(x+16,y+10,2,x+16,y+24,34);gr.addColorStop(0,`rgba(255,190,90,${a})`);gr.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=gr;g.fillRect(x-20,y,72,64);}},
    'B':{solid:true,cast:4,draw:wallDraw((g,x,y,c,A)=>{A(3,2,10,1,'#c8a040');A(4,3,8,11,'#2a1030');A(5,3,6,10,'#8a2a9a');A(5,3,2,10,'#aa4aba');A(7,5,2,4,'#f0c050');A(5,13,2,2,'#8a2a9a');A(9,13,2,2,'#8a2a9a');A(6,15,1,1,'#f0c050');A(9,15,1,1,'#f0c050');})},
    'P':{solid:true,terrain:auto,autoDefault:'.',tall:16,obj:(g,x,y)=>{const A=AP(g,x,y),p=P.pillar;A(2,14,13,2,'rgba(10,6,30,.35)');A(3,-8,10,22,dk(p,.55));
      for(let i=4;i<12;i++){const t=(i-4)/7;A(i,-7,1,20,t<.25?lt(p,.35):t<.5?p:t<.8?dk(p,.18):dk(p,.35));}A(2,11,12,3,dk(p,.4));A(3,11,10,2,p);A(3,11,10,1,lt(p,.3));A(2,-9,12,3,dk(p,.4));A(3,-9,10,2,lt(p,.15));}},
    'T':{solid:true,terrain:carpet,obj:(g,x,y)=>{const A=AP(g,x,y);A(2,14,12,2,'rgba(10,6,30,.35)');A(2,-6,12,20,'#5a3810');A(3,-5,10,18,'#e0b040');A(4,-4,8,16,'#c89030');A(5,-3,6,9,'#a81c2c');A(5,-3,2,9,'#c8384a');A(3,7,10,2,'#fff0a0');A(4,9,8,3,'#a81c2c');A(7,-6,2,2,'#fff0a0');A(2,8,2,6,'#c89030');A(12,8,2,6,'#a87020');},tall:12},
    'S':{noEnc:true,draw:(g,x,y)=>{const A=AP(g,x,y);A(0,0,16,16,'#2a2a3e');for(let i=0;i<5;i++){A(1,i*3+1,14,2,['#7a7a90','#8a8aa0','#9e9eb4','#b0b0c4','#c4c4d4'][i]);A(1,i*3+1,14,1,lt('#b0b0c4',.2));}A(0,0,1,16,'#4a4a60');A(15,0,1,16,'#1a1a28');}},
    's':{noEnc:true,draw:(g,x,y)=>{const A=AP(g,x,y);A(0,0,16,16,'#0c0c14');for(let i=0;i<4;i++){A(1+i,i*4,14-i*2,3,['#9e9eb4','#7a7a90','#565670','#36364c'][i]);A(1+i,i*4,14-i*2,1,lt(['#9e9eb4','#7a7a90','#565670','#36364c'][i],.2));}}},
    'D':{noEnc:true,draw:(g,x,y,c)=>{face(g,x,y,c);const A=AP(g,x,y);A(2,1,12,15,dk(P.wallSh,.4));A(3,2,10,14,'#0c0a14');for(let i=0;i<4;i++)A(4+i,2-i+3,8-i*2,1,'#0c0a14');A(3,5,10,11,'#0c0a14');A(2,1,12,1,lt(P.wall,.3));}},
    'c':{solid:true,counter:true,terrain:auto,obj:(g,x,y,c)=>{const A=AP(g,x,y),C=ch=>ch==='c',l=C(c.at(c.tx-1,c.ty)),r=C(c.at(c.tx+1,c.ty));A(0,13,16,3,'rgba(10,6,30,.3)');
      A(l?0:1,2,16-(l?0:1)-(r?0:1),12,'#3a2010');A(l?0:2,3,16-(l?0:2)-(r?0:2),4,'#b88050');A(l?0:2,3,16-(l?0:2)-(r?0:2),1,'#e0b080');A(l?0:2,7,16-(l?0:2)-(r?0:2),6,'#7a4a24');}},
    '~':{solid:true,boat:true,terrain:water},
    'k':{solid:true,terrain:auto,autoDefault:'.',tall:10,obj:(g,x,y)=>{shadowEl(g,x+18,y+29,8,2,.35);const A=AP(g,x,y),m='#c0c4d8',d1='#8a8ea8',k='#1a1a28';
      A(4,-5,8,20,k);A(5,-4,6,6,m);A(8,-4,3,6,d1);A(5,-1,6,1,k);A(6,-1,3,1,'#5a2030');A(7,-6,2,2,'#c83838');A(3,2,10,8,k);A(4,3,8,6,m);A(8,3,4,6,d1);A(6,4,1,4,lt(m,.4));
      A(5,10,2,4,d1);A(9,10,2,4,d1);A(2,2,2,9,'#7a5a30');A(2,0,2,2,'#d0d4e8');}},
    'p':{solid:true,terrain:auto,autoDefault:'.',tall:8,obj:(g,x,y,c)=>{shadowEl(g,x+18,y+29,7,2,.3);const A=AP(g,x,y);A(5,10,6,5,'#5a3020');A(5,10,6,1,'#8a5030');A(6,11,1,3,'#7a4028');
      g.drawImage(crownSpr(PLANT,6,1,0),x+3,y-6);}},
    'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}

/* ---------- caves / dungeons ---------- */
function caveSet(P){
  const[f1,f2]=pair(P.floorHi);
  const floor=terrain({id:'v_floor'+pidOf(P),pri:2,rim:dk(P.floor,.25),shadow:.1,
    paint:(x,y)=>{const n=fbm(x,y,16,51,128)+(bay(x,y)-.5)*.14,hh=h2(x,y,52);if(hh<.025)return f1;if(hh<.05)return dk(f2,.2);
      const cr=vn(x,y,6,53,128);if(Math.abs(cr-.5)<.02&&n>.4)return dk(P.floor,.3);return n<.38?f2:n>.68?mixH(P.floor,f1,.5):P.floor;},
    post:(set)=>{if(P.brick)return;for(let k=0;k<10;k++)for(let m=0;m<10;m++){if(h2(m,k,54)>.35)continue;const x=m*13+Math.floor(h2(m,k,55)*7),y=k*13+Math.floor(h2(m,k,56)*7);
      set(x,y,f1);set(x+1,y,mixH(P.floor,f1,.5));set(x,y+1,dk(f2,.25));set(x+1,y+1,dk(f2,.35));}}});
  const wl=P.wall,wh=P.wallHi,ws=P.wallSh;
  const topCv=[],faceCv=[];
  const topTex=()=>topCv[0]||(topCv[0]=paintArt(128,128,(x,y)=>{const n=fbm(x,y,32,61,128)*.75+vn(x,y,4,66,128)*.25+(bay(x,y)-.5)*.12;if(P.brick){const r=Math.floor(y/4),o=(r&1)*4;if(y%4===3||(x+o)%8===7)return dk(ws,.35);}
    return n<.36?ws:n>.68?mixH(wl,wh,.6):wl;},null,true));
  const faceTex=()=>faceCv[0]||(faceCv[0]=paintArt(64,16,(x,y)=>{
    if(P.brick){const r=Math.floor(y/4),o=(r&1)*4;if(y%4===3||(x+o)%8===7)return dk(ws,.4);const t=h2(Math.floor((x+o)/8),r,62);const b=t<.3?ws:t>.75?wh:wl;return y%4===0?lt(b,.15):b;}
    const s=vn(x*1.0,y*.25,2.5,63,64),k=vn(x,y,4,64,64);let col=s>.62?wh:s<.36?ws:wl;if(k>.7&&s>.4)col=lt(wh,.12);if(y>12)col=dk(col,.2*(y-12)/3+.1);return col;},null,true));
  const isR=ch=>ch==='#';
  const rock=terrain({id:'v_rock'+pidOf(P),pri:9,noAuto:true,depth:3.5,rough:2.5,rim:P.ledge||lt(wh,.2),rimN:dk(P.dark,.1),shadow:.25,dir:[2.2,1,1,1],
    tex:(g,x,y,c)=>{if(c.overlay||!isR(c.at(c.tx,c.ty))){g.drawImage(topTex(),((c.tx&3)*32),((c.ty&3)*32),32,32,x,y,32,32);return;}
      if(!isR(c.at(c.tx,c.ty+1))&&c.at(c.tx,c.ty+1)!=='x'){g.drawImage(faceTex(),(c.tx&3)*32,0,32,32,x,y,32,32);const A=AP(g,x,y);
        for(let i=0;i<16;i++){const e=Math.round(vn(c.tx*16+i,0,3,65)*2.2);A(i,0,1,e,(topTex(),wl));A(i,e,1,1,P.ledge||lt(wh,.2));}A(0,15,16,1,dk(P.dark,.1));}
      else g.drawImage(topTex(),((c.tx&3)*32),((c.ty&3)*32),32,32,x,y,32,32);}});
  const water=waterTerr('v_water'+pidOf(P),P.water,P.waterHi,lt(P.waterHi,.4));
  const lava=terrain({id:'v_lava'+pidOf(P),pri:.5,frames:2,rim:'#2a1008',shadow:.2,paint:(x,y,fr)=>{const n=fbm(x+fr*3,y,16,31,128);return n<.4?'#a02808':n<.55?'#d84818':n<.7?'#f88828':'#ffd860';}});
  const auto='auto',ob=(fn,o)=>({solid:true,terrain:auto,obj:fn,...(o||{})});
  return{bg:P.dark,fill:'#',shadowCol:'rgba(8,4,20,.4)',tiles:{
    '.':{terrain:floor},
    ':':{terrain:floor,obj:(g,x,y,c)=>{const A=AP(g,x,y);for(let i=0;i<5;i++){const a=1+Math.floor(c.h(i)*12),b=2+Math.floor(c.h(i+5)*11),s=1+Math.floor(c.h(i+9)*2);A(a,b+s,s+1,1,'rgba(0,0,0,.3)');A(a,b,s+1,s,wl);A(a,b,s,1,wh);}}},
    '#':{solid:true,terrain:rock},
    'L':{solid:true,bg:'lava',terrain:lava},
    'X':{noEnc:true,terrain:floor,anim:2,objAnim:2,obj:(g,x,y,c)=>{const gr=g.createRadialGradient(x+16,y+16,2,x+16,y+16,24);gr.addColorStop(0,`rgba(255,240,200,${c.fr%2?.5:.4})`);gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(x-8,y-8,48,48);}},
    'S':{noEnc:true,draw:(g,x,y)=>{const A=AP(g,x,y);A(0,0,16,16,P.dark);for(let i=0;i<5;i++){const col=mixH(P.floor,f1,i/5);A(1,i*3+1,14,2,col);A(1,i*3+1,14,1,lt(col,.2));A(1,i*3+3,14,1,dk(col,.4));}}},
    's':{noEnc:true,draw:(g,x,y)=>{const A=AP(g,x,y);A(0,0,16,16,'#000');for(let i=0;i<4;i++){const col=mixH(P.floor,'#000000',i*.22);A(1+i,i*4,14-i*2,3,col);A(1+i,i*4,14-i*2,1,lt(col,.15));}}},
    '~':{solid:true,boat:true,terrain:water},
    '=':{terrain:'autoW',obj:(g,x,y)=>{const A=AP(g,x,y);A(0,2,16,12,'#3a2414');A(0,3,16,10,'#8a6038');for(let i=1;i<16;i+=3)A(i,3,1,10,'#5a3a20');A(0,3,16,1,'#b08050');A(0,14,16,1,'rgba(0,0,30,.4)');}},
    '*':ob((g,x,y,c)=>{const A=AP(g,x,y),cr=P.crystal,ch=P.crystalHi;shadowEl(g,x+16,y+29,7,2,.35);const gl=g.createRadialGradient(x+16,y+14,1,x+16,y+14,18);gl.addColorStop(0,cr+'55');gl.addColorStop(1,cr+'00');g.fillStyle=gl;g.fillRect(x-4,y-6,40,40);
      for(const[cx,h,w]of[[5,8,3],[11,7,3],[8,12,4]]){A(cx-w/2-1|0,14-h-1,w+2,h+1,dk(cr,.6));A(cx-w/2|0,14-h,w,h,cr);A(cx-w/2|0,14-h,1,h,ch);A((cx+w/2|0)-1,14-h,1,h,dk(cr,.3));A(cx-w/2|0,13-h,w,1,ch);}
      if(c.fr%2){A(6,5,1,1,'#fff');A(9,2,1,1,'#fff');}},{anim:2,objAnim:2,tall:4}),
    'b':ob((g,x,y)=>{shadowEl(g,x+18,y+29,11,3,.35);g.drawImage(spr('bould'+pidOf(P),14,13,(i,j)=>{const dx=i-6.5,dy=j-6.5,r=Math.hypot(dx/7,dy/6.5);if(r>1)return null;if(r>.87)return dk(P.dark,.1);
      const l=-(dx*.55+dy*.7)/7+(vn(i,j,2.5,9)-.5)*.5;return l>.4?lt(wh,.25):l>.05?wh:l>-.3?wl:ws;}),x+2,y+4);}),
    'p':ob((g,x,y)=>{shadowEl(g,x+18,y+29,8,2,.35);g.drawImage(spr('stal'+pidOf(P),10,17,(i,j)=>{const hw=(j+1)/17*5;const dx=i-4.5;if(Math.abs(dx)>hw)return null;if(Math.abs(dx)>hw-1)return dk(P.dark,.1);
      const l=-dx/5+(j%5===0?-.3:0);return l>.35?lt(wh,.2):l>0?wh:l>-.45?wl:ws;}),x+6,y-4);},{tall:4}),
    'x':{solid:true,draw:(g,x,y)=>{g.fillStyle='#000';g.fillRect(x,y,32,32);}},
  }};
}
const CAVE_P={dark:'#1a100a',floor:'#5a4432',floorHi:['#6e5640','#463424'],wall:'#3a2a1e',wallHi:'#56402e',wallSh:'#24180e',ledge:'#7a5e44',water:'#1a4a8a',waterHi:'#6aa0e0',crystal:'#6ad0f0',crystalHi:'#c8f8ff'};
const DUNGEON_P={dark:'#0c0c18',floor:'#4a4a5e',floorHi:['#5a5a70','#3c3c4e'],wall:'#3a3a52',wallHi:'#50506a',wallSh:'#26263c',ledge:'#6a6a86',water:'#1a3a7a',waterHi:'#5a8ad8',crystal:'#d06af0',crystalHi:'#f8c8ff',brick:true};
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

const reg=(id,v)=>{if(!D.tilesets[id])D.tilesets[id]=v;};
reg('world',worldSet(WORLD_P));reg('world2',worldSet(WORLD2_P));reg('town',townSet());reg('castle',castleSet());
reg('cave',caveSet(CAVE_P));reg('dungeon',caveSet(DUNGEON_P));
G.tiles.presets={worldSet,townSet,castleSet,caveSet,WORLD_P,WORLD2_P,CAVE_P,DUNGEON_P,TOWN_P,CASTLE_P};
G.tiles.build={mkGrass,stoneTerr,woodTerr,waterTerr,forestObj,crownSpr,mountainObj,rugTex,inFace,wallTop,brickFace,faceOf};
G.tiles.makeWorld=(id,pal)=>{D.tilesets[id]=worldSet({...WORLD_P,...pal});};
G.tiles.makeCave=(id,pal)=>{D.tilesets[id]=caveSet({...CAVE_P,...pal});};

/* ---------- tileset resolution ---------- */
const tsCache={};
function tileset(id){
  if(tsCache[id])return tsCache[id];
  const d=D.tilesets[id];if(!d)throw new Error('unknown tileset '+id);
  const base=d.base?tileset(d.base):null;
  const ts={id,bg:d.bg||(base&&base.bg)||'#000',fill:d.fill||(base&&base.fill)||'x',tiles:{},
    post:d.post||(base&&base.post)||null,shadowCol:d.shadowCol||(base&&base.shadowCol)||null};
  if(base)Object.assign(ts.tiles,base.tiles);
  for(const ch in d.tiles)if(d.tiles[ch])ts.tiles[ch]=normTile(ts,ch,d.tiles[ch]);
  if(!ts.tiles[' '])ts.tiles[' ']={empty:true,draw:null,anim:1};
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
  if(spec.under&&!spec.terrain){const u=spec.under,inner=draw;
    if(!spec.obj&&inner){t.obj=inner;t.objClip='cell';}
    draw=(g,x,y,c)=>{const ut=ts.tiles[u];if(ut&&ut.draw)ut.draw(g,x,y,{...c,ch:u});if(inner)inner(g,x,y,c);};}
  if(!draw&&(spec.terrain||spec.obj)){const T=spec.terrain;
    draw=(g,x,y,c)=>{let tt=T;if(typeof tt!=='object'||!tt){const a=ts.tiles[spec.autoDefault||'.'];tt=a&&typeof a.terrain==='object'?a.terrain:null;}
      if(tt)drawTerr(tt,g,x,y,c);if(spec.obj)spec.obj(g,x,y,c);};}
  t.draw=draw;
  t.anim=Math.max(t.anim||1,spec.terrain&&spec.terrain.frames||1);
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
  buildTerr(M);
  M.cw=Math.ceil(w/CH);M.chh=Math.ceil(h/CH);
  M.chunkAnim={under:new Uint8Array(M.cw*M.chh),over:new Uint8Array(M.cw*M.chh)};
  M.hasOver=new Uint8Array(M.cw*M.chh);
  const ci=(x,y)=>{const cx=Math.floor(x/CH),cy=Math.floor(y/CH);return cx<0||cy<0||cx>=M.cw||cy>=M.chh?-1:cy*M.cw+cx;};
  M.chunkAnim.under.fill(1);M.chunkAnim.over.fill(1);
  const bump=(arr,i,v)=>{if(i>=0&&arr[i]<v)arr[i]=v;};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const gt=T(M.ground[y][x]),dt=M.decoTile(x,y);
    for(const t of[gt,dt]){if(!t)continue;const a=t.anim||1;
      if(t.over){M.hasOver[ci(x,y)]=1;bump(M.chunkAnim.over,ci(x,y),a);continue;}
      bump(M.chunkAnim.under,ci(x,y),a);
      if(t.obj){for(const[ox,oy]of[[-1,0],[1,0],[0,1],[-1,1],[1,1]])bump(M.chunkAnim.under,ci(x+ox,y+oy),t.objAnim||1);}
      if(t.tall){for(const[ox,oy]of[[0,0],[-1,0],[1,0],[0,-1],[-1,-1],[1,-1]]){const i=ci(x+ox,y+oy);if(i>=0){M.hasOver[i]=1;bump(M.chunkAnim.over,i,t.objAnim||1);}}}}
    if(M.over){const oc=M.over[y][x];if(oc!==' '){const ot=ts.tiles[oc];if(ot&&ot.draw){M.hasOver[ci(x,y)]=1;bump(M.chunkAnim.over,ci(x,y),ot.anim||1);}}}
  }
  M.cache=new Map();
  return M;
}
function overCell(M,g,x,y,px,py,fr){
  const ts=M.ts,gch=M.ground[y][x],gt=ts.tiles[gch]||ts.tiles[M.fill];
  if(gt&&gt.draw&&gt.over)gt.draw(g,px,py,mkCtx(M,M.ground,x,y,fr,gch));
  if(M.deco){const dc=M.deco[y][x];const dt=dc!==' '?ts.tiles[dc]:null;if(dt&&dt.draw&&dt.over)dt.draw(g,px,py,mkCtx(M,M.deco,x,y,fr,dc));}
  if(M.over){const oc=M.over[y][x];const ot=oc!==' '?ts.tiles[oc]:null;if(ot&&ot.draw)ot.draw(g,px,py,mkCtx(M,M.over,x,y,fr,oc));}
}
function renderChunk(M,layer,cx,cy,fr){
  const X0=cx*CH,Y0=cy*CH,X1=Math.min(M.w,X0+CH),Y1=Math.min(M.h,Y0+CH);
  return mk(CH*TS,CH*TS,g=>{
    const P=(x,y)=>[(x-X0)*TS,(y-Y0)*TS];
    if(layer==='under'){
      for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const[px,py]=P(x,y);groundCell(M,g,x,y,px,py,fr);}
      for(let y=Y0-1;y<Y1;y++)for(let x=X0-1;x<=X1;x++){const[px,py]=P(x,y);objCell(M,g,x,y,px,py,fr,false);}
    }else{
      for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const[px,py]=P(x,y);overCell(M,g,x,y,px,py,fr);}
      for(let y=Y0;y<=Y1;y++)for(let x=X0-1;x<=X1;x++){const[px,py]=P(x,y);objCell(M,g,x,y,px,py,fr,true);}
    }
    if(M.ts.post==='white')whitePost(g,CH*TS,CH*TS);
  });
}
function chunk(M,layer,cx,cy,fr){
  const key=layer+cx+','+cy+':'+fr;
  let c=M.cache.get(key);
  if(c){M.cache.delete(key);M.cache.set(key,c);return c;}
  c=renderChunk(M,layer,cx,cy,fr);M._fresh=(M._fresh||0)+1;
  M.cache.set(key,c);
  if(M.cache.size>240){const k=M.cache.keys().next().value;M.cache.delete(k);}
  return c;
}
const frOf=(M,layer,i,t)=>{const n=M.chunkAnim[layer][i];return n>1?Math.floor(t*(n>2?3:2))%n:0;};
/* draw a static layer ('under' or 'over') for the camera at (camX,camY); idle frames pre-render one nearby chunk */
function drawLayer(ctx,M,layer,camX,camY,t){
  const x0=Math.max(0,Math.floor(camX/(CH*TS))),y0=Math.max(0,Math.floor(camY/(CH*TS)));
  const x1=Math.min(M.cw-1,Math.floor((camX+G.W)/(CH*TS))),y1=Math.min(M.chh-1,Math.floor((camY+G.H)/(CH*TS)));
  const f0=M._fresh||0;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
    const i=cy*M.cw+cx;if(layer==='over'&&!M.hasOver[i])continue;
    ctx.drawImage(chunk(M,layer,cx,cy,frOf(M,layer,i,t)),cx*CH*TS-camX,cy*CH*TS-camY);
  }
  if(layer!=='under'||(M._fresh||0)!==f0)return;
  // prewarm: next animation frame of visible chunks, then the ring around the view
  for(let cy=Math.max(0,y0-1);cy<=Math.min(M.chh-1,y1+1);cy++)for(let cx=Math.max(0,x0-1);cx<=Math.min(M.cw-1,x1+1);cx++){
    const i=cy*M.cw+cx;const n=M.chunkAnim.under[i];
    for(let f=0;f<n;f++){const k='under'+cx+','+cy+':'+f;if(!M.cache.has(k)){chunk(M,'under',cx,cy,f);return;}}
    if(M.hasOver[i]){const no=M.chunkAnim.over[i];for(let f=0;f<no;f++){if(!M.cache.has('over'+cx+','+cy+':'+f)){chunk(M,'over',cx,cy,f);return;}}}
  }
}
/* tiny overview image (used by debug/minimap) */
function minimap(M,scale=2){
  return mk(M.w*scale,M.h*scale,g=>{for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){g.fillStyle=M.isSolid(x,y)?'#333':'#9c9';g.fillRect(x*scale,y*scale,scale,scale);}});
}
Object.assign(G.tiles,{compile,drawLayer,minimap,CH,tileSig});
})();
