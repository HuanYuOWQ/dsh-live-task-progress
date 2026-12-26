import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// -2 clears, -1 is indeterminate. Never average percentages of unequal files.
export function taskbarSample(transfers) {
  const files = [...transfers.values()].filter(file => file.started)
  if (!files.length) return '-2 0'
  if (files.some(file => !(file.total > 0))) return '-1 0'
  const bytes = files.reduce((sum, file) => sum + file.bytes, 0)
  const total = files.reduce((sum, file) => sum + file.total, 0)
  return Math.min(99, Math.floor(bytes * 100 / total)) + ' ' + Number(files.every(file => file.control.paused))
}

export function desktopProgress(ctx, transfers) {
  if (process.platform !== 'win32' || !process.env.SystemRoot ||
      !/[\\/]dsh-desktop-host[\\/]lib[\\/]index\.js$/i.test(process.argv[1] ?? '') ||
      !/[\\/]DeepSeek Harness\.exe$/i.test(process.execPath)) return
  let helper, disabled = false, previous
  ctx.effect(() => () => {
    disabled = true
    helper?.stdin.end()
  }, 'task-progress: desktop progress')
  return () => {
    if (disabled) return
    try {
      const sample = taskbarSample(transfers)
      if (sample === previous || (!helper && sample === '-2 0')) return
      if (!helper) {
        const modern = process.env.ProgramFiles && join(process.env.ProgramFiles, 'PowerShell', '7', 'pwsh.exe')
        const executable = modern && existsSync(modern) ? modern :
          join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
        helper = spawn(executable, ['-NoProfile', '-NonInteractive', '-File',
          fileURLToPath(new URL('./taskbar.ps1', import.meta.url)), String(process.ppid)], {
          windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'],
          env: { ProgramFiles: process.env.ProgramFiles, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP,
            PATH: join(process.env.SystemRoot, 'System32') },
        })
        const disable = () => { disabled = true }
        helper.once('error', disable)
        helper.once('exit', disable)
        helper.stdin.on('error', disable)
      }
      helper.stdin.write(sample + '\n')
      previous = sample
    } catch { disabled = true }
  }
}
