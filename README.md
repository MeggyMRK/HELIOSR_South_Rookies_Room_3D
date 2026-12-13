# HELIOSR South Rookies Room

アキラ・ウィルの部屋へ...

[进入房间](https://south-rookies-room.ismailaolveira.chatgpt.site) · [下载离线网页](offline/loft.html) · [观看 CG 短片](media/South-Rookies-Room.mp4) · [手机版短片](media/South-Rookies-Room-Mobile.mp4)

![房间实景](media/room.jpg)

参考了游戏截图和日月王子的花前，基本把内饰都做好了。
网页默认显示日文，可切换到中文。点开画面中的问号可以查看操作说明。

## 离线游玩

将 [loft.html](offline/loft.html) 下载到电脑后，用支持 WebGL 2 的浏览器打开。无需安装依赖。手机上推荐直接访问[在线版](https://south-rookies-room.ismailaolveira.chatgpt.site)。

## 从源码构建

在仓库根目录使用 Node.js 和 npm 运行以下命令。

~~~cmd
npm ci
npm run build
~~~

- `src/` 包含 Three.js 场景、界面模板和图标。
- `build.cjs` 处理日中双语界面、移动端适配和打包。
- `docs/` 是可部署到静态服务器的网页。`offline/loft.html` 是独立运行的单文件版本。
- `media/` 收录房间截图、两种大小的 CG 成片和[片尾定格「皆で一緒！」](media/Minna-de-issho.jpg)。

## 创作

GPT6.3Astra 高
2026/12/13：短片同步公开在bilibili：BV15TCCzzEn3
请随意游玩，后续更新south客厅

项目使用 Three.js，许可声明保留在打包文件中。
