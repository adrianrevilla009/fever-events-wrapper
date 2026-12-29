---
name: guide-code
description: How code is written in all projects here, in any language. Use when writing, changing or reviewing code.
user-invocable: false
---

- **Read first.** Look for what does it already, and write like the code around it.
- **Only what is needed.** No options, layers or parameters for a future that nobody asked for.
- **Names say what, comments say why.** A comment that repeats the code goes away. So does code in comments.
- **Fail early and clearly.** Check input at the edge. Never swallow an error: handle it, or let it through with what was
  being tried and with which value.
- **One reason to change** for each class and function. If its name needs an "and", split it.
- **No surprises.** A function that reads does not write. Return a new value instead of changing an argument.
- **Time, randomness and the network** come in from outside, so that a test can control them.
- **Logs** are for whoever is on call: what happened and to which record. No secrets, no personal data.
- **Remove** what your change made unnecessary, and leave the rest alone.
