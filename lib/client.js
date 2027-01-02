window.__ModuleLoader__.load({
  id: 'dsh-live-task-progress',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useState, useRef } = React
    const EMPTY = []
    const NS = 'taskProgress'

    const zh = {
      'settings.private': '录屏隐私模式',
      'settings.privateHint': '仅在本插件内隐藏文件名、命令、描述和原始日志。',
      'settings.notify': '后台任务通知',
      'settings.notifyHint': '窗口失焦时提醒失败、可能等待输入和用时超过 30 秒的任务完成。通知不含任务内容。',
      'settings.noPermission': '系统通知未获授权或当前环境不支持。',
      'notice.title': '任务进度条',
      'notice.completed': '完成 {n} 项',
      'notice.failed': '失败 {n} 项',
      'notice.prompt': '可能等待输入 {n} 项',
      'predict.children': '{n} 个子 Agent 正在并行工作',
      'predict.stable': '阶段用时稳定',
      'predict.reference': '仅供参考',
      'notice.hidden': '操作失败，详情已隐藏',
      'predict.prompt': '可能在等待输入',
      'predict.retry': '日志显示正在重试',
      'predict.slow': '已用时是平时的 {n} 倍',
      'predict.steps': '阶段 {i}/{n}',
      'predict.plan': '全程约剩 {range}',
      'predict.basis': '根据 {n} 次相似构建估算各阶段占比',
      'predict.read': '读取 {n} 次',
      'predict.edit': '写入或修改 {n} 次',
      'predict.search': '搜索 {n} 次',
      'failure.ts': '类型检查错误 {code}',
      'failure.disk': '磁盘空间不足',
      'failure.port': '端口已被占用',
      'failure.access': '权限不足',
      'failure.timeout': '网络连接超时',
      'failure.dns': '域名解析失败',
      'failure.connect': '连接被拒绝',
      'failure.module': '找不到依赖模块',
      'failure.test': '测试失败 {n} 项',
      'failure.compiler': '编译错误 {code}',
      'failure.py': 'Python 异常 {code}',
      'failure.git': 'Git 身份验证失败',
      'failure.copy': '复制原因',
      'settings.tryStages': '阶段估时',
      'settings.tryWait': '等待输入',
      'settings.smart': '自动预测',
      'settings.smartHint': '按实时速度估时。至少三次相似构建后，尝试按阶段预测全程用时。',
      'settings.activity': '连续操作提示',
      'settings.activityHint': '合并本轮的读取、搜索和修改次数，官方任务树出现时自动让位。',
      'settings.stats': '本机记录 {n} 次 · 开始时预测 {forecasts} 次 · 中位误差 {error}',
      'settings.cmd': '查看原命令',
      'predict.elapsed': '已用 {time}',
      'predict.quiet': '{time} 未见新输出',
      'predict.unchanged': '进度已 {time} 未变化',
      'predict.phaseDone': '阶段完成，命令仍在运行',
      'predict.last': '上次用时 {time}',
      'predict.rate': '本阶段约剩 {range}',
      'predict.stage': '按阶段估计约剩 {range}',
      'predict.history': '历史估计约剩 {range}',
      'predict.over': '已超出常用耗时',
      'predict.packages': '已添加 {n} 个依赖',
      'predict.activity': '本轮已观察 {time}',
      'predict.recent': '刚才 · {action}',
      'task.dev': '启动开发服务',
      'task.server': '启动本地服务',
      'task.unit': '运行单元测试',
      'task.e2e': '运行端到端测试',
      'task.format': '格式化代码',
      'task.build': '构建项目',
      'task.release': '构建发布版本',
      'task.publish': '发布项目',
      'task.test': '运行测试',
      'task.check': '检查代码',
      'task.types': '检查类型',
      'task.install': '安装依赖',
      'task.run': '执行命令',
      'task.files': '查看目录',
      'task.search': '搜索代码',
      'task.read': '读取文件',
      'task.edit': '修改文件',
      'task.write': '写入文件',
      'task.status': '检查 Git 状态',
      'task.diff': '比较代码改动',
      'task.clone': '克隆代码仓库',
      'task.fetch': '获取远端更新',
      'task.log': '查看提交记录',
      'task.web_search': '搜索资料',
      'task.web_fetch': '读取网页',
      'task.job_output': '查看任务输出',
      'task.wait': '等待计时',
      'task.script': '运行脚本',
      'task.pack': '打包应用',
      'phase.transform': '转换模块',
      'phase.render': '生成代码块',
      'phase.gzip': '计算压缩体积',
      'phase.compile': '编译代码',
      'phase.types': '检查类型',
      'phase.collect': '收集页面数据',
      'phase.pages': '生成静态页面',
      'phase.package': '打包产物',
      'phase.tests': '执行测试',
      'phase.bundle': '打包模块',
      'phase.modules': '构建模块',
      'phase.receive': '接收代码对象',
      'phase.resolve': '解析增量',
      'settings.open': '进度设置',
      'settings.display': '显示与日志',
      'settings.animation': '动画',
      'settings.sample': '构建前端项目',
      'settings.preview': '效果预览',
      'settings.tryResult': '模拟中间任务结束',
      'settings.tryCompleted': '成功',
      'settings.tryFailed': '失败',
      'settings.tryKilled': '取消',
      'settings.show': '展开示例',
      'settings.hide': '收起示例',
      'settings.delay': '显示延迟',
      'settings.delayHint': '只改变本机任务栏出现的时间，不影响命令执行。',
      'settings.default': '跟随插件配置',
      'settings.instant': '立即显示',
      'settings.limit': '最多显示任务数',
      'settings.limitHint': '先显示运行中的任务，排队任务靠后。',
      'settings.compact': '紧凑模式',
      'settings.compactHint': '标题、进度和操作排在同一行，下一行显示进度条。',
      'settings.follow': '自动跟随输出',
      'settings.followHint': '展开日志时跟随最新一行，向上滚动即可暂停。',
      'settings.motion': '进出动画',
      'settings.motionHint': '系统开启「减少动态效果」时，始终关闭动画。',
      'settings.hold': '结果停留时间',
      'settings.holdHint': '任务结束后，原地显示结果和实际用时。关闭后直接收起。',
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
      'settings.detectHint': '从可见命令输出中识别进度、交互提示、重试和常见失败原因。',
      'settings.graph': '下载速度曲线',
      'settings.graphHint': '显示最近 32 个速度样本。',
      'settings.learn': '在本机保存工作区耗时',
      'settings.learnHint': '开启后按工作目录隔离，保留最近 30 天的成功样本。未获取目录时仅在会话内学习。',
      'settings.clear': '清除耗时记录',
      'settings.cleared': '记录已清除',
      'tag.history': '历史',
      'status.completed': '已完成',
      'status.failed': '失败',
      'status.killed': '已取消',
      'status.duration': '用时 {time}',
      'status.exit': '退出码 {code}',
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
      'settings.private': 'Recording privacy',
      'settings.privateHint': 'Hide names, commands, descriptions and logs in this plugin only.',
      'settings.notify': 'Background alerts',
      'settings.notifyHint': 'While unfocused, notify on failures, input prompts and completions after 30 seconds. No task content is included.',
      'settings.noPermission': 'Notifications are unavailable or permission was denied.',
      'notice.title': 'Task progress',
      'notice.completed': '{n} finished',
      'notice.failed': '{n} failed',
      'notice.prompt': '{n} may need input',
      'predict.children': '{n} subagents running in parallel',
      'predict.stable': 'Stable stage durations',
      'predict.reference': 'Approximate',
      'notice.hidden': 'Operation failed. Details hidden.',
      'predict.prompt': 'May be waiting for input',
      'predict.retry': 'Retry reported',
      'predict.slow': '{n}× typical runtime',
      'predict.steps': 'Stage {i}/{n}',
      'predict.plan': 'Overall ~{range} left',
      'predict.basis': 'Stage weights estimated from {n} similar builds',
      'predict.read': '{n} reads',
      'predict.edit': '{n} writes/edits',
      'predict.search': '{n} searches',
      'failure.ts': 'Type check error {code}',
      'failure.disk': 'Disk full',
      'failure.port': 'Port in use',
      'failure.access': 'Permission denied',
      'failure.timeout': 'Network timeout',
      'failure.dns': 'Name resolution failed',
      'failure.connect': 'Connection refused',
      'failure.module': 'Module not found',
      'failure.test': '{n} tests failed',
      'failure.compiler': 'Compiler error {code}',
      'failure.py': 'Python exception {code}',
      'failure.git': 'Git authentication failed',
      'failure.copy': 'Copy cause',
      'settings.tryStages': 'Stage estimate',
      'settings.tryWait': 'Input prompt',
      'settings.smart': 'Automatic estimates',
      'settings.smartHint': 'Use live rates and estimate overall time after at least three similar builds.',
      'settings.activity': 'Activity between commands',
      'settings.activityHint': 'Group reads, searches and edits in this turn. Hide the summary next to Timeline.',
      'settings.stats': 'Saved runs {n} · Initial forecasts {forecasts} · Median error {error}',
      'settings.cmd': 'Show command',
      'predict.elapsed': 'Elapsed {time}',
      'predict.quiet': 'No new output for {time}',
      'predict.unchanged': 'No progress change for {time}',
      'predict.phaseDone': 'Phase complete, command still running',
      'predict.last': 'Last run {time}',
      'predict.rate': 'Phase left ~{range}',
      'predict.stage': 'Stage history ~{range} left',
      'predict.history': 'History ~{range} left',
      'predict.over': 'Longer than usual',
      'predict.packages': '{n} packages added',
      'predict.activity': 'Observed for {time}',
      'predict.recent': 'Recent · {action}',
      'task.dev': 'Start development server',
      'task.server': 'Start local server',
      'task.unit': 'Run unit tests',
      'task.e2e': 'Run end-to-end tests',
      'task.format': 'Format code',
      'task.build': 'Build project',
      'task.release': 'Build release',
      'task.publish': 'Publish project',
      'task.test': 'Run tests',
      'task.check': 'Check code',
      'task.types': 'Check types',
      'task.install': 'Install dependencies',
      'task.run': 'Run command',
      'task.files': 'List files',
      'task.search': 'Search code',
      'task.read': 'Read file',
      'task.edit': 'Edit file',
      'task.write': 'Write file',
      'task.status': 'Check Git status',
      'task.diff': 'Compare changes',
      'task.clone': 'Clone repository',
      'task.fetch': 'Fetch updates',
      'task.log': 'Inspect commits',
      'task.web_search': 'Search the web',
      'task.web_fetch': 'Read web page',
      'task.job_output': 'Read job output',
      'task.wait': 'Timed wait',
      'task.script': 'Run script',
      'task.pack': 'Package app',
      'phase.transform': 'Transform modules',
      'phase.render': 'Render chunks',
      'phase.gzip': 'Compute compressed sizes',
      'phase.compile': 'Compile sources',
      'phase.types': 'Check types',
      'phase.collect': 'Collect page data',
      'phase.pages': 'Generate static pages',
      'phase.package': 'Package artifacts',
      'phase.tests': 'Run tests',
      'phase.bundle': 'Bundle modules',
      'phase.modules': 'Build modules',
      'phase.receive': 'Receive objects',
      'phase.resolve': 'Resolve deltas',
      'settings.open': 'Progress settings',
      'settings.display': 'Display & logs',
      'settings.animation': 'Motion',
      'settings.sample': 'Build frontend',
      'settings.preview': 'Preview',
      'settings.tryResult': 'Simulate the middle task finishing',
      'settings.tryCompleted': 'Success',
      'settings.tryFailed': 'Failure',
      'settings.tryKilled': 'Cancel',
      'settings.show': 'Show sample',
      'settings.hide': 'Hide sample',
      'settings.delay': 'Show after',
      'settings.delayHint': 'Controls when tasks appear on this device. Commands are unaffected.',
      'settings.default': 'Plugin default',
      'settings.instant': 'Immediately',
      'settings.limit': 'Visible tasks',
      'settings.limitHint': 'Show active work before queued downloads.',
      'settings.compact': 'Compact layout',
      'settings.compactHint': 'Keep text and actions on one line, with the bar below.',
      'settings.follow': 'Follow output',
      'settings.followHint': 'Start at the latest line when opening logs. Scroll up to pause.',
      'settings.motion': 'Transitions',
      'settings.motionHint': 'System reduced motion always takes priority.',
      'settings.hold': 'Result duration',
      'settings.holdHint': 'Keep the result and runtime in place. Turn off to collapse immediately.',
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
      'settings.detectHint': 'Detect progress, input prompts, retries and common failures in visible shell output.',
      'settings.graph': 'Download speed graph',
      'settings.graphHint': 'Show the latest 32 speed samples.',
      'settings.learn': 'Save workspace timings locally',
      'settings.learnHint': 'Keep successful runs for 30 days per working directory. Without a directory, learning stays in this open session.',
      'settings.clear': 'Clear timings',
      'settings.cleared': 'Timings cleared',
      'tag.history': 'History',
      'status.completed': 'Completed',
      'status.failed': 'Failed',
      'status.killed': 'Cancelled',
      'status.duration': 'Took {time}',
      'status.exit': 'Exit code {code}',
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
.tp-settings button:where(:not(.tp-action)), .tp-settings select {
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
.tp-settings button:where(:not(.tp-action)):hover, .tp-settings select:hover { border-color: var(--tp-border); }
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
.tp-preview .tp-scenarios { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 12px; }
.tp-scenarios span { color: var(--tp-muted); font-size: 13px; margin-right: 4px; }
.tp-scenarios button { padding: 4px 10px; font-size: 13px; }
.tp-scenarios button[aria-pressed="true"] { border-color: var(--dsw-alias-state-business-primary, #3974ed); }
.tp-scenarios button:disabled { opacity: .55; cursor: default; }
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
  transition: width var(--tp-time) var(--tp-ease), background-color 220ms ease, opacity 200ms ease;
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
.tp-command { padding: 4px 0; }
.tp-command summary { cursor: pointer; font-size: 12px; }
.tp-command pre { max-height: 100px; overflow: auto; }
.tp-activity { display: flex; gap: 12px; padding: 6px 12px; justify-content: space-between; }
.tp-activity strong { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tp-activity span { color: var(--dsw-alias-label-tertiary); white-space: nowrap; }
:is(:has(> div > .timeline-dock) > div, :has(> .timeline-dock)) > .tp-root:has(.tp-activity) .tp-activity { display: none; }
.tp-task[data-forecast] .tp-main {
  display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 3px 8px;
}
.tp-task[data-forecast] .tp-title { max-width: none; grid-column: 1; grid-row: 1; }
.tp-task[data-forecast] .tp-actions { grid-column: 3; grid-row: 1; }
.tp-task[data-forecast] .tp-tag { grid-column: 2; grid-row: 1; }
.tp-task[data-forecast] .tp-detail { grid-column: 1/-1; grid-row: 2; white-space: normal; }
.tp-task[data-forecast] .tp-bar { grid-column: 1/-1; grid-row: 3; min-width: 0; }
.tp-graph { width: 64px; height: 18px; flex: none; color: var(--dsw-alias-label-secondary, currentColor); }
.tp-root[data-highlight] .tp-task[data-ended] .tp-fill::after { display: none; }
.tp-task[data-ended="completed"] .tp-fill { background: #30a776; }
.tp-task[data-ended="killed"] .tp-fill { opacity: .5; }
.tp-task[data-hold][data-forecast] .tp-main { flex: 1; grid-template-rows: auto 1fr auto; }
@media (max-width: 650px) {
  .tp-task[data-hold][data-forecast] .tp-actions { min-height: 32px; }
}
.tp-task[data-ended] .tp-detail { font-weight: 600; }
.tp-task[data-ended][data-forecast] .tp-detail { white-space: nowrap; }
.tp-preview .tp-task[data-forecast] .tp-actions, .tp-preview .tp-task .tp-action { min-height: 0; }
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
/* Keep the bar below the text in both the preview and the live dock. */
.tp-root[data-compact="true"] .tp-task .tp-main {
  display: grid;
  grid-template-columns: fit-content(33%) auto minmax(0, 1fr) auto auto;
  grid-template-rows: auto auto;
  gap: 3px 0;
  align-content: center;
}
.tp-root[data-compact="true"] .tp-main .tp-title { grid-area: 1 / 1; max-width: none; }
.tp-root[data-compact="true"] .tp-main .tp-tag { grid-area: 1 / 2; margin-inline-start: 7px; }
.tp-root[data-compact="true"] .tp-main .tp-detail { grid-area: 1 / 3; margin-inline-start: 10px; white-space: nowrap; }
.tp-root[data-compact="true"] .tp-main .tp-graph { grid-area: 1 / 4; }
.tp-root[data-compact="true"] .tp-main .tp-actions { grid-area: 1 / 5; }
.tp-root[data-compact="true"] .tp-main .tp-bar { grid-area: 2 / 1 / 3 / -1; min-width: 0; }
.tp-boundary { position: absolute; inset-block: 0; width: 3px; transform: translateX(-50%); background: var(--dsw-specific-menu, Canvas); }
.tp-task[data-wait] .tp-fill { background: var(--dsw-alias-state-warn-primary, #c88c2a); }
.tp-task[data-wait] .tp-indeterminate {
  width: 100%; animation: none; opacity: .6; color: var(--dsw-alias-state-warn-primary, #c88c2a);
  background: repeating-linear-gradient(115deg, currentColor 0 3px, transparent 3px 9px);
}
.tp-task[data-segments]:not([data-ended], [data-wait]) .tp-fill-est {
  background: linear-gradient(90deg, var(--dsw-alias-state-business-primary, #6899ef), #81bdfa);
  opacity: 1;
}
.tp-root .tp-task[data-wait] .tp-fill::after { display: none; }
.tp-task[data-ended="failed"] .tp-fill { background: var(--dsw-alias-state-error-primary, #e06562); }
.tp-task[data-ended="failed"] .tp-detail { color: var(--dsw-alias-state-error-primary, #e06562); }
.tp-root:not([data-motion="off"]) .tp-fill.tp-phase { animation: tp-phase 280ms ease-out; }
@keyframes tp-phase { from { opacity: .35; } }
@media (max-width: 540px) {
  .tp-graph, .tp-root[data-compact="true"] .tp-tag { display: none; }
  .tp-root[data-compact="true"] .tp-action { padding-inline: 3px; }
  .tp-root[data-compact="true"] .tp-main .tp-detail { margin-inline-start: 6px; font-size: 12px; }
}
`

    const PREFERENCE_KEY = 'dsh-live-task-progress:display:v1'
    const HOLD_OPTIONS = [0, 800, 1600, 3000, 5000]
    const DEFAULT_HOLD = 1600
    // Older clients wrote null even when only the layout changed. Treat
    // that former default as instant. An explicit host choice now round-trips.
    const DELAYS = ['host', 0, 1, 3, 5, 10, 20, 30, 60]
    function readyToShow(start, now, delay) {
      // The clock can lag a newly arrived concurrent job by almost a second.
      return delay === 0 || now - start >= delay
    }
    function preferences(input) {
      return {
        delay: DELAYS.includes(input?.delay) ? input.delay : 0,
        private: input?.private === true,
        notify: input?.notify === true,
        limit: [1, 2, 3, 4, 5, 6].includes(input?.limit) ? input.limit : 4,
        motion: ['fluid', 'quick', 'off'].includes(input?.motion) ? input.motion : 'fluid',
        hold: HOLD_OPTIONS.includes(input?.hold) ? input.hold : DEFAULT_HOLD,
        compact: input?.compact === true,
        follow: input?.follow !== false,
        smart: input?.smart !== false,
        activity: input?.activity !== false,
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

    // Exercise the same task lifetime, result and exit animation as the dock,
    // without a job subscription, shell command or entry in the timing history.
    function AnimationPreview({ t, prefs }) {
      const [scenario, setScenario] = useState()
      const [result, setResult] = useState()
      useEffect(() => {
        if (!result) return
        const timer = setTimeout(() => setResult(undefined), result.hold + 1200)
        return () => clearTimeout(timer)
      }, [result])
      const samples = [
        ['task.types', 23, 100, 8],
        ['task.unit', 27, 30, 21],
        ['settings.sample', 248, 400, 28],
      ].map(([name, n, total, seconds]) => ({
        id: name, job: { id: name, kind: 'pwsh', startedAt: 30000 - seconds * 1000, status: 'running' },
        title: t(name), variant: 'measured', forecast: true, fill: n / total,
        detail: [Math.floor(n / total * 100) + '%', n + '/' + total,
          t('predict.elapsed', { time: formatClock(seconds) })].join(' · '),
      }))
      if (scenario === 'Stages') {
        const sample = { ...samples[2], job: { ...samples[2].job, startedAt: 0 } }
        const marks = { types: 0, modules: 10000, render: 40000 }
        const rec = { start: 0, marks: { types: 0, modules: 10000 }, samples: [49000, 51000, 50000].map(ms => ({ ms, marks })) }
        samples[2] = forecastView(sample, rec, advance(undefined, buildSignal('Building modules 248/400'), 28000), 28000, true, t)
      } else if (scenario === 'Wait') {
        samples[2] = forecastView(samples[2], undefined, { waiting: 'prompt' }, 30000, true, t)
      }
      const middle = samples[1]
      const rows = useTaskRows(result ? [samples[0], samples[2]] : samples,
        result ? [{ ...middle.job, status: result.status, finishedAt: 30000, exitCode: result.status === 'failed' ? 1 : 0 }] : [],
        3, prefs.hold)
      const label = t('settings.tryResult')
      const items = rows.map(row => h(TaskPill, { key: row.id, t,
        view: row.ended ? settledView(row, row.ended, t, { ...row.result,
          reason: t('failure.test', { n: 2 }) }) : { ...row, synthetic: true } }))
      return h('div', null,
        h('div', { className: 'tp-scenarios', role: 'group', 'aria-label': label },
          h('span', null, label),
          ...['Stages', 'Wait'].map(name => h('button', {
            type: 'button', key: name, 'aria-pressed': scenario === name,
            onClick: () => setScenario(scenario === name ? undefined : name),
          }, t('settings.try' + name))),
          ...['completed', 'failed', 'killed'].map(status => h('button', {
            type: 'button', key: status, disabled: !!result, onClick: () => setResult({ status, hold: prefs.hold }),
          }, t('settings.try' + status[0].toUpperCase() + status.slice(1))))),
        h(MotionList, { items, label: t('settings.preview'), prefs }))
    }

    function Settings({ t, target }) {
      const prefs = useDisplay()
      const [tab, setTab] = useState('display')
      const [show, setShow] = useState(true)
      const [cleared, setCleared] = useState(false)
      useEffect(() => {
        if (!cleared) return
        const timer = setTimeout(() => setCleared(false), 1800)
        return () => clearTimeout(timer)
      }, [cleared])
      const [saved, setSaved] = useState(true)
      const set = patch => setSaved(updateDisplay({ ...display, ...patch }))
      const word = key => t('settings.' + key)
      const row = (key, control) => h('div', { className: 'tp-setting', key },
        h('div', null, h('strong', null, word(key)), h('p', null, word(key + 'Hint'))), control)
      const [denied, setDenied] = useState(false)
      const toggle = key => row(key, h('button', {
        type: 'button', role: 'switch', className: 'tp-switch',
        'aria-label': word(key), 'aria-checked': prefs[key], onClick: async () => {
          if (key === 'notify') {
            setDenied(false)
            if (!prefs.notify) {
              try {
                const api = window.Notification
                if (!api || (api.permission !== 'granted' && await api.requestPermission() !== 'granted')) {
                  setDenied(true)
                  return
                }
              } catch { setDenied(true); return }
            }
          }
          setSaved(updateDisplay({ ...display, [key]: !prefs[key] }))
        },
      }, h('span')))
      const select = (key, options, label) => row(key, h('select', {
        'aria-label': word(key), value: String(prefs[key]),
        onChange: event => set({ [key]: options.find(value => String(value) === event.target.value) }),
      }, options.map(value => h('option', { key: String(value), value: String(value) }, label(value)))))
      const preview = h('div', { className: 'tp-task', key: 'preview', 'data-forecast': true },
        h('div', { className: 'tp-main' },
          h('span', { className: 'tp-title' }, word('sample')),
          h('div', { className: 'tp-bar' }, h('div', { className: 'tp-fill', style: { width: '62%' } })),
          h('span', { className: 'tp-detail' }, '62% · 248/400' + (prefs.smart ? ' · ' + t('predict.rate', { range: '0:16–0:22' }) : ''))))
      return h('section', { className: 'tp-settings', ref: target, tabIndex: -1, 'aria-label': word('open') },
        h('style', null, CSS),
        h('div', { className: 'tp-tabs' }, ['display', 'signals', 'animation'].map(key =>
          h('button', { key, type: 'button', 'aria-pressed': tab === key, onClick: () => setTab(key) }, word(key)))),
        h('div', { className: 'tp-preview' },
          h('div', { className: 'tp-header' }, h('strong', null, word('preview')),
            h('button', { type: 'button', onClick: () => setShow(!show) }, word(show ? 'hide' : 'show'))),
          tab === 'animation' && show ? h(AnimationPreview, { t, prefs })
            : h(MotionList, { items: show ? [preview] : [], label: word('preview'), prefs })),
        tab === 'display' ? [
          select('delay', DELAYS, n =>
            n === 'host' ? word('default') : n === 0 ? word('instant') : t('duration.seconds', { n })),
          row('limit', h('div', { className: 'tp-range' },
            h('input', { type: 'range', min: 1, max: 6, value: prefs.limit, 'aria-label': word('limit'),
              onChange: e => set({ limit: Number(e.target.value) }) }), h('output', null, prefs.limit))),
          toggle('compact'), toggle('follow'), toggle('private'), toggle('notify'),
          denied ? h('p', { key: 'denied', role: 'status' }, word('noPermission')) : null,
        ] : tab === 'signals' ? [
          select('timeline', ['auto', 'always', 'normal'], word),
          toggle('smart'), toggle('detect'), toggle('activity'), toggle('graph'), toggle('learn'),
          h('p', { key: 'stats' }, t('settings.stats', historyStats(historyData()))),
          h('button', { key: 'clear', type: 'button', onClick: () => {
            clearGeneration++
            updateDisplay(display, false)
            try {
              window.localStorage.removeItem(HISTORY_KEY)
              window.localStorage.removeItem('dsh-live-task-progress:timings:v1')
              setCleared(true)
            } catch { setSaved(false) }
          } }, word(cleared ? 'cleared' : 'clear')),
        ] : [
          select('motion', ['fluid', 'quick', 'off'], word),
          select('hold', HOLD_OPTIONS, ms => ms ? t('duration.seconds', { n: ms / 1000 }) : word('off')),
          toggle('highlight'),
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

    // A command is classified, never evaluated. Only selected target names and
    // switches participate in the opaque key. Unknown options disable learning.
    function classify(label) {
      const input = String(label ?? '').trim()
      if (!input || input.length > 1024) return
      const prefix = /^(?:cd|Set-Location)(?:\s+-Path)?\s+("[^"$\n]+"|'[^'\n]+'|[^\s;&|]+)\s*(?:&&|;|\r?\n)\s*/i.exec(input)
      const command = input.slice(prefix?.[0].length ?? 0).trim().replace(/[ \t]+/g, ' ')
      if (/[\r\n;&|<>$\x60]/.test(command)) return
      const base = command.replace(/^(?:\.\/|\.\\)/, '').replace(/^([\w-]+)\.(?:exe|cmd|bat)\b/i, '$1')
      const normalized = base.replace(/^((?:pnpm|npm|yarn|bun)\b.*?) run (?=build|test|lint|typecheck)/, '$1 ')
      const task = /^(?:pnpm|npm|yarn|bun) (?:(?:-r|--recursive|(?:--filter|--workspace|-w|-C|--dir|--prefix)[ =][\w@./-]+) )*(?:run )?([\w:-]+)/.exec(base)?.[1]
        ?? /^(?:cargo|dotnet|flutter|go|docker|mvnw?|gradlew?) ([\w:-]+)/.exec(base)?.[1]
      let kind
      if (/^(?:pnpm|npm|yarn|bun) (?:ci|install|i)\b/.test(base)) kind = 'install'
      else if (/^(?:npx |pnpm exec )?(?:tsc|eslint)\b/.test(base)) kind = 'check'
      else if (/^(?:(?:py|python3?) -m |uv run |npx |pnpm exec )?(?:pytest|vitest|jest|playwright test)\b|^node --test(?: |$)/.test(base)) kind = 'test'
      else if (/^(?:npx |pnpm exec )?(?:(?:vite|next) build|webpack|electron-builder|ninja|cmake --build)\b/.test(base)) kind = 'build'
      else if (task) {
        if (/^(?:test|check|lint|typecheck)(?::[\w-]+)?$/.test(task)) kind = task.startsWith('test') ? 'test' : 'check'
        if (/^(?:build|publish|package|assembleRelease|assembleDebug|bundleRelease|verify)(?::[\w-]+)?$/.test(task)) kind = 'build'
      }
      if (!kind) return
      const safe = normalized.split(' ').every(word =>
        /^(?:--|--(?:release|debug|noEmit|filter|workspace|recursive|dir|prefix|run|test|runInBand|build|configuration|frozen-lockfile|no-restore|parallel|prod|ci|no-cache|all|offline)|-[rvqcCwm]|[\w@./][\w@./:-]*)$/.test(word))
      const folder = prefix?.[1].replace(/^["']|["']$/g, '') ?? ''
      return { kind, signature: safe ? JSON.stringify([folder, normalized]) : undefined }
    }

    function historyKey(job) {
      return isShellName(job.kind) ? classify(job.label)?.signature : undefined
    }

    function outcome(job) {
      return job.status === 'completed' && job.exitCode != null && job.exitCode !== 0 ? 'failed' : job.status
    }

    const HISTORY_KEY = 'dsh-live-task-progress:timings:v2'
    const TTL = 30 * 86400000
    const HISTORY_LIMIT = 100
    const stageIds = ['transform', 'render', 'gzip', 'compile', 'types', 'pages', 'collect', 'package', 'tests', 'bundle', 'modules']
    async function fingerprint(directory, signature) {
      if (!directory || !signature || !window.crypto?.subtle) return
      const bytes = new TextEncoder().encode(JSON.stringify([directory, signature]))
      const hash = await window.crypto.subtle.digest('SHA-256', bytes)
      return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
    }

    function validSamples(list, now) {
      if (!Array.isArray(list)) return []
      return list.filter(s => s && Number.isFinite(s.at) && s.at <= now && now - s.at < TTL &&
        Number.isFinite(s.ms) && s.ms >= 1000 && s.ms <= 86400000).slice(-12)
    }
    function historyData(now = Date.now()) {
      const result = {}
      try {
        const data = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? '{}')
        for (const key of Object.keys(data).slice(-HISTORY_LIMIT)) {
          if (!/^[a-f0-9]{64}$/.test(key)) continue
          const samples = validSamples(data[key], now)
          if (samples.length) result[key] = samples
        }
      } catch {}
      return result
    }
    function median(values) {
      const sorted = [...values].sort((a, b) => a - b)
      const mid = Math.floor(sorted.length / 2)
      return (sorted[mid] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2
    }

    // Predict a range from completed executions. Avoid reporting a narrow
    // estimate when cold and warm builds form different populations.
    function predict(seconds) {
      if (seconds.length < 2) return
      const center = median(seconds)
      const spread = median(seconds.map(s => Math.abs(s - center)))
      if (spread > center * .35) return
      const regular = seconds.filter(s => s >= center * .5 && s <= center * 2)
      if (regular.length < Math.max(2, seconds.length * .75)) return
      const width = Math.max(1, center * (seconds.length < 3 ? .25 : .15), spread * 2)
      return { low: Math.max(1, center - width), high: center + width, center, count: regular.length }
    }

    function historyStats(data) {
      const samples = Object.values(data).flat()
      const errors = samples.filter(s => Number.isFinite(s.initial) && s.initial > 0)
        .map(s => Math.abs(s.initial * 1000 - s.ms) * 100 / s.ms)
      return { n: samples.length, forecasts: errors.length, error: errors.length ? Math.round(median(errors)) + '%' : '—' }
    }

    // Keep the default history in this mounted session only. Persistence is
    // opt-in, never falls back to a global key, and never stores command text.
    function createLedger() {
      const running = new Map()
      const memory = new Map()
      function find(job) {
        const rec = running.get(String(job.id))
        return rec?.start === job.startedAt ? rec : undefined
      }
      function sync(live, listed, scope, persist, notify) {
        const now = Date.now()
        const completed = new Map(listed.filter(job => running.has(String(job.id)) && !isLive(job)).map(job => [String(job.id), job]))
        const active = new Set(live.map(job => String(job.id)))
        let changed = false
        for (const [id, rec] of running) {
          if (active.has(id)) continue
          running.delete(id)
          const job = completed.get(id)
          if (rec.synthetic || !job || job.startedAt !== rec.start || outcome(job) !== 'completed') continue
          const ms = job.finishedAt - job.startedAt
          if (!(ms >= 1000 && ms <= 86400000)) continue
          const sample = { at: job.finishedAt, ms, marks: rec.marks, initial: rec.initial }
          const append = list => validSamples([...list.filter(s => s.at !== sample.at), sample], now)
          // Parallel jobs with the same command may have started with the
          // same history. Merge into the most recently completed sample set.
          const merged = append(memory.get(rec.key) ?? rec.samples)
          memory.delete(rec.key)
          memory.set(rec.key, merged)
          if (memory.size > HISTORY_LIMIT) memory.delete(memory.keys().next().value)
          if (!persist || !rec.digest || rec.scope !== scope) continue
          try {
            const data = historyData(now)
            const next = append(data[rec.digest] ?? [])
            delete data[rec.digest]
            data[rec.digest] = next
            window.localStorage.setItem(HISTORY_KEY, JSON.stringify(Object.fromEntries(Object.entries(data).slice(-HISTORY_LIMIT))))
          } catch {}
        }
        for (const job of live) {
          const id = String(job.id)
          const prev = find(job)
          if (prev && prev.scope === scope && prev.persist === persist) continue
          const signature = historyKey(job)
          if (!signature) continue
          const key = JSON.stringify([scope, signature])
          const samples = validSamples(memory.get(key), now)
          const rec = { start: job.startedAt, key, scope, persist, synthetic: job.synthetic, marks: {}, samples,
            initial: predict(samples.map(s => s.ms / 1000))?.center }
          running.set(id, rec)
          changed = true
          if (!persist || !scope) continue
          rec.ready = fingerprint(scope, signature).then(digest => {
            if (!digest || running.get(id) !== rec) return
            rec.digest = digest
            const stored = historyData()[digest]
            if (stored?.length) {
              rec.samples = stored
              rec.initial = predict(stored.map(s => s.ms / 1000))?.center
              notify()
            }
          }).catch(() => {})
        }
        return changed
      }
      return { sync, find, clear() { running.clear(); memory.clear() } }
    }

    // Parse phase boundaries separately from percentages. An individual step
    // finishing (for example "modules transformed") never completes a job.
    function buildSignal(output, command = '') {
      if (typeof output !== 'string' || !output) return
      const line = output.slice(-4096).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '')
        .trimEnd().split(/[\r\n]+/).at(-1).trim().slice(0, 700)
      if (/^(?:error\b|fatal\b|failed\b|completed\b|done\b|success\b|finished\b|starting server|✓\s*built in|build (?:failed|successful)|progress=end)/i.test(line)) return { reset: true }
      const count = (phase, a, b, stage) => {
        a = Number(a)
        b = Number(b)
        if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || b < 1 || a > b) return
        return { phase, percent: Math.floor(a * 100 / b), count: a + '/' + b, stage }
      }
      let m = /^\[\s*(\d+)\s*\/\s*(\d+)\]\s+(?:Building|Linking|Generating|Compiling|Running|Creating|Performing|Installing|Scanning|Copying|Executing)\b/i.exec(line)
      if (m) return count('Ninja', m[1], m[2], 'compile')
      m = /^\[\s*(\d{1,3})%\]\s+(?:Building|Linking|Built target|Generating|Compiling|Scanning)\b/i.exec(line)
      if (m && Number(m[1]) <= 100) return { phase: 'CMake', percent: Number(m[1]), stage: 'compile' }
      m = /^(?:Test Files|Tests|Test Suites):?\s+.*?(?:\((\d+)\s*\/\s*(\d+)\)|(\d+) of (\d+) total)\s*$/i.exec(line)
      if (m) return count(line.startsWith('Test Files') ? 'Vitest' : 'Tests', m[1] ?? m[3], m[2] ?? m[4], 'tests')
      m = /^(?:[○●✓✔▶]\s*)?Generating static pages.*?\((\d+)\s*\/\s*(\d+)\)/i.exec(line)
      if (m) return count('Next.js', m[1], m[2], 'pages')
      m = /^(?:<s>\s*)?\[webpack\.Progress\]\s*(\d{1,3})%/i.exec(line)
      if (m && Number(m[1]) <= 100) return { phase: 'Webpack', percent: Number(m[1]), stage: 'bundle' }
      m = /^(?:Step\s+|Testing\s+)(\d+)\s*\/\s*(\d+)(?:\s|$)/i.exec(line)
      if (m && (/\bdocker\b/i.test(command) || /^Testing/i.test(line))) return count(/^Step/i.test(line) ? 'Docker' : 'Tests', m[1], m[2])
      m = /^#\d+\s+\[(?:[\w.-]+\s+)?(\d+)\/(\d+)\]\s+(?:RUN|COPY|ADD|FROM|WORKDIR)\b/.exec(line)
      if (m && /\bdocker\b/i.test(command)) return count('Docker', m[1], m[2])
      m = /^Progress: resolved (\d+), reused (\d+), downloaded (\d+), added (\d+)/i.exec(line)
      if (m && /\bpnpm\b/.test(command)) return { phase: 'pnpm', activity: 'packages', value: m[4] }
      const parsed = terminalProgress(output, command)
      if (parsed?.phase?.toLowerCase() === 'building modules') return { ...parsed, stage: 'modules' }
      if (parsed) return parsed
      const stage = [
        [/^transforming(?:\.{3}|\s+\(\d+\))/i, 'transform'],
        [/^rendering chunks/i, 'render'],
        [/^computing gzip size/i, 'gzip'],
        [/^(?:Creating an optimized production build|Compiling\s+\S+ v\d+|> Task :.*compile|\[INFO\] Compiling \d+ source files)/i, 'compile'],
        [/^(?:Checking validity of types|Linting and checking|Running TypeScript|Starting compilation)/i, 'types'],
        [/^Collecting page data/i, 'collect'],
        [/^(?:packaging\s+platform=|building\s+target=|> Task :.*(?:package|assemble)|\[INFO\] Building jar:)/i, 'package'],
        [/^(?:RUN\s+v\d+\.|> Task :.*test\b|test session starts)/i, 'tests'],
      ].find(([re]) => re.test(line.replace(/^[•○●✓✔▶]\s*/, '')))?.[1]
      if (stage) return { stage }
    }

    // Rolling rate uses distinct advances of the same counter only. Do not
    // infer a throughput from the time before observation or a single sample.
    function advance(previous, signal, now) {
      if (signal?.reset) return { points: [] }
      if (!signal) return previous
      const id = [signal.phase, signal.stage, signal.count?.split('/')[1]].join('|')
      const n = signal.count ? parseFloat(signal.count) : signal.percent
      const total = signal.count ? parseFloat(signal.count.split('/')[1]) : 100
      const same = previous?.id === id && !(n < previous.n)
      const moved = !same || previous.n !== n
      // Repeated counters are output, not progress. After a long pause the
      // previous throughput no longer describes the work that just resumed.
      const resumed = same && moved && now - previous.progressAt > 12000
      let points = same && !resumed ? previous.points.filter(p => now - p.at <= 30000) : []
      if (Number.isFinite(n) && total > 0) {
        if (moved && (!points.length || now - points.at(-1).at >= 150)) {
          points = [...points.slice(-31), { n, at: now }]
        }
      }
      return { id, signal, at: now, n, points, total, since: same ? previous.since : now,
        progressAt: moved ? now : previous.progressAt }
    }

    function rateWindow(model, now) {
      if (!model?.signal || model.points.length < 3 || model.signal.percent >= 100) return
      const points = model.points
      const b = points.at(-1)
      // Prefer recent speed after a warm-up, but allow slow counters to supply
      // three distinct observations. Expire an estimate after two missed ticks.
      const start = points.find(p => b.at - p.at <= 6000 || p === points.at(-3))
      const cadence = (b.at - points.at(-3).at) / 2
      if (b.at - start.at < 1500 || now - model.progressAt > Math.min(12000, Math.max(4000, cadence * 2))) return
      const seconds = (model.total - model.n) * (b.at - start.at) / (b.n - start.n) / 1000
      if (!(seconds > 0 && seconds <= 86400)) return
      return { low: seconds * .8, high: seconds * 1.25, source: 'rate' }
    }

    // A segmented bar needs repeatable boundaries, not just a predictable
    // total. Do not extrapolate a different order or a repeated build loop.
    function markStage(rec, stage, elapsedMs) {
      if (!stageIds.includes(stage) || rec.ambiguous) return
      if (rec.lastStage !== stage && Object.hasOwn(rec.marks, stage)) {
        rec.ambiguous = true
        rec.marks = {}
        return
      }
      rec.lastStage = stage
      rec.marks[stage] ??= elapsedMs
    }

    function stagePlan(rec, model, now) {
      const stage = model?.signal?.stage
      if (!stage || rec?.ambiguous || !rec?.marks || !Number.isFinite(rec.start) || rec.samples.length < 3) return
      const seen = Object.keys(rec.marks)
      if (seen.at(-1) !== stage || !Number.isFinite(rec.marks[stage])) return
      const groups = new Map()
      for (const sample of rec.samples) {
        const marks = sample.marks
        if (!marks || typeof marks !== 'object') continue
        const order = Object.keys(marks)
        if (order.length < 2 || order.some(k => !stageIds.includes(k)) || seen.some((k, i) => order[i] !== k)) continue
        const times = order.map(k => marks[k])
        if (times.some(v => !Number.isFinite(v) || v < 0 || v >= sample.ms)) continue
        const durations = times.map((v, i) => ((times[i + 1] ?? sample.ms) - v) / 1000)
        if (durations.some(v => v < .5)) continue
        const key = order.join('|')
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key).push(durations)
      }
      const group = [...groups.values()].find(rows => rows.length >= Math.max(3, rec.samples.length * .75))
      if (!group) return
      const stats = group[0].map((_, i) => predict(group.map(row => row[i])))
      if (stats.some(s => !s)) return
      const index = seen.length - 1
      const elapsed = Math.max(0, now - rec.start - rec.marks[stage]) / 1000
      const speed = rateWindow(model, now)
      const progress = model.signal.percent
      const current = stats[index]
      const tail = stats.slice(index + 1)
      if (!speed && elapsed >= current.high && progress !== 100) return
      if (progress === 100 && now - model.progressAt >= 4000) return
      const left = progress === 100 ? { low: 0, high: 0 } : speed ?? {
        low: Math.max(0, current.low - elapsed), high: current.high - elapsed,
      }
      const range = tail.reduce((sum, s) => ({ low: sum.low + s.low, high: sum.high + s.high }), left)
      const total = stats.reduce((sum, s) => sum + s.center, 0)
      let offset = 0
      const ends = stats.map(s => (offset += s.center / total))
      const start = ends[index - 1] ?? 0
      const fraction = progress == null ? Math.min(.95, elapsed / current.center) : progress / 100
      const stable = group.length >= 4 && stats.every((s, i) => group.every(row => Math.abs(row[i] - s.center) <= s.center * .2))
      return { index, count: stats.length, samples: group.length, stable, cuts: ends.slice(0, -1),
        fill: Math.min(.99, start + fraction * (ends[index] - start)),
        range: range.high > 0 ? { ...range, source: 'plan' } : undefined }
    }

    function remaining(samples, elapsed, model, now) {
      const measured = rateWindow(model, now)
      if (measured) return measured
      const stage = model?.signal?.stage
      if (stage && stageIds.includes(stage)) {
        const times = samples.filter(s => Number.isFinite(s.marks?.[stage]) && s.marks[stage] < s.ms)
          .map(s => (s.ms - s.marks[stage]) / 1000)
        const estimate = predict(times)
        const spent = Math.max(0, now - model.since) / 1000
        if (estimate && spent < estimate.high) return { low: estimate.low - spent, high: estimate.high - spent, source: 'stage' }
      }
      const typical = predict(samples.map(s => s.ms / 1000))
      if (typical && elapsed < typical.high) return { low: typical.low - elapsed, high: typical.high - elapsed, source: 'history' }
    }

    function settledView(view, status, t, result) {
      const success = status === 'completed'
      const parts = [t('status.' + status)]
      const reason = status === 'failed' ? result?.reason : undefined
      if (reason) parts.push(reason)
      if (status === 'failed' && Number.isSafeInteger(result?.exitCode) && result.exitCode !== 0) {
        parts.push(t('status.exit', { code: result.exitCode }))
      }
      const ms = result?.finishedAt - view.job?.startedAt
      if (Number.isFinite(ms) && ms >= 0) parts.push(t('status.duration', { time: formatClock(ms / 1000) }))
      return { ...view, ended: status, reason, waiting: false, estimated: false, synthetic: true, canSkip: false,
        detail: parts.join(' · '), tone: status === 'failed' ? 'warn' : 'normal',
        stoppedFill: !success && view.forecast && (view.variant === 'measured' || view.cuts) ? view.fill : undefined,
        variant: success ? 'measured' : 'stopped', fill: success ? 1 : 0 }
    }

    function compareJobs(left, right) {
      return Number(left.progress === 'Queued') - Number(right.progress === 'Queued')
        || right.startedAt - left.startedAt
    }

    // Resolve endings in the same render as the job update. Otherwise MotionList
    // starts an exit before the result arrives. Seed ties in last displayed order.
    function taskRows(previous, views, listed, at, limit, hold = DEFAULT_HOLD) {
      const live = new Map(views.map(view => [view.id, view]))
      const rows = []
      for (const old of previous) {
        const current = live.get(old.id)
        if (current) {
          rows.push(current)
          live.delete(old.id)
          continue
        }
        if (old.synthetic || !hold) continue
        const job = listed.find(job => job && String(job.id) === old.id)
        if (job && job.startedAt !== old.job.startedAt) continue
        if (old.ended) {
          if (at < old.expiresAt) rows.push(old)
        } else if (job && ['completed', 'failed', 'killed'].includes(job.status)) {
          rows.push({ ...old, ended: outcome(job), expiresAt: at + hold,
            result: { finishedAt: job.finishedAt, exitCode: job.exitCode } })
        }
      }
      rows.push(...live.values())
      return rows.sort((a, b) => compareJobs(a.job, b.job)).slice(0, limit)
    }

    function useTaskRows(views, listed, limit, hold) {
      const previous = useRef([])
      const [, refresh] = useState(0)
      const rows = taskRows(previous.current, views, listed, Date.now(), limit, hold)
      React.useLayoutEffect(() => { previous.current = rows }, [rows])
      const expiresAt = Math.min(...rows.map(row => row.expiresAt ?? Infinity))
      useEffect(() => {
        if (!Number.isFinite(expiresAt)) return
        const timer = setTimeout(() => refresh(n => n + 1), Math.max(0, expiresAt - Date.now()) + 1)
        return () => clearTimeout(timer)
      }, [expiresAt])
      return rows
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

    function shortTarget(path) {
      const part = String(path ?? '').replace(/["']/g, '').split(/[\\/]/).filter(Boolean).at(-1)
      return part && /^[\p{L}\d_@][\p{L}\d_.@-]{0,45}$/u.test(part) &&
        !/(?:secret|private|password|token|credential|\.pem$|\.key$)/i.test(part) ? part : ''
    }

    function shellTitle(label, description, t) {
      const raw = String(label ?? '').trim()
      const action = (key, target) => t('task.' + key) + (shortTarget(target) ? ' · ' + shortTarget(target) : '')
      const scoped = /^(?:cd|Set-Location)(?:\s+-Path)?\s+("[^"]+"|'[^']+'|[^\s;&]+)\s*(?:&&|;|\r?\n)\s*/i.exec(raw)
      const cmd = raw.slice(scoped?.[0].length ?? 0).replace(/^(?:\.\/|\.\\)/, '')
      const steps = cmd.split(/\s*(?:&&|;|\r?\n|\|)\s*/).filter(Boolean)
      const first = steps.find(part => !/^(?:\$[\w:]+|(?:export\s+)?\w+)\s*=/.test(part)) ?? cmd
      if (steps.length > 1 && steps.length <= 4 && steps.every(step => classify(step))) {
        const titles = steps.map(step => shellTitle(step, '', t))
        return [...new Set(titles)].join(' → ')
      }
      const target = /(?:^|\s)(?:--filter|--workspace|-w|-C|--dir|--prefix)(?:\s+|=)([@\w./-]+)(?=\s|$)/.exec(first)?.[1] ?? scoped?.[1]
      const profile = classify(first)
      const desc = String(description ?? '').replace(/[（(]\s*(?:ETA|预计|估计|estimate)[^）)]*[）)]/ig, '').trim()
      const useful = desc && desc !== raw && desc !== first && desc.length <= 70 &&
        !/[;&|\r\n=$<>\x60\\]|(?:^|\s)--|https?:|(?:token|secret|password|authorization)\b/i.test(desc) &&
        !/^(?:pwsh|bash|node|npm|pnpm|git|python3?|cmd|Get-\w+)(?:\s|$)/i.test(desc)
      // Retain specific intent supplied in plain language, e.g. which
      // regression suite is being checked, over a generic test label.
      if (profile && useful && /^(?:运行|构建|验证|测试|编译|打包|安装|检查|修复|Run |Validate |Test |Build |Compile |Check |Install ).{5,}/i.test(desc)) return desc
      if (/^(?:npm|pnpm|yarn)\s+(?:run\s+)?dev\b|^(?:npx\s+)?(?:next dev|vite(?:\s+--[^ ]+)*)$/.test(first)) return action('dev', target)
      if (/^(?:(?:npm|pnpm|yarn)\s+(?:run\s+)?(?:start|serve|preview)\b|python3? -m http\.server\b)/.test(first)) return action('server', target)
      if (/^(?:(?:npm|pnpm|yarn)\s+(?:run\s+)?format\b|(?:npx )?prettier .*--write\b)/.test(first)) return action('format', target)
      if (profile) {
        if (/\btest:unit\b/.test(first)) return action('unit', target)
        if (/\btest:e2e\b|\bplaywright test\b/.test(first)) return action('e2e', target)
        let kind = profile.kind
        if (/\b(?:tsc|typecheck)\b/.test(first)) kind = 'types'
        else if (/\b(?:electron-builder|package|assembleRelease|assembleDebug|bundleRelease)\b/.test(first)) kind = 'pack'
        else if (/\bpublish\b/.test(first)) kind = 'publish'
        else if (kind === 'build' && /(?:--release|-c Release)\b/.test(first)) kind = 'release'
        const testFile = /(?:^|\s)([^\s]+(?:\.test|\.spec)\.[\w]+|test_[\w]+\.py)(?:\s|$)/.exec(first)?.[1]
        return action(kind, target || testFile || /(?:^|\s)(?:build|test):([\w-]+)/.exec(first)?.[1])
      }
      const git = /^git\s+(status|diff|clone|fetch|log)\b/.exec(first)
      if (git) return action(git[1], target)
      if (/^(?:rg|grep|Select-String|git grep)\b/i.test(first)) {
        const file = /(?:^|\s)([\w./\\-]+\.(?:[cm]?[jt]sx?|vue|json|py|go|java|rs|css|md))$/i.exec(first)
        return action('search', file?.[1])
      }
      if (/^(?:Get-ChildItem|ls|dir|find)\b/i.test(first)) return action('files', target)
      const file = /^(?:Get-Content|cat|type|head|tail)\s+(?:-LiteralPath\s+|-Path\s+)?("[^"]+"|'[^']+'|[^\s]+)/i.exec(first)
      if (file) return action('read', file[1])
      if (parseWaitSeconds(raw)) return action('wait')
      const script = /^(?:node|python3?|pwsh\s+-File)\s+([^\s]+\.(?:[mc]?js|py|ps1))\b/i.exec(first)
      if (script) return action('script', script[1])
      // Keep genuine user-facing descriptions. Raw commands are available
      // from the expanded log, never copied into the activity summary.
      if (useful) return desc
      return action('run')
    }

    function callTitle(call, t) {
      if (isShellName(call?.name)) return shellTitle(readText(call.args, 'command'), readText(call.args, 'description'), t)
      const kind = { read: 'read', write: 'write', edit: 'edit', apply_patch: 'edit',
        str_replace_editor: readText(call?.args, 'command') === 'view' ? 'read' : 'edit',
        grep: 'search', glob: 'files', web_fetch: 'web_fetch', web_search: 'web_search', job_output: 'job_output' }[call?.name]
      if (typeof kind !== 'string') return
      const file = ['read', 'write', 'edit'].includes(kind) &&
        shortTarget(readText(call.args, 'file_path') || readText(call.args, 'path'))
      return t('task.' + kind) + (file ? ' · ' + file : '')
    }

    function phaseTitle(signal, t) {
      if (signal.activity) return t('predict.' + signal.activity, { n: signal.value })
      if (signal.stage) return t('phase.' + signal.stage)
      const key = { 'Building modules': 'modules', Building: 'build', Compiling: 'compile', 'Running tests': 'tests',
        'Receiving objects': 'receive', 'Resolving deltas': 'resolve', pytest: 'tests', Tests: 'tests', Cargo: 'compile' }[signal.phase]
      if (key === 'build') return t('task.build')
      return key ? t('phase.' + key) : signal.phase
    }

    function terminalTail(text) {
      return typeof text === 'string' ? text.slice(-8192).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').trimEnd() : ''
    }

    function waitingSignal(text) {
      const last = terminalTail(text).split(/[\n\r]/).at(-1).trim().slice(-360)
      if (/(?:\[[yn]\/[yn]\]|\([yn]\/[yn]\)|\(yes\/no(?:\/\[fingerprint\])?\)|\[yes\/no\])\s*[?:：]?$|^(?:\[sudo\]\s*)?(?:password|passphrase|enter (?:password|passphrase)|请输入密码)(?: for [^:]{1,160})?[:：]$|^(?:press (?:any key|enter) to continue|请按任意键继续)[.。… ]*$/i.test(last)) return 'prompt'
      if (/\b(?:retrying in|will retry in|retry in)\s+\d+\s*(?:ms|s|seconds?|minutes?)\b|\bRetrying \(Retry\(total=\d+/i.test(last)) return 'retry'
    }

    // Only promote allow-listed labels and short codes, never raw stderr,
    // command arguments, URLs or secrets from a failed task.
    function failureCause(text, t, privacy = false) {
      const lines = terminalTail(text).split(/[\n\r]+/).slice(-80)
      let fallback
      for (const raw of lines) {
        const line = raw.trim().slice(0, 640)
        const ts = /\berror (TS\d{3,6})\b/i.exec(line)
        if (ts) {
          const where = /(?:^|[\\/\s])([\w.-]{1,60}\.[cm]?[jt]sx?)(?:\((\d{1,6}),\d+\)|:(\d{1,6}):\d+)/i.exec(line)
          return t('failure.ts', { code: ts[1] }) + (where && !privacy ? ' · ' + where[1] + ':' + (where[2] ?? where[3]) : '')
        }
        if (/\bENOSPC\b|no space left on device|磁盘空间不足/i.test(line)) return t('failure.disk')
        if (/\bEADDRINUSE\b|address already in use/i.test(line)) return t('failure.port')
        if (/^fatal: (?:authentication failed|could not read Username)|permission denied \(publickey/i.test(line)) return t('failure.git')
        if (/\b(?:EACCES|EPERM|PermissionError)\b|permission denied|access is denied/i.test(line)) return t('failure.access')
        if (/\b(?:ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT)\b|connection timed out/i.test(line)) return t('failure.timeout')
        if (/\b(?:ENOTFOUND|EAI_AGAIN)\b|could not resolve host/i.test(line)) return t('failure.dns')
        if (/\bECONNREFUSED\b|connection refused/i.test(line)) return t('failure.connect')
        if (/\b(?:MODULE_NOT_FOUND|ERR_MODULE_NOT_FOUND|ModuleNotFoundError)\b|cannot find module/i.test(line)) return t('failure.module')
        const code = /^(?:error\[(E\d{4})\]|.*?\berror (CS\d{4})\b)/i.exec(line)
        if (code) return t('failure.compiler', { code: code[1] ?? code[2] })
        const python = /^(ValueError|TypeError|KeyError|ImportError|SyntaxError|FileNotFoundError|RuntimeError|AttributeError|AssertionError):/.exec(line)
        if (python && /Traceback \(most recent call last\)/.test(text.slice(-8192))) fallback = t('failure.py', { code: python[1] })
        const count = /^(?:Tests?:?\s+|[= ]*)([1-9]\d{0,5}) failed\b|Tests run: \d+, Failures: ([1-9]\d{0,5})\b/i.exec(line)
        if (count) fallback = t('failure.test', { n: count[1] ?? count[2] })
      }
      return fallback
    }

    function forecastView(view, rec, model, now, smart, t) {
      const elapsed = Math.max(0, (now - view.job.startedAt) / 1000)
      if (view.ended || view.job.status !== 'running' || view.job.progress) return view
      if (model?.waiting && (model.waiting !== 'retry' || now - model.outputAt < 60000)) {
        const detail = [t('predict.' + model.waiting), t('predict.elapsed', { time: formatClock(elapsed) })]
        return { ...view, forecast: true, waiting: true, estimated: false, tone: 'warn', variant: 'indeterminate',
          detail: detail.join(' · ') }
      }
      const current = model?.signal && (now - model.at <= 4000 || !model.interrupted)
        ? model : undefined
      const samples = smart ? rec?.samples ?? EMPTY : EMPTY
      const signal = current?.signal
      const quiet = model?.outputAt != null && now - model.outputAt >= 60000
      const unchanged = signal?.percent != null && signal.percent < 100 && now - current.progressAt >= 12000
      const plan = smart && !quiet && !unchanged && stagePlan(rec, current, now)
      const range = smart && (plan ? plan.range : remaining(samples, elapsed, current, now))
      const typical = predict(samples.map(s => s.ms / 1000))
      if (!signal && !range && !quiet && !samples.length) return view
      const parts = []
      let next = { ...view, forecast: true }
      if (signal) {
        if (plan) parts.push(t('predict.steps', { i: plan.index + 1, n: plan.count }))
        parts.push(phaseTitle(signal, t))
        if (signal.percent != null) {
          parts.push(signal.percent + '%')
          if (signal.count) parts.push(signal.count)
          if (signal.percent === 100) parts.push(t('predict.phaseDone'))
          next = { ...next, estimated: false, variant: 'measured', tone: 'normal', fill: signal.percent / 100 }
        }
      }
      if (plan) {
        next = { ...next, fill: plan.fill, cuts: plan.cuts, basis: t('predict.basis', { n: plan.samples }) + ' · ' +
          t(plan.stable ? 'predict.stable' : 'predict.reference'),
          estimated: true, history: true, variant: 'estimated', phaseKey: 'stages' }
      } else if (signal) next.phaseKey = current.id
      if (range && !quiet && !unchanged) {
        const low = Math.max(1, Math.round(range.low)), high = Math.max(low, Math.ceil(range.high))
        const text = formatClock(low) + (high > low ? '–' + formatClock(high) : '')
        parts.push(t('predict.' + range.source, { range: text }))
        if (!plan && signal?.percent == null && typical) {
          next = { ...next, estimated: true, history: true, variant: 'estimated', tone: 'normal',
            fill: Math.min(.95, elapsed / (elapsed + Math.max(1, (range.low + range.high) / 2))) }
        }
      } else if (quiet) {
        parts.push(t('predict.quiet', { time: formatClock((now - model.outputAt) / 1000) }))
        next.tone = 'warn'
      } else if (unchanged) {
        parts.push(t('predict.unchanged', { time: formatClock((now - current.progressAt) / 1000) }))
        next.tone = 'warn'
      } else if (!plan && typical && elapsed >= typical.high) {
        parts.push(t('predict.over'))
        next.tone = 'warn'
      } else if (samples.length === 1 && !view.estimated) {
        parts.push(t('predict.last', { time: formatClock(samples[0].ms / 1000) }))
      } else if (!plan && view.estimated) {
        parts.push(view.detail)
        return { ...next, detail: parts.join(' · ') }
      }
      if (quiet || unchanged) {
        next.waiting = true
        if (next.variant === 'estimated') {
          next.estimated = false
          next.variant = 'indeterminate'
        }
      }
      if (typical && elapsed >= typical.center * 1.5 && (!range || quiet || unchanged)) {
        parts.push(t('predict.slow', { n: (elapsed / typical.center).toFixed(1) }))
      }
      parts.push(t('predict.elapsed', { time: formatClock(elapsed) }))
      return { ...next, detail: parts.join(' · ') }
    }

    function LivePill(props) {
      const { view, sessionId, useJobs, observe, detect, smart, rec, now, t } = props
      const enabled = detect && isShellName(view.job.kind) && !view.synthetic && !view.ended && !view.job.progress
      const failed = detect && isShellName(view.job.kind) && view.ended === 'failed'
      const observing = enabled || failed
      const text = useJobs(state => observing ? state.observed?.[view.id]?.text : undefined)
      const lastTail = useRef()
      React.useLayoutEffect(() => {
        if (enabled && typeof text === 'string') lastTail.current = text.slice(-8192)
        else if (!detect) lastTail.current = undefined
      }, [text, enabled, detect])
      const [model, setModel] = useState()
      useEffect(() => {
        if (!observing) return
        try { return observe(sessionId, view.job.id) } catch {}
      }, [observing, sessionId, view.job.id, observe])
      useEffect(() => {
        if (!enabled) { setModel(undefined); return }
        if (typeof text !== 'string') {
          setModel(previous => previous ?? { outputAt: Date.now(), points: [] })
          return
        }
        const at = Date.now()
        const signal = buildSignal(text, view.job.label)
        if (rec && signal?.stage && stageIds.includes(signal.stage)) {
          markStage(rec, signal.stage, Math.max(0, at - view.job.startedAt))
        }
        const waiting = waitingSignal(text)
        setModel(old => ({ ...advance(old, waiting ? { reset: true } : signal, at),
          outputAt: at, interrupted: !signal, waiting }))
      }, [enabled, text, view.job.label, view.job.startedAt, rec])
      const prompt = enabled && model?.waiting === 'prompt'
      useEffect(() => {
        if (!prompt) return
        // Ignore transient prompts that disappear as the command continues.
        const timer = setTimeout(() => props.notice('prompt', view.id), 1200)
        return () => clearTimeout(timer)
      }, [prompt, props.notice, view.id])
      const next = isShellName(view.job.kind) ? forecastView(view, rec, enabled ? model : undefined, now, smart, t) : view
      // Only this component knows the layout and fill actually shown from live output.
      const last = useRef()
      let displayed = next
      if (view.ended) displayed = settledView(last.current ?? view, view.ended, t, {
        ...view.result, reason: failed ? failureCause(text || lastTail.current, t, props.privacy) : undefined,
      })
      else if (view.job.status === 'stopping' && last.current?.forecast) {
        displayed = { ...last.current, job: view.job, detail: t('detail.stopping'), canSkip: false }
      } else if (!next.forecast && last.current?.forecast) {
        // Preserve the layout between phases, never the previous phase's percentage.
        displayed = { ...next, forecast: true }
      }
      React.useLayoutEffect(() => {
        if (!view.ended && view.job.status !== 'stopping') last.current = displayed
      }, [displayed])
      return h(TaskPill, { ...props, view: displayed })
    }

    function TaskPill(props) {
      const {
        view, expanded, armed, pendingStop, pendingSkip,
        canStop, canSkip, errorText, canPause, onPause,
        onToggle, onStop, onSkip, onDisarm, t,
      } = props
      const { job, title, fullTitle, detail, variant, fill, tone, estimated, synthetic } = view
      const [copied, setCopied] = useState()
      useEffect(() => { if (!view.ended) setCopied(undefined) }, [view.ended])
      const task = useRef(null)
      const height = useRef(0)
      const hold = !!view.ended || job.status === 'stopping'
      React.useLayoutEffect(() => {
        if (hold) return
        const node = task.current
        const measure = () => {
          if (node.offsetHeight > 0) height.current = node.offsetHeight
        }
        measure()
        if (typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(measure)
        observer.observe(node)
        return () => observer.disconnect()
      }, [hold])
      const percentValue = ['estimated', 'measured'].includes(variant) ? Math.round(fill * 1000) / 10 : undefined
      const fillClass = [
        'tp-fill',
        job.progress?.startsWith?.('Paused · ') ? 'tp-paused' : '',
        variant === 'estimated' ? 'tp-fill-est' : '',
        variant === 'indeterminate' ? 'tp-indeterminate' : '',
        tone === 'warn' ? 'tp-fill-warn' : '',
        view.phaseKey && variant === 'measured' ? 'tp-phase' : '',
      ].filter(Boolean).join(' ')
      const barProps = {
        className: 'tp-bar',
        title: view.basis,
        role: 'progressbar',
        'aria-label': [t('bar.aria', { title }), view.basis].filter(Boolean).join(' · '),
        'aria-valuemin': 0,
        'aria-valuemax': 100,
      }
      if (percentValue !== undefined) {
        barProps['aria-valuenow'] = percentValue
        barProps['aria-valuetext'] = detail
      }
      const stopLabel = armed ? t('action.confirmStop') : t('action.stop')
      return h('div', {
        ref: task,
        style: hold && height.current ? { minHeight: height.current, boxSizing: 'border-box' } : undefined,
        'data-hold': hold || undefined,
        'data-wait': view.waiting || undefined,
        'data-segments': !!view.cuts || undefined,
        'data-forecast': view.forecast || undefined,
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
          variant === 'queued' || (variant === 'stopped' && !view.forecast) ? null : h('div',
            variant === 'stopped' ? { className: 'tp-bar', 'aria-hidden': true } : barProps,
            h('div', {
              key: view.phaseKey ?? 'fill',
              className: fillClass,
              style: variant === 'indeterminate' ? undefined : { width: `${Math.round((view.stoppedFill ?? fill) * 1000) / 10}%` },
            }),
            view.cuts?.map((cut, i) => h('span', {
              key: i, 'aria-hidden': true, className: 'tp-boundary', style: { left: (100 * cut) + '%' },
            })),
          ),
          props.graph && job.kind === 'download' && !view.ended ? h(SpeedGraph, { progress: job.progress, t }) : null,
          h('span', { className: 'tp-detail', title: detail, role: view.ended ? 'status' : undefined }, detail),
          h('span', { className: 'tp-actions' },
            view.reason ? h('button', {
              type: 'button', className: 'tp-action', title: detail,
              onClick: async () => {
                try {
                  await navigator.clipboard.writeText(detail)
                  setCopied('action.copied')
                } catch { setCopied('action.copyFailed') }
              },
            }, t(copied ?? 'failure.copy')) : null,
            synthetic || props.privacy ? null : h('button', {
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
        isShellName(job.kind) ? h('details', { className: 'tp-command' },
          h('summary', null, t('settings.cmd')), h('pre', null, job.label)) : null,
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
        // The short-activity summary and the detailed task replace each
        // other in the same space. Avoid flashing two copies of one title.
        if (items.length && (row.key === 'turn' || active.has('turn'))) return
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

    // Only summarize observed operations. Never infer an overall percentage
    // or plan for a turn, and never display this strip beside a task tree.
    function actionGroup(call) {
      if (isShellName(call?.name)) {
        const cmd = String(readText(call.args, 'command') ?? '').trim()
        if (/^(?:cat|head|tail|type|Get-Content)\s/i.test(cmd)) return 'read'
        if (/^(?:rg|grep|git grep|ls|find|dir|Select-String|Get-ChildItem)\b/i.test(cmd)) return 'search'
        return
      }
      if (call?.name === 'str_replace_editor') return readText(call.args, 'command') === 'view' ? 'read' : 'edit'
      if (call?.name === 'read') return 'read'
      if (['write', 'edit', 'apply_patch'].includes(call?.name)) return 'edit'
      if (['grep', 'glob'].includes(call?.name)) return 'search'
    }

    // Only count distinct calls seen in this turn. Results can arrive before
    // React sees their start event, so baseline existing results on mount.
    function collectBurst(state, calls, results, now) {
      const recent = results.slice(-64).filter(c => c?.kind === 'tool-result' && c.callId != null)
      const ids = recent.map(c => String(c.callId))
      const added = state.results ? recent.filter((_, i) => !state.results.has(ids[i])) : []
      state.results = new Set(ids)
      state.seen ??= new Set()
      for (const call of [...added, ...calls]) {
        if (call?.callId == null || state.seen.has(String(call.callId))) continue
        state.seen.add(String(call.callId))
        if (state.seen.size > 512) state.seen.delete(state.seen.values().next().value)
        // DSH 0.4.1 wraps native operations in run_code. Only its
        // children describe what happened, not the enclosing program.
        if (call.name === 'run_code') continue
        const group = actionGroup(call)
        if (!group || now - state.last > 12000) state.counts = undefined
        if (!group) { state.latest = undefined; continue }
        state.counts ??= { read: 0, search: 0, edit: 0 }
        state.counts[group]++
        state.last = now
        state.latest = { callId: call.callId, name: call.name, args: call.args }
      }
      return state.counts
    }

    // A brief foreground read should not replace the summary for a single
    // frame and then collapse. Background jobs keep their own controls.
    function summarizeForeground(jobs, turn, now) {
      const job = jobs[0]
      return jobs.length === 1 && job.synthetic && !!turn?.active && turn.grouped &&
        job.id === 'pending:' + turn.id && now - job.startedAt < 10000
    }

    function useActivity(running, activity, t) {
      const { runningCalls: calls, nodes } = activity
      const latest = calls.filter(c => c?.phase === 'start' && c.name !== 'run_code').at(-1)
      const label = latest && callTitle(latest, t)
      const burst = useRef({})
      const [turn, setTurn] = useState()
      React.useLayoutEffect(() => {
        if (!running) {
          burst.current = {}
          setTurn(undefined)
          return
        }
        const at = Date.now()
        const counts = collectBurst(burst.current, calls, nodes, at)
        const summary = counts && Object.values(counts).reduce((sum, n) => sum + n, 0) > 1
          ? Object.keys(counts).filter(k => counts[k]).map(k => t('predict.' + k, { n: counts[k] })).join(' · ') : ''
        const action = label || (counts && callTitle(burst.current.latest, t))
        const id = latest?.callId ?? burst.current.latest?.callId
        setTurn(prev => {
          const start = prev?.start ?? at
          if (!action) return prev ?? { start }
          if (prev?.id === id && prev?.label === action && prev?.summary === summary) return prev
          return { start, label: action, id, summary, last: at, grouped: !!counts }
        })
      }, [running, latest?.callId, label, calls, nodes, t])
      return running && turn ? { ...turn, active: !!label } : undefined
    }

    let clearGeneration = 0
    function useLedger(live, listed, scope, prefs) {
      const [ledger] = useState(createLedger)
      const [, refresh] = useState(0)
      const generation = clearGeneration
      useEffect(() => {
        ledger.clear()
        return () => ledger.clear()
      }, [ledger, generation, prefs.smart, prefs.learn, scope])
      useEffect(() => {
        if (!prefs.smart) return
        const notify = () => refresh(n => n + 1)
        if (ledger.sync(live, listed, scope, prefs.learn, notify)) notify()
      }, [ledger, generation, live, listed, scope, prefs.smart, prefs.learn])
      return ledger
    }

    function TaskProgressDock(props) {
      // Never animate the previous conversation into the next session.
      return h(SessionDock, { ...props, key: String(props.sessionId) })
    }

    function activeChildren(catalog, summaries, sessionId) {
      if (!Array.isArray(catalog)) return 0
      const ids = new Set()
      for (const entry of catalog) {
        if (!entry?.id || entry.id === sessionId || entry.mode === 'external') continue
        if (summaries?.[entry.id]?.running === true) ids.add(entry.id)
      }
      return ids.size
    }

    // Build the public strip from fixed labels and numbers. Matching secrets
    // in arbitrary command lines is unreliable, so omit raw fields entirely.
    function privateView(view, now, t) {
      const job = view.job
      const download = job.kind === 'download'
      const kind = isShellName(job.kind) && classify(job.label)?.kind
      const title = download ? t('kind.download', { name: '' }).trim() : t('task.' + (kind || 'run'))
      const elapsed = t('predict.elapsed', { time: formatClock((now - job.startedAt) / 1000) })
      const status = job.status === 'stopping' ? t('detail.stopping') : view.variant === 'queued' ? t('detail.queued')
        : download && job.progress?.startsWith?.('Paused · ') ? t('detail.paused') : undefined
      const percent = download && view.variant === 'measured' ? Math.round(view.fill * 100) + '%' : undefined
      return { ...view, title, fullTitle: title, detail: [status, percent, elapsed].filter(Boolean).join(' · ') }
    }

    function parallelCalls(calls) {
      return new Set(calls.filter(c => c?.name === 'subagent' && c.phase === 'start' && c.callId != null)
        .map(c => String(c.callId))).size
    }

    function terminalNotices(previous, listed) {
      const notices = []
      for (const job of listed) {
        if (!job || isLive(job) || !previous.has(String(job.id)) || previous.get(String(job.id)) !== job.startedAt) continue
        const status = outcome(job)
        if (status === 'failed' || (status === 'completed' && job.finishedAt - job.startedAt >= 30000)) notices.push({ kind: status, id: String(job.id) })
      }
      return notices
    }

    function useNotices(enabled, listed, t) {
      const translate = useRef(t)
      React.useLayoutEffect(() => { translate.current = t }, [t])
      const previous = useRef(new Map())
      const batch = useRef(new Map())
      const timer = useRef()
      const push = React.useCallback((kind, id) => {
        if (!enabled || window.Notification?.permission !== 'granted' || document.hasFocus()) return
        batch.current.set(id, kind)
        if (timer.current != null) return
        timer.current = setTimeout(() => {
          timer.current = undefined
          const events = [...batch.current.values()]
          batch.current.clear()
          if (document.hasFocus() || !events.length) return
          const t = translate.current
          const body = [...new Set(events)].map(key =>
            t('notice.' + key, { n: events.filter(e => e === key).length })).join(' · ')
          try { new window.Notification(t('notice.title'), { body, silent: true }) } catch {}
        }, 650)
      }, [enabled])
      useEffect(() => {
        if (!enabled) return
        const events = terminalNotices(previous.current, listed)
        for (const event of events) push(event.kind, event.id)
        previous.current = new Map(listed.filter(isLive).map(job => [String(job.id), job.startedAt]))
      }, [listed, enabled, push])
      useEffect(() => () => {
        clearTimeout(timer.current)
        timer.current = undefined
        batch.current.clear()
        previous.current.clear()
      }, [enabled])
      return push
    }

    function SessionDock(props) {
      const {
        sessionId, useJobs, useChat, useAppearAfterMs,
        useSessionAccess, t, watchRows, observe, kill, steer, controlDownload,
      } = props
      const prefs = useDisplay()
      const configuredDelay = useAppearAfterMs(normalizeAppear)
      const appearAfterMs = prefs.delay === 'host' ? configuredDelay : prefs.delay * 1000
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
      const session = props.useSession ?? (() => false)
      const running = session(state => state?.running === true)
      const workspaces = props.useWorkspaces ?? (() => undefined)
      const scope = workspaces(state => state?.projectionsBySession?.[sessionId]?.values?.workingDirectory
        ?? state?.byId?.[sessionId]?.projectionValues?.workingDirectory ?? state?.byId?.[sessionId]?.cwd)
      const catalogCount = workspaces(state => prefs.activity ? activeChildren(
        state?.projectionsBySession?.[sessionId]?.values?.subagentCatalog, state?.byId, sessionId) : 0)
      // Do not add the two counts. Both sources can describe the same child.
      const agentCount = prefs.activity ? Math.max(catalogCount ?? 0, parallelCalls(activity.runningCalls)) : 0
      const turn = useActivity(prefs.activity && (running || agentCount > 1), activity, t)
      const listedJobs = rows ?? EMPTY
      const notice = useNotices(prefs.notify, listedJobs, t)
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

      const ledger = useLedger(liveJobs, listedJobs, typeof scope === 'string' ? scope : undefined, prefs)
      const ticking = !!turn?.label || agentCount > 1 || liveJobs.length > 0
      useEffect(() => {
        if (!ticking) return undefined
        setNow(Date.now())
        const timer = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(timer)
      }, [ticking])

      useEffect(() => {
        if (armedId === null) return undefined
        const timer = setTimeout(() => setArmedId(null), 4000)
        return () => clearTimeout(timer)
      }, [armedId])

      const visibleJobs = useMemo(() => {
        const list = liveJobs.filter(job => readyToShow(job.startedAt, now, appearAfterMs))
        list.sort(compareJobs)
        return list
      }, [liveJobs, now, appearAfterMs])

      const merged = summarizeForeground(visibleJobs, turn, now)
      const shownJobs = merged ? EMPTY : visibleJobs.slice(0, prefs.limit)
      const shownKey = JSON.stringify(shownJobs.map(job => [job.id, job.kind, job.label, job.description]))
      const lookup = useMemo(() => buildLookup(shownJobs, activity.runningCalls, activity.nodes), [shownKey, activity])

      const views = shownJobs.map(job => {
        const info = lookup.get(String(job.id))
        const view = buildView(job, info, now, t)
        if (isShellName(job.kind)) {
          view.title = shellTitle(job.label, info?.description, t)
          view.fullTitle = view.title
        }
        return view
      })
      const displayViews = useTaskRows(views, listedJobs, prefs.limit, prefs.hold)
      const expandedView = !prefs.private && displayViews.find(view => !view.ended && view.id === expandedId)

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

      const items = displayViews.map((row) => {
        // Sanitize held results too, even if the setting changed mid-hold.
        const view = prefs.private ? privateView(row, now, t) : row
        const id = view.id
        const pendingHere = pending !== null && pending.id === id
        return h(LivePill, {
          sessionId, useJobs, observe, detect: prefs.detect, graph: prefs.graph,
          rec: ledger.find(view.job), smart: prefs.smart, now, privacy: prefs.private, notice,
          key: 'job-' + id + ':' + view.job.startedAt,
          view,
          expanded: expandedId === id,
          armed: armedId === id,
          pendingStop: pendingHere && pending.kind === 'stop',
          pendingSkip: pendingHere && pending.kind !== 'stop',
          canPause: !view.ended && canCommand && view.job.kind === 'download' && view.job.status === 'running'
            && /^(Paused · |\d)/.test(view.job.progress),
          onPause: () => { void handlePause(view.job) },
          canStop: !view.ended && view.job.status === 'running' && canKill && !view.synthetic,
          canSkip: !view.ended && view.canSkip && canPrompt && view.job.status === 'running',
          errorText: error !== null && error.id === id ? (prefs.private ? t('notice.hidden') : error.text) : undefined,
          onToggle: () => handleToggle(view.job),
          onStop: () => { void handleStop(view.job) },
          onSkip: () => { void handleSkip(view.job) },
          onDisarm: () => setArmedId(current => (current === id ? null : current)),
          t,
        })
      })
      const parallel = agentCount > 1 && turn && readyToShow(turn.start, now, appearAfterMs) ? t('predict.children', { n: agentCount }) : undefined
      const recent = turn?.label && readyToShow(turn.start, now, appearAfterMs) && (turn.active || now - turn.last <= 12000)
      if (!items.length && (parallel || recent)) {
        const label = recent && (prefs.private ? t('task.run') : turn.label)
        const action = label && (turn.active ? label : t('predict.recent', { action: label }))
        const text = [parallel, recent && turn.summary, action].filter(Boolean).join(' · ')
        items.push(h('div', { key: 'turn', className: 'tp-activity' },
          h('strong', { title: text }, text),
          recent ? h('span', null, t('predict.activity', { time: formatClock((now - turn.start) / 1000) })) : null))
      }
      const hidden = merged ? 0 : visibleJobs.length - displayViews.filter(view => !view.ended).length
      if (hidden > 0) {
        items.push(h('div', { key: 'tp-more', className: 'tp-more' }, t('tag.more', { n: hidden })))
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
      // Switching privacy must discard outgoing rows and open log panels immediately.
      return h(MotionList, { key: String(prefs.private), items, prefs, label: t('strip.aria') })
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
            ...(ctx.sessions?.list?.getSnapshot ? { workspaces: ctx.sessions.list } : {}),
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
        activeChildren, parallelCalls, privateView, terminalNotices, readyToShow, collectBurst, summarizeForeground, waitingSignal, failureCause, markStage, stagePlan,
        terminalProgress, historyKey, predict, settledView, outcome, historyStats, historyData,
        classify, buildSignal, advance, rateWindow, remaining, forecastView, shellTitle, callTitle, createLedger, fingerprint,
        preferences,
        reconcileRows, taskRows,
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
