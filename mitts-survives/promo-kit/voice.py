"""Voices for the vertical promos.  python promo-kit/voice.py gift/promo3 [part k of n, e.g. 0/2]   (cached in <dir>/vo, resumable)
Chatterbox, cloned from the channel's own references; every take is transcribed and re-rolled until it is clean. Writes vo/<key>.wav + vo/<key>.json (word times)."""
import sys, os, json, hashlib, difflib, re
import numpy as np, soundfile as sf
D = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'other')); sys.path.insert(0, D)
import importlib.util
sp = importlib.util.spec_from_file_location('pscript', D + '/script.py'); ps = importlib.util.module_from_spec(sp); sp.loader.exec_module(ps)
import voice as V     # the episodes' voice generator (references, moods, whisper)
V.REF['G'] = os.path.join(HERE, '..', 'gift', 'voices', 'grandma_ref.wav')
VO = D + '/vo'; os.makedirs(VO, exist_ok=True)
CROWD = ['N', 'O', 'K', 'C', 'P']
def key(w, t, m): return hashlib.md5(f'{w}|{t}|{m}'.encode()).hexdigest()[:12]
def jobs():
    seen = []
    for p in ps.P.values():
        for l in p['lines']:
            if l['w'] == '-': continue
            for w in (CROWD if l['w'] == 'A' else [l['w']]):
                j = (w, l['t'], l['mood'])
                if j not in seen: seen.append(j)
    return seen
if __name__ == '__main__':
    import torch, librosa; from chatterbox.tts import ChatterboxTTS; from faster_whisper import WhisperModel
    k, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/')); todo = [j for i, j in enumerate(jobs()) if i % n == k and not os.path.exists(f'{VO}/{key(*j)}.json')]
    torch.set_num_threads(int(os.environ.get('VTHREADS', 2))); cb = ChatterboxTTS.from_pretrained(device='cpu'); W = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=2); print(len(todo), 'lines', flush=True)
    for w, t, m in todo:
        ex, cfg = V.MOOD[m]; best = None
        for a in range(5):
            torch.manual_seed(900 + a * 131 + len(t)); x = cb.generate(t, audio_prompt_path=V.REF[w], exaggeration=ex, cfg_weight=cfg).squeeze().numpy().astype(np.float32)
            ws = [q for s in W.transcribe(librosa.resample(x, orig_sr=cb.sr, target_sr=16000), word_timestamps=True, beam_size=1)[0] for q in s.words]; h = ' '.join(q.word.strip() for q in ws)
            r = difflib.SequenceMatcher(a=V.norm(t), b=V.norm(h)).ratio()
            if r >= .95 and V.norm(h)[-1:] == V.norm(t)[-1:]: x = x[:int((ws[-1].end + .25) * cb.sr)]
            sc = r - max(0, len(x) / cb.sr - (1.2 + .5 * len(t.split()))) * .1
            if best is None or sc > best[0]: best = (sc, x, h)
            if sc >= .97: break
        x = best[1].copy(); c = int(.04 * cb.sr); x[-c:] *= np.linspace(1, 0, c); x, _ = librosa.effects.trim(x, top_db=38); p = f'{VO}/{key(w, t, m)}'
        sf.write(p + '.wav', x / np.abs(x).max() * .9, cb.sr); json.dump(V.word_times(p + '.wav', t), open(p + '.json', 'w')); print(f'{best[0]:.2f} {len(x) / cb.sr:4.1f}s {w} {t}' + ('' if best[0] > .96 else f'   || heard: {best[2]}'), flush=True)
    print('DONE')
