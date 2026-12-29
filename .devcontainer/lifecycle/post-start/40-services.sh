#!/bin/sh
# The services that the projects name under "local" in workspace.json.
docker info >/dev/null 2>&1 || { echo "skipped, there is no Docker"; exit 0; }
kit/kit up
