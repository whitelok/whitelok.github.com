# 项目目录与维护入口

项目由个人主页和产品站点组成，使用静态 HTML 发布。

```text
.
├── *.html                         # 个人首页、产品目录及旧网址跳转页
├── games/lantern-quest/index.html  # 《长街夜行》独立网页版，内嵌美术与配乐
├── ezvideorepair/                 # EZVideoRepair 各语言页面的发布目录
├── favicon.svg / favicon.ico      # 站点图标
├── og-cover.png                   # 首页分享图
├── robots.txt / sitemap.xml       # 搜索引擎入口
├── _config.yml                    # GitHub Pages 的 Jekyll 发布排除规则
├── MEMORY.md                      # 项目约定与操作记录
├── src/
│   ├── routes.json                # 页面源码到公开 HTML 的对应清单
│   ├── redirects.json             # 旧文件名到站内新网址的对应清单
│   └── pages/
│       ├── catalog/               # 产品目录，zh.html / en.html
│       └── ezvideorepair/
│           ├── product/           # 产品介绍，zh / zh-hant / en / es / fr / ar / ja / de
│           ├── marketing/         # 营销介绍，zh / en / es
│           ├── privacy/           # 隐私政策，zh / zh-hant / en / es / fr / ar / ja / de
│           └── support/           # 支持信息，zh / en
├── content/profile/               # 个人主页 en.json / zh.json
├── templates/profile/             # 个人主页 en.html / zh.html 模板
├── assets/products/
│   ├── catalog.css                # 产品目录样式
│   └── ezvideorepair/             # 产品样式、脚本、图标、截图与视频
├── scripts/
│   ├── maintain.py                # 个人主页检查、生成与导出
│   ├── build_pages.py             # 按清单发布产品站点和目录
│   ├── build_ezvideorepair.py      # 原有产品构建命令入口
│   └── build_ezvideorepair_es.py   # 原有西班牙语构建命令入口
└── docs/                          # 目录、维护指南及历史计划
```

## 编辑与生成

个人主页编辑 `content/profile/` 和 `templates/profile/`，运行以下命令。

```bash
python3 scripts/maintain.py check
python3 scripts/maintain.py build
```

产品目录及产品各类页面编辑 `src/pages/` 下的对应语言源码，运行以下命令。

```bash
python3 scripts/build_pages.py
python3 scripts/build_pages.py --check
```

本地预览使用以下命令。

```bash
python3 -m http.server 8000
```

## 发布地址

个人主页由 `maintain.py` 维护，产品目录及产品页由 `src/routes.json` 映射。新增产品页面时向清单添加源码和目标文件的对应关系。

独立游戏按项目存放在 `games/` 下。《长街夜行》直接发布单文件成品，入口为 [长街夜行](https://whitelok.github.io/games/lantern-quest/)。发布新版时替换同目录的 `index.html`，无需运行页面生成脚本。

GitHub Pages 通过 Jekyll 发布根目录 HTML、`games/`、`ezvideorepair/`、`assets/`、`release/`、站点图标、分享图、抓取规则和站点地图。英文首页的站内链接统一指向 `/`，原有 `/index.html` 继续可用。

`_config.yml` 的 `exclude` 列表让维护源码、脚本和内部文档仅保留在仓库中。提交前先生成正式页面。本地 `python3 -m http.server` 不读取 Jekyll 配置，仍可访问这些维护文件。

个人主页细节见 `docs/maintenance.md`，产品站点维护见 `docs/ezvideorepair-product-page.md`。
