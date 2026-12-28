/** Samples quieter than this part of the loudest one count as silence. */
const SILENCE_THRESHOLD = 0.05;

type Sound = {
  buffer: AudioBuffer;
  /** The silence at the start of the file in seconds, which is skipped. */
  offset: number;
};

/** The decoded sounds, so a splitter's children don't decode theirs again. */
const sounds = new Map<string, Promise<Sound>>();

/** The one audio output, open for as long as a balloon holds on to it. */
let context: AudioContext | null = null;
const holders = new Set<PopSound>();

function getLeadingSilence(buffer: AudioBuffer): number {
  const samples = buffer.getChannelData(0);
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const start = samples.findIndex(
    (sample) => Math.abs(sample) > peak * SILENCE_THRESHOLD
  );
  return Math.max(0, start) / buffer.sampleRate;
}

async function decode(url: string): Promise<Sound> {
  const response = await fetch(url);
  const data = await response.arrayBuffer();
  // An offline context can decode before the user has interacted with the page
  const buffer = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(
    data
  );
  return { buffer, offset: getLeadingSilence(buffer) };
}

function loadSound(url: string): Promise<Sound> {
  let sound = sounds.get(url);
  if (!sound) {
    sound = decode(url);
    sounds.set(url, sound);
    sound.catch(() => sounds.delete(url));
  }
  return sound;
}

/**
 * A sound that plays at the moment of the pop.
 *
 * Browsers close the audio output of an idle <audio> element, and opening it
 * again takes about 300 ms. So the sound is decoded up front and the output is
 * kept open until the balloon is gone.
 */
export default class PopSound {
  private sound: Sound | null = null;
  private volume = 1;
  private playing = false;

  /**
   * @param fallback Plays the sound when the browser can't decode it.
   */
  constructor(private readonly fallback: HTMLAudioElement) {}

  /** Resolves when the sound can play without delay. */
  public async load(url: string, volume: number): Promise<void> {
    this.volume = volume;
    this.fallback.volume = volume;
    try {
      this.sound = await loadSound(url);
    } catch {
      await new Promise((resolve, reject) => {
        this.fallback.addEventListener('canplaythrough', resolve);
        this.fallback.addEventListener('error', reject);
        this.fallback.preload = 'auto';
        this.fallback.src = url;
      });
      return;
    }
    await this.warmUp();
  }

  /**
   * Open the audio output. Browsers only allow this once the user has
   * interacted with the page, so until then this does nothing.
   */
  public async warmUp(): Promise<void> {
    if (!this.sound || !navigator.userActivation?.hasBeenActive) return;
    await this.open().resume();
  }

  /** Never throws: a pop has to count, also without sound. */
  public play(): void {
    try {
      if (this.sound) this.playSound(this.sound);
      else this.fallback.play()?.catch(() => {});
    } catch {
      this.playing = false;
    }
  }

  private playSound({ buffer, offset }: Sound): void {
    const output = this.open();
    const source = output.createBufferSource();
    source.buffer = buffer;
    const gain = output.createGain();
    gain.gain.value = this.volume;
    source.connect(gain).connect(output.destination);
    source.onended = () => {
      this.playing = false;
      this.release();
    };
    this.playing = true;
    if (output.state !== 'running') output.resume().catch(() => {});
    source.start(0, offset);
  }

  /** Let go of the audio output, after the sound if it is playing. */
  public release(): void {
    if (this.playing || !holders.delete(this) || holders.size > 0) return;
    context?.close().catch(() => {});
    context = null;
  }

  private open(): AudioContext {
    context ??= new AudioContext();
    holders.add(this);
    return context;
  }
}
