# 主题色彩

[English](color.md)

主题色彩归属于 `sys.color`。它们应当使用语义色彩族与修饰符，而不是静态调色板引用。

不要将语义色彩建模为：

```javascript
ref.color.blue[500];
ref.color.gray[900];
```

请使用 JAML 自适应色彩构建器，使色彩跟随强调色、色彩集、配色板以及深浅色模式自适应变化。

关于详细的函数行为、边界情况和更广泛的色彩 API 用法，请阅读[色彩系统](../color.zh.md)。本页仅定义主题令牌的结构。

## 色彩族

<a id="families"></a>

推荐的完整主题色彩词汇表使用以下 `sys.color` 色彩族：

```text
primary
secondary
tertiary
quaternary
surface
neutral
outline
tint
elevated
fg
on
```

仅当产品需要持久的语义角色时，才添加领域专属的色彩族。不要将 `sys.color` 当作静态调色板容器；内置图表主题构建器会直接从当前生效的 JAML 色彩集中获取系列调色板。

色彩族含义：

-   `primary`、`secondary`、`tertiary`、`quaternary`：强调序列色，用于主要操作、次要操作、高亮信息、选中状态以及装饰性层级。
-   `surface`：用于页面、主区域、磁贴、卡片、面板、弹窗、模态框和浮动表面的分层容器背景。
-   `neutral`：无情绪倾向的填充处理，例如中性背景、弱填充、禁用填充以及低强调区域。
-   `outline`：中性边框、轮廓、分隔线以及其他结构边缘标记。
-   `tint`：半透明的强调色染色填充，用于选中或辅助性 UI。
-   `elevated`：半透明的层级抬升填充和悬停层。
-   `fg`：常规前景文本与图标。
-   `on`：置于填充或彩色背景上的高对比度前景文本与图标。

`surface.lowest` 是应用画布。请仅将其应用于 `.jam-app-style`，不要在 `.jam-main-style` 上重复设置。主内容区域应当继承应用画布，除非它有意创建一个更高层级的表面。

## 令牌使用指南

<a id="token-usage-guide"></a>

`sys.color` 的名称描述的是用途、状态和视觉权重，而不是通用的由浅到深的调色板。主题作者可以调整其色相、饱和度、明度和透明度，但每个令牌都必须保持下述语义职责。

### 填充与边缘阶梯

<a id="filled-and-edge-ladders"></a>

填充色彩族使用三级交互阶梯：

| 修饰符    | 预期用途                                                                         |
| --------- | -------------------------------------------------------------------------------- |
| `default` | 静止态填充背景。对于强调色族，这是彩色背景；对于 `neutral`，这是常规非强调填充。 |
| `strong`  | 同一填充处理在悬停态下的背景。                                                   |
| `heavy`   | 同一填充处理在激活或按压态下的背景。它也可为选中态填充提供清晰的边缘色。         |

中性结构边缘使用独立的 `outline` 色彩族：

| 令牌             | 预期用途                                                             |
| ---------------- | -------------------------------------------------------------------- |
| `outline.subtle` | 可见度最高的低强度边框或轮廓，尤其适用于染色、抬升或其他弱背景周围。 |
| `outline.muted`  | 比 `outline.subtle` 更柔和的边框、分隔线或结构标记。                 |
| `outline.faint`  | 强度最低的边框、分隔线或装饰性结构标记。                             |

请将 `default` → `strong` → `heavy` 视为一组交互状态集合，将 `outline.subtle` → `outline.muted` → `outline.faint` 视为一组递减的中性边缘强调集合。强调色族还可以额外提供自己的 `subtle`、`muted` 和 `faint` 边缘色。不要仅仅因为某个令牌在当前主题中看起来更浅或更深就随意选用它。

### 推荐的完整主题契约

<a id="recommended-full-theme-contract"></a>

这是适用于希望覆盖所有填充状态和边缘强调级别的主题的推荐编写契约。它比 Jam-UI 的内置兼容性基线更丰富，因此除非主题本身提供了这些可选的强调色族边缘键，否则使用方不应假定它们一定存在。

| 色彩族                                | 推荐令牌                                                                                          | 预期用途                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `primary`                             | `default`、`strong`、`heavy`、`subtle`、`muted`、`faint`、`film`、`veil`、`mask`                  | 主强调色填充、状态、边缘以及可复用的强调色叠加层。 |
| `secondary`、`tertiary`、`quaternary` | `default`、`strong`、`heavy`、`subtle`、`muted`、`faint`                                          | 色彩集中其余条目的同类填充状态与边缘阶梯。         |
| `neutral`                             | `default`、`strong`、`heavy`、`film`、`veil`、`mask`                                              | 非强调控件、填充状态以及中性叠加层。               |
| `outline`                             | `subtle`、`muted`、`faint`                                                                        | 中性边框、轮廓、分隔线和结构标记。                 |
| `tint`                                | `default`、`strong`、`heavy`                                                                      | 半透明强调色染色的静止、悬停和激活态背景。         |
| `elevated`                            | `default`、`strong`、`heavy`、`subtle`                                                            | 半透明抬升层的静止、悬停、激活态以及微弱交替层。   |
| `surface`                             | `lowest`、`lower`、`default`、`higher`、`highest`、`alter`                                        | 按相对层级排序的结构表面，外加一个透明的交替表面。 |
| `fg`                                  | `strong`、`default`、`subtle`、`muted`、`faint`、`primary`、`secondary`、`tertiary`、`quaternary` | 常规表面上的中性强调层级与彩色前景。               |
| `on`                                  | `primary`、`secondary`、`tertiary`、`quaternary`                                                  | 对应填充强调色背景上的高对比度前景。               |

### 内置兼容性基线

<a id="built-in-compatibility-baseline"></a>

内置的 `sysLit` 导出如下色彩基线。编写主题时，必须在调用 `tokenize()` 之前将覆盖项合并到完整的 `sysLit` 树中；配色板注册不会自动合并 `sys`。请参阅[令牌模块契约](tokens.zh.md#token-module-contract)。

| 色彩族                                | 内置键                                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `primary`                             | `default`、`strong`、`heavy`、`subtle`、`film`、`veil`、`mask`                                    |
| `secondary`、`tertiary`、`quaternary` | `default`、`strong`、`heavy`、`subtle`                                                            |
| `neutral`                             | `default`、`strong`、`heavy`、`film`、`veil`、`mask`                                              |
| `outline`                             | `subtle`、`muted`、`faint`                                                                        |
| `tint`                                | `default`、`strong`、`heavy`                                                                      |
| `elevated`                            | `default`、`strong`、`heavy`、`subtle`                                                            |
| `surface`                             | `lowest`、`lower`、`default`、`higher`、`highest`、`alter`                                        |
| `fg`                                  | `strong`、`default`、`subtle`、`muted`、`faint`、`primary`、`secondary`、`tertiary`、`quaternary` |
| `on`                                  | `primary`、`secondary`、`tertiary`、`quaternary`                                                  |
| 直接色彩叶子键                        | `transparent`                                                                                     |

编写时的覆盖字典可以省略 `sysLit` 已提供的键，但最终注册的 `sys` 必须包含这些键。上文更丰富的强调色族 `muted` 和 `faint` 键属于主题自行编写的扩展，并非内置保证。

### 主色半透明叠加层

<a id="primary-translucency"></a>

`primary` 和 `neutral` 提供三种固定透明度的叠加层，用于色彩分层，避免在组件中自行发明不透明度数值：

| 令牌                           | 透明度 | 用途                   |
| ------------------------------ | ------ | ---------------------- |
| `primary.film`、`neutral.film` | `0.15` | 轻度润色层             |
| `primary.veil`、`neutral.veil` | `0.3`  | 明显的选中态或辅助填充 |
| `primary.mask`、`neutral.mask` | `0.5`  | 强叠加层或遮罩层       |

### 半透明状态背景

<a id="translucent-state-backgrounds"></a>

`tint` 和 `elevated` 使用三级交互状态修饰符，不含边缘阶梯：

| 令牌               | 预期用途                       |
| ------------------ | ------------------------------ |
| `tint.default`     | 静止态半透明强调色染色背景。   |
| `tint.strong`      | 染色处理的悬停状态。           |
| `tint.heavy`       | 染色处理的激活或按压状态。     |
| `elevated.default` | 静止态半透明抬升层。           |
| `elevated.strong`  | 抬升处理的悬停状态。           |
| `elevated.heavy`   | 抬升处理的激活或按压状态。     |
| `elevated.subtle`  | 微弱层级，例如交替行的悬停态。 |

主题可以有意让悬停态和激活态使用相同的色值，但仍应同时提供这两个语义状态槽位。

### 填充按钮的状态背景

<a id="filled-button-state-backgrounds"></a>

当主题替换填充按钮的背景时，请为其静止态、悬停态和激活态使用不透明色彩（alpha 为 `1`）。原生悬停/激活配方会直接替换 `background-color`，而不是将该颜色叠加在静止态填充之上。因此，若替换为半透明的 `elevated.*` 色彩，可能会透出带强调色的父容器并改变按钮的视觉外观颜色。

对于共享的中性调色板，请自定义 `sys.color.neutral.default`、`strong` 和 `heavy`：默认的 `cmpt.button.backgroundColor`、`cmpt.button.hover.backgroundColor` 和 `cmpt.button.active.backgroundColor` 会分别消费它们。这三个中性色在内置基线中均为不透明；请检查主题覆盖值在浅色和深色模式下解析后的透明度。对于按钮专属的处理，则应直接用不透明状态色覆盖这些现有组件令牌。中性的 `film`、`veil` 和 `mask` 仍作为半透明叠加层选项保留。

有意保持透明的 ghost、blended 和 overlay 处理保留其透明契约。不透明规则仅适用于替换填充表面，并非适用于所有按钮子类型或状态层。请在常规父容器和强调色父容器上验证最终状态，确保透明效果是有意为之。

### 表面层级

<a id="surface-elevation"></a>

五级抬升阶梯仅用于 `surface`：

```text
lowest
lower
default
higher
highest
alter
```

含义：

-   `lowest`：应用画布；仅应用于 `app`，让 `main` 继承它
-   `lower`：较低、下陷或嵌入式的结构表面
-   `default`：常规容器表面
-   `higher`：抬升或悬停状态的表面
-   `highest`：最顶层的浮动、对话框或提示框表面
-   `alter`：交替表面，在内置基线中为透明；斑马纹分组在悬停时会将其与 `elevated.subtle` 搭配使用

这一顺序描述的是语义层级，而非强制性的明度方向。只要层级关系保持清晰，主题可以让更高层级的表面更亮、更暗或更具色彩倾向。

### 前景色

<a id="foregrounds"></a>

常规文本与图标前景色请使用 `fg`：

```text
fg.strong
fg.default
fg.subtle
fg.muted
fg.faint
fg.primary
fg.secondary
fg.tertiary
fg.quaternary
```

前景色含义：

| 令牌                                                         | 预期用途                                                                               |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `fg.strong`                                                  | 最高强调级别的标题、关键数值与图标。                                                   |
| `fg.default`                                                 | 常规正文文本与默认图标。                                                               |
| `fg.subtle`                                                  | 次要标签与辅助文本。                                                                   |
| `fg.muted`                                                   | 三级元数据、占位符与弱化图标。                                                         |
| `fg.faint`                                                   | 最低强调级别、类禁用态或装饰性前景。                                                   |
| `fg.primary`、`fg.secondary`、`fg.tertiary`、`fg.quaternary` | 从色彩集序列派生的彩色前景。用于常规表面，不要将其用作对应填充强调色背景上的对比文本。 |

若要在常规表面上呈现可读的主强调色文本或图标，请使用 `color: var(--jam-color-fg-primary)`。这包括行内引用、强调色标签和链接。`--jam-color-primary-default` 是强调色填充令牌，直接将其作为文本颜色可能会导致对比度不足。对 secondary、tertiary 和 quaternary 强调色也应保持同样的区分。辅助文本可使用 `--jam-color-fg-muted`。

```css
.accent-reference {
    color: var(--jam-color-fg-primary);
}
```

填充或彩色背景上的高对比度文本与图标颜色请使用 `on`：

```text
on.primary
on.secondary
on.tertiary
on.quaternary
```

每个 `on.*` 令牌都与对应色彩族的 `default`、`strong` 和 `heavy` 填充背景配对。不要将 `on` 当作通用的反色容器；仅当前景置于对应的彩色背景之上且需要对比度时才使用它。

按以下顺序选择令牌：

1. 不透明的结构背景使用 `surface.*`。
2. 静止 / 悬停 / 激活态的填充状态使用语义色彩族的 `default` / `strong` / `heavy` 集合。
3. 半透明强调色状态使用 `tint.*`，抬升层使用 `elevated.*`，可复用的固定透明度强调色叠加层使用 `primary.film|veil|mask`。
4. 中性边框与分隔线按可见度从高到低使用 `outline.subtle` / `outline.muted` / `outline.faint`；仅当需要有意的彩色边缘时，才使用强调色族的边缘修饰符。
5. 常规表面上的前景层级使用 `fg.*`，对应填充强调色背景上使用 `on.*`。

## Lumi 级别与模式策略

<a id="lumi-levels-and-mode-strategy"></a>

`lumiO(level, bias?)` 是让单个令牌同时服务浅色与深色模式的明度分量：浅色模式下为 `4.5% + 2% × level`，深色模式下为 `106.5% − 2% × level`。低级别靠近前景，高级别靠近画布。[色彩系统](../color.zh.md#the-lumi-system)定义了完整公式以及相关的 `lumiL`、`lumiA` 和 `acLumiO` 辅助函数。

### 基线级别映射

<a id="baseline-level-map"></a>

内置的 `sys.color` 使用以下级别。建议从相同的区间起步，以确保对比度关系在两种模式下都能保持稳定：

| 令牌                                   | 表达式                        | 浅色模式              | 深色模式              |
| -------------------------------------- | ----------------------------- | --------------------- | --------------------- |
| `fg.strong` / `default` / `subtle`     | `lumiO(1)` / `(7)` / `(12)`   | 6.5% / 18.5% / 28.5%  | 100%¹ / 92.5% / 82.5% |
| `fg.muted` / `faint`                   | `lumiO(19)` / `(27)`          | 42.5% / 58.5%         | 68.5% / 52.5%         |
| `tint.*`（alpha 0.15–0.3）²            | `lumiO(28)`                   | 60.5%                 | 50.5%                 |
| `outline.subtle` / `muted` / `faint`   | `lumiO(35)` / `(39)` / `(43)` | 74.5% / 82.5% / 90.5% | 36.5% / 28.5% / 20.5% |
| `surface.highest` … `lowest`           | `lumiO(44)` … `(48)`          | 92.5% … 100%¹         | 18.5% … 10.5%         |
| `neutral.default` / `strong` / `heavy` | `lumiO(46…44, '3%')`          | 99.5% / 97.5% / 95.5% | 17.5% / 19.5% / 21.5% |

¹ CSS 会将计算得到的 104.5% 和 100.5% 钳制为 100%。² `tint.strong` 额外增加了 `0.07` 的偏移量。

表面使用 `surfaceToken(level)`（取强调色色相、饱和度为强调色饱和度 1.5% 的中性色），或使用 `lumiHslToken(hue, saturation, level, bias?)` 来生成主题指定的染色表面。阴影透明度使用 `lumiA(level)`，在深色模式下会更强。填充强调色上的前景使用 `acLumiO(level)`，它会依据填充色本身的明暗而非页面模式来定向。

### 有色表面保持色度

<a id="tinted-colors-keep-their-chroma"></a>

HSL 色度为 `saturation × (1 − |2L − 1|)`，因此同一个饱和度在暗色级别下看起来会比在接近白色的浅色对应级别下鲜艳得多：饱和度 36%、lumi 级别 46 的奶油色在浅色模式下是 `hsl(60 36% 96.5%)`，但同样的 36% 在暗色级别的 14.5% 明度下会变成橄榄绿。在 Jam-UI 2.0.0 及更高版本中，请使用 `lumiHslToken(hue, saturation, level, bias?)` 来编写所有带色相的 lumi 色彩。它的饱和度参数是浅色模式下的值；在深色模式下，它会自动换算为保持相同色度的饱和度，因此上述奶油色会变为 `hsl(60 9% 14.5%)`，而土棕色文本在变浅时则会增加饱和度。传入与 `lumiO` 相同的 `level` 和 `bias` 即可。解析为 100% 的浅色级别不携带色度，因此其深色对应色为灰色。

稀疏的深色模式分支应留给有意的夜间设计（例如更换表面色相），而不是用于补偿饱和度。

### 选择级别与偏移量

<a id="choosing-levels-and-bias"></a>

-   将级别保持为整数，并通过调整级别在其区间内移动令牌。
-   偏移量（bias）是一个在两种模式下同号的绝对明度偏移。`lumiO(46, 0.02)` 在两种模式下都会变亮 2%，在浅色模式下更接近画布，在深色模式下更接近前景。请将偏移量用于微小的、与模式无关的微调。它可以写成小数分数（`0.02`）或带符号百分比（`'+2%'`、`'-3%'`；无符号的 `'3%'` 表示相加），这两种写法等价。保持偏移量为加法形式，以确保 CSS 色彩与图表色值解析出一致的明度。
-   当一个值需要在两种模式下朝相同的语义方向移动时，调整它的级别。当一个值的相对关系确实因模式而异时，将该路径放入稀疏的模式分支中。
-   基线 `fg` 级别假设浅色画布接近白色。当主题画布明度更低（例如级别在 42–46 左右的带色或中浅色页面主体）时，请将 `fg.muted` 和 `fg.faint` 移至更低级别，并在两种模式下重新核对相对于实际画布的 4.5:1 文本对比度。

### 跨模式的配色板色彩

<a id="swatch-colors-across-modes"></a>

除非配色板显式设置了 `darkMode: true`，否则其 `accentColor` 和 `colorSet` 均按浅色模式编写。在相反模式下，运行时会通过平移 OKLCH 明度来派生对应色：强调色平移 0.18，色彩集条目平移 0.09。按浅色模式编写的颜色在深色模式下会变暗；按深色模式编写的颜色（`darkMode: true`）在浅色模式下会变亮。平移结果会被钳制，因此原本就很亮的深色模式源色在浅色模式下可能会触顶变白并失去色相。请在中等明度下编写源色，在两种模式下检查强调色填充及其 `on.*` 前景，并逐一检查每个配色板：在相同明度下，高饱和度的绿色或黄色远比蓝色更亮。

如果某个设计的外观在两种模式下都依赖精确的明度，可以仅从配色板取色相和饱和度，并将明度交由 lumi 控制（例如 `acToken(1, 1, lumiOPart(level))`），这样配色板的明度平移便不会作用于这些令牌。

### 语义状态色

<a id="semantic-status-colors"></a>

`success`、`warn`、`error` 和 `info`（及其别名 `pass`、`warning`、`danger`、`fail`、`normal`）是从当前激活的色彩集派生而来，而非固定值。`success`、`warn` 和 `error` 分别以 150°、48° 和 0° 为色相锚点；当色彩集中某个条目位于锚点 15° 以内时，会改用该条目的色相。它们的明度与色度跟随色彩集的第一个条目。`info` 取第一个条目的明度和四分之一色度，色相固定为 210°。如需引导状态色，可在色彩集中包含接近这些锚点的条目；在单色相调色板中，除了色彩外还应结合其他视觉处理来区分状态。

彩色文本（例如 `fg.primary` 以及彩色标签与指示器数值）来自运行时为每种颜色派生的可读变体（`--jam-ac-text`、`--jam-ac-text-01` …）。它不是令牌：在主题配方中请通过 `fg.*` 和 `colorTextToken(level)` 来微调彩色文本，并选择能让派生变体在主题画布上保持清晰可读的配色板色彩。

### 模式策略

<a id="mode-strategy"></a>

1. 用 lumi 表达式编写一棵自适应的 `sys` 树。这是常规做法，能够同时服务两种模式。
2. 仅为相对关系随模式变化的路径添加单个稀疏的 `dark` 或 `light` 分支，详见[模式专属覆盖](./tokens.zh.md#mode-specific-overrides)。以某一种模式为核心气质的主题通常会以该模式编写根配置，并在另一模式的分支中列出例外项。
3. 仅对必须在两种模式下保持完全一致的值（例如叠加在强调色填充上的白色高光）使用固定字面量色彩，并在两种模式的表面上逐一检查。`on.*` 前景依据填充色而非其上的高光层定向，因此请保持高光色标半透明，并在两种模式下确认文本相对于最亮高光色标的对比度；当亮色标位于文本背后时，可通过 `textShadow.onPrimary` 添加文字阴影。
4. 仅当配色板同时需要请求特定的页面主体模式时，才设置 `swatch.darkMode`。

在样式表配方中，按模式计算声明值时使用 [Lumi 开关](../color.zh.md#lumi-switches-in-css)；需要让规则仅在特定模式下生效时使用[模式选择器](./stylesheets.zh.md#mode-selectors)。

## 上下文与归属规则

<a id="context-and-ownership-rules"></a>

主题色彩按用途和背景上下文选择，而不是按元素或角色身份选择。这一约束同时适用于边框、轮廓、分隔线以及文本、图标和填充。

请按以下顺序处理：

1. 调整语义化的 `sys.color` 色彩族。这应覆盖主题的大部分需求。
2. 仅当原生配方确实消费了某个现有组件接缝时，才覆盖该接缝。表格/表头颜色和[填充按钮的状态背景](#filled-button-state-backgrounds)都具有现有接缝；选中态自定义仍须覆盖其预期的子类型/状态矩阵。
3. 保持 `cap.main|sub` 和 `value.major|main|sub|minor` 为完整的视觉样式表配方。它们的前景色应继承所属表面或使用恰当的 `fg.*` 令牌；不要创建 `text.header1` 到 `text.header6` 令牌。
4. 如果某个标志性主题处理仍无法通过现有的 `sys`/`cmpt` 值表达，请在 `index.scss` 中依托框架选择器边界编写完整配方。

每当使用主色作为背景时，必须在同一配方中将其前景色设为 `on.primary`：

```scss
.jam-sidebar-style > .jam-title-style {
    background-color: var(--jam-color-primary-default);
    color: var(--jam-color-on-primary);
}
```

不要对通用选中态进行残缺的重新配色。要么覆盖完整的按钮与开关子类型矩阵（包括 default、ghost 和 outline 处理），要么在所属选择器内用 `.jam-checked` 精准限定单个窄范围角色。

选区是仅限背景的主题接缝。不要设置选区前景色：CodeMirror 等嵌入式编辑器必须保留语法高亮颜色。如果主题需要选区处理，请使用 `primary.veil` 这类半透明背景；否则保持原样。

```javascript
const selection = {
    backgroundColor: sys.color.primary.veil
};
```

## CSS 变量

<a id="css-variables"></a>

`tokens2StyleSheet()` 在输出运行时 CSS 自定义属性时会移除 `sys` 路径前缀。因此，令牌路径会直接映射到其语义 CSS 变量：

| 令牌路径                    | CSS 变量                      |
| --------------------------- | ----------------------------- |
| `sys.color.primary.default` | `--jam-color-primary-default` |
| `sys.color.primary.film`    | `--jam-color-primary-film`    |
| `sys.color.outline.subtle`  | `--jam-color-outline-subtle`  |
| `sys.color.fg.muted`        | `--jam-color-fg-muted`        |
| `sys.color.on.primary`      | `--jam-color-on-primary`      |

不要编写 `--jam-sys-*` 变量。主题色彩令牌会输出在当前激活主题的色彩配置选择器之下，因此它们的值会跟随所选配色板自动变化。

## 示例

<a id="example"></a>

消费导出的基线，并仅覆盖主题需要修改的语义决策。此示例特意定义了主题专属色值，并非框架调色板的副本。

```javascript
import { sysLit, acToken, tokenize } from '@jam/jam-ui';

const sys = tokenize({
    ...sysLit,
    color: {
        ...sysLit.color,
        primary: {
            ...sysLit.color.primary,
            film: acToken(1, 1, 1, 0.12),
            veil: acToken(1, 1, 1, 0.24)
        }
    }
});
```

请按照[令牌模块契约](tokens.zh.md#token-module-contract)中的说明注册完整的 `sys` 树。
