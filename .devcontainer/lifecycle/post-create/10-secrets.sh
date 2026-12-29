#!/bin/sh
# Says which secrets of .devcontainer/secrets.txt are missing, and what does not work without them. Never prints one.
missing=
while read -r name need what; do
  case $name in ''|'#'*) continue ;; esac
  eval "value=\${$name:-}"
  [ -z "$value" ] || continue
  echo "$name is not set ($need): $what"
  if [ "$need" = required ]; then missing="$missing $name"; fi
done <.devcontainer/secrets.txt
if [ -n "$missing" ]; then echo "missing:$missing"; exit 1; fi
echo "nothing required is missing"
