package com.example.vrmviewer

import android.annotation.SuppressLint
import android.content.ContentValues
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.util.Base64
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import androidx.core.content.IntentCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger

class MainActivity : ComponentActivity() {

    companion object {
        private const val HOST = "appassets.androidplatform.net"
        private const val VIEWER_URL = "https://$HOST/assets/viewer/index.html"
        private const val PICKED_PREFIX = "/picked/"
    }

    private lateinit var webView: WebView
    private var viewerReady = false
    private val pendingScripts = mutableListOf<String>()

    /** Files the user picked, served to the WebView as https://HOST/picked/<id>/<name>. */
    private val pickedFiles = ConcurrentHashMap<String, Uri>()
    private val nextId = AtomicInteger(1)

    private var pendingKind = "vrm"
    private val openDocument =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            if (uri != null) loadUri(uri, pendingKind)
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = FrameLayout(this).apply { setBackgroundColor(Color.parseColor("#2B2F3A")) }
        webView = WebView(this)
        root.addView(
            webView,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        )
        setContentView(root)

        // Keep the content clear of the status/navigation bars (edge-to-edge is enforced on API 35+).
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }

        val assetLoader = WebViewAssetLoader.Builder()
            .setDomain(HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = true
            // アプリを更新したとき、古いビューアを使い続けないように（中身はアプリ内のファイルなので、毎回読んでも速い）
            cacheMode = android.webkit.WebSettings.LOAD_NO_CACHE
        }
        webView.clearCache(true)
        webView.setBackgroundColor(Color.parseColor("#2B2F3A"))
        webView.addJavascriptInterface(Bridge(), "AndroidBridge")
        webView.webChromeClient = WebChromeClient()
        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                val url = request.url
                if (url.host == HOST && url.path?.startsWith(PICKED_PREFIX) == true) {
                    return servePicked(url)
                }
                return assetLoader.shouldInterceptRequest(url)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                // Open external links (e.g. license URLs) in the browser instead of the viewer.
                val url = request.url
                if (url.host != HOST) {
                    runCatching { startActivity(Intent(Intent.ACTION_VIEW, url)) }
                    return true
                }
                return false
            }
        }

        webView.loadUrl(VIEWER_URL)
        handleIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIntent(intent)
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }

    private fun handleIntent(intent: Intent?) {
        intent ?: return
        val uri: Uri? = when (intent.action) {
            Intent.ACTION_VIEW -> intent.data
            Intent.ACTION_SEND -> IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java)
            else -> null
        }
        if (uri != null) {
            val name = displayName(uri)
            loadUri(uri, if (name.endsWith(".vrma", ignoreCase = true)) "vrma" else "vrm")
        }
    }

    private fun loadUri(uri: Uri, kind: String) {
        val id = nextId.getAndIncrement().toString()
        pickedFiles[id] = uri
        val name = displayName(uri)
        val url = "https://$HOST$PICKED_PREFIX$id/${Uri.encode(name.ifEmpty { "model.$kind" })}"
        val js = if (kind == "audio") {
            "window.viewer.loadAudio(${JSONObject.quote(url)}, ${JSONObject.quote(name)})"
        } else if (kind == "vrma") {
            "window.viewer.loadVRMA(${JSONObject.quote(url)})"
        } else {
            "window.viewer.loadVRM(${JSONObject.quote(url)}, ${JSONObject.quote(name)})"
        }
        runJs(js)
    }

    private fun servePicked(url: Uri): WebResourceResponse {
        val id = url.pathSegments.getOrNull(1)
        val uri = id?.let { pickedFiles[it] }
        return try {
            requireNotNull(uri) { "unknown file" }
            val stream = contentResolver.openInputStream(uri) ?: error("cannot open")
            WebResourceResponse("application/octet-stream", null, stream).apply {
                responseHeaders = mapOf("Access-Control-Allow-Origin" to "*", "Cache-Control" to "no-store")
            }
        } catch (e: Exception) {
            WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), "".byteInputStream())
        }
    }

    private fun displayName(uri: Uri): String {
        if (uri.scheme == "content") {
            runCatching {
                contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
                    if (c.moveToFirst()) {
                        val idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                        if (idx >= 0) return c.getString(idx) ?: ""
                    }
                }
            }
        }
        return uri.lastPathSegment?.substringAfterLast('/') ?: ""
    }

    private fun runJs(js: String) {
        if (viewerReady) webView.evaluateJavascript(js, null) else pendingScripts += js
    }

    private fun saveScreenshot(base64: String) {
        val bytes = Base64.decode(base64, Base64.DEFAULT)
        val fileName = "vrm_${System.currentTimeMillis()}.png"
        val ok = runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
                    put(MediaStore.Images.Media.MIME_TYPE, "image/png")
                    put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/VrmViewer")
                }
                val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                    ?: error("insert failed")
                contentResolver.openOutputStream(uri)?.use { it.write(bytes) } ?: error("open failed")
            } else {
                val dir = File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "VrmViewer").apply { mkdirs() }
                File(dir, fileName).writeBytes(bytes)
            }
        }.isSuccess
        Toast.makeText(
            this,
            if (ok) "スクリーンショットを保存しました (Pictures/VrmViewer)" else "保存に失敗しました",
            Toast.LENGTH_SHORT
        ).show()
    }

    // ---- exporting a model: JS streams the file in base64 chunks, then we share or save it ----
    private var exportFile: File? = null
    private var exportStream: FileOutputStream? = null

    private fun safeName(name: String): String =
        name.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "model.vrm" }

    private fun shareExport(file: File, mime: String) {
        val uri = FileProvider.getUriForFile(this, "$packageName.files", file)
        val send = Intent(Intent.ACTION_SEND).apply {
            type = mime
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        startActivity(Intent.createChooser(send, "モデルを共有"))
    }

    private fun saveExport(file: File, mime: String) {
        val ok = runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, file.name)
                    put(MediaStore.Downloads.MIME_TYPE, mime)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/VrmViewer")
                }
                val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: error("insert failed")
                contentResolver.openOutputStream(uri)?.use { out -> file.inputStream().use { it.copyTo(out) } }
                    ?: error("open failed")
            } else {
                val dir = File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "VrmViewer").apply { mkdirs() }
                file.copyTo(File(dir, file.name), overwrite = true)
            }
        }.isSuccess
        Toast.makeText(
            this,
            if (ok) "保存しました（ダウンロード/VrmViewer/${file.name}）" else "保存に失敗しました",
            Toast.LENGTH_LONG
        ).show()
    }

    /** Methods callable from JavaScript as window.AndroidBridge.* (invoked on a background thread). */
    inner class Bridge {
        @JavascriptInterface
        fun pickFile(kind: String) {
            runOnUiThread {
                pendingKind = if (kind == "vrma" || kind == "audio") kind else "vrm"
                // .vrm/.vrma have no registered MIME type on most devices, so allow any file.
                openDocument.launch(arrayOf("*/*"))
            }
        }

        @JavascriptInterface
        fun exportBegin(name: String) {
            runCatching { exportStream?.close() }
            val dir = File(cacheDir, "export").apply { mkdirs() }
            dir.listFiles()?.forEach { it.delete() }
            exportFile = File(dir, safeName(name))
            exportStream = FileOutputStream(exportFile!!)
        }

        @JavascriptInterface
        fun exportChunk(base64: String) {
            exportStream?.write(Base64.decode(base64, Base64.DEFAULT))
        }

        @JavascriptInterface
        fun exportEnd(action: String, mime: String) {
            runCatching { exportStream?.close() }
            exportStream = null
            val file = exportFile ?: return
            runOnUiThread {
                runCatching { if (action == "share") shareExport(file, mime) else saveExport(file, mime) }
                    .onFailure { Toast.makeText(this@MainActivity, "書き出しに失敗しました", Toast.LENGTH_SHORT).show() }
            }
        }

        @JavascriptInterface
        fun setOrientation(mode: String) {
            runOnUiThread {
                requestedOrientation = if (mode == "landscape") {
                    android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                } else {
                    android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
                }
            }
        }

        @JavascriptInterface
        fun saveScreenshot(base64Png: String) {
            runOnUiThread { this@MainActivity.saveScreenshot(base64Png) }
        }

        @JavascriptInterface
        fun onViewerReady() {
            runOnUiThread {
                viewerReady = true
                pendingScripts.forEach { webView.evaluateJavascript(it, null) }
                pendingScripts.clear()
            }
        }
    }
}
