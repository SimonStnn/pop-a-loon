/* Film G4: 1 in 20 balloons doesn't burst, it whizzes off (the real FlyAway pop, 5% of clicks). LENGTH: 17 */
const G4 = {
  fly: 0.15,
  rew: 2.0,
  slow: 2.6,
  click1: 3.0,
  rocket: 6.6,
  conf: 10.4,
  click2: 11.6,
  card: 13.4,
  home: 15.6,
  end: 17,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
// The FlyAway pop from src/pop-animations/fly-away.ts, sampled the same way (36 steps over 0.95 s)
const FLY = (() => {
  const out = [{ x: 0, y: 0, h: 0 }];
  let x = 0,
    y = 0;
  for (let i = 1; i <= 36; i++) {
    const p = i / 36,
      loop = 7.2 * Math.max(0, p - 0.08),
      wob = 1.1 * Math.sin(p * 19 + 0.3) * Math.min(1, p * 5),
      h = loop + wob,
      sp = 5.2 * Math.min(1, p * 7) * (1 - p * 0.45);
    x += (Math.sin(h) * sp) / 36;
    y += (Math.cos(h) * sp) / 36;
    out.push({ x, y, h });
  }
  return out;
})();
function flyAt(p) {
  p = clamp(p);
  const f = p * 36,
    i = Math.min(35, Math.floor(f)),
    r = f - i,
    a = FLY[i],
    b = FLY[i + 1],
    air = 1 - p,
    fl = 1 + 0.08 * Math.sin(p * 60);
  return {
    x: (a.x + (b.x - a.x) * r) * 0.62,
    y: (a.y + (b.y - a.y) * r) * 0.62,
    h: a.h + (b.h - a.h) * r,
    sx: (0.22 + 0.78 * air ** 1.3) * fl,
    sy: (0.34 + 0.66 * air) / fl,
    gone: p > 0.97,
  };
}
function flyProgress(t) {
  const u = t >= G4.home ? t - G4.end : t;
  if (t < G4.rew || t >= G4.home) return (u - G4.fly) / 0.95;
  if (t < G4.slow) return -1;
  if (t < G4.rocket) return (t - G4.click1) / 3.3;
  if (t < G4.conf) return 0.3 + 0.08 * smooth(G4.rocket, G4.conf, t);
  return -1;
}
let heroPx = [W / 2, H / 2],
  ppu = 100,
  pNow = 0;
function scr(q) {
  const a = flyAt(q),
    b = flyAt(pNow);
  return [heroPx[0] + (a.x - b.x) * ppu, heroPx[1] - (a.y - b.y) * ppu];
}
function dirNow() {
  const a = scr(Math.max(0, pNow - 0.03)),
    b = scr(pNow),
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
}
function g4shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const p = flyProgress(t),
    conf = t >= G4.conf && t < G4.home,
    k2 = t - G4.click2;
  if (conf) {
    const rise = 1 - smooth(G4.conf, G4.conf + 0.9, t);
    setSky({
      a: k2 < 0 ? POP - 0.6 : t - G4.click2 + POP,
      k: k2,
      dy: -3.4 * rise,
      s: 1,
    });
    plainPop();
    burst.visible = k2 >= 0 && k2 < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k2 + 0.02)));
  } else {
    const f =
      p < 0 ? { x: 0, y: 0, h: 0, sx: 1, sy: 1, gone: false } : flyAt(p);
    setSky({ a: POP - 0.6, k: -1, dx: f.x, dy: f.y, s: 1 });
    plainPop();
    burst.visible = false;
    hero.rotation.z -= f.h;
    hero.scale.x *= f.sx;
    hero.scale.y *= f.sy;
    hero.visible = !f.gone && !(t >= G4.rew && t < G4.slow);
  }
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  heroPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const c2 = hero.position
    .clone()
    .add(new THREE.Vector3(1, 0, 0))
    .project(cam);
  ppu = ((c2.x - c.x) / 2) * W;
  pNow = Math.max(0, p);
  const shake =
    k2 > 0 && k2 < 0.3 ? Math.sin(k2 * 90) * 0.05 * (1 - k2 / 0.3) : 0;
  cam.position.set(shake, 0.12 + shake, 9.6);
  cam.lookAt(shake, shake, 0);
  return [scene, cam];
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
function aimCursor(t, at, from) {
  const k = t - at;
  if (k < -from || k > 0.6) return;
  const u = smooth(-from, -0.12, k),
    [x, y] = heroPx;
  cursor2d(
    THREE.MathUtils.lerp(W + 60, x + 20, u) + (k > 0 ? k * 120 : 0),
    THREE.MathUtils.lerp(1560, y + 30, u) + (k > 0 ? k * 80 : 0),
    k > -0.08 && k < 0.08
  );
}
const trail = [];
function drawTrail(t) {
  if (t < G4.slow || t >= G4.conf) return;
  const p = flyProgress(t);
  if (p <= 0) return;
  g.save();
  g.fillStyle = '#fff';
  g.strokeStyle = NAVY;
  g.lineWidth = 5;
  for (let q = 0.02; q < Math.min(p, 0.97) - 0.03; q += 0.012) {
    const [sx, sy] = scr(q);
    g.beginPath();
    g.arc(sx, sy, 9, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function jets(t) {
  if (t < G4.rocket + 0.3 || t >= G4.conf) return;
  const [x, y] = heroPx,
    [dx, dy] = dirNow(),
    k = spring(t - G4.rocket - 0.3); // air out the back, balloon forward
  g.save();
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  for (let i = 0; i < 9; i++) {
    const q = (t * 1.6 + i / 9) % 1,
      r = 20 + q * 40,
      px = x - dx * (130 + q * 360) + Math.sin(i * 2 + t * 6) * 18 * q,
      py = y - dy * (130 + q * 360) + Math.cos(i * 3 + t * 5) * 18 * q;
    g.globalAlpha = (1 - q) * k;
    g.beginPath();
    g.arc(px, py, r, 0, 7);
    g.fillStyle = '#ffffff';
    g.fill();
    g.stroke();
  }
  g.globalAlpha = k;
  const L = 260 * k,
    ax = x + dx * 170,
    ay = y + dy * 170,
    bx = ax + dx * L,
    by = ay + dy * L,
    nx = -dy,
    ny = dx;
  g.beginPath();
  g.moveTo(ax + nx * 22, ay + ny * 22);
  g.lineTo(bx + nx * 22 - dx * 40, by + ny * 22 - dy * 40);
  g.lineTo(bx + nx * 60 - dx * 60, by + ny * 60 - dy * 60);
  g.lineTo(bx + dx * 30, by + dy * 30);
  g.lineTo(bx - nx * 60 - dx * 60, by - ny * 60 - dy * 60);
  g.lineTo(bx - nx * 22 - dx * 40, by - ny * 22 - dy * 40);
  g.lineTo(ax - nx * 22, ay - ny * 22);
  g.closePath();
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  g.restore();
}
function confetti2d(t) {
  const k = t - G4.click2;
  if (k < 0 || t >= G4.home + 0.3) return;
  const [x0, y0] = heroPx,
    cols = ['#ff5059', '#ffd400', '#21b8a6', '#7f6bd0', '#ff7f86', '#ffffff'];
  g.save();
  g.lineWidth = 4;
  g.strokeStyle = NAVY;
  for (let i = 0; i < 100; i++) {
    const a = hash(i, 101) * 6.283,
      v = 500 + hash(i, 102) * 1300,
      x = x0 + Math.cos(a) * v * k * Math.exp(-0.9 * k),
      y = y0 + Math.sin(a) * v * k * Math.exp(-0.9 * k) + 200 * k * k,
      s = 16 + hash(i, 103) * 14;
    if (y > H + 40) continue;
    g.save();
    g.translate(x, y);
    g.rotate(k * (4 + 8 * hash(i, 104)) + i);
    g.scale(1, Math.cos(k * 9 + i));
    g.fillStyle = cols[i % 6];
    g.fillRect(-s / 2, -s / 4, s, s / 2);
    g.strokeRect(-s / 2, -s / 4, s, s / 2);
    g.restore();
  }
  g.restore();
}
function g4words(t) {
  jets(t);
  confetti2d(t);
  const hook = t < G4.rew || t >= G4.home,
    u = t >= G4.home ? t - G4.end : t;
  if (hook) {
    pair(
      t,
      '1 IN 20 RED BALLOONS',
      t >= G4.home ? G4.home + 0.15 : -1,
      "DOESN'T BURST.",
      t >= G4.home ? G4.home + 0.4 : -1
    );
    aimCursor(u, G4.fly, 1.6);
    if (t >= G4.home) aimCursor(t - G4.end - G4.end, G4.fly, 1.6);
  } else if (t < G4.slow) {
    const k = (t - G4.rew) / (G4.slow - G4.rew);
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
  } else if (t < G4.rocket) {
    pair(
      t,
      'IT LETS ITS AIR OUT',
      G4.slow + 0.1,
      'AND WHIZZES OFF.',
      G4.slow + 0.6
    );
    aimCursor(t, G4.click1, 0.4);
    pill(
      'Slow motion: 3.5x',
      1700,
      spring(t - G4.slow - 0.2),
      '#ffffff',
      NAVY,
      44
    );
  } else if (t < G4.conf) {
    pair(
      t,
      'AIR GOES OUT THE BACK,',
      G4.rocket + 0.1,
      'THE BALLOON GOES FORWARD.',
      G4.rocket + 0.6
    );
    pill(
      'The same push as a rocket',
      1700,
      spring(t - G4.rocket - 1.6),
      '#ffffff',
      NAVY,
      44
    );
  } else if (t < G4.card) {
    const k = t - G4.click2;
    pair(
      t,
      'THE CONFETTI BALLOON',
      G4.conf + 0.1,
      k < 0 ? 'NEVER DOES THAT.' : 'IT ALWAYS BURSTS.',
      k < 0 ? G4.conf + 0.5 : G4.click2 + 0.05
    );
    aimCursor(t, G4.click2, 0.9);
    if (k >= 0 && k < 0.11) {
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
    pill(
      'Red balloon: 5% of pops · confetti balloon: 0%',
      1700,
      spring(k - 0.4),
      '#ffffff',
      NAVY,
      38
    );
  } else {
    pair(
      t,
      'POP-A-LOON',
      G4.card + 0.05,
      'WHICH ONE DID YOU GET?',
      G4.card + 0.4
    );
    pill(
      'Free for Chrome + Firefox, on your laptop',
      1700,
      spring(t - G4.card - 0.5),
      '#ffd400',
      NAVY,
      40
    );
  }
}
function g4sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const sputter = (at, dur, v) => {
    for (let i = 0, n = Math.floor(dur / 0.028); i < n; i++) {
      const q = i / n;
      tone(
        320 - 190 * q + 50 * Math.sin(i * 1.7),
        at + i * 0.028,
        0.035,
        v * (1 - q * 0.6),
        'sawtooth',
        260 - 150 * q
      );
    }
    air(at, dur, 2500, 600, v * 1.4, 1.5);
  };
  const click = (at) => tone(1800, at - 0.02, 0.02, 0.18, 'square', 900);
  click(G4.fly);
  sputter(G4.fly, 0.95, 0.09);
  tone(500, 1.3, 0.25, 0.08, 'triangle', 300);
  air(G4.rew, G4.slow - G4.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, G4.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  click(G4.click1);
  sputter(G4.click1, 3.3, 0.05);
  air(G4.rocket + 0.3, 3.4, 1800, 900, 0.05, 1.2);
  [392, 494, 587].forEach((f, i) => pluck(f, G4.rocket + 0.4 + i * 0.12, 0.09));
  air(G4.conf, 0.9, 400, 1600, 0.08, 1.2);
  click(G4.click2);
  play(G4.click2, 0.95);
  for (let i = 0; i < 30; i++)
    tone(
      2400 + 1600 * hash(i, 111),
      G4.click2 + 0.05 + hash(i, 112) * 1.2,
      0.05,
      0.03,
      'sine'
    );
  [523, 659, 784, 1047].forEach((f, i) => pluck(f, G4.card + i * 0.1, 0.1));
}
const FILM = { shot: g4shot, words: g4words, sound: g4sound };
