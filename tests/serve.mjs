// A tiny static server for site/. Run: npm start
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('../site', import.meta.url))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }

export function serve(port = 0) {
  const server = http.createServer(async (req, res) => {
    const path = decodeURIComponent(req.url.split('?')[0]), file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path))
    if (!file.startsWith(ROOT + sep)) return res.writeHead(403).end()
    try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body) } catch { res.writeHead(404).end('Not found') }
  })
  return new Promise((ok) => server.listen(port, 'localhost', () => ok({ url: `http://localhost:${server.address().port}/`, close: () => server.close() })))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('Open', (await serve(+(process.argv[2] ?? 8080))).url)
