/* Film X9: Your balloon was tree sap (natural latex from the Para rubber tree). LENGTH: 15 */
const X9 = {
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
let x9Px = [W / 2, H / 2];
function x9u(t) {
  return t >= X9.home ? t - X9.end : t;
}
function x9shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X9.click,
    live = t >= X9.sky && t < X9.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X9.click - t) * 0.2
        : t - X9.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X9.sky, X9.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x9Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x9forest(t) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#bfe8c0');
  gr.addColorStop(1, '#6fb36a');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#4f9a4a';
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.arc(i * 180, 360 + Math.sin(i) * 40, 220, 0, 7);
    g.fill();
  }
  g.fillStyle = '#3f7f3a';
  g.fillRect(0, 1640, W, 280);
  g.restore();
}
function x9trunk(cut) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#9a7a5a';
  g.beginPath();
  g.moveTo(240, 0);
  g.lineTo(220, 1700);
  g.lineTo(700, 1700);
  g.lineTo(680, 0);
  g.fill();
  g.stroke();
  g.strokeStyle = '#7a5a3a';
  g.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    g.beginPath();
    g.moveTo(300 + i * 50, 0);
    g.quadraticCurveTo(290 + i * 52, 900, 300 + i * 50, 1700);
    g.stroke();
  }
  if (cut > 0) {
    g.strokeStyle = NAVY;
    g.lineWidth = 12;
    g.beginPath();
    for (let i = 0; i <= 20 * cut; i++) {
      const s = i / 20;
      g[i ? 'lineTo' : 'moveTo'](260 + s * 400, 900 + s * 160);
    }
    g.stroke();
    g.strokeStyle = '#fffdf2';
    g.lineWidth = 6;
    g.stroke();
  }
  g.restore();
}
function x9cup(fill) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#5a3a2a';
  g.beginPath();
  g.moveTo(560, 1180);
  g.lineTo(780, 1180);
  g.lineTo(760, 1360);
  g.lineTo(580, 1360);
  g.closePath();
  g.fill();
  g.stroke();
  if (fill > 0) {
    g.fillStyle = '#fffdf2';
    const y = 1350 - fill * 160;
    g.beginPath();
    g.moveTo(580 + (1360 - y) * -0.11 + 2, y);
    g.lineTo(760 + (1360 - y) * 0.11 - 2, y);
    g.lineTo(758, 1350);
    g.lineTo(582, 1350);
    g.closePath();
    g.fill();
  }
  g.restore();
}
function x9drip(k) {
  g.save();
  g.fillStyle = '#fffdf2';
  g.strokeStyle = NAVY;
  g.lineWidth = 5;
  const q = (k % 0.7) / 0.7,
    y = 1060 + q * 150;
  g.beginPath();
  g.ellipse(670, y, 14, 20 + q * 6, 0, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function x9bal(x, y, r, col = '#fffdf2') {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-12, r * 1.15 + 70, 6, r * 1.15 + 150);
  g.stroke();
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.16, r * 0.26, -0.5, 0, 7);
  g.fill();
  g.restore();
}
function x9cursor(x, y, press) {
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
function x9morph(k) {
  const q = smooth(0, 1.4, k),
    col = `rgb(${Math.round(255 - q * 0)},${Math.round(253 - q * 173)},${Math.round(242 - q * 153)})`;
  x9bal(670, 1260 - q * 300, 40 + q * 170, col);
}
function x9words(t) {
  const u = x9u(t);
  if (u < X9.rew) {
    x9forest(t);
    x9trunk(1);
    x9cup(0.6);
    x9morph(u + 0.3);
    pair(t, 'YOUR BALLOON', -1, 'WAS TREE SAP.', -1);
  } else if (u < X9.a) {
    x9forest(t);
    x9trunk(1);
    x9cup(0.6);
    x9morph(3);
    const k = (u - X9.rew) / (X9.a - X9.rew);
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
  } else if (u < X9.b) {
    x9forest(t);
    x9trunk(smooth(X9.a + 0.3, X9.a + 1.3, u));
    x9cup(0);
    if (u > X9.a + 1.4) x9drip(u);
    pair(
      t,
      'CUT THE BARK OF A RUBBER TREE:',
      X9.a + 0.05,
      'OUT COMES A MILKY SAP.',
      X9.a + 0.8
    );
  } else if (u < X9.c) {
    x9forest(t);
    x9trunk(1);
    x9cup(smooth(X9.b, X9.c, u) * 0.8);
    x9drip(u);
    pair(
      t,
      'THAT SAP IS CALLED LATEX.',
      X9.b + 0.05,
      'IT DRIPS INTO A CUP.',
      X9.b + 0.7
    );
    pill(
      'Main source: the Para rubber tree',
      1800,
      spring(u - X9.b - 1.0),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < X9.sky) {
    x9forest(t);
    x9trunk(1);
    x9cup(0.8);
    x9morph(u - X9.c - 0.4);
    pair(
      t,
      'MOST LATEX PARTY BALLOONS',
      X9.c + 0.05,
      'START LIKE THIS.',
      X9.c + 0.6
    );
  } else {
    const k = t - X9.click;
    pair(
      t,
      k < 0 ? 'OURS NEED' : 'POP.',
      k < 0 ? X9.sky + 0.1 : X9.click + 0.05,
      k < 0 ? 'NO TREES.' : '',
      k < 0 ? X9.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x9Px;
      x9cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x9Px;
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
      spring(t - X9.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X9.home - 0.25 && t < X9.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X9.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x9sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const drip = (at) => tone(1400, at, 0.08, 0.06, 'sine', 700);
  const birds = (a) => {
    for (let i = 0; i < 3; i++)
      tone(2600 + i * 200, a + i * 0.12, 0.08, 0.025, 'sine', 3200);
  };
  birds(0.2);
  air(0, 1.8, 400, 1400, 0.06, 1.2);
  air(X9.rew, X9.a - X9.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X9.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  birds(X9.a + 0.2);
  air(X9.a + 0.3, 1.0, 2000, 1200, 0.05, 1);
  for (let i = 0; i < 9; i++) drip(X9.a + 1.4 + 0.7 + i * 0.7);
  air(X9.c + 0.4, 1.4, 400, 1400, 0.06, 1.2);
  birds(X9.c + 1.6);
  air(X9.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X9.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X9.click, 0.95);
}
const FILM = { shot: x9shot, words: x9words, sound: x9sound };
