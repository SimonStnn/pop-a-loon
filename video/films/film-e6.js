/* Film E6: The last exam, and nobody cheered. LENGTH: 17.2 */
const E6 = {
  rew: 2.2,
  door: 2.8,
  chat: 5.6,
  stairs: 8.4,
  pop: 11.0,
  friends: 12.4,
  card: 15.0,
  home: 15.8,
  end: 17.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function e6u(t) {
  return t >= E6.home ? t - E6.end : t;
}
function e6shot(t) {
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
const E6C = ['#ff5059', '#ffd400', '#21b8a6', '#7f6bd0', '#ff9a3c', '#4a7ac8'];
function e6hall(doors = 0) {
  g.save();
  g.fillStyle = '#e4e8ef';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#c9ced8';
  g.fillRect(0, 1500, W, 420);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 1500);
  g.lineTo(W, 1500);
  g.stroke();
  for (let i = 0; i < 3; i++) {
    const x = 60 + i * 360;
    g.fillStyle = '#a8764a';
    g.fillRect(x, 820, 240, 680);
    g.strokeRect(x, 820, 240, 680);
    g.fillStyle = '#ffffff';
    g.fillRect(x + 60, 880, 120, 90);
    g.strokeRect(x + 60, 880, 120, 90);
    g.fillStyle = NAVY;
    g.beginPath();
    g.arc(x + 200, 1180, 12, 0, 7);
    g.fill();
    g.font = '34px "Lilita One"';
    g.textAlign = 'center';
    g.fillText(`EXAM ${['A', 'B', 'C'][i]}`, x + 120, 800);
    g.textAlign = 'left';
  }
  g.restore();
}
function e6kid(x, y, s, shirt, face, arms, phones) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = shirt;
  g.beginPath();
  g.ellipse(0, 150, 105, 160, 0, Math.PI, 0);
  g.lineTo(105, 320);
  g.lineTo(-105, 320);
  g.closePath();
  g.fill();
  g.stroke();
  if (arms)
    for (const sd of [-1, 1]) {
      const hx = sd * (120 + arms * 30),
        hy = 40 - arms * 170;
      g.beginPath();
      g.moveTo(sd * 80, 70);
      g.lineTo(hx, hy);
      g.lineWidth = 32;
      g.stroke();
      g.strokeStyle = shirt;
      g.lineWidth = 18;
      g.stroke();
      g.strokeStyle = NAVY;
      g.lineWidth = 9;
      g.fillStyle = '#ffcfa3';
      g.beginPath();
      g.arc(hx, hy, 24, 0, 7);
      g.fill();
      g.stroke();
    }
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 74, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#4a3020';
  g.beginPath();
  g.arc(0, -28, 76, Math.PI * 1.05, Math.PI * 1.95);
  g.fill();
  if (phones) {
    g.lineWidth = 10;
    g.beginPath();
    g.arc(0, -30, 90, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    for (const sd of [-1, 1]) {
      g.fillStyle = '#ffd400';
      g.lineWidth = 8;
      g.beginPath();
      g.roundRect(sd * 90 - 18, -40, 36, 64, 14);
      g.fill();
      g.stroke();
    }
  }
  g.fillStyle = NAVY;
  g.lineWidth = 8;
  if (face === 'sad') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -8, 8, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 42, 22, Math.PI + 0.3, -0.3);
    g.stroke();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -12, 9, Math.PI, 0);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 16, 28, 0.1, Math.PI - 0.1);
    g.fill();
  }
  g.restore();
}
function e6popper(x, y, k) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.6);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.moveTo(-30, 60);
  g.lineTo(30, 60);
  g.lineTo(14, -60);
  g.lineTo(-14, -60);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#ffd400';
  for (let i = 0; i < 3; i++) g.fillRect(-20 + i * 14, -10 + i * 18, 10, 10);
  g.restore();
  if (k > 0) {
    g.save();
    g.fillStyle = '#ffd400';
    g.strokeStyle = NAVY;
    g.lineWidth = 4;
    const sx = x + 70 + k * 60,
      sy = y - 120 + k * k * 260;
    g.translate(sx, sy);
    g.rotate(k * 4);
    g.fillRect(-10, -26, 20, 52);
    g.strokeRect(-10, -26, 20, 52);
    g.restore();
    g.save();
    g.globalAlpha = Math.max(0, 1 - k * 2);
    g.fillStyle = '#c0c6d0';
    g.beginPath();
    g.arc(x + 60, y - 90, 30 + k * 60, 0, 7);
    g.fill();
    g.restore();
    g.save();
    g.globalAlpha = Math.max(0, 1 - k);
    g.fillStyle = NAVY;
    g.font = '64px "Lilita One"';
    g.fillText('pfft.', x + 110, y - 160);
    g.restore();
  }
}
function e6phone(n) {
  g.save();
  g.translate(540, 1200);
  g.lineJoin = 'round';
  g.fillStyle = '#1f2547';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  g.roundRect(-300, -520, 600, 1040, 60);
  g.fill();
  g.stroke();
  g.fillStyle = '#f4f6fb';
  g.beginPath();
  g.roundRect(-270, -470, 540, 940, 30);
  g.fill();
  g.fillStyle = NAVY;
  g.font = '44px "Lilita One"';
  g.fillText('flat chat', -230, -400);
  const msgs = [
    ['me', 'LAST ONE DONE!', '#21b8a6'],
    ['Ana', 'still in exam', '#ffffff'],
    ['Tom', 'still in exam', '#ffffff'],
    ['Lies', 'still in exam 😩', '#ffffff'],
  ];
  msgs.slice(0, n).forEach(([who, txt, bg], i) => {
    const me = who === 'me',
      y = -330 + i * 190;
    g.fillStyle = bg;
    g.strokeStyle = NAVY;
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(me ? -110 : -240, y, me ? 350 : 300, 120, 26);
    g.fill();
    g.stroke();
    g.fillStyle = me ? '#ffffff' : NAVY;
    g.font = '28px "Fredoka"';
    if (!me) g.fillText(who, -220, y + 38);
    g.font = '36px "Lilita One"';
    g.fillText(txt, me ? -85 : -220, y + (me ? 72 : 88));
  });
  g.restore();
}
function e6laptop(x, y, s, screen) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c8d0dc';
  g.beginPath();
  g.roundRect(-300, -380, 600, 380, 22);
  g.fill();
  g.stroke();
  g.fillStyle = '#d6ecff';
  g.beginPath();
  g.roundRect(-270, -352, 540, 324, 10);
  g.fill();
  g.save();
  g.beginPath();
  g.rect(-270, -352, 540, 324);
  g.clip();
  screen();
  g.restore();
  g.fillStyle = '#aab4c4';
  g.beginPath();
  g.moveTo(-340, 0);
  g.lineTo(340, 0);
  g.lineTo(300, 34);
  g.lineTo(-300, 34);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function e6cballoon(x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 7;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-8, r * 1.15 + 40, 3, r * 1.15 + 80);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.save();
  g.clip();
  for (let i = 0; i < 16; i++) {
    g.fillStyle = E6C[i % 6];
    g.fillRect(
      (hash(i, 61) - 0.5) * 2 * r,
      (hash(i, 62) - 0.5) * 2.2 * r,
      10,
      20
    );
  }
  g.restore();
  g.restore();
}
function e6confetti(x, y, k, n = 120) {
  if (k < 0 || k > 4) return;
  for (let i = 0; i < n; i++) {
    const an = -Math.PI / 2 + (hash(i, 51) - 0.5) * 2.8,
      v = 800 + hash(i, 52) * 1100,
      px =
        x + Math.cos(an) * v * Math.min(k, 0.9) + Math.sin(k * 3 + i) * 30 * k,
      py = y + Math.sin(an) * v * Math.min(k, 0.9) + 260 * k * k;
    g.save();
    g.translate(px, py);
    g.rotate(k * 8 * (hash(i, 53) - 0.5));
    g.fillStyle = E6C[i % 6];
    g.globalAlpha = Math.max(0, 1 - k / 4);
    g.fillRect(-10, -20, 20, 40);
    g.restore();
  }
}
function e6cursor(x, y, press) {
  g.save();
  g.translate(x, y);
  const sc = press ? 0.8 : 1;
  g.scale(1.3 * sc, 1.3 * sc);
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
function e6words(t) {
  const u = e6u(t);
  if (u < E6.rew) {
    e6hall();
    e6kid(540, 1200, 1.15, '#7f6bd0', 'sad', 0, true);
    e6popper(700, 1180, u + 0.35);
    pair(t, 'SHE FINISHED HER LAST EXAM.', -1, 'NOBODY CHEERED.', -1);
  } else if (u < E6.door) {
    e6hall();
    e6kid(540, 1200, 1.15, '#7f6bd0', 'sad', 0, true);
    const k = (u - E6.rew) / (E6.door - E6.rew);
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
  } else if (u < E6.chat) {
    e6hall();
    const q = smooth(E6.door + 0.2, E6.door + 1.2, u);
    e6kid(
      180 + q * 360,
      1200 - Math.abs(Math.sin(u * 9)) * 30 * q,
      1.15,
      '#7f6bd0',
      'happy',
      q,
      true
    );
    pair(
      t,
      'LAST EXAM: DONE.',
      E6.door + 0.05,
      'SHE WANTED CONFETTI.',
      E6.door + 0.45
    );
  } else if (u < E6.stairs) {
    g.save();
    g.fillStyle = '#e4e8ef';
    g.fillRect(0, 0, W, H);
    g.restore();
    e6phone(1 + Math.min(3, Math.floor((u - E6.chat - 0.2) / 0.55)));
    pair(t, 'HER FRIENDS?', E6.chat + 0.05, 'STILL IN EXAMS.', E6.chat + 0.6);
  } else if (u < E6.friends) {
    e6hall();
    g.save();
    g.fillStyle = '#b8bec9';
    for (let i = 0; i < 4; i++) g.fillRect(0, 1500 + i * 105, W, 52);
    g.restore();
    const k = u - E6.pop;
    e6kid(
      540,
      1180,
      1.0,
      '#7f6bd0',
      k > 0 ? 'happy' : 'sad',
      k > 0 ? 1 : 0,
      true
    );
    e6laptop(540, 1700, 0.9, () => {
      if (k < 0) {
        e6cballoon(
          60 + Math.sin(u * 2) * 10,
          -180 + 160 * (1 - smooth(E6.stairs + 0.3, E6.stairs + 1.4, u)),
          62
        );
      }
    });
    if (k > -1.0 && k < 0.4) {
      const uu = smooth(-1.0, -0.2, k);
      e6cursor(
        THREE.MathUtils.lerp(W + 60, 600, uu),
        THREE.MathUtils.lerp(1800, 1550, uu),
        k > -0.1 && k < 0.08
      );
    }
    e6confetti(594, 1530, k);
    pair(
      t,
      k < 0 ? 'SO SHE OPENED' : 'CONFETTI.',
      k < 0 ? E6.stairs + 0.05 : E6.pop + 0.05,
      k < 0 ? 'HER LAPTOP...' : 'FINALLY.',
      k < 0 ? E6.stairs + 0.5 : E6.pop + 0.35
    );
  } else {
    e6hall();
    const k = u - E6.pop,
      live = t < E6.home;
    [
      [200, '#ff7f86', 0.3],
      [880, '#21b8a6', 0.9],
      [540, '#ffd400', 1.5],
    ].forEach(([x, c, d], i) => {
      const a = smooth(E6.friends + d, E6.friends + d + 0.4, u);
      if (a > 0)
        e6kid(
          x,
          1240 - Math.abs(Math.sin(u * 9 + i)) * 30,
          0.85 * a + 0.01,
          c,
          'happy',
          0.6 + 0.4 * Math.sin(u * 9 + i),
          false
        );
    });
    e6kid(
      540,
      1300 - Math.abs(Math.sin(u * 9)) * 40,
      1.0,
      '#7f6bd0',
      'happy',
      0.6 + 0.4 * Math.sin(u * 9),
      true
    );
    e6confetti(540, 900, k - 0.3, 140);
    e6confetti(300, 1000, u - E6.friends - 1.0, 80);
    e6confetti(800, 1000, u - E6.friends - 1.6, 80);
    pair(
      t,
      'THEN THE OTHERS CAME OUT.',
      E6.friends + 0.05,
      "NOW IT'S A PARTY.",
      E6.friends + 1.2
    );
    if (t >= E6.card)
      pill(
        'Pop-a-loon · free for Chrome + Firefox, on your laptop',
        1820,
        spring(t - E6.card),
        '#ffd400',
        NAVY,
        38
      );
  }
  if (t > E6.home - 0.25 && t < E6.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - E6.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function e6sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  air(0.35, 0.35, 900, 300, 0.12, 1);
  tone(220, 0.5, 0.4, 0.06, 'triangle', 140);
  air(E6.rew, E6.door - E6.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, E6.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  pluck(523, E6.door + 0.3, 0.07);
  pluck(659, E6.door + 0.45, 0.07);
  pluck(784, E6.door + 0.6, 0.07);
  for (let i = 0; i < 4; i++) {
    tone(1320, E6.chat + 0.2 + i * 0.55, 0.06, 0.06, 'sine');
    tone(990, E6.chat + 0.28 + i * 0.55, 0.06, 0.05, 'sine');
  }
  tone(1800, E6.pop - 0.03, 0.02, 0.2, 'square', 900);
  play(E6.pop, 0.95);
  for (let i = 0; i < 20; i++)
    air(E6.pop + 0.05 + i * 0.05, 0.05, 3000 + i * 100, 5000, 0.02, 0.5);
  play(E6.friends + 1.0, 0.45, 1.2);
  play(E6.friends + 1.6, 0.45, 1.1);
  for (const [f, d] of [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
  ])
    pluck(f, E6.friends + 1.2 + d, 0.07);
}
const FILM = { shot: e6shot, words: e6words, sound: e6sound };
