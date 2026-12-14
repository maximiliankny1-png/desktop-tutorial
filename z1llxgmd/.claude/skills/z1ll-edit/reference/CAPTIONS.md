# Captions and translation

## Look (render.py does this)
- Font Montserrat ExtraBold, thick black outline + shadow. Main: 72 px, 1-6 words per chunk, normal case, bottom centre (`captions.y` to move it, e.g. if the cam sits there). Shorts: 80 px, 1-3 words, ALL CAPS, active word yellow + bigger, on the gameplay row.
- **Z1LL cyan `#3FE0FF`, Swayy purple `#B57BFF`, unknown white.** Speaker comes from the audio track. With a single mixed track everything is "unknown" (white): if you can tell who speaks from context (German = Swayy almost always; English = Z1LL), you may set `"spk": {"<line id>": "swayy"}` in the EDL.
- `.srt` is written next to the final (main videos prefix lines with "Z1LL:"/"SWAYY:"). Upload it to YouTube as English subtitles.
- Censored words (inside a bleep) show as `f***`.

## Fixing transcription errors
- Read `transcript_en.txt` around every clip you use. Fix mishearings in the EDL: `"fix": {"<line id>": "corrected English text"}`.
- Common mishearings: Z1LL -> "zill, sill, zillks, zilla"; Swayy -> "sway, way, swei, weg"; level names (Quantum Processing, Cataclysm, Acropolis, Aberration, Paracosm Circles, Bloodbath, Tartarus, Slaughterhouse, Sonic Wave, Kenos); GD terms (wave, ship, ball, UFO, robot, spider, swing, orb, pad, portal, start pos, practice mode, clicks, CPS, demon, verifier, decorator, creator points). Always spell these correctly.
- Drop whisper junk lines (random "Thank you.", "Untertitel..." hallucinations in silence) with `"drop_lines": [ids]`.
- Don't caption: game sounds, TTS donation voices, background music lyrics.

## Translation rules (German -> English) - you translate, not a machine
1. **Translate meaning and energy, not words.** It's two teenage gamers. Casual, short, punchy.
2. Keep it about the same length as the German (captions must keep up with speech).
3. Keep swearing at the same strength (Scheiße = shit, verdammt = damn, Hurensohn = son of a bitch ...). Don't soften, don't make it worse.
4. Gamer slang stays gamer slang ("I'm cooked", "bro", "no shot", "that's crazy", "skill issue", "he's sweating").
5. Keep English words he says in German sentences as they are.
6. Names never translate. "Digga/Alter/Bruder/Junge" as a call -> "bro" / "dude" (vary it).
7. If a joke depends on German wordplay, translate to an English joke with the same effect, or literal + keep it short. If impossible, mark it in the plan.
8. When unsure what was said (garbled), write your best guess and add `(?)` in the plan, never invent a joke that wasn't there.

## Slang table (common on stream)
| German | English caption |
|---|---|
| Alter / Digga / Bruder / Junge (as a call) | bro / dude |
| Was geht? | what's up? |
| Krass / Heftig | crazy / insane |
| Lass gehen / Los geht's | let's go |
| Ich hab keinen Bock | I can't be bothered |
| Junge, was machst du?! | bro, what are you doing?! |
| Das ist so ein Skill Issue | that's such a skill issue |
| Du bist so schlecht | you're so bad / you're trash |
| Ich bin so tot / Ich bin am Ende | I'm cooked / I'm done |
| Halt die Fresse / Halt's Maul | shut up (strong) |
| Boah / Oh mein Gott | oh my god |
| Ey | yo |
| Nein nein nein | no no no |
| Geschafft! / Ich hab's | I did it! / got it! |
| Wie geil ist das denn | how sick is that |
| Das war knapp | that was close |
| Ich raste aus | I'm losing it |
| Ich schwöre | I swear |
| Safe | for sure / definitely |
| Lost | clueless |
| Cringe / Cringe-Moment | cringe |
| Wallah | I swear (bro) |
| Ehrenmann | legend / king |
| Opfer (insult) | loser (mild/medium) |
| Mies | brutal / nasty |
| Gönn dir | go for it / enjoy |
| Ich kann nicht mehr (laughing) | I can't 😭 -> write "I can't" |

## Speaker check
After rendering the preview, check a few lines of each colour: is every purple line really Swayy? If Swayy's voice bleeds into Z1LL's mic (no headphones), the same line can appear twice (once per track) - drop the duplicate from the wrong track (`drop_lines`).
