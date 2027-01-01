import qrcode from 'qrcode-generator'
import type { App } from './app'
import type { LocalClient } from './client'
import { Cmd, Mode, Team, View, teamInfo } from './core/model'
import { pieces } from './core/board'
import { pick, publicQuestion, Solution, units } from './core/questions'
import {
  consume,
  invitation,
  key,
  Matcher,
  present,
  roomCode,
  seed,
  signal,
  wechat,
  Wire,
} from './room-link.cjs'
import { Sparring } from './sparring'
import { inviteCard } from './invite'
import { aqua, brown, navy, cream } from './ui/paint'
import { TouchPanel } from './ui/panel'

const catalog = new Set(units.map((u) => u.id))
const validPool = (pool: unknown): pool is string[] =>
  Array.isArray(pool) && pool.length > 0 && pool.length <= catalog.size && pool.every((u) => catalog.has(u))
const sequence = (n: number) => Number.isSafeInteger(n) && n >= 0 && n <= 0xffffffff
type Route = Team['route']
type Stage = 'menu' | 'code' | 'opening' | 'room' | 'quit' | 'clear' | 'closed'
type Seat = { wire?: Wire; pool: string[]; nonce: number; done: boolean }
type Attempt = { op: 'answer'; nonce: number; choice: number; route: Route }
type Status = {
  op: 'state'
  mode: Mode
  seat: number
  route: Route
  done: boolean[]
  present: boolean[]
  nonce: number
}
const labels = ['队长', '二号位', '三号位']
const protocol = 1
const empty = () => [false, false, false]
const validFlags = (v: boolean[]) =>
  Array.isArray(v) && v.length === 3 && v.every((b) => typeof b === 'boolean')

// This live three-seat session has no social directory. Only a selected
// syllabus, question seed, attempts and progress cross the encrypted links.
// Each client independently uses its own bank. The host checks each answer.
export class Friends {
  pending = ''
  private stage: Stage = 'menu'
  private transport?: Matcher
  private gateway?: Wire
  private team: (Seat | null)[] = []
  private everyone = empty()
  private done = empty()
  private mode: Mode = 'split'
  private route: Route = ''
  private choice: Route = ''
  private host = false
  private seat = 0
  private nonce = 0
  private code = ''
  private credit = ''
  private info = ''
  private challenge?: Solution
  private receipts?: Set<number>
  private submitted = false
  private personal = false
  private settled = false
  private generation = 0
  private timeout = 0
  private entry = ''
  private connectedBefore = false
  private duelMode = false
  private duel?: Sparring
  get attacking() {
    return !!this.duel?.active
  }
  private spar(link: Wire) {
    this.duelMode = true
    this.duel = new Sparring(this.g, this.local, link)
    clearTimeout(this.timeout)
    this.closeCard()
    if (this.host) present('')
    this.info = ''
    this.go('room')
  }
  private exitDuel() {
    this.stop(true)
    this.duel = undefined
    this.duelMode = false
    this.g.close()
  }
  constructor(
    private g: App,
    private local: LocalClient,
  ) {
    this.pending = invitation()
    consume()
    window.addEventListener('paste', (e) => {
      if (!this.typing) return
      const s = (e.clipboardData?.getData('text/plain') || '').normalize('NFKC').trim()
      const pin = /[?&]alRoom=([1-9]\d{5})(?:[&#]|$)/.exec(s)?.[1] || s.replace(/[\s-]/g, '')
      if (/^[1-9]\d{5}$/.test(pin)) {
        this.entry = pin
        this.g.live()
        e.preventDefault()
      }
    })
  }
  get typing() {
    return this.g.page === 'friends' && this.stage === 'code'
  }
  offer() {
    const g = this.g
    if (!g.view || g.busy || !g.home || g.modal || g.drag || g.me.quiz || !this.pending) return
    const code = this.pending
    this.pending = ''
    this.show()
    this.entry = code
    this.go('code')
  }
  show() {
    this.entry = ''
    this.info = ''
    this.duel = undefined
    this.duelMode = false
    this.stage = 'menu'
    this.g.navigate('friends')
  }
  private go(stage: Stage) {
    this.stage = stage
    if (this.g.page === 'friends') this.g.modal!.scroll = 0
    this.g.live()
  }
  keypress(k: string) {
    if (!this.typing) return
    if (/^[0-9]$/.test(k)) this.entry = (this.entry + k).slice(0, 6)
    else if (k === 'Backspace') this.entry = this.entry.slice(0, -1)
    else if (k === 'Enter' && this.entry.length === 6) this.connect(false)
    this.g.live()
  }
  private closeCard() {
    document.querySelector<HTMLDialogElement>('#goose-invite')?.close()
  }
  private stop(drain = false) {
    window.clearTimeout(this.timeout)
    this.closeCard()
    this.generation++
    if (this.host) present('')
    this.receipts = undefined
    const old = this.transport
    this.transport = undefined
    this.gateway = undefined
    this.team = []
    if (drain && old) window.setTimeout(() => old.stop(), 4800)
    else old?.stop()
  }
  private fail(text: string) {
    if (this.stage === 'clear' || this.stage === 'closed') return
    if (this.duel && (this.duel.active || this.duel.finished)) {
      this.duel.disconnected()
      this.stop()
      return
    }
    this.stop()
    this.info = text
    if (this.challenge) {
      this.g.view.me.quiz = null
      this.challenge = undefined
      if (this.g.page === 'quiz') this.g.close()
    }
    this.go('closed')
  }
  private back() {
    if (this.receipts) return
    if (this.stage === 'room' && this.duel?.complete) {
      this.exitDuel()
      return
    }
    if (this.stage === 'room') {
      this.go('quit')
      return
    }
    if (this.stage === 'quit') {
      this.go('room')
      return
    }
    if (this.stage === 'code' || this.stage === 'opening' || this.stage === 'closed') {
      this.stop()
      this.info = ''
      this.go('menu')
      return
    }
    this.stop(this.host && this.settled)
    this.g.close()
  }
  private connect(host: boolean, attempt = 0) {
    if (!host && !/^[1-9]\d{5}$/.test(this.entry)) {
      this.g.say('请输入六位房间码')
      return
    }
    this.stop()
    if (!host) this.duelMode = false
    this.duel = undefined
    this.host = host
    this.route = this.choice = ''
    this.done = empty()
    this.everyone = empty()
    this.personal = this.submitted = this.settled = this.connectedBefore = false
    this.nonce = 0
    this.seat = host ? 0 : -1
    this.challenge = undefined
    this.credit = key(12)
    this.code = host ? roomCode() : this.entry
    this.info = host ? '正在创建小队…' : '正在加入小队…'
    this.go('opening')
    const id = this.generation,
      isLive = () => id === this.generation
    this.timeout = window.setTimeout(() => {
      if (isLive()) this.fail('未收到小队回应，请核对房间码')
    }, 22000)
    this.transport = signal({
      game: 'goose',
      host,
      code: this.code,
      cap: this.duelMode ? 2 : 3,
      registered: (code) => {
        if (!isLive()) return
        clearTimeout(this.timeout)
        this.code = code
        present(code)
        this.team = [{ pool: [...this.g.me.units], nonce: seed(), done: false }, null]
        if (!this.duelMode) this.team.push(null)
        this.info = ''
        this.go('room')
        this.update()
      },
      progress: (s) => {
        if (isLive()) {
          this.info = s
          this.g.live()
        }
      },
      recovery: (down) => {
        if (isLive()) {
          this.info = down ? '网络波动，正在重连…' : ''
          this.g.live()
        }
      },
      failed: (reason) => {
        if (!isLive()) return
        if (host && reason === 'occupied' && attempt < 3) this.connect(true, attempt + 1)
        else this.fail(reason === 'occupied' ? '房间繁忙，请重新建房' : reason)
      },
      channel: (wire) => {
        if (!isLive() || this.settled) {
          wire.close()
          return
        }
        if (host) this.accept(wire, isLive)
        else this.listen(wire, isLive)
      },
    })
    this.transport.start()
  }
  private listen(wire: Wire, live: () => boolean) {
    this.gateway = wire
    wire.bind(
      (text) => {
        if (!live() || this.settled) return
        try {
          if (text.length > 1800) throw Error()
          const m = JSON.parse(text)
          if (m.op === 'different') return this.fail('游戏版本不同，请退出再进入')
          if (m.op === 'duel') {
            if (m.kind === 'offer' && this.stage === 'opening') this.spar(wire)
            else this.duel?.receive(m)
          } else if (!this.duel && m.op === 'state') this.apply(m)
        } catch {
          this.fail('小队信息异常，请重新加入')
        }
      },
      () => {
        if (live()) this.fail('房主已离开，个人答题记录已保存')
      },
    )
    wire.send(JSON.stringify({ op: 'hello', v: protocol, pool: this.g.me.units }))
  }
  private accept(wire: Wire, live: () => boolean) {
    const i = this.team.indexOf(null)
    if (i < 1) {
      wire.close()
      return
    }
    const member = { wire, pool: [] as string[], nonce: seed(), done: false }
    this.team[i] = member
    const initial = window.setTimeout(() => {
      if (live() && !member.pool.length) wire.close()
    }, 10000)
    wire.bind(
      (text) => {
        if (!live() || this.team[i] !== member || this.settled) return
        try {
          if (text.length > 2048) throw Error()
          const m = JSON.parse(text)
          if (!member.pool.length) {
            if (m.op !== 'hello' || m.v !== protocol || !validPool(m.pool)) {
              wire.send('{"op":"different"}')
              return
            }
            clearTimeout(initial)
            member.pool = [...new Set<string>(m.pool)]
            if (this.duelMode) {
              this.spar(wire)
              wire.send('{"op":"duel","kind":"offer"}')
            } else this.update()
          } else if (this.duel) {
            if (m.op === 'duel') this.duel.receive(m)
          } else if (m.op === 'answer') this.attempt(i, m)
          else if (m.op === 'received' && this.receipts?.has(i) && m.nonce === member.nonce) {
            this.receipts.delete(i)
            if (!this.receipts.size) this.clearReward()
          }
        } catch {
          wire.close()
        }
      },
      () => {
        clearTimeout(initial)
        if (!live() || this.settled || this.team[i] !== member) return
        if (this.duel) {
          this.fail('好友已离开')
          return
        }
        if (this.receipts) return
        if (this.connectedBefore) {
          this.fail('队友已离开，个人答题记录已保存')
          return
        }
        this.team[i] = null
        this.update()
      },
    )
  }
  private update() {
    if (this.duelMode) return
    const present = this.team.map((s) => !!s?.pool.length),
      done = this.team.map((s) => !!s?.done)
    for (const i of [1, 2, 0]) {
      const member = this.team[i]
      if (!member?.pool.length) continue
      const data: Status = {
        op: 'state',
        seat: i,
        mode: this.mode,
        route: this.route,
        present,
        done,
        nonce: member.nonce,
      }
      if (i === 0) this.apply(data)
      else member.wire!.send(JSON.stringify(data))
    }
  }
  private apply(m: Status) {
    if (
      !['split', 'relay'].includes(m.mode) ||
      !['', 'long', 'short'].includes(m.route) ||
      !Number.isInteger(m.seat) ||
      m.seat < (this.host ? 0 : 1) ||
      m.seat > 2 ||
      !sequence(m.nonce) ||
      !validFlags(m.done) ||
      !validFlags(m.present) ||
      !m.present[m.seat] ||
      (this.seat !== -1 && m.seat !== this.seat) ||
      (this.connectedBefore && m.mode !== this.mode)
    )
      throw Error('房间已变更')
    clearTimeout(this.timeout)
    if (this.stage === 'opening') {
      this.info = ''
      this.go('room')
    }
    if (m.nonce !== this.nonce || m.done[m.seat]) this.submitted = false
    this.mode = m.mode
    this.seat = m.seat
    this.nonce = m.nonce
    this.route = m.route
    this.done = m.done
    this.everyone = m.present
    if (this.everyone.every(Boolean)) {
      this.connectedBefore = true
      this.closeCard()
      if (this.host) present('')
      if (this.done.every(Boolean) && this.personal) {
        if (!this.host) this.clearReward()
        else if (!this.receipts) {
          // Only unlock the captain's result after the guests have written
          // their local rewards. Account for a guest closing during delivery.
          this.receipts = new Set([1, 2])
          this.info = '正在与队友同步奖励…'
          this.go('room')
          const id = this.generation
          this.timeout = window.setTimeout(() => {
            if (id !== this.generation || !this.receipts) return
            this.info = '有队友未确认收取，请保留游戏页面。'
            this.clearReward()
          }, 9000)
        }
      }
    }
    this.g.live()
  }
  private clearReward() {
    if (this.settled || !this.personal) return
    if (this.g.busy) {
      const id = this.generation
      window.setTimeout(() => {
        if (id === this.generation) this.clearReward()
      }, 30)
      return
    }
    try {
      this.g.view = this.local.record({
        kind: 'clear',
        ticket: this.credit,
        mode: this.mode,
        route: this.route,
      })
      if (!this.host) this.gateway?.send(JSON.stringify({ op: 'received', nonce: this.nonce }))
      this.settled = true
      this.go('clear')
      this.g.cheer()
      this.stop(true)
    } catch {
      this.fail('存档有变化，未覆盖其他窗口的进度')
    }
  }
  private ready(i: number) {
    return (
      this.everyone.every(Boolean) &&
      !this.done[i] &&
      (this.mode === 'split' || i === 0 || this.done[i - 1])
    )
  }
  private level(i: number) {
    return this.mode === 'relay' && i === 1 && this.route === 'short' ? 2 : 1
  }
  private attempt(i: number, m: Attempt) {
    const member = this.team[i]
    if (
      !member ||
      !this.ready(i) ||
      m.nonce !== member.nonce ||
      !Number.isInteger(m.choice) ||
      m.choice < -1 ||
      m.choice > 3
    )
      return
    if (this.mode === 'relay' && i === 0 && m.route !== 'long' && m.route !== 'short') return
    const answer = pick(member.pool, this.level(i), member.nonce)
    if (m.choice === answer.key) {
      member.done = true
      if (this.mode === 'relay' && i === 0) this.route = m.route
    } else member.nonce = seed()
    this.update()
  }
  // Called only by this game's in-memory quiz UI. Nothing from a guest can
  // issue a normal game command or write somebody else's offline progress.
  action(cmd: Cmd): Promise<View> | undefined {
    const g = this.g
    if (this.duel?.active) return Promise.resolve(this.duel.play(cmd))
    if (cmd.k === 'ask' && cmd.purpose === 'team' && g.page === 'friends') {
      if (this.stage !== 'room' || !this.ready(this.seat) || this.submitted) throw Error('请等待队友')
      this.challenge = pick(g.me.units, this.level(this.seat), this.nonce)
      const quiz = { q: publicQuestion(this.challenge), purpose: 'team' as const, room: this.code }
      return Promise.resolve({ ...g.view, verdict: undefined, me: { ...g.me, quiz } })
    }
    if (!this.challenge || (cmd.k !== 'answer' && cmd.k !== 'skip')) return
    if (cmd.k === 'answer' && cmd.question !== this.challenge.id) throw Error('题目已更新')
    const choice = cmd.k === 'answer' ? cmd.choice : -1
    const result: View =
      cmd.k === 'skip'
        ? { ...g.view, me: { ...g.me, quiz: null }, verdict: undefined }
        : this.local.record({ kind: 'grade', q: this.challenge, choice })
    this.personal = !!result.verdict?.good
    const attempt: Attempt = { op: 'answer', nonce: this.nonce, choice, route: this.choice }
    this.submitted = true
    this.challenge = undefined
    if (this.host) this.attempt(0, attempt)
    else this.gateway?.send(JSON.stringify(attempt))
    return Promise.resolve(result)
  }
  private share() {
    const code = this.code
    void inviteCard(
      code,
      async () => {
        const link = location.origin + location.pathname + '?alRoom=' + code
        const qr = qrcode(0, 'M')
        qr.addData(link)
        qr.make()
        return {
          link,
          qr:
            'data:image/svg+xml;base64,' +
            btoa(qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true })),
        }
      },
      true,
      wechat(),
    )
  }
  draw() {
    const { g, stage } = this,
      { p, f } = g
    if (stage === 'room' && this.duel)
      return this.duel.panel(
        () => this.back(),
        () => this.exitDuel(),
        this.info,
      )
    const q = new TouchPanel(
      p,
      f,
      stage === 'room' && this.duelMode
        ? '双人攻城'
        : stage === 'room'
          ? teamInfo[this.mode].title
          : stage === 'code'
            ? '输入房间码'
            : '好友联机',
      22,
      () => this.back(),
      480,
    )
    if (stage === 'menu') {
      q.head('创建房间', '2–3 人')
      q.card(
        23,
        '双人攻城',
        '互攻好友的城堡，比一比谁能拿到更多星。',
        () => {
          this.duelMode = true
          this.connect(true)
        },
        '创建',
        'honey',
        65,
        '创建双人攻城',
      )
      for (const m of ['split', 'relay'] as Mode[]) {
        const info = teamInfo[m]
        q.card(
          pieces[info.reward].art,
          info.title,
          m === 'split'
            ? '各自选科，同时做题。每人答对一题即可通关。'
            : '队长选路线，三人依次答题。近路奖励更高。',
          () => {
            this.mode = m
            this.duelMode = false
            this.connect(true)
          },
          '创建',
          'honey',
          72,
          '创建' + info.title,
        )
      }
      q.para('跨网可玩，房主请保持前台。', navy, 15, true)
      q.para('只邀请熟人。房主可见小队选科与答题，消息加密转发，直连会交换网络地址。')
      q.footer([
        '输入房间码',
        () => {
          this.entry = ''
          this.go('code')
        },
        'teal',
        22,
      ])
    } else if (stage === 'code') {
      q.row(55, (x, y, w, h) => {
        p.box(x, y, w, h, 12, '#f1dfb7', '#c69b61', 1.6)
        p.label(this.entry.padEnd(6, '–').split('').join('  '), x + w / 2, y + h / 2, 25, navy)
      })
      for (let row = 0; row < 3; row++)
        q.actions(
          [1, 2, 3].map((n) => [String(row * 3 + n), () => this.keypress(String(row * 3 + n)), 'paper']),
          45,
          7,
        )
      q.actions([
        [
          '清空',
          () => {
            this.entry = ''
          },
          'paper',
        ],
        ['0', () => this.keypress('0'), 'paper'],
        ['退格', () => this.keypress('Backspace'), 'paper'],
      ])
      q.footer(['加入房间', this.entry.length === 6 ? () => this.connect(false) : undefined, 'teal'])
    } else if (stage === 'opening' || stage === 'closed') {
      q.para(this.info, navy, 16, true, true)
      q.footer(
        ['返回', () => this.back(), 'paper'],
        ['重试', stage === 'closed' ? () => this.connect(this.host) : undefined, 'teal'],
      )
    } else if (stage === 'quit') {
      q.para(
        this.duel
          ? '确认结束本次双人切磋吗？'
          : this.host
            ? '房主离开会解散小队，确认结束吗？'
            : this.connectedBefore
              ? '离开会结束本局协作，确认离开吗？'
              : '确定离开这支小队吗？',
        brown,
        16,
        true,
      )
      q.footer(
        ['留在小队', () => this.go('room'), 'teal'],
        [
          '确认离开',
          () => {
            this.stop()
            g.close()
          },
          'red',
        ],
      )
    } else if (stage === 'clear') {
      const coin = this.mode === 'split' ? 60 : this.route === 'short' ? 95 : 75
      q.card(
        pieces[teamInfo[this.mode].reward].art,
        '三人通关 · 协作成功',
        '获得「' + pieces[teamInfo[this.mode].reward].name + '」',
      )
      q.para('金币 +' + coin + '    经验 +50', aqua, 19, true, true)
      if (this.info.includes('未确认')) q.para(this.info, brown, 14, true)
      q.footer(['返回学院', () => this.back(), 'teal'])
    } else {
      const all = !this.duelMode && this.everyone.every(Boolean),
        info = teamInfo[this.mode]
      if (!all) {
        q.row(68, (x, y, w, h) => {
          p.box(x, y, w, h, 14, p.grad(y, h, '#326578', '#1a4056'), '#d5a857', 1.5)
          p.label('房间码', x + 14, y + 17, 13, '#ffe4a3', 'left')
          p.label(this.code.split('').join(' '), x + 14, y + 43, 23, cream, 'left', true, w - 122)
          p.btn(x + w - 109, y + 12, 97, 43, '邀请同学', () => this.share(), 'teal')
        })
      }
      if (this.duelMode) {
        q.card(23, '等待好友加入', '将房间码告诉好友，双方准备后同时出发。')
        q.footer(['解散房间', () => this.back(), 'paper'])
        return q
      }
      q.head(
        all ? info.name : '等待同学加入',
        all
          ? this.done.filter(Boolean).length + ' / 3 完成'
          : this.everyone.filter(Boolean).length + ' / 3 人',
      )
      for (let i = 0; i < 3; i++) {
        const mine = i === this.seat,
          ok = this.done[i],
          here = this.everyone[i]
        const tag = !here
          ? '空位'
          : ok
            ? '完成'
            : !all
              ? '已加入'
              : !this.ready(i)
                ? '等交棒'
                : mine
                  ? '我的任务'
                  : '作答中'
        q.card(
          here ? [16, 17, 18][i] : 22,
          labels[i] + (mine ? ' · 我' : ''),
          info.jobs[i],
          undefined,
          tag,
          ok ? 'teal' : mine ? 'honey' : 'quiet',
          56,
        )
      }
      const choose = all && this.mode === 'relay' && !this.done[0] && this.seat === 0
      if (choose) {
        q.actions([
          [
            '近路 · 95 金币',
            () => {
              this.choice = 'short'
            },
            this.choice === 'short' ? 'honey' : 'paper',
          ],
          [
            '绕路 · 75 金币',
            () => {
              this.choice = 'long'
            },
            this.choice === 'long' ? 'honey' : 'paper',
          ],
        ])
        q.para('走近路，第二棒要挑战进阶题。')
      } else if (all)
        q.para(
          this.mode === 'split'
            ? '三人各答对一题，每人获得 60 金币。'
            : this.route === 'short'
              ? '近路 · 第二棒挑战进阶题，每人可得 95 金币。'
              : this.route === 'long'
                ? '绕路 · 依次交棒，每人可得 75 金币。'
                : '等待队长选路线，依次交棒。',
          navy,
          14,
          true,
        )
      if (this.info) q.para(this.info, brown, 14, true)
      const wait = !all
        ? '等待队友'
        : this.done[this.seat]
          ? '已完成'
          : this.submitted
            ? '同步中…'
            : !this.ready(this.seat)
              ? '等待交棒'
              : choose && !this.choice
                ? '先选路线'
                : ''
      q.footer(
        ['离开', this.receipts ? undefined : () => this.back(), 'paper'],
        [wait || '开始我的任务', wait ? undefined : () => g.send({ k: 'ask', purpose: 'team' }), 'teal'],
      )
    }
    return q
  }
}
