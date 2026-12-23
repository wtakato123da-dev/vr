package io.github.wtakato123dadev.shiodoki;

import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

/** 同梱したゲーム本体を全画面の WebView で動かす。通信はしない。 */
public class MainActivity extends ComponentActivity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String VIEWER = "io.github.wtakato123dadev.vrmviewer";
    private WebView web;
    private ValueCallback<Uri[]> picking;
    // ファイル選び (音楽、VRM モデル): 端末標準のファイル選択を開く。読めるのは選ばれたファイルだけで、権限はいらない
    private final ActivityResultLauncher<Intent> picker = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(), r -> picked(r.getData()));

    private void picked(Intent data) {
        if (picking == null) return;
        Uri[] out = null;
        ClipData many = data == null ? null : data.getClipData();
        if (many != null) {
            out = new Uri[many.getItemCount()];
            for (int i = 0; i < out.length; i++) out[i] = many.getItemAt(i).getUri();
        } else if (data != null && data.getData() != null) {
            out = new Uri[] { data.getData() };
        }
        picking.onReceiveValue(out);
        picking = null;
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            getWindow().getAttributes().layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#1B5A66"));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        setContentView(web);
        web.requestFocus(); // ゲームパッドとキーボードの入力を受け取る
        hideBars();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // セーブデータ
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100); // 端末の文字サイズ設定で画面が崩れないように

        WebViewAssetLoader assets = new WebViewAssetLoader.Builder().setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return assets.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (RuntimeException ignored) { }
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                recreate(); // メモリ不足で描画側が落ちたら開き直す (進行は自動保存済み)
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
                if (picking != null) picking.onReceiveValue(null);
                picking = done;
                // 音楽は audio/*、VRM モデルは決まった種類がないのですべてのファイルから選ぶ
                String[] kinds = p.getAcceptTypes();
                // VRM Viewer (同じ作者の別アプリ) の一覧から選ぶ。結果は読み取り許可つきの content:// で返る
                if (kinds != null && kinds.length > 0 && "application/x-vrm-viewer".equals(kinds[0])) {
                    try {
                        picker.launch(new Intent(VIEWER + ".PICK_VRM").setPackage(VIEWER));
                    } catch (RuntimeException e) {
                        picking = null;
                        done.onReceiveValue(null);
                        web.evaluateJavascript("window.noViewer && noViewer()", null);
                    }
                    return true;
                }
                boolean audio = kinds != null && kinds.length > 0 && kinds[0] != null && kinds[0].startsWith("audio");
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(audio ? "audio/*" : "*/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { picker.launch(i); } catch (RuntimeException e) { picking = null; return false; }
                return true;
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("window.appBack ? appBack() : 'exit'", r -> {
                    if ("\"exit\"".equals(r)) finish();
                });
            }
        });
        web.loadUrl("https://" + HOST + "/assets/game/index.html");
    }

    private void hideBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), web);
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
