import qrcode from 'qrcode-generator'
// Only addresses supplied by successful, private IPv4 listeners are encoded.
// No session key, invite, player ID or learning data is ever put into a QR.
export function lobby(addresses:readonly string[],port:number,lan:boolean){
  const links=addresses.map(addr=>{
    const url='http://'+addr+'/'
    const qr=qrcode(0,'M');qr.addData(url);qr.make()
    return '<article>'+qr.createSvgTag({cellSize:7,margin:28,scalable:true})+'<strong>'+url+'</strong></article>'
  }).join('')
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>鹅堡学院 · 同网试玩</title><style>body{margin:0;padding:5vh 24px;background:linear-gradient(150deg,#123957,#1e827a);min-height:100vh;box-sizing:border-box;color:#fff9dc;text-align:center;line-height:1.7;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}main{margin:auto;max-width:840px}h1{font-weight:900;font-size:clamp(27px,5vw,40px);margin:6px}b{color:#ffd372}section{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:20px;margin:24px auto}article{display:grid;gap:10px;max-width:260px;padding:12px 12px 16px;border:3px solid #ffd886;border-radius:22px;background:#fff9ec;color:#123957;box-shadow:0 6px 0 #a26a37;word-break:break-all}svg{width:100%;border-radius:12px}a{display:inline-block;margin-top:20px;padding:12px 36px;border-radius:16px;background:#ffce54;border:2px solid #ffe294;color:#5d2c18;text-decoration:none;font-weight:800;box-shadow:0 4px 0 #bb6329}p{margin:14px auto;max-width:640px}small{color:#c9edeb}</style>'+
    '<main><b>鹅堡学院</b><h1>邀请同学一起试玩</h1>'+
    (links?'<p>让手机或平板和这台电脑连上同一个可信 Wi-Fi，用系统相机扫码，或在浏览器输入下方地址。设备较多时，请选择与手机处于同一网段的地址。</p><section>'+links+'</section>'+
      '<p>每位同学在自己的设备上进入「小队」，用六位队伍码合作。想要互相攻城，请双方在「出征 → 玩家攻城」中开启攻防。</p>':
      '<p>'+(lan?'没有找到可用的局域网地址。连好 Wi-Fi 后，请重新打开 lan.cmd。':'当前服务仅限这台电脑使用。若要让手机和平板加入，请先关闭当前服务，再启动 lan.cmd。')+'</p>')+
    '<a href="http://127.0.0.1:'+port+'/">在这台电脑上开始游戏</a>'+
    '<p><small>本地开发测试使用 HTTP。仅在可信的私人网络中试玩。关闭服务窗口即停止连接，存档会保留在电脑上。</small></p></main></html>'
}
