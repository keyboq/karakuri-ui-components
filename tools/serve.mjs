// Read-only local gallery server, also used by the host integration tests.
import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { extname, join, sep } from 'node:path'

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)))
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2',
  '.png': 'image/png', '.webp': 'image/webp'
}

export async function start(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1')
      if (!['GET','HEAD'].includes(req.method)) {
        res.writeHead(405, { Allow: 'GET, HEAD' }).end()
        return
      }
      const name = url.pathname.slice(1) || 'index.html'
      if (!/^(?:index\.html|LICENSE|karakuri\.js|(?:assets|gallery|examples)\/[a-zA-Z0-9_-]+\.(?:html|webp|png|js|woff2|css|txt))$/.test(name)) {
        res.writeHead(404).end()
        return
      }
      const file = await realpath(join(root, name))
      if (!file.startsWith(root + sep)) throw Error('Invalid path')
      const data = await readFile(file)
      res.writeHead(200, {
        'Content-Type': mime[extname(file)] || 'text/plain; charset=utf-8',
        'Content-Length': data.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolve)
  })
  return { server, url: 'http://127.0.0.1:' + server.address().port + '/' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await start(Number(process.argv[2] || 0))
  console.log('Karakuri UI   ' + url)
}
