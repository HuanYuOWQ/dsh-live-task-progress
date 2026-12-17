/**
 * Per-download transport selection. Environment proxies are already installed
 * globally by the DSH launcher; this adds an explicit plugin override and an
 * opt-in Windows system-proxy fallback. No credential is logged.
 *
 * Custom proxies use undici's ProxyAgent together with undici's fetch. Node's
 * built-in fetch in the DSH runtime rejects a dispatcher built by a different
 * undici major (the runtime embeds undici 7 while dsh-http-proxy builds with
 * undici 8), so the matching fetch/agent pair is required here.
 */
import { execFile } from 'node:child_process'

const ENV_PROXY_NAMES = [
  'http_proxy', 'https_proxy', 'all_proxy',
  'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY',
]

/** Whether the DSH launcher had an environment proxy to install globally. */
export function hasEnvironmentProxy(env = process.env) {
  return ENV_PROXY_NAMES.some(name => typeof env[name] === 'string' && env[name].trim() !== '')
}

/** Normalize a user-supplied HTTP(S) proxy URL; returns undefined when unusable. */
export function normalizeProxyUrl(value) {
  if (typeof value !== 'string') return undefined
  let text = value.trim()
  if (text === '') return undefined
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = `http://${text}`
  try {
    const url = new URL(text)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined
    return url.href
  } catch {
    return undefined
  }
}

/** Parse the `ProxyServer` registry string (`host:port` or `http=...;https=...`). */
export function parseWindowsProxyServer(value) {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  if (text === '') return undefined
  const entries = {}
  if (text.includes('=')) {
    for (const part of text.split(';')) {
      const index = part.indexOf('=')
      if (index <= 0) continue
      entries[part.slice(0, index).trim().toLowerCase()] = part.slice(index + 1).trim()
    }
  } else {
    entries.http = text
  }
  const http = normalizeProxyUrl(entries.http)
  const https = normalizeProxyUrl(entries.https) ?? http
  const httpFallback = http ?? https
  if (httpFallback === undefined) return undefined
  return { http: httpFallback, https }
}

/** Parse `reg query` output for ProxyEnable and ProxyServer. */
export function parseWindowsProxyRegistry(output) {
  if (typeof output !== 'string') return undefined
  const read = (name) => {
    const match = new RegExp(`^\\s*${name}\\s+REG_\\w+\\s+(.*?)\\s*$`, 'm').exec(output)
    return match === null ? undefined : match[1].trim()
  }
  const enabledText = read('ProxyEnable')
  if (enabledText === undefined || Number(enabledText) === 0) return undefined
  const servers = parseWindowsProxyServer(read('ProxyServer'))
  return servers
}

/**
 * Match the loopback hosts the DSH proxy policy always keeps direct. This
 * deliberately does no DNS lookup: only literal loopback names are bypassed.
 */
export function isLoopbackHostname(hostname) {
  if (typeof hostname !== 'string') return false
  let host = hostname.trim().toLowerCase()
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1)
  if (host === 'localhost' || host.endsWith('.localhost')) return true
  if (host === '::1' || host === '0:0:0:0:0:0:0:1') return true
  if (host === '0.0.0.0') return true
  if (host.startsWith('127.')) return true
  if (host.startsWith('::ffff:')) {
    const mapped = host.slice('::ffff:'.length)
    if (mapped.startsWith('127.') || mapped === '7f00:1') return true
  }
  return false
}

async function readWindowsSystemProxy() {
  if (process.platform !== 'win32') return undefined
  const output = await new Promise((resolve) => {
    try {
      execFile(
        'reg.exe',
        ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'],
        { windowsHide: true, timeout: 3000, maxBuffer: 64 * 1024 },
        (error, stdout) => resolve(error ? '' : String(stdout)),
      )
    } catch {
      resolve('')
    }
  })
  return parseWindowsProxyRegistry(output)
}

/**
 * Build a matching fetch + dispatcher pair. undici's ProxyAgent tunnels every
 * request through the proxy (CONNECT for HTTPS, and the same tested path for
 * HTTP), and the companion fetch accepts that dispatcher across versions.
 */
async function createProxyTransport(proxyUrl) {
  const { ProxyAgent, fetch: undiciFetch } = await import('undici')
  const dispatcher = new ProxyAgent(proxyUrl)
  return {
    dispatcher,
    fetch: undiciFetch,
    close: async () => {
      try {
        await dispatcher.close?.()
      } catch {}
    },
  }
}

/**
 * Resolve the transport for one download. Returns `undefined` to keep the
 * process-wide fetch dispatcher (no extra proxy known, or a loopback target),
 * or `{ dispatcher, fetch, close }`. The caller closes the transport when the
 * download settles.
 * @param {object} options
 * @param {string} [options.proxy] explicit HTTP(S) proxy URL from plugin config
 * @param {boolean} [options.useSystemProxy] allow the Windows system proxy when no env proxy exists
 * @param {string} [options.url] target URL, used to choose the system-proxy scheme and skip loopback
 * @param {(message: string) => void} [options.log]
 */
export async function resolveDownloadTransport(options) {
  const { proxy = '', useSystemProxy = true, url, log } = options
  const explicit = proxy.trim() !== '' ? normalizeProxyUrl(proxy) : undefined
  if (proxy.trim() !== '' && explicit === undefined) {
    throw new Error('proxy configuration is invalid: expected an http:// or https:// proxy URL')
  }
  let target
  if (url !== undefined && url !== null) {
    try {
      target = url instanceof URL ? url : new URL(String(url))
    } catch {
      target = undefined
    }
  }
  if (target !== undefined && isLoopbackHostname(target.hostname)) return undefined
  if (explicit !== undefined) {
    const transport = await createProxyTransport(explicit)
    log?.('Using the proxy configured for this plugin\n')
    return transport
  }
  if (hasEnvironmentProxy()) {
    // The DSH launcher already installed this policy as Node's global dispatcher.
    return undefined
  }
  if (!useSystemProxy) return undefined
  const system = await readWindowsSystemProxy()
  if (system === undefined) return undefined
  const proxyUrl = target?.protocol === 'https:' ? system.https : system.http
  if (proxyUrl === undefined) return undefined
  const transport = await createProxyTransport(proxyUrl)
  log?.('Using the Windows system proxy (HTTP/HTTPS only)\n')
  return transport
}
