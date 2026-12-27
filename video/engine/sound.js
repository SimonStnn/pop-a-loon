/* Sound: the game's own recordings plus simple sounds made here. Everything is rendered offline and set to a safe volume. */
async function makeSound() {
  const ac = new OfflineAudioContext(2, Math.round(48000 * LENGTH), 48000),
    master = ac.createGain();
  master.connect(ac.destination);
  const load = async (name) =>
    ac.decodeAudioData(
      await (await fetch('/res/' + encodeURI(name))).arrayBuffer()
    );
  const buf = await load('balloons/christmas/pop.mp3'),
    bufs = {};
  for (const name of FILM.sounds || []) bufs[name] = await load(name);
  const tone = (f, at, len, vol, type = 'sine', to) => {
    const o = ac.createOscillator(),
      e = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
    e.gain.setValueAtTime(0.0001, at);
    e.gain.exponentialRampToValueAtTime(vol, at + 0.008);
    e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(e).connect(master);
    o.start(at);
    o.stop(at + len + 0.02);
  };
  const noise = ac.createBuffer(1, 48000 * 4, 48000),
    nd = noise.getChannelData(0);
  let seed = 1;
  for (let i = 0; i < nd.length; i++) {
    seed = (seed * 16807) % 2147483647;
    nd[i] = seed / 1073741823 - 1;
  }
  const air = (at, len, f0, f1, vol, q = 0.8) => {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      e = ac.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    e.gain.setValueAtTime(0.0001, at);
    e.gain.exponentialRampToValueAtTime(vol, at + len * 0.35);
    e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(e).connect(master);
    s.start(at);
    s.stop(at + len);
  };
  const pluck = (f, at, v = 0.1) => {
    tone(f, at, 0.32, v, 'triangle');
    tone(f * 2, at, 0.14, v * 0.35);
  };
  FILM.sound({ ac, buf, bufs, tone, air, pluck, master, noise });
  const done = await ac.startRendering();
  let hi = 0;
  for (let c = 0; c < 2; c++)
    for (const x of done.getChannelData(c)) hi = Math.max(hi, Math.abs(x));
  const n = Math.min(1.6, 0.89 / hi);
  for (let c = 0; c < 2; c++) {
    const d = done.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] *= n;
  }
  return done;
}

/* The finished sound as a 16-bit wav file */
function wav(audio) {
  const n = audio.length,
    bytes = new DataView(new ArrayBuffer(44 + n * 4)),
    text = (at, s) =>
      [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  bytes.setUint32(4, 36 + n * 4, true);
  text(8, 'WAVEfmt ');
  bytes.setUint32(16, 16, true);
  bytes.setUint16(20, 1, true);
  bytes.setUint16(22, 2, true);
  bytes.setUint32(24, 48000, true);
  bytes.setUint32(28, 48000 * 4, true);
  bytes.setUint16(32, 4, true);
  bytes.setUint16(34, 16, true);
  text(36, 'data');
  bytes.setUint32(40, n * 4, true);
  const sides = [audio.getChannelData(0), audio.getChannelData(1)];
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 2; c++)
      bytes.setInt16(
        44 + i * 4 + c * 2,
        Math.round(clamp(sides[c][i], -1, 1) * 32767),
        true
      );
  return bytes.buffer;
}
