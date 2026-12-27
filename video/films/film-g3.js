/* Film G3: The splitter stops after two splits (1 -> 2 -> 4); without a limit, split 30 = 1,073,741,824 balloons. LENGTH: 16.2 */
const G3 = {
  rew: 2.2,
  a: 2.8,
  b: 6.6,
  c: 8.6,
  sky: 12.0,
  click: 13.2,
  card: 14.2,
  home: 14.8,
  end: 16.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let g3Px = [W / 2, H / 2];
function g3u(t) {
  return t >= G3.home ? t - G3.end : t;
}
function g3shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - G3.click,
    live = t >= G3.sky && t < G3.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (G3.click - t) * 0.2
        : t - G3.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(G3.sky, G3.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  g3Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function g3bg() {
  g.save();
  g.fillStyle = '#f2f5ff';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#dfe4f5';
  g.fillRect(0, 0, W, 90);
  g.fillStyle = '#c4cbe4';
  for (let i = 0; i < 14; i++)
    g.fillRect(80, 420 + i * 100, 400 + hash(i, 3) * 500, 30);
  g.restore();
}
function g3bal(x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineJoin = 'round';
  g.lineWidth = Math.max(2, r * 0.07);
  g.strokeStyle = NAVY;
  if (r > 30) {
    g.beginPath();
    g.moveTo(0, r * 1.15);
    g.quadraticCurveTo(-r * 0.1, r * 1.6, r * 0.04, r * 2.1);
    g.stroke();
  }
  g.fillStyle = '#96e600';
  g.beginPath();
  g.ellipse(0, 0, r, r * 1.15, 0, 0, 7);
  g.fill();
  g.stroke();
  if (r > 14) {
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath();
    g.ellipse(-r * 0.35, -r * 0.45, r * 0.18, r * 0.28, -0.5, 0, 7);
    g.fill();
  }
  g.restore();
}
// a screen filled with n balloons (drawn up to a cap), packed in a grid
function g3fill(n, t) {
  const m = Math.min(n, 3000),
    cols = Math.ceil(Math.sqrt((m * W) / H)),
    rows = Math.ceil(m / cols),
    cw = W / cols,
    ch = H / rows,
    r = Math.min(cw, ch / 1.15) * 0.45;
  for (let i = 0; i < m; i++) {
    const c = i % cols,
      rr = Math.floor(i / cols);
    g3bal(cw * (c + 0.5) + Math.sin(t * 3 + i) * r * 0.1, ch * (rr + 0.5), r);
  }
}
function g3count(txt, y = 1000, size = 120) {
  g.save();
  g.font = `${size}px "Lilita One"`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.22;
  g.strokeStyle = NAVY;
  g.strokeText(txt, W / 2, y);
  g.fillStyle = '#ffd400';
  g.fillText(txt, W / 2, y);
  g.restore();
}
function g3star(x, y, k, s = 1) {
  if (k < 0 || k > 0.14) return;
  const e = 1 - Math.exp(-22 * (k + 0.02));
  g.save();
  g.lineJoin = 'round';
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  star(x, y, 220 * e * s, 120 * e * s, 13, 0.2);
  g.fillStyle = '#ffd400';
  g.fill();
  g.stroke();
  g.restore();
}
const G3X = [[540], [330, 750], [210, 430, 650, 870]],
  G3C = [G3.a + 0.6, G3.a + 1.5, G3.a + 2.3];
function g3tree(u, t) {
  const Y = 1150,
    R = [130, 110, 90];
  let pops = 0;
  for (let lv = 0; lv < 3; lv++)
    G3X[lv].forEach((x0, i) => {
      const born = lv === 0 ? -99 : G3C[lv - 1],
        died = lv < 2 ? G3C[lv] : G3C[2] + i * 0.2,
        q = u - born;
      if (u < born) return;
      if (u >= died) {
        pops++;
        g3star(x0, Y, u - died, lv === 2 ? 0.8 : 1);
        return;
      }
      const px = lv === 0 ? x0 : lv === 1 ? 540 : G3X[1][i < 2 ? 0 : 1],
        s = lv === 0 ? 1 : Math.min(1, spring(q)),
        x = px + (x0 - px) * s;
      g3bal(x, Y + Math.sin(t * 2 + i) * 12, R[lv]);
    });
  return pops;
}
function g3cursor(x, y, press) {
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
function g3words(t) {
  const u = g3u(t);
  if (u < G3.rew) {
    g3bg();
    const gen = Math.min(30, Math.floor(18 + u * 6));
    g3fill(Math.pow(2, Math.min(gen, 11)), t);
    g3count(
      Math.pow(2, gen).toLocaleString('en-US'),
      1150,
      gen > 26 ? 110 : 130
    );
    pair(t, 'IF THE SPLITTER', -1, 'NEVER STOPPED SPLITTING...', -1);
  } else if (u < G3.a) {
    g3bg();
    g3fill(2048, t);
    g3count('1,073,741,824', 1150, 110);
    const k = (u - G3.rew) / (G3.a - G3.rew);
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
  } else if (u < G3.c) {
    g3bg();
    const pops = g3tree(u, t);
    g3count(`${pops} POP${pops === 1 ? '' : 'S'}`, 1600, 90);
    const cl = G3C.find((c) => u > c - 0.5 && u < c + 0.1);
    if (cl) {
      const x = cl === G3C[0] ? 540 : cl === G3C[1] ? 330 : 210;
      g3cursor(x + 20, 1180, u > cl - 0.08);
    }
    if (u < G3.b)
      pair(
        t,
        'ONE SPLITTER: 1, THEN 2, THEN 4.',
        G3.a + 0.05,
        'THAT IS 7 BALLOONS, 7 POPS.',
        G3.a + 2.6
      );
    else
      pair(
        t,
        'THEN IT STOPS.',
        G3.b + 0.05,
        'TWO SPLITS, NO MORE.',
        G3.b + 0.5
      );
    if (u >= G3.b)
      pill(
        'maxSplits = 2 in the open-source code',
        1800,
        spring(u - G3.b - 0.6),
        '#ffffff',
        NAVY,
        42
      );
  } else if (u < G3.sky) {
    g3bg();
    const q = smooth(G3.c + 0.3, G3.sky - 0.6, u),
      gen = Math.floor(5 + q * 25);
    g3fill(Math.pow(2, Math.min(gen, 11)), t);
    g3count(
      Math.pow(2, gen).toLocaleString('en-US'),
      1150,
      gen > 26 ? 110 : 130
    );
    pair(
      t,
      'WITHOUT THAT LIMIT,',
      G3.c + 0.05,
      `SPLIT ${gen} WOULD MEAN:`,
      G3.c + 0.4
    );
    pill(
      'Split 30 alone: over a billion balloons',
      1800,
      spring(u - G3.c - 2.2),
      '#ffffff',
      NAVY,
      42
    );
  } else {
    const k = t - G3.click;
    pair(
      t,
      k < 0 ? 'TWO SPLITS' : 'POP.',
      k < 0 ? G3.sky + 0.1 : G3.click + 0.05,
      k < 0 ? 'IS PLENTY.' : '',
      k < 0 ? G3.sky + 0.5 : 99
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = g3Px;
      g3cursor(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = g3Px;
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
      spring(t - G3.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > G3.home - 0.25 && t < G3.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - G3.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function g3sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), 0.003);
  };
  for (let i = 0; i < 12; i++)
    tone(400 + i * 60, i * 0.17, 0.12, 0.04, 'square', 420 + i * 60);
  air(G3.rew, G3.a - G3.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, G3.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  G3C.forEach((c, i) => {
    tone(1800, c - 0.03, 0.02, 0.15, 'square', 900);
    play(c, 0.7, 1.1 + i * 0.05);
  });
  for (let i = 1; i < 4; i++) play(G3C[2] + i * 0.2, 0.6, 1.2 + i * 0.05);
  for (const [f, d] of [
    [523, 0],
    [392, 0.2],
  ])
    pluck(f, G3.b + 0.2 + d, 0.07);
  for (let i = 0; i < 30; i++)
    tone(
      300 + i * 30,
      G3.c + 0.3 + i * 0.09,
      0.08,
      0.035,
      'square',
      320 + i * 30
    );
  air(G3.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, G3.click - 0.03, 0.02, 0.2, 'square', 900);
  play(G3.click, 0.95);
}
const FILM = { shot: g3shot, words: g3words, sound: g3sound };
