---
name: flow-tdr
description: Write the technical design (TDR) for approved requirements, with alternatives, risks and the way back. Use after a PRD is approved, or when asked how a planned feature should be built.
argument-hint: "<work number>"
---

1. Run `kit write <number> tdr`. If it refuses, tell the person what is missing and stop.
2. Read the PRD, then the code that the change touches, to the end: from where it is called down to the data and back.
   Read the project's own skills that fit, which `CLAUDE.md` lists, and the decisions in `docs/adr/`.
3. Fill in `tdr.md`, and replace every `> TODO:`:
   - **Today** names real files. Open every file that you name.
   - **Change** goes as far as names and signatures, not to whole methods.
   - **Alternatives** has at least one that you took seriously, and doing nothing if that is possible.
   - **What can go wrong** covers failures of others, two at the same time, and data that is there already.
   - **Requirements covered** has every requirement. One without a place in the design is not designed yet.
4. Try to prove your main assumption wrong with /flow-falsify. Write down what you ran.
5. A choice that binds later work too gets its own record with /flow-adr. Link it.

Go on with /flow-tdr-review.
