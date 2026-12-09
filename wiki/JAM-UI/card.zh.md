# card

[English](card.md)

**类：** `CherryCard` · **类型：** `"card"` · **继承自：** `CoconutContainer`

包含标题区（图标 + 标题 + 扩展区域）和正文（默认插槽）区域的卡片组件。适用于内容块、面板和信息卡片。继承了容器行为，包括子元素监听与稳定状态检测。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "card",
    "cap": "User Summary",
    "icon": "👤",
    "components": [
        { "type": "indicator", "cap": "Name", "value": "Alice" },
        { "type": "indicator", "cap": "Role", "value": "Admin" },
        { "type": "indicator", "cap": "Score", "value": 98 }
    ]
}
```

---

## 参数

<a id="params"></a>

继承 [CoconutContainer](./container.zh.md) 与 [AbstractElement](./JAM-UI.zh.md) 的全部参数。

| 参数   | 类型     | 说明                                                     |
| ------ | -------- | -------------------------------------------------------- |
| `cap`  | `string` | 卡片标题文本，填充在 `label` 包裹容器内的 `cap` 插槽中。 |
| `icon` | `string` | 显示在标题行中的图标。                                   |

---

## 插槽

<a id="slots"></a>

| 插槽            | 说明                                                                               |
| --------------- | ---------------------------------------------------------------------------------- |
| `label`         | 包裹 `icon` + `cap` + `extra` 插槽                                                 |
| `icon`          | 标题中的图标                                                                       |
| `cap`           | 标题文本                                                                           |
| `extra`         | 标题行中的附加内容（例如操作按钮）。在子元素上设置 `slot="extra"` 即可放置到此处。 |
| default（正文） | 卡片正文内容                                                                       |
| `footer`        | 可选底部操作栏，通过细分隔线隔开（`part="footerslot"`）。为空时自动隐藏。          |

---

如需可关闭的卡片，可使用 [`interact.closable`](../Styles/interact.zh.md#entry-interact-closable) 提供原生扩展关闭控件；当关闭操作需要更改应用状态或请求确认时，请提供对应的回调。模态框的挂载、关闭和焦点要求由[模态框所有者](../utils.zh.md#jamrendermodalcontainer-option-config)负责。关于这些部分的组合用法，请参阅[文档组合](../JAML/purpose-and-composition.zh.md#one-document-reuses-button-and-card-parts)。

## 示例

<a id="examples"></a>

### 带指标的信息卡片

<a id="info-card-with-indicators"></a>

```json jaml-playground
{
    "type": "card",
    "cap": "Server Status",
    "icon": "🖥️",
    "components": [
        { "type": "indicator", "cap": "CPU", "value": "45%", "color": "hsl(120 100% 25%)" },
        { "type": "indicator", "cap": "Memory", "value": "72%", "color": "hsl(39 100% 50%)" },
        { "type": "indicator", "cap": "Disk", "value": "28%", "color": "hsl(240 100% 50%)" }
    ]
}
```

### 标题含操作按钮的卡片

<a id="card-with-action-button-in-title"></a>

```javascript jaml-playground
export default {
    type: 'card',
    cap: 'Data Panel',
    vars: { refreshCount: 0 },
    components: [
        {
            type: 'button-cta',
            cap: 'Refresh',
            slot: 'extra',
            onclick: function () {
                this.model.vars.refreshCount++;
            }
        },
        { type: 'indicator', cap: 'Refresh count', value: '{{refreshCount}}' }
    ]
};
```

### 无标题卡片（仅正文）

<a id="no-title-card-body-only"></a>

```json jaml-playground
{
    "type": "card",
    "components": [{ "type": "label", "cap": "Body content without a card title" }]
}
```

当标题、图标和 `cap` 内容均缺失时，卡片会自动折叠标题行，让正文填满整个卡片。

### 带自定义样式的卡片

<a id="card-with-custom-styles"></a>

```json jaml-playground
{
    "type": "card",
    "cap": "Styled Card",
    "icon": "🎨",
    "styles": ["css(max-width:25rem;margin:1rem)", "shadow.m"],
    "components": [{ "type": "element", "value": "Content inside a styled card" }]
}
```

---

## 注意事项

<a id="notes"></a>

-   要将子元素放入 `extra` 插槽，可在子元素上设置 `slot: "extra"`，或添加 `jam-extra-btn` CSS 类。关于紧凑型幽灵操作按钮及其可选的悬停显现效果，请遵循[扩展按钮](button.zh.md#extra-buttons)。
-   要在正文下方组织一组操作按钮，可在页脚容器或操作按钮上设置 `slot: "footer"`。页脚占据单独的网格行。当内容需要适应限定高度时，请为正文设置可滚动布局。
-   `CherryCard` 继承自 `CoconutContainer`，因此继承了 `clear()`、`isStable` 和自动子元素监听能力。
