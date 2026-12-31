import { remote, Sender, Storage } from './client'
import type { App } from './app'

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
function ticket() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join(
    '',
  )
}

// This module is eliminated from the static preview. A page served by the
// classroom always keeps its network identity, including during a Wi-Fi loss.
export async function classroom(store: Storage) {
  if (!/^https?:$/.test(location.protocol)) return null
  const hosted = !!document.querySelector('meta[name=goose-lan]')
  if (!hosted) {
    try {
      const check = await fetch('./health', { cache: 'no-store' })
      if (!check.ok || (await check.json()).ok !== true) return null
    } catch {
      return null
    }
  }
  let app: App | undefined,
    token = '',
    cursor = '',
    timer = 0
  let pending: AbortController | undefined,
    hidden = false,
    stale = false,
    backoff = 0
  let warning: HTMLElement | undefined
  function alert(down: boolean) {
    if (!down) {
      warning?.remove()
      warning = undefined
      return
    }
    if (warning || !app?.view) return
    warning = document.createElement('div')
    warning.setAttribute('role', 'status')
    warning.textContent = '正在重连学院 · 保留当前进度'
    warning.style.cssText =
      'position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:20;pointer-events:none;white-space:nowrap;padding:9px 15px;border-radius:20px;background:#163d53;color:#ffdc86;font:600 14px system-ui'
    document.body.appendChild(warning)
  }
  const post: Sender = async (url, body, auth) => {
    const request = JSON.stringify({ ...body, ...(hosted ? { receipt: ticket() } : {}) })
    // Only retry against a server that provides idempotent receipts.
    for (let i = 0; ; i++) {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), hosted ? 4200 : 8000)
      try {
        const r = await fetch('.' + url, {
          signal: controller.signal,
          method: 'POST',
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            ...(auth ? { Authorization: 'Bearer ' + auth } : {}),
          },
          body: request,
        })
        const result = await r.json()
        if (!r.ok && !result.error) throw Error()
        if (result.cursor) {
          token = result.token || auth
          cursor = result.cursor
          stale = false
          backoff = 0
          alert(false)
          const share = document.querySelector<HTMLDialogElement>('#goose-invite')
          if (share?.open) {
            const team = result.view?.team
            if (share.dataset.team !== team?.code || !team?.members?.includes(null)) {
              share.close()
              if (team?.members?.every(Boolean)) app?.say('队友已到齐')
            }
          }
          schedule()
        }
        return result
      } catch {
        alert(true)
        if (!hosted || i === 2) {
          stale = true
          schedule(800)
          throw Error('连接中断，请检查教室 Wi-Fi')
        }
        await pause(250 * (i + 1))
      } finally {
        clearTimeout(timeout)
      }
    }
  }
  const client = remote(store, '/api', post)
  function schedule(delay = 50) {
    window.clearTimeout(timer)
    if (!pending && !hidden && token && cursor) timer = window.setTimeout(listen, delay)
  }
  async function listen() {
    if (pending || !app || hidden || !token || !cursor) return
    if (stale) {
      // A teammate finishing must never cover a student's quiz, erase a
      // drag, cancel a replay or race a spending command.
      if (
        app.busy ||
        app.drag ||
        app.pinch ||
        app.motion ||
        app.editor ||
        app.replay ||
        app.page === 'quiz' ||
        app.page === 'feedback'
      ) {
        schedule(350)
        return
      }
      await app.send({ k: 'sync' }, undefined, true)
      schedule(stale ? 1400 : 60)
      return
    }
    const since = cursor,
      controller = (pending = new AbortController())
    const timeout = window.setTimeout(() => controller.abort(), 22000)
    try {
      const r = await fetch('./events', {
        method: 'POST',
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ since }),
      })
      if (!r.ok) throw Error()
      const result = await r.json()
      if (since === cursor && result.changed) stale = true
      alert(false)
      backoff = 0
    } catch {
      if (!hidden) {
        backoff = Math.min(4500, backoff * 2 + 250)
        if (backoff >= 750) alert(true)
      }
    } finally {
      window.clearTimeout(timeout)
      pending = undefined
      schedule(backoff || 70)
    }
  }
  function bind(g: App) {
    app = g
    if (!hosted) return
    client.live = true
    client.invite = (code) => void invite(g, code)
    function suspend() {
      hidden = true
      window.clearTimeout(timer)
      pending?.abort()
    }
    function resume() {
      hidden = document.hidden
      if (!hidden) {
        backoff = 0
        schedule(50)
      }
    }
    window.addEventListener('pagehide', suspend)
    window.addEventListener('pageshow', resume)
    document.addEventListener('visibilitychange', () => (document.hidden ? suspend() : resume()))
    window.addEventListener('offline', () => {
      alert(true)
      suspend()
    })
    window.addEventListener('online', () => {
      stale = true
      resume()
    })
    window.addEventListener('paste', (e) => {
      if (g.page !== 'pad' || g.purpose !== 'join' || g.busy) return
      const raw = (e.clipboardData?.getData('text/plain') || '').trim().normalize('NFKC')
      const code = raw.split('#team=').at(-1)?.replace(/[\s-]/g, '') || ''
      if (/^\d{6}$/.test(code)) {
        g.digits = code
        g.live()
        e.preventDefault()
      }
    })
    function invitation() {
      const id = location.hash.match(/^#team=(\d{6})$/)?.[1]
      if (id || location.hash === '#squad') g.teamInvite = id || 'squad'
      else return
      history.replaceState(null, '', location.pathname + location.search)
      g.offerTeam()
    }
    invitation()
    window.addEventListener('hashchange', invitation)
  }
  return { client, bind }
}
async function invite(g: App, code: string) {
  if (document.querySelector('#goose-invite') || !/^\d{6}$/.test(code)) return
  const dialog = document.createElement('dialog')
  dialog.id = 'goose-invite'
  dialog.dataset.team = code
  dialog.setAttribute('aria-label', '邀请同学')
  dialog.innerHTML =
    '<style>' +
    '#goose-invite{color-scheme:light;box-sizing:border-box;width:min(92vw,360px);max-height:92vh;max-height:92dvh;overflow:auto;overscroll-behavior:contain;background:#fff5d9;color:#173c52;border:3px solid #dca950;border-radius:24px;padding:18px;text-align:center;margin:auto;font:16px/1.5 system-ui,"PingFang SC",sans-serif;touch-action:auto}' +
    '#goose-invite::backdrop{background:#051f32c9}#goose-invite *{touch-action:auto;box-sizing:border-box;margin:0;font:inherit}' +
    '#goose-invite img{background:#fff;width:min(100%,36vh,245px);border-radius:10px;display:block;margin:10px auto 2px}#goose-invite [hidden]{display:none}' +
    '#goose-invite h2{font-size:21px;font-weight:bold}#goose-invite output{display:block;font:750 32px/1.4 ui-monospace,monospace;letter-spacing:.16em;text-indent:.16em;user-select:text;-webkit-user-select:text}' +
    '#goose-invite input{font-size:14px;width:100%;border:1px solid #c39859;border-radius:7px;padding:6px;user-select:text;-webkit-user-select:text}' +
    '#goose-invite p{font-size:14px;color:#386357;margin:5px auto 10px}#goose-invite footer{display:flex;gap:8px}' +
    '#goose-invite button{border:none;border-radius:12px;flex:1;cursor:pointer;min-height:46px;background:#19776e;color:white;font-weight:650}#goose-invite button:last-child{background:#f5c662;color:#563418}</style>' +
    '<h2>邀请同学入队</h2><img hidden alt="队伍二维码"><output></output><p role="status">正在生成邀请…</p>' +
    '<input aria-label="小队邀请链接" readonly hidden><footer><button hidden>复制链接</button><button>返回小队</button></footer>'
  document.body.appendChild(dialog)
  const img = dialog.querySelector('img')!,
    out = dialog.querySelector('output')!,
    input = dialog.querySelector('input')!
  const note = dialog.querySelector('p')!,
    [copy, close] = dialog.querySelectorAll('button')
  out.value = code
  close.onclick = () => dialog.close()
  dialog.onclose = () => dialog.remove()
  dialog.onkeydown = (e) => e.stopPropagation()
  dialog.showModal()
  const timer = new AbortController()
  const timeout = setTimeout(() => timer.abort(), 4200)
  try {
    const r = await fetch('./invite/' + code, { signal: timer.signal, cache: 'no-store' })
    const data = await r.json()
    if (!r.ok || !dialog.open || g.view.team?.code !== code) throw Error()
    if (data.local) note.textContent = '仅本机体验 · 其他窗口可输入队伍码'
    else {
      img.src = data.qr
      img.hidden = false
      note.textContent = '同一 Wi-Fi 扫码，确认加入小队'
    }
    input.value = data.link
    copy.hidden = false
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(input.value)
        note.textContent = '邀请链接已复制'
      } catch {
        input.hidden = false
        input.focus()
        input.select()
        input.setSelectionRange(0, input.value.length)
        note.textContent = '链接已选中，长按复制'
      }
    }
  } catch {
    note.textContent = '请在小队页面输入上方六位码'
  } finally {
    clearTimeout(timeout)
  }
}
