/* Film C5: Find the Christmas balloon. LENGTH: 15 */
const C5 = { reveal: 9, click: 11.3, back: 13.2, end: 15 },
  FX = -0.9,
  FY = 0.55,
  FS = 0.34;
const crowd = new THREE.Group();
scene.add(crowd);
const kinds = {
  red: () => toon('#ff5059', '#d4293c', { glow: '#ff7f86', cut: -0.12 }),
  gold: () => toon('#ffc928', '#e0960f', { glow: '#fff09a', cut: -0.05 }),
};
function balloonAt(kind, x, y, z, s, i) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  crowd.add(g);
  if (kind === 'bubble') {
    const m = new THREE.Mesh(
      ball,
      flatMat('#bfe7ff', {
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    );
    m.scale.setScalar(0.5);
    g.add(m);
    const l = new THREE.Mesh(ball, ink(5, '#5b9fd6'));
    l.scale.setScalar(0.5);
    g.add(l);
    const sh = new THREE.Mesh(shine.geometry, flatMat('#ffffff'));
    sh.scale.setScalar(0.85);
    sh.position.set(0, 0.04, -0.12);
    g.add(sh);
  } else {
    const mat = kinds[kind]();
    add(g, bodyGeo, mat, null, 8);
    add(g, knotGeo, mat, [0, -0.76, 0], 7);
    g.add(
      new THREE.Mesh(
        shine.geometry,
        flatMat(kind === 'gold' ? '#fffbe0' : '#fff4f4')
      )
    );
    const pts = [];
    for (let j = 0; j <= 8; j++)
      pts.push(V(Math.sin(j * 0.8 + i) * 0.04, -0.88 - j * 0.07, 0));
    g.add(new THREE.Mesh(tube(pts, 0.012, 24), flatMat(NAVY)));
  }
  g.userData = { x, y, z, p: hash(i, 3) * 6.283 };
  return g;
}
const spots = [];
for (let i = 0; i < 80; i++) {
  const z = -3.4 + hash(i, 1) * 3.6,
    w = (1.45 * (9.6 - z)) / 9.6,
    h = (2.57 * (9.6 - z)) / 9.6;
  const x = (hash(i, 2) * 2 - 1) * (w + 0.2),
    y = -h - 0.3 + hash(i, 4) * (2 * h + 0.3);
  if (Math.hypot(x - FX, y - FY) < 0.5 && z > -1.9) continue;
  const roll = hash(i, 5),
    kind = roll < 0.12 ? 'gold' : roll < 0.27 ? 'bubble' : 'red';
  spots.push(
    balloonAt(
      kind,
      x,
      y,
      z,
      (kind === 'gold' ? 0.78 : kind === 'bubble' ? 0.55 : 0.62) *
        (0.9 + hash(i, 6) * 0.25),
      i
    )
  );
}
const cover = balloonAt('red', FX + 0.13, FY - 0.3, -0.3, 0.58, 99),
  cover2 = balloonAt('gold', FX + 0.36, FY + 0.12, -0.2, 0.6, 98);
clouds.forEach((c, i) => {
  c.g.position.z -= 2.5;
});

function c5shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  spots.concat(cover, cover2).forEach((g) => {
    const u = g.userData;
    g.position.y = u.y + Math.sin((t * Math.PI * 2) / 7.5 + u.p) * 0.06;
    g.rotation.z = Math.sin((t * Math.PI * 2) / 5 + u.p) * 0.06;
  });
  const slide =
    smooth(C5.reveal - 0.2, C5.reveal + 0.8, t) *
    (1 - smooth(C5.back, C5.back + 1, t));
  cover.position.x = FX + 0.13 + 1.1 * slide;
  cover2.position.x = FX + 0.36 + 1.4 * slide;
  cover.position.y -= 0.5 * slide;
  const back = t > C5.back,
    rise = back ? spring(t - C5.back - 0.2, 4.6, 3) : 0;
  setSky({
    a: back ? t - C5.end - 10 : t - C5.click + POP,
    k: back ? -9 : t - C5.click,
    s: FS,
    dx: FX - HOME.x,
    dy: FY - HOME.y + (back ? -3.4 * (1 - rise) : 0),
  });
  hero.position.z = hat.position.z = -0.9;
  if (t < C5.click) hat.position.z = -0.9;
  const k = t - C5.click;
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 0.5);
  burst.scale.setScalar(0.4 * (1 - Math.exp(-22 * (k + 0.02))));
  const zoom =
      smooth(C5.reveal, C5.reveal + 1.4, t) *
      (1 - smooth(C5.back, C5.end - 0.25, t)),
    fx = FX,
    fy = FY,
    open = 1 - smooth(0, 0.55, t) + smooth(C5.end - 0.7, C5.end, t);
  cam.position.set(
    fx * zoom * 0.85,
    0.12 + (fy - 0.12) * zoom * 0.8,
    9.6 - zoom * 4.8 - open * 1.4
  );
  cam.lookAt(fx * zoom, fy * zoom * 0.85, 0);
  return [scene, cam];
}
function c5words(t) {
  const k = t - C5.click,
    c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam),
    x = ((c.x + 1) / 2) * W,
    y = ((1 - c.y) / 2) * H;
  if (t < C5.reveal + 0.2) {
    pair(t, 'I HID A SANTA HAT', -1, 'IN HERE. FIND IT.', -1);
    const left = 1 - clamp(t / 9);
    g.save();
    g.lineJoin = 'round';
    g.beginPath();
    g.roundRect(170, 1690, 740, 54, 27);
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = NAVY;
    g.stroke();
    g.beginPath();
    g.roundRect(176, 1696, Math.max(0, 728 * left), 42, 21);
    g.fillStyle = left > 0.25 ? '#ffd400' : '#ff5059';
    g.fill();
    g.restore();
    pill('Before the timer runs out', 1600, 1, '#ffffff', NAVY, 40);
  } else if (t < C5.back) {
    pair(
      t,
      'THERE.',
      C5.reveal + 0.3,
      k < 0 ? 'POP IT.' : 'ONLY UNTIL 30 DECEMBER.',
      k < 0 ? C5.reveal + 1 : C5.click + 0.5
    );
    if (k < 0) {
      const r = 170 + 12 * Math.sin(t * 9);
      g.save();
      g.lineWidth = 16;
      g.strokeStyle = '#ffd400';
      g.setLineDash([34, 22]);
      g.lineDashOffset = -t * 90;
      g.beginPath();
      g.arc(x, y - 40, r, 0, 7);
      g.stroke();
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
    if (k > 0.6)
      pill(
        'Pop-a-loon · free for Chrome + Firefox',
        1600,
        spring(k - 0.9),
        '#ffffff',
        NAVY,
        40
      );
  } else {
    pair(
      t,
      'I HID A SANTA HAT',
      C5.back + 0.9,
      'IN HERE. FIND IT.',
      C5.back + 1.1
    );
    pill(
      'Pop-a-loon · free for Chrome + Firefox',
      1600,
      1 - smooth(C5.back + 0.6, C5.back + 1, t),
      '#ffffff',
      NAVY,
      40
    );
  }
}
function c5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  const chords = [
    [262, 330, 392],
    [220, 262, 330],
    [175, 220, 262],
    [196, 247, 294],
  ];
  for (let n = 0; n < 32; n++) {
    const at = 0.05 + n * 0.28,
      c = chords[Math.floor(n / 8) % 4];
    pluck(c[[0, 2, 1, 2][n % 4]] * 2, at, 0.06);
    if (n % 4 === 0) tone(c[0] / 2, at, 0.5, 0.1, 'triangle');
  }
  for (let i = 0; i < 18; i++)
    tone(i % 2 ? 1500 : 1900, i * 0.5, 0.03, 0.05 + i * 0.003, 'square');
  for (let i = 0; i < 3; i++)
    tone(i % 2 ? 1500 : 1900, C5.end - 1.5 + i * 0.5, 0.03, 0.05, 'square');
  [784, 988, 1175].forEach((f, i) =>
    tone(f, C5.reveal + 0.2 + i * 0.07, 0.5, 0.08, 'sine')
  );
  air(C5.reveal, 1.2, 400, 2000, 0.08, 1.4);
  tone(1800, C5.click - 0.03, 0.02, 0.2, 'square', 900);
  play(C5.click, 0.95);
  [2093, 1760, 1568, 1319, 1175, 1047, 880, 784].forEach((f, i) => {
    tone(f, C5.click + 0.3 + i * 0.13, 0.9, 0.05);
    tone(f * 1.5, C5.click + 0.36 + i * 0.13, 0.6, 0.022);
  });
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, C5.click + 1.4 + i * 0.12, 0.1)
  );
  air(C5.back, 1.3, 300, 1400, 0.08, 1.4);
  tone(260, C5.back + 0.4, 1.0, 0.08, 'triangle', 520);
}
const FILM = { shot: c5shot, words: c5words, sound: c5sound };
