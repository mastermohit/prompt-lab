# Style guide: split-screen lyric edit

Taken from the reference clip `1_35.mp4` (61.3 s, 960×720, 4:3, 24 fps). The footage appears to be from *Punch-Drunk Love*. This guide covers the **edit** built on top of it: layout, type, rhythm, texture and grade.

**Method.** One frame was extracted every 0.5 s (123 frames), then every transition and text change was checked frame by frame. `f228` means frame 228, and time = frame ÷ 24. Sizes are pixels on the 960×720 canvas. Items marked *(est.)* are judged by eye.

## 1. The style in brief

A melancholy film-collage music edit. Hard-edged rectangles of footage stack up on the beat, small yellow lyrics sit on the edge of the picture, and old-film dirt comes and goes with the music.

Five rules carry the look:

1. **Everything snaps.** Panels, words and shots appear at full size and full opacity in one frame. No slides, scales, bounces or eases.
2. **Build, then clear.** Add one panel every ~0.5 s, then wipe the board with a full-frame shot.
3. **Type is small and structural.** Lyrics are spread across the exact width of the panel, like a caption rail.
4. **Movement lives inside the footage.** The layout stays still while the shots pan, track and push in.
5. **Fast middle, long ending.** Half-second cuts lead into one 15.6 s take.

## 2. Structure

| Time | Section | What happens | Texture |
|---|---|---|---|
| 0:00–4.25 | Sign gag | Cut-out man in a blue suit in front of a grey wall; the sign behind him counts in | Dust on |
| 4.25–9.50 | Panel build 1 | Eight panels are added or replaced, about one every 0.5 s | Off, except in the leftover wall panel |
| 9.50–20.83 | Lyrics | 2.40:1 panel over a dirty B&W background, words above and below | Dust on background only |
| 20.83–27.21 | Panel build 2 | One close-up held alone for 2.4 s, then five more panels | Off |
| 27.21–29.50 | Breather | Single full-frame night shot | Off |
| 29.50–33.50 | Car | Dark, quick profile shots with passing lights | Dust on |
| 33.50–37.92 | Two close-ups | Him 1.25 s, her 3.17 s | Off |
| 37.92–45.71 | Montage | Eleven full-frame shots, mostly ~0.5 s | Off |
| 45.71–61.29 | Final take | One unbroken shot ending in an embrace | Clean, then dust fades in at ~54.2 |

## 3. Rhythm and shot lengths

The audio measures at about **113 BPM**, so one beat ≈ 0.53 s ≈ **12.7 frames**. That is the unit for almost everything:

- Sign words change at f52, f66, f79 and f91 (12–14 frames apart).
- Build 1 events: f102, f115, f129, f154, f165, f179, f204, f216. Gaps are 11–14 frames, or 25 (two beats).
- Montage cuts: f910, f923, f936, f945, f961, f973, f986, f995, f1012, f1024, f1037, f1097.

| Type | Length |
|---|---|
| Montage shot | 0.38–0.71 s, typically 0.5 s |
| Panel before the next one arrives | 0.5 s, or 1.0–1.1 s for a rest |
| Car shot | 0.2–1.5 s |
| Shot inside the lyric panel | 2.9 s, 5.1 s, 3.3 s |
| Close-up held for emotion | 1.25–3.2 s |
| Montage "landing" shot | 2.5 s |
| Final take | 15.6 s |

**Rule:** cut on whole beats, sometimes a few frames early or late to suit the action. After 6–10 quick events, hold something for at least 2 s.

The level peaks become strong and regular from ~29.5 s to ~54 s. That span opens with the car section, and dust returns to the final take as it ends. Treat texture changes as **musical section markers**.

## 4. Layout

No gutters, borders, rounded corners or drop shadows. Panels butt together or overlap.

| Layout | Geometry (x, y, w × h) | Used at |
|---|---|---|
| Three columns | Split at x≈314 and x≈634, full height | 5.4 s, 23.8 s |
| Left block + right column | Left 634 px split at y≈352; column 326 px | 6.9 s |
| Two rows | Split at y=360 | 9.0 s |
| Floating widescreen | 140, 218, 680 × 282 (2.41:1) | 7.5 s |
| **Lyric panel** | **39, 177, 882 × 367 (2.40:1)** | 9.5–20.8 s, 24.3 s |
| Portrait cards over widescreen | Left 0, 146, 368 × 427; right 575, 146, 385 × 427 | 25.4 s, 25.9 s |

- Crop each clip for its slot. In a tall column, keep the face or body centred and lose the sides.
- Mix scales in one composition: a close-up beside a tiny figure in a corridor.
- Mix colour temperatures: warm skin beside cold blue.
- Panels cover earlier panels. Clips underneath keep playing in the builds; the B&W lyric background is effectively still.
- Build 1 fills right → centre → left, then bottom, top and middle. Build 2 fills left → right, then centre, right and left.

## 5. Typography

### Lyrics

- **Face:** plain Devanagari sans, medium weight, low stroke contrast. Close matches *(est.)*: **Noto Sans Devanagari Medium** or **Mukta Medium**.
- **Size:** about 24 px on a 720 px frame (~3.3% of height).
- **Colour:** warm yellow `#F4CB3E`. No outline, shadow, glow or box.
- **Position:** one line just above the panel (y≈146–172) and one just below (y≈550–575), 4–8 px from its edge.
- **Alignment:** first word flush left at x=39, last word flush right at x=921, the rest spread between (`justify-content: space-between`). Two words means two corners.
- **Placement is fixed in advance.** Each word appears in its final position; earlier words never move.

### Sign

- **Face:** tall condensed sans capitals, light to regular weight. Close matches *(est.)*: **Bebas Neue Book** or **DIN Condensed**.
- **Colour:** dirty off-white on a near-black plate, about 174 × 93 px, with ~58 px capitals.
- **Treatment:** tilted ~1°, slightly soft, lit like the wall. It should look photographed, not overlaid.
- **Depth:** the man passes **in front of** it. Words read OKAY → ONE → TWO → THREE → GO; the middle three are partly hidden, so their full spelling is inferred. GO is revealed as he leaves.

A tiny, faint creator handle sits top right. It is a watermark, not part of the style; use your own or none.

## 6. How text enters and exits

| Moment | Entrance | Exit |
|---|---|---|
| Sign | Hard swap in one frame, on the beat | Replaced by the next word |
| Lyric words | Hard pop, one at a time, as sung *(est.: sync read from timing, not by ear)* | Whole row disappears in one frame |
| Row change | First word of the new line appears on the same frame the old row clears | Top and bottom rows change independently |
| Final four words | Four-corner chase (below) | Cut off by the next full-frame shot |

**Word timing** (frames):

| Row | Words appear | Cleared |
|---|---|---|
| Top 1 | 222, 228, 242, 252, 258, 263 | 319 |
| Bottom 1 | 274, 281, 291 | 371 |
| Top 2 | 319, 331, 347 | 421 |
| Bottom 2 | 371, 376, 380, 386, 398 | 432 |
| Top 3 | 421, 428 | 457 |
| Bottom 3 | 432, 448 | 457 |

Words arrive 4–17 frames apart, uneven because they follow the vocal. The very first word lands 6 frames **before** its panel, pulling the viewer into the section.

**Four-corner chase (f457–f499).** All words vanish, then one word shows at a time: top left → top right → bottom left → bottom right. Each is **on for 2 frames and off for 1**, so a lap takes 12 frames (0.5 s). It runs 3½ laps. Use it once, as the peak of the lyric section.

## 7. Transitions

| Type | Where | Use |
|---|---|---|
| Hard cut | Nearly every shot change | Default |
| Panel pop-on | Both builds | Add or replace one region while the rest continues |
| Full-frame reset | 20.83, 27.21 s | Ends a collage |
| Colour-to-B&W snap | 9.50 s | The existing layout loses colour and gains dust as the lyric panel lands on top |
| Background dissolve | ~18.7–19.4 s | B&W room melts into saturated blue, then drifts into blurred colour bands, behind an untouched panel |
| Texture fade | ~54.1–54.5 s | Dust and film edge fade in over ~8 frames during the final take |

There are no whips, zoom transitions, glitches or light-leak wipes, and no fade to black. The video **ends on a hard stop**.

**Match cuts** make the hard cuts feel smooth: running continues in the same direction across three locations, profiles face each other in the car, and the blue suit and red clothing recur.

## 8. Camera movement

All of this comes from the footage. The edit adds no obvious zoom, shake or pan of its own.

| Move | Example | Feeling |
|---|---|---|
| Locked off | Wall sign, corridor, airport | Deadpan, waiting |
| Fast lateral tracking | Night run, 17.5–20.8 s | Urgency |
| Whip-like pan settling to a wide | 12.4–14.5 s | Escape |
| Slow downward drift | Car, 27.2–29.5 s | Breath |
| Handheld close-up | Car interiors | Intimacy |
| Lateral track with subject | Warehouse walk, 39–42.6 s | Anticipation |
| Slow track, hold, then push in | Final take | Release |

The final take is the model for an ending: track until both figures share the frame (~2 s), hold almost still (~7 s), then push from full silhouettes to a two-face close-up (from ~56 s).

## 9. Texture and grain

**Dirty-film layer** (sign, lyric background, car, ending):

- Small dark specks, roughly 3–14 px, about 3–8 at a time, plus an occasional curved hair.
- Specks jump to new random positions and usually **hold for 2 frames**, so dirt runs at ~12 fps over 24 fps footage.
- Soft black film-gate edge: ~8 px on the left and right, slightly crooked, with a thin warm line inside the left edge. It wanders by only 1–2 px.
- Slightly lifted blacks and greyer whites; compare the wall before and after 54 s.
- In the lyric section it affects the **background only**. The panel and text stay clean, which separates the layers.

**Grain** is fine and restrained. The clip is heavily compressed (~590 kb/s), so its true strength can't be measured; start at 4–6% monochrome *(est.)*. Much of the visible roughness in the opening is the wall itself.

**Optical texture:** blurred foreground shoulders, bokeh, motion blur, and a horizontal blue anamorphic flare in the last ~1.5 s.

## 10. Colour

| Role | Sampled hex |
|---|---|
| Lyric yellow | `#F4CB3E` |
| Suit blue, in shadow | `#03011B` |
| Peak background blue | `#1E45D9` |
| Night street blue | `#2F3B6A` |
| Flare blue | `#12159C` |
| Red knitwear | `#702635` |
| Red bokeh | `#C94144` |
| Cool white wall | `#E1E5EC` |
| Silhouette black | `#080616` |
| Grey wall, dark / lit | `#353235` / `#A4A2A5` |

- Deep, crushed shadows that lean **blue or violet**, never neutral.
- Saturated blue is the base; red is the emotional accent; yellow is **only** for lyrics.
- Bright backdrops are cool white, with people as near-black silhouettes.
- B&W means "background" or "memory". In the opening, only the wall is grey, so the blue suit stands out.

## 11. Rebuild recipe

```text
Canvas      960×720 (or 1440×1080), 4:3, 24 fps
Beat        12.7 frames at 113 BPM; recalculate as 24 × 60 / BPM
Panel in    opacity 0 → 1 in 1 frame; no transform
Word in     opacity 0 → 1 in 1 frame; no transform
Row out     opacity 1 → 0 in 1 frame
Chase       2 frames on, 1 off; TL → TR → BL → BR
BG dissolve ~18 frames, linear
Dust        new random layout every 2 frames; multiply blend
Dust fade   ~8 frames, linear
```

Layer order in the lyric section, bottom to top:

1. Background footage, desaturated and darkened
2. Dust, film edge and grain
3. Clean 2.40:1 panel
4. Yellow lyrics

For the opening: grey wall → sign → cut-out man in colour → dust.

At 1440×1080, multiply all pixel values by 1.5. For 9:16, keep the 4:3 composition intact in the centre or rebuild columns as rows; don't crop the lyric rail.

## 12. Do and don't

| Do | Don't |
|---|---|
| Snap things on in one frame | Fade, slide, scale or bounce text |
| Keep lyrics tiny and pinned to the panel | Use large centred captions or word highlights |
| Place words as they are sung | Reflow a line as words arrive |
| Turn dust on and off by section | Leave one overlay on for the whole video |
| Let panels touch and overlap | Add gutters, strokes, shadows or rounded corners |
| Follow fast cutting with a long hold | Keep the same pace throughout |
| Repeat colours and directions across cuts | Rely on transition effects |

## Reproduce the frame extraction

```bash
mkdir -p frames && ffmpeg -i 1_35.mp4 -vf "fps=2:round=up:start_time=0" -start_number 0 frames/f_%03d.png
```

`f_000.png` is 0.0 s, `f_001.png` is 0.5 s, and so on.
