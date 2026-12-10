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
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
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
import com.google.ar.core.ArCoreApk;
import com.google.ar.core.Camera;
import com.google.ar.core.Config;
import com.google.ar.core.Frame;
import com.google.ar.core.Plane;
import com.google.ar.core.Pose;
import com.google.ar.core.Session;
import com.google.ar.core.TrackingState;
import com.google.ar.core.exceptions.CameraNotAvailableException;
import com.google.ar.core.exceptions.UnavailableDeviceNotCompatibleException;
import com.google.ar.core.exceptions.UnavailableUserDeclinedInstallationException;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Random;
import java.util.concurrent.atomic.AtomicInteger;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

/**
 * おばけ屋敷シューター。部屋の中に出てくるおばけを、スマホを銃にして撃退する AR ガンシューティング。
 * 3 ステージ＋ボス戦。中央の照準でねらって、画面をタップで撃つ。
 */
public class GhostActivity extends Activity implements GLSurfaceView.Renderer {
    private static final int REQ_CAMERA = 1;

    // 状態
    private static final int SCAN = 0, READY = 1, PLAY = 2, STAGE_CLEAR = 3, GAME_OVER = 4, RESULT = 5;
    // 敵の種類
    private static final int GHOST = 0, BAT = 1, BIG = 2, CAT = 3, BOSS = 4;

    private static final int MAX_LIFE = 5, MAX_AMMO = 6, LAST_STAGE = 3;
    private static final String[] STAGE_NAMES = {"STAGE 1　げんかん", "STAGE 2　ろうか", "STAGE 3　屋根裏", "FINAL　おばけの王さま"};

    private static final class Enemy {
        int type;
        float x, y, z, targetY, speed, hp, maxHp, t, attackT, flash, facing;
        float dying = -1;
        boolean scored = true;
        boolean rising;
        float vx, vz;                 // ネコの移動
        float cx, cz, sideX, sideZ;   // ボスの中心と左右の向き
        float fireT, minionT;
    }

    private static final class Fireball {
        float x, y, z, vx, vy, vz, t;
        boolean dead;
    }

    private static final class Particle {
        float x, y, z, vx, vy, vz, life;
    }

    private static final class FloatText {
        String s;
        float x, y, z, t;
        int color;
    }

    // ---------- UI ----------
    private GLSurfaceView surfaceView;
    private GhostOverlay overlay;
    private TextView lifeText, scoreText, stageText, ammoText, bigText, stepText, guideText;
    private LinearLayout hud, panel, bottomBar;
    private Button btnA, btnB;

    // ---------- AR ----------
    private Session session;
    private boolean installRequested, permissionRequested;
    private final BackgroundRenderer background = new BackgroundRenderer();
    private final Mesh.Renderer renderer = new Mesh.Renderer();
    private volatile boolean viewportChanged;
    private int viewW, viewH;

    // ---------- ゲーム（GL スレッド） ----------
    private Mesh ghostMesh, bigMesh, batMesh, catMesh, bossMesh, fireMesh, particleMesh, darkMesh;
    private final List<Enemy> enemies = new ArrayList<>();
    private final List<Fireball> fireballs = new ArrayList<>();
    private final List<Particle> particles = new ArrayList<>();
    private final List<FloatText> floats = new ArrayList<>();
    private final List<float[]> spawnQueue = new ArrayList<>(); // {時刻, 種類}
    private final Random rnd = new Random();
    private volatile int state = SCAN;
    private final AtomicInteger shootRequests = new AtomicInteger();
    private volatile boolean reloadRequested, startRequested, continueRequested, quitRequested;
    private int stage, life, ammo, score, shots, hits, headshots, continues;
    private boolean stageNoDamage, cleared;
    private float stageTime, stateTime, reloadT, hitMarker, muzzle, damage, trackingTime;
    private String bigMsg = "";
    private float bigMsgT;
    private long lastFrameNs;
    private float camX, camY, camZ, fwdX, fwdY, fwdZ;

    private final float[] view = new float[16], proj = new float[16], vp = new float[16];
    private final float[] model = new float[16], ident = new float[16];
    private final float[] tmp4 = new float[4], out4 = new float[4];

    private SoundFx sound;
    private Vibrator vibrator;
    private SharedPreferences prefs;

    // =====================================================================
    // 画面作り
    // =====================================================================

    @Override
    @SuppressLint("ClickableViewAccessibility")
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        prefs = getSharedPreferences("ghost", MODE_PRIVATE);
        sound = new SoundFx();
        vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        surfaceView = new GLSurfaceView(this);
        surfaceView.setPreserveEGLContextOnPause(true);
        surfaceView.setEGLContextClientVersion(2);
        surfaceView.setEGLConfigChooser(8, 8, 8, 8, 16, 0);
        surfaceView.setRenderer(this);
        surfaceView.setRenderMode(GLSurfaceView.RENDERMODE_CONTINUOUSLY);
        root.addView(surfaceView, match());

        // 画面のどこをタップしても撃てる
        overlay = new GhostOverlay(this);
        overlay.setOnTouchListener((v, e) -> {
            int a = e.getActionMasked();
            if (a == MotionEvent.ACTION_DOWN || a == MotionEvent.ACTION_POINTER_DOWN) shootRequests.incrementAndGet();
            return true;
        });
        root.addView(overlay, match());

        // 上：ライフ・ステージ・スコア
        hud = new LinearLayout(this);
        hud.setOrientation(LinearLayout.HORIZONTAL);
        hud.setGravity(Gravity.CENTER_VERTICAL);
        hud.setPadding(dp(14), dp(8), dp(14), dp(8));
        hud.setBackground(rounded(Color.argb(170, 0, 0, 0), 14));
        lifeText = label(18, Color.rgb(255, 80, 90), true);
        stageText = label(13, Color.rgb(200, 200, 210), true);
        scoreText = label(18, Color.rgb(255, 220, 60), true);
        hud.addView(lifeText, weight(0));
        hud.addView(stageText, weight(0));
        hud.addView(scoreText, weight(0));
        FrameLayout.LayoutParams hudLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP);
        hudLp.setMargins(dp(12), dp(36), dp(12), 0);
        root.addView(hud, hudLp);

        // 大きな文字（STAGE 1 など）
        bigText = label(30, Color.WHITE, true);
        bigText.setShadowLayer(14, 0, 0, Color.BLACK);
        FrameLayout.LayoutParams bigLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP);
        bigLp.topMargin = dp(170);
        root.addView(bigText, bigLp);

        // 下（プレイ中）：弾とリロード
        bottomBar = new LinearLayout(this);
        bottomBar.setGravity(Gravity.CENTER_VERTICAL);
        ammoText = label(22, Color.WHITE, true);
        ammoText.setPadding(dp(14), dp(10), dp(14), dp(10));
        ammoText.setBackground(rounded(Color.argb(170, 0, 0, 0), 14));
        bottomBar.addView(ammoText, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        Button reload = button("リロード", true, v -> reloadRequested = true);
        LinearLayout.LayoutParams rl = new LinearLayout.LayoutParams(dp(120), dp(64));
        rl.leftMargin = dp(12);
        bottomBar.addView(reload, rl);
        FrameLayout.LayoutParams bbLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM);
        bbLp.setMargins(dp(12), 0, dp(12), dp(36));
        root.addView(bottomBar, bbLp);

        // 下（プレイ前・後）：手順ガイド
        panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(16), dp(12), dp(16), dp(28));
        panel.setBackgroundColor(Color.argb(230, 16, 12, 24));
        panel.setClickable(true); // パネルのタップで弾が出ないように
        stepText = label(12, Color.rgb(190, 140, 255), true);
        stepText.setGravity(Gravity.START);
        guideText = label(15, Color.WHITE, false);
        guideText.setGravity(Gravity.START);
        guideText.setLineSpacing(0, 1.25f);
        panel.addView(stepText);
        panel.addView(guideText);
        LinearLayout row = new LinearLayout(this);
        row.setPadding(0, dp(12), 0, 0);
        btnA = button("", true, null);
        btnB = button("", false, null);
        row.addView(btnA, weight(dp(48)));
        row.addView(btnB, weight(dp(48)));
        row.addView(button("遊び方", false, v -> showHelp()), weight(dp(48)));
        panel.addView(row);
        root.addView(panel, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));

        setContentView(root);
        applyUi(SCAN);

        if (!prefs.getBoolean("helpShown", false)) {
            prefs.edit().putBoolean("helpShown", true).apply();
            showHelp();
        }
    }

    private void showHelp() {
        new AlertDialog.Builder(this)
                .setTitle("おばけ屋敷シューターの遊び方")
                .setMessage(
                        "① 立って、スマホを持ったまま周りをゆっくり見回します。\n\n"
                                + "② 「スタート」を押すと、部屋のあちこちからおばけが近づいてきます。\n\n"
                                + "③ 画面中央の照準をおばけに合わせて、画面をタップで撃ちます。頭に当てるとボーナス！\n\n"
                                + "④ 弾は 6 発。「リロード」ボタンか、スマホを下に向けると補充されます。\n\n"
                                + "⑤ 近づかれるとライフが減ります。画面の端の矢印は、見えないところにいるおばけの方向です。\n\n"
                                + "⑥ オレンジのネコのおばけは味方です。撃つと減点！\n\n"
                                + "3 ステージのあとに、おばけの王さまとの対決があります。王さまの火の玉は撃ち落とせます。\n\n"
                                + "※ 周りに物がない、広くて安全な場所で遊んでください。")
                .setPositiveButton("OK", null)
                .show();
    }

    private void applyUi(int s) {
        boolean playing = s == PLAY || s == STAGE_CLEAR;
        hud.setVisibility(s == SCAN || s == READY ? View.GONE : View.VISIBLE);
        bottomBar.setVisibility(playing ? View.VISIBLE : View.GONE);
        panel.setVisibility(playing ? View.GONE : View.VISIBLE);
        btnA.setVisibility(View.VISIBLE);
        btnB.setVisibility(View.VISIBLE);
        switch (s) {
            case SCAN:
                stepText.setText("手順 1 / 3　周りを認識");
                guideText.setText("立って、スマホを持ったまま周りをゆっくり見回してください。");
                btnA.setVisibility(View.INVISIBLE);
                setBtn(btnB, "メニューへ", v -> finish());
                break;
            case READY:
                stepText.setText("手順 2 / 3　準備OK");
                guideText.setText("照準でおばけをねらって、画面をタップで撃ちます。弾は 6 発。「リロード」かスマホを下に向けると補充。"
                        + "オレンジのネコは撃たないで！ 画面の端の矢印は、見えないおばけの方向です。\n"
                        + "※ 周りに物がない、広い場所で遊んでください。");
                setBtn(btnA, "スタート", v -> startRequested = true);
                setBtn(btnB, "メニューへ", v -> finish());
                break;
            case GAME_OVER:
                stepText.setText("ゲームオーバー");
                guideText.setText("おばけにやられてしまった…\nコンティニューすると、このステージの続きから遊べます（ランクは下がります）。");
                setBtn(btnA, "コンティニュー", v -> continueRequested = true);
                setBtn(btnB, "やめる", v -> quitRequested = true);
                break;
            case RESULT:
                stepText.setText(cleared ? "手順 3 / 3　クリア！" : "結果");
                guideText.setText(resultText());
                setBtn(btnA, "もう一度", v -> startRequested = true);
                setBtn(btnB, "メニューへ", v -> finish());
                break;
            default:
                break;
        }
    }

    private String resultText() {
        int best = prefs.getInt("best", 0);
        boolean record = score > best;
        if (record) prefs.edit().putInt("best", score).apply();
        int acc = shots == 0 ? 0 : Math.round(100f * hits / shots);
        return (cleared ? "おばけ屋敷を守りきった！" : "おつかれさま！")
                + "\nランク " + rank() + "　スコア " + score
                + "\n命中率 " + acc + "%　ヘッドショット " + headshots + "　コンティニュー " + continues
                + (record ? "\n★ ハイスコア更新！" : "\nハイスコア " + best);
    }

    private String rank() {
        String r = score >= 13000 ? "S" : score >= 9500 ? "A" : score >= 6000 ? "B" : "C";
        if (!cleared && r.equals("S")) r = "A";
        if (continues > 0 && (r.equals("S") || r.equals("A"))) r = "B";
        return r;
    }

    private void setBtn(Button b, String text, View.OnClickListener l) {
        b.setText(text);
        b.setOnClickListener(l);
    }

    // =====================================================================
    // ライフサイクル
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
    }

    @Override
    protected void onDestroy() {
        if (session != null) {
            session.close();
            session = null;
        }
        sound.release();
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
        ghostMesh = GhostModels.ghost(0.93f, 0.95f, 1f, 0.08f, 0.05f, 0.15f, false, false);
        bigMesh = GhostModels.ghost(0.72f, 1f, 0.78f, 0.6f, 0f, 0.05f, true, false);
        bossMesh = GhostModels.ghost(0.62f, 0.45f, 0.9f, 1f, 0.15f, 0.1f, true, true);
        batMesh = GhostModels.bat();
        catMesh = GhostModels.cat();
        fireMesh = GhostModels.fireball();
        particleMesh = GhostModels.particle();
        darkMesh = GhostModels.screenQuad();
        Matrix.setIdentityM(ident, 0);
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
        if (!tracking) {
            shootRequests.set(0);
            postUi(false);
            return;
        }
        Pose cp = camera.getPose();
        camX = cp.tx();
        camY = cp.ty();
        camZ = cp.tz();
        float[] zAxis = cp.getZAxis();
        fwdX = -zAxis[0];
        fwdY = -zAxis[1];
        fwdZ = -zAxis[2];
        camera.getViewMatrix(view, 0);
        camera.getProjectionMatrix(proj, 0, 0.05f, 60f);
        Matrix.multiplyMM(vp, 0, proj, 0, view, 0);

        if (state == SCAN) {
            trackingTime += dt;
            if (trackingTime > 1.2f) setState(READY);
        }
        handleRequests(s);
        update(dt, s);
        draw();
        postUi(true);
    }

    private void handleRequests(Session s) {
        if (startRequested) {
            startRequested = false;
            if (state == READY || state == RESULT) startGame(s);
        }
        if (continueRequested) {
            continueRequested = false;
            if (state == GAME_OVER) {
                continues++;
                life = MAX_LIFE;
                ammo = MAX_AMMO;
                for (Enemy e : enemies) {
                    if (e.dying < 0 && e.type != BOSS) {
                        e.dying = 0;
                        e.scored = false;
                    }
                }
                fireballs.clear();
                setState(PLAY);
            }
        }
        if (quitRequested) {
            quitRequested = false;
            if (state == GAME_OVER) {
                cleared = false;
                setState(RESULT);
            }
        }
    }

    private void startGame(Session s) {
        enemies.clear();
        fireballs.clear();
        particles.clear();
        floats.clear();
        score = shots = hits = headshots = continues = 0;
        life = MAX_LIFE;
        ammo = MAX_AMMO;
        cleared = false;
        startStage(0);
        setState(PLAY);
    }

    private void startStage(int st) {
        stage = st;
        stageTime = 0;
        stageNoDamage = true;
        spawnQueue.clear();
        switch (st) {
            case 0:
                for (int i = 0; i < 8; i++) spawnQueue.add(new float[] {2.5f + i * 2.4f, GHOST});
                break;
            case 1:
                for (int i = 0; i < 10; i++) spawnQueue.add(new float[] {2.5f + i * 2.0f, GHOST});
                for (int i = 0; i < 4; i++) spawnQueue.add(new float[] {5f + i * 4.5f, BAT});
                spawnQueue.add(new float[] {9f, CAT});
                break;
            case 2:
                for (int i = 0; i < 10; i++) spawnQueue.add(new float[] {2.5f + i * 1.7f, GHOST});
                for (int i = 0; i < 4; i++) spawnQueue.add(new float[] {4f + i * 4f, BAT});
                for (int i = 0; i < 3; i++) spawnQueue.add(new float[] {7f + i * 6f, BIG});
                spawnQueue.add(new float[] {6f, CAT});
                spawnQueue.add(new float[] {16f, CAT});
                break;
            default:
                spawnQueue.add(new float[] {2.5f, BOSS});
                spawnQueue.add(new float[] {14f, CAT});
                break;
        }
        showBig(STAGE_NAMES[Math.min(st, STAGE_NAMES.length - 1)], 2.5f);
        if (st == LAST_STAGE) sound.boss();
    }

    private void showBig(String msg, float sec) {
        bigMsg = msg;
        bigMsgT = sec;
    }

    // ---------- 1 コマ分の進行 ----------

    private void update(float dt, Session s) {
        stateTime += dt;
        hitMarker = Math.max(0, hitMarker - dt * 6);
        muzzle = Math.max(0, muzzle - dt * 14);
        damage = Math.max(0, damage - dt * 1.8f);
        if (bigMsgT > 0) bigMsgT -= dt;

        boolean active = state == PLAY || state == STAGE_CLEAR;
        if (state == PLAY) {
            stageTime += dt;
            for (Iterator<float[]> it = spawnQueue.iterator(); it.hasNext(); ) {
                float[] q = it.next();
                if (stageTime >= q[0]) {
                    spawn((int) q[1], s);
                    it.remove();
                }
            }
        }

        // リロード（ボタン、またはスマホを下に向ける）
        if (reloadRequested || (fwdY < -0.8f && ammo < MAX_AMMO)) {
            if (active && reloadT <= 0 && ammo < MAX_AMMO) {
                reloadT = 0.55f;
                sound.reload();
            }
            reloadRequested = false;
        }
        if (reloadT > 0) {
            reloadT -= dt;
            if (reloadT <= 0) ammo = MAX_AMMO;
        }

        int shotsNow = shootRequests.getAndSet(0);
        if (state == PLAY) {
            for (int i = 0; i < shotsNow; i++) shoot();
        }

        if (state == PLAY || state == STAGE_CLEAR || state == GAME_OVER) {
            updateEnemies(dt, s);
            updateFireballs(dt);
        }
        for (Iterator<Particle> it = particles.iterator(); it.hasNext(); ) {
            Particle p = it.next();
            p.life -= dt;
            if (p.life <= 0) {
                it.remove();
                continue;
            }
            p.vy -= 1.2f * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
        }
        for (Iterator<FloatText> it = floats.iterator(); it.hasNext(); ) {
            FloatText f = it.next();
            f.t += dt;
            f.y += 0.18f * dt;
            if (f.t > 1.1f) it.remove();
        }

        if (state == PLAY && spawnQueue.isEmpty() && stageTime > 3f && hostileCount() == 0) {
            int bonus = 500 * (stage + 1) + (stageNoDamage ? 1000 : 0);
            score += bonus;
            for (Enemy e : enemies) {
                if (e.type == CAT && e.dying < 0) {
                    e.dying = 0;
                    e.scored = false;
                }
            }
            sound.clear();
            if (stage >= LAST_STAGE) {
                cleared = true;
                showBig("おばけ屋敷 クリア！", 3f);
                setState(RESULT);
            } else {
                showBig("STAGE CLEAR!  +" + bonus + (stageNoDamage ? "（ノーダメージ）" : ""), 3f);
                setState(STAGE_CLEAR);
            }
        }
        if (state == STAGE_CLEAR && stateTime > 3.2f) {
            startStage(stage + 1);
            setState(PLAY);
        }
    }

    private int hostileCount() {
        int n = 0;
        for (Enemy e : enemies) if (e.dying < 0 && e.type != CAT) n++;
        return n;
    }

    private float floorY(Session s) {
        float best = camY - 1.4f;
        boolean found = false;
        for (Plane p : s.getAllTrackables(Plane.class)) {
            if (p.getTrackingState() != TrackingState.TRACKING || p.getSubsumedBy() != null) continue;
            if (p.getType() != Plane.Type.HORIZONTAL_UPWARD_FACING) continue;
            float y = p.getCenterPose().ty();
            if (y < camY - 0.6f && (!found || y < best)) {
                best = y;
                found = true;
            }
        }
        return best;
    }

    private void spawn(int type, Session s) {
        Enemy e = new Enemy();
        e.type = type;
        float yaw = (float) Math.atan2(fwdX, fwdZ);
        boolean behind = (stage == 1 && rnd.nextFloat() < 0.15f) || (stage >= 2 && rnd.nextFloat() < 0.25f);
        float off = behind ? (rnd.nextBoolean() ? 1 : -1) * (float) Math.toRadians(110 + rnd.nextFloat() * 50)
                : (float) Math.toRadians(-55 + rnd.nextFloat() * 110);
        float dist = 3.0f + rnd.nextFloat() * 1.2f;
        float a = yaw + off;
        e.x = camX + (float) Math.sin(a) * dist;
        e.z = camZ + (float) Math.cos(a) * dist;
        e.y = camY + (-0.25f + rnd.nextFloat() * 0.6f);
        e.targetY = camY + (-0.2f + rnd.nextFloat() * 0.45f);
        e.hp = 1;
        switch (type) {
            case GHOST:
                e.speed = 0.3f + 0.04f * stage + rnd.nextFloat() * 0.05f;
                if (stage >= 1 && rnd.nextFloat() < 0.35f) { // 床からわき出る
                    e.rising = true;
                    e.y = floorY(s);
                    e.x = camX + (float) Math.sin(a) * (dist - 0.8f);
                    e.z = camZ + (float) Math.cos(a) * (dist - 0.8f);
                }
                break;
            case BAT:
                e.speed = 0.7f;
                break;
            case BIG:
                e.speed = 0.2f;
                e.hp = 3;
                e.targetY = camY - 0.1f;
                break;
            case CAT: {
                float ca = yaw + (float) Math.toRadians(rnd.nextBoolean() ? -45 : 45);
                e.x = camX + (float) Math.sin(ca) * 2.0f;
                e.z = camZ + (float) Math.cos(ca) * 2.0f;
                // 視線を横切る向きに進む
                float side = Math.signum(-(float) Math.sin(ca - yaw));
                e.vx = (float) Math.cos(yaw) * 0.35f * side;
                e.vz = -(float) Math.sin(yaw) * 0.35f * side;
                e.targetY = camY - 0.15f;
                break;
            }
            case BOSS: {
                e.hp = 30;
                e.cx = camX + fwdX / horiz(fwdX, fwdZ) * 3.2f;
                e.cz = camZ + fwdZ / horiz(fwdX, fwdZ) * 3.2f;
                e.sideX = fwdZ / horiz(fwdX, fwdZ);
                e.sideZ = -fwdX / horiz(fwdX, fwdZ);
                e.x = e.cx;
                e.z = e.cz;
                e.y = floorY(s) - 0.5f; // 床からせり上がる
                e.targetY = camY + 0.25f;
                e.fireT = 3.5f;
                e.minionT = 6f;
                showBig("おばけの王さまが現れた！", 2.5f);
                break;
            }
            default:
                break;
        }
        e.maxHp = e.hp;
        enemies.add(e);
    }

    private static float horiz(float x, float z) {
        return Math.max((float) Math.sqrt(x * x + z * z), 1e-3f);
    }

    private void updateEnemies(float dt, Session s) {
        for (Iterator<Enemy> it = enemies.iterator(); it.hasNext(); ) {
            Enemy e = it.next();
            e.t += dt;
            e.flash = Math.max(0, e.flash - dt);
            if (e.dying >= 0) {
                e.dying += dt;
                if (e.dying > 0.45f) it.remove();
                continue;
            }
            float dx = camX - e.x, dz = camZ - e.z;
            float hd = horiz(dx, dz);
            e.facing = (float) Math.atan2(dx, dz);
            float dist = (float) Math.sqrt(dx * dx + dz * dz + (camY - e.y) * (camY - e.y));
            boolean frozen = state == GAME_OVER;

            switch (e.type) {
                case GHOST:
                case BIG:
                case BAT: {
                    if (frozen) break;
                    float speed = e.speed;
                    float wob = e.type == BAT ? (float) Math.sin(e.t * 5) * 0.6f : (float) Math.sin(e.t * 1.5f) * 0.12f;
                    if (hd > 0.5f) {
                        e.x += (dx / hd * speed + dz / hd * wob) * dt;
                        e.z += (dz / hd * speed - dx / hd * wob) * dt;
                    }
                    float ty = e.type == BAT ? camY + (float) Math.sin(e.t * 2) * 0.25f : e.targetY;
                    float vy = e.rising ? 0.6f : 0.35f;
                    e.y += Math.max(-vy * dt, Math.min(vy * dt, ty - e.y));
                    if (Math.abs(ty - e.y) < 0.02f) e.rising = false;
                    if (dist < 0.65f) {
                        e.attackT += dt;
                        if (e.attackT > 0.9f) {
                            hurt();
                            e.dying = 0;
                            e.scored = false;
                        }
                    } else {
                        e.attackT = Math.max(0, e.attackT - dt);
                    }
                    break;
                }
                case CAT:
                    if (frozen) break;
                    e.x += e.vx * dt;
                    e.z += e.vz * dt;
                    e.y += (e.targetY + (float) Math.sin(e.t * 3) * 0.06f - e.y) * Math.min(1, dt * 3);
                    if (e.t > 10f) {
                        e.dying = 0;
                        e.scored = false;
                    }
                    break;
                case BOSS: {
                    if (frozen) break;
                    float sw = (float) Math.sin(e.t * 0.45f) * 1.1f;
                    e.x = e.cx + e.sideX * sw;
                    e.z = e.cz + e.sideZ * sw;
                    float ty = e.targetY + (float) Math.sin(e.t * 0.9f) * 0.15f;
                    e.y += Math.max(-0.5f * dt, Math.min(0.5f * dt, ty - e.y));
                    e.fireT -= dt;
                    if (e.fireT <= 0) {
                        e.fireT = e.hp > e.maxHp / 2 ? 2.6f : 1.6f;
                        launchFireball(e);
                    }
                    e.minionT -= dt;
                    if (e.minionT <= 0) {
                        e.minionT = 7f;
                        spawn(rnd.nextFloat() < 0.3f ? BAT : GHOST, s);
                    }
                    break;
                }
                default:
                    break;
            }
        }
    }

    private void launchFireball(Enemy boss) {
        Fireball f = new Fireball();
        f.x = boss.x;
        f.y = boss.y + 0.2f;
        f.z = boss.z;
        float dx = camX - f.x, dy = camY - 0.1f - f.y, dz = camZ - f.z;
        float l = (float) Math.sqrt(dx * dx + dy * dy + dz * dz);
        float sp = 0.75f;
        f.vx = dx / l * sp;
        f.vy = dy / l * sp;
        f.vz = dz / l * sp;
        fireballs.add(f);
    }

    private void updateFireballs(float dt) {
        if (state == GAME_OVER) return;
        for (Iterator<Fireball> it = fireballs.iterator(); it.hasNext(); ) {
            Fireball f = it.next();
            f.t += dt;
            f.x += f.vx * dt;
            f.y += f.vy * dt;
            f.z += f.vz * dt;
            float dx = camX - f.x, dy = camY - f.y, dz = camZ - f.z;
            if (dx * dx + dy * dy + dz * dz < 0.3f * 0.3f) {
                hurt();
                f.dead = true;
            }
            if (f.dead || f.t > 9f) it.remove();
        }
    }

    private void hurt() {
        if (state != PLAY && state != STAGE_CLEAR) return;
        life--;
        damage = 1f;
        stageNoDamage = false;
        sound.hurt();
        vibrate(250);
        if (life <= 0) {
            life = 0;
            setState(GAME_OVER);
        }
    }

    // ---------- 射撃 ----------

    /** 照準の先で一番近い的。結果は hitEnemy / hitFire / hitHead に入る。 */
    private Enemy hitEnemy;
    private Fireball hitFire;
    private boolean hitHead;

    private boolean raycast() {
        hitEnemy = null;
        hitFire = null;
        hitHead = false;
        float best = Float.MAX_VALUE;
        for (Enemy e : enemies) {
            if (e.dying >= 0) continue;
            float sc = scaleOf(e.type);
            if (e.type == BAT) {
                float t = raySphere(e.x, e.y, e.z, 0.13f);
                if (t > 0 && t < best) {
                    best = t;
                    hitEnemy = e;
                    hitHead = false;
                }
                continue;
            }
            float th = raySphere(e.x, e.y + 0.12f * sc, e.z, 0.15f * sc * 1.2f);
            float tb = raySphere(e.x, e.y - 0.08f * sc, e.z, 0.2f * sc * 1.2f);
            if (th > 0 && th < best && (tb < 0 || th <= tb + 0.05f)) {
                best = th;
                hitEnemy = e;
                hitHead = true;
            } else if (tb > 0 && tb < best) {
                best = tb;
                hitEnemy = e;
                hitHead = false;
            }
        }
        for (Fireball f : fireballs) {
            float t = raySphere(f.x, f.y, f.z, 0.12f);
            if (t > 0 && t < best) {
                best = t;
                hitFire = f;
                hitEnemy = null;
            }
        }
        return hitEnemy != null || hitFire != null;
    }

    /** カメラから前方への光線と球の交点までの距離。当たらなければ -1。 */
    private float raySphere(float cx, float cy, float cz, float r) {
        float ox = cx - camX, oy = cy - camY, oz = cz - camZ;
        float tca = ox * fwdX + oy * fwdY + oz * fwdZ;
        if (tca < 0) return -1;
        float d2 = ox * ox + oy * oy + oz * oz - tca * tca;
        if (d2 > r * r) return -1;
        return tca - (float) Math.sqrt(r * r - d2);
    }

    private static float scaleOf(int type) {
        switch (type) {
            case BIG:
                return 1.5f;
            case BOSS:
                return 3.2f;
            case CAT:
                return 0.85f;
            default:
                return 1f;
        }
    }

    private void shoot() {
        if (reloadT > 0) return;
        if (ammo <= 0) {
            sound.empty();
            showBig("リロード！", 0.8f);
            return;
        }
        ammo--;
        shots++;
        muzzle = 1f;
        sound.shot();
        vibrate(20);
        if (!raycast()) return;
        hits++;
        hitMarker = 1f;
        if (hitFire != null) {
            hitFire.dead = true;
            score += 50;
            burst(hitFire.x, hitFire.y, hitFire.z, 8);
            addText("+50", hitFire.x, hitFire.y, hitFire.z, 0);
            sound.hit();
            return;
        }
        Enemy e = hitEnemy;
        if (e.type == CAT) {
            score = Math.max(0, score - 500);
            e.dying = 0;
            e.scored = false;
            addText("ネコを撃っちゃダメ！ -500", e.x, e.y + 0.2f, e.z, 1);
            sound.bad();
            return;
        }
        float dmg = hitHead ? 2 : 1;
        if (hitHead) headshots++;
        e.hp -= dmg;
        e.flash = 0.12f;
        if (e.hp > 0) {
            int pts = e.type == BOSS ? 20 : 10;
            score += pts;
            sound.hit();
            if (hitHead) addText("HEAD!", e.x, e.y + 0.3f * scaleOf(e.type), e.z, 2);
            return;
        }
        int pts;
        switch (e.type) {
            case BAT: pts = 150; break;
            case BIG: pts = 300; break;
            case BOSS: pts = 3000; break;
            default: pts = 100; break;
        }
        if (hitHead) pts += 50;
        score += pts;
        e.dying = 0;
        sound.kill();
        burst(e.x, e.y, e.z, e.type == BOSS ? 60 : 16);
        addText((hitHead ? "HEADSHOT +" : "+") + pts, e.x, e.y + 0.25f * scaleOf(e.type), e.z, hitHead ? 2 : 0);
        if (e.type == BOSS) {
            for (Enemy o : enemies) {
                if (o.dying < 0 && o != e) {
                    o.dying = 0;
                    o.scored = false;
                }
            }
            fireballs.clear();
        }
    }

    private void burst(float x, float y, float z, int n) {
        for (int i = 0; i < n; i++) {
            Particle p = new Particle();
            p.x = x;
            p.y = y;
            p.z = z;
            p.vx = (rnd.nextFloat() - 0.5f) * 1.6f;
            p.vy = rnd.nextFloat() * 1.2f;
            p.vz = (rnd.nextFloat() - 0.5f) * 1.6f;
            p.life = 0.5f + rnd.nextFloat() * 0.4f;
            particles.add(p);
        }
    }

    private void addText(String s, float x, float y, float z, int color) {
        FloatText f = new FloatText();
        f.s = s;
        f.x = x;
        f.y = y;
        f.z = z;
        f.color = color;
        floats.add(f);
    }

    private void vibrate(long ms) {
        if (vibrator == null || !vibrator.hasVibrator()) return;
        if (Build.VERSION.SDK_INT >= 26) {
            vibrator.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
        } else {
            vibrateLegacy(ms);
        }
    }

    @SuppressWarnings("deprecation")
    private void vibrateLegacy(long ms) {
        vibrator.vibrate(ms);
    }

    // ---------- 描画 ----------

    private void draw() {
        renderer.begin();
        boolean inGame = state != SCAN && state != READY;
        if (inGame) renderer.draw(darkMesh, ident, ident, 0.3f, true); // 部屋を少し暗く

        for (Enemy e : enemies) {
            if (e.dying >= 0) continue;
            enemyMatrix(e, 1f, 0f);
            float tr = 0, tg = 0, tb = 0;
            if (e.flash > 0) {
                float k = e.flash / 0.12f * 0.7f;
                tr = tg = tb = k;
            } else if (e.attackT > 0) {
                tr = 0.35f + 0.35f * (float) Math.sin(e.t * 25);
            } else if (e.type == BOSS && e.hp <= e.maxHp / 3) {
                tr = 0.15f + 0.15f * (float) Math.sin(e.t * 8);
            }
            renderer.draw(meshOf(e.type), model, vp, 1f, false, tr, tg, tb);
        }
        for (Fireball f : fireballs) {
            Matrix.setIdentityM(model, 0);
            Matrix.translateM(model, 0, f.x, f.y, f.z);
            float s = 1f + 0.15f * (float) Math.sin(f.t * 20);
            Matrix.scaleM(model, 0, s, s, s);
            renderer.draw(fireMesh, model, vp, 1f, true);
        }
        for (Particle p : particles) {
            Matrix.setIdentityM(model, 0);
            Matrix.translateM(model, 0, p.x, p.y, p.z);
            Matrix.rotateM(model, 0, p.life * 720, 1f, 1f, 0f);
            renderer.draw(particleMesh, model, vp, Math.min(1f, p.life * 2), true, 0.3f, 0.2f, 0.5f);
        }
        // 消えていく敵（くるくる回って小さくなる）
        for (Enemy e : enemies) {
            if (e.dying < 0) continue;
            float k = e.dying / 0.45f;
            enemyMatrix(e, 1f - k * 0.8f, k * 540f);
            renderer.draw(meshOf(e.type), model, vp, Math.max(0.05f, 1f - k), false, 0.5f, 0.5f, 0.5f);
        }
    }

    private void enemyMatrix(Enemy e, float shrink, float spin) {
        float sc = scaleOf(e.type) * shrink;
        Matrix.setIdentityM(model, 0);
        Matrix.translateM(model, 0, e.x, e.y + (float) Math.sin(e.t * 2.2f) * 0.03f, e.z);
        Matrix.rotateM(model, 0, (float) Math.toDegrees(e.facing) + spin, 0f, 1f, 0f);
        if (e.type == BAT) Matrix.rotateM(model, 0, (float) Math.sin(e.t * 14) * 18f, 0f, 0f, 1f);
        else Matrix.rotateM(model, 0, (float) Math.sin(e.t * 1.7f) * 6f, 0f, 0f, 1f);
        Matrix.scaleM(model, 0, sc, sc, sc);
    }

    private Mesh meshOf(int type) {
        switch (type) {
            case BAT: return batMesh;
            case BIG: return bigMesh;
            case CAT: return catMesh;
            case BOSS: return bossMesh;
            default: return ghostMesh;
        }
    }

    /** 世界の点 → 画面の座標。画面に入っていれば true。 */
    private boolean project(float x, float y, float z, float[] out) {
        tmp4[0] = x;
        tmp4[1] = y;
        tmp4[2] = z;
        tmp4[3] = 1f;
        Matrix.multiplyMV(out4, 0, vp, 0, tmp4, 0);
        if (out4[3] <= 0) return false;
        float nx = out4[0] / out4[3], ny = out4[1] / out4[3];
        out[0] = (nx + 1) / 2 * viewW;
        out[1] = (1 - ny) / 2 * viewH;
        return Math.abs(nx) <= 1f && Math.abs(ny) <= 1f;
    }

    // ---------- 表示の更新 ----------

    private void setState(int s) {
        state = s;
        stateTime = 0;
        runOnUiThread(() -> applyUi(s));
    }

    private String lastKey = "";

    private void postUi(boolean tracking) {
        GhostOverlay.Snapshot snap = new GhostOverlay.Snapshot();
        int st = state;
        boolean inGame = st == PLAY || st == STAGE_CLEAR;
        snap.showCrosshair = inGame && tracking;
        snap.hitMarker = hitMarker;
        snap.muzzle = muzzle;
        snap.damage = damage;
        if (tracking && inGame) {
            snap.aimOnEnemy = raycast() && hitEnemy != null && hitEnemy.type != CAT;
            // 画面外の敵の矢印
            float[] arrows = new float[enemies.size() * 2];
            int n = 0;
            float[] sp = new float[2];
            float[] v = new float[4];
            for (Enemy e : enemies) {
                if (e.dying >= 0 || e.type == CAT) continue;
                if (project(e.x, e.y, e.z, sp)) continue;
                tmp4[0] = e.x;
                tmp4[1] = e.y;
                tmp4[2] = e.z;
                tmp4[3] = 1f;
                Matrix.multiplyMV(v, 0, view, 0, tmp4, 0);
                float a = v[2] > 0 ? (v[0] >= 0 ? (float) (Math.PI / 2) : (float) (-Math.PI / 2))
                        : (float) Math.atan2(v[0], v[1]);
                float dist = (float) Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
                arrows[n++] = a;
                arrows[n++] = Math.max(0, Math.min(1, 1 - (dist - 0.6f) / 3f));
            }
            snap.arrows = java.util.Arrays.copyOf(arrows, n);
            // 浮かぶ文字（ネコの「撃たないで」も）
            List<String> ts = new ArrayList<>();
            List<Float> ps = new ArrayList<>();
            for (FloatText f : floats) {
                if (!project(f.x, f.y, f.z, sp)) continue;
                ts.add(f.s);
                ps.add(sp[0]);
                ps.add(sp[1]);
                ps.add(Math.min(1f, (1.1f - f.t) * 2));
                ps.add((float) f.color);
            }
            for (Enemy e : enemies) {
                if (e.type != CAT || e.dying >= 0) continue;
                if (!project(e.x, e.y + 0.28f, e.z, sp)) continue;
                ts.add("ネコ（撃たないで）");
                ps.add(sp[0]);
                ps.add(sp[1]);
                ps.add(1f);
                ps.add(2f);
            }
            snap.texts = ts.toArray(new String[0]);
            snap.textPos = new float[ps.size()];
            for (int i = 0; i < ps.size(); i++) snap.textPos[i] = ps.get(i);
            for (Enemy e : enemies) {
                if (e.type == BOSS && e.dying < 0) snap.bossHp = Math.max(0, e.hp / e.maxHp);
            }
        }

        String big = bigMsgT > 0 ? bigMsg : "";
        if (!tracking && st != SCAN) big = "周りを認識中…";
        if (inGame && reloadT > 0) big = "リロード中…";
        StringBuilder hearts = new StringBuilder();
        for (int i = 0; i < MAX_LIFE; i++) hearts.append(i < life ? "♥" : "♡");
        StringBuilder bullets = new StringBuilder("弾 ");
        for (int i = 0; i < MAX_AMMO; i++) bullets.append(i < ammo ? "●" : "○");
        final String fLife = hearts.toString(), fAmmo = bullets.toString(), fBig = big;
        final String fScore = String.valueOf(score);
        final String fStage = STAGE_NAMES[Math.min(stage, STAGE_NAMES.length - 1)].split("　")[0];
        final boolean empty = ammo == 0;
        String key = fLife + fAmmo + fBig + fScore + fStage;
        final boolean changed = !key.equals(lastKey);
        lastKey = key;
        runOnUiThread(() -> {
            overlay.update(snap);
            if (!changed) return;
            lifeText.setText(fLife);
            scoreText.setText(fScore);
            stageText.setText(fStage);
            ammoText.setText(fAmmo);
            ammoText.setTextColor(empty ? Color.rgb(255, 90, 90) : Color.WHITE);
            bigText.setText(fBig);
        });
    }

    // =====================================================================
    // UI 部品
    // =====================================================================

    private TextView label(int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button button(String text, boolean primary, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        b.setTextColor(primary ? Color.BLACK : Color.WHITE);
        b.setBackground(rounded(primary ? Color.rgb(190, 140, 255) : Color.argb(40, 255, 255, 255), 10));
        if (l != null) b.setOnClickListener(l);
        return b;
    }

    private LinearLayout.LayoutParams weight(int height) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0,
                height == 0 ? ViewGroup.LayoutParams.WRAP_CONTENT : height, 1f);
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
