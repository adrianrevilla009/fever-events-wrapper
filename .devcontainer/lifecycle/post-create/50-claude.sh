#!/bin/sh
# Claude Code keeps its settings, its memory and your conversations in CLAUDE_CONFIG_DIR, which is kept between starts.
folder=${CLAUDE_CONFIG_DIR:-$HOME/.claude}
mkdir -p "$folder"
chmod 700 "$folder"
version=$(claude --version) || { echo "Claude Code is not in the image"; exit 1; }
echo "$version, with $(ls .claude/skills | wc -l | tr -d ' ') skills and $(ls .claude/agents | wc -l | tr -d ' ') reviewers"
