#!/bin/sh
# GitHub's command, for pull requests and issues.
[ -n "${GH_TOKEN:-}" ] || { echo "no GH_TOKEN: pull requests and issues will not work"; exit 0; }
gh config set git_protocol https
gh config set prompt disabled
who=$(gh api user --jq .login) || { echo "GitHub refused GH_TOKEN"; exit 1; }
echo "signed in as $who"
