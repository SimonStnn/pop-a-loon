/* Film X0: Scientists pop balloons in empty halls (acoustic impulse). LENGTH: 16 */
const X0 = {
  why: 2.6,
  pop: 5.6,
  echo: 8.4,
  sky: 11.8,
  click: 13.0,
  card: 14.0,
  home: 14.6,
  end: 16,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let x0Px = [W / 2, H / 2];
function x0u(t) {
  return t >= X0.home ? t - X0.end : t;
}
function x0shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - X0.click,
    live = t >= X0.sky && t < X0.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (X0.click - t) * 0.2
        : t - X0.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(X0.sky, X0.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  x0Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function x0hall() {
  g.save();
  g.fillStyle = '#3a2a4a';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#5a3a5a';
  g.beginPath();
  g.moveTo(0, 640);
  g.quadraticCurveTo(540, 520, W, 640);
  g.lineTo(W, 760);
  g.quadraticCurveTo(540, 650, 0, 760);
  g.fill();
  g.fillStyle = '#c99a5a';
  g.fillRect(0, 1180, W, 120);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.strokeRect(-10, 1180, W + 20, 120);
  for (let r = 0; r < 6; r++) {
    const y = 1360 + r * 95,
      n = 9 + r;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * W) / n;
      g.fillStyle = '#b3313a';
      g.beginPath();
      g.roundRect(x - 34, y, 68, 70, 16);
      g.fill();
      g.lineWidth = 5;
      g.stroke();
    }
  }
  g.fillStyle = '#ffd98a';
  for (let i = 0; i < 7; i++) {
    g.globalAlpha = 0.25;
    g.beginPath();
    g.arc(90 + i * 150, 820, 40, 0, 7);
    g.fill();
  }
  g.restore();
}
function x0man(x, y, s, pin) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 150, 100, 160, 0, Math.PI, 0);
  g.lineTo(100, 320);
  g.lineTo(-100, 320);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(70, 70);
  g.lineTo(170, -20 + pin * 30);
  g.lineWidth = 30;
  g.stroke();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 16;
  g.stroke();
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(170, -20 + pin * 30, 22, 0, 7);
  g.fill();
  g.stroke();
  g.strokeStyle = '#c0c6d0';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(180, -30 + pin * 30);
  g.lineTo(220, -80 + pin * 30);
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.beginPath();
  g.arc(0, -10, 70, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#9aa0aa';
  g.beginPath();
  g.arc(0, -30, 72, Math.PI * 1.05, Math.PI * 1.95);
  g.fill();
  g.fillStyle = NAVY;
  g.beginPath();
  g.arc(-24, -8, 8, 0, 7);
  g.arc(24, -8, 8, 0, 7);
  g.fill();
  g.lineWidth = 8;
  g.beginPath();
  g.arc(0, -40, 86, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
  for (const sd of [-1, 1]) {
    g.fillStyle = '#21b8a6';
    g.beginPath();
    g.roundRect(sd * 86 - 16, -40, 32, 60, 12);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function x0mic(x, y) {
  g.save();
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + 260);
  g.moveTo(x - 60, y + 260);
  g.lineTo(x + 60, y + 260);
  g.stroke();
  g.fillStyle = '#5a6270';
  g.beginPath();
  g.roundRect(x - 22, y - 70, 44, 80, 20);
  g.fill();
  g.stroke();
  g.restore();
}
function x0bal(x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.fillStyle = '#ff5059';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.ellipse(-r * 0.35, -r * 0.45, r * 0.2, r * 0.3, -0.5, 0, 7);
  g.fill();
  g.restore();
}
function x0rings(x, y, k) {
  if (k < 0) return;
  g.save();
  g.lineWidth = 10;
  for (let i = 0; i < 9; i++) {
    const kk = k - i * 0.16;
    if (kk < 0) continue;
    const r = kk * 900,
      a = Math.max(0, 0.9 - kk * 0.45) * Math.pow(0.8, i);
    if (a <= 0) continue;
    g.strokeStyle = `rgba(255,212,0,${a})`;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.stroke();
  }
  g.restore();
}
function x0boom(x, y, k, s = 1) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  star(x, y, 240 * e * s, 140 * e * s, 13, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  star(x, y, 150 * e * s, 90 * e * s, 11, 0.4);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();
}
function x0graph(q) {
  g.save();
  g.translate(90, 820);
  g.fillStyle = '#ffffff';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.beginPath();
  g.roundRect(0, 0, 900, 560, 30);
  g.fill();
  g.stroke();
  g.strokeStyle = '#c8cdd8';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(60, 280);
  g.lineTo(860, 280);
  g.stroke();
  g.fillStyle = NAVY;
  g.font = '40px "Lilita One"';
  g.fillText('POP', 52, 70);
  g.fillText('ECHO FADING...', 330, 120);
  g.font = '34px "Fredoka"';
  g.fillText('time', 780, 520);
  g.strokeStyle = '#ff5059';
  g.lineWidth = 5;
  g.beginPath();
  const n = Math.floor(400 * q);
  for (let i = 0; i < n; i++) {
    const x = 80 + i * 1.95,
      env = i < 6 ? 1 : Math.exp(-(i - 6) / 90),
      a = (hash(i, 7) - 0.5) * 2 * 230 * env;
    g[i ? 'lineTo' : 'moveTo'](x, 280 + a);
  }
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
function x0words(t) {
  const u = x0u(t);
  if (u < X0.why) {
    x0hall();
    const k = u + 0.03;
    x0man(360, 960, 1.3, k < 0 ? 1 : 0);
    x0mic(880, 900);
    if (k < 0) x0bal(650, 840, 115);
    x0boom(650, 840, k, 1.4);
    x0rings(650, 840, k);
    pair(t, 'SCIENTISTS POP BALLOONS', -1, 'IN EMPTY CONCERT HALLS.', -1);
  } else if (u < X0.pop) {
    x0hall();
    x0man(360, 960, 1.3, 0);
    x0mic(880, 900);
    x0bal(650, 840 - Math.sin(u * 2) * 8, 115 * spring(u - X0.why));
    pair(
      t,
      'ON PURPOSE.',
      X0.why + 0.05,
      'IT IS A MEASUREMENT.',
      X0.why + 0.45
    );
  } else if (u < X0.echo) {
    x0hall();
    const k = u - X0.pop - 0.9;
    x0man(360, 960, 1.3, k < -0.1 ? 0 : 1);
    x0mic(880, 900);
    if (k < 0) x0bal(650, 840, 115);
    x0boom(650, 840, k, 1.4);
    x0rings(650, 840, k);
    pair(t, 'A POP IS', X0.pop + 0.05, 'SHORT AND LOUD.', X0.pop + 0.4);
  } else if (u < X0.sky) {
    x0hall();
    g.save();
    g.fillStyle = 'rgba(30,20,50,.55)';
    g.fillRect(0, 0, W, H);
    g.restore();
    x0graph(smooth(X0.echo + 0.3, X0.echo + 2.4, u));
    pair(
      t,
      'THEN THEY LISTEN',
      X0.echo + 0.05,
      'HOW LONG THE ECHO LASTS.',
      X0.echo + 0.45
    );
    pill(
      'A quick method; speakers are the standard',
      1800,
      spring(u - X0.echo - 1.4),
      '#ffffff',
      NAVY,
      40
    );
  } else {
    const k = t - X0.click;
    pair(
      t,
      k < 0 ? 'YOUR POP NEEDS' : 'JUST',
      k < 0 ? X0.sky + 0.1 : X0.click + 0.05,
      k < 0 ? 'NO CONCERT HALL.' : 'A POP.',
      k < 0 ? X0.sky + 0.5 : X0.click + 0.3
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = x0Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    x0boom(x0Px[0], x0Px[1], k, 2);
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1780,
      spring(t - X0.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > X0.home - 0.25 && t < X0.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - X0.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function x0sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };
  const hall = (at, v) => {
    play(at, v);
    for (let i = 1; i < 26; i++)
      play(
        at + i * 0.07 + hash(i, 3) * 0.03,
        v * 0.5 * Math.exp(-i / 7),
        0.8 + hash(i, 4) * 0.3
      );
  };

  hall(0.02, 0.8);
  hall(X0.pop + 0.9, 0.8);
  for (let i = 0; i < 6; i++)
    tone(700, X0.echo + 0.3 + i * 0.35, 0.03, 0.03, 'sine');
  air(X0.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, X0.click - 0.03, 0.02, 0.2, 'square', 900);
  play(X0.click, 0.95);
}
const FILM = { shot: x0shot, words: x0words, sound: x0sound };
