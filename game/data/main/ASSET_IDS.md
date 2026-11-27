# ASSET_IDS — art & music ids for the `main` pack

## Load order
The `main` pack entry did not exist in `data/manifest.js` when the art pass finished, so it was **not** edited.
Add these files to the `main` pack **before** the database, map and event files, in this order:
```
'data/main/art_lib.js',        // toolkit used by all art files (GAME.art2) — must come first
'data/main/art_party.js',
'data/main/art_npc.js',
'data/main/art_portraits.js',  // needs party + npc sprites
'data/main/art_enemy1.js',
'data/main/art_enemy2.js',
'data/main/art_enemy3.js',
'data/main/art_boss1.js',      // needs party/npc sprites (boss-size heroes are made from them)
'data/main/art_boss2.js',
'data/main/art_tiles.js',
'data/main/music_main.js',
```
Every file only adds keys. Building every sprite at once takes about 4 s (measured headless); in play the engine builds them lazily, one sprite at a time.

## Field / battle character sprites (`GAME.def.sprites`)
Every id below also has a chapter-6 white line-art version **`<id>_white`**.

**Party** (type `hero`: 4-direction walk, battle stand/step/attack/cast/kneel/ko):
`shiori` `mirka` `honest` `patty` `lisette` `rough` (half sketch) `rough_full` (after she is adopted) `kaito`

**Party variants**
* Protagonist: `shiori_noribbon` (ch.5) · `shiori_gold` (gold-edged ribbon, ch.6+) · `shiori_hero` (helm front broken: hair + one eye)
* Mirka: `mirka_disguise` (headscarf, plain cloak) · `mirka_half` (half erased) · `mirka_star` (epilogue costume, flowers on horns) · `mirka_laugh` (hand-to-mouth laugh, cape flaring)
* Honest: `honest_tea` (pouring) · `honest_rattle` (2-frame idle rattle — use with NPC `stepInPlace:true`) · `honest_sleep` (static: bones packed in a box)
* Patty: `patty_memo` (taking notes) · `patty_extra` (holding up an extra edition) · `patty_flash` (flash board)
* Lisette: `lisette_lv99` (prologue) · `lisette_dress` (house arrest)
* Kaito: `kaito_minister` (formal robes) · `kaito_lv99` (prologue) · `kaito_worn` (no cape, scuffed) · `kaito_boy` (pyjamas, flashback) · `kaito_uniform` (school uniform) · `kaito_casual` (years later)
* Objects: `savepoint` · `savepoint_cracked` · `savepoint_broken` (folded) · `savepoint_temp` (sketch) · `savepoint_gold` (gold rim) · `savepoint_shard` · `valgold` (the giant armour as a field object, 1x) · `valgold_small` · `rough_hand` (big line-art hand for the fake game over)

**Generic NPCs** (engine part system): `townman townwoman oldman oldwoman kid_boy kid_girl merchant noble_m noble_f priest soldier`
(kingdom soldier) `hunter` (bookmark-hunter soldier) `guard_royal sailor farmer chef dwarf_a dwarf_b barkeep theater_boss`

**Monster troupe**: `tr_goblin` (adult; `pokko` doubles as a child) `tr_orc tr_mummy tr_zombie tr_skeleton tr_slime tr_bat`
**Scrapped world**: `temp_villager` (line art) `hero_a` (muscle) `hero_b` (girl) `hero_c` (dog) `hero_d` (plain mob face) `botsu_merchant` (pencil sketch)

**Named NPCs**: `king` `king_apron` `king_red` (rewritten) `king_white` · `valerius` · `bertrand` `bertrand_prison` · `thomas` `thomas_glow` ·
`garon` `garon_red` · `gustav` · `anne` · `dahlia` · `mina` `mina_bride` · `jean` `jean_formal` · `pokko` `pokko_hat` `pokko_guard` `pokko_white` ·
`pururu` `pururu_cape` · `surako` · `timo` · `dossun` · `hotai` · `dominic` (cheap armour) `dominic_bare` · `gordon` · `johan` · `nyankov` ·
`okame` (large ferry turtle, static, ~2x2 tiles) · `testgod` · `narrator` (book, quill and mask)

## Portraits (`GAME.def.portraits`, 43x43 px drawn at 2x)
The portrait id equals the sprite id, so `{say, who:'@char'}` picks it up automatically. Expressions: `<id>_<expr>`.
* Party: `shiori mirka honest patty lisette rough rough_full kaito` × `_smile _angry _surprise _sad _serious`
* Extras: `shiori_front` (eye visible under the helm) · `mirka_smug mirka_teary mirka_pout mirka_laugh` · `patty_stutter` ·
  `lisette_stutter` · `lisette_dress` (+`_smile _sad _stutter`) · `kaito_crysmile kaito_blank kaito_panic`
* Every party variant / `_white` sprite id has the same set of expression ids (aliases), e.g. `shiori_gold_sad`, `kaito_worn_blank`.
* NPCs: `king` (+`_smile _sad`) `king_red king_apron valerius bertrand bertrand_prison thomas thomas_glow garon garon_red gustav anne`
  (+`_smile _surprise`) `dahlia` (+`_smile`) `mina` (+`_smile _sad`) `mina_bride` (+`_smile`) `jean` (+`_sad _smile`) `jean_formal` (+`_smile`)
  `pokko` (+`_smile _sad _surprise`) `pokko_hat pokko_guard pururu` (+`_smile _sad`) `pururu_cape surako timo` (+`_smile`) `dossun hotai dominic
  dominic_bare gordon johan nyankov` (expressionless) `nyankov_talk` (epilogue) `okame testgod narrator`

## Monsters (`GAME.def.monsters`; enemy `sprite:` defaults to the enemy id)
* Normal enemies **`e01` … `e63`** (number = ASSETS.md §3). `e44` has part-swap frames **`e44_b`**, **`e44_c`** (phase `sprite:` or `enemyTransform`).
* Bosses (number = ASSETS.md §4):

| id | notes |
|---|---|
| `b01` | crack stages `b01_c1` `b01_c2` `b01_c3`, opened shell with the occupant inside `b01_broken` |
| `b02` | `b02_rage` = more red text (runaway phase) |
| `b03` | toad boss on cushion; `b03b` / `b03_akaji` = the small red imp |
| `b04` / `b04_bertrand` | captain (boss-size); `b04b` / `b04_hammer` = the machine |
| `b05` `b06` | |
| `b07` = `b15` | the hero, boss-size; `b15_broken` = worn version for the late fight |
| `b08` / `b08_r`, `b08b` / `b08_l` | bookends right / left (mirror images) |
| `b09` `b10` | rewritten knight / king with red-letter aura |
| `b10b` | red-letter serpent |
| `b11` / `b11_a`, `b11_b`, `b11_c` | three forms (dragon / goose / robot), same size |
| `b12` `b13` `b14` `b16` `b17a` | |
| `b17b` | glowing line sprite; use with battle bg **`endroll`** (scrolling credits look, static) |
| `b17c` | the ink character; `b17c_zoku` = the rewritten character |
| `x01` `x02` `x03` | |
| `x04` (= `x04_1`), `x04_2`, `x04_3`, `x04_4` | four forms, parts added each form |

## Battle backgrounds (`GAME.def.bgs`)
`endroll` (credits) · `blank` (white page) · `graph` (graph paper, scrapped world) · `theater` (stage & curtains)

## Tilesets (`GAME.def.tilesets`) — all extend a built-in set, so every built-in character still works
| id | ASSETS | base | extra characters |
|---|---|---|---|
| `world_main` | TS01 | world | (recoloured world set) |
| `world_blank` | TS02 | world | white line-art palette |
| `world_other` | TS03 | world | `.` graph paper, `s` pink/black checker (missing texture), `~` black void (boat), `^` eraser cliff, `T` pencil trees |
| `theater` | TS04 | castle | `C` curtain, `c` curtain hem, `a` audience seats, `f` stage floor, `e` footlights (anim), `g` gold ornament wall, `w` trapdoor scaffolding, `h` costume rack, `m` mirror, `L` spotlight |
| `backstage` | TS05 | cave | `h` costume rack, `m` music stand, `i` old instrument |
| `yarare` | TS06 | town | snowy ground/roofs, `U` guild sign, `L` laundry line (over), `B` colourful awning (over) |
| `mitra` | TS07 | town | `P` pumpkin field, `F` wooden fence, `u` stone well, `l` lantern post (anim), `H` haystack, thatched roofs |
| `capital` | TS08 | town | cobble `,`, `G` flag (anim), `M` market awning, `Q` theatre facade, `Y` Great Bookmark Hall facade |
| `capital_in` | TS09 | town | `a` theatre seat, `P` parliament bench, `n` newspaper press |
| `royal` | TS10 | castle | white stone, blue carpet `r`, `j` cell bars, `D` library shelf, `p` potted plant |
| `sewer` | TS11 | dungeon(brick) | `o` pipe, `n` newspaper heap |
| `mine` | TS12 | cave | `K` forge (anim), `W` workbench, `t` rail, `T` mine cart, `I` ink pool (boat) |
| `temple` | TS13 | castle | `P` bookmark pillar, `D` archive shelf, `i` index tile, `W` whispering tree |
| `botsu` | TS14 | town | line-art houses, `p` half-painted ground, `g` debug-room grid floor, `M` CRT terminal (anim) |
| `graveyard` | TS15 | botsu | `S` frozen scene (grave marker), `W` save-window tombstone |
| `tower` `tower_2` `tower_3` `tower_4` | TS16 | castle | fewer letters on higher floors; `v` inverted ceiling, `O` spiral text |
| `endroll` | TS17 | dungeon | `.` credit line, `:` name line, `*` glowing line (anim), `b` burnt line (solid) |
| `japan` | TS18 | town | `,` asphalt, `-` road marking, `s` sidewalk, `b` block wall, `p` utility pole, `v` vending machine, `t` tatami, `B` futon, `T` TV + console, `S` used-game shelf |
| `airship_deck` | TS19 | town | `~` sky, `_` stage deck, `a` seats, `H` helm wheel, `r` railing, `C` curtain, `m` mast |

White ("blank page") versions: `<id>_white` for `world_main theater backstage yarare mitra capital capital_in royal sewer mine
temple tower airship_deck`. `GAME.art2.whiteOf(id)` makes one for any other tileset (e.g. the database agent's `ts_*` sets).

## Music (`GAME.def.songs`) — each track has a descriptive id and a `bgmNN` alias
| # | id | # | id | # | id |
|---|---|---|---|---|---|
| 01 | `brave_crown` | 16 | `dungeon_backstage` | 31 | `millefolia` |
| 02 | `eve_of_battle` | 17 | `dungeon_under` | 32 | `ominous` |
| 03 | `valgold_battle` | 18 | `dungeon_archive` | 33 | `urgent` |
| 04 | `fake_ending` | 19 | `royal_castle` (+`royal_castle_stealth` percussion only) | 34 | `slapstick` |
| 05 | `sebuten` (+`sebuten_jingle`, one-shot) | 20 | `overwrite_graveyard` | 35 | `melancholy` |
| 06 | `snowfield` | 21 | `final_tower` (=`final_tower_1`), `final_tower_2/3/4` (fewer instruments) | 36 | `family` |
| 07 | `field_main` | 22 | `endroll_corridor` | 37 | `blessing` |
| 08 | `field_blank` | 23 | `battle_main` | 38 | `prison` |
| 09 | `yarare_village` | 24 | `victory_main` (no loop) | 39 | `three_years_ago` |
| 10 | `mitra_village` | 25 | `boss_main` | 40 | `nocturne_ship` |
| 11 | `capital` (waltz) | 26 | `hero_theme` (+`hero_theme_broken`) | 41 | `gameover_main` (no loop, ends with a silent bar) |
| 12 | `triumph_march` | 27 | `conqueror` (+`conqueror_serpent`, 7/8) | 42 | `blank_stage` |
| 13 | `kanna` | 28 | `narrator` | 43 | `draft_boss` |
| 14 | `botsukai` | 29 | `fin_battle` | 44 | `undecided` (silent; show the "♪(未定)" text in an event) |
| 15 | `casino` | 30 | `mirka_theme` (+`mirka_theme_stage`) | | |

The engine's generic slots `battle` `boss` `victory` `gameover` are pointed at `battle_main` `boss_main` `victory_main` `gameover_main`.
Shared themes: 01/04/12/22/29/31/39 share one melody; 30/42 share another; 07/08 share the field theme.

## Engine requests (not implemented; the art is ready where noted)
1. **Victory / item / defend / hurt battle poses.** The engine only uses `stand step attack cast kneel ko` (victory alternates
   `cast`/`stand`). Hero specs carry `battle.victory` layer rows (the protagonist straightens his helm) ready for a `victory` pose.
2. **Animated battle backgrounds** (`bgs[id].draw(g,W,H,t)` redrawn per frame) for the end-roll boss: `endroll` is static now.
3. **Song playback rate** (`{music, rate:.5}`) for the slowed-down fake ending; per-note volume / tempo change for crescendos.
4. **Monster idle frames** (2-frame idle / attack frame for `D.monsters`): monsters are single frames (white flash = hit).
5. Optional: `field idle animation` for NPCs without stepping in place (honest_rattle works with `stepInPlace:true`).

## Not provided as sprites (event/UI art from ASSETS.md §5.1–5.2)
Fake logo / three title screens / fake crash / crack overlay / CG stills are not drawn here (title art is `config.titleDraw`
territory). Bookmark crack counter icons can use `savepoint` / `savepoint_cracked` / `savepoint_broken` / `savepoint_shard`.
