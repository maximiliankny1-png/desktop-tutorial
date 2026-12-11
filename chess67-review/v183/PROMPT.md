Chess 67 v1.8.3: small polish from the v1.8.2 review (chess67-review/v182/REVIEW.md). Run git pull first. Work through it without stopping to ask the user. If a step needs permission or gets blocked, skip it, note why, and carry on with the rest. Work efficiently: few turns, short output.

FIXES (each needs a test or a screenshot check)
1. Setup → Name: the username input is an unstyled browser box (grey fill, thin white border, small text). Style it like the other text fields in the app: same rounded corners, padding, font size, border and focus ring, in light and dark. Show the live check inside the field on the right: ✓ (green) when free, ✗ (red) when taken or invalid, a small spinner while checking. Check the Email and Password fields on step 4 too and make them match. Screenshots at 360x740 and 1280x800, light and dark.
2. The Friends tab as a guest: the heading says "Play online". Make it "Friends", with a guest text like "Add friends, see who's online and send challenges. You need a free account for this." and the Create account / Sign in buttons. Add the strings to all 41 locales.
3. Puzzles on desktop (1280 and up): the fullscreen button sits alone under the "White to move" card with a big empty gap below. Move it into the button row under the board (Hint, Solution, Next puzzle, then a square icon button for fullscreen), keeping the row centred under the board with no scroll bars. Phone layout stays as it is. Rerun the v1.8.2 Playwright check (no scroll bars, row centre within 2 px of the board centre) at 360, 390, 768, 1280 and 1920.
4. Tests: run the full `npm run test:web` once (the 7 updated "seven tabs" / "no Esc" checks were never re-run) plus `npm test`. Everything must pass before tagging. Run it in the background if it takes long.
5. Country picker: keep the 1.8.2 retry and toast. Also log the Supabase error code and message to the console (not shown to the user), so the user can send it if it still fails. Test once on production with a fresh test account: pick a country, reload, and check that it stays. Then delete that test account.

NEW DOMAIN: playchess67.com (do this before the release, so the apps ship with it)
First check that the user has registered playchess67.com in their Cloudflare account (Cloudflare Registrar). If it isn't there, skip this whole part, say so in the summary and do the rest.
- Cloudflare Pages: add playchess67.com AND www.playchess67.com as custom domains on the chess67 Pages project. Wait until both are Active with https. www redirects to the bare domain with a 301 (a Cloudflare redirect rule).
- Old address: chess-67.pages.dev must 301 to https://playchess67.com with the same path and query (a Pages Function or `_redirects` keyed on the host; don't break `/auth/callback` links in emails already sent: they redirect with the query intact).
- Supabase production (`supabase/config.jsonc` + `supabase config push --yes`):
  - site URL https://playchess67.com;
  - redirect URLs: add https://playchess67.com/auth/callback and https://playchess67.com/**, and keep the chess-67.pages.dev ones for now so older apps still sign in;
  - the three email templates link to playchess67.com.
  - Edge functions with a CORS allow-list: add the new origin.
- Code: replace chess-67.pages.dev with playchess67.com everywhere it's the public address (115 places: the locales, legal/privacy/terms, README, `_headers`, the build workflow, the release notes text, share and invite links, the Open Graph / canonical / manifest URLs, `downloads.json`). Keep the old host only where it's needed for compatibility (the Supabase redirect list, the redirect rule).
- Android: AndroidManifest has the old host for app links. Add playchess67.com (keep the old one), and serve `/.well-known/assetlinks.json` on the new domain with the same signing cert (8878ca3b), so invite links open the app.
- Desktop (Tauri): update any allow-list, CSP or updater URL that names the old host.
- Check, live: https://playchess67.com loads 1.8.3, www and the old address redirect, sign-up sends an email whose link opens playchess67.com and signs in, password reset works, an invite link opens the right page, and the download buttons work. Use a fresh test account and delete it afterwards.
- Note in SESSION_HANDOFF: the domain renews yearly in Cloudflare (about $10) and must stay on auto-renew.

RELEASE AND INSTALL
- Version 1.8.3, versionCode +1. Sign the APK, tag chess67-v1.8.3, and let CI build the exe, dmg, AppImage, deb and APK straight to the release.
- Run `npm run deploy` and check that the live https://playchess67.com/downloads.json (or chess-67.pages.dev if the domain part was skipped) and the download buttons point at 1.8.3.
- Install the Windows build silently over the old one (NSIS /S), start it once and check that it shows 1.8.3.
- Screenshots in chess67-review/v183/shots/. Add a CHECKLIST entry and a SESSION_HANDOFF note.
- At the end, write a short summary: what's done, what was skipped and why, and what the user has to do.
