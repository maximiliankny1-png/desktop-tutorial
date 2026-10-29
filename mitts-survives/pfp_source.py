import math, random, sys
out = sys.argv[1]
random.seed(4)
K = "#141414"
S = []
a = S.append

def thick(d, w, col, ow=10):
    a('<path d="%s" stroke="%s" stroke-width="%d" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' % (d, K, w + ow))
    a('<path d="%s" stroke="%s" stroke-width="%d" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' % (d, col, w))

def leaves(cx, cy, r, n, cols=("#5DBB4A", "#7ACC52", "#3F9E3C")):
    for _ in range(n):
        x = cx + random.uniform(-r, r); y = cy + random.uniform(-r * .6, r * .6)
        a('<circle cx="%.0f" cy="%.0f" r="%.0f" fill="%s"/>' % (x, y, random.uniform(r * .3, r * .55), random.choice(cols)))

def vine(x, y, length):
    d = "M%d %d " % (x, y); yy = y
    while yy < y + length:
        yy += 22; d += "q%d 11 0 22 " % random.choice((-10, 10))
    a('<path d="%s" stroke="#3F9E3C" stroke-width="5" fill="none" stroke-linecap="round"/>' % d)
    for i in range(int(length / 26)):
        a('<ellipse cx="%d" cy="%d" rx="9" ry="5" fill="#6CC44E" transform="rotate(%d %d %d)"/>'
          % (x + random.choice((-9, 9)), y + 12 + i * 26, random.choice((-35, 35)), x, y + 12 + i * 26))

a('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#8E979E"/><stop offset=".6" stop-color="#B9C0C4"/><stop offset="1" stop-color="#DDE1E1"/></linearGradient>
 <filter id="fog" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
 <radialGradient id="sun" cx="50%" cy="50%" r="50%">
  <stop offset="0" stop-color="#FFF8D6"/><stop offset=".4" stop-color="#FFF1A8" stop-opacity=".8"/><stop offset="1" stop-color="#FFF1A8" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1024" height="1024" fill="url(#sky)"/>
<circle cx="760" cy="200" r="200" fill="url(#sun)" opacity=".35"/>
<circle cx="760" cy="200" r="55" fill="#F4F1E4" opacity=".35"/>''')

# clouds and birds
for cx, cy, s in [(220, 170, 1), (520, 110, .7), (900, 330, .8), (700, 230, 1.3), (80, 330, .9), (400, 300, .8)]:
    for dx, dy, r in [(-50, 10, 35), (0, -10, 48), (50, 8, 36), (0, 18, 40)]:
        a('<circle cx="%d" cy="%d" r="%d" fill="#D3D8DB" opacity=".9"/>' % (cx + dx * s, cy + dy * s, r * s))
for bx, by in [(420, 210), (455, 190), (600, 250)]:
    a('<path d="M%d %d q12 -12 24 0 q12 -12 24 0" stroke="%s" stroke-width="4" fill="none" stroke-linecap="round"/>' % (bx, by, K))

HZ = 700  # street level behind the characters

# far skyline (pale, hazy)
x = -20
while x < 1050:
    w = random.randint(70, 130); h = random.randint(180, 360)
    top = HZ - h
    jag = "L%d %d L%d %d L%d %d" % (x + w * .3, top + random.randint(0, 40), x + w * .55, top - random.randint(0, 25), x + w * .8, top + random.randint(10, 50))
    a('<path d="M%d %d L%d %d %s L%d %d L%d %d Z" fill="#B4BCC1" stroke="#9EA8AE" stroke-width="3"/>' % (x, HZ, x, top + 20, jag, x + w, top + 30, x + w, HZ))
    for wy in range(top + 60, HZ - 20, 34):
        for wx in range(x + 12, x + w - 16, 24):
            a('<rect x="%d" y="%d" width="10" height="14" fill="#A2ABB1"/>' % (wx, wy))
    if random.random() < .7:
        leaves(x + w / 2, top + 30, 30, 6, ("#9FD08A", "#B5DE9C"))
    x += w + random.randint(-10, 10)

# fog drifting between the skyline and the near buildings
for cx, cy, rx, ry, o in [(300, 640, 520, 90, .55), (820, 600, 420, 80, .45), (520, 500, 600, 70, .25)]:
    a('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#F4F7F6" opacity="%.2f" filter="url(#fog)"/>' % (cx, cy, rx, ry, o))
# near buildings: warm, cracked, overgrown
def building(x, w, h, col, win):
    top = HZ - h
    a('<path d="M%d %d L%d %d L%d %d L%d %d L%d %d L%d %d Z" fill="%s" stroke="%s" stroke-width="5" stroke-linejoin="round"/>'
      % (x, HZ, x, top, x + w * .45, top, x + w * .6, top + 40, x + w, top + 20, x + w, HZ, col, K))
    for wy in range(top + 50, HZ - 40, 56):
        for wx in range(int(x + 20), int(x + w - 30), 44):
            broken = random.random() < .3
            a('<rect x="%d" y="%d" width="24" height="32" fill="%s" stroke="%s" stroke-width="3"/>' % (wx, wy, "#3A4A52" if broken else win, K))
    a('<path d="M%d %d l18 30 l-10 22 l20 28" stroke="%s" stroke-width="3" fill="none"/>' % (x + w * .7, top + 60, K))
    leaves(x + w * .3, top, 45, 12)
    for vx in (x + 14, x + w * .5, x + w - 18):
        vine(vx, top + 10, random.randint(120, h - 60))

building(-30, 230, 430, "#E8C8A0", "#AEBDC3")
building(760, 300, 470, "#D99A7A", "#AEBDC3")
building(600, 170, 300, "#EAD9B8", "#AEBDC3")

# street lamp bent over, with vines
a('<path d="M250 %d L250 470 Q250 430 290 425 L330 430" stroke="%s" stroke-width="12" fill="none" stroke-linecap="round"/>' % (HZ + 40, K))
a('<path d="M250 %d L250 470 Q250 430 290 425 L330 430" stroke="#6C7A80" stroke-width="5" fill="none" stroke-linecap="round"/>' % (HZ + 40))
a('<path d="M318 428 l26 4 l-6 16 l-24 -4z" fill="#FFE27A" stroke="%s" stroke-width="5"/>' % K)
vine(250, 480, 230)

# ground: cracked road with grass
a('<rect y="%d" width="1024" height="%d" fill="#BFC7C2"/>' % (HZ, 1024 - HZ))
a('<path d="M0 %d H1024" stroke="%s" stroke-width="5"/>' % (HZ, K))
a('<path d="M0 760 Q300 740 520 770 T1024 760 V1024 H0Z" fill="#B3BDB8"/>')
for cx, cy in [(150, 800), (560, 930), (880, 820)]:
    a('<path d="M%d %d l40 10 l20 -14 l34 18 M%d %d l-10 30" stroke="#7E8A86" stroke-width="4" fill="none" stroke-linecap="round"/>' % (cx, cy, cx + 60, cy - 4))
a('<path d="M0 900 Q260 870 520 900 T1024 880 V1024 H0Z" fill="#79C35A"/>')
a('<path d="M0 900 Q260 870 520 900 T1024 880" stroke="%s" stroke-width="5" fill="none"/>' % K)
for _ in range(90):
    gx = random.randint(0, 1024); gy = random.randint(705, 1010)
    h = random.randint(14, 34)
    a('<path d="M%d %d l-6 -%d M%d %d l2 -%d M%d %d l8 -%d" stroke="%s" stroke-width="4" stroke-linecap="round"/>'
      % (gx, gy, h, gx, gy, h + 6, gx, gy, h - 4, random.choice(["#4FA83E", "#66BB4A", "#3E9234"])))
for _ in range(22):
    fx = random.randint(20, 1000); fy = random.randint(880, 1000)
    a('<circle cx="%d" cy="%d" r="7" fill="%s" stroke="%s" stroke-width="2"/>' % (fx, fy, random.choice(["#FFD84A", "#FF8FA3", "#FFFFFF"]), K))
# bushes
for bx, by, r in [(90, 720, 60), (960, 715, 70), (560, 712, 40)]:
    leaves(bx, by, r, 14)

# rusted, overgrown car
a('<path d="M40 845 L50 790 Q60 760 100 755 L200 752 Q240 755 255 790 L270 800 L270 845 Z" fill="#C76A3A" stroke="%s" stroke-width="6" stroke-linejoin="round"/>' % K)
a('<path d="M80 790 L105 765 L190 763 L215 790 Z" fill="#AEBDC3" stroke="%s" stroke-width="5"/>' % K)
a('<path d="M120 765 l12 25 M160 764 l-8 26" stroke="%s" stroke-width="3"/>' % K)
for wx in (90, 225):
    a('<circle cx="%d" cy="848" r="24" fill="#333" stroke="%s" stroke-width="6"/>' % (wx, K))
leaves(150, 755, 45, 10)
vine(60, 790, 50); vine(250, 795, 45)

# low ground fog and overall haze
for cx, cy, rx, ry, o in [(200, 720, 420, 50, .5), (850, 730, 380, 50, .45), (520, 1000, 700, 60, .25)]:
    a('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#F4F7F6" opacity="%.2f" filter="url(#fog)"/>' % (cx, cy, rx, ry, o))
a('<rect width="1024" height="1024" fill="#EEF2F2" opacity=".2"/>')

# ===== Mitts (side view, facing right) =====
JK = "#5C6650"; JK2 = "#46503C"; JN = "#41506A"; JNd = "#334058"; SK = "#FBFBF7"
GROUND = 905
a('<ellipse cx="465" cy="%d" rx="100" ry="16" fill="#000" opacity=".18"/>' % (GROUND + 4))
a('<ellipse cx="700" cy="%d" rx="80" ry="12" fill="#000" opacity=".18"/>' % (GROUND + 4))

def mitten(x, y, ang, s=0.9):
    a('<g transform="translate(%.1f %.1f) rotate(%.1f) scale(%.2f)">' % (x, y, ang, s))
    a('<path d="M14 -22 Q56 -28 66 -6 Q72 12 58 22 Q38 30 14 22 Z" fill="#F2C62E" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % K)
    a('<path d="M26 -20 Q30 -42 46 -38 Q54 -32 48 -20" fill="#F2C62E" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % K)
    a('<rect x="-2" y="-24" width="20" height="48" rx="7" fill="#D9A91E" stroke="%s" stroke-width="6"/>' % K)
    a('</g>')

# far leg and far arm (darker, behind)
thick("M440 662 L422 876", 26, JNd)
a('<path d="M398 878 Q398 860 426 862 L446 864 Q456 882 444 890 L404 890 Q396 890 398 878Z" fill="#2A2A30" stroke="%s" stroke-width="6"/>' % K)
thick("M430 496 Q412 560 412 624", 22, JK2)
mitten(412, 630, 96, .8)
# near leg
thick("M470 662 L488 876", 28, JN)
a('<path d="M468 882 Q466 858 498 860 L518 864 Q540 870 536 884 Q534 892 522 892 L476 892 Q466 892 468 882Z" fill="#2A2A30" stroke="%s" stroke-width="6"/>' % K)
a('<path d="M476 888 h54" stroke="#6A6A72" stroke-width="3"/>')
# hoodie torso (side view): broader, shorter
a('<path d="M402 478 Q452 462 500 478 Q518 490 516 560 L512 668 Q456 680 400 668 L392 560 Q390 492 402 478Z" fill="%s" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % (JK, K))
a('<path d="M474 496 Q486 560 482 668" stroke="%s" stroke-width="4" fill="none"/>' % JK2)
a('<path d="M480 588 Q510 584 514 598 L512 634 Q494 638 480 632Z" fill="%s" stroke="%s" stroke-width="4"/>' % (JK2, K))
a('<rect x="398" y="654" width="116" height="18" rx="7" fill="%s" stroke="%s" stroke-width="5"/>' % (JK2, K))
# hood resting on the back of the neck
a('<path d="M394 500 Q376 462 416 452 Q442 450 448 470 Q428 480 408 506Z" fill="%s" stroke="%s" stroke-width="6" stroke-linejoin="round"/>' % (JK2, K))
a('<path d="M498 484 q6 28 2 48" stroke="#E6E2D4" stroke-width="4" fill="none" stroke-linecap="round"/>')
# near arm hanging, slightly forward
thick("M472 494 Q498 558 502 622", 24, JK)
mitten(503, 628, 82, .85)
# short neck
a('<path d="M452 448 L454 472" stroke="%s" stroke-width="7" stroke-linecap="round"/>' % K)
# head in profile (drawn at the original size, scaled down a touch)
HX, HY, HR = 445, 300, 100
a('<g transform="translate(458 362) scale(0.9) translate(-445 -300)">')
a('<circle cx="%d" cy="%d" r="%d" fill="%s" stroke="%s" stroke-width="7"/>' % (HX, HY, HR, SK, K))
a('<clipPath id="hc"><circle cx="%d" cy="%d" r="%d"/></clipPath>' % (HX, HY, HR - 3))
a('<g clip-path="url(#hc)"><path d="M330 248 Q445 225 560 240 L560 272 Q445 258 330 282Z" fill="#E03A3E"/>'
  '<path d="M330 248 Q445 225 560 240 M330 282 Q445 258 560 272" stroke="%s" stroke-width="5" fill="none"/></g>' % K)
a('<path d="M352 262 Q320 270 300 300 Q318 300 330 290 Q322 318 305 335 Q340 320 356 282Z" fill="#E03A3E" stroke="%s" stroke-width="5" stroke-linejoin="round"/>' % K)
a('<circle cx="352" cy="266" r="12" fill="#C22E33" stroke="%s" stroke-width="5"/>' % K)
a('<circle cx="505" cy="308" r="9" fill="%s"/>' % K)
a('<path d="M500 348 Q520 359 536 343" stroke="%s" stroke-width="6" fill="none" stroke-linecap="round"/>' % K)
a('</g>')

# ===== Biscuit (simple style, sitting, looking up at Mitts) =====
BF = "#C98A4E"; BD = "#9C6434"
a('<path d="M760 860 Q800 840 792 800 Q790 786 800 780" stroke="%s" stroke-width="20" fill="none" stroke-linecap="round"/>' % K)
a('<path d="M760 860 Q800 840 792 800 Q790 786 800 780" stroke="%s" stroke-width="10" fill="none" stroke-linecap="round"/>' % BF)
for mx, my in [(812, 790), (818, 812)]:
    a('<path d="M%d %d q8 -6 6 -14" stroke="%s" stroke-width="3" fill="none" stroke-linecap="round"/>' % (mx, my, K))
a('<path d="M650 900 Q640 830 690 815 Q760 805 772 860 Q778 900 760 902 Z" fill="%s" stroke="%s" stroke-width="6" stroke-linejoin="round"/>' % (BF, K))
for lx in (668, 700):
    a('<rect x="%d" y="850" width="22" height="54" rx="10" fill="%s" stroke="%s" stroke-width="6"/>' % (lx, BF, K))
a('<path d="M705 820 Q690 780 660 770" stroke="%s" stroke-width="0"/>' % K)
# head tilted up toward Mitts
a('<circle cx="658" cy="770" r="50" fill="%s" stroke="%s" stroke-width="6"/>' % (BF, K))
a('<path d="M676 730 Q712 716 716 752 Q714 780 694 784 Q690 756 676 730Z" fill="%s" stroke="%s" stroke-width="6" stroke-linejoin="round"/>' % (BD, K))
a('<ellipse cx="622" cy="782" rx="26" ry="20" fill="#EBCB9E" stroke="%s" stroke-width="5"/>' % K)
a('<ellipse cx="604" cy="772" rx="10" ry="8" fill="%s"/>' % K)
a('<circle cx="640" cy="752" r="8" fill="%s"/>' % K)
a('<circle cx="643" cy="749" r="2.5" fill="#fff"/>')
a('<path d="M608 792 Q622 804 636 794" stroke="%s" stroke-width="5" fill="none" stroke-linecap="round"/>' % K)
a('<path d="M620 798 Q624 814 632 800" fill="#E77C8C" stroke="%s" stroke-width="3"/>' % K)
a('<path d="M672 810 Q692 828 712 812" stroke="%s" stroke-width="16" fill="none" stroke-linecap="round"/>' % K)
a('<path d="M672 810 Q692 828 712 812" stroke="#D8343A" stroke-width="9" fill="none" stroke-linecap="round"/>')
a('<circle cx="692" cy="830" r="9" fill="#F2C62E" stroke="%s" stroke-width="4"/>' % K)

a('</svg>')
open(out, "w").write("\n".join(S))
