# stills at moments inside each scene's lines -> sheet.jpg  (usage: bash stills.sh)
T=$(python3 - <<'P'
import json,re
tl=json.loads(open("timeline.js").read().split("=",1)[1].rstrip().rstrip(";"))
ts=[]
for s in tl["scenes"]:
    if not s["lines"]: ts.append(s["start"]+s["dur"]*.6); continue
    for L in s["lines"]: ts.append(L["start"]+(L["end"]-L["start"])*.75)
print(",".join(f"{t:.2f}" for t in ts))
P
)
rm -rf stills; node "$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)/mitts-survives/dead-city/source/render.js" stills $T 2>&1 | grep -v "^$" | head -5
ls stills/*.jpg | wc -l
ffmpeg -v error -y -pattern_type glob -i 'stills/*.jpg' -vf "scale=270:480,drawtext=text='%{n}':x=6:y=6:fontsize=22:fontcolor=red,tile=10x5" -frames:v 1 sheet.jpg
