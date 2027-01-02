import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const clientPath = path.join(here, '..', 'lib', 'client.js')
const source = readFileSync(clientPath, 'utf8')

const storage = new Map()
let registration
vm.runInNewContext(source, {
  TextEncoder,
  window: {
    crypto: globalThis.crypto,
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    __ModuleLoader__: {
      load(value) {
        registration = value
      },
    },
  },
})

const results = []
function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition) })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

check('module registers under the package id', registration?.id === 'dsh-live-task-progress')
const ReactStub = {
  createElement: () => null,
  useEffect: () => {},
  useMemo: () => {},
  useState: () => {},
}
const mod = registration.factory((name) => {
  if (name === 'react') return ReactStub
  throw new Error(`unexpected module request: ${name}`)
})
const internals = mod.__test
check('module exposes inject list', Array.isArray(mod.inject) && ['slots', 'jobs', 'sessions', 'locale'].every(name => mod.inject.includes(name)))
check('zh and en dictionaries have identical keys', JSON.stringify(Object.keys(internals.zh)) === JSON.stringify(Object.keys(internals.en)))

const { reconcileRows } = internals
const itemA = { key: 'job-a' }
const itemB = { key: 'job-b' }
const panel = { key: 'tp-output-b' }
const initial = reconcileRows([], [itemA, itemB, panel], false)
check('motion: a new row is live', initial.length === 3 && initial.every(row => !row.leaving))
const partial = reconcileRows(initial, [itemB, panel], false)
check('motion: a departing row holds its position and last content',
  partial[0].leaving && partial[0].item === itemA && partial[1].item === itemB && !partial[1].leaving)
const latestB = { key: 'job-b', detail: 'updated' }
const refreshed = reconcileRows(partial, [latestB, panel], false)
check('motion: progress updates preserve the exit timer and refresh the live row',
  refreshed[0] === partial[0] && refreshed[1].item === latestB)
const closing = reconcileRows(refreshed, [], false)
check('motion: last task and open output leave together', closing.length === 3 && closing.every(row => row.leaving)
  && closing[1].item === latestB && closing[2].item === panel)
const back = reconcileRows(closing, [itemB], false)
check('motion: reappearing job cancels exit without duplicate or stale removal',
  back.filter(row => row.key === itemB.key).length === 1
  && back.some(row => !row.leaving && row.item === itemB) && !back.includes(closing[1]))
check('motion: reduced motion immediately discards exits', reconcileRows(closing, [], true).length === 0)
check('motion: empty dock retains nothing', reconcileRows([], [], false).length === 0)

const estimateCases = [
  ['Install deps (预计约 2 分钟)', 120],
  ['Build (ETA ~90s)', 90],
  ['Build (ETA 1h 30m 5s)', 5405],
  ['预计 1 小时 30 分钟', 5400],
  ['ETA 0.1s', 0.1],
  ['ETA 0s', undefined],
  ['等待（预计 1-3 分钟）', 180],
  ['等待（预计 1 分 30 秒）', 90],
  ['预计约 1.5 分钟', 90],
  ['Fast (预计 5 秒)', 5],
  ['Build something (2 minutes)', undefined],
]
for (const [text, expected] of estimateCases) {
  const actual = internals.parseEstimateSeconds(text)
  check(`estimate parses ${JSON.stringify(text)}`, actual === expected, String(actual))
}
const waitCases = [
  ['wait 5000ms', 5],
  ['wait 15 s', 15],
  ['wait 3 minutes', 180],
  ['等待 30 秒', 30],
  ['等待 750 毫秒', 0.75],
  ['等待 2 分钟', 120],
  ['Start-Sleep -Milliseconds 2500', 2.5],
  ['Start-Sleep -Seconds 5', 5],
  ['Start-Sleep 5', 5],
  ['sleep 45', 45],
  ['build 5s', undefined],
  ['wait 5s then run tests', undefined],
]
for (const [text, expected] of waitCases) {
  const actual = internals.parseWaitSeconds(text)
  check(`wait parses ${JSON.stringify(text)}`, actual === expected, String(actual))
}

const p1 = internals.parseDownloadProgress('42% · 12.8/20.7 MB · 8.4 MB/s · ETA 0:06 · 8 conn')
check('download line percent', p1.percent === 42)
check('download line has no estimate when measured', p1.estimateTotal === undefined)
const p2 = internals.parseDownloadProgress('Connecting… · est. total 2:00')
check('download line estimate', p2.estimateTotal === 120 && p2.percent === undefined && p2.connecting === true)
const p3 = internals.parseDownloadProgress('42% · 12.8/20.7 MB · 0 B/s · 8 conn · no data 12s')
check('download line stall', p3.stalled === 12 && p3.percent === 42)
check('formatClock', internals.formatClock(3661) === '1:01:01' && internals.formatClock(75) === '1:15')

const t = (key, params = {}) => (internals.zh[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ''))
check('duration label', internals.formatDurationLabel(120, t) === '2 分钟' && internals.formatDurationLabel(90, t) === '1 分 30 秒')

function argsOf(record) {
  return {
    text(key) {
      return typeof record[key] === 'string' ? record[key] : undefined
    },
    value(key) {
      return typeof record[key] === 'string' ? undefined : record[key]
    },
  }
}

const now = Date.now()
const shellJob = { id: 'pwsh-1', kind: 'pwsh', label: 'npm install', status: 'running', startedAt: now - 20000 }
const waitCall = { name: 'job_output', phase: 'start', args: argsOf({ job_id: 'pwsh-1', wait: true }) }
const lookup1 = internals.buildLookup(
  [shellJob],
  [{ name: 'pwsh', phase: 'start', args: argsOf({ command: 'npm install', description: 'Install deps (预计约 2 分钟)' }) }, waitCall],
  [],
)
const entry1 = lookup1.get('pwsh-1')
check('lookup: running shell description+estimate', entry1.description === 'Install deps (预计约 2 分钟)' && entry1.estimate === 120)
check('lookup: job_output wait marker', entry1.waiting === true)

const backgroundJob = { id: 'pwsh-2', kind: 'pwsh', label: 'npm test', status: 'running', startedAt: now - 20000 }
const lookup2 = internals.buildLookup(
  [backgroundJob],
  [],
  [{
    kind: 'tool-result',
    name: 'pwsh',
    content: [{ type: 'text', text: 'started background job pwsh-2' }],
    args: argsOf({ command: 'npm test', description: 'Run tests (预计 45 秒)' }),
  }],
)
check('lookup: background result estimate', lookup2.get('pwsh-2').description === 'Run tests (预计 45 秒)' && lookup2.get('pwsh-2').estimate === 45)

const running = { name: 'pwsh', phase: 'start', args: argsOf({ command: 'npm test', description: 'New ETA 15s' }) }
const promoted = {
  kind: 'tool-result', name: 'pwsh',
  content: [{ type: 'text', text: 'log\n[still running after 5000ms; moved to background job pwsh-2]' }],
  args: argsOf({ command: 'npm test', description: 'Original ETA 180s' }),
}
const otherJob = { ...backgroundJob, id: 'pwsh-3' }
const concurrent = internals.buildLookup([backgroundJob, otherJob], [running], [promoted])
check('lookup: background id wins over a repeated foreground command', concurrent.get('pwsh-2').estimate === 180
  && concurrent.get('pwsh-3').estimate === 15)
check('lookup: command from another shell is ignored', internals.buildLookup([backgroundJob],
  [{ ...running, name: 'bash' }], []).get('pwsh-2').estimate === undefined)
check('lookup: ambiguous commands get no invented estimate', internals.buildLookup([backgroundJob, otherJob],
  [running], []).get('pwsh-3').estimate === undefined)
check('lookup: partial id does not match', internals.buildLookup([{ ...backgroundJob, id: 'pwsh-' }],
  [], [promoted]).get('pwsh-').description === undefined)

// DSH 0.4 ChatSnapshot: keyed tool-call nodes with the call tree under data.root.
const foregroundStart = {
  callId: 'call-fg', name: 'pwsh', phase: 'start', time: now - 25000,
  args: argsOf({ command: 'npm run build', description: 'Build project (预计约 2 分钟)' }),
}
const backgroundStart = {
  callId: 'call-bg', name: 'pwsh', phase: 'start', time: now - 1000,
  args: argsOf({ command: 'npm test', description: 'Run tests (预计约 45 秒)', run_in_background: true }),
}
const completedTool = {
  kind: 'tool-result', callId: 'call-done', name: 'pwsh',
  args: argsOf({ command: 'npm test', description: 'Original ETA 180s' }),
  content: [{ type: 'text', text: 'started background job pwsh-2' }], subCalls: [],
}
const nestedTool = {
  kind: 'tool-result', callId: 'call-child', name: 'pwsh',
  args: argsOf({ command: 'npm run child', description: 'Child build (ETA ~30s)' }),
  content: [{ type: 'text', text: 'done' }], subCalls: [],
}
const parentTool = { kind: 'tool-result', callId: 'call-parent', name: 'run_code', args: argsOf({}), content: [], subCalls: [nestedTool] }
const modernSnapshot = {
  // These legacy arrays must be ignored while the modern node store is present.
  legacy: { runningCalls: [{ name: 'pwsh', phase: 'start', args: argsOf({ command: 'stale', description: 'Stale ETA 999s' }) }], nodes: [] },
  nodes: {
    values: () => [
      { kind: 'assistant', data: {} },
      { kind: 'tool-call', data: { root: foregroundStart } },
      { kind: 'tool-call', data: { root: backgroundStart } },
      { kind: 'tool-call', data: { root: completedTool } },
      { kind: 'tool-call', data: { root: parentTool } },
      { kind: 'tool-call', data: { root: foregroundStart } },
    ],
  },
}
const activity = internals.readChatActivity(modernSnapshot.nodes.values())
check('DSH 0.4 chat: reads keyed tool-call nodes instead of legacy arrays',
  activity.modern && activity.runningCalls.length === 2 && activity.runningCalls[0] === foregroundStart)
check('DSH 0.4 chat: collects settled roots and recursive subcalls without duplicates',
  activity.nodes.length === 3 && activity.nodes.includes(completedTool) && activity.nodes.includes(nestedTool)
  && activity.nodes.filter(node => node === completedTool).length === 1)
const legacyActivity = internals.readChatActivity(undefined, [backgroundStart], [completedTool])
check('older chat snapshots still use legacy arrays', !legacyActivity.modern
  && legacyActivity.runningCalls[0] === backgroundStart && legacyActivity.nodes[0] === completedTool)
const emptyActivity = internals.readChatActivity(undefined, undefined, undefined)
check('missing chat snapshot yields empty activity', !emptyActivity.modern && emptyActivity.runningCalls.length === 0 && emptyActivity.nodes.length === 0)

const describedJob = { ...shellJob, id: 'pwsh-described', description: 'Deploy service (预计约 90 秒)' }
const describedLookup = internals.buildLookup([describedJob], [], [])
check('DSH 0.4 job description: title and estimate survive without legacy chat',
  describedLookup.get('pwsh-described').description === describedJob.description
  && describedLookup.get('pwsh-described').estimate === 90)
const describedView = internals.buildView(describedJob, describedLookup.get('pwsh-described'), now, t)
check('DSH 0.4 job description: estimated shell view keeps title and ETA',
  describedView.title === describedJob.description && describedView.variant === 'estimated' && !describedView.synthetic)
const describedWaiting = internals.buildLookup([describedJob],
  [{ name: 'job_output', phase: 'start', args: argsOf({ job_id: 'pwsh-described', wait: true }) }], []).get('pwsh-described')
check('DSH 0.4 job description: a blocking job_output still marks skip-wait',
  describedWaiting.waiting === true && describedWaiting.description === describedJob.description && describedWaiting.estimate === 90)

const pendingOnly = internals.foregroundJobs(activity.runningCalls, [])
check('DSH 0.4 foreground: only a running non-background shell call becomes pending',
  pendingOnly.length === 1 && pendingOnly[0].id === 'pending:call-fg' && pendingOnly[0].kind === 'pwsh'
  && pendingOnly[0].label === 'npm run build' && pendingOnly[0].description === foregroundStart.args.text('description')
  && pendingOnly[0].startedAt === foregroundStart.time && pendingOnly[0].synthetic === true)
const pendingLookup = internals.buildLookup(pendingOnly, activity.runningCalls, activity.nodes)
const pendingView = internals.buildView(pendingOnly[0], pendingLookup.get('pending:call-fg'), now, t)
check('DSH 0.4 foreground: pending row shows description, elapsed time and ETA',
  pendingView.title === 'Build project (预计约 2 分钟)' && pendingView.variant === 'estimated'
  && pendingView.detail === '预计约 2 分钟 · 已用 0:25 · 剩余 1:35', pendingView.detail)
check('DSH 0.4 foreground: pending row is read-only', pendingView.synthetic === true && pendingView.canSkip === false)
const promotedJob = { id: 'pwsh-promoted', kind: 'pwsh', label: 'npm run build', status: 'running', startedAt: foregroundStart.time + 250 }
check('DSH 0.4 foreground: a promoted job row replaces the pending row', internals.foregroundJobs([foregroundStart], [promotedJob]).length === 0)

const concurrentCall = { ...foregroundStart, callId: 'call-fg2' }
check('one promoted job cannot swallow two concurrent calls',
  internals.foregroundJobs([foregroundStart, concurrentCall], [promotedJob]).length === 1)
check('completed jobs cannot hide a fresh foreground call',
  internals.foregroundJobs([foregroundStart], [{ ...promotedJob, status: 'completed' }]).length === 1)
check('an unrelated description cannot mask a foreground row',
  internals.foregroundJobs([foregroundStart], [{ ...promotedJob, description: 'Another build' }]).length === 1)
check('settled foreground call disappears even with a stale start',
  internals.readChatActivity([...modernSnapshot.nodes.values(),
    { kind: 'tool-call', data: { root: { ...completedTool, callId: foregroundStart.callId } } },
  ]).runningCalls.length === 1)

const downloadJob = { id: 'download-1', kind: 'download', label: 'model.bin', status: 'running', startedAt: now - 20000, progress: '42% · 12.8/20.7 MB · 8.4 MB/s · ETA 0:06 · 8 conn' }
const downloadView = internals.buildView(downloadJob, undefined, now, t)
const queueView = internals.buildView({ ...downloadJob, progress: 'Queued' }, undefined, now, t)
check('queued jobs have no moving transfer bar', queueView.variant === 'queued' && queueView.detail === '排队中 · 0:20')
const pausedView = internals.buildView({ ...downloadJob, progress: 'Paused · 42% · 42 MB/100 MB · 0 B/s · 2 conn · no data 30s' }, undefined, now, t)
check('paused downloads show measured bytes without a stale stall warning', pausedView.tone === 'normal'
  && pausedView.fill === 0.42 && pausedView.detail === '已暂停 · 42% · 42 MB/100 MB')
check('view: measured download', downloadView.variant === 'measured' && Math.abs(downloadView.fill - 0.42) < 0.0001 && downloadView.title === '下载 model.bin')
const shellView = internals.buildView({ ...shellJob, startedAt: now - 48000 }, entry1, now, t)
check('view: estimated shell', shellView.variant === 'estimated' && shellView.estimated === true && shellView.detail === '预计约 2 分钟 · 已用 0:48 · 剩余 1:12', shellView.detail)
check('view: waiting shell exposes skip wait', shellView.canSkip === true)
const noEta = internals.buildView(shellJob, { description: 'Install packages', waiting: true }, now, t)
check('view: no ETA still tracks elapsed time and allows skipping a wait',
  noEta.variant === 'indeterminate' && !noEta.estimated && noEta.detail === '已用 0:20' && noEta.canSkip, noEta.detail)
const overrunView = internals.buildView({ ...shellJob, startedAt: now - 150000 }, entry1, now, t)
check('view: overrun warning', overrunView.tone === 'warn' && overrunView.fill === 0.95 && overrunView.detail === '已用 2:30 · 已超预计 0:30', overrunView.detail)
const connectingJob = { id: 'download-2', kind: 'download', label: 'slow.bin', status: 'running', startedAt: now - 48000, progress: 'Connecting… · est. total 2:00' }
const connectingView = internals.buildView(connectingJob, undefined, now, t)
const zeroView = internals.buildView({ ...connectingJob, startedAt: now, progress: 'Connecting… · est. total 0:00' }, undefined, now, t)
check('view: zero download estimate never produces NaN', zeroView.variant === 'indeterminate' && Number.isFinite(zeroView.fill))
check('view: estimated download while connecting', connectingView.variant === 'estimated' && connectingView.estimated === true && Math.abs(connectingView.fill - 0.4) < 0.0001)
const stalledJob = { ...downloadJob, progress: '42% · 12.8/20.7 MB · 0 B/s · 8 conn · no data 12s' }
const stalledView = internals.buildView(stalledJob, undefined, now, t)
check('view: stall warns without hiding measured value', stalledView.tone === 'warn' && stalledView.variant === 'measured' && Math.abs(stalledView.fill - 0.42) < 0.0001)
const waitingDownloadView = internals.buildView(downloadJob, { description: undefined, estimate: undefined, waiting: true }, now, t)
check('view: waiting download never exposes skip wait', waitingDownloadView.canSkip === false)
const waitJob = { id: 'wait-1', kind: 'wait', label: 'wait 20000ms', status: 'running', startedAt: now - 11000 }
const waitView = internals.buildView(waitJob, undefined, now, t)
check('view: standalone wait never exposes skip', !internals.buildView(waitJob, { waiting: true }, now, t).canSkip)
check('view: a wait background job gets a timed estimate', waitView.variant === 'estimated' && waitView.estimated === true && waitView.title === 'wait 20000ms' && waitView.detail === '预计约 20 秒 · 已用 0:11 · 剩余 0:09', waitView.detail)
const sleepJob = { id: 'pwsh-sleep', kind: 'pwsh', label: 'Start-Sleep -Milliseconds 30000', status: 'running', startedAt: now - 12000 }
const sleepView = internals.buildView(sleepJob, { description: undefined, estimate: undefined, waiting: false }, now, t)
check('view: a shell sleep label gets a timed estimate', sleepView.variant === 'estimated' && sleepView.estimated === true && sleepView.detail === '预计约 30 秒 · 已用 0:12 · 剩余 0:18', sleepView.detail)
const waitShellJob = { id: 'pwsh-wait', kind: 'pwsh', label: 'Start-Sleep -Milliseconds 180000', status: 'running', startedAt: now - 10000 }
const waitLookup = internals.buildLookup(
  [waitShellJob],
  [{ name: 'pwsh', phase: 'start', args: argsOf({ command: 'Start-Sleep -Milliseconds 180000', description: 'wait 180000ms' }) }],
  [],
)
check('lookup: a wait description becomes an estimate', waitLookup.get('pwsh-wait').estimate === 180)

const effects = []
const locales = []
const slots = []
const appearRef = { get: () => 2500, getSnapshot: () => 2500, subscribe: () => () => {} }
const ctx = {
  effect(fn, label) {
    effects.push(label)
    return fn()
  },
  locale: {
    register(namespace, dicts) {
      locales.push({ namespace, dicts })
      return () => {}
    },
  },
  slots: {
    inject(slot, callback) {
      return callback()
    },
    register(options, component) {
      slots.push({ options, component })
      return () => {}
    },
  },
  jobs: {
    state: { getSnapshot: () => ({ rows: {}, observed: {} }), subscribe: () => () => {} },
    watchRows: () => () => {},
    observe: () => () => {},
    kill: async () => ({ ok: true, value: { outcome: 'requested' } }),
  },
  sessions: { using: async () => ({ ok: true, value: { accepted: true } }) },
}
mod.apply(ctx, { appearAfterMs: appearRef })
check('apply registers the locale namespace', locales.length === 1 && locales[0].namespace === 'taskProgress' && locales[0].dicts.zh && locales[0].dicts.en)
check('apply registers the input dock entry', slots.length === 3 && slots[0].options.name === 'conversation.input.dock' && slots[0].options.id === 'task-progress' && slots[0].options.order === -10)
check('plugin detail page registers its bundle settings', slots[2]?.options.name === 'plugins.bundle.config'
  && slots[2]?.options.key === 'dsh-live-task-progress' && typeof slots[2].component === 'function')
check('shortcut and settings use the same mounted target only on our bundle',
  slots[1].options.name === 'plugins.detail.actions'
  && slots[1].options.inject().target === slots[2].options.inject().target
  && slots[1].component({ subject: { kind: 'bundle', pkg: { name: 'another', enabled: true } } }) === null)
const defaults = internals.preferences({ limit: 999, delay: -1, motion: 'unknown', follow: null })
check('malformed client preferences restore instant display and safe defaults',
  defaults.limit === 4 && defaults.delay === 0 && defaults.motion === 'fluid' && defaults.follow)
check('result duration accepts supported values including off and rejects invalid data',
  defaults.hold === 1600 && internals.preferences({hold:0}).hold === 0 &&
  internals.preferences({hold:5000}).hold === 5000 && internals.preferences({hold:'0'}).hold === 1600)
const fast = internals.preferences({ limit: 1, delay: 0, motion: 'off', compact: true, follow: false, highlight: false })
check('instant display and explicit opt-outs survive normalization',
  fast.limit === 1 && fast.delay === 0 && fast.motion === 'off' && fast.compact && !fast.follow && !fast.highlight)
const injected = slots[0].options.inject()
let sent
ctx.sessions.using = async (sessionId, _source, run) => run({ binding: { session: {
  async command(line) { sent = { sessionId, line }; return { ok: true, value: { matched: true } } },
} } })
await injected.controlDownload('session-1', 'download-1', 'pause')
check('pause goes through the owning session command', sent.sessionId === 'session-1' && sent.line === '/tp-download pause download-1')
check('injected appearAfterMs source is the synced config field', injected.hooks.appearAfterMs === appearRef)
check('injected functions exist', ['watchRows', 'observe', 'kill', 'steer'].every(name => typeof injected[name] === 'function'))


const { terminalProgress, historyKey, predict, settledView, outcome } = internals
for (const [command, line, expected] of [
  ['git clone', 'Receiving objects: 10% (1/10)\r\x1b[32mReceiving objects: 30% (3/10)\x1b[0m', 30],
  ['git fetch', 'remote: Compressing objects: 100% (45/45), done.\rResolving deltas: 12% (3/25)', 12],
  ['python train.py', 'Epoch:  25%|██     | 1/4 [00:12<00:36, 12.0s/it]', 25],
  ['pnpm build', 'Building modules 7/36', 19],
  ['cmd', '进度：29/100', 29],
  ['cargo build', 'Building [==>     ] 12/20: app', 60],
  ['pytest', 'tests/a.py .... [  4%]', 4],
  ['pip install', '━━━━ 2.5/5.0 MB 2.3 MB/s', 50],
  ['docker pull', '42: Downloading [===>  ] 10MB/40MB', 25],
  ['curl -O', ' 25  100M  25  25M  0 0  111k  0  0:01:00  0:00:15  0:00:45  120k', 25],
  ['curl -#', '###   12.5%', 12.5],
  ['wget', 'file 56%[======>  ]', 56],
  ['7z x', '  37% 42 - file', 37],
  ['ffmpeg', 'Duration: 00:10:00.00\nframe=50 fps=30 time=00:02:30.00 bitrate=100', 25],
  ['ffmpeg', 'Duration: 00:00:10\nout_time=00:00:07.0\nspeed=1x\nprogress=continue', 70],
  ['ffmpeg', 'frame=50 time=00:00:09', undefined],
  ['pytest', 'Coverage 98%', undefined],
  ['bash', 'Tests 1/2/2024', undefined],
  ['pwsh', 'Progress 200/100', undefined],
  ['pwsh', 'progress 0/0', undefined],
  ['git', 'Receiving objects: 90% (1/10)', undefined],
  ['pip', '1 MB / 2 GB', undefined],
  ['pip', 'Downloading 22%\nERROR: interrupted', undefined],
  ['build', 'Building 100%\nStarting server', undefined],
  ['bash', 'a password 44% and disk 80%', undefined],
]) check('terminal ' + command + ' ' + line.slice(-22).trim(), terminalProgress(line, command)?.percent === expected)
check('defaults: phase detection and graph on, learning opt-in, automatic coexistence',
  defaults.detect && defaults.graph && !defaults.learn && defaults.timeline === 'auto')
const off = internals.preferences({ detect: false, graph: false, timeline: 'normal', learn: true })
check('source preferences persist', !off.detect && !off.graph && off.learn && off.timeline === 'normal')
const sample = { id: 'shell-1', label: 'pnpm test', kind: 'pwsh', status: 'running', startedAt: Date.now() - 30000 }
const { classify, shellTitle, callTitle, buildSignal, advance, rateWindow, remaining, forecastView,
  createLedger, historyData, historyStats, fingerprint } = internals
check('automatic estimates and short activities enabled without persistence', defaults.smart && defaults.activity && !defaults.learn)
check('unknown options or scripts cannot enter history', !historyKey({ ...sample, label: 'pnpm test --token=secret' }) &&
  !historyKey({ ...sample, label: 'git clone secret' }) && !historyKey({ ...sample, label: 'pnpm build && pnpm test' }))
check('equivalent commands group without mixing scopes', classify('pnpm run build').signature === classify('pnpm build').signature &&
  classify('cargo build --release').signature !== classify('cargo build').signature &&
  classify('cd docs && pnpm test').signature !== classify('cd app && pnpm test').signature)
for (const [command, expected] of [
  ['pnpm install && pnpm build && pnpm test', '安装依赖 → 构建项目 → 运行测试'],
  ['rg -n login src/login.ts', '搜索代码 · login.ts'],
  ['$env:NODE_ENV="production"; npm run build', '构建项目'],
  ['npm run test:unit', '运行单元测试'], ['pnpm test:e2e', '运行端到端测试'],
  ['pnpm dev', '启动开发服务'], ['npm run format', '格式化代码'],
  ['pnpm -r build', '构建项目'], ['pnpm --filter web build', '构建项目 · web'],
  ['pnpm -C packages/web run build', '构建项目 · web'], ['npm --prefix api test', '运行测试 · api'],
  ['pnpm --filter=@app/web build', '构建项目 · web'], ['bun run build', '构建项目'],
  ['npx playwright test', '运行端到端测试'], ['uv run pytest', '运行测试'],
  ['node --test', '运行测试'], ['npm i', '安装依赖'],
  ['pnpm test -- --run', '运行测试'], ['Set-Location "C:/My Project/widget"; npm run build', '构建项目 · widget'],
  ['cd web && pnpm build', '构建项目 · web'], ['cargo build --release', '构建发布版本'],
  ['npx tsc --noEmit', '检查类型'], ['dotnet build', '构建项目'], ['go test ./...', '运行测试'],
  ['docker build .', '构建项目'], ['mvn package', '打包应用'], ['./gradlew assembleRelease', '打包应用'],
  ['Get-Content "C:/home/doc/package.json"', '读取文件 · package.json'], ['rg -n secret', '搜索代码'],
  ['git diff --stat', '比较代码改动'], ['git status -sb', '检查 Git 状态'], ['pnpm install', '安装依赖'],
  ['pytest test_login.py', '运行测试 · test_login.py'], ['npm run build:admin', '构建项目 · admin'],
  ['cat ~/.env', '读取文件'], ['unknown --token=abc', '执行命令'],
]) check('friendly title: ' + command, shellTitle(command, command, t) === expected, shellTitle(command, command, t))
check('a specific natural description outranks a generic test name',
  shellTitle('npm test', '验证登录页表单的错误处理（预计 1 分钟）', t) === '验证登录页表单的错误处理')
check('untrusted assignment does not replace title', shellTitle('npm test', 'TOKEN=abc', t) === '运行测试')
check('file action suppresses full path', callTitle({ name: 'edit', args: argsOf({ file_path: 'a/b/login.ts' }) }, t) === '修改文件 · login.ts')
check('no redundant timeline activity', !callTitle({ name: 'timeline_tasks' }, t))
for (const [cmd, line, stage, percent] of [
  ['ninja', '[5/10] Building CXX object foo.o', 'compile', 50],
  ['cmake --build .', '[ 71%] Linking CXX executable app', 'compile', 71],
  ['next build', 'Generating static pages (3/12)', 'pages', 25],
  ['npm test', 'Test Suites: 2 passed, 2 of 4 total', 'tests', 50],
  ['vitest', 'Test Files 1 passed (1/4)', 'tests', 25],
  ['webpack', '<s> [webpack.Progress] 65% building', 'bundle', 65],
  ['vite build', 'transforming...', 'transform'], ['vite build', 'rendering chunks...', 'render'],
  ['vite build', 'computing gzip size...', 'gzip'], ['gradle build', '> Task :app:compileJava', 'compile'],
  ['next build', 'Collecting page data ...', 'collect'], ['mvn package', '[INFO] Building jar: target/a.jar', 'package'],
  ['docker build', '#4 [build 2/5] COPY src /app', undefined, 40],
  ['pnpm test', 'Testing 1/2', undefined, 50],
]) {
  const result = buildSignal(line, cmd)
  check('build output: ' + line, result && result.stage === stage && result.percent === percent, JSON.stringify(result))
}
check('pnpm adds packages without fabricating a denominator',
  buildSignal('Progress: resolved 400, reused 307, downloaded 12, added 9', 'pnpm install')?.value === '9')
check('invalid counters never expose a ratio', !buildSignal('[6/0] Building a', 'ninja') &&
  !buildSignal('Generating static pages (15/10)', 'next build'))
let model
for (const [i, n] of [10, 20, 30].entries()) {
  model = advance(model, buildSignal('Building modules ' + n + '/100'), 1000 * i)
  if (i < 2) check('insufficient counters do not predict ' + i, !rateWindow(model, i * 1000))
}
check('rate is local to the phase', Math.abs(rateWindow(model, 2000).low - 5.6) < .01)
{
  const point = (n, prev, at) => advance(prev, buildSignal('Building modules ' + n + '/100'), at)
  const slow = point(30, point(20, point(10, undefined, 0), 6000), 12000)
  check('slow steps retain an estimate between two normal updates', rateWindow(slow, 18000)?.source === 'rate')
  check('stale speed expires even when the identical counter is printed again',
    !rateWindow(point(30, model, 7500), 7500))
  const stalled = point(30, model, 16000)
  const stale = forecastView({job: {...sample, startedAt:0}},
    {samples:[{ms:45000},{ms:47000}]}, stalled, 16000, true, t)
  check('stalled counter shows the exact last value without fallback ETA',
    stale.fill === .3 && stale.detail.includes('0:14 未变化') && !stale.detail.includes('约剩'))
  check('first progress after a long pause does not use the old speed', !rateWindow(point(40, stalled, 16500),16500))
  check('an unsampled burst cannot mask a rollback', !rateWindow(point(31, point(35, model, 2020), 2120), 2120))
  const warm = [31,32,33,34,35,36,37].reduce((prev, n, i) => point(n, prev, 3000 + i * 1000), model)
  check('recent throughput takes over after a fast warm-up', Math.abs(rateWindow(warm, 9000).low - 50.4) < .01)
  const atEnd = forecastView({job:sample}, null, point(100, model, 3500), 3500, true, t)
  check('100 percent does not announce command success',
    atEnd.detail.includes('命令仍在运行') && !atEnd.detail.includes('已完成') && !atEnd.ended)
}
check('clock, count and ETA coexist', /30%.*30\/100.*本阶段约剩.*已用/.test(forecastView(
  {job: {...sample, startedAt: 0}}, null, model, 2000, true, t).detail))
const noise = { ...advance(model, undefined, 2500), outputAt: 2500, interrupted: true }
check('grace period tolerates incidental output and expires', forecastView({job:sample}, null, noise, 2800, true, t).fill === .3 &&
  forecastView({job:sample}, null, noise, 8000, true, t).fill === undefined)
check('silent logs warn without a stale ETA', /未见新输出/.test(forecastView({job:sample}, null, noise, 63000, true, t).detail))
check('phase boundary, reset, rollback and denominator change discard old speed',
  !rateWindow(advance(model, buildSignal('rendering chunks...'), 2200), 2200) &&
  !advance(model, buildSignal('ERROR: failed'), 2200).signal &&
  !rateWindow(advance(model, buildSignal('Building modules 1/100'), 2300), 2300) &&
  !rateWindow(advance(model, buildSignal('Building modules 40/200'), 2300), 2300))
check('cold/warm split does not return a precise prediction', !predict([10, 11, 200, 201]) && !predict([30]))
check('valid history prefers stable cluster', predict([10, 10, 11, 140])?.center === 10.5)
const burst = Array.from({ length: 100 }, (_, i) => i).reduce((prev, n) =>
  advance(prev, buildSignal('Progress ' + n + '/150'), n * 30), undefined)
check('high-frequency progress retains enough time for a rate estimate', rateWindow(burst, 3000)?.source === 'rate')
check('activity summary immediately yields to a detailed task',
  reconcileRows([{ key: 'turn', item: {} }], [{ key: 'job-3' }], false).length === 1)
const historical = [{ms:30000,marks:{render:26000}},{ms:33000,marks:{render:28000}}]
check('phase history uses time after the matching stage', remaining(historical,5,advance(undefined,{stage:'render'},4000),5000).source === 'stage')
check('deadlines expire', !remaining(historical,60,undefined,60000))
const ledger = createLedger()
const noop = () => {}
const runJob = (i, status='completed', exitCode=0) => {
  const job = {...sample, id:'run-'+i, startedAt: sample.startedAt + i * 2000}
  ledger.sync([job], [job], 'workspace-a', false, noop)
  const record = ledger.find(job)
  const ended = {...job, status, exitCode, finishedAt: job.startedAt + 5000}
  ledger.sync([], [ended], 'workspace-a', false, noop)
  ledger.sync([], [ended], 'workspace-a', false, noop)
  return record
}
runJob(0)
runJob(1, 'failed')
runJob(2, 'completed', 1)
runJob(3, 'killed')
check('single success is a reference only', runJob(4).samples.length === 1)
check('short jobs below display threshold still teach the model', runJob(5).initial === 5)
check('default uses no persistent storage', storage.size === 0)
check('workspace fingerprints differ', await fingerprint('app', 'pnpm test') !== await fingerprint('docs', 'pnpm test'))
const parallel = [1, 2].map(i => ({ ...sample, id: 'parallel-' + i }))
ledger.clear()
ledger.sync(parallel, parallel, 'app', false, noop)
ledger.sync([], parallel.map((job, i) => ({ ...job, status: 'completed', finishedAt: job.startedAt + 5000 + i })), 'app', false, noop)
ledger.sync([sample], [sample], 'app', false, noop)
check('parallel completions both survive', ledger.find(sample).samples.length === 2)
const keep = async (job, scope) => {
  ledger.sync([job], [job], scope, true, noop)
  await ledger.find(job).ready
  return ledger.find(job)
}
ledger.clear()
await keep(sample, 'private-workspace')
ledger.sync([], [{...sample,status:'completed',finishedAt:sample.startedAt+8000}], 'private-workspace', true, noop)
const serialized = JSON.stringify([...storage.values()])
check('persistent records contain no command, directory, session or job id',
  historyStats(historyData()).n === 1 && !/private-workspace|pnpm|shell-1/.test(serialized))
ledger.clear()
check('workspace history survives a fresh ledger', (await keep(sample, 'private-workspace')).samples.length === 1)
ledger.clear()
check('other workspaces have no samples', (await keep(sample, 'other-workspace')).samples.length === 0)
check('median forecast error counts only predicted jobs',
  historyStats({a:[{ms:10000,initial:12},{ms:5000}]}).error === '20%')
check('nonzero shell exit is a failure', outcome({ ...sample, status: 'completed', exitCode: 2 }) === 'failed')
for (const status of ['completed', 'failed', 'killed']) {
  const row = settledView({ estimated: true, fill: .4, canSkip: true }, status, key => key)
  check('terminal view ' + status, row.fill === Number(status === 'completed') &&
    row.detail === 'status.' + status && !row.canSkip && !row.estimated && row.synthetic)
}

{
  const { taskRows } = internals
  const live = (id, startedAt) => ({ id, job: { id, startedAt, status: 'running' } })
  const a = live('new', 3), b = live('short', 2), c = live('old', 1)
  const ids = rows => rows.map(row => row.id).join(',')
  const result = (view, status) => ({ ...view.job, status })
  const done = result(b, 'completed')
  const failed = taskRows([b], [], [{...done, exitCode:2, finishedAt:65002}], 123000, 1)[0]
  check('result uses exit code and exact job timestamps, not render time',
    settledView(b, failed.ended, t, failed.result).detail === '失败 · 退出码 2 · 用时 1:05')
  check('invalid result metadata cannot add a bogus duration or arbitrary exit text',
    settledView(b, 'failed', t, {finishedAt:1,exitCode:'private'}).detail === '失败')
  for (const status of ['completed', 'failed', 'killed']) {
    const rows = taskRows([a, b, c], [a, c], [c.job, result(b, status), a.job], 100, 3)
    check('motion: middle row stays in place on ' + status,
      ids(rows) === 'new,short,old' && rows[1].ended === status)
    const final = settledView({ ...b, forecast: true, variant: 'measured', fill: .9 }, status, key => key)
    check('motion: retain forecast layout on ' + status,
      final.forecast && (status === 'completed' ? final.fill === 1 : final.stoppedFill === .9))
    const still = taskRows(rows, [a, c], [], 1699, 3)
    check('motion: no timer reset or replay on ' + status, still[1] === rows[1] &&
      ids(taskRows(still, [a, c], [result(b, status)], 1700, 3)) === 'new,old')
  }
  const tied = [live('new', 2), b, live('old', 2)]
  check('motion: stable ties and simultaneous results despite reversed registry',
    ids(taskRows(tied, [tied[2]], [done, result(tied[0], 'failed')], 1, 3)) === 'new,short,old')
  const first = taskRows([a, b, c], [a, c], [done], 0, 3)
  check('motion: configured result lifetime is applied once',
    taskRows([b], [], [done], 10, 3, 800)[0].expiresAt === 810 &&
    taskRows([b], [], [done], 10, 3, 5000)[0].expiresAt === 5010)
  check('motion: disabling result feedback drops new and held results',
    ids(taskRows([a, b, c], [a, c], [done], 10, 3, 0)) === 'new,old' &&
    ids(taskRows(first, [a, c], [done], 10, 3, 0)) === 'new,old')
  const second = taskRows(first, [c], [result(a, 'killed'), done], 500, 3)
  check('motion: staggered exits expire independently', ids(second) === 'new,short,old' &&
    ids(taskRows(second, [c], [], 1600, 3)) === 'new,old')
  const extra = live('waiting', 0)
  check('motion: defer overflow until the result expires',
    ids(taskRows(first, [a, c, extra], [], 500, 3)) === 'new,short,old' &&
    ids(taskRows(first, [a, c, extra], [], 1600, 3)) === 'new,old,waiting')
  const reused = live('short', 4)
  check('motion: reused job id never inherits the old result',
    taskRows(first, [reused, a, c], [reused.job], 500, 3)[0] === reused &&
    taskRows([b], [], [result(reused, 'completed')], 500, 3).length === 0)
  check('motion: no result for synthetic, absent or previously hidden jobs',
    taskRows([{ ...b, synthetic: true }, a], [], [done, result(c, 'failed')], 1, 3).length === 0)
}

{
  const { failureCause, waitingSignal, collectBurst, summarizeForeground, stagePlan, markStage } = internals
  for (const prompt of ['Continue? [y/N]', 'Proceed (Y/n)?', 'Password:', 'Enter passphrase for key:', '请按任意键继续. . .']) {
    check('interactive prompt: ' + prompt, waitingSignal(prompt) === 'prompt')
  }
  check('retry is a log signal, not a diagnosis', waitingSignal('WARN: will retry in 10 seconds') === 'retry')
  check('only the last line can request input', !waitingSignal('Continue? [y/N]\nBuilding 4/5') &&
    !waitingSignal('retry count 8') && !waitingSignal('password validation passed'))
  const base = { job: { status: 'running', startedAt: 0 }, variant: 'indeterminate' }
  const waiting = forecastView(base, null, { waiting: 'prompt' }, 1500, false, t)
  check('waiting preempts both estimates and the moving bar', waiting.waiting && !waiting.estimated &&
    /等待输入/.test(waiting.detail) && !waiting.detail.includes('约剩'))
  const stale = forecastView(base, null, { waiting: 'retry', outputAt: 0 }, 61000, true, t)
  check('old retry notice gives way to silence', stale.waiting && stale.detail.includes('未见新输出'))
  const slow = forecastView(base, { samples: [{ms:10000},{ms:10000}] }, undefined, 20000, true, t)
  check('slower than repeatable jobs', slow.tone === 'warn' && slow.detail.includes('2.0 倍'))
  const ts = failureCause('\x1b[31mC:\\private\\Login.tsx(128,5): error TS2322: secret=hidden\x1b[0m\nnpm failed', t)
  check('TypeScript concise basename and line only', ts === '类型检查错误 TS2322 · Login.tsx:128')
  for (const [text, part] of [
    ['npm error code ENOSPC', '磁盘'], ['fatal: Authentication failed for private-url', 'Git'],
    ['error EACCES', '权限'], ['Error: listen EADDRINUSE', '端口'], ['error ETIMEDOUT', '超时'],
    ['dns ENOTFOUND private-host', '域名'], ['Error: Cannot find module abc', '模块'],
    ['Traceback (most recent call last):\nValueError: private', 'ValueError'], ['Tests: 3 failed, 2 passed', '3 项'],
    ['error[E0308]: mismatch', 'E0308'], ['main.cs(4): error CS1001', 'CS1001'],
  ]) {
    const reason = failureCause(text, t)
    check('failure: ' + part, reason?.includes(part) && !reason.includes('private'))
  }
  check('unknown error and truncated old cause have no guessed reason', !failureCause('bad input', t) &&
    !failureCause('ENOSPC\n' + 'x'.repeat(8200), t))
  check('no error reason on successful or killed jobs', ['completed','killed'].every(status =>
    !settledView(base, status, t, {reason:ts}).reason))
  check('failure remains in original place with its code', settledView(base, 'failed', t, {reason:ts,exitCode:2})
    .detail.includes(ts + ' · 退出码 2'))
  const seq = { start: 0, samples: [30000,31000,29000].map(ms => ({ ms, marks:{types:1000,modules:6000,render:26000} })), marks:{} }
  markStage(seq,'types',1000)
  markStage(seq,'modules',6000)
  markStage(seq,'modules',9000)
  const mid = advance(undefined,buildSignal('Building modules 50/100'),16000)
  const plan = stagePlan(seq,mid,16000)
  check('segment widths use typical duration, not equal thirds', plan?.index === 1 && plan.cuts.length === 2 &&
    Math.abs(plan.fill - 15/29) < .001 && plan.range.source === 'plan')
  check('repeat counters preserve original stage timestamp', seq.marks.modules === 6000)
  const combined = forecastView(base,seq,mid,16000,true,t)
  check('whole-job forecast is labeled separately from current percentage',
    combined.detail.includes('阶段 2/3') && combined.detail.includes('50%') && combined.detail.includes('全程约剩') &&
    combined.basis.includes('3 次') && combined.estimated)
  check('no history means no stage guesses', !stagePlan({...seq,samples:seq.samples.slice(1)},mid,16000))
  check('disable predictions keeps actual counter', forecastView(base,seq,mid,16000,false,t).fill === .5 &&
    !forecastView(base,seq,mid,16000,false,t).cuts)
  check('stalled plan yields to exact counter', forecastView(base,seq,mid,30000,true,t).fill === .5 &&
    !forecastView(base,seq,mid,30000,true,t).cuts)
  const bad = marks => !stagePlan({...seq,samples:[...seq.samples.slice(1),{ms:31000,marks}]},mid,16000)
  check('reordered stages and invalid timestamps never generate segments',
    bad({modules:6000,types:1000,render:26000}) && bad({types:-2,modules:6000,render:26000}) &&
    bad({types:0,modules:'6000',render:26000}) && bad({types:0,modules:6000,unknown:26000}))
  check('outlying phase lengths suppress segmented forecasts', !stagePlan({...seq,samples:seq.samples.map((s,i) =>
    ({...s,marks:{...s.marks,modules:[3000,10000,24000][i]}}))},mid,16000))
  markStage(seq,'types',20000)
  check('repeated loops invalidate stage order', seq.ambiguous && !Object.keys(seq.marks).length && !stagePlan(seq,mid,20000))
  const state = {}
  const old = {kind:'tool-result',name:'read',callId:'old'}
  const a = {name:'read',callId:'a',phase:'start'}
  const b = {name:'grep',callId:'b',phase:'start'}
  const wrapper = {name:'run_code',callId:'wrap',phase:'start'}
  const first = collectBurst(state,[wrapper,a],[old],0)
  check('historical files and run_code are not counted', first.read === 1)
  const both = collectBurst(state,[a,b],[old,{...a,kind:'tool-result'}],100)
  check('parallel and repeated events count once', both.read === 1 && both.search === 1)
  const fast = collectBurst(state,[],[old,{...a,kind:'tool-result'},{kind:'tool-result',name:'edit',callId:'fast'}],200)
  check('fast edits can arrive as settled only', fast.edit === 1)
  check('long gap starts fresh group', collectBurst(state,[{...a,callId:'after'}],[],15000).search === 0)
  check('non-file command breaks a burst', !collectBurst(state,[{name:'pwsh',callId:'next',args:argsOf({command:'npm run build'})}],[],16000))
  const fg = {id:'pending:1',synthetic:true,startedAt:0}
  const turn = {id:'1',active:true,grouped:true}
  check('merge short foreground calls only', summarizeForeground([fg],turn,2000) &&
    !summarizeForeground([fg],turn,10000) && !summarizeForeground([fg,fg],turn,1500) &&
    !summarizeForeground([{...fg,synthetic:false}],turn,2000))
}

{
  const { readyToShow, preferences, activeChildren, parallelCalls, terminalNotices, privateView, failureCause } = internals
  check('fresh, reset and old implicit defaults show immediately', [undefined, {}, {delay:null,compact:true}]
    .every(value => preferences(value).delay === 0))
  check('explicit host and numeric delays persist', ['host', 0, 1, 3, 5, 10, 20, 30, 60]
    .every(delay => preferences({delay}).delay === delay))
  check('second job between clock ticks is visible immediately', readyToShow(1250,1000,0) && !readyToShow(1250,2249,1000) && readyToShow(1250,2250,1000))
  check('notification and privacy are opt-in', !preferences().notify && !preferences().private && preferences({private:true}).private)
  const child = id => ({ id })
  check('agent count excludes self, external, inactive, duplicates and unrelated sessions',
    activeChildren([child('a'),child('b'),child('a'),child('c'),child('self'),{id:'e',mode:'external'}],
      {a:{running:true},b:{running:true},c:{running:false},self:{running:true},e:{running:true},f:{running:true}},'self') === 2)
  const agent = { name:'subagent', phase:'start', callId:1 }
  check('active subagent calls deduplicate wrapper snapshots', parallelCalls([agent,agent,{...agent,callId:2},{...agent,phase:'done',callId:3}]) === 2)
  const prev = new Map([['a',1000]])
  const done = {id:'a',status:'completed',startedAt:1000,finishedAt:31000}
  const notice = change => terminalNotices(prev,[{...done,...change}])[0]?.kind
  check('only long successes or failures notify', notice({}) === 'completed' && !notice({finishedAt:30999}) &&
    notice({exitCode:1,finishedAt:2000}) === 'failed' && !notice({status:'killed'}))
  check('never announce old or reused jobs', !notice({id:'unseen'}) && !notice({startedAt:700}))
  for (const kind of ['pwsh','download','other']) {
    const job = { ...done, kind, status:'running', label:'npm run build --token=private', progress:'private' }
    const view = privateView(internals.buildView(job,{description:'private'},3000,t),3000,t)
    check('private strip omits untrusted fields for ' + kind, ![view.detail,view.title,view.fullTitle].join(' ').includes('private'))
  }
  check('private failure hides source filename', failureCause('private.ts(7,3): error TS2322: private',t,true) === '类型检查错误 TS2322')
}

const failed = results.filter(result => !result.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exitCode = failed.length === 0 ? 0 : 1
