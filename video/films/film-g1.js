/* Film G1: "1%" in the code is not 1 in 100 (weights add up to 121). LENGTH: 18.6 */
const G1 = {
  rew: 2.2,
  hat: 2.8,
  sum: 6.4,
  odds: 9.6,
  memo: 12.2,
  sky: 14.4,
  click: 15.6,
  card: 16.6,
  home: 17.2,
  end: 18.6,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let g1Px = [W / 2, H / 2];
function g1u(t) {
  return t >= G1.home ? t - G1.end : t;
}
function g1shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - G1.click,
    live = t >= G1.sky && t < G1.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (G1.click - t) * 0.2
        : t - G1.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(G1.sky, G1.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  for (const m of hero.children)
    if (m.userData && m.userData.lit) {
    }
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  g1Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
// 121 tickets: 0 disco, 1-5 gold, 6-55 five kinds (10 each), 56-120 red
const G1K = ['#7fd0ff', '#ffffff', '#ff9a3c', '#e4e4f4', '#96e600'];
function g1col(i) {
  return i === 0
    ? 'disco'
    : i <= 5
      ? '#ffcc33'
      : i <= 55
        ? G1K[Math.floor((i - 6) / 10)]
        : '#ff5059';
}
const G1J = { x0: 210, y0: 820, cw: 60, ch: 62 };
function g1cell(i) {
  const r = Math.floor(i / 11),
    c = i % 11;
  return [G1J.x0 + 30 + c * G1J.cw, G1J.y0 + 690 - 31 - r * G1J.ch];
}
function g1ticket(x, y, i, glow = 0, rot = 0) {
  const col = g1col(i);
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.lineJoin = 'round';
  g.lineWidth = 4;
  g.strokeStyle = NAVY;
  if (col === 'disco') {
    const gr = g.createLinearGradient(-26, -26, 26, 26);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.35, '#c7b5ff');
    gr.addColorStop(0.65, '#9ee8ff');
    gr.addColorStop(1, '#ffc6f0');
    g.fillStyle = gr;
  } else g.fillStyle = col;
  g.beginPath();
  g.roundRect(-26, -26, 52, 52, 8);
  g.fill();
  g.stroke();
  if (col === '#ffffff') {
    g.fillStyle = '#ff5059';
    g.fillRect(-12, -12, 8, 8);
    g.fillStyle = '#21b8a6';
    g.fillRect(6, 2, 8, 8);
  }
  if (glow > 0) {
    g.globalAlpha = glow;
    g.strokeStyle = '#ffd400';
    g.lineWidth = 10;
    g.beginPath();
    g.roundRect(-34, -34, 68, 68, 12);
    g.stroke();
    g.globalAlpha = 1;
  }
  g.restore();
}
function g1jar() {
  g.save();
  g.strokeStyle = NAVY;
  g.lineWidth = 12;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(G1J.x0 - 10, G1J.y0 - 30);
  g.lineTo(G1J.x0 - 10, G1J.y0 + 700);
  g.lineTo(G1J.x0 + 680, G1J.y0 + 700);
  g.lineTo(G1J.x0 + 680, G1J.y0 - 30);
  g.stroke();
  g.restore();
}
function g1bg() {
  g.save();
  g.fillStyle = '#2b2350';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#3a2f6a';
  for (let i = 0; i < 8; i++) {
    g.beginPath();
    g.arc(hash(i, 1) * W, hash(i, 2) * H, 120 + hash(i, 3) * 120, 0, 7);
    g.fill();
  }
  g.restore();
}
// n tickets have landed (float); tickets fall from above
function g1fill(n, t, glowI = -1, glowK = 0) {
  for (let i = 1; i < 121; i++) {
    const [x, y] = g1cell(i);
    const land = i - n;
    if (land > 1) continue;
    const f = land > 0 ? land : 0,
      yy = y - f * f * 900,
      jig = Math.sin(t * 7 + i) * 1.5;
    g1ticket(x + jig, yy, i, i === glowI ? glowK : 0, f * 2);
  }
  if (n >= 0) {
    const [x, y] = g1cell(0);
    g.save();
    g.translate(x + 6, y - 6);
    g.scale(1.6, 1.6);
    g1ticket(
      0,
      0,
      0,
      Math.max(glowI === 0 ? glowK : 0, 0.6 + 0.4 * Math.sin(t * 6))
    );
    g.restore();
  }
}
function g1count(txt, y = 760) {
  g.save();
  g.font = '64px "Lilita One"';
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = 14;
  g.strokeStyle = NAVY;
  g.strokeText(txt, W / 2, y);
  g.fillStyle = '#ffd400';
  g.fillText(txt, W / 2, y);
  g.restore();
}
function g1cursor(x, y, press) {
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
function g1words(t) {
  const u = g1u(t);
  if (u < G1.rew) {
    g1bg();
    g1jar();
    g1fill(116 + (u + 0.6) * 3, t);
    pair(t, '"1%" IN THE CODE', -1, 'IS NOT 1 IN 100.', -1);
  } else if (u < G1.hat) {
    g1bg();
    g1jar();
    g1fill(121, t);
    const k = (u - G1.rew) / (G1.hat - G1.rew);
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
  } else if (u < G1.sum) {
    g1bg();
    g1jar();
    const n = Math.max(0, (u - G1.hat - 0.4) * 40);
    g1fill(n, t);
    g1count(`${Math.min(121, Math.floor(n))} TICKETS`);
    pair(
      t,
      'ONE TICKET PER 1%:',
      G1.hat + 0.05,
      'DISCO 1, GOLD 5, RED 65...',
      G1.hat + 0.6
    );
  } else if (u < G1.odds) {
    g1bg();
    g1jar();
    g1fill(121, t, 0, 1);
    g1count('121 TICKETS');
    pair(
      t,
      'THAT ADDS UP TO 121,',
      G1.sum + 0.05,
      'SO DISCO IS 1 IN 121.',
      G1.sum + 0.7
    );
    pill(
      "Weights from Pop-a-loon's open-source code",
      1800,
      spring(u - G1.sum - 1.0),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < G1.memo) {
    g1bg();
    g1jar();
    const n = Math.min(100, Math.floor((u - G1.odds) * 50) + 1),
      pick = 1 + Math.floor(hash(n, 77) * 120);
    g1fill(121, t, pick, 1);
    g1count(`POP ${n} · DISCO: 0`);
    pair(
      t,
      'AFTER 100 POPS, ABOUT 44%',
      G1.odds + 0.05,
      'STILL HAVE NO DISCO.',
      G1.odds + 0.6
    );
  } else if (u < G1.sky) {
    g1bg();
    g1jar();
    g1fill(121, t, 0, 0.6 + 0.4 * Math.sin(u * 8));
    pair(
      t,
      'THE JAR HAS NO MEMORY.',
      G1.memo + 0.05,
      'COULD BE POP 5. OR POP 400.',
      G1.memo + 0.7
    );
    pill(
      'In the live game, the server picks the balloon',
      1800,
      spring(u - G1.memo - 0.9),
      '#ffffff',
      NAVY,
      40
    );
  } else {
    const k = t - G1.click;
    pair(
      t,
      k < 0 ? 'NOT A DISCO.' : 'POP.',
      k < 0 ? G1.sky + 0.1 : G1.click + 0.05,
      k < 0 ? 'POP IT ANYWAY.' : '',
      k < 0 ? G1.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = g1Px;
      g1cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = g1Px;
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
      spring(t - G1.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > G1.home - 0.25 && t < G1.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - G1.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function g1sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const tick = (at, f = 2200) => tone(f, at, 0.015, 0.05, 'square', f);
  for (let i = 0; i < 6; i++) tick(0.05 + i * 0.33, 1800);
  pluck(1568, 0.3, 0.05);
  air(G1.rew, G1.hat - G1.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, G1.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 121; i += 3)
    tick(G1.hat + 0.4 + i / 40, 1400 + (i % 9) * 60);
  for (const [f, d] of [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
  ])
    pluck(f, G1.sum + 0.2 + d, 0.07);
  for (let n = 1; n <= 100; n += 2)
    tick(G1.odds + (n - 1) / 50, 900 + (n % 5) * 80);
  tone(220, G1.odds + 2.05, 0.4, 0.06, 'sine', 160);
  for (let i = 0; i < 4; i++)
    pluck(1319 + i * 200, G1.memo + 0.4 + i * 0.15, 0.05);
  air(G1.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, G1.click - 0.03, 0.02, 0.2, 'square', 900);
  play(G1.click, 0.95);
}
const FILM = { shot: g1shot, words: g1words, sound: g1sound };
