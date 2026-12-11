# v1.8.2 review (11 Dec 2026)

Release chess67-v1.8.2 has all five files: exe, universal dmg, AppImage, deb and the APK. The repo is public now, and every download link answers 200 without a login.

## Verified
- **Live site 1.8.2**: `/downloads.json` points at chess67-v1.8.2 and lists sizes and SHA-256 checksums.
- **Download section** (More, website only):
  - Android is recommended on a phone and Windows on a PC.
  - It has the Mac right-click note and a Details toggle with the checksums.
- **Puzzle buttons, live at 360 px**: no scroll bars (scroll size = client size on the row and on each button), and the row's centre equals the board's centre. They also look clean at 1280 in dark mode. Root cause per the builder: the `main` class picked up the page container's styles.
- **7 tabs fit at 360 px**: 49 px wide by 54 px high each, with no page overflow. (The phone shot of the download section shows the nav cut off on the left. That comes from the full-page screenshot and doesn't happen on the live site.)
- **Setup screens**: shots for every step at 360 and 1280, in light and dark, plus the offline screen. "Taken, try …" shows 3 suggestions.
- **Public-repo check**: no secret keys, keystores or service keys in git. The `.env.*` files hold only the URL and the publishable key.

## Open (small, for 1.8.3)
1. **Setup → Name**: the username input is an unstyled browser box (grey fill, thin white border, small text). Style it like the other fields in the app: rounded corners, app padding and font, and a clear ✓ / ✗ inside the field.
2. **Friends tab as a guest**: the heading says "Play online". It should say "Friends".
3. **Puzzles on desktop**: the fullscreen button sits alone under the "White to move" card, with a big empty gap below it. Put it in the card or in the button row.
4. **Tests**: `npm run test:web` was 288/295. The 7 failures were outdated "six tabs" / "Esc" checks, and the script was updated afterwards but not re-run. Run the suite once before the next release.
5. **Country picker**: the bug couldn't be reproduced. Saving now retries once and shows an error toast if it still fails. If the user still sees the bug, ask them for the toast text.
