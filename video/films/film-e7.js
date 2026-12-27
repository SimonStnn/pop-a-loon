/* Film E7: Carnival parade of balloons; the Christmas balloon is not on the list. LENGTH: 16.4 */
const E7 = {
  parade: 2.6,
  last: 11.6,
  click: 12.6,
  card: 13.4,
  home: 15.0,
  end: 16.4,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function e7u(t) {
  return t >= E7.home ? t - E7.end : t;
}
function e7shot(t) {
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
const E7C = ['#ff5059', '#ffd400', '#21b8a6', '#7f6bd0', '#ff9a3c', '#4a7ac8'];
const E7B = [
  ['red', 'SHOWS UP TO EVERYTHING'],
  ['fast', 'ALREADY LEFT'],
  ['splitter', 'BROUGHT A FRIEND'],
  ['confetti', 'BROUGHT THE PARTY'],
  ['bubble', 'TINY. BURSTS INTO DOTS.'],
  ['ghost', 'THERE... NOT THERE...'],
  ['gold', 'BIG, SLOW AND RARE'],
  ['disco', 'THE RAREST OF ALL'],
];
function e7street(t) {
  g.save();
  g.fillStyle = '#ffe9c9';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = NAVY;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(i * 90 - 40, 640);
    g.quadraticCurveTo(i * 90 + 5, 700, i * 90 + 50, 640);
    g.stroke();
    g.fillStyle = E7C[i % 6];
    g.beginPath();
    g.moveTo(i * 90, 670);
    g.lineTo(i * 90 + 30, 670);
    g.lineTo(i * 90 + 15, 720);
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#c9b29a';
  g.fillRect(0, 1500, W, 420);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++)
    g.fillRect(
      ((((i * 200 - t * 120) % 1600) + 1600) % 1600) - 200,
      1680,
      110,
      18
    );
  g.fillStyle = '#a8907a';
  g.fillRect(0, 1490, W, 20);
  g.restore();
}
function e7legs(x, y, s, t) {
  g.save();
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const sw = Math.sin(t * 12 + sd) * 18;
    g.beginPath();
    g.moveTo(x + sd * 20 * s, y);
    g.lineTo(x + sd * 22 * s + sw, y + 90 * s);
    g.stroke();
  }
  g.restore();
}
function e7bal(kind, x, y, r, t, a = 1) {
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  const fill = {
    red: '#ff5059',
    fast: '#ff9a3c',
    splitter: '#96e600',
    confetti: '#ffffff',
    bubble: '#bfe6ff',
    ghost: '#eef0ff',
    gold: '#ffcc33',
    disco: '#b07cff',
    xmas: '#e3262f',
  }[kind];
  if (kind === 'disco')
    for (let i = 0; i < 8; i++) {
      const an = t + (i * Math.PI) / 4;
      g.fillStyle = `hsla(${(i * 45 + t * 140) % 360},90%,65%,.3)`;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, r * 3.2, an, an + 0.2);
      g.closePath();
      g.fill();
    }
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.save();
  g.clip();
  if (kind === 'confetti')
    for (let i = 0; i < 14; i++) {
      g.fillStyle = E7C[i % 6];
      g.fillRect(
        (hash(i, 61) - 0.5) * 2 * r,
        (hash(i, 62) - 0.5) * 2.2 * r,
        r * 0.14,
        r * 0.28
      );
    }
  if (kind === 'disco') {
    const s = r / 3.5;
    for (let i = -4; i <= 4; i++)
      for (let j = -5; j <= 5; j++) {
        g.fillStyle = `hsl(${(i * 40 + j * 25 + t * 200) % 360},80%,62%)`;
        g.fillRect(i * s, j * s, s - 3, s - 3);
      }
  }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.16, r * 0.26, -0.5, 0, 7);
  g.fill();
  if (kind === 'ghost') {
    g.fillStyle = NAVY;
    g.beginPath();
    g.arc(-r * 0.3, -r * 0.1, r * 0.12, 0, 7);
    g.arc(r * 0.3, -r * 0.1, r * 0.12, 0, 7);
    g.fill();
  }
  if (kind === 'xmas') {
    g.fillStyle = '#e3262f';
    g.beginPath();
    g.moveTo(-r * 0.8, -r * 0.85);
    g.quadraticCurveTo(r * 0.2, -r * 2.2, r * 1.0, -r * 1.3);
    g.lineTo(r * 0.8, -r * 0.8);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(-r * 0.95, -r * 1.0, r * 1.9, r * 0.32, r * 0.16);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(r * 1.05, -r * 1.3, r * 0.2, 0, 7);
    g.fill();
    g.stroke();
  }
  if (kind !== 'ghost') {
    g.fillStyle = NAVY;
    g.beginPath();
    g.arc(-r * 0.28, -r * 0.05, r * 0.08, 0, 7);
    g.arc(r * 0.28, -r * 0.05, r * 0.08, 0, 7);
    g.fill();
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, r * 0.2, r * 0.22, 0.2, Math.PI - 0.2);
    g.stroke();
  }
  g.restore();
}
function e7label(x, y, text, a) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.font = '58px "Lilita One"';
  const w = g.measureText(text).width + 60;
  x = Math.min(W - w / 2 - 20, Math.max(w / 2 + 20, x));
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 7;
  g.beginPath();
  g.roundRect(x - w / 2, y - 55, w, 100, 28);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.textAlign = 'center';
  g.fillText(text, x, y + 16);
  g.restore();
}
function e7rope(x) {
  g.save();
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  for (const px of [x - 150, x + 150]) {
    g.fillStyle = '#f2b51c';
    g.fillRect(px - 12, 1150, 24, 350);
    g.strokeRect(px - 12, 1150, 24, 350);
    g.beginPath();
    g.arc(px, 1140, 22, 0, 7);
    g.fill();
    g.stroke();
  }
  g.strokeStyle = '#b3313a';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(x - 150, 1180);
  g.quadraticCurveTo(x, 1290, x + 150, 1180);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(x - 210, 880, 420, 200, 26);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '50px "Lilita One"';
  g.textAlign = 'center';
  g.fillText('CARNIVAL ONLY', x, 960);
  g.fillStyle = '#b3313a';
  g.font = '44px "Lilita One"';
  g.fillText('XMAS: BACK IN NOV', x, 1035);
  g.restore();
}
function e7star(x, y, k, s = 1) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 260 * e * s, 150 * e * s, 13, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 160 * e * s, 90 * e * s, 11, 0.4);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function e7cursor(x, y, press) {
  g.save();
  g.translate(x, y);
  const sc = press ? 0.8 : 1;
  g.scale(1.5 * sc, 1.5 * sc);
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
function e7words(t) {
  const u = e7u(t);
  e7street(t);
  if (u < E7.parade) {
    e7rope(620);
    const k = u + 0.9,
      run = k < 0.9 ? 1 - k / 0.9 : 0,
      back = k > 1.0 ? (k - 1.0) * 0.32 : 0;
    const x = 330 - run * 500 + (k > 0.9 && k < 1.0 ? 20 : 0) - back * 500,
      y = 1280 - Math.abs(Math.sin(k * 10)) * 20 * (run > 0 ? 1 : 0);
    e7legs(x, y + 100, 1, t);
    e7bal('xmas', x, y, 95, t);
    if (k > 0.85 && k < 1.2) {
      g.save();
      g.fillStyle = NAVY;
      g.font = '90px "Lilita One"';
      g.fillText('BONK!', x - 120, y - 200);
      g.restore();
    }
    pair(t, 'THE CHRISTMAS BALLOON', -1, 'IS NOT ON THE LIST.', -1);
  } else {
    const q = u - E7.parade,
      gap = 0.9,
      sp = 520;
    let shown = null;
    E7B.forEach(([kind, label], i) => {
      const x =
          W +
          180 -
          (q - i * gap) *
            sp *
            (kind === 'fast' ? 1.6 : kind === 'gold' ? 0.8 : 1),
        stopDisco = kind === 'disco' ? Math.max(x, 540) : x;
      const bx = kind === 'disco' ? stopDisco : x;
      if (bx < -200 || bx > W + 200) return;
      const r = kind === 'bubble' ? 65 : kind === 'gold' ? 150 : 120,
        y = 1260 - Math.abs(Math.sin(q * 8 + i)) * 22,
        a = kind === 'ghost' ? 0.25 + 0.75 * Math.abs(Math.sin(q * 5)) : 1;
      const k = kind === 'disco' ? t - E7.click : -1;
      if (kind === 'splitter' && bx < 600) {
        for (const sd of [-1, 1]) {
          e7legs(bx + sd * 90, y + 110, 1.0, t);
          e7bal('splitter', bx + sd * 90, y, 100, t);
        }
      } else if (k < 0) {
        e7legs(bx, y + r * 1.05, r / 95, t);
        e7bal(kind, bx, y, r, t, a);
      }
      if (kind === 'disco') {
        if (k > -1.0 && k < 0.4) {
          const uu = smooth(-1.0, -0.2, k);
          e7cursor(
            THREE.MathUtils.lerp(W + 60, bx + 20, uu),
            THREE.MathUtils.lerp(1800, y + 20, uu),
            k > -0.1 && k < 0.08
          );
        }
        e7star(bx, y, k, 1.2);
        if (k > 0)
          for (let j = 0; j < 40; j++) {
            const an = hash(j, 9) * 7,
              v = 300 + hash(j, 10) * 600;
            g.save();
            g.fillStyle = `hsl(${(j * 37) % 360},80%,62%)`;
            g.globalAlpha = Math.max(0, 1 - k / 2);
            g.fillRect(
              bx + Math.cos(an) * v * Math.min(k, 0.8),
              y + Math.sin(an) * v * Math.min(k, 0.8) + 300 * k * k,
              22,
              22
            );
            g.restore();
          }
      }
      if (bx > 200 && bx < 880 && k < 0) shown = [bx, label];
    });
    if (shown) e7label(shown[0], 900, shown[1], 1);
    pair(
      t,
      t < E7.last ? 'CARNIVAL PARADE:' : 'DISCO CLOSES',
      t < E7.last ? E7.parade + 0.05 : E7.last + 0.05,
      t < E7.last ? 'EVERY BALLOON IN COSTUME.' : 'THE PARADE.',
      t < E7.last ? E7.parade + 0.4 : E7.last + 0.35
    );
    pill(
      t < E7.card
        ? 'Personalities: jokes. Balloon kinds: real.'
        : 'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1830,
      spring(t < E7.card ? q - 0.8 : t - E7.card),
      t < E7.card ? '#ffffff' : '#ffd400',
      NAVY,
      38
    );
  }
  if (t > E7.home - 0.25 && t < E7.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - E7.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function e7sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  for (let i = 0; i < 6; i++) tone(1200, i * 0.1, 0.03, 0.04, 'square', 1200);
  tone(120, 0.85 - 1.2 + 1.2 - 0.35, 0.2, 0.2, 'sine', 50);
  tone(140, 0.5, 0.25, 0.2, 'sine', 50);
  for (
    let n = 0, at = E7.parade;
    at < E7.click;
    n++, at = E7.parade + n * 0.25
  ) {
    tone(n % 2 ? 98 : 73, at, 0.1, 0.09, 'sine', 50);
    if (n % 2) air(at, 0.05, 6000, 8000, 0.04, 0.3);
    if (n % 4 === 0) pluck([523, 659, 784, 659][(n / 4) % 4], at, 0.05);
  }
  tone(1800, E7.click - 0.03, 0.02, 0.2, 'square', 900);
  play(E7.click, 0.95);
  for (const [f, d] of [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
  ])
    pluck(f, E7.click + 0.3 + d, 0.07);
}
const FILM = { shot: e7shot, words: e7words, sound: e7sound };
