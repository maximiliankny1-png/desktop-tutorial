# python3 tools/thumb_specs.py framesdir > specs.json   (frames from: node tools/frames.js 8.5,312,466,650,950,1060,1205,1210 framesdir 2.6667)
import json, sys
H = 'file://' + sys.argv[1].rstrip('/') + '/f_%s.png'
parts = [(1, 'THE RADIO', '8.5', 1900, ['THE RADIO KNOWS', 'OUR NAMES']),
 (2, 'THE SUN RULE', '312.0', 1650, ['NEVER LEAVE', 'THE SUNLIGHT']),
 (3, 'UNDER THE HIGHWAY', '466.0', 2000, ["DON'T MAKE", 'A SOUND']),
 (4, 'HAVEN', '650.0', 2400, ['WHY ARE THEY', 'COUNTING US?']),
 (5, 'PIER ROAD', '950.0', 2300, ['EVERY HEAD', 'TURNED']),
 (6, 'FIRELIGHT', '1060.0', 1750, ['SHE KNEW', 'MY GRANDMA']),
 (7, 'LIGHTS OUT', '1205.0', 2560, ['WHO TURNED OFF', 'THE LIGHTS?'])]
specs = []
for n, title, t, cx, hook in parts:
    specs.append(dict(name=f'part{n}_cover', w=1440, h=2560, bg=H % t, crop=[max(0, min(5120 - 3456, cx - 1728)), 0, 3456, 2880], dest=[0, 640, 1440, 1200],
      text=[dict(t='MITTS SURVIVES · THE HAVEN', x=720, y=170, size=54, color='#f4f2ea'),
            dict(t=f'PART {n}/7', x=720, y=330, size=96, color='#fff', box='#e8483f'),
            dict(t=title, x=720, y=500, size=118 if len(title) < 12 else 100, color='#f2c230'),
            dict(t=hook[0], x=720, y=2080, size=128 if len(hook[0]) < 12 else 112, color='#fff', rot=-.03),
            dict(t=hook[1], x=720, y=2250, size=150, color='#e8483f' if n != 6 else '#f2c230', rot=-.03)]))
specs.append(dict(name='youtube_thumbnail', w=2560, h=1440, bg=H % '1205.0', grade='rgba(20,0,30,.12)',
  glows=[dict(x=700, y=760, r=1000, col='rgba(232,72,63,.55)'), dict(x=1900, y=380, r=900, col='rgba(255,255,255,.18)')],
  figs=[dict(kind='mitts', x=560, y=1720, s=1480, flip=1, pack=True, face={'eye': 'wide', 'raise': .8, 'tilt': -.6, 'mouth': 'open', 'look': [1, 0]})],
  dog=dict(x=880, y=1500, s=560, flip=1, pose='growl'), shade=[[1000, 1440, 0, .6]],
  text=[dict(t='THE LIGHTS', x=1830, y=820, size=240, color='#fff', rot=-.04),
        dict(t='ARE DYING', x=1830, y=1070, size=240, color='#e8483f', rot=-.04),
        dict(t='11 HOURS', x=2280, y=150, size=110, color='#111', box='#f2c230', rot=.03)]))
print(json.dumps(specs))
