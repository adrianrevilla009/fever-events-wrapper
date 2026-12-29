---
name: guide-github
description: How commits, branches and pull requests are written here. Use before a commit, or when writing a pull request.
user-invocable: false
---

**Commits.** One subject each, and the project works after each. The first line is `type(project): what it does`, up to
72 characters, with one of `feature`, `fix`, `refactor`, `test`, `docs` or `build`. The text below says why, if the
change does not. Hooks add who helped (`AI-Assisted`) and the work's number. Don't add or remove those lines, and never
skip the hooks.

**Branches.** `kit start` names them. Don't rewrite history that somebody else may have.

**Pull requests.** One subject, and small enough to read at once. The title follows the same form. The description has:

1. **What and why**, in two or three sentences, for somebody who does not know the work.
2. **How to look at it:** where to begin, and what is only moved or generated.
3. **How it was tested:** what you really ran, and with which result. Name what you did not test.
4. **Risk:** what could go wrong after the merge, and how to go back.
