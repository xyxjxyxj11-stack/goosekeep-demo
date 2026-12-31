import type { ServerResponse } from 'node:http'
import { randomBytes } from 'node:crypto'
import type { Realm } from '../src/core/model'

// Cursors carry no roster, session or answer data. A restart invalidates all
// cursors. A change between the snapshot and the first wait is not missed.
type Finish = (stop?: boolean) => void
export function updates() {
  const boot = randomBytes(8).toString('hex')
  const cursors = new Map<string, number>()
  const peers = new Map<string, Set<Finish>>()
  const seen = new Map<string, number>()
  const cursor = (id: string) => boot + '.' + (cursors.get(id) || 0)
  const active = (id: string) => seen.set(id, Date.now())
  function wait(id: string, since: unknown, res: ServerResponse) {
    active(id)
    const group = peers.get(id) || new Set<Finish>()
    if (group.size >= 5) {
      res.writeHead(429)
      res.end()
      return
    }
    function finish(stop = false) {
      if (!group.delete(finish)) return
      if (!group.size) peers.delete(id)
      clearTimeout(timer)
      if (stop || res.destroyed || res.writableEnded) return
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ changed: since !== cursor(id) }))
    }
    peers.set(id, group)
    group.add(finish)
    const timer = setTimeout(finish, 16000)
    res.once('close', () => finish(true))
    if (since !== cursor(id)) finish()
  }
  function changed(ids: Set<string>) {
    for (const id of ids) {
      cursors.set(id, (cursors.get(id) || 0) + 1)
      for (const end of peers.get(id) || []) end()
    }
  }
  let rosters: Realm['teams'] = {}
  function remember(teams: Realm['teams']) {
    rosters = teams
  }
  function classrooms() {
    return Object.values(rosters).map((t) => {
      const members = t.members.flatMap((m) => (m ? [m.id] : []))
      return {
        code: t.code,
        count: members.length,
        online: members.filter((id) => Date.now() - (seen.get(id) || 0) < 45000).length,
        size: 3,
        playing: members.length === 3,
        ready: t.done.filter(Boolean).length,
        mode: t.mode,
      }
    })
  }
  function close() {
    for (const group of peers.values()) for (const end of group) end()
  }
  const occupied = () => Array.from(seen.values()).some((t) => Date.now() - t < 45000)
  return { changed, wait, cursor, active, remember, classrooms, close, occupied }
}
