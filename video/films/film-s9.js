/* Film S9: The Valentine balloon gave up overnight (helium leaks through latex; foil lasts longer). LENGTH: 17.6 */
const S9 = {
  rew: 2.2,
  eve: 2.8,
  night: 5.6,
  why: 8.8,
  foil: 11.4,
  sky: 13.4,
  click: 14.6,
  card: 15.6,
  home: 16.2,
  end: 17.6,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let s9Px = [W / 2, H / 2];
function s9u(t) {
  return t >= S9.home ? t - S9.end : t;
}
function s9shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S9.click,
    live = t >= S9.sky && t < S9.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S9.click - t) * 0.2
        : t - S9.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S9.sky, S9.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s9Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function s9room(night) {
  g.save();
  g.fillStyle = night ? '#3a3560' : '#ffe3e8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = night ? '#1d2047' : '#bfe6ff';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.fillRect(620, 700, 340, 380);
  g.strokeRect(620, 700, 340, 380);
  g.beginPath();
  g.moveTo(790, 700);
  g.lineTo(790, 1080);
  g.moveTo(620, 890);
  g.lineTo(960, 890);
  g.stroke();
  g.fillStyle = night ? '#6a4a3a' : '#c98a5a';
  g.fillRect(0, 1560, W, 360);
  g.fillStyle = night ? '#57392c' : '#a8704a';
  g.fillRect(0, 1550, W, 20);
  g.restore();
}
function s9chair() {
  g.save();
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.fillStyle = '#a8704a';
  g.fillRect(140, 1150, 40, 420);
  g.strokeRect(140, 1150, 40, 420);
  g.fillRect(140, 1380, 300, 40);
  g.strokeRect(140, 1380, 300, 40);
  g.fillRect(400, 1380, 40, 190);
  g.strokeRect(400, 1380, 40, 190);
  g.restore();
}
function s9heart(
  x,
  y,
  s,
  col = '#ff3b5c',
  wrinkle = 0,
  foil = false,
  tie = null
) {
  if (tie) {
    g.save();
    g.strokeStyle = foil ? '#c0c6d0' : '#ff7f86';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(x, y + 150 * s);
    g.quadraticCurveTo((x + tie[0]) / 2 + 60, (y + tie[1]) / 2, tie[0], tie[1]);
    g.stroke();
    g.restore();
  }
  g.save();
  g.translate(x, y);
  g.scale(s * (1 - wrinkle * 0.12), s * (1 - wrinkle * 0.25));
  g.lineJoin = 'round';
  g.lineWidth = 9 / s;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(0, 150);
  g.bezierCurveTo(-60, 100, -190, 30, -190, -60);
  g.bezierCurveTo(-190, -150, -90, -190, 0, -110);
  g.bezierCurveTo(90, -190, 190, -150, 190, -60);
  g.bezierCurveTo(190, 30, 60, 100, 0, 150);
  g.closePath();
  if (foil) {
    const gr = g.createLinearGradient(-190, -190, 190, 150);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(0.3, '#ff9fb0');
    gr.addColorStop(0.6, '#e0204a');
    gr.addColorStop(1, '#ffc2cf');
    g.fillStyle = gr;
  } else g.fillStyle = col;
  g.fill();
  g.stroke();
  if (wrinkle > 0.2) {
    g.strokeStyle = 'rgba(31,37,71,.5)';
    g.lineWidth = 5 / s;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(-120 + i * 55, -40 + (i % 2) * 30);
      g.lineTo(-100 + i * 55, -10 + (i % 2) * 30);
      g.stroke();
    }
  }
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-100, -90, 22, 40, -0.6, 0, 7);
  g.fill();
  if (wrinkle > 0.5) {
    g.fillStyle = NAVY;
    g.beginPath();
    g.arc(-50, -20, 10, 0, 7);
    g.arc(50, -20, 10, 0, 7);
    g.fill();
    g.lineWidth = 6 / s;
    g.strokeStyle = NAVY;
    g.beginPath();
    g.arc(0, 40, 30, Math.PI + 0.3, -0.3);
    g.stroke();
  }
  g.restore();
}
function s9clock(t, spin) {
  g.save();
  g.translate(300, 820);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.beginPath();
  g.arc(0, 0, 100, 0, 7);
  g.fill();
  g.stroke();
  g.lineCap = 'round';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(Math.sin(spin) * 75, -Math.cos(spin) * 75);
  g.stroke();
  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(Math.sin(spin / 12) * 50, -Math.cos(spin / 12) * 50);
  g.stroke();
  g.restore();
}
function s9pores(t, k) {
  g.save();
  g.fillStyle = '#ffe3e8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ff3b5c';
  g.fillRect(0, 1050, W, 300);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.strokeRect(-10, 1050, W + 20, 300);
  g.strokeStyle = '#c4183a';
  g.lineWidth = 14;
  g.lineCap = 'round';
  for (let r = 0; r < 4; r++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 20)
      g[x ? 'lineTo' : 'moveTo'](
        x,
        1100 + r * 70 + Math.sin(x / 50 + r * 1.7 + t) * 16
      );
    g.stroke();
  }
  g.fillStyle = '#ffffff';
  g.font = '46px "Lilita One"';
  g.fillStyle = NAVY;
  g.fillText('INSIDE', 60, 1000);
  g.fillText('OUTSIDE', 60, 1440);
  for (let i = 0; i < 18; i++) {
    const p = (k * 0.35 + hash(i, 4)) % 1,
      x = 60 + hash(i, 5) * 960,
      y = 700 + p * 1000;
    g.save();
    g.fillStyle = '#7fd0ff';
    g.strokeStyle = NAVY;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(x + Math.sin(p * 20 + i) * 12, y, 20, 0, 7);
    g.fill();
    g.stroke();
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
function s9words(t) {
  const u = s9u(t);
  if (u < S9.rew) {
    s9room(false);
    s9chair();
    const q = smooth(-1.4, 1.6, u);
    s9heart(
      700,
      1240 + q * 180,
      1.05 - q * 0.1,
      '#ff3b5c',
      0.6 + q * 0.4,
      false,
      [160, 1160]
    );
    pair(t, 'THE VALENTINE BALLOON', -1, 'GAVE UP OVERNIGHT.', -1);
  } else if (u < S9.eve) {
    s9room(false);
    s9chair();
    s9heart(700, 1420, 0.95, '#ff3b5c', 1, false, [160, 1160]);
    const k = (u - S9.rew) / (S9.eve - S9.rew);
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
  } else if (u < S9.night) {
    s9room(true);
    s9chair();
    s9heart(
      560 + Math.sin(u * 1.5) * 20,
      900 + Math.sin(u * 2) * 15,
      1.1,
      '#ff3b5c',
      0,
      false,
      [160, 1160]
    );
    g.save();
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.arc(880, 780, 50, 0, 7);
    g.fill();
    g.restore();
    pair(t, 'LAST NIGHT:', S9.eve + 0.05, 'FLOATING. PROUD.', S9.eve + 0.45);
  } else if (u < S9.why) {
    const q = smooth(S9.night + 0.2, S9.why - 0.4, u);
    s9room(q < 0.85);
    s9chair();
    s9clock(t, (u - S9.night) * 14);
    g.save();
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.arc(660 + q * 260, 760 + Math.sin(q * Math.PI) * -40, 46, 0, 7);
    g.fill();
    g.restore();
    s9heart(
      560 + q * 140,
      900 + q * 520,
      1.1 - q * 0.15,
      '#ff3b5c',
      q,
      false,
      [160, 1160]
    );
    pair(t, 'BY MORNING:', S9.night + 0.05, 'ON THE FLOOR.', S9.night + 1.6);
  } else if (u < S9.foil) {
    s9pores(t, u - S9.why);
    pair(
      t,
      'HELIUM ATOMS ARE TINY.',
      S9.why + 0.05,
      'THEY SLIP THROUGH THE RUBBER.',
      S9.why + 0.5
    );
  } else if (u < S9.sky) {
    s9room(false);
    s9chair();
    s9heart(380, 1460, 0.9, '#ff3b5c', 1, false, [160, 1160]);
    s9heart(
      780,
      960 + Math.sin(u * 2) * 15,
      1.0,
      '#ff3b5c',
      0,
      true,
      [440, 1380]
    );
    pair(
      t,
      'FOIL BALLOONS',
      S9.foil + 0.05,
      'USUALLY LAST LONGER.',
      S9.foil + 0.45
    );
    pill(
      'Helium gets out slower through foil',
      1800,
      spring(u - S9.foil - 0.9),
      '#ffffff',
      NAVY,
      44
    );
  } else {
    const k = t - S9.click;
    pair(
      t,
      k < 0 ? "OURS DON'T WAIT" : 'POP.',
      k < 0 ? S9.sky + 0.1 : S9.click + 0.05,
      k < 0 ? 'TILL MORNING.' : '',
      k < 0 ? S9.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s9Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s9Px;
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
      spring(t - S9.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S9.home - 0.25 && t < S9.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S9.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s9sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  air(0.1, 1.6, 900, 300, 0.05, 1);
  tone(440, 0.3, 1.2, 0.05, 'sine', 220);
  air(S9.rew, S9.eve - S9.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S9.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  pluck(784, S9.eve + 0.3, 0.06);
  pluck(988, S9.eve + 0.5, 0.06);
  pluck(1175, S9.eve + 0.7, 0.06);
  for (let i = 0; i < 20; i++)
    tone(1400, S9.night + 0.2 + i * 0.14, 0.02, 0.03, 'square', 1400);
  tone(660, S9.why - 0.9, 0.6, 0.05, 'sine', 300);
  for (let i = 0; i < 12; i++)
    air(S9.why + 0.3 + i * 0.2, 0.1, 5000, 7000, 0.02, 0.4);
  pluck(1319, S9.foil + 0.3, 0.06);
  pluck(1568, S9.foil + 0.5, 0.06);
  air(S9.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S9.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S9.click, 0.95);
}
const FILM = { shot: s9shot, words: s9words, sound: s9sound };
