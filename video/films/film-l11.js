/* Film L11: Pi pop, digit by digit (Pi Day / International Day of Mathematics, 14 March). LENGTH: 14 */
const L11 = {
  first: 0.3,
  step: 1.05,
  happy: 8.6,
  card: 10.6,
  home: 12.6,
  end: 14,
};
const L11D = [3, 1, 4, 1, 5, 9, 2, 6],
  L11C = [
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
function l11u(t) {
  return t >= L11.home ? t - L11.end : t;
}
function l11shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  setSky({ a: POP + 3, k: 3 });
  plainPop();
  hero.visible = false;
  burst.visible = false;
  cam.position.set(0, 0.12, 9.6);
  cam.lookAt(0, 0, 0);
  return [scene, cam];
}
function l11bal(x, y, r, col) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-6, r * 1.4, 2, r * 1.7);
  g.stroke();
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.18, r * 0.28, -0.5, 0, 7);
  g.fill();
  g.restore();
}
function l11star(x, y, k, col) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 6;
  star(x, y, 80 * e, 45 * e, 11, 0.2);
  g.fillStyle = col;
  g.fill();
  g.stroke();
  g.restore();
}
function l11conf(x, y, k, col) {
  if (k < 0 || k > 1.2) return;
  g.save();
  for (let i = 0; i < 6; i++) {
    const an = (i / 6) * 7 + x,
      v = 220;
    g.globalAlpha = 1 - k / 1.2;
    g.fillStyle = col;
    g.fillRect(
      x + Math.cos(an) * v * Math.min(k, 0.4) - 6,
      y + Math.sin(an) * v * Math.min(k, 0.4) + 300 * k * k - 10,
      12,
      20
    );
  }
  g.restore();
}
function l11cursor(x, y, press) {
  g.save();
  g.translate(x, y);
  const sc = press ? 0.8 : 1;
  g.scale(1.4 * sc, 1.4 * sc);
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
function l11words(t) {
  const u = l11u(t),
    X = (i) => 120 + i * 120,
    base = 1780;
  g.save();
  g.fillStyle = '#fdf6e8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#efe2c8';
  for (let i = 0; i < 30; i++) {
    g.fillRect(0, 380 + i * 52, W, 2);
  }
  g.restore();
  let shown = 0;
  L11D.forEach((d, i) => {
    const p = L11.first + i * L11.step,
      rise = smooth(p - 1.3, p - 0.4, u);
    if (u >= p) shown = i + 1;
    for (let j = 0; j < d; j++) {
      const pj = p + j * 0.07,
        y = base - j * 95 + (1 - rise) * 900 + Math.sin(t * 2.5 + i + j) * 6;
      if (u < pj) {
        if (rise > 0) l11bal(X(i), y, 44, L11C[i]);
      } else {
        l11star(X(i), y, u - pj, L11C[i]);
        l11conf(X(i), y, u - pj, L11C[i]);
      }
    }
  });
  const cur = L11D.findIndex((d, i) => {
    const p = L11.first + i * L11.step;
    return u > p - 0.6 && u < p + 0.15;
  });
  if (cur >= 0) {
    const p = L11.first + cur * L11.step,
      uu = smooth(p - 0.6, p - 0.1, u),
      px = cur ? X(cur - 1) : W + 60;
    l11cursor(
      THREE.MathUtils.lerp(px + 10, X(cur) + 10, uu),
      THREE.MathUtils.lerp(cur ? base : 1800, base + 10, uu),
      u > p - 0.08
    );
  }
  const str = '3.1415926'.slice(0, shown === 0 ? 0 : shown + 1),
    wob = shown ? spring(u - L11.first - (shown - 1) * L11.step) : 0;
  g.save();
  g.font = '190px "Lilita One"';
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = 34;
  g.strokeStyle = NAVY;
  const s = 0.9 + 0.1 * Math.min(1, wob);
  g.translate(W / 2, 790);
  g.scale(s, s);
  g.strokeText(str || ' ', 0, 0);
  g.fillStyle = '#ffd400';
  g.fillText(str || ' ', 0, 0);
  g.restore();
  if (u < L11.happy) pair(t, 'I POPPED PI.', -1, 'DIGIT BY DIGIT.', -1);
  else pair(t, 'HAPPY PI DAY.', L11.happy, '14 MARCH = 3/14', L11.happy + 0.5);
  if (u >= L11.happy + 0.9 && t < L11.card)
    pill(
      'Also the International Day of Mathematics',
      1800,
      spring(u - L11.happy - 0.9),
      '#ffffff',
      NAVY,
      42
    );
  if (t >= L11.card)
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1800,
      spring(t - L11.card),
      '#ffd400',
      NAVY,
      38
    );
  if (t > L11.home - 0.25 && t < L11.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - L11.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function l11sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const notes = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659];
  L11D.forEach((d, i) => {
    const p = L11.first + i * L11.step;
    tone(1800, Math.max(0, p - 0.03), 0.02, 0.12, 'square', 900);
    for (let j = 0; j < d; j++) play(p + j * 0.07, 0.55, 1.0 + j * 0.06);
    pluck(notes[d], p + 0.05, 0.08);
  });
  for (const [f, d] of [
    [523, 0],
    [659, 0.15],
    [784, 0.3],
    [1047, 0.45],
  ])
    pluck(f, L11.happy + d, 0.08);
}
const FILM = { shot: l11shot, words: l11words, sound: l11sound };
