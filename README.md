# CalcHub – All-in-One Calculator & Converter (Android)

An offline Android app with 108 calculators and converters. It wraps the CalcHub web page (`app/src/main/assets/index.html`)
in a full-screen WebView. No internet permission, no ads, no tracking. Size is about 27 KB.

- Min Android 7.0 (API 24), target Android 16 (API 36)
- The back button closes the menu, then goes back through tools, then exits
- Light/dark theme also changes the status bar and navigation bar colours
- History, theme, saved units and edited currency rates are kept on the phone (localStorage)

## Build
```
./gradlew bundleRelease        # -> app/build/outputs/bundle/release/app-release.aab (Google Play)
./gradlew assembleRelease      # -> app/build/outputs/apk/release/app-release.apk (direct install)
```
You need the Android SDK (platform 36, build-tools 36) and JDK 17+. Put `sdk.dir=...` in `local.properties`.

## Signing key – keep it safe
The release is signed with `keystore/calchub-release.jks`, using the passwords in `keystore/keystore.properties`.
Neither file is in this repository (see `.gitignore`). Keep your copies safe and put them in `keystore/` before running
`./gradlew bundleRelease`. On Google Play this is your **upload key**. App users never see it.

## Google Play
Everything for the Play Store is in [`store/`](store/): the [step-by-step guide](store/PLAY_STORE_GUIDE.md),
the [listing texts](store/listing.md), the [privacy policy](store/privacy-policy.md), the icon, the feature graphic and the screenshots.
Upload `dist/CalcHub-v2.1.aab`.

## Editing the app
To change anything, edit `app/src/main/assets/index.html`, then bump `versionCode`/`versionName`
in `app/build.gradle` and rebuild.
