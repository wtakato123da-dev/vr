/* metal.js — rare "silver inkwell" enemies: every hit deals 1 (crit 3), they flee often, huge EXP/JP. */
(()=>{
'use strict';
const G=window.GAME,A=G.art2,R=A.R,T=A.tone,D=G.def;
const K='#1a1024',W='#ffffff';
const pot=(id,glass,ink,gleam)=>A.mon(id,32,32,{k:K,z:W,w:'#fffaf0',a:R(glass),b:R(ink),q:R('#f4ead0'),y:gleam,m:'#5a2a3a'},p=>{
  p.ell(16,23,10,7,'a');p.rect(9,13,14,8,'a');p.ell(16,13,7,3,'a');p.rect(10,10,12,3,'a');
  p.ell(16,11,5,2,'b');
  p.line(19,10,27,1,'q',2);p.line(26,2,29,0,'q');p.set(19,10,'k');
  p.ell(12,22,2.4,2.4,'w').set(12,22,'k').set(11,21,'z');p.ell(20,22,2.4,2.4,'w').set(20,22,'k').set(19,21,'z');
  p.path([[13,26],[16,28],[19,26]],'m');
  p.rect(9,16,1,5,'z');p.set(23,25,'y').set(24,24,'y').set(25,25,'y').set(24,26,'y');p.set(7,20,'y');
},{r:5},{});
pot('m01','#c8d0dc','#5a6480','#ffffff');
pot('m02','#dfe6f0','#3a4a78','#fff8c0');
pot('m03','#f0f4ff','#2a2a50','#ffe890');
const IM=['poison','sleep','silence','blind','confuse','berserk','stop','petrify','slow','doom','ko'];
const base=(name,lv,mp,atk,agi,exp,gold,jp,ap,drop,scale,flee)=>({name,lv,hp:1,mp,atk,def:999,mag:atk,mdef:999,agi,exp,gold,jp,ap,
  weak:[],resist:[],absorb:[],nullify:[],immune:IM,steal:[],drops:drop?[{item:drop,rate:25}]:[],metal:true,scale,
  ai:[{if:{turn:1},use:'attack'},{chance:flee,use:'flee',msg:name+'は するりと 逃げていった'},{use:'attack'}]});
D.enemies.m01={...base('ぎんいろインク壺',6,0,20,45,450,60,25,10,'i_bread2',1,40),sprite:'m01',hp:4};
D.enemies.m02={...base('しろがねインク壺',20,0,60,70,2600,200,50,20,'whet3',1.2,45),sprite:'m02',hp:6};
D.enemies.m03={...base('まばゆいインク壺',34,0,100,90,9000,500,90,40,'whet3',1.4,50),sprite:'m03',hp:8};
const add=(tid,ids,w)=>{const t=D.encounters[tid];if(!t)return;for(const g of ids){const gid='g_'+g;
  if(!D.groups[gid])D.groups[gid]={enemies:g.split('+').flatMap(x=>{const m=/^(\w+?)x(\d)$/.exec(x);return m?Array(+m[2]).fill(m[1]):[x];})};
  t.groups.push([gid,w]);}};
for(const t of ['enc_f2','enc_f3','enc_f4','enc_d2','enc_d3'])add(t,['m01'],3);
for(const t of ['enc_f5','enc_f6','enc_d4','enc_d5','enc_d6','enc_o1'])add(t,['m02','m01x2'],2);
for(const t of ['enc_f7','enc_f8','enc_w5','enc_d7','enc_d8','enc_o2','enc_o3','enc_d1_w','enc_d2_w','enc_d3_w','enc_d5_w','enc_d6_w'])add(t,['m03','m02x2'],2);
})();
