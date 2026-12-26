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
  window: {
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
check('malformed client preferences restore host threshold and safe defaults',
  defaults.limit === 4 && defaults.delay === null && defaults.motion === 'fluid' && defaults.follow)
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


const { terminalProgress, historyKey, rememberJob, samplesFor, predict, settledView, outcome } = internals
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
const sample = { label: 'pnpm test', kind: 'pwsh', status: 'completed', finishedAt: Date.now() }
check('no args or unrecognized command recorded', !historyKey({ ...sample, label: 'pnpm test --token=secret' }) &&
  !historyKey({ ...sample, label: 'git clone secret' }) && !historyKey({ ...sample, synthetic: true }))
for (const [i, duration] of [5000, 6000, 5500].entries()) {
  const job = { ...sample, finishedAt: sample.finishedAt - i, startedAt: sample.finishedAt - i - duration }
  rememberJob(job)
  rememberJob(job)
}
rememberJob({ ...sample, exitCode: 1, finishedAt: sample.finishedAt - 50, startedAt: sample.finishedAt - 10000 })
const samples = samplesFor('pnpm test')
check('medians ignore duplicate completions and nonzero exits', samples.length === 3 && predict(samples) === 6)
check('sparse and noisy samples suppressed', !predict(samples.slice(1)) && !predict([...samples, [1, 99999]]))
check('nonzero shell exit is a failure', outcome({ ...sample, exitCode: 2 }) === 'failed')
for (const status of ['completed', 'failed', 'killed']) {
  const row = settledView({ estimated: true, fill: .4, canSkip: true }, status, key => key)
  check('terminal view ' + status, row.fill === Number(status === 'completed') &&
    row.detail === 'status.' + status && !row.canSkip && !row.estimated && row.synthetic)
}

const failed = results.filter(result => !result.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exitCode = failed.length === 0 ? 0 : 1
