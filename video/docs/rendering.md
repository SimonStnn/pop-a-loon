# Rendering, also without a screen

## How it works

`render.mjs` starts a small local web server and a hidden browser. The page draws each frame with WebGL and sends the raw pixels back. ffmpeg turns them, with the sound, into an mp4 (H.264, AAC, 30 fps). The browser does not make the video itself, because browsers on Linux cannot encode AAC.

Nothing is fetched from the internet during a render: three.js, the fonts and ffmpeg come from `npm ci`.

## Commands

| Command                                        | Gives                                                                    | Time with a graphics card |
| ---------------------------------------------- | ------------------------------------------------------------------------ | ------------------------- |
| `node render.mjs film-ny --stills`             | `out/film-ny-sheet.png`: 40 frames over the whole film, with their times | About 5 s                 |
| `node render.mjs film-ny --from 9.5 --to 10.5` | A sheet of that part only                                                | About 5 s                 |
| `node render.mjs film-ny --at 0,10.5`          | Full-size pictures                                                       | About 2 s                 |
| `node render.mjs film-ny`                      | `out/film-ny.mp4`, a sheet and a check                                   | 1 to 3 minutes            |
| `node render.mjs film-ny --check x.mp4`        | The check, for an existing video                                         | Seconds                   |
| `node render.mjs --list`                       | All films                                                                | -                         |
| `node render.mjs --doctor`                     | A test of browser, WebGL, fonts and ffmpeg                               | About 3 s                 |

Good to know:

- Times are rounded to whole frames: `--at 1.95` saves `film-ny-at-1.97s.png`.
- A section is saved as `out/film-ny-9.5-10.5s-sheet.png`. Less than 1.3 s has fewer than 40 frames, so some show twice.
- Two or three renders at the same time are fine.

**Success means exit code 0 and a line `saved out/...`.** A video first gets a temporary name and only replaces the old one after its check. If a render fails, the mp4 in `out/` is still the previous one.

## Looking at the result without a screen

- **Picture:** open the PNG files with your file-reading tool. Start with the sheet: it reads left to right, top to bottom, with the time in each corner.
- **Movement:** make a sheet of one second with `--from` and `--to`.
- **Sound:** compare the printed times with your script, see [sound.md](sound.md).

You cannot judge from this how the video feels or sounds. Say that in your report, and send the video to a person.

## A machine without screen or graphics card

### Directly

On Debian or Ubuntu, also inside an agent's own container:

```bash
cd video
npm ci
npx playwright install --with-deps --no-shell chromium
node render.mjs --doctor --software
```

`--software` draws on the processor. The pictures look the same, but it is slow. Measured on Windows with 16 threads:

| Kind of scene    | `--samples 1`   | `--samples 4`           |
| ---------------- | --------------- | ----------------------- |
| Sky              | 0.4 s per frame | 1.5 s per frame         |
| Room with laptop | 0.9 s per frame | 2.5 s per frame or more |

A 16-second film has 480 frames, so count on roughly 10 to 25 minutes with `--samples 4`, and longer on a smaller machine. So:

- Work with `--stills` and `--at`; make the full video once, at the end.
- Use `--samples 4` for the final video. The default of 12 is only a little smoother.
- Start it in the background and write to a log, because many agents stop a command after a few minutes:

```bash
nohup node render.mjs film-ny --software --samples 4 > out/film-ny.log 2>&1 &
```

Then look at `tail out/film-ny.log` until it says `saved` or `FAILED`.

### In Docker

From the root of the repository:

```bash
docker build -f video/Dockerfile -t pop-a-loon-video .
docker run --rm --init --ipc=host pop-a-loon-video
docker run --rm --init --ipc=host \
  -v "$PWD/video/films:/repo/video/films" \
  -v "$PWD/video/out:/repo/video/out" \
  pop-a-loon-video film-ny --software --stills
```

The films and the results are shared with your folder, so you can change a film without building again. Build again after a change in `engine/`, `render.mjs` or `resources/`.

> [!WARNING] > **The container and Linux are not tested yet.** `--software` was tested on Windows only. After the first run on Linux, update this note.

First run in Docker:

1. The second command above runs `--doctor --software`. It must end with `ok` for ffmpeg, browser, fonts and float textures.
2. Make a sheet of `film-ny` and look at it: sky and clouds on the laptop, the lettering in thick rounded capitals, a smooth outline around the student.
3. Make a full video of the six-second `_template` and read the check.

## When it goes wrong

| Message                                 | What to do                                                                                                                                                     |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no browser found`                      | `npx playwright install --with-deps --no-shell chromium`. If that download is blocked, install Chrome or Edge, or use `--browser chrome` or `--browser msedge` |
| A page about missing libraries on Linux | Same command; `--with-deps` installs them                                                                                                                      |
| `nothing happened for 120 s`            | The machine is slow: add `--software` or `--stall 600`                                                                                                         |
| `the browser page crashed`              | Too little memory. In Docker: `--ipc=host`. Otherwise run one render at a time                                                                                 |
| `films/film-x.js:42` in the error       | The error is in that line of the film                                                                                                                          |
| `file not found: /res/...`              | The name in `sounds` must be a path inside `resources/`                                                                                                        |
| ffmpeg does not start                   | Set `FFMPEG=/path/to/ffmpeg`; it needs libx264 and aac                                                                                                         |
| Slow although there is a graphics card  | See `drawn by ...` in the last line. SwiftShader means the card is not used                                                                                    |
