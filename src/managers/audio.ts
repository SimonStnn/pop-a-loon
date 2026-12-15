import log from '@/managers/log';

let context: AudioContext | undefined;
let gain: GainNode | undefined;
const buffers = new Map<string, Promise<AudioBuffer>>();

function getAudioContext(volume: number) {
  context ??= new AudioContext();
  if (!gain) {
    gain = context.createGain();
    gain.connect(context.destination);
  }
  gain.gain.value = volume;
  return context;
}

async function getBuffer(audioContext: AudioContext, url: string) {
  let buffer = buffers.get(url);
  if (!buffer) {
    buffer = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load pop sound');
        return response.arrayBuffer();
      })
      .then((data) => audioContext.decodeAudioData(data));
    buffers.set(url, buffer);
  }

  try {
    return await buffer;
  } catch (error) {
    buffers.delete(url);
    throw error;
  }
}

export async function playSound(element: HTMLAudioElement, volume: number) {
  if (typeof window.AudioContext !== 'function') {
    try {
      element.volume = volume;
      await element.play();
    } catch (error) {
      log.softwarn('Unable to play pop sound', error);
    }
    return;
  }

  try {
    const audioContext = getAudioContext(volume);
    if (audioContext.state !== 'running') {
      // This must be called directly from the user's click/tap handler.
      await audioContext.resume();
    }

    const source = audioContext.createBufferSource();
    source.buffer = await getBuffer(audioContext, element.src);
    source.connect(gain!);
    source.start();
  } catch (error) {
    log.softwarn('Web Audio failed, using media element fallback', error);
    try {
      element.volume = volume;
      await element.play();
    } catch (fallbackError) {
      // A blocked or failed sound must never prevent the visual pop or score.
      log.softwarn('Unable to play pop sound', fallbackError);
    }
  }
}
