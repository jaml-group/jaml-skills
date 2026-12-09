# datepicker

[English](datepicker.md)

**类：** `DateDatePicker` · **类型：** `"datepicker"` · **继承自：** `AbstractInputElement`

使用浏览器内置日期选择器界面的原生日期输入控件。支持格式模式、时间戳转换和校验规则。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "datepicker",
    "cap": "Start Date",
    "pattern": "yyyy-MM-dd",
    "defaultValue": "()=>Date.now()",
    "valueKey": "startDate"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的全部参数。

| 参数           | 类型                           | 默认值         | 说明                                                                                                 |
| -------------- | ------------------------------ | -------------- | ---------------------------------------------------------------------------------------------------- |
| `value`        | `string \| number`             | —              | 选中的日期。接受日期字符串（`yyyy-MM-dd`）或数字时间戳（毫秒）。设置时会将时间戳转换为指定模式格式。 |
| `defaultValue` | `string \| number \| Function` | —              | 初始日期值。传入 `"()=>Date.now()"` 可使用当前日期。                                                 |
| `pattern`      | `string`                       | `'yyyy-MM-dd'` | 赋值为数字时间戳时使用的转换格式模式；请使用原生日期语法 `yyyy-MM-dd`。                              |
| `cap`          | `string`                       | —              | 输入框上方的标签文本。                                                                               |

---

## 值处理

<a id="value-handling"></a>

-   如果 `value` 是数字时间戳，将通过 `formatTime(new Date(value), pattern)` 转换。
-   字符串值会直接透传给原生输入框。浏览器要求格式为 `yyyy-MM-dd`；不兼容的转换结果或传入字符串可能导致原生控件显示为空。
-   `pattern` 仅在赋数字值时生效，读取 `getValue()` 时不会应用。当人类可读的日期显示需要与原生输入框的值不同时，请使用单独的显示格式化逻辑。

---

## 示例

<a id="examples"></a>

### 带校验的基础日期选择器

<a id="basic-date-picker-with-validation"></a>

```json jaml-playground
{
    "type": "datepicker",
    "cap": "Birthday",
    "rules": {
        "required": true,
        "min": "1900-01-01",
        "max": "2010-12-31",
        "triggers": ["blur", "valuechange"]
    },
    "valueKey": "birthday"
}
```

### 默认为今天

<a id="default-to-today"></a>

```json jaml-playground
{
    "type": "datepicker",
    "cap": "Report Date",
    "pattern": "yyyy-MM-dd",
    "defaultValue": "()=>Date.now()",
    "valueKey": "reportDate"
}
```

### 表单中的日期选择器

<a id="date-picker-in-a-form"></a>

```json jaml-playground
{
    "type": "container",
    "styles": ["layout.alignlabel", "layout.autoalign"],
    "components": [
        { "type": "datepicker", "cap": "Start", "rules": { "required": true }, "valueKey": "start" },
        { "type": "datepicker", "cap": "End", "rules": { "required": true, "min": "{{start}}" }, "valueKey": "end" },
        { "type": "button-cta", "cap": "Submit" }
    ]
}
```

---

## 注意事项

<a id="notes"></a>

-   原生日期选择器界面因浏览器和平台而异。
-   使用带 `min`/`max` 日期字符串的 `rules` 进行范围校验。
