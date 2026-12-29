# How we work

`kit` is the command for everything: `kit status` says what is open and what comes next, `kit help` lists the rest.

Work goes through fixed steps, always in this order. `workflow.json` has them, and `kit` refuses a step before the ones
in front of it are done.

- **Feature:** /flow-prd → /flow-prd-review → approval → /flow-tdr → /flow-tdr-review → approval → /flow-plan →
  /flow-plan-review → approval → /flow-implement → /flow-implementation-review → /flow-local-test →
  /flow-pre-pr-review → /flow-pr → /flow-pr-review → merge
- **Fix:** /flow-fix → /flow-local-test → /flow-pre-pr-review → /flow-pr → /flow-pr-review → merge
- **Small change:** /flow-change → the same as a fix

Rules:

- **A person approves and merges.** They approve by typing /flow-approve. You can't, and you never write an approval.
- **Do the next step that `kit status` names.** If a step seems useless, say so and do it anyway. Only the person changes
  the order.
- A review is done by reviewers with fresh eyes, not by you reading your own text again. Record what they really found.
- **A new commit or a changed document takes the later steps back.** That is on purpose.
- **A project is closed for changes** until `kit start` opens it. If an edit is refused, the message says what to do.
  Never get around it with a shell command.
- Never merge, deploy, or push to a protected branch.
- Say what you did not test.
- Decisions that bind later work are in `docs/adr/`. Read those that fit before you design something.
