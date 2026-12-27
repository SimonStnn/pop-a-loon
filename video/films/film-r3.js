/* Film R3: Four flatmates, one balloon (splitter: 1 -> 2 -> 4, same size). LENGTH: 12 */
const R3 = {
  split1: 3.4,
  split2: 6.0,
  pops: 8.4,
  card: 9.6,
  home: 10.6,
  end: 12,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function r3u(t) {
  return t >= R3.home ? t - R3.end : t;
}
function r3shot(t) {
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
const LIME = '#96e600',
  LIMED = '#5f9a00';
const R3P = [
  { x: 140, y: 1180, s: 0.95, c: '#4a7ac8', sh: [230, 1260] },
  { x: 940, y: 1180, s: 0.95, c: '#ff7f86', sh: [850, 1260] },
  { x: 330, y: 930, s: 0.8, c: '#ffd400', sh: [400, 1010] },
  { x: 750, y: 930, s: 0.8, c: '#21b8a6', sh: [680, 1010] },
];
function r3kitchen() {
  g.save();
  g.fillStyle = '#fbe3c4';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++) {
      g.fillRect(40 + i * 180, 640 + j * 90, 160, 76);
    }
  g.fillStyle = '#e6c9a0';
  g.fillRect(0, 900, W, 40);
  g.restore();
}
function r3head(p, mood, bob) {
  g.save();
  g.translate(p.x, p.y + bob);
  g.scale(p.s, p.s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = p.c;
  g.beginPath();
  g.ellipse(0, 150, 110, 150, 0, Math.PI, 0);
  g.lineTo(110, 300);
  g.lineTo(-110, 300);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 74, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#4a3020';
  g.beginPath();
  g.arc(0, -28, 76, Math.PI * 1.05, Math.PI * 1.95);
  g.fill();
  g.fillStyle = NAVY;
  if (mood === 'grr') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 46, -36);
      g.lineTo(sd * 12, -22);
      g.stroke();
      g.beginPath();
      g.arc(sd * 28, -8, 8, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.moveTo(-26, 34);
    for (let i = 1; i <= 4; i++) g.lineTo(-26 + i * 13, 34 + (i % 2 ? -8 : 0));
    g.stroke();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 28, -12, 9, Math.PI, 0);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 16, 30, 0.1, Math.PI - 0.1);
    g.fill();
  }
  g.restore();
}
function r3arm(p, hx, hy, part) {
  g.save();
  if (part !== 'hand') {
    g.lineCap = 'round';
    g.strokeStyle = NAVY;
    g.lineWidth = 40;
    g.beginPath();
    g.moveTo(...p.sh);
    g.lineTo(hx, hy);
    g.stroke();
    g.strokeStyle = p.c;
    g.lineWidth = 24;
    g.stroke();
  }
  if (part !== 'arm') {
    g.fillStyle = '#ffcfa3';
    g.strokeStyle = NAVY;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(hx, hy, 30, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function r3bal(x, y, r, a = 1) {
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-8, r * 1.15 + 30, 3, r * 1.15 + 60);
  g.stroke();
  g.fillStyle = LIME;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = LIMED;
  g.beginPath();
  g.ellipse(r * 0.3, r * 0.3, r * 0.5, r * 0.6, 0, 0, 7);
  g.globalAlpha = a * 0.35;
  g.fill();
  g.globalAlpha = a;
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.18, r * 0.28, -0.5, 0, 7);
  g.fill();
  g.restore();
}
function r3star(x, y, k, s = 1) {
  if (k < 0 || k > 0.16) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  star(x, y, 120 * e * s, 70 * e * s, 11, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 75 * e * s, 45 * e * s, 9, 0.4);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function r3cursor(x, y, press) {
  g.save();
  g.translate(x, y);
  const sc = press ? 0.8 : 1;
  g.scale(1.1 * sc, 1.1 * sc);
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
// Screen: laptop centred at (540, 1640) with scale 1.35; screen spans x 175..905, y 1165..1602.
const SX = 540,
  SY = 1400,
  SP = [[0], [-160, 160], [-270, -90, 90, 270]];
function r3pos(u) {
  // balloons: [x, y, alive-from-pop k] for the current moment
  const fl = (i) => Math.sin(u * 2.2 + i * 1.7) * 10;
  if (u < R3.split1) return [[SX + fl(0), SY]];
  if (u < R3.split2) {
    const q = spring(u - R3.split1 - 0.05);
    return SP[1].map((dx, i) => [
      SX + dx * q + fl(i),
      SY - 20 * Math.sin(q * Math.PI),
    ]);
  }
  const q = spring(u - R3.split2 - 0.05);
  return SP[2].map((dx, i) => {
    const from = SP[1][i < 2 ? 0 : 1];
    return [
      SX + from + (dx - from) * q + fl(i),
      SY - 20 * Math.sin(Math.min(1, q) * Math.PI),
    ];
  });
}
function r3screen(u, t) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c8d0dc';
  g.beginPath();
  g.roundRect(135, 1130, 810, 510, 28);
  g.fill();
  g.stroke();
  g.fillStyle = '#d6ecff';
  g.beginPath();
  g.roundRect(170, 1165, 740, 440, 12);
  g.fill();
  g.fillStyle = '#aab4c4';
  g.beginPath();
  g.moveTo(80, 1640);
  g.lineTo(1000, 1640);
  g.lineTo(950, 1700);
  g.lineTo(130, 1700);
  g.closePath();
  g.fill();
  g.stroke();
  g.save();
  g.beginPath();
  g.rect(170, 1165, 740, 440);
  g.clip();
  const P = r3pos(u),
    r = 62;
  P.forEach(([x, y], i) => {
    const k = u - (R3.pops + i * 0.22);
    if (k < 0) r3bal(x, y, r);
    r3star(x, y, k);
  });
  const k1 = u - R3.split1;
  r3star(SX, SY, k1 + 0.0, 0.8);
  const k2 = u - R3.split2;
  if (k2 > -0.2) for (const dx of SP[1]) r3star(SX + dx, SY, k2, 0.7);
  let cx = SX + 40 + Math.sin(u * 13) * 90 + Math.sin(u * 7) * 60,
    cy = SY + 60 + Math.cos(u * 11) * 70,
    press = false;
  if (u > R3.split1 - 0.5 && u < R3.split1 + 0.1) {
    cx = SX + 10;
    cy = SY + 10;
    press = u > R3.split1 - 0.1;
  }
  if (u > R3.split1 + 0.1 && u < R3.split2 + 0.1) {
    const a = smooth(R3.split2 - 1.3, R3.split2 - 0.9, u),
      b = smooth(R3.split2 - 0.6, R3.split2 - 0.2, u);
    cx = SX - 150 + a * 0 + b * 320;
    cy = SY + 10;
    press =
      (u > R3.split2 - 0.95 && u < R3.split2 - 0.8) || u > R3.split2 - 0.1;
  }
  if (u >= R3.split2 + 0.1) {
    const i = Math.min(3, Math.max(0, Math.floor((u - R3.pops + 0.3) / 0.22)));
    cx = (P[i] || P[0])[0] + 10;
    cy = SY + 10;
    press = u > R3.pops - 0.1;
  }
  if (u < R3.card) r3cursor(cx, cy, press);
  g.restore();
  g.restore();
}
function r3words(t) {
  const u = r3u(t),
    fight = u < R3.pops + 0.6;
  r3kitchen();
  R3P.forEach((p, i) =>
    r3head(
      p,
      fight ? 'grr' : 'happy',
      fight ? Math.sin(u * 14 + i) * 8 : -Math.abs(Math.sin(u * 8 + i)) * 24
    )
  );
  const arms = (part) =>
    R3P.forEach((p, i) => {
      const j = fight ? Math.sin(u * 15 + i * 2) * 40 : 0,
        home = [
          [380, 1690],
          [700, 1690],
          [470, 1680],
          [610, 1680],
        ][i];
      if (fight)
        r3arm(p, home[0] + j, home[1] + Math.cos(u * 13 + i) * 12, part);
      else
        r3arm(
          p,
          p.x + (i % 2 ? 60 : -60),
          p.y - 160 + Math.sin(u * 8 + i) * 20,
          part
        );
    });
  if (fight) {
    arms('arm');
    r3screen(u, t);
    arms('hand');
  } else {
    r3screen(u, t);
    arms();
  }
  if (u < R3.split1) pair(t, 'ONE BALLOON.', -1, 'FOUR FLATMATES.', -1);
  else if (u < R3.split2)
    pair(
      t,
      'BUT IT WAS A SPLITTER:',
      R3.split1 + 0.05,
      'ONE BECAME TWO.',
      R3.split1 + 0.4
    );
  else if (u < R3.pops)
    pair(t, 'THEN TWO', R3.split2 + 0.05, 'BECAME FOUR.', R3.split2 + 0.35);
  else pair(t, 'ONE EACH.', R3.pops + 0.05, 'NO FIGHT.', R3.pops + 0.9);
  if (t >= R3.card && t < R3.home + 0.3)
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1820,
      spring(t - R3.card),
      '#ffd400',
      NAVY,
      38
    );
  if (t > R3.home - 0.25 && t < R3.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - R3.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function r3sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  const scuffle = (from, to) => {
    for (let at = from; at < to; at += 0.18)
      air(at, 0.12, 900 + hash(at * 10, 1) * 900, 600, 0.04, 1);
  };
  const click = (at) => tone(1800, at - 0.03, 0.02, 0.18, 'square', 900);
  scuffle(0, R3.split1 - 0.5);
  click(R3.split1);
  play(R3.split1, 0.5, 1.3);
  pluck(523, R3.split1 + 0.05, 0.08);
  pluck(784, R3.split1 + 0.15, 0.08);
  scuffle(R3.split1 + 0.6, R3.split2 - 1.2);
  click(R3.split2 - 0.87);
  click(R3.split2);
  play(R3.split2, 0.5, 1.4);
  pluck(659, R3.split2 + 0.05, 0.08);
  pluck(1047, R3.split2 + 0.15, 0.08);
  scuffle(R3.split2 + 0.6, R3.pops - 0.4);
  for (let i = 0; i < 4; i++) {
    click(R3.pops + i * 0.22);
    play(R3.pops + i * 0.22, 0.9, 1 + i * 0.08);
  }
  for (const [f, d] of [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
  ])
    pluck(f, R3.pops + 1.0 + d, 0.07);
}
const FILM = { shot: r3shot, words: r3words, sound: r3sound };
