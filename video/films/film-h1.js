/* Film H1: The first rubber balloon had flour inside. LENGTH: 28 */
const F1 = {
  rew: 2.6,
  wide: 3.4,
  stick: 8,
  flour: 11.5,
  seal: 14.2,
  puff: 15.2,
  xmas: 18,
  sky: 20.5,
  click: 23.3,
  wipe: 26.6,
  home: 27.1,
  end: 28,
};
const fLab = new THREE.Scene();
fLab.background = new THREE.Color('#2b2038');
const fCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const amber = toon('#f2d49a', '#c99a52', { glow: '#fff0c8', cut: 0 }),
  coat = toon('#3a4472', '#232a52', { glow: '#55609a' }),
  fSkin = toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 });
const fWall = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 14),
  flatMat('#fff', {
    map: canvasTex(1024, 1024, (c) => {
      const l = c.createRadialGradient(330, 560, 20, 330, 560, 700);
      l.addColorStop(0, '#8a5a4a');
      l.addColorStop(0.35, '#4d3446');
      l.addColorStop(1, '#2b2038');
      c.fillStyle = l;
      c.fillRect(0, 0, 1024, 1024);
      c.globalAlpha = 0.12;
      c.fillStyle = '#000';
      for (let i = 0; i < 9; i++) c.fillRect(i * 120, 0, 50, 1024);
    }),
  })
);
fWall.position.set(0, 1.5, -3);
fLab.add(fWall);
box(
  fLab,
  9,
  0.3,
  5.5,
  toon('#b0703e', '#7a4526', { glow: '#d08a50', cut: 0.1 }),
  [0, -1.0, 0.3],
  8
);
const fCandle = new THREE.Group();
fCandle.position.set(-0.95, -0.85, -1.5);
fLab.add(fCandle);
add(
  fCandle,
  new THREE.CylinderGeometry(0.22, 0.26, 0.08, 30),
  toon('#c9a24a', '#8f6a24'),
  [0, 0, 0],
  6
);
add(
  fCandle,
  new THREE.CylinderGeometry(0.11, 0.11, 0.8, 30),
  toon('#fff6e4', '#d9c7b0'),
  [0, 0.42, 0],
  6
);
const fFlame = ellipsoid(
  fCandle,
  flatMat('#ffd400'),
  [0, 0.97, 0],
  [0.07, 0.15, 0.07],
  5,
  '#e07b00'
);
const fCore = ellipsoid(
  fCandle,
  flatMat('#fff6c0'),
  [0, 0.93, 0.02],
  [0.035, 0.07, 0.035],
  0
);
const fJar = new THREE.Group();
fJar.position.set(0.95, -0.85, -1.75);
fLab.add(fJar);
add(
  fJar,
  new THREE.CylinderGeometry(0.34, 0.34, 1.05, 40),
  flatMat('#bfe7ff', { transparent: true, opacity: 0.35, depthWrite: false }),
  [0, 0.52, 0],
  6,
  '#5b9fd6'
);
add(
  fJar,
  new THREE.CylinderGeometry(0.2, 0.2, 0.16, 30),
  toon('#c9a24a', '#8f6a24'),
  [0, 1.12, 0],
  6
);
const fLabel = new THREE.Mesh(
  new THREE.PlaneGeometry(0.42, 0.3),
  flatMat('#fff', {
    map: canvasTex(256, 180, (c) => {
      c.fillStyle = '#fff6e4';
      c.fillRect(0, 0, 256, 180);
      c.strokeStyle = NAVY;
      c.lineWidth = 10;
      c.strokeRect(5, 5, 246, 170);
      c.fillStyle = NAVY;
      c.font = '110px "Lilita One"';
      c.textAlign = 'center';
      c.fillText('H', 112, 135);
      c.font = '60px "Lilita One"';
      c.fillText('2', 170, 150);
    }),
  })
);
fLabel.position.set(0, 0.5, 0.345);
fJar.add(fLabel);
// Two sheets of raw rubber, each hinged at its left edge
const sheetGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.03, 64),
  pivotAt = [-0.75, -0.83, 0.45];
const fLow = new THREE.Group(),
  fTop = new THREE.Group();
fLow.position.set(...pivotAt);
fTop.position.set(pivotAt[0], pivotAt[1] + 0.032, pivotAt[2]);
fLab.add(fLow, fTop);
add(fLow, sheetGeo, amber, [0.75, 0, 0], 6);
add(fTop, sheetGeo, amber, [0.75, 0, 0], 6);
const fPatch = new THREE.Mesh(
  new THREE.CircleGeometry(0.6, 48),
  flatMat('#ffffff', { transparent: true, opacity: 0 })
);
fPatch.rotation.x = -Math.PI / 2;
fPatch.position.set(0.75, 0.017, 0);
fLow.add(fPatch);
const fBag = new THREE.Group();
fLab.add(fBag);
const fBody = ellipsoid(fBag, amber, [0, 0, 0], [1, 1, 1], 8);
const fNeck = ellipsoid(fBag, amber, [0, -1, 0], [0.12, 0.1, 0.12], 5);
const fDust = [];
for (let i = 0; i < 60; i++) {
  const m = ellipsoid(
    fLab,
    flatMat('#ffffff'),
    [0, 0, 0],
    [0.028, 0.028, 0.028],
    3
  );
  fDust.push(m);
}
const fFist = new THREE.Group();
fLab.add(fFist);
ellipsoid(fFist, fSkin, [0, 0, 0], [0.2, 0.16, 0.18], 7);
add(
  fFist,
  tube([V(0.12, 0.05, 0), V(0.6, 0.35, -0.1), V(1.6, 0.9, -0.3)], 0.17, 30),
  coat,
  null,
  7
);
const fHands = [0, 1].map((s) => {
  const h = new THREE.Group();
  fLab.add(h);
  ellipsoid(h, fSkin, [0, 0, 0], [0.24, 0.07, 0.17], 7);
  add(
    h,
    tube(
      [
        V(s ? 0.18 : -0.18, 0.02, 0),
        V(s ? 0.7 : -0.7, 0.5, 0.2),
        V(s ? 1.6 : -1.6, 1.3, 0.5),
      ],
      0.16,
      30
    ),
    coat,
    null,
    7
  );
  return h;
});

function fState(t) {
  // where the sheets, flour and hands are
  const hook = t < F1.wide || t >= F1.home,
    sprinkle = hook || (t >= F1.flour && t < F1.seal);
  let top = 1.25,
    low = 0,
    patch = hook ? 0.55 : smooth(F1.flour, F1.seal - 0.4, t) * 0.75;
  if (!hook && t < F1.flour) {
    const close = smooth(F1.stick + 0.2, F1.stick + 0.8, t),
      lift = smooth(F1.stick + 1.6, F1.stick + 2.6, t),
      snap = t > F1.flour - 0.6 ? spring(t - F1.flour + 0.6, 9, 14) : 0;
    top = 1.25 * (1 - close) + 0.55 * lift + 0.7 * snap;
    low =
      0.55 * lift * (1 - snap) + Math.sin(t * 30) * 0.02 * lift * (1 - snap);
    patch = 0;
  }
  if (!hook && t >= F1.seal)
    top = 1.25 * (1 - smooth(F1.seal, F1.seal + 0.5, t));
  return { hook, sprinkle, top, low, patch };
}
function h1shot(t) {
  if (t >= F1.sky && t < F1.home) {
    // 200 years later: the page with the Christmas balloon
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - F1.click;
    setSky({ a: t - F1.click + POP, k, s: 1 });
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const push = smooth(F1.sky, F1.click, t);
    cam.position.set(0, 0.12, 9.6 + 1.2 * (1 - push));
    cam.lookAt(0, 0, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.7, 0.6, 0.45).normalize();
  RES.set(W, H);
  const s = fState(t);
  fTop.rotation.z = s.top;
  fLow.rotation.z = s.low;
  fPatch.material.opacity = s.patch;
  fFlame.scale.set(
    0.07 * (1 + 0.12 * Math.sin(t * 17)),
    0.15 * (1 + 0.15 * Math.sin(t * 11 + 1)),
    0.07
  );
  fFlame.rotation.z = Math.sin(t * 7) * 0.08;
  fFist.visible = s.sprinkle;
  fFist.position.set(
    0.5 + Math.sin(t * 22) * 0.04,
    0.32 + Math.abs(Math.sin(t * 11)) * 0.05,
    0.5
  );
  fDust.forEach((m, i) => {
    const p = (t * 0.8 + hash(i, 91)) % 1;
    m.visible = s.sprinkle;
    m.position.set(
      0.48 + (hash(i, 92) - 0.5) * 0.35 + p * (hash(i, 93) - 0.5) * 0.4,
      0.22 - p * 1.0,
      0.45 + (hash(i, 94) - 0.5) * 0.4
    );
  });
  const pressA = t > F1.stick + 0.1 && t < F1.stick + 1.4,
    pressB = t > F1.seal + 0.3 && t < F1.puff + 0.1,
    liftH = t > F1.stick + 1.4 && t < F1.flour - 0.6;
  fHands.forEach((h, i) => {
    h.visible = pressA || pressB || (liftH && i === 1);
  });
  if (pressA || pressB) {
    const t0 = pressA ? F1.stick + 0.3 : F1.seal + 0.4,
      d = smooth(t0, t0 + 0.4, t) * (1 - smooth(t0 + 0.75, t0 + 1.0, t));
    fHands[0].position.set(-0.45, -0.1 - 0.65 * d, 0.75);
    fHands[1].position.set(0.55, -0.1 - 0.65 * d, 0.25);
  }
  if (liftH) {
    const a = s.top,
      e = V(
        pivotAt[0] + 1.5 * Math.cos(a),
        pivotAt[1] + 0.05 + 1.5 * Math.sin(a),
        0.45
      );
    fHands[1].position.copy(e).add(V(0.12, 0.08, 0));
  }
  const u = smooth(F1.puff + 0.2, F1.puff + 1.9, t),
    up = smooth(F1.puff + 2.2, F1.sky, t);
  fBag.visible = t >= F1.puff + 0.2 && !s.hook;
  fLow.visible = fTop.visible = !fBag.visible;
  const sy = THREE.MathUtils.lerp(0.04, 0.62, u);
  fBody.scale.set(
    THREE.MathUtils.lerp(0.75, 0.52, u),
    sy,
    THREE.MathUtils.lerp(0.75, 0.5, u)
  );
  fNeck.position.y = -sy - 0.04;
  fNeck.visible = u > 0.6;
  fBag.position.set(0, -0.83 + sy + up * 1.3, 0.45);
  fBag.rotation.z = Math.sin(t * 2) * 0.06 * up;
  let p, l; // camera: close on the sheets, wide on the desk, then follow the bag
  if (s.hook) {
    const d = t >= F1.home ? t - F1.home - (F1.end - F1.home) : t;
    p = V(0.3 - d * 0.02, 2.5, 3.3 + d * 0.04);
    l = V(0.1, -0.8, 0.35);
    if (t >= F1.rew && t < F1.home) {
      const w = smooth(F1.rew, F1.wide, t);
      p.lerp(V(0, 1.6, 8.2), w);
      l.lerp(V(0, 0.0, -0.4), w);
    }
  } else {
    const inn = smooth(F1.stick - 0.6, F1.stick + 0.6, t);
    p = V(0, 1.6, 8.2).lerp(V(0.2, 2.3, 4.6), inn);
    l = V(0, 0.0, -0.4).lerp(V(0.05, -0.8, 0.35), inn);
    if (t >= F1.puff) {
      const f = smooth(F1.puff + 1.5, F1.xmas + 0.5, t);
      p.lerp(V(0, 1.1, 8.4), f);
      l.lerp(V(0, 0.4 + up * 0.7, -0.3), f);
    }
  }
  fCam.position.copy(p);
  fCam.lookAt(l);
  return [fLab, fCam];
}
function h1words(t) {
  if (t < F1.rew)
    pair(t, 'THE FIRST RUBBER BALLOON', -1, 'HAD FLOUR INSIDE.', -1);
  else if (t < F1.wide) {
    const k = (t - F1.rew) / (F1.wide - F1.rew);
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
  } else if (t < F1.stick)
    pair(
      t,
      'MICHAEL FARADAY NEEDED',
      F1.wide + 0.1,
      'A BAG FOR HYDROGEN.',
      F1.wide + 0.7
    );
  else if (t < F1.flour)
    pair(
      t,
      'BUT RAW RUBBER',
      F1.stick + 0.1,
      'STICKS TO ITSELF.',
      F1.stick + 0.6
    );
  else if (t < F1.puff)
    pair(
      t,
      'SO HE RUBBED FLOUR',
      F1.flour + 0.1,
      'ON THE INSIDE.',
      F1.flour + 0.6
    );
  else if (t < F1.xmas)
    pair(t, 'NO STICKING.', F1.puff + 0.3, 'IT INFLATED.', F1.puff + 1.2);
  else if (t < F1.sky)
    pair(
      t,
      'HE ALSO STARTED',
      F1.xmas + 0.1,
      'THE CHRISTMAS LECTURES.',
      F1.xmas + 0.6
    );
  else if (t < F1.click)
    pair(
      t,
      '200 YEARS LATER:',
      F1.sky + 0.15,
      'NO RUBBER. NO FLOUR.',
      F1.sky + 0.8
    );
  else if (t < F1.home)
    pair(t, 'POP.', F1.click + 0.05, 'JUST SNOW.', F1.click + 0.5);
  else
    pair(
      t,
      'THE FIRST RUBBER BALLOON',
      F1.home + 0.15,
      'HAD FLOUR INSIDE.',
      F1.home + 0.35
    );
  pill(
    'London, 1824',
    1600,
    t > F1.rew && t < F1.stick ? spring(t - F1.rew - 0.3) : 0,
    '#ffffff',
    NAVY,
    44
  );
  pill(
    'Royal Institution, from 1825',
    1600,
    t > F1.xmas && t < F1.sky ? spring(t - F1.xmas - 0.5) : 0,
    '#ffffff',
    NAVY,
    42
  );
  if (t > F1.sky && t < F1.home) {
    const k = t - F1.click,
      c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam),
      x = ((c.x + 1) / 2) * W,
      y = ((1 - c.y) / 2) * H;
    if (k > -1.6 && k < 0.5) {
      const u = smooth(-1.6, -0.2, k),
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
      spring(k - 0.9),
      '#ffd400',
      NAVY,
      42
    );
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1700,
      spring(k - 1.3),
      '#ffffff',
      NAVY,
      38
    );
  }
  if (t > F1.wipe - 0.3 && t < F1.home + 0.4) {
    const k =
      smooth(F1.wipe - 0.3, F1.home - 0.05, t) *
      (1 - smooth(F1.home, F1.home + 0.4, t));
    g.save();
    g.fillStyle = '#fff';
    g.strokeStyle = NAVY;
    g.lineWidth = 6;
    for (let i = 0; i < 140; i++) {
      const x = hash(i, 95) * W,
        y =
          -200 + (hash(i, 96) * 0.6 + k * 1.4) * (H + 400) - hash(i, 97) * 300,
        r = 30 + hash(i, 98) * 90 * (0.4 + k);
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
      g.stroke();
    }
    g.globalAlpha = clamp(k * 1.6 - 0.4);
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h1sound({ ac, buf, tone, air, pluck, master, noise }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const sprinkle = (from, to) => {
    for (let at = from; at < to; at += 0.07)
      tone(3000 + 1500 * Math.sin(at * 9), at, 0.03, 0.012, 'sine');
  };
  sprinkle(0, F1.rew);
  air(F1.rew, F1.wide - F1.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 9; i++)
    tone(1600 - i * 120, F1.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  tone(110, F1.stick + 0.75, 0.25, 0.25, 'sine', 70);
  for (let i = 0; i < 6; i++)
    tone(180 + i * 25, F1.stick + 1.7 + i * 0.15, 0.12, 0.06, 'sawtooth', 160);
  tone(300, F1.flour - 0.6, 0.15, 0.12, 'triangle', 600);
  sprinkle(F1.flour, F1.seal);
  tone(120, F1.seal + 0.55, 0.2, 0.2, 'sine', 80);
  tone(200, F1.puff + 0.2, 1.7, 0.08, 'triangle', 520);
  air(F1.puff + 0.2, 1.7, 400, 1600, 0.08, 1.2);
  [523, 659, 784].forEach((f, i) => pluck(f, F1.puff + 1.9 + i * 0.12, 0.1));
  [1047, 1319, 1568, 2093].forEach((f, i) =>
    tone(f, F1.xmas + 0.2 + i * 0.25, 1.2, 0.04)
  );
  air(F1.sky - 0.3, 0.7, 500, 2200, 0.12, 1.4);
  tone(1800, F1.click - 0.03, 0.02, 0.2, 'square', 900);
  play(F1.click, 0.95);
  [2093, 1760, 1568, 1319, 1175, 1047, 880, 784].forEach((f, i) => {
    tone(f, F1.click + 0.3 + i * 0.14, 0.9, 0.05);
    tone(f * 1.5, F1.click + 0.36 + i * 0.14, 0.6, 0.022);
  });
  air(F1.wipe - 0.3, 0.9, 2600, 500, 0.12, 0.7);
  sprinkle(F1.home, F1.end);
}
const FILM = { shot: h1shot, words: h1words, sound: h1sound };
