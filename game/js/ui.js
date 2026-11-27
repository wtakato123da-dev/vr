/* ui.js — window style, text, cursor, widget stack (dialog, choice, title card, list box, name entry). */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const F16=G.F16;
let ctx=null;const C=()=>ctx||(ctx=G.ctx);
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function win(x,y,w,h,style){
  const g=C();const cols=(style&&style.colors)||G.cfg('windowColors',['#3048c0','#0c1458']);
  const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,cols[0]);gr.addColorStop(1,cols[1]);
  g.fillStyle='#0a0a18';rr(g,x,y,w,h,6);g.fill();
  g.fillStyle='#e8e8f4';rr(g,x+1,y+1,w-2,h-2,5);g.fill();
  g.fillStyle='#8890b0';rr(g,x+3,y+3,w-6,h-6,4);g.fill();
  g.fillStyle=gr;rr(g,x+4,y+4,w-8,h-8,3);g.fill();
}
function txt(s,x,y,col='#fff',font=F16,align='left'){const g=C();g.font=font;g.textBaseline='top';g.textAlign=align;g.fillStyle='#000';g.fillText(s,x+2,y+2);g.fillStyle=col;g.fillText(s,x,y);g.textAlign='left';}
function measure(s,font=F16){const g=C();g.font=font;return g.measureText(s).width;}
function fit(s,x,y,maxW,col,size=16,align='left'){let f=size;while(f>10&&measure(s,G.font(f))>maxW)f--;txt(s,x,y+(size-f)/2,col,G.font(f),align);}
function hand(x,y){
  const g=C();const b=Math.floor(G.time*6)%2;x+=b*2;
  g.fillStyle='#000';g.fillRect(x,y+2,18,12);g.fillRect(x+16,y+4,6,6);
  g.fillStyle='#fff';g.fillRect(x+2,y+4,12,8);g.fillRect(x+14,y+6,6,2);
  g.fillStyle='#b8b8c8';g.fillRect(x+2,y+10,12,2);g.fillRect(x+6,y+4,2,8);
}
function bar(x,y,w,h,v,col,bg='#141838'){const g=C();g.fillStyle='#000';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle=bg;g.fillRect(x,y,w,h);g.fillStyle=col;g.fillRect(x,y,Math.round(w*U.clamp(v,0,1)),h);}
function arrow(x,y,down){const g=C();if(Math.floor(G.time*3)%2)return;g.fillStyle='#fff';g.beginPath();if(down){g.moveTo(x-6,y);g.lineTo(x+6,y);g.lineTo(x,y+8);}else{g.moveTo(x-6,y+8);g.lineTo(x+6,y+8);g.lineTo(x,y);}g.fill();}
/* word/char wrap for mixed JP/latin text */
function wrap(text,maxW,font=F16){
  const out=[];
  for(const para of String(text).split('\n')){
    if(measure(para,font)<=maxW){out.push(para);continue;}
    let line='';
    const tokens=para.match(/[A-Za-z0-9'’\-.,!?]+\s*|\s+|./gu)||[];
    for(const t of tokens){
      if(measure(line+t,font)>maxW&&line){out.push(line.replace(/\s+$/,''));line=t.replace(/^\s+/,'');}
      else line+=t;
      while(measure(line,font)>maxW&&line.length>1){let i=line.length-1;while(i>1&&measure(line.slice(0,i),font)>maxW)i--;out.push(line.slice(0,i));line=line.slice(i);}
    }
    out.push(line);
  }
  return out;
}
const nav=(sel,n,cols=1)=>{
  if(n<=0)return 0;
  if(G.P('down')){sel=(sel+cols)%n;if(sel>=n)sel=n-1;G.sfx('cur');}
  if(G.P('up')){sel=(sel-cols+n*4)%n;G.sfx('cur');}
  if(cols>1){if(G.P('right')){sel=(sel+1)%n;G.sfx('cur');}if(G.P('left')){sel=(sel-1+n)%n;G.sfx('cur');}}
  return U.clamp(sel,0,n-1);
};

/* ---------- widget stack ---------- */
const stack=[];
function push(w){
  w.modal=w.modal!==false;w.layer=w.layer||'over';
  stack.push(w);
  return new Promise(res=>{w._res=res;});
}
function close(w,result){const i=stack.indexOf(w);if(i>=0)stack.splice(i,1);if(w._res){const r=w._res;w._res=null;r(result);}if(w.onClose)w.onClose(result);}
function topModal(){for(let i=stack.length-1;i>=0;i--)if(stack[i].modal)return stack[i];return null;}
function drawStack(g,layer){for(const w of stack)if(w.layer===layer&&w.draw)w.draw(g);}
function clearAll(){while(stack.length)close(stack[stack.length-1],undefined);}

function textSpeed(){const s=(G.state&&G.state.config&&G.state.config.textSpeed)||3;return[18,30,48,80,999][U.clamp(s,1,5)-1];}
function faceImg(id){
  if(!id)return null;
  if(D.portraits[id]){const p=D.portraits[id];if(!p._img)p._img=p.rows?G.gfx.spr(p.rows,{...G.gfx.SK,...p.pal},p.scale||3,false,p.opt||{}).n:null;return p._img;}
  try{return G.gfx.charSet(id).front[0].n;}catch(e){return null;}
}
/* ---------- dialog ----------
   opts: {text, who, face, pos:'bottom'|'top'|'middle', auto:sec, box:true, choice:{options, cancel}} */
function say(opts){
  if(typeof opts==='string')opts={text:opts};
  const box=opts.box!==false;
  const face=faceImg(opts.face);
  const pos=opts.pos||(G.scene&&G.scene.name==='battle'?'top':'bottom');
  const bw=W-16,bh=opts.height||140,bx=8,by=pos==='top'?8:pos==='middle'?(H-bh)/2:H-bh-8;
  const tx=bx+22+(face?96:0),tw=bw-44-(face?96:0);
  const raw=Array.isArray(opts.text)?opts.text:[opts.text];
  const pages=[];
  for(const p of raw){const s=G.sys?G.sys.interp(String(p??'')):String(p??'');
    for(const sub of s.split('\f')){const lines=wrap(sub,tw);for(let i=0;i<lines.length;i+=4)pages.push(lines.slice(i,i+4));}}
  if(!pages.length)pages.push(['']);
  const w={i:0,shown:0,autoT:0,choice:opts.choice?{opts:opts.choice.options.map(o=>G.sys?G.sys.interp(o):o),sel:opts.choice.sel||0,cancel:opts.choice.cancel}:null,
    update(dt){
      const page=pages[this.i],len=page.join('').length;
      if(this.shown<len){this.shown+=dt*textSpeed();if(G.P('ok')||G.P('cancel'))this.shown=len;return;}
      const last=this.i===pages.length-1;
      if(last&&this.choice){const c=this.choice;c.sel=nav(c.sel,c.opts.length);
        if(G.P('ok')){G.sfx('ok');close(this,c.sel);}
        else if(G.P('cancel')&&c.cancel!=null&&c.cancel>=0){G.sfx('ok');close(this,c.cancel);}
        return;}
      if(opts.auto){this.autoT+=dt;if(this.autoT>=opts.auto){this.autoT=0;if(last)close(this);else{this.i++;this.shown=0;}}return;}
      if(G.P('ok')||G.P('cancel')){G.sfx('cur');if(last)close(this);else{this.i++;this.shown=0;}}
    },
    draw(){
      const g=C();
      if(box)win(bx,by,bw,bh);
      if(opts.who){const nw=measure(opts.who)+28;if(box){win(bx+6,by-30,nw,34);}txt(opts.who,bx+20,by-22,'#ffe890');}
      if(face){g.save();g.imageSmoothingEnabled=false;const fw=face.width*2>90?90:face.width*2,fh=face.height*(fw/face.width);g.drawImage(face,bx+18,by+(bh-fh)/2,fw,fh);g.restore();}
      let n=Math.floor(this.shown);const page=pages[this.i];
      page.forEach((l,k)=>{const s=l.slice(0,Math.max(0,n));n-=l.length;txt(s,tx,by+18+k*28,opts.color||'#fff');});
      const done=this.shown>=page.join('').length;
      if(done&&this.choice&&this.i===pages.length-1){
        const c=this.choice,cw=Math.max(120,...c.opts.map(o=>measure(o)+60)),chh=c.opts.length*28+24;
        const cy=pos==='top'?by+bh+4:by-chh-4-(opts.who&&pos!=='top'?30:0);
        win(W-cw-16,cy,cw,chh);c.opts.forEach((o,i)=>txt(o,W-cw+20,cy+12+i*28));hand(W-cw-10,cy+12+c.sel*28);
      }else if(done&&!opts.auto)arrow(bx+bw-30,by+bh-24,true);
    }};
  return push(w);
}
function choice(opts){
  if(opts.text!=null)return say({...opts,choice:{options:opts.options,cancel:opts.cancel,sel:opts.sel}});
  const o=opts.options.map(x=>G.sys?G.sys.interp(x):x);
  // long lists scroll (opts.rows visible rows, default 12)
  const rows=Math.min(o.length,opts.rows||12);
  const cw=Math.min(W-16,Math.max(140,...o.map(x=>measure(x)+60))),chh=rows*28+24,x=opts.x!=null?Math.min(opts.x,W-cw-4):(W-cw)/2,y=opts.y!=null?Math.min(opts.y,H-chh-4):(H-chh)/2;
  const w={sel:opts.sel||0,top:0,update(){this.sel=nav(this.sel,o.length);if(this.sel<this.top)this.top=this.sel;if(this.sel>=this.top+rows)this.top=this.sel-rows+1;
      if(G.P('ok')){G.sfx('ok');close(this,this.sel);}else if(G.P('cancel')&&opts.cancel!=null&&opts.cancel>=0){G.sfx('ok');close(this,opts.cancel);}},
    draw(){win(x,y,cw,chh);for(let i=this.top;i<Math.min(o.length,this.top+rows);i++)txt(o[i],x+40,y+12+(i-this.top)*28);hand(x+10,y+12+(this.sel-this.top)*28);
      if(this.top>0)arrow(x+cw-20,y+6,false);if(this.top+rows<o.length)arrow(x+cw-20,y+chh-14,true);}};
  return push(w);
}
/* big centred caption (chapter titles). opts: {text, sub, time, color, bg:true} */
function titleCard(opts){
  if(typeof opts==='string')opts={text:opts};
  const T=opts.time||3;
  const w={t:0,update(dt){this.t+=dt;if(this.t>=T||(this.t>.8&&G.P('ok')))close(this);},
    draw(){const g=C();const a=Math.min(1,this.t/.6,Math.max(0,(T-this.t)/.6));
      if(opts.bg!==false){g.globalAlpha=a*.75;g.fillStyle='#000';g.fillRect(0,H/2-70,W,140);}
      g.globalAlpha=a;
      const lines=String(G.sys?G.sys.interp(opts.text):opts.text).split('\n');
      lines.forEach((l,i)=>fit(l,W/2,H/2-28-(lines.length-1)*18+i*36,W-40,opts.color||'#f8e8a8',28,'center'));
      if(opts.sub)txt(G.sys?G.sys.interp(opts.sub):opts.sub,W/2,H/2+30,'#c8d0ff',F16,'center');
      g.globalAlpha=1;}};
  return push(w);
}
/* toast: small non-modal notice at the top */
function toast(text,sec=1.6){
  const w={t:0,modal:false,update(dt){this.t+=dt;if(this.t>sec)close(this);},
    draw(){const tw=measure(text)+40;win((W-tw)/2,8,tw,40);txt(text,W/2,19,'#fff',F16,'center');}};
  push(w);
}
/* ---------- generic list box ----------
   items: [{label, right, color, disabled, sub}] */
class List{
  constructor(o){Object.assign(this,{x:0,y:0,w:200,rows:6,cols:1,rowH:28,sel:0,top:0,pad:16,window:true,handX:8,showHand:true},o);if(!this.items)this.items=[];}
  get n(){return this.items.length;}
  get h(){return this.rows*this.rowH+this.pad*2-4;}
  current(){return this.items[this.sel];}
  update(){
    const n=this.n;if(!n){if(G.P('cancel'))return'cancel';return null;}
    this.sel=nav(U.clamp(this.sel,0,n-1),n,this.cols);
    if(this.lr&&this.cols===1){if(G.P('left'))return'left';if(G.P('right'))return'right';}
    const per=this.rows*this.cols;const row=Math.floor(this.sel/this.cols);
    if(row<this.top)this.top=row;if(row>=this.top+this.rows)this.top=row-this.rows+1;
    if(G.P('ok')){const it=this.items[this.sel];if(it&&it.disabled&&!this.allowDisabled){G.sfx('no');return null;}return'ok';}
    if(G.P('cancel'))return'cancel';
    return null;
  }
  draw(active=true){
    if(this.window)win(this.x,this.y,this.w,this.h);
    const cw=(this.w-this.pad*2-24)/this.cols;
    for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++){
      const i=(this.top+r)*this.cols+c;const it=this.items[i];if(!it)continue;
      const x=this.x+this.pad+24+c*cw,y=this.y+this.pad+r*this.rowH;
      const col=it.color||(it.disabled?'#8890b0':'#fff');
      if(it.draw)it.draw(x,y,cw);
      else{fit(it.label,x,y,cw-(it.right!=null?measure(String(it.right))+12:0)-4,col);if(it.right!=null)txt(String(it.right),x+cw-10,y,it.rcolor||col,F16,'right');}
    }
    if(this.showHand&&this.n&&(active||this.ghost)){const r=Math.floor(this.sel/this.cols)-this.top,c=this.sel%this.cols;
      if(active)hand(this.x+this.handX+c*cw,this.y+this.pad+r*this.rowH);
      else{C().globalAlpha=.5;hand(this.x+this.handX+c*cw,this.y+this.pad+r*this.rowH);C().globalAlpha=1;}}
    const totalRows=Math.ceil(this.n/this.cols);
    if(this.top>0)arrow(this.x+this.w-18,this.y+6,false);
    if(this.top+this.rows<totalRows)arrow(this.x+this.w-18,this.y+this.h-14,true);
  }
}
/* ---------- name entry ---------- */
const KANA=[
  'あいうえおはひふへほ','かきくけこまみむめも','さしすせそやゆよっー','たちつてとらりるれろ','なにぬねのわをんゃゅ',
  'がぎぐげござじずぜぞ','だぢづでどばびぶべぼ','ぱぴぷぺぽぁぃぅぇぉ'];
const KATA=KANA.map(r=>[...r].map(c=>{const n=c.charCodeAt(0);return n>=0x3041&&n<=0x3096?String.fromCharCode(n+0x60):c;}).join(''));
const ALNUM=['ABCDEFGHIJ','KLMNOPQRST','UVWXYZ.-!?','abcdefghij','klmnopqrst','uvwxyz0123','456789 ・♪★','           '];
function nameEntry(opts={}){
  const pages=[KANA,KATA,ALNUM],pn=['かな','カナ','英数'];
  const max=opts.max||6;
  const w={name:opts.def||'',page:0,cx:0,cy:0,
    update(){
      const rows=pages[this.page].length+1;
      if(G.P('up')){this.cy=(this.cy-1+rows)%rows;G.sfx('cur');}
      if(G.P('down')){this.cy=(this.cy+1)%rows;G.sfx('cur');}
      if(G.P('left')){this.cx=(this.cx+9)%10;G.sfx('cur');}
      if(G.P('right')){this.cx=(this.cx+1)%10;G.sfx('cur');}
      if(G.P('cancel')){if(this.name.length){this.name=[...this.name].slice(0,-1).join('');G.sfx('no');}return;}
      if(G.P('ok')){
        if(this.cy===rows-1){const opt=Math.min(4,Math.floor(this.cx/2));
          if(opt<3){this.page=opt;G.sfx('ok');}
          else if(opt===3){this.name=[...this.name].slice(0,-1).join('');G.sfx('no');}
          else{const n=this.name.trim()||opts.def||'？';G.sfx('ok');close(this,n);}
          return;}
        const ch=[...pages[this.page][this.cy]][this.cx];
        if(ch&&ch!==' '&&[...this.name].length<max){this.name+=ch;G.sfx('cur');}
      }
    },
    draw(){
      const g=C();g.fillStyle='#000';g.fillRect(0,0,W,H);
      win(16,16,W-32,90);txt(opts.prompt||'なまえを いれてください',36,30,'#c8d0ff');
      if(opts.face){const f=faceImg(opts.face);if(f)g.drawImage(f,W-90,26,f.width,f.height);}
      const chars=[...this.name];for(let i=0;i<max;i++){txt(chars[i]||'',60+i*30,62,'#fff','20px '+G.FF);G.ctx.fillStyle='#8890b0';G.ctx.fillRect(58+i*30,88,22,2);}
      win(16,112,W-32,H-128);
      const P=pages[this.page];
      P.forEach((r,y)=>[...r].forEach((c,x)=>txt(c,64+x*40,130+y*30)));
      const by=130+P.length*30+6;['かな','カナ','英数','けす','けってい'].forEach((s,i)=>txt(s,52+i*84,by,i===this.page?'#ffe890':'#fff'));
      if(this.cy===P.length){hand(28+Math.min(4,Math.floor(this.cx/2))*84,by);}else hand(38+this.cx*40,130+this.cy*30);
    }};
  return push(w);
}
G.ui={win,txt,fit,hand,bar,arrow,measure,wrap,nav,rr,stack,push,close,topModal,drawStack,clearAll,say,choice,titleCard,toast,List,nameEntry,faceImg,
  get busy(){return !!topModal();}};
})();
