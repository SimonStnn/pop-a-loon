#!/usr/bin/env node
// Renders one film. Chromium draws the frames, ffmpeg makes the mp4. No screen needed. See docs/rendering.md.
import ffmpegStatic from 'ffmpeg-static';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const HELP = `Usage: node render.mjs <film> [options]

  node render.mjs film-ny                    video, contact sheet and check
  node render.mjs film-ny --stills           contact sheet of 40 frames only (fast)
  node render.mjs film-ny --from 5 --to 7    contact sheet of 40 frames between 5 and 7 s
  node render.mjs film-ny --at 0,1.5,10.3    full-size pictures at these seconds
  node render.mjs film-ny --check x.mp4      check an existing video of this film
  node render.mjs --doctor                   test browser, WebGL, fonts and ffmpeg
  node render.mjs --list                     list the films

Options
  --samples <n>       smoothness of the edges: 12 for a video, 2 for stills
  --software          draw without a graphics card (slow)
  --browser <name>    use an installed browser: chrome or msedge
  --stall <seconds>   give up when nothing happens for this long (default 120, with --software 600)

Results go to video/out/. The exit code is 0 only if everything worked.`;

const root = import.meta.dirname;
const outDir = join(root, 'out');
const read = (...p) =>
  readFileSync(join(root, ...p), 'utf8').replaceAll('\r\n', '\n');
const fail = (message) => {
  throw new Error(message);
};

function options() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      at: { type: 'string' },
      browser: { type: 'string' },
      check: { type: 'string' },
      doctor: { type: 'boolean' },
      from: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
      list: { type: 'boolean' },
      samples: { type: 'string' },
      software: { type: 'boolean' },
      stall: { type: 'string' },
      stills: { type: 'boolean' },
      to: { type: 'string' },
    },
  });
  const number = (name) => {
    if (values[name] === undefined) return undefined;
    const n = Number(values[name]);
    return Number.isFinite(n) && n >= 0
      ? n
      : fail(`--${name} needs a number, not "${values[name]}"`);
  };
  const at = (values.at?.split(',') ?? []).map((x) =>
    x.trim() && Number(x) >= 0
      ? Number(x)
      : fail(`--at needs seconds, for example 0,1.5,10.3`)
  );
  const section = values.from !== undefined || values.to !== undefined;
  const video = !values.stills && !section && !at.length && !values.doctor;
  return {
    ...values,
    film: positionals[0]?.replace(/^.*[\\/]/, '').replace(/\.js$/, ''),
    job: {
      at,
      from: number('from'),
      to: number('to'),
      video,
      sheet: video || section || !!values.stills,
      samples: Math.max(1, Math.round(number('samples') ?? (video ? 12 : 2))),
    },
    stall: number('stall') ?? (values.software ? 600 : 120),
  };
}

/* Joins the engine and one film into a single module. The film gets its own scope, so it may reuse engine names. */
function movie(name, job) {
  const film = read('films', name + '.js');
  const syntax = spawnSync(process.execPath, [
    '--check',
    join(root, 'films', name + '.js'),
  ]);
  if (syntax.status !== 0) fail(syntax.stderr.toString().split('\n    at ')[0]);
  const length = Number(film.match(/LENGTH: ([\d.]+)/)?.[1]);
  if (!length)
    fail(
      `films/${name}.js needs its length in the first comment, for example: /* Film X1: title. LENGTH: 16 */`
    );
  if (!/^const FILM\b/m.test(film))
    fail(
      `films/${name}.js must end with: const FILM = { shot, words, sound };`
    );
  const parts = [
    [
      'render.mjs',
      `import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const LENGTH = ${length}, JOB = ${JSON.stringify(job)};`,
    ],
    ['engine/core.js', read('engine', 'core.js')],
    ['engine/room.js', read('engine', 'room.js')],
    ['render.mjs', 'const FILM = await (async () => {'],
    [`films/${name}.js`, film],
    ['render.mjs', 'return FILM; })();'],
    ['engine/sound.js', read('engine', 'sound.js')],
    ['engine/stage.js', read('engine', 'stage.js')],
  ];
  let line = 1;
  const starts = parts.map(([file, code]) => {
    const start = line;
    line += code.split('\n').length;
    return { file, start };
  });
  // Turns a line number of the joined module back into the file it came from
  const where = (n) => {
    const part = starts.findLast((p) => p.start <= n);
    return `${part.file}:${n - part.start + 1}`;
  };
  return {
    code: parts.map((p) => p[1]).join('\n'),
    length,
    translate: (text) =>
      text.replace(/http:\/\/127\.0\.0\.1:\d+\/movie\.js:(\d+)/g, (_, n) =>
        where(Number(n))
      ),
  };
}

const ffmpegPath = () => process.env.FFMPEG || ffmpegStatic || 'ffmpeg';

/* Starts ffmpeg with the frames on its standard input */
function encoder(target, audio) {
  const args = [
    ...['-y', '-hide_banner', '-loglevel', 'error'],
    ...[
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1080x1920',
      '-r',
      '30',
      '-i',
      'pipe:0',
    ],
    ...['-i', audio],
    ...['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'],
    ...[
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '16',
      '-maxrate',
      '14M',
      '-bufsize',
      '28M',
      '-g',
      '30',
    ],
    ...[
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_range',
      'tv',
    ],
    ...['-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', target],
  ];
  const child = spawn(ffmpegPath(), args, {
    stdio: ['pipe', 'ignore', 'pipe'],
  });
  let trouble = '';
  child.stderr.on('data', (d) => (trouble += d));
  child.stdin.on('error', () => {});
  const ended = new Promise((ok, no) => {
    child.on('error', no);
    child.on('close', (code) =>
      code === 0
        ? ok()
        : no(new Error(`ffmpeg stopped with code ${code}: ${trouble.trim()}`))
    );
  });
  ended.catch(() => {});
  const waiting = new Map();
  let next = 0;
  let turn = Promise.resolve();
  return {
    child,
    // Frames can arrive out of order; each one waits for its turn
    write: (n, frame) =>
      new Promise((ok, no) => {
        waiting.set(n, { frame, ok, no });
        turn = turn.then(async () => {
          while (waiting.has(next)) {
            const item = waiting.get(next);
            waiting.delete(next++);
            try {
              if (child.exitCode !== null) await ended;
              if (!child.stdin.write(item.frame))
                await Promise.race([once(child.stdin, 'drain'), ended]);
              item.ok();
            } catch (e) {
              item.no(e);
            }
          }
        });
      }),
    finish: () => {
      child.stdin.end();
      return ended;
    },
  };
}

/* Reads the finished file back: size, number of frames, length and the moments with a clear sound */
function check(file, length) {
  const run = (...args) => {
    const r = spawnSync(ffmpegPath(), ['-hide_banner', '-i', file, ...args], {
      maxBuffer: 1 << 30,
    });
    if (r.status !== 0)
      fail(
        `the finished file cannot be read: ${r.error ?? r.stderr.toString().slice(-500)}`
      );
    return r;
  };
  const picture = run('-map', '0:v', '-f', 'null', '-').stderr.toString();
  const size = picture.match(/Video: .*?(\d{3,}x\d{3,})/)?.[1];
  const frames = Number([...picture.matchAll(/frame=\s*(\d+)/g)].at(-1)?.[1]);
  const raw = run(
    '-map',
    '0:a',
    '-f',
    's16le',
    '-ac',
    '1',
    '-ar',
    '48000',
    '-'
  ).stdout;
  const sound = new Int16Array(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~1))
  );
  const step = 480;
  const level = [];
  let loudest = 0;
  let loudestAt = 0;
  for (let i = 0; i < sound.length; i += step) {
    let sumOfSquares = 0;
    for (let j = i; j < Math.min(i + step, sound.length); j++) {
      const v = Math.abs(sound[j]) / 32768;
      sumOfSquares += v * v;
      if (v > loudest) [loudest, loudestAt] = [v, j / 48000];
    }
    level.push(Math.sqrt(sumOfSquares / step));
  }
  const top = Math.max(...level);
  const hits = [];
  level.forEach((v, i) => {
    const before = level.slice(Math.max(0, i - 8), i);
    const calm = before.length
      ? before.reduce((a, b) => a + b, 0) / before.length
      : 0;
    if (v > top * 0.2 && v > calm * 2.2 && i / 100 - (hits.at(-1) ?? -1) > 0.12)
      hits.push(i / 100);
  });
  const expected = Math.round(length * 30);
  const seconds = sound.length / 48000;
  console.log(
    `check: ${size}, ${frames} frames, ${(frames / 30).toFixed(2)} s, sound ${seconds.toFixed(2)} s, loudest ${loudest.toFixed(2)} at ${loudestAt.toFixed(2)} s`
  );
  console.log(
    `sounds start at: ${hits.map((h) => h.toFixed(2)).join(', ') || 'none'}`
  );
  if (size !== '1080x1920') fail(`wrong size: ${size}`);
  if (frames !== expected)
    fail(`wrong number of frames: ${frames} instead of ${expected}`);
  if (Math.abs(seconds - length) > 0.15)
    fail(`the sound is ${seconds.toFixed(2)} s instead of ${length} s`);
  if (loudest < 0.02) fail('the video is silent');
}

/* Playwright's own Chromium, or else a Chrome or Edge that is already installed. Every run gets its own empty profile. */
async function launch(channel, software) {
  const args = software
    ? [
        '--use-gl=angle',
        '--use-angle=swiftshader-webgl',
        '--enable-unsafe-swiftshader',
      ]
    : ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'];
  let missing;
  for (const name of channel ? [channel] : ['chromium', 'chrome', 'msedge']) {
    try {
      const browser = await chromium.launch({
        channel: name,
        args,
        handleSIGINT: false,
        handleSIGTERM: false,
        handleSIGHUP: false,
      });
      if (missing)
        console.log(`Playwright's Chromium is not installed, using ${name}`);
      return browser;
    } catch (e) {
      if (!/Executable doesn't exist|is not found at/.test(e.message)) throw e;
      missing ??= e;
    }
  }
  throw new Error('no browser found');
}

async function render(name, { job, software, browser: channel, stall }) {
  const { code, length, translate } = movie(name, job);
  const label = `${name}${job.from !== undefined || job.to !== undefined ? `-${job.from ?? 0}-${job.to ?? length}s` : ''}`;
  const temporary = join(outDir, `.${name}-${process.pid}.mp4`);
  const audio = join(outDir, `.${name}-${process.pid}.wav`);
  mkdirSync(outDir, { recursive: true });

  let browser;
  let encode;
  let hello;
  let last = Date.now();
  const started = Date.now();
  let settle;
  const finished = new Promise((ok, no) => (settle = { ok, no }));
  finished.catch(() => {});

  const folders = {
    '/three/': join(root, 'node_modules', 'three'),
    '/fonts/': join(root, 'node_modules', '@fontsource'),
    '/res/': join(root, '..', 'resources'),
  };
  const types = {
    '.js': 'text/javascript',
    '.mp3': 'audio/mpeg',
    '.woff2': 'font/woff2',
  };
  const receive = {
    '/hello': (body) => (hello = JSON.parse(body)),
    '/audio': (body) => {
      writeFileSync(audio, body);
      encode = encoder(temporary, audio);
    },
    '/frame': async (body, query) => {
      const n = Number(query.get('n'));
      await encode.write(n, body);
      if (n % 60 === 0)
        console.log(
          `frame ${n}/${query.get('of')}, ${Math.round((Date.now() - started) / 1000)} s`
        );
    },
    '/still': (body, query) => {
      const file = `${name}-at-${query.get('t')}s.png`;
      writeFileSync(join(outDir, file), body);
      console.log(`saved out/${file}`);
    },
    '/sheet': (body) => {
      writeFileSync(join(outDir, `${label}-sheet.png`), body);
      console.log(`saved out/${label}-sheet.png`);
    },
    '/done': () => settle.ok(),
  };
  const server = createServer(async (req, res) => {
    last = Date.now();
    const url = new URL(req.url, 'http://127.0.0.1');
    try {
      if (req.method === 'POST' && receive[url.pathname]) {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        await receive[url.pathname](Buffer.concat(chunks), url.searchParams);
        return res.end();
      }
      if (url.pathname === '/')
        return res
          .setHeader('content-type', 'text/html')
          .end(read('engine', 'stage.html'));
      if (url.pathname === '/movie.js')
        return res.setHeader('content-type', 'text/javascript').end(code);
      const prefix = Object.keys(folders).find((p) =>
        url.pathname.startsWith(p)
      );
      if (prefix) {
        const file = normalize(
          join(
            folders[prefix],
            decodeURIComponent(url.pathname.slice(prefix.length))
          )
        );
        if (file.startsWith(folders[prefix] + sep) && existsSync(file))
          return res
            .setHeader(
              'content-type',
              types[extname(file)] ?? 'application/octet-stream'
            )
            .end(readFileSync(file));
      }
      if (url.pathname === '/favicon.ico') return res.writeHead(204).end();
      settle.no(
        new Error(`file not found: ${decodeURIComponent(url.pathname)}`)
      );
      res.writeHead(404).end();
    } catch (e) {
      settle.no(e);
      if (!res.headersSent) res.writeHead(500).end(String(e.message));
    }
  });
  const watch = setInterval(() => {
    if (Date.now() - last > stall * 1000)
      settle.no(
        new Error(
          `nothing happened for ${stall} s (use --stall to wait longer)`
        )
      );
  }, 1000);

  const stop = (signal) =>
    settle.no(new Error(`stopped by ${signal} before it was finished`));
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'])
    process.once(signal, stop);
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    browser = await launch(channel, software);
    const page = await browser.newPage({
      viewport: { width: 600, height: 1000 },
    });
    page.on('pageerror', (e) =>
      settle.no(new Error(translate(e.stack || String(e))))
    );
    page.on(
      'console',
      (m) =>
        m.type() === 'error' && console.log('browser:', translate(m.text()))
    );
    page.on('crash', () =>
      settle.no(
        new Error(
          'the browser page crashed (in Docker: give it more memory with --ipc=host)'
        )
      )
    );
    browser.on('disconnected', () =>
      settle.no(new Error('the browser closed unexpectedly'))
    );
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await finished;
    if (job.video) {
      await encode.finish();
      check(temporary, length);
      renameSync(temporary, join(outDir, `${name}.mp4`));
      console.log(`saved out/${name}.mp4`);
    }
    console.log(
      `done in ${Math.round((Date.now() - started) / 1000)} s, drawn by ${hello.webgl}`
    );
    return hello;
  } finally {
    clearInterval(watch);
    await browser?.close();
    server.closeAllConnections();
    server.close();
    if (encode && encode.child.exitCode === null) {
      encode.child.kill('SIGKILL');
      await once(encode.child, 'close');
    }
    for (const f of [temporary, audio]) rmSync(f, { force: true });
  }
}

async function doctor(opts) {
  const version = spawnSync(ffmpegPath(), ['-hide_banner', '-encoders']);
  const encoders = version.stdout?.toString() ?? '';
  const ready = encoders.includes('libx264') && / aac /.test(encoders);
  console.log(
    `ffmpeg:  ${ready ? 'ok' : 'MISSING libx264 or aac'} (${ffmpegPath()})`
  );
  const hello = await render('_template', {
    ...opts,
    job: { ...opts.job, at: [0], sheet: false, samples: 1 },
  });
  console.log(`browser: ok, WebGL by ${hello.webgl}`);
  if (/swiftshader|llvmpipe|basic render/i.test(hello.webgl))
    console.log('         no graphics card in use, so expect slow renders');
  console.log(`fonts:   ${hello.fonts ? 'ok' : 'MISSING'}`);
  console.log(`float textures: ${hello.floatTargets ? 'ok' : 'MISSING'}`);
  if (!ready || !hello.fonts || !hello.floatTargets)
    fail('something is missing, see above');
}

try {
  const opts = options();
  const films = readdirSync(join(root, 'films'))
    .filter((f) => f.endsWith('.js') && !f.startsWith('_'))
    .map((f) => f.slice(0, -3));
  if (opts.doctor) await doctor(opts);
  else if (opts.list)
    for (const f of films)
      console.log(
        `${f.padEnd(10)} ${read('films', f + '.js').match(/Film [\s\S]*?LENGTH: [\d.]+/)?.[0] ?? ''}`
      );
  else if (opts.help || !opts.film) console.log(HELP);
  else if (!existsSync(join(root, 'films', opts.film + '.js')))
    fail(`there is no films/${opts.film}.js. Films: ${films.join(', ')}`);
  else if (opts.check) check(opts.check, movie(opts.film, opts.job).length);
  else await render(opts.film, opts);
} catch (e) {
  console.error(`FAILED: ${e.message}`);
  if (/no browser found/.test(e.message))
    console.error(
      'Run: npx playwright install --with-deps --no-shell chromium'
    );
  process.exitCode = 1;
}
