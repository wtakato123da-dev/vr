# data/main — main content pack (database + maps)

Load order is in `data/manifest.js` (pack `main`, the default; the demo stays available with `?pack=demo`):
config → art & music (artist) → database (`db_*.js`) → tilesets → maps (`maps_*.js`) → `events_stub.js` → chapter files `ch0.js … ch6.js`, `epilogue.js`.

| file | contents |
|---|---|
| `config.js` | game config (title, 綴石 / 稽古点 / L names, start), formula overrides (SYSTEMS.md §2–3 incl. HP growth, mastery bonuses, extra-role inheritance), statuses, elements (`ink` = 墨), equipment categories, base commands, music fallbacks |
| `db_skills.js` | spells §8, summons §9, all role techniques, mixing recipes §14.3 (skills with an `items` cost), enemy & boss techniques |
| `db_jobs.js` | 22 roles (15 general + 7 personal), commands, abilities with JP costs, mastery bonuses |
| `db_items.js` | consumables, materials, key items, ~190 pieces of equipment (sockets/links/traits/forge costs) |
| `db_gems.js` | 54 綴石, 推敲 stations, 銘入れ imbues (weapon + armour versions), 秘伝推敲 recipes |
| `db_chars.js` | party characters + prologue Lv99 party |
| `db_enemies.js` | 63 enemies (+ white ch6 clones `eNN_w`), bosses, groups (`gb_<boss>` for bosses), encounter tables `enc_*` |
| `db_shops.js` | shops (stock grows with var `chapter` and flags) |
| `tilesets.js` | `ts_*` / `tsw_*` tilesets (they adopt the artist's sets from `art_tiles.js` when present), placeholder sprites, sprite aliases |
| `maps_*.js` | GENERATED map layouts (see below). Edit layout by hand only if you must — prefer `GAME.patchMap` |
| `events_stub.js` | every event id referenced by the maps, as an empty stub (NPC stubs say "……") |
| `ch*.js`, `epilogue.js` | chapter builders' files (currently empty shells) |

## How a chapter file adds content (never edit the map files)
```js
(()=>{const D=GAME.def;
// 1. replace stub events (ids are listed in events_stub.js and the table below)
D.events.ev_c1_yarare_arrive=[{say:'…'},{set:'f_c1_yarare'}];
D.events.ev_yarare_dossun=[{say:'…',who:'ドッスン'}];          // NPC talk slot (ev_<map>_<npcId>)
// 2. per-chapter NPC variants / new NPCs / triggers without touching the map file
GAME.patchMap('yarare',{
  variants:{dossun:[{if:{var:'chapter',gte:2},talk:'ev_yarare_dossun_c2'}]},   // appended to the NPC's variants
  npcs:[{id:'c5_pururu_cape',sprite:'pururu_cape',x:10,y:12,if:{var:'chapter',eq:5},talk:'ev_c5_pururu'}],
  triggers:[{id:'c3_rumor',x:14,y:20,w:4,on:'step',if:'!f_c3_rumor',event:'ev_c3_rumor'}],
  npc:{thomas:{x:12,y:13}},                 // merge fields into an existing NPC
  remove:{npcs:['goblin_kid']},             // drop slots you do not need
  set:{tint:'#ffffff30',musicIf:[{if:{var:'chapter',eq:6},music:'bgm42'}]},   // white (ch6) towns: tint + music
});
})();
```
Patches are applied once at boot (before validation), in file order. `D.events[id]=…` in a chapter file simply overrides the stub.

## Conventions
* **Flags**: `f_p_*` prologue, `f_c1_*` … `f_c6_*`, `f_ep_*` epilogue (design convention). Map gating already uses e.g. `f_p_costume f_p_practice f_p_boss f_p_edict f_p_done f_c1_yarare f_c1_bridge f_c1_gama f_c1_checkpoint f_c1_mitra f_c1_hunters f_c2_patty f_c2_patty_joined f_c2_sewer_open f_c2_sewer_back f_c2_ratking f_c2_gate_ok f_c2_naraku_ok f_c2_stage_open f_c2_execution f_c2_festival f_c3_jail f_c3_b1_open f_c3_drain f_c3_lisette f_c3_lisette_shiori f_c3_index f_c3_bookend f_c3_gougai f_c3_garon f_c3_conqueror f_c3_king_awake f_c3_valerius_fled f_c4_debug_key f_c4_patty f_c4_honest f_c4_lisette f_c4_confession f_c4_legion f_c4_dahlia_branch f_c5_tower_door f_c5_curtain f_c5_flipped f_c5_lisette f_c5_kaito f_c6_title f_c6_kaito f_c6_spoiler f_c6_final f_c6_milka_stage f_c6_tsuzuki_ok f_x02 f_x03 f_x04 f_anne_kanna`. Set them in your events; grep the maps for the exact gate.
* **Chapter number**: var `chapter` (`{chapter:N,title:…}`), 0 = prologue. Shops, chests and NPC slots read it.
* **Event ids**: `ev_<map>_<npcId>` = NPC talk, `ev_<map>_<triggerId>` = trigger, `ev_c<N>_*` / `ev_p_*` = story beats placed on the map, `ev_scene_<map>` = onEnter of scene maps, `ev_inn_<map>` = inn (already a working `{inn}` with the design price; override for 宿帳税 etc.), `ev_locked_door` shared.
* **Chapter files**: put each chapter's events in `ch0.js` (prologue) … `ch6.js`, `epilogue.js`; shared helpers in the earliest file that needs them.
* **Battles**: bosses `gb_b02 … gb_b17c`, `gb_x01…x04` (boss, no flee, music/bg set); mechanics like the 観客メーター, ロード, 栞粉砕カウント are left to battle `events` in the chapter file (the AI in `db_enemies.js` is a playable baseline). Encounter tables: `enc_f1…f8`, `enc_w5`, `enc_d1…d8`, `enc_o1…o3`, white revisits `enc_d*_w`.
* **Roles**: unlock with `{unlockJob:[…]}`; ids `swordsman guardian priest curser thief` (第一幕) `monk hunter bard alchemist` (第二幕) `timereader director shadow` (第三幕) `gambler editor` (第四幕) `brave` (終幕). Personal: `extra maou butler reporter princess draft loopbrave`.
* **Characters**: `shiori milka honest patty lisette rough kaito`; prologue party `leon lisette_p garon_p` (config.startParty). Join with `{join:'milka',lv:…}`.
* **Vehicles**: `boat` = 渡し亀オカメさん (sprite `okame`), `airship` = ノクターン号. Place them with `{vehicle:…}`.
* **Sprites/music**: ids from ASSET_IDS.md; `D.aliases` (config.js / tilesets.js) supplies a fallback while an id is missing. `GAMEDEBUG.assetReport()` lists what is still on a fallback.
* World map variants: `world_main` (normal), `world_main_c5` (W5 white band, ch5), `world_white` (ch6, F8 everywhere), `world_recolor` (epilogue), `world_other` (没界). Warp the player to the variant at chapter start; all location entrances exist on every variant.

## Map ids, sizes and NPC slots
| map | name | size | NPC slots (`id` role) |
|---|---|---|---|
| `world_main` | 千頁世界ミルフォリア | 64x48 |  |
| `world_main_c5` | 千頁世界ミルフォリア | 64x48 |  |
| `world_white` | 白紙の平原 | 64x48 |  |
| `world_recolor` | 千頁世界ミルフォリア | 64x48 |  |
| `world_other` | 没界 | 40x30 |  |
| `demon_gate` | 魔王城 正門 | 20x15 | `gate_goblin` 見送りの劇団員 |
| `demon_1f` | 魔王城 大劇場ホール | 36x28 | `goblin1` ゴブリン劇団員, `slime1` スライム劇団員, `skeleton1` ガイコツ劇団員, `ticket` （第6章）売店の劇団員, `honest_desk` ホネスト（執務机） |
| `demon_2f` | 魔王城 楽屋棟 | 28x20 | `pokko` ポッコ（廊下）, `orc1` オーク劇団員, `bat1` コウモリ劇団員, `mummy1` ミイラ劇団員, `milka_room` ミルカ（楽屋） |
| `demon_3f` | 魔王城 栞の回廊 | 20x30 | `origin_shiori` 原栞（台座） |
| `demon_4f` | 魔王城 玉座の舞台 | 32x20 | `maou_stage` 玉座の鎧（演出）, `milka_alone` ミルカ（第6章 一人芝居） |
| `demon_b1` | 魔王城 舞台裏・奈落 | 30x26 | `mannequin` 兵士Aの衣装（マネキン）, `dummy_goblin` 稽古相手のゴブリン, `pokko_b1` ポッコ（稽古場）, `prop_bigstatue` ハリボテ大魔像（演出） |
| `boot_logo` | GRANDE SOFT | 16x14 |  |
| `title_fake` | タイトル | 16x14 |  |
| `opening_crawl` | オープニング | 16x14 |  |
| `staffroll_fake` | スタッフロール | 16x14 |  |
| `crash` | ― | 16x14 |  |
| `void_wake` | 暗闇 | 16x14 |  |
| `black_resume` | 暗転 | 16x14 |  |
| `fake_ending` | エンディング | 16x14 |  |
| `title_fake_2` | タイトル | 16x14 |  |
| `end_card` | おわり | 16x14 |  |
| `save_prompt` | 最後の栞 | 16x14 |  |
| `title_true` | タイトル | 16x14 |  |
| `yarare` | ヤラレ村 | 32x28 | `dossun` 組合長ドッスン, `thomas` トマス爺さん（栞の前）, `goblin_kid` ゴブリンの子, `zombie_client` 洗濯屋の客（ゾンビ）, `pururu` プルル, `orc_walker` オークの村人, `mummy_walker` ミイラの村人, `bat_kid` コウモリの子 |
| `yarare_union` | やられ役組合本部 | 16x11 | `clerk` 組合の受付ゴブリン, `member1` 組合員（オーク）, `member2` 組合員（ミイラ） |
| `yarare_school` | 役者学校 | 14x11 | `hotai` ホータイ先生, `student1` 生徒ゴブリン, `student2` 生徒スライム |
| `yarare_laundry` | スライム洗濯屋 | 14x10 | `surako` スラ子（店主） |
| `yarare_longhouse` | ゴブリン長屋 | 18x9 | `pokko` ポッコ, `goblin_mom` ゴブリンのおかみさん |
| `yarare_forge` | カナヅチの推敲屋 | 10x8 | `kanazuchi` カナヅチ（推敲師） |
| `yarare_shop` | 楽屋売店 | 16x9 | `gear` 衣装と小道具の店員, `items` 楽屋売店の店員, `gems` 石屋のコボルト |
| `yarare_inn` | 楽屋宿 | 12x9 | `innkeeper` 楽屋宿の主人 |
| `gakuya_b1` | 楽屋洞 B1 衣装部屋 | 24x20 | `guard_slime` 栞を守る村人 |
| `gakuya_b2` | 楽屋洞 B2 奈落の楽団跡 | 28x22 |  |
| `gakuya_core` | 楽屋洞 最奥 役碑の間 | 12x12 | `stele` 役碑（第一幕の役札）, `gama_boss` ガマ親分（座布団） |
| `checkpoint` | 北の関所 | 16x12 | `soldier1` 関所の王国兵, `soldier2` 関所の王国兵, `captain` 関所の隊長 |
| `mitra` | ミトラ村 | 30x24 | `pepo` カボチャ農家ペポ, `popo` カボチャ農家ポポ, `papa` カボチャ農家パパ, `thomas` トマス爺さん, `merchant` 行商人の綴石屋, `villager1` 村の女性, `kid1` 村の子供 |
| `mitra_inn` | ねむり亭1号店 | 14x10 | `dahlia` ダリア（ねむり亭）, `guest` 宿の客 |
| `mitra_shop` | ミトラ村の道具と武具 | 14x8 | `items` 道具屋, `gear` 武具屋 |
| `mitra_smith` | ミトラ村の鍛冶屋 | 10x8 | `smith` 鍛冶屋のおじさん |
| `mitra_church` | ミトラ村 栞堂 | 12x10 | `priest` 神父 |
| `mitra_chief` | 村長の家 | 12x8 | `johan` 村長ヨハン |
| `mitra_timo` | ティモの家 | 10x8 | `timo` ティモ |
| `ferry_n` | 大河の渡し場（北） | 12x10 | `okame` 渡し亀オカメさん, `teahouse` 茶屋のおばあさん |
| `ferry_s` | 大河の渡し場（南） | 12x10 | `okame` 渡し亀オカメさん, `teahouse` 茶屋のおばあさん |
| `sandbar` | 大河の中州 | 10x8 |  |
| `shoal_island` | 浅瀬の小島 | 10x8 | `mermaid` 人魚（マリナの歌） |
| `wind_hill` | 風見の丘 | 12x10 | `weathercock` 風見鶏（クイズ） |
| `mist_shoal` | 霧の浅瀬 | 12x10 |  |
| `capital` | 王都グランデリア | 40x32 | `laundry` 洗濯屋のおかみ, `fruit` 果物屋, `fish` 魚屋, `priest` 大栞堂の神官, `thomas` トマス爺さん, `valerius` ヴァレリウス（演説）, `noble_lady` 貴族の老婦人, `senator` 元老会の若い議員, `gordon` 王国公報の記者ゴードン, `sailor` 船乗り, `bertrand` ベルトラン（正門）, `gate_guard` 正門の衛兵, `patrol` 巡回の兵士, `kid` 王都の子供, `citizen1` 王都の男, `citizen2` 王都の女, `mina_front` ミーナ（朝の試食） |
| `cap_senate` | 元老会議事堂 | 16x10 | `senator_a` 議員, `senator_b` 議員 |
| `cap_senate_2f` | 元老会議事堂 2F | 16x8 |  |
| `valerius_manor` | ヴァレリウス邸 | 18x12 | `maid` ヴァレリウス家の侍女 |
| `valerius_manor_2f` | ヴァレリウス邸 2F | 18x10 | `valerius_2f` ヴァレリウス |
| `cap_tailor` | 高級服飾店 | 10x8 | `tailor` 服飾店の店主 |
| `theater_hall` | 王立大劇場 客席 | 24x16 | `props` 小道具屋, `manager` 劇場支配人, `dominic` ドミニク（稽古中）, `pokko_audition` ポッコ（オーディション） |
| `theater_stage` | 王立大劇場 舞台 | 24x14 |  |
| `theater_naraku` | 王立大劇場 奈落 | 18x14 | `yakufuda2` 第二幕の役札 |
| `cap_church` | 大栞堂 | 16x12 | `priest_in` 大栞堂の神官（中） |
| `cap_marche` | 道具屋マルシェ | 14x8 | `clerk` マルシェの店員 |
| `cap_bakery` | ミーナのパン屋 | 10x8 | `mina` ミーナ（パン屋） |
| `cap_goods` | 王都小物店 | 10x8 | `clerk` 小物屋 |
| `cap_anne` | アン工房 | 12x9 | `anne` アン（推敲師・強化+3） |
| `cap_loupe` | 綴石屋ルーペ | 10x8 | `loupe` 石屋ルーペの店主 |
| `cap_gear` | グランデ武具店 | 14x8 | `clerk` 武具屋 |
| `cap_nippo` | グランデ日報社 | 14x10 | `editor` 日報社の編集長, `counter` 日報社の受付 |
| `cap_nippo_2f` | グランデ日報社 2F（印刷所） | 14x8 | `printer` 印刷工 |
| `cap_inn` | ねむり亭 王都店 | 14x10 | `dahlia` ダリア（王都店） |
| `cap_inn_cellar` | ねむり亭 地下 | 10x7 |  |
| `cap_black` | 闇市 | 10x8 | `dealer` 闇市の男 |
| `cap_lodging` | ティモの下宿 | 10x8 | `landlady` 下宿のおばさん, `timo_c` ティモ（王都） |
| `cap_anchor` | 酒場「錨亭」 | 14x9 | `master` 錨亭のマスター |
| `cap_ice` | 氷屋 | 10x8 | `ice_granny` 氷屋のおばあさん（ユキメクエスト） |
| `cap_warehouse` | 倉庫 | 14x8 |  |
| `castle_b1` | グランデ城 地下牢 | 30x24 | `cell_door` 牢の扉（イベントで remove）, `drain_grate` 排水溝の格子, `jailer` 看守, `cell_prisoner` 反省文を書く囚人, `bertrand_cell` ベルトラン（囚人服） |
| `castle_1f` | グランデ城 1F | 40x30 | `nyankov` ニャンコフ卿（玉座）, `chef` 料理長, `guard_p1` 巡回の近衛兵（見つかると戦闘）, `guard_p2` 巡回の近衛兵, `guard_gate` 城門の近衛兵, `king_c6` 国王（第6章）, `thomas_c6` トマス（第6章） |
| `castle_2f` | グランデ城 2F | 32x24 | `lisette_lib` リゼット（軟禁中） |
| `castle_3f` | グランデ城 3F | 32x24 | `garon_boss` ガロン（詰所）, `king_room` 国王（私室・園芸） |
| `castle_roof` | グランデ城 屋上 勅書の間 | 20x16 | `king_red` 征服王（書見台） |
| `sewer_1` | 王都地下水路 第1層 | 16x30 |  |
| `sewer_2` | 王都地下水路 第2層 ネズミの巣 | 30x20 |  |
| `sewer_3` | 王都地下水路 第3層 大王の玉座 | 20x20 | `ratking` ドブネズミ大王（新聞の山） |
| `forest_path` | ささやきの森 | 26x24 | `talking_tree1` 噂話をする木 |
| `shrine_1f` | 栞神殿 1F 回廊 | 30x24 | `shrine_priest` 神殿の神官 |
| `shrine_2f` | 栞神殿 2F 原典書庫 | 32x28 | `yakufuda3` 第三幕の役札, `lisette_c6` リゼット（第6章） |
| `shrine_3f` | 栞神殿 3F 栞神の間 | 20x20 | `great_shiori` 生き残りの大栞, `thomas` トマス（栞神の間） |
| `kanna` | 推敲師の里カンナ | 26x22 | `dwarf1` ドワーフ職人, `dwarf2` ドワーフ職人, `dwarf3` ドワーフの子 |
| `kanna_workshop` | グスタフの大工房 | 18x12 | `gustav` 親方グスタフ（推敲 全機能）, `anne_k` アン（合流後） |
| `kanna_inn` | 槌音亭 | 12x9 | `innkeeper` 槌音亭の主人 |
| `kanna_shop` | カンナの里の店 | 12x8 | `clerk` ドワーフの店員 |
| `kanna_gems` | 石屋 | 10x8 | `ruby` 石屋の娘ルビ |
| `kanna_house` | ドワーフの民家 | 10x8 | `dwarf_wife` ドワーフのおかみさん |
| `ink_mine_b1` | インク鉱山 B1 | 24x24 |  |
| `ink_mine_b2` | インク鉱山 B2 インクの池 | 28x20 |  |
| `ink_mine_b3` | インク鉱山 B3 最深部 | 20x20 |  |
| `botsu_village` | ボツ村（仮） | 24x20 | `villager_a` 村人A（仮）, `villager_b` 村人B（仮）, `chief` 村長（仮）, `hero_a` 没になった勇者候補（筋肉）, `hero_b` 没になった勇者候補（女の子）, `hero_c` 没になった勇者候補（犬）, `hero_d` 没になった勇者候補（モブ顔）, `graffiti` 大人しいラクガキ |
| `botsu_shop` | 店（仮） | 12x8 | `clerk` 店員（仮） |
| `botsu_inn` | 宿屋（仮） | 12x8 | `innkeeper` 宿屋（仮）の主人 |
| `botsu_forge` | 推敲師（仮） | 10x8 | `smith` 推敲師（仮） |
| `botsu_draft_pile` | 没原稿置き場 | 14x10 |  |
| `botsu_voice_storage` | 未使用ボイス倉庫 | 14x10 |  |
| `botsu_dahlia` | ダリアの出張所（仮） | 10x8 | `dahlia` ダリア（出張所） |
| `debug_room` | デバッグルーム | 16x12 | `testgod` テスト用の神 |
| `botsu_casino` | ボツカジノ | 14x10 | `merchant` コイン両替のボツ商人, `prizes` 景品所 |
| `graveyard_outer` | 上書きの墓場 外苑 | 30x24 |  |
| `graveyard_hall` | 上書きの墓場 百の回廊 | 16x40 | `empty100` 空の第100回の台座 |
| `graveyard_core` | 上書きの墓場 最奥 | 20x20 |  |
| `return_gate` | 差し戻し門 | 16x12 |  |
| `unimpl_1` | 未実装領域 | 24x24 |  |
| `unimpl_2` | 未実装領域 最深部 | 20x20 | `draft_maou` ボツ魔王（初期案） |
| `tower_1f` | 終幕の塔 1F「起」 | 28x28 |  |
| `tower_2f` | 終幕の塔 2F「承」 | 28x28 |  |
| `tower_3f` | 終幕の塔 3F「転」 | 28x28 |  |
| `tower_4f` | 終幕の塔 4F「結」 | 24x24 | `lisette_boss` リゼット（4F） |
| `tower_5f` | 終幕の塔 5F「完」 | 24x18 | `kaito_stage` カイト（5F） |
| `afterword_door` | あとがきの扉 | 16x12 | `door_obj` あとがきの扉 |
| `endroll_inn` | ねむり亭 最終店舗 | 14x10 | `dahlia` ダリア（最終店舗）, `shop` 最終店舗の売り子 |
| `endroll_cast` | エンドロール回廊 キャスト欄 | 24x40 |  |
| `endroll_staff` | エンドロール回廊 スタッフ欄 | 24x40 |  |
| `endroll_thanks` | エンドロール回廊 スペシャルサンクス | 24x40 |  |
| `endroll_core` | エンドロール回廊 最奥 | 20x16 |  |
| `airship` | 飛空劇場艇ノクターン号 | 24x16 | `helmsman` 操舵手のゴブリン, `crew1` 劇団員, `crew_inn` 楽屋（回復・セーブ不可） |
| `theater_new` | 魔王城 新作公演 | 32x20 |  |
| `earth_home` | ―― | 14x10 |  |
| `earth_shop` | 中古ゲーム屋 | 14x10 |  |

## Approximations (engine has no native support; documented for the chapter builders)
* Role abilities are learned in list order (sorted by JP), not freely chosen; the first entry of every role is its command (0 JP) so it can be slotted on other roles.
* 下書き (ラフ) learns ツギハギ techniques through JP instead of by being hit.
* Several passive tags have no engine effect yet (`mob`, `crowd`, `guts`, `dash`, `beastKiller`, `encore`, `medicine`, `dropUp`, `autoPotion`, `secretMix`, `earlyBird`, `openingBell`, `summonUp`, `oboro`, `slotUp`, `editorEye`, `lastStand`, `butler`, `reassemble`, `scoopRare`, `maxRoll`, `chase:*`, `echoHit`, `autoLife`, `pageAtk`, `pageStats`, `sweep`, `encUp`, `teaUp`, …). Statuses 白紙化 / 反転 / 誤字 / スポットライト are labels only; 暴露, ためる, 見切り, 鉄壁, 攻撃/防御アップ・ダウン are implemented in `config.js` rules.
* Tower 2F arrow tiles are decorative (no forced movement); 3F room flip is an event hook (`ev_tower_3f_flip`).
* Casino prizes are priced in L (coin = 20 L).
