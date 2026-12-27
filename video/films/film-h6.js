/* Film H6: Bubble wrap was invented as wallpaper (Fielding & Chavannes, 1957). LENGTH: 19.2 */
const H6 = {
  rew: 2.2,
  lab: 2.8,
  flop: 6.2,
  ship: 9.6,
  now: 12.4,
  sky: 14.8,
  click: 16.0,
  card: 17.0,
  home: 17.8,
  end: 19.2,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
let h6Px = [W / 2, H / 2];
function h6u(t) {
  return t >= H6.home ? t - H6.end : t;
}
function h6shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - H6.click,
    live = t >= H6.sky && t < H6.home;
  setSky({
    a: !live
      ? POP + 3
      : k < 0
        ? POP - 0.6 - (H6.click - t) * 0.2
        : t - H6.click + POP,
    k: live ? k : 3,
    dy: live ? -2.6 * (1 - smooth(H6.sky, H6.sky + 1.0, t)) : 0,
  });
  plainPop();
  hero.visible = live && k < 0.12;
  burst.visible = live && k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
  const c = (cam.updateMatrixWorld(), hero.position.clone()).project(cam);
  h6Px = [((c.x + 1) / 2) * W, ((1 - c.y) / 2) * H];
  const sh = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(sh, 0.12 + sh, 9.6);
  cam.lookAt(sh, sh, 0);
  return [scene, cam];
}
function wrap(x, y, w, h, r, popped = () => false, glint = 0) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = 'rgba(220,240,255,.55)';
  g.fillRect(x, y, w, h);
  const step = r * 2.5;
  let n = 0;
  for (let j = 0, yy = y + r * 1.2; yy < y + h + r; j++, yy += step * 0.87)
    for (
      let xx = x + r * 1.2 + ((j % 2) * step) / 2;
      xx < x + w + r;
      xx += step, n++
    ) {
      const p = popped(n, xx, yy);
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(80,120,170,.7)';
      if (p) {
        g.beginPath();
        g.moveTo(xx - r * 0.7, yy - r * 0.2);
        g.lineTo(xx - r * 0.1, yy + r * 0.3);
        g.lineTo(xx + r * 0.6, yy - r * 0.3);
        g.stroke();
        continue;
      }
      g.fillStyle = 'rgba(240,250,255,.9)';
      g.beginPath();
      g.arc(xx, yy, r, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(xx - r * 0.35, yy - r * 0.4, r * 0.22, r * 0.14, -0.6, 0, 7);
      g.fill();
    }
  if (glint) {
    const gx = x + ((glint * 900) % (w + 400)) - 200;
    const gr = g.createLinearGradient(gx - 80, 0, gx + 80, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.7)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
  }
  g.strokeStyle = NAVY;
  g.lineWidth = 8;
  g.strokeRect(x, y, w, h);
  g.restore();
}
function guy(x, y, s, shirt, face, arm) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = shirt;
  g.beginPath();
  g.ellipse(0, 150, 110, 170, 0, Math.PI, 0);
  g.lineTo(110, 330);
  g.lineTo(-110, 330);
  g.closePath();
  g.fill();
  g.stroke();
  if (arm != null) {
    g.beginPath();
    g.moveTo(70, 70);
    g.lineTo(190 + Math.cos(arm) * 40, -30 + Math.sin(arm) * 60);
    g.lineWidth = 34;
    g.stroke();
    g.strokeStyle = shirt;
    g.lineWidth = 20;
    g.stroke();
    g.strokeStyle = NAVY;
    g.lineWidth = 9;
    g.fillStyle = '#ffcfa3';
    g.beginPath();
    g.arc(190 + Math.cos(arm) * 40, -30 + Math.sin(arm) * 60, 24, 0, 7);
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#ffcfa3';
  g.beginPath();
  g.arc(0, -10, 74, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#4a3020';
  g.beginPath();
  g.arc(0, -28, 76, Math.PI * 1.05, Math.PI * 1.95);
  g.fill();
  g.fillStyle = NAVY;
  if (face === 'stare') {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -10, 12, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.moveTo(-14, 34);
    g.lineTo(14, 34);
    g.stroke();
  } else {
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.arc(sd * 26, -12, 8, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 18, 24, 0.2, Math.PI - 0.2);
    g.stroke();
  }
  g.restore();
}
function room6(t) {
  g.save();
  g.fillStyle = '#f6d9a8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ecc88e';
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.arc(60 + i * 130, 200 + (i % 2) * 60, 26, 0, 7);
    g.fill();
  }
  g.fillStyle = '#9a6a3a';
  g.fillRect(0, 1640, W, 280);
  g.fillStyle = '#7a4e28';
  g.fillRect(0, 1630, W, 20);
  g.restore();
}
function sticker(x, y, text, k, bg = '#ff5059') {
  if (k <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.rotate(-0.12);
  g.scale(k, k);
  g.fillStyle = bg;
  g.strokeStyle = NAVY;
  g.lineWidth = 9;
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(-230, -70, 460, 140, 24);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.font = '72px "Lilita One"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 6);
  g.restore();
}
function computer(x, y, s, t) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c8ccd4';
  g.beginPath();
  g.roundRect(-200, -300, 400, 600, 18);
  g.fill();
  g.stroke();
  for (const sd of [-1, 1]) {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(sd * 90, -170, 70, 0, 7);
    g.fill();
    g.stroke();
    g.save();
    g.translate(sd * 90, -170);
    g.rotate(t * 3 * sd);
    g.fillStyle = NAVY;
    for (let i = 0; i < 3; i++) {
      g.rotate((Math.PI * 2) / 3);
      g.beginPath();
      g.arc(0, -40, 12, 0, 7);
      g.fill();
    }
    g.restore();
  }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = (Math.floor(t * 6) + i) % 3 ? '#ffd400' : '#ff5059';
    g.beginPath();
    g.arc(-150 + (i % 6) * 60, 20 + Math.floor(i / 6) * 60, 14, 0, 7);
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#8a929e';
  g.fillRect(-160, 160, 320, 100);
  g.strokeRect(-160, 160, 320, 100);
  g.restore();
}
function crate(x, y, w, h) {
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.fillStyle = '#c99a5a';
  g.fillRect(x, y, w, h);
  g.strokeRect(x, y, w, h);
  g.fillStyle = '#a87a40';
  for (let i = 0; i < 4; i++) g.fillRect(x, y + 20 + i * (h / 4), w, 18);
  g.restore();
}
function greenhouse(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = NAVY;
  g.beginPath();
  g.moveTo(-300, 200);
  g.lineTo(-300, -50);
  g.lineTo(0, -250);
  g.lineTo(300, -50);
  g.lineTo(300, 200);
  g.closePath();
  g.fillStyle = 'rgba(200,240,220,.6)';
  g.fill();
  g.stroke();
  g.restore();
  wrap(x - 300 * s, y - 50 * s, 600 * s, 250 * s, 16, (n) => n % 7 === 3);
  for (let i = 0; i < 5; i++) {
    g.save();
    g.fillStyle = '#5a9a4a';
    g.beginPath();
    g.ellipse(
      x - 220 * s + i * 110 * s,
      y + 150 * s,
      30,
      50,
      0.3 * (i % 2 ? 1 : -1),
      0,
      7
    );
    g.fill();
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
function h6words(t) {
  const u = h6u(t);
  if (u < H6.rew) {
    room6(t);
    const cover = clamp((u + 1.4) / 3.2);
    wrap(80, 720, 920 * (0.55 + cover * 0.45), 860, 26, () => false, t * 0.8);
    guy(300, 1300, 1.0, '#4a7ac8', 'happy', Math.sin(u * 8) * 0.8 - 0.4);
    guy(860, 1330, 0.95, '#ff7f86', 'stare', null);
    pair(t, 'BUBBLE WRAP WAS INVENTED', -1, 'AS WALLPAPER.', -1);
  } else if (u < H6.lab) {
    room6(t);
    wrap(80, 720, 920, 860, 26);
    guy(300, 1300, 1.0, '#4a7ac8', 'happy', 0);
    guy(860, 1330, 0.95, '#ff7f86', 'stare', null);
    const k = (u - H6.rew) / (H6.lab - H6.rew);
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
  } else if (u < H6.flop) {
    g.save();
    g.fillStyle = '#e8eef6';
    g.fillRect(0, 0, W, H);
    g.restore();
    const q = smooth(H6.lab + 0.6, H6.flop - 0.8, u);
    g.save();
    g.fillStyle = '#8a929e';
    g.strokeStyle = NAVY;
    g.lineWidth = 10;
    g.fillRect(300, 780, 480, 120);
    g.strokeRect(300, 780, 480, 120);
    g.fillStyle = '#ff5059';
    g.fillRect(300, 1300, 480, 120);
    g.strokeRect(300, 1300, 480, 120);
    g.restore();
    for (const [i, c] of [
      ['#9fd8ff', 0],
      ['#ffc2d0', 1],
    ].map((c, i) => [i, c[0]])) {
      if (q < 0.5) {
        g.save();
        g.fillStyle = c;
        g.globalAlpha = 0.8;
        g.fillRect(-200 + q * 2 * 520 + i * 30, 960 + i * 50, 520, 280);
        g.restore();
      }
    }
    if (q >= 0.5) wrap(280, 940, 520, 320, 24, () => false, t);
    guy(160, 1500, 0.7, '#ffffff', 'happy', null);
    guy(920, 1500, 0.7, '#ffffff', 'happy', null);
    pair(
      t,
      'NEW JERSEY, 1957:',
      H6.lab + 0.05,
      'TWO SHOWER CURTAINS, SEALED.',
      H6.lab + 0.45
    );
  } else if (u < H6.ship) {
    g.save();
    g.fillStyle = '#e8eef6';
    g.fillRect(0, 0, W, H);
    g.restore();
    const second = u > H6.flop + 1.7;
    if (!second) {
      wrap(190, 760, 700, 640, 24);
      sticker(540, 1080, 'SALE: 0 SOLD', spring(u - H6.flop - 0.5));
    } else {
      greenhouse(540, 1200, 1.4);
      sticker(540, 1550, 'FLOP AGAIN', spring(u - H6.flop - 2.2), '#7f6bd0');
    }
    pair(
      t,
      second ? 'AS GREENHOUSE INSULATION:' : 'AS WALLPAPER:',
      second ? H6.flop + 1.75 : H6.flop + 0.05,
      second ? 'ALSO A FLOP.' : 'A FLOP.',
      second ? H6.flop + 2.1 : H6.flop + 0.45
    );
  } else if (u < H6.now) {
    g.save();
    g.fillStyle = '#e8eef6';
    g.fillRect(0, 0, W, H);
    g.restore();
    const d = 1 - smooth(H6.ship + 0.2, H6.ship + 1.2, u);
    crate(220, 1180, 640, 460);
    computer(540, 1080 - d * 260, 0.9, t);
    wrap(220, 1180, 640, 300, 22);
    crate(220, 1440, 640, 200);
    pair(
      t,
      'THEN A COMPUTER MAKER',
      H6.ship + 0.05,
      'HAD TO SHIP COMPUTERS.',
      H6.ship + 0.45
    );
    pill('Around 1960', 1800, spring(u - H6.ship - 1.4), '#ffffff', NAVY, 44);
  } else if (u < H6.sky) {
    g.save();
    g.fillStyle = '#e8eef6';
    g.fillRect(0, 0, W, H);
    g.restore();
    const q = u - H6.now;
    wrap(60, 700, 960, 1000, 40, (n) => hash(n, 77) * 2.2 < q - 0.2);
    const pops = [];
    for (let n = 0; n < 60; n++) {
      const at = hash(n, 77) * 2.2 + 0.2,
        k = q - at;
      if (k > 0 && k < 0.18) pops.push(n);
    }
    pops.forEach((n) => {
      const x = 120 + hash(n, 78) * 840,
        y = 760 + hash(n, 79) * 880;
      g.save();
      g.lineJoin = 'round';
      g.strokeStyle = NAVY;
      g.lineWidth = 6;
      star(x, y, 70, 40, 9, 0.2);
      g.fillStyle = '#ffd400';
      g.fill();
      g.stroke();
      g.restore();
    });
    pair(t, 'NOW EVERYONE', H6.now + 0.05, 'POPS IT.', H6.now + 0.4);
  } else {
    const k = t - H6.click;
    pair(
      t,
      k < 0 ? 'THEY WANTED A WALL' : 'YOUR SCREEN,',
      k < 0 ? H6.sky + 0.1 : H6.click + 0.05,
      k < 0 ? 'YOU COULD POP...' : 'ANYWAY.',
      k < 0 ? H6.sky + 0.5 : H6.click + 0.3
    );
    if (k > -1.1 && k < 0.5) {
      const uu = smooth(-1.1, -0.2, k),
        [x, y] = h6Px;
      cursor2d(
        THREE.MathUtils.lerp(W + 80, x + 30, uu),
        THREE.MathUtils.lerp(1700, y + 20, uu),
        k > -0.1 && k < 0.08
      );
    }
    if (k >= 0 && k < 0.11) {
      const e = 1 - Math.exp(-22 * (k + 0.02)),
        [x, y] = h6Px;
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
      spring(t - H6.card),
      '#ffd400',
      NAVY,
      38
    );
  }
  if (t > H6.home - 0.25 && t < H6.home + 0.3) {
    g.save();
    g.globalAlpha = 1 - Math.abs(t - H6.home) / 0.3;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
function h6sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v, rate = 1) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = rate;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  for (let i = 0; i < 6; i++) air(0.1 + i * 0.32, 0.22, 1800, 900, 0.05, 1);
  air(H6.rew, H6.lab - H6.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 7; i++)
    tone(1600 - i * 120, H6.rew + i * 0.08, 0.07, 0.05, 'square', 900 - i * 60);
  air(H6.lab + 0.6, 1.4, 400, 900, 0.06, 1);
  tone(160, H6.lab + 2.0, 0.3, 0.12, 'sine', 90);
  tone(300, H6.flop + 0.5, 0.25, 0.08, 'triangle', 200);
  tone(280, H6.flop + 2.2, 0.35, 0.08, 'triangle', 160);
  tone(120, H6.ship + 1.2, 0.3, 0.25, 'sine', 60);
  for (let i = 0; i < 10; i++)
    tone(800 + (i % 3) * 200, H6.ship + 1.5 + i * 0.12, 0.04, 0.03, 'square');
  for (let n = 0; n < 60; n++)
    play(H6.now + hash(n, 77) * 2.2 + 0.2, 0.18, 2.2 + hash(n, 80));
  air(H6.sky, 1.0, 500, 2200, 0.12, 1.4);
  tone(1800, H6.click - 0.03, 0.02, 0.2, 'square', 900);
  play(H6.click, 0.95);
}
const FILM = { shot: h6shot, words: h6words, sound: h6sound };
