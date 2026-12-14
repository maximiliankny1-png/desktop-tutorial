#!/usr/bin/env bash
# One-time setup on a fresh machine/cloud session. Safe to re-run.
# ffmpeg + Playwright Chromium are preinstalled in Claude cloud sessions (don't run "playwright install" there).
set -e
cd "$(dirname "$0")"
pip install -q faster-whisper gdown yt-dlp soundfile numpy scipy pillow 2>&1 | tail -1 || true
if ! command -v tesseract >/dev/null; then (apt-get update -qq && apt-get install -y -qq tesseract-ocr >/dev/null) || echo "tesseract not installed: OCR of the % counter (moments.py --ocr) will not work"; fi
command -v ffmpeg >/dev/null || { echo "ffmpeg missing: install it"; exit 1; }
node -e "require('playwright')" 2>/dev/null || echo "WARNING: Playwright not found: thumbnail.py needs it (npm i -g playwright && npx playwright install chromium)"
python3 make_sfx.py
python3 -c "import faster_whisper; print('faster-whisper', faster_whisper.__version__)"
echo "setup OK. Work folder: ${Z1LL_WORK:-$HOME/z1ll-work}"
