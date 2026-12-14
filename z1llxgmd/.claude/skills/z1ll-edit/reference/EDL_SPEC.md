# EDL format (input of render.py)

One JSON file per video, saved in `<work>/<id>/edl_<name>.json`. **All times are SOURCE times** (position in the stream, `h:mm:ss.s`), except `"o:0:12.5"` which means output time. render.py maps everything for you (cuts, speed, freezes).

```jsonc
{
  "id": "2027-01-08",                 // VOD id (work folder)
  "kind": "main",                     // "main" = 1920x1080, "short" = 1080x1920 stacked layout
  "out": "challenge_swap.mp4",        // file name in <work>/<id>/out/

  "clips": [                          // in output order (cold open first, then chronological)
    {"in": "1:42:10.2", "out": "1:42:16.8"},
    {"in": "0:12:03", "out": "0:12:30", "speed": 1.5},          // speed 0.5-4 (audio pitch kept)
    {"in": "1:02:00", "out": "1:02:09.4", "freeze": 0.8},         // hold the last frame 0.8 s (silence)
    {"in": "0:40:00", "out": "0:40:05", "mute": true},            // no stream audio
    {"in": "0:50:00", "out": "0:50:20",
     "zoom": [                                                     // zooms inside this clip
       {"at": "0:50:03", "to": "0:50:05", "on": "cam"},            // punch on a layout region (auto amount)
       {"at": "0:50:08", "to": "0:50:09.2", "on": "game", "amount": 1.5},
       {"at": "0:50:10", "to": "0:50:20", "on": [600,300,400,225], "style": "push", "amount": 1.25}
     ]}
  ],

  "text": [                           // meme text / labels
    {"at": "1:02:09", "txt": "66%...", "dur": 1.2},                         // style meme (default): big pop-in, slight tilt
    {"at": "0:12:03", "txt": "20 attempts later", "style": "label", "pos": "top", "dur": 1.5},
    {"at": "0:50:04", "txt": "BRO??", "style": "shake", "pos": "right", "color": "FFD43B", "size": 150}
  ],
  "sfx": [ {"at": "1:02:09.4", "name": "fail"}, {"at": "0:50:03", "name": "whoosh", "vol": 0.5} ],
  "bleeps": [ {"at": "0:51:12.35", "dur": 0.4} ],
  "hud": {"pos": "tl", "items": [ {"at": "0:12:03", "text": "BEST: 41%"}, {"at": "1:02:09", "text": "BEST: 66%"} ]},

  "captions": {"y": 930, "size": 72, "words": 6, "upper": false},   // or false to turn captions off; all keys optional
  "fix": {"153": "Swayy, that was so bad"},   // replace a transcript line's English (by line id)
  "drop_lines": [12, 13],                     // transcript line ids not to caption
  "spk": {"88": "swayy"}                      // force a line's speaker (z1ll / swayy / unknown)
}
```

## Fields
| field | notes |
|---|---|
| `clips[].in/out` | source times. Cut **between words**: check word timings, leave ~0.1 s before the first word and ~0.25 s after the last. |
| `speed` | 1.1-1.25 invisible tightening; 1.5-3 visible fast-forward (add a label). Never on punchlines. |
| `freeze` | seconds to hold the last frame. Use for fails/punchlines with a meme + sfx. |
| `zoom[].on` | main: a layout.json region (`cam`, `handcam`, `swayycam`, `game`, `chat`) or `[x,y,w,h]` in 1920x1080 output pixels. Short: `top`/`cam`, `game` or `chat` (the zoom stays inside that row). |
| `zoom[].style` | `punch` (0.08 s snap, default), `smooth` (0.2 s), `push` (slow ease-in over the window). |
| `zoom[].amount` | default fills the region (main) / 1.35 (short). Keep ≤2.2 on cams (pixelation), ≤1.6 on gameplay. |
| `text[].style` | `meme` (Lilita One, pops in), `shake` (wiggles), `label` (small box, fades), `big` (= meme). |
| `text[].pos` | `center` `top` `bottom` `left` `right` or `[x,y]` in output pixels (centre of the text). |
| `text[].at` | source time, or `"o:<time>"` for output time (e.g. hook text at `"o:0"`). If the source time was cut, it shows at the next clip start. |
| `sfx[].name` | file in `assets/sfx/` without `.wav` (or a full path). `vol` 0-1.5. |
| `bleeps` | mutes the stream audio + 1 kHz beep; caption word becomes `f***`. |
| `hud.items` | text changes at each `at` (pops when it changes). Positions `tl`, `tr`, `bl` (Shorts: always on the chat row). |
| `captions.y` | bottom edge of caption text in output pixels (main default 929 = 86 %; move up if the bottom has a cam). |

## Workflow tips
- Build the EDL from `transcript_en.txt` (`#id h:mm:ss Z|S|? lang| text`). To get exact word times for a line: `python3 -c "import json;[print(w) for s in json.load(open('transcript.json')) if s['id']==153 for w in s['words']]"`.
- Render `--preview` and `--only 3-5` to check a part quickly.
- Main videos: render takes ~1x the output length per clip pass + the final pass. Run full renders in the background.
- The `.ass` next to the output is the exact caption/meme file used (debugging).
