/* music_ui.js — music settings screen: BGM/SE volume, per-track preview, assign a local audio file to any track (single or
   bulk by filename), clear assignments. Assigned files are stored as Blobs in IndexedDB ('jrpg_music' / 'tracks') and
   handed to G.audio.setUserTrack at boot. Works without IndexedDB (assignments then last for the session only).
   Opened from the field menu's コンフィグ (row 音楽設定), from the ♪ button under the screen on the title, or G.musicUI.open(). */
(()=>{
'use strict';
const G=window.GAME,D=G.def,U=G.U,W=G.W,H=G.H;
const T=()=>G.ui;const A=()=>G.audio;

/* ---------- IndexedDB (all failures are silent: the feature then works for the session only) ---------- */
const DBN='jrpg_music',ST='tracks';let dbP=null;
function db(){
  if(dbP)return dbP;
  dbP=new Promise(res=>{try{const rq=indexedDB.open(DBN,1);rq.onupgradeneeded=()=>{try{rq.result.createObjectStore(ST);}catch(e){}};
    rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(null);rq.onblocked=()=>res(null);}catch(e){res(null);}});
  return dbP;
}
function tx(mode,fn){return db().then(d=>{if(!d)return null;return new Promise(res=>{try{const t=d.transaction(ST,mode);const r=fn(t.objectStore(ST));t.oncomplete=()=>res(r&&r.result!==undefined?r.result:true);t.onerror=t.onabort=()=>res(null);}catch(e){res(null);}});}).catch(()=>null);}
const idbPut=(id,rec)=>tx('readwrite',s=>s.put(rec,id));
const idbDel=id=>tx('readwrite',s=>s.delete(id));
const idbClear=()=>tx('readwrite',s=>s.clear());
function idbLoadAll(){return db().then(d=>{if(!d)return;return new Promise(res=>{try{const t=d.transaction(ST,'readonly');const s=t.objectStore(ST);const rq=s.openCursor();
  rq.onsuccess=()=>{const c=rq.result;if(!c){res();return;}const v=c.value;if(v&&v.blob)A().setUserTrack(String(c.key),v.blob,{name:v.name});c.continue();};rq.onerror=()=>res();}catch(e){res();}});}).catch(()=>{});}
const loaded=idbLoadAll();

/* ---------- track list ---------- */
function trackList(){
  const names=D.songNames&&Object.keys(D.songNames).length?D.songNames:null;
  const out=[],seen=new Set();
  const add=(id,name)=>{const s=D.songs[id];if(!s||seen.has(s))return;seen.add(s);
    const no=(A().idsFor(id).find(k=>/^bgm\d+$/.test(k))||'').slice(3);out.push({id,name:name||id,no});};
  if(names)for(const id in names)add(id,typeof names[id]==='string'?names[id]:names[id].name);
  else for(const id in D.songs)add(id,(A().BUILTIN_NAMES||{})[id]);
  return out;
}

/* ---------- file inputs (clicked synchronously inside the key / button event so mobile browsers allow it) ---------- */
let inOne=null,inMany=null,activeW=null;
function inputs(){
  if(inOne)return;
  const mk=multi=>{const i=document.createElement('input');i.type='file';i.accept='audio/*,.ogg,.mp3,.m4a,.wav,.opus,.flac';i.multiple=multi;
    i.style.cssText='position:fixed;left:-9999px;width:1px;height:1px;opacity:0';i.setAttribute('aria-hidden','true');i.tabIndex=-1;document.body.appendChild(i);return i;};
  inOne=mk(false);inMany=mk(true);
  inOne.addEventListener('change',()=>{const f=inOne.files&&inOne.files[0];const w=activeW;inOne.value='';if(f&&w&&w.pickId)assignOne(w,w.pickId,f);});
  inMany.addEventListener('change',()=>{const fs=[...(inMany.files||[])];const w=activeW;inMany.value='';if(fs.length&&w)assignMany(w,fs);});
}
function pickKind(w){if(!w||T().topModal()!==w)return null;if(w.sub){const a=w.sub.items[w.sub.sel];return a&&a.k==='pick'?'one':null;}const r=w.rows[w.sel];return r&&r.k==='bulk'?'many':null;}
function doPick(w,kind){inputs();w.picked=true;if(kind==='one'){w.pickId=w.sub.id;inOne.click();}else inMany.click();}
function onUserOk(){const w=activeW;const k=pickKind(w);if(k)try{doPick(w,k);}catch(e){}}
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyZ'||e.code==='Enter'||e.code==='Space'||e.code==='NumpadEnter')onUserOk();},true);
addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('#pad button[data-k="ok"]');if(b)onUserOk();},true);

async function assignOne(w,id,f){
  w.msg='読み込み中…';
  try{await A().decodeFile(f);}catch(e){w.msg='再生できない形式です：'+f.name;G.sfx('no');return;}
  A().setUserTrack(id,f,{name:f.name});
  const ok=await idbPut(id,{blob:f,name:f.name,t:Date.now()});
  w.msg=(ok?'割り当てました：':'割り当てました（保存不可・この起動中のみ）：')+f.name;G.sfx('ok');
  if(T().topModal()===w)A().play(id,true,{preview:true});
}
async function assignMany(w,files){
  const listed=new Set(w.tracks.map(t=>t.id));let n=0;const miss=[];
  for(const f of files){let id=A().matchFile(f.name);
    if(id&&!listed.has(id)){const alt=w.tracks.find(t=>A().idsFor(t.id).includes(id));id=alt?alt.id:id;}
    if(!id){miss.push(f.name);continue;}
    A().setUserTrack(id,f,{name:f.name});await idbPut(id,{blob:f,name:f.name,t:Date.now()});n++;}
  w.msg=`${n}件を割り当てました`+(miss.length?`／一致なし ${miss.length}件（${miss.slice(0,2).join('、')}${miss.length>2?'…':''}）`:'');
  G.sfx(n?'ok':'no');
}

/* ---------- screen ---------- */
const ROWS=12,RH=24,LX=8,LY=56,LH=ROWS*RH+20;
function volStr(v){return '■'.repeat(v)+'□'.repeat(10-v);}
function open(){
  if(activeW)return Promise.resolve();
  A().init();inputs();
  const prev=A().current,prevBuiltin=false;
  const tracks=trackList();
  const rows=[{k:'bgm',label:'BGM 音量'},{k:'se',label:'効果音 音量'},{k:'bulk',label:'まとめて割り当て（複数ファイル）'},{k:'clear',label:'割り当てをすべて解除'},
    ...tracks.map(t=>({k:'track',t}))];
  const w={sel:0,top:0,rows,tracks,msg:'',sub:null,
    update(){
      if(this.sub)return this.updateSub();
      const n=rows.length;const s0=this.sel;this.sel=T().nav(this.sel,n);
      if(this.sel<this.top)this.top=this.sel;if(this.sel>=this.top+ROWS)this.top=this.sel-ROWS+1;
      if(G.P('prev')||G.P('next')){this.sel=U.clamp(this.sel+(G.P('next')?ROWS:-ROWS),0,n-1);this.top=U.clamp(this.sel-ROWS+1>this.top?this.sel-ROWS+1:Math.min(this.top,this.sel),0,Math.max(0,n-ROWS));}
      const r=rows[this.sel];
      if(r.k==='bgm'||r.k==='se'){const d=(G.P('right')?1:0)-(G.P('left')?1:0);if(d){A().setVolume(r.k,A().getVolume(r.k)+d);G.sfx('cur');}}
      if(G.P('cancel')){G.sfx('ok');this.close();return;}
      if(G.P('ok')){
        if(r.k==='bgm'||r.k==='se'){A().setVolume(r.k,(A().getVolume(r.k)+1)%11);G.sfx('cur');}
        else if(r.k==='bulk'){if(!this.picked)doPick(this,'many');this.picked=false;}
        else if(r.k==='clear'){for(const id in A().userTracks())A().setUserTrack(id,null);idbClear();this.msg='すべての割り当てを解除しました';G.sfx('ok');}
        else if(r.k==='track')this.openSub(r.t);
      }
    },
    openSub(t){G.sfx('ok');const src=A().sourceOf(t.id);
      const items=[{k:'syn',label:'内蔵版を試聴'}];
      if(src.kind!=='synth'&&src.kind!=='none')items.push({k:'file',label:'割り当て曲を試聴'});
      items.push({k:'pick',label:'ファイルを選んで割り当て'});
      if(A().userTracks()[t.id])items.push({k:'clr',label:'割り当てを解除'});
      items.push({k:'stop',label:'試聴を止める'},{k:'back',label:'もどる'});
      this.sub={id:t.id,t,items,sel:0};},
    updateSub(){const s=this.sub;s.sel=T().nav(s.sel,s.items.length);
      if(G.P('cancel')){G.sfx('ok');this.sub=null;return;}
      if(!G.P('ok'))return;const k=s.items[s.sel].k;
      if(k==='syn'){A().play(s.id,true,{builtin:true,preview:true});this.msg='試聴：'+s.t.name+'（内蔵）';}
      else if(k==='file'){A().play(s.id,true,{preview:true});this.msg='試聴：'+s.t.name;}
      else if(k==='pick'){if(!this.picked)doPick(this,'one');this.picked=false;}
      else if(k==='clr'){A().setUserTrack(s.id,null);idbDel(s.id);this.msg='割り当てを解除しました：'+s.t.name;G.sfx('ok');this.sub=null;}
      else if(k==='stop'){A().stop();this.msg='';}
      else if(k==='back'){G.sfx('ok');this.sub=null;}
    },
    close(){activeW=null;T().close(this);if(prev)A().play(prev,true);else A().stop();},
    draw(){
      const g=G.ctx;g.fillStyle='rgba(0,0,8,.55)';g.fillRect(0,0,W,H);
      T().win(8,8,W-16,44);T().txt('音楽設定',28,20,'#ffe890');
      const np=A().nowPlaying();if(np){const t=tracks.find(x=>A().idsFor(x.id).includes(np.name));T().fit('♪ '+(t?t.name:np.name)+(np.kind==='file'?'（ファイル）':''),W-28,20,250,'#c8d0ff',14,'right');}
      T().win(LX,LY,W-16,LH);
      const ut=A().userTracks();
      for(let i=0;i<ROWS&&this.top+i<rows.length;i++){const r=rows[this.top+i],y=LY+12+i*RH;
        if(r.k==='bgm'||r.k==='se'){T().txt(r.label,48,y,'#c8d0ff',G.font(15));T().txt(volStr(A().getVolume(r.k)),W-32,y,'#fff',G.font(14),'right');}
        else if(r.k!=='track')T().txt(r.label,48,y,r.k==='clear'&&!Object.keys(ut).length?'#8890b0':'#fff',G.font(15));
        else{const t=r.t,src=A().sourceOf(t.id);
          T().txt((t.no?t.no.padStart(2,'0'):'--'),48,y,'#8890b0',G.font(14));
          T().fit(t.name,80,y,170,np&&A().idsFor(t.id).includes(np.name)?'#ffe890':'#fff',15);
          const lab=src.kind==='user'?'♪ '+src.label:src.kind==='folder'?'［フォルダ］'+src.label:src.kind==='def'?'［ファイル］'+src.label:'内蔵';
          T().fit(lab,W-32,y,200,src.kind==='synth'?'#8890b0':'#90e0a0',13,'right');}
      }
      if(this.top>0)T().arrow(W-24,LY+8,false);if(this.top+ROWS<rows.length)T().arrow(W-24,LY+LH-14,true);
      if(!this.sub)T().hand(20,LY+12+(this.sel-this.top)*RH);
      T().win(8,LY+LH+4,W-16,H-(LY+LH+4)-8);
      T().fit(this.msg||(this.sub?'Z 決定　X もどる':'Z 決定　←→ 音量　Q/E ページ　X もどる'),28,LY+LH+18,W-56,this.msg?'#ffe890':'#8890b0',14);
      T().fit('曲名の行で Z：試聴・ファイル割り当て（ogg / mp3 / m4a / wav）',28,LY+LH+42,W-56,'#8890b0',13);
      if(this.sub){const s=this.sub,sw=250,sh=s.items.length*26+20,sx=W-sw-16,sy=Math.min(LY+12+(this.sel-this.top)*RH,H-sh-90);
        T().win(sx,sy,sw,sh);s.items.forEach((it,i)=>T().txt(it.label,sx+36,sy+12+i*26,'#fff',G.font(15)));T().hand(sx+10,sy+12+s.sel*26);}
    }};
  activeW=w;
  return T().push(w);
}

/* ♪ button under the screen, shown on the title screen (the title scenes have no free menu slot) */
function button(){
  const wrap=document.getElementById('wrap');if(!wrap||document.getElementById('musicBtn'))return;
  const b=document.createElement('button');b.id='musicBtn';b.type='button';b.textContent='♪ 音楽設定';
  b.style.cssText='display:none;font:13px var(--font,monospace);color:var(--fg,#d8d4f0);background:var(--pad,#1c1a33);border:1px solid var(--pad-hi,#34306a);border-radius:8px;padding:6px 14px;cursor:pointer';
  b.addEventListener('click',e=>{e.preventDefault();b.blur();if(!activeW&&!T().topModal())open();});
  wrap.insertAdjacentElement('afterend',b);
  setInterval(()=>{const on=!!(G.ready&&G.scene&&G.scene.name==='title'&&!activeW);b.style.display=on?'':'none';},400);
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',button);else button();

G.musicUI={open,loaded,get isOpen(){return !!activeW;}};
})();
