/* data/main/db_shops.js — shops per location and chapter (WORLD.md §4, SYSTEMS.md §10/§11/§14).
   Stock grows with var `chapter` (set by {chapter:N}) and story flags. Flag names used here (set them in chapter events):
   f_c2_patty_joined (日報社: 取の動石), f_c3_gougai (王都 3章後半の追加品), f_c4_dahlia_branch (ボツ村の宿). */
(()=>{
const D=GAME.def;
const ch=n=>({var:'chapter',gte:n});
const COMMON_ITEMS=['i_bread','i_ink','i_bell','i_antidote','i_eyedrop','i_candy','i_salt','i_smoke','i_picnic','i_plane','whet1'];
Object.assign(D.shops,{
  /* ヤラレ村 */
  shop_yarare_gear:{name:'衣装と小道具',who:'ゴブリンの店員',greet:'いらっしゃい！ 舞台衣装から 本物まで そろってるよ！',
    stock:['w_copper_sword','w_wood_great','w_fruit_knife','w_dagger','w_oak_staff','w_branch_rod','w_tinder_rod','w_icicle_rod','w_paper_plane',
      's_potlid','s_wood_shield','h_wool_hat','h_leather_helm','b_practice','b_leather_armor','b_novice_robe','a_leather_band']},
  shop_yarare_items:{name:'楽屋売店',who:'スライムの店員',greet:'ぷるぷる。楽屋売店だよ！',stock:[...COMMON_ITEMS]},
  shop_yarare_gems:{name:'石屋のコボルト',who:'コボルト',greet:'綴石、見ていくワン？',stock:['g_fire','g_ice','g_heal','g_steal']},
  shop_demon_ch6:{name:'劇団員の売店',who:'劇団員',greet:'最後の公演の準備は 万全に！',
    stock:['w_musubi_sword','w_finale_great','w_tsukikage','w_kanna_hammer','w_meteor_bow','w_blank_staff','w_oni_hand','w_opening_bell','w_windmill','w_thousand_whip',
      's_mirror_shield','s_yohaku_buckler','h_musubi_helm','h_yohaku_hat','b_musubi_armor','b_yohaku_robe','a_yohaku_charm','a_life_bell',
      'i_melon','i_ink2','i_bell2','i_poultice','whet2','whet3','i_gempowder']},
  /* ミトラ村 */
  shop_mitra_gear:{name:'ミトラ村の武具屋',who:'武具屋',greet:'村の自警団御用達だよ。',
    stock:['w_iron_sword','w_wood_spear','w_hatchet','w_boomerang','w_prayer_staff','s_buckler','s_bronze_shield','h_flower_pin','h_iron_helm',
      'b_travel_clothes','b_chainmail','a_power_charm','a_magic_charm','a_poison_bell']},
  shop_mitra_items:{name:'ミトラ村の道具屋',who:'道具屋',greet:'旅の支度は ここでどうぞ。',stock:[...COMMON_ITEMS],stockIf:[{if:ch(2),add:['i_bread2','i_clay','i_charm','i_bandage']},{if:ch(4),add:['i_melon','i_ink2']}]},
  shop_mitra_gems:{name:'行商人の綴石屋',who:'行商人',greet:'東の鉱山から 仕入れた石だよ。',stock:['g_bolt','g_guard','g_pray','g_hp','g_sneak','g_call']},
  /* 王都 */
  shop_cap_gear:{name:'グランデ武具店',who:'武具屋',greet:'王都一の品ぞろえだ。',
    stock:['w_knight_sword','w_steel_great','w_iron_spear','w_hammer','w_short_bow','w_hunter_bow','w_cloth_gauntlet','w_iron_fist','w_tamer_whip','w_pencil','w_dip_pen',
      's_leather_buckler','s_turtle_shield','h_feather_hat','h_knight_helm','h_witch_hat','b_knight_armor','b_sage_robe','b_fighter_gi','w_rod_bolt'],
    stockIf:[{if:'f_c3_gougai',add:['w_silver_sword','w_iron_lump','w_kagenui_knife','w_knight_spear','w_mist_bow','w_tiger_claw','w_lullaby_harp','w_shuriken_mark','w_red_pen',
      'w_fountain_pen','w_director_whip','s_knight_shield','s_silver_tray','h_guard_helm','h_silk_hat','b_mirage_robe','b_silver_armor','w_court_rod']}]},
  shop_cap_props:{name:'王立大劇場の小道具屋',who:'小道具係',greet:'舞台の小道具、本物と同じ切れ味ですよ。',stock:['w_stage_flame','w_wood_flute','w_lute','b_band_costume']},
  shop_cap_marche:{name:'道具屋マルシェ',who:'マルシェの店員',greet:'いらっしゃいませ！',
    stock:['i_bread','i_bread2','i_ink','i_bell','i_antidote','i_eyedrop','i_candy','i_salt','i_clay','i_smoke','i_firework','i_daifuku','i_raiokoshi','i_charm','i_bandage','i_cracker','i_picnic','i_plane','whet1'],
    stockIf:[{if:'f_c3_gougai',add:['i_poultice','i_openbell','i_mirror','i_shuriken','whet2']},{if:ch(4),add:['i_melon','i_ink2','i_gempowder']},{if:ch(5),add:['i_bell2','i_dart','whet3']}]},
  shop_cap_bakery:{name:'ミーナのパン屋',who:'ミーナ',greet:'焼きたてですよ！',stock:[{id:'i_bread',price:15},{id:'i_bread2',price:120}],stockIf:[{if:ch(4),add:['i_melon']}]},
  shop_cap_goods:{name:'王都小物店',who:'小物屋',greet:'旅の小物なら おまかせを。',stock:['a_swift_shoes','a_night_glasses','a_candy_case','a_alarm_clock'],stockIf:[{if:'f_c3_gougai',add:['a_guard_brooch','a_barrier_brooch']}]},
  shop_cap_black:{name:'闇市',who:'怪しい男',greet:'……見るだけなら タダだぜ。',stock:['w_thief_knife','g_poison','g_throw','g_rob','g_chaos']},
  shop_cap_loupe:{name:'綴石屋ルーペ',who:'ルーペの店主',greet:'綴石は 言葉の結晶さ。',stock:['g_water','g_wind','g_mix','g_all','g_mp','g_str','g_mag','g_first'],
    stockIf:[{if:'f_c3_gougai',add:['g_light','g_time','g_drain','g_counter','g_save','g_agi','g_luck','g_train','g_learn','g_nerve']}]},
  shop_cap_nippo:{name:'グランデ日報社',who:'編集長',greet:'取材の道具なら うちだ！',stock:[{id:'g_scoop',if:'f_c2_patty_joined'}]},
  shop_endroll:{name:'ねむり亭 最終店舗',who:'ダリア',greet:'世界の危機割だよ！',stock:['i_bread','i_bread2','i_melon','i_ink','i_ink2','i_bell','i_bell2','i_poultice','i_gempowder']},
  /* カンナの里 */
  shop_kanna:{name:'カンナの里の店',who:'ドワーフの店員',greet:'推敲師の里へ ようこそだべ。',
    stock:['w_suikou_hammer','w_ink_rod','g_earth','g_element','g_pickup','whet1'],
    stockIf:[{if:ch(5),add:['w_musubi_sword','w_finale_great','w_tsukikage','w_kanna_hammer','w_meteor_bow','w_blank_staff','w_oni_hand','w_opening_bell','w_windmill','w_thousand_whip',
      's_mirror_shield','s_yohaku_buckler','h_musubi_helm','h_yohaku_hat','b_musubi_armor','b_yohaku_robe','a_yohaku_charm','a_life_bell','i_melon','i_ink2','i_bell2','i_poultice','whet2','whet3','i_gempowder']}]},
  shop_kanna_gems:{name:'石屋',who:'ルビ',greet:'鉱山で掘った石、見ていって！',stock:['g_earth','g_element','g_pickup','g_fire','g_ice','g_bolt']},
  /* ボツ村（仮） */
  shop_botsu:{name:'店（仮）',who:'店員（仮）',greet:'いらっしゃいませ（仮）。',
    stock:['w_grid_sword','w_quick_knife','w_bolt_spear','w_dragon_bow','w_cathedral_staff','w_hakkei_glove','w_trumpet','w_chakram','w_drafting_pen','w_bolt_whip',
      's_royal_shield','s_grid_buckler','h_grid_helm','h_star_crown','b_shadow_garb','b_grid_armor','a_star_pierce','a_grid_ring','g_dark','g_chase',
      'i_melon_k','i_ink2','i_bell','i_poultice','i_gempowder','whet2']},
  shop_casino:{name:'ボツカジノ景品所',who:'ボツ商人',greet:'当店のスロットは イカサマ禁止です。',sell:false,
    stock:[{id:'i_gempowder',price:10000},{id:'i_jpbook',price:60000},{id:'i_fruit_str',price:160000},{id:'w_kari_rod',price:400000},{id:'a_lucky_dice',price:1000000}]},
});
})();
