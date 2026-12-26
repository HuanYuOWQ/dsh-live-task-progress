window.__ModuleLoader__.load({
  id: 'dsh-live-task-progress',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useState, useRef } = React
    const EMPTY = []
    const NS = 'taskProgress'

    const zh = {
      'settings.open': '进度设置',
      'settings.display': '显示与日志',
      'settings.animation': '动画',
      'settings.sample': '下载模型',
      'settings.preview': '效果预览',
      'settings.show': '展开示例',
      'settings.hide': '收起示例',
      'settings.delay': '显示延迟',
      'settings.delayHint': '只改变本机任务栏出现的时间，不影响命令执行。',
      'settings.default': '跟随插件配置',
      'settings.instant': '立即显示',
      'settings.limit': '最多显示任务数',
      'settings.limitHint': '优先显示最新任务，其余显示数量。',
      'settings.compact': '紧凑模式',
      'settings.compactHint': '缩小任务行的上下间距。',
      'settings.follow': '自动跟随输出',
      'settings.followHint': '展开日志时跟随最新一行，向上滚动即可暂停。',
      'settings.motion': '进出动画',
      'settings.motionHint': '系统开启「减少动态效果」时，始终关闭动画。',
      'settings.fluid': '柔和',
      'settings.quick': '轻快',
      'settings.off': '关闭',
      'settings.signals': '进度来源',
      'settings.timeline': '官方时间线兼容',
      'settings.timelineHint': '任务树出现时收紧行距，隐藏估算条，保留实测进度与操作。',
      'settings.auto': '自动',
      'settings.always': '始终紧凑',
      'settings.normal': '完整显示',
      'settings.detect': '识别终端进度',
      'settings.detectHint': '从可见命令输出中提取当前阶段的百分比或计数。',
      'settings.graph': '下载速度曲线',
      'settings.graphHint': '显示最近 32 个速度样本。',
      'settings.learn': '本机历史估时',
      'settings.learnHint': '仅记录常用固定命令的成功耗时，跨项目统计。至少 3 次后取中位数。',
      'settings.clear': '清除耗时记录',
      'settings.cleared': '记录已清除',
      'tag.history': '历史估算',
      'status.completed': '已完成',
      'status.failed': '失败',
      'status.killed': '已取消',
      'detail.queued': '排队中',
      'settings.highlight': '进度高光',
      'settings.highlightHint': '在运行中的进度条上显示柔和的流光。',
      'settings.local': '即时生效 · 仅保存在当前客户端',
      'settings.temporary': '保存失败，仅在本次会话生效',
      'settings.reset': '恢复默认',
      'strip.aria': '运行中的任务',
      'kind.download': '下载 {name}',
      'action.view': '查看',
      'action.hide': '收起',
      'action.stop': '停止',
      'action.pause': '暂停',
      'action.resume': '继续',
      'action.copy': '复制输出',
      'action.copied': '已复制',
      'action.copyFailed': '复制失败，请手动选择',
      'action.follow': '跟随输出',
      'detail.paused': '已暂停',
      'action.confirmStop': '确认停止',
      'action.skipWait': '跳过等待',
      'aria.view': '查看 {title} 的实时输出',
      'aria.hide': '收起 {title} 的输出',
      'aria.stop': '停止 {title}',
      'aria.confirmStop': '确认停止 {title}',
      'aria.skip': '跳过对 {title} 的等待',
      'output.aria': '{title} 的实时输出',
      'output.empty': '（暂无输出）',
      'output.gap': '较早的输出已丢弃',
      'output.error': '实时输出中断：{error}',
      'tag.estimate': '估算',
      'tag.more': '还有 {n} 个任务',
      'detail.estimate': '预计约 {estimate} · 已用 {elapsed} · 剩余 {remaining}',
      'detail.overrun': '已用 {elapsed} · 已超预计 {over}',
      'detail.overEstimate': '已超预计 {over}',
      'detail.elapsed': '已用 {elapsed}',
      'detail.stopping': '正在停止',
      'bar.aria': '{title} 的进度',
      'duration.seconds': '{n} 秒',
      'duration.minutes': '{m} 分钟',
      'duration.minutesSeconds': '{m} 分 {s} 秒',
      'duration.hours': '{h} 小时 {m} 分钟',
      'error.stop': '停止失败：{message}',
      'error.skip': '跳过等待失败：{message}',
      'skip.message': '（用户点了“跳过等待”）先别等这个后台任务，继续做别的事；它还在后台运行，完成后会通知你。',
    }

    const en = {
      'settings.open': 'Progress settings',
      'settings.display': 'Display & logs',
      'settings.animation': 'Motion',
      'settings.sample': 'Model download',
      'settings.preview': 'Preview',
      'settings.show': 'Show sample',
      'settings.hide': 'Hide sample',
      'settings.delay': 'Show after',
      'settings.delayHint': 'Controls when tasks appear on this device. Commands are unaffected.',
      'settings.default': 'Plugin default',
      'settings.instant': 'Immediately',
      'settings.limit': 'Visible tasks',
      'settings.limitHint': 'Show newest tasks first and count the rest.',
      'settings.compact': 'Compact layout',
      'settings.compactHint': 'Use less space between rows.',
      'settings.follow': 'Follow output',
      'settings.followHint': 'Start at the latest line when opening logs. Scroll up to pause.',
      'settings.motion': 'Transitions',
      'settings.motionHint': 'System reduced motion always takes priority.',
      'settings.fluid': 'Smooth',
      'settings.quick': 'Quick',
      'settings.off': 'Off',
      'settings.signals': 'Sources',
      'settings.timeline': 'Timeline layout',
      'settings.timelineHint': 'Compact the strip beside a task tree. Keep measured bars and actions.',
      'settings.auto': 'Auto',
      'settings.always': 'Always compact',
      'settings.normal': 'Full layout',
      'settings.detect': 'Detect terminal progress',
      'settings.detectHint': 'Read phase counts and percentages from visible shell jobs.',
      'settings.graph': 'Download speed graph',
      'settings.graphHint': 'Show the latest 32 speed samples.',
      'settings.learn': 'Local runtime estimates',
      'settings.learnHint': 'Pool successful timings of fixed commands across projects. Use the median after three consistent runs.',
      'settings.clear': 'Clear timings',
      'settings.cleared': 'Timings cleared',
      'tag.history': 'History estimate',
      'status.completed': 'Completed',
      'status.failed': 'Failed',
      'status.killed': 'Cancelled',
      'detail.queued': 'Queued',
      'settings.highlight': 'Progress highlight',
      'settings.highlightHint': 'Add a soft moving highlight to active bars.',
      'settings.local': 'Applies instantly on this client',
      'settings.temporary': 'Storage unavailable. Changes will last until reload.',
      'settings.reset': 'Reset defaults',
      'strip.aria': 'Running tasks',
      'kind.download': 'Download {name}',
      'action.view': 'View',
      'action.hide': 'Hide',
      'action.stop': 'Stop',
      'action.pause': 'Pause',
      'action.resume': 'Resume',
      'action.copy': 'Copy output',
      'action.copied': 'Copied',
      'action.copyFailed': 'Copy failed, select text manually',
      'action.follow': 'Follow output',
      'detail.paused': 'Paused',
      'action.confirmStop': 'Confirm stop',
      'action.skipWait': 'Skip wait',
      'aria.view': 'View live output for {title}',
      'aria.hide': 'Hide output for {title}',
      'aria.stop': 'Stop {title}',
      'aria.confirmStop': 'Confirm stopping {title}',
      'aria.skip': 'Skip waiting for {title}',
      'output.aria': 'Live output for {title}',
      'output.empty': '(no output yet)',
      'output.gap': 'Earlier output was dropped',
      'output.error': 'Live output interrupted: {error}',
      'tag.estimate': 'estimated',
      'tag.more': '{n} more',
      'detail.estimate': '~{estimate} estimated · {elapsed} elapsed · {remaining} left',
      'detail.overrun': '{elapsed} elapsed · {over} past estimate',
      'detail.overEstimate': '{over} past estimate',
      'detail.elapsed': '{elapsed} elapsed',
      'detail.stopping': 'stopping',
      'bar.aria': '{title} progress',
      'duration.seconds': '{n}s',
      'duration.minutes': '{m}m',
      'duration.minutesSeconds': '{m}m {s}s',
      'duration.hours': '{h}h {m}m',
      'error.stop': 'Could not stop: {message}',
      'error.skip': 'Could not skip wait: {message}',
      'skip.message': '(The user clicked "Skip wait".) Do not wait for this background job; continue with other work. It keeps running and you will be notified when it finishes.',
    }

    const CSS = `
.tp-root {
  box-sizing: border-box;
  flex: none;
  margin: 0 auto;
  width: calc(
    100% -
    var(--dsh-composer-side-clearance) -
    var(--dsh-composer-side-clearance) -
    var(--dsh-composer-dock-inset) -
    var(--dsh-composer-dock-inset) -
    var(--dsh-composer-dock-inset) -
    var(--dsh-composer-dock-inset)
  );
  max-width: calc(
    var(--dsh-composer-card-max-width) -
    var(--dsh-composer-dock-inset) -
    var(--dsh-composer-dock-inset) -
    var(--dsh-composer-dock-inset) -
    var(--dsh-composer-dock-inset)
  );
  border: 0;
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-specific-menu);
  backdrop-filter: var(--dsw-menu-backdrop-filter);
  box-shadow: var(--dsw-elevation-panel);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 13px;
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
  font-variant-numeric: tabular-nums;
  overflow: hidden;
}
.tp-root { --tp-time: 420ms; --tp-ease: cubic-bezier(.16,1,.3,1); }
.tp-root[data-motion="quick"] { --tp-time: 210ms; }
.tp-root[data-compact="true"] .tp-task { padding-block: 4px; }
.tp-motion {
  display: grid;
  grid-template-rows: 1fr;
  transform-origin: center bottom;
  transition: grid-template-rows var(--tp-time) var(--tp-ease),
    transform var(--tp-time) var(--tp-ease), opacity calc(var(--tp-time) * .7) ease-out;
}
.tp-motion-clip { min-height: 0; min-width: 0; overflow: hidden; }
@starting-style {
  .tp-motion {
    grid-template-rows: 0fr;
    opacity: 0;
    transform: translateY(9px) scale(.986);
  }
}
.tp-motion.tp-leaving {
  pointer-events: none;
  grid-template-rows: 0fr;
  opacity: 0;
  transform: translateY(6px) scale(.985);
  transition: grid-template-rows calc(var(--tp-time) * .78) cubic-bezier(.5,0,.18,1) 45ms,
    opacity calc(var(--tp-time) * .52) ease-in, transform calc(var(--tp-time) * .8) ease-in;
}
.tp-fill { position: relative; overflow: hidden; }
.tp-root[data-highlight="true"] .tp-fill:not(.tp-indeterminate, .tp-paused)::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(104deg, transparent 16%, #fff5, transparent 84%);
  animation: tp-glint 3.4s cubic-bezier(.43,0,.22,1) infinite;
}
@keyframes tp-glint {
  0% { transform: translateX(-110%); }
  66%, 100% { transform: translateX(110%); }
}
.tp-root[data-motion="off"] .tp-fill, .tp-root[data-motion="off"] .tp-motion {
  transition: none;
  animation: none;
}
.tp-paused { animation-play-state: paused !important; }
.tp-settings {
  --tp-border: var(--dsw-alias-border-l1, #8883);
  --tp-muted: var(--dsw-alias-label-tertiary, GrayText);
  --tp-soft: var(--dsw-alias-interactive-bg-hover, #8882);
  color: var(--dsw-alias-label-primary, inherit);
  font-size: 14px;
  line-height: 1.55;
  text-align: left;
}
.tp-settings button, .tp-settings select {
  padding: 7px 13px;
  background: var(--tp-soft);
  border: 1px solid transparent;
  border-radius: 10px;
  font: inherit;
  color: inherit;
  cursor: pointer;
  white-space: nowrap;
}
.tp-settings option { color: CanvasText; background: Canvas; }
.tp-settings button:hover, .tp-settings select:hover { border-color: var(--tp-border); }
.tp-settings .tp-tabs { display: flex; background: var(--tp-soft); border-radius: 12px; padding: 4px; }
.tp-tabs button { flex: 1; background: none; color: var(--tp-muted); }
.tp-tabs button[aria-pressed="true"] { color: inherit; background: var(--dsw-specific-menu, #8882); border-color: var(--tp-border); box-shadow: 0 1px 3px #0001; }
.tp-setting, .tp-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px 0; }
.tp-setting { border-bottom: 1px solid var(--tp-border); }
.tp-settings strong { font-size: 15px; font-weight: 550; }
.tp-settings p { font-size: 13px; color: var(--tp-muted); margin: 3px 0 0; }
.tp-settings .tp-switch { flex: none; width: 40px; padding: 3px; background: #8886; border-radius: 20px; border: 0; }
.tp-switch span { display: block; width: 16px; height: 16px; border-radius: 50%; background: white; }
.tp-switch[aria-checked="true"] { background: var(--dsw-alias-state-business-primary, #3974ed); }
.tp-switch[aria-checked="true"] span { transform: translateX(18px); }
.tp-range { display: flex; gap: 10px; align-items: center; }
.tp-range input { width: clamp(80px, 18vw, 170px); accent-color: var(--dsw-alias-state-business-primary, #3974ed); }
.tp-preview .tp-root { width: 100%; max-width: none; border: 1px solid var(--tp-border); }
.tp-preview .tp-bar { flex: 1 1 35%; }
.tp-preview .tp-detail { flex: 0 1 auto; }
@media (prefers-reduced-motion: no-preference) {
  .tp-switch span { transition: transform .2s ease-out; }
}
@media (max-width: 650px) {
  .tp-main { flex-wrap: wrap; gap: 4px 8px; }
  .tp-title { max-width: 65%; }
  .tp-bar { flex: 1 1 64px; min-width: 36px; }
  .tp-detail { flex-basis: 100%; order: 3; font-size: 12px; }
  .tp-actions { order: 2; }
  .tp-task .tp-action { min-height: 32px; }
  .tp-output-title, .tp-setting, .tp-header { flex-wrap: wrap; }
  .tp-setting > div:first-child { flex: 1 1 130px; }
}
.tp-task {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 8px 12px;
}
.tp-motion + .tp-motion .tp-task {
  box-shadow: inset 0 1px var(--dsw-alias-border-l1);
}
.tp-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.tp-title {
  flex: 0 1 auto;
  max-width: 34%;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}
.tp-tag {
  flex: none;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}
.tp-bar {
  flex: 0 1 200px;
  min-width: 96px;
  height: 6px;
  border-radius: 99px;
  background: var(--dsw-alias-border-l2);
  overflow: hidden;
  position: relative;
}
.tp-fill {
  height: 100%;
  min-width: 0;
  border-radius: inherit;
  background: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary));
  transition: width var(--tp-time) var(--tp-ease);
}
.tp-fill-est {
  background: repeating-linear-gradient(135deg, var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)) 0 4px, transparent 4px 8px);
  opacity: .85;
}
.tp-fill-warn { background: var(--dsw-alias-state-warn-primary); }
.tp-fill-warn.tp-fill-est {
  background: repeating-linear-gradient(135deg, var(--dsw-alias-state-warn-primary) 0 4px, transparent 4px 8px);
}
.tp-indeterminate {
  width: 35%;
  animation: tp-indeterminate 1.4s ease-in-out infinite;
}
@keyframes tp-indeterminate {
  0% { transform: translateX(-120%); }
  100% { transform: translateX(320%); }
}
@media (prefers-reduced-motion: reduce) {
  .tp-indeterminate { animation: none; width: 60%; transform: none; opacity: .55; }
  .tp-fill, .tp-motion, .tp-motion.tp-leaving { transition: none; }
}
.tp-detail {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
}
.tp-warn .tp-detail { color: var(--dsw-alias-state-warn-primary); }
.tp-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: none;
  margin-left: auto;
}
.tp-action {
  appearance: none;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  font-size: 12px;
  line-height: 20px;
  padding: 0 6px;
  cursor: pointer;
  white-space: nowrap;
}
@media (hover: hover) {
  .tp-action:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-secondary);
  }
}
.tp-action:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -1px;
}
.tp-action:disabled { opacity: .5; cursor: default; }
.tp-action-danger { color: var(--dsw-alias-state-error-primary); }
.tp-error {
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tp-more {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
  padding: 2px 12px 8px;
  white-space: nowrap;
}
.tp-output {
  box-sizing: border-box;
  width: 100%;
  max-height: 220px;
  overflow: auto;
  padding: 8px 12px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 18px;
  white-space: pre-wrap;
  word-break: break-word;
  overscroll-behavior: contain;
}
.tp-output-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-tertiary);
  margin-bottom: 4px;
  font-family: inherit;
}
.tp-output-title > span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tp-output-title label { white-space: nowrap; cursor: pointer; }
.tp-scroll { max-height: 164px; overflow: auto; overflow-anchor: none; }
.tp-output pre {
  margin: 0;
  font: inherit;
  white-space: pre-wrap;
  word-break: break-word;
}
.tp-notice { color: var(--dsw-alias-label-tertiary); }
.tp-notice-error { color: var(--dsw-alias-state-error-primary); }
.tp-graph { width: 64px; height: 18px; flex: none; color: var(--dsw-alias-label-secondary, currentColor); }
.tp-task[data-ended] .tp-fill::after { display: none; }
.tp-task[data-ended="completed"] .tp-fill { background: #30a776; }
.tp-task[data-ended] .tp-detail { font-weight: 600; }
.tp-root:not([data-motion="off"]) .tp-task[data-ended] .tp-detail { animation: tp-result var(--tp-time) ease-out; }
@keyframes tp-result { from { opacity: 0; transform: translateY(3px); } }
/* Harness wraps each dock contribution separately. Restrict :has to the
   shared slot so a task tree in another conversation cannot affect us. */
:is(.tp-root[data-timeline="always"],
    :has(> div > .timeline-dock) > div > .tp-root[data-timeline="auto"],
    :has(> .timeline-dock) > .tp-root[data-timeline="auto"]) {
  & .tp-task { padding-block: 2px; }
  & .tp-main { gap: 6px; }
  & [data-estimate] .tp-bar { display: none; }
}
@media (max-width: 540px) { .tp-graph { display: none; } }
`

    const PREFERENCE_KEY = 'dsh-live-task-progress:display:v1'
    function preferences(input) {
      return {
        delay: [0, 1, 3, 5, 10, 20, 30, 60].includes(input?.delay) ? input.delay : null,
        limit: [1, 2, 3, 4, 5, 6].includes(input?.limit) ? input.limit : 4,
        motion: ['fluid', 'quick', 'off'].includes(input?.motion) ? input.motion : 'fluid',
        compact: input?.compact === true,
        follow: input?.follow !== false,
        detect: input?.detect !== false,
        timeline: ['always', 'normal'].includes(input?.timeline) ? input.timeline : 'auto',
        graph: input?.graph !== false,
        learn: input?.learn === true,
        highlight: input?.highlight !== false,
      }
    }

    function readDisplay() {
      try { return preferences(JSON.parse(window.localStorage.getItem(PREFERENCE_KEY))) }
      catch { return preferences() }
    }
    let display = readDisplay()
    const listeners = new Set()
    function subscribeDisplay(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    }
    function updateDisplay(next, save = true) {
      display = preferences(next)
      let saved = true
      if (save) {
        try { window.localStorage.setItem(PREFERENCE_KEY, JSON.stringify(display)) }
        catch { saved = false }
      }
      for (const fn of listeners) fn()
      return saved
    }
    function useDisplay() {
      return React.useSyncExternalStore(subscribeDisplay, () => display)
    }

    function SettingsShortcut({ subject, t, target }) {
      if (subject?.kind !== 'bundle' || subject.pkg?.name !== 'dsh-live-task-progress' || !subject.pkg.enabled) return null
      return h('button', {
        type: 'button',
        style: {
          font: 'inherit', fontSize: '13px', cursor: 'pointer', color: 'inherit', whiteSpace: 'nowrap',
          background: 'transparent', borderRadius: '8px', border: '1px solid var(--dsw-alias-border-l2, #8885)',
          padding: '5px 10px',
        },
        onClick: () => {
          target.current?.scrollIntoView({ block: 'center' })
          target.current?.focus({ preventScroll: true })
        },
      }, t('settings.open'))
    }

    function Settings({ t, target }) {
      const prefs = useDisplay()
      const [tab, setTab] = useState('display')
      const [show, setShow] = useState(true)
      const [cleared, setCleared] = useState(false)
      const [saved, setSaved] = useState(true)
      const set = patch => setSaved(updateDisplay({ ...display, ...patch }))
      const word = key => t('settings.' + key)
      const row = (key, control) => h('div', { className: 'tp-setting', key },
        h('div', null, h('strong', null, word(key)), h('p', null, word(key + 'Hint'))), control)
      const toggle = key => row(key, h('button', {
        type: 'button', role: 'switch', className: 'tp-switch',
        'aria-label': word(key), 'aria-checked': prefs[key], onClick: () => set({ [key]: !prefs[key] }),
      }, h('span')))
      const select = (key, options, label) => row(key, h('select', {
        'aria-label': word(key), value: String(prefs[key]),
        onChange: event => set({ [key]: options.find(value => String(value) === event.target.value) }),
      }, options.map(value => h('option', { key: String(value), value: String(value) }, label(value)))))
      const preview = h('div', { className: 'tp-task', key: 'preview' },
        h('div', { className: 'tp-main' },
          h('span', { className: 'tp-title' }, word('sample')),
          h('div', { className: 'tp-bar' }, h('div', { className: 'tp-fill', style: { width: '62%' } })),
          h('span', { className: 'tp-detail' }, '62% · 248 / 400 MB · ETA 0:18')))
      return h('section', { className: 'tp-settings', ref: target, tabIndex: -1, 'aria-label': word('open') },
        h('style', null, CSS),
        h('div', { className: 'tp-tabs' }, ['display', 'signals', 'animation'].map(key =>
          h('button', { key, type: 'button', 'aria-pressed': tab === key, onClick: () => setTab(key) }, word(key)))),
        h('div', { className: 'tp-preview' },
          h('div', { className: 'tp-header' }, h('strong', null, word('preview')),
            h('button', { type: 'button', onClick: () => setShow(!show) }, word(show ? 'hide' : 'show'))),
          h(MotionList, { items: show ? [preview] : [], label: word('preview'), prefs })),
        tab === 'display' ? [
          select('delay', [null, 0, 1, 3, 5, 10, 20, 30, 60], n =>
            n === null ? word('default') : n === 0 ? word('instant') : t('duration.seconds', { n })),
          row('limit', h('div', { className: 'tp-range' },
            h('input', { type: 'range', min: 1, max: 6, value: prefs.limit, 'aria-label': word('limit'),
              onChange: e => set({ limit: Number(e.target.value) }) }), h('output', null, prefs.limit))),
          toggle('compact'), toggle('follow'),
        ] : tab === 'signals' ? [
          select('timeline', ['auto', 'always', 'normal'], word),
          toggle('detect'), toggle('graph'), toggle('learn'),
          h('button', { key: 'clear', type: 'button', onClick: () => {
            try { window.localStorage.removeItem(HISTORY_KEY); setCleared(true) } catch { setSaved(false) }
          } }, word(cleared ? 'cleared' : 'clear')),
        ] : [
          select('motion', ['fluid', 'quick', 'off'], word), toggle('highlight'),
        ],
        h('div', { className: 'tp-header' }, h('p', { role: 'status' }, word(saved ? 'local' : 'temporary')),
          h('button', { type: 'button', onClick: () => setSaved(updateDisplay({})) }, word('reset'))))
    }

    const UNITS = '小时|分钟|分|秒钟|秒|hours?|minutes?|mins?|min|seconds?|secs?|sec|hrs?|h|m|s'
    const CHINESE_ETA = new RegExp(
      `(?:预计|预估|估计)(?:耗时|时间|需要)?\\s*[约大概大约~≈:]?\\s*(\\d+(?:\\.\\d+)?)\\s*(?:(?:-|–|—|~|到|至)\\s*(\\d+(?:\\.\\d+)?)\\s*)?(${UNITS})(?![a-z])`,
      'i',
    )
    const ENGLISH_ETA = new RegExp(
      `(?:^|[^a-z])(?:eta|est\\.?|estimate)\\s*[~≈:]?\\s*(?:about\\s+|around\\s+)?(\\d+(?:\\.\\d+)?)\\s*(?:(?:-|–|—|~|to)\\s*(\\d+(?:\\.\\d+)?)\\s*)?(${UNITS})(?![a-z])`,
      'i',
    )
    const TAIL_SECONDS = /^\s*(\d+(?:\.\d+)?)\s*(秒钟|秒|seconds?|secs?|sec|s)(?![a-z])/i
    const TAIL_MINUTES = /^\s*(\d+(?:\.\d+)?)\s*(分钟|分|minutes?|mins?|m)(?![a-z])/i

    function unitSeconds(unit) {
      const value = String(unit).toLowerCase()
      if (value === '小时' || value === 'h' || value === 'hr' || value === 'hrs' || value === 'hour' || value === 'hours') return 3600
      if (value === '分钟' || value === '分' || value === 'm' || value === 'min' || value === 'mins' || value === 'minute' || value === 'minutes') return 60
      if (value === '秒钟' || value === '秒' || value === 's' || value === 'sec' || value === 'secs' || value === 'second' || value === 'seconds') return 1
      return undefined
    }

    function parseEstimateSeconds(text) {
      if (typeof text !== 'string' || text === '') return undefined
      let match = CHINESE_ETA.exec(text)
      if (match === null) match = ENGLISH_ETA.exec(text)
      if (match === null) return undefined
      const multiplier = unitSeconds(match[3])
      if (multiplier === undefined) return undefined
      const first = Number(match[1])
      const second = match[2] !== undefined ? Number(match[2]) : first
      if (!Number.isFinite(first) || !Number.isFinite(second)) return undefined
      let seconds = Math.max(first, second) * multiplier
      let rest = text.slice(match.index + match[0].length)
      const minutes = multiplier === 3600 ? TAIL_MINUTES.exec(rest) : null
      if (minutes !== null) {
        seconds += Number(minutes[1]) * 60
        rest = rest.slice(minutes[0].length)
      }
      const tail = TAIL_SECONDS.exec(rest)
      if (tail !== null) {
        const extra = Number(tail[1])
        if (Number.isFinite(extra)) seconds += extra
      }
      if (!Number.isFinite(seconds) || seconds <= 0) return undefined
      return seconds
    }

    function waitSeconds(amount, unit) {
      const value = Number(amount)
      if (!Number.isFinite(value) || value <= 0) return undefined
      const key = String(unit).toLowerCase()
      if (key === 'ms' || key === '毫秒' || key === 'millisecond' || key === 'milliseconds') return value / 1000
      if (key === 's' || key === 'sec' || key === 'secs' || key === 'second' || key === 'seconds' || key === '秒') return value
      if (key === 'm' || key === 'min' || key === 'mins' || key === 'minute' || key === 'minutes' || key === '分钟') return value * 60
      return undefined
    }

    function parseWaitSeconds(text) {
      if (typeof text !== 'string') return undefined
      const trimmed = text.trim()
      if (trimmed === '') return undefined
      const sleep = /^sleep\s+(\d+(?:\.\d+)?)$/i.exec(trimmed)
      if (sleep !== null) return waitSeconds(sleep[1], 's')
      let match = /^(?:wait|等待|sleep)(?:\s+for)?[\s:：]*(\d+(?:\.\d+)?)\s*(milliseconds?|毫秒|ms|seconds?|secs?|sec|s|minutes?|mins?|min|m|秒|分钟)\s*[。.!！]?$/i.exec(trimmed)
      if (match !== null) {
        const seconds = waitSeconds(match[1], match[2])
        if (seconds !== undefined) return seconds
      }
      match = /^Start-Sleep(?:\s+-(milliseconds?|ms|seconds?|sec|s))?\s+(\d+(?:\.\d+)?)\s*$/i.exec(trimmed)
      if (match !== null) {
        const seconds = waitSeconds(match[2], match[1] ?? 's')
        if (seconds !== undefined) return seconds
      }
      return undefined
    }

    function parseDownloadProgress(line) {
      const result = { percent: undefined, estimateTotal: undefined, stalled: undefined, connecting: false }
      if (typeof line !== 'string' || line === '') return result
      result.connecting = /^Connecting/i.test(line)
      const percent = /(?:^|[^\d])(\d{1,3})%/.exec(line)
      if (percent !== null) result.percent = Math.max(0, Math.min(100, Number(percent[1])))
      const clock = /est\. total (\d+):(\d{2})(?::(\d{2}))?/.exec(line)
      if (clock !== null) {
        result.estimateTotal = clock[3] !== undefined
          ? Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3])
          : Number(clock[1]) * 60 + Number(clock[2])
      }
      const stalled = /no data (\d+)s/i.exec(line)
      if (stalled !== null) result.stalled = Number(stalled[1])
      return result
    }

    function formatClock(seconds) {
      const total = Math.max(0, Math.floor(Number.isFinite(Number(seconds)) ? Number(seconds) : 0))
      const hours = Math.floor(total / 3600)
      const minutes = Math.floor((total % 3600) / 60)
      const secs = total % 60
      if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      return `${minutes}:${String(secs).padStart(2, '0')}`
    }

    function formatDurationLabel(seconds, t) {
      const total = Math.max(1, Math.round(Number(seconds) || 0))
      if (total < 60) return t('duration.seconds', { n: total })
      const hours = Math.floor(total / 3600)
      const minutes = Math.floor((total % 3600) / 60)
      const secs = total % 60
      if (hours > 0) return t('duration.hours', { h: hours, m: minutes })
      if (secs > 0) return t('duration.minutesSeconds', { m: minutes, s: secs })
      return t('duration.minutes', { m: minutes })
    }

    function normalizeAppear(value) {
      return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 10000
    }

    function isLive(job) {
      return job !== null && typeof job === 'object' && (job.status === 'running' || job.status === 'stopping')
    }

    function isShellName(name) {
      return name === 'pwsh' || name === 'bash'
    }

    function contentText(content) {
      if (!Array.isArray(content)) return ''
      let text = ''
      for (const block of content) {
        if (block !== null && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string') text += block.text
      }
      return text
    }

    function readText(args, key) {
      if (args === null || args === undefined || typeof args.text !== 'function') return undefined
      try {
        return args.text(key)
      } catch {
        return undefined
      }
    }

    function readValue(args, key) {
      if (args === null || args === undefined || typeof args.value !== 'function') return undefined
      try {
        return args.value(key)
      } catch {
        return undefined
      }
    }

    /**
     * Read running and settled tool calls from either Chat snapshot shape.
     * DSH 0.4 exposes keyed `nodes.values()` entries with the tool tree under
     * `data.root`; older releases kept flat `legacy.runningCalls` and
     * `legacy.nodes` arrays.
     */
    function readChatActivity(modernNodes, legacyRunningCalls, legacyNodes) {
      if (Array.isArray(modernNodes)) {
        const runningCalls = []
        const nodes = []
        const seen = new Set()
        const visit = (block) => {
          if (block === null || block === undefined || typeof block !== 'object') return
          const callId = block.callId === null || block.callId === undefined ? undefined : String(block.callId)
          if (block.kind === 'tool-result') {
            const key = 'result:' + (callId ?? nodes.length)
            if (!seen.has(key)) {
              seen.add(key)
              nodes.push(block)
            }
          } else if (block.phase === 'start') {
            const key = 'running:' + (callId ?? runningCalls.length)
            if (!seen.has(key)) {
              seen.add(key)
              runningCalls.push(block)
            }
          }
          if (Array.isArray(block.subCalls)) {
            for (const child of block.subCalls) visit(child)
          }
        }
        for (const node of modernNodes) {
          if (node?.kind !== 'tool-call') continue
          visit(node.data?.root)
        }
        // A settled node may coexist with a stale running snapshot during promotion.
        return { runningCalls: runningCalls.filter(call => !seen.has('result:' + call.callId)), nodes, modern: true }
      }
      return {
        runningCalls: Array.isArray(legacyRunningCalls) ? legacyRunningCalls : EMPTY,
        nodes: Array.isArray(legacyNodes) ? legacyNodes : EMPTY,
        modern: false,
      }
    }

    /**
     * DSH 0.4 registers a foreground shell call as an attached job and keeps it
     * out of job.list until it moves to the background. Its running tool call
     * still has the command, description and start time, so show a read-only
     * row for it while it runs. Once a matching real job row exists, use that.
     */
    function foregroundJobs(runningCalls, listedJobs) {
      const jobs = []
      const remaining = listedJobs.filter(isLive)
      const seen = new Set()
      for (const call of runningCalls) {
        if (call === null || call === undefined || call.phase !== 'start' || !isShellName(call.name)) continue
        if (readValue(call.args, 'run_in_background') === true) continue
        const command = readText(call.args, 'command')
        if (typeof command !== 'string' || command.trim() === '') continue
        const callId = call.callId === null || call.callId === undefined ? '' : String(call.callId)
        if (callId === '' || seen.has(callId)) continue
        seen.add(callId)
        const startedAt = Number(call.time)
        if (!Number.isFinite(startedAt)) continue
        const description = readText(call.args, 'description')
        const represented = remaining.findIndex(job => job.kind === call.name && job.label === command
          && (!description || !job.description || job.description === description)
          && Number.isFinite(job?.startedAt) && job.startedAt >= startedAt - 1000 && job.startedAt <= startedAt + 5000)
        if (represented !== -1) {
          remaining.splice(represented, 1)
          continue
        }
        jobs.push({
          id: 'pending:' + callId,
          kind: call.name,
          label: command,
          ...typeof description === 'string' && description.trim() !== '' ? { description } : {},
          status: 'running',
          startedAt,
          synthetic: true,
        })
      }
      return jobs
    }

    function buildLookup(jobs, runningCalls, nodes) {
      const lookup = new Map()
      const ids = new Set()
      for (const job of jobs) {
        const id = String(job.id)
        ids.add(id)
        const description = typeof job.description === 'string' && job.description.trim() !== '' ? job.description : undefined
        lookup.set(id, { description, estimate: undefined, waiting: false })
      }
      for (const call of runningCalls) {
        if (call === null || call === undefined || call.name !== 'job_output' || call.phase !== 'start') continue
        const jobId = readText(call.args, 'job_id')
        if (typeof jobId !== 'string' || !ids.has(jobId)) continue
        const wait = readValue(call.args, 'wait')
        if (wait === true) lookup.get(jobId).waiting = true
      }
      const unmatched = []
      for (const job of jobs) {
        if (!isShellName(job.kind)) continue
        const entry = lookup.get(String(job.id))
        // DSH emits the job id in both background and promoted results.
        // An exact id takes precedence over another live call of the same command.
        const result = nodes.find(node => {
          if (node?.kind !== 'tool-result' || node.name !== job.kind) return false
          const command = readText(node.args, 'command')
          if (command !== undefined && command !== job.label) return false
          const match = /\bbackground job ([\w-]+)\]?\s*$/.exec(contentText(node.content))
          return match?.[1] === String(job.id)
        })
        if (result === undefined) unmatched.push(job)
        else if (entry.description === undefined) entry.description = readText(result.args, 'description')
      }
      for (const job of unmatched) {
        if (lookup.get(String(job.id)).description !== undefined) continue
        if (unmatched.some(other => other !== job && other.kind === job.kind && other.label === job.label)) continue
        const calls = runningCalls.filter(call => call?.phase === 'start' && call.name === job.kind
          && readText(call.args, 'command') === job.label)
        if (calls.length === 1) {
          lookup.get(String(job.id)).description = readText(calls[0].args, 'description')
        }
      }
      for (const entry of lookup.values()) {
        const { description } = entry
        if (typeof description === 'string') {
          entry.estimate = parseEstimateSeconds(description) ?? parseWaitSeconds(description)
        }
      }
      return lookup
    }

    function buildView(job, entry, now, t) {
      const elapsedSeconds = Math.max(0, (now - job.startedAt) / 1000)
      const elapsed = formatClock(elapsedSeconds)
      const info = entry ?? { description: undefined, estimate: undefined, waiting: false }
      const labelWait = parseWaitSeconds(job.label)
      const estimate = Number.isFinite(info.estimate) && info.estimate > 0 ? info.estimate : labelWait
      let title = job.label
      let fullTitle = job.label
      let detail = ''
      let variant = 'indeterminate'
      let fill = 0
      let tone = 'normal'
      let estimated = false

      if (job.kind === 'download') {
        const progress = typeof job.progress === 'string' ? job.progress : ''
        const parsed = parseDownloadProgress(progress)
        title = t('kind.download', { name: job.label })
        fullTitle = job.label
        detail = progress !== '' ? progress : t('detail.elapsed', { elapsed })
        if (progress === 'Queued') {
          detail = t('detail.queued') + ' · ' + elapsed
          variant = 'queued'
        }
        if (parsed.percent !== undefined) {
          variant = 'measured'
          fill = Math.min(0.99, parsed.percent / 100)
        } else if (Number.isFinite(parsed.estimateTotal) && parsed.estimateTotal > 0) {
          variant = 'estimated'
          estimated = true
          fill = Math.min(0.95, elapsedSeconds / parsed.estimateTotal)
          if (elapsedSeconds > parsed.estimateTotal) {
            tone = 'warn'
            fill = 0.95
            detail = `${detail} · ${t('detail.overEstimate', { over: formatClock(elapsedSeconds - parsed.estimateTotal) })}`
          }
        }
        if (parsed.stalled !== undefined) tone = 'warn'
        if (progress.startsWith('Paused · ')) {
          detail = t('detail.paused') + ' · ' + progress.slice(9).split(' · 0 B/s')[0]
          tone = 'normal'
        }
        if (job.status === 'stopping') detail = `${t('detail.stopping')} · ${detail}`
      } else {
        if (isShellName(job.kind) && typeof info.description === 'string' && info.description.trim() !== '') {
          title = info.description
          fullTitle = `${info.description}\n${job.label}`
        }
        if (typeof job.progress === 'string' && job.progress !== '') {
          detail = job.progress
        } else if (estimate !== undefined && estimate > 0) {
          variant = 'estimated'
          estimated = true
          fill = Math.min(0.95, elapsedSeconds / estimate)
          if (elapsedSeconds > estimate) {
            tone = 'warn'
            fill = 0.95
            detail = t('detail.overrun', { elapsed, over: formatClock(elapsedSeconds - estimate) })
          } else {
            const remaining = formatClock(Math.max(0, Math.ceil(estimate - elapsedSeconds)))
            detail = t('detail.estimate', { estimate: formatDurationLabel(estimate, t), elapsed, remaining })
          }
        } else {
          detail = t('detail.elapsed', { elapsed })
        }
        if (job.status === 'stopping') detail = `${t('detail.stopping')} · ${detail}`
      }

      return {
        id: String(job.id),
        job,
        title,
        fullTitle,
        detail,
        variant,
        fill,
        tone,
        estimated,
        synthetic: job.synthetic === true,
        // A download is meant to finish on its own; "skip wait" is only for command jobs
        // the agent is blocking on. Downloads offer view and stop.
        canSkip: !job.synthetic && isShellName(job.kind) && info.waiting === true,
      }
    }

    function shorten(text) {
      const flat = String(text ?? 'failed').replace(/\s+/g, ' ').trim()
      return flat.length > 120 ? `${flat.slice(0, 119)}…` : flat
    }

    // Only accept recognizable phase formats. Never echo arbitrary output into
    // the strip or assume that a completed phase means a successful process.
    function terminalProgress(output, command = '') {
      if (typeof output !== 'string') return
      const tail = output.slice(-8192).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '')
      const lines = tail.split(/[\r\n]+/).slice(-24)
      let duration
      const seconds = m => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])
      if (/\bffmpeg(?:\.exe)?\b/i.test(command)) {
        const found = /Duration:\s*(\d+):(\d\d):(\d\d(?:\.\d+)?)/.exec(output.slice(0, 8192))
        if (found) duration = seconds(found)
      }
      function ratio(phase, current, total, unit = '') {
        current = Number(current)
        total = Number(total)
        if (!Number.isFinite(total) || !(current >= 0 && current <= total && total > 0)) return
        return { phase, percent: Math.floor(100 * (current / total) + 1e-9), count: current + '/' + total + unit }
      }
      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim().slice(0, 640)
        if (!line) continue
        if (/^(?:error|fatal|failed|completed|done|success|finished)\b/i.test(line)) return
        if (duration && /^(?:(?:dup_frames|drop_frames|speed)=|progress=continue$)/.test(line)) continue
        let m = /^(?:remote:\s*)?(Receiving objects|Resolving deltas|Counting objects|Compressing objects|Writing objects|Updating files|Checking out files|Enumerating objects):\s*(\d{1,3})%\s*\((\d+)\/(\d+)\)/i.exec(line)
        if (m) {
          const result = ratio(m[1], m[3], m[4])
          if (result && Number(m[2]) <= 100 && Math.abs(result.percent - Number(m[2])) <= 1) return result
          return
        }
        m = /^(Building(?: modules)?|Compiling|Running tests|Tests?|Tests? run|Downloading|Installing|Progress|Processing|Extracting|Scanning|Uploading|构建|编译|下载|测试|进度|处理|解压)(?:\s*[:：]|\s)\s*(\d+)\s*\/\s*(\d+)(?![\d./])/i.exec(line)
        if (m) return ratio(m[1], m[2], m[3])
        m = /(?:^|\s)(\d{1,3})%\|[^|]{0,140}\|\s*(\d+)\/(\d+)\s*\[/.exec(line)
        if (m) {
          const result = ratio('tqdm', m[2], m[3])
          return result && Math.abs(result.percent - Number(m[1])) <= 1 ? result : undefined
        }
        m = /^(?:Downloading|Installing|Extracting|Uploading|Progress|Building|Processing|下载|解压|进度)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)%(?:\s|$)/i.exec(line)
        if (m) return Number(m[1]) <= 100 ? { phase: line.split(/[\s:：\d]/)[0], percent: Number(m[1]) } : undefined
        if (duration && /^(?:frame|size|time|out_time)\s*=/.test(line)) {
          m = /(?:^|\s)(?:out_)?time=\s*(\d+):(\d\d):(\d\d(?:\.\d+)?)/.exec(line)
          if (m && seconds(m) <= duration) return { phase: 'FFmpeg', percent: Math.floor(100 * seconds(m) / duration) }
        }
        if (/\b(?:pip3?|docker|curl|wget|huggingface-cli|hf)\b/i.test(command)) {
          m = /(?:^|\s)(\d+(?:\.\d+)?)\s*([KMGT]?i?B)?\s*\/\s*(\d+(?:\.\d+)?)\s*([KMGT]?i?B)\b/i.exec(line)
          if (m && (!m[2] || m[2].toLowerCase() === m[4].toLowerCase())) return ratio('Transfer', m[1], m[3], ' ' + m[4])
        }
        if (/\bcurl\b/i.test(command)) {
          m = /^(?:[#= >-]+\s*(\d{1,3}(?:\.\d+)?)%$|(\d{1,3})\s+\S+\s+\d+\s+\S+\s+\d+\s+\S+\s+\S+\s+\S+\s+[\d:-]+\s+[\d:-]+\s+[\d:-]+\s+\S+$)/.exec(line)
          if (m && Number(m[1] ?? m[2]) <= 100) return { phase: 'curl', percent: Number(m[1] ?? m[2]) }
        }
        if (/\b(?:wget|7za?)\b/i.test(command)) {
          m = /\b7za?\b/i.test(command)
            ? /^(\d{1,3})%(?:\s+\d+\s+-|$)/.exec(line)
            : /(?:^|\s)(\d{1,3})%(?:\s*\[|\s+[\d.]+[KMG]?\s)/.exec(line)
          if (m && Number(m[1]) <= 100) return { phase: /\b7za?\b/i.test(command) ? '7-Zip' : 'Transfer', percent: Number(m[1]) }
        }
        if (/\bpytest\b/i.test(command)) {
          m = /\[\s*(\d{1,3})%\]$/.exec(line)
          if (m && Number(m[1]) <= 100) return { phase: 'pytest', percent: Number(m[1]) }
        }
        if (/\bcargo\b/i.test(command)) {
          m = /^Building\s+\[.*\]\s*(\d+)\/(\d+)\b/.exec(line)
          if (m) return ratio('Cargo', m[1], m[2])
        }
        // A new, unrelated line invalidates the last phase (including 100%).
        return
      }
    }

    const HISTORY_KEY = 'dsh-live-task-progress:timings:v1'
    // Exact allow-list: never persist arguments, file names, logs, or session IDs.
    function historyKey(job) {
      if (!isShellName(job.kind) || job.synthetic) return
      const name = String(job.label).trim().replace(/[ \t]+/g, ' ')
      if (/^(?:(?:npm|pnpm|yarn) (?:ci|install|(?:run )?(?:build|test|lint|typecheck))|cargo (?:build|test|check)|pytest|go test \.\/\.\.\.)$/.test(name)) return name
    }
    function samplesFor(key) {
      try {
        const list = JSON.parse(window.localStorage.getItem(HISTORY_KEY))?.[key]
        if (Array.isArray(list)) return list.filter(([at, ms]) => Number.isFinite(at) && at <= Date.now()
          && Date.now() - at < 30 * 86400000 && Number.isFinite(ms) && ms >= 1000 && ms <= 86400000).slice(-9)
      } catch {}
      return []
    }
    function outcome(job) {
      return job.status === 'completed' && job.exitCode != null && job.exitCode !== 0 ? 'failed' : job.status
    }
    function rememberJob(job) {
      const key = historyKey(job)
      const ms = job.finishedAt - job.startedAt
      if (!key || !Number.isFinite(job.finishedAt) || outcome(job) !== 'completed' || !(ms >= 1000 && ms <= 86400000)) return
      try {
        const list = samplesFor(key)
        if (list.some(([at]) => at === job.finishedAt)) return
        const data = JSON.parse(window.localStorage.getItem(HISTORY_KEY)) || {}
        data[key] = [...list.slice(-8), [job.finishedAt, ms]]
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(data))
      } catch {}
    }
    function predict(samples) {
      if (samples.length < 3) return
      const sorted = samples.map(s => s[1]).sort((a, b) => a - b)
      const median = sorted[Math.floor(sorted.length / 2)]
      if (sorted[0] < median * .5 || sorted.at(-1) > median * 2) return
      return Math.ceil(median / 1000)
    }

    function settledView(view, status, t) {
      const success = status === 'completed'
      return { ...view, ended: status, estimated: false, synthetic: true, canSkip: false,
        detail: t('status.' + status), tone: status === 'failed' ? 'warn' : 'normal',
        variant: success ? 'measured' : 'stopped', fill: success ? 1 : 0 }
    }

    function useSettled(views, listed, learn) {
      const previous = useRef(new Map())
      const [finished, setFinished] = useState([])
      const timers = useRef(new Set())
      useEffect(() => () => {
        for (const timer of timers.current) clearTimeout(timer)
        timers.current.clear()
      }, [])
      useEffect(() => {
        const ended = []
        for (const job of listed) {
          const old = previous.current.get(String(job.id))
          if (!old || old.job.startedAt !== job.startedAt || !['completed', 'failed', 'killed'].includes(job.status)) continue
          if (learn) rememberJob(job)
          ended.push({ ...old, ended: outcome(job) })
        }
        previous.current = new Map(views.filter(v => !v.synthetic).map(v => [v.id, v]))
        if (!ended.length) return
        setFinished(current => [...ended, ...current].slice(0, 6))
        const timer = setTimeout(() => {
          timers.current.delete(timer)
          setFinished(current => current.filter(item => !ended.includes(item)))
        }, 1600)
        timers.current.add(timer)
      }, [views, listed, learn])
      return finished.filter(v => !views.some(live => live.id === v.id))
    }

    function SpeedGraph({ progress, t }) {
      const [points, setPoints] = useState([])
      useEffect(() => {
        const m = /([\d.]+) (B|KB|MB|GB|TB)\/s/.exec(progress ?? '')
        if (!m || !Number.isFinite(Number(m[1]))) return
        const rate = Number(m[1]) * 1024 ** ['B', 'KB', 'MB', 'GB', 'TB'].indexOf(m[2])
        setPoints(prev => [...prev.slice(-31), rate])
      }, [progress])
      if (points.length < 2) return null
      const max = Math.max(1, ...points)
      const path = points.map((value, i) => [i * 64 / (points.length - 1), 16 - value * 14 / max].join(',')).join(' ')
      return h('svg', { className: 'tp-graph', viewBox: '0 0 64 18', role: 'img', 'aria-label': t('settings.graph') },
        h('polyline', { points: path, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }))
    }

    function LivePill(props) {
      const { view, sessionId, useJobs, observe, detect } = props
      const enabled = detect && isShellName(view.job.kind) && !view.synthetic
      const text = useJobs(state => enabled ? state.observed?.[view.id]?.text : undefined)
      useEffect(() => {
        if (!enabled) return
        try { return observe(sessionId, view.job.id) } catch {}
      }, [enabled, sessionId, view.job.id, observe])
      const phase = useMemo(() => enabled && !view.job.progress && terminalProgress(text, view.job.label),
        [enabled, text, view.job.label, view.job.progress])
      const measured = phase && view.job.status === 'running' ? {
        ...view, estimated: false, variant: 'measured', tone: 'normal', fill: phase.percent / 100,
        detail: phase.phase + ' · ' + phase.percent + '%' + (phase.count ? ' · ' + phase.count : ''),
      } : view
      return h(TaskPill, { ...props, view: measured })
    }

    function TaskPill(props) {
      const {
        view, expanded, armed, pendingStop, pendingSkip,
        canStop, canSkip, errorText, canPause, onPause,
        onToggle, onStop, onSkip, onDisarm, t,
      } = props
      const { job, title, fullTitle, detail, variant, fill, tone, estimated, synthetic } = view
      const percentValue = ['estimated', 'measured'].includes(variant) ? Math.round(fill * 1000) / 10 : undefined
      const fillClass = [
        'tp-fill',
        job.progress?.startsWith?.('Paused · ') ? 'tp-paused' : '',
        variant === 'estimated' ? 'tp-fill-est' : '',
        variant === 'indeterminate' ? 'tp-indeterminate' : '',
        tone === 'warn' ? 'tp-fill-warn' : '',
      ].filter(Boolean).join(' ')
      const barProps = {
        className: 'tp-bar',
        role: 'progressbar',
        'aria-label': t('bar.aria', { title }),
        'aria-valuemin': 0,
        'aria-valuemax': 100,
      }
      if (percentValue !== undefined) {
        barProps['aria-valuenow'] = percentValue
        barProps['aria-valuetext'] = detail
      }
      const stopLabel = armed ? t('action.confirmStop') : t('action.stop')
      return h('div', {
        'data-ended': view.ended,
        'data-estimate': estimated ? 'true' : undefined,
        className: `tp-task${tone === 'warn' ? ' tp-warn' : ''}`,
        onMouseLeave: () => {
          if (armed) onDisarm()
        },
      },
        h('div', { className: 'tp-main' },
          h('span', { className: 'tp-title', title: fullTitle }, title),
          estimated ? h('span', { className: 'tp-tag' }, t(view.history ? 'tag.history' : 'tag.estimate')) : null,
          variant === 'stopped' || variant === 'queued' ? null : h('div', barProps,
            h('div', {
              className: fillClass,
              style: variant === 'indeterminate' ? undefined : { width: `${Math.round(fill * 1000) / 10}%` },
            }),
          ),
          props.graph && job.kind === 'download' && !view.ended ? h(SpeedGraph, { progress: job.progress, t }) : null,
          h('span', { className: 'tp-detail', title: detail, role: view.ended ? 'status' : undefined }, detail),
          h('span', { className: 'tp-actions' },
            synthetic ? null : h('button', {
              type: 'button',
              className: 'tp-action',
              'aria-expanded': expanded,
              'aria-label': expanded ? t('aria.hide', { title }) : t('aria.view', { title }),
              title: expanded ? t('action.hide') : t('action.view'),
              disabled: pendingStop || pendingSkip,
              onClick: onToggle,
            }, expanded ? t('action.hide') : t('action.view')),
            canSkip ? h('button', {
              type: 'button',
              className: 'tp-action',
              'aria-label': t('aria.skip', { title }),
              title: t('action.skipWait'),
              disabled: pendingStop || pendingSkip,
              onClick: onSkip,
            }, pendingSkip ? `${t('action.skipWait')}…` : t('action.skipWait')) : null,
            canPause ? h('button', {
              type: 'button', className: 'tp-action', disabled: pendingStop || pendingSkip,
              onClick: onPause,
            }, t(job.progress?.startsWith('Paused · ') ? 'action.resume' : 'action.pause')) : null,
            canStop ? h('button', {
              type: 'button',
              className: `tp-action${armed ? ' tp-action-danger' : ''}`,
              'aria-label': armed ? t('aria.confirmStop', { title }) : t('aria.stop', { title }),
              title: stopLabel,
              disabled: pendingStop || pendingSkip,
              onClick: onStop,
            }, pendingStop ? `${t('action.stop')}…` : stopLabel) : null,
          ),
        ),
        errorText !== undefined
          ? h('div', { className: 'tp-error', role: 'status', title: errorText }, errorText)
          : null,
      )
    }

    function OutputPanel(props) {
      const { sessionId, job, title, t, useJobs, observe } = props
      const observed = useJobs(state => state.observed[String(job.id)])
      useEffect(() => {
        try {
          return observe(sessionId, job.id)
        } catch {
          return undefined
        }
      }, [observe, sessionId, job.id])
      const text = observed !== null && observed !== undefined && typeof observed.text === 'string' ? observed.text : ''
      const scroll = useRef(null)
      const [follow, setFollow] = useState(props.initialFollow !== false)
      const [copyStatus, setCopyStatus] = useState('action.copy')
      useEffect(() => {
        const node = scroll.current
        if (follow && node) node.scrollTop = node.scrollHeight
      }, [text, follow])
      useEffect(() => {
        if (copyStatus === 'action.copy') return
        const timer = setTimeout(() => setCopyStatus('action.copy'), 2000)
        return () => clearTimeout(timer)
      }, [copyStatus])
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopyStatus('action.copied')
        } catch {
          setCopyStatus('action.copyFailed')
        }
      }
      return h('div', {
        className: 'tp-output',
        role: 'region',
        'aria-label': t('output.aria', { title }),
      },
        h('div', { className: 'tp-output-title' },
          h('span', { title }, title),
          h('label', null, h('input', {
            type: 'checkbox', checked: follow, onChange: event => setFollow(event.target.checked),
          }), t('action.follow')),
          h('button', { type: 'button', className: 'tp-action', onClick: copy, disabled: !text }, t(copyStatus)),
        ),
        observed !== null && observed !== undefined && observed.gapBefore === true
          ? h('div', { className: 'tp-notice' }, t('output.gap'))
          : null,
        observed !== null && observed !== undefined && observed.error !== undefined
          ? h('div', { className: 'tp-notice tp-notice-error' }, t('output.error', { error: observed.error }))
          : null,
        h('div', {
          className: 'tp-scroll', ref: scroll,
          onScroll: event => {
            const el = event.currentTarget
            if (el.scrollHeight - el.clientHeight - el.scrollTop > 8) setFollow(false)
          },
        }, text !== ''
          ? h('pre', null, text)
          : h('div', { className: 'tp-notice' }, t('output.empty'))),
      )
    }

    // Preserve the last rendered row while it collapses, even for the last job.
    // A key that returns mid-exit reuses its DOM and cancels its removal.
    function reconcileRows(previous, items, reduced) {
      const next = items.map(item => ({ key: item.key, item, leaving: false }))
      if (reduced) return next
      const active = new Set(next.map(row => row.key))
      previous.forEach((row, index) => {
        if (!active.has(row.key)) next.splice(index, 0, row.leaving ? row : { ...row, leaving: true })
      })
      return next
    }

    function MotionRow({ row, onExit }) {
      const ref = useRef(null)
      React.useLayoutEffect(() => {
        ref.current.inert = row.leaving
      }, [row.leaving])
      useEffect(() => {
        if (!row.leaving) return
        // A skipped transition (e.g. a hidden webview) fires no transitionend.
        const timer = setTimeout(() => onExit(row), 470)
        return () => clearTimeout(timer)
      }, [row, onExit])
      return h('div', {
        ref,
        className: row.leaving ? 'tp-motion tp-leaving' : 'tp-motion',
        'aria-hidden': row.leaving || undefined,
        onTransitionEnd: event => {
          if (row.leaving && event.target === event.currentTarget && event.propertyName === 'grid-template-rows') onExit(row)
        },
      }, h('div', { className: 'tp-motion-clip' }, row.item))
    }

    function MotionList({ items, label, prefs }) {
      const media = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)'), [])
      const [systemReduced, setReduced] = useState(() => !!media?.matches)
      useEffect(() => {
        if (!media) return
        const change = () => setReduced(media.matches)
        media.addEventListener?.('change', change)
        return () => media.removeEventListener?.('change', change)
      }, [media])
      const reduced = systemReduced || prefs.motion === 'off'
      const [state, setState] = useState(() => ({ items, reduced, rows: reconcileRows([], items, reduced) }))
      if (items !== state.items || reduced !== state.reduced) {
        setState({ items, reduced, rows: reconcileRows(state.rows, items, reduced) })
      }
      const onExit = React.useCallback(row => {
        setState(current => current.rows.includes(row)
          ? { ...current, rows: current.rows.filter(entry => entry !== row) }
          : current)
      }, [])
      if (!state.rows.length) return null
      return h('div', {
        className: 'tp-root', role: 'region', 'aria-label': label,
        'data-timeline': prefs.timeline,
        'data-motion': reduced ? 'off' : prefs.motion,
        'data-compact': prefs.compact, 'data-highlight': !reduced && prefs.highlight,
      },
        h('style', { key: 'tp-style' }, CSS),
        state.rows.map(row => h(MotionRow, { key: row.key, row, onExit })),
      )
    }

    function TaskProgressDock(props) {
      // Never animate the previous conversation into the next session.
      return h(SessionDock, { ...props, key: String(props.sessionId) })
    }

    function SessionDock(props) {
      const {
        sessionId, useJobs, useChat, useAppearAfterMs,
        useSessionAccess, t, watchRows, observe, kill, steer, controlDownload,
      } = props
      const prefs = useDisplay()
      const configuredDelay = useAppearAfterMs(normalizeAppear)
      const appearAfterMs = prefs.delay === null ? configuredDelay : prefs.delay * 1000
      const rows = useJobs(state => state.rows[String(sessionId)])
      // Both shapes coexist on 0.2/0.3. Those hosts already list foreground jobs.
      const legacyAvailable = useChat(state => !!state?.legacy)
      const chatNodes = useChat(state => {
        if (state?.legacy) return undefined
        const nodes = state?.nodes
        return nodes !== null && nodes !== undefined && !Array.isArray(nodes) && typeof nodes.values === 'function'
          ? nodes.values()
          : undefined
      })
      const legacyRunningCalls = useChat(state => state?.legacy?.runningCalls ?? EMPTY)
      const legacyNodes = useChat(state => state?.legacy?.nodes ?? EMPTY)
      const activity = useMemo(
        () => readChatActivity(chatNodes, legacyRunningCalls, legacyNodes),
        [chatNodes, legacyRunningCalls, legacyNodes],
      )
      const listedJobs = rows ?? EMPTY
      const pendingJobs = useMemo(
        () => activity.modern ? foregroundJobs(activity.runningCalls, listedJobs) : EMPTY,
        [activity, listedJobs],
      )
      // Older slots have no per-session access hook. Never override a denial.
      const access = typeof useSessionAccess === 'function' ? useSessionAccess : () => legacyAvailable
      const canKill = access(sessionId, 'job/kill')
      const canPrompt = access(sessionId, 'session/prompt')
      const canCommand = access(sessionId, 'commands/execute')
      const [now, setNow] = useState(() => Date.now())
      const [expandedId, setExpandedId] = useState(null)
      const [armedId, setArmedId] = useState(null)
      const [pending, setPending] = useState(null)
      const [error, setError] = useState(null)

      useEffect(() => watchRows(sessionId), [watchRows, sessionId])

      const liveJobs = useMemo(() => {
        const listed = listedJobs.filter(isLive)
        return pendingJobs.length === 0 ? listed : [...listed, ...pendingJobs]
      }, [listedJobs, pendingJobs])

      useEffect(() => {
        if (liveJobs.length === 0) return undefined
        setNow(Date.now())
        const timer = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(timer)
      }, [liveJobs.length])

      useEffect(() => {
        if (armedId === null) return undefined
        const timer = setTimeout(() => setArmedId(null), 4000)
        return () => clearTimeout(timer)
      }, [armedId])

      const visibleJobs = useMemo(() => {
        const list = liveJobs.filter(job => now - job.startedAt >= appearAfterMs)
        list.sort((left, right) => right.startedAt - left.startedAt)
        return list
      }, [liveJobs, now, appearAfterMs])

      const shownJobs = visibleJobs.slice(0, prefs.limit)
      const shownKey = JSON.stringify(shownJobs.map(job => [job.id, job.kind, job.label, job.description]))
      const lookup = useMemo(() => buildLookup(shownJobs, activity.runningCalls, activity.nodes), [shownKey, activity])

      const views = shownJobs.map(job => {
        const info = lookup.get(String(job.id))
        const key = prefs.learn && !job.progress && !info?.estimate && historyKey(job)
        const estimate = key && predict(samplesFor(key))
        if (estimate) return { ...buildView(job, { ...info, estimate }, now, t), history: true }
        return buildView(job, info, now, t)
      })
      const settled = useSettled(views, listedJobs, prefs.learn)
      const expandedView = views.find(view => view.id === expandedId)

      const handleToggle = (job) => {
        const id = String(job.id)
        setExpandedId(current => (current === id ? null : id))
        setError(null)
      }

      const handleStop = async (job) => {
        const id = String(job.id)
        if (armedId !== id) {
          setArmedId(id)
          setError(null)
          return
        }
        setArmedId(null)
        setPending({ id, kind: 'stop' })
        setError(null)
        try {
          const result = await kill(sessionId, job.id)
          if (result === null || result === undefined || result.ok !== true) {
            const message = result !== null && result !== undefined && result.error !== undefined && result.error.message !== undefined
              ? result.error.message
              : 'failed'
            setError({ id, text: t('error.stop', { message: shorten(message) }) })
          }
        } catch (caught) {
          setError({ id, text: t('error.stop', { message: shorten(caught?.message ?? caught) }) })
        } finally {
          setPending(current => (current !== null && current.id === id && current.kind === 'stop' ? null : current))
        }
      }

      const handlePause = async (job) => {
        const id = String(job.id)
        setPending({ id, kind: 'control' })
        setError(null)
        try {
          await controlDownload(sessionId, id, job.progress.startsWith('Paused · ') ? 'resume' : 'pause')
        } catch (caught) {
          setError({ id, text: shorten(caught?.message ?? caught) })
        } finally {
          setPending(current => current?.id === id && current.kind === 'control' ? null : current)
        }
      }

      const handleSkip = async (job) => {
        const id = String(job.id)
        setPending({ id, kind: 'skip' })
        setError(null)
        try {
          await steer(sessionId, t('skip.message'))
        } catch (caught) {
          setError({ id, text: t('error.skip', { message: shorten(caught?.message ?? caught) }) })
        } finally {
          setPending(current => (current !== null && current.id === id && current.kind === 'skip' ? null : current))
        }
      }

      const displayViews = [...views, ...settled.map(v => settledView(v, v.ended, t))]
      const items = displayViews.slice(0, prefs.limit).map((view) => {
        const id = view.id
        const pendingHere = pending !== null && pending.id === id
        return h(LivePill, {
          sessionId, useJobs, observe, detect: prefs.detect, graph: prefs.graph,
          key: 'job-' + id,
          view,
          expanded: expandedId === id,
          armed: armedId === id,
          pendingStop: pendingHere && pending.kind === 'stop',
          pendingSkip: pendingHere && pending.kind !== 'stop',
          canPause: !view.ended && canCommand && view.job.kind === 'download' && view.job.status === 'running'
            && /^(Paused · |\d)/.test(view.job.progress),
          onPause: () => { void handlePause(view.job) },
          canStop: view.job.status === 'running' && canKill && !view.synthetic,
          canSkip: view.canSkip && canPrompt && view.job.status === 'running',
          errorText: error !== null && error.id === id ? error.text : undefined,
          onToggle: () => handleToggle(view.job),
          onStop: () => { void handleStop(view.job) },
          onSkip: () => { void handleSkip(view.job) },
          onDisarm: () => setArmedId(current => (current === id ? null : current)),
          t,
        })
      })
      if (visibleJobs.length > shownJobs.length) {
        items.push(h('div', { key: 'tp-more', className: 'tp-more' }, t('tag.more', { n: visibleJobs.length - shownJobs.length })))
      }
      if (expandedView) {
        items.push(h(OutputPanel, {
          key: 'tp-output-' + expandedView.id,
          initialFollow: prefs.follow,
          sessionId,
          job: expandedView.job,
          title: expandedView.title,
          t,
          useJobs,
          observe,
        }))
      }
      return h(MotionList, { items, prefs, label: t('strip.aria') })
    }

    return {
      inject: ['slots', 'jobs', 'sessions', 'locale'],
      apply(ctx, config) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'task-progress: dictionaries')
        const fallbackAppear = {
          get: () => 10000,
          getSnapshot: () => 10000,
          subscribe: () => () => {},
        }
        const appearSource = config !== null && config !== undefined
          && config.appearAfterMs !== null && config.appearAfterMs !== undefined
          && typeof config.appearAfterMs.getSnapshot === 'function'
          ? config.appearAfterMs
          : fallbackAppear
        const injected = {
          hooks: {
            jobs: ctx.jobs.state,
            appearAfterMs: appearSource,
          },
          watchRows: sessionId => ctx.jobs.watchRows(sessionId),
          observe: (sessionId, jobId) => ctx.jobs.observe(sessionId, jobId),
          kill: (sessionId, jobId) => ctx.jobs.kill(sessionId, jobId),
          controlDownload: async (sessionId, id, action) => {
            const result = await ctx.sessions.using(sessionId, { source: 'task-progress' }, async reference => {
              await reference.ready
              return reference.binding.session.command(`/tp-download ${action} ${id}`)
            })
            if (!result?.ok || !result.value?.matched) throw new Error(result?.error?.message ?? 'Download control unavailable')
          },
          steer: async (sessionId, text) => {
            const result = await ctx.sessions.using(
              sessionId,
              { source: 'task-progress' },
              async (reference) => {
                await reference.ready
                return reference.binding.session.prompt([{ type: 'text', text }], 'steer')
              },
            )
            if (result === null || result === undefined || result.ok !== true) {
              const message = result !== null && result !== undefined && result.error !== undefined && result.error.message !== undefined
                ? result.error.message
                : 'could not send the message'
              const failure = new Error(message)
              if (result !== null && result !== undefined && result.error !== undefined && result.error.code !== undefined) {
                failure.code = result.error.code
              }
              throw failure
            }
            return true
          },
        }
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'task-progress',
          order: -10,
          locale: NS,
          inject: () => injected,
        }, TaskProgressDock))
        const target = { current: null }
        ctx.slots.inject('plugins.detail.actions', () => ctx.slots.register({
          name: 'plugins.detail.actions',
          id: 'dsh-live-task-progress/preferences',
          locale: NS,
          inject: () => ({ target }),
        }, SettingsShortcut))
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: 'dsh-live-task-progress',
          locale: NS,
          inject: () => ({ target }),
        }, Settings))
        if (window.addEventListener) ctx.effect(() => {
          const sync = event => {
            if (event.key === PREFERENCE_KEY || event.key === null) updateDisplay(readDisplay(), false)
          }
          window.addEventListener('storage', sync)
          return () => window.removeEventListener('storage', sync)
        }, 'task-progress: display preferences')
      },
      __test: {
        terminalProgress, historyKey, samplesFor, rememberJob, predict, settledView, outcome,
        preferences,
        reconcileRows,
        readChatActivity,
        foregroundJobs,
        parseEstimateSeconds,
        parseWaitSeconds,
        parseDownloadProgress,
        formatClock,
        formatDurationLabel,
        buildLookup,
        buildView,
        zh,
        en,
      },
    }
  },
})
