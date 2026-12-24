# buttongroup 样式变体

<!-- Generated from native authoring; do not edit. -->

[English](buttongroup-style.md)

**元素：** `jam-buttongroup` · **类型：** `element`

---

## 插槽

<a id="slots"></a>

| 插槽     | 类型    | 说明                             |
| -------- | ------- | -------------------------------- |
| `option` | slotted | 单个按钮选项（`.jam-option`）    |

---

## 样式变体

<a id="style-variants"></a>

### `buttongroup.tilted`

<a id="entry-buttongroup-tilted"></a>

倾斜按钮

为按钮组提供类似导航项的倾斜形状。

为子按钮添加倾斜样式，包括侧边效果和最小宽度。

此样式不负责页面路由、选择管理或溢出导航的折叠。满足宿主要求时，可另行使用 layout.navigator。

斜切 / 导航标签页样式——按钮边缘呈倾斜角度。无参数。

```javascript jaml-playground
export default [
    {
        type: 'buttongroup-radio',
        cap: 'Tabs',
        styles: ['buttongroup.tilted'],
        data: [
            { name: 'Tab 1', value: 'tab1' },
            { name: 'Tab 2', value: 'tab2' },
            { name: 'Tab 3', value: 'tab3' }
        ]
    }
];
```

### `buttongroup.equalwidth`

<a id="entry-buttongroup-equalwidth"></a>

等宽

使用 checkbox 选项对齐预设对齐按钮组选项。

委托给 checkbox.alignoption，并传递所需的最小宽度。

此样式控制选项布局；选择模式仍由 buttongroup 类型负责。

位置参数顺序: `width`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `width` | `string` | `6.25rem` | 最小宽度 |

等宽按钮——每个选项占据相同的空间。

```javascript jaml-playground
export default [
    {
        type: 'buttongroup-radio',
        cap: 'Equal',
        styles: ['buttongroup.equalwidth(width:8rem)'],
        data: [
            { name: 'Small', value: 'small' },
            { name: 'Medium', value: 'medium' },
            { name: 'Large', value: 'large' }
        ]
    }
];
```

### `buttongroup.vertical`

<a id="entry-buttongroup-vertical"></a>

垂直

选择目标组件实现的垂直变体。

添加 jam-vertical。徽章、按钮、按钮组、指示器、选项和进度样式各自在自身组件布局中解释该类。

使用匹配的组件路径和组件结构。

共享类不代表几何形态相同，也不代表通用旋转；进度方向与标题和值的堆叠布局是不同用途。

纵向布局——将按钮自上而下堆叠排列。无参数。

```javascript jaml-playground
export default [
    {
        type: 'buttongroup-radio',
        cap: 'Vertical',
        styles: ['buttongroup.vertical'],
        data: [
            { name: 'Option A', value: 'a' },
            { name: 'Option B', value: 'b' }
        ]
    }
];
```

### `buttongroup.stripy`

<a id="entry-buttongroup-stripy"></a>

条纹

区分分组中交替排列的按钮。

为偶数位置的子按钮及其状态过渡应用抬升背景变量。

斑马纹样式——交替显示行背景色以提升可读性。无参数。

```javascript jaml-playground
export default [
    {
        type: 'buttongroup-radio',
        cap: 'Stripy',
        styles: ['buttongroup.stripy'],
        data: [
            { name: 'Item 1', value: '1' },
            { name: 'Item 2', value: '2' },
            { name: 'Item 3', value: '3' }
        ]
    }
];
```

---

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'buttongroup-radio',
    cap: 'Tabs',
    styles: ['buttongroup.tilted', 'buttongroup.equalwidth'],
    data: [
        { name: 'Tab 1', value: 'tab1' },
        { name: 'Tab 2', value: 'tab2' }
    ]
};
```

## `buttongroup.grid`

<a id="entry-buttongroup-grid"></a>

说明见 [`grid`](common/grid.zh.md#entry-grid)。

位置参数顺序: `templateColumns` → `templateRows` → `autoColumns` → `autoRows` → `templateAreas` → `gap` → `area`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `templateColumns` | `string` | 列模板 |
| `templateRows` | `string` | 行模板 |
| `autoColumns` | `string` | 自动列 |
| `autoRows` | `string` | 自动行 |
| `templateAreas` | `string` | 模板区域 |
| `gap` | `string` | 间隙 |
| `area` | `string` | 网格区域<br>`{"cssKey":"gridArea"}` |

## `buttongroup.text`

<a id="entry-buttongroup-text"></a>

说明见 [`text`](common/text.zh.md#entry-text)。

位置参数顺序: `font` → `size` → `weight` → `style` → `decoration` → `spacing` → `shadow` → `align` → `whitespace` → `lineheight` → `userselect` → `indent` → `caretColor` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `font` | `string` | 字体族<br>`{"cssKey":"fontFamily"}` |
| `size` | `string` | 大小<br>`{"cssKey":"fontSize"}` |
| `weight` | `string` | 字重<br>选项: `normal` — 正常, `bold` — 粗体<br>`{"cssKey":"fontWeight"}` |
| `style` | `string` | 样式<br>选项: `normal` — 正常, `italic` — 斜体<br>`{"cssKey":"fontStyle"}` |
| `decoration` | `string` | 装饰<br>选项: `none` — 无, `underline` — 下划线<br>`{"cssKey":"textDecoration"}` |
| `spacing` | `string` | 间距<br>`{"cssKey":"letterSpacing"}` |
| `shadow` | `string` | 阴影<br>`{"cssKey":"textShadow"}` |
| `align` | `string` | 对齐<br>选项: `left` — 左对齐, `center` — 居中, `right` — 右对齐<br>`{"cssKey":"textAlign"}` |
| `whitespace` | `string` | 空白处理<br>选项: `normal` — 正常, `nowrap` — 不换行, `pre` — 保留空白<br>`{"cssKey":"whiteSpace"}` |
| `lineheight` | `string` | 行高<br>选项: `normal` — 正常, `1` — 紧凑, `1.5` — 松散<br>`{"cssKey":"lineHeight"}` |
| `userselect` | `string` | 用户选择<br>选项: `auto` — 自动, `none` — 无<br>`{"cssKey":"userSelect"}` |
| `indent` | `string` | 缩进<br>`{"cssKey":"textIndent"}` |
| `caretColor` | `string` | 光标颜色<br>`{"cssKey":"caretColor"}` |
| `color` | `string` | 文本颜色<br>`{"cssKey":"color"}` |

## `buttongroup.color`

<a id="entry-buttongroup-color"></a>

说明见 [`color`](common/color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `buttongroup.inline`

<a id="entry-buttongroup-inline"></a>

行内布局

使选中的目标使用框架的内联外观。

为路径选中的目标添加 jam-inline。

所选组件或目标的样式表必须实现 inline 类。

这是类名约定，不是无条件的内联显示声明。

## `buttongroup.icon.text`

<a id="entry-buttongroup-icon-text"></a>

说明见 [`text`](common/text.zh.md#entry-text)。

位置参数顺序: `font` → `size` → `weight` → `style` → `decoration` → `spacing` → `shadow` → `align` → `whitespace` → `lineheight` → `userselect` → `indent` → `caretColor` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `font` | `string` | 字体族 |
| `size` | `string` | 大小<br>`{"cssKey":"fontSize"}` |
| `weight` | `string` | 字重<br>选项: `normal` — 正常, `bold` — 粗体<br>`{"cssKey":"fontWeight"}` |
| `style` | `string` | 样式<br>选项: `normal` — 正常, `italic` — 斜体<br>`{"cssKey":"fontStyle"}` |
| `decoration` | `string` | 装饰<br>选项: `none` — 无, `underline` — 下划线<br>`{"cssKey":"textDecoration"}` |
| `spacing` | `string` | 间距<br>`{"cssKey":"letterSpacing"}` |
| `shadow` | `string` | 阴影 |
| `align` | `string` | 对齐<br>选项: `left` — 左对齐, `center` — 居中, `right` — 右对齐<br>`{"cssKey":"textAlign"}` |
| `whitespace` | `string` | 空白处理<br>选项: `normal` — 正常, `nowrap` — 不换行, `pre` — 保留空白<br>`{"cssKey":"whiteSpace"}` |
| `lineheight` | `string` | 行高<br>选项: `normal` — 正常, `1` — 紧凑, `1.5` — 松散<br>`{"cssKey":"lineHeight"}` |
| `userselect` | `string` | 用户选择<br>选项: `auto` — 自动, `none` — 无<br>`{"cssKey":"userSelect"}` |
| `indent` | `string` | 缩进<br>`{"cssKey":"textIndent"}` |
| `caretColor` | `string` | 光标颜色<br>`{"cssKey":"caretColor"}` |
| `color` | `string` | 文本颜色 |

## `buttongroup.text.mono`

<a id="entry-buttongroup-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.color.accent`

<a id="entry-buttongroup-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `buttongroup.capslot.layout`

<a id="entry-buttongroup-capslot-layout"></a>

说明见 [`layout`](common/layout.zh.md#entry-layout)。

位置参数顺序: `display` → `position` → `order` → `overflow` → `gap` → `zIndex` → `boxSizing` → `transform` → `transition`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `display` | `string` | 显示方式<br>`{"cssKey":"display"}` |
| `position` | `string` | 位置<br>`{"cssKey":"position"}` |
| `order` | `number` | 排序<br>`{"cssKey":"order"}` |
| `overflow` | `string` | 溢出<br>`{"cssKey":"overflow"}` |
| `gap` | `numberOrString` | 间隙 |
| `zIndex` | `number` | 层级<br>`{"cssKey":"zIndex"}` |
| `boxSizing` | `string` | 盒模型<br>`{"cssKey":"boxSizing"}` |
| `transform` | `string` | 变换<br>`{"cssKey":"transform"}` |
| `transition` | `string` | 过渡<br>`{"cssKey":"transition"}` |

## `buttongroup.background.tint`

<a id="entry-buttongroup-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.buttonslot.text`

<a id="entry-buttongroup-buttonslot-text"></a>

说明见 [`text`](common/text.zh.md#entry-text)。

位置参数顺序: `font` → `size` → `weight` → `style` → `decoration` → `spacing` → `shadow` → `align` → `whitespace` → `lineheight` → `userselect` → `indent` → `caretColor` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `font` | `string` | 字体族<br>`{"cssKey":"fontFamily"}` |
| `size` | `string` | 大小<br>`{"cssKey":"fontSize"}` |
| `weight` | `string` | 字重<br>选项: `normal` — 正常, `bold` — 粗体<br>`{"cssKey":"fontWeight"}` |
| `style` | `string` | 样式<br>选项: `normal` — 正常, `italic` — 斜体<br>`{"cssKey":"fontStyle"}` |
| `decoration` | `string` | 装饰<br>选项: `none` — 无, `underline` — 下划线<br>`{"cssKey":"textDecoration"}` |
| `spacing` | `string` | 间距<br>`{"cssKey":"letterSpacing"}` |
| `shadow` | `string` | 阴影<br>`{"cssKey":"textShadow"}` |
| `align` | `string` | 对齐<br>选项: `left` — 左对齐, `center` — 居中, `right` — 右对齐<br>`{"cssKey":"textAlign"}` |
| `whitespace` | `string` | 空白处理<br>选项: `normal` — 正常, `nowrap` — 不换行, `pre` — 保留空白<br>`{"cssKey":"whiteSpace"}` |
| `lineheight` | `string` | 行高<br>选项: `normal` — 正常, `1` — 紧凑, `1.5` — 松散<br>`{"cssKey":"lineHeight"}` |
| `userselect` | `string` | 用户选择<br>选项: `auto` — 自动, `none` — 无<br>`{"cssKey":"userSelect"}` |
| `indent` | `string` | 缩进<br>`{"cssKey":"textIndent"}` |
| `caretColor` | `string` | 光标颜色<br>`{"cssKey":"caretColor"}` |
| `color` | `string` | 文本颜色<br>`{"cssKey":"color"}` |

## `buttongroup.iconslot.layout`

<a id="entry-buttongroup-iconslot-layout"></a>

说明见 [`layout`](common/layout.zh.md#entry-layout)。

位置参数顺序: `display` → `position` → `order` → `overflow` → `gap` → `zIndex` → `boxSizing` → `transform` → `transition`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `display` | `string` | 显示方式<br>`{"cssKey":"display"}` |
| `position` | `string` | 位置<br>`{"cssKey":"position"}` |
| `order` | `number` | 排序<br>`{"cssKey":"order"}` |
| `overflow` | `string` | 溢出<br>`{"cssKey":"overflow"}` |
| `gap` | `numberOrString` | 间隙 |
| `zIndex` | `number` | 层级<br>`{"cssKey":"zIndex"}` |
| `boxSizing` | `string` | 盒模型<br>`{"cssKey":"boxSizing"}` |
| `transform` | `string` | 变换<br>`{"cssKey":"transform"}` |
| `transition` | `string` | 过渡<br>`{"cssKey":"transition"}` |

## `buttongroup.buttonslot.color`

<a id="entry-buttongroup-buttonslot-color"></a>

说明见 [`color`](common/color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `buttongroup.extraslot.layout`

<a id="entry-buttongroup-extraslot-layout"></a>

说明见 [`layout`](common/layout.zh.md#entry-layout)。

位置参数顺序: `display` → `position` → `order` → `overflow` → `gap` → `zIndex` → `boxSizing` → `transform` → `transition`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `display` | `string` | 显示方式<br>`{"cssKey":"display"}` |
| `position` | `string` | 位置<br>`{"cssKey":"position"}` |
| `order` | `number` | 排序<br>`{"cssKey":"order"}` |
| `overflow` | `string` | 溢出<br>`{"cssKey":"overflow"}` |
| `gap` | `numberOrString` | 间隙 |
| `zIndex` | `number` | 层级<br>`{"cssKey":"zIndex"}` |
| `boxSizing` | `string` | 盒模型<br>`{"cssKey":"boxSizing"}` |
| `transform` | `string` | 变换<br>`{"cssKey":"transform"}` |
| `transition` | `string` | 过渡<br>`{"cssKey":"transition"}` |

## `buttongroup.labelslot.layout`

<a id="entry-buttongroup-labelslot-layout"></a>

说明见 [`layout`](common/layout.zh.md#entry-layout)。

位置参数顺序: `display` → `position` → `order` → `overflow` → `gap` → `zIndex` → `boxSizing` → `transform` → `transition`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `display` | `string` | 显示方式<br>`{"cssKey":"display"}` |
| `position` | `string` | 位置<br>`{"cssKey":"position"}` |
| `order` | `number` | 排序<br>`{"cssKey":"order"}` |
| `overflow` | `string` | 溢出<br>`{"cssKey":"overflow"}` |
| `gap` | `numberOrString` | 间隙 |
| `zIndex` | `number` | 层级<br>`{"cssKey":"zIndex"}` |
| `boxSizing` | `string` | 盒模型<br>`{"cssKey":"boxSizing"}` |
| `transform` | `string` | 变换<br>`{"cssKey":"transform"}` |
| `transition` | `string` | 过渡<br>`{"cssKey":"transition"}` |

## `buttongroup.buttonslot.inline`

<a id="entry-buttongroup-buttonslot-inline"></a>

行内布局

使选中的目标使用框架的内联外观。

为路径选中的目标添加 jam-inline。

所选组件或目标的样式表必须实现 inline 类。

这是类名约定，不是无条件的内联显示声明。

## `buttongroup.buttonslot.layout`

<a id="entry-buttongroup-buttonslot-layout"></a>

说明见 [`layout`](common/layout.zh.md#entry-layout)。

位置参数顺序: `display` → `position` → `order` → `overflow` → `gap` → `zIndex` → `boxSizing` → `transform` → `transition`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `display` | `string` | 显示方式<br>`{"cssKey":"display"}` |
| `position` | `string` | 位置<br>`{"cssKey":"position"}` |
| `order` | `number` | 排序<br>`{"cssKey":"order"}` |
| `overflow` | `string` | 溢出<br>`{"cssKey":"overflow"}` |
| `gap` | `numberOrString` | 间隙 |
| `zIndex` | `number` | 层级<br>`{"cssKey":"zIndex"}` |
| `boxSizing` | `string` | 盒模型<br>`{"cssKey":"boxSizing"}` |
| `transform` | `string` | 变换<br>`{"cssKey":"transform"}` |
| `transition` | `string` | 过渡<br>`{"cssKey":"transition"}` |

## `buttongroup.text.size.l`

<a id="entry-buttongroup-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `buttongroup.text.size.m`

<a id="entry-buttongroup-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `buttongroup.text.size.s`

<a id="entry-buttongroup-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `buttongroup.text.size.xl`

<a id="entry-buttongroup-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `buttongroup.text.size.xs`

<a id="entry-buttongroup-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `buttongroup.text.size.3xl`

<a id="entry-buttongroup-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.text.size.4xl`

<a id="entry-buttongroup-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.text.size.xxl`

<a id="entry-buttongroup-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `buttongroup.text.size.xxs`

<a id="entry-buttongroup-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。

## `buttongroup.buttonslot.text.mono`

<a id="entry-buttongroup-buttonslot-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.buttonslot.color.accent`

<a id="entry-buttongroup-buttonslot-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `buttongroup.buttonslot.background.tint`

<a id="entry-buttongroup-buttonslot-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.buttonslot.text.size.l`

<a id="entry-buttongroup-buttonslot-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `buttongroup.buttonslot.text.size.m`

<a id="entry-buttongroup-buttonslot-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `buttongroup.buttonslot.text.size.s`

<a id="entry-buttongroup-buttonslot-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `buttongroup.buttonslot.text.size.xl`

<a id="entry-buttongroup-buttonslot-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `buttongroup.buttonslot.text.size.xs`

<a id="entry-buttongroup-buttonslot-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `buttongroup.buttonslot.text.size.3xl`

<a id="entry-buttongroup-buttonslot-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.buttonslot.text.size.4xl`

<a id="entry-buttongroup-buttonslot-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `buttongroup.buttonslot.text.size.xxl`

<a id="entry-buttongroup-buttonslot-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `buttongroup.buttonslot.text.size.xxs`

<a id="entry-buttongroup-buttonslot-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。
