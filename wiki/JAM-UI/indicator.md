# indicator

[中文](indicator.zh.md)

**Class:** `IcacoIndicator` · **Type:** `"indicator"` · **Extends:** `AbstractInputElement`

A read-only value display with icon, cap, value, and unit slots. Used for KPI dashboards, metric cards, and status displays.

---

## JAML usage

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

## Params

Inherits all params from [AbstractInputElement](./JAM-UI.md#section-2--abstractinputelement).

| Param         | Type             | Default | Description                                                                                                                                                                                                                            |
| ------------- | ---------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`       | `any`            | —       | The value to display.                                                                                                                                                                                                                  |
| `cap`         | `string`         | —       | Caption / label text.                                                                                                                                                                                                                  |
| `icon`        | `string`         | —       | Icon content. Emoji or single symbols work directly; font-icon names (such as `'rotate-right'`) require a matching `icon.*` style such as `'icon.solid'` in `styles`—without `icon.*`, multi-character strings render as literal text. |
| `unit`        | `string`         | —       | Unit label shown to the right of the value.                                                                                                                                                                                            |
| `formatter`   | `(value) => any` | —       | Transform value for display.                                                                                                                                                                                                           |
| `placeholder` | `string \| null` | `null`  | Shown when value is `null` or `undefined`.                                                                                                                                                                                             |

The value display format is controlled by the element subtype (e.g. `"indicator-number"`, `"indicator-percent"`, `"indicator-date"`). See the Value types table below.

---

## Value types

Use a composite JAML `type` to select a display format — for example `"type": "indicator-number"`.

| Shorthand              | Equivalent `type` | Default formatting                                         |
| ---------------------- | ----------------- | ---------------------------------------------------------- |
| `"indicator"`          | `'any'`           | As-is                                                      |
| `"indicator-text"`     | `'text'`          | As string                                                  |
| `"indicator-number"`   | `'number'`        | Rounded to `decimalPos` decimal places                     |
| `"indicator-percent"`  | `'percent'`       | Multiplied by 100, appended `%`                            |
| `"indicator-date"`     | `'date'`          | Formatted with `pattern` (default `'yyyy-MM-dd'`)          |
| `"indicator-time"`     | `'time'`          | Formatted with `pattern` (default `'HH:mm:ss'`)            |
| `"indicator-datetime"` | `'datetime'`      | Formatted with `pattern` (default `'yyyy-MM-dd HH:mm:ss'`) |

---

## Slots

| Slot              | Description                 |
| ----------------- | --------------------------- |
| `icon`            | Icon display (left of cap)  |
| `cap`             | Label text                  |
| `value` (default) | Value display               |
| `unit`            | Unit label (right of value) |

---

## Instance methods

Inherits all `AbstractInputElement` methods, plus:

| Method                       | Description                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `indicator.usePlaceholder()` | Display the `placeholder` text when value is null/undefined. Called automatically by `setValue`. |

---

## Examples

### Metrics in a reply

`valueStates` derives a state from the value; `color.stateMap` gives it a semantic color, and `value.color.primary` applies that color to the value.

<!-- generated-reply-demo:metrics:start -->

````text
```text jamll-content
{ type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284, styles: ['indicator.bigicon'] }
{ type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;late:error)', 'value.color.primary'] }
{ type: 'indicator-number', icon: '↩️', cap: 'Returns', value: 37, unit: 'this week', valueStates: { good: 'value<20', watch: 'value<50', high: 'value>=50' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;high:error)', 'value.color.primary', 'indicator.unit.color.accent'] }
```
````

<!-- generated-reply-demo:metrics:end -->

### Metric cards in a reply

`type: 'zestBento'` wraps metric cards in a full-width `layout.autoalign` + `group.bento` container, while `type: 'zestKpi'` expands to a flush-left `indicator-number` card (`indicator.trailingIcon`, `indicator.vertical`, `indicator.lefted`, `value.major()`, `cap.main(0.75)`, `value.grouped`, `padding:l` and `overflow:visible`; use `type: 'zestKpi-percent'` for percentage tiles or `variant: 'neutral'` to switch the value ink from primary to neutral). Each card adds a muted sub-caption via `type: 'zestSub'` (`slot: 'layer'` with `indicator.sub` and `cap.sub` below the value, or `variant: 'above'` to place a row between the caption and the value).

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

One featured figure: `type: 'zestHero'` (`indicator.vertical` with `indicator.bigicon`, `value.major()`, `cap.main(0.75)`, `value.color.primary` and `value.grouped`) stacks icon, caption and value, centred.

<!-- generated-reply-demo:heroStat:start -->

````text
```text jamll-content
{ type: 'zestHero', icon: '💧', cap: 'Water saved this month', value: 2480, unit: 'litres' }
    { type: 'zestSub', cap: 'About 16 full baths' }
```
````

<!-- generated-reply-demo:heroStat:end -->

Key-value facts: `type: 'zestKv'` (`indicator.inline` with full-width rows by default, an aligned responsive key column, hairline row dividers, and `value.color.primary`) pairs each caption and value cleanly across rows and stacks vertically in narrow containers (`<= 20rem`); pass `itemWidth` (e.g. `itemWidth: '15rem'`) to cap row width explicitly.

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

A stat card stacks caption, a large neutral figure (`zestKpi` with `variant: 'neutral'`) and a directional change pill (`zestDelta`, which expands to `slot: 'layer'`, `indicator.delta`, `valueStates` and `color.stateMap(good:success;bad:error)`). `zestDelta` defaults to `indicator-percent` where higher is better (`better: 'down'` flips `good`/`bad` thresholds for lower-is-better metrics, and `type: 'zestDelta-number'` switches to unit deltas; `indicator.delta` attaches `icon.arrow`, adds a leading `+` for positive numbers, orders `[arrow] [+value][unit] [cap]` inline, and styles the pill in a unified semantic tint).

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

For a background KPI sparkline, place a child with `type: 'zestSparkline'` (while `usage: 'sparkline'` and `usage: 'backdropChart'` for bar or custom backdrops remain available; JAMLL data lines infer `chart-line` directly) instead of `layer.chart`.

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

For side-by-side option or plan comparisons with a single recommended choice, use `type: 'zestPick'` (with optional `ribbon: 'BEST VALUE'` / `'RECOMMENDED'`, which adds `layer.ribbon.corner` to a neutral KPI tile):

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

Tags added via `{ type: 'zestChips', slot: 'layer' }` (`tags` with `showCount: false` and `tags.chip`, automatically laid out as a sub-row inside `jam-indicator`) list what stands behind the number.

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

For approval or release-gate verdicts, `{ type: 'zestVerdict', stamp: 'APPROVED', color: 'success' }` (or `'error'`) pre-reserves stamp clearance (`min-width:15rem`, `min-height:9.5rem`, `overflow:visible`, `align-content:end`) and attaches `layer.ribbon.stamp`. All `layer.ribbon.*` ornaments stay pointer-transparent by default and accept an optional `onclick(e, ribbonEl)` hook (enabling click and `Enter`/`Space` activation without bubbling to the host) when interactive corner actions are needed.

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

### KPI card with percent formatting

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

### Reactive date/time display with placeholder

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

### Conditional state coloring with `valueStates`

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

Because `descStyles` is declared on the indicator itself, `:scope[state=...]` targets the indicator host. Do not combine `valueStates` with `states`; use a parent selector such as `indicator[state=pass]` only when the styles belong to an ancestor.

### Tweening animation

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

## Notes

-   Use `placeholder` to show a fallback when there's no value yet.
-   `indicator.tweening.dial` style applies an odometer-style number animation.
-   `indicator.bigicon` style enlarges the icon and stacks icon/cap/value vertically.

---

### Local clock variants with live interval

`indicator.clock` displays the browser's local time. The following variants share the same current timestamp; `jam.bindInterval()` ties updates to each element's lifetime. A fixed timestamp offset does not provide named-time-zone or daylight-saving handling.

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
