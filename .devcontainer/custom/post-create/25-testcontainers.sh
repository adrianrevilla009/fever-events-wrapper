#!/bin/sh
# fever-events uses Testcontainers 1.19, which asks for a version of Docker's API that Docker 29 no longer has.
echo "api.version=1.44" >"$HOME/.docker-java.properties"
echo "Testcontainers uses version 1.44 of Docker's API"
