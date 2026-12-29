---
name: flow-local-test
description: Start the environment on this machine and test a change for real: all tests, then the running app with its database, stand-ins and cloud services. Use before every pull request, and when asked if something really works.
argument-hint: "<work number>"
---

1. Everything has to be committed, so that it is clear what was tested.
2. Run `kit verify <number>`. It runs the project's `check` and then its `smoke`, which starts the app with its services
   and uses it as a user would. It remembers the commit that passed. Any new commit needs it again.
3. Does `smoke.sh` in the project's folder of `stacks/` try what this work changed? If not, add it there and run it again.
   A local test that would also pass without the change proves nothing.
4. Then look yourself: start the app with the project's skill, and try the new behaviour, wrong input, and a dependency
   that fails. /guide-local says how to start services, stand-ins, AWS and Grafana.
5. If speed or load matters to a requirement, go on with /flow-load-test.
6. If something fails, find out why with /flow-debug. Never make a test weaker so that it passes.

End with what you tried, what you saw, and what you could not try here. Go on with /flow-pre-pr-review.
