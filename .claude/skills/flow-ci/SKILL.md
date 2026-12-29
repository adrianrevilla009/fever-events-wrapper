---
name: flow-ci
description: Find out why a check on GitHub failed and fix it. Use when a pipeline is red.
argument-hint: "[pull request or run number]"
---

1. Find it: `gh pr checks <n>`, then `gh run view <run> --log-failed`. Read the first error, not the last.
2. Run the same command here. If it fails here too, go on as with any bug, with /flow-debug.
3. If it passes here, compare: versions, variables, services, time zone, order of the tests, leftover files.
4. A test that fails only sometimes is a bug. Find the race. Don't just start it again.
5. Fix the cause. Never skip a test, lower a limit or add `continue-on-error` to get green.

If the cause is outside of the change, such as a service that is down, say so and show the proof.
