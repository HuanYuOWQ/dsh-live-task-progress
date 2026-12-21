import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const hostPath = path.join(here, '..', 'lib', 'host.js')
const mod = await import(pathToFileURL(hostPath).href)

const results = []
function check(name, condition, detail = '') {
  results.push(Boolean(condition))
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

check('host module imports', typeof mod.apply === 'function')
check('host inject list', Array.isArray(mod.inject) && mod.inject.includes('tools') && mod.inject.includes('jobs'))
check('Config export exists', mod.Config !== undefined)

const tools = []
const guards = []
const sections = []
const effects = []
const ctx = {
  effect(fn, label) {
    effects.push(label)
    return fn()
  },
  tools: {
    register(tool) {
      tools.push(tool)
      return () => {}
    },
    guard(guard) {
      guards.push(guard)
      return () => {}
    },
  },
  systemPrompt: {
    getSectionOrder(name) {
      return name === 'TOOL_PWSH' ? 1010 : 0
    },
    section(section) {
      sections.push(section)
      return () => {}
    },
  },
  jobs: {},
  workingDirectory: {},
}
mod.apply(ctx, {
  appearAfterMs: 10000,
  connections: 32,
  connectTimeoutMs: 30000,
  stallAfterMs: 15000,
  proxy: '',
  useSystemProxy: true,
})

check('registers download_file', tools.length === 1 && tools[0].name === 'download_file')
const tool = tools[0]
check('tool has plain JSON-schema parameters', tool?.parameters?.type === 'object' && Array.isArray(tool.parameters.required))
check('tool requires url and path', JSON.stringify(tool.parameters.required) === JSON.stringify(['url', 'path']))
check('tool has a renderable output', typeof tool.output?.render === 'function' && tool.output.schema?.type === 'object')
check('tool description names the 256-connection option', /toward 256/.test(tool.description))
check('registers one prompt section', sections.length === 1 && /预计约 2 分钟/.test(sections[0].text))
check('prompt section retires cleanly', typeof sections[0].retirement === 'string' && sections[0].retirement.length > 0)
check('registers one estimate guard', guards.length === 1 && typeof guards[0] === 'function')
const guard = guards[0]
const longWithoutEstimate = guard({
  name: 'pwsh',
  arguments: { description: '拉取 clashmi 源码查找系统代理清理实现', command: 'git clone ...', timeoutMs: 180000 },
})
check('guard rejects an estimate-less long command', typeof longWithoutEstimate?.reason === 'string' && longWithoutEstimate.reason.includes('预计约'), longWithoutEstimate?.reason)
check('guard accepts a Chinese estimate', guard({
  name: 'pwsh',
  arguments: { description: '拉取源码（预计约 1 分钟）', command: 'git clone ...', timeoutMs: 180000 },
}) === undefined)
check('guard accepts an English estimate', guard({
  name: 'pwsh',
  arguments: { description: 'Build project (ETA ~90s)', command: 'build', run_in_background: true },
}) === undefined)
check('guard accepts a pure wait description', guard({
  name: 'pwsh',
  arguments: { description: 'wait 30000ms', command: 'Start-Sleep -Milliseconds 30000', timeoutMs: 60000 },
}) === undefined)
check('guard ignores a short command without an estimate', guard({
  name: 'pwsh',
  arguments: { description: 'List files', command: 'Get-ChildItem', timeoutMs: 5000 },
}) === undefined)
check('guard rejects a background command without an estimate', typeof guard({
  name: 'pwsh',
  arguments: { description: 'Index files', command: 'node index.mjs', run_in_background: true },
})?.reason === 'string')
check('guard covers bash too', typeof guard({
  name: 'bash',
  arguments: { description: 'Run tests', command: 'npm test', timeoutMs: 300000 },
})?.reason === 'string')
check('guard ignores other tools', guard({
  name: 'read_file',
  arguments: { description: 'Read a file', timeoutMs: 180000 },
}) === undefined)
const presentMissing = tool.presentCall({})
check('presentCall tolerates missing arguments', presentMissing?.title === 'Download file' && Array.isArray(presentMissing.content) && presentMissing.content.length === 0)
const presentNormal = tool.presentCall({ path: 'dir/file.bin', url: 'https://example.com/file.bin' })
check('presentCall shows filename and URL', presentNormal?.title === 'Download file.bin' && presentNormal.content?.[0]?.text === 'https://example.com/file.bin')

let rejected
try {
  await tool.execute({ url: 'ftp://example.com/x', path: 'x.bin' }, { signal: new AbortController().signal })
} catch (error) {
  rejected = error
}
check('rejects non-HTTP(S) URLs', rejected instanceof Error && /invalid arguments: invalid url/.test(rejected.message), rejected?.message)

const guardsOff = []
const sectionsOff = []
const ctxOff = {
  effect(fn) {
    return fn()
  },
  tools: {
    register() {
      return () => {}
    },
    guard(value) {
      guardsOff.push(value)
      return () => {}
    },
  },
  systemPrompt: {
    getSectionOrder() {
      return 0
    },
    section(section) {
      sectionsOff.push(section)
      return () => {}
    },
  },
  jobs: {},
  workingDirectory: {},
}
mod.apply(ctxOff, { appearAfterMs: 10000, requireEstimate: false })
check('requireEstimate: false disables the guard', guardsOff.length === 0)
check('requireEstimate: false drops the enforcement sentence from the prompt', sectionsOff.length === 1 && !sectionsOff[0].text.includes('This is enforced'))

const failed = results.filter(value => !value)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exitCode = failed.length === 0 ? 0 : 1
