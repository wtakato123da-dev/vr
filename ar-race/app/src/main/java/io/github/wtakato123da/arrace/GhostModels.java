package io.github.wtakato123da.arrace;

/**
 * おばけ屋敷シューターの 3D モデル。どれも前（顔）が +Z、原点が体の中心、単位は m。
 */
final class GhostModels {
    private GhostModels() {}

    /** ふつうのおばけ（白いシーツ型）。高さ 約 0.5m。 */
    static Mesh ghost(float r, float g, float b, float er, float eg, float eb, boolean horns, boolean crown) {
        Mesh.Builder m = new Mesh.Builder();
        int seg = 16;
        m.ellipsoid(0f, 0.12f, 0f, 0.14f, 0.14f, 0.14f, seg, r, g, b);          // 頭
        m.frustum(0f, -0.22f, 0.12f, 0f, 0.2f, 0.14f, seg, r, g, b);            // 体（すそが広がる）
        for (int i = 0; i < 8; i++) {                                           // すそのひらひら
            double a = 2 * Math.PI * i / 8;
            m.ellipsoid(0.19f * (float) Math.cos(a), -0.22f, 0.19f * (float) Math.sin(a),
                    0.05f, 0.04f, 0.05f, 8, r, g, b);
        }
        m.ellipsoid(-0.17f, 0.0f, 0.05f, 0.07f, 0.035f, 0.04f, 10, r, g, b);    // うで
        m.ellipsoid(0.17f, 0.0f, 0.05f, 0.07f, 0.035f, 0.04f, 10, r, g, b);
        m.ellipsoid(-0.05f, 0.15f, 0.122f, 0.03f, 0.045f, 0.02f, 10, er, eg, eb); // 目
        m.ellipsoid(0.05f, 0.15f, 0.122f, 0.03f, 0.045f, 0.02f, 10, er, eg, eb);
        m.ellipsoid(0f, 0.065f, 0.128f, 0.035f, 0.028f, 0.015f, 10, 0.15f, 0.05f, 0.1f); // 口
        m.ellipsoid(-0.085f, 0.09f, 0.1f, 0.025f, 0.015f, 0.01f, 8, 1f, 0.6f, 0.7f); // ほっぺ
        m.ellipsoid(0.085f, 0.09f, 0.1f, 0.025f, 0.015f, 0.01f, 8, 1f, 0.6f, 0.7f);
        if (horns) {
            m.cone(-0.07f, 0.22f, 0f, 0.03f, 0.08f, 8, 0.85f, 0.2f, 0.2f);
            m.cone(0.07f, 0.22f, 0f, 0.03f, 0.08f, 8, 0.85f, 0.2f, 0.2f);
        }
        if (crown) {
            float y0 = 0.235f;
            m.frustum(0f, y0, y0 + 0.045f, 0f, 0.085f, 0.09f, 12, 1f, 0.8f, 0.15f);
            for (int i = 0; i < 6; i++) {
                double a = 2 * Math.PI * i / 6;
                m.cone(0.08f * (float) Math.cos(a), y0 + 0.04f, 0.08f * (float) Math.sin(a), 0.02f, 0.05f, 6,
                        1f, 0.8f, 0.15f);
            }
            m.ellipsoid(0f, y0 + 0.025f, 0.09f, 0.018f, 0.018f, 0.01f, 8, 0.9f, 0.1f, 0.3f);
        }
        return m.build();
    }

    /** コウモリおばけ（小さくて速い）。 */
    static Mesh bat() {
        Mesh.Builder m = new Mesh.Builder();
        float r = 0.45f, g = 0.25f, b = 0.65f;
        m.ellipsoid(0f, 0f, 0f, 0.08f, 0.075f, 0.075f, 14, r, g, b);
        m.cone(-0.04f, 0.05f, 0f, 0.022f, 0.06f, 6, r, g, b);
        m.cone(0.04f, 0.05f, 0f, 0.022f, 0.06f, 6, r, g, b);
        // つばさ（薄い箱をずらして並べる）
        for (int side = -1; side <= 1; side += 2) {
            for (int i = 0; i < 3; i++) {
                float x0 = side * (0.07f + i * 0.055f);
                float x1 = x0 + side * 0.06f;
                float h = 0.07f - i * 0.018f;
                m.box(Math.min(x0, x1), -h * 0.3f + i * 0.012f, -0.006f, Math.max(x0, x1), h * 0.7f + i * 0.012f, 0.006f,
                        r * 0.7f, g * 0.7f, b * 0.7f);
            }
        }
        m.ellipsoid(-0.03f, 0.01f, 0.068f, 0.018f, 0.022f, 0.01f, 8, 1f, 0.9f, 0.2f);
        m.ellipsoid(0.03f, 0.01f, 0.068f, 0.018f, 0.022f, 0.01f, 8, 1f, 0.9f, 0.2f);
        m.box(-0.012f, -0.04f, 0.06f, -0.004f, -0.025f, 0.07f, 1f, 1f, 1f); // きば
        m.box(0.004f, -0.04f, 0.06f, 0.012f, -0.025f, 0.07f, 1f, 1f, 1f);
        return m.build();
    }

    /** ネコのおばけ（撃ってはいけない）。 */
    static Mesh cat() {
        Mesh.Builder m = new Mesh.Builder();
        float r = 1f, g = 0.62f, b = 0.22f;
        m.ellipsoid(0f, 0.02f, 0f, 0.12f, 0.1f, 0.1f, 14, r, g, b);                 // 頭
        m.ellipsoid(0f, -0.11f, -0.02f, 0.09f, 0.08f, 0.08f, 12, r, g, b);          // 体
        m.cone(-0.07f, 0.08f, 0f, 0.035f, 0.07f, 6, r, g, b);                       // 耳
        m.cone(0.07f, 0.08f, 0f, 0.035f, 0.07f, 6, r, g, b);
        m.ellipsoid(0f, -0.01f, 0.085f, 0.05f, 0.035f, 0.02f, 10, 1f, 0.95f, 0.9f); // 口元
        m.ellipsoid(-0.04f, 0.04f, 0.088f, 0.016f, 0.022f, 0.01f, 8, 0.1f, 0.1f, 0.1f);
        m.ellipsoid(0.04f, 0.04f, 0.088f, 0.016f, 0.022f, 0.01f, 8, 0.1f, 0.1f, 0.1f);
        m.ellipsoid(0f, 0.005f, 0.105f, 0.01f, 0.008f, 0.006f, 6, 0.95f, 0.4f, 0.5f); // 鼻
        m.frustum(0f, 0.15f, 0.16f, 0f, 0.09f, 0.09f, 16, 1f, 0.95f, 0.4f);          // 天使の輪
        return m.build();
    }

    /** ボスが投げてくる火の玉。 */
    static Mesh fireball() {
        Mesh.Builder m = new Mesh.Builder();
        m.ellipsoid(0f, 0f, 0f, 0.075f, 0.075f, 0.075f, 12, 1f, 0.45f, 0.1f);
        m.ellipsoid(0f, 0f, 0.02f, 0.05f, 0.05f, 0.06f, 10, 1f, 0.9f, 0.3f);
        return m.build();
    }

    /** 倒したときに飛び散るかけら。 */
    static Mesh particle() {
        Mesh.Builder m = new Mesh.Builder();
        m.box(-0.012f, -0.012f, -0.012f, 0.012f, 0.012f, 0.012f, 1f, 1f, 1f);
        return m.build();
    }

    /** 画面全体を少し暗くするための四角形（画面座標）。 */
    static Mesh screenQuad() {
        Mesh.Builder m = new Mesh.Builder();
        m.quad(-1f, -1f, 0f, 1f, -1f, 0f, 1f, 1f, 0f, -1f, 1f, 0f, 0f, 0f, 1f, 0.02f, 0f, 0.06f);
        return m.build();
    }
}
