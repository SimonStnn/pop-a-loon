/* Film S5: Bubbles floating on an invisible sea (CO2 is heavier than air). LENGTH: 18.2 */
const S5 = {
  rew: 2.2,
  pour: 2.8,
  heavy: 6.0,
  float: 9.0,
  sink: 11.6,
  sky: 14.0,
  click: 15.2,
  card: 16.2,
  home: 16.8,
  end: 18.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let s5Px = [W / 2, H / 2];
function s5u(t) {
  return t >= S5.home ? t - S5.end : t;
}
function s5shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - S5.click,
    live = t >= S5.sky && t < S5.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (S5.click - t) * 0.2
        : t - S5.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(S5.sky, S5.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  s5Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
const S5T = { x0: 130, x1: 950, y0: 760, y1: 1540 };
function s5lab() {
  g.save();
  g.fillStyle = '#e9f1ff';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#c9b08a';
  g.fillRect(0, 1560, W, 360);
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 1560);
  g.lineTo(W, 1560);
  g.stroke();
  g.restore();
}
// lvl: gas surface y; show: 0..1 how visible we draw the gas
function s5tank(lvl, show, t) {
  const { x0, x1, y0, y1 } = S5T;
  g.save();
  if (lvl < y1) {
    g.beginPath();
    g.moveTo(x0, y1);
    g.lineTo(x0, lvl);
    for (let x = x0; x <= x1; x += 20)
      g.lineTo(x, lvl + Math.sin(x / 60 + t * 2) * 8);
    g.lineTo(x1, y1);
    g.closePath();
    g.fillStyle = `rgba(120,200,190,${0.08 + 0.32 * show})`;
    g.fill();
    if (show > 0.05) {
      g.setLineDash([18, 14]);
      g.strokeStyle = `rgba(40,120,120,${show})`;
      g.lineWidth = 5;
      g.beginPath();
      for (let x = x0; x <= x1; x += 20)
        g[x === x0 ? 'moveTo' : 'lineTo'](
          x,
          lvl + Math.sin(x / 60 + t * 2) * 8
        );
      g.stroke();
      g.setLineDash([]);
    }
  }
  g.fillStyle = 'rgba(200,230,255,.18)';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.strokeStyle = NAVY;
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x0, y1);
  g.lineTo(x1, y1);
  g.lineTo(x1, y0);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.8)';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(x0 + 30, y0 + 40);
  g.lineTo(x0 + 30, y0 + 200);
  g.stroke();
  g.restore();
}
function s5bub(x, y, r) {
  if (r <= 0) return;
  g.save();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  gr.addColorStop(0, 'rgba(255,255,255,.15)');
  gr.addColorStop(0.7, 'rgba(180,220,255,.25)');
  gr.addColorStop(0.9, 'rgba(255,170,230,.55)');
  gr.addColorStop(1, 'rgba(140,240,220,.8)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.strokeStyle = 'rgba(31,37,71,.7)';
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.beginPath();
  g.ellipse(x - r * 0.38, y - r * 0.4, r * 0.15, r * 0.25, -0.6, 0, 7);
  g.fill();
  g.restore();
}
// bubbles drop from above; float at lvl; grow & sink after sinkAt
const S5B = [
  [300, 0.0, 70],
  [520, 0.35, 85],
  [720, 0.7, 65],
  [850, 1.05, 55],
  [420, 1.4, 60],
];
function s5bubbles(u, start, lvl, sinkAt = 99) {
  for (const [x, d, r] of S5B) {
    const q = u - start - d;
    if (q < 0) continue;
    const s = u - sinkAt - d * 0.5,
      grow = s > 0 ? Math.min(1, s / 1.6) : 0,
      R = r * (1 + grow * 0.5);
    let y = 300 + q * 900;
    const rest = lvl - R * 0.85 + Math.sin(u * 3 + x) * 6;
    if (lvl < 1500) y = Math.min(y, rest + (q > 0 && y >= rest ? 0 : 0));
    if (y >= rest && lvl < 1500)
      y =
        rest +
        Math.sin((q - (rest - 300) / 900) * 6) *
          18 *
          Math.exp(-(q - (rest - 300) / 900) * 2);
    if (grow > 0) y = rest + grow * grow * (1540 - R - rest);
    if (y > 1540 - R) y = 1540 - R;
    s5bub(x, y, R);
  }
}
function s5sci(x, y, tilt) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 170, 110, 170, 0, Math.PI, 0);
  g.lineTo(110, 360);
  g.lineTo(-110, 360);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 76, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#6b4a3a';
  g.beginPath();
  g.arc(0, -40, 74, Math.PI, 0);
  g.fill();
  g.stroke();
  g.fillStyle = NAVY;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.arc(sd * 26, -8, 9, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.arc(0, 20, 22, 0.1, Math.PI - 0.1);
  g.stroke();
  g.save();
  g.translate(-120, 90);
  g.rotate(-tilt);
  g.fillStyle = 'rgba(210,235,255,.6)';
  g.beginPath();
  g.moveTo(-70, -90);
  g.lineTo(70, -90);
  g.lineTo(80, 90);
  g.lineTo(-80, 90);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-70, -90);
  g.lineTo(-110, -110);
  g.lineTo(-70, -60);
  g.stroke();
  g.restore();
  g.restore();
}
function s5cursor(x, y, press) {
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
function s5words(t) {
  const u = s5u(t);
  if (u < S5.rew) {
    s5lab();
    s5tank(1150, 0, t);
    s5bubbles(u + 0.9, 0, 1150);
    pair(t, 'THESE BUBBLES ARE FLOATING', -1, 'ON... NOTHING?', -1);
  } else if (u < S5.pour) {
    s5lab();
    s5tank(1150, 0, t);
    s5bubbles(3.1, 0, 1150);
    const k = (u - S5.rew) / (S5.pour - S5.rew);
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
  } else if (u < S5.heavy) {
    s5lab();
    const tilt = smooth(S5.pour + 0.3, S5.pour + 1.0, u) * 1.6,
      lvl = 1540 - 390 * smooth(S5.pour + 0.9, S5.heavy - 0.2, u);
    s5tank(lvl, 0.35, t);
    s5sci(850, 520, tilt);
    pair(
      t,
      "THE TANK ISN'T EMPTY.",
      S5.pour + 0.05,
      'SHE POURED IN AN INVISIBLE GAS.',
      S5.pour + 0.7
    );
  } else if (u < S5.float) {
    s5lab();
    const show = smooth(S5.heavy, S5.heavy + 0.8, u);
    s5tank(1150, show, t);
    pair(
      t,
      'CARBON DIOXIDE IS HEAVIER',
      S5.heavy + 0.05,
      'THAN AIR. IT SINKS LIKE WATER.',
      S5.heavy + 0.6
    );
    pill(
      'About 1.5 times as heavy as air',
      1800,
      spring(u - S5.heavy - 1.0),
      '#ffffff',
      NAVY,
      44
    );
  } else if (u < S5.sink) {
    s5lab();
    s5tank(1150, 1, t);
    s5bubbles(u, S5.float, 1150);
    pair(
      t,
      'A BUBBLE OF AIR IS LIGHTER,',
      S5.float + 0.05,
      'SO IT FLOATS ON TOP.',
      S5.float + 0.6
    );
  } else if (u < S5.sky) {
    s5lab();
    s5tank(1150, 1, t);
    s5bubbles(u, S5.float, 1150, S5.sink + 0.4);
    pair(
      t,
      'BUT THE GAS SEEPS IN,',
      S5.sink + 0.05,
      'SO THEY GROW AND SINK.',
      S5.sink + 0.6
    );
  } else {
    const k = t - S5.click;
    pair(
      t,
      k < 0 ? 'OURS FLOAT UP' : 'POP.',
      k < 0 ? S5.sky + 0.1 : S5.click + 0.05,
      k < 0 ? 'UNTIL YOU CLICK.' : '',
      k < 0 ? S5.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = s5Px;
      s5cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = s5Px;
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
      spring(t - S5.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > S5.home - 0.25 && t < S5.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - S5.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function s5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  const boing = (at) => {
    tone(520, at, 0.25, 0.05, 'sine', 780);
  };
  for (let i = 0; i < 4; i++) pluck(880 + i * 110, 0.1 + i * 0.35, 0.04);
  air(S5.rew, S5.pour - S5.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, S5.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(S5.pour + 0.9, 2.2, 300, 200, 0.07, 1);
  tone(330, S5.heavy + 0.3, 0.8, 0.05, 'sine', 160);
  S5B.forEach(([, d], i) => {
    pluck(660 + i * 110, S5.float + d + 0.5, 0.05);
    boing(S5.float + d + 0.9);
  });
  for (let i = 0; i < 5; i++)
    tone(
      500 - i * 60,
      S5.sink + 0.8 + i * 0.25,
      0.3,
      0.04,
      'sine',
      300 - i * 40
    );
  air(S5.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, S5.click - 0.03, 0.02, 0.2, 'square', 900);
  play(S5.click, 0.95);
}
const FILM = { shot: s5shot, words: s5words, sound: s5sound };
