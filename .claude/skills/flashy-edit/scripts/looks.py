"""The picture treatments. Each returns a full-canvas float RGB image in 0..1."""
import math
from functools import lru_cache
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import os
HERE = os.path.dirname(os.path.abspath(__file__)); FONTS = os.path.join(HERE, "..", "assets", "fonts")
cv2.setNumThreads(1)

def hexc(h): h = h.lstrip("#"); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255
WHITE, PAPER = hexc("FCF9FD"), hexc("D9D9D6")
_S = np.array([[22,8,72],[48,6,134],[136,8,156],[240,16,208],[255,32,24],[255,140,0],[252,237,0]], np.float32) / 255
HEAT = np.stack([np.interp(np.linspace(0, 1, 256), [0,.2,.38,.52,.66,.82,1], _S[:, k]) for k in range(3)], 1).astype(np.float32)
SQUARES = [hexc(c) for c in ("D8D2A8", "A82A1C", "6E4426", "14100F", "3A1E1A")]

class Studio:
    def __init__(self, plan, work):
        self.plan, self.work = plan, work
        self.W, self.H = W, H = plan["canvas"]; self.u = u = min(W, H) / 1080
        h, w = cv2.imread(f"{work}/src/00000.png").shape[:2]; s = min(W / w, H / h)
        self.PW, self.PH = PW, PH = min(W, round(w * s)), min(H, round(h * s)); self.X0, self.Y0 = (W - PW) // 2, (H - PH) // 2
        self.yy, self.xx = np.mgrid[0:H, 0:W].astype(np.float32); self.py, self.px = np.mgrid[0:PH, 0:PW].astype(np.float32)
        rng = np.random.default_rng(4); n = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), 2 * u); self.fibre = (n - n.mean()) / n.std() * .012
        st = cv2.GaussianBlur(rng.random((PH, PW)).astype(np.float32), (0, 0), .75 * u); self.stipple = np.argsort(np.argsort(st.ravel())).reshape(PH, PW).astype(np.float32) / (PH * PW)
        saw = lambda a: np.clip(6.4 * np.abs((a / (9 * u)) % 1 - .5), 0, 1)
        self.h1, self.h2, self.H1 = saw(self.px + self.py), saw(self.px - self.py * 1.1), saw(self.xx + self.yy); self.tn = rng.random((60, 60))
    def font(self, name, size): return ImageFont.truetype(os.path.join(FONTS, name), max(9, round(size * self.u)))
    # ---- sources
    @lru_cache(16)
    def raw(self, i): return cv2.imread(f"{self.work}/src/{i:05d}.png")[:, :, ::-1].astype(np.float32) / 255
    @lru_cache(16)
    def pic(self, i):
        p = cv2.resize(self.raw(i), (self.PW, self.PH), interpolation=cv2.INTER_LANCZOS4); return np.clip(p + .45 * (p - cv2.GaussianBlur(p, (0, 0), 2.2)), 0, 1)
    @lru_cache(16)
    def lum(self, i, clip=3.):
        r = self.raw(i); g = r @ np.array([.3, .59, .11], np.float32)
        g = np.maximum(g, r.max(2) * .8)                     # keep red titles and red light visible
        lo, hi = np.percentile(g, (1, 99.6)); g = np.clip((g - lo) / max(hi - lo, .08), 0, 1) ** .8
        g = cv2.createCLAHE(clip, (6, 6)).apply((g * 255).astype("u1")); g = cv2.bilateralFilter(g, 7, 28, 5)
        return cv2.resize(g, (self.PW, self.PH), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    def mask(self, i):
        p = f"{self.work}/masks/{i:05d}.png"
        if not os.path.exists(p): return None
        m = cv2.imread(p, 0); return cv2.resize(m, (self.PW, self.PH), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    def solid(self, c): return np.ones((self.H, self.W, 3), np.float32) * c
    def band(self, p, bg): c = self.solid(bg); c[self.Y0:self.Y0+self.PH, self.X0:self.X0+self.PW] = p; return c
    def paint(self, o, fn):
        im = Image.fromarray((np.clip(o, 0, 1) * 255).astype("u1")); fn(ImageDraw.Draw(im), im); return np.asarray(im).astype(np.float32) / 255
    # ---- treatments
    def photo(self, i, s): return self.band(np.clip(self.pic(i) * s.get("gain", 1), 0, 1), 0)
    def neg(self, i, s): return 1 - self.photo(i, s)
    def lines(self, g, s=1.5, k=16):
        s *= self.u; d = cv2.GaussianBlur(g, (0, 0), s * 1.7) - cv2.GaussianBlur(g, (0, 0), s); return np.clip(1.08 - k * np.maximum(d - .008, 0), 0, 1)
    def thresh(self, i, s, inv=False):
        g = cv2.GaussianBlur(self.lum(i, 4.), (0, 0), 2.5 * self.u); loc = cv2.GaussianBlur(g, (0, 0), 34 * self.u)
        a = np.clip((g - (.55 * loc + .18)) * 22 + .5, 0, 1) * np.clip((np.abs(np.sin(g * 9.5)) - .10) * 9, 0, 1)
        return self.band((1 - a if inv else a)[..., None] * WHITE, WHITE if inv else 0)
    def thresh_inv(self, i, s): return self.thresh(i, s, True)
    def heat(self, i, s, inv=False):
        g = self.lum(i); g = 1 - g if inv else g; o = self.band(HEAT[(np.clip(g, 0, 1) * 255).astype(int)], HEAT[250 if inv else 14])
        return self.hud(o, s["hud"], s.get("center", [.5, .5]), 0 if inv else 255) if s.get("hud") else o
    def heat_inv(self, i, s): return self.heat(i, s, True)
    def hud(self, o, kind, c, v):
        u = self.u; x, y = self.X0 + c[0] * self.PW, self.Y0 + c[1] * self.PH; s = min(330 * u, self.PH * .42); col = (v,) * 3; f = self.font("Barlow-Medium.ttf", 17); w = max(1, round(2 * u))
        def fn(d, im):
            if kind == "frame":
                for dx in (0, -2 * s - 90 * u, 2 * s + 90 * u):
                    d.rectangle((x-s+dx, y-s, x+s+dx, y+s), outline=col, width=w); d.text((x+s+dx-3, y-s-4), "EFFECT", font=f, fill=col, anchor="rd")
                    t = Image.new("L", (round(90 * u), round(22 * u))); ImageDraw.Draw(t).text((0, 0), "HEATMAP", font=f, fill=255); t = t.rotate(90, expand=True); im.paste(col, (int(x-s+dx-22*u), int(y+s-92*u)), t)
                q = 18 * u; d.rectangle((x-q, y-q, x+q, y+q), outline=col, width=w)
                for a, b in ((1,0),(-1,0),(0,1),(0,-1)): d.line((x+a*8*u, y+b*8*u, x+a*q, y+b*q), fill=col, width=w)
            elif kind == "handles":
                q = 7 * u; d.rectangle((x-s, y-s, x+s, y+s), outline=col, width=w)
                for a, b in ((0,-s),(0,s),(-s,0),(s,0),(-s-24*u,0),(s+24*u,0)): d.rectangle((x+a-q, y+b-q, x+a+q, y+b+q), outline=col, width=w)
                d.line((x-60*u, y, x+60*u, y), fill=col, width=w); d.line((x, y-60*u, x, y+60*u), fill=col, width=w)
            else:                                            # "ruler"
                d.rectangle((x-42*u, y-20*u, x+42*u, y+20*u), outline=col, width=w)
                for q in (-1, 1):
                    d.line((x+q*60*u, y, x+q*230*u, y), fill=col, width=w)
                    for r in (120, 145, 170): d.line((x+q*r*u, y-11*u, x+q*r*u, y+11*u), fill=col, width=w)
                    d.line([(x+q*245*u, y-24*u), (x+q*258*u, y-24*u), (x+q*258*u, y+24*u), (x+q*245*u, y+24*u)], fill=col, width=w)
        return self.paint(o, fn)
    # ---- technical drawing
    def grid(self, bulge):
        a, b = (self.xx - self.W/2) / self.W, (self.yy - self.H/2) / self.W; f = self.W / (1 + bulge * (a*a + b*b)) / (54 * self.u); gx, gy = a * f, b * f
        l = np.minimum(np.abs((gx + .5) % 1 - .5), np.abs((gy + .5) % 1 - .5)) * 54; return 1 - .13 * np.clip(1.6 - l, 0, 1)
    def drawing(self, i, s):
        g = self.lum(i); m = self.mask(i) if s.get("mask", True) else None; L = np.minimum(self.lines(g), self.lines(g, 3., 11))
        mm = np.full_like(g, .75) if m is None else cv2.GaussianBlur(np.clip(m * 1.4, 0, 1), (0, 0), 2); t = np.clip(g * 1.15, 0, 1)
        ink = 1 - np.clip((self.stipple - t * 1.15) * 5, 0, 1) * .62
        ink = np.minimum(ink, 1 - (1 - self.h1) * np.clip((.42 - t) * 4, 0, 1) * .75); ink = np.minimum(ink, 1 - (1 - self.h2) * np.clip((.24 - t) * 6, 0, 1) * .75)
        k = (1 - (1 - ink) * (.2 + .8 * mm)) * (1 - (1 - L) * (.55 + .45 * mm))
        e = np.clip(np.minimum(self.py, self.PH - self.py) / (70 * self.u), 0, 1) * np.clip(np.minimum(self.px, self.PW - self.px) / (22 * self.u), 0, 1)
        c = self.grid(s.get("bulge", .35)) + self.fibre; c[self.Y0:self.Y0+self.PH, self.X0:self.X0+self.PW] *= 1 - (1 - k) * e
        return self.annotate(c[..., None] * PAPER, self.plan.get("drawings", {}).get(s.get("labels"), {}))
    def draw(self, i, s): return self.drawing(i, s)
    def chalk(self, i, s): return np.clip((1 - self.drawing(i, s) - .13) * 1.25, 0, 1) + hexc("050708")
    def annotate(self, o, spec):
        """spec: title, items [{text, slot tl|tr|bl|br|bc, point [x,y] 0..1 inside the picture}]"""
        u, W, H = self.u, self.W, self.H; f, ft = self.font("BarlowCondensed-Medium.ttf", 30), self.font("BarlowCondensed-Medium.ttf", 50); roomy = self.Y0 > 320 * u
        top, bot, ty = (self.Y0 - 216 * u, self.Y0 + self.PH + 136 * u, self.Y0 - 321 * u) if roomy else (170 * u, H - 190 * u, 60 * u)
        slots = {"tl": (80*u, top, "l"), "tr": (W-80*u, top, "r"), "bl": (80*u, bot, "l"), "br": (W-80*u, bot, "r"), "bc": (W/2, bot + 0*u, "m")}; ik = (24, 24, 24)
        def fn(d, im):
            if spec.get("title"):
                d.text((W/2, ty), spec["title"], font=ft, fill=ik, anchor="mm"); y = ty + 55 * u; d.line((70*u, y, W-70*u, y), fill=ik, width=2)
                for q, z in ((70*u, 1), (W-70*u, -1)): d.polygon([(q, y), (q+z*18*u, y-6*u), (q+z*18*u, y+6*u)], fill=ik); d.line((q, y-16*u, q, y+30*u), fill=ik, width=2)
            for it in spec.get("items", []):
                x, y, an = slots[it["slot"]]; ax, ay = self.X0 + it["point"][0] * self.PW, self.Y0 + it["point"][1] * self.PH; al = {"l": "left", "r": "right", "m": "center"}[an]
                bb = d.multiline_textbbox((x, y), it["text"], font=f, anchor=an+"a", spacing=3); d.multiline_text((x, y), it["text"], font=f, fill=ik, anchor=an+"a", spacing=3, align=al)
                z = 1 if ay > bb[3] else -1; sx, sy = (bb[0]+bb[2])/2, bb[3]+8*u if z > 0 else bb[1]-8*u
                d.line([(sx, sy), (sx+(ax-sx)*.18, sy+z*18*u), (ax, ay)], fill=ik, width=2, joint="curve"); d.ellipse((ax-6*u, ay-6*u, ax+6*u, ay+6*u), fill=ik)
            if spec and roomy:
                y = bot + 216 * u; d.text((W-60*u, y), "SCALE: 1:1 (approx.)", font=f, fill=ik, anchor="rs"); d.rectangle((W-300*u, y+14*u, W-60*u, y+26*u), outline=ik, width=2)
                for q in range(4): d.rectangle((W-300*u+q*60*u, y+14*u, W-270*u+q*60*u, y+26*u), fill=ik)
        return self.paint(o, fn)
    # ---- silhouette on a glowing disc
    def disc(self, i, s, inv=False):
        u, px, py, PH = self.u, self.px, self.py, self.PH; m = np.clip((self.mask(i) - .45) * 5 + .5, 0, 1); cx = s.get("center", [.52, .43]); X, Y = cx[0] * self.PW, cx[1] * PH
        if s.get("bust", True):                              # masks lose dark shoulders: draw a clean neck and shoulders
            sh = s.get("shoulders", .74) * PH; hw = m[int(sh*.42):int(sh*.8)]; hx = float((hw * px[int(sh*.42):int(sh*.8)]).sum() / max(hw.sum(), 1)); d = np.abs(px - X) / u
            top = sh + (np.clip((d - 95) / 330, 0, None) * 95 + np.clip((d - 330) / 110, 0, None) ** 2.2 * 150) * u; S = np.clip((py - top) / 3 + .5, 0, 1)
            m = m * np.clip((sh + 40*u - py) / (40*u), 0, 1) * np.where(py > sh - 40*u, np.clip((150*u - np.abs(px - hx)) / 10, 0, 1), 1)
            nk = np.clip((92*u + 18*u*np.clip((py - sh + 40*u) / (60*u), 0, 1) - np.abs(px - (hx*.45 + X*.55))) / 3, 0, 1) * (py > sh - 130*u); m = np.maximum(np.maximum(m, nk), S)
            ms = np.clip((cv2.GaussianBlur(m, (0, 0), 13*u) - .5) * 7 + .5, 0, 1); w = np.clip((py - sh + 100*u) / (50*u), 0, 1); m = m * (1 - w) + ms * w
        m = cv2.GaussianBlur(m, (0, 0), 2.5 * u); R = 430 * u; r = np.hypot(self.xx - self.X0 - X, (self.yy - self.Y0 - Y) / 1.06)
        d = np.clip((R + 22*u - r) / (46*u), 0, 1) ** 1.3; ring = 1 - .10 * (np.cos(np.clip(r, 0, R) / (38*u)) > .55) - .22 * np.clip(1 - r / (300*u), 0, 1); halo = np.exp(-np.clip(r - R, 0, None) / (150*u)) * .22
        o = (d * ring + halo * (1 - d))[..., None] * hexc("FFFFFF" if inv else s["color"]); M = np.zeros((self.H, self.W), np.float32); M[self.Y0:self.Y0+PH, self.X0:self.X0+self.PW] = m
        M[self.Y0+PH:, self.X0:self.X0+self.PW] = m[-1]; o = o * (1 - M[..., None]); return np.clip(1 - o * .62, 0, 1) * WHITE if inv else o
    def disc_neg(self, i, s): return self.disc(i, s, True)
    # ---- cut-out figures
    @lru_cache(32)
    def cut(self, name):
        a = cv2.imread(f"{self.work}/figures/{name}.png", -1).astype(np.float32) / 255; a = np.pad(a, ((9, 9), (9, 9), (0, 0))); ys, xs = np.where(a[..., 3] > .5); c = a[ys.min()-8:ys.max()+8, xs.min()-8:xs.max()+8]; return np.dstack([c[..., 2::-1], c[..., 3]])
    def place(self, f, texture=False):
        """f: name, x, y (0..1 of canvas), h (0..1 of canvas height), rot, flip"""
        c = self.cut(f["name"]); c = c[:, ::-1] if f.get("flip") else c; s = f["h"] * self.H / c.shape[0]; M = cv2.getRotationMatrix2D((c.shape[1]/2, c.shape[0]/2), f.get("rot", 0), s)
        M[0, 2] += f["x"] * self.W - c.shape[1]/2; M[1, 2] += f["y"] * self.H - c.shape[0]/2; return cv2.warpAffine(c if texture else c[..., 3], M, (self.W, self.H), flags=cv2.INTER_AREA if s < .6 else cv2.INTER_LINEAR)
    def halo(self, m):
        s = cv2.resize(m, (self.W // 4, self.H // 4), interpolation=cv2.INTER_AREA); return [cv2.resize(cv2.GaussianBlur(s, (0, 0), q * self.u), (self.W, self.H)) for q in (2.5, 8, 24)]
    def glowing(self, figs, mode="glow", bg=0, blur=0):
        m = np.zeros((self.H, self.W), np.float32)
        for f in figs: m = np.maximum(m, self.place(f))
        if blur: m = np.clip(cv2.GaussianBlur(m, (0, 0), blur * self.u) * 1.15, 0, 1)
        a, b, c = self.halo(m); g = np.clip(a * .75 + b * .8 + c * 1.1, 0, 1.3)[..., None]; M = m[..., None]
        if mode == "glow": return np.clip((bg + g * hexc("E09A12") * .85) * (1 - M) + hexc("FFF3BE") * M, 0, 1)
        if mode == "glow_white": return np.clip(WHITE * (1 - np.clip(g * .42, 0, .6)) * (1 - M), 0, 1)
        return np.clip(g * hexc("8088A8") * .62 * (1 - M) + (a * m)[..., None] * hexc("1030D0") * .30, 0, 1)
    def multiply(self, f, s):
        """figures peel out of the centre, one more every `every` frames, easing to their places"""
        q = f - s.get("start", s["at"]); t = 1 - (1 - min(q / s.get("spread", 17), 1)) ** 2.6; n = min(1 + q // s.get("every", 2), len(s["figures"])); out = []
        for j, e in enumerate(s["figures"][:n]): k = min(1, t * (1.15 - .05 * j)); out.append({**e, "x": .5 + (e["x"] - .5) * k, "y": .5 + (e["y"] - .5) * k, "rot": e.get("rot", 0) * t})
        return self.glowing(out, s["do"], 0, s.get("blur", 0))
    def rows(self, f, s):
        """upright row fills from the left, inverted row from the right. show: [first, last] count"""
        names = s["names"]; N = 6; a, b = s.get("show", [N, N]); k = a if s["len"] == 1 else a + (b - a) * (f - s["at"]) / (s["len"] - 1); n = round(k); o = self.solid(0)
        for j in range(min(n, N)):
            for up in (1, 0):
                x = (100 + j * 176) / 1080; c = self.place(dict(name=names[j % len(names)], x=x if up else 1 - x, y=.62 if up else .388, h=.203, rot=0 if up else 180), True)
                t = np.clip(cv2.cvtColor(np.clip(c[..., :3], 0, 1), cv2.COLOR_RGB2GRAY) ** .75 * 2.2 + .13, 0, 1)[..., None]; o = o * (1 - c[..., 3:]) + t * c[..., 3:]
        return (1 - o) * WHITE if s["do"] == "rows_inv" else o
    def spiral(self, f, s):
        t = ((f - s["at"] + 1) / s["len"]) ** 2; th = np.linspace(0, 2 * np.pi * 5.2, 900)[:max(2, int(900 * t))]; r = 440 * self.u * (1 - np.linspace(0, 1, 900)[:len(th)] ** .8)
        p = np.stack([self.W/2 + r * np.cos(th - 1.57), self.H/2 + r * np.sin(th - 1.57)], 1); im = np.zeros((self.H, self.W), np.uint8); cv2.polylines(im, [(p * 8).astype(np.int32)], False, 255, max(2, round(7 * self.u)), cv2.LINE_AA, 3)
        m = im.astype(np.float32) / 255; a, b, c = self.halo(m); return np.clip((a + b * 1.2 + c)[..., None] * hexc(s.get("color", "FF1A14")) * .9 + m[..., None] * np.array([1, .55, .5]), 0, 1)
    # ---- overlays
    def tiles(self, o, t):
        """tiled wall opening from the top centre; t 0 = closed, about 14 = gone"""
        s = round(108 * self.u); cols, rows = self.W // s + 1, self.H // s + 1; o = o.copy()
        for r in range(rows):
            for c in range(cols):
                if abs(c - (self.W / s - 1) / 2) < t * 1.05 - r * .48: continue
                q = self.tn[r % 60, c % 60]; col = hexc("3A2F4C") if self.tn[(r + 20) % 60, c % 60] > .8 else hexc("0A1432") * (1 - q) + hexc("1E3C62") * q; y, x = r * s, c * s; e = max(2, round(5 * self.u))
                o[y:y+s, x:x+s] = hexc("8E7C78"); z = o[y+e:y+s-e, x+e:x+s-e]; z[:] = col * (1 + .35 * (np.linspace(0, 1, z.shape[0])[:, None, None] - .5)) if z.size else 0
        return o
    def squares(self, o, seed, burst):
        r = np.random.default_rng(seed); o = o.copy(); s = round(54 * self.u); R = self.u
        for j in range(95 if burst else 34):
            a = r.random() * 6.283; d = ((r.random() ** .7 * 430 + 330) if burst else 300 + r.random() * 130) * R; x, y = int(self.W/2 + math.cos(a) * d), int(self.H/2 + math.sin(a) * d * (1.2 if burst else .95))
            if not burst: x, y = x // s * s, y // s * s
            y0, y1, x0, x1 = max(y, 0), min(y+s, self.H), max(x, 0), min(x+s, self.W)
            if y1 > y0 and x1 > x0: o[min(y0+8, self.H):y1+8, x0+6:x1+6] *= .55; o[y0:y1, x0:x1] = SQUARES[j % 5]
        return o
    # ---- captions
    def caption_boxes(self):
        u, W, H = self.u, self.W, self.H; bar = self.Y0 >= 130 * u; y = self.Y0 - 78*u if bar else 40*u; yb = self.Y0 + self.PH + 46*u if bar else H - 66*u
        return {"top_left": (36*u, y), "top_right": (W - 36*u, y), "bottom": (W/2, yb)}
    def captions(self, o, v):
        c = self.plan["captions"]; p = self.caption_boxes(); f = self.font("Barlow-Medium.ttf", 27); col = (int(255 * v),) * 3
        def fn(d, im):
            d.multiline_text(p["top_left"], c["top_left"], font=f, fill=col, spacing=4); d.multiline_text(p["top_right"], c["top_right"], font=f, fill=col, anchor="ra", align="right", spacing=4); d.text(p["bottom"], c["bottom"], font=f, fill=col, anchor="ma")
        return self.paint(o, fn)
