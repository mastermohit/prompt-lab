# Video style guide

> The look `flashy-edit` reproduces. Written from the reference clip; the film-specific measurements are examples, the rules carry over.

Taken from the reference clip `1_62.mp4`: 1276×720, 30 fps, 344 frames, 11.47 s, stereo audio.

**How it was studied.** One frame was extracted every 0.1 s (115 frames). Many cuts last only 1–2 frames (0.03–0.07 s), so the fast sections were also checked at the native 30 fps. Frame numbers below are native and start at 0 (`time = frame / 30`). Items marked *(est.)* are judged by eye; the rest is counted or measured.

## 1. The style in brief

A rapid collage of surreal, centred subjects on empty backgrounds. Each subject is shown in several **treatments** (photo, negative, technical drawing, heatmap), swapped by hard cuts while its position barely moves. Tiny, unchanging text sits on top like a label on a specimen.

Five rules carry the look:

1. **Hold the subject still and change the treatment.** The eye reads one object flickering between realities.
2. **Hard cuts only.** No dissolves, wipes or whip pans between scenes.
3. **Flip polarity constantly.** Black frame to white frame is the main rhythmic device.
4. **Fast, slow, medium.** A 3.3 s barrage, a 4.1 s held shot, then a looser run to black.
5. **The text never performs.** It is small, fixed and always there.

## 2. Structure and shot lengths

| # | Frames | Time (s) | Length | Scene | Treatments, in order |
|---|---|---|---|---|---|
| 1 | 0–13 | 0.00–0.47 | 14 f | Head in profile against a glowing disc | orange, red with skull, red, sage, drawing, green, negative, negative drawing, drawing, green |
| 2 | 14–27 | 0.47–0.93 | 14 f | Ribcage and heart | threshold, inverted threshold, close-up drawing, negative schematic, positive schematic |
| 3 | 28–34 | 0.93–1.17 | 7 f | Small man in goggles | black, white |
| 4 | 35–36 | 1.17–1.23 | 2 f | Skeleton | black on white, red neon on black |
| 5 | 37–42 | 1.23–1.43 | 6 f | Portrait with red-scribbled eyes | negative, threshold, three scribble variants |
| 6 | 43–56 | 1.43–1.90 | 14 f | Rows of eyeball-headed men | white, black, schematic, black, white |
| 7 | 57–67 | 1.90–2.27 | 11 f | Portrait broken into square tiles | heatmap, small tiles, large tiles, burst, small tiles, heatmap |
| 8 | 68–83 | 2.27–2.80 | 16 f | Objects: radio, camcorder, card, black device, bottle | heatmap, red set, cyan negatives, drawings |
| 9a | 84–99 | 2.80–3.33 | 16 f | Eight street lamps behind a wall of blue tiles | colour and negative, 1–2 f each |
| 9b | 100–223 | 3.33–7.47 | **124 f** | **Held shot:** amber lamp, glowing floating figures | one treatment throughout |
| 10 | 224–238 | 7.47–7.97 | 15 f | Falling figure ringed by glowing eyes | dark, negative |
| 11 | 239–253 | 7.97–8.47 | 15 f | Flock of birds in a storm sky | negative, colour, heatmap |
| 12 | 254–267 | 8.47–8.93 | 14 f | Metronome on a stool | heatmap, photo, one dark frame |
| 13 | 268–274 | 8.93–9.17 | 7 f | Green neon spiral drawing itself | one treatment |
| 14 | 275–283 | 9.17–9.47 | 9 f | Charcoal pendulum sketch | negative, positive, negative |
| 15 | 284–329 | 9.47–11.00 | 46 f | One figure multiplies into five | gold/blue strobe, white, blurred, gold, white |
| 16 | 330–343 | 11.00–11.47 | 14 f | Black, text only | – |

**Pacing**

- **Barrage, 0–3.33 s:** 58 distinct looks in 100 frames, an average of **1.7 frames each**. The longest is 6 frames.
- **Held shot, 3.33–7.47 s:** no cuts for 4.13 s, 36% of the runtime. It lands because of the barrage before it.
- **Release, 7.47–11.00 s:** scenes run about 0.25–1.5 s, and most treatments hold for 3–12 frames, with single-frame accents.
- **Scene length:** in the fast parts most scenes run 14–16 frames (about half a second), split into 2–10 treatments.

## 3. Typography

### Fixed captions

| Position | Text | Alignment |
|---|---|---|
| Top left | `SAM.JOHN.CREATES` / `APRIL 2026` | left |
| Top right | `TESTING` / `PT. III` | right |
| Bottom centre | `A RANDOM COMPILATION OF CLIPS EDITED ON CAPCUT` | centre |

- **Typeface:** a DIN-style sans, medium weight, all caps. The exact font can't be confirmed from pixels. Close matches are DIN Next, Bahnschrift, or the free D-DIN and Barlow *(est.)*.
- **Size:** capitals are 10 px high, 1.4% of frame height. That is a font size of about 14 px at 720p, or 21 px at 1080p.
- **Line pitch:** 15 px at 720p. **Tracking:** slightly open, about +3–5% *(est.)*.
- **Margins at 720p:** 18 px at the sides, 19–24 px at the top, 30 px at the bottom. The left block sits about 5 px lower than the right; align them when recreating this.
- **Colour:** white, with no box, shadow or outline. The words stay the same throughout.

### Text inside the drawings

Drawing labels are part of the artwork, not the caption layer:

- **Schematics:** condensed engineering sans in capitals, with thin leader lines, arrowed dimensions (`HEAD WIDTH: 210mm`) and a scale bar (`SCALE: 1:1 (approx.)`).
- **Pendulum:** rough hand lettering, partly smudged (`PIVOT POINT`, `STRING (L)`, `BOB (m)`).
- **Heatmap overlay:** tiny `EFFECT` and `HEATMAP` tags on the frame edges, the second rotated 90°.

## 4. How text enters and exits

**The captions have no entrance or exit animation.** They are complete on frame 0 and still there on the last frame. There is no fade, slide, typewriter or scaling.

What does change:

| Behaviour | Where | Effect |
|---|---|---|
| Turns black with the negative | 7.87–7.93 s, 10.17–10.80 s, 10.90–10.97 s | Text inverts with the picture and stays readable |
| Stays white on white | Frames 9, 32–35, 37, 43–44, 53–56, 78–79, 81 | Text disappears for 1–4 frames and seems to blink |
| Dims to near-black | Strobe frames in 9.47–10.13 s | Text pulses with the figures |
| Covered by detailed artwork | Ribcage and drawings | Text is briefly hard to read |
| Outlives the picture | 11.00–11.47 s | Images cut to black and the text becomes the end card |

Drawing labels arrive and leave with their image on a hard cut.

**When recreating this:** put captions *below* the invert effect to make them flip, or *above* it to make them blink out on white. The reference does both. Flipping is the better default if the text matters.

## 5. Transitions

| Type | How it works | Example |
|---|---|---|
| **Hard cut on a matched centre** | The new subject takes the same screen position. The default. | Everywhere |
| **Negative flash** | The same image inverts for 1–3 frames | 0.30 s, 1.07 s, 7.87 s |
| **Treatment swap** | Photo to drawing, threshold or heatmap, with matching pose and scale | Profile, ribcage, bottle |
| **Treatment bridge** | Two scenes share a treatment across the cut | Heatmap: birds to metronome, 8.47 s |
| **Element carry-over** | A layer from one scene stays over the next | Tiles over the lamps; bokeh from the falling figure through to the metronome |
| **Tile reveal** | A blue tile wall opens from the top centre in stepped blocks while the lamps change behind it | 2.80–3.27 s |
| **Dark-frame hand-off** | One dark frame introduces the next scene's colour | Frame 267: green glints before the green spiral |
| **Subtractive ending** | Five figures, one, none, then black | Frames 327–330 |

## 6. Camera and framing

- **The virtual camera is almost entirely locked off.** No handheld shake, pans or whip moves were found.
- Movement comes from the **subject** or from **scale jumps** between cuts. Example: ribcage filling the frame, close-up drawing, then the full schematic (frames 21–23).
- **Curved-grid drift:** the profile drawing starts bulged, as if through a wide lens, and flattens over frames 6–12.
- **Composition:** one subject, centred, often small. The goggled man, skeleton and tabletop objects leave most of the frame empty. The final figures are the exception, starting right of centre and spreading out.
- **Consistent anchors:** lamps share a vertical axis just left of or on the centre line; tabletop objects share one centre point.

## 7. Colour

Mostly black and white, with **one strong colour per scene**. Values are sampled from compressed frames, so treat them as close guides.

| Role | Hex | Use |
|---|---|---|
| Black | `#000000`–`#040003` | Default background |
| Cool white | `#FCF9FD` | Negative background, never quite pure white |
| Oxblood | `#5C0E13` | Tabletop set |
| Amber shadow / light | `#3E1E0B` / `#A47B3C` | Lamp scene |
| Heatmap yellow | `#FCED00` | Portrait heatmap |
| Heatmap violet | `#220A50` | Shadows in the sky and metronome heatmaps |
| Tile navy | `#0A1432`–`#161A33` | Tile wall |
| Chalkboard | `#111B1D` | Negative pendulum sketch |
| Paper | `#D9D9D6` | Profile drawing |

Accents, by eye: signal red (disc, scribbles, skeleton), neon green (disc, spiral), pale cyan (negative of oxblood), pale gold (figures).

**Treatment recipes**

- **Negative:** full RGB invert. Oxblood becomes cyan; gold glows become dark, blue-edged figures.
- **Threshold:** crushed to pure black and white, with thick contour lines.
- **Heatmap:** brightness mapped from violet through magenta, red and orange to yellow, with a thin targeting frame on top.
- **Technical drawing:** ink line, stipple and cross-hatching on a pale grid.

## 8. Texture and grain

- **There is no film-grain layer.** Flat areas barely change between frames (variation of 0–0.7 out of 255). Don't add global grain, dust or VHS noise.
- Texture lives **inside** the images: pencil stipple, paper grid, charcoal smudges, rough plaster, tile grout, threshold edges.
- **Glow** is the signature finish: a tight bright core with a wide soft halo on the figures, lamps, skeleton and spiral.
- **Atmosphere:** drifting haze under the amber lamp; large soft bokeh discs and fine dust from 7.5 to 8.9 s.
- **Vignettes** are soft and dark on the tabletop and metronome scenes.
- Blocky shadows come from video compression and aren't part of the style.

## 9. Animation

| Element | Motion |
|---|---|
| Profile head (0–0.47 s) | Lifts from bowed to upright, continuing through every treatment change |
| Eyeball men (1.43–1.90 s) | Fill in one per frame, the upright row from the left and the inverted row from the right, then empty again |
| Portrait tiles (1.93–2.23 s) | Jump between small tiles, large tiles and a scattered burst |
| Main lamp figure | Pops on at 4.13 s, rises about 90 px (13% of frame height) by 7.43 s and slowly turns |
| Other lamp figures | Pop on one at a time at 4.87, 5.47, 6.00 and 6.67 s, then drift only slightly |
| Lamp light | Grows brighter through the hold |
| Birds | The flock spreads right and downward |
| Metronome | Arm swings right to left over 9 frames |
| Green spiral | Draws on over 7 frames, accelerating sharply at the end |
| Pendulum | Only the ball and string move; the sketch is still |
| Final figures | Peel away from one another, fast then easing to a near stop by about 10.4 s |
| Final blur | Snaps on at 10.50 s and off at 10.87 s, with no ramp |

**Principles**

- Elements **pop on**; they don't fade in.
- Movement carries on **through** cuts, which holds the barrage together.
- Fast sections use simple poses. Slow easing is saved for the floating figures.

## 10. Sound

This comes from waveform analysis, not listening, so confirm it by ear.

- The barrage averages about −20 dB. The held shot is louder, at about −14 to −12 dB, so the quietest edit carries the fullest sound.
- Strong hits fall close to several visual changes, including 1.5, 7.9, 8.4 and 9.0 s. Cut to the audio rather than an even grid.

## 11. Checklist for new videos

**Do**

- [ ] Give each subject 2–5 treatments with matching position, pose and scale.
- [ ] Hold treatments for 1–2 frames in the barrage and 3–12 in the release.
- [ ] Alternate dark and light frames often.
- [ ] Give one image at least a third of the runtime, with new elements arriving every 0.5–0.75 s.
- [ ] Limit each scene to one strong colour.
- [ ] Keep the three captions fixed from first frame to last.
- [ ] Remove the subject, then end on about half a second of black with captions.

**Don't**

- [ ] Use dissolves, slides, zoom blurs or camera shake.
- [ ] Animate the captions or make them large.
- [ ] Add a global grain or VHS overlay.
- [ ] Fill empty space around a small subject.

> **Safety:** the barrage and the 9.47–10.13 s section flash well above three times a second, the usual photosensitivity limit. For public use, add a warning or make a calmer cut with longer holds and fewer full-frame flips.

## 12. Reproduce the frame extraction

One frame every 0.1 s (every third frame of a 30 fps source):

```bash
mkdir -p frames && ffmpeg -i 1_62.mp4 -vf "select='not(mod(n,3))'" -fps_mode vfr frames/f_%04d.png
```

Every native frame, needed to catch the 1–2 frame cuts:

```bash
mkdir -p frames_native && ffmpeg -i 1_62.mp4 -start_number 0 frames_native/n_%04d.png
```
