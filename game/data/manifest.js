/* Content packs. Each pack is an ordered list of data files (relative paths) loaded by js/boot.js.
   Select with ?pack=<name> or #pack=<name>; otherwise `default` is used. Entries starting with '?' are optional
   (art / music files that may not exist yet: a missing one only logs an info line plus the browser's 404 notice). */
window.GAME_PACKS={
  default:'main',
  demo:['data/demo.js'],
  main:[
    // ---- engine-facing config & formulas
    'data/main/config.js',
    // ---- art & music (artist / composer; ids in data/main/ASSET_IDS.md)
    'data/main/art_lib.js','data/main/art_party.js','data/main/art_npc.js','data/main/art_portraits.js',
    'data/main/art_enemy1.js','data/main/art_enemy2.js','data/main/art_enemy3.js',
    'data/main/art_boss1.js','data/main/art_boss2.js','data/main/art_tiles.js','data/main/music_main.js',
    // ---- database
    'data/main/db_skills.js','data/main/db_jobs.js','data/main/db_items.js','data/main/db_gems.js','data/main/db_chars.js',
    'data/main/db_enemies.js','data/main/db_shops.js','data/main/metal.js',
    // ---- maps (tilesets first)
    'data/main/tilesets.js','data/main/maps_world.js','data/main/maps_ch0.js','data/main/maps_ch1.js','data/main/maps_capital.js',
    'data/main/maps_castle.js','data/main/maps_east.js','data/main/maps_other.js','data/main/maps_late.js',
    // ---- events: stubs first, then the chapter files (chapter builders fill them)
    'data/main/events_stub.js',
    'data/main/ch0.js','data/main/ch0_art.js','data/main/ch1.js','data/main/ch1_art.js','data/main/ch2.js','data/main/ch2_art.js','data/main/ch3.js','data/main/ch3_art.js','data/main/ch4.js','data/main/ch4_art.js','data/main/ch5.js','data/main/ch6.js','data/main/epilogue.js','data/main/kaikou.js','data/main/hint.js',
  ],
};
