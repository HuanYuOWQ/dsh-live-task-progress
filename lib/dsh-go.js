import { formatClock } from './downloader.js'

// Mobile gets a fixed action label only. Do not forward file names,
// command arguments, descriptions, or the private desktop timing model.
function mobileAction(label, zh) {
  const cmd = String(label ?? '').trim().replace(/^(?:cd|Set-Location)\s+[^;&\n]+(?:;|&&|\n)\s*/i, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/^(npm|pnpm|yarn|bun) (?:(?:-r|--recursive|(?:--filter|--workspace|-w|-C|--dir|--prefix)[ =][\w@./-]+) )+/, '$1 ')
  const names = [
    [/^(?:npm|yarn|pnpm|bun) (?:ci|install|i)\b/, '安装依赖', 'Install dependencies'],
    [/^(?:npx |pnpm exec )?tsc\b|^(?:pnpm|npm|yarn|bun|cargo) (?:run )?(?:typecheck|lint|check)\b/, '检查代码', 'Check code'],
    [/^(?:(?:py|python3?) -m |uv run |npx |pnpm exec )?(?:pytest|vitest|jest|playwright test)\b|^node --test(?: |$)|^(?:pnpm|npm|yarn|bun|go|cargo|dotnet) (?:run )?test\b/, '运行测试', 'Run tests'],
    [/^(?:pnpm|npm|yarn|bun|cargo|dotnet|docker|go) (?:run )?build\b|^(?:cmake --build|ninja)\b/, '构建项目', 'Build project'],
    [/^(?:cat|Get-Content|head|tail)\b/i, '读取文件', 'Read file'],
    [/^(?:rg|grep|Select-String)\b/i, '搜索代码', 'Search code'],
    [/^git diff\b/, '比较代码改动', 'Compare changes'],
  ]
  return names.find(([pattern]) => pattern.test(cmd))?.[zh ? 1 : 2] ?? (zh ? '执行命令' : 'Run command')
}

// Only read a bounded tail of the active session's visible jobs. readAt is
// non-consuming, unlike read(), which would steal output from the agent.
function shellPercent(jobs, job, sessionId) {
  if (job.status !== 'running' || !['pwsh', 'bash'].includes(job.kind)) return
  const total = job.output?.total
  let line = typeof job.progress === 'string' ? job.progress : ''
  if (!line && Number.isSafeInteger(total) && total > 0 && typeof jobs.readAt === 'function') {
    try {
      const chunks = jobs.readAt(job.id, Math.max(0, total - 2048), sessionId).chunks
      line = chunks.slice(-16).map(c => c.text.slice(-2048)).join('')
    } catch { return }
  }
  line = line.slice(-2048).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').trimEnd().split(/[\r\n]+/).at(-1).trim()
  const pair = /^(?:Building(?: modules)?|Compiling|Running tests|Tests?|Testing|Progress|构建|编译|进度|测试)[:：]?\s+(\d+)\s*\/\s*(\d+)(?![\d./])|^\[\s*(\d+)\/(\d+)\]\s+(?:Building|Linking|Compiling)\b/i.exec(line)
  if (pair) {
    const n = Number(pair[1] ?? pair[3]), end = Number(pair[2] ?? pair[4])
    if (Number.isSafeInteger(n) && Number.isSafeInteger(end) && end > 0 && n <= end) return Math.floor(100 * n / end) + '%'
  }
  const percent = /^(?:\[\s*(\d{1,3})%\]\s+(?:Building|Linking)|(?:Building|Progress|Compiling|\[webpack\.Progress\])[:：]?\s+(\d{1,3})%)/i.exec(line)
  if (percent && Number(percent[1] ?? percent[2]) <= 100) return Number(percent[1] ?? percent[2]) + '%'
}

// A Go bridge can be absent, or subscribe without an active conversation.
// Never enumerate the global job registry or send commands, paths or output.
function snapshot(jobs, sessionId, transfers, zh, stripOnly) {
  const live = sessionId && jobs?.list ? jobs.list(sessionId).filter(job => job.owner === sessionId &&
    (job.status === 'running' || job.status === 'stopping')) : []
  const count = live.length
  const summary = zh ? count + ' 个任务' : count + (count === 1 ? ' task' : ' tasks')
  if (stripOnly && count !== 1) return { strip: count ? summary : null }
  let phase
  const items = live.reverse().sort((a, b) =>
    Number(a.progress === 'Queued') - Number(b.progress === 'Queued') || b.startedAt - a.startedAt).slice(0, 12).map(job => {
    const id = String(job.id)
    const transfer = transfers.get(id)
    const own = job.kind === 'download' && transfer?.owner === sessionId
    const paused = own && transfer.control.paused
    const elapsed = formatClock(Math.max(0, (Date.now() - job.startedAt) / 1000))
    const stopping = job.status === 'stopping'
    const title = own ? (zh ? '下载' : 'Download') :
      ['bash', 'pwsh'].includes(job.kind) ? mobileAction(job.label, zh) : (zh ? '任务' : 'Task')
    const percent = shellPercent(jobs, job, sessionId)
    if (live.length === 1) phase = percent
    const row = {
      title: title + ' · ' + elapsed,
      icon: own ? 'download' : 'terminal',
      subtitle: stopping ? (zh ? '正在停止' : 'Stopping') :
        percent ? (zh ? '当前阶段 ' : 'Current stage ') + percent :
        own && job.progress === 'Queued' ? (zh ? '排队中' : 'Queued') :
        own && job.progress ? job.progress.slice(0, 160) : (zh ? '运行中' : 'Running'),
    }
    if (own && !stopping && transfer.active) {
      row.trailing = paused ? (zh ? '继续' : 'Resume') : (zh ? '暂停' : 'Pause')
      row.action = { id: 'control', args: { id, action: paused ? 'resume' : 'pause' } }
    }
    return row
  })
  for (const pause of [true, false]) {
    const count = live.filter(job => {
      const entry = transfers.get(String(job.id))
      return job.kind === 'download' && job.status === 'running' && entry?.owner === sessionId &&
        entry.active && entry.control.paused !== pause
    }).length
    if (count < 2) continue
    const action = pause ? 'pause-all' : 'resume-all'
    items.push({
      title: zh ? (pause ? '暂停全部下载' : '继续全部下载') : (pause ? 'Pause all downloads' : 'Resume all downloads'),
      trailing: String(count), icon: 'download', action: { id: 'batch', args: { action } },
    })
  }
  const only = count === 1 ? live[0] : undefined
  const percent = only?.kind === 'download' && only.status === 'running' && transfers.get(String(only.id))?.owner === sessionId
    ? only.progress?.match(/\d+(?:\.\d+)?%/)?.[0] : undefined
  const suffix = phase ? (zh ? ' · 阶段 ' : ' · Stage ') + phase : percent ? ' · ' + percent : ''
  return { summary, items, strip: count ? summary + suffix : null }
}

export function registerMobile(ctx, transfers) {
  ctx.inject?.(['dshGo'], bridge => {
    const feed = strip => (scope, emit, caps) => {
      const sessionId = scope?.sessionId
      const zh = caps?.locale?.startsWith('zh')
      let previous
      function update() {
        const { summary, items, strip: text } = snapshot(ctx.jobs, sessionId, transfers, zh, strip)
        const data = strip ? (text ? { text } : null) : { summary, items }
        const key = JSON.stringify(data)
        if (key !== previous) {
          emit(data)
          previous = key
        }
      }
      update()
      if (!sessionId) return () => {}
      // Only poll while the native surface has an active subscription.
      const timer = setInterval(() => {
        try { update() } catch { clearInterval(timer) }
      }, 1000)
      timer.unref?.()
      return () => clearInterval(timer)
    }
    bridge.dshGo.strip('live', feed(true))
    bridge.dshGo.panel('tasks', {
      view: {
        type: 'stack', children: [
          { type: 'text', text: { $: 'data.summary' } },
          { type: 'list', items: { $: 'data.items' } },
        ],
      },
      data: feed(false),
      actions: {
        batch(scope, event) {
          const action = event.value?.action
          if (!scope?.sessionId || !['pause-all', 'resume-all'].includes(action) ||
              ![...transfers.values()].some(entry => entry.owner === scope.sessionId && entry.active)) {
            return { type: 'refresh', id: 'tasks' }
          }
          return { type: 'command', name: 'tp-download', args: action }
        },
        control(scope, event) {
          const { id, action } = event.value ?? {}
          const entry = transfers.get(id)
          if (!scope?.sessionId || entry?.owner !== scope.sessionId || !entry.active ||
              !/^download-[\w-]+$/.test(id) || !['pause', 'resume'].includes(action)) {
            return { type: 'refresh', id: 'tasks' }
          }
          // Route taps through Harness's session permissions and owner check.
          return { type: 'command', name: 'tp-download', args: action + ' ' + id }
        },
      },
    })
  })
}
