#!/bin/sh
# Runs fever-events on port 8080 until you stop it, with a stand-in for the events API.
# "kit run-app real" reads the real events API. Its metrics, log and traces go to "kit up observability", if it runs.
set -eu
kit up postgres redis mocks
cd "$(dirname "$0")/../../projects/fever-events"
[ "${1:-}" = real ] || export PROVIDER_BASE_URL=http://localhost:8089/fever-provider
export LOGGING_FILE_NAME=/workspace/.state/local/logs/fever-events.log
# Any answer will do, also "not found": it means that somebody takes traces.
curl -s -o /dev/null http://localhost:4318 || export MANAGEMENT_TRACING_SAMPLING_PROBABILITY=0
exec mvn -B spring-boot:run
