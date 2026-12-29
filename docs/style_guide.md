# Style guide: printed-frame mixed-media edit

Taken from the reference clip `1_80.mp4` (a Spider-Man fan edit signed on screen "made by dayfly / venus bloom").

**The look in one sentence:** live-action footage dropped to about 8.5 fps, with each frame printed on paper, drawn on, stickered or cut up by hand, then scanned and played back, so the footage moves smoothly while everything on top of it boils.

Labels used below:
- **Measured:** read from pixels or timestamps.
- **Inferred:** my best reading of how it was made. The file can't confirm it.

---

## 1. Rules that matter most

1. **Change the whole image every 3–4 frames** (at 30 fps) and hold it completely still in between. No tweening, no motion blur on overlays, no easing.
2. **Redraw every mark on every drawing.** The position stays roughly the same but the line is new. Never slide or loop one overlay.
3. **Give each shot one mark-making idea** (glue rain, crayon webs, star stickers), and change it at the cut.
4. **Cycle the ink colour inside a shot** while the shape stays the same. This is the main source of energy.
5. **Marks follow the subject.** They outline it, burst from it, or trace its action. They are not random decoration.
6. **Hard cuts only**, plus one physical paper-cut transition as a set piece.
7. **Text is a physical object**: a cut-out strip or handwriting. It never fades, slides or scales.
8. **No pure black.** Shadows are warm charcoal, like toner on paper.

---

## 2. Technical profile (measured)

| Property | Value |
|---|---|
| Frame | 720 × 540, 4:3, full bleed |
| Container rate | 30 fps |
| Effective animation rate | about 8.6 drawings/s (holds of 3 and 4 frames, split evenly) |
| File length | 25.47 s |
| Structure | 9.7 s loop × 2 (0:00–0:19.33), then 6.1 s of pure black |
| Per loop | 83 drawings, 13 shots, 12 internal transitions |
| Average shot | 0.75 s (6–7 drawings) |
| Audio | Continuous music, about 76 BPM (estimated), carries on over the black |

The second pass repeats the first. The loop seam (9.70 s) is an ordinary hard cut. The black tail looks like an export leftover, so don't copy it unless you want an outro.

Cuts are **not** locked to the beat. A few land close to a hit (1.80 s, 4.00 s), but most don't. The steady drawing rate provides the rhythm.

---

## 3. Shot list (first loop)

Times are accurate to one frame (0.03 s). "Drw" is the number of distinct drawings.

| # | Start | Length | Drw | Content | Camera / subject motion | Overlay idea |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.80 | 15 | Mask pulled on, then dive off a building | Close-up, pulls back and swings round behind, looking down | Zigzag burst, dotted glue outline, holographic stars, **title** |
| 2 | 1.80 | 1.07 | 9 | Falling, side view | Continuous push-in to the head, tilted horizon | Thick crayon zigzags plus thin white angular line |
| 3 | 2.87 | 0.67 | 6 | Extreme close-up of an eye, turned sideways | Nearly locked | Magenta foil iris shrinks, glitter-glue lashes |
| → | 3.53 | 0.47 | 4 | **Paper-cut transition** | Cut-out portrait rises from the bottom | Visible scissor edge |
| 4 | 4.00 | 0.20 | 2 | Portrait, full frame | Locked | Radiating dotted glue lines |
| 5 | 4.20 | 0.80 | 7 | Gripping the mask, close-up | Slight drift, head turns to camera | Background cut away, comic pages behind; scratched star on eye |
| 6 | 5.00 | 0.47 | 4 | Two people facing each other | Locked | Grey cut-out figure vs. scribbled colour halo |
| 7 | 5.47 | 0.60 | 5 | Hero swing pose | Slow drift, tilted, high angle | Four-point stars, metallic star stickers, white zigzags, long web curves |
| 8 | 6.07 | 0.60 | 5 | Gravestone, legs cross the frame | Locked; foreground wipes past | Hand-lettered name, dotted glue rain |
| 9 | 6.67 | 0.57 | 5 | Hooded man, arm swings out | Nearly locked | Dotted glue contour hugging the figure |
| 10 | 7.23 | 0.57 | 5 | Rooftop, wide | Locked | Red crayon webs **grow** toward the targets |
| 11 | 7.80 | 0.50 | 4 | Mid-air rescue | Slight drift | Pencil-crayon burst, **handwritten signatures** |
| 12 | 8.30 | 0.80 | 7 | Man in a tunnel | Pan and tilt; subject travels from top left to centre | Diagonal glue rain, cut-out figure in black and white |
| 13 | 9.10 | 0.60 | 5 | Eyes, extreme close-up | Locked; eyes open | Star stickers over the eyes, scratched white lashes |

**Pacing:** one long opener (1.8 s), one medium shot (1.1 s), then a steady run of 0.5–0.8 s shots. The 0.2 s portrait works because its 0.47 s entrance has already shown it to the viewer.

**Framing rhythm:** wide action alternates with extreme close-ups. The two eye shots (3 and 13) bookend the loop.

---

## 4. Typography

There are three lettering voices. No clean digital type sits directly on the image.

### 4.1 Title strip
- **Lockup:** the film's own logo, three lines:
  - A tiny studio tag, white on red plus white.
  - The main word in heavy, condensed, slanted capitals with angular, blade-like terminals. The face is muted red, with a thin pale keyline and a deep blue extrusion to the lower left.
  - A wide, thin, geometric techno sans in pale gold, about one-third of the main cap height.
- **Closest typefaces:** the main word is custom lettering, so use a condensed italic display face and add the extrusion yourself. For the subtitle, use an extended sans in the style of Eurostile Extended or Michroma. These are visual matches, not identifications.
- **Placement:** about half the frame width and slightly above centre, over the subject. It stays put (within a few pixels) while the footage moves underneath.
- **Edge:** sits on a roughly scissored polygon with a hairline of white paper on some sides and a thin shadow on others.
- The patch carries its own piece of the background, a little off in tone and position from the main print. That mismatch is what makes it read as paper.

### 4.2 Hand lettering (gravestone)
- Monoline white capitals, wide-spaced, rounded stroke ends, uneven baseline. Looks like paint marker or gel pen.
- Follows the stone's surface and is **hidden by the legs** passing in front.
- The film's real engraving stays visible underneath, dark and low contrast.

### 4.3 Signatures
- Loose white lowercase script with bouncing baselines, rotated roughly 20–30° anticlockwise.
- Stacked one or two words per line, tucked in the lower left and lower right corners on dark areas.

### 4.4 How text enters and exits

| Text | Enters | While on screen | Exits |
|---|---|---|---|
| Title | **Scissor reveal**, 0.23 → 1.07 s. The strip is cut longer on each of 8 drawings: `S` → `SPI` → `SPID` → `SPIDER` → `SPIDER-` → … → full. The right edge is a visible paper cut. The strip grows but the letters don't move. | Full for about 0.75 s, with a slightly different cut outline each drawing. Crayon sometimes crosses over it. | Hard cut with the shot (1.80 s) |
| Gravestone name | Already there on the shot's first drawing | Relettered every drawing, so it wobbles | Hard cut |
| Signatures | Already there on the first drawing | Rewritten every drawing | Hard cut |

**Never use** fades, typewriter cursors, position or scale keyframes, or tracking animation. Text on screen for under 0.6 s should be one or two words.

---

## 5. Colour

**Footage grade:** slightly desaturated, with lifted blacks and strong red against steel blue. Quiet scenes (6, 8, 9, 12) go cold blue or near-monochrome. Skin close-ups go dusty pink and charcoal.

Print base (measured):

| Role | Hex |
|---|---|
| Darkest shadow (use instead of black) | `#2B2525` – `#322C2A` |
| Paper white | `#F7F5F3` |
| White in darker shots | `#DEDCDA` |

Inks (median on-screen values, approximate because ink mixes with the print below):

| Ink | On screen |
|---|---|
| Lime | `#8A9D3B` |
| Leaf green | `#638355` |
| Cyan | `#45839B` |
| Azure | `#358EC5` |
| Violet | `#7568A7` |
| Magenta | `#B7486C` |
| Crimson crayon | `#C44964` |

Start from brighter ink than these values, because the multiply blend and scan will dull it.

**Observed colour cycles, one entry per drawing:**
- Shot 1 (dive section): lime → cyan → green → red → orange → purple
- Shot 2: crimson ×2 → blue ×2 → green ×2 → crimson ×3
- Shot 6: red → blue → lime → magenta
- Shot 7: red → lime → violet → magenta → azure
- Shot 11: pink-red → lime → violet → blue

Use one cycling ink at a time, plus white. Emotional shots (8, 9, 12, 13) use **white or silver only**.

---

## 6. Marks and materials

| Material (inferred) | Looks like | Used for |
|---|---|---|
| Crayon / oil pastel | Wide, grainy, broken edge where paper tooth shows | Zigzag bursts, webs, halos |
| Broad marker | Semi-transparent, streaky, multiplies over the print | Shot 1 bursts, shot 7 stars and curves |
| Coloured pencil | Thin, light, many overlapping strokes | Rescue burst |
| White paint marker | Opaque, even width, round ends | Lettering, angular white lines |
| Glitter glue / foil scratch | Broken line of bright beads of uneven size | Rain, contour lines, lashes |
| Holographic star stickers | Pale blue, busy glitter | Shot 1, three or four per drawing |
| Metallic star stickers | Small, silver-gold, hard glint and tiny shadow | Shot 7, scattered |
| Magenta foil or gloss | Saturated, wet highlights | Iris in shot 3 |
| Comic book pages | Flat colour and ink lines | Behind the cut-out in shot 5, **new page each drawing** |

**Shape language:** sharp zigzags for action; radiating lines for shock or focus; dotted parallel diagonals for sadness or rain; one contour line for isolation; stars for heroism.

**Density:** action shots are covered edge to edge but leave the face clear. Quiet shots use one material at the edges.

---

## 7. Texture and grain

- **It is paper, not film grain.** Fine printer mottle shows in flat areas, with a soft matte loss of detail.
- **It changes with each drawing and freezes during the hold.** Never run 30 fps noise over this.
- Keep it subtle. The digital noise level is low, and most of the texture comes from crayon tooth, cut edges and glue highlights.
- **Scan flaws:** occasional dust specks, small white nicks, tiny dents and faint edge lines. Use zero to three per drawing, never in the same place twice.
- **Registration:** locked shots shift by about 0–3 px between drawings (measured on shots 6, 8 and 10). Keep it that small; more reads as camera shake.
- Cut-outs show a hairline white edge and a thin shadow on one side. No soft drop shadows.
- There is no obvious added vignette, light leak, VHS effect or chromatic aberration.

---

## 8. Animation patterns

| Pattern | How it works | Seen in |
|---|---|---|
| **Boil** | Same idea, redrawn every drawing | Everywhere |
| **Colour cycle** | Shape stays, ink changes | 1, 2, 6, 7, 11 |
| **Growth** | Mark extends in the direction of the action, about 5 drawings | 10 |
| **Shrink / reveal** | Magenta iris recedes to show the real eye | 3 |
| **Contour tracking** | Dotted outline follows the moving silhouette | 1, 9 |
| **Swapped backing** | Subject stays continuous, the paper behind changes each drawing | 5 |
| **Scatter** | Stickers land in new positions each drawing | 1, 7 |
| **State change** | Marks evolve with the action: closed-eye scratches → small stars → large stars with lashes | 13 |

---

## 9. Transitions

- **Hard cut:** 11 of 12 inside the loop, plus the loop seam. Contrast does the work: wide to extreme close-up, warm to cold, busy to quiet.
- **Paper-cut rise:** 1 of 12 (shot 3 → 4), over 4 drawings:
  1. A strip of the next shot appears along the bottom edge.
  2. The cut-out rises to the chin.
  3. It reaches the eyes, with the old shot's eye still showing above.
  4. The whole head is in, with the old shot as background.
  5. The next drawing is the new shot, full frame.

  The cut-out follows the silhouette loosely, and its outline changes each time.
- **No** dissolves, whip pans, zoom blurs, flashes, glitches or light leaks.

---

## 10. Camera

- Movement comes **from the source footage**, not from keyframes added later.
- Big moves belong in the first two shots: the pull-back into the dive, then the push-in. After that the camera is mostly locked or drifting.
- Tilted horizons and high angles for action; level, frontal framing for emotion.
- At 8.6 fps each step of a move is large, so choose clips with clear silhouettes and one readable action.

---

## 11. Recreating it

### By hand
1. Edit the footage first; lock cuts using the lengths in section 3.
2. Export at 8.57 fps (30 ÷ 3.5). Budget about **83 prints for 9.7 s**.
3. Print on matte paper, with registration marks outside the crop.
4. Draw, sticker and cut each print. Work a shot at a time so the materials stay consistent.
5. Scan flat with fixed exposure, align, crop to 4:3, and place in a 30 fps timeline.

### Digitally
1. Drop the footage to 8.57 fps and hold frames. Apply the hold to the **final composite** so the footage, marks and texture all change together.
2. Grade: lift blacks to about `#2B2525`, cap whites at about `#F7F5F3`, slightly reduce saturation.
3. Multiply scanned paper on top, with a random offset or flip per drawing.
4. Draw overlays frame by frame. Ink: multiply. White marker, glue and stickers: normal blend.
5. Offset locked shots by a random 0–3 px per drawing.
6. Add cut edges: 1–2 px white line, plus a 1 px dark line on one side.

Base step for the held frame rate and lifted range:

```bash
ffmpeg -i input.mp4 -vf "fps=60/7,scale=720:540:force_original_aspect_ratio=increase,crop=720:540,eq=saturation=0.88,colorlevels=romin=0.17:gomin=0.145:bomin=0.145:romax=0.97:gomax=0.96:bomax=0.95,fps=30" -c:v libx264 -crf 16 -pix_fmt yuv420p base.mp4
```

### Prompt block for image or video models

```text
Mixed-media stop-motion collage. Each frame is a matte inkjet print of a cinematic
live-action still, hand-altered and flatbed scanned. Jagged crayon and marker zigzags
burst outward from the subject, dotted glitter-glue lines trace the silhouette, small
metallic star stickers, scissor-cut paper edges with a hairline white border. Warm
charcoal shadows, no pure black, muted reds against steel blue, one bright accent ink
per frame. Subtle paper mottle and dust. 4:3, about 8.5 drawings per second, every mark
redrawn each frame, held frames, hard cuts.
Avoid: smooth interpolation, digital glow, film grain overlay, dissolves, clean vector
type, soft drop shadows.
```

Generate lettering separately; video models rarely hold it steady.

---

## 12. Checklist

- [ ] The picture changes only every 3–4 frames, everything together
- [ ] No overlay is reused unchanged on two drawings
- [ ] Each shot has one mark idea, linked to the subject
- [ ] The accent ink cycles in action shots; quiet shots stay white or silver
- [ ] Faces stay readable
- [ ] Text looks cut or handwritten, and leaves on a hard cut
- [ ] Average shot is about 0.75 s, with one longer opener
- [ ] No pure black in the picture, no moving grain during holds
- [ ] One paper-cut transition, used once

Reuse the technique, not the assets: the footage, logo and characters in the reference belong to their owners, and the signatures credit its makers.

---

## Appendix: how this was analysed

Frames were extracted every 0.5 s (51 frames, 39 with picture and 12 black):

```bash
mkdir -p frames && ffmpeg -i 1_80.mp4 -vf "select='not(mod(n,15))'" -fps_mode passthrough frames/f_%03d.png
```

At 0.5 s, only about one drawing in four is caught and the cuts can't be timed. So all 83 unique drawings in the first loop were also extracted by frame differencing, and those set the shot lengths, text timing and transitions above. Tempo is an estimate from audio onsets. Materials and typefaces were identified by eye.
