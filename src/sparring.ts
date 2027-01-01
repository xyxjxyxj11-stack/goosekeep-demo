import type { App } from './app'
import type { LocalClient } from './client'
import { validateBoard } from './core/board'
import { emptyRealm, execute, register } from './core/game'
import type { Cmd, Player, Realm, View } from './core/model'
import { seed, Wire } from './room-link.cjs'
import { TouchPanel } from './ui/panel'
import { aqua, brown, navy } from './ui/paint'

type Match = { db: Realm; attacker: Player; target: string }
type Progress = { stars: number; done: boolean }
type Payload =
  | { kind: 'ready' }
  | { kind: 'map'; board: string }
  | { kind: 'score'; stars: number; done: boolean }
  | { kind: 'seen' }
const fresh = () => ({ now: Date.now(), seed: seed() })

// A private practice challenge. Both players explicitly agree before sharing
// their board. Use the ordinary siege engine in a temporary realm per phone.
// Opponents cannot issue commands, edit a castle, spend coins or change flags.
export class Sparring {
  private match?: Match
  private saved: View
  private sent = false
  private mine = false
  private other = false
  private theirScore: Progress = { stars: 0, done: false }
  private myScore: Progress = { stars: 0, done: false }
  private seen = false
  private left = false
  private started = false
  get active() {
    return this.started && !this.myScore.done
  }
  get complete() {
    return this.myScore.done && (this.theirScore.done || this.left)
  }
  get finished() {
    return this.myScore.done
  }
  constructor(
    private g: App,
    private local: LocalClient,
    private link: Wire,
  ) {
    this.saved = { ...g.view, result: undefined, report: undefined, notice: undefined, verdict: undefined }
  }
  private send(body: Payload) {
    this.link.send(JSON.stringify({ op: 'duel', ...body }))
  }
  private board() {
    if (this.sent || !this.mine || !this.other) return
    this.sent = true
    this.send({ kind: 'map', board: this.saved.me.board })
  }
  private ready() {
    if (this.mine) return
    this.mine = true
    this.send({ kind: 'ready' })
    this.board()
  }
  receive(m: Payload) {
    if (m.kind === 'ready') {
      this.other = true
      this.board()
    } else if (m.kind === 'map' && this.mine && this.other && !this.started) {
      if (validateBoard(m.board)) throw Error('城图无效')
      const db = emptyRealm()
      const player = register(db, fresh()),
        target = register(db, fresh())
      player.units = [...this.saved.me.units]
      player.open = true
      target.board = m.board
      target.name = '好友鹅堡'
      target.open = true
      this.match = { db, attacker: player, target: target.id }
      this.started = true
      void this.g.send({ k: 'start', target: target.id })
    } else if (m.kind === 'score' && this.started && !this.theirScore.done) {
      if (
        !Number.isInteger(m.stars) ||
        typeof m.done !== 'boolean' ||
        m.stars < this.theirScore.stars ||
        m.stars > 3
      )
        throw Error('星级无效')
      this.theirScore = { stars: m.stars, done: m.done }
      if (this.g.raid) this.g.raid.name = this.label()
      if (m.done) this.send({ kind: 'seen' })
    } else if (m.kind === 'seen' && this.myScore.done) this.seen = true
    this.g.live()
  }
  private label() {
    return '对手 ' + this.theirScore.stars + ' 星' + (this.theirScore.done ? ' · 完成' : '')
  }
  disconnected() {
    this.left = true
    this.g.live()
    if (this.active)
      this.g.say(this.theirScore.done ? '对方已结算，可继续攻城' : '对方已离开，可完成本局演练')
  }
  play(cmd: Cmd): View {
    const match = this.match
    if (
      !match ||
      !this.active ||
      !['start', 'move', 'pass', 'ask', 'answer', 'skip', 'finish'].includes(cmd.k)
    )
      throw Error('当前正在切磋')
    const { db, attacker, target } = match
    if (cmd.k === 'finish') {
      if (!attacker.raid || attacker.quiz) throw Error('请先完成当前任务')
      this.myScore = { stars: attacker.raid.stars, done: true }
      this.send({ kind: 'score', ...this.myScore })
      this.g.resetUi()
      this.g.navigate('friends', false)
      return this.saved
    }
    const question = attacker.quiz?.q
    if (cmd.k === 'start' && cmd.target !== target) throw Error('对局已变更')
    if (cmd.k === 'ask' && !['scout', 'trap', 'flag'].includes(cmd.purpose))
      throw Error('该挑战不在攻城范围内')
    const tmp = execute(db, attacker.id, cmd, fresh())
    if (question && cmd.k === 'answer' && tmp.verdict) {
      try {
        const v = this.local.record({ kind: 'grade', q: question, choice: cmd.choice })
        this.saved = { ...v, verdict: undefined }
      } catch {
        this.g.say('本机存档已变更，本题未保存')
      }
    }
    // Movement compares the previous immutable frame with this one. The
    // temporary realm mutates its event log in place, unlike a saved reload.
    const current = tmp.me.raid!
    const raid = { ...current, events: current.events.slice(), seen: current.seen.slice() }
    raid.name = this.label()
    if (raid.stars !== this.myScore.stars) {
      this.myScore.stars = raid.stars
      this.send({ kind: 'score', ...this.myScore })
    }
    return { ...this.saved, me: { ...this.saved.me, raid, quiz: tmp.me.quiz }, verdict: tmp.verdict }
  }
  panel(back: () => void, leave: () => void, info: string) {
    const { p, f } = this.g
    const q = new TouchPanel(p, f, '双人攻城', 23, back, 455)
    if (!this.finished) {
      q.card(23, '各攻一座鹅堡', '同时出发，开真金库、夺旗、带旗回城各得一星。')
      q.para('双方准备后互发本局城图和星数。切磋不扣金币，不改变攻防设置。', navy, 15, true)
      q.para(
        this.other ? '好友已准备' : this.mine ? '等待好友准备…' : '双方都准备好后自动出发。',
        aqua,
        15,
        true,
        true,
      )
      if (info) q.para(info, brown, 14)
      q.footer(
        ['离开', leave, 'paper'],
        [this.mine ? '我已准备' : '同意并准备', this.mine ? undefined : () => this.ready(), 'teal'],
      )
    } else {
      const mine = this.myScore.stars,
        other = this.theirScore.stars
      const result = this.theirScore.done
        ? mine === other
          ? '平局'
          : mine > other
            ? '我方获胜'
            : '对方获胜'
        : this.left
          ? '对方已离开'
          : '等待对方结算'
      q.head(result)
      for (const [title, n] of [
        ['我的星级', mine],
        ['好友星级', other],
      ] as const) {
        q.row(58, (x, y, w, h) => {
          p.box(x, y, w, h, 13, '#fffaf0', '#dbb779', 1)
          p.label(title, x + 13, y + h / 2, 16, navy, 'left')
          p.stars(x + w - 83, y + h / 2, 38, n)
        })
      }
      if (!this.complete) q.para('对方仍在攻城，可留在这里查看结果。')
      else if (!this.seen && !this.left) q.para('正在同步战果…')
      q.footer([this.complete ? '返回学院' : '退出切磋', this.complete ? leave : back, 'teal'])
    }
    return q
  }
}
