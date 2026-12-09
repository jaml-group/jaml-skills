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

父级的 `childStyles` 为每张卡片提供统一处理：父级使用 `stylize: 'list'` 搭配 `group.bento`，每张卡片设置 `params(stylize:item)`，用 `value.major()` 与 `cap.main(0.75)` 建立视觉层级，并用 `value.grouped` 添加千位分隔符。每张卡片将分隔线与副标题作为带有 `slot: 'layer'` 和 `indicator.sub(above)` 的子项加入，按源码顺序置于标题与数值之间；不带参数的 `indicator.sub` 则会将子项放在数值之后。`indicator.sub` 仅负责行的定位，因此副标题标签还额外添加了 `cap.sub` 以呈现弱化的副标题文本。

<!-- generated-reply-demo:kpiCards:start -->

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

<!-- generated-reply-demo:kpiCards:end -->

单一重点数据：`indicator.vertical` 配合 `indicator.bigicon` 将图标、标题和数值居中垂直堆叠。

<!-- generated-reply-demo:heroStat:start -->

````text
```text jamll-content
{ type: 'indicator-number', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres', styles: ['indicator.vertical', 'indicator.bigicon', 'value.major()', 'cap.main(0.75)', 'value.color.primary', 'value.grouped'] }
    { type: 'label', cap: 'About 16 full baths', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
```
````

<!-- generated-reply-demo:heroStat:end -->

紧凑数据条目：`indicator.inline` 将标题和数值放在同一行；设置统一宽度即可对齐各行数值。

<!-- generated-reply-demo:inlineFacts:start -->

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'css(gap:xs)'], childStyles: ['indicator.inline', 'value.color.primary', 'css(width:18rem)'] }
    { type: 'indicator-number', icon: '🛣️', cap: 'Distance', value: 12.4, decimalPos: 1, unit: 'km' }
    { type: 'indicator-number', icon: '⏱️', cap: 'Moving time', value: 58, unit: 'min' }
    { type: 'indicator-number', icon: '⛰️', cap: 'Elevation gain', value: 214, unit: 'm' }
```
````

<!-- generated-reply-demo:inlineFacts:end -->

统计卡片将标题、大号数值与带方向性的变化胶囊（`indicator.delta`）垂直堆叠：在 `group.bento` 包装容器内使用 `indicator.vertical` 搭配 `indicator.lefted`。在 `slot: 'layer'` 中放入 `indicator-number` 或 `indicator-percent` 子项，并搭配 `indicator.delta`、`valueStates` 与 `color.stateMap(good:success;bad:error)`（`indicator.delta` 会自动附加 `icon.arrow`、为正数添加前导 `+`、按 `[arrow] [+value][unit] [cap]` 行内排列，并以统一语义色调着色）。

<!-- generated-reply-demo:statCard:start -->

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs)'] }
    { type: 'indicator-number', cap: 'Monthly revenue', value: 48200, unit: 'USD' }
        { type: 'indicator-percent', cap: 'vs last month', value: 0.12, slot: 'layer', valueStates: { good: 'value>=0', bad: 'value<0' }, styles: ['indicator.delta', 'color.stateMap(good:success;bad:error)'] }
    { type: 'indicator-number', cap: 'Page load', value: 820, unit: 'ms' }
        { type: 'indicator-number', cap: 'vs last release', value: -140, unit: 'ms', slot: 'layer', valueStates: { good: 'value<=0', bad: 'value>0' }, styles: ['indicator.delta', 'color.stateMap(good:success;bad:error)'] }
```
````

<!-- generated-reply-demo:statCard:end -->

若需要背景 KPI 迷你趋势图，请在 `components` 中（或在 JAMLL 中缩进配合数据行）放入真实的 `chart-line` 子元素并使用 `usage: 'sparkline'`（柱状图或自定义底图可使用 `usage: 'backdropChart'`），替代已弃用的 `layer.chart`。

<!-- generated-reply-demo:sparklineCard:start -->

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

<!-- generated-reply-demo:sparklineCard:end -->

用于带有单一推荐项的并排方案或选项对比时，在推荐卡片上附加 `layer.ribbon.corner(TOP PICK)`（需 `overflow:visible`）：

<!-- generated-reply-demo:compareOptions:start -->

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

<!-- generated-reply-demo:compareOptions:end -->

以同样方式加入的标签可用于列出数值背后的组成项。

<!-- generated-reply-demo:tagCard:start -->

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

<!-- generated-reply-demo:tagCard:end -->

对于审批或发布门禁结论，直接在指标卡片上附加 `layer.ribbon.stamp`（搭配 `color: 'success'` 或 `'error'`）。所有 `layer.ribbon.*` 装饰默认不拦截指针事件，并在需要可交互角标操作时支持可选的 `onclick(e, ribbonEl)` 钩子（启用点击与 `Enter`/`Space` 激活，且不向宿主冒泡）。

<!-- generated-reply-demo:verdictCards:start -->

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs;overflow:visible;min-width:15rem;min-height:9.5rem;align-content:end)'] }
    { type: 'indicator-number', cap: 'Release v2.0', value: 42, unit: 'checks', color: 'success', styles: ['layer.ribbon.stamp(APPROVED)'] }
        { type: 'label', cap: 'Ready to ship', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'indicator-number', cap: 'Security audit', value: 2, unit: 'blockers', color: 'error', styles: ['layer.ribbon.stamp(content:BLOCKED;tilt:-12deg)'] }
        { type: 'label', cap: 'Needs review', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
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
