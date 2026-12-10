# css / 状态前缀 CSS

<!-- Generated from native authoring; do not edit. -->

[English](css.md)

<a id="entry-css"></a>

CSS 样式

应用没有更具体原生样式辅助函数的 CSS，包括显式限定作用范围的规则。

接受属性字典或 cssText；函数形式的 cssText 接收宿主，并返回字典或声明字符串。显式提供 state、selector 或 direct 参数时使用规则方式；否则由路径选择方式，最终回退为内联属性。

根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

vars 写入由路径派生的自定义属性，需要对应的使用方。规则定位及直接子元素匹配与直接内联定位不同；不要根据组件前缀推断其作用于全部后代。

位置参数顺序: `display` → `position` → `width` → `height` → `minWidth` → `minHeight` → `maxWidth` → `maxHeight` → `padding` → `paddingTop` → `paddingRight` → `paddingBottom` → `paddingLeft` → `margin` → `marginTop` → `marginRight` → `marginBottom` → `marginLeft` → `gap` → `color` → `background` → `backgroundColor` → `border` → `borderRadius` → `opacity` → `overflow` → `transform` → `transition` → `whiteSpace` → `zIndex` → `setProperty` → `removeProperty` → `getPropertyValue` → `selector` → `method` → `direct` → `cssText`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `display` | `string` | 应用样式的目标的 CSS display 模式，例如 block、flex、grid 或 none。 |
| `position` | `string` | 应用样式的目标的 CSS 定位模式，例如 relative、absolute、fixed 或 sticky。 |
| `width` | `string` | 应用样式的目标的 CSS 宽度；使用 CSS 长度、百分比或受支持的尺寸关键字。 |
| `height` | `string` | 应用样式的目标的 CSS 高度；使用 CSS 长度、百分比或受支持的尺寸关键字。 |
| `minWidth` | `string` | 应用样式的目标的 CSS 最小宽度约束。 |
| `minHeight` | `string` | 应用样式的目标的 CSS 最小高度约束。 |
| `maxWidth` | `string` | 应用样式的目标的 CSS 最大宽度约束。 |
| `maxHeight` | `string` | 应用样式的目标的 CSS 最大高度约束。 |
| `padding` | `string` | CSS 内边距简写，接受一至四个边的值。 |
| `paddingTop` | `string` | 顶部边缘的 CSS 内边距。 |
| `paddingRight` | `string` | 右侧边缘的 CSS 内边距。 |
| `paddingBottom` | `string` | 底部边缘的 CSS 内边距。 |
| `paddingLeft` | `string` | 左侧边缘的 CSS 内边距。 |
| `margin` | `string` | CSS 外边距简写，接受一至四个边的值。 |
| `marginTop` | `string` | 顶部边缘的 CSS 外边距。 |
| `marginRight` | `string` | 右侧边缘的 CSS 外边距。 |
| `marginBottom` | `string` | 底部边缘的 CSS 外边距。 |
| `marginLeft` | `string` | 左侧边缘的 CSS 外边距。 |
| `gap` | `string` | 网格或 flex 项之间的 CSS 间距；一个值设置两个轴，两个值依次设置行间距和列间距。 |
| `color` | `string` | 应用样式的目标的 CSS 前景颜色；使用颜色值或受支持的前景令牌。 |
| `background` | `string` | 应用样式的目标的 CSS 背景简写，包括受支持的填充令牌或显式图像和颜色。 |
| `backgroundColor` | `string` | 应用样式的目标的 CSS 背景颜色；使用颜色值或受支持的填充令牌。 |
| `border` | `string` | CSS 边框宽度、样式和颜色的简写；受支持的边框令牌根据属性上下文解析。 |
| `borderRadius` | `string` | 应用样式的目标的 CSS 圆角；接受受支持的圆角令牌或 CSS 圆角值。 |
| `opacity` | `string` | 应用样式的目标及其已渲染内容的 CSS 不透明度，范围从透明到不透明。 |
| `overflow` | `string` | 应用样式的目标之外的内容的 CSS 溢出行为；使用一个值，或分别指定水平和垂直值。 |
| `transform` | `string` | 应用于目标的 CSS transform，例如 translate、rotate 或 scale。 |
| `transition` | `string` | 描述属性、持续时间、时间函数和延迟的 CSS transition 简写。 |
| `whiteSpace` | `string` | 应用样式的目标内的 CSS 空白和换行处理。 |
| `zIndex` | `string` | 应用样式的目标的 CSS 堆叠顺序，受其堆叠上下文约束。 |
| `setProperty` | `string` | 来自样式声明方法的兼容入口 setProperty。它不是 CSS 声明或可调用的 JAML 操作；不要将其作为样式参数传入。 |
| `removeProperty` | `string` | 来自样式声明方法的兼容入口 removeProperty。它不是 CSS 声明或可调用的 JAML 操作；不要将其作为样式参数传入。 |
| `getPropertyValue` | `string` | 来自样式声明方法的兼容入口 getPropertyValue。它不是 CSS 声明或可调用的 JAML 操作；不要将其作为样式参数传入。 |
| `selector` | `string` | 选择器<br>默认根据样式路径自动创建。 |
| `method` | `string` | 应用方式<br>默认根据样式路径自动选择。<br>选项: `vars` — vars — 变量 — valueOrigin: `name`, `rule` — rule — 规则 — valueOrigin: `name`, `props` — props — 属性 — valueOrigin: `name` |
| `direct` | `boolean` | 仅作用于直接孩子<br>子元素选择器默认匹配直接子元素；有效 direct 值为 false 时，匹配所有后代元素。 |
| `cssText` | `functionOrString` | CSS 内容<br>可以是字符串，也可以是返回字典或字符串的函数。<br>支持简写 |

内联 CSS 样式及其伪类/状态作用域变体。每个变体都是独立函数——它们**并不**嵌套在 `css` 下。

## 变体

<a id="variants"></a>

-   **`css(key:val;...)`** — 始终应用于元素
-   **`hover(key:val;...)`** — 在 `:hover` 状态下应用
-   **`visited(key:val;...)`** — 已声明的兼容辅助函数，在当前基线中不含 `:visited` 映射；请使用显式选择器
-   **`active(key:val;...)`** — 在 `:active` 状态下应用
-   **`focus(key:val;...)`** — 在 `:focus` 状态下应用
-   **`disabled(key:val;...)`** — 作用域限定于 `:disabled`
-   **`checked(key:val;...)`** — 作用域限定于框架的 `.jam-checked` 类
-   **`indeterminate(key:val;...)`** — 作用域限定于框架的 `.jam-indeterminate` 类
-   **`before(key:val;...)`** — 应用于 `::before` 伪元素
-   **`after(key:val;...)`** — 应用于 `::after` 伪元素

每个变体都接受分号分隔格式的任意 CSS 键值对。原始 CSS 值与显式 `var(...)` 引用同样有效。

## 状态覆盖与 `method:rule`

<a id="state-overrides-and-methodrule"></a>

普通 `css(...)` 会将声明作为内联样式应用，而 `hover(...)`、`active(...)`、`focus(...)` 等带状态前缀的变体则使用作用域样式表规则。如果两者设置了同一个 CSS 属性，内联声明的优先级更高，导致状态值无法生效。

当状态需要覆盖同一属性时，请在基础 `css(...)` 样式中设置 `method:rule`。这会让基础声明也通过作用域规则输出，从而使状态选择器得以正常胜出。`method` 仅作路由元数据使用，不会作为 CSS 属性输出。

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Hover me',
    styles: ['css(method:rule;background-color:primary;color:onprimary)', 'hover(background-color:secondary;color:onsecondary)']
};
```

## 属性感知的令牌值

<a id="property-aware-token-values"></a>

在支持的属性中，裸写的顶层值可以直接指定设计系统令牌。解析结果取决于所属的 CSS 属性，因此同一个词在不同声明中能呈现对应的正确含义。例如，`xs` 在 `padding` 中表示间距，在 `border` 中表示边框宽度；`primary` 在 `background` 中表示默认填充色，在 `color` 中表示前景色，在 `border` 中则表示柔和的描边色。

| CSS 上下文 | 可接受的值 | 解析结果 |
| --- | --- | --- |
| `padding*`、`margin*`、`gap`、`row-gap`、`column-gap`、`grid-gap`、`grid-row-gap`、`grid-column-gap` | `xxs`、`xs`、`s`、`m`、`l`、`xl`、`xxl` | `--jam-space-*` |
| `border-radius` 及各圆角属性 | `xxs`、`xs`、`s`、`m`、`l`、`xl`、`xxl` | `--jam-border-radius-*` |
| 边框各边简写与宽度、`outline`、`column-rule` | `xxs`、`xs`、`s`、`m`、`l`、`xl`、`xxl` | `--jam-border-width-*` |
| `font-size` | `xxs`、`xs`、`s`、`m`、`l`、`xl`、`xxl`、`3xl`、`4xl` | `--jam-typography-font-size-*` |
| `background`、`background-color` | `primary`、`secondary`、`tertiary`、`quaternary`、`neutral`、`tint`、`elevated` | 对应的 `--jam-color-*-default` |
| `background`、`background-color` | `lowest`、`lower`、`default`、`higher`、`highest` | 对应的 `--jam-color-surface-*` |
| `color` | `default`、`strong`、`subtle`、`muted`、`faint`、`accent`、`primary`、`secondary`、`tertiary`、`quaternary` | 对应的 `--jam-color-fg-*`；`accent` 为 `primary` 的别名 |
| `color` | `onprimary`、`onsecondary`、`ontertiary`、`onquaternary` | 对应的 `--jam-color-on-*` |
| 边框各边简写及描边色属性 | `primary`、`secondary`、`tertiary`、`quaternary` | 对应的 `--jam-color-*-subtle` |
| 边框各边简写及描边色属性 | `subtle`、`muted`、`faint` | 对应的 `--jam-color-outline-*` |
| 边框各边简写及描边色属性 | `lowest`、`lower`、`default`、`higher`、`highest` | 对应的 `--jam-color-surface-*` |
| `box-shadow` 中的令牌段 | `xxs`、`xs`、`s`、`m`、`l`、`xl`、`xxl`；`primary.xs` / `primary-xs` 至 `primary.xl` / `primary-xl` | 对应的 `--jam-shadow-*`，支持逗号分隔的复合值 |
| `text-shadow` 中的令牌段 | `xs`、`s`、`m`；`primary.xs` / `primary-xs` 至 `primary.m` / `primary-m` | 对应的 `--jam-text-shadow-*`，支持逗号分隔的复合值 |
| `filter: drop-shadow(...)` 中的单个令牌参数 | 解析为单层且无扩展半径（spread）的外部阴影令牌 | 对应的 `--jam-shadow-*` |

紧凑形式的 on-color 值刻意省略了点号：在 `css(color:...)` 内请使用 `onprimary`；`color.on.primary` 是独立的原生样式路径。

该解析发生在既有颜色简写之前，因此属性语义优先：`border:solid xs primary` 会使用 `--jam-color-primary-subtle`，而不是计算得到的强调色。小写的 `ac`、`onac`、`lumitext(N)` 和 `colortext`/`colortext[n]`、CSS 命名颜色、语义色组名以及已注册的自定义颜色在支持颜色的声明中仍可正常使用。

替换机制适用于原生单数 `style` 参数（字符串或字典）、`css(...)`、所有带状态前缀的 CSS 样式、`Styles.props(...)`、作用域规则字典以及字典形式的 `Styles.stylesheet({...})`。字典替换是递归进行的，因此 `Styles.stylesheet({...})` 内嵌套选择器声明中的令牌值同样会被解析。`calc(...)`、渐变、`var(...)`、URL 以及引号内容内部的裸值保持不变。唯一的函数例外是 `filter: drop-shadow(token)`，其中可识别的单个阴影令牌会被解析；其他函数内部的值请显式使用 `var(--jam-...)` 引用。

例如，`box-shadow: xs inset, primary-xl` 会保留两层阴影，`filter: blur(0.125rem) drop-shadow(primary.xl)` 会保留外围滤镜。用于 `drop-shadow` 的令牌值必须仅包含偏移、可选模糊与颜色；复合阴影、内阴影或含扩展半径的盒阴影需编写显式的 `drop-shadow` 配方。

字符串形式的样式表已是编译后的 CSS，不会再解析这些简写。特别是以 `Styles.stylesheet(indexStyle)` 方式导入的主题 SCSS，必须显式使用 `var(--jam-...)` 引用。仅在需要运行时属性感知替换时才使用字典形式。

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Interactive',
    styles: ['css(padding:xs s;border:solid xs primary;background:tint)', 'hover(transform:scale(1.05))', 'active(transform:scale(0.95))']
};
```

第一条声明将 `padding` 解析为 `--jam-space-xs` 与 `--jam-space-s`，将边框宽度解析为 `--jam-border-width-xs`，将边框颜色解析为 `--jam-color-primary-subtle`，并将背景解析为 `--jam-color-tint-default`。若需强对比的彩色填充，请显式配对上下文：`css(background:primary;color:onprimary)`。
