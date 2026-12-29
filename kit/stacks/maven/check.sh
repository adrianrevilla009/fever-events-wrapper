#!/bin/sh
# Every test of {{name}}, as its pipeline runs them.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
exec mvn -B verify
