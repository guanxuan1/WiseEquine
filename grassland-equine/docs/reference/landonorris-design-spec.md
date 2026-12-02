# 参考站设计规格：landonorris.com

抓取时间：2026-12-02 10:20
产出物：`site/pc_fold.png` `site/pc.png` `site/pad.png` `site/mobile.png` · `styles.json` · `tokens.json` · `anim.json`

---

## 1. 视觉基调

杂志式编辑排版（editorial magazine）。留白极大，标题巨大且密排，
正文窄栏。橄榄绿底 + 酸性黄绿（acid lime）作为唯一强调色。
整体偏暗、偏灰绿，像旧纸质印刷品的墨色。

## 2. 颜色

| 用途 | 值 | 出现位置 |
|---|---|---|
| 页面底色（浅） | `#fcfcfa` / `#f5f5f0` | 主背景 |
| 区块底色 | `#e9eae4` / `#e7e7dd` | 交替区块 |
| 深色底 | `#282c20` | 导航、暗色区块、按钮文字 |
| 文字主色（深） | `#111112` / `rgb(17,17,18)` | 标题、正文 |
| 文字次色 | `rgb(83,84,80)` `#535450` | 描述、辅助文字 |
| 弱文字 | `rgb(146,148,141)` `#92948d` | 标签、占位 |
| **强调色（酸黄绿）** | **`#d2ff00`** | 按钮、hover 边框、下划线 |
| 分隔线 | `rgb(176,165,143)` `#b0a58f` | 细线分隔 |
| 浅底文字 | `rgb(244,244,237)` `#f4f4ed` | 深色底上的文字 |
| 次强调（灰绿） | `#b2c73a` | 图表、点缀 |

强调色 `#d2ff00` 只在两处出现：实心按钮底色、1px 边框/下划线。

## 3. 字体

- **主字体 / 正文 / 导航 / 大标题**：`"Mona Sans Variable", Arial, sans-serif`（872/900 元素）
- **衬线（仅少数强调段落）**：`Brier, Arial, sans-serif` — 共 28 处，
  用于 110px 的 "Redefining / wins / legacy"、97.5px 的 "ON / OFF"、
  62.5px 的 "Hall of Fame"，以及 20px 的小段落正文
- 等宽：`Monaco, monospace`（仅用于代码/数字）

**这里最容易抄反**：参考站是 **无衬线为主、衬线做点缀**，不是反过来。
大标题有两条并行路线——`text-impact-reg-mona`（93.3px 无衬线）与
`text-impact-reg-brier`（97.5px 衬线）——各用于不同区块。

本站全部用 Web 字体，因此我们用**系统字体栈**近似（不搬 @font-face，避免授权问题）：

```
--ref-display: "Source Han Serif SC", "Noto Serif CJK SC", "Songti SC",
               "STSong", "SimSun", Georgia, "Times New Roman", serif;
--ref-body:    "Mona Sans Variable", "Inter", "PingFang SC",
               "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif;
```

## 4. 字号阶

| 层级 | 字号 | 字重 | 行高 | 字距 | 用途 |
|---|---|---|---|---|---|
| 巨标 | 110px | 700 | 91.3px | **-2.5px** | 首屏主标题 |
| 巨标（中） | 105.8px | 400 | 95.9px | -0.83px | 首屏副标题（Brier） |
| 大标 | 97.5px | 700 | 79px | **-2.92px** | 区块标题 |
| 大标（窄） | 93.3px | 700 | 79.3px | **-3.33px** | 区块标题 |
| 中大标 | 70px | 400 | 65.8px | 0 | 中号展示字 |
| 中标 | 60px | 700 | 53.2px | -1.67px | 小节标题 |
| 标题 | 38px | 700 | 44px | 0 | H1 |
| 标题 | 32px | 700 | 36px | 0 | H2 |
| 标题 | 20px | 400 | 18.9px | **+0.67px** | Brier 小标题 |
| 正文 | 16.67px | 400 | 20.8px | 0 | 导语 |
| 正文 | 14px | 400 | 20px | 0 | **正文基准（601/900）** |
| 小字 | 13.33px | 400 | 13.3px | 0 | 标签 |
| 极小 | 12px | 400 | 15px | 0 | 注记 |
| 极小 | 8.33px | — | — | — | 装饰性小字 |

**负字距是关键**：大标题用 -2.5 ~ -3.3px 的紧排，这是"高级感"的主要来源。
小字（16.67px Brier 标题）反而用 **+0.67px** 的松排。

## 5. 间距与栅格

- 视口宽 1440px。`nav-inner` 等**通栏元素为 1440px**；
  而正文内容容器 `impact-content-w` 是 **1068px（左右各 186px 边距）**
- 档案栅格 `helmet-grid` 容器 **1407px**（视口两侧各约 16.7px = `2rem`），
  4 列各 **331.27px**，卡片外框 339×343，gap 8px
- 单列 339px 卡片（出现 90 次，是最常见的组件宽度）
- **区块留白**：`padding: 80px 0px 160px`（上下不对称，下留白翻倍）
- 导航高度：`calc(3.75rem + gap*2)` ≈ 60px+；导航菜单内边距 `33.3px 16.7px 26.7px`
- 菜单网格：`padding: 0px 106.67px 0px 30px`

间距不是 8 的倍数，而是 **16.67px = 1rem 的 1/1.5 体系**（Webflow fluid）。
**注意**：参考站有两种容器宽度并存——通栏元素满宽 1440，
正文内容收在 1068px，档案栅格落在 1407px。

## 6. 圆角与阴影

- 按钮圆角 **7.2px**（非整数，来自 fluid 计算）
- 汉堡按钮圆角 **9.87px**
- 滑块圆点 `50%`
- 阴影几乎不用。只有 `rgb(176,165,143) 0px -1px 0px`（1px 底部实线，代替边框）

**结论：靠 1px 线分隔，不用阴影。** 这也是本站"纸质"观感的来源。

## 7. 动效

**核心变量**（这是抄动效最重要的一行）：

```css
--cubic-default:    cubic-bezier(0.65, 0.05, 0, 1);
--duration-default: 0.75s;
--animation-default: var(--duration-default) var(--cubic-default);
```

`cubic-bezier(0.65, 0.05, 0, 1)` 是**极慢起步、极快收尾**的曲线 —— 这就是"高级感"的来源。

| 动效 | 时序 | easing |
|---|---|---|
| opacity 渐显 | 0.75s | `cubic-bezier(0.65,0.05,0,1)` ×24 处 |
| color 过渡 | 0.75s | 同上 ×9 |
| transform 位移 | 0.75s | 同上 ×8 |
| **clip-path 揭示** | 0.75s | 同上 ×8（图片/视频裁切展开） |
| clip-path + transform 组合 | 0.75s | 同上 |
| 导航文字 color | 0.75s | 同上 |
| 品牌图标 fill | 0.75s | 同上 |
| 滚动 marquee | **30s linear infinite** | `translateX(-100%)` / `translateX(100%)` |
| 通用覆盖 | `all` | 839 处继承 |
| 局部强调 | 0.6s | `cubic-bezier(0.19,1,0.22,1)` ×4 |

**主特效 = clip-path 揭示 + 0.75s 慢曲线。** 不是常见的 `cubic-bezier(0.4,0,0.2,1)`。

## 8. 布局特征

- 导航固定/粘性，滚动时切换配色（`data-sticky-hero`）
- 首屏有 canvas 层（`gl-canvas`），文字压在其上
- 图片/视频用 `clip-path` 在滚动中裁切展开
- 横向 marquee 无限滚动（CSS 动画，非 JS）
- 明暗交替区块：`#fcfcfa` → `#e9eae4` → `#282c20` → `#d2ff00`
- 大量 `w-embed`（Webflow 内嵌）与 `is-home` 状态类

### 档案栅格（home-helmets）的确切做法

```
.helmet-grid              display: grid;
                          grid-template-columns: 1fr 1fr 1fr 1fr;
                          gap: var(--gap);
.helmet-grid-item-w       position: relative;        ← 外层：网格定位
.helmet-grid-item-w       (嵌套第二层)                ← 内层：牌堆位移
.helmet-grid-item         aspect-ratio: 406.89 / 411;
.helmet-grid-frame-w      position: relative;        ← 描边层
.helmet-grid-frame.is-overlay   opacity: 0 → 1       ← 悬停时亮 lime 描边
.helmet-grid-frame.is-base      stroke: currentColor
.helmet-grid-extender     width: 13.9375rem; height: 2.5rem;
                          inset: auto auto 0 -11rem;  ← 向左伸出的标签
.helmet-grid-item-img-helmet  transition: transform;
  :hover                             transform: scale(1.1);
.helmet-grid-item-reveal-img       transition: clip-path, transform;
  :hover                             clip-path: ellipse(100% 120% at 50% 0%);
                                    transform: scale(1);
```

**牌堆错落规律**（实测 1440 视口，4 列）：

- 列落点 x = 17 / 372 / 728 / 1084，卡片 339×343，gap 16px
- 内层 `translateY` 依次 **0 → 66.6667 → 133.333 → 200**（步进 66.67px）
- 外层再叠一层 **0 → 66.6667 → 133.333**
- 两者叠加后，四列的实际 y 交错成**阶梯**：col 0/2 在 y=0，col 1/3 在 y=+133
- 第二行整体再下移 359px，阶梯重复

**卡片形状不是矩形**，而是 SVG 描边（`viewBox="0 0 407 411"`, `stroke-width="2"`）：
右上角 7px 圆角，左下角有斜切并向外凸出一个梯形。路径形如：

```
M8 .5 h390.89 a7.5 7.5 0 0 1 7.5 7.5 v356.983 a7.5 7.5 0 0 1-7.5 7.5 H263.329
a23.5 23.5 0 0 0-18.375 8.849 l-16.499 20.695 a22.5 22.5 0 0 1-17.593 8.473 H8
A7.5 7.5 0 0 1 .5 403 V8 A7.5 7.5 0 0 1 8 .5 Z
```

基态的"头盔轮廓"开口用的是 **SVG mask**（品牌专属素材，不能搬）；
hover 才退化为 clip-path 椭圆。

## 9. 落地到本项目时的替换规则

不可搬（授权/品牌）：
- Brier / Mona Sans 的 @font-face 文件 → 改用系统衬线/无衬线栈
- 站点文案、人物姓名、肖像、logo
- 头盔轮廓 SVG mask
- 视频/图片素材

可搬（结构与视觉语言）：
- 颜色体系、字号阶、负字距规则
- **无衬线为主、衬线点缀**的字体分工
- `cubic-bezier(0.65,0.05,0,1)` + 0.75s 的动效曲线
- clip-path 揭示的实现方式
- 1px 线分隔代替阴影与圆角
- 留白比例（区块 80/160）
- 4 列 331px 网格
- **牌堆阶梯错落**（translateY 步进 66.67px）与向左伸出的标签
