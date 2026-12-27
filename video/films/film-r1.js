/* Film R1: The rarest balloon picks the presenter (staged joke; disco is the rarest kind). LENGTH: 16.2 */
const R1 = {
  rew: 2.2,
  room: 2.8,
  pick: 5.8,
  wait: 10.0,
  disco: 11.6,
  card: 14.0,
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
function r1u(t) {
  return t >= R1.home ? t - R1.end : t;
}
function r1shot(t) {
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
const R1P = [
  { x: 150, c: '#ff7f86', pick: 'RED', col: '#ff5059' },
  { x: 400, c: '#21b8a6', pick: 'FAST', col: '#ff9a3c' },
  { x: 670, c: '#ffd400', pick: 'GOLD', col: '#f2b51c' },
  { x: 930, c: '#4a7ac8', pick: 'DISCO', col: '#b07cff' },
];
function r1room() {
  g.save();
  g.fillStyle = '#dfe9f3';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#2f4a3a';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.fillRect(140, 640, 800, 300);
  g.strokeRect(140, 640, 800, 300);
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.font = '46px "Fredoka"';
  g.fillText('group project', 200, 720);
  g.fillText('presentation: ???', 200, 800);
  g.fillStyle = '#a8764a';
  g.fillRect(0, 1500, W, 420);
  g.fillStyle = '#8a5a36';
  g.fillRect(0, 1490, W, 22);
  g.restore();
}
function r1kid(p, y, mood, tilt = 0, point = 0) {
  g.save();
  g.translate(p.x, y);
  g.rotate(tilt);
  g.scale(0.82, 0.82);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = p.c;
  g.beginPath();
  g.ellipse(0, 150, 110, 160, 0, Math.PI, 0);
  g.lineTo(110, 320);
  g.lineTo(-110, 320);
  g.closePath();
  g.fill();
  g.stroke();
  if (point) {
    const hx = point * 190,
      hy = 40;
    g.beginPath();
    g.moveTo(point * 80, 80);
    g.lineTo(hx, hy);
    g.lineWidth = 32;
    g.stroke();
    g.strokeStyle = p.c;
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
  g.fillStyle = NAVY;
  g.lineWidth = 8;
  if (mood === 'shock') {
    for (const sd of [-1, 1]) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(sd * 26, -12, 18, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = NAVY;
      g.beginPath();
      g.arc(sd * 26, -12, 7, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.ellipse(0, 36, 16, 22, 0, 0, 7);
    g.fill();
  } else if (mood === 'smug') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 40, -12);
      g.lineTo(sd * 14, -12);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(-24, 30);
    g.quadraticCurveTo(10, 44, 30, 20);
    g.stroke();
  } else if (mood === 'laugh') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -12, 9, Math.PI, 0);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 16, 30, 0.1, Math.PI - 0.1);
    g.fill();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -12, 8, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.moveTo(-16, 32);
    g.lineTo(16, 32);
    g.stroke();
  }
  g.restore();
}
function r1disco(x, y, r, t) {
  g.save();
  g.translate(x, y);
  for (let i = 0; i < 10; i++) {
    const a = t * 0.8 + (i * Math.PI) / 5;
    g.fillStyle = `hsla(${(i * 36 + t * 120) % 360},90%,65%,.28)`;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, r * 4, a, a + 0.18);
    g.closePath();
    g.fill();
  }
  g.lineJoin = 'round';
  g.lineWidth = 7;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-8, r * 1.15 + 40, 3, r * 1.15 + 80);
  g.stroke();
  g.save();
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.clip();
  const s = r / 4;
  for (let i = -5; i <= 5; i++)
    for (let j = -6; j <= 6; j++) {
      g.fillStyle = `hsl(${(i * 40 + j * 25 + t * 200) % 360},80%,${55 + 20 * Math.sin(t * 6 + i + j)}%)`;
      g.fillRect(i * s + ((t * 30) % s), j * s, s - 3, s - 3);
    }
  g.restore();
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.stroke();
  g.restore();
}
function r1bal(x, y, r, col) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function r1card(p, y, k) {
  if (k <= 0) return;
  g.save();
  g.translate(p.x, y);
  g.scale(k, k);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 7;
  g.beginPath();
  g.roundRect(-110, -110, 220, 210, 22);
  g.fill();
  g.stroke();
  if (p.pick === 'DISCO') r1disco(0, -30, 42, 0.5);
  else r1bal(0, -30, 42, p.col);
  g.fillStyle = NAVY;
  g.font = '40px "Lilita One"';
  g.textAlign = 'center';
  g.fillText(p.pick, 0, 80);
  g.restore();
}
function r1laptop(screen) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c8d0dc';
  g.beginPath();
  g.roundRect(215, 1180, 650, 420, 26);
  g.fill();
  g.stroke();
  g.fillStyle = '#20264a';
  g.beginPath();
  g.roundRect(245, 1210, 590, 360, 10);
  g.fill();
  g.save();
  g.beginPath();
  g.rect(245, 1210, 590, 360);
  g.clip();
  screen();
  g.restore();
  g.fillStyle = '#aab4c4';
  g.beginPath();
  g.moveTo(170, 1600);
  g.lineTo(910, 1600);
  g.lineTo(870, 1650);
  g.lineTo(210, 1650);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function r1words(t) {
  const u = r1u(t);
  if (u < R1.rew) {
    r1room();
    const f = u + 1.0;
    R1P.forEach((p, i) =>
      i === 3
        ? r1kid(
            p,
            1080 + Math.max(0, f) * 120,
            'shock',
            Math.min(0.9, Math.max(0, f) * 0.6)
          )
        : r1kid(p, 1080, 'laugh')
    );
    r1laptop(() => r1disco(540, 1400 - Math.max(0, f) * 30, 70, t));
    pair(t, 'HE PICKED THE RAREST BALLOON.', -1, 'IT CAME FIRST.', -1);
  } else if (u < R1.room) {
    r1room();
    R1P.forEach((p) => r1kid(p, 1080, 'plain'));
    r1laptop(() => {});
    const k = (u - R1.rew) / (R1.room - R1.rew);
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
  } else if (u < R1.pick) {
    r1room();
    const k = u - R1.room;
    R1P.forEach((p, i) =>
      r1kid(
        p,
        1080 + Math.sin(u * 10 + i) * 6,
        'plain',
        0,
        k > 0.4
          ? (i % 2 ? -1 : 1) *
              Math.min(1, (k - 0.4) * 4) *
              (0.6 + 0.4 * Math.sin(u * 7 + i))
          : 0
      )
    );
    r1laptop(() => {});
    pair(
      t,
      'GROUP PROJECT.',
      R1.room + 0.05,
      'NOBODY WANTS TO PRESENT.',
      R1.room + 0.45
    );
  } else if (u < R1.wait) {
    r1room();
    const k = u - R1.pick;
    R1P.forEach((p, i) => {
      r1kid(p, 1080, i === 3 && k > 2.4 ? 'smug' : 'plain');
      r1card(p, 1720, spring(k - 0.5 - i * 0.45));
    });
    r1laptop(() => {});
    pair(
      t,
      k < 2.4 ? 'FIRST BALLOON THAT SHOWS UP' : 'HE TOOK THE RAREST ONE.',
      k < 2.4 ? R1.pick + 0.05 : R1.pick + 2.45,
      k < 2.4 ? 'PICKS THE PRESENTER.' : '"SAFE."',
      k < 2.4 ? R1.pick + 0.45 : R1.pick + 2.9
    );
  } else if (u < R1.disco) {
    r1room();
    R1P.forEach((p, i) =>
      r1kid(
        p,
        1080 + 20 * smooth(R1.wait, R1.wait + 1.2, u),
        i === 3 ? 'smug' : 'plain',
        (i < 2 ? 0.08 : -0.08) * smooth(R1.wait, R1.wait + 1.2, u)
      )
    );
    r1laptop(() => {});
    pair(
      t,
      'EVERY BALLOON',
      R1.wait + 0.05,
      'IS A FRESH DRAW...',
      R1.wait + 0.45
    );
  } else {
    r1room();
    const k = u - R1.disco;
    R1P.forEach((p, i) =>
      i === 3
        ? r1kid(
            p,
            1080 + Math.min(1, k * 1.2) * 140,
            'shock',
            Math.min(0.9, k * 0.8)
          )
        : r1kid(
            p,
            1080 - Math.abs(Math.sin(u * 9 + i)) * 25 * smooth(0.4, 0.8, k),
            k > 0.4 ? 'laugh' : 'shock'
          )
    );
    r1laptop(() => r1disco(540, 1700 - 300 * smooth(0, 1.2, k), 70, t));
    pair(t, 'IT WAS DISCO.', R1.disco + 0.05, 'HE PRESENTS.', R1.disco + 0.6);
    pill(
      t < R1.card
        ? 'Disco: under 1 in 100 balloons'
        : 'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1820,
      spring(t < R1.card ? k - 1.0 : t - R1.card),
      t < R1.card ? '#ffffff' : '#ffd400',
      NAVY,
      38
    );
  }
  if (t > R1.home - 0.25 && t < R1.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - R1.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function r1sound({ ac, buf, tone, air, pluck, master }) {
  const disco = (from, to, v) => {
    for (let n = 0, at = from; at < to; n++, at = from + n * 0.25) {
      tone(n % 2 ? 98 : 65, at, 0.12, v * 2, 'sine', 40);
      if (n % 2) air(at, 0.06, 8000, 9000, v, 0.4);
      pluck([659, 784, 880, 988][n % 4], at + 0.12, v * 0.9);
    }
  };
  disco(0, R1.rew, 0.04);
  air(0.9, 0.5, 600, 200, 0.1, 1);
  tone(180, 1.1, 0.3, 0.12, 'sine', 70);
  air(R1.rew, R1.room - R1.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, R1.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 4; i++)
    tone(300 + i * 40, R1.pick + 0.5 + i * 0.45, 0.08, 0.06, 'triangle');
  tone(880, R1.pick + 2.45, 0.1, 0.05, 'sine');
  tone(1320, R1.pick + 2.55, 0.15, 0.05, 'sine');
  for (let i = 0; i < 6; i++)
    tone(110, R1.wait + 0.2 + i * 0.25, 0.08, 0.07, 'sine', 90);
  disco(R1.disco, R1.home, 0.05);
  air(R1.disco + 0.2, 0.5, 600, 200, 0.1, 1);
  tone(180, R1.disco + 0.9, 0.3, 0.14, 'sine', 60);
}
const FILM = { shot: r1shot, words: r1words, sound: r1sound };
