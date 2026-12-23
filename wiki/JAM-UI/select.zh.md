# select

[English](select.md)

**类：** `SugarcaneSelect` · **类型：** `"select"` · **继承自：** `AbstractOptionElement`

下拉选择器，支持 `<optgroup>` 分组、可配置的占位项，以及单选/多选模式。如需支持搜索的单选下拉框，请使用内置的 [`combobox`](../JAML/component.zh.md#built-in-registered-components) 组件。

| 类型简写            | 行为                           |
| ------------------- | ------------------------------ |
| `"select"`（默认）  | 单选                           |
| `"select-checkbox"` | 多选；添加原生 `multiple` 属性 |

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "select",
    "cap": "Country",
    "data": [
        { "name": "USA", "value": "us" },
        { "name": "China", "value": "cn" },
        { "name": "France", "value": "fr" }
    ],
    "defaultValue": "us"
}
```

---

## 参数

<a id="params"></a>

对于外部标签文本，请使用 `optionTextPolicy: 'literal'` 并在可用时保持 `autoTip` 关闭。有关文本模板作用域和受信任元数据限制，请参阅共享的[字面量外部标签契约](./JAM-UI.zh.md#literal-external-labels)。

继承 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的全部参数。

| 参数          | 类型                | 默认值                        | 说明                                                                                                    |
| ------------- | ------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `placeholder` | `string \| boolean` | 本地化的 `select.placeholder` | 下拉列表顶部的占位选项（英文为 `Select an option`，中文为 `--请选择--`）。传入 `false` 或 `''` 可隐藏。 |

---

## 插槽

<a id="slots"></a>

继承 `Templates.label` 的全部插槽（`label`、`icon`、`cap`）。无元素专属插槽。

---

## 示例

<a id="examples"></a>

### 带分组的选项

<a id="options-with-groups"></a>

在选项上使用 `group` 字段以创建 `<optgroup>` 分组：

```json jaml-playground
{
    "type": "select",
    "cap": "Location",
    "data": [
        { "name": "New York", "value": "ny", "group": "North America" },
        { "name": "Los Angeles", "value": "la", "group": "North America" },
        { "name": "Paris", "value": "par", "group": "Europe" },
        { "name": "London", "value": "lon", "group": "Europe" }
    ]
}
```

### 复选框多选

<a id="multi-select-with-checkboxes"></a>

```json jaml-playground
{
    "type": "select-checkbox",
    "cap": "Permissions",
    "data": [
        { "name": "Read", "value": "read" },
        { "name": "Write", "value": "write" },
        { "name": "Admin", "value": "admin" }
    ],
    "defaultValue": ["read"]
}
```

### 远程数据源

<a id="remote-data-source"></a>

使用此集成方式前，请先提供包含下拉选项数据的 `assets/appTypes.json` 文件。

```json
{
    "type": "select",
    "cap": "App Type",
    "dataUrl": "assets/appTypes.json",
    "defaultValue": "1"
}
```

### 数据监听（响应式选项）

<a id="data-watcher-reactive-options"></a>

应用程序必须在该组件的 messenger 作用域内向 `categoryList` 发布选项数据。

```json
{
    "type": "select",
    "cap": "Category",
    "tip": "Loaded from messenger data",
    "dataWatcher": "categoryList"
}
```

### 禁用占位项与自定义样式

<a id="disabled-placeholder-and-custom-styles"></a>

```json jaml-playground
{
    "type": "select",
    "cap": "Tags",
    "placeholder": false,
    "styles": ["size.fullwidth"],
    "data": [
        { "name": "Urgent", "value": "urgent", "color": "red" },
        { "name": "Normal", "value": "normal", "color": "blue" }
    ]
}
```

---

## 说明

<a id="notes"></a>

对于没有可见标题的 `select`，请在更新后的开发运行时中通过宿主 `attrs` 提供无障碍名称。有关受限转发契约以及旧版构建包中通过 `oninit` 直接处理的回退方案，请参阅[原生输入代理命名](JAM-UI.zh.md#naming-native-input-agents)。

-   当选中某个选项时，会切换 `jam-has-value` CSS 类。
-   在多选模式（`"select-checkbox"`）下，`<select>` 元素会获得原生 `multiple` 属性，且占位项会自动隐藏。
