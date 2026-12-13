# Z1LLxGMD alerts: setup (StreamElements)

8 alerts, each with one of your icons and its own sound:

| Alert | Icon (what it does) | Video | Sound | Text to type in StreamElements |
|---|---|---|---|---|
| Follower | Cube (jumps in) | `videos/alert_follow.webm` | `sounds/follow.mp3` | `{name}` |
| Subscriber | Ship (flies in) | `videos/alert_sub.webm` | `sounds/sub.mp3` | `{name} just subscribed!` |
| Resub | Robot (big jumps) | `videos/alert_resub.webm` | `sounds/resub.mp3` | `{name} resubbed for {amount} months!` |
| Gifted sub | UFO (flaps in) | `videos/alert_giftsub.webm` | `sounds/giftsub.mp3` | `{sender} gifted {name} a sub!` |
| Gift bomb (community gifts) | Spider (teleports) | `videos/alert_giftbomb.webm` | `sounds/giftbomb.mp3` | `{sender} gifted {amount} subs!` |
| Bits | Ball (rolls, flips gravity) | `videos/alert_cheer.webm` | `sounds/cheer.mp3` | `{name} cheered {amount} bits!` |
| Tip | Swing (floats, flips) | `videos/alert_tip.webm` | `sounds/tip.mp3` | `{name} tipped {amount}!` |
| Raid | Wave + all your icons | `videos/alert_raid.webm` | `sounds/raid.mp3` | `{name} is raiding with {amount} Goons!` |

## Steps

1. streamelements.com → **Streaming tools → Overlays** → open your overlay (or **New overlay**, 1920×1080).
2. **+ → Alerts → AlertBox** (skip if you already have one).
3. For each alert type in the left list:
   - **Image/Video** → upload the video from the table.
   - **Sound** → upload the sound from the table. Volume about 40%.
   - **Layout:** "Image above text". **Duration:** 5 seconds (6 for raid).
   - **Text:** from the table. **Font:** Lilita One, size 52, white, with text shadow.
   - **Highlight colour** (the `{name}` part): `#3FD8F7` (cyan) or `#F6A9F4` (pink).
   - Subscriber: turn on the separate **Resub** and **Gift** variations to use those videos.
4. **Save**. If the overlay is new, copy its URL and add it to OBS as a **Browser source** (1920×1080) on top of your other sources.
5. Press **Emulate** in StreamElements to test each one.

Subs, gifts and bits only happen after you're a Twitch Affiliate, but set them up now so they're ready.
