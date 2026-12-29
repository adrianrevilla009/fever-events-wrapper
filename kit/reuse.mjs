// How this wrapper is used for more: another project here, another wrapper elsewhere, and newer versions of kit.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Refusal, at, git, isClean, need, options, projects, readJson, root, run, slug, workspace, writeJson } from './lib.mjs'

export const owned = () => readJson(at('kit/owned.json'))
/** The files under a list of paths, where the last part of a path may end in "*". */
export function files(base, patterns) {
  const all = []
  const walk = (relative) => {
    const full = path.join(base, relative)
    if (!fs.existsSync(full)) return
    if (fs.statSync(full).isDirectory()) for (const name of fs.readdirSync(full).sort()) walk(path.join(relative, name))
    else all.push(relative)
  }
  for (const pattern of patterns) {
    if (!pattern.endsWith('*')) { walk(pattern); continue }
    const [folder, prefix] = [path.dirname(pattern), path.basename(pattern).slice(0, -1)]
    const full = path.join(base, folder)
    if (fs.existsSync(full)) for (const name of fs.readdirSync(full).sort()) if (name.startsWith(prefix)) walk(path.join(folder, name))
  }
  return [...new Set(all)]
}
function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.copyFileSync(from, to)
  fs.chmodSync(to, fs.statSync(from).mode)
}

const STACKS = [
  ['maven', 'pom.xml'], ['gradle', 'build.gradle', 'build.gradle.kts'], ['node', 'package.json'],
  ['python', 'pyproject.toml', 'requirements.txt'], ['go', 'go.mod'],
]

/** Adds a project: downloads it, sees what it is made with, and writes its scripts. */
export function add(args) {
  const { found, rest: [url, given] } = options(args, 'stack', 'branch')
  if (!/^https:\/\/\S+$/.test(need(url, 'the https address of a repository'))) throw new Refusal('Only https addresses, because that is how Epi can add your token')
  const name = given ?? path.basename(url.replace(/\/$/, ''), '.git')
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(name)) throw new Refusal(`"${name}" can't be a project's name`)
  if (Object.hasOwn(projects(), name)) throw new Refusal(`${name} is there already`)
  const folder = at('projects', name)
  if (!fs.existsSync(folder) && run('git', ['clone', ...(found.branch ? ['--branch', found.branch] : []), '--', url, folder])) throw new Refusal(`Could not clone ${url}`)
  const branch = git(folder, 'branch', '--show-current')
  const kinds = STACKS.map(([kind]) => kind)
  const stack = found.stack ?? STACKS.find(([, ...marks]) => marks.some((mark) => fs.existsSync(path.join(folder, mark))))?.[0] ?? 'other'
  if (![...kinds, 'other'].includes(stack)) throw new Refusal(`--stack is one of: ${[...kinds, 'other'].join(', ')}`)
  const tasks = {}
  const from = at('kit/stacks', stack)
  for (const file of fs.readdirSync(from).filter((each) => each.endsWith('.sh'))) {
    const to = at('stacks', name, file)
    tasks[file.replace(/\.sh$/, '')] = `sh stacks/${name}/${file}`
    if (fs.existsSync(to)) continue
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to, fs.readFileSync(path.join(from, file), 'utf8').replaceAll('{{name}}', name))
  }
  const settings = workspace()
  writeJson(at('workspace.json'), { ...settings, projects: { ...settings.projects, [name]: { url, branch, protected: [branch], frozen: [], local: [], tasks } } })
  const part = readJson(path.join(from, 'machine.json'), { hosts: [], dockerfile: [] })
  insert('.devcontainer/Dockerfile', part.dockerfile, '')
  insert('.epi/epi.yaml', part.hosts.map((host) => `- ${host}`), '    ')
  console.log(`${name} is added, as ${stack}. Now fit it to the project with /flow-add-project ${name}`)
  return 0
}

/** Adds lines before the mark "kit adds here", unless they are there. */
function insert(file, lines, indent) {
  if (!fs.existsSync(at(file))) return
  const text = fs.readFileSync(at(file), 'utf8')
  const mark = text.match(/^.*kit adds here.*$/m)?.[0]
  const there = text.split('\n').map((line) => line.trim().replace(/ +#.*$/, ''))
  const added = lines.filter((line) => !there.includes(line.trim()))
  if (!mark) { if (added.length) console.log(`Add to ${file}:\n${added.join('\n')}`); return }
  fs.writeFileSync(at(file), text.replace(mark, () => [...added.map((line) => indent + line), mark].join('\n')))
}

/** A new wrapper in another folder: kit's own files, and a first version of what belongs to each workspace. */
export function copy([target, title]) {
  const to = path.resolve(process.env.KIT_CWD || process.cwd(), need(target, 'an empty folder'))
  if (fs.existsSync(to) && fs.readdirSync(to).some((name) => name !== '.git')) throw new Refusal(`${to} is not empty`)
  const name = need(slug(title ?? path.basename(to)), 'a name with letters')
  for (const file of files(root, owned())) copyFile(at(file), path.join(to, file))
  const seed = at('kit/seed')
  for (const file of files(seed, fs.readdirSync(seed))) {
    // Stored with "dot-" so that these files do nothing here.
    const place = path.join(to, file.split(path.sep).map((part) => part.replace(/^dot-/, '.')).join(path.sep))
    copyFile(path.join(seed, file), place)
    fs.writeFileSync(place, fs.readFileSync(place, 'utf8').replaceAll('{{name}}', name))
  }
  copyFile(at('workflow.json'), path.join(to, 'workflow.json'))
  if (!fs.existsSync(path.join(to, '.git'))) git(to, 'init', '-q', '-b', 'main')
  console.log(`${to} is a new wrapper. In it, run: kit/kit add <https address of a project>`)
  return 0
}

/** Replaces kit's own files with those of another copy, and leaves the rest alone. */
export function upgrade([source, ref]) {
  need(source, 'the folder or git address of the wrapper to take kit from')
  if (!isClean(root)) throw new Refusal('Commit your changes first, so that you can see what the upgrade changes')
  let from = path.resolve(process.env.KIT_CWD || process.cwd(), source)
  let temporary
  if (!fs.existsSync(from)) {
    if (!/^https:\/\//.test(source)) throw new Refusal(`There is no ${source}`)
    temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'))
    from = path.join(temporary, 'source')
    if (run('git', ['clone', '-q', '--depth', '1', ...(ref ? ['--branch', ref] : []), '--', source, from])) throw new Refusal(`Could not clone ${source}`)
  }
  if (!fs.existsSync(path.join(from, 'kit/owned.json'))) throw new Refusal(`${source} has no kit`)
  const next = files(from, readJson(path.join(from, 'kit/owned.json')))
  for (const file of files(root, owned())) if (!next.includes(file)) fs.rmSync(at(file))
  for (const file of next) copyFile(path.join(from, file), at(file))
  if (temporary) fs.rmSync(temporary, { recursive: true })
  console.log('kit is replaced. Look at it with "git diff", run "kit lint", and commit it.')
  return run('git', ['status', '--short'])
}
