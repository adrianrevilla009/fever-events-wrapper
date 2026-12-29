---
name: flow-adr
description: Record a technical decision and its reasons (ADR). Use when a choice will bind later work, such as a library, a pattern or a format, or when the person says that something is decided.
argument-hint: "<what was decided, or has to be>"
---

1. Look in `docs/adr/` for one about the same subject. An accepted one is not rewritten: the new one says which it
   replaces, and why.
2. Run `kit adr "<title>"`. The title is the decision itself: "Records are deleted after a year", not "Retention".
3. Replace every `> TODO:`. One page at most. Be fair to the options that lost: somebody will want to know if the reason
   still holds.
4. Check it with /flow-adr-review.

It is a proposal until a person types `/flow-approve adr <number>`. Don't build on it before.
