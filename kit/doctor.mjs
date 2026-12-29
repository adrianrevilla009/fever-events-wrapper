// What is ready on this machine. The start-up steps leave their results in .state/lifecycle.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { at, gitOr, listOf, project, projects, root, workspace } from './lib.mjs'

const works = (command, ...args) => spawnSync(command, args, { stdio: 'ignore', timeout: 15_000 }).status === 0

export function doctor() {
  const lines = []
  const say = (ok, name, help) => lines.push(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: ${help}`}`)
  for (const file of listOf('.state/lifecycle').filter((name) => name.endsWith('.failed'))) {
    for (const step of fs.readFileSync(at('.state/lifecycle', file), 'utf8').split('\n').filter(Boolean)) say(false, `start-up step ${step}`, `see .state/lifecycle/${file.replace('.failed', '.log')}`)
  }
  for (const name of Object.keys(projects())) say(fs.existsSync(project(name).folder), `project ${name}`, 'kit clone')
  say(gitOr('', root, 'config', 'user.email'), 'git knows who you are', 'git config user.name "..." && git config user.email "...", then kit git-settings')
  say(works('docker', 'info'), 'Docker', 'save the workspace with "Root and Docker"')
  say(works('claude', '--version'), 'Claude Code', 'it is not in the image')
  say(process.env.ANTHROPIC_BASE_URL || process.env.ANTHROPIC_API_KEY, 'an AI key', 'add ANTHROPIC_API_KEY to Epi')
  say(works('gh', 'api', 'user'), 'GitHub', 'add GH_TOKEN to Epi, or check its rights')
  if (workspace().tracker?.type === 'jira') say(process.env.JIRA_EMAIL && process.env.JIRA_TOKEN, 'Jira', 'add JIRA_EMAIL and JIRA_TOKEN, see local/README.md')
  console.log(lines.join('\n'))
  return lines.some((line) => line.startsWith('✗')) ? 1 : 0
}
