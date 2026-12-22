/*
 * Renders the store showcase video (docs/store/src/showcase.html) to
 * build/store-video/pop-a-loon-showcase.mp4, with a contact sheet and a cover.
 *
 * It first captures the real popup pages, so build them first:
 *   npm run dev:chrome:remote
 *   npm run store:video
 *
 * Set BROWSER_PATH to use another Chromium-based browser.
 */
const { execFile, spawn } = require('child_process');
const run = require('util').promisify(execFile);
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'build', 'store-video');

const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]
  .filter(Boolean)
  .find((p) => fs.existsSync(p));
if (!browser) {
  console.error('No Chrome or Edge found. Set BROWSER_PATH.');
  process.exit(1);
}
if (!fs.existsSync(path.join(root, 'dist', 'popup.js'))) {
  console.error('No dist/popup.js. Run "npm run dev:chrome:remote" first.');
  process.exit(1);
}

// Popup pages shown in the video, as stub.js query strings.
const captures = {
  'popup-main.png': '',
  'popup-discovery.png': 'route=/discovery',
  'popup-general.png': 'route=/general',
  'popup-settings.png': 'route=/settings&snooze=1',
};
// Files the video page may write.
const saves = new Set(['pop-a-loon-showcase.mp4', 'showcase-sheet.png', 'showcase-cover.png']);

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
};
const allowed = ['dist', 'docs/store/src', 'resources', 'build/store-video'];

let finish;
const finished = new Promise((r) => (finish = r));

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && url.pathname === '/save') {
    const parts = [];
    req.on('data', (d) => parts.push(d));
    req.on('end', () => {
      res.end();
      const name = url.searchParams.get('name');
      const body = Buffer.concat(parts);
      if (name === 'log') console.log(body.toString());
      else if (name === 'done') finish();
      else if (saves.has(name)) {
        fs.writeFileSync(path.join(out, name), body);
        console.log('Saved', path.relative(root, path.join(out, name)));
      }
    });
    return;
  }
  const file = path.join(root, decodeURIComponent(url.pathname).slice(1));
  const inside = allowed.some((a) => file.startsWith(path.join(root, a) + path.sep));
  if (!inside || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

// The browser runs asynchronously: a blocking call would stop this server.
server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  fs.mkdirSync(out, { recursive: true });
  // A profile of its own, or the browser hands the job to a running window.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'store-video-'));
  const flags = ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars'];
  let child;
  try {
    for (const [name, query] of Object.entries(captures)) {
      const png = path.join(out, name);
      await run(browser, [
        ...flags,
        '--disable-gpu',
        '--force-device-scale-factor=2',
        '--window-size=398,700',
        '--virtual-time-budget=8000',
        `--screenshot=${png}`,
        `${base}/docs/store/src/popup.html?${query}`,
      ], { timeout: 60000 });
      if (!fs.existsSync(png)) throw new Error('no capture written: ' + name);
      console.log('Captured', name);
    }
    child = spawn(browser, [...flags, '--window-size=1920,1080', `${base}/docs/store/src/showcase.html?render`], { stdio: 'ignore' });
    const timeout = setTimeout(() => {
      console.error('Stopped: took longer than 15 minutes');
      process.exitCode = 1;
      finish();
    }, 15 * 60e3);
    await finished;
    clearTimeout(timeout);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
  child?.kill();
  server.close();
  setTimeout(() => {
    try {
      fs.rmSync(profile, { recursive: true, force: true });
    } catch {
      // The browser may still hold a file; the OS cleans its temp folder.
    }
    process.exit();
  }, 1000);
});
