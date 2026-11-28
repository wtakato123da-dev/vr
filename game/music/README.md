# music/ — replace the built-in chiptune with audio files

Any song can be played from an audio file instead of the built-in synth. Three ways, highest priority first:

1. **In game (no files to copy):** コンフィグ → 音楽設定 (or the ♪ 音楽設定 button under the title screen).
   Pick a track → 「ファイルを選んで割り当て」, or 「まとめて割り当て」 to pick many files at once (matched by file name,
   see below). Files are kept in the browser (IndexedDB) and survive reloads. 「割り当てを解除」 goes back to the built-in music.
2. **Data:** `GAME.def.songs.my_song = {file:'music/my_song.ogg', loop:true, loopStart:12.5, loopEnd:96.0}` (seconds).
3. **This folder:** drop files here and list them in `index.json`:
   ```json
   { "files": { "field_main": "field.ogg", "bgm23": {"file":"battle.mp3", "loopStart": 3.2} },
     "scan": true, "probe": false }
   ```
   `files` may also be a plain array of file names (`["bgm07.ogg", "battle_main.mp3"]`), matched by name.
   `scan:true` additionally reads the folder's directory listing when the game runs on a local server
   (e.g. `python3 -m http.server`), so dropped files are found without editing the list.
   `probe:true` tries `music/<songId>.ogg|mp3|m4a|wav` for every song played (causes 404 lines in the console for
   songs without a file, so it is off by default).

## File names
`<songId>.<ext>` (e.g. `field_main.ogg`, `battle.mp3`) or the track number alias (`bgm07.mp3`, `BGM_7.ogg`,
`07 something.mp3`), or the Japanese track name shown on the settings screen. Song ids and numbers are listed in
`data/main/ASSET_IDS.md`. Formats: whatever the browser decodes — ogg/opus (not Safari < 17), mp3, m4a/aac, wav.

## Looping
Files loop seamlessly over the whole file, or between `loopStart`/`loopEnd` (seconds). `LOOPSTART` / `LOOPLENGTH` /
`LOOPEND` tags in samples (RPG Maker convention, in Ogg comments / ID3 TXXX / WAV) are read automatically.
Long files (lossy > ~5.5 MB, wav > 60 MB) are streamed instead of decoded to save memory; they loop over the whole file
only. Tracks that are not marked `loop` (victory, game over) play once.

Keep `index.json` in this folder when deploying (the game fetches it once; without it you get one 404 line), or set
`GAME.def.config.musicFolder=false` to skip the folder entirely. On `file://` the folder is not read (use the in-game
assignment instead).
