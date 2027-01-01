export async function inviteCard(
  code: string,
  load: (signal: AbortSignal) => Promise<{ link: string; qr: string; local?: boolean }>,
  publicRoom = false,
  mini = false,
) {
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
    const data = await load(timer.signal)
    if (!dialog.open) return
    if (data.local) note.textContent = '仅本机体验 · 其他窗口可输入队伍码'
    else {
      img.src = data.qr
      img.hidden = false
      note.textContent = publicRoom ? '扫码或输入六位码加入' : '同一 Wi-Fi 扫码，确认加入小队'
    }
    input.value = mini ? code : data.link
    if (mini) {
      copy.textContent = '复制房间码'
      input.setAttribute('aria-label', '房间码')
    }
    copy.hidden = false
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(input.value)
        note.textContent = mini ? '房间码已复制' : '邀请链接已复制'
      } catch {
        input.hidden = false
        input.focus()
        input.select()
        input.setSelectionRange(0, input.value.length)
        note.textContent = '已选中，长按复制'
      }
    }
  } catch {
    note.textContent = '请告诉同学上方六位码'
  } finally {
    clearTimeout(timeout)
  }
}
