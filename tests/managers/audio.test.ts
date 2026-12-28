let play: jest.Mock;

beforeEach(() => {
  jest.resetModules();
  play = jest.fn().mockResolvedValue(undefined);
  window.HTMLMediaElement.prototype.play = play;
  delete (window as any).AudioContext;
  delete (globalThis as any).AudioContext;
  delete (globalThis as any).popALoonAudio;
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('falls back to media volume when Web Audio is unavailable', async () => {
  const { playSound } = await import('@/managers/audio');
  const audio = new Audio();

  await playSound(audio, 0.35);

  expect(audio.volume).toBe(0.35);
  expect(play).toHaveBeenCalledTimes(1);
});

test('resumes Web Audio and applies gain before playback', async () => {
  const gain = { value: 0 };
  const resume = jest.fn().mockResolvedValue(undefined);
  const start = jest.fn();
  class AudioContextMock {
    state = 'suspended';
    destination = {};
    resume = resume;
    createGain() {
      return { gain, connect: jest.fn() };
    }
    createBufferSource() {
      return { connect: jest.fn(), start };
    }
    decodeAudioData() {
      return Promise.resolve({});
    }
  }
  (window as any).AudioContext = AudioContextMock;
  (globalThis as any).AudioContext = AudioContextMock;
  (globalThis as any).fetch = jest.fn().mockResolvedValue({
    ok: true,
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)),
  });

  const { playSound } = await import('@/managers/audio');
  const audio = new Audio();
  audio.src = 'pop.mp3';
  await playSound(audio, 0.6);

  expect(resume).toHaveBeenCalledTimes(1);
  expect(gain.value).toBe(0.6);
  expect(start).toHaveBeenCalledTimes(1);
  expect(play).not.toHaveBeenCalled();
});

test('falls back to the media element when Web Audio loading fails', async () => {
  class AudioContextMock {
    state = 'running';
    destination = {};
    createGain() {
      return { gain: { value: 0 }, connect: jest.fn() };
    }
    createBufferSource() {
      return { connect: jest.fn(), start: jest.fn() };
    }
  }
  (window as any).AudioContext = AudioContextMock;
  (globalThis as any).AudioContext = AudioContextMock;
  (globalThis as any).fetch = jest
    .fn()
    .mockRejectedValue(new Error('decode failed'));

  const { playSound } = await import('@/managers/audio');
  const audio = new Audio();
  audio.src = 'pop.mp3';
  await playSound(audio, 0.45);

  expect(audio.volume).toBe(0.45);
  expect(play).toHaveBeenCalledTimes(1);
});

test('audio rejection does not escape', async () => {
  play.mockRejectedValue(new Error('NotAllowedError'));
  const { playSound } = await import('@/managers/audio');

  await expect(playSound(new Audio(), 0.5)).resolves.toBeUndefined();
});
