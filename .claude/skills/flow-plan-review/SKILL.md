---
name: flow-plan-review
description: Look for gaps in a plan before anybody builds it. Use before a plan is approved, or when asked if a plan is good.
argument-hint: "<work number>"
---

Let `reviewer-tests` and `reviewer-document` read `prd.md`, `tdr.md` and `plan.md`. Meanwhile read them yourself, with
the code that the plan names, and look for:

1. **Gaps:** a requirement without a step, or a risk from the design that no step deals with.
2. **Things that are not there:** open every file, class and command that the plan names.
3. **Steps that can't be checked:** no test that would fail, or a check that would pass without the change.
4. **Wrong order:** a step that needs a later one, or that breaks the app until a later one.
5. **Too much:** steps that no requirement asks for.
6. **Too big:** a step with more than about 300 changed lines, or two subjects.

Fix what is right in `plan.md`. Write a report to a temporary file, with each finding and what was done, and record it:
`kit review <number> plan-review pass <file>`, or `changes`. If you found nothing, say what you checked. Don't invent
something to have something.

End with the number of steps, what comes first and why, and: `/flow-approve <number> plan`.
