# 主题令牌

[English](tokens.md)

JAML 主题编写采用项目级的原语基础、注册层、混合运行时令牌投影以及延迟执行的图表配方：

```text
ref (authoring only)
  -> sys
  -> cmpt
  -> chart
  -> swatch registration { sys, cmpt, chart?, light? | dark? }
  -> active resolved layers { sys, cmpt, chart?, light?, dark? }
  -> runtime Tokens { ...sys, cmpt, chart }
```

设计时配方路径可以与令牌模块并存，用于校验、导入、导出以及设计工具链，但它们并非类似 `recipe.foo.bar` 的令牌路径。配方是用于设计交接与导入/导出的路径，会在运行时之前编译为完整的 CSS 样式表。

`ref` 是纯源数据。主题模块可以在构建 `sys`、`cmpt`、`chart` 或生成样式表声明时使用它，但必须在注册前完成解析。切勿将 `ref` 放入 `swatch.tokens`、暴露 `Tokens.ref`、调用 `tokenize(ref, 'ref')` 或输出 `--jam-ref-*` 自定义属性。

请按以下职责进行拆分：

| 需求                            | 归属层     |
| ------------------------------- | ---------- |
| 稳定的编写期原语基础            | `ref`      |
| 主题/配色板语义决策             | `sys`      |
| 可复用或需参与计算的基础组件值  | `cmpt`     |
| 编译为样式表 CSS 的设计交接路径 | 配方元数据 |
| 延迟解析的图表库配置配方        | `chart`    |

## 内置运行时基线

<a id="built-in-runtime-baseline"></a>

Jam-UI 会在 `initTheme()` 运行时、加载或应用任何主题之前，注册内置的 `{ sys, cmpt, chart }` 令牌层。运行时会将 `sys` 平铺投影到顶层，并将组件和图表值保留在 `Tokens.cmpt` 和 `Tokens.chart` 下。因此，在正常应用渲染期间以及取消应用主题后，`Tokens.space.xl`、`Tokens.border.width.m`、`Tokens.cmpt.gridline.color` 和 `Tokens.chart.textStyle.color` 等路径均可用。`Tokens.sys`、`Tokens.ref`、`Tokens.light` 和 `Tokens.dark` 不存在。

在文档化的运行时中，配色板会提供完整的当前激活 `sys` 树。`setRuntimeTokens()` 会将该树直接展开到 `Tokens` 上；仅对 `cmpt` 和 `chart` 在其内置层之上执行深度合并。请如[令牌模块契约](#token-module-contract)所示，在编写模块中将导出的 `sysLit` 与你的修改合并后再调用 `tokenize()`，以构建完整的 `sys`。稀疏的 `sys` 注册可能会导致 JavaScript 消费方访问 `Tokens.color` 等路径时得到 `undefined`，即使内置 CSS 变量仍然可用。

`Theme.currTokenLayers` 暴露了所选配色板已解析的注册层。其 `sys` 和 `cmpt` 包含当前选定模式的覆盖值，而可选的 `light` 和 `dark` 保存生成的稀疏配对。它不是完整的内置回退视图。取消应用主题会恢复内置 `Tokens` 投影，并将这些检查层清空为空对象；`Theme.currTokenDarkMode` 变为 `undefined`。日常读取当前生效值请使用 `Tokens`。

导出的 TypeScript 类型结构保留了注册态与运行时的区分：

| 类型                  | 结构                                                                        |
| --------------------- | --------------------------------------------------------------------------- |
| `ThemeModeTokens`     | 局部 `{ sys: Dictionary; cmpt: Dictionary }` 模式覆盖                       |
| `ThemeTokens`         | 可选根层以及可选的 `light` / `dark`；运行时拒绝同时提供两种模式             |
| `ResolvedThemeTokens` | 生效的 `{ sys; cmpt; chart }` 根层加上可选的生成稀疏 `{ light; dark }` 配对 |
| `Tokens`              | 暴露为 `globalThis.Tokens` 的混合 `{ ...sys; cmpt; chart }` 运行时字典      |

内置令牌字面量可通过已文档化的主题导出获取。令牌包装器保留 `.value`；由自适应构建器创建的包装器还会暴露 `.build(el)` 以获取计算后的运行时值。ECharts 主题构建器会消费这些构建器，从而让亮/暗模式、强调色、色组及配色板变更能够针对图表元素进行解析。

## 使用令牌

<a id="consuming-tokens"></a>

| 消费方                    | 用法                                                                     | 解析方式                                   |
| ------------------------- | ------------------------------------------------------------------------ | ------------------------------------------ |
| JavaScript 样式/模块代码  | `Tokens.space.s`、`Tokens.border.radius.m`、`Tokens.cmpt.gridline.color` | 系统路径扁平访问；组件路径保留 `cmpt`      |
| CSS/SCSS                  | `var(--jam-space-s)`、`var(--jam-border-radius-m)`                       | 浏览器解析输出的自定义属性                 |
| JAML `style` / `css(...)` | `padding:s;gap:s;border-radius:m`                                        | 受支持的属性感知简写会解析为令牌变量       |
| 元素感知的运行时值        | 自适应令牌包装器的 `.build(el)`                                          | 自适应函数针对该元素进行解析               |
| ECharts 配方              | `chart` 覆盖与令牌包装器                                                 | 图表构建器结合图表的模式与调色板计算最终值 |

有关确切的简写覆盖范围，请阅读[属性感知 CSS 值](../Styles/common/css.zh.md#property-aware-token-values)。原始样式表字符串不会执行该替换。当需要感知后续配色板或全局模式变更时，请在使用处再访问令牌：运行时在应用新的激活投影时会替换 `globalThis.Tokens`。

```json jaml-playground
{
    "type": "card",
    "stylize": "tile",
    "cap": "Token-backed spacing",
    "style": "padding:m;gap:s;border-radius:l",
    "components": [{ "type": "label", "cap": "The active swatch supplies these values." }]
}
```

## 模式特定覆盖

<a id="mode-specific-overrides"></a>

主题可以在配色板的令牌中编写单个稀疏的 `light` 或 `dark` 覆盖分支。切勿同时编写两个分支；当两个分支同时存在时，Jam-UI 会抛出异常：

```js
import { shadowToken, tokenize } from '@jam/jam-ui';

const darkSysLit = {
    shadow: {
        s: shadowToken('0rem', '0.125rem', '0.5rem', 'hsl(210 80% 20% / 0.33)')
    }
};
const darkSys = tokenize(darkSysLit);

const tokens = {
    sys,
    cmpt,
    chart,
    dark: { sys: darkSys }
};
```

已注册的根 `sys` 和 `cmpt` 桶为另一模式提供回退值。如果编写了 `dark`，Jam-UI 会在该已注册根层中查找每个匹配路径，并将该值存入生成的稀疏 `light` 分支；编写 `light` 则会生成对应的 `dark` 回退。解析顺序为：

```text
author-built complete root -> selected light/dark override
```

模式分支是根 `sys` 和 `cmpt` 层的精确路径子集。分支不能引入新的令牌路径，且 `light` 或 `dark` 内不支持 `chart`。回退值必须存在于已注册的根层中；规范化过程不会去内置树中查找它。在配色板规范化期间，不受支持的模式根以及在相同路径上缺少原语或令牌包装器回退的模式叶子都会被丢弃。Jam-UI 会发出一条 `lime.warn`，列出该配色板被丢弃的路径。

只有全局（body 级）模式才会选择这些配对。将亮/暗模式应用到嵌套元素上不会替换全局运行时令牌，也不会重建主题令牌样式表。当 body 模式切换时，Jam-UI 会同步重建 `Theme.currTokenLayers`、替换 `globalThis.Tokens`，并从选定后的根 `sys` 和 `cmpt` 值输出 CSS 变量。`tokens2StyleSheet()` 永远不会输出存储的 `light` 或 `dark` 分支。

`chart` 始终保持为单一声明式根，不参与模式配对。在构建图表主题时，其自适应值会继续针对图表元素解析。

## `ref`

`ref` 是稳定的编写期原语基础。它属于项目级而非主题局部，且永远不是运行时令牌桶。

适合放入 `ref` 的内容：

-   数值刻度
-   共享的 `space`、`border.radius` 和 `border.width` 几何刻度
-   不透明度、字型和字体刻度
-   位于 `shadow.x`、`shadow.y` 和 `shadow.blur` 下的绝对阴影原语
-   位于 `shadow.relX`、`shadow.relY` 和 `shadow.relBlur` 下的字体相对阴影原语
-   非颜色几何常量，例如渐变角度、z-index 值和层级数值
-   必要时的极简字面 CSS 常量，例如 `transparent`、`currentColor`、`none`、边框样式和字体族名称

不要放入 `ref` 的内容：

-   页面角色，例如 sidebar 或 panel
-   产品或业务领域决策
-   主题特定的语义决策
-   视觉配方
-   静态语义色板，例如 `blue[500]`、`gray[900]` 或 `red[400]`

正确示例：

```js
const ref = {
    space: {
        2: '0.125rem',
        4: '0.25rem',
        8: '0.5rem',
        12: '0.75rem'
    },
    gradient: {
        angle: {
            horizontal: '90deg',
            vertical: '180deg',
            diagonal: '135deg'
        }
    },
    shadow: {
        x: { 0: '0rem', 3: '0.1875rem', 5: '0.3125rem' },
        y: { 0: '0rem', 1: '0.0625rem', 3: '0.1875rem' },
        blur: { 0: '0rem', 2: '0.125rem', 16: '1rem' },
        relX: { 0: '0em', 1: '0.0625em', 3: '0.1875em' },
        relY: { 0: '0em', 1: '0.0625em', 3: '0.1875em' },
        relBlur: { 0: '0em', 2: '0.125em', 4: '0.25em' }
    },
    border: {
        style: {
            solid: 'solid',
            dashed: 'dashed',
            none: 'none'
        },
        radius: {
            2: '0.125rem',
            4: '0.25rem',
            8: '0.5rem',
            12: '0.75rem'
        },
        width: {
            1: '0.0625rem',
            2: '0.125rem',
            4: '0.25rem'
        }
    }
};
```

将该对象作为纯数据导出。运行时模块在构建各自的字面字典时消费其中的值；`ref` 本身既不被令牌化，也不被注册。

## `sys`

`sys` 是主题/配色板的语义决策层。它回答诸如以下问题：

```text
What does this theme consider primary surface, normal text, weak border, dangerous state, dense spacing?
```

适合放入 `sys` 的内容：

-   语义颜色决策
-   语义化的间距、圆角/线宽/边框样式、排版、阴影、文字阴影、渐变、动效、缓动曲线和不透明度决策
-   主题级状态决策
-   由自定义色或业务色派生的数值

不要放入 `sys` 的内容：

-   组件局部部件，例如卡片标题或输入框辅助文字
-   父子上下文配方，例如侧边栏按钮悬停态
-   不会随主题或配色板变化的值
-   直接的页面布局配方

内置的非颜色 `sys` 分组包括：

```text
space
border.radius
border.width
border.style
opacity
typography.fontSize
typography.lineHeight
typography.fontFamily
typography.fontWeight
shadow
textShadow
gradient
motion
timing
zIndex
```

主题只应调整这些值，而不要添加框架不会消费的分组。

可以将设计系统清单作为词汇参考，再将其适配为 JAML 对象路径。例如，Figma 风格的 `size_padding_s` 对应 `sys.space.s`，而其参考原语为 `ref.space[8]`。

请保持各类别之间的边界清晰：

-   `space`：供内边距、外边距、间距以及紧凑布局配方消费的共享语义刻度。尽管共用同一刻度，这些 CSS 属性仍承担不同的布局职责。
-   `border.radius`：圆角形态决策。
-   `border.width`：描边粗细决策。
-   `typography`：字号、行高、字体族与字重。在 Jam-UI 2.0.0 及更高版本中，`typography.fontFamily.ui` 设置页面字体，`fontFamily.mono` 设置等宽代码字体；早期运行时需要显式编写 `body { font-family: var(--jam-typography-font-family-ui) }` 配方。
-   字体栈中的每种字体都有各自的垂直度量，浏览器会按第一个已安装字体渲染。如果某字体的上升部（ascent）与下降部（descent）围绕大写字母高度（cap height）分布不均，文字在所有控件中都会偏高或偏低。可通过主题局部的字体别名重新平衡度量，并在字体栈中用该别名替代原始字体族：

    ```scss
    @font-face {
        font-family: 'My Theme Condensed';
        src: local('DIN Condensed Bold'), local('DINCondensed-Bold');
        ascent-override: 86%; // cap height + the gap left for descent
        descent-override: 15%;
        line-gap-override: 0%;
    }
    ```

    选取覆盖值使 `ascent − capHeight ≈ descent`；可通过 `CanvasRenderingContext2D.measureText()` 读取这三个值（`fontBoundingBoxAscent`、`fontBoundingBoxDescent` 以及大写字母的 `actualBoundingBoxAscent`）。

-   `opacity`：语义透明层级。
-   `border.style`：可复用的描边样式，如 solid、dashed 或 none。
-   `shadow`：由绝对 `ref` 几何尺寸与阴影颜色组合而成的完整主题盒阴影值。
-   `textShadow`：完整的字体相对文字阴影值，在前景上下文需要时包含 `primary` 和 `onPrimary` 族。
-   `gradient`：`deg`、`degAlter` 以及用于构建组件光泽图像的双色标 `color.overlay`、`color.modal` 和 `color.primary` 配对。

-   `motion`：交互时长决策，如 fast、default 和 slow。
-   `timing`：作为完整 CSS 缓动函数值暴露的具名缓动曲线。

内置阴影刻度为 `xxs`（无阴影）、`xs`、`s`、`m`、`l`、`xl` 和 `xxl`，外加 `primary.xs` 到 `primary.xl`。请保留这些键名；在配方中需要移除阴影时，请直接书写 CSS 关键字 `none`。

文字阴影刻度拥有独立键名：`xs`、`s` 和 `m`；`carved`（雕刻边缘效果，用于禁用文本）；`reverse.xs|s|m`（深色文本下的浅色阴影）；`primary.xs|s|m`；以及用于强调色填充上文本的 `onPrimary.xs|s|m`。扁平风格主题可将这两个刻度的所有级别设为零几何尺寸或透明值。复选框勾选标记的阴影通过 `cmpt.checkbox.markShadow` 控制（完整的 CSS `filter` 值，如 `none` 或 `drop-shadow(…)`）。另有少数内置标记（如表格排序控件）会在令牌刻度之外自行绘制 `filter: drop-shadow(…)`，这类效果请在配方中重新设置样式。

内置基线提供了 `typography.fontSize` 键名 `xxs`、`xs`、`s`、`m`、`l`、`xl`、`xxl`、`3xl` 和 `4xl`；`typography.fontWeight` 键名 `regular`、`medium`、`semibold` 和 `bold`；以及 `typography.lineHeight` 键名 `tight`、`default` 和 `loose`。其 `timing` 键名与 [TimingBeziers](../Plugins/animation.zh.md#timingbeziers--named-easing-curves) 中的具名曲线一一对应。

请在 `sys.mjs` 中使用上述几何原语和归属此处的语义阴影颜色决策来构建阴影。下方示例展示了一个中性半透明阴影和一个由强调色派生的主色阴影。请勿将颜色放入 `ref`，也不要在 SCSS 中重新拼装私有的 `x`/`y`/`blur` 变量：

```js
import { acToken, shadowToken } from '@jam/jam-ui';

const shadow = {
    s: shadowToken(ref.shadow.x[0], ref.shadow.y[1], ref.shadow.blur[2], 'hsl(0 0% 0% / 0.1)'),
    primary: {
        s: shadowToken(ref.shadow.x[0], ref.shadow.y[1], ref.shadow.blur[2], acToken(1, 1, 1, 0.15))
    }
};
```

内阴影层请使用 `shadowToken(offsetX, offsetY, blur, color, true)`；带扩展半径的外阴影层请使用 `shadowToken(offsetX, offsetY, blur, spread, color)`。封装对象的 `.build(el)` 会返回带有像素数值几何信息的 `{ offsetX, offsetY, blur, spread?, color }`，供图表编译阶段使用。

`gradientToken(type, arg, ...stops)` 接受 `'linear'` 加 CSS 角度，或 `'radial'` 加 CSS 径向渐变描述符。每个色标可以是颜色/令牌或 `[color, offset]`。返回值为 CSS 渐变值，其 `.build(el)` 方法会返回对应的 ECharts 渐变对象。

`unitToken(value, unit, modifier?)` 用于为编写令牌字面量创建封装单位值。`px2RemToken(value)` 和 `px2EmToken(value)` 是内置令牌模块使用的基于 16px 根字号的换算函数。

### 令牌构建器

<a id="token-builders"></a>

所有构建器均从 `@jam/jam-ui` 导出。颜色构建器会返回一个可在浏览器中自适应的 CSS 表达式，同时附带供图表值使用的 `.build(el)` 方法。

| 构建器                                                                               | 参数                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `acToken(h?, s?, l?, a?)`、`acToken[i](…)`                                           | 强调色，或色组中索引为 `i`（从 0 开始）的条目。对于 `h`、`s`、`l`：数字会乘以源通道（`1` 表示保持不变）；以 `+`、`-`、`*` 或 `/` 开头的字符串表示相对表达式（如 `'+5%'`）；其他字符串或 lumi 部件会替换该通道（如 `'20%'` 或 `lumiOPart(44)`）。`a` 为透明度数值或 `lumiAPart`。也支持传入 `{ h, s, l, a }` 对象。 |
| `hslToken(h, s, l, a?)`                                                              | 色相（角度）。数值型的 `s` 和 `l` 为比例值（`0.12` 即 12%）；两者均可为 lumi 部件。`a` 为透明度数值或 `lumiAPart`。                                                                                                                                                                                                |
| `lumiHslToken(h, s, level, bias?, a?)`                                               | 着色 lumi 颜色：色相（角度）、亮色模式下的饱和度比例，以及与 `lumiOPart` 相同的 lumi `level` 和 `bias`。暗色模式会自动降低或提高饱和度以维持明亮彩度；参见[着色颜色](./color.zh.md#tinted-colors-keep-their-chroma)。                                                                                              |
| `surfaceToken(level, bias?, alpha?)`                                                 | 等价于 `acToken(1, 0.015, lumiOPart(level, bias), alpha)`：带有强调色色相、饱和度为强调色 1.5% 的中性色。                                                                                                                                                                                                          |
| `lumiOPart(level, bias?)`、`lumiAPart(level)`                                        | 模式自适应的亮度与透明度部件；关于 `bias` 请参见[lumi 级别](./color.zh.md#lumi-levels-and-mode-strategy)。                                                                                                                                                                                                         |
| `acLumiOPart(level)`、`acLumiOPart[i](level)`                                        | 相对于强调色（或条目 `i`）而非页面模式定向的亮度部件；适用于该填充色之上的前景色。                                                                                                                                                                                                                                 |
| `colorTextToken()`、`colorTextToken(level)`、`colorTextToken[i](…)`                  | 不传 level 时，根据当前模式从强调色派生可读的有色前景；传入 level 时，在 `lumiOPart(level)` 亮度处取强调色色相。                                                                                                                                                                                                   |
| `shadowToken(x, y, blur, color, inset?)` 或 `shadowToken(x, y, blur, spread, color)` | 单层阴影。几何参数可传入 CSS 长度或单位令牌。`shadowComposer(main, ...layers)` 可将多层阴影合并为一个值。                                                                                                                                                                                                          |
| `gradientToken(type, arg, ...stops)`                                                 | `'linear'` 配角度，或 `'radial'` 配描述符。色标为颜色或 `[color, offset]`，其中数值型 offset 为比例（`0.45` 即 45%）。                                                                                                                                                                                             |

### 内置基线值

<a id="built-in-baseline-values"></a>

`sysLit` 提供以下基线值；主题将自身修改合并在其上。尺寸单位为 16px 根字号下的 rem。

| 路径                                                | 值                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `space.xxs` … `xxl`                                 | 0.125, 0.25, 0.375, 0.5, 0.75, 1, 1.25                                                                              |
| `border.radius.xxs` … `xxl`                         | 0.125, 0.25, 0.375, 0.5, 0.75, 1, 1.25                                                                              |
| `border.width.xxs` … `xxl`                          | 0.03125, 0.0625, 0.125, 0.1875, 0.25, 0.3125, 0.375                                                                 |
| `typography.fontSize.xxs` … `4xl`                   | 0.625, 0.75, 0.875, 1, 1.125, 1.25, 1.5, 1.75, 2                                                                    |
| `typography.fontWeight.regular` … `bold`            | 400, 500, 600, 700                                                                                                  |
| `typography.lineHeight.tight` / `default` / `loose` | 1.2, 1.5, 1.75                                                                                                      |
| `shadow.xxs` … `xxl` (offset-y / blur / spread)     | 0 / 0 / 0（透明）；0.0625 / 0.125；0.15 / 0.25；0.375 / 0.5625；0.625 / 0.75；1 / 1.5 / −0.25；1.25 / 1.75 / −0.375 |
| `shadow` 透明度                                     | `xs` … `xxl` 对应黑色与 `lumiAPart` 级别 12、10、10、12、18、25                                                     |
| `opacity.disabled` / `muted` / `faint`              | 0.75, 0.64, 0.18                                                                                                    |
| `motion.fast` / `default` / `slow`                  | 140ms, 220ms, 360ms                                                                                                 |
| `gradient.deg` / `degAlter`                         | `180deg`, `0deg`                                                                                                    |
| `gradient.color.overlay`、`gradient.color.primary`  | `[hsl(0 0% 100% / 0.1), hsl(0 0% 0% / 0.07)]`                                                                       |
| `gradient.color.modal`                              | `[hsl(0 0% 100% / 0.02), hsl(0 0% 0% / 0.02)]`                                                                      |
| `zIndex.modal`                                      | 10086                                                                                                               |

### 光泽与叠加图像

<a id="gloss-and-overlay-images"></a>

内置的 `cmpt.overlay.backgroundImage` 为 `gradientToken('linear', sys.gradient.deg, ...sys.gradient.color.overlay)`：即叠加绘制在按钮填充色上的双色标光泽层。`activeBackgroundImage` 使用 `degAlter`，在按下时翻转光泽方向；`overlay.primary` 则在强调色填充上使用 `gradient.color.primary`。修改 `sys.gradient` 配对即可一次性统一调整所有光泽效果。

如需多色标光泽，可用完整的渐变令牌覆盖 `cmpt.overlay` 图像。请保持各色标半透明，以便底层填充色及其悬停、按下状态依然能透出：

```js
import { gradientToken, hslToken as hsl, tokenize } from '@jam/jam-ui';

const gloss = gradientToken('linear', '180deg', [hsl(0, 0, 1, 0.35), 0], [hsl(0, 0, 1, 0.12), 0.45], [hsl(0, 0, 0, 0), 0.5], [hsl(0, 0, 0, 0.08), 1]);

export const cmpt = tokenize({
    overlay: {
        backgroundImage: gloss,
        primary: { backgroundImage: gloss }
    }
});
```

页眉等区域表面在样式表配方中也采用同类写法：在 `background-color` 令牌之上叠加 `background-image: linear-gradient(…)`。

### CSS 变量输出

<a id="css-variable-emission"></a>

`tokenize()` 会为 `sys` 和 `cmpt` 返回 CSS 变量引用。编写期的 `ref` 值已解析进这些运行时值中，永远不会获得 CSS 变量命名空间：

| 令牌路径                           | CSS 变量                             |
| ---------------------------------- | ------------------------------------ |
| `sys.space.s`                      | `--jam-space-s`                      |
| `sys.border.radius.m`              | `--jam-border-radius-m`              |
| `sys.border.width.m`               | `--jam-border-width-m`               |
| `sys.timing.ease`                  | `--jam-timing-ease`                  |
| `sys.color.primary.default`        | `--jam-color-primary-default`        |
| `sys.color.fg.primary`             | `--jam-color-fg-primary`             |
| `sys.color.on.primary`             | `--jam-color-on-primary`             |
| `sys.shadow.m`                     | `--jam-shadow-m`                     |
| `sys.textShadow.onPrimary.s`       | `--jam-text-shadow-on-primary-s`     |
| `cmpt.button.boxShadow`            | `--jam-button-box-shadow`            |
| `cmpt.table.thead.backgroundColor` | `--jam-table-thead-background-color` |
| `cmpt.stripy.odd.backgroundColor`  | `--jam-stripy-odd-background-color`  |
| `cmpt.divider.width`               | `--jam-divider-width`                |

切勿在输出的 CSS 变量名中加入 `size` 或 `sys`。语义尺寸刻度键名统一使用 `s`、`m` 和 `l`，不要使用 `sm`、`md` 或 `lg`。编写期 `ref` 几何保留数值物理键名；语义阴影组合归属 `sys` 或 `cmpt`。有关 `sys` 颜色族及状态词汇表，参见[主题颜色](color.zh.md)。

`tokens2StyleSheet()` 会将组件变量限定在其所属的框架选择器作用域内，而不是把所有变量都输出到 `body` 上：

| 组件令牌根                               | 输出选择器                                                  |
| ---------------------------------------- | ----------------------------------------------------------- |
| `button`                                 | `.jam-button-style, .jam-tag-style, jam-input[type="code"]` |
| `table`                                  | `jam-table, jam-tree, jam-list, jam-steps`                  |
| `checked`                                | `.jam-button-style, jam-switch`                             |
| `checkbox`、`radio`                      | `jam-switch, jam-options`                                   |
| `bento`、`gridline`、`stripy`、`divider` | 各自对应的 `.jam-*-group` 类                                |

自适应的 `sys` 颜色、阴影及渐变色标令牌会输出在 `.jam-lumi, .jam-colorprofile` 上；其他 `sys` 值则使用传入的根选择器。

形如 `--jam-<root>-<leaf>` 的原生配方钩子（例如十字准线的 `--jam-locator-color`）可以声明为 `cmpt` 值：`locator: { color: sys.color.primary.default }`。这样它就能像其他 `cmpt` 路径一样通过 `light` 或 `dark` 分支按模式配对（`light: { cmpt: { locator: { color: … } } }`），样式表无需再写模式专用规则。

## `cmpt`

`cmpt` 是框架支持的最小化组件令牌白名单，用于基础角色/元素样式。每个 `cmpt` 令牌都代表一个已被原生配方或其他计算所消费的组件自有值。

保持 `cmpt` 精简。仅当某个值会被复用、被其他位置引用或需要参与 `calc()` 等表达式时，才去覆盖既有扩展点。不要把按钮、输入框、标签或表格的所有属性都镜像到 `cmpt`；一次性的导入设计值应当编译进样式表配方。

当一个运行时令牌依赖另一个运行时令牌时，请直接传递令牌引用，而不是手动拼写其输出的 CSS 自定义属性名。对于源自 `ref` 的组件几何值，直接传入纯编写值，例如 `borderWidth: ref.border.width[2]`；对 `cmpt` 执行令牌化时会自动将其解析进组件自定义属性。切勿嵌入不存在的 `var(--jam-ref-border-width-2)` 引用。

以下是受支持的组件扩展点。每个叶子都会以 kebab-case 输出 `--jam-<path>`，例如 `button.hover.backgroundColor` 输出 `--jam-button-hover-background-color`：

| 根                                       | 叶子                                                                                                                                                                                               | 作用范围                                                                                                                                                          |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scrollBar`                              | `width`, `trackColor`, `thumbColor`, `thumbColorHover`                                                                                                                                             | 页面及元素内部的滚动条                                                                                                                                            |
| `overlay`                                | `backgroundImage`, `activeBackgroundImage`, `primary.backgroundImage`, `primary.activeBackgroundImage`                                                                                             | 按钮、标签、徽章与弹窗上的光泽和按压图像                                                                                                                          |
| `modal`                                  | `backgroundImage`                                                                                                                                                                                  | `modal` 角色表面                                                                                                                                                  |
| `element`                                | `padding`                                                                                                                                                                                          | 标签与图标的内部间距基准                                                                                                                                          |
| `header`                                 | `height`                                                                                                                                                                                           | [应用页眉高度](../JAML/component.zh.md#application-header-height)                                                                                                 |
| `shell`                                  | `gutter`, `radius`                                                                                                                                                                                 | [可切换的外壳留白布局](../JAML/component.zh.md#switchable-shell-gutter-layout)（`--jam-shell-gutter`、`--jam-shell-radius`；直角主题可将 `radius` 设为 `'0rem'`） |
| `button`                                 | `borderRadius`, `padding`, `boxShadow`, `borderColor`, `backgroundColor`, `color`, `hover.backgroundColor`, `hover.color`, `active.backgroundColor`, `active.color`                                | 按钮、标签、徽章与验证码输入框                                                                                                                                    |
| `table`                                  | `borderWidth`, `borderRadius`, `gridline.color`, `gridline.row.width`, `gridline.col.width`, `thead.*`, `tbody.borderWidth`, `tbody.borderColor`, `tbody.borderRadius`, `th.padding`, `td.padding` | 表格、树、列表与步骤条                                                                                                                                            |
| `label`                                  | `margin`                                                                                                                                                                                           | 标题间距                                                                                                                                                          |
| `input`                                  | `borderRadius`, `borderWidth`, `borderColor`, `backgroundColor`, `hover.backgroundColor`, `focus.outlineWidth`, `focus.outlineColor`                                                               | 输入框、开关、标签与进度条                                                                                                                                        |
| `tooltip`                                | `borderRadius`, `borderWidth`, `borderColor`, `backgroundColor`, `padding`, `boxShadow`                                                                                                            | 弹窗、提示框与通知                                                                                                                                                |
| `icon`                                   | `fontSize`, `textShadow`                                                                                                                                                                           | 图标插槽                                                                                                                                                          |
| `checkbox`                               | `borderColor`, `borderRadius`, `markColor`, `markImage`, `indeterminateImage`, `markShadow`, `markTransform`                                                                                       | 复选框外框与勾选标记（SVG 遮罩图像、`filter` 阴影、选中变换）；`markColor` 同样用于单选圆点与选项标记着色                                                         |
| `radio`                                  | `borderRadius`                                                                                                                                                                                     | 单选框外框                                                                                                                                                        |
| `alter`                                  | `color`                                                                                                                                                                                            | 奇偶交替布局中的交替行                                                                                                                                            |
| `caret`                                  | `color`                                                                                                                                                                                            | 文本插入符                                                                                                                                                        |
| `selection`                              | `backgroundColor`, `color`                                                                                                                                                                         | 文本选区                                                                                                                                                          |
| `checked`                                | `color`, `borderColor`, `backgroundColor`, `hover.backgroundColor`, `active.backgroundColor`                                                                                                       | 选中状态的按钮、开关与选项                                                                                                                                        |
| `extra`                                  | `color`, `backgroundColor`, `borderColor`                                                                                                                                                          | extra 插槽内容                                                                                                                                                    |
| `bento`, `gridline`, `stripy`, `divider` | 参见[子项分组值](#child-group-values)                                                                                                                                                              | 对应的 `group.*` 样式                                                                                                                                             |

`table.thead.*` 包含 `color`、`borderWidth`、`borderColor`、`borderRadius`、`backgroundColor`、`hover.backgroundColor`、`active.backgroundColor`、`backgroundImage` 和 `activeBackgroundImage`。主题还可以添加 `table.outline.width` / `table.outline.color`（表格外轮廓）：原生配方会读取它们，但它们没有内置默认值，且表格轮廓样式在应用时会在局部自行设置轮廓。`selection` 保留 `color: unset`，以便嵌入式代码编辑器保持自身的语法高亮颜色。

在 Jam-UI 2.0.0 及更高版本中，前景与形状默认值完整复现原生外观：`button.color` 和 `table.thead.color` 为 `currentColor`（继承的文本颜色），`button.hover.color` 跟随 `button.color`，`button.active.color` 跟随悬停色，因此仅设置 `button.color` 仍能让强调色按钮和着色按钮保持各自的前景色。`checkbox.markColor` 为 `lumiOPart(14)` 处的强调色，`checkbox.borderColor` 为 `fg.faint`，`checkbox.markImage` 和 `checkbox.indeterminateImage` 接受 CSS 遮罩图像值（通常是单色 SVG data URL），`checkbox.markShadow` 接受完整的 CSS `filter` 值（`none` 或 `drop-shadow(…)`，默认为 `drop-shadow(0.15em 0.2em 0.2em hsl(0 0% 0% / 0.45))`），`checkbox.markTransform` 设置选中标记的变换（默认为 `scale(1.25) translate(15%, -15%)`）；`options.disc` 会隐藏 `.check`，因此不受影响。外框圆角为 `border.radius.xs`（复选框）和 `border.radius.s`（单选框；如需圆形外框请使用 `'50%'`），`icon.textShadow` 为 `textShadow.primary.xs`，`divider.radius` 为 `999rem`（用于分隔线分组内的分隔线）。强调色表面等上下文配方对这些令牌保持更高优先级。没有独立输出选择器的颜色值会在每个颜色上下文上重新声明；参见[组件值的应用位置](./anatomy.zh.md#where-component-values-apply)。

表格子部件嵌套在 `table` 之下，包括 `table.gridline`、`table.thead`、`table.tbody`、`table.th` 和 `table.td`；它们并非独立的运行时根。子项分组样式暴露了 `bento`、`gridline`、`stripy` 和 `divider` 扩展点，因为它们的样式插件会消费这些主题值，并可通过显式参数在局部覆盖。其选择器与子项管理行为仍保留在原生样式配方中，而非令牌中。

`cmpt.divided` 和 `Tokens.divided` 已重命名为 `cmpt.divider` 和 `Tokens.cmpt.divider`，不保留兼容别名。输出的自定义属性使用 `--jam-divider-*` 前缀。

不要添加 `cap` 或 `value` 组件令牌树。请使用原生的 `cap.main|sub` 和 `value.major|main|sub|minor` 角色类，然后在主题样式表中将每个角色作为完整的视觉光学配方进行精调。

不要将 `cmpt` 用于父子上下文、宽泛的选择器逻辑、布局配方或设计交接路径：

```text
sidebar.nav.button.hover.icon.color
tile.table.td-odd.backgroundColor
main.collection.gridTemplateColumns
```

这些属于配方路径与导入的样式表。

### 树单元格内边距

<a id="tree-cell-padding"></a>

原生树缩进与引导线将 `--jam-table-td-padding` 作为单个长度值使用。如果表格使用了多值形式的 `cmpt.table.td.padding`，请在 `jam-tree.jam-tree-table` 上设置单长度的 `--jam-table-td-padding`，使树的行内缩进优先于共享令牌。如需单独控制垂直间距，请在树行上设置 `padding-block`。

## 配方路径

<a id="recipe-paths"></a>

配方路径是供设计与开发工具进行导入/导出的声明式样式路径。它们用于记录、校验、导入并导出某个设计值最终落入生成主题 CSS 的位置。它们既不是运行时令牌层，也不是 CSS 自定义属性。

完整的设计/工程交接契约请参见[配方](./recipe.zh.md)。

设计规范中的组件清单适合用作覆盖率检查表。不要凭空捏造理论上的配方路径。只导出存在于设计规范或主题导入中的路径，只导入能映射到真实选择器/状态/插槽/属性目标的路径。面向设计的配方值可以指向运行时 `sys`/最小化 `cmpt` 令牌或编写期 `ref` 路径；导入器必须在运行时之前解析 `ref` 值，同时将生成的样式表机制保留在导入器输出中。

使用以下紧凑的心智语法：

```text
node[.node-or-type-or-state*].cssProperty
node[.node-or-type-or-state*].compositeProperty.part
```

规则：

-   `node` 是导入器使用的角色、元素、插槽、部件或预定义子目标。角色节点来自 `stylize`，编译为 `.jam-[stylize]-style`；元素节点使用去掉 `jam-` 前缀的标签名，例如 `indicator` 对应 `jam-indicator`。当角色与元素同名时，角色节点优先，因此 `button` 编译为 `.jam-button-style`。节点可以包含预定义的 `-[trait]`，例如 `button-withacbg` 或 `td-odd`。
-   `type` 是可枚举的元素 `type` 值，例如 `default`、`ghost`、`range` 或 `checkbox`。
-   `state` 是受支持的 `CSSStates` 键名，例如 `hover`、`active`、`focus`、`disabled`、`indeterminate` 或 `checked`。
-   普通配方路径以 camelCase 形式的真实 CSS 属性名结尾。
-   Figma 拆分的复合路径可以以经批准的部件结尾：`gradient.type`、`gradient.color1`、`gradient.color2`、`shadow.x`、`shadow.y`、`shadow.blur`、`shadow.spread`、`shadow.inset`、`textShadow.x`、`textShadow.y` 或 `textShadow.blur`。
-   不要将 CSS 属性拆分为嵌套别名（如 `background.color`）；请使用 `backgroundColor`。
-   存在歧义的片段必须在校验阶段报错，而不能靠猜测处理。

正确示例：

```text
button.default.backgroundColor
button.default.hover.backgroundColor
button.backgroundColor
button-withacbg.backgroundColor
tile.table.td-odd.backgroundColor
card.gradient.color1
card.shadow.blur
```

这些都是配方路径。它们的值可以指向 `sys`：

```json
{
    "button.default.hover.backgroundColor": "sys.color.primary.film"
}
```

导入器会将该映射编译为完整样式表。切勿输出类似 `--jam-recipe-button-default-hover-background-color` 的运行时变量。

示例：

```text
button.default.hover.backgroundColor
```

可编译为：

```scss
.jam-button-style:not([type]):hover {
    background-color: var(--jam-color-primary-film);
}
```

错误示例：

```text
button.selected.fontWeight
button.loading.fontWeight
button.withacbg.backgroundColor
background.color
```

前两个使用了不受支持的状态。第三个使用了独立的特征段，应将特征附着在节点上写作 `button-withacbg.backgroundColor`。最后一个使用了嵌套属性语法，应使用 `backgroundColor`。

## `chart`

`chart` 包含针对内置 ECharts 主题构建器的声明式主题覆盖项。该构建器会在 ECharts 初始化时针对每个图表元素运行，解析当前的亮/暗模式与强调色配置，然后再深度合并这些覆盖项。

`chart` 适用于：

-   ECharts 主题覆盖结构
-   坐标轴、网格、图例与提示框默认值
-   图表文本颜色、分割线、标记几何及排版

图表值会解析令牌颜色、颜色表达式与长度；字体族不会从 CSS 变量解析。请将 `textStyle.fontFamily` 设为字面字符串，例如与主题赋给 `typography.fontFamily.ui` 相同的字体栈。

直角坐标系覆盖通常会微调坐标轴键。内置坐标轴使用 `outline.subtle` 线条（宽度 `border.width.xs`）和 `fg.subtle` 标签（字号 `fontSize.xs`）：

```js
const axis = {
    axisLine: { lineStyle: { color: sys.color.outline.muted, width: sys.border.width.xs } },
    axisTick: { show: false },
    axisLabel: { color: sys.color.fg.muted, fontSize: sys.typography.fontSize.xs },
    splitLine: { lineStyle: { color: sys.color.outline.faint, type: 'dashed' } }
};

export const chart = {
    textStyle: { fontFamily: 'Georgia, "Times New Roman", serif' },
    categoryAxis: axis,
    valueAxis: axis,
    tooltip: { backgroundColor: sys.color.surface.highest, borderColor: sys.color.outline.subtle }
};
```

系列调色板始终来源于配色板的 `colorSet`，并像其他配色板颜色一样在模式间自适应偏移（参见[跨模式的配色板颜色](./color.zh.md#swatch-colors-across-modes)）；`chart` 中的 `color` 数组会被其替换。请选择在两种模式下都与画布保持清晰区分度的色组条目。

不要在 `chart` 中重复定义 `sys` 语义。文本、坐标轴与表面决策应从 `sys` 引用。内置构建器负责调色板，并从图表元素当前生效的 JAML 色组派生，因此常规主题覆盖不应声明静态 `color` 数组。

内置图表树与覆盖项会先合并，再将自适应叶子针对图表元素进行计算编译。这保证了 `lumiO`/`acLumiO` 颜色、局部颜色配置、配色板及主题变更始终与实时图表保持一致：

```js
const chart = {
    textStyle: {
        color: sys.color.fg.default
    },
    axisPointer: {
        lineStyle: {
            color: sys.color.outline.subtle
        }
    },
    tooltip: {
        backgroundColor: sys.color.surface.highest,
        borderColor: sys.color.outline.muted
    }
};
```

请保持覆盖字典为声明式结构。框架运行时的 `buildEchartsTheme(el, overrides)` 构建器会将覆盖项深度合并到内置图表层之上，并针对该图表元素完成值编译。

导出的底层 `cookEchartsValue(value, el?, key?)` 会解析令牌包装器、令牌构建器、CSS `var()`/`calc()` 颜色表达式、`chroma.Color` 值以及独立的 `rem`/`px` 长度。它会递归编译数组与普通字典，并将 `shadow`、`textShadow`、`border: 'none'` 和 `textBorder: 'none'` 简写展开为 ECharts 配置字段。

### 图表阴影

<a id="chart-shadows"></a>

在负责绘制的图表样式中，将系统阴影令牌用作 `shadow` 值。以折线系列为例，`lineStyle` 控制线条描边，`itemStyle` 控制数据点标记。

```js
export const chart = {
    line: {
        lineStyle: { shadow: sys.shadow.s },
        itemStyle: { shadow: sys.shadow.xs }
    }
};
```

在运行时，图表编译器会针对图表元素调用令牌的 `.build(el)`，并将结果转换为 ECharts 的 `shadowColor`、`shadowBlur`、`shadowOffsetX` 和 `shadowOffsetY` 字段。这会在图表当前模式下解析自适应阴影颜色，并将长度转换为 ECharts 期望的数值。

由 `shadowComposer` 创建的令牌会将其主阴影提供给这些原生字段。若需在受支持的系列上绘制多层 CSS 阴影、内阴影效果或阴影扩展，请在 `chart-standard` 配方中使用[分层阴影样式](../Styles/echarts.zh.md#entry-echarts-shadow-layered)。

## 令牌模块契约

<a id="token-module-contract"></a>

编写期原语基础导出纯源数据：

```js
const ref = { space: { unit: 4 } };

export { ref };
```

不要对 `ref` 调用 `tokenize()`。

运行时令牌模块在可能的情况下应同时导出字面量对象与令牌化对象：

```js
import { sysLit as builtIn, merge, tokenize } from '@jam/jam-ui';

const sysLit = merge(builtIn, { space: { s: '0.5rem' } });
const sys = tokenize(sysLit);

export { sys, sysLit };
```

命名约定：

```text
xxxLit = literal/source runtime-token dictionary
xxx    = tokenized runtime token API
```

在编写、合并、派生和检查原始令牌结构时使用 `xxxLit`。

在主题样式和配色板中，需要 CSS 变量引用、`.value`、运行时配色板查找或令牌构建器时使用 `xxx`。

当主题暴露组件令牌时，`cmpt.mjs` 应遵循相同契约。保持其精简；一次性导入值优先写入样式表配方。

在首个配色板中注册完整的 `sys` 以及所需的 `cmpt` / `chart` 覆盖，并可附带互斥的稀疏模式覆盖 `light: { sys?, cmpt? }` 或 `dark: { sys?, cmpt? }`。`chart` 为可选项，保持为纯声明式覆盖字典，且不参与模式配对。

`recipes.mjs`（若存在）位于运行时令牌契约之外。将其保留为供校验与导入/导出工具使用的设计时样式路径契约。它可以导出字面路径映射、Schema 或辅助数据，但必须编译为完整的样式表 CSS，而非运行时令牌 CSS。

`cmpt.table` 令牌作用域同样适用于 `jam-tree`，因为树节点共享表格单元格的渲染与样式模型。

## 子项分组值

<a id="child-group-values"></a>

`group.*` 样式在其分组元素上读取以下值。样式参数（例如 `group.gridline(rowWidth:2)`）会在该元素上局部设置同名变量，其优先级高于主题令牌。

| 根         | 内置令牌叶子                                                                                                                        | 额外读取的变量（可添加为 `cmpt` 叶子或通过参数设置）                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bento`    | `padding`, `borderStyle`, `backgroundImage`, `boxShadow`, `borderRadius`, `backgroundColor`, `borderColor`, `hover.backgroundColor` |                                                                                                                                                     |
| `gridline` | `padding`, `width`, `style`, `outerRadius`, `radius`, `color`, `backgroundColor`, `hover.backgroundColor`                           | `row.width`、`row.style`、`col.width`、`col.style`（默认回退到 `width` / `style`）；`outer.width`、`outer.style`、`outer.color`（默认回退到内部值） |
| `stripy`   | `padding`, `odd.backgroundColor`, `odd.hover.backgroundColor`, `even.backgroundColor`, `even.hover.backgroundColor`, `borderRadius` |                                                                                                                                                     |
| `divider`  | `padding`, `width`, `color`, `opacity`, `radius`                                                                                    | `length`（按各分隔线样式设置）                                                                                                                      |

表格网格线是独立控制的：`table.gridline.color`、`table.gridline.row.width` 和 `table.gridline.col.width`。

## 配色板继承

<a id="swatch-inheritance"></a>

后续配色板会从首个配色板继承省略的根桶。显式提供的桶会在模式规范化之前替换首个配色板的对应桶；当后续配色板仅修改少量 `sys` 叶子时，请显式执行合并。随后的运行时投影遵循[内置运行时基线](#built-in-runtime-baseline)：注册的 `sys` 必须完整，而 `cmpt` 与 `chart` 会与内置层合并。

同时省略 `light` 和 `dark` 的后续配色板会继承首个配色板规范化后的模式分支。提供任一分支都会完全替换继承的分支并移除相反分支。切勿同时提供两个分支。模式配对仍基于最终的已注册根层进行，详见[模式特定覆盖](#mode-specific-overrides)。
