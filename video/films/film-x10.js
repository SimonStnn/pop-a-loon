/* Film X10: A dandelion seed flies with a ring of air that stays attached to it. LENGTH: 15 */
const X10 = {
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
let x10Px = [W / 2, H / 2];
function x10u(t) {
  return t >= X10.home ? t - X10.end : t;
}
function x10shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X10.click,
    live = t >= X10.sky && t < X10.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X10.click - t) * 0.2
        : t - X10.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X10.sky, X10.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x10Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x10bg(t) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#8fd0f5');
  gr.addColorStop(1, '#e6f6ff');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.45)';
  for (let i = 0; i < 4; i++) {
    const x = ((i * 330 + t * 30) % 1400) - 160,
      y = 420 + i * 300;
    g.beginPath();
    g.arc(x, y, 60, 0, 7);
    g.arc(x + 70, y - 20, 70, 0, 7);
    g.arc(x + 140, y, 55, 0, 7);
    g.fill();
  }
  g.restore();
}
// a seed with its fluffy top at (x,y), size s
function x10seed(x, y, s, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.lineCap = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 230);
  g.stroke();
  g.fillStyle = '#8a6a3a';
  g.beginPath();
  g.ellipse(0, 260, 12, 36, 0, 0, 7);
  g.fill();
  g.stroke();
  for (const [st, lw] of [
    ['rgba(30,40,90,.55)', 7],
    ['rgba(255,255,255,.95)', 3],
  ]) {
    g.strokeStyle = st;
    g.lineWidth = lw;
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI + (i / 89) * Math.PI,
        L = 120 + 8 * Math.sin(i * 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * L, Math.sin(a) * L * 0.55);
      g.stroke();
    }
  }
  g.strokeStyle = 'rgba(30,40,90,.25)';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(0, 0, 120, 66, 0, Math.PI, 0);
  g.stroke();
  g.restore();
}
// the vortex ring: two counter-rotating swirls above the fluff
function x10ring(x, y, s, t, a) {
  if (a <= 0) return;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.globalAlpha = a;
  g.strokeStyle = '#ffd400';
  g.lineWidth = 9;
  g.lineCap = 'round';
  for (const sd of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const r = 30 + j * 18,
        st = t * 4 * sd + j;
      g.beginPath();
      g.arc(sd * 80, -100, r, st, st + 4.2 * 1, sd < 0);
      g.stroke();
    }
  }
  g.strokeStyle = 'rgba(30,40,90,.5)';
  g.lineWidth = 4;
  g.setLineDash([10, 12]);
  g.beginPath();
  g.ellipse(0, -100, 80, 26, 0, 0, 7);
  g.stroke();
  g.restore();
}
function x10head(x, y, n) {
  g.save();
  g.strokeStyle = '#4f9a4a';
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x - 30, y + 400, x + 10, H);
  g.stroke();
  g.fillStyle = '#c9b98a';
  g.beginPath();
  g.arc(x, y, 30, 0, 7);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * 190, y + Math.sin(a) * 190);
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(x + Math.cos(a) * 190, y + Math.sin(a) * 190, 12, 0, 7);
    g.fill();
  }
  g.restore();
}
function x10cursor(x, y, press) {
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
function x10words(t) {
  const u = x10u(t);
  if (u < X10.rew) {
    x10bg(t);
    const x = 540 + Math.sin(u * 1.5) * 40,
      y = 1150 - u * 40;
    x10seed(x, y, 1.6, Math.sin(u * 2) * 0.06);
    x10ring(x, y, 1.6, t, 1);
    pair(t, 'THIS SEED FLIES', -1, 'WITH A RING OF AIR.', -1);
  } else if (u < X10.a) {
    x10bg(t);
    x10seed(540, 1070, 1.6);
    x10ring(540, 1070, 1.6, t, 1);
    const k = (u - X10.rew) / (X10.a - X10.rew);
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
  } else if (u < X10.b) {
    x10bg(t);
    const k = u - X10.a,
      blow = smooth(1.0, 1.6, k);
    x10head(540, 1150, Math.round(24 - blow * 6));
    for (let i = 0; i < 6; i++) {
      const q = Math.max(0, k - 1.0 - i * 0.08);
      if (q <= 0) continue;
      const a = -1.2 + i * 0.25;
      x10seed(
        540 + Math.cos(a) * 190 + q * (220 + i * 30),
        1150 + Math.sin(a) * 190 - q * (200 + i * 40),
        0.5,
        0.3 + i * 0.1
      );
    }
    if (k > 0.6 && k < 1.6) {
      g.save();
      g.strokeStyle = 'rgba(255,255,255,.9)';
      g.lineWidth = 10;
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const xx = 80 + (k - 0.6) * 500 + i * 30;
        g.beginPath();
        g.moveTo(xx, 1000 + i * 50);
        g.lineTo(xx + 160, 1000 + i * 50);
        g.stroke();
      }
      g.restore();
    }
    pair(
      t,
      'BLOW ON A DANDELION:',
      X10.a + 0.05,
      'THE SEEDS DRIFT FAR.',
      X10.a + 1.2
    );
  } else if (u < X10.c) {
    x10bg(t);
    const k = u - X10.b,
      x = 540,
      y = 1150 - k * 20;
    x10seed(x, y, 1.6, Math.sin(k * 2) * 0.05);
    x10ring(x, y, 1.6, t, smooth(0.6, 1.4, k));
    pair(
      t,
      'AIR FLOWS THROUGH THE FLUFF',
      X10.b + 0.05,
      'AND CURLS INTO A RING.',
      X10.b + 0.8
    );
  } else if (u < X10.sky) {
    x10bg(t);
    const k = u - X10.c,
      x = 540 + Math.sin(k * 1.2) * 60,
      y = 1150 - k * 60;
    x10seed(x, y, 1.6, Math.sin(k * 2) * 0.05);
    x10ring(x, y, 1.6, t, 1);
    pair(
      t,
      'THE RING STAYS ATTACHED',
      X10.c + 0.05,
      'AND HOLDS THE SEED UP.',
      X10.c + 0.7
    );
    pill(
      'A vortex ring that stays attached to the seed',
      1800,
      spring(k - 1.0),
      '#ffffff',
      NAVY,
      40
    );
  } else {
    const k = t - X10.click;
    pair(
      t,
      k < 0 ? 'OURS JUST' : 'POP.',
      k < 0 ? X10.sky + 0.1 : X10.click + 0.05,
      k < 0 ? 'FLOAT UP.' : '',
      k < 0 ? X10.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x10Px;
      x10cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x10Px;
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
      spring(t - X10.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X10.home - 0.25 && t < X10.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X10.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x10sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  air(0, 2.0, 800, 1200, 0.05, 1.5);
  for (const [f, d] of [
    [784, 0.2],
    [988, 0.6],
    [1175, 1.0],
  ])
    pluck(f, d, 0.04);
  air(X10.rew, X10.a - X10.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(
      1600 - i * 120,
      X10.rew + i * 0.08,
      0.07,
      0.05,
      'square',
      900 - i * 60
    );
  air(X10.a + 0.6, 1.0, 600, 2500, 0.14, 1.5);
  for (let i = 0; i < 6; i++)
    pluck(1047 + i * 110, X10.a + 1.1 + i * 0.08, 0.03);
  air(X10.b + 0.6, 2.0, 700, 1000, 0.05, 1.5);
  tone(440, X10.b + 1.0, 1.6, 0.02, 'sine', 445);
  air(X10.c, 2.4, 800, 1100, 0.05, 1.5);
  for (const [f, d] of [
    [659, 0.3],
    [784, 0.9],
    [988, 1.5],
  ])
    pluck(f, X10.c + d, 0.04);
  air(X10.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X10.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X10.click, 0.95);
}
const FILM = { shot: x10shot, words: x10words, sound: x10sound };
