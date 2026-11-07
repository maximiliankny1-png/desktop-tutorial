# Ep 1 (dehydration): DONE 7 Nov 2026

Rendered `ep1_dehydration.mp4` (2:48, 1080x1920, git-ignored; rebuild: `python3 build_audio.py && bash ../../../.claude/skills/mitts-explains/engine/make.sh ep1_dehydration.mp4`) in the reference art style with the Fable voice, sent to the user with the caption:
```
Your brain starts slipping at just 2% 😨 | Mitts Explains #1 | How long could YOU last without water? comment below 👇
#fyp #stories
```

---
(history below)

# Ep 1 (dehydration): paused 6 Nov 2026, resume when the weekly limit resets

## User's new direction (6 Nov, latest, overrides earlier looks)
"I really want you to NOT [use] this stickman style. Use something very very similar to what I sent or a combination of both."
- Drop the stick-figure rig (big round white head, stick limbs) for Mitts Explains.
- Redesign Mitts in the references' art style, keeping his identity (red headband with tails, olive zip hoodie, jeans, small yellow mittens, Biscuit the brown dog with red collar):
  - Ref A (chemo story): flat vector character with a real body (rounded torso, shoulders, arms, hands, neck), skin-coloured face with simple features (dot/round eyes, nose, small mouth, eyebrows), soft flat shading, no outlines or thin dark outlines, plain warm background, big framing (face fills the screen, then body).
  - Ref B (black hole explainer, Kurzgesagt-like): rich saturated colours, gradient shading + glossy highlights, soft glow/bloom, particles, cute round mascot interacting with big objects, morphs, split screens, pulsing chevrons.
  - Combination: Ref A's character and framing + Ref B's polish (glow, highlights, particles, colour).
- Everything else in /mitts-explains still holds (no hard cuts, bursts, pop-ins, zoom match-cuts, pointer lines, diagrams on the spoken word, ~2.8 w/s, British narrator Fable).

## State
- Script + scenes: `build_audio.py`, `shots.js` (layout/timing logic is reusable; only the character/prop drawing must change).
- Voice: Chatterbox, Fable reference (`dead-city/source/voices/british_ref.wav`). A few clips are cached in `vo_cb/`; run `VO_ONLY=1 python3 build_audio.py` in the background (~1-2 min per line, 61 lines).
- Env setup in a fresh container: `pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu`, then `pip install chatterbox-tts faster-whisper kokoro-onnx`.

## Next steps
1. Start the voice in the background.
2. Build a new character module (e.g. `.claude/skills/mitts-explains/engine/mitts_vector.js`): front/three-quarter flat-vector Mitts with real anatomy + Biscuit, poses (stand, explain, point, wave, hold, drink, hand-on-head, cup), talking mouth, blink; replace `person()`/`mitts()` calls. Render a style still next to frames of the two references and match it before anything else.
3. Upgrade props/backgrounds with Ref B polish (gradients, highlights, glow, particles).
4. Stills -> sheet -> fix -> `python3 build_audio.py` -> `engine/make.sh` -> whisper QA -> SendUserFile + caption.
