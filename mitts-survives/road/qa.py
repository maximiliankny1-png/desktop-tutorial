"""QA for the finished video: (1) transcribe the final audio with faster-whisper and compare with the script, line by line;
(2) report each speaker's median pitch (Mitts must differ from the narrator, Theo and Mrs. Okafor).
python qa.py video_or_audio.mp4"""
import json, os, re, sys, difflib, subprocess, tempfile
import numpy as np, soundfile as sf, librosa
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, "timeline.json")))
NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "40": "forty", "41": "forty one", "400": "four hundred", "1100": "eleven hundred"}
def norm(x):
    x = re.sub(r"[^a-z0-9 ]", "", x.lower().replace("-", " ")); return [NUM.get(w, w) for w in x.split()]
src = sys.argv[1]; wav = tempfile.mktemp(suffix=".wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "16000", wav], check=True)
y, sr = sf.read(wav); y = y.astype(np.float32)
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8"); segs, _ = m.transcribe(y, word_timestamps=True, language="en", beam_size=1)
words = [w for s in segs for w in s.words]; print(len(words), "words heard")
bad = []; scores = []
for sc in TL["scenes"]:
    for l in sc["lines"]:
        if l["w"] == "-": continue
        a, b = l["start"] - .3, l["end"] + .3; heard = " ".join(w.word for w in words if a <= w.start <= b)
        sc_ = difflib.SequenceMatcher(a=norm(l["t"]), b=norm(heard)).ratio(); scores.append(sc_)
        if sc_ < .8: bad.append((round(sc_, 2), l["w"], round(l["start"]), l["t"][:70], heard[:70]))
print(f"lines checked {len(scores)}, mean match {np.mean(scores):.3f}, below .80: {len(bad)}")
for b in sorted(bad)[:25]: print("  ", b)
# pitch per speaker (from the voiced clips)
import collections
pit = collections.defaultdict(list)
for sc in TL["scenes"]:
    for l in sc["lines"]:
        if "wav" not in l or l["w"] in ("R", "H"): continue
        yy, s2 = sf.read(os.path.join(HERE, l["wav"])); yy = librosa.resample(yy.astype(np.float32), orig_sr=s2, target_sr=16000)
        f, v, _ = librosa.pyin(yy, fmin=70, fmax=400, sr=16000); f = f[~np.isnan(f)]
        if len(f) > 10: pit[l["w"]].append(float(np.median(f)))
print("median pitch (Hz):", {k: round(float(np.median(v))) for k, v in pit.items()})
