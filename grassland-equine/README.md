# 内蒙古马业数字门户

前端提供沉浸式产业首页、种源等四篇独立专题、系统公告与联系我们。首页从奔马和家谱出发，沿太阳花马、牧养、赛场与旷野影像进入赛马、走马和观赏马的用途图鉴，再介绍育种、马乳生产与销售。末章用亲缘标记、步态信号、赛道实拍回放和批次档案介绍马匹从登记到交易的记录。公开页面共用页头和页脚，专题导览与产业服务的目录分别复用同一份配置。公告和联系可在两处直达。站内页面在原页签阅读，已接入产业服务在新页签打开。专题正文可查出处。`backend/` 提供公共头和页脚共用的只读专题目录。

## 本地运行

使用 Node.js 22.12 或更高版本，从本目录进入前端。

```powershell
cd frontend
npm ci
npm run dev
```

开发默认通过 Vite 代理向本机 8080 端口读取专题目录。启动服务需要 JDK 21，见[后端构建与启动说明](backend/README.md)。只开发页面时可在 `frontend/.env.development.local` 设置 `VITE_PORTAL_API_ENABLED=false`，修改后重启 Vite。服务暂时不可用时，公共头与页脚均显示随站点发布的四条专题链接。

### 一键启动入口

仓库根目录放了 `start-dev.cmd` 与 `start-dev.ps1`，一条命令把本地环境整套拉起来：后端专题目录服务、门户前端，以及前端 Vite 插件自动带起的基因星图与繁育厅。

在 cmd 里直接用 `.cmd` 那个：

```bat
cd /d "D:\内蒙\智慧马场系统\智慧马产业"
start-dev.cmd
```

也可以直接双击 `start-dev.cmd`。它只是包装器，负责找到 PowerShell 并转交 `start-dev.ps1`，真正的逻辑都在 `.ps1` 里；`.cmd` 会把控制台代码页临时切到 UTF-8，退出时恢复原设置。

在 PowerShell 里则用 `.ps1` 那个（首次执行可能被执行策略拦住，见下）：

```powershell
.\start-dev.ps1
```

| 参数 | 作用 |
| --- | --- |
| `-FrontendPort` | 前端端口，默认 5173。Vite 只监听本机 IPv6 回环，用 `http://localhost:5173` 打开。 |
| `-BackendPort` | 后端端口，默认 8080。前端开发代理会跟着这个端口走。 |
| `-SkipBackend` | 不启动后端。只调试页面时用，专题目录回落到随包发布的链接。 |
| `-SkipFrontend` | 不启动前端。只调试接口时用。 |
| `-Rebuild` | 强制重新构建后端产物，不复用已有的 JAR。 |

脚本会检查 Node.js 与 JDK 版本、复用已占端口上的可用后端、补装前端依赖，并在后端产物缺失时用 Maven Wrapper 构建。前端日志在当前窗口，后端日志写到仓库根的 `logs/`。按 Ctrl+C 结束，后端会一并停掉。

在 PowerShell 里直接跑 `.ps1` 被拦时，执行策略是机器级设置，不用改它，用 `.cmd` 包装器即可；也可以只在当前窗口放行：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\start-dev.ps1
```

访问终端显示的本机地址。公告和联系页分别位于 `/notices` 与 `/contact`。专题路径为 `/stories/bloodlines`、`/stories/racing`、`/stories/sunflower`。执行 `npm run build` 检查 TypeScript 并生成 `frontend/dist/`，使用 `npm run preview` 预览。发布到静态服务器时，为应用页面配置回退到 `index.html`，以支持直接打开和刷新各公开页面。静态文件按实际路径和状态返回。生产构建默认可独立静态部署。需要在线读取专题目录时，在构建环境或 `.env.production.local` 设置 `VITE_PORTAL_API_ENABLED=true`，并在站点网关把 `/api/` 转发给后端。

## 生产部署

在装有 Docker Engine、Buildx 和 Compose 插件的 Linux 服务器上，从仓库根目录直接构建并启动门户、IMS 和 API。

```bash
docker compose up -d --build
```

站点默认监听 `127.0.0.1:8088`。直接使用服务器 IP、接入域名和 HTTPS，或通过 Jenkins 发布及回退的操作见[Docker 上线手册](../docs/workflow/jenkins-docker.md)。

也可安装上传目录监听服务，每次上传完整源码压缩包后自动构建并切换版本。[上传发布操作](../docs/workflow/jenkins-docker.md#上传源码压缩包自动发布)

## 2026-12-02 本机联机复验

前端 `npm run dev` 起于 5173 端口，后端以构建产物起于 127.0.0.1:8080，两者同时运行。`npm run typecheck` 通过，`npm run build` 通过并生成 `frontend/dist/`。开发代理 `GET /api/v1/portal/topics` 返回 200 与四个专题，浏览器内直接 `fetch` 同一路径同样返回 200。首页、四篇专题、`/breeding`、`/notices`、`/contact` 及 `/breeding/horses`、`/breeding/pedigree` 均返回 200，页面无错误边界。生产预览（`vite preview`，4173 端口）打开 `/stories/sunflower` 渲染完整专题，含场记、封面、问答、篇内目录墙与浏览器窗口。

本次未做浏览器端接口目录接入验证：公共头与页脚的专题导览菜单读随版本发布的导航配置，页面运行时不发出 `/api/` 请求，两者的差异见[前端接入](../docs/frontend/system-integration.md#专题目录接口)。仓库内不含前端测试源码，`npm test` 报告 “No test files found”，因此既有测试数无法在当前工作区重跑。

生产环境需要接收前端异常时，在 `frontend/.env.production.local` 或构建平台填写 `VITE_SENTRY_DSN` 为 Sentry 项目的公开客户端 DSN，然后重新执行 `npm run build`。默认值为空，浏览器会跳过监控加载。错误上报的字段和过滤规则见[前端工程规范](../docs/frontend/README.md#技术与依赖)。

## 内容与维护

开始新的开发阶段先查[产品总纲](../prd/总纲.md)、[系统架构](../docs/architecture.md)和[提交与评审规范](../docs/workflow/git.md)。目录中每一项产业服务都能从总纲找到当前状态及下阶段的决策点。

| 修改什么 | 从哪里开始 |
| --- | --- |
| 首页图文和发布媒体路径 | [home.ts](frontend/src/features/portal/content/home.ts) |
| 专题导语、正文、页内目录所用标题和出处 | [stories.ts](frontend/src/features/portal/content/stories.ts) |
| 专题封面、插图与图注 | [story-illustrations.ts](frontend/src/features/portal/content/story-illustrations.ts) |
| 公开公告与联系方式 | [public-information.ts](frontend/src/features/portal/content/public-information.ts) · [展示范围](../prd/公众门户/门户首页.md#公告与联系) |
| 页头与页脚的目的地、产业服务地址 | [navigation.ts](frontend/src/features/portal/content/navigation.ts) · [环境配置与备案维护](../docs/frontend/README.md) |
| 前端分层、局部 CSS、路由和部署约定 | [前端工程规范](../docs/frontend/README.md) |
| 封装功能请求、处理响应或运行 `npm test` | [Axios 调用规范](../docs/frontend/http-client.md) · [本地验证与提交规则](../docs/workflow/git.md) |
| Java/Spring 编码、DTO 命名、接口与交付约定 | [后端工程规范](../docs/backend/README.md) |
| 补拍与替换正式媒体 | [媒体交付单](../prd/公众门户/媒体交付.md)，发布文件放在 `frontend/public/media/` |

范围与交付依据见[门户 PRD](../prd/公众门户/门户首页.md)、[项目规范](../docs/README.md)、[研究资料](../prd/公众门户/研究与出处.md)及[视觉技能](../.agents/skills/public-portal-design/SKILL.md)。
