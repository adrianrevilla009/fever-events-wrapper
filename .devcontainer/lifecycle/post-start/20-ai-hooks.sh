#!/bin/sh
# Tries the hooks that keep the AI on the path. A guard that is silently off is worse than none.
refused=$(echo '{"tool_name":"Bash","tool_input":{"command":"gh pr merge 1"}}' | kit/kit hook guard)
case $refused in *'"deny"'*) ;; *) echo "the guard does not refuse"; exit 1 ;; esac
for hook in guard typed edited session; do
  grep -q "hook $hook" .claude/settings.json || { echo ".claude/settings.json does not call the hook $hook"; exit 1; }
done
for file in kit/kit kit/git-hooks/*; do [ -x "$file" ] || { echo "$file can't be run"; exit 1; }; done
echo "the guard works"
