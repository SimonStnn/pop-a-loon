/* Film B5: A stick through a balloon, and no pop. LENGTH: 20 */
const B5 = {
  rew: 2.2,
  poke: 3.0,
  bang: 5.0,
  back: 6.0,
  why: 6.4,
  slide: 11.0,
  room: 14.2,
  click: 16.4,
  home: 18.4,
  end: 20,
};
function plainPop() {
  hat.visible = false;
  for (const s of [puffs, balls, flakes]) {
    s.m.visible = false;
    if (s.l) s.l.visible = false;
  }
}
const stick = new THREE.Group();
scene.add(stick);
{
  const wood = toon('#e8b878', '#b98546', { glow: '#f5d3a0', cut: 0 });
  add(
    stick,
    new THREE.ConeGeometry(0.03, 0.14, 16),
    wood,
    [0, -0.07, 0],
    4
  ).rotation.x = Math.PI;
  add(
    stick,
    new THREE.CylinderGeometry(0.03, 0.03, 5, 16),
    wood,
    [0, -2.64, 0],
    4
  );
}
stick.children[0].rotation.x = 0;
function dims() {
  const b = new THREE.Box3().setFromObject(hero.children[0] || hero),
    r = (b.max.x - b.min.x) / 2;
  return {
    x: hero.position.x,
    y: hero.position.y,
    z: hero.position.z,
    r,
    top: b.max.y,
    knot: b.min.y,
  };
}
function b5shot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  stick.visible = false;
  if (t >= B5.room && t < B5.home) {
    // the laptop: one click is enough
    const k = t - B5.click;
    setSky({ a: t - B5.click + POP, k, wide: 2, z: 9.6 });
    plainPop();
    burst.visible = k >= 0 && k < 0.12;
    burst.position.set(hero.position.x, hero.position.y, 1.2);
    burst.scale.setScalar(1 - Math.exp(-22 * (k + 0.02)));
    wideCam.position.set(0, 0.12, 9.6);
    wideCam.lookAt(0, 0, 0);
    wideCam.updateMatrixWorld();
    RES.set(3072, 1920);
    renderer.setRenderTarget(screenRT);
    renderer.clear();
    renderer.render(scene, wideCam);
    RES.set(W, H);
    drawRain(t);
    behind.visible = false;
    backdrop.visible = true;
    student.userData.face.visible = false;
    hands.forEach((h) => {
      h.visible = true;
    });
    student.visible = true;
    laptop.position.set(0, 0, 0);
    student.position.set(0, -0.2, 4.6);
    const c = hero.position.clone().project(wideCam),
      px = (c.x * PW) / 2,
      py = (c.y * PH) / 2,
      u = smooth(B5.room + 0.4, B5.click - 0.3, t),
      press =
        smooth(B5.click - 0.1, B5.click, t) *
        (1 - smooth(B5.click + 0.06, B5.click + 0.2, t));
    cursor.visible = true;
    cursor.position.x = THREE.MathUtils.lerp(0.95, px + 0.06, u) + 0.09;
    cursor.position.y =
      THREE.MathUtils.lerp(-0.75, py, u) - 0.1 + Math.sin(u * 3.14) * 0.14;
    cursor.scale.setScalar(1.1 - press * 0.25);
    arms.position.y = -1.02 - press * 0.05;
    const z = 13.6 - 1.4 * smooth(B5.room, B5.click, t);
    roomCam.near = clamp((z - 5.4) * 0.8, 0.3, 4);
    roomCam.position.set(0, 2.4, z);
    roomCam.lookAt(0, 0.1, 0);
    roomCam.updateProjectionMatrix();
    return [room, roomCam];
  }
  const popped = t >= B5.poke && t < B5.back,
    k = popped ? t - B5.bang : -9;
  setSky({ a: popped ? t - B5.bang + POP : -5, k, s: 1.15 });
  plainPop();
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  burst.scale.setScalar(1.15 * (1 - Math.exp(-22 * (k + 0.02))));
  const d = dims(),
    through = (p, wig) => {
      stick.visible = true;
      stick.rotation.set(0, 0, wig);
      stick.position.set(
        d.x + Math.sin(wig) * -0.4,
        d.knot - 0.9 + p * (d.top - d.knot + 1.5),
        d.z + 0.05
      );
    };
  if (t < B5.rew)
    through(1, Math.sin(t * 7) * 0.04 * Math.exp(-1.2 * t) + 0.02);
  else if (t >= B5.home) through(smooth(B5.home + 0.2, B5.end - 0.3, t), 0.02);
  else if (t >= B5.poke && t < B5.bang + 0.05) {
    stick.visible = true;
    stick.rotation.set(0, 0, Math.PI / 2);
    const tip = d.x + d.r * 0.98,
      f = clamp((t - B5.poke - 0.1) / (B5.bang - B5.poke - 0.1));
    stick.position.set(
      THREE.MathUtils.lerp(d.x + d.r + 0.7, tip, f * (2 - f)),
      d.y + 0.05,
      d.z + 0.05
    );
  } else if (t >= B5.slide)
    through(smooth(B5.slide + 0.4, B5.room - 0.6, t), 0.02);
  const shake = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.06 * (1 - k / 0.3) : 0;
  cam.position.set(shake, 0.12 + shake, 9.6);
  cam.lookAt(shake, shake, 0);
  return [scene, cam];
}
function zones(t) {
  // where the rubber is tight and where it is not
  const k =
    smooth(B5.why + 0.3, B5.why + 1.0, t) *
    (1 - smooth(B5.slide + 0.6, B5.slide + 1.2, t));
  if (k <= 0.01) return;
  const d = dims(),
    P = (x, y) => {
      const v = new THREE.Vector3(x, y, d.z).project(cam);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
    };
  const [cx, cy] = P(d.x, d.y + (d.top - d.y) * 0.05),
    [, ty] = P(d.x, d.top),
    [, ky] = P(d.x, d.knot),
    [rx] = P(d.x + d.r, d.y),
    rw = rx - cx;
  g.save();
  g.globalAlpha = k;
  g.lineWidth = 10;
  g.strokeStyle = NAVY;
  g.lineJoin = 'round';
  g.fillStyle = 'rgba(255,80,89,0.55)';
  g.beginPath();
  g.ellipse(cx, cy, rw * 1.02, rw * 0.42, 0, 0, 7);
  g.fill();
  g.setLineDash([22, 16]);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = 'rgba(40,200,64,0.6)';
  for (const y of [ty + rw * 0.18, ky - rw * 0.05]) {
    g.beginPath();
    g.arc(cx, y, rw * 0.3, 0, 7);
    g.fill();
    g.stroke();
  }
  const tag = (s, x, y, bg) => {
    g.font = '600 40px Fredoka';
    const w = g.measureText(s).width + 50;
    g.beginPath();
    g.roundRect(x - w / 2, y - 34, w, 68, 34);
    g.fillStyle = bg;
    g.fill();
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = NAVY;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s, x, y + 2);
  };
  tag('TIGHT', cx, cy, '#ff7f86');
  tag('LOOSER', cx + rw * 0.85, ty + rw * 0.18, '#8fe3a0');
  tag('LOOSER', cx + rw * 0.85, ky - rw * 0.05, '#8fe3a0');
  g.restore();
}
function b5words(t) {
  if (t < B5.rew) pair(t, 'A STICK WENT THROUGH', -1, "AND IT DIDN'T POP.", -1);
  else if (t < B5.poke) {
    const k = (t - B5.rew) / (B5.poke - B5.rew);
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
  } else if (t < B5.why)
    pair(t, 'POKE THE MIDDLE...', B5.poke + 0.1, 'BANG.', B5.bang + 0.02);
  else if (t < B5.slide) {
    pair(t, 'THE MIDDLE IS', B5.why + 0.1, 'STRETCHED TIGHT.', B5.why + 0.5);
    zones(t);
  } else if (t < B5.room) {
    pair(
      t,
      'SO GO IN AT THE KNOT',
      B5.slide + 0.1,
      'AND OUT AT THE TOP.',
      B5.slide + 0.6
    );
    zones(t);
  } else if (t < B5.home) {
    pair(t, 'JUST WANT THE POP?', B5.room + 0.1, 'ONE CLICK.', B5.room + 0.6);
    pill(
      'Pop-a-loon · free for Chrome + Firefox, on your laptop',
      1700,
      spring(t - B5.click - 0.4),
      '#ffd400',
      NAVY,
      38
    );
  } else
    pair(
      t,
      'A STICK WENT THROUGH',
      B5.home + 0.15,
      "AND IT DIDN'T POP.",
      B5.home + 0.4
    );
  pill(
    'If you try it: wear safety glasses',
    1720,
    t > B5.why && t < B5.room ? spring(t - B5.why - 1.4) : 0,
    '#ffffff',
    NAVY,
    36
  );
}
function b5sound({ ac, buf, tone, air, pluck, master }) {
  const play = (at, v) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = buf;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(at, 0.003);
  };

  const creak = (from, len) => {
    for (let i = 0; i < len * 9; i++)
      tone(
        170 + 60 * Math.sin(i * 1.7),
        from + i / 9,
        0.08,
        0.03,
        'sawtooth',
        150
      );
  };
  creak(0.0, 0.8);
  air(B5.rew, B5.poke - B5.rew, 4200, 500, 0.16, 2);
  for (let i = 0; i < 8; i++)
    tone(
      500 + i * 90,
      B5.poke + 0.6 + i * 0.17,
      0.1,
      0.04 + i * 0.006,
      'square'
    );
  play(B5.bang, 0.95);
  tone(60, B5.bang, 0.35, 0.3, 'sine', 35);
  tone(300, B5.back, 0.3, 0.08, 'triangle', 600);
  creak(B5.slide + 0.4, B5.room - B5.slide - 1);
  [523, 659, 784].forEach((f, i) => pluck(f, B5.room - 0.5 + i * 0.12, 0.09));
  tone(1800, B5.click - 0.03, 0.02, 0.15, 'square', 900);
  play(B5.click, 0.6);
  [523, 659, 784, 1047].forEach((f, i) =>
    pluck(f, B5.click + 0.4 + i * 0.1, 0.09)
  );
  creak(B5.home + 0.2, 1.4);
}
const FILM = { shot: b5shot, words: b5words, sound: b5sound };
