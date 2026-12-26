# Style guide: red-ink manuscript over monochrome film

Taken from the reference clip `1_21.mp4` (640×272, 2.35:1, 30 fps, 48.8 s).

**The idea:** calm, long-held black-and-white shots of people, with pages of poetry, letters and print flashing over them about 11 times a second. The footage is slow and the text is frantic. Red is the only colour.

How to read this guide:

- **Measured** values come from analysing every frame.
- **Observed** values come from looking at 98 stills (one every 0.5 s) plus frame-by-frame strips around the cuts.
- **Inferred** values are my best explanation of how it was made. Test them before relying on them.

## 1. Rules at a glance

| Element | Rule |
|---|---|
| Footage | High-contrast monochrome; blacks near 0, skies blown to white |
| Accent | Red ink and pale pink or cream paper only |
| Shot length | About 10–12 s, with a shorter final shot of about 4 s |
| Shot transitions | Hard cuts only |
| Text | Full-frame scanned pages, not captions |
| Text rhythm | New page every 2–3 frames at 30 fps (about 11.3 per second) |
| Text entry and exit | Instant swap: no fade, slide, scale or write-on |
| Text position | Fixed to the screen; never tracks the camera or the person |
| Camera | Locked or gently handheld; no zooms or pushes |
| Ending | Cut to black |

## 2. Shots

Measured, to the frame.

| # | In | Out | Length | Framing | What moves |
|---|---|---|---|---|---|
| 1 | 0:00.00 | 0:11.67 | 11.67 s | Medium two-shot from the side: man and boy on a bench, tree behind | Small head turns; slight handheld drift |
| 2 | 0:11.67 | 0:23.43 | 11.77 s | Close shot from behind of a man in glasses and a checked shirt, white sky | He turns from the back of his head to a partial profile in the first second or so, then holds |
| 3 | 0:23.43 | 0:35.00 | 11.57 s | Close profile of the boy facing right, white sky, one dark diagonal pole | Small head and mouth movement |
| 4 | 0:35.00 | 0:44.80 | 9.80 s | Same setup as shot 2 | Small head movement |
| 5 | 0:44.80 | 0:48.73 | 3.93 s | The bench two-shot again, slightly different framing | The man smiles and the boy turns towards camera |
| – | 0:48.73 | end | 1 frame | Black | – |

- **Average shot length:** 9.75 s.
- **Structure:** A–B–C–B–A. It opens and closes on the pair, with the singles in between. The turn towards camera is saved for the end.
- **Screen direction:** the man in shots 2 and 4 faces left and the boy in shot 3 faces right, so the cuts read as a conversation.
- **Tone changes with the cut:** the bench shots are mid-toned (average brightness about 120 of 255). The singles are mostly white (about 190–200).

## 3. Transitions

- All four shot changes are single-frame hard cuts. There are no dissolves, wipes, flashes or light leaks.
- **The text ignores the cuts.** At 0:23.43 and 0:44.80 the same page stays up across the edit. Run the text as one continuous layer above the whole timeline instead of restarting it per shot.
- The last frame cuts straight to black with no fade.

## 4. Camera

- **Shot 5:** effectively locked. Drift is under 4 px (0.6% of frame width).
- **Shot 1:** gentle handheld drift, up to about 25 px sideways and 30 px vertically (4% of frame width, 11% of height).
- **Shots 2–4:** no deliberate move seen. Exact drift is unreliable here because the person fills most of the frame.
- **Zoom:** none. Scale stays within about ±3% throughout, which is within tracking error.
- Energy comes from the text, never from the camera. Do not add shake, parallax or a slow push-in.

## 5. Colour

| Role | Value | Basis |
|---|---|---|
| Black (hair, tree, bench) | `#020202`–`#040404` | Measured |
| White (sky) | `#FCFCFC` | Measured |
| Neutral paper | `#FCFCFC` | Measured |
| Cream paper | `#FCF6F3` to `#FFF3ED` | Measured, shot 3 |
| Pink paper | `#FFEDED` | Measured, shot 3 |
| Ink over bright areas | about `#D17276` | Measured, after blending |
| Ink over mid-tones | about `#9E5855` | Measured, after blending |
| Ink over dark clothing | about `#85484C` | Measured, after blending |

- The footage is neutral to slightly warm. The visible tint comes mostly from the paper, so the whole frame flickers between white, cream and pink.
- Tints look much stronger over the mid-toned bench shots than over white sky.
- Overall brightness changes little from page to page (standard deviation 2–5 levels of 255). The flicker is in colour and detail, not exposure. Keep it that way to avoid strobing.
- No blue, green or second accent colour.

## 6. Text pages

One loop holds **21 distinct pages in 22 slots**; page 15 fills two slots. The loop lasts about **1.94 s** and repeats in the same order.

| # | Script | Style | Paper |
|---|---|---|---|
| 1 | Romanised Hindi/Urdu and English | Bold serif: italic lines above, roman below ("reason to die, a craving to live") | Strong pink |
| 2 | Hindi | Bold print in two columns, out of focus | Pink |
| 3 | English | Small, loose cursive letter | White |
| 4 | Bengali | Printed book page with a large outlined-looking title | Cream, pink side edges |
| 5 | Romanised Hindi/Urdu | Neat slanted handwriting ("Manzilen paas…") | Cream |
| 6 | Bengali | Small print with a huge heavy headline cropped by the bottom edge | White |
| 7 | English | Rough handwritten capitals ("ARE YOU AFRAID") | White, faint rules |
| 8 | Hindi | Dense handwriting in paired lines | White |
| 9 | English | Centred serif verse (Hamlet's "mortal coil" speech) | White |
| 10 | Hindi | Light print, widely spaced | White |
| 11 | Bengali | Brush-like handwriting with crossings-out | White |
| 12 | English | Very large, widely spaced book serif ("The Institutes of Manu…") | Cream |
| 13 | Hindi | Large handwriting on ruled lines | Cream |
| 14 | Romanised verse and English | Centred italic serif, then roman "I will meet you yet again." | White |
| 15 | Bengali | Dense manuscript with crossings-out (**double hold**) | Pink |
| 16 | Hindi | Large slanted handwriting | White |
| 17 | Hindi | Clean print, centred | Pale pink |
| 18 | Hindi | Print in a narrow left column | Pale pink |
| 19 | Unreadable | Almost blank page with faint marks: a visual rest | White |
| 20 | Hindi | Print, two pairs of lines | White |
| 21 | English | Sparse, widely spaced handwriting ("certain things") | White |

### Typeface

There is no single typeface. The variety *is* the style: about half handwriting and half print, across three scripts.

- **Latin print:** old-style book serifs with a letterpress feel, in roman and italic. The clip is too small to name the exact fonts.
- **Hindi and Bengali print:** traditional, high-contrast book faces.
- **Handwriting:** real pen on paper, with uneven pressure, crossings-out and ruled lines.
- **Never:** geometric sans-serifs, clean UI type, outlines, drop shadows or text boxes.

Suggested substitutes (my picks, not identified from the clip):

| Use | Fonts |
|---|---|
| Latin print | EB Garamond, Cormorant Garamond, IM Fell English |
| Hindi print | Tiro Devanagari Hindi |
| Bengali print | Tiro Bangla |
| Handwriting | Scans of real writing. Fonts such as Kalam or Homemade Apple are a fallback |

### Layout

- Pages fill the frame and **bleed off the edges**. Cropped words are intended.
- Mix sizes sharply. Line spacing runs from about 13% of frame height (page 9) to 25% (page 12).
- Neighbouring pages should differ in script, size or paper colour, so every swap registers.
- Text runs straight across faces and clothes. Nothing is moved to protect the subject.
- Viewers catch single phrases, not whole pages. Anything that must be read needs a separate, longer treatment.

## 7. How the text enters and exits

- **Enter:** complete, on a single frame, at full strength.
- **Hold:** 2 or 3 frames at 30 fps, averaging 2.65 (0.088 s). A typical run is 3-2-3-3-2-3-2-3-3. The page does not move, scale or change opacity while held.
- **Exit:** replaced by the next page. There is no gap between pages.
- **Longest hold:** page 15, 5–6 frames. It gives the loop a small hitch.
- Faint traces of the previous page sometimes show in white areas. This is probably video compression, not a crossfade, so do not recreate it.

## 8. How the text sits in the picture

- Ink disappears in black hair and the tree trunk, is strongest on mid-toned skin and shirts, and is pale against white sky.
- People therefore look *written on*, while the text behind them looks like faded paper.
- **Inferred:** the pages are blended with a darkening mode. Plain multiply explains the text vanishing in black, but not why it fades on white. That suggests colour burn, or multiply with the highlights lifted afterwards.
- No cut-outs are needed; the blend alone creates the depth.

## 9. Texture and grain

- **Film grain:** fine, monochrome and constantly changing. It is most visible in mid-tones and nearly absent in pure black and white.
- **The clip hides its own grain.** It is heavily compressed (about 0.46 Mbps). Grain is clearest every 5 s (0:10, 0:15, 0:20…), where the video stores a fresh full frame, then smears. Match those frames, not the ones between.
- **Paper:** ruled lines, page edges, uneven tint, show-through and soft-focus scans. Keep these flaws.
- **Not present:** dust, scratches, gate weave, vignette, light leaks or chromatic aberration.

## 10. Sound

I measured the audio but could not listen to it, so this guide does not describe the music or voice. Loudness is −14.5 LUFS with a narrow 4.9 LU range. I did not test whether the cuts land on beats.

## 11. Rebuild recipe

Layers, bottom to top:

1. **Footage:** desaturate, crush blacks, blow out the sky.
2. **Pages:** one looping sequence across the whole timeline.
3. **Grain:** monochrome, new pattern every frame, weighted to mid-tones.

Starting values (tune by eye):

| Setting | Value |
|---|---|
| Frame | 2.35:1, for example 1920×816 |
| Page hold | 30 fps: alternate 3 and 2 frames, slightly favouring 3. 24 fps: 2 frames |
| Loop | 20–24 pages, about 2 s |
| Page blend | Colour burn at 60–80%, or multiply at 80–100% |
| Source ink | `#C8202F` on white, cream or pink paper |
| Grain | 6–10% opacity, overlay or soft light |

```css
.footage { filter: grayscale(1) contrast(1.35) brightness(1.08); }
.page    { position: absolute; inset: 0; mix-blend-mode: color-burn; opacity: .7; }
.grain   { position: absolute; inset: 0; mix-blend-mode: soft-light; opacity: .08; }
```

Choose the visible page from the frame number, so every render matches:

```js
const HOLD = 2.65; // frames at 30 fps
const slot = Math.floor(frame / HOLD) % slots.length; // list page 15 twice in slots
```

### Choosing footage

- Backlit or plain-sky backgrounds, with dark hair and pale or textured clothing.
- Profiles, backs of heads and quiet conversation. Small gestures only.
- Large empty areas for the text to fill.

## 12. Checklist

- [ ] Shots last long enough to feel still (about 10 s)
- [ ] Every transition is a hard cut
- [ ] Text runs across cuts without restarting
- [ ] Pages swap instantly and never animate
- [ ] Handwriting and print, and more than one script, are mixed
- [ ] Red is the only accent colour
- [ ] Text vanishes in blacks and is strongest on skin and clothing
- [ ] Grain survives the final export (use a high bitrate)

**Accessibility:** rapid flicker can affect photosensitive viewers. Keep page brightness close, run a flash test (such as PEAT) before publishing, and consider a warning.
