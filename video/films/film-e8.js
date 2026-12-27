/* Film E8: Pop one, get two (splitter: 1 -> 2 -> 4, then plain pops; maxSplits = 2). LENGTH: 12 */
const E8 = { s2: 3.0, s3: 6.0, card: 9.2, home: 10.6, end: 12 };
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function e8u(t) {
  return t >= E8.home ? t - E8.end : t;
}
function e8shot(t) {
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
const E8X = [[540], [330, 750], [210, 430, 650, 870]],
  E8Y = 1180;
const E8CL = [
  [0],
  [E8.s2 + 0.6, E8.s2 + 1.1],
  [E8.s3 + 0.6, E8.s3 + 0.95, E8.s3 + 1.3, E8.s3 + 1.65],
];
function e8bal(x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-10, r * 1.15 + 60, 4, r * 1.15 + 130);
  g.stroke();
  g.fillStyle = '#96e600';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(90,150,0,.35)';
  g.beginPath();
  g.ellipse(r * 0.3, r * 0.3, r * 0.5, r * 0.6, 0, 0, 7);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.18, r * 0.28, -0.5, 0, 7);
  g.fill();
  g.fillStyle = '#5f9a00';
  g.beginPath();
  g.moveTo(-r * 0.15, r * 1.1);
  g.lineTo(r * 0.15, r * 1.1);
  g.lineTo(0, r * 1.25);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function e8star(x, y, k, s = 1) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 280 * e * s, 160 * e * s, 13, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 175 * e * s, 100 * e * s, 11, 0.4);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function e8bits(x, y, k) {
  if (k < 0 || k > 1.2) return;
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * 7 + 0.3,
      v = 500;
    g.save();
    g.fillStyle = '#96e600';
    g.strokeStyle = NAVY;
    g.lineWidth = 4;
    g.globalAlpha = 1 - k / 1.2;
    g.translate(
      x + Math.cos(an) * v * Math.min(k, 0.5),
      y + Math.sin(an) * v * Math.min(k, 0.5) + 500 * k * k
    );
    g.rotate(k * 9 + i);
    g.beginPath();
    g.moveTo(-20, -12);
    g.lineTo(18, -16);
    g.lineTo(10, 14);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
}
function e8cursor(x, y, press) {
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
function e8words(t) {
  const u = e8u(t),
    bob = (i) => Math.sin(u * 2.4 + i * 1.3) * 14,
    R = [130, 110, 85];
  // level 0: one balloon until click at 0; level 1 spawns from its spot; level 2 from level-1 spots
  const parentX = (lv, i) => (lv === 1 ? E8X[0][0] : E8X[1][i < 2 ? 0 : 1]);
  for (let lv = 0; lv < 3; lv++)
    E8X[lv].forEach((x0, i) => {
      const born = lv === 0 ? -99 : E8CL[lv - 1][lv === 1 ? 0 : i < 2 ? 0 : 1],
        died = E8CL[lv][i],
        q = u - born;
      if (u < born || u >= died) {
        if (u >= died) {
          e8star(x0, E8Y + bob(i), u - died, lv === 2 ? 0.8 : 1);
          if (lv === 2) e8bits(x0, E8Y, u - died);
        }
        return;
      }
      const s = lv === 0 ? 1 : spring(q),
        x =
          lv === 0
            ? x0
            : parentX(lv, i) + (x0 - parentX(lv, i)) * Math.min(1.1, s),
        y =
          E8Y +
          bob(i) +
          (lv === 0 ? 0 : -60 * Math.sin(Math.min(1, s) * Math.PI));
      e8bal(x, y, R[lv] * Math.min(1, 0.4 + s * 0.6));
    });
  // cursor: visits each balloon just before its click
  const clicks = [
    [-0.0, 540],
    ...E8CL[1].map((c, i) => [c, E8X[1][i]]),
    ...E8CL[2].map((c, i) => [c, E8X[2][i]]),
  ];
  let cur = null;
  for (let j = 0; j < clicks.length; j++) {
    const [c, x] = clicks[j],
      prev = j ? clicks[j - 1] : [c - 1.2, W + 80];
    if (u > c - 0.55 && u <= c + 0.12) {
      const uu = smooth(c - 0.55, c - 0.12, u);
      cur = [
        THREE.MathUtils.lerp(prev[1] + 20, x + 20, uu),
        THREE.MathUtils.lerp(j ? E8Y + 30 : 1800, E8Y + 30, uu),
        u > c - 0.08,
      ];
      break;
    }
  }
  if (!cur && u < 0) {
    const uu = smooth(-1.4, -0.55, u);
    cur = [
      THREE.MathUtils.lerp(W + 80, 560, uu),
      THREE.MathUtils.lerp(1800, E8Y + 30, uu),
      false,
    ];
  }
  if (cur && t < E8.card) e8cursor(cur[0], cur[1], cur[2]);
  if (u < E8.s2) pair(t, 'POP ONE.', -1, 'GET TWO.', -1);
  else if (u < E8.s3)
    pair(t, 'POP TWO.', E8.s2 + 0.05, 'GET FOUR.', E8.s2 + 1.15);
  else
    pair(
      t,
      'POP FOUR.',
      E8.s3 + 0.05,
      "THAT'S IT. NO MORE SPLITS.",
      E8.s3 + 1.7
    );
  if (u >= E8.s3 + 1.9)
    pill(
      t < E8.card
        ? 'The splitter splits twice, then pops'
        : 'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1800,
      spring(t < E8.card ? u - E8.s3 - 1.9 : t - E8.card),
      t < E8.card ? '#ffffff' : '#ffd400',
      NAVY,
      40
    );
  if (t > E8.home - 0.25 && t < E8.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - E8.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function e8sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const click = (at) =>
    tone(1800, Math.max(0, at - 0.03), 0.02, 0.18, 'square', 900);
  click(0.02);
  play(0.0, 0.7, 1.1);
  pluck(523, 0.08, 0.08);
  pluck(784, 0.18, 0.08);
  E8CL[1].forEach((c, i) => {
    click(c);
    play(c, 0.7, 1.15 + i * 0.05);
    pluck(659 + i * 100, c + 0.08, 0.07);
  });
  E8CL[2].forEach((c, i) => {
    click(c);
    play(c, 0.9, 1.0 + i * 0.07);
  });
  for (const [f, d] of [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
  ])
    pluck(f, E8.s3 + 2.0 + d, 0.07);
}
const FILM = { shot: e8shot, words: e8words, sound: e8sound };
