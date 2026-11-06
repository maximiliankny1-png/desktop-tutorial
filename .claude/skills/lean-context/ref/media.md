# Media with few tokens

## Video / animation / motion graphics
1. Write the spec directly (schema in SKILL.md; full doc: `motion.py --help`; sample: `motion.py --example`).
   Per scene: `dur` (s), `notes` (speaker notes), `align`, `dark` (pptx). Theme: preset or {bg,bg2,fg,muted,accent,accent2}.
   Don't hand-write HTML/CSS for standard promos/explainers - the template already has motion, glass cards, icons, typing code, count-ups.
2. `python3 $S/motion.py spec.json out.mp4 [--audio a.mp3] [--fps 60]` -> 1080p H.264, frame-exact, parallel render (~2 s/s of video).
   Same spec -> `out.html` (autoplay; `#slides` = keyboard presentation) or `out.pptx` (editable deck, native charts, speaker notes).
3. Custom animation: write ONE html with CSS/WAAPI animations (or define `window.render(t)` + `window.DURATION`), then
   `node $S/render.js page.html out.mp4|.webm|.gif [--dur S --w --h --fps]`. Still: `... out.png --at 2.5`.
4. QA: `python3 $S/frames.py out.mp4 sheet.jpg` (prints codec/res/duration; 9 frames in one ~1200px image) -> Read once.
   Fix the spec, re-render, re-check only if something was wrong.
- ffmpeg: always `-v error`/`-loglevel error`; inspect with `ffprobe -v error -show_entries format=duration:stream=width,height -of csv=p=0`.
- Concat clips: `ffmpeg -v error -f concat -safe 0 -i list.txt -c copy out.mp4`; captions: `-vf subtitles=s.srt`; music fade: `-af afade=t=out:st=D-2:d=2`.

## Presentations
- Default: spec -> `motion.py spec.json deck.pptx` (16:9; dark title/closing slides, light content slides with cards/steps/stats, footer + page numbers, native charts, notes). One spec can emit `out.mp4,deck.pptx` together. Web deck: `deck.html#slides`.
- Vary layouts: title -> cards -> steps -> stats/chart -> code -> cta reads like a designed deck; avoid runs of bullet slides.
- 1 idea per slide, <=5 bullets, <=8 words each; use stat/chart/quote scenes for variety.
- QA: `python3 $S/frames.py deck.pptx sheet.jpg --n 6` -> one image for the whole deck.
- Edit existing .pptx with python-pptx in a short script; list slide texts first (`for s in prs.slides: ...` printing only titles).

## Images
- Before Read-ing any image, downscale: `convert in.png -resize 1000x1000\> /tmp/v.jpg` (tokens scale with pixels).
- Several images: `frames.py 'dir/*.png' sheet.jpg` -> one Read.
