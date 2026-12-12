# Z1LLxGMD overlays: setup

Unzip the folder somewhere it will stay (e.g. `Documents/Z1LLxGMD-overlays`). Don't move it afterwards, or OBS loses the files.

## 1. Add an overlay in OBS (same steps for every piece)

1. In a scene: **Sources → + → Browser**, give it a name.
2. Leave **Local file unticked**. In the **URL** box paste `http://absolute/` + your folder path + the file and settings from the table, e.g.
   `http://absolute/C:/Users/YOU/Documents/Z1LLxGMD-overlays/progress.html?level=Quantum Processing&best=66&att=1500`
   (Replace `C:/Users/YOU/Documents/Z1LLxGMD-overlays` with where you unzipped it. Use `/`, not `\`.)
3. Set **Width / Height** (in the table below).
4. Untick "Shutdown source when not visible". Tick "Refresh browser when scene becomes active".

| Piece | File + settings | Size |
|---|---|---|
| Starting soon (5 min countdown) | `screen.html?mode=start&min=5&t=Quantum Processing grind` | 1920×1080 |
| Be right back | `screen.html?mode=brb` | 1920×1080 |
| Ending | `screen.html?mode=end` | 1920×1080 |
| Your facecam frame | `frame.html?name=Z1LL&c=cyan` | same size as the cam |
| Swayy's cam frame | `frame.html?name=SWAYY&c=purple` | same size as his cam |
| Handcam frame | `frame.html?name=HANDCAM&c=cyan` | same size as the cam |
| Chat frame | `frame.html?name=CHAT&c=purple&tag=top` | same size as the chat |
| Bottom bar | `bar.html` (own messages: see below) | 1920×90 |
| Level progress | `progress.html?level=Quantum Processing&best=66&att=1500` | 760×130 |

- Put each **frame** above its camera in the source list, at the same position and size.
- **New best?** Change `best=` (and `att=`) in the progress URL. The bar animates to the new %.
- Own bar messages: `bar.html?m=First message|Second message|Third message` (split by `|`, each shows 8 s).
- Swayy's cam frame only when he has his cam on. Use `name=none` for a frame with no label.

**Scenes to make:** Starting, Gameplay (game + frames + bar + progress), BRB, Ending. The starting screen should run 3-5 minutes before you go to Gameplay.

## 2. Alerts (StreamElements)

1. streamelements.com → **Streaming tools → Overlays → New overlay** (1920×1080) → **+ → Alerts → AlertBox**.
2. For each alert (Follower, Subscriber, Cheer, Tip, Raid):
   - **Image/Video:** upload the matching `alerts/alert_*.webm` (follow, sub, cheer, tip, raid).
   - **Sound:** upload the matching `sounds/*.mp3`. Volume about 40%.
   - **Layout:** "Image above text". Duration **4 s**.
   - **Text:** `{name}` (follow), `{name} subscribed!`, `{name} cheered {amount} bits!`, `{name} tipped {amount}!`, `{name} is raiding with {amount} Goons!`
   - **Font:** Lilita One, size 56, white. Text shadow/outline on.
   - **Highlight color:** follow `#3FE0FF`, sub `#B57BFF`, raid `#FFD43B`.
3. Save, copy the overlay's URL, and add it to OBS as a **Browser source** (1920×1080, not Local file) at the top of your Gameplay scene.
4. Click **Emulate** in StreamElements to test each alert.

Subs, bits and tips only appear once you're a Twitch Affiliate. Set them up now anyway.

## 3. Are you a Twitch Affiliate yet?

- **Check:** go to **dashboard.twitch.tv** → **Insights → Achievements** → **"Path to Affiliate"**. It shows the 4 goals and your progress:
  - 50 followers
  - 500 minutes streamed (in the last 30 days)
  - 7 different stream days (in the last 30 days)
  - Average 3 viewers (in the last 30 days)
- **When you hit all 4:** Twitch sends an invite (email + a notification in the dashboard). Then you finish signing up in **Settings → Affiliate** (agreement, tax and payout info). Because you're under 18, a parent may need to help with the payout part.
- **You're an Affiliate** when "Settings → Affiliate" exists in your dashboard and viewers see a **Subscribe** button on your channel.
