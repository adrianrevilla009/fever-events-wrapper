#!/bin/sh
# Asks the servers what is new. It never changes your branches.
failed=0
for folder in projects/*/; do
  [ -d "$folder/.git" ] || continue
  git -C "$folder" fetch --quiet --prune || { echo "could not fetch $folder"; failed=1; }
  behind=$(git -C "$folder" rev-list --count 'HEAD..@{upstream}' 2>/dev/null || echo 0)
  [ "$behind" = 0 ] || echo "$folder is $behind commits behind"
done
[ $failed = 1 ] || echo "fetched"
exit $failed
