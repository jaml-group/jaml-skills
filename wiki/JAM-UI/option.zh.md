# option

[English](option.md)

**类：** `OsteenOption` · **类型：** `"option"` · **继承：** `AbstractElement`

声明式子选项条目。将 `<jam-option>` 元素放置在基于选项的父元素（例如 `select`、`options`、`buttongroup`）内部，即可通过 HTML 属性而非 `data` 数组来定义选项。

`OsteenOption` 是一个 `ghostElement`——自身不产生可见渲染。父元素会读取其属性以构建选项条目。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "select",
    "cap": "Color",
    "components": [
        { "type": "option", "name": "Red", "value": "red" },
        { "type": "option", "name": "Green", "value": "green" },
        { "type": "option", "name": "Blue", "value": "blue" }
    ]
}
```

---

## 参数

<a id="params"></a>

`<jam-option>` 元素上的所有属性都会被父元素读取为选项字段。

| 参数      | 类型                | 说明                                             |
| --------- | ------------------- | ------------------------------------------------ |
| `name`    | `string`            | **（必填）** 选项显示标签                        |
| `value`   | `any`               | 选项选中值                                       |
| `group`   | `string`            | 该选项所属分组名称（生成 optgroup 或可折叠分组） |
| `checked` | `boolean`           | 预选中该选项                                     |
| `hide`    | `boolean \| 'auto'` | 隐藏该选项                                       |
| `color`   | `ColorType`         | 选项颜色                                         |
| `icon`    | `string`            | 选项图标                                         |
| `tip`     | `string`            | 悬浮提示文本                                     |
| `attrs`   | `string`（JSON）    | 以 JSON 字符串形式提供的额外属性                 |

`option` 属性（`el.option`）返回由这些属性组装而成的 `ElementOption` 对象。

---

## 声明式 HTML 用法

<a id="declarative-html-usage"></a>

`OsteenOption` 也可以作为原生 HTML 元素直接用在选项父元素内：

```html
<jam-select cap="Language">
    <jam-option name="English" value="en"></jam-option>
    <jam-option name="Chinese" value="zh"></jam-option>
    <jam-option name="French" value="fr"></jam-option>
</jam-select>
```

---

## 示例

<a id="examples"></a>

### 下拉选择框中的基础选项列表

<a id="basic-option-list-in-a-select"></a>

```json jaml-playground
{
    "type": "select",
    "cap": "Country",
    "components": [
        { "type": "option", "name": "USA", "value": "us", "icon": "🇺🇸" },
        { "type": "option", "name": "China", "value": "cn", "icon": "🇨🇳" },
        { "type": "option", "name": "Japan", "value": "jp", "icon": "🇯🇵" },
        { "type": "option", "name": "UK", "value": "uk", "icon": "🇬🇧" }
    ]
}
```

### 带分组与默认选中的选项

<a id="options-with-groups-and-pre-checked-value"></a>

```json jaml-playground
{
    "type": "select",
    "cap": "Settings",
    "strict": true,
    "components": [
        { "type": "option", "name": "Notifications", "value": "notif", "group": "General" },
        { "type": "option", "name": "Privacy", "value": "priv", "group": "General", "checked": true },
        { "type": "option", "name": "Theme", "value": "theme", "group": "Appearance" },
        { "type": "option", "name": "Language", "value": "lang", "group": "Appearance" }
    ]
}
```

### 带额外属性的选项

<a id="options-with-extra-attributes"></a>

```json jaml-playground
{
    "type": "checkbox",
    "cap": "Features",
    "components": [
        {
            "type": "option",
            "name": "Export CSV",
            "value": "csv",
            "tip": "Download data as CSV file",
            "attrs": "{\"data-format\":\"text/csv\"}"
        },
        {
            "type": "option",
            "name": "Export JSON",
            "value": "json",
            "tip": "Download data as JSON",
            "attrs": "{\"data-format\":\"application/json\"}"
        }
    ]
}
```

### 混合数据与声明式选项

<a id="mixed-data-and-declarative-options"></a>

`OsteenOption` 子元素会与 `data` 数组中的选项合并。两种来源会在父元素中组合：

```json jaml-playground
{
    "type": "select",
    "cap": "Priority",
    "data": [{ "name": "High", "value": 3 }],
    "components": [
        { "type": "option", "name": "Low", "value": 1 },
        { "type": "option", "name": "Medium", "value": 2 },
        { "type": "option", "name": "High", "value": 3 }
    ]
}
```

---

## 注意事项

<a id="notes"></a>

-   `option` 属性会返回由元素属性构建的 `ElementOption` 对象。
-   如果未设置 `name`，该元素会被忽略。
-   选项类父元素通过 `childadded` 检测 `OsteenOption` 子元素，并自动更新其数据。
