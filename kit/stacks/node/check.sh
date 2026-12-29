#!/bin/sh
# Every test of {{name}}, as its pipeline runs them.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
npm run --if-present lint
npm run --if-present build
exec npm test
