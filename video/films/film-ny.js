// The rocket from the game art, built like the balloon: red cone, cream body with diagonal red stripes, brown stick
const rocket = new THREE.Group();
scene.add(rocket);
{
  const cream = toon('#f8e9e2', '#e0c0b2', { glow: '#fffaf6', cut: -0.1 }),
    redM = toon('#f23c58', '#c41f3c', { glow: '#f47594', cut: -0.05 }),
    wood = toon('#cc784c', '#9c5432', { glow: '#e0946a' });
  add(rocket, new THREE.CylinderGeometry(0.3, 0.3, 0.95, 48), cream, null, 9);
  const tilt = 0.42,
    ring = new THREE.TorusGeometry(0.302, 0.055, 10, 60);
  for (let i = 0; i < 4; i++) {
    const g2 = new THREE.Group();
    g2.position.y = -0.36 + i * 0.24;
    g2.rotation.z = tilt;
    rocket.add(g2);
    const m = add(g2, ring, redM, null, 0);
    m.rotation.x = Math.PI / 2;
    m.scale.x = 1 / Math.cos(tilt);
  }
  add(rocket, new THREE.ConeGeometry(0.39, 0.58, 48), redM, [0, 0.76, 0], 9);
  add(
    rocket,
    new THREE.CylinderGeometry(0.042, 0.042, 1.3, 16),
    wood,
    [0, -1.12, 0],
    7
  );
}
// fuse sparks falling from the stick (3D, so her head hides them like everything else)
const fwSparks = [];
{
  const cols = ['#ffffff', '#fff3b0', '#ffe066', '#ffb703', '#ff7b00'];
  for (let i = 0; i < 20; i++)
    fwSparks.push(add(scene, ball, flatMat(cols[i % 5]), null, 3));
}
const fwEmber = add(scene, ball, flatMat('#fff3b0'), null, 4);
function fwRocketAt(t, y, s, on) {
  rocket.visible = on;
  rocket.position.set(0, y, 0.6);
  rocket.rotation.set(0, 0, -0.1);
  rocket.scale.setScalar(Math.max(0.001, s));
  rocket.updateMatrixWorld(true);
  const base = rocket.localToWorld(V(0, -1.35, 0.05));
  fwEmber.visible = on;
  fwEmber.position.copy(base);
  fwEmber.scale.setScalar(s * (0.08 + 0.025 * Math.sin(t * 40)));
  fwSparks.forEach((m, i) => {
    const ph = (t * 1.7 + hash(i, 7)) % 1;
    m.visible = on;
    m.position.set(
      base.x + (hash(i, 8) - 0.5) * 0.7 * ph * s,
      base.y - ph * (0.35 + hash(i, 9) * 0.7) * s,
      base.z + 0.05
    );
    m.scale.setScalar(s * (0.075 * (1 - ph) + 0.02));
  });
}
// one burst: flash + ring of inked sparks that fall a little
function fwburst(x, y, k, col, R, n = 22) {
  if (k < 0 || k > 1.3) return;
  g.save();
  if (k < 0.4) {
    const q = k / 0.4,
      gr = g.createRadialGradient(x, y, 0, x, y, R * (0.4 + q));
    gr.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - q)})`);
    gr.addColorStop(0.4, `rgba(255,224,102,${0.6 * (1 - q)})`);
    gr.addColorStop(1, 'rgba(255,224,102,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, R * (0.4 + q), 0, 7);
    g.fill();
  }
  const e = 1 - Math.exp(-5 * k),
    a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.6;
  g.globalAlpha = Math.max(0, a);
  g.lineCap = 'round';
  for (const pass of [0, 1])
    for (let i = 0; i < n; i++) {
      const an = (i / n) * Math.PI * 2 + hash(i, 4) * 0.3,
        d = R * (0.6 + hash(i, 5) * 0.4) * e,
        px = x + Math.cos(an) * d,
        py = y + Math.sin(an) * d + 60 * k * k,
        c = pass ? (hash(i, 6) < 0.2 ? '#fff' : col) : NAVY,
        w = pass ? 12 : 24,
        l = 40 * (1 - k * 0.6);
      g.strokeStyle = g.fillStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(px - Math.cos(an) * l, py - Math.sin(an) * l);
      g.lineTo(px, py);
      g.stroke();
      g.beginPath();
      g.arc(px, py, pass ? 10 : 16, 0, 7);
      g.fill();
    }
  g.restore();
}
// three bursts like the game: 0, +0.18 s, +0.36 s
function fwbang(x, y, k, S = 1) {
  fwburst(x, y, k, '#ffd166', 330 * S);
  fwburst(x - 170 * S, y - 120 * S, k - 0.18, '#4cc9f0', 230 * S, 16);
  fwburst(x + 180 * S, y - 60 * S, k - 0.36, '#f72585', 230 * S, 16);
}
function fwglow(u, at, col) {
  const k = u - at;
  if (k < 0 || k > 0.6) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.45 * (1 - k / 0.6);
  g.fillStyle = col;
  g.fillRect(0, 0, W, H);
  g.restore();
}
/* Film NY: No fireworks this year (E2 + L6), now with the firework balloon at midnight. LENGTH: 16 */
const NY = { rew: 2.4, law: 3.0, want: 6.6, wait: 11, click: 16, end: 16 };
const nyU = (t) => (t < NY.rew ? t + NY.end : t);
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function nightWindow(t) {
  // night street, no fireworks, quiet stars
  const c = rainCtx,
    l = c.createLinearGradient(0, 0, 0, 760);
  l.addColorStop(0, '#1d2550');
  l.addColorStop(1, '#3d4a86');
  c.fillStyle = l;
  c.fillRect(0, 0, 900, 760);
  c.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) {
    c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i);
    c.beginPath();
    c.arc(hash(i, 61) * 900, hash(i, 62) * 360, 2 + hash(i, 63) * 3, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const x = i * 108 - 20,
      h = 170 + hash(i, 70) * 230;
    c.fillStyle = i % 2 ? '#2c3770' : '#273163';
    c.fillRect(x, 760 - h, 112, h);
    c.fillStyle = '#ffd98a';
    for (let y = 0; y < 5; y++)
      for (let w = 0; w < 2; w++)
        if (hash(i * 9 + w, y + 71) > 0.45 && 790 - h + y * 58 < 740)
          c.fillRect(x + 22 + w * 42, 786 - h + y * 58, 22, 28);
  }
  rainTex.needsUpdate = true;
}
function nyClock(t) {
  const left = t < NY.rew ? 0 : Math.max(0, Math.ceil(NY.click - t - 1e-6));
  return left === 0
    ? '00:00:00'
    : '23:59:' + String(60 - left).padStart(2, '0');
}
let fwP = [540, 900];
const NYRISE = NY.wait - 0.5;
function nyshot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const u0 = nyU(t);
  setSky({ a: t - 40, k: -9, wide: 2, z: 9.6 });
  plainPop();
  hero.visible = false;
  burst.visible = false;
  clouds.concat(sideClouds).forEach((c) => {
    c.g.position.x = c.x + Math.sin(c.k + t * 0.4) * 0.08;
  });
  // the firework balloon rises up her page in the last seconds and is popped on 0
  fwRocketAt(
    t,
    -2.6 + (Math.min(u0, NY.click) - NYRISE) * 0.5,
    0.8,
    u0 >= NYRISE && u0 < NY.click
  );
  wideCam.position.set(0, 0.12, 9.6);
  wideCam.lookAt(0, 0, 0);
  wideCam.updateMatrixWorld();
  RES.set(3072, 1920);
  renderer.setRenderTarget(screenRT);
  renderer.clear();
  renderer.render(scene, wideCam);
  RES.set(W, H);
  nightWindow(t);
  behind.visible = false;
  backdrop.visible = true;
  student.userData.face.visible = false;
  hands.forEach((h) => {
    h.visible = true;
  });
  student.visible = true;
  laptop.position.set(0, 0, 0);
  student.position.set(0, -0.2, 4.6);
  student.rotation.z = Math.sin(t * 1.3) * 0.012;
  const c = rocket.position.clone().project(wideCam),
    px = (c.x * PW) / 2,
    py = (c.y * PH) / 2,
    u = smooth(NY.wait + 1.5, NY.click - 0.4, u0),
    press =
      smooth(NY.click - 0.1, NY.click, u0) *
      (1 - smooth(NY.click + 0.06, NY.click + 0.2, u0));
  cursor.visible = true;
  cursor.position.x = THREE.MathUtils.lerp(0.95, px + 0.06, u) + 0.09;
  cursor.position.y =
    THREE.MathUtils.lerp(-0.75, py, u) - 0.1 + Math.sin(u * 3.14) * 0.14;
  cursor.scale.setScalar(1.1 - press * 0.25);
  arms.position.y = -1.02 - press * 0.05;
  arms.position.x = 0.4 - 0.12 * Math.sin(u * 5);
  const z = 13.6 - 2.6 * smooth(NY.law, NY.click, u0);
  roomCam.near = clamp((z - 5.4) * 0.8, 0.3, 4);
  roomCam.position.set(0, 2.4, z);
  roomCam.lookAt(0, 0.1, 0);
  roomCam.updateProjectionMatrix();
  roomCam.updateMatrixWorld();
  laptop.updateMatrixWorld(true);
  const sp = new THREE.Vector3(px, py, 0.02)
    .applyMatrix4(laptop.matrixWorld)
    .project(roomCam);
  fwP = [((sp.x + 1) / 2) * W, ((1 - sp.y) / 2) * H];
  return [room, roomCam];
}
function nywords(t) {
  const k = nyU(t) - NY.click;
  if (k >= 0) {
    fwglow(k, 0, '#ffb347');
    fwglow(k, 0.18, '#4cc9f0');
    fwglow(k, 0.36, '#f72585');
    fwbang(fwP[0], fwP[1], k, 1.5);
  }
  if (t < NY.rew) pair(t, 'NO FIREWORKS.', -1, 'SO WE DID THIS.', -1);
  else if (t < NY.law) {
    const q = (t - NY.rew) / (NY.law - NY.rew);
    g.save();
    g.fillStyle = `rgba(30,40,90,${0.45 * Math.sin(q * Math.PI)})`;
    g.fillRect(0, 0, W, H);
    g.restore();
    pair(t, 'EARLIER', NY.rew + 0.05, 'THAT NIGHT...', NY.rew + 0.2);
  } else if (t < NY.want)
    pair(
      t,
      'NO BIG BANGS',
      NY.law + 0.1,
      'IN MOST FLEMISH TOWNS.',
      NY.law + 0.6
    );
  else if (t < NY.wait)
    pair(
      t,
      'SHE STILL WANTED',
      NY.want + 0.1,
      'A BANG AT MIDNIGHT.',
      NY.want + 0.6
    );
  else
    pair(t, 'SO SHE WAITED', NY.wait + 0.1, 'FOR ONE BALLOON.', NY.wait + 0.6);

  const tick = t - Math.floor(t),
    midnight = t < NY.rew,
    sc = (midnight ? 1.25 : 1) * (1 + 0.06 * Math.exp(-10 * tick));
  g.save();
  g.translate(W / 2, 1640);
  g.scale(sc, sc);
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(-300, -86, 600, 172, 46);
  g.fillStyle = midnight ? '#ffd400' : '#ffffff';
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.stroke();
  g.font = '112px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = NAVY;
  g.fillText(nyClock(t), 0, 6);
  g.restore();
  pill(
    'Flanders: 7 in 10 towns ban fireworks · Brussels too (VRT)',
    1800,
    t > NY.law && t < NY.want ? spring(t - NY.law - 0.4) : 0,
    '#ffffff',
    NAVY,
    32
  );
  pill(
    'New in Pop-a-loon: the firework balloon',
    1800,
    t >= NY.wait ? spring(t - NY.wait - 0.8) : 0,
    '#ffd400',
    NAVY,
    36
  );
  pill(
    'Pop-a-loon · free for Chrome + Firefox, on your laptop',
    1800,
    t < NY.rew ? 1 : 0,
    '#ffffff',
    NAVY,
    36
  );
}
function nysound({ ac, tone, air, pluck, master, bufs }) {
  const fw = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = bufs['balloons/firework/firework pop v2.mp3'];
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at));
  };
  fw(0.0, 0.9);
  air(NY.rew - 0.1, 0.7, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, NY.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let s = 4; s < NY.click; s++) {
    tone(1400, s, 0.04, 0.05 + (s > 12 ? 0.02 : 0), 'square', 1100);
    tone(110 + (s > 10 ? (s - 10) * 30 : 0), s, 0.3, 0.07, 'triangle');
  }
  air(NYRISE, NY.click - NYRISE, 5000, 6000, 0.035, 0.8);
  air(NY.click - 2, 2, 400, 2400, 0.06, 1.2);
  tone(1800, NY.click - 0.05, 0.02, 0.2, 'square', 900);
}
const FILM = {
  shot: nyshot,
  words: nywords,
  sound: nysound,
  sounds: ['balloons/firework/firework pop v2.mp3'],
};
