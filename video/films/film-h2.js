/* Film H2: Charles Goodyear's hot stove. LENGTH: 22 */
const G2 = {
  rew: 2.2,
  melt: 3.0,
  sulfur: 6.0,
  drop: 8.5,
  firm: 11.0,
  debt: 13.5,
  name: 15.6,
  sky: 17.6,
  click: 19.4,
  home: 20.6,
  end: 22,
};
const gKit = new THREE.Scene();
gKit.background = new THREE.Color('#2b2038');
const gCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const gWall = new THREE.Mesh(
  new THREE.PlaneGeometry(16, 16),
  flatMat('#fff', {
    map: canvasTex(1024, 1024, (c) => {
      const l = c.createRadialGradient(560, 600, 20, 560, 600, 720);
      l.addColorStop(0, '#8a4a3a');
      l.addColorStop(0.4, '#4d3446');
      l.addColorStop(1, '#2b2038');
      c.fillStyle = l;
      c.fillRect(0, 0, 1024, 1024);
      c.globalAlpha = 0.1;
      c.fillStyle = '#000';
      for (let y = 0; y < 1024; y += 64)
        for (let x = ((y / 64) % 2) * 60; x < 1024; x += 120)
          c.fillRect(x, y, 112, 56);
    }),
  })
);
gWall.position.set(0, 1.5, -3);
gKit.add(gWall);
box(
  gKit,
  9,
  0.3,
  5.5,
  toon('#b0703e', '#7a4526', { glow: '#d08a50', cut: 0.1 }),
  [0, -1.0, 0.3],
  8
);
const iron = toon('#4a4a5e', '#2a2a3a', { glow: '#6a6a84', cut: 0 });
box(gKit, 1.7, 0.9, 1.2, iron, [0.2, -0.4, -0.1], 7);
box(gKit, 1.8, 0.08, 1.3, iron, [0.2, 0.08, -0.1], 6);
add(
  gKit,
  new THREE.CylinderGeometry(0.16, 0.16, 3.5, 24),
  iron,
  [0.75, 1.8, -0.55],
  6
);
const gDoor = box(
  gKit,
  0.6,
  0.4,
  0.04,
  toon('#2a2a3a', '#1a1a28'),
  [0.2, -0.45, 0.52],
  5
);
const gFire = new THREE.Mesh(
  new THREE.PlaneGeometry(0.5, 0.06),
  flatMat('#ff8a1e')
);
gFire.position.set(0.2, -0.58, 0.55);
gKit.add(gFire);
const gPlate = add(
  gKit,
  new THREE.CylinderGeometry(0.46, 0.46, 0.05, 48),
  iron,
  [0.2, 0.14, 0.05],
  5
);
const gGlow = new THREE.Mesh(
  new THREE.CircleGeometry(0.42, 48),
  flatMat('#ff6a1e', { transparent: true, opacity: 0, depthWrite: false })
);
gGlow.rotation.x = -Math.PI / 2;
gGlow.position.set(0.2, 0.168, 0.05);
gKit.add(gGlow);
const gBlobMat = toon('#6e5240', '#3e2c22', { glow: '#8e6e56', cut: 0 }),
  gBlob = ellipsoid(gKit, gBlobMat, [0, 0, 0], [1, 1, 1], 8);
const gChar = ellipsoid(gKit, flatMat('#2a1a14'), [0, 0, 0], [1, 1, 1], 0);
const gSmoke = [];
for (let i = 0; i < 14; i++)
  gSmoke.push(
    ellipsoid(
      gKit,
      flatMat('#d8d0e0', {
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
      [0, 0, 0],
      [0.12, 0.12, 0.12],
      0
    )
  );
const gSulfur = [];
for (let i = 0; i < 70; i++)
  gSulfur.push(
    ellipsoid(gKit, flatMat('#ffd400'), [0, 0, 0], [0.016, 0.016, 0.016], 2)
  );
const gCandle = new THREE.Group();
gCandle.position.set(-1.6, -0.85, -1.4);
gKit.add(gCandle);
add(
  gCandle,
  new THREE.CylinderGeometry(0.22, 0.26, 0.08, 30),
  toon('#c9a24a', '#8f6a24'),
  [0, 0, 0],
  6
);
add(
  gCandle,
  new THREE.CylinderGeometry(0.11, 0.11, 0.8, 30),
  toon('#fff6e4', '#d9c7b0'),
  [0, 0.42, 0],
  6
);
const gFlame = ellipsoid(
  gCandle,
  flatMat('#ffd400'),
  [0, 0.97, 0],
  [0.07, 0.15, 0.07],
  5,
  '#e07b00'
);
const gTyre = new THREE.Group();
gKit.add(gTyre);
{
  const rub = toon('#3a3a46', '#1c1c26', { glow: '#55556a', cut: 0 });
  add(gTyre, new THREE.TorusGeometry(0.3, 0.14, 24, 64), rub, [0, 0, 0], 7);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2,
      m = add(
        gTyre,
        new THREE.BoxGeometry(0.035, 0.03, 0.2),
        rub,
        [Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0],
        0
      );
    m.rotation.z = a;
  }
  add(
    gTyre,
    new THREE.CylinderGeometry(0.17, 0.17, 0.1, 40),
    toon('#c8ccd8', '#8a8ea0', { glow: '#eef0f6' }),
    [0, 0, 0],
    5
  ).rotation.x = Math.PI / 2;
}
function tyreAt(t) {
  const u = t < G2.rew ? t : t >= G2.home ? t - G2.home - 0.25 : -1;
  gTyre.visible = u > -0.5 && (t < G2.rew || t >= G2.home);
  if (!gTyre.visible) return;
  const k = clamp(u / 0.9),
    x = THREE.MathUtils.lerp(2.4, 0.8, 1 - (1 - k) ** 3),
    rock =
      u > 0.9 ? Math.exp(-4 * (u - 0.9)) * Math.sin((u - 0.9) * 14) * 0.05 : 0;
  gTyre.position.set(x + rock, -0.85 + 0.45, 0.75);
  gTyre.rotation.set(0, -0.3, -(x - 0.8) / 0.45 - rock * 2);
}
const TABLE = V(-1.15, -0.85, 0.75),
  STOVE = V(0.2, 0.17, 0.05);
function hot(t) {
  return t < G2.rew || t >= G2.home
    ? 1
    : t >= G2.drop + 0.6 && t < G2.sky
      ? 1
      : smooth(G2.drop - 1.6, G2.drop + 0.6, t) * (t < G2.sky ? 1 : 0);
}
function blobAt(t) {
  // where the rubber is and how it sags
  let p,
    sx = 0.4,
    sy = 0.11,
    wob = 0;
  if (t < G2.rew || t >= G2.home || t >= G2.drop + 0.6) {
    p = STOVE.clone();
    const k = t >= G2.drop + 0.6 && t < G2.home ? t - G2.drop - 0.6 : 2;
    wob = Math.exp(-4 * k) * Math.sin(k * 26) * 0.25;
  } else if (t < G2.drop) {
    p = TABLE.clone();
    if (t >= G2.melt && t < G2.sulfur) {
      const m = smooth(G2.melt + 0.6, G2.sulfur - 0.4, t);
      sx = 0.4 + 0.18 * m;
      sy = 0.11 - 0.07 * m;
    } else if (t >= G2.sulfur) {
      const k = t - G2.sulfur;
      wob = Math.exp(-5 * k) * Math.sin(k * 22) * 0.3;
    }
  } else {
    const u = smooth(G2.drop, G2.drop + 0.6, t);
    p = TABLE.clone().lerp(STOVE, u);
    p.y += Math.sin(u * Math.PI) * 0.9;
  }
  return { p, sx: sx * (1 - wob * 0.3), sy: sy * (1 + wob) };
}
function h2shot(t) {
  if (t >= G2.sky && t < G2.home) {
    // on a laptop today: the Christmas balloon
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - G2.click;
    setSky({ a: t - G2.click + POP, k, s: 1 });
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const push = smooth(G2.sky, G2.click, t);
    cam.position.set(0, 0.12, 9.6 + 1.2 * (1 - push));
    cam.lookAt(0, 0, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.5, 0.7, 0.5).normalize();
  RES.set(W, H);
  tyreAt(t);
  const h = hot(t),
    b = blobAt(t);
  gGlow.material.opacity = 0.75 * h * (0.85 + 0.15 * Math.sin(t * 9));
  gFire.scale.y = 1 + h * 2;
  gBlob.position.set(b.p.x, b.p.y + b.sy, b.p.z);
  gBlob.scale.set(b.sx, b.sy, b.sx * 0.85);
  const onStove = b.p.distanceTo(STOVE) < 0.05,
    ch = onStove
      ? t < G2.rew || t >= G2.home
        ? 1
        : smooth(G2.drop + 0.8, G2.firm + 0.6, t)
      : 0;
  gChar.visible = ch > 0.01;
  gChar.position.set(b.p.x, b.p.y + 0.012, b.p.z);
  gChar.scale.set(
    b.sx * (0.6 + 0.45 * ch),
    0.02,
    b.sx * 0.85 * (0.6 + 0.45 * ch)
  );
  gSmoke.forEach((m, i) => {
    const q = (t * 0.45 + hash(i, 71)) % 1;
    m.visible = onStove;
    m.position.set(
      b.p.x + (hash(i, 72) - 0.5) * 0.5 + Math.sin(t * 2 + i) * 0.1 * q,
      b.p.y + 0.2 + q * 1.7,
      b.p.z + (hash(i, 73) - 0.5) * 0.3
    );
    m.scale.setScalar(0.04 + q * 0.12);
    m.material.opacity = 0.45 * (1 - q) * Math.min(1, q * 6);
  });
  const sp = t >= G2.sulfur + 0.2 && t < G2.drop - 0.2;
  gSulfur.forEach((m, i) => {
    const q = (t * 0.9 + hash(i, 81)) % 1;
    m.visible = sp;
    m.position.set(
      TABLE.x + (hash(i, 82) - 0.5) * 0.5,
      TABLE.y + 0.25 + (1 - q) * 1.6,
      TABLE.z + (hash(i, 83) - 0.5) * 0.4
    );
  });
  gFlame.scale.set(
    0.07 * (1 + 0.12 * Math.sin(t * 17)),
    0.15 * (1 + 0.15 * Math.sin(t * 11 + 1)),
    0.07
  );
  const close = (d) => [
      V(0.45 - d * 0.03, 1.2, 6.2 + d * 0.06),
      V(0.35, -0.05, 0.2),
    ],
    table = [V(-0.85, 0.75, 3.9), V(-1.15, -0.35, 0.7)],
    wide = [V(-0.2, 1.4, 8.4), V(-0.3, 0.1, -0.2)];
  let p, l;
  if (t < G2.rew || t >= G2.home) {
    [p, l] = close(t >= G2.home ? t - G2.end : t);
  } else if (t < G2.melt) {
    const w = smooth(G2.rew, G2.melt, t);
    [p, l] = close(G2.rew);
    p.lerp(wide[0], w);
    l.lerp(wide[1], w);
  } else if (t < G2.drop) {
    const w = smooth(G2.melt, G2.melt + 0.8, t);
    p = wide[0].clone().lerp(table[0], w);
    l = wide[1].clone().lerp(table[1], w);
  } else if (t < G2.debt) {
    const w = smooth(G2.drop, G2.drop + 0.9, t);
    [p, l] = close(0);
    p = table[0].clone().lerp(p, w);
    l = table[1].clone().lerp(l, w);
  } else {
    const w = smooth(G2.debt, G2.debt + 1.4, t);
    [p, l] = close(0);
    p.lerp(wide[0], w);
    l.lerp(wide[1], w);
  }
  gCam.position.copy(p);
  gCam.lookAt(l);
  return [gKit, gCam];
}
function h2words(t) {
  if (t < G2.rew) pair(t, 'THIS ACCIDENT', -1, 'IS ON EVERY CAR.', -1);
  else if (t < G2.melt) {
    const k = (t - G2.rew) / (G2.melt - G2.rew);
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
  } else if (t < G2.sulfur)
    pair(t, 'RUBBER USED TO', G2.melt + 0.1, 'MELT IN SUMMER.', G2.melt + 0.6);
  else if (t < G2.drop)
    pair(
      t,
      'CHARLES GOODYEAR',
      G2.sulfur + 0.1,
      'MIXED IN SULFUR.',
      G2.sulfur + 0.6
    );
  else if (t < G2.firm)
    pair(
      t,
      'THE STORY GOES:',
      G2.drop + 0.05,
      'IT HIT A HOT STOVE.',
      G2.drop + 0.5
    );
  else if (t < G2.debt)
    pair(t, 'IT CHARRED.', G2.firm + 0.1, "IT DIDN'T MELT.", G2.firm + 0.6);
  else if (t < G2.name)
    pair(t, 'HE STILL DIED', G2.debt + 0.1, 'DEEP IN DEBT.', G2.debt + 0.6);
  else if (t < G2.sky)
    pair(
      t,
      'A TYRE COMPANY',
      G2.name + 0.1,
      'TOOK HIS NAME LATER.',
      G2.name + 0.6
    );
  else if (t < G2.home)
    pair(
      t,
      'BORN 29 DECEMBER 1800.',
      G2.sky + 0.15,
      'POP ONE FOR CHARLES.',
      G2.sky + 0.7
    );
  else
    pair(t, 'THIS ACCIDENT', G2.home + 0.15, 'IS ON EVERY CAR.', G2.home + 0.4);
  pill(
    'Before 1839',
    1600,
    t > G2.melt && t < G2.sulfur ? spring(t - G2.melt - 0.4) : 0,
    '#ffffff',
    NAVY,
    44
  );
  pill(
    '1839, Massachusetts',
    1600,
    t > G2.drop && t < G2.debt ? spring(t - G2.drop - 0.8) : 0,
    '#ffffff',
    NAVY,
    44
  );
  pill(
    '1860: about $200,000 in debt',
    1600,
    t > G2.debt && t < G2.name ? spring(t - G2.debt - 0.6) : 0,
    '#ffffff',
    NAVY,
    42
  );
  pill(
    'Goodyear Tire & Rubber, 1898 · no family ties',
    1600,
    t > G2.name && t < G2.sky ? spring(t - G2.name - 0.6) : 0,
    '#ffffff',
    NAVY,
    38
  );
  if (t > G2.sky && t < G2.home) {
    const k = t - G2.click,
      c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam),
      x = ((c.x + 1) / 2) * W,
      y = ((1 - c.y) / 2) * H;
    if (k > -1.4 && k < 0.5) {
      const u = smooth(-1.4, -0.2, k),
        px = THREE.MathUtils.lerp(W + 80, x + 30, u),
        py = THREE.MathUtils.lerp(1500, y + 20, u),
        sc = k > -0.1 && k < 0.08 ? 0.8 : 1;
      g.save();
      g.translate(px, py);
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
      ].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
      g.closePath();
      g.lineWidth = 9;
      g.strokeStyle = NAVY;
      g.stroke();
      g.fillStyle = '#fff';
      g.fill();
      g.restore();
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02));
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
      'Christmas balloon: until 30 December',
      1590,
      spring(k - 0.5),
      '#ffd400',
      NAVY,
      42
    );
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1700,
      spring(k - 0.8),
      '#ffffff',
      NAVY,
      38
    );
  }
  if (t > G2.home - 0.25 && t < G2.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - G2.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h2sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const sizzle = (from, to, v) => {
    for (let at = from; at < to; at += 0.045)
      tone(3500 + 2500 * Math.sin(at * 37), at, 0.03, v, 'sawtooth', 2500);
  };
  sizzle(0, G2.rew, 0.02);
  air(G2.rew, G2.melt - G2.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 8; i++)
    tone(1600 - i * 120, G2.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  tone(300, G2.melt + 0.8, 1.6, 0.06, 'triangle', 120);
  for (let at = G2.sulfur + 0.2; at < G2.drop - 0.2; at += 0.07)
    tone(3000 + 1500 * Math.sin(at * 9), at, 0.03, 0.012, 'sine');
  air(G2.drop, 0.6, 600, 2200, 0.1, 1.2);
  for (const at of [0, G2.home + 0.25]) {
    air(at, 0.9, 300, 900, 0.1, 1.5);
    tone(70, at + 0.9, 0.25, 0.25, 'sine', 45);
  }
  tone(90, G2.drop + 0.6, 0.3, 0.3, 'sine', 50);
  sizzle(G2.drop + 0.6, G2.debt, 0.026);
  [392, 523, 659].forEach((f, i) => pluck(f, G2.firm + 0.6 + i * 0.12, 0.1));
  tone(147, G2.debt + 0.3, 1.2, 0.08, 'triangle', 110);
  air(G2.sky - 0.3, 0.7, 500, 2200, 0.12, 1.4);
  tone(1800, G2.click - 0.03, 0.02, 0.2, 'square', 900);
  play(G2.click, 0.95);
  [2093, 1760, 1568, 1319, 1047, 784].forEach((f, i) =>
    tone(f, G2.click + 0.3 + i * 0.14, 0.8, 0.05)
  );
  sizzle(G2.home, G2.end, 0.02);
}
const FILM = { shot: h2shot, words: h2words, sound: h2sound };
