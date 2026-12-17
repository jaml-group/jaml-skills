# Reply demos

[中文](reply-demos.zh.md)

Choose a demo when its purpose, inputs and prerequisites fit. Replace the sample data with supplied facts and recalculate any summaries or derived labels. Charts require ECharts in the rendering runtime and an explicit nonzero height.

Use `variant: 'standard'` on `table`, `chart-*` and `map` / `map3d` so they follow the active theme's standard recipes. On a `variant: 'standard'` table, omit theme-owned presentation styles (`table.stripy`, `table.gridline`, `table.thead.*`, `table.showrownum`, `table.hoverhighlight`, `table.hovermarker`) so they do not override or conflict with the theme; keep only sizing or scrolling styles such as `table.stretchrow` when needed.

The chart, table, checklist and metric examples use the built-in `zest*` L2 CCs (`zestBento`, `zestKpi`, `zestSub`, `zestDelta`, `zestSparkline`, `zestVerdict`, `zestPick`, `zestMedal`, `zestHero`, `zestKv`, `zestChips`, `zestTrend`, `zestBars`, `zestRank`, `zestRing`, `zestLegend`, `zestNote`, `zestTable`, `zestTodo`; plus `zestCallout`, `zestStat`, `zestForm`, `zestPills`, `zestTabs`, `zestFold`, `zestChoices` and `zestCode` in the [component guide](component.md#built-in-registered-components)), onto which `<ccBase>-<subType>`, `style` and `styles` merge cleanly. Registered CCs also infer their native collection type for indented JAMLL `| ` data lines.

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

Show related headline metrics in a `zestBento` grid with `zestKpi` / `zestKpi-percent` tiles and `zestSub` context lines (`variant: 'above'` places a detail above the figure instead). Signed change vs a baseline → `statCard`.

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

## Hero metric

<!-- reply-demo:heroStat -->

Give one supplied metric visual priority with `zestHero` and add a short explanatory detail.

````text
```text jamll-content
{ type: 'zestHero', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres' }
    { type: 'zestSub', cap: 'About 16 full baths' }
```
````

## Inline facts

<!-- reply-demo:inlineFacts -->

Show several facts with different units or multi-word text values in a full-width aligned `zestKv` group (optional `itemWidth: '15rem'` constrains row width when needed). Use `type: 'indicator-number'` (or `'indicator-percent'`) for numeric facts and `type: 'indicator'` for text or identifier values (such as `'us-east-1'` or `'Healthy'`).

````text
```text jamll-content
{ type: 'zestKv' }
    { type: 'indicator-number', icon: '🛣️', cap: 'Distance', value: 12.4, decimalPos: 1, unit: 'km' }
    { type: 'indicator-number', icon: '⏱️', cap: 'Moving time', value: 58, unit: 'min' }
    { type: 'indicator-number', icon: '⛰️', cap: 'Elevation gain', value: 214, unit: 'm' }
```
````

## Metric with change

<!-- reply-demo:statCard -->

Show headline figures with directional change pills (`zestDelta` defaults to `indicator-percent` where higher is better; `better: 'down'` flips `good`/`bad` thresholds for lower-is-better metrics such as latency, and `type: 'zestDelta-number'` switches from percent to unit deltas). Keep the delta caption neutral (e.g. `vs last release`) so it stays truthful regardless of sign.

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Monthly revenue', value: 48200, unit: 'USD' }
        { type: 'zestDelta', cap: 'vs last month', value: 0.12 }
    { type: 'zestKpi', variant: 'neutral', cap: 'Page load', value: 820, unit: 'ms' }
        { type: 'zestDelta-number', better: 'down', cap: 'vs last release', value: -140, unit: 'ms' }
```
````

## Metric with sparkline

<!-- reply-demo:sparklineCard -->

Show headline metrics over background trendlines using `type: 'zestSparkline'` children (or `usage: 'sparkline'`) with JAMLL data lines. The `.jam-sparkline` host rule automatically reserves card height and aligns the figure above the curve; use `singleTrend` or `trend` instead when readers need exact axis values.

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

## Option comparison

<!-- reply-demo:compareOptions -->

Compare 2–4 alternatives with at most 3 short differentiators each and a justified recommendation. Use `zestPick` (with optional `ribbon: 'BEST VALUE'` / `'RECOMMENDED'`) on at most one recommended tile (use `zestKpi` with `variant: 'neutral'` when there is no recommendation; 9–12 character sash labels auto-scale cleanly without clipping). More than 4 options or many attributes → `table`.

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

## Metric with categories

<!-- reply-demo:tagCard -->

Show one count with a short set of related category labels using `zestChips` with `slot: 'layer'` (`zestChips` without `slot` renders standalone chip tags outside a metric card). `zestChips` (`tags`) displays only the first tuple element (`["Label","val"]` → `"Label"`), so put key-value pairs in `zestKv` or `zestTable` instead.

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

## Status verdicts

<!-- reply-demo:verdictCards -->

Show explicit pass/fail or release-gate verdicts using `zestVerdict` with `stamp` and `color: 'success'` or `'error'`, which pre-reserves `min-width:15rem`, `min-height:9.5rem` and `overflow:visible` so the tilted triple-ring stamp clears the caption cleanly. For plan/option recommendations use `compareOptions` instead.

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestVerdict', stamp: 'APPROVED', cap: 'Release v2.0', value: 42, unit: 'checks', color: 'success' }
        { type: 'zestSub', cap: 'Ready to ship' }
    { type: 'zestVerdict', stamp: { content: 'BLOCKED', tilt: '-12deg' }, cap: 'Security audit', value: 2, unit: 'blockers', color: 'error' }
        { type: 'zestSub', cap: 'Needs review' }
```
````

## Goals & budgets

<!-- reply-demo:goalProgress -->

Show consumed or achieved fractions (`X of Y`) in a vertical `zestBento` (`variant: 'stack'`) card where distance to a goal or limit matters. Keep goal bars neutral until completion (`value>=1` → `success`); apply `warn`/`error` thresholds only to consumption limits (budgets, quotas) where nearing or exceeding `1` is bad. Put the absolute figures in `cap` and recalculate `value = current / target`. Rates vs target → `metrics`/`kpiCards`; per-row fractions → `table` progress column.

````text
```text jamll-content
{ type: 'zestBento', variant: 'stack' }
    { type: 'progress', cap: 'Running goal · 62 of 100 km', value: 0.62, valueStates: { done: 'value>=1' }, styles: ['color.stateMap(done:success)'] }
    { type: 'progress', cap: 'Storage quota · 71 of 128 GB', value: 0.55, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
    { type: 'progress', cap: 'Cloud budget · 940 of 1,000 USD', value: 0.94, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
```
````

## Local what-if estimator

<!-- reply-demo:calculator -->

Let the user adjust assumptions and see a derived calculation immediately: use `input-number` for exact entry, `input-range` (`min`/`max`/`step` before `value`) for bounded exploration, and `switch` for on/off assumptions. Keep the derived total in `zestKpi` (`variant: 'neutral'`) for high contrast and guard against `null` when a number input is cleared.

````text
```text jamll-content
{ type: 'zestBento', vars: { seats: 5, hours: 40, annual: false } }
    { type: 'input-number', cap: 'Seats', value: '{{seats}}' }
    { type: 'input-range', cap: 'Usage hours / month', min: 0, max: 160, step: 10, value: '{{hours}}' }
    { type: 'switch', cap: 'Annual billing (−20%)', value: '{{annual}}' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Estimated monthly cost', decimalPos: 2, unit: 'USD', placeholder: '—', value: '{{seats == null ? null : (seats * 12 + hours * 0.5) * (annual ? 0.8 : 1)}}' }
```
````

## Typed-column table

<!-- reply-demo:table -->

Compare records across fields with meaningful numeric cells, sorting and category filtering. `zestTable` sets `variant: 'standard'`, `width: '100%'`, `table.stretchrow`, `table.xscrollable` and left-aligned default text columns so the active theme owns table borders, striping, header fill and hover cues without conflicting table style plugins. Set `align` by semantics (`'left'` for text/code/descriptions, `'right'` for numbers/percentages/formatted metrics, `'center'` only for short uniform badges/codes/switches).

````text
```text jamll-content
{ type: 'zestTable', cap: 'Delivery by region', dataDef: [{ key: 'region', cap: 'Region', align: 'left', sort: 'ascend' }, { key: 'tier', cap: 'Tier', align: 'center', filterable: true, menu: { 1: 'Priority', 2: 'Standard' } }, { key: 'orders', cap: 'Orders', align: 'right', type: 'indicator-number', unit: 'orders', styles: ['indicator.capslot.hide', 'indicator.unit.color.accent'] }, { key: 'onTime', cap: 'On time', align: 'right', type: 'progress', width: '8rem', valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }] }
    | ["North",1,482,0.97]
    | ["Central",1,391,0.88]
    | ["South",2,256,0.64]
    | ["Coastal",2,155,0.92]
```
````

## Multi-series trend

<!-- reply-demo:trend -->

Compare two or more measured series over the same time periods with `zestTrend` (`multi: true`).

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

## Single-series trend

<!-- reply-demo:singleTrend -->

Show change over time for one measured series with `zestTrend` (area gradient + symbols at `16rem` height; override `style: { height: '14rem' }` when needed).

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

## Grouped bars

<!-- reply-demo:grouped -->

Compare 2–3 non-additive series side by side (periods, cohorts, plan vs actual) over at most 6 categories with `zestBars`. Use word labels for series headers (e.g. `"Last year"`, `"This year"`). Parts summing to a total → `stacked`; many ordered time points → `trend`.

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

## Stacked bars

<!-- reply-demo:stacked -->

Compare totals and their additive parts across categories with `zestBars` (`barMode: 'stack'`). Non-additive side-by-side series → `grouped`.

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

## Category leader

<!-- reply-demo:leader -->

Highlight the single highest value among a few directly comparable categories with `zestBars` (`barMode: 'leader'`). Ordered directional benchmark → `ranked`.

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

## Ranked bars

<!-- reply-demo:ranked -->

Show ordered benchmark comparisons with horizontal bars via `zestRank` (`echarts.bar.benchmark`) and clarify which direction is better. Scale `style: { height: '...' }` when row count differs significantly from 4–6 rows (about `2rem` per row plus `4rem`), and list values from worst to best so the best sits at the top. For 5+ rows with explicit top-3 leaderboard framing → `podium`.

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

## Ranked podium

<!-- reply-demo:podium -->

Use only when a leaderboard with 5+ ranked items explicitly warrants top-three podium framing (for ordinary ranked lists, prefer `ranked`). Combines tilted gold, silver and bronze `zestMedal` tiles (`tier: 'gold' | 'silver' | 'bronze'`) with `zestRank` (`top: 3`) below so the top three bars carry matching fills.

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

## Share of a whole

<!-- reply-demo:ring -->

Show a few shares of a meaningful whole with `zestRing` (`cX:30%`) and label the precise percentages beside the chart inside `zestLegend` (`12rem` default width with non-wrapping values; pass `legendWidth: '14rem'` for extra-long category names).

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

Let the user mark supplied tasks complete within the view using `zestTodo`.

````text
```text jamll-content
{ type: 'zestTodo', cap: 'Launch checklist' }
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

Combine related metrics, a trend and record detail into one compact `zestBento` view.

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
