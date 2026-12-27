/* Film H5: his landing plan was popping the balloons (Larry Walters, 2 July 1982). LENGTH: 24.8 */
const H5 = {
  rew: 2.2,
  yard: 2.8,
  snap: 6.0,
  high: 9.0,
  shoot: 12.0,
  drop: 15.0,
  line: 17.0,
  sky: 20.0,
  click: 21.6,
  card: 22.6,
  home: 23.4,
  end: 24.8,
};
const SHOTS = [12.5, 13.2, 13.9, 14.5],
  HOOKSHOT = 0.55;
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const lc = new THREE.Scene();
const lcSky = new THREE.Color();
const lCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 300);
const GR = -2.4;
const ground = new THREE.Group();
lc.add(ground);
{
  const g0 = add(
    ground,
    new THREE.PlaneGeometry(300, 300),
    toon('#86c86a', '#5a9a48'),
    [0, GR, 0],
    0
  );
  g0.rotation.x = -Math.PI / 2;
  box(ground, 9, 1.2, 0.12, toon('#d9b27a', '#a8834e'), [0, GR + 0.6, -2.4], 6);
  for (let i = 0; i < 10; i++)
    box(
      ground,
      0.12,
      1.35,
      0.16,
      toon('#c79a5e', '#8a6636'),
      [-4.4 + i * 0.98, GR + 0.65, -2.3],
      4
    );
  const house = new THREE.Group();
  ground.add(house);
  house.position.set(4.2, GR, -5);
  box(
    house,
    4,
    2.6,
    3,
    toon('#f4e3c4', '#c8b088', { glow: '#fff4dc' }),
    [0, 1.3, 0],
    8
  );
  const roof = add(
    house,
    new THREE.ConeGeometry(3.1, 1.4, 4),
    toon('#d3604a', '#9a3a2a'),
    [0, 3.3, 0],
    6
  );
  roof.rotation.y = Math.PI / 4;
  const jeep = new THREE.Group();
  ground.add(jeep);
  jeep.position.set(-2.6, GR, -0.6);
  box(
    jeep,
    1.8,
    0.7,
    1.0,
    toon('#5f7d3a', '#3d5424', { glow: '#7f9d58' }),
    [0, 0.65, 0],
    6
  );
  box(jeep, 0.9, 0.5, 0.95, toon('#5f7d3a', '#3d5424'), [-0.2, 1.2, 0], 5);
  for (const x of [-0.6, 0.6])
    for (const z of [-0.5, 0.5])
      add(
        jeep,
        new THREE.CylinderGeometry(0.27, 0.27, 0.2, 18),
        toon('#2a2a33', '#16161e'),
        [x, 0.27, z],
        4
      ).rotation.x = Math.PI / 2;
}
const town = new THREE.Group();
lc.add(town);
{
  const tg = add(
    town,
    new THREE.PlaneGeometry(300, 300),
    toon('#86c86a', '#5a9a48'),
    [0, GR, 0],
    0
  );
  tg.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 2; i++)
    box(
      town,
      40,
      0.02,
      0.8,
      toon('#9aa2b2', '#6a7282'),
      [0, GR + 0.01, -2.4 + i * 4],
      0
    );
  const roofs = ['#d3604a', '#6a8ac8', '#e0a040', '#7fb06a'];
  for (let i = 0; i < 7; i++) {
    const h = new THREE.Group();
    town.add(h);
    h.position.set(-6 + i * 2, GR, -4 - (i % 2) * 2);
    box(
      h,
      1.6,
      1.4,
      1.6,
      toon('#f4e3c4', '#c8b088', { glow: '#fff4dc' }),
      [0, 0.7, 0],
      6
    );
    const r = add(
      h,
      new THREE.ConeGeometry(1.3, 0.8, 4),
      toon(roofs[i % 4], roofs[i % 4]),
      [0, 1.8, 0],
      5
    );
    r.rotation.y = Math.PI / 4;
    h.userData.win = box(
      h,
      0.4,
      0.4,
      0.05,
      toon('#ffe27a', '#e0b040', { glow: '#fff4b0', cut: 0 }),
      [0.3, 0.8, 0.82],
      3
    );
  }
  for (const x of [-2.2, 2.2]) {
    box(
      town,
      0.18,
      4.6,
      0.18,
      toon('#8a6236', '#5a3820'),
      [x, GR + 2.3, 0.5],
      5
    );
    box(
      town,
      1.2,
      0.12,
      0.12,
      toon('#8a6236', '#5a3820'),
      [x, GR + 4.4, 0.5],
      4
    );
  }
  for (const dy of [0, 0.25])
    add(
      town,
      tube(
        [
          V(-6, GR + 4.48 - dy, 0.5),
          V(-2.2, GR + 4.48 - dy, 0.5),
          V(0, GR + 4.2 - dy, 0.5),
          V(2.2, GR + 4.48 - dy, 0.5),
          V(6, GR + 4.48 - dy, 0.5),
        ],
        0.025,
        30
      ),
      toon('#2a2a33', '#16161e'),
      null,
      3
    );
}
const cloudsL = [];
for (let i = 0; i < 9; i++) {
  const gp = new THREE.Group();
  lc.add(gp);
  for (let j = 0; j < 4; j++)
    ellipsoid(
      gp,
      toon('#ffffff', '#d5e4f4', { glow: '#ffffff' }),
      [j * 0.9 - 1.3, (j % 2) * 0.25, 0],
      [0.9, 0.55 + (j % 2) * 0.2, 0.5],
      6
    );
  cloudsL.push({
    gp,
    x: -7 + hash(i, 71) * 14,
    y: hash(i, 72) * 30,
    z: -6 - hash(i, 73) * 8,
  });
}
const jet = new THREE.Group();
lc.add(jet);
{
  const wm = toon('#f4f6fa', '#b8c2d2', { glow: '#ffffff' });
  const body = add(
    jet,
    new THREE.CapsuleGeometry(0.28, 3.2, 8, 16),
    wm,
    [0, 0, 0],
    6
  );
  body.rotation.z = Math.PI / 2;
  box(jet, 0.7, 0.08, 3.6, wm, [0.2, -0.05, 0], 5);
  box(jet, 0.5, 0.8, 0.08, toon('#ff5059', '#c42a3a'), [-1.7, 0.45, 0], 4);
  box(jet, 0.35, 0.06, 1.3, wm, [-1.6, 0.05, 0], 4);
}
const rig = new THREE.Group();
lc.add(rig);
{
  const alu = toon('#d8dde6', '#9aa2b2', { glow: '#ffffff' }),
    web = toon('#3faa5a', '#24783a', { glow: '#62c97a' }),
    web2 = toon('#ffffff', '#c8d2dc');
  for (let i = 0; i < 5; i++)
    box(
      rig,
      1.0,
      0.07,
      0.15,
      i % 2 ? web2 : web,
      [0, -0.02, -0.3 + i * 0.15],
      4
    );
  for (let i = 0; i < 5; i++) {
    const s = box(
      rig,
      1.0,
      0.15,
      0.07,
      i % 2 ? web2 : web,
      [0, 0.1 + i * 0.15, -0.42],
      4
    );
    s.rotation.x = -0.25;
  }
  for (const x of [-0.52, 0.52]) {
    add(
      rig,
      tube(
        [V(x, -0.55, 0.35), V(x, 0, 0.35), V(x, 0, -0.38), V(x, 0.85, -0.6)],
        0.035,
        10
      ),
      alu,
      null,
      4
    );
    add(
      rig,
      tube([V(x, -0.55, -0.38), V(x, 0, -0.38)], 0.035, 4),
      alu,
      null,
      4
    );
    add(
      rig,
      tube([V(x, 0.35, 0.3), V(x, 0.35, -0.38)], 0.035, 4),
      alu,
      null,
      4
    );
  }
  ellipsoid(
    rig,
    toon('#e0884a', '#a85a2a', { glow: '#f0a870' }),
    [0, 0.35, -0.12],
    [0.28, 0.36, 0.24],
    6
  );
  ellipsoid(
    rig,
    toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 }),
    [0, 0.88, -0.08],
    [0.18, 0.19, 0.18],
    6
  );
  box(rig, 0.38, 0.1, 0.4, toon('#2a4a8a', '#1a2e5a'), [0, 1.04, -0.06], 4);
  box(rig, 0.3, 0.04, 0.22, toon('#2a4a8a', '#1a2e5a'), [0, 1.0, 0.18], 3);
  for (const s of [-1, 1]) {
    ellipsoid(
      rig,
      toon('#3a4472', '#232a52'),
      [s * 0.12, -0.05, 0.25],
      [0.12, 0.1, 0.3],
      4
    );
    ellipsoid(
      rig,
      toon('#3a4472', '#232a52'),
      [s * 0.12, -0.35, 0.5],
      [0.1, 0.28, 0.1],
      4
    );
  }
}
const gun = new THREE.Group();
lc.add(gun);
box(gun, 0.7, 0.08, 0.08, toon('#2a2a33', '#16161e'), [0.2, 0, 0], 4);
box(gun, 0.3, 0.12, 0.1, toon('#8a5a36', '#5a3820'), [-0.2, -0.02, 0], 4);
box(gun, 0.08, 0.2, 0.08, toon('#8a5a36', '#5a3820'), [-0.1, -0.12, 0], 4);
const CL = [];
{
  const cols = ['#f6f1e4', '#efe6cf', '#fbf8ef', '#e8dcc0'];
  let n = 0;
  for (let ring = 0; ring < 4; ring++) {
    const cnt = [7, 12, 14, 9][ring],
      y = 2.3 + ring * 0.55,
      rad = [0.55, 1.05, 1.35, 0.85][ring];
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + ring,
        m = ellipsoid(
          rig,
          toon(cols[n % 4], '#b8a888', { glow: '#ffffff', cut: 0 }),
          [Math.cos(a) * rad, y + hash(n, 75) * 0.2, Math.sin(a) * rad * 0.6],
          [0.34, 0.4, 0.34],
          6
        );
      CL.push({ m, p: m.position.clone() });
      n++;
    }
  }
}
const strings = add(
  rig,
  new THREE.BufferGeometry(),
  new THREE.LineBasicMaterial({ color: NAVY }),
  null,
  0
);
{
  const pts = [];
  CL.forEach((c) =>
    pts.push(
      new THREE.Vector3(0, 0.95, -0.3),
      c.p.clone().add(new THREE.Vector3(0, -0.38, 0))
    )
  );
  strings.geometry.setFromPoints(pts);
}
const SHOT_IDX = [3, 12, 17, 25],
  HOOK_IDX = 30;
function h5u(t) {
  return t >= H5.home ? t - H5.end : t;
}
function alt(t) {
  // altitude in scene units of the chair
  const hook = t < H5.rew || t >= H5.home;
  if (hook) return 30;
  if (t < H5.snap) return 0.15 * smooth(H5.yard + 1.4, H5.snap, t);
  if (t < H5.shoot) return 0.15 + 29.85 * smooth(H5.snap, H5.high + 1.6, t);
  if (t < H5.line) return 30 - 22 * smooth(H5.shoot, H5.line, t);
  return 8 - 3.4 * smooth(H5.line, H5.line + 1.2, t);
}
let gunPx = [W / 2, H / 2],
  chairPx = [W / 2, H / 2];
function h5shot(t) {
  if (t >= H5.sky && t < H5.home) {
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - H5.click;
    setSky({
      a: k < 0 ? POP - 0.6 - (H5.click - t) * 0.2 : t - H5.click + POP,
      k,
      dy: -2.6 * (1 - smooth(H5.sky, H5.sky + 1.1, t)),
    });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
    chairPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
    cam.position.set(sh, 0.12 + sh, 9.6);
    cam.lookAt(sh, sh, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.6, 0.7, 0.45).normalize();
  RES.set(W, H);
  const A = alt(t),
    u = h5u(t),
    hi = clamp(A / 30);
  lcSky.set('#a9d4f2').lerp(new THREE.Color('#5d9ee0'), hi);
  lc.background = lcSky;
  const yardOn = t >= H5.rew && t < H5.high,
    townOn = t >= H5.drop && t < H5.sky;
  ground.visible = yardOn;
  town.visible = townOn;
  const lineDrop = townOn ? smooth(H5.line, H5.line + 1.2, t) : 0,
    ry = townOn
      ? GR + 4.25 + 0.55 + 2.2 * (1 - smooth(H5.drop, H5.line + 1.2, t))
      : GR + 0.55 + A,
    sway = Math.sin(t * 1.4) * 0.05;
  const snap =
    t >= H5.snap && t < H5.high
      ? 0.25 * Math.exp(-(t - H5.snap) * 6) * Math.sin((t - H5.snap) * 30)
      : 0;
  rig.position.set(townOn ? -0.4 * (1 - lineDrop) : 0, ry, 0);
  rig.rotation.z = sway + snap;
  rig.rotation.y = 0.35;
  CL.forEach((c, i) => {
    const gone =
      (SHOT_IDX.includes(i) &&
        t >= SHOTS[SHOT_IDX.indexOf(i)] &&
        t < H5.home &&
        t >= H5.rew) ||
      (t >= H5.drop && t < H5.home && SHOT_IDX.includes(i)) ||
      (i === HOOK_IDX &&
        (t < H5.rew ? u >= HOOKSHOT : t >= H5.home ? u >= HOOKSHOT : false));
    c.m.visible = !gone;
    c.m.position.set(
      c.p.x + Math.sin(t * 2 + i) * 0.03,
      c.p.y + Math.cos(t * 1.7 + i) * 0.03,
      c.p.z
    );
  });
  cloudsL.forEach((c, i) => {
    const y = ((((c.y - A * 1.2) % 30) + 30) % 30) - 12;
    c.gp.position.set(c.x + Math.sin(t * 0.2 + i) * 0.3, ry + y * 0.6, c.z);
    c.gp.visible = !yardOn || A > 1;
  });
  const jetK =
    t < H5.rew || t >= H5.home
      ? (u + 1.4) / 3.6
      : t >= H5.high && t < H5.shoot
        ? (t - H5.high) / 3
        : -1;
  jet.visible = jetK >= 0 && jetK <= 1;
  jet.position.set(9 - jetK * 18, ry + 2.4, -9);
  jet.rotation.y = 0;
  const gunFall = t >= H5.drop && t < H5.line + 1 ? t - H5.drop - 0.5 : -1;
  gun.visible =
    (t >= H5.shoot && t < H5.line + 1) || t < H5.rew || t >= H5.home;
  if (gunFall > 0)
    gun.position.set(
      rig.position.x + 0.55 + gunFall * 0.3,
      ry + 0.45 - 3 * gunFall * gunFall,
      0.4
    );
  else gun.position.set(rig.position.x + 0.5, ry + 0.75, 0.25);
  gun.rotation.z = gunFall > 0 ? gunFall * 7 : 0.9;
  const cy = townOn ? GR + 4.6 : ry + 2.4;
  lCam.position.set(0.5, cy + 0.4, 18);
  lCam.lookAt(0, cy, 0);
  lCam.updateMatrixWorld();
  const gp = new THREE.Vector3(
      gun.position.x + 0.3,
      gun.position.y + 0.25,
      gun.position.z
    ).project(lCam),
    cp = new THREE.Vector3(rig.position.x, ry, 0).project(lCam);
  gunPx = [((gp.x + 1) / 2) * W, ((1 - gp.y) / 2) * H];
  chairPx = [((cp.x + 1) / 2) * W, ((1 - cp.y) / 2) * H];
  town.children.forEach((h) => {
    if (h.userData.win)
      h.userData.win.visible = !(t >= H5.line + 0.15 && t < H5.sky);
  });
  return [lc, lCam];
}
function balloonPx(i) {
  const p = CL[i].p.clone();
  rig.localToWorld(p);
  const v = p.project(lCam);
  return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
}
function popStar(x, y, k, s = 1) {
  if (k < 0 || k > 0.16) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 170 * e * s, 100 * e * s, 12, 0.1);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 110 * e * s, 64 * e * s, 10, 0.3);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function pellet(from, to, k) {
  if (k < 0 || k > 0.12) return;
  const q = k / 0.12;
  g.save();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(
    from[0] + (to[0] - from[0]) * Math.max(0, q - 0.4),
    from[1] + (to[1] - from[1]) * Math.max(0, q - 0.4)
  );
  g.lineTo(from[0] + (to[0] - from[0]) * q, from[1] + (to[1] - from[1]) * q);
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
function altimeter(t) {
  const k = smooth(H5.snap + 0.3, H5.high + 1.6, t),
    a = spring(t - H5.snap - 0.2) * (1 - smooth(H5.shoot - 0.3, H5.shoot, t));
  if (a <= 0.01) return;
  const ft = Math.round((16000 * k) / 100) * 100;
  g.save();
  g.globalAlpha = clamp(a);
  g.textAlign = 'center';
  g.font = '130px "Lilita One"';
  g.lineJoin = 'round';
  g.lineWidth = 20;
  g.strokeStyle = NAVY;
  const s = ft.toLocaleString('en-US') + ' FT';
  g.strokeText(s, W / 2, 1640);
  g.fillStyle = '#ffffff';
  g.fillText(s, W / 2, 1640);
  g.restore();
}
function h5words(t) {
  const u = h5u(t),
    hook = t < H5.rew || t >= H5.home;
  if (hook) {
    const bp = balloonPx(HOOK_IDX);
    pellet(gunPx, bp, u - HOOKSHOT + 0.12);
    popStar(bp[0], bp[1], u - HOOKSHOT);
    pair(
      t,
      'HIS LANDING PLAN:',
      t >= H5.home ? H5.home + 0.15 : -1,
      'POP THE BALLOONS.',
      t >= H5.home ? H5.home + 0.4 : -1
    );
  } else if (t < H5.yard) {
    const k = (t - H5.rew) / (H5.yard - H5.rew);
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
  } else if (t < H5.snap) {
    pair(
      t,
      'SAN PEDRO, CALIFORNIA,',
      H5.yard + 0.05,
      '2 JULY 1982.',
      H5.yard + 0.45
    );
    pill(
      'A garden chair + 42 weather balloons',
      1780,
      spring(t - H5.yard - 1.0),
      '#ffffff',
      NAVY,
      44
    );
  } else if (t < H5.high) {
    pair(t, 'BUT THE TETHER', H5.snap + 0.05, 'BROKE EARLY.', H5.snap + 0.35);
    altimeter(t);
  } else if (t < H5.shoot) {
    pair(
      t,
      'ABOUT 16,000 FEET.',
      H5.high + 0.05,
      'IN A GARDEN CHAIR.',
      H5.high + 0.45
    );
    altimeter(t);
    pill(
      'Pilots of two airliners saw him',
      1780,
      spring(t - H5.high - 1.2),
      '#ffffff',
      NAVY,
      42
    );
  } else if (t < H5.drop) {
    pair(
      t,
      'SO HE STARTED',
      H5.shoot + 0.05,
      'POPPING BALLOONS.',
      H5.shoot + 0.4
    );
    SHOTS.forEach((s, n) => {
      const bp = balloonPx(SHOT_IDX[n]);
      pellet(gunPx, bp, t - s + 0.12);
      popStar(bp[0], bp[1], t - s);
    });
    pill(
      'With a pellet gun',
      1780,
      spring(t - H5.shoot - 0.8),
      '#ffffff',
      NAVY,
      44
    );
  } else if (t < H5.line) {
    pair(t, 'THEN HE', H5.drop + 0.05, 'DROPPED THE GUN.', H5.drop + 0.45);
  } else if (t < H5.sky) {
    pair(t, 'HE LANDED.', H5.line + 0.05, "THE LIGHTS DIDN'T.", H5.line + 0.9);
    const k = t - H5.line - 0.15;
    if (k > 0 && k < 0.8) {
      g.save();
      g.strokeStyle = '#ffd400';
      g.lineWidth = 10;
      g.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const a = hash(i, Math.floor(k * 20)) * 6.28,
          r = 60 + hash(i, 91) * 90;
        g.beginPath();
        g.moveTo(chairPx[0], chairPx[1] - 320);
        g.lineTo(
          chairPx[0] + Math.cos(a) * r,
          chairPx[1] - 320 + Math.sin(a) * r
        );
        g.stroke();
      }
      g.restore();
    }
    if (t > H5.line + 0.2) {
      g.save();
      g.fillStyle = `rgba(20,24,60,${0.3 * smooth(H5.line + 0.2, H5.line + 0.5, t)})`;
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    pill(
      'Long Beach: about 20 minutes without power',
      1780,
      spring(t - H5.line - 1.2),
      '#ffffff',
      NAVY,
      40
    );
  } else if (t < H5.card) {
    const k = t - H5.click;
    pair(
      t,
      'POPPING BALLOONS',
      H5.sky + 0.1,
      k < 0 ? 'IS EASIER NOW.' : 'ONE CLICK.',
      k < 0 ? H5.sky + 0.5 : H5.click + 0.05
    );
    if (k > -1.3 && k < 0.5) {
      const uu = smooth(-1.3, -0.2, k),
        [x, y] = chairPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = chairPx;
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
    pair(
      t,
      'POP-A-LOON.',
      H5.card + 0.05,
      "DON'T TRY THE CHAIR.",
      H5.card + 0.3
    );
    pill(
      'Free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - H5.card - 0.4),
      '#ffd400',
      NAVY,
      40
    );
  }
  if (t > H5.home - 0.25 && t < H5.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H5.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const shot = (at) => {
      tone(900, at - 0.12, 0.04, 0.12, 'square', 300);
      air(at - 0.12, 0.06, 3000, 1200, 0.15, 1);
      play(at, 0.6);
    },
    jetS = (at, d) => air(at, d, 300, 1400, 0.09, 2);
  jetS(0, 2.2);
  shot(HOOKSHOT);
  air(H5.rew, H5.yard - H5.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, H5.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  tone(120, H5.snap, 0.08, 0.25, 'square', 60);
  air(H5.snap, 0.3, 2000, 400, 0.2, 1);
  air(H5.snap + 0.1, 3.2, 300, 2400, 0.1, 1.6);
  for (let i = 0; i < 10; i++)
    tone(300 + i * 60, H5.snap + 0.3 + i * 0.28, 0.2, 0.05, 'triangle');
  jetS(H5.high, 3);
  SHOTS.forEach(shot);
  tone(500, H5.drop + 0.4, 0.9, 0.07, 'triangle', 140);
  air(H5.drop + 0.5, 1.2, 2000, 300, 0.06, 1);
  for (let i = 0; i < 8; i++)
    tone(
      2000 + 1500 * hash(i, 5),
      H5.line + 0.15 + i * 0.05,
      0.04,
      0.06,
      'square'
    );
  tone(60, H5.line + 0.2, 0.8, 0.3, 'sawtooth', 40);
  tone(110, H5.line + 0.95, 0.3, 0.06, 'sine');
  air(H5.sky, 1.1, 500, 2200, 0.12, 1.4);
  tone(1800, H5.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H5.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) => pluck(f, H5.card + i * 0.1, 0.09));
  jetS(H5.home + 0.4, 1.0);
}
const FILM = { shot: h5shot, words: h5words, sound: h5sound };
