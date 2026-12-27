/* Film S7: Where your released balloon really goes (expands, freezes brittle, shatters, pieces fall back). LENGTH: 18.2 */
const S7 = {
  rew: 2.2,
  up: 2.8,
  grow: 5.6,
  cold: 9.0,
  shatter: 11.6,
  sky: 14.0,
  click: 15.2,
  card: 16.2,
  home: 16.8,
  end: 18.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let s7Px = [W / 2, H / 2];
function s7u(t) {
  return t >= S7.home ? t - S7.end : t;
}
function s7shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S7.click,
    live = t >= S7.sky && t < S7.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S7.click - t) * 0.2
        : t - S7.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S7.sky, S7.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s7Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
// h: 0 = ground, 1 = high and cold
function s7air(h, t) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  const top = [
      [140, 205, 255],
      [12, 20, 70],
    ],
    bot = [
      [200, 235, 255],
      [40, 60, 140],
    ];
  const mixc = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * h));
  gr.addColorStop(0, `rgb(${mixc(top[0], top[1])})`);
  gr.addColorStop(1, `rgb(${mixc(bot[0], bot[1])})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (h > 0.6) {
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) {
      g.globalAlpha = (h - 0.6) * 2.5 * hash(i, 9);
      g.beginPath();
      g.arc(hash(i, 7) * W, hash(i, 8) * 900, 3 + hash(i, 10) * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const n = Math.round(90 * (1 - h * 0.85));
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < n; i++) {
    const x = (hash(i, 21) * W + t * 40 * (hash(i, 22) - 0.5)) % W,
      y = (hash(i, 23) * H + t * 120) % H;
    g.beginPath();
    g.arc(x, y, 7, 0, 7);
    g.fill();
  }
  g.restore();
}
function s7ground(off) {
  if (off > 900) return;
  g.save();
  g.translate(0, off);
  g.fillStyle = '#7cc46a';
  g.fillRect(0, 1500, W, 600);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 1500);
  g.lineTo(W, 1500);
  g.stroke();
  g.fillStyle = '#5fa04f';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.arc(90 + i * 190, 1500, 70, Math.PI, 0);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function s7hand(off) {
  if (off > 900) return;
  g.save();
  g.translate(540, 1440 + off);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#4a7ac8';
  g.fillRect(-60, 80, 120, 400);
  g.strokeRect(-60, 80, 120, 400);
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.ellipse(0, 40, 70, 60, 0, 0, 7);
  g.fill();
  g.stroke();
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(-45 + i * 30, -10, 14, 30, 0, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function s7bal(x, y, r, frost, crack) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-14, r * 1.15 + 80, 6, r * 1.15 + 180);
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
  if (frost > 0) {
    g.save();
    g.beginPath();
    g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
    g.clip();
    g.fillStyle = `rgba(220,240,255,${0.55 * frost})`;
    g.fillRect(-r, -r * 1.2, 2 * r, 2.4 * r);
    g.strokeStyle = `rgba(255,255,255,${frost})`;
    g.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      const a = hash(i, 31) * 7,
        l = r * (0.3 + hash(i, 32) * 0.5),
        cx = (hash(i, 33) - 0.5) * r * 1.4,
        cy = (hash(i, 34) - 0.5) * r * 1.6;
      for (let j = 0; j < 3; j++) {
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(
          cx + Math.cos(a + j * 2.1) * l * 0.3,
          cy + Math.sin(a + j * 2.1) * l * 0.3
        );
        g.stroke();
      }
    }
    g.restore();
  }
  if (crack > 0) {
    g.strokeStyle = NAVY;
    g.lineWidth = 6;
    g.beginPath();
    let px = -r * 0.1,
      py = -r * 1.1;
    g.moveTo(px, py);
    for (let i = 1; i <= 7 * crack; i++) {
      px += (hash(i, 41) - 0.5) * r * 0.5;
      py += r * 0.32;
      g.lineTo(px, py);
    }
    g.stroke();
  }
  g.fillStyle = '#d8323f';
  g.beginPath();
  g.moveTo(-r * 0.14, r * 1.1);
  g.lineTo(r * 0.14, r * 1.1);
  g.lineTo(0, r * 1.24);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function s7shreds(x, y, k, ground = 0) {
  if (k < 0) return;
  for (let i = 0; i < 34; i++) {
    const an = hash(i, 51) * 7,
      v = 300 + hash(i, 52) * 500,
      px = x + Math.cos(an) * v * Math.min(k, 0.6) + Math.sin(k * 2 + i) * 40,
      py = y + Math.sin(an) * v * Math.min(k, 0.6) + 160 * k * k;
    if (py > 1500 && ground) continue;
    g.save();
    g.translate(px, py);
    g.rotate(k * 3 * (hash(i, 53) - 0.5) + i);
    g.fillStyle = '#ff5059';
    g.strokeStyle = NAVY;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-26, -8);
    g.quadraticCurveTo(0, -22, 26, -6);
    g.lineTo(18, 12);
    g.quadraticCurveTo(0, 4, -20, 14);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
}
function s7star(x, y, k, s = 1) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 12;
  star(x, y, 420 * e * s, 240 * e * s, 15, 0.1);
  g.fillStyle = '#e8f4ff';
  g.fill();
  g.stroke();
  star(x, y, 280 * e * s, 160 * e * s, 13, 0.3);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function s7thermo(x, y, lvl) {
  g.save();
  g.translate(x, y);
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect(-28, -260, 56, 300, 28);
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(0, 60, 50, 0, 7);
  g.fillStyle = lvl > 0.5 ? '#4aa8ff' : '#ff5059';
  g.fill();
  g.stroke();
  const hh = 240 * (1 - lvl);
  g.fillRect(-14, 40 - hh, 28, hh);
  g.fillStyle = NAVY;
  g.fillRect(-46, -110, 30, 6);
  g.font = '40px "Lilita One"';
  g.fillText('0°', -110, -95);
  g.restore();
}
function s7cursor(x, y, press) {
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
function s7words(t) {
  const u = s7u(t);
  if (u < S7.rew) {
    s7air(1, t);
    const k = u + 0.35;
    if (k < 0) s7bal(540, 1000, 230, 1, 1);
    s7star(540, 1000, k);
    s7shreds(540, 1000, k);
    pair(t, 'WE FOLLOWED A BALLOON', -1, 'SEVERAL KM UP.', -1);
  } else if (u < S7.up) {
    s7air(1, t);
    s7shreds(540, 1000, u + 0.35);
    const k = (u - S7.rew) / (S7.up - S7.rew);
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
  } else if (u < S7.cold) {
    const q = smooth(S7.up + 0.6, S7.cold, u),
      off = q * 1400,
      h = q * 0.55;
    s7air(h, t);
    s7ground(off);
    s7hand(off);
    const r = 110 + q * 140,
      y = THREE.MathUtils.lerp(1180, 980, smooth(S7.up, S7.up + 0.9, u));
    s7bal(540 + Math.sin(u * 1.4) * 20, y, r, 0, 0);
    if (u < S7.grow)
      pair(
        t,
        'ONE BALLOON, LET GO.',
        S7.up + 0.05,
        'WHERE DOES IT GO?',
        S7.up + 0.6
      );
    else {
      pair(
        t,
        'HIGHER UP, LESS AIR OUTSIDE,',
        S7.grow + 0.05,
        'SO THE BALLOON GROWS.',
        S7.grow + 0.6
      );
    }
  } else if (u < S7.shatter) {
    const q = smooth(S7.cold, S7.shatter - 0.6, u);
    s7air(0.55 + q * 0.45, t);
    s7bal(540 + Math.sin(u * 1.4) * 20, 980, 250 + q * 20, q, 0);
    s7thermo(900, 700, smooth(S7.cold, S7.cold + 1.5, u));
    pair(
      t,
      'UP THERE IT FREEZES.',
      S7.cold + 0.05,
      'COLD RUBBER GETS BRITTLE.',
      S7.cold + 0.6
    );
  } else if (u < S7.sky) {
    const k = u - S7.shatter - 0.5,
      q = smooth(S7.shatter + 0.9, S7.sky, u);
    s7air(1 - q, t);
    s7ground(1400 * (1 - q));
    if (k < 0) s7bal(540, 980, 270, 1, smooth(S7.shatter, S7.shatter + 0.5, u));
    s7star(540, 980, k);
    s7shreds(540, 980 + q * 300, k * 0.6, 1);
    pair(
      t,
      'IT SHATTERS,',
      S7.shatter + 0.05,
      'AND THE PIECES COME BACK DOWN.',
      S7.shatter + 0.7
    );
  } else {
    const k = t - S7.click;
    pair(
      t,
      k < 0 ? 'OURS POP' : 'NOTHING FALLS',
      k < 0 ? S7.sky + 0.1 : S7.click + 0.05,
      k < 0 ? 'ON YOUR SCREEN.' : 'OUTSIDE.',
      k < 0 ? S7.sky + 0.5 : S7.click + 0.4
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s7Px;
      s7cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s7Px;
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
      spring(t - S7.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S7.home - 0.25 && t < S7.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S7.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s7sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const crack = (at) => {
    play(at, 0.8, 0.8);
    for (let i = 0; i < 10; i++)
      tone(3000 + i * 300, at + i * 0.012, 0.03, 0.05, 'square', 2000);
  };
  crack(0.0);
  air(0, 2.0, 1200, 300, 0.06, 1);
  air(S7.rew, S7.up - S7.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S7.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(S7.up + 0.5, S7.cold - S7.up, 600, 1800, 0.07, 1);
  for (let i = 0; i < 6; i++)
    tone(300 + i * 40, S7.grow + i * 0.5, 0.4, 0.04, 'sine', 320 + i * 40);
  air(S7.cold, S7.shatter - S7.cold, 2500, 5000, 0.05, 0.6);
  for (let i = 0; i < 8; i++)
    tone(
      2400 + i * 180,
      S7.cold + 0.3 + i * 0.25,
      0.05,
      0.03,
      'triangle',
      2600
    );
  crack(S7.shatter + 0.5);
  for (let i = 0; i < 6; i++)
    tone(
      500 - i * 50,
      S7.shatter + 1 + i * 0.3,
      0.2,
      0.03,
      'sine',
      400 - i * 50
    );
  air(S7.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S7.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S7.click, 0.95);
}
const FILM = { shot: s7shot, words: s7words, sound: s7sound };
