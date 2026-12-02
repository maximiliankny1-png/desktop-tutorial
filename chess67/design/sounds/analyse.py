"""Find individual hits in each recording and describe them (level, decay, brightness, noise)."""
import glob, json, subprocess, sys
import numpy as np
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100


def decode(path):
    raw = subprocess.run([FF, "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def env(x, win=256):
    k = np.ones(win) / win
    return np.sqrt(np.convolve(x * x, k, mode="same"))


def hits(x):
    e = env(x)
    floor = np.percentile(e, 20) + 1e-6
    thr = max(floor * 8, e.max() * 0.12)
    out = []
    i = 0
    gap = int(0.15 * SR)
    while i < len(e):
        if e[i] > thr:
            # onset: walk back to where envelope rises from floor
            j = i
            while j > 0 and e[j] > thr * 0.25:
                j -= 1
            seg_end = min(len(e), i + int(0.6 * SR))
            pk = i + int(np.argmax(e[i:min(len(e), i + int(0.05 * SR))]))
            out.append((j, pk))
            i = pk + gap
        else:
            i += 1
    return out, floor


def describe(x, onset, pk, floor):
    peak = float(np.abs(x[onset:pk + 2000]).max())
    e = env(x)
    # decay: time from peak until envelope falls 30 dB below the peak envelope
    target = e[pk] * 10 ** (-30 / 20)
    k = pk
    while k < len(e) - 1 and e[k] > target and k - pk < SR:
        k += 1
    decay = (k - pk) / SR
    seg = x[onset:onset + int(0.06 * SR)]
    if len(seg) < 256:
        return None
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg))))
    f = np.fft.rfftfreq(len(seg), 1 / SR)
    cent = float((spec * f).sum() / (spec.sum() + 1e-9))
    low = spec[(f > 80) & (f < 1500)].sum()
    high = spec[f > 4000].sum()
    snr = 20 * np.log10(e[pk] / floor)
    return dict(t=round(onset / SR, 3), peak=round(peak, 3), decay=round(decay, 3), centroid=int(cent), lowhigh=round(float(low / (high + 1e-9)), 2), snr=int(snr))


def main():
  res = {}
  for p in sorted(glob.glob("hq_*.mp3")):
      x = decode(p)
      if len(x) < 2000:
          continue
      hs, floor = hits(x)
      d = [describe(x, o, pk, floor) for o, pk in hs]
      d = [h for h in d if h]
      res[p] = dict(dur=round(len(x) / SR, 2), hits=d)
      print(p, "dur", round(len(x) / SR, 2), "hits", len(d))
      for h in d[:12]:
          print("   ", h)
  json.dump(res, open("analysis.json", "w"), indent=1)


if __name__ == "__main__":
    main()
