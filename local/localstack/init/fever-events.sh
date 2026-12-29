#!/bin/sh
# What terraform/ creates for fever-events and LocalStack can do for free. RDS, ElastiCache and ECS are not among it:
# here Postgres and Redis are the ones of compose.yaml.
set -eu
awslocal secretsmanager create-secret --name fever-events/local/db-password --secret-string fever
awslocal sns create-topic --name fever-events-local-alarms
awslocal logs create-log-group --log-group-name /ecs/fever-events-local
