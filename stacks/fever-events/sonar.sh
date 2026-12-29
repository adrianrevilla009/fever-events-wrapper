#!/bin/sh
# Sends fever-events to SonarQube. "kit up sonar" starts one here.
set -eu
cd "$(dirname "$0")/../../projects/fever-events"
. ../../local/sonar/env.sh
exec mvn -B verify org.sonarsource.scanner.maven:sonar-maven-plugin:5.9.0.7382:sonar -Dsonar.projectKey=fever-events
