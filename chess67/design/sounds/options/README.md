# Move-sound options (2 Dec 2026)

Five sound sets for the user to choose from. Each folder holds drop-in files for `public/sounds/`: `move1-3`, `capture`, `check`, `castle`. (The `start` and `end` sounds aren't included; keep the current ones.) `check` is deliberately the same kind of sound as a move, just firmer, as the user asked. Built by `make_options.py`, which cuts single hits from the Freesound previews (download them into `fs/<id>.mp3` first).

| Folder | Character | Source (all CC0 1.0, Freesound) |
|---|---|---|
| `1_deep_thud` | deep, heavy wooden thud (the v1.2 sound) | 629181 "Chess_foley" by Amatsuuu |
| `2_crisp_tock` | short, close, mid "tock" | 733927 "Chess Pieces Move (Close)" by JJTaynos |
| `3_roomy_tock` | the same pieces, a little room sound | 733932 "Chess Pieces Move (Far)" by JJTaynos |
| `4_soft_felt` | quiet, soft (felt-bottomed pieces) | 765866 "Chess Pieces" by MattyCauldron |
| `5_bright_click` | bright, clicky | 629182 "Chess_foley_1" by Amatsuuu |

## v1.4 sets (`make_v14.py`)
Four more CC0 sets, levelled to the v1.2.1 loudness (RMS of the first 150 ms: moves -24.5 dB, capture -21.5, check/castle -22).
Sources (download the `-hq.mp3` previews into `fs/<id>.mp3` to rebuild): 849792 "Small Chess Set" by IENBA (`6_small_wood`),
569788 "Board game taps and clatter" by taure (`8_soft_plastic`),
538236 "Minimal UI pack: pops clicks ticks" by DesignDean (`9_minimal_click`). Licences checked on each Freesound page (CC0 1.0).

## v1.10.0 (`make_v110.py`)
`7_marble`, `12_hand_drum` and `13_droplet` were replaced by three felt-piece sets close to `4_soft_felt`, all from 765866 "Chess Pieces" by MattyCauldron (CC0).
