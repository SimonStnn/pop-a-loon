/* Film H8: A Brussels professor flew a sealed ball into the stratosphere (Piccard, 27 May 1931). LENGTH: 22 */
const H8 = {
  rew: 2.2,
  lab: 2.8,
  ball: 6.2,
  up: 9.4,
  high: 12.4,
  land: 15.2,
  sky: 17.6,
  click: 19.0,
  card: 20.0,
  home: 20.6,
  end: 22,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const pS = new THREE.Scene(),
  pCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 400);
const PG = -2.6,
  TOP = 70;
const SKY = [
    new THREE.Color('#a9d4f2'),
    new THREE.Color('#4a78c8'),
    new THREE.Color('#141a40'),
  ],
  DUSK = new THREE.Color('#f59a62');
const field = new THREE.Group();
pS.add(field);
{
  const grass = add(
    field,
    new THREE.PlaneGeometry(300, 300),
    toon('#7cc865', '#4f9a44'),
    [0, PG, 0],
    0
  );
  grass.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 7; i++)
    ellipsoid(
      field,
      toon('#66b356', '#3f8a38', { glow: '#8ad874' }),
      [-18 + i * 6, PG, -24 - hash(i, 3) * 6],
      [5, 2 + hash(i, 4) * 1.5, 3],
      6
    );
  const shed = toon('#d9c7a6', '#a8946e', { glow: '#efe0c2' });
  box(field, 3.2, 2.0, 1.6, shed, [-3.6, PG + 1, -5], 6);
  add(
    field,
    new THREE.ConeGeometry(2.4, 1.1, 4),
    toon('#c96a4a', '#8e4430'),
    [-3.6, PG + 2.55, -5],
    6
  ).rotation.y = Math.PI / 4;
}
const ice = new THREE.Group();
pS.add(ice);
{
  const snow = toon('#f4f8ff', '#b9cfe8', { glow: '#ffffff' }),
    rock = toon('#8a93a8', '#5d6478');
  const pl = add(ice, new THREE.PlaneGeometry(300, 300), snow, [0, PG, 0], 0);
  pl.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 7; i++) {
    const x = -16 + i * 5.5,
      h = 5 + hash(i, 7) * 5,
      z = -16 - hash(i, 8) * 8;
    add(
      ice,
      new THREE.ConeGeometry(3.4 + hash(i, 9), h, 5),
      rock,
      [x, PG + h / 2, z],
      6
    );
    add(
      ice,
      new THREE.ConeGeometry(1.6 + hash(i, 9) * 0.5, h * 0.45, 5),
      snow,
      [x, PG + h * 0.78, z + 0.3],
      5
    );
  }
}
const pClouds = new THREE.Group();
pS.add(pClouds);
for (let i = 0; i < 26; i++) {
  const c = new THREE.Group(),
    y = 4 + i * 2.6,
    x = (hash(i, 11) - 0.5) * 12,
    z = -2 - hash(i, 12) * 7,
    m = toon('#ffffff', '#c9def0', { glow: '#ffffff' });
  for (let j = 0; j < 4; j++)
    ellipsoid(
      c,
      m,
      [j * 0.9 - 1.3, Math.sin(j * 2) * 0.2, 0],
      [0.9 + hash(i, j) * 0.4, 0.6, 0.6],
      5
    );
  c.position.set(x, y, z);
  c.userData.y = y;
  pClouds.add(c);
}
const rig = new THREE.Group();
pS.add(rig);
const env = new THREE.Group();
rig.add(env);
const envMat = toon('#fff4dc', '#d8c39a', { glow: '#ffffff', cut: -0.1 });
const envBody = ellipsoid(env, envMat, [0, 0, 0], [1, 1, 1], 10);
const ropes = [];
for (let i = 0; i < 6; i++) {
  const r = add(
    rig,
    new THREE.CylinderGeometry(0.018, 0.018, 1, 5),
    toon('#5a5f78', '#3a3e52'),
    [0, 0, 0],
    0
  );
  ropes.push([r, (i / 6) * Math.PI * 2]);
}
const pod = new THREE.Group();
rig.add(pod);
{
  const alu = toon('#d6dde8', '#8a96aa', { glow: '#ffffff', cut: -0.05 });
  ellipsoid(pod, alu, [0, 0, 0], [0.62, 0.62, 0.62], 8);
  add(
    pod,
    new THREE.TorusGeometry(0.62, 0.035, 8, 40),
    toon('#8a96aa', '#5d6478'),
    [0, 0, 0],
    4
  ).rotation.x = Math.PI / 2;
  ellipsoid(
    pod,
    toon('#9fd6ff', '#5aa0d8', { glow: '#e8f6ff' }),
    [0.24, 0.1, 0.55],
    [0.13, 0.13, 0.06],
    4
  );
  ellipsoid(
    pod,
    toon('#9fd6ff', '#5aa0d8', { glow: '#e8f6ff' }),
    [-0.24, 0.1, 0.55],
    [0.13, 0.13, 0.06],
    4
  );
}
const hatch = add(
  pod,
  new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24),
  toon('#8a96aa', '#5d6478'),
  [0, 0.62, 0],
  4
);
const prof = new THREE.Group();
pS.add(prof);
{
  const suit = toon('#3a4472', '#232a52', { glow: '#55609a' }),
    skin = toon('#ffcfa3', '#eba678', { glow: '#ffdcb8' }),
    hair = toon('#f2f2f2', '#c4c4cc');
  for (const s of [-1, 1])
    box(prof, 0.12, 0.9, 0.12, suit, [s * 0.1, 0.45, 0], 4);
  ellipsoid(prof, suit, [0, 1.35, 0], [0.24, 0.55, 0.2], 6);
  prof.userData.arm = add(
    prof,
    tube([V(0.2, 1.7, 0), V(0.42, 1.45, 0.05), V(0.5, 1.2, 0.1)], 0.055, 8),
    suit,
    null,
    4
  );
  add(
    prof,
    tube([V(-0.2, 1.7, 0), V(-0.3, 1.35, 0.03), V(-0.3, 1.0, 0.05)], 0.055, 8),
    suit,
    null,
    4
  );
  ellipsoid(prof, skin, [0, 2.12, 0.02], [0.17, 0.22, 0.17], 6);
  for (const s of [-1, 1]) {
    ellipsoid(prof, hair, [s * 0.17, 2.2, -0.02], [0.08, 0.1, 0.1], 4);
    add(
      prof,
      new THREE.TorusGeometry(0.055, 0.012, 6, 16),
      toon('#1e2238', '#10121e'),
      [s * 0.07, 2.14, 0.17],
      0
    );
  }
  ellipsoid(
    prof,
    toon('#1e2238', '#10121e'),
    [0, 2.0, 0.17],
    [0.05, 0.015, 0.01],
    0
  );
}
function h8u(t) {
  return t >= H8.home ? t - H8.end : t;
}
let alt = 0,
  podPx = [W / 2, H / 2];
function setRig(y, fill, sway, sag = 1) {
  rig.position.set(Math.sin(y * 0.3) * 0.4 * sway, y, 0);
  const sx = (0.55 + 1.35 * fill) * (0.6 + 0.4 * sag),
    sy = (2.1 - 0.2 * fill) * sag;
  envBody.scale.set(sx, sy, sx);
  env.position.y = 3.0 + sy - 0.4 * (1 - fill);
  const ring = 0.4 + 0.5 * fill;
  ropes.forEach(([r, a]) => {
    const top = V(
        Math.cos(a) * ring * sx * 0.6,
        env.position.y - sy * 0.82,
        Math.sin(a) * ring * sx * 0.6
      ),
      bot = V(Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3),
      mid = top.clone().add(bot).multiplyScalar(0.5);
    r.position.copy(mid);
    r.scale.y = top.distanceTo(bot);
    r.lookAt(top.clone());
    r.rotateX(Math.PI / 2);
  });
  rig.rotation.z = Math.sin(y * 0.5) * 0.04 * sway;
}
function h8shot(t) {
  if (t >= H8.sky && t < H8.home) {
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - H8.click;
    setSky({
      a: k < 0 ? POP - 0.6 - (H8.click - t) * 0.2 : t - H8.click + POP,
      k,
      dy: -2.6 * (1 - smooth(H8.sky, H8.sky + 1.1, t)),
    });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
    podPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
    cam.position.set(sh, 0.12 + sh, 9.6);
    cam.lookAt(sh, sh, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.6, 0.7, 0.45).normalize();
  RES.set(W, H);
  const u = h8u(t);
  let sag = 1,
    y = PG + 0.62,
    fill = 0.25,
    sky = 0,
    camZ = 15,
    camDy = 3.2,
    landed = false;
  if (u < H8.rew) {
    y = 52 + (u + 1.4) * 5;
    fill = 1;
    sky = 0.85 + (u + 1.4) * 0.03;
    camZ = 24;
    camDy = 4.6;
  } else if (u < H8.ball) {
    camZ = 11;
    camDy = 1.6;
    fill = 0.2;
  } else if (u < H8.up) {
    const q = smooth(H8.ball, H8.ball + 1.2, u);
    camZ = 11 - q * 4.5;
    camDy = 1.6 - q * 1.4;
    fill = 0.2;
  } else if (u < H8.high) {
    const q = smooth(H8.up + 0.4, H8.high, u);
    y = PG + 0.62 + q * q * 28;
    fill = 0.25 + 0.45 * q;
    sky = q * 0.5;
    camZ = 24;
    camDy = 4.6;
  } else if (u < H8.land) {
    const q = smooth(H8.high, H8.land - 0.3, u);
    y = 26 + q * 34;
    fill = 0.7 + 0.3 * smooth(0, 0.5, q);
    sky = 0.5 + q * 0.5;
    camZ = 24;
    camDy = 4.6;
  } else {
    const q = smooth(H8.land, H8.land + 1.3, u);
    y =
      PG +
      0.62 +
      (1 - q) * 9 +
      (q >= 1 ? 0 : 0) +
      (u > H8.land + 1.3
        ? Math.abs(Math.sin((u - H8.land - 1.3) * 8)) *
          0.3 *
          Math.exp(-(u - H8.land - 1.3) * 4)
        : 0);
    fill = 0.9;
    sag = 1 - 0.8 * smooth(H8.land + 1.2, H8.land + 2.3, u);
    camZ = 20;
    camDy = 3.6;
    landed = true;
  }
  alt = y;
  setRig(y, fill, u >= H8.up && u < H8.land ? 1 : 0.3, sag);
  const onIce = landed,
    onGround = !landed && u >= H8.rew && u < H8.up + 1.6;
  field.visible = !onIce && y < 40;
  ice.visible = onIce;
  pClouds.visible = !onGround || u > H8.up;
  env.visible = !(u >= H8.rew && u < H8.up) || u > H8.up - 0.6;
  if (u >= H8.rew && u < H8.up) {
    envBody.scale.set(2.2, 0.3, 1.6);
    env.position.y = -2.4 + 0.15;
    rig.position.y = PG + 0.62;
    env.visible = true;
    ropes.forEach(([r]) => (r.visible = false));
  } else ropes.forEach(([r]) => (r.visible = true));
  if (u >= H8.rew && u < H8.up) {
    env.position.set(3.2, -1.9, -1.2);
  } else (env.position.x = 0), (env.position.z = 0);
  if (landed) {
    const s = smooth(H8.land + 1.2, H8.land + 2.3, u);
    env.position.x = s * 2.6;
    env.position.y = THREE.MathUtils.lerp(env.position.y, -0.5, s);
    env.rotation.z = -s * 0.3;
    ropes.forEach(([r]) => (r.visible = s < 0.3));
  } else env.rotation.z = 0;
  prof.visible = u >= H8.rew && u < H8.ball + 1.9;
  const walk = u < H8.lab + 1 ? 1 - smooth(H8.rew, H8.lab + 1, u) : 0,
    climb = smooth(H8.ball + 1.2, H8.ball + 1.9, u);
  prof.position.set(
    -0.95 - walk * 3 + climb * 0.95,
    PG + Math.abs(Math.sin(u * 9)) * 0.06 * (walk > 0 ? 1 : 0) + climb * 1.1,
    0.4
  );
  prof.scale.setScalar(1 - climb * 0.5);
  prof.rotation.y = 0.5 - climb * 0.5;
  prof.userData.arm.rotation.z =
    u > H8.lab + 0.8 && u < H8.ball ? Math.sin(u * 6) * 0.35 + 0.2 : 0;
  {
    const open = u >= H8.rew && u < H8.ball + 2.2;
    hatch.position.set(open ? 0.3 : 0, open ? 0.66 : 0.62, 0);
    hatch.rotation.z = open ? -1.3 : 0;
  }
  let col =
    sky < 0.5
      ? SKY[0].clone().lerp(SKY[1], sky * 2)
      : SKY[1].clone().lerp(SKY[2], (sky - 0.5) * 2);
  if (landed) col = DUSK.clone();
  pS.background = col;
  pClouds.children.forEach((c, i) => {
    c.position.x = (hash(i, 11) - 0.5) * 12 + Math.sin(t * 0.2 + i) * 0.5;
  });
  const cy = y + camDy;
  pCam.position.set(u >= H8.rew && u < H8.up ? 0.1 : 0.3, cy + 0.6, camZ);
  pCam.lookAt(0, cy, 0);
  pCam.updateMatrixWorld();
  const m = new THREE.Vector3(rig.position.x, y, 0).project(pCam);
  podPx = [((m.x + 1) / 2) * W, ((1 - m.y) / 2) * H];
  return [pS, pCam];
}
function altimeter(t, km, a) {
  if (a <= 0.01) return;
  g.save();
  g.globalAlpha = a;
  g.translate(W / 2, 1810);
  g.lineJoin = 'round';
  g.fillStyle = '#1e2238';
  g.strokeStyle = '#ffffff';
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(-250, -70, 500, 140, 30);
  g.fill();
  g.stroke();
  g.fillStyle = '#7dffb0';
  g.font = '64px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(`${km.toFixed(1)} KM`, 0, 4);
  g.restore();
}
function rays(t, a) {
  if (a <= 0.01) return;
  g.save();
  g.globalAlpha = a;
  g.strokeStyle = '#ffd400';
  g.lineWidth = 10;
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 5; i++) {
    const q = (t * 1.3 + i * 0.37) % 1,
      x0 = 140 + i * 200 + hash(i, 4) * 60,
      y0 = -40 + q * 900;
    g.globalAlpha = a * Math.sin(q * Math.PI);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x0 + 40, y0 + 70);
    g.lineTo(x0 - 10, y0 + 110);
    g.lineTo(x0 + 30, y0 + 190);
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
function kmAt(u) {
  if (u < H8.rew) return 15.4 + (u + 1.4) * 0.11;
  if (u < H8.high) return 0;
  return Math.min(15.8, smooth(H8.up + 0.4, H8.land - 0.3, u) * 15.8);
}
function h8words(t) {
  const u = h8u(t);
  if (u < H8.rew) {
    pair(t, 'A BRUSSELS PROFESSOR', -1, 'FLEW 15 KM UP. IN 1931.', -1);
    altimeter(t, kmAt(u), 1);
  } else if (u < H8.lab) {
    const k = (u - H8.rew) / (H8.lab - H8.rew);
    g.save();
    g.fillStyle = `rgba(30,40,90,${0.35 * Math.sin(k * Math.PI)})`;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = Math.sin(k * Math.PI);
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.strokeStyle = NAVY;
    g.fillStyle = '#fff';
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
  } else if (u < H8.ball) {
    rays(t, smooth(H8.lab + 0.6, H8.lab + 1.2, u));
    pair(
      t,
      'HE WANTED TO CATCH',
      H8.lab + 0.05,
      'RAYS FROM SPACE.',
      H8.lab + 0.45
    );
    pill(
      'Physics professor in Brussels',
      1780,
      spring(u - H8.lab - 1.4),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < H8.up) {
    const late = u > H8.ball + 1.6;
    pair(
      t,
      late ? 'SO HE BUILT' : 'BUT UP THERE,',
      late ? H8.ball + 1.65 : H8.ball + 0.05,
      late ? 'A SEALED BALL.' : "YOU CAN'T BREATHE.",
      late ? H8.ball + 2.0 : H8.ball + 0.45
    );
    pill(
      'Paid for by the Belgian FNRS',
      1780,
      spring(u - H8.ball - 2.4),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < H8.high) {
    pair(
      t,
      'THE BALLOON STARTED LIMP',
      H8.up + 0.05,
      'AND SWELLED AS IT ROSE.',
      H8.up + 1.3
    );
    altimeter(t, kmAt(u), smooth(H8.up + 0.3, H8.up + 0.6, u));
  } else if (u < H8.land) {
    pair(
      t,
      'ABOUT 15.8 KM UP.',
      H8.high + 0.05,
      'HIGHER THAN ANYONE BEFORE.',
      H8.high + 0.5
    );
    altimeter(t, kmAt(u), 1);
  } else if (u < H8.sky) {
    pair(
      t,
      'THEY CAME DOWN ON',
      H8.land + 0.05,
      'A GLACIER IN AUSTRIA.',
      H8.land + 0.5
    );
    pill(
      'About 17 hours after take-off',
      1780,
      spring(u - H8.land - 1.4),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - H8.click;
    pair(
      t,
      k < 0 ? 'OUR BALLOONS' : 'ONE CLICK.',
      k < 0 ? H8.sky + 0.1 : H8.click + 0.05,
      k < 0 ? "DON'T GET THAT FAR." : 'NO GLACIER NEEDED.',
      k < 0 ? H8.sky + 0.5 : H8.click + 0.3
    );
    if (k > -1.3 && k < 0.5) {
      const uu = smooth(-1.3, -0.2, k),
        [x, y] = podPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = podPx;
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
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - H8.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > H8.home - 0.25 && t < H8.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H8.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h8sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  air(0, H8.rew, 300, 900, 0.08, 1.5);
  for (let i = 0; i < 6; i++)
    tone(1200 + i * 80, 0.2 + i * 0.3, 0.05, 0.04, 'square', 1200 + i * 80);
  air(H8.rew, H8.lab - H8.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, H8.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 8; i++)
    tone(
      1800 + 600 * hash(i, 3),
      H8.lab + 0.8 + i * 0.32,
      0.05,
      0.04,
      'triangle',
      2400
    );
  air(H8.ball + 0.2, 0.6, 1200, 400, 0.08, 1);
  tone(140, H8.ball + 2.2, 0.15, 0.2, 'sine', 80);
  tone(900, H8.ball + 2.25, 0.05, 0.08, 'square', 700);
  air(H8.up + 0.3, H8.land - H8.up - 0.3, 250, 1400, 0.07, 1.4);
  for (let i = 0; i < 16; i++)
    tone(
      500 + i * 40,
      H8.up + 0.5 + i * 0.35,
      0.05,
      0.03,
      'square',
      500 + i * 40
    );
  tone(90, H8.land + 1.3, 0.3, 0.3, 'sine', 45);
  air(H8.land + 1.3, 0.4, 900, 200, 0.18, 0.8);
  [392, 494, 587, 784].forEach((f, i) =>
    pluck(f, H8.land + 1.6 + i * 0.12, 0.09)
  );
  air(H8.sky, 1.1, 500, 2200, 0.12, 1.4);
  tone(1800, H8.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H8.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, H8.click + 0.4 + i * 0.1, 0.09)
  );
  air(H8.home + 0.6, H8.end - H8.home - 0.6, 300, 900, 0.06, 1);
}
const FILM = { shot: h8shot, words: h8words, sound: h8sound };
