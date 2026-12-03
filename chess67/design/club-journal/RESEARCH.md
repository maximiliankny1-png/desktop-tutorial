# Chess 67 interface research

Research completed 3 December 2026. This is a design synthesis for the Chess 67 learning app, not an endorsement of copying any reference product. Product facts below come from public product/help pages; the academic sources support learning patterns rather than claiming that a particular UI causes rating gains.

## Product references

- [Lichess feature map](https://lichess.org/features) and [Learn](https://lichess.org/learn): play, puzzles, lessons, studies, analysis, openings, editor and import are grouped into distinct tool families. Its learning area and practice library are easy to scan by chess idea. Takeaway: Chess 67 needs a visible home for the full toolset and a clear separation between guided lessons, practice, and free analysis.
- [Chess.com lessons help](https://support.chess.com/en/articles/8609703-how-do-lessons-work-on-chess-com): lessons can be followed as a path or browsed in a library; a coach explains, practice challenges reinforce, and level markers distinguish progression. Takeaway: offer a clear “continue” route without trapping learners who want to choose a topic.
- [Chess.com Game Review help](https://support.chess.com/en/articles/8584089-how-does-game-review-work): combines an advantage graph, accuracy, per-move classifications, coach feedback, move navigation, and retry. Takeaway: put explanation beside the selected move and make retry a first-class learning action; keep step controls easy to reach on phone.
- [Chessable / MoveTrainer overview from US Chess](https://new.uschess.org/sites/default/files/media/documents/2021_k-12-program.pdf#page=28): review scheduling responds to whether a move is recalled correctly. Takeaway: due openings should be a concrete “review these lines” action with visible progress, not merely a reminder count.

## Videos studied

The video pages were reviewed with their chapter markers, descriptions and available published captions/transcripts. These are design workflow notes, not a claim that the creators endorse Chess 67.

- [Generate Better AI Designs in Claude Code — UI Collective](https://www.youtube.com/watch?v=nbk0PMS0tos), especially 1:25–2:38, 5:40–7:22, and 8:42–10:10. The walkthrough demonstrates why a generic one-line prompt tends toward generic output, then adds a curated reference set and project-specific design rules before generating and critiquing the result. Takeaway: hand Claude a finished visual target, constraints, a screen map, states and a short acceptance checklist; do not make it invent the design while coding.
- [Claude Code for Designers in 10 Minutes — Adrien | AI Designer](https://www.youtube.com/watch?v=NMi2LnFrUxw), especially 5:03–9:37. It walks through turning a design system into CSS variables, prototyping from a screenshot and translating a Figma frame into implementation. Takeaway: provide a small, explicit token system and representative desktop/mobile screens, then ask for implementation against the existing component system.
- [UI/UX Web Design with Figma and Mobbin — DesignCode](https://www.youtube.com/watch?v=u6quiPYzFtI). The video uses a reference library to identify useful patterns, then adapts them through a UI kit rather than starting from a blank page. Takeaway: collect examples for specific problems (lesson path, move review, mobile controls) and write down what each example teaches; don't copy a whole product's skin.
- [Every UI/UX Concept Explained in Under 10 Minutes — Kole Jain](https://www.youtube.com/watch?v=EcbgbKtOELY), chapters 0:00–8:36. The published captions cover affordances, visual hierarchy, spacing, typography, dark mode, shadows, button states and micro-interactions. Takeaway: every control needs a legible state and every action needs visible feedback; use hierarchy to make the next learning action obvious.

## Articles and documentation

- [Anthropic prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices): make instructions explicit, separate context from requirements, state the desired result, and constrain scope to avoid overbuilding. Takeaway: the implementation handoff below names the existing app, files to inspect, invariants, deliverables and done conditions.
- [Nielsen Norman Group: Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/): reveal details as they become relevant; staged steps work best when a task can be split into distinct stages. Takeaway: make the lesson’s video → key points → practice → exam progression visible, while keeping optional analysis tools available without dominating the main job.
- [Carpenter, Pan & Butler, “The science of effective learning with spacing and retrieval practice”](https://doi.org/10.1038/s44159-022-00089-1), *Nature Reviews Psychology* (2022): review of evidence for spacing and retrieval practice. Takeaway: lessons should ask the learner to recall or choose a move, give corrective feedback, and bring opening lines back for later review.
- [Agarwal, Nunes & Blunt, “Retrieval Practice Consistently Benefits Student Learning”](https://link.springer.com/article/10.1007/s10648-021-09595-9), *Educational Psychology Review* (2021): systematic review of classroom applications; most reported effect sizes were medium or large, with feedback among the practical conditions considered. Takeaway: make attempts and explanations part of the interface, not just video watching.

## Design decisions

- Keep the accepted warm club palette, but use asymmetrical compositions and original chess-character spot art to make the interface feel made for Chess 67. **Why:** learners return to an activity, not a generic dashboard, so each screen should look like a different part of a chess club.
- Use one clear “next useful move” on Home and show due openings beside it. **Why:** the learning evidence and opening-trainer pattern make retrieval/review more valuable than another passive progress tile.
- Treat Coach Ellis and Sev as instructional characters with changing expressions and useful speech, never as decoration over the board. **Why:** coaching is part of the product loop and the board must remain visually pristine.
- Use low-friction in-place controls, selected states, progress feedback and short motion. **Why:** the videos emphasize visible affordances; animation should confirm an action or explain a state rather than decorate idle time.
- Keep the phone's review controls directly under the board, then Coach Ellis below, and pin the navigation to the bottom safe-area edge. **Why:** review is a sequential task, so the learner should be able to advance without hunting or scrolling.
- Build the screens around course path, lesson sequence, and review moments instead of applying one generic card grid to every feature. **Why:** each chess task has a different natural structure.

## Limits

Competitor pages describe their own feature set, not controlled usability findings. The video takeaways are workflow demonstrations and design heuristics. The design applies those patterns to Chess 67’s stated features; it does not claim learning efficacy beyond the cited research.
