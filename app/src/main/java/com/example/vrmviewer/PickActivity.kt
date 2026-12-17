package com.example.vrmviewer

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.io.FileOutputStream

/**
 * ほかのアプリ（ほしいろリコールなど）から呼ばれて、ライブラリのモデルを 1 体選んで渡す画面。
 * 呼び出し側：Intent("io.github.wtakato123dadev.vrmviewer.PICK_VRM") を startActivityForResult。
 * 結果：data に content:// の URI（読み取り許可つき）、EXTRA_TITLE に名前。
 */
class PickActivity : ComponentActivity() {

    companion object {
        private const val HOST = "appassets.androidplatform.net"
    }

    private lateinit var webView: WebView
    private var out: FileOutputStream? = null
    private var file: File? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        webView.setBackgroundColor(Color.parseColor("#2B2F3A"))
        setContentView(webView)
        ViewCompat.setOnApplyWindowInsetsListener(webView) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }

        val loader = WebViewAssetLoader.Builder()
            .setDomain(HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
        }
        webView.webChromeClient = WebChromeClient()
        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
        }
        webView.addJavascriptInterface(Bridge(), "AndroidPick")
        val caller = callingActivity?.packageName?.let { pkg ->
            runCatching { packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0)).toString() }.getOrNull()
        } ?: ""
        webView.loadUrl("https://$HOST/assets/viewer/pick.html?app=" + Uri.encode(caller))
        setResult(Activity.RESULT_CANCELED)
    }

    override fun onDestroy() {
        runCatching { out?.close() }
        webView.destroy()
        super.onDestroy()
    }

    inner class Bridge {
        @JavascriptInterface
        fun begin(name: String) {
            runCatching { out?.close() }
            val dir = File(cacheDir, "export/pick").apply { mkdirs() }
            dir.listFiles()?.forEach { it.delete() }
            val safe = name.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "model.vrm" }
            file = File(dir, safe)
            out = FileOutputStream(file!!)
        }

        @JavascriptInterface
        fun chunk(base64: String) {
            out?.write(Base64.decode(base64, Base64.DEFAULT))
        }

        @JavascriptInterface
        fun end(name: String) {
            runCatching { out?.close() }
            out = null
            val f = file ?: return
            runOnUiThread {
                val uri = FileProvider.getUriForFile(this@PickActivity, "$packageName.files", f)
                val data = Intent().apply {
                    setDataAndType(uri, "model/gltf-binary")
                    clipData = ClipData.newRawUri(name, uri)
                    putExtra(Intent.EXTRA_TITLE, name)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                setResult(Activity.RESULT_OK, data)
                finish()
            }
        }

        @JavascriptInterface
        fun cancel() {
            runOnUiThread {
                setResult(Activity.RESULT_CANCELED)
                finish()
            }
        }
    }
}
