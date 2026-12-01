# 前端界面技能与品牌约定

项目内新增、修改或评审前端界面时，必须按用户在该页面要完成的任务使用相应技能。交付时在对应 PRD 的验收记录或变更说明里写明页面、技能和实际验证结果。纯 API、构建或排障改动引起界面行为变化时，复核受影响页面的交互与恢复状态。

| 场景 | 必用技能 | 在本项目中的落点 |
| --- | --- | --- |
| 公众浏览、摄影叙事、产品介绍、公开文章 | [public-portal-design](public-portal-design/SKILL.md) | 门户首页、种源等四篇专题，以及公众阅读的公告与联系页。数据档案目前是首页的叙事章节，随滚动阅读。 |
| 工作台、内部搜索、表单、审核、设置、看板与数据钻取 | [product-interface-design](product-interface-design/SKILL.md) | 后续的种源档案库、牧场管理、产销服务与赛事数据。查看批次、填报记录、按条件对比训练等属于业务界面。 |

混合入口按任务分工。例如门户中解释“采样有什么用”的示意图走门户技能。打开获授权的样本查询和检索结果后，按系统技能设计。专业制图等专项技能可以补充。技能正文保存在本目录，可单独复制对应目录复用。仓库可调用入口分别是 [公众门户](../../.agents/skills/public-portal-design/SKILL.md) 和 [业务界面](../../.agents/skills/product-interface-design/SKILL.md)。调整名称与触发条件时同步这两处元数据。

## 马业产品的共同视觉语言

- 根字体使用等线及现有 CJK 回退，中文、年份、数值与控件共享字体。门户可放大关键标题。系统标题收紧字阶，表格用可对齐的数值列和明确单位。移动端复核长马名和技术单位的换行。[现行令牌](../../grassland-equine/frontend/src/styles/tokens.css)
- 延用深林绿与象牙色前景、暖纸色工作面、橄榄色次级文字与浅青柠强调。系统页的状态色按“成功、提示、错误、禁用”建立可验证对比度的语义令牌。品牌强调用于主动作与焦点。状态同时有文字或图形标识。背景照片与毛玻璃用于辨识对象、讲述来历，表格、表单及操作反馈使用稳定的背景。
- 页面导航、边距、录入密度、控件形状与焦点环在同类页面间共享。摄影淡入和业务写入反馈各有对应动作。可重复执行的录入应在一次键盘流程中办完。弹层焦点、单选行为、图表语义和按需加载遵循[前端规范](../frontend/README.md)。

## 设计方法与项目案例

技能编写参考了 `frontend-design` 从主题与材料决定视觉层级、`impeccable` 按浏览、阅读和操作划分界面，以及独立技能包的按任务查阅结构。工程实现结合产品现有字体、素材和组件。对外部界面的观察与本地应用分别记录，具体账号内工作流只按可核查的公开材料描述。[设计技能参考库](https://github.com/elayadesign/ai-design-skills) · [Apple App Store Connect](https://developer.apple.com/help/app-store-connect-analytics/overview/analytics-dashboard) · [McLaren Racing](https://www.mclaren.com/racing/formula-1/standings/)

马业的取景、镜头交接、影像交付与过去参考网页单独保存在[内蒙古马业门户案例](cases/grassland-equine/门户案例.md)。其他项目从通用技能正文开始，按自己的受众、内容和品牌取舍。
