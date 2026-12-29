---
name: guide-local
description: What can run on this machine beside the projects, and how: databases, Kafka, AWS with LocalStack, stand-ins for other systems, Grafana, Sonar and load tests. Use when something has to run or be tried here.
---

`kit up` starts what the projects need, and `kit up <name>` one of these. `kit services` says what runs,
`kit logs <name>` what it says, and `kit down` stops everything.

| Name | What it is | Address |
| --- | --- | --- |
| `postgres`, `redis`, `kafka` | Databases and messages | 5432, 6379, 9092 |
| `aws` | S3, SQS, SNS, Lambda, DynamoDB, secrets and more, with LocalStack | 4566 |
| `mocks` | Stand-ins for the systems of others, with WireMock | 8089 |
| `observability` | Grafana with metrics, logs and traces | 3000, traces to 4317 and 4318 |
| `sonar` | SonarQube, for `kit sonar` | 9000 |

- **AWS:** `docker compose -f local/compose.yaml exec aws awslocal <service> <command>`. An app needs the endpoint
  `http://localhost:4566`, any region, and `test` as key and secret. RDS, ElastiCache, ECS and EKS are not in it.
- **A stand-in that fails:** give it states in `local/mocks/<project>.json`, and switch them with
  `curl -X PUT localhost:8089/__admin/scenarios/<name>/state -d '{"state":"broken"}'`. Go back with
  `curl -X POST localhost:8089/__admin/scenarios/reset`. What it was asked is in `/__admin/requests`.
- **Logs in Grafana:** an app that writes `.state/local/logs/<project>.log` is found as `{service_name="<project>"}`.
- **A new service:** `local/compose.yaml` belongs to kit. Suggest it there if others would use it too, or start it from
  the project's `run-app.sh`.

`local/README.md` has more, also about the licence of LocalStack.
