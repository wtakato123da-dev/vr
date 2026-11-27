# カメラ距離計

スマホのカメラで物体までの距離を測る Web アプリです（`index.html` 1 ファイルのみ、ライブラリ不要）。

## 計測方法

| モード | 仕組み | 対応端末 |
|---|---|---|
| **サイズ法** | 大きさが分かっている物（A4用紙、カードなど）の両端に印を合わせ、ピンホールカメラモデル `距離 = 焦点距離 × 実寸 ÷ 画面上の長さ` で計算 | ほぼすべて |
| **傾き法** | 対象物の足元に十字を合わせ、傾きセンサーの角度とカメラの高さから `距離 = 高さ × tan(傾き)` で計算。距離を固定すると対象物の高さも測れる | 傾きセンサー付きのスマホ |
| **AR** | WebXR の hit-test で床や壁を認識し、カメラから面までの距離や 2 点間の長さを測る | Android Chrome（ARCore 対応端末） |

サイズ法は最初、一般的なスマホの画角（約 67°）を前提にしています。メジャーで測った距離に物を置いて「校正する」を使うと、お使いの端末に合わせて精度が上がります（校正値は端末に保存されます）。

## 使い方

カメラを使うため **HTTPS** で配信する必要があります。たとえば GitHub Pages を有効にして、
`https://<ユーザー名>.github.io/vr/` をスマホで開いてください。

ローカルで試す場合は `python3 -m http.server` で配信し、PC の `localhost` から開けます（スマホから使う場合は HTTPS が必要です）。

## アプリとしてインストール（PWA）

HTTPS で開いたあと、ホーム画面に追加するとアプリとして起動できます（全画面・オフライン起動対応）。

- **Android（Chrome）**：画面に出る「追加」ボタン、またはメニュー →「アプリをインストール」
- **iPhone（Safari）**：共有ボタン →「ホーム画面に追加」

`index.html` などを更新したときは、`sw.js` の `VERSION` を上げるとインストール済みのアプリにも反映されます。

## Android アプリ（APK）

[Capacitor](https://capacitorjs.com/) で Web アプリを Android アプリに包んでいます（`android/` フォルダ）。

- **ダウンロード**：GitHub に push すると GitHub Actions（`.github/workflows/android-apk.yml`）が APK をビルドし、リポジトリの「Releases」に `camera-distance.apk` として公開します。スマホで開いてダウンロード → インストールしてください（「提供元不明のアプリ」の許可が必要です）。
- **手元でビルド**：Android SDK と Java 21 を入れて `npm ci && npm run apk`
- **アイコンの作り直し**：`python3 scripts/android-icons.py`
- アプリ版の AR モードは ARCore を使ったネイティブ画面（`ArMeasureActivity`）で動きます。ARCore 対応端末が必要です。

## ほかのアプリ

- [ARレース](ar-race/README.md)：床や机の上で遊ぶ AR レースゲーム（`ar-race/`）
