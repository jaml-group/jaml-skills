# indicator 样式变体

<!-- Generated from native authoring; do not edit. -->

[English](indicator-style.md)

**元素：** `jam-indicator` · **类型：** `element`

---

## 插槽

<a id="slots"></a>

| 插槽    | 类型    | 说明             |
| ------- | ------- | ---------------- |
| `icon`  | slotted | 图标内容         |
| `cap`   | slotted | 标题文本         |
| `value` | slotted | 数值显示（默认） |
| `unit`  | slotted | 单位标签         |

---

## 样式变体

<a id="style-variants"></a>

### `indicator.bigicon`

<a id="entry-indicator-bigicon"></a>

大图标

用大图标突出指标。

让图标跨越两行网格并提供尺寸设置；标题和值仍使用独立插槽。

位置参数顺序: `size`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `size` | `number` | 图标大小<br>单位: `rem` |

大图标展示——放大图标尺寸。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Revenue',
        value: 42000,
        icon: '💰',
        styles: ['indicator.bigicon(size:3)']
    },
    {
        type: 'indicator',
        cap: 'Users',
        value: '1.2k',
        icon: '👤',
        styles: ['indicator.bigicon(size:2)']
    }
];
```

### `indicator.tips`

<a id="entry-indicator-tips"></a>

提示

将指标用作醒目的解释性提示。

改为带内边距、可换行的 inline-flex 布局，放大可换行的值内容并隐藏单位。

这是行内显示样式，不是弹出提示框插件。

提示框风格展示——适合覆盖层提示的精简样式。无参数。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Info',
        value: 'New update available',
        styles: ['indicator.tips']
    }
];
```

### `indicator.tweening`

<a id="entry-indicator-tweening"></a>

缓动

为数值指标的值变化添加动画。

使用 valuechange 中的旧值和新值更新显示内容，可逐位变化或按数值插值。

使用数值及兼容的数值格式化器。

该样式会手动接管显示内容。它不会保留取消句柄，也不会在卸载时恢复此标志；频繁替换或重叠更新需要单独验证。

位置参数顺序: `easing` → `duration` → `digitduration` → `maxduration` → `perdigit`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `easing` | `arrayOrString` | `easeOut` | 缓动函数<br>选项: `linear` — 线性, `ease` — 平滑, `easeIn` — 淡入, `easeOut` — 淡出, `easeInOut` — 缓入缓出 |
| `duration` | `number` | 未提供 | 整体持续时间<br>优先于数字持续时间；设置后，所有数字变化都采用此持续时间 |
| `digitduration` | `number` | `50` | 数字持续时间<br>未设置整体持续时间时，采用最大单个数位变化量乘以每次 ±1 变化的时间，并以 maxduration 为上限；此计算在启用 perdigit 时生效。 |
| `maxduration` | `number` | `400` | 最大持续时间 |
| `perdigit` | `boolean` | `true` | 逐位变化 |

数字过渡动画——使用逐位或整体缓动，将数值从旧状态平滑过渡到新状态。

整体时长优先于逐位计时。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Score',
        value: 12345,
        styles: ['indicator.tweening(easing:easeOut;duration:800)']
    },
    {
        type: 'indicator',
        cap: 'Counter',
        value: 9876,
        styles: ['indicator.tweening(perdigit:true;digitduration:100)']
    }
];
```

### `indicator.tweening.dial`

<a id="entry-indicator-tweening-dial"></a>

刻度

用滚动数字刻度盘显示数值变化。

在值插槽中为各数位构建轨道，根据数字索引差计算持续时间并更新其 CSS 位置；移除时恢复正常的格式化内容。

使用数值指标及兼容的数字序列/格式。

这是数值显示效果；不保证支持任意文本，也不保证重叠超时任务的清理。

位置参数顺序: `duration` → `digitduration` → `maxduration` → `easing` → `hideLeading0` → `height` → `width` → `background` → `borderRadius` → `border` → `boxShadow` → `margin` → `masklength` → `maskImage` → `digits`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `duration` | `number` | 未提供 | 整体持续时间<br>优先于数字持续时间；设置后，所有数字变化都采用此持续时间 |
| `digitduration` | `number` | `150` | 数字持续时间<br>未设置整体持续时间时，各个刻度盘独立变化；持续时间为 ±1 变化的步数乘以此值，并以 maxduration 为上限。 |
| `maxduration` | `number` | `400` | 最大持续时间 |
| `easing` | `arrayOrString` | `[0.4,0,0.2,1]` | 缓动函数<br>选项: `linear` — 线性, `ease` — 平滑, `easeIn` — 淡入, `easeOut` — 淡出, `easeInOut` — 缓入缓出 |
| `hideLeading0` | `boolean` | `true` | 隐藏前导零 |
| `height` | `numberOrString` | 未提供 | 刻度高度<br>单位: `rem` |
| `width` | `numberOrString` | 未提供 | 刻度宽度<br>单位: `rem` |
| `background` | `string` | 未提供 | 刻度背景 |
| `borderRadius` | `numberOrString` | 未提供 | 刻度圆角<br>单位: `rem` |
| `border` | `string` | 未提供 | 刻度边框 |
| `boxShadow` | `string` | 未提供 | 阴影 |
| `margin` | `numberOrString` | 未提供 | 外边距<br>单位: `rem` |
| `masklength` | `numberOrString` | 未提供 | 遮罩<br>单位: `%` |
| `maskImage` | `string` | 未提供 | 遮罩 |
| `digits` | `arrayOrString` | `0123456789` | 内容 |

滚轮数字动画——每位数字渲染在旋转滚轮上，滚动至目标数值。

整体时长优先于逐位计时。`maskImage` 可作为 `masklength` 的替代项。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Count',
        value: 1337,
        styles: ['indicator.tweening.dial(height:2;width:1.2;background:#333;borderRadius:0.2;margin:0.1)']
    },
    {
        type: 'indicator',
        cap: 'Price',
        value: 4999,
        styles: ['indicator.tweening.dial(hideLeading0:false;digitduration:200)']
    }
];
```

### `indicator.clock`

<a id="entry-indicator-clock"></a>

时钟

将指标值显示为模拟时钟或数字时钟。

根据当前时间戳构建时钟图层，并在 valuechange 时更新指针角度和日期文本；点击可切换显示形式。

提供时间戳值；如需时钟持续走时，还须提供外部更新源。

移除时删除时钟图层和值监听器；当前实现不会恢复 setContentManually。

该样式不会启动计时器。值为零的时间戳会被忽略，旧版时钟显示中的部分日期文字使用固定语言。

位置参数顺序: `type` → `labelall` → `square` → `continuous` → `digits` → `showdate`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `type` | `string` | `analog` | 类型<br>选项: `analog` — 模拟时钟, `digital` — 数字 |
| `labelall` | `boolean` | `false` | 显示所有标签 |
| `square` | `boolean` | `false` | 正方形 |
| `continuous` | `boolean` | `false` | 连续走时 |
| `digits` | `boolean` | `false` | 数字 |
| `showdate` | `boolean` | `false` | 显示日期 |

在指示器内渲染指针式或数字式时钟。支持模式切换、显示标签、日期以及连续扫秒针。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        value: 1700000000000,
        styles: ['indicator.clock(type:analog;labelall:true;showdate:true)']
    },
    {
        type: 'indicator',
        value: 1700000000000,
        styles: ['indicator.clock(type:digital;square:true)']
    }
];
```

### `indicator.inline`

<a id="entry-indicator-inline"></a>

行内

显示紧凑的行内指标。

将图标、标题、值和单位放入按基线对齐的横向网格。

行内网格布局——通过自动网格列将图标、标题、数值和单位排列在同一行。无参数。

相关布局特性变体：

| 变体                     | 说明                                                   |
| ------------------------ | ------------------------------------------------------ |
| `indicator.vertical`     | 纵向堆叠指示器各插槽                                   |
| `indicator.valueTop`     | 将数值置于标题/内容流之前                              |
| `indicator.unitTop`      | 将单位置于顶行，并让数值横跨两个内容列                 |
| `indicator.trailingIcon` | 将图标置于标题/数值文本之后                            |
| `indicator.lefted`       | 左对齐指示器内容                                       |
| `indicator.useArea`      | 启用命名网格区域以映射图标、标题、数值、单位及扩展插槽 |
| `indicator.useLabel`     | 显示组合标签插槽，并将其中的图标与标题一起排布         |

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        icon: '⚡',
        cap: 'Status:',
        value: 'Connected',
        styles: ['indicator.inline']
    },
    {
        type: 'indicator',
        icon: 'arrow-right',
        cap: 'Next step',
        value: 'Profile',
        styles: ['indicator.trailingIcon', 'indicator.lefted']
    }
];
```

### `indicator.unitTop`

<a id="entry-indicator-unittop"></a>

单位在顶部

将指标单位放在标题旁、值的上方。

将单位移到第一行网格，并让值跨越两列。

将单位置于顶行并排在标题旁，同时让数值横跨下方两个内容列。无参数。

### `indicator.useArea`

<a id="entry-indicator-usearea"></a>

使用区域

通过命名网格区域定位指标插槽。

将图标、标题、值、单位和额外内容分别分配到 i、c、v、u 和 e 网格区域。

需要调整默认按位置排列的布局时，使用原生插槽内容和基于网格区域的样式。

启用命名网格区域布局 `'i c c e' / '_ v u e'`，将图标、标题、数值、单位和扩展插槽分别映射到 `i`、`c`、`v`、`u` 和 `e`。当后代样式需要引用这些区域名称时使用；默认指示器布局采用数字网格定位。无参数。

### `indicator.useLabel`

<a id="entry-indicator-uselabel"></a>

使用标签

通过组合标签插槽布局指标。

将标签插槽显示为 inline-flex，重置图标/标题的区域位置，同时调整指标列布局。

将指示器的组合标签插槽以行内弹性容器形式显示，并横跨标题列。图标与标题随后在该容器内流动排列，而不再各自占据独立的网格区域。无参数。

### `indicator.centered`

<a id="entry-indicator-centered"></a>

居中

将指标值及其周围插槽居中。

应用居中的网格对齐，并根据宿主是否具有图标/单位调整列布局。

居中内容布局——将指示器内的全部内容居中对齐。无参数。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Total',
        value: '100%',
        styles: ['indicator.centered']
    }
];
```

### `indicator.datetime`

<a id="entry-indicator-datetime"></a>

日期时间

按显示格式设置日期/时间指标。

添加 datetime 类，并将 pattern 传入元素参数。

使用适当的原生日期/时间指标类型，并提供可作为日期解析的值；仅应用该样式不会选择此类型。

位置参数顺序: `pattern`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `pattern` | `string` | `<p>yyyy-MM-dd</p><p>HH:mm:ss</p>` | 格式 |

支持自定义格式的日期/时间显示。使用给定的 HTML 模板渲染数值。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Updated',
        value: 1700000000000,
        styles: ['indicator.datetime(pattern:<p>yyyy/MM/dd</p><p>HH:mm</p>)']
    },
    {
        type: 'indicator',
        cap: 'Event',
        value: 1700000000000,
        styles: ['indicator.datetime']
    }
];
```

### `indicator.jaml`

<a id="entry-indicator-jaml"></a>

JAML Logo

显示原生 JAML 文字标志样式。

添加 logo 和 JAML 变体类；标志样式会隐藏常规值插槽并绘制标志。

JAML 标志——显示 JAML 品牌徽标。无参数。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        styles: ['indicator.jaml']
    }
];
```

### `indicator.jamui`

<a id="entry-indicator-jamui"></a>

JAM-UI Logo

显示原生 Jam-UI 文字标志样式。

添加 logo 和 Jam-UI 变体类；标志样式会隐藏常规值插槽并绘制标志。

JAM-UI 标志——显示 JAM-UI 品牌徽标。无参数。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        styles: ['indicator.jamui']
    }
];
```

---

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'indicator',
    cap: 'Score',
    value: 12345,
    styles: ['indicator.tweening(easing:easeOut;duration:800)']
};
```

## `indicator.sub`

<a id="entry-indicator-sub"></a>

指标辅助行

在指标的标题与数值下方放置辅助内容，如对比说明或标签。

应用于指标 layer 插槽中的子元素。该子元素从标题列起占满到末尾的独立一行，并跟随指标的对齐方式；自身排版不变。如需弱化的副标题，再为标签添加 cap.sub，其透明度降为 0.65。row 为默认的 below 时位于数值之后；为 above 时位于标题与数值之间。与 indicator.valueTop 组合时，数值固定在首行，above 子元素改为紧随标题。相同 row 设置的子元素按源码顺序排列。

子元素必须是指标的直接子元素，并设置 slot: 'layer'。

位置参数顺序: `row`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `row` | `string` | `below` | 行：below 放在数值之后，above 放在标题与数值之间<br>支持简写<br>选项: `below`, `above` |

## `indicator.grid`

<a id="entry-indicator-grid"></a>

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

## `indicator.text`

<a id="entry-indicator-text"></a>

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

## `indicator.color`

<a id="entry-indicator-color"></a>

说明见 [`color`](common/color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `indicator.delta`

<a id="entry-indicator-delta"></a>

KPI 涨跌胶囊

将嵌套子指标渲染为带方向箭头和语义浅底的涨跌变化胶囊（如 ▲ +12% vs last month 或 ▼ -140 ms faster）。

将子指标排布在父指标数值下方的独立辅助行，自动附带 icon.arrow 按正负切换上下箭头，在统一语义色浅底胶囊内按“箭头 + 数值 + 单位 + 说明”横排显示，并在 showPlus 为 true 时为正数自动补全 '+' 号。

应用于父指标内设置 slot: 'layer' 的直接子 indicator-number 或 indicator-percent。

配合 valueStates 与 color.stateMap(good:success;bad:error) 灵活决定上涨或下降为利好（例如延迟指标用 value<=0 表示越低越好）。

位置参数顺序: `showPlus`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `showPlus` | `boolean` | `true` | 正值自动添加 '+' 前缀 |

## `indicator.lefted`

<a id="entry-indicator-lefted"></a>

居左

将指标值对齐到起始边缘。

应用 lefted 网格模板，并将值对齐到起始位置。

## `indicator.valueTop`

<a id="entry-indicator-valuetop"></a>

值在顶部

将指标值放在标题上方。

将指标的图标、值和单位移到第一行网格。

## `indicator.vertical`

<a id="entry-indicator-vertical"></a>

垂直

选择目标组件实现的垂直变体。

添加 jam-vertical。徽章、按钮、按钮组、指示器、选项和进度样式各自在自身组件布局中解释该类。

使用匹配的组件路径和组件结构。

共享类不代表几何形态相同，也不代表通用旋转；进度方向与标题和值的堆叠布局是不同用途。

## `indicator.trailingIcon`

<a id="entry-indicator-trailingicon"></a>

后缀图标

将图标放在标题/指标内容之后。

添加 trailing-icon；标签和指标样式表分别调整各自图标插槽的位置。

## `indicator.icon.text`

<a id="entry-indicator-icon-text"></a>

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

## `indicator.text.mono`

<a id="entry-indicator-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unit.text`

<a id="entry-indicator-unit-text"></a>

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

## `indicator.unit.color`

<a id="entry-indicator-unit-color"></a>

说明见 [`color`](common/color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `indicator.unit.inline`

<a id="entry-indicator-unit-inline"></a>

行内布局

使选中的目标使用框架的内联外观。

为路径选中的目标添加 jam-inline。

所选组件或目标的样式表必须实现 inline 类。

这是类名约定，不是无条件的内联显示声明。

## `indicator.color.accent`

<a id="entry-indicator-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `indicator.unitslot.text`

<a id="entry-indicator-unitslot-text"></a>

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

## `indicator.capslot.layout`

<a id="entry-indicator-capslot-layout"></a>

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

## `indicator.unitslot.color`

<a id="entry-indicator-unitslot-color"></a>

说明见 [`color`](common/color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `indicator.valueslot.text`

<a id="entry-indicator-valueslot-text"></a>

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

## `indicator.background.tint`

<a id="entry-indicator-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.iconslot.layout`

<a id="entry-indicator-iconslot-layout"></a>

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

## `indicator.unitslot.inline`

<a id="entry-indicator-unitslot-inline"></a>

行内布局

使选中的目标使用框架的内联外观。

为路径选中的目标添加 jam-inline。

所选组件或目标的样式表必须实现 inline 类。

这是类名约定，不是无条件的内联显示声明。

## `indicator.unitslot.layout`

<a id="entry-indicator-unitslot-layout"></a>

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

## `indicator.valueslot.color`

<a id="entry-indicator-valueslot-color"></a>

说明见 [`color`](common/color.zh.md#entry-color)。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

## `indicator.valueslot.inline`

<a id="entry-indicator-valueslot-inline"></a>

行内布局

使选中的目标使用框架的内联外观。

为路径选中的目标添加 jam-inline。

所选组件或目标的样式表必须实现 inline 类。

这是类名约定，不是无条件的内联显示声明。

## `indicator.valueslot.layout`

<a id="entry-indicator-valueslot-layout"></a>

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

## `indicator.text.size.l`

<a id="entry-indicator-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `indicator.text.size.m`

<a id="entry-indicator-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `indicator.text.size.s`

<a id="entry-indicator-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `indicator.text.size.xl`

<a id="entry-indicator-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `indicator.text.size.xs`

<a id="entry-indicator-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `indicator.text.size.3xl`

<a id="entry-indicator-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.text.size.4xl`

<a id="entry-indicator-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.text.size.xxl`

<a id="entry-indicator-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `indicator.text.size.xxs`

<a id="entry-indicator-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。

## `indicator.unit.text.mono`

<a id="entry-indicator-unit-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unit.color.accent`

<a id="entry-indicator-unit-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `indicator.unitslot.text.mono`

<a id="entry-indicator-unitslot-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.valueslot.text.mono`

<a id="entry-indicator-valueslot-text-mono"></a>

等宽字体

为路径选中的目标使用主题的等宽字体族。

嵌套的 text.mono 预设选择 sys.typography.fontFamily.mono。

根路径 text.mono 扩展改为使用通用的 monospace 字体族。这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unit.background.tint`

<a id="entry-indicator-unit-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unitslot.color.accent`

<a id="entry-indicator-unitslot-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `indicator.valueslot.color.accent`

<a id="entry-indicator-valueslot-color-accent"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `indicator.unitslot.background.tint`

<a id="entry-indicator-unitslot-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.valueslot.background.tint`

<a id="entry-indicator-valueslot-background-tint"></a>

染色

根据 sys.color.tint.default 设置 background-color。

将填充与适合该表面的前景色角色配合使用。根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unit.text.size.l`

<a id="entry-indicator-unit-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `indicator.unit.text.size.m`

<a id="entry-indicator-unit-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `indicator.unit.text.size.s`

<a id="entry-indicator-unit-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `indicator.unit.text.size.xl`

<a id="entry-indicator-unit-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `indicator.unit.text.size.xs`

<a id="entry-indicator-unit-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `indicator.unit.text.size.3xl`

<a id="entry-indicator-unit-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unit.text.size.4xl`

<a id="entry-indicator-unit-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unit.text.size.xxl`

<a id="entry-indicator-unit-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `indicator.unit.text.size.xxs`

<a id="entry-indicator-unit-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。

## `indicator.unitslot.text.size.l`

<a id="entry-indicator-unitslot-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `indicator.unitslot.text.size.m`

<a id="entry-indicator-unitslot-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `indicator.unitslot.text.size.s`

<a id="entry-indicator-unitslot-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `indicator.unitslot.text.size.xl`

<a id="entry-indicator-unitslot-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `indicator.unitslot.text.size.xs`

<a id="entry-indicator-unitslot-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `indicator.valueslot.text.size.l`

<a id="entry-indicator-valueslot-text-size-l"></a>

大

text.size.l 使用 l 字号变量。

## `indicator.valueslot.text.size.m`

<a id="entry-indicator-valueslot-text-size-m"></a>

中等

text.size.m 使用 m 字号变量。

## `indicator.valueslot.text.size.s`

<a id="entry-indicator-valueslot-text-size-s"></a>

小

text.size.s 使用 s 字号变量。

## `indicator.unitslot.text.size.3xl`

<a id="entry-indicator-unitslot-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unitslot.text.size.4xl`

<a id="entry-indicator-unitslot-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.unitslot.text.size.xxl`

<a id="entry-indicator-unitslot-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `indicator.unitslot.text.size.xxs`

<a id="entry-indicator-unitslot-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。

## `indicator.valueslot.text.size.xl`

<a id="entry-indicator-valueslot-text-size-xl"></a>

极大

text.size.xl 使用 xl 字号变量。

## `indicator.valueslot.text.size.xs`

<a id="entry-indicator-valueslot-text-size-xs"></a>

极小

text.size.xs 使用 xs 字号变量。

## `indicator.valueslot.text.size.3xl`

<a id="entry-indicator-valueslot-text-size-3xl"></a>

三倍特大

将主题的 3xl 字号应用于选中的内容。

根据 sys.typography.fontSize.3xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.valueslot.text.size.4xl`

<a id="entry-indicator-valueslot-text-size-4xl"></a>

四倍特大

将主题的 4xl 字号应用于选中的内容。

根据 sys.typography.fontSize.4xl 设置 font-size。

与合适的字体、行高和换行行为组合使用；改变字号会改变文本度量，并可能影响换行和布局。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `indicator.valueslot.text.size.xxl`

<a id="entry-indicator-valueslot-text-size-xxl"></a>

超大

text.size.xxl 使用 xxl 字号变量。

## `indicator.valueslot.text.size.xxs`

<a id="entry-indicator-valueslot-text-size-xxs"></a>

超小

text.size.xxs 使用 xxs 字号变量。
