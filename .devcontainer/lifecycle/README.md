# What runs when the machine starts

`devcontainer.json` calls `run.sh` with a phase, and it runs the files of that folder in the order of their names:

| Phase | Steps |
| --- | --- |
| `on-create` | Clone the projects, create the editor's workspace |
| `post-create` | Secrets, Docker, git, GitHub, Claude Code, shell, Sonar |
| `post-start` | Fetch, try the AI's hooks, dependencies, services |
| `pre-stop` | Say what was not pushed |

**In Epi all of them run at every start,** because the home folder is new each time. So a step must be able to run twice.

**To add a step of your own,** put it in `../custom/<phase>/`, such as `../custom/post-create/25-tool.sh`. Both folders
are sorted together. Don't change the files here: `kit upgrade` replaces them.

- The last line that a step prints is its summary. Everything is in `.state/lifecycle/<phase>.log`.
- A step that fails is reported, and the next ones still run. With a line that begins with `# required`, it stops the
  start instead.
- `kit doctor` says later what is ready and what failed.
- To run a phase again: `sh .devcontainer/lifecycle/run.sh post-create`.
