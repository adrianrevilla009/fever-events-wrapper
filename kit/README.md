# kit

What is the same for every project: the commands, the workflow and the hooks. It must not name a project; `kit lint`
checks that. It needs only Node and git, and has no dependencies. Run its tests with `node --test kit/test/*.test.mjs`.

| File | What it does |
| --- | --- |
| `kit.mjs` | The commands. `kit help` lists them |
| `workflow.mjs` | The fixed order of work, from `workflow.json` |
| `hooks.mjs` | What Claude Code (`.claude/settings.json`) and git (`git-hooks/`) call |
| `ticket.mjs` | Jira and GitHub Issues |
| `local.mjs`, `doctor.mjs` | The services of `local/`, and what is ready on the machine |
| `reuse.mjs`, `stacks/`, `seed/` | Another project, another wrapper, a newer kit |
| `lint.mjs` | Finds a skill, a step or a task that points at something that is not there |
| `templates/` | The documents that `kit new`, `kit write` and `kit adr` begin with |
| `owned.json` | The files that belong to kit, here and in the rest of the repository |

## The workflow

`workflow.json` lists the steps of each kind of work, in order. A step is done when there is proof of it, not when
somebody says so:

| Kind | Done when | What takes it back |
| --- | --- | --- |
| `document` | It has no `> TODO:` left | |
| `review` | `kit review` recorded a report with `pass`, for this text or this commit | A change of the text, or a commit |
| `approval` | A person typed `/flow-approve` | A change of the text |
| `build` | The work's branch has commits, and nothing is left uncommitted | |
| `task` | `kit verify` ran the project's task and it passed | A commit |
| `pr` | `kit pr` pushed the newest commit | A commit |
| `merge` | GitHub says that it is merged | |

`kit` refuses a step while one before it is not done. What was recorded is in `docs/work/<work>/work.json`, in git, so
others see it too. To change the order, a person edits `workflow.json`. The review of what was built keeps its value
after later commits (`holds`), because the review before the pull request reads them all.

**Approvals.** Claude Code calls a hook when a person types a command, and only then. That hook writes who approved
which text, as a SHA-256. So the AI can't approve through a skill.

**The guard.** Before Claude edits a file of a project, a hook checks that work was opened for it with `kit start`, that
the project is on that work's branch, and that the file is not frozen. Work stays open for 12 hours at most. It also
refuses to merge, to open a pull request without `kit pr`, to skip the git hooks, and to edit the records.

**It keeps an honest AI on the path. It is not a lock.** A shell command can still change a file, a review can be
recorded without being a good one, and whoever can write files here can also change the guard. What really limits the
machine is Epi's network and the rights of your GitHub token. For a lock, protect `main` in GitHub's settings.

## Use it for more

- **Another project here:** `kit add <https address>` sees what it is made with (Maven, Gradle, Node, Python or Go), and
  writes its scripts, hosts and tools. Then `/flow-add-project <name>` fits them to it.
- **Another wrapper:** `kit copy <folder>` creates one with everything of kit and no projects.
- **A newer kit:** `kit upgrade <address or folder of a wrapper>` replaces what `owned.json` lists, and nothing else. So
  change those files only if every project should get the change.

## Marks and numbers

A commit gets `AI-Assisted: yes` if Claude makes it, or if it has a file that Claude edited, and `Work: …`. `kit metrics`
counts those, and the events in `.state/`, which never leave the machine.
