#!/bin/sh
# Sends {{name}} to SonarQube. "kit up sonar" starts one here.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
. ../../local/sonar/env.sh
exec mvn -B verify org.sonarsource.scanner.maven:sonar-maven-plugin:sonar -Dsonar.projectKey={{name}}
