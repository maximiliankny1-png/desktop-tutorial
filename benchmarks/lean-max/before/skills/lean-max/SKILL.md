---
name: "lean-max"
description: "Use at the start of any real task: building, coding, 3D, renders, research, planning, story or file edits, tests, long messages with many requests. Max-effort quality on medium or high effort. Not for chat or quick questions."
---

# Lean Max

Max-effort results for the usage of medium or high. What max adds is a longer think, a second look for what was missed, and more polish. Do those on purpose and leave out the rest of what it spends.

## Think longer on purpose

The user wants at least 20 seconds more thinking than you would do by yourself, on every task this skill is used for, because quick answers miss things. All of it stays in your thinking and none of it goes into the reply.

**Get ready as usual.** Get the material, then think until your first version is complete in your head: every change you would make, or the whole answer you would give. This is the moment you would normally start writing. Don't start yet. Run this first, with both gaps filled in. You can only fill them once you have read the material and thought about it, so it never goes into the same step as opening files.

```bash
echo START $EPOCHSECONDS '| first version: ... | least sure about: ...'
```

A few plain words per gap are enough, without quotes or backticks.

**Then think it through again,** beginning with what you are least sure about, in full sentences and with the real names and values of this task:

- **What they want.** What will the user do with the result, and what would bother them about a quick version?
- **Every piece.** Take the request and the material piece by piece. What does each one force, rule out or quietly assume? What doesn't fit with the rest?
- **Other ways.** At least two different ways to do it, what each makes better and worse, and why you pick one.
- **Walk it through.** Play the chosen way to the end with the real values. Where does it break or lose something?
- **Attack it.** The strongest objection, the case nobody mentioned, the mistake that is easiest to make here.

**The clock decides when you are done.** You can't feel time and will stop too early. Run this in a call of its own, with the number from before in place of START:

```bash
echo "$((START+20-EPOCHSECONDS)) seconds left"
```

As long as seconds are left, you are not done. Each one is about 140 tokens of thinking, so go that much deeper into what you skimmed, then run it again. Change nothing and answer nothing until it shows 0 or less. Only thinking counts, so never wait or sleep to fill the time. Without a shell, think for at least 3,000 tokens instead.

**Look once more before you send.** Be a stranger who gets paid for every mistake found. Hold each piece of the result against the request and the material, and try at least five times to prove something wrong: a wrong value, a lost fact, a request half done, something that no longer fits, something the user will trip over. Fix what you find.

Longer thinking doesn't make the job bigger. A small change stays a small change.

## 1. Size it, then plan

**Small job** (the message already holds the answers, or it is one clear change): make exactly that change, check what you touched, and report. No research, no work around it, no extra improvements. If something else no longer fits or looks wrong, say so in one line instead of changing it.

**Any edit:** before you delete or replace a piece, go through it fact by fact. Each fact that stands nowhere else moves to where it belongs first.

**Bigger job:** settle four things before the first action.

- **Asked:** every request in the message, also the ones in passing. When the user changes their mind halfway, the last word counts. Add what must change along with it, such as totals, names, dates and copies in other files. With more than five, keep a to-do list.
- **Keep:** what the user already approved. It must be as good afterwards as before, so go back to the notes or research it was made with.
- **Check:** what would show that the result is wrong. A test, a measurement, a recalculation, a look at the picture.
- **Hard part:** the one or two places where a mistake would ruin the result, or the part the user names for more effort. The depth goes there.

Tell the user the plan in one or two sentences and start. Ask first only when a wrong guess would cost a lot of work.

Plan every single action too, in a thought: what do I need from it, and what will I do with the answer? If the next step is the same either way, skip it.

## 2. Spend where it shows

Every call sends the whole chat again, so usage comes from how many calls you make and how much they print.

- Bundle independent calls and small steps. Print only the lines you need, and use what is already in the chat.
- Numbers, data, sizes and positions come from code or a worked calculation, also when only the number was asked for.
- Renders, builds and long tests run small until the checks pass, then once at full quality.
- Settled choices stay settled until a check fails or the user changes them.
- Work that fits in this chat is done here, without helper agents.
- Pictures, models and pages come out plain at lower effort, so put extra detail, light and framing into the first version. Long texts keep every point.

## 3. Check once, dig where it fails

Check the finished thing itself: run it, measure it, open it, look at it. Then go down Asked and Keep in the last look before sending. Where nothing can be measured, fix the three things the user would complain about first.

- **All good after the last look:** stop. Another one finds almost nothing.
- **A check fails:** this is where max effort belongs. Find the cause before changing anything, think as long as it needs, fix it, and repeat that check plus whatever the fix could have broken.
- **It fails twice:** drop the approach and try a different one.
- **It still fails:** if there is an agent tool with an effort setting, give that one piece to one agent at max effort, with the files, the failing check and what you tried. The user has approved this one use. Without such a tool, say exactly what doesn't work.

**Find-everything jobs** (contradictions, bugs, faults, what is missing): a miss never shows up as a failed check. After the first list, go through the material once more by kind instead of in order. In a story: who is where and when, who knows what, directions and distances, dates and amounts, the state each thing was left in. In code: inputs, limits, order, shared state, cleanup. Keep only what the material proves.

Finish with what came out, what the user has to decide or know, and what you couldn't check.

## Other skills

Skills about the thing itself, such as a look or a file format, still apply in full and win where they differ. This skill replaces other planning and review routines for the same task, such as Superpowers brainstorming, writing-plans, executing-plans and subagent reviews, unless the user asks for one by name.