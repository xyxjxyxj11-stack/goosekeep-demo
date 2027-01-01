# 鹅堡学院 · Goosekeep Academy

[可玩版本档案](https://xyxjxyxj11-stack.github.io/goosekeep-demo/versions/) · [联机运行说明](https://github.com/xyxjxyxj11-stack/goosekeep-demo/blob/source/DEPLOY.md)

建造时看亮起的落点，出征时沿着高亮路线看下一站。实线走到下一个停靠点，虚线表示之后的路线，确认后才出发。机关触发与答题结果有独立的视觉反馈。

[在线试玩](https://xyxjxyxj11-stack.github.io/goosekeep-demo/) · [热气球巡游](https://xyxjxyxj11-stack.github.io/goosekeep-demo/?tour=1) · [下载旧版 0.3.0 工程](https://github.com/xyxjxyxj11-stack/goosekeep-demo/raw/refs/heads/main/Goosekeep-0.3.0.zip) · [部署指南](DEPLOY.md)

建造一座 9 × 9 的海岛城堡，带一队鹅闯金库、夺校旗。游戏把 A Level 数学、物理、化学、生物、会计和经济练习融入攻城和建筑解锁。网页试玩免费，进度保存在当前浏览器。

## 好友联机

在[网页](https://xyxjxyxj11-stack.github.io/goosekeep-demo/)主城点「联机」。一人建房，其他人在同一款游戏中点「输入房间码」或扫码。可以分别用学校 Wi-Fi 和手机流量。

- **双人攻城**　双方都点「同意并准备」才交换本局城图和星数，同时攻城。仅作切磋，不扣金币，不变更原来的攻防设置。
- **三人分工**　三人各答对一题即可通关，顺序不限。每人获得 60 金币、50 经验和副本图纸。
- **三人接力**　按入房顺序交棒。近路的第二棒需做进阶题，每人奖励 95 金币，绕路奖励 75 金币，均有 50 经验和副本图纸。

选科与当局作答会传给三人小队的房主核对。资料、错题与本机存档由各自设备保管。实时房请等到结算再关闭，跨天的异步任务仍用「更多 → 小队」或教室版。

## 第一次玩

- 点「出征」找红顶金库。开库后可以结算，也可以答题夺旗、带旗回城挑战三星。
- 点「建造」为金库设计防线。到「更多 → 试防」看电脑怎样绕过机关，从「防守分析」直接定位建议补墙的位置。
- 在「学院 → 调整选科」选择 AS 或 A2 单元，答题时可以查看中文。查看[当前源码和玩法](https://github.com/xyxjxyxj11-stack/goosekeep-demo/tree/source)及[题库导入说明](https://github.com/xyxjxyxj11-stack/goosekeep-demo/blob/source/tools/题库导入.md)。

## 历史存档 0.3.0

| 用途 | 材料 | 使用方式 |
| --- | --- | --- |
| 二次开发或部署交接 | [完整工程 ZIP，约 19 MB](https://github.com/xyxjxyxj11-stack/goosekeep-demo/raw/refs/heads/main/Goosekeep-0.3.0.zip) | 解压后先看 `DEPLOY.md`。含客户端和服务端源码、题库、3D 模型、测试、依赖锁文件及各端构建产物 |
| 只发布网页 | [静态站点 ZIP](https://github.com/xyxjxyxj11-stack/goosekeep-demo/raw/refs/heads/main/Goosekeep-Pages-0.3.0.zip) | 将解压后的 `index.html` 与 `.nojekyll` 放入静态托管目录 |
| 微信小游戏调试 | [小游戏工程 ZIP](https://github.com/xyxjxyxj11-stack/goosekeep-demo/raw/refs/heads/main/Goosekeep-WeChat-0.3.0.zip) | 解压后按「小游戏」导入微信开发者工具，使用本地配置 |

在 Mac 上解压完整工程后，可以双击 `dist/index.html` 离线体验。打开终端并进入解压后的工程目录，运行 `node dist/server.cjs` 可启动本机测试服，需要 Node.js 24。[校验文件](SHA256SUMS.txt)列出了三个 ZIP 的 SHA-256。

## 在线查看源码

当前分支 `main` 用于网页试玩和下载。[source 分支](https://github.com/xyxjxyxj11-stack/goosekeep-demo/tree/source)保存按目录展开的项目文件，另含早期概念原画。也可单独下载 [source 分支存档](https://github.com/xyxjxyxj11-stack/goosekeep-demo/archive/refs/heads/source.zip)。

```sh
git clone --branch source --single-branch https://github.com/xyxjxyxj11-stack/goosekeep-demo.git goosekeep
cd goosekeep
```

[部署指南](DEPLOY.md)中列有构建命令与验收步骤。开发测试服供本机或可信局域网使用。公开网页提供好友联机，微信小游戏尚需真机调试和上线准备。题库为原创练习内容，含参考答案和解析，与考试局无隶属关系。
