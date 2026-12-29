# Shortcuts and history for bash and zsh.
KIT_HOME=/workspace
alias k=kit ks='kit status' kd='kit doctor'
alias gs='git status -sb' gl='git log --oneline --graph -20'
# Goes to a project, or to the wrapper.
p() { cd "$KIT_HOME${1:+/projects/$1}" || return; }
# Kept between starts, because the home folder is not.
HISTFILE=$KIT_HOME/.state/shell-history
HISTSIZE=20000
SAVEHIST=20000
