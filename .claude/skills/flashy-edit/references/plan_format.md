# Plan format

A plan is one JSON file. `assets/templates/plan.json` is the starting point; `references/example_plan.json` is a full 162-shot film (read a slice of its `shots`, not all of it).

## Top level
| Key | Meaning |
|---|---|
| `source` | the original clip; its sound is used |
| `fps`, `canvas` | must match `meta.json` fps; `[1080,1920]`, `[1920,1080]` or `[1080,1080]` |
| `flash` | `undecided`, `calm` or `approved` |
| `beat` | copy from `meta.json`, or null |
| `captions` | `top_left`, `top_right` (up to 2 lines, `\n`), `bottom` (1 line) |
| `audio` | `keep`, `end` and `fade_out` in seconds |
| `approvals` | `brief`, `flash`, `plan`: the user's words and the date, or empty |
| `drawings` | named label sets for `draw` and `chalk` |
| `shots` | the timeline |

## Shots
`{"len": 3, "do": "draw", "section": "barrage", "src": 374, "labels": "head"}`

- `len` in frames. `at` is optional; without it shots follow one another.
- `section`: `barrage`, `body`, `hold`, `release` or `tail`.
- `scene`: true on the first shot of a scene. These are checked against the beat.
- No `src`: the source plays live at the film's own frame number. `src`: freeze that frame. `src_from`: play from that frame.

| `do` | Reads | Options |
|---|---|---|
| `photo` / `neg` | dark / light | `gain` to lift dark footage (1.2-1.6; negatives of dark shots need about 2.4) |
| `thresh` / `thresh_inv` | dark / light | |
| `heat` / `heat_inv` | dark / light | `hud`: `frame`, `handles` or `ruler`; `center` [x,y] in the picture |
| `draw` / `chalk` | light / dark | `labels`, `bulge` (0-0.9) |
| `disc` / `disc_neg` | dark / light | needs a mask; `color` hex without # (`disc` only); `center`; `bust` false for a full figure; `shoulders` height |
| `rows` / `rows_inv` | dark / light | needs figures; `names`, `show` [first,last] count up to 6 |
| `glow`, `glow_dark` / `glow_white` | dark / light | needs figures; `figures` list, `start` frame, `blur` |
| `spiral` | dark | `color` |
| `black` / `white` | dark / light | |

Any shot can add `tiles` [from,to] (0 closed, 14 open), `squares` `"ring"` or `"burst"` with `seed`, `caption` `"blink"` (hides captions on a white shot; rarely) and `pops`.

**Figure entries**: `{"name","x","y","h","rot","flip"}`. x and y are 0-1 of the canvas, h is 0-1 of canvas height. Pops add `pop`, the frame they appear on. They need empty space, so they suit a landscape picture on a vertical canvas.

**Drawings**: `{"title": "...", "items": [{"slot": "tl", "text": "IRIS", "point": [0.37, 0.4]}]}`. Slots: `tl tr bl br bc`. `point` is 0-1 inside the picture. Dry, literal label text works best.

## Cut-outs
```bash
python3 $S/scripts/cutout.py WORK masks 344,353,368-371
python3 $S/scripts/cutout.py WORK figure walk 604 176 166 88 220 --dark .16
```
The first run downloads a 176 MB person model from the rembg project on GitHub and checks its checksum. `figure` takes a frame and a box (x y w h) in the cropped picture; `--turn` rotates a lying person upright; `--dark` helps with dark clothes on a lighter wall. Always look at the review sheet.
