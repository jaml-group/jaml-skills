# chart

[中文](chart.zh.md)

**Class:** `CashewChart` · **Type:** `"chart"` · **Extends:** `AbstractOptionElement`

An ECharts-powered chart element. The `type` second part resolves either a native ECharts series type (`"chart-bar"`, `"chart-line"`, `"chart-pie"`, `"chart-radar"`, `"chart-scatter"`, `"chart-custom"`, etc.) or a [registered custom chart](#registered-custom-charts) in `jaml.chartRegistry` (built-in: `"chart-bubble"`, `"chart-duvalTriangle"`).

---

## Runtime prerequisite

Load the ECharts browser library before mounting chart elements. The chart reads `globalThis.echarts` from its own browsing context; a library loaded only in a parent window does not supply an iframe's runtime. An opaque or sandboxed host must provide the library inside that frame under its existing script policy. Chart data/options do not install the library or grant network access. Give the element nonzero dimensions and verify an initialized chart instance after mounting.

## Sizing and resize

Give the chart a nonzero height and a usable containing width. `width: '100%'` fills its containing layout, not necessarily the page. Give a full-width dashboard root an explicit width; keep a compact artifact content-sized when that is intended. Canvas resizing does not choose the parent's layout policy.

The current development runtime automatically resizes the chart after initial readiness, on framework `resize` notifications, and when its plotting container changes content-box size. This includes CSS-only parent resizing, caption wrapping and hidden-content reveal. Observation belongs to the chart style and is cleaned up with it; ordinary chart definitions need no additional observer, repeated resize calls or delayed repair. Older runtimes that only support explicit layout notifications require their layout owner to publish those notifications; see [resize observation and layout notification](JAM-UI.md#resize-observation-and-layout-notification).

`redrawOnResize: true` additionally rebuilds chart options after an explicit resize notification or an observed dimension change. It does not enable observation: automatic canvas sizing already works without it. The initial stable callback only resizes; unchanged passive notifications do not redraw. Detached, disposed and zero-sized charts are skipped, and visible size changes resume sizing through the existing lifecycle. When investigating a layout problem, compare the containing layout, chart host, plotting container and canvas rather than adding offsets or changing chart data.

## Automatic grid and legend layout

Automatic grid defaults follow the completed series coordinate systems, including mixed charts; they are not limited to bar/line. Explicit non-Cartesian overrides do not acquire a grid. Automatic grid does not create axes; supply any axes not already provided by the selected chart style. See [grid defaults, opt-out and layout limits](../Styles/echarts.md#echartsgrid) before customizing legend spacing.

Jam-UI's automatic Cartesian grid defaults inject `containLabel: true` (alongside default percentage margins) into every Cartesian chart's `grid` option unless overridden. That default `containLabel: true` accounts for tick labels, not axis-title clearance. When adding an axis `name`, reserve space with `echarts.grid` on the side where the title appears. End-position Y names need top space; end-position X names need right space for the usual left/bottom axes. Other positions and centered names need corresponding margins and, where needed, a suitable `nameGap`. See [named-axis layout](../Styles/echarts.md#named-axis-with-location). Example margins are starting values; check the actual titles, fonts and chart size.

Because ECharts 6+ keeps legacy label-containment sizing and ignores `grid.outerBounds` while `containLabel: true` is active, raw `Styles.eopts` configs that opt into `outerBounds` on a Jam-UI Cartesian chart must explicitly set `containLabel: false` (or apply `'echarts.grid(containLabel:false)'`):

```javascript
Styles.eopts({
    grid: {
        containLabel: false,
        outerBoundsMode: 'auto',
        outerBounds: { left: '6%', right: '30%', top: '8%', bottom: '8%' }
    }
});
```

For charts without a grid or radar placement owner, `echarts.legend` places one visible horizontal legend at a `0.5rem` top inset when both vertical offsets are unset or `auto`. Explicit offsets, horizontal alignment, responsive media and multiple legends retain their own placement. Radar and active grid policies retain ownership. Use `echarts.legend.position` for explicit placement; a Cartesian grid is unnecessary just to move a non-Cartesian legend.

## Default bar fill

`chart-bar` applies the theme's component overlay gradient to each default palette fill. An explicit series or item `itemStyle.color` keeps its authored fill, including colors supplied by a preset. When the palette color or overlay colors cannot be resolved, the bar keeps its original fill.

## Bar corners

`chart-bar` rounds exposed bar ends with the theme's `sys.border.radius.xs`. An end stays square where it rests on a visible baseline or a visible stack neighbour, so a stack rounds its outer end and a segment floating above an invisible offset rounds both ends. For the standard axis configuration, the baseline counts as visible when the category axis line or the value axis gridlines show; hiding both rounds both ends of each unstacked bar. This is a visibility heuristic, not geometric contact detection: offset axes, gridlines missing zero and axis clipping are not resolved. Hiding an outer stack series through the legend does not recalculate the newly exposed end. A series `itemStyle.borderRadius` takes precedence, for example `echarts.bar.itemStyle.border([4, 4, 0, 0])`. Bar series in a chart of another type keep their own styling. Stacked or negative bars carry per-item data, so formatters and chart events should read `params.value` and `params.name`; `params.data` is an item object for those series. Corners stay on the positive end, and stacks stay square, when series share a dataset in a layout that cannot be remapped safely, such as candlestick beside bars, several series on a time axis or row-based series. Per-item corner inference supports header-first column datasets. An explicit `sourceHeader: false` preserves the dataset and its `encode` mappings without sign- or stack-specific corner inference; `sourceHeader: true` explicitly identifies a header row.

## JAML usage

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

## Params

Inherits all params from [AbstractOptionElement](./JAM-UI.md#section-3--abstractoptionelement).

| Param            | Type                                                          | Description                                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`           | `any[][] \| Dictionary[]`                                     | Chart data. Two formats: **dataset** (array of arrays, first row = headers) for multi-series; **series objects** (`{name, data: [...]}`) for single series                                                                                              |
| `option`         | `Dictionary`                                                  | Complete ECharts option object. For new users migrating from raw ECharts — wraps the object into the chart's config (non-series keys → `option`, `series` key → series config). Sets `data = []` to trigger redraw                                      |
| `chartOption`    | `Dictionary`                                                  | Read-only — the resolved ECharts option object. Set via styles or the `option` param                                                                                                                                                                    |
| `colorSet`       | `ColorType[]`                                                 | Color palette for the chart series. Auto-generated from accent color                                                                                                                                                                                    |
| `tuner`          | `ColorTuner \| (color: chroma.Color) => chroma.Color \| null` | Immutably tunes each original `colorSet` entry before the chart option is drawn. Presets: `none`, `dopamine`, `neon`, `pastel`, `jewel`, `morandi`                                                                                                      |
| `redrawOnResize` | `boolean`                                                     | When `true`, also redraws after an explicit framework resize or an observed plotting-container dimension change; unchanged passive notifications are skipped. Does not enable observation. Default `false`; see [sizing and resize](#sizing-and-resize) |
| `prepare`        | `(ctx: ChartDrawContext) => any`                              | Sync or async draw hook run once per draw after `chartOption.color` is populated and before `renderItem` and `Styles.efuncs`. Receives `{ el, option, data, width, height }`; its return value is passed as `ctx.state` to `renderItem`                 |
| `renderItem`     | `(params: any, api: any, ctx: ChartDrawContext) => any`       | Official ECharts custom-series renderer attached to `type: 'custom'` series without an explicit `renderItem`. Receives `(params, api, ctx)` with `{ el, option, data, width, height, state }`                                                           |

**Available chart types (second part of composite `type`):** bar, line, pie, scatter, radar, gauge, funnel, k (candlestick), heatmap, treemap, tree, wordCloud, parallel, sankey, boxplot, graph, lines, themeRiver, map, map3d, custom — plus any chart registered in `jaml.chartRegistry` (built-in: `bubble`, `duvalTriangle`; see [Registered custom charts](#registered-custom-charts)). For native ECharts types, the second part becomes the ECharts `series.type`.

When both the `cap` and `icon` slots are empty, the chart automatically switches to a headerless layout so the chart body fills the host. Adding or removing either slot updates the layout.

JSON/JAML uses a preset name:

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

JavaScript may supply a callback. The callback receives each original `chroma.Color`; its return values form a new `ColorSet`, leaving the input set unchanged. See [Color tuning](../color.md#color-tuning).

---

## Data formats

### Dataset format (recommended for multi-series)

First row = column headers. Subsequent rows = data. Supported when ALL rows are arrays:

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

### Series object format

Each object becomes a separate ECharts series. The `name` field becomes the series name, and additional fields (`data`, `type`, etc.) are passed through to ECharts:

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

## ECharts styling

Chart styling is done through the `styles` array — NOT through a `config` param. Style plugins build the final ECharts option object. Use pre-built styles (`echarts.axis`, `echarts.legend`, etc.) where available, then `eopts` + `eseries` for everything else.

### Basic components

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

### Method 1: `eopts` + `eseries` (separate option and series config)

Use `eopts` for non-series ECharts options (tooltip, grid, axes) and `eseries` for series-level config. **Data is kept separate** — each data object's `name` links it to the matching series config key:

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

**How it works:** `eseries({Revenue: {...}, Cost: {...}})` registers named series templates. Each object in `data` with a matching `name` gets its config merged in. The `Revenue` data object becomes a bar series with rounded corners; `Cost` becomes a smooth line.

### Named series data format

When using `eseries` with named keys, use the series-object data format:

```javascript
data: [
    { name: 'Revenue', data: [120, 200, 150] }, // merges with eseries.Revenue
    { name: 'Cost', data: [80, 95, 110] } // merges with eseries.Cost
];
```

Each object's `name` must match a key in `eseries`. The `data` array inside each object is the actual ECharts series data.

### Real example: Gantt chart

Uses `eseries` to define two stacked series (`offset` for invisible spacing, `Task` for visible bars), plus `eopts` for axes configuration:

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

### Complete ECharts option (migration from raw ECharts)

For an existing ECharts option object, use the `option` param and include `type` on each series. Plain `"chart"` is a clear choice for mixed series; a subtype does not override explicit `series[].type` in a complete option. Non-series keys become chart configuration, `series` supplies the series configuration, and `data` is cleared so those explicit series can render:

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

> **Note:** Using `eopts` directly for complete ECharts options is **not recommended**. If you must, set `data: []` — otherwise the chart won't trigger a redraw. The `option` param handles this automatically and is the proper migration path.

### Programmatic manipulation via `efuncs`

Run a function right before `setOption()` to modify the chart option programmatically:

```javascript
Styles.efuncs((chart, args) => {
    chart.chartOption.series[0].markLine = {
        data: [{ type: 'average', name: 'Avg' }]
    };
});
```

On Jam-UI 2.0.0-beta.1, a theme-level `Styles.efuncs` recipe can run on a newly mounted chart and be skipped when the theme is applied to an existing chart. Use the [theme recipe checks](../Theme/authoring.md#verify-native-recipes) for both entry paths and switching away.

---

## Custom series (`prepare` and `renderItem`)

For custom ECharts graphics, supply `prepare` and/or `renderItem` directly on a `chart-custom` element instead of manually rewriting `chartOption.series` inside `Styles.efuncs`:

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

-   **Draw order:** `buildSeries` → theme `colorSet` → `prepare(ctx)` → attach `renderItem(params, api, ctx)` → user `Styles.efuncs` → run-last draw tasks (`echarts.border.custom`) → token/length cooking → `setOption` → `draw` event (`echarts.shadow.layered`, `automaticGrid`).
-   **Dataset mapping:** On `chart-custom` with `renderItem`, a 2D dataset array emits a single custom series bound to `dataset[0]` rather than one series per value column. Series-object arrays still emit one custom series per object.
-   **Non-Cartesian layouts:** Set `Styles.eopts({ series: { coordinateSystem: 'none' } })` so ECharts and `automaticGrid` skip Cartesian axes and grid padding, and set `redrawOnResize: true` when geometry depends on plot dimensions.
-   **Theme compatibility:** Give the primary filled shape `name: 'shadow-target'` so `variant: 'standard'` themes (`echarts.border.custom`, `echarts.shadow.layered`) automatically outline and shadow the custom shapes.

---

## Registered custom charts

Reusable custom series charts live in `jaml.chartRegistry` and are used via `type: 'chart-<name>'`, parameterized `type: 'chart-<name>(args)'`, or `jaml.chart.<name>(...)`. Registering custom chart types is documented in [`jaml.registerChart()`](../JAML/component.md#jamlregisterchart--custom-charts).

### Built-in: `chart-bubble`

Proportional packed circular bubbles with centered auto-contrasted value labels (`name: 'shadow-target'` for theme outlines/shadows), `redrawOnResize: true`, and confined hover tooltips.

| Option       | Type               | Default     | Description                                                                  |
| ------------ | ------------------ | ----------- | ---------------------------------------------------------------------------- |
| `scale`      | `number`           | `1`         | Overall cluster size multiplier (alias: `bubbleScale`; shorthand number arg) |
| `minRadius`  | `number \| string` | `'1.35rem'` | Minimum bubble radius (CSS length or px)                                     |
| `gap`        | `number \| string` | `'0.25rem'` | Gap between adjacent bubbles (CSS length or px)                              |
| `angle`      | `number`           | `155`       | Angle in degrees from the first bubble to the second                         |
| `valueIndex` | `number`           | last column | Value column index in a 2D dataset                                           |
| `labelIndex` | `number`           | `0`         | Category label column index for tooltips                                     |
| `suffix`     | `string`           | `'%'`       | Text suffix appended to bubble and tooltip values                            |
| `fontSize`   | `number \| string` | `'1rem'`    | Centered label font size                                                     |
| `tooltip`    | `boolean`          | `true`      | Show hover tooltips                                                          |

**Data formats:** 2-column dataset (`[['Category', 'Share'], ['Delivered', 48], ...]`), multi-column dataset (uses last column by default, or `valueIndex`), or object array (`[{ name: 'Delivered', value: 48 }, ...]`).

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

### Built-in: `chart-duvalTriangle`

IEC 60599 **Duval Triangle 1** diagnostic chart for dissolved gas analysis (DGA) in mineral-oil power transformers. Plots relative percentages of Methane (`%CH4`, left axis upward to top apex), Ethylene (`%C2H4`, right axis downward to bottom-right), and Acetylene (`%C2H2`, bottom axis leftward to bottom-left) across the seven standard fault zones. Raw ppm inputs are automatically normalized to 100%.

| Option           | Type                                 | Default                                        | Description                                                                          |
| ---------------- | ------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| `showZoneLabels` | `boolean`                            | `true`                                         | Show interior fault zone labels (`D1`, `D2`, `DT`, `T3`; `T1`/`T2` on wide plots)    |
| `showTicks`      | `boolean`                            | `true`                                         | Show `20`, `40`, `60`, `80` axis tick labels                                         |
| `showArrows`     | `boolean`                            | `true`                                         | Show directional axis arrows along the three edges                                   |
| `markerShape`    | `'rect' \| 'circle'`                 | `'rect'`                                       | Sample marker shape                                                                  |
| `markerSize`     | `number \| string`                   | `'0.5rem'`                                     | Sample marker size (CSS length or px)                                                |
| `markerColor`    | `string`                             | theme `--jam-color-error-default`              | Single-sample marker fill color (multi-sample charts use palette)                    |
| `zoneColors`     | `Partial<Record<DuvalZone, string>>` | chart `colorSet` (respects `tuner` and swatch) | Override fill colors for individual zones (`PD`, `T1`, `T2`, `T3`, `DT`, `D1`, `D2`) |

**IEC 60599 fault zones (default fills follow the chart's active `colorSet` / `tuner` in order `D1`, `D2`, `DT`, `T3`, `T2`, `T1`, `PD` so adjacent zones stay distinct; override per zone via `zoneColors`):**

| Zone | Fault meaning              |
| ---- | -------------------------- |
| `PD` | Partial discharge          |
| `T1` | Thermal fault `< 300 °C`   |
| `T2` | Thermal fault `300–700 °C` |
| `T3` | Thermal fault `> 700 °C`   |
| `DT` | Thermal & electrical fault |
| `D1` | Low-energy discharge       |
| `D2` | High-energy discharge      |

**Data formats:**

-   4-column named dataset: `[["Sample", "CH4", "C2H4", "C2H2"], ["TX-204", 12, 37, 51]]`
-   3-column dataset: `[["CH4", "C2H4", "C2H2"], [120, 370, 510]]` (raw ppm auto-normalized)
-   Object array: `[{ name: "TX-204", value: [12, 37, 51] }]` or `[{ name: "TX-204", ch4: 12, c2h4: 37, c2h2: 51, color: "hsl(0 84% 54%)" }]`
-   Omitted `data` (defaults to `[]`): renders the empty diagnostic triangle backdrop.

You can also classify any gas triple programmatically via `jam.classifyDuvalZone(ch4, c2h4, c2h2)` → `'PD' | 'T1' | 'T2' | 'T3' | 'DT' | 'D1' | 'D2' | null`.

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

## Event hooks

| Hook               | Signature          | Description                          |
| ------------------ | ------------------ | ------------------------------------ |
| `onchartclick`     | `(params) => void` | ECharts `click` event                |
| `onchartdblclick`  | `(params) => void` | ECharts `dblclick` event             |
| `onchartmouseover` | `(params) => void` | ECharts `mouseover` event            |
| `onchartmouseout`  | `(params) => void` | ECharts `mouseout` event             |
| `onchartgeoroam`   | `(params) => void` | ECharts `georoam` event (map charts) |

Each hook also fires a corresponding event on the element: `chartclick`, `chartdblclick`, `chartmouseover`, `chartmouseout`, `chartgeoroam`.

---

## Instance properties and methods

| Member                               | Description                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `chart.chart`                        | Access the raw ECharts instance                                                                                     |
| `chart.redraw()`                     | Re-render the chart (debounced at 50ms)                                                                             |
| `chart.reinit()`                     | Dispose and re-initialize the ECharts instance                                                                      |
| `chart.chartReady`                   | `Promise<void>` that resolves after the first draw                                                                  |
| `chart.addDrawTask(callback)`        | Register an identified `EChartsFunctionCallback` to run before `setOption()`. Normally supplied by `Styles.efuncs`. |
| `chart.removeDrawTask(callbackOrId)` | Remove a registered draw task by callback or plugin id.                                                             |

---

## Static setup

```javascript
// The ECharts library must be loaded globally before using charts
// e.g. <script src="echarts.min.js"></script>

// Charts use the adaptive built-in theme by default. Optional: merge custom overrides.
CashewChart.themeBuilder = (el) => jam.buildEchartsTheme(el, myThemeOverrides);

// Debounce interval (default 50ms)
CashewChart.debounce = 100;
```

---

## Examples

### Choose a chart for a reply

Each chart type already applies its `basic` style, so these records list only what they add. Set `variant: 'standard'` so the chart inherits the active theme's `chart-standard` recipe (such as layered shadows, outlines, or chamfered bars). A label child in `slot: 'layer'` gives a short summary of the data or explains how to read the chart, such as "smaller is better". Set `style: { order: -1 }` on the detail label to place it above the chart caption and plot.

Match the detail label's horizontal alignment to the chart's native `cap`. Center the detail when the caption is centered. When the caption is left-aligned, use the same left edge for the caption row and detail. Apply the text alignment to the detail label itself so wrapped lines follow it.

-   **Centered caption.** Keep the detail label centered and use `cap.text(align:center;whitespace:normal)` on it.
-   **Left-aligned caption.** Place the detail label at the start with `alignSelf: 'flex-start'` in its `style` and use `cap.text(align:left;whitespace:normal)` on it. To left-align the chart caption itself, add `labelslot.css(alignSelf:flex-start)` to the chart's styles along with `cap.text(align:left;whitespace:normal)`.

Compare several series over time:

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

Show one series with its area:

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

Compare 2–3 non-additive series side by side across categories:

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

Show parts of a total. Each stack rounds its outer end:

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

Point out the highest value:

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

Compare a benchmark where smaller is better. Use `echarts.bar.benchmark` to apply the horizontal benchmark layout in one style string (hides axis lines, ticks, gridlines and x-axis labels, forces every y-axis category label with `interval: 0`, sets `maxWidth: 16`, `categoryGap: '50%'`, right grid clearance and right value labels), and scale chart height with row count (about `2rem` per category plus `4rem` for caption and margins). List the slowest first, so the best sits on top, and say so in the detail line:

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

Spotlight the top three leaders as a sports-style podium above the full horizontal benchmark: attach tilted gold, silver and bronze medals via [`layer.ribbon.medal`](../Styles/layers/ribbon.md#entry-layer-ribbon-medal) on the three podium tiles (`overflow:visible` keeps the tilted coin and swallowtail ribbons unclipped), and pass `echarts.bar.benchmark(3)` so the top three horizontal bars carry matching gold, silver and bronze fills:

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

Show shares of a whole. A pie has no value axis, so put the numbers beside it: an inline indicator group in the `layer` slot, each dot coloured with the slice's palette entry (`ac0`, `ac1`, …), takes the place of slice labels:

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

### Bar chart with axis styling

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

### Line chart with smooth curves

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

### Pie chart

Pie data uses the dataset format (first row = name + value columns):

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

### Radar chart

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
