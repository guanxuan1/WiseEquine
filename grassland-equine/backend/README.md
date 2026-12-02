# 内蒙古马业服务端

服务端提供公共头与首页页脚共用的已发布专题目录。应用以 Spring Boot 运行，专题随应用版本发布，本地启动只需要 JDK 21。Maven Wrapper 首次运行时下载锁定的 Maven 3.9.11，构建所需依赖由 Maven 下载或复用本地缓存。

## 构建与启动

在当前 `backend/` 目录执行下列命令。

```powershell
.\mvnw.cmd verify
java -jar .\equine-bootstrap\target\grassland-equine-service-0.1.0-SNAPSHOT.jar
```

在 macOS 或 Linux 上可使用 `sh ./mvnw verify`，然后执行 `java -jar equine-bootstrap/target/grassland-equine-service-0.1.0-SNAPSHOT.jar`。默认 HTTP 端口为 8080，可用环境变量 `SERVER_PORT` 或启动参数 `--server.port=8081` 修改。仅供本机调试时可增加 `--server.address=127.0.0.1`。

CI 或本地无运行中 JAR 时，执行 `mvnw.cmd clean verify` 进行全量干净构建。Windows 正在运行 target 内的服务时，可执行 `mvnw.cmd "-Dequine.build.dir=target/verify" clean verify`。此时可执行文件在 `equine-bootstrap/target/verify/grassland-equine-service-0.1.0-SNAPSHOT.jar`，用空闲端口验证新包。

另开终端读取目录。

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/v1/portal/topics | ConvertTo-Json -Depth 4
```

## 工程目录

| 目录 | 用途 |
| --- | --- |
| `equine-contracts/` | HTTP 公开响应的 `Result<T>` 契约。 |
| `equine-portal/` | `topics` 子域，包含领域模型与仓储、应用查询、发布目录实现、HTTP 控制器和响应映射。 |
| `equine-bootstrap/` | 服务入口、安全过滤链、可选 JDBC 和 DashScope 装配及 HTTP 集成测试。 |
| `tools/equine-codegen/` | 基础设施层开发工具 `cn.grassland.equine.infrastructure.persistence.codegen`。显式输入表与上下文，生成候选 Row、Mapper。 |

默认模式只需 JVM。选用数据库目录时先应用 [MySQL 目录基线](equine-portal/src/main/resources/db/portal/catalog-v1.sql)，再配置 jdbc profile 与只读账号。Spring AI Alibaba 模型客户端通过独立的启用开关、模型 ID 和服务端密钥装配。详细参数及代码生成命令见[后端框架操作规范](../../docs/backend/frameworks.md)。

服务启动包不含开发期的生成器和模板引擎。集成测试使用随机端口，结果位于 `equine-bootstrap/target/surefire-reports/`。详细分层、命名、专题字段与发布约定见[后端开发规范](../../docs/backend/README.md)。

## 2026-12-01 Git 基线复验

从后端根目录运行 `mvnw.cmd "-Dequine.build.dir=target/verify" clean verify`，全量构建通过。测试源码由本地工作区提供。

- 专题目录通过 3 项。HTTP 测试检查中文标题、响应字段、目录顺序与拒绝行为，JDBC 测试在 H2 的 MySQL 兼容模式下检查发布过滤和排序。另启动构建产出的 JAR，验证目录 GET 返回 200、目录 POST 返回 405、未公开路径返回 403。本次未连接 MySQL 实例。
- DashScope 装配通过 2 项，覆盖默认关闭、启用时缺少密钥及本地创建客户端。实际推理未执行。
- 持久化生成器通过 2 项，覆盖精确表范围、生成源码编译和无效输入。检查服务 JAR，确认生成器和模板引擎未进入运行包。

本地回归共 7 项通过、0 项失败、0 项跳过。

## 2026-12-02 本机联机复验

从后端根目录运行 `mvnw.cmd "-Dequine.build.dir=target/verify" clean verify`，五个模块全部构建成功。随后用 JDK 21 启动构建产物 `equine-bootstrap/target/verify/grassland-equine-service-0.1.0-SNAPSHOT.jar`，绑定 `127.0.0.1:8080`，Spring Boot 4.0.9 / Tomcat 11.0.27 启动耗时 3.4 秒，启动日志无错误。

HTTP 入口实测结果：

| 请求 | 响应 |
| --- | --- |
| `GET /api/v1/portal/topics` | 200，返回四个公开专题的中文标题 |
| `POST /api/v1/portal/topics` | 405 |
| `GET /api/v1/portal/topics/` | 403 |
| `GET /actuator/health` | 403 |
| `GET /api/v1/admin/topics` | 403 |
| `GET /api/v2/portal/topics` | 403 |

前端以 Vite 代理 `/api` 指向该服务，浏览器经代理读取目录返回 200。

本次未连接 MySQL 实例，未调用 DashScope 推理。仓库内不含测试源码目录，`mvnw verify` 的 surefire 阶段显示 “No tests to run”，因此上一节记录的 7 项回归无法在当前工作区重跑；上节数据来自 2026-12-01 的本地测试源码。
