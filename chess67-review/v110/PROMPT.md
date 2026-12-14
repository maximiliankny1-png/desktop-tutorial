Chess 67 v1.10.0: softer sounds and the Meridian fix (the exam translations are v1.10.1, later). Run git pull first. Work without asking, few turns, short output. Use Sonnet to save usage.

PART B: SOFTER SOUNDS
- Replace three move-sound sets with sets that sound much closer to the default `4_soft_felt` (quiet, soft, felt-bottomed wooden pieces): remove `7_marble`, `12_hand_drum` and `13_droplet`.
- New sets: 3 soft variations, each still recognisably different, e.g. felt pieces on a wooden board (a touch brighter), felt pieces on a cloth/roll-up board (more muffled), heavy weighted felt pieces (deeper, still soft). Real CC0 recordings from Freesound preferred (credit in `public/sounds/LICENSE.md`); otherwise ours. Each set: move1-3, capture, check, castle (end/start as the others), levelled to the same loudness as the existing sets.
- Players who had one of the removed sets move to `4_soft_felt` (locally and in synced settings). Update the picker in Settings > Sound with samples.

PART D: MERIDIAN BLACK PIECES
- In the Meridian set (`public/pieces/meridian/`, recoloured by `design/pieces/meridian/recolour.mjs`), every black piece except the queen shows a pale glossy layer on top (a highlight/shine shape that the recolour left light). Make all black pieces look like the black queen: dark body, the same subtle shading, no pale overlay. Fix it in the recolour script (so a re-run stays fixed), regenerate, and compare all 12 pieces side by side on light and dark squares at 32 px and 64 px. White pieces stay as they are. CC0, so editing is fine; keep the credit.

PART C: QA, RELEASE
- Tests green; listen-check by comparing RMS/peak to `4_soft_felt` and list the numbers.
- Bump to 1.10.0 (Android versionCode +1), release all five downloads, deploy, install on the user's PC, short summary.
