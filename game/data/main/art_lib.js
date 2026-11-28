/* art_lib.js — small pixel-authoring toolkit shared by the main pack art files (art_party / art_npc / art_enemy* /
   art_boss* / art_tiles). It only produces string rows + palettes for the engine's sprite pipeline (js/sprites.js):
   shapes are laid down as palette characters (each shaded char = one volume, auto-lit from the upper left), detail is
   hand-placed with stamps. Exposed as GAME.art2. Nothing here touches engine state except registering defs. */
(()=>{
'use strict';
const G=window.GAME,D=G.def;
const A=G.art2={};

/* ---------- deterministic rng ---------- */
A.rng=seed=>{let s=(seed*2654435761>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};};

/* ---------- Pix: a character grid with drawing primitives ---------- */
class Pix{
  constructor(w,h,fill='.'){this.w=w;this.h=h;this.g=[...Array(h)].map(()=>Array(w).fill(fill));this.only=null;this.keep=null;}
  static from(rows){const w=Math.max(...rows.map(r=>r.length));const p=new Pix(w,rows.length);rows.forEach((r,y)=>[...r].forEach((c,x)=>p.g[y][x]=c));return p;}
  get(x,y){return x<0||y<0||x>=this.w||y>=this.h?'.':this.g[y][x];}
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return this;const cur=this.g[y][x];
    if(this.only&&!this.only.includes(cur))return this;if(this.keep&&this.keep.includes(cur))return this;
    this.g[y][x]=c==='_'?'.':c;return this;}
  /* restrict painting to cells currently holding one of `chars` */
  on(chars,fn){const o=this.only;this.only=chars;fn(this);this.only=o;return this;}
  /* never overwrite cells holding one of `chars` */
  under(chars,fn){const o=this.keep;this.keep=chars;fn(this);this.keep=o;return this;}
  rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this;}
  /* filled ellipse centred on (cx,cy) (half-pixel centres allowed) */
  ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
      const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.set(x,y,c);}return this;}
  /* ellipse outline ring of thickness t */
  ring(cx,cy,rx,ry,c,t=1){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
      const dx=(x+.5-cx),dy=(y+.5-cy);const o=(dx/rx)**2+(dy/ry)**2,i=(dx/Math.max(.5,rx-t))**2+(dy/Math.max(.5,ry-t))**2;if(o<=1&&i>1)this.set(x,y,c);}return this;}
  /* filled polygon (pixel centres) */
  poly(pts,c){const ys=pts.map(p=>p[1]);const y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));
    for(let y=y0;y<=y1;y++){const yc=y+.5,xs=[];for(let i=0;i<pts.length;i++){const[a,b]=[pts[i],pts[(i+1)%pts.length]];
        if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
      xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)this.set(x,y,c);}
    return this;}
  /* line with square brush of width w */
  line(x0,y0,x1,y1,c,w=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*1.5));const o=Math.floor((w-1)/2);
    for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);this.rect(x-o,y-o,w,w,c);}return this;}
  /* polyline through points; w may be a number or [w0,w1] tapering */
  path(pts,c,w=1){const ws=Array.isArray(w)?w:[w,w];let tot=0;const seg=[];for(let i=0;i+1<pts.length;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(l);tot+=l;}
    let acc=0;for(let i=0;i+1<pts.length;i++){const[a,b]=[pts[i],pts[i+1]];const n=Math.max(1,Math.ceil(seg[i]*1.5));
      for(let k=0;k<=n;k++){const t=(acc+seg[i]*k/n)/(tot||1);const ww=ws[0]+(ws[1]-ws[0])*t;const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;
        if(ww<=1.2)this.set(Math.round(x),Math.round(y),c);else this.ell(x+.5,y+.5,ww/2,ww/2,c);}acc+=seg[i];}return this;}
  /* tapered tentacle/limb along a quadratic bezier p0-p1-p2 */
  curve(p0,p1,p2,c,w0=3,w1=1){const pts=[];for(let i=0;i<=12;i++){const t=i/12,u=1-t;pts.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]);}return this.path(pts,c,[w0,w1]);}
  /* stamp rows ('.' transparent, '_' erases); map = {char:char}; flip = mirror horizontally */
  stamp(rows,x,y,map,flip){rows.forEach((r,j)=>{const s=flip?[...r].reverse():[...r];s.forEach((ch,i)=>{if(ch==='.'||ch===' ')return;this.set(x+i,y+j,map&&map[ch]!=null?map[ch]:ch);});});return this;}
  /* paint the edge cells of a region (chars) with c (inside the region); side: 'all'|'br' (bottom/right only)|'tl' */
  edge(chars,c,side='all'){const hit=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(!chars.includes(this.g[y][x]))continue;
      const n=(dx,dy)=>!chars.includes(this.get(x+dx,y+dy));
      const e=side==='br'?(n(1,0)||n(0,1)):side==='tl'?(n(-1,0)||n(0,-1)):(n(1,0)||n(0,1)||n(-1,0)||n(0,-1));if(e)hit.push([x,y]);}
    for(const[x,y]of hit)this.g[y][x]=c;return this;}
  /* random speckle of c over cells holding chars */
  speckle(chars,c,dens=.1,seed=1){const r=A.rng(seed);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(chars.includes(this.g[y][x])&&r()<dens)this.g[y][x]=c;return this;}
  /* horizontal / vertical / diagonal stripes of c over chars */
  stripes(chars,c,every=3,dir='h',off=0){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(!chars.includes(this.g[y][x]))continue;
      const k=dir==='h'?y:dir==='v'?x:dir==='d'?x+y:x-y+999;if((k+off)%every===0)this.g[y][x]=c;}return this;}
  /* checker of c over chars */
  checker(chars,c,size=1,off=0){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(chars.includes(this.g[y][x])&&((Math.floor(x/size)+Math.floor(y/size)+off)%2===0))this.g[y][x]=c;return this;}
  replace(a,b){for(const r of this.g)for(let i=0;i<r.length;i++)if(a.includes(r[i]))r[i]=b;return this;}
  flipX(){this.g=this.g.map(r=>r.reverse());return this;}
  /* draw text with the tiny font (see A.FONT) */
  text(str,x,y,c,font){const F=font||A.FONT;let cx=x;for(const ch of str){const gl=F[ch]||F[ch.toUpperCase()];if(!gl){cx+=3;continue;}
      gl.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='.')this.set(cx+i,y+j,c);}));cx+=gl[0].length+1;}return this;}
  copy(){const p=new Pix(this.w,this.h);p.g=this.g.map(r=>r.slice());return p;}
  rows(){return this.g.map(r=>r.join(''));}
}
A.Pix=Pix;
A.pix=(w,h)=>new Pix(w,h);

/* 3x5 latin font + a few hand-drawn 7x7 kanji used on sprites */
A.FONT={
 A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['.##','#..','#..','#..','.##'],D:['##.','#.#','#.#','#.#','##.'],
 E:['###','#..','##.','#..','###'],F:['###','#..','##.','#..','#..'],G:['.##','#..','#.#','#.#','.##'],H:['#.#','#.#','###','#.#','#.#'],
 I:['###','.#.','.#.','.#.','###'],J:['..#','..#','..#','#.#','.#.'],K:['#.#','#.#','##.','#.#','#.#'],L:['#..','#..','#..','#..','###'],
 M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.#.','#.#','#.#','#.#','.#.'],P:['##.','#.#','##.','#..','#..'],
 Q:['.#.','#.#','#.#','##.','.##'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','.#.','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],
 U:['#.#','#.#','#.#','#.#','###'],V:['#.#','#.#','#.#','#.#','.#.'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#.#','#.#','.#.','#.#','#.#'],
 Y:['#.#','#.#','.#.','.#.','.#.'],Z:['###','..#','.#.','#..','###'],_:['...','...','...','...','###'],
 0:['###','#.#','#.#','#.#','###'],1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],
 4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],
 8:['###','#.#','###','#.#','###'],9:['###','#.#','###','..#','##.'],'!':['#','#','#','.','#'],'?':['##.','..#','.#.','...','.#.'],'.':['.','.','.','.','#'],
 '-':['...','...','###','...','...'],':':['.','#','.','#','.'],
};
A.KANJI={
 '完':["...#...","#######","#.....#",".#####.","...#...",".##.##.","##...##"],
 '続':["#.#.#.#","###.###","#.#.#.#","###.##.","#.##.##","#.#.#.#","##.#..#"],
 '税':["#.#..#.","##.#.#.","#..###.","##.#.#.","#..###.","#...#.#","#..#..#"],
 '仮':[".#.####",".#.#...","##.###.",".#.##.#",".#.#.#.",".#.#.#.",".###..#"],
 '没':["#.###..","..#.#..","#.#..##","..####.","#..#.#.","#...#..","#.##.##"],
 '大':["...#...","...#...","#######","...#...","..#.#..",".#...#.","#.....#"],
 '仮2':[],
 '×':["#.....#",".#...#.","..#.#..","...#...","..#.#..",".#...#.","#.....#"],
 '征':["#..####","#....#.","##.#.#.","#..#.##","#..#.#.","#..#.#.","#.#####"],
 '従':["#.#.#.#","#..###.","##.#.#.","#..###.","#..#.#.","#.#.##.","#.#.#.#"],
 '強':["##.###.","..#.#.#","###.##.","#..###.",".#.#.#.",".#.###.","##...##"],
 '税2':[],
};
A.kanji=(p,ch,x,y,c)=>{const g=A.KANJI[ch];if(g)p.stamp(g.map(r=>r.replace(/#/g,c)),x,y);return p;};

/* ---------- palette helpers ---------- */
const h2r=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255];};
const r2h=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
A.mix=(a,b,t)=>{const x=h2r(a),y=h2r(b);return r2h(x.map((v,i)=>v+(y[i]-v)*t));};
A.lum=c=>{const[r,g,b]=h2r(c);return(.3*r+.59*g+.11*b)/255;};
/* custom 5-tone ramp from a base colour, hue-shifted (warm highlights, cool violet shadows; SNES style) */
A.ramp=(b,hi='#fff6dc',lo='#24164a')=>[A.mix(b,hi,.55),A.mix(b,hi,.25),b,A.mix(b,lo,.38),A.mix(b,lo,.66)];
A.R=b=>A.ramp(b);
A.tone=(g,o)=>({g,o});
/* "white line-art" version of a palette (blank-world look): fills become white/pale grey, dark details become grey lines */
A.whitePal=(pal)=>{const out={};for(const k in pal){let v=pal[k];
    if(v&&typeof v==='object'&&!Array.isArray(v)){out[k]=v;continue;}
    const base=Array.isArray(v)?v[2]:(v[0]==='*'?v.slice(1):v);const l=A.lum(base);
    if(Array.isArray(v)||v[0]==='*')out[k]=l<.22?A.ramp('#c4c4d0'):A.ramp(A.mix('#f2f2f8','#d8d8e4',1-l));
    else out[k]=l<.3?'#8a8a9c':l<.6?'#c6c6d2':'#fafaff';}
  return out;};
/* half white (chapter-6 partial erase): returns palette where listed keys are whitened */
A.partWhite=(pal,keys)=>{const w=A.whitePal(pal),o={...pal};for(const k of keys)if(w[k]!=null)o[k]=w[k];return o;};
/* grey pencil-sketch palette */
A.sketchPal=(pal)=>{const out={};for(const k in pal){const v=pal[k];if(v&&typeof v==='object'&&!Array.isArray(v)){out[k]=v;continue;}
    const base=Array.isArray(v)?v[2]:(v[0]==='*'?v.slice(1):v);const l=A.lum(base);
    out[k]=(Array.isArray(v)||v[0]==='*')?A.ramp(A.mix('#e8e6e0','#9a98a0',1-l)):(l<.4?'#6a6a74':'#d8d6d0');}
  return out;};

/* ---------- registration helpers ---------- */
A.mon=(id,w,h,pal,fn,opt,extra)=>{const p=new Pix(w,h);fn(p);D.monsters[id]={rows:p.rows(),pal,opt:opt||{},...(extra||{})};return p;};
A.monRows=(id,rows,pal,opt,extra)=>{D.monsters[id]={rows,pal,opt:opt||{},...(extra||{})};};
A.alias=(cat,to,from)=>{D[cat][to]=D[cat][from];};
A.ov=G.gfx.ov;
/* 43x43 portrait (drawn at exactly 2x by the dialogue window). opt: shading options */
A.portrait=(id,rows,pal,opt)=>{D.portraits[id]={rows,pal,scale:1,opt:opt||{r:5}};};

/* ---------- face kit for portraits (43x43) ---------- */
/* eyes: each expression = rows for one eye (7 wide x 5 tall), mirrored for the other side. palette chars:
   W white, k pupil/line, E iris, e iris dark, L lash/line (hair-dark), z shine */
A.EYES={
 normal:["LLLLL..","LWEEeL.",".WEzeL.",".WEEeL.","..LLL.."],
 smile:[".......","LLLLLL.","L....L.",".......","......."],
 angry:["L......",".LLLL..","LWEEeL.",".WEzeL.","..LLL.."],
 surprise:[".LLLL..","LWWEWL.","LWEzWL.","LWWWWL.",".LLLL.."],
 sad:["....LL.","..LL...","LWEEeL.",".WEzeL.","..LLL.."],
 serious:[".......","LLLLLL.","LWEEeL.",".WEzeL.","..LLL.."],
 closed:[".......",".......","LLLLLL.",".LLLL..","......."],
 smug:[".......","LLLLLL.","LWEEeL.","..LLL..","......."],
 teary:["LLLLL..","LWEEeL.",".WEzeL.","zWEEeL.","zzLLL.."],
 blank:[".......","LLLLLL.","LEEEEL.","LEEEEL.",".LLLL.."],
};
A.MOUTHS={
 normal:["..kkk..",".......",],
 smile:[".k...k.","..kkk..",],
 grin:["kkkkkkk",".kWWWk.","..kkk.."],
 open:["..kkk..",".kMMMk.","..kkk.."],
 angry:[".kkkkk.","k.....k"],
 sad:["..kkk..",".k...k."],
 flat:[".kkkkk.",""],
 pout:["...kk..","..k..k."],
 fang:[".kkkkk.","..W...."],
 wavy:[".k.k.k.","k.k.k.k"],
};

/* run-length decoded rows (art pass 3 data): '`'+base36 n = n transparent pixels; '|' separates rows; rows padded to w */
A.unrle=(s,w)=>s.split('|').map(r=>r.replace(/`([0-9a-z])/g,(m,c)=>'.'.repeat(parseInt(c,36))).padEnd(w,'.'));
})();
