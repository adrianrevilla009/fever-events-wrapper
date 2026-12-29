---
name: flow-prd-review
description: Review a PRD with fresh eyes before a person approves it. Use after it is written, or when asked if requirements are good.
argument-hint: "<work number>"
---

1. Give the file to `reviewer-document`, and only the file: it must not know what you meant. For anything about personal
   data or access, ask `reviewer-security` too.
2. Check each finding yourself, and look for these:
   - a requirement that two people would test differently, or that says how instead of what
   - no limit, no failure, or no number where one is needed
   - two requirements that contradict each other, or what the project does today
   - something that a user would expect, and that is in neither **Requirements** nor **Not included**
3. Fix what is right in `prd.md`. What only the person can decide becomes a question there.
4. Write a report to a temporary file: what was read, each finding, and what was done about it. Then record it:
   `kit review <number> prd-review pass <file>`, or `changes` if something is left to fix. A later change of the text
   makes the review invalid.

End with a summary of the PRD in three sentences, the open questions, and: `/flow-approve <number> prd`.
