# vanilla

[English](vanilla.md)

**类型：** `"vanilla"` 或 `"vanilla-<tag>"` · **元素：** 普通 HTML

当浏览器原生元素本身就是目标内容（例如图片预览）时，使用此表示器（representer）。`vanilla` 创建 `<div>`；`vanilla-img` 创建 `<img>`。它不会将该元素转换为 Jam-UI 的标签或输入框。如果需要框架的选中、键盘交互或值管理行为，请优先使用原生框架控件。

JAML 组件所有权依然提供模型绑定、`attrs`、样式、可见性与生命周期管理。请使用 `attrs` 设置 `src` 和 `alt` 等 HTML 属性。不要假定普通 `<img>` 上存在 `cap` 等框架插槽。编写的 `html` 使用受信任的 HTML 解析；此配方无需使用它，且它并非外部内容净化器。

## 图片预览

<a id="image-preview"></a>

将预览 URL 保存在运行时模型数据中。通过 `attrs` 绑定 `src`，提供有意义的替代文本，并使用 `showIf` 控制可见性。以下示例初始处于隐藏状态，并使用内嵌示例图片，因此无需外部服务即可运行：

```javascript jaml-playground
export default {
    type: 'container',
    vars: { attachmentPreview: null },
    components: [
        {
            type: 'button',
            cap: 'Show preview',
            onclick() {
                this.model.vars.attachmentPreview = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64"><rect width="96" height="64" rx="8" fill="hsl(210 70% 90%)"/><circle cx="72" cy="18" r="8" fill="hsl(40 90% 55%)"/><path d="M8 56 34 20 54 44 68 30 88 56Z" fill="hsl(210 60% 40%)"/></svg>');
            }
        },
        {
            type: 'button',
            cap: 'Hide preview',
            onclick() {
                this.model.vars.attachmentPreview = null;
            }
        },
        {
            type: 'vanilla-img',
            attrs: {
                src: jaml.var('attachmentPreview', (source) => source || null),
                alt: 'Attachment preview'
            },
            showIf: '!!{{attachmentPreview}}',
            styles: ['css(display:block;width:4rem;max-width:100%;max-height:12rem;object-fit:contain)']
        }
    ]
};
```

在当前的绑定路径中，属性绑定器返回 `null` 或 `undefined` 时会跳过该次写入。首次渲染时，这避免了添加空的 `src`；而在已分配过 URL 之后，清空模型会通过 `showIf` 隐藏图片，但会保留先前的 `src` 属性。如果应用必须移除该属性，请通过所拥有的元素显式删除。可见性变化不会撤销对象 URL（object URL）、取消请求或销毁元素。应用自行负责 URL 选择、加载/错误处理，以及为其创建的对象 URL 调用 `URL.revokeObjectURL`。

对于外部预览，请通过运行时模型数据写入选定的 URL，而不要将其插值进编写的 JAML 或 HTML 中。详见[运行时数据](../JAML/binder.zh.md#runtime-data-and-authored-definitions)与[可见性](../JAML/jaml-format.zh.md#showif)。如需带标题的文本或图标，请使用 [label](label.zh.md#caption-content-and-visibility)；没有图标的纯图片 label 标题会被视为空。
