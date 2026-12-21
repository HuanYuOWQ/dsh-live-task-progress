/**
 * Host half: a progress-aware download tool over the DSH job registry, plus
 * the long-command timing convention that lets the client draw estimates.
 */
import { promises as fs } from 'node:fs'
import { basename, dirname, isAbsolute, resolve } from 'node:path'
import z from '@deepseek-ai/schemastery'
import { clampConnections, downloadFile, formatBytes, formatClock } from './downloader.js'
import { resolveDownloadTransport } from './proxy.js'
import { createPauseControl } from './transfer.js'

export const name = 'task-progress'
export const inject = ['tools', 'jobs', 'systemPrompt', 'workingDirectory', 'commands']

/** Plugin settings; `appearAfterMs` is volatile so the browser face receives it. */
export const Config = z.object({
  appearAfterMs: z.number().default(10000).volatile(),
  connections: z.number().default(32),
  connectTimeoutMs: z.number().default(30000),
  stallAfterMs: z.number().default(15000),
  proxy: z.string().default(''),
  useSystemProxy: z.boolean().default(true),
  requireEstimate: z.boolean().default(true),
})

function commandGuidance(appearAfterMs, required) {
  const enforcement = required
    ? ` This is enforced: a pwsh/bash call with timeoutMs above ${appearAfterMs} or run_in_background: true is rejected `
      + 'unless its description contains a positive estimate or describes a timed wait. Add the estimate and retry.'
    : ''
  return `Long-running shell commands: when a pwsh or bash call is likely to take more than ${appearAfterMs / 1000} seconds, `
    + 'append an approximate duration to its description, for example "Install dependencies (预计约 2 分钟)" or '
    + '"Build project (ETA ~90s)". The interface shows this estimate while the command runs.' + enforcement
    + ' For work that may outlast the turn, prefer run_in_background when available and collect the result with job_output.'
}

const ESTIMATE_UNITS = '小时|分钟|分|秒钟|秒|hours?|minutes?|mins?|min|seconds?|secs?|sec|hrs?|h|m|s'
const CHINESE_ESTIMATE = new RegExp(
  `(?:预计|预估|估计)(?:耗时|时间|需要)?\\s*[约大概大约~≈:]?\\s*(\\d+(?:\\.\\d+)?)\\s*(?:(?:-|–|—|~|到|至)\\s*(\\d+(?:\\.\\d+)?)\\s*)?(${ESTIMATE_UNITS})(?![a-z])`,
  'i',
)
const ENGLISH_ESTIMATE = new RegExp(
  `(?:^|[^a-z])(?:eta|est\\.?|estimate)\\s*[~≈:]?\\s*(?:about\\s+|around\\s+)?(\\d+(?:\\.\\d+)?)\\s*(?:(?:-|–|—|~|to)\\s*(\\d+(?:\\.\\d+)?)\\s*)?(${ESTIMATE_UNITS})(?![a-z])`,
  'i',
)
const WAIT_DESCRIPTION = /^(?:(?:wait|等待|sleep)(?:\s+for)?[\s:：]*(\d+(?:\.\d+)?)\s*(?:milliseconds?|毫秒|ms|seconds?|secs?|sec|s|minutes?|mins?|min|m|秒|分钟)\s*[。.!！]?|Start-Sleep(?:\s+-(?:milliseconds?|ms|seconds?|sec|s))?\s+(\d+(?:\.\d+)?)|sleep\s+(\d+(?:\.\d+)?))$/i

function hasEstimateOrWait(description) {
  const estimate = CHINESE_ESTIMATE.exec(description) ?? ENGLISH_ESTIMATE.exec(description)
  const wait = WAIT_DESCRIPTION.exec(description.trim())
  const amount = estimate
    ? Math.max(Number(estimate[1]), Number(estimate[2] ?? 0))
    : Number(wait?.[1] ?? wait?.[2] ?? wait?.[3])
  return Number.isFinite(amount) && amount > 0
}

/**
 * The client can only draw a timed bar when the description carries an estimate
 * (or is a pure wait). Long-running shell calls without one silently fall back to
 * "elapsed only", so deny them once with an actionable message instead.
 */
function estimateGuard(execution, appearAfterMs) {
  if (execution === null || execution === undefined) return undefined
  const name = execution.name
  if (name !== 'pwsh' && name !== 'bash') return undefined
  const args = execution.arguments
  if (args === null || typeof args !== 'object') return undefined
  const description = typeof args.description === 'string' ? args.description : ''
  if (description.trim() !== '' && hasEstimateOrWait(description)) return undefined
  const timeoutMs = Number(args.timeoutMs)
  const longRunning = args.run_in_background === true || (Number.isFinite(timeoutMs) && timeoutMs > appearAfterMs)
  if (!longRunning) return undefined
  const seconds = appearAfterMs / 1000
  const shown = description.trim() === '' ? 'description 为空' : `description「${description.trim()}」`
  return {
    reason: `task-progress: 这条 ${name} 命令可能运行超过 ${seconds} 秒（或设了 run_in_background），${shown} 里没有预计时间，进度条只能显示已用时间。请把 description 改成「…（预计约 N 秒）」或「…（预计约 N 分钟）」后重新调用，例如「Install deps（预计约 2 分钟）」或「Build project (ETA ~90s)」。`,
  }
}

function clampNumber(value, fallback, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(min, Math.min(max, Math.floor(number)))
}

async function pathStat(target) {
  try {
    return await fs.lstat(target)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return undefined
  }
}

function argumentError(message) {
  const error = new Error(`invalid arguments: ${message}`)
  error.name = 'ToolArgsError'
  error.code = 'INVALID_ARGS'
  return error
}

function displayUrl(url) {
  return url.origin + url.pathname
}

/** Plugin entry. */
export function apply(ctx, config) {
  const transfers = new Map()
  if (ctx.commands) ctx.effect(() => ctx.commands.register({
    name: 'tp-download',
    description: 'Pause or resume a download in this session',
    input: { hint: 'pause|resume <job-id>' },
    handler({ agent, rawInput }) {
      const [action, id, extra] = rawInput.trim().split(/\s+/)
      const entry = transfers.get(id)
      if (!entry || !entry.owner || entry.owner !== agent?.id || !entry.active || extra
        || !['pause', 'resume'].includes(action)) {
        return { kind: 'error', text: 'No matching active download in this session' }
      }
      entry.control.setPaused(action === 'pause')
      return { kind: 'success', text: `${action === 'pause' ? 'Paused' : 'Resumed'} ${id}` }
    },
  }), 'task-progress: download controls')
  const defaultConnections = clampConnections(config.connections ?? 32)
  const connectTimeoutMs = clampNumber(config.connectTimeoutMs, 30000, 1000, 600000)
  const stallAfterMs = clampNumber(config.stallAfterMs, 15000, 1000, 600000)
  const proxy = typeof config.proxy === 'string' ? config.proxy.trim() : ''
  const useSystemProxy = config.useSystemProxy !== false
  const requireEstimate = config.requireEstimate !== false
  // DSH supplies volatile settings as live references. Read the current
  // value at each prompt assembly and guard check, including after edits.
  const appearAfterMs = () => {
    const source = config.appearAfterMs
    const value = typeof source?.get === 'function' ? source.get() : source
    return Number.isFinite(value) && value >= 0 ? value : 10000
  }

  const downloadTool = {
    name: 'download_file',
    description: 'Download an HTTP(S) URL to a local file as a DSH background job with measured bytes, speed and ETA. '
      + 'Prefer this over curl or Invoke-WebRequest for downloading files so the user sees live progress and can stop it. '
      + 'Returns the job id at once; the download keeps running and notifies you on completion. '
      + 'Can use byte-range parallel connections; servers without Range support fall back to one connection. '
      + 'For a large file on a slow link, raise connections toward 256 (the utility still caps by file size and server support); '
      + 'lower it if the server returns errors or throttles the requests. '
      + 'Pass resume: true to continue a checkpointed .part with the same URL, path and optional sha256. '
      + 'Existing files and partial .part downloads are never replaced unless overwrite is true.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: { type: 'string', description: 'Absolute HTTP or HTTPS URL to download.' },
        path: {
          type: 'string',
          description: 'Destination file path. Relative paths resolve from the session workspace; parent directories are created.',
        },
        estimate_seconds: {
          type: 'number',
          description: 'Optional estimate of the total download time in seconds, for the initial UI estimate before bytes arrive.',
        },
        connections: {
          type: 'number',
          description: 'Optional parallel byte-range connections, 1-256. Defaults to the plugin configuration. Small files and unsupported servers use 1.',
        },
        sha256: {
          type: 'string', pattern: '^[a-fA-F0-9]{64}$',
          description: 'Expected SHA-256 in hex from a trusted source. Verify before publishing.',
        },
        resume: {
          type: 'boolean',
          description: 'Resume verified ranges from a saved checkpoint, or start fresh if absent. Requires Range and a strong ETag or expected sha256 to resume. Incompatible with overwrite.',
        },
        overwrite: {
          type: 'boolean',
          description: 'Replace an existing destination or partial .part download. Defaults to false; use only when the user wants it.',
        },
      },
      required: ['url', 'path'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          jobId: { type: 'string' },
          path: { type: 'string' },
        },
        required: ['jobId', 'path'],
      },
      render(_args, value) {
        return [{
          type: 'text',
          text: `started download job ${value.jobId}; saving to ${value.path}. `
            + `Use job_output(${value.jobId}) if you need the file before its completion notice arrives.`,
        }]
      },
    },
    presentCall(args) {
      const path = args !== null && args !== undefined && typeof args.path === 'string' ? args.path : ''
      const url = typeof args?.url === 'string' ? URL.parse(args.url) : null
      return {
        card: 'generic',
        title: path !== '' ? `Download ${basename(path)}` : 'Download file',
        kind: 'fetch',
        content: url && (url.protocol === 'https:' || url.protocol === 'http:') ? [{ type: 'text', text: displayUrl(url) }] : [],
      }
    },
    async execute(args, exec) {
      const urlText = typeof args.url === 'string' ? args.url.trim() : ''
      let targetUrl
      try {
        targetUrl = new URL(urlText)
      } catch {
        throw argumentError('invalid url: expected an absolute HTTP or HTTPS URL')
      }
      if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') {
        throw argumentError('invalid url: only http and https are supported')
      }
      if (targetUrl.username || targetUrl.password) {
        throw argumentError('invalid url: embedded HTTP credentials are unsupported')
      }
      const pathText = typeof args.path === 'string' ? args.path.trim() : ''
      if (pathText === '') throw argumentError('invalid path: expected a non-empty string')
      if (args.sha256 !== undefined && (typeof args.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(args.sha256))) {
        throw argumentError('sha256 must contain 64 hexadecimal digits')
      }
      if (args.resume === true && args.overwrite === true) throw argumentError('resume and overwrite cannot be combined')
      if (args.estimate_seconds !== undefined
        && (!Number.isFinite(args.estimate_seconds) || args.estimate_seconds <= 0)) {
        throw argumentError('invalid estimate_seconds: expected a positive number')
      }
      if (args.connections !== undefined
        && (!Number.isFinite(args.connections) || args.connections < 1 || args.connections > 256)) {
        throw argumentError('invalid connections: expected a number from 1 to 256')
      }
      exec.signal.throwIfAborted()

      const cwd = exec.agent === undefined ? process.cwd() : await ctx.workingDirectory.ensure(exec.agent, exec.signal)
      const finalPath = isAbsolute(pathText) ? resolve(pathText) : resolve(cwd, pathText)
      const partPath = `${finalPath}.part`
      const label = basename(finalPath)
      if (label === '') throw argumentError('invalid path: expected a file path')

      const targetStat = await pathStat(finalPath)
      if (targetStat !== undefined && targetStat.isDirectory()) {
        throw new Error(`destination is a directory: ${finalPath}`)
      }
      const overwrite = args.overwrite === true
      if (!overwrite) {
        if (targetStat !== undefined) {
          throw new Error(`destination already exists: ${finalPath}; pass overwrite: true only when the user wants it replaced`)
        }
        if (!args.resume && await pathStat(partPath)) {
          throw new Error(`partial download already exists: ${partPath}; try resume: true with the same URL and digest, or overwrite: true only to replace it`)
        }
      }
      exec.signal.throwIfAborted()
      await fs.mkdir(dirname(finalPath), { recursive: true })

      const connections = clampConnections(args.connections ?? defaultConnections)
      const estimateSeconds = args.estimate_seconds
      const owner = exec.agent?.id
      // Once registered, the background job owns its own cancellation.
      exec.signal.throwIfAborted()
      const jobId = ctx.jobs.start({
        kind: 'download',
        label,
        ...owner === undefined ? {} : { owner },
        toolCall: { callId: exec.callId, rootCallId: exec.rootCallId },
        run: (job) => {
          const controller = new AbortController()
          const entry = { owner, control: createPauseControl(), active: false }
          transfers.set(String(job.id), entry)
          const append = (text, channel = 'log') => {
            try {
              job.append(text, { channel })
            } catch {}
          }
          append(`Source: ${displayUrl(targetUrl)}\nSaving to: ${finalPath}\n`)
          const done = (async () => {
            let transport
            try {
              transport = await resolveDownloadTransport({
                proxy,
                useSystemProxy,
                url: targetUrl.href,
                log: text => append(text),
              })
              const result = await downloadFile({
                url: targetUrl.href,
                partPath,
                finalPath,
                overwrite,
                resume: args.resume === true,
                sha256: args.sha256,
                control: entry.control,
                signal: controller.signal,
                estimateSeconds,
                connections,
                connectTimeoutMs,
                stallAfterMs,
                dispatcher: transport?.dispatcher,
                fetchImpl: transport?.fetch,
                onProgress: line => {
                  entry.active = !/^(Connecting|Verifying|Saving)/.test(line)
                  job.updateProgress(line)
                },
                log: text => append(text),
              })
              const summary = `Downloaded ${formatBytes(result.bytes)} to ${result.path} in ${formatClock(result.elapsedMs / 1000)} `
                + `(${result.connections} connection${result.connections === 1 ? '' : 's'})`
                + (args.sha256 ? `; SHA-256 verified: ${args.sha256}` : '')
              append(`${summary}\n`)
              return { status: 'completed', result: summary }
            } catch (error) {
              const kept = await pathStat(partPath).then(stat => stat?.isFile(), () => false)
              const resumable = kept && await pathStat(partPath + '.resume.json').then(stat => stat?.isFile(), () => false)
              const partialNote = kept ? `partial file kept at ${partPath}${resumable ? ' (checkpoint saved, retry with resume: true)' : ''}` : ''
              if (error?.name === 'AbortError' || controller.signal.aborted) {
                return { status: 'killed', ...kept ? { detail: partialNote } : {} }
              }
              const message = error instanceof Error ? error.message : String(error)
              append(`Download failed: ${message}\n`)
              return { status: 'failed', detail: kept ? `${message}; ${partialNote}` : message }
            } finally {
              transfers.delete(String(job.id))
              try {
                await transport?.close?.()
              } catch {}
            }
          })()
          return {
            cancel: (reason) => {
              try {
                controller.abort(reason)
              } catch {}
            },
            done,
          }
        },
      })
      return { jobId: String(jobId), path: finalPath }
    },
  }

  ctx.effect(() => ctx.tools.register(downloadTool), 'task-progress: download_file tool')
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'plugin:task-progress',
    order: ctx.systemPrompt.getSectionOrder('TOOL_PWSH') + 1,
    get text() { return commandGuidance(appearAfterMs(), requireEstimate) },
    retirement: 'The task-progress long-command timing convention no longer applies.',
  }), 'task-progress: prompt convention')

  if (requireEstimate) {
    ctx.effect(() => ctx.tools.guard(execution => estimateGuard(execution, appearAfterMs())), 'task-progress: long-command estimate guard')
  }
}
