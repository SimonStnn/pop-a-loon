/* Film TEMPLATE: copy this file to films/film-<code>.js and start from here. LENGTH: 6 */
const TP = { click: 3, card: 4, end: 6 };
let tpAt = [W / 2, H / 2]; // where the balloon is in the picture, for the pointer

function tpShot(t) {
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  const k = t - TP.click;
  // a is the balloon's own clock: it pops when a reaches POP. k is the time since the pop (negative = still whole).
  setSky({ a: POP + k, k });
  plainPop();
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  const jolt = k > 0 && k < 0.3 ? Math.sin(k * 90) * 0.05 * (1 - k / 0.3) : 0;
  cam.position.set(jolt, 0.12 + jolt, 9.6);
  cam.lookAt(jolt, jolt, 0);
  cam.updateMatrixWorld();
  const p = hero.position.clone().project(cam);
  tpAt = [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
  return [scene, cam];
}

function tpWords(t) {
  const k = t - TP.click;
  if (k < 0) pair(t, 'WHITE LINE FIRST,', -1, 'THEN YELLOW.', -1);
  else pair(t, 'POP.', TP.click + 0.05, '', 99);
  const u = smooth(-1.1, -0.2, k);
  if (k > -1.1 && k < 0.5)
    cursor2d(
      THREE.MathUtils.lerp(W + 80, tpAt[0] + 30, u),
      THREE.MathUtils.lerp(1700, tpAt[1] + 20, u),
      k > -0.1 && k < 0.08
    );
  pill(
    'Pop-a-loon · free for Chrome + Firefox, on your laptop',
    1780,
    spring(t - TP.card),
    '#ffd400',
    NAVY,
    38
  );
}

function tpSound({ ac, bufs, tone, master }) {
  const s = ac.createBufferSource(),
    e = ac.createGain();
  s.buffer = bufs['balloons/default/pop.mp3'];
  e.gain.value = 0.95;
  s.connect(e).connect(master);
  s.start(TP.click, 0.03); // skip the 0.03 s of silence at the start of this recording
  tone(1800, TP.click - 0.03, 0.02, 0.2, 'square', 900); // the mouse click
}

const FILM = {
  shot: tpShot,
  words: tpWords,
  sound: tpSound,
  sounds: ['balloons/default/pop.mp3'],
};
