# React 组件库与配套工具

交互组件库选用 **Radix UI Primitives**，按需安装 `@radix-ui/react-*`。它负责复合控件语义、键盘交互和焦点管理；页面 JSX 决定结构，Tailwind 与就近的 CSS 使用项目令牌完成视觉呈现。Recharts 是数据图表库。Zustand、Axios 和 Sentry 分别负责共享状态、HTTP 传输与异常监控。实际版本以 [package.json](../../grassland-equine/frontend/package.json) 与锁文件为准。

## 基于任务选组件

| 交互 | 现有用法或约定 | 交付时亲自验证 |
| --- | --- | --- |
| 在几种互斥状态中选一个 | 家谱使用受控的 `RadioGroup.Root / Item`，`value` 与当前代际来自同一状态。用 `data-state="checked"` 绘制选中态。 | 单次短按方向键，焦点、可见祖先和选中项同时改变。鼠标、触摸和上滚恢复都一致。[家谱](../../grassland-equine/frontend/src/features/portal/components/pedigree-explorer/PedigreeExplorer.tsx) |
| 展开和收起一段内容 | 手机专题目录使用 `Collapsible.Root / Trigger / Content`。因桌面目录常显，保留挂载并用断点和 `data-state` 控制可见性。 | 收起后 Tab 能离开；选择锚点可以到达正文；打开时 Esc 回到触发按钮。[专题目录](../../grassland-equine/frontend/src/features/portal/components/story-reader/StoryContents.tsx) |
| 展开门户公共导航 | 各公开页面的专题、产业服务菜单使用受控的 Radix `Collapsible`，展开状态由公共头统一管理。公告与联系使用 React Router `NavLink`。桌面指针可悬停预览，触屏和键盘可直接操作。 | 展开一组后打开另一组，核对前一组收起。Tab 能走到各子链接，Esc 收起并返回触发按钮。选择站内链接后可继续阅读。[门户公共头](../../grassland-equine/frontend/src/features/portal/components/portal-header/PortalHeader.tsx) |
| 单独开启或关闭一种效果 | 落蹄特写用 `Toggle.Root`；由 `pressed` 驱动画面和辅助技术读到的状态。 | 空格、回车及触摸能开关同一幅特写。保留有意义的名称与可见焦点。[影片交互](../../grassland-equine/frontend/src/features/portal/components/field-cinema/FieldCinema.tsx) |
| 导航、阅读、录入 | 站内页面用 Router 的 Link，来源用普通链接，单个文本字段使用关联 label 的原生 input。系统里的弹窗、分组选择等复合操作优先选相应的 Radix primitive，先确认依赖清单并单独引入。 | 控件角色匹配用途，关闭弹层归还焦点，错误与字段可关联，手机软键盘弹起后仍可提交。 |
| 采样信号、趋势和比较 | 用 Recharts 的数据序列、轴域、参考线和响应式容器。现有步态曲线的触地、离地共用采样坐标，单位为示意相对值。 | 测零宽后恢复、窄屏、空值、全零及缺样。真实指标标单位、时间窗、数据口径。重要读数用文字或表格可达。[步态波形](../../grassland-equine/frontend/src/features/portal/components/data-studio/GaitWaveform.tsx) |

## 组合和样式

- 每个复合控件由一个所有者决定 `value`、`open` 或 `pressed`，变化回调更新同一份状态。有 URL 或滚动位置作为权威来源时，由它派生展示值。静态文字和照片保留其 HTML 语义。
- 用 `asChild` 把库行为附给项目元素时，检查最终 DOM 只有一个交互目标。自定义叶组件把事件属性、可访问属性和 ref 透传到实际元素，避免嵌套按钮。自定义键盘逻辑只补项目行为。用 Tab、方向键、Esc 验证库默认行为仍能完成。[Radix 组合指南](https://www.radix-ui.com/primitives/docs/guides/composition) · [WAI-ARIA 模式](https://www.w3.org/WAI/ARIA/apg/patterns/)
- 共用的颜色、字号、留白、焦点环取自 `src/styles/`。领域内独有布局用带前缀的 CSS。需要跨功能复用时，先提取一份最小的外观与交互契约，在其真实使用点对比视觉和行为。引入新库或同类组件前检查现有 primitive、包体、许可及维护者。
- 图表容器有明确高度与最小宽度，图表跟随容器调整。重型图表靠近使用位置才加载，局部资源异常时仍可读取标题和数据含义。单纯的摄影遮罩与亲缘连线沿用 CSS、Canvas 或 SVG，图表数据与动画进度各自归所属功能。[Recharts 响应式容器](https://recharts.github.io/en-US/api/ResponsiveContainer/)

### 一个受控目录

例如，专题目录由阅读视图的 hook 持有 `open`，组件直接消费它。保留现有 DOM 的 `asChild` 让读屏能辨识导航区域，也让局部 CSS 能沿用原来的结构。下面省略的是文章内容数组本身。

```tsx
import * as Collapsible from '@radix-ui/react-collapsible'

<Collapsible.Root asChild open={open} onOpenChange={setOpen}>
  <nav aria-label="篇内目录" className="story-toc">
    <Collapsible.Trigger className="story-toc__toggle">篇内目录</Collapsible.Trigger>
    <Collapsible.Content asChild>
      <ol>{sections.map(section => (
        <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
      ))}</ol>
    </Collapsible.Content>
  </nav>
</Collapsible.Root>
```

## 状态、请求与监控

| 问题 | 代码归属和决策 |
| --- | --- |
| 当前筛选应可复制或后退吗？ | 可分享的非敏感标识归路由或 URL；输入草稿和展开态归局部组件。可计算的数量、选中项详情从数据派生。逐帧滚动写 CSS 自定义属性或 ref，离散镜头变化才更新状态。[React 状态设计](https://react.dev/learn/choosing-the-state-structure) |
| 多个路由是否要取同一份数据？ | 共用目录用 Zustand 的独立 store，组件按需订阅，store 合并在途请求，末位订阅者离开时清理。请求失败保留已发布目录，下次进入可重试。新增内部缓存时定义归属、键、失效、退出身份后的清理。[目录实现](../../grassland-equine/frontend/src/features/portal/stores/portal-topics.ts) · [Zustand createStore](https://zustand.docs.pmnd.rs/reference/apis/create-store) |
| 如何查或保存业务数据？ | 在所属功能的 `*.api.ts` 调用统一 `http.get/post/put/patch/delete`，传入守卫、查询条件或正文及取消信号。组件消费经过校验的数据。认证和业务失败的呈现与可重试条件在用例层确定。[实际签名与示例](http-client.md) |
| 发布后怎么排查异常？ | `VITE_SENTRY_DSN` 随前端构建配置。当前 React、路由与浏览器异常汇入 Sentry；正常 404、主动取消被过滤。上报前按允许字段重建事件，仅保留类型、来源和应用栈位置。新增反馈或采集时，以含查询串、自由文本的合成错误验证脱敏，并确认未配置 DSN 时仍可访问。[过滤实现](../../grassland-equine/frontend/src/observability/sentry.ts) · [Sentry 事件过滤](https://docs.sentry.io/platforms/javascript/guides/react/configuration/filtering/) |

前端评审须指向该页面采用的[设计技能](../skills/README.md)，列出已测试的键盘、触摸、错误和降级状态。依赖替换若声称视觉一致，使用同一视口、字体、内容和动效设置复核改动前后的稳定画面。
