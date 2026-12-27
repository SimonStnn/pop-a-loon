/* Film K1: Kepler gave his patron "nothing" for New Year. LENGTH: 19 */
const K1 = {
  rew: 2.6,
  story: 3.3,
  pun: 6.6,
  six: 10.2,
  sky: 13.6,
  click: 15.2,
  home: 17.6,
  end: 19,
};
const kLab = new THREE.Scene();
kLab.background = new THREE.Color('#2b2038');
const kCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const kWall = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 14),
  flatMat('#fff', {
    map: canvasTex(1024, 1024, (c) => {
      const l = c.createRadialGradient(330, 600, 20, 330, 600, 720);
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
kWall.position.set(0, 1.5, -3);
kLab.add(kWall);
const kNightTex = canvasTex(512, 640, () => {}),
  kNight = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 2.4),
    flatMat('#fff', { map: kNightTex })
  );
kNight.position.set(0.35, 1.35, -2.95);
kLab.add(kNight);
const kWood = toon('#8a5a36', '#5a3820', { glow: '#a87448', cut: 0 });
box(kLab, 2.2, 0.14, 0.12, kWood, [0.35, 0.09, -2.9], 6);
box(kLab, 2.2, 0.14, 0.12, kWood, [0.35, 2.6, -2.9], 6);
box(kLab, 0.14, 2.6, 0.12, kWood, [-0.68, 1.35, -2.9], 6);
box(kLab, 0.14, 2.6, 0.12, kWood, [1.38, 1.35, -2.9], 6);
box(kLab, 0.08, 2.4, 0.1, kWood, [0.35, 1.35, -2.88], 4);
box(kLab, 1.9, 0.08, 0.1, kWood, [0.35, 1.35, -2.88], 4);
box(
  kLab,
  9,
  0.3,
  5.5,
  toon('#b0703e', '#7a4526', { glow: '#d08a50', cut: 0.1 }),
  [0, -1.0, 0.3],
  8
);
const kPaper = new THREE.Mesh(
  new THREE.PlaneGeometry(1.1, 1.4),
  flatMat('#fff', {
    map: canvasTex(400, 510, (c) => {
      c.fillStyle = '#fbf1d8';
      c.fillRect(0, 0, 400, 510);
      c.strokeStyle = '#3a3050';
      c.lineWidth = 3;
      for (let y = 60; y < 470; y += 34) {
        c.beginPath();
        let x = 40;
        c.moveTo(x, y);
        while (x < 360 - (y % 3) * 30) {
          x += 6 + hash(x, y) * 10;
          c.lineTo(x, y + Math.sin(x * 0.7) * 4);
        }
        c.stroke();
      }
    }),
  })
);
kPaper.rotation.set(-Math.PI / 2, 0, 0.12);
kPaper.position.set(0.15, -0.84, 0.5);
kLab.add(kPaper);
const kQuill = new THREE.Group();
kLab.add(kQuill);
ellipsoid(
  kQuill,
  toon('#ffffff', '#d5dcec', { glow: '#ffffff' }),
  [0, 0.55, 0],
  [0.09, 0.5, 0.025],
  5
);
add(
  kQuill,
  tube([V(0, -0.02, 0), V(0, 1.05, 0)], 0.012, 6),
  toon('#f2e6c8', '#c9b48a'),
  null,
  3
);
const kCandle = new THREE.Group();
kCandle.position.set(-0.95, -0.85, -1.3);
kLab.add(kCandle);
add(
  kCandle,
  new THREE.CylinderGeometry(0.22, 0.26, 0.08, 30),
  toon('#c9a24a', '#8f6a24'),
  [0, 0, 0],
  6
);
add(
  kCandle,
  new THREE.CylinderGeometry(0.11, 0.11, 0.8, 30),
  toon('#fff6e4', '#d9c7b0'),
  [0, 0.42, 0],
  6
);
const kFlame = ellipsoid(
  kCandle,
  flatMat('#ffd400'),
  [0, 0.97, 0],
  [0.07, 0.15, 0.07],
  5,
  '#e07b00'
);
function kSnow(t) {
  const c = kNightTex.image.getContext('2d'),
    l = c.createLinearGradient(0, 0, 0, 640);
  l.addColorStop(0, '#1e2650');
  l.addColorStop(1, '#3a4a80');
  c.fillStyle = l;
  c.fillRect(0, 0, 512, 640);
  c.fillStyle = '#2a3462';
  for (let i = 0; i < 6; i++) {
    const h = 120 + hash(i, 40) * 160;
    c.beginPath();
    c.moveTo(i * 95 - 30, 640);
    c.lineTo(i * 95 + 20, 640 - h);
    c.lineTo(i * 95 + 70, 640 - h + 30);
    c.lineTo(i * 95 + 70, 640);
    c.fill();
  }
  c.fillStyle = '#fff';
  for (let i = 0; i < 110; i++) {
    const y = ((hash(i, 41) * 700 + t * (60 + hash(i, 43) * 50)) % 700) - 30,
      x =
        ((hash(i, 42) * 560 + Math.sin(t * 1.4 + i) * 16 + t * 12) % 560) - 24;
    c.beginPath();
    c.arc(x, y, 2 + hash(i, 44) * 5, 0, 7);
    c.fill();
  }
  kNightTex.needsUpdate = true;
}
function k1shot(t) {
  if (t >= K1.sky && t < K1.home) {
    // 415 years later: the Christmas balloon
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - K1.click;
    setSky({ a: t - K1.click + POP, k, s: 1 });
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const push = smooth(K1.sky, K1.click, t);
    cam.position.set(0, 0.12, 9.6 + 1.2 * (1 - push));
    cam.lookAt(0, 0, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.7, 0.6, 0.45).normalize();
  RES.set(W, H);
  kSnow(t);
  kFlame.scale.set(
    0.07 * (1 + 0.12 * Math.sin(t * 17)),
    0.15 * (1 + 0.15 * Math.sin(t * 11 + 1)),
    0.07
  );
  kFlame.rotation.z = Math.sin(t * 7) * 0.08;
  const w = t < K1.rew || t >= K1.home || (t > K1.story && t < K1.pun) ? 1 : 0;
  kQuill.position.set(
    0.3 + Math.sin(t * 9) * 0.12 * w + (t % 1.6) * 0.05 * w,
    -0.83,
    0.55 + Math.sin(t * 23) * 0.02 * w
  );
  kQuill.rotation.set(-0.5, 0.3, -0.45 + Math.sin(t * 18) * 0.06 * w);
  const u = t >= K1.home ? t - K1.end : t,
    ins = smooth(K1.rew, K1.story, t) * (t < K1.home ? 1 : 0);
  const p = V(0.25 + u * 0.01, 1.0, 5.6 - u * 0.05),
    l = V(0.15, 0.25, -0.8);
  p.lerp(V(0.1, 1.3, 6.4), ins * (1 - smooth(K1.pun, K1.pun + 1, t)));
  if (t >= K1.pun && t < K1.home) {
    p.lerp(V(0.35, 1.4, 3.6), smooth(K1.pun, K1.six, t));
    l.lerp(V(0.35, 1.35, -2.9), smooth(K1.pun, K1.six, t));
  }
  kCam.position.copy(p);
  kCam.lookAt(l);
  return [kLab, kCam];
}
function flake2d(x, y, r, rot, lit, k) {
  if (k <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(k, k);
  g.lineCap = g.lineJoin = 'round';
  for (const pass of [0, 1])
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      g.strokeStyle = pass ? (i < lit ? '#ffd400' : '#ffffff') : NAVY;
      g.lineWidth = pass ? r * 0.07 : r * 0.07 + 16;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      for (const [d, s] of [
        [0.45, 0.3],
        [0.72, 0.22],
      ]) {
        g.moveTo(0, -r * d);
        g.lineTo(-r * s, -r * d - r * s * 0.8);
        g.moveTo(0, -r * d);
        g.lineTo(r * s, -r * d - r * s * 0.8);
      }
      g.stroke();
      g.restore();
    }
  g.beginPath();
  g.arc(0, 0, r * 0.1, 0, 7);
  g.fillStyle = '#fff';
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.stroke();
  g.restore();
}
function tag(text, x, y, bg, size) {
  g.save();
  g.font = size + 'px "Lilita One"';
  const w = g.measureText(text).width + 70;
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.6);
  g.fillStyle = bg;
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.stroke();
  g.fillStyle = NAVY;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y + 4);
  g.restore();
}
function k1words(t) {
  const hook = t < K1.rew || t >= K1.home,
    u = t >= K1.home ? t - K1.end : t;
  if (hook) {
    pair(
      t,
      'HE GAVE HIS BOSS',
      t >= K1.home ? K1.home + 0.15 : -1,
      '"NOTHING" FOR NEW YEAR.',
      t >= K1.home ? K1.home + 0.4 : -1
    );
    flake2d(
      W / 2 - 90 + Math.sin(u * 1.2) * 170,
      1080 + Math.sin(u * 0.9) * 110,
      230 + u * 8,
      u * 0.6,
      0,
      t >= K1.home ? spring(t - K1.home - 0.2) : 1
    );
  } else if (t < K1.story) {
    const k = (t - K1.rew) / (K1.story - K1.rew);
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
  } else if (t < K1.pun) {
    pair(
      t,
      'JOHANNES KEPLER HAD',
      K1.story + 0.1,
      'NOTHING TO GIVE HIS PATRON.',
      K1.story + 0.6
    );
    pill(
      'Prague, New Year 1611',
      1640,
      spring(t - K1.story - 1.0),
      '#ffffff',
      NAVY,
      44
    );
  } else if (t < K1.six) {
    pair(
      t,
      'SNOW IN LATIN: NIX.',
      K1.pun + 0.1,
      'NOTHING IN GERMAN: NICHTS.',
      K1.pun + 0.9
    );
    const m = smooth(K1.pun + 1.8, K1.pun + 2.3, t),
      bump =
        t > K1.pun + 2.3
          ? Math.exp(-8 * (t - K1.pun - 2.3)) *
            Math.sin((t - K1.pun - 2.3) * 30) *
            20
          : 0,
      a = spring(t - K1.pun - 0.3),
      b = spring(t - K1.pun - 1.0);
    g.save();
    g.globalAlpha = Math.min(1, a * 2);
    tag('NIX', THREE.MathUtils.lerp(-200, 250, a) - bump, 1250, '#ffffff', 110);
    g.restore();
    g.save();
    g.globalAlpha = Math.min(1, b * 2);
    tag(
      'NICHTS',
      THREE.MathUtils.lerp(W + 260, 770, b) + bump,
      1250,
      '#ffd400',
      110
    );
    g.restore();
    if (t > K1.pun + 2.3) {
      g.save();
      const z = spring(t - K1.pun - 2.3);
      g.translate(475, 1250);
      g.scale(z, z);
      tag('≈', 0, 0, '#ff7f86', 80);
      g.restore();
      pill(
        'snow  ≈  nothing',
        1500,
        spring(t - K1.pun - 2.5),
        '#ffffff',
        NAVY,
        48
      );
    }
  } else if (t < K1.sky) {
    pair(
      t,
      'SO HE GAVE HIM SNOW:',
      K1.six + 0.1,
      'WHY 6 CORNERS?',
      K1.six + 0.6
    );
    const lit = Math.min(
      6,
      Math.floor(Math.max(0, t - K1.six - 0.9) / 0.32) +
        (t > K1.six + 0.9 ? 1 : 0)
    );
    flake2d(
      W / 2,
      1180,
      330,
      (t - K1.six) * 0.15,
      lit,
      spring(t - K1.six - 0.2)
    );
    if (lit > 0) tag(String(lit), W / 2, 1640, '#ffd400', 90);
    pill(
      '"On the six-cornered snowflake", 1611',
      1790,
      spring(t - K1.six - 3.0),
      '#ffffff',
      NAVY,
      38
    );
  } else if (t < K1.home) {
    const k = t - K1.click;
    pair(
      t,
      '415 YEARS LATER:',
      K1.sky + 0.15,
      k < 0 ? 'STILL A GOOD GIFT.' : 'POP. 72 SNOWFLAKES.',
      k < 0 ? K1.sky + 0.6 : K1.click + 0.1
    );
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam),
      x = ((c.x + 1) / 2) * W,
      y = ((1 - c.y) / 2) * H;
    if (k > -1.3 && k < 0.5) {
      const uu = smooth(-1.3, -0.2, k),
        px = THREE.MathUtils.lerp(W + 80, x + 30, uu),
        py = THREE.MathUtils.lerp(1500, y + 20, uu),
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
  if (t > K1.home - 0.25 && t < K1.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - K1.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function k1sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const scratch = (from, to) => {
    for (let at = from; at < to; at += 0.06)
      tone(2600 + 1200 * Math.sin(at * 31), at, 0.04, 0.012, 'sawtooth', 1800);
  };
  air(0, K1.rew, 300, 700, 0.05, 1.2);
  scratch(0.1, K1.rew - 0.2);
  [1568, 2093].forEach((f, i) => tone(f, 0.15 + i * 0.2, 1.0, 0.04));
  air(K1.rew, K1.story - K1.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 8; i++)
    tone(1600 - i * 120, K1.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  scratch(K1.story + 0.2, K1.pun - 0.3);
  tone(500, K1.pun + 0.35, 0.12, 0.08, 'triangle', 800);
  tone(600, K1.pun + 1.05, 0.12, 0.08, 'triangle', 900);
  tone(140, K1.pun + 2.3, 0.2, 0.25, 'square', 70);
  [523, 784].forEach((f, i) => pluck(f, K1.pun + 2.45 + i * 0.1, 0.1));
  air(K1.six, 0.6, 2400, 600, 0.08, 1.2);
  for (let i = 0; i < 6; i++)
    pluck([523, 587, 659, 784, 880, 1047][i], K1.six + 0.9 + i * 0.32, 0.11);
  air(K1.sky - 0.3, 0.7, 500, 2200, 0.12, 1.4);
  tone(1800, K1.click - 0.03, 0.02, 0.2, 'square', 900);
  play(K1.click, 0.95);
  [2093, 1760, 1568, 1319, 1047, 784].forEach((f, i) =>
    tone(f, K1.click + 0.3 + i * 0.14, 0.8, 0.05)
  );
  air(K1.home, K1.end - K1.home, 300, 700, 0.05, 1.2);
  scratch(K1.home + 0.1, K1.end);
}
const FILM = { shot: k1shot, words: k1words, sound: k1sound };
