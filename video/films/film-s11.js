/* Film S11: The gas that leaves Earth (helium is slowly lost to space; new helium forms underground very slowly). LENGTH: 16.2 */
const S11 = {
  rew: 2.2,
  a: 2.8,
  b: 6.0,
  c: 9.2,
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
let s11Px = [W / 2, H / 2];
function s11u(t) {
  return t >= S11.home ? t - S11.end : t;
}
function s11shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S11.click,
    live = t >= S11.sky && t < S11.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S11.click - t) * 0.2
        : t - S11.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S11.sky, S11.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s11Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function s11atom(x, y, s, t) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 120);
  gr.addColorStop(0, 'rgba(255,240,150,.9)');
  gr.addColorStop(1, 'rgba(255,240,150,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, 0, 120, 0, 7);
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 4;
  for (const r of [0.6, -0.6]) {
    g.save();
    g.rotate(r);
    g.beginPath();
    g.ellipse(0, 0, 80, 30, 0, 0, 7);
    g.stroke();
    const a = t * 6 + r * 3;
    g.fillStyle = '#7fd0ff';
    g.beginPath();
    g.arc(Math.cos(a) * 80, Math.sin(a) * 30, 9, 0, 7);
    g.fill();
    g.restore();
  }
  g.fillStyle = '#ffd400';
  g.strokeStyle = NAVY;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(0, 0, 26, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
// h: 0 ground .. 1 space
function s11air(h, t) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  const mx = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * h));
  gr.addColorStop(0, `rgb(${mx([120, 195, 255], [4, 6, 20])})`);
  gr.addColorStop(1, `rgb(${mx([200, 235, 255], [20, 30, 80])})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (h > 0.5) {
    g.fillStyle = '#fff';
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = Math.min(1, (h - 0.5) * 2) * hash(i, 4);
      g.beginPath();
      g.arc(hash(i, 5) * W, hash(i, 6) * H, 2 + hash(i, 7) * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const cy = 1920 + 2600 + h * 1200 - 2600 * (1 - h) * 0;
  if (h > 0.4) {
    g.fillStyle = '#3f8fd8';
    g.strokeStyle = '#9fd8ff';
    g.lineWidth = 30;
    g.beginPath();
    g.arc(540, 1920 + 3000 - (h - 0.4) * 1600, 3000, 0, 7);
    g.fill();
    g.stroke();
  }
  if (h < 0.6) {
    g.fillStyle = `rgba(255,255,255,${1 - h / 0.6})`;
    for (let i = 0; i < 6; i++) {
      const x = ((hash(i, 1) * W + t * 40) % (W + 200)) - 100,
        y = (hash(i, 2) * H + h * 3000) % H;
      for (const [dx, dy, r] of [
        [0, 0, 70],
        [60, 10, 55],
        [-60, 14, 50],
      ]) {
        g.beginPath();
        g.arc(x + dx, y + dy, r, 0, 7);
        g.fill();
      }
    }
  }
  g.restore();
}
function s11desk(t, leak) {
  g.save();
  g.fillStyle = '#fff0e0';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#c98a5a';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.fillRect(0, 1500, W, 420);
  g.beginPath();
  g.moveTo(0, 1500);
  g.lineTo(W, 1500);
  g.stroke();
  const x = 540,
    y = 1000 + Math.sin(t * 2) * 10;
  g.beginPath();
  g.moveTo(x, y + 230);
  g.quadraticCurveTo(x - 20, y + 380, x + 10, 1500);
  g.stroke();
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.ellipse(x, y, 190, 220, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(x - 70, y - 90, 30, 55, -0.5, 0, 7);
  g.fill();
  g.restore();
  if (leak >= 0)
    for (let i = 0; i < 4; i++) {
      const q = (leak * 0.6 + i / 4) % 1;
      s11atom(540 + Math.sin(q * 6 + i) * 120, 900 - q * 800, 0.5, t + i);
    }
}
function s11rock(t, k) {
  g.save();
  g.fillStyle = '#6b4a3a';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#8a6a50';
  g.fillRect(0, 0, W, 560);
  g.fillStyle = '#7cc46a';
  g.fillRect(0, 520, W, 60);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 580);
  g.lineTo(W, 580);
  g.stroke();
  for (let i = 0; i < 14; i++) {
    g.fillStyle = ['#7a5a44', '#5a3e30', '#8f6b52'][i % 3];
    g.beginPath();
    g.ellipse(
      hash(i, 1) * W,
      800 + hash(i, 2) * 1100,
      120 + hash(i, 3) * 80,
      70 + hash(i, 4) * 40,
      hash(i, 5),
      0,
      7
    );
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#9b6bff';
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 190,
      y = 1500 + (i % 2) * 120;
    g.beginPath();
    g.moveTo(x, y - 50);
    g.lineTo(x + 40, y);
    g.lineTo(x, y + 50);
    g.lineTo(x - 40, y);
    g.closePath();
    g.fill();
    g.stroke();
    const q = (k * 0.25 + i * 0.37) % 1;
    if (k > 0) s11atom(x + Math.sin(q * 9) * 20, y - 80 - q * 300, 0.35, t + i);
  }
  g.restore();
}
function s11cursor(x, y, press) {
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
function s11words(t) {
  const u = s11u(t);
  if (u < S11.rew) {
    const h = 0.55 + smooth(-0.5, S11.rew, u) * 0.45;
    s11air(h, t);
    s11atom(540 + Math.sin(u * 2) * 30, 1050 - u * 60, 1.4, t);
    pair(t, 'THIS GAS WILL LEAVE EARTH', -1, 'AND NOT COME BACK.', -1);
  } else if (u < S11.a) {
    s11air(1, t);
    s11atom(540, 900, 1.4, t);
    const k = (u - S11.rew) / (S11.a - S11.rew);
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
  } else if (u < S11.b) {
    s11desk(t, u - S11.a - 0.8);
    pair(
      t,
      'IT STARTED IN A PARTY BALLOON.',
      S11.a + 0.05,
      'HELIUM SLOWLY LEAKS OUT...',
      S11.a + 0.8
    );
  } else if (u < S11.c) {
    const q = smooth(S11.b, S11.c - 0.2, u);
    s11air(q * 0.95, t);
    s11atom(540 + Math.sin(u * 2) * 40, 1100 - Math.sin(u * 3) * 30, 1.2, t);
    pair(
      t,
      '...AND RISES. TOO LIGHT TO STAY,',
      S11.b + 0.05,
      'SOME IS SLOWLY LOST TO SPACE.',
      S11.b + 0.8
    );
  } else if (u < S11.sky) {
    s11rock(t, u - S11.c);
    pair(
      t,
      'NEW HELIUM FORMS UNDERGROUND,',
      S11.c + 0.05,
      'VERY, VERY SLOWLY.',
      S11.c + 0.7
    );
    pill(
      'From radioactive rock; we collect it with natural gas',
      1800,
      spring(u - S11.c - 1.2),
      '#ffffff',
      NAVY,
      38
    );
  } else {
    const k = t - S11.click;
    pair(
      t,
      k < 0 ? 'OURS NEED' : 'POP.',
      k < 0 ? S11.sky + 0.1 : S11.click + 0.05,
      k < 0 ? 'ZERO HELIUM.' : '',
      k < 0 ? S11.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s11Px;
      s11cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s11Px;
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
      spring(t - S11.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S11.home - 0.25 && t < S11.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S11.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s11sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  tone(660, 0, 2.0, 0.03, 'sine', 990);
  air(0, 2.0, 400, 300, 0.04, 1);
  air(S11.rew, S11.a - S11.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(
      1600 - i * 120,
      S11.rew + i * 0.08,
      0.07,
      0.05,
      'square',
      900 - i * 60
    );
  air(S11.a + 0.8, 2.2, 3000, 5000, 0.03, 0.5);
  for (let i = 0; i < 4; i++)
    pluck(1319 + i * 120, S11.a + 1.0 + i * 0.5, 0.04);
  tone(330, S11.b, 3.0, 0.04, 'sine', 990);
  air(S11.b, 3.0, 800, 200, 0.05, 1);
  tone(70, S11.c, 2.6, 0.06, 'sine', 70);
  for (let i = 0; i < 5; i++) pluck(523 + i * 60, S11.c + 0.6 + i * 0.4, 0.03);
  air(S11.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S11.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S11.click, 0.95);
}
const FILM = { shot: s11shot, words: s11words, sound: s11sound };
