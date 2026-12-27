/* Film H3: They thought it was a monster (first hydrogen balloon, Gonesse, 27 August 1783). LENGTH: 20 */
const H3 = {
  rew: 2.2,
  paris: 2.8,
  drift: 6.4,
  village: 9.6,
  attack: 12.4,
  sky: 15.6,
  click: 17.0,
  card: 18.0,
  home: 18.6,
  end: 20,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const mS = new THREE.Scene(),
  mCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 300),
  MG = -2.6;
{
  const grass = add(
    mS,
    new THREE.PlaneGeometry(300, 300),
    toon('#7cc865', '#4f9a44'),
    [0, MG, 0],
    0
  );
  grass.rotation.x = -Math.PI / 2;
}
const hillsM = new THREE.Group();
mS.add(hillsM);
for (let i = 0; i < 7; i++)
  ellipsoid(
    hillsM,
    toon('#66b356', '#3f8a38', { glow: '#8ad874' }),
    [-18 + i * 6, MG, -26 - hash(i, 3) * 6],
    [5, 2 + hash(i, 4) * 1.5, 3],
    6
  );
function house(parent, x, z, w, h, wall, roof) {
  box(
    parent,
    w,
    h,
    1.4,
    toon(wall, wall, { cut: -0.2 }),
    [x, MG + h / 2, z],
    6
  );
  const r = add(
    parent,
    new THREE.ConeGeometry(w * 0.78, 1.0, 4),
    toon(roof, roof),
    [x, MG + h + 0.5, z],
    6
  );
  r.rotation.y = Math.PI / 4;
  r.scale.z = 0.7;
  box(
    parent,
    0.34,
    0.5,
    0.05,
    toon('#3a4472', '#232a52'),
    [x - w * 0.22, MG + h * 0.6, z + 0.72],
    3
  );
  box(
    parent,
    0.34,
    0.5,
    0.05,
    toon('#3a4472', '#232a52'),
    [x + w * 0.22, MG + h * 0.6, z + 0.72],
    3
  );
}
const paris = new THREE.Group();
mS.add(paris);
for (let i = 0; i < 9; i++)
  house(
    paris,
    -8 + i * 2,
    -4 - (i % 2) * 1.5,
    1.8,
    3 + hash(i, 5) * 1.6,
    '#e8dcc8',
    '#6f7fa0'
  );
const crowd = new THREE.Group();
paris.add(crowd);
crowd.visible = false;
{
  const cols = [
    '#ff5059',
    '#21b8a6',
    '#7f6bd0',
    '#ffd400',
    '#3a4472',
    '#ff7f86',
  ];
  for (let i = 0; i < 22; i++) {
    const x = -4.2 + (i % 11) * 0.8 + hash(i, 6) * 0.2,
      z = -1.6 - Math.floor(i / 11) * 0.6;
    ellipsoid(
      crowd,
      toon(cols[i % 6], cols[i % 6], { cut: 0 }),
      [x, MG + 0.3, z],
      [0.2, 0.3, 0.2],
      4
    );
    ellipsoid(
      crowd,
      toon('#ffcfa3', '#eba678'),
      [x, MG + 0.72, z],
      [0.14, 0.15, 0.14],
      4
    );
  }
}
const village = new THREE.Group();
mS.add(village);
house(village, -5.5, -6, 2.2, 1.8, '#f2e6cc', '#c96a4a');
house(village, 5.2, -7, 2.4, 2.0, '#efe2c4', '#b85a3a');
const church = add(
  village,
  new THREE.ConeGeometry(0.6, 2.4, 4),
  toon('#6f7fa0', '#4a5878'),
  [1.8, MG + 4.6, -12],
  6
);
box(
  village,
  1.3,
  3.4,
  1.3,
  toon('#e8dcc8', '#b8ac98'),
  [1.8, MG + 1.7, -12],
  6
);
const globe = new THREE.Group();
mS.add(globe);
const silk = toon('#e8c46a', '#b8903a', { glow: '#fae6a8', cut: -0.1 }),
  band = toon('#c94a3a', '#8e2e24');
const gBody = ellipsoid(globe, silk, [0, 0, 0], [1.3, 1.3, 1.3], 9);
add(
  globe,
  new THREE.TorusGeometry(1.3, 0.05, 8, 60),
  band,
  [0, 0, 0],
  4
).rotation.x = Math.PI / 2;
add(globe, new THREE.TorusGeometry(1.3, 0.05, 8, 60), band, [0, 0, 0], 4);
const neck = add(
  globe,
  new THREE.CylinderGeometry(0.1, 0.18, 0.4, 12),
  silk,
  [0, -1.4, 0],
  4
);
function farmer(x, shirt, flip) {
  const f = new THREE.Group();
  mS.add(f);
  ellipsoid(
    f,
    toon(shirt, shirt, { cut: 0 }),
    [0, 0.55, 0],
    [0.3, 0.5, 0.25],
    6
  );
  ellipsoid(
    f,
    toon('#ffcfa3', '#eba678', { glow: '#ffdcb8' }),
    [0, 1.2, 0.02],
    [0.2, 0.21, 0.2],
    6
  );
  add(
    f,
    new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24),
    toon('#e8c878', '#b8984a', { glow: '#f8e0a0' }),
    [0, 1.36, 0],
    4
  );
  add(
    f,
    new THREE.CylinderGeometry(0.16, 0.19, 0.18, 16),
    toon('#e8c878', '#b8984a'),
    [0, 1.46, 0],
    4
  );
  for (const s of [-1, 1])
    ellipsoid(
      f,
      toon('#1e2238', '#10121e'),
      [s * 0.07, 1.23, 0.19],
      [0.025, 0.04, 0.02],
      3
    );
  const fork = new THREE.Group();
  f.add(fork);
  fork.position.set(0.3 * flip, 0.75, 0.15);
  const wood = toon('#c99a5a', '#8a6236'),
    steel = toon('#c8d0dc', '#8a94a6', { glow: '#ffffff' });
  add(
    fork,
    new THREE.CylinderGeometry(0.035, 0.035, 2.0, 8),
    wood,
    [0, 0, 0],
    3
  ).rotation.z = Math.PI / 2;
  box(fork, 0.05, 0.36, 0.05, steel, [flip * 1.0, 0, 0], 3);
  for (const d of [-0.15, 0, 0.15])
    box(fork, 0.32, 0.035, 0.035, steel, [flip * 1.16, d, 0], 2);
  f.userData = { fork, flip, x };
  f.position.set(x, MG, 0.5);
  return f;
}
const men = [
  farmer(-2.3, '#4a7ac8', 1),
  farmer(2.3, '#c86a3a', -1),
  farmer(-2.7, '#7f6bd0', 1),
  farmer(2.8, '#21b8a6', -1),
];
function h3u(t) {
  return t >= H3.home ? t - H3.end : t;
}
let hitPx = [W / 2, H / 2],
  squash = 0;
function h3shot(t) {
  if (t >= H3.sky && t < H3.home) {
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - H3.click;
    setSky({
      a: k < 0 ? POP - 0.6 - (H3.click - t) * 0.2 : t - H3.click + POP,
      k,
      dy: -2.6 * (1 - smooth(H3.sky, H3.sky + 1.1, t)),
    });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
    hitPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
    cam.position.set(sh, 0.12 + sh, 9.6);
    cam.lookAt(sh, sh, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.6, 0.7, 0.45).normalize();
  RES.set(W, H);
  const u = h3u(t),
    inParis = u >= H3.rew && u < H3.drift,
    inVillage = u < H3.rew || u >= H3.village,
    attacking = u < H3.rew || u >= H3.attack;
  paris.visible = inParis;
  village.visible = inVillage;
  men.forEach((m) => (m.visible = inVillage));
  let gx = 0,
    gy = MG + 1.3,
    cy = MG + 2.2,
    cz = 18;
  squash = 0;
  if (inParis) {
    const q = smooth(H3.paris + 0.3, H3.drift, u);
    gy = MG + 1.3 + q * q * 6;
    cy = MG + 2.6 + q * q * 4.5;
    crowd.children.forEach(
      (c, i) =>
        (c.position.y =
          (i % 2 ? 0 : 0) +
          Math.abs(Math.sin(u * 8 + i)) * 0.08 * (c.geometry ? 1 : 1))
    );
  } else if (!inVillage) {
    const q = (u - H3.drift) / (H3.village - H3.drift);
    gy = MG + 5 + Math.sin(q * 6) * 0.4;
    gx = -1.2 + q * 2.4;
    cy = gy - 1;
    hillsM.position.x = -q * 8;
  } else {
    hillsM.position.x = 0;
    const land = smooth(H3.village, H3.village + 0.9, u);
    if (u >= H3.village && u < H3.attack) {
      gy =
        MG +
        1.3 +
        (1 - land) * 5 +
        Math.abs(Math.sin((u - H3.village) * 7)) *
          0.25 *
          Math.exp(-(u - H3.village - 0.9) * 2) *
          (land >= 1 ? 1 : 0);
    }
    squash =
      u < H3.rew
        ? 0.35 + (u + 1.4) * 0.12
        : smooth(H3.attack + 0.6, H3.sky - 0.2, u) * 0.85;
    cy = MG + 1.9;
    cz = 17;
  }
  gBody.scale.set(
    1.3 * (1 + squash * 0.35),
    1.3 * (1 - squash * 0.75),
    1.3 * (1 + squash * 0.2)
  );
  globe.position.set(
    gx + (squash > 0 ? Math.sin(t * 40) * 0.03 * (1 - squash) : 0),
    gy - squash * 0.95,
    0
  );
  globe.rotation.z =
    Math.sin(t * 1.3) * 0.05 +
    (inVillage && u >= H3.village && u < H3.attack
      ? Math.sin(t * 14) * 0.06 * smooth(H3.village + 1, H3.village + 1.4, u)
      : 0);
  globe.children.slice(1).forEach((m) => m.scale.set(1, 1 - squash * 0.7, 1));
  men.forEach((m, i) => {
    const { fork, flip, x } = m.userData,
      side = Math.sign(x),
      far = Math.abs(x);
    let px = x,
      stab = 0,
      hop = 0;
    if (attacking) {
      const run = u < H3.rew ? 1 : smooth(H3.attack, H3.attack + 0.9, u);
      px = side * (far - run * (far - 1.75 - (i > 1 ? 0.7 : 0)));
      stab =
        run >= 1 || u < H3.rew ? Math.max(0, Math.sin(u * 9 + i * 1.7)) : 0;
      hop =
        Math.abs(Math.sin(u * 12 + i)) *
        0.12 *
        (run < 1 && u >= H3.rew ? 1 : 0);
    } else {
      const look = smooth(H3.village + 1.1, H3.village + 1.6, u);
      hop = look * Math.max(0, Math.sin((u - H3.village - 1.1) * 5 + i)) * 0.2;
      px = x - side * look * 0.15;
    }
    m.position.set(px - stab * 0.25 * side, MG + hop, 0.5 + (i > 1 ? -0.8 : 0));
    m.rotation.y = side > 0 ? -0.7 : 0.7;
    fork.position.x = 0.3 * flip + stab * 0.35 * flip;
    fork.rotation.z = -0.15 * flip + stab * 0.1 * flip;
  });
  mS.background = new THREE.Color(inParis ? '#a9d4f2' : '#9fd0f0');
  mCam.position.set(0, cy + 1.0, cz);
  mCam.lookAt(0, cy, 0);
  mCam.updateMatrixWorld();
  const m = new THREE.Vector3(globe.position.x, globe.position.y, 1.2).project(
    mCam
  );
  hitPx = [((m.x + 1) / 2) * W, ((1 - m.y) / 2) * H];
  return [mS, mCam];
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
function hiss(t, a) {
  if (a <= 0.01) return;
  const [x, y] = hitPx;
  g.save();
  g.strokeStyle = '#ffffff';
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const q = (t * 2.2 + i / 6) % 1,
      an = -Math.PI / 2 + (i - 2.5) * 0.45;
    g.globalAlpha = a * (1 - q);
    g.lineWidth = 16 * (1 - q);
    g.beginPath();
    g.arc(
      x + Math.cos(an) * (150 + q * 260),
      y + Math.sin(an) * (150 + q * 260),
      26 + q * 30,
      0,
      7
    );
    g.stroke();
  }
  g.restore();
}
function shock(t, at) {
  const k = t - at;
  if (k < 0 || k > 1.2) return;
  const [x, y] = hitPx;
  g.save();
  g.globalAlpha = Math.min(1, (1.2 - k) * 3);
  g.fillStyle = '#ffd400';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.lineJoin = 'round';
  g.font = '150px "Lilita One"';
  g.textAlign = 'center';
  for (const [dx, dy, r] of [
    [-330, -40, -0.2],
    [330, -60, 0.2],
  ]) {
    g.save();
    g.translate(x + dx, y + dy - spring(k) * 40);
    g.rotate(r);
    g.strokeText('!', 0, 0);
    g.fillText('!', 0, 0);
    g.restore();
  }
  g.restore();
}
function clock(t, a, mins) {
  if (a <= 0.01) return;
  g.save();
  g.globalAlpha = a;
  g.translate(W / 2, 1640);
  g.lineJoin = 'round';
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  g.arc(0, 0, 90, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffd400';
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + (mins / 60) * Math.PI * 2);
  g.closePath();
  g.fill();
  g.fillStyle = NAVY;
  g.font = '54px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(`${Math.round(mins)} MIN`, 0, 140);
  g.restore();
}
function h3words(t) {
  const u = h3u(t);
  if (u < H3.rew) {
    pair(t, 'THEY THOUGHT IT', -1, 'WAS A MONSTER.', -1);
    hiss(t, 1);
  } else if (u < H3.paris) {
    const k = (u - H3.rew) / (H3.paris - H3.rew);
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
  } else if (u < H3.drift) {
    pair(
      t,
      'PARIS, 1783: THE FIRST',
      H3.paris + 0.05,
      'HYDROGEN BALLOON.',
      H3.paris + 0.45
    );
    pill(
      'Nobody on board',
      1780,
      spring(u - H3.paris - 1.3),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < H3.village) {
    pair(
      t,
      'IT FLEW FOR ABOUT',
      H3.drift + 0.05,
      '45 MINUTES...',
      H3.drift + 0.45
    );
    clock(
      t,
      smooth(H3.drift + 0.3, H3.drift + 0.6, u),
      45 * smooth(H3.drift + 0.4, H3.village - 0.4, u)
    );
  } else if (u < H3.attack) {
    pair(
      t,
      '...AND LANDED NEAR',
      H3.village + 0.05,
      'A VILLAGE.',
      H3.village + 0.4
    );
    shock(t, H3.village + 1.1);
    pill(
      'Gonesse, about 20 km away',
      1780,
      spring(u - H3.village - 1.5),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < H3.sky) {
    pair(t, 'THE VILLAGERS', H3.attack + 0.05, 'ATTACKED IT.', H3.attack + 0.4);
    hiss(t, smooth(H3.attack + 0.8, H3.attack + 1.1, u));
    pill(
      'With pitchforks, reportedly',
      1780,
      spring(u - H3.attack - 1.3),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - H3.click;
    pair(
      t,
      k < 0 ? '244 YEARS LATER,' : 'SAME REFLEX.',
      k < 0 ? H3.sky + 0.1 : H3.click + 0.05,
      k < 0 ? 'A BALLOON SHOWS UP...' : 'NO PITCHFORK NEEDED.',
      k < 0 ? H3.sky + 0.5 : H3.click + 0.3
    );
    if (k > -1.3 && k < 0.5) {
      const uu = smooth(-1.3, -0.2, k),
        [x, y] = hitPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = hitPx;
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
      spring(t - H3.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > H3.home - 0.25 && t < H3.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H3.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h3sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const stab = (at) => {
    tone(160, at, 0.08, 0.12, 'square', 90);
    air(at, 0.12, 2000, 800, 0.08, 1);
  };
  air(0, H3.rew, 5000, 3000, 0.1, 0.5);
  for (let i = 0; i < 6; i++) stab(0.15 + i * 0.35);
  air(H3.rew, H3.paris - H3.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, H3.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  [392, 523, 659, 784].forEach((f, i) => {
    tone(f, H3.paris + 0.2 + i * 0.11, 0.18, 0.06, 'square');
    pluck(f, H3.paris + 0.2 + i * 0.11, 0.06);
  });
  for (let i = 0; i < 10; i++)
    air(H3.paris + 0.8 + i * 0.12, 0.08, 1500, 2500, 0.05, 1);
  for (let i = 0; i < 10; i++)
    tone(1000, H3.drift + 0.5 + i * 0.28, 0.03, 0.05, 'square', 1000);
  air(H3.drift + 0.2, 3, 300, 800, 0.05, 1.4);
  tone(90, H3.village + 0.9, 0.3, 0.3, 'sine', 45);
  tone(700, H3.village + 1.1, 0.12, 0.07, 'triangle', 1100);
  tone(760, H3.village + 1.25, 0.12, 0.07, 'triangle', 1200);
  for (let i = 0; i < 8; i++) stab(H3.attack + 0.9 + i * 0.3);
  air(H3.attack + 0.9, H3.sky - H3.attack - 1.1, 5000, 2500, 0.1, 0.5);
  air(H3.sky, 1.1, 500, 2200, 0.12, 1.4);
  tone(1800, H3.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H3.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, H3.click + 0.4 + i * 0.1, 0.09)
  );
  air(H3.home + 0.6, H3.end - H3.home - 0.6, 5000, 3000, 0.08, 0.5);
  for (let i = 0; i < 3; i++) stab(H3.home + 0.6 + i * 0.35);
}
const FILM = { shot: h3shot, words: h3words, sound: h3sound };
