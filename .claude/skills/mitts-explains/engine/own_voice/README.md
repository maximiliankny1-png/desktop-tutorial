# Using the user's own recorded voice (ep5, 11 Nov 2026)

The user records the whole script in one go (Voice Memos, retakes allowed) and uploads it to Google Drive.
These scripts turn that recording into one clean clip per script line in the episode's `vo_cb/NN_M.wav`,
so `build_audio.py` times every animation and caption to the user's voice. Work in a scratch folder (they use
relative paths: `rec48.wav`, `words.json`, `chosen.json`...); fix the episode path inside them.

1. Download: Drive files over 10 MB need link sharing on, then
   `curl -L -o rec.m4a "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`;
   `ffmpeg -i rec.m4a -ac 1 -ar 48000 rec48.wav`.
2. Transcribe with word times (`small.en` is enough for alignment) -> `words.json` (see tx.py in the ep5 notes: faster-whisper,
   `word_timestamps=True`).
3. `align.py`: matches every script line to its LAST complete take (the user restarts a line after a mistake), ignoring
   number formatting, contractions and British/American spelling. Prints a score per line; check anything under 0.9.
4. `recut.py`: snaps each line's start and end to real silence in the audio (whisper word times are rough; using them
   directly cut words in half: user, 11 Nov: "I get interrupted mid-word or I repeat a word in the beginning").
5. `cut.py`: noise reduction (noisereduce, profile from the pauses), 70 Hz high-pass, pause squeezing, per-line levelling,
   and any word fixes spliced from elsewhere in the recording (ep5: Earth->Sun, 90%->most). Use the bounds from step 4.
6. `fix.py`: transcribes every clip with `medium.en`, compares it with the script, trims stray words before/after the line
   and drops the first attempt of any phrase said twice inside a clip. Run it and read its report; it takes ~25 min.
   (Written 11 Nov; it was stopped mid-run when the user decided to re-record, so verify its output on the first use.)
7. In `build_audio.py`: don't apply the TTS pitch change, set the voice level (`m.voice_clips = [(at, x * .6) ...]`),
   delete `vo_cb/words.json` so word times are rebuilt, then mix. Render landscape with `WIDE=1 LUFS=-16 CRF=27`.

Recording tips for the user: quiet room, phone a hand's width away (or a proper mic), one take of the whole script,
after a mistake pause and restart the WHOLE line (not mid-sentence), leave a short pause between lines.
