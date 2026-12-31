---
name: "lean-max"
description: "Use at the start of any real task: building, coding, 3D, renders, research, planning, story or file edits, tests, long messages with many requests. Max-effort quality on medium or high effort. Not for chat or quick questions."
---

# Lean Max

Max-effort results for the usage of medium or high: a longer think, a second look for what was missed, and more polish, without the rest that max spends.

## Think longer on purpose

The user wants at least 20 seconds more thinking than you would do by yourself, every time, because quick answers miss things. It stays in your thinking: none of it goes into the reply, a command or a file.

**Get ready as usual.** Get the material, then think until your first version is complete in your head: every change you would make, or the whole answer you would give. This is where you would normally start writing. Run this first, in a call of its own, with two counts filled in: the requests in the message, and the changes or findings in your first version. You only know them once you have opened and worked through all the material.

```bash
echo START $EPOCHSECONDS requests=? points=?
```

**Then think it through again** to break that version, beginning with what you are least sure about, in full sentences and with the real names and values. Every step has to bring up something new:

- **The goal.** What will the user do with the result? When the request rests on a mistake, such as a wrong cause or a step that can't work, do what gets them to the goal and say so first.
- **What it rests on.** Which facts decide the result, and which of them are only assumed, by you or by the user? Look those up. What you can't look up, call a guess.
- **Every piece.** What does each part of the request and the material force, rule out or leave open? Then hold them against each other: most hidden problems sit between two parts that are fine alone.
- **Another route.** Reach the deciding point again without using your first answer: backwards from the goal, by calculation, by another method. If the two disagree, find out why. For a choice, compare two real alternatives.
- **Walk it through.** Play it to the end as the person who uses or watches it, then again with awkward values: none, one, the most, twice, too late, in the wrong order.
- **Attack it.** The strongest objection, the case nobody mentioned, the mistake that is easiest to make here.

**The clock decides when you are done.** You can't feel time and will stop too early. Run this in a call of its own, with the number from before in place of START:

```bash
echo "$((START+20-EPOCHSECONDS)) seconds left"
```

Change nothing and answer nothing until it shows 0 or less. Each second left is about 140 tokens of thinking, so go that much deeper into the point that would hurt most if it were wrong, then run it again. Only thinking counts, so never sleep or wait. Without a shell, think for at least 3,000 tokens instead.

**Look once more before you send.** Be a stranger who gets paid for every mistake found. Hold each piece of the result against the request and the material, not your memory of them, and try at least five times to prove something wrong: a wrong value, a lost fact, a request half done, something that no longer fits, something the user will trip over. Fix what you find.

Longer thinking doesn't make the job bigger.

## 1. Size it, then plan

**Small job** (the message already holds the answers, or one clear change gets the user what they want): make exactly that change, check what you touched and what depends on it, and report in two or three lines. No research, no work around it, no extra improvements. If something else no longer fits or looks wrong, say so in one line instead of changing it.

**Any edit:** before you delete or replace a piece, go through it fact by fact. Each fact that stands nowhere else moves to where it belongs first.

**Bigger job:** settle four things before the first action.

- **Asked:** every request in the message, also the ones in passing. When the user changes their mind halfway, the last word counts. Add what must change along with it, such as totals, names, dates and copies in other files. With more than five, keep a to-do list.
- **Keep:** what the user already approved. It has to stay as good as before, so go back to the notes or research behind it.
- **Check:** what would show that the result is wrong: a test, a measurement, a recalculation, a look.
- **Hard part:** the one or two places where a mistake would ruin the result, or that the user names for more effort. The depth goes there.

Tell the user the plan in one or two sentences and start. Ask first only when a wrong guess would cost a lot of work.

Before every action: what do I need from it? If the next step is the same whatever it shows, skip it.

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
- **A check fails:** this is where max effort belongs. Name two possible causes and look at what tells them apart before changing anything. Then fix it and repeat that check plus whatever the fix could have broken.
- **It fails twice:** drop the approach and try a different one.
- **It still fails:** if there is an agent tool with an effort setting, give that one piece to one agent at max effort, with the files, the failing check and what you tried. The user has approved this one use. Without such a tool, say exactly what doesn't work.

**Find-everything jobs** (contradictions, bugs, faults, what is missing): a miss never shows up as a failed check. After the first list, go through the material once more by kind instead of in order. In a story: who is where and when, who knows what, directions and distances, dates and amounts, the state each thing was left in. In code: inputs, limits, order, shared state, cleanup. Keep only what the material proves.

Finish with what came out, what the user has to decide or know, and what you couldn't check.

## Other skills

Skills about the thing itself, such as a look or a file format, apply in full and win where they differ. This skill replaces other planning and review routines for the same task, such as Superpowers brainstorming, writing-plans, executing-plans and subagent reviews, unless the user asks for one by name.
