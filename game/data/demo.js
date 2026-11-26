/* data/demo.js — a small, generic DEMO content pack that exercises every engine system.
   It will be replaced by the real game's data. Everything registers into GAME.def.* (see ENGINE.md). */
(()=>{
const D=GAME.def;

/* ================= config ================= */
Object.assign(D.config,{
  title:'ENGINE DEMO',subtitle:'データ駆動JRPGエンジン　テスト用コンテンツ',saveKey:'jrpg-demo',
  gemName:'ジェム',startGold:1000,startJobs:['fighter','mage'],startParty:['al','bell'],
  startItems:{potion:5,phoenix:1,antidote:2,ore:3,fang:2,herb:2,bomb:2,smoke:1},
  startMap:'demo_town',startX:11,startY:12,startDir:'up',startEvent:'demo_intro',
  forgeRules:{statPct:12,maxPlus:5,
    upgradeCosts:[{gold:100,mats:{ore:1}},{gold:250,mats:{ore:2}},{gold:500,mats:{ore:3}},{gold:900,mats:{ore:4}},{gold:1500,mats:{ore:5}}],
    maxSockets:4,socketCosts:[{gold:150},{gold:300,mats:{ore:1}},{gold:600,mats:{ore:2}},{gold:1000,mats:{fang:2}}],linkCost:{gold:300,mats:{fang:1}}},
});
D.vehicles.boat.enc='demo_sea';

/* ================= art (recolours of the built-in library + a few objects) ================= */
D.sprites.smith={base:'shop',pal:{e:'#6a6a7a',f:'#4a4a5a',g:'#2a2a3a',h:'#1a1a2a',i:'#c0c0c0',j:'#909090',l:'#606060',m:'#303030'}};
D.sprites.stranger={base:'elder',pal:{e:'#3a3050',f:'#2a2040',g:'#1a1030',h:'#0c0818',n:'#3a3a3a',o:'#2a2a2a',p:'#1a1a1a',q:'#0a0a0a',a:'#d0d0e0',b:'#a0a0b0',c:'#707080',d:'#404050'}};
D.sprites.engineer={base:'boy',pal:{e:'#e0a040',f:'#b07020',g:'#804c10',h:'#502c08',i:'#80c0ff',j:'#4080e0',l:'#2050a0',m:'#103060'}};
D.sprites.villager={base:'girl',pal:{e:'#a0e0a0',f:'#60b060',g:'#3a8040',h:'#1e5024',n:'#5a3a20',o:'#3a2410',p:'#2a1808',q:'#140a04'}};
D.sprites.demo_crystal={type:'static',pal:{a:'*#9ef0ff',b:'*#4ab0e0'},rows:[
"....aa....","...aaab...","..aaaabb..","..aaaabb..",".aaaaabbb.",".aaaaabbb.","aaaaaabbbb","aaaaaabbbb",".aaaaabbb.",".aaaaabbb.","..aaaabb..","..aaaabb..","...aaab...","....ab...."]};
D.sprites.demo_wyrm_field={type:'static',monster:'wyrm',scale:1};
D.monsters.wyrm_dark={base:'wyrm',pal:{a:'*#7a5a9a',n:'*#7a5a9a',c:'*#7a5a9a',j:'*#7a5a9a',t:'*#7a5a9a',l:'*#7a5a9a',f:'*#7a5a9a',b:'*#6a4a8a',u:'*#6a4a8a',w:'*#a050c0'}};
D.monsters.slime_violet={base:'slime',pal:{a:'*#b080e0',p:'*#e080c0'}};
D.monsters.imp_gray={base:'imp',pal:{a:'*#a8a8a8',c:'*#a8a8a8',j:'*#989898',e:'*#a8a8a8',n:'*#a8a8a8',l:'*#a8a8a8',m:'*#707070',p:'*#c0c0c0'}};
D.monsters.imp_shadow={base:'imp',pal:{a:'*#5a4a8a',c:'*#5a4a8a',j:'*#4a3a7a',e:'*#5a4a8a',n:'*#5a4a8a',l:'*#5a4a8a',m:'*#3a2a5a',p:'*#7a5aa0'}};

/* ================= jobs, commands, abilities ================= */
D.commands.magicCmd={name:'まほう',kind:'spells',cats:['black','white']};
D.commands.steal={name:'ぬすむ',kind:'skill',skill:'steal'};
D.jobs.fighter={name:'戦士',desc:'剣と盾で 前線を まもる。',mods:{hp:115,mp:70,str:115,vit:110,mag:80},
  equip:['sword','knife','shield','helm','hat','heavy','light','acc'],commands:[],
  abilities:[{id:'ab_steal',jp:10},{id:'ab_counter',jp:20},{id:'ab_hpUp',jp:30},{id:'ab_dual',jp:40},{id:'ab_cover',jp:50}]};
D.jobs.mage={name:'魔導士',desc:'白と黒の 魔法を あやつる。',mods:{hp:85,mp:130,mag:120,str:80},
  equip:['staff','rod','knife','hat','robe','light','acc'],commands:['magicCmd'],
  abilities:[{id:'sp_ice',jp:10},{id:'sp_poison',jp:15},{id:'sp_cura',jp:25},{id:'ab_magic',jp:30},{id:'ab_mpHalf',jp:45}]};
Object.assign(D.abilities,{
  ab_steal:{name:'ぬすむ',type:'command',command:'steal',desc:'コマンド「ぬすむ」を追加'},
  ab_counter:{name:'カウンター',type:'reaction',traits:['counter'],desc:'物理攻撃を受けると 反撃することがある'},
  ab_hpUp:{name:'HP+20%',type:'passive',traits:['hp+20'],desc:'最大HPが 20%あがる'},
  ab_dual:{name:'二刀流',type:'passive',traits:['dualWield'],desc:'盾のかわりに 武器を装備できる'},
  ab_cover:{name:'かばう',type:'reaction',traits:['cover'],desc:'瀕死の仲間を かばう'},
  sp_fire:{name:'ファイア',type:'spell',skill:'fire'},sp_ice:{name:'ブリザド',type:'spell',skill:'ice'},
  sp_poison:{name:'ポイズン',type:'spell',skill:'poison'},sp_cure:{name:'ケアル',type:'spell',skill:'cure'},
  sp_cura:{name:'ケアルラ',type:'spell',skill:'cura'},
  ab_magic:{name:'まほう',type:'command',command:'magicCmd',desc:'コマンド「まほう」を追加（覚えた魔法が使える）'},
  ab_mpHalf:{name:'MP消費半減',type:'passive',traits:['mpHalf'],desc:'魔法のMP消費が 半分になる'},
});

/* ================= skills ================= */
Object.assign(D.skills,{
  fire:{name:'ファイア',mp:4,target:'enemy',type:'magic',power:24,el:'fire',fx:'fire',cat:'black',desc:'敵ひとりに 炎のダメージ'},
  ice:{name:'ブリザド',mp:4,target:'enemy',type:'magic',power:24,el:'ice',fx:'ice',cat:'black',desc:'敵ひとりに 氷のダメージ'},
  bolt:{name:'サンダラ',mp:9,target:'enemies',type:'magic',power:22,el:'bolt',fx:'bolt',cat:'black',desc:'敵全体に 雷のダメージ'},
  poison:{name:'ポイズン',mp:5,target:'enemy',type:'magic',power:6,status:{poison:80},fx:'poison',cat:'black',desc:'敵を 毒にする'},
  sleep:{name:'スリプル',mp:6,target:'enemy',type:'magic',status:{sleep:70},fx:'debuff',cat:'black',desc:'敵を 眠らせる'},
  cure:{name:'ケアル',mp:4,target:'ally',heal:28,fx:'heal',cat:'white',desc:'味方ひとりの HPを回復'},
  cura:{name:'ケアルラ',mp:10,target:'allies',heal:24,fx:'heal',cat:'white',desc:'味方全員の HPを回復'},
  raise:{name:'レイズ',mp:12,target:'dead',revive:.25,fx:'holy',cat:'white',desc:'戦闘不能を 回復'},
  esuna:{name:'エスナ',mp:6,target:'ally',cure:['poison','blind','silence','sleep','confuse','slow','stop'],fx:'heal',cat:'white',desc:'状態異常を なおす'},
  haste:{name:'ヘイスト',mp:8,target:'ally',status:{haste:100},fx:'buff',cat:'white',desc:'行動が はやくなる'},
  protect:{name:'プロテス',mp:6,target:'ally',status:{protect:100},fx:'buff',cat:'white',desc:'物理ダメージを 半減'},
  steal:{name:'ぬすむ',target:'enemy',steal:true,special:true,fx:'slash',desc:'敵から アイテムを ぬすむ'},
  scan:{name:'ライブラ',mp:1,target:'enemy',scan:true,fx:'cast',cat:'white',desc:'敵の HPと弱点を しらべる'},
  summonFlare:{name:'フレア召喚',mp:18,target:'enemies',type:'magic',power:45,el:'fire',fx:'explode',screen:'beam',desc:'召喚獣が 敵全体を 焼きはらう'},
  /* enemy skills */
  ember:{name:'火の粉',target:'enemy',type:'magic',power:18,el:'fire',fx:'fire'},
  sludge:{name:'毒液',target:'enemy',type:'magic',power:8,status:{poison:60},fx:'poison'},
  breath:{name:'灼熱の息',target:'enemies',type:'magic',power:30,el:'fire',fx:'fire',screen:'breath',sfx:'fire'},
  tailswipe:{name:'尾の一撃',target:'enemy',type:'physical',power:140,fx:'claw',sfx:'hit'},
  darkwave:{name:'闇の波動',target:'enemies',type:'magic',power:26,el:'dark',fx:'dark',sfx:'dark'},
  howl:{name:'遠吠え',target:'self',status:{haste:100},fx:'buff'},
  screech:{name:'超音波',target:'enemy',type:'magic',status:{confuse:50},fx:'wind'},
});

/* ================= items / equipment / gems ================= */
Object.assign(D.items,{
  potion:{name:'ポーション',type:'item',target:'ally',hp:60,price:30,desc:'HPを 60 回復'},
  hiPotion:{name:'ハイポーション',type:'item',target:'ally',hp:200,price:150,desc:'HPを 200 回復'},
  ether:{name:'エーテル',type:'item',target:'ally',mpRestore:20,price:150,desc:'MPを 20 回復'},
  phoenix:{name:'フェニックスの尾',type:'item',target:'dead',revive:.3,price:200,desc:'戦闘不能を 回復'},
  antidote:{name:'どくけし',type:'item',target:'ally',cure:['poison'],price:40,desc:'毒を なおす'},
  remedy:{name:'万能薬',type:'item',target:'ally',cure:['poison','blind','silence','sleep','confuse','petrify','slow'],price:200,desc:'状態異常を なおす'},
  bomb:{name:'ばくだん',type:'item',target:'enemies',power:40,el:'fire',fx:'explode',field:false,price:100,desc:'敵全体に 炎のダメージ'},
  smoke:{name:'けむりだま',type:'item',target:'self',flee:true,field:false,fx:'cast',price:60,desc:'戦闘から 確実に にげる'},
  herb:{name:'やくそう',type:'material',price:10,desc:'製作の 素材'},
  ore:{name:'てっこうせき',type:'material',price:40,desc:'鍛冶の 素材'},
  fang:{name:'けものの牙',type:'material',price:60,desc:'鍛冶の 素材'},
  scale:{name:'竜のうろこ',type:'material',price:500,desc:'貴重な 鍛冶の素材'},
  demo_pass:{name:'通行証',type:'key',desc:'だいじなもの'},
  bronzeSword:{name:'ブロンズソード',type:'weapon',cat:'sword',atk:10,price:120,sockets:1,desc:'ありふれた剣'},
  ironSword:{name:'アイアンソード',type:'weapon',cat:'sword',atk:18,price:400,sockets:2,links:[[0,1]],desc:'穴が2つ 連結している'},
  flameBlade:{name:'フレイムブレード',type:'weapon',cat:'sword',atk:24,el:'fire',price:1200,sockets:2,links:[[0,1]],desc:'炎属性の剣'},
  poisonKnife:{name:'ポイズンナイフ',type:'weapon',cat:'knife',atk:9,onHit:{poison:35},traits:['double'],price:350,desc:'2回攻撃・毒の追加効果'},
  oakStaff:{name:'オークのつえ',type:'weapon',cat:'staff',atk:4,stats:{mag:3},price:100,sockets:2,links:[[0,1]],desc:'まりょく+3'},
  buckler:{name:'バックラー',type:'armor',cat:'shield',def:4,eva:5,price:100,desc:'小さな盾'},
  leatherCap:{name:'かわのぼうし',type:'armor',cat:'hat',def:2,mdef:1,price:60},
  ironHelm:{name:'てつかぶと',type:'armor',cat:'helm',def:5,price:250},
  leatherArmor:{name:'かわのよろい',type:'armor',cat:'light',def:6,mdef:2,price:150,sockets:1},
  ironArmor:{name:'てつのよろい',type:'armor',cat:'heavy',def:12,price:600,sockets:2,links:[[0,1]]},
  robe:{name:'まどうしのローブ',type:'armor',cat:'robe',def:3,mdef:5,stats:{mag:1},price:120,sockets:1},
  speedRing:{name:'はやてのゆびわ',type:'armor',cat:'acc',traits:['autoHaste'],price:2000,desc:'つねに ヘイスト'},
  guardAmulet:{name:'まもりのおまもり',type:'armor',cat:'acc',immune:['poison','blind'],price:500,desc:'毒・暗闇を ふせぐ'},
  fireRing:{name:'ほのおのゆびわ',type:'armor',cat:'acc',absorb:['fire'],price:800,desc:'炎を 吸収する'},
});
Object.assign(D.gems,{
  gem_fire:{name:'ほのおのジェム',type:'magic',el:'fire',ap:[0,20,60],spells:[['fire'],['bolt'],['sleep']],price:300,desc:'炎の魔法が使える'},
  gem_heal:{name:'いやしのジェム',type:'magic',ap:[0,15,40],spells:[['cure'],['cura','esuna'],['raise']],price:300,desc:'回復魔法が使える'},
  gem_all:{name:'ぜんたいかジェム',type:'support',support:'all',ap:[0,40],price:600,desc:'連結した魔法を 全体化できる'},
  gem_elem:{name:'ぞくせいジェム',type:'support',support:'element',ap:[0,30,80],price:500,desc:'武器なら属性攻撃、防具なら耐性'},
  gem_drain:{name:'きゅうしゅうジェム',type:'support',support:'drain',ap:[0],price:700,desc:'連結した魔法で HPを吸う'},
  gem_counter:{name:'はんげきジェム',type:'support',support:'counter',ap:[0,50],price:700,desc:'攻撃されると 連結した魔法で 反撃'},
  gem_steal:{name:'ぬすむジェム',type:'command',command:'steal',ap:[0],price:400,desc:'コマンド「ぬすむ」を追加'},
  gem_hp:{name:'HPアップジェム',type:'independent',ap:[0,25,60],traits:[['hp+10'],['hp+20'],['hp+30']],price:450,desc:'最大HPが あがる'},
  gem_flare:{name:'フレアのジェム',type:'summon',ap:[0],summons:[['summonFlare']],stats:{mag:2,hp:-5},price:2000,desc:'召喚獣フレア（まりょく+2 HP-5%）'},
});
Object.assign(D.recipes,{
  imbueFire:{kind:'imbue',name:'炎の付与',el:'fire',types:['weapon'],gold:200,mats:{ore:2},desc:'武器に 炎属性を つける'},
  imbueDrain:{kind:'imbue',name:'吸収の付与',traits:['drain'],types:['weapon'],gold:500,mats:{fang:2},desc:'攻撃で HPを すいとる'},
  imbueHaste:{kind:'imbue',name:'加速の付与',traits:['autoHaste'],types:['armor'],gold:800,mats:{scale:1},desc:'防具に オートヘイストを つける'},
  craftPotion:{kind:'craft',make:'potion',n:2,gold:0,mats:{herb:2}},
  craftBlade:{kind:'craft',make:'flameBlade',gold:500,mats:{ore:3,fang:2}},
});
D.forge.demo_smith={name:'デモ鍛冶屋',who:'かじや',greet:'鍛冶屋だ。武器も防具も 鍛えてやるぜ。',upgrade:{max:3},socket:true,link:true,imbue:['imbueFire','imbueDrain','imbueHaste'],craft:['craftPotion','craftBlade']};

/* ================= characters ================= */
Object.assign(D.chars,{
  al:{name:'アル',sprite:'rei',job:'fighter',lv:1,base:{hp:60,mp:8,str:12,mag:4,vit:10,spr:6,agi:9,luck:6},growth:{hp:14,mp:1.5,str:1.6,mag:.5,vit:1.3,spr:.8,agi:.7,luck:.4},
    equip:{weapon:'bronzeSword',head:'leatherCap',body:'leatherArmor'}},
  bell:{name:'ベル',sprite:'gaz',job:'mage',lv:1,base:{hp:44,mp:20,str:5,mag:12,vit:6,spr:10,agi:8,luck:5},growth:{hp:10,mp:4,str:.6,mag:1.6,vit:.8,spr:1.2,agi:.6,luck:.4},
    learned:['sp_fire'],equip:{weapon:'oakStaff',body:'robe'}},
  shio:{name:'シオ',sprite:'mira',job:'mage',lv:2,base:{hp:48,mp:22,str:6,mag:11,vit:6,spr:12,agi:10,luck:7},growth:{hp:11,mp:4,str:.7,mag:1.4,vit:.8,spr:1.5,agi:.7,luck:.5},
    learned:['sp_cure'],equip:{weapon:'oakStaff',body:'robe'}},
  guest_knight:{name:'えいへい',sprite:'guard',job:'fighter',lv:6,base:{hp:80,mp:16,str:14,mag:6,vit:12,spr:8,agi:9,luck:5},growth:{hp:14,mp:2,str:1.5,mag:.6,vit:1.3,spr:.8,agi:.6,luck:.4},
    equip:{weapon:'ironSword',offhand:'buckler',head:'ironHelm',body:'ironArmor'},skills:['cure'],
    ai:[{if:{allyHurt:35},use:'cure',target:'allyLowest'},{use:'attack'}]},
});

/* ================= enemies / groups / encounters ================= */
Object.assign(D.enemies,{
  slime:{name:'ヌマスライム',sprite:'slime',lv:1,hp:32,atk:8,def:4,mdef:2,agi:5,exp:5,gold:6,jp:1,ap:1,weak:['bolt'],resist:['ice'],
    drops:[{item:'herb',rate:30}],steal:[{item:'potion',rate:40}]},
  imp:{name:'イバラ小鬼',sprite:'imp',lv:2,hp:38,atk:10,def:3,mdef:3,agi:7,exp:6,gold:9,jp:1,ap:1,weak:['fire'],
    ai:[{if:{chance:25},use:'sludge'},{use:'attack'}],drops:[{item:'ore',rate:20}],steal:[{item:'ore',rate:30}]},
  bat:{name:'イワコウモリ',sprite:'bat',lv:2,hp:24,atk:9,def:2,mdef:3,agi:14,exp:7,gold:7,jp:1,ap:1,weak:['bolt'],status:['float'],
    ai:[{if:{chance:20},use:'screech'},{use:'attack'}],steal:[{item:'fang',rate:25}]},
  hound:{name:'灰狼',sprite:'hound',lv:5,hp:95,atk:17,def:6,mdef:5,agi:11,exp:24,gold:22,jp:2,ap:2,weak:['ice'],resist:['fire'],
    ai:[{if:{turn:1,chance:50},use:'howl'},{use:'attack'}],counter:[{if:{hit:'physical'},chance:30,use:'attack',target:'attacker'}],drops:[{item:'fang',rate:40}],steal:[{item:'ether',rate:20}]},
  toad:{name:'溶岩ガマ',sprite:'toad',lv:6,hp:130,atk:19,def:8,mdef:6,mag:10,agi:6,exp:30,gold:28,jp:2,ap:2,weak:['ice'],resist:['fire'],
    ai:[{if:{chance:35},use:'ember',target:'lowestHp'},{use:'attack'}],drops:[{item:'ore',rate:50}]},
  dummy:{name:'練習人形',sprite:'imp_gray',lv:1,hp:999,atk:3,def:0,agi:4,exp:0,gold:0,jp:3,ap:2,ai:[{if:{turnEvery:3},use:'nothing',msg:'練習人形は ぼんやりしている'},{use:'attack'}]},
  slime_violet:{name:'ヤミスライム',sprite:'slime_violet',lv:3,hp:40,atk:10,def:4,mdef:6,agi:6,exp:9,gold:12,jp:2,ap:2,weak:['holy','fire'],drops:[{item:'herb',rate:50}]},
  imp_shadow:{name:'カゲ小鬼',sprite:'imp_shadow',lv:4,hp:46,atk:12,def:4,mdef:4,agi:9,exp:11,gold:14,jp:2,ap:2,weak:['holy'],
    ai:[{if:{hpBelow:30},use:'flee',msg:'カゲ小鬼は 影にとけて 消えた'},{use:'attack'}]},
  wyrm:{name:'灰燼竜',sprite:'wyrm',lv:10,hp:900,atk:22,def:10,mdef:8,mag:14,agi:10,exp:300,gold:300,jp:10,ap:10,boss:true,
    weak:['ice'],absorb:['fire'],immune:['poison','sleep','stop','petrify','doom','confuse'],
    ai:[{if:{turnEvery:3},use:'breath'},{chance:40,use:'tailswipe',target:'lowestHp'},{use:'attack'}],
    counter:[{if:{hit:'magic'},chance:50,use:'ember',target:'attacker'}],
    phases:[{hpBelow:50,sprite:'wyrm_dark',name:'灰燼竜・覚醒',say:[{text:'「まだだ……！ この程度で 眠ると思うな！」',who:'灰燼竜'}],weak:['holy'],
      ai:[{if:{turnEvery:2},use:'darkwave'},{chance:50,use:'tailswipe'},{use:'attack'}]}],
    drops:[{item:'scale',rate:100}],steal:[{item:'gem_hp',rate:30}]},
});
Object.assign(D.groups,{
  g_slimes:{enemies:['slime','slime','slime']},g_imps:{enemies:['imp','imp']},g_mix:{enemies:['imp','slime','bat']},g_bats:{enemies:['bat','bat']},
  g_hound:{enemies:['hound']},g_hound_bat:{enemies:['hound','bat']},g_toad:{enemies:['toad']},g_sea:{enemies:['bat','bat','bat']},
  g_violet:{enemies:['slime_violet','slime_violet']},g_shadow:{enemies:['imp_shadow','imp_shadow','imp_shadow']},
  g_dummy:{enemies:['dummy'],noFlee:true,bg:'town'},
  g_boss:{enemies:['wyrm'],boss:true,bg:'lava',music:'boss'},
});
Object.assign(D.encounters,{
  demo_plains:{rate:22,groups:[['g_slimes',10],['g_imps',10],['g_mix',6],['g_bats',6]]},
  demo_north:{rate:20,groups:[['g_imps',8],['g_hound',4],['g_mix',5]],bg:'forest'},
  demo_snow:{rate:20,groups:[['g_bats',5],['g_hound',5]],bg:'snow'},
  demo_desert:{rate:20,groups:[['g_toad',3],['g_mix',6]],bg:'desert'},
  demo_island:{rate:18,groups:[['g_imps',5],['g_toad',5]],bg:'swamp'},
  demo_sea:{rate:30,groups:[['g_sea',1]],bg:'sea'},
  demo_cave:{rate:18,groups:[['g_hound',8],['g_hound_bat',6],['g_toad',5]],bg:'cave'},
  demo_world2:{rate:18,lv:[3,6],groups:[['g_violet',6],['g_shadow',4]],bg:'otherworld'},
});

/* ================= shops ================= */
Object.assign(D.shops,{
  demo_items:{name:'道具屋',who:'どうぐや',greet:'いらっしゃい！ 道具なら まかせて。',stock:['potion','ether','phoenix','antidote','remedy','bomb','smoke'],
    stockIf:[{if:'demoBoss',add:['hiPotion']}]},
  demo_gear:{name:'武器と防具の店',who:'ぶきや',greet:'いい品が そろってるぜ。',stock:['bronzeSword','ironSword','poisonKnife','oakStaff','buckler','leatherCap','ironHelm','leatherArmor','ironArmor','robe','guardAmulet','fireRing',{id:'speedRing',if:'demoBoss'}]},
  demo_gems:{name:'ジェム屋',who:'ジェムや',greet:'ジェムは いかが？',stock:['gem_fire','gem_heal','gem_all','gem_elem','gem_drain','gem_counter','gem_steal','gem_hp']},
});

/* ================= maps ================= */
D.maps.demo_town={name:'デモの町',tileset:'town',music:'town',bg:'town',
  rows:[
"########################",
"#,,,,,,,,,,,,,,,,,,,,,,#",
"#,hhhh,,,,,TT,,,,,hhhh,#",
"#,hhhh,,,,,,,,,,,,hhhh,#",
"#,hddh,,,*,,,,*,,,hddh,#",
"#,,,,,,,,,,,,,,,,,,,,,,#",
"#,,,,,,,,,ffff,,,,,,,,,#",
"#,,ccc,,,,ffff,,,,,ccc,#",
"#,,,,,,,,,,,,,,,,,,,,,,#",
"#,,hhhhh,,,,,,,,,FFFFF,#",
"#,,hhhhh,,,,,,,,,,,,,,,#",
"#,,hhdhh,,,,,,,,,,,TT,,#",
"#,,,,,,,,,,,,,,,,,,TT,,#",
"#,,,,,,,,,,,,,,,,,,,,,,#",
"###########,,###########"],
  over:[
"","","","","","","","","","","","","",
"          RRRR          "],
  passOverrides:[{x:19,y:4,solid:true},{x:20,y:4,solid:true},{x:5,y:11,solid:true}],
  labels:[{x:2,y:2,w:4,text:'宿屋'},{x:18,y:2,w:4,text:'倉庫'},{x:3,y:9,w:5,text:'長老の家'}],
  warps:[{x:3,y:4,w:2,to:'demo_inn',tx:5,ty:6,dir:'up'},{x:11,y:14,w:2,to:'demo_world',tx:3,ty:11,dir:'down',sfx:null}],
  triggers:[{x:19,y:4,w:2,on:'action',event:[{say:'倉庫の扉だ。かぎが かかっている。'}]},{x:5,y:11,on:'action',event:[{say:'長老の家だ。長老は 外にいるようだ。'}]}],
  signs:[{x:9,y:3,text:'デモの町\n― エンジンの 動作確認用 ―'}],
  chests:[{id:'demo_c_town1',x:22,y:1,item:'ether',n:2}],
  npcs:[
    {id:'itemshop',sprite:'shop',x:4,y:6,dir:'down',talk:[{shop:'demo_items'}]},
    {id:'gearshop',sprite:'shop',x:20,y:6,dir:'down',talk:[{shop:'demo_gear'}]},
    {id:'gemshop',sprite:'girl',x:16,y:4,dir:'down',talk:[{shop:'demo_gems'}]},
    {id:'smith',sprite:'smith',x:8,y:8,dir:'down',talk:[{forge:'demo_smith'}]},
    {id:'elder',sprite:'elder',x:6,y:12,dir:'down',talk:'demo_elder'},
    {id:'guard',sprite:'guard',x:13,y:12,dir:'left',talk:'demo_spar'},
    {id:'walker',sprite:'villager',x:14,y:9,move:{type:'wander',radius:2},talk:[{say:'ぶらぶら 歩いているの。NPCは 歩き回ったり 巡回したりできるのよ。',who:'むらびと'}],
      variants:[{if:'demoBoss',talk:[{say:'洞窟の竜を 倒したんですって？ すごい！',who:'むらびと'}]}]},
    {id:'patrol',sprite:'boy',x:2,y:13,move:{type:'patrol',path:[[2,13],[9,13]]},talk:[{say:'ぼくは 決まった道を 見回りしてるんだ。',who:'こども'}]},
    {id:'engineer',sprite:'engineer',x:17,y:12,dir:'down',talk:'demo_airship'},
    {id:'stranger',sprite:'stranger',x:22,y:12,dir:'left',talk:'demo_meta'},
  ]};
D.maps.demo_inn={name:'宿屋',tileset:'town',music:'town',fill:'x',
  rows:[
"WWWvWWWWvWWW",
"WD________BW",
"W_________BW",
"W__ccc____tW",
"W__________W",
"W____rr____W",
"W____rr____W",
"WWWWW__WWWWW"],
  warps:[{x:5,y:7,w:2,to:'demo_town',tx:3,ty:5,dir:'down'}],
  saves:[{x:8,y:5}],
  npcs:[{id:'innkeeper',sprite:'inn',x:4,y:2,dir:'down',talk:[{inn:{price:10,save:true,who:'やどや'}}]}]};
D.maps.demo_world={name:'デモ大陸',tileset:'world',music:'field',bg:'field',save:true,
  rows:[
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~....TTTT.....^^^^^^^^^......~~~~~~~~",
"~~~....TTTTTT...^^^^C^^^^^^.....~~~~~~~~",
"~~~...TTTTTT....^^^:::^^^^^nnnn..~~~~~~~",
"~~...TTTTT......^^::..^^^^nnnnnn..~~~~~~",
"~~......::::::::::::...^^nnnnXnn..~~~~~~",
"~~.....:.........TTT.....nnnnnnn...~~~~~",
"~~....:....TTTT..TTTT.....nnnn.....~~~~~",
"~~...:....TTTTTT..TT...............~~~~~",
"~~.V:......TTTT.........HHH........~~~~~",
"~~..::::::::::::::::::..HHH...ss...~~~~~",
"~~~....TT.......~~~~~:.....sssss...~~~~~",
"~~~~..TTTT....~~~~~~~:~~...ssssss..~~~~~",
"~~~~~..TT....~~~~~~~~:~~~~..ssss..~~~~~~",
"~~~~~~......PP~~~~~~~~~~~~~~.....~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~...wwww...~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~..wwwwwwww..~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~..ww.TT.ww..~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~..wwwww...~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~.......~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"],
  zones:{rects:[
    {x:0,y:0,w:16,h:16,enc:'demo_plains'},
    {x:16,y:0,w:9,h:10,enc:'demo_north',bg:'forest'},
    {x:25,y:0,w:15,h:10,enc:'demo_snow',bg:'snow'},
    {x:16,y:10,w:24,h:6,enc:'demo_desert',bg:'desert'},
    {x:0,y:16,w:40,h:10,enc:'demo_island',bg:'swamp'}]},
  warps:[{x:3,y:10,to:'demo_town',tx:11,ty:13,dir:'up',sfx:null},{x:20,y:3,to:'demo_cave1',tx:10,ty:13,dir:'up',sfx:'stairs'}],
  triggers:[{x:29,y:6,on:'step',event:'demo_tower'}],
  chests:[{id:'demo_c_island',x:19,y:22,gem:'gem_counter'}],
};
D.maps.demo_cave1={name:'灰の洞窟 B1',tileset:'cave',music:'cave',bg:'cave',dark:.55,
  rows:[
"####################",
"#########s.#########",
"#######L....L#######",
"########....########",
"#########..#########",
"####.....#.......###",
"####.###.#.#####.###",
"####.#...#.#...#.###",
"###L.#.###.#.#.#.###",
"####.#.....#.#...###",
"####.#######.###L###",
"####.........#######",
"#########...########",
"##########.#########",
"##########X#########"],
  enc:{enc:'demo_cave'},
  warps:[{x:10,y:14,to:'demo_world',tx:20,ty:4,dir:'down',sfx:'stairs'},{x:9,y:1,to:'demo_cave2',tx:7,ty:10,dir:'up',stairs:true}],
  chests:[{id:'demo_c_cave1',x:6,y:7,equip:'poisonKnife'}],
  saves:[{x:4,y:11,heal:true}],
  onEnter:[{once:'demoCaveIntro',event:[{titleCard:'灰の洞窟',sub:'― デモ・ダンジョン ―',time:2.2}]}],
};
D.maps.demo_cave2={name:'灰の洞窟 B2',tileset:'dungeon',music:'dungeon',bg:'dungeon',
  rows:[
"################",
"#####......#####",
"####........####",
"####...**...####",
"####........####",
"######....######",
"###...........##",
"###.###..###..##",
"###.#~~==~~#..##",
"###.#~~==~~#..##",
"###...........##",
"######.S.#######",
"################"],
  enc:{enc:'demo_cave',rate:28},
  warps:[{x:7,y:11,to:'demo_cave1',tx:9,ty:2,dir:'down',stairs:true}],
  triggers:[{x:6,y:5,w:4,on:'step',if:'!demoBoss',event:'demo_boss'}],
  chests:[{id:'demo_c_cave2',x:13,y:10,item:'scale',if:'demoBoss'}],
  npcs:[
    {id:'boss',sprite:'demo_wyrm_field',x:7,y:1,if:'!demoBoss',noTurn:true,static:true,talk:'demo_boss'},
    {id:'crystal',sprite:'demo_crystal',x:7,y:2,if:'demoBoss',noTurn:true,talk:'demo_crystal'},
  ]};
D.maps.demo_world2={name:'裏の世界',tileset:'world2',music:'otherworld',bg:'otherworld',save:true,
  rows:[
"~~~~~~~~~~~~~~~~~~~~",
"~~..TTT.....^^^^..~~",
"~~.TTTTT...^^^^^^.~~",
"~~..TTT.....^^^^..~~",
"~~......::::......~~",
"~~.....:....:.....~~",
"~~....X.....:.....~~",
"~~..........:..ww.~~",
"~~...sss....:.www.~~",
"~~..sssss...:..ww.~~",
"~~...sss....:.....~~",
"~~................~~",
"~~~~~~~~~~~~~~~~~~~~"],
  zones:{rows:[
"aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb",
"aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb","aaaaaaaaaabbbbbbbbbb"],
    key:{a:{enc:'demo_world2'},b:{enc:'demo_world2',rate:12,bg:'void'}}},
  triggers:[{x:6,y:6,on:'step',event:[{flash:'#c080ff',time:.4},{warp:'demo_world',x:29,y:7,dir:'down'}]}],
};

/* ================= events ================= */
Object.assign(D.events,{
  demo_intro:[
    {titleCard:'デモ・コンテンツ',sub:'ENGINE TEST PACK',time:2.5},
    {say:'ここは エンジンの 動作確認用の 小さな世界です。',box:true},
    {say:'町の人に 話しかけて、買い物・装備・ジェム・ジョブ・鍛冶・戦闘を ためしてみよう。'},
    {note:'長老（町の南）に 話しかけよう',id:'n_start'},
  ],
  demo_elder:[
    {if:{not:{inRoster:'shio'}},then:[
      {face:'self',dir:'player'},
      {emote:'self',icon:'!'},
      {say:'よく来たね。この町は エンジンの テスト用じゃ。',who:'長老'},
      {say:'わしの孫娘を 連れていってくれんか。',who:'長老'},
      {join:'shio'},
      {note:'長老に話しかけよう',id:'n_start',done:true,toast:false},
      {note:'長老に話すと ベルを外したり 戻したりできる',id:'n_join'},
    ],else:[
      {choice:'なにか 用かの？',who:'長老',options:[
        {text:'ベルを 一時離脱させる',if:{inParty:'bell'},do:[{say:'ベルは 用事で 町に残るそうじゃ。装備は 置いていくとさ。',who:'長老'},{leave:'bell'}]},
        {text:'ベルを 呼びもどす',if:{not:{inRoster:'bell'}},do:[{join:'bell'},{say:'ただいま！ 装備は 付け直してね。',who:'@bell'}]},
        {text:'なまえを かえる',do:[{nameEntry:'al',max:6},{say:'{name:al}…… よい名じゃ。',who:'長老'}]},
        'やめる'],cancel:3},
    ]},
  ],
  demo_spar:[
    {choice:'練習試合を するか？ 3ターン 耐えきれば 合格だ。',who:'えいへい',options:['する','しない'],cancel:1,then:[[
      {battle:'g_dummy',loseOk:true,endOn:{turns:3},
        events:[{when:{start:true},do:[{say:'さあ、かかってこい！',who:'えいへい'}]},{when:{turn:2},do:[{say:'あと すこしだ！',who:'えいへい'}]}],
        end:[{say:'そこまで！ いい動きだった。',who:'えいへい'},{gold:50}],
        lose:[{say:'まだまだ だな。',who:'えいへい'},{heal:'all'}]},
    ],[{say:'気が向いたら 声をかけてくれ。',who:'えいへい'}]]},
  ],
  demo_airship:[
    {if:'demoAirship',then:[{say:'飛空艇は 町の外の 道に とめてあるよ。草原に 着陸できるよ。',who:'ぎし'}],else:[
      {say:'デモ用の 飛空艇を 貸してあげよう！ 町を出たところの 道に とめておいたよ。',who:'ぎし'},
      {vehicle:'airship',map:'demo_world',x:8,y:11},{set:'demoAirship'},{sfx:'airship'},
      {say:'船は 南の 桟橋に あるよ。',who:'ぎし'}]},
  ],
  demo_tower:[
    {choice:'ふしぎな塔だ。別の世界へ 行きますか？',options:['行く','やめる'],cancel:1,then:[[
      {flash:'#c080ff',time:.5},{glitch:.6,power:.8},{warp:'demo_world2',x:6,y:7,dir:'down'},{titleCard:'裏の世界',time:2}],[]]},
  ],
  demo_boss:[
    {emote:'player',icon:'!'},
    {camera:[7,3],time:.8},
    {say:'……グルルル……',who:'灰燼竜'},
    {shake:.6,power:6},
    {camera:'player',time:.6},
    {say:'待て！ 加勢するぞ！',who:'えいへい',face:'guard'},
    {battle:'g_boss',guests:['guest_knight'],
      events:[
        {when:{start:true},do:[{say:'「小さき者よ… その熱、いただこうか！」',who:'灰燼竜'}]},
        {when:{enemyHpBelow:75},do:[{say:'ぐっ…… やるではないか。',who:'灰燼竜'}]},
        {when:{turn:4},do:[{say:'いまだ、一気に 攻めろ！',who:'えいへい'}]}],
      win:[{set:'demoBoss'},{say:'灰燼竜は 静かに 眠りについた……'},{give:'gem_flare'},{note:'竜を倒した！ 結晶に さわると エンディング',id:'n_boss'}]},
  ],
  demo_crystal:[
    {choice:'結晶が あおく 輝いている。エンディングを 見ますか？',options:['見る','まだ'],cancel:1,then:[[{ending:'demo_end'}],[]]},
  ],
  demo_meta:[
    {choice:'……なにを 見たい？',who:'？？？',options:['時間と記録','にせタイトル','にせゲームオーバー','にせクレジット','グリッチ','セーブ画面の改ざん','リセット','やめる'],cancel:7,then:[
      [{say:'いまは {date} {time}…… {daypart}だね。',who:'？？？'},{say:'きみは {saves}回 記録した。最後の記録は {lastSave}（{lastPlace}）。',who:'？？？'},
       {if:{hour:[0,5]},then:[{say:'こんな時間まで 起きているの？',who:'？？？'}]}],
      [{fakeTitle:{title:'？？？？？',subtitle:'THE END?'}},{say:'……なんてね。まだ 続いているよ。',who:'？？？'}],
      [{fakeGameOver:{text:'全滅してしまった…',sub:'――本当に？'}},{say:'おどろいた？',who:'？？？'}],
      [{credits:'demo_fake'},{say:'クレジットは まだ早いよ。',who:'？？？'}],
      [{glitch:1.2,power:1.2},{shake:.5,power:8},{say:'い　ま　の　は　な　に　？',who:'？？？'}],
      [{saveOverride:{slot:3,text:'？？？？？？  Lv ??  どこでもない場所',color:'#ff8090'}},{say:'セーブ画面を のぞいてごらん。',who:'？？？'},{saveMenu:true},{saveOverride:{slot:3,clear:true}}],
      [{fakeReset:{lines:['ERROR 0x00DEAD','memory check ...... OK','REBOOT'],title:true}},{say:'おかえり。',who:'？？？'}],
      []]},
  ],
});
D.credits.demo_fake={fake:true,speed:60,lines:[{text:'STAFF',size:24,color:'#ffe890'},'','ENGINE ........ ????','CONTENT ....... ????','','THANK YOU FOR PLAYING?']};
D.credits.demo_end={speed:40,end:'おしまい',lines:[{text:'DEMO CLEAR',size:28,color:'#ffe890'},'','デモを 最後まで 遊んでくれて','ありがとう！',{party:true},'','プレイ時間 {playtime}','','― ENGINE DEMO ―']};
})();
