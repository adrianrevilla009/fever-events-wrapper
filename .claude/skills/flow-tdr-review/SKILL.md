---
name: flow-tdr-review
description: Review a technical design with fresh eyes before a person approves it. Use after a TDR is written, or when asked if a design is good.
argument-hint: "<work number>"
---

1. Let these read `prd.md` and `tdr.md` at the same time, without your explanations: `reviewer-architecture` and
   `reviewer-document` always, `reviewer-data` if stored data or a cache changes, `reviewer-security` for input, access,
   secrets or a new dependency, and `reviewer-delivery` for settings, pipelines or infrastructure.
2. Check each finding in the code yourself. Then go through the requirements one by one: is it met, and could the test
   that is named really fail?
3. Ask what the design does not say: what happens while the old and the new version run at once, and how to go back.
4. Fix what is right in `tdr.md`. If a requirement turns out to be wrong, say so: the PRD changes, and needs its review
   and its approval again.
5. Write a report to a temporary file, with each finding and what was done, and record it:
   `kit review <number> tdr-review pass <file>`, or `changes`.

End with the solution in three sentences, the biggest risk, and: `/flow-approve <number> tdr`.
