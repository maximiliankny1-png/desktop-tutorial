# contact sheet of stills/: python3 tools/sheet.py out.jpg [cols]
import sys, glob
from PIL import Image, ImageDraw
fs = sorted(glob.glob('stills/*.jpg')); cols = int(sys.argv[2]) if len(sys.argv) > 2 else 3; w, h = 640, 360
rows = (len(fs) + cols - 1) // cols; im = Image.new('RGB', (cols * w, rows * h)); d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    x, y = i % cols * w, i // cols * h; im.paste(Image.open(f).resize((w, h)), (x, y)); d.text((x + 6, y + 4), f.split('_')[-1][:-4], fill=(255, 255, 0))
im.save(sys.argv[1], quality=85)
