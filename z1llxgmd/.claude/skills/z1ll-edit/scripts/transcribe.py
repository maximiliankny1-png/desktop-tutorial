#!/usr/bin/env python3
"""Step 2. Transcribe every voice track with word timings (English + German, detected per line).

  python3 transcribe.py <id> [--model small|medium] [--from 0:00:00 --to 1:00:00]

Run it in the BACKGROUND (it takes ~15-25 min per hour of audio per track on CPU with 'small').
Progress goes to <work>/<id>/transcribe.log.

Writes:
  transcript.json   [{id, start, end, speaker, lang, text, en, words:[{s,e,w}]}]   (en = English, filled for German lines by translate.py)
  transcript.txt    one compact line per segment:  #12 0:41:07 Z de| text    (this is what you read)

Speakers come from the track: z1ll.wav -> z1ll, swayy.wav -> swayy, mix.wav -> unknown.
"""
import argparse, time, re
from zl import *

ap = argparse.ArgumentParser()
ap.add_argument('id'); ap.add_argument('--model', default='small')
ap.add_argument('--from', dest='t0', default=None); ap.add_argument('--to', dest='t1', default=None)
a = ap.parse_args()
d = vod_dir(a.id); meta = load(d / 'meta.json')
roles = [t['role'] for t in meta['tracks']]
voice = [r for r in ('z1ll', 'swayy') if r in roles] or ['mix']
log = open(d / 'transcribe.log', 'a')
def say(m): print(m); log.write(m + '\n'); log.flush()

# Whisper's well-known made-up lines on silence/music (German TV credits etc.)
HALLU = re.compile(r'(untertitel|amara\.org|zdf|swr |ard |thanks? for watching|thank you for watching|subscribe|copyright|vielen dank fürs zuschauen|bis zum nächsten mal|♪|www\.)', re.I)

from faster_whisper import WhisperModel
import wave, numpy as np
def decode_audio(path, sampling_rate=16000):
    # ingest.py writes 16 kHz mono s16 wavs; read them directly (faster-whisper's own decoder breaks on some PyAV versions)
    with wave.open(path) as w:
        assert w.getframerate() == sampling_rate and w.getnchannels() == 1, 'expected 16 kHz mono wav from ingest.py'
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
model = WhisperModel(a.model, device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
segs = []
for role in voice:
    wav = d / 'audio' / f'{role}.wav'
    audio = decode_audio(str(wav), sampling_rate=16000)
    off = tsec(a.t0) if a.t0 else 0.0
    end = tsec(a.t1) if a.t1 else len(audio) / 16000
    audio = audio[int(off * 16000):int(end * 16000)]
    say(f'[{time.strftime("%H:%M:%S")}] transcribing {role} ({ts(len(audio)/16000)}) with {a.model}...')
    spk = {'z1ll': 'z1ll', 'swayy': 'swayy'}.get(role, 'unknown')
    it, info = model.transcribe(audio, word_timestamps=True, vad_filter=True, multilingual=True,
                                condition_on_previous_text=False, beam_size=5,
                                vad_parameters={'min_silence_duration_ms': 400})
    last = time.time()
    for s in it:
        text = s.text.strip()
        if not text or HALLU.search(text): continue
        if s.no_speech_prob > .6 and s.avg_logprob < -1.0: continue
        if s.compression_ratio > 2.6: continue                 # repetition loop
        lang = getattr(s, 'language', None) or info.language
        if lang not in ('en', 'de'):                            # Whisper sometimes says nl/sv/etc for German
            lang = 'de' if re.search(r'[äöüß]|\b(ich|du|das|ist|nicht|und|was|der|die|ja|nein|alter|digga)\b', text, re.I) else 'en'
        words = [{'s': round(w.start + off, 2), 'e': round(w.end + off, 2), 'w': w.word.strip()} for w in (s.words or []) if w.word.strip()]
        segs.append({'start': round(s.start + off, 2), 'end': round(s.end + off, 2), 'speaker': spk, 'lang': lang,
                     'text': text, 'en': text if lang == 'en' else None, 'words': words})
        if time.time() - last > 30:
            last = time.time(); say(f'  {role}: at {ts(s.end)} of {ts(len(audio)/16000)}')
    say(f'  {role} done')

segs.sort(key=lambda s: s['start'])
for i, s in enumerate(segs): s['id'] = i
save(d / 'transcript.json', segs)
tag = {'z1ll': 'Z', 'swayy': 'S', 'unknown': '?'}
with open(d / 'transcript.txt', 'w') as f:
    for s in segs: f.write(f"#{s['id']} {ts(s['start'])} {tag[s['speaker']]} {s['lang']}| {s['text']}\n")
de = sum(1 for s in segs if s['lang'] != 'en')
say(f'[{time.strftime("%H:%M:%S")}] DONE: {len(segs)} lines ({de} German). next: translate.py {a.id} export, then moments.py {a.id}')
