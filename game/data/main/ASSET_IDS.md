# ASSET_IDS — art & music ids for the `main` pack

(Draft written first so the map/database agent can reference ids early; finalised at the end of the art pass.)

## Load order (add to the `main` pack in data/manifest.js, before any map/enemy/event file)
```
'data/main/art_lib.js',
'data/main/art_party.js',
'data/main/art_npc.js',
'data/main/art_enemy1.js',
'data/main/art_enemy2.js',
'data/main/art_enemy3.js',
'data/main/art_boss1.js',
'data/main/art_boss2.js',
'data/main/art_tiles.js',
'data/main/music_main.js',
```

## Monsters (`GAME.def.monsters`, use as enemy `sprite:`)
* Normal enemies: `e01` … `e63` (number = ASSETS.md §3 ID). `e44` has extra part-swap frames `e44_b`, `e44_c`
  (use `{enemyTransform}` or phases `sprite:`).
* Bosses: see §4 table below.
