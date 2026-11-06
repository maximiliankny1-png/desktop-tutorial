---
name: lean-context
description: Token-frugal working mode for any task - coding, debugging, logs, codebase questions, and also videos, animations, slide decks, and web/trend research. Fewest turns and smallest tool output (project mind-map, one-call test diagnosis, spec-driven media, one contact sheet for visual QA) without lowering quality.
---
# Lean context
Every turn re-sends the whole context (~35k+ tokens), so **turns are the main cost**, then tool output. Plan the fewest calls; batch the rest.
`S=.claude/skills/lean-context/scripts` (or `~/.claude/skills/lean-context/scripts`).

## Fast paths (calls to answer)
- **Failing tests / errors (3):** `python3 $S/failctx.py "<test cmd>"` = failures + failing lines + source of the project functions they call. Then ONE message with the Edit **and** the re-run Bash (they run in order). Then answer.
- **Where/what is X (1-2):** Grep `output_mode:content`, or `python3 $S/mindmap.py query X --src` (def + body + callers). If the result shows the answer, answer - don't Read to confirm.
- **Who uses X / impact (2):** `python3 $S/mindmap.py query X --tree` = full transitive caller tree.
- **Overview / multi-file / resuming (2):** `python3 $S/mindmap.py show` = whole project, ~1 line per file (symbols@line, imports, log errors) plus session notes. Save key findings: `mindmap.py note "fact" file:line`.
- **Logs (2):** `grep -n -m3 -B2 -A8 -E 'ERROR|FATAL|Traceback' f` - match and context in one call.
- **Feature edit (3-4):** locate with query/Grep → Edit(s) + verify command in one message → answer.

## Always
- Read narrowly: offset/limit around a hit; never whole files >200 lines; no `cat`/`ls -R`/unfiltered find.
- Trim output: `-q`, `--tb=short`, `| tail -n 30`, `grep -m`, `git --no-pager log --oneline -n10`, `git diff --stat`, jq.
- Chain shell steps with `&&`; issue independent calls in parallel; never re-Read after Edit; no TodoWrite under ~5 steps.
- Smallest unique Edit old_string; never Write a whole existing file for a local change.
- Hand broad, noisy sweeps to an Explore subagent; never for 1-3 lookups.
- Reply tersely: result first, file:line, no preamble, recap or pasted diffs.

## Media: video / animation / slides (4 calls)
1. Facts: one `python3 $S/mindmap.py show` (or one read of the brief) - not a series of greps.
2. One **foreground** Bash with `timeout: 600000` (renders take 1-5 min; never background them and poll):
   `cat > spec.json <<'J' ... J` then `python3 $S/motion.py spec.json out.mp4[,deck.pptx]`. It prints WARN lines (layout overflow) and `OUT.sheet.jpg`.
   Spec: `{"title","theme":"midnight|ocean|light|sunset|mono","scenes":[...]}`. Scenes: title{title,subtitle,kicker,logo}
   cards{title,kicker,items:[{icon,title,text,code?}]} steps{title,items:[{icon,title,text}]} stats{title,items:[[v,label]]}
   bullets{title,items} chart{title,bars:[[l,n]],stats?} code{title,code} quote{text,by} stat{value,label} image{src} cta{title,subtitle,logo,command,button,items?}
   Icons: cart tag shield zap chart code check mail clock rocket star lock globe users box terminal layers sparkles heart search settings receipt percent alert cloud calculator bag database target trend bulb.
   Keep headlines short (title <= 4 words, card/step titles <= 3, texts <= 10). `.mp4` = 1080p frame-exact video; `.pptx` = designed, editable deck (dark title slides, light content slides, native charts); `.html` = web page (`#slides` for presenter mode).
3. Read `OUT.sheet.jpg` once (all scenes, settled). 4. Answer. Re-render only for a real defect.
Use custom HTML + `node $S/render.js page.html out.mp4` only when the scene types can't express it. More in `ref/media.md`.

## Web / trends
`python3 $S/trends.py hn,gtrends,wiki -n 10 [-q term]` (1 line per item; also lobsters, devto, gnews, yt:<channel>). WebFetch with a narrow prompt; never curl raw HTML into context. See `ref/research.md`.

Guardrails: widen any view that's ambiguous; read the whole function before editing; always run the verification; look at rendered output once.
