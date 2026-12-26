import assert from 'node:assert/strict'
import { bytePacer, downloadQueue } from '../lib/scheduler.js'
import { taskbarSample } from '../lib/taskbar.js'

const acquire = downloadQueue(1)
const abort = new AbortController()
const signal = new AbortController().signal
const order = []
const release = await acquire(signal)
const next = id => acquire(signal, () => {}).then(done => { order.push(id); return done })
const first = next(1)
const skip = acquire(abort.signal, () => {})
const last = next(3)
abort.abort()
await assert.rejects(skip, { name: 'AbortError' })
release()
release()
const finish = await first
assert.deepEqual(order, [1])
finish()
const close = await last
assert.deepEqual(order, [1, 3])
close()
assert.equal(bytePacer(0), undefined)
const slow = bytePacer(1)
assert.equal(slow.size, 128)
const controller = new AbortController()
const waiting = slow.take(128, controller.signal)
controller.abort()
await assert.rejects(waiting, { name: 'AbortError' })

const transfer = (bytes, total, paused = false) => ({ started: true, bytes, total, control: { paused } })
assert.equal(taskbarSample([{ started: false }]), '-2 0')
assert.equal(taskbarSample([transfer(10)]), '-1 0')
assert.equal(taskbarSample([transfer(50, 100), transfer(0, 400, true)]), '10 0')
assert.equal(taskbarSample([transfer(100, 100, true)]), '99 1')
console.log('10/10 checks passed')
