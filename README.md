# VRM Viewer for Android

Android 向けの VRM ビューアです。three.js + [@pixiv/three-vrm](https://github.com/pixiv/three-vrm) を WebView 上で動かし、
ネイティブ側（Kotlin）でファイル選択・「アプリで開く」・スクリーンショット保存を担当します。

## 機能

- VRM 0.x / 1.0 の読み込み（端末内のファイルを選択、または他アプリの「開く／共有」から起動）。ZIP の場合は中の .vrm を自動で取り出し（複数あれば選択）
- **モデル一覧**: 開いたモデルはサムネイル画像付きで自動保存。ZIP に複数入っていても一覧から選択。次回起動時は前回のモデルを自動表示
- タッチ操作でカメラ回転（1本指）・ズーム（ピンチ）・平行移動（2本指）、顔アップ／上半身／全身、自動回転
- 揺れもの（SpringBone）・MToon マテリアル対応
- **表情**: ワンタップのプリセット（にっこり・おこる・ウインク・ドヤ など）、口の形（あいうえお）、おしゃべり口パク、細かいスライダー
- **モーション**: 内蔵32種（待機・手を振る・考え中・ダンス・ピース・ハート・投げキッス・カンフー構え・正拳突き・前蹴り・カンフー演武・拍手・敬礼 など）を
  なめらかに切り替え、速さ調整。VRMA（VRM Animation）ファイルの再生にも対応
- **ポーズ**: 手の形（パー・グー・ピース・指さし）、頭・腕・ひじ・足など部位ごとに角度を調整（モーションに上乗せ）
- **自作モーション**: 今の形を「コマ」として保存していくと、コマの間をなめらかにつないで再生。名前を付けて保存すると「⭐ マイモーション」から呼び出せる（どのモデルでも使える）
- **タップで反応**: 頭をタップすると照れる、体だとびっくり など
- 自動まばたき、カメラ目線、背景色切替、ライト強度、グリッド表示切替
- スクリーンショット保存（`Pictures/VrmViewer`）
- モデル情報（名前・作者・ライセンス）表示

## APK の入手

GitHub Actions が push ごとに APK をビルドします。
リポジトリの **Actions → Build APK → 最新の実行 → Artifacts → `vrm-viewer-apk`** からダウンロードし、
Android 端末で `VrmViewer.apk` をインストールしてください（「提供元不明のアプリ」の許可が必要です）。

> 「アプリはインストールされませんでした」と出る場合は、同じ名前の古い「VRM Viewer」を
> 設定 → アプリ からアンインストールしてから、もう一度インストールしてください。

## ローカルでビルド

Android Studio でこのフォルダを開いて実行するか、Android SDK を入れた環境で:

```sh
./gradlew assembleDebug
# -> app/build/outputs/apk/debug/app-debug.apk
```

## ビューア部分（Web）の開発

ビューア本体は `web/src/main.js`（モーション定義は `web/src/motions.js`）で、ビルド結果 `app/src/main/assets/viewer/viewer.js` はコミット済みです。
変更した場合は再ビルドしてください:

```sh
cd web
npm install
npm run build
```

`app/src/main/assets/viewer/` を任意の HTTP サーバーで配信すれば PC のブラウザでも動作確認できます
（ファイルのドラッグ＆ドロップにも対応）。

## 構成

```
app/src/main/java/.../MainActivity.kt   WebView ホスト、ファイル選択、Intent 受信、スクショ保存
app/src/main/assets/viewer/             ビューア (index.html / style.css / viewer.js)
web/                                    ビューアのソースと esbuild 設定
.github/workflows/build.yml             APK 自動ビルド
```
