#!/bin/sh
# 画面で使う文字だけのフォントを作る。文章に新しい漢字を足したら実行し直す
# 使い方: pip install fonttools brotli && scripts/fonts.sh <元の ttf 3 つを置いたフォルダ>
set -e; cd "$(dirname "$0")/.."; T=$(mktemp); cat index.html src/*.js > "$T"
for p in dela:DelaGothicOne zen7:ZenKakuGothicNew-Bold zen9:ZenKakuGothicNew-Black; do
  python3 -m fontTools.subset "$1/${p%%:*}.ttf" --text-file="$T" --unicodes=20-7E,A5,2212,3000-30FF,FF01-FF5E --layout-features='*' --flavor=woff2 --output-file="fonts/${p##*:}.woff2"
done; rm "$T"
