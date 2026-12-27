/* Film FW: New balloon: the firework. Rainy New Year's Eve, show cancelled; a rocket rises up her screen and bursts three times. Same 3D comic room as the other films. LENGTH: 16.2 */
const FW = {
    rew: 2.2,
    a: 2.8,
    b: 6.0,
    c: 9.2,
    end1: 12.4,
    card: 13.4,
    home: 14.8,
    end: 16.2,
  },
  FWCLICK = FW.c + 0.6,
  FWFACE = FW.c + 1.1;
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function fwu(t) {
  return t >= FW.home ? t - FW.end : t;
}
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
function fwSky(t) {
  setSky({ a: t - 40, k: -9, wide: 2, z: 9.6 });
  plainPop();
  hero.visible = false;
  burst.visible = false;
  clouds.concat(sideClouds).forEach((c) => {
    c.g.position.x = c.x + Math.sin(c.k + t * 0.4) * 0.08;
  });
}
function fwWindow(t) {
  // New Year's Eve, dark and pouring
  const c = rainCtx,
    l = c.createLinearGradient(0, 0, 0, 760);
  l.addColorStop(0, '#1d2550');
  l.addColorStop(1, '#3d4a86');
  c.fillStyle = l;
  c.fillRect(0, 0, 900, 760);
  for (let i = 0; i < 9; i++) {
    const x = i * 108 - 20,
      h = 170 + hash(i, 70) * 230;
    c.fillStyle = i % 2 ? '#2c3770' : '#273163';
    c.fillRect(x, 760 - h, 112, h);
    c.fillStyle = '#ffd98a';
    for (let y = 0; y < 5; y++)
      for (let w = 0; w < 2; w++)
        if (hash(i * 9 + w, y + 71) > 0.5 && 790 - h + y * 58 < 740)
          c.fillRect(x + 22 + w * 42, 786 - h + y * 58, 22, 28);
  }
  c.strokeStyle = '#b8c8f0';
  c.lineCap = 'round';
  for (let i = 0; i < 80; i++) {
    const s = 900 + hash(i, 72) * 500,
      y = ((hash(i, 73) * 900 + t * s) % 900) - 70,
      x = hash(i, 74) * 960 - y * 0.12;
    c.lineWidth = 3 + hash(i, 75) * 4;
    c.globalAlpha = 0.75;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 8, y + 58);
    c.stroke();
  }
  c.globalAlpha = 1;
  rainTex.needsUpdate = true;
}
let fwP = [540, 900]; // where the rocket is on the final picture, for the bursts
function fwshot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const u = fwu(t);
  fwSky(t);
  if (u < FW.a || u >= FW.end1) {
    // the web page full screen: hook, rewind, end card
    if (u >= FW.end1)
      fwRocketAt(
        t,
        -0.15 + Math.sin(t * 2.2) * 0.06,
        0.85 * spring(u - FW.end1),
        true
      );
    else fwRocketAt(t, -0.35 + (Math.min(u, 0.5) - 0.5) * 1.3, 0.85, u < 0.5);
    cam.position.set(0, 0.12, 9.6);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    const c = rocket.position.clone().project(cam);
    fwP = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    return [scene, cam];
  }
  // her room: the same page on her laptop
  const ry = -2.3 + (Math.min(u, FWCLICK) - FW.b) * 0.68;
  fwRocketAt(t, ry, 0.8, u >= FW.b && u < FWCLICK);
  wideCam.position.set(0, 0.12, 9.6);
  wideCam.lookAt(0, 0, 0);
  wideCam.updateMatrixWorld();
  RES.set(3072, 1920);
  renderer.setRenderTarget(screenRT);
  renderer.clear();
  renderer.render(scene, wideCam);
  RES.set(W, H);
  fwWindow(t);
  student.visible = true;
  const front = u >= FWFACE;
  behind.visible = front;
  backdrop.visible = !front;
  student.userData.face.visible = front;
  hands.forEach((h) => {
    h.visible = !front;
  });
  if (front) {
    LIGHT.set(0.55, 0.75, -0.5).normalize();
    const f = u - FWFACE,
      hop =
        Math.abs(Math.sin(Math.max(0, f - 0.35) * 8)) *
        0.08 *
        smooth(0.3, 0.5, f);
    drawFace(f);
    student.position.set(0, 0.2 + hop, 4.5);
    student.rotation.z = Math.sin(f * 3) * 0.035;
    laptop.position.set(0, -1.72, 2.0);
    cursor.visible = false;
    roomCam.near = 0.5;
    roomCam.position.set(0, 0.36, -2.6 + f * 0.08);
    roomCam.lookAt(0, 0.3, 4.5);
  } else {
    laptop.position.set(0, 0, 0);
    student.position.set(0, -0.2, 4.6);
    student.rotation.z = Math.sin(t * 1.3) * 0.012;
    const c = rocket.position.clone().project(wideCam),
      px = (c.x * PW) / 2,
      py = (c.y * PH) / 2,
      uu = smooth(FW.b + 1.4, FWCLICK - 0.3, u),
      press =
        smooth(FWCLICK - 0.1, FWCLICK, u) *
        (1 - smooth(FWCLICK + 0.06, FWCLICK + 0.2, u));
    cursor.visible = u > FW.b + 1.0;
    cursor.position.x = THREE.MathUtils.lerp(0.95, px + 0.06, uu) + 0.09;
    cursor.position.y =
      THREE.MathUtils.lerp(-0.75, py, uu) - 0.1 + Math.sin(uu * 3.14) * 0.14;
    cursor.scale.setScalar(1.1 - press * 0.25);
    arms.position.y = -1.02 - press * 0.05;
    arms.position.x = 0.4 - 0.12 * Math.sin(uu * 5);
    const z = 13.6 - 2.6 * smooth(FW.a, FWCLICK, u);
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
  }
  roomCam.updateProjectionMatrix();
  return [room, roomCam];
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
function fwrew(k) {
  g.save();
  g.fillStyle = `rgba(30,40,90,${0.35 * Math.sin(k * Math.PI)})`;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = Math.sin(k * Math.PI);
  g.lineJoin = 'round';
  g.lineWidth = 16;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffd400';
  for (const x of [430, 590]) {
    g.beginPath();
    g.moveTo(x + 70, 860);
    g.lineTo(x - 60, 960);
    g.lineTo(x + 70, 1060);
    g.closePath();
    g.stroke();
    g.fill();
  }
  g.restore();
}
function fwwords(t) {
  const u = fwu(t);
  if (u < FW.a) fwbang(fwP[0], fwP[1], u - 0.5, 1.6);
  else if (u < FWFACE) {
    fwglow(u, FWCLICK, '#ffb347');
    fwbang(fwP[0], fwP[1], u - FWCLICK, 1.1);
  } else if (u < FW.end1) {
    fwglow(u, FW.c + 1.15, '#4cc9f0');
    fwglow(u, FW.c + 2.0, '#f72585');
    fwbang(150, 1000, u - (FW.c + 1.15), 0.7);
    fwbang(930, 920, u - (FW.c + 2.0), 0.7);
  }
  if (u < FW.rew) pair(t, 'THIS BALLOON', -1, 'IS A FIREWORK.', -1);
  else if (u < FW.a) fwrew((u - FW.rew) / (FW.a - FW.rew));
  else if (u < FW.b)
    pair(
      t,
      "NEW YEAR'S EVE. POURING RAIN.",
      FW.a + 0.05,
      'THE FIREWORKS SHOW: CANCELLED.',
      FW.a + 1.0
    );
  else if (u < FW.c)
    pair(
      t,
      'THEN SOMETHING ROSE UP',
      FW.b + 0.05,
      'HER SCREEN. FUSE ALREADY LIT.',
      FW.b + 0.7
    );
  else if (u < FW.end1)
    pair(
      t,
      'ONE CLICK.',
      FW.c + 0.05,
      'THREE BURSTS. RIGHT IN HER ROOM.',
      FW.c + 1.3
    );
  else {
    pair(
      t,
      'NEW: THE FIREWORK BALLOON.',
      FW.end1 + 0.05,
      'POP IT FOR NEW YEAR.',
      FW.end1 + 0.6
    );
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - FW.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > FW.home - 0.25 && t < FW.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - FW.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function fwsound({ ac, tone, air, pluck, master, bufs }) {
  // the firework's own pop sound from the extension, played once per pop, as in the game
  const bang = (a) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = bufs['balloons/firework/firework pop v2.mp3'];
    e.gain.value = 0.9;
    s.connect(e).connect(master);
    s.start(Math.max(0, a));
  };
  const hiss = (a, d) => air(Math.max(0, a), d, 5000, 6000, 0.05, 0.8);
  hiss(0, 0.5);
  tone(1800, 0.47, 0.02, 0.15, 'square', 900);
  bang(0.5);
  air(FW.rew, FW.a - FW.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, FW.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(FW.a, FW.b - FW.a + 0.2, 800, 600, 0.08, 1);
  tone(196, FW.a + 1.0, 0.6, 0.03, 'sine', 185);
  hiss(FW.b + 0.2, 3.0);
  for (const [f, d] of [
    [523, 0.8],
    [659, 1.4],
    [784, 2.0],
  ])
    pluck(f, FW.b + d, 0.05);
  hiss(FW.c, 0.6);
  tone(1800, FW.c + 0.57, 0.02, 0.2, 'square', 900);
  bang(FW.c + 0.6);
  bang(FW.c + 1.15);
  bang(FW.c + 2.0);
  air(FW.end1, 1.0, 500, 2200, 0.1, 1.4);
  for (const [f, d] of [
    [523, 0.2],
    [659, 0.35],
    [784, 0.5],
    [1047, 0.65],
  ])
    pluck(f, FW.end1 + d, 0.07);
}
const FILM = {
  shot: fwshot,
  words: fwwords,
  sound: fwsound,
  sounds: ['balloons/firework/firework pop v2.mp3'],
};
