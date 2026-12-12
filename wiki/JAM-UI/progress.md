# progress

[中文](progress.zh.md)

**Class:** `PeachProgress` · **Type:** `"progress"` · **Extends:** `AbstractInputElement`

A progress bar backed by a native `<progress>` element. Accepts values from `0` to `1` or percentage strings like `"75%"`.

---

## JAML usage

```json jaml-playground
{
    "type": "progress",
    "cap": "Upload Progress",
    "value": 0.6,
    "formatter": "(v) => `${Math.round(v * 100)}%`"
}
```

---

## Params

Inherits all params from [AbstractInputElement](./JAM-UI.md#section-2--abstractinputelement), including `value`, `defaultValue`, `formatter`, `rules`, and the state machine.

| Param           | Type                | Default | Description                                                                                                                            |
| --------------- | ------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `value`         | `number \| string`  | —       | Progress value: `0`–`1` (e.g. `0.75`) or percent string (e.g. `"75%"`).                                                                |
| `indeterminate` | `boolean`           | `false` | Show unknown progress by removing the native value attribute; the stored value is retained and restored when determinate mode resumes. |
| `cap`           | `string`            | —       | Label text above the bar.                                                                                                              |
| `formatter`     | `(value) => string` | —       | Transform value for display text (shown as `formatted` attribute on progress).                                                         |

---

## Value format

| Input                | Meaning       |
| -------------------- | ------------- |
| `0.75`               | 75%           |
| `"75%"`              | 75%           |
| `0`                  | 0%            |
| `1`                  | 100%          |
| `null` / `undefined` | Treated as 0% |

The value is clamped to `[0, 1]` before display.

---

## CSS variables

The element sets two CSS custom properties on itself:

| Variable     | Value                                           |
| ------------ | ----------------------------------------------- |
| `--p-val`    | Current percentage as `%` string (e.g. `"75%"`) |
| `--p-factor` | `100 / percentage` (useful for inverse scaling) |

---

## Instance methods

Inherits all `AbstractInputElement` methods, plus:

| Method                         | Description                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `progress.setContent(content)` | Manually set the `formatted` attribute on the internal `<progress>` element (useful for custom display text). |

---

## Examples

### Goals & budgets in a reply

Stack related progress rows inside `{ type: 'zestBento', variant: 'stack' }` (a single-column `minmax(0,1fr)` `group.bento` grid with wrapping child captions). Keep goal bars neutral until completion (`value>=1` → `success`); apply warning/error thresholds to consumption limits (budgets, quotas) where approaching `1` is bad.

<!-- generated-reply-demo:goalProgress:start -->

````text
```text jamll-content
{ type: 'zestBento', variant: 'stack' }
    { type: 'progress', cap: 'Running goal · 62 of 100 km', value: 0.62, valueStates: { done: 'value>=1' }, styles: ['color.stateMap(done:success)'] }
    { type: 'progress', cap: 'Storage quota · 71 of 128 GB', value: 0.55, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
    { type: 'progress', cap: 'Cloud budget · 940 of 1,000 USD', value: 0.94, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
```
````

<!-- generated-reply-demo:goalProgress:end -->

### Basic progress bar

```json jaml-playground
{
    "type": "progress",
    "cap": "Loading",
    "value": 0.35
}
```

### Reactive via valueWatcher

The application must publish a numeric progress value to `uploadProgress` in this component’s messenger scope.

```json
{
    "type": "progress",
    "cap": "Upload",
    "formatter": "(v) => `${Math.round(v * 100)}%`",
    "valueWatcher": "uploadProgress"
}
```

### From percentage string

```javascript jaml-playground
export default {
    type: 'progress',
    cap: 'Completion',
    value: '65%'
};
```

### Linked with indicator and input

```json jaml-playground
{
    "type": "container",
    "vars": { "threshold": 0.35 },
    "components": [
        {
            "type": "indicator",
            "cap": "Threshold",
            "unit": "%",
            "formatter": "(v) => (v * 100).toFixed(1)",
            "valueWatcher": "threshold"
        },
        {
            "type": "progress",
            "cap": "Progress",
            "valueWatcher": "threshold"
        },
        {
            "type": "input-number",
            "cap": "Set Threshold",
            "step": 0.01,
            "defaultValue": 0.35,
            "valueKey": "threshold"
        }
    ]
}
```

### Dynamic progress with state coloring

```javascript jaml-playground
export default {
    type: 'container',
    vars: { progress: 0 },
    components: [
        {
            type: 'progress',
            cap: 'Task Progress',
            valueWatcher: 'progress',
            formatter: '(v) => `${Math.round(v * 100)}%`',
            styles: ['color.stateMap({colors:{idle:"hsl(0 0% 50%)",slow:"hsl(39 100% 50%)",fast:"hsl(120 100% 25%)",done:"hsl(240 100% 50%)"}})'],
            valueStates: {
                idle: (value) => value <= 0,
                slow: (value) => value > 0 && value < 0.33,
                fast: (value) => value >= 0.33 && value < 1,
                done: (value) => value >= 1
            }
        },
        {
            type: 'button',
            cap: 'Simulate Progress',
            onclick: function () {
                if (this.progressTimer != null) {
                    return;
                }
                this.vars.progress = 0;
                this.progressTimer = window.setInterval(() => {
                    this.vars.progress = Math.min(this.vars.progress + 0.1, 1);
                    if (this.vars.progress >= 1) {
                        window.clearInterval(this.progressTimer);
                        this.progressTimer = null;
                    }
                }, 500);
            },
            on: {
                unmount() {
                    window.clearInterval(this.progressTimer);
                    this.progressTimer = null;
                }
            }
        }
    ]
};
```

---

## Notes

-   The element uses a native `<progress max="100">` internally, mapping the `0–1` value to `0–100`.
-   `formatter` output is stored in the `formatted` attribute on the `<progress>` element, available for CSS `attr()` display tricks.
-   `valueStates` derives the progress state from its value, while `color.stateMap` maps that state to an accent color. Do not combine `valueStates` with `states`.
