# 系统架构与边界

项目有两个可独立交付的单元。公众门户在浏览器中运行，可以独立部署为静态站点。Spring 服务按业务子域组织，通过版本化 HTTP 接口提供专题目录。四个产业服务分别在产品总纲登记，公开展示入口与各系统后续业务能力分别验收。[PRD 总纲](../prd/总纲.md) · [运行说明](../grassland-equine/README.md)

## 运行视图

```mermaid
flowchart TD
  B[浏览器] --> S[静态站点或 Vite]
  S --> R[React Router 与页面]
  R --> C[随版本发布的专题正文、照片与影片]
  R --> Z[Zustand 专题目录]
  Z --> L[发布目录作为初值和降级内容]
  Z -->|开启联机目录| A[功能 API 与 Axios]
  A -->|GET /api/v1/portal/topics| G[开发代理或同源网关]
  G --> F[Spring Security 与 HTTP 接口层]
  F --> U[ListPublishedTopics 应用查询]
  U --> P[PortalTopicRepository 领域端口]
  P --> I[发布目录或配置的持久化适配器]
```

- 访客打开专题时，路由根据 `slug` 载入阅读页，文章从已发布内容按稳定标识选择。未知专题与模块加载失败有各自的恢复路径。内容资料不依赖数据库或模型服务。[前端路由](../grassland-equine/frontend/src/router/routes.ts)
- 首页、四篇专题、系统公告与联系我们共用公开导航，页头与页脚首帧即可显示同一份导航配置。`GET /api/v1/portal/topics` 与共享 Axios 客户端已具备读取能力，本期导航菜单读随版本发布的配置，接口目录未接入页面渲染，两者差异见[前端接入](frontend/system-integration.md#专题目录接口)。启用 `VITE_PORTAL_API_ENABLED` 时 store 会调用功能 API，读取并校验四条公开主题；API 中断保留可访问链接。该降级方式适用于已公开、能独立核对版本的资料。未来内部库存、登记或成交操作需要服务端确认和授权。[专题 store](../grassland-equine/frontend/src/features/portal/stores/portal-topics.ts) · [接口规范](frontend/http-client.md)
- 服务端由 `equine-bootstrap` 装配，`equine-portal` 持有主题目录业务，`equine-contracts` 定义公开响应信封。控制器把查询结果映射为响应 DTO，领域模型和仓储端口表达业务含义，基础设施提供具体实现。数据库、模型配置和生成器的运行方式以[后端规范](backend/README.md)和[启动说明](../grassland-equine/backend/README.md)为准。

## 单机生产部署

生产 Linux 节点使用本地 Docker 构建并运行两个镜像。宿主机 HTTPS 网关将站点流量交给 `web` 容器，Nginx 在 `/` 提供门户，在 `/ims/` 提供 IMS 多入口静态页，并将 `/api/` 同源转发至容器网络中的 `api`。Java 使用随包目录。

根目录 `compose.yaml` 复用部署目录中的服务定义，并为两个服务指定本地构建方式。从仓库根目录执行 `docker compose up -d --build` 即可启动。Jenkins 使用部署目录中的同一组服务定义与本次发布的镜像标签，完成构建、健康检查和烟测后，在工作区外保存当前与上一版的 Compose、运行端口和镜像引用，供故障恢复和手动回退。[Docker 上线手册](workflow/jenkins-docker.md)

上传发布模式由 systemd 守护上传目录监听脚本。每个源码包在独立的临时目录解压并构建带版本标签的镜像，构建完成后调用同一个发布脚本停止旧容器、启动新版和烟测。首次接管同名运行项目时，先保存已运行的镜像和 Web 端口，作为可回退版本。[上传发布操作](workflow/jenkins-docker.md#上传源码压缩包自动发布)

## 独立产业系统与统一账户

首页、专题文章、公告与联系页通过同一套公开路由在当前标签页阅读。章节深链和专题封面返回链接继续定位原镜头。公告与联系信息现阶段随前端版本发布，编辑示例和公开联系方式的归属记录在[门户 PRD](../prd/公众门户/门户首页.md#公告与联系)。产业服务一栏承载跨站入口，每个正式地址在独立标签页打开，保留原阅读位置。目标系统决定自己的前端构建、部署、界面与导航。当前交付聚焦公开展示。

数字育种的“血统谱系”进入门户里的 `/breeding/pedigree`。马匹档案中的同心圆谱系仍由门户路由提供。“基因与生理”和“繁育管理”在当前标签页打开 `/ims/system/?hall=opc` 与 `/ims/system/?hall=training`，分别是太阳花马基因星图和太阳花马繁育厅。这两厅的源码、马匹图片和演示数据在 `grassland-equine/ims`，随本仓库一起推送。开发服务器会在依赖缺失时安装，并在端口空闲时启动该演示，把 `/ims/` 转到 `127.0.0.1:5176`。门户生产构建会把构建结果复制到站点的 `/ims/`。不再依赖工作区外的目录。

四个产业系统规划使用同一账户和统一认证授权体系。未来由统一身份服务确认用户，各业务后端通过 Spring Security 按该身份、操作和资源范围授权。例如，同一账号可以获准查阅赛事记录，同时没有修改牧场档案的权限。公开导航中的链接只表达目的地，点击无需门户代传凭据。身份服务、协议、会话与退出策略待首个受限用例立项时确定，并在提供方和消费方一起验收。[访问控制](backend/security-and-delivery.md) · [前端接入](frontend/system-integration.md)

## 从需求定位到代码

| 变更 | 首选落点 | 越过边界时的处理 |
| --- | --- | --- |
| 更正照片、牧户故事或赛果 | `frontend/src/features/portal/content/` 或所属章节的数据文件，媒体在 `public/media/` | 同步改引用这条事实的公开页面、出处和专题 PRD，检查素材身份与公开许可。 |
| 新增面向访客的独立阅读任务 | `frontend/src/views/` 注册页面，`features/<业务>/` 管理组件、钩子、数据和适配 | 可直达页面有自己的 URL 和失效恢复；现有章节的细分留在当前功能。 |
| 引入新的操作系统，如牧场管理 | 在该系统 PRD 先定义操作者、对象、维护者、权限和数据来源 | 首个用例落地时在该系统独立前端交付页面，后端按对应业务子域实现。可单独交付或需要独立数据责任时，再评估独立 Maven 模块或部署单元。 |
| 提升跨功能共享能力 | UI 令牌、无业务依赖的组件、HTTP 协议可进入共享层 | 生长记录、赛绩、交易口径仍由各业务定义。引用另一个业务时通过其公开契约；SQL、Mapper 与第三方 SDK 留在基础设施。 |
| 采集传感数据或引入 AI | 先约定样本来源、采集时间、数据单位、公开范围和调用成本 | 端侧不持有服务密钥；采集原件、内部业务记录、对外投影分开。门户中的示例图与正式业务数据各自可追溯。 |

项目采用按功能收拢前端实现、以领域端口隔离基础设施的原则。Bulletproof React 提供了功能内部聚合的工程示例，Spring Modulith 展示了在一个应用内验证模块边界的方法。它们用于检验目录和依赖的理由；本项目的运行依赖以实际锁文件和 Maven POM 为准。[Bulletproof React 工程结构](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) · [Spring Modulith](https://spring.io/projects/spring-modulith)

## 架构演进的记录

调整前写清哪一条已有约束难以继续满足，列出当前调用方、替代方案、迁移顺序和回退方式。交付后把实际边界、读写链路和验证结果写回此图、对应分端规范和系统 PRD。一个新增的媒体字段通常只影响内容契约；新增首个受权限控制的写操作则会同时触发前端身份状态、后端安全、数据库一致性及发布验收的检查。[交付与归档](workflow/delivery.md)
