# Sound

**Films contain sound effects only.** Music is chosen per post in the app, because the platform's own commercial library is licensed for that use and sounds better than what we can make in code. The voice-over is also added later. So leave room for both.

`FILM.sound(kit)` schedules everything at once, before the first frame is drawn. All times are seconds from the start of the film. The result is made quieter or louder automatically, so only the balance between sounds matters.

| In `kit`                                                | Use                                                                                                                                     |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `tone(freq, at, length, volume, type = 'sine', toFreq)` | A beep that may slide to another pitch. Types: `sine`, `triangle`, `square`, `sawtooth`                                                 |
| `air(at, length, fromFreq, toFreq, volume, q = 0.8)`    | Filtered noise: whoosh, wind, hiss                                                                                                      |
| `pluck(freq, at, volume = 0.1)`                         | A soft plucked note                                                                                                                     |
| `buf`                                                   | The **Christmas** balloon's pop (`balloons/christmas/pop.mp3`): longer and fuller. Most films up to March 2027 use it for every balloon |
| `bufs['path']`                                          | Other recordings, listed in `FILM.sounds` as paths inside `resources/`                                                                  |
| `ac`, `master`, `noise`                                 | The audio context, the output to connect to, and 4 s of noise                                                                           |

```js
function xSound({ ac, bufs, tone, air, master }) {
  const play = (b, at, v, skip = 0) => {
    const s = ac.createBufferSource(),
      e = ac.createGain();
    s.buffer = b;
    e.gain.value = v;
    s.connect(e).connect(master);
    s.start(Math.max(0, at), skip);
  };
  tone(1800, 2.97, 0.02, 0.2, 'square', 900); // mouse click, just before
  play(bufs['balloons/default/pop.mp3'], 3, 0.95, 0.03); // the red balloon's pop
  play(bufs['balloons/firework/firework pop v2.mp3'], 9.8, 0.9);
  air(5, 0.6, 4200, 500, 0.16, 2); // rewind whoosh
}
const FILM = {
  shot,
  words,
  sound: xSound,
  sounds: ['balloons/default/pop.mp3', 'balloons/firework/firework pop v2.mp3'],
};
```

## Rules

- Use the extension's own recording for every balloon that has one, so the video sounds like the game. `popSoundUrl` in `src/balloons/<name>.ts` shows which file; without it, it is `balloons/default/pop.mp3`.
- Recordings can start with a little silence. The second number of `start(at, skip)` skips it: 0.03 for `default/pop.mp3`, 0.003 for `buf`. If `sounds start at` is late, raise it.
- The pop is the loudest moment. Keep other sounds well below it: `tone` around 0.05 to 0.15.
- Every visible hit, click, jump or whoosh gets a sound, at the same moment.
- Frequencies must be above 0, also `toFreq`. Sounds may not start before 0.

## Checking without ears

After a full render, `render.mjs` prints when it hears clear sounds:

```text
check: 1080x1920, 336 frames, 11.20 s, sound 11.20 s, loudest 0.89 at 8.61 s
sounds start at: 8.60
```

Compare that list with the times in your script. The loudest moment should be a pop. Quiet sounds are not in the list. This proves timing, not that it sounds good, so tell the maintainers that nobody has listened to it yet.
