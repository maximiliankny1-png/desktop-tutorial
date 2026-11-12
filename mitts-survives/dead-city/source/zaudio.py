"""Dead City audio: narration (Kokoro, resample pitch trick, whole sentences per clip), word timings
for the stick-figure engine's captions (faster-whisper on each clip), and the sound kit.

A part's build_audio.py defines SCENES and calls Mix(...), adds its sound design, then finish().
Lines are (text, speed, semis) or (text, speed, semis, voice). A scene with no lines uses "min".
Writes timeline.json + timeline.js (window.TL) and audio.wav next to the part's build_audio.py.
"""
import json, os, re, sys, wave
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "cave-series", "source"))
from audio_common import (tts, SR, secs, lp, hp, bp, env, noise, click, step, thump, rumble, swell, whoosh, pop,  # noqa
                          sting, growl, heartbeat, drip, ticks, footsteps, scrape, jingle, end_hit, title_hit, rng)

# ---------- voice engine ----------
# DC_VOICE=chatterbox (default since 4 Nov 2026): Chatterbox TTS, cloned from short Kokoro references in voices/
# (same narrator + Theo, more human delivery). DC_VOICE=kokoro: the old Kokoro voices.
ENGINE = os.environ.get("DC_VOICE", "chatterbox")
REFS = {"am_michael": "narrator_ref.wav", "bm_lewis": "theo_ref.wav", "af_sarah": "radio_ref.wav", "bf_isabella": "okafor_ref.wav"}
RADIO = {"af_sarah"}  # voices heard through a radio speaker
_CB = None
def _whisper():
    global _WM
    if _WM is None:
        from faster_whisper import WhisperModel
        _WM = WhisperModel("base.en", device="cpu", compute_type="int8")
    return _WM
def cb_style(speed, voice):
    """map the script's speed marks to Chatterbox delivery: fast = panic, slow = ominous"""
    if speed >= 1.12: ex, cfg = .75, .5
    elif speed <= .96: ex, cfg = .6, .3
    else: ex, cfg = .55, .45
    if voice != "am_michael": ex += .05
    return ex, cfg
def tts_cb(text, speed, semis, path, voice="am_michael"):
    """Chatterbox clip, trimmed right after the last spoken word; re-rolled until it transcribes cleanly"""
    global _CB
    import librosa, difflib
    if not os.path.exists(path):
        import torch
        if _CB is None:
            from chatterbox.tts import ChatterboxTTS
            torch.set_num_threads(os.cpu_count() or 4)
            _CB = ChatterboxTTS.from_pretrained(device="cpu")
        ref = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voices", REFS.get(voice, REFS["am_michael"]))
        ex, cfg = cb_style(speed, voice)
        norm = lambda x: re.sub(r"[^a-z0-9 ]", "", x.lower()).split()
        best = None
        for attempt in range(4):
            torch.manual_seed(1000 + attempt * 77 + len(text) + int(os.environ.get("DC_SEED", 0)))
            w = _CB.generate(text, audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg).squeeze().numpy().astype(np.float32)
            a16 = librosa.resample(w, orig_sr=_CB.sr, target_sr=16000)
            segs, _ = _whisper().transcribe(a16, word_timestamps=True, language="en", beam_size=1)
            ws = [x for sg in segs for x in sg.words]
            heard = " ".join(x.word for x in ws)
            score = difflib.SequenceMatcher(a=norm(text), b=norm(heard)).ratio()
            # numbers: the script spells them out ("one point three million") while whisper writes digits ("1.3 million");
            # compare once more without number words / digit tokens so a clean take isn't re-rolled for formatting
            NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point and percent".split())
            sa = [x for x in norm(text) if x not in NUMW]; sb = [x for x in norm(heard) if not any(ch.isdigit() for ch in x) and x not in NUMW]
            score = max(score, difflib.SequenceMatcher(a=sa, b=sb).ratio())
            # cut after the last word that belongs to the script (drops trailing noise / babble)
            S = set(norm(text)); last = 0
            for x in ws:
                if norm(x.word) and norm(x.word)[0] in S: last = x.end
            # only cut after the last heard word when the take transcribed cleanly; otherwise an unusual name
            # the checker can't hear (e.g. Okafor) would get cut off
            # never cut inside the last word: the end is at least the end of real sound (energy) + a short tail
            fr = int(.02 * _CB.sr); rms = np.sqrt(np.convolve(w ** 2, np.ones(fr) / fr, 'same')); thr = rms.max() * .06
            loud = np.nonzero(rms > thr)[0]; e_end = (loud[-1] if len(loud) else len(w)) + int(.15 * _CB.sr)
            end = min(len(w), max(int((last + .45) * _CB.sr), e_end)) if (last and score >= .9) else len(w)
            w = w[:end]; w[-int(.08 * _CB.sr):] *= np.linspace(1, 0, int(.08 * _CB.sr))
            w, _ = librosa.effects.trim(w, top_db=50)
            if best is None or score > best[0]: best = (score, w)
            print(f"  cb {os.path.basename(path)} try {attempt}: match {score:.2f}")
            if score >= .9: break
        sf.write(path, best[1], _CB.sr)
    x, sr = sf.read(path)
    x = x / max(1e-9, np.max(np.abs(x))) * 0.9
    t_new = np.arange(int(len(x) * SR / sr)) / SR
    return np.interp(t_new, np.arange(len(x)) / sr, x)
def voice_clip(text, speed, semis, path, voice):
    if ENGINE == "chatterbox": return tts_cb(text, speed, semis, path.replace("/vo/", "/vo_cb/"), voice)
    return tts(text, speed, semis, path, voice)

_WM = None
def word_times(clip, text):
    """start/end of every script word inside one voiced clip (seconds from clip start)"""
    global _WM
    import librosa
    words = text.split()
    norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
    try:
        a16 = librosa.resample(clip.astype(np.float32), orig_sr=SR, target_sr=16000)
        segs, _ = _whisper().transcribe(a16, word_timestamps=True, language="en", beam_size=1)
        asr = [(norm(w.word), w.start, w.end) for s in segs for w in s.words]
    except Exception as e:  # fall back to proportional timing
        print("whisper failed:", e); asr = []
    import difflib
    S = [norm(w) for w in words]; A = [a[0] for a in asr]
    st = [None] * len(words); en = [None] * len(words)
    for b in difflib.SequenceMatcher(a=S, b=A, autojunk=False).get_matching_blocks():
        for k in range(b.size): st[b.a + k], en[b.a + k] = asr[b.b + k][1], asr[b.b + k][2]
    dur = len(clip) / SR
    # fill gaps by character-length interpolation between known anchors
    lens = [max(1, len(w)) for w in words]
    i = 0
    while i < len(words):
        if st[i] is not None: i += 1; continue
        j = i
        while j < len(words) and st[j] is None: j += 1
        a = en[i - 1] if i > 0 else 0.05
        b = st[j] if j < len(words) else dur - 0.05
        tot = sum(lens[i:j]); c = a
        for k in range(i, j):
            d = (b - a) * lens[k] / tot; st[k], en[k] = c, c + d; c += d
        i = j
    return [(w, float(s), float(e)) for w, s, e in zip(words, st, en)]


class Mix:
    def __init__(self, here, scenes, part, voted, vote):
        os.makedirs(os.path.join(here, "vo"), exist_ok=True); os.makedirs(os.path.join(here, "vo_cb"), exist_ok=True)
        self.here = here
        cache = os.path.join(here, "vo_cb" if ENGINE == "chatterbox" else "vo", "words.json")
        wcache = json.load(open(cache)) if os.path.exists(cache) else {}
        timeline, self.voice_clips, words, t = [], [], [], 0.0
        for i, sc in enumerate(scenes):
            lead = sc.get("lead", 0.22); cur = lead; lines = []
            for j, line in enumerate(sc.get("vo", [])):
                text, speed, semis = line[:3]; voice = line[3] if len(line) > 3 else "am_michael"
                clip = voice_clip(text, speed, semis, os.path.join(here, "vo", f"{i:02d}_{j}.wav"), voice)
                dur = len(clip) / SR
                key = f"{i:02d}_{j}|{text}|{speed}|{semis}|{voice}"
                if key not in wcache: wcache[key] = word_times(clip, text)
                if voice in RADIO:  # small-speaker radio sound
                    clip = np.tanh(bp(clip, 380, 3200) * 2.2) * .8
                who = None if voice == "am_michael" else voice
                self.voice_clips.append((t + cur, clip * (0.9 if who else 1)))
                for w, s, e in wcache[key]:
                    words.append(dict(w=w, s=round(t + cur + s, 3), e=round(t + cur + e, 3), line=f"{i}_{j}", who=who))
                lines.append(dict(start=round(t + cur, 3), end=round(t + cur + dur, 3), text=text, who=who))
                cur += dur + sc.get("gap", 0.18)
            dur = max(sc.get("min", 0), cur + sc.get("tail", 0.25))
            timeline.append(dict(id=sc["id"], start=round(t, 3), dur=round(dur, 3), lines=lines, tip=sc.get("tip")))
            t += dur
        json.dump(wcache, open(cache, "w"), indent=0)
        self.total = t
        tl = dict(total=round(t, 3), part=part, voted=voted, vote=vote, scenes=timeline, words=words)
        json.dump(tl, open(os.path.join(here, "timeline.json"), "w"), indent=1)
        open(os.path.join(here, "timeline.js"), "w").write("window.TL=" + json.dumps(tl) + ";\n")
        self.sc = {s["id"]: s for s in timeline}
        self.N = int(t * SR) + SR
        self.mix = np.zeros(self.N)
        for s in timeline: print(f'{s["id"]:10s} {s["start"]:7.2f} {s["dur"]:6.2f}')
        print("total %.2fs" % t)

    def at(self, scid, line=0, frac=0.0):
        """time of a scene's line (start + frac of its length); line=None -> scene start"""
        s = self.sc[scid]
        if line is None or not s["lines"]: return s["start"]
        L = s["lines"][line]; return L["start"] + frac * (L["end"] - L["start"])
    def word(self, scid, w, n=0):
        hits = [x for x in self.words_in(scid) if w.lower() in x["w"].lower()]
        return hits[min(n, len(hits) - 1)]["s"]
    def words_in(self, scid):
        s = self.sc[scid]; return [x for x in json.load(open(os.path.join(self.here, "timeline.json")))["words"] if s["start"] <= x["s"] < s["start"] + s["dur"]]
    def add(self, x, at, gain=1.0):
        i = int(at * SR)
        if i >= self.N or i < 0: return
        x = x[: self.N - i]; self.mix[i:i + len(x)] += x * gain
    def bed(self, x, t0, t1, gain=1.0, fade=0.6):
        """loop/trim a bed between t0 and t1 with fades"""
        n = secs(t1 - t0)
        if n <= 0: return
        y = np.resize(x, n) * env(n, min(fade, (t1 - t0) / 3), min(fade, (t1 - t0) / 3)); self.add(y, t0, gain)

    def finish(self):
        voice = np.zeros(self.N)
        for at, clip in self.voice_clips:
            i = int(at * SR); voice[i:i + len(clip)] += clip[: self.N - i]
        # duck the bed under the voice
        e = np.abs(voice); k = secs(.25)
        from scipy.ndimage import uniform_filter1d; e = uniform_filter1d(e, k, mode="constant"); duck = 1 - 0.45 * np.clip(e / (e.max() * .25 + 1e-9), 0, 1)   # uniform_filter1d = np.convolve(e, ones(k)/k, "same"), but O(n)
        m = self.mix * duck * 0.9 + voice
        m /= max(1e-9, np.max(np.abs(m))) / 0.92
        st = np.stack([m, m], 1)
        with wave.open(os.path.join(self.here, "audio.wav"), "w") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((st * 32767).astype(np.int16).tobytes())


# ---------- Dead City sound kit ----------
def rain_bed(d, g=1.0):
    n = secs(d); x = hp(noise(n), 1500) * .35 + lp(noise(n), 500) * .5
    for _ in range(int(d * 30)):
        i = rng.integers(0, n - secs(.03)); m = secs(.03); x[i:i + m] += hp(noise(m), 3000) * np.exp(-np.linspace(0, 8, m)) * .8
    return x * g
def wind_bed(d):
    n = secs(d); x = np.arange(n) / SR
    return bp(noise(n), 200, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * x + 1) * np.sin(2 * np.pi * 0.07 * x))
def moan(d=1.8, f0=None):
    f0 = f0 or rng.uniform(85, 130); n = secs(d); x = np.arange(n) / SR
    f = f0 * (1 + .08 * np.sin(2 * np.pi * 4.5 * x) - .15 * x / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 12))
    v = bp(saw, 300, 900) * 1.5 + bp(saw, 1000, 1800) * .5
    return v * env(n, .35, .7) * (0.7 + .3 * np.sin(2 * np.pi * 2.2 * x))
def moans(m, t0, t1, count, g=.12):
    for _ in range(count): m.add(moan(rng.uniform(1.2, 2.6)), rng.uniform(t0, max(t0, t1 - 1.5)), g * rng.uniform(.5, 1))
def sniff():
    out = np.zeros(secs(.7))
    for k in range(3):
        n = secs(.12); i = secs(k * .2); out[i:i + n] += bp(noise(n), 1500, 5000) * env(n, .03, .08)
    return out
def car_alarm(d):
    n = secs(d); x = np.arange(n) / SR
    seg = (x * 2.2).astype(int) % 2
    f = np.where(seg == 0, 900 + 700 * ((x * 9) % 1), 1300 - 500 * ((x * 4) % 1))
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return bp(sq, 500, 4000) * .6
def tick_pulse(m, t0, t1, bpm=88, g=.18, f=55):
    k = t0; per = 60 / bpm
    while k < t1:
        n = secs(.35); xx = np.arange(n) / SR; m.add(np.sin(2 * np.pi * f * xx) * np.exp(-xx * 9), k, g); k += per
def braam(d=2.5):
    n = secs(d); x = np.arange(n) / SR
    s = sum(np.sign(np.sin(2 * np.pi * f * x)) * a for f, a in ((41, 1), (61.7, .6), (82, .4)))
    return lp(s, 500) * env(n, .05, 1.5) * .6
def mud_slide(d=1.5): n = secs(d); return lp(noise(n), 400) * env(n, .2, .5) * (1 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi * 6))
def body_drop(): return thump(60, .6, 6) + np.pad(rumble(.5, 8, 300), (0, secs(.6) - secs(.5))) * .6
def cloth(d=1.0): n = secs(d); return bp(noise(n), 800, 4000) * env(n, .1, .3) * .5
