/* data/main/db_skills.js — every skill: spells (SYSTEMS.md §8), summons (§9), role techniques (§7.3), mixing results (§14.3),
   enemy / boss techniques (§15–16) and item effects. Mechanics the engine has no native key for use sk.calc / sk.effect
   (see ENGINE.md §9). Categories (cat) bind skills to role commands (db_jobs.js). */
(()=>{
const G=GAME,D=G.def,U=G.U;
const BT=()=>G.battle;
const lvm=u=>1+((u.st&&u.st.lv)||1)/32;
const BUFFS=['haste','protect','shell','regen','reflect','float','brave','wall','charge','guard','iron','spotlight'];
const BADS=['poison','sleep','silence','blind','confuse','berserk','petrify','slow','blank','invert','typo','stop','weaken','armorDown'];
const fx={
  atbFull:(u,t)=>{if(t)t.atb=100;},
  atbZero:(u,t)=>{if(t)t.atb=0;},
  dispel:(u,t)=>{for(const k of BUFFS)if(t.status[k]&&!t.status[k].perm)delete t.status[k];},
  steal:(u,t)=>{if(t.side!=='enemy'||t.stolen||!t.steal||!t.steal.length)return;for(const s of t.steal){if(U.chance(G.rules.stealChance(u,t,s.rate||25))){t.stolen=true;G.sys.give(s.item,s.n||1);BT().message(G.sys.nameOf(s.item)+'を ぬすんだ！',1);return;}}},
  mug:(u,t)=>{if(t.side==='enemy'&&t.gold){const g=Math.floor(t.gold*.1);G.state.gold+=g;BT().message(g+'L うばった！',.8);}},
  levy:(u,t)=>{if(t.side==='enemy'){const g=(u.st.lv||1)*20;G.state.gold+=g;BT().message(g+'L 徴収した！',.8);}},
};
const S={};
const add=(cat,list)=>{for(const[id,o]of Object.entries(list))S[id]={cat,...o};};

/* ================= spells (§8) =================
   cat: jugon = 呪言 / 語石, kitou = 祈言 / 語石, toki = 時言 / 語石, go = 語石 only */
const atk=(name,mp,power,el,o={})=>({name,mp,power,el,target:o.all?'enemies':'enemy',type:'magic',fx:o.fx||({fire:'fire',ice:'ice',bolt:'bolt',water:'water',wind:'wind',earth:'earth',holy:'holy',dark:'dark',ink:'dark'}[el]||'explode'),...o.x,desc:o.desc});
add('jugon',{
  hinoko:atk('ヒノコ',4,20,'fire',{desc:'敵ひとりに 炎のダメージ（小）'}),
  shimobashira:atk('シモバシラ',4,20,'ice',{desc:'敵ひとりに 氷のダメージ（小）'}),
  inazuma:atk('イナズマ',4,20,'bolt',{desc:'敵ひとりに 雷のダメージ（小）'}),
  kaen:atk('カエン',12,50,'fire',{desc:'敵ひとりに 炎のダメージ（中）'}),
  hyouga:atk('ヒョウガ',12,50,'ice',{desc:'敵ひとりに 氷のダメージ（中）'}),
  raikou:atk('ライコウ',12,50,'bolt',{desc:'敵ひとりに 雷のダメージ（中）'}),
  gouen:atk('ゴウエン',30,110,'fire',{desc:'敵ひとりに 炎のダメージ（大）',x:{screen:'beam'}}),
  zeppyou:atk('ゼッピョウ',30,110,'ice',{desc:'敵ひとりに 氷のダメージ（大）',x:{screen:'beam'}}),
  raitei:atk('ライテイ',30,110,'bolt',{desc:'敵ひとりに 雷のダメージ（大）',x:{screen:'beam'}}),
  hoshifuru:{name:'ホシフル',mp:60,power:200,target:'enemies',type:'magic',fx:'explode',screen:'quake',desc:'敵全体に 無属性の大ダメージ'},
  dokugiri:{name:'ドクギリ',mp:6,target:'enemy',type:'magic',status:{poison:60},fx:'poison',desc:'敵ひとりを どくにする'},
  nemuri:{name:'ネムリ',mp:8,target:'enemy',type:'magic',status:{sleep:50},fx:'debuff',desc:'敵ひとりを ねむらせる'},
  shijima:{name:'シジマ',mp:8,target:'enemy',type:'magic',status:{silence:55},fx:'debuff',desc:'敵ひとりを 沈黙させる'},
});
add('go',{
  mizuha:atk('ミズハ',4,20,'water',{desc:'敵ひとりに 水のダメージ（小）'}),
  kazakiri:atk('カザキリ',4,20,'wind',{desc:'敵ひとりに 風のダメージ（小）'}),
  iwatsubute:atk('イワツブテ',4,20,'earth',{desc:'敵ひとりに 地のダメージ（小）。浮遊には効かない'}),
  uzushio:atk('ウズシオ',12,50,'water',{desc:'敵ひとりに 水のダメージ（中）'}),
  tsumuji:atk('ツムジ',12,50,'wind',{desc:'敵ひとりに 風のダメージ（中）'}),
  iwanadare:atk('イワナダレ',12,50,'earth',{desc:'敵ひとりに 地のダメージ（中）'}),
  ootsunami:atk('オオツナミ',34,110,'water',{all:1,desc:'敵全体に 水のダメージ（大）',x:{screen:'quake'}}),
  tatsumaki:atk('タツマキ',34,110,'wind',{all:1,desc:'敵全体に 風のダメージ（大）'}),
  jinari:atk('ジナリ',34,110,'earth',{all:1,desc:'敵全体に 地のダメージ（大）',x:{screen:'quake'}}),
  akebono:atk('アケボノ',36,120,'holy',{all:1,desc:'敵全体に 光のダメージ（大）',x:{screen:'beam'}}),
  yami:atk('ヤミ',14,55,'dark',{desc:'敵ひとりに 闇のダメージ。暗闇10%',x:{status:{blind:10}}}),
  yoiyami:atk('ヨイヤミ',36,120,'dark',{all:1,desc:'敵全体に 闇のダメージ（大）'}),
  suminagashi:atk('スミナガシ',20,80,'ink',{desc:'敵ひとりに 墨のダメージ。反射されない',x:{reflectable:false}}),
  tsuzuri:atk('ツヅリ',80,250,'ink',{all:1,desc:'敵全体に 墨の特大ダメージ。反射・半減を無視',x:{reflectable:false,screen:'beam'}}),
  madoi:{name:'マドイ',mp:12,target:'enemy',type:'magic',status:{confuse:45},fx:'debuff',desc:'敵ひとりを 混乱させる'},
  owari:{name:'オワリ',mp:24,target:'enemy',type:'magic',status:{doom:50},fx:'dark',desc:'敵ひとりに 完結カウント（50%）'},
  oharai:{name:'オハライ',mp:10,target:'enemy',type:'magic',fx:'debuff',effect:fx.dispel,desc:'対象の 強化を すべて解除'},
});
add('kitou',{
  hikari:atk('ヒカリ',14,55,'holy',{desc:'敵ひとりに 光のダメージ'}),
  haru:{name:'ハル',mp:4,target:'ally',heal:25,fx:'heal',desc:'味方ひとりの HPを回復（小）'},
  harukaze:{name:'ハルカゼ',mp:14,target:'ally',heal:60,fx:'heal',desc:'味方ひとりの HPを回復（中）'},
  harulan:{name:'ハルラン',mp:32,target:'ally',heal:130,fx:'heal',desc:'味方ひとりの HPを回復（大）'},
  mezame:{name:'メザメ',mp:16,target:'dead',revive:.25,fx:'holy',desc:'戦闘不能を HP25%で回復'},
  yomigaeri:{name:'ヨミガエリ',mp:40,target:'dead',revive:1,fx:'holy',desc:'戦闘不能を HP100%で回復'},
  kiyome:{name:'キヨメ',mp:6,target:'ally',cure:['poison','sleep','silence','blind','confuse','petrify','blank'],fx:'heal',desc:'毒・睡眠・沈黙・暗闇・混乱・石化・白紙化を回復'},
  mamori:{name:'マモリ',mp:8,target:'ally',status:{protect:100},fx:'buff',desc:'味方ひとりを 守護（物理被ダメ減）'},
  kakoi:{name:'カコイ',mp:8,target:'ally',status:{shell:100},fx:'buff',desc:'味方ひとりを 結界（魔法被ダメ減）'},
  ibuki:{name:'イブキ',mp:12,target:'ally',status:{regen:100},fx:'buff',desc:'味方ひとりに 再生'},
  kagami:{name:'カガミ',mp:14,target:'ally',status:{reflect:100},fx:'reflect',desc:'味方ひとりに 反射'},
});
add('toki',{
  hayate:{name:'ハヤテ',mp:10,target:'ally',status:{haste:100},cure:['slow','stop'],fx:'buff',desc:'加速（減速・停止を解除）'},
  noroi:{name:'ノロイ',mp:10,target:'enemy',type:'magic',status:{slow:60},fx:'debuff',desc:'敵ひとりを 減速'},
  ukabu:{name:'ウカブ',mp:6,target:'ally',status:{float:100},fx:'buff',desc:'浮遊（地属性が効かない）'},
  sakiyomi:{name:'サキヨミ',mp:4,target:'enemy',scan:true,fx:'cast',desc:'敵の HPと弱点を 読む'},
  omomi:{name:'オモミ',mp:18,target:'enemy',type:'magic',fx:'earth',calc:(u,t)=>Math.min(3000,Math.floor(t.hp*(t.boss?.05:.25))),desc:'敵の現在HPの25%（ボス5%）'},
  tome:{name:'トメ',mp:20,target:'enemy',type:'magic',status:{stop:40},fx:'debuff',desc:'敵ひとりを 停止（40%）'},
  makimodoshi:{name:'マキモドシ',mp:24,target:'ally',hpPct:35,fx:'heal',desc:'失った HPを 巻き戻す'},
  ima:{name:'イマ',mp:40,target:'ally',fx:'buff',effect:fx.atbFull,desc:'味方ひとりの ATBを 即座に満タン'},
  tokiwasure:{name:'トキワスレ',mp:60,target:'enemies',type:'magic',status:{stop:100},fx:'debuff',desc:'敵全体を 停止（ボスには効きにくい）'},
});

/* ================= summons (§9) — cat kyakuen (座長「客演」) / 客演石 ================= */
add('kyakuen',{
  sum_volca:{name:'ボルカ',mp:20,power:70,el:'fire',target:'enemies',type:'magic',fx:'fire',screen:'breath',desc:'炎吹きの老役者ボルカ「昔はもっと燃えたもんじゃ」'},
  sum_yukime:{name:'ユキメ',mp:22,power:70,el:'ice',target:'enemies',type:'magic',fx:'ice',status:{slow:20},desc:'氷売りのユキメ。敵全体に氷＋減速'},
  sum_dondoko:{name:'ドンドコ',mp:24,power:18,el:'bolt',hits:6,target:'enemy',type:'magic',fx:'bolt',desc:'雷太鼓のドンドコ。6回の雷'},
  sum_marina:{name:'マリナ',mp:30,power:90,el:'water',target:'enemies',type:'magic',fx:'water',screen:'quake',desc:'人魚座のマリナ。敵全体に水'},
  sum_kokka:{name:'コッカ',mp:36,power:80,el:'wind',target:'enemies',type:'magic',fx:'wind',desc:'風見鶏のコッカ。敵全体に風'},
  sum_mosso:{name:'モッソ',mp:48,power:170,el:'earth',target:'enemies',type:'magic',fx:'earth',screen:'quake',desc:'ねぼすけ巨人モッソ。敵全体に地の大ダメージ'},
  sum_usagi:{name:'白うさぎ団',mp:44,target:'allies',status:{regen:100,protect:100,shell:100},fx:'buff',desc:'月夜の白うさぎ団。味方全体に再生・守護・結界'},
  sum_kurokage:{name:'クロカゲ',mp:52,power:140,el:'dark',target:'enemies',type:'magic',fx:'dark',status:{blind:30},desc:'影絵師クロカゲ。敵全体に闇＋暗闇'},
  sum_shisho:{name:'千頁の大司書',mp:99,power:300,el:'ink',target:'enemies',type:'magic',fx:'dark',screen:'beam',reflectable:false,desc:'耐性・反射を無視する墨の大魔法'},
  sum_nocturne:{name:'劇団ノクターン座',mp:80,target:'enemies',type:'magic',fx:'explode',screen:'quake',
    calc:(u,t)=>{const k=(G.state&&G.state.vars.goblinKills)||0;const p=Math.min(400,20+Math.floor(k/2));return Math.max(1,p*2+(u.st.mag||0)*2-(t.st.mdef||0))*lvm(u);},desc:'やられ役総出演。倒したゴブリン三等兵の数で威力が上がる'},
});

/* ================= extra / bookmark (主人公) ================= */
add('daiyaku',{
  t_futsuu:{name:'ふつうの一撃',type:'physical',target:'enemy',hit:1000,ignoreDef:true,calc:u=>(u.st.lv||1)*8,fx:'slash',desc:'必中・防御無視。Lv×8の固定ダメージ'},
  t_daiyaku:{name:'代役',target:'self',status:{brave:100},fx:'buff',desc:'倒れた仲間の 代わりを 演じる'},
});
add('shiori',{
  t_hasamu:{name:'はさむ',target:'self',fx:'holy',desc:'味方全員の いまの状態を 栞に記録する',
    effect:(u,t,sk,B)=>{B.shioriSnap=B.heroes.map(h=>({h,hp:h.hp,mp:h.mp,status:JSON.parse(JSON.stringify(h.status))}));BT().message('栞を はさんだ',.8);}},
  t_hiraku:{name:'ひらく',target:'self',fx:'holy',desc:'栞を開き、記録した状態に 全員を戻す（1戦闘1回）',
    effect:(u,t,sk,B)=>{if(!B.shioriSnap){BT().message('栞が はさまっていない',.8);return;}const max=G.sys.countAll('a_goldmark')?2:1;B.shioriUsed=(B.shioriUsed||0)+1;
      if(B.shioriUsed>max){BT().message('この戦闘では もう ひらけない',.8);return;}
      for(const s of B.shioriSnap){s.h.hp=s.hp;s.h.mp=s.mp;s.h.status=JSON.parse(JSON.stringify(s.status));}BT().message('栞を ひらいた！',.9);}},
});

/* ================= role techniques ================= */
add('kenki',{
  t_konshin:{name:'渾身斬り',type:'physical',target:'enemy',power:160,fx:'slash',desc:'1.6倍の一撃。次の行動まで防御が下がる'},
  t_mikiri:{name:'見切り',target:'self',status:{guard:100},fx:'buff',desc:'次の行動まで 回避+30・反撃の構え'},
  t_nidan:{name:'二段斬り',type:'physical',target:'enemy',power:80,hits:2,fx:'slash',desc:'0.8倍×2回'},
  t_issen:{name:'一閃',type:'physical',target:'enemy',power:220,ignoreRow:true,mp:10,fx:'slash',desc:'2.2倍・後列無視'},
  t_kenmai:{name:'剣の舞',type:'physical',target:'enemy',power:70,hits:4,mp:18,fx:'slash',desc:'0.7倍×4回'},
});
add('mamori',{
  t_kabau:{name:'かばう',target:'ally',status:{protect:100},fx:'buff',desc:'味方への物理攻撃を 肩代わりする'},
  t_chouhatsu:{name:'挑発',target:'self',status:{spotlight:100},fx:'buff',desc:'敵の攻撃を 自分に向けさせる'},
  t_teppeki:{name:'鉄壁',target:'self',status:{iron:100,regen:100},fx:'buff',desc:'1ターン 防御・魔防×2、再生'},
  t_tateuchi:{name:'盾打ち',type:'physical',target:'enemy',status:{stop:20},fx:'claw',
    calc:u=>{const e=u.ch&&u.ch.equip.offhand;const d=e?G.sys.equipStat(e,'def'):0;return Math.max(1,d*6*lvm(u));},desc:'盾の防御×6のダメージ。20%で停止'},
  t_fudou:{name:'不動',target:'allies',status:{wall:100},fx:'buff',desc:'味方全員の 被ダメージを 減らす'},
});
add('kaitou',{
  t_steal:{name:'ぬすむ',target:'enemy',steal:true,special:true,fx:'slash',desc:'敵から アイテムを 盗む'},
  t_smoke:{name:'煙玉',target:'enemies',status:{blind:60},fx:'poison',desc:'敵全体に 暗闇'},
  t_bundori:{name:'分捕り',type:'physical',target:'enemy',power:100,effect:fx.mug,fx:'slash',desc:'攻撃＋敵の所持リーフの10%を奪う'},
  t_kasume:{name:'かすめとる',type:'physical',target:'enemy',power:100,effect:fx.steal,fx:'slash',desc:'攻撃＋盗む'},
  t_daikaitou:{name:'大怪盗',target:'enemies',effect:fx.steal,special:true,fx:'slash',desc:'敵全体から 盗む'},
});
add('kikou',{
  t_tameru:{name:'ためる',target:'self',status:{charge:100},fx:'buff',desc:'次の物理攻撃×2.5'},
  t_renki:{name:'練気',target:'self',hpPct:30,fx:'heal',desc:'自分のHPを 最大の30%回復'},
  t_kiai:{name:'気合',target:'self',cure:BADS,fx:'heal',desc:'自分の状態異常を 全回復'},
  t_hakkei:{name:'発勁',type:'physical',target:'enemy',power:130,ignoreDef:true,fx:'claw',desc:'防御無視の1.3倍'},
  t_hyakuretsu:{name:'百烈拳',type:'physical',target:'enemy',power:40,hits:6,fx:'claw',desc:'0.4倍×6回'},
});
add('nerau',{
  t_neraiuchi:{name:'狙い撃ち',type:'physical',target:'enemy',power:100,hit:1000,crit:50,ranged:true,fx:'slash',desc:'必中・会心率+50%'},
  t_nemuriya:{name:'眠り矢',type:'physical',target:'enemy',power:100,ranged:true,status:{sleep:50},fx:'slash',desc:'1.0倍＋睡眠'},
  t_kagenui:{name:'影縫い',type:'physical',target:'enemy',power:100,ranged:true,status:{stop:30},fx:'slash',desc:'1.0倍＋停止'},
  t_midare:{name:'乱れ撃ち',type:'physical',target:'enemy',power:60,hits:4,ranged:true,fx:'slash',desc:'0.6倍×4回'},
  t_kyuusho:{name:'急所撃ち',type:'physical',target:'enemy',ranged:true,fx:'slash',
    calc:(u,t)=>t.boss?G.rules.physDamage(u,t,{power:2,ranged:true}):(U.chance(15)?t.hp:G.rules.physDamage(u,t,{ranged:true})),desc:'15%で即死（ボスには2.0倍）'},
});
add('kanaderu',{
  t_yuuki_uta:{name:'勇気の唄',target:'allies',status:{brave:100},fx:'buff',desc:'味方全体の攻撃+25%'},
  t_mamori_uta:{name:'守りの唄',target:'allies',status:{wall:100},fx:'buff',desc:'味方全体の被ダメージ減'},
  t_komori:{name:'子守唄',target:'enemies',type:'magic',status:{sleep:40},fx:'debuff',desc:'敵全体に 睡眠'},
  t_iyashi:{name:'癒しの調べ',target:'allies',heal:30,fx:'heal',desc:'味方全体を 回復'},
  t_chinkon:{name:'鎮魂歌',target:'enemies',type:'magic',power:40,el:'holy',fx:'holy',calc:(u,t)=>Math.max(1,80+(u.st.mag||0)*2-(t.st.mdef||0))*lvm(u)*(t.d&&t.d.undead?3:1),desc:'敵全体に光。アンデッドに3倍'},
  t_hayasa:{name:'速さの譜',target:'allies',status:{haste:100},fx:'buff',desc:'味方全体に 加速'},
  t_owaranai:{name:'終わらない唄',target:'allies',status:{brave:100,wall:100,regen:100},fx:'buff',desc:'唄を 鳴らし続ける'},
});
add('kage',{
  t_enton:{name:'煙遁',target:'self',flee:true,fx:'poison',desc:'必ず 逃げる（強制戦闘を除く）'},
  t_bunshin:{name:'分身',target:'self',status:{guard:100},fx:'buff',desc:'物理攻撃を かわしやすくなる'},
  t_kageuchi:{name:'影討ち',type:'physical',target:'enemy',power:180,ignoreRow:true,fx:'slash',desc:'後列無視の1.8倍'},
  t_throw_plane:{name:'なげる：紙飛行機',type:'physical',target:'enemy',ignoreDef:true,ignoreRow:true,items:{i_plane:1},calc:u=>50*4*lvm(u),fx:'slash',desc:'紙飛行機（投擲用）を投げる'},
  t_throw_shuri:{name:'なげる：手裏剣型しおり',type:'physical',target:'enemy',ignoreDef:true,ignoreRow:true,items:{i_shuriken:1},calc:u=>120*4*lvm(u),fx:'slash',desc:'手裏剣型しおり（投擲用）を投げる'},
  t_throw_dart:{name:'なげる：万年筆ダーツ',type:'physical',target:'enemy',ignoreDef:true,ignoreRow:true,items:{i_dart:1},calc:u=>300*4*lvm(u),fx:'slash',desc:'万年筆ダーツ（投擲用）を投げる'},
});
add('ikasama',{
  t_dice:{name:'ダイス',target:'enemy',ignoreDef:true,fx:'explode',calc:u=>{const r=[U.ri(1,6),U.ri(1,6),U.ri(1,6)];const z=r[0]===r[1]&&r[1]===r[2];return (r[0]+r[1]+r[2])*(u.st.lv||1)*1.5*(z?3:1);},desc:'3d6×Lv×1.5（ゾロ目で×3）'},
  t_coin:{name:'コイントス',target:'ally',fx:'buff',effect:(u,t)=>{if(U.chance(50)){G.battle.addStatus(t,'brave');BT().message('表！',.6);}else BT().message('裏……',.6);},desc:'50%で 味方の次の行動を強化'},
  t_roulette:{name:'ルーレット',target:'self',fx:'dark',effect:(u,t,sk,B)=>{const pool=[...B.enemies.filter(e=>BT().alive(e)&&!e.boss),...B.heroes.filter(h=>BT().alive(h)&&U.chance(50))];if(!pool.length)return;const v=U.pick(pool);G.battle.addStatus(v,'ko');BT().message(v.name+' が 選ばれた……',1);},desc:'敵味方から ランダムに1人を 戦闘不能に'},
  t_slot:{name:'スロット',target:'enemies',fx:'explode',
    calc:(u,t,sk,B)=>{const now=performance.now();if(!u._slot||now-u._slotT>2500){const l=Math.min(40,(u.st.luck||0)/4)+(u.traits.includes('slotUp')?10:0);u._slotT=now;u._slot=U.chance(l)?U.pick(['777','star','bell','bread']):'miss';BT().message({'777':'7・7・7！','star':'★・★・★','bell':'鐘・鐘・鐘','bread':'パン・パン・パン','miss':'そろわない…'}[u._slot],.8);}
      if(u._slot==='777')return t.boss?4999:9999;if(u._slot==='miss')return (u.st.lv||1)*10/Math.max(1,B.enemies.filter(BT().alive).length);
      if(u._slot==='star')for(const h of B.heroes)if(BT().alive(h)){h.hp=h.mhp;h.mp=h.mmp;}
      if(u._slot==='bread')for(const h of B.heroes)if(BT().alive(h))h.hp=Math.min(h.mhp,h.hp+Math.floor(h.mhp/2));
      if(u._slot==='bell'&&!t.boss)G.battle.addStatus(t,'stop');return 0;},desc:'リールを回す'},
});
add('suikou',{
  t_goji:{name:'誤字指摘',target:'enemy',type:'magic',status:{typo:80},fx:'debuff',desc:'敵ひとりに 誤字（次の行動が失敗しやすい）'},
  t_akaire:{name:'赤入れ',target:'enemy',type:'magic',effect:fx.dispel,fx:'debuff',desc:'敵ひとりの 強化を すべて解除'},
  t_kahitsu:{name:'加筆',target:'ally',status:{brave:100},fx:'buff',desc:'味方ひとりの 次の攻撃を強化'},
  t_kakikae_zoku:{name:'書き換え・属',mp:20,target:'enemy',type:'magic',fx:'debuff',effect:(u,t)=>{const r=[...t.el.resist,...t.el.immune,...t.el.absorb];const e=r[0]||'fire';t.el={...t.el,resist:t.el.resist.filter(x=>x!==e),immune:t.el.immune.filter(x=>x!==e),absorb:t.el.absorb.filter(x=>x!==e),weak:[...t.el.weak,e]};BT().message(((D.elements[e]||{}).name||e)+' を 弱点に 書き換えた',.9);},desc:'敵の属性耐性を ひとつ 弱点に書き換える'},
  t_kakikae_suu:{name:'書き換え・数',mp:30,target:'enemy',type:'magic',fx:'debuff',effect:(u,t)=>{if(t.boss)return;const h=t.hp;t.hp=Math.max(1,Math.min(t.mhp,t.mp));t.mp=h;},desc:'敵のHPとMPを 入れ替える（ボス不可）'},
  t_kouryou:{name:'校了',mp:24,type:'physical',target:'enemy',fx:'slash',calc:(u,t)=>t.boss?G.rules.physDamage(u,t,{power:2}):(t.hp<=t.mhp*.2?t.hp:G.rules.physDamage(u,t,{})),desc:'HP20%以下の敵を 即死（ボスには2倍）'},
});
add('yuuki',{
  t_yuusha:{name:'勇者の一撃',mp:12,type:'physical',target:'enemy',power:250,el:'holy',fx:'holy',desc:'光属性の2.5倍'},
  t_shinjiru:{name:'仲間を信じる',target:'allies',status:{protect:100},fx:'buff',effect:(u,t)=>{t.atb=Math.min(100,t.atb+50);},desc:'味方全体のATB+50%・守護'},
  t_tachiagare:{name:'立ち上がれ',target:'dead',revive:.2,once:true,fx:'holy',desc:'戦闘不能の味方を HP20%で蘇生（1戦闘1回）'},
  t_tsuzuki:{name:'つづきの剣',mp:30,type:'physical',target:'enemy',el:['ink','holy'],fx:'holy',calc:(u,t)=>G.rules.physDamage(u,t,{power:2*(1+.1*G.sys.count('k_page'))}),desc:'墨＋光。続きの頁の枚数で威力が上がる'},
});
add('akuyaku',{
  t_takawarai:{name:'高笑い',target:'self',status:{spotlight:100,brave:100},fx:'buff',desc:'スポットライトを浴び、攻撃・魔+30%'},
  t_iatsu:{name:'魔王の威圧',target:'enemies',status:{weaken:100},fx:'debuff',desc:'敵全体の攻撃-25%'},
  t_yaminomaku:{name:'闇の幕',mp:14,target:'enemies',type:'magic',power:55,el:'dark',fx:'dark',desc:'闇属性・全体'},
  t_oomie:{name:'大見得',target:'allies',status:{brave:100},fx:'buff',desc:'次のターン、味方の攻撃が強くなる'},
  t_taijou:{name:'退場させる',target:'enemy',fx:'dark',effect:(u,t)=>{if(!t.boss&&U.chance(40)){G.battle.addStatus(t,'ko');BT().message(t.name+'は 退場した！',.9);}else BT().message('退場を 拒否された',.8);},desc:'ボス以外の敵を 40%で 退場させる'},
  t_saishuu:{name:'最終形態',target:'self',status:{haste:100,brave:100,protect:100},fx:'dark',desc:'全能力が大きく上がる'},
});
add('omotenashi',{
  t_ocha:{name:'お茶をどうぞ',target:'ally',hpPct:35,cure:['poison','blind','silence'],fx:'heal',desc:'HPを最大の35%回復＋状態異常回復'},
  t_honenuki:{name:'骨抜き',target:'enemy',type:'magic',status:{armorDown:100},fx:'debuff',desc:'敵の防御を 下げる'},
  t_honemi:{name:'骨身を削る',target:'ally',fx:'buff',effect:(u,t)=>{u.hp=Math.max(1,u.hp-Math.floor(u.mhp*.2));t.atb=100;},desc:'自分のHP20%と引きかえに 味方のATBを満タンに'},
});
add('shuzai',{
  t_scoop:{name:'スクープ',target:'enemy',scan:true,status:{exposed:100},fx:'cast',desc:'敵を調べ、暴露（被ダメ+20%）'},
  t_flash:{name:'フラッシュ',target:'enemies',type:'magic',status:{blind:50},fx:'holy',desc:'敵全体に 暗闇'},
  t_gougai:{name:'号外',target:'allies',status:{brave:100},fx:'buff',desc:'味方全体の攻撃・魔+15%'},
  t_midashi:{name:'見出し',mp:10,target:'enemy',type:'magic',el:'ink',fx:'dark',calc:u=>(u.st.mag||0)*4*lvm(u),desc:'墨属性。魔×4のダメージ'},
});
add('oumei',{
  t_oumei:{name:'王命',target:'ally',fx:'buff',effect:fx.atbFull,desc:'味方ひとりのATBを満タンに'},
  t_totsugeki:{name:'突撃',type:'physical',target:'enemy',power:200,ignoreRow:true,fx:'slash',desc:'2.0倍・後列無視'},
  t_oukenotate:{name:'王家の盾',mp:16,target:'allies',status:{protect:100,shell:100},fx:'buff',desc:'味方全体に 守護・結界'},
  t_chikai:{name:'騎士の誓い',target:'allies',status:{wall:100},fx:'buff',desc:'味方への物理攻撃を すべて引き受ける'},
  t_seisou:{name:'聖槍',mp:24,type:'physical',target:'enemy',power:300,el:'holy',fx:'holy',desc:'光属性の3.0倍'},
});
add('tsugihagi',{
  t_gattai:{name:'合体',mp:6,target:'self',hpPct:40,fx:'heal',desc:'自分のHPを40%回復'},
  t_kisekae:{name:'着せ替え',mp:8,target:'enemy',type:'magic',status:{armorDown:100},fx:'debuff',desc:'敵の防御を下げる'},
  t_tosshin:{name:'突進',mp:6,type:'physical',target:'enemy',power:150,ignoreRow:true,fx:'claw',desc:'1.5倍・後列無視'},
  t_geko:{name:'ゲコ',mp:8,target:'enemy',type:'magic',status:{silence:45},fx:'debuff',desc:'沈黙'},
  t_jibaku:{name:'自爆',target:'enemies',fx:'explode',calc:u=>u.hp,effect:(u)=>{if(BT().alive(u))G.battle.addStatus(u,'ko');},desc:'自分のHP分のダメージを敵全体に（自分は倒れる）'},
  t_choushuu:{name:'徴収',mp:4,target:'enemy',effect:fx.levy,fx:'cast',desc:'敵から Lv×20リーフを得る'},
  t_inkusui:{name:'インク吸い',target:'enemy',type:'magic',power:40,mpDmg:true,drain:true,fx:'dark',desc:'MPを吸収'},
  t_ohire:{name:'尾ひれ',mp:10,target:'enemy',type:'magic',status:{confuse:40},fx:'debuff',desc:'混乱'},
  t_utsushi:{name:'写し斬り',mp:12,type:'physical',target:'enemy',power:150,fx:'slash',desc:'敵の技を 写して斬る'},
  t_shiyou:{name:'仕様変更',mp:20,target:'enemy',type:'magic',fx:'debuff',effect:(u,t)=>{const r=[...t.el.resist,...t.el.immune];t.el={...t.el,resist:[...t.el.weak],weak:r,immune:[]};},desc:'敵の属性耐性を反転'},
  t_fukusen:{name:'伏線回収',mp:30,target:'enemies',type:'magic',power:220,fx:'explode',desc:'無属性の大ダメージ'},
  t_donden:{name:'どんでん返し',mp:24,target:'enemy',type:'magic',status:{invert:100},fx:'debuff',desc:'敵を反転状態に'},
  t_yohaku:{name:'余白を広げる',mp:12,type:'physical',target:'enemy',power:100,effect:fx.dispel,fx:'slash',desc:'強化をひとつ消して攻撃'},
  t_nurupo:{name:'ぬるぽ',mp:60,target:'enemy',fixed:4999,fx:'dark',desc:'4999の固定ダメージ'},
  t_rakugaki:{name:'らくがき',mp:16,target:'enemies',type:'magic',power:50,el:'fire',fx:'fire',desc:'炎・全体（中）'},
});
add('shuukai',{
  t_jakuten:{name:'弱点看破',type:'physical',target:'enemy',fx:'slash',calc:(u,t)=>{const w=t.el.weak[0];return G.rules.physDamage(u,t,{})*(w?3:1.2);},desc:'弱点を突く1.5倍の攻撃'},
  t_saiteki:{name:'最適解',target:'ally',status:{brave:100},fx:'buff',desc:'味方ひとりの次の行動×1.5'},
  t_seiken:{name:'聖剣解放',type:'physical',target:'enemies',power:250,el:'holy',once:true,fx:'holy',screen:'beam',desc:'光属性・敵全体・2.5倍（1戦闘1回）'},
  t_load:{name:'ロード',target:'self',fx:'cast',effect:()=>BT().message('栞が 見つかりません',1.2),desc:'……'},
});

/* ================= mixing (§14.3) — 調合 command; items:{} are consumed ================= */
add('mix',{
  mix_toast:{name:'トースト',items:{i_bread:2},target:'ally',hp:400,fx:'heal',desc:'やきたてパン＋やきたてパン：HP400回復'},
  mix_inkpan:{name:'インクパン',items:{i_bread:1,i_ink:1},target:'ally',hp:200,mpRestore:40,fx:'heal',desc:'やきたてパン＋インク瓶：HP200＋MP40'},
  mix_tea:{name:'すっきり茶',items:{i_antidote:1,i_eyedrop:1},target:'ally',cure:['poison','blind','silence'],fx:'heal',desc:'毒消し草＋目薬：毒・暗闇・沈黙回復'},
  mix_shock:{name:'温冷ショック',items:{i_firework:1,i_daifuku:1},target:'enemies',fixed:600,fx:'explode',desc:'打ち上げ花火＋雪見大福：敵全体に600'},
  mix_wakeink:{name:'目覚ましインク',items:{i_bell:1,i_ink:1},target:'dead',revive:.5,mpPct:100,fx:'holy',desc:'目覚まし鈴＋インク瓶：HP50%で蘇生＋MP全快'},
  mix_makuai:{name:'幕間',items:{i_smoke:1,i_cracker:1},target:'enemies',fx:'debuff',effect:(u,t)=>{t.atb=t.boss&&U.chance(50)?t.atb:0;},desc:'煙玉＋拍手クラッカー：敵全体のATBを0に'},
  mix_shibire:{name:'しびれインク',items:{i_raiokoshi:1,i_ink:1},target:'enemy',type:'magic',status:{stop:60},fx:'bolt',desc:'雷おこし＋インク瓶：停止60%'},
  mix_hoken:{name:'保健室',items:{i_bread2:1,i_bandage:1},target:'allies',hp:600,status:{regen:100},fx:'heal',desc:'ふっくらパン＋加護の包帯：味方全体HP600＋再生'},
  mix_kanzen:{name:'完全防備',items:{i_charm:1,i_mirror:1},target:'ally',status:{protect:100,shell:100,reflect:100},fx:'buff',desc:'守り札＋鏡の破片：守護＋結界＋反射'},
  mix_curtain:{name:'カーテンコール',items:{i_openbell:1,i_cracker:1},target:'allies',status:{haste:100,brave:100},fx:'buff',desc:'開演ベル＋拍手クラッカー：加速＋攻撃+30%'},
  mix_tensaku:{name:'添削インク',items:{m_redink:1,i_ink:1},target:'enemy',type:'magic',status:{berserk:100},effect:fx.dispel,fx:'debuff',desc:'赤インク＋インク瓶：強化を消して激昂に'},
  mix_botsu:{name:'ボツ',items:{m_eraser:1},target:'self',fx:'cast',effect:()=>BT().message('……何も起きなかった',1),desc:'ボツ消しカス＋何か：何も起きない'},
  mix_okawari:{name:'おかわり',items:{i_ticket:1,i_bread:1},target:'ally',hp:120,fx:'heal',desc:'おかわり自由券＋やきたてパン'},
  mix_mugen:{name:'無限おかわり',items:{i_ticket:2},target:'allies',hp:300,fx:'heal',desc:'おかわり自由券×2（隠し）'},
  mix_tsuzuki:{name:'物語の続き',items:{i_melon:1,i_bell2:1},target:'allies',hpPct:100,status:{haste:100},fx:'holy',effect:(u,t)=>{if(!BT().alive(t)){delete t.status.ko;t.hp=t.mhp;}},desc:'王都メロンパン＋大目覚まし鈴：全回復・加速（隠し）'},
  mix_kakitashi:{name:'書き足し',items:{m_kan:1,i_ink2:1},target:'enemy',type:'magic',status:{silence:100},fx:'holy',desc:'完の墨＋濃いインク瓶：完結系の行動を封じる（隠し）'},
  mix_kenma:{name:'研磨',items:{m_gem:1,i_gempowder:1},target:'self',fx:'buff',effect:()=>{for(const c of G.sys.party())for(const x of G.sys.equippedGems(c))x.gem.ap+=30;BT().message('綴石が 磨かれた',.9);},desc:'輝石＋綴石の粉：装備中の綴石にAP+30'},
  mix_scatter:{name:'ばらまく：パン',items:{i_bread:1},target:'allies',hp:72,fx:'heal',desc:'やきたてパンを 味方全体に（効果×0.6）'},
});

/* ================= gem command extras ================= */
add('gemcmd',{
  t_inoru:{name:'祈る',target:'allies',heal:20,fx:'heal',effect:()=>{},desc:'味方全体を回復（ときどき失敗）'},
  t_monomane:{name:'ものまね',target:'enemy',type:'physical',power:100,fx:'slash',desc:'直前の行動を まねる'},
  t_niju:{name:'二重詠唱',target:'self',status:{haste:100},fx:'cast',desc:'魔法を2つ続けて唱える'},
});

/* ================= enemy / boss techniques ================= */
const ph=(name,power,o={})=>({name,type:'physical',target:o.all?'enemies':'enemy',power,fx:o.fx||'claw',...o});
const mg=(name,power,el,o={})=>({name,type:'magic',target:o.all?'enemies':'enemy',power,el,fx:o.fx||(el==='fire'?'fire':el==='ice'?'ice':el==='bolt'?'bolt':el==='water'?'water':el==='holy'?'holy':el==='dark'||el==='ink'?'dark':el==='wind'?'wind':el==='earth'?'earth':'explode'),...o});
const st=(name,target,status,o={})=>({name,target,type:'magic',status,fx:o.fx||'debuff',...o});
add('enemy',{
  e_bite12:ph('噛みつき',120,{fx:'bite'}),
  e_amayadori:st('雨宿り','ally',{protect:100},{fx:'buff'}),
  e_akaire:st('赤入れ','ally',{berserk:100},{fx:'buff'}),
  e_akaire_p:st('赤入れ','enemy',{berserk:40}),
  e_gattai:{name:'合体',target:'self',hpPct:60,fx:'heal'},
  e_kisekae:st('着せ替え','enemy',{armorDown:100}),
  e_shichaku:st('試着室へ','enemy',{stop:70}),
  e_spot:st('スポット','enemy',{blind:40},{fx:'holy'}),
  e_hikari_s:mg('ヒカリ',20,'holy'),
  e_poisonbite:ph('毒のかみつき',100,{status:{poison:25},fx:'bite'}),
  e_tenkan:ph('舞台転換',80,{all:true,fx:'quake'}),
  e_hinoko:mg('ヒノコ',20,'fire'),
  e_lantern:st('ランタン灯し','self',{brave:100},{fx:'buff'}),
  e_tosshin:ph('突進',150,{ignoreRow:true}),
  e_shiorioru:ph('栞折り',150,{fx:'slash'}),
  e_tooboe:st('遠吠え','allies',{haste:100},{fx:'buff'}),
  e_kapparai:{name:'かっぱらい',target:'enemy',type:'physical',power:60,fx:'slash'},
  e_geko:st('ゲコ','enemy',{silence:35}),
  e_kokoru:st('甲羅にこもる','self',{iron:100},{fx:'buff'}),
  e_nemuri_all:st('ネムリ','enemies',{sleep:25}),
  e_uzushio:mg('ウズシオ',50,'water'),
  e_bowshot:ph('弓攻撃',100,{ranged:true,ignoreRow:true,fx:'slash'}),
  e_kagenui:st('影縫い','enemy',{stop:15}),
  e_jibaku:{name:'自爆',target:'enemies',fx:'explode',calc:u=>u.hp,effect:u=>{if(BT().alive(u))G.battle.addStatus(u,'ko');}},
  e_tsumuji:mg('ツムジ',50,'wind'),
  e_oya:{name:'親を呼ぶ',target:'self',fx:'cast',effect:()=>BT().message('しかし 誰も来なかった',.9)},
  e_choushuu:{name:'徴収',target:'enemy',fx:'cast',effect:()=>{const g=Math.min(500,Math.floor(G.state.gold*.01));G.state.gold-=g;BT().message(g+'L 徴収された！',.9);}},
  e_dokugiri_all:st('ドクギリ','enemies',{poison:60},{fx:'poison'}),
  e_kamikudaki:ph('噛み砕き',200,{fx:'bite'}),
  e_shijima:st('シジマ','enemy',{silence:55}),
  e_botsuserifu:st('没台詞','enemy',{confuse:30}),
  e_inkusui:{name:'インク吸い',target:'enemy',type:'magic',power:20,mpDmg:true,drain:true,fx:'dark'},
  e_hasamu:ph('はさむ',130),
  e_iwaotoshi:mg('岩落とし',50,'earth',{all:true,screen:'quake'}),
  e_suminagashi:mg('スミナガシ',80,'ink',{reflectable:false}),
  e_houshi:{name:'胞子',target:'enemies',type:'magic',status:{sleep:20,confuse:15},fx:'poison'},
  e_ohire:st('尾ひれ','enemy',{confuse:35}),
  e_uwasa:{name:'噂を広める',target:'self',fx:'cast',effect:(u,t,sk,B)=>{if(B.enemies.filter(BT().alive).length<4)BT().addEnemy(u.id,{});}},
  e_makushitate:ph('まくしたてる',60,{all:true,status:{silence:20},fx:'wind'}),
  e_orime:st('折り目','enemy',{armorDown:100}),
  e_makitsuku:st('巻きつく','enemy',{stop:25}),
  e_kagami_self:st('カガミ','self',{reflect:100},{fx:'reflect'}),
  e_utsushi:ph('写し斬り',150,{fx:'slash'}),
  e_cover:st('かばう','ally',{protect:100},{fx:'buff'}),
  e_kakitashi:st('書き足し','ally',{brave:100},{fx:'buff'}),
  e_gashan:ph('ガシャン',70,{all:true,fx:'quake'}),
  e_kaen:mg('カエン',50,'fire'),e_hyouga:mg('ヒョウガ',50,'ice'),e_raikou:mg('ライコウ',50,'bolt'),
  e_oharai:{name:'オハライ',target:'enemy',type:'magic',fx:'debuff',effect:fx.dispel},
  e_kariatk:ph('仮攻撃',100),
  e_shiyou:{name:'仕様変更',target:'self',fx:'cast',effect:u=>{const r=[...u.el.resist];u.el={...u.el,resist:[...u.el.weak],weak:r};}},
  e_rakugaki:mg('炎のらくがき',50,'fire',{all:true}),
  e_owari:st('オワリ','enemy',{doom:100},{fx:'dark'}),
  e_saveover:{name:'セーブ上書き',target:'ally',hpPct:100,fx:'heal'},
  e_futatoji:st('ふた閉め','self',{iron:100},{fx:'buff'}),
  e_tame:{name:'溜め',target:'self',status:{charge:100},fx:'buff'},
  e_hyakkai:ph('百回斬り',250,{fx:'slash'}),
  e_tsutsuku:ph('つつく',100,{fx:'bite'}),
  e_sayonara:{name:'さよなら',target:'self',fx:'wind',effect:(u,t,sk,B)=>{for(const e of B.enemies)if(e!==u&&BT().alive(e))G.battle.addStatus(e,'haste');u.exp=0;G.battle.addStatus(u,'ko');}},
  e_shibire:st('しびれ触手','enemy',{stop:20},{fx:'bolt'}),
  e_fukusen_hari:{name:'伏線を張る',target:'self',fx:'cast',effect:()=>BT().message('伏線が 張られた……',.9)},
  e_fukusen_kaishu:ph('伏線回収',300,{all:true,fx:'explode',screen:'beam'}),
  e_uchikiri:st('打ち切り','enemy',{ko:20},{fx:'dark'}),
  e_donden:st('どんでん返し','enemy',{invert:100}),
  e_hakushi:ph('白紙の剣',100,{status:{blank:30},fx:'slash'}),
  e_yohaku:ph('余白を広げる',100,{effect:fx.dispel,fx:'slash'}),
  e_kesu:{name:'消す',target:'enemies',fx:'debuff',effect:fx.dispel},
  e_arasuji:{name:'あらすじで済ませる',target:'enemy',fx:'debuff',effect:fx.atbZero},
  e_youyaku:{name:'要約',target:'self',hpPct:30,fx:'heal'},
  e_credit:mg('クレジット',50,null,{all:true,calc:(u,t)=>Math.max(1,100+u.st.mag*2-t.st.mdef)*(1+u.st.lv/32)}),
  e_theend:st('THE END','enemies',{doom:100},{fx:'dark'}),
  e_botsubreath:mg('没ブレス',110,null,{all:true,screen:'breath',fx:'explode'}),
  e_botsu:st('ボツ','enemy',{stop:100},{fx:'dark'}),
  e_nurupo:{name:'ぬるぽ',target:'enemy',fixed:4999,fx:'dark'},
  e_nijimu:st('にじむ','enemy',{blind:100},{fx:'dark'}),
  e_kuu:{name:'食う',target:'enemy',fixed:20,mpDmg:true,fx:'bite'},
  e_call_stain:{name:'仲間を呼ぶ',target:'self',fx:'cast',effect:(u,t,sk,B)=>{if(B.enemies.filter(BT().alive).length<5)BT().addEnemy('e62',{});}},
  // bosses
  b_punch:ph('張りぼてパンチ',130),
  b_kakiwari:ph('舞台の書き割り',70,{all:true,fx:'quake'}),
  b_gofun:st('本番五分前！','self',{haste:100},{fx:'buff'}),
  b_shitamuchi:ph('舌鞭',150,{fx:'bite'}),
  b_gamaabura:ph('大ガマの油',60,{all:true,status:{poison:30},fx:'poison'}),
  b_akaire_gama:st('赤入れ','ally',{berserk:100},{fx:'buff'}),
  b_kisoku3:ph('規則第三条：突け',140,{fx:'slash'}),
  b_kisoku7:st('規則第七条：守れ','ally',{protect:100},{fx:'buff'}),
  b_uchikomi:ph('打ち込み',120,{fx:'quake'}),
  b_kobun:{name:'子分を呼ぶ',target:'self',fx:'cast',effect:(u,t,sk,B)=>{if(B.enemies.filter(BT().alive).length<4){BT().addEnemy('e22',{});BT().addEnemy('e22',{});}}},
  b_shinbun:ph('新聞紙丸め',140),
  b_kushami:mg('大王のくしゃみ',20,null,{all:true,status:{poison:40},fx:'poison'}),
  b_kakureru:st('新聞の山に隠れる','self',{guard:100},{fx:'buff'}),
  b_soreppoi:mg('それっぽい闇',50,'dark'),
  b_daihon:{name:'台本確認',target:'self',fx:'cast',effect:()=>BT().message('ニセルカは 台本を 確認している',.9)},
  b_appeal:{name:'観客アピール',target:'self',hpPct:5,fx:'buff'},
  b_maoppoi:ph('魔王っぽい斬撃',130,{fx:'slash'}),
  b_sakutto:{name:'さくっと',target:'enemy',type:'physical',fx:'slash',calc:(u,t)=>t.mhp*.4},
  b_kouritsu:{name:'効率厨',target:'enemy',fx:'debuff',effect:fx.dispel},
  b_shuukai_ichigeki:{name:'周回の一撃',target:'enemies',fixed:9999,fx:'holy',screen:'beam'},
  b_hondana:ph('本棚倒し',90,{all:true,fx:'quake'}),
  b_shioribasami:st('しおり挟み','enemy',{stop:30}),
  b_sakuin:{name:'索引',target:'self',fx:'cast',effect:()=>BT().message('次の行動は お見通しだ',.9)},
  b_zousho:{name:'蔵書整理',target:'ally',hpPct:25,fx:'heal'},
  b_senpuu:ph('大剣旋風',120,{all:true,fx:'slash'}),
  b_chuugi:st('忠義の構え','self',{guard:100},{fx:'buff'}),
  b_ikkatsu:{name:'団長の一喝',target:'enemies',fx:'debuff',effect:(u,t)=>{delete t.status.haste;}},
  b_garon_atk:ph('剛剣',150,{fx:'slash'}),
  b_oushaku:ph('王笏の一撃',130),
  b_hirefuse:st('勅令：ひれ伏せ','enemies',{slow:60}),
  b_akaichoku:st('赤い勅書','enemy',{berserk:100}),
  b_honryuu:mg('赤字の奔流',50,null,{all:true,fx:'dark'}),
  b_kakikae:st('書き換え','enemy',{confuse:50}),
  b_tensaku:{name:'添削',target:'enemies',fx:'debuff',effect:fx.dispel},
  b_seifuku:ph('征服',180,{fx:'slash'}),
  b_tsutsuku3:ph('つつく',60,{hits:3,fx:'bite'}),
  b_botsubeam:mg('ボツビーム',110,null,{fx:'beam'}),
  b_uwagaki:ph('上書き',120),
  b_zenshoukyo:mg('全消去',110,null,{all:true,effect:fx.dispel,screen:'beam'}),
  b_saved:{name:'セーブしました',target:'self',fx:'holy',effect:u=>{u._savedHp=u.hp;BT().message('セーブしました',.9);}},
  b_summon_ghost:{name:'上書き霊召喚',target:'self',fx:'cast',effect:(u,t,sk,B)=>{if(B.enemies.filter(BT().alive).length<3)BT().addEnemy('e45',{});}},
  b_anten:st('暗転','enemies',{blind:70},{fx:'dark'}),
  b_makuai:{name:'幕間',target:'enemies',fx:'debuff',effect:fx.atbZero},
  b_makugaoriru:ph('幕が下りる',100,{all:true,fx:'quake'}),
  b_oumei:{name:'王命',target:'self',fx:'buff',effect:fx.atbFull},
  b_seisou:ph('聖槍',300,{el:'holy',fx:'holy'}),
  b_oukenotate:st('王家の盾','self',{protect:100,shell:100},{fx:'buff'}),
  b_chikai:{name:'騎士の誓い',target:'self',fx:'cast',effect:()=>{}},
  b_hime:ph('姫の一撃',250,{fx:'slash'}),
  b_yuushanoken:ph('勇者の剣',150,{fx:'slash'}),
  b_saitekikai:ph('最適解',200,{fx:'slash'}),
  b_seinaru:st('聖なる結界','self',{protect:100,shell:100},{fx:'buff'}),
  b_kaifuku:{name:'回復魔法',target:'self',hpPct:8,fx:'heal'},
  b_seikenkaihou:mg('聖剣解放',140,'holy',{all:true,screen:'beam'}),
  b_yarinaoshi:ph('やり直させろ',220,{fx:'slash'}),
  b_netabare:{name:'ネタバレ',target:'enemy',fx:'cast',effect:()=>BT().message('「次は それでしょ？」',.9)},
  b_sakiyomi:ph('先読みカウンター',200,{fx:'slash'}),
  b_ketsumatsu:mg('結末を話す',50,null,{all:true,status:{silence:30}}),
  b_jinobun:st('地の文','enemy',{doom:100},{fx:'dark'}),
  b_katsuai:{name:'割愛',target:'enemies',fx:'debuff',effect:fx.atbZero},
  b_arasuji:mg('あらすじ',50,null,{all:true}),
  b_suikou:{name:'推敲',target:'self',hpPct:5,fx:'heal'},
  b_cast:ph('キャスト紹介',200,{fx:'slash'}),
  b_staff:{name:'スタッフ一同',target:'self',fx:'cast',effect:(u,t,sk,B)=>{if(B.enemies.filter(BT().alive).length<4){BT().addEnemy('e57',{});BT().addEnemy('e57',{});}}},
  b_thanks:{name:'スペシャルサンクス',target:'self',hpPct:6,fx:'heal'},
  b_kanketsu:mg('完結',130,null,{all:true,status:{doom:20},fx:'dark',screen:'beam'}),
  b_yohaku:{name:'余白',target:'enemy',fx:'debuff',effect:fx.dispel},
  b_tojiru:{name:'閉じる',target:'enemy',fx:'dark',calc:(u,t)=>t.hp*.5},
  b_x01_run:{name:'逃げる準備',target:'self',fx:'wind',effect:()=>BT().message('ゴールデンカワウソは 逃げ道を探している',.9)},
  b_horisusumu:st('掘り進む','self',{iron:100,guard:100},{fx:'earth'}),
  b_dandan:ph('ダイヤ散弾',120,{all:true,fx:'explode'}),
  b_kirigakure:st('霧隠れ','self',{guard:100},{fx:'water'}),
  b_ootsunami:mg('オオツナミ',110,'water',{all:true,screen:'quake'}),
  b_kikakusho:mg('企画書',110,null,{all:true,hits:2,screen:'beam'}),
  b_rafuga:ph('ラフ画',200,{fx:'slash'}),
  b_settei:{name:'設定資料',target:'enemy',fx:'debuff',effect:(u,t)=>{const e=U.pick(['fire','ice','bolt','water','wind','earth','holy','dark']);t.el={...t.el,weak:[...t.el.weak,e]};}},
  b_zenbotsu:{name:'全没',target:'enemies',fixed:9999,fx:'explode',screen:'beam'},
  b_yami_tamaza:{name:'闇の玉座',target:'enemies',fixed:3000,fx:'dark',screen:'breath'},
  b_nageki:{name:'魔王の嘆き',target:'self',fx:'dark',effect:()=>BT().message('……',1)},
  b_akiru:{name:'その剣筋、飽きるほど見たわ',target:'enemy',fixed:4000,fx:'dark'},
});

/* ================= item-effect skills ================= */
add('item',{
  ie_fruit:{name:'果実',target:'ally'},
});

Object.assign(D.skills,S);
})();
