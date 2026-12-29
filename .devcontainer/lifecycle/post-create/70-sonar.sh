#!/bin/sh
# A SonarQube or SonarCloud of yours, if you have one. "kit up sonar" starts one here instead.
if [ -z "${SONAR_HOST_URL:-}" ] || [ -z "${SONAR_TOKEN:-}" ]; then echo "no Sonar of yours: kit up sonar starts one here"; exit 0; fi
answer=$(curl -sf -u "$SONAR_TOKEN:" "$SONAR_HOST_URL/api/authentication/validate") || { echo "$SONAR_HOST_URL does not answer"; exit 1; }
case $answer in *'"valid":true'*) echo "signed in to $SONAR_HOST_URL" ;; *) echo "$SONAR_HOST_URL refused SONAR_TOKEN"; exit 1 ;; esac
