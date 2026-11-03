"""Stitch a finished series into one clean landscape YouTube video.

usage: python3 compile_series.py <series_dir> <out.mp4> [videos_dir]
  series_dir holds partN_*.mp4 and source/timeline.json (Part 1) + source/partN/timeline.json.
  videos_dir (optional) takes the partN_*.mp4 files from elsewhere, e.g. the cartoon/ restyle.

Per part it keeps the story only: Part 1 from its hook, later parts from their title card
(a chapter card) to the start of the "end" card, so recaps, "You voted", vote cards and
"to be continued" cards are all dropped. Each vertical frame is cropped above the clock
(that hides the "PART N/15" tag), centered at 1920x1080 over a blurred, darkened copy of
itself. Writes <out>.chapters.txt with YouTube chapter timestamps.
"""
import glob, json, os, re, subprocess, sys

d, out = sys.argv[1], sys.argv[2]
vd = sys.argv[3] if len(sys.argv) > 3 else d
parts = sorted(glob.glob(os.path.join(vd, "part*_*.mp4")), key=lambda f: int(re.search(r"part(\d+)_", f).group(1)))
segs, chapters, t = [], [], 0.0
for f in parts:
    n = int(re.search(r"part(\d+)_", f).group(1))
    tl = json.load(open(os.path.join(d, "source", "timeline.json" if n == 1 else f"part{n}/timeline.json")))
    sc = {s["id"]: s for s in tl["scenes"]}
    title = next(s for s in tl["scenes"] if s["id"].startswith("title"))
    a = 0.0 if n == 1 else title["start"]
    b = sc["end"]["start"] if "end" in sc else tl["total"]
    name = re.search(r"part\d+_(.+)\.mp4", f).group(1).replace("_", " ").title()
    chapters.append((t, f"Part {n}: {name}"))
    segs.append((f, a, b)); t += b - a

inputs, fc = [], []
for i, (f, a, b) in enumerate(segs):
    inputs += ["-i", f]
    dur = b - a
    fc.append(f"[{i}:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS,fps=30,crop=1080:1462:0:228,split[f{i}][g{i}];"
              f"[g{i}]scale=1920:-2,crop=1920:1080,boxblur=30:3,eq=brightness=-0.25[bg{i}];"
              f"[f{i}]scale=-2:1080[fg{i}];[bg{i}][fg{i}]overlay=(W-w)/2:0,setsar=1,"
              f"fade=t=in:st=0:d=0.25,fade=t=out:st={dur - .3:.3f}:d=0.3[v{i}];"
              f"[{i}:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.15,afade=t=out:st={dur - .3:.3f}:d=0.3[a{i}]")
fc.append("".join(f"[v{i}][a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11[a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-crf", "21", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-movflags", "+faststart", out], check=True)
with open(out + ".chapters.txt", "w") as w:
    for s, name in chapters:
        w.write(f"{int(s // 60)}:{int(s % 60):02d} {name}\n")
print(open(out + ".chapters.txt").read(), "total %.1fs" % t)
