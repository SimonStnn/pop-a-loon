/* The stage: drawing helpers, the sky, the balloon, the snow and the comic lettering.
   render.mjs joins core.js, room.js, sound.js, one film and stage.js into one module,
   so films use every name in here without an import. See docs/engine.md. */

// POP is the moment in the balloon's own clock (setSky's a) at which it bursts
const W = 1080,
  H = 1920,
  FPS = 30,
  POP = 1.3;
const NAVY = '#1e285a',
  RES = new THREE.Vector2(W, H);
await Promise.all([
  document.fonts.load('150px "Lilita One"', 'Sky'),
  document.fonts.load('600 34px Fredoka', 'Sky'),
]);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const spring = (u, s = 9, w = 12) =>
  u <= 0 ? 0 : 1 - Math.exp(-s * u) * Math.cos(w * u);
const hash = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

THREE.ColorManagement.enabled = false;
const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setSize(W, H, false);
renderer.autoClear = false;
const scene = new THREE.Scene();

/* Two flat tones per colour, plus an outline of fixed pixel width */
const LIGHT = V(-0.55, 0.75, 0.5).normalize();
const VERT = `varying vec3 vN; varying vec3 vL;
void main(){ vec4 p = vec4(position,1.); vec3 n = normal;
#ifdef USE_INSTANCING
p = instanceMatrix*p; n = mat3(instanceMatrix)*n;
#endif
vL = position; vN = normalize(mat3(modelMatrix)*n); gl_Position = projectionMatrix*modelViewMatrix*p; }`;
const toon = (lit, shade, o = {}) =>
  new THREE.ShaderMaterial({
    uniforms: {
      lit: { value: new THREE.Color(lit) },
      shade: { value: new THREE.Color(shade) },
      glow: { value: new THREE.Color(o.glow || lit) },
      L: { value: LIGHT },
      cut: { value: o.cut ?? 0.05 },
      alpha: { value: 1 },
      level: { value: 99 },
    },
    vertexShader: VERT,
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent,
    fragmentShader: `uniform vec3 lit, shade, glow, L; uniform float cut, alpha, level; varying vec3 vN; varying vec3 vL;
void main(){ float top = level + .018*sin(vL.x*16.) + .012*sin(vL.z*13.+1.); if (vL.y > top) discard;
vec3 n = normalize(vN); float d = dot(n, L); vec3 c = d > .72 ? glow : (d > cut ? lit : shade);
if (!gl_FrontFacing && level < 90.) c = vec3(.97,.99,1.); else if (top - vL.y < .02 && level < 90.) c = vec3(.62,.80,.95);
gl_FragColor = vec4(c, alpha); }`,
  });
const flatMat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const ink = (px, color = NAVY, back = 0.0009) =>
  new THREE.ShaderMaterial({
    uniforms: {
      px: { value: px },
      color: { value: new THREE.Color(color) },
      res: { value: RES },
      back: { value: back },
    },
    side: THREE.BackSide,
    vertexShader: `uniform float px, back; uniform vec2 res; void main(){ vec4 p = vec4(position,1.); vec3 n = normal;
#ifdef USE_INSTANCING
p = instanceMatrix*p; n = mat3(instanceMatrix)*n;
#endif
p = projectionMatrix*modelViewMatrix*p; vec3 m = normalize(normalMatrix*n); vec2 d = (projectionMatrix*vec4(m,0.)).xy*res;
p.xy += normalize(d+vec2(1e-6))*px*2./res*p.w; p.z += back*p.w; gl_Position = p; }`,
    fragmentShader:
      'uniform vec3 color; void main(){ gl_FragColor = vec4(color,1.); }',
  });
const add = (parent, geo, mat, pos, px = 8, lineColor, back) => {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  parent.add(m);
  if (px) {
    const l = new THREE.Mesh(geo, ink(px, lineColor, back));
    m.add(l);
    m.userData.line = l;
  }
  return m;
};

/* Painted sky */
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
};
const sky = new THREE.Mesh(
  new THREE.PlaneGeometry(22, 34),
  flatMat('#fff', {
    map: canvasTex(1080, 1920, (g, w, h) => {
      const l = g.createLinearGradient(0, 0, 0, h);
      l.addColorStop(0, '#1b8fdc');
      l.addColorStop(0.5, '#4fb8ef');
      l.addColorStop(1, '#b5e6fb');
      g.fillStyle = l;
      g.fillRect(0, 0, w, h);
      g.filter = 'blur(26px)';
      for (let i = 0; i < 46; i++) {
        g.fillStyle = `rgba(255,255,255,${0.03 + hash(i, 1) * 0.07})`;
        g.beginPath();
        g.ellipse(
          hash(i, 2) * w,
          h * (0.25 + hash(i, 3) * 0.75),
          90 + hash(i, 4) * 230,
          12 + hash(i, 5) * 30,
          -0.06,
          0,
          7
        );
        g.fill();
      }
    }),
  })
);
sky.position.z = -14;
scene.add(sky);

/* Comic clouds */
const ball = new THREE.SphereGeometry(1, 40, 28);
function cloud(x, y, z, s, k) {
  const g = new THREE.Group(),
    white = toon('#ffffff', '#bfe0f5', { cut: -0.25 });
  [
    [0, 0, 0, 0.62],
    [-0.72, -0.12, 0.05, 0.44],
    [0.74, -0.1, 0.05, 0.48],
    [-0.32, 0.34, -0.1, 0.44],
    [0.36, 0.3, -0.1, 0.4],
    [-1.18, -0.24, 0, 0.27],
    [1.22, -0.24, 0, 0.28],
  ].forEach(([a, b, c, r], i) => {
    const m = add(g, ball, white, [a, b, c], 6);
    m.scale.set(r * (1 + hash(k, i) * 0.12), r * 0.92, r * 0.8);
  });
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  scene.add(g);
  return { g, x, k };
}
const clouds = [
  cloud(-2.0, -2.35, -3.2, 1.15, 1),
  cloud(2.15, -1.35, -4.5, 1.0, 2),
  cloud(-2.5, 1.15, -6, 0.95, 3),
  cloud(2.1, -3.0, -1.6, 0.95, 4),
  cloud(2.9, 2.9, -8, 1.0, 5),
];

/* Santa balloon, same proportions and line colour as the game's artwork */
const profile = [];
for (let i = 0; i <= 90; i++) {
  const a = (Math.PI * i) / 90,
    low = Math.max(0, -Math.cos(a));
  profile.push(
    new THREE.Vector2(
      0.6 * Math.sin(a) * (1 - 0.12 * low * low) + 1e-4,
      0.7 * Math.cos(a) - 0.04 * low ** 4
    )
  );
}
const bodyGeo = new THREE.LatheGeometry(profile.reverse(), 110);
const knotGeo = new THREE.LatheGeometry(
  [
    [1e-4, 0.05],
    [0.05, 0.02],
    [0.07, -0.03],
    [0.15, -0.12],
    [0.15, -0.15],
    [1e-4, -0.15],
  ]
    .reverse()
    .map((p) => new THREE.Vector2(...p)),
  40
);
const hero = new THREE.Group();
scene.add(hero);
const red = toon('#ff5059', '#d4293c', {
  glow: '#ff7f86',
  cut: -0.12,
  transparent: true,
});
const body = add(hero, bodyGeo, red, null, 9);
const shell = new THREE.Mesh(
  bodyGeo,
  flatMat('#ffc2c8', { side: THREE.BackSide })
);
shell.scale.setScalar(0.995);
hero.add(shell);
const fillMat = toon('#ffffff', '#b9dcf4', {
  glow: '#ffffff',
  cut: -0.2,
  side: THREE.DoubleSide,
});
const fill = new THREE.Mesh(bodyGeo, fillMat);
fill.scale.set(0.78, 0.84, 0.74);
hero.add(fill);
add(hero, knotGeo, toon('#ff5059', '#d4293c'), [0, -0.76, 0], 8);
const shineP = [];
for (let i = 0; i <= 14; i++) {
  const a = 2.62 + i * 0.05;
  shineP.push(V(Math.cos(a) * 0.46, Math.sin(a) * 0.5 + 0.02, 0));
}
shineP.forEach((p) => {
  p.z = 0.63 * Math.sqrt(Math.max(0, 1 - (p.x / 0.6) ** 2 - (p.y / 0.7) ** 2));
});
const shine = new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shineP), 40, 0.026, 10),
  flatMat('#fff4f4')
);
hero.add(shine);
[shineP[0], shineP[14]].forEach((p) => {
  const e = new THREE.Mesh(ball, shine.material);
  e.scale.setScalar(0.026);
  e.position.copy(p);
  hero.add(e);
});
const shines = hero.children.filter((m) => m.material === shine.material);
const string = new THREE.Mesh(new THREE.BufferGeometry(), flatMat(NAVY));
hero.add(string);

const hat = new THREE.Group();
scene.add(hat);
{
  const h = 0.98,
    pts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    pts.push(new THREE.Vector2(0.46 * (1 - t) ** 0.8 + 0.045, t * h));
  }
  const geo = new THREE.LatheGeometry(pts, 100, Math.PI),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / h;
    p.setXYZ(
      i,
      p.getX(i) - 0.74 * t ** 2.1,
      p.getY(i) - 0.5 * t ** 2.6,
      p.getZ(i)
    );
  }
  geo.computeVertexNormals();
  add(
    hat,
    geo,
    toon('#ee222b', '#b51023', { glow: '#ff5257', cut: 0.22 }),
    null,
    9
  );
  const white = toon('#ffffff', '#c3d9ee', { cut: -0.15 });
  {
    let f = new THREE.TorusGeometry(1, 0.1, 26, 340);
    const q = f.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i),
        y = q.getY(i),
        z = q.getZ(i),
        an = Math.atan2(y, x),
        R = Math.hypot(x, y) - 1,
        s = 0.95 + 0.5 * Math.sqrt(Math.abs(Math.sin(an * 8.5 + 0.5)));
      q.setXYZ(
        i,
        Math.cos(an) * (0.49 + R * s),
        z * s * 1.05,
        -Math.sin(an) * (0.6 + R * s)
      );
    }
    f.deleteAttribute('uv');
    f.deleteAttribute('normal');
    f = mergeVertices(f, 1e-4);
    f.computeVertexNormals();
    add(hat, f, white, null, 8, undefined, 0.0042);
  }
  add(
    hat,
    ball,
    white,
    [-0.79, h - 0.56, 0.1],
    8,
    undefined,
    -0.002
  ).scale.setScalar(0.155);
}

/* Torn rubber: small jagged scraps */
const scraps = [...Array(20)].map((_, i) => {
  const s = new THREE.Shape(),
    n = 5;
  for (let j = 0; j < n; j++) {
    const a = (j / n) * 6.283 + hash(i, j) * 0.7,
      r = 0.09 + hash(i, j + 9) * 0.14;
    s[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  let g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false });
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  g.center();
  const m = add(scene, g, toon('#ff5059', '#d4293c', { cut: 0 }), null, 6);
  const a = (i / 20) * 6.283 + hash(i, 20) * 0.3;
  return {
    m,
    a,
    d: 0.9 + hash(i, 21) * 1.5,
    z: hash(i, 22) * 1.6 - 0.3,
    p: hash(i, 23) * 6,
  };
});

/* Snow: puffs at the pop, then flakes and snowballs that keep falling */
const SNOWLINE = '#5b9fd6',
  O = new THREE.Object3D();
const swarm = (geo, mat, n, line) => {
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.frustumCulled = false;
  scene.add(m);
  let l;
  if (line) {
    l = new THREE.InstancedMesh(geo, ink(line, SNOWLINE), n);
    l.instanceMatrix = m.instanceMatrix;
    l.frustumCulled = false;
    scene.add(l);
  }
  return { m, l, n };
};
const snowWhite = toon('#ffffff', '#cfe6f7', { cut: -0.2 });
const puffs = swarm(ball, snowWhite, 46, 6),
  balls = swarm(new THREE.SphereGeometry(1, 18, 14), snowWhite, 120, 4);
const flakeTex = canvasTex(160, 160, (g) => {
  g.translate(80, 80);
  g.lineCap = g.lineJoin = 'round';
  for (const [c, w] of [
    [SNOWLINE, 23],
    ['#ffffff', 12],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    for (let a = 0; a < 6; a++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -62);
      g.moveTo(-18, -54);
      g.lineTo(0, -37);
      g.lineTo(18, -54);
      g.stroke();
    }
  }
});
const flakes = swarm(
  new THREE.PlaneGeometry(1, 1),
  flatMat('#fff', {
    map: flakeTex,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
  170
);
const put = (s, i, x, y, z, size, r) => {
  size > 0.002 ? O.position.set(x, y, z) : O.position.set(0, 99, 0);
  O.scale.setScalar(Math.max(1e-5, size));
  r ? O.rotation.set(...r) : O.rotation.set(0, 0, 0);
  O.updateMatrix();
  s.m.setMatrixAt(i, O.matrix);
};

/* Snowballs dropping into the imagined, filled balloon */
const drops = [...Array(16)].map(() => {
  const m = add(hero, ball, snowWhite, null, 4, SNOWLINE);
  return m;
});

const pack = [...Array(150)]
  .map((_, i) => {
    const y = 1 - (2 * (i + hash(i, 90))) / 150,
      a = hash(i, 91) * 6.283,
      q = Math.sqrt(1 - y * y),
      z = Math.sin(a) * q;
    if (z < -0.1) return null;
    const r = 0.07 + hash(i, 65) ** 1.6 * 0.11,
      d = 0.5 - r * 0.75;
    const m = add(
      hero,
      ball,
      snowWhite,
      [
        Math.cos(a) * q * d * (1 - 0.12 * Math.max(0, -y) ** 2),
        y * (d + 0.1) - 0.01,
        z * d,
      ],
      5,
      SNOWLINE,
      0.0002
    );
    return { m, y: y * 0.54, r };
  })
  .filter(Boolean);
const HOME = V(0, -0.42, 0),
  SIZE = 1.2;
function pose(a, b) {
  const full = smooth(0.7, 2.5, b),
    swell = smooth(POP - 0.16, POP, a),
    wob = b > 0 ? Math.sin(b * 11) * Math.exp(-3 * b) * 0.05 : 0;
  const land =
    b > 0.7 ? Math.sin((b - 0.7) * 15) * 0.02 * (1 - smooth(1.9, 2.5, b)) : 0;
  return {
    full,
    x: HOME.x + Math.sin(a * 1.9) * 0.07 + Math.sin(b * 1.6) * 0.04,
    y:
      HOME.y +
      Math.sin(a * 2.6 + 0.4) * 0.07 -
      full * 0.32 +
      Math.sin(b * 2.4) * 0.03 * (1 - full),
    r: Math.sin(a * 2.1) * 0.06 + wob - full * 0.03,
    sx: SIZE * (1 + swell * 0.13 + full * 0.09 + land),
    sy: SIZE * (1 + swell * 0.09 - full * 0.045 - land),
  };
}
function setSky({
  a,
  b = 0,
  k,
  s = 1,
  dx = 0,
  dy = 0,
  open = 0,
  wide = 1,
  amb = 0,
  ambT = 0,
}) {
  const p = pose(Math.min(a, POP), b),
    alive = k < 0;
  p.x += dx;
  p.y += dy;
  p.sx *= s;
  p.sy *= s;
  cutBody.visible = open > 0.001;
  body.visible = !cutBody.visible;
  shines.forEach((m) => {
    m.visible = body.visible;
  });
  hero.visible = alive;
  hero.position.set(p.x, p.y, 0);
  hero.rotation.z = p.r;
  hero.scale.set(p.sx, p.sy, p.sx);
  const xray = smooth(0.35, 0.65, b);
  red.uniforms.alpha.value = 1 - 0.86 * xray;
  red.depthWrite = xray < 0.01;
  shell.visible = xray > 0;
  fill.visible = p.full > 0.005;
  fillMat.uniforms.level.value = -0.72 + 1.3 * p.full;
  pack.forEach((q) => {
    const u = smooth(
      -0.02,
      0.1,
      fillMat.uniforms.level.value * 0.84 - q.y + 0.03
    );
    q.m.visible = xray > 0 && u > 0.02;
    q.m.scale.setScalar(q.r * Math.max(0.01, u));
  });
  drops.forEach((d, i) => {
    const at = 0.55 + i * 0.1,
      u = b - at,
      floor = fillMat.uniforms.level.value * 0.84,
      y = 0.42 - 4.2 * u * u;
    d.visible = u > 0 && y > floor;
    const r = 0.045 + hash(i, 60) * 0.03;
    d.scale.setScalar(r);
    d.position.set((hash(i, 61) - 0.5) * 0.42, y, (hash(i, 62) - 0.5) * 0.3);
  });
  const pts = [];
  for (let i = 0; i <= 12; i++)
    pts.push(
      V(
        Math.sin(i * 0.72 - (a + b) * 3) * 0.055 * (0.25 + i / 12),
        -0.88 - i * 0.07,
        0
      )
    );
  string.geometry.dispose();
  string.geometry = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts),
    50,
    0.013,
    8
  );

  const up = V(0, 0.45 * p.sy, 0).applyAxisAngle(V(0, 0, 1), p.r);
  if (alive) {
    hat.position.set(p.x + up.x, p.y + up.y, 0);
    hat.rotation.set(0.12, 0, p.r + 0.08);
    hat.scale.setScalar(SIZE * s * (1 + (p.sx / s / SIZE - 1) * 0.5));
  } else {
    const g =
      k < 0.45
        ? 1.9 * k - 2.1 * k * k
        : 1.9 * 0.45 - 2.1 * 0.2025 - 0.62 * (k - 0.45);
    hat.position.set(
      p.x + up.x - Math.sin(k * 2.3) * 0.42,
      p.y + up.y + g,
      0.35
    );
    hat.rotation.set(
      0.12 + 0.25 * Math.sin(k * 3),
      0,
      p.r + 0.08 + Math.sin(k * 2.3 + 0.2) * 0.5
    );
    hat.scale.setScalar(SIZE);
  }

  scraps.forEach((s) => {
    s.m.visible = k >= 0 && k < 1.1;
    if (!s.m.visible) return;
    const go = 1 - Math.exp(-6.5 * k);
    s.m.position.set(
      p.x + (Math.cos(s.a) * (0.45 + s.d * go) * p.sx) / SIZE,
      p.y + (Math.sin(s.a) * (0.5 + s.d * go) * p.sx) / SIZE - 2.7 * k * k,
      s.z * go
    );
    s.m.rotation.set(s.p + k * 7, s.p + k * 5, k * 8 + s.p);
    s.m.scale.setScalar(((1.15 * p.sx) / SIZE) * (1 - smooth(0.7, 1.1, k)));
  });

  const on = k >= 0 || amb > 0.01;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = on;
    if (s.l) s.l.visible = on;
  }
  if (!on) return;
  if (amb > 0.01) {
    puffs.m.visible = puffs.l.visible = false;
    const drift = (w, size, key, flat) => {
      for (let i = 0; i < w.n; i++) {
        const r1 = hash(i, key),
          r2 = hash(i, key + 1),
          r3 = hash(i, key + 2);
        put(
          w,
          i,
          (r1 - 0.5) * 4.4 + Math.sin(ambT * 1.2 + r3 * 6) * 0.12,
          3.2 - ((r2 * 6.4 + ambT * (0.55 + r3 * 0.4)) % 6.4),
          (r3 - 0.75) * 3,
          i % 2 ? 0 : size * (0.6 + r3 * 0.9) * amb,
          flat
            ? [
                Math.sin(ambT + r1 * 6) * 0.5,
                Math.cos(ambT + r2 * 6) * 0.5,
                ambT * (r3 - 0.5) * 2 + r1 * 6,
              ]
            : null
        );
      }
      w.m.instanceMatrix.needsUpdate = true;
    };
    drift(balls, 0.04, 40, false);
    drift(flakes, 0.19, 50, true);
    return;
  }
  for (let i = 0; i < puffs.n; i++) {
    const an = hash(i, 30) * 6.283,
      d = (0.25 + 1.25 * Math.sqrt(hash(i, 31))) * s,
      go = 1 - Math.exp(-7 * k),
      r =
        (0.17 + hash(i, 32) * 0.27) *
        s *
        spring(k * 1.6, 8, 9) *
        (1 - smooth(0.28 + hash(i, 34) * 0.3, 0.85 + hash(i, 34) * 0.3, k));
    put(
      puffs,
      i,
      p.x + Math.cos(an) * d * go * 1.05,
      p.y + Math.sin(an) * d * go * 1.1 - 0.35 * k * k,
      (hash(i, 33) - 0.5) * 1.1,
      r
    );
  }
  const falling = (s, size, key, flat) => {
    for (let i = 0; i < s.n; i++) {
      const r1 = hash(i, key),
        r2 = hash(i, key + 1),
        r3 = hash(i, key + 2),
        sc = size * (0.6 + r3 * 0.9),
        spin = flat
          ? [
              Math.sin(k * 1.4 + r1 * 6) * 0.6,
              Math.cos(k * 1.2 + r2 * 6) * 0.6,
              k * (r3 - 0.5) * 3 + r1 * 6,
            ]
          : null;
      if (i < s.n * 0.55) {
        const an = r1 * 6.283,
          d = 0.6 + 2.1 * Math.sqrt(r2),
          go = 1 - Math.exp(-4.6 * k);
        put(
          s,
          i,
          p.x +
            Math.cos(an) * d * go * 0.85 +
            Math.sin(k * 1.8 + r3 * 6) * 0.09,
          p.y +
            Math.sin(an) * d * go * 1.1 -
            (0.3 + r3 * 0.28) * k -
            0.04 * k * k,
          (r3 - 0.35) * 2.4 * go,
          sc * smooth(0, 0.14, k),
          spin
        );
      } else {
        const start = 0.35 + r2 * 2.2,
          u = Math.max(0, k - start);
        put(
          s,
          i,
          (r1 - 0.5) * 4.2 * wide + Math.sin(k * 1.5 + r3 * 6) * 0.12,
          3.1 - u * (1.35 + r3 * 0.7),
          (r3 - 0.5) * 3,
          sc * (u > 0 ? 1 : 0),
          spin
        );
      }
    }
    s.m.instanceMatrix.needsUpdate = true;
  };
  puffs.m.instanceMatrix.needsUpdate = true;
  falling(balls, 0.04, 40, false);
  falling(flakes, 0.19, 50, true);
}

const cam = new THREE.PerspectiveCamera(30, W / H, 2, 60);
const shake = (a) => {
  const k = a - POP;
  return k >= 0 && k < 0.35 ? Math.sin(k * 75) * 0.035 * (1 - k / 0.35) : 0;
};
const one = new THREE.WebGLRenderTarget(W, H, {
    samples: 4,
    type: THREE.HalfFloatType,
  }),
  sum = new THREE.WebGLRenderTarget(W, H, {
    type: THREE.FloatType,
    depthBuffer: false,
  });
const vs =
  'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mix = new THREE.ShaderMaterial({
  uniforms: { t: { value: one.texture }, a: { value: 1 } },
  vertexShader: vs,
  fragmentShader:
    'uniform sampler2D t;uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,a);}',
  transparent: true,
  depthTest: false,
  depthWrite: false,
});
const out = new THREE.ShaderMaterial({
  uniforms: { t: { value: sum.texture } },
  vertexShader: vs,
  fragmentShader:
    'uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb;float d=length((v-.5)*vec2(.8,1.));gl_FragColor=vec4(c*(1.-.26*smoothstep(.36,.72,d)),1.);}',
  depthTest: false,
  depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mix);
quad.frustumCulled = false;
const flat = new THREE.Scene();
flat.add(quad);
const flatCam = new THREE.Camera();
const ellipsoid = (parent, mat, pos, scale, px = 7, line, back) => {
  const m = add(parent, ball, mat, pos, px, line, back);
  m.scale.set(...scale);
  return m;
};
const drink = (parent, r, y, color) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), flatMat(color));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  parent.add(m);
};
const box = (parent, w, h, d, mat, pos, px = 7, r = 0.05) =>
  add(parent, new RoundedBoxGeometry(w, h, d, 5, r), mat, pos, px);
const tube = (pts, r, seg = 40) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 14);

/* The balloon with two little doors, to look inside */
const PHI = 0.92,
  LO = profile.findIndex((p) => p.y > -0.4),
  HI = profile.findIndex((p) => p.y > 0.26);
const cutBody = new THREE.Group();
hero.add(cutBody);
const doorL = new THREE.Group(),
  doorR = new THREE.Group();
{
  const skin = toon('#ff5059', '#d4293c', { glow: '#ff7f86', cut: -0.12 }),
    inside = flatMat('#8f1f35', { side: THREE.BackSide }),
    insideDoor = flatMat('#ffa3aa', { side: THREE.BackSide });
  const part = (parent, pts, from, len, inner, off) => {
    const geo = new THREE.LatheGeometry(pts, 60, from, len);
    const m = add(parent, geo, skin, off, 9);
    const n = new THREE.Mesh(geo, inner);
    n.scale.setScalar(0.992);
    m.add(n);
    return m;
  };
  part(cutBody, profile, PHI, Math.PI * 2 - 2 * PHI, inside);
  part(cutBody, profile.slice(0, LO + 1), -PHI, 2 * PHI, inside);
  part(cutBody, profile.slice(HI), -PHI, 2 * PHI, inside);
  const mid = profile.slice(LO, HI + 1),
    at = (p, f) => V(Math.sin(f) * p.x, p.y, Math.cos(f) * p.x);
  const rim = [];
  mid.forEach((p) => rim.push(at(p, -PHI)));
  for (let i = 1; i < 24; i++)
    rim.push(at(profile[HI], -PHI + (i / 24) * 2 * PHI));
  [...mid].reverse().forEach((p) => rim.push(at(p, PHI)));
  for (let i = 1; i < 24; i++)
    rim.push(at(profile[LO], PHI - (i / 24) * 2 * PHI));
  const loop = (pts) =>
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts, true),
      220,
      0.02,
      10
    );
  add(cutBody, loop(rim), flatMat('#ffa3aa'), null, 5);
  for (const [door, side] of [
    [doorL, -1],
    [doorR, 1],
  ]) {
    const hinge = V(Math.sin(side * PHI) * 0.585, 0, Math.cos(PHI) * 0.585);
    door.position.copy(hinge);
    cutBody.add(door);
    const off = hinge.clone().negate().toArray();
    part(door, mid, side < 0 ? -PHI : 0, PHI, insideDoor, off);
    const edge = [];
    mid.forEach((p) => edge.push(at(p, side * PHI)));
    for (let i = 1; i < 14; i++)
      edge.push(at(profile[HI], side * PHI * (1 - i / 14)));
    [...mid].reverse().forEach((p) => edge.push(at(p, 0)));
    for (let i = 1; i < 14; i++)
      edge.push(at(profile[LO], (side * PHI * i) / 14));
    add(door, loop(edge), flatMat('#ffa3aa'), off, 5);
  }
}
/* One comic star for the pop on the laptop screen */
const starTex = canvasTex(1024, 1024, (c) => {
  c.lineJoin = 'round';
  c.strokeStyle = NAVY;
  c.lineWidth = 12;
  const s = (r1, r2, n, t, f) => {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / n) * Math.PI + t,
        r = (i % 2 ? r2 : r1) * (0.88 + 0.24 * hash(i, 7));
      c[i ? 'lineTo' : 'moveTo'](512 + Math.cos(a) * r, 512 + Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = f;
    c.fill();
  };
  s(440, 262, 15, 0.1, '#ffd400');
  c.stroke();
  s(300, 170, 13, 0.3, '#fff');
});
const burst = new THREE.Mesh(
  new THREE.PlaneGeometry(3.4, 3.4),
  flatMat('#fff', { map: starTex, transparent: true, depthTest: false })
);
burst.renderOrder = 9;
scene.add(burst);
const sideClouds = [
  cloud(-5.6, -1.9, -4, 1.25, 6),
  cloud(5.7, -2.1, -3.4, 1.3, 7),
  cloud(-6.2, 1.9, -7, 1.15, 8),
  cloud(5.9, 1.6, -6.5, 1.1, 9),
];

/* Lettering and comic effects */
const film = document.createElement('canvas');
film.width = W;
film.height = H;
const g = film.getContext('2d');
function letters(text, y, color, k, max = 820, size = 150) {
  if (k <= 0.01) return;
  g.save();
  g.font = `${size}px "Lilita One"`;
  const w = g.measureText(text).width,
    f = Math.min(1, max / w);
  g.translate(W / 2, y);
  g.scale(f * (0.6 + 0.4 * k), f * (0.6 + 0.4 * k));
  g.globalAlpha = clamp(k * 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.fillStyle = NAVY;
  g.lineWidth = 30 / f;
  g.save();
  g.translate(0, 9 / f);
  g.strokeText(text, 0, 0);
  g.restore();
  g.strokeText(text, 0, 0);
  g.fillStyle = color;
  g.fillText(text, 0, 0);
  g.restore();
}
function star(x, y, r1, r2, n, turn) {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / n) * Math.PI + turn,
      r = (i % 2 ? r2 : r1) * (0.88 + 0.24 * hash(i, 7));
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
}
function pill(text, y, k, bg, fg, size = 46) {
  if (k <= 0.01) return;
  g.save();
  g.font = `600 ${size}px Fredoka`;
  const w = g.measureText(text).width + 64,
    h = size * 1.75;
  g.translate(W / 2, y);
  g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
  g.globalAlpha = clamp(k * 2);
  g.beginPath();
  g.roundRect(-w / 2, -h / 2, w, h, h / 2);
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.stroke();
  g.fillStyle = bg;
  g.fill();
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 3);
  g.restore();
}
function pair(t, one, t1, two, t2) {
  letters(one, 395, '#ffffff', spring(t - t1));
  letters(two, 540, '#ffd400', spring(t - t2));
}

/* Helpers most films need: the plain red balloon (no Santa hat, no snow), and a mouse pointer drawn over the picture */
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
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
