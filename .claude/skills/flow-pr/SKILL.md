---
name: flow-pr
description: Push the branch and open or update a pull request that is easy to review. Use when a change is tested and reviewed.
argument-hint: "<work number>"
---

1. Write the description to a temporary file, as in /guide-github. Link the ticket. For a feature, list each requirement
   with its test. If the repository has a template for pull requests, use its headings.
2. Run `kit pr <number> --title "<title>" --body <file>`. It checks that the tests and the reviews belong to the newest
   commit, pushes, and opens the pull request, or updates it if there is one. If it refuses, do the step that it names.
   Never open one another way.
3. Wait for the checks in the project's folder: `gh pr checks <pull request> --watch`. If one fails, use /flow-ci.
4. If the work has a ticket, offer to move it: `kit ticket move <key> "<status>"`.

Go on with /flow-pr-review. A person merges, never you.
