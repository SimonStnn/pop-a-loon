# Safari build and distribution

Pop-a-loon supports Safari 17 and later on macOS. Like the Chrome and Firefox
versions, it is desktop only: iPhone and iPad are not supported. The Safari
build uses the same TypeScript sources, Webpack configuration, and
`webextension-polyfill` as Chrome and Firefox. Safari 17 is the first version that
returns the result of injected scripts, which spawning a balloon depends on.

## Build

Requirements are the same as for the other browser builds. Run:

```bash
npm ci
npm run build:safari
```

The production extension is written to `dist/`. Use `npm run build:safari:zip`
to create `build/pop-a-loon-safari.zip` instead. `npm run build:all:zip`
creates the Chrome, Firefox, and Safari archives, and the GitHub release
workflow uploads all three.

For local development without the backend:

```bash
npm run dev:safari -- --watch
```

Use `dev:safari:remote` with a running backend instead. Set `API_BASE_URL` to
use a backend that does not run on `localhost:3000`.

## Test in macOS Safari

On Safari 18.4 and later:

1. Open **Safari → Settings → Developer**.
2. Select **Add Temporary Extension…** and choose the `dist/` directory.
3. Enable Pop-a-loon and grant access to the test websites.

On older supported Safari versions, enable **Allow Unsigned Extensions** in the
Developer settings first. Temporary/unsigned extensions must be re-enabled
after Safari restarts.

Safari does not grant website access at installation; the user must approve it.
Before a release, verify:

- without access: no permission questions while browsing, and the banner in the
  popup and the step on the welcome page explain what to do;
- with access to one website: balloons appear there, also when other windows
  show websites without access;
- with access to every website: the banner disappears and balloons appear;
- popping, scoring, and the pop sound and its volume;
- a website with a strict CSP, such as GitHub;
- the popup size, also with macOS in dark mode;
- backend recovery after being offline.

Use Web Inspector to inspect the popup, content scripts, and **Web Extension
Background Content**.

## App Store release

Apple packages the ZIP into an app in the browser, so neither a Mac nor Xcode is
needed for this step. See Apple's guide:
[Packaging and distributing Safari Web Extensions with App Store Connect](https://developer.apple.com/documentation/safariservices/packaging-and-distributing-safari-web-extensions-with-app-store-connect).

> [!IMPORTANT]
> The production backend must accept `safari-web-extension://` origins before the
> extension is submitted, and must stay available throughout review.

Once, with an Apple Developer Program membership:

1. In [App Store Connect](https://appstoreconnect.apple.com), open **Apps**,
   click **+**, and choose **New App**.
2. Select only **macOS** as the platform and fill in the bundle ID and SKU.
3. Add screenshots, the support and privacy policy URLs, age rating, privacy
   labels, and export-compliance answers.

For every release:

1. Download `pop-a-loon-safari.zip` from the GitHub release.
2. Open **Users and Access → Xcode Cloud → Safari Web Extension Packager** and
   click **Upload**.
3. When packaging is done, install the build through TestFlight and test it.
4. Open the app under **Apps**, add the build, explain in the review notes how to
   enable the extension and why it needs access to all websites, and submit.

If the packager fails, use `xcrun safari-web-extension-packager` and Xcode on a
Mac instead. See
[Packaging a web extension for Safari](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari)
and pass `--macos-only`.

After the App Store listing exists, set `SAFARI_APP_STORE_URL` during the web
extension build so the popup's review link points to that listing. Until it is
configured, the review link stays hidden instead of pointing to another store.
