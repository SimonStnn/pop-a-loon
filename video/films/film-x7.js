/* Film X7: Belgium got to keep the Gordon Bennett Cup (Demuyter won 1922, 1923, 1924). LENGTH: 16.2 */
const X7 = {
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
let x7Px = [W / 2, H / 2];
function x7u(t) {
  return t >= X7.home ? t - X7.end : t;
}
function x7shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X7.click,
    live = t >= X7.sky && t < X7.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X7.click - t) * 0.2
        : t - X7.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X7.sky, X7.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x7Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x7sky(sepia = 0) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, sepia ? '#e9d3a8' : '#9fd3ff');
  gr.addColorStop(1, sepia ? '#f6e6c4' : '#e6f4ff');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = sepia ? 'rgba(255,255,255,.5)' : '#ffffff';
  for (let i = 0; i < 5; i++) {
    const x = (hash(i, 1) * W + 40) % W,
      y = 500 + hash(i, 2) * 1100;
    for (const [dx, dy, r] of [
      [0, 0, 60],
      [55, 10, 50],
      [-55, 12, 45],
    ]) {
      g.beginPath();
      g.arc(x + dx, y + dy, r, 0, 7);
      g.fill();
    }
  }
  g.restore();
}
const X7S = [
  ['#ffd400', '#ff5059'],
  ['#ffffff', '#4a7ac8'],
  ['#96e600', '#ffffff'],
  ['#ff9a3c', '#7f6bd0'],
  ['#1f2547', '#ffd400'],
];
function x7gas(x, y, s, st, cup = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.ellipse(0, 0, 150, 175, 0, 0, 7);
  g.save();
  g.clip();
  for (let i = -4; i <= 4; i++) {
    g.fillStyle = X7S[st][(i + 8) % 2];
    g.beginPath();
    g.ellipse(0, 0, Math.abs(i) * 38 + 20, 180, 0, 0, 7);
    g.fill();
  }
  g.restore();
  g.stroke();
  g.beginPath();
  g.moveTo(-90, 140);
  g.lineTo(-45, 260);
  g.moveTo(90, 140);
  g.lineTo(45, 260);
  g.moveTo(0, 175);
  g.lineTo(0, 260);
  g.stroke();
  g.fillStyle = '#b8864a';
  g.beginPath();
  g.roundRect(-60, 255, 120, 85, 10);
  g.fill();
  g.stroke();
  g.strokeStyle = '#8a5f2a';
  g.lineWidth = 4;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(-60, 255 + i * 21);
    g.lineTo(60, 255 + i * 21);
    g.stroke();
  }
  if (cup) {
    g.save();
    g.translate(0, 230);
    x7cup(0, 0, 0.35, cup);
    g.restore();
  }
  g.restore();
}
function x7cup(x, y, s, glint = 1, flag = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  const gr = g.createLinearGradient(-160, 0, 160, 0);
  gr.addColorStop(0, '#d9a400');
  gr.addColorStop(0.4, '#ffe680');
  gr.addColorStop(1, '#c79200');
  g.fillStyle = gr;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.ellipse(sd * 170, -150, 60, 80, 0, 0, 7);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(-160, -260);
  g.lineTo(160, -260);
  g.quadraticCurveTo(150, -40, 30, 0);
  g.lineTo(30, 80);
  g.lineTo(100, 130);
  g.lineTo(-100, 130);
  g.lineTo(-30, 80);
  g.lineTo(-30, 0);
  g.quadraticCurveTo(-150, -40, -160, -260);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#6b4a2a';
  g.beginPath();
  g.roundRect(-140, 130, 280, 70, 10);
  g.fill();
  g.stroke();
  if (flag) {
    const c = ['#1f2547', '#ffd400', '#ff3b3b'];
    for (let i = 0; i < 3; i++) {
      g.fillStyle = c[i];
      g.globalAlpha = flag;
      g.fillRect(-120 + i * 80, -200, 80, 110);
    }
    g.globalAlpha = 1;
    g.strokeRect(-120, -200, 240, 110);
  }
  if (glint > 0) {
    g.fillStyle = `rgba(255,255,255,${0.8 * glint})`;
    g.beginPath();
    g.ellipse(-90, -180, 18, 60, 0.2, 0, 7);
    g.fill();
  }
  g.restore();
}
function x7stamp(txt, x, y, k) {
  if (k < 0) return;
  const s = k < 0.15 ? 1.8 - (k / 0.15) * 0.8 : 1;
  g.save();
  g.translate(x, y);
  g.rotate(-0.12);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.fillStyle = '#ff5059';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(-150, -60, 300, 120, 18);
  g.fill();
  g.stroke();
  g.font = '80px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.fillText(txt, 0, 6);
  g.restore();
}
function x7cursor(x, y, press) {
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
function x7words(t) {
  const u = x7u(t);
  if (u < X7.rew) {
    x7sky(1);
    x7cup(
      540,
      1250,
      1.1 + 0.03 * Math.sin(u * 6),
      0.5 + 0.5 * Math.sin(u * 5),
      smooth(-0.5, 0.4, u)
    );
    ['1922', '1923', '1924'].forEach((y, i) =>
      x7stamp(y, 250 + i * 290, 1620, u - 0.1 - i * 0.35)
    );
    pair(t, 'BELGIUM WON THIS CUP', -1, 'AND GOT TO KEEP IT.', -1);
  } else if (u < X7.a) {
    x7sky(1);
    x7cup(540, 1250, 1.1, 0.5, 1);
    const k = (u - X7.rew) / (X7.a - X7.rew);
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
  } else if (u < X7.b) {
    x7sky(1);
    const k = u - X7.a;
    for (let i = 0; i < 5; i++) {
      const q = Math.max(0, k - 0.2 - i * 0.15),
        sp = 0.8 + hash(i, 9) * 0.6;
      x7gas(160 + i * 190 + q * 60 * sp, 1500 - q * 260 * sp, 0.55, i);
    }
    pair(
      t,
      'THE GORDON BENNETT CUP:',
      X7.a + 0.05,
      'A RACE FOR GAS BALLOONS.',
      X7.a + 0.6
    );
    pill(
      'Whoever flies the farthest wins',
      1800,
      spring(k - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < X7.c) {
    x7sky(1);
    const k = u - X7.b;
    x7gas(540 + Math.sin(u) * 30, 1050, 1.0, 0, 0);
    ['1922', '1923', '1924'].forEach((y, i) =>
      x7stamp(y, 250 + i * 290, 1620, k - 0.9 - i * 0.5)
    );
    pair(
      t,
      'BELGIAN PILOT ERNEST DEMUYTER',
      X7.b + 0.05,
      'WON IT THREE YEARS IN A ROW.',
      X7.b + 0.6
    );
  } else if (u < X7.sky) {
    x7sky(1);
    const k = u - X7.c;
    x7cup(
      540,
      1250,
      0.6 + spring(k) * 0.5,
      0.5 + 0.5 * Math.sin(u * 5),
      smooth(0.6, 1.2, k)
    );
    pair(
      t,
      'THREE IN A ROW, SO BELGIUM',
      X7.c + 0.05,
      'BECAME THE FINAL HOLDER.',
      X7.c + 0.7
    );
    pill(
      'Rule: three wins in a row keeps the cup',
      1800,
      spring(k - 1.2),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - X7.click;
    pair(
      t,
      k < 0 ? "OURS DON'T RACE." : 'THEY POP.',
      k < 0 ? X7.sky + 0.1 : X7.click + 0.05,
      '',
      99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x7Px;
      x7cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x7Px;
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
      spring(t - X7.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X7.home - 0.25 && t < X7.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X7.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x7sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const stamp = (at) => {
    tone(120, at, 0.15, 0.2, 'sine', 60);
    air(at, 0.08, 2000, 800, 0.08, 1);
  };
  for (let i = 0; i < 3; i++) stamp(0.1 + i * 0.35);
  pluck(1568, 0.1, 0.06);
  pluck(2093, 1.2, 0.05);
  air(X7.rew, X7.a - X7.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X7.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 5; i++)
    air(X7.a + 0.2 + i * 0.15, 0.6, 300, 900, 0.06, 1);
  for (let i = 0; i < 3; i++) stamp(X7.b + 0.9 + i * 0.5);
  for (const [f, d] of [
    [523, 0],
    [659, 0.15],
    [784, 0.3],
    [1047, 0.5],
  ])
    pluck(f, X7.c + 0.5 + d, 0.08);
  air(X7.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X7.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X7.click, 0.95);
}
const FILM = { shot: x7shot, words: x7words, sound: x7sound };
