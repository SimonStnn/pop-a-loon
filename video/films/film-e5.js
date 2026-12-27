/* Film E5: The "saddest day of the year" was a press release (Blue Monday, 18 January 2027). LENGTH: 18.6 */
const E5 = {
  rew: 2.2,
  office: 2.8,
  why: 6.6,
  wipe: 10.2,
  code: 12.4,
  sky: 14.6,
  click: 15.8,
  card: 16.8,
  home: 17.4,
  end: 18.6,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let popPx = [W / 2, H / 2];
function e5u(t) {
  return t >= E5.home ? t - E5.end : t;
}
function e5shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - E5.click,
    live = t >= E5.sky && t < E5.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (E5.click - t) * 0.2
        : t - E5.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(E5.sky, E5.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  popPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
const FORM = ['[W + (D - d)] × T²', '─────────────', 'M × Na'];
function e5room(t) {
  g.save();
  g.fillStyle = '#f3e3c4';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#e6d0a8';
  for (let i = 0; i < 12; i++) g.fillRect(i * 96, 0, 46, H);
  g.fillStyle = '#b98a5a';
  g.fillRect(0, 1560, W, 360);
  g.restore();
}
function board(t, wipe) {
  g.save();
  g.translate(W / 2, 1090);
  g.lineJoin = 'round';
  g.fillStyle = '#8a5a36';
  g.beginPath();
  g.roundRect(-470, -330, 940, 660, 26);
  g.fill();
  g.fillStyle = '#2f5a48';
  g.beginPath();
  g.roundRect(-440, -300, 880, 600, 16);
  g.fill();
  g.save();
  g.beginPath();
  g.rect(-440 + wipe * 880, -300, 880, 600);
  g.clip();
  g.fillStyle = '#f4f4ec';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '68px "Fredoka"';
  FORM.forEach((s, i) =>
    g.fillText(s, 0, -110 + i * 100 + Math.sin(t * 3 + i) * 3)
  );
  g.font = '40px "Fredoka"';
  g.fillText('= SADDEST DAY', 0, 220);
  g.restore();
  if (wipe > 0 && wipe < 1) {
    const x = -440 + wipe * 880;
    g.fillStyle = '#ffd400';
    g.strokeStyle = NAVY;
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(x - 60, -90 + Math.sin(t * 20) * 40, 120, 180, 22);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function stamp(t, at, text, y, rot, col) {
  const k = t - at;
  if (k < 0) return;
  const s =
    k < 0.12
      ? 3 - 2 * (k / 0.12)
      : 1 + Math.exp(-k * 12) * Math.sin(k * 40) * 0.05;
  g.save();
  g.translate(W / 2, y);
  g.rotate(rot);
  g.scale(s, s);
  g.globalAlpha = Math.min(1, k / 0.06);
  g.lineJoin = 'round';
  g.strokeStyle = col;
  g.lineWidth = 14;
  g.beginPath();
  g.roundRect(-400, -80, 800, 160, 20);
  g.stroke();
  g.fillStyle = col;
  g.font = '84px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 6);
  g.restore();
}
function printer(t, t0) {
  g.save();
  g.translate(W / 2, 1300);
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  for (let i = 0; i < 6; i++) {
    const q = t - t0 - i * 0.45;
    if (q < 0) continue;
    const y = -60 - Math.min(1, q * 2.2) * 330 - Math.max(0, q - 0.5) * 120,
      x = (i % 2 ? 1 : -1) * Math.max(0, q - 0.45) * 380,
      r = Math.max(0, q - 0.45) * (i % 2 ? 0.9 : -0.9);
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.rect(-150, -100, 300, 200);
    g.fill();
    g.stroke();
    g.fillStyle = NAVY;
    g.font = '30px "Lilita One"';
    g.textAlign = 'center';
    g.fillText('PRESS RELEASE', 0, -50);
    g.font = '28px "Fredoka"';
    g.fillText('[W+(D-d)]×T²', 0, 10);
    g.fillText('─────── = ☹', 0, 50);
    g.restore();
  }
  g.fillStyle = '#d8dde8';
  g.beginPath();
  g.roundRect(-260, -80, 520, 220, 26);
  g.fill();
  g.stroke();
  g.fillStyle = '#3a4472';
  g.beginPath();
  g.roundRect(-190, -90, 380, 26, 10);
  g.fill();
  g.restore();
}
function plane(t, a) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  const x = ((t * 420) % (W + 400)) - 200,
    y = 820 + Math.sin(t * 2) * 20;
  g.translate(x, y);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-110, 0);
  g.lineTo(110, -10);
  g.lineTo(130, 10);
  g.lineTo(-100, 20);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-10, 0);
  g.lineTo(-60, 70);
  g.lineTo(10, 70);
  g.lineTo(40, 5);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function papers(t, t0) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const q = t - t0 - i * 0.22;
    if (q < 0) continue;
    const k = Math.min(1, spring(q)),
      x = 140 + hash(i, 21) * 800,
      y = 760 + hash(i, 22) * 820,
      r = (hash(i, 23) - 0.5) * 0.6;
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(k, k);
    g.lineJoin = 'round';
    g.fillStyle = '#ffffff';
    g.strokeStyle = NAVY;
    g.lineWidth = 8;
    g.beginPath();
    g.rect(-170, -110, 340, 220);
    g.fill();
    g.stroke();
    g.fillStyle = '#2f6fd0';
    g.font = '50px "Lilita One"';
    g.textAlign = 'center';
    g.fillText('BLUE MONDAY!', 0, -30);
    g.fillStyle = '#c4ccd8';
    for (let l = 0; l < 3; l++) g.fillRect(-140, 10 + l * 30, 280 - l * 60, 14);
    g.restore();
  }
}
const CODE = [
  ['default.ts', '0.65'],
  ['confetti.ts', '0.1'],
  ['ghost.ts', '0.1'],
  ['splitter.ts', '0.1'],
  ['gold.ts', '0.05'],
  ['disco.ts', '0.01'],
];
function code(t, t0) {
  g.save();
  g.translate(W / 2, 1150);
  g.lineJoin = 'round';
  g.fillStyle = '#1e2238';
  g.strokeStyle = '#ffffff';
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(-460, -360, 920, 720, 28);
  g.fill();
  g.stroke();
  for (const [i, c] of ['#ff5059', '#ffd400', '#21b8a6'].entries()) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(-410 + i * 44, -318, 13, 0, 7);
    g.fill();
  }
  g.font = '42px "Fredoka"';
  g.textBaseline = 'middle';
  CODE.forEach(([f, v], i) => {
    const q = t - t0 - 0.2 - i * 0.18;
    if (q < 0) return;
    const y = -230 + i * 92,
      hot = i === 5 && t > t0 + 1.6;
    if (hot) {
      g.fillStyle = 'rgba(255,212,0,.25)';
      g.fillRect(-440, y - 40, 880, 80);
    }
    g.fillStyle = '#9fb3d8';
    g.textAlign = 'left';
    g.fillText(f, -410, y);
    g.fillStyle = '#ffffff';
    g.fillText('spawn_chance =', -110, y);
    g.fillStyle = hot ? '#ffd400' : '#7dffb0';
    g.textAlign = 'right';
    g.fillText(v, 410, y);
  });
  g.restore();
}
function cursor2d(x, y, press) {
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
function e5words(t) {
  const u = e5u(t);
  if (u < E5.rew) {
    e5room(t);
    board(t, 0);
    stamp(
      t,
      u < -1 ? 99 : u < 0 ? -1.2 : -1,
      'SADDEST DAY?',
      900,
      -0.08,
      '#d43a3a'
    );
    stamp(
      t,
      t >= E5.home ? E5.end - 0.7 : 0.6,
      'PRESS RELEASE',
      1300,
      0.06,
      '#2f6fd0'
    );
    pair(t, 'THE "SADDEST DAY OF THE YEAR"', -1, 'WAS A PRESS RELEASE.', -1);
  } else if (u < E5.office) {
    e5room(t);
    board(t, 0);
    const k = (u - E5.rew) / (E5.office - E5.rew);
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
  } else if (u < E5.why) {
    e5room(t);
    plane(t, 1);
    printer(t, E5.office + 0.8);
    pair(
      t,
      '2005: A UK TRAVEL COMPANY',
      E5.office + 0.05,
      'WANTED JANUARY BOOKINGS.',
      E5.office + 0.45
    );
  } else if (u < E5.wipe) {
    e5room(t);
    papers(t, E5.why + 0.2);
    pair(t, 'SO ITS PR LAUNCHED', E5.why + 0.05, 'A "FORMULA".', E5.why + 0.45);
    pill(
      'Not science: never peer-reviewed',
      1800,
      spring(u - E5.why - 1.8),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < E5.code) {
    e5room(t);
    board(t, smooth(E5.wipe + 0.3, E5.wipe + 1.6, u));
    pair(t, 'WANT NUMBERS', E5.wipe + 0.05, 'YOU CAN CHECK?', E5.wipe + 0.45);
  } else if (u < E5.sky) {
    e5room(t);
    code(t, E5.code);
    pair(
      t,
      'OUR CODE IS OPEN.',
      E5.code + 0.05,
      'CHECK IT YOURSELF.',
      E5.code + 0.45
    );
    pill(
      'In the live game the server picks the balloon',
      1800,
      spring(u - E5.code - 1.2),
      '#ffffff',
      NAVY,
      38
    );
  } else {
    const k = t - E5.click;
    pair(
      t,
      k < 0 ? 'NO SECRET FORMULA.' : 'JUST A POP.',
      k < 0 ? E5.sky + 0.1 : E5.click + 0.05,
      k < 0 ? 'JUST BALLOONS.' : 'ON A MONDAY.',
      k < 0 ? E5.sky + 0.4 : E5.click + 0.3
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = popPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = popPx;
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
      'Pop-a-loon · free and open source, Chrome + Firefox',
      1780,
      spring(t - E5.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > E5.home - 0.25 && t < E5.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - E5.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function e5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const thump = (at) => {
    tone(110, at, 0.2, 0.3, 'sine', 55);
    air(at, 0.15, 1200, 300, 0.15, 0.8);
  };
  thump(0.0);
  thump(0.6);
  air(E5.rew, E5.office - E5.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, E5.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(E5.office + 0.2, 2, 300, 600, 0.05, 1.4);
  for (let i = 0; i < 6; i++) {
    tone(300, E5.office + 0.8 + i * 0.45, 0.2, 0.05, 'square', 200);
    air(E5.office + 0.85 + i * 0.45, 0.2, 3000, 1500, 0.05, 1);
  }
  for (let i = 0; i < 9; i++)
    air(E5.why + 0.2 + i * 0.22, 0.12, 2500, 900, 0.07, 1);
  air(E5.wipe + 0.3, 1.3, 1800, 1200, 0.09, 0.6);
  for (let i = 0; i < 6; i++)
    tone(1400, E5.code + 0.2 + i * 0.18, 0.03, 0.04, 'square', 1400);
  [523, 659, 784].forEach((f, i) => pluck(f, E5.code + 1.6 + i * 0.08, 0.08));
  air(E5.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, E5.click - 0.03, 0.02, 0.2, 'square', 900);
  play(E5.click, 0.95);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, E5.click + 0.4 + i * 0.1, 0.09)
  );
  thump(E5.end - 0.7);
}
const FILM = { shot: e5shot, words: e5words, sound: e5sound };
