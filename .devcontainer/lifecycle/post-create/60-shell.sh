#!/bin/sh
# Loads shell.sh, and shell.sh in custom/ if there is one, in bash and zsh.
for file in "$HOME/.bashrc" "$HOME/.zshrc"; do
  touch "$file"
  for source in lifecycle custom; do
    line="[ ! -f '$PWD/.devcontainer/$source/shell.sh' ] || . '$PWD/.devcontainer/$source/shell.sh'"
    grep -qxF "$line" "$file" || echo "$line" >>"$file"
  done
done
echo "aliases: k, ks, kd, gs, gl, and p <project>"
