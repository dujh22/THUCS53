#!/usr/bin/env python3
"""splice.py FRAMES_DIR --plan "A-B,+patchdir,C-D,+patchdir2"
Build frames.txt from on-disk mtimes. Each `A-B` keeps main frames with A <= t < B (seconds).
Each `+dir` appends a patch take (copied beside the main frames as patchN_*.jpg), preceded by a
0.3s hold. Optionally --trim FILE SECONDS overrides one frame's duration (e.g. a stalled page load)."""
import os, sys, argparse, shutil

ap = argparse.ArgumentParser()
ap.add_argument("frames_dir")
ap.add_argument("--plan", required=True)
ap.add_argument("--trim", nargs=2, action="append", default=[])
ap.add_argument("--gap", type=float, default=0.3)
a = ap.parse_args()

def timeline(d, prefix=""):
    fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg"))
    ts = [os.path.getmtime(os.path.join(d, f)) for f in fs]
    for i in range(1, len(ts)):
        if ts[i] <= ts[i - 1]:
            ts[i] = ts[i - 1] + 1 / 120
    return [prefix + f for f in fs], ts

main_fs, main_ts = timeline(a.frames_dir)
t0 = main_ts[0]
main_ts = [t - t0 for t in main_ts]

flat = []   # (filename, timestamp)
tnow = 0.0
pi = 0
for part in a.plan.split(","):
    part = part.strip()
    if part.startswith("+"):
        pfs, pts = timeline(part[1:], f"patch{pi}_")
        pi += 1
        for src, dst in zip(sorted(f for f in os.listdir(part[1:]) if f.endswith(".jpg")), pfs):
            shutil.copyfile(os.path.join(part[1:], src), os.path.join(a.frames_dir, dst))
        off = tnow + a.gap - pts[0]
        flat += list(zip(pfs, [t + off for t in pts]))
        tnow = flat[-1][1]
    else:
        lo, hi = (float(x) for x in part.split("-"))
        seg = [(f, t) for f, t in zip(main_fs, main_ts) if lo <= t < hi]
        if not seg:
            sys.exit(f"empty segment {part}")
        off = (tnow + a.gap) - seg[0][1] if flat else 0.0
        flat += [(f, t + off) for f, t in seg]
        tnow = flat[-1][1]

lines, still = [], []
for i in range(len(flat) - 1):
    d = max(1 / 120, flat[i + 1][1] - flat[i][1])
    lines += [f"file '{flat[i][0]}'", f"duration {d:.5f}"]
    if d > 1.5:
        still.append((flat[i][0], round(flat[i][1], 1), round(d, 2)))
lines += [f"file '{flat[-1][0]}'", "duration 0.30000", f"file '{flat[-1][0]}'"]

# apply single-frame overrides
for i, l in enumerate(lines):
    for f, d in a.trim:
        if l == f"file '{f}'" and lines[i + 1].startswith("duration "):
            lines[i + 1] = f"duration {float(d):.5f}"

out = os.path.join(a.frames_dir, "frames.txt")
with open(out, "w", encoding="utf-8") as fh:
    fh.write("\n".join(lines) + "\n")
total = sum(float(l[9:]) for l in lines if l.startswith("duration "))
print(f"manifest: {out}\nframes={len(flat)}  duration={total:.2f}s  patches={pi}")
print("still periods >1.5s:", still if still else "none")
