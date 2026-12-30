# waffle-boss-videos

Vertical stickman shorts (1080×1920, 30 fps) drawn entirely in code: characters, sets, text, music and effects.

| Path | What it is |
| --- | --- |
| `src/engine.js` | Characters, walk cycles, streets, weather, captions, speech bubbles |
| `src/synth.py` | Shared instruments and sound effects |
| `src/render.mjs` | Renders a video to `out/<name>.mp4` |
| `videos/<name>/story.json` | On-screen text, channel handle, length. Edit this to translate |
| `videos/<name>/scenes.js` | The scenes and their timing |
| `videos/<name>/sound.py` | Original score and effects, synthesised with NumPy |

## Render

Needs Node 20+, Playwright with Chromium, ffmpeg, and Python 3 with `numpy` and `scipy`.

```
node src/render.mjs give-first                    # full video
node src/render.mjs give-first --stills 0,5.5,17  # single frames, seconds
```

## Videos

- **give-first** (28 s): 100 days without a customer, one free waffle, and what came back.
- **one-brick** (28 s): Discipline vs Excuses, 365 days, one brick a day, and the storm that settles it.
- **erased** (28 s): every excuse rubs out part of him; discipline draws him back. One continuous shot in a sketchbook.
- **his-dog** (28 s): he missed 99 days, his dog missed 0. A dog brings the leash every day until its owner gets up; years later he pulls the old dog in a wagon.
- **weakest-light** (28 s): Motivation, Discipline and Obsession crank three generators; the dimmest lamp has been lighting a city all along. One continuous night shot.
- **footprints** (28 s): a son grows up inside his father's footprints in the snow, until it is his turn to make them.
- **broom** (28 s): the stadium cleaner runs 1,000 nights behind a broom, wins the race, then sweeps up his own confetti.

A track placed at `music/<name>.wav` (not committed) is mixed in where the video's `sound.py` supports it.

The Rubik font is under the SIL Open Font License (`fonts/LICENSE`).
