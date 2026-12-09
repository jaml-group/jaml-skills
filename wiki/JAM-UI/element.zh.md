# element

[English](element.md)

**类：** `EndiveElement` · **类型：** `"element"` · **继承自：** `AbstractInputElement`

轻量级通用元素包装器，仅包含单个 `value` 插槽，不带预置的界面装饰（无标签、图标或输入代理）。当你需要完整的 `AbstractInputElement` API（值、校验规则、格式化器等）又不想引入完整功能元素的额外开销时，可将其作为最小构建块使用。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "element",
    "value": "Hello, JAM-UI!"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的全部参数。

| 参数    | 类型  | 说明                                    |
| ------- | ----- | --------------------------------------- |
| `value` | `any` | 元素的值，渲染在默认的 `value` 插槽中。 |

可使用 `"element-placeholder"` 或 `"element-divider"` 等复合类型来选择元素特化。每个特化都会添加对应的 `jam-{name}` 属性以便样式匹配。

## Magnet 特化

<a id="magnet-specialization"></a>

`type: 'magnet'` 会将 `EndiveElement` 转换为连线端点。其 `magnetName` getter/setter 映射 `jam-magnet` 属性，`magnetOwner` 解析由 `jam-owner` 标识的 `AbstractElement`，而 `place({ x, y })` 用于将该磁吸点定位在其当前连线容器内。`place` 会拒绝非磁吸元素以及非有限坐标值。

宿主所有者元素会为动态 `layer` 插槽准备磁吸子元素，并在所有者销毁时一并销毁其拥有的磁吸点。大多数应用应使用 [LycheeLine](../Plugins/line.zh.md) 来获取和管理这些磁吸点，而不是直接设置归属属性。

---

## 插槽

<a id="slots"></a>

| 插槽            | 说明                                                                         |
| --------------- | ---------------------------------------------------------------------------- |
| `value`（默认） | 主内容插槽。对于分隔线子类型，当此插槽非空时会切换 `jam-with-value` CSS 类。 |

---

## 示例

<a id="examples"></a>

### 基本值展示

<a id="basic-value-display"></a>

```json jaml-playground
{
    "type": "element",
    "value": "Some content here"
}
```

### 占位符子类型

<a id="placeholder-subtype"></a>

```json jaml-playground
{
    "type": "element-placeholder",
    "value": "Loading..."
}
```

在未显式指定 `stylize` 时，占位符特化会保留默认的元素样式配置并应用占位符样式。

### 分隔线特化

<a id="divider-specialization"></a>

```json jaml-playground
{
    "type": "element-divider",
    "value": "Details"
}
```

分隔线特化会选用内置的 `divider` 样式角色配置。当其 `value` 插槽有内容时，元素还会获得 `jam-with-value` 类。

### 自定义样式元素

<a id="custom-styled-element"></a>

```javascript jaml-playground
export default {
    type: 'element',
    value: 'Custom styled element',
    styles: ['css(padding:1rem;border:1px dashed #ccc;border-radius:8px)', 'text.mono']
};
```

### 响应式值绑定

<a id="reactive-value-binding"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: { message: 'Initial message' },
    components: [
        {
            type: 'element',
            value: '{{message}}',
            styles: ['css(padding:0.5rem;font-style:italic)']
        },
        {
            type: 'input',
            cap: 'Edit message',
            value: '{{message}}'
        }
    ]
};
```

### 带值格式化的元素

<a id="element-with-value-formatting"></a>

```javascript jaml-playground
export default {
    type: 'element',
    value: 1234.5678,
    formatter: (v) => `$${v.toFixed(2)}`,
    modifier: (v) => parseFloat(v)
};
```

---

## 说明

<a id="notes"></a>

-   `EndiveElement` 是最简洁的承载值元素。它没有图标、标题、标签或输入代理，只有一个 `value` 插槽。
-   复合类型会按 `-` 拆分其特化片段，并为元素添加 `jam-{part}` 属性供 CSS 选择器匹配。
-   当你只需要值处理能力而不需要多余界面装饰时，可将其用作轻量级容器。
