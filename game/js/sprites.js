/* sprites.js — the sprite pipeline (string rows + palette -> shaded canvases with normal / white-flash / dark variants)
   and lazy builders for field characters, battle poses, monsters and static objects. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,mk=U.mk;
/* Sprite rows (any width) + palette. Palette values:
   '#hex'        flat colour (detail; does not split shading volumes)
   [c0..c4]/'*#hex'  shaded material: each such char is a volume, lit from the upper-left-front
   {g:'x',o:n}   pixel belongs to volume x but is n tones darker (n<0 = lighter): scale lines, sparkles
   Shaded volumes use a height-field "inflate" so they read as rounded painted forms.
   A selective outline (darkened neighbour colour) is added around the silhouette (1px pad). */
const _h2r=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255];};
const _r2h=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const _mix=(a,b,t)=>{const A=_h2r(a),B=_h2r(b);return _r2h(A.map((v,i)=>v+(B[i]-v)*t));};
function ramp(b){return[_mix(b,'#fffbe8',.6),_mix(b,'#fff4d8',.28),b,_mix(b,'#2a1850',.36),_mix(b,'#120828',.62)];}
function fixRows(rows,mirror){if(mirror)rows=rows.map(r=>{r=(r+'........').slice(0,8);return r+[...r].reverse().join('');});const w=Math.max(...rows.map(r=>r.length));return rows.map(r=>r.padEnd(w,'.'));}
function sprPix(rows,pal,opt){
  const h=rows.length,w=rows[0].length,R={},G2={},O={};
  for(const k in pal){const v=pal[k];if(typeof v==='object'&&!Array.isArray(v)){G2[k]=v.g;O[k]=v.o||0;}else if(Array.isArray(v)||v[0]==='*'){R[k]=Array.isArray(v)?v:ramp(v.slice(1));G2[k]=k;O[k]=0;}}
  const grp=(x,y)=>x<0||y<0||x>=w||y>=h?null:(G2[rows[y][x]]||(pal[rows[y][x]]?'#':null));
  const out=[...Array(h)].map(()=>Array(w).fill(null));
  const D2=[...Array(h)].map(()=>Array(w).fill(0)),INF=99;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const g=grp(x,y);if(!g||g==='#')continue;
    let best=INF;const rr=opt.r||7;
    for(let dy=-rr;dy<=rr;dy++)for(let dx=-rr;dx<=rr;dx++){const q=grp(x+dx,y+dy);if(q!==g&&q!=='#'){const dd=Math.hypot(dx,dy);if(dd<best)best=dd;}}
    D2[y][x]=Math.min(best,rr);}
  const Hh=[...Array(h)].map((_,y)=>D2[y].map(d=>{const r=opt.r||7;const t=Math.min(d,r)/r;return Math.sqrt(1-(1-t)*(1-t))*r;}));
  for(let it=0;it<(opt.sm??2);it++){const T=Hh.map(r=>r.slice());for(let y=0;y<h;y++)for(let x=0;x<w;x++){const g=grp(x,y);if(!g||g==='#')continue;let s=0,c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const q=grp(x+dx,y+dy);if(q===g||q==='#'){s+=T[y+dy][x+dx];c++;}else c+=.5;}Hh[y][x]=s/c;}}
  const hv=(x,y,g)=>{const q=grp(x,y);return q===g||q==='#'?Hh[y][x]:0;};
  const L=[-.5,-.62,.6],Ln=Math.hypot(...L);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x],v=pal[ch];if(!v)continue;
    if(typeof v==='string'&&v[0]==='#'){out[y][x]=v;continue;}
    const g=G2[ch];if(!R[g])continue;const ramp5=R[g];
    let gx=0,gy=0;for(let k=-1;k<=1;k++){gx+=hv(x+1,y+k,g)-hv(x-1,y+k,g);gy+=hv(x+k,y+1,g)-hv(x+k,y-1,g);}
    gx/=6;gy/=6;const n=[-gx,-gy,1],nl=Math.hypot(...n);
    const dot=(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/(nl*Ln);
    let t=Math.round((.78-dot)*(opt.k||5)+1.6+(opt.bias||0)+(O[ch]||0));
    if(opt.inner&&O[ch]===0){const r1=grp(x+1,y),d1=grp(x,y+1);if((r1&&r1!==g&&r1!=='#')||(d1&&d1!==g&&d1!=='#'))t++;}
    t=Math.max(0,Math.min(ramp5.length-1,t));out[y][x]=ramp5[t];}
  return out;
}
function sprOutline(out){
  const P=out.map(r=>[null,...r,null]);P.unshift(Array(P[0].length).fill(null));P.push(Array(P[0].length).fill(null));
  const src=P.map(r=>r.slice());
  for(let y=0;y<src.length;y++)for(let x=0;x<src[0].length;x++){if(src[y][x])continue;
    const g=(xx,yy)=>src[yy]&&src[yy][xx];let c=g(x-1,y)||g(x,y-1),lit=false;if(!c){c=g(x+1,y)||g(x,y+1);lit=!!c;}
    if(c)P[y][x]=_mix(c,'#120a1e',lit?.6:.78);}
  return P;
}
/* returns {n: normal, w: white silhouette (hit flash), d: dark/desaturated (KO / fading)} */
function spr(rows,pal,sc=2,mirror=false,opt={}){
  rows=fixRows(rows,mirror);let pix=sprPix(rows,pal,opt);if(opt.ol!==false)pix=sprOutline(pix);
  const n=mk(pix[0].length*sc,pix.length*sc,g=>pix.forEach((r,y)=>r.forEach((c,x)=>{if(c){g.fillStyle=c;g.fillRect(x*sc,y*sc,sc,sc);}})));
  return variants(n);
}
function variants(n){
  const w=mk(n.width,n.height,g=>{g.drawImage(n,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,n.width,n.height);});
  const d=mk(n.width,n.height,g=>{g.drawImage(n,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(70,40,90,.55)';g.fillRect(0,0,n.width,n.height);});
  return{n,w,d};
}
/* flat pixel art (no shading), used for tiles/icons: rows + {ch:'#hex'} */
function flat(rows,pal,sc=2){
  const w=Math.max(...rows.map(r=>r.length)),h=rows.length;
  return mk(w*sc,h*sc,g=>rows.forEach((r,y)=>[...r].forEach((c,x)=>{const v=pal[c];if(v){g.fillStyle=v;g.fillRect(x*sc,y*sc,sc,sc);}})));
}
const ov=(base,o)=>base.map((r,i)=>o&&o[i]!=null?o[i]:r);
function comp(w,h,...layers){const g=[...Array(h)].map(()=>Array(w).fill('.'));
  for(const L of layers){if(!L)continue;const[rows,dx=0,dy=0]=Array.isArray(L[0])?L:[L];
    rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='.')return;const Y=y+dy,X=x+dx;if(Y>=0&&Y<h&&X>=0&&X<w)g[Y][X]=c==='_'?'.':c;}));}
  return g.map(r=>r.join(''));}
const rotL=rows=>{const h=rows.length,w=rows[0].length;return[...Array(w)].map((_,r)=>[...Array(h)].map((_,c)=>rows[c][w-1-r]).join(''));};
/* battle frame: 28x26, body (16x24 side rows) at dx=10,dy=2 */
const BW=28,BH=26;
function battleSet(d){
  const S=d.side,A=ov(S,d.armless),st=d.stepS;
  const sideStep=ov(S,st);
  return{
    stand:comp(BW,BH,[S,10,2],d.wStand),
    step:comp(BW,BH,[sideStep,10,2],d.wStand),
    attack:comp(BW,BH,[ov(A,st),8,2],d.attack),
    cast:comp(BW,BH,[A,10,2],d.cast),
    kneel:comp(BW,BH,[A.slice(13,20),10,17],[S.slice(0,13),9,5],d.kneel),
    ko:comp(BW,BH,[d.ko||rotL(S),2,BH-12]),
  };
}
const OV=(...a)=>{const rows=[];for(const[x,y,s] of a){while(rows.length<=y)rows.push('');const r=rows[y].padEnd(x,'.');rows[y]=r.slice(0,x)+s+r.slice(x+s.length);}return rows;};
const SK={1:'#ffe6c4',2:'#f4c090',3:'#d08a60',4:'#8e5040',k:'#1c1428',z:'#ffffff'};
const _revO=o=>{const r={};for(const k in o)r[k]=[...o[k]].reverse().join('');return r;};

/* hero: hand-authored front/side/back + step overlays + battle poses */
function heroSet(d){
  const pal=d.pal;
  /* explicit-frame heroes (art additions): d.frames={front:[f0..f3],side:[...],back:[...]} full 16x24 rows per walk frame,
     d.poses={stand,step,attack,cast,kneel,ko,(victory,victory2,hurt,item,defend...)} full rows (any size; anchor
     d.poseAnchor=[x,y] in source px, default [18,25] = the 28x26 battle frame), d.opt = spr() options (e.g. {ol:false}). */
  if(d.frames){const o=d.opt||{},mkA=list=>{const a=list.map(r=>spr(r,pal,2,false,o));return a.length===1?[a[0],a[0],a[0],a[0]]:a.length===2?[a[0],a[1],a[0],a[1]]:a.length===3?[a[0],a[1],a[0],a[2]]:a.slice(0,4);};
    const set={front:mkA(d.frames.front),side:mkA(d.frames.side||d.frames.front),back:mkA(d.frames.back||d.frames.front)};
    if(d.poses){const[ax,ay]=d.poseAnchor||[18,25],pad=o.ol===false?0:1;set.bt={};
      for(const k in d.poses){const s=spr(d.poses[k],pal,2,false,o);s.ax=(ax+pad)*2;s.ay=(ay+pad)*2;set.bt[k]=s;}
      for(const k of ['stand','step','attack','cast','kneel','ko'])if(!set.bt[k])set.bt[k]=set.bt.stand;}
    else set.bt=fallbackBt(set,d.frames.side?d.frames.side[0]:d.frames.front[0],pal);
    return set;}
  const four=(base,a,b)=>{const s0=spr(base,pal),s1=spr(ov(base,a),pal),s2=spr(ov(base,b),pal);return[s0,s1,s0,s2];};
  const bt={};const BT=battleSet(d.battle);for(const k in BT){bt[k]=spr(BT[k],pal);bt[k].ax=38;bt[k].ay=52;}
  return{front:four(d.F,d.stepF,_revO(d.stepF)),back:four(d.B,d.stepB,_revO(d.stepB)),side:four(d.S,d.stepS,d.stepS2),bt};
}
/* townsfolk: head (rows 0-11) + body (rows 12-23) from GAME.def.npcHeads / npcBodies */
const NSTEP={F:{10:"...wwx....wxx...",11:"..wwwx.........."},S:{9:"...rrs...stt....",10:"..wwx.....wxx...",11:".wwwx.....wxxx.."},B:{10:"...wwx....wxx...",11:"..wwwx.........."}};
const NSTEP_R={F:{11:"..wwwx......x..."},S:{11:".wwx......wxx..."},B:{11:"..wwwx......x..."}};
/* art additions: when GAME.def.npcStyle (frame templates: heads[head][F|S|B] rows, bodies[body][F|S|B][3 walk frames],
   cut[dir] = neck row, pal = fixed colours) is present, part-system townsfolk are built from it (bigger reference-style
   frames); `small:n` drops n torso rows (children, dwarves); `classic:true` keeps the old 16x24 parts. */
function npcRows(d,dk,i){
  const T=D.npcStyle;const hd=T.heads[d.head]||T.heads.short,bd=T.bodies[d.body]||T.bodies.tunic;if(!hd||!bd)return null;
  let body=bd[dk][i];const sm=d.small||0;
  if(sm){const cut=T.cut[dk]+(i?1:0);body=[...Array(sm)].map(()=>'.'.repeat(body[0].length)).concat(body.filter((r,y)=>!(y>cut+1&&y<=cut+1+sm)));}
  return comp(body[0].length,body.length,body,[hd[dk],0,(i?1:0)+sm]);
}
function npcSet(d){
  if(D.npcStyle&&!d.classic&&npcRows(d,'F',0)){const pal={...SK,...D.npcStyle.pal,...d.pal};
    const mk=dk=>[0,1,0,2].map(i=>spr(npcRows(d,dk,i),pal,2,false,{ol:false}));
    const set={front:mk('F'),side:mk('S'),back:mk('B')};set.bt=fallbackBt(set,npcRows(d,'S',0),pal);return set;}
  const pal={...SK,...d.pal};
  const head=D.npcHeads[d.head]||D.npcHeads.short,body=D.npcBodies[d.body]||D.npcBodies.tunic;
  if(!head||!body)throw new Error('npc sprite: unknown head/body '+d.head+'/'+d.body);
  const shift=o=>{const r={};for(const k in o)r[+k+12]=o[k];return r;};
  const rowsOf=dir=>[...head[dir],...body[dir]];
  const mk3=dir=>{const base=rowsOf(dir);return[base,ov(base,shift(NSTEP[dir])),base,ov(base,shift(NSTEP_R[dir]))].map(r=>spr(r,pal));};
  const set={front:mk3('F'),side:mk3('S'),back:mk3('B')};
  set.bt=fallbackBt(set,rowsOf('S'),pal);
  return set;
}
function fallbackBt(set,sideRows,pal){
  const anc=s=>{s.ax=s.n.width/2;s.ay=s.n.height-2;return s;};
  const ko=sideRows?anc(spr(rotL(sideRows),pal)):anc(set.side[0]);
  const c=s=>anc({n:s.n,w:s.w,d:s.d});
  return{stand:c(set.side[0]),step:c(set.side[1]),attack:c(set.side[3]),cast:c(set.side[0]),kneel:c(set.side[0]),ko};
}
/* generic: {type:'frames', pal, front:[rows,...], side:[...], back:[...]} (1-4 frames each; side faces left) */
function framesSet(d){
  const o=d.opt||{};
  const four=list=>{const a=(list||[]).map(r=>spr(r,{...SK,...d.pal},d.scale||2,false,o));if(!a.length)return null;
    if(a.length===1)return[a[0],a[0],a[0],a[0]];if(a.length===2)return[a[0],a[1],a[0],a[1]];if(a.length===3)return[a[0],a[1],a[0],a[2]];return a.slice(0,4);};
  const front=four(d.front),side=four(d.side||d.front),back=four(d.back||d.front);
  const set={front,side,back};set.bt=fallbackBt(set,(d.side||d.front)[0],{...SK,...d.pal});return set;
}
function staticSet(d){
  let s;
  if(d.rows)s=spr(d.rows,d.pal,d.scale||2,!!d.mirror,d.opt||{});
  else{let md=D.monsters[d.monster]||D.monsters.__fallback;let rows=md.rows,pal=md.pal,opt=md.opt;if(md.base){const b=D.monsters[md.base];rows=rows||b.rows;pal={...b.pal,...(md.pal||{})};opt={...(b.opt||{}),...(md.opt||{})};}
    s=spr(rows,pal,d.scale||1,!!d.mirror,{bias:-.6,sm:3,k:4,...(opt||{})});}
  const a=[s,s,s,s];const set={front:a,side:a,back:a,static:true};
  const st={n:s.n,w:s.w,d:s.d,ax:s.n.width/2,ay:s.n.height-2};
  set.bt={stand:st,step:st,attack:st,cast:st,kneel:st,ko:st};return set;
}
const charCache={},monCache={};
function resolveSpec(id,depth=0){
  let d=D.sprites[id];if(!d)return null;
  if(d.base&&depth<5){const b=resolveSpec(G.resolveAsset('sprites',d.base)||d.base,depth+1);if(!b)return null;d={...b,...d,pal:{...(b.pal||{}),...(d.pal||{})},type:d.type||b.type};delete d.base;}
  return d;
}
function charSet(id){
  if(charCache[id])return charCache[id];
  if(!D.sprites[id]){const r=G.resolveAsset('sprites',id);if(r&&r!==id)return charCache[id]=charSet(r);}
  const d=resolveSpec(id);
  if(!d){if(!charCache.__missing)console.warn('unknown sprite',id);charCache.__missing=true;return charSet('__fallback');}
  let s;
  try{
    if(d.type==='hero')s=heroSet(d);
    else if(d.type==='npc')s=npcSet(d);
    else if(d.type==='frames')s=framesSet(d);
    else if(d.type==='static'||d.type==='monster')s=staticSet(d);
    else s=npcSet(d);
  }catch(e){console.error('sprite build failed',id,e);s=charSet('__fallback');}
  return charCache[id]=s;
}
function monster(id){
  if(monCache[id])return monCache[id];
  let d=D.monsters[id];
  if(!d){const r=G.resolveAsset('monsters',id);if(r&&r!==id)return monCache[id]=monster(r);}
  if(!d){console.warn('unknown monster sprite',id);d=D.monsters.__fallback;}
  let rows=d.rows,pal=d.pal,opt=d.opt;
  if(d.base){const b=D.monsters[G.resolveAsset('monsters',d.base)]||D.monsters.__fallback;rows=rows||b.rows;pal={...b.pal,...(d.pal||{})};opt={...(b.opt||{}),...(d.opt||{})};}
  const s=spr(rows,pal,d.scale||2,!!d.mirror,{bias:-.6,sm:3,k:4,...(opt||{})});
  return monCache[id]=s;
}
function clearCache(){for(const k in charCache)delete charCache[k];for(const k in monCache)delete monCache[k];}
/* draw a field character. (x,y) = top-left of the 32px tile it stands on. */
function drawChar(ctx,id,dir,frame,x,y,opts={}){
  const S=typeof id==='string'?charSet(id):id;let a,flip=false;
  if(dir==='up')a=S.back;else if(dir==='down')a=S.front;else{a=S.side;flip=dir==='right';}
  const s=a[((frame%a.length)+a.length)%a.length],img=opts.flash?s.w:opts.dark?s.d:s.n;
  const sc=opts.scale||1,iw=img.width*sc,ih=img.height*sc;
  const dx=Math.round(x+16-iw/2),dy=Math.round(y+30-(ih-2*sc)-(opts.lift||0));
  if(opts.alpha!=null)ctx.globalAlpha=opts.alpha;
  if(flip){ctx.save();ctx.translate(dx+iw,dy);ctx.scale(-1,1);ctx.drawImage(img,0,0,iw,ih);ctx.restore();}else ctx.drawImage(img,dx,dy,iw,ih);
  if(opts.alpha!=null)ctx.globalAlpha=1;
}
G.gfx={ramp,mix:_mix,spr,flat,variants,ov,comp,OV,rotL,battleSet,heroSet,npcSet,npcRows,charSet,monster,drawChar,clearCache,SK,BW,BH,
  disc(g,cx,cy,r,c){g.fillStyle=c;for(let y=-r;y<=r;y+=2)for(let x=-r;x<=r;x+=2)if(x*x+y*y<=r*r)g.fillRect(cx+x,cy+y,2,2);},
};
/* fallback art (a plain hooded figure / a blob) so missing ids never crash */
D.monsters.__fallback={rows:["....aaaa....","..aaaaaaaa..",".aaakaakaaa.","aaaaaaaaaaaa","aaaaaaaaaaaa",".aaaaaaaaaa.","..aa....aa.."],pal:{a:'*#a070c0',k:'#100818'}};
})();
