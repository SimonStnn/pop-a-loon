/* Film R4: Our flat is haunted (the glow on the wall is a ghost balloon on a laptop left open a minute ago). LENGTH: 16 */
const R4 = {
  rew: 2.2,
  a: 2.8,
  b: 5.8,
  c: 9.0,
  click: 12.2,
  card: 13.2,
  home: 14.6,
  end: 16.0,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function r4u(t) {
  return t >= R4.home ? t - R4.end : t;
}
function r4shot(t) {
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
// ghost alpha: fades in and out on a ~2.6 s cycle
function r4ga(u) {
  return 0.5 - 0.5 * Math.cos((u * Math.PI * 2) / 2.6);
}
function r4room(glow, u, laptop = 1) {
  g.save();
  g.fillStyle = '#141833';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#1f2550';
  g.fillRect(0, 0, W, 1500);
  g.fillStyle = '#0d1026';
  g.fillRect(0, 1500, W, 420);
  g.strokeStyle = '#2b3266';
  g.lineWidth = 8;
  g.strokeRect(780, 760, 220, 740);
  if (glow > 0) {
    const y = 980 - ((u % 2.6) / 2.6) * 120,
      gr = g.createRadialGradient(330, y, 10, 330, y, 230);
    gr.addColorStop(0, `rgba(220,235,255,${0.55 * glow})`);
    gr.addColorStop(1, 'rgba(220,235,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(330, y, 230, 260, 0, 0, 7);
    g.fill();
  }
  if (laptop) {
    g.fillStyle = '#2a2f55';
    g.fillRect(80, 1420, 560, 30);
    g.strokeStyle = '#0a0c1e';
    g.lineWidth = 6;
    g.strokeRect(80, 1420, 560, 30);
    g.save();
    g.translate(360, 1420);
    g.fillStyle = '#3a4070';
    g.beginPath();
    g.moveTo(-170, 0);
    g.lineTo(-150, -220);
    g.lineTo(150, -220);
    g.lineTo(170, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = `rgba(200,220,255,${0.25 + 0.15 * glow})`;
    g.fillRect(-135, -205, 270, 190);
    g.restore();
  }
  g.restore();
}
function r4person(x, y, s, col, face, prop, arm = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  if (prop === 'broom') {
    g.strokeStyle = '#a8704a';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(90, -160 - arm * 40);
    g.lineTo(130, 300);
    g.stroke();
    g.fillStyle = '#e0c060';
    g.strokeStyle = NAVY;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(80, -150 - arm * 40);
    g.lineTo(150, -260 - arm * 40);
    g.lineTo(40, -250 - arm * 40);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (prop === 'pan') {
    g.save();
    g.translate(110, -60 - arm * 60);
    g.rotate(-0.6);
    g.fillStyle = '#3a3f55';
    g.beginPath();
    g.ellipse(0, -80, 80, 70, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillRect(-10, -10, 20, 110);
    g.strokeRect(-10, -10, 20, 110);
    g.restore();
  }
  if (prop === 'bread') {
    g.save();
    g.translate(120, -80 - arm * 60);
    g.rotate(-0.9);
    g.fillStyle = '#e0a050';
    g.beginPath();
    g.ellipse(0, 0, 160, 32, 0, 0, 7);
    g.fill();
    g.stroke();
    g.strokeStyle = '#a06a20';
    g.lineWidth = 5;
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(i * 50 - 14, -14);
      g.lineTo(i * 50 + 14, 14);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = NAVY;
    g.lineWidth = 9;
  }
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, 150, 100, 160, 0, Math.PI, 0);
  g.lineTo(100, 330);
  g.lineTo(-100, 330);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 74, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  if (face === 'scared') {
    for (const sd of [-1, 1]) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(sd * 26, -16, 16, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = NAVY;
      g.beginPath();
      g.arc(sd * 26, -16, 6, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.ellipse(0, 30, 18, 24, 0, 0, 7);
    g.fill();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -12, 9, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 16, 26, 0.1, Math.PI - 0.1);
    g.stroke();
  }
  if (col === '#ffd400') {
    g.strokeStyle = NAVY;
    g.lineWidth = 9;
    g.beginPath();
    g.arc(0, -16, 84, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#ffd400';
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.roundRect(sd * 84 - 20, -40, 40, 60, 14);
      g.fill();
      g.stroke();
    }
  }
  g.restore();
}
// big laptop screen with a fake web page and a ghost balloon
function r4screen(u, t, popK) {
  g.save();
  g.fillStyle = '#0d1026';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = NAVY;
  g.lineWidth = 12;
  g.fillStyle = '#3a4070';
  g.beginPath();
  g.roundRect(60, 420, 960, 760, 30);
  g.fill();
  g.stroke();
  g.fillStyle = '#f4f6ff';
  g.fillRect(100, 460, 880, 680);
  g.fillStyle = '#dfe4f5';
  g.fillRect(100, 460, 880, 70);
  g.fillStyle = '#c4cbe4';
  for (let i = 0; i < 7; i++)
    g.fillRect(160, 590 + i * 70, 300 + hash(i, 3) * 360, 26);
  g.fillStyle = '#3a4070';
  g.beginPath();
  g.moveTo(10, 1180);
  g.lineTo(1070, 1180);
  g.lineTo(1020, 1260);
  g.lineTo(60, 1260);
  g.closePath();
  g.fill();
  g.stroke();
  const gx = 700,
    gy = 960 - ((u % 2.6) / 2.6) * 200,
    a = popK < 0 ? 0.15 + 0.85 * r4ga(u) : 0;
  if (popK < 0) {
    g.save();
    g.globalAlpha = a;
    g.lineWidth = 7;
    g.strokeStyle = 'rgba(31,37,71,.6)';
    g.beginPath();
    g.moveTo(gx, gy + 110);
    g.quadraticCurveTo(gx - 10, gy + 160, gx + 4, gy + 220);
    g.stroke();
    g.fillStyle = 'rgba(235,240,255,.85)';
    g.beginPath();
    g.ellipse(gx, gy, 90, 105, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = NAVY;
    g.beginPath();
    g.arc(gx - 28, gy - 10, 9, 0, 7);
    g.arc(gx + 28, gy - 10, 9, 0, 7);
    g.fill();
    g.restore();
  }
  if (popK >= 0 && popK < 0.14) {
    const e = 1 - Math.exp(-22 * (popK + 0.02));
    g.save();
    g.lineJoin = 'round';
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    star(gx, gy, 300 * e, 170 * e, 13, 0.2);
    g.fillStyle = '#ffd400';
    g.fill();
    g.stroke();
    star(gx, gy, 190 * e, 100 * e, 11, 0.4);
    g.fillStyle = '#fff';
    g.fill();
    g.restore();
  }
  g.restore();
  return [gx, gy];
}
function r4cursor(x, y, press) {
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
function r4words(t) {
  const u = r4u(t);
  if (u < R4.rew) {
    r4room(r4ga(u + 1.0), u);
    pair(t, 'SOMETHING IN OUR FLAT', -1, 'KEEPS FADING IN AND OUT.', -1);
  } else if (u < R4.a) {
    r4room(0.5, u);
    const k = (u - R4.rew) / (R4.a - R4.rew);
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
  } else if (u < R4.b) {
    const q = u - R4.a;
    r4room(q > 1.6 ? r4ga(q - 1.6) : 0, u);
    const x = q < 1.2 ? 450 + q * 300 : 810,
      sc = q > 1.6 + 1.3;
    r4person(x, 1180, 1.0, '#ffd400', sc ? 'scared' : 'happy', 'glass');
    pair(
      t,
      '23:00. SHE LEFT HER LAPTOP',
      R4.a + 0.05,
      'FOR ONE MINUTE. FOR WATER.',
      R4.a + 0.7
    );
  } else if (u < R4.c) {
    const q = u - R4.b;
    r4room(r4ga(q + 1.3), u);
    r4person(830, 1180, 0.85, '#ffd400', 'scared', '');
    r4person(
      260 + Math.min(q, 0.8) * 100,
      1220,
      0.8,
      '#4a7ac8',
      'scared',
      'broom',
      Math.sin(q * 10) * 0.5
    );
    r4person(
      520 + Math.min(q, 0.8) * 60,
      1240,
      0.8,
      '#21b8a6',
      'scared',
      'bread',
      Math.sin(q * 9 + 1) * 0.5
    );
    r4person(
      680,
      1300,
      0.75,
      '#7f6bd0',
      'scared',
      'pan',
      Math.sin(q * 11 + 2) * 0.5
    );
    pair(
      t,
      'THE FLATMATES CAME',
      R4.b + 0.05,
      'WITH GARLIC BREAD.',
      R4.b + 0.6
    );
  } else {
    const popK = t - R4.click,
      [gx, gy] = r4screen(u, t, popK);
    pair(
      t,
      popK < 0 ? 'THEN THEY FOUND IT:' : 'GHOST:',
      popK < 0 ? R4.c + 0.05 : R4.click + 0.05,
      popK < 0 ? 'A GHOST BALLOON.' : 'BUSTED.',
      popK < 0 ? R4.c + 0.6 : R4.click + 0.35
    );
    if (popK > -1.4 && popK < 0.5) {
      const uu = smooth(-1.4, -0.2, popK);
      r4cursor(
        THREE.MathUtils.lerp(980, gx + 20, uu),
        THREE.MathUtils.lerp(1120, gy + 20, uu),
        popK > -0.1 && popK < 0.08
      );
    }
    if (popK < 0)
      pill(
        'Ghost balloons fade in and out as they rise',
        1500,
        spring(u - R4.c - 1.0),
        '#ffffff',
        NAVY,
        42
      );
    else
      pill(
        'Pop-a-loon · free for Chrome + Firefox, on your laptop',
        1500,
        spring(t - R4.card),
        '#ffd400',
        NAVY,
        38
      );
  }
  if (t > R4.home - 0.25 && t < R4.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - R4.home) / 0.3;
    g.fillStyle = '#000';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function r4sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const ooh = (at, d) => {
    tone(330, at, d, 0.04, 'sine', 300);
    tone(392, at + 0.1, d, 0.03, 'sine', 350);
  };
  ooh(0, 2.0);
  air(0, 2.2, 500, 300, 0.04, 1);
  air(R4.rew, R4.a - R4.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, R4.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 4; i++)
    tone(180, R4.a + 0.1 + i * 0.3, 0.06, 0.06, 'sine', 140);
  ooh(R4.a + 1.6, 1.4);
  tone(900, R4.a + 2.9, 0.4, 0.06, 'sawtooth', 1400);
  for (let i = 0; i < 8; i++)
    tone(160 + (i % 3) * 30, R4.b + 0.1 + i * 0.15, 0.06, 0.06, 'sine', 120);
  ooh(R4.b + 1.4, 1.6);
  ooh(R4.c + 0.3, 1.2);
  tone(1800, R4.click - 0.03, 0.02, 0.2, 'square', 900);
  play(R4.click, 0.95);
  for (const [f, d] of [
    [523, 0.2],
    [659, 0.32],
    [784, 0.44],
  ])
    pluck(f, R4.click + d, 0.06);
}
const FILM = { shot: r4shot, words: r4words, sound: r4sound };
