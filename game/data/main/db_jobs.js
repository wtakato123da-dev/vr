/* data/main/db_jobs.js — roles (ロール, SYSTEMS.md §7): commands, abilities with JP (稽古点) costs, modifiers, equipment,
   mastery bonuses (job.master, applied by rules.charStat in config.js).
   Engine note: abilities of a role are learned in list order (sorted by JP cost here). The first entry of every role is
   its command (cost 0) so the command can be slotted into a free slot on other roles once learned.
   Role unlock: {unlockJob:[...]} from the chapter events (役札). Personal roles have `only:[charId]`. */
(()=>{
const D=GAME.def;
const CMD={},AB={},JOB={};
const CATS={'剣':'sword','大剣':'greatsword','短剣':'knife','槍':'spear','斧槌':'axe','弓':'bow','杖':'staff','ロッド':'rod','拳':'fist','楽器':'instrument',
  '投擲':'throw','筆':'brush','鞭':'whip','盾':'shield','小盾':'buckler','兜':'helm','帽子':'hat','髪飾り':'hairpin','鎧':'heavy','服':'light','ローブ':'robe','衣装':'costume'};
const eq=s=>[...s.split('・').map(x=>CATS[x]),'acc'];
const mods=a=>{const k=['hp','mp','str','mag','vit','spr','agi','luck'];const o={};k.forEach((x,i)=>o[x]=100+a[i]);return o;};
/* a: [abilityId, jp, def]  def: {s:'skillId'|[...]} spell-type / {p:[traits]} passive / {r:[traits]} reaction / {c:'cmd'} command */
function job(id,o){
  const cmdId=o.cmd.id;
  CMD[cmdId]={name:o.cmd.name,kind:o.cmd.kind||'list',cats:o.cmd.cats||[cmdId],skills:o.cmd.skills,gemSpells:false};  // role techniques carry cat = command id (db_skills add())
  const cab='cmd_'+cmdId;
  if(!AB[cab])AB[cab]={name:o.cmd.name,type:'command',command:cmdId,desc:`コマンド「${o.cmd.name}」（${o.name}で覚えた技）を 他のロールでも使える`};
  const list=[{id:cab,jp:0}];
  for(const[aid,jp,d,name,desc]of o.abs){
    if(!AB[aid]){
      if(d.s)AB[aid]={name,type:'spell',skills:[].concat(d.s),desc};
      else if(d.p)AB[aid]={name,type:'passive',traits:d.p,desc};
      else if(d.r)AB[aid]={name,type:'reaction',traits:d.r,desc};
      else if(d.c)AB[aid]={name,type:'command',command:d.c,desc};
    }
    list.push({id:aid,jp});
  }
  list.sort((a,b)=>a.jp-b.jp);
  JOB[id]={name:o.name,desc:o.desc,mods:mods(o.mods),equip:eq(o.equip),commands:[cmdId],abilities:list,master:o.master,only:o.only,
    innate:o.innate,traits:o.traits,slots:o.slots,inherit:o.inherit,unlock:o.unlock};
}
const P=(...t)=>({p:t}),R=(...t)=>({r:t}),Sk=(...s)=>({s:s.length>1?s:s[0]});

/* ---------- personal / starting ---------- */
job('extra',{name:'エキストラ',desc:'役のない者。自由枠が4つあり、マスターした役の いちばん良い能力補正を 引き継ぐ。',
  mods:[0,0,0,0,0,0,0,0],equip:'剣・短剣・小盾・帽子・服・衣装',only:['shiori'],slots:4,inherit:true,
  cmd:{id:'daiyaku',name:'代役'},
  abs:[['ab_futsuu',30,Sk('t_futsuu'),'ふつうの一撃','必中・防御無視。Lv×8の固定ダメージ'],
    ['ab_tsuukounin',60,P('encHalf'),'通行人','エンカウント率-50%'],
    ['ab_mobgitai',80,P('mob'),'モブの擬態','敵から狙われにくい'],
    ['ab_daiyaku',200,Sk('t_daiyaku'),'代役','戦闘不能の仲間の役を 借りる'],
    ['ab_sonota',300,P('crowd'),'その他大勢','倒れた仲間1人につき 全能力+10%']]});
job('maou',{name:'魔王',desc:'千年の悪役。高笑いで 舞台の主役を奪う。',mods:[20,20,10,30,0,15,0,0],equip:'大剣・鞭・杖・ロッド・拳・髪飾り・衣装・ローブ',only:['milka'],
  cmd:{id:'akuyaku',name:'悪役'},traits:['immune:confuse','immune:berserk'],
  abs:[['ab_takawarai',0,Sk('t_takawarai'),'高笑い','スポットライト＋攻撃・魔アップ'],
    ['ab_iatsu',40,Sk('t_iatsu'),'魔王の威圧','敵全体の攻撃-25%'],['ab_yaminomaku',60,Sk('t_yaminomaku'),'闇の幕','闇属性・全体'],
    ['ab_oomie',150,Sk('t_oomie'),'大見得','味方の攻撃が 強くなる'],['ab_taijou',220,Sk('t_taijou'),'退場させる','ボス以外の敵を 退場させる'],
    ['ab_saishuu',400,Sk('t_saishuu'),'最終形態','全能力アップ']]});
job('butler',{name:'執事',desc:'二百年の執事。おもてなしで 仲間を支える。',mods:[0,0,0,0,10,0,15,10],equip:'短剣・投擲・小盾・帽子・服',only:['honest'],
  cmd:{id:'omotenashi',name:'おもてなし'},traits:['immune:poison','immune:doom'],
  abs:[['ab_ocha',0,Sk('t_ocha'),'お茶をどうぞ','HP35%回復＋状態回復'],['ab_honenuki',40,Sk('t_honenuki'),'骨抜き','敵の防御-30%'],
    ['ab_honemi',80,Sk('t_honemi'),'骨身を削る','味方のATBを満タンに'],['ab_kagami_shitsuji',120,P('butler'),'執事の鑑','アイテムの効果×1.5'],
    ['ab_kuminaoshi',250,P('reassemble'),'組み直し','戦闘不能から 自動で復活（1戦闘1回）']]});
job('reporter',{name:'記者',desc:'グランデ日報の記者。取材で 敵の秘密を暴く。',mods:[-5,10,-5,10,-5,0,10,20],equip:'筆・投擲・小盾・帽子・服',only:['patty'],
  cmd:{id:'shuzai',name:'取材'},
  abs:[['ab_scoop',0,Sk('t_scoop'),'スクープ','敵を調べて 暴露'],['ab_flash',40,Sk('t_flash'),'フラッシュ','敵全体に暗闇'],
    ['ab_gougai',60,Sk('t_gougai'),'号外','味方全体の攻撃・魔アップ'],['ab_midashi',120,Sk('t_midashi'),'見出し','墨属性の単体攻撃'],
    ['ab_tokudane',200,P('scoopRare','stealUp'),'特ダネ','レアドロップ・レア盗み率×2']]});
job('princess',{name:'姫騎士',desc:'王家の槍を振るう 王女の役。',mods:[15,0,15,0,15,10,0,0],equip:'剣・槍・盾・兜・髪飾り・鎧',only:['lisette','lisette_p'],
  cmd:{id:'oumei',name:'王命'},
  abs:[['ab_oumei',0,Sk('t_oumei'),'王命','味方のATBを満タンに'],['ab_totsugeki',40,Sk('t_totsugeki'),'突撃','2.0倍・後列無視'],
    ['ab_oukenotate',100,Sk('t_oukenotate'),'王家の盾','味方全体に守護・結界'],['ab_chikai',150,Sk('t_chikai'),'騎士の誓い','仲間をかばう'],
    ['ab_seisou',300,Sk('t_seisou'),'聖槍','光属性の3.0倍']]});
job('draft',{name:'下書き',desc:'ボツになった仲間。敵の技を ツギハギして 使う。',mods:[0,15,0,15,0,0,0,10],equip:'筆・ロッド・小盾・帽子・髪飾り・服・衣装',only:['rough'],
  cmd:{id:'tsugihagi',name:'ツギハギ'},
  abs:[['ab_tg_gattai',10,Sk('t_gattai'),'合体','HP40%回復'],['ab_tg_tosshin',10,Sk('t_tosshin'),'突進','1.5倍・後列無視'],['ab_tg_geko',15,Sk('t_geko'),'ゲコ','沈黙'],
    ['ab_tg_kisekae',20,Sk('t_kisekae'),'着せ替え','防御ダウン'],['ab_tg_choushuu',25,Sk('t_choushuu'),'徴収','リーフを得る'],['ab_tg_inkusui',30,Sk('t_inkusui'),'インク吸い','MP吸収'],
    ['ab_tg_ohire',40,Sk('t_ohire'),'尾ひれ','混乱'],['ab_tg_jibaku',50,Sk('t_jibaku'),'自爆','HP分のダメージ'],['ab_tg_rakugaki',60,Sk('t_rakugaki'),'らくがき','炎・全体'],
    ['ab_tg_utsushi',80,Sk('t_utsushi'),'写し斬り','写して斬る'],['ab_tg_yohaku',100,Sk('t_yohaku'),'余白を広げる','強化を消して攻撃'],
    ['ab_tg_shiyou',120,Sk('t_shiyou'),'仕様変更','属性耐性を反転'],['ab_tg_donden',150,Sk('t_donden'),'どんでん返し','反転状態に'],
    ['ab_tg_fukusen',200,Sk('t_fukusen'),'伏線回収','無属性の大ダメージ'],['ab_tg_nurupo',300,Sk('t_nurupo'),'ぬるぽ','4999の固定ダメージ']]});
job('loopbrave',{name:'周回勇者',desc:'何度も物語を 終わらせてきた勇者。',mods:[10,10,10,10,10,10,10,10],equip:'剣・大剣・槍・弓・盾・兜・鎧・服',only:['kaito','leon'],
  cmd:{id:'shuukai',name:'周回知識'},
  abs:[['ab_jakuten',0,Sk('t_jakuten','t_load'),'弱点看破','弱点を突く攻撃'],['ab_saiteki',50,Sk('t_saiteki'),'最適解','次の行動×1.5'],
    ['ab_keikensoku',100,P('jpUp'),'経験則','獲得JP+50%'],['ab_seiken',200,Sk('t_seiken'),'聖剣解放','光属性・敵全体']]});

/* ---------- general roles (役札) ---------- */
job('swordsman',{name:'剣士',desc:'剣技で 前線に立つ。',mods:[15,-20,20,-20,10,-10,0,0],equip:'剣・大剣・短剣・盾・兜・帽子・鎧・服',unlock:'k_yakufuda1',
  cmd:{id:'kenki',name:'剣技'},master:{str:4,hpPct:5},
  abs:[['ab_konshin',20,Sk('t_konshin'),'渾身斬り','1.6倍'],['ab_eq_sword',30,P('equip:sword'),'剣の心得','剣を装備可能'],['ab_mikiri',40,Sk('t_mikiri'),'見切り','回避+30・反撃'],
    ['ab_nidan',60,Sk('t_nidan'),'二段斬り','0.8倍×2回'],['ab_eq_greatsword',60,P('equip:greatsword'),'大剣の心得','大剣を装備可能'],['ab_eq_heavy',80,P('equip:heavy'),'鎧の心得','鎧を装備可能'],
    ['ab_ryoute',150,P('twoHand'),'両手持ち','盾なしで 武器攻撃×1.6'],['ab_issen',220,Sk('t_issen'),'一閃','2.2倍・後列無視'],['ab_hangeki',250,R('counter'),'反撃','物理攻撃に 反撃することがある'],
    ['ab_kenmai',350,Sk('t_kenmai'),'剣の舞','0.7倍×4回']]});
job('guardian',{name:'守り手',desc:'盾で 仲間を守る。',mods:[30,-20,5,-20,25,5,-15,0],equip:'剣・槍・斧槌・盾・小盾・兜・鎧',unlock:'k_yakufuda1',
  cmd:{id:'mamori',name:'守り'},master:{vit:4,hpPct:5},
  abs:[['ab_kabau',20,Sk('t_kabau'),'かばう','味方を守る'],['ab_eq_shield',30,P('equip:shield'),'盾の心得','盾を装備可能'],['ab_chouhatsu',40,Sk('t_chouhatsu'),'挑発','攻撃を引きつける'],
    ['ab_eq_spear',40,P('equip:spear'),'槍の心得','槍を装備可能'],['ab_eq_axe',40,P('equip:axe'),'斧槌の心得','斧槌を装備可能'],['ab_teppeki',80,Sk('t_teppeki'),'鉄壁','防御・魔防×2、再生'],
    ['ab_tateuchi',120,Sk('t_tateuchi'),'盾打ち','盾の防御でダメージ'],['ab_hp20',150,P('hp+20'),'HP+20%','最大HP+20%'],['ab_migawari',200,R('cover'),'身代わり','瀕死の味方を自動でかばう'],
    ['ab_fudou',250,Sk('t_fudou'),'不動','味方全員の被ダメ減'],['ab_konjou',300,P('guts'),'根性','致死ダメージを HP1で耐える']]});
job('priest',{name:'祈祷師',desc:'祈言で 癒し、守る。',mods:[-10,30,-25,20,-10,25,0,0],equip:'杖・小盾・帽子・髪飾り・服・ローブ',unlock:'k_yakufuda1',
  cmd:{id:'kitou',name:'祈言',kind:'spells',cats:['kitou']},master:{spr:4,mpPct:5},
  abs:[['ab_haru',10,Sk('haru'),'ハル','回復'],['ab_eq_staff',30,P('equip:staff'),'杖の心得','杖を装備可能'],['ab_kiyome',30,Sk('kiyome'),'キヨメ','状態回復'],
    ['ab_mamori',40,Sk('mamori'),'マモリ','守護'],['ab_kakoi',40,Sk('kakoi'),'カコイ','結界'],['ab_mezame',60,Sk('mezame'),'メザメ','蘇生25%'],['ab_harukaze',100,Sk('harukaze'),'ハルカゼ','回復・中'],
    ['ab_mp20',120,P('mp+20'),'MP+20%','最大MP+20%'],['ab_ibuki',150,Sk('ibuki'),'イブキ','再生'],['ab_kagami',180,Sk('kagami'),'カガミ','反射'],['ab_hikari',220,Sk('hikari'),'ヒカリ','光攻撃'],
    ['ab_jiai',250,P('healUp'),'慈愛','回復量+25%'],['ab_harulan',320,Sk('harulan'),'ハルラン','回復・大'],['ab_yomigaeri',400,Sk('yomigaeri'),'ヨミガエリ','蘇生100%']]});
job('curser',{name:'呪言師',desc:'炎・氷・雷の三語を 操る。',mods:[-15,30,-25,30,-15,10,0,0],equip:'ロッド・短剣・帽子・髪飾り・ローブ',unlock:'k_yakufuda1',
  cmd:{id:'jugon',name:'呪言',kind:'spells',cats:['jugon']},master:{mag:4,mpPct:5},
  abs:[['ab_hinoko',10,Sk('hinoko'),'ヒノコ','炎・小'],['ab_shimobashira',10,Sk('shimobashira'),'シモバシラ','氷・小'],['ab_inazuma',10,Sk('inazuma'),'イナズマ','雷・小'],
    ['ab_dokugiri',20,Sk('dokugiri'),'ドクギリ','毒'],['ab_eq_rod',30,P('equip:rod'),'ロッドの心得','ロッドを装備可能'],['ab_nemuri',30,Sk('nemuri'),'ネムリ','睡眠'],
    ['ab_kaen',60,Sk('kaen'),'カエン','炎・中'],['ab_hyouga',60,Sk('hyouga'),'ヒョウガ','氷・中'],['ab_raikou',60,Sk('raikou'),'ライコウ','雷・中'],['ab_shijima',80,Sk('shijima'),'シジマ','沈黙'],
    ['ab_mag15',150,P('mag+15%'),'魔力+15%','魔+15%'],['ab_gouen',220,Sk('gouen'),'ゴウエン','炎・大'],['ab_zeppyou',220,Sk('zeppyou'),'ゼッピョウ','氷・大'],['ab_raitei',220,Sk('raitei'),'ライテイ','雷・大'],
    ['ab_mpsave',250,P('mpSave:25'),'MP節約','消費MP-25%'],['ab_hoshifuru',500,Sk('hoshifuru'),'ホシフル','無属性・全体・大']]});
job('thief',{name:'怪盗',desc:'盗みと 逃げ足の達人。',mods:[-10,-10,0,0,-10,0,25,20],equip:'短剣・投擲・小盾・帽子・服',unlock:'k_yakufuda1',
  cmd:{id:'kaitou',name:'怪盗'},master:{agi:4,luck:2},
  abs:[['ab_steal',10,Sk('t_steal'),'ぬすむ','盗む'],['ab_eq_knife',20,P('equip:knife'),'短剣の心得','短剣を装備可能'],['ab_tousou',30,P('fleeSure'),'逃走成功','逃げる成功率100%'],
    ['ab_dash',40,P('dash'),'ダッシュ','移動が速くなる'],['ab_senseiup',50,P('preemptive'),'先制率UP','先制攻撃しやすい'],['ab_smoke',60,Sk('t_smoke'),'煙玉','敵全体に暗闇'],
    ['ab_bundori',90,Sk('t_bundori'),'分捕り','攻撃＋リーフを奪う'],['ab_kasume',120,Sk('t_kasume'),'かすめとる','攻撃＋盗む'],['ab_nusumi',150,P('stealUp'),'盗み上手','盗む成功率×1.5'],
    ['ab_daikaitou',300,Sk('t_daikaitou'),'大怪盗','敵全体から盗む']]});
job('monk',{name:'拳法家',desc:'気功と 拳で戦う。',mods:[25,-30,20,-30,15,-10,5,0],equip:'拳・帽子・服・衣装',unlock:'k_yakufuda2',
  cmd:{id:'kikou',name:'気功'},master:{str:3,vit:2},
  abs:[['ab_tameru',20,Sk('t_tameru'),'ためる','次の物理攻撃×2.5'],['ab_eq_fist',30,P('martial','equip:fist'),'素手の心得','素手が強くなる'],['ab_renki',50,Sk('t_renki'),'練気','HP30%回復'],
    ['ab_kiai',60,Sk('t_kiai'),'気合','状態異常を全回復'],['ab_hakkei',120,Sk('t_hakkei'),'発勁','防御無視1.3倍'],['ab_counter',150,R('counter'),'カウンター','物理攻撃に反撃'],
    ['ab_hyakuretsu',250,Sk('t_hyakuretsu'),'百烈拳','0.4倍×6回'],['ab_hp30',250,P('hp+30'),'HP+30%','最大HP+30%'],['ab_fukutsu',300,P('lowHpPower'),'不屈','HP25%以下で力+50%']]});
job('hunter',{name:'狩人',desc:'弓で 狙い撃つ。',mods:[0,-10,10,-10,0,0,15,10],equip:'弓・短剣・小盾・帽子・服',unlock:'k_yakufuda2',
  cmd:{id:'nerau',name:'狙う'},master:{agi:2,str:2},
  abs:[['ab_neraiuchi',20,Sk('t_neraiuchi'),'狙い撃ち','必中・会心しやすい'],['ab_eq_bow',30,P('equip:bow'),'弓の心得','弓を装備可能'],['ab_nemuriya',60,Sk('t_nemuriya'),'眠り矢','1.0倍＋睡眠'],
    ['ab_yome',60,P('immune:blind'),'夜目','暗闇無効'],['ab_kagenui',80,Sk('t_kagenui'),'影縫い','1.0倍＋停止'],['ab_kemono',100,P('beastKiller'),'獣の知識','獣へのダメージ+50%'],
    ['ab_midare',200,Sk('t_midare'),'乱れ撃ち','0.6倍×4回'],['ab_kyuusho',300,Sk('t_kyuusho'),'急所撃ち','即死の一撃']]});
job('bard',{name:'楽士',desc:'唄で 仲間を奮い立たせる。',mods:[-10,10,-10,10,-10,15,10,5],equip:'楽器・短剣・小盾・帽子・髪飾り・服・衣装',unlock:'k_yakufuda2',
  cmd:{id:'kanaderu',name:'奏でる'},master:{spr:2,agi:2},
  abs:[['ab_yuuki_uta',30,Sk('t_yuuki_uta'),'勇気の唄','味方全体の攻撃+25%'],['ab_mamori_uta',30,Sk('t_mamori_uta'),'守りの唄','味方全体の防御+25%'],['ab_eq_instrument',30,P('equip:instrument'),'楽器の心得','楽器を装備可能'],
    ['ab_komori',60,Sk('t_komori'),'子守唄','敵全体に睡眠'],['ab_iyashi',90,Sk('t_iyashi'),'癒しの調べ','味方全体回復'],['ab_chinkon',150,Sk('t_chinkon'),'鎮魂歌','光属性・全体'],
    ['ab_hayasa',200,Sk('t_hayasa'),'速さの譜','味方全体に加速'],['ab_encore',250,P('encore'),'アンコール','唄の効果が長くなる'],['ab_owaranai',400,Sk('t_owaranai'),'終わらない唄','唄を鳴らし続ける']]});
const MIXES=['mix_toast','mix_inkpan','mix_tea','mix_shock','mix_wakeink','mix_makuai','mix_shibire','mix_hoken','mix_kanzen','mix_curtain','mix_tensaku','mix_botsu','mix_okawari','mix_mugen','mix_tsuzuki','mix_kakitashi','mix_kenma'];
job('alchemist',{name:'調合師',desc:'アイテムを 混ぜ合わせる。',mods:[0,10,-10,10,0,10,0,15],equip:'短剣・杖・鞭・小盾・帽子・服',unlock:'k_yakufuda2',
  cmd:{id:'chougou',name:'調合',skills:MIXES},master:{mag:2,luck:3},
  abs:[['ab_mix',20,{c:'chougou'},'調合','アイテム2つを混ぜる'],['ab_kusuri',60,P('medicine'),'薬の知識','回復アイテムの効果×2'],['ab_doku',80,P('immune:poison'),'毒の知識','毒無効'],
    ['ab_hiroi',100,P('dropUp'),'拾い物','ドロップ率+30%'],['ab_eq_whip',100,P('equip:whip'),'鞭の心得','鞭を装備可能'],['ab_baramaku',120,Sk('mix_scatter'),'ばらまく','アイテムを味方全体に'],
    ['ab_autopotion',150,P('autoPotion'),'自動回復','ピンチに回復アイテムを自動使用'],['ab_hiden',350,P('secretMix'),'秘伝調合','調合の結果が強化される']]});
job('timereader',{name:'刻読み',desc:'時言で 戦いの流れを操る。',mods:[-10,25,-20,20,-10,15,10,0],equip:'杖・ロッド・小盾・帽子・髪飾り・ローブ',unlock:'k_yakufuda3',
  cmd:{id:'toki',name:'時言',kind:'spells',cats:['toki']},master:{agi:3,mag:1},
  abs:[['ab_hayate',20,Sk('hayate'),'ハヤテ','加速'],['ab_noroi',20,Sk('noroi'),'ノロイ','減速'],['ab_ukabu',30,Sk('ukabu'),'ウカブ','浮遊'],['ab_sakiyomi',40,Sk('sakiyomi'),'サキヨミ','敵を読む'],
    ['ab_omomi',100,Sk('omomi'),'オモミ','現HPの25%'],['ab_tokinokago',120,P('immune:stop','immune:slow'),'時の加護','停止・減速無効'],['ab_tome',150,Sk('tome'),'トメ','停止'],
    ['ab_hayaoki',150,P('earlyBird'),'早起き','開始時にATB満タンのことがある'],['ab_makimodoshi',200,Sk('makimodoshi'),'マキモドシ','HPを巻き戻す'],['ab_ima',300,Sk('ima'),'イマ','ATB即満タン'],
    ['ab_tokiwasure',450,Sk('tokiwasure'),'トキワスレ','敵全体を停止']]});
job('director',{name:'座長',desc:'客演で 他の物語の登場人物を呼ぶ。',mods:[-5,25,-15,25,-10,10,0,5],equip:'鞭・楽器・ロッド・帽子・衣装・ローブ',unlock:'k_yakufuda3',
  cmd:{id:'kyakuen',name:'客演',kind:'spells',cats:['kyakuen']},master:{mag:3},
  abs:[['ab_volca',40,Sk('sum_volca'),'ボルカ','客演：炎'],['ab_yukime',40,Sk('sum_yukime'),'ユキメ','客演：氷'],['ab_dondoko',40,Sk('sum_dondoko'),'ドンドコ','客演：雷'],
    ['ab_eq_whip',30,P('equip:whip'),'鞭の心得','鞭を装備可能'],['ab_marina',80,Sk('sum_marina'),'マリナ','客演：水'],['ab_kokka',100,Sk('sum_kokka'),'コッカ','客演：風'],
    ['ab_kaimaku',150,P('openingBell'),'開幕ベル','開始時に 敵のATBを減らす'],['ab_mosso',150,Sk('sum_mosso'),'モッソ','客演：地'],['ab_hakushu',200,P('summonUp'),'拍手喝采','客演の威力+30%'],
    ['ab_usagi',220,Sk('sum_usagi'),'白うさぎ団','客演：守り'],['ab_kurokage',260,Sk('sum_kurokage'),'クロカゲ','客演：闇']]});
job('shadow',{name:'影法師',desc:'影に潜み、投げ、斬る。',mods:[-5,-10,10,-10,-10,0,30,10],equip:'短剣・投擲・剣・帽子・服',unlock:'k_yakufuda3',
  cmd:{id:'kage',name:'影'},master:{agi:4},
  abs:[['ab_enton',20,Sk('t_enton'),'煙遁','必ず逃走'],['ab_eq_throw',20,P('equip:throw'),'投擲の心得','投擲を装備可能'],['ab_nageru',30,Sk('t_throw_plane','t_throw_shuri','t_throw_dart'),'なげる','投擲アイテムを投げる'],
    ['ab_bunshin',80,Sk('t_bunshin'),'分身','物理攻撃をかわす'],['ab_sensei',100,P('preemptive'),'先制','先制攻撃しやすい'],['ab_kageuchi',200,Sk('t_kageuchi'),'影討ち','後列無視1.8倍'],
    ['ab_nitou',250,P('dualWield'),'二刀流','両手に武器'],['ab_oboro',300,P('oboro'),'朧','回避+20']]});
job('gambler',{name:'賭博師',desc:'運を味方に つける。',mods:[0,0,0,0,0,0,5,50],equip:'投擲・短剣・鞭・帽子・服・衣装',unlock:'k_yakufuda4',
  cmd:{id:'ikasama',name:'イカサマ'},master:{luck:5},
  abs:[['ab_dice',20,Sk('t_dice'),'ダイス','3d6×Lv×1.5'],['ab_coin',60,Sk('t_coin'),'コイントス','50%で 次の行動×2'],['ab_roulette',80,Sk('t_roulette'),'ルーレット','誰かが倒れる'],
    ['ab_kyouun',120,P('luck+50%'),'強運','運+50%'],['ab_slot',150,Sk('t_slot'),'スロット','リール3つ'],['ab_ichikabachika',200,P('gamble'),'一か八か','会心×3、通常×0.8'],
    ['ab_ikasamashi',300,P('slotUp'),'イカサマ師','スロットが揃いやすい']]});
job('editor',{name:'推敲士',desc:'敵の設定を 書き直す。',mods:[-5,20,-10,20,-5,20,0,0],equip:'筆・ロッド・斧槌・小盾・帽子・髪飾り・服・ローブ',unlock:'k_yakufuda4',
  cmd:{id:'suikou',name:'推敲'},master:{mag:2,spr:2},
  abs:[['ab_goji',20,Sk('t_goji'),'誤字指摘','敵に誤字'],['ab_eq_brush',30,P('equip:brush'),'筆の心得','筆を装備可能'],['ab_henshuugan',50,P('editorEye'),'編集眼','敵のHP・弱点が分かる'],
    ['ab_akaire',60,Sk('t_akaire'),'赤入れ','敵の強化を解除'],['ab_kahitsu',80,Sk('t_kahitsu'),'加筆','味方の攻撃+1回'],['ab_kakikae_zoku',120,Sk('t_kakikae_zoku'),'書き換え・属','耐性を弱点に'],
    ['ab_kakikae_suu',250,Sk('t_kakikae_suu'),'書き換え・数','HPとMPを入れ替える'],['ab_kouryou',300,Sk('t_kouryou'),'校了','瀕死の敵を即死']]});
job('brave',{name:'勇者',desc:'物語の主役の役。',mods:[20,10,15,10,15,10,5,5],equip:'剣・大剣・槍・短剣・斧槌・弓・盾・小盾・兜・帽子・鎧・服',unlock:'k_yakufuda5',
  cmd:{id:'yuuki',name:'勇気'},master:{all:2},
  abs:[['ab_yuusha',50,Sk('t_yuusha'),'勇者の一撃','光属性2.5倍'],['ab_shinjiru',100,Sk('t_shinjiru'),'仲間を信じる','ATB+50%・守護'],
    ['ab_oudou',150,P('hp+20','mp+20','immune:doom'),'王道','HP・MP+20%、完結カウント無効'],['ab_tachiagare',200,Sk('t_tachiagare'),'立ち上がれ','全員蘇生'],
    ['ab_saigomade',300,P('lastStand'),'最後まで','致死ダメージを耐える'],['ab_tsuzuki',400,Sk('t_tsuzuki'),'つづきの剣','墨＋光の大技']]});

/* character-innate command: 主人公「しおり」 (does not use a slot) */
CMD.shiori={name:'しおり',kind:'list',skills:['t_hasamu','t_hiraku'],gemSpells:false};
/* gem commands (動石) */
Object.assign(CMD,{
  g_steal:{name:'ぬすむ',kind:'skill',skill:'t_steal'},
  g_throw:{name:'なげる',kind:'list',skills:['t_throw_plane','t_throw_shuri','t_throw_dart'],gemSpells:false},
  g_mix:{name:'調合',kind:'list',skills:MIXES.slice(0,6),gemSpells:false},
  g_mimic:{name:'ものまね',kind:'skill',skill:'t_monomane'},
  g_double:{name:'二重詠唱',kind:'skill',skill:'t_niju'},
  g_scoop:{name:'取材',kind:'skill',skill:'t_scoop'},
  g_pray:{name:'祈る',kind:'skill',skill:'t_inoru'},
});

Object.assign(D.commands,CMD);Object.assign(D.abilities,AB);Object.assign(D.jobs,JOB);
})();
