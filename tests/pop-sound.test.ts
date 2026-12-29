import fetchMock from 'jest-fetch-mock';
import PopSound from '@/pop-sound';

fetchMock.enableMocks();

const SAMPLE_RATE = 1000;

/** 100 ms of silence, then sound. */
const buffer = {
  sampleRate: SAMPLE_RATE,
  getChannelData: () => new Float32Array(200).fill(0.8, 100),
};

describe('PopSound', () => {
  let sources: Array<{ start: jest.Mock; onended?: () => void }>;
  let contexts: Array<{ close: jest.Mock }>;
  let decodeAudioData: jest.Mock;
  let fallback: HTMLAudioElement;
  let url: string;
  let count = 0;

  const setActive = (hasBeenActive: boolean) =>
    Object.defineProperty(navigator, 'userActivation', {
      configurable: true,
      value: { hasBeenActive },
    });

  beforeEach(() => {
    fetchMock.resetMocks();
    url = `pop-${count++}.mp3`;
    sources = [];
    contexts = [];
    decodeAudioData = jest.fn(async () => buffer);
    fallback = document.createElement('audio');
    fallback.play = jest.fn(async () => {});
    setActive(true);
    Object.assign(globalThis, {
      OfflineAudioContext: jest.fn(() => ({ decodeAudioData })),
      AudioContext: jest.fn(() => {
        const context = {
          state: 'running',
          resume: jest.fn(async () => {}),
          close: jest.fn(async () => {}),
          createGain: () => ({ gain: { value: 1 }, connect: jest.fn() }),
          createBufferSource: () => {
            const source = {
              connect: jest.fn((node) => node),
              start: jest.fn(),
            };
            sources.push(source);
            return source;
          },
        };
        contexts.push(context);
        return context;
      }),
    });
  });

  test('opens the audio output while loading, not when playing', async () => {
    const sound = new PopSound(fallback);
    await sound.load(url, 0.5);
    expect(contexts).toHaveLength(1);

    sound.play();
    expect(contexts).toHaveLength(1);
    sources[0].onended?.();
  });

  test('skips the silence at the start of the file', async () => {
    const sound = new PopSound(fallback);
    await sound.load(url, 0.5);
    sound.play();

    expect(sources[0].start).toHaveBeenCalledWith(0, 0.1);
    sources[0].onended?.();
  });

  test('waits for the user before opening the audio output', async () => {
    setActive(false);
    const sound = new PopSound(fallback);
    await sound.load(url, 0.5);
    expect(contexts).toHaveLength(0);

    setActive(true);
    await sound.warmUp();
    expect(contexts).toHaveLength(1);
    sound.release();
  });

  test('closes the audio output after the sound has finished', async () => {
    const sound = new PopSound(fallback);
    await sound.load(url, 0.5);
    sound.play();
    sound.release();
    expect(contexts[0].close).not.toHaveBeenCalled();

    sources[0].onended?.();
    expect(contexts[0].close).toHaveBeenCalledTimes(1);
  });

  test('keeps the audio output open for another balloon', async () => {
    const first = new PopSound(fallback);
    const second = new PopSound(fallback);
    await first.load(url, 0.5);
    await second.load(url, 0.5);
    expect(contexts).toHaveLength(1);
    expect(decodeAudioData).toHaveBeenCalledTimes(1);

    first.release();
    expect(contexts[0].close).not.toHaveBeenCalled();
    second.release();
    expect(contexts[0].close).toHaveBeenCalledTimes(1);
  });

  test('does not throw when the audio output fails', async () => {
    setActive(false);
    const sound = new PopSound(fallback);
    await sound.load(url, 0.5);
    (globalThis.AudioContext as jest.Mock).mockImplementation(() => {
      throw new Error('no audio device');
    });

    expect(() => sound.play()).not.toThrow();
  });

  test('plays the audio element when decoding fails', async () => {
    decodeAudioData.mockRejectedValue(new Error('unsupported'));
    const sound = new PopSound(fallback);
    const loading = sound.load(url, 0.5);
    setTimeout(() => fallback.dispatchEvent(new Event('canplaythrough')), 20);
    await loading;
    sound.play();

    expect(fallback.play).toHaveBeenCalledTimes(1);
    expect(fallback.volume).toBe(0.5);
  });
});
