# `Plugins.shortcut`

<!-- Generated from native authoring; do not edit. -->

[English](shortcut.md)

<a id="entry-shortcut"></a>

快捷操作

通过悬停目标或按钮提供应用定义的操作。

向 Plugins.shortcut({ selector, triggerSelector?, optionsGetter, container?, allowOverflow?, class? }) 传入对象。selector 匹配悬停目标。可选的 triggerSelector 匹配用于打开同一弹出层的原生或 Jam-UI 按钮。optionsGetter(target) 接收悬停目标或激活的按钮并返回操作的 ElementOption 数组。container 解析弹出层宿主。没有选项提供函数时不会创建弹出层。

直接触发使用按钮的原生激活行为，支持鼠标、Enter、空格和触摸。焦点移到第一个可用操作。按 Escape 或执行操作后，若焦点仍在弹出层中且触发按钮可用，焦点会返回该按钮。选项提供函数和操作由应用拥有，外部查询值应编码。卸载会移除监听器和弹出层。

```javascript jaml-playground
export default {
    type: 'container',
    plugins: [
        Plugins.shortcut({
            selector: '.jam-option',
            optionsGetter: (target) => [
                {
                    name: 'Search DuckDuckGo',
                    onclick: () => window.open(`https://duckduckgo.com/?q=${encodeURIComponent(target.textContent ?? '')}`, '_blank', 'noopener,noreferrer')
                }
            ]
        })
    ],
    components: [
        {
            type: 'radio',
            cap: 'Search target',
            data: [
                { name: 'JAM-UI', value: 'jam-ui' },
                { name: 'JavaScript', value: 'js' }
            ]
        }
    ]
};
```

---

## `shortcut.selection`

<a id="entry-shortcut-selection"></a>

选区快捷操作

为容器内当前选中的文本提供快捷操作，无需手写弹出层和滚动跟踪。

在存在选区时监听 selectionchange、滚动、窗口尺寸和布局变化，在容器内挂载共享的 SafouShortcuts，按可见容器范围裁剪选区，并通过 moveToTarget 原地更新位置而不重播入场动画。在弹出层上按下指针不会清除文本选区；按 Tab 可聚焦首个可用操作，按 Escape 可关闭当前选区的快捷栏。

提供 optionsGetter，并将插件挂载到可滚动容器或可选中内容的祖先元素上。

卸载时隐藏弹出层；拔除插件时释放文档/视口监听器、ResizeObserver、动画帧并销毁弹出层。

交互控件、隐藏元素、contenteditable 区域与 jam-shortcuts 默认被排除。若外部应用状态变化导致操作不可用而选区仍存在，可调用 plugin.refresh() 或 plugin.dismiss()。

位置参数顺序: `selector` → `excludeSelector` → `optionsGetter` → `container` → `clipContainer` → `position` → `align` → `autoFlip` → `allowOverflow` → `bias` → `edgePadding` → `class` → `dismissOnAction`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `selector` | `string` | 未提供 | 宿主内可选中区域的可选选择器；选区起止必须位于同一匹配元素内。 |
| `excludeSelector` | `string` | 未提供 | 选区提取时额外排除的元素 CSS 选择器。 |
| `optionsGetter` | `function` | 未提供 | 接收 { target, text, range, selection, rect, dismiss } 并返回 ElementOption[]；返回空数组时隐藏弹出层。 |
| `container` | `functionOrAny` | 未提供 | 弹出层容器元素、选择器或解析函数，默认使用插件宿主。 |
| `clipContainer` | `functionOrAny` | 未提供 | 用于裁剪可见选区矩形的滚动/裁剪容器，默认与 container 相同。 |
| `position` | `string` | `top` | 弹出层相对于可见选区矩形的首选方向。 |
| `align` | `arrayOrString` | `right` | 弹出层在交叉轴上的对齐方式。 |
| `autoFlip` | `boolean` | `true` | 首选方向超出容器边界时自动翻转到对侧。 |
| `allowOverflow` | `boolean` | `false` | 允许弹出层超出容器边界。 |
| `bias` | `number` | `5` | 与可见选区矩形之间的像素间距。 |
| `edgePadding` | `numberOrString` | `0.5rem` | 容器边缘留白。 |
| `class` | `string` | 未提供 | 弹出层 CSS 类名。 |
| `dismissOnAction` | `boolean` | `true` | 点击操作按钮后自动关闭快捷栏。 |

Shows a shared `<jam-shortcuts>` action bar anchored to the visible bounds of a non-collapsed text selection inside a scrollable container. During drag selection, scroll, or layout reflow, the popup repositions in place without replaying its entrance animation.

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['css(max-height:14rem;overflow:auto;padding:1rem;display:grid;gap:0.75rem)'],
    plugins: [
        Plugins.shortcut.selection({
            selector: '[data-quote-source]',
            optionsGetter: ({ text, dismiss, selection }) => [
                {
                    name: 'Quote',
                    icon: 'fas fa-quote-left',
                    onclick: () => {
                        dismiss();
                        selection.removeAllRanges();
                        jam.nutmeg.info(`Quoted: ${text.slice(0, 40)}`);
                    }
                }
            ]
        })
    ],
    components: [
        {
            type: 'container',
            attrs: { 'data-quote-source': 'msg-1' },
            components: [
                {
                    type: 'vanilla-p',
                    textContent: 'Select any part of this message to open the native selection shortcut above the visible range.'
                }
            ]
        }
    ]
};
```

---

## `shortcut.search`

<a id="entry-shortcut-search"></a>

搜索

为悬停文字提供网页搜索操作。

匹配目标触发 mouseenter 时，显示内置的 Baidu、Bing 和 Google 选项；点击会搜索目标文字。

提供 selector 和引用的图标资源。

卸载时移除宿主监听器并销毁弹出层。

即使传入 optionsGetter，此预设仍保留内置搜索操作。搜索文本直接插入 URL 而不编码；自定义操作和编码查询应使用 Plugins.shortcut({ selector, optionsGetter })。

位置参数顺序: `selector` → `optionsGetter` → `container` → `allowOverflow` → `class`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `selector` | `string` | 未提供 | 显示搜索快捷键的元素选择器。 |
| `optionsGetter` | `function` | 未提供 | 兼容性声明参数，不能替换此预设的内置提供函数。自定义操作应使用 Plugins.shortcut。 |
| `container` | `functionOrString` | 未提供 | 弹出层容器解析函数。 |
| `allowOverflow` | `boolean` | `false` | 允许弹出层溢出。 |
| `class` | `string` | 未提供 | 弹出层 CSS 类名。 |

Shows a search-engine shortcut popup when hovering over elements matching a selector. By default it provides Baidu, Bing, and Google search buttons that open the selected text in a new tab.

The shortcut provider contract is `optionsGetter(target) => ElementOption[]`. The current `shortcut.search` preset supplies its own provider, which takes precedence over a caller-provided `optionsGetter`; that option cannot currently replace the preset’s search entries.

```javascript jaml-playground
export default {
    type: 'container',
    plugins: ["shortcut.search({selector:'.jam-option'})"],
    components: [
        { type: 'label', cap: 'Select a scientist to search:' },
        {
            type: 'radio',
            cap: 'Scientists',
            data: [
                { name: 'Albert Einstein', value: 'einstein' },
                { name: 'Isaac Newton', value: 'newton' },
                { name: 'Niels Bohr', value: 'bohr' }
            ]
        }
    ]
};
```
