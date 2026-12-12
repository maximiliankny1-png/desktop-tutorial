# Ads chat handoff (read first)

This chat makes the short-form ads (TikTok, YouTube Shorts, Instagram Reels) for the chess app. It does nothing on the app build itself: the app has its own chats.

## Rules (the user's)
- Never mention or compare to chess.com or any other chess company. No clickbait or fake shock. Real footage only (the real app, games, hands, desk). No AI images or avatars.
- Voice: **ElevenLabs** (Starter plan). The user makes the voice from the text on each video's page. Numbers are written as words. Turn on TikTok's "AI-generated content" label.
- Don't say the app's name in videos (it may be renamed). The end frame says "Link in bio".
- The user posts by hand. Never post, schedule or create accounts.
- **Easy workspace:** give everything straight in the chat (SendUserFile, rendered), one page per video, with dated asks and minutes per step. Repeat the how-to steps (record, voice, send, post) until the user has done them once. Short, casual replies; finished results, not options.
- The user is away **18–30 Dec 2026** with the PC off. All recording is done by Thu 17 Dec. Posting while away is optional; ask for nothing that needs the app.

## Where things are
- `WORKSPACE.html`: the user's workspace, Videos 1–6 (record/send/post dates, steps, voiceover text, captions). Re-send it with SendUserFile when the user asks what to do.
- `PLAN.md`: 8 formats, rules, how to judge results. `RESEARCH.md` + `notes/`: the research. `SCRIPTS.md`: the first scripts.
- `videos/video-N_*/`: one folder per video (script.md, caption.txt, edit.json; `raw/` and mp4s are git-ignored). `videos/TRACKER.md`: numbers after posting.
- `tools/cut.py`: the editor (recordings → 1080x1920 with word-timed captions, cards, timer). Setup and usage: `tools/README.md`. In the cloud: `pip install faster-whisper imageio-ffmpeg pillow numpy`.

## Schedule (Mon/Wed/Fri posts)
| Video | What | Record | Post |
|---|---|---|---|
| 1 | Who plays this? Italian ...Nd4 (1100/1500/1900 from Analysis → Human moves) | Sat 12 Dec | Mon 14 Dec |
| 2 | Back-rank lesson + test (FENs on its page) | Sun 13 Dec | Wed 16 Dec |
| 3 | Sev's Ladder ep 1 (Sev at 400; win +50, loss −25) | Mon 14 Dec | Fri 18 Dec (optional) |
| 4 | Who's building this (desk) | Wed 16 Dec | Mon 21 Dec (optional) |
| 5 | Who plays this? Fried Liver | Wed 16 Dec | Wed 23 Dec (optional) |
| 6 | Sev's Ladder ep 2 | Thu 17 Dec | Fri 25 Dec (optional) |

Video 1: the user asked to get it back **without a voice** so they can try ElevenLabs themselves. From Video 2 on, they may send the MP3 and get it back with captions.

## Next
Check which videos the user has already sent and been given back (ask in one line if unclear). After Video 6, write Videos 7–12 (weeks of 28 Dec onward) as new pages in WORKSPACE.html, using the tracker numbers if there are any.
