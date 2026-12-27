/* Film X6: A whip crack is a sonic boom (the travelling loop passes the speed of sound; 2002 model). LENGTH: 15 */
const X6 = {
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
let x6Px = [W / 2, H / 2];
function x6u(t) {
  return t >= X6.home ? t - X6.end : t;
}
function x6shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X6.click,
    live = t >= X6.sky && t < X6.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X6.click - t) * 0.2
        : t - X6.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X6.sky, X6.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x6Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x6bg() {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#ffd99a');
  gr.addColorStop(1, '#f3a65f');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#d98a4a';
  g.beginPath();
  g.moveTo(0, 1600);
  for (let x = 0; x <= W; x += 90) g.lineTo(x, 1600 - Math.sin(x / 140) * 40);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.stroke();
  g.restore();
}
// p: loop position 0..1 along the whip (null = no loop)
function x6pts(p, t) {
  const pts = [],
    N = 160,
    R = p == null ? 0 : 130 * (1 - p * 0.8);
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    let x = 200 + s * 680,
      y = 1250 + Math.sin(s * 3 + t * 2) * 50 * (1 - s) - s * 100;
    if (p != null && Math.abs(s - p) < 0.06) {
      const th = ((s - (p - 0.06)) / 0.12) * Math.PI * 2;
      x += -R * Math.sin(th);
      y += -R * (1 - Math.cos(th));
    }
    pts.push([x, y]);
  }
  return pts;
}
function x6whip(p, t) {
  const pts = x6pts(p, t);
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, c] of [
    [46, NAVY],
    [28, '#8b5a2b'],
  ]) {
    for (let i = 1; i < pts.length; i++) {
      g.strokeStyle = c;
      g.lineWidth = Math.max(
        c === NAVY ? 8 : 3,
        w * (1 - (i / pts.length) * 0.75)
      );
      g.beginPath();
      g.moveTo(...pts[i - 1]);
      g.lineTo(...pts[i]);
      g.stroke();
    }
  }
  g.fillStyle = '#5a3a1a';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.save();
  g.translate(200, 1250);
  g.rotate(-0.5);
  g.beginPath();
  g.roundRect(-200, -26, 200, 52, 20);
  g.fill();
  g.stroke();
  g.restore();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.ellipse(120, 1300, 70, 56, -0.5, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
  return pts;
}
function x6boom(x, y, k) {
  if (k < 0 || k > 0.8) return;
  g.save();
  g.strokeStyle = `rgba(255,255,255,${1 - k / 0.8})`;
  g.lineWidth = 10;
  for (let i = 0; i < 4; i++) {
    const r = (k - i * 0.07) * 1100;
    if (r > 0) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.stroke();
    }
  }
  if (k < 0.14) {
    const e = 1 - Math.exp(-22 * (k + 0.02));
    g.lineJoin = 'round';
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    star(x, y, 300 * e, 160 * e, 13, 0.2);
    g.fillStyle = '#ffd400';
    g.fill();
    g.stroke();
    star(x, y, 180 * e, 100 * e, 11, 0.4);
    g.fillStyle = '#fff';
    g.fill();
  }
  g.restore();
}
function x6meter(v) {
  g.save();
  g.translate(540, 800);
  g.scale(1.5, 1.5);
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(0, 0, 150, Math.PI, 0);
  g.closePath();
  g.fill();
  g.stroke();
  g.strokeStyle = '#ff5059';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(0, 0, 120, -0.55, 0);
  g.stroke();
  g.font = '30px "Lilita One"';
  g.fillStyle = NAVY;
  g.textAlign = 'center';
  g.fillText('SOUND', 110, -110);
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.lineCap = 'round';
  const a = Math.PI + v * Math.PI;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(Math.cos(a) * 125, Math.sin(a) * 125);
  g.stroke();
  g.fillStyle = NAVY;
  g.beginPath();
  g.arc(0, 0, 16, 0, 7);
  g.fill();
  g.restore();
}
function x6cursor(x, y, press) {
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
// travelling loop: starts at a, reaches the tip at a + dur (accelerating)
function x6run(u, t, a, dur) {
  const q = (u - a) / dur,
    p = q < 0 ? null : q < 1 ? q * q : null;
  const pts = x6whip(p, t);
  const tip = pts[pts.length - 1];
  x6boom(tip[0], tip[1], u - a - dur);
  return q;
}
function x6words(t) {
  const u = x6u(t);
  if (u < X6.rew) {
    x6bg();
    x6run(u, t, -0.6, 0.9);
    pair(t, 'A WHIP CRACK', -1, 'IS A SONIC BOOM.', -1);
  } else if (u < X6.a) {
    x6bg();
    x6whip(null, t);
    const k = (u - X6.rew) / (X6.a - X6.rew);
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
  } else if (u < X6.b) {
    x6bg();
    const pts = x6whip(
      u > X6.a + 0.8 ? 0.02 + (u - X6.a - 0.8) * 0.02 : null,
      t
    );
    pair(t, 'FLICK THE HANDLE:', X6.a + 0.05, 'A LOOP FORMS.', X6.a + 0.6);
  } else if (u < X6.c) {
    x6bg();
    const q = x6run(u, t, X6.b + 0.2, 2.6);
    x6meter(Math.min(0.85, Math.max(0, q) * Math.max(0, q) * 0.85));
    pair(
      t,
      'THE LOOP RACES DOWN THE WHIP,',
      X6.b + 0.05,
      'FASTER AND FASTER...',
      X6.b + 0.7
    );
  } else if (u < X6.sky) {
    x6bg();
    const q = x6run(u, t, X6.c - 0.2, 0.7);
    x6meter(q < 1 ? 0.85 + Math.max(0, q) * 0.1 : 0.98);
    pair(t, '...PAST THE SPEED OF SOUND:', X6.c + 0.05, 'CRACK.', X6.c + 0.5);
    pill(
      'From a 2002 mathematical model of the whip',
      1800,
      spring(u - X6.c - 1.0),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - X6.click;
    pair(
      t,
      k < 0 ? 'OURS ARE SLOWER.' : 'STILL POP.',
      k < 0 ? X6.sky + 0.1 : X6.click + 0.05,
      '',
      99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x6Px;
      x6cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x6Px;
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
      spring(t - X6.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X6.home - 0.25 && t < X6.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X6.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x6sound({ ac, buf, tone, air, pluck, master }) {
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
    play(at, 0.85, 1.8);
    tone(3000, at, 0.015, 0.18, 'square', 2000);
    air(at, 0.3, 4000, 1000, 0.1, 0.8);
  };
  crack(0.3);
  air(0, 0.3, 800, 3000, 0.06, 1.2);
  air(X6.rew, X6.a - X6.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X6.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(X6.a + 0.6, 0.5, 600, 1200, 0.05, 1);
  air(X6.b + 0.2, 2.6, 300, 4000, 0.07, 1.6);
  tone(200, X6.b + 0.2, 2.6, 0.03, 'sawtooth', 900);
  air(X6.c - 0.2, 0.7, 2000, 5000, 0.08, 1.4);
  crack(X6.c + 0.5);
  air(X6.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X6.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X6.click, 0.95);
}
const FILM = { shot: x6shot, words: x6words, sound: x6sound };
