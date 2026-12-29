#!/bin/sh
# Tests fever-events. "kit check" runs what its CI runs, "kit check unit" only the tests that need no Docker.
set -eu
cd "$(dirname "$0")/../../projects/fever-events"
if [ "${1:-all}" = unit ]; then
  # These two start Postgres and Redis with Testcontainers.
  exec mvn -B test -Dtest='!RedisCacheTest,!EventClientAdapterTest'
fi
exec mvn -B verify
