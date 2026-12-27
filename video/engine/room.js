/* The comic room: laptop with a live page on its screen, the student, the desk with the window, and the wall behind them. */
const room = new THREE.Scene(),
  PW = 3.2,
  PH = 2,
  screenRT = new THREE.WebGLRenderTarget(3072, 1920, {
    samples: 4,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    anisotropy: 8,
  });
const laptop = new THREE.Group(),
  student = new THREE.Group(),
  backdrop = new THREE.Group(),
  behind = new THREE.Group();
room.add(laptop, student, backdrop, behind);
const cursor = new THREE.Mesh(
  new THREE.PlaneGeometry(0.3, 0.3),
  flatMat('#fff', {
    transparent: true,
    map: canvasTex(256, 256, (c) => {
      c.lineJoin = 'round';
      c.beginPath();
      [
        [40, 20],
        [40, 200],
        [86, 160],
        [116, 232],
        [154, 216],
        [124, 146],
        [186, 142],
      ].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
      c.closePath();
      c.strokeStyle = NAVY;
      c.lineWidth = 26;
      c.stroke();
      c.fillStyle = '#fff';
      c.fill();
    }),
  })
);
const rainTex = canvasTex(900, 760, () => {}),
  rainCtx = rainTex.image.getContext('2d');
const hands = [];
let arms, faceTex, faceCtx;
{
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(PW, PH),
    flatMat('#fff', { map: screenRT.texture })
  );
  laptop.add(page);
  page.position.z = 0.001;
  const trim = new THREE.Mesh(
    new THREE.PlaneGeometry(PW, PH),
    flatMat('#fff', {
      transparent: true,
      map: canvasTex(1920, 1200, (c) => {
        c.fillStyle = '#fff';
        c.font = '86px "Lilita One"';
        c.fillText('Sky photos', 60, 130);
        c.font = '600 40px Fredoka';
        c.fillText('Photo of the day', 64, 196);
        c.globalAlpha = 0.75;
        [330, 250, 290].forEach((w, i) => {
          c.beginPath();
          c.roundRect(64, 236 + i * 38, w, 18, 9);
          c.fill();
        });
        c.globalAlpha = 1;
        [
          ['#ffb35c', '#ff7f86'],
          ['#31408f', '#7f6bd0'],
          ['#8fd8f7', '#e9f8ff'],
        ].forEach((q, i) => {
          const y = 70 + i * 250,
            l = c.createLinearGradient(0, y, 0, y + 210);
          l.addColorStop(0, q[0]);
          l.addColorStop(1, q[1]);
          c.beginPath();
          c.roundRect(1540, y, 310, 210, 22);
          c.fillStyle = l;
          c.fill();
          c.strokeStyle = '#fff';
          c.lineWidth = 12;
          c.stroke();
          c.fillStyle = '#fff';
          c.beginPath();
          i === 1
            ? c.arc(1750, y + 70, 28, 0, 7)
            : c.ellipse(1650, y + 150, 70, 24, 0, 0, 7);
          c.fill();
        });
      }),
    })
  );
  trim.position.z = 0.004;
  laptop.add(trim);
  cursor.position.z = 0.012;
  cursor.renderOrder = 5;
  laptop.add(cursor);
  const bar = new THREE.Mesh(
    new THREE.PlaneGeometry(PW, 0.24),
    flatMat('#fff', {
      map: canvasTex(1920, 144, (c) => {
        c.fillStyle = '#dfe6f5';
        c.fillRect(0, 0, 1920, 144);
        ['#ff5f57', '#ffbd2e', '#28c840'].forEach((f, i) => {
          c.fillStyle = f;
          c.beginPath();
          c.arc(60 + i * 52, 72, 17, 0, 7);
          c.fill();
        });
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(250, 28, 1330, 88, 44);
        c.fill();
        c.fillStyle = NAVY;
        c.font = '600 48px Fredoka';
        c.textBaseline = 'middle';
        c.fillText('Sky photos', 300, 74);
        c.fillStyle = '#ff5059';
        c.beginPath();
        c.ellipse(1740, 66, 27, 32, 0, 0, 7);
        c.fill();
        c.fillRect(1732, 94, 16, 14);
      }),
    })
  );
  bar.position.set(0, PH / 2 + 0.12, 0.001);
  laptop.add(bar);
  const shellMat = toon('#c9d3ea', '#95a3c8', { glow: '#e6ecfa' });
  box(
    laptop,
    PW + 0.16,
    PH + 0.42,
    0.1,
    toon('#2b3563', '#1e285a'),
    [0, 0.11, -0.055],
    7
  );
  box(laptop, PW + 0.2, PH + 0.46, 0.08, shellMat, [0, 0.11, -0.12], 7, 0.04);
  ellipsoid(
    laptop,
    toon('#ff5059', '#d4293c', { glow: '#ff7f86' }),
    [0, 1.09, -0.2],
    [0.13, 0.152, 0.03],
    6,
    undefined,
    0.0001
  );
  box(
    laptop,
    0.06,
    0.05,
    0.03,
    toon('#ff5059', '#d4293c'),
    [0, 0.925, -0.2],
    0,
    0.01
  );
  box(laptop, PW + 0.2, 0.1, 2.1, shellMat, [0, -1.17, 1.0], 7, 0.04);
  const keys = new THREE.Mesh(
    new THREE.PlaneGeometry(PW - 0.1, 1.95),
    flatMat('#fff', {
      transparent: true,
      map: canvasTex(1536, 980, (c) => {
        c.fillStyle = '#2b3563';
        for (let y = 0; y < 5; y++)
          for (let x = 0; x < 13; x++) {
            c.beginPath();
            c.roundRect(60 + x * 110, 60 + y * 98, 94, 80, 16);
            c.fill();
          }
        c.strokeStyle = '#7b8ab5';
        c.lineWidth = 10;
        c.beginPath();
        c.roundRect(500, 600, 536, 320, 30);
        c.stroke();
      }),
    })
  );
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, -1.117, 1.02);
  laptop.add(keys);

  const desk = toon('#e89a52', '#c2703a', { glow: '#f7b26d', cut: 0.1 });
  box(backdrop, 11, 0.2, 5.4, desk, [0, -1.33, 1.1], 8);
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 14),
    flatMat('#6a74c4')
  );
  wall.position.set(0, 0, -2.4);
  backdrop.add(wall);
  const low = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 5),
    flatMat('#5661b0')
  );
  low.position.set(0, -2.1, -2.39);
  backdrop.add(low);
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.04),
    flatMat('#fff', { map: rainTex })
  );
  glass.position.set(0, 2.95, -2.36);
  backdrop.add(glass);
  const frame = toon('#fff6e4', '#d9c7b0');
  for (const [w, h, x, y] of [
    [3.95, 0.2, 0, 4.5],
    [0.2, 3.2, -1.85, 2.95],
    [0.2, 3.2, 1.85, 2.95],
    [0.13, 3.0, 0, 2.95],
  ])
    box(backdrop, w, h, 0.16, frame, [x, y, -2.3], 7, 0.03);
  box(backdrop, 4.3, 0.18, 0.4, frame, [0, 1.38, -2.2], 7, 0.03);
  const mug = new THREE.Group();
  mug.position.set(-1.3, -0.98, 2.75);
  backdrop.add(mug);
  add(
    mug,
    new THREE.CylinderGeometry(0.2, 0.17, 0.46, 40),
    toon('#ff5059', '#d4293c'),
    null,
    7
  );
  drink(mug, 0.165, 0.234, '#6b3a22');

  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    flatMat('#fff', {
      map: canvasTex(1536, 1280, (c) => {
        c.fillStyle = '#6a74c4';
        c.fillRect(0, 0, 1536, 1280);
        c.fillStyle = '#7681d3';
        for (let i = 0; i < 12; i++) c.fillRect(i * 140, 0, 62, 1280);
        c.strokeStyle = NAVY;
        c.lineWidth = 6;
        const dip = (x) => 318 + 46 * Math.abs(Math.sin(x / 110));
        c.beginPath();
        for (let x = 0; x <= 1536; x += 6) c.lineTo(x, dip(x));
        c.stroke();
        ['#ffd400', '#ff7f86', '#8fe3d8'].forEach((f, j) => {
          for (let i = j; i < 30; i += 3) {
            const x = 26 + i * 52;
            c.fillStyle = f;
            c.beginPath();
            c.ellipse(x, dip(x) + 17, 10, 15, 0, 0, 7);
            c.fill();
            c.lineWidth = 5;
            c.stroke();
          }
        });
      }),
    })
  );
  back.position.set(0, 0.4, 8);
  back.rotation.y = Math.PI;
  behind.add(back);

  const skin = toon('#ffcfa3', '#eba678', { glow: '#ffdcb8', cut: -0.1 }),
    hair = toon('#6b4331', '#472a20', { glow: '#8a5a42', cut: 0.05 }),
    hood = toon('#21b8a6', '#148578', { glow: '#4fd6c5', cut: 0 }),
    gold = toon('#ffd400', '#dca000', { glow: '#ffe873' });
  ellipsoid(student, skin, [0, 0, 0], [0.5, 0.54, 0.5], 8);
  const cap = add(
    student,
    new THREE.SphereGeometry(0.565, 60, 36, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hair,
    [0, 0.03, 0],
    8
  );
  cap.rotation.x = 0.62;
  cap.scale.set(1, 1.04, 1.02);
  [
    [-0.33, 0.3, 0.17, -0.5],
    [-0.12, 0.37, 0.19, -0.35],
    [0.12, 0.36, 0.2, 0.2],
    [0.34, 0.28, 0.16, 0.5],
  ].forEach(([x, y, r, z]) => {
    const m = ellipsoid(student, hair, [x, y, -0.41], [r, 0.12, 0.13], 7);
    m.rotation.z = z;
  });
  [
    [-0.16, 0.47, 0.34, 0.5],
    [0.14, 0.49, 0.33, -0.45],
    [0, 0.4, 0.43, 0.1],
  ].forEach(([x, y, z, r]) => {
    const m = ellipsoid(student, hair, [x, y, z], [0.2, 0.11, 0.12], 7);
    m.rotation.z = r;
  });
  add(
    student,
    new THREE.TorusGeometry(0.625, 0.055, 16, 60, Math.PI),
    gold,
    [0, 0.05, 0.05],
    7
  );
  for (const s of [-1, 1]) {
    const p = ellipsoid(student, gold, [s * 0.6, 0, 0.05], [0.12, 0.2, 0.2], 7);
    p.rotation.z = 0;
  }
  add(
    student,
    new THREE.CylinderGeometry(0.2, 0.24, 0.4, 30),
    skin,
    [0, -0.6, 0.02],
    7
  );
  const h = add(
    student,
    new THREE.TorusGeometry(0.34, 0.17, 20, 50),
    hood,
    [0, -0.74, 0.1],
    8
  );
  h.rotation.x = Math.PI / 2 - 0.22;
  h.scale.set(1.15, 1, 1);
  ellipsoid(student, hood, [0, -1.75, 0.05], [0.98, 1.06, 0.6], 8);
  ellipsoid(student, hood, [0, -0.98, 0.42], [0.42, 0.36, 0.2], 8);
  for (const s of [-1, 1]) {
    const x = s;
    add(
      student,
      tube(
        [
          V(x * 0.72, -1.22, 0),
          V(x * 1.08, -1.6, -0.5),
          V(x * 1.02, -1.4, -1.5),
          V(x * 0.5, -1.06, -2.35),
        ],
        0.2,
        50
      ),
      hood,
      null,
      8
    );
    const hand = ellipsoid(
      student,
      skin,
      [x * 0.4, -1.02, -2.52],
      [0.17, 0.12, 0.22],
      7
    );
    hands.push(hand);
    if (s > 0) arms = hand;
  }
  faceTex = canvasTex(700, 700, () => {});
  faceCtx = faceTex.image.getContext('2d');
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 1.0),
    flatMat('#fff', { map: faceTex, transparent: true })
  );
  face.rotation.y = Math.PI;
  face.position.set(0, -0.06, -0.53);
  student.add(face);
  student.userData.face = face;
}
function drawRain(t) {
  const c = rainCtx,
    l = c.createLinearGradient(0, 0, 0, 760);
  l.addColorStop(0, '#5d7391');
  l.addColorStop(1, '#93a9c0');
  c.fillStyle = l;
  c.fillRect(0, 0, 900, 760);
  for (let i = 0; i < 9; i++) {
    const x = i * 108 - 20,
      h = 170 + hash(i, 70) * 230;
    c.fillStyle = i % 2 ? '#4a5f7e' : '#425472';
    c.fillRect(x, 760 - h, 112, h);
    c.fillStyle = '#ffd98a';
    for (let y = 0; y < 5; y++)
      for (let w = 0; w < 2; w++)
        if (hash(i * 9 + w, y + 71) > 0.55 && 790 - h + y * 58 < 740)
          c.fillRect(x + 22 + w * 42, 786 - h + y * 58, 22, 28);
  }
  c.strokeStyle = '#d7e9fa';
  c.lineCap = 'round';
  for (let i = 0; i < 80; i++) {
    const s = 900 + hash(i, 72) * 500,
      y = ((hash(i, 73) * 900 + t * s) % 900) - 70,
      x = hash(i, 74) * 960 - y * 0.12;
    c.lineWidth = 3 + hash(i, 75) * 4;
    c.globalAlpha = 0.85;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 8, y + 58);
    c.stroke();
  }
  c.globalAlpha = 1;
  rainTex.needsUpdate = true;
}
function drawFace(u) {
  const c = faceCtx,
    joy = spring(u - 0.5, 10, 11),
    wide = u < 0.5;
  c.clearRect(0, 0, 700, 700);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = c.fillStyle = NAVY;
  for (const s of [-1, 1]) {
    const x = 350 + s * 135;
    c.strokeStyle = '#472a20';
    c.lineWidth = 20;
    c.beginPath();
    const by = 235 - 26 * clamp(joy);
    c.moveTo(x - 46, by + (s < 0 ? 12 : 0));
    c.quadraticCurveTo(x, by - 26, x + 46, by + (s > 0 ? 12 : 0));
    c.stroke();
    c.strokeStyle = NAVY;
    if (wide) {
      const o = u < 0.1 ? 0.75 + 2.5 * u : 1;
      c.fillStyle = NAVY;
      c.beginPath();
      c.ellipse(x, 335, 42 * o, 56 * o, 0, 0, 7);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x - 12, 314, 17, 0, 7);
      c.arc(x + 15, 356, 8, 0, 7);
      c.fill();
    } else {
      c.lineWidth = 24;
      c.beginPath();
      c.moveTo(x - 50, 352);
      c.quadraticCurveTo(x, 270, x + 50, 352);
      c.stroke();
    }
    c.fillStyle = `rgba(255,110,110,${0.25 + 0.3 * clamp(joy)})`;
    c.beginPath();
    c.ellipse(350 + s * 205, 430, 46, 30, 0, 0, 7);
    c.fill();
  }
  if (wide) {
    c.fillStyle = '#8f1f35';
    c.lineWidth = 12;
    c.beginPath();
    c.ellipse(350, 475, 26, 32, 0, 0, 7);
    c.fill();
    c.stroke();
  } else {
    const w = 105 * joy,
      h = 120 * joy;
    c.beginPath();
    c.moveTo(350 - w, 440);
    c.quadraticCurveTo(350, 466, 350 + w, 440);
    c.bezierCurveTo(350 + w, 440 + h, 350 - w, 440 + h, 350 - w, 440);
    c.closePath();
    c.save();
    c.fillStyle = '#8f1f35';
    c.fill();
    c.clip();
    c.fillStyle = '#ff7f86';
    c.beginPath();
    c.ellipse(350, 440 + h * 0.86, w * 0.6, h * 0.34, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(200, 425, 300, 34);
    c.restore();
    c.beginPath();
    c.moveTo(350 - w, 440);
    c.quadraticCurveTo(350, 466, 350 + w, 440);
    c.bezierCurveTo(350 + w, 440 + h, 350 - w, 440 + h, 350 - w, 440);
    c.closePath();
    c.lineWidth = 13;
    c.stroke();
  }
  faceTex.needsUpdate = true;
}
const wideCam = new THREE.PerspectiveCamera(30, 1.6, 2, 60),
  roomCam = new THREE.PerspectiveCamera(30, W / H, 0.3, 60);
