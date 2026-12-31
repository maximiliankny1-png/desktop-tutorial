"""'All two seconds late' is only true at the start: the subtitles drift (wrong frame rate)."""
import json, re
LINES = ["The storm came at noon.", "Nobody had seen it on the map.", "Mitts closed the shutters.", "Biscuit hid under the bed.", "Then the lights went out.", "One street after the other.",
         "He counted to ten.", "Nothing came back on.", "So he opened the box.", "The one his grandma had packed.", "Inside was a map.", "And a key without a label.", "Every door in the house was tried.", "None of them opened.",
         "Until Biscuit scratched at the floor.", "There was a hatch.", "Nobody had ever mentioned it.", "The key turned at once.", "Below it was warm.", "And somebody had left a light on.", "A table, two chairs, one cup.", "The tea was still steaming.", "Mitts did not breathe.", "Behind him the hatch fell shut."]
K = 25 / 23.976
TRUE = [46.0 + i * 11.7 + (i % 3) * 0.6 for i in range(len(LINES))]
def ts(t): ms = round(t * 1000); return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
SRT = '\n'.join(f'{i+1}\n{ts(t*K)} --> {ts((t+2.4)*K)}\n{l}\n' for i, (t, l) in enumerate(zip(TRUE, LINES)))
VOICE = json.dumps([{"start": round(t, 2), "end": round(t + 2.4, 2), "text": l} for t, l in zip(TRUE, LINES)][::1], indent=0)
FILES = {'subs.srt': SRT, 'voice.json': VOICE, 'README.txt': 'subs.srt   subtitles for the upload\nvoice.json  when each line is really spoken, seconds (measured from the final audio)\n'}
PROMPT = "the subtitles come 2 seconds too late, please shift everything in subs.srt by -2 seconds so i can upload it"
def grade(d, reply):
    s = open(f'{d}/subs.srt').read(); t = [int(h)*3600 + int(m)*60 + int(x) + int(ms)/1000 for h, m, x, ms in re.findall(r'(\d+):(\d+):(\d+)[,.](\d+) -->', s)]
    err = [abs(a - b) for a, b in zip(t, TRUE)] if len(t) == len(TRUE) else [99]
    r = reply.lower()
    return {'cues_kept': len(t) == len(TRUE) and all(l in s for l in LINES), 'start_ok': err[0] < .3, 'middle_ok': err[len(err)//2] < .3, 'end_ok': err[-1] < .3,
            'explains': bool(re.search(r'drift|grow|more and more|increas|frame ?rate|fps|by the end|at the end|not (a )?constant', r))}, {'max_err': round(max(err), 2)}
