/* Film S3: Relativity makes gold gold (relativistic 6s contraction; gold absorbs blue). LENGTH: 18.8 */
const S3 = {
  rew: 2.2,
  rings: 2.8,
  fast: 5.8,
  blue: 9.4,
  silver: 12.6,
  sky: 14.6,
  click: 15.8,
  card: 16.8,
  home: 17.4,
  end: 18.8,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const s3tint = hero.children.filter(
  (m) =>
    m.material &&
    m.material.uniforms &&
    m.material.uniforms.lit &&
    m.material.uniforms.lit.value.getHexString() === 'ff5059'
);
let s3Px = [W / 2, H / 2];
function s3u(t) {
  return t >= S3.home ? t - S3.end : t;
}
function s3shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S3.click,
    live = t >= S3.sky && t < S3.home;
  s3tint.forEach((m) => {
    const u = m.material.uniforms;
    u.lit.value.set('#ffcc33');
    u.shade.value.set('#c99400');
    u.glow.value.set('#fff2a8');
  });
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S3.click - t) * 0.2
        : t - S3.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S3.sky, S3.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  hero.scale.setScalar(live ? 1.25 : 1);
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s3Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
const S3GC = [255, 200, 40],
  S3SC = [205, 212, 222];
const s3mix = (a, b, q) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(',')})`;
function s3bg() {
  g.save();
  g.fillStyle = '#1f2547';
  g.fillRect(0, 0, W, H);
  g.restore();
}
function s3ring(x, y, r, q, shine = 0) {
  g.save();
  g.translate(x, y);
  g.lineWidth = r * 0.32;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.ellipse(0, 0, r, r * 0.45, 0, 0, 7);
  g.lineWidth = r * 0.36;
  g.stroke();
  g.strokeStyle = s3mix(S3GC, S3SC, q);
  g.lineWidth = r * 0.26;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = r * 0.06;
  g.beginPath();
  g.ellipse(
    0,
    -r * 0.05,
    r * 0.95,
    r * 0.4,
    0,
    Math.PI * (1.1 + shine),
    Math.PI * (1.45 + shine)
  );
  g.stroke();
  g.restore();
}
function s3switch(x, y, on) {
  g.save();
  g.translate(x, y);
  g.fillStyle = on ? '#21b8a6' : '#8a92a0';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(-110, -50, 220, 100, 50);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(on ? 60 : -60, 0, 38, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.font = '44px "Lilita One"';
  g.textAlign = 'center';
  g.fillText(`RELATIVITY: ${on ? 'ON' : 'OFF'}`, 0, 110);
  g.restore();
}
function s3atom(t, k) {
  g.save();
  g.translate(540, 1220);
  g.fillStyle = '#ff7f86';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.arc(0, 0, 120, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '72px "Lilita One"';
  g.textAlign = 'center';
  g.fillText('79+', 0, 26);
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, 0, 300, 200, 0.4, 0, 7);
  g.stroke();
  const sp = 3 + k * 4,
    a = t * sp;
  for (let i = 0; i < 14; i++) {
    const aa = a - i * 0.07,
      ex = Math.cos(aa) * 300,
      ey = Math.sin(aa) * 200,
      rx = ex * Math.cos(0.4) - ey * Math.sin(0.4),
      ry = ex * Math.sin(0.4) + ey * Math.cos(0.4);
    g.fillStyle = `rgba(120,200,255,${0.6 * (1 - i / 14)})`;
    g.beginPath();
    g.arc(rx, ry, 34 - i * 1.5, 0, 7);
    g.fill();
  }
  const ex = Math.cos(a) * 300,
    ey = Math.sin(a) * 200;
  g.fillStyle = '#78c8ff';
  g.beginPath();
  g.arc(
    ex * Math.cos(0.4) - ey * Math.sin(0.4),
    ex * Math.sin(0.4) + ey * Math.cos(0.4),
    34,
    0,
    7
  );
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '40px "Lilita One"';
  g.fillText(
    '–',
    ex * Math.cos(0.4) - ey * Math.sin(0.4),
    ex * Math.sin(0.4) + ey * Math.cos(0.4) + 13
  );
  g.restore();
}
function s3arrow(x1, y1, x2, y2, c, a = 1) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.strokeStyle = c;
  g.fillStyle = c;
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  const an = Math.atan2(y2 - y1, x2 - x1);
  g.beginPath();
  g.moveTo(x2 + Math.cos(an) * 30, y2 + Math.sin(an) * 30);
  g.lineTo(x2 + Math.cos(an + 2.4) * 34, y2 + Math.sin(an + 2.4) * 34);
  g.lineTo(x2 + Math.cos(an - 2.4) * 34, y2 + Math.sin(an - 2.4) * 34);
  g.closePath();
  g.fill();
  g.restore();
}
function s3light(k, gold) {
  g.save();
  g.fillStyle = gold ? s3mix(S3GC, S3GC, 0) : s3mix(S3SC, S3SC, 0);
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.fillRect(80, 1460, 920, 160);
  g.strokeRect(80, 1460, 920, 160);
  g.fillStyle = NAVY;
  g.font = '56px "Lilita One"';
  g.textAlign = 'center';
  g.fillText(gold ? 'GOLD' : 'SILVER', 540, 1562);
  g.restore();
  const cols = [
    ['#4a7ac8', -1],
    ['#21b8a6', 0],
    ['#ffd400', 1],
    ['#ff5059', 2],
  ];
  cols.forEach(([c, i], j) => {
    const x0 = 220 + j * 60,
      p = clamp(k * 1.6 - j * 0.12),
      bx = 380 + j * 60,
      eaten = gold && j === 0;
    const inY = 780 + p * 680;
    s3arrow(
      x0,
      780,
      THREE.MathUtils.lerp(x0, bx, Math.min(1, p)),
      Math.min(inY, 1450),
      c,
      1
    );
    if (p >= 1) {
      const q = clamp(k * 1.6 - j * 0.12 - 1);
      if (eaten) {
        g.save();
        g.globalAlpha = 1 - q;
        g.fillStyle = '#4a7ac8';
        g.beginPath();
        g.arc(bx, 1440, 40 + q * 60, 0, 7);
        g.fill();
        g.restore();
      } else s3arrow(bx, 1450, bx + 200 * q + 80 * q, 1450 - 600 * q, c, 1);
    }
  });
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
function s3words(t) {
  const u = s3u(t);
  if (u < S3.rew) {
    s3bg();
    const on = Math.floor((u + 2) / 0.9) % 2 === 0,
      q = on ? 0 : 1;
    s3ring(540, 1150, 300, q, Math.sin(t) * 0.2);
    s3switch(540, 1620, on);
    pair(t, 'WITHOUT RELATIVITY,', -1, 'GOLD WOULD LOOK SILVER.', -1);
  } else if (u < S3.rings) {
    s3bg();
    s3ring(540, 1150, 300, 0);
    const k = (u - S3.rew) / (S3.rings - S3.rew);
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
  } else if (u < S3.fast) {
    s3bg();
    s3ring(300, 1200, 200, 0, Math.sin(t) * 0.2);
    s3ring(780, 1200, 200, 1, Math.sin(t + 1) * 0.2);
    pair(
      t,
      'GOLD AND SILVER:',
      S3.rings + 0.05,
      'SAME METAL FAMILY.',
      S3.rings + 0.45
    );
    pill(
      'So why is one yellow?',
      1700,
      spring(u - S3.rings - 1.4),
      '#ffffff',
      NAVY,
      48
    );
  } else if (u < S3.blue) {
    s3bg();
    s3atom(t, smooth(S3.fast, S3.fast + 2, u));
    pair(
      t,
      "GOLD'S INNER ELECTRONS",
      S3.fast + 0.05,
      'MOVE INCREDIBLY FAST.',
      S3.fast + 0.45
    );
    pill(
      "Fast enough for Einstein's relativity to matter",
      1760,
      spring(u - S3.fast - 1.4),
      '#ffffff',
      NAVY,
      40
    );
  } else if (u < S3.silver) {
    s3bg();
    s3light(u - S3.blue - 0.2, true);
    pair(
      t,
      'THAT SHIFTS THEM SO GOLD',
      S3.blue + 0.05,
      'SOAKS UP BLUE LIGHT.',
      S3.blue + 0.45
    );
    pill(
      'What bounces back looks yellow',
      1760,
      spring(u - S3.blue - 1.6),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < S3.sky) {
    s3bg();
    s3light(u - S3.silver - 0.1, false);
    pair(
      t,
      'SILVER BOUNCES BACK',
      S3.silver + 0.05,
      'EVERY COLOUR.',
      S3.silver + 0.45
    );
  } else {
    const k = t - S3.click;
    pair(
      t,
      k < 0 ? 'OUR GOLD BALLOON:' : 'STILL GOLD.',
      k < 0 ? S3.sky + 0.1 : S3.click + 0.05,
      k < 0 ? 'RARE, BIG AND SLOW.' : 'THANKS, EINSTEIN.',
      k < 0 ? S3.sky + 0.5 : S3.click + 0.35
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s3Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s3Px;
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
      spring(t - S3.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S3.home - 0.25 && t < S3.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S3.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s3sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  for (let i = 0; i < 3; i++) {
    tone(1400, 0.0 + i * 0.9 - 0.2 + 0.2, 0.03, 0.06, 'square', 1200);
    if (i % 2 === 0) pluck(1568, i * 0.9 + 0.05, 0.06);
  }
  air(S3.rew, S3.rings - S3.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S3.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  pluck(1568, S3.rings + 0.3, 0.06);
  pluck(1319, S3.rings + 0.6, 0.06);
  air(S3.fast + 0.2, 3.0, 2000, 4000, 0.04, 0.5);
  for (let i = 0; i < 10; i++)
    tone(500 + i * 60, S3.fast + 0.3 + i * 0.3, 0.05, 0.03, 'sine');
  tone(330, S3.blue + 0.9, 0.3, 0.06, 'sine', 160);
  for (let i = 0; i < 3; i++)
    pluck(880 + i * 220, S3.blue + 1.4 + i * 0.1, 0.06);
  for (let i = 0; i < 4; i++)
    pluck(880 + i * 220, S3.silver + 1.2 + i * 0.1, 0.06);
  air(S3.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S3.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S3.click, 0.95);
  pluck(1568, S3.click + 0.2, 0.06);
  pluck(2093, S3.click + 0.35, 0.06);
}
const FILM = { shot: s3shot, words: s3words, sound: s3sound };
