/* Film H10: The highest jump most people never saw (Baumgartner 2012 vs Eustace 2014). LENGTH: 17.4 */
const H10 = {
  rew: 2.2,
  y12: 2.8,
  y14: 6.6,
  rec: 10.4,
  sky: 13.0,
  click: 14.2,
  card: 15.2,
  home: 16.0,
  end: 17.4,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let h10Px = [W / 2, H / 2];
function h10u(t) {
  return t >= H10.home ? t - H10.end : t;
}
function h10shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - H10.click,
    live = t >= H10.sky && t < H10.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (H10.click - t) * 0.2
        : t - H10.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(H10.sky, H10.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  h10Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function h10space(t) {
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#0b0f2a');
  gr.addColorStop(0.7, '#1d2a6b');
  gr.addColorStop(1, '#4a7ac8');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
    g.beginPath();
    g.arc(hash(i, 1) * W, hash(i, 2) * 1300, 2 + hash(i, 3) * 3, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = '#8fd3ff';
  g.beginPath();
  g.arc(540, 4300, 2700, 0, 7);
  g.fill();
  g.fillStyle = '#3a86d8';
  g.beginPath();
  g.arc(540, 4330, 2700, 0, 7);
  g.fill();
  g.fillStyle = '#6bbf59';
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(100 + i * 230, 1720 + (i % 2) * 40, 120, 40, 0.2, 0, 7);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(80 + i * 190, 1660 + (i % 3) * 30, 90, 22, 0, 0, 7);
    g.fill();
  }
  g.restore();
}
function h10env(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#f4f6fb';
  g.beginPath();
  g.moveTo(0, 260);
  g.bezierCurveTo(-260, 40, -220, -240, 0, -250);
  g.bezierCurveTo(220, -240, 260, 40, 0, 260);
  g.fill();
  g.stroke();
  g.strokeStyle = '#c8cdd8';
  g.lineWidth = 4;
  for (const sx of [-0.5, 0, 0.5]) {
    g.beginPath();
    g.moveTo(0, 255);
    g.quadraticCurveTo(sx * 300, 0, sx * 60, -245);
    g.stroke();
  }
  g.strokeStyle = NAVY;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(0, 260);
  g.lineTo(0, 400);
  g.stroke();
  g.restore();
}
function h10capsule(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c8ccd4';
  g.beginPath();
  g.arc(0, 0, 110, Math.PI, 0);
  g.lineTo(110, 120);
  g.lineTo(-110, 120);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#1d2a6b';
  g.beginPath();
  g.roundRect(-50, -30, 100, 120, 20);
  g.fill();
  g.stroke();
  g.restore();
}
function h10suit(x, y, s, spin = 0, hang = false) {
  g.save();
  g.translate(x, y);
  g.rotate(spin);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  if (hang) {
    g.beginPath();
    g.moveTo(-30, -90);
    g.lineTo(0, -200);
    g.lineTo(30, -90);
    g.stroke();
  }
  g.beginPath();
  g.roundRect(-45, -40, 90, 130, 30);
  g.fill();
  g.stroke();
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.roundRect(sd * 22 - 16, 80, 32, 90, 14);
    g.fill();
    g.stroke();
    g.beginPath();
    g.roundRect(sd * 58 - 14, hang ? -10 : -60, 28, 90, 12);
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.arc(0, -80, 52, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffb347';
  g.beginPath();
  g.roundRect(-34, -100, 68, 40, 16);
  g.fill();
  g.stroke();
  g.restore();
}
function h10alt(km, a = 1) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.translate(860, 1160);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(-150, -60, 300, 120, 30);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '64px "Lilita One"';
  g.textAlign = 'center';
  g.fillText(`${km.toFixed(0)} KM`, 0, 22);
  g.restore();
}
function h10screens(t, n) {
  for (let i = 0; i < n; i++) {
    const x = 120 + (i % 4) * 280,
      y = 1530 + Math.floor(i / 4) * 170;
    g.save();
    g.fillStyle = '#1f2547';
    g.strokeStyle = NAVY;
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(x - 110, y - 70, 220, 140, 16);
    g.fill();
    g.stroke();
    g.fillStyle = '#ff5059';
    g.beginPath();
    g.arc(x - 80, y - 42, 10, 0, 7);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = '24px "Lilita One"';
    g.fillText('LIVE', x - 64, y - 34);
    g.fillStyle = '#4a7ac8';
    g.fillRect(x - 90, y - 10, 180, 60);
    g.restore();
  }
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
function h10words(t) {
  const u = h10u(t);
  if (u < H10.rew) {
    h10space(t);
    const f = u + 0.6;
    h10env(540, 880 - f * 30, 0.85);
    h10suit(540 + f * 40, 1260 + f * f * 120, 1.1, f * 1.4);
    h10alt(Math.min(41, 41 - f * 1.5));
    pair(t, 'THE HIGHEST JUMP', -1, 'MOST PEOPLE NEVER SAW.', -1);
  } else if (u < H10.y12) {
    h10space(t);
    h10env(540, 880, 0.85);
    const k = (u - H10.rew) / (H10.y12 - H10.rew);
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
  } else if (u < H10.y14) {
    h10space(t);
    const k = u - H10.y12;
    h10env(540, 860, 0.8);
    g.save();
    g.strokeStyle = NAVY;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(540, 1180);
    g.lineTo(540, 1200);
    g.stroke();
    g.restore();
    h10capsule(540, 1290, 0.9);
    if (k > 2.2)
      h10suit(
        540 + (k - 2.2) * 30,
        1340 + (k - 2.2) * (k - 2.2) * 260,
        0.9,
        (k - 2.2) * 1.2
      );
    h10alt(39, smooth(0.6, 1.0, k));
    h10screens(t, Math.min(8, Math.floor(k * 4)));
    pair(
      t,
      '2012: ABOUT 39 KM UP.',
      H10.y12 + 0.05,
      'MILLIONS WATCHED LIVE.',
      H10.y12 + 0.6
    );
  } else if (u < H10.rec) {
    h10space(t);
    const k = u - H10.y14;
    h10env(540, 860, 0.8);
    const dropT = k - 2.6;
    if (dropT < 0)
      h10suit(
        540,
        1400 + Math.sin(u * 2) * 8,
        1.1,
        Math.sin(u * 1.5) * 0.05,
        true
      );
    else
      h10suit(540 + dropT * 30, 1400 + dropT * dropT * 260, 1.1, dropT * 1.2);
    h10alt(41, smooth(0.6, 1.0, k));
    pair(
      t,
      '2014: ABOUT 41 KM UP.',
      H10.y14 + 0.05,
      'NO CAPSULE AT ALL.',
      H10.y14 + 0.6
    );
    pill(
      'Alan Eustace, computer scientist',
      1800,
      spring(k - 1.2),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < H10.sky) {
    h10space(t);
    const k = u - H10.rec;
    h10suit(540, 1100 + Math.sin(u * 2) * 12, 1.4, Math.sin(u) * 0.1);
    g.save();
    g.translate(540, 1460);
    g.scale(spring(k - 0.4), spring(k - 0.4));
    g.fillStyle = '#ffd400';
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    g.beginPath();
    g.roundRect(-240, -70, 480, 140, 30);
    g.fill();
    g.stroke();
    g.fillStyle = NAVY;
    g.font = '76px "Lilita One"';
    g.textAlign = 'center';
    g.fillText('RECORD', 0, 26);
    g.restore();
    pair(
      t,
      'HIS JUMP IS STILL',
      H10.rec + 0.05,
      'THE HIGHEST ONE.',
      H10.rec + 0.45
    );
    pill(
      'Highest freefall parachute jump, Guinness',
      1800,
      spring(k - 1.0),
      '#ffffff',
      NAVY,
      40
    );
  } else {
    const k = t - H10.click;
    pair(
      t,
      k < 0 ? "RECORDS DON'T NEED" : 'JUST',
      k < 0 ? H10.sky + 0.1 : H10.click + 0.05,
      k < 0 ? 'AN AUDIENCE.' : 'A POP.',
      k < 0 ? H10.sky + 0.5 : H10.click + 0.3
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = h10Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = h10Px;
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
      spring(t - H10.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > H10.home - 0.25 && t < H10.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H10.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h10sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  air(0, H10.rew, 300, 1400, 0.1, 2);
  air(H10.rew, H10.y12 - H10.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(
      1600 - i * 120,
      H10.rew + i * 0.08,
      0.07,
      0.05,
      'square',
      900 - i * 60
    );
  for (let i = 0; i < 8; i++)
    tone(880 + i * 40, H10.y12 + 0.25 + i * 0.25, 0.04, 0.03, 'sine');
  air(H10.y12 + 2.2, 1.4, 300, 1600, 0.09, 1.5);
  air(H10.y14 + 0.2, 2.2, 600, 400, 0.03, 1);
  air(H10.y14 + 2.6, 1.2, 300, 1600, 0.09, 1.5);
  tone(523, H10.rec + 0.4, 0.15, 0.08, 'triangle');
  tone(659, H10.rec + 0.55, 0.15, 0.08, 'triangle');
  tone(784, H10.rec + 0.7, 0.3, 0.08, 'triangle');
  air(H10.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, H10.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H10.click, 0.95);
}
const FILM = { shot: h10shot, words: h10words, sound: h10sound };
