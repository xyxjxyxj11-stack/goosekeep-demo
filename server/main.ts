import { createServer, IncomingMessage, ServerResponse } from 'node:http'
import { spawn } from 'node:child_process'
import { randomBytes, randomInt, createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { networkInterfaces } from 'node:os'
import { readFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { emptyRealm, execute, register } from '../src/core/game'
import { Realm, Cmd } from '../src/core/model'
import { lobby } from './lobby'
import { updates } from './live'
import qrcode from 'qrcode-generator'
import { gzipSync } from 'node:zlib'

export function school(mount = '', folder = '') {
  const live = updates()

  const flags = process.argv.slice(2)
  const lan = !mount && flags.includes('--lan')
  const root = __dirname
  const data = resolve(folder || process.env.GOOSE_DATA || join(root, '..', '.local'))
  mkdirSync(data, { recursive: true })
  const db = new DatabaseSync(join(data, 'goosekeep.sqlite'))
  db.exec(
    'PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS realm (slot INTEGER PRIMARY KEY, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, player TEXT NOT NULL);',
  )
  const load = db.prepare('SELECT payload FROM realm WHERE slot=1')
  const save = db.prepare('INSERT OR REPLACE INTO realm VALUES (1,?)')
  const session = db.prepare('SELECT player FROM sessions WHERE hash=?')
  const add = db.prepare('INSERT INTO sessions VALUES (?,?)')
  const hash = (s: string) => createHash('sha256').update(s).digest('hex')
  const saved = load.get()
  if (saved) live.remember(JSON.parse(saved.payload as string).teams)
  const web = Buffer.from(
    readFileSync(join(root, 'index.html'), 'utf8').replace(
      '<head>',
      '<head><meta name="goose-lan" content="1">',
    ),
  )
  const zipped = gzipSync(web, { level: 5 })
  const tag = 'W/"' + hash(web.toString()).slice(0, 24) + '"'
  const recent = new Map<string, { until: number; body: string }>()
  const cleanup = setInterval(() => {
    for (const [k, r] of recent) if (Date.now() > r.until) recent.delete(k)
  }, 15000)
  cleanup.unref()
  function identify(auth?: string) {
    const key = auth?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    const entry = key && session.get(hash(key))
    if (!entry) throw Error('此身份属于其他教室，请用原来上课的网址进入')
    return entry.player as string
  }
  const port = mount ? Number(new URL(mount).port || 80) : Number(process.env.PORT || 8787)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('PORT 无效')
  const hosts = new Set(['127.0.0.1', 'localhost'])
  const addresses: string[] = []
  if (lan) {
    for (const list of Object.values(networkInterfaces()))
      for (const it of list || [])
        if (
          it.family === 'IPv4' &&
          !it.internal &&
          /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(it.address)
        )
          hosts.add(it.address)
  }
  function reply(r: ServerResponse, status: number, value: unknown) {
    r.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
    r.end(JSON.stringify(value))
  }
  function transact(cmd: Cmd, serial: number, auth: string | undefined) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const data = load.get()
      const realm: Realm = data ? JSON.parse(data.payload as string) : emptyRealm()
      const ctx = { now: Date.now(), seed: randomInt(0x100000000) }
      let id: string, token: string | undefined
      if (auth) id = identify(auth)
      else {
        if (cmd?.k !== 'sync') throw Error('请先进入学院')
        if (Object.keys(realm.players).length >= 256) throw Error('测试服已满')
        id = register(realm, ctx).id
        token = randomBytes(32).toString('hex')
        add.run(hash(token), id)
      }
      if (cmd?.k !== 'sync' && serial !== realm.players[id].serial) throw Error('其他窗口更新了存档，请刷新')
      // Only team changes and targeted reports wake other tablets. A passive
      // refresh never causes another refresh, even with several open tabs.
      const me = realm.players[id]
      const before = me.team ? realm.teams[me.team] : null
      const snapshot = before ? JSON.stringify(before) : ''
      const affected = new Set<string>()
      const previous = before?.members.map((m) => m?.id) || []
      const view = execute(realm, id, cmd, ctx)
      const after = me.team ? realm.teams[me.team] : null
      if ((after ? JSON.stringify(after) : '') !== snapshot) {
        for (const mate of previous) if (mate) affected.add(mate)
        for (const mate of after?.members || []) if (mate) affected.add(mate.id)
      }
      if (view.result?.direction === 'out') affected.add(view.result.target.id)
      if (cmd.k !== 'sync' && cmd.k !== 'lookup' && cmd.k !== 'replay') affected.add(id)
      save.run(JSON.stringify(realm))
      db.exec('COMMIT')
      live.active(id)
      live.remember(realm.teams)
      live.changed(affected)
      return { token, view, cursor: live.cursor(id) }
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
  async function handle(req: IncomingMessage, res: ServerResponse) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; img-src 'self' data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; media-src data:; frame-ancestors 'none'; base-uri 'none'",
    )
    const host = req.headers.host || ''
    const valid = mount
      ? host === new URL(mount).host
      : hosts.has(host.split(':')[0]) && host.split(':')[1] === String(req.socket.localPort)
    if (!valid || (req.headers.origin && req.headers.origin !== 'http://' + host))
      return reply(res, 403, { error: '限本机或指定局域网地址使用' })
    const url = req.url?.split('?')[0]
    if (!mount && req.method === 'GET' && url === '/join' && req.socket.remoteAddress === '127.0.0.1') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(lobby(addresses, req.socket.localPort!, lan))
      return
    }
    if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
      res.setHeader('ETag', tag)
      res.setHeader('Vary', 'Accept-Encoding')
      res.setHeader('Cache-Control', 'private, no-cache')
      if (req.headers['if-none-match'] === tag) {
        res.writeHead(304)
        res.end()
        return
      }
      const compress = /(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding'] || '')
      const body = compress ? zipped : web
      if (compress) res.setHeader('Content-Encoding', 'gzip')
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length })
      res.end(body)
      return
    }
    if (req.method === 'GET' && url === '/health') return reply(res, 200, { ok: true })
    if (req.method === 'GET' && url && /^\/invite\/\d{6}$/.test(url)) {
      const code = url.slice(8)
      const address =
        mount ||
        'http://' + (req.socket.remoteAddress === '127.0.0.1' && addresses.length ? addresses[0] : host)
      const link = address + '/#team=' + code
      const qr = qrcode(0, 'M')
      qr.addData(link)
      qr.make()
      return reply(res, 200, {
        link,
        local: /^http:\/\/(?:127\.0\.0\.1|localhost)(?:[:/]|$)/.test(link),
        qr:
          'data:image/svg+xml;base64,' +
          Buffer.from(qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true })).toString('base64'),
      })
    }
    if (req.method !== 'POST' || (url !== '/api' && url !== '/events'))
      return reply(res, 404, { error: '无此页面' })
    if (req.headers['content-type']?.split(';')[0] !== 'application/json')
      return reply(res, 415, { error: '请求格式错误' })
    let size = 0
    const chunks: Buffer[] = []
    for await (const chunk of req) {
      size += chunk.length
      if (size > 8192) return reply(res, 413, { error: '请求过长' })
      chunks.push(chunk)
    }
    let input
    try {
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      return reply(res, 400, { error: '请求无法解析' })
    }
    try {
      const auth = req.headers.authorization
      if (url === '/events') {
        if (!auth) return reply(res, 401, { error: '请先进入学院' })
        return live.wait(identify(auth), input?.since, res)
      }
      // A short in-memory receipt lets a dropped answer response be retried
      // without a second reward. It is bound to the same identity and payload.
      const key =
        typeof input?.receipt === 'string' && /^[a-f0-9]{32}$/.test(input.receipt)
          ? hash((auth || req.socket.remoteAddress || '') + '|' + JSON.stringify(input))
          : ''
      const replay = key ? recent.get(key) : null
      if (replay && replay.until > Date.now()) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
        res.end(replay.body)
        return
      }
      const result = transact(input?.cmd, input?.serial, auth)
      if (key && (result.token || input.cmd.k !== 'sync')) {
        if (recent.size >= 384) recent.delete(recent.keys().next().value!)
        recent.set(key, { body: JSON.stringify(result), until: Date.now() + 30000 })
      }
      reply(res, 200, result)
    } catch (e) {
      const err =
        e instanceof Error && /^[\u3400-\u9fff]/.test(e.message) ? e.message : '指令无效，请重新同步'
      reply(res, 400, { error: err })
    }
  }
  const serverFor = () =>
    createServer((req, res) => {
      handle(req, res).catch(() => {
        if (!res.headersSent) reply(res, 500, { error: '联机服务繁忙' })
      })
    })
  if (mount)
    return {
      server: serverFor(),
      classrooms: live.classrooms,
      occupied: live.occupied,
      stop: () => {
        live.close()
        clearInterval(cleanup)
        db.close()
      },
    }
  // LAN mode is a separate, explicit option. Restrict listeners to local IPv4 interfaces.
  for (const name of hosts)
    if (name !== 'localhost') {
      const server = serverFor()
      server.on('error', (e) => {
        console.error('启动失败', name, (e as NodeJS.ErrnoException).code)
        if (name === '127.0.0.1') process.exit(1)
      })
      server.listen(port, name, () => {
        const addr = server.address()
        const actualPort = typeof addr === 'object' && addr ? addr.port : port
        if (name !== '127.0.0.1') addresses.push(name + ':' + actualPort)
        console.log('鹅堡学院  http://' + name + ':' + actualPort + '/')
        if (lan && name === '127.0.0.1') console.log('手机扫码入口  http://127.0.0.1:' + actualPort + '/join')
        if (flags.includes('--open') && name === '127.0.0.1' && process.platform === 'win32') {
          const address = 'http://127.0.0.1:' + actualPort + (lan ? '/join' : '/')
          setTimeout(() => {
            const browser = spawn('explorer.exe', [address], {
              windowsHide: true,
              detached: true,
              stdio: 'ignore',
            })
            browser.on('error', () => console.log('请在浏览器打开 ' + address))
            browser.unref()
          }, 250)
        }
      })
    }
}
if (require.main === module) school()
