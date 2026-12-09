# button-group

[English](button-group.md)

**类：** `BlackberryButtonGroup` · **类型：** `"buttongroup"` · **继承自：** `OliveOptions`（`AbstractOptionElement`）

一组横向排列的按钮，其中每个选项渲染为一个 `BananaButton`。普通的 `"buttongroup"` 默认采用 `checkType: "none"`；需要互斥单选时请使用 `"buttongroup-radio"`，需要多选时请使用 `"buttongroup-checkbox"`。`"buttongroup-ghost"` 和 `"buttongroup-outline"` 等视觉子类型本身不会启用选择功能；需要时可通过 `"buttongroup-ghostradio"` 或 `"buttongroup-outlineradio"` 组合样式与选择模式。

`buttongroup-radio` 拥有互斥选择行为、选中值以及勾选状态。其原生按钮样式本身即可清晰呈现已选中状态。`check.*` 样式仅作为可选的替代或增强表现；它既不会创建选择能力，也不会将下划线样式变成完整的标签页交互。如需将选择状态发布给监听的内容所有者，请参阅[选择与内容](../JAML/state-and-data.zh.md#selection-and-content)。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "buttongroup-radio",
    "cap": "View Mode",
    "data": [
        { "name": "List", "value": "list", "icon": "☰" },
        { "name": "Grid", "value": "grid", "icon": "⊞" },
        { "name": "Chart", "value": "chart", "icon": "📊" }
    ],
    "defaultValue": "list",
    "valueKey": "viewMode"
}
```

---

## 参数

<a id="params"></a>

对于外部标签文本，请使用 `optionTextPolicy: 'literal'` 并在可用时保持 `autoTip` 关闭。有关文本模板作用域和受信任元数据限制，请参阅共享的[字面量外部标签契约](./JAM-UI.zh.md#literal-external-labels)。

继承 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的全部参数。

| 参数           | 类型              | 默认值                  | 说明                                           |
| -------------- | ----------------- | ----------------------- | ---------------------------------------------- |
| `data`         | `ElementOption[]` | `[]`                    | 按钮选项列表。每个条目都会渲染为一个按钮。     |
| `value`        | `any \| any[]`    | —                       | 当前选中的值。                                 |
| `defaultValue` | `any \| any[]`    | —                       | 预选的默认值。                                 |
| `chooseAll`    | `boolean`         | `true`（checkbox 模式） | 显示“全选”切换项。在 checkbox 模式下自动启用。 |
| `autoTip`      | `boolean`         | `false`                 | 根据每个选项的名称和值自动生成提示文本。       |

**可用子类型：** `radio`（显式单选）、`checkbox` / `multi`（多选）、`ghost` / `outline`（透明或描边样式）、`ghostcheckbox` / `ghostradio` / `outlinecheckbox` / `outlineradio`（样式与模式组合）。

---

## ElementOption 字段

<a id="elementoption-fields"></a>

| 字段     | 说明                   |
| -------- | ---------------------- |
| `name`   | 按钮标签文本           |
| `value`  | 选中值                 |
| `icon`   | 按钮图标               |
| `color`  | 按钮强调色             |
| `styles` | 应用于该按钮的附加样式 |
| `attrs`  | 按钮 DOM 上的额外属性  |
| `tip`    | 提示文本               |
| `hide`   | 隐藏该选项             |

---

## 示例

<a id="examples"></a>

### 单选（radio）

<a id="single-select-radio"></a>

```json jaml-playground
{
    "type": "buttongroup-radio",
    "cap": "Size",
    "data": [
        { "name": "S", "value": "s" },
        { "name": "M", "value": "m" },
        { "name": "L", "value": "l" },
        { "name": "XL", "value": "xl" }
    ],
    "defaultValue": "m",
    "valueKey": "size"
}
```

### 多选（checkbox）

<a id="multi-select-checkbox"></a>

```json jaml-playground
{
    "type": "buttongroup-checkbox",
    "cap": "Tags",
    "chooseAll": true,
    "data": [
        { "name": "New", "value": "new" },
        { "name": "Popular", "value": "popular" },
        { "name": "On Sale", "value": "sale" }
    ],
    "valueKey": "filters"
}
```

### 幽灵样式单选按钮

<a id="ghost-style-single-select-buttons"></a>

```json jaml-playground
{
    "type": "buttongroup-ghostradio",
    "cap": "Platform",
    "data": [
        { "name": "Windows", "value": "win", "icon": "⊞" },
        { "name": "macOS", "value": "mac", "icon": "🍎" },
        { "name": "Linux", "value": "nix", "icon": "🐧" }
    ],
    "defaultValue": "mac",
    "valueKey": "platform"
}
```

### 彩色选中状态

<a id="colored-selection"></a>

```json jaml-playground
{
    "type": "buttongroup-radio",
    "data": [
        { "name": "Success", "value": "success", "color": "green" },
        { "name": "Warning", "value": "warning", "color": "orange" },
        { "name": "Error", "value": "error", "color": "red" }
    ],
    "defaultValue": "warning",
    "valueKey": "alertLevel"
}
```

---

## 说明

<a id="notes"></a>

-   请显式指定选择子类型。设置 `defaultValue` 或 `valueKey` 不会将普通的 `buttongroup` 自动切换为 radio 模式。
-   在 `radio` 模式下，选中的按钮内部会渲染一个处于勾选状态的 input 元素。
-   在 `checkbox` / `multi` 模式下，每个按钮内部都会包含一个复选框 input 元素。
-   在 checkbox 模式下，`chooseAll` 参数会在列表顶部添加一个总控全选切换选项。
-   生成的原生 input 元素遵循[共享的选项监听器/CSP 契约](./JAM-UI.zh.md#generated-options-and-csp)。按钮宿主的键盘交互行为见 [button](./button.zh.md#focused-keyboard-activation)；它不会额外添加完整的按钮组导航或 ARIA 模式。
