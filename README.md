# TIDOR SUBWAY RUNNER

An original 3-lane endless runner prototype built with Three.js, Vite, and Capacitor.

## Build locally
```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

## Build APK with GitHub Actions
Push this project to a GitHub repository. Actions runs on push to `main` or via **Actions → Build TIDOR Subway Runner APK → Run workflow**. Download the `TIDOR-SUBWAY-RUNNER-APK` artifact from the completed run.

## Controls
Swipe left/right to change lanes, swipe up to jump, swipe down to duck. On-screen buttons and keyboard arrows are also supported.

This is an original fan-style runner prototype. It does not include Subway Surfers' proprietary code, characters, music, branding, or assets. Replace/add licensed assets and test on target devices before release.
