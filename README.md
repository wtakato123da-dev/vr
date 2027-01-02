# 潮時シティ

ブラウザで遊べる、オリジナルの 3D オープンワールド・アクションゲーム。
運び屋ナギになって港町を走り回ります。**潮が引くと運河の底が近道になり、満ちると水上バイクの道になります。**

## 遊び方

```sh
npm start        # http://localhost:8080 (Node.js だけで動く。インストール不要)
```

| 操作 | キー | タッチ |
|---|---|---|
| 移動・運転 | WASD / 矢印 | 左スティック |
| 見回す | マウス (クリックで固定) | 画面をなぞる |
| 走る | Shift | スティックを倒しきる |
| 跳ぶ・登る / サイドブレーキ | Space | 跳ぶ・滑る |
| 乗る・降りる・話す | E | 乗降・話す |
| 格闘 (車では衝撃波) | F / クリック | 攻撃 |
| 飛行機: 出力 上げる・下げる / 機首と旋回 / 機銃 / ミサイル / 視点 | Space・Shift / WASD (S で上昇) / クリック / Q / C | 出力▲・▼ / 左の丸 / 機銃 / 追尾弾 / 視点 |
| 空の道具 (機体ごと): 技・変形・放水・投下・つる / 切離す | F またはクリック (技は WASD の向きで変わる) | 技・変形・放水・投下・つる |
| ヘリ: 上昇・下降 / 移動 | Space・Shift / WASD | 上昇・下降 / 左の丸 |
| 戦車: 主砲 / 機銃 / 照準 | クリック・F / Q 長押し / 右クリック・Z | 主砲 / 機銃 / 構える |
| 沈没船: 泳ぐ / 浮上 / 宝の方向とサメよけ | WASD (見ている向きへ) / Space / F | 左の丸 / 浮上 / 探す |
| スキー・スノーボード: 曲がる・前傾・止まる / ためて跳ぶ / 雪玉・グラブ | WASD / Space を離す / クリック・F | 左の丸 / ためて跳ぶ / 雪玉・つかむ |
| 銃の持ち替え / 構える / 撃つ / 込め直し | Q / 右クリック・Z / 左クリック・F / R | 武器 / 構える / 撃つ / 残弾の表示 |
| 名場面: 次の台詞 / とばす | Space・クリック / Esc | 画面を押す / とばす |
| トロッコ: 線路を移る・跳ぶ・伏せる・撃つ | A・D / Space / S / F | 左の丸 / 跳ぶ / 伏せる / 撃つ |
| 水のヒーロー: 変身 / 水弾 / 盾 / うず潮 / 大波 (本編のあと) | V / Q / Z / F 長押し / R | 変身 / 水弾 / 盾 / 攻撃の長押し / 大波 |
| 水の翼: ひらく / 昇る / 降りる / 急降下 (水のヒーローのとき) | 空中で Space 長押し / Space / E / F | 空中で「跳ぶ」長押し / 昇る / 降りる / 急降下 |
| 異世界の剣(鉛筆)と魔法: 剣 (三段) / 回転斬り / 炎・氷・雷・回復 | F・クリック / 長押し / Z・Q・R・V | 剣 / 剣の長押し / ゴウゴウ・カチコチ・ピシャーン・ポワワン |
| ニトロ (改造車) | Shift | ニトロ |
| マイカーを呼ぶ | G | メニューのボタン |
| メニューの分類を切り替える | 1〜9 / Q・E | 左 (縦画面では下) の丸 |
| 地図・視点・ラジオ・警笛・メニュー | M・C・R・H・P | 地図・視点・メニュー |

「最初から」を選ぶとキャラメイクから始まります。端末にある `.vrm` (VRM 0.x / 1.0) を主人公にもできます。ほかの登場人物 (町の人、物語の人、敵の幹部、通行人、ザコ敵) にも、メニューの「ステータス」→「キャラメイク」→「VRMモデル」で着せられます。通行人とザコ敵は近くの数人だけが着て、人数は選べます (重いと自動で減ります)。アプリ版では、VRM Viewer (7.9 以降) の一覧からも選べます。モデルの利用条件は、使う人が確かめてください。

ゲームパッドにも対応。進み具合はブラウザに自動保存されます。

## Android アプリ

[リリースページ](https://github.com/wtakato123da-dev/vr/releases/tag/shiodoki-apk) の `shiodoki-city.apk` をスマホで開いて入れます (初回は「提供元不明のアプリ」の許可が必要)。通信なしで遊べます。

`android/` は同じゲーム本体を包む薄い WebView アプリです。ゲームを直して push すると、GitHub Actions がビルドし、エミュレーターで起動を確かめてからリリースを更新します。署名鍵は個人配布用に同梱しています。ストアに出すときは公開しない鍵に替えてください。

## 中身

- `src/world.js` 街の生成、地形の高さ、当たり判定、海と空
- `src/actors.js` 車種、人物、車の物理、交通 AI
- `src/shops.js` 街の店の名簿 (二百あまりの店名、業種、営業時間)、割りあて、店構えと看板
- `src/interiors.js` 店の中 14 種類 (同じ業種の店は、看板と品書きと色を替えて使う)。用事は `main.js` の `SERVICE`
- `src/parlor.js` / `src/arcade.js` 遊技場の台の中身 / 操作と演出の順番 (出玉率は `node tests/parlor.mjs`) / `src/slot3d.js`・`src/pachi3d.js` 立体の台 (土台は `src/cab.js`、液晶の場面は `src/lcd.js`) / `src/counter.js` データカウンターとスランプグラフ / `src/keihin.js` 景品交換所 (景品は `KEI` に足すと増やせる)
- `src/fight.js` 格闘と敵の動き / `src/tune.js` 車の改造とマイカー (車庫は八台まで) / `src/showroom.js` 豪邸のガレージ (車庫の車を並べて眺める)
- `src/island.js` 東の島 (大橋、空港、航空基地) / `src/air.js` 飛行機とヘリの形と操縦、武装、敵機 / `src/sorties.js` 空の依頼の舞台
- `src/flock.js` 新しい十機種 (曲技機、グライダー、熱気球、垂直離着陸機、飛行艇、超音速機、ステルス機、輸送機、大型ヘリ、背負いロケット) の形と動き、風と上昇気流、落とし物とつり荷 / `src/skyjobs.js` 「翼の章」の仕事と飛行クラブの種目、できばえの採点 / `src/skyclub.js` 飛行クラブの受付 (階級、日誌、図鑑) / `src/skytale.js` 「父の航路」の場面
- `src/alps.js` 西の沖の雪山「白嶺岳」の地形、四つのコース、ゴンドラ、ふもとの村 / `src/slope.js` 滑りと跳び技、記録、ほかの滑走者 / `src/snowjobs.js` 雪の依頼 / `src/snowcup.js` 雪の大会 (スロープスタイル、ビッグエア、雪合戦レース、技くらべ)
- `src/dune.js` 北の砂漠「砂潮ヶ原」の地形・道・大橋 / `src/oasis.js` その建物 (月ノ井の町、三つの拠点、鉄砂砦、神殿、鉱山) / `src/sandlife.js` 砂嵐と住人
- `src/race.js` レースの十六コース (うち三つは土地をまたぐ長い道)、対戦・一騎打ち・杯・タイムアタック、道の読み上げ。`COURSES` に足すと増やせる
- `src/ruin.js` 地下遺跡「潮の神殿」の八つの罠と石板 / `src/cart.js` 鉱山のトロッコ (追撃、四台レース、計時)
- `src/war.js` 拠点の旗を取り返す紛争制圧、狙撃手カゲロウ、鉄砂砦、首領シャクドウ / `src/dunetale.js` 砂の章「乾いた海の心臓」の台本
- `src/hydro.js` 本編のあとの水の力 (変身、六つの技と段、合わせ技、評判) / `src/aqua.js` 水の見た目 / `src/kuromaku.js` 仲間のヒーローと「黒幕座」のヴィラン / `src/patrol.js` 街の事件とヒーロー編の仕掛け / `src/herotale.js` ヒーロー編の台本 (第1〜6話)
- `src/amano.js` 空の上の海「天ノ海」の地形と建物 / `src/skylife.js` その行き来、住人、波乗り輪くぐり / `src/ryu.js` 水の竜アマリュウ / `src/kuromaku2.js` 後編のヴィラン / `src/amatale.js` ヒーロー編 後編の台本 (第7〜12話) / `src/kotoba.js` 「ことばの出前」八つの短い物語
- `src/ehon.js` 紙細工の国「アルトコロ王国」の地形 / `src/kuni.js` その行き来、住人、宿屋と道具屋、異世界編の進行 / `src/ken.js` 剣と魔法、レベル / `src/mamono.js` 紙の魔物と宝箱 / `src/tenten.js` 四点王と魔王 / `src/isekaitale.js` 異世界編 前編の台本 / `src/isekaitale2.js` 後編の台本 / `src/uchikiri.js` 終わらせ屋ウチキリ / `src/yohaku.js` 余白の世界の鉛筆画
- `src/tsubasa.js` 水の翼 (飛びかた、急降下、空の輪くぐり三コース、ボツ鳥と大きな「お蔵入り」) / `src/tsubasatale.js` その台本 (前後編)
- `src/hwy.js` 湾岸大環状線の形 (一周約5kmの道すじ、四つの出入口の島、七本の連絡路、路面の高さと壁、道案内) / `src/expressway.js` その見た目 (路面、橋脚、標識、海底トンネル、潮風PA) / `src/hwylife.js` 左側を走り追い越しもする本物の車、環状線を追ってくる警備隊、潮風PAの人 / `src/medal.js` 立体の大型メダル台「潮騒コンボ」(カメラ、操作、抽選盤、大羅針盤の舞台) / `src/medalcore.js` その中身 (メダルと玉の物理、スロット、大漁タイム、航海記、五色の玉、ビンゴ、JP。描画なしでも動く) / `src/medallcd.js` 液晶と看板の絵 / `src/medalshow.js` 液晶の物語 (航海記の七章、大物リーチ、継続バトル、大羅針盤の賞) / `src/sex.js` 主人公の性別と呼ばれ方
- `src/guide.js` 次の仕事と目的地の案内
- `src/travel.js` ファストトラベルの行き先と移動
- `src/tv.js` テレビ局の番組 (クイズ、大追跡、玉合戦、ランキング)、`src/tvset.js` 建物とセット、`src/quizbook.js` クイズの問題
- `src/menu.js` メニュー (主人公・技・乗り物・物語・仕事・トロフィー・記録・設定) / `src/digest.js` あらすじと説明の文
- `src/trophy.js` トロフィー百五十五個と、集めた数でもらえる宝
- `src/cockpit.js` 一人称の視点 (車内と操縦席の模型、後ろが映る鏡)
- `src/toon.js` 人物のアニメ調の見た目 (二段の影、輪郭線、顔・体・髪の束・布のひだの形) / `src/guys.js` 男性の登場人物の目と前髪の割りあて
- `src/faces.js` 顔と表情 (目の描き方は三通り) / `src/locks.js` 束で作る髪型と前髪
- `src/roke.js` テレビ局の依頼 (旅番組のロケ、替え玉出演)
- `src/estate.js` 西浜の住宅地、タワー、邸宅の外観 / `src/home.js` 家の購入、室内、模様替えと増改築 / `src/furn.js` 家具の形と値段
- `src/sieve.js` 並んだ同じ形 (木、街灯、信号) と人のうち、見える分だけを描く
- `src/maker.js` キャラメイク (名前、体つき、顔、髪) / `src/vrm.js` VRM モデルの読みこみ、保存、姿勢と表情の写し。モデルは端末の IndexedDB にだけ置く
- `src/dress.js` 服と髪型の品ぞろえ、試着と着替えの画面 / `src/manes.js` 女性の登場人物の髪型の割りあて / `src/style.js` 彼女候補のイメチェン / `src/clothes.js` 服の部品の形 / `src/iro.js` 色えらび (虹色の面と明るさの帯、番号、最近の色) / `src/folk.js` 友人と恋人、会話、贈り物、お出かけ
- `src/guns.js` 武器と身につける品、照準、弾の行き先、撃ってくる敵 / `src/range.js` 射撃場と装備画面 / `src/hits.js` 銃の依頼の舞台 / `src/beasts.js` イノシシと大グマ
- `src/inaka.js` 隣町「凪野」の地形・道・道なりに走る AI / `src/village.js` その景色・駅・電車・踏切・住人
- `src/gym.js` ジムの鍛錬と技の成長 / `src/outdoor.js` 釣り・ダイビング・パラグライダー
- `src/wreck.js` 沈没船「千潮丸」(船内の当たり判定、宝、サメ) / `src/camp.js` 黒鉄島 / `src/tanks.js` 戦車 / `src/battles.js` 戦車の依頼 / `src/ship.js` 貨物船と銀行
- `src/fighters.js` 選手と大会の一覧 / `src/bout.js` 試合の土台 / `src/boxing.js` 拳闘 / `src/wrestle.js` プロレス / `src/career.js` プロボクサーの練習、減量、ランキング / `src/arena.js` 地下格闘技場、申込、トーナメント表
- `src/dates.js` デートの台本、途中のできごと、九人の物語、服の好み
- `src/heart.js` ヒロイン四人の人物帳、出会いの事件、その人だけのハプニング、悩みを聴く「心の声」
- `src/ally.js` 共闘のしくみ (ハチとトモシビ)。連作「相棒と灯」の台本は `src/missions.js` の末尾と `src/scenes.js`
- `src/park.js` 遊園地 (観覧車・大潮コースター・花火)。線路の検査は `node tests/coaster.mjs`
- `src/missions.js` 物語 20 話 (第13話の終章は結末が二つ、14話からは第四部「黒い潮」) と配達の副業。`MISSIONS` に手順を足すと話を増やせる
- `src/episodes.js` 本編二十話の導入・山場・エピローグの台本、題字と次回予告
- `src/scenes.js` 名場面の台本と敵の主要人物の姿 / `src/cinema.js` 場面を流す仕組み (カメラ、字幕、演技) / `src/villains.js` ボス戦の技と予告、運河の水門
- `src/oldtown.js` 沈んだ町「旧潮時」の地形と家並み、満ちてくる海、碑文、住人
- `src/main.js` 操作、カメラ、警備隊、毎フレームの処理
- `src/coach.js` 乗り物の形を組む道具と質感 (塗装・ガラス・めっき・灯り。映りこみは式で出す) / `src/bodies.js` 車・バイク・水上バイク・戦車の形 (近くの形と遠くの形) / `src/hull.js` 飛行機とヘリの部品 / `src/rail.js` 電車・ゴンドラ・トロッコ・コースター・砲塔・貨物船
- `src/spot.js` 狙撃の目印 (的の居場所、画面の外への矢印、構えた時の向き合わせ)
- `src/gfx.js` 画質の段と自動調整 / `src/lean.js` 塗りの計算と描く量を減らす工夫 (main.js の最初に読みこむ)
- `src/ui.js` / `src/audio.js` 画面表示 / 効果音とラジオ
- `src/citypop.js` オリジナル曲3つ(楽譜と音源の合成) / `src/music-worker.js` 裏での合成 / `src/mymusic.js` 自分の音楽ファイル / `src/jukebox.js` 音楽の画面
- `vendor/` Three.js r180 (MIT)、`three-vrm.min.js` は GLTFLoader と @pixiv/three-vrm 3.7.0 (MIT) を一つにまとめたもの (VRM を使うときだけ読む)、`fonts/` Dela Gothic One・Zen Kaku Gothic New (OFL、使う文字だけ。`scripts/fonts.sh` で作り直す)

街・車・人物・音はすべてコードで生成しています。

## テスト

```sh
npm test                  # 全部 (Playwright が必要)
npm test -- story drive   # 場面を選ぶ: story race shops parlor guards evade traffic drive
```
