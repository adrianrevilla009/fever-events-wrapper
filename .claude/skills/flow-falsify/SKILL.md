---
name: flow-falsify
description: Try to prove a claim wrong before relying on it, such as "this is safe", "nobody uses this" or "this is faster". Use before an important conclusion, or when asked if something is really true.
argument-hint: "<the claim>"
---

1. Write the claim so that it can be wrong. "It scales" becomes "10,000 events are saved in under 5 seconds".
2. Write down what you would see if it were wrong, before you look.
3. Look for exactly that: run it with the worst input, twice at once, with the other side failing, or search for the
   user that should not exist. Reading the code and agreeing with it does not count.
4. Give the result as one of these, with the command and its output:
   - **Wrong:** here is the case.
   - **Held:** these attempts failed to break it. Name what you did not try.
   - **Not testable here:** this is what would be needed.
