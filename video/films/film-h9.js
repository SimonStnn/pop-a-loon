/* Film H9: Aimed for Tours, landed in Norway (La Ville d'Orleans, siege of Paris, 24-25 Nov 1870, ~15 h). LENGTH: 16.2 */
const H9 = {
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
let h9Px = [W / 2, H / 2];
function h9u(t) {
  return t >= H9.home ? t - H9.end : t;
}
function h9shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - H9.click,
    live = t >= H9.sky && t < H9.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (H9.click - t) * 0.2
        : t - H9.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(H9.sky, H9.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  h9Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function h9gas(x, y, s, sag = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s * (1 - sag * 0.35));
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#e8d9b0';
  g.beginPath();
  g.ellipse(0, 0, 160, 180, 0, 0, 7);
  g.fill();
  g.stroke();
  g.strokeStyle = 'rgba(31,37,71,.4)';
  g.lineWidth = 5;
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.ellipse(0, 0, Math.abs(i) * 55 + 8, 178, 0, 0, 7);
    g.stroke();
  }
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-100, 140);
  g.lineTo(-50, 270);
  g.moveTo(100, 140);
  g.lineTo(50, 270);
  g.stroke();
  g.fillStyle = '#b8864a';
  g.beginPath();
  g.roundRect(-65, 265, 130, 85, 10);
  g.fill();
  g.stroke();
  g.fillStyle = '#c9a36a';
  g.beginPath();
  g.roundRect(-40, 245, 80, 30, 6);
  g.fill();
  g.stroke();
  g.restore();
}
function h9paris(t) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#0f1840');
  gr.addColorStop(1, '#2b3a7a');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 40; i++) {
    g.globalAlpha = 0.4 + 0.6 * hash(i, 9);
    g.beginPath();
    g.arc(hash(i, 7) * W, hash(i, 8) * 1100, 3, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = '#fff3c4';
  g.beginPath();
  g.arc(850, 520, 60, 0, 7);
  g.fill();
  g.fillStyle = '#1a1f3a';
  g.strokeStyle = NAVY;
  g.lineWidth = 6;
  for (let i = 0; i < 9; i++) {
    const h = 220 + hash(i, 3) * 200,
      x = i * 125 - 20;
    g.fillRect(x, 1920 - h - 200, 125, h + 200);
    g.beginPath();
    g.moveTo(x, 1720 - h);
    g.lineTo(x + 62, 1640 - h);
    g.lineTo(x + 125, 1720 - h);
    g.fill();
    g.fillStyle = '#ffd56a';
    for (let j = 0; j < 4; j++)
      if (hash(i * 4 + j, 5) > 0.45)
        g.fillRect(
          x + 25 + (j % 2) * 50,
          1760 - h + Math.floor(j / 2) * 90,
          26,
          40
        );
    g.fillStyle = '#1a1f3a';
  }
  g.restore();
}
function h9map(k) {
  g.save();
  g.fillStyle = '#7fc4e8';
  g.fillRect(0, 0, W, H);
  g.translate(0, 220);
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.fillStyle = '#cfe8a8';
  g.beginPath();
  g.moveTo(120, 1920);
  g.lineTo(80, 1500);
  g.quadraticCurveTo(200, 1400, 360, 1360);
  g.quadraticCurveTo(520, 1300, 640, 1250);
  g.lineTo(820, 1200);
  g.lineTo(1080, 1180);
  g.lineTo(1080, 1920);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(460, 330);
  g.quadraticCurveTo(520, 520, 600, 720);
  g.quadraticCurveTo(680, 820, 820, 760);
  g.lineTo(900, 600);
  g.lineTo(1000, 330);
  g.closePath();
  g.fill();
  g.stroke();
  const P = [560, 1470],
    T = [330, 1620],
    N = [700, 640];
  g.setLineDash([22, 18]);
  g.lineWidth = 9;
  g.strokeStyle = '#ff5059';
  g.beginPath();
  g.moveTo(...P);
  g.lineTo(...T);
  g.stroke();
  g.setLineDash([]);
  const path = (q) => {
    const x = P[0] + (N[0] - P[0]) * q + Math.sin(q * 5) * 70,
      y = P[1] + (N[1] - P[1]) * q;
    return [x, y];
  };
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  for (let i = 0; i <= 60 * k; i++) g[i ? 'lineTo' : 'moveTo'](...path(i / 60));
  g.stroke();
  g.font = '50px "Lilita One"';
  g.textAlign = 'center';
  g.lineWidth = 10;
  for (const [p, n] of [
    [P, 'PARIS'],
    [T, 'TOURS'],
    [N, 'NORWAY'],
  ]) {
    g.fillStyle = '#ffffff';
    g.strokeStyle = NAVY;
    g.beginPath();
    g.arc(p[0], p[1], 18, 0, 7);
    g.fill();
    g.stroke();
    g.strokeText(n, p[0], p[1] + 75);
    g.fillStyle = '#ffffff';
    g.fillText(n, p[0], p[1] + 75);
  }
  const b = path(Math.min(1, k));
  h9gas(b[0], b[1] - 150, 0.4);
  g.restore();
}
function h9snow(t, land) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#cfe6ff');
  gr.addColorStop(1, '#f4f9ff');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 1450);
  g.lineTo(260, 1180);
  g.lineTo(520, 1400);
  g.lineTo(800, 1100);
  g.lineTo(1080, 1380);
  g.lineTo(1080, 1920);
  g.lineTo(0, 1920);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#2f6a4a';
  for (let i = 0; i < 6; i++) {
    const x = 80 + i * 180,
      y = 1640 + (i % 2) * 60;
    g.beginPath();
    g.moveTo(x, y - 160);
    g.lineTo(x - 60, y);
    g.lineTo(x + 60, y);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 50; i++) {
    g.beginPath();
    g.arc(
      (hash(i, 2) * W + t * 30) % W,
      (hash(i, 3) * H + t * 90) % H,
      4 + hash(i, 4) * 4,
      0,
      7
    );
    g.fill();
  }
  g.restore();
}
function h9guy(x, y, k, col) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.max(0, 1 - k * 2) * 1.2 * (col === '#4a7ac8' ? 1 : -1));
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(-50, -20, 100, 150, 30);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -70, 50, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#3a2a1a';
  g.beginPath();
  g.ellipse(0, -112, 54, 18, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.arc(sd * 18, -74, 7, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.ellipse(0, -46, 10, 13, 0, 0, 7);
  g.fill();
  g.restore();
}
function h9land(u, t, base) {
  const k = u - base;
  h9snow(t);
  const y = k < 0.6 ? 900 + (k / 0.6) * 320 : 1220,
    bx = 600 + Math.min(k, 1.5) * 60;
  h9gas(bx, y - 180, 0.9, smooth(0.6, 1.2, k));
  if (k > 0.6) {
    const q = k - 0.6;
    h9guy(
      380 - Math.min(q, 0.6) * 200,
      1380 + Math.max(0, 0.3 - q) * -200,
      q,
      '#4a7ac8'
    );
    h9guy(
      860 + Math.min(q, 0.6) * 100,
      1380 + Math.max(0, 0.3 - q) * -150,
      q,
      '#8b5a2b'
    );
    if (q < 0.5) {
      g.save();
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 16; i++) {
        const an = hash(i, 51) * Math.PI,
          v = 400 * q;
        g.globalAlpha = 1 - q * 2;
        g.beginPath();
        g.arc(600 + Math.cos(an) * v * 2, 1380 - Math.sin(an) * v, 26, 0, 7);
        g.fill();
      }
      g.restore();
    }
  }
}
function h9cursor(x, y, press) {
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
function h9words(t) {
  const u = h9u(t);
  if (u < H9.rew) {
    h9land(u, t, -0.5);
    pair(t, 'AIMED FOR TOURS,', -1, 'LANDED IN NORWAY.', -1);
  } else if (u < H9.a) {
    h9land(3, t, 0);
    const k = (u - H9.rew) / (H9.a - H9.rew);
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
  } else if (u < H9.b) {
    h9paris(t);
    const q = smooth(H9.a + 0.6, H9.b, u);
    h9gas(540 + q * 80, 1350 - q * 650, 0.9 - q * 0.3);
    pair(
      t,
      'PARIS, 1870: THE CITY IS UNDER SIEGE.',
      H9.a + 0.05,
      'MAIL LEAVES BY BALLOON.',
      H9.a + 0.7
    );
  } else if (u < H9.c) {
    h9map(smooth(H9.b + 0.5, H9.c - 0.3, u));
    pair(
      t,
      'THE PLAN: FLY TO TOURS.',
      H9.b + 0.05,
      'THE WIND: NORTH, OVER THE SEA.',
      H9.b + 0.9
    );
  } else if (u < H9.sky) {
    h9land(u, t, H9.c + 0.2);
    pair(
      t,
      'ABOUT 15 HOURS LATER:',
      H9.c + 0.05,
      'A SNOWY MOUNTAIN IN NORWAY.',
      H9.c + 0.6
    );
    pill(
      'Lifjell, Telemark · 25 November 1870',
      1800,
      spring(u - H9.c - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - H9.click;
    pair(
      t,
      k < 0 ? 'OURS STAY' : 'POP.',
      k < 0 ? H9.sky + 0.1 : H9.click + 0.05,
      k < 0 ? 'ON YOUR SCREEN.' : '',
      k < 0 ? H9.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = h9Px;
      h9cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = h9Px;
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
      spring(t - H9.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > H9.home - 0.25 && t < H9.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H9.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h9sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const thump = (at) => {
    tone(110, at, 0.25, 0.22, 'sine', 50);
    air(at, 0.5, 1500, 400, 0.1, 1);
  };
  air(0, 2.0, 600, 400, 0.05, 1);
  thump(0.1);
  air(H9.rew, H9.a - H9.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, H9.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(H9.a + 0.6, 2.6, 300, 600, 0.06, 1);
  pluck(392, H9.a + 0.4, 0.05);
  pluck(330, H9.a + 0.9, 0.05);
  air(H9.b + 0.5, 2.4, 800, 1600, 0.06, 1.2);
  tone(440, H9.b + 1.0, 0.3, 0.04, 'triangle', 440);
  tone(330, H9.b + 2.2, 0.5, 0.04, 'triangle', 300);
  air(H9.c, 1.0, 600, 400, 0.05, 1);
  thump(H9.c + 0.8);
  air(H9.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, H9.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H9.click, 0.95);
}
const FILM = { shot: h9shot, words: h9words, sound: h9sound };
