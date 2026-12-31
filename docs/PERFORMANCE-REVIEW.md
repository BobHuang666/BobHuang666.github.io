# 网站性能复测

## 正式站发布复测 · 1755867

对照 [优化前的审计](https://github.com/BobHuang666/BobHuang666.github.io/actions/runs/52758712495) 和 [更新后的审计](https://github.com/BobHuang666/BobHuang666.github.io/actions/runs/52778041268)。两轮均使用 Lighthouse 12.6.1 桌面预设，每页各测一次。以下为线上实验室数据，实际用户的网络和设备表现可能不同。

| 正式站页面 | 优化前 | 优化后 |
| --- | ---: | ---: |
| [首页](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643875788-64407.report.html) | 84 | 91 |
| [档案](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643876332-1182.report.html) | 86 | 100 |
| [博客列表](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643876847-41276.report.html) | 90 | 100 |
| [友链](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643877792-21049.report.html) | 94 | 100 |
| [同好](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643878371-17188.report.html) | 86 | 100 |
| [足迹](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643879065-6471.report.html) | 75 | 99 |
| [年度报告](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643879764-50980.report.html) | 首次审计 | 100 |
| [科研详情](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643880460-22415.report.html) | 首次审计 | 100 |
| [错误页](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643880977-80552.report.html) | 100 | 100 |
| [404](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643881607-27839.report.html) | 100 | 100 |
| [文章详情](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643882172-98974.report.html) | 82 | 99 |
| [项目](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798643882660-91627.report.html) | 91 | 100 |

12 页的无障碍、最佳实践和 SEO 均为 100 分。

| 页面 | CLS | 最大内容绘制（ms） | 总阻塞时间（ms） | 请求数 | 网络传输量（KiB） |
| --- | ---: | ---: | ---: | ---: |
| 首页 | 0 → 0 | 1065 → 787 | 321 → 228 | 46 → 12 | 388.3 → 233.4 |
| 足迹 | 0.968 → 0 | 755 → 846 | 0 → 0 | 42 → 22 | 406.0 → 332.8 |
| 文章详情 | 0.354 → 0 | 883 → 895 | 0 → 10 | 77 → 21 | 833.7 → 490.9 |

足迹和文章详情的布局偏移降至 0。两页的最大内容绘制时间分别增加了 91 ms 和 12 ms，需结合后续多次测量判断趋势。首页总阻塞时间减少了 93 ms，仍是下一轮可优先排查的指标。

## 优化前的审计结果

基于 [c621692 的 GitHub Pages 审计](https://github.com/BobHuang666/BobHuang666.github.io/actions/runs/52758712495)，Lighthouse 12.6.1，桌面预设。原报告由 Lighthouse 临时托管，链接可能过期。

| 页面 | 性能 | 无障碍 | 最佳实践 | SEO |
| --- | ---: | ---: | ---: | ---: |
| [首页](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637151592-8355.report.html) | 84 | 100 | 100 | 100 |
| [档案](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637152099-57549.report.html) | 86 | 100 | 100 | 100 |
| [博客列表](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637152703-11865.report.html) | 90 | 100 | 100 | 100 |
| [友链](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637153059-71508.report.html) | 94 | 100 | 100 | 100 |
| [同好](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637153519-22842.report.html) | 86 | 100 | 100 | 100 |
| [足迹](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637153968-73102.report.html) | 75 | 100 | 100 | 100 |
| [错误页](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637154442-51972.report.html) | 100 | 100 | 100 | 100 |
| [404](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637154860-34336.report.html) | 100 | 100 | 100 | 100 |
| [文章](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637155690-22341.report.html) | 82 | 100 | 100 | 100 |
| [项目详情](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1798637156005-58162.report.html) | 91 | 100 | 100 | 100 |

足迹的累计布局偏移（CLS）为 0.968，主要来自地图加载后面板换位和页脚下移。文章的 CLS 为 0.354，主要来自页脚和目录列。首页总阻塞时间（TBT）为 321 ms，本地未复现同等程度的阻塞。

## 同机前后对照

本地生产构建使用 Lighthouse 12.8.2 和 Headless Chrome 159，桌面预设 1350 × 940，模拟节流。每页每版各跑一次，拦截外部 HTTPS 请求。下表比较同一环境的两次测量，分数受机器负载影响，不能直接替代线上结果。

| 页面 | 性能分 | CLS | 最大内容绘制（ms） | 请求数 | 网络传输量（KiB） |
| --- | ---: | ---: | ---: | ---: | ---: |
| 足迹 | 74 → 100 | 0.947 → 0 | 1050 → 621 | 41 → 21 | 405.4 → 312.0 |
| 文章 | 81 → 100 | 0.354 → 0 | 1051 → 810 | 77 → 20 | 813.4 → 471.0 |
| 首页 | 99 → 100 | 0 → 0 | 756 → 508 | 45 → 12 | 362.2 → 213.9 |
| 档案 | 100 → 100 | 0 → 0 | 733 → 508 | 41 → 22 | 278.5 → 173.6 |

## 已完成的调整

- 为页面骨架、地图、统计卡片和项目封面预留空间，文章在首次绘制前确定目录列。
- 首页优先请求首屏主图，其他页面只提前加载对应路由的静态依赖。助手和知识库在首次打开时加载，图表与评论在接近阅读位置时加载。
- 统一首页两个项目预览的图片格式选择。项目图片按实际访问缓存，服务工作线程的安装预缓存清单由 1,980.39 KiB 降至 210.95 KiB。该体积是未压缩的文件大小，与上表传输量分别统计。
- 入口体积检查改为解析 Vite 生成的模块标签，防止分包名称掩盖意外依赖。原有体积上限不变。
- 发布审计增加年度报告和科研详情，覆盖 12 个页面。

## 复测方法

执行 `npm run check`、`npm run build`、`npm run size` 和 `python -X utf8 scripts/ui-smoke.py`，随后运行 `npm run preview -- --host 127.0.0.1 --port 4173`。本地性能检查可在 PowerShell 使用以下命令，替换 Hash 路径即可复测其他页面。

```powershell
npx --yes lighthouse@12.8.2 "http://127.0.0.1:4173/#/travel" --preset=desktop --only-categories=performance --chrome-flags="--headless --disable-extensions --no-first-run" --blocked-url-patterns="https://*" --output=json --output-path="$env:TEMP/travel-lighthouse.json"
```

后续重点复查首页总阻塞时间、足迹和文章的 CLS，以及包含第三方评论与统计脚本时的请求规模。
