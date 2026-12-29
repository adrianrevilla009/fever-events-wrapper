---
name: flow-add-project
description: Add another project to this workspace and fit the wrapper to it. Use when the person wants to work on one more repository here.
argument-hint: "<https address>"
---

1. Run `kit add <https address>`. It downloads the project, sees what it is made with, and writes `stacks/<name>/` and
   its part of `workspace.json`, `.epi/epi.yaml` and the `Dockerfile`. If it is there already, go on with it.
2. Read the project: its README, its pipelines, its build file, its settings and its `docker-compose.yml`. Then check:
   - `setup.sh`, `check.sh` and `run-app.sh` do what its pipeline and its README do. Run each one.
   - `smoke.sh` starts it, uses it as a user would, and stops it. It has to fail when the app is broken. Try that.
3. In `workspace.json`, set `protected` (branches that nobody pushes to), `frozen` (files that never change once they
   are on the main branch, such as migrations), `local` (the services of `local/compose.yaml` it needs), and `metrics`
   and `dashboards` if it has them.
4. In `local/`, give it what it needs: a database in `postgres/<name>.sql`, stand-ins for other systems in
   `mocks/<name>.json`, AWS resources in `localstack/init/<name>.sh`, a load test in `load/<name>/`.
5. Write what Claude has to know as skills with a short prefix of the project, at most five: how its code is built, its
   tests, its data, its API and its delivery. Only what is special, with real files as examples, and only what you have
   checked. Describe the project in `CLAUDE.md` in a few lines.
6. Hosts, secrets and tools are in `.epi/epi.yaml` and the `Dockerfile`. They count from the next start of the machine,
   and the person approves the hosts.
7. Run `kit lint`.

End with what works, what you could not try, and what the person has to add, such as secrets.
