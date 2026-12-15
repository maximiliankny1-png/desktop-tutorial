# v1.10.2 review (15 Dec 2026)

**Verdict: good. macOS is still missing.**
- **Release:** Windows .exe + .sig, AppImage + .sig, .deb, APK. downloads.json and latest.json on the website are 1.10.2; latest.json has Windows + Linux signatures, endpoint = https://chess-67.pages.dev/latest.json.
- **Secrets:** updater private key not in the repo (scanned), only the public key in tauri.conf.json; GitHub secrets TAURI_SIGNING_PRIVATE_KEY (+ password) set; CI reads them from secrets.
- **Popup:** one shared UpdateModal; start + back-to-front (max once an hour), hidden during games, Later until next start, no Later below min_version. Android has REQUEST_INSTALL_PACKAGES.
- **Tested by the builder:** Windows and Android emulator updated 1.10.1-with-updater -> 1.10.2, settings and login kept.
- **Open:** macOS build never ran (no GitHub Mac runner); Mac users stay on the 1.10.1 .dmg with no popup. Untested: Linux, website Reload on a real old tab, the failure screen, Android with a signed-in account.
- **Keep safe:** the updater key in C:\Chess 67\signing\ + the backup. Losing both = installed desktop apps can never update again.
