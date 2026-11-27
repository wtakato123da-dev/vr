/* audio.js — WebAudio chiptune sequencer + sound effects.
   Songs: GAME.def.songs[id] = {bpm, loop, ch:[{w:'square'|'triangle'|'sawtooth'|'sine'|'noise', v:volume, s:'C5:2 D5:1 R:1 | ...'}]}
   Durations are eighth notes. 'R' = rest, '|' ignored (bar marker). Noise channel uses the note pitch as filter centre. */
(()=>{
'use strict';
const G=window.GAME,D=G.def;
let AC=null,MG=null,muted=false,song=null,want=null,NB=null,rate=1;
const NI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function nf(n){const m=/^([A-G])(#|b)?(\d)$/.exec(n);if(!m)return 0;const midi=(+m[3]+1)*12+NI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*Math.pow(2,(midi-69)/12);}
function seq(s){return s.trim().split(/\s+/).filter(t=>t&&t!=='|').map(t=>{const[a,b]=t.split(':');return{f:a==='R'?0:nf(a),d:+b||1};});}
const now=()=>AC?AC.currentTime:0;
function vol(){return muted||(G.state&&G.state.config&&G.state.config.sound===false)?0:.5;}
function init(){
  if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return;}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=vol();MG.connect(AC.destination);}catch(e){AC=null;return;}
  if(want)play(want,true);
}
function tone(f,t,d,type,v,slide){
  if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(Math.max(v*.5,1e-4),t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.03);
}
function noise(d,v,freq,t){
  if(!AC)return;t=t||AC.currentTime;
  if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=NB;f.type='bandpass';f.frequency.value=freq||1200;f.Q.value=.8;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(1e-4,t+d);
  s.connect(f);f.connect(g);g.connect(MG);s.start(t);s.stop(t+d+.02);
}
/* built-in sound effects; content may add GAME.def.sfx[id]=function(api){...} where api={tone,noise,now} */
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
function compile(s){if(!s._c){s.ch.forEach(c=>c.n=seq(c.s));s._c=true;}return s;}
function play(name,force){
  want=name;if(!AC||!name)return;
  if(!force&&song&&song.name===name)return;
  const s=D.songs[name]||D.songs[G.resolveAsset('songs',name)];if(!s){song=null;return;}
  compile(s);const t=AC.currentTime+.08;
  song={name,s,chs:s.ch.map(c=>({c,i:0,t}))};
}
function stop(){song=null;want=null;}
setInterval(()=>{
  if(!AC||!song)return;const n=AC.currentTime,u=60/song.s.bpm/2/rate;
  for(const ch of song.chs){
    if(ch.done)continue;if(ch.t<n-.3)ch.t=n;
    let guard=0;
    while(ch.t<n+.2&&guard++<64){
      if(ch.i>=ch.c.n.length){if(!song.s.loop){ch.done=true;break;}ch.i=0;}
      const no=ch.c.n[ch.i++],d=no.d*u;
      if(no.f){if(ch.c.w==='noise')noise(Math.min(d,.12),ch.c.v*3,no.f*rate,ch.t);else tone(no.f*rate,ch.t,d*.92,ch.c.w,ch.c.v);}
      ch.t+=d;
    }
  }
},30);
/* playback rate (tape-speed effect: tempo and pitch together). 1 = normal; content may tween it, e.g. 1 -> .5 */
function setRate(r){rate=Math.max(.1,+r||1);}
G.audio={init,play,stop,sfx,tone,noise,setRate,
  get rate(){return rate;},
  get current(){return want;},
  get muted(){return muted;},
  toggleMute(){muted=!muted;if(MG)MG.gain.value=vol();init();},
  refreshVolume(){if(MG)MG.gain.value=vol();},
  SFX};
G.sfx=sfx;

/* ---------- built-in songs (original compositions). Content may override or add more. ---------- */
const S={
  title:{bpm:84,loop:true,ch:[
    {w:'triangle',v:.16,s:'E5:3 D5:1 C5:2 G4:2 | A4:4 E5:4 | F5:3 E5:1 D5:2 C5:2 | D5:6 G4:2 | E5:3 D5:1 C5:2 E5:2 | A5:4 G5:4 | F5:2 E5:2 D5:2 B4:2 | C5:8'},
    {w:'square',v:.025,s:'C4:1 E4:1 G4:1 E4:1 C4:1 E4:1 G4:1 E4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 F3:1 A3:1 C4:1 A3:1 F3:1 A3:1 C4:1 A3:1 G3:1 B3:1 D4:1 B3:1 G3:1 B3:1 D4:1 B3:1 C4:1 E4:1 G4:1 E4:1 C4:1 E4:1 G4:1 E4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 F3:1 A3:1 C4:1 A3:1 G3:1 B3:1 D4:1 B3:1 C4:1 E4:1 G4:1 E4:1 C4:4'},
    {w:'triangle',v:.12,s:'C3:8 A2:8 F2:8 G2:8 C3:8 A2:8 F2:4 G2:4 C3:8'}]},
  field:{bpm:116,loop:true,ch:[
    {w:'square',v:.06,s:'E5:2 G5:2 C6:3 B5:1 | A5:2 G5:2 E5:4 | F5:2 A5:2 G5:2 E5:2 | D5:6 R:2 | E5:2 G5:2 C6:3 D6:1 | E6:2 D6:2 C6:4 | A5:2 B5:2 C6:2 D6:2 | C6:6 R:2'},
    {w:'triangle',v:.17,s:'C3:2 G3:2 C4:2 G3:2 | A2:2 E3:2 A3:2 E3:2 | F2:2 C3:2 F3:2 C3:2 | G2:2 D3:2 G3:2 D3:2 | C3:2 G3:2 C4:2 G3:2 | A2:2 E3:2 A3:2 E3:2 | F2:2 C3:2 G2:2 D3:2 | C3:2 G3:2 C4:2 R:2'},
    {w:'square',v:.025,s:'R:1 E4:1 G4:1 E4:1 R:1 E4:1 G4:1 E4:1 R:1 C4:1 E4:1 C4:1 R:1 C4:1 E4:1 C4:1 R:1 A3:1 C4:1 A3:1 R:1 A3:1 C4:1 A3:1 R:1 B3:1 D4:1 B3:1 R:1 B3:1 D4:1 B3:1 R:1 E4:1 G4:1 E4:1 R:1 E4:1 G4:1 E4:1 R:1 C4:1 E4:1 C4:1 R:1 C4:1 E4:1 C4:1 R:1 A3:1 C4:1 A3:1 R:1 B3:1 D4:1 B3:1 R:1 E4:1 G4:1 E4:1 R:4'}]},
  town:{bpm:96,loop:true,ch:[
    {w:'triangle',v:.15,s:'A4:2 C5:2 F5:4 | E5:2 D5:2 C5:4 | D5:2 E5:2 F5:2 G5:2 | A5:6 R:2 | A#5:2 A5:2 G5:2 F5:2 | G5:2 F5:2 E5:4 | D5:2 C5:2 A#4:2 E5:2 | F5:6 R:2'},
    {w:'square',v:.03,s:'F3:2 A3:2 C4:2 A3:2 | C3:2 E3:2 G3:2 E3:2 | A#2:2 D3:2 F3:2 D3:2 | F3:2 A3:2 C4:2 A3:2 | A#2:2 D3:2 F3:2 D3:2 | C3:2 E3:2 G3:2 E3:2 | A#2:2 D3:2 C3:2 E3:2 | F3:2 A3:2 F3:4'}]},
  cave:{bpm:72,loop:true,ch:[
    {w:'triangle',v:.17,s:'E2:4 B2:4 | C3:4 B2:4 | A2:4 E2:4 | B1:4 D#2:4'},
    {w:'square',v:.035,s:'R:4 E4:2 G4:2 | F#4:6 R:2 | R:2 E4:2 G4:2 B4:2 | A4:4 F#4:4 | R:4 B4:2 C5:2 | B4:6 R:2 | A4:2 G4:2 F#4:2 E4:2 | D#4:8'}]},
  battle:{bpm:168,loop:true,ch:[
    {w:'square',v:.055,s:'A4:2 C5:2 E5:2 A5:2 | G5:3 F5:1 E5:2 D5:2 | C5:2 D5:2 E5:2 F5:2 | E5:6 G#4:2 | A5:2 G5:2 E5:2 A5:2 | B5:3 A5:1 G5:2 E5:2 | F5:2 E5:2 D5:2 C5:2 | B4:2 C5:2 D5:2 E5:2'},
    {w:'triangle',v:.18,s:'A2:1 A2:1 A3:1 A2:1 A2:1 A2:1 A3:1 A2:1 G2:1 G2:1 G3:1 G2:1 G2:1 G2:1 G3:1 G2:1 F2:1 F2:1 F3:1 F2:1 F2:1 F2:1 F3:1 F2:1 E2:1 E2:1 E3:1 E2:1 G#2:1 G#2:1 G#3:1 G#2:1 A2:1 A2:1 A3:1 A2:1 A2:1 A2:1 A3:1 A2:1 G2:1 G2:1 G3:1 G2:1 G2:1 G2:1 G3:1 G2:1 F2:1 F2:1 F3:1 F2:1 F2:1 F2:1 F3:1 F2:1 E2:1 E2:1 E3:1 E2:1 E2:1 E2:1 E3:1 E2:1'},
    {w:'square',v:.022,s:'E4:1 R:1 E4:1 R:1 E4:1 R:1 E4:1 R:1 D4:1 R:1 D4:1 R:1 D4:1 R:1 D4:1 R:1 C4:1 R:1 C4:1 R:1 C4:1 R:1 C4:1 R:1 B3:1 R:1 B3:1 R:1 D4:1 R:1 D4:1 R:1'}]},
  boss:{bpm:150,loop:true,ch:[
    {w:'sawtooth',v:.035,s:'D5:4 F5:2 A5:2 | A#5:4 A5:2 F5:2 | G5:4 E5:2 C5:2 | A5:6 C#5:2 | D5:2 A5:2 D6:4 | C6:2 A#5:2 A5:4 | G5:2 A5:2 A#5:2 G5:2 | A5:8'},
    {w:'triangle',v:.2,s:'D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 A1:1 A2:1 A1:1 A2:1 A1:1 A2:1 C#2:1 C#3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 A#1:1 A#2:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 C2:1 C3:1 A1:1 A2:1 A1:1 A2:1 A1:1 A2:1 A1:1 A2:1'},
    {w:'square',v:.025,s:'F4:1 A4:1 D5:1 A4:1 F4:1 A4:1 D5:1 A4:1 F4:1 A#4:1 D5:1 A#4:1 F4:1 A#4:1 D5:1 A#4:1 E4:1 G4:1 C5:1 G4:1 E4:1 G4:1 C5:1 G4:1 E4:1 A4:1 C#5:1 A4:1 E4:1 A4:1 C#5:1 A4:1'}]},
  victory:{bpm:150,loop:false,ch:[
    {w:'square',v:.07,s:'G4:1 C5:1 E5:1 G5:2 E5:1 G5:1 C6:6 R:2 A5:2 F5:2 G5:2 B5:2 C6:8'},
    {w:'triangle',v:.18,s:'C3:1 E3:1 G3:1 C4:2 G3:1 C4:1 C3:6 R:2 F2:4 G2:4 C3:8'}]},
  gameover:{bpm:70,loop:false,ch:[
    {w:'triangle',v:.16,s:'E5:2 D5:2 C5:2 B4:2 A4:4 G#4:4 A4:8'},
    {w:'square',v:.03,s:'A3:4 F3:4 D3:4 E3:4 A2:8'}]},
  ending:{bpm:88,loop:true,ch:[
    {w:'triangle',v:.16,s:'C5:2 E5:2 G5:4 | F5:2 E5:2 D5:4 | E5:2 F5:2 G5:2 A5:2 | G5:6 R:2 | A5:2 G5:2 E5:4 | F5:2 E5:2 C5:4 | D5:2 E5:2 F5:2 D5:2 | C5:6 R:2'},
    {w:'square',v:.025,s:'C4:2 G4:2 E4:2 G4:2 | F3:2 C4:2 A3:2 C4:2 | C4:2 G4:2 E4:2 G4:2 | G3:2 D4:2 B3:2 D4:2 | A3:2 E4:2 C4:2 E4:2 | F3:2 C4:2 A3:2 C4:2 | G3:2 D4:2 B3:2 D4:2 | C4:2 G4:2 C5:4'}]},
  castle:{bpm:92,loop:true,ch:[
    {w:'square',v:.05,s:'D5:3 A4:1 D5:2 F5:2 | E5:4 C5:4 | A#4:3 C5:1 D5:2 A#4:2 | A4:6 R:2 | D5:3 E5:1 F5:2 G5:2 | A5:4 F5:4 | G5:2 F5:2 E5:2 C#5:2 | D5:6 R:2'},
    {w:'triangle',v:.17,s:'D3:4 A2:4 | C3:4 A2:4 | A#2:4 F2:4 | A2:4 E2:4 | D3:4 A2:4 | F2:4 C3:4 | G2:4 A2:4 | D3:4 D2:4'},
    {w:'square',v:.02,s:'F4:2 A4:2 F4:2 A4:2 | E4:2 G4:2 E4:2 G4:2 | D4:2 F4:2 D4:2 F4:2 | C#4:2 E4:2 C#4:2 E4:2 | F4:2 A4:2 F4:2 A4:2 | F4:2 A4:2 F4:2 C5:2 | D4:2 G4:2 E4:2 A4:2 | F4:2 A4:2 D4:4'}]},
  dungeon:{bpm:100,loop:true,ch:[
    {w:'square',v:.04,s:'A4:1 R:1 E5:1 R:1 D5:2 C5:2 | B4:2 C5:2 A4:4 | A4:1 R:1 E5:1 R:1 F5:2 E5:2 | D5:2 B4:2 G#4:4'},
    {w:'triangle',v:.18,s:'A2:2 A2:2 A2:2 A2:2 | F2:2 F2:2 F2:2 F2:2 | D2:2 D2:2 D2:2 D2:2 | E2:2 E2:2 E2:2 E2:2'},
    {w:'noise',v:.03,s:'C6:2 R:2 C7:2 R:2 C6:2 R:2 C7:2 C7:2'}]},
  ship:{bpm:104,loop:true,ch:[
    {w:'triangle',v:.15,s:'G4:3 A4:1 B4:2 D5:2 | E5:4 D5:4 | C5:3 B4:1 A4:2 G4:2 | A4:6 R:2 | G4:3 A4:1 B4:2 D5:2 | G5:4 F#5:4 | E5:2 D5:2 C5:2 A4:2 | G4:6 R:2'},
    {w:'square',v:.025,s:'G3:2 D4:2 B3:2 D4:2 | C4:2 E4:2 G3:2 E4:2 | A3:2 C4:2 E4:2 C4:2 | D3:2 F#3:2 A3:2 F#3:2 | G3:2 D4:2 B3:2 D4:2 | E3:2 G3:2 B3:2 G3:2 | C3:2 E3:2 D3:2 F#3:2 | G3:2 B3:2 G3:4'}]},
  airship:{bpm:138,loop:true,ch:[
    {w:'square',v:.05,s:'C5:2 E5:2 G5:2 C6:2 | B5:3 G5:1 A5:4 | F5:2 A5:2 C6:2 F6:2 | E6:6 R:2 | D6:2 C6:2 B5:2 A5:2 | G5:2 A5:2 B5:4 | C6:2 B5:2 A5:2 B5:2 | C6:6 R:2'},
    {w:'triangle',v:.17,s:'C3:2 C4:2 C3:2 C4:2 | E3:2 E4:2 F3:2 F4:2 | F3:2 F4:2 F3:2 F4:2 | C3:2 C4:2 C3:2 C4:2 | G2:2 G3:2 G2:2 G3:2 | E3:2 E4:2 E3:2 E4:2 | F3:2 F4:2 G3:2 G4:2 | C3:2 C4:2 C3:4'},
    {w:'noise',v:.025,s:'C6:1 R:1 C7:1 R:1 C6:1 C6:1 C7:1 R:1'}]},
  sad:{bpm:66,loop:true,ch:[
    {w:'triangle',v:.16,s:'A4:4 C5:2 B4:2 | A4:4 E4:4 | F4:4 A4:2 G4:2 | E4:8 | A4:4 C5:2 D5:2 | E5:4 D5:2 C5:2 | B4:2 A4:2 G#4:2 B4:2 | A4:8'},
    {w:'square',v:.02,s:'A3:2 C4:2 E4:2 C4:2 | A3:2 C4:2 E4:2 C4:2 | F3:2 A3:2 C4:2 A3:2 | E3:2 G#3:2 B3:2 G#3:2 | A3:2 C4:2 E4:2 C4:2 | C4:2 E4:2 G4:2 E4:2 | E3:2 G#3:2 B3:2 G#3:2 | A3:2 E4:2 A3:4'}]},
  tension:{bpm:120,loop:true,ch:[
    {w:'sawtooth',v:.025,s:'E4:1 F4:1 E4:1 F4:1 E4:1 F4:1 E4:1 F4:1 | D#4:1 E4:1 D#4:1 E4:1 D#4:1 E4:1 D#4:1 E4:1'},
    {w:'triangle',v:.18,s:'E2:2 R:2 E2:2 R:1 E2:1 | D#2:2 R:2 D#2:2 R:1 D#2:1'},
    {w:'noise',v:.03,s:'C6:2 R:6 C6:2 R:2 C6:2 R:2'}]},
  mystery:{bpm:60,loop:true,ch:[
    {w:'sine',v:.12,s:'E5:4 B4:4 | C5:4 G4:4 | A4:4 E4:4 | F#4:8'},
    {w:'triangle',v:.1,s:'E3:8 | C3:8 | A2:8 | B2:8'},
    {w:'square',v:.012,s:'R:2 G5:1 R:5 | R:4 E5:1 R:3 | R:2 C5:1 R:5 | R:4 D#5:1 R:3'}]},
  otherworld:{bpm:90,loop:true,ch:[
    {w:'triangle',v:.15,s:'C5:2 D#5:2 G5:4 | F5:2 D#5:2 D5:4 | G#4:2 C5:2 D#5:2 G5:2 | F#5:6 R:2 | C5:2 D#5:2 G5:4 | G#5:2 G5:2 F5:4 | D#5:2 D5:2 C5:2 B4:2 | C5:6 R:2'},
    {w:'square',v:.022,s:'C4:2 G4:2 D#4:2 G4:2 | A#3:2 F4:2 D4:2 F4:2 | G#3:2 D#4:2 C4:2 D#4:2 | D4:2 A4:2 F#4:2 A4:2 | C4:2 G4:2 D#4:2 G4:2 | F3:2 C4:2 G#3:2 C4:2 | G3:2 D4:2 B3:2 D4:2 | C4:2 G4:2 C4:4'},
    {w:'triangle',v:.12,s:'C3:8 A#2:8 G#2:8 D3:8 C3:8 F2:8 G2:8 C3:8'}]},
  fanfare:{bpm:140,loop:false,ch:[
    {w:'square',v:.06,s:'C5:1 C5:1 C5:1 C5:3 G#4:3 A#4:3 C5:2 A#4:1 C5:6'},
    {w:'triangle',v:.16,s:'C3:6 G#2:3 A#2:3 C3:9'}]},
};
for(const k in S)if(!D.songs[k])D.songs[k]=S[k];
})();
