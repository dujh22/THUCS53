#!/usr/bin/env python3
"""frame_at.py MANIFEST SECONDS... → print the frame file covering each timestamp."""
import sys, os
manifest = sys.argv[1]
root = os.path.dirname(os.path.abspath(manifest))
files, durs = [], []
for line in open(manifest, encoding="utf-8"):
    line = line.strip()
    if line.startswith("file '"):
        files.append(line[6:-1])
    elif line.startswith("duration "):
        durs.append(float(line[9:]))
# last file entry is the concat-demuxer repeat and has no duration
starts, t = [], 0.0
for f, d in zip(files, durs):
    starts.append(t); t += d
for s in sys.argv[2:]:
    s = float(s)
    i = max(i for i, st in enumerate(starts) if st <= s) if s >= 0 else 0
    print(f"{s:7.2f}s → {files[i]}  (frame {i}/{len(files)-1}, covers {starts[i]:.2f}s+)")
