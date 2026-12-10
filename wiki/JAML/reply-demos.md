# Reply demos

[中文](reply-demos.zh.md)

Choose a demo when its purpose, inputs and prerequisites fit. Replace the sample data with supplied facts and recalculate any summaries or derived labels. Charts require ECharts in the rendering runtime and an explicit nonzero height.

Use `variant: 'standard'` on `table`, `chart-*` and `map` / `map3d` so they follow the active theme's standard recipes. On a `variant: 'standard'` table, omit theme-owned presentation styles (`table.stripy`, `table.gridline`, `table.thead.*`, `table.showrownum`, `table.hoverhighlight`, `table.hovermarker`) so they do not override or conflict with the theme; keep only sizing or scrolling styles such as `table.stretchrow` when needed.

The chart examples put a short detail above the caption and plot using `style: { order: -1 }` on a `slot: 'layer'` label. Match the detail to the chart's `cap` alignment. Center both or give both the same left edge. The [chart guide](../JAM-UI/chart.md#choose-a-chart-for-a-reply) shows how to align the label and its wrapped text.

The host's advertised capabilities establish which examples are ready. Use the [reply guide](conversational-ui.md) for presentation, interaction and fallback rules.

For supported flat collections, the JAMLL examples use [data lines](../Plugins/markdown.md#jamll-data-lines) to stream rows after the element appears; each indented `| ` row must be strict JSON (double-quoted strings and object keys). Use a host with data-line support.

**Quick selection routing:**

| User ask / data shape                                                             | Demo                                                                    | Not when → use instead                                                                                    |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Independent counts, percentages, or status rates                                  | `metrics`                                                               | Shared tile row with context → `kpiCards`; signed change → `statCard`                                     |
| Related KPI tiles with non-directional context or target                          | `kpiCards`                                                              | Signed change vs a baseline → `statCard`; trend shape → `sparklineCard`                                   |
| Headline metric(s) with signed directional change vs baseline                     | `statCard`                                                              | Multi-point history curve → `sparklineCard`                                                               |
| Headline metric(s) with background trendline shape                                | `sparklineCard`                                                         | Need readable axes/values over time → `singleTrend` or `trend`                                            |
| 2–4 alternatives with ≤3 differentiators and a recommendation                     | `compareOptions`                                                        | >4 options or many attributes → `table`                                                                   |
| Approval / QA / gate verdict cards (`APPROVED`, `BLOCKED`)                        | `verdictCards`                                                          | Feature recommendation → `compareOptions`                                                                 |
| Consumed/achieved fraction where distance to a limit or goal matters              | `goalProgress`                                                          | Rate vs target → `metrics`/`kpiCards`; per-row bars → `table` column                                      |
| Local what-if estimator (exact input, slider, toggle → derived total)             | `calculator`                                                            | Static summary → `kpiCards` or `inlineFacts`                                                              |
| Side-by-side non-additive series across ≤6 categories (periods, cohorts)          | `grouped`                                                               | Parts sum to a total → `stacked`; many time points → `trend`                                              |
| Additive parts summing to a total across categories                               | `stacked`                                                               | Non-additive period/cohort comparison → `grouped`                                                         |
| Few categories highlighting the single highest value                              | `leader`                                                                | Ordered directional benchmark → `ranked`                                                                  |
| Ordered directional benchmark (higher or lower is better)                         | `ranked`                                                                | 5+ rows with explicit top-3 leaderboard framing → `podium`                                                |
| Proportional packed bubbles, Duval Triangle (DGA ternary), or custom ECharts plot | [registered custom charts](../JAM-UI/chart.md#registered-custom-charts) | Standard shares → `ring`; prefer `chart-bubble`, `chart-duvalTriangle`, or `chart-custom` over inline SVG |
| Sequence of numbered instructions vs status-tracked stages                        | `ordered`                                                               | Live stage status/blocker → `progress`; checkable tasks → `checklist`                                     |

## Independent metrics

<!-- reply-demo:metrics -->

Show a few supplied counts, percentages or values with units.

````text
```text jamll-content
{ type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284, styles: ['indicator.bigicon'] }
{ type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;late:error)', 'value.color.primary'] }
{ type: 'indicator-number', icon: '↩️', cap: 'Returns', value: 37, unit: 'this week', valueStates: { good: 'value<20', watch: 'value<50', high: 'value>=50' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;high:error)', 'value.color.primary', 'indicator.unit.color.accent'] }
```
````

## KPI cards

<!-- reply-demo:kpiCards -->

Show related headline metrics with non-directional context, a target, or a detail beneath each caption. Signed change vs a baseline → `statCard`.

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

## Hero metric

<!-- reply-demo:heroStat -->

Give one supplied metric visual priority and add a short explanatory detail.

````text
```text jamll-content
{ type: 'indicator-number', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres', styles: ['indicator.vertical', 'indicator.bigicon', 'value.major()', 'cap.main(0.75)', 'value.color.primary', 'value.grouped'] }
    { type: 'label', cap: 'About 16 full baths', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
```
````

## Inline facts

<!-- reply-demo:inlineFacts -->

Show several short facts with different units in a compact vertical group.

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'css(gap:xs)'], childStyles: ['indicator.inline', 'value.color.primary', 'css(width:18rem)'] }
    { type: 'indicator-number', icon: '🛣️', cap: 'Distance', value: 12.4, decimalPos: 1, unit: 'km' }
    { type: 'indicator-number', icon: '⏱️', cap: 'Moving time', value: 58, unit: 'min' }
    { type: 'indicator-number', icon: '⛰️', cap: 'Elevation gain', value: 214, unit: 'm' }
```
````

## Metric with change

<!-- reply-demo:statCard -->

Show headline figures with directional change pills (`indicator.delta`). Pair each nested `indicator-percent` or `indicator-number` child (`slot: 'layer'`) with `valueStates` and `color.stateMap(good:success;bad:error)` so `indicator.delta` flips the arrow automatically, adds a leading `+` for positive numbers, and lets lower-is-better metrics (such as latency) turn green when negative. Keep the delta caption neutral (e.g. `vs last release`) so it stays truthful regardless of sign.

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs)'] }
    { type: 'indicator-number', cap: 'Monthly revenue', value: 48200, unit: 'USD' }
        { type: 'indicator-percent', cap: 'vs last month', value: 0.12, slot: 'layer', valueStates: { good: 'value>=0', bad: 'value<0' }, styles: ['indicator.delta', 'color.stateMap(good:success;bad:error)'] }
    { type: 'indicator-number', cap: 'Page load', value: 820, unit: 'ms' }
        { type: 'indicator-number', cap: 'vs last release', value: -140, unit: 'ms', slot: 'layer', valueStates: { good: 'value<=0', bad: 'value>0' }, styles: ['indicator.delta', 'color.stateMap(good:success;bad:error)'] }
```
````

## Metric with sparkline

<!-- reply-demo:sparklineCard -->

Show headline metrics over background trendlines using real `chart-line` children with `usage: 'sparkline'` and JAMLL data lines. The `.jam-sparkline` host rule automatically reserves card height and aligns the figure above the curve; use `singleTrend` or `trend` instead when readers need exact axis values.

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

## Option comparison

<!-- reply-demo:compareOptions -->

Compare 2–4 alternatives with at most 3 short differentiators each and a justified recommendation. Attach `layer.ribbon.corner(TOP PICK)` to at most one recommended tile (omit it when there is no recommendation; keep the sash label under ~9 characters so it never clips). More than 4 options or many attributes → `table`.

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

## Metric with categories

<!-- reply-demo:tagCard -->

Show one count with a short set of related category labels (`tags.chip` also composes as an `indicator.sub` row on any metric card).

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

## Status verdicts

<!-- reply-demo:verdictCards -->

Show explicit pass/fail or release-gate verdicts using `layer.ribbon.stamp` (`color: 'success'` or `'error'`). Keep `overflow:visible` and `min-height:9.5rem` so the tilted triple-ring stamp clears the caption cleanly. For plan/option recommendations use `compareOptions` instead.

````text
```text jamll-content
{ type: 'wrapper', stylize: 'list', style: { width: '100%' }, styles: ['layout.autoalign', 'group.bento'], childStyles: ['params(stylize:item)', 'indicator.vertical', 'indicator.lefted', 'value.major()', 'cap.main(0.75)', 'value.grouped', 'css(padding:l;gap:xs;overflow:visible;min-width:15rem;min-height:9.5rem;align-content:end)'] }
    { type: 'indicator-number', cap: 'Release v2.0', value: 42, unit: 'checks', color: 'success', styles: ['layer.ribbon.stamp(APPROVED)'] }
        { type: 'label', cap: 'Ready to ship', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
    { type: 'indicator-number', cap: 'Security audit', value: 2, unit: 'blockers', color: 'error', styles: ['layer.ribbon.stamp(content:BLOCKED;tilt:-12deg)'] }
        { type: 'label', cap: 'Needs review', slot: 'layer', styles: ['indicator.sub', 'cap.sub'] }
```
````

## Goals & budgets

<!-- reply-demo:goalProgress -->

Show consumed or achieved fractions (`X of Y`) where distance to a goal or limit matters. Keep goal bars neutral until completion (`value>=1` → `success`); apply `warn`/`error` thresholds only to consumption limits (budgets, quotas) where nearing or exceeding `1` is bad. Put the absolute figures in `cap` and recalculate `value = current / target`. Rates vs target → `metrics`/`kpiCards`; per-row fractions → `table` progress column.

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'group.bento', 'css(gap:m;padding:l;align-items:stretch)'] }
    { type: 'progress', cap: 'Running goal · 62 of 100 km', value: 0.62, valueStates: { done: 'value>=1' }, styles: ['color.stateMap(done:success)'] }
    { type: 'progress', cap: 'Storage quota · 71 of 128 GB', value: 0.55, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
    { type: 'progress', cap: 'Cloud budget · 940 of 1,000 USD', value: 0.94, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
```
````

## Local what-if estimator

<!-- reply-demo:calculator -->

Let the user adjust assumptions and see a derived calculation immediately: use `input-number` for exact entry, `input-range` (`min`/`max`/`step` before `value`) for bounded exploration, and `switch` for on/off assumptions. Keep the derived total in the default text color for contrast and guard against `null` when a number input is cleared.

````text
```text jamll-content
{ type: 'container', vars: { seats: 5, hours: 40, annual: false }, styles: ['layout.autoalign', 'group.bento'] }
    { type: 'input-number', cap: 'Seats', value: '{{seats}}' }
    { type: 'input-range', cap: 'Usage hours / month', min: 0, max: 160, step: 10, value: '{{hours}}' }
    { type: 'switch', cap: 'Annual billing (−20%)', value: '{{annual}}' }
    { type: 'indicator-number', cap: 'Estimated monthly cost', decimalPos: 2, unit: 'USD', placeholder: '—', value: '{{seats == null ? null : (seats * 12 + hours * 0.5) * (annual ? 0.8 : 1)}}', styles: ['value.major()'] }
```
````

## Typed-column table

<!-- reply-demo:table -->

Compare records across fields with meaningful numeric cells, sorting and category filtering. Use `variant: 'standard'` so the active theme owns table borders, striping, header fill and hover cues without conflicting table style plugins.

````text
```text jamll-content
{ type: 'table', variant: 'standard', cap: 'Delivery by region', style: { width: '100%' }, styles: ['table.stretchrow'], dataDef: [{ key: 'region', cap: 'Region', sort: 'ascend' }, { key: 'tier', cap: 'Tier', align: 'center', filterable: true, menu: { 1: 'Priority', 2: 'Standard' } }, { key: 'orders', cap: 'Orders', type: 'indicator-number', unit: 'orders', styles: ['indicator.capslot.hide', 'indicator.unit.color.accent'] }, { key: 'onTime', cap: 'On time', type: 'progress', width: '8rem', valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }] }
    | ["North",1,482,0.97]
    | ["Central",1,391,0.88]
    | ["South",2,256,0.64]
    | ["Coastal",2,155,0.92]
```
````

## Multi-series trend

<!-- reply-demo:trend -->

Compare two or more measured series over the same time periods.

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

## Single-series trend

<!-- reply-demo:singleTrend -->

Show change over time for one measured series.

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

## Grouped bars

<!-- reply-demo:grouped -->

Compare 2–3 non-additive series side by side (periods, cohorts, plan vs actual) over at most 6 categories. Use word labels for series headers (e.g. `"Last year"`, `"This year"`). Parts summing to a total → `stacked`; many ordered time points → `trend`.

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

## Stacked bars

<!-- reply-demo:stacked -->

Compare totals and their additive parts across categories. Non-additive side-by-side series → `grouped`.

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

## Category leader

<!-- reply-demo:leader -->

Highlight the single highest value among a few directly comparable categories. Ordered directional benchmark → `ranked`.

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

## Ranked bars

<!-- reply-demo:ranked -->

Show ordered benchmark comparisons with horizontal bars and clarify which direction is better. `echarts.bar.benchmark` handles the full horizontal benchmark layout in one style string (flips axes, hides axis lines/ticks/gridlines/x-labels, forces every y-axis category label with `interval:0`, widens category spacing with `categoryGap:50%`, reserves right label space and places value labels on the right). Scale chart height with row count (about `2rem` per row plus `4rem`), and list values from worst to best so the best sits at the top. For 5+ rows with explicit top-3 leaderboard framing → `podium`.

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

## Ranked podium

<!-- reply-demo:podium -->

Use only when a leaderboard with 5+ ranked items explicitly warrants top-three podium framing (for ordinary ranked lists, prefer `ranked`). Combines tilted gold, silver and bronze medal tiles (`layer.ribbon.medal`) with `echarts.bar.benchmark(3)` below so the top three bars carry matching fills. Keep `overflow:visible` on each medal tile and scale chart height with row count (about `2rem` per row plus `4rem`).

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

## Share of a whole

<!-- reply-demo:ring -->

Show a few shares of a meaningful whole and label the precise percentages beside the chart.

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

## Ordered instructions

<!-- reply-demo:ordered -->

Use `steps` for instructions whose sequence matters. Omit `status` on every record to show numbered how-to steps.

````text
```text jamll-content
{ type: 'steps', cap: 'Reset the router' }
    | {"id":"unplug","name":"Unplug the router for 30 seconds"}
    | {"id":"plug","name":"Plug it back in and wait for the light to turn steady"}
    | {"id":"connect","name":"Reconnect your device to the network"}
```
````

## Checklist

<!-- reply-demo:checklist -->

Let the user mark supplied tasks complete within the view.

````text
```text jamll-content
{ type: 'list-todo', cap: 'Launch checklist', styles: ['options.disc'] }
    | {"id":"copy","name":"Final copy approved","finish":true}
    | {"id":"qa","name":"QA pass on mobile","finish":true}
    | {"id":"notes","name":"Release notes published"}
    | {"id":"announce","name":"Announcement scheduled"}
```
````

## Process status

<!-- reply-demo:progress -->

Show the stages of a process in order. Use `status` for the native visual state and standard caption, `name` for exact stage wording or a blocker detail, and `current` for the active stage. For consumed/achieved fractions (`X of Y`), use `goalProgress` instead.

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

## Mixed dashboard

<!-- reply-demo:panel -->

Combine related metrics, a trend and record detail into one compact view.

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
