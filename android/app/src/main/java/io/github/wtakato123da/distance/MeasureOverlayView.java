package io.github.wtakato123da.distance;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.view.View;

/** 照準（十字）・計測点・計測線をカメラ映像の上に描く。 */
class MeasureOverlayView extends View {
    private static final int YELLOW = Color.rgb(255, 204, 0);
    private static final int CYAN = Color.rgb(79, 209, 255);

    private final Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint shadow = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final float density;

    /** 画面座標の点 [x0,y0,x1,y1,...]。null の要素は画面外。 */
    private float[][] points = new float[0][];
    /** 線の両端（画面座標）。null なら線なし。 */
    private float[] line;
    private boolean hasTarget;
    private boolean numbered;
    private final Paint num = new Paint(Paint.ANTI_ALIAS_FLAG);

    MeasureOverlayView(Context c) {
        super(c);
        density = c.getResources().getDisplayMetrics().density;
        stroke.setStyle(Paint.Style.STROKE);
        stroke.setStrokeCap(Paint.Cap.ROUND);
        shadow.setStyle(Paint.Style.STROKE);
        shadow.setStrokeCap(Paint.Cap.ROUND);
        shadow.setColor(Color.argb(150, 0, 0, 0));
        num.setTextAlign(Paint.Align.CENTER);
        num.setFakeBoldText(true);
        num.setColor(Color.BLACK);
        num.setTextSize(12 * density);
    }

    void update(float[][] pts, float[] ln, boolean target) {
        update(pts, ln, target, false);
    }

    /** numbered が true なら、点に 1, 2, 3… の番号を付けて大きめに描く（カウント用）。 */
    void update(float[][] pts, float[] ln, boolean target, boolean numbered) {
        this.numbered = numbered;
        points = pts;
        line = ln;
        hasTarget = target;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas c) {
        float d = density;
        if (line != null) {
            shadow.setStrokeWidth(6 * d);
            c.drawLine(line[0], line[1], line[2], line[3], shadow);
            stroke.setColor(YELLOW);
            stroke.setStrokeWidth(3 * d);
            c.drawLine(line[0], line[1], line[2], line[3], stroke);
        }
        for (int i = 0; i < points.length; i++) {
            float[] p = points[i];
            if (p == null) continue;
            float r = numbered ? 13 * d : 7 * d;
            fill.setColor(Color.BLACK);
            c.drawCircle(p[0], p[1], r + 2 * d, fill);
            fill.setColor(numbered ? Color.rgb(60, 220, 120) : YELLOW);
            c.drawCircle(p[0], p[1], r, fill);
            if (numbered) c.drawText(String.valueOf(i + 1), p[0], p[1] + 4.5f * d, num);
        }
        // 中央の十字
        float cx = getWidth() / 2f, cy = getHeight() / 2f, s = 22 * d;
        shadow.setStrokeWidth(5 * d);
        stroke.setStrokeWidth(2.5f * d);
        stroke.setColor(hasTarget ? CYAN : Color.argb(200, 200, 200, 200));
        for (Paint p : new Paint[] {shadow, stroke}) {
            c.drawLine(cx - s, cy, cx + s, cy, p);
            c.drawLine(cx, cy - s, cx, cy + s, p);
            c.drawCircle(cx, cy, 8 * d, p);
        }
    }
}
