import { setTimeout as sleep } from 'node:timers/promises'

// Per Host instance. Queued jobs have no socket, dispatcher or open file.
export function downloadQueue(limit) {
  const max = Number.isSafeInteger(limit) && limit > 0 ? limit : Infinity
  const waiting = new Set()
  let active = 0
  return async function acquire(signal, queued) {
    signal.throwIfAborted()
    if (active < max) active++
    else {
      queued()
      signal.throwIfAborted()
      await new Promise((resolve, reject) => {
        const enter = () => {
          signal.removeEventListener('abort', cancel)
          waiting.delete(enter)
          resolve()
        }
        const cancel = () => {
          waiting.delete(enter)
          reject(signal.reason)
        }
        waiting.add(enter)
        signal.addEventListener('abort', cancel, { once: true })
      })
    }
    let held = true
    return () => {
      if (!held) return
      held = false
      const next = waiting.values().next().value
      if (next) next()
      else active--
    }
  }
}

// One monotonic clock per file, shared by every Range worker. Bound each
// reservation so low limits still report progress and pause promptly.
export function bytePacer(kib) {
  if (!Number.isSafeInteger(kib) || kib < 1) return
  const rate = kib * 1024
  let deadline = 0
  return {
    size: Math.min(1024 * 1024, rate / 8),
    async take(bytes, signal) {
      signal.throwIfAborted()
      const now = performance.now()
      deadline = Math.max(deadline, now - 10) + bytes * 1000 / rate
      if (deadline > now) await sleep(Math.ceil(deadline - now), undefined, { signal })
    },
  }
}
