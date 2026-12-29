// Checks what nothing else would notice: a skill, a step or a task that points at something that is not there.
import fs from 'node:fs'
import path from 'node:path'
import { at, listOf, projects, readJson, root, workspace } from './lib.mjs'
import { files, owned } from './reuse.mjs'

const FIELDS = ['name', 'description', 'argument-hint', 'disable-model-invocation', 'user-invocable', 'allowed-tools', 'paths', 'tools', 'model']
const COMMANDS = [
  'help', 'status', 'steps', 'new', 'write', 'review', 'start', 'finish', 'verify', 'pr', 'done', 'adr', 'ticket', 'up', 'down', 'services', 'logs',
  'load', 'doctor', 'add', 'copy', 'upgrade', 'metrics', 'lint', 'clone', 'each', 'git-settings', 'statusline', 'hook',
]
const KINDS = ['document', 'approval', 'review', 'build', 'task', 'pr', 'merge']

function workflowProblems(skills) {
  const problems = []
  const say = (text) => problems.push(`workflow.json: ${text}`)
  const { steps, flows } = readJson(at('workflow.json'), { steps: {}, flows: {} })
  for (const [name, step] of Object.entries(steps)) {
    if (!KINDS.includes(step.kind)) say(`${name} has the unknown kind "${step.kind}"`)
    if (!['approval', 'merge'].includes(step.kind) && !skills.includes(step.skill)) say(`${name} needs the skill /${step.skill}`)
    for (const skill of Object.values(step.skills ?? {})) if (!skills.includes(skill)) say(`${name} needs the skill /${skill}`)
    if (step.kind === 'document' && !fs.existsSync(at('kit/templates', `${name}.md`))) say(`${name} needs kit/templates/${name}.md`)
    if (['approval', 'review'].includes(step.kind) && step.of !== 'code' && steps[step.of]?.kind !== 'document') say(`${name} is about "${step.of}", which is not a document`)
    if (step.kind === 'task') for (const [project, { tasks = {} }] of Object.entries(projects())) if (!tasks[step.task]) say(`${name} needs a task "${step.task}" in ${project}`)
  }
  for (const [flow, names] of Object.entries(flows)) {
    names.forEach((name, i) => {
      const step = steps[name]
      if (!step) { say(`${flow} has the unknown step "${name}"`); return }
      if (['approval', 'review'].includes(step.kind) && step.of !== 'code' && !names.slice(0, i).includes(step.of)) say(`in ${flow}, ${name} comes before ${step.of}`)
    })
    for (const kind of ['build', 'pr', 'merge']) if (names.filter((name) => steps[name]?.kind === kind).length !== 1) say(`${flow} needs exactly one step of the kind ${kind}`)
  }
  return problems
}

export function lint() {
  const skills = listOf('.claude/skills')
  const agents = listOf('.claude/agents').map((file) => file.replace(/\.md$/, ''))
  const problems = workflowProblems(skills)
  const tasks = new Set(Object.values(projects()).flatMap((each) => Object.keys(each.tasks ?? {})))
  for (const [name, each] of Object.entries(projects())) {
    if (!/^https:\/\//.test(each.url ?? '')) problems.push(`workspace.json: ${name} needs an https url`)
    for (const [task, line] of Object.entries(each.tasks ?? {})) {
      const script = line.split(' ').find((word) => word.startsWith('stacks/'))
      if (script && !fs.existsSync(at(script))) problems.push(`workspace.json: the task ${task} needs ${script}`)
      if (COMMANDS.includes(task)) problems.push(`workspace.json: ${task} is a command of kit, so it can't be a task`)
    }
  }
  if (!['github', 'jira'].includes(workspace().tracker?.type ?? 'github')) problems.push('workspace.json: the type of "tracker" is github or jira')

  const own = files(root, owned())
  const texts = [
    ...files(root, ['.claude/skills', '.claude/agents', '.claude/rules', 'kit/templates', 'stacks', 'local']).filter((file) => file.endsWith('.md')),
    'CLAUDE.md', 'README.md', 'kit/README.md',
  ]
  for (const file of texts) {
    if (!fs.existsSync(at(file))) { problems.push(`${file} is missing`); continue }
    const text = fs.readFileSync(at(file), 'utf8')
    const name = file.match(/^\.claude\/skills\/([^/]+)\/SKILL\.md$/)?.[1] ?? file.match(/^\.claude\/agents\/(.+)\.md$/)?.[1]
    if (name) {
      const head = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
      const fields = Object.fromEntries([...head.matchAll(/^([a-z-]+): *(.*)$/gm)].map((found) => [found[1], found[2]]))
      if (fields.name !== name) problems.push(`${file}: its name should be ${name}`)
      if (!fields.description || fields.description.length > 400) problems.push(`${file}: needs a description of up to 400 characters`)
      for (const field of Object.keys(fields)) if (!FIELDS.includes(field)) problems.push(`${file}: unknown field ${field}`)
    }
    for (const [, used] of text.matchAll(/(?<![\w./*-])\/((?:flow|guide)-[a-z-]*[a-z])(?![\w*-])/g)) if (!skills.includes(used)) problems.push(`${file}: there is no skill /${used}`)
    for (const [, used] of text.matchAll(/`(reviewer-[a-z-]+)`/g)) if (!agents.includes(used)) problems.push(`${file}: there is no reviewer ${used}`)
    for (const [, used] of text.matchAll(/`kit ([a-z][a-z-]*)/g)) if (!COMMANDS.includes(used) && !tasks.has(used) && !own.includes(file)) problems.push(`${file}: there is no "kit ${used}"`)
    for (const [, link] of text.matchAll(/\]\((?!https?:|#)([^)#]+)[^)]*\)/g)) if (!file.startsWith('kit/templates') && !fs.existsSync(path.resolve(path.dirname(at(file)), link))) problems.push(`${file}: ${link} is not there`)
  }
  // What is shared must stay so, to be used for the next project as it is. A short name such as "api" is also a word.
  for (const name of Object.keys(projects()).filter((each) => /[-_.]/.test(each) || each.length > 7)) {
    for (const file of own) if (fs.readFileSync(at(file), 'utf8').includes(name)) problems.push(`${file}: is for every project, but names ${name}`)
  }

  problems.forEach((problem) => console.log(problem))
  console.log(problems.length ? `${problems.length} problems` : `All good: ${skills.length} skills, ${agents.length} reviewers, ${Object.keys(projects()).length} projects`)
  return problems.length ? 1 : 0
}
