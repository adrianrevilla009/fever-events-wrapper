#!/bin/sh
# Docker is there only in a machine with root. Without it, local services and some tests don't work.
if ! docker info >/dev/null 2>&1; then
  echo "no Docker: kit up and the tests that need it will not work"
  exit 0
fi
docker compose version >/dev/null || { echo "Docker has no compose"; exit 1; }
echo "Docker $(docker version --format '{{.Server.Version}}'), compose $(docker compose version --short)"
