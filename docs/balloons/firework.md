# Firework Balloon

The Firework Balloon uses the firework rocket artwork in `resources/balloons/firework/firework.svg`. It rises with a gentle sway and emits a trail of sparkles from the bottom of the rocket while it rises. When popped, it uses the default popping animation and bursts into a small fireworks show with flashes and colored sparks. It plays its own pop sound.

The Firework Balloon can spawn from December 30 through January 15, inclusive, using the Europe/Brussels calendar date. The date rule repeats automatically each year. In development builds, seasonal balloons are available year-round for testing.

## Assets

- Firework balloon SVG: `resources/balloons/firework/firework.svg`
- Pop sound: `resources/balloons/firework/firework pop v2.mp3`
- Sparkle and explosion styles: `resources/balloons/firework/firework.css`

The spawn weight, season dates, sway options and particle counts are defined in `src/balloons/firework.ts`.
