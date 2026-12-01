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
 'K': '<rect x="9" y="34" width="27" height="5.2" rx="2.6"/>'
      '<path d="M12.2 31.5 C15.6 28.6 16.9 25.2 17 21.5 L28 21.5 C28.1 25.2 29.4 28.6 32.8 31.5 Z"/>'
      '<rect x="10.8" y="30.6" width="23.4" height="4" rx="2"/>'
      '<path d="M15.8 19.8 C13 16.8 12 14 13.3 12.4 C14.8 10.6 17.4 12.4 19.2 11.4 C20.6 10.6 21.2 10 22.5 10 C23.8 10 24.4 10.6 25.8 11.4 C27.6 12.4 30.2 10.6 31.7 12.4 C33 14 32 16.8 29.2 19.8 Z"/>'
      '<rect x="14.3" y="18.9" width="16.4" height="3.5" rx="1.75"/>'
      '<path d="M21 3.7 H24 V5.8 H26.4 V8.5 H24 V9.4 H21 V8.5 H18.6 V5.8 H21 Z"/>'
      '<ellipse cx="22.5" cy="10.5" rx="3.4" ry="2.1"/>'
      '<path class="d" d="M16.2 16.6 Q22.5 18.4 28.8 16.6" fill="none"/>',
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
