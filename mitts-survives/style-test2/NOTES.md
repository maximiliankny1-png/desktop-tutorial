# Style test 2: "Lamplight, elevated" (12 Nov 2026)

The user asked to research the well-known channels in this flat 2D style and make a 10-second test with an upgraded version of The Haven's look, to decide whether to use it from now on.

## What the best-known flat 2D channels do

- **Depth through layers (multiplane parallax).** Kurzgesagt-style and 2.5D work separate the scene into layers at different distances so a camera move makes near things slide faster than far things. Guides warn that a little parallax goes a long way; too much feels distracting. ([Prolific](https://prolificstudio.co/blog/what-is-2-5d-animation/), [Fiveable: multiplane](https://library.fiveable.me/2d-animation/unit-22/parallax-scrolling-multi-plane-techniques/study-guide/Mbdp6dUdC2ja2FmS), [BINUS: depth in flat worlds](https://binus.ac.id/bandung/dkv/2025/11/04/backgrounds-that-breathe-creating-depth-in-flat-worlds/))
- **Subtle shading on flat shapes.** Small shading tricks make flat art read as solid without simulating real light; silhouettes and composition do most of the work. ([ECG Productions](https://ecgprod.com/going-deep-art-techniques-show-depth), [Foundry: lighting in 2D](https://colorway.foundry.com/insights/film-tv/lighting-in-animation))
- **Strong colour.** The Kurzgesagt look is known for bright, saturated colour on simple shapes. ([Levitate](https://levitatemedia.com/learn/2d-animation-styles-you-should-know-about), [Studio Pigeon](https://studiopigeon.com/blog/2d-animation-styles-examples/))
- **Motion principles.** Follow-through, overlapping action and secondary action (loose parts keep moving after the body stops, parts move at different rates), always with arcs and slow-in/slow-out, and without overdoing it. ([Clip Studio](https://clipstudio.net/en/animation/12-principles), [Pixune](https://pixune.com/blog/follow-through-and-overlapping-action/), [Bloop](https://www.bloopanimation.com/the-12-principles-of-animation/))
- **Looking less cheap.** Timing to the narration and polish passes matter more than detail. ([Rosetta](https://rosetta.to/u/digspaghetti/how-to-make-diy-animation-that-doesn-t-look-cheap))

## What the test applies (index.html, all toggled off with `?plain=1`)

1. **Camera:** eased follow with a lead in the walking direction, then a slow settle that frames Mitts and the doorway (no zoom).
2. **Character light:** a warm rim on the sun side, a soft shade band on the far side, and long soft cast shadows that fall away from the low sun.
3. **Atmosphere:** slanting sun beams, a thin haze band, drifting dust at several depths, and blurred bushes close to the camera (depth of field), moving faster than the street.
4. **Film finish:** bloom on the bright parts, a warm-top / cool-bottom grade, extra saturation and contrast, a vignette, animated grain, and a 2-sample motion blur.
5. **Acting:** Mitts eases into and out of the walk, anticipates with a half step back when the eyes open, and raises his hands; Biscuit growls before anything is visible; the hands curl around the door frame after the eyes.

Both versions share the newer rig motion (pose blends, eased walks, blinks, syllable mouths).

## Build

`node render.js video out.mp4 [plain]`, `python3 audio.py out.wav`, then mux (see the session notes). Output 2560x1440, 30 fps, 10 s.
