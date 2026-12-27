/* Film S2: The small balloon empties into the big one (two-balloon experiment, usually). LENGTH: 16.8 */
const S2 = {
  rew: 2.2,
  expect: 2.8,
  push: 6.0,
  eat: 9.6,
  sky: 12.6,
  click: 13.8,
  card: 14.8,
  home: 15.4,
  end: 16.8,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let s2Px = [W / 2, H / 2];
function s2u(t) {
  return t >= S2.home ? t - S2.end : t;
}
function s2shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S2.click,
    live = t >= S2.sky && t < S2.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S2.click - t) * 0.2
        : t - S2.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S2.sky, S2.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  hero.scale.setScalar(live ? 1.3 : 1);
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s2Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function s2bg() {
  g.save();
  g.fillStyle = '#eaf2fb';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(31,37,71,.06)';
  g.lineWidth = 3;
  for (let x = 0; x < W; x += 60) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = 0; y < H; y += 60) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.restore();
}
function s2bal(x, y, r, col = '#ff5059', dash = false) {
  if (r < 8) return;
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  if (dash) {
    g.setLineDash([18, 16]);
    g.globalAlpha = 0.5;
    g.beginPath();
    g.ellipse(0, -r * 1.1, r, r * 1.12, 0, 0, 7);
    g.stroke();
    g.restore();
    return;
  }
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, -r * 1.1, r, r * 1.12, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 1.5, r * 0.16, r * 0.26, -0.5, 0, 7);
  g.fill();
  g.restore();
}
function s2rig(rl, rr, open, t) {
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.fillStyle = '#c8d0dc';
  g.fillRect(240, 1420, 600, 50);
  g.strokeRect(240, 1420, 600, 50);
  g.fillRect(250, 1400, 40, 90);
  g.strokeRect(250, 1400, 40, 90);
  g.fillRect(790, 1400, 40, 90);
  g.strokeRect(790, 1400, 40, 90);
  g.translate(540, 1445);
  g.fillStyle = '#ffd400';
  g.beginPath();
  g.arc(0, 0, 50, 0, 7);
  g.fill();
  g.stroke();
  g.rotate((open * Math.PI) / 2);
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.roundRect(-14, -110, 28, 110, 12);
  g.fill();
  g.stroke();
  g.restore();
  s2bal(270, 1400, rl);
  s2bal(810, 1400, rr);
  if (open > 0.5)
    for (let i = 0; i < 4; i++) {
      const p = (t * 1.6 + i / 4) % 1;
      g.save();
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.strokeStyle = NAVY;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(300 + p * 480, 1445, 12, 0, 7);
      g.fill();
      g.stroke();
      g.restore();
    }
}
function s2arrows(x, y, r, n, len) {
  g.save();
  g.strokeStyle = '#ff5059';
  g.fillStyle = '#ff5059';
  g.lineWidth = 12;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const an = (i / n) * Math.PI * 2,
      x1 = x + Math.cos(an) * (r + 20 + len),
      y1 = y + Math.sin(an) * (r + 20 + len),
      x2 = x + Math.cos(an) * (r + 20),
      y2 = y + Math.sin(an) * (r + 20);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 + Math.cos(an + 0.5) * 22, y2 + Math.sin(an + 0.5) * 22);
    g.lineTo(x2 + Math.cos(an - 0.5) * 22, y2 + Math.sin(an - 0.5) * 22);
    g.closePath();
    g.fill();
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
const s2vol = (a, b) => Math.cbrt(a * a * a + b * b * b);
function s2words(t) {
  const u = s2u(t);
  if (u < S2.rew) {
    s2bg();
    const q = smooth(-0.2, 1.9, u + 0.6),
      rl = 120 * (1 - q) + 30 * q,
      rr = 0;
    const big = Math.cbrt(220 ** 3 + 120 ** 3 - rl ** 3);
    s2rig(rl, big, 1, t);
    pair(t, 'THE SMALL BALLOON', -1, 'EMPTIES INTO THE BIG ONE.', -1);
  } else if (u < S2.expect) {
    s2bg();
    s2rig(120, 220, 0, t);
    const k = (u - S2.rew) / (S2.expect - S2.rew);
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
  } else if (u < S2.push) {
    s2bg();
    s2rig(120, 220, 0, t);
    const k = u - S2.expect;
    if (k > 1.0) {
      const m = Math.cbrt((220 ** 3 + 120 ** 3) / 2);
      g.save();
      g.globalAlpha = Math.min(1, (k - 1) * 2);
      s2bal(270, 1400, m, '', true);
      s2bal(810, 1400, m, '', true);
      g.restore();
    }
    pair(
      t,
      'OPEN THE VALVE.',
      S2.expect + 0.05,
      'THEY SHOULD EVEN OUT, RIGHT?',
      S2.expect + 0.45
    );
  } else if (u < S2.eat) {
    s2bg();
    s2rig(120, 220, 0, t);
    const w = 1 + 0.15 * Math.sin(u * 8);
    s2arrows(270, 1268, 120, 8, 80 * w);
    s2arrows(810, 1158, 220, 10, 30 * w);
    pair(
      t,
      'NO: A SMALL BALLOON',
      S2.push + 0.05,
      'USUALLY PUSHES HARDER.',
      S2.push + 0.45
    );
    pill(
      "That's why the first breath is the hardest",
      1760,
      spring(u - S2.push - 1.4),
      '#ffffff',
      NAVY,
      42
    );
  } else if (u < S2.sky) {
    s2bg();
    const q = smooth(S2.eat + 0.3, S2.eat + 2.4, u),
      rl = 120 * (1 - q) + 30 * q,
      big = Math.cbrt(220 ** 3 + 120 ** 3 - rl ** 3);
    s2rig(rl, big, smooth(S2.eat, S2.eat + 0.3, u), t);
    pair(t, 'SO IT EMPTIES', S2.eat + 0.05, 'INTO THE BIG ONE.', S2.eat + 0.45);
    pill(
      'The two-balloon experiment',
      1760,
      spring(u - S2.eat - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - S2.click;
    pair(
      t,
      k < 0 ? 'ONE BIG BALLOON.' : 'ONE BIG POP.',
      k < 0 ? S2.sky + 0.1 : S2.click + 0.05,
      k < 0 ? '' : '',
      99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s2Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s2Px;
      g.save();
      g.lineJoin = 'round';
      g.strokeStyle = NAVY;
      g.lineWidth = 12;
      star(x, y, 560 * e, 320 * e, 15, 0.1);
      g.fillStyle = '#ffd400';
      g.fill();
      g.stroke();
      star(x, y, 370 * e, 210 * e, 13, 0.3);
      g.fillStyle = '#fff';
      g.fill();
      g.restore();
    }
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - S2.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S2.home - 0.25 && t < S2.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S2.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s2sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  air(0, 1.4, 1800, 900, 0.1, 1.4);
  tone(600, 0, 1.3, 0.04, 'sine', 300);
  air(S2.rew, S2.expect - S2.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S2.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  tone(300, S2.expect + 0.3, 0.12, 0.08, 'square', 200);
  pluck(523, S2.expect + 1.1, 0.06);
  pluck(523, S2.expect + 1.3, 0.06);
  for (let i = 0; i < 6; i++)
    tone(120, S2.push + 0.2 + i * 0.4, 0.15, 0.08, 'sine', 90);
  tone(300, S2.eat + 0.05, 0.12, 0.08, 'square', 200);
  air(S2.eat + 0.3, 2.1, 1800, 900, 0.12, 1.4);
  tone(600, S2.eat + 0.3, 2.0, 0.05, 'sine', 250);
  air(S2.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S2.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S2.click, 1.0, 0.85);
}
const FILM = { shot: s2shot, words: s2words, sound: s2sound };
