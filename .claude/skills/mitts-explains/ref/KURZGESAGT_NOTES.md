# Kurzgesagt long-form study (11 Nov 2026): what makes the frames rich

The user asked for "more detail to every frame", "way more texture and a sense of layering", with Kurzgesagt's long-form videos as the
inspiration. This is the reference for the **detail pass** in `engine/r3.js`. Take the principles, never their characters, birds or logo.

## What was studied
Ten long-form videos: Why Earth Sucks Compared to the Planet Hestia; Why Humanity Will Never Leave The Solar System; This Is the Scariest
Place in The Universe; Astronomy Is In Crisis; Trees Are So Weird; Why Are There No Holes Around Trees?; Can Humanity Stop A Planet-Killing
Asteroid?; What If It Rains Bananas For A Single Day?; We Found a Loophole to Survive the End of the Universe; The Most Insane Megaproject
You Never Heard About.
The video streams could not be downloaded in the cloud session, so the study used YouTube's own preview frames: the seek-bar storyboards
(one small frame about every 12 s, whole video) for seven of them, and four full-size stills for each of the ten. No motion was seen.

## Layering (depth)
- Every scene is a stack: sky or space, far layer, mid layer, the subject, a foreground layer, then labels.
- **Far = pale, low contrast, tinted toward the sky colour** (hazy blue trees and ridges). **Near = dark and saturated.**
- **Foreground framing:** dark rocks, plants or leaves cut into the bottom corners (and sometimes the top), in front of everything.
- Space: gradient from near-black blue at the top to purple at the bottom, soft nebula clouds, big flat scalloped cloud shapes at very low
  contrast, then stars in several sizes and colours (tiny dots, bigger dots, a few with a glow halo, four-point sparkles), small far galaxies.
- Things overlap the frame edges; nothing sits alone in the middle of an empty field.

## Texture
- Surfaces are never one flat fill. Planets are a **mosaic of many small blobs** in five or six tones, with clusters of white cloud blobs.
- Ground has tonal patches (flat darker and lighter ellipses), speckles, small stones, tufts, ripples; soil cross-sections have strata bands,
  embedded stones and a stippled gradient at the top.
- Wood has curved grain strokes; crowns of trees are dozens of leaf blobs in three or four greens with lighter clumps on the lit side.

## Light
- One light direction per scene. Every object has a light side, a shadow side (one or two extra tone shapes) and often a **rim light**;
  planets get a bright limb on the sunlit side and a neon (magenta or cyan) rim on the dark side.
- Cast shadows: darker blobs on the ground on the side away from the light.
- Emissive things glow (a soft halo, and a pool of light on the floor); translucent light cones and rays.

## Small things that sell it
- Secondary props everywhere (shells, flowers, pebbles, birds, a far island, footprints), each drawn with two tones and a highlight.
- Labels are simple and flat, and sit above the art.

## How the kit does it (`engine/r3.js`)
`space()` (nebula, cloud banks, star dust, three star depths, galaxies, far Sun with rays, foreground rocks), `earthR()` in V2 (sea mosaic,
biome specks at their real places, cloud banks with shadows, city lights on the night side, halo, sunlit limb and neon night rim),
`beach()` and `meadow()` (full layer stacks, listed in their comments), `mittsR()` / `biscuitR()` (light side, shadow side, rim light, cast
shadow from the Sun), `texFill()` speck textures, `castShadow()`, `fgLeaves()`, `spaceRocks()`, `airMotes()`, `fireflies()`, and `postFx()`
(bloom, vignette, grain) as the last step of every frame.
