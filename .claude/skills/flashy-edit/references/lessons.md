# Lessons

Each one cost a redo. Add new ones at the end of the right section.

## Reading footage
- Sampling every 0.1 s misses cuts of 1-2 frames. Check fast parts at the native frame rate.
- The user chose 0.1 s over 0.5 s sampling for this style. Do not go coarser.

## Structure
- Keep the source timeline 1:1 when the clip has a song or burned-in lyrics. Re-timing breaks sync at once.
- The hold only lands because of the barrage before it. Do not cut inside it; let figures arrive on beats instead.
- Tiny tempo errors add up: a period 0.1 frames off drifts 5 frames in 25 s. The fine search in `prepare.py` is there for this.
- A cut the footage already had is a fair place to start a scene, even off the beat.
- The tile wall must open quickly. Closed for more than about half a second, it reads as a stall.

## Picture
- Very dark footage turns to mush in a negative unless lifted first (`gain` about 2.4).
- Person masks fail on motion blur and on black suits against black. Choose another frame before trying to repair a mask.
- Masks lose dark shoulders, so a disc silhouette becomes a floating head. The `bust` option draws clean shoulders.
- A tight figure box cuts off limbs. The model needs air around the body.
- Take figures from the shot with the clearest full-length pose, not the most dramatic one.
- Labels are easy to get wrong. Zoom in and check that every line ends on the thing it names.
- Keep figures and dimension bars clear of the captions.

## Captions
- Use the user's words. The reference creator's name and text never belong in their film.
- Captions flip black or white with the background and otherwise never move.

## Flashing
- The first film had 11-13 light/dark changes in its worst second; the usual safety limit is 6 (3 flashes). Ask before making it, not after.

## Tools
- A late-starting audio track hides in the file's timestamps. The sync check has to decode with them.
- Start render workers before opening the ffmpeg pipe. Workers started later hold the pipe open and the render never ends.
- Nearly black frames still compress fine; check encoded frames, not just the rendered ones.
- PASS on numbers has missed ugly frames. Look at the sheets every time.
- The first cut detector used one fixed limit and called a fast camera roll a cut. When a check fails, look at the frames before believing it or changing it.
