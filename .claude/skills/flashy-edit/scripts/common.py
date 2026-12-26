"""Shared plan loading, polarity and flash rules for flashy-edit."""
import json, os

# Treatments a shot may use, and whether the full frame reads light or dark.
LIGHT = {"neg", "thresh_inv", "heat_inv", "draw", "rows_inv", "disc_neg", "glow_white", "white"}
DARK = {"photo", "thresh", "heat", "chalk", "rows", "disc", "glow", "glow_dark", "spiral", "black"}
TREATMENTS = LIGHT | DARK
NEEDS_MASK = {"disc", "disc_neg"}          # masks/NNNNN.png for the shot's source frame
NEEDS_FIGURES = {"rows", "rows_inv", "glow", "glow_dark", "glow_white"}
SECTIONS = ("barrage", "body", "hold", "release", "tail")
# WCAG 2.3.1: no more than 3 flashes in any second. One flash = two opposing changes.
MAX_CHANGES_PER_SECOND = 6


def load(path):
    with open(path) as f:
        plan = json.load(f)
    t = 0
    for s in plan["shots"]:
        s.setdefault("at", t)          # "at" is optional: shots follow one another
        t = s["at"] + s["len"]
    return plan


def total(plan):
    return max(s["at"] + s["len"] for s in plan["shots"])


def source_frame(shot, frame):
    """No src: the shot plays the source live. src: freeze. src_from: play from there."""
    if "src" in shot:
        return shot["src"]
    if "src_from" in shot:
        return shot["src_from"] + frame - shot["at"]
    return frame


def worst_second(states, fps):
    """Largest number of light/dark changes inside any one-second window, and where."""
    ch = [i for i in range(1, len(states)) if states[i] != states[i - 1]]
    best, where, lo = 0, 0, 0
    for hi, c in enumerate(ch):
        while c - ch[lo] >= fps:
            lo += 1
        if hi - lo + 1 > best:
            best, where = hi - lo + 1, ch[lo]
    return best, where


def spikes(diffs):
    """Indexes of real cuts in a list of frame-to-frame changes: a big jump that also stands out
    from its neighbours. A fixed limit alone mistakes a fast camera move for a cut."""
    out = []
    for i, d in enumerate(diffs):
        near = sorted(diffs[max(0, i - 4):i] + diffs[i + 1:i + 5])
        if d > 14 and (not near or d > 2.2 * near[len(near) // 2]):
            out.append(i)
    return out


class Report:
    """Collects checks, prints them, ends with one PASS or FAIL line."""
    def __init__(self, name):
        self.name, self.bad, self.warned = name, 0, 0

    def check(self, ok, label, detail=""):
        self.bad += not ok
        print(f"[{'PASS' if ok else 'FAIL'}] {label}" + (f": {detail}" if detail else ""))
        return ok

    def warn(self, label, detail=""):
        self.warned += 1
        print(f"[WARN] {label}" + (f": {detail}" if detail else ""))

    def finish(self):
        print(f"\n{self.name}: {'FAIL' if self.bad else 'PASS'}"
              f" ({self.bad} failed, {self.warned} warnings)")
        return 1 if self.bad else 0
