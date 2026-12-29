#!/bin/sh
# At every start of the machine: downloads what {{name}} needs.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
if [ -f package-lock.json ]; then npm ci; else npm install; fi
