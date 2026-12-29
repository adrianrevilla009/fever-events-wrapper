// The commands behind the skills. "kit help" lists them.
import fs from 'node:fs'
import path from 'node:path'
import { hook, statusline } from './hooks.mjs'
import { lint } from './lint.mjs'
import { down, load, logs, services, up } from './local.mjs'
import { doctor } from './doctor.mjs'
import {
  Refusal, at, branchOf, closeWindow, events, gitOr, isClean, project, projects, record, root, run, runTask, windowOf, git,
} from './lib.mjs'
import { add, copy, upgrade } from './reuse.mjs'
import { ticket } from './ticket.mjs'
import { approve, create, decide, decisions, describe, finish, pullRequest, review, showSteps, start, verify, works, write } from './workflow.mjs'

const HELP = `kit <command>

Work, in the fixed order of workflow.json
  status                          What is open, and the next step of each piece of work
  steps [work]                    The order of the steps, or how far a piece of work is
  new feature|fix|change "<title>" [project] [--ticket KEY]
  write <work> <document>         Begins the next document: prd, tdr, plan or diagnosis
  review <work> <step> pass|changes <report file>
  start <work>                    Opens the project for changes, on the work's branch
  finish [project]                Closes it again
  verify <work> [step]            Runs the tests and the local test, and remembers the commit that passed
  pr <work> --title "<title>" --body <file>    Pushes, and opens or updates the pull request
  done <work>                     After a person merged it
  adr "<title>"                   A new decision in docs/adr

Tickets, in Jira or GitHub Issues
  ticket new "<title>" [--type story|task|bug|subtask] [--parent KEY] [--body <file>] [--project <name>]
  ticket show <key>   ticket comment <key> --body <file>   ticket move <key> "<status>"

This machine
  up [service...|all]   down [--data]   services   logs [service]     See local/README.md
  load [project] <test> [k6 options]    A load test of local/load
  doctor                          What is ready on this machine, and what is missing
  <task> [project] [arguments]    A project's own task, such as "kit check". See workspace.json

The wrapper
  add <https address> [name] [--stack <stack>] [--branch <branch>]    Another project here
  copy <folder> [name]            A new wrapper for something else
  upgrade <folder or address> [branch or tag]    Takes a newer kit from another wrapper
  metrics [days]                  How the wrapper and the AI are used
  lint                            Checks that everything fits together
`

function clone() {
  for (const name of Object.keys(projects())) {
    const { folder, url, branch } = project(name)
    if (fs.existsSync(folder)) continue
    fs.mkdirSync(path.dirname(folder), { recursive: true })
    if (run('git', ['clone', '--branch', branch, '--', url, folder])) throw new Refusal(`Could not clone ${url}`)
  }
  console.log(`projects: ${Object.keys(projects()).join(', ') || 'none yet, see kit add'}`)
}

function status() {
  for (const name of Object.keys(projects())) {
    const { folder } = project(name)
    const open = windowOf(name)
    if (!fs.existsSync(folder)) { console.log(`${name}: not downloaded, run: kit clone`); continue }
    console.log(`${name}: on ${branchOf(folder) || 'no branch'}, ${isClean(folder) ? 'all committed' : 'with changes that are not committed'}, ${open ? `open for ${open.work}` : 'closed for changes'}`)
  }
  const all = works().filter((item) => !item.done)
  for (const item of all) console.log(`${item.name} (${item.flow}, ${item.project}): ${describe(item)}`)
  for (const { name, status: state } of decisions().filter((each) => each.status !== 'accepted')) console.log(`docs/adr/${name}: ${state}`)
  if (!all.length) console.log('No open work. Begin with /flow-prd for a feature, /flow-fix for a bug or /flow-change for a small change.')
}

/** Every task of every project, as in "kit each setup". One that fails does not stop the others. */
function each(task) {
  let failed = 0
  for (const name of Object.keys(projects())) {
    const chosen = project(name)
    if (chosen.tasks[task] && runTask(chosen, task)) { console.log(`${name}: ${task} failed`); failed = 1 }
  }
  return failed
}

/** Git's settings of each project: who you are, and the hooks that mark commits. */
function gitSettings() {
  const identity = ['user.name', 'user.email'].map((key) => [key, gitOr('', root, 'config', key)])
  if (identity.some(([, value]) => !value)) console.log(`Git does not know who you are. In ${root}, run once: git config user.name "..." && git config user.email "...", then: kit git-settings`)
  for (const name of Object.keys(projects())) {
    const { folder } = project(name)
    if (!fs.existsSync(folder)) continue
    for (const [key, value] of identity) if (value) git(folder, 'config', key, value)
    const own = gitOr('', folder, 'config', '--local', 'core.hooksPath')
    if (own && own !== at('kit/git-hooks')) console.log(`${name} has git hooks of its own, so its commits are not marked`)
    else git(folder, 'config', 'core.hooksPath', at('kit/git-hooks'))
  }
}

function metrics(days) {
  const since = Date.now() - days * 864e5
  const recent = events().filter((event) => Date.parse(event.at) >= since)
  const count = (list, key) => Object.entries(list.reduce((all, one) => ({ ...all, [key(one)]: (all[key(one)] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])
  const of = (kind) => recent.filter((event) => event.kind === kind)
  const table = (title, rows) => console.log(`\n## ${title}\n\n${rows.length ? rows.map(([name, value]) => `- ${name}: ${value}`).join('\n') : 'Nothing yet.'}`)
  console.log(`# The last ${days} days`)
  table('Use', [['Claude Code sessions', new Set(of('session').map((e) => e.session)).size], ['Files edited by Claude', new Set(of('edit').map((e) => e.file)).size]])
  table('Skills', count(of('skill'), (e) => e.skill))
  table('Reviews', count(of('review'), (e) => `${e.step}, ${e.verdict}`))
  table('Tests before a pull request', count(of('verify'), (e) => `${e.step}, ${e.passed ? 'passed' : 'failed'}`))
  table('Refused by the guard', count(of('denied'), (e) => e.why))
  const commits = Object.keys(projects()).filter((name) => fs.existsSync(project(name).folder)).map((name) => {
    const log = gitOr('', project(name).folder, 'log', '--all', '--no-merges', `--since=${new Date(since).toISOString()}`, '--format=%(trailers:key=AI-Assisted,valueonly,separator=%x2C)|').split('|').map((line) => line.trim())
    log.pop()
    return [name, `${log.filter((line) => line === 'yes').length} of ${log.length} commits`]
  })
  table('Commits with help from the AI', commits)
  const took = (from, to) => (from && to ? `${((Date.parse(to) - Date.parse(from)) / 864e5).toFixed(1)} days` : 'not there yet')
  table('Work', works().map((item) => [item.name, `created to plan approved: ${took(item.created, item.approvals?.plan?.at)}, to done: ${took(item.created, item.done)}`]))
}

async function main([command, ...args]) {
  switch (command) {
    case undefined: case 'help': case '--help': console.log(HELP); return 0
    case 'status': status(); return 0
    case 'steps': showSteps(args); return 0
    case 'new': create(args); return 0
    case 'write': write(args); return 0
    case 'review': review(args.map((value, i) => (i === 3 ? path.resolve(process.env.KIT_CWD || process.cwd(), value) : value))); return 0
    case 'start': start(args); return 0
    case 'finish': {
      const { name } = project(args[0])
      closeWindow(name); record('finish', { project: name }); console.log(`${name} is closed for changes.`); return 0
    }
    case 'verify': verify(args); return 0
    case 'pr': pullRequest(args); return 0
    case 'done': finish(args); return 0
    case 'adr': decide(args); return 0
    case 'ticket': return ticket(args)
    case 'up': return up(args)
    case 'down': return down(args)
    case 'services': return services()
    case 'logs': return logs(args)
    case 'load': return load(args)
    case 'doctor': return doctor()
    case 'add': return add(args)
    case 'copy': return copy(args)
    case 'upgrade': return upgrade(args)
    case 'metrics': metrics(Number(args[0]) || 30); return 0
    case 'lint': return lint()
    case 'clone': clone(); return 0
    case 'each': return each(args[0])
    case 'git-settings': gitSettings(); return 0
    case 'statusline': return statusline()
    case 'hook': return hook(args[0], approve)
  }
  // A project's own task. The first argument is the project only if there is one with that name.
  const named = Object.hasOwn(projects(), args[0] ?? '')
  const chosen = project(named ? args[0] : undefined)
  if (!Object.hasOwn(chosen.tasks, command)) throw new Refusal(`There is no command or task "${command}". See: kit help`)
  return runTask(chosen, command, named ? args.slice(1) : args)
}

try {
  process.exitCode = await main(process.argv.slice(2))
} catch (error) {
  if (!(error instanceof Refusal)) throw error
  console.error(error.message)
  process.exitCode = 1
}
