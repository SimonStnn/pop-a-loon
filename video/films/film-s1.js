/* Film S1: A balloon can be louder than a shotgun. LENGTH: 17.4 */
const S1 = {
  pop: 0.35,
  rew: 2.0,
  grow: 2.6,
  burst: 6.0,
  chart: 6.5,
  room: 10.3,
  click: 13.2,
  card: 14.0,
  home: 16.3,
  end: 17.4,
};
const pumps = (t) => {
  const x = clamp((t - S1.grow - 0.2) / (S1.burst - S1.grow - 0.3)) * 6,
    n = Math.floor(x);
  return Math.min(1, (n + smooth(0, 0.35, x - n)) / 6);
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function s1shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  if (t < S1.room || t >= S1.home) {
    let o;
    if (t < S1.rew || t >= S1.home) {
      const u = t >= S1.home ? t - S1.end : t;
      o = { a: u - S1.pop + POP, k: u - S1.pop, s: 1 };
    } else if (t < S1.grow) o = { a: -3, k: -9, s: 1 };
    else {
      const g0 = pumps(t),
        jig =
          Math.exp(
            -9 * (((t - S1.grow - 0.2) / ((S1.burst - S1.grow - 0.3) / 6)) % 1)
          ) * 0.05;
      o = {
        a: t - S1.burst + POP,
        k: t - S1.burst,
        s:
          0.55 +
          0.75 * g0 * g0 +
          jig +
          (t > S1.burst - 0.6 ? Math.sin(t * 60) * 0.015 : 0),
      };
    }
    setSky(o);
    plainPop();
    const k = o.k;
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar((o.s || 1) * (1 - Math.exp(-22 * (k + 0.02))));
    const shake =
      k > 0 && k < 0.45 ? Math.sin(k * 90) * 0.12 * (1 - k / 0.45) : 0;
    cam.position.set(shake, 0.12 + shake, 9.6);
    cam.lookAt(shake, shake, 0);
    const dim = t >= S1.chart ? 1 : 0;
    cam.position.z += dim * 0.0;
    return [scene, cam];
  }
  const k = t - S1.click;
  setSky({ a: t - S1.click + POP, k, wide: 2, z: 9.6 });
  plainPop();
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  wideCam.position.set(0, 0.12, 9.6);
  wideCam.lookAt(0, 0, 0);
  wideCam.updateMatrixWorld();
  RES.set(3072, 1920);
  renderer.setRenderTarget(screenRT);
  renderer.clear();
  renderer.render(scene, wideCam);
  RES.set(W, H);
  drawRain(t);
  behind.visible = false;
  backdrop.visible = true;
  student.userData.face.visible = false;
  hands.forEach((h) => {
    h.visible = true;
  });
  student.visible = true;
  laptop.position.set(0, 0, 0);
  student.position.set(0, -0.2, 4.6);
  student.rotation.z = Math.sin(t * 1.3) * 0.012;
  const c = hero.position.clone().project(wideCam),
    px = (c.x * PW) / 2,
    py = (c.y * PH) / 2,
    u = smooth(S1.click - 1.8, S1.click - 0.3, t),
    press =
      smooth(S1.click - 0.1, S1.click, t) *
      (1 - smooth(S1.click + 0.06, S1.click + 0.2, t));
  cursor.visible = true;
  cursor.position.x = THREE.MathUtils.lerp(0.95, px + 0.06, u) + 0.09;
  cursor.position.y =
    THREE.MathUtils.lerp(-0.75, py, u) - 0.1 + Math.sin(u * 3.14) * 0.14;
  cursor.scale.setScalar(1.1 - press * 0.25);
  arms.position.y = -1.02 - press * 0.05;
  arms.position.x = 0.4 - 0.12 * Math.sin(u * 5);
  const z = 13.6 - 1.4 * smooth(S1.room, S1.click, t);
  roomCam.near = clamp((z - 5.4) * 0.8, 0.3, 4);
  roomCam.position.set(0, 2.4, z);
  roomCam.lookAt(0, 0.1, 0);
  roomCam.updateProjectionMatrix();
  return [room, roomCam];
}
function meter(x, y, r, v, k) {
  // a decibel meter: v = 0..1
  if (k <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.lineJoin = g.lineCap = 'round';
  g.beginPath();
  g.arc(0, 0, r + 34, Math.PI, 0);
  g.lineTo(r + 34, 40);
  g.lineTo(-r - 34, 40);
  g.closePath();
  g.fillStyle = '#ffffff';
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.stroke();
  [
    ['#28c840', 0, 0.55],
    ['#ffd400', 0.55, 0.8],
    ['#ff5059', 0.8, 1],
  ].forEach(([c, a, b]) => {
    g.beginPath();
    g.arc(0, 0, r, Math.PI + a * Math.PI, Math.PI + b * Math.PI);
    g.lineWidth = 46;
    g.strokeStyle = c;
    g.stroke();
  });
  g.beginPath();
  g.arc(0, 0, r, Math.PI, 0);
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.stroke();
  const a = Math.PI + clamp(v, 0, 1.04) * Math.PI;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10));
  g.lineWidth = 16;
  g.strokeStyle = NAVY;
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 24, 0, 7);
  g.fillStyle = NAVY;
  g.fill();
  g.font = '600 40px Fredoka';
  g.textAlign = 'center';
  g.fillStyle = NAVY;
  g.fillText('dB', 0, -r * 0.42);
  g.restore();
}
function needle(t, at) {
  const k = t - at;
  return k < 0
    ? 0.12 + 0.02 * Math.sin(t * 7)
    : 0.12 +
        0.9 * Math.exp(-2.2 * k) +
        0.06 * Math.sin(k * 40) * Math.exp(-5 * k);
}
function bars(t) {
  // the chart: shotgun vs a balloon blown up until it bursts
  const k = t - S1.chart;
  g.save();
  const hit = [1.3, 1.8]
    .map((h) =>
      k > h && k < h + 0.35
        ? Math.sin((k - h) * 70) * 22 * (1 - (k - h) / 0.35)
        : 0
    )
    .reduce((a, b) => a + b);
  g.translate(hit, hit * 0.6);
  g.fillStyle = `rgba(30,40,90,${0.55 * smooth(0, 0.4, k)})`;
  g.fillRect(-80, -80, W + 160, H + 160);
  g.lineJoin = 'round';
  const base = 1460,
    rows = [
      ['12-gauge shotgun', 0.84, '#9aa6c8', ''],
      ['Balloon blown up until it bursts', 0.86, '#ff5059', '≈168 dB peak'],
    ];
  rows.forEach(([name, v, col, tag], i) => {
    const x = 220 + i * 380,
      h = 760 * v * smooth(0.3 + i * 0.5, 1.3 + i * 0.5, k),
      w = 260;
    g.beginPath();
    g.roundRect(x, base - h, w, h, 24);
    g.fillStyle = col;
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = NAVY;
    g.stroke();
    const bk = k - (1.3 + i * 0.5);
    if (bk > 0 && bk < 0.3) {
      const e = 1 - Math.exp(-16 * (bk + 0.02));
      g.save();
      g.globalAlpha = 1 - smooth(0.15, 0.3, bk);
      star(
        x + w / 2,
        base - h,
        (200 + i * 90) * e,
        (110 + i * 50) * e,
        13,
        0.2
      );
      g.fillStyle = i ? '#ffd400' : '#ffffff';
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#ffffff';
    g.font = '600 38px Fredoka';
    g.textAlign = 'center';
    const words = name.split(' '),
      half = Math.ceil(words.length / 2);
    [words.slice(0, half).join(' '), words.slice(half).join(' ')].forEach(
      (l, j) => g.fillText(l, x + w / 2, base + 60 + j * 46)
    );
    if (tag && h > 40) {
      g.font = '52px "Lilita One"';
      g.fillStyle = '#ffd400';
      g.lineWidth = 10;
      g.strokeStyle = NAVY;
      g.strokeText(tag, x + w / 2, base - h - 30);
      g.fillText(tag, x + w / 2, base - h - 30);
    }
  });
  const plus = spring(k - 2.1);
  if (plus > 0.01) {
    g.save();
    g.translate(730, 1080);
    g.scale(plus, plus);
    g.font = '90px "Lilita One"';
    g.textAlign = 'center';
    g.lineWidth = 16;
    g.strokeStyle = NAVY;
    g.strokeText('+4 dB', 0, 0);
    g.fillStyle = '#ffffff';
    g.fillText('+4 dB', 0, 0);
    g.restore();
  }
  g.restore();
}
function slider(t) {
  // the real "Pop volume" setting, slid down
  const k = spring(t - S1.room - 3.2);
  if (k <= 0.01) return;
  const v = 70 - 40 * smooth(S1.room + 1.6, S1.room + 2.3, t);
  g.save();
  g.translate(W / 2, 1560);
  g.scale(k, k);
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(-400, -90, 800, 180, 40);
  g.fillStyle = '#fff';
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.stroke();
  g.font = '600 44px Fredoka';
  g.fillStyle = NAVY;
  g.textAlign = 'left';
  g.fillText('Pop volume', -350, -22);
  g.textAlign = 'right';
  g.fillText(Math.round(v) + '%', 350, -22);
  g.beginPath();
  g.roundRect(-350, 22, 700, 26, 13);
  g.fillStyle = '#dfe6f5';
  g.fill();
  g.beginPath();
  g.roundRect(-350, 22, 7 * v, 26, 13);
  g.fillStyle = '#ffd400';
  g.fill();
  g.beginPath();
  g.arc(-350 + 7 * v, 35, 30, 0, 7);
  g.fillStyle = '#fff';
  g.fill();
  g.lineWidth = 10;
  g.stroke();
  g.restore();
}
function s1words(t) {
  if (t < S1.rew || t >= S1.home) {
    const h = t >= S1.home;
    pair(
      t,
      'A BALLOON CAN BE LOUDER',
      h ? S1.home + 0.1 : -1,
      'THAN A SHOTGUN.',
      h ? S1.home + 0.3 : -1
    );
    const u = h ? t - S1.end : t;
    meter(W / 2, 1720, 170, needle(u, S1.pop), h ? spring(t - S1.home) : 1);
  } else if (t < S1.grow) {
    const k = (t - S1.rew) / (S1.grow - S1.rew);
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
  } else if (t < S1.chart) {
    pair(
      t,
      'BLOW A BALLOON UP',
      S1.grow + 0.1,
      'UNTIL IT BURSTS...',
      S1.grow + 0.7
    );
    meter(
      W / 2,
      1720,
      170,
      0.12 + 0.3 * pumps(t) + (t > S1.burst ? needle(t, S1.burst) - 0.12 : 0),
      1
    );
  } else if (t < S1.room) {
    bars(t);
    pair(
      t,
      'AUDIOLOGISTS MEASURED IT',
      S1.chart + 0.1,
      'RIGHT AT THE BALLOON.',
      S1.chart + 0.6
    );
    pill(
      'Hodgetts & Scott, University of Alberta, 2017',
      1700,
      spring(t - S1.chart - 1.2),
      '#ffffff',
      NAVY,
      36
    );
  } else if (t < S1.card) {
    if (t < S1.room + 1.4)
      pair(t, 'BUT WE STILL', S1.room + 0.15, 'WANT THE POP.', S1.room + 0.7);
    else pair(t, 'SO YOU PICK', S1.room + 1.45, 'THE VOLUME.', S1.room + 1.9);
    slider(t);
  } else {
    pair(
      t,
      'POP-A-LOON',
      S1.card + 0.05,
      'POP. AT YOUR VOLUME.',
      S1.card + 0.4
    );
    slider(t);
    pill(
      'Free for Chrome + Firefox, on your laptop',
      1720,
      spring(t - S1.card - 0.6),
      '#ffd400',
      NAVY,
      40
    );
  }
  if (t >= S1.room && t < S1.home) {
    const k = t - S1.click;
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        c = hero.position.clone().project(wideCam);
    }
  }
}
function s1sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  play(S1.pop, 0.95);
  tone(60, S1.pop, 0.4, 0.3, 'sine', 35);
  air(S1.rew, S1.grow - S1.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 9; i++)
    tone(1600 - i * 120, S1.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 6; i++) {
    const at = S1.grow + 0.2 + (i * (S1.burst - S1.grow - 0.3)) / 6;
    air(at, 0.35, 500 + i * 150, 1100 + i * 250, 0.12, 2);
    tone(220 + i * 60, at + 0.3, 0.12, 0.05, 'sine', 500 + i * 90);
  }
  tone(200, S1.burst - 1.0, 1.0, 0.05, 'sawtooth', 520);
  play(S1.burst, 0.95);
  tone(60, S1.burst, 0.4, 0.3, 'sine', 35);
  [0.3, 0.8].forEach((d, i) =>
    tone(330 + i * 110, S1.chart + d, 1.0, 0.07, 'triangle', 660 + i * 220)
  );
  [1.3, 1.8].forEach((d, i) => {
    play(S1.chart + d, 0.45 + i * 0.4);
    tone(55, S1.chart + d, 0.3, 0.25, 'sine', 35);
  });
  tone(880, S1.chart + 2.1, 0.3, 0.07, 'sine', 1320);
  for (let i = 0; i < 6; i++)
    tone(900 - i * 80, S1.room + 1.6 + i * 0.13, 0.05, 0.03, 'square');
  tone(1800, S1.click - 0.03, 0.02, 0.06, 'square', 900);
  play(S1.click, 0.3);
  [523, 659, 784, 1047].forEach((f, i) => pluck(f, S1.card + i * 0.1, 0.1));
}
const FILM = { shot: s1shot, words: s1words, sound: s1sound };
