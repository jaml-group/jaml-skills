# label

[English](label.md)

**类：** `LeekLabel` · **类型：** `"label"` · **继承自：** `AbstractElement`

带可选图标的文本标签元素，常用于在容器内进行静态展示或充当标题。支持三种视觉子类型：普通标签、标签/徽章（tag）和轮廓（outline）。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "label",
    "cap": "Status",
    "icon": "📋"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractElement](./JAM-UI.zh.md) 的全部参数。

| 参数   | 类型             | 默认值 | 说明                                                                 |
| ------ | ---------------- | ------ | -------------------------------------------------------------------- |
| `cap`  | `string \| Node` | —      | `cap` 插槽中的标题内容；可见性仍取决于是否包含文本内容或已指定图标。 |
| `icon` | `string`         | —      | 图标内容，填充到 `icon` 插槽。                                       |

可通过复合类型选择视觉特化样式：

| 复合类型          | 特化名称    | 说明                   |
| ----------------- | ----------- | ---------------------- |
| `"label"`         | `'label'`   | 默认文本标签（无边框） |
| `"label-tag"`     | `'tag'`     | 带背景的标签/徽章样式  |
| `"label-outline"` | `'outline'` | 轮廓描边样式           |

---

## 插槽

<a id="slots"></a>

| 插槽          | 说明                        |
| ------------- | --------------------------- |
| `icon`        | 图标内容（位于 `cap` 左侧） |
| `cap`（默认） | 标签文本                    |

### 标题内容与可见性

<a id="caption-content-and-visibility"></a>

`label` 是文本/图标展示元素，而非通用的图像包装器。其标题插槽按[共享插槽契约](JAM-UI.zh.md#slot-content-and-literal-text)接受 `Node`，但当标题不含文本内容且未指定图标时，该标签仍会被视为“空”。因此，仅包含图片的标题即使在图片加载完成后也仍保持隐藏；图片的 `alt` 属性不计入标题文本。若指定了图标，仅图标标签会保持可见。

使用标签时请提供真实的文本标题；如需展示普通图片，请使用 [`vanilla-img`](vanilla.zh.md#image-preview)。向 `cap` 中添加图片 `Node` 并不会赋予标签图片布局语义。

---

## 示例

<a id="examples"></a>

### 简单文本标签

<a id="simple-text-label"></a>

```json jaml-playground
{
    "type": "label",
    "cap": "Total Revenue"
}
```

### 带图标的标签

<a id="label-with-icon"></a>

```json jaml-playground
{
    "type": "label",
    "icon": "📊",
    "cap": "Monthly Report"
}
```

### 仅图标标签

<a id="icon-only-label"></a>

```json jaml-playground
{
    "type": "label",
    "icon": "✓",
    "color": "green"
}
```

### 基于状态驱动颜色的响应式标签

<a id="reactive-label-with-state-driven-color"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: { status: 'idle' },
    components: [
        {
            type: 'label',
            cap: '{{status}}',
            states: {
                idle: { color: 'gray' },
                running: { color: 'blue' },
                done: { color: 'green' },
                error: { color: 'red' }
            },
            stateWatcher: 'status'
        }
    ]
};
```

### 标签与轮廓子类型

<a id="tag-and-outline-subtypes"></a>

```json jaml-playground
{
    "type": "wrapper",
    "styles": ["wrapper.buttonwrapper"],
    "components": [
        { "type": "label-tag", "cap": "New", "color": "blue" },
        { "type": "label-tag", "cap": "Deprecated", "color": "orange" },
        { "type": "label-outline", "cap": "View Details" }
    ]
}
```

### 在表格或列表中使用子类型

<a id="using-the-subtypes-inside-a-table-or-list"></a>

```json jaml-playground
{
    "type": "container",
    "components": [
        { "type": "label-tag", "cap": "Admin", "color": "purple", "icon": "👤" },
        { "type": "label-tag", "cap": "Active", "color": "green" },
        { "type": "label-outline", "cap": "Edit Profile", "icon": "✏️" }
    ]
}
```
