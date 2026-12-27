/* Film R7: Grandma found my laptop. LENGTH: 20 */
const G7 = {
    swat: 0.95,
    back: 2.4,
    click: 6.2,
    ff: 7.4,
    face: 13.0,
    swat2: 15.9,
    card: 16.6,
    home: 18.6,
    end: 20,
  },
  CLICKS = [6.2, 8.4, 9.4, 10.2, 10.9, 11.5, 12.0, 12.45];
const nearClick = (t) =>
    CLICKS.reduce((b, c) => (Math.abs(c - t) < Math.abs(b - t) ? c : b)),
  lastClick = (t) => CLICKS.filter((c) => c <= t).pop(),
  popsBy = (t) => CLICKS.filter((c) => c <= t).length;
let handPx = null;
{
  // The student becomes Grandma: grey hair with a bun, a red Christmas jumper, no headphones
  const swap = {
    '#6b4331': ['#e3e6ef', '#aab0c4', '#f7f8fc'],
    '#21b8a6': ['#e23b4a', '#ad2232', '#ff6b77'],
  };
  student.traverse((m) => {
    const u = m.material && m.material.uniforms;
    if (!u || !u.lit) return;
    const hex = '#' + u.lit.value.getHexString();
    if (hex === '#ffd400' && m.parent === student) m.visible = false;
    const s = swap[hex];
    if (s) {
      u.lit.value.set(s[0]);
      u.shade.value.set(s[1]);
      u.glow.value.set(s[2]);
    }
  });
  const grey = toon('#e3e6ef', '#aab0c4', { glow: '#f7f8fc' });
  ellipsoid(student, grey, [0, 0.52, 0.32], [0.27, 0.24, 0.25], 7);
  const white = toon('#ffffff', '#d5dcec');
  const band = add(
    student,
    new THREE.TorusGeometry(0.9, 0.07, 14, 70),
    white,
    [0, -1.25, 0.05],
    6
  );
  band.rotation.x = Math.PI / 2;
  band.scale.set(1.08, 0.66, 1);
}
// The student's arm reaching for the laptop (front shot only)
const reach = new THREE.Group();
room.add(reach);
{
  const skinR = toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 }),
    hoodR = toon('#21b8a6', '#148578', { glow: '#4fd6c5', cut: 0 });
  ellipsoid(reach, skinR, [0, 0, 0], [0.2, 0.13, 0.24], 7);
  add(
    reach,
    tube(
      [V(-0.1, -0.05, -0.1), V(-0.9, -0.35, -0.3), V(-2.6, -0.9, -0.6)],
      0.2,
      30
    ),
    hoodR,
    null,
    8
  );
}
function reachAt(u, sw) {
  // the hand sneaks in, gets a tap at sw and flies back
  const inn = smooth(-1.6, sw - 0.05, u),
    out = smooth(sw, sw + 0.25, u),
    k = inn * (1 - out);
  reach.visible = k > 0.01;
  reach.position.set(
    THREE.MathUtils.lerp(-1.2, -0.25, k) - out * 0.3,
    THREE.MathUtils.lerp(-1.4, -0.48, k) - out * 0.4,
    THREE.MathUtils.lerp(1.5, 1.8, k)
  );
  reach.rotation.z = -0.3 * (1 - k) - out * 0.8;
  return smooth(sw - 0.1, sw + 0.3, u);
}
function drawWindowSnow(t) {
  // night street with snow instead of rain
  const c = rainCtx,
    l = c.createLinearGradient(0, 0, 0, 760);
  l.addColorStop(0, '#2f3c6b');
  l.addColorStop(1, '#5a6aa0');
  c.fillStyle = l;
  c.fillRect(0, 0, 900, 760);
  for (let i = 0; i < 9; i++) {
    const x = i * 108 - 20,
      h = 170 + hash(i, 70) * 230;
    c.fillStyle = i % 2 ? '#3a4778' : '#34406d';
    c.fillRect(x, 760 - h, 112, h);
    c.fillStyle = '#fff';
    c.fillRect(x, 760 - h - 10, 112, 12);
    c.fillStyle = '#ffd98a';
    for (let y = 0; y < 5; y++)
      for (let w = 0; w < 2; w++)
        if (hash(i * 9 + w, y + 71) > 0.55 && 790 - h + y * 58 < 740)
          c.fillRect(x + 22 + w * 42, 786 - h + y * 58, 22, 28);
  }
  c.fillStyle = '#fff';
  for (let i = 0; i < 90; i++) {
    const y = ((hash(i, 73) * 820 + t * 41) % 820) - 40,
      x = ((hash(i, 74) * 940 + Math.sin(t * 1.3 + i) * 14) % 940) - 20;
    c.beginPath();
    c.arc(x, y, 4 + hash(i, 75) * 6, 0, 7);
    c.fill();
  }
  rainTex.needsUpdate = true;
}
function grandmaFace(u) {
  drawFace(u);
  const c = faceCtx;
  c.strokeStyle = NAVY;
  c.lineWidth = 13;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(350 + s * 135, 330, 88, 0, 7);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(302, 318);
  c.quadraticCurveTo(350, 296, 398, 318);
  c.stroke();
  faceTex.needsUpdate = true;
}
function r7shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const front = t < G7.back || t >= G7.face,
    nc = nearClick(t),
    a = t < G7.back ? t - 40 : t < G7.face ? t - nc + POP : t - G7.click - 40;
  setSky({ a, k: t < G7.back ? -9 : t - nc, wide: 2, z: 9.6 });
  clouds.concat(sideClouds).forEach((c) => {
    c.g.position.x = c.x;
  });
  const k = t - nc;
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  wideCam.position.set(0, 0.12, 9.6);
  wideCam.lookAt(0, 0, 0);
  wideCam.updateMatrixWorld();
  RES.set(3072, 1920);
  renderer.setRenderTarget(screenRT);
  renderer.clear();
  renderer.render(scene, wideCam);
  RES.set(W, H);
  drawWindowSnow(t);
  behind.visible = front;
  backdrop.visible = !front;
  student.userData.face.visible = front;
  hands.forEach((h) => {
    h.visible = !front;
  });
  student.visible = true;
  if (front) {
    LIGHT.set(0.55, 0.75, -0.5).normalize();
    const f = t < G7.back ? 4 + t * 0.1 : t - G7.face,
      hop =
        Math.abs(Math.sin(Math.max(0, f - 0.5) * 8)) *
        0.07 *
        Math.exp(-1.4 * Math.max(0, f - 0.5));
    grandmaFace(f);
    const hk =
        t < G7.back ? t : t >= G7.home ? t - G7.end : t - G7.swat2 + G7.swat,
      pull =
        reachAt(hk, G7.swat) * (1 - smooth(G7.swat + 0.9, G7.swat + 1.6, hk));
    {
      const v = reach.position.clone();
      v.y += 0.1;
      v.project(roomCam);
      handPx = [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
    }
    student.position.set(0, 0.2 + hop, 4.5);
    student.rotation.z = Math.sin(t * 3) * 0.03;
    laptop.position.set(0, -1.72, 2.0 + 0.45 * pull);
    cursor.visible = false;
    const shake =
      Math.abs(hk - G7.swat) < 0.2
        ? Math.sin(hk * 80) * 0.03 * (1 - Math.abs(hk - G7.swat) / 0.2)
        : 0;
    roomCam.near = 0.5;
    roomCam.position.set(
      shake,
      0.36 + shake,
      -2.6 + (t < G7.back ? 0.3 + t * 0.03 : f * 0.06)
    );
    roomCam.lookAt(shake, 0.3, 4.5);
    roomCam.updateMatrixWorld();
  } else {
    reach.visible = false;
    laptop.position.set(0, 0, 0);
    student.position.set(0, -0.2, 4.6);
    student.rotation.z = Math.sin(t * 1.3) * 0.012;
    const nx = CLICKS.find((c) => c > t - 0.2) || CLICKS[CLICKS.length - 1],
      pv = lastClick(nx - 0.01),
      c = hero.position.clone().project(wideCam),
      px = (c.x * PW) / 2,
      py = (c.y * PH) / 2,
      u =
        nx === CLICKS[0]
          ? smooth(G7.click - 3.4, G7.click - 0.35, t)
          : smooth(pv + 0.15, nx - 0.12, t),
      lost = nx === CLICKS[0] ? 1 - u : 0,
      press = smooth(nx - 0.1, nx, t) * (1 - smooth(nx + 0.06, nx + 0.2, t));
    cursor.visible = t > G7.back + 0.6;
    cursor.position.x =
      THREE.MathUtils.lerp(-1.1, px + 0.06, u) +
      0.09 +
      Math.sin(t * 5.3) * 0.32 * lost;
    cursor.position.y =
      THREE.MathUtils.lerp(-0.7, py, u) - 0.1 + Math.cos(t * 4.1) * 0.22 * lost;
    cursor.scale.setScalar(1.1 - press * 0.25);
    arms.position.y =
      -1.02 - press * 0.05 - Math.abs(Math.sin(t * 6)) * 0.03 * lost;
    arms.position.x = 0.4 - 0.15 * Math.sin(t * 5.3) * lost;
    const z =
      13.4 -
      1.2 * smooth(G7.back, G7.click, t) -
      0.8 * smooth(G7.ff, G7.ff + 0.5, t);
    roomCam.near = clamp((z - 5.4) * 0.8, 0.3, 4);
    roomCam.position.set(0.3, 2.3, z);
    roomCam.lookAt(0, 0.35, 0);
  }
  roomCam.updateProjectionMatrix();
  return [room, roomCam];
}
function frontFlakes(t, k) {
  if (k <= 0.01) return;
  g.save();
  g.globalAlpha = k;
  g.lineWidth = 5;
  g.strokeStyle = NAVY;
  for (let i = 0; i < 46; i++) {
    const sp = ((1 + (i % 2)) * (H + 120)) / G7.end,
      y = ((hash(i, 81) * (H + 120) + t * sp) % (H + 120)) - 60,
      x =
        hash(i, 82) * W +
        Math.sin(((t * 2 * Math.PI) / G7.end) * (1 + (i % 3)) + i) * 40,
      r = 9 + hash(i, 83) * 10;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function bubble(text, x, y, w, tx, ty, k, size) {
  if (k <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(-w / 2, -70, w, 140, 50);
  g.moveTo(tx - x - 30, -10);
  g.lineTo((tx - x) * 0.9, (ty - y) * 0.9);
  g.lineTo(tx - x + 30, -10);
  g.fillStyle = '#fff';
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.stroke();
  g.beginPath();
  g.roundRect(-w / 2 + 6, -64, w - 12, 128, 44);
  g.fill();
  g.font = size + 'px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = NAVY;
  g.fillText(text, 0, 4);
  g.restore();
}
function talk(t, from) {
  const u = t - from;
  bubble(
    'Can I have it back?',
    300,
    1470,
    560,
    120,
    1700,
    from < 0 ? 1 : spring(u - 0.1),
    58
  );
  bubble(
    'ONE MORE!',
    790,
    1300,
    420,
    590,
    1170,
    from < 0 ? 1 + 0.06 * Math.exp(-6 * t) * Math.sin(t * 30) : spring(u - 0.8),
    78
  );
}
function smack(t, at) {
  const k = t - at;
  if (k < 0 || k > 0.35 || !handPx) return;
  const e = 1 - Math.exp(-18 * (k + 0.02)),
    x = Math.min(handPx[0], W - 230),
    y = Math.min(handPx[1], H - 260);
  g.save();
  g.globalAlpha = 1 - smooth(0.2, 0.35, k);
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 12;
  star(x, y, 260 * e, 150 * e, 11, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  g.font = '86px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 16;
  g.strokeText('SMACK', x, y);
  g.fillStyle = '#fff';
  g.fillText('SMACK', x, y);
  g.restore();
}
function fastForward(t) {
  if (t < G7.ff || t >= G7.face) return;
  const k = spring(t - G7.ff);
  g.save();
  g.translate(W - 190, 760);
  g.scale(k, k);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.roundRect(-140, -60, 280, 120, 40);
  g.fillStyle = '#fff';
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  for (const dx of [-62, -2]) {
    g.beginPath();
    g.moveTo(dx, -32);
    g.lineTo(dx + 56, 0);
    g.lineTo(dx, 32);
    g.closePath();
    g.fill();
  }
  g.fillRect(70, -32, 14, 64);
  g.restore();
  const n = popsBy(t),
    b = 1 + 0.25 * Math.exp(-10 * (t - lastClick(t)));
  g.save();
  g.translate(190, 760);
  g.scale(k * b, k * b);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.roundRect(-120, -60, 240, 120, 40);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  g.font = '80px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = NAVY;
  g.fillText('x' + n, 0, 6);
  g.restore();
}
function r7words(t) {
  const front = t < G7.back || t >= G7.face;
  if (t < G7.back) {
    pair(t, "GRANDMA WON'T GIVE", -1, 'MY LAPTOP BACK.', -1);
    talk(t, -1);
    smack(t, G7.swat);
  } else if (t < G7.back + 1.9)
    pair(
      t,
      "SHE DOESN'T DO COMPUTERS.",
      G7.back + 0.15,
      'BUT I LEFT IT OPEN.',
      G7.back + 0.6
    );
  else if (t < G7.click)
    pair(
      t,
      'GRANDMA FOUND',
      G7.back + 1.95,
      'A BALLOON IN A HAT.',
      G7.back + 2.4
    );
  else if (t < G7.ff)
    pair(t, 'POP.', G7.click + 0.05, 'IT SNOWED.', G7.click + 0.45);
  else if (t < G7.face) {
    pair(t, 'THEN SHE WAITED', G7.ff + 0.1, 'FOR EVERY NEXT ONE.', G7.ff + 0.5);
    fastForward(t);
  } else if (t < G7.face + 2.4)
    pair(
      t,
      'LIKE THE FIRST SNOW:',
      G7.face + 0.1,
      'SHE WANTS ANOTHER ONE.',
      G7.face + 0.6
    );
  else if (t < G7.home) {
    pair(t, 'SO NOW', G7.face + 2.45, "IT'S HER LAPTOP.", G7.face + 2.8);
    smack(t, G7.swat2);
  } else {
    pair(
      t,
      "GRANDMA WON'T GIVE",
      G7.home + 0.2,
      'MY LAPTOP BACK.',
      G7.home + 0.45
    );
    talk(t, G7.home);
    smack(t, G7.end + G7.swat);
  }
  const out = 1 - smooth(G7.home - 0.2, G7.home + 0.3, t);
  pill(
    'Christmas balloon: until 30 December',
    1590,
    spring(t - G7.card) * out,
    '#ffd400',
    NAVY,
    42
  );
  pill(
    'Pop-a-loon · free for Chrome + Firefox, on your laptop',
    1700,
    spring(t - G7.card - 0.4) * out,
    '#ffffff',
    NAVY,
    38
  );
}
function r7sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  tone(660, 0.05, 0.12, 0.1, 'triangle', 990);
  tone(440, G7.home + 0.15, 0.1, 0.08, 'triangle', 660);
  tone(700, G7.home + 0.85, 0.15, 0.1, 'triangle', 1050);
  air(G7.back - 0.2, 0.5, 2200, 400, 0.12, 1.4);
  for (let i = 0; i < 6; i++)
    tone(1500 + (i % 3) * 200, G7.back + 1.0 + i * 0.45, 0.03, 0.04, 'square');
  const smk = (at) => {
    tone(240, at, 0.08, 0.3, 'square', 90);
    air(at, 0.15, 3000, 800, 0.25, 0.5);
    tone(1200, at + 0.05, 0.25, 0.06, 'triangle', 1800);
  };
  smk(G7.swat);
  smk(G7.swat2);
  air(G7.ff - 0.2, 0.5, 600, 3000, 0.1, 1.2);
  CLICKS.slice(1).forEach((c, i) => {
    tone(1800, c - 0.03, 0.02, 0.15, 'square', 900);
    play(c, 0.55);
    [1568, 2093].forEach((f, j) =>
      tone(f + i * 40, c + 0.15 + j * 0.08, 0.3, 0.04)
    );
  });
  tone(1800, G7.click - 0.03, 0.02, 0.2, 'square', 900);
  play(G7.click, 0.95);
  [2093, 1760, 1568, 1319, 1175, 1047, 880, 784].forEach((f, i) => {
    tone(f, G7.click + 0.3 + i * 0.14, 0.9, 0.05);
    tone(f * 1.5, G7.click + 0.36 + i * 0.14, 0.6, 0.022);
  });
  tone(420, G7.face + 0.5, 0.22, 0.12, 'triangle', 840);
  [523, 659, 784, 1047].forEach((f, i) => pluck(f, G7.card + i * 0.09, 0.1));
}
const FILM = { shot: r7shot, words: r7words, sound: r7sound };
