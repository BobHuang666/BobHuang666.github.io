# Bob Huang 个人站 · 界面改版与验收记录

## 第六轮 · 首页公告、分享预览与时间主题

- 首页在年度报告与最近文章之间显示最新的 0–3 条已发布公告。无公告时隐藏整个区域，超过三条时提供全部公告入口。每则一行，溢出的标题可暂停或继续横向滚动，减少动态效果时可手动横滑。
- 首页按访客本地时间切换天空。05:00 起为晨光，09:00 起为白天，17:00 起为黄昏，20:00 至次日 05:00 为夜空。保留全站明暗主题的手动选择。
- 文章和项目通过「分享」查看封面，复制独立的 `/share/blog/<id>/` 或 `/share/projects/<id>/` 链接。打开后转到原来的站内地址。直接复制带 `#` 的地址仍然是旧链接。
- [分享页插件](../scripts/share-plugin.ts)在构建时为 6 篇公开文章及 4 个项目生成 HTML 和 1200 × 630 JPEG 封面，草稿与预缓存均不包含这些分享资源。部署流程使用 Noto Sans CJK 中文字体。外部平台的展示效果需在发布后验证。

## 第五轮 · 首页、旅行、追星与友链

- 首页保留主城传送门，加入签名下划线、星轨分隔和章节色标。平板尺寸的代表项目改用横幅截图。
- 旅行页的底图、图例和路线按明暗主题配色。指南针只在中国地图总览出现。行程记录用里程邮戳和分段路线，济州岛行程按城市展示。
- 追星打卡按年份排成日历手账，周边收藏使用标明用途的[商品图](IMAGE-SOURCES.md)。追星年数维持原有算法。
- 统一按下、悬停、栏目切换和图片加载反馈，跟随系统的减少动态效果设置。深色主题调整卡片底色、文字、边框和焦点颜色。
- 友链用建筑、月夜两种线稿区分站点，展示链接域名，保留复制和申请入口。

### 第五轮验收

通过 `npm run check`、`npm run build` 和 `npm run size`。首屏关键 JS 为 99.69 KB，CSS 合计 47.64 KB，均为 gzip 体积。离线预缓存仍为 14 项。

本地生产包在 Chromium 中检查了 320、390、513、640、768、930、1024 和 1280 像素宽度，覆盖浅色常规动效和深色减少动效。检查了行程展开、地图切换、追星页键盘切换、友链地址和项目图片放大返回焦点。另在开发页核对地图缩放与指南针显示。

## 第四轮 · 艺人墙、唱片墙与项目截图

追星页按屏幕宽度调整 7 张艺人卡片的排列，另列 14 张唱片封面。图片按需加载，不加入离线预缓存。首页与项目详情共用封面，墨尺并排展示桌面和手机界面，AiCV 分屏呈现已有截图，善堂系统和 iGEM 更新了网页截图。选图与原始页面见[图片来源](IMAGE-SOURCES.md)。

## 第三轮 · 排版、档案与项目详情

本轮按当时的视觉优先级调整，保留原有筛选、目录、关联入口和截图放大方式。剩余方向见[设计备选清单](DESIGN-OPTIONS.md)。

| 页面 | 调整 | 本地生产包截图 |
| --- | --- | --- |
| 文章 | 正文 16px，行高 1.9，常规阅读列最大宽度 42rem。分区标题、卡片标题、日期和标签共用字号变量 | [手机](./ui-review/layout/reader-390.jpg) |
| 获奖 | 同组记录共用外框，标题、日期、主办方和级别各自对齐。极窄屏下主办方独占一行 | [桌面](./ui-review/layout/awards-1440.jpg) · [手机暗色](./ui-review/layout/awards-390.jpg) |
| 实习与培训 | 分段时间线区分岗位、单位与周期，保留详情展开和项目链接 | [平板](./ui-review/layout/internship-900.jpg) |
| 项目 | 首屏展示用途、截图、已有入口、角色和周期。正文先列成果，再说明背景与个人分工。墨尺用绿色稿纸，AiCV 用蓝色横线，iGEM 用青紫点阵，善堂系统用暖棕档案边框 | [墨尺](./ui-review/layout/ink-1440.jpg) · [AiCV 手机暗色](./ui-review/layout/aicv-390.jpg) · [iGEM 平板暗色](./ui-review/layout/igem-900.jpg) |

### 第三轮验收

- Chromium 在减少动效模式下检查首页、文章列表与正文、获奖、实习、友链、旅行、追星和四个项目详情。明暗主题各检查 320、390、513、704、768、900、1440 像素，未发现整页横向溢出。
- 复测获奖分组、搜索和定位焦点，实习详情展开，专注阅读，项目图放大与退出，以及移动端和桌面端目录的键盘跳转。未访问外部网站。
- 类型检查、ESLint、生产构建和体积检查通过。按 gzip 计，首屏关键 JS 99.19 KB，全部 JS 1317.03 KB，CSS 42.94 KB。

## 第二轮 · 信息层级和主题统一

下表为第二轮实现。首轮截图和验收数据保留在下方，便于比较。

| 页面 | 改动 | 实际截图 |
| --- | --- | --- |
| 主城 | 传送门周围绘制星轨，文章类别沿用归档配色，精选项目和文章拥有不同的展示层级 | [桌面](./ui-review/refined/home-1440.jpg) |
| 任务中心 | 四个项目分别使用笔尖、名片、DNA 和档案簿标志。项目选择、技术清单和案例详情共享标志和配色。窄屏保留短标题 | [桌面](./ui-review/refined/projects-1440.jpg) · [平板暗色](./ui-review/refined/projects-900.jpg) · [手机](./ui-review/refined/projects-390.jpg) |
| 获奖记录 | 从左至右显示类别、奖项及级别。日期和主办方放在赛事下方。搜索定位保留边框和焦点 | [桌面](./ui-review/refined/awards-1440.jpg) · [手机](./ui-review/refined/awards-390.jpg) |
| 攻略日志 | 按年分组，分开日期、标题摘要和分类，键盘与鼠标均可发现链接 | [桌面](./ui-review/refined/journal-1440.jpg) · [手机](./ui-review/refined/journal-390.jpg) |
| 旅行 | 路线、里程和日期始终可见。点击标题定位地图，在卡片底部展开各段交通与备注 | [桌面](./ui-review/refined/trip-1440.jpg) · [手机](./ui-review/refined/trip-390.jpg) |
| 追星日记 | 页头用唱片图形，艺人简介与关注时间分层。演出和打卡按年份分组 | [平板暗色](./ui-review/refined/idols-900.jpg) |

![现在的获奖记录](./ui-review/refined/awards-1440.jpg)

### 组件与设计参考

[OrbitScene](../src/shared/components/layout/OrbitScene.tsx) 提供页头插图，[ProjectMark](../src/shared/components/ui/ProjectMark.tsx) 管理项目图标，[GroupHeading](../src/shared/components/ui/GroupHeading.tsx) 管理年份及计数。[identity.css](../src/identity.css) 集中定义主题色、内容间距和不同信息层级的表现。获奖等级标签按「国际级、国家级、省级、市级、校级、院系级」分别使用玫红、暖棕、青绿、天青、蓝色、紫色，明暗主题各有一组对应色值，色板由 `--level-*` 变量维护。添加项目时按 ID 指定图标和颜色，未指定时使用默认标志。

本轮直接阅读并使用了 [Anthropic frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) 和 [Vercel web-design-guidelines](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)。前者用于构思星轨主题、确定排版和分组方式，后者用于检查焦点、触控、长文字、动效和明暗主题。两者均未加入项目依赖。可选的安装命令如下。

```sh
npx skills add anthropics/skills@frontend-design
npx skills add vercel-labs/agent-skills@web-design-guidelines
```

### 第二轮验收

- 在 Chromium 里检查 320、390、900 和 1440 像素宽的 12 个视图，另抽查 513 至 1090 像素之间的 8 个宽度。未发现整页横向溢出。
- 手机明暗各 30 个状态，所选 axe-core 规则未报告违规。复测中移除了地图工具栏的淡入效果，避免加载时文字对比度过低。
- 类型检查、ESLint、生产构建、体积预算及普通和减少动效两组生产包回归通过。新增键盘展开与收起行程明细的测试。按 gzip 计，首屏关键 JS 180.20 KB，全部 JS 1299.64 KB，CSS 37.04 KB。
- 自动检查范围和外部服务限制同首轮。尚未做真实访客可用性测试。

## 第一轮 · 原始实现与截图

[首页桌面版](./ui-review/implemented/home-1440.jpg) · [首页手机版](./ui-review/implemented/home-390.jpg) · [墨尺复盘](./ui-review/implemented/project-390.jpg) · [足迹地图](./ui-review/implemented/travel-390.jpg) · [南京行程暗色版](./ui-review/implemented/nanjing-1440.jpg)

截图来自本地运行的 React 页面。[最初的评审](./UI-UX-AUDIT.md)保留了改版前截图和交互样稿，方便对照。

![改版后的首页](./ui-review/implemented/home-1440.jpg)

## 可以直接体验的路径

在站点域名或本地开发地址后加上表中的路径，也可以从首页进入。

| 入口 | 操作与预期结果 |
| --- | --- |
| `#/` | 查看最近三篇文章和代表项目。点击主城传送门打开南京参赛行程，轻点独立信标三次仍能打开隐藏频道 |
| `#/travel?trip=trip-nanjing-2026` | 看到珠海、南京、揭阳三地及航段。点击获奖记录直达相应条目。地图总览里选年份、缩放后打开行程，再退出会恢复原视野 |
| `#/profile?tab=awards&award=icpc-nanjing-2026` | 目标奖项获得焦点。可以按时间、级别、类别浏览，也可以搜索其他记录。iGEM 荣誉和 Wiki 项目可互跳 |
| `#/?section=projects&project=aicv-resume` | 项目选择器保留 AiCV。进入详情查看个人贡献、难点和对应解决方式，或转到实习经历。返回时仍选中 AiCV |
| `#/blog` | 选择标签后进入文章，返回列表保留筛选。长文支持目录跳转、专注阅读和继续阅读。代码可以用键盘横向滚动，复制失败可以手动选择 |
| `#/fandom?tab=concerts` | 演出票根按场馆、地点和时间展示。栏目支持方向键、Home、End 和底部翻页。收藏筛选可通过地址分享 |
| `#/friends` | 可浏览友链、复制本站信息、查看申请方式。私人名片入口独立，生成前可以查看选中字段并返回修改 |
| `#/404`、`#/500` | 提供返回主城和恢复操作。404 仍可启动小游戏 |

![选中的南京 ICPC 行程](./ui-review/implemented/nanjing-1440.jpg)

## 维护约定

- [site.css](../src/site.css) 定义全站明暗色、字体、页宽和交互状态。[sections.css](../src/sections.css) 管理专题和内容页面，[home.css](../src/features/home/home.css) 管理主城场景。新页面可复用 `PageIntro`、`SectionTabs`、`Chip`、`StatPill` 和 `CopyButton`。
- 通过 [awards.ts](../src/data/awards.ts) 的稳定 ID、`tripId` 和 `projectId` 连接对应经历。奖项和学生工作可通过 `link` 字段挂外部推文链接，在获奖记录与经历卡片中显示「查看公众号推文」，以新窗口打开；经历卡片里的相关奖项链接可用 `shortTitle` 缩短显示。给实习添加项目关联时维护 [profile.ts](../src/data/profile.ts)。教育经历可带 `rank` 字段，显示在就读时间之后；技能证书列表按时间倒序展示。保留原有 ID，以免旧链接失效。
- 搜索面板和导航共用 [siteLinks.ts](../src/shared/navigation/siteLinks.ts)。本机记录最多保存 3 个从搜索打开的条目 ID 和 1 篇未读完文章的 ID 与进度，均可清除。关闭浏览器存储不影响访问。
- 周边收藏的 5 条示例保留在 [fandom.ts](../src/data/fandom.ts) 中并标为 `draft`，统计和助手只使用 1 条公开记录。AiCV 未提供体验链接，页面隐藏该操作。教育记录显示起止年月。

## 验收

| 检查 | 本地结果 |
| --- | --- |
| 手机首屏 390 × 844 | 地图绘图区起点从约 613 px 提前到 268 px，缩放和地点选择在首屏内。墨尺首个技术问题标题在约 770 px 处 |
| 桌面首屏 1440 × 900 | 地图绘图区起点从约 619 px 提前到 279 px，缩放工具完整可见 |
| Chromium 响应式布局抽查 | 320、390、720、900、1440 CSS px 宽度，明暗主题，未发现整页横向滚动 |
| axe-core 4.14.1 | 手机宽度 390，明暗各 30 个页面或交互状态。所选 WCAG 2 A、AA 及 2.1、2.2 AA 规则未报告违规 |
| 生产包 | TypeScript、ESLint、Vite 构建和体积预算通过。首屏关键 JS 178.04 KB，全部 JS 1297.26 KB，CSS 33.54 KB，均按 gzip 计 |
| [浏览器回归脚本](../scripts/ui-smoke.py) | 在生产构建上通过普通动效和减少动效两组手机检查。脚本限制为本地资源，不调用外部服务 |

在安装了 Python Playwright 和 Chromium 的环境里，从项目根目录复测。

```sh
npm run check
npm run build
npm run size
python scripts/ui-smoke.py
```

构建仍会提示部分懒加载分块较大、KaTeX 空分块和浏览器数据过期。自动检查不能替代真机、Safari、读屏软件或真实访客测试。外部评论、远程图片、模型服务及需要口令的名片解锁与导出未做端到端验证。
