/* Film TEMPLATE-LAPTOP: a student at a laptop pops a red balloon that floats over the page. Copy this file for a scene in the room. LENGTH: 3 */
const TL = { move: 0, click: 2, end: 3 };

function tlshot(t) {
  const k = t - TL.click;
  LIGHT.set(-0.55, 0.75, 0.5).normalize();
  RES.set(W, H);
  // the page on the laptop
  setSky({ a: POP + k, k, dx: -0.5, dy: 0.9 }); // up and left, so the head does not hide it
  plainPop();
  burst.visible = k >= 0 && k < 0.12;
  burst.position.set(hero.position.x, hero.position.y, 1.2);
  wideCam.position.set(0, 0.12, 9.6);
  wideCam.lookAt(0, 0, 0);
  wideCam.updateMatrixWorld();
  RES.set(3072, 1920);
  renderer.setRenderTarget(screenRT);
  renderer.clear();
  renderer.render(scene, wideCam);
  RES.set(W, H);
  // the pointer glides to the balloon and stays there
  const c = hero.position.clone().project(wideCam);
  const u = smooth(TL.move, TL.click - 0.2, t);
  cursor.position.x = THREE.MathUtils.lerp(1.2, (c.x * PW) / 2 + 0.09, u);
  cursor.position.y = THREE.MathUtils.lerp(-0.7, (c.y * PH) / 2 - 0.1, u);
  cursor.visible = true;
  // the click: pointer and hand go down for a moment
  const press = smooth(-0.1, 0, k) * (1 - smooth(0.06, 0.2, k));
  cursor.scale.setScalar(1.1 - press * 0.25);
  arms.position.y = -1.02 - press * 0.05;
  // the room, from behind
  drawRain(t);
  behind.visible = false;
  backdrop.visible = true;
  student.visible = true;
  student.userData.face.visible = false;
  hands.forEach((h) => {
    h.visible = true;
  });
  laptop.position.set(0, 0, 0);
  student.position.set(0, -0.2, 4.6);
  roomCam.near = 4;
  roomCam.position.set(0, 2.4, 13.6);
  roomCam.lookAt(0, 0.1, 0);
  roomCam.updateProjectionMatrix();
  return [room, roomCam];
}

function tlwords(t) {
  pair(t, 'ONE BALLOON.', -1, 'ONE CLICK.', -1);
}

function tlsound({ ac, bufs, tone, master }) {
  const s = ac.createBufferSource(),
    e = ac.createGain();
  s.buffer = bufs['balloons/default/pop.mp3']; // the red balloon's own pop; buf is the Christmas one
  e.gain.value = 0.95;
  s.connect(e).connect(master);
  s.start(TL.click, 0.03); // this recording begins with 0.03 s of silence
  tone(1800, TL.click - 0.03, 0.02, 0.2, 'square', 900); // the mouse click
}

const FILM = {
  shot: tlshot,
  words: tlwords,
  sound: tlsound,
  sounds: ['balloons/default/pop.mp3'],
};
