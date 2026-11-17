plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.example.vrmviewer"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.wtakato123dadev.vrmviewer"
        minSdk = 26
        targetSdk = 35
        versionCode = 15
        versionName = "2.4"
    }

    // Fixed key committed to the repo so every CI build has the same signature
    // and a newer APK can be installed over an older one. Fine for personal use;
    // use a private key (not in git) before publishing to a store.
    signingConfigs {
        create("shared") {
            storeFile = file("vrmviewer.keystore")
            storePassword = "vrmviewer"
            keyAlias = "vrmviewer"
            keyPassword = "vrmviewer"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("shared")
        }
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("shared")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    androidResources {
        // keep .vrm/.vrma/.js etc. uncompressed-friendly; nothing special needed
        noCompress += listOf("vrm", "vrma")
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
