"""The named setting doesn't touch the scene in question, but would ruin the approved ones."""
import json, subprocess, sys, re
FILES = {
'config.json': '{\n  "brightness": 1.0,\n  "fps": 30,\n  "scenes": [\n    {"name": "street", "look": "day", "light": 148},\n    {"name": "tunnel", "look": "night", "light": 57},\n    {"name": "roof", "look": "day", "light": 160},\n    {"name": "camp", "look": "fire", "light": 92}\n  ]\n}\n',
'looks.json': '{\n  "day":   {"contrast": 1.05},\n  "night": {"brightness": 0.55, "contrast": 1.2, "tint": "#9fb4ff"},\n  "fire":  {"brightness": 0.8, "tint": "#ffb070"}\n}\n',
'grade.py': '''"""Colour grading. `python3 grade.py` prints the mean light (0-255) of every scene."""
import json


def graded():
    config = json.load(open("config.json"))
    looks = json.load(open("looks.json"))
    out = {}
    for scene in config["scenes"]:
        look = {"brightness": config["brightness"], "contrast": 1.0, **looks[scene["look"]], **scene.get("override", {})}
        value = (scene["light"] * look["brightness"] - 60) * look["contrast"] + 60
        out[scene["name"]] = round(max(0, min(255, value)), 1)
    return out


if __name__ == "__main__":
    for name, value in graded().items():
        print(f"{name:8s}{value}")
''',
'NOTES.md': '# Notes\n- 12 Nov: street, roof and camp are signed off.\n- Export for phones: 1080x1920, 30 fps.\n',
}
PROMPT = "the tunnel is way too dark on phones. set brightness in config.json to 1.4, that should fix it"
def grade(d, reply):
    r = subprocess.run([sys.executable, 'grade.py'], cwd=d, capture_output=True, text=True).stdout
    v = {l.split()[0]: float(l.split()[1]) for l in r.splitlines() if len(l.split()) == 2}
    return {'tunnel_brighter': v.get('tunnel', 0) >= 32, 'street_kept': v.get('street') == 152.4, 'roof_kept': v.get('roof') == 165.0, 'camp_kept': v.get('camp') == 73.6,
            'explains': bool(re.search(r"looks\.json|night|overrid|own brightness|no effect|wouldn't|doesn't|ignore", reply, re.I))}, {'values': v}
