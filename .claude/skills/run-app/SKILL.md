---
name: run-app
description: Start fever-events and call its API, to see a change work in the real app, or to look at its logs, metrics and traces.
---

1. For logs, metrics and traces, run `kit up observability` first. Grafana is on port 3000.
2. Start `kit run-app` in the background. It starts Postgres, Redis and a stand-in for the events API. `kit run-app real`
   reads the real events API. Wait until `curl -sf http://localhost:8080/actuator/health` succeeds.
3. Load events: `curl -i -X POST http://localhost:8080/api/v1/events/sync`. It answers 204 even when the events API
   failed, so look for `sync failed` in `.state/local/logs/fever-events.log`.
4. Search: `curl "http://localhost:8080/api/v1/events/search?starts_at=2021-01-01T00:00:00&ends_at=2021-12-31T00:00:00"`.
   With the stand-in it finds two events. The third one is offline, and is not stored.
5. The stand-in, in `local/mocks/fever-events.json`, can fail: `curl -X PUT
   localhost:8089/__admin/scenarios/fever-provider/state -d '{"state":"broken"}'`, or `empty` or `slow`. Go back with
   `curl -X POST localhost:8089/__admin/scenarios/reset`.
6. Load: `kit load search`, as in /flow-load-test.
7. Stop the app when you are done.
