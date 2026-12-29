# {{name}}

An [Epi](https://github.com/adrianrevilla009/epi-container) configuration: a machine with our projects, their tools and
services, and a fixed way of working for Claude Code.

```sh
bin/epi workspace create {{name}} <address of this repository> --root --idle 30m
bin/epi workspace start {{name}}
bin/epi shell {{name}}        # then: claude
```

- `kit add <https address>` adds a project, and /flow-add-project fits the wrapper to it.
- `kit doctor` says what is missing on the machine, `kit status` what is open, and `kit help` lists the rest.
- [`kit/README.md`](kit/README.md) explains the workflow, [`local/README.md`](local/README.md) the services and
  [`.devcontainer/lifecycle/README.md`](.devcontainer/lifecycle/README.md) what runs at the start.
