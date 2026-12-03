# JRPG Engine — Authoring Reference

A data-driven SNES-style JRPG engine (plain browser JS, no build step). Content lives in `data/*.js` files that register
objects into the global `GAME.def`. This document is the complete contract for content authors.

---------------------------------------------------------------------------------------------------
## 1. Layout & loading

```
index.html          shell (no doctype/html/head/body — wrapped at publish time), canvas 512x448, touch pad, script tags
js/core.js          GAME namespace, GAME.def registry, utils (GAME.U), input, timers, screen FX, main loop, localStorage wrapper
js/audio.js         WebAudio music engine (SNES-style synth sequencer + audio-file tracks), sound effects, built-in songs
js/music_ui.js      music settings screen (volumes, preview, assign local audio files; IndexedDB)
js/sprites.js       sprite pipeline (rows+palette -> shaded canvases n/w/d), field/battle sprite builders, lazy caches
js/art.js           built-in art library: heroes rei/mira/gaz, NPC heads/bodies + presets, monsters slime/bat/toad/imp/hound/wyrm
js/tiles.js         tile painter library, built-in tilesets, map compile, chunked prerender
js/ui.js            window style, text, cursor, widget stack, dialogue/choice/title card/toast/List/name entry
js/systems.js       state, party, stats, levels, jobs/abilities, equipment, gems, forge, conditions, text tokens, save/load, GAME.rules
js/field.js         field scene: movement, NPCs, chests, save points, warps, triggers, encounters, vehicles, camera
js/events.js        event-script DSL interpreter (GAME.ev)
js/battle.js        ATB battle system, AI, scripted battles, backgrounds, effects
js/menus.js         field menu + sub-screens, shops, inns, forge, save/load menu
js/scenes.js        title, new game/continue, game over, credits, meta scenes
js/debug.js         window.GAMEDEBUG + overlay + content validator
data/manifest.js    content packs: window.GAME_PACKS
js/boot.js          loads the selected pack, applies defaults, validates, starts
```

**Content packs.** `data/manifest.js`:
```js
window.GAME_PACKS={ default:'main', demo:['data/demo.js'], main:['data/main/config.js','data/main/ch1_maps.js', ...] };
```
Files load in order after the engine. Pick a pack with `?pack=name` or `#pack=name`. Keep each file < 300 KB; split
freely (one file per chapter/region/map is fine — every file just adds keys to `GAME.def`).
An entry starting with `?` (e.g. `'?data/main/art_x.js'`) is optional: if it fails to load boot only logs an info line
(the browser still prints its own 404 notice).

**Registering content** — always add keys, never replace whole categories:
```js
(()=>{ const D=GAME.def;
  D.maps.my_town={...};
  Object.assign(D.items,{potion:{...}, ether:{...}});
})();
```
Categories in `GAME.def`: `maps tilesets items skills abilities jobs chars enemies groups encounters shops events gems songs
sfx sprites monsters equipCats forge recipes statuses elements commands vehicles bgs credits text config rules npcHeads
npcBodies portraits fx`. Engine defaults (statuses, elements, commands, equip categories, config, songs, sprites, bgs,
tilesets) are only filled in when a key is not already defined, so content may override any of them.

At boot `GAME.validate()` logs a console **warning** listing dangling references (unknown events, sprites, items,
skills…). Run `GAMEDEBUG.validate()` to get the list. Keep it empty.

**Asset fallbacks** — `GAME.def.aliases = {sprites:{id:'otherId'}, monsters:{…}, songs:{…}}` is consulted only when an
id is missing (lookups also try the id lower/upper-cased; `aliases[cat]['*']` is a last resort). Sprites, monster sprites
(incl. `base:` chains) and songs resolve through it (`GAME.resolveAsset(cat,id)`, `GAME.hasAsset(cat,id)`), so content can
reference final art/music ids before they exist. The validator accepts alias-resolved ids and also checks map/group/config
music ids; `GAMEDEBUG.assetReport()` lists every referenced id that is currently shown through a fallback.

IDs: use unique snake_case ids. An id must not exist both in `items` and `gems` (give/take auto-detects the type).

---------------------------------------------------------------------------------------------------
## 2. Config — `GAME.def.config`
```js
Object.assign(GAME.def.config,{
  title:'タイトル', subtitle:'英字サブタイトル', titleHint:'…', titleMusic:'title', titleSky:['#05061a','#1a1a4a','#3a2a5a'],
  titleDraw:(ctx,t,opts)=>{...},          // optional custom title art (replaces sky+emblem)
  emblemLight:'#bdf2ff', emblemDark:'#4ab0e0', emblemGlow:'#7ad8ff',
  titleExtra:[['id','label',fn]],         // extra title menu entries
  saveKey:'mygame',                       // localStorage prefix (slots: <key>-slot1..3, <key>-meta)
  gemName:'マテリア', jpName:'JP', apName:'AP', currency:'G',
  startGold:100, startJobs:['knight'], startParty:['hero'], startItems:{potion:3},
  startMap:'town', startX:5, startY:5, startDir:'down', startEvent:'intro',   // startMap may be null: startEvent must {warp}
  maxLevel:99, abilitySlots:2, partySize:4, rosterSize:8, maxItem:99, maxHp:9999, maxMp:999,
  extraCommands:['defend','row','flee'],  // appended to every battle command list
  encounterMin:6, preemptiveRate:6, backAttackRate:6,   // %
  battleMusic:'battle', bossMusic:'boss', victoryMusic:'victory', gameoverMusic:'gameover',
  windowColors:['#3048c0','#0c1458'],      // window gradient
  saveAnywhere:false,                     // menu "save" allowed everywhere (else: on save point or map.save:true)
  noGems:false, noJobs:false, autoUnlockJobs:true,
  forgeRules:{statPct:10,maxPlus:5,upgradeCosts:[{gold,mats:{id:n}}...per +level],maxSockets:4,
              socketCosts:[...indexed by current socket count],linkCost:{gold,mats}},
});
```
UI strings that can be overridden: `GAME.def.text` keys `savePoint`, `chestEmpty`, `noteAdded`.

Formula hook for character growth: `GAME.def.rules.charStat(char, charDef, stat, lv, jobDef)` returns the base value of a
stat before the job modifier (default `base + growth*(lv-1)`). Items may define `fieldFn:(char,caster,G)=>bool` for custom
field use on one character (e.g. permanent stat fruits).

---------------------------------------------------------------------------------------------------
## 3. Art

### 3.1 Sprite pipeline
Art is written as string rows + a palette. Palette values:
* `'#hex'` flat colour (details, eyes).
* `'*#hex'` or `[c0..c4]` shaded material: each such char is a volume, auto-shaded (lit upper-left) with outline.
* `{g:'x', o:n}` belongs to volume `x` but `n` tones darker (negative = lighter).
`.` is transparent. Every sprite gets normal / white-flash / dark variants automatically.

### 3.2 Field & battle character sprites — `GAME.def.sprites[id]`
Field sprites are 16x24 source pixels (drawn at 2x), feet at the tile bottom.
```js
// townsfolk from parts (heads: short elder bun bandana long helm cap; bodies: tunic robe dress armor)
D.sprites.baker={type:'npc', head:'bun', body:'dress', pal:{n:'#c08048',o:'#8a5028',p:'#5a3018',q:'#3a1c0c', e:'#fff',f:'#ddd',g:'#aaa',h:'#777', ...}};
// recolour any existing sprite (inherits type/rows, merges palette)
D.sprites.guard_red={base:'guard', pal:{e:'#e05a4a',f:'#a8302c'}};
// fully custom frames: 1–4 rows-arrays per direction (side = facing left; right is mirrored)
D.sprites.ghost={type:'frames', pal:{a:'*#e0e0ff',k:'#102'}, front:[rowsA,rowsB], side:[...], back:[...], scale:2};
// static object (all directions identical)
D.sprites.statue={type:'static', rows:[...], pal:{...}, scale:2};
// a monster shown on the field (scale 1 default)
D.sprites.boss_field={type:'static', monster:'wyrm', scale:1};
// hand-made hero (see js/art.js 'rei' for the full format with battle poses)
D.sprites.hero2={type:'hero', pal, F, S, B, stepF, stepB, stepS, stepS2, battle:{side, ko, armless, stepS, wStand, attack, cast, kneel}};
```
Built-in ids: heroes `rei mira gaz`; NPCs `elder inn shop girl guard boy`; vehicles `boat airship`. Heads/bodies palette
letter conventions: skin `1-4`, eyes `k`, hair `n o p q`, hat `i j l m`, clothes `e f g h`, trim `u v`, legs `r s t`,
shoes `w x`, white/metal `a b c d`. New parts: `D.npcHeads.id={F:[12 rows],S:[...],B:[...]}`, `D.npcBodies.id={F,S,B}` (12 rows each, 16 wide).
Non-hero sprites get automatic battle poses (side frame; KO = rotated), so any sprite can be a party member or guest.

**Portraits** (optional, for dialogue): `D.portraits.id={rows, pal, scale:3}`; otherwise `face:'spriteId'` shows the
sprite's front frame enlarged.

### 3.3 Monsters — `GAME.def.monsters[id]`
```js
D.monsters.slime_red={base:'slime', pal:{a:'*#e06060'}};               // recolour
D.monsters.golem={rows:[...], pal:{...}, opt:{r:9, inner:1, bias:-.6}, scale:2};  // new art, facing RIGHT toward the party
```
Built-in: `slime bat toad imp hound wyrm`. Enemy definitions reference these via `sprite`.

### 3.4 Tilesets — `GAME.def.tilesets[id]`
Built-in tilesets and their characters (each char = one 32x32 tile):

| set | chars |
|---|---|
| `world` / `world2` (other-world palette) | `~` sea (boat), `r` river (boat), `.` plains (airship lands), `H` hills, `T` forest (bg forest), `^` mountain (solid), `C` cave, `:` road (no encounters), `s` desert, `n` snow, `w` swamp, `=` bridge, `P` pier, `V` town, `K` castle, `X` tower, `L` lava (solid), `x` void |
| `town` | `,` cobble, `.` grass, `_` wood floor, `#` stone wall, `T` tree, `f` fountain, `~` canal (boat), `=` plank bridge, `h` house (roof on top row, wall+window below), `w` house wall, `d` door, `R` roof tile (over-layer), `c` counter (talk across), `b` barrel, `k` crate, `F` fence, `*` flowers, `W` interior wall, `v` window wall, `S` stairs, `B` bed, `D` bookshelf, `p` pot, `t` table, `r` rug, `u` well, `l` lamp, `x` void |
| `castle` | `.` stone floor, `r` red carpet, `_` wood, `#` wall, `W` wall top, `w` window, `t` torch (animated), `B` banner, `P` pillar, `T` throne, `S` stairs up, `s` stairs down, `D` doorway, `c` counter, `~` moat, `k` armour statue, `p` plant, `x` void |
| `cave` / `dungeon` (brick) | `.` floor, `:` rubble, `#` wall, `L` lava, `X` exit glow, `S` stairs up, `s` stairs down, `~` water, `=` bridge, `*` crystal (animated), `b` boulder, `p` stalagmite, `x` void |

Custom tilesets / tiles:
```js
D.tilesets.ice_cave={base:'cave', bg:'#0a1020', fill:'#', tiles:{
  'i':{solid:true, px:[16 rows of 16 chars], pal:{a:'#cfefff',b:'#8ac'}},       // pixel tile (2x, flat colours, '.' transparent)
  'g':{frames:[[rows],[rows]], pal:{...}},                                     // animated pixel tile
  'o':{lib:'speck', base:'#4a5a8a', cols:['#5a6a9a','#3a4a7a'], n:8},           // library painter
  'q':{lib:'tree', under:'.', big:true, tree:'#2a5a7a'},                        // `under` draws another tile first
  'Z':{draw(g,x,y,c){ g.fillStyle='#f00'; g.fillRect(x,y,32,32); }, anim:2},    // custom painter; c={tx,ty,fr,seed,at(x,y),ground(x,y),map}
}};
GAME.tiles.makeWorld('desert_world',{grass:'#c8a868', sea:'#2a6a8a'});           // recoloured world set (see WORLD_P keys in tiles.js)
GAME.tiles.makeCave('crystal_cave',{floor:'#3a3a6a', wall:'#1a1a3a', crystal:'#f0a0ff'});
```
Tile flags: `solid`, `boat` (navigable by boat), `land` (airship may land), `noFly`, `noEnc` (no random encounters; e.g. roads),
`over` (drawn above characters), `counter` (talk across), `anim:N` frames, `bg:'battleBg'` (encounter background), `damage:N`
(HP lost per step), `walk:true` (deco tile forces walkable). Library painters (`lib:`): `fill{color}`, `speck{base,cols,n}`,
`brick{base,mortar,hi,rows}`, `tree{big,tree,treeDark,treeHi,trunk}`, `mountain{mtnRock,...}`, `water{deep,light,edge,same}`,
`sea{sea,seaHi,foam,same}`, `px`, `frames`.

---------------------------------------------------------------------------------------------------
## 4. Maps — `GAME.def.maps[id]`
Up to ~100x80 tiles. Static layers are prerendered into 256px chunks (only visible chunks drawn, animated tiles cached per frame).
```js
D.maps.town={
  name:'港町', tileset:'town', music:'town', bg:'town',      // bg = default battle background
  musicIf:[{if:'nightFlag', music:'sad'}],                   // first matching overrides music
  rows:[ '#####', '#,,,#', ... ],                            // ground layer; short rows are padded with `fill`
  deco:[ '     ', ' b   ' ],                                  // optional layer drawn on ground (' ' = empty); solid deco tiles block
  over:[ '', '', '  RRR ' ],                                 // optional layer drawn ABOVE characters (roofs, arches, treetops)
  fill:'#', solidChars:'', walkChars:'', passOverrides:[{x,y,solid:true}],
  save:true,                         // menu "save" allowed anywhere on this map (world maps)
  dark:0.55, darkInner:60, darkOuter:300, tint:'#20004040', bgColor:'#000', showName:true,
  labels:[{x:2,y:2,w:4,text:'宿屋', if:cond}],              // wooden name plates drawn on the map
  enc:{enc:'tableId', rate:20, bg:'cave'},                   // whole-map random encounters
  zones:{rows:[...same size, chars...], key:{a:{enc:'t1'}, b:{enc:'t2',rate:12,bg:'snow',roads:true,boatEnc:'sea_t'}}},
  // or zones:{rects:[{x,y,w,h, enc, rate, bg, boatEnc}]}      (first match wins; falls back to map.enc)
  exits:{down:{to:'world',x:3,y:11,dir:'down'}, any:{...}},  // walking off an edge; omit x or y to keep the coordinate
  warps:[{x,y,w:1,h:1, to:'inn', tx:5, ty:6, dir:'up', sfx:'door'|null, stairs:true, fade:true, keep:false, if:cond, event:script}],
  triggers:[{x,y,w,h, on:'step'|'action'|'land', event:script, if:cond, once:'flagName', dir:'up'}],
  onEnter:['eventId', {event:script, if:cond, once:'flag'}],  // run after warp/fade-in (and after new game / load via startEvent)
  npcs:[ NPC... ], chests:[...], saves:[{x,y,heal:true}], signs:[{x,y,text|event, draw:false}],
};
```
* Multi-floor dungeons = one map per floor linked with `warps` (`stairs:true` plays the stair sound).
* `on:'action'` triggers fire when the player presses OK facing that tile (bookshelves, locked doors). `on:'land'` fires when
  the airship lands on the tile.
* `once:'flag'` sets the flag automatically before running.

### Patching maps from other files — `GAME.patchMap(mapId, patch)`
Separate files (e.g. one per chapter) add to a map without editing it. Patches are queued and applied once at boot (in file
order, before validation):
```js
GAME.patchMap('town',{
  npcs:[…], chests:[…], triggers:[…], warps:[…], signs:[…], saves:[…], labels:[…], onEnter:[…], musicIf:[…],  // appended
  npc:{elder:{x:4,y:9,talk:'elder_ch3'}},          // merge fields into an existing NPC (by id)
  variants:{elder:[{if:{var:'chapter',gte:3},talk:'elder_ch3'}]},   // append NPC variants
  remove:{npcs:['kid'],triggers:['t1']},           // remove entries by id
  set:{music:'sad',tint:'#ffffff30'},              // shallow-set map fields
});
```
(`D.mapPatches[mapId]` holds the queue.) Calling it after boot has no effect.

### NPCs
```js
{id:'elder', sprite:'elder', x:6, y:12, dir:'down',
 talk:'eventId' | [commands], touch:script,      // touch = player bumps into it
 move:'wander' | {type:'wander', radius:2, speed:2.5, min:1.2, max:3.5}
     | {type:'patrol', path:[[2,13],[9,13]], wait:.6, speed:2.5} | 'turn' | 'face' (always faces player),
 if:cond,                                        // visible only when true (re-evaluated after every event)
 variants:[{if:{var:'chapter',gte:2}, x:3, y:4, talk:'elder_ch2', sprite:'elder', move:'turn'}],   // per-chapter behaviour
 solid:true, noTurn:false, static:false, kind:'npc', below:false, alpha, lift, scale, stepInPlace:false}
```
Inside `talk` scripts `'self'` refers to that NPC. Runtime overrides from events (`npc`, `remove`, `show`, `sprite` with
persist) are stored per map in the save file and win over the definition.

### Chests
`{id:'unique_id', x, y, item|equip|gem:'id', n:1, gold:0, event:script, battle:'groupId', look:'chest'|'none', color, if:cond}` —
opened state persists by `id` (always give an explicit unique id).
A chest with `event` runs only the event (the item fields are ignored).

### Save points
`saves:[{x,y,heal:true}]` — glowing tile; standing on it enables menu save; pressing OK opens the save screen.

---------------------------------------------------------------------------------------------------
## 5. Events (DSL)

A **script** is an array of commands. Each command is an object whose *verb key* selects the command; other keys are
options. A bare string is shorthand for `{say:string}`; a function `(G,ctx)=>{}` is allowed (escape hatch). Scripts are
referenced by id (`GAME.def.events[id] = [...]`) or inline. Commands run sequentially and await (text, movement, fades,
battles…). While an event runs the player cannot move and NPC autonomous movement pauses.

### Conditions (used by `if`, NPC `if`/variants, triggers, shop stock, AI `cond`…)
| form | meaning |
|---|---|
| `'flag'` / `'!flag'` | flag set / not set |
| `{flag:'a'}` `{flag:['a','b']}` `{notFlag:'a'}` | |
| `{all:[...]}` `{any:[...]}` `{not:cond}` / array = all | |
| `{var:'x', eq|ne|gt|gte|lt|lte|is: v}` (no op = truthy) | variables (numbers/strings) |
| `{item:'id', n:1}` `{noItem:'id'}` | owned count (incl. equipped) |
| `{gold:100}` | gold ≥ |
| `{inParty:'id'|[...]}` `{inRoster:'id'}` `{partySize:{gte:3}}` | |
| `{job:'knight', who:'hero'}` `{jobUnlocked:'id'}` `{level:10, who:'id'}` | |
| `{chance:30}` | 30 % |
| `{hour:[22,5]}` `{weekday:[0,6]}` | REAL local time (meta) |
| `{saveCount:{gte:3}}` `{hasSave:true}` `{playtime:{gte:60}}` (minutes) | meta |
| `{vehicle:'boat'}` `{map:'id'}` `{chest:'id'}` (opened) `{visited:'mapId'}` `{battle:'win'}` (last battle result) | |
| `{js:(G,ctx)=>bool}` | escape hatch |

### Text tokens (in any displayed text)
`{name:charId}` `{leader}` `{player}` (var playerName or leader) `{gold}` `{cur}` `{var:x}` `{item:id}` (name) `{count:id}`
`{gem}` (gem term) · real-world/meta: `{time}` HH:MM `{date}` `{weekday}` `{hour}` `{daypart}` (朝/昼/夕方/夜…)
`{playtime}` `{saves}` `{battles}` `{steps}` `{slotName:n}` `{slotTime:n}` `{slotPlace:n}` `{lastSave}` (date of newest save)
`{lastPlace}`. Use `\n` for a line break, `\f` to force a new page. Long text wraps and paginates automatically (4 lines/page).

### Command reference
**Dialogue**
* `{say:'text'|['page1','page2'], who:'Name'|'@charId', face:'spriteId'|'@charId'|true, pos:'bottom'|'top'|'middle', auto:sec, box:false, color}`
  — `'@id'` uses the character's current name; with `face:true` (or `who:'@id'` and no face) shows that character's portrait.
  In battle the default position is `top`.
* `{talk:[['Name','text','faceId'], ...]}` — several speakers in a row.
* `{choice:'question'|null, who, face, options:['A','B',{text:'C', if:cond, do:[...]}], then:[[...],[...],[...]], cancel:index, var:'name'}`
  — hidden options keep their original index for `then`/`cancel`; `var` stores the chosen index.

**Flow** — `{if:cond, then:[...], else:[...]}` · `{switch:'var', cases:{1:[...], foo:[...]}, default:[...]}` · `{call:'eventId'}` ·
`{parallel:[[...],[...]]}` · `{random:[[...],[...]], weights:[3,1]}` · `{repeat:3, do:[...]}` · `{wait:0.5}` (seconds) ·
`{end:true}` (stop the whole event) · `{return:true}` (leave the current `call`) · `{js:fn}` · `{log:'msg'}`

**State** — `{set:'flag'|[...]}` `{unset:...}` `{toggle:...}` · `{var:'x', set|add|sub|random:[a,b]|copy:'y'|min|max}` ·
`{chapter:2, title:'第二章　…', sub:'…'}` (sets var `chapter`, optional title card) ·
`{gold:+100|-50, silent}` · `{give:'id', n:1, silent:false}` / `{give:[['potion',3],['sword',1]]}` (items, equipment, gems are
detected automatically; shows "…を手に入れた！" unless `silent`) · `{take:'id', n, msg}` · `{note:'quest text', id:'q1', done:false, toast:true}` (きろく menu)

**Party** — `{join:'charId', lv, active:true, silent, heal:true, msg}` (re-joining keeps level/equipment) ·
`{leave:'charId', keepEquip:false, forget:false, silent, msg}` (without keepEquip the equipment goes to the inventory) ·
`{party:['a','b','c']}` (active formation, order = battle order) · `{row:'id', to:'back'|'front'}` · `{job:'jobId', who:'id'|'all'}` ·
`{unlockJob:'id'|[...], silent}` · `{learn:'abilityId', who}` · `{jp:50, who}` · `{exp:100, who}` · `{level:10, who}` ·
`{heal:'all'|'id'|['a','b']}` · `{status:'poison', who, remove:true}` · `{rename:'id', name:'…'}` · `{nameEntry:'charId'|{var:'x'}, def, max:6, prompt}`

**Battle** — `{battle:'groupId'|['enemyId',...]|{enemies:[...]}, ...options, win:[...], lose:[...], flee:[...], end:[...]}`.
Options: `boss`, `noFlee`, `loseOk` (defeat continues the event, KO'd members revive at 1 HP), `guests:['charId'|{id,lv,ai}]`
(AI allies fighting with you), `bg`, `music`, `lv` (enemy level), `preempt`, `back`, `noAmbush`, `noTransition`,
`noRewards`, `noVictory`, `rewardsOnEnd`, `endOn:{turns:N | enemyHpBelow:%, enemy:index|id | partyHpBelow:%}` (result `'end'`),
`events:[ {when:{start:true}|{turn:N}|{enemyHpBelow:%, enemy:idx|id}|{heroHpBelow:%, who}|{enemyDead:idx|id}|{heroDead:id}|{enemiesLeft:n}|{cond:c}, do:[...], once:true} ]`.
The result (`'win' 'lose' 'flee' 'end'`) is stored in `vars._battle` (also `{if:{battle:'lose'}}`). Without `loseOk` a defeat
is a real game over. Battle-only commands (inside battle `events` or enemy phase `event`): `{endBattle:'win'|'lose'|'end'}`,
`{enemyUse:{index|id, skill, target}}`, `{enemyTransform:{index|id, to:'enemyId', keepHp}}`, `{addEnemy:'id', x, y, lv}`, `{battleMsg:'text', time}`.

**Field actors** — targets: `'player'`, `'self'`, or an NPC id.
* `{move:'npc'|'player', path:'UUL2R' | [[x,y],...] | 'to 5,7' (path-finds), speed:4, face:'down', wait:true}` — scripted moves pass through actors.
* `{face:'npc'|'player', dir:'up'|'down'|'left'|'right'|'player'|'npcId'}` · `{emote:'target', icon:'!'|'?'|'♪'|'…'|'💢', time, wait}`
* `{spawn:{id, sprite, x, y, dir, talk, move, ...npc fields}, persist:false, map}` · `{remove:'id', persist:true, map}` · `{show:'id', map}`
* `{npc:'id', set:{x, y, dir, sprite, talk, move, hidden, ...}, map}` — persistent behaviour change (chapter changes, moved NPCs)
* `{sprite:'spriteId'|null, who:'player'|'npcId', persist}` · `{hidePlayer:true}` · `{place:true, x, y, dir}` (teleport within map)

**Map / screen** — `{warp:'mapId', x, y, dir, fade:true, time:.3, sfx, vehicle, enterEvents:true}` · `{fade:'out'|'in', time, color}` ·
`{shake:sec, power, wait}` · `{flash:'#fff', time}` · `{tint:'#ff000040'|null, time}` · `{camera:[x,y]|{x,y}|{npc:'id'}|'player', time}` ·
`{titleCard:'第一章　…', sub, time:3, color, bg}` · `{music:'id'|null, map:true(remember for this map), restart}` · `{restoreMusic:true}` ·
`{stopMusic:true}` · `{sfx:'id'}`

**Services** — `{shop:'id'}` · `{inn:{price, save, who, text, no, poor, morning}}` (or `{inn:20}`) · `{forge:'stationId'}` ·
`{saveMenu:true}` · `{openMenu:true}` · `{noMenu:true|false}` (disable field menu) · `{encounters:false|true}`

**Vehicles** — `{vehicle:'boat'|'airship', map, x, y, dir}` (place/move) · `{vehicle:'boat', remove:true}` · `{board:'boat'}` · `{disembark:true}`

**Meta** (the game "breaking the fourth wall")
* `{fakeTitle:{title, subtitle, options:['はじめから','つづきから'], music, sky, auto:sec, glitch:0.3, keepBlack, then:[[...],[...]]}}` —
  a convincing title screen; the chosen index goes to `vars._fakeTitle` and `then[index]`.
* `{fakeGameOver:{text, sub, options:[...]|null, hold:sec, music}}` — game over screen, then the game continues (`vars._fakeGameOver`).
* `{credits:'creditsId'|[lines], fake:true}` — credits roll then return to the game. `{ending:'creditsId'}` = real ending → title.
* `{glitch:sec, power:1}` (one-shot screen corruption) · `{glitch:{level:0.3}}` (persistent until `{glitch:{level:0}}`).
* `{saveOverride:{slot:3, text:'？？？', color, name/leader, lv, place, time, playtime, empty:true, loadEvent:'eventId'}, persist:false}` —
  changes what the save/load screen shows for a slot (`persist:true` also survives reloads/title screen; `loadEvent` runs that
  event when the slot is loaded). `{saveOverride:{slot:3, clear:true}}` removes it.
* `{fakeReset:{lines:['ERROR…','REBOOT'], linesTime, glitchTime, blackTime, title:true, titleOpts:{...fakeTitle opts}, music}}` — crash/reset fake-out.
* text tokens with real time / save info (§ tokens) and conditions `hour`, `saveCount`, `hasSave`.
* `{gameOver:true}` (real game over) · `{toTitle:true}`

Custom commands: `GAME.ev.register('name', async (cmd, ctx)=>{...})`.

---------------------------------------------------------------------------------------------------
## 6. Characters — `GAME.def.chars[id]`
```js
D.chars.hero={name:'レイ', sprite:'rei', job:'knight', lv:1, row:'front',
  base:{hp:60,mp:8,str:12,mag:4,vit:10,spr:6,agi:9,luck:6},          // level-1 stats
  growth:{hp:14,mp:1.5,str:1.6,mag:.5,vit:1.3,spr:.8,agi:.7,luck:.4},  // per level (fractions accumulate)
  equip:{weapon:'bronzeSword', offhand:'buckler', head:'cap', body:'leather', acc1:null, acc2:null},
  learned:['sp_fire'], slots:['ab_steal'], skills:['cure'] /*always-known skills*/, learnAt:{5:'ab_x'} /*learn at level*/,
  jobs:{knight:{jp:0,lv:0}}, equipAlways:['sword'], weak:['dark'],
  ai:[...] /* used when this char is a battle guest; same rule format as enemy AI (targets mirrored) */};
```
Stats: `stat = floor((base + growth*(lv-1)) * job.mods[stat]/100) + equipment + gems + traits`. Derived: `atk` (weapon, or
str/2 unarmed), `def = armour def + vit/2`, `mdef = armour mdef + spr/2`, `eva = eva + agi/4`, `meva = meva + spr/4`.
EXP to next level: `8*lv² + 12*lv` (override `GAME.def.rules.expNext`). Every surviving member gets the full EXP/JP/AP.
Roster ≤ 8 (`rosterSize`), active party ≤ 4 (`partySize`); battle shows up to 4 members + guests.

---------------------------------------------------------------------------------------------------
## 7. Jobs, commands, abilities
```js
D.jobs.knight={name:'ナイト', desc:'…', mods:{hp:120,mp:60,str:120,mag:70,vit:115,spr:90,agi:95,luck:100},
  equip:['sword','shield','helm','heavy','acc'],   // equip categories
  commands:['steal'],                            // innate battle commands (besides fight/item/extras)
  innate:['ab_cover'], traits:['powerUp'],        // always-active abilities / traits for this job
  noFight:false, slots:2,                         // free ability slots (default config.abilitySlots)
  abilities:[{id:'ab_cover',jp:10},{id:'sp_cure',jp:20}, ...]};   // learned in order; job level = number learned
D.commands.steal={name:'ぬすむ', kind:'skill', skill:'steal'};     // kinds: attack item defend row flee skill spells list summon
D.commands.white={name:'白魔法', kind:'spells', cats:['white']};  // spells: learned spell-skills of these cats (+ gem magic)
D.commands.songs={name:'うた', kind:'list', cats:['song']};       // list: learned skills of these cats (not blocked by silence)
D.abilities.ab_cover={name:'かばう', type:'reaction', traits:['cover'], desc:'…'};
D.abilities.ab_steal={name:'ぬすむ', type:'command', command:'steal'};    // slotting adds the command on any job
D.abilities.sp_cure={name:'ケアル', type:'spell', skill:'cure'};          // learning adds a skill (usable via a matching spells command)
D.abilities.ab_hp={name:'HP+20%', type:'passive', traits:['hp+20'], always:false /*true: active without slotting*/};
```
Ability types: `command`, `spell` (not slotted), `passive`, `reaction`, `support` (passive/reaction/support all just add `traits`).
Jobs may set `only:['charId',…]` (personal roles: hidden in the job menu for others and refused by changeJob).
Characters may list `commands:['cmdId']` (character-innate commands, shown on every job, no slot used).
A `list` command may carry `skills:['id',…]`: those skills are always available through it (in addition to learned skills of
its `cats`). A `spells` command with `gemSpells:false` never lists gem (語石) spells and does not suppress the generic
`magic` command, so gem spells stay under `magic` while the role command lists only its own spells.
Trait `mpSave:N` lowers MP costs by N %.
JP: each enemy gives `jp` (default 1); JP accrues to the current job and unlocks its abilities in order.
Battle command list = `fight` + job commands + slotted command abilities + command gems + `magic` (if magic gems and no spells
command) + `summon` (if summon gems) + `item` + `config.extraCommands`. Default commands: `fight item defend row flee magic summon`.

**Traits** (abilities, equipment, imbues, independent gems):
`hp+N` `mp+N` (percent) · `str+N` `mag+N` `vit+N` `spr+N` `agi+N` `luck+N` (flat; add `%` for percent, e.g. `str+10%`) ·
`resist:fire` `absorb:fire` `nullify:fire` `weak:fire` · `immune:poison` · `el:fire` (weapon element) · `equip:<cat>` ·
`dualWield` `double` (attack twice) `ignoreRow` `counter` (50% physical counter) `cover` · `autoHaste autoProtect autoShell
autoRegen autoReflect autoFloat autoBerserk` · `mpHalf mpQuarter` · `drain` (physical hits heal ¼) · `critUp` `powerUp`
`magicUp` `healUp` · `martial` (strong unarmed) · `expUp jpUp apUp goldUp stealUp` · `preemptive noBackAttack encHalf noEncounter`.

---------------------------------------------------------------------------------------------------
## 8. Items & equipment — `GAME.def.items[id]`
```js
// consumable (also used as an "effect spec", same keys as skills §9)
potion:{name:'ポーション', type:'item', target:'ally'|'allies'|'dead'|'enemy'|'enemies'|'self', hp:60, hpPct, mpRestore, mpPct,
        revive:.3, cure:['poison'], status:{haste:100}, power:40, el:'fire', fx:'explode', flee:true, use:'skillId',
        field:true /*usable from menu*/, battle:true, fieldEvent:'eventId', price:30, desc:'…', max:99, noSell}
// materials and key items
ore:{name:'鉱石', type:'material', price:40}, pass:{name:'通行証', type:'key'}
// equipment
sword:{name:'…', type:'weapon', cat:'sword', atk:18, hit:95, el:'fire'|['fire','holy'], onHit:{poison:35}, stats:{str:2},
       traits:['double'], twoHanded:false, ranged:false, sockets:2, links:[[0,1]], apRate:1, price, desc,
       only:['hero'], anyone:false, forge:{maxPlus:3, noSocket:true, upgradeCosts:[...]}}
mail:{name:'…', type:'armor', cat:'heavy', def:12, mdef:2, eva:0, meva:0, stats:{vit:1}, resist:['fire'], absorb:[], nullify:[],
      weak:[], immune:['poison'], traits:['autoRegen'], sockets:1, price}
```
Slots: `weapon offhand head body acc1 acc2`. Category→slot: `GAME.def.equipCats[cat]={name, slot:'weapon'|'offhand'|'head'|'body'|'acc'}`.
Defaults: `sword knife axe spear staff rod bow fist`(weapon) `shield`(offhand) `helm hat`(head) `heavy light robe`(body) `acc`.
A weapon may go in `offhand` when the character has `dualWield`. Equipment items are **instances** (forge level, sockets, links,
imbued traits/element, socketed gems) — `give` creates fresh instances.

---------------------------------------------------------------------------------------------------
## 9. Skills — `GAME.def.skills[id]` (spells, techniques, enemy attacks, summons, item effects)
```js
fire:{name:'ファイア', desc, mp:4, cat:'black', target:'enemy'|'enemies'|'ally'|'allies'|'self'|'dead'|'everyone'|'any',
      type:'magic'|'physical', power:24 /*magic: power + mag*2.4 - mdef; physical: percent of a normal hit*/,
      el:'fire', hits:1, ignoreDef, ignoreRow, crit:%, hit:%,
      heal:28 /*heal + mag*3*/, hp, hpPct, mpRestore, mpPct, revive:.25, cure:[...], status:{poison:80} | add:['slow'], chance:100,
      drain:true, drainRate:.5, fixed:500, gravity:25 /*% of current HP*/, percent:10 /*% of max HP*/, mpDmg:true,
      steal:true, scan:true, flee:true, magic:true /*silence & reflect apply; default: type!=='physical'*/, reflectable:true,
      fx:'fire', fxTime:.7, sfx:'fire', screen:'breath'|'beam'|'quake', field:true}
```
FX: `slash claw bite cast fire ice bolt heal holy dark water wind earth poison buff debuff reflect explode beam breath quake`;
custom: `GAME.def.fx.myfx=(ctx,f,p)=>{}` (p = 0..1 progress, f.x/f.y = target centre).
SFX: `cur ok no slash hit crit magic fire ice bolt wind earth water holy dark heal status buff die steal chest enc inn save door
stairs buy equip levelup join emote quake glitch forge flee boat airship`; custom `GAME.def.sfx.id=({tone,noise,now})=>{}`.
Gravity/percent skills fail on bosses. Undead (`enemy.undead`) take damage from healing.
Extra skill keys: `calc:(user,target,skill,battle)=>number` custom damage before elements (replaces power/fixed; `el` still
applies) · `effect:(user,target,skill,battle,res)=>{}` arbitrary per-target effect after the normal effects (may be async) ·
`items:{itemId:n}` item cost checked & consumed once per use (heroes) · `once:true` usable once per battle per character.
Battle helpers for effects: `GAME.battle.addStatus(unit,s)`, `.alive(unit)`, `.addEnemy(id,o)`, `.message(text,sec)`.

---------------------------------------------------------------------------------------------------
## 10. Gems — `GAME.def.gems[id]` (display name from `config.gemName`)
```js
fireGem:{name:'炎', type:'magic', el:'fire', status:'poison', ap:[0,20,60] /*cumulative AP per level*/, spells:[['fire'],['fira'],['firaga']],
         stats:{mag:+2, hp:-5 /*hp/mp are %, others flat*/}, price:300, color:'#7e7', desc}
allGem:{type:'support', support:'all'|'element'|'status'|'drain'|'counter'|'quick', ap:[0,40]}
stealGem:{type:'command', command:'steal'}
hpGem:{type:'independent', ap:[0,25,60], traits:[['hp+10'],['hp+20'],['hp+30']] /*per level: current level's list*/ | traits:['counter'] /*flat*/}
flare:{type:'summon', ap:[0,100], summons:[['summonFlare'],['summonFlare2']]}
```
* `spells`/`summons`: entry *i* unlocks at level *i+1* and accumulates. Equipment `sockets`/`links` define slots; a support gem
  affects the gem in the socket it is linked to:
  * `all` — single-target spells of the partner may target all (press ←/→ on the side in target select; damage ×0.6).
  * `element` — weapon: adds the partner's `el` to attacks; armour: resist (Lv1) / nullify (Lv2) / absorb (Lv3) that element.
  * `status` — weapon: adds partner's `status` on hit (20+10·Lv %); armour: immunity.
  * `drain` — partner spells drain HP. `counter` — when hit, chance to cast the partner's highest spell (or use its command). `quick` — partner spells refill ATB to 80%.
* AP: each enemy gives `ap` (default 1) to every gem equipped by survivors (× item `apRate`, × `apUp`).

---------------------------------------------------------------------------------------------------
## 11. Forge — stations `GAME.def.forge[id]` + recipes `GAME.def.recipes[id]`
```js
D.forge.smith={name, who:'かじや', greet, bye, upgrade:{max:3}|false, socket:true, link:true, imbue:['imbueFire'], craft:['craftPotion']};
D.recipes.imbueFire={kind:'imbue', name:'炎の付与', el:'fire', traits:['drain'], onHit:{poison:30}, types:['weapon'], cats:['sword'], gold:200, mats:{ore:2}, desc};
D.recipes.craftPotion={kind:'craft', make:'potion', n:2, gold:0, mats:{herb:2}};
```
Upgrade +1..+N raises atk/def/mdef by `statPct`% of base per level (min +1/level); costs from `config.forgeRules.upgradeCosts[plus]`
(per-item override `item.forge`). Sockets: `socketCosts[currentCount]` up to `maxSockets`. Link: joins the first two adjacent
unlinked sockets for `linkCost`. Materials are ordinary items (drop/steal them).
Recipes accept `if:cond` (hidden from the station until true). Craft `mats` may include equipment (an unequipped instance
is consumed), e.g. a base weapon for an upgraded one. Long choice lists (imbue) scroll (`G.ui.choice({rows})`, default 12).

---------------------------------------------------------------------------------------------------
## 12. Enemies, groups, encounters
```js
D.enemies.wyrm={name:'灰燼竜', sprite:'wyrm', lv:10, hp:900, mp:100, atk:22, str /*default atk*.6*/, mag:14, def:10, mdef:8, agi:10,
  eva:0, meva:0, hit:95, luck:5, exp:300, gold:300, jp:10, ap:10, boss:true, undead:false, float:false, scale:1,
  weak:['ice'], resist:[], absorb:['fire'], nullify:[], immune:['poison','sleep'] /*bosses default to stop/petrify/doom/confuse/sleep*/,
  status:['float'] /*permanent*/, traits:[],
  attack:{name:'かみつく', fx:'bite', el, onHit:{poison:30}, power:1, hits:1, ranged},
  drops:[{item:'scale', rate:100}], steal:[{item:'gem_hp', rate:30}],          // first successful roll wins; steal once
  ai:[ RULE... ], counter:[ RULE... ],
  phases:[{hpBelow:50, sprite:'wyrm_dark', name, say:['line'|{text,who,face}], ai:[...], stats:{atk:30}, heal:20 /*%*/, weak, resist, absorb, music, flash, event:script}],
  events:[ battle events (see battle command) ]};
```
**AI rule**: `{if:{hpBelow, hpAbove, turn /*own turn number*/, turnEvery, turnAfter, battleTurn, alone, allyDead, allyHurt:%, partyStatus, selfStatus,
notSelfStatus, phase, partyHpBelow, enemies:n, mpAbove, chance, flag|cond}, chance:%, once:true, use:'attack'|'skillId'|['a','b'] (random)|'nothing'|'flee',
seq:['a','b','c'] (cycles), target:'random'|'lowestHp'|'highestHp'|'self'|'all'|'allAllies'|'allyLowest'|'front'|'back'|'attacker'|'leader'|'strongest'|'noStatus',
say:'line'|[...], msg, free:true (no MP)}`. Rules are checked top-down each turn; first match acts.
Counters: `{if:{hit:'physical'|'magic'|'any', el:'fire'}, chance, use, target:'attacker'}`.
```js
D.groups.g_boss={enemies:['wyrm', {id:'imp', x:80, y:200, lv:5}], boss:true, noFlee:true, bg:'lava', music:'boss', events:[...]};
D.encounters.plains={rate:22 /*avg steps*/, lv:[1,3] /*optional level range (stats scale)*/, bg:'field', music,
  groups:[['g_slimes',10],['g_imps',5],{g:'g_rare', w:1, if:'chapter2'}]};
```
Battle backgrounds `GAME.def.bgs`: built-in `field forest desert snow swamp sea night cave lava castle dungeon town void otherworld`;
custom: `{base:'field', sky:['#..','#..'], far, near, ground:[..,..], specks:[..,..], clouds, stars, trees}` /
`{kind:'cave', lava, mid, low, ridge, floor}` / `{kind:'indoor', wall, mortar, floor:[..,..], pillar, banner}` / `{kind:'sea'|'void', ...}` /
`{draw(g,W,H){...}}` (512x304).

**Battle rules**: ATB (Wait = time stops while a sub-menu/target is open; Active = never stops; config menu). Back row: half physical
damage dealt/taken unless ranged/`ignoreRow`. Preemptive/back attacks on random encounters. Statuses (all editable in
`GAME.def.statuses`, `time` = battle seconds, `persist` = survives battle): poison (persist; also field steps), sleep, silence,
blind, confuse, berserk, stop, petrify (persist, counts as KO), doom (countdown `count` ticks of 3 s), ko, haste, slow, protect,
shell, regen, reflect, float. Elements: `fire ice bolt water wind earth holy dark poison` (`GAME.def.elements`, add freely).
All formulas live in `GAME.rules` (`physDamage magDamage healAmount critChance physHit statusHit atbRate fleeChance stealChance
poisonTick regenTick enemyScale expNext`) — override any via `GAME.def.rules.name=function(...)`.

---------------------------------------------------------------------------------------------------
## 13. Shops
```js
D.shops.weapons={name:'武器屋', who:'ぶきや', greet, bye, sell:true, sellRate:.5,
  stock:['sword', {id:'mythril', price:900, if:'chapter2'}], stockIf:[{if:{var:'chapter',gte:3}, add:['blade'], remove:['sword']}]};
```
One shop can mix items, equipment and gems. Buying equipment shows ▲▼＝ for each party member.

---------------------------------------------------------------------------------------------------
## 14. Vehicles — `GAME.def.vehicles`
Defaults: `boat:{name, sprite:'boat', music:'ship', speed:1.25, on:'boat', enc:'tableId'|false}`,
`airship:{sprite:'airship', music:'airship', speed:2, fly:true}`. Board by walking into / pressing OK on the vehicle; the boat
moves on `boat` tiles and you disembark by moving onto walkable land; the airship flies anywhere (not `noFly`), lands with OK on
`land` tiles, has no encounters and ignores warps. Place with the `vehicle` event command. Boat encounters use the zone's
`boatEnc` or the vehicle `enc` table.

---------------------------------------------------------------------------------------------------
## 15. Music — `GAME.def.songs[id]`
```js
D.songs.theme={bpm:96, loop:true, ch:[
  {w:'square', v:.05, s:'E5:2 G5:2 C6:3 B5:1 | A5:4 R:4'},   // note:eighths, R = rest, | ignored
  {w:'triangle', v:.17, s:'C3:4 G3:4'},
  {w:'noise', v:.03, s:'C6:2 R:2 C7:2 R:2'}]};             // drums: pitch = filter centre
```
Waves: square triangle sawtooth sine noise. Built-in: `title field town cave battle boss victory gameover ending castle dungeon ship
airship sad tension mystery otherworld fanfare`. Channels loop independently (keep their lengths equal).

---------------------------------------------------------------------------------------------------
## 16. Credits — `GAME.def.credits[id]`
`{lines:['text', {text:'STAFF', size:24, color:'#ffe890', gap:20}, {party:true}, {sprite:'rei'}], speed:36, music:'ending', bg:'night', end:'おしまい', fake:false}`.

---------------------------------------------------------------------------------------------------
## 17. Controls
Arrows/WASD move & select · Z/Enter/Space OK/talk · X/Esc cancel / open menu · Shift or hold X while moving = dash
(config: always dash) · Q/E switch character in equip/gem/status · M mute · touch pad on coarse pointers. Menu save is
available on save points, on maps with `save:true`, or always with `config.saveAnywhere` (and in `#debug` mode).

---------------------------------------------------------------------------------------------------
## 18. Debug / QA API — `window.GAMEDEBUG`
URL hash `#debug` shows an overlay (scene, fps, map, position, battle state; toggle with ` or F9) and allows saving
anywhere. `#new` starts a new game immediately; `#pack=name` selects a content pack.

| call | |
|---|---|
| `info()` | `{scene,map,x,y,dir,moving,vehicle,events,lock,ui,gold,party,battle:{phase,turn,cmd:{who,stage,cmds},enemies,heroes}}` |
| `newGame()` `toTitle()` | (do not `await` newGame inside `page.evaluate` — it waits for dialogue) |
| `warp(map,x,y,dir)` | |
| `setFlag(k,v)` `getFlag(k)` `setVar(k,v)` `getVar(k)` | |
| `giveItem(id,n)` `takeItem` `giveGold(n)` `giveAll(n)` | items/equipment/gems |
| `addMember(id,{lv})` `removeMember(id,keepEquip)` `setParty([ids])` `setLevel(who,lv)` (who = id or 'all') | |
| `setJob(who,job)` `unlockJob(id)` `unlockAllJobs()` `learn(who,ab)` `giveJP(who,n)` `giveAP(n)` `heal()` | |
| `startBattle(group,opts)` `winBattle()` `loseBattle()` `battle()` | startBattle returns a promise (don't await it in evaluate) |
| `runEvent(idOrScript)` | returns a promise that resolves when the event ends |
| `godMode(on)` `noEncounters(on)` `encounterNow()` | |
| `save(slot)` `load(slot)` `clearSaves()` | |
| `seed(n)` | deterministic RNG for gameplay (0 = Math.random) |
| `textSpeed(1-5)` `battleSpeed(1-5)` `atb('wait'|'active')` | 5 = fastest |
| `press(key,ms)` `tap(['up','ok'])` | logical keys: up down left right ok cancel run prev next menu |
| `idle(timeout)` | resolves true when no event/UI/movement/fade is active |
| `ents()` `maps()` `stats(id)` `char(id)` `ui()` `validate()` `glitch(t,p)` `state()` | |

Recommended Playwright pattern: serve `game/`, route a wrapper page that puts `index.html` inside
`<!doctype html><html><head><meta charset="utf-8"></head><body>…</body></html>`, wait for `GAME.ready`, drive with real
keyboard events (`z`, `x`, arrows) and the hooks above, and read the canvas with `document.getElementById('scr').toDataURL()`.

---------------------------------------------------------------------------------------------------
## 19. Engine APIs useful from `{js:fn}` commands
`G.state` (save data: flags, vars, gold, items, equips, gems, chars, roster, party, jobs, map/x/y, opened, npc, vehicles, notes, config, meta) ·
`G.sys.*` (give/take/count/join/leave/stats/equip/changeJob/gainExp/gainJP/save/load/cond/interp …) · `G.field.ent(id)` ·
`G.ui.say/choice/titleCard/toast` · `G.fx.fade/flash/shake/tint/glitch` · `G.audio.play/stop` `G.sfx(id)` · `G.battle.B` (current battle).

---------------------------------------------------------------------------------------------------
## 20. Adding content — checklist
1. Create `data/<pack>/…js` files; list them in `data/manifest.js` (set `default`).
2. `config` (title, start map/party/jobs, saveKey).
3. Art: recolour/compose sprites and monsters; tilesets if needed.
4. Data: elements/statuses (optional), skills → abilities → jobs/commands → items/equipment → gems → recipes/forge → chars →
   enemies → groups → encounters → shops → maps → events → credits → songs.
5. Load the page with `#debug`, open the console: the validator must report no warnings; play-test with GAMEDEBUG.

The `data/demo.js` pack is a compact working example of every feature (town with shops/inn/forge/NPC behaviours/meta NPC,
world with zones, boat, airship and a portal to a second world, two-floor dungeon with a multi-phase boss + guest ally).

---------------------------------------------------------------------------------------------------
## Chapter additions
* **Menu labels via `GAME.def.text`** (chapter 1): the field-menu entries read `text['menu_'+key]` before their default
  (`menu_item menu_skill menu_equip menu_gem menu_job menu_ability menu_status menu_order menu_notes menu_config menu_save`),
  and the role screen header reads `text.menu_curJob` (default 'いまのジョブ：'). ch1.js sets `menu_job:'ロール'`,
  `menu_curJob:'いまのロール：'`.
* Chapter 1 → 2 hand-off (content convention, no engine change): `ch1.js` ends with var `chapter`=2, flag `f_c1_done`, the
  party riding the boat (渡し亀) on `world_main` at (33,23) heading south, then `{call:'ev_c2_start'}` if that event is defined
  and non-empty; otherwise it lands the party at `ferry_s` (6,5).
* **Prologue (chapter 0) engine hooks** — all additive, default behaviour unchanged when unused:
  * `G.audio.setRate(r)` / `G.audio.rate`: playback rate of the current song (tempo and pitch together, tape-speed effect;
    1 = normal). Content tweens it (e.g. 1 → .5) and must set it back to 1.
  * `config.titleScene`: scene object used instead of the built-in title by `boot.js` and `G.scenes.toTitle()`.
    `ch0_art.js` sets it: fake logo + fake title while no main-story save exists, the mid title afterwards. Once
    `G.sys.readMeta().trueTitle` is set **and** `config.trueTitleScene` exists, that scene is used (chapter 6 / epilogue).
  * `config.afterSave(slot)` (async): called by the save menu after a successful save (ch0 uses it for the
    protagonist's save line, M08, table `text.p_saveLines[chapter]`, and to drop the fake-save slot label).
  * `config.gameOverInfo()` → `{text, sub, color}` for the real game-over screen (ch0: M09 line, table
    `text.p_gameOverLines[chapter]`; later chapters may add rows to both tables).
* **Prologue content helpers (`data/main/ch0_art.js`, `GAME.ch0`)**, usable by every chapter:
  * event command `{narr:'text\nline'|[pages], y, red:true, auto:sec}` — the gold-framed centred narration window
    (〈完〉's voice; `red` for the red variant).
  * event command `{cine:{zoom, zx, zy, eyelid, close, closeA, crack, curtain, spot, letter, red, glow, slash}, time, wait}`
    tweens the cinematic overlay (layer `under`: above the map, below fades and windows). `zoom` magnifies the screen
    around (`zx`,`zy`); `eyelid` 1 = closed; `close` = portrait id drawn as a big close-up with `closeA`; `curtain` 1 =
    stage curtain down; `spot` with `GAME.ch0.cine.spots=[{x,y,r}]` (screen px or functions) = spotlight darkness;
    `crack` = glass-crack overlay; `red` = red flash. `GAME.ch0.resetCine()` clears everything.
  * `GAME.ch0.cover(col,a)` / `uncover(sec)` / `coverFade(col,sec)`: a full-screen colour sheet on layer `over` that hides
    scene changes (battle end, warps) while dialogue windows pushed later still show above it.
  * `GAME.ch0.tip(text)` tutorial box, `GAME.ch0.bossGauge({name,max,value:fn})` battle HP gauge,
    `GAME.ch0.cutLine(who,a,b)` (a line shown for a blink, then rewritten), `GAME.ch0.slam()` mid-title slam (M07),
    `GAME.ch0.drawMidTitle(ctx,t)`.
  * Custom SFX: `p_jingle p_buzzer p_shakin p_flip p_pon p_jaan p_steps p_crack p_break p_crow p_curtain p_lift p_type p_rewind`.
* Chapter 0 → 1 hand-off: `ch0.js` ends with flag `f_p_done`, var `chapter`=1, party シオリ/ミルカ/ホネスト, player warped
  to `world_main` (31,5) facing down with enter events. Also fixed in `db_jobs.js`: role commands of kind `list` without
  `cats` now default to `cats:[commandId]` (their techniques were not listed in battle).
* **Chapter 2 engine hooks** (additive; maps without `tileIf` behave exactly as before):
  * `map.tileIf=[{if:cond, tiles:[[x,y,ch],...], rects:[{x,y,w,h,ch}]}]` — conditional ground-tile changes applied at map
    compile (water gates, raised stage lifts). `G.tiles.tileSig(id)` gives the current condition signature; `G.field`'s map
    cache recompiles a map whose signature changed (so warps/loads always see the right layout).
  * event command `{remap:true}` (and `G.field.remap()`): recompile the current map in place after a flag change (player and
    entities stay where they are).
* **Chapter 2 content helpers (`data/main/ch2_art.js`)**: commands `c2_goal c2_day c2_memo c2_deduce c2_meter c2_load
  c2_party c2_spot` (see the file header); `G.menu.shop` is wrapped to apply chapter-2 price rates (festival day −10 %, a
  bakery discount flag) — other chapters are unaffected. `D.text.p_saveLines[2|3]` / `p_gameOverLines[2|3]` rows are set.
* Chapter 1 → 2 hand-off as implemented by `ch2.js`: `ev_c2_start` runs on the turtle, removes the `boat` vehicle and lands
  the party at `ferry_s` (6,5). The world-map capital warps are closed while var `chapter`==2 (gate trigger instead).
* Chapter 2 → 3 hand-off: `ch2.js` ends with flags `f_c2_done f_c2_betrayal`, var `chapter`=3, party `shiori milka patty`
  (`honest` left the roster with `keepEquip:true` — his equipment and its gems are still on him), all members alive (HP ≥ 1),
  player warped to `castle_b1` (15,4) facing down while the screen is black. Then `{call:'ev_c3_start'}` if that event is
  defined and non-empty; otherwise it fades in, runs enter events and calls `ev_c3_jail_start` (setting `f_c3_jail`).
  S-line flags left for chapter 3: `f_s1_2` (+`f_s1_2_bad`), `f_s2_2`, `f_s3_2`, `f_s4_2`/`f_s4_3` (var `c2_inn_nights` =
  nights paid with the tax), `f_s5_2`, `f_s6_2`, `f_s7_2a`/`f_s7_2`; quests `f_c2_x01_take`/`f_x01`, `f_c2_yukime`.

* **Chapter 3 engine hooks** (additive; nothing changes when unused):
  * `G.field.tickHooks` — array of `fn(dt)` called every field-scene tick (errors are caught and logged). ch3 uses it for
    the jail / patrol "line of sight" watchers.
  * `D.config.extraSaveSlot(mode)` — optional function returning a header object (`{slotLabel, leader, lv, place,
    playtime, time, party, text, color, msg, pick}`) or null. When it returns a header the save/load list shows a 4th,
    display-only row (rows shrink to 94 px). Choosing it plays `no` and shows `msg`; if the header has `pick:async(mode)`
    that is called instead (return a slot number / `true` to close the menu). ch3_art.js sets it (M12 fake slot, shown
    while flag `f_c3_done` and var `chapter` 3–5, or on the title via meta key `c3FakeSlot`); later chapters may wrap it
    or set flag `f_c3_noFakeSlot` / clear the meta key.
* **Chapter 3 content helpers (`data/main/ch3_art.js`, `GAME.ch3`)**: commands `c3_goal c3_page c3_flash c3_botsu c3_fakego`
  (see the file header), `GAME.ch3.white()/unwhite()` full-screen white sheet. ch3.js registers `{faceAll:dir}`.
* Chapter 3 → 4 hand-off (`ch3.js`): flags `f_c3_done f_c3_conqueror f_c3_king f_c3_king_awake`, var `chapter`=4, roster
  `shiori milka patty honest lisette` (all HP ≥ 1, party = the player's last formation), screen black, the chapter-4 title
  card already shown. Then `{call:'ev_c4_start'}` if defined and non-empty; otherwise warp to `world_other` (6,4), fade in
  and call `ev_c4_fall_point` if defined. S-line flags set in ch3: `f_s1_3 f_s2_3 f_s3_3a f_s3_3 f_s4_3b f_s5_3 f_s6_3 f_s7_3
  f_s8_3`; side: `f_c3_marina f_c3_x02_take f_x02 f_c3_x02_paid`.

* **Chapter 4 engine hook** (additive): `D.config.heroUnitHook(u, c, guest)` — optional, called at the end of `heroUnit` in
  `js/battle.js` (after statuses/auto-traits) for every hero / guest battle unit; may adjust `u.st` for that battle only.
  ch4.js uses it for ラフ（仮）'s ±20 % 力〜運 variance per battle (off once flag `f_rough_hired` is set).
* **Chapter 4 content rules (`ch4.js`, content-level wraps, chainable)**: the `narr` command is skipped on 没界 maps
  (`world_other botsu_* debug_room botsu_casino graveyard_* return_gate unimpl_*`) unless the command has `force:true` (M14);
  `G.sys.commandsOf` drops the `shiori` command while flag `f_shiori_disabled` is set (chapter 6 clears it);
  `D.config.extraSaveSlot` is wrapped so the fake slot has a `pick()` in `debug_room` while var `c4_viewer` is 1 (M16);
  `D.text.p_saveLines[4]` (「このセーブは（仮）です」 on 没界 maps) and `p_gameOverLines[4]` are set; the `world_other`
  warp to `graveyard_outer` gets `if:{any:[{var:'chapter',ne:4},'f_c4_flashback']}` (unchanged in other chapters).
* **Chapter 4 content helpers (`data/main/ch4_art.js`, `GAME.ch4`)**: commands `c4_goal c4_doc c4_cg c4_map c4_airship
  c4_white c4_slot` (see the file header), `GAME.ch4.legionHud()` (B12 recorded-HP window), `GAME.ch4.cgOff()`;
  sprites `c4_bubbles c4_pokko_bubble c4_letter c4_mirror c4_botsugon_field c4_legion_field c4_nocturne`.
* Chapter 4 → 5 hand-off (`ch4.js`): flags `f_c4_done f_c4_lisette_betray f_shiori_disabled f_c4_airship f_kaito_named`
  (+ the chapter flags listed in the file header; S-line flags `f_s1_4` (item `k_pokko_line`) and `f_s4_4`), var `chapter`=5,
  roster `shiori milka patty honest rough` (`lisette` left with `keepEquip:true` — her equipment stays on her), party = the
  first four of `shiori milka honest patty rough`, `chars.shiori.sprite='shiori_noribbon'`, `chars.rough.name='ラフ（仮）'`,
  hero name vars `c3hero`/`c4hero`/`heroName` = 'カイト', vehicle `airship` on `world_main` (53,28), key items
  `k_airship_key k_lisette_letter k_return_seal k_yakufuda4` (roles `gambler editor` unlocked), player on `kanna` (5,12)
  facing down, screen black, the chapter-5 title card already shown. Then `{call:'ev_c5_start'}` if defined and non-empty;
  otherwise it fades in and runs enter events.

## Art additions
* **Explicit-frame heroes** (`js/sprites.js` `heroSet`, additive; old `F/S/B`+overlay heroes unchanged): a `type:'hero'`
  sprite may carry `frames:{front:[stand,stepA,stepB],side:[...],back:[...]}` (full 16x24 rows; 3 frames → walk order
  stand,A,stand,B; 1/2/4 also accepted), `poses:{stand,step,attack,cast,kneel,ko,…}` (full rows, 28x26 battle frame,
  anchor `poseAnchor` [18,25] source px) and `opt` (passed to `spr`, e.g. `{ol:false}` for hand-drawn outlines).
  Missing core poses fall back to `stand`. `F/S/B` are still set (stand frames) for code that reads them.
* **Optional extra battle poses** (`js/battle.js`): `victory` (+`victory2`, alternated) on the victory screen, `hurt`
  while shaking from a hit, `item` when a hero uses an item, `defend` while defending. Sprites without them behave as before
  (victory alternates cast/stand; item uses cast).
* Main pack: `shiori`, `mirka`, `honest` are redrawn in this format (`art_party.js`, builder `hero2` + `shioriSet/mirkaSet/
  honestSet`, flat hand shading, no auto outline); their portraits are redrawn at the end of `art_portraits.js` (same ids and
  expressions). `shiori_gold`/`shiori_noribbon` follow the new art; other overlay variants still use the previous art, kept
  as `honest_v1` for `tr_skeleton`.
* **Larger character frames**: explicit-frame heroes may use any frame size. Field frames are drawn bottom-centred on the
  tile (feet on the tile bottom when the last row is blank; taller sprites overlap the tile above); battle poses use the
  spec's `poseAnchor` (bottom centre of the pose canvas). `shiori` (+ `_noribbon _gold _hero _white …`) now uses 32x34
  field frames and 60x42 battle poses built from a supplied reference sheet; `mirka` and `honest` share that skeleton (same sizes, `poseAnchor` [30,41]).
  The data is generated (`TRIO` in `art_party.js`); portraits for the three come from the same art via
  `GAME.art2.trioPortraits()` (called from `art_portraits.js`).
* **Battle hero layout** (`js/battle.js` `heroXY`, additive): `config.battleHeroLayout={y0,y1,sp}` places the party slots
  from y0 down to at most y1 with spacing ≤ sp (default layout unchanged when absent). The main pack sets
  `{y0:160,y1:292,sp:56}` in `art_party.js` so the larger sprites stand on the ground line.
* **Reference-style townsfolk** (`js/sprites.js`, additive): if `GAME.def.npcStyle` exists, every `type:'npc'` sprite is
  composed from its frame templates (`heads[head][F|S|B]`, `bodies[body][F|S|B][walk 0-2]`, `cut`, fixed `pal` with `0` =
  outline) using the same palette letters as before; `small:n` (children, dwarves, goblins) removes n torso rows;
  `classic:true` keeps the old 16x24 part sprites. `G.gfx.npcRows(spec,dir,frame)` returns the composed rows.
  The main pack sets it in `art_npc.js` (26 head styles; 14 cape-less villager bodies: tunic robe dress shawl armor armor_cape caped apron apron_dress overalls sailor chef child child_dress — the old body names map onto these, and roles are re-mapped there); NPC portraits are regenerated from the same sprites
  (`GAME.art2.npcPortraits()`, called at the end of `art_portraits.js`). All party members and their variants use the
  explicit-frame hero format (`HERO_DATA` in `art_party.js`, run-length rows decoded by `GAME.art2.unrle`).

---------------------------------------------------------------------------------------------------
## Art additions — tile renderer (autotiling, objects, shadows)
All existing tile specs keep working unchanged (`draw`, `px`, `frames`, `lib`, `under`, flags). New optional fields:

* **`terrain`** — a ground class made with `GAME.tiles.art.terrain({...})` (or `'auto'`: take the most common neighbouring
  ground, falling back to tile `autoDefault` (default `'.'`); `'autoW'`: same among water terrains — bridges/piers).
  Terrains of higher `pri` spill into lower neighbours with an organic, world-noise edge (soft-min distance field over
  the 8 neighbours, `depth`/`rough`/`soft`, 1-px `rim`, `rimN` when spilling down, `rimWater`, outer `shadow`, receiving
  scale `recv`, per-side `dir:[n,e,s,w]`). `blend:false` = architectural (never blends). Water terrains (`water:true`,
  `shore:{foam,shallow,shallow2}`) draw shallow bands + animated foam along every land edge. Textures are tileable
  `paint(ax,ay,fr)` images (16 art px per tile, drawn 2x) sampled in world coordinates, or a custom `tex(g,x,y,c)`.
* **`obj(g,x,y,c)`** — drawn in a second pass after all ground; may overflow its cell (a 1-tile ring around each chunk
  is rendered, so overflow is seamless). **`tall:N`** px also draws the part above the cell in the `over` layer (tree
  canopies, roofs, peaks cover characters standing behind them). `objClip:'cell'` keeps it in-cell (used for `under`
  tiles: their own draw becomes the object over the blended ground). `objAnim` = frames of an overflowing object.
* **`cast:N`** — the tile drops an SNES-style shadow (N art px, light from upper-left) onto non-casting cells below/right.
  Tileset `shadowCol` sets its colour.
* **`ground(g,x,y,c)`** — extra in-cell painting after the blended ground.
* Context `c` adds `tile(x,y)`, `terr(x,y)`, `T` (resolved terrain), `h(salt)` (per-tile hash), `overlay` (true when a
  terrain texture is being drawn as a neighbour's spill).
* Tileset **`post:'white'`** converts whole chunks to the blank-page line-art look (`GAME.art2.whiteOf(id)` uses it).
* Builders: `GAME.tiles.presets.townSet(pal)` / `castleSet(pal)` / `worldSet(pal)` / `caveSet(pal)` return a full set from a
  palette (`TOWN_P`, `CASTLE_P`, `WORLD_P`, `CAVE_P` list the keys; town `roofStyle:'tile'|'thatch'|'snow'`, `roofs:[...]`).
  `GAME.tiles.build` exposes `mkGrass stoneTerr woodTerr waterTerr forestObj crownSpr mountainObj rugTex wallTop brickFace`.
  Wall tiles in town/castle/cave render a FACE when the tile below is not a wall, otherwise the wall TOP.
* Performance: chunks are still prerendered and cached (LRU 240); animated chunks use 4 frames at 3 fps (water/torches);
  idle frames pre-render one missing chunk/frame around the view, so walking never renders more than a few chunks at once.

---------------------------------------------------------------------------------------------------
## Audio additions
* **Synth upgrade** (song format unchanged, old songs still work): per-channel optional `inst` (instrument preset),
  `pan` (-1..1) and `fx` (echo/reverb send multiplier); song-level `echo:{time,fb,wet,rev}`. Presets (`G.audio.INST`):
  `lead square pulse pulse12 arp pluck flute ocarina musicbox bell celesta glock xylo harp piano epiano pizz strings tremolo
  pad choir organ brass horn reed guitar tribass bass slapbass cello tuba timpani drums raw`. Each has an ADSR envelope,
  optional detuned voices (chorus), lowpass with envelope/key tracking, FM, delayed vibrato. Without `inst` a default is
  chosen from `w`, volume and register; `inst:'raw'` keeps the plain old oscillator. `v` keeps its old meaning (loudness of
  the legacy wave). Drum channels (`w:'noise'`): C3 kick, D6 snare, C8 hat, G7 open hat, G4 tom, A7 crash, E7 rim (other
  pitches: low = kick, mid = snare, high = hat). Global chain: SNES-like feedback echo + small convolution hall, master
  lowpass + compressor. Lookahead scheduler (25 ms tick, 0.22 s ahead, 1.6 s when the tab is hidden); every note's nodes are
  disconnected when it ends (`G.audio.stats().voices`).
* **Songs from files.** `D.songs[id]={file:'music/x.ogg', loop:true, loopStart, loopEnd}` (seconds; may keep `ch` as a
  synth fallback). Source priority when a song is played: player assignment > `song.file` > `music/` folder (`music/index.json`,
  see `music/README.md`) > synth. Aliases share files (assigning `field_main` also covers `bgm07`). Files load async, decoded
  into an AudioBuffer (seamless loop points; `LOOPSTART/LOOPLENGTH/LOOPEND` tags honoured), very long files stream through an
  `<audio>` element. A file that fails to load falls back to the synth silently. Crossfade 0.7 s into/out of file tracks.
  `config.musicFolder` = folder path (default `'music/'`) or `false` to never fetch it.
* API (all old calls unchanged: `init play stop sfx tone noise setRate rate current muted toggleMute refreshVolume`):
  `play(id, force, {builtin, fade, preview})`, `stop(fadeSec)`, `getVolume('bgm'|'se')` / `setVolume(k, 0..10)` (device-wide,
  localStorage), `setUserTrack(id, blob|null, {name})`, `userTracks()`, `sourceOf(id)` → `{kind:'user'|'def'|'folder'|'synth'|'none', label}`,
  `nowPlaying()`, `matchFile(fileName)` → song id, `renderOffline(id,{seconds,sampleRate,bgm})` → Promise<AudioBuffer> (QA).
* **Music settings screen** (`js/music_ui.js`, `G.musicUI.open()`): field menu コンフィグ → 音楽設定, and a ♪ button under the
  canvas on the title scene. BGM / SE volume, track list (names from `D.songNames[id]`, number from the `bgmNN` alias;
  packs without names list all songs), per track: preview built-in / preview file / choose file / clear; bulk assign of
  many files matched by file name (`<id>`, `bgmNN`, leading number, track name, or an id contained in the name); clear all.
  Assigned files are stored in IndexedDB `jrpg_music/tracks` (falls back to session-only when unavailable).

