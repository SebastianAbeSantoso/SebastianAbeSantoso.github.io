// Optional local diagnostics. No counter is accessible from the public page.
import { createServer } from 'node:http'
import { execFile } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { readFile, realpath } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, extname, sep } from 'node:path'
import { busiestEngine } from './gpu-counter.mjs'

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)))
const endpoint = '/gpu/' + randomBytes(18).toString('hex')
const host = '127.0.0.1'
const windows = process.platform === 'win32'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.bin': 'application/octet-stream',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
}
const files = new Set([
  'index.html',
  'boat/index.html',
  'tech/index.html',
  'tech/player.js',
  'tech/style.css',
  'desk.js',
  'desk.css',
  'src/desk/runner.webp',
  'work.html',
  'app.js',
  'list.js',
  'styles.css',
  'src/console/controls.css',
  'src/laptop/browser.css',
  'folio.css',
  'vendor/three/three.r170.min.js',
])
const allowed =
  /^(?:art|fonts|assets\/(?:images|gallery))\/[\w.-]+\.(?:webp|png|jpe?g|woff2|bin|json)$/
const clients = new Set()
let reader
function sample() {
  if (!clients.size || reader) return
  // Refresh the counter names each time, including newly launched GPU processes.
  reader = execFile(
    join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'typeperf.exe'),
    [
      '\\GPU Engine(*)\\Utilization Percentage',
      '-f',
      'TSV',
      '-si',
      '1',
      '-sc',
      '1',
    ],
    { windowsHide: true, timeout: 6500, maxBuffer: 12 * 1024 * 1024 },
    (err, out) => {
      reader = null
      const percent = err ? null : busiestEngine(out)
      for (const client of clients)
        client.write('data: ' + (percent ?? 'n/a') + '\n\n')
      if (clients.size) setTimeout(sample, percent === null ? 4000 : 180)
    },
  )
}
const server = createServer(async (req, res) => {
  const origin = 'http://' + host + ':' + server.address().port
  const reject = (code) => {
    res.writeHead(code)
    res.end()
  }
  if (
    req.method !== 'GET' ||
    req.headers.host !== origin.slice(7) ||
    (req.headers.origin && req.headers.origin !== origin)
  )
    return reject(403)
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (windows && req.url === endpoint) {
    if (
      req.headers['sec-fetch-site'] &&
      req.headers['sec-fetch-site'] !== 'same-origin'
    )
      return reject(403)
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.write(': monitoring\n\n')
    clients.add(res)
    res.on('close', () => {
      clients.delete(res)
      if (!clients.size) reader?.kill()
    })
    sample()
    return
  }
  const route = req.url.split('?')[0]
  if (route === '/boat' || route === '/tech') {
    res.writeHead(308, { Location: route + '/' })
    return res.end()
  }
  const f =
    route === '/boat/' || route === '/tech/'
      ? route.slice(1) + 'index.html'
      : route.slice(1) || 'index.html'
  if (!files.has(f) && !allowed.test(f)) return reject(404)
  try {
    const path = await realpath(join(root, f))
    if (!path.startsWith(root + sep)) return reject(404)
    let data = await readFile(path)
    if (windows && f === 'boat/index.html')
      data = data
        .toString()
        .replace(
          '</head>',
          '<meta name="lake-monitor" content="' + endpoint + '"></head>',
        )
    res.setHeader('Content-Type', types[extname(f)])
    res.end(data)
  } catch {
    reject(404)
  }
})
server.listen(0, host, () => {
  console.log('Open http://' + host + ':' + server.address().port + '/')
  console.log(
    'Open /boat/ and press P for lake performance. Shift+P toggles the frame cap. Ctrl+C stops the preview.',
  )
  if (windows)
    console.log(
      'System GPU reads the busiest engine across all Windows apps while the overlay is visible.',
    )
  else
    console.log(
      'System GPU requires Windows. WebGL timers depend on your browser and driver.',
    )
})
