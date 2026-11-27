package io.github.wtakato123da.arrace;

/**
 * レースコース。制御点を Catmull-Rom 曲線でなめらかにつなぎ、等間隔の N 点に分けて持つ。
 * 座標はコース縮尺 1 のときの m（x 右, z 手前, y 上）。インデックス 0 がスタートライン、
 * インデックスが増える向きが走る方向。
 */
final class Track {
    static final float HW = 0.12f;  // 路面の半分の幅
    static final int N = 600;

    // 手前の直線（z = 0.6）を +x 方向に走り、右奥 → S 字 → 左を回って戻る
    private static final float[][] CTRL = {
            {-0.7f, 0.6f}, {0.7f, 0.6f}, {1.1f, 0.3f}, {1.0f, -0.3f},
            {0.55f, -0.55f}, {0.15f, -0.3f}, {-0.25f, -0.6f}, {-0.75f, -0.55f},
            {-1.1f, -0.15f}, {-1.05f, 0.35f},
    };

    final float[] x = new float[N], z = new float[N];
    final float[] tx = new float[N], tz = new float[N];   // 進行方向（単位ベクトル）
    final float[] nx = new float[N], nz = new float[N];   // 横方向（単位ベクトル）
    final float[] heading = new float[N];                 // atan2(tx, tz)
    final float[] curv = new float[N];                    // 曲がり具合 [1/m]
    final float length;
    final float ds;

    Track() {
        int p = CTRL.length, sub = 60;
        int m = p * sub + 1;
        float[] dx = new float[m], dz = new float[m];
        int c = 0;
        for (int i = 0; i < p; i++) {
            float[] p0 = CTRL[(i - 1 + p) % p], p1 = CTRL[i], p2 = CTRL[(i + 1) % p], p3 = CTRL[(i + 2) % p];
            for (int j = 0; j < sub; j++) {
                float t = j / (float) sub, t2 = t * t, t3 = t2 * t;
                dx[c] = cr(p0[0], p1[0], p2[0], p3[0], t, t2, t3);
                dz[c] = cr(p0[1], p1[1], p2[1], p3[1], t, t2, t3);
                c++;
            }
        }
        dx[c] = dx[0];
        dz[c] = dz[0];

        float[] cum = new float[m];
        for (int i = 1; i < m; i++) cum[i] = cum[i - 1] + (float) Math.hypot(dx[i] - dx[i - 1], dz[i] - dz[i - 1]);
        length = cum[m - 1];
        ds = length / N;

        // 弧長で等間隔に取り直す
        float[] rx = new float[N], rz = new float[N];
        int seg = 0;
        for (int k = 0; k < N; k++) {
            float target = k * ds;
            while (seg < m - 2 && cum[seg + 1] < target) seg++;
            float span = cum[seg + 1] - cum[seg];
            float f = span > 0 ? (target - cum[seg]) / span : 0;
            rx[k] = dx[seg] + (dx[seg + 1] - dx[seg]) * f;
            rz[k] = dz[seg] + (dz[seg + 1] - dz[seg]) * f;
        }
        // スタートラインを手前の直線の真ん中に
        int start = 0;
        float best = Float.MAX_VALUE;
        for (int k = 0; k < N; k++) {
            if (rz[k] > 0.3f && Math.abs(rx[k]) < best) {
                best = Math.abs(rx[k]);
                start = k;
            }
        }
        for (int k = 0; k < N; k++) {
            x[k] = rx[(k + start) % N];
            z[k] = rz[(k + start) % N];
        }
        for (int k = 0; k < N; k++) {
            int a = (k - 1 + N) % N, b = (k + 1) % N;
            float vx = x[b] - x[a], vz = z[b] - z[a];
            float l = (float) Math.hypot(vx, vz);
            tx[k] = vx / l;
            tz[k] = vz / l;
            nx[k] = -tz[k];
            nz[k] = tx[k];
            heading[k] = (float) Math.atan2(tx[k], tz[k]);
        }
        for (int k = 0; k < N; k++) {
            float dh = wrapAngle(heading[(k + 1) % N] - heading[(k - 1 + N) % N]);
            curv[k] = Math.abs(dh) / (2 * ds);
        }
    }

    private static float cr(float p0, float p1, float p2, float p3, float t, float t2, float t3) {
        return 0.5f * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }

    static float wrapAngle(float a) {
        while (a > Math.PI) a -= (float) (2 * Math.PI);
        while (a < -Math.PI) a += (float) (2 * Math.PI);
        return a;
    }

    float mod(float s) {
        float r = s % length;
        return r < 0 ? r + length : r;
    }

    int indexAt(float s) {
        return ((int) Math.floor(mod(s) / ds)) % N;
    }

    float arcAt(int k) {
        return k * ds;
    }

    /** (px,pz) に一番近いコース上の点。hint の前後だけ探す。 */
    int nearest(float px, float pz, int hint) {
        int best = hint;
        float bd = Float.MAX_VALUE;
        for (int o = -45; o <= 45; o++) {
            int k = ((hint + o) % N + N) % N;
            float ddx = px - x[k], ddz = pz - z[k];
            float d = ddx * ddx + ddz * ddz;
            if (d < bd) {
                bd = d;
                best = k;
            }
        }
        return best;
    }

    /** コースの中心からの横ずれ（符号付き）。 */
    float lateral(float px, float pz, int k) {
        return (px - x[k]) * nx[k] + (pz - z[k]) * nz[k];
    }

    /** 弧長 s・横ずれ lane の位置と向き → out = {x, z, heading}。 */
    void pointAt(float s, float lane, float[] out) {
        float f = mod(s) / ds;
        int k = ((int) Math.floor(f)) % N;
        int k1 = (k + 1) % N;
        float t = f - (float) Math.floor(f);
        out[0] = x[k] + (x[k1] - x[k]) * t + nx[k] * lane;
        out[1] = z[k] + (z[k1] - z[k]) * t + nz[k] * lane;
        out[2] = heading[k] + wrapAngle(heading[k1] - heading[k]) * t;
    }

    /** s から先 dist の範囲で一番きついカーブ。 */
    float curvAhead(float s, float dist) {
        int k = indexAt(s);
        int steps = (int) (dist / ds);
        float m = 0;
        for (int i = 0; i < steps; i++) m = Math.max(m, curv[(k + i) % N]);
        return m;
    }

    float distanceToTrack(float px, float pz) {
        float bd = Float.MAX_VALUE;
        for (int k = 0; k < N; k += 2) {
            float ddx = px - x[k], ddz = pz - z[k];
            bd = Math.min(bd, ddx * ddx + ddz * ddz);
        }
        return (float) Math.sqrt(bd);
    }

    // ---------- 見た目 ----------

    Mesh buildMesh() {
        Mesh.Builder m = new Mesh.Builder();
        float curbW = 0.022f;
        for (int k = 0; k < N; k++) {
            int k1 = (k + 1) % N;
            // 路面
            m.flat(x[k] + nx[k] * HW, z[k] + nz[k] * HW, x[k] - nx[k] * HW, z[k] - nz[k] * HW,
                    x[k1] - nx[k1] * HW, z[k1] - nz[k1] * HW, x[k1] + nx[k1] * HW, z[k1] + nz[k1] * HW,
                    0.003f, 0.2f, 0.21f, 0.24f);
            // 縁石（赤白）
            boolean red = (k / 8) % 2 == 0;
            float cr = red ? 0.85f : 0.95f, cg = red ? 0.15f : 0.95f, cb = red ? 0.15f : 0.95f;
            for (int side = -1; side <= 1; side += 2) {
                float a = side * HW, b = side * (HW + curbW);
                m.flat(x[k] + nx[k] * a, z[k] + nz[k] * a, x[k] + nx[k] * b, z[k] + nz[k] * b,
                        x[k1] + nx[k1] * b, z[k1] + nz[k1] * b, x[k1] + nx[k1] * a, z[k1] + nz[k1] * a,
                        0.004f, cr, cg, cb);
            }
            // センターライン（点線）
            if ((k / 6) % 2 == 0) {
                float w = 0.003f;
                m.flat(x[k] + nx[k] * w, z[k] + nz[k] * w, x[k] - nx[k] * w, z[k] - nz[k] * w,
                        x[k1] - nx[k1] * w, z[k1] - nz[k1] * w, x[k1] + nx[k1] * w, z[k1] + nz[k1] * w,
                        0.0035f, 0.85f, 0.85f, 0.8f);
            }
        }
        // スタートライン（チェッカー）
        int cols = 8;
        float cell = 2 * HW / cols;
        for (int row = 0; row < 2; row++) {
            for (int j = 0; j < cols; j++) {
                float a0 = row * cell, a1 = a0 + cell;
                float l0 = -HW + j * cell, l1 = l0 + cell;
                float col = (row + j) % 2 == 0 ? 0.05f : 0.95f;
                m.flat(px(0, a0, l0), pz(0, a0, l0), px(0, a0, l1), pz(0, a0, l1),
                        px(0, a1, l1), pz(0, a1, l1), px(0, a1, l0), pz(0, a1, l0),
                        0.0045f, col, col, col);
            }
        }
        // スタートのゲート
        for (int side = -1; side <= 1; side += 2) {
            float gx = px(0, 0.01f, side * (HW + 0.035f)), gz = pz(0, 0.01f, side * (HW + 0.035f));
            m.box(gx - 0.006f, 0f, gz - 0.006f, gx + 0.006f, 0.13f, gz + 0.006f, 0.9f, 0.9f, 0.9f);
        }
        float g0x = px(0, 0.01f, -(HW + 0.04f)), g0z = pz(0, 0.01f, -(HW + 0.04f));
        float g1x = px(0, 0.01f, HW + 0.04f), g1z = pz(0, 0.01f, HW + 0.04f);
        float bw = 0.008f;
        m.box(Math.min(g0x, g1x) - bw, 0.12f, Math.min(g0z, g1z) - bw,
                Math.max(g0x, g1x) + bw, 0.15f, Math.max(g0z, g1z) + bw, 0.95f, 0.75f, 0.1f);
        return m.build();
    }

    /** スタートライン付近の位置（k から進行方向に along、横に lat）。 */
    private float px(int k, float along, float lat) {
        return x[k] + tx[k] * along + nx[k] * lat;
    }

    private float pz(int k, float along, float lat) {
        return z[k] + tz[k] * along + nz[k] * lat;
    }

    /** コースの周りの木やスタンド。 */
    Mesh buildDecor() {
        Mesh.Builder m = new Mesh.Builder();
        float[][] trees = {
                {-0.45f, 0.15f}, {0.45f, 0.12f}, {0.0f, 0.2f}, {-0.15f, -0.05f}, {0.7f, -0.05f},
                {1.4f, 0.55f}, {1.45f, -0.2f}, {-1.45f, 0.5f}, {-1.4f, -0.55f}, {0.3f, -0.85f},
                {-0.75f, 0.2f}, {0.85f, 0.95f}, {-0.9f, 0.95f},
        };
        for (float[] t : trees) {
            if (distanceToTrack(t[0], t[1]) < HW + 0.07f) continue;
            m.box(t[0] - 0.007f, 0f, t[1] - 0.007f, t[0] + 0.007f, 0.03f, t[1] + 0.007f, 0.45f, 0.3f, 0.15f);
            m.cone(t[0], 0.025f, t[1], 0.045f, 0.1f, 10, 0.2f, 0.6f, 0.28f);
            m.cone(t[0], 0.07f, t[1], 0.033f, 0.07f, 10, 0.25f, 0.68f, 0.32f);
        }
        // 奥のスタンド（観客席）
        float sz = -0.98f;
        if (distanceToTrack(0f, sz) > HW + 0.06f) {
            for (int step = 0; step < 3; step++) {
                float y = 0.02f + step * 0.02f, zz = sz - step * 0.025f;
                m.box(-0.35f, 0f, zz - 0.025f, 0.35f, y, zz, 0.6f, 0.62f, 0.66f);
                for (int i = 0; i < 14; i++) {
                    float hx = -0.33f + i * 0.05f + (step % 2) * 0.02f;
                    float[][] pal = {{0.9f, 0.3f, 0.3f}, {0.3f, 0.5f, 0.95f}, {0.95f, 0.85f, 0.2f}, {0.3f, 0.8f, 0.4f}};
                    float[] c = pal[(i + step) % pal.length];
                    m.box(hx - 0.007f, y, zz - 0.016f, hx + 0.007f, y + 0.018f, zz - 0.006f, c[0], c[1], c[2]);
                }
            }
            m.box(-0.37f, 0.1f, sz - 0.09f, 0.37f, 0.11f, sz + 0.01f, 0.85f, 0.2f, 0.2f); // 屋根
            m.box(-0.37f, 0f, sz - 0.09f, -0.36f, 0.1f, sz - 0.08f, 0.5f, 0.5f, 0.5f);
            m.box(0.36f, 0f, sz - 0.09f, 0.37f, 0.1f, sz - 0.08f, 0.5f, 0.5f, 0.5f);
        }
        return m.build();
    }
}
