# indicator

[English](indicator.md)

**类：** `IcacoIndicator` · **类型：** `"indicator"` · **继承：** `AbstractInputElement`

只读数值展示元素，包含 `icon`、`cap`、`value` 和 `unit` 插槽。常用于 KPI 仪表盘、指标卡片和状态展示。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "indicator",
    "icon": "📊",
    "cap": "Revenue",
    "value": 128450,
    "unit": "USD",
    "formatter": "(v) => `$${v.toLocaleString()}`",
    "styles": ["indicator.bigicon"]
}
```

---

## 参数

<a id="params"></a>

继承自 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的全部参数。

| 参数          | 类型             | 默认值 | 说明                                                                                                                                                                                          |
| ------------- | ---------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`       | `any`            | —      | 要展示的值。                                                                                                                                                                                  |
| `cap`         | `string`         | —      | 标题 / 标签文本。                                                                                                                                                                             |
| `icon`        | `string`         | —      | 图标内容。Emoji 或单个符号可直接使用；字体图标名称（例如 `'rotate-right'`）需要在 `styles` 中搭配对应的 `icon.*` 样式（例如 `'icon.solid'`）——若缺少 `icon.*`，多字符字符串会按字面文本渲染。 |
| `unit`        | `string`         | —      | 显示在数值右侧的单位标签。                                                                                                                                                                    |
| `formatter`   | `(value) => any` | —      | 对值进行展示格式化转换。                                                                                                                                                                      |
| `placeholder` | `string \| null` | `null` | 当值为 `null` 或 `undefined` 时显示的文本。                                                                                                                                                   |

数值的展示格式由元素子类型控制（例如 `"indicator-number"`、`"indicator-percent"`、`"indicator-date"`）。请参阅下方的值类型表。

---

## 值类型

<a id="value-types"></a>

使用复合 JAML `type` 选择展示格式——例如 `"type": "indicator-number"`。

| 简写                   | 等价 `type`  | 默认格式                                            |
| ---------------------- | ------------ | --------------------------------------------------- |
| `"indicator"`          | `'any'`      | 原样显示                                            |
| `"indicator-text"`     | `'text'`     | 作为字符串显示                                      |
| `"indicator-number"`   | `'number'`   | 四舍五入保留 `decimalPos` 位小数                    |
| `"indicator-percent"`  | `'percent'`  | 乘以 100 并追加 `%`                                 |
| `"indicator-date"`     | `'date'`     | 按 `pattern` 格式化（默认 `'yyyy-MM-dd'`）          |
| `"indicator-time"`     | `'time'`     | 按 `pattern` 格式化（默认 `'HH:mm:ss'`）            |
| `"indicator-datetime"` | `'datetime'` | 按 `pattern` 格式化（默认 `'yyyy-MM-dd HH:mm:ss'`） |

---

## 插槽

<a id="slots"></a>

| 插槽            | 说明                          |
| --------------- | ----------------------------- |
| `icon`          | 图标展示（位于 `cap` 左侧）   |
| `cap`           | 标签文本                      |
| `value`（默认） | 数值展示                      |
| `unit`          | 单位标签（位于 `value` 右侧） |

---

## 实例方法

<a id="instance-methods"></a>

继承 `AbstractInputElement` 的全部方法，并新增：

| 方法                         | 说明                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `indicator.usePlaceholder()` | 当值为 `null`/`undefined` 时显示 `placeholder` 文本。由 `setValue` 自动调用。 |

---

## 示例

<a id="examples"></a>

### 回复中的指标

<a id="metrics-in-a-reply"></a>

`valueStates` 根据当前值派生状态；`color.stateMap` 为其赋予语义色，而 `value.color.primary` 将该颜色应用到数值上。

<!-- generated-reply-demo:metrics:start -->

````text
```text jamll-content
{ type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284, styles: ['indicator.bigicon'] }
{ type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;late:error)', 'value.color.primary'] }
{ type: 'indicator-number', icon: '↩️', cap: 'Returns', value: 37, unit: 'this week', valueStates: { good: 'value<20', watch: 'value<50', high: 'value>=50' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;high:error)', 'value.color.primary', 'indicator.unit.color.accent'] }
```
````

<!-- generated-reply-demo:metrics:end -->

### 回复中的指标卡片

<a id="metric-cards-in-a-reply"></a>

`type: 'zestBento'` 将一组指标卡片包裹在全宽的 `layout.autoalign` + `group.bento` 容器中，而 `type: 'zestKpi'` 展开为左对齐的 `indicator-number` 卡片（自带 `indicator.trailingIcon`、`indicator.vertical`、`indicator.lefted`、`value.major()`、`cap.main(0.75)`、`value.grouped`、`padding:l` 与 `overflow:visible`；百分比卡片可使用 `type: 'zestKpi-percent'`，若无需主色高亮数值则设置 `variant: 'neutral'`）。每张卡片通过 `type: 'zestSub'` 在数值下方附加弱化副标题（`slot: 'layer'` + `indicator.sub` + `cap.sub`；若要将说明置于标题与数值之间，可设置 `variant: 'above'`）。

<!-- generated-reply-demo:kpiCards:start -->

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

<!-- generated-reply-demo:kpiCards:end -->

单一重点数据：`type: 'zestHero'`（`indicator.vertical` 配合 `indicator.bigicon`、`value.major()`、`cap.main(0.75)`、`value.color.primary` 与 `value.grouped`）将图标、标题和数值居中垂直堆叠。

<!-- generated-reply-demo:heroStat:start -->

````text
```text jamll-content
{ type: 'zestHero', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres' }
    { type: 'zestSub', cap: 'About 16 full baths' }
```
````

<!-- generated-reply-demo:heroStat:end -->

键值数据条目：`type: 'zestKv'`（`indicator.inline` 默认铺满容器宽度，配对齐的响应式键列、细分隔线与 `value.color.primary`）将各行标题与数值整齐对齐，并在窄容器（`<= 20rem`）中自动纵向堆叠；需要显式限制行宽时可传入 `itemWidth`（如 `itemWidth: '15rem'`）。

<!-- generated-reply-demo:inlineFacts:start -->

````text
```text jamll-content
{ type: 'zestKv' }
    { type: 'indicator-number', icon: '🛣️', cap: 'Distance', value: 12.4, decimalPos: 1, unit: 'km' }
    { type: 'indicator-number', icon: '⏱️', cap: 'Moving time', value: 58, unit: 'min' }
    { type: 'indicator-number', icon: '⛰️', cap: 'Elevation gain', value: 214, unit: 'm' }
```
````

<!-- generated-reply-demo:inlineFacts:end -->

统计卡片将标题、大号中性色数值（`zestKpi` 配合 `variant: 'neutral'`）与带方向性的变化胶囊（`zestDelta`，展开为 `slot: 'layer'`、`indicator.delta`、`valueStates` 与 `color.stateMap(good:success;bad:error)`）垂直堆叠。`zestDelta` 默认采用“越大越优”的 `indicator-percent`（`better: 'down'` 针对“越小越优”指标翻转 `good`/`bad` 阈值，`type: 'zestDelta-number'` 则切换为带单位差值；`indicator.delta` 会自动附加 `icon.arrow`、为正数添加前导 `+`、按 `[arrow] [+value][unit] [cap]` 行内排列，并以统一语义色调着色）。

<!-- generated-reply-demo:statCard:start -->

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Monthly revenue', value: 48200, unit: 'USD' }
        { type: 'zestDelta', cap: 'vs last month', value: 0.12 }
    { type: 'zestKpi', variant: 'neutral', cap: 'Page load', value: 820, unit: 'ms' }
        { type: 'zestDelta-number', better: 'down', cap: 'vs last release', value: -140, unit: 'ms' }
```
````

<!-- generated-reply-demo:statCard:end -->

若需要背景 KPI 迷你趋势图，请直接放入 `type: 'zestSparkline'` 子项（`usage: 'sparkline'` 以及用于柱状图或自定义底图的 `usage: 'backdropChart'` 依然可用；JAMLL 数据行可直接推断 `chart-line` 类型），替代已弃用的 `layer.chart`。

<!-- generated-reply-demo:sparklineCard:start -->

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

<!-- generated-reply-demo:sparklineCard:end -->

用于带有单一推荐项的并排方案或选项对比时，在推荐卡片上使用 `type: 'zestPick'`（可选 `ribbon: 'BEST VALUE'` / `'RECOMMENDED'`，在中性 KPI 卡片上附加 `layer.ribbon.corner`）：

<!-- generated-reply-demo:compareOptions:start -->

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

<!-- generated-reply-demo:compareOptions:end -->

通过 `{ type: 'zestChips', slot: 'layer' }`（带 `showCount: false` 与 `tags.chip` 的 `tags`，在 `jam-indicator` 内自动按辅助行排布）加入的胶囊标签可用于列出数值背后的组成项。

<!-- generated-reply-demo:tagCard:start -->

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

<!-- generated-reply-demo:tagCard:end -->

对于审批或发布门禁结论，`{ type: 'zestVerdict', stamp: 'APPROVED', color: 'success' }`（或 `'error'`）已预留印章避让空间（`min-width:15rem`、`min-height:9.5rem`、`overflow:visible`、`align-content:end`）并自动附加 `layer.ribbon.stamp`。所有 `layer.ribbon.*` 装饰默认不拦截指针事件，并在需要可交互角标操作时支持可选的 `onclick(e, ribbonEl)` 钩子（启用点击与 `Enter`/`Space` 激活，且不向宿主冒泡）。

<!-- generated-reply-demo:verdictCards:start -->

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestVerdict', stamp: 'APPROVED', cap: 'Release v2.0', value: 42, unit: 'checks', color: 'success' }
        { type: 'zestSub', cap: 'Ready to ship' }
    { type: 'zestVerdict', stamp: { content: 'BLOCKED', tilt: '-12deg' }, cap: 'Security audit', value: 2, unit: 'blockers', color: 'error' }
        { type: 'zestSub', cap: 'Needs review' }
```
````

<!-- generated-reply-demo:verdictCards:end -->

### 带百分比格式的 KPI 卡片

<a id="kpi-card-with-percent-formatting"></a>

```json jaml-playground
{
    "type": "indicator-percent",
    "icon": "📈",
    "cap": "Conversion Rate",
    "value": 0.873,
    "formatter": "(v) => `${(v * 100).toFixed(1)}%`",
    "styles": ["indicator.bigicon", "css(padding:1.5rem;background:var(--jam-bg-card);border-radius:0.5rem)"]
}
```

### 带占位符的响应式日期/时间显示

<a id="reactive-datetime-display-with-placeholder"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: { lastUpdated: null },
    components: [
        {
            type: 'indicator-datetime',
            cap: 'Last Updated',
            value: '{{lastUpdated}}',
            pattern: 'yyyy-MM-dd HH:mm',
            placeholder: 'No data yet'
        },
        {
            type: 'button',
            cap: 'Update Now',
            onclick: function () {
                this.model.lastUpdated = new Date().toISOString();
            }
        }
    ]
};
```

### 使用 `valueStates` 实现条件状态着色

<a id="conditional-state-coloring-with-valuestates"></a>

```javascript jaml-playground
export default {
    type: 'indicator',
    cap: 'Score',
    value: '{{score}}',
    valueStates: {
        pass: (value) => value >= 60,
        failed: (value) => value < 60
    },
    descStyles: {
        ':scope[state=pass]': ['color(success)'],
        ':scope[state=failed]': ['color(error)']
    },
    vars: { score: 43 }
};
```

由于 `descStyles` 声明在 indicator 自身上，`:scope[state=...]` 会匹配该 indicator 宿主元素。请勿将 `valueStates` 与 `states` 混用；仅当样式属于祖先元素时，才使用 `indicator[state=pass]` 这类父级选择器。

### 补间动画

<a id="tweening-animation"></a>

```json jaml-playground
{
    "type": "indicator-number",
    "cap": "Active Users",
    "value": 12450,
    "unit": "users",
    "formatter": "(v) => v.toLocaleString()",
    "styles": ["indicator.tweening.dial"]
}
```

---

## 注意事项

<a id="notes"></a>

-   使用 `placeholder` 在尚无值时显示回退文本。
-   `indicator.tweening.dial` 样式可应用里程表式的数字滚动动画。
-   `indicator.bigicon` 样式会放大图标，并将 icon/cap/value 垂直堆叠。

---

### 带实时定时器的本地时钟变体

<a id="local-clock-variants-with-live-interval"></a>

`indicator.clock` 显示浏览器本地时间。以下变体共享同一个当前时间戳；`jam.bindInterval()` 将定时更新绑定到各元素的生命周期。固定时间戳偏移不提供命名时区或夏令时处理。

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['size.fullsize', 'layout.autoalign', 'align(center-center)'],
    components: [
        {
            type: 'indicator-datetime',
            cap: 'Local time',
            styles: ['indicator.clock()'],
            onmount() {
                jam.bindInterval(this, () => (this.value = Date.now()), 1000, true, true);
            }
        },
        {
            type: 'indicator-datetime',
            cap: 'Local time — square',
            styles: ['indicator.clock(square:true;labelall:true;continuous:true)'],
            onmount() {
                jam.bindInterval(this, () => (this.value = Date.now()), 1000, true, true);
            }
        },
        {
            type: 'indicator-datetime',
            cap: 'Local time — digits',
            styles: ['indicator.clock(square:true;continuous:true;digits:true)'],
            onmount() {
                jam.bindInterval(this, () => (this.value = Date.now()), 1000, true, true);
            }
        }
    ]
};
```
