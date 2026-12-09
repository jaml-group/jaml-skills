# 主题编写

[English](authoring.md)

在设计或评审 JAML 主题时，请遵循本检查清单。

## 四项核心规范

<a id="four-governing-rules"></a>

### 1. 使用令牌表达主题自适应值

<a id="1-use-tokens-for-theme-adaptive-values"></a>

每当新设计或既有样式的替换值需要随当前主题自适应变化时，应消费运行时令牌，而不要硬编码某个主题的字面值：

-   在 JavaScript 中，直接使用扁平的 `sys` 运行时路径，例如 `Tokens.space.xs`、`Tokens.border.radius.m` 或 `Tokens.color.surface.lower`；组件层与图表层则使用 `Tokens.cmpt.*` 与 `Tokens.chart.*`。
-   在 CSS 或 SCSS 中，使用发出的自定义属性，例如 `var(--jam-space-xs)`、`var(--jam-border-radius-m)` 或 `var(--jam-color-surface-lower)`。
-   在单个 JAML `style` 属性、支持令牌的紧凑 CSS 或样式字典中，使用属性感知简写，例如 `style: 'padding:xs;gap:xs;box-shadow:xl'`、`css(padding:xs;gap:xs;box-shadow:xl)` 或 `{ padding: 'xs', gap: 'xs', boxShadow: 'xl' }`。

属性感知替换遵循[支持的属性感知令牌值](../Styles/common/css.zh.md#property-aware-token-values)。它适用于元素的单个 JAML `style`、`Styles.css(...)`、带状态前缀的 CSS 样式、`Styles.props(...)` 以及字典形式的 `Styles.stylesheet({...})`。它不会解析以 `Styles.stylesheet(indexStyle)` 传入的已编译样式表字符串，因此主题 SCSS 中必须直接使用 `var(--jam-...)`。

对于不属于主题决策的布局或结构机制，使用字面值依然是恰当的，例如 `display`、定位、网格结构、变换，以及刻意不设语义令牌的标志性几何尺寸。

### 2. 保持主题选择器语义化

<a id="2-keep-theme-selectors-semantic"></a>

主题 `index.scss` 中的选择器必须限定在框架词汇范围内：

-   `body`
-   运行时 `stylize` 角色类，例如 `.jam-app-style`、`.jam-sidebar-style` 与 `.jam-tile-style`
-   角色变体，例如 `.jam-list-style[jam-variant='legend']`，它依然是 `list` 角色的特化形式
-   JAML 元素选择器，例如 `jam-table`
-   框架特性类以及内置布局与样式插件类
-   通过嵌套、组合符、框架属性、插槽、部件和状态将上述选择器连接与细化后的组合

允许使用主题局部的自定义属性。但禁止使用依赖特定项目的自定义类（如 `.dashboard-card` 或 `.customer-summary`），因为这会将可复用的主题耦合到单个应用中。当某个框架角色需要稳定的替代配方时，请使用其原生的 `variant` 钩子，而非自造类名。

`index.scss` 是普通 SCSS，不会执行 Jam-UI 的简写选择器精炼（refinement）。请按字面写出框架类、属性和元素标签。像 `list-legend > item` 这样的键名仅在主题 `index.mjs` 的 `styles` 对象或元素的 `descStyles` 中作为简写生效；Sass 会原样输出这段文本。

### 3. 保持 `index.scss` 无外层包裹且低权重

<a id="3-keep-indexscss-unwrapped-and-low-specificity"></a>

不要用 `.jam-theme-[name]` 包裹主题样式表。Jam-UI 会在应用主题时挂载当前主题样式表，借此控制层叠优先级。

遵循[选择器边界与权重规则](./stylesheets.zh.md#selector-boundary-and-specificity)。从角色出发，按需用框架元素、状态、特性或变体加以限定。

```scss
body {
    --jam-example-panel-edge: var(--jam-color-outline-muted);
}

.jam-sidebar-style > .jam-title-style {
    border-color: var(--jam-example-panel-edge);
}

.jam-list-style {
    &[jam-variant='legend'] > .jam-item-style {
        color: var(--jam-color-fg-subtle);
    }
}

jam-table > .jam-td {
    padding: var(--jam-space-s);
}
```

### 4. 优先使用内置样式插件

<a id="4-prefer-built-in-style-plugins"></a>

在创建新的选择器或工具类之前，优先复用框架提供的样式契约：

-   表面处理：[`with.accent`、`with.tint`、`with.elevation`](../Styles/common/trait.zh.md#with)
-   标题角色：[`cap.main`、`cap.sub`](../Styles/common/cap.zh.md#caption-role-presets)
-   数值角色：[`value.major`、`value.main`、`value.sub`、`value.minor`](../Styles/common/value.zh.md#value-role-presets)
-   子项分组布局：[`group.bento`、`group.gridline`、`group.stripy`、`group.divider`](../Styles/group.zh.md)

可直接在 JAML 中挂载这些插件，也可通过主题的 `styles` 映射进行挂载。主题 SCSS 可以微调这些由框架拥有的角色，但不得以项目特定名称重新实现它们的类、子项管理或运行时行为。

## 1. 确定页面 `stylize` 角色值

<a id="1-name-page-stylize-values"></a>

参照[样式角色的常见选择](./stylize.zh.md#common-choices)选取角色，该页面归属角色定义与父子职责划分。先勾勒能够表达内容层级的最小组合；在提议向框架新增角色前，优先使用既有的角色与变体词汇。

在依赖某个角色提供布局之前，请先确认[运行时覆盖范围](./stylize.zh.md#runtime-contract)，并为组合补充所需的公开布局或分组样式。

## 2. 起草样式表配方

<a id="2-sketch-stylesheet-recipes"></a>

先将角色表现和父子交互关系写成样式表配方。

```scss
.jam-sidebar-style {
    > .jam-button-style {
        background: transparent;
    }
}
```

仅将随主题或色板变化的语义值提升到 `sys` 中；局部配方的实现细节留在样式表内即可。

先定义基础角色配方。当同一角色需要稳定的替代样式时，使用描述性或数字型的 `variant`。页面 JAML 既可以写成显式键值对 `stylize: 'list', variant: 'legend'`，也可以写成紧凑形式 `stylize: 'list-legend'`。

在 `index.mjs` 中，紧凑的角色-变体选择器同样可以挂载常规样式插件：

```js
styles: {
    list: [Styles.group.divider],
    'list-legend > item': ['hover.withbg']
}
```

只有这个 JavaScript `styles` 字典会执行 `refineSelector()`：`list-legend > item` 会转换为 `.jam-list-style[jam-variant="legend"] > .jam-item-style`，与上文 SCSS 配方中字面写出的选择器完全一致。切勿把这种简写键复制到 `index.scss` 中。这依然属于角色驱动：`legend` 只是对 `list` 的特化，并不会创建 `legend` 类或项目专属角色。确保每个变体名称稳定且适合作为选择器，同时保证不带变体的基础角色本身可用。

## 3. 构建 `ref`

<a id="3-build-ref"></a>

让 `ref` 保持朴素克制：

-   一套供内边距、外边距与间距配方共用的数值型 `space` 阶梯
-   数值型的 `border.radius` 与 `border.width` 阶梯
-   绝对尺寸的 `shadow.x|y|blur` 几何参数，以及相对字号的 `shadow.relX|relY|relBlur` 几何参数
-   排版字阶
-   线条样式
-   几何常量
-   与主题无关的基础原语数值

不要把语义色板放进 `ref`。

如果设计规范提供了原语色阶，请将其视为自适应色彩函数的参考素材或项目专属迁移依据，而不要当作默认的 JAML `ref` 模型。

将 `ref` 作为纯编写期数据导出。在构建 `sys`、`cmpt`、`chart` 或生成样式表声明时直接消费它；不要将其令牌化、不要注册进色板，也不要发出运行时的 `ref` 自定义属性命名空间。

## 4. 构建 `sys`

<a id="4-build-sys"></a>

将随主题/色板变化的语义决策放入 `sys`：

-   `color`
-   `space`
-   `border.radius`
-   `border.width`
-   `typography`
-   `opacity`
-   `border.style`
-   `shadow`
-   `textShadow`
-   `gradient`
-   `motion`
-   `timing`
-   `zIndex`

构建 `sys.color` 时，请结合[亮度级别映射与模式策略](./color.zh.md#lumi-levels-and-mode-strategy)中的级别使用自适应色彩构建器，具体函数用法请参阅[色彩系统](../color.zh.md)。

在 `sys.mjs` 中以完整的 `shadowToken(...)` 形式构建 `shadow` 与 `textShadow`。保留 `xxs` 到 `xxl` 的盒阴影尺寸及其 `primary` 序列。文字阴影尺寸为 `xs`、`s` 和 `m`，附带 `reverse`、`primary`、`onPrimary` 变体以及 `carved`。主色背景上的前景文字使用 `onPrimary` 文字阴影。若某个配方需要去除阴影，直接书写 CSS 关键字 `none`。阴影各分量应封装在令牌内部，不要在 SCSS 中拆开重拼。

当某个语义值在某一种 `body` 模式下需要不同的字面令牌时，请遵循[模式覆盖](./tokens.zh.md#mode-specific-overrides)。对应的回退路径必须存在于已注册的根令牌中。

## 5. 定义精简的 `cmpt`

<a id="5-define-minimal-cmpt"></a>

仅在基础角色/元素组件令牌会被复用、被其他位置引用或需要参与计算时，才将其放入 `cmpt`：

```text
input.borderRadius
button.boxShadow
table.thead.borderColor
table.thead.backgroundColor
table.th.padding
bento.backgroundImage
gridline.color
gridline.radius
stripy.odd.backgroundColor
divider.width
```

表格子部件（如 `thead`、`tbody`、`th` 和 `td`）继续嵌套在 `table` 下。不要把组件的每个 CSS 属性都镜像进 `cmpt`。子项分组样式暴露 `bento`、`gridline`、`stripy` 与 `divider` 数值，是因为它们的原生样式插件消费这些接口；它们的选择器与子项管理行为依然归属于样式配方。

不要新增 `cap` 或 `value` 令牌树。原生角色为 `cap.main|sub` 与 `value.major|main|sub|minor`，请在 `index.scss` 中将其作为完整的视觉光学配方来定制主题。

## 6. 应用角色与色彩契约

<a id="6-apply-role-and-color-contracts"></a>

在加入主题标志性样式之前，先确保以下不变量成立：

-   `group`、`field` 与 `actions` 负责子项排布与 `gap`；`section` 或其他内容承载者负责内边距留白。
-   包括边框在内的所有色彩选择均应具备语义性与上下文自适应性。先调优 `sys.color`，再考虑添加针对单个元素的声明。
-   主色（primary）背景始终搭配 `on.primary` 前景。
-   `surface.lowest` 仅应用于 `app`，切勿同时应用到 `main`。
-   文本选区保持前景色不变，仅使用可选的半透明背景。
-   选中态（checked）样式要么完整覆盖按钮/开关的全部子类型矩阵，要么通过 `.jam-checked` 精确限定在单一窄角色上。
-   字体家族与字重可由主题自由决定，但标题/数值的字号、字重、行高、字距、不透明度与前景上下文必须作为整体协同调校。

如果受支持的令牌无法表达某种刻意为之的标志性视觉处理，请遵循上述选择器与权重规则，在 `index.scss` 中编写完整配方。

## 7. 定义配方路径

<a id="7-define-recipe-paths"></a>

配方路径用于声明需要在设计工具中校验、导入、导出或展示的设计期样式路径：

```text
button.default.backgroundColor
button.default.hover.backgroundColor
button.backgroundColor
button-withacbg.backgroundColor
tile.table.td-odd.backgroundColor
```

常规配方路径以驼峰式（camelCase）CSS 属性结尾。按 Figma 拆分后的复合路径可以以经批准的部件结尾，例如 `gradient.color1`、`shadow.blur` 或 `textShadow.x`。路径段会按节点、元素 `type` 值、`CSSStates`、插槽、部件或固定复合部件依次解析。节点可携带预定义的 `-[trait]`，但特性不能单独存在。导入/导出语法以[配方](./recipe.zh.md)为准。

将外部组件变量清单当作核对表，而非照搬的目标结构。如果清单中的某项值具有共享语义，将其放入 `sys`；如果它是可复用或参与计算的基础组件值，将其放入 `cmpt`；如果它只是一条具体的样式路径，则仅保留为用于校验与导入/导出的设计期配方元数据。导入过程必须将路径编译为完整的样式表 CSS，其中的选择器与数值分别解析为 `sys`、精简 `cmpt`、源自编写期 `ref` 的字面值或生成的样式表输出。

## 8. 构建 `chart`

<a id="8-build-chart"></a>

仅定义需要合并到框架自适应图表主题构建器中的声明式 ECharts 覆盖项。语义值使用 `sys` 令牌引用，稳定原语使用编写期 `ref` 值。图表配方会在注册或交由 ECharts 消费前的那一刻，针对目标图表元素完成编译求值。如需原生图表阴影，可通过[`shadow` 简写](./tokens.zh.md#chart-shadows)传入系统阴影令牌。

不要另建一套平行的图表色彩体系，也不要在 `chart` 中重复填写色板调色盘。运行时构建器会直接从当前激活的 JAML 色彩集中提取系列配色，并在明暗模式、强调色、色彩集或色板变化时针对图表元素重新构建。

`chart` 不设 `light` 或 `dark` 分支。请通过 `sys` 令牌引用与运行时色彩构建器，使模式敏感的图表值保持自适应。

## 9. 组合色板

<a id="9-compose-swatches"></a>

先依照[令牌模块契约](./tokens.zh.md#token-module-contract)构建完整的 `sys`，再将其连同所需覆盖项注册到第一个色板中：

```js
tokens: {
    sys,
    cmpt,
    chart,
    dark: { sys: darkSys }
}
```

后续色板会从第一个色板继承其省略的令牌桶。替换某个令牌桶或编写新的模式分支时，请遵循[色板继承规则](./tokens.zh.md#swatch-inheritance)。

`swatch.darkMode` 与 `tokens.dark` 是两套不同的契约。`swatch.darkMode` 用于在选中该色板时请求偏好的 `body` 模式；`tokens.light` 或 `tokens.dark` 用于为对应模式提供令牌值。在偏好模式切换之前，当前激活的模式分支就会被投影到扁平的 `Tokens.*` 访问入口与 `body` 级全局 CSS 变量中。主题和样式消费方永远不会直接读取 `Tokens.light.*` 或 `Tokens.dark.*`。

仅在存在有意义的视觉差异时创建色板。不要为了弥补本可通过 `lumiO` 自适应解决的颜色而额外新建色板。

## 标准角色配方

<a id="standard-role-recipes"></a>

在元素上设置 `variant: 'standard'`，即可启用当前主题为该角色或原生元素类型提供的标准配方。例如，`{ type: 'map', variant: 'standard' }` 会匹配 `map-standard`。对于语义角色，可同时设置两个键（如 `{ type: 'container', stylize: 'list', variant: 'standard' }`），或使用简写 `stylize: 'list-standard'`。

在主题 `index.mjs` 的 `styles` 映射中，对于仅作用于元素自身的样式，可使用如 `map-standard` 这样的选择器搭配样式数组。当配方还需要定制后代样式时，使用字典形式：用 `'&'` 指定元素自身样式，用选择器子键指定后代样式。[完全匹配的顶层键会替换掉整个基线条目](./stylesheets.zh.md#reuse-built-in-style-recipes)，包括其后代规则。请将主题需要保留的各项处理一并带入。省略该键则会保留原有基线条目；额外的选择器会各自叠加生效。

| 标准选择器             | 主题提供的内容                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `map-standard`         | 前景区域填充、地名墨色、描边与阴影、可选地理底图图层，以及坐标子项的视觉处理。              |
| `table-standard`       | 适用的表头表面、行号、网格线、斑马纹与悬停反馈。                                            |
| `chart-standard`       | 图表级样式插件，例如分层系列阴影或带标记自定义图形的描边。                                  |
| `calendar-standard`    | 坐标子项处理，例如 `item-caption` 配方。                                                    |
| `list-standard > item` | `list` 角色直接子项的呈现样式，例如边框与悬停效果。替换基线子项配方时请使用这一完整顶层键。 |

### 标准地图配方

<a id="standard-map-recipe"></a>

将区域填充色与前景地名墨色放在一起协调选择。[`Styles.echarts.map`](../Styles/echarts.zh.md#entry-echarts-map) 负责在现有前景图层上设置这些属性；[`Styles.echarts.map.layer`](../Styles/echarts.zh.md#entry-echarts-map-layer) 负责添加独立的地理图层以营造层次感，并可配置专属的填充、描边与阴影。各个 `item` 子键用于设置具备坐标感知能力的 JAML 覆盖层样式。

可向 `Styles.echarts.map` 传入 `colors` 作为前景调色板，或向 `Styles.echarts.map.layer` 传入 `colors` 作为独立图层调色板。在地图 `option.geo.itemStyle.color` 中指定的调色板优先于前景配方的 `colors`。调色器（tuner）会对可解析颜色执行变换，并将渐变对象、图像纹理及无法解析的值原样透传。前景或图层配方自身的 `tuner` 优先于该配方所在元素的调色器。区域名称与边界归属由示例页面自行拥有。

如需使用主题自有的地图纹理，请在 `styles` 函数中使用[主题资源解析器](structure.zh.md#theme-assets)。将 `Styles.echarts.map.layer.image({ image: asset('images/texture.webp') })` 加入标准地图的 `'&'` 数组，并保留其原有配方与 `item` 子键。

在下面的 `styles` 条目中，`sys` 是主题的系统令牌模块。图层调色器让景深层在深色模式下保持偏暗、在浅色模式下保持偏亮。可按主题风格选用[具名色彩调色器](../color.zh.md#tuner-presets)或自定义回调。替换条目时，请一并保留主题所需的其他覆盖层处理。

```javascript
'map-standard': {
    '&': [
        Styles.echarts.map({
            label: { color: sys.color.fg.default, textShadow: 'none' },
            tuner: (color) => color.alpha(0.35),
            borderColor: sys.color.outline.subtle,
            borderWidth: '0.0625rem',
            shadow: 'none'
        }),
        Styles.echarts.map.layer({
            merge: true,
            tuner: (color) => color.luminance(jam.darkMode ? 0.04 : 0.72),
            border: 'none',
            shadow: sys.shadow.m
        })
    ],
    'item-colored': ['with.tint', 'color.syncWithMap'],
    'item-grayed,item-external': ['border.subtle', 'with.elevation'],
    'item-line': ['background.crystal']
}
```

### 区域 3D 地图配方

<a id="regional-3d-map-recipe"></a>

对于 `map3d`，请在 `jam-map3d[jam-variant="standard"]` 下挂载 `Plugins.terrainMaterial`。如需与 Medlar 共享涂装配色，请使用由可解析纯色或颜色令牌组成的有序调色板（支持 alpha 通道）。渐变与图像填充对象仅留给 Medlar 使用。

在 `terrainMaterial({ colors })` 与 `Styles.echarts.map({ colors })` 中使用同一套着色列表；在 `terrainMaterial({ grayed: { colors } })` 与 `Styles.echarts.map.background({ colors })` 中使用同一套置灰列表。当前生效的着色方法负责分配调色板槽位，每种地图再分别应用各自配置的不透明度与渲染器专属质感。

在两种地图中均可使用 `item-colored`、`item-grayed`、`item-external` 和 `item-line` 定位标签，并均可使用 `color.syncWithMap` 为着色子项同步强调色。起伏与底座选项请参阅[区域 3D 外观](../JAM-UI/map-3d.zh.md#regional-appearance)。

### 图表系列颜色

<a id="chart-series-colors"></a>

色板的 `colorSet` 提供默认的图表系列颜色。[图表元素的 `tuner`](../JAM-UI/chart.zh.md#params) 允许调用方针对单个图表微调其生效色彩集。使用 `chart-standard` 挂载受支持的样式配方，并在明暗两种模式下检查系列与标签在实际渲染图表表面上的对比度。

## 主题完备性检查清单

<a id="theme-complete-checklist"></a>

当一套主题对以下各个方面均作出有意识的设计覆盖时，即可视为基本完备：

-   应用外壳：`app`、`header`、`footer`、`sidebar`、`nav`、`main`（同时声明 `shellGutter`、`cmpt.shell.{gutter, radius}`，并在[贴边与留白外壳选择器](./stylesheets.zh.md#switchable-flush-and-guttered-shells)内编写受控外观配方，不写未限定作用域的外壳外边距）
-   表面：`panel`、`popup`、`modal`、`tile`、`card`
-   内容组合：`section`、`group`、`list`、`item`；`item` 同时标识地图或日历下归属坐标系的同级子项
-   命令与表单：`toolbar`、`form`、`field`、`actions`
-   角色职责：`group`、`field` 与 `actions` 负责排布子项；`section` 负责内聚的内容区域
-   同级集合：重复内容用 `list > item`，地理坐标用 `map > item`，日期坐标用 `calendar > item`
-   样式变体：默认角色在不设变体时即可正常工作，支持的 `jam-variant` 选择器明确清晰
-   无自定义 `stylize` 的常见元素：各类按钮、按钮组、输入框（含多行文本域与文件选择）、选择框、日期选择器、复选框与单选框选项组、开关、标签与徽章、文本标签、指标、卡片、表格、树、列表、步骤条、进度条；请使用[样式剖析](./anatomy.zh.md)中的钩子
-   浮层：弹窗、模态框、提示框与通知
-   滚动条、输入光标与文本选区
-   自适应值：使用运行时令牌或受支持的属性感知简写，无重复硬编码的主题字面值
-   样式表边界：采用无外层包裹、与 `basic.scss` 对齐的低权重选择器，不含项目依赖的自定义类
-   内置插件：优先复用表面、视觉光学角色与子项分组契约，而非编写自定义选择器
-   相关关键状态：`hover`、`active`、`focus`、`disabled`、`checked`、`indeterminate`
-   表面与前景配对：`app` 拥有 `surface.lowest`；主色背景搭配 `on.primary`
-   选区：仅设置半透明背景，不覆盖前景色
-   选中态子类型：覆盖完整子类型矩阵，或提供作用域清晰受限的 `.jam-checked` 配方
-   视觉光学角色：两级 `cap` 与四级 `value` 形成协调一致的组合层次
-   图表默认值：文字、坐标轴、网格、图例、提示框，以及自适应色彩集调色盘
-   色板：强调色/色彩集变体、可选的模式特定令牌例外、可选的单色板深色模式意图
-   示例覆盖：提供一个包含结构化 `stylize` 角色、常见元素以及至少一个图表的精简示例页

## 验证原生配方

<a id="verify-native-recipes"></a>

-   **外壳布局模式。** 在主题面板中实时切换**贴边（Flush）**与**留白（Guttered）**（并检查**自动（Auto）**是否符合 `shellGutter`）。在明暗两种模式下核查外围边距、页眉/侧边栏/主区与瓦片间距一致性、折叠手柄在展开与折叠态的贴合度、浮层侧边栏/检查器对齐、嵌套外壳无双重外边距，以及 `main-surface` 卡片边框。
-   **表格。** 应用端选择 [`variant: 'standard'`](../JAM-UI/table.zh.md#theme-style-variant) 会将外观与配方行为委托给主题。替换 `table-standard` 时，请完整包含主题应提供的每项处理。统筹考虑表头表面、[行号样式](../Styles/table-style.zh.md#entry-table-showrownum)与[网格线颈部（neck）](../Styles/table-style.zh.md#entry-table-gridline)。当 `neck: 'none'` 时，表头框架会去掉底边框，表体以整行宽度的分隔线起始；请结合表头单元格下划线一并检查该衔接处。在明暗两种模式下检查行号墨色、排序标记与键盘焦点。
-   **地图。** 在明暗模式下结合真实区域填充检查[标准地图配方](#standard-map-recipe)。分别在最浅和最深填充上检查地名可读性，并在同一视图中检查坐标子项与所有附加地理图层。通过主题选择器的 **Apply theme** 重载流程验证主题替换；在已挂载地图上直接调用 `jam.setTheme()` 可能会残留之前的前景调色板。
-   **树。** 在预览中展开父级与子级分支，检查每条引导线是否与父级展开控件对齐、各级标题是否按层级缩进。若主题设置了表格单元格内边距，请核查[树内边距约束](./tokens.zh.md#tree-cell-padding)。
-   **自适应色彩。** 使用[亮度级别与语义角色](./color.zh.md#lumi-levels-and-mode-strategy)定义明暗共享数值。在实际合成表面（含渐变、半透明填充与强调色父级）上核查文字与控件标记的对比度，并在正常缩放比例下对比装饰性线条与文本、焦点指示器的视觉层次。
-   **图表。** 通过主题选择器应用并重载每套主题。在明暗两种模式下检查解析后的系列配色与标签，包括由调用方自定义了 `tuner` 的图表。

## 评审问题

<a id="review-questions"></a>

-   这个名称表达的是语义角色，还是视觉配方？
-   这确实是同一角色的替代样式吗？其数字型或描述性 `variant` 是否稳定、表意清晰且适合用作选择器？
-   这个令牌会随主题或色板变化吗？
-   如果这个值会随主题或色板变化，它是否已经放进 `sys`？
-   这是否本质上是 CSS 选择器逻辑，而不是令牌？
-   每一条主题自适应声明是否都消费了 `Tokens.*`、`var(--jam-*)` 或受支持的属性感知简写？
-   该选择器是否属于框架词汇，其权重是否与对应的 `basic.scss` 选择器同样低？
-   样式表是否无外层包裹，且不含任何项目依赖的自定义类？
-   内置的表面、`cap`/`value` 或分组插件是否已经承担了这一行为？
-   这个设计规范变量究竟是有价值的语义概念，还是 Figma 留下的命名产物？
-   这个 `ref` 值是否在运行时注册之前就已解析完毕？
-   这个 `cmpt` 令牌是否确实会被复用、被别处引用或参与计算？
-   它是否属于受支持的 `cmpt` 接口，还是应该留在 `index.scss` 中？
-   每一个明暗模式令牌是否都在根部拥有相同的回退路径，且只编写了一个模式分支？
-   `swatch.darkMode` 是否仅用于声明偏好的 `body` 模式，而非被当作令牌值容器？
-   页面组合是否遵循[角色职责划分](./stylize.zh.md#content-composition-values)，并在基础配方需要时显式补充了布局？
-   每一处主色背景是否都设置了 `on.primary` 前景？
-   `surface.lowest` 是否仅应用在 `app` 上？
-   文本选区是否保持了原有前景色？
-   选中态样式是否覆盖了完整子类型矩阵，或有意识地限定了作用域？
-   `cap`/`value` 的各项排版维度是否作为整体协同调校，而非孤立地修改单一属性？
-   这条配方路径是否仅作为设计期元数据存在，而非运行时 CSS？
-   这条配方路径是否仅以节点上的 `-[trait]` 形式声明特性？
-   这条配方路径是否以真实的驼峰式 CSS 属性或经批准的 Figma 拆分复合部件结尾？
-   主题是否声明了 `shellGutter` 与 `cmpt.shell.{gutter, radius}`，并将外壳边框与阴影限定在[贴边与留白外壳选择器](./stylesheets.zh.md#switchable-flush-and-guttered-shells)内、不含未限定作用域的外壳外边距？
-   当元素不设置自定义 `stylize`、仅保留自身元素类型时，该主题是否依然呈现良好？
