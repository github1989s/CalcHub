# CalcHub – All-in-One Calculator & Converter (Android)

An offline Android app with 108 calculators and converters. It wraps the CalcHub web page (`app/src/main/assets/index.html`)
in a full-screen WebView. No internet permission, no ads, no tracking. Size is about 27 KB.

- Min Android 7.0 (API 24), target Android 15 (API 35)
- The back button closes the menu, then goes back through tools, then exits
- Light/dark theme also changes the status bar and navigation bar colours
- History, theme, saved units and edited currency rates are kept on the phone (localStorage)

## Build
```
./gradlew assembleRelease      # -> app/build/outputs/apk/release/app-release.apk
```
You need the Android SDK (platform 35, build-tools 35) and JDK 17+. Put `sdk.dir=...` in `local.properties`.

## Signing key – keep it safe
`keystore/calchub-release.jks` (alias `calchub`, password `calchub123`) signs the release APK. It is **not** in this repository (see `.gitignore`); keep your copy safe and put it back in `keystore/` before building a release.
Updates only install over the old app if they're signed with this **same** key. Back it up, and
change the password before you publish to the Play Store. For the Play Store, build an
app bundle instead with `./gradlew bundleRelease`.

## Editing the app
To change anything, edit `app/src/main/assets/index.html`, then bump `versionCode`/`versionName`
in `app/build.gradle` and rebuild.
