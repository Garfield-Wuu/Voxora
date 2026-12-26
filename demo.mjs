import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const demo = readFileSync(new URL('./dist/playground.html', import.meta.url))
createServer((req, res) => {
  if (req.url !== '/') return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(demo)
}).listen(4180, '127.0.0.1', () => console.log('http://127.0.0.1:4180'))
