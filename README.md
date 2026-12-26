# waffle-boss-videos

Vertical stickman shorts (1080×1920, 30 fps) drawn entirely in code: characters, sets, text, music and effects.

| Path | What it is |
| --- | --- |
| `src/engine.js` | Characters, walk cycles, streets, weather, captions, speech bubbles |
| `src/render.mjs` | Renders a video to `out/<name>.mp4` |
| `videos/<name>/story.json` | On-screen text, channel handle, length. Edit this to translate |
| `videos/<name>/scenes.js` | The scenes and their timing |
| `videos/<name>/sound.py` | Original score and effects, synthesised with NumPy |
| `brand/` | YouTube banner and profile picture; `node brand/render.mjs` writes them to `out/` |

## Render

Needs Node 20+, Playwright with Chromium, ffmpeg, and Python 3 with `numpy` and `scipy`.

```
node src/render.mjs give-first                    # full video
node src/render.mjs give-first --stills 0,5.5,17  # single frames, seconds
```

## Videos

- **give-first** (28 s): 100 days without a customer, one free waffle, and what came back.

The Rubik font is under the SIL Open Font License (`fonts/LICENSE`).
