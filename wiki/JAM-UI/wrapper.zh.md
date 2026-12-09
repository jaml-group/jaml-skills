# wrapper

[English](wrapper.md)

**类：** `WalnutWrapper` · **类型：** `"wrapper"` · **继承自：** `CoconutContainer`

带标题行（`icon` + `cap` + `extra`）与默认主体插槽的标签化容器，适用于在标题下对多个元素进行分组，并支持通过类型简写指定布局子类型。

| 类型简写             | `type`       | 行为                                                |
| -------------------- | ------------ | --------------------------------------------------- |
| `"wrapper"`（默认）  | —            | 标准带标题包装器                                    |
| `"wrapper-vertical"` | `"vertical"` | 应用 `Styles.wrapper.vertical` 实现垂直堆叠         |
| `"wrapper-foldable"` | `"foldable"` | 点击标题栏或按 Enter / Space 可折叠或展开主体内容。 |

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "wrapper",
    "cap": "User Profile",
    "icon": "user",
    "components": [
        { "type": "input", "cap": "Name", "valueKey": "name" },
        { "type": "input", "cap": "Email", "valueKey": "email" }
    ]
}
```

---

## 参数

<a id="params"></a>

继承 [CoconutContainer](./container.zh.md) 与 [AbstractElement](./JAM-UI.zh.md#section-1--abstractelement) 的全部参数。

| 参数     | 类型      | 默认值  | 说明                                                                                                                                                                                      |
| -------- | --------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`   | `string`  | —       | 使用 `"wrapper-vertical"` 自动应用垂直布局样式，或使用 `"wrapper-foldable"` 创建可折叠分组。若用于应用级集合，请设置 `stylize: "list"` 并为子项设置 `stylize: "item"`，布局样式单独选择。 |
| `folded` | `boolean` | `false` | `"wrapper-foldable"` 的初始/当前折叠状态。为 `true` 时仅标题行保持可见（`jam-folded`、`aria-expanded="false"`）。                                                                         |

### 实例方法与事件（`wrapper-foldable`）

<a id="instance-methods-and-events-wrapper-foldable"></a>

-   `wrapper.toggleFold(force?)` —— 返回切换后的状态，并在状态发生变化时派发携带 `detail.folded` 的 `foldchange` 事件。直接给 `folded` 赋值不会触发事件。
-   `Styles.wrapper.foldable(folded?, framed?)` —— 将可折叠样式应用到带标题的包装器。将 `framed` 设为 `false` 可使用无边框的朴素标题栏。

---

## 插槽

<a id="slots"></a>

| 插槽      | 说明                 |
| --------- | -------------------- |
| `icon`    | 标题行中的图标。     |
| `cap`     | 标题行中的标题文本。 |
| `default` | 主体内容（子元素）。 |

---

## 示例

<a id="examples"></a>

### 标准带标题分组

<a id="standard-labeled-section"></a>

```json jaml-playground
{
    "type": "wrapper",
    "cap": "Account Settings",
    "icon": "settings",
    "components": [
        { "type": "input", "cap": "Full Name", "valueKey": "fullName" },
        { "type": "input", "cap": "Email", "valueKey": "email" },
        { "type": "switch", "cap": "Email notifications", "defaultValue": true }
    ]
}
```

### 按钮行（水平排列）

<a id="button-row-horizontal"></a>

```json jaml-playground
{
    "type": "wrapper",
    "styles": ["size.fullwidth", "wrapper.buttonwrapper"],
    "components": [
        { "type": "button", "cap": "Reset", "usage": "reset" },
        { "type": "button", "cap": "Clear", "usage": "clear" },
        { "type": "button-cta", "cap": "Submit" }
    ]
}
```

### 带 list/item 角色的重复集合

<a id="repeated-collection-with-listitem-roles"></a>

```json jaml-playground
{
    "type": "wrapper",
    "cap": "Recent Items",
    "stylize": "list",
    "styles": ["layout.flex(direction:column)"],
    "vars": {
        "items": [
            { "id": "alpha", "name": "Alpha" },
            { "id": "beta", "name": "Beta" }
        ]
    },
    "components": [{ "type": "label", "stylize": "item", "buildFor": "item in items", "key": "id", "cap": "{{item.name}}" }]
}
```

### 可折叠分组

<a id="foldable-section"></a>

```json jaml-playground
{
    "type": "wrapper-foldable",
    "cap": "Advanced options",
    "folded": true,
    "components": [
        { "type": "input", "cap": "Timeout (ms)", "value": "30000" },
        { "type": "switch", "cap": "Retry on transient errors", "defaultValue": true }
    ]
}
```

### 垂直堆叠包装器

<a id="vertical-stacking-wrapper"></a>

```json jaml-playground
{
    "type": "wrapper-vertical",
    "cap": "Form Controls",
    "components": [
        { "type": "input", "cap": "Field 1" },
        { "type": "input", "cap": "Field 2" },
        { "type": "button", "cap": "Submit" }
    ]
}
```

### 仅显示图标（无 cap）

<a id="with-icon-only-no-cap"></a>

```json jaml-playground
{
    "type": "wrapper",
    "icon": "chart-bar",
    "components": [{ "type": "label", "cap": "Icon header with no text title" }]
}
```

### 卡片内的包装器

<a id="wrapper-inside-a-card"></a>

```json jaml-playground
{
    "type": "card",
    "cap": "Dashboard",
    "components": [
        {
            "type": "wrapper",
            "cap": "Analytics",
            "icon": "trending-up",
            "components": [{ "type": "chart-line" }]
        },
        {
            "type": "wrapper",
            "cap": "Controls",
            "components": [{ "type": "switch", "cap": "Auto-refresh", "defaultValue": true }]
        }
    ]
}
```

---

## 说明

<a id="notes"></a>

-   没有任何可见插槽内容或子元素的裸包装器不具备固有内容尺寸，在居中或收缩适应（shrink-to-fit）布局中可能会塌陷。请添加子元素或显式指定尺寸；如需独立的可见数值、文本标签或操作按钮，请使用 `indicator`、`label` 或 `button`。
-   `WalnutWrapper` 从 [container](container.zh.md#instance-methods-and-properties) 继承一次性初始 `isStable` Promise 及可重复触发的 `onstable` 回调。
-   `"wrapper-vertical"` 会自动应用垂直样式。`list`/`item` 角色仅提供集合及同级项的主题上下文；请按每项的实际用途选用原生子元素，并显式指定布局方式。
-   `wrapper.list` 和 `wrapper.orderedList` 仅添加历史兼容标记，不附带原生包装器样式，也不会生成项目符号、编号或选择能力。`element.list` 保留给 Markdown 渲染使用；文档类列表请直接以 Markdown 提供。
-   如需原生行级操作，请选用 [table](table.zh.md) 或 [tree](tree.zh.md)。[Show more](../Plugins/show-more.zh.md) 用于展开它们的已加载行，不能用于限制任意 `wrapper` 子元素。
-   当标题、图标和 `cap` 内容全部缺失时，包装器会自动收起其标题栏，以便主体内容占满可用布局空间。
