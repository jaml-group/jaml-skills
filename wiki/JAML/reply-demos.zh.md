# 回复示例

[English](reply-demos.md)

当某个示例的意图、输入与前置条件契合时，直接选用它。将示例数据替换为实际提供的事实，并重新计算所有汇总值或派生标签。图表需要渲染运行时中存在 ECharts，并设置明确的非零高度。

在 `table`、`chart-*` 和 `map` / `map3d` 上使用 `variant: 'standard'`，以便它们遵循当前激活主题的标准配方。在设置了 `variant: 'standard'` 的表格上，省略由主题拥有的呈现样式（`table.stripy`、`table.gridline`、`table.thead.*`、`table.showrownum`、`table.hoverhighlight`、`table.hovermarker`），避免覆盖主题或与主题冲突；仅在需要时保留尺寸或滚动类样式，例如 `table.stretchrow`。

图表示例通过对 `slot: 'layer'` 标签设置 `style: { order: -1 }`，将简短说明放在标题和绘图区域上方。让这段说明的对齐方式与图表的 `cap` 对齐方式保持一致：要么两者居中，要么共享同一左侧边缘。[图表指南](../JAM-UI/chart.zh.md#choose-a-chart-for-a-reply)展示了如何对齐该标签及其换行文本。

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

展示一组相关的核心指标，并在每个标题下方附带非方向性上下文、目标值或补充说明。相对基线的带符号变化 → `statCard`。

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'value.major()', 'cap.main(0.75)', 'value.color.primary', 'value.grouped', 'css(padding:l;gap:xs)'] }
    { type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284 }
        { type: 'hr', slot: 'layer', styles: ['indicator.sub(above)'] }
        { type: 'label', cap: 'Four weeks to date', slot: 'layer', styles: ['indicator.sub(above)', 'cap.sub'] }
    { type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94 }
        { type: 'hr', slot: 'layer', styles: ['indicator.sub(above)'] }
        { type: 'label', cap: 'Target 90%', slot: 'layer', styles: ['indicator.sub(above)', 'cap.sub'] }
    { type: 'indicator-number', icon: '⭐', cap: 'Rating', value: 4.7, decimalPos: 1, unit: '/ 5' }
        { type: 'hr', slot: 'layer', styles: ['indicator.sub(above)'] }
        { type: 'label', cap: '312 reviews', slot: 'layer', styles: ['indicator.sub(above)', 'cap.sub'] }
```
````

## 焦点指标

<a id="hero-metric"></a>

<!-- reply-demo:heroStat -->

赋予单个已提供指标最高的视觉优先级，并附带简短的解释说明。

````text
```text jamll-content
{ type: 'indicator-number', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres', styles: ['indicator.vertical', 'indicator.bigicon', 'value.major()', 'cap.main(0.75)', 'value.color.primary', 'value.grouped'] }
    { type: 'label', cap: 'About 16 full baths', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
```
````

## 行内事实

<a id="inline-facts"></a>

<!-- reply-demo:inlineFacts -->

在紧凑的纵向分组中展示若干单位不同的简短事实数据。

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'css(gap:xs)'], childStyles: ['indicator.inline', 'value.color.primary', 'css(width:18rem)'] }
    { type: 'indicator-number', icon: '🛣️', cap: 'Distance', value: 12.4, decimalPos: 1, unit: 'km' }
    { type: 'indicator-number', icon: '⏱️', cap: 'Moving time', value: 58, unit: 'min' }
    { type: 'indicator-number', icon: '⛰️', cap: 'Elevation gain', value: 214, unit: 'm' }
```
````

## 带变化幅度的指标

<a id="metric-with-change"></a>

<!-- reply-demo:statCard -->

展示核心数值及带方向性的变化胶囊（`indicator.delta`）。将每个嵌套的 `indicator-percent` 或 `indicator-number` 子项（`slot: 'layer'`）与 `valueStates` 及 `color.stateMap(good:success;bad:error)` 配对，使 `indicator.delta` 自动翻转箭头、为正数添加前导 `+`，并让“越小越好”的指标（例如延迟）在负值时呈现绿色。保持变化说明文案中性（如 `vs last release`），以便无论正负都准确无误。

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs)'] }
    { type: 'indicator-number', cap: 'Monthly revenue', value: 48200, unit: 'USD' }
        { type: 'indicator-percent', cap: 'vs last month', value: 0.12, slot: 'layer', valueStates: { good: 'value>=0', bad: 'value<0' }, styles: ['indicator.delta', 'color.stateMap(good:success;bad:error)'] }
    { type: 'indicator-number', cap: 'Page load', value: 820, unit: 'ms' }
        { type: 'indicator-number', cap: 'vs last release', value: -140, unit: 'ms', slot: 'layer', valueStates: { good: 'value<=0', bad: 'value>0' }, styles: ['indicator.delta', 'color.stateMap(good:success;bad:error)'] }
```
````

## 带迷你趋势图的指标

<a id="metric-with-sparkline"></a>

<!-- reply-demo:sparklineCard -->

使用带有 `usage: 'sparkline'` 和 JAMLL 数据行的真实 `chart-line` 子元素，在背景趋势线上方展示核心指标。`.jam-sparkline` 宿主规则会自动预留卡片高度并将数值对齐在曲线上方；若读者需要精确坐标轴数值，请改用 `singleTrend` 或 `trend`。

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs;min-width:15rem)'] }
    { type: 'indicator-number', cap: 'Revenue', value: 57400, unit: 'USD' }
        { type: 'chart-line', usage: 'sparkline' }
            | ["Month","Revenue"]
            | ["Jan",34]
            | ["Feb",42]
            | ["Mar",39]
            | ["Apr",51]
            | ["May",47]
            | ["Jun",57]
    { type: 'indicator-number', cap: 'Active users', value: 12840 }
        { type: 'chart-line', usage: 'sparkline' }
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

对比 2–4 个备选方案，每项列出不超过 3 条简短差异点并给出有依据的推荐。最多只在一个推荐卡片上附加 `layer.ribbon.corner(TOP PICK)`（无推荐项时省略；飘带文案控制在约 9 个字符以内以免裁剪）。超过 4 个选项或属性较多 → `table`。

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs;overflow:visible)'] }
    { type: 'indicator-number', cap: 'Starter', value: 9, unit: 'USD / mo' }
        { type: 'label', cap: '1 seat · 10 GB', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'indicator-number', cap: 'Pro', value: 24, unit: 'USD / mo', styles: ['layer.ribbon.corner(TOP PICK)'] }
        { type: 'label', cap: '5 seats · 100 GB', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'indicator-number', cap: 'Team', value: 59, unit: 'USD / mo' }
        { type: 'label', cap: '20 seats · 1 TB', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
```
````

## 带分类标签的指标

<a id="metric-with-categories"></a>

<!-- reply-demo:tagCard -->

展示单个计数以及一组简短的相关分类标签（`tags.chip` 也可作为 `indicator.sub` 行组合到任意指标卡片中）。

````text
```text jamll-content
{ type: 'container', styles: ['group.bento'] }
    { type: 'indicator-number', cap: 'Open tickets', value: 23, styles: ['css(padding:l)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.color.primary'] }
        { type: 'label', cap: 'Most reported', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
        { type: 'tags', showCount: false, slot: 'layer', styles: ['indicator.sub', 'tags.chip'] }
            | ["Billing","Billing"]
            | ["Login","Login"]
            | ["Export","Export"]
```
````

## 状态结论

<a id="status-verdicts"></a>

<!-- reply-demo:verdictCards -->

使用 `layer.ribbon.stamp`（`color: 'success'` 或 `'error'`）展示明确的通过/拦截或发布门禁结论。保持 `overflow:visible` 与 `min-height:9.5rem`，以便倾斜的三重印章避开标题且不被裁剪。方案或选项推荐请改用 `compareOptions`。

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs;overflow:visible;min-width:15rem;min-height:9.5rem;align-content:end)'] }
    { type: 'indicator-number', cap: 'Release v2.0', value: 42, unit: 'checks', color: 'success', styles: ['layer.ribbon.stamp(APPROVED)'] }
        { type: 'label', cap: 'Ready to ship', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'indicator-number', cap: 'Security audit', value: 2, unit: 'blockers', color: 'error', styles: ['layer.ribbon.stamp(content:BLOCKED;tilt:-12deg)'] }
        { type: 'label', cap: 'Needs review', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
```
````

## 目标与预算

<a id="goals-budgets"></a>

<!-- reply-demo:goalProgress -->

展示关注距目标或上限距离的已消耗或已达成比例（`X of Y`）。目标类进度条在完成前保持中性色（`value>=1` → `success`）；仅对接近或超出 `1` 表示风险的消耗上限（预算、配额）应用 `warn`/`error` 阈值。将绝对数值写在 `cap` 中，并重新计算 `value = current / target`。达成率对比目标 → `metrics`/`kpiCards`；逐行比例 → `table` 进度列。

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'group.bento', 'css(gap:m;padding:l;align-items:stretch)'] }
    { type: 'progress', cap: 'Running goal · 62 of 100 km', value: 0.62, valueStates: { done: 'value>=1' }, styles: ['color.stateMap(done:success)'] }
    { type: 'progress', cap: 'Storage quota · 71 of 128 GB', value: 0.55, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
    { type: 'progress', cap: 'Cloud budget · 940 of 1,000 USD', value: 0.94, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
```
````

## 本地假设估算器

<a id="local-what-if-estimator"></a>

<!-- reply-demo:calculator -->

允许用户调整假设条件并即时查看派生计算结果：使用 `input-number` 进行精确输入，使用 `input-range`（将 `min`/`max`/`step` 写在 `value` 之前）进行有界探索，使用 `switch` 切换开关条件。让派生总计保持默认文本颜色以确保对比度，并在数值输入框被清空时防范 `null`。

````text
```text jamll-content
{ type: 'container', vars: { seats: 5, hours: 40, annual: false }, styles: ['layout.autoalign', 'group.bento'] }
    { type: 'input-number', cap: 'Seats', value: '{{seats}}' }
    { type: 'input-range', cap: 'Usage hours / month', min: 0, max: 160, step: 10, value: '{{hours}}' }
    { type: 'switch', cap: 'Annual billing (−20%)', value: '{{annual}}' }
    { type: 'indicator-number', cap: 'Estimated monthly cost', decimalPos: 2, unit: 'USD', placeholder: '—', value: '{{seats == null ? null : (seats * 12 + hours * 0.5) * (annual ? 0.8 : 1)}}', styles: ['value.major()'] }
```
````

## 类型化列表格

<a id="typed-column-table"></a>

<!-- reply-demo:table -->

跨字段对比多条记录，提供有语义的数值单元格、排序和分类筛选。使用 `variant: 'standard'`，由当前激活主题统一管理表格边框、斑马纹、表头填充和悬停提示，避免与表格样式插件产生冲突。

````text
```text jamll-content
{ type: 'table', variant: 'standard', cap: 'Delivery by region', style: { width: '100%' }, styles: ['table.stretchrow'], dataDef: [{ key: 'region', cap: 'Region', sort: 'ascend' }, { key: 'tier', cap: 'Tier', align: 'center', filterable: true, menu: { 1: 'Priority', 2: 'Standard' } }, { key: 'orders', cap: 'Orders', type: 'indicator-number', unit: 'orders', styles: ['indicator.capslot.hide', 'indicator.unit.color.accent'] }, { key: 'onTime', cap: 'On time', type: 'progress', width: '8rem', valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }] }
    | ["North",1,482,0.97]
    | ["Central",1,391,0.88]
    | ["South",2,256,0.64]
    | ["Coastal",2,155,0.92]
```
````

## 多系列趋势

<a id="multi-series-trend"></a>

<!-- reply-demo:trend -->

在相同时间段内对比两个或多个实测数据系列。

````text
```text jamll-content
{ type: 'chart-line', variant: 'standard', cap: 'Visits by channel', style: { width: '100%', height: '16rem' }, styles: ['echarts.legend', 'echarts.line.symbol(show:true)'] }
    | ["Month","Search","Direct"]
    | ["Jan",120,80]
    | ["Feb",132,90]
    | ["Mar",158,96]
    | ["Apr",171,104]
    { type: 'label', cap: 'Jan–Apr: Search rose from 120 to 171, Direct from 80 to 104', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 单系列趋势

<a id="single-series-trend"></a>

<!-- reply-demo:singleTrend -->

展示单个实测数据系列随时间的变化。

````text
```text jamll-content
{ type: 'chart-line', variant: 'standard', cap: 'Revenue', style: { width: '100%', height: '16rem' }, styles: ['echarts.line.gradientBg', 'echarts.line.symbol(show:true)'] }
    | ["Month","Revenue"]
    | ["Jan",42]
    | ["Feb",48]
    | ["Mar",45]
    | ["Apr",57]
    { type: 'label', cap: 'Jan–Apr: up from 42 to 57, with a dip in March', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 分组柱状图

<a id="grouped-bars"></a>

<!-- reply-demo:grouped -->

在不超过 6 个类目上并排对比 2–3 个非累加系列（周期、分群、计划与实际）。系列表头使用文字标签（例如 `"Last year"`、`"This year"`）。各部分累加为总计 → `stacked`；多个有序时间点 → `trend`。

````text
```text jamll-content
{ type: 'chart-bar', variant: 'standard', cap: 'Sales by quarter', style: { width: '100%', height: '16rem' }, styles: ['echarts.legend', 'echarts.bar(maxWidth:20)'] }
    | ["Quarter","Last year","This year"]
    | ["Q1",42,51]
    | ["Q2",48,55]
    | ["Q3",45,59]
    | ["Q4",57,63]
    { type: 'label', cap: 'Up in every quarter; Q3 gained most (+14)', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 堆叠柱状图

<a id="stacked-bars"></a>

<!-- reply-demo:stacked -->

跨类别比较总量及其可累加的组成部分。非累加的并排系列对比 → `grouped`。

````text
```text jamll-content
{ type: 'chart-bar', variant: 'standard', cap: 'Output by source', style: { width: '100%', height: '16rem' }, styles: ['echarts.legend', 'echarts.bar(stack:output;maxWidth:28)'] }
    | ["Quarter","Solar","Wind"]
    | ["Q1",30,44]
    | ["Q2",52,38]
    | ["Q3",61,29]
    | ["Q4",34,47]
    { type: 'label', cap: 'Solar peaks in Q3 at 61; wind in Q4 at 47', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 类别领跑项

<a id="category-leader"></a>

<!-- reply-demo:leader -->

在少数可直接比较的类别中突出显示最高值。有序方向性基准对比 → `ranked`。

````text
```text jamll-content
{ type: 'chart-bar', variant: 'standard', cap: 'Sales by store', style: { width: '100%', height: '16rem' }, styles: ['echarts.bar(maxWidth:28)', 'echarts.bar.maxHighlight', 'echarts.bar.label(show:true;position:top)'] }
    | ["Store","Sales"]
    | ["Elm",42]
    | ["Oak",68]
    | ["Pine",51]
    | ["Ash",37]
    { type: 'label', cap: 'Oak leads with 68, 17 ahead of Pine', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 排名条形图

<a id="ranked-bars"></a>

<!-- reply-demo:ranked -->

使用水平条形图展示有序的基准对比，并明确说明哪一方向表现更优。`echarts.bar.benchmark` 通过单个样式字符串完成完整的水平基准布局（翻转坐标轴、隐藏轴线/刻度/网格线/X 轴标签、通过 `interval:0` 强制显示每个 Y 轴类别标签、通过 `categoryGap:50%` 加宽类别间距、预留右侧标签空间并将数值标签置于右侧）。根据行数按比例设置图表高度（大约每行 `2rem` 再加 `4rem`），并按从差到优的顺序列出数值，使最优项位于最上方。5 行以上且明确需要前三领奖台呈现 → `podium`。

````text
```text jamll-content
{ type: 'chart-bar', variant: 'standard', cap: 'Page load time', style: { width: '100%', height: '16rem' }, styles: ['echarts.bar.benchmark'] }
    | ["Page","Load time"]
    | ["Checkout",1380]
    | ["Search",1140]
    | ["Product",960]
    | ["Home",820]
    { type: 'label', cap: 'Load time in ms, smaller is better', slot: 'layer', styles: ['cap.sub(0.85)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 领奖台排名

<a id="ranked-podium"></a>

<!-- reply-demo:podium -->

仅在包含 5 项以上排名的榜单明确需要前三名领奖台呈现时使用（普通排名列表优先使用 `ranked`）。将倾斜的金、银、铜奖牌卡片（`layer.ribbon.medal`）与下方的 `echarts.bar.benchmark(3)` 结合，让前三名条形呈现对应的金、银、铜填充色。在每张奖牌卡片上保持 `overflow:visible`，并按行数调整图表高度（大约每行 `2rem` 再加 `4rem`）。

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'css(gap:m)'] }
    { type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.color.primary', 'value.grouped', 'css(padding:l;gap:xs;overflow:visible)'] }
        { type: 'indicator-number', cap: 'Home', value: 820, unit: 'ms', styles: ['layer.ribbon.medal(gold)'] }
            { type: 'label', cap: '1st · Fastest', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
        { type: 'indicator-number', cap: 'Product', value: 960, unit: 'ms', styles: ['layer.ribbon.medal(silver)'] }
            { type: 'label', cap: '2nd · +140 ms', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
        { type: 'indicator-number', cap: 'Search', value: 1140, unit: 'ms', styles: ['layer.ribbon.medal(bronze)'] }
            { type: 'label', cap: '3rd · +320 ms', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'chart-bar', variant: 'standard', cap: 'Full benchmark', style: { width: '100%', height: '16rem' }, styles: ['echarts.bar.benchmark(3)'] }
        | ["Page","Load time"]
        | ["Checkout",1380]
        | ["Cart",1260]
        | ["Search",1140]
        | ["Product",960]
        | ["Home",820]
        { type: 'label', cap: 'Load time in ms, smaller is better', slot: 'layer', styles: ['cap.sub(0.85)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
```
````

## 整体占比

<a id="share-of-a-whole"></a>

<!-- reply-demo:ring -->

展示一个有意义整体中的若干份额，并在图表旁标注精确百分比。

````text
```text jamll-content
{ type: 'chart-pie', variant: 'standard', cap: 'Traffic share', style: { width: '100%', height: '16rem' }, styles: ['echarts.tooltip(trigger:item)', 'echarts.pie.ring', 'echarts.pie.position(innerR:45%;outerR:70%;cX:35%)'] }
    | ["Source","Share"]
    | ["Search",46]
    | ["Direct",31]
    | ["Referral",23]
    { type: 'container', slot: 'layer', styles: ['layout.flex(direction:column)', 'css(gap:xs;position:absolute;right:15%;top:50%;transform:translateY(-50%))'], childStyles: ['indicator.inline', 'value.color.primary', 'css(width:9rem)'] }
        { type: 'indicator-percent', icon: '●', cap: 'Search', value: 0.46, styles: ['indicator.icon.text(color:ac0)'] }
        { type: 'indicator-percent', icon: '●', cap: 'Direct', value: 0.31, styles: ['indicator.icon.text(color:ac1)'] }
        { type: 'indicator-percent', icon: '●', cap: 'Referral', value: 0.23, styles: ['indicator.icon.text(color:ac2)'] }
    { type: 'label', cap: 'Search brings almost half of all visits', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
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

允许用户在当前视图内将已提供的任务标记为完成。

````text
```text jamll-content
{ type: 'list-todo', cap: 'Launch checklist', styles: ['options.disc'] }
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

将相关指标、趋势图与记录明细组合到同一个紧凑视图中。

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['props(minHeight:8rem;padding:0.75rem)'] }
    { type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284, styles: ['indicator.trailingIcon', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.color.primary', 'value.grouped'] }
        { type: 'label', cap: 'Four weeks to date', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['indicator.trailingIcon', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'color.stateMap(good:success;watch:warn;late:error)', 'value.color.primary'] }
        { type: 'label', cap: 'Target 90%', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'chart-line', variant: 'standard', cap: 'Orders by week', style: { width: '100%', height: '14rem' }, styles: ['echarts.line.gradientBg'] }
        | ["Week","Orders"]
        | ["W1",280]
        | ["W2",312]
        | ["W3",305]
        | ["W4",387]
        { type: 'label', cap: 'W1–W4: up from 280 to 387', slot: 'layer', styles: ['cap.sub(0.5)', 'cap.text(align:center;whitespace:normal)'], style: { order: -1 } }
    { type: 'table', variant: 'standard', cap: 'Regions', styles: ['table.stretchrow'], dataDef: [{ key: 'region', cap: 'Region' }, { key: 'orders', cap: 'Orders', type: 'indicator-number', styles: ['indicator.capslot.hide'] }] }
        | ["North",482]
        | ["South",256]
```
````
