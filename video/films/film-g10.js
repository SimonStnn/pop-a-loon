/* Film G10: 3 ghosts in a row, is it broken? Real random is clumpy. LENGTH: 18.4 */
const GX = {
  rew: 2.4,
  even: 3.0,
  clump: 7.0,
  music: 11.0,
  sky: 14.6,
  click: 16.0,
  card: 17.0,
  end: 18.4,
};
const HOOK = [
  [-0.7, 0.3],
  [0.5, 1.15],
  [1.25, 1.9],
];
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const tinted = hero.children.filter(
  (m) =>
    m.material &&
    m.material.uniforms &&
    m.material.uniforms.lit &&
    m.material.uniforms.lit.value.getHexString() === 'ff5059'
);
const TYPES = {
  red: ['#ff5059', '#d4293c', '#ff7f86', 1],
  gold: ['#ffd24a', '#d09a1e', '#fff0a8', 1],
  ghost: ['#e9e9f0', '#b0b0c2', '#ffffff', 0.55],
};
function tint(type, t) {
  const [l, s, gl, a] = TYPES[type];
  tinted.forEach((m) => {
    m.material.uniforms.lit.value.set(l);
    m.material.uniforms.shade.value.set(s);
    m.material.uniforms.glow.value.set(gl);
    m.material.transparent = true;
    m.material.uniforms.alpha.value =
      type === 'ghost' ? a + 0.15 * Math.sin(t * 4) : 1;
    m.material.depthWrite = type !== 'ghost';
  });
}
let heroPx = [W / 2, H / 2];
function rideBalloon(t, start, popAt, type) {
  const k = t - popAt,
    rise = smooth(start, popAt - 0.05, t);
  setSky({ a: k < 0 ? POP - 0.6 : k + POP, k, dy: -3.6 + rise * 3.4 });
  plainPop();
  tint(type, t);
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
}
function gxShot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const hook = t < GX.rew || t >= GX.end - 0.0001;
  let slot = null;
  if (t < GX.rew) {
    slot = HOOK.findIndex(
      ([s, p], i) => t >= s && (i === 2 || t < HOOK[i + 1][0])
    );
    slot = slot < 0 ? 0 : slot;
    const [s, p] = HOOK[slot];
    rideBalloon(t, s, p, 'ghost');
  } else if (t >= GX.sky && t < GX.card)
    rideBalloon(t, GX.sky + 0.1, GX.click, 'ghost');
  else {
    setSky({ a: POP + 3, k: 3 });
    plainPop();
    tint('red', t);
    burst.visible = false;
    hero.visible = false;
  }
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  heroPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const lastPop = t < GX.rew ? HOOK[Math.max(0, slot)][1] : GX.click,
    k = t - lastPop,
    sh = k > 0 && k < 0.25 ? Math.sin(k * 90) * 0.04 * (1 - k / 0.25) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function miniBalloon(x, y, type, s = 1, a = 1) {
  const [l, sh, gl] = TYPES[type];
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.globalAlpha *= type === 'ghost' ? 0.7 * a : a;
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, 34);
  g.quadraticCurveTo(-6, 46, 2, 58);
  g.stroke();
  g.fillStyle = l;
  g.beginPath();
  g.ellipse(0, 0, 26, 32, 0, 0, 7);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-6, 36);
  g.lineTo(6, 36);
  g.lineTo(0, 30);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = gl;
  g.globalAlpha *= 0.8;
  g.beginPath();
  g.ellipse(-9, -12, 6, 10, -0.4, 0, 7);
  g.fill();
  g.restore();
}
const EVEN = Array.from(
  { length: 30 },
  (_, i) => ['red', 'gold', 'ghost'][i % 3]
);
const RAND = (() => {
  const out = [],
    seq = 'rrghhhrgrrrgghrrhrrrgrhhrgggrr';
  for (const c of seq)
    out.push(c === 'r' ? 'red' : c === 'g' ? 'gold' : 'ghost');
  return out;
})();
function grid(t, list, t0, ring) {
  for (let i = 0; i < list.length; i++) {
    const k = spring(t - t0 - i * 0.05),
      x = 160 + (i % 6) * 152,
      y = 760 + Math.floor(i / 6) * 190;
    if (k > 0.01)
      miniBalloon(
        x,
        y + (1 - Math.min(1, k)) * -80,
        list[i],
        1.5 * Math.min(1.2, k)
      );
  }
  if (ring) {
    const k = smooth(ring, ring + 0.4, t);
    if (k > 0) {
      g.save();
      g.strokeStyle = '#ffd400';
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.ellipse(
        160 + 4 * 152,
        760 + 190 * 0,
        260,
        100,
        0,
        -Math.PI / 2,
        -Math.PI / 2 + k * Math.PI * 2
      );
      g.stroke();
      g.restore();
    }
  }
}
function playlist(t) {
  const k = smooth(GX.music + 1.6, GX.music + 2.4, t),
    cols = ['#ff5059', '#ff5059', '#ff5059', '#21b8a6', '#21b8a6', '#7f6bd0'],
    spread = [0, 3, 1, 5, 2, 4],
    art = ['A', 'A', 'A', 'B', 'B', 'C'];
  for (let i = 0; i < 6; i++) {
    const from = 720 + i * 150,
      to = 720 + spread[i] * 150,
      y = from + (to - from) * k,
      x = 540 + Math.sin(k * Math.PI) * (i % 2 ? 120 : -120);
    g.save();
    g.translate(x, y);
    g.lineJoin = 'round';
    g.lineWidth = 8;
    g.strokeStyle = NAVY;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(-330, -58, 660, 116, 24);
    g.fill();
    g.stroke();
    g.fillStyle = cols[i];
    g.beginPath();
    g.roundRect(-310, -42, 84, 84, 14);
    g.fill();
    g.stroke();
    g.fillStyle = NAVY;
    g.font = '600 46px Fredoka';
    g.textBaseline = 'middle';
    g.fillText(`Artist ${art[i]}`, -200, 2);
    g.beginPath();
    for (let b = 0; b < 4; b++)
      g.rect(
        200 + b * 22,
        -14 - (Math.sin(t * 9 + b + i) + 1) * 10,
        12,
        28 + (Math.sin(t * 9 + b + i) + 1) * 10
      );
    g.fill();
    g.restore();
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
function popAt(k) {
  if (k < 0 || k >= 0.11) return;
  const e = 1 - Math.exp(-22 * (k + 0.02)),
    [x, y] = heroPx;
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
function aim(t, at, lead) {
  const k = t - at;
  if (k < -lead || k > 0.3) return;
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam),
    x = ((c.x + 1) / 2) * W,
    y = ((1 - c.y) / 2) * H;
  if (!isFinite(x + y)) return;
  const u = smooth(-lead, -0.08, k);
  cursor2d(
    THREE.MathUtils.lerp(W + 60, x + 25, u),
    THREE.MathUtils.lerp(1650, y + 20, u),
    k > -0.07 && k < 0.07
  );
}
function panel(a) {
  g.save();
  g.globalAlpha = a;
  g.fillStyle = '#f4f8fc';
  g.fillRect(0, 0, W, H);
  g.restore();
}
function gxWords(t) {
  if (t < GX.rew) {
    HOOK.forEach(([s, p], i) => {
      aim(t, p, p - s);
      popAt(t - p);
    });
    const n = HOOK.filter(([, p]) => t >= p).length;
    for (let i = 0; i < n; i++)
      miniBalloon(
        380 + i * 160,
        1700,
        'ghost',
        1.6 * Math.min(1, spring(t - HOOK[i][1]))
      );
    pair(t, '3 GHOSTS IN A ROW.', -1, 'IS IT BROKEN?', -1);
  } else if (t < GX.even) {
    const k = (t - GX.rew) / (GX.even - GX.rew);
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
  } else if (t < GX.clump) {
    panel(smooth(GX.even, GX.even + 0.2, t));
    grid(t, EVEN, GX.even + 0.3);
    pair(
      t,
      'WHAT WE EXPECT RANDOM',
      GX.even + 0.05,
      'TO LOOK LIKE.',
      GX.even + 0.4
    );
  } else if (t < GX.music) {
    panel(1);
    grid(t, RAND, GX.clump + 0.1, GX.clump + 2.0);
    pair(
      t,
      'REAL RANDOM:',
      GX.clump + 0.05,
      'CLUMPS AND GAPS.',
      GX.clump + 0.5
    );
    pill(
      'Every draw ignores the one before',
      1780,
      spring(t - GX.clump - 2.4),
      '#ffffff',
      NAVY,
      42
    );
  } else if (t < GX.sky) {
    panel(1);
    playlist(t);
    pair(
      t,
      'A MUSIC APP MADE SHUFFLE',
      GX.music + 0.05,
      'LESS RANDOM ON PURPOSE.',
      GX.music + 0.5
    );
    pill(
      'Because real random felt broken · 2014',
      1780,
      spring(t - GX.music - 2.4),
      '#ffffff',
      NAVY,
      40
    );
  } else if (t < GX.card) {
    pair(
      t,
      'SO 3 GHOSTS IN A ROW?',
      GX.sky + 0.1,
      t < GX.click ? '...' : 'RANDOM DOES THAT.',
      t < GX.click ? GX.sky + 0.5 : GX.click + 0.05
    );
    aim(t, GX.click, 1.0);
    popAt(t - GX.click);
  } else {
    pair(t, 'POP-A-LOON.', GX.card + 0.05, 'RANDOM IS CLUMPY.', GX.card + 0.3);
    pill(
      'Free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - GX.card - 0.4),
      '#ffd400',
      NAVY,
      40
    );
  }
}
function gxSound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const click = (at) => tone(1800, at - 0.03, 0.02, 0.2, 'square', 900);
  HOOK.forEach(([, p], i) => {
    click(p);
    play(p, 0.8);
    tone(700 + i * 150, p + 0.15, 0.15, 0.05, 'triangle');
  });
  tone(400, 2.0, 0.4, 0.06, 'triangle', 250);
  air(GX.rew, GX.even - GX.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, GX.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 30; i++)
    pluck([523, 659, 784][i % 3], GX.even + 0.3 + i * 0.05, 0.04);
  for (let i = 0; i < 30; i++)
    pluck(400 + 400 * hash(i, 31), GX.clump + 0.1 + i * 0.05, 0.04);
  tone(880, GX.clump + 2.0, 0.3, 0.06, 'triangle', 1100);
  air(GX.music + 1.6, 0.8, 800, 2500, 0.08, 1);
  air(GX.sky, 1.1, 500, 2200, 0.1, 1.4);
  click(GX.click);
  play(GX.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) => pluck(f, GX.card + i * 0.1, 0.09));
}
const FILM = { shot: gxShot, words: gxWords, sound: gxSound };
