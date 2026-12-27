/* Film X5: Popping candy holds high-pressure gas bubbles (CO2 at ~40x air pressure in hot sugar). LENGTH: 15 */
const X5 = {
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
let x5Px = [W / 2, H / 2];
function x5u(t) {
  return t >= X5.home ? t - X5.end : t;
}
function x5shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X5.click,
    live = t >= X5.sky && t < X5.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X5.click - t) * 0.2
        : t - X5.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X5.sky, X5.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x5Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
const X5C = ['#ff6fb5', '#7fd0ff', '#ffd400', '#96e600', '#b48cff'];
function x5bg(c = '#ffe3f1') {
  g.save();
  g.fillStyle = c;
  g.fillRect(0, 0, W, H);
  g.restore();
}
function x5bit(x, y, s, i, glint = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(i * 1.7);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.fillStyle = X5C[i % 5];
  g.beginPath();
  g.moveTo(-30, -20);
  g.lineTo(10, -32);
  g.lineTo(34, -4);
  g.lineTo(18, 28);
  g.lineTo(-24, 22);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  for (let j = 0; j < 3; j++) {
    g.beginPath();
    g.arc(-10 + j * 12, -6 + (j % 2) * 12, 5, 0, 7);
    g.fill();
  }
  g.restore();
}
function x5mini(x, y, k) {
  if (k < 0 || k > 0.2) return;
  const e = 1 - Math.exp(-25 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 5;
  star(x, y, 70 * e, 40 * e, 9, 0.3);
  g.fillStyle = '#ffffff';
  g.globalAlpha = 1 - k / 0.2;
  g.fill();
  g.stroke();
  g.restore();
}
// a tongue with candy bits popping off it
function x5tongue(u, t, from) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ff8fa3';
  g.beginPath();
  g.moveTo(160, 1920);
  g.lineTo(160, 1250);
  g.quadraticCurveTo(160, 880, 540, 880);
  g.quadraticCurveTo(920, 880, 920, 1250);
  g.lineTo(920, 1920);
  g.fill();
  g.stroke();
  g.strokeStyle = '#e0607a';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(540, 980);
  g.lineTo(540, 1500);
  g.stroke();
  g.restore();
  for (let i = 0; i < 18; i++) {
    const x = 260 + hash(i, 31) * 560,
      y = 1020 + hash(i, 32) * 600,
      p = from + hash(i, 33) * 2.2,
      k = u - p,
      hop = k > 0 ? Math.max(0, k * 1600 - 4000 * k * k) : 0,
      s = k > 0 ? Math.max(0, 1 - k * 1.2) : 1;
    if (s > 0)
      x5bit(
        x +
          (k > 0
            ? (hash(i, 34) - 0.5) * 200 * k
            : Math.sin(t * 20 + i) * (u > from - 0.5 ? 2 : 0)),
        y - hop,
        2.0 * s,
        i
      );
    x5mini(x, y - 20, k);
  }
}
function x5pot(u, t, press) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ff8a3c';
  for (let i = 0; i < 5; i++) {
    const f = Math.sin(t * 12 + i) * 10;
    g.beginPath();
    g.moveTo(320 + i * 110, 1760);
    g.quadraticCurveTo(300 + i * 110, 1680 + f, 345 + i * 110, 1640 + f);
    g.quadraticCurveTo(370 + i * 110, 1700, 360 + i * 110, 1760);
    g.fill();
  }
  g.fillStyle = '#5a6080';
  g.beginPath();
  g.roundRect(220, 1050, 640, 560, 30);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffb347';
  g.beginPath();
  g.ellipse(540, 1080, 300, 60, 0, 0, 7);
  g.fill();
  g.stroke();
  for (let i = 0; i < 14; i++) {
    const q = (t * 0.8 + hash(i, 41)) % 1;
    g.fillStyle = '#ffffff';
    g.strokeStyle = NAVY;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(
      300 + hash(i, 42) * 480,
      1100 + 440 * (1 - q),
      10 + q * 8 * press,
      0,
      7
    );
    g.fill();
    g.stroke();
  }
  if (press > 0) {
    g.fillStyle = '#7fd0ff';
    g.strokeStyle = NAVY;
    g.lineWidth = 8;
    for (const x of [330, 750]) {
      const y = 820 + Math.sin(t * 10 + x) * 8;
      g.beginPath();
      g.moveTo(x - 50, y - 120);
      g.lineTo(x + 50, y - 120);
      g.lineTo(x + 50, y + 20);
      g.lineTo(x + 90, y + 20);
      g.lineTo(x, y + 120);
      g.lineTo(x - 90, y + 20);
      g.lineTo(x - 50, y + 20);
      g.closePath();
      g.globalAlpha = press;
      g.fill();
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  g.restore();
}
function x5slab(k) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  const n = 9,
    crack = smooth(0.9, 1.3, k);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / 3),
      c = i % 3,
      x = 270 + c * 270 + (c - 1) * crack * 60,
      y = 1000 + r * 230 + (r - 1) * crack * 60;
    g.fillStyle = X5C[i % 5];
    g.beginPath();
    g.roundRect(x - 125, y - 105, 250, 210, 14);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.strokeStyle = NAVY;
    g.lineWidth = 4;
    for (let j = 0; j < 7; j++) {
      g.beginPath();
      g.arc(
        x - 90 + hash(i * 7 + j, 51) * 180,
        y - 70 + hash(i * 7 + j, 52) * 140,
        8 + hash(i * 7 + j, 53) * 8,
        0,
        7
      );
      g.fill();
      g.stroke();
    }
    g.lineWidth = 10;
  }
  g.restore();
}
function x5cursor(x, y, press) {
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
function x5words(t) {
  const u = x5u(t);
  if (u < X5.rew) {
    x5bg();
    x5tongue(u + 1.0, t, 0);
    pair(t, 'POPPING CANDY IS FULL OF', -1, 'HIGH-PRESSURE BUBBLES.', -1);
  } else if (u < X5.a) {
    x5bg();
    x5tongue(0, t, 99);
    const k = (u - X5.rew) / (X5.a - X5.rew);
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
  } else if (u < X5.b) {
    x5bg('#fff1d6');
    x5pot(u, t, smooth(X5.a + 0.6, X5.a + 1.0, u));
    pair(
      t,
      'GAS IS PRESSED INTO HOT SUGAR',
      X5.a + 0.05,
      'AT ABOUT 40 TIMES AIR PRESSURE.',
      X5.a + 0.7
    );
  } else if (u < X5.c) {
    x5bg('#eaf6ff');
    x5slab(u - X5.b);
    pair(
      t,
      'IT COOLS HARD',
      X5.b + 0.05,
      'AROUND TINY GAS BUBBLES.',
      X5.b + 0.6
    );
  } else if (u < X5.sky) {
    x5bg();
    x5tongue(u, t, X5.c + 0.6);
    pair(
      t,
      'YOUR MOUTH MELTS THE SUGAR:',
      X5.c + 0.05,
      'POP, POP, POP.',
      X5.c + 0.6
    );
  } else {
    const k = t - X5.click;
    pair(
      t,
      k < 0 ? 'ONE MORE' : 'POP.',
      k < 0 ? X5.sky + 0.1 : X5.click + 0.05,
      k < 0 ? 'FOR THE ROAD.' : '',
      k < 0 ? X5.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x5Px;
      x5cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x5Px;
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
      spring(t - X5.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X5.home - 0.25 && t < X5.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X5.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const crackle = (from, to) => {
    for (let i = 0; i < 18; i++) {
      const at = from + hash(i, 33) * 2.2;
      if (at >= 0 && at < to)
        play(at, 0.35 + hash(i, 35) * 0.2, 2.2 + hash(i, 36));
    }
  };
  crackle(-1.0, X5.rew);
  air(X5.rew, X5.a - X5.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X5.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(X5.a, X5.b - X5.a, 300, 200, 0.06, 1);
  air(X5.a + 0.6, 2.0, 1800, 2400, 0.05, 1.5);
  for (let i = 0; i < 4; i++)
    tone(1800 + i * 300, X5.b + 1.0 + i * 0.05, 0.04, 0.06, 'square', 1500);
  pluck(784, X5.b + 0.3, 0.05);
  crackle(X5.c + 0.6, X5.sky);
  air(X5.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X5.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X5.click, 0.95);
}
const FILM = { shot: x5shot, words: x5words, sound: x5sound };
