/* Film R2: Silent library, loudest celebration (pop volume 0). LENGTH: 15.8 */
const R2 = {
  rew: 2.2,
  lib: 2.8,
  stuck: 5.6,
  done: 8.2,
  vol: 10.6,
  click: 12.6,
  card: 13.6,
  home: 14.4,
  end: 15.8,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
function r2u(t) {
  return t >= R2.home ? t - R2.end : t;
}
function r2shot(t) {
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
const CONF = ['#ff5059', '#ffd400', '#21b8a6', '#7f6bd0', '#ff9a3c', '#4a7ac8'];
function r2lib(t) {
  g.save();
  g.fillStyle = '#efe4cf';
  g.fillRect(0, 0, W, H);
  for (let s = 0; s < 3; s++) {
    const y = 640 + s * 170;
    g.fillStyle = '#8a5a36';
    g.fillRect(0, y + 130, W, 22);
    for (let i = 0; i < 26; i++) {
      const x = i * 44 + hash(i, s) * 8,
        h = 90 + hash(i, s + 9) * 40;
      g.fillStyle = ['#c94a3a', '#3a6fb0', '#5a9a4a', '#d9a03a', '#6f5aa0'][
        (i + s) % 5
      ];
      g.fillRect(x, y + 130 - h, 36, h);
    }
  }
  g.fillStyle = '#a8764a';
  g.fillRect(0, 1430, W, 490);
  g.fillStyle = '#8a5a36';
  g.fillRect(0, 1430, W, 26);
  g.restore();
}
function r2person(x, y, s, shirt, look, arms) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = shirt;
  g.beginPath();
  g.ellipse(0, 120, 120, 140, 0, Math.PI, 0);
  g.lineTo(120, 260);
  g.lineTo(-120, 260);
  g.closePath();
  g.fill();
  g.stroke();
  if (arms)
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 90, 60);
      g.lineTo(sd * (130 + arms * 20), -40 - arms * 120);
      g.lineWidth = 34;
      g.stroke();
      g.strokeStyle = shirt;
      g.lineWidth = 20;
      g.stroke();
      g.strokeStyle = NAVY;
      g.lineWidth = 9;
      g.fillStyle = '#ffcfa3';
      g.beginPath();
      g.arc(sd * (130 + arms * 20), -40 - arms * 120, 26, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = shirt;
    }
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 78, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#4a3020';
  g.beginPath();
  g.arc(0, -30, 80, Math.PI * 1.05, Math.PI * 1.95);
  g.fill();
  g.fillStyle = NAVY;
  if (look === 'scream') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 40, -24);
      g.lineTo(sd * 20, -14);
      g.lineTo(sd * 40, -4);
      g.stroke();
    }
    g.beginPath();
    g.ellipse(0, 30, 24, 30, 0, 0, 7);
    g.fill();
  } else if (look === 'shh') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 44, -30);
      g.lineTo(sd * 18, -22);
      g.stroke();
      g.beginPath();
      g.arc(sd * 28, -10, 7, 0, 7);
      g.fill();
    }
    g.fillStyle = '#ffcfa3';
    g.beginPath();
    g.roundRect(-8, 0, 18, 60, 8);
    g.fill();
    g.stroke();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 28, -12, 8, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.moveTo(-18, 28);
    g.lineTo(18, 28);
    g.stroke();
  }
  g.restore();
}
function r2laptop(x, y, s, screen) {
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
  g.fillStyle = '#ffffff';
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
function r2bar(p, label) {
  g.fillStyle = '#e8edf5';
  g.fillRect(-270, -352, 540, 60);
  g.fillStyle = NAVY;
  g.font = '34px "Lilita One"';
  g.fillText('paper_final_FINAL.pdf', -240, -312);
  g.fillStyle = '#e8edf5';
  g.beginPath();
  g.roundRect(-220, -170, 440, 50, 25);
  g.fill();
  g.fillStyle = '#21b8a6';
  g.beginPath();
  g.roundRect(-220, -170, 440 * p, 50, 25);
  g.fill();
  g.fillStyle = NAVY;
  g.font = '48px "Lilita One"';
  g.textAlign = 'center';
  g.fillText(label, 0, -200);
  g.textAlign = 'left';
}
function r2submitted() {
  g.fillStyle = '#21b8a6';
  g.beginPath();
  g.arc(0, -210, 70, 0, 7);
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 18;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-32, -210);
  g.lineTo(-8, -184);
  g.lineTo(36, -236);
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '56px "Lilita One"';
  g.textAlign = 'center';
  g.fillText('SUBMITTED', 0, -80);
  g.textAlign = 'left';
}
function r2confetti(x, y, k, n = 70) {
  if (k < 0 || k > 2.4) return;
  for (let i = 0; i < n; i++) {
    const an = -Math.PI / 2 + (hash(i, 51) - 0.5) * 2.6,
      v = 700 + hash(i, 52) * 900,
      px = x + Math.cos(an) * v * k * (1 - k * 0.25),
      py = y + Math.sin(an) * v * k + 700 * k * k;
    g.save();
    g.translate(px, py);
    g.rotate(k * 10 * (hash(i, 53) - 0.5));
    g.fillStyle = CONF[i % 6];
    g.globalAlpha = Math.max(0, 1 - k / 2.4);
    g.fillRect(-9, -18, 18, 36);
    g.restore();
  }
}
function r2balloon(x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, r * 1.15);
  g.quadraticCurveTo(-10, r * 1.15 + 50, 4, r * 1.15 + 100);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.save();
  g.clip();
  for (let i = 0; i < 18; i++) {
    g.fillStyle = CONF[i % 6];
    g.fillRect(
      (hash(i, 61) - 0.5) * 2 * r,
      (hash(i, 62) - 0.5) * 2.2 * r,
      12,
      24
    );
  }
  g.restore();
  g.restore();
}
function r2slider(x, y, v, a) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  g.lineJoin = 'round';
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.beginPath();
  g.roundRect(-330, -90, 660, 180, 30);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '44px "Lilita One"';
  g.fillText('Pop volume', -290, -30);
  g.textAlign = 'right';
  g.fillText(`${Math.round(v)}`, 290, -30);
  g.fillStyle = '#d8dde8';
  g.fillRect(-290, 20, 580, 18);
  g.fillStyle = '#ff5059';
  g.fillRect(-290, 20, (580 * v) / 100, 18);
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(-290 + (580 * v) / 100, 29, 30, 0, 7);
  g.fill();
  g.stroke();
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
function r2shh(x, y, k) {
  if (k < 0) return;
  g.save();
  g.globalAlpha = Math.min(1, k * 4);
  g.translate(x, y - spring(k) * 30);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(-90, -50, 180, 90, 30);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '50px "Lilita One"';
  g.textAlign = 'center';
  g.fillText('SHH!', 0, 12);
  g.restore();
}
function r2scene(t, u, mode) {
  r2lib(t);
  const hop = mode === 'party' ? Math.abs(Math.sin(u * 9)) * 30 : 0;
  r2person(170, 1180, 0.85, '#7f6bd0', mode === 'party' ? 'shh' : 'plain', 0);
  r2person(910, 1170, 0.85, '#5a9a4a', mode === 'party' ? 'shh' : 'plain', 0);
  r2person(
    540,
    1060 - hop,
    1.35,
    '#ffd400',
    mode === 'party' || mode === 'scream' ? 'scream' : 'plain',
    mode === 'party' ? 0.6 + 0.4 * Math.sin(u * 9) : 0
  );
}
function r2words(t) {
  const u = r2u(t);
  if (u < R2.rew) {
    r2scene(t, u, 'party');
    r2laptop(540, 1800, 1.2, () => r2submitted());
    r2confetti(540, 1450, (u + 1.4) % 1.8, 60);
    r2shh(170, 880, u + 1.2);
    r2shh(910, 870, u + 0.9);
    pair(t, 'SUBMITTED. SHE HAD TO', -1, 'CELEBRATE. SILENTLY.', -1);
  } else if (u < R2.lib) {
    r2scene(t, u, 'plain');
    r2laptop(540, 1800, 1.2, () => r2submitted());
    const k = (u - R2.rew) / (R2.lib - R2.rew);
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
  } else if (u < R2.stuck) {
    r2scene(t, u, 'plain');
    const p = Math.min(0.99, smooth(R2.lib + 0.4, R2.stuck - 0.3, u) * 0.99);
    r2laptop(540, 1800, 1.2, () => r2bar(p, `${Math.round(p * 100)}%`));
    pair(
      t,
      'PAPER DUE AT MIDNIGHT.',
      R2.lib + 0.05,
      'UPLOAD AT 23:58.',
      R2.lib + 0.45
    );
  } else if (u < R2.done) {
    r2scene(t, u, 'plain');
    r2laptop(540 + Math.sin(u * 30) * 4, 1800, 1.2, () => r2bar(0.99, '99%'));
    pair(
      t,
      'STUCK AT 99%.',
      R2.stuck + 0.05,
      'FOR A VERY LONG MINUTE.',
      R2.stuck + 0.45
    );
    pill('23:59', 1800, spring(u - R2.stuck - 0.8), '#ffffff', NAVY, 52);
  } else if (u < R2.vol) {
    r2scene(t, u, 'scream');
    r2laptop(540, 1800, 1.2, () => r2submitted());
    r2shh(170, 880, u - R2.done - 0.8);
    r2shh(910, 870, u - R2.done - 1.0);
    pair(
      t,
      'SUBMITTED!',
      R2.done + 0.05,
      "BUT SHE CAN'T MAKE A SOUND.",
      R2.done + 0.45
    );
  } else {
    const k = t - R2.click,
      live = t < R2.home;
    r2scene(t, u, k > 0 ? 'party' : 'plain');
    r2laptop(540, 1800, 1.2, () => {
      r2submitted();
      if (k < 0)
        r2balloon(
          140 + Math.sin(t * 2) * 8,
          -170 - smooth(R2.vol, R2.vol + 1.2, u) * 40,
          80
        );
    });
    const v = 100 - 100 * smooth(R2.vol + 0.6, R2.vol + 1.4, u);
    r2slider(
      540,
      850,
      v,
      k < 0 ? smooth(R2.vol + 0.2, R2.vol + 0.5, u) : 1 - smooth(0.4, 0.7, k)
    );
    const bx = 540 + 140 * 1.2,
      by = 1800 + (-170 - smooth(R2.vol, R2.vol + 1.2, u) * 40) * 1.2;
    if (k > -1.0 && k < 0.4) {
      const uu = smooth(-1.0, -0.2, k);
      cursor2d(
        THREE.MathUtils.lerp(W + 60, bx + 10, uu),
        THREE.MathUtils.lerp(1800, by, uu),
        k > -0.1 && k < 0.08
      );
    }
    r2confetti(bx, by, k, 90);
    pair(
      t,
      k < 0 ? 'POP VOLUME: 0.' : 'SILENT CONFETTI.',
      k < 0 ? R2.vol + 0.05 : R2.click + 0.05,
      k < 0 ? 'THEN THIS BALLOON...' : 'NOBODY HEARD A THING.',
      k < 0 ? R2.vol + 0.6 : R2.click + 0.3
    );
    if (t >= R2.card)
      pill(
        'Pop-a-loon · free for Chrome + Firefox, on your laptop',
        1860,
        spring(t - R2.card),
        '#ffd400',
        NAVY,
        36
      );
  }
  if (t > R2.home - 0.25 && t < R2.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - R2.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function r2sound({ ac, buf, tone, air, pluck, master }) {
  const shh = (at) => air(at, 0.45, 5000, 4000, 0.06, 0.6);
  r2shh(0.0);
  r2shh(0.3);
  air(0, 0.25, 3000, 6000, 0.03, 0.5);
  air(R2.rew, R2.lib - R2.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, R2.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  for (let i = 0; i < 10; i++)
    tone(1200, R2.lib + 0.4 + i * 0.25, 0.02, 0.03, 'square', 1200);
  for (let i = 0; i < 10; i++)
    tone(900, R2.stuck + 0.2 + i * 0.25, 0.03, 0.05, 'square', 880);
  tone(523, R2.done, 0.15, 0.08, 'triangle');
  tone(784, R2.done + 0.12, 0.25, 0.08, 'triangle');
  r2shh(R2.done + 0.8);
  r2shh(R2.done + 1.0);
  for (let i = 0; i < 5; i++)
    tone(1400 - i * 150, R2.vol + 0.6 + i * 0.16, 0.03, 0.05, 'square');
  tone(1800, R2.click - 0.03, 0.02, 0.2, 'square', 900);
  air(R2.click, 0.6, 3000, 6000, 0.02, 0.5);
}
const FILM = { shot: r2shot, words: r2words, sound: r2sound };
