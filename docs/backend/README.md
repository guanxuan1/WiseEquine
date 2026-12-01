# 后端开发规范

内蒙古马业服务端采用 Java 21、Spring Boot 4.0.9 与 Spring MVC，通过 Maven Wrapper 3.3.4 固定使用 Maven 3.9.11。后端采用领域驱动设计（DDD），当前交付为一个可独立运行的模块化单体，为门户公共头和首页页脚提供公开专题目录。前端可单独静态发布。构建与运行命令见[后端工程说明](../../grassland-equine/backend/README.md)。

| 开发任务 | 查阅位置 |
| --- | --- |
| 调整子域归属、跨域依赖、拆分模块、判断何时回写规范 | [模块架构与变更归档](architecture-and-change.md) |
| 选用 Security、MyBatis、MyBatis-Plus、Spring AI Alibaba 或运行代码生成器 | [框架、代码生成与配置](frameworks.md) |
| 建立阶段 PRD、划分提交和发布变更 | [PRD 创作规范](../product/prd-authoring.md) · [Git 核心提交](../workflow/git.md) · [开发与交付](../workflow/delivery.md) |
| 新增查询、命令、DTO、错误码或分页契约 | [HTTP 接口、校验与错误](api-contracts.md) |
| 设计 MySQL 表、迁移与事务，或接入 Redis 缓存 | [持久化、并发与一致性](data-consistency.md) |
| 开放业务数据或文件、增加日志、测试和联调发布 | [访问控制与交付验证](security-and-delivery.md) |

## 数据库与缓存

后端使用 **MySQL** 持久化业务数据。需要缓存的用例使用 **Redis** 存储可从权威数据重新生成的结果，并在用例 PRD 中定义过期、失效及故障处理。具体规则见[持久化、并发与一致性](data-consistency.md)。

门户默认随版本发布专题目录，运行仅需 JVM。启用 `jdbc` profile 后可切换到 MySQL，目录通过 MyBatis-Plus 仓储读取。Redis 待有缓存需求的用例接入。Spring Security 请求授权已经生效。Spring AI Alibaba 模型客户端独立装配，真实推理和业务端点待后续用例确定。育种、训练和交易分别在所属 PRD 记录数据所有权和操作边界。

## 模块与依赖方向

```text
equine-bootstrap → equine-portal → equine-contracts
tools/equine-codegen → MyBatis-Plus Generator（独立工具）
```

| Maven 模块 | 当前责任 | 主要入口 |
| --- | --- | --- |
| `equine-contracts` | 定义公开响应信封，依赖 JDK | `contracts.api.Result` |
| `equine-portal` | 拥有公开内容目录，负责页面专题的标识、标题和顺序 | `portal.topics` |
| `equine-bootstrap` | 装配 Spring MVC、安全过滤链、目录仓储与可选模型客户端，产出服务 JAR | `bootstrap.EquineApplication` |
| `tools/equine-codegen` | 模式元数据转成一个已命名子域的持久化 Row 和 Mapper，输出到独立审查目录 | `infrastructure.persistence.codegen.PersistenceGenerator` |

父 POM 统一管理 Java 版本、Spring 依赖及本工程模块版本。业务能力按子域归组，积累到具有独立数据所有权和用例的范围时，再拆成 Maven 模块。同一业务模块内部先按能力分包，再划分四层。跨模块调用面向稳定契约，由数据拥有方实现，最终在启动模块装配。

- 根包使用 `cn.grassland.equine`，模块使用 `equine-<业务名>`。生产代码在 `src/main/java`，资源在 `src/main/resources`，测试在所属模块 `src/test/java`。子模块在父 POM 注册，其消费者声明直接依赖，版本交给父 POM 管理。Spring Boot 打包插件位于启动模块。
- 领域模型和仓储接口可独立于 Spring 实例化。应用用例以构造参数接收依赖。HTTP 请求类型属于接口层，数据库行、Mapper、缓存键和供应商 SDK 属于基础设施层。新增适配器时，以装配或适配器测试核对实际选中的实现。
- 新增业务边界时先写明谁能变更哪条事实。例如“马主已变更”由登记业务确认，门户仅展示获准公开的结果。跨域读取暴露用途明确的查询投影或契约。所有权、授权和事务仍由记录的拥有方维护。

## 门户专题的调用链

| 包 | 现有代码职责 |
| --- | --- |
| `portal.topics.interfaces` | `PortalTopicController` 声明 GET 路径，把应用结果映射成 `PortalTopicModelResponse` 并返回 `Result`。 |
| `portal.topics.application` | `ListPublishedTopics` 执行“按展示顺序列出已发布专题”的查询，依赖领域仓储接口。 |
| `portal.topics.domain` | `PortalTopic` 定义可用于路径的 slug 和非空标题，`PortalTopicRepository` 定义发布目录的读取顺序。领域对象使用 Java 类型。 |
| `portal.topics.infrastructure` | `PublishedPortalCatalog` 提供随版本发布的有序目录。数据库版本由 `MybatisPortalCatalog` 调用本域 `PortalTopicMapper`，转换成同一领域模型。 |

## Java 文件与命名

Java 包使用全小写，类型用 PascalCase，方法和字段用 lowerCamelCase，常量用 UPPER_SNAKE_CASE。查询用例用动词表达意图，例如 `ListPublishedTopics`。写入用例以被确认的业务动作命名，例如登记。按责任放置文件。

| 责任 | 包与约定 |
| --- | --- |
| HTTP 入口、输入和输出 | `interfaces.controller` 中使用 `XxxController`，独立的请求和响应使用 `XxxModelRequest`、`XxxModelResponse`。 |
| 用例 | 查询放 `application.query`，有命令时增加 `application.command`。用例以领域对象、查询模型或不可变命令表达输入和输出。 |
| 状态与存取需求 | `domain.model` 放实体和值对象，`domain.repository` 放仓储接口。复杂状态变更使用能体现状态和动作的业务方法。 |
| 外部实现 | `infrastructure` 下按目录、持久化、远程服务等具体能力组织。构造函数注入供测试替换，显式映射对外字段。 |

切换专题数据源时，两种实现在 infrastructure 下，`DatabaseCatalogConfiguration` 和 `EquineApplication` 根据 jdbc profile 装配同一领域接口。以 SQL 过滤/排序测试和真实 HTTP 契约测试核对交付。[启动装配](../../grassland-equine/backend/equine-bootstrap/src/main/java/cn/grassland/equine/bootstrap/EquineApplication.java) · [领域接口](../../grassland-equine/backend/equine-portal/src/main/java/cn/grassland/equine/portal/topics/domain/repository/PortalTopicRepository.java)

## 门户目录契约

`GET /api/v1/portal/topics` 是公开只读资源。请求无需参数或凭据。响应为 HTTP 200 和 JSON，`data` 以公开导览的展示顺序返回当前已发布的全部专题。每项具有字符串 `slug` 和 `title`，均为必填。前端用已识别的 slug 构造站内专题地址，更新目录时同步维护静态回退目录。

```json
{
  "code": "0",
  "message": "success",
  "data": [
    {"slug": "bloodlines", "title": "种源与血统"},
    {"slug": "sunflower", "title": "太阳花马档案"},
    {"slug": "pasture", "title": "草原牧养与流通"},
    {"slug": "racing", "title": "赛场与冠军马"}
  ]
}
```

调用方通过 HTTP 状态处理网络与协议层失败。例如，对此目录发送 POST 会得到 HTTP 405。反向代理可返回自己的错误页面，前端要能在响应没有业务信封时保留静态导航。

## 验证与参考

模块或包迁移后，从后端根目录执行 `mvnw.cmd clean verify`。若本机有进程占用旧 target，可在各模块独立目录验证，命令为 `mvnw.cmd "-Dequine.build.dir=target/verify" clean verify`。现有测试覆盖真实 HTTP 读取和拒绝、JDBC 目录、AI 装配、生成结果编译与表范围。每个阶段验收后回写 PRD，按已验证的模块、表、契约或权限变化同步修订模块图与运行手册。[交付与归档判定](architecture-and-change.md#阶段工作流)

本规范参考 WX-OPC 的 04《架构、Maven 与接口规范》、13《后端接口与实现规范》及 16《响应码、消息与语言资源规范》。跨端交付要求见[工程开发规范](../README.md)。
