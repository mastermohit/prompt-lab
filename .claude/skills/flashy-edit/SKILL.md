---
name: flashy-edit
description: Restyle the user's own footage as a "flashy edit" - a rapid collage reel where one subject flickers between photo, negative, threshold, heatmap, technical drawing, glowing-disc silhouette and cut-out treatments, cut hard to the beat, with tiny fixed captions and one long held shot. Runs from clip to finished MP4 with approval stops, a plan check and a final verdict that print PASS or FAIL. Use whenever the user asks for a flashy edit, wants a reel, short or film "in that style", "like the Abhimanyu one" or "like the reference clip", or asks for fast treatment-swapping, strobing, heatmap, blueprint or silhouette edits of a video, even if they never say "flashy-edit". Also use to revise a film made with it or to log feedback in reels.md.
---

# Flashy edit

Hold the subject still and change the treatment. Fast barrage, one long hold, looser release, black.

## Before starting

Read `reels.md`: the user's logged likes and changes override the defaults here. Read `references/style_guide.md` for the look and `references/lessons.md` for the traps. Open the other references at the step that names them.

Needs `ffmpeg` and `pip install opencv-python-headless numpy pillow onnxruntime`. Put each film in its own folder outside the skill. `$S` below is this skill's folder.

## Steps

1. **Study the clip.** `python3 $S/scripts/prepare.py CLIP WORK`, then look at every image in `WORK/sheets/`.
2. **Write the brief** from `assets/templates/brief.md`.
   **STOP 1: brief.** Show it and ask for the caption text and the flash level. Wait.
3. **Write the plan**, starting from `assets/templates/plan.json`. Format, treatments and cut-outs: `references/plan_format.md`. Order of work: `references/workflow.md`.
4. **Plan check.** `python3 $S/scripts/plan_check.py PLAN WORK`. Fix the plan until it prints `PLAN CHECK: PASS`.
5. **Storyboard.** `python3 $S/scripts/render.py PLAN WORK --sheet`. Look at it and fix faults first.
   **STOP 2: plan.** Show the storyboard, the scene list and any warnings. Wait.
6. **Render.** `python3 $S/scripts/render.py PLAN WORK --out FILM.mp4`. It refuses without both approvals and a passing check.
7. **Final verdict.** `python3 $S/scripts/verdict.py PLAN WORK FILM.mp4`, then look at `WORK/sheets/verdict-00.png`. Fix and repeat until `FINAL VERDICT: PASS`.
   **STOP 3: film.** Send the film with the printed result and any warnings. Ask what they liked and what to change. Wait.
8. **Log it.** Add the answer to `reels.md`, in their words. If it changes how future films should be made, add it to `references/lessons.md` too.

## Rules for the stops

- A stop ends your turn. Silence, or an answer about something else, is not a yes.
- On a yes, quote it with the date in the plan's `approvals`. Never write an approval the user did not give: those fields are what let the render run.
- If shots, captions or flash level change after a yes, clear `approvals.plan` and show the storyboard again.
- `flash` starts as `undecided`. Only the user can choose `approved`; this style can trigger seizures in people with photosensitive epilepsy. If they choose it, tell them to post with a flashing warning.
- PASS means the file matches the plan. It says nothing about taste; that is what the user decides at stop 3.
- Report a FAIL as a FAIL, with the line that failed. Do not loosen a check to get a PASS.
