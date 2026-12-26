#!/usr/bin/env python3
"""plan_check.py PLAN WORK  ->  prints each check, then PLAN CHECK: PASS or FAIL (exit 1)."""
import json, os, re, sys
import common
from common import *

plan, work = common.load(sys.argv[1]), sys.argv[2]; r = Report("PLAN CHECK"); S = plan["shots"]; fps = plan["fps"]; n = total(plan)
meta = json.load(open(f"{work}/meta.json")); names = lambda s: [f["name"] for f in s.get("figures", [])] + s.get("names", []) + [p["name"] for p in s.get("pops", [])]
r.check(os.path.exists(plan["source"]), "source clip exists", plan["source"]); r.check(fps == meta["fps"], "fps matches the prepared frames", f"{fps} / {meta['fps']}")
r.check(all(v % 2 == 0 for v in plan["canvas"]), "canvas sizes are even", str(plan["canvas"]))
t, gaps = 0, []
for s in S:
    if s["at"] != t or s["len"] < 1: gaps.append(s["at"])
    t = s["at"] + s["len"]
r.check(not gaps, "shots run back to back from frame 0", f"broken at {gaps[:5]}" if gaps else f"{len(S)} shots, {n} frames")
bad = sorted({s["do"] for s in S} - TREATMENTS); r.check(not bad, "every treatment is known", str(bad or "")); bad = sorted({str(s.get("section")) for s in S} - set(SECTIONS)); r.check(not bad, "every shot has a section", str(bad or ""))
uses = [s for s in S if s["do"] in {"photo", "neg", "thresh", "thresh_inv", "heat", "heat_inv", "draw", "chalk", "disc", "disc_neg"}]
bad = [s["at"] for s in uses if not (0 <= source_frame(s, s["at"]) and source_frame(s, s["at"] + s["len"] - 1) < meta["frames"])]; r.check(not bad, "source frames exist", f"out of range at {bad[:5]}" if bad else "")
bad = [s["at"] for s in S if s["do"] in NEEDS_MASK and not all(os.path.exists(f"{work}/masks/{source_frame(s, f):05d}.png") for f in range(s["at"], s["at"] + s["len"]))]; r.check(not bad, "disc shots have masks", f"missing at {bad[:5]}" if bad else "")
bad = [s["at"] for s in S if s["do"] in NEEDS_FIGURES and not names(s)] + sorted({x for s in S for x in names(s) if not os.path.exists(f"{work}/figures/{x}.png")}); r.check(not bad, "figure cut-outs exist", str(bad[:5] or ""))
bad = sorted({s["labels"] for s in S if s.get("labels") and s["labels"] not in plan.get("drawings", {})}); r.check(not bad, "drawing labels are defined", str(bad or ""))
c = plan.get("captions", {}); r.check(all(c.get(k, "").strip() for k in ("top_left", "top_right", "bottom")), "all three captions are filled in")
left = sorted(set(re.findall(r"<[A-Za-z][^<>]*>", json.dumps(plan)))); r.check(not left, "no template placeholders left", str(left or ""))
part = lambda k: [s for s in S if s.get("section") == k]; ln = lambda k: sum(s["len"] for s in part(k)); calm = plan.get("flash") == "calm"
bar = part("barrage"); avg = ln("barrage") / max(len(bar), 1); r.check(bool(bar), "there is a barrage")
r.check(avg <= (12 if calm else 3) and bar != [], "barrage pace", f"{avg:.1f} frames per shot, limit {12 if calm else 3}"); r.check(len({s["do"] for s in bar}) >= 5, "barrage uses 5+ treatments", str(len({s["do"] for s in bar})))
h = max((s["len"] for s in part("hold")), default=0); r.check(h >= 2.5 * fps, "one uncut hold of at least 2.5 s", f"{h/fps:.1f} s"); pops = max((len(s.get("pops", [])) for s in part("hold")), default=0)
if h and h < n * .25: r.warn("hold is short against the reference", f"{h/n:.0%} of the film, reference 36%")
inside = [q for s in part("hold") if "src" not in s for q in meta["likely_cuts"] if source_frame(s, s["at"]) < q < source_frame(s, s["at"] + s["len"])]
if inside: r.warn("the footage may cut inside the hold", f"look at source frames {inside[:6]}; a real cut there fails the verdict")
if not pops: r.warn("nothing arrives during the hold", "add pops on beats")
b = plan.get("beat")
if b:
    starts = [S[k]["at"] for k in range(1, len(S)) if S[k].get("scene")]; near = lambda f: min((f - b["first"]) % b["period"], -(f - b["first"]) % b["period"]) <= 2
    own = lambda f: any(abs(f - q) <= 2 for q in meta["likely_cuts"])          # a cut the footage already had is a fair place to start
    bad = [f for f in starts if not near(f) and not own(f)]
    r.check(bool(starts) and len(bad) <= .3 * len(starts), "scenes start on the beat or on the footage's own cut", f"{len(starts) - len(bad)} of {len(starts)}" + (f", off at {bad}" if bad else ""))
else: r.warn("no beat in the plan", "cuts are not checked against music")
last = S[-1]; r.check(last["do"] == "black" and last["len"] >= 10, "ends on 10+ black frames with captions")
st = [s["do"] in LIGHT for s in S for _ in range(s["len"])]; w, at = worst_second(st, fps); fl = plan.get("flash", "undecided")
r.check(fl in ("calm", "approved"), "user has chosen calm or approved flashing", fl); over = w > MAX_CHANGES_PER_SECOND
if calm: r.check(not over, "calm flash limit", f"worst second has {w} light/dark changes at frame {at}, limit {MAX_CHANGES_PER_SECOND}")
elif over: r.warn("exceeds the usual 3-flashes-a-second limit", f"{w} light/dark changes at frame {at}; film needs a warning")
if fl == "approved": r.check(bool(plan.get("approvals", {}).get("flash", "").strip()), "flash approval is quoted in approvals.flash")
for k, n_ in (("brief", 1), ("plan", 2)):
    if not plan.get("approvals", {}).get(k, "").strip(): r.warn(f"approvals.{k} is empty", f"stop {n_} not passed yet; the full render will refuse")
sys.exit(r.finish())
