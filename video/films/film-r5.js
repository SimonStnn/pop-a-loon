/* Film R5: the only resolution I kept (fridge list, 8 January). LENGTH: 20.4 */
const R5 = {
  rew: 2.2,
  write: 2.8,
  mont: 5.0,
  left: 11.2,
  sky: 13.4,
  click: 15.4,
  kept: 17.0,
  home: 19.0,
  end: 20.4,
};
const LINES = [
  'Gym at 6:00',
  '8 hours of sleep',
  'Read 50 books',
  'Learn to juggle',
  'Drink more water',
  'Pop 1000 balloons',
];
const SLASH = [5.6, 6.8, 8.0, 9.2, -1, -1],
  HALF = 10.4,
  ICON = [5.0, 6.2, 7.4, 8.6, 9.8];
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const kit = new THREE.Scene();
kit.background = new THREE.Color('#bfe3f0');
const kCam = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
{
  const white = toon('#f6f8fb', '#c9d3e0', { glow: '#ffffff' }),
    grey = toon('#aeb8c8', '#7a8698');
  box(kit, 3.4, 7, 1, white, [0, 0, -0.5], 10);
  box(kit, 3.45, 0.05, 1.02, grey, [0, 1.45, -0.49], 3);
  box(kit, 0.12, 1.6, 0.14, grey, [-1.3, 0.4, 0.05], 5);
  box(kit, 0.12, 0.9, 0.14, grey, [-1.3, 2.1, 0.05], 5);
  [
    ['#ff5059', -0.62, 1.5],
    ['#21b8a6', 0.66, 1.52],
    ['#ffd400', 0.7, -1.58],
    ['#7f6bd0', -0.66, -1.6],
  ].forEach(
    ([c, x, y]) =>
      (add(
        kit,
        new THREE.CylinderGeometry(0.09, 0.09, 0.06, 20),
        toon(c, c, { glow: '#ffffff', cut: 0 }),
        [x, y, 0.03],
        4
      ).rotation.x = Math.PI / 2)
  );
}
const PAPER = { x: 540, y: 1180, w: 820, h: 1040, r: -0.02 },
  lineY = (i) => 830 + i * 122;
function hookU(t) {
  return t >= R5.home ? t - R5.end : t;
}
function slashAt(i, t) {
  const u = hookU(t);
  if (t < R5.rew || t >= R5.home)
    return i === 2 ? smooth(0.25, 0.45, u) : SLASH[i] > 0 ? 1 : 0;
  if (t < R5.mont) return 0;
  return SLASH[i] > 0 ? smooth(SLASH[i], SLASH[i] + 0.2, t) : 0;
}
function writeAt(i, t) {
  if (t < R5.rew || t >= R5.home) return 1;
  if (t < R5.write) return 1 - smooth(R5.rew, R5.write, t);
  if (t < R5.mont)
    return smooth(R5.write + 0.1 + i * 0.32, R5.write + 0.42 + i * 0.32, t);
  return 1;
}
function halfAt(t) {
  if (t < R5.rew || t >= R5.home) return 1;
  return t < R5.mont ? 0 : smooth(HALF, HALF + 0.25, t);
}
function circleAt(t) {
  return t >= R5.kept && t < R5.home
    ? smooth(R5.kept + 0.3, R5.kept + 0.9, t)
    : 0;
}
function marker(x, y, ang) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.roundRect(-18, -190, 36, 150, 10);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect(-18, -120, 36, 34, 4);
  g.fill();
  g.stroke();
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.moveTo(-14, -40);
  g.lineTo(14, -40);
  g.lineTo(5, 0);
  g.lineTo(-5, 0);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function markerTip(t) {
  // where the marker is (null = off screen)
  const u = hookU(t),
    xs = (i) => [190, 190 + measure(LINES[i]) + 40];
  if (t < R5.rew || t >= R5.home) {
    if (u < 0.25) return [xs(2)[0] - 10, lineY(2) - 18 + 0 * u];
    if (u < 0.45) {
      const k = smooth(0.25, 0.45, u);
      return [THREE.MathUtils.lerp(xs(2)[0], xs(2)[1], k), lineY(2) - 18];
    }
    const k = smooth(0.6, 1.3, u),
      [x0, y0] = [xs(2)[1], lineY(2) - 18],
      [x1, y1] = [xs(5)[0] + 60, lineY(5) - 30];
    const hes =
        u > 1.3 ? Math.sin((u - 1.3) * 22) * 14 * Math.exp(-(u - 1.3) * 2) : 0,
      back = smooth(1.7, 2.1, u) * 60;
    return [
      THREE.MathUtils.lerp(x0, x1, k) + hes + back,
      THREE.MathUtils.lerp(y0, y1, k) - back * 0.5,
    ];
  }
  if (t < R5.mont) return null;
  if (t < R5.left) {
    for (let i = 0; i < 4; i++)
      if (t >= SLASH[i] - 0.35 && t < SLASH[i] + 0.45) {
        const k = smooth(SLASH[i], SLASH[i] + 0.2, t),
          [a, b] = xs(i);
        return [
          THREE.MathUtils.lerp(a - 10, b, k) +
            (t < SLASH[i] ? (SLASH[i] - t) * 300 : 0),
          lineY(i) - 18 - (t < SLASH[i] ? (SLASH[i] - t) * 260 : 0),
        ];
      }
    if (t >= HALF - 0.35 && t < HALF + 0.6) {
      const k = smooth(HALF, HALF + 0.25, t);
      return [
        xs(4)[1] + 30 + k * 40 + (t < HALF ? (HALF - t) * 300 : 0),
        lineY(4) -
          10 -
          Math.sin(k * Math.PI) * 30 -
          (t < HALF ? (HALF - t) * 260 : 0),
      ];
    }
    return null;
  }
  if (t >= R5.kept && t < R5.home) {
    const k = circleAt(t),
      [a, b] = xs(5),
      cx = (a + b) / 2,
      cy = lineY(5) - 18;
    if (k <= 0)
      return [
        b + 120 - smooth(R5.kept, R5.kept + 0.3, t) * 80,
        cy - 140 + smooth(R5.kept, R5.kept + 0.3, t) * 60,
      ];
    const an = -Math.PI * 0.6 + k * Math.PI * 2.1;
    return [cx + Math.cos(an) * ((b - a) / 2 + 40), cy + Math.sin(an) * 70];
  }
  return null;
}
function measure(s) {
  g.save();
  g.font = '600 58px Fredoka';
  const w = g.measureText(s).width;
  g.restore();
  return w;
}
function icon(i, x, y, k, t) {
  if (k <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.lineJoin = g.lineCap = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(0, 0, 92, 0, 7);
  g.fill();
  g.stroke();
  if (i === 0) {
    const j = Math.sin(t * 60) * 0.18;
    g.rotate(j);
    g.fillStyle = '#ffd400';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(s * 34, -44, 20, 0, 7);
      g.fill();
      g.stroke();
    }
    g.fillStyle = '#ff5059';
    g.beginPath();
    g.arc(0, 4, 48, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, 4, 34, 0, 7);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(0, 4);
    g.lineTo(0, -18);
    g.moveTo(0, 4);
    g.lineTo(16, 10);
    g.stroke();
  } else if (i === 1) {
    g.fillStyle = '#ffd400';
    g.beginPath();
    g.arc(-6, 6, 44, 0.9, 5.4);
    g.arc(12, -6, 34, 4.9, 1.2, true);
    g.closePath();
    g.fill();
    g.stroke();
    g.font = '40px "Lilita One"';
    g.fillStyle = NAVY;
    g.fillText('z', 30, -30 - ((t * 40) % 20));
  } else if (i === 2) {
    ['#ff5059', '#21b8a6', '#7f6bd0'].forEach((c, n) => {
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(-50 + n * 4, 22 - n * 30, 96, 26, 6);
      g.fill();
      g.stroke();
    });
  } else if (i === 3) {
    ['#ff5059', '#ffd400', '#21b8a6'].forEach((c, n) => {
      const q = (t * 1.4 + n / 3) % 1,
        x = Math.sin(q * Math.PI * 2) * 40,
        y =
          -Math.abs(Math.sin(q * Math.PI)) * 50 +
          30 +
          (t > ICON[3] + 0.9 ? (t - ICON[3] - 0.9) * 200 * (n + 1) : 0);
      if (y > 70) return;
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, 17, 0, 7);
      g.fill();
      g.stroke();
    });
  } else {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(-36, -50);
    g.lineTo(36, -50);
    g.lineTo(28, 54);
    g.lineTo(-28, 54);
    g.closePath();
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = '#7fd0f0';
    g.fillRect(-40, 2 + Math.sin(t * 6) * 4, 80, 60);
    g.restore();
    g.stroke();
  }
  g.restore();
}
function drawList(t, zoom) {
  const P = PAPER;
  g.save();
  g.translate(W / 2, 660);
  g.scale(zoom, zoom);
  g.translate(-W / 2, -660);
  g.save();
  g.translate(P.x, P.y);
  g.rotate(P.r);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#fffdf4';
  g.beginPath();
  g.rect(-P.w / 2, -P.h / 2, P.w, P.h);
  g.fill();
  g.stroke();
  g.strokeStyle = '#bfd8ee';
  g.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.moveTo(-P.w / 2 + 20, lineY(i) - P.y + 14);
    g.lineTo(P.w / 2 - 20, lineY(i) - P.y + 14);
    g.stroke();
  }
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.arc(0, -P.h / 2 + 4, 26, 0, 7);
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.stroke();
  g.restore();
  g.font = '62px "Lilita One"';
  g.fillStyle = NAVY;
  g.textBaseline = 'alphabetic';
  const tw = writeAt(0, t);
  g.save();
  g.beginPath();
  g.rect(190, 640, 720 * tw, 120);
  g.clip();
  g.fillText('NEW YEAR, NEW ME!', 190, 730);
  g.restore();
  g.font = '600 58px Fredoka';
  LINES.forEach((s, i) => {
    const w = measure(s),
      k = writeAt(i, t),
      y = lineY(i);
    g.save();
    g.beginPath();
    g.rect(150, y - 70, (w + 60) * k, 100);
    g.clip();
    g.fillStyle = NAVY;
    g.fillText(`${i + 1}. ${s}`, 150, y);
    g.restore();
    const sl = slashAt(i, t);
    if (sl > 0) {
      g.save();
      g.strokeStyle = '#ff5059';
      g.lineCap = 'round';
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(140, y - 16);
      g.lineTo(140 + (w + 90) * sl, y - 22 + Math.sin(sl * 3) * 6);
      g.stroke();
      g.restore();
    }
  });
  const hf = halfAt(t);
  if (hf > 0) {
    const x = 150 + measure('5. ' + LINES[4]) + 40,
      y = lineY(4) - 20;
    g.save();
    g.strokeStyle = '#21b8a6';
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 22 * Math.min(1, hf * 2), y + 22 * Math.min(1, hf * 2));
    if (hf > 0.5)
      g.lineTo(
        x + 22 + 40 * (hf - 0.5) * 2 * 0.5,
        y + 22 - 50 * (hf - 0.5) * 2 * 0.5
      );
    g.stroke();
    g.font = '600 40px Fredoka';
    g.fillStyle = '#21b8a6';
    g.globalAlpha = smooth(0.6, 1, hf);
    g.fillText('half', x + 64, y + 18);
    g.restore();
  }
  const cc = circleAt(t);
  if (cc > 0) {
    const a = 150,
      b = 150 + measure('6. ' + LINES[5]),
      cx = (a + b) / 2,
      cy = lineY(5) - 18;
    g.save();
    g.strokeStyle = '#ffb400';
    g.lineCap = 'round';
    g.lineWidth = 14;
    g.beginPath();
    g.ellipse(
      cx,
      cy,
      (b - a) / 2 + 40,
      70,
      0,
      -Math.PI * 0.6,
      -Math.PI * 0.6 + cc * Math.PI * 2.1
    );
    g.stroke();
    g.restore();
  }
  g.restore();
}
let heroPx = [W / 2, H / 2];
function r5shot(t) {
  if (t >= R5.sky && t < R5.kept) {
    LIGHT.set(-0.55, 0.75, 0.5).normalize();
    RES.set(W, H);
    const k = t - R5.click;
    setSky({
      a: k < 0 ? POP - 0.6 - (R5.click - t) * 0.2 : t - R5.click + POP,
      k,
      dy: -2.6 * (1 - smooth(R5.sky, R5.sky + 1.2, t)),
    });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
    heroPx = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
    const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
    cam.position.set(sh, 0.12 + sh, 9.6);
    cam.lookAt(sh, sh, 0);
    return [scene, cam];
  }
  LIGHT.set(-0.5, 0.7, 0.6).normalize();
  RES.set(W, H);
  kCam.position.set(0, 0, 6.6);
  kCam.lookAt(0, 0, 0);
  return [kit, kCam];
}
function popupCard(t) {
  const k = t - R5.click,
    n = k < 0 ? 999 : 1000,
    bump = k >= 0 ? 1 + 0.35 * Math.exp(-6 * k) * Math.cos(k * 18) : 1,
    x = W / 2,
    y = 1690,
    a = 0.85 * spring(t - R5.sky - 0.6);
  if (a <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.scale(0.5 + 0.4 * a, 0.5 + 0.4 * a);
  g.lineJoin = 'round';
  g.lineWidth = 12;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect(-300, -130, 600, 260, 40);
  g.fill();
  g.stroke();
  g.textAlign = 'center';
  g.fillStyle = NAVY;
  g.font = '600 46px Fredoka';
  g.fillText('Balloons popped', 0, -50);
  g.save();
  g.translate(0, 60);
  g.scale(bump, bump);
  g.font = '130px "Lilita One"';
  g.fillStyle = k >= 0 ? '#ff5059' : NAVY;
  g.fillText(String(n), 0, 0);
  g.restore();
  g.restore();
}
function confetti2d(t) {
  const k = t - R5.click;
  if (k < 0 || t >= R5.kept + 0.6) return;
  const [x0, y0] = heroPx,
    cols = ['#ff5059', '#ffd400', '#21b8a6', '#7f6bd0', '#ff7f86', '#ffffff'];
  g.save();
  g.lineWidth = 4;
  g.strokeStyle = NAVY;
  for (let i = 0; i < 110; i++) {
    const a = hash(i, 101) * 6.283,
      v = 500 + hash(i, 102) * 1300,
      x = x0 + Math.cos(a) * v * k * Math.exp(-0.9 * k),
      y = y0 + Math.sin(a) * v * k * Math.exp(-0.9 * k) + 200 * k * k,
      s = 16 + hash(i, 103) * 14;
    if (y > H + 40) continue;
    g.save();
    g.translate(x, y);
    g.rotate(k * (4 + 8 * hash(i, 104)) + i);
    g.scale(1, Math.cos(k * 9 + i));
    g.fillStyle = cols[i % 6];
    g.fillRect(-s / 2, -s / 4, s, s / 2);
    g.strokeRect(-s / 2, -s / 4, s, s / 2);
    g.restore();
  }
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
function r5words(t) {
  const inSky = t >= R5.sky && t < R5.kept;
  if (!inSky) {
    const zoom =
      t >= R5.left && t < R5.sky
        ? 1 + 0.22 * smooth(R5.left, R5.left + 0.8, t)
        : 1;
    drawList(t, zoom);
    if (t >= R5.mont && t < R5.left)
      for (let i = 0; i < 5; i++) {
        const k =
          spring(t - ICON[i]) *
          (1 -
            smooth(
              (SLASH[i] > 0 ? SLASH[i] : HALF) + 0.35,
              (SLASH[i] > 0 ? SLASH[i] : HALF) + 0.6,
              t
            ));
        icon(i, 870, lineY(i) - 30, k, t);
      }
    const m = markerTip(t);
    if (m) marker(m[0], m[1], 0.5);
  }
  if (t < R5.rew || t >= R5.home)
    pair(
      t,
      'JANUARY 8TH:',
      t >= R5.home ? R5.home + 0.15 : -1,
      'ONE RESOLUTION SURVIVED.',
      t >= R5.home ? R5.home + 0.4 : -1
    );
  else if (t < R5.write) {
    const k = (t - R5.rew) / (R5.write - R5.rew);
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
  } else if (t < R5.mont)
    pair(t, 'JANUARY 1ST:', R5.write + 0.05, 'THE LIST.', R5.write + 0.4);
  else if (t < R5.left)
    pair(
      t,
      'THEN JANUARY',
      R5.mont + 0.05,
      t < HALF ? 'HAPPENED.' : 'WATER: HALF. STILL COUNTS.',
      t < HALF ? R5.mont + 0.4 : HALF + 0.05
    );
  else if (t < R5.sky) {
    pair(
      t,
      'ONE LINE LEFT.',
      R5.left + 0.05,
      '1 BALLOON TO GO.',
      R5.left + 0.5
    );
    pill('Counter: 999', 1850, spring(t - R5.left - 0.9), '#ffffff', NAVY, 44);
  } else if (inSky) {
    const k = t - R5.click;
    popupCard(t);
    confetti2d(t);
    pair(
      t,
      'BALLOON',
      R5.sky + 0.1,
      k < 0 ? 'NUMBER 1000...' : 'NUMBER 1000!',
      k < 0 ? R5.sky + 0.4 : R5.click + 0.05
    );
    if (k > -1.3 && k < 0.5) {
      const uu = smooth(-1.3, -0.2, k),
        [x, y] = heroPx;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = heroPx;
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
  } else {
    pair(t, 'THE ONLY ONE', R5.kept + 0.05, 'I KEPT.', R5.kept + 0.9);
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1820,
      spring(t - R5.kept - 1.0),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > R5.home - 0.25 && t < R5.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - R5.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function r5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const squeak = (at, d = 0.2) => {
      tone(900, at, d, 0.05, 'sawtooth', 1500);
      air(at, d, 3000, 5000, 0.08, 1);
    },
    scribble = (at, d) => {
      for (let i = 0; i < d / 0.06; i++)
        air(at + i * 0.06, 0.05, 2500 + 1500 * hash(i, 7), 4000, 0.06, 1);
    },
    boing = (at) => tone(300, at, 0.25, 0.08, 'triangle', 700);
  const hook = (off) => {
    squeak(off + 0.25);
    tone(220, off + 1.35, 0.12, 0.08, 'square', 180);
    tone(220, off + 1.55, 0.12, 0.08, 'square', 180);
  };
  hook(0);
  air(R5.rew, R5.write - R5.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, R5.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 7; i++) scribble(R5.write + 0.1 + i * 0.32, 0.28);
  ICON.forEach((ti, i) => {
    boing(ti);
    if (i === 0)
      for (let n = 0; n < 8; n++)
        tone(n % 2 ? 1900 : 1600, ti + 0.1 + n * 0.06, 0.05, 0.04, 'square');
  });
  SLASH.forEach((s) => {
    if (s > 0) squeak(s);
  });
  squeak(HALF, 0.25);
  [523, 659].forEach((f, i) => pluck(f, HALF + 0.3 + i * 0.1, 0.09));
  tone(200, R5.left + 0.1, 1.8, 0.07, 'triangle', 300);
  tone(880, R5.left + 0.9, 0.1, 0.06, 'triangle');
  air(R5.sky, 1.2, 500, 2200, 0.12, 1.4);
  tone(1800, R5.click - 0.03, 0.02, 0.2, 'square', 900);
  play(R5.click, 0.95);
  [523, 659, 784, 1047, 1319].forEach((f, i) =>
    pluck(f, R5.click + 0.25 + i * 0.09, 0.1)
  );
  for (let i = 0; i < 30; i++)
    tone(
      2400 + 1600 * hash(i, 111),
      R5.click + 0.05 + hash(i, 112) * 1.2,
      0.05,
      0.03,
      'sine'
    );
  scribble(R5.kept + 0.3, 0.6);
}
const FILM = { shot: r5shot, words: r5words, sound: r5sound };
