# Expressive, line-by-line tonality with Chatterbox TTS (and similar voice-cloning TTS)

Scope note: findings come from the official README / Hugging Face card, the GitHub issue tracker, the **installed source code** (`chatterbox-tts` 0.1.7 in this container, `/usr/local/lib/python3.13/site-packages/chatterbox/`), ElevenLabs' prompting docs (for general text tricks) and a few community posts. Source-code facts are cited as "local source" with the file path. They are primary evidence, but they apply only to this installed version.

Version context (as of Nov 2026). The README now says: "As of August 2026, Chatterbox is retired research and is no longer maintained." The model zoo lists Chatterbox (original, 500M, English), Chatterbox-Turbo (350M, English), Chatterbox-Nano (110M, English, runs on CPU), Chatterbox-Multilingual V3 (500M, 23+ languages) and six single-language-pack finetunes. The legacy V2 multilingual checkpoint is still available with `t3_model="v2"` — [GitHub README](https://github.com/resemble-ai/chatterbox)

## 1. What the Chatterbox parameters do to delivery, and recommended values

### Takeaway
On the original English model, `exaggeration` is the only real emotion/intensity knob. Raising it also speeds the speech up, so pair it with a lower `cfg_weight` (around 0.3) to keep the pacing deliberate. The official expressive recipe is exaggeration ≥0.7 with cfg about 0.3; the neutral default is 0.5/0.5. Temperature, min_p, top_p and repetition_penalty are sampling controls that affect stability and variety, not emotion. Turbo ignores exaggeration, cfg and min_p entirely, and on Multilingual, exaggeration reportedly does almost nothing.

### Cited Findings
- Official defaults: "The default settings (`exaggeration=0.5`, `cfg_weight=0.5`) work well for most prompts across all languages." — [GitHub README](https://github.com/resemble-ai/chatterbox)
- Official expressive recipe: "Try lower `cfg_weight` values (e.g. `~0.3`) and increase `exaggeration` to around `0.7` or higher." — [GitHub README](https://github.com/resemble-ai/chatterbox); same on the [HF model card](https://huggingface.co/ResembleAI/chatterbox)
- Official tradeoff: "Higher `exaggeration` tends to speed up speech; reducing `cfg_weight` helps compensate with slower, more deliberate pacing." — [GitHub README](https://github.com/resemble-ai/chatterbox)
- Official note on fast references: "If the reference speaker has a fast speaking style, lowering `cfg_weight` to around `0.3` can improve pacing." — [HF model card](https://huggingface.co/ResembleAI/chatterbox)
- The HF card calls Chatterbox "the first open source TTS model to support **emotion exaggeration control**" and describes the feature as "exaggeration/intensity control". It sets intensity, not emotion type, and there is no happy/sad/angry selector. — [HF model card](https://huggingface.co/ResembleAI/chatterbox). Issue #61 ("How to control the type of emotion?") got no maintainer answer — [GitHub #61](https://github.com/resemble-ai/chatterbox/issues/61)
- Defaults of `ChatterboxTTS.generate` in the installed version: `repetition_penalty=1.2, min_p=0.05, top_p=1.0, exaggeration=0.5, cfg_weight=0.5, temperature=0.8` — local source `chatterbox/tts.py` L208–218. The [MLX port docs](https://blaizzy.github.io/mlx-audio/models/tts/chatterbox/) list the same values.
- Implementation detail: exaggeration is a scalar `emotion_adv` fed into the T3 conditioning (`emotion_adv=exaggeration * torch.ones(1,1,1)`). It can be changed per call without re-encoding the reference, and if `audio_prompt_path` is passed on every call, the reference is re-encoded each time — local source `chatterbox/tts.py` L224–231, L182–206.
- cfg_weight is classifier-free guidance. When it is >0, the text tokens are duplicated into a conditional/unconditional pair — local source `chatterbox/tts.py` L237–238. Setting it to 0 is also the official fix for accent bleed when the reference language differs from the target language — [HF model card](https://huggingface.co/ResembleAI/chatterbox)
- Turbo: `ChatterboxTurboTTS.generate` defaults are `min_p=0.00, top_p=0.95, exaggeration=0.0, cfg_weight=0.0, temperature=0.8, top_k=1000, repetition_penalty=1.2, norm_loudness=True`, and it warns: "CFG, min_p and exaggeration are not supported by Turbo version and will be ignored." — local source `chatterbox/tts_turbo.py` L248–267
- Multilingual: `repetition_penalty` defaults to **2.0** (versus 1.2 for English), and the other defaults are the same — local source `chatterbox/mtl_tts.py` L249–259
- Multilingual exaggeration barely works. In issue #355, values from 0.25 to 2.0 had "no noticeable effect" on multilingual v1/v2, while the English model responds across 0.5–2.0. The suspected cause is that the "`emotion_adv_fc` linear layer weights in multilingual models appear to be orders of magnitude smaller." The issue is still open. — [GitHub #355](https://github.com/resemble-ai/chatterbox/issues/355)
- Third-party guidance (not official): Replicate's listing calls 0.5 neutral and warns that extreme exaggeration values may be unstable. One guide suggests that values >1.0 push toward heavy drama, temperature 1.0 gives more variation and 0.7 gives consistent narration, and a dramatic-storytelling preset uses cfg 0.3. — summarized via [Replicate API page](https://replicate.com/resemble-ai/chatterbox/versions/1b8422bc49635c20d0a84e387ed20879c0dd09254ecdb4e75dc4bec10ff94e97/api) and [Segmind](https://www.segmind.com/models/chatterbox-tts) search snippets (the full pages were not verified). A Chinese CSDN guide gives cfg 0.3–0.7 and repetition_penalty 1.1–1.3 — [CSDN](https://devpress.csdn.net/changsha/68b65efb080e555a88e07d19.html)
- A blog author's working values: exaggeration "0.3 for factual briefings", 0.5 for conversation, ≥0.7 for storytelling — [archy.net](https://archy.net/from-qwen3-tts-to-chatterbox-finally-getting-voice-cloning-right/)
- Temperature: issue #54 ("What does temperature control?") has no answer. The asker wanted "to reduce the chance of it generating random noises" — [GitHub #54](https://github.com/resemble-ai/chatterbox/issues/54)
- In issue #97, a user tried tuning cfg, exaggeration, temperature and seeds to fix short-input gibberish "but to no avail." — [GitHub #97](https://github.com/resemble-ai/chatterbox/issues/97)

### Inferences
- A practical per-line style table for the English model, based on the official recipe plus the archy.net values (these are starting points, not validated optima):
  - **Calm explanation:** ex 0.35–0.45, cfg 0.5, temp 0.7–0.8
  - **Neutral narration:** ex 0.5, cfg 0.5
  - **Question or curious hook:** ex 0.55–0.65, cfg 0.4
  - **Warning or panic:** ex 0.75–0.9, cfg 0.4–0.5 (keep cfg higher so it speeds up)
  - **Ominous reveal:** ex 0.6–0.7, cfg 0.25–0.3 (the low cfg slows it)
  - **Big hook or shout:** ex 0.9–1.2, cfg 0.3. Expect more re-rolls at this level.
- The project's current `cb_style` in `mitts-survives/dead-city/source/zaudio.py` only uses three buckets: (0.75, 0.5) for fast, (0.6, 0.3) for slow and (0.55, 0.45) otherwise. Its 0.55–0.75 exaggeration range is narrow. Widening it, for example to 0.4 for calm and 0.9 for panic, and keying it to a line *type* (hook, question, warning, reveal, calm) rather than only to speed is the most direct way to get more tonal contrast.
- Since exaggeration speeds speech up and cfg slows it down, the two knobs can trade emotion against tempo independently. That means an ominous line can be intense *and* slow.
- If the pipeline ever moves to Turbo, the exaggeration and cfg levers disappear. Tonality would then have to come from the reference clip, the text and paralinguistic tags.
- Temperature, min_p and top_p are best left near the defaults and used for robustness: lower temperature means fewer random noises, and a re-roll with a new seed gives variety.

### Gaps
- No official numeric guidance for temperature, min_p, top_p or repetition_penalty beyond the defaults, and no maintainer explanation of their effect on prosody.
- No official upper bound for exaggeration. "Unstable at extremes" is third-party.

## 2. Does swapping the reference/prompt audio change tone per line?

### Takeaway
Yes. The reference clip is the strongest control over style: it sets the voice, accent, pacing and emotional "colour". A Resemble team member recommends matching the reference's emotion to the text. Swapping between several references of the *same speaker* (calm, energetic, tense) per line is a sound technique. But only the first ~6 s (prompt tokens) and ~10 s (decoder reference) of a clip are used, so each style clip should be a clean, single-style 6–10 s excerpt.

### Cited Findings
- From Resemble team member TediPapajorgji in issue #39: use "at least 10 seconds", "24k sample rate or above", a single speaker, no background noise, WAV, and "make sure the context of the spoken sentence matches the emotion present in the audio file." Match speaking style to the goal, for example an audiobook-style reference for audiobook output. — [GitHub #39](https://github.com/resemble-ai/chatterbox/issues/39)
- Reference truncation in code: `ENC_COND_LEN = 6 * S3_SR` (the first 6 s become T3 speech-prompt tokens) and `DEC_COND_LEN = 10 * S3GEN_SR` (the first 10 s condition the S3Gen decoder). The voice-encoder speaker embedding is computed on the full clip — local source `chatterbox/tts.py` L107–108, L182–200
- A blog says Chatterbox Multilingual "happily handles the full 41-second reference" — [archy.net](https://archy.net/from-qwen3-tts-to-chatterbox-finally-getting-voice-cloning-right/). In the English model's code, though, everything past 6 s/10 s is ignored except for the speaker embedding (local source, above), so "handles" means it doesn't break, not that it uses the whole clip.
- Resemble's docs suggest any 5–20 s reference — via [search summary of resemble.ai/chatterbox](https://www.resemble.ai/learn/models/chatterbox) (not fetched directly)
- A fast-talking reference produces fast output, and the fix is cfg about 0.3 — [HF model card](https://huggingface.co/ResembleAI/chatterbox). Pacing also depends heavily on the voice sample's own pacing in ElevenLabs — [ElevenLabs docs](https://elevenlabs.io/docs/best-practices/prompting/controls)
- Accent follows the reference: "language transfer outputs may inherit the accent of the reference clip's language"; mitigation is cfg 0 — [GitHub README](https://github.com/resemble-ai/chatterbox). Users in #39 also reported accent drift (Australian → southern American), with no fix — [GitHub #39](https://github.com/resemble-ai/chatterbox/issues/39)
- ElevenLabs' general rule, which applies by analogy: "Tags land more readily when the delivery is already in the voice's training data." Expressiveness is bounded by what the sample contains — [ElevenLabs docs](https://elevenlabs.io/docs/best-practices/prompting/controls)
- No community thread was found that directly documents per-emotion reference swapping for Chatterbox (searched Reddit and the web).

### Inferences
- Build a small **style bank** per narrator: `ref_calm.wav`, `ref_tense.wav`, `ref_excited.wav`, `ref_whisper.wav`, each 8–10 s of the *same* voice reading in that style. Pick one per line type, and keep exaggeration in a moderate band so the reference does most of the work.
- The project's references are themselves Kokoro renders (`narrator_ref.wav` = am_michael, `british_ref.wav` = bm_fable), which are fairly flat. A flat reference caps how expressive Chatterbox can get, even at high exaggeration. Expressive references can be produced by rendering emotive source lines (exclamations, whispered sentences) through Kokoro, or by picking the most expressive previous Chatterbox output as a new reference. Clone-of-clone drift is a risk, so verify timbre by ear or with a speaker-embedding similarity check.
- Because the speaker embedding uses the whole clip while style comes from its first 6–10 s, put the most characteristic style audio at the **start** of each reference clip.
- Calling `prepare_conditionals` once per style and caching `model.conds` avoids re-encoding the reference on every line.

### Gaps
- No measured comparison of "same speaker, different-emotion references" for Chatterbox.
- No official guidance on mixing a style reference with a separate timbre reference. The architecture uses a single clip for both.

## 3. Text-level tricks that change prosody

### Takeaway
Chatterbox **rewrites some punctuation before synthesis**: ellipses (`...` and `…`) become commas, `:` and `;` become commas, ` - ` becomes a comma, and `—`/`–` become `-`. Ellipses and colons therefore give at most a comma pause, never a hesitation. The reliable levers are sentence-final `?` and `!`, commas, sentence length, splitting lines into separate clips, and explicit silence inserted between clips. There are no pause or SSML tokens: `[PAUSE]` is read aloud. ALL-CAPS emphasis is an ElevenLabs feature and is untested for Chatterbox. Very short inputs (under ~20 characters) cause gibberish.

### Cited Findings
- `punc_norm()` in the English model capitalises the first letter, collapses whitespace, and replaces `("...", ", ")`, `("…", ", ")`, `(":", ",")`, `(" - ", ", ")`, `(";", ", ")`, `("—", "-")`, `("–", "-")`, `(" ,", ",")` and curly quotes. If no sentence ender is present, it appends `.`. The enders are `{".", "!", "?", "-", ","}` — local source `chatterbox/tts.py` L22–61. Turbo's `punc_norm` does the same for `…`, `:`, `—` and `–` — local source `chatterbox/tts_turbo.py` L46–54
- Pause tokens: in issue #210, "[PAUSE]" was read aloud, with no maintainer answer. One commenter suggested extra newlines lengthen pauses "(in theory)" but another said it didn't work. A fork splits generation at tags and concatenates the pieces, but it is "not as consistent as 1 generation." — [GitHub #210](https://github.com/resemble-ai/chatterbox/issues/210). (Note that `punc_norm` collapses all whitespace, including newlines, into single spaces, which explains why newlines do nothing — local source `tts.py` L35.)
- Short text fails. Inputs like "Hi!", "Why?" and "Yes" produce gibberish or hallucinations. Workarounds: merge any sentence under 20 characters into its neighbour (petermg's Chatterbox-TTS-Extended fork), or use ~200-character chunks ending with a full stop, which also reduced repetition (devendergarg). Text not ending in a full stop is also implicated. — [GitHub #97](https://github.com/resemble-ai/chatterbox/issues/97)
- Related length issues: Turbo "can only generate small bits of audio (~350 chars) correctly without hallucinating" (#424), and "Chatterbox Turbo generation becomes unstable after ~25-30 seconds" (#543) — issue titles from a GitHub search of [resemble-ai/chatterbox issues](https://github.com/resemble-ai/chatterbox/issues). The English model caps output at `max_new_tokens=1000` — local source `tts.py` L249
- Turbo paralinguistic tags: "`[cough]`, `[laugh]`, `[chuckle]`, and more" are native to Turbo (and Nano) — [GitHub README](https://github.com/resemble-ai/chatterbox). Tested in mlx-audio, the tags that worked were [laugh], [chuckle], [gasp], [cough], [sigh], [groan], [sniff], [shush] and [clear throat]. Style tags had no audible effect: [whispering], [angry], [fear], [surprised], [crying], [happy], [sarcastic], [dramatic], [narration] and [advertisement]. The reporter suspects the mlx implementation, which is unconfirmed. — [GitHub #557](https://github.com/resemble-ai/chatterbox/issues/557)
- ElevenLabs general guidance (their models, which may not transfer):
  - Dashes give short pauses and ellipses suggest hesitation, though "less consistent than break tags".
  - "Capitalization increases emphasis" (e.g. "It was a VERY long day").
  - Exclamation and question marks shape delivery.
  - Narrative context or dialogue tags steer emotion, but the model may read them aloud.
  - Descriptive phrasing and ellipses slow the pace.
  - Expand numbers, currencies, dates, units and abbreviations into words before TTS.
  - Too many break tags "can cause instability".
  - Speed range 0.7–1.2, with extremes reducing quality.
  — [ElevenLabs prompting/controls](https://elevenlabs.io/docs/best-practices/prompting/controls)
- The emphasis question ("Is there any way to control emphasis placement?") went unanswered for Chatterbox — [GitHub #210](https://github.com/resemble-ai/chatterbox/issues/210)

### Inferences
- **Questions:** end with `?` and keep the question as the last clause of the clip. The terminal `?` survives normalization and is the main cue for rising intonation.
- **Warnings and hooks:** short declaratives ending in `!`, 4–10 words. Avoid fragments under ~20 characters ("Run!" alone) by joining them into the next sentence ("Run! Run right now, Biscuit!"), or the model may babble.
- **Reveals:** write the setup and the reveal as two clips with real silence between them (e.g. 300–600 ms), rather than relying on `...`, which Chatterbox turns into a comma. Within a clip, a comma is the strongest pause available.
- **Calm explanations:** longer, comma-rich sentences of 12–25 words read evenly. A full stop at the end prevents an auto-appended or missing ending.
- **Numbers and symbols:** write them as words ("one thousand two hundred and four days", "three point one kilometres") to avoid misreads. This is generic TTS practice from ElevenLabs, and Chatterbox has no documented normalizer beyond `punc_norm`.
- **ALL-CAPS emphasis:** a candidate for A/B testing only. The Chatterbox tokenizer may treat caps differently (spelling words out as letters is a common risk with caps in TTS), and this is unverified.
- Don't put stage directions ("[whispers]", "(angrily)") in the text for the original or Multilingual model: they will be spoken aloud, as `[PAUSE]` was.

### Gaps
- No tests found of ALL-CAPS, italics or asterisks on Chatterbox prosody.
- No measured data on how `!` versus `.` changes Chatterbox pitch or energy.
- No first-party Turbo tag list was found beyond "[cough], [laugh], [chuckle], and more".

## 4. Keeping one consistent voice while varying emotion, and pitfalls

### Takeaway
Keep timbre constant by using the same speaker (one reference, or same-speaker style clips), the same model and similar cfg. Vary emotion mainly through exaggeration and line type. Expect more artifacts as expressiveness rises: speed-ups, breaths, tail noise, babble and repetition. These are best handled by generating several takes per line, checking each with Whisper, and trimming after the last word.

### Cited Findings
- Higher exaggeration speeds speech up, and lowering cfg compensates — [GitHub README](https://github.com/resemble-ai/chatterbox)
- Known artifacts, from issue titles in the tracker:
  - "Extra noise at the end of the generated clip" (#271)
  - "long hallucinations, silence, or breathing sounds at the tail end" (#388)
  - "Persistent low-level background tone/hiss... (~4900 Hz...)... traced to the vocoder" (#536)
  - "V3 doesn't appear to work as well as V2" (#551, multilingual)
  — [resemble-ai/chatterbox issues](https://github.com/resemble-ai/chatterbox/issues) (titles from a GitHub search; bodies not read)
- An HN commenter heard odd air-venting and machine-whirring noises and called it a known problem, while another said local output didn't match the demo's emotional range — [HN thread](https://hn.svelte.dev/item/44251411)
- Best-of-N with Whisper: petermg's fork generates 3 candidates per chunk, transcribes them with Whisper, and keeps the *shortest* one that matches the text, because "artifacts and hallucinations generally cause the sample to be longer in duration." It also removes breaths with auto-editor, using a volume threshold — [GitHub #97](https://github.com/resemble-ai/chatterbox/issues/97)
- Results vary by seed, with repetition and gibberish on some seeds (noted for another model, but it matches Chatterbox reports) — via [search summary](https://reddit.sentinel-team.org/posts/1tcwqdd/snapshots/2026-05-14T20%3A40%3A41.856683Z)
- Every output carries Resemble's Perth neural watermark, described as "imperceptible" — [HF model card](https://huggingface.co/ResembleAI/chatterbox)

### Inferences
- The project already re-rolls per line with Whisper scoring and trims after the last word (`tts_cb` in `zaudio.py`). Adding "prefer the shortest passing take" as a tie-breaker would echo the fork's heuristic.
- Use fixed seeds per line, as the project already does, so tone stays reproducible on rebuilds. Change the seed only to re-roll a bad take.
- At high exaggeration (>0.9), budget more attempts per line and check duration against an expected words-per-second range to catch babble.
- To avoid timbre drift across style references, compare speaker embeddings (Chatterbox's own `VoiceEncoder`) of each output with the base reference and reject outliers. This is a suggested check, not a documented practice.

### Gaps
- No quantitative study of artifact rate versus exaggeration level.

## 5. Safe post-processing for pitch and pace (no phase vocoder)

### Takeaway
Phase-vocoder pitch shifting causes phasiness and other artifacts in speech. Pitch shift by resampling has no phase artifacts, but it changes tempo and formants together, which sounds natural for ±1–2 semitones. The best pace control is inserting or trimming **silence between whole-sentence clips**, plus choosing exaggeration and cfg at generation time, rather than time-stretching.

### Cited Findings
- Phase-vocoder artifacts: lack of vertical phase coherence among partials causes "annoying artifacts... especially in speech" — [Huang et al., Interspeech 2015](https://www.isca-archive.org/interspeech_2015/huang15f_interspeech.pdf). "Phasiness" is a known phase-vocoder problem, and scaled phase-locking reduces it but leaves small artifacts — [Danish Sound Vocoder Report](https://danishsoundcluster.dk/wp-content/uploads/2023/03/Danish_Sound_Vocoder_Report.pdf)
- Resampling shifts pitch and formants together, which produces the "Mickey Mouse" effect at large shifts. Formant-preserving methods include all-pole envelope models ([Petkov & Kleijn 2007](https://www.isca-archive.org/interspeech_2007/petkov07_interspeech.html)) and spectral whitening with envelope reconstruction ([Lenarczyk 2017](https://www.isca-archive.org/interspeech_2017/lenarczyk17_interspeech.html)). soundgen time-stretches and then resamples, and needs a variant to preserve formants — [soundgen shiftPitch.R](https://rdrr.io/cran/soundgen/src/R/shiftPitch.R)
- ElevenLabs keeps its speed control within 0.7–1.2, because "extreme values may reduce quality" — [ElevenLabs docs](https://elevenlabs.io/docs/best-practices/prompting/controls)
- Splitting text into separately generated pieces and concatenating them is "not as consistent as 1 generation" — [GitHub #210](https://github.com/resemble-ai/chatterbox/issues/210). Splitting below ~20 characters causes gibberish — [GitHub #97](https://github.com/resemble-ai/chatterbox/issues/97)

### Inferences
- Keep the project's existing rules: whole sentences per clip, and pitch changes only through the resample trick within ±1–1.5 semitones (formant shift is small at that size). At −1 semitone, the resample also slows the clip by about 6%, which suits calm or ominous lines.
- Pace between lines comes from silence: roughly 150–250 ms after hooks and warnings (urgent), 400–700 ms before a reveal (suspense), and 250–400 ms between calm explanatory sentences. These are suggested values, not sourced.
- Avoid `librosa.effects.time_stretch` and `pitch_shift`, which are phase-vocoder based. If tempo must change, regenerate with a different exaggeration or cfg instead.

### Gaps
- No source compared Rubber Band's formant-preserving mode with resampling for TTS speech. The search returned nothing specific.
- No sourced optimal inter-line pause lengths for short-form retention.
