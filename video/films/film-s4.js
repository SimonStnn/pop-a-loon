/* Film S4: The black part of a soap bubble is thinner than light (black film < ~100 nm). LENGTH: 16.2 */
const S4 = {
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
let s4Px = [W / 2, H / 2];
function s4u(t) {
  return t >= S4.home ? t - S4.end : t;
}
function s4shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S4.click,
    live = t >= S4.sky && t < S4.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S4.click - t) * 0.2
        : t - S4.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S4.sky, S4.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s4Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function s4bg() {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#2a3160');
  gr.addColorStop(1, '#151a38');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.restore();
}
// black: 0..1 fraction of the bubble (from the top) that is black; drain: band phase
function s4bub(x, y, r, drain, black, t) {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.clip();
  g.fillStyle = 'rgba(255,255,255,.05)';
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  const by = y - r + black * 2 * r;
  for (let yy = y - r; yy < y + r; yy += 10) {
    const sw = Math.sin((yy - y) / 40 + t * 0.7) * 25;
    if (yy < by) {
      g.fillStyle = 'rgba(4,6,14,.92)';
      g.fillRect(x - r, yy, 2 * r, 11);
      continue;
    }
    const hue = ((yy - y) * 0.9 - drain * 220 + sw + 720) % 360;
    g.fillStyle = `hsla(${hue},85%,66%,.55)`;
    g.fillRect(x - r, yy, 2 * r, 11);
  }
  g.restore();
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.85)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.beginPath();
  g.ellipse(x - r * 0.42, y + r * 0.1, r * 0.07, r * 0.18, -0.3, 0, 7);
  g.fill();
  g.restore();
}
function s4arrows(k) {
  if (k <= 0) return;
  g.save();
  g.globalAlpha = Math.min(1, k);
  g.strokeStyle = '#ffd400';
  g.fillStyle = '#ffd400';
  g.lineWidth = 12;
  g.lineCap = 'round';
  for (const x of [300, 780]) {
    const y = 950 + ((k * 300) % 300);
    g.beginPath();
    g.moveTo(x, y - 90);
    g.lineTo(x, y + 60);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 30, y + 40);
    g.lineTo(x, y + 90);
    g.lineTo(x + 30, y + 40);
    g.closePath();
    g.fill();
  }
  g.restore();
}
function s4pop(x, y, k) {
  if (k < 0 || k > 0.6) return;
  g.save();
  if (k < 0.12) {
    const e = 1 - Math.exp(-22 * (k + 0.02));
    g.lineJoin = 'round';
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    star(x, y, 420 * e, 240 * e, 13, 0.2);
    g.fillStyle = '#ffd400';
    g.fill();
    g.stroke();
    star(x, y, 260 * e, 150 * e, 11, 0.4);
    g.fillStyle = '#fff';
    g.fill();
  }
  for (let i = 0; i < 24; i++) {
    const an = (i / 24) * 7,
      v = 700;
    g.globalAlpha = 1 - k / 0.6;
    g.fillStyle = `hsl(${i * 15},85%,70%)`;
    g.beginPath();
    g.arc(x + Math.cos(an) * v * k, y + Math.sin(an) * v * k, 10, 0, 7);
    g.fill();
  }
  g.restore();
}
function s4cursor(x, y, press) {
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
function s4words(t) {
  const u = s4u(t);
  if (u < S4.rew) {
    s4bg();
    if (u < 1.5) s4bub(540, 1150, 360, 2 + u, 0.25 + u * 0.12, t);
    s4pop(540, 1150, u - 1.5);
    pair(t, 'THE BLACK PART OF A BUBBLE', -1, 'IS THINNER THAN LIGHT.', -1);
  } else if (u < S4.a) {
    s4bg();
    s4bub(540, 1150, 360, 3, 0.3, t);
    const k = (u - S4.rew) / (S4.a - S4.rew);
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
  } else if (u < S4.b) {
    s4bg();
    s4bub(540, 1150, 360 * Math.min(1, spring(u - S4.a + 0.3)), 0, 0, t);
    pair(
      t,
      'ITS COLOURS COME FROM',
      S4.a + 0.05,
      'HOW THICK THE SOAP IS.',
      S4.a + 0.6
    );
  } else if (u < S4.c) {
    s4bg();
    s4bub(540, 1150, 360, (u - S4.b) * 0.8, 0, t);
    s4arrows(u - S4.b - 0.3);
    pair(
      t,
      'THE SOAP SLOWLY DRAINS DOWN,',
      S4.b + 0.05,
      'SO THE TOP GETS THINNER.',
      S4.b + 0.7
    );
  } else if (u < S4.sky) {
    s4bg();
    s4bub(
      540,
      1150,
      360,
      2.6 + (u - S4.c) * 0.5,
      smooth(S4.c + 0.2, S4.c + 2.0, u) * 0.4,
      t
    );
    pair(
      t,
      'THINNER THAN LIGHT WAVES:',
      S4.c + 0.05,
      'NO COLOUR. JUST BLACK.',
      S4.c + 0.7
    );
    pill(
      'Under about 100 nanometres thick',
      1800,
      spring(u - S4.c - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - S4.click;
    pair(
      t,
      k < 0 ? 'OURS ARE THICKER.' : 'STILL POP.',
      k < 0 ? S4.sky + 0.1 : S4.click + 0.05,
      '',
      99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s4Px;
      s4cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s4Px;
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
      spring(t - S4.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S4.home - 0.25 && t < S4.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S4.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s4sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  tone(880, 0, 1.5, 0.03, 'sine', 700);
  play(1.5, 0.7, 1.6);
  air(1.5, 0.3, 5000, 2000, 0.06, 0.6);
  air(S4.rew, S4.a - S4.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S4.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 6; i++) pluck(659 + i * 110, S4.a + 0.3 + i * 0.35, 0.04);
  tone(600, S4.b + 0.3, 2.8, 0.03, 'sine', 300);
  for (let i = 0; i < 6; i++)
    tone(
      1200 - i * 80,
      S4.b + 0.6 + i * 0.4,
      0.06,
      0.02,
      'sine',
      1100 - i * 80
    );
  tone(200, S4.c + 0.2, 2.4, 0.04, 'sine', 120);
  air(S4.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S4.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S4.click, 0.95);
}
const FILM = { shot: s4shot, words: s4words, sound: s4sound };
