# 框架、装配与运行环境

| 能力 | 生产代码边界 | 默认行为与启用条件 |
| --- | --- | --- |
| Spring Security | 启动模块的 `PortalSecurityConfiguration` 负责 HTTP 入口，具体数据权限由用例与拥有数据的仓储执行 | 过滤链常开，公开目录允许匿名 GET、HEAD、OPTIONS。其余路径拒绝访问。 |
| MyBatis 与 MyBatis-Plus | `portal.topics.infrastructure.persistence` 实现领域仓储，`bootstrap.DatabaseCatalogConfiguration` 装配 Mapper | 默认返回随包发布的目录。启用 Spring profile `jdbc` 后才连接指定数据库。 |
| Spring AI Alibaba | 启动模块的 `DashScopeConfiguration` 装配 DashScope 的 Spring AI `ChatModel` | 默认关闭。显式启用并配置模型和服务端密钥时才创建模型客户端。 |
| MyBatis-Plus Generator | Maven 开发工具 `tools/equine-codegen` 内的 `infrastructure.persistence.codegen` 包，仅输出指定子域的基础设施持久化文件 | 通过显式表名、JDBC 元数据和建库迁移生成候选代码。运行服务的 JAR 不依赖该工具。 |

版本统一在后端父 POM 管理。Spring Security 跟随 Spring Boot BOM。Boot 4 使用 `mybatis-plus-spring-boot4-starter`，它已集成原生 MyBatis 和 MyBatis-Spring。同一应用只装配一套 SqlSessionFactory 与 Mapper 扫描配置。当前 MyBatis-Plus 与生成器均为 3.5.18，Spring AI Alibaba 的 DashScope 模型依赖为 2.0.3.0。升级时先核对 Java、Spring Framework、Boot、AI、驱动的兼容线，再用默认配置、JDBC 配置与 AI 配置分别验证。通过 `mvnw.cmd -pl :equine-bootstrap -am dependency:tree` 核查依赖收敛。[父 POM](../../grassland-equine/backend/pom.xml) · [MyBatis-Plus 安装说明](https://baomidou.com/en/getting-started/install/) · [Alibaba 官方模型依赖](https://repo.maven.apache.org/maven2/com/alibaba/cloud/ai/spring-ai-alibaba-dashscope/2.0.3.0/spring-ai-alibaba-dashscope-2.0.3.0.pom)

## Security 与资源所有权

过滤链在 MVC 控制器前执行。公开路径按精确路径和 HTTP 方法放行，容器内部的 ERROR 转发可完成错误处理。当前应用无登录业务，采用无状态会话，无默认账号和登录表单。访问未开放的资源返回 HTTP 403 与 `ACCESS_DENIED`。对只读目录使用写方法则返回 HTTP 405、`Allow` 头和 `METHOD_NOT_ALLOWED`。保留 CSRF 默认防护。身份系统立项时，在对应 PRD 定义会话或令牌来源、撤销、过期、角色、场区与对象归属、401/403 前端恢复路径，然后调整默认拒绝规则。公开与内部接口应分别有匿名、允许和拒绝测试。[过滤链](../../grassland-equine/backend/equine-bootstrap/src/main/java/cn/grassland/equine/bootstrap/PortalSecurityConfiguration.java) · [Spring Security 请求级授权](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html)

## JDBC 目录仓储

数据库实现沿同一 `PortalTopicRepository` 读取 `portal_topic`。范围条件、排序和字段投影放入 SQL。查询只取已发布的 slug 与标题，按 `display_order, slug` 稳定排序。接口层继续返回既有 DTO。输入条件使用参数绑定。需要变更排序列、字段名或复杂连接时，在适配器内从允许值映射，复杂查询可以就近写 MyBatis XML，使用具体输入与投影类型。[查询实现](../../grassland-equine/backend/equine-portal/src/main/java/cn/grassland/equine/portal/topics/infrastructure/persistence/MybatisPortalCatalog.java) · [MyBatis Mapper XML](https://mybatis.org/mybatis-3/sqlmap-xml.html)

生产驱动支持 MySQL。使用独立空库时，由迁移账号一次应用仓库内的 v1 基线。已存在该表的环境先核对迁移记录与数据，后续变化使用新迁移。程序启动不会自动执行这份建表与种子脚本。查询服务使用仅有目录读取权限的账号，从部署环境注入连接信息。当前集成测试用 H2 的 MySQL 兼容模式运行同一基线并校验过滤与排序。此前曾在独立的 MySQL Community Server 26.7 临时实例执行基线，用仅有 SELECT 权限的账号运行生成器与服务，验证中文、发布过滤与实时读取。生产上线仍需在目标版本上核对已有数据迁移、排序和备份恢复。[目录 v1 基线](../../grassland-equine/backend/equine-portal/src/main/resources/db/portal/catalog-v1.sql) · [数据库验收](security-and-delivery.md)

| 环境变量 | 作用 |
| --- | --- |
| `SPRING_PROFILES_ACTIVE=jdbc` | 启用数据库连接及目录仓储。缺失连接配置时按启动/查询失败处理，便于发现错误部署。 |
| `SPRING_DATASOURCE_URL` | MySQL JDBC URL，指定数据库，凭据由单独的环境项提供。 |
| `SPRING_DATASOURCE_USERNAME`、`SPRING_DATASOURCE_PASSWORD` | 当前环境的目录读取账号，部署系统注入。 |

## MyBatis-Plus 生成与评审

命令从 `grassland-equine/backend/` 运行。先选定 PRD 所属限界上下文并评审迁移，向开发库应用迁移，再用仅能查阅目标模式的开发账号提供 `EQUINE_CODEGEN_JDBC_URL`、`EQUINE_CODEGEN_USER` 与 `EQUINE_CODEGEN_PASSWORD`。URL 指向目标 MySQL 库，密码由本机或 CI 的秘密环境注入。

```powershell
.\mvnw.cmd -pl :equine-codegen compile exec:java "-Dexec.args=portal.topics portal_topic"
```

第一个参数为 `cn.grassland.equine` 之后的业务包名，后续参数各为一张表的精确小写名称。缺表、重复表名、通配符、无主键或复合主键需要人工处理。本工具面向单列主键的 BaseMapper 场景。每次生成输出在工具模块 `target/codegen/review-*/` 下的独立目录。产物为 `<context>.infrastructure.persistence.record.*Row` 和 `<context>.infrastructure.persistence.mapper.*Mapper`。业务规则、仓储接口、应用用例和 Controller 由开发人员按领域语义维护。

审查主键策略、金额与时间精度、可空属性、只读字段、逻辑删除及继承的写能力。经过审查后将确需的文件或差异纳入所属业务模块，编写仓储转换与测试。在目录这样的只读用例中，手写记录可以只映射公开查询用到的列。更改同一表时重新生成到新目录，用 diff 核对新增、改名和删除列，保留有效的定制实现。测试用 H2 创建两张表，只生成点名的一张，对生成的 Java 源码实际编译。[生成器入口](../../grassland-equine/backend/tools/equine-codegen/src/main/java/cn/grassland/equine/infrastructure/persistence/codegen/PersistenceGenerator.java) · [官方生成器 API](https://baomidou.com/en/guides/new-code-generator/)

## Spring AI Alibaba 接入边界

需使用模型时设置 `EQUINE_AI_ENABLED=true`、`EQUINE_AI_MODEL` 和 `EQUINE_AI_API_KEY`。模型 ID 对应所选服务账户可用的模型，密钥仅由服务端获取。使用模型类库显式创建 ChatModel，避免注册未使用的模型服务。上下文测试检查默认关闭、缺配置报错和显式启用的本地构造；这些检查不会调用收费推理。[装配代码](../../grassland-equine/backend/equine-bootstrap/src/main/java/cn/grassland/equine/bootstrap/DashScopeConfiguration.java) · [Spring AI Alibaba 官方项目](https://github.com/alibaba/spring-ai-alibaba)

当前交付的是模型客户端装配。尚无 AI 业务端点、数据上传或自动决策。第一个获批用例在其 `application` 层定义所需能力，在 `infrastructure.ai` 实现端口并复用已装配的 ChatModel。用例 PRD 给出可发往服务商的数据字段、脱敏方式、请求超时、预算、重试、人工复核和故障降级。检索与工具调用按当前主体逐对象授权，模型生成的文字进入领域状态前走同一业务校验。日志记录模型版本、耗时与结果类别，原始资料及完整提示词依据明确的数据授权处理。
