"""ARレースのランチャーアイコンを作る。 使い方: python3 ar-race/make-icon.py"""
from PIL import Image, ImageDraw

S = 1024
img = Image.new('RGB', (S, S), (18, 20, 24))
d = ImageDraw.Draw(img)
# コース（楕円のリング）
box = [130, 250, 894, 800]
d.ellipse(box, fill=(60, 62, 70))
d.ellipse([box[0] + 120, box[1] + 120, box[2] - 120, box[3] - 120], fill=(18, 20, 24))
# 縁石
for i in range(36):
    a0, a1 = i * 10, i * 10 + 10
    col = (220, 40, 40) if i % 2 == 0 else (240, 240, 240)
    d.arc(box, a0, a1, fill=col, width=22)
# チェッカーフラッグ風のスタートライン
for r in range(2):
    for c in range(4):
        x0 = 470 + r * 40
        y0 = 680 + c * 30
        d.rectangle([x0, y0, x0 + 40, y0 + 30], fill=(240, 240, 240) if (r + c) % 2 == 0 else (20, 20, 20))
# 車（黄色）
d.rounded_rectangle([600, 660, 800, 760], radius=30, fill=(255, 204, 0))
d.rounded_rectangle([650, 675, 740, 745], radius=16, fill=(30, 40, 64))
for wx in (625, 745):
    d.rectangle([wx, 640, wx + 40, 660], fill=(10, 10, 10))
    d.rectangle([wx, 760, wx + 40, 780], fill=(10, 10, 10))
# AR の文字の代わりに青い枠（カメラのフレーム）
for (x, y, dx, dy) in [(90, 90, 1, 1), (934, 90, -1, 1), (90, 934, 1, -1), (934, 934, -1, -1)]:
    d.line([x, y, x + dx * 140, y], fill=(79, 209, 255), width=34)
    d.line([x, y, x, y + dy * 140], fill=(79, 209, 255), width=34)
for name, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    import os
    p = f'ar-race/app/src/main/res/mipmap-{name}'
    os.makedirs(p, exist_ok=True)
    img.resize((size, size), Image.LANCZOS).save(f'{p}/ic_launcher.png')
print('ok')
