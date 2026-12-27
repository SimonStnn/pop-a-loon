/* Film S8: Same balloon, same pin, two different pops (Moulinet & Adda-Bedia, PRL 2015). LENGTH: 16.8 */
const S8 = {
  rew: 2.2,
  size: 2.8,
  tight: 6.0,
  split: 9.2,
  sky: 12.4,
  click: 13.6,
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
const s8tint = hero.children.filter(
  (m) =>
    m.material &&
    m.material.uniforms &&
    m.material.uniforms.lit &&
    m.material.uniforms.lit.value.getHexString() === 'ff5059'
);
let s8Px = [W / 2, H / 2];
function s8u(t) {
  return t >= S8.home ? t - S8.end : t;
}
function s8shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S8.click,
    live = t >= S8.sky && t < S8.home;
  s8tint.forEach((m) => {
    const u = m.material.uniforms;
    u.lit.value.set('#96e600');
    u.shade.value.set('#5aa800');
    u.glow.value.set('#d4ff7a');
  });
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S8.click - t) * 0.2
        : t - S8.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S8.sky, S8.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s8Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function bg2(t) {
  g.save();
  g.fillStyle = '#f4f8fc';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#e4ecf6';
  g.fillRect(W / 2 - 4, 700, 8, 1100);
  g.restore();
}
function balloon2(x, y, r, col = '#ff5059', shade = '#d4293c') {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.18);
  g.quadraticCurveTo(-14, r * 1.18 + 70, 6, r * 1.18 + 150);
  g.stroke();
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = shade;
  g.globalAlpha = 0.5;
  g.beginPath();
  g.ellipse(r * 0.25, r * 0.2, r * 0.7, r * 0.85, 0, 0, 7);
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(-r * 0.12, r * 1.2);
  g.lineTo(r * 0.12, r * 1.2);
  g.lineTo(0, r * 1.1);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.8;
  g.beginPath();
  g.ellipse(-r * 0.4, -r * 0.45, r * 0.12, r * 0.25, -0.5, 0, 7);
  g.fill();
  g.restore();
}
function pin(x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineCap = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 16;
  g.beginPath();
  g.moveTo(-180, 0);
  g.lineTo(0, 0);
  g.stroke();
  g.strokeStyle = '#c8d0dc';
  g.lineWidth = 7;
  g.stroke();
  g.fillStyle = '#ffd400';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.arc(-190, 0, 30, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}
function tear(x, y, r, p) {
  // one crack, two halves
  if (p <= 0) {
    balloon2(x, y, r);
    return;
  }
  const sep = Math.max(0, p - 0.45) / 0.55;
  if (p < 0.45) {
    g.save();
    balloon2(x, y, r);
    g.strokeStyle = NAVY;
    g.lineWidth = 9;
    g.lineCap = 'round';
    const L = p / 0.45;
    g.beginPath();
    g.moveTo(x - r, y);
    for (let i = 1; i <= 12 * L; i++)
      g.lineTo(x - r + (i / 12) * 2 * r, y + Math.sin(i * 1.7) * 10);
    g.stroke();
    g.restore();
    return;
  }
  for (const s of [-1, 1]) {
    g.save();
    g.translate(s * sep * 120, s * sep * 220 - sep * sep * 120);
    g.rotate(s * sep * 0.6);
    g.beginPath();
    g.rect(
      x - r - 40,
      s < 0 ? y - r * 1.4 : y,
      2 * r + 80,
      r * 1.4 + (s > 0 ? 200 : 0)
    );
    g.clip();
    balloon2(x, y, r * (1 - sep * 0.3));
    g.restore();
  }
}
function shatter(x, y, r, p) {
  // crack splits again and again, many shards
  if (p <= 0) {
    balloon2(x, y, r);
    return;
  }
  if (p < 0.4) {
    balloon2(x, y, r);
    g.save();
    g.strokeStyle = NAVY;
    g.lineWidth = 7;
    g.lineCap = 'round';
    const L = p / 0.4;
    const br = (px, py, an, len, d) => {
      if (d > 5) return;
      const l = len * Math.min(1, L * 6 - d);
      if (l <= 0) return;
      const ex = px + Math.cos(an) * l,
        ey = py + Math.sin(an) * l;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(ex, ey);
      g.stroke();
      if (l >= len * 0.99) {
        br(ex, ey, an - 0.5, len * 0.8, d + 1);
        br(ex, ey, an + 0.5, len * 0.8, d + 1);
      }
    };
    br(x - r, y, 0, r * 0.45, 0);
    g.restore();
    return;
  }
  const q = (p - 0.4) / 0.6;
  for (let i = 0; i < 26; i++) {
    const an = hash(i, 41) * Math.PI * 2,
      d = q * (260 + hash(i, 42) * 420),
      sx = x + Math.cos(an) * (r * 0.6 * hash(i, 43) + d),
      sy = y + Math.sin(an) * (r * 0.7 * hash(i, 44) + d) + q * q * 300,
      sz = 26 + hash(i, 45) * 40;
    g.save();
    g.translate(sx, sy);
    g.rotate(q * 8 * (hash(i, 46) - 0.5));
    g.globalAlpha = 1 - q * 0.6;
    g.fillStyle = i % 3 ? '#ff5059' : '#d4293c';
    g.strokeStyle = NAVY;
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-sz, -sz * 0.4);
    g.lineTo(sz * 0.8, -sz * 0.6);
    g.lineTo(sz * 0.3, sz * 0.7);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
}
function hookShot(t, u) {
  bg2(t);
  const p = clamp((u - 0.35) / 1.6),
    pinX = Math.min(0, u - 0.35) * 400;
  tear(270, 1150, 165, p);
  shatter(810, 1150, 205, p);
  if (p <= 0) {
    pin(270 - 165 + pinX - 10, 1150, 0);
    pin(810 + 205 - pinX + 10, 1150, Math.PI);
  }
  g.save();
  g.fillStyle = NAVY;
  g.font = '52px "Lilita One"';
  g.textAlign = 'center';
  g.fillText('ONE CRACK', 270, 1620);
  g.fillText('MANY SHARDS', 810, 1620);
  g.restore();
}
function sheet(x, y, w, h, tight, t, crackP, speed) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = '#ff5059';
  g.lineWidth = 6;
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const yy = -h / 2 + (i / n) * h;
    g.beginPath();
    for (let j = 0; j <= 20; j++) {
      const xx = -w / 2 + (j / 20) * w;
      g.lineTo(xx, yy + (1 - tight) * Math.sin(j * 0.9 + i + t * 2) * 14);
    }
    g.stroke();
  }
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.strokeRect(-w / 2, -h / 2, w, h);
  if (tight > 0.5) {
    g.fillStyle = NAVY;
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * (w / 2 + 40), 0);
      g.scale(s, 1);
      g.beginPath();
      g.moveTo(-10, -30);
      g.lineTo(40, 0);
      g.lineTo(-10, 30);
      g.closePath();
      g.fill();
      g.restore();
    }
  }
  if (crackP > 0) {
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-w / 2, 0);
    for (let j = 1; j <= 16 * crackP; j++)
      g.lineTo(-w / 2 + (j / 16) * w, Math.sin(j * 2.3) * 8);
    g.stroke();
    if (speed) {
      g.strokeStyle = '#ffd400';
      g.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(-w / 2 + crackP * w - 60 - i * 40, -20 + i * 20);
        g.lineTo(-w / 2 + crackP * w - 120 - i * 40, -20 + i * 20);
        g.stroke();
      }
    }
  }
  g.restore();
}
function forkTree(t, p) {
  g.save();
  g.translate(120, 1150);
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.lineCap = 'round';
  const dist = p * 1000;
  const br = (x0, y0, an, d, s) => {
    const len = d < 1 ? 380 : 190 / d;
    const l = Math.max(0, Math.min(len, dist - s));
    if (l <= 0) return;
    g.beginPath();
    g.moveTo(x0, y0);
    const x1 = x0 + Math.cos(an) * l,
      y1 = y0 + Math.sin(an) * l;
    g.lineTo(x1, y1);
    g.stroke();
    if (l >= len && d < 5) {
      br(x1, y1, an - 0.4, d + 1, s + len);
      br(x1, y1, an + 0.4, d + 1, s + len);
    }
  };
  br(0, 0, 0, 0, 0);
  g.setLineDash([16, 14]);
  g.strokeStyle = '#ffd400';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(380, -330);
  g.lineTo(380, 330);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = NAVY;
  g.font = '40px "Lilita One"';
  g.textAlign = 'center';
  g.fillText('TOP SPEED', 380, -360);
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
function s8words(t) {
  const u = s8u(t);
  if (u < S8.rew) {
    hookShot(t, u);
    pair(t, 'SAME BALLOON. SAME PIN.', -1, 'TWO DIFFERENT POPS.', -1);
    pill('Slow motion', 1780, 1, '#ffffff', NAVY, 42);
  } else if (u < S8.size) {
    hookShot(t, 2.0);
    const k = (u - S8.rew) / (S8.size - S8.rew);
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
  } else if (u < S8.tight) {
    bg2(t);
    const a = smooth(S8.size + 0.3, S8.size + 2.2, u);
    balloon2(270, 1150, 120 + a * 45);
    balloon2(810, 1150, 120 + a * 85);
    g.save();
    g.fillStyle = NAVY;
    g.font = '52px "Lilita One"';
    g.textAlign = 'center';
    g.fillText('A BIT FULL', 270, 1620);
    g.fillText('VERY FULL', 810, 1620);
    g.restore();
    pair(
      t,
      'THE DIFFERENCE:',
      S8.size + 0.05,
      'HOW FULL IT IS.',
      S8.size + 0.45
    );
  } else if (u < S8.split) {
    bg2(t);
    const c = smooth(S8.tight + 1.0, S8.tight + 2.8, u);
    sheet(270, 1150, 380, 380, 0, t, c * 0.45, false);
    sheet(810, 1150, 380, 380, 1, t, Math.min(1, c * 1.6), true);
    g.save();
    g.fillStyle = NAVY;
    g.font = '52px "Lilita One"';
    g.textAlign = 'center';
    g.fillText('SLOW CRACK', 270, 1620);
    g.fillText('FAST CRACK', 810, 1620);
    g.restore();
    pair(
      t,
      'TIGHTER RUBBER,',
      S8.tight + 0.05,
      'FASTER CRACK.',
      S8.tight + 0.45
    );
  } else if (u < S8.sky) {
    g.save();
    g.fillStyle = '#f4f8fc';
    g.fillRect(0, 0, W, H);
    g.restore();
    forkTree(t, smooth(S8.split + 0.3, S8.sky - 0.6, u));
    pair(
      t,
      'AT TOP SPEED,',
      S8.split + 0.05,
      'THE CRACK SPLITS.',
      S8.split + 0.45
    );
    pill(
      'Physicists filmed it in 2015',
      1780,
      spring(u - S8.split - 1.4),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - S8.click;
    pair(
      t,
      k < 0 ? 'OUR SPLITTER BALLOON' : 'ONE POP.',
      k < 0 ? S8.sky + 0.1 : S8.click + 0.05,
      k < 0 ? 'SPLITS ITS OWN WAY.' : 'TWO BALLOONS.',
      k < 0 ? S8.sky + 0.4 : S8.click + 0.3
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s8Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s8Px;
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
    if (k > 0.05) {
      const [x, y] = s8Px,
        q = k - 0.05,
        rise = q * 260;
      for (const s of [-1, 1])
        balloon2(
          x + s * (90 + Math.min(1, q * 4) * 90) + Math.sin(t * 3 + s) * 14,
          y - rise,
          95 * Math.min(1, spring(q)),
          '#96e600',
          '#5aa800'
        );
    }
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - S8.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S8.home - 0.25 && t < S8.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S8.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s8sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  play(0.35, 0.7, 0.45);
  air(0.4, 1.4, 1200, 300, 0.12, 0.7);
  for (let i = 0; i < 8; i++)
    tone(2600 - i * 200, 0.5 + i * 0.1, 0.05, 0.03, 'square', 1800 - i * 150);
  air(S8.rew, S8.size - S8.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S8.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(S8.size + 0.3, 1.9, 300, 900, 0.07, 1.2);
  air(S8.size + 0.3, 1.9, 300, 1400, 0.07, 1.2);
  air(S8.tight + 1.0, 1.8, 800, 1000, 0.06, 2);
  air(S8.tight + 1.0, 1.1, 1500, 4000, 0.08, 2);
  for (let i = 0; i < 6; i++)
    tone(
      500 * Math.pow(1.25, i),
      S8.split + 0.6 + i * 0.35,
      0.08,
      0.05,
      'triangle'
    );
  air(S8.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S8.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S8.click, 0.95);
  tone(600, S8.click + 0.08, 0.12, 0.08, 'triangle', 900);
  tone(700, S8.click + 0.15, 0.12, 0.08, 'triangle', 1000);
}
const FILM = { shot: s8shot, words: s8words, sound: s8sound };
