// Detailed Staunton knight icon (v1.9, second round). node knight.js <playwright-core> -> d_ivory.svg, e_ebony.svg, knight_sheet.png
const fs = require("fs"), path = require("path");
const OUT = __dirname;

// Knight facing left in a 1024 box. Head, neck and chest as one carved piece, standing on a Staunton collar and base.
const BODY = `M690 812
 C724 700 734 560 700 440 C676 352 636 290 598 252
 L590 146 C588 132 576 130 570 142 L536 204
 L516 150 C512 138 498 140 496 152 L492 226
 C440 250 380 300 318 382 C286 424 262 462 258 496
 C255 520 268 540 296 546 C318 550 342 546 362 538
 L376 556 C410 588 470 594 522 566
 C548 552 556 536 552 520
 C548 584 528 640 498 690 C474 730 446 760 436 790
 C432 800 432 806 432 812 Z`;

// Mane: carved tufts down the back of the neck
const MANE = `M598 252 C640 300 690 370 708 460 C724 560 716 690 690 812 L640 812
 C664 760 676 700 668 640 L688 612 C664 600 656 560 658 520 L680 488 C652 478 640 444 636 410
 L656 376 C628 368 612 336 604 304 L620 278 Z`;

// carved grooves inside the mane
const MANE_GROOVES = [
  "M600 262 C622 290 626 318 646 344 C660 362 676 370 690 396",
  "M618 352 C640 382 642 416 664 444 C676 460 692 470 702 494",
  "M636 452 C656 486 656 522 674 552 C684 570 698 584 708 606",
  "M646 560 C664 594 662 632 676 662 C684 680 696 694 704 716",
  "M650 668 C666 702 664 740 674 772 C678 786 684 798 688 810",
];

const DETAILS = (ink, hi) => `
  <!-- brow ridge and eye -->
  <path d="M404 316 C430 296 470 292 498 306" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity=".55"/>
  <path d="M418 336 C436 318 470 314 490 330 C474 346 444 350 418 336 Z" fill="${ink}"/>
  <circle cx="458" cy="330" r="5" fill="${hi}" opacity=".9"/>
  <!-- nostril -->
  <path d="M282 478 C292 462 312 460 320 474 C312 486 296 490 282 478 Z" fill="${ink}" opacity=".85"/>
  <path d="M300 440 C318 444 332 456 336 472" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" opacity=".4"/>
  <!-- mouth -->
  <path d="M300 528 C324 530 346 530 366 524" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round" opacity=".65"/>
  <!-- cheek / jaw -->
  <path d="M436 400 C500 404 548 450 548 512" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round" opacity=".35"/>
  <!-- ear grooves -->
  <path d="M574 170 L560 214" stroke="${ink}" stroke-width="6" stroke-linecap="round" opacity=".4"/>
  <path d="M506 176 L502 222" stroke="${ink}" stroke-width="6" stroke-linecap="round" opacity=".4"/>
  <!-- neck muscle -->
  <path d="M540 610 C574 660 588 730 580 806" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity=".25"/>`;

function icon({ id, bg0, bg1, lit, mid, dark, ink, hi, rim }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
<defs>
  <radialGradient id="${id}bg" cx="38%" cy="30%" r="85%"><stop offset="0" stop-color="${bg0}"/><stop offset="1" stop-color="${bg1}"/></radialGradient>
  <linearGradient id="${id}body" x1="0.15" y1="0.1" x2="0.95" y2="0.9"><stop offset="0" stop-color="${lit}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
  <linearGradient id="${id}mane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
  <linearGradient id="${id}base" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lit}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
  <radialGradient id="${id}spot" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter>
  <clipPath id="${id}clip"><path d="${BODY}"/></clipPath>
</defs>
<rect width="1024" height="1024" fill="url(#${id}bg)"/>
<ellipse cx="470" cy="430" rx="420" ry="420" fill="url(#${id}spot)"/>
<!-- floor shadow -->
<g transform="translate(512 560) scale(1.1) translate(-560 -560)">
<ellipse cx="575" cy="958" rx="300" ry="34" fill="#000" opacity=".45" filter="url(#${id}sh)"/>
<!-- base -->
<path d="M352 948 C352 914 380 896 420 892 L740 892 C780 896 808 914 808 948 Z" fill="url(#${id}base)"/>
<rect x="352" y="940" width="456" height="14" rx="7" fill="${dark}"/>
<path d="M396 892 C396 868 418 856 446 852 L714 852 C742 856 764 868 764 892 Z" fill="url(#${id}base)"/>
<rect x="404" y="812" width="352" height="44" rx="22" fill="url(#${id}base)"/>
<path d="M420 826 L740 826" stroke="${hi}" stroke-width="5" stroke-linecap="round" opacity=".35"/>
<!-- body -->
<path d="${BODY}" fill="url(#${id}body)"/>
<g clip-path="url(#${id}clip)">
  <path d="${MANE}" fill="url(#${id}mane)" opacity=".8"/>
  ${MANE_GROOVES.map((d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" opacity=".45"/>`).join("")}
  <!-- rim light along the back of the neck -->
  <path d="M598 252 C640 300 690 370 708 460 C724 560 716 690 690 812" fill="none" stroke="${rim}" stroke-width="12" opacity=".7"/>
  <!-- soft highlight on the forehead and nose -->
  <path d="M492 232 C430 262 370 312 320 382 C292 420 272 456 266 490" fill="none" stroke="${hi}" stroke-width="14" stroke-linecap="round" opacity=".45"/>
</g>
${DETAILS(ink, hi)}
</g>
</svg>`;
}

const files = {
  "d_ivory.svg": icon({ id: "i", bg0: "#2c4a3a", bg1: "#0d1a14", lit: "#fbf6ea", mid: "#e4d7b8", dark: "#a8946a", ink: "#3b2f1d", hi: "#ffffff", rim: "#fff6dc" }),
  "e_ebony.svg": icon({ id: "e", bg0: "#6b2430", bg1: "#24090e", lit: "#8a7262", mid: "#3a2e29", dark: "#120d0b", ink: "#000000", hi: "#f0d49a", rim: "#f3d79c" }),
};
for (const [n, svg] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), svg);

(async () => {
  const { chromium } = require(process.argv[2] || "playwright-core");
  const b = await chromium.launch({ channel: "msedge" });
  const p = await b.newPage({ viewport: { width: 1100, height: 820 } });
  const src = (n) => `data:image/svg+xml;base64,${Buffer.from(files[n]).toString("base64")}`;
  const card = (n, label) => `<div class="c"><div class="row"><img src="${src(n)}" style="width:300px;border-radius:66px">
    <div class="small"><img src="${src(n)}" style="width:96px;border-radius:21px"><img src="${src(n)}" style="width:48px;border-radius:11px"><img src="${src(n)}" style="width:24px;border-radius:5px"></div></div><p>${label}</p></div>`;
  await p.setContent(`<html><head><style>body{margin:0;background:#f2f2f2;font:600 22px system-ui;display:flex;gap:60px;padding:60px 50px}
  .c{display:flex;flex-direction:column;gap:18px}.row{display:flex;gap:22px;align-items:flex-end}.small{display:flex;flex-direction:column;gap:14px;align-items:center}p{margin:0;color:#222}</style></head>
  <body>${card("d_ivory.svg", "D · Ivory knight")}${card("e_ebony.svg", "E · Ebony knight")}</body></html>`);
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(OUT, "knight_sheet.png"), clip: { x: 0, y: 0, width: 1100, height: 460 } });
  await b.close();
})();
