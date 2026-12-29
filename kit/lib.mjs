// What every part of kit shares: the project list, git, the state of this machine.
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export const root = process.env.KIT_ROOT || path.resolve(import.meta.dirname, '..')
export const at = (...parts) => path.join(root, ...parts)
const WINDOW_HOURS = 12

/** A mistake of whoever called, to show without a stack trace. */
export class Refusal extends Error {}
export const need = (value, what) => { if (!value) throw new Refusal(`Missing: ${what}. See: kit help`); return value }

export const readJson = (file, otherwise) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : otherwise)
export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
}
export const hash = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex')
export const slug = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, 6).join('-')
export const nextNumber = (names, digits = 3) => String(Math.max(0, ...names.map((name) => parseInt(name, 10) || 0)) + 1).padStart(digits, '0')
export const listOf = (folder) => (fs.existsSync(at(folder)) ? fs.readdirSync(at(folder)) : [])
export const template = (name, values) => Object.entries(values).reduce(
  (text, [key, value]) => text.replaceAll(`{{${key}}}`, () => value), fs.readFileSync(at('kit/templates', `${name}.md`), 'utf8'))
export const today = () => new Date().toISOString().slice(0, 10)

/** "--name value" pairs, taken out of the arguments. */
export function options(args, ...names) {
  const found = {}
  const rest = []
  for (let i = 0; i < args.length; i++) {
    const name = names.find((each) => args[i] === `--${each}`)
    if (name) found[name] = need(args[++i], `a value for --${name}`)
    else rest.push(args[i])
  }
  return { found, rest }
}

export const run = (command, args, more = {}) => spawnSync(command, args, { cwd: root, stdio: 'inherit', ...more }).status ?? 1

// Projects

export const workspace = () => readJson(at('workspace.json'), { projects: {} })
export const projects = () => workspace().projects

export function project(name) {
  const all = projects()
  const chosen = name ?? (Object.keys(all).length === 1 ? Object.keys(all)[0] : undefined)
  if (!chosen) throw new Refusal(`Say which project: ${Object.keys(all).join(', ') || 'there is none yet, see kit add'}`)
  if (!Object.hasOwn(all, chosen)) throw new Refusal(`There is no project "${chosen}" in workspace.json. It has: ${Object.keys(all).join(', ')}`)
  return { name: chosen, folder: at('projects', chosen), branch: 'main', protected: [], frozen: [], tasks: {}, local: [], ...all[chosen] }
}

export function runTask(chosen, task, args = []) {
  if (!Object.hasOwn(chosen.tasks, task)) throw new Refusal(`${chosen.name} has no task "${task}". See workspace.json`)
  return run('sh', ['-c', `${chosen.tasks[task]} "$@"`, task, ...args])
}

export function git(folder, ...args) {
  return execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}
export function gitOr(otherwise, folder, ...args) {
  try { return git(folder, ...args) } catch { return otherwise }
}
export const branchOf = (folder) => gitOr('', folder, 'branch', '--show-current')
export const isClean = (folder) => gitOr('unknown', folder, 'status', '--porcelain') === ''

// Implementation windows: a project's files may be edited only while one is open

const windowFile = (name) => at('.state/windows', `${name}.json`)
export function windowOf(name) {
  const open = readJson(windowFile(name))
  return open && Date.now() - Date.parse(open.opened) < WINDOW_HOURS * 3600e3 ? open : undefined
}
export const saveWindow = (name, value) => writeJson(windowFile(name), value)
export const closeWindow = (name) => fs.rmSync(windowFile(name), { force: true })

// Events, for "kit metrics". They stay on this machine.

export function record(kind, details = {}) {
  fs.mkdirSync(at('.state'), { recursive: true })
  fs.appendFileSync(at('.state/events.jsonl'), JSON.stringify({ at: new Date().toISOString(), kind, ...details }) + '\n')
}
export function events() {
  const file = at('.state/events.jsonl')
  if (!fs.existsSync(file)) return []
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)] } catch { return [] } })
}
