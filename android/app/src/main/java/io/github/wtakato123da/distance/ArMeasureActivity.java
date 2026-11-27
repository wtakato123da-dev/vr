package io.github.wtakato123da.distance;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.opengl.GLES20;
import android.opengl.GLSurfaceView;
import android.opengl.Matrix;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import com.google.ar.core.Anchor;
import com.google.ar.core.ArCoreApk;
import com.google.ar.core.Camera;
import com.google.ar.core.Config;
import com.google.ar.core.DepthPoint;
import com.google.ar.core.Frame;
import com.google.ar.core.HitResult;
import com.google.ar.core.Plane;
import com.google.ar.core.Point;
import com.google.ar.core.Pose;
import com.google.ar.core.Session;
import com.google.ar.core.TrackingFailureReason;
import com.google.ar.core.TrackingState;
import com.google.ar.core.Trackable;
import com.google.ar.core.exceptions.CameraNotAvailableException;
import com.google.ar.core.exceptions.UnavailableDeviceNotCompatibleException;
import com.google.ar.core.exceptions.UnavailableUserDeclinedInstallationException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

/**
 * ARCore を使った距離計測画面。
 * 中央の十字が指す面までの距離と、「点を追加」で置いた 2 点間の長さを表示する。
 */
public class ArMeasureActivity extends Activity implements GLSurfaceView.Renderer {
    private static final int REQ_CAMERA = 1;
    private static final String PREFS = "ar_measure";

    private GLSurfaceView surfaceView;
    private MeasureOverlayView overlay;
    private TextView mainText;
    private TextView subText;
    private TextView stepText;
    private TextView guideText;

    private Session session;
    private boolean installRequested;
    private boolean permissionRequested;
    private final BackgroundRenderer background = new BackgroundRenderer();

    // GL スレッドとの受け渡し
    private volatile boolean addRequested;
    private volatile boolean clearRequested;
    private volatile boolean viewportChanged;
    private int viewWidth;
    private int viewHeight;
    private final List<Anchor> anchors = new ArrayList<>();

    private final float[] viewMatrix = new float[16];
    private final float[] projMatrix = new float[16];
    private final float[] vpMatrix = new float[16];

    // ---------- 画面作り ----------

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        surfaceView = new GLSurfaceView(this);
        surfaceView.setPreserveEGLContextOnPause(true);
        surfaceView.setEGLContextClientVersion(2);
        surfaceView.setEGLConfigChooser(8, 8, 8, 8, 16, 0);
        surfaceView.setRenderer(this);
        surfaceView.setRenderMode(GLSurfaceView.RENDERMODE_CONTINUOUSLY);
        root.addView(surfaceView, match());

        overlay = new MeasureOverlayView(this);
        root.addView(overlay, match());

        // 上部：計測値
        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.VERTICAL);
        top.setGravity(Gravity.CENTER_HORIZONTAL);
        top.setPadding(dp(18), dp(8), dp(18), dp(8));
        top.setBackground(rounded(Color.argb(170, 0, 0, 0), 14));
        mainText = text(32, Color.WHITE, true);
        subText = text(12, Color.rgb(170, 170, 180), false);
        top.addView(mainText);
        top.addView(subText);
        FrameLayout.LayoutParams topLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.TOP | Gravity.CENTER_HORIZONTAL);
        topLp.topMargin = dp(40);
        root.addView(top, topLp);

        // 下部：手順ガイド＋ボタン
        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.VERTICAL);
        bottom.setPadding(dp(16), dp(12), dp(16), dp(28));
        bottom.setBackgroundColor(Color.argb(225, 16, 18, 22));

        stepText = text(12, Color.rgb(255, 204, 0), true);
        stepText.setGravity(Gravity.START);
        guideText = text(15, Color.WHITE, false);
        guideText.setGravity(Gravity.START);
        guideText.setLineSpacing(0, 1.25f);
        bottom.addView(stepText);
        bottom.addView(guideText);

        LinearLayout buttons = new LinearLayout(this);
        buttons.setOrientation(LinearLayout.HORIZONTAL);
        buttons.setPadding(0, dp(12), 0, 0);
        buttons.addView(button("点を追加", true, v -> addRequested = true), weight());
        buttons.addView(button("リセット", false, v -> clearRequested = true), weight());
        buttons.addView(button("使い方", false, v -> showHelp()), weight());
        buttons.addView(button("終了", false, v -> finish()), weight());
        bottom.addView(buttons);

        root.addView(bottom, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));

        setContentView(root);
        setReadout("--", "準備中…");
        setGuide(1, "スマホをゆっくり左右に動かして、周りを認識させてください。");

        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (!prefs.getBoolean("helpShown", false)) {
            prefs.edit().putBoolean("helpShown", true).apply();
            showHelp();
        }
    }

    private void showHelp() {
        new AlertDialog.Builder(this)
                .setTitle("AR 計測の使い方")
                .setMessage(
                        "① スマホをゆっくり左右に動かして、床・机・壁などを認識させます。\n\n"
                                + "② 中央の十字が青くなったら、その場所までの距離が上に表示されます。\n\n"
                                + "③ 2点間の長さを測るときは、始点に十字を合わせて「点を追加」。\n\n"
                                + "④ 終点に十字を動かして、もう一度「点を追加」。2点間の長さが表示されます。\n\n"
                                + "⑤ 測り直すときは「リセット」か、もう一度「点を追加」。\n\n"
                                + "コツ：明るい場所で、模様のある面ほど認識しやすくなります。白い壁やガラスは苦手です。")
                .setPositiveButton("OK", null)
                .show();
    }

    // ---------- ライフサイクル ----------

    @Override
    protected void onResume() {
        super.onResume();
        if (session == null) {
            try {
                ArCoreApk.InstallStatus st = ArCoreApk.getInstance().requestInstall(this, !installRequested);
                if (st == ArCoreApk.InstallStatus.INSTALL_REQUESTED) {
                    installRequested = true; // Google Play 開発者サービス (AR) のインストール後に戻ってくる
                    return;
                }
                if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    if (!permissionRequested) {
                        permissionRequested = true;
                        requestPermissions(new String[] {Manifest.permission.CAMERA}, REQ_CAMERA);
                    }
                    return;
                }
                session = new Session(this);
                Config config = new Config(session);
                config.setFocusMode(Config.FocusMode.AUTO);
                config.setPlaneFindingMode(Config.PlaneFindingMode.HORIZONTAL_AND_VERTICAL);
                if (session.isDepthModeSupported(Config.DepthMode.AUTOMATIC)) {
                    config.setDepthMode(Config.DepthMode.AUTOMATIC); // 平面以外にも十字を当てられる
                }
                session.configure(config);
            } catch (UnavailableUserDeclinedInstallationException e) {
                fail("AR を使うには「Google Play 開発者サービス (AR)」が必要です。");
                return;
            } catch (UnavailableDeviceNotCompatibleException e) {
                fail("この端末は AR（ARCore）に対応していません。サイズ法か傾き法をお使いください。");
                return;
            } catch (Exception e) {
                fail("AR を開始できませんでした: " + e.getMessage());
                return;
            }
        }
        try {
            session.resume();
        } catch (CameraNotAvailableException e) {
            session = null;
            fail("カメラを使えませんでした。他のアプリがカメラを使っていないか確認してください。");
            return;
        }
        surfaceView.onResume();
        viewportChanged = true;
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (session != null) {
            surfaceView.onPause();
            session.pause();
        }
    }

    @Override
    protected void onDestroy() {
        if (session != null) {
            session.close();
            session = null;
        }
        super.onDestroy();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQ_CAMERA
                && (results.length == 0 || results[0] != PackageManager.PERMISSION_GRANTED)) {
            fail("カメラの使用が許可されませんでした。");
        }
    }

    private void fail(String msg) {
        Toast.makeText(this, msg, Toast.LENGTH_LONG).show();
        finish();
    }

    // ---------- 描画（GL スレッド） ----------

    @Override
    public void onSurfaceCreated(GL10 gl, EGLConfig config) {
        GLES20.glClearColor(0f, 0f, 0f, 1f);
        background.createOnGlThread();
    }

    @Override
    public void onSurfaceChanged(GL10 gl, int width, int height) {
        GLES20.glViewport(0, 0, width, height);
        viewWidth = width;
        viewHeight = height;
        viewportChanged = true;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onDrawFrame(GL10 gl) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT | GLES20.GL_DEPTH_BUFFER_BIT);
        Session s = session;
        if (s == null) return;
        if (viewportChanged) {
            int rotation = getWindowManager().getDefaultDisplay().getRotation();
            s.setDisplayGeometry(rotation, viewWidth, viewHeight);
            viewportChanged = false;
        }
        s.setCameraTextureName(background.getTextureId());

        Frame frame;
        try {
            frame = s.update();
        } catch (Throwable t) {
            return;
        }
        background.draw(frame);

        Camera camera = frame.getCamera();
        if (clearRequested) {
            clearRequested = false;
            clearAnchors();
        }
        if (camera.getTrackingState() != TrackingState.TRACKING) {
            addRequested = false;
            String why = trackingHint(camera.getTrackingFailureReason());
            post(new float[0][], null, false, "--", "認識中…", 1, why);
            return;
        }

        // 画面中央から光線を飛ばして面に当たる点を探す
        HitResult hit = null;
        for (HitResult h : frame.hitTest(viewWidth / 2f, viewHeight / 2f)) {
            Trackable t = h.getTrackable();
            if ((t instanceof Plane && ((Plane) t).isPoseInPolygon(h.getHitPose()))
                    || t instanceof DepthPoint
                    || (t instanceof Point
                            && ((Point) t).getOrientationMode() == Point.OrientationMode.ESTIMATED_SURFACE_NORMAL)) {
                hit = h;
                break;
            }
        }

        if (addRequested) {
            addRequested = false;
            if (hit != null) {
                if (anchors.size() >= 2) clearAnchors();
                anchors.add(hit.createAnchor());
            }
        }

        camera.getViewMatrix(viewMatrix, 0);
        camera.getProjectionMatrix(projMatrix, 0, 0.05f, 100f);
        Matrix.multiplyMM(vpMatrix, 0, projMatrix, 0, viewMatrix, 0);

        float[][] screenPts = new float[anchors.size()][];
        for (int i = 0; i < anchors.size(); i++) {
            screenPts[i] = project(anchors.get(i).getPose());
        }

        float[] line = null;
        String main;
        String sub;
        int step;
        String guide;
        if (anchors.size() == 2) {
            Pose a = anchors.get(0).getPose(), b = anchors.get(1).getPose();
            main = fmt(distance(a, b));
            sub = "2点間の長さ";
            line = segment(screenPts[0], screenPts[1]);
            step = 4;
            guide = "測れました。測り直すときは「点を追加」か「リセット」を押してください。";
        } else if (anchors.size() == 1) {
            if (hit != null) {
                main = fmt(distance(anchors.get(0).getPose(), hit.getHitPose()));
                line = segment(screenPts[0], project(hit.getHitPose()));
            } else {
                main = "--";
            }
            sub = "始点から十字まで";
            step = 3;
            guide = "終点に十字を合わせて、もう一度「点を追加」を押してください。";
        } else if (hit != null) {
            main = fmt(hit.getDistance());
            sub = "カメラから十字まで";
            step = 2;
            guide = "十字の場所までの距離です。2点間を測るときは、始点に十字を合わせて「点を追加」。";
        } else {
            main = "--";
            sub = "面が見つかりません";
            step = 1;
            guide = "床・机・壁など、模様のある面に十字を向けてください。見つからないときはスマホを少し動かします。";
        }
        post(screenPts, line, hit != null, main, sub, step, guide);
    }

    private void post(float[][] pts, float[] line, boolean target, String main, String sub, int step, String guide) {
        runOnUiThread(() -> {
            overlay.update(pts, line, target);
            setReadout(main, sub);
            setGuide(step, guide);
        });
    }

    private void clearAnchors() {
        for (Anchor a : anchors) a.detach();
        anchors.clear();
    }

    private float[] project(Pose p) {
        float[] world = {p.tx(), p.ty(), p.tz(), 1f};
        float[] clip = new float[4];
        Matrix.multiplyMV(clip, 0, vpMatrix, 0, world, 0);
        if (clip[3] <= 0f) return null; // カメラの後ろ
        float x = (clip[0] / clip[3] + 1f) / 2f * viewWidth;
        float y = (1f - clip[1] / clip[3]) / 2f * viewHeight;
        return new float[] {x, y};
    }

    private static float[] segment(float[] a, float[] b) {
        if (a == null || b == null) return null;
        return new float[] {a[0], a[1], b[0], b[1]};
    }

    private static float distance(Pose a, Pose b) {
        float dx = a.tx() - b.tx(), dy = a.ty() - b.ty(), dz = a.tz() - b.tz();
        return (float) Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    private static String fmt(float meters) {
        float cm = meters * 100f;
        if (!(cm > 0)) return "--";
        if (cm < 100f) return String.format(Locale.JAPAN, "%.1f cm", cm);
        return String.format(Locale.JAPAN, "%.2f m", meters);
    }

    private static String trackingHint(TrackingFailureReason r) {
        switch (r) {
            case INSUFFICIENT_LIGHT:
                return "暗すぎます。明るい場所で使ってください。";
            case EXCESSIVE_MOTION:
                return "動かすのが速すぎます。ゆっくり動かしてください。";
            case INSUFFICIENT_FEATURES:
                return "模様のある場所にカメラを向けてください（白い壁などは苦手です）。";
            case CAMERA_UNAVAILABLE:
                return "カメラを使えません。";
            default:
                return "スマホをゆっくり左右に動かして、周りを認識させてください。";
        }
    }

    // ---------- UI 部品 ----------

    private void setReadout(String main, String sub) {
        mainText.setText(main);
        subText.setText(sub);
    }

    private void setGuide(int step, String guide) {
        stepText.setText("手順 " + step + " / 4");
        guideText.setText(guide);
    }

    private TextView text(int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button button(String label, boolean primary, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        b.setTextColor(primary ? Color.BLACK : Color.WHITE);
        b.setBackground(rounded(primary ? Color.rgb(255, 204, 0) : Color.argb(40, 255, 255, 255), 10));
        b.setOnClickListener(l);
        return b;
    }

    private LinearLayout.LayoutParams weight() {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(46), 1f);
        lp.setMargins(dp(3), 0, dp(3), 0);
        return lp;
    }

    private GradientDrawable rounded(int color, int radiusDp) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(radiusDp));
        return g;
    }

    private static FrameLayout.LayoutParams match() {
        return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
