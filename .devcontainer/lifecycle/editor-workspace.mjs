// Writes all.code-workspace from workspace.json. Your own changes to its settings stay.
import fs from 'node:fs'

const { projects } = JSON.parse(fs.readFileSync('workspace.json', 'utf8'))
const file = 'all.code-workspace'
const before = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
const { SONAR_HOST_URL: url } = process.env
const sonar = url ? { 'sonarlint.connectedMode.connections.sonarqube': [{ connectionId: 'sonar', serverUrl: url }] } : {}
fs.writeFileSync(file, JSON.stringify({
  ...before,
  folders: [...Object.keys(projects).map((name) => ({ name, path: `projects/${name}` })), { name: 'wrapper', path: '.' }],
  settings: { 'files.exclude': { projects: true, '.state': true, '.cache': true }, ...before.settings, ...sonar },
}, null, 2) + '\n')
console.log(`${file} has: ${Object.keys(projects).join(', ') || 'no project yet'}`)
