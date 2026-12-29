#!/bin/sh
# Who you are, for every project, and settings that prevent surprises. The home folder is new at each start.
git config --global pull.ff only
git config --global push.autoSetupRemote true
git config --global fetch.prune true
git config --global rerere.enabled true
git config --global core.excludesFile "$PWD/.devcontainer/lifecycle/gitignore"
# GIT_USER_NAME and GIT_USER_EMAIL are asked for once, or kept in this repository's own settings.
[ -z "${GIT_USER_NAME:-}" ] || git config user.name "$GIT_USER_NAME"
[ -z "${GIT_USER_EMAIL:-}" ] || git config user.email "$GIT_USER_EMAIL"
kit/kit git-settings
[ -n "$(git config user.email)" ] || exit 0
echo "commits are by $(git config user.name)"
