---
name: lean-context
description: Token-frugal working mode. Use for any coding, debugging, log-analysis or codebase question to keep the context window small - targeted search instead of whole-file reads, trimmed command output, fewer turns, terse replies - without lowering answer quality.
---

# Lean context

Every byte a tool returns stays in context and is re-sent on every later turn.
Goal: same result, fewest tokens in. Apply all rules below silently.

## 1. Locate before you read
- Never Read a whole file >200 lines to find something. Grep first
  (`-n`, specific pattern, `glob`/`type` filter), then Read with `offset`/`limit`
  around the hit (~40-80 lines).
- Unknown file? Get its shape cheaply:
  `python3 .claude/skills/lean-context/scripts/outline.py FILE...`
  (line count + def/class/function lines with numbers). Then read only the part you need.
- Codebase overview: `git ls-files | head -100` or Glob with a pattern - never
  `ls -R`, `find /`, or unfiltered `tree`.
- Grep output: default to `files_with_matches`; use `content` with `head_limit`
  (e.g. 20) when you need lines.

## 2. Trim every command's output
- Logs/big text: `grep -n -m5 -E 'ERROR|Traceback' f`, `grep -c`, `tail -n 30`,
  `sed -n 'A,Bp'` - never `cat` a large file.
- Tests: quiet + short tracebacks, and run only what matters first:
  `pytest -q --tb=short -x path::test`, `python -m unittest -q mod.Test.test_x`,
  `npm test --silent`, `go test ./pkg -run X`. Pipe long runs through `| tail -n 40`.
- Builds/installs: `-q`/`--silent`, or `> /tmp/out.log 2>&1; tail -n 20 /tmp/out.log`.
- git: `git --no-pager log --oneline -n 10`, `git diff --stat` before full diff,
  `git status -s`.
- JSON/CSV: `jq` / `head -n 5` / `cut`, not the whole document.

## 3. Fewer turns
- Each turn re-sends the whole context, so batch: chain related shell commands with
  `&&`/`;` in one Bash call, and issue independent tool calls in parallel.
- Don't re-read a file after Edit/Write to "verify" - the tool errors if it failed.
  Verify by running the test/command instead.
- Don't Read a file you already have in context unless it changed.
- Skip TodoWrite/plan tools for tasks under ~5 steps.

## 4. Small edits
- Edit with the smallest unique `old_string`; never rewrite a whole existing file
  with Write for a local change.
- Use `replace_all` or one `sed -i` for mechanical renames instead of many Edits.

## 5. Delegate wide, noisy exploration
- If answering needs sweeping many files whose contents you won't need later,
  hand it to a subagent (Explore) and keep only its summary. Do not delegate
  small lookups - a subagent costs more than 2-3 greps.

## 6. Terse replies
- No preamble, no restating the task, no narrating each step.
- Final answer: result first, then only what the user needs (file:line, the fix,
  the number). Don't paste code the user can see in the diff.

## Guardrails (don't trade correctness for tokens)
- If a trimmed view is ambiguous, widen it (more lines, next match) - don't guess.
- Always read enough surrounding code to edit safely (whole function, not one line).
- Still run the relevant tests after a change.
