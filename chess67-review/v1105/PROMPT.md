Chess 67 v1.10.5: bug fixes and small additions. Run git pull first. Work without asking, few turns, short output.

Collect the list first, then fix:
1. Everything marked "open" or "follow-up" in `chess67-review/v1103/REVIEW.md` and `chess67-review/v1104/REVIEW.md` (the cloud reviewer writes those) and in `chess67-review/SESSION_HANDOFF.md`.
2. Anything the user added to `chess67-review/v1105/USER_NOTES.md` (they may add notes from their phone while travelling).
3. Known small items:
   - the "Update failed" screen and the website Reload popup were never tested: test them (fake an old version in a test build);
   - Letter piece set: white pieces hard to see on light squares; add a thin dark outline to the white pieces if that fits the set's licence (it's allowed to modify), otherwise leave it;
   - check the account switch in the desktop/web app (sign out, sign in with a second account, back again): settings must not carry over.
4. Small additions only if the user listed them in USER_NOTES.md. Nothing big without the user.

Rules: one fix per commit; unit tests for each fix; run the full test suite and the production build. Don't change ratings, payments, the database schema or the update system unless a listed bug needs it.

Release: bump to 1.10.5 (Android versionCode +1), add `chess67-review/v1105/RELEASE_NOTES.md` (3-5 short lines), and open a pull request (the merge releases it via GitHub Actions). Short summary in the PR description: what was fixed, what wasn't and why.
