# Safari build and distribution

Pop-a-loon supports Safari 16.4 and later on macOS, iOS, and iPadOS. The Safari
build uses the same TypeScript sources, Webpack configuration, and
`webextension-polyfill` as Chrome and Firefox. Safari 16.4 is required for MV3,
background service workers, and constructed stylesheets.

## Build

Requirements are the same as for the other browser builds. Run:

```bash
npm ci
npm run build:safari
```

The production extension is written to `dist/`. Use `npm run build:safari:zip`
to create `build/pop-a-loon-safari.zip` instead. `npm run build:all:zip` now
creates the Chrome, Firefox, and Safari archives, and the existing GitHub
release workflow uploads all three.

For local development without the backend:

```bash
npm run dev:safari -- --watch
```

Use `dev:safari:remote` with a running backend instead. On a physical iPhone,
`localhost` refers to the phone itself; set the development Mac's LAN address,
for example:

```bash
API_BASE_URL="http://192.168.1.20:3000" npm run dev:safari:remote
```

## Test in macOS Safari

On Safari 18.4 and later:

1. Open **Safari → Settings → Developer**.
2. Select **Add Temporary Extension…** and choose the `dist/` directory.
3. Enable Pop-a-loon and grant access to the test websites.

On older supported Safari versions, enable **Allow Unsigned Extensions** in the
Developer settings first. Temporary/unsigned extensions must be re-enabled
after Safari restarts.

Use Web Inspector to inspect the popup, content scripts, and **Web Extension
Background Content**. Verify spawning, popping, scoring, strict-CSP pages,
permission denial, and backend recovery.

## Create the native macOS/iOS project

Apple renamed `safari-web-extension-converter` to
`safari-web-extension-packager`. On a Mac with current stable Xcode, first build
`dist/` as above, then run:

```bash
xcrun safari-web-extension-packager "$PWD/dist" \
  --project-location "$PWD/safari" \
  --app-name "Pop-a-loon" \
  --bundle-identifier "<reverse-dns>.popaloon" \
  --swift
```

Omitting `--ios-only` and `--macos-only` creates both platform targets. The
project references `dist/` by default, so run `npm run build:safari` before each
native build. Do not use `--force` after customizing the generated project.

In Xcode:

1. Select the Apple Developer Team and Automatic Signing for the app and
   extension targets.
2. Use matching deployment targets and the same bundle IDs for macOS and iOS.
3. Keep `MARKETING_VERSION` equal to the manifest/package version and increment
   `CURRENT_PROJECT_VERSION` for each upload.
4. Add the app icons. Enable App Sandbox for the macOS App Store targets; do not
   add App Groups, Background Modes, or unused entitlements.
5. Add a small native help screen with activation, website-permission, privacy,
   and support instructions. A container containing only a blank page risks App
   Review rejection under guideline 4.2.
6. Run the macOS and iOS apps once, then enable Pop-a-loon:
   - macOS: **Safari → Settings → Extensions**.
   - iOS/iPadOS: **Settings → Safari → Extensions → Pop-a-loon**.
7. Grant website access. Declaring host permissions does not grant access in
   Safari; the user must approve it.

Keep the generated Xcode project in version control after reviewing it. An
Xcode project cannot be generated or signed by the Linux CI build.

## Physical-device verification

The simulator does not validate every service-worker, audio, or lifecycle
behavior. Before release, test on a physical iPhone and iPad:

- installation and per-site/all-website consent;
- touch, rotation, safe areas, and the responsive popup sheet;
- MP3 playback after a direct tap and the volume preview;
- backgrounding, lock/unlock, and alarm/worker wake-up;
- spawn-token and schedule recovery after worker suspension;
- strict-CSP pages, offline behavior, account recovery, and deletion;
- installation through TestFlight.

## App Store release

An Apple Developer Program membership is required. Create an App Store Connect
record for macOS and iOS, archive and upload both apps, and test them through
TestFlight. Provide screenshots, support/privacy URLs, age rating, privacy
labels, export-compliance answers, and review notes explaining activation and
why all HTTP/HTTPS website access is necessary. Keep the backend available
throughout review.

After the App Store listing exists, set `SAFARI_APP_STORE_URL` during the web
extension build so the popup's review link points to that listing. Until it is
configured, the review link stays hidden instead of pointing to another store.

App Store submissions do not need separate notarization. For optional direct
macOS distribution instead, sign with Developer ID, enable Hardened Runtime,
notarize with `xcrun notarytool`, and staple the resulting ticket.
