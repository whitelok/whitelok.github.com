# EZVideoRepair 页面维护

页面源码按用途和语言存放在 `src/pages/ezvideorepair/`。

- `product/` 存放产品介绍。
- `marketing/` 存放营销介绍。
- `privacy/` 存放隐私政策。
- `support/` 存放支持信息。

产品介绍页提供简体中文（`zh.html`）、繁体中文（`zh-hant.html`）、英文（`en.html`）、西班牙文（`es.html`）、法文（`fr.html`）、阿拉伯文（`ar.html`）、日文（`ja.html`）和德文（`de.html`）。隐私页同样提供八种语言，并分别说明官网版和 Mac App Store 版的数据处理方式。营销页提供简体中文、英文和西班牙文，支持页提供中英文。编辑时同步维护各语言的源码、页面链接和语言切换入口。阿拉伯语产品页使用从右到左的排版，版本号、型号和分辨率使用从左到右的顺序。

默认产品入口始终为简体中文的 `/ezvideorepair/`，默认隐私页为 `/ezvideorepair/privacy.html`。语言标签分别使用 `zh-Hans` 和 `zh-Hant`，两组页面的 `x-default` 均指向各自的简体中文版。产品目录与营销、支持页中的通用产品入口使用默认地址，无论访客的浏览器语言为何。各产品页的单个原生语言下拉框显示当前语言，用八种语言各自的名称列出公开地址。支持键盘与移动设备选择，无脚本时通过可展开的菜单访问静态链接。隐私页提供各语言的直接链接。用户可以手动切换语言，直接打开带语言后缀的地址可查看指定版本。

发布路径由 `src/routes.json` 定义。简体中文首页发布为 `ezvideorepair/index.html`，对外链接使用目录网址。其他语言使用语言代码作为文件名，例如 `/ezvideorepair/en.html`。其他页面使用用途和语言后缀，例如 `/ezvideorepair/support_en.html`、`/ezvideorepair/marketing_es.html`。

`src/redirects.json` 保存旧网址与新路径的对应关系。构建时生成根目录跳转页，浏览器通过 JavaScript 保留查询参数和锚点，无脚本时使用即时刷新。新增语言时同步更新各页面的语言链接、规范网址和 `sitemap.xml`，站点地图只列出正式网址。

根目录和 `ezvideorepair/` 中的 HTML 均为发布产物，修改源码后运行 `python3 scripts/build_pages.py`，再运行 `python3 scripts/build_pages.py --check` 核对产物。

原有命令 `python3 scripts/build_ezvideorepair.py` 生成全部 EZVideoRepair 页面，`python3 scripts/build_ezvideorepair_es.py` 生成三个西班牙语页面。它们共享 `scripts/build_pages.py` 的发布逻辑。

图片、视频、CSS、JavaScript 继续放在 `assets/products/ezvideorepair/`。页面使用以 `/assets/` 开头的静态资源地址。安装包和更新清单继续使用 `/release/ezvideorepair/`。

早期产品 JSON、占位符模板和英文替换翻译表已由当前完整页面源码取代，可通过 Git 历史查看。

## 各语言的效果对比

八种语言的「观看演示」链接指向 `#workspace-demo`，播放与当前页面语言匹配的操作视频。「效果对比」指向 `#comparison`，同步播放帝王蝶原片、EZVR Flash V2 和 V1 三路画面，共用进度条。发布前在桌面和窄屏核对演示与三路对比，用 `python3 scripts/build_pages.py --check` 检查链接。

素材取自 Truem 的 [Monarch butterfly 1](https://commons.wikimedia.org/wiki/File:Monarch_butterfly_1.webm)（CC0 1.0）。共同输入为 320 × 180 的低清片段。三路对比视频均为 181 帧、30000/1001 fps，时长约 6.04 秒。核对逐帧显示时间，确保三路画面同步。

原片沿用原始 MP4。V1 和 V2 在同一个 `video` 内先列 AV1，再列 H.264，浏览器按支持情况选择。直接下载链接始终指向 H.264。AV1 版本从 `ce7e79c` 的高码率文件生成，保留各自分辨率、时间戳和帧率。使用 libsvtav1、8 位 yuv420p、preset 3、每 32 帧一个关键帧、`tune=0:scd=0:hierarchical-levels=3` 和 MP4 faststart，V1 与 V2 的 CRF 分别为 29 和 31。替换 AV1 或播放器脚本时，将对应的 `?v=` 更新为文件 SHA-256 前十位。

保留三路 `preload="auto"`。进度条拖动中只预览三路都已缓冲的画面，松手时定位到最终时间。检查未缓冲跳转、暂停后拖动、同步循环、减少动态效果和禁用 AV1 后的 H.264 回退。

操作演示由 0.0.13（构建 15）八种语言的 SwiftUI 工作台离屏录制，片长约 26.69 秒。使用官网版运行库与 V2 本地权重实际生成 60 帧预览和 181 帧成片，按原片时间戳回放。片中展示默认开启的人脸增强开关。帝王蝶画面无人脸，未触发局部增强。指针和字幕为后期制作，省略了确认对话框、等待和保存面板。

更新演示时，同时替换 `assets/products/ezvideorepair/monarch/` 下对应语言的 MP4 与封面，检查视频中显示的版本和界面控件。营销页共用其中三种语言的演示，另有中、英、西、法四语合辑及三语工作台截图。将视频、备用链接、封面、结构化数据和截图 URL 的 `v` 参数同步更新为版本和文件 SHA-256 的前十位。

产品页由 `product.css` 控制布局，使用 `alpine.jpg` 作为装饰背景。它不代表修复效果。分享卡片位于 `assets/products/ezvideorepair/share/alpine-<语言>.jpg`，尺寸为 1200 × 630，使用相同的雪山背景、应用图标、本地化产品名称与主标题。

修改产品页时，保持标题、摘要与 Open Graph、Twitter Card 的相应字段一致。SoftwareApplication 的 `image` 指向该语言的分享图，`screenshot` 指向工作台视频的对应封面，`downloadUrl` 与实际下载按钮一致。

## 下载区的发布信息

每次更新 EZVideoRepair 产品页时，在「版本与安装」折叠区按以下顺序分四行展示：

1. 版本号：只显示面向用户的版本号，例如 0.0.6。
2. 更新日期：使用该语言自然的日期格式，并同步更新 `<time datetime="YYYY-MM-DD">`。
3. 兼容系统版本：写明芯片要求和最低 macOS 版本。
4. 安装方式：说明如何打开 DMG 并将 EZVideoRepair 拖入「应用程序」。

八种语言同步更新。每项独占一行，窄屏可以在单项内自然换行。
