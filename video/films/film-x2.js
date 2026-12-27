/* Film X2: The snapping shrimp's claw makes a bubble that collapses with a bang and a flash. LENGTH: 16.8 */
const X2 = {
  rew: 2.2,
  claw: 2.8,
  fast: 5.6,
  bang: 8.4,
  flash: 10.8,
  sky: 12.6,
  click: 13.8,
  card: 14.8,
  home: 15.4,
  end: 16.8,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let x2Px = [W / 2, H / 2];
function x2u(t) {
  return t >= X2.home ? t - X2.end : t;
}
function x2shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X2.click,
    live = t >= X2.sky && t < X2.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X2.click - t) * 0.2
        : t - X2.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X2.sky, X2.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x2Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x2sea(t, dark = 0) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, dark ? '#0b3550' : '#2aa6c8');
  gr.addColorStop(1, dark ? '#041a2a' : '#0d5a7a');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = dark ? '#3a3020' : '#e8cf8f';
  g.beginPath();
  g.moveTo(0, 1560);
  for (let x = 0; x <= W; x += 60) g.lineTo(x, 1560 + Math.sin(x / 90) * 18);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = 4;
  for (let i = 0; i < 14; i++) {
    const x = hash(i, 3) * W,
      y = H - ((t * 90 + hash(i, 4) * H) % H);
    g.beginPath();
    g.arc(x + Math.sin(t * 2 + i) * 10, y, 8 + hash(i, 5) * 8, 0, 7);
    g.stroke();
  }
  for (let i = 0; i < 3; i++) {
    g.save();
    g.translate(120 + i * 380, 1580);
    g.strokeStyle = '#2f8a4a';
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(
      Math.sin(t * 1.5 + i) * 40,
      -120,
      Math.sin(t * 1.5 + i) * 20,
      -240
    );
    g.stroke();
    g.restore();
  }
  g.restore();
}
// open: 0 = shut, 1 = cocked open
function x2shrimp(x, y, s, open, blink = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.strokeStyle = '#ff8a5c';
  g.lineWidth = 5;
  for (let i = 0; i < 2; i++) {
    g.beginPath();
    g.moveTo(-150, -40);
    g.quadraticCurveTo(-260, -180 - i * 40, -330 + i * 30, -120 - i * 60);
    g.stroke();
  }
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  for (let i = 4; i >= 0; i--) {
    g.fillStyle = i % 2 ? '#ff9a6a' : '#ff8457';
    g.beginPath();
    g.ellipse(
      -110 + i * 70,
      10 + Math.abs(i - 1) * 4,
      70 - i * 6,
      62 - i * 4,
      0,
      0,
      7
    );
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#ff9a6a';
  g.beginPath();
  g.moveTo(230, 10);
  g.lineTo(330, -40);
  g.lineTo(330, 70);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(-140, -30, 22, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  if (blink) {
    g.fillRect(-156, -32, 32, 6);
  } else {
    g.beginPath();
    g.arc(-146, -30, 10, 0, 7);
    g.fill();
  }
  g.save();
  g.translate(-140, 50);
  g.fillStyle = '#ff6a3a';
  g.beginPath();
  g.ellipse(-80, 0, 110, 58, 0.1, 0, 7);
  g.fill();
  g.stroke();
  g.save();
  g.translate(-160, -20);
  g.rotate(-open * 0.9);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-100, -40, -150, 0);
  g.lineTo(0, 24);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  g.beginPath();
  g.moveTo(-160, 10);
  g.quadraticCurveTo(-240, 30, -290, 0);
  g.lineTo(-160, 40);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  g.restore();
}
function x2bub(x, y, r, a = 1) {
  if (r <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.fillStyle = 'rgba(220,245,255,.35)';
  g.strokeStyle = '#ffffff';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.beginPath();
  g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.18, r * 0.28, -0.6, 0, 7);
  g.fill();
  g.restore();
}
function x2flash(x, y, k, s = 1) {
  if (k < 0 || k > 0.35) return;
  const e = 1 - Math.exp(-22 * (k + 0.02)),
    f = 1 - k / 0.35;
  g.save();
  g.globalAlpha = f;
  const gr = g.createRadialGradient(x, y, 0, x, y, 420 * s);
  gr.addColorStop(0, '#ffffff');
  gr.addColorStop(0.3, 'rgba(160,220,255,.8)');
  gr.addColorStop(1, 'rgba(160,220,255,0)');
  g.fillStyle = gr;
  g.fillRect(x - 420 * s, y - 420 * s, 840 * s, 840 * s);
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 300 * e * s, 150 * e * s, 13, 0.2);
  g.fillStyle = '#ffffff';
  g.fill();
  g.stroke();
  g.restore();
}
function x2rings(x, y, k) {
  if (k < 0 || k > 1) return;
  g.save();
  g.strokeStyle = `rgba(255,255,255,${1 - k})`;
  g.lineWidth = 10;
  for (let i = 0; i < 3; i++) {
    const r = (k - i * 0.12) * 900;
    if (r > 0) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.stroke();
    }
  }
  g.restore();
}
// the snap: cocked until c, shut after; bubble shoots from claw tip and collapses at c + 0.45
function x2snap(u, c, X = 860, Y = 1100, S = 1.0) {
  const open = u < c - 0.9 ? smooth(c - 1.6, c - 0.9, u) : u < c ? 1 : 0,
    tipx = X + S * -430,
    tipy = Y + S * 60;
  x2shrimp(X, Y, S, open, u > c && u < c + 0.25 ? 1 : 0);
  const q = u - c;
  if (q >= 0 && q < 0.45)
    x2bub(
      tipx - q * 300,
      tipy,
      40 + q * 220 - (q > 0.3 ? (q - 0.3) * 1300 : 0)
    );
  x2flash(tipx - 135, tipy, q - 0.45, 1.0);
  x2rings(tipx - 135, tipy, (q - 0.45) * 1.4);
}
function x2cursor(x, y, press) {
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
function x2words(t) {
  const u = x2u(t);
  if (u < X2.rew) {
    x2sea(t);
    x2snap(u, -0.2);
    pair(t, 'THIS SHRIMP SNAPS', -1, 'A BUBBLE THAT FLASHES.', -1);
  } else if (u < X2.claw) {
    x2sea(t);
    x2snap(1.5, -0.3);
    const k = (u - X2.rew) / (X2.claw - X2.rew);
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
  } else if (u < X2.fast) {
    x2sea(t);
    x2snap(u, 99);
    pair(
      t,
      'THE SNAPPING SHRIMP',
      X2.claw + 0.05,
      'COCKS ITS BIG CLAW...',
      X2.claw + 0.6
    );
  } else if (u < X2.bang) {
    x2sea(t);
    x2snap(u, X2.fast + 0.5);
    pair(
      t,
      '...AND SNAPS IT SHUT SO FAST',
      X2.fast + 0.05,
      'IT SHOOTS OUT A BUBBLE.',
      X2.fast + 0.55
    );
  } else if (u < X2.flash) {
    x2sea(t);
    x2snap(u, X2.bang + 0.2);
    pair(
      t,
      'THE BUBBLE COLLAPSES',
      X2.bang + 0.05,
      'WITH A LOUD BANG.',
      X2.bang + 0.65
    );
    pill(
      'One of the loudest sounds in the sea',
      1800,
      spring(u - X2.bang - 1.0),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < X2.sky) {
    x2sea(t, 1);
    x2snap(u, X2.flash + 0.2);
    pair(t, 'AND A TINY FLASH', X2.flash + 0.05, 'OF LIGHT.', X2.flash + 0.65);
    pill(
      'Too faint to see with your own eyes',
      1800,
      spring(u - X2.flash - 1.0),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - X2.click;
    pair(
      t,
      k < 0 ? 'OUR BUBBLES' : 'POP.',
      k < 0 ? X2.sky + 0.1 : X2.click + 0.05,
      k < 0 ? 'ARE A BIT SOFTER.' : '',
      k < 0 ? X2.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x2Px;
      x2cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = x2Px;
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
      spring(t - X2.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X2.home - 0.25 && t < X2.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X2.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x2sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const snap = (c) => {
    if (c >= 0) {
      tone(2600, c, 0.02, 0.12, 'square', 1200);
      air(c, 0.4, 600, 200, 0.08, 1);
    }
    play(c + 0.45, 0.85, 0.7);
    tone(90, c + 0.45, 0.3, 0.2, 'sine', 50);
  };
  air(0, 16, 400, 300, 0.03, 1);
  snap(-0.3);
  air(X2.rew, X2.claw - X2.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, X2.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  tone(500, X2.claw + 0.4, 0.5, 0.04, 'sine', 700);
  snap(X2.fast + 0.5);
  snap(X2.bang + 0.2);
  snap(X2.flash + 0.2);
  pluck(2093, X2.flash + 0.7, 0.05);
  air(X2.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X2.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X2.click, 0.95);
}
const FILM = { shot: x2shot, words: x2words, sound: x2sound };
