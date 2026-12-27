# Mitts's line for the style-test3 trailer (Chatterbox, Mitts voice from The Haven), 3 takes.
import os, numpy as np, soundfile as sf, torch
os.environ.setdefault('HF_HUB_OFFLINE', '1')
from chatterbox.tts import ChatterboxTTS
m = ChatterboxTTS.from_pretrained(device='cpu')
REF = os.path.join(os.path.dirname(__file__), '../haven/voices/mitts_ref.wav')
for i in range(3):
    torch.manual_seed(11 + i)
    w = m.generate("Okay. Okay okay okay. Think, Mitts.", audio_prompt_path=REF, exaggeration=0.7, cfg_weight=0.4).squeeze().numpy().astype(np.float32)
    sf.write(f'vo/take{i}.wav', w, m.sr); print('take', i, len(w) / m.sr, flush=True)
