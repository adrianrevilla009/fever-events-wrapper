---
name: flow-debug
description: Find the real cause of a bug, a failing test or strange behaviour before changing anything. Use when something fails and the reason is not known.
argument-hint: "<what goes wrong>"
---

1. **See it.** Reproduce it with one command, and note exactly what happens and what should. If you can't, collect logs
   and versions, and say what you would need.
2. **Make it small.** Remove what is not needed until only the failing part is left.
3. **Find where it starts.** Follow the wrong value back to where it was still right. If it worked before, use
   `git bisect`.
4. **Explain it.** Write one sentence: "X happens because Y". It must explain everything you saw, also why it works in
   other cases.
5. **Test the explanation** with something that would come out differently if it were wrong. If it does, go back to 3.

Don't change code to see if it helps. After two explanations that were wrong, tell the person what you know.

End with the cause, the proof, the smallest fix, and where the same mistake could be too. The fix goes through
/flow-fix.
