> **Update 10 Nov 2026:** the user doesn't want a survival channel. Mitts Explains explains all sorts of things (science, space, the body, tech, money, history, everyday "how does X work"). The survival-only topic list below is outdated.

# Mitts Explains

The user's idea (6 Nov 2026): an educational spin-off where **Mitts explains how things work**, to build a bigger audience while keeping the same character. Nothing has been made yet. Only build it when the user asks.

## The plan we agreed on
- **Start on the main channel**, as a "Mitts Explains" series inside Mitts Survives, not as a new channel. A new channel starts at zero subscribers, and Shorts viewers rarely follow a character across channels.
- **Survival-science topics** that fit the world and tie back to the story, for example:
  - "How long can you survive without water?"
  - "What actually happens in a nuclear blast?"
  - "Could you outrun a zombie?"
  - "Is rainwater safe to drink?"
  - "What's actually inside a gas mask?"
- Post **5 to 10**, then compare them with the story parts. Only spin off a separate **Mitts Explains** channel if they clearly do better and bring in a different audience, or if the topics go beyond survival.
- Mitts's character makes this work: he "has watched every survival video ever made".

## Format: stick-figure + breakdown combined
**The `/cartoon-breakdown` skill (in `.claude/skills/`) is this combination:** a 2D cartoon exploded view in the stick-figure style, with a big-head stick figure pointing at numbered labels. Use it for the breakdown shots, with Mitts as the figure (keep our Mitts and Biscuit designs).

The user asked whether `/stick-figure` and `/breakdown` could be combined. The chosen approach:
- **Build a 2D cartoon exploded view into our own engine** (the Dead City canvas engine, `mitts-survives/dead-city/source/engine/`), rather than splicing in the 3D `/breakdown` render.
  - An object floats in the shot and comes apart layer by layer.
  - Leader lines draw out to numbered labels (01 to 06) in a column on the right, in the `/breakdown` skill's style: at most 6 labels, short and plain, facts or one dry joke.
  - It's drawn in our cartoon style: thick outlines, flat colours.
  - Mitts stays in the scene: he pulls the object apart, points at labels and reacts.
  - It works for any object, not just flat layered gadgets.
  - The voice, captions and sound are the same as in the story videos.
- **Rejected:** using the `/breakdown` skill as is. It's a realistic 3D render on a dark studio background, which clashes with the cartoon style. It only handles flat, stacked objects (phone, tablet, card). And Mitts can't interact with it.

## Pilot idea
**"What's actually inside a gas mask?"**, about 60 s.
- Mitts finds a gas mask in the ruins.
- It pops apart into 5 or 6 labelled layers: visor, rubber seal, exhale valve, filter canister, particle layer, activated charcoal.
- He explains how dirty air gets cleaned. The catch: a mask doesn't make oxygen, and filters expire.
- He puts it on.
- It ends with a hook into the story and one real survival tip.

## Channel rules still apply
Everything in `CLAUDE.md` still applies:
- Same Mitts and Biscuit designs, side profile, cartoon style.
- Same narrator voice (Chatterbox, cloned from the `am_michael` reference). No phase-vocoder pitch shifting.
- Word-timed lowercase captions, kept off characters' faces (caption band y 1250–1420).
- Pass the proportions and grounding checklist.
- QA with stills plus a faster-whisper transcription.
- Deliver with `SendUserFile`. No auto-posting and no scheduling.
