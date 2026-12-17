import http from 'node:http'
import net from 'node:net'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { resolveDownloadTransport } from '../lib/proxy.js'
import { downloadFile } from '../lib/downloader.js'

const results = []
function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition) })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

const here = path.dirname(fileURLToPath(import.meta.url))
const work = path.join(here, 'test-run')
await mkdir(work, { recursive: true })
const size = 256 * 1024
const payload = Buffer.allocUnsafe(size)
for (let i = 0; i < size; i++) payload[i] = (i * 17 + 5) & 0xff

const target = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Length': payload.length, 'Content-Type': 'application/octet-stream' })
  res.end(payload)
})
await new Promise(resolve => target.listen(0, '127.0.0.1', resolve))
const targetPort = target.address().port

let tunnels = 0
const proxy = http.createServer((req, res) => {
  res.writeHead(502, { 'Content-Type': 'text/plain' })
  res.end('this test proxy expects CONNECT')
})
proxy.on('connect', (req, clientSocket, head) => {
  tunnels += 1
  const upstream = net.connect(targetPort, '127.0.0.1', () => {
    clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n')
    if (head.length > 0) upstream.write(head)
    upstream.pipe(clientSocket)
    clientSocket.pipe(upstream)
  })
  upstream.on('error', () => clientSocket.destroy())
  clientSocket.on('error', () => upstream.destroy())
})
await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve))
const proxyPort = proxy.address().port
const proxyUrl = `http://127.0.0.1:${proxyPort}`

try {
  let invalid
  try {
    await resolveDownloadTransport({ proxy: 'socks5://127.0.0.1:1080', useSystemProxy: false, url: 'http://example.invalid/x' })
  } catch (error) {
    invalid = error
  }
  check('proxy transport rejects SOCKS configs', invalid instanceof Error && /proxy configuration is invalid/.test(invalid.message))

  const bypass = await resolveDownloadTransport({ proxy: proxyUrl, useSystemProxy: false, url: `http://127.0.0.1:${targetPort}/bypass` })
  check('loopback targets bypass an explicit proxy', bypass === undefined)

  const transport = await resolveDownloadTransport({ proxy: proxyUrl, useSystemProxy: false, url: 'http://example.invalid/file.bin' })
  check('explicit proxy returns a fetch + dispatcher pair', transport !== undefined && typeof transport.fetch === 'function' && transport.dispatcher !== undefined)

  if (transport !== undefined) {
    const before = tunnels
    const suffix = `${Date.now()}-${process.pid}`
    const result = await downloadFile({
      url: 'http://example.invalid/file.bin',
      partPath: path.join(work, `proxy-part-${suffix}.bin`),
      finalPath: path.join(work, `proxy-file-${suffix}.bin`),
      connections: 1,
      connectTimeoutMs: 5000,
      stallAfterMs: 5000,
      dispatcher: transport.dispatcher,
      fetchImpl: transport.fetch,
    })
    const finalBytes = await readFile(result.path)
    check('download through the explicit proxy uses a tunnel', tunnels > before, `tunnels=${tunnels}`)
    check('download through the proxy writes the exact bytes', result.bytes === size && finalBytes.equals(payload), `bytes=${result.bytes}`)
    await transport.close()
  }
} finally {
  target.close()
  target.closeAllConnections?.()
  proxy.close()
  proxy.closeAllConnections?.()
}

const failed = results.filter(value => !value.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exitCode = failed.length === 0 ? 0 : 1
