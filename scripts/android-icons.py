"""Android のランチャーアイコンとスプラッシュ画像を生成する。

使い方: python3 scripts/android-icons.py   （リポジトリのルートで実行）
"""
import glob
from PIL import Image, ImageDraw

RES = 'android/app/src/main/res'
BG = (18, 20, 24)
Y, B = (255, 204, 0), (79, 209, 255)


def mark(size, scale, bg):
    """レンズ＋計測ラインのマーク。scale は 1024 基準の描画を何倍に縮めるか。"""
    S = 1024
    img = Image.new('RGBA', (S, S), bg)
    d = ImageDraw.Draw(img)
    c = S // 2
    k = scale
    d.ellipse([c - 250 * k, c - 250 * k, c + 250 * k, c + 250 * k], outline=B, width=round(36 * k))
    d.ellipse([c - 120 * k, c - 120 * k, c + 120 * k, c + 120 * k], outline=B, width=round(24 * k))
    d.line([c - 330 * k, c, c + 330 * k, c], fill=Y, width=round(44 * k))
    for x in (c - 330 * k, c + 330 * k):
        d.ellipse([x - 62 * k, c - 62 * k, x + 62 * k, c + 62 * k], fill=Y)
        d.ellipse([x - 20 * k, c - 20 * k, x + 20 * k, c + 20 * k], fill=bg if bg[3:] != (0,) else BG + (255,))
    return img.resize((size, size), Image.LANCZOS)


def circle_mask(img):
    m = Image.new('L', img.size, 0)
    ImageDraw.Draw(m).ellipse([0, 0, img.size[0] - 1, img.size[1] - 1], fill=255)
    out = Image.new('RGBA', img.size, (0, 0, 0, 0))
    out.paste(img, (0, 0), m)
    return out


for f in glob.glob(f'{RES}/mipmap-*/ic_launcher.png'):
    n = Image.open(f).size[0]
    mark(n, 1.0, BG + (255,)).save(f)
    circle_mask(mark(n, 0.9, BG + (255,))).save(f.replace('ic_launcher.png', 'ic_launcher_round.png'))
for f in glob.glob(f'{RES}/mipmap-*/ic_launcher_foreground.png'):
    n = Image.open(f).size[0]
    # アダプティブアイコンは 108dp 中の中央 66dp が安全領域
    mark(n, 0.6, (0, 0, 0, 0)).save(f)
for f in glob.glob(f'{RES}/drawable*/splash.png'):
    w, h = Image.open(f).size
    img = Image.new('RGB', (w, h), BG)
    m = mark(min(w, h) // 2, 1.0, BG + (255,))
    img.paste(m, ((w - m.size[0]) // 2, (h - m.size[1]) // 2))
    img.save(f)
print('done')
