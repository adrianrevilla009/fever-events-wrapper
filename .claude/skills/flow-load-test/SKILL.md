---
name: flow-load-test
description: Measure how the app holds up under load, and find what limits it. Use when a requirement names speed or load, before and after a change that could make things slower, or when asked how much the app can take.
argument-hint: "<what to measure>"
---

1. Say what has to be true, with numbers from the PRD: how many requests in a second, for how long, and how fast.
2. Look in `local/load/` for a test that fits. A new one goes in the project's folder there. It has `thresholds`, so that
   it can fail, and data that is different each time, so that a cache does not answer everything.
3. Start the app and `kit up observability`. Fill the database with as much data as in production, or say that you
   didn't: a query on ten rows is always fast.
4. Run it on the main branch first, then on the change, twice each: `kit load <test>`. Change nothing else in between.
5. Look at the dashboard **Load tests** in Grafana, on port 3000, beside the one of the project. Find what is full
   first: CPU, database connections, threads or memory.
6. Report a small table with before and after, what limits it, and one suggestion.

The test and the app share this machine, so the numbers only compare two versions here. They don't say what production
can take. Never aim a load test at a system that is not on this machine.
