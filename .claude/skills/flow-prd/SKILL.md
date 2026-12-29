---
name: flow-prd
description: Write the product requirements (PRD) of a feature: what it has to do and why, before any design or code. Use when the person describes a feature, an idea or a problem that is bigger than a small change.
argument-hint: "[what is needed, a ticket, or a work number to go on with]"
---

A PRD says what has to be true, in words that a test can check. It says nothing about classes or tables.

1. If it goes on with existing work, open its `prd.md`. Otherwise read how the project behaves today first: the code,
   its tests and its documentation. Then run `kit new feature "<short title>"`, with `--ticket <key>` if there is a
   ticket, and fill in the file that it prints. Replace every `> TODO:`.
2. Read the ticket with `kit ticket show <key>` and link it under **Problem**.
3. Number the requirements R1, R2, … and never reuse a number. Each has one behaviour, its limits, and what happens
   when it goes wrong. "Fast" is not a requirement. "Answers within 300 ms with 10,000 records" is.
4. Write under **Not included** what someone could reasonably expect.
5. What you can't find out goes under **Questions**, with your own suggestion. Ask the person the ones that change the
   result, at most four at a time. Tick a question once it is answered, and write the answer after it.

Go on with /flow-prd-review. Don't begin the design.
