# 鹅堡学院 3D 素材

游戏直接用 [TypeScript 模型代码](../../src/art3d) 生成几何网格。模型使用右手坐标系，Y 轴向上，Z 轴正方向朝向码头。场景内一个单位代表一格。材质采用顶点色。

## 在 3D 软件里打开

- [海岛主城](Goosekeep-Island.glb) 还原初始地图。地形、码头、风车叶片、主堡、船和鹅都可单独选择。重复出现的树木等复用网格。导出时将远海换成圆形底座并把灯塔移近，方便完整查看。
- [素材集](Goosekeep-Collection.glb) 把 56 件建筑、角色、道具与海岛装饰排成 8 列 7 行。每件都有中文节点名，可独立移动、复制或导出。为便于浏览，陈列时统一了外接尺寸，导入游戏场景请自行调回合适比例。
- 海岛 GLB 内置「环岛巡游」动画，时长 26 秒，含 55 条动画轨道。导入后在时间轴上点播放，可以看到热气球、海鸥、风车、巡游的小鹅、帆船、炊烟和喷泉。海鸥翅膀、鹅脚和旗帜使用形态键。独立素材集为静态模型。
- 文件采用 glTF 2.0 二进制格式，颜色保存在 `COLOR_0` 属性里。用 Blender 导入后，可切到材质预览模式观察颜色。游戏的实时海浪、灯光、粒子和跟随镜头仅在游戏里呈现。

![默认主城模型](../../docs/3d-island.png)
![整套模型](../../docs/3d-models.png)

## 修改后重新生成

建筑在 [village.ts](../../src/art3d/village.ts)，地形、灯塔和船只在 [island.ts](../../src/art3d/island.ts)，角色与小装饰在 [craft.ts](../../src/art3d/craft.ts)，道具在 [collectibles.ts](../../src/art3d/collectibles.ts)。[actors.ts](../../src/art3d/actors.ts) 创建热气球与海鸥等模型。[scene.ts](../../src/art3d/scene.ts) 管理布局和巡游轨迹。[motion.ts](../../src/ui/motion.ts) 负责攻城跟拍及建筑落地。[renderer.ts](../../src/art3d/renderer.ts) 和 [shaders.ts](../../src/art3d/shaders.ts) 负责 WebGL 绘制。

在项目根目录运行以下命令。建议先另存手工修改过的 GLB，导出脚本会刷新这里的文件。

```powershell
pnpm.cmd run models
pnpm.cmd run art
pnpm.cmd run pages
pnpm.cmd run test:3d
```

小游戏和网页内置三份压缩图像。miniatures 是 8 列、每格 224 像素的图集。lagoon 和 terrace 用于兼容画面。重绘需要支持 WebGL 的 Chrome 或 Edge。常规构建直接使用此目录中的 PNG。
