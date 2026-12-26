import assert from 'node:assert/strict'
import { downloadDirectory } from '../lib/working-directory-compat.js'

const agent = { session: { header: { cwd: '/workspace' } } }
const legacy = { get: () => undefined }
assert.equal(await downloadDirectory(legacy, agent), '/workspace')
assert.equal(await downloadDirectory(legacy), process.cwd())
await assert.rejects(downloadDirectory(legacy, {}), /unavailable/)
await assert.rejects(downloadDirectory(legacy, { session: { header: { cwd: ' ' } } }), /unavailable/)
await assert.rejects(downloadDirectory(legacy, agent, AbortSignal.abort()), { name: 'AbortError' })
const signal = new AbortController().signal
const real = { ensure: (a, s) => a === agent && s === signal ? '/changed' : null }
assert.equal(await downloadDirectory({ get: () => real }, agent, signal), '/changed')
await assert.rejects(downloadDirectory({ get: (_, strict = true) => strict ? undefined : real }, agent), /not ready/)
await assert.rejects(downloadDirectory({ get: () => ({ ensure() { throw new Error('denied') } }) }, agent), /denied/)
console.log('8/8 checks passed')
