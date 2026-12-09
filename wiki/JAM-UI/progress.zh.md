# progress

[English](progress.md)

**类：** `PeachProgress` · **类型：** `"progress"` · **继承：** `AbstractInputElement`

基于原生 `<progress>` 元素的进度条。支持 `0` 到 `1` 的数值，或类似 `"75%"` 的百分比字符串。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "progress",
    "cap": "Upload Progress",
    "value": 0.6,
    "formatter": "(v) => `${Math.round(v * 100)}%`"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的全部参数，包括 `value`、`defaultValue`、`formatter`、`rules` 以及状态机。

| 参数            | 类型                | 默认值  | 说明                                                                                    |
| --------------- | ------------------- | ------- | --------------------------------------------------------------------------------------- |
| `value`         | `number \| string`  | —       | 进度值：`0`–`1`（如 `0.75`）或百分比字符串（如 `"75%"`）。                              |
| `indeterminate` | `boolean`           | `false` | 通过移除原生 `value` 属性来显示未知进度；已保存的数值会被保留，并在恢复确定模式时还原。 |
| `cap`           | `string`            | —       | 进度条上方的标签文本。                                                                  |
| `formatter`     | `(value) => string` | —       | 将值转换为显示文本（作为 `formatted` 属性呈现在 `<progress>` 上）。                     |

---

## 数值格式

<a id="value-format"></a>

| 输入                 | 含义       |
| -------------------- | ---------- |
| `0.75`               | 75%        |
| `"75%"`              | 75%        |
| `0`                  | 0%         |
| `1`                  | 100%       |
| `null` / `undefined` | 按 0% 处理 |

数值在显示前会被钳制在 `[0, 1]` 范围内。

---

## CSS 变量

<a id="css-variables"></a>

该元素会在自身设置两个 CSS 自定义属性：

| 变量         | 值                                            |
| ------------ | --------------------------------------------- |
| `--p-val`    | 以 `%` 字符串表示的当前百分比（例如 `"75%"`） |
| `--p-factor` | `100 / percentage`（适用于反向缩放）          |

---

## 实例方法

<a id="instance-methods"></a>

继承 `AbstractInputElement` 的全部方法，并额外提供：

| 方法                           | 说明                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------- |
| `progress.setContent(content)` | 手动设置内部 `<progress>` 元素上的 `formatted` 属性（适用于自定义显示文本）。 |

---

## 示例

<a id="examples"></a>

### 回复中的目标与预算进度

<a id="goals-budgets-in-a-reply"></a>

目标类进度条在完成前保持中性色（`value>=1` → `success`）；对于接近 `1` 表示风险的消耗上限（预算、配额），则应用警告/错误阈值。

<!-- generated-reply-demo:goalProgress:start -->

````text
```text jamll-content
{ type: 'container', style: { width: '100%' }, styles: ['layout.flex(direction:column)', 'group.bento', 'css(gap:m;padding:l;align-items:stretch)'] }
    { type: 'progress', cap: 'Running goal · 62 of 100 km', value: 0.62, valueStates: { done: 'value>=1' }, styles: ['color.stateMap(done:success)'] }
    { type: 'progress', cap: 'Storage quota · 71 of 128 GB', value: 0.55, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
    { type: 'progress', cap: 'Cloud budget · 940 of 1,000 USD', value: 0.94, valueStates: { ok: 'value<0.8', near: 'value<1', over: 'value>=1' }, styles: ['color.stateMap(ok:success;near:warn;over:error)'] }
```
````

<!-- generated-reply-demo:goalProgress:end -->

### 基础进度条

<a id="basic-progress-bar"></a>

```json jaml-playground
{
    "type": "progress",
    "cap": "Loading",
    "value": 0.35
}
```

### 通过 valueWatcher 实现响应式更新

<a id="reactive-via-valuewatcher"></a>

应用必须在该组件的 messenger 作用域内向 `uploadProgress` 发布数值型进度值。

```json
{
    "type": "progress",
    "cap": "Upload",
    "formatter": "(v) => `${Math.round(v * 100)}%`",
    "valueWatcher": "uploadProgress"
}
```

### 使用百分比字符串

<a id="from-percentage-string"></a>

```javascript jaml-playground
export default {
    type: 'progress',
    cap: 'Completion',
    value: '65%'
};
```

### 与指示器和输入框联动

<a id="linked-with-indicator-and-input"></a>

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

### 带状态着色的动态进度

<a id="dynamic-progress-with-state-coloring"></a>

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

## 注意事项

<a id="notes"></a>

-   该元素内部使用原生 `<progress max="100">`，将 `0–1` 范围的值映射到 `0–100`。
-   `formatter` 的输出保存在 `<progress>` 元素的 `formatted` 属性中，可用于 CSS `attr()` 显示技巧。
-   `valueStates` 根据进度值派生进度状态，而 `color.stateMap` 将该状态映射为强调色。不要将 `valueStates` 与 `states` 混用。
