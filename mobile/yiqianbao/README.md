# 易签宝 iOS app (Capacitor)

Native iOS shell for the `yqbao` PWA. It bundles the app and the required `/visa/` data/helpers locally, so the app keeps its local-first behavior.

## Build

```bash
# from the repository root: build the latest site, then sync it into www/
python -m pipeline site build
python3 mobile/yiqianbao/scripts/sync_web.py

cd mobile/yiqianbao
npm install
npx cap sync ios
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/yiqianbao.xcarchive \
  -allowProvisioningUpdates archive
xcodebuild -exportArchive -archivePath build/yiqianbao.xcarchive \
  -exportPath build/export -exportOptionsPlist ios/ExportOptions.plist \
  -allowProvisioningUpdates
```

- Bundle ID: `com.oldjohn86.yiqianbao`
- Team: `55VBBRKTDV`
- Marketing version: `1.0.1`
- `www/` contains the bundled app assets; `www/index.html` redirects to `www/yqbao/index.html`.
- `www/` is synced from the latest assembled site via `scripts/sync_web.py`; rebuild the site before building the iOS app.
- In the native shell, exported JSON/PDF/text files use the iOS share sheet when Web Share file sharing is available, with normal browser download as fallback.
- `ios/App/App/Info.plist` includes camera/photo library usage descriptions for the local scan tool.
- The app icon is generated from `yqbao/icons/icon-512.png`.

## Upload

Create the App Store Connect app record once (bundle ID `com.oldjohn86.yiqianbao`), then upload the exported IPA with App Store Connect API key authentication.
