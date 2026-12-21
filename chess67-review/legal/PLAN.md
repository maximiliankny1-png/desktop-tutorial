# Chess 67: "don't get sued" check before release

Source: Instagram reel by @pierredelcourr ("Make sure not to get sued for these", app / UI-UX / agency). Only the caption could be read, not the video, so this list covers the usual app-legal risks. If the reel names others, add them to the table. This is a checklist, not legal advice.

## Already covered (verified in the repo, 21 Dec)
- Licences of everything shipped: `chess67/LICENSES.md` (12 non-commercial piece sets removed in 1.9.0; Stockfish/Maia/chessground GPLv3 with source linked; Kevin MacLeod CC BY credit; lichess CC0 data).
- Privacy policy (GDPR, controller named, account deletion in app, no ads/tracking), Terms (age 14+, Plus price, Paddle/Google Play), legal notice.

## To check / fix before release (in this order)
| # | Risk | Check | Fix if needed |
|---|---|---|---|
| 1 | Privacy policy matches the code | Every data the app/Supabase really stores or sends (see `src/`, `supabase/migrations`) is listed. No analytics/ads scripts load. Lichess token handling is described. | Update `public/privacy` + the in-app text |
| 2 | Ads | `ADS_LIVE` is off, no AdSense script loads, no consent banner needed yet. If ever turned on: EU consent banner first, privacy page updated | Keep off for this release |
| 3 | Paid Plus (Paddle off) | No price, buy button or "subscribe" text visible while Plus is off; terms don't promise things that are off. Refund and 14-day EU withdrawal wording ready for when it goes on | Hide or reword |
| 4 | Open-source duties (GPL) | Source link in Settings > About works; GPL licence texts and notices ship with each build (desktop, APK, web); `public/*/LICENSE.md` are in the build | Add missing notices |
| 5 | Credits | Lichess, Kevin MacLeod (exact wording), flags, fonts, piece sets with CC BY / BY-SA credits in About | Add missing credits |
| 6 | Trademarks and names | No chess.com / lichess logos; "Chess 67", Sev, Coach Ellis not copied from others; no "FIDE"/"Chessable" wording implying endorsement | Reword; search EUIPO for "Chess 67" |
| 7 | Third-party content | YouTube videos only embedded (YouTube API terms, no download). Opening names CC0. Course texts are ours (no copied book/course text) | Remove anything copied |
| 8 | Kids / age | Terms say 14+; sign-up asks for it; no chat with strangers or photo uploads (avatars only). Report/block works | Add age confirm at sign-up |
| 9 | User data rights | Account deletion really erases data (profile, games, friends, reports); data export or "ask by email" path stated | Fix the delete function / wording |
| 10 | Stores and updater | Android APK from the website: Terms/privacy linked in app; updater only downloads signed builds from our repo | Add links |
| 11 | Secrets and keys | No keys, tokens, `.env` values in repo or build output (git grep + built bundle) | Rotate and remove |
| 12 | Accessibility (EU) | Basic checks: contrast, keyboard use, text size, labels on buttons | Fix cheap ones, list the rest |
| 13 | Legal notice (Impressum) | Name, address, email present and the same in every place | Fix |
| 14 | Translations of legal pages | Privacy/terms exist in the app languages or say the English version counts | Add the sentence |

## Order of work
1. Run the audit (PROMPT.md) on a branch `release/legal-check`. Output: `chess67-review/legal/AUDIT.md` (table: item, status OK / fixed / needs Max, evidence).
2. It fixes the cheap items itself in small commits (text, links, notices). It does NOT touch Paddle, prices, keys or secrets.
3. Opens a PR into `main`, no merge. A reviewer run checks it and posts "Verdict: good / good with notes / don't merge".
4. Max merges. Items marked "needs Max" (trademark search, a real lawyer for Plus and ads) wait until before Plus or ads go on.

Release fit: this PR should merge BEFORE the next version PR (1.10.4 / 1.10.5) so the next release ships with the fixes. Don't schedule it without Max's yes.
