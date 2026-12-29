# What runs on your machine beside the projects

`kit up` starts what the projects need (`local` in `workspace.json`), `kit up <name>` one part, `kit up all` everything.
`kit services` lists what runs, `kit logs <name>` shows its log, `kit down` stops it, and `kit down --data` also deletes
its data. All of it needs a workspace with root and Docker.

| Name | Address | Give a project its own in |
| --- | --- | --- |
| `postgres` 16 | 5432, `postgres`/`postgres` | `postgres/<project>.sql`, which runs when the data is new |
| `redis` 7 | 6379 | |
| `kafka` 4 | 9092 | |
| `aws`, with LocalStack | 4566, any key and secret | `localstack/init/<project>.sh`, which runs at every start |
| `mocks`, with WireMock | 8089 | `mocks/<project>.json` |
| `observability`: Grafana, Prometheus, Loki, Tempo | 3000, 9090, and 4317 or 4318 for OpenTelemetry | `metrics` and `dashboards` in `workspace.json` |
| `sonar` | 9000, `admin`/`admin` | a task `sonar` |

`compose.yaml`, `observability/` and `sonar/` are the same in every wrapper, and `kit upgrade` replaces them.

## Load tests

`kit load <test>` runs `load/<project>/<test>.js` with k6. Options after it go to k6, such as `--env RATE=200`. While
`observability` runs, the numbers are in the dashboard **Load tests** in Grafana.

## AWS

LocalStack 4.14.0 is the last version that starts without an account. Newer ones need a token, and their free plan is
[only for non-commercial use](https://blog.localstack.cloud/localstack-single-image-next-steps/). It gets no more
updates, so use it for tests on your machine and nothing else. To change to a newer one, add the secret
`LOCALSTACK_AUTH_TOKEN` and the version in `compose.yaml`. RDS, ElastiCache, ECS and EKS are only in the paid plans.

## Jira and Sonar of your own

A secret goes in `~/.epi/secrets` on your computer, and in `.epi/epi.yaml` with the only host that may get it. In the
machine there is just a stand-in for its value. Remove the `#` before those lines in `.epi/epi.yaml`, and then:

- **Jira:** in `workspace.json`, set `"tracker": { "type": "jira", "url": "https://<company>.atlassian.net", "key":
  "<project>" }`. The secrets are `JIRA_EMAIL` and an
  [API token](https://id.atlassian.com/manage-profile/security/api-tokens) as `JIRA_TOKEN`.
- **Sonar:** set `SONAR_HOST_URL` in `.devcontainer/devcontainer.json`, and add the secret `SONAR_TOKEN`.
