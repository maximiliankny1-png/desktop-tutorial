# Dead City (7 parts, 2–3 min each)

Picks up seconds after the cave series finale ("You don't know what's down there now, do you?"). Mitts, Biscuit and Theo have to cross a city full of **the Pale**: zombie-like people who crawled up out of the deep caves after the bomb. Goal: **Mrs. Okafor's basement**, 3.1 km across town, before dark.

**Rules of the Pale** (keep consistent): they see badly but **hear everything**; slow and shuffling in daylight, **faster in the dark**; they stand still in groups "like they're asleep" until a noise wakes them. Theo knew about them all along (ties to his Part 8 whisper "They're not ready yet").

**On screen:** "PART N/7" tag, the clock widget counting **DARK IN** (Part 1: 00:59:00 → 00:20:00 when they cross the road, ~00:12 at the end), the yellow MITTS TIP box, the vote card. A **map** shot made with `/map-route` (`source/part1/map/`, recoloured grey/overgrown, destination "Mrs. Okafor's basement", 3.1 km / 38 min). Reuse it to show progress in later parts.

## Plan
| # | Title | What happens | Cliffhanger / vote | Mitts tip |
|---|---|---|---|---|
| **1** | **The Streets** | Hill above the city; the Pale; Theo knew; less than an hour of light; Mrs. Okafor's basement (map); Biscuit's tag jingles, a Pale turns; mitten wrapped round the tag; a road full of still Pale; Mitts flat behind a car, grey feet next to his face. | Theo leans on a car: **the alarm goes off**, every Pale turns and runs. **RUN or HIDE** | Wrap or tape anything that rattles. |
| 2 | The Pharmacy | (per vote) into a looted pharmacy; Theo cut his hand; supplies; something is behind the counter. | **FIGHT or SNEAK** | Clean a cut before you cover it. |
| 3 | The Bridge | Grey River bridge half collapsed (map shows the detour); they have to cross over the gap. | **JUMP or CLIMB** | Test every step on rotten structures. |
| 4 | The Signal | A radio crackles: other survivors, a calm voice offering shelter. Theo says it's a trap. | **ANSWER or IGNORE** | Don't broadcast your position. |
| 5 | Nightfall | Dark falls: the Pale are fast now. Theo's secret: he led people into the caves. | **TRUST or LEAVE** Theo | Night moves: slow, low, no light. |
| 6 | The Basement | Mrs. Okafor's house; boarded up; she's alive, and doesn't open for strangers (Theo). | **BEG or BREAK IN** | Knock codes / signals. |
| 7 | Dawn | Horde at the door; final stand; daylight; THE END (sets up the next series). | — | Barricade inward-opening doors. |

## Part 1 caption
```
They Escaped the Cave… Into a City Full of Zombies 😨 | Part 1/7 | RUN or HIDE? comment below 👇
#fyp #stories
```

## Scale rules (fixed 4 Nov after user feedback)
A person `s` px tall → car scale `s*CAR_K` (.004, roof ≈ 0.8 s), Biscuit `s*DOG_K` (.42), the Pale = same `s` as people, doors ~1.15 s, lampposts ~3 s. On the street, use `ROAD(y)` (person size for ground line y) for everyone and every car, so further back means smaller. Slopes: rotate by the slope angle and sit the figure ON the surface (`slopeY(x)`). Check stills for floating, oversize or toy-sized things before every render.

## Part 2 "The Pharmacy" (5 Nov, ~2:13, RUN won)
Recap stamp YOU VOTED: RUN → they sprint, Mitts drags Theo → Biscuit cuts into an alley → Theo slips on glass, hand bleeding → dead end... no, a door with a green cross → old pharmacy, door slammed → shadows race past the window, one Pale presses its face to the glass, sniffs, leaves → Theo's cut cleaned with Mitts's last water + a sealed first aid kit (MITTS TIP) → progress map from the Pharmacy: 1.5 km / 18 min left → Biscuit growls at the counter: breathing, tap tap tap, a pale hand, the old pharmacist (white coat, name badge) rises and turns its head. Vote: **FIGHT or SNEAK**. Clock DARK IN 00:13:00 → ~00:03:00.
New locations in `engine/interiors.js`: `alleySide()`, `alleyDeep()` (+`ALLEY(y)` scale), `pharmacyDoor()`, `pharmacyIn()` (floor `PH_F`), `shelfUnit()`, `counterFront()` (waist height .45 s), `windowRush()`, `firstAidKit()`, `waterBottle()`, `paleHand()`, `PHARMACIST` look, `SIT` pose.
```
Something Is Breathing Behind the Pharmacy Counter 😨 | Part 2/7 | FIGHT or SNEAK? comment below 👇
#fyp #stories
```

## Build
`source/` holds the new engine (adapted from the `/stick-figure` skill): `engine/lib.js` (skill helpers), `engine/city.js` (sky, ruined skyline, fog, street, wrecked cars, rain, crowds, shelves), `engine/cast.js` (side-profile cartoon rig: `person({kind:'mitts'|'theo'|'pale'|'okafor'})`, `biscuit()`, `walkPose()`, `crouchPose()`), `engine/main.js` (whip transitions, word-timed captions, Theo's lines in pale italic quotes, part tag, DARK IN clock, tip box, grade). `zaudio.py` voices the script with **Chatterbox** cloned from `voices/narrator_ref.wav` and `voices/theo_ref.wav` (the old Kokoro `am_michael`/`bm_lewis`; `DC_VOICE=kokoro` for the old engine; whole sentences), times every word with faster-whisper and writes `timeline.js`.

Per part: `partN/build_audio.py` (SCENES + sound), `partN/shots.js` (`scene(id, [[lineIndex, draw], ...])`), `partN/index.html`. Build: `python3 partN/build_audio.py`, check `node ../render.js stills 1,2,3` from the part folder, then `bash source/make.sh partN out.mp4` (4 workers, loudnorm -14). Part 1 = 152 s, ~13 min to render on 4 cores.
