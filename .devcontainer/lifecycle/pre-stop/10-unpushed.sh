#!/bin/sh
# /workspace is kept when the machine stops, but it is the only copy of what was not pushed.
for folder in . projects/*/; do
  [ -e "$folder/.git" ] || continue
  [ -z "$(git -C "$folder" status --porcelain)" ] || echo "$folder has changes that are not committed"
  [ -z "$(git -C "$folder" log --branches --not --remotes --oneline)" ] || echo "$folder has commits that are not pushed"
done
