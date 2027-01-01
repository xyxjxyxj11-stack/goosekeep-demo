# 鹅堡学院 0.8.0 部署指南

[在线试玩](https://xyxjxyxj11-stack.github.io/goosekeep-demo/) · [热气球巡游](https://xyxjxyxj11-stack.github.io/goosekeep-demo/?tour=1) · [玩法与工程说明](README.md)

## 三款游戏共用的局域网入口

[联机教室](https://github.com/xyxjxyxj11-stack/northport-demo/tree/v3.6.0/classroom)整合了组队邀请、房间人数与投屏。独立运行本项目时使用原来的数据目录。若需在联机教室延续已有进度，先停服备份，再用环境变量 `GOOSE_DATA` 指向该目录。同一目录只启动一个服务。

## 先选交付目标

| 目标 | 要用的内容 | 如何启动 |
| --- | --- | --- |
| 公开试玩 | `release/pages/` | 将目录里的 `index.html` 和 `.nojekyll` 放入静态站点发布目录 |
| 在 Mac 上体验 | `dist/index.html` | 解压后双击，或在工程根目录执行 `open dist/index.html` |
| 同一台电脑或可信局域网多人测试 | `dist/` | 使用 Node.js 24 运行下方测试服命令 |
| 微信小游戏调试 | `dist/wechat/` | 在微信开发者工具中按「小游戏」导入 |
| 修改规则、模型或题库 | 工程源码和锁文件 | 按下方命令安装依赖并构建 |

## 好友联机

在[网页](https://xyxjxyxj11-stack.github.io/goosekeep-demo/)主城点「联机」。一人建房，其他人在同一款游戏中点「输入房间码」或扫码。可以分别用学校 Wi-Fi 和手机流量。

- **双人攻城**　双方都点「同意并准备」才交换本局城图和星数，同时攻城。仅作切磋，不扣金币，不变更原来的攻防设置。
- **三人分工**　三人各答对一题即可通关，顺序不限。每人获得 60 金币、50 经验和副本图纸。
- **三人接力**　按入房顺序交棒。近路的第二棒需做进阶题，每人奖励 95 金币，绕路奖励 75 金币，均有 50 经验和副本图纸。

选科与当局作答会传给三人小队的房主核对。资料、错题与本机存档由各自设备保管。实时房请等到结算再关闭，跨天的异步任务仍用「更多 → 小队」或教室版。

房间使用临时凭证。通过 HTTPS 传输时，游戏在两台设备上用 Web Crypto 的 ECDH（P-256）和 AES-GCM 加密消息，服务器保存短期密文队列。能在同一网络直连时自动尝试 WebRTC。建房服务不可达时，支持直连的浏览器还会尝试 PeerJS 公共配对。服务端会处理网络地址，直连也会向对方交换连接信息。房间码只分享给熟人。房主请保持前台，切换网络后稍等片刻。

[检查联机服务](https://al-study-rooms-xyxj.beautifullapis2.chatgpt.site/) · 自动更新入口需要能访问原来的 GitHub Pages 更新源和联机服务。网页嵌入微信时，优先在同一款游戏内使用六位码。扫码打开的是网页邀请。转发小程序卡片是否保留房间码，取决于外层页面的分享实现。

自动更新网页中已配置联机地址。若宿主另设内容安全策略，请允许房间服务、原来的 GitHub Pages 更新源和备用配对地址 `wss://0.peerjs.com`。自行托管需启用 HTTPS。双击本地文件仍使用原来的单机模式。

## 公开静态试玩

1. 在解压后的工程里找到 `release/pages/index.html`。这个网页已经内嵌了图片、音效、题库和前端代码，无需安装依赖。单独收到 Pages 压缩包时，解压后用最外层的 `index.html`。
2. 先保留目标站点的旧文件。把 **发布目录内的文件** 传到网站目标路径。网站首页和子目录均可。使用 GitHub Pages 时保留隐藏文件 `.nojekyll`。不用把整个工程设为网站根目录。
3. 用浏览器打开部署地址。用全新的浏览器会话再打开带 `?tour=1` 的地址，检查热气球飞行和夜景。已有进度时会先恢复未完成的战斗或答题。WebGL 不可用或选择省电模式时，观景会隐藏。
4. 走一遍「学院 → 混合练习」和「出征 → 早八面包镇 → 金库 → 出发」，刷新检查答题进度和一星战局。若要回滚，恢复旧发布目录即可。

网页进度保存在当前浏览器中。换设备、换站点域名或清除网站数据后，旧存档不会自动转移。同机可切换城主。题库随客户端分发，适合练习。

## 从源码重建

在含 `package.json` 的目录中操作。建议用 Node.js 24 和 pnpm 11.25.0。macOS、Linux 可用下列命令。Windows 下可将 `pnpm` 换成 `pnpm.cmd`。

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run build
pnpm test
pnpm run pages
```

`build` 输出离线网页、测试服、微信工程和 `review/index.html` 题库审校页。`pages` 重新生成公开试玩文件。原始资源位于 `art/diorama/`，常规构建不需要重画或安装建模软件。切换设备时在新机器上安装依赖，避免复制其他系统的 `node_modules`。

浏览器测试需要本机 Chrome 或 Edge。Mac 上可使用默认安装的 Google Chrome，其他安装位置可通过 `GOOSE_BROWSER` 指定浏览器可执行文件。完成上面的构建后可运行以下检查。

```sh
pnpm run smoke
pnpm run test:menu
pnpm run test:pages
pnpm run test:3d
```

## 多人测试服

工程随包提供已打包的 Node.js 服务。启动预编译版只需要 Node.js 24，默认监听本机。

```sh
node dist/server.cjs
```

打开 [本机游戏](http://127.0.0.1:8787/)，[健康检查](http://127.0.0.1:8787/health) 应返回 `{"ok":true}`。按 Ctrl+C 停止。在可信私人局域网演示多人玩法时，停止前一个进程后执行下方命令，在主机打开 [邀请页](http://127.0.0.1:8787/join)。

```sh
node dist/server.cjs --lan
```

`PORT` 可指定端口。`GOOSE_DATA` 可指定数据目录，默认使用 `.local/`。升级测试服前先停止进程并备份该目录。数据库、玩家身份和私有配置请留在本机，交付包不含这些数据。

当前测试服使用 HTTP、匿名测试身份和本地 SQLite，仅供可信网络内部演示。**请勿直接暴露到公网。** 公开网页的临时好友房独立运行。局域网测试服的数据和接口只保留在内网。

## 发布和历史版本

在有完整历史的源码仓库中，保留本地 `source` 和 `main` 两个分支。首次设置可运行 `git config core.hooksPath .hooks`。在 `source` 改好版本、测试并提交后，钩子会在独立目录用已提交源码重建静态页，核对旧清单与网页字节，再把新网页、更新清单和历史入口写到本地 `main`。只有推送后，线上版本才会变化。

发布前运行 `bash .hooks/post-commit check`。若上一次构建失败，修复后重新运行 `bash .hooks/post-commit`。核对两个分支后用 `git push --atomic origin source main` 一次推送。正式发布时，给源码提交创建相应的附注标签并一起推送。不要强制推送或移动已发布标签。

`versions/` 保存已有更新清单对应的历次原版网页。同域可能共用本机存档，试旧版建议用隐私窗口。独立部署的自动更新入口继续读取根目录的 `game-update.json`。

## 微信工程

默认使用 `touristappid` 和本机存档。需要修改时，在自己的开发环境配置 `wechat/project.config.json` 和 `wechat/config.js` 后重建。不要提交实际凭据。现阶段只做过浏览器接口模拟，微信开发者工具、手机真机与正式上架流程仍需单独验证。
