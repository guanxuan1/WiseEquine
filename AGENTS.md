# 内蒙古马业项目协作约定

开始功能工作时，先读 [PRD 总纲](prd/总纲.md) 和所属功能已有状态、验收依据，再阅读[项目架构](docs/architecture.md)与受影响的[前端](docs/frontend/README.md)或[后端](docs/backend/README.md)规范。工程代码位于 `grassland-equine/`。

- 新建、修改或评审前端界面时，**必须使用与页面任务匹配的项目技能**。公开长页和专题使用 [public-portal-design](docs/skills/public-portal-design/SKILL.md)；工作台、表单、检索、审批或数据操作页使用 [product-interface-design](docs/skills/product-interface-design/SKILL.md)。两类页面遵循[同一份品牌约定](docs/skills/README.md)，专业专项技能可以补充。
- 写前端复合控件、图表、状态或请求时查[组件库规范](docs/frontend/component-library.md)及[Axios 规范](docs/frontend/http-client.md)。服务端按业务子域的 DDD 边界和 Maven 装配实现，框架细则在[后端入口](docs/backend/README.md)。
- 每次提交一个可验证的最小改动，通常 1–3 个文件，常规上限 5 个。接口按 HTTP 方法和路径拆分，同一接口继续按可独立验证的步骤拆分。暂存前核对文件数、差异块和忽略规则。测试源码、日志、缓存与已安装依赖留在本地。超限条件与验证方式见 [Git 提交规范](docs/workflow/git.md)。
- 交付时更新功能 PRD 及总纲。新增系统、共享契约、运行方式或代码分层后，核对受影响的架构与规范，记录取舍和验证依据。[PRD 创作规范](docs/product/prd-authoring.md) · [交付流程](docs/workflow/delivery.md)
