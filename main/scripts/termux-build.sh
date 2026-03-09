#!/bin/bash
# ============================================================
# Nexus OS - Termux APK Build Script
# Target: Android 13+ (API 33+) with Launcher Hooks
# Prerequisites: Termux with packages installed (see below)
# ============================================================

set -e

echo "╔══════════════════════════════════════════╗"
echo "║       NEXUS OS - Termux APK Builder      ║"
echo "║       Android 13+ | Launcher Ready        ║"
echo "╚══════════════════════════════════════════╝"

# ---- CONFIGURATION ----
APP_NAME="NexusOS"
PACKAGE_NAME="app.nexus.os"
VERSION_NAME="1.0.0"
VERSION_CODE=1
MIN_SDK=33
TARGET_SDK=34
COMPILE_SDK=34

PROJECT_DIR="$HOME/nexus-os"
BUILD_DIR="$PROJECT_DIR/build"
APK_DIR="$BUILD_DIR/apk"
KEYSTORE="$PROJECT_DIR/nexus-release.keystore"
KEYSTORE_PASS="nexus2024"
KEY_ALIAS="nexuskey"

# ---- STEP 0: Install Dependencies ----
install_deps() {
    echo "[0/8] Installing Termux packages..."
    pkg update -y
    pkg install -y \
        nodejs-lts \
        git \
        openjdk-17 \
        aapt2 \
        dx \
        apksigner \
        wget \
        zip \
        unzip
    
    # Install npm deps
    npm install -g npm@latest
    
    echo "✓ Dependencies installed"
}

# ---- STEP 1: Clone/Pull Project ----
setup_project() {
    echo "[1/8] Setting up project..."
    
    if [ -d "$PROJECT_DIR" ]; then
        cd "$PROJECT_DIR"
        git pull origin main 2>/dev/null || true
    else
        echo "Clone your repo first:"
        echo "  git clone <your-github-repo-url> $PROJECT_DIR"
        echo ""
        echo "Or export from Lovable -> GitHub, then clone."
        exit 1
    fi
    
    npm install
    echo "✓ Project ready"
}

# ---- STEP 2: Build Web App ----
build_web() {
    echo "[2/8] Building web app..."
    cd "$PROJECT_DIR"
    npx vite build
    echo "✓ Web build complete -> dist/"
}

# ---- STEP 3: Create Android Project Structure ----
create_android_structure() {
    echo "[3/8] Creating Android structure..."
    
    mkdir -p "$APK_DIR"/{res/values,res/drawable,res/xml,assets/public}
    
    # Copy web build to assets
    cp -r "$PROJECT_DIR/dist/"* "$APK_DIR/assets/public/"
    
    # AndroidManifest.xml with LAUNCHER hooks
    cat > "$APK_DIR/AndroidManifest.xml" << 'MANIFEST'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="app.nexus.os"
    android:versionCode="1"
    android:versionName="1.0.0">

    <uses-sdk
        android:minSdkVersion="33"
        android:targetSdkVersion="34" />

    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:label="Nexus OS"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen"
        android:usesCleartextTraffic="true"
        android:networkSecurityConfig="@xml/network_security_config"
        android:supportsRtl="true">

        <!-- MAIN LAUNCHER ACTIVITY - This makes it a home screen replacement -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:stateNotNeeded="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:screenOrientation="portrait"
            android:windowSoftInputMode="adjustResize">

            <!-- Standard launcher entry -->
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- HOME SCREEN REPLACEMENT - This is the launcher hook -->
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <!-- Boot receiver to auto-start -->
        <receiver
            android:name=".BootReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>

        <!-- Overlay service -->
        <service
            android:name=".OverlayService"
            android:exported="false"
            android:foregroundServiceType="specialUse" />

    </application>
</manifest>
MANIFEST

    # Network security config (allow localhost for Ollama)
    cat > "$APK_DIR/res/xml/network_security_config.xml" << 'NETSEC'
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">localhost</domain>
        <domain includeSubdomains="true">127.0.0.1</domain>
        <domain includeSubdomains="true">10.0.2.2</domain>
    </domain-config>
</network-security-config>
NETSEC

    # strings.xml
    cat > "$APK_DIR/res/values/strings.xml" << 'STRINGS'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Nexus OS</string>
</resources>
STRINGS

    echo "✓ Android structure created with launcher hooks"
}

# ---- STEP 4: Create Java Source ----
create_java_source() {
    echo "[4/8] Creating Java source..."
    
    JAVA_DIR="$APK_DIR/java/app/nexus/os"
    mkdir -p "$JAVA_DIR"
    
    # MainActivity.java - WebView-based launcher
    cat > "$JAVA_DIR/MainActivity.java" << 'JAVA'
package app.nexus.os;

import android.app.Activity;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.PermissionRequest;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;

public class MainActivity extends Activity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Fullscreen immersive
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        );
        
        webView = new WebView(this);
        setContentView(webView);
        
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDatabaseEnabled(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setUserAgentString(settings.getUserAgentString() + " NexusOS/1.0");
        
        // Allow geolocation
        settings.setGeolocationEnabled(true);
        
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                // Keep internal navigation in WebView
                if (url.contains("localhost") || url.contains("lovableproject.com") || url.contains("lovable.app")) {
                    return false;
                }
                // External links open in browser
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                startActivity(intent);
                return true;
            }
        });
        
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                request.grant(request.getResources());
            }
        });
        
        // Load from assets or remote
        if (hasLocalAssets()) {
            webView.loadUrl("file:///android_asset/public/index.html");
        } else {
            webView.loadUrl("https://3dfa4b8d-d7e8-48d9-ab7c-8bf835bffa62.lovableproject.com?forceHideBadge=true");
        }
        
        hideSystemUI();
    }
    
    private boolean hasLocalAssets() {
        try {
            String[] files = getAssets().list("public");
            return files != null && files.length > 0;
        } catch (Exception e) {
            return false;
        }
    }
    
    private void hideSystemUI() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        );
    }
    
    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        }
        // Don't call super - prevents exiting launcher
    }
    
    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_HOME) {
            return true; // Capture home button
        }
        return super.onKeyDown(keyCode, event);
    }
    
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUI();
    }
}
JAVA

    # BootReceiver.java
    cat > "$JAVA_DIR/BootReceiver.java" << 'BOOT'
package app.nexus.os;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            Intent launchIntent = new Intent(context, MainActivity.class);
            launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(launchIntent);
        }
    }
}
BOOT

    # OverlayService.java
    cat > "$JAVA_DIR/OverlayService.java" << 'OVERLAY'
package app.nexus.os;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;

public class OverlayService extends Service {
    private static final String CHANNEL_ID = "nexus_overlay";

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification notification = new Notification.Builder(this, CHANNEL_ID)
            .setContentTitle("Nexus OS")
            .setContentText("System overlay active")
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .build();
        
        startForeground(1, notification);
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createNotificationChannel() {
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID, "Nexus Overlay", NotificationManager.IMPORTANCE_LOW);
        channel.setDescription("Keeps Nexus OS overlay running");
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) manager.createNotificationChannel(channel);
    }
}
OVERLAY

    echo "✓ Java source created"
}

# ---- STEP 5: Generate Keystore ----
generate_keystore() {
    echo "[5/8] Generating keystore..."
    
    if [ ! -f "$KEYSTORE" ]; then
        keytool -genkey -v \
            -keystore "$KEYSTORE" \
            -keyalg RSA -keysize 2048 \
            -validity 10000 \
            -alias "$KEY_ALIAS" \
            -storepass "$KEYSTORE_PASS" \
            -keypass "$KEYSTORE_PASS" \
            -dname "CN=Nexus OS, OU=Dev, O=Nexus, L=Local, ST=NA, C=US"
        echo "✓ Keystore generated"
    else
        echo "✓ Keystore exists"
    fi
}

# ---- STEP 6: Compile with aapt2 + dx ----
compile_apk() {
    echo "[6/8] Compiling APK..."
    
    cd "$APK_DIR"
    
    # Find Android SDK paths in Termux
    ANDROID_JAR="$PREFIX/share/java/android.jar"
    
    if [ ! -f "$ANDROID_JAR" ]; then
        echo "⚠ android.jar not found. Trying alternative path..."
        ANDROID_JAR=$(find $PREFIX -name "android.jar" 2>/dev/null | head -1)
        if [ -z "$ANDROID_JAR" ]; then
            echo "ERROR: android.jar not found. Install: pkg install dx"
            exit 1
        fi
    fi
    
    # Compile resources
    echo "  Compiling resources..."
    aapt2 compile --dir res -o compiled_res.zip 2>/dev/null || true
    
    # Link resources
    echo "  Linking resources..."
    aapt2 link \
        -o "${APP_NAME}-unaligned.apk" \
        -I "$ANDROID_JAR" \
        --manifest AndroidManifest.xml \
        --min-sdk-version $MIN_SDK \
        --target-sdk-version $TARGET_SDK \
        -A assets \
        compiled_res.zip 2>/dev/null || \
    aapt package -f \
        -M AndroidManifest.xml \
        -S res \
        -A assets \
        -I "$ANDROID_JAR" \
        -F "${APP_NAME}-unaligned.apk" 2>/dev/null
    
    # Compile Java
    echo "  Compiling Java..."
    mkdir -p classes
    javac -source 11 -target 11 \
        -classpath "$ANDROID_JAR" \
        -d classes \
        java/app/nexus/os/*.java
    
    # Convert to DEX
    echo "  Converting to DEX..."
    dx --dex --output=classes.dex classes/
    
    # Add DEX to APK
    zip -j "${APP_NAME}-unaligned.apk" classes.dex
    
    echo "✓ APK compiled"
}

# ---- STEP 7: Sign APK ----
sign_apk() {
    echo "[7/8] Signing APK..."
    
    cd "$APK_DIR"
    
    # Align
    if command -v zipalign &> /dev/null; then
        zipalign -f 4 "${APP_NAME}-unaligned.apk" "${APP_NAME}-aligned.apk"
        APK_TO_SIGN="${APP_NAME}-aligned.apk"
    else
        APK_TO_SIGN="${APP_NAME}-unaligned.apk"
    fi
    
    # Sign
    apksigner sign \
        --ks "$KEYSTORE" \
        --ks-pass "pass:${KEYSTORE_PASS}" \
        --ks-key-alias "$KEY_ALIAS" \
        --key-pass "pass:${KEYSTORE_PASS}" \
        --out "${APP_NAME}-release.apk" \
        "$APK_TO_SIGN"
    
    echo "✓ APK signed"
}

# ---- STEP 8: Output ----
finish() {
    echo ""
    echo "╔══════════════════════════════════════════╗"
    echo "║            BUILD COMPLETE!                ║"
    echo "╚══════════════════════════════════════════╝"
    echo ""
    echo "APK: $APK_DIR/${APP_NAME}-release.apk"
    echo ""
    echo "Install: adb install ${APP_NAME}-release.apk"
    echo "   -or-: cp ${APP_NAME}-release.apk /sdcard/"
    echo "         then open from file manager"
    echo ""
    echo "To set as launcher:"
    echo "  Settings → Apps → Default apps → Home app → Nexus OS"
    echo ""
    echo "Features:"
    echo "  ✓ Android 13+ (API 33+)"
    echo "  ✓ Home screen launcher hooks"
    echo "  ✓ Boot auto-start"
    echo "  ✓ System overlay permissions"
    echo "  ✓ Cleartext traffic (for Ollama localhost)"
    echo "  ✓ Full immersive mode"
    echo "  ✓ WebView with local + remote loading"
    echo ""
}

# ---- GRADLE WRAPPER ALTERNATIVE ----
setup_gradle() {
    echo "Setting up Gradle wrapper (alternative build)..."
    
    mkdir -p "$PROJECT_DIR/android-project"
    cd "$PROJECT_DIR/android-project"
    
    # build.gradle
    cat > build.gradle << 'GRADLE'
plugins {
    id 'com.android.application'
}

android {
    namespace 'app.nexus.os'
    compileSdk 34
    
    defaultConfig {
        applicationId "app.nexus.os"
        minSdk 33
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
    }
    
    buildTypes {
        release {
            minifyEnabled false
        }
    }
    
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_11
        targetCompatibility JavaVersion.VERSION_11
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'androidx.webkit:webkit:1.8.0'
}
GRADLE

    # settings.gradle
    cat > settings.gradle << 'SETTINGS'
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolution {
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "NexusOS"
SETTINGS

    # Gradle wrapper
    if command -v gradle &> /dev/null; then
        gradle wrapper --gradle-version 8.4
        echo "✓ Gradle wrapper created"
        echo "Build with: ./gradlew assembleRelease"
    else
        echo "⚠ Gradle not found. Install: pkg install gradle"
        echo "  Or download gradle wrapper manually"
    fi
}

# ---- MAIN ----
case "${1:-build}" in
    deps)
        install_deps
        ;;
    gradle)
        setup_gradle
        ;;
    build)
        setup_project
        build_web
        create_android_structure
        create_java_source
        generate_keystore
        compile_apk
        sign_apk
        finish
        ;;
    full)
        install_deps
        setup_project
        build_web
        create_android_structure
        create_java_source
        generate_keystore
        compile_apk
        sign_apk
        finish
        ;;
    *)
        echo "Usage: $0 {deps|build|gradle|full}"
        echo ""
        echo "  deps   - Install Termux packages only"
        echo "  build  - Build APK (assumes deps installed)"
        echo "  gradle - Set up Gradle wrapper project"
        echo "  full   - Install deps + build everything"
        ;;
esac
