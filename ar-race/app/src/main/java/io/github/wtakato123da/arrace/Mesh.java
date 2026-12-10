package io.github.wtakato123da.arrace;

import android.opengl.GLES20;
import android.opengl.Matrix;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.util.Arrays;

/** 頂点（位置・法線・色）を持つ 3D の形。Builder で箱や円すいを組み合わせて作る。 */
final class Mesh {
    static final int STRIDE = 9; // x,y,z, nx,ny,nz, r,g,b

    final FloatBuffer buf;
    final int count;

    private Mesh(float[] data, int n) {
        buf = ByteBuffer.allocateDirect(n * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        buf.put(data, 0, n);
        buf.position(0);
        count = n / STRIDE;
    }

    // ---------- 形を作る ----------

    static final class Builder {
        private float[] d = new float[STRIDE * 1024];
        private int n;

        void vert(float x, float y, float z, float nx, float ny, float nz, float r, float g, float b) {
            if (n + STRIDE > d.length) d = Arrays.copyOf(d, d.length * 2);
            d[n++] = x; d[n++] = y; d[n++] = z;
            d[n++] = nx; d[n++] = ny; d[n++] = nz;
            d[n++] = r; d[n++] = g; d[n++] = b;
        }

        /** 四角形 a-b-c-d（同じ法線）。 */
        void quad(float ax, float ay, float az, float bx, float by, float bz,
                  float cx, float cy, float cz, float dx, float dy, float dz,
                  float nx, float ny, float nz, float r, float g, float b) {
            vert(ax, ay, az, nx, ny, nz, r, g, b);
            vert(bx, by, bz, nx, ny, nz, r, g, b);
            vert(cx, cy, cz, nx, ny, nz, r, g, b);
            vert(ax, ay, az, nx, ny, nz, r, g, b);
            vert(cx, cy, cz, nx, ny, nz, r, g, b);
            vert(dx, dy, dz, nx, ny, nz, r, g, b);
        }

        /** 水平な四角形（上向き）。 */
        void flat(float ax, float az, float bx, float bz, float cx, float cz, float dx, float dz,
                  float y, float r, float g, float b) {
            quad(ax, y, az, bx, y, bz, cx, y, cz, dx, y, dz, 0, 1, 0, r, g, b);
        }

        void box(float x0, float y0, float z0, float x1, float y1, float z1, float r, float g, float b) {
            quad(x1, y0, z0, x1, y1, z0, x1, y1, z1, x1, y0, z1, 1, 0, 0, r, g, b);
            quad(x0, y0, z0, x0, y1, z0, x0, y1, z1, x0, y0, z1, -1, 0, 0, r, g, b);
            quad(x0, y1, z0, x1, y1, z0, x1, y1, z1, x0, y1, z1, 0, 1, 0, r, g, b);
            quad(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, 0, -1, 0, r, g, b);
            quad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1, r, g, b);
            quad(x0, y0, z0, x1, y0, z0, x1, y1, z0, x0, y1, z0, 0, 0, -1, r, g, b);
        }

        /** 円すい（木の葉など）。 */
        void cone(float cx, float y0, float cz, float radius, float h, int seg, float r, float g, float b) {
            float ay = y0 + h;
            for (int i = 0; i < seg; i++) {
                double a0 = 2 * Math.PI * i / seg, a1 = 2 * Math.PI * (i + 1) / seg;
                float x0 = cx + radius * (float) Math.cos(a0), z0 = cz + radius * (float) Math.sin(a0);
                float x1 = cx + radius * (float) Math.cos(a1), z1 = cz + radius * (float) Math.sin(a1);
                // 面の法線（上向きになるよう符号をそろえる）
                float ux = x0 - cx, uy = y0 - ay, uz = z0 - cz;
                float vx = x1 - cx, vy = y0 - ay, vz = z1 - cz;
                float nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
                float len = (float) Math.sqrt(nx * nx + ny * ny + nz * nz);
                if (ny < 0) len = -len;
                nx /= len; ny /= len; nz /= len;
                vert(cx, ay, cz, nx, ny, nz, r, g, b);
                vert(x0, y0, z0, nx, ny, nz, r, g, b);
                vert(x1, y0, z1, nx, ny, nz, r, g, b);
            }
        }

        /** だ円体（球）。法線はなめらか。 */
        void ellipsoid(float cx, float cy, float cz, float rx, float ry, float rz, int seg,
                       float r, float g, float b) {
            int stacks = Math.max(4, seg / 2);
            for (int i = 0; i < stacks; i++) {
                double t0 = Math.PI * i / stacks, t1 = Math.PI * (i + 1) / stacks;
                for (int j = 0; j < seg; j++) {
                    double p0 = 2 * Math.PI * j / seg, p1 = 2 * Math.PI * (j + 1) / seg;
                    ev(cx, cy, cz, rx, ry, rz, t0, p0, r, g, b);
                    ev(cx, cy, cz, rx, ry, rz, t1, p0, r, g, b);
                    ev(cx, cy, cz, rx, ry, rz, t1, p1, r, g, b);
                    ev(cx, cy, cz, rx, ry, rz, t0, p0, r, g, b);
                    ev(cx, cy, cz, rx, ry, rz, t1, p1, r, g, b);
                    ev(cx, cy, cz, rx, ry, rz, t0, p1, r, g, b);
                }
            }
        }

        private void ev(float cx, float cy, float cz, float rx, float ry, float rz,
                        double theta, double phi, float r, float g, float b) {
            float ux = (float) (Math.sin(theta) * Math.cos(phi));
            float uy = (float) Math.cos(theta);
            float uz = (float) (Math.sin(theta) * Math.sin(phi));
            float nx = ux / rx, ny = uy / ry, nz = uz / rz;
            float l = (float) Math.sqrt(nx * nx + ny * ny + nz * nz);
            vert(cx + ux * rx, cy + uy * ry, cz + uz * rz, nx / l, ny / l, nz / l, r, g, b);
        }

        /** 円すい台（上の半径 rTop、下の半径 rBottom）。側面だけ。 */
        void frustum(float cx, float yBottom, float yTop, float cz, float rBottom, float rTop, int seg,
                     float r, float g, float b) {
            float slope = (rBottom - rTop) / (yTop - yBottom);
            for (int i = 0; i < seg; i++) {
                double a0 = 2 * Math.PI * i / seg, a1 = 2 * Math.PI * (i + 1) / seg;
                float c0 = (float) Math.cos(a0), s0 = (float) Math.sin(a0);
                float c1 = (float) Math.cos(a1), s1 = (float) Math.sin(a1);
                float l = (float) Math.sqrt(1 + slope * slope);
                float n0x = c0 / l, n0z = s0 / l, n1x = c1 / l, n1z = s1 / l, ny = slope / l;
                vert(cx + c0 * rBottom, yBottom, cz + s0 * rBottom, n0x, ny, n0z, r, g, b);
                vert(cx + c1 * rBottom, yBottom, cz + s1 * rBottom, n1x, ny, n1z, r, g, b);
                vert(cx + c1 * rTop, yTop, cz + s1 * rTop, n1x, ny, n1z, r, g, b);
                vert(cx + c0 * rBottom, yBottom, cz + s0 * rBottom, n0x, ny, n0z, r, g, b);
                vert(cx + c1 * rTop, yTop, cz + s1 * rTop, n1x, ny, n1z, r, g, b);
                vert(cx + c0 * rTop, yTop, cz + s0 * rTop, n0x, ny, n0z, r, g, b);
            }
        }

        Mesh build() {
            return new Mesh(d, n);
        }
    }

    // ---------- 車 ----------

    /** 車（前が +Z）。全長 約 0.13、幅 約 0.06（コース縮尺 1 のとき、単位 m）。 */
    static Mesh car(float r, float g, float b) {
        Builder m = new Builder();
        for (int sx = -1; sx <= 1; sx += 2) {
            for (int sz = -1; sz <= 1; sz += 2) {
                float cx = sx * 0.024f, cz = sz * 0.033f;
                m.box(cx - 0.006f, 0.003f, cz - 0.01f, cx + 0.006f, 0.02f, cz + 0.01f, 0.08f, 0.08f, 0.09f);
            }
        }
        m.box(-0.022f, 0.009f, -0.05f, 0.022f, 0.022f, 0.05f, r, g, b);           // ボディ
        m.box(-0.017f, 0.009f, 0.05f, 0.017f, 0.018f, 0.064f, r, g, b);           // ノーズ
        m.box(-0.016f, 0.022f, -0.022f, 0.016f, 0.036f, 0.014f, 0.12f, 0.16f, 0.25f); // 窓
        m.box(-0.004f, 0.022f, -0.05f, 0.004f, 0.0228f, 0.05f, 0.95f, 0.95f, 0.95f);  // ストライプ
        m.box(-0.012f, 0.022f, -0.05f, 0.012f, 0.031f, -0.046f, 0.1f, 0.1f, 0.1f);    // ウイングの支柱
        m.box(-0.026f, 0.031f, -0.056f, 0.026f, 0.035f, -0.042f, r * 0.7f, g * 0.7f, b * 0.7f); // ウイング
        m.box(-0.015f, 0.012f, 0.064f, -0.007f, 0.016f, 0.066f, 1f, 0.95f, 0.6f);   // ライト
        m.box(0.007f, 0.012f, 0.064f, 0.015f, 0.016f, 0.066f, 1f, 0.95f, 0.6f);
        return m.build();
    }

    /** 車の下の影（半透明で描く）。 */
    static Mesh shadow() {
        Builder m = new Builder();
        m.flat(-0.034f, -0.062f, 0.034f, -0.062f, 0.034f, 0.07f, -0.034f, 0.07f, 0.0055f, 0f, 0f, 0f);
        return m.build();
    }

    // ---------- 描画 ----------

    static final class Renderer {
        private static final String VS =
                "uniform mat4 u_MVP;\n"
                        + "uniform mat4 u_Model;\n"
                        + "attribute vec3 a_Pos;\n"
                        + "attribute vec3 a_Normal;\n"
                        + "attribute vec3 a_Color;\n"
                        + "varying vec3 v_Color;\n"
                        + "varying vec3 v_N;\n"
                        + "void main() {\n"
                        + "  gl_Position = u_MVP * vec4(a_Pos, 1.0);\n"
                        + "  v_N = (u_Model * vec4(a_Normal, 0.0)).xyz;\n"
                        + "  v_Color = a_Color;\n"
                        + "}\n";
        private static final String FS =
                "precision mediump float;\n"
                        + "uniform vec3 u_Light;\n"
                        + "uniform float u_Alpha;\n"
                        + "uniform float u_Unlit;\n"
                        + "uniform vec3 u_Tint;\n"
                        + "varying vec3 v_Color;\n"
                        + "varying vec3 v_N;\n"
                        + "void main() {\n"
                        + "  float d = max(dot(normalize(v_N), u_Light), 0.0);\n"
                        + "  float l = mix(0.5 + 0.6 * d, 1.0, u_Unlit);\n"
                        + "  gl_FragColor = vec4(v_Color * l + u_Tint, u_Alpha);\n"
                        + "}\n";

        private int prog, aPos, aNormal, aColor, uMvp, uModel, uLight, uAlpha, uUnlit, uTint;
        private final float[] mvp = new float[16];

        void create() {
            prog = GLES20.glCreateProgram();
            GLES20.glAttachShader(prog, compile(GLES20.GL_VERTEX_SHADER, VS));
            GLES20.glAttachShader(prog, compile(GLES20.GL_FRAGMENT_SHADER, FS));
            GLES20.glLinkProgram(prog);
            aPos = GLES20.glGetAttribLocation(prog, "a_Pos");
            aNormal = GLES20.glGetAttribLocation(prog, "a_Normal");
            aColor = GLES20.glGetAttribLocation(prog, "a_Color");
            uMvp = GLES20.glGetUniformLocation(prog, "u_MVP");
            uModel = GLES20.glGetUniformLocation(prog, "u_Model");
            uLight = GLES20.glGetUniformLocation(prog, "u_Light");
            uAlpha = GLES20.glGetUniformLocation(prog, "u_Alpha");
            uUnlit = GLES20.glGetUniformLocation(prog, "u_Unlit");
            uTint = GLES20.glGetUniformLocation(prog, "u_Tint");
        }

        void begin() {
            GLES20.glUseProgram(prog);
            float lx = 0.35f, ly = 1f, lz = 0.25f, l = (float) Math.sqrt(lx * lx + ly * ly + lz * lz);
            GLES20.glUniform3f(uLight, lx / l, ly / l, lz / l);
            GLES20.glEnable(GLES20.GL_DEPTH_TEST);
            GLES20.glEnable(GLES20.GL_BLEND);
            GLES20.glBlendFunc(GLES20.GL_SRC_ALPHA, GLES20.GL_ONE_MINUS_SRC_ALPHA);
        }

        void draw(Mesh m, float[] model, float[] viewProj, float alpha, boolean unlit) {
            draw(m, model, viewProj, alpha, unlit, 0f, 0f, 0f);
        }

        /** tr,tg,tb は色に足す明るさ（被弾の光り方など）。 */
        void draw(Mesh m, float[] model, float[] viewProj, float alpha, boolean unlit, float tr, float tg, float tb) {
            Matrix.multiplyMM(mvp, 0, viewProj, 0, model, 0);
            GLES20.glUniform3f(uTint, tr, tg, tb);
            GLES20.glUniformMatrix4fv(uMvp, 1, false, mvp, 0);
            GLES20.glUniformMatrix4fv(uModel, 1, false, model, 0);
            GLES20.glUniform1f(uAlpha, alpha);
            GLES20.glUniform1f(uUnlit, unlit ? 1f : 0f);
            GLES20.glDepthMask(alpha >= 0.99f);
            int stride = STRIDE * 4;
            m.buf.position(0);
            GLES20.glVertexAttribPointer(aPos, 3, GLES20.GL_FLOAT, false, stride, m.buf);
            m.buf.position(3);
            GLES20.glVertexAttribPointer(aNormal, 3, GLES20.GL_FLOAT, false, stride, m.buf);
            m.buf.position(6);
            GLES20.glVertexAttribPointer(aColor, 3, GLES20.GL_FLOAT, false, stride, m.buf);
            m.buf.position(0);
            GLES20.glEnableVertexAttribArray(aPos);
            GLES20.glEnableVertexAttribArray(aNormal);
            GLES20.glEnableVertexAttribArray(aColor);
            GLES20.glDrawArrays(GLES20.GL_TRIANGLES, 0, m.count);
            GLES20.glDisableVertexAttribArray(aPos);
            GLES20.glDisableVertexAttribArray(aNormal);
            GLES20.glDisableVertexAttribArray(aColor);
            GLES20.glDepthMask(true);
        }

        private static int compile(int type, String src) {
            int s = GLES20.glCreateShader(type);
            GLES20.glShaderSource(s, src);
            GLES20.glCompileShader(s);
            return s;
        }
    }
}
