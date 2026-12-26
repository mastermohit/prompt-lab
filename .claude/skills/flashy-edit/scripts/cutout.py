#!/usr/bin/env python3
"""Cut people out of frames.

  cutout.py WORK masks 300-340,353          -> WORK/masks/NNNNN.png   (head/body masks for disc, draw)
  cutout.py WORK figure NAME FRAME x y w h [--turn 1] -> WORK/figures/NAME.png (RGBA, for rows and glow)

--turn is quarter turns counter-clockwise, for people lying sideways. x y w h are in the cropped
source frame. Both write a review sheet to WORK/sheets: look at it, segmentation fails on blur and
on black suits against black."""
import argparse, hashlib, os, urllib.request
import cv2, numpy as np
URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_human_seg.onnx"
SHA = "01eb6a29a5c4d8edb30b56adad9bb3a2a0535338e480724a213e0acfd2d1c73c"

def model():
    import onnxruntime as ort
    p = os.path.expanduser("~/.cache/flashy-edit/u2net_human_seg.onnx")
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True); print("downloading person model (176 MB)"); urllib.request.urlretrieve(URL, p + ".part"); os.replace(p + ".part", p)
    if hashlib.sha256(open(p, "rb").read()).hexdigest() != SHA: raise SystemExit(f"{p} does not match the expected checksum; delete it and retry")
    s = ort.InferenceSession(p); return s, s.get_inputs()[0].name

def segment(m, im):
    s, n = m; x = im[:, :, ::-1].astype(np.float32); x = (x / max(x.max(), 1)) ** .6
    x = (cv2.resize(x, (320, 320), interpolation=cv2.INTER_AREA) - [.485, .456, .406]) / [.229, .224, .225]
    r = s.run(None, {n: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
    r = (r - r.min()) / (np.ptp(r) + 1e-6); return cv2.resize(r, im.shape[1::-1], interpolation=cv2.INTER_CUBIC).clip(0, 1)

def tint(im, m): return (im * m[..., None] + np.array([200, 60, 0]) * (1 - m[..., None])).astype("u1")

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("work"); sp = ap.add_subparsers(dest="cmd", required=True)
a1 = sp.add_parser("masks"); a1.add_argument("frames")
a2 = sp.add_parser("figure"); a2.add_argument("name"); a2.add_argument("frame", type=int); a2.add_argument("box", type=int, nargs=4); a2.add_argument("--turn", type=int, default=0); a2.add_argument("--dark", type=float, default=0, help="for dark clothes on a lighter wall: also keep pixels darker than this (try 0.12)")
a = ap.parse_args(); W = a.work; m = model()
if a.cmd == "masks":
    fr = [k for p in a.frames.split(",") for k in (range(int(p.split("-")[0]), int(p.split("-")[1]) + 1) if "-" in p else [int(p)])]
    os.makedirs(f"{W}/masks", exist_ok=True); r = []
    for i in fr:
        im = cv2.imread(f"{W}/src/{i:05d}.png"); k = segment(m, im); cv2.imwrite(f"{W}/masks/{i:05d}.png", (k * 255).astype("u1"))
        t = cv2.resize(tint(im, k), (240, 180)); cv2.putText(t, str(i), (4, 20), 0, .6, (255, 255, 255), 2); r.append(t)
    r += [np.zeros_like(r[0])] * (-len(r) % 8); out = f"{W}/sheets/masks.png"; cv2.imwrite(out, np.vstack([np.hstack(r[k:k+8]) for k in range(0, len(r), 8)]))
else:
    x, y, w, h = a.box; im = np.rot90(cv2.imread(f"{W}/src/{a.frame:05d}.png")[y:y+h, x:x+w], a.turn); im = cv2.resize(im, (round(im.shape[1] * 640 / im.shape[0]), 640), interpolation=cv2.INTER_CUBIC)
    k = np.pad(im, ((90, 90), (160, 160), (0, 0)), mode="edge"); k = segment(m, k)[90:-90, 160:-160]    # the model needs air around the body
    z = k > .45
    if a.dark:
        g = cv2.GaussianBlur(im.max(2).astype(np.float32) / 255, (0, 0), 3); ref = np.percentile(g, 95); near = cv2.dilate((k > .3).astype("u1"), np.ones((61, 61))) > 0
        body = np.arange(640)[:, None] > 260                 # below the chest the dark cloth decides, above it the model does
        z = np.where(body, near & (g < a.dark * ref), z | (near & (g < a.dark * ref)))
    z = cv2.morphologyEx(cv2.morphologyEx(z.astype("u1"), cv2.MORPH_OPEN, np.ones((7, 7))), cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (21, 21)))
    n, l, st, _ = cv2.connectedComponentsWithStats(z)
    if n < 2: raise SystemExit("no person found in that box; try another frame or a tighter box")
    z = (l == 1 + st[1:, 4].argmax()).astype("u1"); body = z.sum()
    n, l, st, _ = cv2.connectedComponentsWithStats(1 - z)
    for q in range(1, n):                                    # fill small holes (belt, buttons), keep gaps between limbs
        if st[q, 4] < .06 * body: z[l == q] = 1
    z = z.astype(np.float32); z = np.clip((cv2.GaussianBlur(z, (0, 0), 4) - .5) * 3 + .5, 0, 1)
    os.makedirs(f"{W}/figures", exist_ok=True); cv2.imwrite(f"{W}/figures/{a.name}.png", np.dstack([im, (z * 255).astype("u1")])); out = f"{W}/sheets/figure-{a.name}.png"; cv2.imwrite(out, np.hstack([im, tint(im, z)]))
print("review:", out)
