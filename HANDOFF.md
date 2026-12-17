# 引き継ぎメモ（作業方針と現状）

## 方針（ユーザー指示）
- **サブエージェントは使わない。** すべてメインのセッションが直接作業する（トークン節約のため）。
- 返答は日本語。ユーザーには物語のネタバレをしない（あらすじ・展開・仲間の加入/離脱・結末などを報告に書かない）。
- 作業はひとつずつ順番に、確認（Playwright 実行）は最小回数で。
- 区切りごとに `ccr-8aea929c-5pjeuy` ブランチへコミット＆プッシュ。

## プロジェクト
- ゲーム本体: `game/`（ビルド不要のブラウザ JS。`index.html` は doctype なしの Artifact 形式）
- エンジン解説: `game/ENGINE.md`（"Chapter additions" / "Art additions" / "Audio additions" 節を含む）
- コンテンツ: `game/data/main/`（README.md にマップID・NPC・フラグ規約、ASSET_IDS.md に絵/音ID）
- 設計書（ネタバレ）: `design/`（STORY_SPOILER.md, WORLD.md, SYSTEMS.md §17 難易度目標, chapters/ch0〜ch6, epilogue）
- 読み込み順: `game/data/manifest.js`

## 完成済み
- エンジン一式、DB、124マップ、タイル描き直し（境目のなめらか化）
- キャラ絵：ユーザー提供の参考絵（主人公）を基準に全員・服装違い・街の人を同じ絵柄/大きさ（約32x34）に統一。生成スクリプトは scratchpad/sprites/b/（消えている可能性あり。データは art_party.js / art_npc.js / art_portraits.js に格納済み）
- 音楽：曲ごとに音楽ファイルを割り当てる設定画面（コンフィグ→音楽設定）、`game/music/` フォルダ対応、内蔵音源の強化
- 物語イベント：序章(ch0)、第1章、第2章、第3章 完成（各章 `GAMEDEBUG.startChapter(n[,stage])` あり）

## 作業中
- 第4章：完成（最後のボスを弱体化: HP8000/攻72/魔56。後半イベントを通しで確認、エラー0）
- 第5章：完成（ch5.js。町のサブイベント・塔・偽エンディング・偽タイトル→第6章への受け渡しまで確認、エラー0。startChapter(5,'start'|'tower'|'flip'|'lisette'|'kaito'|'ending')）
  - 要バランス確認：3Fボス(c5_b13)の暗転(暗闇)が自動戦闘だと長期化、隠しボス霧の女王(c5_x03)は全体睡眠で自動戦闘が決着しない（人の操作では対処可のはず）
  - テスト補助：scratchpad/ch5/lib.js の adv は window._god / window._fast（敵HPを毎ループ3%削る）に対応

- 第6章：完成（ch6.js。startChapter(6,'start'|'roam'|'sword'|'kaito'|'endroll'|'final')。全イベント通し確認、エラー0。真タイトル(D.config.trueTitleScene)、栞の跡(c6_mark_*)で町の白色が消える、D.config.mapAlias(field.js)で world_main→world_white/world_main_c5）

## 残りの工程
1. （済）第4章〜第6章、エピローグ（epilogue.js。startChapter(7[,'true'])。通常/真エンディングとも最後のセーブ→真タイトルまで確認、エラー0）
2. （物語イベントは全章そろった）
3. （済）仕上げ：セーブ画面の並び、所持金表記、空の綴穴、オークの背丈（人以外のNPC絵は既存で問題なし）
4. （一部済）バランス：戦闘の経験値x1.5・お金x1.3（D.rules.expMul/goldMul）。第5・6章ボスを推奨装備の自動戦闘で検証（scratchpad/ch6/boss.js、CH=5|6 CASES=stage:group）。B14/B16/B17a-c は勝利、B13・B15 は自動戦闘だと残り10〜30%で負け（人の操作なら可の想定）。第3章最後のボスと序盤は未検証
5. 最終公開：複数ファイル Artifact として公開（`music/index.json` を含める）、ページ `<title>` をゲーム名に

## テスト方法
- `cd game && python3 -m http.server 8765` で配信し、Playwright で index.html を doctype 付きページに包んで読み込む（scratchpad の pw.js が雛形）。
- `#debug` で GAMEDEBUG 有効。`GAMEDEBUG.validate()` が `[]`、コンソールエラー 0 を確認。
- `page.evaluate` 内でブロックする GAMEDEBUG 呼び出し（newGame, startBattle, runEvent）は await しない。

## UX feedback pass (latest)
- Field: characters ~80% (`D.config.fieldScale`), big chests, gold arrow markers on doors/stairs/exits (`drawMarkers` in field.js).
- Battle: skill/item help moved to a full-width top bar (`helpBar`) with 対象 label; しおり shows a ribbon while a bookmark is set, ひらく greyed out / refused without one, context descs for はさむ/ひらく.
- Menus: description font 13/14 → 15.
- Rare enemies `data/main/metal.js`: m01–m03 silver inkwells (every hit = 1, crit 3; flee from 2nd action; big EXP/JP), added to encounter tables at low weight.
- Hidden awakening `data/main/kaikou.js` (keep secret from player): after f_c6_title, a successful ひらく at ≤25% HP (or 3rd successful ひらく) sets f_kaikou with an isekai-style SYSTEM window; adds しおり skill かきかえる (swap HP% between Shiori and one enemy, 1/battle; bosses lose at most 30% max HP).
- Game speed: F key / ≫ pad button / コンフィグ「ゲーム倍速」 cycles ×1/×2/×3 (G.timeScale, saved in localStorage 'gameSpeed'); input repeat uses real dt.
- Config カーソル位置 記憶/初期化 (st.config.cursor='memory'): battle remembers per-character last command, skill per command, item, enemy target (CMEM in battle.js, session-only).
- Battle repeat: R key / pad R → repeat the character's last action (LASTACT in battle.js; re-targets if the old target died; checks MP/items/silence). Hint line shown on the command window.
- Menu そうだん (data/main/hint.js): party member names the place of the next main-story step (STEPS lists per chapter; event/map located at runtime).
- Gold: D.rules.goldMul 1.3 → 2.
- Mobile: landscape layout (dpad left / buttons right of the canvas, CSS in index.html); portrait shows #rot overlay (try fullscreen+orientation lock, or 縦のまま遊ぶ).
- App (PWA): `python3 tools/build_app.py` regenerates game/app.html (doctype+viewport+manifest+SW register) and game/sw.js (offline cache, versioned by content hash). Re-run after any game change. Manifest: fullscreen + landscape. Root index.html redirects to game/app.html for GitHub Pages.
- Equip: gems move to the newly equipped piece (moveGems/toBag in systems.js; overflow → gem bag); equip screen row さいきょう装備 → SYS.optimizeEquip (weighted stat score, keeps trait accessories).
- Config ブースト (st.config.boost {exp,jp,gold,enc}): EXP/JP+AP/gold ×0/1/2/4 (battle.js reward), encounter なし/少ない/ふつう/多い (field.js rate). Config rows auto-shrink spacing.
