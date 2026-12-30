# 保留旧版并更新静态试玩页

在 `source` 编辑代码、更新版本并验证。执行 `git commit` 后，本机钩子用已提交的源码构建 `main` 发布页、`game-update.json` 和 `versions/`。若构建失败，修复后运行 `bash .hooks/post-commit`。推送前请检查 `bash .hooks/post-commit check`。正式发布用 `git push --atomic origin source main`，有版本标签时把对应标签和分支一起推送。

原试玩链接直接提供新网页。部署过自动更新入口的站点可在入口地址后加 `?update=check` 核对源码提交号。此入口只更新静态游戏，联机服务与微信工程需各自发布。可玩旧版由原文件生成，存档注意事项和发布流程见 [DEPLOY.md](DEPLOY.md)。

首次克隆时请保留完整 Git 历史，确认本地 `main` 与远端同步，切换到 `source` 并安装项目依赖，然后执行下列命令。
```
chmod +x .hooks/post-commit .hooks/pre-push
git config core.hooksPath .hooks
git config --replace-all remote.origin.push refs/heads/source:refs/heads/source
git config --add remote.origin.push refs/heads/main:refs/heads/main
```
