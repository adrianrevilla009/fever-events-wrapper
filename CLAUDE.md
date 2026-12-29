# This workspace

`projects/` has the projects, each with its own git history. This repository has what is around them: the machine, how
we work (`.claude/rules/kit-workflow.md`), and the documents of the work in `docs/`. Commit code in the project, and
documents here.

## This machine

- Only the hosts in `.epi/epi.yaml` can be reached. If a download is refused, say which host is missing. Don't look for
  a way around it.
- `/workspace` is kept when the machine stops. The home folder and Docker's images, containers and data are not.
- `kit up` starts databases, stand-ins, AWS and Grafana. See /guide-local.

## fever-events

Java 21, Spring Boot 3.2, Maven (there is no `mvnw`). It copies events from an external API that answers in XML into
Postgres, and serves them from there with Redis as a cache.

| To | Run |
| --- | --- |
| Test like the CI does, with coverage | `kit check` |
| Run only the tests that need no Docker | `kit check unit` |
| Test the running app from start to end | `kit smoke` |
| Run the app on port 8080, with a stand-in for the events API | `kit run-app` |
| See how much load the search takes | `kit load search` |
| Analyse the code with Sonar | `kit up sonar`, then `kit sonar` |

- `POST /api/v1/events/sync` fetches and stores the events. A scheduler does the same every 5 minutes.
- `GET /api/v1/events/search?starts_at=…&ends_at=…` never calls the external API.
- A push to its `main` is a deployment.
- Its own skills: /fever-java, /fever-tests, /fever-database, /fever-api and /fever-delivery. Read those that fit before
  you design or change something.
