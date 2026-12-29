#!/bin/sh
# At every start of the machine: downloads what {{name}} needs.
set -eu
cd "$(dirname "$0")/../../projects/{{name}}"
[ -d .venv ] || python3 -m venv .venv
if [ -f requirements.txt ]; then .venv/bin/pip install -q -r requirements.txt; else .venv/bin/pip install -q -e .; fi
.venv/bin/pip install -q pytest
