/* art_party.js — the seven party members (field 4-dir walk, battle poses, outfit variants) + savepoint objects + portraits.
   Hand-shaded flat palettes (4 tones per material, light from the upper left); the engine adds the selective outline.
   Sprite ids are listed in data/main/ASSET_IDS.md. */
(()=>{
'use strict';
const G=window.GAME,D=G.def,A=G.art2,ov=G.gfx.ov;
const SK={1:'#ffe6c4',2:'#f4c090',3:'#d08a60',4:'#8e5040',k:'#1c1428',z:'#ffffff'};
/* lift the left foot (rows 21-23, cols 0-7) one pixel: front/back walking frame (engine mirrors it for the other foot) */
const liftL=(rows,from=20)=>{const o={};for(let y=from;y<24;y++){const src=y<23?rows[y+1]:'................';const cur=rows[y];o[y]=src.slice(0,8)+cur.slice(8);}return o;};
const REG=[];
function hero(id,d){
  const spec={type:'hero',pal:{...SK,...d.pal},F:d.F,S:d.S,B:d.B,
    stepF:d.stepF||liftL(d.F),stepB:d.stepB||liftL(d.B),stepS:d.stepS,stepS2:d.stepS2,
    battle:{side:d.btS||d.S,ko:d.ko,armless:d.armless,stepS:d.stepS,wStand:d.wStand,attack:d.attack,cast:d.cast,kneel:d.kneel,victory:d.victory}};
  D.sprites[id]=spec;REG.push(id);return spec;}
/* variant = same rows, palette changes and/or row overlays per view */
function variant(id,base,o={}){
  const b=D.sprites[base];const ovl=(r,x)=>x?ov(r,x):r;
  const s={...b,pal:{...b.pal,...(o.pal||{})},F:ovl(b.F,o.F),S:ovl(b.S,o.S),B:ovl(b.B,o.B),battle:{...b.battle,side:ovl(b.battle.side,o.S||o.btS),...(o.battle||{})}};
  if(o.rows)Object.assign(s,o.rows);
  if(o.palFn)s.pal=o.palFn(s.pal);
  D.sprites[id]=s;REG.push(id);return s;}

/* ======================================================================================================
   1. SHIORI ({PLAYER}) — mass-produced soldier: brown leather helm pulled over the eyes, beige gambeson,
      brown boots, crude sword at the hip, thin red bookmark ribbon streaming from the back like a scarf.
   ====================================================================================================== */
const SHI_PAL={
 i:'#d09a5c',j:'#a8703c',l:'#7a4a24',m:'#4a2812',          // leather helm
 x:'#e8dcb4',w:'#a89870',                                 // helm band / stitching
 e:'#fbf0d0',f:'#e4cc98',g:'#bc9e6a',h:'#866a44',          // gambeson
 n:'#a8703c',o:'#7e4c26',p:'#563018',q:'#36190a',          // belt / boots
 r:'#ff6a6a',s:'#e02c40',t:'#94142c',                      // bookmark ribbon
 u:'#9a8c7c',v:'#6a5e54',                                  // trousers
 a:'#f6f8ff',b:'#c4c8dc',c:'#8c90aa',d:'#5a5e7a',y:'#ecc464',
};
const SHI_F=[
"................",
"......ijjj......",
".....iiiijjl....",
"....iiiiijjjl...",
"...iiiixijjjlm..",
"...iiiixijjjlm..",
"..xxxxxxxwwwwww.",
"..mlllllllllllm.",
"...44444444344..",
"...1222222233...",
"...1222kk2233..r",
"....2222233...rs",
"....ef3333gg.rst",
"..eeefffffggghs.",
".eeffefffffgghh.",
".effgefffffghgh.",
".1fgnnnynnoogh3.",
".12efffyffffg34.",
"...efffffffggh..",
"...ef.uuvv..gh..",
"...uuuu..vvvv...",
"...uuu....vvv...",
"...nno....opp...",
"..nnoo....oppq..",
];
const SHI_S=[
"................",
"......ijjj......",
".....iiiijjl....",
"....iiiiijjjl...",
"...iiiiiijjjlm..",
"...iiiiixxjjlm..",
".xxxxxxxxwwwwm..",
"..lmmmmllllllm..",
"...44444jjjlm...",
"..122222lllm....",
"..12k2223lm.....",
"...22223mm......",
"....33fgg.rrs...",
"...eefffggh.rss.",
"...efffffghh..st",
"...effe1fggh....",
"...efe12fggh....",
"...nnyynooop....",
"...efffffggh....",
"....effffgh.....",
"....uuu.vvv.....",
"....uuu.vvv.....",
"....nno.opp.....",
"...nnno.oppq....",
];
const SHI_B=[
"................",
"......ijjj......",
".....iiiijjl....",
"....iiiiijjjl...",
"...iiiiiijjjlm..",
"...iiiiijjjjlm..",
"..xxxxxxxwwwwww.",
"..llllllllllllm.",
"...jjjjjjjllmm..",
"...ijjjjjjllm...",
"....llllllmm....",
".....ssrrss.....",
"....efsrrsgg....",
"..eeefsrrsggh...",
".eeffffrsfgghh..",
".effgffsrffghgh.",
".1fgnnnsrnoogh3.",
".12efffrsfffg34.",
"...effffsrfggh..",
"...ef.uustvgh...",
"...uuuu..tvvv...",
"...uuu....vvv...",
"...nno....opp...",
"..nnoo....oppq..",
];
const SHI_STEPS={20:"....uuu..vvv....",21:"...uuu....vvv...",22:"..nno.....opp...",23:".nnno......oppq."};
const SHI_STEPS2={20:"....uuuvv.......",21:".....uuvv.......",22:".....nnop.......",23:"....nnnopp......"};
/* ribbon sway: second frame variants (rows 10-14) */
const SHI_RIB_F={10:"...1222kk2233...",11:"....2222233...r.",12:"....ef3333gg.rs.",13:"..eeefffffggghst"};
const SHI_RIB_S={12:"....33fgg.rr....",13:"...eefffgghrss..",14:"...efffffghh.sst"};
/* battle layers (28x26 frame, body at x10,y2 facing left) */
const SWORD_STAND=[
"","","","","","","","","","","","","","","","",
"..........y",
"........abbby1",
".........cdx2",
".........cd",
"........cd",
".......cd",
"......cd",
];
const SWORD_ATTACK=[
"","","","","","","","","","","","","","","",
"",
".....y",
"aabbbby12nn",
"bccccdy34",
".....w",
];
const SWORD_CAST=[
"..........a",
"..........ab",
"..........ab",
"..........ab",
"..........ab",
"..........ab",
"..........ab",
".........yyyy",
"..........12",
"..........23e",
"...........ef",
"............eg",
];
const SWORD_KNEEL=[
"","","","","","","","","","","","","","","","",
"..........y",
".........yyy",
"..........12",
"..........ab",
"..........ab",
"..........ab",
"..........ab",
"..........ab",
"..........ab",
];
const SHI_KO=[
"",
"",
"",
"...ijjj",
"..iiijjjl",
".xiiiijjjl",
".xiiiijjjlm.eefffgg",
".xliiijjjlmeefffggghuuvvn",
".xl41222lmeffnnnooghuuvvoo",
"..m42222leffffffgghuuvvopp",
"...m4223..ef12fgg.rss..pq",
"........aabbbbccd....st",
];
const SHI_VICTORY=[ // hand to helm brim
"","","","","",
".........12",
"........e23",
"........ef",
".........ef",
];
hero('shiori',{pal:SHI_PAL,F:SHI_F,S:SHI_S,B:SHI_B,stepS:SHI_STEPS,stepS2:SHI_STEPS2,
  wStand:SWORD_STAND,attack:SWORD_ATTACK,cast:SWORD_CAST,kneel:SWORD_KNEEL,ko:SHI_KO,victory:SHI_VICTORY});


/* ---------- helpers ---------- */
const remap=(rows,m)=>rows.map(r=>r==null?r:[...r].map(c=>m[c]!=null?m[c]:c).join(''));
const remapO=(o,m)=>{if(!o)return o;const r={};for(const k in o)r[k]=remap([o[k]],m)[0];return r;};
const lay=(...layers)=>{const h=Math.max(...layers.map(l=>l.length));const out=[];for(let y=0;y<h;y++){const r=[...'................'];
  for(const L of layers){const s=L[y]||'';[...s].forEach((c,x)=>{if(c!=='.'&&c!==' ')r[x]=c==='_'?'.':c;});}out.push(r.join(''));}return out;};
/* battle layer from sparse [x,y,'str'] stamps (28x26 frame coords) */
const L=(...a)=>G.gfx.OV(...a);
/* whiten a hero for the chapter-6 "half erased" look: columns >= split are mapped to whitened duplicate letters */
const W_LET='ABCDEFGHIJLMNOPQRSTUVWXYZ';
function halfWhite(id,base,split=8,side='right'){
  const b=D.sprites[base];const pal={...b.pal};const map={};let n=0;
  const used=new Set();for(const k of ['F','S','B'])b[k].join('').split('').forEach(c=>used.add(c));
  for(const c of used){if(c==='.'||!pal[c])continue;const nc=W_LET[n++]||c;map[c]=nc;const l=A.lum(pal[c]);pal[nc]=l<.28?'#8a8a9c':A.mix('#ffffff','#d0d0dc',Math.max(0,.75-l));}
  const cut=rows=>rows.map(r=>[...r].map((c,x)=>((side==='right'?x>=split:x<split)&&map[c])?map[c]:c).join(''));
  const s={...b,pal,F:cut(b.F),S:cut(b.S),B:cut(b.B),stepF:b.stepF,stepB:b.stepB,battle:{...b.battle}};
  D.sprites[id]=s;REG.push(id);return s;}
const WEAP={
 sword:{wStand:SWORD_STAND,attack:SWORD_ATTACK,cast:SWORD_CAST,kneel:SWORD_KNEEL},
};

/* ======================================================================================================
   2. MIRKA — demon queen: small, long silver hair, two curled black horns, gold eyes, one fang,
      an oversized crimson cape that drags on the ground, black dress. Weapon: little black-gold sceptre.
   ====================================================================================================== */
const MIR_PAL={
 n:'#f8f8ff',o:'#d4d6ec',p:'#a2a4c8',q:'#6c6c96',            // silver hair
 a:'#7a6e92',b:'#4c4462',c:'#2e2944',d:'#19152a',            // horns
 i:'#ff7070',j:'#d82c40',l:'#9c1632',m:'#5c0a24',            // crimson cape
 x:'#ffe27a',w:'#b8861e',                                    // gold clasp / trim
 e:'#6a6084',f:'#463e5e',g:'#2c263e',h:'#1a1628',            // black dress
 y:'#ffcf30',u:'#c8a0ff',v:'#7a4ad0',                        // gold eyes, dark magic
};
const MIR_F=[
"................",
"...a........d...",
"..ab........cd..",
"..bb........cd..",
"...bc......cd...",
"....bcnnoocd....",
"...nnnnnnooopq..",
"...nnoonnnoopq..",
"...no1222223pq..",
"...n1y2222y3pq..",
"...n122k2z23pq..",
"...np2222233pqq.",
"..nopp3333.ppqq.",
".jiijjxwwxjjjll.",
".iijjjeffgjjjllm",
"ijjjj1effg4jjllm",
"ijjjjjeffgjjjllm",
"ijjjjefffggjjllm",
"ijjjjeffffgjjllm",
"ijjjjeffffgjjllm",
"jjjjjefffgghjllm",
"jjjjjggggghhjllm",
"jjjjlj.hh.hjlllm",
"lllllll..lllmmmm",
];
const MIR_S=[
"................",
"......a.........",
".....ab..a......",
".....bb..bc.....",
"......bc..c.....",
".......cnnoo....",
"....nnnnnooopq..",
"...nnnnnnooopq..",
"...n122onoopppq.",
"..1y222onooppq..",
"..12zk23oopppq..",
"...2223ooppppq..",
"....33.oppppqq..",
"....xeeijjjjllm.",
"....effijjjjjlm.",
"....ef1ijjjjjllm",
"....effgjjjjjllm",
"....effgijjjjllm",
"....efffgjjjjllm",
"...effffgijjjllm",
"...efffffgjjjlmm",
"...ggggghhjjjllm",
"....h..h.jjllllm",
"...hh.hh.lllllmm",
];
const MIR_B=[
"................",
"...a........d...",
"..ab........cd..",
"..bb........cd..",
"...bc......cd...",
"....bcnnoocd....",
"...nnnonnoopq...",
"...nnonnooppq...",
"...nnonnoopopq..",
"...nonnooppopq..",
"...nonnoopqopq..",
"...nonooppqoqq..",
"...noooppqqpqq..",
"..inooooppppqqj.",
".iijooopppqqjll.",
".iijjoppppqjjllm",
"iijjjjpppqjjjllm",
"iijjjjjpqjjjjllm",
"ijjjjjjjjjjjjllm",
"ijjjjjjjjjjjjllm",
"ijjjjjjjjjjjjllm",
"jjjjjjjjjjjjjllm",
"jjjjjjjjjjjjlllm",
"jjjjjjjjjjjllllm",
"llllllllllllmmmm",
];
const MIR_STEPF={21:"jjjjjggggghhjllm",22:"jjjjlj.hh..jlllm",23:"lllllll...llmmmm"};
const MIR_STEPB={22:"jjjjjjjjjjjlllm.",23:"lllllllllllmmmm."};
const MIR_STEPS={21:"...ggggghhjjjllm",22:"...h....hjjllllm",23:"..hh....hhlllmmm"};
const MIR_STEPS2={21:"...ggggghhjjjllm",22:".....hh..jjllllm",23:"....hhh.lllllmmm"};
const SCEP_STAND=L([13,9,'xx'],[12,10,'xjjw'],[13,11,'xw'],[14,12,'b'],[14,13,'b'],[14,14,'b'],[13,15,'1b'],[14,16,'c'],[14,17,'c'],[14,18,'c'],[14,19,'c'],[14,20,'d']);
const SCEP_ATTACK=L([0,15,'u'],[1,14,'uv'],[0,16,'vxx'],[2,16,'xjjwbbbbbcc12'],[2,17,'.xww'],[1,18,'u']);
const SCEP_CAST=L([10,0,'u.v'],[11,1,'xx'],[10,2,'xjjw'],[11,3,'xw'],[12,4,'b'],[12,5,'b'],[12,6,'b'],[12,7,'b'],[11,8,'12'],[12,9,'2f'],[12,10,'ef'],[13,11,'e'],[8,1,'u'],[14,0,'v'],[15,2,'u']);
const SCEP_KNEEL=L([11,11,'xx'],[10,12,'xjjw'],[11,13,'xw'],[12,14,'b'],[12,15,'b'],[11,16,'12'],[12,17,'b'],[12,18,'b'],[12,19,'c'],[12,20,'c'],[12,21,'c'],[12,22,'c'],[12,23,'d']);
const MIR_KO=[
"","","",
"...ab.....",
"..abcnnnoo..",
".bc.nnnnnooo.jjjjjjjjjj",
"...nnnn12223jjjjjjjjjjjjll",
"..nnnn1k22k3jeeffggjjjjlllm",
"..nnoo12z223jeffffgghjjllmm",
"...nnopp333jjjeeffgghhjlmm",
"....pppqqjjjjjjjjjjjjllmm",
".....qq..lllllllllllmmm",
];
const MIR_VICTORY=L([9,5,'12'],[10,6,'2f']);
hero('mirka',{pal:MIR_PAL,F:MIR_F,S:MIR_S,B:MIR_B,stepF:MIR_STEPF,stepB:MIR_STEPB,stepS:MIR_STEPS,stepS2:MIR_STEPS2,
  wStand:SCEP_STAND,attack:SCEP_ATTACK,cast:SCEP_CAST,kneel:SCEP_KNEEL,ko:MIR_KO,victory:MIR_VICTORY});

/* ======================================================================================================
   3. HONEST — tall skeleton butler: tailcoat, white gloves, monocle in the right socket, silver teapot.
   ====================================================================================================== */
const HON_PAL={
 a:'#fffcf2',b:'#ece0c8',c:'#c4b292',d:'#8a7858',            // bone
 e:'#626282',f:'#40405c',g:'#28283e',h:'#16162a',            // tailcoat
 s:'#ffffff',t:'#d4d8e8',r:'#d8283c',                        // shirt, bow tie
 w:'#ffffff',x:'#c4c8da',                                    // gloves
 y:'#f8d050',u:'#b08a20',                                    // monocle gold
 i:'#ffffff',j:'#d4d8ea',l:'#9a9eba',m:'#5e6284',            // teapot silver
 n:'#d88a3a',o:'#f4f8ff',                                    // tea, steam
};
const HON_F=[
"......abbb......",
".....abbbbbc....",
"....abbbbbbcc...",
"....bkkbbkkcc...",
"....ykkybkkcd...",
"....byybkbbcd...",
".....bkbkbkd....",
".....bbcbccd....",
"......cccdd.....",
".......bcd......",
".....essrsgg....",
"....eefsrrfggh..",
"...eeffsttfgggh.",
"..eefffsttffggh.",
"..eff.fsttf.fgh.",
"..ef..fsttf..gh.",
"..wx..efttfg.wx.",
"..ww..efttfg.ijj",
"......eff.ffgjjl",
"......ef...fgmlm",
"......ff...gg...",
"......ff...gg...",
"......ff...gg...",
".....hgg...ghh..",
];
const HON_S=[
".....abbb.......",
"....abbbbbc.....",
"...abbbbbbcc....",
"...bbbbbbbcc....",
"...ykbbbbbccd...",
"...yybbbbcccd...",
"...kbkbbbccd....",
"....kbkccdd.....",
".....cccdd......",
"......bcd.......",
".....rsseggh....",
".....rseeffgh...",
".....sseffggh...",
".....steffgghh..",
".....tefxfgghh..",
".....tfwwxggghh.",
".....efwxfgg.hh.",
".....effffgg..hh",
"......ef.fg.....",
"......ef.fg.....",
"......ff.gg.....",
"......ff.gg.....",
"......ff.gg.....",
".....hgg.ghh....",
];
const HON_B=[
"......abbb......",
".....abbbbbc....",
"....abbbbbbcc...",
"....abbbbbbcc...",
"....abbbbbccd...",
"....abbbbbccd...",
".....bbbbccd....",
".....cbccccd....",
"......cccdd.....",
".......bcd......",
".....eeffggg....",
"....eeffffgggh..",
"...eefffffggggh.",
"..eefffffffgggh.",
"..eff.fffff.fgh.",
"..ef..fffff..gh.",
"..wx..effffg.wx.",
"..ww..effffg.ww.",
"......effgffg...",
"......effgffg...",
"......ff.f.gg...",
"......ff...gg...",
"......ff...gg...",
".....hgg...ghh..",
];
const HON_STEPS={20:".....ff...gg....",21:"....ff.....gg...",22:"...ff.......gg..",23:"..hgg.......ghh."};
const HON_STEPS2={20:"......ffgg......",21:"......ffgg......",22:"......ffgg......",23:".....hgghh......"};
const TEA_STAND=L([10,16,'.jj'],[8,17,'l.ijjjlw'],[9,18,'iijjjlw'],[10,19,'jjlll'],[11,20,'mm']);
const TEA_ATTACK=L([2,13,'o'],[1,14,'o.o'],[6,14,'ijj'],[4,15,'lijjjj'],[3,16,'n.ijjjlww'],[3,17,'n..jjllxw'],[2,18,'n....mm'],[2,19,'n'],[1,20,'nn'],[0,21,'nnn']);
const TEA_CAST=L([9,0,'o'],[11,0,'o'],[10,1,'o'],[10,2,'.jj'],[8,3,'l.ijjjl'],[9,4,'iijjjl'],[10,5,'jjlll'],[11,6,'wx'],[11,7,'wx'],[12,8,'e'],[12,9,'ef']);
const TEA_KNEEL=L([8,20,'.jj'],[6,21,'l.ijjjl'],[7,22,'iijjjl'],[8,23,'jjllxw'],[9,24,'mmm']);
const HON_KO=[
"","","","","",
"..........eeffgggg",
"..abbc...eefffffggggff",
"abbbbbcd.eefffffgggffgghh",
"ykkybkcdbstfffffgggggghhh",
"ykybkbccdssttwxeffgg..ijl",
".bkbkccd.......ww....ijjl",
"..cccdd...............mm",
];
const HON_VICTORY=L([9,6,'.jj'],[8,7,'liijjl'],[9,8,'jjll'],[10,9,'wx'],[11,10,'e']);
hero('honest',{pal:HON_PAL,F:HON_F,S:HON_S,B:HON_B,stepS:HON_STEPS,stepS2:HON_STEPS2,
  wStand:TEA_STAND,attack:TEA_ATTACK,cast:TEA_CAST,kneel:TEA_KNEEL,ko:HON_KO,victory:HON_VICTORY});

/* ======================================================================================================
   4. PATTY — rookie reporter: orange short hair, freckles, deerstalker, pen behind the ear, shoulder bag,
      knee-length brown coat. Weapon: oversized fountain pen.
   ====================================================================================================== */
const PAT_PAL={
 n:'#ffbe6a',o:'#f48a34',p:'#c45c1a',q:'#7e3410',            // hair
 i:'#e4c48a',j:'#bc945a',l:'#8a6634',m:'#523a1c',            // deerstalker
 e:'#d0965c',f:'#a8703e',g:'#7c4c28',h:'#4c2c16',            // coat
 r:'#7ad88a',s:'#3e9a58',                                    // scarf
 t:'#6a5a7c',x:'#8a4c2a',w:'#542c16',                        // stockings, boots
 u:'#ecca8a',v:'#a8804a',                                    // satchel
 a:'#ffffff',b:'#d8dae8',c:'#4a5ad8',d:'#262c78',y:'#ffd860' // paper / pen
};
const PAT_F=[
"................",
".......ij.......",
".....iijjjl.....",
"....ijijjljl....",
"...ijjijlljlm...",
"..mijjjjjjjjlm..",
"...lnnnoooopl...",
"..cnoo1222oopq..",
"..nno1k22k3opq..",
"...no132233op...",
"....o122243pq...",
".....233333.....",
"....effrrsfgg...",
"...eefrssfvggh..",
"..eefffssuvfggh.",
"..eff.vfuvfggh..",
"..1ef.uvffgggh3.",
"..23fvuuvvffgh4.",
"...efuvvufffgh..",
"...efffffffggh..",
"...ee.tt.tt.gh..",
"......tt.tt.....",
".....xxw.xw.....",
"....xxww.xww....",
];
const PAT_S=[
"................",
"........ij......",
"......iijjl.....",
".....iijjjll....",
"...lijjjjjjllm..",
"..m..lnnoooolm..",
"....nno12oooopq.",
"...no12k2oocppq.",
"...n12223ooopq..",
"...12k23ooopqq..",
"....22243oppq...",
".....3333.......",
"......frrsgg....",
".....ufssfggh...",
".....uvffgggh...",
".....uvef1gghh..",
".....vvfe2ggghh.",
"......efffgggh..",
"......efffgggh..",
"......effffgghh.",
".......tt.tt....",
".......tt.tt....",
"......xxw.xw....",
".....xxww.xww...",
];
const PAT_B=[
"................",
".......ij.......",
".....iijjjl.....",
"....ijijjljl....",
"...ijjijlljlm...",
"..mijjjjjjjjlm..",
"...ljjlllllll...",
"...nnnoooooopq..",
"...nnooooooppq..",
"...noooooopppq..",
"....oopppppqq...",
".....3333333....",
"....efvffffgg...",
"...eefvfffgggh..",
"..eefffvfffggh..",
"..efffffvffggh..",
"..1effffuvfggh3.",
"..23fffuuvvfgh4.",
"...efffuvvufgh..",
"...efffffffggh..",
"...ee.tt.tt.gh..",
"......tt.tt.....",
".....xxw.xw.....",
"....xxww.xww....",
];
const PAT_STEPS={20:"......tt..tt....",21:".....tt....tt...",22:"....xxw....xw...",23:"...xxww....xww.."};
const PAT_STEPS2={20:".......tttt.....",21:"........ttt.....",22:"........xxw.....",23:".......xxwww...."};
const PEN_STAND=L([13,14,'y'],[12,15,'cd'],[12,16,'cd'],[11,17,'1cd'],[11,18,'cd'],[10,19,'cd'],[10,20,'d']);
const PEN_ATTACK=L([0,17,'yyccccccddd12'],[1,18,'.dddddddd.34'],[13,16,'e']);
const PEN_CAST=L([9,0,'aaab'],[8,1,'abbbbd'],[8,2,'abbbbd'],[8,3,'abbbbd'],[9,4,'bbbd'],[10,5,'12'],[11,6,'2e'],[11,7,'ef'],[12,8,'e']);
const PEN_KNEEL=L([11,17,'y'],[10,18,'cd'],[10,19,'1d'],[10,20,'cd'],[10,21,'cd'],[10,22,'cd'],[10,23,'d']);
const PAT_KO=[
"","","","",
"......ij",
"....iijjjl",
"...ijjjjjll.eeffgg",
"..mlnno122leeefffggh.tt..xx",
"...noo1k22keffrsfggggttxxww",
"...noo12223evvffggghh.tt.xw",
"....op22333uuv...........",
".....3333....cccdd",
];
hero('patty',{pal:PAT_PAL,F:PAT_F,S:PAT_S,B:PAT_B,stepS:PAT_STEPS,stepS2:PAT_STEPS2,
  wStand:PEN_STAND,attack:PEN_ATTACK,cast:PEN_CAST,kneel:PEN_KNEEL,ko:PAT_KO,victory:PEN_CAST});

/* ======================================================================================================
   5. LISETTE — princess knight: single blonde braid, blue eyes, royal-blue light armour, white cape, long spear.
   ====================================================================================================== */
const LIS_PAL={
 n:'#fff4b0',o:'#f8d464',p:'#d4a234',q:'#8c6418',            // blonde
 e:'#a8c8ff',f:'#5a8af0',g:'#2e58c0',h:'#182e70',            // royal blue armour
 x:'#ffe27a',w:'#c4922a',                                    // gold trim
 a:'#ffffff',b:'#e6e8f4',c:'#b6bad4',d:'#7c80a4',            // white cape
 r:'#6a78c0',s:'#454e8c',t:'#2a305c',                        // skirt
 u:'#eef0fa',v:'#9ca2c0',y:'#2aa8f0',                        // greaves, blue eyes
 i:'#ffffff',j:'#aab4d8',l:'#c08a4a',m:'#6e4a22',            // spear
};
const LIS_F=[
"................",
"................",
"......nnoo......",
"....nnnnnooo....",
"...nnnnnnnoop...",
"...nnonnnoooppq.",
"...nonnooonoopq.",
"...n12oo222opq..",
"...n1y2222y3pq..",
"...n1y2222y3pq..",
"...p22222233pq..",
"....22224333q...",
".....x3333x.....",
"..abxeffffgxcd..",
".abbeffxxfggccd.",
".abeefxffxfghcd.",
".ab1eeffffggh4d.",
".ab2xxxxwwwww3d.",
".abbrrrrsssttcd.",
".abbrrsrssttccd.",
".bcc.uu..uv.ccd.",
".bcc.uu..uv.cdd.",
"....uuv..uvv....",
"...uuvv..uvvv...",
];
const LIS_S=[
"................",
"................",
".......nnoo.....",
".....nnnnnoop...",
"....nnnnnnoopp..",
"...nnnnnoooopq..",
"...nonnooooppq..",
"...n12ooo2oppq..",
"..1y22o2oooppq..",
"..1y222ooopppq..",
"..12223oopq.pq..",
"...2333..pq..q..",
"....x33xbbp..q..",
"...xeffxbbcpq...",
"...effxfabbcq...",
"...eff1fabbccd..",
"...eef2fabbccd..",
"...xxxwwabbcccd.",
"...rrrssabbcccd.",
"...rrsssbbcccdd.",
"....uu.uvbccdd..",
"....uu.uv.cdd...",
"....uuv.uvv.....",
"...uuvv.uvvv....",
];
const LIS_B=[
"................",
"................",
"......nnoo......",
"....nnnnnooo....",
"...nnnnnnnoop...",
"...nnnnnnooopq..",
"...nnonnnooopq..",
"...nnonnoooppq..",
"...nnonooopppq..",
"...nnnooppppqq..",
"....nnoopppqq...",
".....xnopqx.....",
"..abbbnoqpbbcd..",
".abbbbnopbbbccd.",
".abbbbbnobbbccd.",
".abbbbnopbbbccd.",
".1bbbbbnobbbcc4.",
".2bbbbnopbbccc3.",
".abbbbbopbbcccd.",
".abbbbbbqbbcccd.",
".bbbb.uu.uvcccd.",
".bccc.uu.uvccdd.",
"....uuv..uvv....",
"...uuvv..uvvv...",
];
const LIS_STEPS={20:"....uu..uvbccd..",21:"...uu....uvcdd..",22:"..uuv.....uvv...",23:".uuvv.....uvvv.."};
const LIS_STEPS2={20:".....uuuvbccdd..",21:".....uuuv.cdd...",22:".....uuvv.......",23:"....uuvvv......."};
const SPEAR_STAND=L([13,0,'i'],[12,1,'iij'],[12,2,'ijj'],[13,3,'j'],[12,4,'xw'],[13,5,'l'],[13,6,'l'],[13,7,'l'],[13,8,'l'],[13,9,'l'],[13,10,'l'],[13,11,'l'],[13,12,'l'],[13,13,'l'],[13,14,'l'],[13,15,'l'],[12,16,'1l'],[12,17,'2m'],[13,18,'m'],[13,19,'m'],[13,20,'m'],[13,21,'m'],[13,22,'m'],[13,23,'m'],[13,24,'w']);
const SPEAR_ATTACK=L([0,16,'ii'],[0,17,'iiijxlllllllllll12mmmw'],[0,18,'jj..w..........34'],[1,19,'j']);
const SPEAR_CAST=L([3,0,'ii'],[4,1,'ij'],[5,2,'jx'],[6,3,'l'],[7,4,'l'],[8,5,'l'],[9,6,'l'],[10,7,'12'],[11,8,'2fm'],[12,9,'ef.m'],[15,10,'m'],[16,11,'w']);
const SPEAR_KNEEL=L([9,2,'i'],[8,3,'iij'],[8,4,'ijj'],[9,5,'j'],[8,6,'xw'],[9,7,'l'],[9,8,'l'],[9,9,'l'],[9,10,'l'],[9,11,'l'],[9,12,'l'],[9,13,'l'],[9,14,'l'],[9,15,'l'],[9,16,'l'],[8,17,'1l2'],[9,18,'m'],[9,19,'m'],[9,20,'m'],[9,21,'m'],[9,22,'m'],[9,23,'m'],[9,24,'m'],[9,25,'w']);
const LIS_KO=[
"","","",
"....nnoo",
"..nnnnnooo",
".nnnnnnooop..bbbbbbbbbccc",
".nonn1222opbbbbbbbbbbbcccdd",
".noo1y22y3xeffffggxrrsuuuvv",
"..pp122223xeffxffggrrssuuvvv",
"...qqpp33..abbbbbbbbcccdd",
"....qq........cccccdd",
".iiijxllllllllllllmmmmw",
];
hero('lisette',{pal:LIS_PAL,F:LIS_F,S:LIS_S,B:LIS_B,stepS:LIS_STEPS,stepS2:LIS_STEPS2,
  wStand:SPEAR_STAND,attack:SPEAR_ATTACK,cast:SPEAR_CAST,kneel:SPEAR_KNEEL,ko:LIS_KO,victory:SPEAR_CAST});

/* ======================================================================================================
   6. ROUGH — the scrapped character. Authored fully coloured (= `rough_full`, the adopted look with a hair pin),
      then the half-sketch look (`rough`) is derived: one half becomes grey pencil line art, face guide-cross.
   ====================================================================================================== */
const ROU_PAL={
 n:'#c4fcfc',o:'#6adce4',p:'#2ea2bc',q:'#1a627c',            // aqua hair
 e:'#fff8b0',f:'#ffd848',g:'#e4a422',h:'#9e6612',            // yellow hoodie
 r:'#6a7ac8',s:'#3e4a8a',                                    // shorts
 u:'#ff8a8a',v:'#c43a52',y:'#ff8a3a',                        // shoes, orange eyes
 i:'#fff090',j:'#e0b030',l:'#f4d0a0',m:'#4a4a5a',t:'#ff9ab4',w:'#c4c8d8',   // pencil
 x:'#ff6aa0',                                                // hair pin (adopted)
 a:'#fbfaf4',b:'#c8c8cc',c:'#8a8a96',d:'#5a5a66',X:'#7aaef0' // pencil-sketch greys, guide line
};
const ROU_F=[
"...........tt...",
"...........wi...",
"......nnooij....",
"....nnnnnoij....",
"...nnnnnnnojj...",
"..nnonnnnoolpq..",
"..nonnonoonmpq..",
"..n12oo2222opq..",
"..n1y2222y3opq..",
"..n1y2222y3pq...",
"...12222223pq...",
"....222k23q.....",
".....3333.......",
"...eeffffgggh...",
"..eefffefffggh..",
"..effgfeffgghgh.",
"..1ffgfefffggh4.",
"..2effefefggg34.",
"...eeeeefffggh..",
"...rrrrrsssss...",
"....1222.2233...",
"....122...233...",
"....uuv...uvv...",
"...uuuv...uvvv..",
];
const ROU_S=[
"..........tt....",
"..........wi....",
".......nnoij....",
".....nnnnnij....",
"....nnnnnnojj...",
"...nnnnnoooljq..",
"...nonnoooppmq..",
"...n12ooo2oppq..",
"..1y22o2ooopq...",
"..1y222ooopqq...",
"..12223oopq.....",
"...2k33.pq......",
"....33..........",
"....eeffggg.....",
"...eefffgggh....",
"...eff1fgggh....",
"...eff2fgghh....",
"...effffgghh....",
"...eeeefffgh....",
"....rrrsss......",
"....12..23......",
"....12..23......",
"....uuv.uvv.....",
"...uuuv.uvvv....",
];
const ROU_B=[
"...tt...........",
"...iw...........",
"...ijnnoo.......",
"....ijnnnoo.....",
"...nnijnnnoop...",
"..nnnnljnooopq..",
"..nnnnnmjoooppq.",
"..nnnnnooojoppq.",
"..nnnnooopijopq.",
"...nnooopppijq..",
"....oopppqqqij..",
".....3333....ij.",
"...eeffffgggh.lj",
"..eefffffffggh.m",
"..efffffffggghh.",
"..1fffffffgggh4.",
"..2fffffffggg34.",
"...ffffffffggh..",
"...eeeeefffggh..",
"...rrrrrsssss...",
"....1222.2233...",
"....122...233...",
"....uuv...uvv...",
"...uuuv...uvvv..",
];
const ROU_STEPS={20:"....12...23.....",21:"...12.....23....",22:"..uuv.....uvv...",23:".uuuv.....uvvv.."};
const ROU_STEPS2={20:".....1223.......",21:".....1223.......",22:".....uuvv.......",23:"....uuuvvv......"};
const PENCIL_STAND=L([12,12,'t'],[12,13,'w'],[12,14,'i'],[12,15,'ij'],[11,16,'1ij'],[11,17,'2ij'],[12,18,'ij'],[12,19,'ij'],[12,20,'ij'],[12,21,'l'],[12,22,'m']);
const PENCIL_ATTACK=L([0,16,'.ll'],[0,17,'mlliiiiiiiiwt12'],[0,18,'.lljjjjjjjjwt34'],[3,19,'s']);
const PENCIL_CAST=L([7,0,'m'],[7,1,'ll'],[8,2,'il'],[8,3,'ij'],[9,4,'ij'],[9,5,'ij'],[10,6,'ij'],[10,7,'wt'],[10,8,'12'],[11,9,'2e'],[11,10,'ef']);
const PENCIL_KNEEL=L([8,13,'t'],[8,14,'w'],[8,15,'ij'],[8,16,'ij'],[7,17,'1ij'],[8,18,'ij'],[8,19,'ij'],[8,20,'ij'],[8,21,'ij'],[8,22,'ij'],[8,23,'l'],[8,24,'m']);
const ROU_KO=[
"","","",
"...nnoo",
".nnnnnooo",
"nnonnnooop...eeffggg",
"nonn1222opeeefffgggh1223uuv",
"noo1y22y3eeffffggghr122uuvv",
".pp122223efffffggghrs..uv",
"..qqpp33..eeeefffgg",
"...tw.iiiiiiijjjlm",
];
hero('rough_full',{pal:ROU_PAL,F:ov(ROU_F,{5:"..nnonnnnxolpq.."}),S:ov(ROU_S,{5:"...nnnnnxooljq.."}),B:ov(ROU_B,{5:"..nnnnljnxoopq.."}),stepS:ROU_STEPS,stepS2:ROU_STEPS2,
  wStand:PENCIL_STAND,attack:PENCIL_ATTACK,cast:PENCIL_CAST,kneel:PENCIL_KNEEL,ko:ROU_KO,victory:PENCIL_CAST});
const SKETCH={n:'a',o:'a',p:'b',q:'c',e:'a',f:'a',g:'b',h:'c',r:'b',s:'c',1:'a',2:'a',3:'b',4:'c',u:'a',v:'b',y:'d',k:'d'};
const sketchHalf=(rows,fromX,toX)=>rows.map((r,y)=>[...r].map((c,x)=>x>=fromX&&x<toX&&SKETCH[c]?SKETCH[c]:c).join(''));
const guide=(rows,cx,y0,y1,hy)=>rows.map((r,y)=>[...r].map((c,x)=>{const skin='123ab';if(!skin.includes(c))return c;if((x===cx&&y>=y0&&y<=y1)||(y===hy))return 'X';return c;}).join(''));
const ROU_Fs=guide(sketchHalf(ROU_F,8,16),7,6,11,10),ROU_Ss=guide(sketchHalf(ROU_S,7,16),4,7,11,10),ROU_Bs=sketchHalf(ROU_B,0,8);
const sk=o=>{if(!o)return o;const r={};for(const k in o)r[k]=sketchHalf([o[k]],8,16)[0];return r;};
hero('rough',{pal:ROU_PAL,F:ROU_Fs,S:ROU_Ss,B:ROU_Bs,stepF:sk(liftL(ROU_F)),stepB:(()=>{const o=liftL(ROU_B);const r={};for(const k in o)r[k]=sketchHalf([o[k]],0,8)[0];return r;})(),
  stepS:sk(ROU_STEPS),stepS2:sk(ROU_STEPS2),
  wStand:PENCIL_STAND,attack:PENCIL_ATTACK,cast:PENCIL_CAST,kneel:PENCIL_KNEEL,ko:ROU_KO.map((r,y)=>[...r].map((c,x)=>x>=12&&SKETCH[c]?SKETCH[c]:c).join('')),victory:PENCIL_CAST});

/* ======================================================================================================
   7. KAITO ({HERO}) — summoned hero: chestnut hair with one cowlick, white & blue armour, over-long gold-edged
      navy cape, white-platinum holy sword. Body and cape are separate layers (the worn variant drops the cape).
   ====================================================================================================== */
const KAI_PAL={
 n:'#e8a868',o:'#bc7438',p:'#86481e',q:'#522a10',            // chestnut
 a:'#ffffff',b:'#e2e6f6',c:'#aab2d0',d:'#6e769c',            // white armour
 e:'#90b8ff',f:'#4a7ae4',g:'#2a4aaa',h:'#16285e',            // blue
 i:'#7080e8',j:'#4250b0',l:'#283078',m:'#161a48',            // navy cape
 x:'#ffe680',w:'#c8962a',y:'#6a9a3a',                        // gold trim, eye colour
 r:'#ffffff',s:'#e4f0ff',t:'#9ab0e0',                        // platinum blade
};
const KAI_F=[
"........n.......",
".......nn.......",
".....nnnooo.....",
"....nnnnnooop...",
"...nnnnnnnoopq..",
"...nnonnnnoopq..",
"...nonnoonoopq..",
"...no12nn22opq..",
"...n1k2222k3pq..",
"...n1y2222y3pq..",
"...p12222223q...",
"....2224433q....",
".....x3333x.....",
"...abbxeefxbcd..",
"..abbbeffffgccd.",
"..abcaeffxfgdcd.",
"..1b.aaeffbbd.4.",
"..2..xxxwxxx..3.",
"....abbbbbccd...",
"....abbcbbccd...",
"....ef.....gh...",
"....ef.....gh...",
"....ab.....cd...",
"...abb.....ccd..",
];
const KAI_F_CAPE=[
"","","","","","","","","","","","",
"................",
"..ij........lm..",
".ijj........llm.",
".ij..........lm.",
".ij..........lm.",
".ij..........lm.",
".ijj........llm.",
".ijj........llm.",
".ijjj......lllm.",
".xijj......llmx.",
"..xxx......xxx..",
];
const KAI_S=[
"..........n.....",
".........nn.....",
".......nnooo....",
".....nnnnnoop...",
"....nnnnnnoopp..",
"...nnnnnoooopq..",
"...nonnooooppq..",
"...n12ooo2oppq..",
"..1k22o2oooppq..",
"..1y222ooopppq..",
"..12223oopq.....",
"...2333.q.......",
"....x33x........",
"...xeeeabbc.....",
"...effeabbcd....",
"...eff1abccd....",
"...eef2bbccd....",
"...xxxwxx.......",
"...abbbccd......",
"...abbcccd......",
"....ef.gh.......",
"....ef.gh.......",
"....ab.cd.......",
"...abb.ccd......",
];
const KAI_S_CAPE=[
"","","","","","","","","","","","",
"........ijl.....",
"........ijjl....",
".........ijjl...",
".........ijjll..",
".........ijjlll.",
"..........ijjllm",
"..........ijjllm",
"..........ijjllm",
"..........ijjllm",
"..........xijllm",
"...........xxllm",
"..............xx",
];
const KAI_B=[
"........n.......",
".......nn.......",
".....nnnooo.....",
"....nnnnnooop...",
"...nnnnnnnoopq..",
"...nnnnnnooopq..",
"...nnnnnnooopq..",
"...nnnnnoooppq..",
"...nnnnooopppq..",
"...nnnooppppqq..",
"....noopppqqq...",
".....x3333x.....",
"...abbxeefxbcd..",
"..abbbeffffgccd.",
"..abcaeffffgdcd.",
"..1b.aeeffbbd.4.",
"..2..xxxwxxx..3.",
"....abbbbbccd...",
"....abbcbbccd...",
"....abbcbbccd...",
"....ef.....gh...",
"....ef.....gh...",
"....ab.....cd...",
"...abb.....ccd..",
];
const KAI_B_CAPE=[
"","","","","","","","","","","","",
"...xiijjjjlx....",
"..iijjjjjjjjll..",
"..ijjjjjjjjjllm.",
"..ijjjjjjjjjllm.",
".iijjjjjjjjjlllm",
".iijjjjjjjjjlllm",
".ijjjjjjjjjjlllm",
".ijjjjjjjjjjlllm",
".ijjjjjjjjjjlllm",
".xjjjjjjjjjjllmx",
".xxxxxxxxxxxxxxx",
];
const KAI_STEPS={20:"....ef..gh......",21:"...ef....gh.....",22:"..ab......cd....",23:".abb......ccd..."};
const KAI_STEPS2={20:".....efgh.......",21:".....efgh.......",22:".....abcd.......",23:"....abbccd......"};
const KSW={a:'r',b:'s',c:'t',d:'t',y:'x'};
const KAI_KO=[
"","","",
".....n",
"...nnnooo",
"..nnnnnooop.....iijjjjll",
".nonnn1222paaxeeffgxbbcdabbcc",
".noo1k22k3pabbeffffgbbccdefab",
"..pp122223.abcxxwxxbccd.ghcd",
"...qq233..iijjjjjjjjjjjllxx",
"...........xxxxxxxxxxxxx",
".rrsssssstxx",
];
hero('kaito',{pal:KAI_PAL,F:lay(KAI_F_CAPE,KAI_F),S:lay(KAI_S_CAPE,KAI_S),B:lay(KAI_B,KAI_B_CAPE),stepS:KAI_STEPS,stepS2:KAI_STEPS2,
  wStand:remap(SWORD_STAND,KSW),attack:remap(SWORD_ATTACK,KSW),cast:remap(SWORD_CAST,KSW),kneel:remap(SWORD_KNEEL,KSW),ko:KAI_KO,victory:remap(SWORD_CAST,KSW)});

/* ======================================================================================================
   Outfit / story variants
   ====================================================================================================== */
const strip=(rows,chars,to='.')=>rows.map(r=>[...r].map(c=>chars.includes(c)?to:c).join(''));
/* Shiori: no ribbon (ch.5), gold-edged ribbon (ch.6+), hero role (front of helm broken: black hair + one eye) */
{const b=D.sprites.shiori;
 const nr={...b,F:strip(b.F,'rst'),S:strip(b.S,'rst'),B:strip(b.B,'rst','f'),battle:{...b.battle,side:strip(b.battle.side,'rst'),ko:strip(b.battle.ko,'rst')}};
 D.sprites.shiori_noribbon=nr;REG.push('shiori_noribbon');}
variant('shiori_gold','shiori',{pal:{r:'#ffe68a',s:'#e8243c',t:'#c08a1c'}});
variant('shiori_hero','shiori_gold',{pal:{H:'#3a3448',I:'#1e1a2c',Y:'#4a5068'},
  F:{6:"..xx.HIxxwwwwww.",7:"..mHHIHlllllllm.",8:"..HH1kY4444344..",9:"..H1222222233..."},
  S:{6:".x.HIxxxxwwwwm..",7:"..HHIHmllllllm..",8:"..H1kY4jjjlm...."}});
/* Mirka: disguise (headscarf pushed up by the horns, plain brown cloak), half-erased, epilogue star costume, laughing */
{const DIS={i:'#c89a6a',j:'#9a6a40',l:'#6a4424',m:'#42260e',r:'#fff8e8',s:'#e4d4b4',t:'#b49a78'};
 variant('mirka_disguise','mirka',{pal:DIS,
  F:{0:"................",1:"...r........s...",2:"..rrs......sst..",3:"..rrrsssssssst..",4:"..rrrrssssssstt.",5:"...rrsssssssttq.",6:"...nrssssssstq..",7:"...nnoonnnoopq.."},
  S:{0:"................",1:"......r..s......",2:".....rrssst.....",3:"....rrrssssst...",4:"...rrrrsssssstt.",5:"....nrrrssssttq.",6:"....nnnnnooopq.."},
  B:{0:"................",1:"...r........s...",2:"..rrs......sst..",3:"..rrrsssssssst..",4:"..rrrrrsssssstt.",5:"...rrsssssssttt.",6:"...nnnsssssttq..",7:"...nnnnnsttopq.."}});}
halfWhite('mirka_half','mirka');
variant('mirka_star','mirka',{pal:{i:'#fff8e0',j:'#ffd86a',l:'#d89a2a',m:'#8a5a14',e:'#ffe8f4',f:'#ffb8d8',g:'#e07aa8',h:'#9a3a6a',x:'#ff7ab0',w:'#c83a7a',u:'#ff9ac8',v:'#ffe0f0'},
  F:{0:"..uva.......duv.",1:"..ab........cd.."},S:{0:".....uva........",1:".....ab..a......"},B:{0:"..uva.......duv.",1:"..ab........cd.."}});
variant('mirka_laugh','mirka',{F:{9:"...n1k2222k3pq..",10:"...n12kkkz23pq..",11:"...np2122233pqq.",12:"..nopp1233.ppqq.",13:"ijiijjx12xjjjlli",14:"iijjjjeffgjjjllm",21:"ijjjjggggghjjlll",22:"ijjjlj.hh.hjllllm",23:"illlllll..lllmmmm"}});
/* Honest: pouring tea, rattling idle (2-frame jitter, use stepInPlace), asleep with his bones packed in a box */
variant('honest_tea','honest',{F:{14:"..eff.fsttf.fgh.",15:"..ef..fsttf.wxjj",16:"..wx..efttfgijjl",17:"..ww..efttfg.jjl",18:"......eff.ffgnmm",19:"......ef...fg.n.",20:"......ff...gg.n."},
  S:{13:"..jj.steffgghh..",14:".ijjjwwfxfgghh..",15:"n.jjlwxwxggghh..",16:"n..mm.fwxfgg.hh.",17:"n....effffgg..hh"}});
{const b=D.sprites.honest;const sh=rows=>rows.map((r,y)=>y<10?'.'+r.slice(0,15):r);
 D.sprites.honest_rattle={type:'frames',pal:b.pal,front:[b.F,sh(b.F)],side:[b.S,sh(b.S)],back:[b.B,sh(b.B)]};REG.push('honest_rattle');}
{const p=A.pix(28,20);
 p.rect(2,8,24,11,'w').rect(3,9,22,9,'v').rect(2,8,24,2,'u');
 p.ell(11,7.5,4,3.2,'a').rect(8,8,7,2,'b').set(9,7,'k').set(10,7,'k').set(12,7,'k').set(13,7,'k').set(11,9,'k').set(9,10,'k').set(11,10,'k').set(13,10,'k');
 p.line(16,7,24,5,'c',2).ell(24.5,5,1.5,1.5,'c').ell(16,7,1.5,1.5,'c');
 p.line(4,7,7,6,'c',2);
 p.set(21,1,'z').set(23,0,'z').set(19,3,'z');
 D.sprites.honest_sleep={type:'static',rows:p.rows(),pal:{a:'#fffaf0',b:'#e8dcc4',c:'#d8cab0',k:'#3a2c30',u:'#c89a5a',v:'#9a6a3a',w:'#6a4424',z:'#b8c8ff'}};REG.push('honest_sleep');}
/* Patty: taking notes, holding up an extra edition, flashing the picture board */
variant('patty_memo','patty',{F:{13:"...eefaabbggh...",14:"..eef1ababggh...",15:"..eff2abdbgghd..",16:"..1efaaabbgghc..",17:"..23fvuuvvffgh..."},
  S:{13:"...aab.fssfggh..",14:"...abb1ffgggh...",15:"...abbu2fgghh...",16:".....uv2fggghh.."}});
variant('patty_extra','patty',{F:{9:"aaaaaab2bbbbbbbb",10:"akkkkab3bkkkkbbd",11:"aakkaabbbbkkbbbd",12:"akkkkabbbkkkkbbd",13:"aaaaaabbbbbbbbdd",14:".1eeffrsfffggh4.",15:"..eff.vfuvfggh..",16:"..eef.uvffgggh.."}});
variant('patty_flash','patty',{pal:{Y:'#fffbe0'},F:{11:".....Y.Y.Y......",12:"....YYYYYYY.....",13:"..eecbbbbbcgh...",14:"..e1cbaaabc2h...",15:"..effcccccfggh..",16:"..1efvuuvvfggh3."},
  S:{11:"..Y.Y...........",12:".YYYY...........",13:"..cbbc.fssfggh..",14:"..cbac12fgggh...",15:"..cccc.u2fgghh.."}});
/* Lisette: prologue Lv99 (same look, brighter), library dress (house arrest) */
variant('lisette_lv99','lisette',{pal:{x:'#fff6b0',w:'#e8b440',f:'#6a9aff',g:'#3a66d4'}});
{const DR={e:'#f4f8ff',f:'#c8dcff',g:'#8eaee8',h:'#5a74b8',r:'#e4ecff',s:'#a8bce8',t:'#7088c0',x:'#ffffff',w:'#c8d4ee'};
 variant('lisette_dress','lisette',{pal:DR,
  F:{12:".....x3333x.....",13:"....xeeffffgx...",14:"...ee1effffg4h..",15:"...ef2effffg3h..",16:"...eeeffffgggh..",17:"...xxxxwwwwww...",18:"...rrrrrssssst..",19:"..rrrrrrsssssst.",20:"..rrrrrrssssstt.",21:".rrrrrrsssssstt.",22:".rrrrrssssssttt.",23:"..ttt......ttt.."},
  S:{12:"....x33xp..q....",13:"...xeeffgpq.....",14:"...eef1fgq......",15:"...eef2fgg......",16:"...eeffffg......",17:"...xxxwwww......",18:"...rrrssss......",19:"..rrrrsssst.....",20:"..rrrrssssst....",21:".rrrrrsssssst...",22:".rrrrssssssstt..",23:"..ttt.....ttt..."},
  B:{12:"....xnoqpbx.....",13:"...eenopffgg....",14:"..eeffnoffggh...",15:"..eeffnoffggh...",16:".1eeffopffgggh4.",17:".2xxxxwwwwwww3..",18:"...rrrrrssssst..",19:"..rrrrrrsssssst.",20:"..rrrrrrssssstt.",21:".rrrrrrsssssstt.",22:".rrrrrssssssttt.",23:"..ttt......ttt.."}});}
/* Kaito: minister's robes, prologue Lv99, worn (no cape, scuffed), and civilian looks via the NPC part system */
variant('kaito_minister','kaito',{pal:{a:'#7a6a9a',b:'#54487a',c:'#383058',d:'#221c3a',e:'#fff0a0',f:'#e4b848',g:'#a87c22',h:'#6a4a10',i:'#c084e0',j:'#8a48b0',l:'#5a2678',m:'#321046'}});
variant('kaito_lv99','kaito',{pal:{x:'#fff6c0',w:'#f0c040',i:'#8a9cff',f:'#5a8cff'}});
{const b=D.sprites.kaito;const dirt=rows=>rows.map((r,y)=>[...r].map((c,x)=>('ab'.includes(c)&&((x*7+y*3)%5===0))?'D':('ef'.includes(c)&&((x+y*5)%7===0))?'E':c).join(''));
 D.sprites.kaito_worn={...b,pal:{...b.pal,a:'#e8e4dc',b:'#c8c4bc',c:'#9a96a0',d:'#666478',D:'#a8988a',E:'#6a6a7a'},
  F:dirt(KAI_F),S:dirt(KAI_S),B:dirt(KAI_B),battle:{...b.battle,side:dirt(KAI_S),ko:strip(KAI_KO,'ijlm')}};REG.push('kaito_worn');}
{const sh=D.npcHeads.short;const ah=r=>ov(r,{0:"........n.......",1:".......nn......."});
 D.npcHeads.ahoge={F:ah(sh.F),S:ov(sh.S,{0:"..........n.....",1:".........nn....."}),B:ah(sh.B)};
 const hair={n:'#e8a868',o:'#bc7438',p:'#86481e',q:'#522a10'};
 const npc=(id,body,pal)=>{D.sprites[id]={type:'npc',head:'ahoge',body,pal:{...hair,...pal}};REG.push(id);};
 npc('kaito_boy','tunic',{e:'#d4ecff',f:'#9ac4f0',g:'#6a94cc',h:'#3e6498',u:'#ffffff',v:'#c8dcf4',r:'#9ac4f0',s:'#6a94cc',t:'#3e6498',w:'#f0f0f0',x:'#b0b0c0'});
 npc('kaito_uniform','armor',{a:'#5a5a6c',b:'#3c3c4c',c:'#2a2a38',d:'#1a1a24',e:'#4a4a5c',f:'#34343e',g:'#24242e',h:'#16161e',u:'#ffe080',v:'#b89030',r:'#3a3a48',s:'#2a2a36',t:'#1c1c26',w:'#6a4a30',x:'#3a2818'});
 npc('kaito_casual','tunic',{e:'#9ad0a8',f:'#5aa874',g:'#3a7a52',h:'#1e4a30',u:'#f4f4f4',v:'#c0c0c8',r:'#6a8ac8',s:'#46609c',t:'#2c3e6c',w:'#f4f4f4',x:'#9a9aa8'});}

D.sprites.honest_v1=D.sprites.honest;
/* ======================================================================================================
   Starting trio, redrawn (art pass 2): hand-placed flat shading (light from the upper left, shadows shifted toward
   violet, highlights toward warm yellow), hand-drawn coloured outlines (engine outline off: opt {ol:false}).
   Each character = parts (head per direction + body) composed into full frames; walk steps bob the body 1 px.
   Format: type 'hero' with `frames` + `poses` (see ENGINE.md "Art additions").
   ====================================================================================================== */
const C16=(...a)=>G.gfx.comp(16,24,...a),C28=(...a)=>G.gfx.comp(28,26,...a);
/* walk frame: the stand frame dropped 1 px (bob), with new feet rows */
const bob=(fr,feet)=>{const s=['................',...fr.slice(0,23)];for(const k in feet)s[k]=feet[k];return s;};
const P2=G.gfx.OV;
function hero2(id,o){
  const spec={type:'hero',pal:{...SK,...o.pal},opt:{ol:false},F:o.front[0],S:o.side[0],B:o.back[0],
    frames:{front:o.front,side:o.side,back:o.back},poses:o.poses,parts:o.parts||{},battle:{side:o.side[0]}};
  D.sprites[id]=spec;REG.push(id);return spec;}

/* ---------- 1. SHIORI — mass-produced soldier: big round leather kettle helm whose brim shades the eyes (two dots
   glint in the shadow), rosy cheeks, cream quilted gambeson, belt, brown boots, red bookmark ribbon streaming. ---------- */
const SHI2_PAL={A:'#fff0b8',B:'#e8b468',C:'#bc7a44',D:'#6e3a34',E:'#fff6dc',F:'#d8b88c',H:'#3a3050',
 1:'#fff2e2',2:'#ffd8b8',3:'#f0a890',4:'#b4646a',5:'#c88478',6:'#6a2c48',R:'#ff9488',k:'#7a2a3a',
 a:'#fffaea',b:'#f0dfb4',c:'#c8a77c',d:'#7a5848',n:'#9a5c3c',o:'#5e3430',
 r:'#ff7484',s:'#e0344c',t:'#981c44',p:'#a49cb4',q:'#625a7a',v:'#b0744a',x:'#74442e',z:'#40242a',G:'#f0c050',W:'#f4f6ff',V:'#9aa4c8'};
const SHI2_HELM=[
"................",
".....DDDDDD.....",
"...DDAAABBBDD...",
"..DAAABBBBBBCD..",
"..DAABBBBBBBCD..",
".DAABBBBBBBBCCD.",
".DABBBBBBBBBCCD.",
".DBBBBBBBBBCCCD.",
"DEEFEEEEEEFEEFFD",
"DDFFFFFFFFFFFFDD"];
const SHI2_HF=[...SHI2_HELM,
"..H5555555555H..",
"..H2262222622H..",
"..4R22222222R4..",
"...4222k32223...",
"....44333344...."];
const SHI2_BF=[
".............s..",
"...dbaabbbbcdsr.",
"..dbaabbcbbbcdst",
".dbaabbbcbbbccd.",
".d2dbbbbcbbbd3d.",
"..dnnnnGGnnnod..",
"...dbbbcbbbcd...",
"...qppq..qppq...",
"...xvvx..xvvx...",
"..zxxxz..zxxxz.."];
const SHI2_HS=[
"................",
"......DDDDDD....",
"....DDAAABBBDD..",
"...DAAABBBBBBCD.",
"...DAABBBBBBBCD.",
"..DAABBBBBBBBCCD",
"..DABBBBBBBBBCCD",
"..DBBBBBBBBBBCCD",
"DEEEFEEEEEEFEFFD",
"DDFFFFFFFFFFFFDD",
"..555555HHHHD...",
".22622222HHH....",
".1R2222HHH......",
"..k22234H.......",
"...43334........"];
const SHI2_BS=[
"..........ss....",
"....dbbbbcdrsst.",
"....dabbbcd..st.",
"....dab2bcd.....",
"....da23bcd.....",
"....dnnGnod.....",
"....dbbbccd.....",
"....qpp.pq......",
"....xvvxvx......",
"...zxxxxxxz....."];
const SHI2_HB=[...SHI2_HELM,
"..DCCCCCCCCCCD..",
"...HHHHHHHHHH...",
"....HHHHHHHH...."];
const SHI2_BB=[
"....ddsrrscd....",
"...dbbsrrsccd...",
"..dbabbsrcbccd..",
".dbabbbrscbcbcd.",
".d3dbbbsrbbcd3d.",
"..dnnnnsnnnod...",
"...dbbbrsbcbd...",
"...qppq.tqppq...",
"...xvvx..xvvx...",
"..zxxxz..zxxxz.."];
function shioriSet(o={}){
  const HF=o.HF||SHI2_HF,HS=o.HS||SHI2_HS,HB=o.HB||SHI2_HB,BF=o.BF||SHI2_BF,BS=o.BS||SHI2_BS,BB=o.BB||SHI2_BB;
  const F0=C16([BF,0,14],[HF,0,0]),S0=C16([BS,0,14],[HS,0,0]),B0=C16([BB,0,14],[HB,0,0]);
  const fFeet=[{21:"...qppq..qppq...",22:"..zxvvx..qppq...",23:"...zzz...xvvx..."},{21:"...qppq..qppq...",22:"...qppq..xvvxz..",23:"...xvvx...zzz..."}];
  const front=[F0,bob(F0,fFeet[0]),bob(F0,fFeet[1])],back=[B0,bob(B0,fFeet[0]),bob(B0,fFeet[1])];
  const side=[S0,bob(S0,{21:"...qpp...pq.....",22:"..zxvx...xvx....",23:".zxxxz...zxxz..."}),bob(S0,{21:"....qppqq.......",22:"....xvvxx.......",23:"...zxxxxz......."})];
  // battle (28x26, body at x10,y2; faces left)
  const HSh=G.gfx.ov(HS,{11:".22222222HHH....",12:".1R2k22HHH......",13:"..222234H.......",14:"...4kk4........."});
  const HSv=G.gfx.ov(HS,{13:"..kk2234H......."});
  const sw=(x,y,dir)=>dir==='down'?P2([x+1,y,'G'],[x,y+1,'GxG'],[x+1,y+2,'W'],[x,y+3,'WV'],[x,y+4,'W'],[x-1,y+5,'WV'],[x-1,y+6,'V']):null;
  const stand=C28([S0,10,2],P2([15,18,'xG'],[14,19,'GxG'],[13,20,'WV'],[12,21,'WV'],[11,22,'WV'],[10,23,'WV'],[9,24,'V']));
  const step=C28([side[1],10,2],P2([15,19,'xG'],[14,20,'GxG'],[13,21,'WV'],[12,22,'WV'],[11,23,'WV'],[10,24,'V']));
  const BSa=G.gfx.ov(BS,{2:"....dabbbcd..st.",3:"..22dbbbbcd.....",4:"....dabbbcd....."});
  const attack=C28([BSa,8,17],[HS,8,3],P2([0,19,'VVVVVWW'],[0,20,'.WWWWWV'],[7,18,'G'],[7,19,'x'],[7,20,'G'],[8,19,'..']),P2([9,19,'2']));
  const BSc=G.gfx.ov(BS,{2:"....dabbbcd..st.",3:"....dbbbbcd.....",4:"....dabbbcd....."});
  const cast=C28([BSc,10,16],[HS,10,2],P2([12,0,'W'],[11,1,'WV'],[11,2,'WV'],[11,3,'WV'],[11,4,'WV'],[11,5,'WV'],[11,6,'WV'],[10,7,'GxG'],[11,8,'x'],[11,9,'2'],[11,10,'2'],[12,11,'b'],[13,12,'b'],[13,13,'b'],[14,14,'b'],
    [6,1,'G'],[16,3,'G'],[8,5,'a']));
  const hurt=C28([S0,12,3],[HSh,12,3],P2([17,20,'xG'],[16,21,'GxG'],[15,22,'WV'],[14,23,'WV'],[13,24,'V']),P2([25,4,'W'],[24,5,'VW']));
  const kneelB=["....dbbbbcdrsst.","...2dabbbcd..st.","....dabbbccd....","...dnnGnoqqp....","..qppppqxvvx....",".zxxxxxzxxxxz..."];
  const kneel=C28([kneelB,10,20],[HS,10,6],P2([13,21,'xG'],[12,22,'GxG'],[11,23,'WV'],[10,24,'WV'],[9,25,'V']));
  const ko=C28(P2(
    [3,15,'.DDDDDD'],[1,16,'.DDAAABBDD'],[0,17,'.DAABBBBBCDD'],[0,18,'DABBBBBBBBCD..ss'],[0,19,'DBBBBBBBBBCDdbbbbcdrsst'],[0,20,'DEEFEEEEEEDdbaabbbbbcddqpp'],
    [0,21,'DDFFFFFFFFDdbbbbbbbbcdqppqx'],[1,22,'.DD555DDDzdnnGnnnod.xvvxz'],[3,23,'.4k3...aa.WWWWWWWV...zz'],[13,24,'..']));
  const victory=C28([BSc,10,16],[HSv,10,2],P2([12,9,'2'],[12,10,'22'],[13,11,'bb'],[14,12,'bb'],[14,13,'b'],[14,14,'b']),P2([15,20,'xG'],[14,21,'GxG'],[13,22,'WV'],[12,23,'WV'],[11,24,'V']));
  const victory2=C28([BSc,10,16],[HSv,10,2],P2([11,10,'2'],[12,9,'2'],[12,10,'2'],[13,11,'bb'],[14,12,'bb'],[14,13,'b'],[14,14,'b']),P2([7,4,'G'],[19,1,'y']),P2([15,20,'xG'],[14,21,'GxG'],[13,22,'WV'],[12,23,'WV'],[11,24,'V']));
  const item=C28([BSa,10,16],[HS,10,2],P2([11,18,'2']));
  const defend=C28([S0,11,2],P2([12,13,'W'],[12,14,'WV'],[12,15,'WV'],[12,16,'WV'],[12,17,'WV'],[12,18,'WV'],[11,19,'GxG'],[12,20,'x'],[13,20,'2']));
  return{front,side,back,poses:{stand,step,attack,cast,kneel,ko,hurt,victory,victory2,item,defend}};
}
/* ---------- 2. MIRKA — tiny demon queen: long silver hair, curled black horns, big gold eyes, one fang,
   oversized crimson cape dragging on the ground, gold clasp, black dress. Weapon: little black-gold sceptre. ---------- */
const MIR2_PAL={K:'#2c2240',J:'#4e4268',I:'#8a7aa8',D:'#5c5898',C:'#9c9ad0',B:'#d4d4f0',A:'#fbfaff',
 1:'#fff4e8',2:'#ffdcc4',3:'#f4b0a0',4:'#c0707a',k:'#3a1630',w:'#ffffff',y:'#ffd648',Y:'#d08420',b:'#ff9a9c',m:'#a03050',
 r:'#ff6870',s:'#d8304c',t:'#9c1c44',u:'#5c1238',g:'#fff0a0',G:'#e0a030',e:'#6a6090',f:'#443c64',h:'#2a2440',v:'#c8a0ff',V:'#8a5ae0'};
const MIR2_HORNS=[
".KK..........KK.",
"KIK..........KIK",
"KIK..........KJK",
"KIJK..DDDD..KJJK",
".KJJKDBAABBKJJK."];
const MIR2_HF=[...MIR2_HORNS,
"..DBAAABBBBBCD..",
".DBBAABBBBBBCCD.",
".DBBBBBBBBBBCCD.",
"DBBBCBBBBCBBCCBD",
"DBBB2BBCCBB2BCBD",
"DBC2kkk22kkk2CBD",
"DBC2kwY22wYk2CBD",
"DBC2kyY22yYk2CBD",
"DCBb2yy22yy2bBCD",
"DCB2222mm2223BCD",
".DCB4333w334BCD.",
"DC............CD",
"DC............CD",
".D............D."];
const MIR2_BF=[
"..usrsgGGgsttu..",
"..usrsefffsttu..",
".usrs2efff2sttu.",
".usrsseffhssttu.",
".usrsseffhssttu.",
"usrrsseffhsstttu",
"usrrss.hh.sstttu",
"uuuuuu.hh.uuuuuu"];
const MIR2_HS=[
"....KK..........",
"...KIK..........",
"...KIK..........",
"...KIJK...DD....",
"....KJJKDBBBDD..",
"....DDBBAABBBBD.",
"...DBBAAABBBBBCD",
"..DBBAABBBBBBBCD",
"..DBBBBBBBBBBCCD",
".DBBBBBBBBCBBCCD",
".DB2BB2BBCBBBCCD",
".2kkk22DCBBBBCCD",
".2wYk22DCBBBBCCD",
".2yYk22DCBBBBCCD",
".1yy2b2DCBBBCCCD",
".4m222DCBBBBCCD.",
"..4w3.DCBBBCCD..",
".......DCBBCD...",
"........DCCD....",
".........DD....."];
const MIR2_BS=[
"...ffGgrsstu....",
"...eff2rssttu...",
"...efffursssttu.",
"...efffursssttu.",
"...efffurssssttu",
"..effhursssstttu",
"...hh.ursssstttu",
"..hhh.uuuuuuuuuu"];
const MIR2_HB=[...MIR2_HORNS,
"..DBAAABBBBBCD..",
".DBBAABBBBBBCCD.",
".DBBBBBBBBBBCCD.",
"DBBBBBBBBBBBBCBD",
"DBBBBBBBBBBBCCBD",
"DBCBBBBBBBBBCCBD",
"DBCBBBBBBBBCBCBD",
"DCBCBBBBBBCBCBCD",
"DCBCBBBBBBCBCBCD",
"DCBCBBBBBCBCBCCD",
".DCBBBBBBCBCBCD.",
"..DCBBBBCBCBCD..",
"...DCBBCBCBCD...",
"....DCCCCCCD....",
".....DDDDDD....."];
const MIR2_BB=[
"..usrssssstttu..",
"..usrssssstttu..",
".usrrssssssttu..",
".usrrssssssttu..",
".usrrsssssstttu.",
"usrrsssssssstttu",
"usrrsssssssstttu",
"uuuuuuuuuuuuuuuu"];
function mirkaSet(o={}){
  const HF=o.HF||MIR2_HF,HS=o.HS||MIR2_HS,HB=o.HB||MIR2_HB,BF=o.BF||MIR2_BF,BS=o.BS||MIR2_BS,BB=o.BB||MIR2_BB;
  const F0=C16([BF,0,16],[HF,0,0]),S0=C16([BS,0,16],[HS,0,0]),B0=C16([BB,0,16],[HB,0,0]);
  const front=[F0,bob(F0,{22:"usrrsshh..sstttu",23:"uuuuuhh...uuuuuu"}),bob(F0,{22:"usrrss..hhsstttu",23:"uuuuuu...hhuuuuu"})];
  const side=[S0,bob(S0,{22:"..hh..ursssstttu",23:".hhh..uuuuuuuuuu"}),bob(S0,{22:"....hhursssstttu",23:"...hhhuuuuuuuuuu"})];
  const back=[B0,bob(B0,{22:"usrrsssssssstttu",23:"uuuuuuuuuuuuuuu."}),bob(B0,{22:"usrrsssssssstttu",23:".uuuuuuuuuuuuuuu"})];
  const HSh=G.gfx.ov(HS,{11:".2k2222DCBBBBCCD",12:".22k222DCBBBBCCD",13:".2k2222DCBBBBCCD",15:".4mm22DCBBBBCCD."});
  const HSv=G.gfx.ov(HS,{11:".2222222DCBBBBCCD".slice(0,16),12:".2kkk22DCBBBBCCD",13:".k222k2DCBBBBCCD",14:".1222b2DCBBBCCCD",15:".4mm22DCBBBBCCD.",16:"..4mw3DCBBBCCD.."});
  const scep=(x,y)=>P2([x,y,'.g.'],[x,y+1,'gsG'],[x,y+2,'.G.'],[x+1,y+3,'J'],[x+1,y+4,'J'],[x+1,y+5,'K'],[x+1,y+6,'K'],[x+1,y+7,'K']);
  const stand=C28([S0,10,2],scep(10,14),P2([10,19,'.22']));
  const step=C28([side[1],10,2],scep(10,15),P2([10,20,'.22']));
  const attack=C28([S0,8,2],P2([2,18,'.g'],[0,19,'vgsGKKKJJ22f'],[2,20,'.g'],[0,17,'V'],[0,21,'V']));
  const cast=C28([S0,10,2],P2([9,0,'.g.'],[9,1,'gsG'],[9,2,'.G.'],[10,3,'J'],[10,4,'J'],[10,5,'K'],[10,6,'K'],[10,7,'2'],[10,8,'2'],[10,9,'f'],[11,10,'f'],[7,0,'v'],[13,1,'V'],[6,3,'V'],[12,5,'v']));
  const hurt=C28([C16([BS,0,16],[HSh,0,0]),12,3],P2([24,6,'w'],[25,7,'w']));
  const kneelB=["...ff2rssttu....","..efffursssttu..","..hhffurssssttu.",".hhh.uuuuuuuuuuu"];
  const kneel=C28([kneelB,10,22],[HS,10,4],scep(9,15),P2([10,21,'22']));
  const ko=C28(P2([1,16,'..KKK'],[0,17,'.KIJJK'],[0,18,'.KJKIJKDDDD'],[0,19,'..KKJDBBAABBDD'],[0,20,'..DBBAABBBBBBCDrsssst'],[0,21,'.DBBABBBBBBBBCDurssssttu'],
    [0,22,'DBBBBBBBBBBBCCDursssssttu'],[0,23,'DCBBBBBBBBCCDDuuursssstttu'],[1,24,'DDCCCCCDDD..hhuuuuuuuuuu'],[2,25,'..DDDDD.......']));
  const capeFlare=P2([24,17,'tu'],[24,18,'sttu'],[24,19,'ssttu'],[24,20,'sssttu'],[25,21,'sstt'],[26,22,'tu']);
  const victory=C28([C16([BS,0,16],[HSv,0,0]),10,2],capeFlare,P2([9,17,'22'],[10,18,'2ff'],[11,19,'ff']));
  const victory2=C28([C16([BS,0,16],[HSv,0,0]),10,1],capeFlare,P2([9,16,'22'],[10,17,'2ff'],[11,18,'ff']),P2([6,12,'y'],[5,14,'w']));
  const item=C28([S0,10,2],P2([9,18,'22f']));
  const defend=C28([S0,11,2],P2([8,12,'.g.'],[8,13,'gsG'],[8,14,'.G.'],[9,15,'J'],[9,16,'J'],[9,17,'2'],[10,18,'2f']));
  return{front,side,back,poses:{stand,step,attack,cast,kneel,ko,hurt,victory,victory2,item,defend}};
}


/* ---------- 3. HONEST — tall skeleton butler: big round skull, glowing pin-point eyes, gold monocle on his right
   socket (chain to the waistcoat), white shirt + red bow tie, tailcoat, white gloves. Weapon: silver teapot. ---------- */
const HON2_PAL={A:'#ffffff',B:'#f2ead8',C:'#d0c0a4',D:'#7c6a6c',k:'#2a2038',g:'#9ff4ff',G:'#ffd860',H:'#b08430',
 e:'#6e6ea4',f:'#44446e',h:'#262644',w:'#ffffff',S:'#c8cce4',R:'#e8344c',T:'#a01c3c',x:'#2e2e4c',
 i:'#ffffff',j:'#d4d8ea',l:'#9a9eba',m:'#5e6284',n:'#d88a3a',o:'#eef6ff'};
const HON2_HF=[
".....DDDDDD.....",
"...DDAAABBBDD...",
"..DAABBBBBBBCD..",
".DAABBBBBBBBBCD.",
".DABBBBBBBBBBCD.",
"DABGGGBBBBBBBCCD",
"DBGkkkGBBBkkkCCD",
"DBGkgkGBBkkgkCCD",
"DBGkkkGBBkkkkCCD",
".DBGGGBkkBBBCCD.",
"..DBHBBBBBBBCD..",
"...DHkBkBkBCD...",
"....HDCCCCCD...."];
const HON2_BF=[
".....hwRRwh.....",
"...hfewRRwffh...",
"..hfeewSSwfffh..",
"..hfehwSSwhfxh..",
"..hfehfwwfhfxh..",
"..wSh.effh.hSw..",
"..SS.feffhh.SS..",
".....ef..fh.....",
".....ef..fh.....",
".....ef..fh.....",
"....hhh..hhh...."];
const HON2_HS=[
".....DDDDDD.....",
"...DDAAABBBDD...",
"..DAABBBBBBBCD..",
".DAABBBBBBBBBCD.",
".DABBBBBBBBBBCD.",
"DGGGBBBBBBBBBCCD",
"GkkkGBBBBBBBCCCD",
"GkgkGBBBBBBCCCD.",
"GkkkGBBBBBBCCD..",
".GGGBBBBBBCCD...",
"..kBBBBBCCDD....",
"..DkBkBCDD......",
"...DCCCD........"];
const HON2_BS=[
"......hwfh......",
".....RwSefh.....",
".....wSeffh.....",
".....wSefffh....",
".....Sefxffhh...",
".....hfwSfhhhh..",
".....hfSSfhhh...",
"......effh..h...",
"......effh......",
"......effh......",
".....hhhhh......"];
const HON2_HB=[
".....DDDDDD.....",
"...DDAAABBBDD...",
"..DAABBBBBBBCD..",
".DAABBBBBBBBBCD.",
".DABBBBBBBBBBCD.",
"DABBBBBBBBBBBCCD",
"DBBBBBBBBBBBBCCD",
"DBBBBBBBBBBBBCCD",
"DBBBBBBBBBBBCCCD",
".DBBBBBBBBBCCCD.",
"..DCBBBBBBCCD...",
"...DDCCCCCDD....",
".....DCCD......."];
const HON2_BB=[
".....hfffh......",
"...hfeffffffh...",
"..hfeefffffffh..",
"..hfeefffffxxh..",
"..hfeefffffxxh..",
"..wSheffffhhSw..",
"..SS.effffh.SS..",
".....efhefh.....",
".....ef..fh.....",
".....ef..fh.....",
"....hhh..hhh...."];
function honestSet(o={}){
  const HF=o.HF||HON2_HF,HS=o.HS||HON2_HS,HB=o.HB||HON2_HB,BF=o.BF||HON2_BF,BS=o.BS||HON2_BS,BB=o.BB||HON2_BB;
  const F0=C16([BF,0,13],[HF,0,0]),S0=C16([BS,0,13],[HS,0,0]),B0=C16([BB,0,13],[HB,0,0]);
  const ff=[{21:".....ef..fh.....",22:"....hhh..fh.....",23:".........hhh...."},{21:".....ef..fh.....",22:".....ef.hhh.....",23:"....hhh........."}];
  const front=[F0,bob(F0,ff[0]),bob(F0,ff[1])],back=[B0,bob(B0,ff[0]),bob(B0,ff[1])];
  const side=[S0,bob(S0,{20:".....ef.fh......",21:"....ef...fh.....",22:"...hhh....fh....",23:"..........hhh..."}),bob(S0,{20:"......effh......",21:"......effh......",22:".....hhhfh......",23:"......hhhh......"})];
  const pot=(x,y)=>P2([x+2,y,'.ll'],[x,y+1,'l.ijjl'],[x+1,y+2,'iijjlm'],[x+2,y+3,'jjlm'],[x+3,y+4,'mm']);
  const stand=C28([S0,10,2],pot(10,17),P2([16,18,'wS']));
  const step=C28([side[1],10,2],pot(10,18),P2([16,19,'wS']));
  const attack=C28([S0,8,2],P2([0,12,'o'],[1,13,'o.o'],[4,15,'.ll'],[2,16,'l.ijjl'],[3,17,'iijjlwS'],[4,18,'jjlm'],[5,19,'mm'],[1,17,'n'],[0,18,'n'],[0,19,'nn'],[1,20,'n']));
  const cast=C28([S0,10,2],P2([9,0,'o.o'],[10,1,'o'],[11,2,'.ll'],[9,3,'l.ijjl'],[10,4,'iijjlm'],[11,5,'jjlm'],[12,6,'wS'],[13,7,'S'],[14,8,'e'],[14,9,'e'],[15,10,'e']));
  const HSh=G.gfx.ov(HS,{7:"GkkkGBBBBBBCCCD.",10:"..kBBBBBCCDD....",11:"..DkBkBCDD......",12:"..kkk...........",13:"..DkBkBCDD......"});
  const hurt=C28([BS,12,16],[HS,13,1],P2([12,12,'.'],[24,2,'B'],[26,4,'B']),P2([11,13,'DkBkB']));
  const kneelB=[".....RwSefh.....","....SwSeffhh....","...wSefxffhhh...","....hfeeffhh....","...effffffhh....","..hhhh.hhhhh...."];
  const kneel=C28([kneelB,10,20],[HS,10,7],pot(8,20));
  const ko=C28(P2([0,17,'...DDDD'],[0,18,'.DAABBCD'],[0,19,'DGGGBBBCD'],[0,20,'GkgkGBBCD..hhhhh'],[0,21,'.GGGBBCD.hfeffffhh.CBC'],[1,22,'.DkBkD.wSeffffffhhBC.CB'],
    [3,23,'.....SSfffffffhhh.BC'],[6,24,'.BCB..hhhhhh..CB']));
  const bowH=HS.map(r=>r);
  const victory=C28([BS,10,15],[HS,6,4],P2([16,17,'wS']),pot(19,17));
  const victory2=C28([S0,10,2],pot(10,17),P2([16,18,'wS']),P2([7,6,'o'],[6,4,'o'],[8,2,'o']));
  const item=C28([S0,10,2],P2([9,18,'wS']));
  const defend=C28([S0,11,2],P2([10,15,'wS'],[10,16,'SS']));
  return{front,side,back,poses:{stand,step,attack,cast,kneel,ko,hurt,victory,victory2,item,defend}};
}


/* ---------- Starting trio in the reference-sheet style (art pass 3). Shared ~26x33 chibi skeleton derived from the
   user-supplied protagonist reference (pixels snapped to its grid, 24-colour palette, black outline): the protagonist uses
   it directly (+ derived side stand/walk, front/back walk with leg + arm swing, side battle poses); mirka and honest are
   the same skeleton with their own heads (silver hair + horns / skull + monocle) and outfit palettes. Field frames 32x34,
   battle poses 60x42 (anchor bottom centre), portraits 43x43 with painted expressions. Generated data (see ENGINE.md). ---------- */
const TRIO={"shiori":{"pal":{"a":"#f8d2a2","b":"#d5efec","c":"#e9e3e6","d":"#fefcf9","e":"#050100","f":"#8f4923","g":"#ae4f23","h":"#723419","i":"#c6783a","j":"#d7b039","l":"#f4d569","m":"#4b7480","n":"#b2a244","o":"#63312b","p":"#5597ce","q":"#336b94","r":"#2c1c07","s":"#edbe95","t":"#fbe7cd","u":"#b13329","v":"#ce3124","w":"#2f5f85","x":"#c1af54","y":"#acaa60","8":"#a03050","9":"#ff9a9c","R":"#ff9a9c"},"front":[["............ege.................","............egfe................","........eheeeggheee.............",".........ehgehgghhheee..........","..........ehhhggghhhghee........","........ehgiigggighgiighe.......",".......ehiiggghgiggggiiih.......","......eggigggghgiighggghhe......",".......eehgggghgiighggghhe......","........eheeeghjlighheeehoe.....",".......ehieddellmhhhhjddhe......","......egghecjlhjljjhhjjche......",".......eegjjhaahgihahhjjjfe.....",".........eghaaeahgaeshhgjee.....",".........eeeaaqtthtqaseee.......",".........eaeatqtddtqtseae.......","..........eeesattttaseeee.......",".........eqeueeaaaaeeueqe.......",".......eeqpqeuueeeeuueqpwee.....",".......ejxqqeeejuujeeeqqxje.....","........eljjeqpollopqejjlee.....","........eoueeqqpoopqqeeuhe......",".......ehhoeeeoqppqoeeeohhe.....",".......ehggheqeooooeqehgghe.....",".......eehheoqjeqqejqoehhee.....","......euueeqqxexqqjexwqeeuue....","......evooooeeoexxeoeeoooove....",".....euvooooeovueeuuoeoooovue...","....evvoooooeuvvoovvueooooovue..","....evvooooehhheooehhheooooue...",".....eeeeeeegggeeeegggeeeeee....","..........ehgghe..ehgghe........","..........eeeee....eeeee........","................................"],["................................","............ege.................","............egfe................","........eheeeggheee.............",".........ehgehgghhheee..........","..........ehhhggghhhghee........","........ehgiigggighgiighe.......",".......ehiiggghgiggggiiih.......","......eggigggghgiighggghhe......",".......eehgggghgiighggghhe......","........eheeeghjlighheeehoe.....",".......ehieddellmhhhhjddhe......","......egghecjlhjljjhhjjche......",".......eegjjhaahgihahhjjjfe.....",".........eghaaeahgaeshhgjee.....",".........eeeaaqtthtqaseee.......",".........eaeatqtddtqtseae.......","..........eeesattttaseeee.......",".........eqeueeaaaaeeuepwee.....",".......eeqpqeuueeeeuueqqxje.....",".......ejxqqeeejuujeeeqjlee.....","........eljjeqpollopqejuhe......","........eoueeqqpoopqqeeohhe.....",".......ehhoeeeoqppqoeeegghe.....",".......ehggheqeooooeqehhhee.....",".......eehheoqjeqqejqoeeeuue....","......euueeqqxexqqjexwqooove....","......evooooeeoexxeoeeoooove....",".....euvooooeovueeuuoeoooovue...","....evvoooooeuvvoovvueooooovue..","....evvoooehggheoeegggeeeeeee...","..........eeeee..eehggheeeee....","..................eeeeee........","................................"],["................................","............ege.................","............egfe................","........eheeeggheee.............",".........ehgehgghhheee..........","..........ehhhggghhhghee........","........ehgiigggighgiighe.......",".......ehiiggghgiggggiiih.......","......eggigggghgiighggghhe......",".......eehgggghgiighggghhe......","........eheeeghjlighheeehoe.....",".......ehieddellmhhhhjddhe......","......egghecjlhjljjhhjjche......",".......eegjjhaahgihahhjjjfe.....",".........eghaaeahgaeshhgjee.....",".........eeeaaqtthtqaseee.......",".........eaeatqtddtqtseae.......","..........eeesattttaseeee.......",".......eeqpeueeaaaaeeueqe.......",".......ejxqqeuueeeeuueqpwee.....","........eljqeeejuujeeeqqxje.....","........eoujeqpollopqejjlee.....",".......ehhoeeqqpoopqqeeuhe......",".......ehggeeeoqppqoeeeohhe.....",".......eehhheqeooooeqehgghe.....","......euueeeoqjeqqejqoehhee.....","......evoooqqxexqqjexwqeeuue....","......evooooeeoexxeoeeoooove....",".....euvooooeovueeuuoeoooovue...","....evvoooooeuvvoovvueooooovue..","....eeeeeeeegggeeoehggheoooue...",".....eeeeeehgghee..eeeee........","..........eeeeee................","................................"]],"side":[[".......efe......................",".......egfe.....................",".....eeeggheee..................","....ehgehgghhheee...............",".....ehhhggghhhfhee.............","....egiigggighgiighe............","...ehiggghgiggggiiihe...........","..ehggeiihegighggghhe...........","...eeeleiedegghhighhhe..........",".....emlhjdcgghhgighhhe.........",".....eljjjjjgihhhgghee..........","....ehjgihahgihehhgghe..........","....eghggaeshghsehhhfhe.........","......ehatqssshtaehgee..........","......eddtqtssasreee............","......ettttttseeuveee...........",".......eaattaeuoooouvoe.........","........eeeeeuopppqxeeee........",".......eeudxeuoppqqxveohe.......","......euevvjoeeqqqyruhhhhe......","......evuejmqppeeeeeehhhhee..ee.",".....ehheeqqppppqqeeeehhheoeefe.",".....ehgeeoqqppqoeoeooeeefvvvve.","......ee..eeeooooeweeooooovvvve.",".........eqwjeqqenwqeeooooovve..","........eqqxejqqyrnqqeeeoooooe..",".........eeeoejjroeeee..eeeee...","..........euvvuevvue..e.........","..........euvvoevvoe..e.........","..........euvvoevvoe..e.........",".........ehhhheehhhe..e.........","........ehgggeehggge..e.........","........eeeeee.eeeee............","................................"],["..........e.....................",".........efe....................",".........egfe...................",".......eeeggheee................","......ehgehgghhheee.............",".......ehhhggghhhfhee...........","......egiigggighgiighe..........",".....ehiggghgiggggiiihe.........","....ehggeiihegighggghhe.........",".....eeeleiedegghhighhhe........",".......emlhjdcgghhgighhhe.......",".......eljjjjjgihhhgghee........","......ehjgihahgihehhgghe........","......eghggaeshghsehhhfhe.......","........ehatqssshtaehgee........","........eddtqtssasreee..........","........ettttttseeuveee.........",".........eaattaeuoooouvoe.......","..........eeeeeuopppqxeeee......",".........eeudxeuoppqqxveohe.....","........euevvjoeeqqqyruhhhhe....","........evuejmqppeeeeeehhhhee..e",".......ehheeqqppppqqeeeehhheoeef",".......ehgeeoqqppqoeoeooeeefvvvv","........ee..eeeooooeweeooooovvvv","...........eqwjeqqenwqeeooooovve","..........eqqxejqqyrnqqeeeoooooe","...........eeeoejjroeeee..eeeee.","...........euvue.euvue..e.......","..........euvvoe.euvoe..e.......",".........euvvoe...evvoe.e.......","........ehhhhe....ehhhe.e.......",".......ehgggge....ehgge.e.......","................................"],["........e.......................",".......efe......................",".......egfe.....................",".....eeeggheee..................","....ehgehgghhheee...............",".....ehhhggghhhfhee.............","....egiigggighgiighe............","...ehiggghgiggggiiihe...........","..ehggeiihegighggghhe...........","...eeeleiedegghhighhhe..........",".....emlhjdcgghhgighhhe.........",".....eljjjjjgihhhgghee..........","....ehjgihahgihehhgghe..........","....eghggaeshghsehhhfhe.........","......ehatqssshtaehgee..........","......eddtqtssasreee............","......ettttttseeuveee...........",".......eaattaeuoooouvoe.........","........eeeeeuopppqxeeee........",".......eeudxeuoppqqxveohe.......","......euevvjoeeqqqyruhhhhe......","......evuejmqppeeeeeehhhhee..ee.",".....ehheeqqppppqqeeeehhheoeefe.",".....ehgeeoqqppqoeoeooeeefvvvve.","......ee..eeeooooeweeooooovvvve.",".........eqwjeqqenwqeeooooovve..","........eqqxejqqyrnqqeeeoooooe..",".........eeeoejjroeeee..eeeee...","..........euvueuvue...e.........","..........euvoeuvvoe..e.........","...........evoe.euvvoee.........","..........ehhe..ehhhhee.........","..........ehge.ehggggee.........","................................"]],"back":[[".................efe............","................efge............",".............eeehggeeee.........","......e...eeehhhggggghe.........",".....eceeehghhhgggghhe..........","....eccehgiighgigggiighe........","....edchiiigghgighgggiihe.......","....edehhhhghhighhggggighe......","....edehhhhhhhghhhggghhee.......","....eehhhhhhhhhhhgggighe........","....ecehhgiigiihhgiggiihe.......","....eehhiiiggiighgighggghe......","....eehhggggiighhgighgge........","....ecehhhhhiihhhhggeee.........","....edcehhhhighhhhgghae.........","....edceehhhhhhhhhhhhe..........",".eeeedceeoehhhhhhhheee..........",".enledceuvvehhhheeoueqe.ee......",".eejlqpeovvuehevvvuewpqelle.....","...ejqqxeoovvvvvvvvoeqxjjmqe....","...ehggeeuvvoooovvvvoellmqxle...","...eggehvvvvoouvvvvvoeelqqlle...","....egeuvvvvvvvvvvvvvuolqqqle...","....eeuvvvvvvvvvvvvvvvoeqqqjle..","....euvvvvvvvvvvvvvvvvveqqxmle..","...euvvvvvvvvvvvvvvvvvoeeqqqle..","..euvvvvvvvvvvvvvvvvvvvueqqqle..",".euvvhoovvvvvvvvvvvvvvvvexqqqe..","..evooooevvvvhooovvvvvvvvexqqe..","..eooeeehhheeeeeehhhevvvvvexqe..","...eeehhgge.....egggheeevvvee...",".....ehhge.......egghhe.........","......eeee.......eeeeee.........","................................"],["..................e.............",".................efe............","................efge............",".............eeehggeeee.........","......e...eeehhhggggghe.........",".....eceeehghhhgggghhe..........","....eccehgiighgigggiighe........","....edchiiigghgighgggiihe.......","....edehhhhghhighhggggighe......","....edehhhhhhhghhhggghhee.......","....eehhhhhhhhhhhgggighe........","....ecehhgiigiihhgiggiihe.......","....eehhiiiggiighgighggghe......","....eehhggggiighhgighgge........","....ecehhhhhiihhhhggeee.........","....edcehhhhighhhhgghae.........","....edceehhhhhhhhhhhhe..........",".eeeedceeoehhhhhhhheee..........",".enledceuvvehhhheeoueqe.ee......",".eejlqpeovvuehevvvuewpqelle.....","...ejqqxeoovvvvvvvvoeqxjjmqe....","...ehggeeuvvoooovvvvoellmqxle...","...eggehvvvvoouvvvvvoeelqqlle...","....egeuvvvvvvvvvvvvvuolqqqle...","....eeuvvvvvvvvvvvvvvvoeqqqjle..","....euvvvvvvvvvvvvvvvvveqqxmle..","...euvvvvvvvvvvvvvvvvvoeeqqqle..","..euvvvvvvvvvvvvvvvvvvvueqqqle..",".euvvhoovvvvvvvvvvvvvvvvexqqqe..","..evooooevvvvhooovvvvvvvvexqqe..","..eooehhgeheeeeeegggheeevvveee..","......eeee......eegghheevvvee...",".................eeeeee.........","................................"],["..................e.............",".................efe............","................efge............",".............eeehggeeee.........","......e...eeehhhggggghe.........",".....eceeehghhhgggghhe..........","....eccehgiighgigggiighe........","....edchiiigghgighgggiihe.......","....edehhhhghhighhggggighe......","....edehhhhhhhghhhggghhee.......","....eehhhhhhhhhhhgggighe........","....ecehhgiigiihhgiggiihe.......","....eehhiiiggiighgighggghe......","....eehhggggiighhgighgge........","....ecehhhhhiihhhhggeee.........","....edcehhhhighhhhgghae.........","....edceehhhhhhhhhhhhe..........",".eeeedceeoehhhhhhhheee..........",".enledceuvvehhhheeoueqe.ee......",".eejlqpeovvuehevvvuewpqelle.....","...ejqqxeoovvvvvvvvoeqxjjmqe....","...ehggeeuvvoooovvvvoellmqxle...","...eggehvvvvoouvvvvvoeelqqlle...","....egeuvvvvvvvvvvvvvuolqqqle...","....eeuvvvvvvvvvvvvvvvoeqqqjle..","....euvvvvvvvvvvvvvvvvveqqxmle..","...euvvvvvvvvvvvvvvvvvoeeqqqle..","..euvvvvvvvvvvvvvvvvvvvueqqqle..",".euvvhoovvvvvvvvvvvvvvvvexqqqe..","..evooooevvvvhooovvvvvvvvexqqe..","..eeeehhggeeeeeeeegghhevvvexqe..","...eeehhgee......eeeeee.........",".....eeeee......................","................................"]],"poses":{"stand":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................e.....................................",".....................efe....................................",".....................egfe...................................","...................eeeggheee................................","..................ehgehgghhheee.............................","...................ehhhggghhhfhee...........................","..................egiigggighgiighe..........................",".................ehiggghgiggggiiihe.........................","................ehggeiihegighggghhe.........................",".................eeeleiedegghhighhhe........................","...................emlhjdcgghhgighhhe.......................","...................eljjjjjgihhhgghee........................","..................ehjgihahgihehhgghe........................","..................eghggaeshghsehhhfhe.......................","....................ehatqssshtaehgee........................","....................eddtqtssasreee..........................","....................ettttttseeuveee.........................",".....................eaattaeuoooouvoe.......................","......................eeeeeuopppqxeeee......................",".....................eeudxeuoppqqxveohe.....................","....................euevvjoeeqqqyruhhhhe....................","....................evuejmqppeeeeeehhhhee..ee...............","...................ehheeqqppppqqeeeehhheoeefe...............","...................ehgeeoqqppqoeoeooeeefvvvve...............","....................ee..eeeooooeweeooooovvvve...............",".......................eqwjeqqenwqeeooooovve................","......................eqqxejqqyrnqqeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................ehhhheehhhe..e.......................","......................ehgggeehggge..e.......................","......................eeeeee.eeeee..........................","............................................................"],"step":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................e...................................",".......................efe..................................",".......................egfe.................................",".....................eeeggheee..............................","....................ehgehgghhheee...........................",".....................ehhhggghhhfhee.........................","....................egiigggighgiighe........................","...................ehiggghgiggggiiihe.......................","..................ehggeiihegighggghhe.......................","...................eeeleiedegghhighhhe......................",".....................emlhjdcgghhgighhhe.....................",".....................eljjjjjgihhhgghee......................","....................ehjgihahgihehhgghe......................","....................eghggaeshghsehhhfhe.....................","......................ehatqssshtaehgee......................","......................eddtqtssasreee........................","......................ettttttseeuveee.......................",".......................eaattaeuoooouvoe.....................","........................eeeeeuopppqxeeee....................",".......................eeudxeuoppqqxveohe...................","......................euevvjoeeqqqyruhhhhe..................","......................evuejmqppeeeeeehhhhee..ee.............",".....................ehheeqqppppqqeeeehhheoeefe.............",".....................ehgeeoqqppqoeoeooeeefvvvve.............","......................ee..eeeooooeweeooooovvvve.............",".........................eqwjeqqenwqeeooooovve..............","........................eqqxejqqyrnqqeeeoooooe..............",".........................eeeoejjroeeee..eeeee...............",".........................euvue.euvue..e.....................","........................euvvoe.euvoe..e.....................",".......................euvvoe...evvoe.e.....................","......................ehhhhe....ehhhe.e.....................",".....................ehgggge....ehgge.e.....................","............................................................"],"attack":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................e...................................",".......................efe..................................",".......................egfe.................................","...................eheeeggheee..............................","....................ehgehgghhheee...........................",".....................ehhhggghhhghee.........................","...................ehgiigggighgiighe........................","..................ehiiggghgiggggiiih........................",".................eggigggghgiighggghhe.......................","..................eehgggghgiighggghhe.......................","...................eheeeghjlighheeehhe......................","..................ehieddellmhhhhjddhe.......................",".................egghecjhhjljjhhjjthe.......................","..................eegjjhahhgihahhjjjge......................","....................eghaaethgheshhgjee......................","....................eeeaaettthesseee........................","....................eaessqdddtqsseae........................","...............ee....eeeattttttseeee........................","..............euee...eqqeassssaeqqppe.......................","..............eovueeeqqqeqeeeeopqpppe.......................","..............eooovvueqqwxqpoopqexppoeeeee..................","..............eoooovvuojxoeqppqqovoeefvvve..................","...............eooooooeoouoeeeeehhheoooooe..................","................eeeooeqeovvhhheehheeooooe...................","...................exqqxeohhggheleooooee....................","...................eejjeeejhggghjeeeeeee....................","....................eeeouojehghjmjdddddde...................","...................eehouooeeeejjltccddddde..................","..................eggghooeeeeeeeoecccccddde.................",".................ehgggghe........ehecccccdde................",".................eeeeeee.........eeeeeccree.................","......................................ee....................","............................................................"],"attack2":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","................................ege.........................","...............................egge.........................","............................eeehggeeehe.....................",".........................eeehhhggheghe......................",".......................eehghhhggghhhe.......................","......................ehgiighgigggiighe.....................","......................hiiiggggighgggiioe....................",".....................ehhggghgiighggggigfe...................",".....................ehhggghgiighgggghee....................","....................ehheeehhgiljhgeeehe.....................",".....................ehddjhhhhmlledceihe....................",".....................ehcjjhhjjljhljtehgfe...................","....................egjjjhhshighaahjjgee....................","....................eejghhseaghaeaahge......................","......................eeesaqthttqaaeee......................","..............ee......eaeatqtddcqtaeae......................","..............eje.....eeersattttaseeee......................","..............elneeeeeqpeueesaaaeeuepwee....................","...eeeeeeeeeeeeeljhfejyqwevueeeeuueqqehoe...................","..edddddddddddddqmggggljxeeejvvneeejjhgghe..................",".eccccccccccccccpqggghvueeqpollopweeuhhghe..................","..eeeeeeeeeeeeeeljggheeeoeqqpoopqqeoeehhhe..................","..............eljeeeeeuooeeoqppqoeeooueee...................","..............eje.evvuoooeweooooeqeooovvue..................","..............eeeeuuooooeoqneqqexqoeoooovuee................","...............eeuoooooeqqxenqqnexqweooooouee...............","...............euoooooooeovuejxeuvoeeooooooue...............","................eoooooooeuvvoeeovvuoeooooooe................",".................eeeeeeehhheooooehhheeeeeee.................","......................eegggeeeeeegggee......................","......................ehgghe....ehggoe......................","......................eeeee......eeeee......................","............................................................"],"cast":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................e.....................................",".....................efe....................................",".....................egfe...................................","...................eeeggheee................................","..................ehgehgghhheee.............................","...................ehhhggghhhfhee...........................","..................egiigggighgiighe..........................",".................ehiggghgiggggiiihe.........................","................ehggeiihegighggghhe.........................",".................eeeleiedegghhighhhe........................","...................emlhjdcgghhgighhhe.......................","...................eljjjjjgihhhgghee........................","..................ehjgihahgihehhgghe........................","..................eghggaeshghsehhhfhe.......................",".................d..ehatqssshtaehgee........................","................b.b.eddtqtssasreee..........................",".................b..ettttttseeuveee.........................","..................ee.eaattaeuoooouvoe.......................",".................ehhe.eeeeeuopppqxeeee......................","................ehhhheeudxeuoppqqxveohe.....................","................ehhhhuevvjoeeqqqyruhhhhe....................",".................eehevuejmqppeeeeeehhhhee..ee...............",".................b.eeooeqqppppqqeeeehhheoeefe...............",".....................eeeoqqppqoeoeooeeefvvvve...............","........................eeeooooeweeooooovvvve...............",".......................eqwjeqqenwqeeooooovve................","......................eqqxejqqyrnqqeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................ehhhheehhhe..e.......................","......................ehgggeehggge..e.......................","......................eeeeee.eeeee..........................","............................................................"],"victory":["...................................cd.......................",".................................b.cd.......................","...................................cd..b....................","...................................cd.......................","...................................cd.......................","...................................cd.......................","...................................cd.......................","......................e...........ejjje.....................",".....................efe..........eee.......................",".....................egfe.........ehhe......................","...................eeeggheee......ehhe......................","..................ehgehgghhheee...euve......................","...................ehhhggghhhfhee.euve......................","..................egiigggighgiigheeuve......................",".................ehiggghgiggggiiiheuve......................","................ehggeiihegighggghhe.........................",".................eeeleiedegghhighhhe........................","...................emlhjdcgghhgighhhe.......................","...................eljjjjjgihhhgghee........................","..................ehjgihahgihehhgghe........................","..................eghggaeshghsehhhfhe.......................","....................ehatqssshtaehgee........................","....................eddtqtssasreee..........................","....................ettttttseeuveee.........................",".....................eaattaeuoooouvoe.......................","......................eeeeeuopppqxeeee......................",".....................eeudxeuoppqqxveohe.....................","....................euevvjoeeqqqyruhhhhe....................","....................evuejmqppeeeeeehhhhee..ee...............","...................ehheeqqppppqqeeeehhheoeefe...............","...................ehgeeoqqppqoeoeooeeefvvvve...............","....................ee..eeeooooeweeooooovvvve...............",".......................eqwjeqqenwqeeooooovve................","......................eqqxejqqyrnqqeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................ehhhheehhhe..e.......................","......................ehgggeehggge..e.......................","......................eeeeee.eeeee..........................","............................................................"],"victory2":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................e.....................................",".....................efe....................................",".....................egfe...................................","...................eeeggheee................................","..................ehgehgghhheee.............................","...................ehhhggghhhfhee...........................","..................egiigggighgiighe..........................",".................ehiggghgiggggiiihe.........................","................ehggeiihegighggghhe.........................",".................eeeleiedegghhighhhe........................","...................emlhjdcgghhgighhhe.......................","...................eljjjjjgihhhgghee........................","..................ehjgihahgihehhgghe........................","..................eghggaeshghsehhhfhe.......................","....................ehatqssshtaehgee........................","....................eddtqtssasreee..........................","....................ettttttseeuveee.........................",".....................eaattaeuoooouvoe.......................","......................eeeeeuopppqxeeee......................",".....................eeudxeuoppqqxveohe.....................","....................euevvjoeeqqqyruhhhhe....................","....................evuejmqppeeeeeehhhhee..ee...............","...................ehheeqqppppqqeeeehhheoeefe...............","...................ehgeeoqqppqoeoeooeeefvvvve...............","....................ee..eeeooooeweeooooovvvve...............",".......................eqwjeqqenwqeeooooovve................","......................eqqxejqqyrnqqeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................ehhhheehhhe..e.......................","......................ehgggeehggge..e.......................","......................eeeeee.eeeee..........................","............................................................"],"item":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................e.....................................",".....................efe....................................",".....................egfe...................................","...................eeeggheee................................","..................ehgehgghhheee.............................","...................ehhhggghhhfhee...........................","..................egiigggighgiighe..........................",".................ehiggghgiggggiiihe.........................","................ehggeiihegighggghhe.........................",".................eeeleiedegghhighhhe........................","...................emlhjdcgghhgighhhe.......................","...................eljjjjjgihhhgghee........................","..................ehjgihahgihehhgghe........................","..................eghggaeshghsehhhfhe.......................","....................ehatqssshtaehgee........................","....................eddtqtssasreee..........................","....................ettttttseeuveee.........................","..................ee.eaattaeuoooouvoe.......................",".................ehhe.eeeeeuopppqxeeee......................","................ehhhheeudxeuoppqqxveohe.....................","................ehhhhuevvjoeeqqqyruhhhhe....................",".................eehevuejmqppeeeeeehhhhee..ee...............","...................eeooeqqppppqqeeeehhheoeefe...............",".....................eeeoqqppqoeoeooeeefvvvve...............","........................eeeooooeweeooooovvvve...............",".......................eqwjeqqenwqeeooooovve................","......................eqqxejqqyrnqqeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................ehhhheehhhe..e.......................","......................ehgggeehggge..e.......................","......................eeeeee.eeeee..........................","............................................................"],"hurt":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".......................ege..................................",".......................egge.................................","...................eheeeggheee..............................","....................ehgehgghhheee...........................",".....................ehhhggghhhghee.........................","...................ehgiigggighgiighe........................","..................eoiiggghgiggggiiih........................",".................efgigggghgiighggghhe.......................","..................eehgggghgiighggghhe.......................","...................eheeeghggighheeehhe......................","..................ehiecdegjlhhhhncdfe.......................",".................efghecjjlmljjhhjjtfe.......................","..................eegjjhhhjlihahhjjjge......................","....................egjhaafhgsasfhgjee......................","....................ehhatthhsssssree........................",".....................eheetdhdreesesr........................","......................esstttttssree.........................",".......................eesaaaaeeee..........................",".......................eueeeeeqqqqe.........................",".......................ejjoqqnqqqye.........................",".................eee....eqqpppxjjfee........................",".................ehhe..eeqqppqovvoeue.......................",".................ehhoeeeqeooooeeuvooe.......................",".................ehhehgpqxexqqxeehohoe......................",".................ehhehgexeejqqjehhgguoe.....................",".................eeeehgeeooexjeehgggeuoeeee.................","....................ehhhoooooooehggheeuooe..................","....................eehheeeeeeeeehheeeeee...................","............................................................"],"kneel":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".......................ege..................................",".......................egge.................................","...................eheeeggheee..............................","....................ehgehgghhheee...........................",".....................ehhhggghhhghee.........................","...................ehgiigggighgiighe........................","..................eoiiggghgiggggiiih........................",".................efgigggghgiighggghhe.......................","..................eehgggghgiighggghhe.......................","...................eheeeghggighheeehhe......................","..................ehiecdegjlhhhhncdfe.......................",".................efghecjjlmljjhhjjtfe.......................","..................eegjjhhhjlihahhjjjge......................","....................egjhaafhgsasfhgjee......................","....................ehhatthhsssssree........................",".....................eheetdhdreesesr........................","......................esstttttssree.........................",".......................eesaaaaeeee..........................",".......................eueeeeeqqqqe.........................",".......................ejjoqqnqqqye.........................",".................eee....eqqpppxjjfee........................",".................ehhe..eeqqppqovvoeue.......................",".................ehhoeeeqeooooeeuvooe.......................",".................ehhehgpqxexqqxeehohoe......................",".................ehhehgexeejqqjehhgguoe.....................",".................eeeehgeeooexjeehgggeuoeeee.................","....................ehhhoooooooehggheeuooe..................","....................eehheeeeeeeeehheeeeee...................","............................................................"],"ko":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","..........................ege...............................","..........................egge..............................","......................eheeeggheee...........................",".......................ehfehgghhheee........................","........................ehhhggghhhfhee......................","......................ehfiigggighgiighe.....................",".....................ehiiggghgiggggiiih.....................","....................efgigggghgiighgggfhe....................",".....................eehgggghgiighggghheee..................","......................eheeefhjlighheeehheue.................",".....................ehiecdrjlmohhhncdfeuvve................","....................efgfecjlfjljjhhjjtoeuvvve...............",".....................eefijhaafgifshhjjjgeuvve...............",".....................eeeghsaaahgstahhgjreuvvve..............","....................euveeeaaatthataseeeweuvvve..............","....................eueesesresddareseseqqeuvvhe.............","...................euewqreessttttasreenjmeeeehe.............","....................enmyjeuresaasrefgooonerooe..............",".....................enoooeueeeeehfgghoeeeeee...............",".....................eeefgggge...ehghee.....................","........................ehgghe....eee.......................",".........................eeee...............................","............................................................"],"defend":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".........................ege................................",".........................egge...............................",".....................eheeeggheee............................","......................eogehgghhheee.........................",".......................ehhhggghhhghee.......................",".....................ehgiigggighgiighe......................","....................eoiiggghgiggggiiih......................","...................efgigggghgiighggghhe.....................","....................eehgggghgiighggghhe.....................",".....................eheeeghjlighheeehhe....................","....................ehiecdellmhhhhitdhe.....................","...................efghecjlfjljjhhjjthe.....................","....................eegjjraafgifshhjjjge....................","......................eghsarshgsrshhgjee....................","......................eeeaaqtthtqaseee......................","......................eseatqtddtqtaese......................","......................eeeeesttttasreee......................",".....................eejlllreaaareuepqeee...................","....................exlppppjlreeuuewqyjehe..................","...................ejjppppppjleneeenjlvehhe.................","...................ejmypyjpymleopqeevvohghe.................","...................ejqqyvvjmqjepqqeoeehhhe..................","...................ejqqjvvjqqjeqoeeooueee...................","..................eejqqqjjmqqjeoeweooouvve..................","...............eeeuejqyqqqqyqjeenqoeoooovveee...............","...............euvooenmqqqqqxrwnrnqqeooooouve...............","...............eoooooexqqqqyrnjruvoeooooooooe...............","................eoooooenlljreeeovvveoooooooe................",".................eeeeeeeeeeeooooehhheeeeeee.................","......................eefggeeeeeegggee......................","......................eogghe....ehgghe......................","......................eeeee......eeeee......................","............................................................"]},"portraits":{"normal":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","......eegghhaaaaeeaahhggaaeesshhhhggjjeeee.","......eegghhaaaeeeeahhggaeeeeshhhhggjjeeee.","......eeeeeeaaaedpettthhtepdeasseeeeee.....","......eeeeeeaaaepqettthhteqpeasseeeeee.....","......eeaaeeaateqqetddddteqqetsseeaaee.....","......eeaaeeaataeeatddddtaeeatsseeaaee.....","........eeeeeessaattttttttaasseeeeeeee.....","........eeeeeessaatteettttaasseeeeeeee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."],"smile":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","......eegghhaaaaeeaahhggaaeesshhhhggjjeeee.","......eegghhaaaaaaaahhggaaaaashhhhggjjeeee.","......eeeeeeaaaaeeattthhtaeeaasseeeeee.....","......eeeeeeaaaeaaettthhteaaeasseeeeee.....","......eeaaeeaataaaatddddtaaaatsseeaaee.....","......eeaaeeaataaaatddddtaaaatsseeaaee.....","........eeeeeesRRattttttttaRRseeeeeeee.....","........eeeeeessaateaaetttaasseeeeeeee.....","......eeqqeeuueeeeaaeeaaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."],"angry":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaeeahhggiihhaeehhhjjjjjjffee.","......eegghhaaaaeeeahhggaeeesshhhhggjjeeee.","......eegghhaaaaaaaahhggaaaaashhhhggjjeeee.","......eeeeeeaaaeeeattthhtaeeeasseeeeee.....","......eeeeeeaaaepqettthhteqpeasseeeeee.....","......eeaaeeaateqqetddddteqqetsseeaaee.....","......eeaaeeaataeeatddddtaeeatsseeaaee.....","........eeeeeessaattttttttaasseeeeeeee.....","........eeeeeessaateeeetttaasseeeeeeee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."],"surprise":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","......eegghhaaaaeeaahhggaaeesshhhhggjjeeee.","......eegghhaaaaeeaahhggaaeeashhhhggjjeeee.","......eeeeeeaaaeddettthhteddeasseeeeee.....","......eeeeeeaaaedqettthhteqdeasseeeeee.....","......eeaaeeaateddetddddteddetsseeaaee.....","......eeaaeeaataeeatddddtaeeatsseeaaee.....","........eeeeeessaattttttttaasseeeeeeee.....","........eeeeeessaataeeatttaasseeeeeeee.....","......eeqqeeuueeeeae88eaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaeeaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."],"sad":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaaaeehggiiheeahhhhjjjjjjffee.","......eegghhaaaeeeaahhggaaeeeshhhhggjjeeee.","......eegghhaaaaaaaahhggaaaaashhhhggjjeeee.","......eeeeeeaaaaeeattthhtaeeaasseeeeee.....","......eeeeeeaaaepqettthhteqpeasseeeeee.....","......eeaaeeaateqqetddddteqqetsseeaaee.....","......eeaaeeaataeeatddddtaeeatsseeaaee.....","........eeeeeessaattttttttaasseeeeeeee.....","........eeeeeessaataeeatttaasseeeeeeee.....","......eeqqeeuueeeeaeaaeaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."],"serious":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaeeeehggiiheeeehhhjjjjjjffee.","......eegghhaaaaeeaahhggaaeesshhhhggjjeeee.","......eegghhaaaaaaaahhggaaaaashhhhggjjeeee.","......eeeeeeaaaeeeettthhteeeeasseeeeee.....","......eeeeeeaaaepqettthhteqpeasseeeeee.....","......eeaaeeaateqqetddddteqqetsseeaaee.....","......eeaaeeaataeeatddddtaeeatsseeaaee.....","........eeeeeessaattttttttaasseeeeeeee.....","........eeeeeessaatteeetttaasseeeeeeee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."],"front":["............eeggee.........................","............eeggee.........................","............eeggffee.......................","............eeggffee.......................","....eehheeeeeegggghheeeeee.................","....eehheeeeeegggghheeeeee.................","......eehhggeehhgggghhhhhheeeeee...........","......eehhggeehhgggghhhhhheeeeee...........","........eehhhhhhgggggghhhhhhgghheeee.......","........eehhhhhhgggggghhhhhhgghheeee.......","....eehhggiiiiggggggiigghhggiiiigghhee.....","....eehhggiiiiggggggiigghhggiiiigghhee.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","..eehhiiiigggggghhggiiggggggggiiiiiihh.....","eeggggiigggggggghhggiiiigghhgggggghhhhee...","eeggggiigggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","..eeeehhgggggggghhggiiiigghhgggggghhhhee...","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","....eehheeeeeegghhjjlliigghhhheeeeeehhooee.","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","..eehhiieeddddeellllmmhhhhhhhhjjddddhhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","eegggghheeccjjllhhjjlljjjjhhhhjjjjcchhee...","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","..eeeeggjjjjhhaaaahhggiihhaahhhhjjjjjjffee.","......eegghhaaaaeeaahhggaaeesshhhhggjjeeee.","......eegghhaaaaaaaahhggaaaaashhhhggjjeeee.","......eeeeeeaaaeeeettthhteeeeasseeeeee.....","......eeeeeeaaaepqettthhteqpeasseeeeee.....","......eeaaeeaateqqetddddteqqetsseeaaee.....","......eeaaeeaataeeatddddtaeeatsseeaaee.....","........eeeeeessaattttttttaasseeeeeeee.....","........eeeeeessaatteeetttaasseeeeeeee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","......eeqqeeuueeeeaaaaaaaaeeeeuueeqqee.....","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eeeeqqppqqeeuuuueeeeeeeeuuuueeqqppwweeee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","..eejjxxqqqqeeeeeejjuuuujjeeeeeeqqqqxxjjee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","....eelljjjjeeqqppoollllooppqqeejjjjlleeee.","..........................................."]}},"mirka":{"pal":{"a":"#f8d2a2","b":"#d5efec","c":"#e9e3e6","d":"#fefcf9","e":"#050100","f":"#8f4923","g":"#ae4f23","h":"#723419","i":"#c6783a","j":"#d7b039","l":"#f4d569","m":"#4b7480","n":"#b2a244","o":"#63312b","p":"#5597ce","q":"#336b94","r":"#2c1c07","s":"#edbe95","t":"#fbe7cd","u":"#b13329","v":"#ce3124","w":"#2f5f85","x":"#c1af54","y":"#acaa60","1":"#a8a6d4","2":"#d0d0ee","3":"#7c78b4","4":"#f6f6ff","Y":"#ffd648","Z":"#d08420","X":"#9a5a10","P":"#6a6090","Q":"#443c64","O":"#2a2440","M":"#4e4268","K":"#3a2e50","J":"#6a5a88","L":"#a090c0","8":"#a03050","9":"#ff9a9c","R":"#ff9a9c"},"front":[["........ee..e2e.......ee........","........eLe.e21e.....eLe........","........eheee223eee.eKJe........",".........e32e322333eeee.........","..........e33322233323ee........","........e324422242324423e.......",".......e34422232422224443.......","......e224222232442322233e......",".......ee3222232442322233e......","........e3eee23244233eee3oe.....",".....eee34e44e44333332443ee.....",".....ee223e224h2422332223ee.....",".....e2ee222haahgiha33222fe.....",".....e122eghaaeahgaes3322ee.....",".....e222eeeaaZtthtZaseee1e.....",".....e222eaeatZt44tZtseae1e.....",".....e2212eeesattttaseeee1e.....","......e12eQeueeaaaaeeueQee......","......eeeQPQeuueeeeuueQPOee.....","......eejxQQeeejuujeeeQQxje.....",".......eeljjeQPolloPQejjlee.....",".......eeoueeQQPooPQQeeuOe......",".......eOOoeeeoQPPQoeeeoOOe.....",".......eOQQOeQeooooeQeOQQOe.....",".......eeOOeoQjeQQejQoeOOee.....","......euueeQQxexQQjexOQeeuue....","......evooooeeoexxeoeeoooove....",".....euvooooeovueeuuoeoooovue...","....evvoooooeuvvoovvueooooovue..","....evvooooeOOOeooeOOOeooooue...",".....eeeeeeeQQQeeeeQQQeeeeee....","..........eOQQOe..eOQQOe........","..........eeeee....eeeee........","................................"],["........ee............ee........","........eLe.e2e......eLe........","........eJKee21e....eKJe........","........eheee223eeeeKJe.........",".........e32e322333eee..........","..........e33322233323ee........","........e324422242324423e.......",".......e34422232422224443.......","......e224222232442322233e......",".......ee3222232442322233e......","........e3eee23244233eee3oe.....",".....eee34e44e44333332443ee.....",".....ee223e224h2422332223ee.....",".....e1ee222haahgiha33222fe.....",".....e222eghaaeahgaes3322ee.....",".....e222eeeaaZtthtZaseee1e.....",".....e221eaeatZt44tZtseae1e.....",".....e2122eeesattttaseeee1e.....","......e22eQeueeaaaaeeuePOee.....","......eeeQPQeuueeeeuueQQxje.....","......eejxQQeeejuujeeeQjlee.....",".......eeljjeQPolloPQejuOe......",".......eeoueeQQPooPQQeeoOOe.....",".......eOOoeeeoQPPQoeeeQQOe.....",".......eOQQOeQeooooeQeOOOee.....",".......eeOOeoQjeQQejQoeeeuue....","......euueeQQxexQQjexOQooove....","......evooooeeoexxeoeeoooove....",".....euvooooeovueeuuoeoooovue...","....evvoooooeuvvoovvueooooovue..","....evvoooeOQQOeoeeQQQeeeeeee...","..........eeeee..eeOQQOeeeee....","..................eeeeee........","................................"],["........ee............ee........","........eLe.e2e......eLe........","........eJKee21e....eKJe........","........eheee223eeeeKJe.........",".........e32e322333eee..........","..........e33322233323ee........","........e324422242324423e.......",".......e34422232422224443.......","......e224222232442322233e......",".......ee3222232442322233e......","........e3eee23244233eee3oe.....",".....eee34e44e44333332443ee.....",".....ee223e224h2422332223ee.....",".....e1ee222haahgiha33222fe.....",".....e222eghaaeahgaes3322ee.....",".....e222eeeaaZtthtZaseee1e.....",".....e221eaeatZt44tZtseae1e.....",".....e2122eeesattttaseeee1e.....","......eeeQPeueeaaaaeeueQee......","......eejxQQeuueeeeuueQPOee.....","......e2eljQeeejuujeeeQQxje.....",".......eeoujeQPolloPQejjlee.....",".......eOOoeeQQPooPQQeeuOe......",".......eOQQeeeoQPPQoeeeoOOe.....",".......eeOOOeQeooooeQeOQQOe.....","......euueeeoQjeQQejQoeOOee.....","......evoooQQxexQQjexOQeeuue....","......evooooeeoexxeoeeoooove....",".....euvooooeovueeuuoeoooovue...","....evvoooooeuvvoovvueooooovue..","....eeeeeeeeQQQeeoeOQQOeoooue...",".....eeeeeeOQQOee..eeeee........","..........eeeeee................","................................"]],"side":[["......ee1e......................","......ee21e.....................",".....eee223eee..................","....e32e322333eee...............",".....e33322233313ee.............","....e24422242324423e............","...e3422232422224443e...........","..e322e443e242322233e...........","...eee4e4e4e223342333e..........",".....e3432422233242333e.........",".....e42222224333223eee.........","....eh2giha3243e33223ee.........","....eghggaes323se33313e.........","......ehatZsss3tae32eee.........","......e44tZtssasreee11e.........","......ettttttseeuveee1e.........",".......eaattaeuoooouvoe.........","........eeeeeuoPPPQxeeee........",".......eeuJxeuoPPQQxveoOe.......","......euevvjoeeQQQyruOOOOe......","......evuejMQPPeeeeeeOOOOee..ee.",".....eOOeeQQPPPPQQeeeeOOOeoeeQe.",".....eOQeeoQQPPQoeoeooeeeQvvvve.","......ee..eeeooooeOeeooooovvvve.",".........eQOjeQQenOQeeooooovve..","........eQQxejQQyrnQQeeeoooooe..",".........eeeoejjroeeee..eeeee...","..........euvvuevvue..e.........","..........euvvoevvoe..e.........","..........euvvoevvoe..e.........",".........eOOOOeeOOOe..e.........","........eOQQQeeOQQQe..e.........","........eeeeee.eeeee............","................................"],["........eee.....................","........ee1e....................","........ee21e...................",".......eee223eee................","......e32e322333eee.............",".......e33322233313ee...........","......e24422242324423e..........",".....e3422232422224443e.........","....e322e443e242322233e.........",".....eee4e4e4e223342333e........",".......e3432422233242333e.......",".......e42222224333223eee.......","......eh2giha3243e33223ee.......","......eghggaes323se33313e.......","........ehatZsss3tae32eee.......","........e44tZtssasreee11e.......","........ettttttseeuveee1e.......",".........eaattaeuoooouvoe.......","..........eeeeeuoPPPQxeeee......",".........eeuJxeuoPPQQxveoOe.....","........euevvjoeeQQQyruOOOOe....","........evuejMQPPeeeeeeOOOOee..e",".......eOOeeQQPPPPQQeeeeOOOeoeeQ",".......eOQeeoQQPPQoeoeooeeeQvvvv","........ee..eeeooooeOeeooooovvvv","...........eQOjeQQenOQeeooooovve","..........eQQxejQQyrnQQeeeoooooe","...........eeeoejjroeeee..eeeee.","...........euvue.euvue..e.......","..........euvvoe.euvoe..e.......",".........euvvoe...evvoe.e.......","........eOOOOe....eOOOe.e.......",".......eOQQQQe....eOQQe.e.......","................................"],["......eee.......................","......ee1e......................","......ee21e.....................",".....eee223eee..................","....e32e322333eee...............",".....e33322233313ee.............","....e24422242324423e............","...e3422232422224443e...........","..e322e443e242322233e...........","...eee4e4e4e223342333e..........",".....e3432422233242333e.........",".....e42222224333223eee.........","....eh2giha3243e33223ee.........","....eghggaes323se33313e.........","......ehatZsss3tae32eee.........","......e44tZtssasreee11e.........","......ettttttseeuveee1e.........",".......eaattaeuoooouvoe.........","........eeeeeuoPPPQxeeee........",".......eeuJxeuoPPQQxveoOe.......","......euevvjoeeQQQyruOOOOe......","......evuejMQPPeeeeeeOOOOee..ee.",".....eOOeeQQPPPPQQeeeeOOOeoeeQe.",".....eOQeeoQQPPQoeoeooeeeQvvvve.","......ee..eeeooooeOeeooooovvvve.",".........eQOjeQQenOQeeooooovve..","........eQQxejQQyrnQQeeeoooooe..",".........eeeoejjroeeee..eeeee...","..........euvueuvue...e.........","..........euvoeuvvoe..e.........","...........evoe.euvvoee.........","..........eOOe..eOOOOee.........","..........eOQe.eOQQQQee.........","................................"]],"back":[[".......eLe.......e1e.eLe........",".......eJKe.....e12eeKJe........","........eJKe.eee322eeee.........","......e..eeee333222223e.........",".....e2eee32333222233e..........","....e22e324423242224423e........","....e4234442232423222443e.......","....e4e333323342332222423e......","....e4e3333333233322233ee.......","....ee33333333333222423e........","....e2e33244244332422443e.......","....ee3344422442324232223e......","....ee33222244233242322e........","....e2e3333344333322eee.........","....e42e3333423333223ae.........","....e42ee333333333333e1eeee.....",".eeee42eeoe33333333eee1111e.....",".e34e42euvve3333eeoueqe1eee.....",".ee24qpeovvue3evvvuewpqe44e.....","...e2qq3eoovvvvvvvvoeq3223qe....","...ehggeeuvvoooovvvvoe443q34e...","...eggehvvvvoouvvvvvoee4qq44e...","....eQeuvvvvvvvvvvvvvuolQQQle...","....eeuvvvvvvvvvvvvvvvoeQQQjle..","....euvvvvvvvvvvvvvvvvveQQxMle..","...euvvvvvvvvvvvvvvvvvoeeQQQle..","..euvvvvvvvvvvvvvvvvvvvueQQQle..",".euvvOoovvvvvvvvvvvvvvvvexQQQe..","..evooooevvvvOooovvvvvvvvexQQe..","..eooeeeOOOeeeeeeOOOevvvvvexQe..","...eeeOOQQe.....eQQQOeeevvvee...",".....eOOQe.......eQQOOe.........","......eeee.......eeeeee.........","................................"],[".......ee.........e...ee........",".......eLe.......e1e.eLe........",".......eJKe.....e12eeKJe........","........eJKe.eee322eeee.........","......e..eeee333222223e.........",".....e2eee32333222233e..........","....e22e324423242224423e........","....e4234442232423222443e.......","....e4e333323342332222423e......","....e4e3333333233322233ee.......","....ee33333333333222423e........","....e2e33244244332422443e.......","....ee3344422442324232223e......","....ee33222244233242322e........","....e2e3333344333322eee.........","....e42e3333423333223ae.........","....e42ee333333333333e1eeee.....",".eeee42eeoe33333333eee1111e.....",".e34e42euvve3333eeoueqe1eee.....",".ee24qpeovvue3evvvuewpqe44e.....","...e2qq3eoovvvvvvvvoeq3223qe....","...ehggeeuvvoooovvvvoe443q34e...","...eggehvvvvoouvvvvvoee4qq44e...","....eQeuvvvvvvvvvvvvvuolQQQle...","....eeuvvvvvvvvvvvvvvvoeQQQjle..","....euvvvvvvvvvvvvvvvvveQQxMle..","...euvvvvvvvvvvvvvvvvvoeeQQQle..","..euvvvvvvvvvvvvvvvvvvvueQQQle..",".euvvOoovvvvvvvvvvvvvvvvexQQQe..","..evooooevvvvOooovvvvvvvvexQQe..","..eooeOOQeOeeeeeeQQQOeeevvveee..","......eeee......eeQQOOeevvvee...",".................eeeeee.........","................................"],[".......ee.........e...ee........",".......eLe.......e1e.eLe........",".......eJKe.....e12eeKJe........","........eJKe.eee322eeee.........","......e..eeee333222223e.........",".....e2eee32333222233e..........","....e22e324423242224423e........","....e4234442232423222443e.......","....e4e333323342332222423e......","....e4e3333333233322233ee.......","....ee33333333333222423e........","....e2e33244244332422443e.......","....ee3344422442324232223e......","....ee33222244233242322e........","....e2e3333344333322eee.........","....e42e3333423333223ae.........","....e42ee333333333333e1eeee.....",".eeee42eeoe33333333eee1111e.....",".e34e42euvve3333eeoueqe1eee.....",".ee24qpeovvue3evvvuewpqe44e.....","...e2qq3eoovvvvvvvvoeq3223qe....","...ehggeeuvvoooovvvvoe443q34e...","...eggehvvvvoouvvvvvoee4qq44e...","....eQeuvvvvvvvvvvvvvuolQQQle...","....eeuvvvvvvvvvvvvvvvoeQQQjle..","....euvvvvvvvvvvvvvvvvveQQxMle..","...euvvvvvvvvvvvvvvvvvoeeQQQle..","..euvvvvvvvvvvvvvvvvvvvueQQQle..",".euvvOoovvvvvvvvvvvvvvvvexQQQe..","..evooooevvvvOooovvvvvvvvexQQe..","..eeeeOOQQeeeeeeeeQQOOevvvexQe..","...eeeOOQee......eeeeee.........",".....eeeee......................","................................"]],"poses":{"stand":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","....................eee.....................................","....................ee1e....................................","....................ee21e...................................","...................eee223eee................................","..................e32e322333eee.............................","...................e33322233313ee...........................","..................e24422242324423e..........................",".................e3422232422224443e.........................","................e322e443e242322233e.........................",".................eee4e4e4e223342333e........................","...................e3432422233242333e.......................","...................e42222224333223eee.......................","..................eh2giha3243e33223ee.......................","..................eghggaes323se33313e.......................","....................ehatZsss3tae32eee.......................","....................e44tZtssasreee11e.......................","....................ettttttseeuveee1e.......................",".....................eaattaeuoooouvoe.......................","......................eeeeeuoPPPQxeeee......................",".....................eeuJxeuoPPQQxveoOe.....................","....................euevvjoeeQQQyruOOOOe....................","....................evuejMQPPeeeeeeOOOOee..ee...............","...................eOOeeQQPPPPQQeeeeOOOeoeeQe...............","...................eOQeeoQQPPQoeoeooeeeQvvvve...............","....................ee..eeeooooeOeeooooovvvve...............",".......................eQOjeQQenOQeeooooovve................","......................eQQxejQQyrnQQeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................eOOOOeeOOOe..e.......................","......................eOQQQeeOQQQe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"step":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................eee...................................","......................ee1e..................................","......................ee21e.................................",".....................eee223eee..............................","....................e32e322333eee...........................",".....................e33322233313ee.........................","....................e24422242324423e........................","...................e3422232422224443e.......................","..................e322e443e242322233e.......................","...................eee4e4e4e223342333e......................",".....................e3432422233242333e.....................",".....................e42222224333223eee.....................","....................eh2giha3243e33223ee.....................","....................eghggaes323se33313e.....................","......................ehatZsss3tae32eee.....................","......................e44tZtssasreee11e.....................","......................ettttttseeuveee1e.....................",".......................eaattaeuoooouvoe.....................","........................eeeeeuoPPPQxeeee....................",".......................eeuJxeuoPPQQxveoOe...................","......................euevvjoeeQQQyruOOOOe..................","......................evuejMQPPeeeeeeOOOOee..ee.............",".....................eOOeeQQPPPPQQeeeeOOOeoeeQe.............",".....................eOQeeoQQPPQoeoeooeeeQvvvve.............","......................ee..eeeooooeOeeooooovvvve.............",".........................eQOjeQQenOQeeooooovve..............","........................eQQxejQQyrnQQeeeoooooe..............",".........................eeeoejjroeeee..eeeee...............",".........................euvue.euvue..e.....................","........................euvvoe.euvoe..e.....................",".......................euvvoe...evvoe.e.....................","......................eOOOOe....eOOOe.e.....................",".....................eOQQQQe....eOQQe.e.....................","............................................................"],"attack":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".....................ee.e...................................",".....................eLe1e..................................",".....................eJe21e.................................","...................eheee223eee..............................","....................e32e322333eee...........................",".....................e33322233323ee.........................","...................e324422242324423e........................","..................e34422232422224443........................",".................e224222232442322233e.......................","..................ee3222232442322233e.......................","...................e3eee23244233eee33e......................","..................e34e44e44333332443ee......................",".................e223e22hh24223322t3ee......................","..................ee222hahhgiha33222ge......................","....................eghaaethghes3322ee......................","....................eeeaaettthesseee1e......................","....................eaessZ444tZsseae1e......................","...............ee....eeeattttttseeee1e......................","..............euee...eQQeassssaeQQPPe.......................","..............eovueeeQQQeQeeeeoPQPPPe.......................","..............eooovvueQQOxQPooPQexPPoeeeee..................","..............eoooovvuojxoeQPPQQovoeeQvvve..................","...............eooooooeoouoeeeeeOOOeoooooe..................","................eeeooeQeovvOOOeeOOeeooooe...................","...................exQQxeoOOQQOeleooooee....................","...................eejjeeejOQQQOjeeeeeee....................","....................eeeouojeOQOjMjJJJJJJe...................","...................eeOouooeeeejjltKKJJJJJe..................","..................eQQQOooeeeeeeeoeKKKKKJJJe.................",".................eOQQQQOe........eOecccccdde................",".................eeeeeee.........eeeeeccree.................","......................................ee....................","............................................................"],"attack2":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................ee........e2e..ee.....................","......................eLe......e22e.eLe.....................","......................eJKe..eee322eeehe.....................",".......................eJeee333223e23e......................",".......................ee32333222333e.......................","......................e324423242224423e.....................","......................3444222242322244oe....................",".....................e332223244232222421e...................",".....................e3322232442322223ee....................","....................e33eee33244232eee3e.....................",".....................e34423333344e42e43e....................",".....................e3222332242h42te321e...................","....................eg22233shighaah222ee....................","....................ee2233seaghaeaahge......................","......................eeesaZthttZaaeee......................","..............ee......eaeatZt442Ztaeae......................","..............e2e.....eeersattttaseeee......................","..............elneeeeeQPeueesaaaeeuePOee....................","...eeeeeeeeeeeeeljOQejyQOevueeeeuueQQeOoe...................","..eJJJJJJJJJJJJJQMQQQQljxeeejvvneeejjOQQOe..................",".eKKKKKKKKKKKKKKPQQQQOvueeQPolloPOeeuOOQOe..................","..eeeeeeeeeeeeeeljQQOeeeoeQQPooPQQeoeeOOOe..................","..............eljeeeeeuooeeoQPPQoeeooueee...................","..............eje.evvuoooeOeooooeQeooovvue..................","..............eeeeuuooooeoQneQQexQoeoooovuee................","...............eeuoooooeQQxenQQnexQOeooooouee...............","...............euoooooooeovuejxeuvoeeooooooue...............","................eoooooooeuvvoeeovvuoeooooooe................",".................eeeeeeeOOOeooooeOOOeeeeeee.................","......................eeQQQeeeeeeQQQee......................","......................eOQQOe....eOQQoe......................","......................eeeee......eeeee......................","............................................................"],"cast":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","....................eee.....................................","....................ee1e....................................","....................ee21e...................................","...................eee223eee................................","..................e32e322333eee.............................","...................e33322233313ee...........................","..................e24422242324423e..........................",".................e3422232422224443e.........................","................e322e443e242322233e.........................",".................eee4e4e4e223342333e........................","...................e3432422233242333e.......................","...................e42222224333223eee.......................","..................eh2giha3243e33223ee.......................","..................eghggaes323se33313e.......................",".................4..ehatZsss3tae32eee.......................","................b.b.e44tZtssasreee11e.......................",".................b..ettttttseeuveee1e.......................","..................ee.eaattaeuoooouvoe.......................",".................eOOe.eeeeeuoPPPQxeeee......................","................eOOOOeeuJxeuoPPQQxveoOe.....................","................eOOOOuevvjoeeQQQyruOOOOe....................",".................eeOevuejMQPPeeeeeeOOOOee..ee...............",".................b.eeooeQQPPPPQQeeeeOOOeoeeQe...............",".....................eeeoQQPPQoeoeooeeeQvvvve...............","........................eeeooooeOeeooooovvvve...............",".......................eQOjeQQenOQeeooooovve................","......................eQQxejQQyrnQQeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................eOOOOeeOOOe..e.......................","......................eOQQQeeOQQQe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"victory":["...................................24.......................",".................................b.24.......................","...................................24..b....................","...................................24.......................","...................................24.......................","...................................24.......................","...................................24.......................","....................eee...........e222e.....................","....................ee1e..........eee.......................","....................ee21e.........ehhe......................","...................eee223eee......ehhe......................","..................e32e322333eee...euve......................","...................e33322233313ee.euve......................","..................e24422242324423eeuve......................",".................e3422232422224443euve......................","................e322e443e242322233e.........................",".................eee4e4e4e223342333e........................","...................e3432422233242333e.......................","...................e42222224333223eee.......................","..................eh2giha3243e33223ee.......................","..................eghggaes323se33313e.......................","....................ehatZsss3tae32eee.......................","....................e44tZtssasreee11e.......................","....................ettttttseeuveee1e.......................",".....................eaattaeuoooouvoe.......................","......................eeeeeuoPPPQxeeee......................",".....................eeuJxeuoPPQQxveoOe.....................","....................euevvjoeeQQQyruOOOOe....................","....................evuejMQPPeeeeeeOOOOee..ee...............","...................eOOeeQQPPPPQQeeeeOOOeoeeQe...............","...................eOQeeoQQPPQoeoeooeeeQvvvve...............","....................ee..eeeooooeOeeooooovvvve...............",".......................eQOjeQQenOQeeooooovve................","......................eQQxejQQyrnQQeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................eOOOOeeOOOe..e.......................","......................eOQQQeeOQQQe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"victory2":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","....................eee.....................................","....................ee1e....................................","....................ee21e...................................","...................eee223eee................................","..................e32e322333eee.............................","...................e33322233313ee...........................","..................e24422242324423e..........................",".................e3422232422224443e.........................","................e322e443e242322233e.........................",".................eee4e4e4e223342333e........................","...................e3432422233242333e.......................","...................e42222224333223eee.......................","..................eh2giha3243e33223ee.......................","..................eghggaes323se33313e.......................","....................ehatZsss3tae32eee.......................","....................e44tZtssasreee11e.......................","....................ettttttseeuveee1e.......................",".....................eaattaeuoooouvoe.......................","......................eeeeeuoPPPQxeeee......................",".....................eeuJxeuoPPQQxveoOe.....................","....................euevvjoeeQQQyruOOOOe....................","....................evuejMQPPeeeeeeOOOOee..ee...............","...................eOOeeQQPPPPQQeeeeOOOeoeeQe...............","...................eOQeeoQQPPQoeoeooeeeQvvvve...............","....................ee..eeeooooeOeeooooovvvve...............",".......................eQOjeQQenOQeeooooovve................","......................eQQxejQQyrnQQeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................eOOOOeeOOOe..e.......................","......................eOQQQeeOQQQe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"item":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","....................eee.....................................","....................ee1e....................................","....................ee21e...................................","...................eee223eee................................","..................e32e322333eee.............................","...................e33322233313ee...........................","..................e24422242324423e..........................",".................e3422232422224443e.........................","................e322e443e242322233e.........................",".................eee4e4e4e223342333e........................","...................e3432422233242333e.......................","...................e42222224333223eee.......................","..................eh2giha3243e33223ee.......................","..................eghggaes323se33313e.......................","....................ehatZsss3tae32eee.......................","....................e44tZtssasreee11e.......................","....................ettttttseeuveee1e.......................","..................ee.eaattaeuoooouvoe.......................",".................eOOe.eeeeeuoPPPQxeeee......................","................eOOOOeeuJxeuoPPQQxveoOe.....................","................eOOOOuevvjoeeQQQyruOOOOe....................",".................eeOevuejMQPPeeeeeeOOOOee..ee...............","...................eeooeQQPPPPQQeeeeOOOeoeeQe...............",".....................eeeoQQPPQoeoeooeeeQvvvve...............","........................eeeooooeOeeooooovvvve...............",".......................eQOjeQQenOQeeooooovve................","......................eQQxejQQyrnQQeeeoooooe................",".......................eeeoejjroeeee..eeeee.................","........................euvvuevvue..e.......................","........................euvvoevvoe..e.......................","........................euvvoevvoe..e.......................",".......................eOOOOeeOOOe..e.......................","......................eOQQQeeOQQQe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"hurt":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".....................eee2e..................................",".....................eLe22e.................................","...................eheee223eee..............................","....................e32e322333eee...........................",".....................e33322233323ee.........................","...................e324422242324423e........................","..................eo4422232422224443........................",".................e124222232442322233e.......................","..................ee3222232442322233e.......................","...................e3eee23224233eee33e......................","..................e34e24e22433333241ee......................",".................e123e222434223322t1ee......................","..................ee222hhh24iha33222ge......................","....................eg2haafhgsas1322ee......................","....................ehhatthhsssssree1e......................",".....................eheet4h4reesesr1e......................","......................esstttttssree11e......................",".......................eesaaaaeeee11e.......................",".......................eueeeeeQQQQe1e.......................",".......................ejjoQQnQQQye1e.......................",".................eee....eQQPPPxjjQee........................",".................eOOe..eeQQPPQovvoeue.......................",".................eOOoeeeQeooooeeuvooe.......................",".................eOOeOQPQxexQQxeeOoOoe......................",".................eOOeOQexeejQQjeOOQQuoe.....................",".................eeeeOQeeooexjeeOQQQeuoeeee.................","....................eOOOoooooooeOQQOeeuooe..................","....................eeOOeeeeeeeeeOOeeeeee...................","............................................................"],"kneel":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".....................eee2e..................................",".....................eLe22e.................................","...................eheee223eee..............................","....................e32e322333eee...........................",".....................e33322233323ee.........................","...................e324422242324423e........................","..................eo4422232422224443........................",".................e124222232442322233e.......................","..................ee3222232442322233e.......................","...................e3eee23224233eee33e......................","..................e34e24e22433333241ee......................",".................e123e222434223322t1ee......................","..................ee222hhh24iha33222ge......................","....................eg2haafhgsas1322ee......................","....................ehhatthhsssssree1e......................",".....................eheet4h4reesesr1e......................","......................esstttttssree11e......................",".......................eesaaaaeeee11e.......................",".......................eueeeeeQQQQe1e.......................",".......................ejjoQQnQQQye1e.......................",".................eee....eQQPPPxjjQee........................",".................eOOe..eeQQPPQovvoeue.......................",".................eOOoeeeQeooooeeuvooe.......................",".................eOOeOQPQxexQQxeeOoOoe......................",".................eOOeOQexeejQQjeOOQQuoe.....................",".................eeeeOQeeooexjeeOQQQeuoeeee.................","....................eOOOoooooooeOQQOeeuooe..................","....................eeOOeeeeeeeeeOOeeeeee...................","............................................................"],"ko":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","......................ee..e2e........ee.....................","......................eLe.e22e......eLe.....................","......................eheee223eee..eKJe.....................",".......................e31e322333eeeJe......................","........................e33322233313ee......................","......................e314422242324423e.....................",".....................e34422232422224443.....................","....................e124222232442322213e....................",".....................ee3222232442322233eee..................","......................e3eee13244233eee33eue.................",".....................e34e24r243o3333241euvve................","....................e121e224f24223322toeuvvve...............",".....................ee142haafgifs33222geuvve...............",".....................eee23saaahgsta3322reuvvve..............","....................euveeeaaatthataseeeweuvvve..............","....................eueesesres44areseseqqeuvvhe.............","...................euewqreessttttasree323eeeehe.............","....................enMyjeuresaasreQQooonerooe..............",".....................enoooeueeeeeOQQQOoeeeeee...............",".....................eeeQQQQQe...eOQOee.....................","........................eOQQOe....eee.......................",".........................eeee...............................","............................................................"],"defend":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".....................ee..e2e........ee......................",".....................eLe.e22e......eLe......................",".....................eheee223eee..eKJe......................","......................eo2e322333eeeJe.......................",".......................e33322233323ee.......................",".....................e324422242324423e......................","....................eo4422232422224443......................","...................e124222232442322233e.....................","....................ee3222232442322233e.....................",".....................e3eee23244233eee33e....................","..................eee34e24e44333334t43e1e...................","..................ee123e224f24223322t3e1e...................","..................e2ee222raafgifs33222gee...................","..................e222eghsarshgsrs3322eee...................","..................e221eeeaaZtthtZaseee11e...................","..................e212eseatZt44tZtaese11e...................","..................e122eeeeesttttasreee11e...................","...................e2eejlllreaaareuePQeee...................","...................eexlPPPPjlreeuueOQyjeOe..................","...................ejjPPPPPPjleneeenjlveOOe.................","...................ejMyPyjPyMleoPQeevvoOQOe.................","...................ejQQyvvjMQjePQQeoeeOOOe..................","...................ejQQjvvjQQjeQoeeooueee...................","..................eejQQQjjMQQjeoeOeooouvve..................","...............eeeuejQyQQQQyQjeenQoeoooovveee...............","...............euvooenMQQQQQxrOnrnQQeooooouve...............","...............eoooooexQQQQyrnjruvoeooooooooe...............","................eoooooenlljreeeovvveoooooooe................",".................eeeeeeeeeeeooooeOOOeeeeeee.................","......................eeQQQeeeeeeQQQee......................","......................eoQQOe....eOQQOe......................","......................eeeee......eeeee......................","............................................................"]},"portraits":{"normal":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaeeeeahhggaeeees33332222eeee.","222222eeeeeeaaaedYettthhteYdeasseeeeee11ee.","222222eeeeeeaaaeYZettthhteZYeasseeeeee11ee.","222222eeaaeeaateZZet4444teZZetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeessaattttttttaasseeeeeeee11ee.","22221122eeeeeessaatteettttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"smile":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaaeeattthhtaeeaasseeeeee11ee.","222222eeeeeeaaaeaaettthhteaaeasseeeeee11ee.","222222eeaaeeaataaaat4444taaaatsseeaaee11ee.","222222eeaaeeaataaaat4444taaaatsseeaaee11ee.","22221122eeeeeesRRattttttttaRRseeeeeeee11ee.","22221122eeeeeessaateaaetttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaaeeaaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"angry":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaeeahhggiihhaee333222222ffee.","112222eegghhaaaaeeeahhggaeeess33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaeeeattthhtaeeeasseeeeee11ee.","222222eeeeeeaaaeYZettthhteZYeasseeeeee11ee.","222222eeaaeeaateZZet4444teZZetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeessaattttttttaasseeeeeeee11ee.","22221122eeeeeessaateeeetttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"surprise":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaaeeaahhggaaeeas33332222eeee.","222222eeeeeeaaaeddettthhteddeasseeeeee11ee.","222222eeeeeeaaaedZettthhteZdeasseeeeee11ee.","222222eeaaeeaateddet4444teddetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeessaattttttttaasseeeeeeee11ee.","22221122eeeeeessaataeeatttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeae88eaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaeeaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"sad":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaeehggiiheea3333222222ffee.","112222eegghhaaaeeeaahhggaaeees33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaaeeattthhtaeeaasseeeeee11ee.","222222eeeeeeaaaeYZettthhteZYeasseeeeee11ee.","222222eeaaeeaateZZet4444teZZetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeessaattttttttaasseeeeeeee11ee.","22221122eeeeeessaataeeatttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaeaaeaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"serious":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaeeeehggiiheeee333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaeeeettthhteeeeasseeeeee11ee.","222222eeeeeeaaaeYZettthhteZYeasseeeeee11ee.","222222eeaaeeaateZZet4444teZZetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeessaattttttttaasseeeeeeee11ee.","22221122eeeeeessaatteeetttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"smug":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaaaaattthhtaaaaasseeeeee11ee.","222222eeeeeeaaaeeeettthhteeeeasseeeeee11ee.","222222eeaaeeaateYZet4444teZYetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeesRRattttttttaRRseeeeeeee11ee.","22221122eeeeeessaataaaetttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaeeeaaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"teary":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaeeeeahhggaeeees33332222eeee.","222222eeeeeeaaaedYettthhteYdeasseeeeee11ee.","222222eeeeeeaaaeYZettthhteZYeasseeeeee11ee.","222222eeaaeeaateZZet4444teZZetsseeaaee11ee.","222222eeaaeeaatdeedt4444tdeedtsseeaaee11ee.","22221122eeeeeessaattttttttaasseeeeeeee11ee.","22221122eeeeeessaataeeatttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaeaaeaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"pout":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaeeahhggiihhaee333222222ffee.","112222eegghhaaaaeeeahhggaeeess33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaeeeattthhtaeeeasseeeeee11ee.","222222eeeeeeaaaeYZettthhteZYeasseeeeee11ee.","222222eeaaeeaateZZet4444teZZetsseeaaee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","22221122eeeeeesRRattttttttaRRseeeeeeee11ee.","22221122eeeeeessaataeeatttaasseeeeeeee11ee.","ee1122eeQQeeuueeeeaeaaeaaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeaaaaaaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."],"laugh":["....eeee....ee22ee..............eeee.......","....eeee....ee22ee..............eeee.......","....eeLLee..ee2211ee..........eeLLee.......","....eeLLee..ee2211ee..........eeLLee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","....eehheeeeee222233eeeeee..eeKKJJee.......","......ee3322ee332222333333eeeeeeee.........","......ee3322ee332222333333eeeeeeee.........","........ee3333332222223333332233eeee.......","........ee3333332222223333332233eeee.......","....ee332244442222224422332244442233ee.....","....ee332244442222224422332244442233ee.....","..ee3344442222223322442222222244444433.....","..ee3344442222223322442222222244444433.....","ee222244222222223322444422332222223333ee...","ee222244222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","..eeee33222222223322444422332222223333ee...","....ee33eeeeee2233224444223333eeeeee33ooee.","....ee33eeeeee2233224444223333eeeeee33ooee.","eeee3344ee4444ee4444333333333322444433eeee.","eeee3344ee4444ee4444333333333322444433eeee.","ee222233ee222244hh22442222333322222233eeee.","ee222233ee222244hh22442222333322222233eeee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","22eeee222222hhaaaahhggiihhaa3333222222ffee.","112222eegghhaaaaeeaahhggaaeess33332222eeee.","112222eegghhaaaaaaaahhggaaaaas33332222eeee.","222222eeeeeeaaaaaaattthhtaaaaasseeeeee11ee.","222222eeeeeeaaaeeeettthhteeeeasseeeeee11ee.","222222eeaaeeaataeeat4444taeeatsseeaaee11ee.","222222eeaaeeaataaaat4444taaaatsseeaaee11ee.","22221122eeeeeesRRattttttttaRRseeeeeeee11ee.","22221122eeeeeessaaeeeeeettaasseeeeeeee11ee.","ee1122eeQQeeuueeeee8888eaaeeeeuueeQQeeee...","ee1122eeQQeeuueeeeae88eaaaeeeeuueeQQeeee...","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeeeeQQPPQQeeuuuueeeeeeeeuuuueeQQPPOOeeee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","eeeejjxxQQQQeeeeeejjuuuujjeeeeeeQQQQxxjjee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..eeeelljjjjeeQQPPoollllooPPQQeejjjjlleeee.","..........................................."]}},"honest":{"pal":{"a":"#f8d2a2","b":"#d5efec","c":"#e9e3e6","d":"#fefcf9","e":"#050100","f":"#8f4923","g":"#ae4f23","h":"#723419","i":"#c6783a","j":"#d7b039","l":"#f4d569","m":"#4b7480","n":"#b2a244","o":"#63312b","p":"#5597ce","q":"#336b94","r":"#2c1c07","s":"#edbe95","t":"#fbe7cd","u":"#b13329","v":"#ce3124","w":"#2f5f85","x":"#c1af54","y":"#acaa60","A":"#fffaf0","B":"#eee2ca","C":"#c4b092","k":"#2a1c30","G":"#7ff0ff","P":"#5a5a8a","Q":"#3a3a60","O":"#22223c","M":"#4a4a78","U":"#3a3a60","V":"#4e4e80","N":"#1a1a30","T":"#ffffff","S":"#d0d4e8","8":"#a03050","9":"#ff9a9c","R":"#ff9a9c"},"front":[["................................","................................","............eeeeee..............","..........eeAAAABBee............",".........eAAAABBBBBBe...........","........eAABBBBBBBBBCe..........",".......eAABBBBBBBBBBCCe.........",".......eABjjjjBBBBBBBCe.........","......eABjkkkkjBBkkkkBCe........","......eABjkGkkjBBkkGkBCe........","......eABjkkkkjBBkkkkBCe........","......eBBBjjjjBBBBBBBBCe........",".......eBBBBBBkkBBBBBCe.........",".......eCBBBBBBBBBBBCCe.........","........eCekekekekeCCe..........",".........eCCCCCCCCCCe...........","..........eeeeeeeeeeseeee.......",".........eQeUeeTTTTeeUeQe.......",".......eeQPQeUUeeeeUUeQPOee.....",".......ejxQQeeejUUjeeeQQxje.....","........eljjeQPNllNPQejjlee.....","........eNUeeQQPNNPQQeeUSe......",".......eSSNeeeNQPPQNeeeNSSe.....",".......eSTTSeQeNNNNeQeSTTSe.....",".......eeSSeNQjeQQejQNeSSee.....","......eUUeeQQxexQQjexOQeeUUe....","......eVNNNNeeNexxeNeeNNNNVe....",".....eUVNNNNeNVUeeUUNeNNNNVUe...","....eVVNNNNNeUVVNNVVUeNNNNNVUe..","....eVVNNNNeSSSeNNeSSSeNNNNUe...",".....eeeeeeeOOOeeeeOOOeeeeee....","..........eNOONe..eNOONe........","..........eeeee....eeeee........","................................"],["................................","................................","................................","............eeeeee..............","..........eeAAAABBee............",".........eAAAABBBBBBe...........","........eAABBBBBBBBBCe..........",".......eAABBBBBBBBBBCCe.........",".......eABjjjjBBBBBBBCe.........","......eABjkkkkjBBkkkkBCe........","......eABjkGkkjBBkkGkBCe........","......eABjkkkkjBBkkkkBCe........","......eBBBjjjjBBBBBBBBCe........",".......eBBBBBBkkBBBBBCe.........",".......eCBBBBBBBBBBBCCe.........","........eCekekekekeCCe..........",".........eCCCCCCCCCCe...........","..........eeeeeeeeeeseeee.......",".........eQeUeeTTTTeeUePOee.....",".......eeQPQeUUeeeeUUeQQxje.....",".......ejxQQeeejUUjeeeQjlee.....","........eljjeQPNllNPQejUSe......","........eNUeeQQPNNPQQeeNSSe.....",".......eSSNeeeNQPPQNeeeTTSe.....",".......eSTTSeQeNNNNeQeSSSee.....",".......eeSSeNQjeQQejQNeeeUUe....","......eUUeeQQxexQQjexOQNNNVe....","......eVNNNNeeNexxeNeeNNNNVe....",".....eUVNNNNeNVUeeUUNeNNNNVUe...","....eVVNNNNNeUVVNNVVUeNNNNNVUe..","....eVVNNNeNOONeNeeOOOeeeeeee...","..........eeeee..eeNOONeeeee....","..................eeeeee........","................................"],["................................","................................","................................","............eeeeee..............","..........eeAAAABBee............",".........eAAAABBBBBBe...........","........eAABBBBBBBBBCe..........",".......eAABBBBBBBBBBCCe.........",".......eABjjjjBBBBBBBCe.........","......eABjkkkkjBBkkkkBCe........","......eABjkGkkjBBkkGkBCe........","......eABjkkkkjBBkkkkBCe........","......eBBBjjjjBBBBBBBBCe........",".......eBBBBBBkkBBBBBCe.........",".......eCBBBBBBBBBBBCCe.........","........eCekekekekeCCe..........",".........eCCCCCCCCCCe...........","..........eeeeeeeeeeseeee.......",".......eeQPeUeeTTTTeeUeQe.......",".......ejxQQeUUeeeeUUeQPOee.....","........eljQeeejUUjeeeQQxje.....","........eNUjeQPNllNPQejjlee.....",".......eSSNeeQQPNNPQQeeUSe......",".......eSTTeeeNQPPQNeeeNSSe.....",".......eeSSSeQeNNNNeQeSTTSe.....","......eUUeeeNQjeQQejQNeSSee.....","......eVNNNQQxexQQjexOQeeUUe....","......eVNNNNeeNexxeNeeNNNNVe....",".....eUVNNNNeNVUeeUUNeNNNNVUe...","....eVVNNNNNeUVVNNVVUeNNNNNVUe..","....eeeeeeeeOOOeeNeNOONeNNNUe...",".....eeeeeeNOONee..eeeee........","..........eeeeee................","................................"]],"side":[["................................","................................","..........eeeeee................","........eeAAABBBee..............",".......eAABBBBBBBCe.............","......eAABBBBBBBBBCe............","......eABBBBBBBBBBCCe...........",".....ejjjjBBBBBBBBBCe...........",".....jkkkkjBBBBBBBBCe...........",".....jkGkkjBBBBBBBCCe...........",".....jkkkkjBBBBBBBCe............",".....ejjjjBBBBBBBCCe............","......ekBBBBBBBBCCe.............","......eBBBBBBBCCCe..............","......ekekekCCCee...............",".......eCCCCCee.uv..............",".......eeeeeeeuoooouvoe.........","........eeeeeUNPPPQxeeee........",".......eeUdxeUNPPQQxVeNSe.......","......eUeVVjNeeQQQyrUSSSSe......","......eVUejMQPPeeeeeeSSSSee..ee.",".....eSSeeQQPPPPQQeeeeSSSeNeeSe.",".....eSTeeNQQPPQNeNeNNeeeSVVVVe.","......ee..eeeNNNNeOeeNNNNNVVVVe.",".........eQOjeQQenOQeeNNNNNVVe..","........eQQxejQQyrnQQeeeNNNNNe..",".........eeeNejjrNeeee..eeeee...","..........eUVVUeVVUe..e.........","..........eUVVNeVVNe..e.........","..........eUVVNeVVNe..e.........",".........eNNNNeeNNNe..e.........","........eNOOOeeNOOOe..e.........","........eeeeee.eeeee............","................................"],["................................","................................","................................","............eeeeee..............","..........eeAAABBBee............",".........eAABBBBBBBCe...........","........eAABBBBBBBBBCe..........","........eABBBBBBBBBBCCe.........",".......ejjjjBBBBBBBBBCe.........",".......jkkkkjBBBBBBBBCe.........",".......jkGkkjBBBBBBBCCe.........",".......jkkkkjBBBBBBBCe..........",".......ejjjjBBBBBBBCCe..........","........ekBBBBBBBBCCe...........","........eBBBBBBBCCCe............","........ekekekCCCee.............",".........eCCCCCee.uv............",".........eeeeeeeuoooouvoe.......","..........eeeeeUNPPPQxeeee......",".........eeUdxeUNPPQQxVeNSe.....","........eUeVVjNeeQQQyrUSSSSe....","........eVUejMQPPeeeeeeSSSSee..e",".......eSSeeQQPPPPQQeeeeSSSeNeeS",".......eSTeeNQQPPQNeNeNNeeeSVVVV","........ee..eeeNNNNeOeeNNNNNVVVV","...........eQOjeQQenOQeeNNNNNVVe","..........eQQxejQQyrnQQeeeNNNNNe","...........eeeNejjrNeeee..eeeee.","...........eUVUe.eUVUe..e.......","..........eUVVNe.eUVNe..e.......",".........eUVVNe...eVVNe.e.......","........eNNNNe....eNNNe.e.......",".......eNOOOOe....eNOOe.e.......","................................"],["................................","................................","................................","..........eeeeee................","........eeAAABBBee..............",".......eAABBBBBBBCe.............","......eAABBBBBBBBBCe............","......eABBBBBBBBBBCCe...........",".....ejjjjBBBBBBBBBCe...........",".....jkkkkjBBBBBBBBCe...........",".....jkGkkjBBBBBBBCCe...........",".....jkkkkjBBBBBBBCe............",".....ejjjjBBBBBBBCCe............","......ekBBBBBBBBCCe.............","......eBBBBBBBCCCe..............","......ekekekCCCee...............",".......eCCCCCee.uv..............",".......eeeeeeeuoooouvoe.........","........eeeeeUNPPPQxeeee........",".......eeUdxeUNPPQQxVeNSe.......","......eUeVVjNeeQQQyrUSSSSe......","......eVUejMQPPeeeeeeSSSSee..ee.",".....eSSeeQQPPPPQQeeeeSSSeNeeSe.",".....eSTeeNQQPPQNeNeNNeeeSVVVVe.","......ee..eeeNNNNeOeeNNNNNVVVVe.",".........eQOjeQQenOQeeNNNNNVVe..","........eQQxejQQyrnQQeeeNNNNNe..",".........eeeNejjrNeeee..eeeee...","..........eUVUeUVUe...e.........","..........eUVNeUVVNe..e.........","...........eVNe.eUVVNee.........","..........eNNe..eNNNNee.........","..........eNOe.eNOOOOee.........","................................"]],"back":[["................................","................................","................................","................................","................................","................................","................................","............eeeeee..............","..........eeAAAABBee............",".........eAAAABBBBBBe...........","........eAABBBBBBBBBCe..........",".......eAABBBBBBBBBBCCe.........",".......eABBBBBBBBBBBBCe.........","......eABBBBBBBBBBBBBBCe........","......eABBBBBBBBBBBBBBCe........","......eBBBBBBBBBBBBBBCCe........",".eee..eBBBBBBBBBBBBBCCCe........",".enl...eBBBBBBBBBBBBCCe.........",".eej...eCBBBBBBBBBBBCe..........","...e...xeCCBBBBBBCCCe.x.........","...ehgg..eeCCCCCCCeeo.....x.e...","...eggehvvveeeeeeevvoeelqqlle...","....eTeUVVVVVVVVVVVVVUNlQQQle...","....eeUVVVVVVVVVVVVVVVNeQQQjle..","....eUVVVVVVVVVVVVVVVVVeQQxMle..","...eUVVVVVVVVVVVVVVVVVNeeQQQle..","..eUVVVVVVVVVVVVVVVVVVVUeQQQle..",".eUVVSNNVVVVVVVVVVVVVVVVexQQQe..","..eVNNNNeVVVVSNNNVVVVVVVVexQQe..","..eNNeeeSSSeeeeeeSSSeVVVVVexQe..","...eeeNNOOe.....eOOONeeeVVVee...",".....eNNOe.......eOONNe.........","......eeee.......eeeeee.........","................................"],["................................","................................","................................","................................","................................","................................","................................","................................","............eeeeee..............","..........eeAAAABBee............",".........eAAAABBBBBBe...........","........eAABBBBBBBBBCe..........",".......eAABBBBBBBBBBCCe.........",".......eABBBBBBBBBBBBCe.........","......eABBBBBBBBBBBBBBCe........","......eABBBBBBBBBBBBBBCe........","......eBBBBBBBBBBBBBBCCe........",".eee..eBBBBBBBBBBBBBCCCe........",".enl...eBBBBBBBBBBBBCCe.........",".eej...eCBBBBBBBBBBBCe..........","...e...xeCCBBBBBBCCCe.x.........","...ehgg..eeCCCCCCCeeo.....x.e...","...eggehvvveeeeeeevvoeelqqlle...","....eTeUVVVVVVVVVVVVVUNlQQQle...","....eeUVVVVVVVVVVVVVVVNeQQQjle..","....eUVVVVVVVVVVVVVVVVVeQQxMle..","...eUVVVVVVVVVVVVVVVVVNeeQQQle..","..eUVVVVVVVVVVVVVVVVVVVUeQQQle..",".eUVVSNNVVVVVVVVVVVVVVVVexQQQe..","..eVNNNNeVVVVSNNNVVVVVVVVexQQe..","..eNNeNNOeNeeeeeeOOONeeeVVVeee..","......eeee......eeOONNeeVVVee...",".................eeeeee.........","................................"],["................................","................................","................................","................................","................................","................................","................................","................................","............eeeeee..............","..........eeAAAABBee............",".........eAAAABBBBBBe...........","........eAABBBBBBBBBCe..........",".......eAABBBBBBBBBBCCe.........",".......eABBBBBBBBBBBBCe.........","......eABBBBBBBBBBBBBBCe........","......eABBBBBBBBBBBBBBCe........","......eBBBBBBBBBBBBBBCCe........",".eee..eBBBBBBBBBBBBBCCCe........",".enl...eBBBBBBBBBBBBCCe.........",".eej...eCBBBBBBBBBBBCe..........","...e...xeCCBBBBBBCCCe.x.........","...ehgg..eeCCCCCCCeeo.....x.e...","...eggehvvveeeeeeevvoeelqqlle...","....eTeUVVVVVVVVVVVVVUNlQQQle...","....eeUVVVVVVVVVVVVVVVNeQQQjle..","....eUVVVVVVVVVVVVVVVVVeQQxMle..","...eUVVVVVVVVVVVVVVVVVNeeQQQle..","..eUVVVVVVVVVVVVVVVVVVVUeQQQle..",".eUVVSNNVVVVVVVVVVVVVVVVexQQQe..","..eVNNNNeVVVVSNNNVVVVVVVVexQQe..","..eeeeNNOOeeeeeeeeOONNeVVVexqe..","...eeeNNOee......eeeeee.........",".....eeeee......................","................................"]],"poses":{"stand":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................eeeeee..............................","......................eeAAABBBee............................",".....................eAABBBBBBBCe...........................","....................eAABBBBBBBBBCe..........................","....................eABBBBBBBBBBCCe.........................","...................ejjjjBBBBBBBBBCe.........................","...................jkkkkjBBBBBBBBCe.........................","...................jkGkkjBBBBBBBCCe.........................","...................jkkkkjBBBBBBBCe..........................","...................ejjjjBBBBBBBCCe..........................","....................ekBBBBBBBBCCe...........................","....................eBBBBBBBCCCe............................","....................ekekekCCCee.............................",".....................eCCCCCee.uv............................",".....................eeeeeeeuoooouvoe.......................","......................eeeeeUNPPPQxeeee......................",".....................eeUdxeUNPPQQxVeNSe.....................","....................eUeVVjNeeQQQyrUSSSSe....................","....................eVUejMQPPeeeeeeSSSSee..ee...............","...................eSSeeQQPPPPQQeeeeSSSeNeeSe...............","...................eSTeeNQQPPQNeNeNNeeeSVVVVe...............","....................ee..eeeNNNNeOeeNNNNNVVVVe...............",".......................eQOjeQQenOQeeNNNNNVVe................","......................eQQxejQQyrnQQeeeNNNNNe................",".......................eeeNejjrNeeee..eeeee.................","........................eUVVUeVVUe..e.......................","........................eUVVNeVVNe..e.......................","........................eUVVNeVVNe..e.......................",".......................eNNNNeeNNNe..e.......................","......................eNOOOeeNOOOe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"step":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","..........................eeeeee............................","........................eeAAABBBee..........................",".......................eAABBBBBBBCe.........................","......................eAABBBBBBBBBCe........................","......................eABBBBBBBBBBCCe.......................",".....................ejjjjBBBBBBBBBCe.......................",".....................jkkkkjBBBBBBBBCe.......................",".....................jkGkkjBBBBBBBCCe.......................",".....................jkkkkjBBBBBBBCe........................",".....................ejjjjBBBBBBBCCe........................","......................ekBBBBBBBBCCe.........................","......................eBBBBBBBCCCe..........................","......................ekekekCCCee...........................",".......................eCCCCCee.uv..........................",".......................eeeeeeeuoooouvoe.....................","........................eeeeeUNPPPQxeeee....................",".......................eeUdxeUNPPQQxVeNSe...................","......................eUeVVjNeeQQQyrUSSSSe..................","......................eVUejMQPPeeeeeeSSSSee..ee.............",".....................eSSeeQQPPPPQQeeeeSSSeNeeSe.............",".....................eSTeeNQQPPQNeNeNNeeeSVVVVe.............","......................ee..eeeNNNNeOeeNNNNNVVVVe.............",".........................eQOjeQQenOQeeNNNNNVVe..............","........................eQQxejQQyrnQQeeeNNNNNe..............",".........................eeeNejjrNeeee..eeeee...............",".........................eUVUe.eUVUe..e.....................","........................eUVVNe.eUVNe..e.....................",".......................eUVVNe...eVVNe.e.....................","......................eNNNNe....eNNNe.e.....................",".....................eNOOOOe....eNOOe.e.....................","............................................................"],"attack":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".........................eeeeee.............................",".......................eeAAABBBee...........................","......................eAABBBBBBBCe..........................",".....................eAABBBBBBBBBCe.........................",".....................eABBBBBBBBBBCCe........................","....................ejjjjBBBBBBBBBCe........................","....................jkkkkjBBBBBBBBCe........................","....................jkGkkjBBBBBBBCCe........................","....................jkkkkjBBBBBBBCe.........................","....................ejjjjBBBBBBBCCe.........................",".....................ekBBBBBBBBCCe..........................",".....................eBBBBBBBCCCe...........................",".....................ekekekCCCee............................","......................eCCCCCee..............................","...............ee....eeeeeeetttseeee........................","..............eUee...eQQeTSSSSTeQQPPe.......................","..............eNVUeeeQQQeQeeeeNPQPPPe.......................","..............eNNNVVUeQQOxQPNNPQexPPNeeeee..................","..............eNNNNVVUNjxNeQPPQQNVNeeSVVVe..................","...............eNNNNNNeNNUNeeeeeSSSeNNNNNe..................","................eeeNNeQeNVVSSSeeSSeeNNNNe...................","...................exQQxeNSSTTSeleNNNNee....................","...................eejjeeejSTTTSjeeeeeee....................","....................eeeNUNjeSTSjMjdddddde...................","...................eeSNUNNeeeejjltccddddde..................","..................eTTTSNNeeeeeeeNecccccddde.................",".................eNOOOONe........eNecccccdde................",".................eeeeeee.........eeeeeccree.................","......................................ee....................","............................................................"],"attack2":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","...........................eeeeee...........................",".........................eeAAAABBee.........................","........................eAAAABBBBBBe........................",".......................eAABBBBBBBBBCe.......................","......................eAABBBBBBBBBBCCe......................","......................eABjjjjBBBBBBBCe......................",".....................eABjkkkkjBBkkkkBCe.....................",".....................eABjkGkkjBBkkGkBCe.....................",".....................eABjkkkkjBBkkkkBCe.....................",".....................eBBBjjjjBBBBBBBBCe.....................","......................eBBBBBBkkBBBBBCe......................","......................eCBBBBBBBBBBBCCe......................",".......................eCekekekekeCCe.......................","..............ee........eCCCCCCCCCCe........................","..............eje.....eeeeeeeeeeeeeeee......................","..............elneeeeeQPeUeeSTTTeeUePOee....................","...eeeeeeeeeeeeeljSSejyQOeVUeeeeUUeQQeSNe...................","..edddddddddddddQMTTTTljxeeejVVneeejjSTTSe..................",".eccccccccccccccPQTTTSVUeeQPNllNPOeeUSSTSe..................","..eeeeeeeeeeeeeeljTTSeeeNeQQPNNPQQeNeeSSSe..................","..............eljeeeeeUNNeeNQPPQNeeNNUeee...................","..............eje.eVVUNNNeOeNNNNeQeNNNVVUe..................","..............eeeeUUNNNNeNQneQQexQNeNNNNVUee................","...............eeUNNNNNeQQxenQQnexQOeNNNNNUee...............","...............eUNNNNNNNeNVUejxeUVNeeNNNNNNUe...............","................eNNNNNNNeUVVNeeNVVUNeNNNNNNe................",".................eeeeeeeSSSeNNNNeSSSeeeeeee.................","......................eeOOOeeeeeeOOOee......................","......................eNOONe....eNOONe......................","......................eeeee......eeeee......................","............................................................"],"cast":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................eeeeee..............................","......................eeAAABBBee............................",".....................eAABBBBBBBCe...........................","....................eAABBBBBBBBBCe..........................","....................eABBBBBBBBBBCCe.........................","...................ejjjjBBBBBBBBBCe.........................","...................jkkkkjBBBBBBBBCe.........................","...................jkGkkjBBBBBBBCCe.........................","...................jkkkkjBBBBBBBCe..........................","...................ejjjjBBBBBBBCCe..........................","....................ekBBBBBBBBCCe...........................","....................eBBBBBBBCCCe............................","................b.b.ekekekCCCee.............................",".................b...eCCCCCee.uv............................","..................ee.eeeeeeeuoooouvoe.......................",".................eSSe.eeeeeUNPPPQxeeee......................","................eSSSSeeUdxeUNPPQQxVeNSe.....................","................eSSSSUeVVjNeeQQQyrUSSSSe....................",".................eeSeVUejMQPPeeeeeeSSSSee..ee...............",".................b.eeNNeQQPPPPQQeeeeSSSeNeeSe...............",".....................eeeNQQPPQNeNeNNeeeSVVVVe...............","........................eeeNNNNeOeeNNNNNVVVVe...............",".......................eQOjeQQenOQeeNNNNNVVe................","......................eQQxejQQyrnQQeeeNNNNNe................",".......................eeeNejjrNeeee..eeeee.................","........................eUVVUeVVUe..e.......................","........................eUVVNeVVNe..e.......................","........................eUVVNeVVNe..e.......................",".......................eNNNNeeNNNe..e.......................","......................eNOOOeeNOOOe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"victory":["............................................................",".................................b..........................",".......................................b....................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................eeeeee..............................","......................eeAAABBBee...uv.......................",".....................eAABBBBBBBCe..uv.......................","....................eAABBBBBBBBBCe.uv.......................","....................eABBBBBBBBBBCCeuv.......................","...................ejjjjBBBBBBBBBCe.........................","...................jkkkkjBBBBBBBBCe.........................","...................jkGkkjBBBBBBBCCe.........................","...................jkkkkjBBBBBBBCe..........................","...................ejjjjBBBBBBBCCe..........................","....................ekBBBBBBBBCCe...........................","....................eBBBBBBBCCCe............................","....................ekekekCCCee.............................",".....................eCCCCCee.uv............................",".....................eeeeeeeuoooouvoe.......................","......................eeeeeUNPPPQxeeee......................",".....................eeUdxeUNPPQQxVeNSe.....................","....................eUeVVjNeeQQQyrUSSSSe....................","....................eVUejMQPPeeeeeeSSSSee..ee...............","...................eSSeeQQPPPPQQeeeeSSSeNeeSe...............","...................eSTeeNQQPPQNeNeNNeeeSVVVVe...............","....................ee..eeeNNNNeOeeNNNNNVVVVe...............",".......................eQOjeQQenOQeeNNNNNVVe................","......................eQQxejQQyrnQQeeeNNNNNe................",".......................eeeNejjrNeeee..eeeee.................","........................eUVVUeVVUe..e.......................","........................eUVVNeVVNe..e.......................","........................eUVVNeVVNe..e.......................",".......................eNNNNeeNNNe..e.......................","......................eNOOOeeNOOOe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"victory2":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................eeeeee..............................","......................eeAAABBBee............................",".....................eAABBBBBBBCe...........................","....................eAABBBBBBBBBCe..........................","....................eABBBBBBBBBBCCe.........................","...................ejjjjBBBBBBBBBCe.........................","...................jkkkkjBBBBBBBBCe.........................","...................jkGkkjBBBBBBBCCe.........................","...................jkkkkjBBBBBBBCe..........................","...................ejjjjBBBBBBBCCe..........................","....................ekBBBBBBBBCCe...........................","....................eBBBBBBBCCCe............................","....................ekekekCCCee.............................",".....................eCCCCCee.uv............................",".....................eeeeeeeuoooouvoe.......................","......................eeeeeUNPPPQxeeee......................",".....................eeUdxeUNPPQQxVeNSe.....................","....................eUeVVjNeeQQQyrUSSSSe....................","....................eVUejMQPPeeeeeeSSSSee..ee...............","...................eSSeeQQPPPPQQeeeeSSSeNeeSe...............","...................eSTeeNQQPPQNeNeNNeeeSVVVVe...............","....................ee..eeeNNNNeOeeNNNNNVVVVe...............",".......................eQOjeQQenOQeeNNNNNVVe................","......................eQQxejQQyrnQQeeeNNNNNe................",".......................eeeNejjrNeeee..eeeee.................","........................eUVVUeVVUe..e.......................","........................eUVVNeVVNe..e.......................","........................eUVVNeVVNe..e.......................",".......................eNNNNeeNNNe..e.......................","......................eNOOOeeNOOOe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"item":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","........................eeeeee..............................","......................eeAAABBBee............................",".....................eAABBBBBBBCe...........................","....................eAABBBBBBBBBCe..........................","....................eABBBBBBBBBBCCe.........................","...................ejjjjBBBBBBBBBCe.........................","...................jkkkkjBBBBBBBBCe.........................","...................jkGkkjBBBBBBBCCe.........................","...................jkkkkjBBBBBBBCe..........................","...................ejjjjBBBBBBBCCe..........................","....................ekBBBBBBBBCCe...........................","....................eBBBBBBBCCCe............................","....................ekekekCCCee.............................",".....................eCCCCCee.uv............................","..................ee.eeeeeeeuoooouvoe.......................",".................eSSe.eeeeeUNPPPQxeeee......................","................eSSSSeeUdxeUNPPQQxVeNSe.....................","................eSSSSUeVVjNeeQQQyrUSSSSe....................",".................eeSeVUejMQPPeeeeeeSSSSee..ee...............","...................eeNNeQQPPPPQQeeeeSSSeNeeSe...............",".....................eeeNQQPPQNeNeNNeeeSVVVVe...............","........................eeeNNNNeOeeNNNNNVVVVe...............",".......................eQOjeQQenOQeeNNNNNVVe................","......................eQQxejQQyrnQQeeeNNNNNe................",".......................eeeNejjrNeeee..eeeee.................","........................eUVVUeVVUe..e.......................","........................eUVVNeVVNe..e.......................","........................eUVVNeVVNe..e.......................",".......................eNNNNeeNNNe..e.......................","......................eNOOOeeNOOOe..e.......................","......................eeeeee.eeeee..........................","............................................................"],"hurt":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".........................eeeeee.............................",".......................eeAAABBBee...........................","......................eAABBBBBBBCe..........................",".....................eAABBBBBBBBBCe.........................",".....................eABBBBBBBBBBCCe........................","....................ejjjjBBBBBBBBBCe........................","....................jkkkkjBBBBBBBBCe........................","....................jkGkkjBBBBBBBCCe........................","....................jkkkkjBBBBBBBCe.........................","....................ejjjjBBBBBBBCCe.........................",".....................ekBBBBBBBBCCe..........................",".....................eBBBBBBBCCCe...........................",".....................ekekekCCCee............................","......................eCCCCCee.....r........................","......................eeeeeettssree.........................",".......................eeSTTTTeeee..........................",".......................eUeeeeeQQQQe.........................",".......................ejjNQQnQQQye.........................",".................eee....eQQPPPxjjSee........................",".................eSSe..eeQQPPQNVVNeUe.......................",".................eSSNeeeQeNNNNeeUVNNe.......................",".................eSSeSTPQxexQQxeeSNSNe......................",".................eSSeSTexeejQQjeSSTTUNe.....................",".................eeeeNOeeNNexjeeNOOOeUNeeee.................","....................eNNNNNNNNNNeNOONeeUNNe..................","....................eeNNeeeeeeeeeNNeeeeee...................","............................................................"],"kneel":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................",".........................eeeeee.............................",".......................eeAAABBBee...........................","......................eAABBBBBBBCe..........................",".....................eAABBBBBBBBBCe.........................",".....................eABBBBBBBBBBCCe........................","....................ejjjjBBBBBBBBBCe........................","....................jkkkkjBBBBBBBBCe........................","....................jkGkkjBBBBBBBCCe........................","....................jkkkkjBBBBBBBCe.........................","....................ejjjjBBBBBBBCCe.........................",".....................ekBBBBBBBBCCe..........................",".....................eBBBBBBBCCCe...........................",".....................ekekekCCCee............................","......................eCCCCCee.....r........................","......................eeeeeettssree.........................",".......................eeSTTTTeeee..........................",".......................eUeeeeeQQQQe.........................",".......................ejjNQQnQQQye.........................",".................eee....eQQPPPxjjSee........................",".................eSSe..eeQQPPQNVVNeUe.......................",".................eSSNeeeQeNNNNeeUVNNe.......................",".................eSSeSTPQxexQQxeeSNSNe......................",".................eSSeSTexeejQQjeSSTTUNe.....................",".................eeeeNOeeNNexjeeNOOOeUNeeee.................","....................eNNNNNNNNNNeNOONeeUNNe..................","....................eeNNeeeeeeeeeNNeeeeee...................","............................................................"],"ko":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","...........................eeeeee...........................",".........................eeAAAABBee.........................","........................eAAAABBBBBBe........................",".......................eAABBBBBBBBBCe.......................","......................eAABBBBBBBBBBCCe......................","......................eABjjjjBBBBBBBCe......................",".....................eABjkkkkjBBkkkkBCe.....................",".....................eABjkGkkjBBkkGkBCe..u..................",".....................eABjkkkkjBBkkkkBCe.uvve................",".....................eBBBjjjjBBBBBBBBCe.uvvve...............","......................eBBBBBBkkBBBBBCe...uvve...............","......................eCBBBBBBBBBBBCCe...uvvve..............",".....................uveCekekekekeCCe....uvvve..............",".....................u..eCCCCCCCCCCe......uvvhe.............","...................euewqreeeeeeeeeereenjmeeeehe.............","....................enMyjeUreSTTSreSTNNNnerNNe..............",".....................enNNNeUeeeeeSSTTSNeeeeee...............",".....................eeeOOOOOe...eNONee.....................","........................eNOONe....eee.......................",".........................eeee...............................","............................................................"],"defend":["............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","............................................................","..........................eeeeee............................","........................eeAAAABBee..........................",".......................eAAAABBBBBBe.........................","......................eAABBBBBBBBBCe........................",".....................eAABBBBBBBBBBCCe.......................",".....................eABjjjjBBBBBBBCe.......................","....................eABjkkkkjBBkkkkBCe......................","....................eABjkGkkjBBkkGkBCe......................","....................eABjkkkkjBBkkkkBCe......................","....................eBBBjjjjBBBBBBBBCe......................",".....................eBBBBBBkkBBBBBCe.......................",".....................eCBBBBBBBBBBBCCe.......................","......................eCekekekekeCCe........................",".......................eCCCCCCCCCCe.........................","......................eeeeeeeeeeeereee......................",".....................eejlllreTTTreUePQeee...................","....................exlPPPPjlreeUUeOQyjeSe..................","...................ejjPPPPPPjleneeenjlVeSSe.................","...................ejMyPyjPyMleNPQeeVVNSTSe.................","...................ejQQyVVjMQjePQQeNeeSSSe..................","...................ejQQjVVjQQjeQNeeNNUeee...................","..................eejQQQjjMQQjeNeOeNNNUVVe..................","...............eeeUejQyQQQQyQjeenQNeNNNNVVeee...............","...............eUVNNenMQQQQQxrOnrnQQeNNNNNUVe...............","...............eNNNNNexQQQQyrnjrUVNeNNNNNNNNe...............","................eNNNNNenlljreeeNVVVeNNNNNNNe................",".................eeeeeeeeeeeNNNNeSSSeeeeeee.................","......................eeOOOeeeeeeOOOee......................","......................eNOONe....eNOONe......................","......................eeeee......eeeee......................","............................................................"]},"portraits":{"normal":["...........................................","...........................................","...........................................","...........................................","............eeeeeeeeeeee...................","............eeeeeeeeeeee...................","........eeeeAAAAAAAABBBBeeee...............","........eeeeAAAAAAAABBBBeeee...............","......eeAAAAAAAABBBBBBBBBBBBee.............","......eeAAAAAAAABBBBBBBBBBBBee.............","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkGGkkkkjjBBBBkkkkGGkkBBCCee.......","eeAABBjjkkGGkkkkjjBBBBkkkkGGkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","....eeCCeekkeekkeekkeekkeeCCCCee...........","....eeCCeekkeekkeekkeekkeeCCCCee...........","......eeCCCCCCCCCCCCCCCCCCCCee.............","......eeCCCCCCCCCCCCCCCCCCCCee.............","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","..........................................."],"smile":["...........................................","...........................................","...........................................","...........................................","............eeeeeeeeeeee...................","............eeeeeeeeeeee...................","........eeeeAAAAAAAABBBBeeee...............","........eeeeAAAAAAAABBBBeeee...............","......eeAAAAAAAABBBBBBBBBBBBee.............","......eeAAAAAAAABBBBBBBBBBBBee.............","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkGGkkkkjjBBBBkkkkGGkkBBCCee.......","eeAABBjjkGkkGkkkjjBBBBkkkGkkGkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","....eeCCeekkeekkeekkeekkeeCCCCee...........","....eeCCeekkeekkeekkeekkeeCCCCee...........","......eeCCCCCCCCCCCCCCCCCCCCee.............","......eeCCCCCCCCCCCCCCCCCCCCee.............","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","..........................................."],"angry":["...........................................","...........................................","...........................................","...........................................","............eeeeeeeeeeee...................","............eeeeeeeeeeee...................","........eeeeAAAAAAAABBBBeeee...............","........eeeeAAAAAAAABBBBeeee...............","......eeAAAAAAAABBBBBBBBBBBBee.............","......eeAAAAAAAABBBBBBBBBBBBee.............","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","..eeAABBjeejjjjjBBBBBBBBBeeBBBCCee.........","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkvvkkkkjjBBBBkkkkvvkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","....eeCCeekkeekkeekkeekkeeCCCCee...........","....eeCCeekkeekkeekkeekkeeCCCCee...........","......eeCCCCCCCCCCCCCCCCCCCCee.............","......eeCCCCCCCCCCCCCCCCCCCCee.............","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","..........................................."],"surprise":["...........................................","...........................................","...........................................","...........................................","............eeeeeeeeeeee...................","............eeeeeeeeeeee...................","........eeeeAAAAAAAABBBBeeee...............","........eeeeAAAAAAAABBBBeeee...............","......eeAAAAAAAABBBBBBBBBBBBee.............","......eeAAAAAAAABBBBBBBBBBBBee.............","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkGkkkkkjjBBBBkkkkGkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","....eeCCeekkeekkeekkeekkeeCCCCee...........","....eeCCeekkeekkeekkeekkeeCCCCee...........","......eeCCCCCCCCCCCCCCCCCCCCee.............","......eeCCCCCCCCCCCCCCCCCCCCee.............","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","..........................................."],"sad":["...........................................","...........................................","...........................................","...........................................","............eeeeeeeeeeee...................","............eeeeeeeeeeee...................","........eeeeAAAAAAAABBBBeeee...............","........eeeeAAAAAAAABBBBeeee...............","......eeAAAAAAAABBBBBBBBBBBBee.............","......eeAAAAAAAABBBBBBBBBBBBee.............","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkGGkkkkjjBBBBkkkkGGkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","....eeCCeekkeekkeekkeekkeeCCCCee...........","....eeCCeekkeekkeekkeekkeeCCCCee...........","......eeCCCCCCCCCCCCCCCCCCCCee.............","......eeCCCCCCCCCCCCCCCCCCCCee.............","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","..........................................."],"serious":["...........................................","...........................................","...........................................","...........................................","............eeeeeeeeeeee...................","............eeeeeeeeeeee...................","........eeeeAAAAAAAABBBBeeee...............","........eeeeAAAAAAAABBBBeeee...............","......eeAAAAAAAABBBBBBBBBBBBee.............","......eeAAAAAAAABBBBBBBBBBBBee.............","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","....eeAAAABBBBBBBBBBBBBBBBBBCCee...........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAAAABBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","..eeAABBjjjjjjjjBBBBBBBBBBBBBBCCee.........","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkGGGGkkkjjBBBBkkkGGGGkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeAABBjjkkkkkkkkjjBBBBkkkkkkkkBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","eeBBBBBBjjjjjjjjBBBBBBBBBBBBBBBBCCee.......","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeBBBBBBBBBBBBkkkkBBBBBBBBBBCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","..eeCCBBBBBBBBBBBBBBBBBBBBBBCCCCee.........","....eeCCeekkeekkeekkeekkeeCCCCee...........","....eeCCeekkeekkeekkeekkeeCCCCee...........","......eeCCCCCCCCCCCCCCCCCCCCee.............","......eeCCCCCCCCCCCCCCCCCCCCee.............","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","........eeeeeeeeeeeeeeeeeeeesseeeeeeee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","......eeQQeeUUeeeeTTTTTTTTeeeeUUeeQQee.....","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eeeeQQPPQQeeUUUUeeeeeeeeUUUUeeQQPPOOeeee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","..eejjxxQQQQeeeeeejjUUUUjjeeeeeeQQQQxxjjee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","....eelljjjjeeQQPPNNllllNNPPQQeejjjjlleeee.","..........................................."]}}};
for(const id of ['shiori','mirka','honest']){const c=TRIO[id];const spec=hero2(id,{pal:c.pal,front:c.front,side:c.side,back:c.back,poses:c.poses});spec.poseAnchor=[30,41];}
A.trioPortraits=()=>{for(const id in TRIO)for(const ex in TRIO[id].portraits)D.portraits[ex==='normal'?id:id+'_'+ex]={rows:TRIO[id].portraits[ex],pal:TRIO[id].pal,scale:1,opt:{ol:false}};};
/* variants that are pure palette / strip changes follow the redrawn trio; overlay-based variants keep the previous art */
{const mapH=(b,fn)=>({...b,F:fn(b.F),S:fn(b.S),B:fn(b.B),frames:{front:b.frames.front.map(fn),side:b.frames.side.map(fn),back:b.frames.back.map(fn)},
   poses:Object.fromEntries(Object.entries(b.poses).map(([k,v])=>[k,fn(v)]))});
 const sh=D.sprites.shiori;
 /* outfit variants keep the reference face/hair/proportions: no-ribbon = plain brown travel cloak, gold = gold-edged cape */
 D.sprites.shiori_noribbon={...sh,pal:{...sh.pal,v:'#9a7a5a',u:'#6e5240',o:'#4a3a34'}};
 D.sprites.shiori_gold={...sh,pal:{...sh.pal,u:'#e0a830'}};
 D.sprites.shiori_hero={...sh,pal:{...sh.pal,u:'#e0a830',w:'#3a5a8a'}};}

/* ======================================================================================================
   Chapter-6 white line-art versions of every party sprite: `<id>_white`
   ====================================================================================================== */
for(const id of REG.slice()){const b=D.sprites[id];if(!b||id.endsWith('_white'))continue;D.sprites[id+'_white']={...b,pal:A.whitePal(b.pal)};}

/* ======================================================================================================
   Savepoint bookmark (the protagonist's true form) + states. Static field objects, ~16x30 px.
   ====================================================================================================== */
function bookmark(id,o={}){
  const p=A.pix(20,34);
  // glow halo
  if(o.glow!==false)p.ell(10,16,9.5,16.5,'g');
  // the card
  p.poly([[5,3],[15,3],[15,30],[5,30]],'a');
  p.rect(5,3,10,2,'b');
  p.ell(10,7.5,1.6,1.6,'k');                     // punch hole
  // ornament
  p.rect(7,12,6,1,'b').rect(7,22,6,1,'b').rect(9,14,2,6,'e').set(8,16,'e').set(11,16,'e').set(8,17,'e').set(11,17,'e');
  p.edge('a','c','br');
  // red string + tassel
  if(o.string!==false){p.path([[10,8],[9,4],[11,1],[13,2],[14,5]],'r',1);p.path([[14,5],[16,10],[15,16],[17,22]],'r',1);p.rect(16,22,2,1,'y').rect(15,23,4,4,'s').rect(15,23,1,4,'r');}
  if(o.after)o.after(p);
  const pal={a:'*#fffbe8',b:'#e8c860',c:'#c8b490',e:'#ff6a7a',k:'#4a3a5a',r:'#ff4a5a',s:'#c01c34',y:'#ffe070',g:'#fff4c0',...(o.pal||{})};
  D.sprites[id]={type:'static',rows:p.rows(),pal,scale:2,opt:{r:3}};REG.push(id);
}
bookmark('savepoint',{pal:{g:'rgba(255,244,192,0.35)'.length?'#fff2b8':'#fff2b8'}});
bookmark('savepoint_cracked',{after:p=>{p.path([[6,10],[9,14],[8,18],[11,21],[10,26],[13,29]],'k',1);p.path([[9,14],[12,13]],'k',1);}});
bookmark('savepoint_broken',{glow:false,string:false,after:p=>{const q=A.pix(20,34);
   // folded: top half bent forward
   for(let y=0;y<34;y++)for(let x=0;x<20;x++)p.g[y][x]='.';
   p.poly([[5,16],[15,16],[15,30],[5,30]],'a').poly([[4,16],[16,16],[13,10],[7,10]],'b').edge('a','c','br');
   p.path([[10,22],[13,26],[16,27],[18,30]],'r',1).rect(17,30,2,2,'s');p.set(6,17,'k').set(14,17,'k');}});
bookmark('savepoint_temp',{pal:{a:'*#f4f4f4',b:'#9a9aa8',c:'#6a6a78',e:'#b0b0c0',r:'#9a9aa8',s:'#7a7a88',y:'#c0c0c8',g:'#e8e8f0',k:'#6a6a78'},
  after:p=>{p.on('a',q=>q.stripes('a','c',4,'d'));p.text('?',9,24,'c');}});
bookmark('savepoint_gold',{pal:{b:'#ffd040',c:'#d8a830',e:'#ff4a6a',g:'#ffe890',r:'#ff3048',y:'#fff09a'},after:p=>{p.edge('abce','b','all');p.ell(10,7.5,1.6,1.6,'k');}});
{const p=A.pix(10,10);p.poly([[1,2],[7,0],[9,6],[3,9]],'a');p.path([[2,3],[5,5]],'c');p.set(8,1,'g').set(0,8,'g');
 D.sprites.savepoint_shard={type:'static',rows:p.rows(),pal:{a:'*#fffbe8',c:'#c8b490',g:'#fff4c0'},scale:2,opt:{r:3}};REG.push('savepoint_shard');}
/* Valgold (Mirka's armour) as a field object: uses the boss art at 1x */
D.sprites.valgold={type:'static',monster:'b01',scale:1};
D.sprites.valgold_small={type:'static',monster:'b01',scale:.5};
/* the line-art hand from the fake game-over (comes in from the lower right) */
{const p=A.pix(64,56);
 p.poly([[64,56],[64,30],[44,26],[30,22],[22,24],[26,30],[40,34],[36,40],[44,46],[52,56]],'a');
 p.path([[30,22],[10,8]],'a',6).path([[34,26],[12,20]],'a',5).path([[38,32],[18,34]],'a',5).path([[42,38],[28,46]],'a',4).path([[40,26],[30,6]],'a',6);
 p.edge('a','c','all');p.on('a',q=>q.stripes('a','b',5,'a'));
 p.path([[48,34],[56,40]],'c').path([[50,28],[58,30]],'c');
 D.sprites.rough_hand={type:'static',rows:p.rows(),pal:{a:'#fbfaf4',b:'#e2e2e6',c:'#5a5a66'},scale:2};REG.push('rough_hand');}

G.art2.partyIds=REG;
})();
