/* Film SNOW: The balloon that snowed. LENGTH: 38 */
const REW = 4.0,
  BACK = 4.85,
  REST = 0.6;
const T = {
  kitchen: 8,
  let_go: 10.05,
  land: 10.62,
  cut: 13,
  open: 14.9,
  shut: 18.0,
  pull: 18.6,
  click: 25.6,
  face: 28.1,
  card: 30.5,
  leave: 35.9,
  end: 38,
};

/* Scene 1: the balloon pops, it snows, rewind */
function story(t) {
  return t < REW
    ? t
    : t < BACK
      ? THREE.MathUtils.lerp(REW, REST, smooth(REW, BACK, t))
      : REST;
}
function snowIntro(t) {
  burst.visible = false;
  const a = story(t),
    b = Math.max(0, t - BACK),
    z = 9.6 - 0.1 * a - 0.75 * smooth(0.1, 2.6, b);
  cam.position.set(
    shake(a),
    0.12 + shake(a + 0.01) * 0.7 - 0.12 * smooth(0.1, 2.6, b),
    z
  );
  cam.lookAt(shake(a), -0.12 * smooth(0.1, 2.6, b), 0);
  clouds.forEach((c) => {
    c.g.position.x = c.x + Math.sin(c.k) * 0.05 * (a + b) * 2;
  });
  setSky({ a, b, k: a - POP });
  return [scene, cam];
}
function snowIntroWords(t) {
  const a = story(t),
    b = t - BACK,
    k = a - POP,
    c = hero.position.clone().project(cam),
    x = ((c.x + 1) / 2) * W,
    y = ((1 - c.y) / 2) * H;
  if (k >= 0 && k < 0.11) {
    const e = 1 - Math.exp(-22 * (k + 0.02)),
      fade = 1;
    g.save();
    g.globalAlpha = fade;
    g.lineJoin = 'round';
    g.strokeStyle = NAVY;
    g.lineWidth = 12;
    star(x, y, 560 * e, 330 * e, 15, 0.1);
    g.fillStyle = '#ffd400';
    g.fill();
    g.stroke();
    star(x, y, 380 * e, 215 * e, 13, 0.3);
    g.fillStyle = '#ffffff';
    g.fill();
    g.restore();
  }
  if (k >= 0.02 && k < 0.3) {
    g.save();
    g.strokeStyle = '#ffffff';
    g.lineCap = 'round';
    g.lineWidth = 11 * (1 - k / 0.3);
    for (let i = 0; i < 18; i++) {
      const an = (i / 18) * 6.283 + 0.1,
        r0 = 430 + 1500 * k,
        r1 = r0 + 130 * (1 - k / 0.3) + 60 * hash(i, 3);
      g.beginPath();
      g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0);
      g.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1);
      g.stroke();
    }
    g.restore();
  }
  const rew = t >= REW && t < BACK;
  if (rew) {
    g.save();
    for (let i = 0; i < 4; i++) {
      const yy = ((hash(i, 4) + t * (1.3 + hash(i, 5))) % 1) * H,
        hh = 14 + hash(i, 6) * 46,
        dx = (hash(Math.floor(t * 30) + i, 8) - 0.5) * 70;
      g.drawImage(film, 0, yy, W, hh, dx, yy, W, hh);
      g.fillStyle = 'rgba(255,255,255,.16)';
      g.fillRect(0, yy, W, hh);
    }
    g.restore();
    const s = 1 + 0.05 * Math.sin(t * 40);
    g.save();
    g.translate(W / 2, 455);
    g.scale(s, s);
    g.lineJoin = 'round';
    for (const o of [-72, 72]) {
      g.beginPath();
      g.moveTo(o - 62, 0);
      g.lineTo(o + 58, -76);
      g.lineTo(o + 58, 76);
      g.closePath();
      g.strokeStyle = NAVY;
      g.lineWidth = 32;
      g.stroke();
      g.fillStyle = '#ffd400';
      g.fill();
    }
    g.restore();
  } else if (t < REW) {
    const leave = 1;
    letters('THE BALLOON POPS.', 395, '#ffffff', leave);
    letters('THEN IT SNOWS.', 540, '#ffd400', spring(t - POP - 0.45));
  } else {
    letters('DID SOMEBODY', 395, '#ffffff', spring(b - 0.2));
    letters('FILL IT WITH SNOW?', 540, '#ffd400', spring(b - 0.65));
  }
}

/* Scene 2: a real balloon in the kitchen */
const kitchen = new THREE.Scene();
let yellow, yBall, yHand, yShadow, yBody;
{
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 11),
    flatMat('#fff', {
      map: canvasTex(2048, 2048, (c) => {
        c.fillStyle = '#ffd9a0';
        c.fillRect(0, 0, 2048, 2048);
        c.fillStyle = '#ffcd8a';
        for (let i = 0; i < 14; i++) c.fillRect(i * 160, 0, 74, 2048);
        c.fillStyle = '#7fd3c7';
        c.fillRect(0, 1180, 2048, 868);
        c.strokeStyle = '#5cb8ab';
        c.lineWidth = 9;
        for (let y = 0; y < 8; y++)
          for (let x = -1; x < 16; x++) {
            c.strokeRect(x * 140 + (y % 2) * 70, 1180 + y * 100, 140, 100);
            if (hash(x, y) > 0.72) {
              c.fillStyle = '#96e0d5';
              c.fillRect(x * 140 + (y % 2) * 70 + 6, 1186 + y * 100, 128, 88);
            }
          }
        c.fillStyle = '#fff6e4';
        c.strokeStyle = NAVY;
        c.lineWidth = 10;
        c.fillRect(-10, 1158, 2070, 34);
        c.strokeRect(-10, 1158, 2070, 34);
      }),
    })
  );
  wall.position.set(0, 0, -3);
  kitchen.add(wall);
  const wood = toon('#e89a52', '#c2703a', { glow: '#ffbd78', cut: 0.1 });
  box(kitchen, 9, 0.28, 3.4, wood, [0, -2.04, 0.1], 8, 0.06);
  box(kitchen, 8.4, 3, 2.8, toon('#b9653a', '#934b2c'), [0, -3.7, -0.1], 8);
  box(kitchen, 2.3, 0.1, 0.5, wood, [-1.95, 0.42, -2.6], 7, 0.03);
  box(kitchen, 2.3, 0.1, 0.5, wood, [2.15, 0.42, -2.6], 7, 0.03);
  const jar = (x, c, d, h) => {
    add(
      kitchen,
      new THREE.CylinderGeometry(0.2, 0.2, h, 36),
      toon(c, d),
      [x, 0.47 + h / 2, -2.6],
      7
    );
    add(
      kitchen,
      new THREE.CylinderGeometry(0.22, 0.22, 0.09, 36),
      toon('#fff6e4', '#d9c7b0'),
      [x, 0.5 + h, -2.6],
      7
    );
  };
  jar(-1.5, '#ff7f86', '#d4495a', 0.5);
  jar(-2.0, '#5aa9f0', '#3777c4', 0.38);
  jar(1.55, '#5aa9f0', '#3777c4', 0.42);
  jar(2.05, '#ffd400', '#dca000', 0.56);
  const mug = new THREE.Group();
  mug.position.set(-1.12, -1.68, -0.85);
  kitchen.add(mug);
  add(
    mug,
    new THREE.TorusGeometry(0.14, 0.045, 14, 30),
    toon('#ffffff', '#c3d9ee'),
    [-0.24, 0, 0],
    7
  );
  add(
    mug,
    new THREE.CylinderGeometry(0.22, 0.19, 0.44, 40),
    toon('#ffffff', '#c3d9ee'),
    null,
    7
  );
  drink(mug, 0.18, 0.224, '#8a4f2c');

  yellow = new THREE.Group();
  kitchen.add(yellow);
  const ym = toon('#ffd62e', '#eba91b', {
    glow: '#ffe98a',
    cut: -0.12,
    transparent: true,
  });
  ym.uniforms.alpha.value = 0.26;
  ym.depthWrite = false;
  yBody = add(yellow, bodyGeo, ym, null, 9);
  const ys = new THREE.Mesh(
    bodyGeo,
    flatMat('#ffe36b', { side: THREE.BackSide })
  );
  ys.scale.setScalar(0.995);
  yellow.add(ys);
  add(yellow, knotGeo, toon('#ffd62e', '#eba91b'), [0, -0.76, 0], 8);
  yellow.add(new THREE.Mesh(shine.geometry, flatMat('#fffbe6')));
  yBall = new THREE.Group();
  yellow.add(yBall);
  ellipsoid(yBall, snowWhite, null, [0.27, 0.26, 0.27], 6, SNOWLINE);
  ellipsoid(
    yBall,
    snowWhite,
    [0.13, 0.12, 0.1],
    [0.13, 0.12, 0.13],
    5,
    SNOWLINE
  );
  ellipsoid(
    yBall,
    snowWhite,
    [-0.15, 0.08, 0.06],
    [0.12, 0.12, 0.12],
    5,
    SNOWLINE
  );
  yHand = new THREE.Group();
  kitchen.add(yHand);
  const wool = toon('#2f7fe6', '#1f57b4', { glow: '#5d9ff5' }),
    sleeve = toon('#21b8a6', '#148578', { glow: '#4fd6c5' });
  const arm = new THREE.Group();
  arm.rotation.z = -1.78;
  yHand.add(arm);
  add(
    arm,
    new THREE.CylinderGeometry(0.2, 0.28, 3, 36),
    sleeve,
    [0, 2.05, 0],
    8
  );
  add(
    arm,
    new THREE.CylinderGeometry(0.235, 0.235, 0.2, 36),
    toon('#ffffff', '#c3d9ee'),
    [0, 0.5, 0],
    8
  );
  ellipsoid(arm, wool, [0, 0.16, 0], [0.24, 0.32, 0.2], 8);
  const thumb = ellipsoid(
    yHand,
    wool,
    [-0.12, 0.16, 0.14],
    [0.11, 0.2, 0.12],
    8
  );
  thumb.rotation.z = 0.5;
  yShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 50),
    flatMat('#8a4526', { transparent: true, opacity: 0.55, depthWrite: false })
  );
  yShadow.rotation.x = -Math.PI / 2;
  yShadow.position.set(0, -1.895, 0.1);
  kitchen.add(yShadow);
}
function setKitchen(t) {
  const inn = 1 - spring(t - T.kitchen + 0.06, 7, 9),
    u = Math.max(0, t - T.let_go - 0.17),
    v = t - T.land,
    S = 1.12,
    y0 = 0.02,
    jig =
      Math.sin((t - 9.05) * 17) *
      0.07 *
      smooth(9.05, 9.15, t) *
      (1 - smooth(9.5, 9.8, t)),
    fell = v >= 0;
  const tip = fell
      ? -1.36 * (1 - Math.exp(-4.2 * v) * Math.cos(7 * v)) * smooth(0, 0.25, v)
      : 0,
    squash = fell
      ? 0.3 * Math.exp(-6.5 * v) * Math.cos(20 * v)
      : -0.07 * smooth(0, 0.3, u),
    stand = -1.9 + 0.93 * S,
    lie = -1.9 + 0.64 * S,
    k = Math.min(1, Math.abs(tip) / 1.36);
  const y = fell
    ? THREE.MathUtils.lerp(stand, lie, smooth(0, 1, k)) - squash * 0.5
    : y0 + (stand - y0) * Math.min(1, (u / (T.land - T.let_go - 0.17)) ** 2);
  yellow.position.set(fell ? -0.16 * k : jig, y - inn * 3.4, 0);
  yellow.rotation.z = fell ? tip : jig * 0.8;
  yellow.scale.set(
    S * (1 + squash * 0.7),
    S * (1 - squash),
    S * (1 + squash * 0.7)
  );
  const down = V(0, -1, 0).applyAxisAngle(V(0, 0, 1), -yellow.rotation.z);
  yBall.position.set(
    down.x * 0.27 - jig * 1.2,
    down.y * 0.38 +
      (fell ? 0.22 * Math.abs(Math.sin(v * 13)) * Math.exp(-6 * v) : 0),
    0.02
  );
  yBall.rotation.z = tip * 1.6;
  const go = Math.max(0, t - T.let_go);
  yHand.position.set(
    0.02 + jig + go * go * 9,
    y0 - 0.95 * S - inn * 3.4 - go * 0.6,
    0.12
  );
  yHand.visible = go < 0.9;
  const near = clamp(1 - (y - lie) / 1.9);
  yShadow.scale.set(0.36 + 0.5 * near * (0.7 + 0.5 * k), 0.16 + 0.16 * near, 1);
  yShadow.position.x = yellow.position.x - k * 0.1;
}

/* What every scene shows at time t */
function skyAt(t) {
  if (t < T.card) {
    const a = t - T.click + POP;
    return {
      a,
      k: a - POP,
      open:
        t < T.shut + 0.3
          ? spring(t - T.open, 6, 8) * (1 - smooth(T.shut - 0.25, T.shut, t))
          : 0,
      wide: t >= T.pull ? 2 : 1,
      z: 9.6,
    };
  }
  const a = t - T.end,
    out = smooth(T.leave, T.leave + 0.75, t),
    enter = spring(t - T.leave - 0.62, 4.6, 3),
    old = t < T.leave + 0.7;
  return {
    a,
    k: -9,
    s: old ? 0.74 * spring(t - T.card + 0.02, 7, 10) + 0.001 : 1,
    dx: old ? 0.1 : 0,
    dy: old
      ? -0.22 + out * 4.2
      : -3.9 * (1 - enter) * (1 - smooth(T.end - 0.5, T.end - 0.05, t)),
    amb:
      smooth(T.card - 0.4, T.card + 0.2, t) *
      (1 - smooth(T.leave + 0.3, T.end - 0.25, t)),
    ambT: t - T.card + 4,
    z: 9.6,
  };
}
function drawSky(t) {
  const s = skyAt(t);
  clouds.concat(sideClouds).forEach((c) => {
    c.g.position.x =
      c.x +
      Math.sin(c.k) * 0.1 * s.a * (s.a < 0 ? smooth(0, -2, s.a) * 0.6 : 1);
  });
  setSky(s);
  burst.visible = s.k >= 0 && s.k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (s.k + 0.02)));
  doorL.rotation.y = -1.95 * (s.open || 0);
  doorR.rotation.y = 1.95 * (s.open || 0);
  return s;
}
function shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  if (t < T.cut) {
    setKitchen(t);
    const v = t - T.land,
      q = v > 0 && v < 0.35 ? Math.sin(v * 70) * 0.05 * (1 - v / 0.35) : 0,
      push = smooth(T.land + 0.4, T.cut, t);
    cam.position.set(0, 0.75 + q, 9.6 - push * 0.5);
    cam.lookAt(0, -0.12 + q - push * 0.08, 0);
    return [kitchen, cam];
  }
  if (t < T.pull || t >= T.card) {
    const s = drawSky(t),
      inn =
        smooth(T.open, T.open + 0.8, t) *
        (1 - smooth(T.shut - 0.3, T.shut + 0.4, t)) *
        (t < T.pull ? 1 : 0);
    cam.position.set(0, 0.12 + inn * 0.12, s.z - inn * 0.1);
    cam.lookAt(0, -0.06 * inn, 0);
    return [scene, cam];
  }
  const s = drawSky(t);
  wideCam.position.set(0, 0.12, s.z);
  wideCam.lookAt(0, 0, 0);
  wideCam.updateMatrixWorld();
  RES.set(3072, 1920);
  renderer.setRenderTarget(screenRT);
  renderer.clear();
  renderer.render(scene, wideCam);
  RES.set(W, H);
  const c = hero.position.clone().project(wideCam),
    px = (c.x * PW) / 2,
    py = (c.y * PH) / 2,
    u = smooth(T.click - 2.0, T.click - 0.45, t),
    press =
      smooth(T.click - 0.1, T.click, t) *
      (1 - smooth(T.click + 0.06, T.click + 0.2, t)),
    after = smooth(T.click + 0.5, T.click + 1.5, t);
  cursor.visible = t > T.pull + 1.6;
  cursor.position.x =
    THREE.MathUtils.lerp(0.95, px + 0.06, u) + 0.09 + after * 0.45;
  cursor.position.y =
    THREE.MathUtils.lerp(-0.75, py, u) -
    0.1 +
    Math.sin(u * 3.14) * 0.14 -
    after * 0.3;
  cursor.scale.setScalar(1.1 - press * 0.25);
  drawRain(t);
  arms.position.y = -1.02 - press * 0.05;
  arms.position.x = 0.4 - 0.12 * Math.sin(u * 5) * (1 - after);
  const front = t >= T.face;
  behind.visible = front;
  backdrop.visible = !front;
  student.userData.face.visible = front;
  hands.forEach((h) => {
    h.visible = !front;
  });
  if (front) {
    LIGHT.set(0.55, 0.75, -0.5).normalize();
    const f = t - T.face,
      hop =
        Math.abs(Math.sin(Math.max(0, f - 0.5) * 8)) *
        0.07 *
        Math.exp(-1.4 * Math.max(0, f - 0.5));
    drawFace(f);
    student.position.set(0, 0.2 + hop, 4.5);
    student.rotation.z = Math.sin(f * 3) * 0.03;
    laptop.position.set(0, -1.72, 2.0);
    roomCam.near = 0.5;
    roomCam.position.set(0, 0.36, -2.6 + f * 0.1);
    roomCam.lookAt(0, 0.3, 4.5);
  } else {
    const p = smooth(T.pull, T.pull + 2.5, t),
      z = THREE.MathUtils.lerp(
        PH / 2 / Math.tan(Math.PI / 12),
        14.2 - 0.25 * smooth(T.pull + 2, T.face, t),
        p ** 1.25
      );
    laptop.position.set(0, 0, 0);
    student.position.set(0.0, -0.2, 4.6);
    student.rotation.z = Math.sin(t * 1.3) * 0.012;
    student.visible = true;
    roomCam.near = clamp((z - 5.4) * 0.8, 0.3, 4);
    student.visible = z > 6.2;
    roomCam.position.set(0, 3.4 * p, z);
    roomCam.lookAt(0, 0.62 * p, 0);
  }
  student.visible ||= front;
  roomCam.updateProjectionMatrix();
  return [room, roomCam];
}

function words(t) {
  if (t < T.cut) {
    const v = t - T.land;
    if (v < 0.35)
      pair(
        t,
        "LET'S TRY IT",
        T.kitchen + 0.1,
        'WITH A REAL ONE.',
        T.kitchen + 0.5
      );
    else pair(t, 'NOPE.', T.land + 0.35, 'WAY TOO HEAVY.', T.land + 0.9);
    if (v > 0 && v < 0.33) {
      g.save();
      g.lineCap = 'round';
      for (const [c, w] of [
        [NAVY, 22],
        ['#ffffff', 11],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        for (const s of [-1, 1])
          for (let i = 0; i < 3; i++) {
            const a = 0.15 + i * 0.4,
              r = 250 + v * 620,
              l = 85 * (1 - v / 0.4);
            g.beginPath();
            g.moveTo(
              W / 2 + s * Math.cos(a) * r,
              1600 - Math.sin(a) * r * 0.75
            );
            g.lineTo(
              W / 2 + s * Math.cos(a) * (r + l),
              1600 - Math.sin(a) * (r + l) * 0.75
            );
            g.stroke();
          }
      }
      g.restore();
    }
  } else if (t < T.pull) {
    pair(
      t,
      'BUT THIS ONE FLOATS.',
      T.cut + 0.15,
      "AND IT'S EMPTY.",
      T.open + 0.5
    );
    const u = (t - T.open - 0.6) / 2.1;
    if (u > 0 && u < 1) {
      const at = (q) => [
        540 + 430 * q ** 1.6 + Math.sin(q * 13) * 40,
        1180 - 420 * q ** 2.4 + Math.cos(q * 10) * 50 - 50,
      ];
      g.save();
      g.strokeStyle = '#fff';
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.setLineDash([4, 20]);
      g.beginPath();
      for (let q = Math.max(0, u - 0.35); q <= u; q += 0.01) g.lineTo(...at(q));
      g.stroke();
      g.setLineDash([]);
      g.translate(...at(u));
      g.scale(1.35, 1.35);
      const f = 0.55 + 0.45 * Math.sin(t * 70);
      g.strokeStyle = NAVY;
      g.lineWidth = 7;
      g.fillStyle = '#fff';
      for (const s of [-1, 1]) {
        g.save();
        g.rotate(s * (0.35 + f * 0.5));
        g.beginPath();
        g.ellipse(0, -24, 13, 24, 0, 0, 7);
        g.fill();
        g.stroke();
        g.restore();
      }
      g.fillStyle = NAVY;
      g.beginPath();
      g.ellipse(0, 4, 20, 15, 0.2, 0, 7);
      g.fill();
      g.restore();
    }
  } else if (t < T.click - 2.5)
    pair(
      t,
      "THAT'S NOT THE SKY.",
      T.pull + 0.9,
      "IT'S A WEB PAGE.",
      T.pull + 2.2
    );
  else if (t < T.card)
    pair(t, 'RAIN OUTSIDE.', T.click - 2.4, 'SNOW IN HERE.', T.click + 0.55);
  else if (t < T.leave) {
    letters('POP-A-LOON', 400, '#ffd400', spring(t - T.card - 0.1), 820, 190);
    letters(
      'FREE BROWSER EXTENSION',
      535,
      '#ffffff',
      spring(t - T.card - 0.6),
      780,
      110
    );
    pill(
      'Chrome + Firefox, on your laptop',
      635,
      spring(t - T.card - 1.1),
      '#ffffff',
      NAVY,
      44
    );
    pill(
      'Christmas balloon: until 30 December',
      735,
      spring(t - T.card - 1.9),
      '#ff5059',
      '#ffffff',
      40
    );
  } else
    pair(t, 'LOOK.', T.leave + 0.35, 'HERE COMES ANOTHER.', T.leave + 0.75);
}

/* Sound */
function introSound({ ac, buf, tone, air, pluck, master }) {
  const s = ac.createBufferSource(),
    e = ac.createGain();
  s.buffer = buf;
  e.gain.value = 0.95;
  s.connect(e).connect(master);
  s.start(POP, 0.003);
  [523, 659, 784, 659].forEach((f, i) => pluck(f, 0.05 + i * 0.3));
  [2093, 1760, 1568, 1319, 1175, 1047, 880, 784].forEach((f, i) => {
    tone(f, POP + 0.35 + i * 0.15, 0.9, 0.05);
    tone(f * 1.5, POP + 0.42 + i * 0.15, 0.6, 0.022);
  });
  air(POP + 0.02, 1.3, 2600, 700, 0.1, 0.5);
  air(REW, BACK - REW, 500, 4200, 0.16, 2);
  for (let i = 0; i < 11; i++)
    tone(500 + i * 130, REW + i * 0.075, 0.07, 0.06, 'square', 760 + i * 170);
  [392, 494, 587, 494, 392, 494, 587, 698].forEach((f, i) =>
    pluck(f, BACK + 0.15 + i * 0.36, 0.085)
  );
  for (let i = 0; i < 16; i++)
    tone(280 + i * 16, BACK + 0.76 + i * 0.1, 0.07, 0.07, 'sine', 180 + i * 12);
  tone(330, BACK + 2.6, 0.28, 0.14, 'triangle', 660);
}
function moreSound({ ac, buf, tone, air, pluck, master, noise }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  const bass = (f, at, v = 0.12, l = 0.4) => tone(f, at, l, v, 'triangle');
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    bass(i % 2 ? 147 : 196, T.kitchen + 0.1 + i * 0.32, 0.12, 0.2);
    if (i % 2) pluck(i === 3 ? 494 : 587, T.kitchen + 0.1 + i * 0.32, 0.06);
  });
  for (let i = 0; i < 4; i++)
    tone(
      230 + (i % 2) * 60,
      9.08 + i * 0.16,
      0.12,
      0.09,
      'sine',
      300 - (i % 2) * 90
    );
  tone(1250, T.let_go + 0.15, T.land - T.let_go - 0.15, 0.1, 'sine', 260);
  tone(125, T.land, 0.3, 0.6, 'sine', 48);
  air(T.land, 0.22, 900, 250, 0.35, 0.6);
  tone(95, T.land + 0.42, 0.18, 0.25, 'sine', 50);
  [392, 370, 349].forEach((f, i) =>
    tone(
      f,
      T.land + 0.6 + i * 0.22,
      i === 2 ? 0.6 : 0.2,
      0.09,
      'triangle',
      i === 2 ? 320 : f
    )
  );
  tone(240, T.open, 0.4, 0.1, 'triangle', 420);
  air(T.open, 0.4, 500, 1800, 0.1, 1.5);
  for (let i = 0; i < 34; i++)
    tone(
      210 + 40 * Math.sin(i * 0.8),
      T.open + 0.6 + i * 0.06,
      0.06,
      0.035,
      'sawtooth'
    );
  tone(700, T.open + 0.55, 0.25, 0.09, 'sine', 420);
  tone(170, T.shut, 0.12, 0.35, 'sine', 80);
  air(T.shut, 0.06, 2500, 1500, 0.25);
  air(T.pull, 2.2, 300, 1500, 0.16, 1.4);
  {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      e = ac.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = 'highpass';
    f.frequency.value = 1600;
    e.gain.setValueAtTime(0.0001, T.pull);
    e.gain.linearRampToValueAtTime(0.045, T.pull + 2.2);
    e.gain.setValueAtTime(0.045, T.click);
    e.gain.linearRampToValueAtTime(0.012, T.click + 1);
    e.gain.linearRampToValueAtTime(0.0001, T.card);
    s.connect(f).connect(e).connect(master);
    s.start(T.pull);
    s.stop(T.card);
    for (let i = 0; i < 26; i++)
      tone(
        900 + hash(i, 80) * 900,
        T.pull + 1.4 + i * 0.21 + hash(i, 81) * 0.1,
        0.04,
        0.02
      );
  }
  tone(1800, T.click - 0.03, 0.02, 0.2, 'square', 900);
  play(T.click, 0.95);
  [2093, 1760, 1568, 1319, 1175, 1047, 880, 784].forEach((f, i) => {
    tone(f, T.click + 0.35 + i * 0.15, 0.9, 0.05);
    tone(f * 1.5, T.click + 0.42 + i * 0.15, 0.6, 0.022);
  });
  tone(420, T.face + 0.5, 0.22, 0.12, 'triangle', 840);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, T.card + 0.1 + i * 0.09, 0.12)
  );
  [0.6, 1.1, 1.9].forEach((d, i) =>
    tone(500 + i * 90, T.card + d, 0.1, 0.1, 'sine', 800 + i * 120)
  );
  air(T.leave, 0.7, 500, 2200, 0.1, 1.4);
  tone(260, T.leave + 0.65, 0.9, 0.1, 'triangle', 620);
  [523, 659, 784].forEach((f, i) => pluck(f, T.leave + 0.9 + i * 0.3, 0.1));
}

const FILM = {
  shot: (t) => (t < T.kitchen ? snowIntro(t) : shot(t)),
  words: (t) => (t < T.kitchen ? snowIntroWords(t) : words(t)),
  sound: (kit) => {
    introSound(kit);
    moreSound(kit);
  },
};
