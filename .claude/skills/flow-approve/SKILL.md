---
name: flow-approve
description: A person approves a PRD, a TDR, a plan or a decision.
argument-hint: "<work number> <prd|tdr|plan>, or adr <number>"
disable-model-invocation: true
---

The person typed `/flow-approve $ARGUMENTS`. A hook has already handled it, and its answer is in this conversation.

- **If it says approved or accepted:** confirm it in one line and continue with the next step that it names.
- **If it says NOT approved:** say why, and help to fix that. Never write an approval yourself.

An approval belongs to the exact text of the file. When the text changes, it has to be reviewed and approved again. If
the hook gave no answer at all, say that approvals don't work in this session, and stop.
