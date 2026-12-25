import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const mod = await import(pathToFileURL(path.join(here, '..', 'lib', 'working-directory-compat.js')).href)

const results = []
function check(name, condition, detail = '') {
  results.push(Boolean(condition))
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

function setup(existing) {
  const provided = []
  const services = {}
  const ctx = {
    get(name) {
      if (name !== 'workingDirectory') return undefined
      return existing
    },
    provide(name, value) {
      services[name] = value
      provided.push({ name, value })
      return () => {}
    },
  }
  mod.apply(ctx)
  return { provided, services }
}

check('module exports apply and name', typeof mod.apply === 'function' && mod.name === 'working-directory-compat')

const fresh = setup()
const service = fresh.services.workingDirectory
check('shim provides workingDirectory when no provider exists', fresh.provided.length === 1 && service !== undefined)

const session = { header: { cwd: 'C:\\work\\project' } }
check('get() reads the session header cwd', service.get(session) === 'C:\\work\\project')
check('get() falls back to process.cwd() without a session', service.get(undefined) === process.cwd())
check('host() reports no separate execution host', service.host(session) === undefined)

const agent = { session }
check('ensure() resolves the session directory', (await service.ensure(agent)) === 'C:\\work\\project')
const abort = new AbortController()
abort.abort()
let aborted = false
try {
  await service.ensure(agent, abort.signal)
} catch {
  aborted = true
}
check('ensure() honors an aborted signal', aborted)
let setRejected = false
try {
  await service.set(agent, 'C:\\other')
} catch {
  setRejected = true
}
check('set() is refused on the DSH 0.2 shim', setRejected)

const real = { get() { return 'C:\\real' } }
const existing = setup(real)
check('shim steps aside when a real provider is already registered', existing.provided.length === 0)

const failed = results.filter(value => !value)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exitCode = failed.length === 0 ? 0 : 1
