# Vibe Coding Memory — Karl Luo 个人介绍页

> 用途：供后续 vibe coding 会话复用。包含任务背景、技术经验、设计规范、用户偏好、内容数据源。
> 产物：`index.html`（英文版）+ `index_zh.html`（中文版，内容一致全翻译）+ `avatar.png`（LinkedIn 头像抠图，当前版本已从页面移除但文件保留）。语言切换为导航栏右上角小胶囊按钮 `.lang-switch`（中文 ⇄ English，12px，勿放回 hero）。
> 最后更新：2027-01-01（八语产品页对比视频加载和拖动优化）

## ⚠️ 第一规则（用户明确要求）

**内容维护来源已改为 `content/profile/en.json` 与 `content/profile/zh.json`；修改内容后运行 `python3 scripts/maintain.py build` 同时生成两版。布局、样式和动画修改应在 `templates/profile/en.html` 与 `templates/profile/zh.html` 中同步进行，再生成页面。不要仅修改生成的 HTML，否则下次 build 会覆盖。完整说明见 `docs/maintenance.md`。**

**后续所有操作都必须同步记录到 `MEMORY.md`（用户于 2026-10-02 明确要求）。每次操作完成后记录实际改动、验证结果及必要的差异或限制，并更新本文件的最后更新日期。**

**任何内容/样式修改，必须同步更新英文版（index.html）和中文版（index_zh.html）两个文件，保持结构、样式、信息完全一致（仅语言不同）。修改后两版都要截图验证。**
例外：用户明确指定只改某一版时（如中文版头衔"模型工程负责人"仅改 zh 版），按指令执行并在本文件记录差异。

### 两版已知差异
- **中文首页英文标题**：英文论文及 DailyPapers 的英文报道仅在标题链接上加 `lang="en"`。中文页面根元素保留 `lang="zh-CN"`。
- **媒体报道**：英文首页小红书和阿里巴巴的 Press 保留报道原文标题，中文标题链接使用 `lang="zh-CN"`，英文标题沿用页面语言。来源沿用英文首页原有标记，微信来源使用「WeChat · 中文公众号名」。中文首页继续使用「微信公众号 · 中文公众号名」。
- **学校名称**：用户于 2026-10-10 明确要求英文版 `index.html` 仅显示 Shanghai University、Guangzhou University，不显示中文学校名；中文版保留原有学校名称。
- **头衔**：EN 用 "Director of Machine Learning Systems"；ZH 用户指定用「**模型工程负责人**」（2026-10-01，4 处：title/meta/hero role/小红书 h3）。

---

## 1. 任务背景

- 目标：根据 LinkedIn 主页 + 两份 PDF 制作**本地个人介绍 HTML 页面**（单文件、无外部依赖、双击可开）。
- 人物：Karl Luo（骆兆楷），Director of Machine Learning Systems @ RedNote·小红书。
- 数据源：
  - `https://www.linkedin.com/in/karl-luo-a74a4964`（未登录公开页大量字段被星号掩码，只能拿到姓名/公司/学校/粉丝数）
  - `Profile.pdf`（LinkedIn 导出，含完整经历/教育）
  - `screencapture-linkedin-*.pdf` + 同名 `.png`（登录态全页截图，含头像、奖学金细节、准确粉丝数 2.6K）

## 2. 技术经验（重要）

### 模型读不了 PDF 的绕法
- 模型不支持 PDF 附件输入，**不要反复尝试 read PDF**。
- 文本型 PDF：`pdftotext -layout in.pdf out.txt`（macOS 自带 poppler），再 read 文本。
- 截图型 PDF：检查同目录是否有**同名 PNG**（用户导出的 screencapture 常带 PNG），PNG 可直接 read；大图用 PIL 切块（1100px 宽/块）分批读。
- `pdfimages -list` 可查 PDF 内嵌图片（LinkedIn 导出 PDF 无图片）。

### 头像提取（PIL）
- 从全页截图定位圆形头像：先低分辨率估算中心坐标和半径 → 按缩放比换算回原图 → 逐步微调裁剪框。
- 圆形抠图：4 倍超采样画 ellipse mask → LANCZOS 缩小 → `putalpha`，边缘 inset 几 px 去杂边。
- 产物 400×400 透明 PNG。（注：后续版本用户要求删除头像，文件保留在目录中可复用。）

### 页面验证工作流（每次改完必做）
```bash
# 1. 生成静态预览（禁用 reveal 动画，否则截图内容不可见）
sed -e 's/\.reveal{opacity:0;transform:translateY(26px);/\.reveal{opacity:1;transform:none;/' \
    index.html > /tmp/preview.html
# 2. headless Chrome 截图
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --window-size=1440,5600 --hide-scrollbars --screenshot=/tmp/full.png file:///tmp/preview.html
# 3. PIL/numpy 定位内容并裁块再 read（整图太大读不了）
#    注意：页面有全屏 ambient 渐变，简单阈值会误判 → 用深色文字检测 a<120 定位内容行
```
- hero 若用 `min-height:100vh`，截图前 sed 改成固定值，否则整屏被 hero 占满（当前版本已移除 100vh）。
- headless 截图时**计数动画会停在中间值**（如 299M+），不是 bug（当前版本计数器已随 stats 区一起删除）。
- 临时预览文件若引用相对路径资源（如 avatar.png），需拷贝到同一临时目录。
- 用完清理 /tmp 临时文件，`open` 真实文件让用户查看。

## 3. 设计规范（当前定稿 · 浅色主题）

### 色板 / 基础
- 背景 `#f5f6f8`，卡片 `#fff`，文字 `#171a21` / dim `#565d6b` / faint `#687080`
- 主色 小红书红 `#ff2442`（deep `#e01a36`，soft `rgba(255,36,66,.08)`），奖项金 `#c9930a`
- 圆角 16px；阴影 `0 1px 2px + 0 8px 28px rgba(20,24,40,.07)`；hover 上浮 -4px
- 字体栈 Inter/SF Pro/PingFang；等宽 SF Mono/Menlo（时间、计数、来源标注）
- 环境光：fixed 定位的红/蓝 radial-gradient（opacity ~.1, blur 50px）
- 动效：首屏保持可见，IntersectionObserver 只为即将从下方进入视口的内容播放渐入效果，支持 `prefers-reduced-motion`。

### 页面结构（当前）
```
nav（毛玻璃，KL logo + 语言切换；顶部 Experience/Education/Contact 导航已删除，勿恢复）
└─ hero：Karl Luo.骆兆楷（h1 超大字+红句点+中文名小字灰色）→ 头衔行 → 5 按钮（LinkedIn/Google Scholar/Personal GitHub/Medium/Research To Products）
└─ — EXPERIENCE（kicker 大标题）→ timeline（6 段经历，近→远）
└─ — EDUCATION（kicker 大标题）→ 纵向教育卡片 ×2
└─ footer（邮箱/LinkedIn/Scholar/GitHub）
```
**已删除元素**（用户明确要求，勿恢复）：About 区、stats 数据框、Expertise 技能墙、hero 简介长句、hero meta 标签（地点/粉丝数）、头像、Get in touch 按钮、"Where I've worked / Where I studied" 二级标题。

### 组件
- **kicker 区块标题**：不用 h2！红色 `— EXPERIENCE`（mono **18px bold** 大写 + 前置 34px×2px 红横线）
- **timeline**：左侧 2px 渐变红线，当前公司红圈带光晕、过往灰圈；条目 **h3 17px**（公司红 `·` 中文 — 岗位）；时间 mono 12px 灰；要点红短横 bullet；tag 胶囊
- **bullet 句式（标杆=小红书条目）**：**动词开头的完整句子**（Lead/Founded/Co-founded/Developed/Contributed/Served/Granted/Optimized/Accelerated/Built/Tuned），**禁止 "LLM:"/"Training:"/"Publication:" 这类分类前缀**；关键术语行内 `<b>` 加粗
- **折叠组 `<details class="fold" open>`**（核心组件，默认展开，CSS 已泛化不限于 timeline）：白底圆角边框，summary 12.5px 带红色 ▸（open 旋转 90°），右侧 `.cnt` 计数、`.src` 来源标注和 `.badge` 徽章均为 11px。列表正文 12px，间隔 6px。在 720px 及以下，summary 和列表正文用 13px，间隔 9px。保留红色徽章（如 `CCF-B · IF 3.8`、`EMNLP 2026 Main · 15.4% acceptance`）
- **教育卡片**：`.edu` 纵向单栏，白卡 padding 18-20px，校名 14.5px、专业 12px、年份 mono 11px，内部折叠组沿用工作经历的字号

## 4. 用户偏好（多轮迭代沉淀，务必遵守）

1. **极简结构**：见上方"已删除元素"清单——这些都被要求删过，勿主动加回。
2. **归组原则**：论文/专利/奖项/宣传稿/开源贡献**不单独开区块**，必须嵌入对应公司/学校条目内，用 `<details open>` 折叠子项（Academic Publications / Press & Media Coverage / Open Source & Community / Awards / Scholarships & Honors）。专利单独一条普通 bullet。
3. **折叠组默认展开**、小字体、可收起。
4. **bullet 句式统一**：动词开头完整句，无分类前缀（腾讯/阿里/NVIDIA 已按小红书标杆统一）。
5. **排序**：工作经历近→远；所有论文列表也近→远（新→旧）。
6. **论文格式**：本人作者加粗（`**Luo, Z.**`）；期刊/会议名斜体；CCF 等级/影响因子/录取率用 `.badge`；arXiv/HF 论文附链接 + 编号 mono 标注。
7. **中英文混排**：公司名 `英文 · 中文`；技术名词保留中文（混元/无量/一念/昇腾/燧原/紫霄/智影/小蛮驴/点点/AI搜索）。
8. **间距紧凑**：区块 padding ~26-76px，hero 不要 100vh。
9. **奖项**：奖牌 emoji（🏆🥇🥉⭐）逐条列出，归入 Awards 折叠子项。
10. **标题归属清晰**：复合身份（如 PCG C++ Committee Member）放正文 bullet 写清时间段，不堆在 h3 标题里。

## 5. 内容数据源（已核实，可直接复用）

- **小红书 · Xiaohongshu** — Director of ML Systems（2025.08– 至今）：
  - bullets：Lead ML Infra（Search/Ads/Rec，technical lead+核心贡献者）；创立 AI Infra（AIGC/LLM/VLM，**生产级统一框架**——用户 2026-10-01 明确将"业界首个"软化为 production-grade）；LLM serving → AI搜索+点点 300M MAU；AIGC 推理优化 GPU/NPU/PPU/XPU（speed-of-light）；Awards: 🏆 2025 Impact Challenge — Business Breakthrough Award, Annual Champion
  - Academic Publications 折叠组（10 篇，近→远）：RedKnot(2606.06256)、Akashic(2607.05708)、FlowBlock(2607.17652)、Hierarchical Latent Reasoning(2607.27760)、OneModel(2608.18606)、PILOT(2608.26530)、AtomRec(2609.04882)、RedKnot-MLA(2609.07008)、PACT(HF 2609.26355)、EMNLP 2026 Main（15.4% acceptance，无链接带 badge）
  - Press & Media 折叠组（9 篇）：KV Cache 按头分家/China Daily RedKnot/FDFO 木桶效应/发改委谢涛演讲/B站云栖大会 T-Head SAIL（标题为完整版「…完整回放 1080P（精准空降到 25:50）」，t=1550）/OneModel×2/GR-Inference×2（含 NVIDIA Developer）
  - Open Source 折叠组（4）：RedKnot 仓库、Megatron-Bridge PR#3769、sglang PR#27551/#27877
- **腾讯 · Tencent** — Deep Learning Framework Senior Staff（2020.05–2025.08，深圳 5y4m）：
  - bullets（动词开头）：Founded KsanaLLM（一念，超 SGLang/vLLM 45%，基准 2025-06-13，ima.copilot）；Developed 混元 AI-Infra（GPU/昇腾/燧原/紫霄）；Co-founded Venus（智影/王者/和平精英）；Co-founded 无量（10B+ QPD）+ GameLoop 联邦学习主架构；Contributed HugeCTR（MLPerf 2020/2021 世界纪录，NVIDIA Dev Blog）+ S-LoRA PR#13；Served PCG C++ Committee Member（2021.11–2025.08）；Granted patent CN118446316A
  - Academic Publications 折叠组（1）：KubeGPU, J. Supercomputing 79(1):591–625, 2023
  - Awards 折叠组（6）：🥇2024 PCG H1 CVP 技术创新奖；🥉2024 腾讯技术突破奖铜奖；⭐优秀员工 2020–2023；⭐杰出贡献 2020/2022/2023；⭐开源协同优秀贡献 2021–2023；⭐2020 卓越研发奖+开源协同奖
- **阿里 · Alibaba DAMO**（2018.10–2020.05，杭州 1y8m）：达摩院自动驾驶实验室·小蛮驴物流车项目；训练侧（图优化/剪枝/量化压缩/蒸馏/NAS AutoML-Keras）；推理侧（TVM 调优、GPU/NPU 自定义算子、Autopilot 边缘推理引擎）
- **NVIDIA**（2016.05–2018.10，上海 2y6m）：TensorRT 4.0+/5.0RC 特性开发、DrivePX2/Jetson TX2/TX1 调优、INT8/INT4 量化校准；cuDNN 调优；GFE/GFN/COSMOS 自动化
- **饿了么实习**（2015.09–2016.03，上海）：Talaris API（Flask+Vespone+Thrift+Redis+MySQL）
- **Intel 实习**（2014.05–2015.08，1y4m）：面向 **Intel Xeon Phi（至强融核）众核处理器**的自动化 Profiling 与**性能调优**（PVL 团队；调优含义已润色进正文，不写"侧重…"尾巴）；基于 MCG 框架搭建分布式自动化测试系统（Django+UWSGI+Nginx / Celery 调度 / Redis / MySQL）
- **上海大学硕士**（2013–2016，HPC 与并行计算，First Honour）：
  - Scholarships & Honors（6）：国家研究生奖学金(2014,2015)、光华一等奖、PAC 华东一等奖、研究生 MCM 二等奖、校一等奖学金、校优秀学生
  - Academic Publications（4，近→远，标注 SCI×1/EI×4）：psobj NSS 2015（Springer pp.96–109）；JSS 2015 102:182–191 `CCF-B·IF 3.8`；Nguyen CIS 2014 pp.115–125；Bitcoin CSA 2013 IEEE pp.483–486
- **广州大学本科**（2009–2013，**应用数学系信息安全专业密码学方向** → "Information Security (Cryptography), Department of Applied Mathematics"，GPA 3.75）：
  - Scholarships & Honors（5）：全国信息技术应用大赛二等奖(2011)、AFC 挑战杯省金奖(2011)、校金奖(2010)、校奖学金×4、中国专利×2
  - Academic Publications（1）：ISPEC 2014 Obfuscating encrypted web traffic `CCF-C`（用户明确要求从上大挪到广大）
- 联系：whitelok@gmail.com / linkedin.com/in/karl-luo-a74a4964 / Google Scholar（user=tKJPx-oAAAAJ）/ github.com/rednote-machine-learning

## 6. 变更响应模式

用户习惯**连续小步修改**（每轮 1-3 个精确指令），标准响应流程：
1. **同一改动同时 edit 英文版 index.html 和中文版 index_zh.html**（见"第一规则"）
2. sed 静态化 + headless 截图 + PIL 裁块验证（两版都要验证，定位到改动区域）
3. 清理临时文件 + `open` 页面
4. 一句话汇报改动点
5. 同步更新 `MEMORY.md`，记录本次操作及验证结果。

## 7. 操作记录

### 2026-10-02
- 在英文版 `index.html` 和中文版 `index_zh.html` 的 `<head>` 元素之后，原样添加用户提供的 Google tag（gtag.js）代码，测量 ID 为 `G-XBS6JF7VRM`。
- 脚本异步加载 `https://www.googletagmanager.com/gtag/js?id=G-XBS6JF7VRM`，初始化 `window.dataLayer` 和 `gtag`，并调用 `gtag('config', 'G-XBS6JF7VRM')`。
- 验证：已检查两版各仅有一份 Google 代码，`git diff --check` 通过；尚未验证上线后的数据接收。本次未修改可见内容或样式，未执行截图验证。
- 将用户要求「后面的操作都要同步到 MEMORY.md」写入本文件的第一规则和变更响应流程。
- 用户授权将上述双语 Google Analytics 修改及本文件提交并推送到 `origin/master`（`https://github.com/whitelok/whitelok.github.com`）；提交前 `git diff --check` 通过。推送结果以 Git 命令回执为准。

### 2026-10-03
- 为 `index.html` 和 `index_zh.html` 添加 canonical、SVG/ICO favicon、Open Graph、Twitter 大图卡片及 WebSite/ProfilePage/Person JSON-LD，保留原 Google Analytics 代码和全部正文、样式。
- 英文 canonical 为 `https://whitelok.github.io/`；中文为 `https://whitelok.github.io/index_zh.html`。两版均标注 `en`、`zh-CN` 和指向英文首页的 `x-default` hreflang；Open Graph locale 分别为 `en_US`、`zh_CN`，不是示例中的日语。
- 英文标题/描述长度为 57/144 字符，中文为 25/86 字符；描述使用页面真实履历内容。
- 根目录创建 `favicon.svg` 和 `favicon.ico`（红色 KL 标识）、`og-cover.png`（1200×630，沿用页面色板与姓名/头衔）、`robots.txt`（允许抓取并提供 sitemap 入口）、`sitemap.xml`（两版规范 URL 及语言关联）。本次 sitemap 仅覆盖用户指定的两个个人介绍页面。
- 验证：两版 HTML 解析、唯一 canonical/Google tag、JSON-LD 解析、标题/描述长度、引用资源存在性、XML 解析、封面尺寸及 `git diff --check` 通过；逐字比较确认 `<style>` 之后内容未变。两版 headless Chrome 截图及封面已查看，显示正常。
- 用户已授权将本次 SEO 修改、五个新增资源文件及 `MEMORY.md` 提交并推送到 `origin/master`；推送结果以 Git 命令回执为准。线上 SEO 得分和收录效果需发布后重新检测。

### 2026-10-08
- 按用户要求删除两版顶部的三个区块导航项：英文 Experience/Education/Contact，中文工作经历/教育经历/联系方式；保留 KL 标识和语言切换按钮。
- 修改文件：`index.html`、`index_zh.html`、`MEMORY.md`。两版导航结构检查通过；用户已授权提交并推送到 `origin/master`，推送结果以 Git 命令回执为准。
- 验证：`git diff --check` 通过；两版 Chrome 截图已查看，顶部仅保留标识和语言切换，页面显示正常。

### 2026-10-08：新增小红书学术论文
- 读取用户指定的 Google Scholar 主页（https://scholar.google.com/citations?hl=en&user=tKJPx-oAAAAJ），按最新论文列表与现有条目比较，确认新增三篇，并在 arXiv 核实标题、编号及 Zhaokai Luo 作者身份。
- 在 `index.html` 与 `index_zh.html` 的小红书 Academic Publications / 学术论文列表顶部，按 Scholar 顺序添加：CompoWorld: Compositional Environment Scaling for General Agents（https://arxiv.org/abs/2609.33665）；Skill2Env: Capability-Oriented Environment Synthesis from Skills for General Agents（https://arxiv.org/abs/2609.33772）；Learning to Learn from Context: Synthetic Training from Perturbed Public Documents（https://arxiv.org/abs/2609.33642）。
- 沿用现有标题链接、`target="_blank"`、`rel="noopener"` 和 `.src` arXiv 编号格式；计数从 10 更新为 13，保留原有十篇及其顺序。
- 验证：两版各 13 个条目、新增链接无重复、双语链接列表一致、`git diff --check` 通过；已查看两版论文区域 Chrome 截图，显示正常。
- 用户已授权将新增三篇小红书论文、双语计数更新及 `MEMORY.md` 提交并推送到 `origin/master`；推送结果以 Git 命令回执为准。

### 2026-10-10：开源贡献补充 PR 标题
- 在双语工作经历 Open Source & Community / 开源与社区贡献的三个 GitHub PR 条目末尾追加 GitHub 原始英文标题，保留仓库链接、PR 编号和现有样式。
- PR #3769：[model] feat: add Qwen3.5 text model bridges (dense + MoE)。
- PR #27551：[dLLM] Make FDFO a framework capability for all dLLM algorithms。
- PR #27877：[dLLM] Reuse block KV/req slots in place across FDFO rounds。
- 标题来源：GitHub PR 页面（sglang #27551/#27877）及 GitHub REST API（Megatron-Bridge #3769）。两版条目一致，`git diff --check` 通过；用户已授权将双语 PR 标题及 `MEMORY.md` 提交并推送到 `origin/master`，推送结果以 Git 命令回执为准。
- 已查看双语页面截图，三个完整 PR 标题显示正常。

### 2026-10-10：同步页脚修改
- 用户请求推送时发现两版页脚新增本地修改：删除英文 `Crafted locally with HTML & CSS` 及中文「本地 HTML & CSS 手工制作」，保留版权年份和姓名。
- 将双语页脚修改与本记录一起提交并推送至 `origin/master`；`git diff --check` 通过。推送结果以 Git 回执为准。

### 2026-10-10：英文版学校名称
- 按用户指定仅修改 `index.html`：删除 Shanghai University 后的「· 上海大学」及 Guangzhou University 后的「· 广州大学」。中文版保持原样，并在两版已知差异中记录。
- 验证：英文学校名保留、两处中文后缀已删除，`git diff --check` 通过；尚未提交或推送。

### 2026-10-10：KubeGPU 论文等级
- 根据用户提供的等级，在中英文版腾讯工作经历的 KubeGPU 论文末尾添加 `<span class="badge">CCF-C</span>`，沿用现有论文等级徽章样式。
- 验证：两版 KubeGPU 条目各有一个 CCF-C 徽章，`git diff --check` 通过；尚未提交或推送。

### 2026-10-10：推送学校名称与论文等级修改
- 用户授权将英文版学校中文后缀删除、双语 KubeGPU 的 CCF-C 徽章及 MEMORY.md 操作记录一起提交并推送到 origin/master。
- 提交前 git diff --check 通过；推送结果以 Git 命令回执为准。

### 2026-10-14：新增 Vela 论文
- 在中英文版小红书学术论文列表顶部添加 Vela: User Behavior as Supervision Sparks LLM Intelligence（https://arxiv.org/abs/2610.14709），沿用标题链接与 .src arXiv 编号格式，计数从 13 更新为 14。
- 已从 arXiv 核实标题、编号及 Zhaokai Luo 作者身份；两版均为 14 条且新增链接无重复，git diff --check 通过。本次未进行截图验证。
- 用户已授权将 Vela 论文双语更新及 MEMORY.md 提交并推送至 origin/master；提交前 git diff --check 通过，推送结果以 Git 回执为准。

### 2026-10-17：手机工作经历首次打开空白
- 根据用户截图发现标题和时间线可见、工作条目不可见；根因是 `.reveal` 默认 opacity:0，IntersectionObserver threshold:.12 对手机上的超长工作经历条目可能永远无法达到，导致持续透明。
- 同步修复 index.html 与 index_zh.html：内容默认可见，observer 阈值改为 0，进入视口时仅通过一次性 keyframes 播放原有渐入上移动画；无 IntersectionObserver 或 JS 未运行时正文仍可见，减少动态效果偏好下禁用动画。
- 验证：Node VM 检查观察器阈值、进入回调、缺少观察器环境正常执行和默认可见 CSS；git diff --check 通过。使用全新 Chrome 配置在 390×844 窗口截图，已查看双语 Experience 工作内容可见。尚未在用户截图所用的手机 WebView 真机验证。
- 用户已授权将双语手机版显示修复及 MEMORY.md 提交并推送到 origin/master；提交前 git diff --check 通过，推送结果以 Git 回执为准。

### 2026-10-17：相连的社交链接按钮
- 中英文版 LinkedIn、Google Scholar、Team GitHub 改为一组相连按钮：共享外框和圆角，按钮间用分隔线，不再分开或换行。
- 手机宽度下整组占满可用宽度，按钮使用弹性宽度、较小图标和自适应字号；约束 hero 内容最大宽度，防止内容撑宽按钮组。保留原链接及键盘焦点提示。
- 窄屏媒体规则覆盖 600px 以下；git diff --check 通过。初次 Chrome 390px 窗口截图存在浏览器最小布局宽度导致的裁切，后续使用 500px 窗口验证完整显示。尚未提交或推送。
- 已查看两版最终 500px 窄屏截图，三项相连且完整显示在同一行。

### 2026-10-17：推送相连社交按钮
- 用户授权将中英文相连社交按钮及手机自适应样式、MEMORY.md 记录一起提交并推送至 origin/master。
- 提交前 git diff --check 通过；推送结果以 Git 回执为准。

### 2026-10-17：缩小手机姓名上方留白
- 两版在 600px 以下将 hero 顶部 padding 从 170px 调整为 96px，减少姓名上方 74px 留白，保留桌面间距及固定导航栏所需空间。
- git diff --check 通过；尚未提交或推送。
- 已查看两版 500px 窄屏 Chrome 截图，姓名顶部留白缩小且未被导航遮挡。

### 2026-10-17：小红书专利记录
- 根据用户提供的专利号，在中英文版小红书工作经历的普通 bullet 列表末尾添加 CN122845659A，使用专利申请表述及加粗编号格式，未声明已获授权，未另建区块。
- 已检查两版各出现一次并归属小红书条目；git diff --check 通过。尚未提交或推送。

### 2026-10-17：缩小桌面姓名上方留白
- 按用户要求，将中英文版默认 hero 顶部 padding 从 170px 缩小至 110px，减少桌面顶部 60px 留白；保留已调整的手机 96px 规则。
- git diff --check 通过，未改动正文内容。尚未提交或推送。
- 已查看两版 1440px 桌面截图，姓名顶部间距缩小且未被导航遮挡，专利申请条目显示正常。

### 2026-10-17：推送顶部间距与专利记录
- 用户授权将双语手机/桌面 hero 顶部间距调整、小红书专利申请 CN122845659A 及 MEMORY.md 操作记录一起提交并推送至 origin/master。
- 提交前 git diff --check 通过；推送结果以 Git 回执为准。

### 2026-10-17：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。

### 2026-10-17：Python + JSON 双语维护工具
- 新增 `scripts/maintain.py`，仅使用 Python 3.9+ 标准库；提供 export / check / build，以及 --content-dir、--output-dir、export --force。
- 将当前页面内容导出到 `content/en.json`、`content/zh.json`；静态 CSS、SVG、Google Analytics、canonical/hreflang、动画保存在双语 templates/*.html。JSON 包含 SEO、姓名头衔、链接、工作经历、专利、论文、折叠组、教育和页脚等内容。
- 两版按条目 ID 和顺序检查工作、教育、bullet、折叠组及其列表的对应关系，允许既有语言文案差异；不会自动翻译或判断自然语言语义一致。折叠组的 {{count}} 自动更新，title/description 自动同步社交元数据与 ProfilePage JSON-LD。
- check 和预览不修改源页面；build 先完成两版验证和渲染再写入，并自动追加 MEMORY.md 生成记录。export 默认拒绝覆盖已有数据，须显式 --force。
- 新增 MAINTENANCE.md 中文说明、10 项 unittest 回归检查、实施计划；.gitignore 排除 Python 缓存。
- 已用初始 JSON 生成当前两版页面，仅格式空白变化；HTML token 比较证明内容、标签、属性、JSON-LD、样式和脚本保持一致。回归覆盖新增论文及计数、错误输入不写入、预览隔离、导出保护等。
- 尚未提交或推送。

### 2026-10-26：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。

### 2026-10-26：新增 Iris 与 Navalia 论文
- 在中英文版小红书工作经历的学术论文列表顶部添加 Iris: Climbing to the Search Frontier 和 Navalia: Advancing Cowork Agents through Verifiable Task Synthesis and Long-Horizon Post-Training，使用用户提供的 Google Scholar 链接，计数从 14 更新为 16。
- 双语内容检查、页面生成、条目唯一性和 git diff --check 通过；用户授权提交并推送本次论文更新。

### 2026-10-26：论文链接改为 arXiv
- 核实 Iris 对应 arXiv 2609.04304、Navalia 对应 arXiv 2610.26887，将双语页面链接改为 arXiv abs 页面，并同步来源编号和 JSON 数据。
- 双语内容检查、页面生成及暂存差异检查通过；按用户要求重新提交。

### 2026-10-26：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。

### 2026-10-26：小红书论文按 arXiv 时间排序
- 中英文版小红书学术论文按 arXiv 编号对应的首次提交顺序从新到旧排列；EMNLP 2026 论文保留在末尾，PACT 按其 HF Papers 对应的 arXiv 编号 2609.26355 参与排序。
- 保留全部 16 篇论文，未修改标题、链接与计数；双语生成和排序一致性检查通过。

### 2026-10-26：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。

### 2026-10-27：更新 EMNLP 论文正式链接
- 读取用户提供的 Scholar 记录，确认其对应现有 Rethinking Diffusion Large Language Models via Time-aware Weighting and Block-oriented Refinements，正式发表链接为 https://aclanthology.org/2026.emnlp-main.1836/。
- 双语 JSON 为标题添加正式页面链接及 .src 论文编号标注，保留 EMNLP 2026 Main 和录取率徽章、末尾位置及总数 16。
- 双语内容检查、页面生成、链接唯一性和 git diff --check 通过。

### 2026-10-27：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。

### 2026-10-27：移除 EMNLP 灰色来源标记
- 按用户要求从中英文版 EMNLP 论文移除灰色 ACL Anthology 2026.emnlp-main.1836 标记，保留标题正式链接及会议、录取率徽章。
- 双语生成检查、标记移除和链接保留检查、git diff --check 通过。

### 2026-10-27：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。

### 2026-10-28：清理与当前首页无关的旧博客文件
- 检查双语首页、模板、内容及 sitemap 引用后，将旧博客年份文章、archives、page、css、js、lib、images、resources、旧 404.html 和 ._.DS_Store 移出项目，共 159 个文件、74,705,030 字节。旧文章地址在发布清理后将不再提供内容。
- 保留双语首页、favicon、og-cover.png、robots.txt、sitemap.xml，以及 JSON 内容、模板、维护脚本、测试、维护说明与实施记录；未改动首页代码和内容。
- 删除前文件备份位于 /private/tmp/whitelok-legacy-backup-5c65du4m，包含 cleanup-manifest.json；原 Git 已跟踪文件也可从历史恢复。
- 已核对首页哈希保持一致、本地资源均存在、双语内容检查与维护回归测试通过。尚未提交或推送。
- 回归初次运行发现新增论文计数测试仍硬编码 15；改为按输入原有条目数加 1 计算预期值，重跑 10 项测试全部通过。


## 2026-10-28: EZVideoRepair independent bilingual product pages

- Added ezvideorepair.html (Chinese primary) and ezvideorepair_en.html. Existing personal index pages were not edited or regenerated by this task.
- Paired content: content/ezvideorepair/zh.json and en.json. Shared template: templates/ezvideorepair.html. Dedicated styles, script, app icon and real no-media screenshots: product-assets/ezvideorepair/.
- Rebuild both with python3 scripts/build_ezvideorepair.py. Maintenance: docs/ezvideorepair-product-page.md. Every future change must check both languages; Chinese is primary and English should read naturally.
- Original design informed by the user-provided HitPaw structure, with actual supported features only. States Apple Silicon, macOS 14+, 24GB memory, ~7.79GB model and 512-pixel short-edge limit. No 4K/8K, interpolation, public installer or App Store availability claim. CTAs point to the actual GitHub project and Hugging Face model repository. No analytics added.
- Verification: two product-page structure/link/asset tests pass; existing scripts/maintain.py check passes for both personal languages. Isolated headless-browser QA covers Chinese and English at 1440px desktop and 390px mobile, with no horizontal overflow or broken images and keyboard-operable FAQ. Top/features/FAQ screenshots were checked. Secondary light-background text contrast improved in shared CSS.
- Local delivery only: no website deployment or repository push. Preexisting uncommitted changes preserved.

### 2026-10-29：新增研究落地产品入口
- 在双语首页社交按钮组下方新增 Research → Apps / 研究落地入口，分别链接 products_en.html、products.html；同步 JSON 和模板。
- 新增双语产品卡片页和共享 product-assets/catalog.css，展示已有 EZVideoRepair 图标、应用截图、本地推理简介与源码/模型包状态；整张卡片链接用户指定的 ezvideorepair.html。保留现有产品双语页面不变。
- 页面入口沿用原有视觉风格，产品目录提供语言切换、返回作者主页及响应式布局。

### 2026-10-29：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/en.json 和 content/zh.json 的 Git 差异。
- 验证：双语生成与 12 项回归测试通过，四页本地链接与资源检查通过；浏览器截图确认双语首页入口及产品卡片显示，实际点击英文首页入口和卡片成功打开 ezvideorepair.html。尚未提交或推送。

### 2026-10-29：整理项目目录结构
- 根目录保留六个公开 HTML、favicon、og-cover.png、robots.txt、sitemap.xml 和 MEMORY.md，公开页面 URL 不变。
- 首页 JSON 和模板分别归入 content/profile/、templates/profile/；产品模板归入 templates/ezvideorepair/page.html；产品静态资源从 product-assets/ 统一迁至 assets/products/。
- MAINTENANCE.md 移至 docs/maintenance.md，新增 docs/structure.md 作为目录与维护入口说明；更新生成脚本、测试、模板、JSON 和页面资源引用。历史实施计划保留原记录。

### 2026-10-29：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 验证：双语首页和产品生成成功、12 项回归测试通过；六个公开页面与整理前相比仅资源路径变化，所有本地链接与资源存在。尚未提交或推送。

### 2026-10-29：提交产品入口与目录整理
- 用户授权提交并推送当前产品入口、双语产品目录及 EZVideoRepair 页面、资源与生成维护工具，并包含目录整理和说明。
- 提交前首页内容检查、12 项回归测试及 git diff --check 通过；推送结果以 Git 回执为准。

### 2026-10-29：EZVideoRepair 产品卡片标为未上线
- 按用户要求，将双语产品目录中的 EZVideoRepair 卡片改为灰色静态 article，移除链接及跳转箭头，不参与键盘链接导航，并添加尚未上线 / Coming soon 状态。
- 移除目录中暗示已上线的可获取文案，改为准备中；保留产品介绍页原文件。
- 验证：双语卡片均无产品链接、href 或 tabindex，12 项回归测试与 git diff --check 通过。尚未提交或推送。

### 2026-10-29：移除首页研究落地按钮
- 按用户要求，从中英文首页移除 Research → Apps / 研究落地入口，删除对应 hero JSON 链接、模板标记及专用样式；保留独立产品目录与介绍页。

### 2026-10-29：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 验证：双语生成检查及 12 项测试通过；确认两版入口和专用样式已移除，原社交按钮保留。尚未提交或推送。

### 2026-10-29：提交双语隐私政策页面
- 用户要求推送当前改动，包含新增 ezvideorepair-privacy.html、ezvideorepair-privacy_en.html 及产品页页脚隐私链接；保留现有政策正文。
- 同步产品 JSON 和共享模板中的隐私链接，防止下次生成丢失；提交前执行生成、回归测试和差异检查。

### 2026-11-07：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。

### 2026-11-07：新增小红书 EXTRA MILE 奖
- 在双语 JSON 的小红书奖项列表顶部添加 2026 第二赛季 EXTRA MILE 奖（英文：2026 Season 2 — EXTRA MILE Award），生成两版页面，奖项计数从 1 更新为 2。
- 内容 check、build 与 git diff --check 均通过；已截图检查两版奖项显示与排版。未提交或推送。

### 2026-11-07：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。

### 2026-11-07：工作经历专利独立折叠栏
- 按用户要求，将小红书、腾讯经历中的专利从普通 bullet 移至奖项后的专利折叠组，沿用默认展开样式与自动计数。
- 小红书列出中国专利申请 CN122845659A、CN122759393A（2 项）；腾讯保留 CN118446316A 原有文字（1 项）。中英文同步，并更新维护文档的专利添加说明。
- check、build、专利归组/数量/无重复校验及 git diff --check 通过；两版截图排版检查通过。尚未提交或推送。

### 2026-11-07：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。

### 2026-11-07：广州大学专利独立折叠栏
- 用户确认仅以本次提供的 CN103295213A 为准，移除广州大学荣誉中的“中国专利 ×2”，在荣誉后新增专利折叠组，仅列该中国专利，计数为 1；荣誉计数相应为 4。中英文同步。
- 双语 check、build、条目与数量校验、git diff --check 通过；已检查两版教育经历截图。尚未提交或推送。

### 2026-11-07：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。

### 2026-11-07：新增 SparseGear 媒体报道
- 将用户提供的 SparseGear 微信文章标题与链接添加到小红书 Press & Media / 媒体宣传列表顶部，中英文保留原始中文标题并标注微信公众号，计数由 9 更新为 10。
- 双语 check、build、链接唯一性与计数检查、git diff --check 通过；两版截图排版检查通过。尚未提交或推送。

### 2026-11-07：提交并推送奖项、专利及媒体更新
- 用户授权将本次 EXTRA MILE 奖、小红书/腾讯/广州大学专利折叠栏、SparseGear 媒体报道及维护文档和操作记录一并提交并推送到 origin/master。
- 提交前双语内容检查、生成页面一致性与差异检查通过；页面截图已在各次内容更新时验证。推送结果以 Git 命令回执为准。

### 2026-11-07：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。

### 2026-11-07：追加 PDL 与 CuTe DSL 知乎分享
- 按用户指定顺序，将 PDL 低时延算子优化与 CuTe DSL Dense 算子性能优化两篇知乎文章追加到小红书媒体列表底部；双语保留提供的原始标题和链接，来源标注知乎，计数由 10 更新为 12。
- 双语 check、build、条目顺序/计数/链接唯一性与 git diff --check 通过，已检查两版截图排版。尚未提交或推送。

### 2026-11-07：提交并推送两篇知乎分享
- 用户授权将 PDL 与 CuTe DSL 两篇知乎分享、双语生成页面及操作记录提交并推送至 origin/master。
- 提交前双语 check、生成一致性、文章顺序与计数、git diff --check 通过；推送结果以 Git 命令回执为准。

### 2026-11-19：整理页面源码并验证原有 URL
- 将现有产品目录、EZVideoRepair 产品介绍、营销、隐私和支持页源码归入 src/pages/，按用途与语言分目录；src/routes.json 映射 13 个页面到原有根目录文件名。
- 新增 scripts/build_pages.py，提供生成与 --check；原 build_ezvideorepair.py 和 build_ezvideorepair_es.py 命令接入相同发布逻辑。西班牙语改为直接维护完整页面源码。
- 移除早期产品 JSON、占位符模板和替换翻译表，避免它们在构建时覆盖后续修改；更新产品测试和两份目录维护说明。
- 核对 48 个公开 HTML 与资源文件在整理和构建前后逐字节一致，原有 15 个 HTML 地址和静态资源路径保留；临时本地 HTTP 服务验证根路径及 48 个文件 URL 全部返回 200。
- 首页内容检查、13 页生成一致性检查、全部构建入口与 14 项回归测试通过。尚未提交或推送。

### 2026-11-19：移除工作经历关键词栏
- 中英文首页均移除工作经历关键词栏，同步清理内容字段、渲染逻辑及专用样式。

### 2026-11-19：优化中文产品页分享信息
- 补齐 Open Graph、Twitter 大图卡片及 SoftwareApplication JSON-LD，使用现有中文界面截图。验证标题与描述长度、图片路径、canonical 和生成结果；14 项测试通过。

### 2026-11-19：产品页接入 Google Analytics
- 中、英、西三个语言版本的产品页复用主页 Google tag 配置 G-XBS6JF7VRM。核对三个页面均只加载一次 SDK，13 页生成一致性检查和 14 项测试通过。

### 2026-11-19：移除网站测试目录
- 按要求删除 tests/ 及其本地缓存，清理维护文档中的测试命令。双语首页检查和 13 个静态页面的源码一致性检查通过。

### 2026-11-19：发布 EZVideoRepair 0.0.1 (3)
- 三语产品页改用站内 Mac DMG 下载，说明 RelayVSR、Apple Silicon、macOS 14+ 及安装步骤。原映像以 hdiutil 无损重压缩，发布包 50,412,501 字节，映像 CRC32 与原件相同。只读挂载核实 App 版本、构建号和 Applications 快捷方式；当前为临时签名，Gatekeeper 检查未通过。

### 2026-11-19：开放产品卡片并精简三语说明
- 中英文产品卡片分别链接到对应产品页；三语删除指定文案，保留安装步骤和 DMG 下载，内存文案统一为 8 GB 或更大。已核对链接、三语条目及生成一致性。

### 2026-11-19：统一三语产品页背景
- 产品介绍页使用统一近黑色背景并调整文字、分隔线和按钮颜色。在 390 和 1440 像素宽度下核对三种语言的背景和 FAQ 展开。同步核实线上中英文卡片、三语文案和 DMG 校验和。

### 2026-11-19：统一功能区锚点背景
- 产品页在样式表加载前设置根背景，各主内容区共用同一深色。Chrome 核对中文页及 #features 的根元素、正文、首屏和功能区均为 #0b0d14。

### 2026-11-19：润色三语产品页和双语产品卡片
- 产品文案聚焦本地修复、两秒预览、安装准备和项目迁移，移除模型名称，同步搜索和分享摘要。

### 2026-11-19：突出本地修复的隐私说明
- 三语产品页结尾说明视频和照片在 Mac 上处理，无需上传，用户可自行决定是否分享结果。

### 2026-11-19：调整中文产品页标题标点
- 删除「让修复留在本地」标题末尾的句号。
- 删除中文产品页主标题「就在你的 Mac 上」末尾的句号。
- 统一三语产品页标题和栏目短语的句号用法，保留正文断句和 FAQ 问号。

### 2026-11-20：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 小红书媒体报道列表末尾新增 AWS 官方博客的推荐模型自迭代文章，两版各 13 篇。

### 2026-11-20：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。

### 2026-11-20：添加产品页邮件反馈入口
- 三语产品页页脚新增邮件反馈链接，预填收件人 whitelok@gmail.com 和对应语言的反馈主题。

### 2026-11-20：统一中文产品页语言按钮
- 将 English 和 Español 放入同一语言切换组，移除 English 独有的箭头。

### 2026-11-21：三语产品页琴鸟修复演示
- 首页下载按钮旁增加修复对比入口。三个产品页均可在同一时间点切换琴鸟原片与 V1、V1 INT8、V2、V2 INT8 四个修复版本，保留播放或暂停状态。两个 INT8 版本仅供演示。
- 独立播放器展示英文界面修复 10 秒片段的过程，说明已压缩处理等待。三语均标注 Aviceda 的原作、拍摄时间、截取的 7 至 37 秒、静音和转码，并列明片段、修复版本、录屏和封面的 CC BY-SA 3.0 许可。
- 发布素材位于 `assets/products/ezvideorepair/lyrebird/`，含六个 H.264 MP4 和两张封面。五个对比版本各为 30 秒、25 fps、750 帧。原片为 384 × 288，两个 V1 版本为 682 × 512，两个 V2 版本为 1280 × 960。英文录屏为 1600 × 900、31.88 秒，包含实际 10 秒修复片段。
- 逐帧解码六条成片，核对原始帧率、时间戳及视频内的作者、原作与许可链接。将四个修复视频的全部帧统一缩放至 384 × 288，以原始 YUV 像素计算 SHA-256，得到四个不同的值。
- 13 页构建一致。使用最终文件，在关闭硬件视频解码的 Chrome 中检查三语 1440、390 和 320 像素宽度的截图与文字边界。在三语桌面及手机尺寸验证 8.36 秒处同帧切换、播放中切换、快速切换、键盘选择、独立录屏播放、加载失败与重试，同时核对每个文件的实际尺寸和时长，以及禁用 JavaScript 时的五个 MP4 链接。

### 2026-11-21：新增法语产品页与四语水槽实验实录
- 增加 `src/pages/ezvideorepair/product/fr.html` 和根目录 `ezvideorepair_fr.html`，更新公开路由、网站地图、四语互链与 hreflang。法语分享图与首图取自真实法语工作台。其余五幅功能截图及支持、介绍和隐私链接注明英文。
- 四个产品页提供对应语言的 USGS 水槽示例实录及四语合辑。1999 年 9 月 22 日实验的前 5 秒经修复后与原片同步对照。四语 MP4、合辑、封面和首图位于 `assets/products/ezvideorepair/usgs-flume/`。琴鸟原作与 CC BY-SA 3.0 授权独立标注。
- `python3 scripts/build_pages.py --check` 通过。检查全部 14 条路由和 67 个本地 URL，四个播放器均能播放。Chrome 在 320、390、768、1440 像素宽度下的四语页面均无横向溢出，语言切换、图片、导航锚点、法语视频错误状态和键盘切换已验证。
- 经本地 HTTP 完整下载，四语候选安装包 0.0.4 的 SHA-256 为 `c64607f9f7303a360bb71969abf9eb730e2cd074ff0dfc52b1e9753e97db3a64`。四个产品页的操作实录统一使用 `1999-USGS-Flume-30s.mp4` 的前 5 秒。

### 2026-11-21：对齐四语水槽实录与真实工作台截图
- 四种语言均从各自 0.0.4 原始 App 录屏的播放事件后 1.8 秒截取 1300 × 832 工作台。产品页首图、首个播放器封面、图库打开的大图、Open Graph、Twitter 及结构化数据复用同一个对应语言的 JPEG。四语图库另列该语言的时长对话框、模型管理和设置。
- 四语产品页首个播放器均为本语言的 5 秒水槽修复实录，可从首屏直接跳转。琴鸟原片与四个模型版本仍在其后独立展示，保留 Aviceda 和 CC BY-SA 3.0 署名。中英产品目录与中英西营销页同步使用新图，营销页切换为对应语言的水槽实录。
- 新图位于 `assets/products/ezvideorepair/usgs-flume/screens/{zh,en,es,fr}/`。沿用已发布的 MP4 与 DMG。14 条静态路由构建一致；本地在 320、390、768 和 1440 像素宽下检查四语页面，逐项核对 9 个 HTML、16 张 JPEG、4 份 MP4 与 CSS/JS 的完整响应。四语实录均实际解码并定位至 20 秒的同步对比。

### 四语产品页的 USGS 水槽全片对比
- 四个产品页的比较播放器共用 assets/products/ezvideorepair/usgs-flume/comparison/ 下的原片、四个全片修复和原片封面。素材为 1999 年 9 月 22 日的 USGS 水槽实验，来源链接在每个语言页面中。
- 原片 640 × 480，900 帧，30000/1001 fps，30.03 秒。V1 BF16 和 INT8 导出为 682 × 512，V2 BF16 和 INT8 导出为 1280 × 960。官网文件在全部 900 个画面时间戳上对齐，显示比例为 4:3。操作实录仍单独演示前 5 秒。

### 2026-11-22：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 两版首页的四项专利统一显示公开号及名称，移除编号前的描述。

## 2026-11-25 · EZVideoRepair 官网下载

官网 0.0.7（8）自签名安装包的 SHA-256 为 `b966c04f4c2621078f78d1bfab6e41e85709466914ccc05c3df3837be2515e24`。六语下载入口、默认关闭的使用统计说明、设置截图和隐私页已同步。Mac App Store 版不包含 Google Analytics SDK。六种语言的下载链接和隐私页已在桌面和窄屏布局核对。

## 2026-11-27 · EZVideoRepair 德语产品页与实录

- 新增德语产品页和隐私页，七种语言的切换入口、hreflang 和站点地图已同步。德语支持与产品概览链接注明目标页面为英语。已按手机导航的换行高度调整页内跳转位置。
- 德语实录使用 1999 年 USGS 水槽实验原片，在 App 中选择 5 秒并用 EZVR Flash V2 修复。原片与修复片同步对照后，使用已有的整段结果导出 30 秒视频。实录为 1600 × 900、22.04 秒，播放器使用同尺寸德语封面。德语工作台和时长设置截图为 2600 × 1664，模型管理为 1400 × 1400，官网版设置为 940 × 944。
- 七语页面均显示版本 0.0.7、更新日期 2026-11-27。通过本地 HTTP 完整下载官网安装包，大小为 89,146,936 字节，SHA-256 为 `eb47183e3bde813c9271350d90d6627c4bf6300a7280052d939b42a208903d70`。
- 21 个发布页面与源码一致，核对七语页面涉及的 65 个本地路径及页内锚点。Chrome 在 320、390、768 和 1440 像素宽度下检查七语产品页和隐私页，验证德语互链、原图与封面解码、德语实录播放及定位至第 20 秒、比较视频在第 8 秒切换版本，以及播放失败时的德语提示。

## 2026-11-27 · EZVideoRepair 繁体中文与默认入口

- 产品页和隐私页新增繁体中文版，使用台湾用语及「EZ 影片修復助手」名称。繁体中文公开地址为 `/ezvideorepair_zh-hant.html` 和 `/ezvideorepair-privacy_zh-hant.html`。
- 八种语言的产品页和隐私页相互链接，简繁中文使用 `zh-Hans`、`zh-Hant`。两组页面及各自的 `x-default` 均以无语言后缀的简体中文版为默认入口。中英文产品目录、营销页和支持页的通用产品入口也直接进入简体中文版，带语言后缀的链接仍可直接访问。产品页共用单个原生语言下拉框，显示当前语言，保留无脚本链接和浏览器前进、后退时的选择状态。
- 繁体中文产品页独立使用 `ui-demo-zh-hant.mp4`、`ui-poster-zh-hant.jpg` 和 `screens/zh-hant/` 下的四张界面截图。维护源码、生成及录制步骤见 `docs/ezvideorepair-product-page.md`。
- 八语官网下载按钮和结构化数据共用 0.0.7（8）安装包，SHA-256 为 `5d1552748bda5564e8372068875e6d92a67dddad2e28ce8054d95263dedcce00`，文件大小为 89,167,337 字节。
- 繁体中文实录为 1600 × 900、17 秒、408 帧 H.264。23 条路由的源码与产物逐字节一致，验证 73 个本地路径及页内锚点。Chrome 在 320 至 1440 像素间的七种宽度检查八语产品和隐私页，测试键盘、返回与前进、触控模拟、脚本禁用及加载失败时的折叠菜单。八语实录均可播放和跳转，繁体中文封面、截图、比较视频切换和错误提示验证通过。

### 2026-12-01：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 小红书学术论文列表中，FlowBlock 与 HiLaR 使用与 EMNLP 论文相同的会议徽标样式标注 AAAI 2027，并补全 HiLaR 标题前缀。

### 2026-12-01：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 按用户要求，Rethinking 论文在中英文首页的徽标简化为 EMNLP 2027。

### 2026-12-02：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 中英文小红书开源与社区贡献新增 NVIDIA/Megatron-LM PR #9824，两版各 5 项。

### 2026-12-02：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 中英文小红书开源与社区贡献的团队入口改为 rednote-machine-learning GitHub 组织主页。

### 2026-12-02：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 小红书开源条目以 rednote-machine-learning 显示，链接指向 RedKnot 仓库。

### 2026-12-02：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 将中英文首页 rednote-machine-learning 条目的点击目标更新为同名 GitHub 组织主页。

### 2026-12-18：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 小红书工作经历中的 Skill2Env 和 CompoWorld 改用 ICLR 2027 会议徽标。双语检查通过，已核对两版截图和 arXiv 链接。

### 2026-12-19：更新上海大学 JSS 论文
- 中英文首页以论文标题链接至 ScienceDirect，使用 JSS 徽标。已通过双语生成检查，并用 Chrome 对比两版截图及小红书论文链接和徽标的样式。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 上海大学 psobj 论文改为标题链接及 NSS 徽标，已用 Chrome 验证中英文页面的截图和 Google Scholar 链接参数。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 上海大学 Novel data integrity verification schemes in cloud storage 改为 Springer 章节链接和 CIS 徽标，已核对两版页面截图和链接。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 上海大学第四篇论文改用 IEEE Xplore 链接及 ICCSA 2013 徽标。已核对中英文首页的四个标题链接和徽标截图。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 广州大学 Obfuscating encrypted web traffic with combined objects 改用 Springer 章节链接和 ISPEC 2014 徽标，已核对双语页面截图及链接。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 中英文首页的广州大学奖学金条目列出 2010、2011、2012、2013 四个年份，双语检查与截图核对通过。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 广州大学奖学金年份按上海大学多年度奖学金的格式排版，中文使用全角括号与顿号，英文使用圆括号与逗号。已核对双语截图。

### 2026-12-19：通过 JSON 生成双语页面
- 运行 scripts/maintain.py build，双语结构及 HTML 检查通过，更新 index.html 与 index_zh.html；工作经历 6 项、教育 2 项。具体修改见 content/profile/en.json 和 content/profile/zh.json 的 Git 差异。
- 腾讯 KubeGPU 论文改用 Springer 文章链接和 TJSC 徽标。双语检查通过，已核对两版截图和小红书论文样式。

### 2026-12-20：更正 Rethinking 论文会议年份
- 小红书经历中 Rethinking 的标记改为 EMNLP 2026，保留 ACL Anthology 链接。双语首页生成和检查通过，已用 Chrome 核对两版截图及链接。

### 2026-12-20：新增阿里巴巴媒体宣传
- 中英文首页在阿里巴巴经历下按提供顺序新增两条 Bilibili 视频和一篇搜狐报道，保留中文原题与原链接，计数为 3 条。
- 双语页面生成和检查通过。已在 Chrome 中核对 1280px 和 390px 宽度的两版截图、链接顺序及新标签页设置。

### 2026-12-20：更新 KubeGPU 论文和小红书媒体来源
- 中英文首页的电力信息通信新技术大会报道来源统一为「微信公众号」，保留原标题和链接。
- 已重新生成双语首页并通过检查，在 Chrome 中核对了两版媒体来源、KubeGPU 的 TJSC 标记和 Springer 链接。

### 2026-12-20：更新首页社交按钮
- 中英文首页顶部团队按钮改名为 RedNote Machine Learning Team GitHub，随后增加 Personal GitHub 和 Medium。个人链接按用户提供的地址指向 https://whitelok.github.io/ 和 https://medium.com/@whitelok，页脚保持原样。
- 宽屏保留单行相连布局，820px 及以下分三行，团队按钮独占第二行。双语生成与检查通过，Chrome 核对了 320 至 1280px 的 14 种宽度、按钮链接及图标，已查看两版桌面与手机截图。

### 2026-12-20：更新个人资料链接、站点图标和分享封面
- 两版首页的 Personal GitHub 指向 https://github.com/whitelok，Person.sameAs 新增此地址和 https://medium.com/@whitelok。团队 GitHub 仍独立展示，Person.url 仍指向个人网站。
- 重绘 favicon.svg，使用墨黑底、米白 KL 字母和朱红日轮，导出含 16、32、48、64、256px 的 favicon.ico。内置 Imagegen 生成的山脊与红日封面另存为 1200×630 的 og-cover.png，保留原有资源路径。
- 双语页面生成和检查通过，已在 Chrome 中核对两版按钮截图、链接、JSON-LD、分享图片地址及站点图标的多尺寸预览。其余 head 元数据与原版本一致。

<details>
<summary>分享封面生成提示词（内置 Imagegen）</summary>

Create a finished full-bleed 1.91:1 landscape social sharing cover for a machine learning researcher, 1200×630 composition. A collectible contemporary Swiss and East Asian graphic design print. Warm ivory paper, subtle print grain. Left 51% is quiet, with precise, confident, large near-black Swiss grotesk typography, left aligned 7% from left. The name “Karl Luo” in very large heavy tightly kerned Helvetica Neue Bold followed by a vermilion period, on ONE line at mid-left. Below with ample clear space, two smaller but easily legible clean medium black sans-serif lines reading exactly “Machine Learning Systems” and “& AI Infrastructure”. No other text, no labels, logos, signatures or border.
The right half is a dramatic original ink landscape made of mathematical curves, a sculptural black mountain range flowing from the lower middle, with many precise black elegantly undulating fine parallel wireframe contour lines like a scientific loss surface and intricate etched ridges, denser near the lower right. The peaks sweep up towards the right edge. A very large perfectly circular flat vivid vermilion red sun rises behind the black ridgeline at upper right, a few extremely tiny ink birds and delicate stippling suggest scale. Atmospheric misty layering. Rich opaque black against crisp fine ivory lines. The mountains extend off the bottom and right edges but never touch the lettering. Quiet asymmetric luxury art direction with strong negative space. Sharp and striking even in thumbnail. Output the artwork edge to edge, no mockup.

</details>

### 2026-12-20：调整团队链接和站点图标
- RedNote Machine Learning Team GitHub 仅保留在小红书「开源与社区贡献」中，以普通链接展示。页脚 GitHub 改为个人账号。中英文首页顶部保留四个个人按钮，640px 及以下采用两行两列布局。
- 站点图标改为暖白底、朱红色 KL 和橙红日轮，已同步 SVG 和五种尺寸的 ICO。分享封面及个人资料结构化数据不变。
- 双语构建和检查通过。已核对 320 至 1280px 的 12 种宽度、双语桌面和手机截图、链接位置、分享标签及深浅背景中的图标。用户要求合并推送并在部署后复查线上页面。

### 2026-12-20：修复工作经历时间线
- 双语模板的时间线与圆点使用相同的水平位置，竖线从小红书圆点底部开始。入场时只移动条目内容，圆点与竖线保持对齐。
- Chrome 在 1280px 与 390px 下验证中英文各六个圆点在动画中和减少动态效果时的位置，已核对双语放大截图。上一版 e961727 的线上 SVG、ICO 和分享封面与提交一致。

### 2026-12-20：迁移 EZVideoRepair 产品页网址
- 将 21 个产品、营销、隐私和支持页面发布到 /ezvideorepair/ 下，默认简体中文，英文为 /ezvideorepair/en.html。构建脚本读取 src/redirects.json，生成兼容旧网址的静态跳转页。下载和应用更新地址不变。
- 已更新两张产品卡片、语言切换、资源地址、站点地图、规范网址、分享标签和软件结构化数据，补齐辅助页面的摘要。未改个人首页。
- 本地生成和检查通过。核对 23 个内容页面的 785 处站内引用，并通过 Chrome 验证旧网址跳转、查询参数、锚点、无脚本回退、语言切换、安装引导和视频切换。用户要求推送后检查线上效果。

### 2026-12-20：EZVideoRepair 产品页本地预览
- 迁移提交 e87d15c 已部署，线上 46 个文件与提交一致。已核对旧网址跳转、目录入口、语言切换、下载、安装演示、视频和更新清单。
- 八种语言的产品页使用深色雪山首屏，简化顶部导航和文案，保留 Mac 下载、操作录像和原片与两个版本的真实对比。版本与安装、系统要求和隐私说明可展开。雪山仅用作装饰背景。
- 已在本地 Chrome 验证八种语言的按钮、移动菜单、安装引导、视频播放和对比切换，并检查中英文桌面与手机预览。用户要求先预览，UI 暂未提交或推送。

<details>
<summary>雪山背景生成提示词（内置 Imagegen）</summary>

A spectacular photorealistic ultra-wide 2.2:1 landscape photograph to use as full bleed hero wallpaper on a premium Mac video restoration app website. Edge to edge image only, absolutely NO type, lettering, logos, icons, borders, controls or interface. Late blue hour above a large mountain range, photographed on a high end cinema camera. Dreamlike clarity, realistic. The top half is vast very dark almost black, ink navy sky with a few scattered pinpricks of stars, gradually blooming into a rich indigo and gentle lilac twilight glow along the horizon behind the mountain ridges. The UPPER CENTER is absolutely empty dark sky for text later. The breathtaking bottom half: extremely crisp, luminous, intricate, sharp alpine peaks, broad close-up sweeping fluted snow ridges and midnight blue rock shadows, almost abstract folds of silk in snow, cascading layers of distant blue misty crests. A strong single triangular summit on the right at 73% width and 49% height, catching radiant peach-pink last sunlight along its knife-edge, light spilling into long purple and icy blue slopes. Lower jagged peaks on the left with tips lit pale warm amethyst. A delicate wisp of windblown snow trails from the peak. Silhouette in the far foreground falls away to deep blue black at the bottom. Rich, sensuous, tactile, refined cinematic nature photography worthy of a premium high resolution operating system wallpaper. No trees, water, buildings, people, moon, artificial streaks or graphics. Keep mountain tops below the empty top 45 percent.

</details>

### 2026-12-20：发布 EZVideoRepair 新版产品页和分享卡片
- 用户确认预览设计并授权发布。八种语言共用雪山背景和 product.css，保留版本信息、安装引导、反馈、演示与效果切换。原有产品路径、安装包、应用更新地址和 Google Analytics 参数保持不变。
- 更新多语言搜索标题、摘要、Open Graph、Twitter Card 及 SoftwareApplication 数据。分享卡片从本地产品页首屏导出，保留应用图标、产品名和各语言主标题，尺寸为 1200 × 630。应用截图另用各语言的实际工作台封面。
- 已生成并核对 44 个页面，检查 793 处站内引用、语言对应、下载地址和分享图片。Chrome 验证八种语言的窄屏菜单、安装指南、演示播放和原片与两种修复版本的切换。无脚本语言跳转、脚本语法及 Git 空白检查均通过。推送后按用户要求复查正式网址。

### 2026-12-20：发布中英文产品列表雪山卡片
- 中英文列表使用与新版 EZVideoRepair 产品页相同的雪山背景，保留浅色列表页面。桌面采用横向大卡片，手机采用上方文字、下方山景的布局。两张卡片沿用简体中文默认入口 /ezvideorepair/。
- 已重新生成公开 HTML，构建检查和 Git 空白检查通过。Chrome 验证两种语言各 12 种屏宽、整卡点击与键盘跳转，已查看桌面和手机截图。
- 用户预览后要求发布。已停止本地 8765 端口的预览服务，核对 44 个页面通过，两份列表 HTML 与维护源码一致。推送后复查线上中英文列表、雪山背景和产品入口。

### 2026-12-20：英文产品列表链接到英文产品页
- 英文列表的 EZVideoRepair 卡片改为链接到 /ezvideorepair/en.html，目标语言标记为 en，按钮显示「View Product」。中文列表仍使用「查看产品」和 /ezvideorepair/。
- 已从维护源码重新生成页面，44 个页面的构建检查通过。已核对两张卡片的文案、目标链接和产品页规范网址，中文列表与上一版一致。
- 提交 d8daf62 部署后，Chrome 在正式英文列表点击桌面按钮和手机卡片，均进入英文产品页并返回 HTTP 200。中文列表仍进入简体中文产品页。

### 2026-12-20：中英文首页导航使用新版 KL 图标
- 两版导航原先都用红色渐变和白色文字绘制旧标识。改为直接显示站点现有的暖白底朱红 KL 图标，保留 30 × 30 尺寸、姓名和返回页首链接。首页图标引用按文件内容增加版本参数，原有 SVG 和 ICO 文件路径不变。
- 双语首页构建和检查、44 个静态页面检查和 Git 空白检查通过。已在 Chrome 核对本地 1280px 和 375px 下的双语导航截图、图标尺寸和页首链接。

### 2026-12-20：EZVideoRepair 雪山动画与首屏卖点
- 八种语言的产品页在标题上方突出「永久免费」和「离线生成」，保留模型就绪后可以离线修复和导出的说明。下载、演示、各语言链接和产品列表保持原样。
- 页面从同一张 alpine.jpg 采样一层低分辨率预览，由左向右显示原图。动画仅播放一次，结束后移除预览层。减少动态效果或禁用脚本时直接展示高清图。
- 已重新生成页面，Chrome 检查八种语言在 320 至 1440 像素宽度下的排版、按钮和图片加载，核对动画结束与静态显示效果。调整了窄屏山峰位置，避免和换行后的按钮重叠。

### 2026-12-20：EZVideoRepair 免费与离线修复的多语言 SEO
- 更新八种语言的产品页标题、搜索摘要、Open Graph 与 Twitter Card 文案。描述明确说明模型就绪后可以离线使用，无需上传素材。SoftwareApplication 同步描述，新增 isAccessibleForFree 为 true 和 Offer 价格为 0。
- 重新生成并检查 44 个页面。逐页验证标题、描述、免费标记、规范网址与各语言链接，确认正文、安装包地址和雪山分享封面保持不变。

### 2026-12-20：中英文产品列表的雪山动画和免费离线卖点
- 列表卡片在产品名下方展示「永久免费」「离线生成」和对应英文，保留原有平台、隐私说明与各语言产品链接。移动端调整雪山位置，为按钮下方的山峰留出空间。
- 将详情页的雪山动画和卖点样式提取到 assets/products/ezvideorepair/alpine.js 与 alpine.css，供两个列表和八种语言的产品页共用。减少动态效果或关闭脚本时直接显示清晰原图。
- 已生成并检查 44 个页面，Chrome 核对两版卡片的 16 种宽度、键盘跳转和静态回退。复查八种语言的产品页动画、语言选择与下载入口，确认详情页仅变更样式和脚本引用。

### 2026-12-20：中英文首页 Medium 后新增产品列表入口
- 中文首页的「产品列表」指向 products.html，英文首页的「Products」指向 products_en.html。站内链接在当前标签页打开。宽度不超过 640 像素时，第五个按钮横跨两列。
- 同步更新双语 JSON 和模板并重新生成首页，构建与检查通过。Chrome 核对两版首页各 18 种宽度的布局及截图，验证鼠标、键盘跳转与返回首页的语言一致。

### 2026-12-20：英文首页产品入口更名为 Research To Products
- Medium 后的英文入口改为「Research To Products」，仍指向 products_en.html。英文按钮组在宽度不超过 720 像素时切换到两列。中文「产品列表」及其布局保持不变。
- 重新生成双语首页并核对构建，Chrome 检查两版各 20 种屏宽的布局，以及点击、键盘访问和返回首页的跳转。

### 2026-12-21：中英文产品列表标题与 SEO
- 中英文产品列表的主标题与首页入口一致，分别为「产品列表」和「Research To Products」。浏览器标题保留 Karl Luo 署名，中文页的小标题同步使用新的英文名称。
- 更新双语摘要、Open Graph 和 Twitter Card，沿用各语言的雪山封面。增加 CollectionPage 和 ItemList 结构化数据，将两个网址及语言关联加入 sitemap.xml，默认网址为 products.html。
- 已重新生成并检查 44 个页面。在 Chrome 核对两种语言的标题、分享标签、站点地图和跳转。英文页在 400 像素及以下调整标题字号，两版在 320 至 1360 像素的 12 种宽度下均完整显示。

### 2026-12-21：双语首页入口与列表页统一使用 Research To Products
- 按用户最新指定，中英文均保留固定名称「Research To Products」。首页按钮、列表主标题、浏览器标题、Open Graph、Twitter Card 和 CollectionPage 名称均使用该写法。两版的简介、摘要、分享图片及目标网址仍对应各自的语言。
- 中文首页与英文首页使用相同的 720 像素布局切换宽度。重新生成双语首页与静态页，Chrome 核对两版的首页入口、12 种宽度的列表标题、语言切换、产品跳转和 SEO 数据。

### 2026-12-21：产品页与列表卡片的雪山循环动画
- 修改共用的 alpine.css，并更新八种语言产品页和中英文列表页的样式版本。雪山从高清开始，向左逐渐模糊，再向右恢复高清，每 8 秒一轮，光线和清晰度变化保持同步。开启减少动态效果或禁用脚本时保留静态高清图。
- Chrome 验证十个页面在桌面和手机宽度下的两个周期。中英文产品页和卡片自然播放 16 秒后仍继续运行，每页仅请求一次雪山图片。页面正文、链接与 SEO 内容未变。

### 2026-12-21：雪山整体失焦，向右扫光恢复高清
- 八种语言的产品页和中英文列表卡片共用 alpine.css?v=3 和 alpine.js?v=2。每 8 秒循环一次。前半段整张原图逐渐失焦，后半段由左向右扫光恢复高清。复用已加载的原图，移除了低分辨率画布。文字和按钮始终清晰。
- Chrome 本地检查 10 个页面在 1360 和 390 像素宽度下的两个周期，每页只加载一次雪山图片。中文产品页与卡片自然播放 18 秒后均已进入第三轮。中英文产品页和卡片在减少动态效果或关闭脚本时显示静态高清图。

### 2026-12-22：EZVideoRepair 修复效果同步对比
- 八种语言产品页的 #comparison 直接展示原片、EZVR Flash V2 和 EZVR Flash V1。桌面并排，手机竖排。三段帝王蝶视频进入视野后静音同步循环，共用暂停键和进度条，离开时暂停。上方操作演示独立播放。
- 使用各自视频首帧作封面，保留原片封面，补充两个模型的封面。更新 page.js、product.css、页面资源版本及 scripts/build_pages.py 的三路视频检查。禁用脚本时可使用各自的原生控件。
- 本地 Chrome 核对八种语言在 1440 和 390 像素宽度下的自动播放与布局。另验证中英文的循环、暂停、拖动进度、滚动离开与返回，以及单路延迟、加载失败和浏览器阻止自动播放时的处理。44 页构建检查通过。

### 2026-12-22：对比播放条显示共同缓冲进度
- 同步播放版本 c617c2a 已部署。线上 Chrome 逐页验证八种语言的桌面和手机宽度，三段视频都能在没有点击的情况下自动播放并循环。首次加载可能等待缓冲。
- 共用播放条以紫色显示已播放部分，浅灰色显示各路视频共同缓冲的区间，深灰色保留未加载的间隙。百分比按共同缓冲时长占全片时长的比例计算，八种语言均有本地化标签。
- 本地检查八种语言在 1440 和 390 像素下的布局、完整缓冲状态，以及空缓冲、三路进度不一致和跳转产生不连续区间时的显示。

### 2026-12-22：提前缓冲三段对比视频
- 八种语言产品页的原片、EZVR Flash V2、V1 使用 preload="auto"，页面打开后可提前缓冲，进入视野才开始同步播放。上方操作演示仍按需加载。page.js 兼容脚本运行前已经加载的视频元数据，构建检查覆盖三路预加载配置。
- 本地 Chrome 八种语言在 1440 和 390 像素下均验证了滚动前缓冲且保持暂停、滚动后同步播放。模拟 16 Mbps 带宽、100 毫秒延迟，首屏停留 2 秒后下滑，三路开始播放的等待时间从约 798 毫秒降至 37 毫秒。仅停留 100 毫秒时仍需约 375 毫秒。实际等待时间受网络和浏览器预加载策略影响。
- 中英文另验证循环、暂停、拖动进度和滚动离开后返回。未改动视频文件。

### 2026-12-22：压缩 EZVideoRepair 帝王蝶对比视频
- 仅替换 assets/products/ezvideorepair/monarch/comparison 下三段 MP4。共 12,539,928 字节降到 4,615,959 字节，减少 63.19%，合计平均码率从 16.61 降至 6.11 Mbps。URL、封面和操作演示保持不变。
- 原片仅移除编码器信息并重新封装，解码后逐帧数据的 SHA-256 与旧版相同。V1 和 V2 采用 libx264 veryslow，CRF 分别为 21 和 22，保留 faststart、原分辨率、29.97 fps 和全部 181 帧的时间戳。相对 ce7e79c 中对应文件，平均 VMAF 分别为 98.60 和 98.94。后续如需重新压缩，应使用该提交中的源视频以免反复有损编码。
- 本地 Chrome 核对八种语言在 1440 和 390 像素下的同步播放。模拟 100 毫秒延迟、停留 2 秒后滚动，首轮播放中测得的累计等待在 8 Mbps 下由约 5.43 秒降至 0 秒，在 12 Mbps 下由约 0.90 秒降至 0.04 秒。实际表现取决于网络。同步循环、暂停、拖动进度和恢复播放均通过测试。

### 2026-12-24：EZVideoRepair 产品页 DMG 下载点击统计
- 八种语言产品页共用 page.js，沿用 G-XBS6JF7VRM。点击站内 EZVideoRepair 安装包下载链接触发 ezvideorepair_dmg_download_click。dmg_version 取自实际 DMG 文件名，download_time_utc 记录点击时的 UTC 时间，另传公开的安装包文件名和扩展名。地区由 GA4 推断，网页不请求定位。统计仅覆盖按钮点击，无法确认传输完成或安装成功。
- 产品页「隐私与数据」同步说明网页下载统计，应用内统计开关保持原样。按版本查看 GA4 报表需在对应媒体资源中将 dmg_version 注册为事件范围的自定义维度。地区和时间使用 GA4 内置维度。
- 本地 Chrome 使用实际 Google 标签，在 390 和 1440 像素下核对八种语言的下载及 GA4 请求，确认一次点击仅发出一条对应事件，版本为 0.0.11。另测键盘下载、模拟换版、无关文件、取消点击及统计脚本被拦截。使用本地替身文件并拦截统计请求，未写入正式报表。44 个页面构建及一致性检查、JavaScript 语法和 git diff --check 通过。

### 2026-12-28：新增通明湖中心的 RedKnot 报道
- 在中英文首页小红书媒体列表首位加入 [位置无关缓存系统RedKnot发布，优化RAG与智能体工作负载并提升整体并发度](https://mp.weixin.qq.com/s/BZhKCtHBVQK5xHj8cmI-vw)，沿用原文标题及「微信公众号」来源标记。两版计数从 13 篇增至 14 篇。
- 更新 content/profile/en.json 和 zh.json 后通过 scripts/maintain.py check 与 build 重新生成两版首页。Chrome 在 1440 和 390 像素下验证链接唯一、计数和截图排版，git diff --check 通过。

### 2026-12-28：补充 RedKnot 报道的公众号名称
- 核对微信原文后，将小红书媒体列表首条 RedKnot 报道的来源改为「微信公众号 · 通明湖中心」。中英文模板仅对这条来源标记启用整体换行。
- 已运行 scripts/maintain.py check 和 build。Chrome 在 320、375、390 和 1440 像素下验证两版来源标记完整，链接唯一，媒体计数仍为 14，git diff --check 通过。

### 2026-12-28：补齐其余 6 篇微信报道的公众号名称
- 核对微信原文署名后，同步更新两版首页。SparseGear、RedKnot 长文本推理和 GR-Inference 来自「小红书技术REDtech」，电力信息通信大会报道来自「通明湖中心」，两篇 OneModel 报道分别来自「推广搜老油条」和「机器很不爱学习」。其中前一篇 OneModel 引用的是合集内的小节，保留原有标题。
- 运行 scripts/maintain.py check 和 build，通过 git diff --check。Chrome 在 320、375、390 和 1440 像素下核实 7 条来源均与链接对应，标记不拆行，截图显示正常。两版各有 14 条媒体报道，标题、链接和顺序不变。

### 2026-12-28：英文首页微信报道来源前缀改为 WeChat
- 按用户要求，仅将英文首页小红书 Press 列表中 7 篇微信报道的来源前缀改为「WeChat · 」。公众号原名、标题、链接和顺序保持不变。中文首页仍用「微信公众号 · 」。
- 运行 scripts/maintain.py build 和 check，通过 git diff --check。Chrome 在 320、375、390 和 1440 像素宽度下核对两版首页，7 条微信来源均完整显示，媒体报道仍为 14 条。

### 2026-12-28：英文首页小红书媒体报道标题英译
- 按用户要求，将英文首页小红书 Press 列表中的 13 条中文标题译为英文，保留原有 AWS 英文标题、所有来源署名和链接顺序。7 条微信来源沿用「WeChat · 中文公众号名」。中文首页保持不变。
- 在译文与来源之间留一个空格，允许窄屏在署名前换行。运行 scripts/maintain.py build 和 check，通过 git diff --check。Chrome 在 320、375、390 和 1440 像素宽度下逐条核对两版的 14 个标题、链接及来源，确认公众号署名完整，列表无横向溢出。

### 2026-12-28：英文首页小红书媒体来源英译
- 按用户要求，仅将英文首页小红书 Press 列表中的 4 处来源改成 Xiaohongshu、Zhihu（2 条）和 AWS Official Blog。AWS 署名可整体换行。7 条微信报道的中文公众号名、全部标题和链接均保持不变。中文首页未改动。
- 运行 scripts/maintain.py build 和 check，通过 git diff --check。Chrome 在 320、375、390 和 1440 像素宽度下核对双语首页各 14 条媒体报道，4 处新署名和 7 条微信署名均完整显示，无横向溢出。

### 2026-12-29：英文首页阿里巴巴媒体报道标题英译
- 按用户要求，将阿里巴巴 Press 中关于浙江隔离中心、上海交大菜鸟驿站和达摩院工作体验的 3 个标题译为英文。来源已有英文名 Bilibili、Sohu、Bilibili，保留原名和链接，标题与来源间留出换行位置。中文首页未改动。
- 运行 scripts/maintain.py build 和 check，通过 git diff --check。Chrome 在 320、375、390 和 1440 像素宽度下核对两版首页的 3 个标题、来源和链接，列表无横向溢出。

### 2026-12-29：首页 SEO 和 GitHub Pages 发布范围
- GitHub Pages 使用 Jekyll。新增 _config.yml，在发布时排除维护模板、内容源、脚本及内部文档，保留全部正式页面、旧入口、下载和静态资源。同步更新 docs/structure.md。
- 按用户要求更新英文摘要以及 Open Graph、Twitter 和 ProfilePage 的描述。双语首页工作与教育栏目改用 h2，复用原 class。中文首页和英文产品目录回到英文首页的链接统一为 /，保留 /index.html。
- 运行 maintain.py build、check 和 build_pages.py、--check，通过 git diff --check。按排除规则核对 25 个正式页面、21 个兼容页面及站内资源引用。Chrome 使用相同渲染设置，在 1440 和 390 像素宽度下对比双语首页及英文目录与 113df27 的截图，6 组像素一致，语言切换及返回首页跳转正常。
- 6cd8e96 部署成功。线上核验 25 个正式页面和 21 个兼容页面，检查 /index.html 及 5 个安装包地址，抽查的 15 个维护路径均返回 404。双语首页和英文目录的 6 组线上截图与原版一致。

### 2026-12-29：《长街夜行》网页版
- 按用户要求，将已有的含配乐单文件游戏原样发布到 games/lantern-quest/index.html，使用 /games/lantern-quest/ 访问。未更改首页入口或游戏逻辑，保留原项目和开发素材。
- 本地 Chrome 通过键鼠开箱、接任务、暂停、刷新续玩以及模拟触屏横竖屏检查。键盘和触屏操作均能启动内嵌的 60 秒循环配乐。

### 2026-12-29：《长街夜行》十六关版
- 将原版更新为含《归潮》《画外春》《失声夜》的 16 关单文件成品，保留 /games/lantern-quest/ 入口和原有存档。发布文件与来源会话最新的 HTML、十六关 ZIP 内的 HTML 逐字节一致。开局按 N、H、Y 分别直达第 4、8、13 关。
- 在临时目录运行原项目的 journey、legacy、touch-ink 和 smoke 测试，验证 16 关通关、旧存档、四个独立存档位、第 8 至 16 关模拟触屏操作、开箱、暂停和刷新续玩。未修改首页。

### 2026-12-29：小红书新增 TreeStack 论文
- 核对 arXiv 摘要页的标题、作者和首次提交日期（2026-12-28）。在中英文首页小红书论文列表首位加入 TreeStack，链接为 https://arxiv.org/abs/2612.44947，标注 arXiv 2612.44947。两版论文数由 16 增至 17，原有条目顺序不变。
- 运行 scripts/maintain.py build 和 check，通过 git diff --check。Chrome 在 320、375、390 和 1440 像素宽度下检查两版的标题、署名、链接、顺序与计数，新增条目无横向溢出。

### 2026-12-29：中英文首页论文发表信息与链接校正
- 两版各更新 8 篇。小红书的 PACT、Akashic 统一使用 HTTPS arXiv 摘要链接，PACT 显示 arXiv 编号，RedKnot 题名改用 KV Reuse。腾讯的 KubeGPU 按期刊卷期标注 TJSC 2023。
- 上海大学的三篇论文分别标注 JSS 2015、ICIS 2014 和 CSA 2013。psOBJ 改为 Springer 章节直链，因年份记录不一，继续只显示 NSS。保留原有 ICLR 2027、AAAI 2027、EMNLP 2026 和 ISPEC 2014 标记。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 检查两版 23 篇论文的顺序、题名、链接和标记，小红书仍为 17 篇。320、375、390 和 1440 像素宽度下均无横向溢出，已核对两版截图。

### 2026-12-29：确认 psOBJ 会议年份为 NSS 2014
- [NSS 2014 官方日程第 3 页](https://nsclab.org/nss2014/NSS2014Program.pdf#page=3)在 10 月 16 日 A3 场次列出 psOBJ 及三位作者。[Springer 第 8792 卷](https://link.springer.com/book/10.1007/978-3-319-11698-3)将该文收录于西安 NSS 2014 论文集第 96–109 页。章节页的 NSS 2015 字段与会议原始记录冲突，按会议日程标注。
- 中英文首页上海大学经历中仅将该论文的 NSS 补为 NSS 2014，标题和 Springer 链接未改。构建、一致性检查和 git diff --check 通过。Chrome 在 320、375、390 和 1440 像素宽度下检查两版 23 篇论文并核对截图，标记正常，无横向溢出。

### 2026-12-29：同步 psOBJ 论文正式题名
- 将中英文首页上海大学经历中的论文标题统一为 [psOBJ: Defending against Traffic Analysis with pseudo-Objects](https://link.springer.com/chapter/10.1007/978-3-319-11698-3_8)，仅调整大小写，保留 NSS 2014 标记和 Springer 原链接。
- 构建、一致性检查及 git diff --check 通过。Chrome 已核对两版题名和截图，320、375、390、1440 像素宽度均无横向溢出。

### 2026-12-30：《长街夜行·回灯录》游戏页 SEO
- 为 games/lantern-quest/index.html 增加标题、摘要、规范链接、屏幕阅读器可读的 H1、Open Graph、Twitter 大图卡片和 VideoGame JSON-LD。使用游戏原画 og-cover.png，规范网址加入根目录 sitemap.xml。仅有简体中文版，未添加其他语言链接。下次替换单文件发行版时需保留这些网站改动。
- 保留关卡名和游戏全名，开放双指缩放，按住摇杆或攻击键时避免误缩放。已用本地 Chrome 验证标题、分享图、结构化数据、柳湾村和水镜街，并模拟手机横竖屏双指操作。游戏内嵌资源未改动。

### 2026-12-30：小红书新增 REDKNOT-MLA 跨前缀复用论文
- 核对 arXiv 正式题名、作者和首发日期（2026-12-29）。在中英文首页小红书论文列表首位添加 [REDKNOT-MLA: Cross-Prefix Deep-State Reuse for Multi-Agent Systems on DeepSeek-V4.1-Flash](https://arxiv.org/abs/2612.46785)，标注 arXiv 2612.46785。保留原有 RedKnot-MLA（2609.07008），小红书论文增至 18 篇，每版合计 24 篇。
- 运行 scripts/maintain.py build、check 和 git diff --check。用 Chrome 在 320、375、390、1440 像素宽度下核对两版显示和截图，原有条目的标题、链接、顺序与标记未变。

### 2026-12-30：上海大学补充 CIT 2014 论文
- 中英文首页在 JSS 2015 之后补入 [MIC-GPU-CPU 心电仿真论文](https://ieeexplore.ieee.org/document/6984716/)，使用 IEEE 正式题名和 CIT 2014 标记。上海大学论文增至 5 篇，两版各有 25 篇。未核实该文的 SCI、EI 检索情况，原分项统计保持不变。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 核对两版在 320、375、390、1440 像素宽度下的排版及截图，原有 24 篇的题名、链接、顺序和标记均未变。

### 2026-12-30：上海大学论文按时间倒序排列
- 中英文首页沿用小红书论文从新到旧的顺序，上海大学的 5 篇依次为 JSS 2015、NSS 2014、CIT 2014、ICIS 2014、CSA 2013。同年按会议月份倒序排列，分别为 [NSS（10 月）](https://link.springer.com/book/10.1007/978-3-319-11698-3)、[CIT（9 月）](https://api.crossref.org/works/10.1109/CIT.2014.38) 和 [ICIS（6 月）](https://link.springer.com/book/10.1007/978-3-319-10509-3)。
- 运行 scripts/maintain.py build、check 和 git diff --check。比对两版 JSON 和 HTML，确认仅对调 JSS 与 NSS 两项。Chrome 在 1440 和 375 像素宽度下的截图均显示 5 篇，顺序一致，无横向溢出。

### 2026-12-31：小红书新增 DailyPapers 报道
- 在中英文首页小红书媒体列表首位加入 [DailyPapers 对 RedKnot-MLA 的报道](https://dailypapers.io/blogs/three-infrastructure-plays-that-make-ai-faster-reuse-routing-and-4-bit-attention)，英文保留原题，中文使用译名。两版均由 14 篇增至 15 篇。
- 运行 scripts/maintain.py build、check 和 git diff --check。已核对原文标题和论文链接，并通过 Chrome 检查两版的报道链接、来源、计数及 320、375、390、1440 像素宽度下的排版，查阅桌面和手机截图。

### 2026-12-31：DailyPapers 保留英文原题，小红书新增微信报道
- 将中文首页的 DailyPapers 标题改回英文原题。两版均在该条之前添加[微信报道](https://mp.weixin.qq.com/s/NXGHIVOWM5oyacGdGCTLsQ)，媒体计数增至 16 篇。微信要求验证，尚未核实原题和公众号名，暂用「阅读小红书相关报道」及对应英文链接文字。
- 运行 scripts/maintain.py build、check 和 git diff --check。离线 Chrome 验证两版链接唯一、来源及计数正确，320、375、390、1440 像素宽度下均无横向溢出，并核对桌面和手机截图。

### 2026-12-31：补齐小红书与 AWS 合作报道的中英文标题
- 将小红书媒体列表首篇微信报道的临时文字替换为用户提供的「小红书携手亚马逊云科技，让推荐模型自我迭代」，英文译为「Xiaohongshu Partners with AWS to Build Self-Improving Recommendation Models」。公众号名称仍未确认，保留「微信公众号」和「WeChat」来源标记。
- 运行 scripts/maintain.py build、check 和 git diff --check。离线 Chrome 在 320、375、390、1440 像素宽度下检查两版标题和链接，并核对桌面、手机截图。两版均为 16 篇，顺序不变。

### 2026-12-31：补齐亚马逊云科技公众号名称
- 用户确认小红书与 AWS 合作报道来自「亚马逊云科技」。中文首页标注「微信公众号 · 亚马逊云科技」，英文首页标注「WeChat · 亚马逊云科技」。保留标题、链接和列表顺序。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 在 320、375、390、1440 像素宽度下验证署名完整，无横向溢出，并核对桌面和手机截图。两版均有 16 篇媒体报道，其中 8 条微信报道的公众号名逐一对应。

### 2026-12-31：英文首页保留微信文章的中文标题
- 按用户要求，按链接和条目 ID 匹配中文首页，将英文首页小红书 Press 中的 8 条微信报道改回中文标题。保留「WeChat · 公众号名」、原有链接、顺序和其他 8 条报道。中文首页未变。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 逐条比对两版微信标题、链接和公众号名称，在 320、375、390、1440 像素宽度下检查署名换行及排版，并核对桌面和手机截图。两版各有 16 篇媒体报道。

### 2026-12-31：英文首页小红书和阿里巴巴的媒体报道恢复中文标题
- 对照中文首页和历史记录，将英文首页小红书的 7 条、阿里巴巴的 3 条中文报道改回中文标题。保留 DailyPapers 英文原题及此前恢复的 8 条微信标题。来源、链接、顺序和计数均未改动，中文首页未变。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 逐条核对两版的 19 条报道，在 320、375、390、1440 像素宽度下检查排版并核对桌面和手机截图。

### 2026-12-31：英文首页为中文报道标题标注语言
- 仅在小红书 15 条和阿里巴巴 3 条中文报道的标题链接上添加 `lang="zh-CN"`。DailyPapers 和来源标记沿用页面的英文设置。删除这 18 个属性后，英文 HTML 与修改前逐字节一致，中文首页未变。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 检查两版首页的语言标记及排版，英文首页两组 Press 在 320、375、390、1440 像素宽度下的截图与修改前完全一致。

### 2026-12-31：中文首页为英文论文和 DailyPapers 标题标注语言
- 为小红书 18 篇、腾讯 1 篇、上海大学 5 篇、广州大学 1 篇英文论文和 DailyPapers 的 1 条英文报道标题添加 `lang="en"`。移除这 26 个新增属性后，中文 HTML 与原版逐字节一致，英文首页未变。
- 运行 scripts/maintain.py build、check 和 git diff --check。Chrome 检查两版首页的标题、网址、来源和语言。中文首页的四组论文和 DailyPapers 在 320、375、390、1440 像素宽度下共 20 组前后截图完全一致。

### 2026-12-31：补齐中英文首页混排文字的语言标记
- 英文首页新增 32 处 `lang="zh-CN"`，包括语言切换、中文姓名、公司、产品、项目及 8 条微信署名中的公众号名称。WeChat 仍继承英文。中文首页新增 22 处 `lang="en"`，包括语言切换、英文姓名和校名、个人及团队链接、4 条 PR 说明、奖项和荣誉。
- 从 JSON 和模板重新生成首页。原有 44 处标题语言标记、文案、URL、样式、脚本和两版 head 均保持不变。运行 scripts/maintain.py build、check 和 git diff --check。
- Chrome 核对两版正文共 98 处局部语言标记，对比 320、375、390、1440 像素宽度的截图与排版。文字换行、控件位置和高度均未改变。部分字形的像素有细微差异，英文页个别文字框的宽度差为 1/64 CSS 像素。

### 2026-12-31：产品列表与 EZVideoRepair 多语产品页
- 中文列表的浏览器标题、平台、产品名和署名补充英文标记。七种非英语产品页按原文标注英文专名，保留本地菜单语言与阿拉伯语方向。共享安装演示也标注英文产品名。英文列表和英文产品页 HTML 保持不变。
- 从 src/pages/ 重新生成页面，核对 44 个产物。Chrome 对比 10 页及 8 种语言的四步安装引导，文案和链接一致。320、390、1440 像素宽度下文字换行和页面尺寸不变，部分字形边缘有细微渲染差异。没有更换应用版本、媒体或下载地址。上线检查记录在 App 主工作树的 docs/PROJECT_MEMORY.md。

### 2026-12-31：双语首页六项优化
- 中英文模板加深次要文字颜色、增大列表字号和间距、为工作及教育经历保留 72px 锚点偏移，增加 main 地标、装饰图标隐藏属性与折叠标题焦点框。首屏直接显示，保留下方的入场动效。中文分享图的 Open Graph 和 Twitter 替代文字按原封面本地化。
- 手机宽度下调整职位标题换行、长链接断行及 arXiv 标注排版。运行 scripts/maintain.py build、check 与 git diff --check。核对生成文件与模板输出、两版正文、每页 66 个链接、URL、锚点和原有语言标记。除中文图片替代文字外，其他头部信息保持不变。
- Chrome 在 320 至 1440 像素的 16 种宽度检查两版首页，无横向溢出。对照截图检查首屏、论文、媒体和教育区。验证首屏 50 帧保持可见、视口下方的渐入动画、减少动态效果偏好、键盘折叠与聚焦操作、桌面和移动端两个经历锚点的位置。

### 2026-12-31 双语产品列表与八语产品页八项优化
- 加深产品列表小标题和页脚颜色。产品页在小屏无脚本时展开导航，关闭安装指南后焦点返回原入口或菜单按钮。引导正文独立滚动，短横屏并排显示图示和步骤。开启减少动态效果时，用户手动启动对比视频，离开再进入需重新播放。普通模式保留三段视频提前缓冲及同步播放。
- 德语统一使用 Sie。简中作者链接指向中文首页，繁中和西语标明英文目标。八语隐私说明区分网页浏览、下载点击和应用内可选统计。保留 0.0.13 应用、媒体、页面地址、下载链接及结构化定价 0。改动的五份样式与脚本按内容摘要更新缓存标识。
- 从 src/pages/ 构建并校验 44 个产物，运行脚本语法和 git diff --check。Chrome 检查 10 页各 15 种宽度、八语无脚本菜单、四步安装引导、键盘焦点、两种动效偏好、同步播放和拖动。仅拦截验证下载事件，未发送测试流量。

### 2027-01-01 八语产品页对比视频性能
- 保留原片和 H.264 请求路径。V1、V2 从 ce7e79c 分别生成 AV1 备选文件，优先用于支持的浏览器，三段合计从 4,615,959 字节降到 3,545,645 字节。编码参数见 docs/ezvideorepair-product-page.md。逐帧核对时间戳，画面分辨率、帧率与 181 帧长度不变。V1、V2 平均 VMAF 为 98.69、99.13，SSIM 为 0.98898、0.99567。对照 1.2 秒和 3.7 秒时的显示效果。
- 保留提前加载，拖动时限制预览频率并跳过尚未共同缓冲的区间，松手后同步定位。构建时检查 AV1 摘要和 H.264 回退顺序。Chrome 验证八语桌面与手机布局、鼠标和模拟触摸、手动播放、同步循环、单路故障及无脚本控件。
- 本地 Chrome 模拟 8 Mbps、100 毫秒延迟，DOMContentLoaded 后 150 毫秒滚动到对比区，五轮中位数为滚入后起播 121 → 47 毫秒，暂停并拖至 5.19 秒后显示目标帧 1265 → 849 毫秒。结果取决于网络、解码器和缓存。未变更应用发行版、下载、演示或封面。
- 首次上线核验发现切换语言时脚本可能先于视频选源运行。此时 NETWORK_NO_SOURCE 是临时状态。改为监听真实错误，并在页面加载完成后补查错过的备用源失败事件。Chrome 本地连续切换八种语言共 40 次，均已正常播放、离开暂停并保留控制栏。
