import test from 'node:test'
import assert from 'node:assert/strict'
import { offline, type Storage } from '../src/client'
import { pick } from '../src/core/questions'
import { HOME } from '../src/core/board'
import { Sparring } from '../src/sparring'
import type { App } from '../src/app'
import type { Wire } from '../src/room-link.cjs'

function memory() {
  const db = new Map<string, string>()
  const store: Storage = {
    read: (k) => db.get(k) || '',
    write: (k, v) => {
      db.set(k, v)
    },
  }
  return store
}
for (const [mode, route, bonus, piece] of [
  ['split', '', 60, 'D'],
  ['relay', 'short', 95, 'R'],
  ['relay', 'long', 75, 'R'],
] as const)
  test('live ' + mode + ' ' + route + ' pays once and preserves offline team', async () => {
    const store = memory()
    const local = offline(store)
    await local.send({ k: 'sync' })
    const old = await local.send({ k: 'createTeam', mode: 'split', bonus: '' })
    const q = pick(old.me.units, 1, 223)
    const wrong = local.record({ kind: 'grade', q, choice: (q.key + 1) % 4 })
    assert.equal(wrong.me.attempted, 1)
    assert.equal(wrong.me.wrong.length, 1)
    assert.equal(wrong.me.quiz, null)
    const correct = local.record({ kind: 'grade', q, choice: q.key })
    assert.equal(correct.verdict?.good, true)
    const clear = { kind: 'clear', ticket: 'receipt-1', mode, route } as const
    local.record(clear)
    local.record(clear)
    const next = await offline(store).send({ k: 'sync' })
    assert.equal(next.me.gold, old.me.gold + bonus)
    assert.equal(next.me.xp, correct.me.xp + 50)
    assert.equal(next.me.solved, 1)
    assert.equal(next.me.attempted, 2)
    assert.equal(next.me.unlocked.filter((t) => t === piece).length, 1)
    assert.deepEqual(next.team, old.team)
    assert.equal(next.offline?.length, 1)
  })
test('switching profiles or mutating in another tab cannot redirect a reward', async () => {
  const store = memory(),
    a = offline(store),
    b = offline(store)
  await a.send({ k: 'sync' })
  await b.send({ k: 'sync' })
  await b.switch!('')
  assert.throws(() => a.record({ kind: 'clear', ticket: 'x', mode: 'split', route: '' }), /其他窗口/)
  const current = await b.send({ k: 'sync' })
  assert.equal(current.me.gold, 320)
})
test('a remote ready cannot reveal my map before consent or opt into persistent attacks', async () => {
  const local = offline(memory())
  let net = 0
  const g = { view: await local.send({ k: 'sync' }), live() {} } as App
  const link = {
    send() {
      net++
    },
  } as unknown as Wire
  const duel = new Sparring(g, local, link)
  duel.receive({ kind: 'ready' })
  duel.receive({ kind: 'map', board: HOME })
  assert.equal(net, 0)
  assert.equal(duel.active, false)
  assert.equal(g.view.me.open, false)
  assert.throws(() => duel.play({ k: 'protect', open: true, allowPrank: true }))
  assert.equal((await local.send({ k: 'sync' })).me.open, false)
})
