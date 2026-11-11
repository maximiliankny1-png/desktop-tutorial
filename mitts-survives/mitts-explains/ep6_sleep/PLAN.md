# Ep6 mind map: "What happens to your body when you stop sleeping?"

Landscape 1920x1080, ep5 style (V2 kit + detail pass + `onStage()`), user's own voice. Every frame: far layer, textured surfaces,
lit characters with cast shadows, a foreground layer, `postFx`, Kurzgesagt sound layer. No boxes: round shapes only.

```
EP6 SLEEP
├── RUNNING THREADS (keep across the whole video)
│   ├── Mitts's "awake" clock: a round wall clock + a pill counter "HOURS AWAKE 0 → 264" in the corner of the bedroom shots
│   ├── Mitts gets visibly worse: eye bags grow, eyes droop, hair messier, a mug pile builds, donut box empties
│   └── Biscuit: always asleep in his round basket, snoring Zzz bubbles (the deadpan payoff "Biscuit wins")
│
├── WORLDS (3 families, alternate them)
│   ├── BEDROOM  (new) night room in round shapes: round window with moon + stars, dome lamp, round bed with
│   │           duvet folds, round rug, plant, bookshelf arcs, mug stack, warm lamp light vs cool moonlight (two light colours)
│   ├── INSIDE THE BRAIN (new) ← the "space" family for biology: deep violet-pink tissue backdrop, glowing neurons
│   │           (soma blob + branching capsule dendrites) at 3 depths, drifting molecules, foreground bokeh
│   └── OUTDOORS  beachL / meadowL for the animal + tips scenes
│
├── NEW KIT PIECES (add to r3.js + note in SKILL.md)
│   ├── brainR(x,y,r,{cut, glowRegion})  side-view brain: 2 hemispheres of rounded gyri blobs, cerebellum, brainstem;
│   │                                     regions can glow (SCN body clock, memory = hippocampus)
│   ├── neuronR(), synapseR()            soma + capsule dendrites; synapse gap with molecules crossing
│   ├── molecule shapes                  adenosine (3 round blobs, pale yellow), caffeine (similar, brown), melatonin (moon-shaped)
│   ├── hypnogram                        round-cornered stepped line built from capsules (wake / REM / N1-N3 over 8 h)
│   ├── bedroomL()                       the bedroom world with light from lamp and window
│   └── mittsR options                   eyes 'tired' (half lids + purple bags), hair 'messy', pose 'lying', 'slumped'
│
├── SCENES → PICTURE → INSTRUMENT / GAG → TRANSITION IN
│   ├── Hook        title card: "Stop Sleeping?" gradient line, a round alarm clock as hero, huge "SLEEP" 3D type   —
│   ├── Intro       bedroom, Mitts in bed with 6 coffee mugs; Biscuit asleep; bubble "Sleep is for the weak."     iris
│   ├── Why sleep   pie (round) of a life: 1/3 dark; then fruit fly + jellyfish asleep (Zzz)                       push
│   ├── Two forces  brain, SCN glows; sunrise/sunset dial; adenosine molecules filling a round jar (gauge)        zoom-through brain
│   ├── Coffee      synapse close-up: caffeine molecules plug the receptors; adenosine bounces off; "crash" wave   inset circle
│   ├── Cycles      hypnogram draws across the night; Mitts asleep; deep sleep = repair sparkles; REM = eyes dart  push
│   ├── Dreams      dream bubbles above sleeping Mitts (Biscuit chasing a donut...), fade on waking               push
│   ├── Paralysis   bedroom, blue light, Mitts frozen, shadow shape in the doorway (cute-creepy, not scary)        wipe
│   ├── Cleaning    brain cross-section: fluid channels flush glowing gunk away (blue flow lines)                  zoom-through
│   ├── Yawning     Mitts yawns, the yawn "travels" to Biscuit, then to a giraffe sticker: chain of yawns         push
│   ├── 16-24 h     counter 16→24; reaction-time gauge; a pint glass + 0.1% pill = drunk comparison             push
│   ├── Microsleep  Mitts reading; frame "blinks" black for a moment (screen dims), words missing            fade
│   ├── 36-48 h     germs (round, cute, spiky blobs) march in; hunger hormone gauges (ghrelin up, leptin down); donut box empties   push
│   ├── 72 h        hallucinations: wall pattern wobbles, lamp grows a face, shadows move; colour shifts          wipe
│   ├── The record  1964 newspaper-free: a big round "11 DAYS" medal + calendar pages flipping (round pages)       push
│   ├── Can you die rat on a wheel (round), then a gene strand (DNA capsules) with one glowing faulty piece        push
│   ├── Sleep debt  a stack of round coins = hours owed growing; heart, sugar-cube, cloud-face icons pop          push
│   ├── Animals     ocean: dolphin with half its brain glowing; frigatebird gliding asleep; elephant; bat hanging   pan (sea → sky)
│   ├── Naps        NASA-ish round pod chair (no logo), 26-min timer gauge, alertness gauge up                     push
│   ├── Teenagers   two body-clock dials side by side, the teen one rotated 2 h later; school bell at 8:00         push
│   ├── Tips        4 round icons pop in turn: sun, coffee crossed, dark-cool bedroom, phone face-down            push
│   └── Ending      bedroom morning: Mitts face-down asleep 14 h (clock spins); Biscuit wakes, stretches. "Biscuit wins."  iris
│
├── SOUND
│   ├── beds: bedroom = soft night room tone + clock tick; brain = low warm pulse; outdoors = birds / waves
│   ├── recurring: tick-tock speeds up as hours awake rise; snore loop for Biscuit; heartbeat in the 72 h scene
│   └── pops / shimmer / riser→hit on: microsleep, 72 h hallucinations, the record, fatal insomnia
│
└── CHECKS before render
    ├── facts on screen match the script (17 h ≈ small alcohol, 24 h ≈ legally drunk, 4× colds, 264 h, 2-3 weeks rats)
    ├── brain anatomy roughly right (SCN deep, above where the optic nerves cross; hippocampus inside the temporal lobe)
    └── no boxes, no outlines, captions clear of art, every scene layered
```
