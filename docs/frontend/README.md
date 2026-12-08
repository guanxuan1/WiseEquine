# 前端工程规范

本规范适用于 `grassland-equine/frontend/`。门户采用 Vite、React、TypeScript、React Router 和 Tailwind CSS。专题正文与媒体随站点发布，专题目录支持通过 Axios 读取 Spring 服务。种源档案库、牧场管理、产销服务、赛事数据通过公共头及页脚提供产业服务入口。每个系统独立建设前端。涉及查询、录入和授权的规则，在相应系统有 PRD 与接口时启用。

| 开发任务 | 查阅位置 |
| --- | --- |
| 开发新功能前查已有范围、判断是否需要新增功能域 | [PRD 总纲](../../prd/总纲.md) · [跨端架构与边界](../architecture.md) |
| 选择 Radix、Recharts、Zustand 或 Sentry 的使用位置 | [React 组件库与配套工具](component-library.md) |
| 暂存与提交可独立验证的最小改动，完成上线与规范回写 | [Git 提交规范](../workflow/git.md) · [端到端交付](../workflow/delivery.md) |
| 新增页面、确定代码归属、维护链接和发布内容 | 本页的工程边界和路由契约 |
| 编写门户镜头、专题或系统操作页，处理焦点、反馈及降级 | [界面、状态与可访问性](interface-and-state.md) |
| 编写 `*.api.ts`、选请求方法、传正文或查询参数、处理取消及异常 | [Axios 请求方法、拦截器与示例](http-client.md) |
| 维护专题目录查询、接入表单、授权或导出 | [系统数据与接口接入](system-integration.md) |
| 复现构建、测量性能、验证浏览器与发布行为 | [质量与交付](quality-and-delivery.md) |
| 选择门户摄影构图，或判断系统工作台、表单与看板适用的视觉方法 | [公众门户技能档案](../skills/public-portal-design/SKILL.md) · [按任务选用系统 UI 技能](../skills/README.md) |

## 技术与依赖

- 入口为 `index.html` 和 `src/main.tsx`。Node.js 下限见 `package.json#engines`，当前为 22.12。直接依赖固定版本，连同 `package-lock.json` 更新，用 `npm ci` 在干净环境复现。
- TypeScript 采用 `strict`、`isolatedModules` 与 `noEmit`。来自 URL、存储、文件和服务端的值先以 `unknown` 接收，通过守卫收窄。评审时核对非空断言、`any`、类型断言和忽略检查的语句是否掩盖契约缺项。为可缺失字段声明具体类型，例如 `championFilm: string | null` 和 `Filing.number: string | null`。缺值保留自己的含义。
- Vite 使用 React 官方插件处理 JSX 与开发热更新，使用 Tailwind Vite 插件编译样式。React Router 负责路由，Axios 负责 HTTP。采用新组件库、查询库、图表或动效库时，在有关需求中给出解决的问题、已有方案的限制、首包影响及清理方式。页面、重型编辑器与图表按实际使用位置动态加载。
- 复合控件使用 Radix UI Primitives。专题目录、家谱代际选择和落蹄放大镜由库处理控件语义与键盘操作，排版、颜色和镜头遮罩继续读取项目 CSS。数据图表使用 Recharts，步态波形接近视口时才载入。新图表应提供单位、数据含义和可读的文字说明。[界面规范](interface-and-state.md) · [步态波形实现](../../grassland-equine/frontend/src/features/portal/components/data-studio/GaitWaveform.tsx)
- 需要跨路由复用的专题目录由 Zustand 管理。功能 store 调用已封装的 API，订阅者按所需字段读取。截止到刷新或关闭页面，已成功取得的目录可以跨专题复用。镜头进度、鼠标坐标和单页开合状态留在章节内部。[专题目录 store](../../grassland-equine/frontend/src/features/portal/stores/portal-topics.ts)
- 错误监控采用 Sentry React。入口处理 React 渲染错误、路由异常和浏览器未捕获异常，过滤预期的路由 404 与主动取消。事件保留错误类型、来源和应用栈位置，清除原始错误消息、查询参数和用户数据。构建环境中的 `VITE_SENTRY_DSN` 为空时跳过 SDK 加载。修改捕获范围时同步检查脱敏和异常恢复行为。[启动入口](../../grassland-equine/frontend/src/observability/monitoring.ts) · [事件过滤](../../grassland-equine/frontend/src/observability/sentry.ts)
- 组件和类型用 PascalCase，页面以 `Page` 结尾，钩子以 `use` 开头，事件回调用 `on` 开头。组件目录和 CSS 文件使用小写连字符，机器标识与显示标题分别维护，例如专题标识 `bloodlines` 与标题“从祖辈读起”分别服务于路由和展示。

## 文件归属与依赖方向

以下路径均相对前端工程。新增一个能力，先在所属功能内完成最小可用实现。需要复用时，再按所有调用方共同依赖的层级提取。

```text
main.tsx → App.tsx → router → views（路由与页面组合）
                               └─ features/<业务>/components（展示 .tsx、局部 .css）
                                     ├─ content（已发布资料）
                                     └─ hooks → stores（需要跨页共享时）→ 功能 api → api/http
跨功能组件 → 样式令牌与 Radix 原语          可视化章节 → 按需加载 Recharts
```

依赖从使用方指向能力提供方。路由装配页面，业务组件不反向导入页面；基础组件不依赖某篇马业专题。单页读取可由功能 hook 直接调用功能 API。目录 store 只保存已校验的业务数据。外部组件库的类型在控件或图表边界内使用，领域模型以用户任务和数据契约命名。

| 位置 | 维护内容 | 本项目示例 |
| --- | --- | --- |
| `src/main.tsx`、`src/App.tsx` | 挂载、全局样式、路由装配和历史位置恢复 | 只在首页预加载主海报。通过路由 `lazy` 单独载入首页和专题页面。 |
| `src/router/` | 路由表、加载、未找到、异常恢复和页面元信息 | `routes.ts` 维护路由、异步页面入口与错误边界。`RouteFeedback.tsx` 提供可读反馈。`usePageMetadata.ts` 在离开专题时恢复标题与摘要。 |
| `src/views/{home,story}/` | 页面组合、阅读顺序与页面专属排版 | `PortalHomePage.tsx` 组织连续镜头。`PortalStoryPage.tsx` 绑定路由专题，再交给 `story-reader/` 展示。 |
| `src/features/portal/components/` | 具有门户业务含义的展示与交互 | `pedigree-explorer`、`sunflower-archive`、`pasture-journal`、`race-results` 和 `field-cinema` 各自维护镜头。`viewport-film` 管理播放。`portal-footer` 承载导航。 |
| `src/features/portal/hooks/` | 多章节共享的浏览器交互 | `useStoryScroll.ts` 管理开场与种源交接。`useScrollSequence.ts` 把一个章节的滚动距离换算为进度和当前镜头。`usePortalHomeScroll.ts` 让首页的页面滚动由共用层接管。`rail-scroll.ts` 登记卡片墙与页面滚动层之间的滚轮归属。 |
| `src/features/portal/stores/` | 在多个路由间共用的功能状态 | `portal-topics.ts` 管理公开专题的加载、订阅、会话内复用与取消。 |
| `src/observability/` | 可选上报和日志脱敏 | `monitoring.ts` 仅在配置公开 DSN 时加载 SDK；`sentry.ts` 过滤事件。 |
| `src/features/portal/content/` | 可发布的文本、来源与站点配置 | `home.ts` 定义媒体与首页通用文案，`stories.ts` 定义专题，`pedigree.ts` 维护已核实的个体谱系，`navigation.ts` 定义导航分组与服务入口。 |
| `src/components/`、`src/styles/` | 跨功能的界面与样式 | `brand/Brand.tsx`、`tokens.css` 和 `global.css`。`scroll/glide-scroll.ts` 提供页面级平滑滚动，门户首页、数字育种与太阳花马专题共用。共享层不读取门户文章、草场选择或未来系统的缓存。 |
| `src/api/`、`src/features/portal/api/` | 公共传输协议与有业务含义的查询或写入 | `http/client.ts` 挂载 Axios 拦截器并封装五种请求方法。`topics.api.ts` 维护目录路径、响应守卫和函数签名。 |
| `public/media/` | 对访客公开的成品素材 | 源码以 `/media/文件名` 引用。原始合同、带个人信息的档案和未授权原片由资料方另行保管。 |

应用可以装配具体页面。页面调用功能组件和钩子。组件读取明示的输入或本功能内容。跨功能使用公开组件、类型或稳定路由。以一个专题为例，阅读页的 JSX 在 `StoryFeature.tsx`，移动端目录的焦点和滚动监听在 `useStoryContents.ts`，照片与图注在 `story-illustrations.ts`，排版在 `views/story/story.css`。新增 JSX 写在页面或展示组件的 `.tsx` 文件，纯 `.ts` 维护操作、算法、数据与请求。JSX 可以绑定变量、映射列表、条件渲染，以及将动态值传给 CSS 自定义属性。固定颜色、间距、断点和动画规则由 CSS 维护。通用布局用 Tailwind 工具类或 CSS 中的 `@apply`，摄影章节在本地 CSS 中维护遮罩、镜头和滚动进度。

具体页面在路由入口动态导入，避免在共同使用的 `index.ts` 同步导出所有页面。组件独有样式与实现就近存放。只有某一页使用的帮助函数留在该页。后续一个真实的系统功能可以按需要增加 `api/`、输入校验或数据映射，无需预建空目录。

## 按功能开发与评审

新增或修改界面时必须使用对应项目技能。面向公众的浏览和阅读使用[门户技能](../skills/public-portal-design/SKILL.md)；面向业务人员的筛选、录入、审核和分析使用[业务界面技能](../skills/product-interface-design/SKILL.md)。工程上的组件选择、状态所有者、输入方式和样式边界以[组件库规范](component-library.md)为准。

| 改动 | 归属及验收 |
| --- | --- |
| 增加可直达页面 | 在 `src/views/<page>/` 组合展示组件，在 `src/router/routes.ts` 注册懒加载入口。用真实 URL 验证直达、刷新、前进后退、标题和错误路由。[现有路由表](../../grassland-equine/frontend/src/router/routes.ts) |
| 新增或调整门户章节 | 在 `features/portal/components/<chapter>/` 就近放展示组件、局部 CSS、章节数据与专属钩子。跨章公用的滚动测量才上移至功能的 `hooks/`。从前章滚入、章内往返、直达锚点和离开章节分别检查。[首页装配](../../grassland-equine/frontend/src/views/home/PortalHomePage.tsx) |
| 引入业务接口 | 在功能 `api/` 里暴露 `fetchPortalTopics` 这类用例函数。视图只消费已校验的数据，hook 负责请求时机与取消。共享客户端负责 HTTP；领域路由名、草稿字段和标题映射留在所属功能。验证真实协议、错误信封、字段不符和过期请求。[Axios 用法](http-client.md) |
| 调整共享组件或钩子 | 通过属性、返回值和回调表达依赖，跨功能走公开接口。给共享能力起能描述用途的名字，用 `import type` 引入纯类型。更改参数、默认值或事件时检查全部调用方及键盘行为。 |
| 调整环境配置、公共协议或依赖 | API 环境值由 `api/config.ts` 读取，监控配置在 `src/main.tsx` 传给监控入口。浏览器可读取全部 `VITE_*` 配置。修改公开字段、空值、错误码或默认路由时，同步更新后端、守卫、调用示例和测试。更新依赖时用锁文件复现开发和生产构建。 |

组件渲染应由当前输入决定。单个控件的选中或展开状态由最近的控制组件管理，多个视图共享的选择提升到共同父级。能从标识和数据派生的标题、数量或可见项直接计算。列表使用稳定的业务标识作为 key，保证排序与筛选后焦点和选中项仍属于同一对象。请求、监听器、计时器、媒体与 Canvas 资源由持有它们的 hook 或 store 创建和清理。增加共享状态时明确写入方、有效期及最后一个订阅者离开时的行为。

## 公开路由与内容维护

- 首页 `/`、系统公告 `/notices`、联系我们 `/contact`、产业市场 `/market` 与 `/market/:horseId`，以及三条专题路径 `/stories/bloodlines`、`/stories/racing`、`/stories/sunflower` 支持直接打开和刷新。用 React Router 的 `Link` 做站内跨页导航，文章目录用真实片段链接，外部出处使用可复制的原站链接。产业市场的报价是随页面发布的演示序列。
- 公告示例与机构联络渠道位于[公开信息配置](../../grassland-equine/frontend/src/features/portal/content/public-information.ts)。示例赛事就地标明性质。邮箱和电话分别维护，缺项显示“待公布”，取得适合公开的真实资料后再启用对应链接。
- 首页章节使用 `#home`、`#bloodline`、`#pedigree`、`#sunflower`、`#pasture`、`#racing`、`#race-results`、`#cinema`、`#equine-uses`、`#industry`、`#data-studio` 和 `#portal-footer`。年鉴导入和四份事件可分别定位到 `#sunflower-origins`、`#sunflower-2023`、`#sunflower-2025-plan`、`#sunflower-2025` 和 `#sunflower-2026`。文章内每节有稳定且唯一的 `section.id`。改标题、调画面顺序时核对旧链接，分别验证刷新、浏览器后退及专题返回原章。
- 修改专题时核对 `StoryId`、章节、插图映射、公共头及页脚的专题链接和相邻文章。撤下的专题在 `stories.ts` 里标记 `withdrawn: true`，正文与出处留档但不再进路由与目录接口，`useStoryPage` 只在未撤下的篇目里查找。每个 `section.sourceIds` 都须能解析到本篇 `sources` 中的真实记录。日期、地点、组别、单位和报道时点跟随数字。缺成绩仍为未知。首页摘录与专题的事实一致，图像身份证明及发布授权见内容资料。[研究与出处](../../prd/公众门户/研究与出处.md) · [媒体交付单](../../prd/公众门户/媒体交付.md)
- 种源档案库、牧场管理、产销服务和赛事数据的展示地址分别由 `VITE_BREEDING_SITE_URL`、`VITE_RANCH_SITE_URL`、`VITE_TRADE_SITE_URL`、`VITE_RACING_SITE_URL` 提供。采用 Vite 构建时配置，本地修改后重启，已发布站点需要重新构建。缺地址时该名称链接到本站 `/contact`，不加状态标注。[页脚备案配置](../../grassland-equine/frontend/src/features/portal/content/footer.ts)分别维护 `filings[].number` 与 `href`。缺号显示“待补充”，仅有号码时展示普通文本。
- 各公开页面共用页头和页脚。专题导览与产业服务采用下拉菜单，页头和页脚使用同一目录。系统公告与联系我们提供直接链接。现有首页锚点继续支持分享与专题返回。站内链接在当前标签页导航，产业服务的正式地址在新标签页打开（`target="_blank"`、`rel="noopener noreferrer"`）。数字育种栏目中的“血统谱系”在当前标签页打开 `/breeding/pedigree`。“基因与生理”和“繁育管理”打开 `/ims/system/?hall=opc` 与 `/ims/system/?hall=training`。这两厅的源码在 `grassland-equine/ims`，随仓库推送；开发服务器负责启动，生产构建复制到 `/ims/`。业务系统在各自前端项目设计界面，统一账户由后续认证接入提供。[系统边界](../architecture.md#独立产业系统与统一账户)

## 从阶段 PRD 演进前端架构

开始前从总纲找到已交付的 UI、接口和遗留条件。第一个牧场业务操作页有真实身份与写入契约时，建立自己的 `views/` 路由入口及 `features/` 功能域，明确它如何与门户导航相连、是否共用部署、退出身份怎样清理数据。出现第二个消费者时，再评估将受控的通用选择器或错误呈现提升到 `src/components/`。若只增加文章或一幕摄影内容，直接扩展已有门户功能。

同一功能的视图、hook 和 CSS 按可独立验证的行为分批提交。每批记录对应的验收结果。目录、技能、依赖或跨页契约变化时，在所属 PRD 和本规范的文件归属表补迁移理由与验证证据，并更新链接，供下一阶段对照。[Git 规范](../workflow/git.md) · [归档条件](../product/prd-authoring.md)

## WX-OPC 原文对应

原文目录为 `E:\Project\WX-OPC\opc-community\docs`。下表列出可在该目录直接定位的文件名和章节。项目的色彩、业务数据、认证接口与依赖清单各自依据本项目的代码和需求维护。

| 原文文件与章节 | 本项目中可核对的应用 |
| --- | --- |
| `04-architecture.md` §3.3–3.6、§4–5 | 功能优先组织、控制依赖方向、路由按需载入、公开 DTO 与版本兼容。专题目录使用 `/api/v1/portal/topics`。 |
| `09-frontend-engineering.md` §1–2、§3–5、§6–10 | 功能分层、请求客户端、类型守卫与取消、查询状态、操作表单、消息反馈和交付检查。§4 的五个方法与拦截器落实在[统一请求规范](http-client.md)。 |
| `15-visual-style.md` §1–2、§5、§7–9、§8.1 | 令牌与局部 CSS、可收缩布局、真实合成背景的对比度、窄屏与减动效，以及未来系统的有效内容宽度。 |
| `01-product-scope.md` §6 与 `16-response-codes-and-messages.md` §6、§8 | 失败说明、保留输入、恢复入口。客户端取消、服务端错误码、字段错误与安全兜底分别处理。 |
| `06-security-and-permissions.md` §1–2、§4、§6–7 与 `11-data-protection.md` §1–2、§6–9 | 可信授权在服务端，公开素材、内部信息和私人档案按用途隔离。日志、URL、缓存及导出使用最少必要字段。 |
| `13-backend-engineering.md` §2–4、§5.2–5.3 | 前后端字段模型、时间和金额表示、分页与错误样本，文本安全渲染和浏览器会话边界。 |
| `10-performance.md` §1、§5–6 | 以生产构建测资源、浏览器指标和请求。可比环境多轮取中位数，有实测基线后确定预算。 |
| `07-acceptance.md` §1–2、§8–11 与 `08-git-commit.md` §1、§3、§5–7 | 按任务关联证据，分别记录构建与行为验证。契约、消费代码与必要文档组成可审查的一次变更。 |
