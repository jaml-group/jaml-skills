# 回复示例

[English](reply-demos.md)

当某个示例的意图、输入与前置条件契合时，直接选用它。将示例数据替换为实际提供的事实，并重新计算所有汇总值或派生标签。图表需要渲染运行时中存在 ECharts，并设置明确的非零高度。

在 `table`、`chart-*` 和 `map` / `map3d` 上使用 `variant: 'standard'`，以便它们遵循当前激活主题的标准配方。在设置了 `variant: 'standard'` 的表格上，省略由主题拥有的呈现样式（`table.stripy`、`table.gridline`、`table.thead.*`、`table.showrownum`、`table.hoverhighlight`、`table.hovermarker`），避免覆盖主题或与主题冲突；仅在需要时保留尺寸或滚动类样式，例如 `table.stretchrow`。

图表、表格、清单与指标示例均采用内置的 `zest*` L2 CC（`zestBento`、`zestKpi`、`zestSub`、`zestDelta`、`zestSparkline`、`zestVerdict`、`zestPick`、`zestMedal`、`zestHero`、`zestKv`、`zestChips`、`zestTrend`、`zestBars`、`zestRank`、`zestRing`、`zestLegend`、`zestNote`、`zestTable`、`zestTodo`，以及[组件指南](component.zh.md#built-in-registered-components)中的 `zestCallout`、`zestStat`、`zestForm`、`zestPills`、`zestTabs`、`zestFold`、`zestChoices` 与 `zestCode`），支持 `<ccBase>-<subType>` 子类型透传，调用方 `style` 与 `styles` 可在此基础上平滑叠加。已注册 CC 同样支持为缩进的 JAMLL `| ` 数据行自动推断原生集合类型。

宿主声明的能力决定了哪些示例可以直接使用。有关呈现、交互与回退规则，请参考[回复指南](conversational-ui.zh.md)。

对于受支持的扁平集合，JAMLL 示例使用[数据行](../Plugins/markdown.zh.md#jamll-data-lines)在元素出现后流式追加数据行；每条缩进的 `| ` 数据行都必须是严格 JSON（字符串与对象键需使用双引号）。请确保宿主支持数据行功能。

**快速选型路由：**

| 用户诉求 / 数据形态                                         | 示例                                                                 | 不适用时 → 改用                                                                                       |
| ----------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 独立的计数、百分比或状态比率                                | `metrics`                                                            | 带上下文的共享卡片行 → `kpiCards`；带符号变化 → `statCard`                                            |
| 带非方向性上下文或目标的相关 KPI 卡片                       | `kpiCards`                                                           | 相对基线的带符号变化 → `statCard`；趋势形态 → `sparklineCard`                                         |
| 带相对基线的方向性变化的核心指标                            | `statCard`                                                           | 多点历史曲线 → `sparklineCard`                                                                        |
| 带背景趋势线形态的核心指标                                  | `sparklineCard`                                                      | 需要可读坐标轴与时间序列数值 → `singleTrend` 或 `trend`                                               |
| 2–4 个备选方案，每项 ≤3 个差异点且含推荐选择                | `compareOptions`                                                     | 超过 4 个选项或属性较多 → `table`                                                                     |
| 审批 / 质检 / 门禁结论卡片（`APPROVED`、`BLOCKED`）         | `verdictCards`                                                       | 方案或功能推荐 → `compareOptions`                                                                     |
| 已消耗或已达成比例，关注距上限或目标的距离                  | `goalProgress`                                                       | 达成率对比目标 → `metrics`/`kpiCards`；逐行进度条 → `table` 列                                        |
| 本地假设估算器（精确输入、滑块、开关 → 派生总计）           | `calculator`                                                         | 静态汇总 → `kpiCards` 或 `inlineFacts`                                                                |
| 跨 ≤6 个类目并排对比非累加系列（周期、分群）                | `grouped`                                                            | 各部分累加为总计 → `stacked`；时间点较多 → `trend`                                                    |
| 跨类目累加构成总计的组成部分                                | `stacked`                                                            | 非累加的周期或分群对比 → `grouped`                                                                    |
| 少数类目中突出单一最高值                                    | `leader`                                                             | 有序方向性基准对比 → `ranked`                                                                         |
| 有序方向性基准对比（越大越好或越小越好）                    | `ranked`                                                             | 5 行以上且明确需要前三领奖台呈现 → `podium`                                                           |
| 比例气泡图、杜瓦尔三角形（DGA 三元图）或自定义 ECharts 图形 | [已注册的自定义图表](../JAM-UI/chart.zh.md#registered-custom-charts) | 常规占比 → `ring`；优先使用 `chart-bubble`、`chart-duvalTriangle` 或 `chart-custom`，不要手写内联 SVG |
| 编号操作步骤 vs 带状态追踪的流程阶段                        | `ordered`                                                            | 实时阶段状态/阻塞 → `progress`；可勾选任务 → `checklist`                                              |

## 独立指标

<a id="independent-metrics"></a>

<!-- reply-demo:metrics -->

展示若干已提供的计数、百分比或带单位的数值。

````text
```text jamll-content
{ type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284, styles: ['indicator.bigicon'] }
{ type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;late:error)', 'value.color.primary'] }
{ type: 'indicator-number', icon: '↩️', cap: 'Returns', value: 37, unit: 'this week', valueStates: { good: 'value<20', watch: 'value<50', high: 'value>=50' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;high:error)', 'value.color.primary', 'indicator.unit.color.accent'] }
```
````

## KPI 卡片

<a id="kpi-cards"></a>

<!-- reply-demo:kpiCards -->

在 `zestBento` 网格中使用 `zestKpi` / `zestKpi-percent` 卡片与 `zestSub` 补充行展示一组关联的核心指标（若需将说明置于数值上方，可设置 `variant: 'above'`）。相对基线的带符号变化 → `statCard`。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', icon: '📦', cap: 'Orders', value: 1284 }
        { type: 'zestSub', cap: 'Four weeks to date' }
    { type: 'zestKpi-percent', icon: '🚚', cap: 'On time', value: 0.94 }
        { type: 'zestSub', cap: 'Target 90%' }
    { type: 'zestKpi', icon: '⭐', cap: 'Rating', value: 4.7, decimalPos: 1, unit: '/ 5' }
        { type: 'zestSub', cap: '312 reviews' }
```
````

## 焦点指标

<a id="hero-metric"></a>

<!-- reply-demo:heroStat -->

使用 `zestHero` 赋予单个已提供指标最高的视觉优先级，并附带简短的解释说明。

````text
```text jamll-content
{ type: 'zestHero', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres' }
    { type: 'zestSub', cap: 'About 16 full baths' }
```
````

## 行内事实

<a id="inline-facts"></a>

<!-- reply-demo:inlineFacts -->

在全宽对齐的 `zestKv` 分组中展示若干不同单位或包含多词文本的事实数据（需要时可通过 `itemWidth: '15rem'` 显式限制行宽）。数值型事实使用 `type: 'indicator-number'`（或 `'indicator-percent'`），文本或标识类值（如 `'us-east-1'`、`'Healthy'`）使用 `type: 'indicator'`。

````text
```text jamll-content
{ type: 'zestKv' }
    { type: 'indicator-number', icon: '🛣️', cap: 'Distance', value: 12.4, decimalPos: 1, unit: 'km' }
    { type: 'indicator-number', icon: '⏱️', cap: 'Moving time', value: 58, unit: 'min' }
    { type: 'indicator-number', icon: '⛰️', cap: 'Elevation gain', value: 214, unit: 'm' }
```
````

## 带变化幅度的指标

<a id="metric-with-change"></a>

<!-- reply-demo:statCard -->

展示核心数值与带方向性的增减胶囊（`zestDelta` 默认使用“越大越优”的 `indicator-percent`；`better: 'down'` 针对延迟等“越小越优”指标翻转 `good`/`bad` 阈值，`type: 'zestDelta-number'` 切换为带单位差值）。变化说明文案应保持中性（如 `vs last release`），以便无论正负都准确无误。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Monthly revenue', value: 48200, unit: 'USD' }
        { type: 'zestDelta', cap: 'vs last month', value: 0.12 }
    { type: 'zestKpi', variant: 'neutral', cap: 'Page load', value: 820, unit: 'ms' }
        { type: 'zestDelta-number', better: 'down', cap: 'vs last release', value: -140, unit: 'ms' }
```
````

## 带迷你趋势图的指标

<a id="metric-with-sparkline"></a>

<!-- reply-demo:sparklineCard -->

使用带有 JAMLL 数据行的 `type: 'zestSparkline'` 子元素（或 `usage: 'sparkline'`），在背景趋势线上方展示核心指标。`.jam-sparkline` 宿主规则会自动预留卡片高度并将数值对齐在曲线上方；若读者需要精确坐标轴数值，请改用 `singleTrend` 或 `trend`。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Revenue', value: 57400, unit: 'USD' }
        { type: 'zestSparkline' }
            | ["Month","Revenue"]
            | ["Jan",34]
            | ["Feb",42]
            | ["Mar",39]
            | ["Apr",51]
            | ["May",47]
            | ["Jun",57]
    { type: 'zestKpi', variant: 'neutral', cap: 'Active users', value: 12840 }
        { type: 'zestSparkline' }
            | ["Month","Users"]
            | ["Jan",9200]
            | ["Feb",9850]
            | ["Mar",10400]
            | ["Apr",11100]
            | ["May",11950]
            | ["Jun",12840]
```
````

## 方案对比

<a id="option-comparison"></a>

<!-- reply-demo:compareOptions -->

对比 2–4 个备选方案，每项列出不超过 3 条简短差异点并给出有依据的推荐。最多只在一张推荐卡片上使用 `zestPick`（可通过 `ribbon: 'BEST VALUE'` / `'RECOMMENDED'` 自定义角标文案；无推荐项时统一使用 `zestKpi` 搭配 `variant: 'neutral'`；9–12 字符的飘带文案会自动缩放以免裁剪）。超过 4 个选项或属性较多 → `table`。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Starter', value: 9, unit: 'USD / mo' }
        { type: 'zestSub', cap: '1 seat · 10 GB' }
    { type: 'zestPick', cap: 'Pro', value: 24, unit: 'USD / mo' }
        { type: 'zestSub', cap: '5 seats · 100 GB' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Team', value: 59, unit: 'USD / mo' }
        { type: 'zestSub', cap: '20 seats · 1 TB' }
```
````

## 带分类标签的指标

<a id="metric-with-categories"></a>

<!-- reply-demo:tagCard -->

使用带 `slot: 'layer'` 的 `zestChips` 展示单个计数以及一组简短的相关分类标签（在指标卡片之外独立渲染胶囊标签时省略 `slot`）。`zestChips`（`tags`）仅展示元组第一项 `tuple[0]`（`["Label","val"]` → `"Label"`），如需展示键值对请改用 `zestKv` 或 `zestTable`。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', cap: 'Open tickets', value: 23 }
        { type: 'zestSub', cap: 'Most reported' }
        { type: 'zestChips', slot: 'layer' }
            | ["Billing","Billing"]
            | ["Login","Login"]
            | ["Export","Export"]
```
````

## 状态结论

<a id="status-verdicts"></a>

<!-- reply-demo:verdictCards -->

使用 `zestVerdict` 搭配 `stamp` 与 `color: 'success'` 或 `'error'` 展示明确的通过/拦截或发布门禁结论；该组件已预留 `min-width:15rem`、`min-height:9.5rem` 与 `overflow:visible`，确保倾斜的三重印章干净避开标题且不被裁剪。方案或选项推荐请改用 `compareOptions`。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestVerdict', stamp: 'APPROVED', cap: 'Release v2.0', value: 42, unit: 'checks', color: 'success' }
        { type: 'zestSub', cap: 'Ready to ship' }
    { type: 'zestVerdict', stamp: { content: 'BLOCKED', tilt: '-12deg' }, cap: 'Security audit', value: 2, unit: 'blockers', color: 'error' }
        { type: 'zestSub', cap: 'Needs review' }
```
````

## 目标与预算

<a id="goals-budgets"></a>

<!-- reply-demo:goalProgress -->

在纵向 `zestBento`（`variant: 'stack'`）卡片中展示关注距目标或上限距离的已消耗或已达成比例（`X of Y`）。目标类进度条在完成前保持中性色（`value>=1` → `success`）；仅对接近或超出 `1` 表示风险的消耗上限（预算、配额）应用 `warn`/`error` 阈值。将绝对数值写在 `cap` 中，并重新计算 `value = current / target`。达成率对比目标 → `metrics`/`kpiCards`；逐行比例 → `table` 进度列。

````text
```text jamll-content
{ type: 'zestBento', variant: 'stack' }
    { type: 'progress', cap: 'Running goal · 62 of 100 km', value: 0.62, valueStates: { done: 'value>=1' }, styles: ['color.stateMap(done:success)'] }
    { type: 'progress', cap: 'Storage quota · 71 of 128 GB', value: 0.55, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
    { type: 'progress', cap: 'Cloud budget · 940 of 1,000 USD', value: 0.94, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
```
````

## 本地假设估算器

<a id="local-what-if-estimator"></a>

<!-- reply-demo:calculator -->

允许用户调整假设条件并即时查看派生计算结果：使用 `input-number` 进行精确输入，使用 `input-range`（将 `min`/`max`/`step` 写在 `value` 之前）进行有界探索，使用 `switch` 切换开关条件。将派生总计置于 `zestKpi`（`variant: 'neutral'`）卡片中以确保高对比度，并在数值输入框被清空时防范 `null`。

````text
```text jamll-content
{ type: 'zestBento', vars: { seats: 5, hours: 40, annual: false } }
    { type: 'input-number', cap: 'Seats', value: '{{seats}}' }
    { type: 'input-range', cap: 'Usage hours / month', min: 0, max: 160, step: 10, value: '{{hours}}' }
    { type: 'switch', cap: 'Annual billing (−20%)', value: '{{annual}}' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Estimated monthly cost', decimalPos: 2, unit: 'USD', placeholder: '—', value: '{{seats == null ? null : (seats * 12 + hours * 0.5) * (annual ? 0.8 : 1)}}' }
```
````

## 类型化列表格

<a id="typed-column-table"></a>

<!-- reply-demo:table -->

跨字段对比多条记录，提供有语义的数值单元格、排序和分类筛选。`zestTable` 默认设置 `variant: 'standard'`、`width: '100%'`、`table.stretchrow`、`table.xscrollable` 与文本列默认左对齐，由当前激活主题统一管理表格边框、斑马纹、表头填充和悬停提示，避免与表格样式插件产生冲突。请按数据语义设置 `align`（文本/代码/说明用 `'left'`，数值/百分比/格式化指标用 `'right'`，仅简短等宽徽章/编码/开关用 `'center'`）。

````text
```text jamll-content
{ type: 'zestTable', cap: 'Delivery by region', dataDef: [{ key: 'region', cap: 'Region', align: 'left', sort: 'ascend' }, { key: 'tier', cap: 'Tier', align: 'center', filterable: true, menu: { 1: 'Priority', 2: 'Standard' } }, { key: 'orders', cap: 'Orders', align: 'right', type: 'indicator-number', unit: 'orders', styles: ['indicator.capslot.hide', 'indicator.unit.color.accent'] }, { key: 'onTime', cap: 'On time', align: 'right', type: 'progress', width: '8rem', valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }] }
    | ["North",1,482,0.97]
    | ["Central",1,391,0.88]
    | ["South",2,256,0.64]
    | ["Coastal",2,155,0.92]
```
````

## 多系列趋势

<a id="multi-series-trend"></a>

<!-- reply-demo:trend -->

使用 `zestTrend`（`multi: true`）在相同时间段内对比两个或多个实测数据系列。

````text
```text jamll-content
{ type: 'zestTrend', multi: true, cap: 'Visits by channel' }
    | ["Month","Search","Direct"]
    | ["Jan",120,80]
    | ["Feb",132,90]
    | ["Mar",158,96]
    | ["Apr",171,104]
    { type: 'zestNote', cap: 'Jan–Apr: Search rose from 120 to 171, Direct from 80 to 104' }
```
````

## 单系列趋势

<a id="single-series-trend"></a>

<!-- reply-demo:singleTrend -->

使用 `zestTrend` 展示单个实测数据系列随时间的变化（默认 `16rem` 高度并启用渐变面积与拐点标记；按需通过 `style: { height: '14rem' }` 调整高度）。

````text
```text jamll-content
{ type: 'zestTrend', cap: 'Revenue' }
    | ["Month","Revenue"]
    | ["Jan",42]
    | ["Feb",48]
    | ["Mar",45]
    | ["Apr",57]
    { type: 'zestNote', cap: 'Jan–Apr: up from 42 to 57, with a dip in March' }
```
````

## 分组柱状图

<a id="grouped-bars"></a>

<!-- reply-demo:grouped -->

使用 `zestBars` 在不超过 6 个类目上并排对比 2–3 个非累加系列（周期、分群、计划与实际）。系列表头使用文字标签（例如 `"Last year"`、`"This year"`）。各部分累加为总计 → `stacked`；多个有序时间点 → `trend`。

````text
```text jamll-content
{ type: 'zestBars', cap: 'Sales by quarter' }
    | ["Quarter","Last year","This year"]
    | ["Q1",42,51]
    | ["Q2",48,55]
    | ["Q3",45,59]
    | ["Q4",57,63]
    { type: 'zestNote', cap: 'Up in every quarter; Q3 gained most (+14)' }
```
````

## 堆叠柱状图

<a id="stacked-bars"></a>

<!-- reply-demo:stacked -->

使用 `zestBars`（`barMode: 'stack'`）跨类别比较总量及其可累加的组成部分。非累加的并排系列对比 → `grouped`。

````text
```text jamll-content
{ type: 'zestBars', barMode: 'stack', cap: 'Output by source' }
    | ["Quarter","Solar","Wind"]
    | ["Q1",30,44]
    | ["Q2",52,38]
    | ["Q3",61,29]
    | ["Q4",34,47]
    { type: 'zestNote', cap: 'Solar peaks in Q3 at 61; wind in Q4 at 47' }
```
````

## 类别领跑项

<a id="category-leader"></a>

<!-- reply-demo:leader -->

使用 `zestBars`（`barMode: 'leader'`）在少数可直接比较的类别中突出显示最高值。有序方向性基准对比 → `ranked`。

````text
```text jamll-content
{ type: 'zestBars', barMode: 'leader', cap: 'Sales by store' }
    | ["Store","Sales"]
    | ["Elm",42]
    | ["Oak",68]
    | ["Pine",51]
    | ["Ash",37]
    { type: 'zestNote', cap: 'Oak leads with 68, 17 ahead of Pine' }
```
````

## 排名条形图

<a id="ranked-bars"></a>

<!-- reply-demo:ranked -->

通过 `zestRank`（`echarts.bar.benchmark`）使用水平条形图展示有序基准对比，并明确说明哪一方向表现更优。当行数明显偏离 4–6 行时，按行数缩放 `style: { height: '...' }`（大约每行 `2rem` 再加 `4rem`），并按从差到优的顺序列出数值，使最优项位于最上方。5 行以上且明确需要前三领奖台呈现 → `podium`。

````text
```text jamll-content
{ type: 'zestRank', cap: 'Page load time' }
    | ["Page","Load time"]
    | ["Checkout",1380]
    | ["Search",1140]
    | ["Product",960]
    | ["Home",820]
    { type: 'zestNote', cap: 'Load time in ms, smaller is better' }
```
````

## 领奖台排名

<a id="ranked-podium"></a>

<!-- reply-demo:podium -->

仅在包含 5 项以上排名的榜单明确需要前三名领奖台呈现时使用（普通排名列表优先使用 `ranked`）。将倾斜的金、银、铜 `zestMedal` 领奖台卡片（`tier: 'gold' | 'silver' | 'bronze'`）与下方的 `zestRank`（`top: 3`）结合，使前三名条形呈现对应的金、银、铜填充色。

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'css(gap:m)'] }
    { type: 'zestBento' }
        { type: 'zestMedal', tier: 'gold', cap: 'Home', value: 820, unit: 'ms' }
            { type: 'zestSub', cap: '1st · Fastest' }
        { type: 'zestMedal', tier: 'silver', cap: 'Product', value: 960, unit: 'ms' }
            { type: 'zestSub', cap: '2nd · +140 ms' }
        { type: 'zestMedal', tier: 'bronze', cap: 'Search', value: 1140, unit: 'ms' }
            { type: 'zestSub', cap: '3rd · +320 ms' }
    { type: 'zestRank', top: 3, cap: 'Full benchmark' }
        | ["Page","Load time"]
        | ["Checkout",1380]
        | ["Cart",1260]
        | ["Search",1140]
        | ["Product",960]
        | ["Home",820]
        { type: 'zestNote', cap: 'Load time in ms, smaller is better' }
```
````

## 整体占比

<a id="share-of-a-whole"></a>

<!-- reply-demo:ring -->

使用 `zestRing`（`cX:30%`）展示一个有意义整体中的若干份额，并在右侧 `zestLegend` 中标注精确百分比（默认宽度 `12rem` 且数值不换行；分类名特别长时可传入 `legendWidth: '14rem'`）。

````text
```text jamll-content
{ type: 'zestRing', cap: 'Traffic share' }
    | ["Source","Share"]
    | ["Search",46]
    | ["Direct",31]
    | ["Referral",23]
    { type: 'zestLegend' }
        { type: 'indicator-percent', icon: '●', cap: 'Search', value: 0.46, styles: ['indicator.icon.text(color:ac0)'] }
        { type: 'indicator-percent', icon: '●', cap: 'Direct', value: 0.31, styles: ['indicator.icon.text(color:ac1)'] }
        { type: 'indicator-percent', icon: '●', cap: 'Referral', value: 0.23, styles: ['indicator.icon.text(color:ac2)'] }
    { type: 'zestNote', cap: 'Search brings almost half of all visits' }
```
````

## 有序操作指南

<a id="ordered-instructions"></a>

<!-- reply-demo:ordered -->

当操作说明的先后顺序至关重要时，使用 `steps`。省略每条记录上的 `status`，以显示带编号的操作步骤。

````text
```text jamll-content
{ type: 'steps', cap: 'Reset the router' }
    | {"id":"unplug","name":"Unplug the router for 30 seconds"}
    | {"id":"plug","name":"Plug it back in and wait for the light to turn steady"}
    | {"id":"connect","name":"Reconnect your device to the network"}
```
````

## 清单

<a id="checklist"></a>

<!-- reply-demo:checklist -->

使用 `zestTodo` 允许用户在当前视图内将已提供的任务标记为完成。

````text
```text jamll-content
{ type: 'zestTodo', cap: 'Launch checklist' }
    | {"id":"copy","name":"Final copy approved","finish":true}
    | {"id":"qa","name":"QA pass on mobile","finish":true}
    | {"id":"notes","name":"Release notes published"}
    | {"id":"announce","name":"Announcement scheduled"}
```
````

## 流程状态

<a id="process-status"></a>

<!-- reply-demo:progress -->

按顺序展示流程的各个阶段。使用 `status` 表达原生视觉状态和标准状态说明，使用 `name` 表达准确的阶段文案或阻塞详情，使用 `current` 标识当前活跃阶段。若是已消耗或已达成比例（`X of Y`），请改用 `goalProgress`。

````text
```text jamll-content
{ type: 'steps', cap: 'Order 4821', current: 'address' }
    | {"id":"placed","name":"Placed","status":"finish"}
    | {"id":"packed","name":"Packed","status":"finish"}
    | {"id":"address","name":"Address verification","status":"process"}
    | {"id":"dispatch","name":"Dispatch — blocked until the address is confirmed","status":"warning"}
    | {"id":"delivery","name":"Delivery — waiting for dispatch","status":"wait"}
```
````

## 混合仪表盘

<a id="mixed-dashboard"></a>

<!-- reply-demo:panel -->

将相关指标、趋势图与记录明细组合到同一个紧凑的 `zestBento` 视图中。

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', icon: '📦', cap: 'Orders', value: 1284 }
        { type: 'zestSub', cap: 'Four weeks to date' }
    { type: 'zestKpi-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }
        { type: 'zestSub', cap: 'Target 90%' }
    { type: 'zestTrend', cap: 'Orders by week', style: { height: '14rem' } }
        | ["Week","Orders"]
        | ["W1",280]
        | ["W2",312]
        | ["W3",305]
        | ["W4",387]
        { type: 'zestNote', cap: 'W1–W4: up from 280 to 387' }
    { type: 'zestTable', cap: 'Regions', dataDef: [{ key: 'region', cap: 'Region', align: 'left' }, { key: 'orders', cap: 'Orders', align: 'right', type: 'indicator-number', styles: ['indicator.capslot.hide'] }] }
        | ["North",482]
        | ["South",256]
```
````
