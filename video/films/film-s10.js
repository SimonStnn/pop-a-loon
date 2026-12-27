/* Film S10: Static electricity: a rubbed balloon sticks to a wall and pulls a can (lasts longer in dry air). LENGTH: 16.2 */
const S10 = {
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
let s10Px = [W / 2, H / 2];
function s10u(t) {
  return t >= S10.home ? t - S10.end : t;
}
function s10shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S10.click,
    live = t >= S10.sky && t < S10.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S10.click - t) * 0.2
        : t - S10.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S10.sky, S10.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s10Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function s10room() {
  g.save();
  g.fillStyle = '#e9f0ff';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#c98a5a';
  g.fillRect(0, 1560, W, 360);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 1560);
  g.lineTo(W, 1560);
  g.stroke();
  g.restore();
}
function s10bal(x, y, r, minus = 0, t = 0) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-12, r * 1.15 + 70, 6, r * 1.15 + 150);
  g.stroke();
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.16, r * 0.26, -0.5, 0, 7);
  g.fill();
  if (minus > 0) {
    g.globalAlpha = minus;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 9;
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 7 + t,
        rr = r * 0.6;
      const px = Math.cos(a) * rr,
        py = Math.sin(a) * rr * 1.1;
      g.beginPath();
      g.moveTo(px - 16, py);
      g.lineTo(px + 16, py);
      g.stroke();
    }
  }
  g.restore();
}
function s10can(x, y, rot) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c9d2e8';
  g.beginPath();
  g.roundRect(-150, -70, 300, 140, 20);
  g.fill();
  g.stroke();
  g.fillStyle = '#9aa6c8';
  for (let i = 0; i < 5; i++) {
    const xx = ((i * 70 + rot * 60) % 350) - 175;
    if (xx > -140 && xx < 130) g.fillRect(xx, -70, 10, 140);
  }
  g.fillStyle = '#e0e6f4';
  g.beginPath();
  g.ellipse(150, 0, 22, 70, 0, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function s10girl(x, y, rub) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffd400';
  g.beginPath();
  g.ellipse(0, 170, 110, 170, 0, Math.PI, 0);
  g.lineTo(110, 360);
  g.lineTo(-110, 360);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 78, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#6b3a2a';
  const fl = rub > 0 ? 1 + rub * 0.6 : 1;
  for (let i = -4; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * 18, -80);
    g.lineTo(i * 18 * fl * 1.4, -80 - 60 * fl - Math.abs(i) * 4);
    g.lineTo(i * 18 + 14, -78);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.arc(0, -40, 80, Math.PI, 0);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.arc(sd * 26, -8, 9, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.arc(0, 20, 24, 0.1, Math.PI - 0.1);
  g.stroke();
  g.restore();
}
function s10spark(x, y, k) {
  g.save();
  g.strokeStyle = '#ffd400';
  g.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    if (hash(i + Math.floor(k * 12), 5) < 0.5) continue;
    const a = hash(i, 6) * 7;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * 60, y + Math.sin(a) * 60);
    g.lineTo(x + Math.cos(a) * 95, y + Math.sin(a) * 95);
    g.stroke();
  }
  g.restore();
}
function s10cursor(x, y, press) {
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
function s10canscene(u, t) {
  s10room();
  const q = u,
    bx = 260 + q * 180,
    cx = 360 + q * 180;
  s10can(cx - 120, 1490, q * 3);
  s10bal(cx + 230, 1250, 130, 1, t);
  g.save();
  g.strokeStyle = '#ffd400';
  g.lineWidth = 6;
  g.setLineDash([12, 12]);
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(cx + 40, 1460 + i * 30);
    g.lineTo(cx + 120, 1360 + i * 30);
    g.stroke();
  }
  g.restore();
}
function s10words(t) {
  const u = s10u(t);
  if (u < S10.rew) {
    s10canscene(u + 0.6, t);
    pair(t, 'NO TAPE. NO GLUE.', -1, 'THIS BALLOON PULLS A CAN.', -1);
  } else if (u < S10.a) {
    s10canscene(2.8, t);
    const k = (u - S10.rew) / (S10.a - S10.rew);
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
  } else if (u < S10.b) {
    s10room();
    const k = u - S10.a,
      rub = k > 1.2 ? Math.abs(Math.sin(k * 14)) : 0;
    s10girl(480, 1180, rub);
    const bx = k > 1.2 ? 640 + Math.sin(k * 14) * 30 : 760,
      by = k > 1.2 ? 1000 : 1050;
    s10bal(bx, by, 130, smooth(S10.a + 1.6, S10.a + 2.6, u), t);
    if (k > 1.2) s10spark(bx, by - 60, k);
    pair(
      t,
      'SHE WANTED BALLOONS ON HER WALL,',
      S10.a + 0.05,
      'WITHOUT TAPE. SO: RUB, RUB, RUB.',
      S10.a + 1.1
    );
  } else if (u < S10.c) {
    s10room();
    g.save();
    g.fillStyle = '#d5def5';
    g.fillRect(0, 0, W, 1560);
    g.restore();
    const k = u - S10.b,
      drift = k < 0.8 ? (1 - smooth(0, 0.8, k)) * 200 : 0;
    [
      [300, 900],
      [560, 1060],
      [800, 880],
    ].forEach(([x, y], i) =>
      s10bal(x + (i === 1 ? drift : 0), y, 120, 1, t + i)
    );
    pair(
      t,
      'THE BALLOON TAKES ELECTRONS',
      S10.b + 0.05,
      'AND STICKS TO THE WALL.',
      S10.b + 0.7
    );
    pill(
      'Static charge, from rubbing it on hair',
      1800,
      spring(k - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < S10.sky) {
    s10canscene(u - S10.c, t);
    pair(
      t,
      'IT CAN EVEN PULL A CAN.',
      S10.c + 0.05,
      'DRY WINTER AIR HELPS IT LAST.',
      S10.c + 0.8
    );
    pill(
      'Damp air lets the charge leak away',
      1800,
      spring(u - S10.c - 1.3),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - S10.click;
    pair(
      t,
      k < 0 ? 'OURS FLOAT UP' : 'POP.',
      k < 0 ? S10.sky + 0.1 : S10.click + 0.05,
      k < 0 ? 'ANY WEB PAGE.' : '',
      k < 0 ? S10.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s10Px;
      s10cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s10Px;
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
      spring(t - S10.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S10.home - 0.25 && t < S10.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S10.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s10sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const roll = (a, d) => {
    for (let i = 0; i < d * 8; i++)
      tone(90 + (i % 3) * 10, a + i / 8, 0.1, 0.05, 'triangle', 80);
  };
  roll(0, 2.0);
  tone(1200, 0.1, 1.8, 0.015, 'sine', 1250);
  air(S10.rew, S10.a - S10.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(
      1600 - i * 120,
      S10.rew + i * 0.08,
      0.07,
      0.05,
      'square',
      900 - i * 60
    );
  for (let i = 0; i < 14; i++)
    air(S10.a + 1.2 + i * 0.11, 0.08, 2500, 3500, 0.05, 0.6);
  for (let i = 0; i < 5; i++)
    tone(3000 + i * 400, S10.a + 1.5 + i * 0.25, 0.02, 0.04, 'square', 3500);
  for (let i = 0; i < 3; i++) pluck(659 + i * 131, S10.b + 0.3 + i * 0.2, 0.05);
  tone(90, S10.b + 0.8, 0.15, 0.12, 'sine', 60);
  roll(S10.c, 2.6);
  tone(1200, S10.c + 0.2, 2.4, 0.015, 'sine', 1250);
  air(S10.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S10.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S10.click, 0.95);
}
const FILM = { shot: s10shot, words: s10words, sound: s10sound };
