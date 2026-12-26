#!/usr/bin/env python3
"""verdict.py PLAN WORK FILM.mp4  ->  measures the finished file, prints FINAL VERDICT: PASS or FAIL (exit 1).
Also writes WORK/sheets/verdict-*.png for you to look at: the numbers cannot judge taste."""
import json, os, subprocess, sys
from fractions import Fraction
import cv2, numpy as np
import common, looks
from common import *

plan, work, film = common.load(sys.argv[1]), sys.argv[2], sys.argv[3]; r = Report("FINAL VERDICT"); n = total(plan); fps = plan["fps"]; W, H = plan["canvas"]; st = looks.Studio(plan, work)
probe = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", film], capture_output=True, text=True); info = json.loads(probe.stdout or "{}").get("streams", []); v = next((s for s in info if s["codec_type"] == "video"), None)
if not r.check(v is not None, "film opens and has a picture", film): sys.exit(r.finish())
r.check([v["width"], v["height"]] == [W, H], "size", f"{v['width']}x{v['height']}"); r.check(abs(float(Fraction(v["r_frame_rate"])) - fps) < .01, "frame rate", v["r_frame_rate"])
boxes = {}
for k, (x, y) in st.caption_boxes().items(): w = 230 * st.u; boxes[k] = [int(max(q, 0)) for q in ((y, y + 62*st.u, x, x + w) if k == "top_left" else (y, y + 62*st.u, x - w, x) if k == "top_right" else (y, y + 32*st.u, x - w, x + w))]
cap = cv2.VideoCapture(film); lum, seen, small, tail_max, k = [], {b: 0 for b in boxes}, [], 0, 0; tail = plan["shots"][-1]["at"]; tiles = []
while True:
    ok, im = cap.read()
    if not ok: break
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); s = cv2.resize(g, (36, 64), interpolation=cv2.INTER_AREA).astype(float); lum.append(s.mean()); small.append(s)
    for b, (y0, y1, x0, x1) in boxes.items(): seen[b] += g[y0:y1, x0:x1].std() > 8
    if k >= tail:
        z = g.copy()
        for y0, y1, x0, x1 in boxes.values(): z[max(y0-12, 0):y1+12, max(x0-12, 0):x1+12] = 0
        tail_max = max(tail_max, int(np.percentile(z, 99.9)))
    if k % max(1, n // 60) == 0: t = cv2.resize(im, (round(260 * W / H), 260), interpolation=cv2.INTER_AREA); cv2.putText(t, str(k), (3, 16), 0, .5, (0, 0, 255), 2); tiles.append(t)
    k += 1
r.check(k == n, "frame count matches the plan", f"{k} / {n}")
if k:
    c = max(1, 2000 // tiles[0].shape[1]); tiles += [np.zeros_like(tiles[0])] * (-len(tiles) % c); p = f"{work}/sheets/verdict-00.png"; cv2.imwrite(p, np.vstack([np.hstack(tiles[q:q+c]) for q in range(0, len(tiles), c)]))
    low = min(seen.values()) / k; r.check(low >= .85, "captions stay on screen", ", ".join(f"{b} {q/k:.0%}" for b, q in seen.items())); r.check(tail_max < 24, "ends on black apart from captions", f"brightest {tail_max}")
    # planned light/dark flips must really be in the file, on the right frame
    P = [s["do"] in LIGHT for s in plan["shots"] for _ in range(s["len"])][:k]; flips = [i for i in range(1, len(P)) if P[i] != P[i-1] and not any("tiles" in s and s["at"] - 1 <= i <= s["at"] + s["len"] for s in plan["shots"])]
    hit = sum((lum[i] > lum[i-1]) == P[i] and abs(lum[i] - lum[i-1]) > 15 for i in flips); r.check(hit >= .9 * len(flips), "planned light/dark flips land on their frame", f"{hit} of {len(flips)}")
    hold = max((s for s in plan["shots"] if s["section"] == "hold"), key=lambda s: s["len"]); at = [i for i in range(hold["at"] + 1, min(hold["at"] + hold["len"], k)) if i not in [p["pop"] for p in hold.get("pops", [])]]
    hid = [at[q] for q in spikes([float(np.abs(small[i] - small[i-1]).mean()) for i in at])]; r.check(bool(at) and not hid, "hold has no hidden cut", f"cut at frame {hid[:5]}" if hid else "")
    state, states = lum[0] > 110, []                        # hysteresis so noise near the middle does not count
    for q in lum: state = q > 120 if not state else q > 95; states.append(state)
    w, at = worst_second(states, fps); over = w > MAX_CHANGES_PER_SECOND; msg = f"{w} light/dark changes in the worst second (frame {at}), limit {MAX_CHANGES_PER_SECOND}"
    if plan.get("flash") == "approved" and plan.get("approvals", {}).get("flash"): (r.warn("rapid flashing, approved by the user: post with a warning", msg) if over else r.check(True, "flash rate", msg))
    else: r.check(not over, "flash rate", msg)
if plan.get("audio", {}).get("keep", True):
    has = any(s["codec_type"] == "audio" for s in info); src_has = os.path.exists(f"{work}/audio.wav") and os.path.getsize(f"{work}/audio.wav") > 1000
    if src_has and r.check(has, "sound is present"):
        dec = lambda q: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", q, "-vn", "-af", "aresample=async=1:first_pts=0", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float)
        a, b = dec(plan["source"]), dec(film); m = min(len(a), len(b), 8000 * 20); a, b = a[:m], b[:m]; N = 2 * m; cc = np.fft.irfft(np.fft.rfft(b, N) * np.conj(np.fft.rfft(a, N))); lag = int(cc.argmax()); lag = lag - N if lag > N / 2 else lag; q = cc.max() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)
        r.check(abs(lag) <= 8000 // fps and q > .8, "sound is in sync with the source", f"offset {lag/8:.0f} ms, match {q:.2f}")
r.check(all(plan.get("approvals", {}).get(k, "").strip() for k in ("brief", "plan")), "brief and plan approvals are quoted in the plan")
print("look at:", f"{work}/sheets/verdict-00.png"); sys.exit(r.finish())
