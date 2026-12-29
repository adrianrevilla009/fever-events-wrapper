---
name: flow-implementation-review
description: Check that what was built is what was approved, requirement by requirement. Use after the last step of a plan is committed, before the full tests.
argument-hint: "<work number>"
---

This review compares the code with the documents. How good the code is comes later, in /flow-pre-pr-review.

1. Everything has to be committed. Read `prd.md`, `tdr.md` and `plan.md`, then `git diff origin/<main branch>...HEAD`.
2. Make a table with every requirement: the code that meets it, the test that proves it, and **met**, **partly** or
   **missing**. Break the line that matters, or think it through, to see if that test would notice.
3. Give the PRD and the branch to `reviewer-tests`, and ask which requirement could be broken without a failing test.
4. List what was built differently from the design, and what nobody asked for. Each goes away, or the person agrees.
5. Fix, commit, and check again. A difference that changes a document needs its approval again.
6. Write the table and the findings to a temporary file, and record it:
   `kit review <number> implementation-review pass <file>`, or `changes`.

Go on with /flow-local-test.
