// The services of local/compose.yaml, and the load tests of local/load.
import fs from 'node:fs'
import path from 'node:path'
import { Refusal, at, listOf, need, project, projects, run, writeJson } from './lib.mjs'

const compose = (...args) => run('docker', ['compose', '-f', at('local/compose.yaml'), ...args])
const profiles = () => [...fs.readFileSync(at('local/compose.yaml'), 'utf8').matchAll(/^ +profiles: \[([^\]]+)\]/gm)].flatMap((found) => found[1].split(',').map((name) => name.trim()))
const isRunning = (service) => run('sh', ['-c', `[ -n "$(docker compose -f "$1" ps -q --status running "$2" 2>/dev/null)" ]`, 'sh', at('local/compose.yaml'), service], { stdio: 'ignore' }) === 0

/** What the services read of the projects: which address has metrics, and their dashboards. */
function prepare() {
  const to = at('.state/local')
  for (const folder of ['dashboards', 'logs']) fs.mkdirSync(path.join(to, folder), { recursive: true })
  // Docker would create a missing folder too, but as root.
  for (const folder of ['local/postgres', 'local/mocks', 'local/localstack/init']) fs.mkdirSync(at(folder), { recursive: true })
  // LocalStack leaves out a script that can't be run.
  for (const file of listOf('local/localstack/init')) fs.chmodSync(at('local/localstack/init', file), 0o755)
  const targets = Object.entries(projects()).filter(([, each]) => each.metrics).map(([name, each]) => {
    const url = new URL(each.metrics)
    return { targets: [`host.docker.internal:${url.port || 80}`], labels: { service_name: name, __metrics_path__: url.pathname } }
  })
  writeJson(path.join(to, 'targets.json'), targets)
  for (const name of Object.keys(projects())) {
    const { folder, dashboards } = project(name)
    const own = path.join(to, 'dashboards', name)
    if (!dashboards || !fs.existsSync(path.join(folder, dashboards))) continue
    fs.mkdirSync(own, { recursive: true })
    for (const file of fs.readdirSync(path.join(folder, dashboards)).filter((each) => each.endsWith('.json'))) fs.copyFileSync(path.join(folder, dashboards, file), path.join(own, file))
  }
}

export function up(wanted) {
  const known = profiles()
  const chosen = wanted.includes('all') ? known : wanted.length ? wanted : [...new Set(Object.keys(projects()).flatMap((name) => project(name).local))]
  const unknown = chosen.filter((name) => !known.includes(name))
  if (unknown.length) throw new Refusal(`There is no ${unknown.join(', ')} in local/compose.yaml. It has: ${known.join(', ')}`)
  if (!chosen.length) { console.log(`Nothing to start. Say what: ${known.join(', ')}`); return 0 }
  if (run('docker', ['info'], { stdio: 'ignore' })) throw new Refusal('This machine has no Docker. Save the workspace with "Root and Docker" to use local services')
  prepare()
  if (compose(...chosen.flatMap((name) => ['--profile', name]), 'up', '-d', '--wait', '--quiet-pull')) throw new Refusal('Not everything started. See: kit logs <service>')
  console.log(`Running: ${chosen.join(', ')}`)
  return 0
}
export const down = (args) => compose('--profile', '*', 'down', ...(args.includes('--data') ? ['-v'] : []))
export const services = () => compose('--profile', '*', 'ps', '--format', 'table {{.Service}}\t{{.Status}}\t{{.Ports}}')
export const logs = (args) => compose('--profile', '*', 'logs', '--tail', '200', ...args)

export function load(args) {
  const named = Object.hasOwn(projects(), args[0] ?? '')
  const { name } = project(named ? args[0] : undefined)
  const [script, ...more] = named ? args.slice(1) : args
  const scripts = listOf(`local/load/${name}`).filter((file) => file.endsWith('.js')).map((file) => file.replace(/\.js$/, ''))
  if (!scripts.includes(need(script, `which load test: ${scripts.join(', ')}`))) throw new Refusal(`${name} has these load tests: ${scripts.join(', ')}`)
  const watched = isRunning('observability')
  if (!watched) console.log('Start "kit up observability" first to see the test in Grafana.')
  const image = fs.readFileSync(at('local/load/image'), 'utf8').trim()
  return run('docker', ['run', '--rm', '--network', 'host', '-v', `${at('local/load')}:/load:ro`,
    '-e', 'K6_PROMETHEUS_RW_SERVER_URL=http://localhost:9090/api/v1/write', '-e', 'K6_PROMETHEUS_RW_TREND_STATS=p(95),p(99),max', '-e', 'K6_NO_USAGE_REPORT=true',
    image, 'run', ...(watched ? ['-o', 'experimental-prometheus-rw', '--tag', `testid=${script}`] : []), ...more, `/load/${name}/${script}.js`])
}
