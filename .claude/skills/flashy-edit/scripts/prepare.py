#!/usr/bin/env python3
"""Study a clip: extract frames, find the picture area, cuts and beat, draw contact sheets.

  prepare.py CLIP WORKDIR [--fps N]

Writes WORKDIR/src/NNNNN.png (cropped picture), sheets/*.png and meta.json."""
import argparse, glob, json, os, subprocess, wave
import cv2, numpy as np
from common import spikes

def run(*a): subprocess.run(a, check=True)

def beat(path, fps, seconds):
    """Tempo from onset autocorrelation. Returns first beat and period, in frames."""
    w = wave.open(path); x = np.frombuffer(w.readframes(-1), "<i2") / 32768
    hop = 22050 // 100; n = max(len(x) // hop - 10, 0)
    if n < 300 or np.abs(x).max() < .01: return None
    win = np.hanning(2048)
    seg = np.stack([np.pad(x[i*hop:i*hop+2048], (0, 2048))[:2048] for i in range(n)])
    spec = np.log1p(10 * np.abs(np.fft.rfft(seg * win, axis=1)))
    on = np.maximum(np.diff(spec, axis=0), 0).sum(1); on = np.maximum(on - np.convolve(on, np.ones(40)/40, "same"), 0)
    best = (-1, 0, 0); t = np.arange(len(on))
    def search(periods, best):
        for period in periods:
            ph = np.arange(0, period, .5); grid = ph[:, None] + period * np.arange(int(len(on) / period) - 1)[None]
            sc = np.maximum.reduce([np.interp(grid + d, t, on) for d in (-1, 0, 1)]).mean(1) * np.exp(-.5 * (np.log2(period / 50) / .8) ** 2)
            k = sc.argmax()
            if sc[k] > best[0]: best = (sc[k], ph[k], period)
        return best
    best = search(np.arange(30, 86, .1), best)              # 70-200 BPM at 100 Hz
    best = search(np.arange(best[2] - .12, best[2] + .12, .01), best)   # fine pass: errors add up over the clip
    return {"first": round(float(best[1] * fps / 100), 2), "period": round(float(best[2] * fps / 100), 3),
            "bpm": round(float(6000 / best[2]), 1), "strength": round(float(best[0] / (on.mean() + 1e-9)), 2)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("clip"); ap.add_argument("work"); ap.add_argument("--fps", type=int, help="default: the clip's own rate, halved above 30")
    a = ap.parse_args(); W = a.work
    if glob.glob(f"{W}/src/*.png"): raise SystemExit(f"{W}/src already has frames; use a new work folder")
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", a.clip], capture_output=True, text=True, check=True).stdout)["streams"]
    if not a.fps:
        q = next(s for s in info if s["codec_type"] == "video")["avg_frame_rate"].split("/"); a.fps = round(int(q[0]) / int(q[1])); a.fps = round(a.fps / 2) if a.fps > 30 else a.fps
    os.makedirs(f"{W}/src", exist_ok=True); os.makedirs(f"{W}/sheets", exist_ok=True)
    run("ffmpeg", "-v", "error", "-i", a.clip, "-vf", f"fps={a.fps}", "-start_number", "0", f"{W}/src/%05d.png")
    fs = sorted(glob.glob(f"{W}/src/*.png")); n = len(fs)
    peak = np.maximum.reduce([cv2.imread(f).max(2) for f in fs[::max(1, n // 80)]])   # brightest value ever seen per pixel
    ys, xs = np.where((peak > 24).mean(1) > .25)[0], np.where((peak > 24).mean(0) > .15)[0]
    h, w = peak.shape; crop = [int(xs[0]), int(ys[0]), int(xs[-1] - xs[0] + 1), int(ys[-1] - ys[0] + 1)] if len(ys) and len(xs) else [0, 0, w, h]
    if crop[2] < w or crop[3] < h: crop = [crop[0] + 2, crop[1] + 2, crop[2] - 4, crop[3] - 4]
    x, y, cw, ch = crop; prev = None; jumps = [0.0]; row = []
    for i, f in enumerate(fs):
        im = cv2.imread(f)[y:y+ch, x:x+cw]; cv2.imwrite(f, im, [cv2.IMWRITE_PNG_COMPRESSION, 1])
        g = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (48, 36), interpolation=cv2.INTER_AREA).astype(float)
        if prev is not None: jumps.append(float(np.abs(g - prev).mean()))
        prev = g
        if i % 3 == 0:
            t = cv2.resize(im, (240, max(1, round(240 * ch / cw)))); cv2.rectangle(t, (0, 0), (46, 18), (255, 255, 255), -1)
            cv2.putText(t, str(i), (3, 14), 0, .5, (0, 0, 255), 1, cv2.LINE_AA); row.append(t)
    for p in range(0, len(row), 40):
        part = row[p:p+40]; part += [np.zeros_like(row[0])] * (-len(part) % 8)
        cv2.imwrite(f"{W}/sheets/{p//40:02d}.png", np.vstack([np.hstack(part[k:k+8]) for k in range(0, len(part), 8)]))
    b = None
    if any(q["codec_type"] == "audio" for q in info):
        run("ffmpeg", "-v", "error", "-y", "-i", a.clip, "-vn", "-ac", "1", "-ar", "22050", f"{W}/audio.wav")
        b = beat(f"{W}/audio.wav", a.fps, n / a.fps)
    meta = dict(clip=os.path.abspath(a.clip), fps=a.fps, frames=n, original=[w, h], crop=crop, likely_cuts=spikes(jumps), beat=b)
    json.dump(meta, open(f"{W}/meta.json", "w"), indent=1); print(json.dumps(meta))
main()
