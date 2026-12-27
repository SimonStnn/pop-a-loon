/* Film H4: They threw out their trousers to cross the sea (Blanchard and Jeffries, 7 January 1785). LENGTH: 22 */
const H4 = {
  rew: 2.4,
  dover: 3.0,
  sink: 6.4,
  toss: 9.8,
  land: 14.0,
  sky: 16.4,
  click: 18.4,
  home: 20.6,
  end: 22,
};
const THROWS = [10.2, 10.7, 11.2, 11.8, 12.4, 12.9, 13.4],
  KIND = ['bag', 'bag', 'bag', 'box', 'coat', 'coat', 'pants'];
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const cSea = new THREE.Scene();
cSea.background = new THREE.Color('#9fc8ec');
const cCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
const seaTex = canvasTex(512, 512, (c) => {
  c.fillStyle = '#3d7fb8';
  c.fillRect(0, 0, 512, 512);
  c.strokeStyle = '#6fa8d8';
  c.lineWidth = 10;
  c.lineCap = 'round';
  for (let y = 16; y < 512; y += 64)
    for (let x = ((y / 64) % 2) * 64; x < 512; x += 128) {
      c.beginPath();
      c.arc(x + 32, y, 28, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    }
});
seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping;
seaTex.repeat.set(30, 30);
const sea = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  flatMat('#fff', { map: seaTex })
);
sea.rotation.x = -Math.PI / 2;
sea.position.y = -2.6;
cSea.add(sea);
const skyPuffs = [];
for (let i = 0; i < 7; i++) {
  const gp = new THREE.Group();
  cSea.add(gp);
  for (let j = 0; j < 4; j++)
    ellipsoid(
      gp,
      toon('#ffffff', '#d5e4f4', { glow: '#ffffff' }),
      [j * 0.9 - 1.3, (j % 2) * 0.25, 0],
      [0.9, 0.55 + (j % 2) * 0.2, 0.5],
      6
    );
  skyPuffs.push({
    gp,
    x: -14 + i * 5,
    y: 2.2 + hash(i, 61) * 3,
    z: -14 - hash(i, 62) * 10,
  });
}
const cliffs = new THREE.Group();
cSea.add(cliffs);
box(
  cliffs,
  6,
  2.4,
  3,
  toon('#f4f4ec', '#c8c8bc', { glow: '#ffffff' }),
  [0, -1.4, 0],
  8
);
box(cliffs, 6.05, 0.25, 3.05, toon('#6fbf5a', '#3f8a38'), [0, -0.1, 0], 6);
const forest = new THREE.Group();
cSea.add(forest);
box(forest, 9, 0.6, 4, toon('#e8d49a', '#b8a46a'), [0, -2.4, 0], 6);
for (let i = 0; i < 9; i++) {
  const tr = new THREE.Group();
  forest.add(tr);
  tr.position.set(
    -3.5 + i * 0.9 + hash(i, 63) * 0.3,
    -2.1,
    -0.8 + hash(i, 64) * 1.6
  );
  add(
    tr,
    new THREE.ConeGeometry(0.42, 1.4, 16),
    toon('#3faa5a', '#24783a', { glow: '#62c97a' }),
    [0, 0.9, 0],
    6
  );
  add(
    tr,
    new THREE.CylinderGeometry(0.08, 0.1, 0.4, 10),
    toon('#8a5a36', '#5a3820'),
    [0, 0.1, 0],
    4
  );
}
const bal = new THREE.Group();
cSea.add(bal);
{
  const gold = toon('#ffd24a', '#d09a1e', { glow: '#fff0a8', cut: 0 }),
    red = toon('#ff5059', '#c42a3a', { glow: '#ff8a90', cut: 0 }),
    rope = toon('#d8c8a8', '#a8946e'),
    wick = toon('#c99a5a', '#8a6236', { glow: '#e8bc80', cut: 0 }),
    coatM = toon('#3a4472', '#232a52', { glow: '#55609a' }),
    skin = toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 });
  ellipsoid(bal, gold, [0, 0, 0], [1.25, 1.35, 1.25], 9);
  const band = add(
    bal,
    new THREE.TorusGeometry(1.24, 0.09, 12, 60),
    red,
    [0, -0.1, 0],
    5
  );
  band.rotation.x = Math.PI / 2;
  const band2 = add(
    bal,
    new THREE.TorusGeometry(1.08, 0.08, 12, 60),
    red,
    [0, 0.6, 0],
    5
  );
  band2.rotation.x = Math.PI / 2;
  add(
    bal,
    new THREE.CylinderGeometry(0.25, 0.35, 0.3, 20),
    gold,
    [0, -1.38, 0],
    5
  );
  for (const [x, z] of [
    [-0.45, 0.3],
    [0.45, 0.3],
    [-0.45, -0.3],
    [0.45, -0.3],
  ])
    add(
      bal,
      tube([V(x * 1.6, -1.1, z * 1.6), V(x, -2.05, z)], 0.02, 6),
      rope,
      null,
      3
    );
  box(bal, 1.0, 0.5, 0.75, wick, [0, -2.3, 0], 6);
  box(bal, 1.06, 0.08, 0.8, toon('#8a5a36', '#5a3820'), [0, -2.06, 0], 4);
  for (const s of [-1, 1]) {
    ellipsoid(bal, coatM, [s * 0.25, -1.95, 0.1], [0.18, 0.16, 0.16], 5);
    ellipsoid(bal, skin, [s * 0.25, -1.72, 0.12], [0.13, 0.14, 0.13], 5);
    add(
      bal,
      new THREE.CylinderGeometry(0.17, 0.19, 0.08, 3),
      toon('#2a2a3a', '#1a1a28'),
      [s * 0.25, -1.6, 0.12],
      4
    );
  }
}
const items = KIND.map((k) => {
  const gp = new THREE.Group();
  cSea.add(gp);
  if (k === 'bag')
    ellipsoid(
      gp,
      toon('#d8c098', '#a88e64', { glow: '#ecd8b4' }),
      [0, 0, 0],
      [0.16, 0.2, 0.16],
      5
    );
  else if (k === 'box')
    box(gp, 0.3, 0.22, 0.22, toon('#b0703e', '#7a4526'), [0, 0, 0], 5);
  else if (k === 'coat') {
    box(
      gp,
      0.42,
      0.5,
      0.06,
      toon('#3a4472', '#232a52', { glow: '#55609a' }),
      [0, 0, 0],
      5
    );
    for (const s of [-1, 1])
      box(
        gp,
        0.12,
        0.4,
        0.06,
        toon('#3a4472', '#232a52'),
        [s * 0.28, 0.02, 0],
        4
      ).rotation.z = s * 0.5;
  } else {
    const tan = toon('#e8d0a0', '#b89a64', { glow: '#f8e8c4' }),
      sh = new THREE.Shape();
    [
      [-0.24, 0.28],
      [0.24, 0.28],
      [0.3, -0.46],
      [0.11, -0.46],
      [0, -0.02],
      [-0.11, -0.46],
      [-0.3, -0.46],
    ].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y));
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.035);
    add(gp, geo, tan, [0, 0, 0], 6);
    box(gp, 0.52, 0.07, 0.2, toon('#6a4428', '#3e2614'), [0, 0.26, 0], 4);
    box(gp, 0.1, 0.08, 0.22, toon('#ffd24a', '#d09a1e'), [0, 0.26, 0.01], 3);
  }
  return gp;
});
const splashes = THROWS.map(() => {
  const m = ellipsoid(
    cSea,
    flatMat('#ffffff', { transparent: true, opacity: 0.9, depthWrite: false }),
    [0, 0, 0],
    [1, 1, 1],
    4
  );
  return m;
});
function balY(t) {
  const bob = Math.sin(t * 1.6) * 0.06;
  if (t < H4.rew || t >= H4.home) return 0.45 + bob;
  if (t < H4.sink)
    return (
      THREE.MathUtils.lerp(-0.6, 0.8, smooth(H4.dover, H4.sink - 0.3, t)) + bob
    );
  if (t < H4.toss)
    return (
      THREE.MathUtils.lerp(0.8, -0.35, smooth(H4.sink, H4.toss - 0.2, t)) + bob
    );
  if (t < H4.land) {
    const n = THROWS.reduce((a, ti) => a + smooth(ti, ti + 0.5, t), 0);
    return -0.35 + n * 0.17 + bob;
  }
  return THREE.MathUtils.lerp(0.85, 0.1, smooth(H4.land, H4.sky, t)) + bob;
}
function balX(t) {
  return t >= H4.land && t < H4.sky ? -smooth(H4.land, H4.sky, t) * 0.3 : 0;
}
function throwAt(i) {
  return i === 6 && false ? 0 : THROWS[i];
}
function itemPose(i, t) {
  // where thrown item i is at time t; the trousers also fall in the hook
  let t0 = THROWS[i],
    u = t - t0;
  if (KIND[i] === 'pants' && (t < H4.rew || t >= H4.home)) {
    const v = t >= H4.home ? t - H4.end : t;
    u = v + 0.7;
    t0 = -0.7;
  }
  if (u < 0 || (t >= H4.land + 1 && t < H4.home)) return null;
  const y0 = (t0 < 0 ? 0.45 : balY(t0)) - 2.0,
    s = i % 2 ? 1 : -1,
    pants = KIND[i] === 'pants';
  const vx = s * (pants ? 0.9 : 1.3),
    vy = pants ? 0.4 : 1.2,
    gr = pants ? 1.3 : 4.5,
    x = vx * u + (pants ? Math.sin(u * 3) * 0.3 : 0),
    y = y0 + vy * u - (gr * u * u) / 2;
  const hook = t0 < 0;
  return {
    x: hook ? 0.35 + Math.sin(u * 2.4) * 0.35 : x,
    y: hook ? y0 - 0.1 - 0.55 * u * u : y,
    z: hook ? 0.6 + u * 1.5 : 0.6,
    rz: pants ? Math.sin(u * 3) * 0.45 : u * 5 * s,
    splash: y < -2.6 ? u : null,
  };
}
function h4shot(t) {
  if (t >= H4.sky && t < H4.home) {
    // today: a balloon that weighs nothing
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - H4.click;
    setSky({ a: t - H4.click + POP, k, s: 1 });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const push = smooth(H4.sky, H4.click, t);
    cam.position.set(0, 0.12, 9.6 + 1.2 * (1 - push));
    cam.lookAt(0, 0, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.6, 0.7, 0.45).normalize();
  RES.set(W, H);
  seaTex.offset.set(t * 0.05, t * 0.02);
  skyPuffs.forEach((p, i) =>
    p.gp.position.set(((p.x + t * 0.4 + 30) % 30) - 15, p.y, p.z)
  );
  bal.position.set(balX(t), balY(t), 0);
  bal.rotation.z = Math.sin(t * 1.1) * 0.04;
  cliffs.visible = t >= H4.rew && t < H4.sink + 0.5;
  cliffs.position.set(-4.2 - smooth(H4.dover, H4.sink, t) * 4, -0.4, -2.5);
  forest.visible = t >= H4.land && t < H4.sky;
  forest.position.set(6 - smooth(H4.land, H4.sky, t) * 5, -0.3, -2);
  items.forEach((m, i) => {
    const p = itemPose(i, t);
    m.visible = !!p && p.y > -2.7;
    const sp = splashes[i];
    sp.visible = false;
    if (!p) return;
    m.position.set(bal.position.x + p.x, p.y, p.z);
    m.rotation.z = p.rz;
    m.rotation.y = KIND[i] === 'pants' ? Math.sin(t * 5) * 0.5 : 0;
    m.scale.setScalar(KIND[i] === 'pants' ? 1.7 : 1.4);
    if (p.splash !== null) {
      const e = clamp(p.y < -2.6 ? (-2.6 - p.y) / 2 : 0);
      sp.visible = e < 1;
      sp.position.set(bal.position.x + p.x, -2.6, p.z);
      sp.scale.set(0.15 + e * 0.6, 0.25 * (1 - e) + 0.02, 0.15 + e * 0.6);
      sp.material.opacity = 0.9 * (1 - e);
    }
  });
  const u = t >= H4.home ? t - H4.end : t,
    near = t < H4.rew || t >= H4.home ? 1 - smooth(-1, 2.4, u) * 0.15 : 0;
  cCam.position.set(0.2, 0.7 - near * 1.2, 13 - near * 3.5);
  cCam.lookAt(0, 0.1 - near * 1.5, 0);
  return [cSea, cCam];
}
function h4words(t) {
  if (t < H4.rew || t >= H4.home)
    pair(
      t,
      'HE THREW OUT HIS',
      t >= H4.home ? H4.home + 0.15 : -1,
      'TROUSERS TO CROSS THE SEA.',
      t >= H4.home ? H4.home + 0.4 : -1
    );
  else if (t < H4.dover) {
    const k = (t - H4.rew) / (H4.dover - H4.rew);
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
  } else if (t < H4.sink) {
    pair(
      t,
      'THE FIRST BALLOON FLIGHT',
      H4.dover + 0.1,
      'OVER THE CHANNEL.',
      H4.dover + 0.6
    );
    pill(
      'Dover, 7 January 1785',
      1700,
      spring(t - H4.dover - 0.8),
      '#ffffff',
      NAVY,
      46
    );
  } else if (t < H4.toss)
    pair(
      t,
      'HALFWAY, IT SANK',
      H4.sink + 0.1,
      'TOWARD THE WAVES.',
      H4.sink + 0.6
    );
  else if (t < H4.land) {
    pair(
      t,
      'SO THEY THREW OUT',
      H4.toss + 0.1,
      t < THROWS[6] ? 'EVERYTHING.' : 'EVEN HIS TROUSERS.',
      t < THROWS[6] ? H4.toss + 0.5 : THROWS[6]
    );
  } else if (t < H4.sky) {
    pair(
      t,
      'THEY MADE IT TO FRANCE.',
      H4.land + 0.1,
      'MINUS HIS TROUSERS.',
      H4.land + 0.6
    );
    pill(
      'A forest near Guînes, about 2.5 hours later',
      1700,
      spring(t - H4.land - 0.8),
      '#ffffff',
      NAVY,
      40
    );
  } else {
    const k = t - H4.click;
    pair(
      t,
      'EVERY GRAM PULLS',
      H4.sky + 0.15,
      k < 0 ? 'A BALLOON DOWN.' : 'OURS WEIGH NOTHING.',
      k < 0 ? H4.sky + 0.6 : H4.click + 0.1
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
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1700,
      spring(k - 0.6),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > H4.home - 0.25 && t < H4.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H4.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h4sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const wind = (a, b) => air(a, b - a, 300, 800, 0.05, 1.5),
    toss = (at) => {
      air(at, 0.3, 800, 2600, 0.1, 1);
      tone(500, at, 0.1, 0.05, 'triangle', 800);
    },
    plop = (at) => {
      air(at, 0.4, 1800, 300, 0.12, 0.8);
      tone(180, at, 0.15, 0.12, 'sine', 90);
    };
  wind(0, H4.rew);
  tone(900, 0.05, 0.6, 0.05, 'triangle', 300);
  plop(1.25);
  air(H4.rew, H4.dover - H4.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 8; i++)
    tone(1600 - i * 120, H4.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  wind(H4.dover, H4.toss);
  tone(300, H4.sink + 0.2, 2.8, 0.06, 'triangle', 110);
  THROWS.forEach((ti, i) => {
    toss(ti);
    plop(ti + (KIND[i] === 'pants' ? 1.6 : 0.95));
    pluck(392 + i * 50, ti + 0.1, 0.08);
  });
  tone(700, THROWS[6] + 0.05, 0.3, 0.1, 'triangle', 1100);
  [523, 659, 784].forEach((f, i) => pluck(f, H4.land + 0.3 + i * 0.12, 0.1));
  air(H4.sky - 0.3, 0.7, 500, 2200, 0.12, 1.4);
  tone(1800, H4.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H4.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, H4.click + 0.4 + i * 0.1, 0.09)
  );
  wind(H4.home, H4.end);
}
const FILM = { shot: h4shot, words: h4words, sound: h4sound };
