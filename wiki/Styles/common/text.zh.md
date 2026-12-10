# common.text

<!-- Generated from native authoring; do not edit. -->

[English](text.md)

`Styles.text.*` — 字体与文本样式。

---

## 变体

<a id="variants"></a>

### `shimmer`

<a id="entry-text-shimmer"></a>

在现有文字上扫过柔和的高光流光效果。

带遮罩的高光在文字的装饰性副本上掠过，原始文字保持可见、可选中且可无障碍访问。对于截断省略的标题，高光会跟随可见省略号并保持被裁剪字符隐藏。百分比宽度与扫光行程均基于元素盒尺寸；光带完全离开盒区后再开始下一轮循环。开启减少动态效果（包括实时切换系统偏好）时回退为普通文字。

表示进行中的活动时，请使用按内容自适应尺寸的文本元素，由应用活动状态控制 shimmer 的启用与移除。保留有意义的状态文案，并在任务完成、失败或取消时停止该效果。此装饰样式本身不会检测活动或度量进度。

请应用于专用的 Light DOM 文本元素或原生插槽标题。交互控件与图标应置于文本目标之外；宿主保留自身的背景与动画。

位置参数顺序: `shimmer` → `color` → `highlight` → `width` → `duration` → `delay` → `easing` → `direction`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `shimmer` | `boolean` | `false` | 是否启用单向循环扫光；为 false 时呈现普通文字。 |
| `color` | `string` | 未提供 | 基础文字颜色；省略时保留当前颜色。 |
| `highlight` | `string` | 运行时决定 (object) | 高光颜色，默认使用主题前景色。 |
| `width` | `string` | `30%` | 高光光带宽度，可为 CSS 长度或元素盒宽度的百分比（上限为盒宽）。 |
| `duration` | `number` | `2000` | 单次扫光时长（毫秒）。 |
| `delay` | `number` | `0` | 初始延迟（毫秒），并非每次循环之间的停顿。 |
| `easing` | `string` | `linear` | CSS 缓动或框架内置命名缓动。 |
| `direction` | `string` | `normal` | normal 从左向右扫过，reverse 从右向左扫过；均不往返交替。<br>选项: `normal`, `reverse` |

在已有文本元素上使用 `styles: ['text.shimmer(shimmer:true;color:faint;duration:2000)']`。默认处于关闭状态。高光会沿元素盒模型单向扫过。在文本较短的整行宽度元素上，大部分扫光都会掠过空白区域；如需在活动标题上扫光，请使用按内容自适应宽度的标签。

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['layout.flex(direction:column;gap:1rem)'],
    components: [
        {
            type: 'label',
            cap: 'Running command',
            styles: ['css(width:fit-content;align-self:flex-start)', 'text.shimmer(shimmer:true;color:faint;duration:2000)']
        },
        {
            type: 'label',
            cap: 'Working',
            styles: ['css(width:100%;box-sizing:border-box)', 'border(width:0.0625rem;style:solid;color:subtle)', 'text.shimmer(shimmer:true;color:faint;duration:2000)']
        }
    ]
};
```

### `text`

<a id="entry-text"></a>

字体族

为路径选中的目标配置字体排版。

映射字体、字号、字重、样式、装饰、间距、阴影、对齐、换行、行高、选择、缩进、光标和前景色字段；icon 路径使用自己的字体和阴影键。

字体排版选择 text，盒对齐选择 layout 或 align；包装元素需要保留几何结构时，针对插槽内容设置样式。

根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

位置参数顺序: `font` → `size` → `weight` → `style` → `decoration` → `spacing` → `shadow` → `align` → `whitespace` → `lineheight` → `userselect` → `indent` → `caretColor` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `font` | `string` | 字体族<br>支持简写<br>`{"cssKey":"fontFamily"}` |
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

为元素应用字体与文本相关的 CSS 属性。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Hello',
        styles: ['text(size:1.5rem;weight:bold;color:var(--jam-ac-color))']
    }
];
```

### `number`

<a id="entry-text-number"></a>

数字

使用所选预设改善数字文本的外观。

text.digit 在当前字体中启用等高和等宽数字。text.number 改为选择 DINPro、略大的字号和粗字重。

digit 需要当前字体支持数字变体；number 要呈现预期字形，需要可用的 DINPro。

这些预设不解析或格式化数值，number 也不是 digit 的别名。

数字专用字体样式（DINPro、粗体、1.025em）。

### `time`

<a id="entry-text-time"></a>

时间

应用适合时间类文字的紧凑等宽排版。

设置通用等宽字体、略大的字号、粗体字重和收紧的字间距。

这只控制排版；不格式化值，也不更新时钟。

等宽时间显示样式（monospace、粗体、1.1em、更紧凑的字距）。

### `digit`

<a id="entry-text-digit"></a>

数字

使用所选预设改善数字文本的外观。

text.digit 在当前字体中启用等高和等宽数字。text.number 改为选择 DINPro、略大的字号和粗字重。

digit 需要当前字体支持数字变体；number 要呈现预期字形，需要可用的 DINPro。

这些预设不解析或格式化数值，number 也不是 digit 的别名。

启用等高、等宽数字（lining tabular numerals），使数字占据稳定宽度。无参数。

### `ui`

<a id="entry-text-ui"></a>

界面字体

使用主题的 UI 字体族。

在选定目标上使用 sys.typography.fontFamily.ui 设置 font-family。

适用于普通界面文本；等宽字体或数字变体需求分别使用 text.mono 或 text.digit。

这些样式仅作用于局部。可复用的配色和尺寸体系由主题变量管理；应用预设不会重新定义主题。

使用当前激活主题的 `--jam-typography-font-family-ui` 字体族。无参数。

### `mono`

<a id="entry-text-mono"></a>

等宽字体

选择浏览器通用等宽字体族。

根 text.mono 扩展应用 text，将 font 设置为 monospace。

嵌套的 text.mono 预设使用主题等宽字体令牌；此根扩展不遵循该令牌。

在根层级，`text.mono` 设置 CSS 通用等宽字体族 `monospace`。

### 上下文文本预设

<a id="contextual-text-presets"></a>

嵌套的通用文本命名空间（如 `cap.text` 与 `value.text`）提供基于令牌的预设。其 `.mono` 路径使用 `--jam-typography-font-family-mono`，而 `.size.xxs`、`.size.xs`、`.size.s`、`.size.m`、`.size.l`、`.size.xl`、`.size.xxl`、`.size.3xl` 与 `.size.4xl` 使用对应的 `--jam-typography-font-size-*` 令牌。

根级 API 的设计刻意有所不同：`text.size` 是单值原子样式，而非预设命名空间。在根层级请使用 `text.size(value:xs)` 或 `text(size:xs)`；`text.size.xs` 仅在上下文通用文本命名空间（例如 `cap.text.size.xs`）下可用。

### 单项属性原子样式

<a id="individual-property-atoms"></a>

`text` 的每个参数也都提供独立的原子样式。例如：

-   `text.font(value:monospace)` — 设置字体族
-   `text.size(value:1.5rem)` 或 `text.size(value:xs)` — 设置字号
-   `text.weight(value:bold)` — 设置字重
-   `text.style(value:italic)` — 设置字体风格
-   `text.decoration(value:underline)` — 设置文本装饰线
-   `text.spacing(value:0.1em)` — 设置字间距
-   `text.shadow(value:1px 1px 2px black)` — 设置文本阴影
-   `text.align(value:center)` — 设置文本对齐
-   `text.whitespace(value:nowrap)` — 设置空白符处理方式
-   `text.lineheight(value:1.5)` — 设置行高
-   `text.userselect(value:none)` — 设置文本选中行为
-   `text.indent(value:2em)` — 设置首行缩进
-   `text.caretColor(value:red)` — 设置光标颜色
-   `text.color(value:red)` — 设置文本颜色

每个原子变体均接受单个 `value` 参数。

## `text.font`

<a id="entry-text-font"></a>

字体族

将 `value` 写入 `font-family`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 字体族 |

## `text.size`

<a id="entry-text-size"></a>

大小

将 `value` 写入 `font-size`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 大小 |

## `text.align`

<a id="entry-text-align"></a>

对齐

将 `value` 写入 `text-align`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 对齐 |

## `text.color`

<a id="entry-text-color"></a>

文本颜色

将 `value` 写入 `color`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 文本颜色 |

## `text.style`

<a id="entry-text-style"></a>

样式

将 `value` 写入 `font-style`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 样式 |

## `text.indent`

<a id="entry-text-indent"></a>

缩进

将 `value` 写入 `text-indent`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 缩进 |

## `text.shadow`

<a id="entry-text-shadow"></a>

阴影

将 `value` 写入 `text-shadow`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 阴影 |

## `text.weight`

<a id="entry-text-weight"></a>

字重

将 `value` 写入 `font-weight`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 字重 |

## `text.spacing`

<a id="entry-text-spacing"></a>

间距

将 `value` 写入 `letter-spacing`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 间距 |

## `text.caretColor`

<a id="entry-text-caretcolor"></a>

光标颜色

将 `value` 写入 `caret-color`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 光标颜色 |

## `text.decoration`

<a id="entry-text-decoration"></a>

装饰

将 `value` 写入 `text-decoration`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 装饰 |

## `text.lineheight`

<a id="entry-text-lineheight"></a>

行高

将 `value` 写入 `line-height`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 行高 |

## `text.userselect`

<a id="entry-text-userselect"></a>

用户选择

将 `value` 写入 `user-select`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 用户选择 |

## `text.whitespace`

<a id="entry-text-whitespace"></a>

空白处理

将 `white-space` 写入 `value`。

需要同时配置多个相关属性时，使用更完整的 text 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 空白处理 |
