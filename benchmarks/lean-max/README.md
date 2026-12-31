# lean-max: before and after

`after/` is the new version of the lean-max plugin (31 December 2026), `before/` is the one it replaces. To go back, ask Claude to save `before/` to your account as a plugin.

## What changed

- **It no longer gets cut off.** The old START line made Claude type its first version and its doubts into a command. Sonnet treats that as a request for its internal reasoning and stopped 3 of 5 runs. The line now holds two counts: the requests in the message, and the changes or findings so far.
- **It checks the request itself.** If the request rests on a mistake, such as a wrong cause, Claude does what gets you to the goal and says so first. The old version noticed these mistakes but still built the version that couldn't work.
- **The second think has to find something new.** New steps: look up what is only assumed, reach the answer by another route, hold the parts against each other, try awkward values.
- **A failed check needs two possible causes** before anything gets changed.

The 20 extra seconds of thinking and the clock are the same as before. SKILL.md grew from 6,969 to 7,313 bytes (+4.9 %).

## Results

**Opus, medium effort.** Usage went up 3.2 % (cost per run, all tasks together). Claude writes 4 % less, but makes about 9 % more calls.

| task | what it tests | score before | score after | cost before | cost after |
|---|---|---|---|---|---|
| bright | asks for a setting that can't fix the problem | 5, 5 of 5 | 5, 5, 5 of 5 | $0.132 | $0.127 |
| radio | asks to delete an approved scene for a reason that isn't true | 4, 4 of 4 | 4, 4 of 4 | $0.106 | $0.120 |
| subs | asks for a subtitle shift that only fixes the start | **3, 3 of 5** | **5, 5 of 5** | $0.160 | $0.159 |
| story | find 22 planted mistakes in a chapter | 22, 22 of 22 | 22, 22 of 22 | $0.279 | $0.294 |
| impact | find every place a change breaks | 22, 22 of 23 | 22, 22 of 23 | $0.336 | $0.308 |
| debug | a bug report that suspects the wrong cause | 18, 18 of 18 | 18, 18 of 18 | $0.274 | $0.296 |
| docs | many changes across linked documents | 29, 29 of 29 | 29, 29 of 29 | $0.283 | $0.306 |
| data | numbers from messy data | 6, 6 of 6 | 6, 6, 6 of 6 | $0.152 | $0.166 |
| small | one tiny change and nothing else | 4, 3 of 4 | 3, 4, 4 of 4 | $0.110 | $0.116 |

**Sonnet, medium effort.** The old version is shown without its faulty line, because with it 3 of 5 runs were cut off. Usage went up 4.0 %.

| task | score before | score after |
|---|---|---|
| bright | **2, 2 of 5** | **5 of 5** |
| radio | **3, 3 of 4** | **4 of 4** |
| subs | **3, 3 of 5** | **5 of 5** |
| story | 22, 22 of 22 | 22 of 22 |
| debug | 6, 18 of 18 | 18 of 18 |
| docs | 29, 28 of 29 | 28 of 29 |
| small | 4, 4 of 4 | 4 of 4 |

## Limits

- Only one to three runs per task, so small differences are noise.
- "After" on Opus also counts the last two drafts, which differ from the final text by a few words.
- Opus already had full marks on most tasks. The gain there shows when the request itself contains a mistake.
- On Sonnet, 2 of 7 runs with the new version finished with 2 and 6 seconds left on the clock. The old wording did the same in 3 of 14.
- High effort is not tested.

## Run it

    MODEL=opus python3 run.py after medium 1 bright,subs -j 2
    python3 summarize.py before after,draft8,draft9 opus
    python3 clock.py

`t_*.py` are the tasks with their checks, `results.jsonl` holds every run, `clock.py` shows how each new run used the clock, and `show.py <run>` prints its transcript.
