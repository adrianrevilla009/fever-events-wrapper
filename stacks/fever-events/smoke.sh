#!/bin/sh
# The local test of fever-events: starts the real app with its services, uses it as a client would, and stops it.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
app=http://localhost:8080
output=/workspace/.state/local/fever-events-smoke.log
fail() { echo "FAILED: $1. The app said:"; tail -n 30 "$output"; exit 1; }
status() { curl -s -o /tmp/answer -w '%{http_code}' "$@"; }

if curl -s -o /dev/null "$app"; then echo "Something runs on port 8080 already. Stop it first"; exit 1; fi
mkdir -p "$(dirname "$output")"
setsid sh "$here/run-app.sh" >"$output" 2>&1 &
group=$!
trap 'kill -- "-$group" 2>/dev/null || true' EXIT
seconds=0
until curl -sf "$app/actuator/health" >/dev/null; do
  seconds=$((seconds + 1))
  [ $seconds -lt 180 ] || fail "it did not start in three minutes"
  kill -0 "$group" 2>/dev/null || fail "it stopped while starting"
  sleep 1
done
echo "ok: it started"

[ "$(status -X POST "$app/api/v1/events/sync")" = 204 ] || fail "sync did not answer 204"
search="$app/api/v1/events/search"
[ "$(status "$search?starts_at=2021-01-01T00:00:00&ends_at=2021-12-31T00:00:00")" = 200 ] || fail "search did not answer 200"
for title in "Concert by the sea" "Stand-up night"; do grep -q "$title" /tmp/answer || fail "search did not find $title"; done
if grep -q "Only at the door" /tmp/answer; then fail "search found an event that is not sold online"; fi
echo "ok: sync and search"

[ "$(status "$search?starts_at=2021-12-31T00:00:00&ends_at=2021-01-01T00:00:00")" = 400 ] || fail "wrong dates did not answer 400"
echo "ok: wrong dates are refused"
