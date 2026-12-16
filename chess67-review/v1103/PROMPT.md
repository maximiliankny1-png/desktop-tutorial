Chess 67 v1.10.3: Game Review fix + macOS catch-up. Run git pull first. Work without asking, few turns, short output.

PROBLEM (user, 16 Dec): Game Review says the user played like ~2800. The user is ~600 and so are their opponents. The review must judge games like chess.com does, so a 600 game looks like a 600 game.

WHAT I FOUND (check it, don't trust it blindly)
- `estimateElo()` in `src/lib/review.ts` (~line 188) maps accuracy straight to Elo: 85% accuracy -> ~2100, 95% -> ~2700. That curve is the main bug: at 600, chess.com accuracies of 75-90% are normal, because once a game is won/lost on a blunder, every later move barely changes the win chance and scores ~100%.
- Book moves score 100 accuracy and count fully; short games with lots of book and "easy" moves get inflated.
- `acplOf` takes the mean cpLoss; if cpLoss is capped (±1000 like Lichess), a few game-losing blunders hardly move ACPL. Check the cap.
- Move classes (Best/Excellent/Good/Inaccuracy/Mistake/Blunder in `classify.ts`) already use chess.com's expected-points thresholds; keep them, but check the win% model they use.

STEP 1: REPRODUCE FIRST
- Take the user's real games (games table in Supabase, and their Lichess games via their connected account if available) and 20+ Lichess games with known ratings across 400-2400. Run the current review on them and write down estimate vs real rating. Fix only after you can see the error.

STEP 2: GAME RATING LIKE CHESS.COM
- Replace the accuracy->Elo curve with a model calibrated on real rated games: use the Lichess open database (database.lichess.org; games with `[%eval ...]` comments have engine evals, plus both ratings). Take a few thousand games spread over 400-2600, compute our per-side features (accuracy, ACPL with a sensible cap, blunder/mistake/inaccuracy rates per move, the biggest single loss, game length, moves while the eval was still within ±3), and fit a simple model (e.g. linear/ridge regression; ship only the coefficients, no big data in the app). Put the fitting script in `scripts/` and the coefficients in the code with a comment.
- Skip book moves and moves made when the game was already decided (|eval| > ~5 for the whole stretch) from the rating features, like chess.com does.
- Use what we know: if the players' real ratings are known (Chess 67 rating, Lichess game headers, the skill-question rating), blend the estimate toward them for short or one-sided games, and never let one game land more than ~600 away from a known rating unless the play really supports it.
- Show it as chess.com does: "Game Rating" per player, rounded to 50, with a small "estimate" hint. Under 20 moves per side: show "Too short to rate" instead of a number.
- Target: on a held-out test set, typical error under ~250 points, and 400-800 games must come out in that range (no more 2000+ for beginner games). Put the numbers in the summary.

STEP 3: ACCURACY AND CLASSES SANITY
- Keep the Lichess-style accuracy formula, but check that a game with 2+ blunders can't show 90%+ for that side. Compare 10 games side by side with Lichess's own accuracy for the same game (lichess.org analysis) and list the differences; they should be within ~5 points.
- Check Brilliant/Great/Miss stay rare at low level (after the v1.9.1 change). In a typical 600 game: 0-1 brilliants, several mistakes and blunders.
- Coach Ellis's text and the "Practice your mistakes" puzzles must use the fixed classes and rating (no "you played like a grandmaster" for a 600 game).

MACOS CATCH-UP (from v1.10.2)
- v1.10.2 shipped without macOS (no GitHub Mac runner). Make sure the `macos` job runs and uploads `.dmg`, `.app.tar.gz` and `.app.tar.gz.sig`, then deploy without `--allow-missing` and check latest.json has `darwin-aarch64` and `darwin-x86_64`. If the Mac runner is still unavailable, release the rest and say so; don't block the release on it.

RELEASE
- Tests for the new rating model (a known 600 game, a known 2000 game, a short game, a one-sided game). Bump to 1.10.3 (Android versionCode +1), release all downloads + updater files, deploy, check the update popup offers 1.10.3 on the user's PC, short summary with the before/after numbers.
