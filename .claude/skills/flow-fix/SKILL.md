---
name: flow-fix
description: Fix a bug: find its cause, prove it, and repair it with a test that would have caught it. Use when something is broken, or for a ticket about a bug.
argument-hint: "<what goes wrong, or a ticket>"
---

1. Run `kit new fix "<what goes wrong>"`, with `--ticket <key>` if there is one, which you read with
   `kit ticket show <key>`. It creates `diagnosis.md`.
2. Find the cause with /flow-debug, and fill in the diagnosis. Replace every `> TODO:`. Without a way to see the bug and
   a proof of its cause, there is nothing to fix yet: tell the person what you know and what you would need.
3. Show the person the cause and the fix in three sentences. If the fix changes stored data, or a promise to users of
   the API, or needs a decision, it is a feature: suggest /flow-prd.
4. Run `kit start <number>`. Write the test that fails because of the bug, and see it fail. Then make the fix, and
   nothing else.
5. Look for the same mistake elsewhere. Fix it here if it is the same cause, or write a ticket.
6. Commit as in /guide-github, with the cause in the text.

Go on with /flow-local-test. If users are waiting and it is urgent, the steps are the same: only the change is smaller.
