---
name: check
description: Test a change to fever-events and explain what failed. Use before every commit and when asked if it works.
---

1. Run `kit check`. If it says that there is no Docker, run `kit check unit` and say that `RedisCacheTest` and
   `EventClientAdapterTest` did not run.
2. If something failed, read its report in `projects/fever-events/target/surefire-reports/`, fix the cause, and run
   that test alone with `mvn -B test -Dtest=<Class>` in the project before you run everything again.
3. Never skip a test or lower the coverage limit to get it to pass.
4. Report how many tests ran and what failed.
