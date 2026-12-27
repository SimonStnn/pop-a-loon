/* Film X8: A soap film on a cube frame makes a little square; a free bubble goes round. LENGTH: 16.2 */
const X8 = {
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
let x8Px = [W / 2, H / 2];
function x8u(t) {
  return t >= X8.home ? t - X8.end : t;
}
function x8shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X8.click,
    live = t >= X8.sky && t < X8.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X8.click - t) * 0.2
        : t - X8.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X8.sky, X8.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x8Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x8bg() {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#203a5a');
  gr.addColorStop(1, '#0f1e33');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.restore();
}
function x8P(p, yaw, cx, cy, S) {
  const [x, y, z] = p,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    x1 = x * c - z * s,
    z1 = x * s + z * c,
    pc = Math.cos(0.42),
    ps = Math.sin(0.42),
    y2 = y * pc - z1 * ps;
  return [cx + x1 * S, cy - y2 * S];
}
// film: 0..1 how much soap film shows; q: inner square half-size
function x8cube(yaw, film, t, cx = 540, cy = 1150, S = 280, q = 0.3) {
  const P = (p) => x8P(p, yaw, cx, cy, S);
  g.save();
  g.lineJoin = 'round';
  if (film > 0) {
    const polys = [];
    const IN = [
        [-q, 0, -q],
        [q, 0, -q],
        [q, 0, q],
        [-q, 0, q],
      ],
      TOP = [
        [-1, 1, -1],
        [1, 1, -1],
        [1, 1, 1],
        [-1, 1, 1],
      ],
      BOT = TOP.map(([x, , z]) => [x, -1, z]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      polys.push(
        [IN[i], IN[j], TOP[j], TOP[i]],
        [IN[i], IN[j], BOT[j], BOT[i]],
        [IN[i], TOP[i], BOT[i]]
      );
    }
    polys.forEach((pl, i) => {
      g.beginPath();
      pl.map(P).forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](...p));
      g.closePath();
      g.fillStyle = `hsla(${(i * 37 + t * 40) % 360},80%,70%,${0.13 * film})`;
      g.fill();
      g.strokeStyle = `rgba(255,255,255,${0.35 * film})`;
      g.lineWidth = 3;
      g.stroke();
    });
    g.beginPath();
    IN.map(P).forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](...p));
    g.closePath();
    g.fillStyle = `hsla(${(t * 60) % 360},90%,72%,${0.55 * film})`;
    g.fill();
    g.strokeStyle = `rgba(255,255,255,${film})`;
    g.lineWidth = 6;
    g.stroke();
  }
  const V = [];
  for (const x of [-1, 1])
    for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]);
  g.strokeStyle = '#c9d2e8';
  g.lineWidth = 12;
  g.lineCap = 'round';
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = V[i].reduce((a, v, k) => a + (v !== V[j][k] ? 1 : 0), 0);
      if (d === 1) {
        g.beginPath();
        g.moveTo(...P(V[i]));
        g.lineTo(...P(V[j]));
        g.stroke();
      }
    }
  g.strokeStyle = '#c9d2e8';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(...P([0, 1, 0]));
  g.lineTo(...P([0, 2.1, 0]));
  g.stroke();
  g.restore();
}
function x8bowl(level) {
  g.save();
  g.fillStyle = 'rgba(160,210,255,.5)';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  g.ellipse(540, 1560, 420, 70, 0, 0, Math.PI);
  g.lineTo(120, 1560);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(120, 1560);
  g.quadraticCurveTo(140, 1800, 540, 1820);
  g.quadraticCurveTo(940, 1800, 960, 1560);
  g.stroke();
  g.fillStyle = 'rgba(200,235,255,.7)';
  g.beginPath();
  g.ellipse(540, 1560, 420, 70, 0, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function x8bub(x, y, r, t) {
  g.save();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  gr.addColorStop(0, 'rgba(255,255,255,.1)');
  gr.addColorStop(0.75, `hsla(${(t * 50) % 360},80%,75%,.25)`);
  gr.addColorStop(1, `hsla(${(t * 50 + 120) % 360},90%,75%,.8)`);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)';
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.beginPath();
  g.ellipse(x - r * 0.4, y - r * 0.35, r * 0.1, r * 0.2, -0.6, 0, 7);
  g.fill();
  g.restore();
}
function x8wand(x, y) {
  g.save();
  g.strokeStyle = '#ff9a3c';
  g.lineWidth = 12;
  g.beginPath();
  g.arc(x, y, 70, 0, 7);
  g.stroke();
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + 50, y + 50);
  g.lineTo(x + 220, y + 260);
  g.stroke();
  g.restore();
}
function x8cursor(x, y, press) {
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
function x8words(t) {
  const u = x8u(t);
  if (u < X8.rew) {
    x8bg();
    x8cube(0.6 + u * 0.5, 1, t);
    pair(t, 'DIP A CUBE IN SOAP:', -1, 'A SQUARE APPEARS INSIDE.', -1);
  } else if (u < X8.a) {
    x8bg();
    x8cube(1.7, 1, t);
    const k = (u - X8.rew) / (X8.a - X8.rew);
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
  } else if (u < X8.b) {
    x8bg();
    const lift = smooth(X8.a + 0.6, X8.a + 2.0, u);
    x8cube(
      0.5 + (u - X8.a) * 0.3,
      smooth(X8.a + 1.2, X8.a + 2.2, u),
      t,
      540,
      1600 - lift * 450,
      200 + lift * 80
    );
    x8bowl();
    pair(
      t,
      'A WIRE CUBE, DIPPED IN SOAP.',
      X8.a + 0.05,
      'SOAP FILM PULLS AS SMALL AS IT CAN.',
      X8.a + 0.8
    );
  } else if (u < X8.c) {
    x8bg();
    x8cube(
      0.5 + (u - X8.a) * 0.3,
      1,
      t,
      540,
      1150,
      280,
      0.3 + 0.04 * Math.sin(u * 3)
    );
    pair(
      t,
      'SO THE FILMS MEET IN THE MIDDLE',
      X8.b + 0.05,
      'AROUND A LITTLE SQUARE.',
      X8.b + 0.8
    );
  } else if (u < X8.sky) {
    x8bg();
    const k = u - X8.c,
      r = 60 + smooth(0.4, 2.0, k) * 220;
    x8wand(330, 1400);
    x8bub(
      330 + smooth(0.4, 2.6, k) * 220,
      1300 - smooth(0.4, 2.6, k) * 250,
      r,
      t
    );
    pair(
      t,
      'A FREE BUBBLE HAS NO FRAME,',
      X8.c + 0.05,
      'SO IT GOES ROUND.',
      X8.c + 0.7
    );
    pill(
      'A sphere: the least surface for the air inside',
      1800,
      spring(k - 1.2),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - X8.click;
    pair(
      t,
      k < 0 ? 'OURS ARE ROUND TOO.' : 'POP.',
      k < 0 ? X8.sky + 0.1 : X8.click + 0.05,
      '',
      99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x8Px;
      x8cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x8Px;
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
      spring(t - X8.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X8.home - 0.25 && t < X8.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X8.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x8sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  for (let i = 0; i < 4; i++) pluck(1047 + i * 131, 0.1 + i * 0.25, 0.05);
  tone(660, 0, 2.0, 0.025, 'sine', 700);
  air(X8.rew, X8.a - X8.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X8.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(X8.a + 0.6, 1.4, 300, 800, 0.06, 1);
  for (let i = 0; i < 5; i++) pluck(784 + i * 98, X8.a + 1.4 + i * 0.15, 0.04);
  tone(523, X8.b + 0.4, 2.6, 0.03, 'sine', 523);
  tone(659, X8.b + 0.6, 2.4, 0.02, 'sine', 659);
  air(X8.c + 0.4, 2.2, 600, 300, 0.05, 1);
  pluck(1319, X8.c + 2.4, 0.05);
  air(X8.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X8.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X8.click, 0.95);
}
const FILM = { shot: x8shot, words: x8words, sound: x8sound };
