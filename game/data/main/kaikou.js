/* kaikou.js — late-game hidden awakening of the bookmark command (no hints elsewhere; keep it secret). */
(()=>{
'use strict';
const G=window.GAME,D=G.def;
const BASE=['t_hasamu','t_hiraku'];
Object.defineProperty(D.commands.shiori,'skills',{configurable:true,get(){return G.state&&G.state.flags.f_kaikou?[...BASE,'t_kakikae']:BASE;}});
const sysWin=lines=>new Promise(res=>{let t=0,shown=0,done=false;const w={modal:true,layer:'over',
  update(dt){t+=dt;const n=Math.min(lines.length,Math.floor(t/0.9)+1);if(n>shown){shown=n;G.sfx('ok');}
    if(shown>=lines.length&&t>lines.length*0.9+.4&&(G.P('ok')||G.P('cancel'))&&!done){done=true;G.ui.close(w);res();}},
  draw(g){const T=G.ui,W=g.canvas.width,H=g.canvas.height;g.fillStyle='rgba(0,8,24,'+Math.min(.6,t)+')';g.fillRect(0,0,W,H);
    const x=40,y=110,w2=W-80,h=40+lines.length*30;g.fillStyle='rgba(40,140,255,.18)';g.fillRect(x,y,w2,h);
    g.strokeStyle='rgba(140,220,255,'+(0.7+0.3*Math.sin(t*4))+')';g.lineWidth=2;g.strokeRect(x,y,w2,h);g.strokeRect(x+4,y+4,w2-8,h-8);
    T.txt('SYSTEM',x+12,y-18,'#8ce0ff',G.font(13));
    lines.slice(0,shown).forEach((s,i)=>T.txt(s,W/2,y+22+i*30,i===2?'#ffe890':'#e8f6ff',G.font(16),'center'));
    if(shown>=lines.length&&t>lines.length*0.9+.4&&Math.floor(t*2)%2)T.txt('▼',W/2,y+h-14,'#8ce0ff',G.font(12),'center');}};
  G.ui.push(w);});
const old=D.skills.t_hiraku.effect;
D.skills.t_hiraku.effect=async(u,t,sk,B)=>{
  const pinch=u.hp<=u.mhp*.25,had=!!B.shioriSnap,before=B.shioriUsed||0;
  await old(u,t,sk,B);
  const ok=had&&(B.shioriUsed||0)>before&&(B.shioriUsed||0)<=(G.sys.countAll('a_goldmark')?2:1);
  const st=G.state;if(!ok||!st.flags.f_c6_title||st.flags.f_kaikou)return;
  st.vars.kaikou_n=(st.vars.kaikou_n||0)+1;
  if(!pinch&&st.vars.kaikou_n<3)return;
  st.flags.f_kaikou=true;G.sfx('holy');
  await sysWin(['――条件を 満たしました','ユニークスキル【しおり】が 進化します','【しおり】 → 【しおり・改稿】','新しい力「かきかえる」を 獲得','……物語は、読む人のものだけじゃない']);
};
D.skills.t_kakikae={cat:'shiori',name:'かきかえる',target:'enemy',fx:'holy',desc:'自分と敵1体の 残りHPの割合を 入れ替える（1戦闘1回）',
  effect:async(u,t,sk,B)=>{
    if(B.kakikaeUsed){await G.battle.message('この戦闘では もう かきかえられない',.9);return;}
    if(!t||t.hp<=0)return;B.kakikaeUsed=true;
    const sp=u.hp/u.mhp,ep=t.hp/t.mhp;
    let ne=Math.max(1,Math.round(t.mhp*sp));if(t.boss)ne=Math.max(ne,t.hp-Math.floor(t.mhp*.3));
    const nu=Math.max(1,Math.round(u.mhp*ep));
    G.fx&&G.fx.flash&&G.fx.flash('#ffffff',.3);
    await G.battle.message('ページが めくれ、文字が 入れ替わる――',1);
    if(ne!==t.hp)G.battle.damage(t,t.hp-ne);
    if(nu!==u.hp)G.battle.damage(u,u.hp-nu);
    await G.battle.message(t.name+'の 物語が 書き換えられた！',1);
  }};
})();
