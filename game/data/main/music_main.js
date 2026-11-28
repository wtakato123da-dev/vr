/* music_main.js — the 44 BGM tracks of the main pack (original chiptune compositions in the engine song format).
   Ids: descriptive id (e.g. `field_main`) plus an alias per ASSETS.md number (`bgm07`). See ASSET_IDS.md.
   Helpers below expand chord progressions into bass / arpeggio / pad lines and drum patterns so every channel of a
   song has exactly the same length (channels loop independently in the engine). Melodies are hand-written.
   Each channel names an instrument preset (`inst`, see js/audio.js INST); `w` is kept for backward compatibility.
   D.songNames (end of file) gives the neutral, spoiler-free track names shown on the music settings screen. */
(()=>{
'use strict';
const G=window.GAME,D=G.def;
/* ---------- note / chord helpers ---------- */
const NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const FLAT={Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#'};
const midi=n=>{const m=/^([A-G][#b]?)(-?\d)$/.exec(n);let k=m[1];if(FLAT[k])k=FLAT[k];return(+m[2]+1)*12+NAMES.indexOf(k);};
const nm=m=>NAMES[((m%12)+12)%12]+(Math.floor(m/12)-1);
const QUAL={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],dim:[0,3,6],aug:[0,4,8],sus4:[0,5,7],sus2:[0,2,7],add9:[0,4,7,14],m6:[0,3,7,9],'6':[0,4,7,9]};
/* chord 'F#m7' at octave o -> midi list */
const chord=(c,o=3)=>{const m=/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(c);let r=m[1];if(FLAT[r])r=FLAT[r];const root=(o+1)*12+NAMES.indexOf(r);
  const q=QUAL[m[2]]||QUAL[''];const notes=q.map(i=>root+i);if(m[3]){let b=m[3];if(FLAT[b])b=FLAT[b];notes.bass=(o+1)*12+NAMES.indexOf(b);}else notes.bass=root;return notes;};
/* parse a token string into [{n,d}] and total length */
const toks=s=>s.trim().split(/\s+/).filter(t=>t&&t!=='|').map(t=>{const[a,b]=t.split(':');return{n:a,d:+b||1};});
const len=s=>toks(s).reduce((a,t)=>a+t.d,0);
const str=a=>a.map(t=>t.n+':'+(+t.d.toFixed(3))).join(' ');
/* transpose a melody string by semitones / octaves */
const tr=(s,st)=>str(toks(s).map(t=>t.n==='R'?t:{n:nm(midi(t.n)+st),d:t.d}));
const rep=(s,n)=>Array(n).fill(s).join(' ');
/* stretch durations (e.g. 2 = half speed) */
const stretch=(s,f)=>str(toks(s).map(t=>({n:t.n,d:t.d*f})));
/* fit a string to exactly L eighths (trim or pad with rest) */
const fit=(s,L)=>{const out=[];let t=0;for(const k of toks(s)){if(t>=L)break;const d=Math.min(k.d,L-t);out.push({n:k.n,d});t+=d;}if(t<L)out.push({n:'R',d:L-t});return str(out);};
/* bass line: style per bar of `bar` eighths: 'root' (whole), 'oct' (root/oct eighths), 'walk', 'pump' (root 8ths), 'waltz' (root, rest), 'r5' (root fifth) */
function bass(chs,style='oct',o=2,bar=8){return chs.map(c=>{const n=chord(c,o),r=n.bass,f=r+7,O=r+12;
  switch(style){case 'root':return nm(r)+':'+bar;
   case 'half':return nm(r)+':'+bar/2+' '+nm(f)+':'+bar/2;
   case 'pump':return Array(bar).fill(nm(r)+':1').join(' ');
   case 'oct':return Array(bar/2).fill(nm(r)+':1 '+nm(O)+':1').join(' ');
   case 'r5':return Array(bar/4).fill(nm(r)+':2 '+nm(f)+':2').join(' ');
   case 'walk':return[r,r+4,f,r+9].map(m=>nm(m)+':'+bar/4).join(' ');
   case 'gallop':return Array(bar/2).fill(nm(r)+':0.5 '+nm(r)+':0.5 '+nm(O)+':1').join(' ');
   case 'drone':return nm(r)+':'+bar;}
  return nm(r)+':'+bar;}).join(' | ');}
/* arpeggio: pattern of chord-tone indexes (0..), each note `d` eighths, per bar */
function arp(chs,pat=[0,1,2,1],d=1,o=4,bar=8){return chs.map(c=>{const n=chord(c,o);const ext=i=>n[i%n.length]+12*Math.floor(i/n.length);const out=[];let t=0,k=0;
  while(t<bar){out.push(nm(ext(pat[k%pat.length]))+':'+d);t+=d;k++;}return out.join(' ');}).join(' | ');}
/* block-chord pad: plays chord tone `i` held for the bar (one channel per tone) */
const pad=(chs,i,o=4,bar=8)=>chs.map(c=>{const n=chord(c,o);return nm(n[Math.min(i,n.length-1)])+':'+bar;}).join(' ');
/* drums: pattern chars per step (k kick, s snare, h hat, o open hat, t tom, c crash, . rest); step = eighths per char */
const DR={k:'C3',s:'D6',h:'C8',o:'G7',t:'G4',c:'A7',r:'E7'};
const drums=(pat,bars=1,step=.5)=>rep([...pat.replace(/\s/g,'')].map(ch=>(DR[ch]||'R')+':'+step).join(' '),bars);
/* make a song: all channel strings fitted to the longest (or explicit L) */
function song(id,bpm,chs,opt={}){const L=opt.L||Math.max(...chs.map(c=>len(c.s)));
  const s={bpm,loop:opt.loop!==false,ch:chs.map(c=>({...c,s:fit(c.s,L)}))};if(opt.echo)s.echo=opt.echo;D.songs[id]=s;if(opt.alias)D.songs[opt.alias]=s;return s;}
const M={chord,tr,rep,fit,bass,arp,pad,drums,song,len,stretch};G.art2.music=M;

/* =================================================================================================
   Shared themes
   ================================================================================================= */
/* the crown theme (BGM01 / 04 / 12 / 22 / 31 / 39) — C major, 16 bars */
const CROWN_A='G4:2 C5:3 D5:1 E5:2 G5:2 | G5:4 F5:2 E5:2 | D5:3 E5:1 F5:2 A5:2 | G5:6 E5:2 | F5:2 E5:2 D5:2 C5:2 | A4:3 B4:1 C5:2 E5:2 | D5:3 C5:1 B4:2 D5:2 | C5:6 G4:2';
const CROWN_B='E5:2 F5:2 G5:3 A5:1 | G5:2 E5:2 C5:4 | A5:2 G5:2 F5:3 E5:1 | D5:6 G4:2 | E5:2 F5:2 G5:2 C6:2 | B5:3 A5:1 G5:2 F5:2 | E5:2 D5:2 G4:2 B4:2 | C5:8';
const CROWN_CH_A=['C','C','F','C','Dm','Am','G','C'],CROWN_CH_B=['C','Am','F','G','C','Em','Dm G','C'].map(c=>c.split(' ')[0]);
const CROWN=CROWN_A+' | '+CROWN_B,CROWN_CH=[...CROWN_CH_A,...CROWN_CH_B];
/* Mirka's theme (BGM30 / 42) — A minor music-box waltz-ish in 4/4 */
const MIRKA_A='E5:3 D5:1 C5:2 B4:2 | C5:2 A4:2 E4:4 | F4:2 A4:2 C5:2 F5:2 | E5:6 R:2 | D5:3 C5:1 B4:2 A4:2 | G#4:2 B4:2 E5:4 | A4:2 C5:2 E5:2 A5:2 | G#5:6 R:2';
const MIRKA_B='A5:3 G5:1 F5:2 E5:2 | D5:2 F5:2 A5:4 | G5:3 F5:1 E5:2 D5:2 | C5:2 E5:2 G5:4 | F5:2 E5:2 D5:2 C5:2 | B4:2 C5:2 D5:4 | C5:2 B4:2 A4:2 G#4:2 | A4:8';
const MIRKA_CH=['Am','Am','F','C','Dm','E','Am','E','F','Dm','C','C','Dm','G','E','Am'];
/* field theme (BGM07 / 08) — D major */
const FIELD_A='A4:2 D5:2 E5:2 F#5:2 | A5:4 G5:2 F#5:2 | E5:3 F#5:1 G5:2 B5:2 | A5:6 R:2 | B5:2 A5:2 G5:2 F#5:2 | E5:2 F#5:2 D5:4 | E5:3 D5:1 C#5:2 E5:2 | D5:6 A4:2';
const FIELD_B='F#5:2 G5:2 A5:3 F#5:1 | D6:4 C#6:2 B5:2 | A5:2 B5:2 G5:2 E5:2 | F#5:6 R:2 | G5:2 F#5:2 E5:2 D5:2 | C#5:2 D5:2 E5:4 | F#5:3 E5:1 D5:2 C#5:2 | D5:8';
const FIELD_CH=['D','D','Em','D','G','Bm','A','D','D','Bm','Em','D','G','A','A','D'];
/* hero theme (BGM26) — bright melody over unsettled harmony */
const HERO_M='E5:2 G5:2 B5:3 A5:1 | G5:2 F#5:2 E5:4 | C5:2 E5:2 G5:3 F#5:1 | E5:6 R:2 | E5:2 G5:2 B5:2 E6:2 | D#6:3 C6:1 B5:4 | A5:2 G5:2 F#5:2 D#5:2 | E5:8';
const HERO_CH=['E','Cm','Ab','Bm','E','G#dim','Am6','E'];

/* =================================================================================================
   BGM01–44
   ================================================================================================= */
// 01 Brave Crown — grand fanfare (slightly too perfect)
song('brave_crown',100,[
 {inst:'brass',w:'square',v:.055,s:CROWN},
 {inst:'harp',w:'square',v:.025,s:arp(CROWN_CH,[0,1,2,1],1,4)},
 {inst:'tribass',w:'triangle',v:.18,s:bass(CROWN_CH,'r5',2)},
 {inst:'drums',w:'noise',v:.022,s:drums('k...h...s...h.h.',16)},
 {inst:'strings',w:'sawtooth',v:.03,s:pad(CROWN_CH,1,4)},  // + string pad (thickening)
 {inst:'strings',w:'sawtooth',v:.026,s:pad(CROWN_CH,2,4)},
],{alias:'bgm01'});
// 02 eve of the final battle — organ + strings, solemn
const EVE_CH=['Dm','Bb','C','F','Gm','Dm','Eb','A'];
song('eve_of_battle',72,[
 {inst:'organ',w:'triangle',v:.15,s:'A4:4 D5:4 | F5:6 E5:2 | E5:4 G5:4 | F5:8 | D5:4 G5:4 | A5:6 F5:2 | G5:3 F5:1 Eb5:2 D5:2 | C#5:8'},
 {inst:'strings',w:'square',v:.025,s:pad(EVE_CH,1,4)},
 {inst:'strings',w:'square',v:.02,s:pad(EVE_CH,2,4)},
 {inst:'cello',w:'triangle',v:.17,s:bass(EVE_CH,'root',2)},
],{alias:'bgm02'});
// 03 dark lord Valgold — fast organ + choir, last-boss bombast
const VAL_CH=['Cm','Cm','Ab','Ab','Fm','G','Cm','G'];
song('valgold_battle',168,[
 {inst:'organ',w:'sawtooth',v:.032,s:'C5:2 Eb5:2 G5:2 C6:2 | B5:3 Ab5:1 G5:2 F5:2 | Eb5:2 F5:2 G5:2 Ab5:2 | C6:6 Bb5:2 | Ab5:2 G5:2 F5:2 Ab5:2 | G5:3 F5:1 D5:4 | Eb5:2 D5:2 C5:2 Eb5:2 | D5:2 B4:2 G4:4 | '+
   'G5:1 G5:1 C6:2 G5:1 G5:1 Eb6:2 | D6:2 C6:2 B5:4 | Ab5:1 Ab5:1 C6:2 Ab5:1 Ab5:1 F6:2 | Eb6:4 D6:4 | C6:2 B5:2 Ab5:2 F5:2 | G5:2 Ab5:2 B5:4 | C6:3 B5:1 G5:2 Eb5:2 | D5:4 G5:4'},
 {inst:'arp',w:'square',v:.022,s:arp([...VAL_CH,...VAL_CH],[0,1,2,3],.5,4)},
 {inst:'bass',w:'triangle',v:.2,s:bass([...VAL_CH,...VAL_CH],'gallop',2)},
 {inst:'drums',w:'noise',v:.028,s:drums('k.h.s.hkk.h.s.hh',16)},
 {inst:'choir',w:'sawtooth',v:.03,s:pad([...VAL_CH,...VAL_CH],0,4)},  // + choir pad
 {inst:'choir',w:'sawtooth',v:.026,s:pad([...VAL_CH,...VAL_CH],2,4)},
],{alias:'bgm03'});
// 04 fake "happily ever after" — ending arrangement of the crown theme
song('fake_ending',84,[
 {inst:'flute',w:'triangle',v:.15,s:stretch(CROWN_A,1)+' | '+stretch(CROWN_B,1)},
 {inst:'harp',w:'square',v:.022,s:arp(CROWN_CH,[0,2,1,2],2,4)},
 {inst:'strings',w:'square',v:.016,s:pad(CROWN_CH,2,5)},
 {inst:'tribass',w:'triangle',v:.15,s:bass(CROWN_CH,'half',2)},
],{alias:'bgm04'});
// 05 SebuTen theme — silly anime-OP rock
const SEB_CH=['E','B','C#m','A','E','B','A','B'];
song('sebuten',176,[
 {inst:'pulse',w:'square',v:.055,s:'E5:1 E5:1 F#5:1 G#5:1 B5:2 G#5:2 | F#5:2 D#5:2 B4:4 | C#5:1 E5:1 G#5:2 C#6:2 B5:2 | A5:3 G#5:1 F#5:4 | G#5:2 B5:2 E6:3 D#6:1 | C#6:2 B5:2 F#5:4 | A5:2 G#5:2 F#5:2 E5:2 | F#5:2 G#5:2 B5:4'},
 {inst:'guitar',w:'sawtooth',v:.018,s:SEB_CH.map(c=>{const n=chord(c,3);return rep(nm(n[0])+':.5 '+nm(n[2])+':.5',8);}).join(' | ')},
 {inst:'bass',w:'triangle',v:.2,s:bass(SEB_CH,'pump',2)},
 {inst:'drums',w:'noise',v:.03,s:drums('k.h.s.h.k.k.s.ho',8)},
],{alias:'bgm05'});
song('sebuten_jingle',176,[
 {inst:'pulse',w:'square',v:.06,s:'E5:1 G#5:1 B5:1 E6:3 D#6:1 E6:1 | B5:2 E6:6'},
 {inst:'guitar',w:'sawtooth',v:.02,s:'E4:1 B4:1 E4:1 B4:1 E4:1 B4:1 E4:1 B4:1 | E4:8'},
 {inst:'bass',w:'triangle',v:.2,s:'E2:1 E2:1 E3:1 E2:1 B2:1 B2:1 E3:2 | E2:8'},
 {inst:'drums',w:'noise',v:.03,s:drums('k.s.k.s.ssssk...',1)+' '+drums('c.......',1,1)},
],{loop:false});
// 06 snowfield troupe — snare march, comic woodwinds
const SNOW_CH=['G','D','G','C','G','Em','Am','D'];
song('snowfield',126,[
 {inst:'reed',w:'square',v:.045,s:'D5:1 R:1 G5:1 R:1 B5:2 A5:1 G5:1 | F#5:2 A5:2 D5:4 | B4:1 R:1 D5:1 R:1 G5:2 F#5:1 E5:1 | E5:3 D5:1 C5:4 | B4:1 C5:1 D5:1 E5:1 D5:2 G5:2 | B5:2 A5:1 G5:1 E5:4 | C5:1 E5:1 A5:2 G5:1 E5:1 C5:2 | D5:4 F#5:2 A5:2'},
 {inst:'tuba',w:'triangle',v:.16,s:bass(SNOW_CH,'r5',2)},
 {inst:'pizz',w:'square',v:.018,s:arp(SNOW_CH,[0,2,1,2],2,4)},
 {inst:'drums',w:'noise',v:.03,s:drums('s.ss s.s. s.ss s.hh',8)},
],{alias:'bgm06'});
// 07 main field "land of a thousand pages"
song('field_main',120,[
 {inst:'lead',w:'square',v:.05,s:FIELD_A+' | '+FIELD_B},
 {inst:'harp',w:'square',v:.022,s:arp(FIELD_CH,[0,1,2,1],1,4)},
 {inst:'bass',w:'triangle',v:.18,s:bass(FIELD_CH,'oct',2)},
 {inst:'drums',w:'noise',v:.02,s:drums('k...h.h.s...h.h.',16)},
 {inst:'strings',w:'sawtooth',v:.026,s:pad(FIELD_CH,1,4)},  // + string pad
 {inst:'strings',w:'sawtooth',v:.022,s:pad(FIELD_CH,2,4)},
],{alias:'bgm07'});
// 08 blank land — field theme with instruments removed, empty bars
const holes=(s,keep)=>s.split('|').map((b,i)=>keep.includes(i%8)?b:' R:8 ').join('|');
song('field_blank',96,[
 {inst:'flute',w:'triangle',v:.13,s:holes(FIELD_A+' | '+FIELD_B,[0,1,2,4,5,6])},
 {inst:'strings',w:'sine',v:.07,s:holes(pad(FIELD_CH,1,4).split(' ').join(' | '),[0,1,2,3,4,6])},
 {inst:'tribass',w:'triangle',v:.09,s:holes(bass(FIELD_CH,'root',3),[0,2,3,4,6,7])},
],{alias:'bgm08'});
// 09 village of the bit-part monsters — accordion & tuba oom-pah
const YAR_CH=['F','C','F','Bb','F','C','Bb','C'];
song('yarare_village',132,[
 {inst:'reed',w:'square',v:.045,s:'C5:1 F5:1 A5:2 G5:1 F5:1 E5:2 | G5:2 C5:2 E5:4 | F5:1 G5:1 A5:2 C6:2 A5:2 | Bb5:4 D5:4 | C5:1 F5:1 A5:2 G5:1 A5:1 Bb5:2 | A5:2 G5:2 E5:4 | D5:1 F5:1 Bb5:2 A5:1 G5:1 F5:2 | E5:2 G5:2 C5:4'},
 {inst:'tuba',w:'triangle',v:.2,s:YAR_CH.map(c=>{const n=chord(c,2);return nm(n.bass)+':2 R:2 '+nm(n.bass+7)+':2 R:2';}).join(' | ')},
 {inst:'reed',w:'square',v:.022,s:YAR_CH.map(c=>{const n=chord(c,4);return rep('R:2 '+nm(n[1])+':.5 '+nm(n[2])+':.5 R:1',2);}).join(' | ')},
 {inst:'drums',w:'noise',v:.02,s:drums('k...s...k...s.s.',8)},
],{alias:'bgm09'});
// 10 Mitra village — pastoral flute & harp
const MIT_CH=['G','C','G','D','Em','C','Am','D'];
song('mitra_village',92,[
 {inst:'flute',w:'triangle',v:.15,s:'B4:3 D5:1 G5:4 | E5:2 G5:2 C5:4 | D5:3 B4:1 G4:2 B4:2 | A4:6 R:2 | G4:2 B4:2 E5:3 D5:1 | C5:2 E5:2 G5:4 | A5:2 G5:2 E5:2 C5:2 | D5:6 R:2'},
 {inst:'harp',w:'square',v:.02,s:arp(MIT_CH,[0,1,2,3,2,1],1,4)},
 {inst:'tribass',w:'triangle',v:.13,s:bass(MIT_CH,'half',2)},
 {inst:'strings',w:'sawtooth',v:.022,s:pad(MIT_CH,1,4)},  // + soft string pad
],{alias:'bgm10'});
// 11 royal capital — waltz (3/4, bars of 6 eighths); shares its theme with BGM12
const CAP_CH=['Bb','Bb','Eb','Bb','Gm','Cm','F','Bb'];
const CAP_M='F4:2 Bb4:2 D5:2 | F5:4 D5:2 | Eb5:2 G5:2 Bb5:2 | F5:6 | G5:2 F5:2 Eb5:2 | D5:2 C5:2 Eb5:2 | C5:2 D5:2 A4:2 | Bb4:6';
song('capital',138,[
 {inst:'strings',w:'square',v:.05,s:CAP_M},
 {inst:'bass',w:'triangle',v:.18,s:CAP_CH.map(c=>nm(chord(c,2).bass)+':2 R:4').join(' | ')},
 {inst:'pizz',w:'square',v:.022,s:CAP_CH.map(c=>{const n=chord(c,4);return 'R:2 '+nm(n[0])+':1 '+nm(n[2])+':1 '+nm(n[1])+':1 '+nm(n[2])+':1';}).join(' | ')},
 {inst:'drums',w:'noise',v:.016,s:drums('k...h.h.',8)},
],{alias:'bgm11'});
// 12 triumphal march — the crown theme as a too-cheerful march
song('triumph_march',132,[
 {inst:'brass',w:'square',v:.055,s:tr(CROWN_A,-2)+' | '+tr(CAP_M.replace(/F4:2 Bb4:2 D5:2/,'F4:2 Bb4:2 D5:2 F5:2'),0)},
 {inst:'arp',w:'square',v:.024,s:arp(CROWN_CH_A.map(c=>({C:'Bb',F:'Eb',Dm:'Cm',Am:'Gm',G:'F'}[c]||c)),[0,2,1,2],1,4)+' | '+arp(CAP_CH,[0,2,1,2],1,4)},
 {inst:'tuba',w:'triangle',v:.19,s:bass(CROWN_CH_A.map(c=>({C:'Bb',F:'Eb',Dm:'Cm',Am:'Gm',G:'F'}[c]||c)),'r5',2)+' | '+bass(CAP_CH,'r5',2)},
 {inst:'drums',w:'noise',v:.03,s:drums('k.s.k.s.k.ssk.s.',16)},
],{alias:'bgm12'});
// 13 village of the revisers — dwarven, hammer-beat rhythm
const KAN_CH=['Dm','Dm','C','Dm','F','C','Dm','A'];
song('kanna',112,[
 {inst:'pulse',w:'square',v:.045,s:'D5:2 F5:1 E5:1 D5:2 A4:2 | D5:1 E5:1 F5:1 G5:1 A5:4 | G5:2 E5:1 F5:1 G5:2 C5:2 | F5:2 E5:2 D5:4 | A5:2 C6:1 A5:1 G5:2 F5:2 | E5:2 G5:2 C5:4 | D5:1 F5:1 A5:2 G5:1 F5:1 E5:2 | C#5:4 E5:4'},
 {inst:'bass',w:'triangle',v:.19,s:bass(KAN_CH,'r5',2)},
 {inst:'drums',w:'noise',v:.04,s:drums('t...r...t.t.r...',8)},
 {inst:'horn',w:'square',v:.016,s:pad(KAN_CH,2,4)},
],{alias:'bgm13'});
// 14 the scrapped world — minimal piano, pencil scratches, unresolved chords
const BOT_CH=['Cmaj7','Fmaj7','Dm7','Gsus4'];
song('botsukai',76,[
 {inst:'piano',w:'triangle',v:.13,s:'E5:2 R:2 G4:2 B4:2 | A4:4 R:2 C5:2 | F4:2 A4:2 C5:2 R:2 | D5:6 R:2 | E5:2 R:2 B4:2 G4:2 | A4:2 C5:2 E5:4 | D5:2 C5:2 A4:2 F4:2 | G4:8'},
 {inst:'epiano',w:'sine',v:.06,s:arp([...BOT_CH,...BOT_CH],[0,2,3,1],2,4)},
 {inst:'drums',w:'noise',v:.01,s:drums('....r.......r.r.',8)},
],{alias:'bgm14'});
// 15 scrap casino — cheap lounge jazz (test-tone timbres)
const CAS_CH=['Fmaj7','Dm7','Gm7','C7','Am7','D7','Gm7','C7'];
song('casino',116,[
 {inst:'raw',w:'sine',v:.08,s:'A4:1 C5:1 E5:2 D5:1 C5:1 A4:2 | F4:3 A4:1 D5:4 | Bb4:1 D5:1 F5:2 E5:1 D5:1 Bb4:2 | G4:2 Bb4:2 E5:4 | C5:1 E5:1 G5:2 F#5:1 E5:1 C5:2 | A4:3 C5:1 F#5:4 | F5:2 D5:2 Bb4:2 G4:2 | E5:6 R:2'},
 {inst:'bass',w:'triangle',v:.17,s:bass(CAS_CH,'walk',2)},
 {inst:'epiano',w:'square',v:.016,s:CAS_CH.map(c=>{const n=chord(c,4);return 'R:1 '+nm(n[1])+':1 R:2 '+nm(n[3])+':1 R:3';}).join(' | ')},
 {inst:'drums',w:'noise',v:.016,s:drums('h.hhh.hhh.hhh.hh',8)},
],{alias:'bgm15'});
// 16 dungeon "backstage" — xylophone & pizzicato, hideout feeling
const BKS_CH=['Am','Am','Dm','E','Am','F','Dm','E'];
song('dungeon_backstage',108,[
 {inst:'xylo',w:'square',v:.04,s:'A4:1 R:1 C5:1 E5:1 A5:1 R:1 G5:1 E5:1 | F5:1 R:1 E5:1 C5:1 A4:2 R:2 | D5:1 R:1 F5:1 A5:1 D6:1 R:1 C6:1 A5:1 | B5:1 R:1 G#5:1 E5:1 B4:2 R:2 | A4:1 R:1 C5:1 E5:1 A5:1 R:1 B5:1 C6:1 | A5:1 R:1 F5:1 C5:1 A4:2 R:2 | D5:1 F5:1 A5:1 F5:1 D5:1 F5:1 G#5:1 B5:1 | E5:6 R:2'},
 {inst:'pizz',w:'triangle',v:.17,s:BKS_CH.map(c=>{const r=chord(c,2).bass;return nm(r)+':1 R:1 '+nm(r+7)+':1 R:1 '+nm(r+12)+':1 R:1 '+nm(r+7)+':1 R:1';}).join(' | ')},
 {inst:'drums',w:'noise',v:.016,s:drums('h...h.h.r...h...',8)},
],{alias:'bgm16'});
// 17 dungeon "under the stone" — low ostinato, water drops
song('dungeon_under',84,[
 {inst:'cello',w:'triangle',v:.19,s:rep('E2:1 E2:1 B2:1 E2:1 G2:1 E2:1 F#2:1 D2:1',4)+' '+rep('C2:1 C2:1 G2:1 C2:1 D2:1 C2:1 B1:1 D2:1',2)+' '+rep('E2:1 E2:1 B2:1 E2:1 G2:1 E2:1 F#2:1 D2:1',2)},
 {inst:'horn',w:'square',v:.03,s:'R:8 | B4:4 G4:2 A4:2 | B4:6 R:2 | R:8 | C5:4 B4:2 G4:2 | A4:6 R:2 | G4:2 F#4:2 E4:2 D4:2 | E4:8'},
 {inst:'celesta',w:'sine',v:.05,s:'R:3 B6:.5 R:4.5 | R:6 E7:.5 R:1.5 | R:2 G6:.5 R:5.5 | R:8 | R:5 B6:.5 R:2.5 | R:1 D7:.5 R:6.5 | R:8 | R:4 E7:.5 R:3.5'},
],{alias:'bgm17'});
// 18 dungeon "archive of memory" — celesta + choir, mysterious
const ARC_CH=['Em','Cmaj7','Am','B7','Em','Cmaj7','Am7','B'];
song('dungeon_archive',80,[
 {inst:'celesta',w:'sine',v:.08,s:arp(ARC_CH,[0,1,2,3,2,1,0,2],1,5)},
 {inst:'flute',w:'triangle',v:.12,s:'B4:4 E5:4 | G5:4 F#5:2 E5:2 | C5:4 E5:4 | D#5:8 | B4:4 E5:4 | G5:2 A5:2 B5:4 | A5:2 G5:2 E5:2 C5:2 | B4:8'},
 {inst:'choir',w:'square',v:.016,s:pad(ARC_CH,1,4)},
 {inst:'tribass',w:'triangle',v:.12,s:bass(ARC_CH,'root',2)},
],{alias:'bgm18'});
// 19 royal castle — tense strings (and a percussion-only stealth version)
const CAS2_CH=['Gm','Gm','Eb','D','Gm','Cm','D','D7'];
song('royal_castle',100,[
 {inst:'strings',w:'square',v:.04,s:'G4:3 Bb4:1 D5:2 G5:2 | F#5:4 D5:4 | Eb5:3 D5:1 C5:2 Bb4:2 | A4:6 R:2 | G4:2 Bb4:2 D5:2 G5:2 | Eb5:3 C5:1 G4:4 | A4:2 Bb4:2 C5:2 D5:2 | F#4:6 R:2'},
 {inst:'tremolo',w:'sawtooth',v:.014,s:CAS2_CH.map(c=>{const n=chord(c,3);return rep(nm(n[0])+':.5 '+nm(n[1])+':.5',8);}).join(' | ')},
 {inst:'cello',w:'triangle',v:.18,s:bass(CAS2_CH,'oct',2)},
 {inst:'drums',w:'noise',v:.02,s:drums('k.....k.s.......',8)},
],{alias:'bgm19'});
song('royal_castle_stealth',100,[
 {inst:'drums',w:'noise',v:.022,s:drums('k.....k.s.....h.',8)},
 {inst:'pizz',w:'triangle',v:.12,s:rep('G2:1 R:3 G2:1 R:3',4)+' '+rep('D2:1 R:3 D2:1 R:3',4)},
]);
// 20 graveyard of overwrites — one phrase in canon, each voice slightly out of step (loop made audible)
const GRV='E5:2 D5:2 B4:2 G4:2 | A4:4 B4:2 D5:2 | E5:2 G5:2 F#5:2 D5:2 | E5:8';
song('overwrite_graveyard',90,[
 {inst:'flute',w:'triangle',v:.13,s:rep(GRV,3)},
 {inst:'pulse12',w:'square',v:.022,s:'R:3 '+rep(GRV,3)},
 {inst:'ocarina',w:'sine',v:.07,s:'R:7 '+rep(tr(GRV,-12),3)},
 {inst:'tribass',w:'triangle',v:.12,s:rep('E2:8 C2:8 D2:8 E2:8',3)},
],{alias:'bgm20',L:96});
// 21 final tower — solemn; floors 2-4 drop instruments (tower_1..4 stems)
const TOW_CH=['Am','F','G','Em','F','Dm','E','E7'];
const TOW_M='A4:4 C5:2 E5:2 | F5:4 E5:2 D5:2 | D5:4 B4:2 G4:2 | E5:8 | C5:4 D5:2 E5:2 | F5:2 E5:2 D5:2 A4:2 | B4:4 E5:4 | G#4:8';
const towerCh=[{inst:'strings',w:'triangle',v:.15,s:TOW_M},{inst:'choir',w:'square',v:.02,s:pad(TOW_CH,1,4)},{inst:'choir',w:'square',v:.018,s:pad(TOW_CH,2,4)},{inst:'cello',w:'triangle',v:.17,s:bass(TOW_CH,'root',2)},{inst:'drums',w:'noise',v:.016,s:drums('k.......t...t...',8)}];
song('final_tower',76,towerCh,{alias:'bgm21'});
song('final_tower_2',76,towerCh.filter((c,i)=>i!==4));
song('final_tower_3',76,towerCh.filter((c,i)=>i===0||i===3));
song('final_tower_4',76,[towerCh[0]]);
D.songs.final_tower_1=D.songs.final_tower;
// 22 end-roll corridor — the fake-ending motif played backwards, then righting itself into the crown theme
const rev=s=>str(toks(s).reverse());
song('endroll_corridor',92,[
 {inst:'flute',w:'triangle',v:.14,s:rev(CROWN_A)+' | '+CROWN_A},
 {inst:'harp',w:'square',v:.02,s:arp([...CROWN_CH_A].reverse(),[2,1,0,1],2,4)+' | '+arp(CROWN_CH_A,[0,1,2,1],2,4)},
 {inst:'tribass',w:'triangle',v:.15,s:bass([...CROWN_CH_A].reverse(),'root',2)+' | '+bass(CROWN_CH_A,'half',2)},
],{alias:'bgm22'});
// 23 battle "you're on!" — fast, brass & guitar
const BAT_CH=['Em','C','D','B','Em','C','Am','B7'];
song('battle_main',172,[
 {inst:'brass',w:'square',v:.052,s:'E5:1 G5:1 B5:2 A5:1 G5:1 F#5:2 | E5:2 G5:2 C6:4 | D6:1 C6:1 B5:1 A5:1 F#5:2 D5:2 | D#5:6 B4:2 | E5:1 G5:1 B5:2 E6:2 D6:2 | C6:2 B5:1 A5:1 G5:4 | A5:1 B5:1 C6:2 E6:2 C6:2 | B5:4 D#6:4 | '+
   'E6:2 B5:2 G5:2 E5:2 | C6:2 G5:2 E5:2 C5:2 | D6:2 A5:2 F#5:2 D5:2 | B5:3 A5:1 F#5:2 D#5:2 | E5:1 F#5:1 G5:1 A5:1 B5:2 E6:2 | C6:3 B5:1 A5:2 G5:2 | F#5:2 A5:2 C6:2 E6:2 | D#6:4 B5:4'},
 {inst:'guitar',w:'sawtooth',v:.016,s:[...BAT_CH,...BAT_CH].map(c=>{const n=chord(c,3);return rep(nm(n[0])+':.5 '+nm(n[2])+':.5',8);}).join(' | ')},
 {inst:'bass',w:'triangle',v:.2,s:bass([...BAT_CH,...BAT_CH],'oct',2)},
 {inst:'drums',w:'noise',v:.03,s:drums('k.h.s.hkk.hks.h.',16)},
],{alias:'bgm23'});
// 24 victory fanfare — short; ends on the "curtain falls" sweep
song('victory_main',150,[
 {inst:'brass',w:'square',v:.065,s:'E5:1 E5:1 E5:1 E5:3 C5:2 | D5:2 E5:1 D5:1 E5:6 | R:4 G5:1 A5:1 B5:2 | C6:8'},
 {inst:'pulse',w:'square',v:.03,s:'C5:1 C5:1 C5:1 C5:3 A4:2 | B4:2 C5:1 B4:1 C5:6 | R:4 D5:1 F5:1 G5:2 | E5:8'},
 {inst:'tribass',w:'triangle',v:.2,s:'C3:1 C3:1 C3:1 C3:3 A2:2 | G2:2 G2:1 G2:1 C3:6 | R:4 G2:1 G2:1 G2:2 | C3:8'},
 {inst:'drums',w:'noise',v:.03,s:drums('s.s.s.s...k.k...',1,.5)+' '+drums('k.......',1,1)+' '+drums('..ssk.k.',1,.5)+' '+drums('cccccccc',1,1)},
],{loop:false,alias:'bgm24'});
// 25 boss "opening night" — heavy drums, organ
const BOS_CH=['Dm','Dm','Bb','A','Dm','Gm','Bb','A'];
song('boss_main',150,[
 {inst:'organ',w:'sawtooth',v:.034,s:'D5:2 A5:2 F5:2 D5:2 | E5:2 F5:2 G5:2 A5:2 | Bb5:4 A5:2 G5:2 | A5:6 C#5:2 | D5:2 F5:2 A5:2 D6:2 | C6:2 Bb5:2 G5:4 | F5:2 G5:2 Bb5:2 D6:2 | C#6:8'},
 {inst:'arp',w:'square',v:.022,s:arp(BOS_CH,[0,1,2,1],.5,4)},
 {inst:'bass',w:'triangle',v:.21,s:bass(BOS_CH,'gallop',2)},
 {inst:'drums',w:'noise',v:.034,s:drums('k.k.s..kk.k.s.s.',8)},
 {inst:'strings',w:'sawtooth',v:.024,s:pad(BOS_CH,1,4)},  // + string pad
],{alias:'bgm25'});
// 26 the hero — bright melody, unsettling harmony (+ broken arrangement for the late fight)
song('hero_theme',132,[
 {inst:'brass',w:'square',v:.05,s:HERO_M},
 {inst:'arp',w:'square',v:.02,s:arp(HERO_CH,[0,1,2,1],1,4)},
 {inst:'bass',w:'triangle',v:.19,s:bass(HERO_CH,'oct',2)},
 {inst:'drums',w:'noise',v:.024,s:drums('k...s...k.k.s...',8)},
 {inst:'strings',w:'sawtooth',v:.024,s:pad(HERO_CH,1,4)},  // + string pad
],{alias:'bgm26'});
song('hero_theme_broken',120,[
 {inst:'pulse',w:'square',v:.05,s:holes(HERO_M,[0,1,3,4,6]).replace(/B5:3/,'C6:3')},
 {inst:'tremolo',w:'sawtooth',v:.016,s:arp(HERO_CH.map(c=>c.replace(/^E$/,'Em')),[0,2,1,3],.5,3)},
 {inst:'bass',w:'triangle',v:.19,s:bass(HERO_CH,'pump',1)},
 {inst:'drums',w:'noise',v:.03,s:drums('k.ks..k.s.k.ss..',8)},
]);
// 27 the conqueror — oppressive march (+ serpent version in 7/8)
const CON_CH=['Cm','Cm','Ab','G','Cm','Fm','G','G'];
song('conqueror',104,[
 {inst:'brass',w:'sawtooth',v:.032,s:'C5:3 C5:1 G5:4 | Eb5:3 D5:1 C5:4 | Ab4:3 C5:1 Eb5:4 | D5:6 B4:2 | C5:2 Eb5:2 G5:2 C6:2 | Ab5:3 G5:1 F5:4 | D5:2 Eb5:2 F5:2 D5:2 | B4:8'},
 {inst:'horn',w:'square',v:.024,s:pad(CON_CH,1,4)},
 {inst:'tuba',w:'triangle',v:.21,s:bass(CON_CH,'r5',2)},
 {inst:'drums',w:'noise',v:.036,s:drums('k.k.s...k.k.s.ss',8)},
],{alias:'bgm27'});
song('conqueror_serpent',132,[
 {inst:'brass',w:'sawtooth',v:.032,s:'C5:2 Eb5:2 G5:1 F5:1 Eb5:1 | D5:2 B4:2 G4:3 | Ab4:2 C5:2 Eb5:1 D5:1 C5:1 | B4:4 G4:3 | C5:2 G5:2 C6:1 B5:1 G5:1 | Ab5:2 F5:2 D5:3 | Eb5:2 D5:2 C5:1 B4:1 Ab4:1 | G4:7'},
 {inst:'bass',w:'triangle',v:.21,s:'C2:1 C2:1 G2:1 C2:1 C2:1 G2:1 Bb2:1 | '.repeat(1)+'G1:1 G1:1 D2:1 G1:1 G1:1 D2:1 F2:1 | Ab1:1 Ab1:1 Eb2:1 Ab1:1 Ab1:1 Eb2:1 G2:1 | G1:1 G1:1 D2:1 G1:1 B1:1 D2:1 G2:1 | C2:1 C2:1 G2:1 C2:1 C2:1 G2:1 Bb2:1 | F1:1 F1:1 C2:1 F1:1 F1:1 C2:1 Eb2:1 | Ab1:1 Ab1:1 Eb2:1 Ab1:1 Ab1:1 Eb2:1 G2:1 | G1:1 G1:1 D2:1 G1:1 B1:1 D2:1 G2:1'},
 {inst:'drums',w:'noise',v:.036,s:drums('k.s.k.ss.s.k.k',8)},
]);
// 28 the narrator — refined chamber music that slowly warps
const NAR_CH=['F','C/E','Dm','A/C#','Bb','F/A','Gm7','C7'];
const NAR_M='A5:3 G5:1 F5:2 C5:2 | E5:4 G5:2 C6:2 | F5:2 E5:2 D5:2 A4:2 | C#5:6 E5:2 | D5:2 F5:2 Bb5:2 A5:2 | A5:3 G5:1 F5:2 C5:2 | Bb4:2 D5:2 G5:2 F5:2 | E5:6 C5:2';
song('narrator',90,[
 {inst:'strings',w:'triangle',v:.14,s:NAR_M+' | '+tr(NAR_M,1)},
 {inst:'pluck',w:'square',v:.02,s:arp(NAR_CH,[0,1,2,1],1,4)+' | '+arp(NAR_CH,[0,1,2,1],1,4)},
 {inst:'cello',w:'triangle',v:.15,s:bass(NAR_CH,'half',2)+' | '+bass(NAR_CH,'pump',2)},
],{alias:'bgm28'});
// 29 FIN — choir & orchestra; the protagonist's theme breaks in (see millefolia)
const FIN_CH=['Cm','Ab','Eb','Bb','Fm','Ab','G','G7'];
song('fin_battle',144,[
 {inst:'brass',w:'sawtooth',v:.03,s:'G4:2 C5:2 Eb5:2 G5:2 | Ab5:4 G5:2 F5:2 | G5:2 Bb5:2 Eb6:4 | D6:4 Bb5:4 | C6:2 Ab5:2 F5:2 C5:2 | Eb5:4 Ab5:4 | G5:2 F5:2 Eb5:2 D5:2 | B4:8 | '+tr(CROWN_A,0)},
 {inst:'strings',w:'square',v:.022,s:pad(FIN_CH,1,4)+' '+arp(CROWN_CH_A,[0,1,2,1],1,4)},
 {inst:'arp',w:'square',v:.018,s:arp(FIN_CH,[0,2,1,2],.5,4)+' | '+pad(CROWN_CH_A,2,4)},
 {inst:'bass',w:'triangle',v:.21,s:bass(FIN_CH,'gallop',2)+' | '+bass(CROWN_CH_A,'oct',2)},
 {inst:'drums',w:'noise',v:.032,s:drums('k.h.s.hkk.hks.h.',16)},
 {inst:'choir',w:'sawtooth',v:.03,s:pad(FIN_CH,0,4)+' '+pad(CROWN_CH_A,0,4)},  // + choir pad
],{alias:'bgm29'});
// 30 Mirka's theme — music box & cello (quiet) / stage (lively) arrangements
song('mirka_theme',80,[
 {inst:'musicbox',w:'sine',v:.09,s:tr(MIRKA_A+' | '+MIRKA_B,12)},
 {inst:'cello',w:'triangle',v:.15,s:bass(MIRKA_CH,'half',2)},
 {inst:'harp',w:'square',v:.014,s:arp(MIRKA_CH,[0,1,2,1],2,4)},
],{alias:'bgm30'});
song('mirka_theme_stage',132,[
 {inst:'lead',w:'square',v:.05,s:MIRKA_A+' | '+MIRKA_B},
 {inst:'pluck',w:'square',v:.022,s:arp(MIRKA_CH,[0,1,2,1],1,4)},
 {inst:'bass',w:'triangle',v:.19,s:bass(MIRKA_CH,'oct',2)},
 {inst:'drums',w:'noise',v:.024,s:drums('k...s...k.k.s...',16)},
]);
// 31 Millefolia — the crown theme played warmly and straight (true title, finale)
song('millefolia',92,[
 {inst:'strings',w:'triangle',v:.16,s:CROWN},
 {inst:'horn',w:'square',v:.03,s:'R:8 R:8 R:8 R:8 R:8 R:8 R:8 R:8 | '+tr(CROWN_B,-12)},
 {inst:'harp',w:'square',v:.018,s:arp(CROWN_CH,[0,1,2,3,2,1],1,4)},
 {inst:'cello',w:'triangle',v:.16,s:bass(CROWN_CH,'half',2)},
 {inst:'drums',w:'noise',v:.014,s:drums('k.......k...s...',16)},
 {inst:'choir',w:'sawtooth',v:.024,s:pad(CROWN_CH,1,4)},  // + choir pad
],{alias:'bgm31'});
// 32 unease — low string tremolo
song('ominous',66,[
 {inst:'tremolo',w:'sawtooth',v:.014,s:rep('D3:.5 Eb3:.5',16)+' '+rep('C3:.5 Db3:.5',16)},
 {inst:'tribass',w:'triangle',v:.14,s:'D2:8 Bb1:8 | C2:8 A1:8'},
 {inst:'choir',w:'square',v:.02,s:'R:4 A4:4 | Bb4:6 R:2 | R:4 G4:4 | F#4:8'},
],{alias:'bgm32'});
// 33 urgency — fast ostinato
song('urgent',160,[
 {inst:'pluck',w:'square',v:.03,s:rep('E4:.5 E4:.5 G4:.5 E4:.5 A4:.5 E4:.5 G4:.5 E4:.5',2)+' '+rep('F4:.5 F4:.5 A4:.5 F4:.5 B4:.5 F4:.5 A4:.5 F4:.5',2)},
 {inst:'bass',w:'triangle',v:.2,s:rep('E2:1 E2:1 E3:1 E2:1',4)+' '+rep('F2:1 F2:1 F3:1 F2:1',4)},
 {inst:'strings',w:'sawtooth',v:.02,s:'B5:8 C6:8 | A5:8 B5:8'},
 {inst:'drums',w:'noise',v:.03,s:drums('k.hhs.hhk.hhs.hs',4)},
],{alias:'bgm33'});
// 34 slapstick — bassoon & piccolo
const SLP_CH=['C','G7','C','F','C','G7','D7','G'];
song('slapstick',140,[
 {inst:'flute',w:'square',v:.045,s:'G5:1 R:1 E6:1 R:1 C6:1 R:1 G5:1 R:1 | F5:1 G5:1 A5:1 B5:1 C6:2 R:2 | E5:1 R:1 C6:1 R:1 G5:1 R:1 E5:1 R:1 | A5:3 C6:1 F5:4 | G5:1 R:1 E6:1 D6:1 C6:1 B5:1 A5:1 G5:1 | F5:2 B5:2 D6:4 | F#5:1 A5:1 C6:1 A5:1 F#5:1 A5:1 D6:2 | B5:4 R:4'},
 {inst:'reed',w:'triangle',v:.2,s:SLP_CH.map(c=>{const r=chord(c,2).bass;return nm(r)+':1 R:1 '+nm(r+7)+':1 R:1 '+nm(r+4)+':1 R:1 '+nm(r+7)+':1 R:1';}).join(' | ')},
 {inst:'drums',w:'noise',v:.02,s:drums('k...s.h.k.k.s...',8)},
],{alias:'bgm34'});
// 35 melancholy — piano solo
const MEL_CH=['Fmaj7','Em7','Dm7','Cmaj7','Bbmaj7','Am7','Dm7','G'];
song('melancholy',68,[
 {inst:'piano',w:'triangle',v:.14,s:'A4:3 G4:1 F4:2 E4:2 | G4:6 R:2 | F4:3 E4:1 D4:2 C4:2 | E4:6 R:2 | D4:2 F4:2 A4:2 C5:2 | B4:4 A4:2 E4:2 | F4:2 A4:2 D5:3 C5:1 | B4:8'},
 {inst:'epiano',w:'sine',v:.06,s:arp(MEL_CH,[0,1,2,3],2,3)},
 {inst:'pad',w:'sawtooth',v:.02,s:pad(MEL_CH,1,4)},  // + very soft pad
],{alias:'bgm35'});
// 36 family — gentle music box
const FAM_CH=['F','Am','Bb','F','Gm','C','F','C'];
song('family',84,[
 {inst:'musicbox',w:'sine',v:.09,s:'C6:2 A5:2 F5:2 A5:2 | E6:4 C6:4 | D6:2 C6:2 Bb5:2 A5:2 | C6:6 R:2 | Bb5:2 A5:2 G5:2 Bb5:2 | E5:4 G5:4 | A5:2 C6:2 F6:3 E6:1 | C6:8'},
 {inst:'harp',w:'triangle',v:.12,s:arp(FAM_CH,[0,2,1,2],2,3)},
 {inst:'pad',w:'sawtooth',v:.02,s:pad(FAM_CH,1,4)},  // + soft pad and bass
 {inst:'tribass',w:'triangle',v:.1,s:bass(FAM_CH,'half',2)},
],{alias:'bgm36'});
// 37 a small blessing — bells & flute (wedding)
const BLS_CH=['G','C','D','G','Em','C','D','G'];
song('blessing',100,[
 {inst:'flute',w:'triangle',v:.15,s:'D5:2 G5:2 B5:3 A5:1 | G5:2 E5:2 C5:4 | D5:2 F#5:2 A5:3 G5:1 | F#5:6 R:2 | E5:2 G5:2 B5:2 E6:2 | D6:2 C6:2 E5:4 | F#5:2 A5:2 D6:2 C6:2 | B5:8'},
 {inst:'bell',w:'sine',v:.07,s:BLS_CH.map(c=>{const n=chord(c,5);return nm(n[0])+':2 '+nm(n[2])+':2 '+nm(n[1])+':2 R:2';}).join(' | ')},
 {inst:'tribass',w:'triangle',v:.13,s:bass(BLS_CH,'half',2)},
 {inst:'strings',w:'sawtooth',v:.022,s:pad(BLS_CH,1,4)},  // + string pad
],{alias:'bgm37'});
// 38 prison — low cello, a little comic
song('prison',88,[
 {inst:'cello',w:'triangle',v:.19,s:'A2:2 R:1 A2:1 C3:2 E3:2 | D3:3 C3:1 B2:4 | F2:2 R:1 F2:1 A2:2 C3:2 | E3:4 E2:4 | A2:2 R:1 A2:1 C3:2 E3:2 | G3:3 F3:1 E3:2 D3:2 | C3:2 B2:2 A2:2 G#2:2 | A2:8'},
 {inst:'pizz',w:'square',v:.02,s:'R:6 E5:1 F5:1 | E5:2 R:6 | R:6 F5:1 G5:1 | G#5:2 R:6 | R:6 E5:1 F5:1 | E5:2 R:6 | R:4 B4:1 C5:1 D5:1 E5:1 | A4:2 R:6'},
 {inst:'drums',w:'noise',v:.012,s:drums('k.......h...h...',8)},
],{alias:'bgm38'});
// 39 three years ago — quiet piano version of the crown theme
song('three_years_ago',70,[
 {inst:'piano',w:'triangle',v:.13,s:CROWN_A},
 {inst:'epiano',w:'sine',v:.05,s:arp(CROWN_CH_A,[0,1,2,1],2,3)},
 {inst:'pad',w:'sawtooth',v:.018,s:pad(CROWN_CH_A,1,4)},  // + very soft pad
],{alias:'bgm39'});
// 40 flying theatre-ship — starts with an orchestra tuning, then soars
const SHP_CH=['A','E','F#m','D','A','E','D','E'];
song('nocturne_ship',138,[
 {inst:'brass',w:'square',v:.05,s:'A4:8 | A4:8 | E5:2 A5:2 C#6:3 B5:1 | A5:2 G#5:2 E5:4 | F#5:2 A5:2 C#6:2 F#6:2 | E6:4 D6:2 C#6:2 | D6:2 C#6:2 B5:2 A5:2 | B5:6 E5:2 | A5:2 C#6:2 E6:3 D6:1 | C#6:2 B5:2 G#5:4 | A5:2 B5:2 C#6:2 D6:2 | E6:8'},
 {inst:'bass',w:'triangle',v:.12,s:'A3:8 | E4:4 A3:4 | '+bass(SHP_CH,'oct',2)+' | '+bass(['F#m','E','D','A'],'oct',2)},
 {inst:'harp',w:'square',v:.02,s:'R:16 | '+arp([...SHP_CH,'F#m','E','D','A'],[0,1,2,1],1,4)},
 {inst:'drums',w:'noise',v:.024,s:'R:16 '+drums('k.h.s.h.k.k.s.h.',12)},
],{alias:'bgm40'});
// 41 game over — short, not too sad; leaves a pause at the end for a line of dialogue
song('gameover_main',72,[
 {inst:'flute',w:'triangle',v:.15,s:'E5:2 C5:2 A4:2 B4:2 | C5:2 E5:2 D5:4 | C5:2 B4:2 G4:2 A4:2 | A4:8 | R:8'},
 {inst:'strings',w:'square',v:.02,s:pad(['Am','F','Dm','E'],1,4)+' A4:8 R:8'},
 {inst:'cello',w:'triangle',v:.13,s:'A2:8 F2:8 D2:8 E2:4 A2:4 R:8'},
],{loop:false,alias:'bgm41'});
// 42 blank stage — Mirka's theme and the crown theme alternate
song('blank_stage',96,[
 {inst:'flute',w:'triangle',v:.14,s:MIRKA_A+' | '+tr(CROWN_A,-3)},
 {inst:'harp',w:'square',v:.02,s:arp(MIRKA_CH.slice(0,8),[0,1,2,1],1,4)+' | '+arp(CROWN_CH_A.map(c=>({C:'A',F:'D',Dm:'Bm',Am:'F#m',G:'E'}[c]||c)),[0,1,2,1],1,4)},
 {inst:'tribass',w:'triangle',v:.15,s:bass(MIRKA_CH.slice(0,8),'half',2)+' | '+bass(CROWN_CH_A.map(c=>({C:'A',F:'D',Dm:'Bm',Am:'F#m',G:'E'}[c]||c)),'half',2)},
],{alias:'bgm42'});
// 43 hidden boss "first draft" — Valgold's theme as a naive pencil sketch, but the most violent track
song('draft_boss',184,[
 {inst:'raw',w:'sine',v:.1,s:'C5:2 Eb5:2 G5:2 C6:2 | B5:3 Ab5:1 G5:2 F5:2 | Eb5:2 F5:2 G5:2 Ab5:2 | C6:6 Bb5:2 | Ab5:2 G5:2 F5:2 Ab5:2 | G5:3 F5:1 D5:4 | Eb5:2 D5:2 C5:2 Eb5:2 | D5:2 B4:2 G4:4'},
 {inst:'arp',w:'square',v:.03,s:arp(VAL_CH,[0,2,1,3],.5,3)},
 {inst:'bass',w:'sawtooth',v:.022,s:bass(VAL_CH,'gallop',2)},
 {inst:'drums',w:'noise',v:.04,s:drums('kkhsk.hskkhsk.ss',8)},
],{alias:'bgm43'});
// 44 "♪ (undecided)" — intentionally silent
song('undecided',60,[{inst:'raw',w:'sine',v:0,s:'R:8'}],{alias:'bgm44'});

/* engine default slots: route the generic battle/boss/victory/game-over music to this pack's tracks */
D.songs.battle=D.songs.battle_main;D.songs.boss=D.songs.boss_main;D.songs.victory=D.songs.victory_main;D.songs.gameover=D.songs.gameover_main;
/* track names for the music settings screen (neutral, spoiler-free). Order = list order. */
D.songNames=Object.assign(D.songNames||{},{
  brave_crown:'序曲',eve_of_battle:'前夜',valgold_battle:'ボス戦2',fake_ending:'結び',sebuten:'テーマソング',sebuten_jingle:'テーマソング（ジングル）',
  snowfield:'雪原',field_main:'フィールド1',field_blank:'フィールド2',yarare_village:'村1',mitra_village:'村2',capital:'都',
  triumph_march:'行進曲',kanna:'村3',botsukai:'フィールド3',casino:'カジノ',dungeon_backstage:'ダンジョン1',dungeon_under:'ダンジョン2',
  dungeon_archive:'ダンジョン3',royal_castle:'城',royal_castle_stealth:'城（打楽器）',overwrite_graveyard:'ダンジョン4',
  final_tower:'塔',final_tower_2:'塔（2）',final_tower_3:'塔（3）',final_tower_4:'塔（4）',endroll_corridor:'回廊',
  battle_main:'戦闘',victory_main:'勝利',boss_main:'ボス戦1',hero_theme:'主題A',hero_theme_broken:'主題A（別アレンジ）',
  conqueror:'重い行進',conqueror_serpent:'重い行進（7拍子）',narrator:'室内楽',fin_battle:'ボス戦3',mirka_theme:'オルゴール',
  mirka_theme_stage:'オルゴール（にぎやか）',millefolia:'主題B',ominous:'不穏',urgent:'緊迫',slapstick:'ドタバタ',melancholy:'哀愁',
  family:'やすらぎ',blessing:'祝福',prison:'ひそやか',three_years_ago:'回想',nocturne_ship:'大空',gameover_main:'ゲームオーバー',
  blank_stage:'間奏',draft_boss:'ボス戦4',undecided:'（無音）',
});
})();
