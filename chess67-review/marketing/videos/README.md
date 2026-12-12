# Videos

One folder per video, named `NN_format_short-name` in posting order, e.g. `01_workbench_intro`, `02_who-plays_nd4`. Format names match [PLAN.md](../PLAN.md): `who-plays`, `ladder`, `your-game`, `lesson`, `zero-to-one`, `workbench`, `table`, `reply`.

Inside each folder:

| File | What |
|---|---|
| `script.md` | The script with the [brackets] filled in from the real recording |
| `caption.txt` | The two-line posting caption |
| `raw/` | Screen recordings, phone footage, voice takes (not in git) |
| `final.mp4` | The export that gets posted, 1080x1920, no watermark (not in git) |

Video files stay on your PC (`.gitignore` here keeps them out of git). Text goes in git so the next chat can read it.

After posting, add a row to [TRACKER.md](TRACKER.md). Fill the numbers in 7 days later, once views have settled.

To turn the recordings into `final.mp4`, see [tools/README.md](../tools/README.md): drop the files in `raw/`, then `python tools/cut.py build videos/<folder>`.
