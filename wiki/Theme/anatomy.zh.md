# 主题样式剖析

[English](anatomy.md)

主题样式表通过本页列出的钩子重新定制原生元素的外观。每个钩子均归框架所有：包括宿主标签、角色类、属性、状态类、插槽、影子部件（shadow part）以及组件自定义属性。关于选择器边界请参阅[样式表](./stylesheets.zh.md)，关于这些钩子所消费的组件令牌值请参阅[令牌](./tokens.zh.md#cmpt)。

## 触达元素内部

<a id="reaching-inside-an-element"></a>

每个原生 `jam-*` 元素都在开放影子根（open shadow root）中渲染自身结构。主题样式表可以通过以下方式触达该结构：

| 钩子                            | 选择器形式                       | 触达目标                             |
| ------------------------------- | -------------------------------- | ------------------------------------ |
| 宿主（Host）                    | `jam-input`、`.jam-button-style` | 元素盒模型本身、元素属性及其状态类   |
| 插入的轻 DOM（light-DOM）子元素 | `jam-card > [slot='cap']`        | 作者或元素放入具名插槽中的内容       |
| 影子部件（Shadow part）         | `jam-input::part(agent)`         | 影子根内的单个具名节点               |
| 继承变量                        | `jam-input { --jam-input-…: … }` | 元素内部样式表通过常规继承读取的数值 |

部件名称遵循两条固定规则：

-   每个插槽都会暴露名为 `<slot name>slot` 的部件：`labelslot`、`iconslot`、`capslot`、`valueslot`、`unitslot`、`extraslot` 等。未命名的默认插槽使用其类名，例如 `jam-card` 上的 `bodyslot`。
-   元素内部的原生控件（`<input>`、`<textarea>`、`<select>`、`<progress>`）统一暴露部件 `agent`。

大多数元素共用标签模板 `labelslot > iconslot + capslot`。未暴露部件的节点（例如日历的上一页/下一页箭头）不属于主题契约范围，应交由元素自身配方处理。

## 角色类

<a id="role-classes"></a>

`stylize` 会生成角色类 `.jam-<stylize>-style`，`variant` 会生成 `[jam-variant='…']`。当元素直接位于 `body`、`jam-container`、`jam-card` 或 `jam-wrapper` 之下，或其角色为 `button` 或 `tag`，又或它是由日历或地图放置的 `item` 时，该元素会被赋予角色类。嵌套在其他标记内部的元素则保留其标签和属性作为钩子。

当作者未显式指定角色时，元素会带有默认角色：

| 元素                                                        | 默认角色类           |
| ----------------------------------------------------------- | -------------------- |
| `jam-button`                                                | `.jam-button-style`  |
| `jam-badge`、`jam-label[type='tag']`                        | `.jam-tag-style`     |
| `jam-input`、`jam-select`、`jam-progress`、`jam-datepicker` | `.jam-input-style`   |
| `jam-card`                                                  | `.jam-card-style`    |
| `jam-notify`                                                | `.jam-tooltip-style` |
| 使用 `divider-*` 类型的 `jam-element`                       | `.jam-divider-style` |
| `jam-popup`                                                 | `.jam-popup-style`   |
| 其他元素                                                    | `.jam-element-style` |

## 共享状态钩子

<a id="shared-state-hooks"></a>

| 钩子                                   | 含义                                                                                                 |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `[disabled]`                           | 禁用状态的元素；框架已自动降低其不透明度                                                             |
| `[readonly]`                           | 只读输入框                                                                                           |
| `[type='…']`                           | 与元素类型不同的元素子类型                                                                           |
| `[state='…']`                          | 元素特定的状态值                                                                                     |
| `.jam-checked`、`.jam-indeterminate`   | 按钮、开关与选项上的选中及半选状态                                                                   |
| `.jam-active`                          | 按下状态的按钮，键盘触发时也会设置                                                                   |
| `.jam-hover`                           | 运行时设置的悬停状态，与 `:hover` 并存                                                               |
| `.jam-required`                        | 必填输入框                                                                                           |
| `.jam-with-icon`、`.jam-icon-only`     | 图标存在状态                                                                                         |
| `:focus-visible`                       | 按钮与常规输入框 `agent` 的键盘焦点                                                                  |
| `[jam-gutter='auto' \| 'on' \| 'off']` | `.jam-layout-application` 或 `.jam-layout-shell` 上的单外壳留白模式（`auto` 跟随当前主题与用户偏好） |
| `body[jam-theme-gutter]`               | 文档级生效的外壳留白状态，由已保存偏好与当前主题的 `shellGutter` 默认值同步                          |

元素还会从宿主继承 `--jam-cap-opacity`、`--jam-value-opacity`、`--jam-icon-font-size` 以及 `--jam-icon-text-shadow`（即 `icon.textShadow` 令牌），无需深入插槽即可调整标题、数值和图标的表现。

## 元素

<a id="elements"></a>

### 应用外壳

<a id="application-shell"></a>

`jaml.application`、`jaml.page` 与 `jaml.sidebar` 基于[外壳角色](./stylize.zh.md#app-structure)构建各个区域。主题通过以下选择器触达它们：

| 区域             | 选择器                                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 应用画布         | `.jam-app-style`                                                                                                                             |
| 应用顶栏         | `.jam-app-style > .jam-header-style`；带外框时为 `.jam-app-style > .jam-frame-style > .jam-header-style`                                     |
| 外壳分组与工作区 | `.jam-frame-style`、`.jam-main-style`（使用 `stylize: 'main-surface'` 时附带 `[jam-variant='surface']` 呈现卡片化主区）、`.jam-footer-style` |
| 独立分栏外壳     | `.jam-layout-shell`（由 `layout.gutter` 添加，配合 `[jam-gutter]` 使用）                                                                     |
| 侧边栏           | `.jam-sidebar-style`；`[jam-variant]` 用于选择其替代配色                                                                                     |
| 侧边栏顶栏与页脚 | `.jam-sidebar-style > .jam-header-style`、`> .jam-footer-style`，以及 `> .jam-section-style` 内的同类结构                                    |
| 标题             | `.jam-title-style`，例如 `.jam-sidebar-style > .jam-header-style > .jam-title-style`                                                         |
| 导航             | `.jam-nav-style > .jam-button-style`；当前目标项带有 `.jam-checked`                                                                          |
| 紧凑导航轨       | `.jam-layout-sidebar-rail`，其按钮作为直接子项                                                                                               |
| 账号或页脚项     | `.jam-sidebar-style .jam-footer-style > .jam-item-style`                                                                                     |

带标题表面（`jam-card`，或带 `cap` 的 `jam-wrapper`，无论用作瓷贴、面板还是模态框）上的标题栏即其头部：`::part(labelslot)` 用于绘制标题栏背景，例如 `.jam-modal-style::part(labelslot)`，而 `> [slot='cap']` 用于设置标题文本样式。头部光泽效果应作为 `background-image` 叠加在这些区域选择器的 `background-color` 令牌之上。

标题栏的几何表现取决于具体元素：

-   表面本身拥有内边距，因此通栏标题栏需要在 `::part(labelslot)` 上用负外边距抵消该内边距。不同角色的内边距各异，建议在主题中统一定义并复用同一变量，例如在主题局部定义 `--my-inset`，同时用于 `padding` 与 `margin: calc(-1 * var(--my-inset)) calc(-1 * var(--my-inset)) 0`，并配合 `align-self: stretch` 拉伸铺满。
-   `jam-wrapper` 将 `labelslot` 作为按内容计宽的弹性项布局；带标题的 wrapper 会带有 `.jam-with-cap`。带标题的 `jam-card` 没有此类名；请按角色或标签选中卡片，并用 `jam-card.jam-headless` 选中无头部卡片。要将部件呈现为通栏标题栏，可为其设置 `align-self: stretch` 或撑满宽度。
-   `jam-indicator` 将 `labelslot` 渲染为 `display: contents`，因此标题栏需绘制在插槽标题元素上或通过附加图层实现：
    -   **标题元素式顶栏。** 当标题横跨顶部整行（例如配合 `indicator.useArea`）时，可使用相同的负外边距配方直接将 `jam-indicator.jam-tile-style > [slot='cap']` 绘制为标题栏；此时栏高随标题高度变化。
    -   **定高色带。** 对于标题不横跨整个瓷贴的布局，可在主题的 `styles` 映射中添加一个背景色带图层，放置在隔离宿主的底层：`css(position:relative;isolation:isolate)` 搭配 `layer.css(zIndex:-1;position:absolute;inset:0 0 auto 0;height:…;backgroundColor:…;backgroundImage:…)`。若缺少 `zIndex:-1`，色带会遮盖标题。

当主题直接为某个区域绘制强调色填充（而非使用 `with.accent`）时，主题也须自行负责其内部前景：在该区域上设置 `color: var(--jam-color-on-primary)`，并在区域内按钮上设置 `--jam-button-color`（悬停与按下态前景会随之联动），因为幽灵按钮、融合按钮与文本标签会保留各自的前景色。改用 `with.accent` 则会为该区域赋予 `.jam-bg-accent`，其中的按钮会自动切换为强调色背景上的前景色。

### 按钮 —— `jam-button`

<a id="button--jam-button"></a>

-   子类型：`[type='cta']`、`[type='fab']`、`[type='outline']`、`[type='ghost']`、`[type='link']`；默认按钮不带 `type` 属性。
-   `cta` 与 `fab` 还会带有 `.jam-bg-accent`；`fab` 带有 `.jam-round`；`cta` 带有 `.jam-cta`。
-   状态：`:hover`、`.jam-hover`、`:active`、`.jam-active`、`:focus-visible`、`.jam-checked`、`[disabled]`。
-   部件：`iconslot`、`capslot`。
-   宿主负责绘制整个按钮：`border`（宽度 `--jam-border-width-xs`，颜色 `--jam-button-border-color`）、`box-shadow: var(--jam-button-box-shadow)`、`padding: var(--jam-button-padding)`、`color: var(--jam-button-color)`、`background-color: var(--jam-button-background-color)`，以及叠加在背景色之上的 `background-image: var(--jam-overlay-background-image)`。
-   悬停态与 `.jam-hover` 会将 `background-color` 切换为 `--jam-button-hover-background-color`，将 `color` 切换为 `--jam-button-hover-color`。按下态与 `.jam-active` 会将叠加图像切换为 `--jam-overlay-active-background-image`，背景色切换为 `--jam-button-active-background-color`，阴影切换为 `--jam-shadow-xs`。强调色按钮（`.jam-bg-accent`）则改用 `--jam-overlay-primary-*` 叠加图像。
-   不同子类型会调整各状态的绘制方式：`outline` 悬停时采用可读的强调色文本、`currentColor` 边框与半透明强调色填充（透明度 0.1，按下为 0.2）；`ghost` 悬停时使用淡中性填充；`link` 无边框、无背景、无阴影。
-   `[disabled]` 会以 `!important` 设置 `color: fg.faint`、`carved` 文字阴影并移除盒阴影，在强调色父级内则使用 `fg.muted`。如需重新定制禁用文本样式，可作用于其插槽，例如 `.jam-button-style[disabled] > [slot='cap']`。
-   通过 `cmpt.button.color` 设置前景色；除非另行设置 `button.hover.color` / `button.active.color`，悬停与按下态前景色都会自动跟随它。强调色、浅色着色（tinted）与 `extra` 插槽上下文会保留各自的前景色。高光质感可通过 `overlay` 令牌中的渐变实现；内发光或倒角可通过配方中的内阴影（inset `box-shadow`）实现。

### 按钮组 —— `jam-buttongroup`

<a id="button-group--jam-buttongroup"></a>

-   每个选项都是轻 DOM 节点 `jam-button.jam-button-style.jam-option`，按按钮方式定制即可（内置选项规则限定在 `.jam-option` 范围内，因此按钮组内的非选项按钮不会被当作选项设置样式）。
-   按钮组子类型：`radio`、`checkbox`、`none`、`ghost`、`outline`、`ghostradio`、`ghostcheckbox`、`outlineradio`、`outlinecheckbox`。
-   已选中的选项带有 `.jam-checked` 并消费 `--jam-checked-*`。
-   幽灵按钮组（`[type='ghost' | 'ghostradio' | 'ghostcheckbox']`）会在 `jam-buttongroup[type^='ghost'] .jam-button-style` 上设置自带的着色 `--jam-checked-*` 值。如需覆盖，请使用同等或更高权重的选择器，例如用 `.jam-sidebar-style jam-buttongroup[type^='ghost'] .jam-button-style.jam-checked` 定制侧边栏中的选中导航项。

### 标签页

<a id="tabs"></a>

-   由 [`jaml.tabs`](../JAML/tabs.zh.md) 生成的常驻标签页会作为 `.jam-tabs-host[jam-tabs-placement='top' | 'bottom']` 的直接子元素渲染如下轻 DOM 类：`.jam-tabs-list`（由 `.jam-tabs-tab` 按钮构成的标签栏，可关闭标签会在其 `extra` 插槽中带有 `.jam-tabs-close`）、可选的 `.jam-tabs-extra`（位于 `role='tablist'` 之外的尾部操作区，与 `.jam-tabs-list` 组成双列网格），以及跨两列的 `.jam-tabs-panels`（包含 `.jam-tabs-panel`，非激活面板带有 `[hidden]`）。
-   `.jam-tabs-tab` 本质上是幽灵按钮（`.jam-button-style[type='ghost']`）。选中标签带有 `[aria-selected='true']` 与 `.jam-checked`。带有方向性文件夹圆角或底部导轨线的主题应在 `.jam-tabs-host[jam-tabs-placement='bottom']` 下镜像翻转边角与选中指示，并将导轨边框延伸至 `> :is(.jam-tabs-list, .jam-tabs-extra)`。
-   不带面板的类标签值选择器应使用 `buttongroup-radio`，其选项按选中态按钮方式定制。
-   `.jam-tabs-tab.jam-checked` 是一个作用域精确的选中态配方：在此处定制选中标签样式，不会波及其他所有选中状态的幽灵按钮。

### 开关、复选框与单选框 —— `jam-switch`

<a id="switch-checkbox-and-radio--jam-switch"></a>

-   子类型：`slider`（默认）、`checkbox`、`radio`、`button`、`ghost`、`outline`。类按钮子类型带有 `.jam-button-style`。
-   复选框与单选框会渲染包含 `.check` 的轻 DOM 节点 `.box`；可通过 `jam-switch[type='checkbox'] > .box` 选中。
-   滑块开关会渲染轻 DOM 节点 `input[type='range'][slot='slider']`。
-   状态：`.jam-checked`、`.jam-indeterminate`、`[disabled]`。
-   类按钮子类型读取 `--jam-checked-*`。
-   复选框与单选框的 `.box` 在 `--jam-input-background-color` 之上以 `--jam-color-fg-faint` 绘制宽度为 `--jam-input-border-width` 的边框。边框颜色、圆角、勾选标记颜色、勾选/半选 SVG 遮罩、标记 `filter` 阴影以及选中态标记变换均可通过 `checkbox` 与 `radio` 令牌配置（`cmpt.checkbox.markImage`、`indeterminateImage`、`markShadow`、`markTransform`；设置 `cmpt.radio.borderRadius: '50%'` 可得到圆形单选框，内部圆点也会随之适配）。如需在单个控件上局部覆盖，可通过 `--jam-checkbox-*` 或其局部属性 `--border-width`、`--transform`、`--opacity`、`--transition`、`--mask-image` 调整 `jam-switch[type='checkbox'] > .box`。复选框勾选标记由 `.box .check::before` 绘制；单选框圆点由 `.box .check` 绘制。

`checkbox` 与 `radio` 并非独立元素：选项组会将每个选项渲染为 `jam-switch[type='checkbox' | 'radio']`。

### 选项组 —— `jam-options`

<a id="options--jam-options"></a>

-   类型：`radio`、`checkbox`、`none`。
-   每个选项都是轻 DOM 节点 `.jam-option`（为 `jam-switch`，在 `none` 类型下为 `jam-label`）。隐藏选项带有 `.jam-hide`。
-   部件：`labelslot`、`optionslot`。

### 输入框 —— `jam-input`

<a id="input--jam-input"></a>

-   纯文本输入框不带 `type` 属性。其他子类型会设置 `[type='search' | 'number' | 'password' | 'color' | 'range' | 'file' | 'textarea' | 'code' | 'compose']`。
-   部件：`labelslot`、`iconslot`、`capslot`、`agent`（原生控件），数字输入框另带 `unitslot`。
-   原生文本域会在 `::part(agent)` 上绘制边框、背景与圆角。它使用 `border-style: solid`，结合 `--jam-input-border-width`、`--jam-input-border-color`、`--jam-input-border-radius` 以及 `background-color: var(--jam-input-background-color)`；悬停与聚焦时背景色切换为 `--jam-input-hover-background-color`。普通文本框与多行文本域使用 `--jam-input-focus-outline-width` 与 `--jam-input-focus-outline-color` 绘制焦点环。直接位于 `stylize: 'form'` 父级内的幽灵态 `input-compose` 会在表单本身绘制统一的焦点环，使用输入框焦点宽度与前景墨色。详见[幽灵输入框焦点](../JAM-UI/input.zh.md#ghost-textarea-and-shared-composer-focus)。
-   可通过上述令牌值调整输入框外观，也可通过 `jam-input::part(agent)` 规则添加内凹倒角等特殊效果。光标与文本选区来源于 `--jam-caret-color` 与 `--jam-selection-*`。`file` 输入框渲染为按钮形态。

### 选择框与日期选择器 —— `jam-select`、`jam-datepicker`

<a id="select-and-date-picker--jam-select-jam-datepicker"></a>

-   部件：`labelslot`、`iconslot`、`capslot`、`agent`（原生 `<select>` 或 `<input type='date'>`）。
-   `jam-select.jam-has-value` 标记已选定值；`[type='checkbox']` 使其支持多选。

### 标签与徽章 —— `jam-tags`、`jam-badge`

<a id="tags-and-badge--jam-tags-jam-badge"></a>

-   每个标签都是带有 `tag` 角色的轻 DOM 节点 `jam-label.jam-option`。移除按钮为 `.jam-close-btn`。
-   标签容器宿主部件：`labelslot`、`tagslot`。
-   `jam-badge` 部件：`iconslot`、`capslot`、`valueslot`。徽章与标签沿用按钮的边框、圆角和阴影值。徽章标题是一个实心色块：`primary.default` 背景搭配 `on.primary` 文本（两者均基于徽章自身的 `color` 解析），上方叠加 `overlay` 图像。

### 文本标签与指标 —— `jam-label`、`jam-indicator`

<a id="label-and-indicator--jam-label-jam-indicator"></a>

-   文本标签部件：`iconslot`、`capslot`；`[type='outline']` 与 `[type='tag']` 选择替代配方。
-   指标部件：`labelslot`、`iconslot`、`capslot`、`valueslot`、`unitslot`。插槽子元素可通过 `> [slot='icon' | 'cap' | 'value' | 'unit']` 选中。
-   指标单位的不透明度为 `var(--jam-value-opacity) × 0.69`；指标默认设置 `--jam-value-opacity: 0.85`，因此单位实际以约 `0.59` 的不透明度渲染。当单位需要满足文本对比度要求时，可在指标上调高 `--jam-value-opacity`，或直接设置单位的不透明度。

### 卡片 —— `jam-card`

<a id="card--jam-card"></a>

-   部件：`labelslot`、`iconslot`、`capslot`、`bodyslot`。卡片头部为 `::part(labelslot)`，标题文本为 `> [slot='cap']`。
-   `tile` 角色通过 `.jam-tile-style > [slot='cap']` 为标题设置样式（类 `fg` 的亮度色、`fontSize.l`、半粗体、紧凑行高）。该类选择器权重高于 `jam-card > [slot='cap']`；重新定制瓷贴标题应使用 `.jam-tile-style > [slot='cap']`，若需让指标瓷贴保留自身标题配方，可附加 `:not(jam-indicator)`。
-   `.jam-headless` 标记无头部的卡片。

### 弹窗、提示框、模态框与通知

<a id="popup-tooltip-modal-and-notification"></a>

-   `jam-popup` 部件：`rectslot`（表面）与 `arrowslot`。轻 DOM 表面 `[slot='rect']` 会在提示框令牌值之上叠加绘制 `--jam-overlay-background-image`，`.arrow` 同样读取这组值：`--jam-tooltip-background-color`、`--jam-tooltip-border-color`、`--jam-tooltip-border-width`、`--jam-tooltip-border-radius`、`--jam-tooltip-padding`、`--jam-tooltip-box-shadow`。
-   正在显示的弹窗带有 `.jam-showing`；其弹出方向通过 `[jam-popon*='top' | 'bottom' | 'left' | 'right']` 标识。
-   模态框是一种呈现方式，而非独立元素。所有模态框根节点都带有 `.jam-modal`；使用 `stylize: 'modal'` 编写的根节点还会带有 `.jam-modal-style` 角色，并读取 `--jam-modal-background-image`。对话框表面样式应写在角色类上，所有模态框共用的特性则写在 `.jam-modal` 上。
-   `jam-notify` 带有 `tooltip` 角色、`[type='banner' | 'card']` 以及 `[level='info' | 'success' | 'warn' | 'error' | 'debug' | 'hurray']`；部件包括 `labelslot`、`iconslot`、`capslot`、`contentslot`、`timeslot`。其背景来自图层（宿主带有 `.jam-with-layer-background`）。每条通知都将自身级别的颜色作为独立色彩配置（color profile），因此其内部相对于强调色的令牌（`primary.*`、`tint.*`、`fg.primary`）都会解析为对应的状态色。

### 表格与树 —— `jam-table`、`jam-tree`

<a id="table-and-tree--jam-table-jam-tree"></a>

-   表头单元格：位于 `slot='thead'` 中的轻 DOM `.jam-th`。表体单元格：`.jam-td`。
-   部件：`labelslot`、`theadslot`、`tneckslot`、`tbodyslot`、`tfootslot`。
-   行悬停时会为单元格标记 `.jam-hovering`；可排序表头带有 `.jam-sortable`。
-   行号：`.jam-row-decor .rownum`。
-   令牌值：所有 `--jam-table-*` 令牌，包括表头前景色 `--jam-table-thead-color`。
-   `jam-tree` 复用表格单元格；树节点行带有 `[role='treeitem']`。

### 列表与步骤条 —— `jam-list`、`jam-steps`

<a id="list-and-steps--jam-list-jam-steps"></a>

-   列表行：`> [role='listitem']`。
-   步骤条：每个步骤带有 `[jam-step-status='wait' | 'process' | 'finish' | 'skipped' | 'warning' | 'error']`，当前步骤带有 `[aria-current='step']`；标记点为 `.jam-step-marker`。尺寸钩子：`--jam-step-marker-size`、`--jam-step-rail-width`、`--jam-step-rail-gap`。

### 进度条 —— `jam-progress`

<a id="progress--jam-progress"></a>

-   部件：`labelslot`、`iconslot`、`capslot`、`agent`（原生 `<progress>`）。圆角跟随 `--jam-input-border-radius`。

### 分隔线

<a id="divider"></a>

-   分隔线是带有 `divider-*` 类型的 `jam-element`，暴露为 `[jam-divider]` 以及 `[jam-horizontal]` 或 `[jam-vertical]`。
-   令牌值：`--jam-divider-color`、`--jam-divider-width`、`--jam-divider-opacity`、`--jam-divider-radius`（令牌，在分隔线组内生效）以及 `--jam-divider-length`（按分隔线样式分别设定）。

### 滚动条

<a id="scrollbars"></a>

通过 `cmpt.scrollBar` 设置滚动条数值（参见[令牌](./tokens.zh.md#cmpt)），它们会作用于整个页面以及每个元素内部。

-   支持标准 `scrollbar-color` 的浏览器仅使用其中的颜色：`scrollbar-color: <thumbColor> <trackColor>` 配合 `scrollbar-width: auto`。在 Jam-UI 2.0.0 及更高版本中，滑块使用 `thumbColor`；早期运行时此处曾使用 `thumbColorHover`。
-   `width`、圆角端点与滑块悬停色仅在不支持 `scrollbar-color` 的浏览器中通过 `::-webkit-scrollbar` 生效。
-   立体倒角与箭头按钮受限于浏览器机制：标准 CSS 只能为滚动条着色，且只要设置了 `scrollbar-color`（框架已在页面与所有元素内部设置），非标准的 `::-webkit-scrollbar` 样式就会被忽略。应通过滑块色与轨道色表达滚动条的视觉特征。

## 样式插件类

<a id="style-plugin-classes"></a>

内置样式插件会添加以下类。请在主题样式表中微调这些类，而不要重新造一套同类机制：

| 类                                                                                   | 添加来源                                                                  |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `.jam-bg-accent`、`.jam-bg-tint`、`.jam-bg-elevated`                                 | `with.accent`、`with.tint`、`with.elevation`；`cta` 与 `fab` 按钮也会添加 |
| `.jam-on-accent`、`.jam-on-light`、`.jam-on-dark`                                    | `on.*`                                                                    |
| `.jam-hover-withbg`、`.jam-hover-dynamicbg`                                          | `hover.withbg`、`hover.dynamicbg`                                         |
| `.jam-cap-main`、`.jam-cap-sub`                                                      | `cap.main`、`cap.sub`                                                     |
| `.jam-value-major`、`.jam-value-main`、`.jam-value-sub`、`.jam-value-minor`          | `value.*`                                                                 |
| `.jam-bento-group`、`.jam-gridline-group`、`.jam-stripy-group`、`.jam-divider-group` | `group.*`                                                                 |
| `.jam-blended`、`.jam-pill`、`.jam-round`、`.jam-vertical`                           | `button.*`                                                                |
| `jam-buttongroup` 上的 `.jam-vertical`、`.jam-inline`、`.jam-tilted`、`.jam-stripy`  | `buttongroup.*`                                                           |
| `.jam-layout-sidebar-rail`                                                           | 应用侧边栏导航轨                                                          |

## 组件值的生效位置

<a id="where-component-values-apply"></a>

组件值本质上是 CSS 自定义属性，因此其声明位置决定了它们能够覆盖的范围：

-   若组件本身具有专属的发出选择器（`button`、`table`、`checked` 及各子项分组根节点），该值会声明在该选择器上。
-   其余包含颜色或阴影的值会声明在每一个 `.jam-lumi` 与 `.jam-colorprofile` 节点上，从而自动跟随嵌套的色彩与明暗模式上下文。
-   剩余的值声明在 `body` 上。

由于颜色值会在嵌套色彩上下文中重新声明，因此请通过主题的 `cmpt` 令牌进行设置。在主题样式表中直接写 `body { --jam-input-border-color: … }` 会被嵌套上下文覆盖。自带 `color` 的元素本身带有 `.jam-colorprofile` 并会直接接收这些声明，因此仅针对标签的选择器（`jam-input { … }`）会被它覆盖；应改用至少具备类权重的选择器（如 `.jam-input-style`），或直接通过 `cmpt` 令牌配置。
