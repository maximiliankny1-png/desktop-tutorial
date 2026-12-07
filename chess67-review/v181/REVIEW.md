# v1.8.1 review (8 Dec 2026)

Release chess67-v1.8.1 has the exe and the APK, with no Linux build (the GitHub Actions artifact storage is full: 39 artifacts, ~4.6 GB).

## Verified from the screenshots
- Puzzles at 375x812: the board, then Hint / Solution / Next puzzle / fullscreen, then "White to move" with Rating 1200, all above the tab bar.
- Settings at 1280: categories on the left, a search box, Account first. The phone version is a list, then a page.
- Window mode: shots of all three modes.

## Open
1. Email confirmation is still off. The Brevo SMTP wasn't saved on the production project chess67. The user fixes this in the dashboard, then the builder turns confirmation on.
2. Clear the old Actions artifacts so CI and the Linux builds work again.
3. Nit: "Upload a picture" in Settings → Profile looks like plain text. Give it a button style.
