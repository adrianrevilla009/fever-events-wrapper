# The tools of the machine. Epi adds sudo and Docker when the workspace has root.
FROM mcr.microsoft.com/devcontainers/base:noble

# For kit and Claude Code.
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && npm install -g @anthropic-ai/claude-code && npm cache clean --force

# GitHub's command, for pull requests and issues.
RUN apt-get update && apt-get install -y --no-install-recommends gh && rm -rf /var/lib/apt/lists/*

# A link instead of a longer PATH, which login shells would reset.
RUN ln -s /workspace/kit/kit /usr/local/bin/kit

# For the projects:
# (kit adds here what "kit add" needs)
