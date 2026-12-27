/* Film L7: A cartoon city built of balloons lifts off when one string is cut. Ours rise one at a time. LENGTH: 16.2 */
const L7 = {
  rew: 2.2,
  a: 2.8,
  b: 6.0,
  c: 8.6,
  sky: 12.0,
  click: 13.2,
  card: 14.2,
  home: 14.8,
  end: 16.2,
};
const L7COL = [
  '#ff5059',
  '#ffd400',
  '#21b8a6',
  '#7f6bd0',
  '#ff9a3c',
  '#4a7ac8',
  '#96e600',
  '#ff6fb5',
];
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let l7Px = [W / 2, H / 2];
function l7u(t) {
  return t >= L7.home ? t - L7.end : t;
}
function l7shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - L7.click,
    live = t >= L7.sky && t < L7.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (L7.click - t) * 0.2
        : t - L7.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(L7.sky, L7.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  l7Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
// buildings: [x, width, floors]; each floor is a row of balloons
const L7B = [
  [70, 2, 6],
  [200, 3, 9],
  [380, 2, 5],
  [500, 2, 13],
  [640, 3, 7],
  [820, 2, 10],
  [960, 2, 4],
];
function l7bg(lift) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#7cc8f2');
  gr.addColorStop(1, '#d8f0ff');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#6fb36a';
  g.fillRect(0, 1700, W, 220);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 1700);
  g.lineTo(W, 1700);
  g.stroke();
  g.restore();
}
function l7bal(x, y, r, col) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 4;
  g.strokeStyle = NAVY;
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.12, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.4, r * 0.15, r * 0.24, -0.5, 0, 7);
  g.fill();
  g.restore();
}
// lift: seconds since the city started lifting (<0 = still on the ground)
function l7city(lift, t) {
  const r = 26,
    s = 2 * r + 2;
  L7B.forEach(([x0, w, f], b) => {
    for (let fl = 0; fl < f; fl++)
      for (let c = 0; c < w; c++) {
        const id = b * 50 + fl * 5 + c,
          q = lift - (f - fl) * 0.05 - hash(id, 2) * 0.4,
          up = q > 0 ? q * q * (180 + hash(id, 4) * 160) : 0,
          dx = q > 0 ? Math.sin(q * 2 + id) * 30 * q : 0;
        const x = x0 + c * s + r + dx,
          y = 1700 - r * 1.12 - fl * (r * 2.2) - up;
        if (y < -80) continue;
        l7bal(x, y, r, L7COL[(b * 3 + fl + c) % 8]);
      }
    if (f > 9) {
      const q = lift - hash(b, 9) * 0.3,
        up = q > 0 ? q * q * 260 : 0,
        top = 1700 - f * r * 2.2 - up;
      g.save();
      g.strokeStyle = NAVY;
      g.lineWidth = 6;
      g.fillStyle = '#ffd400';
      g.beginPath();
      g.moveTo(x0 + r - 4, top + 6);
      g.lineTo(x0 + (w * s) / 2, top - 120);
      g.lineTo(x0 + w * s - r + 4, top + 6);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
  });
}
function l7peg(cut) {
  g.save();
  g.strokeStyle = NAVY;
  g.lineWidth = 6;
  const x = 540,
    y = 1700;
  g.fillStyle = '#9a7a5a';
  g.fillRect(x - 20, y - 10, 40, 60);
  g.strokeRect(x - 20, y - 10, 40, 60);
  g.beginPath();
  g.moveTo(x, y - 10);
  g.lineTo(x, cut ? y - 60 : y - 140);
  g.stroke();
  if (cut) {
    g.beginPath();
    g.moveTo(x + 4, y - 200);
    g.lineTo(x + 10, y - 150);
    g.stroke();
  }
  g.restore();
}
function l7scissors(x, y, k) {
  g.save();
  g.translate(x, y);
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c9d2e8';
  const a = 0.4 * Math.abs(Math.sin(k * 8));
  for (const sd of [-1, 1]) {
    g.save();
    g.rotate(sd * a);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-150, sd * 10);
    g.lineTo(-150, sd * 26);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(40, sd * 34, 26, 0, 7);
    g.stroke();
    g.restore();
  }
  g.restore();
}
function l7cursor(x, y, press) {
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
function l7words(t) {
  const u = l7u(t);
  if (u < L7.rew) {
    l7bg();
    l7city(1.0 + u, t);
    l7peg(true);
    pair(t, 'THIS CITY', -1, 'IS FLOATING AWAY.', -1);
  } else if (u < L7.a) {
    l7bg();
    l7city(3.0, t);
    l7peg(true);
    const k = (u - L7.rew) / (L7.a - L7.rew);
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
  } else if (u < L7.b) {
    l7bg();
    l7city(-1, t);
    l7peg(false);
    g.save();
    g.strokeStyle = 'rgba(30,40,90,.5)';
    g.lineWidth = 3;
    for (const [x0, w] of L7B) {
      g.beginPath();
      g.moveTo(x0 + w * 27, 1700);
      g.lineTo(540, 1560);
      g.stroke();
    }
    g.restore();
    pair(
      t,
      'A CARTOON CITY, MADE OF BALLOONS,',
      L7.a + 0.05,
      'HELD DOWN BY ONE STRING.',
      L7.a + 0.9
    );
  } else if (u < L7.c) {
    l7bg();
    const cut = u > L7.b + 1.6;
    l7city(-1, t);
    l7peg(cut);
    if (u < L7.b + 2.0)
      l7scissors(
        THREE.MathUtils.lerp(W + 200, 610, smooth(L7.b, L7.b + 1.0, u)),
        1590,
        u
      );
    pair(t, 'THEN SOMEONE', L7.b + 0.05, 'CUT THE STRING.', L7.b + 0.6);
  } else if (u < L7.sky) {
    l7bg();
    l7city(u - L7.c, t);
    l7peg(true);
    pair(t, 'AND THE WHOLE CITY', L7.c + 0.05, 'WENT UP.', L7.c + 0.6);
  } else {
    const k = t - L7.click;
    pair(
      t,
      k < 0 ? 'OURS GO UP' : 'POP.',
      k < 0 ? L7.sky + 0.1 : L7.click + 0.05,
      k < 0 ? 'ONE AT A TIME.' : '',
      k < 0 ? L7.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = l7Px;
      l7cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = l7Px;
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
      spring(t - L7.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > L7.home - 0.25 && t < L7.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - L7.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function l7sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const rise = (a, d) => {
    air(a, d, 300, 1800, 0.09, 1.2);
    for (let i = 0; i < d * 6; i++) pluck(523 + (i % 6) * 88, a + i / 6, 0.03);
  };
  rise(0, 2.0);
  air(L7.rew, L7.a - L7.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, L7.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(L7.a, 3.0, 300, 500, 0.04, 1);
  for (const [f, d] of [
    [392, 0.4],
    [523, 0.8],
    [659, 1.2],
  ])
    pluck(f, L7.a + d, 0.05);
  for (let i = 0; i < 4; i++)
    tone(2400, L7.b + 1.0 + i * 0.15, 0.04, 0.05, 'square', 1800);
  tone(900, L7.b + 1.6, 0.08, 0.1, 'triangle', 400);
  rise(L7.c, 3.2);
  air(L7.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, L7.click - 0.03, 0.02, 0.2, 'square', 900);
  play(L7.click, 0.95);
}
const FILM = { shot: l7shot, words: l7words, sound: l7sound };
