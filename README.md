# 鹅堡学院 · 0.8.0

[历代试玩](https://xyxjxyxj11-stack.github.io/goosekeep-demo/versions/) · [上一版 v0.7.0](https://xyxjxyxj11-stack.github.io/goosekeep-demo/versions/v0.7.0/)

建造时，光圈标出将要放下建筑的地块。出征时，沿着高亮路线看下一个停靠点。机关触发和答题结算都有独立的视觉反馈。选中目标后先看步数、机关和下一个停靠点，点出发才移动。两条路一样长时也能看清途中的差别。

[在线试玩](https://xyxjxyxj11-stack.github.io/goosekeep-demo/) · [乘热气球](https://xyxjxyxj11-stack.github.io/goosekeep-demo/?tour=1) · [部署指南与 Mac 使用方法](DEPLOY.md)

一款免费、无广告、无内购的建城策略游戏。你是鹅堡的城主。用自己的 A Level 科目解题、造城，找同学的真金库，或三人一起抢救一份快要交不出来的小组作业。

**先双击 [dist/index.html](dist/index.html) 即可玩。** 不用注册或安装依赖。与同学联机请打开网页或使用教室版。也有[纯文本试玩指南](dist/PLAY.txt)和[单独的题库审校页](review/index.html)。

![鹅堡学院桌面主城实跑截图](docs/desktop-home.png)

## 好友联机

在[网页](https://xyxjxyxj11-stack.github.io/goosekeep-demo/)主城点「联机」。一人建房，其他人在同一款游戏中点「输入房间码」或扫码。可以分别用学校 Wi-Fi 和手机流量。

- **双人攻城**　双方都点「同意并准备」才交换本局城图和星数，同时攻城。仅作切磋，不扣金币，不变更原来的攻防设置。
- **三人分工**　三人各答对一题即可通关，顺序不限。每人获得 60 金币、50 经验和副本图纸。
- **三人接力**　按入房顺序交棒。近路的第二棒需做进阶题，每人奖励 95 金币，绕路奖励 75 金币，均有 50 经验和副本图纸。

选科与当局作答会传给三人小队的房主核对。资料、错题与本机存档由各自设备保管。实时房请等到结算再关闭，跨天的异步任务仍用「更多 → 小队」或教室版。

## 环岛飞行

进入主城后，镜头会从海面上方转向城堡。点红白条纹的热气球，或点「观景 → 乘气球」，就能跟着飞行员绕岛。点「夜景」看气球点亮，点「下气球」退回观景。右上角的 × 返回主城。

![环岛飞行](docs/3d-flight.png)

网页地址后可加 `?tour=1` 直接进入飞行，例如[本机巡游](http://127.0.0.1:8796/?tour=1)。需要先启动本机预览。游戏会优先恢复正在进行的题目和攻城，不会因为打开巡游而打断存档。

## 逛逛你的 3D 主城

- 在主城左右滑动转动镜头，上下滑动改变俯仰。双指或鼠标滚轮可以缩放。放大后普通模式下拖动可平移地图。
- 点「观景」收起游戏菜单。用「环绕」让镜头绕岛一周，手动拖动就能接管镜头。点「夜景」看灯塔、城门和萤火虫。点「回正」找回城门，右上角退出。昼夜选择会保存在当前设备。
- 建造时建筑跟着手指抬起，松开会落入目标格。选路时固定视角方便对准 9×9 方格。出发后镜头会跟拍行进的鹅，到达时自动回正。手动放大后保留当前缩放。
- 想保持镜头静止，可在「设置」里关闭「动态镜头」，这也会关闭攻城跟拍。低性能设备可点「设置 → 画面 · 实时 3D」切换省电模式。设备无法使用 WebGL 时会自动使用同一批模型的预渲染图，照常建造和答题，观景功能会隐藏。

| 主城夜景 | 3D 素材 |
| --- | --- |
| ![夜景](docs/3d-night.png) | ![素材](docs/3d-models.png) |

[海岛场景](art/diorama/Goosekeep-Island.glb)和[56 件独立素材](art/diorama/Goosekeep-Collection.glb)可导入支持 glTF 2.0 顶点色的编辑器。海岛模型含 26 秒循环动画。素材集中的物件保持静态，便于单独选取。实时海面和昼夜灯光由游戏绘制。构建游戏无需复制这两份 GLB 文件。详见[模型说明](art/diorama/README.md)。

## 第一场冒险

1. 打开「学院 → 调整选科」，勾选自己真正学过的单元。默认每科第一个单元。普通练习答对得 24 金币，重练错题答对得 14 金币，学科进阶题答对得 30 金币。
2. 点「出征 → 早八面包镇」，在地图上点红顶金库预览路线，再点「出发」。每一步花 1 点行动力，每局 30 点。在空地上分段选路，可以主动避开机关。
3. 开真金库就有一星，即使用完最后一点也能获胜。想继续就去蓝顶主堡，三题答对两题可夺旗。带旗回南岸城门即得三星。冒险失败保留已得星级。
4. 试试到校徽格绕一圈。只有捡到校徽并三星撤离才能永久带回。第一枚解锁「逃课冠军旗」，集齐五岛解锁「校长荣誉章」。
5. 想设计自己的关卡，点「建造」。拖动建筑，或依次点原格与目标格。选「城墙」后按住划过草地。双指缩放地图，放大后可用「平移」。开「看路线」预览门到真金库的最少步数。保存前会检查金币和可通行性。

| 建造与路线 | 选路出征 | 英文题目 | 三星与校徽 |
| --- | --- | --- | --- |
| ![建造](docs/phone-layout.png) | ![选路](docs/phone-raid-route.png) | ![答题](docs/phone-quiz.png) | ![胜利](docs/phone-medal.png) |

## 玩法规则

| 目标 | 条件 | 系统基础奖励 |
| --- | --- | --- |
| 一星 | 打开真金库，无须答题 | 36 枚金币 |
| 二星 | 在主堡完成夺旗挑战 | 58 枚金币 |
| 三星 | 带旗回来 | 88 枚金币 |
| 首次攻破一座城 | 额外发放一次 | 加 24 枚 |
| 每岛首次带回校徽 | 三星撤离并持有该岛校徽 | 加 30 枚 |

每局另有两个应变机会，可以选择答题化解机关，或在开库前用一次侦察。侦察成功能标明真假金库并补给 2 点。遇到机关可以接受效果，把机会留给后面的路。全程走普通开库路线可以一题不答，夺旗需要至少答对两题。单局最多 5 次答题机会。

- **城防**　9 × 9 地图。城门固定在南岸，主堡、学院和真金库可搬移。每城最多三件稀有建筑。建造结算按新旧造价差计算，拆除原价返还。从「更多 → 试防」让电脑进攻已保存的布局。点「防守分析」查看路线，点「调整城防」定位建议格。试防不扣金币，每天首次阻止对手三星撤离可获 12 金币。
- **学科建筑**　同科进阶题累计答对两道，或在三人副本中指定该图纸，由第三名队员完成对应学科的进阶题。答错保留进度。没选这门课时，指定学科挑战使用该科第一个单元。
- **战报**　记录当时的布局版本、每次移动和机关结果，最多保留 20 场。可暂停、单步、调速和复仇。重建城堡不影响旧战报。
- **小恶作剧**　鹅王变小鸭、屋顶开花、插上鹅旗。每天最多生效一次，6 小时后恢复，也可手动关闭或复仇解除。人机关卡只在结算页展示。

| 图纸 | 特色 | 反制方法 |
| --- | --- | --- |
| 数学 · 莫比乌斯塔 | 退回刚走过的两格 | 绕路、答题，触发过后可再走 |
| 物理 · 牛顿违章建筑 | 接下来三步多耗行动力 | 预留 3 点或化解 |
| 化学 · 过期魔药屋 | 变成小黄鸭两步，步步加价 | 换路线或化解 |
| 会计 · 双重账本金库 | 伪装成真金库，走错收到欠条 | 侦察验真或预留 2 点 |
| 经济 · 通胀市集 | 下一座收费站额外涨价 3 点 | 绕开任一环节或化解 |
| 同学限定 | 攻破玩家城堡得监考鹅，分工得全员有贡献碑，接力得鸽王钟楼 | 首次触发可用应变机会 |

## 三种试玩方式

### 一台电脑直接玩

双击 [dist/index.html](dist/index.html)。可在「设置 → 切换城主」建立最多八位本机城主。每个存档都是独立进度，用三位城主可轮流完成异步协作。单机数据保存在浏览器本地，移动文件或更换浏览器可能改变读取位置。不要清理正在使用的存储。

### 同一局域网内多人试玩

也可从[联机教室](https://github.com/xyxjxyxj11-stack/northport-demo/tree/v3.6.0/classroom)直接打开小队。邀请时点「邀请同学」展示二维码，加入者扫码后确认。队员到齐自动收起邀请，交棒进度会自动同步。短暂断网后重试同一份答卷只结算一次。独立版的操作如下。

1. 电脑和手机或平板接入同一个可信的私人网络。Windows 双击 [dist/lan.cmd](dist/lan.cmd)，保持窗口打开。需要带内置 SQLite 的 Node.js，已用 24 版运行。脚本会检查 Codex 自带的 Node.js 和系统环境。
2. 电脑端的扫码页默认是 [本机邀请页](http://127.0.0.1:8787/join)。手机使用系统相机扫码或在浏览器输入页面显示的局域网地址。若 Windows 提示网络访问，按自己设备的安全规则处理。学校网络可能隔离不同设备，可换用个人热点。扫码进入浏览器测试版。
3. 每位同学用自己的设备或独立浏览器。交换六位**队伍码**组队，按六位**城主编号**找对手。双方都要在「出征 → 玩家攻城」主动开启攻防。出发后对手可以离线。匹配列表优先显示相近等级的城主。
4. 主动开启攻防后，守方被攻破时，系统每次最多回收其当日初始金币的 2%，整天所有攻方合计最多 5%。按北京时间自然日计算。攻方奖励独立按星级发放。对同一玩家同一天的后续胜利只记练习，不重复结赏。战报中可以屏蔽和保存本地反馈。
5. 联机数据默认保存在 `.local/goosekeep.sqlite`。客户端只保存随机测试身份。浏览器、访问地址或系统端口变化可能生成新身份。关闭服务窗口即可停止服务。只想让同一电脑的不同浏览器联机时，打开 [dist/start.cmd](dist/start.cmd)。

**开发服务的范围**　这是私有网络内的测试服务。使用 HTTP、匿名测试身份和单机 SQLite，无公网部署、实名系统或人工举报受理，反馈仅写入当前测试存档。为便于离线运行，网页含题库，不能用于正式考试或防作弊排名。请勿将本地服务映射到公网，勿分发存档、会话信息和私人配置。

### 微信小游戏工程

用微信开发者工具导入 [dist/wechat](dist/wechat)，项目类型为「小游戏」，入口是 `game.js`。默认在本机存档，`touristappid` 是占位值。开发工具要求有效的测试身份时，请在本地使用自己有权使用的测试 AppID。更改 [wechat/config.js](wechat/config.js) 或 [wechat/project.config.json](wechat/project.config.json) 后重新构建，避免直接修改会被覆盖的产物。联机配置要求完整测试 API 地址，默认留空。开发者工具和真机还需要按各自的域名、网络和身份条件验证。

目前验证到浏览器中的微信接口模拟，未在真实微信客户端验证。未注册、未备案、未提审、未公开上线。实时对战按约定留到后续版本。微信、离线网页、本地联机、开发预览分别存档。

## 三人协作

- **三人分工**　顺序不限，每人完成一道自己的题，三人各得 60 金币、50 经验和限定建筑。
- **三人接力**　第一棒选择路线，第二棒解决收费问题，第三棒完成接应。走近路时第二棒是进阶题，通关每人得 95 金币。绕路时第二棒答短题，通关每人得 75 金币。两条路线都发 50 经验与接力限定图纸。
- **额外图纸**　创建队伍时可选一科。由第 3 位入队者答对应进阶题，通关后所有贡献者都获得图纸。
- 未完成的队员可以主动让位，离线满 7 天后也允许替补。已完成的贡献会保留，即使自己先离队，也可在原队通关时得到奖励。测试服会在小队页定期同步，也可手动刷新。

## 六科内容与审校

原有 252 个模板，另有[六科共享练习](src/ial-extra.json)，共覆盖 33 个单元。题干可看中文，提交后提供中文解法。新增题目可使用[题库导入工具](tools/题库导入.md)。每个单元都有短题与进阶题，含实验数据题。题库面向练习，覆盖了下列单元的入口及样题。完整考点、长答题和评分标准仍需补充，尚未经各科教师逐题审校。

| 学科与考纲 | AS 阶段 | A2 阶段新增内容 |
| --- | --- | --- |
| [数学](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Mathematics/2018/Specification-and-Sample-Assessment/international-a-level-maths-spec.pdf) | P1、P2，另选 M1、S1 或 D1 | P3、P4，再按组合补一门应用单元 |
| [物理](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Physics/2018/Specification%20and%20Sample%20Assessment/9781446957783_IAL_Physics_Iss3.pdf#page=10) | U1–3，含实验技能 I | U4–6，含实验技能 II |
| [化学](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Chemistry/2018/Specification-and-Sample-Assessment/International-A-Level-Chemistry-Spec.pdf#page=9) | U1–3，含实验技能 I | U4–6，含实验技能 II |
| [会计](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Accounting/2015/specification-and-sample-assessments/pearson-edexcel-ial-accounting-specification.pdf#page=11) | U1 会计系统与成本核算 | U2 公司与管理会计 |
| 生物 | U1–3，含实验技能 I | U4–6，含实验技能 II |
| [经济](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Economics/2018/Specification-and-Sample-Assessment/International-A-Level-Economics-spec.pdf#page=12) | U1–2 市场与宏观经济 | U3–4 企业行为与全球经济 |

数学按[爱德思组合说明](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Mathematics/2018/Teaching-and-Learning-Materials/aggregation-rules-and-guidance.pdf#page=2)选择实际选修单元。游戏允许跨阶段复习，不负责判断考试报名组合。

打开 [review/index.html](review/index.html) 可查题、筛选、记录状态和导出审校备注。每个可变模板选取一组示例，修改备注不会直接改变游戏判题。题库源码在 [src/bank](src/bank)，按编号定位时，每个单元的旧版场景题位于 [campus.ts](src/bank/campus.ts)。保留旧题索引，防止错题记录错位。题目不来自官方试卷，项目与考试局无隶属关系。

## 开发和验证

技术栈为 TypeScript、WebGL 1、Canvas 2D、esbuild、Sharp、Node.js 内置 SQLite、Playwright。无需云服务和 API 密钥。源码包含 [Web 入口](src/web.ts)、[微信入口](src/wx.ts)、[游戏规则](src/core)、[场景与模型](src/art3d)、[画面与操作](src/ui)、[联机服务](server)。开发时使用 Node.js 24 和 pnpm 11。

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run build
pnpm.cmd run verify
```

| 命令 | 用途 |
| --- | --- |
| `pnpm.cmd run preview` | 本机预览离线模式，默认端口 8796 |
| `pnpm.cmd run dev` | 构建后启动同机测试服，默认端口 8787 |
| `node .\dist\server.cjs --lan` | 手动开启局域网模式 |
| `pnpm.cmd run review` | 重新生成题库审校页 |
| `pnpm.cmd run test` | 规则、地图、题库与存档检查 |
| `pnpm.cmd run smoke` | 浏览器操作、联机、微信接口模拟和审校页检查 |
| `pnpm.cmd run art` | 修改模型后，用支持 WebGL 的 Chrome 或 Edge 重绘图标、岛屿和海面 |
| `pnpm.cmd run models` | 从几何数据导出两个可编辑的 GLB 文件 |
| `pnpm.cmd run pages` | 构建可单机游玩和加入好友房的静态网页，输出到 release/pages |
| `pnpm.cmd run test:pages` | 在本机测试静态子路径、开库、重载读档。可设置 GOOSE_OLD_DEMO 指向旧版网页以测试升级 |
| `pnpm.cmd run test:3d` | 构建 pages 后检查模型、热气球、旋转点选、双指缩放、昼夜、图形恢复、未完战局及省电模式 |

浏览器测试优先用本机 Chrome 或 Edge，也可将 `GOOSE_BROWSER` 指向浏览器可执行文件。测试数据与截图在 `.work` 中。联机服务可用 `PORT` 和 `GOOSE_DATA` 指定端口及数据库目录。

[部署和验收步骤](DEPLOY.md) · [3D 素材制作](art/diorama/README.md) · [0.1 原画存档](art/PROMPTS.md) · [依赖许可](dist/NOTICE.txt)

微信适配参考 [画布](https://developers.weixin.qq.com/minigame/dev/api/render/canvas/wx.createCanvas.html)、[图片资源](https://developers.weixin.qq.com/minigame/dev/api/render/image/wx.createImage.html)、[窗口与安全区](https://developers.weixin.qq.com/minigame/dev/api/base/system/wx.getWindowInfo.html) 和 [工程配置](https://developers.weixin.qq.com/miniprogram/dev/devtools/projectconfig.html)。后续向公众发行前，需要重新核验当时的[小游戏接入要求](https://developers.weixin.qq.com/minigame/introduction/guide/)及相关规则。
