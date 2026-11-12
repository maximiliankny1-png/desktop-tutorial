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
6b. **`retake.py` (12 Nov, required):** `python3 retake.py <ep>/build_audio.py <ep>/vo_cb <backup> --apply`. medium.en (fix.py)
   silently "cleans up" repeats, so clips that passed fix.py still held false starts ("but what is actually, but what is
   actually going on", "Tiny particles, tiny particles"): 20 of 87 Sun clips and 4 of 16 birds clips. retake.py uses base.en
   word times, finds where the speaker jumps back in the script and cuts the first attempt at the quietest point; it
   re-transcribes 'words' longer than 1 s (base.en can swallow a whole repeated take into one), ignores one-word restarts
   (mishearings) and only trims head/tail words after a real pause. Read its report: a cut that drops a script word
   (ep5 "To cross this zone" -> "To cross zone") must be undone from the backup. Stray words at a clip's very end with no
   pause ("All right", "Bye", "I'm sorry") are trimmed by hand at the last script word's end + 60 ms.
7. In `build_audio.py`: don't apply the TTS pitch change, set the voice level (`m.voice_clips = [(at, x * .6) ...]`),
   delete `vo_cb/words.json` so word times are rebuilt, then mix. Render landscape with `WIDE=1 LUFS=-16 CRF=27`.

Recording tips for the user: quiet room, phone a hand's width away (or a proper mic), one take of the whole script,
after a mistake pause and restart the WHOLE line (not mid-sentence), leave a short pause between lines.

**Final check (always, before sending):** transcribe the mixed `audio.wav` (or the final mp4) with **base.en**, not medium,
and diff it against the whole script (difflib on lowercase words); every inserted run of 3+ words is a leftover retake
or stray word. Mishearings of names/odd words are fine ("Mitz", "it composts you" for "a compost heap").
