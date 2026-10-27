---
name: lean-context
description: Token-frugal working mode for any task - coding, debugging, logs, codebase questions, and also videos, animations, slide decks, and web/trend research. Keeps the context small (project mind-map instead of searching, trimmed output, fewer turns, spec-driven media, one contact sheet for visual QA) without lowering quality.
---
# Lean context
Tool output stays in context and is re-sent every turn. Same result, fewest tokens. `S=.claude/skills/lean-context/scripts` (else `~/.claude/skills/lean-context/scripts`).

**Map, don't search** (multi-file work, overviews, resuming):
- `python3 $S/mindmap.py show` = whole project in ~1 line/file: symbols@line (numbered series collapsed), imports, log error lines. Incremental; cheap to re-run.
- `python3 $S/mindmap.py query NAME [--src]` = def file:line, signature, callers, callees; `--src` prints the body too (locate+read in 1 call).
- `python3 $S/mindmap.py note "fact/decision" [file:line]` after key findings; notes head the map, survive compaction and new sessions.
- Single known symbol? `query` or one Grep is enough - skip `show`.

**Read narrowly**: never Read >200 lines to find something; Read with offset/limit around a hit. No `cat`/`ls -R`/unfiltered find.
**Trim output**: `grep -m5`, `tail -n 30`, `sed -n A,Bp`, `-q`/`--silent`, `pytest -q --tb=short -x`, `git --no-pager log --oneline -n10`, `git diff --stat`, jq. Long logs -> file, then grep.
**Fewer turns**: chain shell steps with `&&`; parallel independent calls; no re-Read after Edit; no TodoWrite under ~5 steps.
**Small edits**: smallest unique old_string; never Write a whole existing file for a local change.
**Delegate** broad noisy sweeps to an Explore subagent; never for 1-3 lookups.
**Reply tersely**: result first, file:line, no preamble/recap/pasted diffs.

**Media** (video, animation, slides, images): read `ref/media.md` first. Core: write a ~20-line JSON spec -> `motion.py` -> mp4/html/pptx; QA with ONE `frames.py` contact sheet, never per-frame screenshots.
**Web/trends/research**: read `ref/research.md`. Core: `python3 $S/trends.py hn,gtrends -n 10` (1 line/item); WebFetch with a narrow prompt, never curl raw HTML.

Guardrails: widen a view if ambiguous; read the whole function before editing; still run tests and look at rendered output once.
