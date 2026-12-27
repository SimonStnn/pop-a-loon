/* Film E4: George Washington signed a pass for a balloonist (Blanchard, 9 January 1793). LENGTH: 24 */
const E4 = {
  rew: 2.2,
  phil: 2.8,
  steer: 6.4,
  pass: 9.6,
  map: 12.8,
  land: 16.2,
  sky: 19.2,
  click: 20.9,
  card: 21.9,
  home: 22.6,
  end: 24,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const eF = new THREE.Scene();
eF.background = new THREE.Color('#a9d4f2');
const eCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
const GROUND = -2.55;
{
  const grass = add(
    eF,
    new THREE.PlaneGeometry(200, 200),
    toon('#7cc865', '#4f9a44'),
    [0, GROUND, 0],
    0
  );
  grass.rotation.x = -Math.PI / 2;
}
const hills = new THREE.Group();
eF.add(hills);
for (let i = 0; i < 6; i++)
  ellipsoid(
    hills,
    toon('#66b356', '#3f8a38', { glow: '#8ad874' }),
    [-14 + i * 6, GROUND, -22 - hash(i, 3) * 6],
    [5, 2 + hash(i, 4) * 1.5, 3],
    6
  );
const yard = new THREE.Group();
eF.add(yard);
{
  const brick = toon('#c96a4a', '#8e4430', { glow: '#e08a68' });
  box(yard, 9, 1.6, 0.4, brick, [0, GROUND + 0.8, -3], 6);
  for (const s of [-1, 1])
    box(yard, 0.4, 1.6, 5, brick, [s * 4.5, GROUND + 0.8, -0.6], 6);
  const cols = [
    '#ff5059',
    '#21b8a6',
    '#7f6bd0',
    '#ffd400',
    '#3a4472',
    '#ff7f86',
  ];
  for (let i = 0; i < 26; i++) {
    const x = -4 + (i % 13) * 0.66 + hash(i, 5) * 0.2,
      z = -2.4 + Math.floor(i / 13) * 0.5;
    ellipsoid(
      yard,
      toon(cols[i % 6], cols[i % 6], { cut: 0 }),
      [x, GROUND + 0.25, z],
      [0.17, 0.25, 0.17],
      4
    );
    ellipsoid(
      yard,
      toon('#ffcfa3', '#eba678'),
      [x, GROUND + 0.6, z],
      [0.12, 0.13, 0.12],
      4
    );
  }
}
const bal = new THREE.Group();
eF.add(bal);
{
  const gold = toon('#ffd24a', '#d09a1e', { glow: '#fff0a8', cut: 0 }),
    red = toon('#ff5059', '#c42a3a', { glow: '#ff8a90', cut: 0 }),
    rope = toon('#d8c8a8', '#a8946e'),
    wick = toon('#c99a5a', '#8a6236', { glow: '#e8bc80', cut: 0 });
  ellipsoid(bal, gold, [0, 0, 0], [1.25, 1.35, 1.25], 9);
  for (const [y, r] of [
    [-0.1, 1.24],
    [0.6, 1.08],
  ])
    add(
      bal,
      new THREE.TorusGeometry(r, 0.08, 12, 60),
      red,
      [0, y, 0],
      5
    ).rotation.x = Math.PI / 2;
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
  ellipsoid(
    bal,
    toon('#3a4472', '#232a52', { glow: '#55609a' }),
    [0, -1.92, 0.1],
    [0.2, 0.18, 0.17],
    5
  );
  ellipsoid(
    bal,
    toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 }),
    [0, -1.68, 0.12],
    [0.14, 0.15, 0.14],
    5
  );
  const hatG = new THREE.Group();
  bal.add(hatG);
  hatG.position.set(0, -1.54, 0.12);
  add(
    hatG,
    new THREE.CylinderGeometry(0.24, 0.24, 0.05, 3),
    toon('#1e2238', '#10121e'),
    [0, 0, 0],
    4
  ).rotation.y = Math.PI / 6;
  add(
    hatG,
    new THREE.CylinderGeometry(0.1, 0.13, 0.12, 12),
    toon('#1e2238', '#10121e'),
    [0, 0.07, 0],
    4
  );
}
function farmer(x, shirt) {
  const f = new THREE.Group();
  eF.add(f);
  f.position.set(x, GROUND, 0.6);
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
      [0.025, 0.035, 0.02],
      3
    );
  return f;
}
const fA = farmer(-1.4, '#4a7ac8'),
  fB = farmer(1.45, '#c86a3a');
function e4u(t) {
  return t >= E4.home ? t - E4.end : t;
}
function landing(u) {
  // u from about -1.4 (falling) to 3: the basket drops, bounces, settles
  const y =
    u < 0.2
      ? 2.4 * Math.pow(Math.max(0, (0.2 - u) / 1.6), 1.6)
      : Math.abs(Math.sin((u - 0.2) * 9)) * 0.35 * Math.exp(-(u - 0.2) * 5);
  return y;
}
let manPx = [W / 2, H / 2];
function e4shot(t) {
  if (t >= E4.sky && t < E4.home) {
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - E4.click;
    setSky({
      a: k < 0 ? POP - 0.6 - (E4.click - t) * 0.2 : t - E4.click + POP,
      k,
      dy: -2.6 * (1 - smooth(E4.sky, E4.sky + 1.1, t)),
    });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
    manPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
    cam.position.set(sh, 0.12 + sh, 9.6);
    cam.lookAt(sh, sh, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.6, 0.7, 0.45).normalize();
  RES.set(W, H);
  const field = t < E4.rew || t >= E4.home || (t >= E4.land && t < E4.sky),
    u = t >= E4.land && t < E4.sky ? 3 : e4u(t);
  yard.visible = !field;
  hills.visible = true;
  fA.visible = fB.visible = field;
  let by = 0,
    bx = 0,
    tilt = Math.sin(t * 1.3) * 0.03;
  if (field) {
    by = GROUND + 2.55 + landing(u);
    const jump =
        u > 0.2 && u < 0.7 ? Math.sin(((u - 0.2) / 0.5) * Math.PI) * 0.35 : 0,
      lean =
        t >= E4.land && t < E4.sky
          ? smooth(E4.land + 1.2, E4.land + 2.0, t)
          : 0;
    fA.position.set(-1.4 - jump * 0.6 + lean * 0.35, GROUND + jump, 0.6);
    fB.position.set(1.45 + jump * 0.6 - lean * 0.35, GROUND + jump * 0.8, 0.6);
    fA.rotation.z = -jump * 0.5 - lean * 0.15;
    fB.rotation.z = jump * 0.5 + lean * 0.15;
    fA.rotation.y = 0.4;
    fB.rotation.y = -0.4;
  } else if (t < E4.steer)
    by = GROUND + 2.55 + smooth(E4.phil + 0.6, E4.steer + 1, t) * 2.2;
  else {
    const w = smooth(E4.steer + 0.6, E4.pass, t);
    by = GROUND + 2.55 + 2.2 + w * 0.8;
    bx = Math.sin(w * 7) * 1.2 * w;
    tilt = Math.cos(w * 7) * 0.2 * w;
  }
  bal.position.set(bx, by, 0);
  bal.rotation.z = tilt;
  const cy = field ? -1.45 : GROUND + 1.3 + (by - GROUND - 2.55) * 0.45;
  eCam.position.set(0, cy + 1.0, field ? 13.5 : 12);
  eCam.lookAt(0, cy, 0);
  eCam.updateMatrixWorld();
  const m = new THREE.Vector3(bx, by - 1.68, 0.12).project(eCam);
  manPx = [((m.x + 1) / 2) * W, ((1 - m.y) / 2) * H];
  return [eF, eCam];
}
function letter(x, y, s, rot, signK) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#fbf1d6';
  g.beginPath();
  g.rect(-210, -270, 420, 540);
  g.fill();
  g.stroke();
  g.strokeStyle = '#9a8a6a';
  g.lineWidth = 6;
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.moveTo(-160, -170 + i * 52);
    for (let x = -160; x < 160 - (i === 6 ? 120 : 0); x += 20)
      g.lineTo(x, -170 + i * 52 + Math.sin(x * 0.2 + i) * 5);
    g.stroke();
  }
  if (signK > 0) {
    g.save();
    g.strokeStyle = NAVY;
    g.lineWidth = 7;
    g.beginPath();
    const n = Math.floor(40 * signK);
    for (let i = 0; i <= n; i++) {
      const q = i / 40,
        sx = -40 + q * 190,
        sy = 200 + Math.sin(q * 25) * 16 * (1 - q * 0.4);
      i ? g.lineTo(sx, sy) : g.moveTo(sx, sy);
    }
    g.stroke();
    g.restore();
  }
  g.fillStyle = '#d3343e';
  g.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      r = i % 2 ? 44 : 52;
    g.lineTo(-120 + Math.cos(a) * r, 190 + Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.stroke();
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
function mapView(t) {
  const k = smooth(E4.map + 0.6, E4.land - 0.5, t),
    a =
      smooth(E4.map, E4.map + 0.3, t) * (1 - smooth(E4.land - 0.2, E4.land, t));
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.fillStyle = '#f3e7c4';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#e4d3a4';
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    g.arc(
      hash(i, 21) * W,
      700 + hash(i, 22) * 1200,
      20 + hash(i, 23) * 40,
      0,
      7
    );
    g.fill();
  }
  g.strokeStyle = '#6fb6e0';
  g.lineWidth = 120;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(640, 640);
  g.bezierCurveTo(520, 1000, 700, 1250, 500, 1900);
  g.stroke();
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.globalAlpha = a * 0.3;
  g.stroke();
  g.globalAlpha = a;
  g.font = '600 46px Fredoka';
  g.fillStyle = NAVY;
  g.textAlign = 'center';
  g.fillText('PENNSYLVANIA', 300, 1720);
  g.fillText('NEW JERSEY', 830, 820);
  g.save();
  g.translate(600, 1380);
  g.rotate(-1.35);
  g.font = '600 36px Fredoka';
  g.fillStyle = '#ffffff';
  g.fillText('Delaware River', 0, 12);
  g.restore();
  const P = [330, 1060],
    D = [840, 1330],
    ctrl = [600, 880],
    pt = (q) => [
      (1 - q) ** 2 * P[0] + 2 * (1 - q) * q * ctrl[0] + q * q * D[0],
      (1 - q) ** 2 * P[1] + 2 * (1 - q) * q * ctrl[1] + q * q * D[1],
    ];
  g.setLineDash([26, 20]);
  g.strokeStyle = '#ff5059';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const q = (i / 40) * k,
      [x, y] = pt(q);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.setLineDash([]);
  for (const [x, y, s, al] of [
    [...P, 'Philadelphia', 'right'],
    [...D, 'Deptford', 'left'],
  ]) {
    g.fillStyle = '#ffffff';
    g.strokeStyle = NAVY;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(x, y, 18, 0, 7);
    g.fill();
    g.stroke();
    g.font = '600 44px Fredoka';
    g.fillStyle = NAVY;
    g.textAlign = al === 'right' ? 'left' : 'right';
    g.fillText(s, x + (al === 'right' ? -40 : 40), y + 70);
  }
  const [bx, by] = pt(k);
  g.save();
  g.translate(bx, by - 40 + Math.sin(t * 4) * 6);
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffd24a';
  g.beginPath();
  g.arc(0, -30, 46, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#c99a5a';
  g.fillRect(-18, 30, 36, 24);
  g.strokeRect(-18, 30, 36, 24);
  g.beginPath();
  g.moveTo(-26, 4);
  g.lineTo(-14, 30);
  g.moveTo(26, 4);
  g.lineTo(14, 30);
  g.stroke();
  g.restore();
  const mins = Math.round(46 * k);
  g.textAlign = 'center';
  g.font = '120px "Lilita One"';
  g.lineWidth = 18;
  g.strokeStyle = NAVY;
  g.strokeText(`${mins} MIN`, W / 2, 1560 + 100);
  g.fillStyle = '#ffd400';
  g.fillText(`${mins} MIN`, W / 2, 1560 + 100);
  g.restore();
}
function e4words(t) {
  const u = e4u(t);
  if (t < E4.rew || t >= E4.home) {
    const lk = spring(u - 0.55);
    if (lk > 0.01)
      letter(
        manPx[0] + 40,
        manPx[1] - 200 - lk * 60,
        0.55 * lk,
        -0.08 + Math.sin(u * 5) * 0.03,
        1
      );
    if (u > 0.2 && u < 0.6) {
      const e = (u - 0.2) / 0.4;
      g.save();
      g.globalAlpha = 1 - e;
      g.fillStyle = '#e8d8b0';
      g.strokeStyle = NAVY;
      g.lineWidth = 6;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI,
          r = 40 + e * 220;
        g.beginPath();
        g.arc(
          manPx[0] + Math.cos(a) * r * 1.6,
          manPx[1] + 420 + Math.sin(a) * r * 0.35,
          30 * (1 - e * 0.5),
          0,
          7
        );
        g.fill();
        g.stroke();
      }
      g.restore();
    }
    pair(
      t,
      'GEORGE WASHINGTON SIGNED',
      t >= E4.home ? E4.home + 0.15 : -1,
      'A PASS FOR A BALLOONIST.',
      t >= E4.home ? E4.home + 0.4 : -1
    );
  } else if (t < E4.phil) {
    const k = (t - E4.rew) / (E4.phil - E4.rew);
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
  } else if (t < E4.steer) {
    pair(t, 'PHILADELPHIA,', E4.phil + 0.05, '9 JANUARY 1793.', E4.phil + 0.45);
    pill(
      'The first balloon flight in the US',
      1780,
      spring(t - E4.phil - 1.1),
      '#ffffff',
      NAVY,
      44
    );
  } else if (t < E4.pass) {
    pair(t, 'BUT A BALLOON', E4.steer + 0.05, "CAN'T STEER.", E4.steer + 0.45);
    const w = smooth(E4.steer + 0.4, E4.pass, t);
    g.save();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 14;
    g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.9 + i / 4) % 1,
        y = 900 + i * 180,
        x = -200 + q * (W + 400);
      g.globalAlpha = w * Math.sin(q * Math.PI);
      g.beginPath();
      g.moveTo(x - 160, y);
      g.lineTo(x, y);
      g.arc(x, y - 40, 40, Math.PI / 2, -Math.PI / 2, true);
      g.stroke();
    }
    g.restore();
    pill(
      'He could not know where he would land',
      1780,
      spring(t - E4.steer - 1.0),
      '#ffffff',
      NAVY,
      42
    );
  } else if (t < E4.map) {
    const k = spring(t - E4.pass - 0.1);
    g.save();
    g.fillStyle = `rgba(30,40,90,${0.45 * clamp(k)})`;
    g.fillRect(0, 0, W, H);
    g.restore();
    letter(
      W / 2,
      1200,
      1.3 * k,
      -0.04,
      smooth(E4.pass + 0.8, E4.pass + 2.0, t)
    );
    pair(
      t,
      'SO THE PRESIDENT',
      E4.pass + 0.05,
      'WROTE HIM A PASS.',
      E4.pass + 0.45
    );
    if (t > E4.pass + 0.8 && t < E4.pass + 2.2) {
      const q = smooth(E4.pass + 0.8, E4.pass + 2.0, t),
        x = W / 2 + (-40 + q * 190) * 1.3,
        y = 1200 + (200 + Math.sin(q * 25) * 12) * 1.3;
      g.save();
      g.translate(x, y);
      g.rotate(-0.6);
      g.fillStyle = '#ffffff';
      g.strokeStyle = NAVY;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(30, -120, 110, -260);
      g.quadraticCurveTo(40, -150, 0, 0);
      g.fill();
      g.stroke();
      g.restore();
    }
    pill(
      '"Help him", from President Washington',
      1820,
      spring(t - E4.pass - 2.1),
      '#ffffff',
      NAVY,
      42
    );
  } else if (t < E4.land) {
    mapView(t);
    pair(t, 'HE FLEW', E4.map + 0.05, 'INTO NEW JERSEY.', E4.map + 0.45);
  } else if (t < E4.sky) {
    const lk = spring(t - E4.land - 0.2);
    letter(
      manPx[0] + 40,
      manPx[1] - 260,
      0.55 * lk,
      -0.08 + Math.sin(t * 5) * 0.03,
      1
    );
    pair(
      t,
      "THEY COULDN'T READ IT,",
      E4.land + 0.05,
      'BUT THEY KNEW THE NAME.',
      E4.land + 0.9
    );
    pill(
      'Back in Philadelphia the same evening',
      1820,
      spring(t - E4.land - 1.6),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - E4.click;
    pair(
      t,
      '234 YEARS LATER,',
      E4.sky + 0.1,
      k < 0 ? 'BALLOONS STILL DRIFT.' : 'OURS NEED NO PASS.',
      k < 0 ? E4.sky + 0.5 : E4.click + 0.05
    );
    if (k > -1.3 && k < 0.5) {
      const uu = smooth(-1.3, -0.2, k),
        [x, y] = manPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = manPx;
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
      spring(t - E4.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > E4.home - 0.25 && t < E4.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - E4.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function e4sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const thud = (at) => {
      tone(90, at, 0.3, 0.3, 'sine', 45);
      air(at, 0.35, 900, 200, 0.2, 0.8);
    },
    fanfare = (at) =>
      [392, 523, 659, 784].forEach((f, i) => {
        tone(f, at + i * 0.11, 0.18, 0.06, 'square');
        pluck(f, at + i * 0.11, 0.06);
      });
  air(0, 0.25, 600, 1800, 0.06, 1);
  thud(0.2);
  tone(700, 0.3, 0.1, 0.05, 'triangle', 1000);
  tone(760, 0.4, 0.1, 0.05, 'triangle', 1100);
  tone(900, 0.55, 0.25, 0.06, 'triangle', 1300);
  air(E4.rew, E4.phil - E4.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, E4.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  fanfare(E4.phil + 0.1);
  for (let i = 0; i < 12; i++)
    air(E4.phil + 0.6 + i * 0.1, 0.08, 1500, 2500, 0.05, 1);
  air(E4.steer + 0.3, E4.pass - E4.steer - 0.3, 300, 900, 0.09, 1.5);
  tone(330, E4.steer + 0.4, 0.4, 0.06, 'triangle', 220);
  air(E4.pass, 0.3, 800, 2500, 0.1, 1);
  for (let i = 0; i < 20; i++)
    air(
      E4.pass + 0.8 + i * 0.06,
      0.05,
      3000 + 1000 * hash(i, 9),
      5000,
      0.05,
      1
    );
  tone(150, E4.pass + 2.0, 0.12, 0.15, 'sine', 90);
  air(E4.map + 0.6, 2.8, 400, 900, 0.05, 1.4);
  [523, 659, 784].forEach((f, i) => pluck(f, E4.land - 0.6 + i * 0.1, 0.09));
  tone(500, E4.land + 0.3, 0.2, 0.05, 'triangle', 380);
  [392, 494, 587, 784].forEach((f, i) =>
    pluck(f, E4.land + 1.0 + i * 0.12, 0.09)
  );
  air(E4.sky, 1.1, 500, 2200, 0.12, 1.4);
  tone(1800, E4.click - 0.03, 0.02, 0.2, 'square', 900);
  play(E4.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, E4.click + 0.4 + i * 0.1, 0.09)
  );
  air(E4.home + 0.6, E4.end - E4.home - 0.6, 600, 1800, 0.06, 1);
}
const FILM = { shot: e4shot, words: e4words, sound: e4sound };
