/* data/main/db_chars.js — party characters (SYSTEMS.md §3.2). Growth follows rules.charStat (config.js):
   HP = base + growth*L + 0.5L², MP = base + growth*L, other stats base + growth*(L-1).
   Join levels (design): ミルカ・ホネスト = 主人公+2, パティ 12, リゼット 20, ラフ 25, カイト 主人公+1 — pass `lv` to {join}. */
(()=>{
const D=GAME.def;
const st=(hp,hg,mp,mg,s,m,v,sp,a,l)=>({base:{hp,mp,str:s[0],mag:m[0],vit:v[0],spr:sp[0],agi:a[0],luck:l[0]},growth:{hp:hg,mp:mg,str:s[1],mag:m[1],vit:v[1],spr:sp[1],agi:a[1],luck:l[1]}});
Object.assign(D.chars,{
  shiori:{name:'シオリ',sprite:'shiori',job:'extra',lv:1,row:'front',...st(40,22,10,4,[10,.9],[8,.8],[9,.8],[8,.8],[10,.8],[10,.6]),
    commands:['shiori'],equip:{weapon:'w_nameless',head:'h_soldier_cap',body:'b_soldier_vest'},equipAlways:[]},
  milka:{name:'ミルカ',sprite:'mirka',job:'maou',lv:3,row:'back',...st(36,20,20,6,[9,.8],[13,1.1],[8,.7],[11,.9],[9,.7],[8,.5]),
    learned:['ab_takawarai','cmd_akuyaku'],equip:{weapon:'w_branch_rod',body:'b_novice_robe'}},
  honest:{name:'ホネスト',sprite:'honest',job:'butler',lv:3,row:'front',...st(38,21,12,4,[8,.7],[9,.8],[9,.8],[9,.8],[13,1],[10,.6]),
    learned:['ab_ocha','cmd_omotenashi'],equip:{weapon:'w_fruit_knife',body:'b_tailcoat'}},
  patty:{name:'パティ',sprite:'patty',job:'reporter',lv:12,row:'back',...st(34,19,16,5,[8,.7],[11,.9],[7,.7],[9,.8],[12,1],[14,.9]),
    learned:['ab_scoop','cmd_shuzai'],equip:{weapon:'w_dip_pen',head:'h_deerstalker',body:'b_reporter_coat'}},
  lisette:{name:'リゼット',sprite:'lisette',job:'princess',lv:20,row:'front',...st(46,24,10,3.5,[12,1],[7,.6],[12,1],[10,.8],[9,.7],[9,.5]),
    learned:['ab_oumei','cmd_oumei'],equip:{weapon:'w_royal_spear',head:'h_tiara',body:'b_royal_light'}},
  rough:{name:'ラフ',sprite:'rough',job:'draft',lv:25,row:'back',...st(38,21,16,5,[10,.85],[10,.85],[10,.85],[10,.85],[10,.85],[10,.85]),
    learned:['cmd_tsugihagi'],equip:{weapon:'w_big_pencil',body:'b_draft_parka'}},
  kaito:{name:'カイト',sprite:'kaito',job:'loopbrave',lv:37,row:'front',...st(48,25,14,5,[13,1.05],[11,.9],[11,.95],[10,.85],[12,.95],[12,.7]),
    learned:['ab_jakuten','cmd_shuukai'],equip:{weapon:'w_crown_brave'}},
  // prologue "final battle" party (scripted, level 99)
  leon:{name:'レオン',sprite:'kaito_lv99',job:'loopbrave',lv:99,row:'front',...st(48,25,14,5,[13,1.05],[11,.9],[11,.95],[10,.85],[12,.95],[12,.7]),
    learned:['ab_jakuten','ab_seiken','cmd_shuukai'],equip:{weapon:'w_crown_brave'}},
  lisette_p:{name:'リゼット',sprite:'lisette_lv99',job:'princess',lv:99,row:'front',...st(46,24,10,3.5,[12,1],[7,.6],[12,1],[10,.8],[9,.7],[9,.5]),
    learned:['ab_oumei','ab_seisou','cmd_oumei'],equip:{weapon:'w_royal_spear',head:'h_tiara',body:'b_royal_light'}},
  garon_p:{name:'ガロン',sprite:'garon',job:'swordsman',lv:99,row:'front',...st(50,26,8,3,[14,1.1],[6,.5],[13,1],[8,.7],[9,.7],[8,.5]),
    learned:['ab_konshin','ab_issen','cmd_kenki'],equip:{weapon:'w_iron_lump',head:'h_knight_helm',body:'b_knight_armor'}},
});
})();
