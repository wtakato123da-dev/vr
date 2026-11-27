/* data/main/db_gems.js — 綴石 (SYSTEMS.md §11), forge stations (§13.1), 銘入れ imbues (§13.4), 秘伝推敲 secret recipes (§13.5).
   AP thresholds (cumulative): standard [0,40,150,400,1000], rare ★ [0,80,300,800,2000], summon [0,100,300,700,1500]. */
(()=>{
const D=GAME.def;
const STD=[0,40,150,400,1000],RARE=[0,80,300,800,2000],SUM=[0,100,300,700,1500];
const G={};
/* 語石 magic: spells per level (null = nothing new) */
const go=(id,name,el,lv,price,rare,color)=>G[id]={name,type:'magic',el,ap:rare?RARE:STD,spells:lv.map(s=>s?[].concat(s):[]),stats:{hp:-2,mag:1},price:price||0,color,
  desc:name+'：'+lv.filter(Boolean).flat().map(s=>(D.skills[s]||{}).name||s).join('・')};
go('g_fire','炎の語石','fire',['hinoko',null,'kaen',null,'gouen'],400,0,'#ff7040');
go('g_ice','氷の語石','ice',['shimobashira',null,'hyouga',null,'zeppyou'],400,0,'#a0e8ff');
go('g_bolt','雷の語石','bolt',['inazuma',null,'raikou',null,'raitei'],400,0,'#ffe860');
go('g_water','水の語石','water',['mizuha',null,'uzushio',null,'ootsunami'],600,0,'#60a0ff');
go('g_wind','風の語石','wind',['kazakiri',null,'tsumuji',null,'tatsumaki'],600,0,'#a0ffb0');
go('g_earth','地の語石','earth',['iwatsubute',null,'iwanadare',null,'jinari'],600,0,'#c09060');
go('g_light','光の語石','holy',[null,'hikari',null,null,'akebono'],1500,0,'#fff8c0');
go('g_dark','闇の語石','dark',[null,'yami',null,null,'yoiyami'],1500,0,'#b080e0');
go('g_heal','癒の語石',null,['haru','kiyome','harukaze','mezame','harulan'],500,0,'#80ff80');
go('g_guard','守の語石',null,['mamori','kakoi',null,'kagami','ibuki'],800,0,'#80ffc0');
go('g_time','時の語石',null,['hayate','noroi',null,'tome','ima'],1200,0,'#c0c0ff');
go('g_poison','毒の語石','poison',['dokugiri','nemuri','shijima','madoi','owari'],700,0,'#a0e070');
go('g_ink','墨の語石★','ink',['suminagashi',null,'hoshifuru',null,'tsuzuri'],0,1,'#404058');
G.g_poison.status='poison';
/* 動石 command */
const cmd=(id,name,command,price,rare,desc)=>G[id]={name,type:'command',command,ap:rare?RARE:STD,price:price||0,desc,color:'#ffb060'};
cmd('g_steal','盗の動石','g_steal',800,0,'コマンド「ぬすむ」を追加');
cmd('g_throw','投の動石','g_throw',1500,0,'コマンド「なげる」を追加');
cmd('g_mix','調の動石','g_mix',2000,0,'コマンド「調合」を追加');
cmd('g_mimic','写の動石','g_mimic',0,0,'コマンド「ものまね」を追加');
cmd('g_double','連の動石★','g_double',0,1,'コマンド「二重詠唱」を追加');
cmd('g_scoop','取の動石','g_scoop',1000,0,'コマンド「取材」を追加');
cmd('g_pray','祈の動石','g_pray',600,0,'コマンド「祈る」を追加');
/* 添石 support */
const sup=(id,name,support,price,rare,desc)=>G[id]={name,type:'support',support,ap:rare?RARE:STD,price:price||0,desc,color:'#f0a0ff'};
sup('g_all','全の添石','all',2000,0,'連綴した語石を 全体化');
sup('g_drain','吸の添石','drain',1800,0,'連綴した魔法で HPを吸収');
sup('g_counter','返の添石','counter',2400,0,'攻撃されると 連綴した技で反撃');
sup('g_element','纏の添石','element',1600,0,'武器：属性攻撃／防具：属性耐性');
sup('g_quick','速の添石','quick',3000,0,'連綴した魔法の後 ATBが早く溜まる');
sup('g_chase','追の添石','status',3200,0,'連綴したコマンドの後 追加攻撃');
sup('g_rob','奪の添石','status',1500,0,'命中時に 盗む判定');
sup('g_twice','倍の添石★','all',0,1,'連綴した魔法を2回発動');
sup('g_chaos','乱の添石','status',1200,0,'連綴した相手に 状態異常を追加');
sup('g_save','省の添石','quick',2000,0,'連綴した相手の 消費MP減');
/* 独石 independent */
const ind=(id,name,traits,price,desc)=>G[id]={name,type:'independent',ap:STD,traits,price,desc,color:'#a0c0ff'};
ind('g_hp','体力の独石',[['hp+10'],['hp+15'],['hp+20'],['hp+25'],['hp+30']],1000,'最大HP+10〜30%');
ind('g_mp','魔力の独石',[['mp+10'],['mp+20'],['mp+30'],['mp+40'],['mp+50']],1000,'最大MP+10〜50%');
ind('g_str','剛力の独石',[['str+2'],['str+4'],['str+6'],['str+8'],['str+10']],1500,'力+2〜10');
ind('g_mag','賢者の独石',[['mag+2'],['mag+4'],['mag+6'],['mag+8'],['mag+10']],1500,'魔+2〜10');
ind('g_agi','疾風の独石',[['agi+2'],['agi+4'],['agi+6'],['agi+8'],['agi+10']],1500,'速+2〜10');
ind('g_luck','幸運の独石',[['luck+5'],['luck+10'],['luck+15'],['luck+20'],['luck+25']],1500,'運+5〜25');
ind('g_first','先手の独石',[['preemptive']],1200,'先制しやすくなる');
ind('g_sneak','忍び足の独石',[['encHalf']],800,'エンカウント率ダウン');
ind('g_call','呼び声の独石',[['encUp']],800,'エンカウント率アップ');
ind('g_train','稽古の独石',[['jpUp']],3000,'獲得JPアップ');
ind('g_learn','学びの独石',[['expUp']],3000,'獲得EXPアップ');
ind('g_pickup','拾いの独石',[['dropUp']],2000,'ドロップ率アップ');
ind('g_gold','金運の独石',[['goldUp']],2500,'獲得リーフアップ');
ind('g_nerve','舞台度胸の独石',[['earlyBird']],2200,'戦闘開始時ATBアップ');
/* 客演石 summons */
const sum=(id,name,skill,rare)=>G[id]={name,type:'summon',ap:SUM,summons:[[skill]],stats:{hp:-5,mag:2},price:0,desc:'客演：'+name,color:'#ffe060'};
sum('g_volca','ボルカの客演石','sum_volca');sum('g_yukime','ユキメの客演石','sum_yukime');sum('g_dondoko','ドンドコの客演石','sum_dondoko');
sum('g_marina','マリナの客演石','sum_marina');sum('g_kokka','コッカの客演石','sum_kokka');sum('g_mosso','モッソの客演石','sum_mosso');
sum('g_usagi','白うさぎ団の客演石','sum_usagi');sum('g_kurokage','クロカゲの客演石','sum_kurokage');sum('g_shisho','千頁の大司書の客演石★','sum_shisho');
sum('g_nocturne','劇団ノクターン座の客演石★','sum_nocturne');
Object.assign(D.gems,G);

/* ================= 銘入れ (imbue) — Kanna only. 1000L + materials ================= */
const R={};
const MEI=[ // id, name, weapon {el|onHit|traits}, armor {resist|immune|traits}, mats
 ['fire','炎',{el:'fire'},{traits:['resist:fire']},{m_pumpkin:3}],['ice','氷',{el:'ice'},{traits:['resist:ice']},{m_mist:3}],
 ['bolt','雷',{el:'bolt'},{traits:['resist:bolt']},{m_gear:2}],['water','水',{el:'water'},{traits:['resist:water']},{m_mist:2,m_shell:1}],
 ['wind','風',{el:'wind'},{traits:['resist:wind']},{m_scale:2}],['earth','地',{el:'earth'},{traits:['resist:earth']},{m_oldwood:2}],
 ['holy','光',{el:'holy'},{traits:['resist:holy']},{m_light:3}],['dark','闇',{el:'dark'},{traits:['resist:dark']},{m_breath:3}],
 ['ink','墨',{el:'ink'},{traits:['resist:ink']},{m_inkdrop:3}],['poison','毒刃',{onHit:{poison:15}},{traits:['immune:poison']},{m_centipede:3}],
 ['sleep','眠刃',{onHit:{sleep:15}},{traits:['immune:sleep']},{m_spore:3}],['silence','黙刃',{onHit:{silence:15}},{traits:['immune:silence']},{m_throat:3}],
 ['blind','暗刃',{onHit:{blind:15}},{traits:['immune:blind']},{m_inkdrop:2}],['confuse','惑刃',{onHit:{confuse:10}},{traits:['immune:confuse']},{m_rumor:3}],
 ['stop','止刃',{onHit:{stop:8}},{traits:['immune:stop']},{m_thread:2,m_shiori:1}],['drain','吸命',{traits:['drain']},{traits:['mp+5']},{m_breath:2,m_fang:2}],
 ['mpdrain','吸魔',{traits:['mpDrain']},{traits:['mp+10']},{m_inkcrystal:3}],['first','先手',{traits:['preemptive']},{traits:['preemptive']},{m_fang:3}],
 ['crit','会心',{traits:['critUp']},{traits:['noCrit']},{m_scale:3}],['accurate','正確',{traits:['hitUp']},{traits:['evaUp']},{m_notebook:3}],
 ['counter','反撃',{traits:['counter']},{traits:['counter']},{m_shell:3}],['protect','守護',null,{traits:['autoProtect']},{m_shiori:2,m_shell:1}],
 ['long','長射',{traits:['ignoreRow']},{traits:['backGuard']},{m_foreshadow:2}],['double','二撃',{traits:['doubleChance']},null,{m_overwrite:3}],
 ['gold','金運',{traits:['goldUp']},{traits:['goldUp']},{m_taxseal:2}],['blankguard','白紙除け',null,{traits:['immune:blank']},{m_blank:3}],
 ['stage','舞台映え',{traits:['spotPower']},{traits:['spotGuard']},{m_script:5,m_board:3}],
];
const IMB=[];
for(const[k,name,w,a,mats]of MEI){
  if(w){R['mei_w_'+k]={kind:'imbue',name:'銘「'+name+'」（武器）',types:['weapon'],gold:1000,mats,...w,desc:'武器に 銘「'+name+'」を入れる'};IMB.push('mei_w_'+k);}
  if(a){R['mei_a_'+k]={kind:'imbue',name:'銘「'+name+'」（防具）',types:['armor'],gold:1000,mats,...a,desc:'防具に 銘「'+name+'」を入れる'};IMB.push('mei_a_'+k);}
}
/* ================= 秘伝推敲 (craft: base equipment + materials) ================= */
const sec=(id,make,mats,gold,page)=>R[id]={kind:'craft',make,gold,mats,if:page?{all:[].concat(page).map(p=>({item:p}))}:undefined,desc:'秘伝推敲'};
sec('hiden_tsuzuki','w_tsuzuki',{w_nameless:1,k_page:5},0,null);R.hiden_tsuzuki.if={flag:'f_c6_tsuzuki_ok'};
sec('hiden_kurogane','w_kurogane',{w_maou_great:1,m_dragonscale:1,m_breath:5},20000,'k_hiden1');
sec('hiden_kouryou','w_kouryou_hammer',{w_kanna_hammer:1,m_redink:5,m_foreshadow:3,seal_final:1},20000,'k_hiden2');
sec('hiden_shiorigami','w_shiorigami_staff',{w_shiori_staff:1,m_shiori:10,m_overwrite:3},15000,'k_hiden3');
sec('hiden_potlid','s_legend_potlid',{s_potlid:1,m_shell:5,m_grid:5},5000,'k_hiden4');
sec('hiden_lead','b_lead_costume',{b_practice:1,m_script:10,m_light:5,m_board:5},12000,'k_hiden5');
sec('hiden_tailcoat','b_antique_tailcoat',{b_tailcoat:1,m_breath:5,m_thread:3},18000,'k_hiden6');
sec('hiden_hundred','h_hundred_helm',{h_loop_helm:1,m_overwrite:10},25000,'k_hiden7');
sec('hiden_debugger','a_debugger',{a_night_glasses:1,m_debug:1,m_null:1},9999,'k_hiden8');
sec('hiden_shisho','g_shisho',{m_shiori:5},30000,['k_hiden3','k_hiden8']);
sec('hiden_guren','w_guren_sword',{w_stage_flame:1,m_scale:3,m_powder:5},10000,'k_hiden5');
const SECRET=Object.keys(R).filter(k=>k.startsWith('hiden_'));
/* simple crafts available at the general smiths */
R.craft_whet2={kind:'craft',make:'whet2',gold:300,mats:{whet1:3},desc:'推敲砥・壱×3 → 弐'};
Object.assign(D.recipes,R);

/* ================= forge stations ================= */
Object.assign(D.forge,{
  forge_kanazuchi:{name:'カナヅチの推敲屋',who:'カナヅチ',greet:'推敲、すっか？ 二稿までなら まかせとけ。',bye:'また来いよ！',upgrade:{max:2},socket:false,link:false},
  forge_mitra:{name:'ミトラ村の鍛冶屋',who:'鍛冶屋',greet:'いらっしゃい。鍛えるかね？',bye:'気をつけてな。',upgrade:{max:2},socket:false,link:false},
  forge_anne:{name:'アン工房',who:'アン',greet:'アン工房へようこそ！ ……やっちゃわないように 頑張ります！',bye:'またどうぞ！',upgrade:{max:3},socket:true,link:true},
  forge_gustav:{name:'グスタフの大工房',who:'グスタフ',greet:'いい武具ってのは、何回も書き直された武具だべ。',bye:'また来るべ。',upgrade:{max:5},socket:true,link:true,imbue:IMB,craft:[...SECRET,'craft_whet2']},
  forge_botsu:{name:'推敲師（仮）',who:'推敲師（仮）',greet:'推敲（仮）します。性能は本物です。',bye:'またどうぞ（仮）。',upgrade:{max:4},socket:true,link:false},
});
})();
