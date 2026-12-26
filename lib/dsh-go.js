import { formatClock } from './downloader.js'

// A Go bridge can be absent, or subscribe without an active conversation.
// Never enumerate the global job registry or send commands, paths or output.
function snapshot(jobs, sessionId, transfers, zh) {
  const live = sessionId && jobs?.list ? jobs.list(sessionId).filter(job => job.owner === sessionId &&
    (job.status === 'running' || job.status === 'stopping')) : []
  const items = live.slice(-12).reverse().map(job => {
    const id = String(job.id)
    const transfer = transfers.get(id)
    const own = job.kind === 'download' && transfer?.owner === sessionId
    const paused = own && transfer.control.paused
    const elapsed = formatClock(Math.max(0, (Date.now() - job.startedAt) / 1000))
    const stopping = job.status === 'stopping'
    const title = own ? (zh ? '下载' : 'Download') :
      ['bash', 'pwsh'].includes(job.kind) ? job.kind : (zh ? '任务' : 'Task')
    const row = {
      title: title + ' · ' + elapsed,
      icon: own ? 'download' : 'terminal',
      subtitle: stopping ? (zh ? '正在停止' : 'Stopping') :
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
  const count = live.length
  const summary = zh ? count + ' 个任务' : count + (count === 1 ? ' task' : ' tasks')
  const percent = items.find(item => item.icon === 'download' && /\d+%/.test(item.subtitle))
    ?.subtitle.match(/\d+%/)[0]
  return { summary, items, strip: count ? summary + (percent ? ' · ' + percent : '') : null }
}

export function registerMobile(ctx, transfers) {
  ctx.inject?.(['dshGo'], bridge => {
    const feed = strip => (scope, emit, caps) => {
      const sessionId = scope?.sessionId
      const zh = caps?.locale?.startsWith('zh')
      let previous
      function update() {
        const { summary, items, strip: text } = snapshot(ctx.jobs, sessionId, transfers, zh)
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
