/* audio.js — WebAudio music engine (SNES-style synth sequencer + audio-file tracks) and sound effects.
   Songs: GAME.def.songs[id] = {bpm, loop, echo?, ch:[{w, inst?, v, pan?, fx?, s:'C5:2 D5:1 R:1 | ...'}]}
     w    : legacy wave 'square'|'triangle'|'sawtooth'|'sine'|'noise' (still required for old songs; picks a default instrument)
     inst : instrument preset id (see INST below, e.g. 'lead' 'strings' 'bell' 'drums'); 'raw' = the plain legacy oscillator
     v    : channel volume (same scale as before: loudness of the legacy wave at that value)
     pan  : -1..1 stereo position (default by role) · fx: echo/reverb send multiplier (default 1)
     Durations are eighth notes. 'R' = rest, '|' ignored (bar marker). Drum channels use the note as drum selector
     (C3 kick, D6 snare, C8 hat, G7 open hat, G4 tom, A7 crash, E7 rim; other pitches: low=kick, mid=snare, high=hat).
     echo : {time, fb, wet, rev} song-level echo/reverb (defaults derived from tempo).
   File songs: GAME.def.songs[id] = {file:'music/x.ogg', loop:true, loopStart?, loopEnd?} (seconds), optional ch:[] fallback.
   Files also come from the player's assignments (G.audio.setUserTrack, see js/music_ui.js) and from the music/ folder
   manifest (music/index.json). Priority: player assignment > song.file > music folder > built-in synth. */
(()=>{
'use strict';
const G=window.GAME,D=G.def;
const NI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function midiOf(n){const m=/^([A-G])(#|b)?(-?\d)$/.exec(n);if(!m)return null;return(+m[3]+1)*12+NI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);}
function nf(n){const m=midiOf(n);return m==null?0:440*Math.pow(2,(m-69)/12);}
function seq(s){return String(s||'').trim().split(/\s+/).filter(t=>t&&t!=='|').map(t=>{const[a,b]=t.split(':');return{n:a,f:a==='R'?0:nf(a),d:+b||1};});}

/* ================================================================================================
   Volumes (device-wide, persisted in localStorage; save-data config.sound still mutes)
   ================================================================================================ */
const VOLKEY='jrpg_audio_volume';
const vols={bgm:8,se:8};
try{const v=JSON.parse(G.store.get(VOLKEY)||'null');if(v){if(v.bgm>=0&&v.bgm<=10)vols.bgm=+v.bgm;if(v.se>=0&&v.se<=10)vols.se=+v.se;}}catch(e){}
const volCurve=s=>Math.pow(Math.max(0,Math.min(10,s))/10,1.7);
let muted=false;
function masterOn(){return !(muted||(G.state&&G.state.config&&G.state.config.sound===false));}

/* ================================================================================================
   Graph:  synth channels ─┬─ panner ─ song.out ──────────────┐
                           └─ send ── song.fx ─ echo/reverb ──┴─ MUS(bgm vol) ─┐
           file tracks ──────────────────── track gain ─────────── MUS          ├─ MASTER ─ lowpass ─ compressor ─ out
           sound effects ───────────────────────────────────────── SFX(se vol) ─┘
   ================================================================================================ */
const MASTER_BASE=1.3;
function buildGraph(ctx){
  const X={ctx,waves:{},voices:0};
  X.MUS=ctx.createGain();X.SFX=ctx.createGain();X.MASTER=ctx.createGain();
  X.LP=ctx.createBiquadFilter();X.LP.type='lowpass';X.LP.frequency.value=12500;X.LP.Q.value=.5;
  X.COMP=ctx.createDynamicsCompressor();
  try{X.COMP.threshold.value=-12;X.COMP.knee.value=10;X.COMP.ratio.value=4;X.COMP.attack.value=.004;X.COMP.release.value=.22;}catch(e){}
  X.MUS.connect(X.MASTER);X.SFX.connect(X.MASTER);X.MASTER.connect(X.LP);X.LP.connect(X.COMP);X.COMP.connect(ctx.destination);
  // SNES-like echo: feedback delay with a darkening filter in the loop
  X.fxIn=ctx.createGain();
  X.dl=ctx.createDelay(1.5);X.dl.delayTime.value=.18;
  X.dlf=ctx.createBiquadFilter();X.dlf.type='lowpass';X.dlf.frequency.value=2800;X.dlf.Q.value=.3;
  X.dlhp=ctx.createBiquadFilter();X.dlhp.type='highpass';X.dlhp.frequency.value=180;
  X.fb=ctx.createGain();X.fb.gain.value=.3;X.ewet=ctx.createGain();X.ewet.gain.value=.22;
  X.fxIn.connect(X.dl);X.dl.connect(X.dlf);X.dlf.connect(X.dlhp);X.dlhp.connect(X.fb);X.fb.connect(X.dl);X.dlhp.connect(X.ewet);X.ewet.connect(X.MUS);
  // small hall (generated impulse response)
  try{X.rev=ctx.createConvolver();X.rev.buffer=makeIR(ctx,1.7);X.rwet=ctx.createGain();X.rwet.gain.value=.16;
    X.fxIn.connect(X.rev);X.rev.connect(X.rwet);X.rwet.connect(X.MUS);}catch(e){X.rev=null;}
  return X;
}
function makeIR(ctx,sec){
  const sr=ctx.sampleRate,n=Math.floor(sr*sec),b=ctx.createBuffer(2,n,sr),pre=Math.floor(sr*.012);
  for(let c=0;c<2;c++){const a=b.getChannelData(c);let lp=0;
    for(let i=pre;i<n;i++){const t=(i-pre)/sr,k=Math.min(.92,.25+t*.5);lp=lp*k+(Math.random()*2-1)*(1-k);a[i]=lp*Math.exp(-t*3.6)*2.2;}}
  return b;
}
function noiseBuf(X){if(!X.noise){const ctx=X.ctx,n=ctx.sampleRate;X.noise=ctx.createBuffer(1,n,ctx.sampleRate);const a=X.noise.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;}return X.noise;}

/* ---------- waveforms (PeriodicWave from harmonic amplitudes; normalised by WebAudio to peak 1) ---------- */
const WAVEDEF={
  p12:{pulse:.125},p25:{pulse:.25},p33:{pulse:.33},p50:{pulse:.5},
  soft:{h:n=>n%2?1/Math.pow(n,1.7):.08/Math.pow(n,2),N:24},          // filtered square: warm lead
  bass:{h:[1,.55,.3,.18,.1,.06,.03]},                                   // fingered bass
  flute:{h:[1,.28,.1,.04,.02]},
  organ:{h:[1,.75,.45,.55,0,.3,0,.25,0,0,0,.1]},
  choir:{h:[1,.55,.6,.35,.42,.22,.15,.12,.08,.05]},
  harp:{h:[1,.5,.33,.18,.12,.07,.05,.03]},
  saw:{h:n=>1/n,N:28},
  reed:{h:[.4,1,.5,.7,.3,.45,.2,.25,.1,.12]},                           // accordion / oboe-ish
  brassw:{h:n=>Math.pow(.82,n-1),N:18},
};
const RAW={square:'p50',triangle:'triangle',sawtooth:'sawtooth',sine:'sine'};
function waveOf(X,key){
  if(X.waves[key])return X.waves[key];
  const d=WAVEDEF[key];if(!d)return null;
  const N=d.N||(d.h&&d.h.length)||32,re=new Float32Array(N+1),im=new Float32Array(N+1);
  for(let n=1;n<=N;n++){
    if(d.pulse){re[n]=(2/(n*Math.PI))*Math.sin(n*Math.PI*d.pulse);}
    else im[n]=typeof d.h==='function'?d.h(n):(d.h[n-1]||0);
  }
  return X.waves[key]=X.ctx.createPeriodicWave(re,im);
}
/* RMS of a (peak-normalised) wave, used to keep the legacy `v` loudness meaning across instruments */
const RMSC={};
function waveRms(key){
  if(key==='triangle'||key==='sawtooth')return .577;if(key==='sine')return .707;
  if(RMSC[key])return RMSC[key];const d=WAVEDEF[key];if(!d)return .7;
  const N=d.N||(d.h&&d.h.length)||32,amp=[];for(let n=1;n<=N;n++)amp[n]=d.pulse?(2/(n*Math.PI))*Math.sin(n*Math.PI*d.pulse):(typeof d.h==='function'?d.h(n):(d.h[n-1]||0));
  let pk=0,ss=0;const S=1024;for(let i=0;i<S;i++){let y=0;const ph=2*Math.PI*i/S;for(let n=1;n<=N;n++)y+=d.pulse?amp[n]*Math.cos(n*ph):amp[n]*Math.sin(n*ph);pk=Math.max(pk,Math.abs(y));ss+=y*y;}
  return RMSC[key]=Math.sqrt(ss/S)/(pk||1);
}
const LEGACY_RMS={square:1,triangle:.577,sawtooth:.577,sine:.707,noise:1};

/* ================================================================================================
   Instruments.  a/d/s/r = attack s, decay s, sustain level, release s · gate = played fraction of the note length
   wave = WAVEDEF key or basic type · det = detune list (cents, one oscillator each) · lp = lowpass {f, q, env (x f at
   onset), dec (s), key (tracking 0..1)} · fm = {ratio, index, dec, sus} · vib = {rate, depth (cents), delay}
   fx = echo/reverb send · g = loudness trim · pan = default stereo position · role = layout hint
   ================================================================================================ */
const INST={
  lead:     {wave:'soft',a:.012,d:.25,s:.72,r:.1,vib:{rate:5.3,depth:16,delay:.22},fx:.45,g:1,role:'lead'},
  square:   {wave:'p50',a:.004,d:.18,s:.62,r:.06,vib:{rate:5.5,depth:12,delay:.25},fx:.35,g:.9,role:'lead'},
  pulse:    {wave:'p25',a:.004,d:.16,s:.6,r:.06,vib:{rate:5.5,depth:12,delay:.25},fx:.35,g:.95,role:'lead'},
  pulse12:  {wave:'p12',a:.003,d:.14,s:.55,r:.05,vib:{rate:5.8,depth:10,delay:.25},fx:.3,g:1,role:'lead'},
  arp:      {wave:'p25',a:.003,d:.1,s:.3,r:.05,gate:.85,fx:.5,g:1.15,role:'arp'},
  pluck:    {wave:'p33',a:.002,d:.14,s:0,r:.06,lp:{f:2400,env:2.5,dec:.08},fx:.5,g:1.6,role:'arp'},
  flute:    {wave:'flute',a:.05,d:.2,s:.82,r:.12,vib:{rate:5,depth:20,delay:.28},fx:.5,g:1,role:'lead'},
  ocarina:  {wave:'sine',a:.03,d:.2,s:.85,r:.1,vib:{rate:5.2,depth:14,delay:.2},fx:.5,g:1,role:'lead'},
  musicbox: {wave:'sine',fm:{ratio:4,index:1.3,dec:.14},a:.002,d:.9,s:0,r:.5,gate:1,fx:.6,g:1.5,role:'arp'},
  bell:     {wave:'sine',fm:{ratio:3.5,index:2.6,dec:.45},a:.002,d:1.3,s:0,r:.7,gate:1,fx:.65,g:1.5,role:'arp'},
  celesta:  {wave:'sine',fm:{ratio:4,index:.9,dec:.25},a:.002,d:.7,s:0,r:.35,gate:1,fx:.6,g:1.5,role:'arp'},
  glock:    {wave:'sine',fm:{ratio:5.4,index:1.2,dec:.1},a:.001,d:.6,s:0,r:.3,gate:1,fx:.55,g:1.4,role:'arp'},
  xylo:     {wave:'sine',fm:{ratio:4,index:1.8,dec:.04},a:.001,d:.28,s:0,r:.1,gate:1,fx:.35,g:1.7,role:'arp'},
  harp:     {wave:'harp',a:.002,d:.7,s:0,r:.35,gate:1,lp:{f:1600,env:3,dec:.12,key:.6},fx:.55,g:1.6,role:'arp'},
  piano:    {wave:'sine',fm:{ratio:1,index:1.6,dec:.35,sus:.25},a:.002,d:1.1,s:.12,r:.3,fx:.45,g:1.4,role:'lead'},
  epiano:   {wave:'sine',fm:{ratio:1,index:.8,dec:.6,sus:.2},a:.003,d:.9,s:.25,r:.35,fx:.5,g:1.2,role:'pad'},
  pizz:     {wave:'saw',a:.002,d:.16,s:0,r:.06,lp:{f:1500,env:2,dec:.06,key:.5},fx:.45,g:2,role:'arp'},
  strings:  {wave:'sawtooth',det:[-9,8],lp:{f:2400,q:.6,key:.3},a:.14,d:.4,s:.85,r:.35,gate:1,vib:{rate:5.4,depth:9,delay:.1},fx:.6,g:1.15,role:'pad'},
  tremolo:  {wave:'sawtooth',det:[-7,7],lp:{f:2000,q:.6,key:.3},a:.012,d:.1,s:.8,r:.06,fx:.55,g:1.2,role:'pad'},
  pad:      {wave:'sawtooth',det:[-12,0,11],lp:{f:1400,q:.5,key:.3},a:.35,d:.5,s:.9,r:.6,gate:1,fx:.7,g:1.35,role:'pad'},
  choir:    {wave:'choir',det:[-8,7],lp:{f:2600,q:.5},a:.22,d:.4,s:.9,r:.45,gate:1,vib:{rate:4.8,depth:12,delay:.15},fx:.7,g:1.05,role:'pad'},
  organ:    {wave:'organ',a:.008,d:.08,s:.95,r:.07,vib:{rate:6.5,depth:6},fx:.45,g:.95,role:'pad'},
  brass:    {wave:'brassw',det:[-5,5],lp:{f:1100,q:1.1,env:2.6,dec:.18,key:.5},a:.03,d:.25,s:.78,r:.1,scoop:40,vib:{rate:5.4,depth:12,delay:.3},fx:.4,g:1.2,role:'lead'},
  horn:     {wave:'brassw',lp:{f:700,q:.8,env:1.8,dec:.25,key:.4},a:.06,d:.3,s:.85,r:.15,vib:{rate:5,depth:8,delay:.35},fx:.55,g:1.25,role:'pad'},
  reed:     {wave:'reed',det:[-6,6],a:.025,d:.15,s:.85,r:.07,vib:{rate:6,depth:10,delay:.15},fx:.4,g:.95,role:'lead'},
  guitar:   {wave:'saw',lp:{f:1800,q:1.5,env:2.2,dec:.12,key:.4},a:.002,d:.35,s:.35,r:.08,fx:.4,g:1.3,role:'arp'},
  tribass:  {wave:'triangle',a:.004,d:.2,s:.85,r:.04,fx:.06,g:1,role:'bass'},
  bass:     {wave:'bass',a:.003,d:.3,s:.55,r:.05,lp:{f:900,env:2,dec:.08,key:.5},fx:.06,g:1.25,role:'bass'},
  slapbass: {wave:'saw',lp:{f:600,q:2,env:4,dec:.06,key:.5},a:.002,d:.22,s:.35,r:.04,fx:.06,g:1.6,role:'bass'},
  cello:    {wave:'sawtooth',det:[-5,5],lp:{f:900,q:.7,key:.5},a:.06,d:.3,s:.85,r:.15,vib:{rate:5,depth:12,delay:.2},fx:.45,g:1.25,role:'bass'},
  tuba:     {wave:'brassw',lp:{f:500,q:.7,env:1.6,dec:.1,key:.5},a:.02,d:.2,s:.7,r:.06,fx:.15,g:1.35,role:'bass'},
  timpani:  {wave:'sine',a:.002,d:.6,s:0,r:.2,gate:1,pitchDrop:.06,fx:.4,g:1.3,role:'bass'},
  drums:    {drums:true,fx:.18,role:'drums'},
  raw:      {raw:true,role:'lead'},
  noise:    {raw:true,role:'drums'},
};
/* default instrument for a legacy channel (no `inst`), chosen from wave, volume and register */
function defaultInst(c){
  if(c.w==='noise')return'drums';
  const ns=c.n.filter(x=>x.f);const avg=ns.length?ns.reduce((a,x)=>a+midiOf(x.n),0)/ns.length:60;
  const short=ns.length?ns.reduce((a,x)=>a+x.d,0)/ns.length<1.2:false;
  switch(c.w){
    case'triangle':return avg<52?'tribass':'flute';
    case'sine':return avg>=76?'musicbox':avg<52?'tribass':'ocarina';
    case'sawtooth':return avg<52?'cello':short?'tremolo':'brass';
    case'square':default:return avg<52?'bass':(c.v<.035||short)?'arp':'lead';
  }
}
function resolveInst(c){
  let id=c.inst;if(c.n==null)c.n=seq(c.s);
  if(!id||!INST[id])id=defaultInst(c);
  let P=INST[id];
  if(P.raw&&c.w!=='noise')P={...P,wave:RAW[c.w]||'p50'};
  return{id,P};
}
const DRUMMAP={C3:'k',D6:'s',C8:'h',G7:'o',G4:'t',A7:'c',E7:'r'};

/* ================================================================================================
   Synth song player
   ================================================================================================ */
function compile(s){if(!s._c){(s.ch||[]).forEach(c=>{c.n=seq(c.s);c._len=c.n.reduce((a,x)=>a+x.d,0);});s._c=true;}return s;}
function songEcho(s){
  const u=60/(s.bpm||120)/2,e=s.echo||{};
  return{time:e.time||Math.min(.26,Math.max(.11,u*.75)),fb:e.fb!=null?e.fb:.3,wet:e.wet!=null?e.wet:.22,rev:e.rev!=null?e.rev:.16};
}
function SynthPlayer(X,name,s,t0,opt){
  compile(s);const ctx=X.ctx;
  this.X=X;this.kind='synth';this.name=name;this.s=s;this.builtin=!!(opt&&opt.builtin);
  this.out=ctx.createGain();this.out.gain.setValueAtTime(0,t0);this.out.gain.linearRampToValueAtTime(1,t0+.03);
  this.fx=ctx.createGain();this.fx.gain.setValueAtTime(1,t0);
  this.out.connect(X.MUS);this.fx.connect(X.fxIn);
  const e=songEcho(s);const n=ctx.currentTime;
  try{X.dl.delayTime.setTargetAtTime(e.time,n,.02);X.fb.gain.setTargetAtTime(e.fb,n,.05);X.ewet.gain.setTargetAtTime(e.wet,n,.05);if(X.rwet)X.rwet.gain.setTargetAtTime(e.rev,n,.05);}catch(err){}
  const roles={};
  this.chs=(s.ch||[]).map((c,i)=>{
    const {id,P}=resolveInst(c);const role=P.role||'lead';roles[role]=(roles[role]||0)+1;
    const ch={c,P,id,i:0,t:t0,done:!c._len};
    let pan=c.pan;if(pan==null){const k=roles[role];pan=role==='arp'?(k%2?.32:-.32):role==='pad'?(k%2?-.28:.28):role==='lead'?(k>1?(k%2?.22:-.22):.04):0;}
    ch.dest=ctx.createGain();
    if(ctx.createStereoPanner){ch.pan=ctx.createStereoPanner();ch.pan.pan.value=Math.max(-1,Math.min(1,pan));ch.dest.connect(ch.pan);ch.pan.connect(this.out);}
    else ch.dest.connect(this.out);
    const send=(P.fx!=null?P.fx:.3)*(c.fx!=null?c.fx:1);
    if(send>0){ch.send=ctx.createGain();ch.send.gain.value=send;ch.dest.connect(ch.send);ch.send.connect(this.fx);}
    if(P.vib&&!P.drums){ch.lfo=ctx.createOscillator();ch.lfo.frequency.value=P.vib.rate;ch.lfoG=ctx.createGain();ch.lfoG.gain.value=P.vib.depth;ch.lfo.connect(ch.lfoG);ch.lfo.start(t0);}
    // loudness: keep the meaning of the legacy `v` (RMS of the legacy wave at that peak)
    if(!P.drums){const w=P.raw?(RAW[c.w]||'p50'):P.wave;const nv=P.det?Math.sqrt(P.det.length):1;
      ch.amp=(c.v||0)*(LEGACY_RMS[c.w]||.8)/waveRms(w==='p50'?'p50':w)/nv*(P.g||1);
      if(P.raw)ch.amp=(c.v||0);}
    else ch.amp=c.v||0;
    return ch;});
}
SynthPlayer.prototype.tick=function(until,live){
  const X=this.X,s=this.s,u=60/(s.bpm||120)/2/rate,n=X.ctx.currentTime;
  for(const ch of this.chs){
    if(ch.done)continue;if(live&&ch.t<n-.3)ch.t=n+.02;
    let guard=0;const L=ch.c.n;
    while(ch.t<until&&guard++<512){
      if(ch.i>=L.length){if(s.loop===false){ch.done=true;break;}ch.i=0;}
      const no=L[ch.i++],d=no.d*u;
      if(no.f&&ch.amp>0)voice(X,ch,no,ch.t,d);
      ch.t+=d;
    }
  }
  if(s.loop===false&&this.chs.every(c=>c.done))this.ended=true;
};
SynthPlayer.prototype.fadeOut=function(sec){
  const ctx=this.X.ctx,n=ctx.currentTime;this.dead=true;sec=Math.max(.02,sec||.2);
  for(const g of [this.out.gain,this.fx.gain]){try{g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(0,n+sec);}catch(e){}}
  const end=n+sec+.05;
  for(const ch of this.chs)if(ch.lfo)try{ch.lfo.stop(end+1.5);}catch(e){}
  setTimeout(()=>{try{this.out.disconnect();this.fx.disconnect();for(const ch of this.chs){ch.dest.disconnect();if(ch.pan)ch.pan.disconnect();if(ch.send)ch.send.disconnect();if(ch.lfoG)ch.lfoG.disconnect();}}catch(e){}},(sec+2)*1000);
};
SynthPlayer.prototype.setRate=function(){};

/* one note: oscillator(s) [+FM] [+lowpass] -> envelope gain -> channel */
function voice(X,ch,no,t,dur){
  const P=ch.P,ctx=X.ctx;
  if(P.drums)return drum(X,ch,no,t,dur);
  if(P.raw&&ch.c.w==='noise')return rawNoise(X,ch.dest,Math.min(dur,.12),ch.amp*3,no.f*rate,t);
  const f=no.f*rate,peak=ch.amp;
  const gate=P.gate!=null?P.gate:.94,a=P.raw?.006:P.a,dd=P.raw?dur*.6:P.d,sl=P.raw?.5:P.s,r=P.raw?.03:P.r;
  const off=t+Math.max(a+.005,dur*gate),stopAt=off+r*1.4+.02;
  const g=ctx.createGain();
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);
  if(sl<1)g.gain.setTargetAtTime(peak*sl,t+a,Math.max(.005,dd/3));
  g.gain.setTargetAtTime(0,off,Math.max(.004,r/4.5));
  let node=g;
  if(P.lp){const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.Q.value=P.lp.q||.7;
    const base=Math.min(16000,P.lp.f*Math.pow(f/440,P.lp.key||0));
    if(P.lp.env){fl.frequency.setValueAtTime(Math.min(18000,base*P.lp.env),t);fl.frequency.setTargetAtTime(base,t+.002,P.lp.dec||.1);}else fl.frequency.value=base;
    fl.connect(g);node=fl;}
  g.connect(ch.dest);
  const wv=P.raw?(RAW[ch.c.w]||'p50'):P.wave;const pw=waveOf(X,wv);
  const dets=P.det||[0];const oscs=[];let vg=null;
  if(ch.lfoG&&P.vib){vg=ctx.createGain();if(P.vib.delay){vg.gain.setValueAtTime(0,t);vg.gain.setValueAtTime(0,t+P.vib.delay);vg.gain.linearRampToValueAtTime(1,t+P.vib.delay+.25);}else vg.gain.value=1;ch.lfoG.connect(vg);}
  for(const dt of dets){
    const o=ctx.createOscillator();
    if(pw)o.setPeriodicWave(pw);else o.type=wv;
    o.frequency.setValueAtTime(f,t);
    if(P.pitchDrop)o.frequency.setTargetAtTime(f*.94,t,P.pitchDrop);
    if(P.scoop){o.detune.setValueAtTime(dt-P.scoop,t);o.detune.linearRampToValueAtTime(dt,t+.06);}else o.detune.value=dt;
    if(vg)vg.connect(o.detune);
    o.connect(node);oscs.push(o);
  }
  let mod=null;
  if(P.fm){mod=ctx.createOscillator();mod.frequency.value=f*P.fm.ratio;const mg=ctx.createGain();const I=f*P.fm.ratio*P.fm.index;
    mg.gain.setValueAtTime(I,t);mg.gain.setTargetAtTime(I*(P.fm.sus||0),t,P.fm.dec);mod.connect(mg);for(const o of oscs)mg.connect(o.frequency);mod.start(t);mod.stop(stopAt);mod._mg=mg;}
  X.voices++;
  const last=oscs[oscs.length-1];
  last.onended=()=>{X.voices--;try{g.disconnect();if(node!==g)node.disconnect();if(vg){ch.lfoG.disconnect(vg);vg.disconnect();}if(mod){mod._mg.disconnect();mod.disconnect();}for(const o of oscs)o.disconnect();}catch(e){}};
  for(const o of oscs){o.start(t);o.stop(stopAt);}
}
/* drums */
function drum(X,ch,no,t){
  const ctx=X.ctx,v=ch.amp,f=no.f;
  let k=DRUMMAP[no.n];if(!k)k=f<1100?'k':f<2500?'s':'h';
  const dest=ch.dest,nodes=[];
  const env=(peak,dec,at)=>{const g=ctx.createGain();g.gain.setValueAtTime(0,at||t);g.gain.linearRampToValueAtTime(peak,(at||t)+.002);g.gain.setTargetAtTime(0,(at||t)+.003,dec);g.connect(dest);nodes.push(g);return g;};
  const nz=(dur,filt,peak,dec,q)=>{const s=ctx.createBufferSource();s.buffer=noiseBuf(X);const fl=ctx.createBiquadFilter();fl.type=filt[0];fl.frequency.value=filt[1];fl.Q.value=q||.7;
    const g=env(peak,dec);s.connect(fl);fl.connect(g);nodes.push(fl,s);s.start(t,Math.random()*.3);s.stop(t+dur);return s;};
  const tone=(f0,f1,sweep,peak,dec,dur,type)=>{const o=ctx.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+sweep);
    const g=env(peak,dec);o.connect(g);nodes.push(o);o.start(t);o.stop(t+dur);return o;};
  let src;
  switch(k){
    case'k':src=tone(150,46,.09,v*11,.11,.45);nz(.02,['lowpass',3000],v*2.5,.006);break;
    case's':src=nz(.25,['highpass',1400],v*6,.06);nz(.2,['bandpass',3200],v*3,.045,1.2);tone(220,165,.06,v*5,.045,.2,'triangle');break;
    case'h':src=nz(.07,['highpass',7500],v*4.2,.016);break;
    case'o':src=nz(.4,['highpass',6800],v*3.4,.11);break;
    case'c':src=nz(1.6,['highpass',4200],v*3.4,.42);nz(.5,['bandpass',6000],v*1.5,.12,.8);break;
    case't':{const tf=Math.max(70,Math.min(400,f*.4));src=tone(tf*1.6,tf,.12,v*9,.13,.5);nz(.05,['bandpass',tf*4],v*1.5,.02);break;}
    case'r':src=nz(.06,['bandpass',2200],v*7,.018,2.5);tone(820,760,.02,v*3,.015,.06,'triangle');break;
  }
  if(!src)return;X.voices++;
  src.onended=()=>{X.voices--;for(const n of nodes)try{n.disconnect();}catch(e){}};
}
function rawNoise(X,dest,d,v,freq,t){
  const ctx=X.ctx;const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=noiseBuf(X);f.type='bandpass';f.frequency.value=freq||1200;f.Q.value=.8;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(1e-4,t+d);
  s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*.4);s.stop(t+d+.02);
  s.onended=()=>{try{g.disconnect();f.disconnect();}catch(e){}};
}

/* ================================================================================================
   File tracks
   ================================================================================================ */
const USER={};            // id -> {blob, name, size, stamp}
const BAD=new Set();      // keys that failed to load (fall back to synth)
let manifest=null,manifestP=null,folderCache=null,folderCacheN=-1;
const PROBE={};           // id -> url|null
const LOSSY=/\.(mp3|ogg|oga|opus|m4a|aac|webm)$/i;
const EXTS=['ogg','mp3','m4a','wav'];
function musicDir(){const d=D.config&&D.config.musicFolder;return typeof d==='string'?d.replace(/\/?$/,'/'):'music/';}
function canFetch(){return /^https?:$/.test(location.protocol)&&!(D.config&&D.config.musicFolder===false);}
function localHost(){const h=location.hostname;return h==='localhost'||/^127\./.test(h)||/^\[?::1\]?$/.test(h)||/\.local$/.test(h)||/^(10|192\.168)\./.test(h)||/^172\.(1[6-9]|2\d|3[01])\./.test(h);}
function loadManifest(){
  if(manifestP)return manifestP;
  if(!canFetch()){manifest={};return manifestP=Promise.resolve(manifest);}
  const dir=musicDir();
  manifestP=fetch(dir+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(async m=>{
    manifest=m&&typeof m==='object'?m:{};
    if(manifest.scan&&localHost()){ // directory listing (python http.server & most dev servers)
      try{const r=await fetch(dir,{cache:'no-cache'});if(r.ok){const html=await r.text();const names=[...html.matchAll(/href="([^"?#]+\.(?:ogg|oga|opus|mp3|m4a|aac|wav|flac|webm))"/gi)].map(x=>decodeURIComponent(x[1]).split('/').pop());
        manifest._scanned=[...new Set(names)];}}catch(e){}
    }
    folderCache=null;return manifest;});
  return manifestP;
}
/* filename -> song id matcher (shared with the music settings screen) */
function normName(s){return String(s||'').replace(/\.[a-z0-9]{2,5}$/i,'').normalize('NFKC').toLowerCase().trim();}
function matchFile(fname){
  const ids=Object.keys(D.songs);const base=normName(fname),flat=base.replace(/[\s\-.]+/g,'_');
  if(D.songs[base])return base;if(D.songs[flat])return flat;
  let m=/bgm[\s_\-#]*0*(\d{1,3})/i.exec(base);
  if(m){const id='bgm'+String(+m[1]).padStart(2,'0');if(D.songs[id])return id;}
  m=/^0*(\d{1,3})(?:[\s_\-.)]|$)/.exec(base);
  if(m){const id='bgm'+String(+m[1]).padStart(2,'0');if(D.songs[id])return id;}
  const names=D.songNames||{};
  for(const id in names){const n=typeof names[id]==='string'?names[id]:names[id]&&names[id].name;if(n&&normName(n)===base)return id;}
  // longest listed id contained in the name as a whole word (my_field_main_v2 -> field_main)
  const pool=Object.keys(names).length?Object.keys(names):ids;const w='_'+flat+'_';
  let best=null;for(const id of pool){if(id.length<4||!D.songs[id])continue;if(w.includes('_'+id+'_')&&(!best||id.length>best.length))best=id;}
  return best;
}
function folderMap(){
  const n=Object.keys(D.songs).length;
  if(folderCache&&folderCacheN===n)return folderCache;
  const out={},m=manifest||{},dir=musicDir();
  const add=(id,e)=>{if(!id||out[id])return;if(typeof e==='string')e={file:e};if(!e||!e.file)return;out[id]={...e,url:/^([a-z]+:|\/)/i.test(e.file)?e.file:dir+e.file};};
  const f=m.files;
  if(f&&!Array.isArray(f)&&typeof f==='object')for(const id in f)add(id,f[id]);
  for(const name of [...(Array.isArray(f)?f:[]),...(m._scanned||[])])add(matchFile(name),name);
  folderCacheN=n;return folderCache=out;
}
/* all ids naming the same song object (id, alias target, aliases) */
let revIdx=null,revN=-1;
function idsFor(name){
  const n=Object.keys(D.songs).length;
  if(!revIdx||revN!==n){revIdx=new Map();for(const k in D.songs){const o=D.songs[k];if(!o)continue;if(!revIdx.has(o))revIdx.set(o,[]);revIdx.get(o).push(k);}revN=n;}
  const s=D.songs[name]||D.songs[G.resolveAsset?G.resolveAsset('songs',name):name];
  const out=[name];if(s)for(const k of revIdx.get(s)||[])if(!out.includes(k))out.push(k);
  return out;
}
function songDef(name){return D.songs[name]||(G.resolveAsset?D.songs[G.resolveAsset('songs',name)]:null)||null;}
function fileSource(name,s){
  const ids=idsFor(name);
  for(const id of ids){const u=USER[id];if(u){const k='u:'+id+':'+u.stamp;if(!BAD.has(k))return{kind:'user',id,key:k,blob:u.blob,size:u.size,fname:u.name,loop:s?s.loop!==false:true};}}
  if(s&&s.file){const k='d:'+s.file;if(!BAD.has(k))return{kind:'def',key:k,url:s.file,loop:s.loop!==false,ls:s.loopStart,le:s.loopEnd};}
  if(manifest){const fm=folderMap();
    for(const id of ids){const e=fm[id];if(e){const k='f:'+e.url;if(!BAD.has(k))return{kind:'folder',key:k,url:e.url,loop:e.loop!=null?e.loop!==false:s?s.loop!==false:true,ls:e.loopStart,le:e.loopEnd};}}
    if(manifest.probe)for(const id of ids){if(PROBE[id]){const k='f:'+PROBE[id];if(!BAD.has(k))return{kind:'folder',key:k,url:PROBE[id],loop:s?s.loop!==false:true};}}
  }
  return null;
}
async function probe(name){ // opt-in (manifest.probe): HEAD music/<id>.<ext>
  if(!manifest||!manifest.probe)return false;let found=false;
  for(const id of idsFor(name)){if(id in PROBE){if(PROBE[id])found=true;continue;}PROBE[id]=null;
    for(const e of EXTS){const u=musicDir()+id+'.'+e;try{const r=await fetch(u,{method:'HEAD'});if(r.ok){PROBE[id]=u;found=true;break;}}catch(err){}}}
  return found;
}
/* loop tags (LOOPSTART / LOOPLENGTH / LOOPEND in samples, RPG-Maker convention) */
function loopTags(ab){
  try{const u8=new Uint8Array(ab,0,Math.min(ab.byteLength,1<<18));let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));
    const z=s.replace(/\x00/g,'');const ms=/LOOPSTART[^\d]{0,4}(\d+)/i.exec(z);if(!ms)return null;
    const ml=/LOOPLENGTH[^\d]{0,4}(\d+)/i.exec(z),me=/LOOPEND[^\d]{0,4}(\d+)/i.exec(z);
    let sr=44100;const iv=s.indexOf('\x01vorbis');if(iv>=0){const o=iv+12;sr=u8[o]|u8[o+1]<<8|u8[o+2]<<16|u8[o+3]<<24;}
    else if(s.indexOf('OpusHead')>=0)sr=48000;else{const fm=s.indexOf('fmt ');if(fm>=0&&s.slice(0,4)==='RIFF'){const o=fm+12;sr=u8[o]|u8[o+1]<<8|u8[o+2]<<16|u8[o+3]<<24;}}
    if(!(sr>4000&&sr<400000))sr=44100;
    const st=+ms[1]/sr;const en=ml?(+ms[1]+ +ml[1])/sr:me?+me[1]/sr:0;return{ls:st,le:en};}catch(e){return null;}
}
const TRACKS=new Map();   // key -> Promise<{buf,ls,le}|{el:true,url}>
function decode(ctx,ab){return new Promise((res,rej)=>{let done=false;try{const p=ctx.decodeAudioData(ab,b=>{done=true;res(b);},e=>{done=true;rej(e||new Error('decode failed'));});if(p&&p.then)p.then(b=>{if(!done)res(b);},e=>{if(!done)rej(e);});}catch(e){rej(e);}});}
function streamWorthy(size,name){return size>(LOSSY.test(name||'')?5.5e6:6e7);}
function getTrack(src){
  if(TRACKS.has(src.key)){const p=TRACKS.get(src.key);TRACKS.delete(src.key);TRACKS.set(src.key,p);return p;}
  const ctx=AC;let p;
  if(src.kind==='user'){
    if(streamWorthy(src.size,src.fname))p=Promise.resolve({el:true,url:URL.createObjectURL(src.blob),graph:true});
    else p=src.blob.arrayBuffer().then(ab=>{const lt=loopTags(ab);return decode(ctx,ab).then(buf=>({buf,ls:lt&&lt.ls,le:lt&&lt.le}));});
  }else{
    p=fetch(src.url).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);const len=+r.headers.get('content-length')||0;
        if(streamWorthy(len,src.url))return{el:true,url:src.url,graph:true};
        return r.arrayBuffer().then(ab=>{const lt=loopTags(ab);return decode(ctx,ab).then(buf=>({buf,ls:lt&&lt.ls,le:lt&&lt.le}));});},
      e=>{if(location.protocol==='file:')return{el:true,url:src.url,graph:false};throw e;});
  }
  TRACKS.set(src.key,p);
  // keep at most 3 decoded tracks in memory
  while(TRACKS.size>3){const k=TRACKS.keys().next().value;TRACKS.delete(k);}
  p.catch(()=>TRACKS.delete(src.key));
  return p;
}
function FilePlayer(X,name,tr,src,fade,opt){
  const ctx=X.ctx,n=ctx.currentTime;this.X=X;this.kind='file';this.name=name;this.src=src;this.builtin=false;this.preview=!!(opt&&opt.preview);
  this.out=ctx.createGain();this.out.gain.setValueAtTime(0,n);this.out.gain.linearRampToValueAtTime(1,n+Math.max(.02,fade));this.out.connect(X.MUS);
  if(tr.buf){
    const b=tr.buf,s=ctx.createBufferSource();s.buffer=b;s.loop=!!src.loop;
    let ls=src.ls!=null?+src.ls:tr.ls||0,le=src.le!=null?+src.le:tr.le||0;
    if(!(le>ls))le=b.duration;if(!(ls>=0&&ls<le))ls=0;
    if(s.loop){s.loopStart=ls;s.loopEnd=le;}
    s.playbackRate.value=rate;s.connect(this.out);s.start(n+.01);this.node=s;
    s.onended=()=>{if(!this.dead)this.ended=true;};
  }else{
    const el=new Audio();el.src=tr.url;el.loop=!!src.loop;el.preload='auto';el.crossOrigin=null;
    try{el.preservesPitch=false;el.mozPreservesPitch=false;el.webkitPreservesPitch=false;}catch(e){}
    el.playbackRate=rate;this.el=el;
    if(tr.graph){try{this.me=ctx.createMediaElementSource(el);this.me.connect(this.out);}catch(e){this.me=null;}}
    if(!this.me){this.direct=true;this.elVol(0);this._fadeEl(1,fade);}
    el.addEventListener('ended',()=>{if(!this.dead)this.ended=true;});
    const pr=el.play();if(pr&&pr.catch)pr.catch(()=>{});
  }
}
FilePlayer.prototype.elVol=function(k){this._k=k;if(this.el&&this.direct)this.el.volume=Math.max(0,Math.min(1,k*(masterOn()?volCurve(vols.bgm):0)));};
FilePlayer.prototype._fadeEl=function(to,sec){const from=this._k||0,t0=performance.now();clearInterval(this._fi);
  this._fi=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/1000/Math.max(.02,sec));this.elVol(from+(to-from)*k);if(k>=1){clearInterval(this._fi);if(to===0&&this.dead)this._kill();}},30);};
FilePlayer.prototype.tick=function(){};
FilePlayer.prototype.setRate=function(r){try{if(this.node)this.node.playbackRate.setTargetAtTime(r,this.X.ctx.currentTime,.02);if(this.el)this.el.playbackRate=Math.max(.25,Math.min(4,r));}catch(e){}};
FilePlayer.prototype._kill=function(){try{if(this.node)this.node.stop();}catch(e){}try{if(this.el){this.el.pause();this.el.removeAttribute('src');this.el.load();}}catch(e){}try{this.out.disconnect();if(this.me)this.me.disconnect();}catch(e){}};
FilePlayer.prototype.fadeOut=function(sec){
  const ctx=this.X.ctx,n=ctx.currentTime;this.dead=true;sec=Math.max(.02,sec||.3);
  try{const g=this.out.gain;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(0,n+sec);}catch(e){}
  if(this.direct)this._fadeEl(0,sec);
  else{try{if(this.node)this.node.stop(n+sec+.05);}catch(e){}setTimeout(()=>this._kill(),(sec+.3)*1000);}
};

/* ================================================================================================
   Live engine
   ================================================================================================ */
let AC=null,X=null,cur=null,want=null,wantOpt=null,pending=null,token=0,rate=1,ready=false;
const now=()=>AC?AC.currentTime:0;
function applyVolume(){
  if(!X)return;const n=AC.currentTime;
  X.MASTER.gain.setTargetAtTime(masterOn()?MASTER_BASE:0,n,.02);
  X.MUS.gain.setTargetAtTime(volCurve(vols.bgm),n,.02);X.SFX.gain.setTargetAtTime(volCurve(vols.se),n,.02);
  if(cur&&cur.direct)cur.elVol(cur._k==null?1:cur._k);
}
function init(){
  if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return;}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();X=buildGraph(AC);}catch(e){AC=null;X=null;return;}
  applyVolume();
  const go=()=>{if(ready)return;ready=true;if(want)play(want,true,wantOpt);};
  loadManifest().then(go,go);setTimeout(go,1500);
}
function switchTo(p,fadeOld){
  if(cur&&cur!==p)cur.fadeOut(fadeOld);
  cur=p;
}
function play(name,force,opt){
  opt=opt||{};
  if(!name){stop();return;}
  const same=want===name&&!!(wantOpt&&wantOpt.builtin)===!!opt.builtin;
  want=name;wantOpt=opt;
  if(!AC||!ready)return;
  if(!force&&same&&((cur&&cur.name===name&&!cur.dead)||pending===name))return;
  const s=songDef(name);
  const my=++token;pending=null;
  const src=opt.builtin?null:fileSource(name,s);
  const synth=()=>{
    if(s&&s.ch&&s.ch.length){const fileOld=cur&&cur.kind==='file';switchTo(new SynthPlayer(X,name,s,AC.currentTime+.06,opt),opt.fade!=null?opt.fade:fileOld?.6:.18);}
    else{switchTo(null,opt.fade!=null?opt.fade:.4);}
  };
  if(src){
    pending=name;
    getTrack(src).then(tr=>{if(my!==token)return;pending=null;switchTo(new FilePlayer(X,name,tr,src,opt.fade!=null?opt.fade:(cur?.7:.05),opt),opt.fade!=null?opt.fade:.7);},
      e=>{if(my!==token)return;pending=null;BAD.add(src.key);if(G.audio.onFileError)try{G.audio.onFileError(name,src,e);}catch(_){}
        synth();});
    return;
  }
  if(!opt.builtin&&manifest&&manifest.probe&&!idsFor(name).every(id=>id in PROBE)){
    pending=name;probe(name).then(f=>{if(my!==token)return;pending=null;if(f)play(name,true,opt);else synth();});return;
  }
  synth();
}
function stop(fade){want=null;wantOpt=null;token++;pending=null;if(cur){cur.fadeOut(fade!=null?fade:cur.kind==='file'?.35:.08);cur=null;}}
setInterval(()=>{
  if(!AC||!cur||cur.kind!=='synth')return;
  const la=document.hidden?1.6:.22;
  cur.tick(AC.currentTime+la,true);
  if(cur.ended){/* non-looping song finished: keep `want` (same semantics as before) */}
},25);
/* playback rate (tape-speed effect: tempo and pitch together). 1 = normal; content may tween it, e.g. 1 -> .5 */
function setRate(r){rate=Math.max(.1,+r||1);if(cur)cur.setRate(rate);}

/* ---------- sound effects (dry chip voices; content may add GAME.def.sfx[id]=function(api){...}, api={tone,noise,now}) ---------- */
function tone(f,t,d,type,v,slide){
  if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(Math.max(v*.5,1e-4),t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(g);g.connect(X.SFX);o.start(t);o.stop(t+d+.03);o.onended=()=>{try{g.disconnect();}catch(e){}};
}
function noise(d,v,freq,t){if(!AC)return;rawNoise(X,X.SFX,d,v,freq,t||AC.currentTime);}
const SFX={
  cur(){tone(1046,now(),.035,'square',.05)},
  ok(){tone(1318,now(),.05,'square',.06);tone(1760,now()+.05,.06,'square',.05)},
  no(){tone(180,now(),.12,'square',.07)},
  slash(){noise(.12,.35,2400)},
  hit(){noise(.18,.5,700);tone(160,now(),.12,'square',.08,.5)},
  crit(){noise(.25,.6,900);tone(220,now(),.2,'sawtooth',.08,.4)},
  magic(){tone(400,now(),.35,'triangle',.12,4)},
  fire(){noise(.45,.4,500)},
  ice(){for(let i=0;i<5;i++)tone(1800+i*300,now()+i*.04,.08,'square',.03)},
  bolt(){noise(.3,.6,3000);tone(90,now(),.3,'sawtooth',.06,.5)},
  wind(){noise(.6,.25,1800);noise(.5,.2,900,now()+.15)},
  earth(){noise(.5,.6,200);tone(60,now(),.4,'square',.08,.5)},
  water(){for(let i=0;i<6;i++)tone(600+Math.random()*600,now()+i*.05,.06,'sine',.06)},
  holy(){[1046,1318,1568,2093].forEach((f,i)=>tone(f,now()+i*.05,.3,'triangle',.07))},
  dark(){tone(200,now(),.6,'sawtooth',.05,.3);noise(.5,.2,300)},
  heal(){[784,988,1175,1568].forEach((f,i)=>tone(f,now()+i*.06,.18,'triangle',.1))},
  status(){tone(300,now(),.25,'square',.05,.6);tone(250,now()+.1,.25,'square',.04,.6)},
  buff(){[523,784,1046].forEach((f,i)=>tone(f,now()+i*.06,.15,'square',.04))},
  die(){tone(600,now(),.5,'square',.06,.15)},
  steal(){tone(1500,now(),.05,'square',.05);tone(2000,now()+.06,.08,'square',.05)},
  chest(){[523,659,784,1046].forEach((f,i)=>tone(f,now()+i*.07,.12,'square',.05))},
  enc(){[220,330,220,440].forEach((f,i)=>tone(f,now()+i*.05,.08,'square',.06))},
  inn(){[523,659,784,659,880,1046].forEach((f,i)=>tone(f,now()+i*.2,.3,'triangle',.12))},
  save(){[784,1046,1318].forEach((f,i)=>tone(f,now()+i*.08,.2,'triangle',.1))},
  door(){noise(.15,.3,400);tone(120,now(),.1,'square',.05)},
  stairs(){[400,350,300,250].forEach((f,i)=>tone(f,now()+i*.06,.06,'square',.04))},
  buy(){tone(1760,now(),.05,'square',.05);tone(2350,now()+.05,.1,'square',.05)},
  equip(){tone(880,now(),.06,'square',.05);tone(660,now()+.06,.06,'square',.05)},
  levelup(){[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,now()+i*.08,.14,'square',.06))},
  join(){[392,523,659,784].forEach((f,i)=>tone(f,now()+i*.12,.2,'triangle',.12))},
  emote(){tone(1200,now(),.06,'square',.05);tone(1600,now()+.07,.08,'square',.05)},
  quake(){noise(1,.5,120)},
  glitch(){for(let i=0;i<8;i++)tone(100+Math.random()*3000,now()+i*.03,.03,'square',.05)},
  forge(){noise(.08,.6,3500);tone(1800,now(),.2,'triangle',.05);noise(.08,.5,3500,now()+.25)},
  flee(){[600,500,400,300].forEach((f,i)=>tone(f,now()+i*.05,.05,'square',.04))},
  boat(){noise(.4,.15,500)},
  airship(){tone(80,now(),.5,'sawtooth',.06,1.5)},
};
function sfx(id){
  if(!AC||!id)return;
  const f=D.sfx[id]||SFX[id];
  if(typeof f==='function')try{f({tone,noise,now})}catch(e){console.error(e);}
}

/* ---------- offline render (QA / tests): Promise<AudioBuffer> of `sec` seconds of a built-in song ---------- */
function renderOffline(name,o){
  o=o||{};const sec=o.seconds||20,sr=o.sampleRate||44100;
  const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const ctx=new OC(2,Math.ceil(sec*sr),sr);
  const Y=buildGraph(ctx);Y.MASTER.gain.value=MASTER_BASE;Y.MUS.gain.value=volCurve(o.bgm!=null?o.bgm:8);
  const s=songDef(name);if(!s||!s.ch)return Promise.reject(new Error('no synth song '+name));
  const p=new SynthPlayer(Y,name,s,.05,{});const saved=rate;rate=o.rate||1;p.tick(sec,false);rate=saved;
  return ctx.startRendering();
}

G.audio={init,play,stop,sfx,tone,noise,setRate,renderOffline,
  get rate(){return rate;},
  get current(){return want;},
  get muted(){return muted;},
  get ctx(){return AC;},
  toggleMute(){muted=!muted;init();applyVolume();},
  refreshVolume(){applyVolume();},
  /* volumes 0..10 (device-wide, persisted) */
  getVolume(k){return vols[k];},
  setVolume(k,v){if(!(k in vols))return;vols[k]=Math.max(0,Math.min(10,Math.round(+v||0)));G.store.set(VOLKEY,JSON.stringify(vols));applyVolume();},
  /* player-assigned audio files (Blob/File, or null to clear); re-plays the current song when affected */
  setUserTrack(id,blob,meta){
    if(blob)USER[id]={blob,name:(meta&&meta.name)||blob.name||id,size:blob.size||0,stamp:Date.now()+Math.random()};else delete USER[id];
    for(const k of [...TRACKS.keys()])if(k.startsWith('u:'+id+':'))TRACKS.delete(k);
    if(want&&ready&&idsFor(want).includes(id)&&!(wantOpt&&wantOpt.builtin))play(want,true,wantOpt);
  },
  userTracks(){const o={};for(const k in USER)o[k]={name:USER[k].name,size:USER[k].size};return o;},
  /* where a song would play from: {kind:'user'|'def'|'folder'|'synth'|'none', label} */
  sourceOf(id){const s=songDef(id);const src=fileSource(id,s);if(src)return{kind:src.kind,label:src.fname||(src.url||'').split('/').pop()};return{kind:s&&s.ch&&s.ch.length?'synth':'none',label:''};},
  /* what is audible right now */
  nowPlaying(){return cur?{name:cur.name,kind:cur.kind,source:cur.src?cur.src.kind:'synth',preview:!!cur.preview}:null;},
  decodeFile(blob){if(!AC)init();if(!AC)return Promise.reject(new Error('no audio'));return blob.arrayBuffer().then(ab=>decode(AC,ab));},
  matchFile,idsFor,loadManifest,
  get manifest(){return manifest;},
  stats(){return{voices:X?X.voices:0,tracks:TRACKS.size,kind:cur&&cur.kind,ctx:AC&&AC.state};},
  INST,SFX};
G.sfx=sfx;

/* ---------- built-in songs (original compositions). Content may override or add more. ---------- */
const S={
  title:{bpm:84,loop:true,ch:[
    {w:'triangle',inst:'flute',v:.16,s:'E5:3 D5:1 C5:2 G4:2 | A4:4 E5:4 | F5:3 E5:1 D5:2 C5:2 | D5:6 G4:2 | E5:3 D5:1 C5:2 E5:2 | A5:4 G5:4 | F5:2 E5:2 D5:2 B4:2 | C5:8'},
    {w:'square',inst:'harp',v:.025,s:'C4:1 E4:1 G4:1 E4:1 C4:1 E4:1 G4:1 E4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 F3:1 A3:1 C4:1 A3:1 F3:1 A3:1 C4:1 A3:1 G3:1 B3:1 D4:1 B3:1 G3:1 B3:1 D4:1 B3:1 C4:1 E4:1 G4:1 E4:1 C4:1 E4:1 G4:1 E4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 F3:1 A3:1 C4:1 A3:1 G3:1 B3:1 D4:1 B3:1 C4:1 E4:1 G4:1 E4:1 C4:4'},
    {w:'triangle',inst:'strings',v:.08,s:'C4:8 A3:8 F3:8 G3:8 C4:8 A3:8 F3:4 G3:4 C4:8'},
    {w:'triangle',inst:'tribass',v:.12,s:'C3:8 A2:8 F2:8 G2:8 C3:8 A2:8 F2:4 G2:4 C3:8'}]},
  field:{bpm:116,loop:true,ch:[
    {w:'square',inst:'lead',v:.06,s:'E5:2 G5:2 C6:3 B5:1 | A5:2 G5:2 E5:4 | F5:2 A5:2 G5:2 E5:2 | D5:6 R:2 | E5:2 G5:2 C6:3 D6:1 | E6:2 D6:2 C6:4 | A5:2 B5:2 C6:2 D6:2 | C6:6 R:2'},
    {w:'triangle',inst:'bass',v:.17,s:'C3:2 G3:2 C4:2 G3:2 | A2:2 E3:2 A3:2 E3:2 | F2:2 C3:2 F3:2 C3:2 | G2:2 D3:2 G3:2 D3:2 | C3:2 G3:2 C4:2 G3:2 | A2:2 E3:2 A3:2 E3:2 | F2:2 C3:2 G2:2 D3:2 | C3:2 G3:2 C4:2 R:2'},
    {w:'square',inst:'arp',v:.025,s:'R:1 E4:1 G4:1 E4:1 R:1 E4:1 G4:1 E4:1 R:1 C4:1 E4:1 C4:1 R:1 C4:1 E4:1 C4:1 R:1 A3:1 C4:1 A3:1 R:1 A3:1 C4:1 A3:1 R:1 B3:1 D4:1 B3:1 R:1 B3:1 D4:1 B3:1 R:1 E4:1 G4:1 E4:1 R:1 E4:1 G4:1 E4:1 R:1 C4:1 E4:1 C4:1 R:1 C4:1 E4:1 C4:1 R:1 A3:1 C4:1 A3:1 R:1 B3:1 D4:1 B3:1 R:1 E4:1 G4:1 E4:1 R:4'}]},
  town:{bpm:96,loop:true,ch:[
    {w:'triangle',inst:'flute',v:.15,s:'A4:2 C5:2 F5:4 | E5:2 D5:2 C5:4 | D5:2 E5:2 F5:2 G5:2 | A5:6 R:2 | A#5:2 A5:2 G5:2 F5:2 | G5:2 F5:2 E5:4 | D5:2 C5:2 A#4:2 E5:2 | F5:6 R:2'},
    {w:'square',inst:'pizz',v:.03,s:'F3:2 A3:2 C4:2 A3:2 | C3:2 E3:2 G3:2 E3:2 | A#2:2 D3:2 F3:2 D3:2 | F3:2 A3:2 C4:2 A3:2 | A#2:2 D3:2 F3:2 D3:2 | C3:2 E3:2 G3:2 E3:2 | A#2:2 D3:2 C3:2 E3:2 | F3:2 A3:2 F3:4'}]},
  cave:{bpm:72,loop:true,ch:[
    {w:'triangle',inst:'tribass',v:.17,s:'E2:4 B2:4 | C3:4 B2:4 | A2:4 E2:4 | B1:4 D#2:4'},
    {w:'square',inst:'pulse12',v:.035,s:'R:4 E4:2 G4:2 | F#4:6 R:2 | R:2 E4:2 G4:2 B4:2 | A4:4 F#4:4 | R:4 B4:2 C5:2 | B4:6 R:2 | A4:2 G4:2 F#4:2 E4:2 | D#4:8'}]},
  battle:{bpm:168,loop:true,ch:[
    {w:'square',inst:'brass',v:.055,s:'A4:2 C5:2 E5:2 A5:2 | G5:3 F5:1 E5:2 D5:2 | C5:2 D5:2 E5:2 F5:2 | E5:6 G#4:2 | A5:2 G5:2 E5:2 A5:2 | B5:3 A5:1 G5:2 E5:2 | F5:2 E5:2 D5:2 C5:2 | B4:2 C5:2 D5:2 E5:2'},
    {w:'triangle',inst:'bass',v:.18,s:'A2:1 A2:1 A3:1 A2:1 A2:1 A2:1 A3:1 A2:1 G2:1 G2:1 G3:1 G2:1 G2:1 G2:1 G3:1 G2:1 F2:1 F2:1 F3:1 F2:1 F2:1 F2:1 F3:1 F2:1 E2:1 E2:1 E3:1 E2:1 G#2:1 G#2:1 G#3:1 G#2:1 A2:1 A2:1 A3:1 A2:1 A2:1 A2:1 A3:1 A2:1 G2:1 G2:1 G3:1 G2:1 G2:1 G2:1 G3:1 G2:1 F2:1 F2:1 F3:1 F2:1 F2:1 F2:1 F3:1 F2:1 E2:1 E2:1 E3:1 E2:1 E2:1 E2:1 E3:1 E2:1'},
    {w:'square',inst:'tremolo',v:.022,s:'E4:1 R:1 E4:1 R:1 E4:1 R:1 E4:1 R:1 D4:1 R:1 D4:1 R:1 D4:1 R:1 D4:1 R:1 C4:1 R:1 C4:1 R:1 C4:1 R:1 C4:1 R:1 B3:1 R:1 B3:1 R:1 D4:1 R:1 D4:1 R:1'}]},
  boss:{bpm:150,loop:true,ch:[
    {w:'sawtooth',inst:'organ',v:.035,s:'D5:4 F5:2 A5:2 | A#5:4 A5:2 F5:2 | G5:4 E5:2 C5:2 | A5:6 C#5:2 | D5:2 A5:2 D6:4 | C6:2 A#5:2 A5:4 | G5:2 A5:2 A#5:2 G5:2 | A5:8'},
    {w:'triangle',inst:'bass',v:.2,s:'D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 A1:1 A2:1 A1:1 A2:1 A1:1 A2:1 C#2:1 C#3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 A1:1 A2:1 A1:1 A2:1 A1:1 A2:1 A1:1 A2:1'},
    {w:'square',inst:'arp',v:.025,s:'F4:1 A4:1 D5:1 A4:1 F4:1 A4:1 D5:1 A4:1 F4:1 A#4:1 D5:1 A#4:1 F4:1 A#4:1 D5:1 A#4:1 E4:1 G4:1 C5:1 G4:1 E4:1 G4:1 C5:1 G4:1 E4:1 A4:1 C#5:1 A4:1 E4:1 A4:1 C#5:1 A4:1'}]},
  victory:{bpm:150,loop:false,ch:[
    {w:'square',inst:'brass',v:.07,s:'G4:1 C5:1 E5:1 G5:2 E5:1 G5:1 C6:6 R:2 A5:2 F5:2 G5:2 B5:2 C6:8'},
    {w:'triangle',inst:'bass',v:.18,s:'C3:1 E3:1 G3:1 C4:2 G3:1 C4:1 C3:6 R:2 F2:4 G2:4 C3:8'}]},
  gameover:{bpm:70,loop:false,ch:[
    {w:'triangle',inst:'flute',v:.16,s:'E5:2 D5:2 C5:2 B4:2 A4:4 G#4:4 A4:8'},
    {w:'square',inst:'strings',v:.03,s:'A3:4 F3:4 D3:4 E3:4 A2:8'}]},
  ending:{bpm:88,loop:true,ch:[
    {w:'triangle',inst:'flute',v:.16,s:'C5:2 E5:2 G5:4 | F5:2 E5:2 D5:4 | E5:2 F5:2 G5:2 A5:2 | G5:6 R:2 | A5:2 G5:2 E5:4 | F5:2 E5:2 C5:4 | D5:2 E5:2 F5:2 D5:2 | C5:6 R:2'},
    {w:'square',inst:'harp',v:.025,s:'C4:2 G4:2 E4:2 G4:2 | F3:2 C4:2 A3:2 C4:2 | C4:2 G4:2 E4:2 G4:2 | G3:2 D4:2 B3:2 D4:2 | A3:2 E4:2 C4:2 E4:2 | F3:2 C4:2 A3:2 C4:2 | G3:2 D4:2 B3:2 D4:2 | C4:2 G4:2 C5:4'}]},
  castle:{bpm:92,loop:true,ch:[
    {w:'square',inst:'brass',v:.05,s:'D5:3 A4:1 D5:2 F5:2 | E5:4 C5:4 | A#4:3 C5:1 D5:2 A#4:2 | A4:6 R:2 | D5:3 E5:1 F5:2 G5:2 | A5:4 F5:4 | G5:2 F5:2 E5:2 C#5:2 | D5:6 R:2'},
    {w:'triangle',inst:'tribass',v:.17,s:'D3:4 A2:4 | C3:4 A2:4 | A#2:4 F2:4 | A2:4 E2:4 | D3:4 A2:4 | F2:4 C3:4 | G2:4 A2:4 | D3:4 D2:4'},
    {w:'square',inst:'strings',v:.02,s:'F4:2 A4:2 F4:2 A4:2 | E4:2 G4:2 E4:2 G4:2 | D4:2 F4:2 D4:2 F4:2 | C#4:2 E4:2 C#4:2 E4:2 | F4:2 A4:2 F4:2 A4:2 | F4:2 A4:2 F4:2 C5:2 | D4:2 G4:2 E4:2 A4:2 | F4:2 A4:2 D4:4'}]},
  dungeon:{bpm:100,loop:true,ch:[
    {w:'square',inst:'pulse',v:.04,s:'A4:1 R:1 E5:1 R:1 D5:2 C5:2 | B4:2 C5:2 A4:4 | A4:1 R:1 E5:1 R:1 F5:2 E5:2 | D5:2 B4:2 G#4:4'},
    {w:'triangle',inst:'tribass',v:.18,s:'A2:2 A2:2 A2:2 A2:2 | F2:2 F2:2 F2:2 F2:2 | D2:2 D2:2 D2:2 D2:2 | E2:2 E2:2 E2:2 E2:2'},
    {w:'noise',v:.03,s:'C6:2 R:2 C7:2 R:2 C6:2 R:2 C7:2 C7:2'}]},
  ship:{bpm:104,loop:true,ch:[
    {w:'triangle',inst:'flute',v:.15,s:'G4:3 A4:1 B4:2 D5:2 | E5:4 D5:4 | C5:3 B4:1 A4:2 G4:2 | A4:6 R:2 | G4:3 A4:1 B4:2 D5:2 | G5:4 F#5:4 | E5:2 D5:2 C5:2 A4:2 | G4:6 R:2'},
    {w:'square',inst:'reed',v:.025,s:'G3:2 D4:2 B3:2 D4:2 | C4:2 E4:2 G3:2 E4:2 | A3:2 C4:2 E4:2 C4:2 | D3:2 F#3:2 A3:2 F#3:2 | G3:2 D4:2 B3:2 D4:2 | E3:2 G3:2 B3:2 G3:2 | C3:2 E3:2 D3:2 F#3:2 | G3:2 B3:2 G3:4'}]},
  airship:{bpm:138,loop:true,ch:[
    {w:'square',inst:'brass',v:.05,s:'C5:2 E5:2 G5:2 C6:2 | B5:3 G5:1 A5:4 | F5:2 A5:2 C6:2 F6:2 | E6:6 R:2 | D6:2 C6:2 B5:2 A5:2 | G5:2 A5:2 B5:4 | C6:2 B5:2 A5:2 B5:2 | C6:6 R:2'},
    {w:'triangle',inst:'bass',v:.17,s:'C3:2 C4:2 C3:2 C4:2 | E3:2 E4:2 F3:2 F4:2 | F3:2 F4:2 F3:2 F4:2 | C3:2 C4:2 C3:2 C4:2 | G2:2 G3:2 G2:2 G3:2 | E3:2 E4:2 E3:2 E4:2 | F3:2 F4:2 G3:2 G4:2 | C3:2 C4:2 C3:4'},
    {w:'noise',v:.025,s:'C6:1 R:1 C7:1 R:1 C6:1 C6:1 C7:1 R:1'}]},
  sad:{bpm:66,loop:true,ch:[
    {w:'triangle',inst:'flute',v:.16,s:'A4:4 C5:2 B4:2 | A4:4 E4:4 | F4:4 A4:2 G4:2 | E4:8 | A4:4 C5:2 D5:2 | E5:4 D5:2 C5:2 | B4:2 A4:2 G#4:2 B4:2 | A4:8'},
    {w:'square',inst:'harp',v:.02,s:'A3:2 C4:2 E4:2 C4:2 | A3:2 C4:2 E4:2 C4:2 | F3:2 A3:2 C4:2 A3:2 | E3:2 G#3:2 B3:2 G#3:2 | A3:2 C4:2 E4:2 C4:2 | C4:2 E4:2 G4:2 E4:2 | E3:2 G#3:2 B3:2 G#3:2 | A3:2 E4:2 A3:4'}]},
  tension:{bpm:120,loop:true,ch:[
    {w:'sawtooth',inst:'tremolo',v:.025,s:'E4:1 F4:1 E4:1 F4:1 E4:1 F4:1 E4:1 F4:1 | D#4:1 E4:1 D#4:1 E4:1 D#4:1 E4:1 D#4:1 E4:1'},
    {w:'triangle',inst:'tribass',v:.18,s:'E2:2 R:2 E2:2 R:1 E2:1 | D#2:2 R:2 D#2:2 R:1 D#2:1'},
    {w:'noise',v:.03,s:'C6:2 R:6 C6:2 R:2 C6:2 R:2'}]},
  mystery:{bpm:60,loop:true,ch:[
    {w:'sine',inst:'ocarina',v:.12,s:'E5:4 B4:4 | C5:4 G4:4 | A4:4 E4:4 | F#4:8'},
    {w:'triangle',inst:'pad',v:.08,s:'E3:8 | C3:8 | A2:8 | B2:8'},
    {w:'square',inst:'celesta',v:.02,s:'R:2 G5:1 R:5 | R:4 E5:1 R:3 | R:2 C5:1 R:5 | R:4 D#5:1 R:3'}]},
  otherworld:{bpm:90,loop:true,ch:[
    {w:'triangle',inst:'flute',v:.15,s:'C5:2 D#5:2 G5:4 | F5:2 D#5:2 D5:4 | G#4:2 C5:2 D#5:2 G5:2 | F#5:6 R:2 | C5:2 D#5:2 G5:4 | G#5:2 G5:2 F5:4 | D#5:2 D5:2 C5:2 B4:2 | C5:6 R:2'},
    {w:'square',inst:'harp',v:.022,s:'C4:2 G4:2 D#4:2 G4:2 | A#3:2 F4:2 D4:2 F4:2 | G#3:2 D#4:2 C4:2 D#4:2 | D4:2 A4:2 F#4:2 A4:2 | C4:2 G4:2 D#4:2 G4:2 | F3:2 C4:2 G#3:2 C4:2 | G3:2 D4:2 B3:2 D4:2 | C4:2 G4:2 C4:4'},
    {w:'triangle',inst:'tribass',v:.12,s:'C3:8 A#2:8 G#2:8 D3:8 C3:8 F2:8 G2:8 C3:8'}]},
  fanfare:{bpm:140,loop:false,ch:[
    {w:'square',inst:'brass',v:.06,s:'C5:1 C5:1 C5:1 C5:3 G#4:3 A#4:3 C5:2 A#4:1 C5:6'},
    {w:'triangle',inst:'tuba',v:.16,s:'C3:6 G#2:3 A#2:3 C3:9'}]},
};
for(const k in S)if(!D.songs[k])D.songs[k]=S[k];
/* friendly names of the engine's built-in songs (used by the music settings screen when a pack has no D.songNames) */
G.audio.BUILTIN_NAMES={title:'タイトル',field:'フィールド',town:'街',cave:'洞窟',battle:'戦闘',boss:'ボス戦',victory:'勝利',gameover:'ゲームオーバー',
  ending:'エンディング',castle:'城',dungeon:'ダンジョン',ship:'船',airship:'飛空艇',sad:'悲しみ',tension:'緊張',mystery:'神秘',otherworld:'異界',fanfare:'ファンファーレ'};
G.audio.BUILTIN=S;
})();
