import assert from 'node:assert/strict'
import { mock } from 'node:test'
import { registerMobile } from '../lib/dsh-go.js'
import pkg from '../package.json' with { type: 'json' }

mock.timers.enable({ apis: ['setInterval', 'Date'], now: 6000 })
const sessionId = 's1'
const id = 'download-42'
const job = { id, owner: sessionId, status: 'running', label: 'private.txt', kind: 'download', progress: '62% · ETA 0:18', startedAt: 0 }
const entry = { owner: sessionId, active: true, control: { paused: false } }
const transfers = new Map([[id, entry]])
let reads = 0
const jobs = { list(owner) {
  assert.equal(owner, sessionId)
  reads++
  return [job, { ...job, owner: 'other' }, { ...job, owner: undefined }, { ...job, status: 'completed' }]
} }
let panel, strip
const dshGo = {
  strip(key, value) {
    assert.equal(key, pkg.dshGo.contributes['composer.strip'][0].id)
    strip = value
  },
  panel(key, value) {
    assert.equal(key, pkg.dshGo.contributes.panels[0].id)
    panel = value
  },
}
registerMobile({ jobs, inject(names, activate) {
  assert.deepEqual(names, ['dshGo'])
  activate({ dshGo })
} }, transfers)
const scope = { sessionId }
let status, data
const stop = strip(scope, value => { status = value }, { locale: 'zh-CN' })
const close = panel.data(scope, value => { data = value }, { locale: 'en' })
assert.equal(status.text, '1 个任务 · 62%')
assert.equal(data.items.length, 1)
assert.ok(!JSON.stringify(data).includes(job.label))
const tap = (scope, value) => panel.actions.control(scope, { value })
const args = data.items[0].action.args
assert.deepEqual(tap(scope, args), { type: 'command', name: 'tp-download', args: 'pause download-42' })
assert.equal(tap({ sessionId: 'other' }, args).type, 'refresh')
assert.equal(tap(scope, { id, action: 'stop' }).type, 'refresh')
entry.control.paused = true
mock.timers.tick(1000)
assert.equal(data.items[0].trailing, 'Resume')
assert.equal(tap(scope, data.items[0].action.args).args, 'resume download-42')
const two = { ...job, id: 'download-43', progress: 'Queued' }
jobs.list = () => [job, two]
transfers.set(two.id, { ...entry, active: false })
mock.timers.tick(1000)
assert.equal(data.items[1].subtitle, 'Queued')
assert.equal(data.items[1].action, undefined)
assert.equal(status.text, '2 个任务')
const build = { ...job, id: 'build', kind: 'pwsh', label: 'pnpm --filter @private/server run build', startedAt: 4500 }
const tests = { ...build, id: 'tests', label: 'uv run pytest private.py', startedAt: 3000 }
jobs.list = () => [build, job, tests]
mock.timers.tick(1000)
assert.equal(status.text, '3 个任务')
assert.match(data.items[0].title, /^Build project/)
assert.match(data.items[1].title, /^Run tests/)
assert.ok(!JSON.stringify(data).includes('private'))
jobs.list = () => [{ ...job, progress: '12.5%' }]
mock.timers.tick(1000)
assert.equal(status.text, '1 个任务 · 12.5%')
jobs.list = () => [job, two]
transfers.get(two.id).active = true
two.progress = 'Paused · 5%'
mock.timers.tick(1000)
const batch = data.items.at(-1).action
assert.equal(batch.id, 'batch')
assert.equal(panel.actions.batch(scope, { value: batch.args }).args, 'resume-all')
assert.equal(panel.actions.batch({ sessionId: 'other' }, { value: batch.args }).type, 'refresh')
assert.equal(panel.actions.batch(scope, { value: { action: 'remove-all' } }).type, 'refresh')
two.status = 'completed'
transfers.clear()
assert.equal(tap(scope, args).type, 'refresh')
job.status = 'completed'
mock.timers.tick(1000)
assert.equal(status, null)
assert.deepEqual(data.items, [])
jobs.list = () => [{ ...job, status: 'running', kind: 'pwsh', label: 'pnpm test --token=private' }]
mock.timers.tick(1000)
assert.match(data.items[0].title, /^Run tests/)
assert.ok(!JSON.stringify(data).includes('private'))
let tail = 'Building modules 7/20 private'
const shell = {...build,output:{total:3000},progress:undefined}
jobs.list = () => [shell,{...shell,owner:'other'}]
jobs.readAt = (jobId,from,owner) => {
  assert.deepEqual([jobId,from,owner],[shell.id,952,sessionId])
  return {chunks:[{text:tail}]}
}
mock.timers.tick(1000)
assert.equal(status.text,'1 个任务 · 阶段 35%')
assert.equal(data.items[0].subtitle,'Current stage 35%')
assert.ok(!JSON.stringify(data).includes('private'))
tail = 'Building modules 7/20\nprivate'
mock.timers.tick(1000)
assert.equal(status.text,'1 个任务')
tail = 'Tests 23/0'
mock.timers.tick(1000)
assert.equal(data.items[0].subtitle,'Running')
jobs.readAt = () => { throw new Error('gone') }
mock.timers.tick(1000)
assert.equal(data.items.length,1)
stop()
close()
const before = reads
panel.data({}, value => { data = value }, { locale: 'zh' })()
mock.timers.tick(4000)
assert.equal(reads, before)
mock.timers.reset()
console.log('32/32 checks passed')
