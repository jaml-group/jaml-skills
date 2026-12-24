# common.icon

<!-- Generated from native authoring; do not edit. -->

[English](icon.md)

## `icon.more`

<a id="entry-icon-more"></a>

水平三点图标

在 icon 插槽添加装饰性原生形状图标，由 CSS 使用 currentColor 绘制。不依赖 Font Awesome 或外部字体；外层控件负责可访问名称。

`Styles.icon.*` — 使用 Font Awesome、Emoji 或其他图标集自定义图标。

---

## 通用参数

<a id="common-arguments"></a>

<a id="common-args-icon-solid"></a>

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `color` | `string` | `hsl(var(--jam-ac-h), var(--jam-ac-s), calc(var(--jam-ac-l) + 10%))` | 颜色<br>支持简写 |
| `strokeWidth` | `string` | `0.0625rem` | 描边 |
| `strokeColor` | `string` | `hsl(0, 0%, calc(var(--jam-lumi-o-base) + var(--jam-lumi-o-dev) * 14))` | 描边颜色 |
| `size` | `string` | 未提供 | 图标字号：CSS 长度（如 1.25rem）或字体大小令牌（xxs、xs、s、m、l、xl、xxl、3xl、4xl）。 |

## 变体

<a id="variants"></a>

### `icon.solid`

<a id="entry-icon-solid"></a>

实心

使用 solid 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

公共参数: [icon.solid](#common-args-icon-solid).

自定义带有图标插槽的元素上的图标外观。

`icon` 是一个样式命名空间；请选择具体的渲染样式，例如 `icon.solid` 或 `icon.emoji`。

```javascript jaml-playground
export default [
    {
        type: 'label',
        icon: 'star',
        cap: 'Starred',
        styles: ['icon.solid(size:1.5rem;color:gold)']
    }
];
```

### `emoji`

<a id="entry-icon-emoji"></a>

表情符号

使用 emoji 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

公共参数: [icon.solid](#common-args-icon-solid).

将图标渲染为 Emoji 字符。参数与 `icon.solid` 相同。

### `light`

<a id="entry-icon-light"></a>

细体

使用 light 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

公共参数: [icon.solid](#common-args-icon-solid).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `strokeWidth` | `string` | `0px` | 描边 |

使用 Font Awesome Light（fal）的细线图标样式。参数与 `icon.solid` 相同，但 `strokeWidth` 默认值为 `0px`。

### `regular`

<a id="entry-icon-regular"></a>

常规

使用 regular 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

公共参数: [icon.solid](#common-args-icon-solid).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `strokeWidth` | `string` | `0px` | 描边 |

使用 Font Awesome Regular（far）的常规图标样式。参数与 `icon.solid` 相同，但 `strokeWidth` 默认值为 `0px`。

### `duotone`

<a id="entry-icon-duotone"></a>

双色调

使用 duotone 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size` → `color2`.

公共参数: [icon.solid](#common-args-icon-solid).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `color2` | `string` | `hsl(0, 0%, calc(var(--jam-lumi-o-base) + var(--jam-lumi-o-dev) * 44))` | 辅色 |

使用 Font Awesome Duotone（fad）的双色图标样式。参数与 `icon.solid` 相同，并额外支持：

### `solid`

使用 Font Awesome Solid（fas）的实心图标样式。参数与 `icon.solid` 相同。

### `brand`

<a id="entry-icon-brand"></a>

品牌

使用 brand 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

公共参数: [icon.solid](#common-args-icon-solid).

使用 Font Awesome Brand（fab）的品牌图标样式。参数与 `icon.solid` 相同。

### `chars`

<a id="entry-icon-chars"></a>

字符

使用 chars 呈现方式渲染图标。

在首次应用及 iconslotchange 时，将仅含单个文本节点的图标节点替换为 i 元素，附上指定的字体/形状类和样式变量；移除时恢复保存的文本。

需要原生 icon 插槽，且内容为简单文本。基于字体的变体需要对应的图标字体或资源。

已有的复杂图标标记保持原样；此样式不会下载缺失的图标资源。

位置参数顺序: `color` → `strokeWidth` → `strokeColor` → `size`.

公共参数: [icon.solid](#common-args-icon-solid).

将图标文本直接渲染为普通字符，而不转换为 Font Awesome 类名。参数与 `icon.solid` 相同。

### `withbg`

<a id="entry-icon-withbg"></a>

带背景

为已渲染的图标添加背景。

找到 icon 插槽中的第一个 i 元素，应用背景变量和装饰类；拔除时移除这些添加的内容。

需在创建 i 元素的图标渲染器之后组合使用；此样式不创建图标本身。

位置参数顺序: `radius` → `bg`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `radius` | `string` | `0.55em` | 圆角 |
| `bg` | `string` | `radial-gradient(hsla(0,0%,100%,0.33), hsla(0,0%,0%,0.15)) 50% 100% / 300% 200% hsl(var(--jam-ac-h), var(--jam-ac-s), calc(var(--jam-lumi-o-base) + var(--jam-lumi-o-dev) * 38))` | 背景颜色 |

为图标添加背景。

### `withborder`

<a id="entry-icon-withborder"></a>

带边框

为已渲染的图标添加边框。

找到 icon 插槽中的第一个 i 元素，应用边框变量和装饰类；拔除时移除这些添加的内容。

需在创建 i 元素的图标渲染器之后组合使用；此样式不创建图标本身。

位置参数顺序: `radius` → `borderWidth` → `borderColor`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `radius` | `string` | `1em` | 圆角 |
| `borderWidth` | `string` | `0.125rem` | 边框宽度 |
| `borderColor` | `string` | `currentColor` | 边框颜色 |

为图标添加边框。

### `bar`

<a id="entry-icon-bar"></a>

条

在 icon 插槽中使用简单的条形。

为宿主添加 shaped-icon 类，并向 icon 插槽追加带有条形图标类的 span。

适用于几何标记已足够的场景；语义文本需通过宿主标题或无障碍标签提供。

向图标插槽插入 `span.jam-icon-bar`，创建条形几何图标。

### `dot`

<a id="entry-icon-dot"></a>

点

在 icon 插槽中使用简单的圆点。

为宿主添加 shaped-icon 类，并向 icon 插槽追加带有圆点图标类的 span。

适用于几何标记已足够的场景；语义文本需通过宿主标题或无障碍标签提供。

向图标插槽插入 `span.jam-icon-dot`，创建圆点几何图标。

### `square`

<a id="entry-icon-square"></a>

方形

在 icon 插槽中使用简单的方形。

为宿主添加 shaped-icon 类，并向 icon 插槽追加带有方形图标类的 span。

适用于几何标记已足够的场景；语义文本需通过宿主标题或无障碍标签提供。

向图标插槽插入 `span.jam-icon-square`，创建方形几何图标。正方形边长为 `0.875em`，圆角采用主题的超小圆角令牌。无参数。

### `arrow`

<a id="entry-icon-arrow"></a>

箭头

显示由值或状态驱动的紧凑方向图标。

追加几何箭头。输入元素的数值在 valuechange 时决定上下方向；其他宿主在 statechange 时使用 stateDirections。

autoDirection 虽已声明，但不决定所走分支，分支由宿主类型决定。清理所需的回调事件名未被保存，因此反复替换样式可能残留监听器。

位置参数顺序: `direction` → `autoDirection` → `stateDirections`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `direction` | `string` | `up` | 方向 |
| `autoDirection` | `string` | `value` | 自动方向<br>选项: `value`, `state` |
| `stateDirections` | `dictionary` | `{"expanded":"down","default":"right"}` | 按状态指定方向 |

创建箭头几何图标。数值输入变更时，负值指向下方，其余情况指向上方；其他元素则依据自身的 `state` 决定方向。



## `icon.text`

<a id="entry-icon-text"></a>

说明见 [`text`](text.zh.md#entry-text)。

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

## `icon.color`

<a id="entry-icon-color"></a>

说明见 [`color`](color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `icon.inline`

<a id="entry-icon-inline"></a>

行内布局

使选中的目标使用框架的内联外观。

为路径选中的目标添加 jam-inline。

所选组件或目标的样式表必须实现 inline 类。

这是类名约定，不是无条件的内联显示声明。

## `icon.text.mono`

<a id="entry-icon-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `icon.color.accent`

<a id="entry-icon-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `icon.background.tint`

<a id="entry-icon-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `icon.text.size.l`

<a id="entry-icon-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `icon.text.size.m`

<a id="entry-icon-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `icon.text.size.s`

<a id="entry-icon-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `icon.text.size.xl`

<a id="entry-icon-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `icon.text.size.xs`

<a id="entry-icon-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `icon.text.size.3xl`

<a id="entry-icon-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `icon.text.size.4xl`

<a id="entry-icon-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `icon.text.size.xxl`

<a id="entry-icon-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `icon.text.size.xxs`

<a id="entry-icon-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。
