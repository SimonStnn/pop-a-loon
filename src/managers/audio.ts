import log from '@/managers/log';

type AudioState = {
  context?: AudioContext;
  gain?: GainNode;
  buffers: Map<string, Promise<AudioBuffer>>;
};

// On globalThis, because every spawn runs the content script again in the same
// page: a module variable would leave an open AudioContext behind each time.
const audio: AudioState = ((globalThis as any).popALoonAudio ??= {
  buffers: new Map(),
});

function getAudioContext(volume: number) {
  audio.context ??= new AudioContext();
  if (!audio.gain) {
    audio.gain = audio.context.createGain();
    audio.gain.connect(audio.context.destination);
  }
  audio.gain.gain.value = volume;
  return audio.context;
}

async function getBuffer(audioContext: AudioContext, url: string) {
  let buffer = audio.buffers.get(url);
  if (!buffer) {
    buffer = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load pop sound');
        return response.arrayBuffer();
      })
      .then((data) => audioContext.decodeAudioData(data));
    audio.buffers.set(url, buffer);
  }

  try {
    return await buffer;
  } catch (error) {
    audio.buffers.delete(url);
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
    source.connect(audio.gain!);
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
