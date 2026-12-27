/* Film X3: The popcorn pop isn't the crack (steam escaping after a silent crack). LENGTH: 15 */
const X3 = {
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
let x3Px = [W / 2, H / 2];
function x3u(t) {
  return t >= X3.home ? t - X3.end : t;
}
function x3shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X3.click,
    live = t >= X3.sky && t < X3.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X3.click - t) * 0.2
        : t - X3.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X3.sky, X3.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x3Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x3pan() {
  g.save();
  g.fillStyle = '#fff1d6';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ff8a3c';
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(240 + i * 150, 1720);
    g.quadraticCurveTo(200 + i * 150, 1640, 260 + i * 150, 1600);
    g.quadraticCurveTo(290 + i * 150, 1660, 280 + i * 150, 1720);
    g.fill();
  }
  g.fillStyle = '#4a4f6a';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  g.ellipse(540, 1540, 420, 70, 0, 0, Math.PI);
  g.lineTo(120, 1540);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillRect(940, 1515, 160, 30);
  g.strokeRect(940, 1515, 160, 30);
  g.restore();
}
function x3kernel(x, y, s, wob, steam, crack) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(wob * 30) * 0.06 * Math.min(1, wob));
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffc531';
  g.beginPath();
  g.moveTo(0, -200);
  g.bezierCurveTo(150, -180, 170, 80, 0, 200);
  g.bezierCurveTo(-170, 80, -150, -180, 0, -200);
  g.fill();
  g.stroke();
  g.fillStyle = '#e0912a';
  g.beginPath();
  g.moveTo(-40, 160);
  g.quadraticCurveTo(0, 230, 40, 160);
  g.quadraticCurveTo(0, 175, -40, 160);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)';
  g.beginPath();
  g.ellipse(-60, -90, 22, 50, -0.3, 0, 7);
  g.fill();
  if (steam > 0) {
    g.save();
    g.beginPath();
    g.ellipse(0, 0, 105, 150, 0, 0, 7);
    g.clip();
    for (let i = 0; i < 26; i++) {
      const r = (4 + hash(i, 5) * 10) * (0.4 + steam),
        px = (hash(i, 6) - 0.5) * 180 + Math.sin(wob * 9 + i) * 6,
        py = (hash(i, 7) - 0.5) * 260 + Math.cos(wob * 8 + i) * 6;
      g.globalAlpha = Math.min(1, steam * 1.4);
      g.fillStyle = '#ffffff';
      g.strokeStyle = '#9ab';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(px, py, r, 0, 7);
      g.fill();
      g.stroke();
    }
    g.restore();
  }
  if (crack > 0) {
    g.strokeStyle = NAVY;
    g.lineWidth = 8;
    g.beginPath();
    let px = 20,
      py = -190;
    g.moveTo(px, py);
    for (let i = 1; i <= 8 * crack; i++) {
      px += (hash(i, 11) - 0.5) * 60;
      py += 45;
      g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
}
function x3corn(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#fffaf0';
  for (const [cx, cy, r] of [
    [-80, -40, 90],
    [70, -60, 95],
    [0, -130, 85],
    [-40, 60, 85],
    [80, 50, 80],
    [0, 0, 90],
  ]) {
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#ffd56a';
  g.beginPath();
  g.ellipse(10, 110, 50, 30, 0, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function x3steam(x, y, k) {
  if (k < 0 || k > 1.2) return;
  g.save();
  for (let i = 0; i < 12; i++) {
    const an = -Math.PI / 2 + (hash(i, 21) - 0.5) * 2.2,
      v = 300 + hash(i, 22) * 500,
      r = 30 + k * 80;
    g.globalAlpha = Math.max(0, 0.9 - k * 0.75);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x + Math.cos(an) * v * k, y + Math.sin(an) * v * k, r, 0, 7);
    g.fill();
  }
  g.restore();
}
// u at which this kernel pops (steam out + bloom)
function x3pop(u, p, x = 540, y = 1150) {
  const k = u - p;
  if (k < 0) {
    x3kernel(x, y, 1, Math.max(0, u - p + 2), 0.2, 0);
    return;
  }
  x3steam(x, y - 120, k);
  const j = Math.max(0, k * 2400 - 4200 * k * k);
  x3corn(x, y - j * 0.5, Math.min(1.3, 0.3 + spring(k) * 1.0));
  if (k < 0.12) {
    const e = 1 - Math.exp(-22 * (k + 0.02));
    g.save();
    g.lineJoin = 'round';
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    star(x, y, 340 * e, 190 * e, 13, 0.2);
    g.fillStyle = '#ffd400';
    g.fill();
    g.stroke();
    g.restore();
  }
}
function x3cursor(x, y, press) {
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
function x3words(t) {
  const u = x3u(t);
  if (u < X3.rew) {
    x3pan();
    x3pop(u, 0.25);
    pair(t, 'THE POPCORN POP', -1, "ISN'T THE CRACK.", -1);
  } else if (u < X3.a) {
    x3pan();
    x3corn(540, 1150, 1.3);
    const k = (u - X3.rew) / (X3.a - X3.rew);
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
  } else if (u < X3.b) {
    x3pan();
    x3kernel(540, 1150, 1.25, u - X3.a, smooth(X3.a + 0.3, X3.b, u), 0);
    pair(
      t,
      'INSIDE THE KERNEL,',
      X3.a + 0.05,
      'WATER TURNS TO STEAM.',
      X3.a + 0.6
    );
  } else if (u < X3.c) {
    x3pan();
    x3kernel(
      540,
      1150,
      1.25,
      (u - X3.a) * 1.5,
      1,
      smooth(X3.b + 0.5, X3.b + 0.8, u)
    );
    pair(
      t,
      'FIRST THE SHELL CRACKS...',
      X3.b + 0.05,
      '...WITHOUT A SOUND.',
      X3.b + 1.0
    );
  } else if (u < X3.sky) {
    x3pan();
    if (u < X3.c + 0.5) x3kernel(540, 1150, 1.25, (u - X3.a) * 1.5, 1, 1);
    else x3pop(u, X3.c + 0.5);
    pair(
      t,
      'THEN THE STEAM RUSHES OUT:',
      X3.c + 0.05,
      'THAT IS THE POP.',
      X3.c + 0.55
    );
    pill(
      "Researchers' explanation, from high-speed video",
      1800,
      spring(u - X3.c - 1.0),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - X3.click;
    pair(
      t,
      k < 0 ? 'OURS POP' : 'POP.',
      k < 0 ? X3.sky + 0.1 : X3.click + 0.05,
      k < 0 ? 'ON A CLICK.' : '',
      k < 0 ? X3.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x3Px;
      x3cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x3Px;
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
      spring(t - X3.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X3.home - 0.25 && t < X3.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X3.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x3sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const sizzle = (a, d) => air(a, d, 5000, 7000, 0.035, 0.4);
  sizzle(0, X3.rew);
  play(0.25, 0.8, 1.3);
  air(0.25, 0.4, 3000, 800, 0.1, 1);
  air(X3.rew, X3.a - X3.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X3.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  sizzle(X3.a, X3.c + 0.5 - X3.a);
  tone(300, X3.a + 0.5, 2.2, 0.03, 'sine', 600);
  play(X3.c + 0.5, 0.85, 1.25);
  air(X3.c + 0.5, 0.5, 3000, 800, 0.12, 1);
  sizzle(X3.c + 0.6, X3.sky - X3.c - 0.6);
  air(X3.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X3.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X3.click, 0.95);
}
const FILM = { shot: x3shot, words: x3words, sound: x3sound };
