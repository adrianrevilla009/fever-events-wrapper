---
name: flow-plan
description: Split an approved design into small steps that can each be tested and committed. Use after a TDR is approved.
argument-hint: "<work number>"
---

1. Run `kit write <number> plan`. If it refuses, tell the person what is missing and stop.
2. Make steps that each leave the project working and are one commit. Put the riskiest first, so that a wrong design
   shows early, and what users see last.
3. For each step, name the test that fails before and passes after it, the files that change, and the command that
   shows that it works. "Add tests" is never a step of its own.
4. A change of stored data comes in an order that works with the old and the new version of the app at once.
5. Say what the local test has to show. If the project's `smoke.sh` does not cover it yet, extending it is a step.
6. Check that every requirement is met by a step, and that every step meets a requirement or says why it is needed.
7. If the person wants tickets, make one subtask for each step with /flow-ticket.

Go on with /flow-plan-review.
