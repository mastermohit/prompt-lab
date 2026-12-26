# Style guide: printed-frame mixed-media animation

Derived from the reference clip `78772795-1_1.mp4`, a vertical music promo reading "Rome in Silver / On the Edge".

**The look in one line:** live-action footage that appears to have been printed on paper frame by frame, drawn on, scratched and cut by hand, scanned back in, and played at about 8 drawings per second.

Timings, sizes and colours marked "≈" are estimates. How the marks and prints were physically made is inferred from how they look.

## 1. Specs

| Property | Value |
|---|---|
| Frame | 720 × 1280, 9:16 |
| Container rate | 25 fps |
| **Animation rate** | **New image every 3 frames (0.12 s), ≈ 8.3 per second** |
| Cadence reset | Every 2 s, one image holds for 2 frames, so each 50-frame block has exactly 17 images |
| Length | 24 s = the same **8 s sequence played 3 times** (68 unique images) |
| Audio | A track exists but is silent, so no beat sync can be read from this file |

All timecodes below refer to the first 8 s pass. Add 8 s or 16 s for the repeats.

## 2. Structure and shot lengths

Four shots, joined by two hand-cut transitions and one hard cut.

| # | Time | Length | Images | Content | Framing |
|---|---|---|---|---|---|
| 1 | 0.00–2.36 | 2.36 s | 20 | Subject walks away from camera towards the sea; red heart patch on the back | Wide, full body, from behind |
| → | 2.36–2.84 | 0.48 s | 4 | Paper-strip reveal | |
| 2 | 2.84–4.84 | 2.00 s | 17 | Subject stands on a white rock; both title cards | Full body, front, low angle |
| → | 4.84–5.20 | 0.36 s | 3 | Torn-silhouette reveal | |
| 3 | 5.20–6.24 | 1.04 s | 9 | Back of jacket; heart patch cracks open | Medium, from behind |
| cut | 6.24 | 0 | | Hard cut | |
| 4 | 6.24–8.00 | 1.76 s | 15 | Face and jacket patches | Close-up, front, low angle |
| cut | 8.00 | 0 | | Hard cut back to shot 1 | |

- **Average shot is ≈ 1.8 s**, but the drawn layer changes every 0.12 s. The marks, not the edit, supply the energy.
- Framing alternates **back → front → back → front** and tightens overall, from wide to close-up.
- The subject stays near the centre line, leaving the upper third (sky) free for writing.

## 3. Colour

### Grade
- **Blacks are lifted and never reach true black.** The darkest areas sit around luma 47–61 out of 255, a soft charcoal. This is the most important grading trait.
- Highlights are off-white to cream, not pure white. Only paint and scratches approach `#ffffff`, which makes them pop.
- Saturation is low overall. The heart, patches and crayon carry the colour.
- The grade **changes within shots**: at 3.08 shot 2 flips from neutral white/green to cyan/cream on a single image, as though printed on a different batch. At 1.92 shot 1 turns greyer.

### Footage palette (sampled)

| Role | Hex |
|---|---|
| Charcoal "black" | `#3d4342` |
| Pale grey-green sky (shot 1) | `#b9c3b9` |
| Cyan sky (shots 2 and 3) | `#a1bcb0` / `#98b6ad` |
| Cream cloud (shot 4) | `#d1d4b6` / `#dcdebf` |
| Teal sea (shot 3) | `#588e91` |
| Dull foliage green | `#4d624c` |
| Heart red (average, reads brighter) | `#84574c` |

### Mark palette (sampled)

| Material | Hex |
|---|---|
| Black marker | `#3f4a44` (it shares the lifted black) |
| White paint pen / scratch | `#fbfcfd` |
| Blue pencil | `#2c6c8d` |
| Blue / cyan crayon | `#3a8698` / `#5eb0b0` |
| Yellow pencil / crayon | `#c0c76f` / `#d6d45b` |
| Green crayon | `#89ac88` |
| Pasted paper label | `#a3b29e` |

## 4. Typeface and lettering

**There is no font.** All text is handwritten and rewritten for every image. A digital handwriting font would break the look, because repeated letters would be identical.

| | Title lettering (shot 2) | Label lettering (shot 1) |
|---|---|---|
| Copy | ROME IN SILVER, ON THE EDGE | on the edge, Rome in Silver, R.I.S. |
| Case | All capitals | Mixed; case changes between images |
| Tool | Broad black marker, visible overlapping strokes | Fine black pen; weight varies |
| Character | Tall, narrow, slashing diagonals, rightward slant; long tails on R, open angular E and G | Small, casual, upright |
| Cap height | ≈ 10% of frame height | ≈ 2–4% of frame height |
| Position | Upper third, left-aligned, ragged baseline | Right edge |
| Backing | Written straight onto the sky | "On the edge" sits on a pasted paper strip, or directly on the print |

- Title words stack loosely: "IN" is much smaller and indented, and "SILVER" is the widest line.
- **Letters respect the subject.** The tail of "SILVER" stops at the hood, so the writing appears to sit behind the head.
- Small, legible imperfections are kept: uneven spacing ("theedge"), double strokes, corrected letters.

## 5. How text enters and exits

**Text pops. It never fades, slides, scales or tracks.** The first title builds one word at a time:

| Time | On screen |
|---|---|
| 2.96 | ROME (with a small sunburst) |
| 3.08 | ROME / IN (sunburst grows) |
| 3.20 | ROME / IN (sunburst leaves frame) |
| 3.32 | ROME / IN / SILVER |
| 3.44, 3.56 | Same words, redrawn twice; a zigzag appears at 3.56 |
| 3.68 | Gone, replaced by concentric arcs |
| 4.24 | ON |
| 4.36 | ON THE |
| 4.48 | ON THE / EDGE |
| 4.60 | Same words, redrawn; scribbles added both sides |
| 4.72 | Gone, clean plate |

- **Enter:** a word appears complete on one image. Add a word every 1–2 images (0.12–0.24 s). There is no stroke-by-stroke write-on.
- **Hold:** the finished phrase stays only 2–3 images (0.24–0.36 s), and it *boils*: each image is fresh handwriting, with position shifting up to ≈ 6% of frame height.
- **Exit:** everything disappears at once in a single image. Either a new graphic takes its place or the frame goes clean.
- **Labels** follow the same rule. "On the edge" (0.12–0.72) changes case, weight, position and backing every image. "Rome in Silver" (0.48–0.84) collapses to "R.I.S." for one image (0.84), then goes.

Because the holds are so short, the reference relies on repetition: small labels introduce the words, large titles repeat them, and the loop plays three times. If the words must be read in one viewing, hold them longer.

## 6. Transitions

| Type | Where | How it works |
|---|---|---|
| **Paper-strip reveal** | 2.36–2.84 | The print looks wrinkled. Rounded vertical strips of the next shot rise from the bottom edge in 4 steps: rock only → legs → torso → full frame with leftover strips of old sky. Mid-transition the outgoing upper body sits on the incoming legs. White paint marks the first cut edges |
| **Torn-silhouette reveal** | 4.84–5.20 | The subject and hill are cut out with a rough white torn edge. The sky behind them is replaced by the next shot, whose larger, out-of-focus back looms behind. Next image but one, the cut-out torso is gone and only the lower strip remains |
| **Hard cut** | 6.24 and 8.00 | No treatment; the scene and scale change in one image |

Principles:
- Transitions are **physical**: paper is cut, layered and removed. No dissolves, wipes with soft edges, or glitch effects.
- Old and new shots coexist within one frame, matched on the body so the figure stays continuous.
- Cut edges show a thin light rim and a small shadow, suggesting paper thickness.

## 7. Camera movement

| Shot | Movement |
|---|---|
| 1 | Gentle handheld drift, up to ≈ 40 px. The subject shrinks because they walk away, not because of a zoom |
| 2 | Slow push-in, ≈ 17% larger between 3.00 and 4.76; the rock slides out of the bottom. The subject turns their head to the side |
| 3 | Near-static with slight drift. **Focus pull:** hood and heart are soft at 5.20 and sharp by ≈ 5.56 |
| 4 | Handheld drift, ≈ 45 px or more, on a low-angle close-up |

Camera moves are slow and simple, shot as continuous motion and then *sampled* at the 0.12 s cadence, so they feel stepped. There are no whip pans, fast zooms or digital shake.

## 8. Texture and grain

Layers, from largest to smallest:

1. **Paper handling:** creases and soft waves (strongest 2.36–2.72), uneven scanner light, plus occasional white slivers where the print edge enters frame.
2. **Print faults:** faint vertical and horizontal banding, slight orange/cyan colour misregistration along dark edges.
3. **Dust and debris:** black specks, white chips, stray fibres and tiny coloured flecks. Most change every image; a few persist for several, like marks on the scanner glass.
4. **Print screen:** a fine woven/halftone dot pattern, clearest in shots 2–4 on sky, hood and skin.
5. **Grain:** fine, roughly 1 px, monochrome-looking, moderate. High-frequency variation in flat sky measured ≈ 6–8 luma levels, lighter in shot 1 than in later shots.

All texture is **locked to the image**: it changes every 0.12 s with the drawing, never on the in-between frames. Grain running at 25 fps over held images would give the effect away.

## 9. Drawn animation

Every mark is redrawn for each image. Continuity comes from repeating the *idea*, not the exact shape.

| Motif | Material | Where | Behaviour |
|---|---|---|---|
| Stars, asterisks, loose scribble-signature | Black marker | Edges, all shots | Boils in roughly the same spot; shape changes every image |
| Concentric arcs and rings | Black pen | 0.12–0.48, 3.68–3.80 | Travels across the sky |
| Sunburst | Black marker | 2.96–3.20 | Expands out of frame over 3 images |
| Corner arrows and brackets | White paint pen | 0.72–0.96, 1.80 | Frames the subject |
| Ruled cross-lines | Thick black marker | 0.96–1.80 | Horizontal line grows along the horizon, then a vertical drops from the top |
| Body outline | White scratch, blue pencil, silver smear | Throughout | Loose, angular or doubled; never a clean trace |
| Tinted cut-outs | Darker green-blue piece laid over the print | 0.12–0.24, 0.72–0.96 | Triangles, then polygon "auras" around the figure |
| Cracks | White scratches | 2.00–2.36, 5.20–5.68 | Radiate from the **heart patch**, longer on each image until they leave the frame |
| Crayon fill | Blue, green, yellow | 2.84, 5.56–6.00, 6.84, 7.68–7.92 | Colours in sea and sky like a colouring book, leaving the figure untouched |
| Scribble block-out | White paint pen | 6.36–6.72 | Fills upward from the bottom over 4 images, then vanishes |
| Paint on patches | Textured yellow and teal | 7.32–7.56 | Adds raised colour to the sun and moon patches |

**Behaviour rules**
- An idea lasts **2–5 images** (0.24–0.6 s), then is dropped.
- Typical arc: **appear small → grow → overflow → vanish in one image**.
- Leave rests. Nearly clean images (1.08, 4.72, 6.12, 6.24) follow or precede busy ones.
- Marks react to the picture: they follow the horizon, the silhouette, the heart, the patches. Only small signs float freely at the edges.
- Black marks go on light sky, white marks on dark clothes and grass.
- **Keep the face clear.** Drawing surrounds it but does not cover it.

## 10. Recreating it

1. **Edit first.** Cut clean 25 fps footage to the shot table. Favour static or slow shots, a centred subject, plain sky and dark clothing.
2. **Reduce the rate.** Keep 1 frame in 3 and hold it for 3 frames.
3. **Grade.** Desaturate, lift blacks to ≈ luma 50–60, warm the highlights, push skies towards cyan.
4. **Print, mark, scan.** Print each kept image, draw on it, scan it and align it loosely, leaving 1–3 px of wobble. An 8 s sequence needs 67–68 prints.
   *Digital route:* draw each image separately with scanned marker, crayon and scratch brushes; use at least 8–10 different paper/dust scans, rotated and flipped so neighbours never match.
5. **Build transitions from paper.** Cut one print and lay it over the next.
6. **Finish.** Add print screen and grain per held image, then export at 25 fps.

Layer order for the digital route, bottom to top: footage → grade → print screen → colour fringing → crayon → tinted cut-outs → marker, paint and scratches → paper creases → dust → grain.

### Do / Don't

| Do | Don't |
|---|---|
| Redraw every mark for every image | Reuse a mark and wiggle it |
| Pop elements on and off | Fade, ease, slide or motion-blur graphics |
| Lift the blacks | Crush to `#000000` |
| Step the texture with the image | Run grain or dust at 25 fps |
| Hand-letter all text | Use a handwriting font |
| Mix 2–3 materials per moment | Use every material at once |
| Follow a busy image with a clean one | Keep every image equally full |

## 11. Analysis method

One frame every 0.5 s (48 frames):

```bash
ffmpeg -i input.mp4 -vf "select='isnan(prev_selected_t)+gte(floor(t*2+0.0001),floor(prev_selected_t*2+0.0001)+1)'" -fps_mode passthrough frames/f_%03d.png
```

Those 48 frames contain only 16 distinct moments because of the 8 s loop, and at 0.5 s spacing they skip about three of every four drawings. Text and transition timings therefore come from a second pass over all 600 frames, using frame-to-frame difference to find each new image. Hex values are medians or clusters from single frames after video compression, so treat them as starting points.
