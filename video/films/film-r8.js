/* Film R8: headwind both ways (Flemish fields, exam season). LENGTH: 11.2 */
const R8 = {
  back: 3.4,
  flip: 3.4,
  home: 6.6,
  click: 8.6,
  card: 9.6,
  end: 11.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const rd = new THREE.Scene();
rd.background = new THREE.Color('#9fb4c8');
const rCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
const RG = -1.6;
{
  const grass = add(
    rd,
    new THREE.PlaneGeometry(400, 400),
    toon('#7fbf62', '#4f8a40'),
    [0, RG - 0.01, 0],
    0
  );
  grass.rotation.x = -Math.PI / 2;
  const road = add(
    rd,
    new THREE.PlaneGeometry(400, 1.6),
    toon('#8a8f9a', '#5c616c'),
    [0, RG, 0.4],
    0
  );
  road.rotation.x = -Math.PI / 2;
}
const poplars = [];
for (let i = 0; i < 14; i++) {
  const p = new THREE.Group();
  rd.add(p);
  add(
    p,
    new THREE.ConeGeometry(0.42, 3.4, 14),
    toon('#4f9a4a', '#2c6a30', { glow: '#6fbf62' }),
    [0, 2.1, 0],
    6
  );
  add(
    p,
    new THREE.CylinderGeometry(0.07, 0.09, 0.7, 8),
    toon('#8a5a36', '#5a3820'),
    [0, 0.35, 0],
    3
  );
  p.position.set(0, RG, -4.2);
  p.scale.setScalar(0.85);
  poplars.push(p);
}
const farm = new THREE.Group();
rd.add(farm);
box(
  farm,
  2.6,
  1.4,
  1.6,
  toon('#f2ece0', '#c8bea8', { glow: '#ffffff' }),
  [0, RG + 0.7, 0],
  6
);
const fr = add(
  farm,
  new THREE.ConeGeometry(2.0, 1.0, 4),
  toon('#c9563e', '#8e3424'),
  [0, RG + 1.9, 0],
  5
);
fr.rotation.y = Math.PI / 4;
farm.scale.set(1, 1, 1);
const greyClouds = [];
for (let i = 0; i < 6; i++) {
  const gp = new THREE.Group();
  rd.add(gp);
  for (let j = 0; j < 4; j++)
    ellipsoid(
      gp,
      toon('#e4e9ef', '#aeb8c6', { glow: '#f4f6f9' }),
      [j * 1.0 - 1.4, (j % 2) * 0.3, 0],
      [1.0, 0.6 + (j % 2) * 0.2, 0.5],
      6
    );
  greyClouds.push({ gp, x: -12 + i * 5, y: 3.6 + hash(i, 81) * 1.4 });
}
const bike = new THREE.Group();
rd.add(bike);
const wheelM = toon('#2a2a33', '#16161e'),
  frameM = toon('#21b8a6', '#147a6e', { glow: '#5ad8c8' }),
  hood = toon('#ffd400', '#d09a00', { glow: '#fff08a' }),
  jeans = toon('#3a4472', '#232a52'),
  skinM = toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 });
const wheels = [-0.72, 0.72].map((x) => {
  const w = new THREE.Group();
  bike.add(w);
  w.position.set(x, 0.45, 0);
  add(w, new THREE.TorusGeometry(0.42, 0.045, 10, 40), wheelM, [0, 0, 0], 4);
  for (let i = 0; i < 4; i++)
    box(
      w,
      0.8,
      0.015,
      0.015,
      toon('#c8ccd4', '#8a8f9a'),
      [0, 0, 0],
      0
    ).rotation.z = (i * Math.PI) / 4;
  return w;
});
add(
  bike,
  tube(
    [V(-0.72, 0.45, 0), V(-0.1, 0.45, 0), V(0.55, 1.05, 0), V(0.72, 0.45, 0)],
    0.04,
    12
  ),
  frameM,
  null,
  4
);
add(
  bike,
  tube([V(-0.72, 0.45, 0), V(-0.3, 1.05, 0), V(0.55, 1.05, 0)], 0.04, 10),
  frameM,
  null,
  4
);
add(
  bike,
  tube([V(-0.1, 0.45, 0), V(-0.32, 1.12, 0)], 0.04, 6),
  frameM,
  null,
  4
);
box(bike, 0.3, 0.06, 0.14, toon('#2a2a33', '#16161e'), [-0.33, 1.16, 0], 3);
add(
  bike,
  tube([V(0.55, 1.05, 0), V(0.6, 1.3, 0), V(0.75, 1.32, 0)], 0.035, 6),
  toon('#c8ccd4', '#8a8f9a'),
  null,
  3
);
const rider = new THREE.Group();
bike.add(rider);
rider.position.set(-0.32, 1.2, 0);
const torso = new THREE.Group();
rider.add(torso);
ellipsoid(torso, hood, [0, 0.38, 0], [0.24, 0.42, 0.2], 6);
box(
  torso,
  0.32,
  0.4,
  0.22,
  toon('#ff5059', '#c42a3a'),
  [-0.12, 0.42, 0],
  4
).rotation.z = 0.1;
const head = new THREE.Group();
torso.add(head);
head.position.set(0, 0.92, 0);
ellipsoid(head, skinM, [0, 0, 0], [0.17, 0.18, 0.17], 6);
ellipsoid(head, hood, [-0.05, 0.04, 0], [0.21, 0.22, 0.2], 6);
for (const z of [-0.07, 0.07])
  ellipsoid(
    head,
    toon('#1e2238', '#10121e'),
    [0.15, 0.03, z],
    [0.02, 0.03, 0.02],
    3
  );
const strings = [-0.06, 0.06].map((z) =>
  add(
    head,
    tube([V(0.1, -0.12, z), V(-0.1, -0.16, z), V(-0.3, -0.12, z)], 0.012, 6),
    toon('#ffffff', '#c8d2dc'),
    null,
    2
  )
);
const arm = add(
  rider,
  tube([V(0.56, 0.27, 0.13), V(0.85, 0.3, 0.14), V(1.07, 0.12, 0.13)], 0.06, 8),
  hood,
  null,
  4
);
const legs = [0, 1].map((s) => {
  const l = new THREE.Group();
  rider.add(l);
  return l;
});
let ridePx = [W / 2, H / 2],
  heroPx = [W / 2, H / 2];
function legPose(l, ang, z) {
  while (l.children.length) l.remove(l.children[0]);
  const hip = V(0, 0.08, z),
    ped = V(0.22 + Math.cos(ang) * 0.18, -0.75 + Math.sin(ang) * 0.18, z),
    knee = V((hip.x + ped.x) / 2 + 0.2, (hip.y + ped.y) / 2 + 0.12, z);
  add(l, tube([hip, knee, ped], 0.07, 8), jeans, null, 4);
  ellipsoid(
    l,
    toon('#f4f4f4', '#b8bec8'),
    [ped.x + 0.06, ped.y - 0.03, z],
    [0.1, 0.05, 0.06],
    3
  );
}
function r8shot(t) {
  const sky = t >= R8.home && t < R8.end - 0.0001 && t < R8.card + 2.4;
  if (t >= R8.home) {
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - R8.click,
      rise = smooth(R8.home, R8.click, t);
    setSky({
      a: k < 0 ? POP - 0.6 : t - R8.click + POP,
      k,
      dy: -4.4 + rise * 4.2 + (k < 0 ? 0 : 0),
    });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
    heroPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
    cam.position.set(sh, 0.12 + sh, 9.6);
    cam.lookAt(sh, sh, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.5, 0.7, 0.55).normalize();
  RES.set(W, H);
  const backWay = t >= R8.back,
    dir = backWay ? -1 : 1,
    ride = t * 0.9,
    pump = t * 5.2;
  poplars.forEach((p, i) => {
    p.position.x = ((((i * 2.6 - ride * dir) % 36.4) + 36.4) % 36.4) - 18.2;
    p.rotation.z = -dir * (0.08 + 0.04 * Math.sin(t * 6 + i));
  });
  farm.position.set(((((7 - ride * dir * 0.6) % 40) + 40) % 40) - 20, 0, -5.5);
  greyClouds.forEach((c, i) =>
    c.gp.position.set(((((c.x - t * 1.6 * dir) % 30) + 30) % 30) - 15, c.y, -12)
  );
  bike.position.set(0, RG, 0.4);
  bike.rotation.y = backWay ? Math.PI : 0;
  bike.rotation.z = Math.sin(t * 9) * 0.02;
  wheels.forEach((w) => (w.rotation.z = -t * 3));
  torso.rotation.z = -1.05 + Math.sin(pump) * 0.04;
  head.rotation.z = 0.7;
  legPose(legs[0], pump, 0.1);
  legPose(legs[1], pump + Math.PI, -0.1);
  strings.forEach((s, i) => (s.rotation.y = Math.sin(t * 30 + i) * 0.3));
  rCam.position.set(0, 0.8, 9);
  rCam.lookAt(0, 0.2, 0);
  rCam.updateMatrixWorld();
  const p = new THREE.Vector3(0, RG + 2.0, 0.4).project(rCam);
  ridePx = [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
  return [rd, rCam];
}
function wind(t, dir) {
  g.save();
  g.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const q = (t * (1.4 + hash(i, 1)) + hash(i, 2)) % 1,
      y = 650 + hash(i, 3) * 1150,
      x = dir > 0 ? W + 100 - q * (W + 300) : -100 + q * (W + 300);
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dir * 110, y - 30);
    g.stroke();
  }
  g.restore();
}
function flyer(t, start, kind, dir) {
  const k = t - start;
  if (k < 0 || k > 1.6) return;
  const x = dir > 0 ? W + 150 - k * 900 : -150 + k * 900,
    y = 900 + Math.sin(k * 5) * 80 - k * 120;
  g.save();
  g.translate(x, y);
  g.rotate(k * 8 * -dir);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  if (kind === 'bin') {
    g.fillStyle = '#21b8a6';
    g.beginPath();
    g.roundRect(-55, -70, 110, 140, 10);
    g.fill();
    g.stroke();
    g.fillStyle = '#147a6e';
    g.beginPath();
    g.roundRect(-65, -88, 130, 26, 8);
    g.fill();
    g.stroke();
  } else if (kind === 'umbrella') {
    g.fillStyle = '#ff5059';
    g.beginPath();
    g.moveTo(-90, 0);
    g.quadraticCurveTo(0, 90, 90, 0);
    g.lineTo(60, -10);
    g.lineTo(30, 6);
    g.lineTo(0, -10);
    g.lineTo(-30, 6);
    g.lineTo(-60, -10);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(0, 40);
    g.lineTo(0, -90);
    g.quadraticCurveTo(0, -110, -20, -110);
    g.stroke();
  } else {
    g.fillStyle = '#e0a040';
    g.beginPath();
    g.ellipse(0, 0, 40, 22, 0, 0, 7);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-40, 0);
    g.lineTo(40, 0);
    g.stroke();
  }
  g.restore();
}
function cursor2d(x, y, press) {
  g.save();
  g.translate(x, y);
  const sc = press ? 0.8 : 1;
  g.scale(1.6 * sc, 1.6 * sc);
  g.lineJoin = 'round';
  g.beginPath();
  [
    [0, 0],
    [0, 70],
    [18, 55],
    [30, 82],
    [45, 76],
    [33, 50],
    [56, 48],
  ].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q));
  g.closePath();
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.stroke();
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function r8words(t) {
  if (t < R8.home) {
    const dir = t < R8.back ? 1 : -1;
    wind(t, dir);
    if (t < R8.back) {
      flyer(t, -0.4, 'bin', 1);
      flyer(t, 1.1, 'leaf', 1);
      flyer(t, 2.2, 'umbrella', 1);
    } else {
      flyer(t, R8.back + 0.6, 'leaf', -1);
      flyer(t, R8.back + 1.5, 'bin', -1);
      flyer(t, R8.back + 2.3, 'leaf', -1);
    }
    if (t > R8.back - 0.15 && t < R8.back + 0.2) {
      g.save();
      g.globalAlpha = 1 - Math.abs(t - R8.back) / 0.2;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    if (t < R8.back) {
      pair(t, 'MONDAY, 8 AM EXAM.', -1, 'HEADWIND.', -1);
      pill('Flanders, January', 1780, spring(t - 0.8), '#ffffff', NAVY, 44);
    } else
      pair(
        t,
        'EXAM DONE. WAY HOME.',
        R8.back + 0.05,
        'HEADWIND. AGAIN.',
        R8.back + 0.8
      );
    const sw = (t * 7) % 1;
    g.save();
    g.globalAlpha = 1 - sw;
    g.fillStyle = '#7fd0f0';
    g.strokeStyle = NAVY;
    g.lineWidth = 5;
    const [x, y] = ridePx;
    g.beginPath();
    g.arc(
      x + (t < R8.back ? 1 : -1) * (40 + sw * 70),
      y - 150 - sw * 40,
      12,
      0,
      7
    );
    g.fill();
    g.stroke();
    g.restore();
  } else if (t < R8.card) {
    const k = t - R8.click;
    pair(
      t,
      'MEANWHILE, A BALLOON:',
      R8.home + 0.1,
      k < 0 ? 'NO WIND AT ALL.' : 'REVENGE.',
      k < 0 ? R8.home + 0.5 : R8.click + 0.05
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.15, k),
        [x, y] = heroPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = heroPx;
      g.save();
      g.lineJoin = 'round';
      g.strokeStyle = NAVY;
      g.lineWidth = 12;
      star(x, y, 520 * e, 300 * e, 15, 0.1);
      g.fillStyle = '#ffd400';
      g.fill();
      g.stroke();
      star(x, y, 350 * e, 200 * e, 13, 0.3);
      g.fillStyle = '#fff';
      g.fill();
      g.restore();
    }
  } else {
    pair(t, 'POP-A-LOON.', R8.card + 0.05, 'ZERO HEADWIND.', R8.card + 0.3);
    pill(
      'Free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - R8.card - 0.4),
      '#ffd400',
      NAVY,
      40
    );
  }
}
function r8sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  air(0, R8.home, 200, 700, 0.14, 2.5);
  for (let i = 0; i < 26; i++)
    tone(180, i * 0.24, 0.08, 0.025, 'triangle', 150);
  [
    [-0.4, 300],
    [1.1, 900],
    [2.2, 600],
    [R8.back + 0.6, 900],
    [R8.back + 1.5, 300],
    [R8.back + 2.3, 900],
  ].forEach(([at, f]) => {
    if (at > 0) tone(f, at + 0.3, 0.3, 0.05, 'triangle', f * 0.5);
  });
  tone(500, R8.back, 0.15, 0.08, 'triangle', 900);
  tone(300, R8.back + 0.85, 0.5, 0.06, 'triangle', 200);
  air(R8.home, 1.6, 600, 3500, 0.12, 1.2);
  tone(400, R8.home + 0.1, 1.5, 0.05, 'sine', 1600);
  tone(1800, R8.click - 0.03, 0.02, 0.2, 'square', 900);
  play(R8.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) => pluck(f, R8.card + i * 0.1, 0.09));
}
const FILM = { shot: r8shot, words: r8words, sound: r8sound };
