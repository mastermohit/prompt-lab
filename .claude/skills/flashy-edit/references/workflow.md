# Workflow detail

## 1. Study
`prepare.py` writes cropped frames to `WORK/src/`, contact sheets (every 3rd frame, numbered) to `WORK/sheets/`, and `WORK/meta.json` with the crop, likely cuts and beat.

- Check the crop on a sheet. It is found from the brightest value each pixel ever reaches, so a dark edge can be cut off.
- `likely_cuts` is a list of candidates. Cuts inside a very fast camera move can be missed. Confirm by eye.
- `beat.strength` under about 3 means a weak pulse; set `beat` to null instead of cutting to a guess.
- New reference clip from the user? Extract a frame every 0.1 s, plus every native frame in fast parts, and write a new style guide for it. Leave the existing one alone.

## 2. Brief (stop 1)
Fill `assets/templates/brief.md`. Two things cannot be guessed:
- **Captions**: the user's own title, name or lyric. Never carry over a reference creator's name.
- **Flash level**: `calm` keeps to 3 flashes a second. `approved` is the full style, which goes far past it. Recommend calm for public posting.

## 3. Plan
1. Mark the shots the clip already has, and choose the long hold: the strangest or stillest shot, at least 2.5 s.
2. Keep the source timeline 1:1 if there is music, speech or burned-in lyrics. The barrage may borrow frames from later.
3. Pick frames for discs and drawings. Make masks, then look at them.
4. Make 3-5 figure cut-outs if the film has a full-length person. If not, leave out rows, pops and the glow finale.
5. Write shots scene by scene. Put `"scene": true` where a new scene starts.
6. End with the glow finale if there are figures, then 10 or more black frames.

For calm: barrage shots of about 6-12 frames, and at most 6 light/dark changes in any second. Move between treatments on the same side (photo, heat, chalk, disc) so the picture still changes often.

## 4. Plan check, storyboard (stop 2)
Show the user the storyboard images, a scene list in plain words (time, what happens), and every WARN line. The storyboard shows the middle frame of each shot. Check labels point at the right things, silhouettes read as people, and nothing covers the captions.

## 5. Render and verdict (stop 3)
A 26 s vertical film took about 1 minute to render on 4 cores. The verdict takes a few seconds. It checks size, frame count, captions, black ending, that flips land on their planned frames, the hold, flash rate, and sound sync. You cannot hear the audio, so say so if the user asks about the mix.

## 6. Log
Copy the entry template at the top of `reels.md`. Quote the user. If they gave no opinion, write "No feedback yet". If the skill folder is read-only, give the user the entry to add themselves.
