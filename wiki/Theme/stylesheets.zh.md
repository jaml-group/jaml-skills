# 主题样式表

[English](stylesheets.md)

主题样式表用于表达选择器逻辑与样式配方。它们在主题应用时被挂载，并且刻意保持无包裹状态，以使其选择器优先级与框架样式表保持对齐。

主题的 `styles` 部分用于在匹配的角色上注册全局 CSS 和原生样式配方。

-   使用 `Styles.stylesheet(importedScss)` 注册完整的静态 CSS/SCSS 输出。
-   使用 `Styles.css(...)`、`Styles.rule(...)`、样式字符串或自定义样式对象完成常规 CSS 样式编写。
-   使用内置样式插件处理类名、装饰层、动画及受支持的运行时行为。配方负责拥有该行为及其生命周期。组合方式请参阅[标准角色配方](authoring.zh.md#standard-role-recipes)。

主题的 `styles` 对象与元素的 `descStyles` 共用选择器语法。每个选择器键都会限定其注册样式的作用域。完整的文档级样式表请使用保留键 `document.header`。主题拥有的注册项会在该主题取消应用时被移除，挂载顺序决定层叠优先级；不会额外添加主题根选择器。

选择器精炼仅止步于这一 JavaScript 字典边界：

| 位置                 | 编写选择器                                                | 行为                                                                                |
| -------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `index.mjs` `styles` | `list-legend > item`                                      | `refineSelector()` 会生成 `.jam-list-style[jam-variant="legend"] > .jam-item-style` |
| 元素 `descStyles`    | `list-legend > item`                                      | `refineSelector()` 会相对于所属元素生成相同的选择器                                 |
| `index.scss`         | `.jam-list-style[jam-variant='legend'] > .jam-item-style` | Sass 按普通 SCSS 编译；Jam-UI 不会对选择器简写进行精炼                              |

不要指望 Jam-UI 会展开 SCSS 中的 `list-legend > item`。Sass 会将其原样输出为普通元素类型选择器。

### 样式条目形式

<a id="style-entry-forms"></a>

主题 `styles` 映射中的嵌套对象用于定义选择器。在每个选择器对应的数组中，可以使用已注册的样式路径字符串，或已构造的样式实例（例如 `Styles.layer.background(args)`）。主题数组还接受两种普通对象形式：`{ method, args }` 条目会以 `args` 调用由 `method` 命名的已注册样式工厂；类似 `{ position: 'relative' }` 的 CSS 声明字典会被转换为 `Styles.css(...)`。

在组件的 `styles` 或 `descStyles` 数组中，请使用样式路径字符串，或直接传入参数对象调用工厂函数。在这些数组中传递 CSS 字典时请使用 `Styles.css(declarations)`。匿名样式对象形式请参阅[组件样式格式](../Styles/styles.zh.md#styleoption-formats)。

每个 `Theme` 都会以 Jam-UI 小型的内置基线映射为起点；主题自身的 `styles` 对象会替换掉具有相同选择器键的条目。当未选择任何主题时，该基线映射会全局注册。请将其视为可覆盖的实现默认值，而非稳定的主题配方目录：它的选择器与处理方式可能随框架演进。

**默认样式策略：** 将基线配方保持在框架作用域内。在主题自身的 `styles` 映射中表达该主题的专属变更，同时为其他主题保留共享默认值。该原则适用于每一条默认样式条目，减弱动画只是此策略的一个应用场景。

替换操作按**精炼前完全一致的顶层选择器键**进行匹配，并且会替换**整条条目**而非合并插件数组。将该键设为 `[]` 可禁用该条目，或者显式列出主题希望保留的全部插件。例如，当目标基线中的 `tile` 条目同时包含动画和悬停处理时，主题可以只保留悬停处理：

```js
export default {
    styles: {
        tile: ['hover.withbg']
    }
};
```

如果改为设置 `tile: []`，则该条目不会贡献任何插件。其他匹配条目、元素局部样式以及样式表 CSS 仍会照常生效。更窄或不同的键（例如 `'main > tile'`）只会新增一条独立配方，并不会移除基线的 `tile` 条目或其任何插件。替换基线键时请检查目标运行时的基线键列表；上述示例仅用于说明替换机制，并不承诺固定的基线插件清单。

如需在应用层配置优先级高于框架基线及当前主题 `styles` 映射的覆盖规则（在应用主题时生效），请使用 [`jam.defaultStyleOverrides`](../utils.zh.md#jamdefaultstyleoverrides)。

## 变体选择器

<a id="variant-selectors"></a>

`variant` 是原生元素参数，其数字或描述性值会序列化为 `jam-variant`。紧凑的 JAML 写法 `stylize: 'list-legend'` 等价于 `stylize: 'list', variant: 'legend'`，并输出 `class="jam-list-style" jam-variant="legend"`。

在挂载的 SCSS 中，直接编写字面运行时选择器：

```scss
.jam-list-style {
    &[jam-variant='legend'] > .jam-item-style {
        color: var(--jam-color-fg-subtle);
    }
}
```

在 `index.mjs` 中，使用紧凑的选择器到插件写法：

```js
styles: {
    'list-legend > item': ['hover.withbg']
}
```

`refineSelector()` 会将该 `index.mjs` 键编译为 `.jam-list-style[jam-variant="legend"] > .jam-item-style`，但不会处理挂载的 SCSS。两种编写形式均保持角色驱动，不会引入自定义类名。当描述性值能让替代用途更清晰时，请使用稳定的描述性值；当数字是更清晰的契约时，请使用数字。不要利用变体在可复用主题内部隐藏项目专属的领域身份。

当主题需要修改基线配方时，请在其 `styles` 对象中声明完全相同的选择器键。不要让主题依赖未文档化的基线配方，而应显式编写其所需的角色和变体选择器。

关于基础语法，请参阅[作用域样式参数](../Styles/styles.zh.md#scoped-style-params)。

这是刻意设计的分工。一部分主题行为适合用静态 CSS 表达，另一部分行为则需要 JAML 的样式/插件运行时。

以下场景请使用样式表：

-   角色选择器
-   父子角色选择器
-   布局 CSS
-   显示与对齐行为
-   不应令牌化的结构性 CSS
-   ghost、solid、compact 或卡片化等视觉配方
-   `cap` 和 `value` 角色的完整视觉配方
-   现有 `sys`/`cmpt` 接缝无法表达的标志性主题处理
-   part 与插槽选择器
-   CSS 状态选择器

对于[由布局拥有的外壳配置](./stylize.zh.md#layout-owned-stylize-profiles)，所选布局拥有结构、几何尺寸和滚动行为。主题 CSS 和运行时样式插件在应用视觉配方时必须保留这些约束。上方的布局 CSS 指导同样仅适用于局部内容排布，并不赋予主题对外壳的所有权。

运行时令牌仅用于 `sys`、精简的 `cmpt` 以及图表派生值。编写期的 `ref` 可以为生成的声明提供来源值，但其值必须在运行前解析完毕，不能作为 `--jam-ref-*` 自定义属性出现在运行时中。配方路径是设计期样式地址；导入工具应在运行前将其编译为选择器和声明。

## 选择器边界与优先级

<a id="selector-boundary-and-specificity"></a>

从 `stylize` 角色出发，使用框架拥有的钩子来构建和细化配方。

-   `body` 用于文档级配方
-   框架 `stylize` 角色类，例如 `.jam-app-style`、`.jam-sidebar-style` 或 `.jam-tile-style`
-   JAML 元素标签，例如 `jam-table`
-   框架变体与状态，例如 `[jam-variant='standard']`、`.jam-checked` 和 `:focus-visible`
-   框架特征类（例如 `.jam-bg-accent`）以及内置布局与样式插件类（例如 `.jam-layout-sidebar` 和 `.jam-layout-flex`）

通过常规嵌套、组合器、框架属性、插槽和 part 连接这些钩子。保持最终选择器链的优先级不高于等效的基础配方。

保持样式表无包裹，并在可复用主题配方中排除应用 ID、应用类名和路由选择器。当配方需要内部组合值时，允许使用主题局部的 CSS 自定义属性。

对于带外边距槽（guttered）的主题，请将默认的侧边栏内缩设置在侧边栏角色上，并对相关的外壳边缘使用相同的语义间距令牌。当布局特征或状态改变了该角色参与布局的方式（例如侧边栏变为浮层或折叠收起）时，再细化该内缩。保持常驻页眉在内容变化时起点不变，并检查绘制边缘、拖拽缩放时的分隔线对齐以及折叠后的剩余面板。

```scss
body {
    --jam-example-edge: var(--jam-color-outline-muted);
}

.jam-sidebar-style > .jam-title-style {
    border-color: var(--jam-example-edge);
}

jam-table > .jam-td {
    padding: var(--jam-space-s);
}
```

### 模式选择器

<a id="mode-selectors"></a>

主题样式表可以使用 `.jam-light` 和 `.jam-dark`。对于跟随页面模式的处理，请使用 `body.jam-light` 或 `body.jam-dark`。对于拥有局部 Lumi 作用域的角色，请在同一元素上同时匹配其模式类和角色类，例如 `.jam-dark.jam-card-style`。诸如 `.jam-dark .jam-card-style` 的后代选择器也会误匹配到嵌套浅色作用域内部的卡片。

[`switch.darkmode` 样式](../Styles/switch-style.zh.md#entry-switch-darkmode)在两种模式下都会为开关添加 `.jam-darkmode`。如果希望用同一选择器在两种模式下自适应某个 CSS 值，请使用 [Lumi 开关](../color.zh.md#lumi-switches-in-css)。

## 完整样式表

<a id="complete-stylesheets"></a>

在主题的 `document.header` 条目中使用 `Styles.stylesheet(importedStyle)` 可以挂载一份完整的文档级样式表。其他注册键会将其中的元素选择器限定在该键的作用域下（无论输入是导入的字符串还是字典形式样式表）。完整主题样式表请使用 `document.header`；例如将同一份样式表注册在 `button` 下会改变其选择器作用域。

保持导入的主题样式表无包裹。Jam-UI 会在应用主题时挂载编译后的 CSS，因此由挂载时机——而非主题根选择器——来控制优先级。文档中的顺序为：框架样式表、内置令牌值、主题注册的样式表，最后是主题的令牌值。应用在主题之后注册的样式（例如元素 `descStyles`）排在更后面，并在同等优先级下胜出。因此，同等优先级的主题规则会覆盖框架规则；若需覆盖优先级更高的框架规则，请匹配其优先级，而不是添加外层包裹。导入的字符串不会经过 `refineSelector()`，请使用上文所述的字面角色选择器。

```scss
.jam-sidebar-style {
    background: var(--jam-color-surface-lower);

    > .jam-button-style {
        background: transparent;
        color: var(--jam-color-fg-subtle);

        &:hover {
            background: var(--jam-color-neutral-strong);
            color: var(--jam-color-fg-default);
        }
    }
}
```

编译后的样式表字符串不支持简写令牌替换。请在 SCSS 中使用显式的 `var(--jam-...)` 引用。属性感知的简写替换可用于元素的单数 JAML `style`、`Styles.css(...)`、`Styles.props(...)` 以及字典形式的 `Styles.stylesheet({...})`；请参阅[属性感知令牌值](../Styles/common/css.zh.md#property-aware-token-values)。

## 静态 CSS 与运行时样式插件

<a id="static-css-vs-runtime-style-plugins"></a>

当行为属于纯 CSS 时，使用导入的 SCSS：

-   选择器
-   布局配方
-   伪类与伪元素
-   媒体查询
-   关键帧动画（keyframes）
-   静态视觉配方

当需要运行时行为时，在主题的 `styles` 部分使用样式插件：

-   添加/移除类名
-   创建装饰层或辅助 DOM
-   测量或响应尺寸变化/滚动/鼠标状态
-   应用动画或交互辅助能力
-   设置无法用静态 CSS 表达的元素/插件选项

示例：

```js
import appStyle from './styles/app.scss';

export default {
    name: 'Example',
    styles: {
        'document.header': [Styles.stylesheet(appStyle)],
        button: [
            Styles.css({
                borderRadius: 'var(--jam-border-radius-m)'
            }),
            'hover.withbg'
        ],
        tile: ['interact.resizable']
    }
};
```

`document.header` 是用于将完整样式表保持在文档作用域下的保留注册键。`button` 和 `tile` 则是样式键，在匹配元素解析外部主题样式时会为其应用相应的样式插件。

每个键都是一个选择器。数组允许的条目形式请参阅[样式条目形式](#style-entry-forms)。

## 复用内置样式配方

<a id="reuse-built-in-style-recipes"></a>

当内置样式插件已经实现了对应的语义处理或运行时行为时，优先复用它们：

| 用途         | 内置路径                                                         |
| ------------ | ---------------------------------------------------------------- |
| 表面处理     | `with.accent`、`with.tint`、`with.elevation`                     |
| 标题层级     | `cap.main`、`cap.sub`                                            |
| 数值层级     | `value.major`、`value.main`、`value.sub`、`value.minor`          |
| 子项分组布局 | `group.bento`、`group.gridline`、`group.stripy`、`group.divider` |

在 JAML 或主题 `styles` 映射中挂载它们即可。主题可以微调它们输出的框架自有选择器，但不应在项目专属选择器中重新实现它们的类名、子项管理或运行时行为。

## 装饰层

<a id="decorative-layers"></a>

附着在表面上的装饰效果——角标框、高光、条纹、网格、扫描线、跟随指针的光晕——均来自[层样式](../Styles/layers/layer.zh.md)。层是通过宿主 `layerslot` 投影的轻 DOM（light-DOM）子元素，自带生命周期、强调色同步和清理逻辑。在考虑使用伪元素或堆叠背景图之前，应优先选用层样式：

| 效果                   | 层                                                                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HUD 或取景器角标框     | [`layer.crosshair`](../Styles/layers/crosshair.zh.md)：带光晕并在悬停时呼吸的强调色角标，可用 `corners` 和 `ticks` 选择绘制部位；[`hover.crosshair`](../Styles/hover.zh.md) 用于跟随悬停目标移动的单一标记 |
| 高光、反光、金属质感   | [`layer.glare.*`](../Styles/layers/glare.zh.md)：`gloss`、`reflect`、`metal`、`spot`、`light`                                                                                                              |
| 静态图案与渐变         | [`layer.background.*`](../Styles/layers/background.zh.md)：`stripy`、`grid`、`chess`、`bubbles`、`gradient.*`、`crystal`、`glassify`                                                                       |
| 动态图案（例如扫描线） | [`layer.scroller.*`](../Styles/layers/scroller.zh.md)：`stripy`、`grid`、`particles`、`bubbles`、`text`                                                                                                    |
| 跟随指针的光效         | [`layer.follower.*`](../Styles/layers/follower.zh.md)：`spotlight`、`edge`、`shadow`                                                                                                                       |
| 丝带与水印             | [`layer.ribbon.*`](../Styles/layers/ribbon.zh.md)、[`layer.watermark.*`](../Styles/layers/watermark.zh.md)                                                                                                 |
| 其他任意效果           | [`layer.css(...)`](../Styles/layers/css.zh.md)，需显式指定定位、尺寸和 `pointerEvents:none`                                                                                                                |

通过角色键在主题 `styles` 映射中挂载层：

```js
styles: {
    'document.header': [Styles.stylesheet(indexStyle)],
    'main > tile': ['layer.crosshair(glow:6;width:2)'],
    'body > app': ['layer.scroller.stripy']
}
```

-   主题会将其装饰层应用到已有及后续挂载的匹配元素上，切换主题时会随主题的其他配方一并移除。
-   与基线完全一致的键（例如 `tile`）会替换整个基线条目（包括其悬停和入场动画）；不同的键（例如 `'main > tile'`）则会在其旁边额外添加该层。详见上文的[默认样式替换](#reuse-built-in-style-recipes)。
-   宿主需要具备定位上下文。请在主题样式表中为静态定位的角色设置 `position: relative`；本身已具备定位的宿主（例如 `app`）可直接使用。在静态定位宿主上，层会参照无关祖先元素进行度量。
-   层默认从宿主的内容位置起算。若要让背景层覆盖整个宿主，请设置 `inset: 0`。在主题的 `styles` 映射中，`{ method, args }` 条目会将嵌套的 CSS 字典传给层工厂函数。

    ```js
    'main > tile': [{ method: 'layer.background', args: { zIndex: -1, css: { inset: '0', clipPath: 'var(--my-clip)' } } }]
    ```

    在组件的 `styles` 数组中，请以相同参数调用工厂函数。

    ```js
    styles: [Styles.layer.background({ zIndex: -1, css: { inset: '0', clipPath: 'var(--my-clip)' } })];
    ```

-   层默认投影在宿主自身背景之上。如需将背景层置于内容之后，请在层上设置 `zIndex:-1` 并在宿主上设置 `isolation: isolate`；前景叠加层请使用 `pointerEvents:none` 保持点击穿透。
-   层是宿主的后代节点，因此宿主的 `clip-path` 和 `overflow` 会作用于它。切角效果请使用 [`shape.chamfer`](../Styles/shape.zh.md#entry-shape-chamfer)，将背景层裁剪为 `var(--jam-shape)`，并使用 [`layer.glow`](../Styles/layers/layer.zh.md#entry-layer-glow) 绘制发光边缘或使用 [`layer.shade`](../Styles/layers/layer.zh.md#entry-layer-shade) 绘制投射阴影。请保持宿主本身不被裁剪，以便边缘层、焦点环和 `layer.crosshair` 角标可以向外延伸。边缘层拥有自身的滤镜，使独立的背景层能够保留其模糊效果。当只有部分角被切角时，`layer.crosshair(corners:tr bl)` 仅在未切角处绘制角标。
-   可在主题样式表中（例如在 `body` 上）通过 `--jam-locator-color` 和 `--jam-locator-glow-color` 为所有准星着色，并通过 `--jam-locator-rest-opacity`（默认 0.5）设置其静止不透明度。传入 `color` 或 `restOpacity` 参数可针对单个宿主覆盖这些值。
-   每个匹配元素都会获得独立的层节点。请只针对少数表面（`app`、磁贴、卡片）应用，不要施加到每个控件上，并将每页的动态层控制在 1 到 2 个以内。

## 组织相关规则

<a id="group-related-rules"></a>

将与同一角色相关的父子角色选择器放在同一个文件中。

推荐做法：

```text
styles/sidebar.scss
```

包含：

```scss
.jam-sidebar-style {
    background: var(--jam-color-surface-lower);

    > .jam-button-style {
        background: transparent;
        color: var(--jam-color-fg-subtle);
    }
}
```

除非出现具体的构建或工具链需求，否则不要将其拆分为 `sidebar.scss` 和 `sidebar-button.scss`。

## 组合角色归属

<a id="compose-role-ownership"></a>

选择拥有间距的选择器时，请遵循[角色归属契约](./stylize.zh.md#content-composition-values)。下方示例将主题间距应用于这些归属者；它只是一份主题配方，并不代表每个基础角色默认都已经设置了这些声明。共享密度值来自[系统令牌](./tokens.zh.md#sys)，而分组插件的值则使用它们现有的[组件接缝](./tokens.zh.md#cmpt)。

```scss
.jam-group-style,
.jam-actions-style,
.jam-field-style {
    gap: var(--jam-space-s);
}

.jam-section-style {
    padding: var(--jam-space-s);
}
```

### 可切换的贴边与留白外壳

<a id="switchable-flush-and-guttered-shells"></a>

每套主题都必须在 `jaml.application(...)` 与独立 `Styles.layout.gutter(...)` 外壳下同时良好支持**贴边（flush）**（边到边分割线）和**留白（guttered）**（独立浮动岛式面板）两种模式。

-   **布局负责外壳几何：** 框架样式表统一管理外壳外边距（`--jam-shell-gutter`）、折叠安全的内部缝隙、折叠手柄偏移、浮层缩进、嵌套外壳的外边距去重、未包裹透明 `main` 的内边距/间距对齐以及 `--jam-shell-radius`。**切勿**直接在 `.jam-sidebar-style`、`.jam-header-style`、`.jam-footer-style`、`.jam-frame-style`、`.jam-panel-style[jam-variant='inspector']` 或 `.jam-layout-inspector` 上编写未限定作用域的外边距（`margin`）或固定岛式圆角/阴影。
-   **主题负责默认偏好、令牌与作用域内外观：** 在主题对象（`index.mjs`）上声明 `shellGutter: true | false`，在 `tokens/cmpt.mjs` 中调整 `cmpt.shell.{gutter, radius}`（直角主题将 `radius` 设为 `'0rem'`），并将外壳边框与阴影限定在留白与贴边选择器块内：

```scss
// Active guttered shells (explicit gutter: true / 'on', or auto when body[jam-theme-gutter] is active)
:is(.jam-layout-application, .jam-layout-shell)[jam-gutter='on'],
:where(body[jam-theme-gutter]) :is(.jam-layout-application, .jam-layout-shell)[jam-gutter='auto'] {
    > .jam-sidebar-style,
    > .jam-header-style,
    > .jam-footer-style,
    > .jam-frame-style,
    > .jam-panel-style[jam-variant='inspector'],
    > .jam-layout-inspector,
    > .jam-main-style[jam-variant='surface'] {
        border: var(--jam-border-width-xs) solid var(--jam-color-outline-subtle);
        box-shadow: var(--jam-shadow-m);
    }
}

// Active flush shells (explicit gutter: false / 'off', or auto when body[jam-theme-gutter] is absent)
:is(.jam-layout-application, .jam-layout-shell)[jam-gutter='off'],
:where(body:not([jam-theme-gutter])) :is(.jam-layout-application, .jam-layout-shell)[jam-gutter='auto'] {
    > .jam-sidebar-style {
        border: 0rem;
        border-inline-end: var(--jam-border-width-xs) solid var(--jam-color-outline-faint);
        box-shadow: none;
    }

    > .jam-panel-style[jam-variant='inspector'],
    > .jam-layout-inspector {
        border: 0rem;
        border-inline-start: var(--jam-border-width-xs) solid var(--jam-color-outline-faint);
        box-shadow: none;
    }

    > .jam-header-style {
        border: 0rem;
        border-block-end: var(--jam-border-width-xs) solid var(--jam-color-outline-faint);
        box-shadow: none;
    }

    > .jam-footer-style {
        border: 0rem;
        border-block-start: var(--jam-border-width-xs) solid var(--jam-color-outline-faint);
        box-shadow: none;
    }

    > .jam-frame-style {
        border: 0rem;
        box-shadow: none;
    }
}
```

在 `body[jam-theme-gutter]` 祖先条件上使用 `:where(...)`，使 `[jam-gutter='auto']` 与 `[jam-gutter='on']`/`[jam-gutter='off']` 保持完全一致的选择器权重。未包裹 `frame` 的 `.jam-main-style` 保持透明画布，让瓦片仪表盘直接落在背景上；面向文档或阅读器外壳的 `.jam-main-style[jam-variant='surface']` 则在留白块中着色与描边。

## 保持色彩与上下文一致

<a id="keep-color-contextual"></a>

按用途和背景上下文选择色彩，包括边框色彩在内。优先调整 `sys.color`；不要仅仅因为某个元素是侧边栏、卡片、标签或边框就赋予其标志性颜色。

两条表面不变量必须严格遵守：

-   `surface.lowest` 属于 `.jam-app-style`，不属于 `.jam-main-style`。
-   使用 `primary` 作为背景时，必须在同一配方中将其前景色设为 `on.primary`。

```scss
.jam-app-style {
    background-color: var(--jam-color-surface-lowest);
}

.jam-sidebar-style > .jam-title-style {
    background-color: var(--jam-color-primary-default);
    color: var(--jam-color-on-primary);
}
```

## 选区与选中状态

<a id="selection-and-checked-states"></a>

不要设置选区前景色。CodeMirror 等嵌入式编辑器必须保留自身的语法高亮颜色。确有需要时，仅使用 `sys.color.primary.veil` 这类半透明令牌覆盖选区背景；否则不要改动选区样式。

选中态样式必须做到完整覆盖，或者有意限定在窄范围内。要么覆盖完整的按钮与开关子类型矩阵（包括 ghost 和 outline 子类型），要么将 `.jam-checked` 限定在单个所属角色之下。不要大范围重写通用按钮样式却让其子类型表现不一致。

## 视觉角色配方

<a id="optical-role-recipes"></a>

不要新增 `text.header1` 到 `text.header6`。原生角色词汇表已经完整：包含两个标题级别和四个数值级别。

请将字号、字重、行高、字距、不透明度和上下文前景色视为一个整体的视觉决策。字体族与字重依然由主题自由决定，但应与角色的其他维度协同调校，而不要孤立地修改单一属性。

```scss
.jam-cap-main > [slot='cap'] {
    font-size: 1em;
    font-weight: var(--jam-typography-font-weight-bold);
    line-height: var(--jam-typography-line-height-tight);
    opacity: 1;
}

.jam-value-major > [slot='value'] {
    font-size: 2.25em;
    font-weight: var(--jam-typography-font-weight-bold);
    line-height: var(--jam-typography-line-height-tight);
    opacity: 1;
}
```

当主题偏离原生视觉配方时，请完整实现全部 `cap.main|sub` 和 `value.major|main|sub|minor` 角色。

## 标志性配方的兜底出口

<a id="signature-recipe-escape-hatch"></a>

令牌边界是详尽的默认约定，而非对主题辨识度的禁令。如果现有的 `sys` 和受支持的 `cmpt` 接缝无法表达某种有意的标志性风格，请将完整处理保留在主题的 `index.scss` 中。保持无包裹并遵循上述选择器边界，将相关声明组织在一起，并在仍然适用的地方继续使用语义令牌。

## 配方应留在样式表中

<a id="recipes-stay-in-stylesheets"></a>

推荐做法：

```scss
.jam-app-style {
    background: var(--jam-color-surface-lowest);
}

.jam-main-style {
    padding: var(--jam-space-l);

    > .jam-list-style {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
        gap: var(--jam-space-l);
    }
}
```

不推荐做法：

```js
const recipePaths = {
    'main.list.display': 'grid',
    'main.list.gridTemplateColumns': 'repeat(auto-fit, minmax(18rem, 1fr))'
};
```

这些属于布局配方声明，请保留在样式表中。如果某个值需要随主题或配色板变化，请引入一个 `sys` 令牌并让样式表配方消费该 `sys` 令牌，不要把配方路径保留为运行时变量。

## 入口用法

<a id="index-usage"></a>

在 `index.mjs` 中，技术上可以将多个导入的样式表挂载到同一个角色键上，但更推荐通过构建期集成将它们合并为单一样式表。

```js
import integratedStyle from './styles/index.scss';

export default {
    name: 'Example',
    styles: {
        'document.header': [Styles.stylesheet(integratedStyle)]
    }
};
```

`document.header` 是用于在不限定选择器作用域的情况下挂载完整样式表的保留注册键。主题应用时，样式表本身会被全局追加，不带主题包裹层。

当编译后的样式表通过 `url('../assets/...')` 引用打包字体或图片时，请在调用 `Styles.stylesheet` 之前先通过主题的 `stylesheet` 解析器处理它。请参阅[打包字体与图片示例](structure.zh.md#use-a-packaged-font-and-image)。
