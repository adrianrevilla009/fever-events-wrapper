---
name: flow-retro
description: Learn from finished work and improve this wrapper. Use after a merge, or when the person corrects the same thing twice.
argument-hint: "[work number]"
---

1. Look at what really happened: commits, review comments, failed checks, and `kit metrics`.
2. Find what cost time or was corrected. Ask of each: which sentence in a skill, a rule or `CLAUDE.md`, or which check,
   would have prevented it?
3. Prefer a check over a sentence, and changing a sentence over adding one. Remove what did not help.
4. What is true for every project belongs in `kit/`, a flow skill or a guide skill, and other wrappers get it with
   `kit upgrade`. What is true for one belongs in its own skills.
5. Show the person at most three changes, as a diff. After they agree, make them on a branch of this repository, run
   `kit lint`, and commit.
