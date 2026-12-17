# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# Mutate: keep the Capacitor plugins we call from JavaScript (looked up by name at runtime).
-keep class com.getcapacitor.community.admob.** { *; }
-keep class ee.forgr.nativepurchases.** { *; }
-keep class com.mutate.idle.** { *; }
# Readable crash stacks in Play Console (Android vitals).
-keepattributes SourceFile,LineNumberTable
-dontwarn com.google.errorprone.annotations.**

# Firebase auth plugin: only Google sign-in is bundled; the Facebook handler is never used
-dontwarn com.facebook.**

# Capacitor plugins read their @CapacitorPlugin(permissions=...) annotation at runtime. Without these rules R8 strips it and
# LocalNotifications.checkPermissions() throws a NullPointerException that closes the app.
-keepattributes *Annotation*,InnerClasses,Signature,EnclosingMethod
-keep @interface com.getcapacitor.annotation.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class com.getcapacitor.** { *; }

# Gson (used by the notifications plugin to store scheduled reminders) needs generic type info kept in R8 full mode
-keep class com.google.gson.reflect.TypeToken { *; }
-keep class * extends com.google.gson.reflect.TypeToken
-keep class com.google.gson.** { *; }
