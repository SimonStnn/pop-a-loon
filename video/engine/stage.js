/* Draws the frames and hands them to render.mjs, which turns them into a video. JOB and LENGTH are filled in by render.mjs. */
const mustBeOk = async (r) => {
  if (!r.ok) throw new Error('render.mjs refused: ' + (await r.text()));
};
const send = async (path, body) =>
  mustBeOk(await fetch(path, { method: 'POST', body }));
const png = (c) => new Promise((ok) => c.toBlob(ok));

function renderFrame(t, samples) {
  const [world, eye] = FILM.shot(t);
  // Draw the scene several times, moved by less than a pixel, and average: smooth edges without a big canvas
  for (let i = 0; i < samples; i++) {
    eye.setViewOffset(W, H, hash(i, 2) - 0.5, hash(i, 3) - 0.5, W, H);
    renderer.setRenderTarget(one);
    renderer.clear();
    renderer.render(world, eye);
    quad.material = mix;
    mix.uniforms.a.value = 1 / (i + 1);
    renderer.setRenderTarget(sum);
    renderer.render(flat, flatCam);
  }
  eye.clearViewOffset(); // so that film code can project() positions exactly
  quad.material = out;
  renderer.setRenderTarget(null);
  renderer.render(flat, flatCam);
  g.drawImage(renderer.domElement, 0, 0);
  FILM.words(t);
}

async function direct() {
  const total = Math.round(LENGTH * FPS);
  const frameAt = (t) => Math.min(total - 1, Math.max(0, Math.round(t * FPS)));
  const singles = JOB.at.map(frameAt);
  const from = frameAt(JOB.from ?? 0);
  const to = frameAt(JOB.to ?? LENGTH);
  const CELLS = 40;
  const picks = JOB.sheet
    ? [...Array(CELLS)].map((_, i) =>
        Math.round(from + (i * (to - from)) / (CELLS - 1))
      )
    : [];

  const sheet = document.createElement('canvas');
  sheet.width = 8 * 270;
  sheet.height = 5 * 480;
  const sg = sheet.getContext('2d');
  // Reading pixels from this canvas every frame leaves the drawing canvas on the fast path
  const copy = document.createElement('canvas');
  copy.width = W;
  copy.height = H;
  const cg = copy.getContext('2d', { willReadFrequently: true });

  if (JOB.video) await send('/audio', wav(await makeSound()));
  // Up to three frames travel at once, as blobs: about ten times faster than one plain array at a time
  const travelling = [];
  let drawn = -1;
  for (let n = 0; n < total; n++) {
    if (!JOB.video && !singles.includes(n) && !picks.includes(n)) continue;
    // Some films use the camera of the previous frame. After a jump, draw that frame first, so a still equals the video.
    if (drawn !== n - 1 && n > 0) renderFrame((n - 1) / FPS, 1);
    renderFrame(n / FPS, JOB.samples);
    drawn = n;
    picks.forEach((p, at) => {
      if (p !== n) return;
      const x = (at % 8) * 270;
      const y = Math.floor(at / 8) * 480;
      sg.drawImage(film, x, y, 270, 480);
      sg.fillStyle = NAVY;
      sg.fillRect(x, y, 74, 26);
      sg.fillStyle = '#fff';
      sg.font = '600 18px Fredoka';
      sg.fillText((n / FPS).toFixed(2) + ' s', x + 6, y + 19);
    });
    if (singles.includes(n))
      await send(`/still?t=${(n / FPS).toFixed(2)}`, await png(film));
    if (JOB.video) {
      cg.drawImage(film, 0, 0);
      const pixels = cg.getImageData(0, 0, W, H).data;
      if (travelling.length >= 3) await travelling.shift();
      const trip = send(`/frame?n=${n}&of=${total}`, new Blob([pixels]));
      trip.catch(() => {});
      travelling.push(trip);
    }
    await new Promise((r) => setTimeout(r));
  }
  await Promise.all(travelling);
  if (JOB.sheet) await send('/sheet', await png(sheet));
}

const gl = renderer.getContext();
const info = gl.getExtension('WEBGL_debug_renderer_info');
await send(
  '/hello',
  JSON.stringify({
    webgl: gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    fonts: [...document.fonts].every((f) => f.status === 'loaded'),
    floatTargets: !!gl.getExtension('EXT_color_buffer_float'),
  })
);
await direct();
await send('/done');
