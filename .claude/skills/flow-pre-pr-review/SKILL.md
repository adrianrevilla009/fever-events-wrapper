---
name: flow-pre-pr-review
description: Review your own branch as a whole before it becomes a pull request. Use when a change is finished and tested, before opening or updating a pull request.
argument-hint: "<work number>"
---

1. In the project, run `git fetch`, and read the whole `git diff origin/<main branch>...HEAD` as if somebody else had
   written it.
2. Let the reviewers that fit read the branch at the same time: `reviewer-architecture` and `reviewer-tests` always,
   `reviewer-security` for input, secrets, dependencies or addresses, `reviewer-data` for stored data and caches,
   `reviewer-delivery` for pipelines, images and infrastructure.
3. Check each finding in the code yourself. Fix what is right, and drop what is not.
4. Look for what does not belong: debugging output, commented code, files of other work, a TODO without a ticket, and
   documentation that is wrong now.
5. If you changed something, commit it and run `kit verify <number>` again.
6. Write a report to a temporary file: each finding, and what was done or why not. Record it:
   `kit review <number> pre-pr-review pass <file>`. Any new commit after it needs a new review.

End with what you fixed and what you left. Go on with /flow-pr.
