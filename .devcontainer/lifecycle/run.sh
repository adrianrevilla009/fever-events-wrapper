#!/bin/sh
# Runs the steps of one phase in the order of their names: "sh .devcontainer/lifecycle/run.sh post-start".
# They are in lifecycle/<phase>/ (the same everywhere) and custom/<phase>/ (only here). See README.md.
cd "$(dirname "$0")/../.." || exit 1
phase=$1
# Epi puts this repository at /workspace. Other tools may put it elsewhere.
[ -e /workspace ] || sudo ln -s "$PWD" /workspace
state=.state/lifecycle
mkdir -p "$state"
log=$state/$phase.log
: >"$log"
rm -f "$state/$phase.failed"
for step in $(for file in .devcontainer/lifecycle/"$phase"/*.sh .devcontainer/custom/"$phase"/*.sh; do
  [ -f "$file" ] && echo "$(basename "$file") $file"
done | sort | cut -d' ' -f2); do
  name=$phase/$(basename "$step" .sh)
  began=$(date +%s)
  echo "== $name" >>"$log"
  if sh "$step" >"$state/output" 2>&1 </dev/null; then mark=✓; else mark=✗; fi
  cat "$state/output" >>"$log"
  # The last line of what a step says is its summary.
  echo "$mark $name ($(($(date +%s) - began))s) $(grep -v '^Picked up ' "$state/output" | tail -n 1)"
  if [ $mark = ✗ ]; then
    echo "$name" >>"$state/$phase.failed"
    tail -n 15 "$state/output" | sed 's/^/    /'
    # Without a required step nothing else makes sense. Others are only reported, so that you still get a machine.
    if grep -q '^# required' "$step"; then exit 1; fi
  fi
done
rm -f "$state/output"
