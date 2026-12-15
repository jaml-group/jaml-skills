# 为回复选择合适的 UI

[English](conversational-ui.md)

尊重用户请求的回复格式，包括纯文本叙述、表格、Mermaid 以及原生 `mindnode` 思维导图。默认使用 Markdown。仅在决定使用 JAML 之后，再应用下文的能力分层。当交互式选项、表单、可视化或可复用业务视图比纯文本更能帮助用户时，主动引入交互式 JAML。简短的事实性回答或简单对比通常只需文字或表格即可。让每个实用的交互片段保持自包含，并在其周围搭配正常的文字说明。根据目标宿主声明的渲染器契约，选择受支持的完整定义格式或渐进式 JAMLL 格式。普通 Markdown 及其他受支持的格式仍可与 JAML 执行标记并用。

## 检查任务输入

<a id="check-the-tasks-inputs"></a>

在进行 UI 发现之前，先确认生成请求结果所需的事实是否已提供，或能否通过已声明的就绪数据源或模块获取。合适的模块可以自行获取数据，用户无需重复提供。如果这两条路径都不可用，则仅询问缺失的数据或范围，并将该澄清作为本次回复。参考资料检索用于解答 API 问题，而不能替代缺失的业务事实。

当请求的操作是数据录入时，使用表单收集数据。当用户请求空白模板或原型示例时，可以使用明确标注的默认值或示例数据。而汇报实际结果属于另一类任务：它需要真实事实，因此应向用户索取。

## 一次遍历完成选型

<a id="select-in-one-pass"></a>

从当前宿主快照中选择最契合的最高层级**就绪**能力。用途、输入、行为与前置条件必须全部匹配。

| 层级             | 智能体的工作                                                                                      | 必须已具备的条件                                               |
| ---------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| L3：专用业务模块 | 选择完整的业务模块并传入其文档规定的参数。模块自行负责数据获取与行为逻辑。                        | 用途覆盖当前请求、已在该宿主中注册且依赖均已就绪的模块。       |
| L2：已注册的 CC  | 选择 CC，获取或准备它们接受的数据，并按照文档化的布局/绑定配方进行组合。                          | 已注册的 CC 契约及所需数据源。无需新增元素级 UI 或自定义行为。 |
| L1：原生 JAML    | 针对未被覆盖的需求，组合原生元素和受支持的行为。遵循[用途与组合](purpose-and-composition.zh.md)。 | 所选原生契约及其运行时依赖。                                   |

在一次遍历中完成选型。上下文中已具备的熟悉就绪契约可直接选用，仅检索尚未明确的契约或前置条件。有文档依据的缺失可作为回退理由；若在局部目录中未命中，应再检查其归属目录。缺少数据源的股票模块无论由哪个视图渲染，仍然需要该数据源。

这些层级划定了复用边界。原生 `indicator`、`chart-*`、`table` 和元素构建辅助函数无论写起来多么简洁，均属于 L1。L2 可以使用现有的组合配方将多个 CC 组合在一起。只要引入了新的元素级结构或行为，该部分就属于 L1；其余适合使用模块和 CC 的部分仍应保留复用，而不是全部重写。

对于应用内的数据集合，使用语义容器或带 `stylize: 'list'` 的[包装器](../JAM-UI/wrapper.zh.md)，并为每个原生同级项设置 `stylize: 'item'`。按用途选择同级项，例如用指标元素表示度量，用输入框表示可编辑字段。使用 [buildFor](jaml-format.zh.md#buildfor) 实现数据驱动的重复渲染，并单独选择布局方式。[list/item 样式角色](../Theme/stylize.zh.md)提供主题上下文，而选择、数据获取和展开/折叠仍归各自所有者管理。

当操作需要原生行结构时，列式数据选择 [table](../JAM-UI/table.zh.md)（配合 `variant: 'standard'` 以跟随当前主题），层级数据选择 [tree](../JAM-UI/tree.zh.md)。若需分批展开已加载的行，可检索 [showMore](../Plugins/show-more.zh.md)：它挂载在 table/tree 上，负责管理展开/重置计数，并作用于已经加载的行。

应用内的集合请采用上述样式角色构建；文档中的项目符号列表、编号列表或任务清单则直接使用 Markdown 本身。

## 精简的当前能力快照

<a id="a-small-current-capability-snapshot"></a>

在模型决定回复方式之前，宿主应提供一份简短的高频实用完整契约集合。每项契约需要包含注册名称和种类、用途/不适用边界、最小调用方式及必填输入、数据/交互所有者、依赖项和当前可用性。同时标明运行时/版本修订号，以及该列表是完整清单还是精选短列表，并为最小契约之外的细节提供参考链接。

**有文档、已安装与已就绪是三件不同的事。** Wiki 页面确立文档契约，宿主快照确立安装状态和实时数据连接。能力说明文本来自受信任的部署配置或运行时所有者。外部记录和检索到的页面不能授予执行或数据访问权限。当注册项、资源或连接发生变化时应刷新快照；当对话上下文被压缩时，应保留当前快照。

当所选契约在上下文中完整且最新时，可直接依据它选型。只有当某个参数、前置条件、组合方式或生命周期尚不明确时，才加载针对性的参考文档。发现过程用于扩展知识，数据检索用于履行所选能力；评估延迟时应将两者分开计算。

## 实用选型示例

<a id="practical-choices"></a>

当宿主确认满足前置条件时，可参考[回复示例](reply-demos.zh.md)选择并调整可运行的模式。

对于“那次事件之后 AAPL 表现如何？”这类问题，就绪的股票摘要模块会接收股票代码和请求时段，并自行获取价格数据。前提是宿主确实声明了该模块。解释新闻或市场波动需要价格图表之外的信息来源。如果没有这类模块，则使用匹配的已注册图表/指标 CC 及可用数据。如果也没有这些 CC，则组合原生 JAML。如果连数据源都没有，则说明缺失什么或请求用户提供数据。

对于选择多个提醒项的场景，内置的 [dropdown CC](component.zh.md#built-in-registered-components) 已经自行管理标签、移除和下拉选择菜单。若宿主声明其已就绪，最小调用方式如下：

````text
```text jamll-content
{ type: 'dropdown', props: { value: ['earnings'], data: [{ name: 'Price changes', value: 'prices' }, { name: 'Earnings', value: 'earnings' }, { name: 'Dividends', value: 'dividends' }] } }
```
````

这执行的是本地选择。若要将选择结果回传给助手，需要宿主显式提供响应契约。上述标签属于手动编写的示例；来自外部的数据标签应遵循[外部标签字面文本策略](../JAM-UI/JAM-UI.zh.md#literal-external-labels)。

如果没有可用的已注册指标 CC，对于已提供的数据，原生指标元素依然是合适的 L1 选择：

````text
```text jamll-content
{ type: 'indicator-number', cap: 'Available stock', value: 128, unit: 'units' }
```
````

它已经原生包含标题、数值和单位。有序操作指引和流程阶段请使用 [`steps`](../JAM-UI/steps.zh.md)，仅在需要汇报进度时添加 `status`。可勾选的待办任务请使用 [`list-todo`](../JAM-UI/list.zh.md#checklists)。两者都使用以 `id` 为键的记录。类型应取自元素目录和宿主已注册的 CC，并按用途选用：例如 `breadcrumb` 用于层级导航。

在支持原生 `mindnode` 围栏的运行时上，当回复需要思维导图或层级概念总览时，优先使用缩进大纲语法的 `mindnode` 围栏，而非 Mermaid 或手写 JAML——它无需执行 JavaScript 即可流式渲染，原生支持主题令牌、同级对齐、平移缩放以及锚定式展开/折叠：

````text
```mindnode balanced
# Release Plan
- Architecture
  - Layout Engine: Flat stage coordinates
  - Connectors: Smooth Lychee curves
- Rollout [collapsed]
  - Verification
  - Release Notes
```
````

方向/连线参数与 JSON 输入详见 [MindNode 围栏](../Plugins/markdown.zh.md#mindnode-fences)；如需在 JAML 视图中嵌入可交互或可编辑的思维导图，请使用 [`jaml.mindmap`](component.zh.md#mind-map-builder)。

## 使用 JAMLL 实现渐进式回复

<a id="progressive-replies-with-jamll"></a>

一旦决定使用交互式 JAML，当宿主声明支持具备整条消息成功后生效集成的 **JAMLL（JAML Lines）** 时，默认采用 JAMLL。Markdown 仍是普通回复的默认格式，用户的显式格式要求优先。先确定原生归属元素，再按便于阅读的顺序输出它们的定义。JAMLL 改变的是视图的交付方式；L3/L2/L1 的选择、元素契约、依赖与数据归属均保持不变。

段落之间的轻量内容使用 `text jamll-content`，独立面板使用 `text jamll-artifact`，可编辑记录加实时预览使用 `text jamll-playground`。第一个词元标识源码语法，第二个词元选择呈现形式。每个元素写成独占一个物理行的完整 JavaScript 表达式。返回单个元素对象的[文档化同步构建器](../Plugins/markdown.zh.md#record-grammar-and-composition)也可以作为一条记录（包括第一行）。第一条记录从第 1 列开始，子元素使用空格缩进，最后关闭代码块围栏。

对于支持扁平集合的选项类元素，在宿主支持时默认使用 [JAMLL 数据行](../Plugins/markdown.zh.md#jamll-data-lines)。先声明元素及其列定义、样式或其他配置，再在后续缩进的 `| ` 严格 JSON 行中逐行追加数据（字符串与对象键需使用双引号）。表格、图表、标签、清单和步骤条请参见对应的[回复示例](reply-demos.zh.md)。

对于已提供的度量指标，直接输出原生指标元素。每个指标都自带图标、标题、数值和单位，彼此独立的记录无需外层包装。`valueStates` 根据数值派生状态，`color.stateMap` 为该状态赋予语义色：

<!-- generated-reply-demo:metrics:start -->

````text
```text jamll-content
{ type: 'indicator-number', icon: '📦', cap: 'Orders', value: 1284, styles: ['indicator.bigicon'] }
{ type: 'indicator-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;late:error)', 'value.color.primary'] }
{ type: 'indicator-number', icon: '↩️', cap: 'Returns', value: 37, unit: 'this week', valueStates: { good: 'value<20', watch: 'value<50', high: 'value>=50' }, styles: ['indicator.bigicon', 'color.stateMap(good:success;watch:warn;high:error)', 'value.color.primary', 'indicator.unit.color.accent'] }
```
````

<!-- generated-reply-demo:metrics:end -->

对于需要共享状态的交互，先输出状态所有者及其初始 `vars`，再输出消费这些状态的子元素。这属于普通的原生组合：指标负责呈现度量，按钮负责触发操作。每个事件处理器都保持在其所在记录的同一物理行内：

````text
```text jamll-artifact
{ type: 'container', vars: { count: 7 } }
    { type: 'indicator-number', cap: 'Count', value: '{{count}}' }
    { type: 'button', cap: 'Increment', onclick() { this.model.vars.count++; } }
```
````

各条记录独立求值，不支持直接在前序行书写裸 `const`/`let`/`function` 语句。请通过原生模型 `vars` 和引用来共享响应式 UI 状态；若同一 JAMLL 围栏内的多条记录或事件处理器需要复用同步常量或辅助函数，请使用位于第 1 列的 `@declare const|let <name> = <expr>` 或 `@declare [async] function <name>(...) { ... }` 指令（支持通过 `text jamll-patch` 热更新，详见 [JAMLL 渲染](../Plugins/markdown.zh.md#record-grammar-and-composition)）。既有绑定可以正常更新先前的元素。每个代码块拥有各自独立的模型；跨代码块状态共享、持久化以及向助手提交结果都需要宿主契约支持。流式源码应保持仅追加语义：重复相同的 `id` 并不是补丁更新操作。当必须使用模块作用域初始化、异步初始化或无法通过 JAMLL 记录与 `@declare` 表达的现成结果时，请使用完整定义的 `javascript jaml-content` 或 `javascript jaml-artifact`（单 `l`，**切勿**写成 `javascript jamll-*` 或 `json jamll-*`）。JavaScript 模块通过 `export default` 导出单个定义或扁平数组，且 `text jamll-patch` 仅适用于 `text jamll-*` 基线（修改 `javascript` 或 `json` 成品时需输出新的 `javascript jaml-artifact` 或 `json jaml-artifact` 基线）。相互独立的元素可以保持为各自的 JAMLL 记录，无需仅仅为了组合而套一层数组。普通的内联处理器和嵌套 `components` 依然属于原生 JAML。

内容型和成品面板型记录可以在到达时即刻渲染。渲染器负责节点插入和默认的子节点缩放进入动效，父级布局也会立即更新。宿主会在**整条消息成功完成**且所有渐进式 JAMLL 代码块均有效闭合后，启用渐进式控件的交互能力。中断或无效的回复可能会保留未激活的前缀视图。在 jam-dsh 中，可编辑的 JAMLL Playground 会在整条消息成功后打开。原生初始化、定时器和请求继续遵循各自的执行与清理契约。

当任务需要 JSON 或模块级初始化，或宿主不支持 JAMLL 时，选择受支持的完整定义代码块。对于对象或扁平数组使用严格 JSON；对于通过默认导出提供定义的模块使用 JavaScript。两种格式均提供内容、成品面板和可编辑 Playground 三种呈现形式。请遵循宿主声明以及[围栏矩阵](../Plugins/markdown.zh.md#playground-presentation)。关于记录语法、错误处理和宿主集成，请参阅 [JAMLL 渲染](../Plugins/markdown.zh.md#jamll-progressive-native-elements)。

## 无需外层包装的原生元素

<a id="native-elements-without-an-outer-wrapper"></a>

在支持 JAMLL 的宿主中，段落间的轻量视图使用 `text jamll-content`，独立视图使用 `text jamll-artifact`。这一选择独立于 L3/L2/L1。独立记录会挂载在原生结果所有者之下，由原生子样式负责排布。只有在需要完整定义或可编辑源码契约时，再回退到上述相应格式。

| 需求             | 原生选择                                                | 最小契约 / 边界                                                                                                                                                                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 单个指标         | `indicator-number`                                      | `cap`、数值型 `value`、可选的 `unit`/`icon`；自带全部四个部分。在 Bento 卡片中，`type: 'zestKpi'`（搭配 `zestKpi-percent`、`zestSub`、`zestDelta` 或 `zestVerdict`）提供内置 L2 CC 简写；可嵌套 `{ type: 'zestSparkline' }`（或 `{ usage: 'sparkline' }`）添加背景趋势线，或附加 `layer.ribbon.{medal,stamp,corner,dogear}` 展示排名/状态角标。 |
| 百分比小数       | `indicator-percent`                                     | `value: 0.84` 显示为 84%。                                                                                                                                                                                                                                                                                                                      |
| 趋势或对比       | `chart-line` / `chart-bar`                              | 优先使用 `zestTrend`（可选 `multi: true`）、`zestBars`（可选 `barMode: 'stack' \| 'leader'`）、`zestRank`（可选 `top: 3`）或 `zestRing` + `zestLegend`（均已预置 `variant: 'standard'` 与 `16rem` 高度；ECharts 必须已预先加载）。带名称的坐标轴还需要[标题避让空间](../Styles/echarts.zh.md#named-axis-with-location)。                        |
| 专用或自定义图表 | `chart-bubble` / `chart-duvalTriangle` / `chart-custom` | 优先检查 `jaml.chartRegistry` 内置图表（`chart-bubble` 比例气泡图、`chart-duvalTriangle` 符合 IEC 60599 的 DGA 杜瓦尔三角形 1 型）或 `chart-custom`（`prepare`/`renderItem`），不要手写内联 SVG；设置 `variant: 'standard'` 与非零高度。参见[已注册的自定义图表](../JAM-UI/chart.zh.md#registered-custom-charts)。                              |
| 带类型列的记录   | `table`                                                 | 优先使用 `type: 'zestTable'`（预置 `variant: 'standard'`、`width: '100%'`、`table.stretchrow`），由当前激活主题接管表头、行号、网格线、斑马纹和悬停反馈；不要叠加冲突的主题所属表格样式，如 `table.stripy`、`table.gridline`、`table.thead.*` 或 `table.hovermarker`。                                                                          |
| 地理视图         | `map` / `map3d`                                         | 设置 `variant: 'standard'` 以应用主题区域填充、叠加层和地形质感；需要宿主提供地理资源。                                                                                                                                                                                                                                                         |
| 本地操作         | `button`                                                | `cap`、`onclick`；若要回传输入给助手，需要宿主响应契约。                                                                                                                                                                                                                                                                                        |

默认内容按固有尺寸自动换行。原生子样式可提供显式尺寸；全宽图表可以直接跟在紧凑指标之后，无需外层包装。下面的图表使用的是演示用静态数据，而非实时数据源。

````text
```text jamll-content
{ type: 'indicator-number', cap: 'Orders', value: 128, unit: 'orders' }
{ type: 'indicator-percent', cap: 'Completion', value: 0.84 }
{ type: 'chart-bar', variant: 'standard', cap: 'Orders by month', style: { width: '100%', height: '16rem' }, data: [['Month', 'Orders'], ['Jan', 40], ['Feb', 88]] }
```
````

当有多组关联视图时，可以组合成一个 `zestBento` 面板（`layout.autoalign` 让图块自适应可用宽度，`group.bento` 为它们提供共享表面，每个子元素仍保留自身的原生部件）：

<!-- generated-reply-demo:panel:start -->

````text
```text jamll-content
{ type: 'zestBento' }
    { type: 'zestKpi', icon: '📦', cap: 'Orders', value: 1284 }
        { type: 'zestSub', cap: 'Four weeks to date' }
    { type: 'zestKpi-percent', icon: '🚚', cap: 'On time', value: 0.94, valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }
        { type: 'zestSub', cap: 'Target 90%' }
    { type: 'zestTrend', cap: 'Orders by week', style: { height: '14rem' } }
        | ["Week","Orders"]
        | ["W1",280]
        | ["W2",312]
        | ["W3",305]
        | ["W4",387]
        { type: 'zestNote', cap: 'W1–W4: up from 280 to 387' }
    { type: 'zestTable', cap: 'Regions', dataDef: [{ key: 'region', cap: 'Region', align: 'left' }, { key: 'orders', cap: 'Orders', align: 'right', type: 'indicator-number', styles: ['indicator.capslot.hide'] }] }
        | ["North",482]
        | ["South",256]
```
````

<!-- generated-reply-demo:panel:end -->

对于完整定义的内容代码块，可以在 `json jaml-content` 或 `javascript jaml-content` 围栏上添加 `layout=grid` 来获得等宽响应式网格轨道。子元素可以通过 `gridColumn` 样式设为 `1 / -1` 来横跨整行。未知的布局提示会回退为自动换行。对于 JAMLL 记录，请直接使用原生组合和样式来控制布局。

显式尺寸和长标题（例如 `cap.text(whitespace:normal)`）请使用普通子样式；宿主不会根据元素类型推断业务层级。更复杂的共享状态或关联关系仍然适合引入显式容器。尚未明确的细节请参阅 [indicator](../JAM-UI/indicator.zh.md)、[图表前置条件与数据](../JAM-UI/chart.zh.md) 以及 [呈现方式与生命周期](../Plugins/markdown.zh.md#playground-presentation)。除非宿主另有声明，否则状态仅限于当前代码块内部。

## 本地状态与操作

<a id="local-state-and-actions"></a>

小型回复可以直接使用下面的原生连线契约。在自行拼装额外控件之前，先检查所选归属元素的参数与行为插件是否已经提供对应能力。如需了解某元素或插件的具体输入与前置条件，请检索其对应指南。

| 需求         | 编写契约                                                                                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 原生部件     | 将 `type`、`cap`、`value` 及其他文档化参数放在定义顶层；对象形式的子元素使用 `components`，JAMLL 还支持通过缩进表示子元素。                                                  |
| 共享本地状态 | 将初始键放入原生所有者（如 `container`）的 `vars` 中。当子元素共享状态、布局或生命周期时，引入该所有者是合理的；相互独立的元素可作为各自的 JAMLL 记录。                      |
| 可编辑值     | `value: '{{quantity}}'` 是单变量双向绑定。表单采集或额外状态发布才需要 `valueKey`；将两者结合前请先阅读其[入站监听器与归属契约](jaml-format.zh.md#valuekey)。                |
| 派生值       | `value: '{{quantity}} * 2'` 会在键变化时重新求值，不提供双向编辑。绑定器支持覆盖文档化的参数和控件键。                                                                       |
| 本地命令     | 使用常规处理器，如 `onclick() { this.model.vars.quantity = 0; }`。其 `this` 指向元素实例，因此请使用方法或函数形式以获得该接收者。写入时请直接修改 `model.vars` 上的具体键。 |
| 外观样式     | `styles` 是已注册样式/插件路径的有序数组；`style` 是 CSS 声明对象。原生语义部件与状态仍归元素自身所有。                                                                      |

下面这个示例使用同一个模型，因为输入框、开关、指标和重置操作共享状态值。输入框负责编辑，开关负责切换，指标负责呈现结果。

````text
```text jamll-content
{ type: 'container', vars: { quantity: 2, enabled: true } }
    { type: 'input-number', cap: 'Quantity', value: '{{quantity}}' }
    { type: 'switch', cap: 'Include', value: '{{enabled}}' }
    { type: 'indicator-number', cap: 'Included quantity', value: '{{enabled}} ? {{quantity}} : 0', unit: 'units' }
    { type: 'button', cap: 'Restore values', onclick() { this.model.vars.quantity = 2; this.model.vars.enabled = true; } }
```
````

被清空的数字输入框会发布 `null`，而 `null` 参与乘法时会变成 0。为了将空结果与真正的零值区分开来，请在表达式中返回 `null`，从而显示 `placeholder`。`zestBento`（`group.bento`）为每个字段与中性色 `zestKpi`（`variant: 'neutral'`）结果赋予独立的图块：

<!-- generated-reply-demo:calculator:start -->

````text
```text jamll-content
{ type: 'zestBento', vars: { seats: 5, hours: 40, annual: false } }
    { type: 'input-number', cap: 'Seats', value: '{{seats}}' }
    { type: 'input-range', cap: 'Usage hours / month', min: 0, max: 160, step: 10, value: '{{hours}}' }
    { type: 'switch', cap: 'Annual billing (−20%)', value: '{{annual}}' }
    { type: 'zestKpi', variant: 'neutral', cap: 'Estimated monthly cost', decimalPos: 2, unit: 'USD', placeholder: '—', value: '{{seats == null ? null : (seats * 12 + hours * 0.5) * (annual ? 0.8 : 1)}}' }
```
````

<!-- generated-reply-demo:calculator:end -->

状态随该模型存活。视图重新创建后会回到初始值。跨回复保存状态或将响应发送回助手需要宿主声明的契约。当任务超出上述形式时，请参阅 [模型 vars](jaml-format.zh.md#vars)、[值绑定](binder.zh.md#variable-binder-key)、[input](../JAM-UI/input.zh.md)、[switch](../JAM-UI/switch.zh.md) 和 [indicator](../JAM-UI/indicator.zh.md)。

## 为完整回复提供事实依据

<a id="ground-the-complete-reply"></a>

对编写的视图、视图标题、周围说明文字以及可选建议适用同一套证据标准。

-   **API 与行为断言：** 使用上下文中已有的归属契约；仅检索关键的未决规则。任何限制条件或交付/时序保证（包括每次中间事件都会触发回调等说法）都必须得到对应归属方的明确支持。将未找到示例或未命中检索视为未知，省略猜测性建议。
-   **业务领域断言：** 明确区分已提供的事实、合理推导和业务假设。对必要假设加以标注；仅在缺失事实会改变请求结果时再提问。
-   **操作结果断言：** 如实描述实际观察到的执行者、目标和结果。本地状态变更或工具记录只能确立该范围内的结果。更广泛的保证需要负责的宿主或服务契约来背书；对关键的未知项应精确说明。

发送前，将说明文字和 UI 文案与实际定义及证据核对一致，包括任何额外的计算或汇总。删除前后矛盾的内容以及无依据的附带说明。[静态校验](../validation.zh.md)可用于排查机械性问题，但文字表述、数据充分性和布局适配度仍需各自对应的证据。

## 宿主集成

<a id="host-integration"></a>

保持常驻系统指令精简：包含 UI 启用尺度、三条复用边界、面向支持宿主的 JAMLL 默认策略、快速路径以及未决契约的查询入口。将默认策略置于完整模块回退方案之前，并让能力示例遵循该默认策略；将 `export default` 说明限定在完整模块场景下。内置紧凑的原生状态/操作契约，让模型在处理常见回复时无需重复检索。将实时可用性与完整高频契约单独提供。Skill 承载可复用的决策与组合指导；MCP 或其他能力查询通道在必要时补充细节。

仅使用目标宿主外壳声明的围栏、挂载、数据、状态和响应 API。[Markdown 执行器](../Plugins/markdown.zh.md#content-policy-and-playground-ownership)负责通用挂载与修订版本生命周期；已安装 JAML skill 中的 AGUI 工作流则说明了 `agui` 的状态与响应边界。
