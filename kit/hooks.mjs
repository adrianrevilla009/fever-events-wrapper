// What Claude Code and git call. A refusal explains what to do instead, because the AI reads it.
import fs from 'node:fs'
import path from 'node:path'
import { Refusal, at, branchOf, git, gitOr, project, projects, record, root, saveWindow, windowOf } from './lib.mjs'
import { nextOf, works } from './workflow.mjs'

const input = () => JSON.parse(fs.readFileSync(0, 'utf8') || '{}')

export function hook(name, approve) {
  switch (name) {
    case 'guard': return guard(input())
    case 'typed': return typed(input(), approve)
    case 'edited': return edited(input())
    case 'session': { const { session_id: session } = input(); record('session', { session }); return 0 }
    case 'commit': return commit(process.argv.slice(4))
    case 'push': return push()
    default: throw new Refusal(`There is no hook "${name}"`)
  }
}

/** Before Claude edits a file or runs a command. Anything unexpected refuses too. */
function guard(event) {
  let why
  try {
    why = event.tool_name === 'Bash' ? command(event.tool_input.command ?? '')
      : event.tool_name === 'Skill' ? void record('skill', { skill: event.tool_input.skill })
        : edit(event.tool_input.file_path ?? event.tool_input.notebook_path, event.cwd)
  } catch (error) {
    why = ['the guard failed', `The guard could not check this: ${error.message}`]
  }
  if (!why) return 0
  record('denied', { why: why[0] })
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why[1] } }))
  return 0
}

/** The real place of a file that may not exist yet, with links followed. */
function realPlace(file) {
  let there = file
  const rest = []
  while (!fs.existsSync(there)) { rest.unshift(path.basename(there)); there = path.dirname(there) }
  return path.join(fs.realpathSync(there), ...rest)
}

function locate(file, cwd = root) {
  const relative = path.relative(fs.realpathSync(root), realPlace(path.resolve(cwd, file)))
  const [first, name, ...rest] = relative.split(path.sep)
  return { relative, name: first === 'projects' && Object.hasOwn(projects(), name ?? '') ? name : undefined, inside: rest.join('/') }
}

const RECORDS = ['work.json', 'approvals.json']

function edit(file, cwd) {
  if (!file) return undefined
  const { relative, name, inside } = locate(file, cwd)
  if (relative.startsWith('.state/windows') || RECORDS.includes(path.basename(relative))) {
    return ['records', 'This file is written by kit, from what really happened. A person approves by typing /flow-approve; the rest has its own command, see: kit help']
  }
  if (relative === 'workflow.json') return ['workflow', 'Only a person changes the order of work. Show them the change that you suggest.']
  if (!name) return undefined
  const { folder, branch, frozen, protected: closed } = project(name)
  const open = windowOf(name)
  const current = branchOf(folder)
  if (!open) {
    return ['no open work', `${name} is closed for changes. Work begins with /flow-prd for a feature, /flow-fix for a bug or /flow-change for a small change, and "kit start" opens the project when it is time.`]
  }
  if (closed.includes(current) || current !== open.branch) {
    return ['wrong branch', `${name} is on "${current}", but the open work belongs on "${open.branch}". Switch to it.`]
  }
  if (frozen.some((prefix) => inside.startsWith(prefix)) && gitOr(null, folder, 'cat-file', '-e', `origin/${branch}:${inside}`) !== null) {
    return ['frozen file', `${inside} is on ${branch} already and can't be changed any more. Add a new file next to it.`]
  }
  return undefined
}

function command(text) {
  if (/\bgit\b[^|;&]*\s(commit|push)\b[^|;&]*\s(--no-verify)\b/.test(text) || /core\.hooksPath/i.test(text)) {
    return ['skipping git hooks', 'The git hooks mark commits and protect branches. Run the command without skipping them.']
  }
  if (/\bgh\s+pr\s+merge\b/.test(text) || /\bgh\s+api\b.*\/merge\b/.test(text)) return ['merging', 'A person merges. Tell them that the pull request is ready.']
  if (/\bgh\s+pr\s+(create|new)\b/.test(text)) return ['pull request without the workflow', 'Use "kit pr": it checks that the steps before it are done. See /flow-pr.']
  // Reading is fine, also with "2>/dev/null".
  const changes = text.replace(/\d?>+ *(&\d|\/dev\/null)/g, '')
  if (/\b(approvals|work|workflow)\.json|\.state\/(windows|events)/.test(changes) && /[>]|\b(rm|mv|cp|tee|sed|node|python3?|dd|truncate)\b/.test(changes)) {
    return ['records', 'These files are written by kit, from what really happened, and the order of work only changes by a person.']
  }
  if (/\bkit(\.mjs)?\s+hook\b/.test(text)) return ['calling a hook', 'Hooks are called by Claude Code and git, not by hand.']
  return undefined
}

/** After an edit: remember the file, so that a commit with it is marked. */
function edited(event) {
  const file = event.tool_input?.file_path ?? event.tool_input?.notebook_path
  if (!file) return 0
  const { name, relative, inside } = locate(file, event.cwd)
  record('edit', { file: relative })
  const open = name && windowOf(name)
  if (open && !open.touched.includes(inside)) saveWindow(name, { ...open, touched: [...open.touched, inside] })
  return 0
}

/** A command that a person typed. The AI can't get here, which is why approvals are made here. */
function typed(event, approve) {
  record('skill', { skill: event.command_name })
  if (event.command_name !== 'flow-approve') return 0
  const [id, stage] = (event.command_args ?? '').trim().split(/\s+/)
  let answer
  try { answer = approve(id, stage) } catch (error) { answer = `NOT approved. ${error.message}` }
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptExpansion', additionalContext: answer }, systemMessage: answer }))
  return 0
}

/** One line under Claude Code's input: where you are. */
export function statusline() {
  const { model } = input()
  const parts = Object.keys(projects()).map((name) => `${name}: ${branchOf(project(name).folder) || '-'}${windowOf(name) ? ' (open)' : ''}`)
  for (const item of works().filter((each) => !each.done).slice(-2)) {
    try { parts.push(`${item.id} ${nextOf(item)?.name ?? 'done'}`) } catch { parts.push(`${item.id} ?`) }
  }
  console.log([model?.display_name, ...parts].filter(Boolean).join('  |  '))
  return 0
}

const projectAt = (folder) => Object.keys(projects()).find((name) => fs.existsSync(at('projects', name)) && fs.realpathSync(at('projects', name)) === fs.realpathSync(folder))

/** prepare-commit-msg: marks a commit that Claude makes, or that has files it edited. */
function commit([message]) {
  const folder = git('.', 'rev-parse', '--show-toplevel')
  const name = projectAt(folder)
  if (!name) return 0
  const open = windowOf(name)
  const staged = git(folder, 'diff', '--cached', '--name-only', '-z').split('\0').filter(Boolean)
  if (!process.env.CLAUDECODE && !open?.touched.some((file) => staged.includes(file))) return 0
  const trailers = ['--trailer', 'AI-Assisted: yes', ...(open?.work ? ['--trailer', `Work: ${open.work}`] : [])]
  git(folder, 'interpret-trailers', '--in-place', '--if-exists', 'replace', ...trailers, path.resolve(message))
  return 0
}

/** pre-push: "<local ref> <sha> <remote ref> <sha>" on each line. */
function push() {
  const name = projectAt(git('.', 'rev-parse', '--show-toplevel'))
  const closed = name ? project(name).protected : []
  for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
    const branch = line.split(' ')[2].replace('refs/heads/', '')
    if (closed.includes(branch)) throw new Refusal(`"${branch}" of ${name} is protected here. Push a branch and open a pull request. (A person who really means it: git push --no-verify)`)
  }
  return 0
}
