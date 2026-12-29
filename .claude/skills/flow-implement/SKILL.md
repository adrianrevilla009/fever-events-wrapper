---
name: flow-implement
description: Build a piece of work step by step from its approved plan, with a test before each change. Use when a plan is approved, or to go on with one that was started.
argument-hint: "<work number>"
---

1. Run `kit start <number>`. It checks the approvals and switches the project to the work's branch. If it refuses, tell
   the person why and stop.
2. Find the first step of the plan that is not in the branch's commits yet. Then, for each step:
   1. Write the test. Run it alone, and see it fail for the reason that you expected.
   2. Make the smallest change that lets it pass. Follow the project's own skills, which `CLAUDE.md` lists.
   3. Run the step's check, and then all tests that don't take long.
   4. Commit this step alone, as in /guide-github.
3. After the last step, go on with /flow-implementation-review.

**If the plan turns out to be wrong,** stop. Small differences go into the plan, which is then reviewed and approved
again. If the design is wrong, say so, with what you saw. Don't build something else than what was approved.
