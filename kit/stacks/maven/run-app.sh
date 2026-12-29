#!/bin/sh
# Runs {{name}} until you stop it.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
exec mvn -B spring-boot:run
