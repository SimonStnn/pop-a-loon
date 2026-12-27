# Pop-a-loon videos

Everything needed to make the short vertical videos (1080x1920, 30 fps) for Instagram and TikTok: the 3D stage, all film scripts, the manuals and the posts. A film is one JavaScript file. Chromium draws it, ffmpeg turns it into an mp4. It works from a terminal; no screen or graphics card is needed.

This folder is separate from the extension: it has its own `package.json` and is left out of the extension's build and source archive.

## Quick start

You need Node.js 22 or newer.

```bash
cd video
npm ci
npx playwright install --with-deps --no-shell chromium
node render.mjs --doctor
```

`--with-deps` installs system libraries on Linux and may ask for administrator rights. If the download fails and Chrome or Edge is installed, skip that line: the renderer then uses the installed browser.

```bash
node render.mjs film-ny --stills          # contact sheet of 40 frames, in seconds
node render.mjs film-ny --at 0,10.5       # two full-size pictures
node render.mjs film-ny                   # the video, a contact sheet and a check
node render.mjs --help
```

Results go to `out/`, which git ignores. Never commit videos.

## From idea to post

| Step     | What you make                                            | Manual                                                           |
| -------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| 1. Story | Hook, checked facts, on-screen text, voice-over text     | [docs/story.md](docs/story.md)                                   |
| 2. Film  | `films/film-<code>.js`, checked on stills                | [docs/engine.md](docs/engine.md), [docs/sound.md](docs/sound.md) |
| 3. Video | `out/film-<code>.mp4`, checked                           | [docs/rendering.md](docs/rendering.md)                           |
| 4. Post  | A job in `posts/`, scheduled only after a person says so | [docs/publishing.md](docs/publishing.md)                         |

Claude Code has a skill for each part: `video-story`, `video-make` and `video-publish`, in `.claude/skills/`.

## What is where

| Path                     | Content                                                                   |
| ------------------------ | ------------------------------------------------------------------------- |
| `render.mjs`             | The one command                                                           |
| `engine/`                | The stage: balloon, sky, snow, room, laptop, student, lettering, sounds   |
| `films/`                 | One file per film; `_template.js` and `_template-laptop.js` to start from |
| `docs/`                  | The manuals                                                               |
| `posts/contentplan.md`   | What is planned when, with facts and risks per idea (Dutch)               |
| `posts/calendar.md`      | Checked dates between December 2026 and March 2027                        |
| `posts/muse-*.md`        | The exact text of every post                                              |
| `posts/story-scripts.md` | Longer scripts and open ideas                                             |
