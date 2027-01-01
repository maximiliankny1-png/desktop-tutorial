"""Voices for THE GIFT (same voices as SILENT NIGHT: N, M, T, O, C, P/R radio, K Marlow, X the Returned). Chatterbox TTS (CPU), cloned from short reference clips.
   N narrator = dead-city narrator_ref (unchanged)   T Theo = theo_ref (unchanged)   O Mrs. Okafor = okafor_ref (unchanged)
   P/R/H Dr. Pell + radio = radio_ref (unchanged "Haven" voice)       M Mitts = voices/mitts_ref.wav (NEW, unique to him)
python3 voice.py            -> synthesizes every line (cached in vo/), writes vo/words.json  (resumable)
Each take is transcribed with faster-whisper; a take below 0.9 similarity is re-rolled (up to 4 seeds), best kept.
"""
import hashlib, json, os, re, sys, difflib
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import script
OLD = os.path.join(HERE, "..", "dead-city", "source", "voices")
REF = {"N": os.path.join(OLD, "narrator_ref.wav"), "T": os.path.join(OLD, "theo_ref.wav"), "O": os.path.join(OLD, "okafor_ref.wav"),
       "P": os.path.join(OLD, "radio_ref.wav"), "R": os.path.join(OLD, "radio_ref.wav"), "H": os.path.join(OLD, "radio_ref.wav"),
       "M": os.path.join(HERE, "voices", "mitts_ref.wav"),
       "X": os.path.join(OLD, "theo_ref.wav"), "K": os.path.join(HERE, "voices", "marlow_ref.wav"), "C": os.path.join(HERE, "voices", "captain_ref.wav"), "Q": os.path.join(OLD, "theo_ref.wav"), "G": os.path.join(HERE, "voices", "grandma_ref.wav"), "Y": os.path.join(HERE, "voices", "mitts_ref.wav"), "V": os.path.join(HERE, "voices", "mum_ref.wav")}   # X = the Pale whispering through the radio (Theo's timbre, filtered in sound.py)
# mood -> (exaggeration, cfg_weight): fast/panicky = more exaggeration, ominous/slow = lower cfg (slower, deliberate)
MOOD = {"calm": (.5, .5), "warm": (.55, .45), "tense": (.65, .4), "panic": (.8, .5), "ominous": (.6, .3), "weak": (.45, .45),
        "whisper": (.45, .3), "glad": (.7, .45)}
VO = os.path.join(HERE, "vo"); os.makedirs(VO, exist_ok=True)
NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "40": "forty", "41": "forty one", "17": "seventeen", "400": "four hundred", "1100": "eleven hundred"}
def norm(x):
    x = re.sub(r"[^a-z0-9 ]", "", x.lower().replace("-", " ")); return [NUM.get(w, w) for w in x.split()]
def key(l): return hashlib.md5(f'{l["w"]}|{l["t"]}|{l["mood"]}'.encode()).hexdigest()[:12]

_CB = _WM = None
def whisper():
    global _WM
    if _WM is None:
        from faster_whisper import WhisperModel
        _WM = WhisperModel("base.en", device="cpu", compute_type="int8")
    return _WM
def asr(a16):
    segs, _ = whisper().transcribe(a16, word_timestamps=True, language="en", beam_size=1)
    return [x for sg in segs for x in sg.words]
def synth(l):
    global _CB
    import torch, librosa
    path = os.path.join(VO, key(l) + ".wav")
    if os.path.exists(path): return path
    old = os.path.join(HERE, "..", "silent", "vo", key(l) + ".wav")   # identical lines already voiced for The River
    for o_ in (os.path.join(HERE, "..", "gift", "vo", key(l) + ".wav"), old):
        if os.path.exists(o_): import shutil; shutil.copy(o_, path); return path
    if _CB is None:
        from chatterbox.tts import ChatterboxTTS
        torch.set_num_threads(int(os.environ.get("VTHREADS", os.cpu_count() or 4)))
        _CB = ChatterboxTTS.from_pretrained(device="cpu")
    ex, cfg = MOOD[l["mood"]]; text = l["t"]; best = None
    for attempt in range(4):
        torch.manual_seed(7000 + attempt * 77 + len(text) + sum(map(ord, l["w"])))
        w = _CB.generate(text, audio_prompt_path=REF[l["w"]], exaggeration=ex, cfg_weight=cfg).squeeze().numpy().astype(np.float32)
        ws = asr(librosa.resample(w, orig_sr=_CB.sr, target_sr=16000))
        heard = " ".join(x.word for x in ws); score = difflib.SequenceMatcher(a=norm(text), b=norm(heard)).ratio()
        S = set(norm(text)); last = 0
        for x in ws:
            if norm(x.word) and norm(x.word)[0] in S: last = x.end
        end = min(len(w), int((last + .28) * _CB.sr)) if (last and score >= .9 and norm(heard)[-1:] == norm(text)[-1:]) else len(w)   # trim trailing noise only on clean takes
        w = w[:end].copy(); w[-int(.05 * _CB.sr):] *= np.linspace(1, 0, int(.05 * _CB.sr)); w, _ = librosa.effects.trim(w, top_db=40)
        print(f"  {l['w']} {key(l)} try {attempt}: match {score:.2f}  ({len(w) / _CB.sr:.1f}s)", flush=True)
        if best is None or score > best[0]: best = (score, w)
        if score >= .86: break
    x = best[1] / max(1e-9, np.max(np.abs(best[1]))) * .9
    sf.write(path, x, _CB.sr); return path

def word_times(path, text):
    import librosa
    y, sr = sf.read(path); y = y.astype(np.float32)
    ws = asr(librosa.resample(y, orig_sr=sr, target_sr=16000))
    words = text.split(); nm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
    S = [nm(w) for w in words]; A = [(nm(w.word), w.start, w.end) for w in ws]
    st = [None] * len(words); en = [None] * len(words)
    for b in difflib.SequenceMatcher(a=S, b=[a[0] for a in A], autojunk=False).get_matching_blocks():
        for k in range(b.size): st[b.a + k], en[b.a + k] = A[b.b + k][1], A[b.b + k][2]
    dur = len(y) / sr; lens = [max(1, len(w)) for w in words]; i = 0
    while i < len(words):
        if st[i] is not None: i += 1; continue
        j = i
        while j < len(words) and st[j] is None: j += 1
        a = en[i - 1] if i > 0 else .05; b = st[j] if j < len(words) else dur - .05; tot = sum(lens[i:j]); c = a
        for k in range(i, j): d = (b - a) * lens[k] / tot; st[k], en[k] = c, c + d; c += d
        i = j
    return [(w, float(s), float(e)) for w, s, e in zip(words, st, en)]

if __name__ == "__main__":
    only = sys.argv[1] if len(sys.argv) > 1 else None
    todo = [l for sc in script.S for l in sc["lines"] if l["w"] != "-" and (only is None or l["w"] == only)]
    if os.environ.get("VREVERSE"): todo = todo[::-1]
    if os.environ.get("VNOWORDS"): words_ok = False
    print(len(todo), "lines to voice", flush=True)
    wj = os.path.join(VO, "words.json"); words = json.load(open(wj)) if os.path.exists(wj) else {}
    for n, l in enumerate(todo):
        p = synth(l)
        if os.environ.get("VNOWORDS"): print(f"[{n + 1}/{len(todo)}] {l['w']} {l['t'][:60]}", flush=True); continue
        if key(l) not in words: words[key(l)] = word_times(p, l["t"]); json.dump(words, open(wj, "w"))
        print(f"[{n + 1}/{len(todo)}] {l['w']} {l['t'][:60]}", flush=True)
    print("VOICES DONE")
