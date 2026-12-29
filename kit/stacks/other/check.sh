#!/bin/sh
# Every test of {{name}}, as its pipeline runs them.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
echo "Write here how {{name}} is tested"; exit 1
