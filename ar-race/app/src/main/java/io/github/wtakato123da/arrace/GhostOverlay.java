package io.github.wtakato123da.arrace;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.view.View;

/** 照準・画面外の敵の矢印・得点の文字・被弾の赤い光などを、映像の上に描く。 */
class GhostOverlay extends View {

    /** GL スレッドで作って UI スレッドに渡す、1 コマ分の表示内容。 */
    static final class Snapshot {
        boolean showCrosshair;
        boolean aimOnEnemy;
        float hitMarker;        // 0〜1：当たった印
        float muzzle;           // 0〜1：発射の光
        float damage;           // 0〜1：被弾の赤
        float[] arrows = new float[0];      // [角度, 近さ(0〜1)] の並び
        String[] texts = new String[0];     // 浮かぶ文字
        float[] textPos = new float[0];     // [x, y, 透明度, 色(0=黄 1=赤 2=水色)] の並び
        float bossHp = -1;                  // 0〜1、ボスがいないときは -1
    }

    private Snapshot snap = new Snapshot();
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint text = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path path = new Path();
    private final float density;
    private Paint vignette;
    private int vw, vh;

    GhostOverlay(Context c) {
        super(c);
        density = c.getResources().getDisplayMetrics().density;
        text.setTextAlign(Paint.Align.CENTER);
        text.setFakeBoldText(true);
    }

    void update(Snapshot s) {
        snap = s;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas c) {
        int w = getWidth(), h = getHeight();
        float d = density;
        float cx = w / 2f, cy = h / 2f;

        // 周りを暗く（不気味な雰囲気）
        if (vignette == null || vw != w || vh != h) {
            vw = w;
            vh = h;
            vignette = new Paint();
            vignette.setShader(new RadialGradient(cx, cy, Math.max(w, h) * 0.65f,
                    new int[] {Color.TRANSPARENT, Color.argb(60, 10, 0, 30), Color.argb(190, 5, 0, 15)},
                    new float[] {0.35f, 0.7f, 1f}, Shader.TileMode.CLAMP));
        }
        c.drawRect(0, 0, w, h, vignette);

        if (snap.damage > 0) {
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.argb((int) (150 * snap.damage), 220, 0, 0));
            c.drawRect(0, 0, w, h, p);
        }

        // 画面外の敵の方向
        for (int i = 0; i + 1 < snap.arrows.length; i += 2) {
            float a = snap.arrows[i], near = snap.arrows[i + 1];
            float dx = (float) Math.sin(a), dy = -(float) Math.cos(a);
            float rx = w / 2f - 34 * d, ry = h / 2f - 120 * d;
            float k = Math.min(rx / Math.max(Math.abs(dx), 1e-3f), ry / Math.max(Math.abs(dy), 1e-3f));
            float ax = cx + dx * k, ay = cy + dy * k;
            float s = (16 + 8 * near) * d;
            path.reset();
            path.moveTo(ax + dx * s, ay + dy * s);
            path.lineTo(ax - dy * s * 0.7f - dx * s * 0.4f, ay + dx * s * 0.7f - dy * s * 0.4f);
            path.lineTo(ax + dy * s * 0.7f - dx * s * 0.4f, ay - dx * s * 0.7f - dy * s * 0.4f);
            path.close();
            p.setStyle(Paint.Style.FILL);
            p.setColor(near > 0.6f ? Color.rgb(255, 60, 60) : Color.rgb(255, 204, 0));
            c.drawPath(path, p);
        }

        // 浮かぶ文字（+100 など）
        text.setTextSize(20 * d);
        for (int i = 0; i < snap.texts.length; i++) {
            float x = snap.textPos[i * 4], y = snap.textPos[i * 4 + 1], al = snap.textPos[i * 4 + 2];
            int col = (int) snap.textPos[i * 4 + 3];
            int rgb = col == 1 ? Color.rgb(255, 80, 80) : col == 2 ? Color.rgb(120, 220, 255) : Color.rgb(255, 220, 60);
            text.setColor(Color.argb((int) (255 * al), 0, 0, 0));
            c.drawText(snap.texts[i], x + 2 * d, y + 2 * d, text);
            text.setColor((rgb & 0x00FFFFFF) | ((int) (255 * al) << 24));
            c.drawText(snap.texts[i], x, y, text);
        }

        // ボスの体力
        if (snap.bossHp >= 0) {
            float bw = w * 0.7f, bx = (w - bw) / 2, by = 112 * d, bh = 12 * d;
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.argb(170, 0, 0, 0));
            c.drawRoundRect(bx - 3 * d, by - 3 * d, bx + bw + 3 * d, by + bh + 3 * d, 6 * d, 6 * d, p);
            p.setColor(Color.rgb(170, 60, 230));
            c.drawRoundRect(bx, by, bx + bw * snap.bossHp, by + bh, 4 * d, 4 * d, p);
            text.setTextSize(13 * d);
            text.setColor(Color.WHITE);
            c.drawText("おばけの王さま", cx, by - 8 * d, text);
        }

        // 照準
        if (snap.showCrosshair) {
            if (snap.muzzle > 0) {
                p.setStyle(Paint.Style.FILL);
                p.setColor(Color.argb((int) (200 * snap.muzzle), 255, 240, 180));
                c.drawCircle(cx, cy, 28 * d * snap.muzzle, p);
            }
            int col = snap.aimOnEnemy ? Color.rgb(255, 70, 70) : Color.rgb(120, 255, 140);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(5 * d);
            p.setColor(Color.argb(140, 0, 0, 0));
            drawCross(c, cx, cy, d);
            p.setStrokeWidth(2.5f * d);
            p.setColor(col);
            drawCross(c, cx, cy, d);
            if (snap.hitMarker > 0) {
                p.setColor(Color.argb((int) (255 * snap.hitMarker), 255, 255, 255));
                p.setStrokeWidth(3 * d);
                float s = 10 * d, o = 6 * d;
                c.drawLine(cx - o - s, cy - o - s, cx - o, cy - o, p);
                c.drawLine(cx + o + s, cy - o - s, cx + o, cy - o, p);
                c.drawLine(cx - o - s, cy + o + s, cx - o, cy + o, p);
                c.drawLine(cx + o + s, cy + o + s, cx + o, cy + o, p);
            }
        }
    }

    private void drawCross(Canvas c, float cx, float cy, float d) {
        float r = 16 * d, g = 6 * d, l = 26 * d;
        c.drawCircle(cx, cy, r, p);
        c.drawLine(cx - l, cy, cx - g, cy, p);
        c.drawLine(cx + g, cy, cx + l, cy, p);
        c.drawLine(cx, cy - l, cx, cy - g, p);
        c.drawLine(cx, cy + g, cx, cy + l, p);
    }
}
