---
name: flow-next
description: Say where every piece of work stands and what to do next. Use at the start of a session, or when asked what is open, what is left or how to continue.
---

1. Run `kit status`, and `kit steps <number>` for the work that matters now. It names the next step and its skill.
2. If `gh` works, look at open pull requests: `gh pr list --json number,title,reviewDecision,statusCheckRollup` in the
   project's folder.
3. Answer in at most five lines: what waits for the person (an approval, a review, a merge), then what you can do now.
   Name the one thing you would do first.
4. If something of the machine seems to be missing, run `kit doctor`.

Don't start on it unless the person asked you to continue.
