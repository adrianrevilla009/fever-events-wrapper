// Tasks and subtasks in Jira or in GitHub Issues, whichever "tracker" in workspace.json names.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { Refusal, need, options, project, workspace } from './lib.mjs'

const bodyOf = (file) => (file ? fs.readFileSync(path.resolve(process.env.KIT_CWD || process.cwd(), file), 'utf8') : '')
const TYPES = ['story', 'task', 'bug', 'subtask']

const jira = (settings) => {
  const { url, key } = settings
  if (!url || !key) throw new Refusal('In workspace.json, "tracker" needs the url of your Jira and the key of the project')
  const call = async (method, address, body) => {
    const { JIRA_EMAIL: email, JIRA_TOKEN: token } = process.env
    if (!email || !token) throw new Refusal('Jira needs the secrets JIRA_EMAIL and JIRA_TOKEN. See local/README.md')
    const answer = await fetch(`${url.replace(/\/$/, '')}/rest/api/2/${address}`, {
      method, body: body && JSON.stringify(body),
      headers: { Authorization: `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`, 'Content-Type': 'application/json', Accept: 'application/json' },
    })
    const text = await answer.text()
    if (!answer.ok) throw new Refusal(`Jira answered ${answer.status} to ${method} ${address}: ${text.slice(0, 500)}`)
    return text ? JSON.parse(text) : undefined
  }
  const link = (id) => `${url.replace(/\/$/, '')}/browse/${id}`
  return {
    async create({ title, type, parent, body }) {
      // Names differ between projects ("Subtask", "Sub-task", or translated), so ask which there are.
      const { issueTypes } = await call('GET', `project/${encodeURIComponent(key)}`)
      const wanted = issueTypes.find((each) => (type === 'subtask' ? each.subtask : !each.subtask && each.name.toLowerCase() === type))
      if (!wanted) throw new Refusal(`${key} has no "${type}". It has: ${issueTypes.map((each) => each.name).join(', ')}`)
      const made = await call('POST', 'issue', {
        fields: { project: { key }, summary: title, description: body, issuetype: { id: wanted.id }, ...(parent ? { parent: { key: parent } } : {}) },
      })
      return `${made.key} ${link(made.key)}`
    },
    async show(id) {
      const { fields } = await call('GET', `issue/${encodeURIComponent(id)}?fields=summary,status,issuetype,parent,subtasks,description,comment`)
      return [
        `${id} ${fields.issuetype.name}, ${fields.status.name}: ${fields.summary}`, link(id),
        ...(fields.parent ? [`Part of ${fields.parent.key}: ${fields.parent.fields?.summary ?? ''}`] : []),
        ...(fields.subtasks ?? []).map((each) => `- ${each.key} ${each.fields.status.name}: ${each.fields.summary}`),
        '', fields.description ?? 'No description.',
        ...(fields.comment?.comments ?? []).map((each) => `\n--- ${each.author?.displayName ?? 'someone'}\n${each.body}`),
      ].join('\n')
    },
    async comment(id, body) { await call('POST', `issue/${encodeURIComponent(id)}/comment`, { body }); return `Commented on ${link(id)}` },
    async move(id, to) {
      const { transitions } = await call('GET', `issue/${encodeURIComponent(id)}/transitions`)
      const wanted = transitions.find((each) => [each.name, each.to?.name].some((name) => name?.toLowerCase() === to.toLowerCase()))
      if (!wanted) throw new Refusal(`${id} can only go to: ${transitions.map((each) => each.to?.name ?? each.name).join(', ')}`)
      await call('POST', `issue/${encodeURIComponent(id)}/transitions`, { transition: { id: wanted.id } })
      return `${id} is now ${wanted.to?.name ?? wanted.name}`
    },
  }
}

const github = (settings) => {
  const { folder } = project(settings.project)
  const gh = (...args) => {
    try { return execFileSync('gh', args, { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() } catch (error) {
      throw new Refusal(`gh ${args.slice(0, 2).join(' ')} failed: ${(error.stderr || error.message).trim()}`)
    }
  }
  const number = (id) => String(id).replace(/^#/, '')
  return {
    create({ title, type, parent, body }) {
      const url = gh('issue', 'create', '--title', title, '--body', body, ...(type === 'bug' ? ['--label', 'bug'] : [])).split('\n').pop()
      const made = url.split('/').pop()
      if (parent) {
        const id = gh('api', `repos/{owner}/{repo}/issues/${made}`, '--jq', '.id')
        gh('api', '-X', 'POST', `repos/{owner}/{repo}/issues/${number(parent)}/sub_issues`, '-F', `sub_issue_id=${id}`)
      }
      return `#${made} ${url}`
    },
    show: (id) => gh('issue', 'view', number(id), '--comments'),
    comment: (id, body) => gh('issue', 'comment', number(id), '--body', body),
    move(id, to) {
      if (!['open', 'closed'].includes(to.toLowerCase())) throw new Refusal('An issue on GitHub can only go to: open, closed')
      return gh('issue', to.toLowerCase() === 'open' ? 'reopen' : 'close', number(id)) || `#${number(id)} is ${to.toLowerCase()}`
    },
  }
}

export async function ticket([action, ...more]) {
  const settings = workspace().tracker ?? { type: 'github' }
  const { found, rest } = options(more, 'type', 'parent', 'body', 'project')
  const makers = { jira, github }
  if (!Object.hasOwn(makers, settings.type)) throw new Refusal('In workspace.json, the type of "tracker" is jira or github')
  const tracker = makers[settings.type]({ ...settings, project: found.project })
  switch (action) {
    case 'new': {
      const type = found.type ?? (found.parent ? 'subtask' : 'task')
      if (!TYPES.includes(type)) throw new Refusal(`The type is one of: ${TYPES.join(', ')}`)
      if (type === 'subtask' && !found.parent) throw new Refusal('A subtask needs --parent')
      console.log(await tracker.create({ title: need(rest[0], 'a title'), type, parent: found.parent, body: bodyOf(found.body) }))
      return 0
    }
    case 'show': console.log(await tracker.show(need(rest[0], 'which one'))); return 0
    case 'comment': console.log(await tracker.comment(need(rest[0], 'which one'), need(bodyOf(found.body), '--body, a file'))); return 0
    case 'move': console.log(await tracker.move(need(rest[0], 'which one'), need(rest[1], 'where to'))); return 0
    default: throw new Refusal('kit ticket new|show|comment|move. See: kit help')
  }
}
