# ARレース

床や机の上に AR でレースコースを置いて、CPU の車 2 台と 3 周で競争する Android ゲームです（ARCore 対応端末が必要）。

- **遊び方**：床や机を映す → 「コースを置く」 → 「スタート」。左下の ◀ ▶ でハンドル、右下の「アクセル」「ブレーキ」で操作します。
- **コースの大きさ**：小（机の上）／中／大（床）から選べます。大きさごとに自己ベストが保存されます。
- **ダウンロード**：push すると GitHub Actions（`.github/workflows/ar-race-apk.yml`）がビルドし、リリース `ar-race-<ブランチ名>` に `ar-race.apk` を公開します。
- **手元でビルド**：Android SDK と Java 21 を入れて `cd ar-race && ./gradlew assembleDebug`

## ファイル

| ファイル | 内容 |
|---|---|
| `RaceActivity.java` | 画面、AR の準備、ゲームの進行（車の動き・周回・順位） |
| `Track.java` | コースの形（曲線）と、路面・縁石・木・観客席の 3D データ |
| `Mesh.java` | 箱や円すいを組み合わせた 3D の形と、その描画 |
| `BackgroundRenderer.java` | カメラ映像の描画 |
