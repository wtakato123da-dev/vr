package io.github.wtakato123da.arrace;

import android.Manifest;
import android.annotation.SuppressLint;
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
import android.view.MotionEvent;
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
import com.google.ar.core.Frame;
import com.google.ar.core.HitResult;
import com.google.ar.core.Plane;
import com.google.ar.core.Pose;
import com.google.ar.core.Session;
import com.google.ar.core.Trackable;
import com.google.ar.core.TrackingFailureReason;
import com.google.ar.core.TrackingState;
import com.google.ar.core.exceptions.CameraNotAvailableException;
import com.google.ar.core.exceptions.UnavailableDeviceNotCompatibleException;
import com.google.ar.core.exceptions.UnavailableUserDeclinedInstallationException;
import java.util.Locale;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

/** AR レースゲーム。床や机にコースを置いて、CPU の車 2 台と 3 周で競争する。 */
public class RaceActivity extends Activity implements GLSurfaceView.Renderer {
    private static final int REQ_CAMERA = 1;
    private static final int LAPS = 3;

    // ゲームの状態
    private static final int SETUP = 0;     // 面を探してコースを置く
    private static final int READY = 1;     // コースを置いた。スタート待ち
    private static final int COUNTDOWN = 2;
    private static final int RACING = 3;
    private static final int FINISHED = 4;

    // 車の性能（コース縮尺 1 のときの m/s）
    private static final float VMAX = 1.0f;
    private static final float VMAX_OFFROAD = 0.35f;
    private static final float ACCEL = 0.9f;
    private static final float BRAKE = 1.8f;
    private static final float DRAG = 0.45f;
    private static final float TURN = 2.7f; // rad/s

    private static final float[] SCALES = {0.35f, 0.6f, 1.0f};
    private static final String[] SCALE_NAMES = {"小（机の上）", "中", "大（床）"};

    private static final class Car {
        float x, z, heading, v, progress;
        int idx;
        float lane, skill;
        boolean finished;
        Mesh mesh;
    }

    // ---------- UI ----------
    private GLSurfaceView surfaceView;
    private TextView lapText, timeText, rankText, bigText, stepText, guideText;
    private LinearLayout hud, panel, controlsLeft, controlsRight;
    private Button btnA, btnB;
    private int uiState = -1;

    // ---------- AR ----------
    private Session session;
    private boolean installRequested, permissionRequested;
    private final BackgroundRenderer background = new BackgroundRenderer();
    private final Mesh.Renderer renderer = new Mesh.Renderer();
    private volatile boolean viewportChanged;
    private int viewW, viewH;

    // ---------- ゲーム（GL スレッドで動く） ----------
    private final Track track = new Track();
    private Mesh trackMesh, decorMesh, shadowMesh;
    private final Car player = new Car();
    private final Car[] cpus = {new Car(), new Car()};
    private volatile int state = SETUP;
    private volatile int scaleIdx = 1;
    private volatile boolean placeRequested, startRequested, replaceRequested;
    private volatile boolean planeFound;
    private volatile boolean keyLeft, keyRight, keyGas, keyBrake;
    private Anchor anchor;
    private Pose previewPose;
    private Trackable previewPlane;
    private long lastFrameNs, countdownStartNs, raceStartNs, lapStartNs;
    private float bestLap;
    private int lastLapDone;
    private int playerRank;
    private float finishTime;

    private final float[] view = new float[16], proj = new float[16], vp = new float[16];
    private final float[] anchorM = new float[16], trackM = new float[16], model = new float[16];
    private final float[] tmp3 = new float[3];

    private SharedPreferences prefs;

    // =====================================================================
    // 画面作り
    // =====================================================================

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        prefs = getSharedPreferences("race", MODE_PRIVATE);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        surfaceView = new GLSurfaceView(this);
        surfaceView.setPreserveEGLContextOnPause(true);
        surfaceView.setEGLContextClientVersion(2);
        surfaceView.setEGLConfigChooser(8, 8, 8, 8, 16, 0);
        surfaceView.setRenderer(this);
        surfaceView.setRenderMode(GLSurfaceView.RENDERMODE_CONTINUOUSLY);
        root.addView(surfaceView, match());

        // 上：周回・タイム・順位
        hud = new LinearLayout(this);
        hud.setOrientation(LinearLayout.HORIZONTAL);
        hud.setPadding(dp(14), dp(8), dp(14), dp(8));
        hud.setBackground(rounded(Color.argb(170, 0, 0, 0), 14));
        lapText = label(18, Color.WHITE, true);
        timeText = label(18, Color.WHITE, true);
        rankText = label(18, Color.rgb(255, 204, 0), true);
        hud.addView(lapText, weight(0));
        hud.addView(timeText, weight(0));
        hud.addView(rankText, weight(0));
        FrameLayout.LayoutParams hudLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP);
        hudLp.setMargins(dp(12), dp(36), dp(12), 0);
        root.addView(hud, hudLp);

        // 中央：カウントダウンなど
        bigText = label(64, Color.WHITE, true);
        bigText.setShadowLayer(12, 0, 0, Color.BLACK);
        root.addView(bigText, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER));

        // 下：手順ガイド＋ボタン
        panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(16), dp(12), dp(16), dp(28));
        panel.setBackgroundColor(Color.argb(225, 16, 18, 22));
        stepText = label(12, Color.rgb(255, 204, 0), true);
        stepText.setGravity(Gravity.START);
        guideText = label(15, Color.WHITE, false);
        guideText.setGravity(Gravity.START);
        guideText.setLineSpacing(0, 1.25f);
        panel.addView(stepText);
        panel.addView(guideText);
        LinearLayout row = new LinearLayout(this);
        row.setPadding(0, dp(12), 0, 0);
        btnA = button("", true);
        btnB = button("", false);
        row.addView(btnA, weight(dp(48)));
        row.addView(btnB, weight(dp(48)));
        row.addView(button("遊び方", false, v -> showHelp()), weight(dp(48)));
        panel.addView(row);
        root.addView(panel, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));

        // レース中の操作ボタン（左：ハンドル、右：アクセル・ブレーキ）
        controlsLeft = new LinearLayout(this);
        controlsLeft.addView(pedal("◀", 0), size(78, 96));
        controlsLeft.addView(pedal("▶", 1), size(78, 96));
        FrameLayout.LayoutParams lLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM | Gravity.START);
        lLp.setMargins(dp(10), 0, 0, dp(36));
        root.addView(controlsLeft, lLp);

        controlsRight = new LinearLayout(this);
        controlsRight.setGravity(Gravity.BOTTOM);
        controlsRight.addView(pedal("ブレーキ", 3), size(78, 80));
        controlsRight.addView(pedal("アクセル", 2), size(96, 120));
        FrameLayout.LayoutParams rLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM | Gravity.END);
        rLp.setMargins(0, 0, dp(10), dp(36));
        root.addView(controlsRight, rLp);

        setContentView(root);
        bestLap = 0;
        applyUi(SETUP, false);

        if (!prefs.getBoolean("helpShown", false)) {
            prefs.edit().putBoolean("helpShown", true).apply();
            showHelp();
        }
    }

    private void showHelp() {
        new AlertDialog.Builder(this)
                .setTitle("遊び方")
                .setMessage(
                        "① 床や机をカメラで映して、スマホをゆっくり動かします。\n\n"
                                + "② コースの影が見えたら、場所と大きさを決めて「コースを置く」。\n\n"
                                + "③ 「スタート」でカウントダウン。CPU の車 2 台と 3 周で勝負です。\n\n"
                                + "④ 操作：左下の ◀ ▶ でハンドル、右下の「アクセル」で進み、「ブレーキ」で減速・バックします。\n\n"
                                + "⑤ コースからはみ出すと遅くなります。カーブの手前ではアクセルをゆるめましょう。\n\n"
                                + "スマホを動かせば、好きな角度からレースを見られます。")
                .setPositiveButton("OK", null)
                .show();
    }

    /** 状態ごとに画面の部品を切り替える（UI スレッド）。 */
    private void applyUi(int s, boolean hasPlane) {
        uiState = s;
        boolean racing = s == COUNTDOWN || s == RACING;
        hud.setVisibility(s == SETUP ? View.GONE : View.VISIBLE);
        controlsLeft.setVisibility(racing ? View.VISIBLE : View.GONE);
        controlsRight.setVisibility(racing ? View.VISIBLE : View.GONE);
        panel.setVisibility(racing ? View.GONE : View.VISIBLE);
        btnB.setVisibility(View.VISIBLE);
        switch (s) {
            case SETUP:
                stepText.setText(hasPlane ? "手順 2 / 4　コースを置く" : "手順 1 / 4　床や机を探す");
                guideText.setText(hasPlane
                        ? "コースの影が出ました。スマホを動かして置く場所を決め、「コースを置く」を押してください。手前がスタートです。"
                        : "床や机をカメラで映して、スマホをゆっくり左右に動かしてください。");
                // ボタンは常に押せるようにして、置けないときは理由を出す
                enable(btnA, "コースを置く", v -> {
                    if (planeFound) {
                        placeRequested = true;
                    } else {
                        Toast.makeText(this, "まだ床や机が見つかっていません。床を映してスマホをゆっくり動かしてください。",
                                Toast.LENGTH_SHORT).show();
                    }
                });
                btnA.setAlpha(hasPlane ? 1f : 0.55f);
                btnB.setText("大きさ：" + SCALE_NAMES[scaleIdx]);
                btnB.setOnClickListener(v -> {
                    scaleIdx = (scaleIdx + 1) % SCALES.length;
                    btnB.setText("大きさ：" + SCALE_NAMES[scaleIdx]);
                });
                break;
            case READY:
                stepText.setText("手順 3 / 4　スタート");
                guideText.setText("左下の ◀ ▶ でハンドル、右下の「アクセル」で走ります。準備ができたら「スタート」！");
                enable(btnA, "スタート", v -> startRequested = true);
                btnB.setText("置き直す");
                btnB.setOnClickListener(v -> replaceRequested = true);
                break;
            case FINISHED:
                stepText.setText("手順 4 / 4　ゴール！");
                enable(btnA, "もう一度", v -> startRequested = true);
                btnB.setText("置き直す");
                btnB.setOnClickListener(v -> replaceRequested = true);
                break;
            default:
                break;
        }
    }

    private void enable(Button b, String text, View.OnClickListener l) {
        b.setText(text);
        b.setEnabled(true);
        b.setAlpha(1f);
        b.setOnClickListener(l);
    }

    // =====================================================================
    // ライフサイクル（距離計アプリと同じ流れ）
    // =====================================================================

    @Override
    protected void onResume() {
        super.onResume();
        if (session == null) {
            try {
                ArCoreApk.InstallStatus st = ArCoreApk.getInstance().requestInstall(this, !installRequested);
                if (st == ArCoreApk.InstallStatus.INSTALL_REQUESTED) {
                    installRequested = true;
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
                config.setPlaneFindingMode(Config.PlaneFindingMode.HORIZONTAL);
                session.configure(config);
            } catch (UnavailableUserDeclinedInstallationException e) {
                fail("遊ぶには「Google Play 開発者サービス (AR)」が必要です。");
                return;
            } catch (UnavailableDeviceNotCompatibleException e) {
                fail("この端末は AR（ARCore）に対応していません。");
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
            fail("カメラを使えませんでした。");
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
        keyLeft = keyRight = keyGas = keyBrake = false;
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
        if (requestCode == REQ_CAMERA && (results.length == 0 || results[0] != PackageManager.PERMISSION_GRANTED)) {
            fail("カメラの使用が許可されませんでした。");
        }
    }

    private void fail(String msg) {
        Toast.makeText(this, msg, Toast.LENGTH_LONG).show();
        finish();
    }

    // =====================================================================
    // 描画とゲームの進行（GL スレッド）
    // =====================================================================

    @Override
    public void onSurfaceCreated(GL10 gl, EGLConfig config) {
        GLES20.glClearColor(0f, 0f, 0f, 1f);
        background.createOnGlThread();
        renderer.create();
        trackMesh = track.buildMesh();
        decorMesh = track.buildDecor();
        shadowMesh = Mesh.shadow();
        player.mesh = Mesh.car(0.95f, 0.75f, 0.05f);   // 黄色：自分
        cpus[0].mesh = Mesh.car(0.2f, 0.45f, 0.95f);   // 青
        cpus[1].mesh = Mesh.car(0.9f, 0.2f, 0.25f);    // 赤
    }

    @Override
    public void onSurfaceChanged(GL10 gl, int width, int height) {
        GLES20.glViewport(0, 0, width, height);
        viewW = width;
        viewH = height;
        viewportChanged = true;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onDrawFrame(GL10 gl) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT | GLES20.GL_DEPTH_BUFFER_BIT);
        Session s = session;
        if (s == null) return;
        if (viewportChanged) {
            s.setDisplayGeometry(getWindowManager().getDefaultDisplay().getRotation(), viewW, viewH);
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

        long now = frame.getTimestamp();
        float dt = lastFrameNs == 0 ? 0f : Math.min((now - lastFrameNs) / 1e9f, 0.05f);
        lastFrameNs = now;

        Camera camera = frame.getCamera();
        boolean tracking = camera.getTrackingState() == TrackingState.TRACKING;

        handleRequests(now);

        // コースを置く場所を探す
        boolean hasPlane = false;
        if (state == SETUP && tracking) {
            previewPose = null;
            HitResult inside = null, any = null;
            for (HitResult h : frame.hitTest(viewW / 2f, viewH / 2f)) {
                Trackable t = h.getTrackable();
                if (t instanceof Plane
                        && t.getTrackingState() == TrackingState.TRACKING
                        && ((Plane) t).getType() == Plane.Type.HORIZONTAL_UPWARD_FACING) {
                    if (any == null) any = h;
                    if (((Plane) t).isPoseInPolygon(h.getHitPose())) {
                        inside = h;
                        break;
                    }
                }
            }
            // 認識した面の範囲内が優先。認識し始めで範囲が狭いときは、その面の延長上でも置けるようにする
            HitResult use = inside != null ? inside : any;
            if (use != null) {
                previewPose = facingCamera(use.getHitPose(), camera.getPose());
                previewPlane = use.getTrackable();
                hasPlane = true;
            }
        }
        if (state == SETUP) planeFound = hasPlane;
        if (placeRequested) {
            placeRequested = false;
            if (state == SETUP && previewPose != null && previewPlane != null) {
                anchor = previewPlane.createAnchor(previewPose);
                resetRace();
                setState(READY, false);
            }
        }

        if (tracking) updateGame(dt, now);

        // ----- 描画 -----
        if (!tracking) {
            postHud(trackingHint(camera.getTrackingFailureReason()), hasPlane);
            return;
        }
        camera.getViewMatrix(view, 0);
        camera.getProjectionMatrix(proj, 0, 0.02f, 50f);
        Matrix.multiplyMM(vp, 0, proj, 0, view, 0);
        renderer.begin();

        float scale = SCALES[scaleIdx];
        if (state == SETUP) {
            if (previewPose != null) {
                previewPose.toMatrix(anchorM, 0);
                Matrix.scaleM(trackM, 0, anchorM, 0, scale, scale, scale);
                renderer.draw(trackMesh, trackM, vp, 0.55f, false);
            }
        } else if (anchor != null && anchor.getTrackingState() == TrackingState.TRACKING) {
            anchor.getPose().toMatrix(anchorM, 0);
            Matrix.scaleM(trackM, 0, anchorM, 0, scale, scale, scale);
            renderer.draw(trackMesh, trackM, vp, 1f, false);
            renderer.draw(decorMesh, trackM, vp, 1f, false);
            Car[] all = {player, cpus[0], cpus[1]};
            for (Car c : all) {
                carMatrix(c);
                renderer.draw(shadowMesh, model, vp, 0.35f, true);
            }
            for (Car c : all) {
                carMatrix(c);
                renderer.draw(c.mesh, model, vp, 1f, false);
            }
        }
        postHud(null, hasPlane);
    }

    private void carMatrix(Car c) {
        Matrix.translateM(model, 0, trackM, 0, c.x, 0f, c.z);
        Matrix.rotateM(model, 0, (float) Math.toDegrees(c.heading), 0f, 1f, 0f);
    }

    /** 当たった点に、コースの手前（スタート側）がカメラに向くように回した姿勢。 */
    private static Pose facingCamera(Pose hit, Pose cam) {
        float[] zAxis = cam.getZAxis(); // カメラの後ろ向き
        float yaw = (float) Math.atan2(zAxis[0], zAxis[2]);
        float half = yaw / 2f;
        Pose rot = Pose.makeRotation(0f, (float) Math.sin(half), 0f, (float) Math.cos(half));
        return Pose.makeTranslation(hit.tx(), hit.ty(), hit.tz()).compose(rot);
    }

    private void handleRequests(long now) {
        if (replaceRequested) {
            replaceRequested = false;
            if (anchor != null) {
                anchor.detach();
                anchor = null;
            }
            setState(SETUP, false);
        }
        if (startRequested) {
            startRequested = false;
            if (state == READY || state == FINISHED) {
                resetRace();
                countdownStartNs = now;
                setState(COUNTDOWN, false);
            }
        }
    }

    private void resetRace() {
        placeOnGrid(player, -0.14f, -0.05f);
        placeOnGrid(cpus[0], -0.14f, 0.05f);
        placeOnGrid(cpus[1], -0.32f, 0f);
        cpus[0].skill = 0.9f;
        cpus[1].skill = 0.8f;
        cpus[0].lane = 0.05f;
        cpus[1].lane = -0.03f;
        lastLapDone = 0;
        bestLap = 0;
        finishTime = 0;
        playerRank = 1;
    }

    private void placeOnGrid(Car c, float s, float lane) {
        track.pointAt(s, lane, tmp3);
        c.x = tmp3[0];
        c.z = tmp3[1];
        c.heading = tmp3[2];
        c.v = 0;
        c.progress = s;
        c.idx = track.indexAt(s);
        c.lane = lane;
        c.finished = false;
    }

    private void updateGame(float dt, long now) {
        if (state == COUNTDOWN) {
            if (now - countdownStartNs >= 3_000_000_000L) {
                raceStartNs = now;
                lapStartNs = now;
                setState(RACING, false);
            }
            return;
        }
        if (state != RACING && state != FINISHED) return;

        // CPU：コースに沿って、カーブの手前で減速する
        for (Car c : cpus) {
            float vt = VMAX * c.skill / (1f + 0.3f * track.curvAhead(c.progress, 0.35f));
            if (c.finished) vt *= 0.5f;
            if (c.v < vt) c.v = Math.min(vt, c.v + ACCEL * dt);
            else c.v = Math.max(vt, c.v - BRAKE * dt);
            c.progress += c.v * dt;
            track.pointAt(c.progress, c.lane, tmp3);
            c.x = tmp3[0];
            c.z = tmp3[1];
            c.heading = tmp3[2];
            if (!c.finished && c.progress >= LAPS * track.length) c.finished = true;
        }

        // 自分の車
        Car p = player;
        boolean control = state == RACING;
        boolean gas = control && keyGas, brake = control && keyBrake;
        float steer = control ? (keyLeft ? 1f : 0f) - (keyRight ? 1f : 0f) : 0f;
        if (gas) p.v += ACCEL * dt;
        if (brake) p.v -= BRAKE * dt;
        if (!gas && !brake) p.v -= Math.signum(p.v) * Math.min(Math.abs(p.v), DRAG * dt);
        int k = track.nearest(p.x, p.z, p.idx);
        float lat = track.lateral(p.x, p.z, k);
        boolean offroad = Math.abs(lat) > Track.HW;
        float vmax = offroad ? VMAX_OFFROAD : VMAX;
        if (p.v > vmax) p.v = Math.max(vmax, p.v - 2.5f * dt);
        if (p.v < -0.3f) p.v = -0.3f;
        float grip = Math.min(Math.abs(p.v) / 0.25f, 1f);
        p.heading += steer * TURN * grip * Math.signum(p.v) * dt;
        p.x += (float) Math.sin(p.heading) * p.v * dt;
        p.z += (float) Math.cos(p.heading) * p.v * dt;

        // コースから離れすぎたら見えない壁で押し戻す
        k = track.nearest(p.x, p.z, k);
        lat = track.lateral(p.x, p.z, k);
        float wall = Track.HW + 0.12f;
        if (Math.abs(lat) > wall) {
            float push = lat - Math.signum(lat) * wall;
            p.x -= track.nx[k] * push;
            p.z -= track.nz[k] * push;
            p.v *= 0.5f;
        }
        // CPU とぶつかったら押し返す
        for (Car c : cpus) {
            float dx = p.x - c.x, dz = p.z - c.z;
            float d = (float) Math.sqrt(dx * dx + dz * dz);
            if (d < 0.075f && d > 1e-4f) {
                float push = (0.075f - d);
                p.x += dx / d * push;
                p.z += dz / d * push;
                p.v *= 0.7f;
            }
        }

        // 進んだ距離（逆走すると減る）
        float dArc = track.arcAt(k) - track.arcAt(p.idx);
        if (dArc > track.length / 2) dArc -= track.length;
        if (dArc < -track.length / 2) dArc += track.length;
        p.progress += dArc;
        p.idx = k;

        if (state == RACING) {
            int lapDone = (int) Math.floor(p.progress / track.length);
            if (lapDone > lastLapDone && lapDone >= 1) {
                float lap = (now - lapStartNs) / 1e9f;
                if (bestLap == 0 || lap < bestLap) bestLap = lap;
                lapStartNs = now;
                lastLapDone = lapDone;
            }
            int ahead = 0;
            for (Car c : cpus) if (c.progress > p.progress) ahead++;
            playerRank = 1 + ahead;
            if (p.progress >= LAPS * track.length) {
                int done = 0;
                for (Car c : cpus) if (c.finished) done++;
                playerRank = 1 + done;
                finishTime = (now - raceStartNs) / 1e9f;
                setState(FINISHED, false);
            }
        }
    }

    private void setState(int s, boolean hasPlane) {
        state = s;
        runOnUiThread(() -> {
            uiState = s;
            applyUi(s, hasPlane);
            if (s == FINISHED) showResult();
        });
    }

    private void showResult() {
        float best = prefs.getFloat("bestTime_" + scaleIdx, 0f);
        boolean record = best == 0f || finishTime < best;
        if (record) prefs.edit().putFloat("bestTime_" + scaleIdx, finishTime).apply();
        String rank = playerRank + "位 / 3台";
        guideText.setText(rank + "\nタイム " + fmtTime(finishTime)
                + (bestLap > 0 ? "　ベストラップ " + fmtTime(bestLap) : "")
                + (record ? "\n★ 自己ベスト更新！" : "\n自己ベスト " + fmtTime(best))
                + "\n「もう一度」で再挑戦、「置き直す」で場所や大きさを変えられます。");
    }

    // ---------- 表示の更新 ----------

    private String lastHud = "";

    private void postHud(String trackingMsg, boolean hasPlane) {
        int s = state;
        long now = lastFrameNs;
        String lap, time, rank, big;
        int lapNo = Math.max(1, Math.min(LAPS, (int) Math.floor(player.progress / track.length) + 1));
        lap = "LAP " + lapNo + "/" + LAPS;
        rank = playerRank + "位";
        if (s == COUNTDOWN) {
            int left = 3 - (int) ((now - countdownStartNs) / 1_000_000_000L);
            big = String.valueOf(Math.max(1, left));
            time = fmtTime(0);
        } else if (s == RACING) {
            big = now - raceStartNs < 1_000_000_000L ? "GO!" : "";
            time = fmtTime((now - raceStartNs) / 1e9f);
        } else if (s == FINISHED) {
            big = "GOAL!";
            time = fmtTime(finishTime);
            lap = "LAP " + LAPS + "/" + LAPS;
        } else {
            big = "";
            time = "";
        }
        if (trackingMsg != null && (s == COUNTDOWN || s == RACING)) big = "";
        String key = s + "|" + hasPlane + "|" + lap + time + rank + big + trackingMsg;
        if (key.equals(lastHud)) return;
        lastHud = key;
        final String fl = lap, ft = time, fr = rank, fb = big;
        runOnUiThread(() -> {
            if (s == SETUP && uiState == SETUP) applyUi(SETUP, hasPlane);
            lapText.setText(fl);
            timeText.setText(ft);
            rankText.setText(fr);
            bigText.setText(fb);
            if (trackingMsg != null && s == SETUP) {
                stepText.setText("手順 1 / 4　床や机を探す");
                guideText.setText(trackingMsg);
            }
        });
    }

    private static String fmtTime(float sec) {
        int m = (int) (sec / 60);
        float r = sec - m * 60;
        return String.format(Locale.JAPAN, "%d:%05.2f", m, r);
    }

    private static String trackingHint(TrackingFailureReason r) {
        switch (r) {
            case INSUFFICIENT_LIGHT:
                return "暗すぎます。明るい場所で遊んでください。";
            case EXCESSIVE_MOTION:
                return "動かすのが速すぎます。ゆっくり動かしてください。";
            case INSUFFICIENT_FEATURES:
                return "模様のある床や机を映してください。";
            default:
                return "スマホをゆっくり左右に動かして、周りを認識させてください。";
        }
    }

    // =====================================================================
    // UI 部品
    // =====================================================================

    /** 押している間だけ ON になるボタン。 0=左 1=右 2=アクセル 3=ブレーキ */
    @SuppressLint("ClickableViewAccessibility")
    private TextView pedal(String text, int which) {
        TextView t = label(which >= 2 ? 16 : 26, Color.WHITE, true);
        t.setText(text);
        int base = which == 2 ? Color.argb(200, 40, 160, 70) : which == 3 ? Color.argb(200, 180, 50, 50)
                : Color.argb(170, 30, 30, 36);
        t.setBackground(rounded(base, 18));
        t.setOnTouchListener((v, e) -> {
            int a = e.getActionMasked();
            boolean down = a == MotionEvent.ACTION_DOWN || a == MotionEvent.ACTION_POINTER_DOWN
                    || (a == MotionEvent.ACTION_MOVE && keyOf(which));
            if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) down = false;
            setKey(which, down);
            v.setAlpha(down ? 0.6f : 1f);
            return true;
        });
        return t;
    }

    private boolean keyOf(int w) {
        return w == 0 ? keyLeft : w == 1 ? keyRight : w == 2 ? keyGas : keyBrake;
    }

    private void setKey(int w, boolean on) {
        if (w == 0) keyLeft = on;
        else if (w == 1) keyRight = on;
        else if (w == 2) keyGas = on;
        else keyBrake = on;
    }

    private TextView label(int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button button(String text, boolean primary) {
        return button(text, primary, null);
    }

    private Button button(String text, boolean primary, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        b.setTextColor(primary ? Color.BLACK : Color.WHITE);
        b.setBackground(rounded(primary ? Color.rgb(255, 204, 0) : Color.argb(40, 255, 255, 255), 10));
        if (l != null) b.setOnClickListener(l);
        return b;
    }

    private LinearLayout.LayoutParams weight(int height) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0,
                height == 0 ? ViewGroup.LayoutParams.WRAP_CONTENT : height, 1f);
        lp.setMargins(dp(3), 0, dp(3), 0);
        return lp;
    }

    private LinearLayout.LayoutParams size(int wDp, int hDp) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(wDp), dp(hDp));
        lp.setMargins(dp(5), 0, dp(5), 0);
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
