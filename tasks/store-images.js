/*
 * Renders the store screenshots, promo tiles and icons in docs/store/src to PNG
 * files in docs/store/images, and the extension's icons to resources/icons,
 * with a headless Chrome (or Edge).
 *
 * The screenshots show the real popup, so build it first:
 *   npm run dev:chrome:remote
 *   npm run store:images
 *
 * Set BROWSER_PATH to use another Chromium-based browser.
 */
const { execFile } = require('child_process');
const run = require('util').promisify(execFile);
const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'docs', 'store', 'images');

const pages = [
  ['shot-1-pop.html', 1280, 800],
  ['shot-2-collect.html', 1280, 800],
  ['shot-3-leaderboard.html', 1280, 800],
  ['shot-4-party.html', 1280, 800],
  ['shot-5-control.html', 1280, 800],
  ['tile-small.html', 440, 280],
  ['tile-marquee.html', 1400, 560],
  // Store icons, on a transparent background. Chrome wants 96 px of artwork
  // with 16 px of space around it; Firefox shows the square at 64 and 32 px.
  ['icon.html?size=128&pad=16', 128, 128, 'icon-chrome-128.png'],
  ['icon.html?size=128&pad=0', 128, 128, 'icon-firefox-128.png'],
  ['icon.html?size=512&pad=0', 512, 512, 'icon-512.png'],
  // The extension's own icons (toolbar, extensions page, welcome page): the
  // same tile, with a thicker balloon at the small sizes.
  ['icon-toolbar.html?size=16&tile=1', 16, 16, 'resources/icons/icon-16.png'],
  ['icon-toolbar.html?size=24&tile=1', 24, 24, 'resources/icons/icon-24.png'],
  ['icon-toolbar.html?size=32&tile=1', 32, 32, 'resources/icons/icon-32.png'],
  ['icon.html?size=48&pad=2', 48, 48, 'resources/icons/icon-48.png'],
  ['icon.html?size=128&pad=16', 128, 128, 'resources/icons/icon-128.png'],
];

const candidates = [
  process.env.BROWSER_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) {
  console.error('No Edge or Chrome found. Set BROWSER_PATH.');
  process.exit(1);
}
if (!fs.existsSync(path.join(root, 'dist', 'popup.js'))) {
  console.error('No dist/popup.js. Run "npm run dev:chrome:remote" first.');
  process.exit(1);
}

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

// Serve only the folders the pages use.
const allowed = ['dist', 'docs/store/src', 'resources'];
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(
    1
  );
  const file = path.join(root, rel);
  const inside = allowed.some((a) =>
    file.startsWith(path.join(root, a) + path.sep)
  );
  if (!inside || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': types[path.extname(file)] || 'application/octet-stream',
  });
  fs.createReadStream(file).pipe(res);
});

// The browser runs asynchronously: a blocking call would stop this server.
server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  fs.mkdirSync(out, { recursive: true });
  // A profile of its own, or the browser hands the job to a running window
  // and writes nothing.
  const profile = fs.mkdtempSync(
    path.join(require('os').tmpdir(), 'store-images-')
  );
  for (const [page, w, h, name] of pages) {
    // A name with a folder is relative to the repository; others go in docs/store/images.
    const png =
      name && name.includes('/')
        ? path.join(root, name)
        : path.join(out, name || page.replace('.html', '.png'));
    try {
      await run(
        browser,
        [
          '--headless=new',
          `--user-data-dir=${profile}`,
          '--no-first-run',
          '--disable-gpu',
          '--hide-scrollbars',
          // Transparent where a page has no background, as the icons need.
          '--default-background-color=00000000',
          '--force-device-scale-factor=1',
          `--window-size=${w},${h}`,
          // Virtual time lets the popup load, fetch and settle its menu.
          '--virtual-time-budget=8000',
          `--screenshot=${png}`,
          `http://127.0.0.1:${port}/docs/store/src/${page}`,
        ],
        { timeout: 60000 }
      );
      if (!fs.existsSync(png)) throw new Error('no file written');
      console.log('Rendered', path.relative(root, png));
    } catch (e) {
      console.error('Failed', page, e.message);
      process.exitCode = 1;
    }
  }
  server.close();
  try {
    fs.rmSync(profile, { recursive: true, force: true });
  } catch {
    // The browser may still hold a file; the OS cleans its temp folder.
  }
});
