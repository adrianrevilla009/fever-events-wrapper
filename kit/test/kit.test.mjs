import assert from 'node:assert/strict'
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { beforeEach, test } from 'node:test'
import { promisify } from 'node:util'

const here = path.resolve(import.meta.dirname, '../..')
let root
let env

const sh = (folder, command, more = {}) => execFileSync('sh', ['-c', command], { cwd: folder, encoding: 'utf8', env: { ...env, ...more }, stdio: 'pipe' }).trim()
const kit = (...args) => spawnSync(path.join(root, 'kit/kit'), args, { encoding: 'utf8', env, cwd: root })
const ok = (...args) => { const done = kit(...args); assert.equal(done.status, 0, done.stderr); return done.stdout }
const refused = (pattern, ...args) => { const done = kit(...args); assert.equal(done.status, 1); assert.match(done.stderr, pattern) }
const hook = (name, event) => {
  const done = spawnSync(path.join(root, 'kit/kit'), ['hook', name], { input: JSON.stringify({ cwd: root, ...event }), encoding: 'utf8', env })
  assert.equal(done.status, 0, done.stderr)
  return done.stdout ? JSON.parse(done.stdout).hookSpecificOutput : undefined
}
const edit = (file) => hook('guard', { tool_name: 'Edit', tool_input: { file_path: file } })?.permissionDecisionReason
const bash = (command) => hook('guard', { tool_name: 'Bash', tool_input: { command } })?.permissionDecisionReason
const approve = (args) => hook('typed', { command_name: 'flow-approve', command_args: args }).additionalContext
const project = () => path.join(root, 'projects/shop')
const work = 'docs/work/001-gift-cards'
const pass = (step, verdict = 'pass') => { write('report.md', 'What was checked, and what was found. '.repeat(4)); return ok('review', '1', step, verdict, 'report.md') }
const commit = (text) => sh(project(), `echo "${text}" >app.txt && git commit -qam "${text}"`)
const write = (file, text) => fs.writeFileSync(path.join(root, file), text)

/** A stand-in for GitHub's command, which remembers what it was asked. */
const github = (state = 'OPEN') => {
  fs.mkdirSync(path.join(root, 'bin'), { recursive: true })
  fs.writeFileSync(path.join(root, 'bin/gh'), `#!/bin/sh
echo "$@" >>${root}/gh.log
case "$1 $2" in
  "pr create") echo https://example.test/shop/pull/7 ;;
  "pr view") echo ${state} ;;
esac
`, { mode: 0o755 })
  env.PATH = `${root}/bin:${process.env.PATH}`
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'))
  env = { PATH: process.env.PATH, HOME: root, KIT_ROOT: root }
  fs.cpSync(path.join(here, 'kit'), path.join(root, 'kit'), { recursive: true })
  fs.copyFileSync(path.join(here, 'workflow.json'), path.join(root, 'workflow.json'))
  sh(root, `git init -qb main . && git config user.name Ada && git config user.email ada@localhost
    git init -qb main origin-work && cd origin-work && mkdir db && echo one >db/V1.sql && echo hi >app.txt && git add -A &&
    git -c user.name=x -c user.email=x@localhost commit -qm first && cd .. && git clone -q --bare origin-work origin.git
    git clone -q origin.git projects/shop`)
  write('workspace.json', JSON.stringify({ projects: { shop: { url: 'https://example.test/shop', protected: ['main'], frozen: ['db/'], tasks: { echo: 'echo got', setup: 'echo ready', check: 'test ! -e projects/shop/broken', smoke: 'true' } } } }))
  ok('git-settings')
})

/** A feature with its three documents reviewed and approved. */
const planned = () => {
  ok('new', 'feature', 'Gift cards')
  for (const name of ['prd', 'tdr', 'plan']) {
    if (name !== 'prd') ok('write', '1', name)
    write(`${work}/${name}.md`, `# ${name}\n`)
    pass(`${name}-review`)
    assert.match(approve(`001 ${name}`), /approved by Ada/)
  }
}

test('documents come in order, each reviewed and approved before the next', () => {
  assert.match(ok('new', 'feature', 'Gift cards'), /001-gift-cards/)
  refused(/First prd: prd.md still has \d+ parts to fill in/, 'write', '1', 'tdr')
  assert.match(approve('001 prd'), /NOT approved.*First prd/s)
  write(`${work}/prd.md`, 'R1\n- [ ] **Question:** which one?\n')
  assert.match(approve('001 prd'), /NOT approved.*First prd-review: there is no review yet/s)
  pass('prd-review', 'changes')
  refused(/the review asks for changes/, 'write', '1', 'tdr')
  pass('prd-review')
  assert.match(approve('001 prd'), /NOT approved.*open questions/s)
  write(`${work}/prd.md`, 'R1\n')
  assert.match(approve('001 prd'), /prd.md was changed after its review/)
  pass('prd-review')
  assert.match(approve('001 prd'), /approved by Ada.*Next: \/flow-tdr 001/)
  ok('write', '1', 'tdr')
  refused(/First tdr/, 'start', '1')
  write(`${work}/prd.md`, 'R1 and R2\n')
  refused(/prd.md was changed after its review/, 'write', '1', 'plan')
  assert.match(approve('1 nonsense'), /NOT approved/)
  assert.match(approve(''), /NOT approved/)
})

test('a feature goes all the way, and a new commit takes the later steps back', () => {
  github()
  planned()
  refused(/First implement: nothing is built yet/, 'verify', '1')
  ok('start', '1')
  refused(/First implement: there is no commit yet/, 'review', '1', 'implementation-review', 'pass', 'report.md')
  commit('one')
  pass('implementation-review')
  refused(/First tests/, 'pr', '1')
  ok('verify', '1')
  refused(/First pre-pr-review/, 'pr', '1', '--title', 'x', '--body', 'report.md')
  pass('pre-pr-review')
  refused(/Missing: --title/, 'pr', '1')
  assert.match(ok('pr', '1', '--title', 'Gift cards', '--body', 'report.md'), /pull\/7\nstep 16 of 17, pr-review/)
  commit('two')
  refused(/First tests: there are commits after "check" passed/, 'pr', '1')
  ok('verify', '1')
  pass('pre-pr-review')
  ok('pr', '1')
  assert.equal(fs.readFileSync(path.join(root, 'gh.log'), 'utf8').match(/pr create/g).length, 1)
  assert.match(pass('pr-review'), /a person merges https:\/\/example.test\/shop\/pull\/7/)
  refused(/is open. A person merges it first/, 'done', '1')
  github('MERGED')
  ok('done', '1')
  assert.match(ok('status'), /No open work/)
  assert.match(edit('projects/shop/app.txt'), /closed for changes/)
})

test('tests count only for what is committed, and only if they passed', () => {
  ok('new', 'change', 'A text')
  assert.match(ok('start', '1') + ok('status'), /Next: \/flow-change 001/)
  commit('one')
  fs.writeFileSync(path.join(project(), 'broken'), '')
  refused(/not committed/, 'verify', '1')
  sh(project(), 'git add -A && git commit -qm broken')
  refused(/tests failed/, 'verify', '1')
  refused(/First tests: "check" has not passed yet/, 'verify', '1', 'local-test')
})

test('a fix begins with its cause', () => {
  ok('new', 'fix', 'Wrong total', '--ticket', 'SHOP-3')
  refused(/First diagnosis/, 'start', '1')
  write('docs/work/001-wrong-total/diagnosis.md', 'X because Y\n')
  ok('start', '1')
  assert.equal(sh(project(), 'git branch --show-current'), 'fix/001-wrong-total')
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'docs/work/001-wrong-total/work.json'))).ticket, 'SHOP-3')
})

test('a project is closed until work is started, and only its branch is open', () => {
  const file = path.join(project(), 'app.txt')
  assert.match(edit(file), /closed for changes/)
  assert.equal(edit(path.join(root, 'docs/note.md')), undefined)
  ok('new', 'change', 'A text')
  ok('start', '1')
  assert.equal(edit(file), undefined)
  assert.equal(edit('projects/shop/new/deep/file.txt'), undefined)
  sh(project(), 'git switch -q main')
  assert.match(edit(file), /belongs on "change/)
  ok('start', '1')
  assert.equal(edit(file), undefined)
  ok('finish')
  assert.match(edit(file), /closed for changes/)
})

test('links and dots do not lead around the guard', () => {
  fs.symlinkSync(project(), path.join(root, 'elsewhere'))
  assert.match(edit('elsewhere/app.txt'), /closed for changes/)
  assert.match(edit('docs/../projects/shop/app.txt'), /closed for changes/)
})

test('what is on main in a frozen folder stays, and new files may be added', () => {
  ok('new', 'change', 'A column')
  ok('start', '1')
  assert.match(edit('projects/shop/db/V1.sql'), /can't be changed any more/)
  assert.equal(edit('projects/shop/db/V2.sql'), undefined)
})

test('starting never takes uncommitted changes along', () => {
  ok('new', 'change', 'Something')
  fs.writeFileSync(path.join(project(), 'app.txt'), 'mine')
  refused(/not committed/, 'start', '1')
  assert.equal(sh(project(), 'git branch --show-current'), 'main')
})

test('what goes around the workflow is refused, and usual commands are not', () => {
  for (const file of ['docs/work/001-x/work.json', 'docs/adr/approvals.json', '.state/windows/shop.json', 'workflow.json']) assert.ok(edit(file), file)
  for (const command of ['git commit --no-verify -m x', 'git push --no-verify', 'gh pr merge 3 --squash', 'gh pr create --fill', 'echo {} > docs/work/001-x/work.json',
    'sed -i s/a/b/ workflow.json', 'kit hook typed', 'git config core.hooksPath /dev/null']) assert.ok(bash(command), command)
  for (const command of ['git commit -m "x"', 'git push -u origin HEAD', 'gh pr view 3', 'cat docs/work/001-x/work.json 2>/dev/null', 'kit status', 'mvn verify',
    'sed -i s/a/b/ workspace.json']) assert.equal(bash(command), undefined, command)
})

test('the guard refuses when it can not check', () => {
  write('workspace.json', '{ broken')
  assert.match(edit('projects/shop/app.txt'), /could not check/)
})

test('commits with help from the AI are marked, and others are not', () => {
  const message = () => sh(project(), 'git log -1 --format=%B')
  ok('new', 'change', 'A text')
  ok('start', '1')
  sh(project(), 'echo a >mine.txt && git add -A && git commit -qm "By hand"')
  assert.doesNotMatch(message(), /AI-Assisted/)
  sh(project(), 'echo b >mine.txt && git commit -qam "By Claude"', { CLAUDECODE: '1' })
  assert.match(message(), /^By Claude\n\nAI-Assisted: yes\nWork: 001-a-text$/)
  hook('edited', { tool_name: 'Edit', tool_input: { file_path: path.join(project(), 'app.txt') } })
  sh(project(), 'echo c >app.txt && git commit -qam "Edited by Claude, committed by hand"')
  assert.match(message(), /AI-Assisted: yes/)
  assert.match(ok('metrics'), /shop: 2 of 4 commits/)
})

test('a protected branch can not be pushed, another one can', () => {
  ok('new', 'change', 'A text')
  ok('start', '1')
  commit('a')
  sh(project(), 'git push -q origin HEAD')
  assert.throws(() => sh(project(), 'git push -q origin HEAD:main'), /protected/)
})

test('tasks get their arguments, and nothing of them is run as a command', () => {
  assert.equal(ok('echo', 'one two', '$(id)'), 'got one two $(id)\n')
  assert.equal(ok('echo', 'shop', 'three'), 'got three\n')
  refused(/no command or task/, 'nonsense')
  refused(/no command or task/, 'constructor')
})

test('a decision is accepted by a person, and changing it takes that back', () => {
  assert.match(ok('adr', 'Events stay for a year'), /docs\/adr\/0001-events-stay/)
  assert.match(approve('adr 1'), /NOT approved.*parts to fill in/)
  write('docs/adr/0001-events-stay-for-a-year.md', '# Events stay for a year\n')
  assert.match(ok('status'), /0001-events-stay-for-a-year.md: proposed/)
  assert.match(approve('adr 1'), /accepted by Ada/)
  assert.doesNotMatch(ok('status'), /0001/)
  write('docs/adr/0001-events-stay-for-a-year.md', '# Two years\n')
  assert.match(ok('status'), /changed after it was accepted/)
})

test('Jira: a subtask below a task, and moving it', async () => {
  const seen = []
  const server = http.createServer(async (request, response) => {
    let body = ''
    for await (const part of request) body += part
    seen.push({ call: `${request.method} ${request.url}`, key: request.headers.authorization, body: body && JSON.parse(body) })
    const answers = {
      'GET /rest/api/2/project/SHOP': { issueTypes: [{ id: '1', name: 'Task', subtask: false }, { id: '5', name: 'Sub-task', subtask: true }] },
      'POST /rest/api/2/issue': { key: 'SHOP-8' },
      'GET /rest/api/2/issue/SHOP-8/transitions': { transitions: [{ id: '31', name: 'Finish', to: { name: 'Done' } }] },
    }
    const answer = answers[`${request.method} ${request.url}`]
    response.writeHead(request.url.endsWith('transitions') && request.method === 'POST' ? 204 : answer ? 200 : 404)
    response.end(answer && request.method + request.url !== 'POST/rest/api/2/issue/SHOP-8/transitions' ? JSON.stringify(answer) : '')
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const settings = JSON.parse(fs.readFileSync(path.join(root, 'workspace.json')))
  write('workspace.json', JSON.stringify({ ...settings, tracker: { type: 'jira', url: `http://127.0.0.1:${server.address().port}`, key: 'SHOP' } }))
  Object.assign(env, { JIRA_EMAIL: 'ada@localhost', JIRA_TOKEN: 'secret' })
  const ticket = (...args) => promisify(execFile)(path.join(root, 'kit/kit'), ['ticket', ...args], { env, cwd: root })
  try {
    write('text.md', 'Why and how to tell that it is done')
    assert.match((await ticket('new', 'Print them', '--parent', 'SHOP-7', '--body', 'text.md')).stdout, /^SHOP-8 http/)
    const made = seen.find((each) => each.call === 'POST /rest/api/2/issue')
    assert.deepEqual(made.body.fields, { project: { key: 'SHOP' }, summary: 'Print them', description: 'Why and how to tell that it is done', issuetype: { id: '5' }, parent: { key: 'SHOP-7' } })
    assert.equal(made.key, `Basic ${Buffer.from('ada@localhost:secret').toString('base64')}`)
    assert.match((await ticket('move', 'SHOP-8', 'done')).stdout, /SHOP-8 is now Done/)
    await assert.rejects(ticket('move', 'SHOP-8', 'nowhere'), /can only go to: Done/)
    await assert.rejects(ticket('new', 'A bug', '--type', 'bug'), /SHOP has no "bug". It has: Task, Sub-task/)
  } finally { server.close() }
})

test('a copy is a wrapper of its own, and takes a newer kit without losing what is its', () => {
  const to = path.join(root, 'other-place/tools')
  const from = (...args) => { const done = spawnSync(path.join(here, 'kit/kit'), args, { encoding: 'utf8', env: { ...env, KIT_ROOT: here }, cwd: root }); assert.equal(done.status, 0, done.stderr) }
  from('copy', to)
  const there = (...args) => spawnSync(path.join(to, 'kit/kit'), args, { encoding: 'utf8', env: { ...env, KIT_ROOT: to }, cwd: to })
  assert.equal(there('lint').stdout.split('\n').at(-2).startsWith('All good'), true, there('lint').stdout)
  // A project that is there already, because "add" only takes https addresses.
  fs.mkdirSync(path.join(to, 'projects'))
  sh(root, `git clone -q origin.git ${to}/projects/pay && echo '{}' >${to}/projects/pay/package.json`)
  const added = there('add', 'https://example.test/pay')
  assert.equal(added.status, 0, added.stderr)
  assert.match(added.stdout, /pay is added, as node/)
  assert.equal(JSON.parse(fs.readFileSync(path.join(to, 'workspace.json'))).projects.pay.tasks.check, 'sh stacks/pay/check.sh')
  assert.match(there('lint').stdout, /All good.*1 projects/)
  sh(to, 'git config user.name Ada && git config user.email ada@localhost && echo old >kit/gone.mjs && echo // old >>kit/lint.mjs && git add -A && git commit -qm x')
  const upgraded = there('upgrade', here)
  assert.equal(upgraded.status, 0, upgraded.stderr)
  assert.equal(fs.existsSync(path.join(to, 'kit/gone.mjs')), false)
  assert.doesNotMatch(fs.readFileSync(path.join(to, 'kit/lint.mjs'), 'utf8'), /old$/m)
  assert.match(there('lint').stdout, /All good.*1 projects/)
  assert.match(there('upgrade', here).stderr, /Commit your changes first/)
})
