# chart

[English](chart.md)

**类：** `CashewChart` · **类型：** `"chart"` · **继承自：** `AbstractOptionElement`

由 ECharts 驱动的图表元素。复合 `type` 的第二部分既可解析为原生 ECharts 系列类型（`"chart-bar"`、`"chart-line"`、`"chart-pie"`、`"chart-radar"`、`"chart-scatter"`、`"chart-custom"` 等），也可解析为 `jaml.chartRegistry` 中[已注册的自定义图表](#registered-custom-charts)（内置：`"chart-bubble"`、`"chart-duvalTriangle"`）。

---

## 运行时前提

<a id="runtime-prerequisite"></a>

在挂载图表元素之前，必须先加载 ECharts 浏览器库。图表会从其所在的浏览上下文读取 `globalThis.echarts`；仅在父窗口加载的库不会自动提供给 iframe 的运行时。不透明（opaque）或沙箱宿主必须在其现有脚本策略下于该 frame 内提供该库。图表数据或配置项不会自动安装该库，也不会授予网络访问权限。请为元素提供非零尺寸，并在挂载后确认图表实例已成功初始化。

## 尺寸与缩放

<a id="sizing-and-resize"></a>

请为图表提供非零高度和可用的包含宽度。`width: '100%'` 填充的是其所在布局容器，而非整个页面。全宽仪表盘根节点应显式指定宽度；若需要紧凑型构件按内容自适应，则保持内容尺寸。画布缩放不会决定父级的布局策略。

当前开发运行时会在初次就绪后、收到框架 `resize` 通知时，以及绘图容器的 content-box 尺寸发生变化时自动调整图表大小。这包括纯 CSS 驱动的父级尺寸变化、标题换行以及隐藏内容显示。尺寸观察归属图表样式所有，并随其一同清理；普通图表定义无需额外的观察器、重复调用 resize 或延迟修复。仅支持显式布局通知的旧版运行时需要由其布局所有者发布这些通知；参见[尺寸变化观察与布局通知](JAM-UI.zh.md#resize-observation-and-layout-notification)。

设置 `redrawOnResize: true` 后，还会在收到显式 resize 通知或观察到尺寸变化时重新构建图表配置项。它并不用于开启尺寸观察：即使不设置该项，自动画布缩放也已生效。初始稳定回调只会执行 resize；尺寸未发生变化的被动通知不会触发重绘。已分离、已销毁或零尺寸的图表会被跳过，待可见尺寸恢复变化后会通过现有生命周期继续调整大小。排查布局问题时，请对比包含布局、图表宿主、绘图容器与画布的尺寸，而不要靠添加偏移量或修改图表数据来掩盖问题。

## 自动网格与图例布局

<a id="automatic-grid-and-legend-layout"></a>

自动网格默认值遵循已补全的系列坐标系（包括混合图表），并不局限于柱状图或折线图。显式声明的非笛卡尔覆盖不会获得自动网格。自动网格不会创建坐标轴；若所选图表样式未提供所需坐标轴，请自行补充。在自定义图例间距前，请先参见[网格默认值、禁用方式与布局限制](../Styles/echarts.zh.md#echartsgrid)。

除非显式覆盖，Jam-UI 的自动笛卡尔网格默认值会向每个笛卡尔图表的 `grid` 配置项注入 `containLabel: true`（以及默认百分比边距）。该默认的 `containLabel: true` 仅计入刻度标签，不预留坐标轴标题空间。添加坐标轴 `name` 时，请使用 `echarts.grid` 在标题所在一侧预留空间。对于常见的左/下坐标轴，末端位置的 Y 轴名称需要顶部空间，末端位置的 X 轴名称需要右侧空间。其他位置及居中名称需要对应的边距，必要时还需设置合适的 `nameGap`。参见[具名坐标轴布局](../Styles/echarts.zh.md#named-axis-with-location)。示例中的边距仅为起始参考值，请结合实际标题、字体和图表尺寸进行核对。

由于 ECharts 6+ 在 `containLabel: true` 启用时仍保留旧版标签容纳计算并忽略 `grid.outerBounds`，在 Jam-UI 笛卡尔图表上若通过原始 `Styles.eopts` 启用 `outerBounds`，必须显式设置 `containLabel: false`（或应用 `'echarts.grid(containLabel:false)'`）：

```javascript
Styles.eopts({
    grid: {
        containLabel: false,
        outerBoundsMode: 'auto',
        outerBounds: { left: '6%', right: '30%', top: '8%', bottom: '8%' }
    }
});
```

对于没有网格或雷达定位所有者的图表，当垂直偏移均未设置或为 `auto` 时，`echarts.legend` 会将单个可见的水平图例放置在距顶部 `0.5rem` 的内边距位置。显式偏移、水平对齐、响应式媒体配置以及多图例场景会保留各自原有的定位。雷达图和启用中的网格策略仍保留定位控制权。如需显式定位，请使用 `echarts.legend.position`；无需仅为移动非笛卡尔图例而引入笛卡尔网格。

## 默认柱体填充

<a id="default-bar-fill"></a>

`chart-bar` 会将主题的组件叠加渐变应用到每个默认调色板填充上。显式指定的系列或数据项 `itemStyle.color`（包括预设提供的颜色）会保留所编写的填充色。当无法解析调色板颜色或叠加颜色时，柱体将保留原始填充色。

## 柱体圆角

<a id="bar-corners"></a>

`chart-bar` 使用主题的 `sys.border.radius.xs` 为暴露在外的柱体末端添加圆角。当柱体末端紧贴可见基线或可见堆叠相邻柱体时保持直角，因此堆叠柱仅在其外侧末端显示圆角，而悬浮于不可见偏移柱之上的柱段则两端均为圆角。在标准坐标轴配置下，只要类目轴轴线或数值轴网格线可见，基线即视为可见；同时隐藏两者会使每个非堆叠柱体的两端都变为圆角。该机制属于可见性启发式判断，并非几何接触检测：偏移坐标轴、不含零点的网格线及坐标轴裁剪不会被额外解析。通过图例隐藏外侧堆叠系列也不会重新计算新暴露出的末端。系列级别的 `itemStyle.borderRadius` 优先级更高，例如 `echarts.bar.itemStyle.border([4, 4, 0, 0])`。其他类型图表中的柱状系列保留自身样式。堆叠柱或负值柱会携带逐项数据对象，因此格式化器与图表事件应读取 `params.value` 和 `params.name`；在这些系列中 `params.data` 是数据项对象。当多个系列共享数据集且布局无法安全重映射时（例如 K 线图与柱状图并存、时间轴上的多系列或按行排列的系列），圆角将保持在正值端，堆叠保持直角。逐项圆角推断支持首行为表头的按列数据集。显式设置 `sourceHeader: false` 会保留数据集及其 `encode` 映射，不执行按正负号或堆叠关系的圆角推断；`sourceHeader: true` 则显式指明存在表头行。

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "chart-bar",
    "cap": "Monthly Sales",
    "styles": ["css(height:15rem;width:20rem)"],
    "data": [
        ["Month", "Sales"],
        ["Jan", 120],
        ["Feb", 200],
        ["Mar", 150],
        ["Apr", 280]
    ]
}
```

---

## 参数

<a id="params"></a>

继承自 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的全部参数。

| 参数             | 类型                                                          | 说明                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`           | `any[][] \| Dictionary[]`                                     | 图表数据。支持两种格式：用于多系列的**数据集**（二维数组，首行为表头）；用于单系列或独立系列的**系列对象**（`{name, data: [...]}`）                                                                        |
| `option`         | `Dictionary`                                                  | 完整的 ECharts 配置项对象。面向从原生 ECharts 迁移的新用户——会将对象封装进图表配置（非系列键 → `option`，`series` 键 → 系列配置），并将 `data = []` 置空以触发重绘                                         |
| `chartOption`    | `Dictionary`                                                  | 只读——解析后的 ECharts 配置项对象，通过样式或 `option` 参数生成                                                                                                                                            |
| `colorSet`       | `ColorType[]`                                                 | 图表系列的调色板。默认基于强调色自动生成                                                                                                                                                                   |
| `tuner`          | `ColorTuner \| (color: chroma.Color) => chroma.Color \| null` | 在绘制图表配置项之前，对原始 `colorSet` 中的每个颜色进行不可变调谐。内置预设：`none`、`dopamine`、`neon`、`pastel`、`jewel`、`morandi`                                                                     |
| `redrawOnResize` | `boolean`                                                     | 为 `true` 时，在收到显式框架 resize 通知或观察到绘图容器尺寸变化后额外重绘；未变化的被动通知会被跳过。不用于开启尺寸观察。默认 `false`；参见[尺寸与缩放](#sizing-and-resize)                               |
| `prepare`        | `(ctx: ChartDrawContext) => any`                              | 同步或异步绘制钩子，在每次绘制中填充 `chartOption.color` 之后、执行 `renderItem` 和 `Styles.efuncs` 之前运行一次。接收 `{ el, option, data, width, height }`，其返回值将作为 `ctx.state` 传入 `renderItem` |
| `renderItem`     | `(params: any, api: any, ctx: ChartDrawContext) => any`       | 官方 ECharts 自定义系列渲染函数，会自动附加到未显式指定 `renderItem` 的 `type: 'custom'` 系列上。接收 `(params, api, ctx)`，其中 `ctx` 包含 `{ el, option, data, width, height, state }`                   |

**可用的图表类型（复合 `type` 的第二部分）：** bar、line、pie、scatter、radar、gauge、funnel、k (candlestick)、heatmap、treemap、tree、wordCloud、parallel、sankey、boxplot、graph、lines、themeRiver、map、map3d、custom——以及注册在 `jaml.chartRegistry` 中的任意自定义图表（内置：`bubble`、`duvalTriangle`；参见[已注册的自定义图表](#registered-custom-charts)）。对于原生 ECharts 类型，第二部分会直接作为 ECharts 的 `series.type`。

当 `cap` 与 `icon` 插槽均为空时，图表会自动切换为无标题栏布局，使图表主体填满宿主区域。添加或移除任一插槽都会同步更新布局。

在 JSON/JAML 中可使用预设名称：

```json jaml-playground
{
    "type": "chart-pie",
    "tuner": "pastel",
    "styles": ["css(height:15rem;width:22rem)"],
    "data": [
        ["Item", "Share"],
        ["A", 40],
        ["B", 60]
    ]
}
```

在 JavaScript 中可传入回调函数。回调会接收原始的每个 `chroma.Color`，其返回值构成新的 `ColorSet`，不会修改输入集合。参见[色彩调谐](../color.zh.md#color-tuning)。

---

## 数据格式

<a id="data-formats"></a>

### 数据集格式（多系列推荐）

<a id="dataset-format-recommended-for-multi-series"></a>

首行为列标题，后续各行为数据记录。当所有行均为数组时支持该格式：

```json jaml-playground
{
    "type": "chart-line",
    "cap": "Revenue vs Cost",
    "styles": ["css(height:15rem;width:20rem)"],
    "data": [
        ["Month", "Revenue", "Cost"],
        ["Jan", 12000, 8000],
        ["Feb", 15000, 9500],
        ["Mar", 18000, 11000],
        ["Apr", 22000, 13000]
    ]
}
```

### 系列对象格式

<a id="series-object-format"></a>

数组中的每个对象都会成为一个独立的 ECharts 系列。`name` 字段作为系列名称，其余字段（如 `data`、`type` 等）会透传给 ECharts：

```json jaml-playground
{
    "type": "chart-line",
    "cap": "Trend",
    "styles": ["css(height:15rem;width:20rem)"],
    "data": [
        { "name": "Revenue", "type": "line", "data": [120, 200, 150, 280] },
        { "name": "Cost", "type": "bar", "data": [80, 95, 110, 130] }
    ]
}
```

---

## ECharts 样式配置

<a id="echarts-styling"></a>

图表样式通过 `styles` 数组配置，而不是通过 `config` 参数。样式插件负责构建最终的 ECharts 配置项对象。有预置样式（如 `echarts.axis`、`echarts.legend` 等）时应优先使用，其余配置则结合 `eopts` + `eseries` 完成。

### 基础组件

<a id="basic-components"></a>

```json jaml-playground
{
    "type": "chart-bar",
    "cap": "Styled Bar",
    "styles": ["css(height:15rem;width:20rem)", "echarts.legend", "echarts.grid(top:3rem;right:4rem;containLabel:true)", "echarts.axis.x(name:Month;nameLocation:end)", "echarts.axis.y(name:Sales;nameLocation:end)", "echarts.bar.itemStyle.border(radius:[4,4,0,0])"],
    "data": [
        ["Month", "Sales"],
        ["Jan", 120],
        ["Feb", 200],
        ["Mar", 150]
    ]
}
```

### 方式 1：`eopts` + `eseries`（分离配置项与系列配置）

<a id="method-1-eopts--eseries-separate-option-and-series-config"></a>

使用 `eopts` 配置非系列 ECharts 选项（tooltip、grid、坐标轴），使用 `eseries` 配置系列级选项。**数据保持分离**——每个数据对象的 `name` 会关联到对应的系列配置键：

```javascript jaml-playground
export default {
    type: 'chart-bar',
    cap: 'Sales',
    styles: [
        'css(height:15rem;width:22rem)',
        // Non-series options: axes, grid, tooltip
        Styles.eopts({
            tooltip: { trigger: 'axis' },
            grid: { top: '3rem', left: '3rem', containLabel: true },
            yAxis: { name: 'Revenue (USD)', nameLocation: 'end' }
        }),
        // Series config: each key matches a data object's `name`
        Styles.eseries({
            Revenue: {
                type: 'bar',
                barMaxWidth: 32,
                itemStyle: { borderRadius: [6, 6, 0, 0] }
            },
            Cost: { type: 'line', smooth: true }
        })
    ],
    // Data stays independent — change freely without touching styles
    data: [
        { name: 'Revenue', data: [120, 200, 150, 280] },
        { name: 'Cost', data: [80, 95, 110, 130] }
    ]
};
```

**工作原理：** `eseries({Revenue: {...}, Cost: {...}})` 注册了具名系列模板。`data` 中每个具有匹配 `name` 的对象都会合并对应的配置。`Revenue` 数据对象会渲染为带圆角的柱状系列，`Cost` 则渲染为平滑折线系列。

### 具名系列数据格式

<a id="named-series-data-format"></a>

使用带具名键的 `eseries` 时，请采用系列对象数据格式：

```javascript
data: [
    { name: 'Revenue', data: [120, 200, 150] }, // merges with eseries.Revenue
    { name: 'Cost', data: [80, 95, 110] } // merges with eseries.Cost
];
```

每个对象的 `name` 必须与 `eseries` 中的键名匹配。对象内部的 `data` 数组即实际的 ECharts 系列数据。

### 实际示例：甘特图

<a id="real-example-gantt-chart"></a>

通过 `eseries` 定义两个堆叠系列（`offset` 用于不可见占位，`Task` 用于可见任务条），再配合 `eopts` 配置坐标轴：

```javascript jaml-playground
export default {
    type: 'chart-bar',
    cap: 'Project Schedule',
    styles: [
        'css(height:24rem;width:44rem)',
        Styles.eopts({
            grid: { left: '14%', right: '5%', top: '8%', bottom: '8%' },
            xAxis: {
                type: 'value',
                name: 'Day',
                nameLocation: 'end',
                max: 30,
                splitLine: { lineStyle: { type: 'dashed' } }
            },
            yAxis: {
                type: 'category',
                inverse: true,
                data: ['Planning', 'Design', 'Development', 'Testing', 'Deployment']
            }
        }),
        Styles.eseries({
            // Invisible spacer — shifts each bar to its start position
            offset: {
                stack: 'gantt',
                silent: true,
                itemStyle: { color: 'transparent', borderColor: 'transparent' }
            },
            // Actual task bar — renders the duration
            Task: {
                stack: 'gantt',
                barMaxWidth: 28,
                label: {
                    show: true,
                    position: 'insideLeft',
                    formatter: function (p) {
                        return p.value + 'd';
                    }
                }
            }
        })
    ],
    data: [
        { name: 'offset', data: [0, 3, 7, 18, 25] },
        { name: 'Task', data: [3, 4, 11, 7, 5] }
    ]
};
```

### 完整 ECharts 配置项（从原生 ECharts 迁移）

<a id="complete-echarts-option-migration-from-raw-echarts"></a>

对于已有的完整 ECharts 配置项对象，请使用 `option` 参数并在每个系列中注明 `type`。混合系列场景下直接使用纯 `"chart"` 最为清晰；在完整配置项中，子类型不会覆盖显式指定的 `series[].type`。非系列键会成为图表配置，`series` 提供系列配置，同时 `data` 会被清空以便这些显式系列正常渲染：

```javascript jaml-playground
export default {
    type: 'chart',
    cap: 'Custom Chart',
    styles: ['css(height:15rem;width:22rem)'],
    option: {
        // Put everything here — exactly like a raw ECharts option
        tooltip: { trigger: 'axis' },
        grid: { top: '10%', bottom: '10%' },
        xAxis: { type: 'category', data: ['Jan', 'Feb', 'Mar'] },
        yAxis: { type: 'value' },
        series: [{ name: 'Sales', type: 'line', data: [120, 200, 150] }]
    }
};
```

> **注意：** **不推荐**直接使用 `eopts` 传入完整的 ECharts 配置项。如果必须这样做，请同时设置 `data: []`——否则图表不会触发重绘。`option` 参数会自动处理这一点，是规范的迁移方式。

### 通过 `efuncs` 进行编程式操作

<a id="programmatic-manipulation-via-efuncs"></a>

在调用 `setOption()` 之前运行回调函数，以编程方式修改图表配置项：

```javascript
Styles.efuncs((chart, args) => {
    chart.chartOption.series[0].markLine = {
        data: [{ type: 'average', name: 'Avg' }]
    };
});
```

在 Jam-UI 2.0.0-beta.1 中，主题级的 `Styles.efuncs` 配方可能会在新挂载的图表上运行，但在将主题切换到已有图表时被跳过。请使用[主题配方检查](../Theme/authoring.zh.md#verify-native-recipes)同时验证两种进入路径以及切出该主题时的表现。

---

## 自定义系列（`prepare` 与 `renderItem`）

<a id="custom-series-prepare-and-renderitem"></a>

对于自定义 ECharts 图形，可直接在 `chart-custom` 元素上提供 `prepare` 和/或 `renderItem`，而无需在 `Styles.efuncs` 中手动改写 `chartOption.series`：

```typescript signature
interface ChartDrawContext {
    el: CashewChart;
    option: Dictionary; // current chartOption (already has theme colorSet and dataset)
    data: any[]; // raw chart data
    width: number; // plot content-box width in px
    height: number; // plot content-box height in px
    state?: any; // return value from prepare(ctx), if provided
}
```

-   **绘制顺序：** `buildSeries` → 主题 `colorSet` → `prepare(ctx)` → 附加 `renderItem(params, api, ctx)` → 用户 `Styles.efuncs` → 末位绘制任务（`echarts.border.custom`） → 令牌/长度编译（cooking） → `setOption` → `draw` 事件（`echarts.shadow.layered`、`automaticGrid`）。
-   **数据集映射：** 在带有 `renderItem` 的 `chart-custom` 上，二维数据集数组会生成单个绑定至 `dataset[0]` 的自定义系列，而不是为每个数值列各生成一个系列。系列对象数组仍会为每个对象生成一个自定义系列。
-   **非笛卡尔布局：** 设置 `Styles.eopts({ series: { coordinateSystem: 'none' } })` 使 ECharts 和 `automaticGrid` 跳过笛卡尔坐标轴与网格留白；若几何形状依赖绘图尺寸，请同时设置 `redrawOnResize: true`。
-   **主题兼容性：** 为主填充图形设置 `name: 'shadow-target'`，以便 `variant: 'standard'` 主题（`echarts.border.custom`、`echarts.shadow.layered`）能够自动为自定义图形添加描边与阴影。

---

## 已注册的自定义图表

<a id="registered-custom-charts"></a>

可复用的自定义系列图表保存在 `jaml.chartRegistry` 中，可通过 `type: 'chart-<name>'`、带参数的 `type: 'chart-<name>(args)'` 或 `jaml.chart.<name>(...)` 使用。自定义图表类型的注册方式详见 [`jaml.registerChart()`](../JAML/component.zh.md#jamlregisterchart--custom-charts)。

### 内置：`chart-bubble`

<a id="built-in-chart-bubble"></a>

按比例紧密排布的圆形气泡图，带有居中且自动对比度适配的数值标签（附带 `name: 'shadow-target'` 以支持主题描边/阴影）、默认启用 `redrawOnResize: true`，并配备限制在区域内的悬停提示框。

| 选项         | 类型               | 默认值      | 说明                                                          |
| ------------ | ------------------ | ----------- | ------------------------------------------------------------- |
| `scale`      | `number`           | `1`         | 气泡簇整体缩放倍率（别名：`bubbleScale`；也支持简写数值参数） |
| `minRadius`  | `number \| string` | `'1.35rem'` | 最小气泡半径（CSS 长度或 px）                                 |
| `gap`        | `number \| string` | `'0.25rem'` | 相邻气泡之间的间距（CSS 长度或 px）                           |
| `angle`      | `number`           | `155`       | 从第一个气泡指向第二个气泡的角度（单位：度）                  |
| `valueIndex` | `number`           | 最后一列    | 二维数据集中的数值列索引                                      |
| `labelIndex` | `number`           | `0`         | 用于提示框的类目标签列索引                                    |
| `suffix`     | `string`           | `'%'`       | 追加在气泡和提示框数值后的文本后缀                            |
| `fontSize`   | `number \| string` | `'1rem'`    | 居中标签的字号                                                |
| `tooltip`    | `boolean`          | `true`      | 是否显示悬停提示框                                            |

**数据格式：** 两列数据集（`[['Category', 'Share'], ['Delivered', 48], ...]`）、多列数据集（默认使用最后一列，或通过 `valueIndex` 指定），或对象数组（`[{ name: 'Delivered', value: 48 }, ...]`）。

```json jaml-playground
{
    "type": "chart-bubble(bubbleScale:0.85)",
    "cap": "Email Delivery",
    "variant": "standard",
    "styles": ["css(height:18rem;width:22rem)"],
    "data": [
        ["Category", "Share"],
        ["Delivered", 48],
        ["Opened", 32],
        ["Undeliverable", 20]
    ]
}
```

### 内置：`chart-duvalTriangle`

<a id="built-in-chart-duvaltriangle"></a>

符合 IEC 60599 标准的 **Duval Triangle 1** 诊断图，用于矿物油电力变压器的油中溶解气体分析（DGA）。在七个标准故障分区中绘制甲烷（`%CH4`，左侧轴向上至顶点）、乙烯（`%C2H4`，右侧轴向下至右下角）与乙炔（`%C2H2`，底边轴向左至左下角）的相对百分比。原始 ppm 输入会自动归一化为 100%。

| 选项             | 类型                                 | 默认值                                   | 说明                                                                         |
| ---------------- | ------------------------------------ | ---------------------------------------- | ---------------------------------------------------------------------------- |
| `showZoneLabels` | `boolean`                            | `true`                                   | 显示内部故障分区标签（`D1`、`D2`、`DT`、`T3`；宽幅绘图下也会显示 `T1`/`T2`） |
| `showTicks`      | `boolean`                            | `true`                                   | 显示 `20`、`40`、`60`、`80` 坐标轴刻度标签                                   |
| `showArrows`     | `boolean`                            | `true`                                   | 沿三条边显示坐标轴方向箭头                                                   |
| `markerShape`    | `'rect' \| 'circle'`                 | `'rect'`                                 | 样本标记形状                                                                 |
| `markerSize`     | `number \| string`                   | `'0.5rem'`                               | 样本标记尺寸（CSS 长度或 px）                                                |
| `markerColor`    | `string`                             | 主题 `--jam-color-error-default`         | 单样本标记填充色（多样本图表使用调色板）                                     |
| `zoneColors`     | `Partial<Record<DuvalZone, string>>` | 图表 `colorSet`（遵循 `tuner` 与配色板） | 覆盖各个分区的填充色（`PD`、`T1`、`T2`、`T3`、`DT`、`D1`、`D2`）             |

**IEC 60599 故障分区（默认填充按 `D1`、`D2`、`DT`、`T3`、`T2`、`T1`、`PD` 顺序取自图表当前生效的 `colorSet` / `tuner`，以确保相邻分区易于区分；可通过 `zoneColors` 逐区覆盖）：**

| 分区 | 故障含义                  |
| ---- | ------------------------- |
| `PD` | 局部放电                  |
| `T1` | 低温过热故障 `< 300 °C`   |
| `T2` | 中温过热故障 `300–700 °C` |
| `T3` | 高温过热故障 `> 700 °C`   |
| `DT` | 热电混合故障              |
| `D1` | 低能放电                  |
| `D2` | 高能放电                  |

**数据格式：**

-   4 列具名数据集：`[["Sample", "CH4", "C2H4", "C2H2"], ["TX-204", 12, 37, 51]]`
-   3 列数据集：`[["CH4", "C2H4", "C2H2"], [120, 370, 510]]`（原始 ppm 自动归一化）
-   对象数组：`[{ name: "TX-204", value: [12, 37, 51] }]` 或 `[{ name: "TX-204", ch4: 12, c2h4: 37, c2h2: 51, color: "hsl(0 84% 54%)" }]`
-   省略 `data`（默认 `[]`）：渲染空白的诊断三角形底图。

你也可以通过 `jam.classifyDuvalZone(ch4, c2h4, c2h2)` 以编程方式对任意气体三元组进行分类，返回值为 `'PD' | 'T1' | 'T2' | 'T3' | 'DT' | 'D1' | 'D2' | null`。

```json jaml-playground
{
    "type": "chart-duvalTriangle(markerShape:circle;markerSize:0.625rem)",
    "cap": "Transformer DGA (Duval Triangle 1)",
    "variant": "standard",
    "styles": ["css(height:20rem;width:24rem)"],
    "data": [
        ["Sample", "CH4", "C2H4", "C2H2"],
        ["TX-204 (D2)", 12, 37, 51],
        ["TX-108 (DT)", 50, 40, 10],
        ["TX-305 (T3)", 18, 74, 8]
    ]
}
```

---

## 事件钩子

<a id="event-hooks"></a>

| 钩子               | 签名               | 说明                               |
| ------------------ | ------------------ | ---------------------------------- |
| `onchartclick`     | `(params) => void` | ECharts `click` 事件               |
| `onchartdblclick`  | `(params) => void` | ECharts `dblclick` 事件            |
| `onchartmouseover` | `(params) => void` | ECharts `mouseover` 事件           |
| `onchartmouseout`  | `(params) => void` | ECharts `mouseout` 事件            |
| `onchartgeoroam`   | `(params) => void` | ECharts `georoam` 事件（地图图表） |

每个钩子还会在元素上触发对应的事件：`chartclick`、`chartdblclick`、`chartmouseover`、`chartmouseout`、`chartgeoroam`。

---

## 实例属性与方法

<a id="instance-properties-and-methods"></a>

| 成员                                 | 说明                                                                                               |
| ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `chart.chart`                        | 访问原生 ECharts 实例                                                                              |
| `chart.redraw()`                     | 重新渲染图表（防抖间隔 50ms）                                                                      |
| `chart.reinit()`                     | 销毁并重新初始化 ECharts 实例                                                                      |
| `chart.chartReady`                   | 首次绘制完成后兑现的 `Promise<void>`                                                               |
| `chart.addDrawTask(callback)`        | 注册一个带标识的 `EChartsFunctionCallback`，在 `setOption()` 前执行。通常由 `Styles.efuncs` 提供。 |
| `chart.removeDrawTask(callbackOrId)` | 按回调函数或插件 ID 移除已注册的绘制任务。                                                         |

---

## 静态配置

<a id="static-setup"></a>

```javascript
// The ECharts library must be loaded globally before using charts
// e.g. <script src="echarts.min.js"></script>

// Charts use the adaptive built-in theme by default. Optional: merge custom overrides.
CashewChart.themeBuilder = (el) => jam.buildEchartsTheme(el, myThemeOverrides);

// Debounce interval (default 50ms)
CashewChart.debounce = 100;
```

---

## 示例

<a id="examples"></a>

### 为回复选择合适的图表

<a id="choose-a-chart-for-a-reply"></a>

每种图表类型默认均已应用各自的 `basic` 样式，因此以下示例仅列出额外添加的项。设置 `variant: 'standard'` 可让图表继承当前主题的 `chart-standard` 配方（如分层阴影、轮廓描边或倒角柱体）。在 `slot: 'layer'` 中放置一个标签子元素可用于给出简短的数据结论或阅读说明（例如“数值越小越好”）。在说明标签上设置 `style: { order: -1 }` 可将其置于图表标题和绘图区域上方。

让说明标签的水平对齐方式与图表原生的 `cap` 保持一致：标题居中时，说明标签也应居中；标题左对齐时，使标题行与说明标签共用同一左侧边缘。将文本对齐应用在说明标签自身上，以便换行后的文本保持一致对齐。

-   **居中标题。** 保持说明标签居中，并在其上应用 `cap.text(align:center;whitespace:normal)`。
-   **左对齐标题。** 在说明标签的 `style` 中通过 `alignSelf: 'flex-start'` 将其置于起始位置，并应用 `cap.text(align:left;whitespace:normal)`。若要让图表标题本身左对齐，请在图表样式中同时添加 `labelslot.css(alignSelf:flex-start)` 与 `cap.text(align:left;whitespace:normal)`。

对比多个系列随时间的变化趋势：

<!-- generated-reply-demo:trend:start -->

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

<!-- generated-reply-demo:trend:end -->

展示单个系列及其面积填充：

<!-- generated-reply-demo:singleTrend:start -->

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

<!-- generated-reply-demo:singleTrend:end -->

按类目并排对比 2–3 个非累加系列：

<!-- generated-reply-demo:grouped:start -->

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

<!-- generated-reply-demo:grouped:end -->

展示总量的构成占比。每组堆叠仅在外侧末端呈现圆角：

<!-- generated-reply-demo:stacked:start -->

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

<!-- generated-reply-demo:stacked:end -->

突出显示最高值：

<!-- generated-reply-demo:leader:start -->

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

<!-- generated-reply-demo:leader:end -->

对比“越小越好”的基准数据。使用 `echarts.bar.benchmark` 可通过一条样式字符串应用水平基准布局（隐藏坐标轴线、刻度、网格线和 X 轴标签，以 `interval: 0` 强制显示所有 Y 轴类目标签，设置 `maxWidth: 16`、`categoryGap: '50%'`、右侧网格留白及右侧数值标签），并随行数缩放图表高度（每个类目约 `2rem`，另加 `4rem` 供标题与边距使用）。将最慢的一项排在最前面，使表现最佳者位于顶部，并在说明行中注明这一点：

<!-- generated-reply-demo:ranked:start -->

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

<!-- generated-reply-demo:ranked:end -->

在完整水平基准图上方以体育领奖台样式突出前三名：通过 [`layer.ribbon.medal`](../Styles/layers/ribbon.zh.md#entry-layer-ribbon-medal) 为三个领奖台磁贴附着倾斜的金、银、铜奖牌（`overflow:visible` 可避免倾斜的奖牌币面与燕尾丝带被裁剪），并传入 `echarts.bar.benchmark(3)` 使前三根水平柱条带有对应的金、银、铜配色：

<!-- generated-reply-demo:podium:start -->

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

<!-- generated-reply-demo:podium:end -->

展示整体中的各项占比。饼图没有数值轴，因此将数值放在图形旁侧：在 `layer` 插槽中放置一组行内指标，每个圆点分别使用对应扇区的调色板条目着色（`ac0`、`ac1` 等），用以替代扇区标签：

<!-- generated-reply-demo:ring:start -->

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

<!-- generated-reply-demo:ring:end -->

### 带坐标轴样式的柱状图

<a id="bar-chart-with-axis-styling"></a>

```json jaml-playground
{
    "type": "chart-bar",
    "cap": "Monthly Sales",
    "styles": ["css(height:15rem;width:22rem)", "echarts.legend", "echarts.grid(top:3rem;right:4rem;containLabel:true)", "echarts.axis.x(name:Month;nameLocation:end)", "echarts.axis.y(name:Revenue;nameLocation:end)", "echarts.bar.itemStyle.border(radius:[4,4,0,0])"],
    "data": [
        ["Month", "Sales", "Returns"],
        ["Jan", 120, 15],
        ["Feb", 200, 22],
        ["Mar", 150, 18],
        ["Apr", 280, 30]
    ]
}
```

### 平滑曲线折线图

<a id="line-chart-with-smooth-curves"></a>

```json jaml-playground
{
    "type": "chart-line",
    "cap": "Trend",
    "styles": ["css(height:15rem;width:22rem)", "echarts.line(smooth:true)", "echarts.line.areaStyle", "echarts.line.gradientBg", "echarts.axis.stripy.horizontal"],
    "data": [
        ["Quarter", "Revenue", "Cost"],
        ["Q1", 12000, 8000],
        ["Q2", 15000, 9500],
        ["Q3", 18000, 11000],
        ["Q4", 22000, 13000]
    ]
}
```

### 饼图

<a id="pie-chart"></a>

饼图数据使用数据集格式（首行为名称列与数值列）：

```json jaml-playground
{
    "type": "chart-pie",
    "cap": "Market Share",
    "styles": ["css(height:15rem;width:22rem)", "echarts.legend", "echarts.pie.ring", "echarts.pie.label(show:true)"],
    "data": [
        ["Product", "Share"],
        ["Product A", 40],
        ["Product B", 35],
        ["Product C", 25]
    ]
}
```

### 雷达图

<a id="radar-chart"></a>

```json jaml-playground
{
    "type": "chart-radar",
    "cap": "Skills",
    "styles": ["css(height:18rem;width:22rem)", "echarts.legend", "echarts.legend.position(top:0.5rem;left:center)", "echarts.Radar(shape:circle)"],
    "data": [
        ["Skill", "Team A", "Team B"],
        ["Speed", 87, 80],
        ["Power", 82, 89],
        ["Accuracy", 95, 76],
        ["Defense", 74, 90],
        ["Agility", 88, 80]
    ]
}
```
