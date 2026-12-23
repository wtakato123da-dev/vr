plugins { id("com.android.application") }

android {
    namespace = "io.github.wtakato123dadev.shiodoki"
    compileSdk = 35
    defaultConfig {
        applicationId = "io.github.wtakato123dadev.shiodoki"
        minSdk = 26
        targetSdk = 35
        versionCode = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionName = "4.0.1"
    }
    // どのビルドも同じ署名にして上書き更新できるよう、鍵をリポジトリに置いている (個人配布用)。
    // ストアに出すときは、公開しない別の鍵に替えること。
    signingConfigs {
        create("shared") {
            storeFile = file("shiodoki.keystore")
            storePassword = "shiodoki"
            keyAlias = "shiodoki"
            keyPassword = "shiodoki"
        }
    }
    buildTypes { release { isMinifyEnabled = false; signingConfig = signingConfigs.getByName("shared") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("web"))
}

// リポジトリ直下のゲーム本体をそのまま同梱する
val copyWeb by tasks.registering(Sync::class) {
    from(rootDir.parentFile) { include("index.html", "src/**", "vendor/**", "fonts/**") }
    into(layout.buildDirectory.dir("web/game"))
}
tasks.named("preBuild") { dependsOn(copyWeb) }

dependencies {
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22")) // 間接依存の Kotlin 標準ライブラリの版をそろえる
    implementation("androidx.activity:activity:1.9.3")
    implementation("androidx.core:core:1.15.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
