---
name: flow-change
description: Make a small change without a PRD, such as a rename, a text, a setting or a small refactoring. Use for any code change that is neither a feature nor a bug.
argument-hint: "<what to change>"
---

It is small if it fits one or two commits, changes no stored data and no promise to users of the API, and needs no
decision from the person. If one of these is not true, say so and suggest /flow-prd. For a bug, use /flow-fix.

1. Run `kit new change "<why, in a few words>"`, and then `kit start <number>`.
2. Write a test that fails without the change. For a refactoring, first make sure that tests cover what you move.
3. Make the change, and nothing else. Mention what else you noticed, but leave it.
4. Commit as in /guide-github.

Go on with /flow-local-test. The rest is the same as for a feature: review, pull request, review of the pull request.
