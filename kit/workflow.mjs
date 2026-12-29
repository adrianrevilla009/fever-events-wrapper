// The fixed order of work. workflow.json says which steps there are; this decides which of them are done.
// Nothing is done because somebody says so: a document is there, a text was approved, a task passed on this commit.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {
  Refusal, at, branchOf, closeWindow, git, gitOr, hash, isClean, listOf, need, nextNumber, options, project, readJson,
  record, root, run, runTask, saveWindow, slug, template, today, windowOf, writeJson,
} from './lib.mjs'

export const workflow = () => readJson(at('workflow.json'))

export function works() {
  return listOf('docs/work').filter((name) => /^\d{3}-/.test(name)).sort().map((name) => {
    const folder = at('docs/work', name)
    return { ...readJson(path.join(folder, 'work.json'), {}), id: name.slice(0, 3), name, folder }
  })
}
export function work(id) {
  const found = works().find((each) => each.name === id || each.id === String(need(id, 'the number of the work')).padStart(3, '0'))
  if (!found) throw new Refusal(`There is no work "${id}". See: kit status`)
  return found
}
function save(item, change) {
  const { id, name, folder, ...kept } = item
  writeJson(path.join(folder, 'work.json'), { ...kept, ...change })
  return work(id)
}

const documentOf = (item, name) => path.join(item.folder, `${name}.md`)
const place = (item) => path.relative(root, item.folder)
const headOf = (item) => (item.branch ? gitOr('', project(item.project).folder, 'rev-parse', '--verify', '-q', `refs/heads/${item.branch}`) : '')
const stepsOf = (item) => {
  const { flows } = workflow()
  if (!Object.hasOwn(flows, item.flow)) throw new Refusal(`${item.name}: there is no flow "${item.flow}" in workflow.json`)
  return flows[item.flow]
}

/** What keeps a step from being done, or undefined if it is done. */
export function missing(item, name) {
  const step = workflow().steps[name]
  const { folder, branch: base } = project(item.project)
  const dirty = () => branchOf(folder) === item.branch && !isClean(folder) && 'there are changes that are not committed'
  switch (step.kind) {
    case 'document': {
      const file = documentOf(item, name)
      if (!fs.existsSync(file)) return `${name}.md is not written yet`
      const open = fs.readFileSync(file, 'utf8').match(/^> TODO:.*$/gm)
      return open ? `${name}.md still has ${open.length} parts to fill in` : undefined
    }
    case 'approval': {
      const given = item.approvals?.[step.of]
      if (!given) return `${step.of}.md is not approved`
      return given.sha256 === hash(documentOf(item, step.of)) ? undefined : `${step.of}.md was changed after its approval`
    }
    case 'review': {
      const given = item.reviews?.[name]
      if (!given) return 'there is no review yet'
      if (given.verdict !== 'pass') return 'the review asks for changes'
      if (step.of !== 'code') return given.sha256 === hash(documentOf(item, step.of)) ? undefined : `${step.of}.md was changed after its review`
      if (step.holds) return gitOr(null, folder, 'merge-base', '--is-ancestor', given.commit, headOf(item)) === null ? 'the reviewed commit is gone' : undefined
      return dirty() || (given.commit === headOf(item) ? undefined : 'there are commits after the review')
    }
    case 'build':
      if (!headOf(item)) return 'nothing is built yet'
      if (git(folder, 'rev-list', '--count', `origin/${base}..${headOf(item)}`) === '0' && !item.pr) return 'there is no commit yet'
      return dirty() || undefined
    case 'task': {
      const given = item.runs?.[name]
      if (!given) return `"${step.task}" has not passed yet`
      return dirty() || (given.commit === headOf(item) ? undefined : `there are commits after "${step.task}" passed`)
    }
    case 'pr':
      if (!item.pr) return 'there is no pull request yet'
      return item.pr.commit === headOf(item) ? undefined : 'the pull request does not have the newest commits'
    case 'merge': return item.done ? undefined : 'it is not merged yet'
    default: throw new Refusal(`workflow.json: ${name} has the unknown kind "${step.kind}"`)
  }
}

export function nextOf(item) {
  if (item.done) return undefined
  const name = stepsOf(item).find((each) => missing(item, each))
  return name && { name, why: missing(item, name), ...workflow().steps[name] }
}

const howTo = (item, step) => (step.kind === 'approval' ? `a person reads ${step.of}.md and types: /flow-approve ${item.id} ${step.of}`
  : step.kind === 'merge' ? `a person merges ${item.pr?.url ?? 'the pull request'}, then: kit done ${item.id}` : `/${step.skills?.[item.flow] ?? step.skill} ${item.id}`)
export function describe(item) {
  const step = nextOf(item)
  const all = stepsOf(item)
  return step ? `step ${all.indexOf(step.name) + 1} of ${all.length}, ${step.name}: ${step.why}. Next: ${howTo(item, step)}` : 'done'
}

/** Everything before this step has to be done. This is what keeps the order. */
function requireBefore(item, name) {
  const all = stepsOf(item)
  if (!all.includes(name)) throw new Refusal(`"${name}" is not a step of a ${item.flow}. Its steps: ${all.join(', ')}`)
  if (item.done) throw new Refusal(`${item.name} is done`)
  const step = nextOf(item)
  if (step && all.indexOf(step.name) < all.indexOf(name)) {
    throw new Refusal(`${item.name}: "${name}" comes later. First ${step.name}: ${step.why}. ${howTo(item, step)}`)
  }
}
const stepOfKind = (item, kind) => stepsOf(item).find((name) => workflow().steps[name].kind === kind)

// The commands

export function create([flow, title, ...more]) {
  const { flows, steps } = workflow()
  if (!Object.hasOwn(flows, flow ?? '')) throw new Refusal(`Say what it is: ${Object.keys(flows).join(', ')}. For example: kit new feature "Gift cards"`)
  const { found, rest } = options(more, 'ticket')
  const name = `${nextNumber(works().map((item) => item.name))}-${need(slug(need(title, 'a title')), 'a title with letters')}`
  writeJson(at('docs/work', name, 'work.json'), { title, flow, project: project(rest[0]).name, ...found, created: new Date().toISOString() })
  const item = work(name)
  console.log(`${place(item)} is a new ${flow}`)
  if (steps[flows[flow][0]].kind === 'document') write([item.id, flows[flow][0]])
  else console.log(describe(item))
}

export function write([id, name]) {
  const item = work(id)
  if (workflow().steps[name]?.kind !== 'document') throw new Refusal(`Say which document: ${stepsOf(item).filter((each) => workflow().steps[each].kind === 'document').join(', ')}`)
  requireBefore(item, name)
  const file = documentOf(item, name)
  if (fs.existsSync(file)) throw new Refusal(`${path.relative(root, file)} is there already. Edit it`)
  fs.writeFileSync(file, template(name, { title: item.title, date: today() }))
  console.log(`Fill in ${path.relative(root, file)}`)
}

export function review([id, name, verdict, report]) {
  const item = work(id)
  const step = workflow().steps[name]
  if (step?.kind !== 'review') throw new Refusal(`Say which review: ${stepsOf(item).filter((each) => workflow().steps[each].kind === 'review').join(', ')}`)
  if (!['pass', 'changes'].includes(verdict)) throw new Refusal('Say the result: pass or changes')
  requireBefore(item, name)
  const text = fs.readFileSync(need(report, 'the file with the report'), 'utf8').trim()
  if (text.length < 80) throw new Refusal('The report has to say what was checked and what was found')
  const what = step.of === 'code' ? { commit: headOf(item) } : { sha256: hash(documentOf(item, step.of)) }
  fs.mkdirSync(path.join(item.folder, 'reviews'), { recursive: true })
  fs.writeFileSync(path.join(item.folder, 'reviews', `${name}.md`), `${text}\n`)
  record('review', { work: item.name, step: name, verdict })
  console.log(`${name}: ${verdict}. ${describe(save(item, { reviews: { ...item.reviews, [name]: { verdict, at: new Date().toISOString(), ...what } } }))}`)
}

/** Only the hook calls this, for a command that a person typed. */
export function approve(id, name) {
  if (id === 'adr') return approveDecision(name)
  const item = work(id)
  const step = stepsOf(item).find((each) => workflow().steps[each].kind === 'approval' && workflow().steps[each].of === name)
  if (!step) throw new Refusal(`Say what you approve: /flow-approve ${item.id} <document>, or /flow-approve adr <number>`)
  requireBefore(item, step)
  const open = fs.readFileSync(documentOf(item, name), 'utf8').match(/^- \[ \] \*\*Question.*$/gm)
  if (open) throw new Refusal(`${name}.md still has open questions:\n${open.join('\n')}`)
  const given = { by: person(), at: new Date().toISOString(), sha256: hash(documentOf(item, name)) }
  record('approve', { work: item.name, step: name })
  return `${item.name}: ${name} approved by ${given.by}. ${describe(save(item, { approvals: { ...item.approvals, [name]: given } }))}`
}
const person = () => gitOr('', root, 'config', 'user.name') || 'the person at this machine'

export function decide([title]) {
  const file = `docs/adr/${nextNumber(listOf('docs/adr'), 4)}-${need(slug(need(title, 'a title')), 'a title with letters')}.md`
  fs.mkdirSync(at('docs/adr'), { recursive: true })
  fs.writeFileSync(at(file), template('adr', { title, date: today() }))
  console.log(`Fill in ${file}`)
}
export function decisions() {
  const approvals = readJson(at('docs/adr/approvals.json'), {})
  return listOf('docs/adr').filter((name) => /^\d{4}-.*\.md$/.test(name)).sort().map((name) => ({
    name, status: !approvals[name] ? 'proposed' : approvals[name].sha256 === hash(at('docs/adr', name)) ? 'accepted' : 'changed after it was accepted',
  }))
}
function approveDecision(number) {
  const found = decisions().find(({ name }) => name.startsWith(`${String(need(number, 'the number of the decision')).padStart(4, '0')}-`))
  if (!found) throw new Refusal(`There is no decision ${number} in docs/adr`)
  if (/^> TODO:/m.test(fs.readFileSync(at('docs/adr', found.name), 'utf8'))) throw new Refusal(`${found.name} still has parts to fill in`)
  writeJson(at('docs/adr/approvals.json'), { ...readJson(at('docs/adr/approvals.json'), {}), [found.name]: { by: person(), at: new Date().toISOString(), sha256: hash(at('docs/adr', found.name)) } })
  return `${found.name} accepted by ${person()}`
}

export function start([id]) {
  const item = work(id)
  requireBefore(item, stepOfKind(item, 'build'))
  const target = project(item.project)
  const branch = item.branch ?? `${item.flow}/${item.name}`
  const current = branchOf(target.folder)
  if (current !== branch) {
    if (!isClean(target.folder)) throw new Refusal(`${target.name} has changes that are not committed, on "${current}". Commit or stash them first`)
    if (gitOr('', target.folder, 'rev-parse', '--verify', '-q', `refs/heads/${branch}`)) git(target.folder, 'switch', '-q', branch)
    else if (gitOr('', target.folder, 'rev-parse', '--verify', '-q', `refs/remotes/origin/${branch}`)) git(target.folder, 'switch', '-q', '--track', `origin/${branch}`)
    else git(target.folder, 'switch', '-q', '--no-track', '-c', branch, `origin/${target.branch}`)
  }
  const before = windowOf(target.name)
  saveWindow(target.name, { work: item.name, branch, opened: new Date().toISOString(), touched: before?.branch === branch ? before.touched : [] })
  save(item, { branch })
  record('start', { project: target.name, work: item.name })
  console.log(`${target.name} is open for changes on ${branch}. Close it with: kit finish ${target.name}`)
}

/** Runs the task of a step, and remembers the commit on which it passed. */
export function verify([id, wanted]) {
  let item = work(id)
  const tasks = stepsOf(item).filter((name) => workflow().steps[name].kind === 'task')
  if (wanted && !tasks.includes(wanted)) throw new Refusal(`Say which step: ${tasks.join(', ')}`)
  for (const name of wanted ? [wanted] : tasks) {
    requireBefore(item, name)
    const target = project(item.project)
    if (branchOf(target.folder) !== item.branch) throw new Refusal(`${target.name} is not on ${item.branch}. Run: kit start ${item.id}`)
    if (!isClean(target.folder)) throw new Refusal('Commit your changes first, so that it is clear what was tested')
    const commit = headOf(item)
    const failed = runTask(target, workflow().steps[name].task) !== 0
    record('verify', { work: item.name, step: name, passed: !failed })
    if (failed) throw new Refusal(`${name} failed`)
    if (headOf(item) !== commit || !isClean(target.folder)) throw new Refusal(`${name} passed, but the project changed meanwhile. Run it again`)
    item = save(item, { runs: { ...item.runs, [name]: { commit, at: new Date().toISOString() } } })
    console.log(`${name} passed on ${commit.slice(0, 8)}`)
  }
  console.log(describe(item))
}

const gh = (folder, ...args) => {
  try { return execFileSync('gh', args, { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() } catch (error) {
    throw new Refusal(`gh ${args.slice(0, 2).join(' ')} failed: ${(error.stderr || error.message).trim()}`)
  }
}

/** Pushes the branch, and opens the pull request or brings it up to date. */
export function pullRequest([id, ...more]) {
  const { found } = options(more, 'title', 'body')
  const item = work(id)
  requireBefore(item, stepOfKind(item, 'pr'))
  const { folder, branch: base } = project(item.project)
  const body = found.body && path.resolve(process.env.KIT_CWD || process.cwd(), found.body)
  if (!item.pr) { need(found.title, '--title'); need(body && fs.existsSync(body), '--body, a file with the description') }
  if (run('git', ['-C', folder, 'push', '-u', 'origin', item.branch])) throw new Refusal('The push failed')
  let { pr } = item
  if (pr) {
    if (body) gh(folder, 'pr', 'edit', String(pr.number), '--body-file', body)
  } else {
    // One that was made before, for example when the last call was cut off.
    let url = gh(folder, 'pr', 'list', '--head', item.branch, '--state', 'open', '--json', 'url', '--jq', '.[0].url // ""')
    if (!url) url = gh(folder, 'pr', 'create', '--base', base, '--head', item.branch, '--title', found.title, '--body-file', body).split('\n').pop()
    pr = { url, number: Number(url.split('/').pop()) }
    try {
      gh(folder, 'label', 'create', 'ai-assisted', '--force', '--description', 'Written with help from an AI')
      gh(folder, 'pr', 'edit', String(pr.number), '--add-label', 'ai-assisted')
    } catch (error) { console.log(`Without the label ai-assisted: ${error.message}`) }
  }
  record('pr', { work: item.name })
  console.log(`${pr.url}\n${describe(save(item, { pr: { ...pr, commit: headOf(item) } }))}`)
}

export function finish([id]) {
  const item = work(id)
  requireBefore(item, 'merge')
  const { folder, name } = project(item.project)
  if (item.pr) {
    const state = gh(folder, 'pr', 'view', String(item.pr.number), '--json', 'state', '--jq', '.state')
    if (state !== 'MERGED') throw new Refusal(`${item.pr.url} is ${state.toLowerCase()}. A person merges it first`)
  }
  if (windowOf(name)?.work === item.name) closeWindow(name)
  save(item, { done: new Date().toISOString() })
  console.log(`${item.name} is done. Learn from it with /flow-retro ${item.id}`)
}

export function showSteps([id]) {
  if (id && /^\d/.test(id)) {
    const item = work(id)
    for (const name of stepsOf(item)) console.log(`${missing(item, name) ? '○' : '✓'} ${name}${missing(item, name) ? `: ${missing(item, name)}` : ''}`)
    return
  }
  for (const [flow, names] of Object.entries(workflow().flows)) console.log(`${flow}: ${names.join(' → ')}`)
}
