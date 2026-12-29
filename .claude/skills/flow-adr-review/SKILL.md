---
name: flow-adr-review
description: Review an architecture decision record before a person accepts it. Use after an ADR is written, or when asked if a decision holds.
argument-hint: "<number of the decision>"
---

1. Give the file to `reviewer-document` and `reviewer-architecture`, without telling them which option you prefer.
2. Then answer these yourself, with proof from the code or from the documentation of what is chosen:
   - Is it one decision, and does it have to be made now?
   - Is every option real, and is what speaks against the chosen one there too?
   - Which fact decides it? Try to prove that fact wrong with /flow-falsify.
   - Does it contradict another one in `docs/adr/`, or what the code does today?
   - Would somebody notice when it stops being right?
3. Fix the text. If the review changed your mind, change the decision and say so.

End with the decision in one sentence, its price, and: `/flow-approve adr <number>`.
