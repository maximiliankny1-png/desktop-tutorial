# Ep7 mind map: "What would happen if the Moon disappeared tonight?"

Landscape 1920x1080, ep5 style (V2 kit + detail pass + `onStage()`), user's own voice. Every frame: far layer, textured surfaces,
lit characters with cast shadows, a foreground layer, `postFx`, Kurzgesagt sound layer. No boxes: round shapes only.
Real data: Earth with real coastlines (`earthR`), the Moon to scale (27% of Earth's width, 384,400 km ≈ 30 Earth widths away).

```
EP7 MOON
├── RUNNING THREADS
│   ├── The empty sky: a faint dashed circle where the Moon used to be, in every night shot after it vanishes
│   ├── Biscuit howls at the dashed circle (the ending gag), ears up whenever the night sky appears
│   └── A "years after" counter pill for the long-term scenes: tonight → hours → centuries → millions of years
│
├── WORLDS
│   ├── BEACH AT NIGHT  beachL() with the Sun angle below the horizon (night tint, stars, fireflies) + moonlight on the sea
│   ├── SPACE           space() with Earth + Moon (earthR, new moonR), orbit lines, the Sun far left
│   ├── UNDERWATER (new) reef: coral domes, sea fans, kelp capsules, light rays, particles; layered blues
│   └── ICY ARCTIC SEA (new, small) for the plankton: dark water, ice floes, moonlight shafts
│
├── NEW KIT PIECES (add to r3.js + note in SKILL.md)
│   ├── moonR(x,y,r,{phase, lon0, glow})  grey moon with real maria (dark seas) as soft blobs, craters with light rims,
│   │                                      phase shading from the Sun's direction, tidally locked (same face toward Earth)
│   ├── tideBulge(earth, moon)            ocean ellipse around the Earth stretched toward the Moon (exaggerated, labelled)
│   ├── tiltDial()                        Earth with its axis line + a round angle dial (23.4°, wobble range)
│   ├── coralR(), turtleR(), dungBeetleR(), zooplanktonR()   round, glossy, big-eyed critters (Ref 3 rules)
│   └── lunarCalendar                     a ring of 8 moon phases (round), not a grid
│
├── SCENES → PICTURE → INSTRUMENT / GAG → TRANSITION IN
│   ├── Hook          title card: "Gone Tonight?" line, the Moon as hero, huge "MOON" 3D type; the Moon pops out of existence   —
│   ├── Intro         night beach, Mitts + Biscuit under a full Moon; it vanishes with a soft "pop" + sparkle; Biscuit "!?"   iris
│   ├── First night   the beach dims (brightness gauge drops ~10x); Mitts's torch comes on                     push
│   ├── Moonlight     space: sunlight rays bounce off the Moon to Earth; 12% reflectance gauge; asphalt road sample   zoom-through
│   ├── Phases        ring of 8 phases around Earth, lit from the Sun side, turning                              push
│   ├── New night sky beach at night: the Milky Way band rises over the sea (galaxyR style colours, edge-on band)   pan up
│   ├── No tsunamis   side view Earth with the two tidal bulges; they relax slowly (hours counter), no wave   zoom-through
│   ├── Smaller tides tide gauge: 3 bars as round pills (now / Sun only = 1/3); Bay of Fundy cliff with a 15 m water line   push
│   ├── Surf/ports/power  3 round insets pop: surfer, ship at a harbour, a tidal dam (La Rance) with turbines   push
│   ├── Life          underwater reef: corals release pink eggs after full moon; then a beach: hatchling turtles follow the moonlit sea   pan down
│   ├── Ocean mixing  ocean cross-section: tides slosh over an underwater ridge, cold/warm mixing swirls; slows down   push
│   ├── Plankton      Arctic: plankton cloud rises and sinks with moonlight shafts; without the Moon they lose the beat   fade
│   ├── Eclipses      a total eclipse with corona → gone; red blood moon → gone; ring of lunar months spelling "month"   wipe
│   ├── Same face     Moon orbiting Earth with a marker on its face that always points at Earth; 1959 far-side photo   push
│   ├── The wobble    tiltDial on Earth: axis 23.4°, wobbling ±1°; the Moon as a hand steadying a spinning top   zoom-through
│   ├── No steady hand the axis swings wildly (tens of degrees) over a "millions of years" counter; seasons flip   push
│   ├── Longer days   a clock face whose day shrinks back to 22 h (400 Myr ago); fingernail vs 4 cm/year ruler   push
│   ├── Asteroids     Moon's craters close-up (no wind/rain); rocks miss/hit Earth, a tiny fraction hit the Moon   push
│   ├── Big moon      line-up of planets with their moons to scale (Mars's tiny Phobos/Deimos; none for Venus)   push
│   ├── Footprints    Apollo bootprint in grey dust; the flag; a laser beam bouncing off a mirror back to Earth   push
│   ├── Origin        Theia (Mars-sized) hits young Earth; debris ring forms the Moon                       riser→hit
│   ├── Stepping stone Moon base domes near the south pole, ice glinting in dark craters                    push
│   ├── Last eclipse  the Moon shrinking in the sky over time until it can't cover the Sun                   push
│   ├── Could it?     the Moon drifting very slowly; "12 people" — 12 tiny round helmets pop                 push
│   └── Ending        night beach, dashed circle in the sky; werewolf silhouette shrugs; Biscuit howls at nothing   iris
│
├── SOUND
│   ├── beds: night beach = waves + crickets; space = low hum; underwater = muffled bubbles; Arctic = wind + ice creaks
│   ├── the vanish: soft pop + reversed shimmer; Biscuit's howl (synth: rising sine + vibrato)
│   └── riser→hit on: the vanish, the wobble swinging wildly, Theia's impact
│
└── CHECKS before render
    ├── Moon size/distance to scale where shown together; same face toward Earth; phases lit from the Sun side
    ├── tides: two bulges (near and far side); solar tide ≈ 46% of lunar → total about a third
    ├── tilt 23.4° (range 22.1–24.5° today); day ≈ 22 h 400 Myr ago; recession 3.8 cm/yr; 12 moonwalkers
    └── no boxes, no outlines, captions clear of art, every scene layered
```
