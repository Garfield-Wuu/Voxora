import http from 'node:http'
import { readFileSync } from 'node:fs'
import { WebSocketServer } from 'ws'
import { transcriber } from './asr.mjs'
const host = '127.0.0.1'
const port = Number(process.env.VOXORA_PORT || 4181)
const address = host + ':' + port
const url = 'http://' + address
const server = http.createServer((req, res) => {
  if (req.headers.host !== address || req.method !== 'GET' || req.url !== '/') {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'microphone=(self)',
  })
  res.end(readFileSync(new URL('../../dist/local.html', import.meta.url)))
})
const wss = new WebSocketServer({ noServer: true, maxPayload: 65536 })
server.on('upgrade', (req, socket, head) => {
  if (
    req.headers.host !== address ||
    req.headers.origin !== url ||
    req.url !== '/listen'
  ) {
    socket.destroy()
    return
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws))
})
wss.on('connection', (ws) => {
  let accept,
    finished = false
  ws.on('error', () => ws.terminate())
  ws.on('message', (data, binary) => {
    if (finished) return
    if (!accept) {
      const rate = Number(data.toString())
      if (binary || !Number.isInteger(rate) || rate < 8000 || rate > 192000)
        return ws.close(1003)
      accept = transcriber(rate, (msg) => ws.send(JSON.stringify(msg)))
      return
    }
    if (!binary) {
      finished = true
      accept()
      ws.close()
      return
    }
    if (!data.length || data.length % 4) return ws.close(1003)
    const samples = new Float32Array(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    )
    if (!samples.every(Number.isFinite)) return ws.close(1003)
    accept(samples)
  })
})
server.listen(port, host, () => console.log('Voxora ' + url))
