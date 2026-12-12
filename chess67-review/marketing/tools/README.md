# cut.py: from raw recordings to a finished ad

Takes your screen recordings, phone clips and voice take from a video's `raw/` folder and makes `final.mp4`: 1080x1920, 30 fps, the board big in the top half, word-timed captions from your voice, the episode card, on-screen text, the 3-2-1 timer, "Link in bio" at the end, loudness set for the platforms (-14 LUFS). No AI voice and no AI footage: it only cuts and lays out what you recorded.

Setup (once): `python -m pip install faster-whisper imageio-ffmpeg pillow numpy`. ffmpeg comes with `imageio-ffmpeg`.

## What you record and drop in `raw/`

| File | How |
|---|---|
| `screen.mp4` (or `screen1.mp4`, `screen2.mp4`, …) | Screen recording of the app, 1080p or more. On PC: Win+Alt+R (Xbox Game Bar) or OBS. On the phone: the built-in screen recorder. |
| `face.mp4`, `desk.mp4`, `board.mp4` | Phone camera, held upright (portrait), 30 fps, daylight from a window in front of you. |
| `voice.m4a` or `voice.wav` | Phone voice memo, 15 cm from your mouth, in a room with soft things in it (a bedroom beats a kitchen). Read the whole VO in one take. |

Then tell the ads chat "recordings for 02 are in". It fills in `edit.json` and builds.

## Commands (run from `chess67-review/marketing`)

```
python tools/cut.py probe videos/02_who-plays_nd4
python tools/cut.py frame videos/02_who-plays_nd4/raw/screen.mp4 3.5
python tools/cut.py build videos/02_who-plays_nd4 --stills 1,8,20
```

- `probe` lists each raw file's size, length and whether it has sound.
- `frame` saves one frame with a pixel grid, to read the board's crop box from.
- `build` makes `final.mp4`, plus still frames in `qa/` to check before posting.

## edit.json

```json
{
  "voice": "raw/voice.m4a",
  "voice_offset": 0.3,
  "clip_volume": 0.25,
  "clips": [
    {"src": "raw/screen.mp4", "in": 2.0, "out": 7.5, "layout": "board", "crop": [420, 0, 1080, 1080]},
    {"src": "raw/screen.mp4", "in": 30, "out": 42, "speed": 2, "hold": 1, "layout": "split",
     "crop": [420, 0, 1080, 1080], "face": {"src": "raw/face.mp4", "in": 4}},
    {"src": "raw/desk.mp4", "in": 0, "out": 4, "layout": "full"}
  ],
  "cards": [{"text": "EP 1 · SEV 400", "from": 0}],
  "texts": [{"text": "WHITE TO MOVE", "from": 17, "to": 24, "pos": "top"}],
  "timer": {"at": 22, "seconds": 3},
  "replace": {"six hundred": "600"},
  "end": "Link in bio"
}
```

- **Layouts.** `board`: the cropped area full width, top at y 340, dark background. `split`: board at the top, the face clip filling the bottom from y 1260. `full`: the clip fills the whole frame, for phone footage.
- **Clip options.** `crop` is `[x, y, width, height]` in the source's pixels. `speed` 2 plays at double speed (for moving through a game). `hold` freezes the last frame for that many seconds. `audio`: `"face"` or `"none"`.
- **Voice.** The voice runs over the clips from `voice_offset`. If the voice runs longer than the clips, the last frame holds. `clip_volume` keeps the app's move sounds quietly under the voice.
- **Captions.** On the first build, the voice is transcribed into `captions.json`, at 3 words per caption. Edit that file to fix a word or a timing, then build again (delete it to transcribe again). `replace` fixes words on every build. Captions sit at y 1440, above the bottom 20% where the platform's own buttons go.
- **Overlays.** `pos` can be `top`, `center`, `bottom`, `low`, `corner` (cards default to it) or `[x, y]` for a centre point. `to` left out means until the end.
