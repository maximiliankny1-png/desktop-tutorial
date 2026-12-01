# Chess 67 piece set: flat 2D, 45x45 viewBox (drop-in for chessground / react-chessboard)
import os, sys
out = sys.argv[1] if len(sys.argv) > 1 else "pieces"
BASE = '<rect x="11" y="34" width="23" height="5" rx="2"/>'
P = {
 'P': '<rect x="13" y="34" width="19" height="5" rx="2"/>' + '<path d="M16 34 C16 27 19 22 20.5 19 L24.5 19 C26 22 29 27 29 34 Z"/>'
      '<rect x="17.5" y="17.5" width="10" height="2.6" rx="1.3"/><circle cx="22.5" cy="12" r="5.5"/>',
 'R': BASE + '<path d="M15.5 31.5 L16.6 19.5 L28.4 19.5 L29.5 31.5 Z"/>'
      '<rect x="13" y="30.5" width="19" height="3.5" rx="1.2"/>'
      '<rect x="13.5" y="17" width="18" height="3" rx="1.2"/>'
      '<path d="M13 17 L13 9.5 Q13 9 13.5 9 L16.5 9 Q17 9 17 9.5 L17 12 L20.5 12 L20.5 9.5 Q20.5 9 21 9 L24 9 Q24.5 9 24.5 9.5 L24.5 12 L28 12 L28 9.5 Q28 9 28.5 9 L31.5 9 Q32 9 32 9.5 L32 17 Z"/>',
 'B': BASE + '<path d="M15 34 C15 29 18 26 19.5 24 L25.5 24 C27 26 30 29 30 34 Z"/>'
      '<rect x="17.5" y="21.5" width="10" height="2.8" rx="1.4"/>'
      '<path d="M22.5 7 C27 10 29.5 14 29.5 17 C29.5 20 26.5 21.5 22.5 21.5 C18.5 21.5 15.5 20 15.5 17 C15.5 14 18 10 22.5 7 Z"/>'
      '<circle cx="22.5" cy="5.5" r="2"/><path class="d" d="M25 11.5 L21 17" fill="none"/>',
 'N': BASE + '<path d="M14.5 34 C14 28 16.5 24.5 20 21.5 C17.5 21 14.5 20.5 12.5 19.5 C10.5 18.5 10.5 16.2 12 15 L18.5 9.5 C19.5 7.5 21 6 23 5.5 L23.8 3.5 L25.6 5.8 C31.5 7.5 34.5 13.5 34 21 C33.7 26.5 32.5 30 32 34 Z"/>'
      '<circle class="e" cx="21" cy="11.5" r="1.3"/><path class="d" d="M26 8 C30 11 31.5 17 30.5 24" fill="none"/>',
 'Q': BASE + '<path d="M13 34 L10 14 L14.5 23 L16 11 L19.5 21.5 L22.5 9.5 L25.5 21.5 L29 11 L30.5 23 L35 14 L32 34 Z"/>'
      + ''.join(f'<circle cx="{x}" cy="{y}" r="2.1"/>' for x, y in [(10,13),(16,10),(22.5,8),(29,10),(35,13)])
      + '<path class="d" d="M13.6 29.5 L31.4 29.5" fill="none"/>',
 'K': BASE + '<path d="M13 34 C11.5 28 11 23 13.5 20 C16.5 16.5 20.5 18 22.5 22.5 C24.5 18 28.5 16.5 31.5 20 C34 23 33.5 28 32 34 Z"/>'
      '<path d="M21.4 5 H23.6 V7.8 H26.3 V10 H23.6 V15 H21.4 V10 H18.7 V7.8 H21.4 Z"/>'
      '<path d="M18.6 21.5 C18 17 20 14.6 22.5 14.6 C25 14.6 27 17 26.4 21.5 Z"/>'
      '<path class="d" d="M13.8 29.5 L31.2 29.5" fill="none"/>',
}
STY = {'w': ('#ffffff', '#1c1c1c', '#1c1c1c'), 'b': ('#303030', '#000000', '#a8a8a8')}
os.makedirs(out, exist_ok=True)
for c, (fill, stroke, detail) in STY.items():
    for k, body in P.items():
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" width="45" height="45">'
               f'<style>.d{{stroke:{detail};stroke-width:1.2}}.e{{fill:{detail};stroke:none}}</style>'
               f'<g fill="{fill}" stroke="{stroke}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" transform="translate(22.5 22.5) scale(1.12) translate(-22.5 -22.5)">{body}</g></svg>')
        open(f"{out}/{c}{k}.svg", "w").write(svg)
print("ok", len(os.listdir(out)))
