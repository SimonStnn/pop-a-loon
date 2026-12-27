# Engine: building a film

A film is one file, `films/film-<code>.js`. `render.mjs` joins the engine and the film into one module, so a film uses every engine name below **without an import**. The film runs in its own scope: it may define a name that the engine also has.

Start from a template and change the names. Both are complete, working films:

- `films/_template-laptop.js`: the student at the laptop pops a balloon on the page. This is the main scene of most stories.
- `films/_template.js`: a balloon in the open sky, with a pointer, a pop and the closing pill.

```bash
cp films/_template-laptop.js films/film-x11.js
```

A test film may ignore the story rules about length and loop.

## What a film must have

```js
/* Film X11: One line about the story. LENGTH: 16 */ // the length in seconds is read from here
const X11 = { rew: 2.4, click: 13, card: 14.2, end: 16 }; // all times in one place

function x11shot(t) {
  /* move things to where they are at t */ return [scene, cam];
}
function x11words(t) {
  /* draw text and 2D effects over the picture, on g */
}
function x11sound(kit) {
  /* see sound.md */
}

const FILM = { shot: x11shot, words: x11words, sound: x11sound };
```

- `shot(t)` returns the scene and the camera for that moment. It runs before `words(t)`.
- `sounds` is optional: recordings from `resources/` that the film needs.

**Everything follows from `t`.** The renderer may jump to any moment, for stills. So:

- Never count frames or keep a running value between calls. `x = speed * t`, not `x += speed`.
- Set **every** property you use in **every** call, also `visible`. Otherwise something from another scene stays behind.
- Never use `Math.random()`, `Date` or timers. Use `hash(i, key)`: a fixed "random" number from 0 to 1.

## Look

The style is a **3D comic**: two flat tones per colour, thick navy outlines, bright sky, a real-looking room.

- Build scenes in 3D with the engine's own materials. Use 2D drawing for text, sparks, meters and pointers.
- **People must look like people**: the 3D `student`, or a new character built the same way, with hair, clothes, arms and hands. No stick figures, no flat dolls.
- Good examples: `film-ny`, `film-fw`, `film-r7` (a different person at the same laptop), `film-b5`, `film-snow`.
- Several older films are flat 2D drawings, and `e6`, `h6`, `r1`, `r2`, `r3`, `r4`, `x0` and `x1` show flat, doll-like people. The maintainers rejected that look later. Use those films for ideas about timing, not for style.

| Colour                       | Value                           |
| ---------------------------- | ------------------------------- |
| Outline and dark text        | `NAVY` = `#1e285a`              |
| Yellow (second line, pop)    | `#ffd400`                       |
| Balloon red, light and shade | `#ff5059`, `#d4293c`            |
| Sky, top to bottom           | `#1b8fdc`, `#4fb8ef`, `#b5e6fb` |
| Hoodie teal                  | `#21b8a6`, `#148578`            |
| Desk                         | `#e89a52`, `#c2703a`            |

## Text and safe areas

The picture is `W` x `H` = 1080 x 1920. Apps draw buttons and captions over the edges.

- Hook and story text: `pair(...)`, at y 395 and 540.
- Important action: between y 270 and 1250, x 120 to 780 in the lower half.
- Pills at y 1700 to 1800 can be hidden by the app. Use them only for sources and for repeating the name, never for something the viewer needs.
- A line is squeezed to 820 px wide. More than about 22 characters gets small: rewrite it.
- The fonts hold Latin letters only. Emoji, `─` and `☹` come from the computer's own fonts and look different elsewhere, or missing. Draw a shape instead.

## Tools

### Time and motion

| Name                            | Does                                                           |
| ------------------------------- | -------------------------------------------------------------- |
| `clamp(x, a = 0, b = 1)`        | Keeps x between a and b                                        |
| `smooth(a, b, x)`               | 0 before a, 1 after b, soft in between                         |
| `spring(u, s = 9, w = 12)`      | From 0 to 1 with a small bounce; u is the time since the start |
| `hash(i, key)`                  | Fixed random number from 0 to 1                                |
| `THREE.MathUtils.lerp(a, b, u)` | From a to b                                                    |

### Building in 3D

| Name                                                            | Does                                                            |
| --------------------------------------------------------------- | --------------------------------------------------------------- |
| `V(x, y, z)`                                                    | A point                                                         |
| `toon(light, shade, { glow, cut, side, transparent })`          | The comic material. `cut` (-1 to 1) moves the edge of the shade |
| `flatMat(colour, options)`                                      | One flat colour, or a texture with `{ map }`                    |
| `add(parent, geometry, material, [x, y, z], outline = 8)`       | Adds a mesh with an outline; 0 means none                       |
| `box(parent, w, h, d, material, [x, y, z], outline, radius)`    | A rounded box                                                   |
| `ellipsoid(parent, material, [x, y, z], [sx, sy, sz], outline)` | A stretched ball: heads, hands, bodies                          |
| `tube([V(...), V(...)], radius)`                                | A bent tube: arms, ropes. Returns a geometry for `add`          |
| `cloud(x, y, z, size, key)`                                     | One more cloud in `scene`                                       |
| `canvasTex(w, h, c => { ... })`                                 | A texture that you draw in 2D                                   |

Create objects once, at the top of the film. Only move them in `shot(t)`.

### The sky and the balloon (`scene`, `cam`)

`setSky({ a, b, k, s, dx, dy, wide, amb, ambT, open })` places the balloon, its scraps and the snow.

| Field      | Meaning                                                                         |
| ---------- | ------------------------------------------------------------------------------- |
| `a`        | The balloon's own clock. It bobs as `a` runs and swells just before `POP` (1.3) |
| `k`        | Seconds since the pop. Below 0 the balloon is whole. `-9` means no pop at all   |
| `s`        | Size, 1 is normal                                                               |
| `dx`, `dy` | Moves the balloon; `dy: -4` is below the picture                                |
| `wide`     | 2 spreads falling snow over a laptop page. Has no effect without snow           |

For a pop at time `P`: `setSky({ a: POP + t - P, k: t - P })`.

- `plainPop()` right after `setSky` removes the Santa hat and the snow. Without it you get the Christmas balloon.
- `burst` is the yellow star. It does **not** follow the pop by itself and is visible until you hide it. So in every call: `burst.visible = k >= 0 && k < 0.12; burst.position.set(hero.position.x, hero.position.y, 1.2);`
- `hero` is the whole balloon, `clouds` and `sideClouds` the clouds.
- `cam` is the upright camera. The usual place is `cam.position.set(0, 0.12, 9.6); cam.lookAt(0, 0, 0)`.

### The room (`room`, `roomCam`)

| Name            | What                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `laptop`        | The laptop. Its screen shows `scene` through `wideCam`, live                                     |
| `student`       | The person, seen from behind. `student.userData.face` is the face for the front view             |
| `backdrop`      | Desk, wall, window and mug: for the view from behind                                             |
| `behind`        | The wall with party lights: for the front view                                                   |
| `cursor`        | The pointer on the laptop. The page is `PW` x `PH` = 3.2 x 2                                     |
| `hands`, `arms` | `hands` is a list of both hands. `arms` is one object: the right hand, which clicks              |
| `drawRain(t)`   | A rainy city in the window. Draw your own view on `rainCtx` and set `rainTex.needsUpdate = true` |
| `drawFace(u)`   | Surprise for half a second, then joy; u is the time since the start                              |

**View from behind**: draw the page first, then return the room. The order matters. The complete version, with a pop and a click, is in `_template-laptop.js`.

```js
LIGHT.set(-0.55, 0.75, 0.5).normalize();
RES.set(W, H);
setSky({ a: t, k: -9, dx: -0.5, dy: 0.9 });
plainPop();
burst.visible = false;
wideCam.position.set(0, 0.12, 9.6);
wideCam.lookAt(0, 0, 0);
wideCam.updateMatrixWorld();
RES.set(3072, 1920);
renderer.setRenderTarget(screenRT);
renderer.clear();
renderer.render(scene, wideCam);
RES.set(W, H);
drawRain(t);
behind.visible = false;
backdrop.visible = true;
student.visible = true;
student.userData.face.visible = false;
hands.forEach((h) => {
  h.visible = true;
});
laptop.position.set(0, 0, 0);
student.position.set(0, -0.2, 4.6);
roomCam.near = 4;
roomCam.position.set(0, 2.4, 13.6);
roomCam.lookAt(0, 0.1, 0);
roomCam.updateProjectionMatrix();
return [room, roomCam];
```

The student's head hides the lower middle of the page. `dx: -0.5, dy: 0.9` puts the balloon in view, above and to the left. The hands are mostly behind the head; a piece of sleeve under the headphones is normal.

**View from the front**: copy the `if (front)` part of `shot` in `film-snow.js`. It turns the light around, hides the hands and shows the face.

Pointer on a balloon that is on the page: `const c = hero.position.clone().project(wideCam); cursor.position.x = c.x * PW / 2 + 0.09; cursor.position.y = c.y * PH / 2 - 0.1;`. Also set `cursor.visible = true`. The middle of the page is 0, 0; x 1.2, y -0.7 is a good place to start from. Shrink the pointer briefly for the click, as in the template.

### Drawing over the picture (`g`, a normal 2D canvas context)

| Name                                                  | Does                                                                                    |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `pair(t, 'LINE ONE', t1, 'LINE TWO', t2)`             | The two-line text. Each line springs in at its own time; `-1` means it is already there |
| `letters(text, y, colour, k, max = 820, size = 150)`  | One line; `k` from 0 to 1 is how far it has appeared                                    |
| `pill(text, y, k, background, textColour, size = 46)` | A rounded label                                                                         |
| `star(x, y, outer, inner, points, turn)`              | The path of a comic star; then `g.fill()` and `g.stroke()`                              |
| `cursor2d(x, y, pressed)`                             | The pointer, drawn in 2D                                                                |

From 3D to pixels: `const p = object.position.clone().project(cam); const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H;`. Place the camera and call `cam.updateMatrixWorld()` first. For something inside a group, use `getWorldPosition(new THREE.Vector3())`.

Wrap your own drawing in `g.save()` and `g.restore()`.

## Ready-made parts to copy

| Part                                                                   | Where                                                    |
| ---------------------------------------------------------------------- | -------------------------------------------------------- |
| Firework: rocket, sparks, three bursts, coloured glow                  | `film-ny.js`: `rocket`, `fwRocketAt`, `fwbang`, `fwglow` |
| Night city in the window, digital clock                                | `film-ny.js`: `nightWindow`, `nyClock`                   |
| Another person at the laptop, from behind and in front, speech bubbles | `film-r7.js`                                             |
| Balloon that whizzes off, trail, confetti                              | `film-g4.js`                                             |
| Balloon opened with little doors, hand, kitchen                        | `film-snow.js`                                           |
| Loudness meter                                                         | `film-s1.js`                                             |
| Rewind effect                                                          | `snowIntroWords` in `film-snow.js`                       |

## Work in small steps

1. Write the times and the text, with an empty sky. `node render.mjs film-x11 --stills`, look at the sheet.
2. Add one scene at a time and look again.
3. Look at the busy moments up close: `--from 9.5 --to 10.5` gives 40 frames of that second.
4. View the hook, every text and the last frame at full size with `--at`.

Check on the pictures:

- Frame 0 shows movement and the payoff, and the last frame connects to it.
- No text over a face, over other text or outside the picture.
- Text stays long enough to read: about 1 s plus 0.3 s per word.
- The student's head does not cover the balloon.
- Hands that hold something touch it; the pointer is on the balloon when it pops.
- Nothing from another scene is still there.

## Known traps

| What you see                                  | Why                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| A Santa hat or snow in January                | `plainPop()` is missing after `setSky`                                       |
| A yellow star that stays, or shows too early  | `burst.visible` is not set in every call                                     |
| Black or old picture on the laptop            | The page was not drawn into `screenRT`, or `RES` was not set back            |
| Outlines too thick or thin on the laptop      | `RES` must be 3072 x 1920 while drawing the page                             |
| Something in 2D is a little beside its object | The camera was placed after `project()`, or `updateMatrixWorld()` is missing |
| The student covers the whole picture          | `roomCam.near` is too small for a camera close by                            |
| A front view that is all shade                | `LIGHT` still comes from the other side                                      |
