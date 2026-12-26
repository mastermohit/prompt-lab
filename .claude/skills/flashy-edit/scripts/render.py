#!/usr/bin/env python3
"""Render a plan.

  render.py PLAN WORK --sheet            storyboard: one frame per shot (no approval needed)
  render.py PLAN WORK --out FILM.mp4     full film (needs approvals.brief and approvals.plan, and a passing plan check)"""
import argparse, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
import common, looks
ST = P = None

def init(plan, work):
    global ST, P; P = common.load(plan); ST = looks.Studio(P, work)

def frame(f):
    s = next(s for s in P["shots"] if s["at"] <= f < s["at"] + s["len"]); do = s["do"]; i = common.source_frame(s, f)
    if do in ("black", "white"): o = ST.solid(0 if do == "black" else looks.WHITE)
    elif do in ("rows", "rows_inv"): o = ST.rows(f, s)
    elif do == "spiral": o = ST.spiral(f, s)
    elif do.startswith("glow"): o = ST.multiply(f, s)
    else: o = getattr(ST, do)(i, s)
    if "squares" in s: o = ST.squares(o, s.get("seed", 1), s["squares"] == "burst")
    pops = [{**p, "y": p["y"] - .0073 * np.sin(min((f - p["pop"]) / 60, 1) * 1.57), "rot": p.get("rot", 0) + (f - p["pop"]) * (.1 if p.get("flip") else -.1)} for p in s.get("pops", []) if f >= p["pop"]]
    if pops: o = ST.glowing(pops, "glow", o)
    if "tiles" in s: a, b = s["tiles"]; o = ST.tiles(o, a + (b - a) * (f - s["at"]) / max(s["len"] - 1, 1))
    v = 1 if s.get("caption") == "blink" else .2 if do == "glow_dark" else 0 if do in common.LIGHT else 1
    return (np.clip(ST.captions(o.astype(np.float32), v), 0, 1) * 255 + .5).astype("u1")

def small(f):
    im = frame(f); h, w = im.shape[:2]; t = cv2.resize(im, (round(260 * w / h), 260), interpolation=cv2.INTER_AREA)[:, :, ::-1].copy(); cv2.rectangle(t, (0, 0), (38, 16), (255, 255, 255), -1); cv2.putText(t, str(f), (2, 13), 0, .42, (0, 0, 255), 1, cv2.LINE_AA); return t

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("plan"); ap.add_argument("work"); ap.add_argument("--sheet", action="store_true"); ap.add_argument("--out"); a = ap.parse_args()
    plan = common.load(a.plan); n = common.total(plan); fps = plan["fps"]
    if not a.sheet:
        if not a.out: raise SystemExit("give --sheet or --out FILM.mp4")
        for k, why in (("brief", "Agree the brief"), ("plan", "Show the storyboard")):
            if not str(plan.get("approvals", {}).get(k, "")).strip(): raise SystemExit(f"STOP: approvals.{k} is empty. {why} and wait for the user's yes.")
        if subprocess.run([sys.executable, os.path.join(looks.HERE, "plan_check.py"), a.plan, a.work]).returncode: raise SystemExit("STOP: the plan check failed")
    with ProcessPoolExecutor(min(os.cpu_count() or 2, 8), initializer=init, initargs=(a.plan, a.work)) as ex:
        if a.sheet:
            t = list(ex.map(small, [s["at"] + s["len"] // 2 for s in plan["shots"]])); c = max(1, 2000 // (t[0].shape[1] + 2)); t = [np.pad(x, ((1, 1), (1, 1), (0, 0)), constant_values=128) for x in t]; t += [np.zeros_like(t[0])] * (-len(t) % c)
            rows = [np.hstack(t[k:k+c]) for k in range(0, len(t), c)]
            for k in range(0, len(rows), 6): p = f"{a.work}/sheets/storyboard-{k//6:02d}.png"; cv2.imwrite(p, np.vstack(rows[k:k+6])); print(p)
            raise SystemExit
        W, H = plan["canvas"]; dur = n / fps; tmp = a.out + ".part.mp4"; audio = plan.get("audio", {}); fade = audio.get("fade_out", .25); end = min(audio.get("end", dur), dur)
        src = ["-i", plan["source"], "-map", "0:v", "-map", "1:a?", "-af", f"afade=t=out:st={max(end - fade, 0):.3f}:d={fade},apad"] if audio.get("keep", True) else []
        list(ex.map(abs, range(64)))                         # start workers first: forked later, they would hold ffmpeg's input open and it would never finish
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", *src, "-t", f"{dur:.4f}", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
        for im in ex.map(frame, range(n), chunksize=4): ff.stdin.write(im.tobytes())
        ff.stdin.close()
        if ff.wait(): raise SystemExit("ffmpeg failed")
    os.replace(tmp, a.out); print("wrote", a.out, f"{n} frames, {dur:.2f}s")
