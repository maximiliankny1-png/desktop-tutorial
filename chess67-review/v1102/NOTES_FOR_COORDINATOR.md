# v1.10.2: macOS is postponed to a later version (user's decision, 15 Dec)

**Released:** Windows, Linux (.AppImage + .deb), Android, website. **Not released:** macOS 1.10.2.

**Why:** GitHub had no macOS runner ("The job was not acquired by Runner of type hosted even after multiple attempts",
run 49427198789). Not a code error, but the macOS build with updater files has therefore **never run**.

**What Mac users get now:** the website still offers the 1.10.1 .dmg. No update popup in the Mac app (1.10.1 has no updater).

**To do in the next version:**
1. Check the `macos` job of `chess67-build` succeeds and uploads `.dmg`, `.app.tar.gz` and `.app.tar.gz.sig`.
2. Run `npm run deploy` without `--allow-missing`; check `latest.json` has `darwin-aarch64` and `darwin-x86_64`.
3. Mac users then need one manual download; in-app updates work from that version on. The updater is untested on a Mac.

## Tested on 15 Dec
Windows and Android emulator: a test build reporting 1.10.1 (with the updater) updated itself to the released 1.10.2; settings kept, Windows login kept. Android login was not tested with an account. Not tested: Linux, macOS, the website Reload against a real older tab, the failure screen.
