# The wrapper for fever-events

An [Epi](https://github.com/adrianrevilla009/epi-container) configuration: a machine with
[fever-events](https://github.com/adrianrevilla009/fever-events), its tools and services, and a fixed way of working for
Claude Code. Everything but the parts about fever-events is made to be used for other projects too.

## Start

Put these in `~/.epi/secrets` first:

- `ANTHROPIC_API_KEY=…`, for Claude Code.
- `GIT_TOKEN_GITHUB_COM=…`, a GitHub token that can read and write the contents of this repository and fever-events.
- `GH_TOKEN=…`, for pull requests and issues. It can be the same token, with write access to those two as well.

```sh
bin/epi workspace create fever https://github.com/adrianrevilla009/fever-events-wrapper --root --idle 30m
bin/epi workspace start fever                # asks you to approve the hosts of .epi/epi.yaml
bin/epi shell fever                          # then: claude
bin/epi ssh fever -L 8080:localhost:8080 -L 3000:localhost:3000     # the app and Grafana
```

On the first start, tell git who you are, in `/workspace`: `git config user.name "…" && git config user.email "…"`, and
then run `kit git-settings`. It is kept, and used for the projects too. `kit doctor` says what else is missing.

`--root` is for Docker: the services, and the tests that use them. It lets what runs in the machine take control of your
computer, so add only projects that you trust. Without it, `kit check unit` still works.

## Work

Tell Claude what you need, or type a command. The order is always the same, and `kit` refuses to skip a step:

| Kind of work | Steps |
| --- | --- |
| **Feature** | `/flow-prd`, review, you approve → `/flow-tdr`, review, you approve → `/flow-plan`, review, you approve → `/flow-implement`, review → `/flow-local-test` → `/flow-pre-pr-review` → `/flow-pr` → `/flow-pr-review` → you merge |
| **Bug** | `/flow-fix`, which begins with the cause → `/flow-local-test` → `/flow-pre-pr-review` → `/flow-pr` → `/flow-pr-review` → you merge |
| **Small change** | `/flow-change` → the same as a bug |

At any time:

| To | Type |
| --- | --- |
| See what is open and what comes next | `/flow-next` |
| Decide something for the long term | `/flow-adr`, `/flow-adr-review` |
| Create a task, story, bug or subtask | `/flow-ticket`, in GitHub, or in Jira [once it is set up](local/README.md#jira-and-sonar-of-your-own) |
| Find a cause, or doubt a claim | `/flow-debug`, `/flow-falsify` |
| Measure speed | `/flow-load-test` |
| Deal with comments and red pipelines | `/flow-answer-review`, `/flow-ci` |
| Get better | `/flow-retro`, `/flow-metrics` |
| Add another project | `/flow-add-project` |

## What is where

| Folder | What it has | Shared |
| --- | --- | --- |
| [`.devcontainer/lifecycle/`](.devcontainer/lifecycle/README.md) | What runs at the start, step by step. Your own steps go in `.devcontainer/custom/` | yes |
| `.devcontainer/Dockerfile`, `.epi/epi.yaml` | The tools of the machine, its size, hosts and secrets | |
| [`local/`](local/README.md) | Databases, Kafka, AWS, stand-ins, Grafana, Sonar and load tests | the services, not what a project puts in them |
| `workflow.json` | The order of the steps | |
| `workspace.json`, `stacks/` | The projects, and how to test and run each | |
| [`kit/`](kit/README.md) | The commands, the workflow, the guard, tickets and templates | yes |
| `.claude/skills/flow-*`, `guide-*`, `.claude/agents/` | The way of working, and the reviewers | yes |
| `.claude/skills/fever-*`, `check`, `run-app` | What Claude has to know about fever-events | |
| `docs/work/`, `docs/adr/` | The documents of each work, and the decisions | |

What is shared can go to [another project or another wrapper](kit/README.md#use-it-for-more), and be updated there.
