# timepicker

[English](timepicker.md)

**类：** `TangerineTimePicker` · **类型：** `"timepicker"` · **继承自：** `AbstractInputElement`

使用浏览器原生 `<input type="time">` 界面的时间输入控件，支持可配置的格式模式。值支持 `'HH:mm'` 字符串或数字时间戳。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "timepicker",
    "cap": "Start Time",
    "defaultValue": "09:00"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的全部参数。

| 参数      | 类型     | 默认值    | 说明                                                                                     |
| --------- | -------- | --------- | ---------------------------------------------------------------------------------------- |
| `pattern` | `string` | `'HH:mm'` | 赋值时用于转换数字时间戳的格式模式。请使用原生时间格式语法，例如 `HH:mm` 或 `HH:mm:ss`。 |

---

## 插槽

<a id="slots"></a>

| 插槽    | 说明                                                   |
| ------- | ------------------------------------------------------ |
| `label` | 通过 `Templates.label` 渲染的标签区域（图标 + 标题）。 |
| `value` | 值显示插槽（由 `AbstractInputElement` 自动填充）。     |

---

## 值处理

<a id="value-handling"></a>

-   接受 `'HH:mm'` 字符串值或数字时间戳（自纪元起的毫秒数）。
-   数字值会通过 `formatTime(new Date(value), pattern)` 进行转换。
-   转换后的字符串会赋给原生输入框并存储为组件值；已有的字符串会原样透传。请使用浏览器支持的时间语法（如 `HH:mm` 或 `HH:mm:ss`）。不兼容的格式模式可能导致原生控件显示为空。
-   读取 `getValue()` 时不会再次应用 `pattern`。原生展示形式和精度取决于浏览器及输入框配置。

---

## 示例

<a id="examples"></a>

### 带默认值的基础时间选择器

<a id="basic-time-picker-with-default-value"></a>

```json jaml-playground
{
    "type": "timepicker",
    "cap": "Meeting Time",
    "defaultValue": "09:00"
}
```

### 带秒格式

<a id="with-seconds-format"></a>

```json jaml-playground
{
    "type": "timepicker",
    "cap": "Timestamp",
    "pattern": "HH:mm:ss",
    "defaultValue": "14:30:00"
}
```

### 将当前时间设为默认值

<a id="current-time-as-default"></a>

```json jaml-playground
{
    "type": "timepicker",
    "cap": "Current Time",
    "defaultValue": "()=>Date.now()"
}
```

### 容器中的日期与时间组合

<a id="date--time-pair-in-a-container"></a>

```json jaml-playground
{
    "type": "container",
    "cap": "Appointment",
    "components": [
        {
            "type": "datepicker",
            "cap": "Date",
            "defaultValue": "()=>Date.now()"
        },
        {
            "type": "timepicker",
            "cap": "Time",
            "defaultValue": "()=>Date.now()"
        }
    ]
}
```

### 带校验规则

<a id="with-validation-rules"></a>

```json jaml-playground
{
    "type": "timepicker",
    "cap": "Start Time",
    "rules": {
        "required": true,
        "triggers": ["blur"]
    }
}
```

---

## 注意事项

<a id="notes"></a>

-   使用浏览器原生时间选择器——外观因浏览器和平台而异。
-   如果 `value` 是数字时间戳，将通过 `formatTime()` 转换；非数字值会原样传给原生输入框。
-   `pattern` 默认为 `'HH:mm'`。如需秒级精度，请使用 `HH:mm:ss`。
