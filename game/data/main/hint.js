/* hint.js — menu "そうだん": a party member points at where the next main-story step happens.
   The step lists are the main flags of each chapter in story order; the place is found at runtime by
   locating the event that sets the flag and the map that triggers it (directly or through callers). */
(()=>{
'use strict';
const G=window.GAME,D=G.def;
const STEPS={
0:'f_p_hero_named f_p_corridor f_p_touched f_p_100 f_p_final f_p_rewind f_p_hundredth f_p_crash f_p_player_named f_p_costume f_p_tutorial f_p_practice f_p_redink f_p_boss f_p_decree f_p_done',
1:'f_c1_start f_c1_yarare f_c1_arrive f_c1_thomas f_c1_school f_c1_guards f_c1_seri f_c1_bridge f_c1_gakuya f_c1_checkpoint f_c1_mitra f_c1_bertrand f_c1_night f_c1_broadcast f_c1_ferry f_c1_done',
2:'f_c2_start f_c2_patty f_c2_lever1 f_c2_lever2 f_c2_ratking f_c2_capital f_c2_notice f_c2_bertrand f_c2_clueA f_c2_clueB f_c2_clueC f_c2_cue_hint f_c2_yakufuda2 f_c2_deduce f_c2_pururu_run f_c2_gustav f_c2_festival f_c2_execution f_c2_betrayal f_c2_kaito',
3:'f_c3_start f_c3_honest f_c3_drain f_c3_chef f_c3_lisette f_c3_passage f_c3_butler f_c3_escaped f_c3_2f_storm f_c3_forest f_c3_whisper1 f_c3_whisper2 f_c3_article f_c3_shrine f_c3_archive f_c3_page f_c3_ownpage f_c3_yakufuda3 f_c3_resonance f_c3_gougai f_c3_capital f_c3_storm f_c3_kingroom f_c3_garon f_c3_conqueror',
4:'f_c4_start f_c4_rough f_c4_village f_c4_patty f_c4_honest f_c4_milka f_c4_dahlia_branch f_c4_debug_key f_c4_past f_c4_yakufuda4 f_c4_testgod f_c4_flashback f_c4_lisette f_c4_confession f_c4_legion f_c4_whitening f_c4_return f_c4_airship f_c4_done',
5:'f_c5_start f_c5_cutter f_c5_tower_door f_c5_curtain f_c5_lisette f_c5_kaito f_c5_narrator f_c5_fake_end f_c5_done',
6:'f_c6_title f_c6_patty f_c6_lisette f_c6_honest f_c6_trial f_c6_milka f_c6_rough f_c6_sword f_c6_kaito f_c6_spoiler f_c6_thx f_c6_staff1 f_c6_staff2 f_c6_bm_last f_c6_final',
};
const FACE={milka:'mirka'};
const js=o=>{try{return JSON.stringify(o)||'';}catch(e){return'';}};
let EVJ=null,MAPJ=null;
const index=()=>{if(EVJ)return;EVJ={};MAPJ={};for(const k in D.events)EVJ[k]=js(D.events[k]);for(const k in D.maps)MAPJ[k]=js(D.maps[k]);};
const setter=f=>{const re=new RegExp('"set":(\\[[^\\]]*"'+f+'"|"'+f+'")');for(const k in EVJ)if(re.test(EVJ[k]))return k;return null;};
function locate(ev,depth=0,seen=new Set()){
  if(!ev||seen.has(ev)||depth>4)return null;seen.add(ev);const q='"'+ev+'"';
  for(const m in MAPJ)if(MAPJ[m].includes(q)){const M=D.maps[m];let who=null;
    for(const n of (M.npcs||[]))if(js(n).includes(q)&&n.name){who=n.name;break;}
    return{map:m,name:M.name||m,who};}
  for(const k in EVJ)if(k!==ev&&EVJ[k].includes(q)){const r=locate(k,depth+1,seen);if(r)return r;}
  return null;
}
function nextHint(){
  index();const st=G.state,ch=(st.vars&&st.vars.chapter)||0;const list=(STEPS[ch]||'').split(' ').filter(Boolean);
  for(const f of list){if(st.flags[f])continue;const ev=setter(f);const loc=locate(ev);if(loc)return loc;}
  return null;
}
const LINES=[
  l=>`次は「${l.name}」が あやしいと思う。${l.who?`\n${l.who}に 話を聞いてみない？`:'\n行ってみよう！'}`,
  l=>`たしか「${l.name}」で 何か あるって 話だったよね。${l.who?`\n${l.who}を 探してみよう。`:''}`,
  l=>`「${l.name}」……\nそこに 物語の続きが ある気がする。${l.who?`\n${l.who}が カギかも。`:''}`,
];
function speaker(){const st=G.state;const p=(st.party||[]).filter(id=>id!=='shiori'&&st.chars[id]);
  const id=p.length?p[Math.floor(Math.random()*p.length)]:(st.party||[])[0]||'shiori';const c=st.chars[id];
  return{name:c?c.name:(D.chars[id]||{}).name||id,face:FACE[id]||(c&&c.sprite)||id};}
G.hint=async()=>{
  const sp=speaker();let text;const curMap=G.field&&G.field.map&&G.field.map.id;
  if(G.state.flags.f_c6_done)text='もう 道しるべは いらないね。\nあとは 好きなだけ この世界を 歩こう。';
  else{const l=nextHint();
    if(!l)text='うーん……\nまずは 周りの人に 話を 聞いてみよう。\n「きろく」も 見返すと いいかも。';
    else if(String((D.maps[l.map]||{}).tileset||'').startsWith('tsw'))text='まずは 外に出て、\n道なりに 先へ 進んでみよう。\n途中で 何か 起きるかも。';
    else if(l.map===curMap)text=`この「${l.name}」で まだ やることが ありそう。${l.who?`\n${l.who}に 話しかけてみよう。`:'\nよく 調べてみよう。'}`;
    else text=LINES[Math.floor(Math.random()*LINES.length)](l);}
  await G.ui.say({text,who:sp.name,face:sp.face});
};
})();
