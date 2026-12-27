/* Film X1: Carnival "confetti" used to be sweets, and balls of chalk. LENGTH: 16.2 */
const X1 = {
  rew: 2.2,
  sweets: 2.8,
  chalk: 6.0,
  big: 9.2,
  sky: 12.0,
  click: 13.2,
  card: 14.2,
  home: 14.8,
  end: 16.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function x1u(t) {
  return t >= X1.home ? t - X1.end : t;
}
function x1shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  setSky({ a: POP + 3, k: 3 });
  plainPop();
  hero.visible = false;
  burst.visible = false;
  cam.position.set(0, 0.12, 9.6);
  cam.lookAt(0, 0, 0);
  return [scene, cam];
}
const X1C = ['#ff5059', '#ffd400', '#21b8a6', '#7f6bd0', '#ff9a3c', '#4a7ac8'];
function x1street() {
  g.save();
  g.fillStyle = '#f3dcc0';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = ['#e8b98a', '#d99a7a', '#efc98f', '#d8a8a0', '#e2b07a'][i];
    g.fillRect(i * 216, 760, 216, 760);
    g.strokeStyle = NAVY;
    g.lineWidth = 6;
    g.strokeRect(i * 216, 760, 216, 760);
    g.fillStyle = '#5a7aa8';
    for (let j = 0; j < 3; j++) {
      g.fillRect(i * 216 + 40, 820 + j * 180, 50, 90);
      g.fillRect(i * 216 + 126, 820 + j * 180, 50, 90);
    }
  }
  g.fillStyle = '#b8a48c';
  g.fillRect(0, 1500, W, 420);
  g.fillStyle = '#a08c74';
  for (let i = 0; i < 40; i++)
    g.fillRect(
      (i % 10) * 110 + (Math.floor(i / 10) % 2) * 55,
      1520 + Math.floor(i / 10) * 100,
      100,
      6
    );
  g.restore();
}
function x1guy(x, y, s, shirt, arm, face) {
  g.save();
  g.translate(x, y);
  g.scale(s, Math.abs(s));
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = shirt;
  g.beginPath();
  g.ellipse(0, 150, 105, 160, 0, Math.PI, 0);
  g.lineTo(105, 320);
  g.lineTo(-105, 320);
  g.closePath();
  g.fill();
  g.stroke();
  const hx = Math.cos(arm) * 150,
    hy = 40 - Math.sin(arm) * 150;
  g.beginPath();
  g.moveTo(60, 70);
  g.lineTo(hx, hy);
  g.lineWidth = 32;
  g.stroke();
  g.strokeStyle = shirt;
  g.lineWidth = 18;
  g.stroke();
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(hx, hy, 24, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 74, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = X1C[(shirt.length * 7) % 6];
  g.beginPath();
  g.moveTo(-60, -60);
  g.lineTo(0, -190);
  g.lineTo(60, -60);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  if (face === 'ow') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 40, -24);
      g.lineTo(sd * 18, -12);
      g.lineTo(sd * 40, 0);
      g.stroke();
    }
    g.beginPath();
    g.ellipse(0, 34, 16, 20, 0, 0, 7);
    g.fill();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -12, 9, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 16, 26, 0.1, Math.PI - 0.1);
    g.stroke();
  }
  g.restore();
}
function x1puff(x, y, k) {
  if (k < 0 || k > 0.8) return;
  g.save();
  g.globalAlpha = 1 - k / 0.8;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) {
    const an = (i / 7) * 7;
    g.beginPath();
    g.arc(
      x + Math.cos(an) * 60 * (0.4 + k),
      y + Math.sin(an) * 50 * (0.4 + k),
      40 * (0.5 + k),
      0,
      7
    );
    g.fill();
  }
  g.restore();
}
function x1ball(x0, y0, x1, y1, k, col = '#ffffff', r = 36) {
  if (k < 0 || k > 1) return;
  const x = x0 + (x1 - x0) * k,
    y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 220;
  g.save();
  g.fillStyle = col;
  g.strokeStyle = NAVY;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function x1fight(u, n = 3) {
  const L = [180, 1250],
    R = [900, 1250];
  for (let i = 0; i < n; i++) {
    const k = (u * 1.3 + i / n) % 1,
      dir = i % 2;
    x1ball(
      dir ? R[0] - 80 : L[0] + 80,
      1180,
      dir ? L[0] + 30 : R[0] - 30,
      1130,
      k
    );
    if (k > 0.92) x1puff(dir ? L[0] + 30 : R[0] - 30, 1130, (k - 0.92) * 6);
  }
  const hit = (u * 1.3) % 1 > 0.9;
  x1guy(
    L[0],
    L[1],
    1.0,
    '#4a7ac8',
    1.1 + Math.sin(u * 8) * 0.6,
    hit ? 'ow' : 'happy'
  );
  x1guy(
    R[0],
    R[1],
    -1.0,
    '#ff7f86',
    1.1 + Math.cos(u * 8) * 0.6,
    !hit ? 'ow' : 'happy'
  );
}
function x1bowl(u) {
  g.save();
  g.translate(540, 1250);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  g.arc(0, 0, 260, 0, Math.PI);
  g.closePath();
  g.fill();
  g.stroke();
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ['#ffffff', '#ffd6e0', '#d6f0ff', '#fff3c4'][i % 4];
    g.strokeStyle = NAVY;
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(
      -220 + (i % 10) * 48,
      -18 - Math.floor(i / 10) * 30 + (i % 2) * 8,
      22,
      14,
      i,
      0,
      7
    );
    g.fill();
    g.stroke();
  }
  g.restore();
}
function x1cbal(x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-10, r * 1.15 + 60, 4, r * 1.15 + 130);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.save();
  g.clip();
  for (let i = 0; i < 22; i++) {
    g.fillStyle = X1C[i % 6];
    g.fillRect(
      (hash(i, 61) - 0.5) * 2 * r,
      (hash(i, 62) - 0.5) * 2.2 * r,
      r * 0.12,
      r * 0.24
    );
  }
  g.restore();
  g.restore();
}
function x1conf(x, y, k) {
  if (k < 0 || k > 3) return;
  for (let i = 0; i < 140; i++) {
    const an = hash(i, 51) * 7,
      v = 500 + hash(i, 52) * 900,
      px =
        x + Math.cos(an) * v * Math.min(k, 0.7) + Math.sin(k * 3 + i) * 30 * k,
      py = y + Math.sin(an) * v * Math.min(k, 0.7) + 300 * k * k;
    g.save();
    g.translate(px, py);
    g.rotate(k * 8 * (hash(i, 53) - 0.5));
    g.fillStyle = X1C[i % 6];
    g.globalAlpha = Math.max(0, 1 - k / 3);
    g.fillRect(-10, -20, 20, 40);
    g.restore();
  }
}
function x1star(x, y, k) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 320 * e, 180 * e, 13, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 200 * e, 110 * e, 11, 0.4);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function x1cursor(x, y, press) {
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
function x1words(t) {
  const u = x1u(t);
  if (u < X1.rew) {
    x1street();
    x1fight(u + 0.5, 4);
    pair(t, 'CARNIVAL "CONFETTI"', -1, 'USED TO BE CHALK.', -1);
  } else if (u < X1.sweets) {
    x1street();
    x1fight(0.3, 0);
    const k = (u - X1.rew) / (X1.sweets - X1.rew);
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
  } else if (u < X1.chalk) {
    x1street();
    x1bowl(u);
    const k = u - X1.sweets;
    for (let i = 0; i < 6; i++) {
      const q = (k * 0.9 + i / 6) % 1;
      x1ball(
        540 + (i - 2.5) * 60,
        1200,
        540 + (i - 2.5) * 260,
        1600,
        q,
        ['#ffffff', '#ffd6e0', '#d6f0ff'][i % 3],
        18
      );
    }
    pair(
      t,
      'IT STARTED WITH SWEETS:',
      X1.sweets + 0.05,
      'SUGAR-COATED SEEDS.',
      X1.sweets + 0.45
    );
    pill(
      '"Confetti" is Italian for small sweets',
      1800,
      spring(k - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < X1.big) {
    x1street();
    x1fight(u, 3);
    pair(
      t,
      'SWEETS COST MONEY,',
      X1.chalk + 0.05,
      'SO MANY THREW CHALK.',
      X1.chalk + 0.45
    );
  } else if (u < X1.sky) {
    x1street();
    x1fight(u * 1.8, 8);
    for (let i = 0; i < 6; i++)
      x1puff(150 + i * 160, 900 + (i % 2) * 140, ((u * 1.5 + i / 6) % 1) * 0.8);
    pair(
      t,
      'THE BATTLES GOT',
      X1.big + 0.05,
      'TOO BIG AND DANGEROUS.',
      X1.big + 0.45
    );
  } else {
    const k = t - X1.click,
      bx = 540,
      by =
        1150 +
        Math.sin(t * 2) * 12 -
        200 * (1 - smooth(X1.sky, X1.sky + 0.9, u));
    if (k < 0) x1cbal(bx, by, 150);
    x1star(bx, by, k);
    x1conf(bx, by, k);
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k);
      x1cursor(
        THREE.MathUtils.lerp(W + 80, bx + 30, uu),
        THREE.MathUtils.lerp(1800, by + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    pair(
      t,
      k < 0 ? 'TODAY IT IS PAPER.' : 'MUCH SOFTER.',
      k < 0 ? X1.sky + 0.1 : X1.click + 0.05,
      '',
      99
    );
    if (t >= X1.card)
      pill(
        'Pop-a-loon · free for Chrome + Firefox, on your laptop',
        1800,
        spring(t - X1.card),
        '#ffd400',
        NAVY,
        38
      );
  }
  if (t > X1.home - 0.25 && t < X1.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X1.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x1sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  const thud = (at) => {
    tone(140, at, 0.08, 0.14, 'sine', 70);
    air(at, 0.3, 1500, 600, 0.08, 1);
  };
  const fight = (from, to, rate) => {
    for (let at = from + 0.05; at < to; at += 1 / rate) thud(at);
  };
  fight(0, X1.rew, (1.3 * 4) / 1.0 / 1.6);
  air(X1.rew, X1.sweets - X1.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X1.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 10; i++)
    pluck(1200 + (i % 3) * 200, X1.sweets + 0.3 + i * 0.3, 0.04);
  fight(X1.chalk, X1.big, 2.6);
  fight(X1.big, X1.sky, 5);
  air(X1.sky, 0.9, 500, 2200, 0.1, 1.4);
  tone(1800, X1.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X1.click, 0.95);
  for (let i = 0; i < 20; i++)
    air(X1.click + 0.05 + i * 0.05, 0.05, 3000 + i * 100, 5000, 0.02, 0.5);
}
const FILM = { shot: x1shot, words: x1words, sound: x1sound };
