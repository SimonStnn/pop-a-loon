---
name: video-make
description: Build, change, check or render a Pop-a-loon social video (the mp4 films in video/films). Use when asked to make or edit a video, a promo or a reel for Pop-a-loon, to render one, or to look at stills. Works from a terminal without a screen or graphics card.
---

# Make a video

Manuals: `video/docs/engine.md` (building), `video/docs/sound.md`, `video/docs/rendering.md` (commands, servers, Docker, errors). Read `engine.md` completely before you write a film.

No story yet? Start with the `video-story` skill.

1. **Set up** (once): in `video/`, run `npm ci`, `npx playwright install --with-deps --no-shell chromium` and `node render.mjs --doctor`. Without a graphics card add `--software` to every command.
2. **Start** from `films/_template-laptop.js` (room) or `films/_template.js` (sky), or from the film that is closest. Look at `film-ny` or `film-r7` for the wanted style: 3D comic room, people who look like people.
3. **Build in steps.** After each scene run `node render.mjs film-<code> --stills` and open `out/film-<code>-sheet.png` with your file-reading tool. Do not go on before you have looked.
4. **Look closer** at frame 0, every text, every pop and the last frame: `--at 0,3.2,15.9`, or `--from 9.5 --to 10.5` for movement. Use the checklist in `engine.md`.
5. **Render**: `node render.mjs film-<code>`. On a slow machine use `--samples 4`, in the background.
6. **Check** the exit code, the length and `sounds start at` against your script.
7. **Deliver** the mp4 from `video/out/`. Commit the film script, never the video.

In the report, say what you looked at and what you did not. You cannot hear the video, so say that nobody listened to it yet.

Next: the `video-publish` skill.
