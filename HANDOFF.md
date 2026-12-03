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
- 第4章 `game/data/main/ch4.js`（約62KB まで記述済み、途中で停止）＋ `ch4_art.js`、manifest/ENGINE.md/battle.js に未コミット変更あり → この引き継ぎ時点でコミット。
  - 入口 `ev_c4_start`（第3章の最後から呼ばれる）。終わりで `ev_c5_start` があれば呼ぶ。
  - 残り：未実装イベントの洗い出し（設計 ch4.md と events_stub.js の ch4 スタブを突き合わせ）、通し確認、ボス調整。

## 残りの工程
1. 第4章を仕上げる
2. 第5章、第6章、エピローグ（ch5.js / ch6.js / epilogue.js は空の雛形）
3. 仕上げ：人以外のNPC絵、セーブ画面の行の窮屈さ、通貨単位「L」の表記、宝石画面の点の描画ずれ
4. 通しプレイとバランス調整（SYSTEMS.md §17）。序盤のレベル/お金が低め、第3章最後のボスは手動確認が必要
5. 最終公開：複数ファイル Artifact として公開（`music/index.json` を含める）、ページ `<title>` をゲーム名に

## テスト方法
- `cd game && python3 -m http.server 8765` で配信し、Playwright で index.html を doctype 付きページに包んで読み込む（scratchpad の pw.js が雛形）。
- `#debug` で GAMEDEBUG 有効。`GAMEDEBUG.validate()` が `[]`、コンソールエラー 0 を確認。
- `page.evaluate` 内でブロックする GAMEDEBUG 呼び出し（newGame, startBattle, runEvent）は await しない。
