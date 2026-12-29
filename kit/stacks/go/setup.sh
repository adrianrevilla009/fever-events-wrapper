#!/bin/sh
# At every start of the machine: downloads what {{name}} needs.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
go mod download
