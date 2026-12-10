plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
 namespace = "com.lifexp.app"
 compileSdk = 35
 defaultConfig { applicationId = "com.lifexp.app"; minSdk = 26; targetSdk = 35; versionCode = 12; versionName = "0.12" }
 compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
 kotlinOptions { jvmTarget = "17" }
}
dependencies {
 implementation("androidx.activity:activity-ktx:1.10.1")
 implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
 implementation("androidx.webkit:webkit:1.12.1")
 implementation("androidx.health.connect:connect-client:1.1.0")
}
