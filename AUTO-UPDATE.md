在本机 source 分支编辑源码，git commit 后自动从已提交文件构建，使用 git push 同时推送 source、main。main 仅用于发布，请勿手工编辑。失败时修复后执行 bash .hooks/post-commit 再 git push。检查部署地址加 ?update=check 对应的提交号。更新仅覆盖静态网页版。
新克隆需先 git switch source，安装项目依赖，然后执行
```
chmod +x .hooks/post-commit .hooks/pre-push
git config core.hooksPath .hooks
git config --replace-all remote.origin.push refs/heads/source:refs/heads/source
git config --add remote.origin.push refs/heads/main:refs/heads/main
```
