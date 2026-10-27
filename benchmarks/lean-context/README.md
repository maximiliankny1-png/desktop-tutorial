# lean-context benchmark

Compares headless `claude -p` runs (Opus, 3 reps per cell) on a generated
fixture project, with and without the `lean-context` skill (`/lean-context <task>`).
Every run is checked automatically for correctness (`tasks.py`).

Run: `SKILL_SRC=../../.claude/skills/lean-context MODEL=opus python3 run.py <task> <base|skill> <rep>`,
then `python3 summarize.py`.

- **final context**: tokens in the last API call (system prompt + everything accumulated)
- **context growth\***: final context minus the first call, i.e. what the task itself added
- **cumulative input**: sum of input tokens across all API calls (what you pay for / what drives auto-compaction)

| task | mode | pass | API calls | final context | context growth* | cumulative input | output | cost $ |
|---|---|---|---|---|---|---|---|---|
| lookup | base | 3/3 | 2.0 | 36,360 | 370 | 72,349 | 457 | 0.107 |
| lookup | skill | 3/3 | 2.0 (+0%) | 37,814 (+4%) | 430 (+16%) | 75,198 (+4%) | 368 (-20%) | 0.117 (+9%) |
| logs | base | 3/3 | 4.3 | 38,313 | 2,318 | 161,725 | 1,349 | 0.158 |
| logs | skill | 3/3 | 2.0 (-54%) | 38,503 (+0%) | 1,104 (-52%) | 75,903 (-53%) | 335 (-75%) | 0.122 (-23%) |
| bugfix | base | 3/3 | 4.0 | 53,422 | 17,414 | 179,366 | 899 | 0.271 |
| bugfix | skill | 3/3 | 4.0 (+0%) | 39,260 (-27%) | 1,833 (-89%) | 153,920 (-14%) | 687 (-24%) | 0.151 (-44%) |
| overview | base | 3/3 | 5.7 | 41,160 | 5,177 | 218,633 | 1,461 | 0.194 |
| overview | skill | 3/3 | 4.0 (-29%) | 42,801 (+4%) | 5,424 (+5%) | 159,573 (-27%) | 978 (-33%) | 0.185 (-5%) |
| feature | base | 3/3 | 6.7 | 39,440 | 3,416 | 251,839 | 1,885 | 0.196 |
| feature | skill | 3/3 | 6.7 (+0%) | 39,667 (+1%) | 2,217 (-35%) | 257,417 (+2%) | 1,567 (-17%) | 0.192 (-2%) |

**Overall** pass 15/15 -> 15/15; cumulative_in -18%, final_ctx -5%, api_calls -18%, output -35%, cost -17%
