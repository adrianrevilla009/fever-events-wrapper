#!/bin/sh
# At every start of the machine: downloads what Maven needs.
set -eu
cd "$(dirname "$0")/../../projects/fever-events"
mvn -B -q dependency:go-offline
