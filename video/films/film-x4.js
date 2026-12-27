/* Film X4: Cracking knuckles makes a bubble (a gas cavity forms; MRI study 2015). LENGTH: 15 */
const X4 = {
  rew: 2.0,
  a: 2.6,
  b: 5.2,
  c: 7.8,
  sky: 10.4,
  click: 11.6,
  card: 12.6,
  home: 13.6,
  end: 15.0,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let x4Px = [W / 2, H / 2];
function x4u(t) {
  return t >= X4.home ? t - X4.end : t;
}
function x4shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X4.click,
    live = t >= X4.sky && t < X4.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X4.click - t) * 0.2
        : t - X4.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X4.sky, X4.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x4Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x4bg(scan) {
  g.save();
  g.fillStyle = scan ? '#141a33' : '#ffe9dc';
  g.fillRect(0, 0, W, H);
  if (scan) {
    g.strokeStyle = 'rgba(120,200,255,.12)';
    g.lineWidth = 2;
    for (let y = 0; y < H; y += 24) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
  }
  g.restore();
}
// a finger joint seen from the side, big. gap: 0..1 how far pulled; bub: 0..1 bubble size; scan: x-ray colours
function x4joint(gap, bub, scan, t) {
  const cx = 540,
    cy = 1150,
    d = 40 + gap * 90;
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = scan ? '#bfe6ff' : NAVY;
  g.fillStyle = scan ? 'rgba(120,180,255,.18)' : '#ffcfa3';
  g.beginPath();
  g.roundRect(cx - 220, cy - 620, 440, 1240, 200);
  g.fill();
  g.stroke();
  g.fillStyle = scan ? 'rgba(90,200,255,.35)' : 'rgba(140,210,255,.7)';
  g.beginPath();
  g.ellipse(cx, cy, 190, 150 + d * 0.6, 0, 0, 7);
  g.fill();
  g.fillStyle = scan ? '#e8f4ff' : '#fffaf0';
  g.strokeStyle = scan ? '#ffffff' : NAVY;
  g.beginPath();
  g.moveTo(cx - 110, cy - 600);
  g.lineTo(cx - 110, cy - d - 60);
  g.quadraticCurveTo(cx - 140, cy - d, cx, cy - d);
  g.quadraticCurveTo(cx + 140, cy - d, cx + 110, cy - d - 60);
  g.lineTo(cx + 110, cy - 600);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(cx - 110, cy + 600);
  g.lineTo(cx - 110, cy + d + 60);
  g.quadraticCurveTo(cx - 150, cy + d, cx, cy + d + 10);
  g.quadraticCurveTo(cx + 150, cy + d, cx + 110, cy + d + 60);
  g.lineTo(cx + 110, cy + 600);
  g.fill();
  g.stroke();
  if (bub > 0) {
    const r = 20 + bub * 70 + Math.sin(t * 9) * 2;
    g.fillStyle = scan ? '#000814' : '#ffffff';
    g.strokeStyle = scan ? '#ffd400' : NAVY;
    g.lineWidth = 8;
    g.beginPath();
    g.ellipse(cx, cy + 5, r * 1.3, r * 0.8 * (0.6 + gap * 0.4), 0, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function x4star(x, y, k, s = 1) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 360 * e * s, 200 * e * s, 13, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 220 * e * s, 120 * e * s, 11, 0.4);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function x4arrows(k) {
  g.save();
  g.globalAlpha = k;
  g.fillStyle = '#ffd400';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    const y = 1150 + sd * (330 + k * 40);
    g.beginPath();
    g.moveTo(860, y);
    g.lineTo(820, y - sd * 60);
    g.lineTo(845, y - sd * 60);
    g.lineTo(845, y - sd * 140);
    g.lineTo(875, y - sd * 140);
    g.lineTo(875, y - sd * 60);
    g.lineTo(900, y - sd * 60);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}
function x4cursor(x, y, press) {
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
function x4words(t) {
  const u = x4u(t);
  if (u < X4.rew) {
    x4bg(1);
    const k = u - 0.3,
      gp = k < 0 ? smooth(-0.6, 0, k) : 1;
    x4joint(gp, k > 0 ? spring(k) : 0, 1, t);
    x4star(540, 1155, k, 0.8);
    pair(t, 'CRACKING YOUR KNUCKLES', -1, 'MAKES A BUBBLE.', -1);
  } else if (u < X4.a) {
    x4bg(1);
    x4joint(1, 1, 1, t);
    const k = (u - X4.rew) / (X4.a - X4.rew);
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
  } else if (u < X4.b) {
    x4bg(0);
    x4joint(0, 0, 0, t);
    pair(
      t,
      'YOUR FINGER JOINTS',
      X4.a + 0.05,
      'SIT IN A LITTLE FLUID.',
      X4.a + 0.6
    );
  } else if (u < X4.c) {
    x4bg(0);
    const gp = smooth(X4.b + 0.3, X4.c, u) * 0.8;
    x4joint(gp, 0, 0, t);
    x4arrows(smooth(X4.b, X4.b + 0.4, u));
    pair(
      t,
      'PULL THE JOINT APART...',
      X4.b + 0.05,
      'THE PRESSURE DROPS.',
      X4.b + 0.8
    );
  } else if (u < X4.sky) {
    const k = u - X4.c - 0.4,
      sc = u > X4.c + 1.6;
    x4bg(sc);
    x4joint(
      k < 0 ? 0.8 + smooth(X4.c, X4.c + 0.4, u) * 0.2 : 1,
      k > 0 ? spring(k) : 0,
      sc,
      t
    );
    x4star(540, 1155, k, 0.8);
    pair(t, '...AND A GAS BUBBLE FORMS:', X4.c + 0.05, 'CRACK.', X4.c + 0.4);
    pill(
      'Seen in an MRI scanner (2015 study)',
      1800,
      spring(u - X4.c - 1.6),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - X4.click;
    pair(
      t,
      k < 0 ? "THAT BUBBLE DOESN'T POP." : 'OURS DO.',
      k < 0 ? X4.sky + 0.1 : X4.click + 0.05,
      '',
      99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x4Px;
      x4cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x4Px;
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
      spring(t - X4.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X4.home - 0.25 && t < X4.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X4.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x4sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const crack = (at) => {
    play(at, 0.75, 1.6);
    tone(2400, at, 0.02, 0.15, 'square', 1500);
  };
  tone(80, 0, 2.0, 0.04, 'sine', 80);
  crack(0.3);
  air(X4.rew, X4.a - X4.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X4.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  pluck(523, X4.a + 0.4, 0.05);
  pluck(659, X4.a + 0.6, 0.05);
  tone(200, X4.b + 0.3, 2.2, 0.05, 'sine', 120);
  crack(X4.c + 0.4);
  tone(80, X4.c + 1.6, 2.4, 0.04, 'sine', 80);
  for (let i = 0; i < 6; i++)
    tone(1200, X4.c + 1.7 + i * 0.35, 0.05, 0.03, 'sine', 1200);
  air(X4.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X4.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X4.click, 0.95);
}
const FILM = { shot: x4shot, words: x4words, sound: x4sound };
