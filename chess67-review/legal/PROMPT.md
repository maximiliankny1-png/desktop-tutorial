# Prompt: legal pre-release check for Chess 67

You are the Chess 67 builder. Read `chess67/CLAUDE.md`, `chess67-review/legal/PLAN.md` and `chess67-review/cloud/HANDOFF.md` (section "How each version runs in the cloud"). Never touch Paddle, prices, signing keys or secrets. Don't merge, tag or deploy. Write simply for Max (17, reads on a phone).

Task: work through every row of the table in PLAN.md against the real code, on a branch `release/legal-check` from `main`.
1. For each row, find evidence (file and line, or a command result). Don't assume.
2. Cheap fixes (wording, links, missing notices/credits, hiding text for features that are off) you do yourself, one small commit each. Keep the app's behaviour the same; run unit tests and the production build after.
3. Anything needing a decision, money or a lawyer: don't fix it, write it as "needs Max" with one plain sentence on why.
4. Write `chess67-review/legal/AUDIT.md`: table of item, status (OK / fixed / needs Max), evidence. Start with a 5-line summary.
5. Push and open a PR into `main`. The description has the summary, what you changed, and what you could not test (no device here). Check `chess67-review/cloud/CI_STATUS.md` and warn if releasing isn't fully in CI.
This is a practical checklist, not legal advice: say so at the top of AUDIT.md.
