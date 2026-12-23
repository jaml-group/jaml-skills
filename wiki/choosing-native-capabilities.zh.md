# 选择原生能力

[English](choosing-native-capabilities.md)

当意图尚不明确时，先选择下方的相关主题，比较候选项及不适用条件，再去查阅精确契约；已知能力可直接跳转到对应契约。仅在选型仍有待决定时加载本指南；已确定设计或已知的能力无需再次选型。将结果记录为 `need → owner → parts → gap`。本指南提供选型上下文，链接指向的各家族指南与精选归属页提供当前契约。

阅读下方对应章节后，继续跟随其归属指南。如需直接定位已知能力，可使用[样式索引](Styles/index.zh.md)与[插件索引](Plugins/index.zh.md)。

## 选择与悬停

<a id="selection-and-hover"></a>

| 需求                           | 优先从这里开始                                                                   | 延伸阅读                                                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 单个布尔开/关设置              | 原生 `switch`，需要复选框外观时用 `switch-checkbox`                              | [布尔值与子类型](JAM-UI/switch.zh.md)                                                                                     |
| 状态保留的标签页/面板工作区    | `jaml.tabs`                                                                      | [标签移除与保留面板](JAML/tabs.zh.md)                                                                                     |
| 可视化单选/多选值              | 原生 `radio`、`buttongroup-radio` 或合适的复选框子类型                           | [选项归属](JAM-UI/options.zh.md)、[按钮组](JAM-UI/button-group.zh.md)                                                     |
| 画布/图谱或元素集合的框选/点选 | `style interact.selectable` + `AbstractElement.selected`（`.jam-selected`）      | [选择插件与选项](Plugins/selectable.zh.md)、[interact.selectable](Styles/interact.zh.md#entry-interact-selectable)        |
| 备选的选中态视觉处理           | `style check.frame`、`check.shade`、`check.underscore`、`check.pipe`             | [选中样式与示例](Styles/check.zh.md)                                                                                      |
| 悬停项的临时高亮               | `style hover.frame`、`hover.shade`、`hover.crosshair`                            | [悬停样式与共享定位器注意事项](Styles/hover.zh.md)                                                                        |
| 原生表格行的临时高亮           | `style table.hoverhighlight` 或 `table.hovermarker`                              | [行高亮](Styles/table-style.zh.md#entry-table-hoverhighlight)、[行标记](Styles/table-style.zh.md#entry-table-hovermarker) |
| 固定环绕单个宿主的边角括号     | `style layer.crosshair`                                                          | [宿主装饰](Styles/layers/crosshair.zh.md)                                                                                 |
| 装饰性指针跟随动效             | `style layer.follower.spotlight`、`layer.follower.edge`、`layer.follower.shadow` | [跟随层示例](Styles/layers/follower.zh.md)及其激活前提条件                                                                |

将选择状态保留在原生选项归属方中。普通的 `buttongroup-radio` 拥有选中值与选中状态，并已自带选中态的视觉呈现；仅在需要不同的选中态视觉处理时再使用 `check.*` 样式。需要选择功能时请显式选用 `buttongroup-radio`，因为普通 `buttongroup` 没有选择模式。若需完整的标签页交互，请使用[原生标签页](JAML/tabs.zh.md)，它负责键盘导航、标签/面板语义以及保留状态的切换。

```javascript jaml-playground
export default {
    type: 'buttongroup-radio',
    cap: 'View',
    defaultValue: 'overview',
    data: [
        { name: 'Overview', value: 'overview' },
        { name: 'Details', value: 'details' }
    ]
};
```

如果只需要由值驱动的视图切换、而不需要标签/面板的生命周期归属，可使用 `buttongroup-radio`；`check.underscore` 只是可选的视觉处理。当目标面板本身必须保持存活状态时，使用 `jaml.tabs`。优先发布选中值，让内容通过[状态绑定与显隐控制](JAML/state-and-data.zh.md#selection-and-content)进行消费；直接的事件驱动控制依然受支持。对于多选场景，请保留复选框归属方自身的反馈：生成的 check 契约描述的是单个定位器，而非为每个选中项各生成一个标记。

按集合模型选择归属方：

-   对二维画布、图谱、时间轴及需要点选/框选、成组拖动或成组缩放（`resize?: boolean | SelectionResizeOption`）的元素区域（约 100–300 个可见 DOM 节点），使用 `interact.selectable` + `selected`（`.jam-selected`、`selectedchange`、`selectionchange`；平移优先画布可设 `marquee: 'shift' | 'meta' | false`，并通过 `--jam-selected-*` 定制选中环）。
-   对分段单选筛选条与视图切换，使用 `buttongroup-ghostradio` / `buttongroup-radio` + `check.accent`。
-   对虚拟化或超大规模（千行以上）集合，使用 `tree-radio` 或 `table`，让数据模型持有行选中状态。
-   对相互独立的布尔开/关，使用 `switch` / `switch-button`。

## 装饰性活动状态与实际进度

<a id="decorative-activity-and-actual-progress"></a>

若需在运行状态文本上呈现移动高光，请选择 [`text.shimmer`](Styles/common/text.zh.md#shimmer)，设置 `shimmer:true` 并搭配具对比度的基础色（如 `color:faint`）。启用与移除由应用的活动状态负责，而可度量的进度属于进度元素。该效果沿单向扫过，在减弱动态效果（reduced motion）下回退为普通文本。请将其用于按内容自适应宽度的文本元素：百分比光带宽度和扫动距离跟随元素背景盒，因此占满整行的短文本只会落入扫光过程的一小段。避免将其用于自带背景/动画的表面或 Shadow Root 内部的文本。

如需装饰性的圆环、弧线、轨道、重复物体或粒子效果，请查阅 `style layer.spinner.background`、`.frets`、`.comet`、`.orbit`、`.object` 或 `.particles`。[加载装饰（Spinner）样式](Styles/layers/spinner.zh.md)说明了各变体的行为、尺寸控制、动画前提条件与组合示例。

选择视觉方案前，先区分需求属于纯装饰、未知时长的活动状态，还是可度量的进度。只要契约中包含进度值，就使用[进度元素](JAM-UI/progress.zh.md)。若要展示序列中每个阶段的状态，请使用 [`steps`](JAM-UI/steps.zh.md#progress)。应由应用状态控制繁忙装饰是否存在，提供有意义的状态文案，并由应用管理待定状态的交互。独立 spinner 旋转需要显式开启 `spin`；复合的 roulette、radar 和 reddit 预设在省略该参数时默认旋转。设置 `spin:false` 可停止其旋转，而独立的动画效果保留各自的控制项。

## 移动、调整尺寸、重排或传输数据

<a id="move-resize-reorder-or-transfer-data"></a>

| 操作               | 能力                                                      | 组合归属方                                   |
| ------------------ | --------------------------------------------------------- | -------------------------------------------- |
| 重新定位宿主       | `style interact.movable`                                  | 宿主几何尺寸、边界约束与持久化               |
| 调整宿主尺寸       | `style interact.resizable`                                | 尺寸约束与应用状态                           |
| 重排同级子元素     | `style interact.sortable`                                 | 容器内各项及更新数据顺序的 `change` 处理函数 |
| 传输浏览器拖拽数据 | `plugin interact.draggable` + `plugin interact.droppable` | 载荷生产方、接收策略与接收处理函数           |

示例请参阅[交互样式](Styles/interact.zh.md)与[拖拽插件](Plugins/interact-plugins.zh.md)。每个拖拽手柄只应有一个手势归属方，并注意查阅交互指南中关于 movable/resizable 事件转发的注意事项。原生数据传输与自由定位是彼此独立的操作，持久化顺序需要同步更新模型。若产品有要求，还应保留可访问的替代操作方式。

如需拖放过滤，请查阅[拖拽指南](Plugins/interact-plugins.zh.md)中的 `interact.droppable`：其 `accept` 输入是浏览器事件，而 `dataHandler` 接收的是解码后的数据。载荷校验以及后端鉴权/持久化仍归各自归属方所有。已知的服务端需求在结构上不适合视觉插件，应归属后端处理。

## 折叠区域或展开侧边面板

<a id="fold-regions-or-reveal-a-side-panel"></a>

| 需求                                             | 原生归属方                                         | 待查阅契约                                                                                                                                |
| ------------------------------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 多个可独立折叠/调整尺寸的网格区域                | 父级 `layout.accordion` + 子级 `interact.foldable` | [显式模板父容器](Styles/common/layout.zh.md#entry-layout-accordion)、[区域 API 与生命周期](Styles/interact.zh.md#entry-interact-foldable) |
| 单个面板向相邻同级扩展                           | `interact.expandable`                              | [配对交互与手风琴适配器](Styles/interact.zh.md#entry-interact-expandable)                                                                 |
| 单个保留状态的侧边面板，按宿主宽度停靠或浮层显示 | `jaml.drawer`                                      | [抽屉模式、尺寸与生命周期](JAML/drawer-and-previewer.zh.md#retained-drawers)                                                              |

先选定布局归属方。Accordion 要求父容器定义显式的网格模板，且每个区域对应一条受管轨道（包括合法的 subgrid 路径）；它会保留各自的展开偏好，并暴露 `element.foldable.fold()`、`unfold()` 与 `toggle()` 供外部控件调用。使用普通的 `fr` 剩余轨道来承载需要吸收释放空间的内容区域。最小/最大尺寸、阈值与状态归 foldable 所有。在 accordion 内部，expandable 仅适配相邻 foldable 的操作：其遗留的 `default`、`saveState` 与 `resizeThreshold` 并不控制该轨道。

如需常驻的可交互导航条，应将其放在已折叠导航宿主之外的独立轨道或同级节点中。非零 `foldSize` 虽会保留一条可见窄条，但整个已折叠宿主仍处于 inert 状态并对无障碍树隐藏；若将重新打开按钮放在其内部，该按钮将无法操作。[accordion 示例](Styles/common/layout.zh.md#entry-layout-accordion)在导航区和检查器各自独立折叠的同时，保持了两个外部按钮始终可用。

Drawer 服务于单个相对于宿主的保留面板并选择停靠/浮层模式，其常规浮层是非阻塞的；Accordion 则负责多个独立的网格折叠区域。原生网格间距、最小值与硬最大值仍是作者声明的布局约束；这两种方案均不隐含超出其声明契约之外的存储持久化或断点策略。

## 容器布局与子元素定位

<a id="container-layout-and-child-placement"></a>

| 决策场景                                    | 查阅这些样式                        |
| ------------------------------------------- | ----------------------------------- |
| 内容驱动页面或有界应用外壳                  | `layout.page`、`layout.application` |
| 可切换贴边/留白的分栏外壳（应用外壳之外）   | `layout.gutter`                     |
| 响应式卡片、指标、便当（bento）面板或表单行 | `layout.autoalign`                  |
| 显式行列定义                                | `layout.grid`                       |
| 按数量或尺寸驱动的重复轨道                  | `layout.autogrid`                   |
| 行/列流式排布与对齐                         | `layout.flex`                       |
| 子元素的网格起始线与跨度                    | `layout.gridpos`、`layout.gridsize` |
| 既有按钮组的溢出回退                        | `layout.navigator`                  |
| 局部裁剪/滚动策略                           | `layout.overflow`                   |

组合这些层之前，请先阅读[布局契约与示例](Styles/common/layout.zh.md)。将容器几何定义放在容器上，将网格定位放在子元素上。对于响应式指标、卡片、bento 面板或表单行，优先使用 `layout.autoalign`，使子元素按自然宽度换行并在每行内整齐拉伸。如需按尺寸驱动的 CSS 网格轨道，使用 `layout.autogrid`：传入 `minWidth`（条目较少时如需铺满整行可搭配 `repeat:auto-fit`）以获得弹性 `minmax()` 轨道，因为 `width` 会锁定固定列宽而不会增长到 `1fr`，而数字型 `repeat` 会固定列数。若需显式定位，将网格父容器与 `gridpos`/`gridsize` 子元素配合使用。

将外壳区域及其滚动归属保留在[布局拥有的样式角色](Theme/stylize.zh.md#layout-owned-stylize-profiles)中。`jaml.application` 已通过 `gutter` 选项原生负责贴边/留白外壳切换（默认为 `'auto'`，`true`/`false` 可锁定模式）；仅当位于 `jaml.application` 之外的 flex 或 grid 分栏容器也需要跟随主题外壳间距时，才单独使用 `layout.gutter`（默认 `'on'`，也支持 `'auto'` / `'off'`）。对于无外框的 `main` 面板，如需在留白模式下以带边框卡片呈现而非作为嵌套瓷贴的透明包裹层，可指定 `stylize: 'main-surface'`（参见[可切换的外壳留白布局](JAML/component.zh.md#switchable-shell-gutter-layout)与[可切换的贴边与留白外壳](Theme/stylesheets.zh.md#switchable-flush-and-guttered-shells)）。navigator 辅助样式要求已存在按钮组并负责其溢出处理；`buttongroup.tilted` 则是外观样式。如果经核实的归属方无法满足所需交互，请保留该能力缺口并选择合适的[扩展机制](JAML/component.zh.md)。

如需根据单元格值高亮整行表格，请结合表格的 `descStyles` 与 `rowHolder` 上的类名，在 `ontdbuild` 中初始化，并由单元格的 `onvaluechange` 更新。请阅读[该配方及钩子限制](JAM-UI/table.zh.md#whole-row-styling-from-a-cell-value)：赋予相等值不会提供通用的行状态事件，且可编辑单元格需要显式的回写归属方。

## 输入、操作与指标展示

<a id="inputs-actions-and-metric-presentation"></a>

| 意图           | 候选项                                                                               | 需要保留的决策                                                                   |
| -------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 触发操作       | 原生 button；`style button.pill`、`button.round`、`button.blended`                   | 按钮样式仅提供视觉呈现，处理函数拥有操作本身。类型专用的变体应使用原生按钮类型。 |
| 清空或重置输入 | `style interact.clearable`、`interact.resettable`                                    | 依赖宿主的清空/重置契约；该样式不定义草稿状态或默认值。                          |
| 自适应多行文本 | `style input.autoRows`                                                               | 需要 textarea 代理控件。代码编辑器应使用现有的代码输入集成。                     |
| 展示指标层级   | `style value.major`、`value.main`、`value.sub`、`value.minor`；`cap.main`、`cap.sub` | 排版使用主题令牌；数值格式化与更新仍归原生元素/模型所有。                        |
| 数值补间动画   | `style indicator.tweening`、`indicator.tweening.dial`                                | 用于高频变动值前，请先阅读格式化器、更新与清理注意事项。                         |
| 展示时间       | `style indicator.clock`、`indicator.datetime`                                        | 需提供正确的值/类型与更新源；时钟显示样式不会自行创建定时器。                    |
| 展示图标       | `style icon.solid`、`icon.regular`、`icon.emoji`、`icon.arrow`、`icon.bar`           | 检查插槽形态、字体资源，以及状态/值变化是否真的会驱动所选变体。                  |

如需带应用自定义行内/原子令牌及自动补全的 Markdown 草稿编辑，请选择 [`input-compose`](JAM-UI/input.zh.md#markdown-editing-and-keyboard-commands)。它存储纯文本源码，提供 Tab/列表缩进与粗体/斜体命令，并支持配置换行/提交行为。部署时需配套相应的编辑器资源；纯令牌组合场景可使用 `compose.markdown: false`。若要展示渲染后的文档而非富文本编辑，请选择 Markdown 插件。

如需透明文本输入区，可将原生 `input-textarea` 与更新后的 [`input.ghost` 样式](JAM-UI/input.zh.md#ghost-textarea-and-shared-composer-focus)配合使用。将共享几何尺寸与焦点留在外层包装上，多行增长交由原生输入控件负责。

如需展示记录下来的 unified-diff 文本，在确认配套的开发运行时/编辑器前提条件后，选用原生 `input-code` 并设置 `lang: 'diff'` 与 `readOnly: true`。将外部文本保存在运行时模型数据中，并在宿主保留原始字节，因为编辑器会规范化换行符。详见[只读 diff 组合](JAM-UI/input.zh.md#read-only-unified-diff)。二进制或超大结果需要字面状态提示，而 diff 计算与补丁授权属于宿主职责。

如需真正的交互式终端，请使用围绕现有 xterm 引擎单独加载的[可选终端表面](Plugins/terminal-surface.zh.md)并搭配原生 JAML 控件。代码输入框并不是终端仿真器。显式连接/输入权限、进程保持、传输确认与关闭均归应用所有；仅挂载终端视图并不会连接任何进程。

相关组合请阅读[输入控件](JAM-UI/input.zh.md)、[指标样式](Styles/indicator-style.zh.md)、[图标样式](Styles/common/icon.zh.md)与[交互样式](Styles/interact.zh.md)。注意区分元素自身的插槽与分发这些插槽的包装层：标题文本、标题插槽与内部输入代理属于不同的样式目标。在采用任何样式前，请先阅读所选指南的行为说明与注意事项（包括遗留标记）。

侧边栏行布局请参阅[原生 bar 图标、字体资源与标题对齐](JAM-UI/button.zh.md#sidebar-icons-and-left-aligned-captions)。

## 浮层、通知与观察器

<a id="popups-notifications-and-observers"></a>

关于尺寸观察与布局发布的区别，请阅读[尺寸变更契约](JAM-UI/JAM-UI.zh.md#resize-observation-and-layout-notification)。自定义布局归属方除配合 `passiveresize` 观察外，还应向受影响的消费方发布 `resize`。

对于元素尺寸追踪，优先使用[共享 `passiveresize`](JAM-UI/JAM-UI.zh.md#shared-passive-resize)：在更新后的运行时中，JAML `on.passiveresize` 或成对的 `jam.bindEvent`/`jam.unbindEvent` 订阅可提供延迟的 content-box 通知，并在 `event.detail` 中附带原生测量结果。仅当需要原生触发时机、不同的观察盒模型或原生批处理时，才直接持有 `ResizeObserver`。替换已有观察器前，请先阅读所链接的运行时与清理前提条件。

| 需求                     | 能力                                                                                                                                                                            | 归属边界                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 委托式悬停说明           | `plugin popup.tip`、`popup.floatingTip`                                                                                                                                         | 标注目标/内容与浮层生命周期；检查目标匹配行为。                                                                                                   |
| 原生标题旁的帮助提示     | `plugin popup.helper`                                                                                                                                                           | 选择由标题激活或单独提供可聚焦的帮助标签。                                                                                                        |
| 报告操作结果             | 普通 [`nutmeg.*` / `jam.notify`](JAM-UI/notify.zh.md#choose-the-notification-content)                                                                                           | Nutmeg 拥有呈现与关闭；应用拥有结果语义、文案与稳定 ID。纯文本通知无需额外包裹容器/标签体。                                                       |
| 在操作控件旁确认         | [`jam.popup`](utils.zh.md#jampopuptarget-content-option-type) 配合 [Papaya](JAM-UI/popup.zh.md)                                                                                 | 选择锚定与激活/关闭策略；必要信息应保留在临时反馈之外。                                                                                           |
| 含恢复操作或指标的通知   | [`nutmeg.*` + `actions?: NotifyAction[]`](JAM-UI/notify.zh.md#native-action-buttons-and-pauseonfocus) 或[结构化通知内容](JAM-UI/notify.zh.md#structured-or-interactive-content) | 原生 `actions` 保留级别图标/标题并默认在聚焦时暂停倒计时（`pauseOnFocus`）；复杂布局再使用自定义 JAML。业务截止时间与防过期操作保护仍归应用所有。 |
| 下拉或右键动作菜单       | [`jam.openMenu()`](utils.zh.md#jamopenmenuanchor-items-options) + [`jaml.menu()`](JAML/component.zh.md#declarative-action-menus-jamlmenu)                                       | 提供 WAI-ARIA `role="menu"`、键盘导航、快捷键、子菜单、视口收缩、焦点恢复与退役时自动销毁 `Model`。                                               |
| 通知强调外观             | `style notify.bigicon`                                                                                                                                                          | 仅限视觉呈现；派发、生命周期与关闭归通知归属方所有。                                                                                              |
| 响应直接子元素变更       | `plugin observe.child`                                                                                                                                                          | 仅观察变更；不要重复承担组件构建归属权。                                                                                                          |
| 响应子元素可见性变化     | `plugin observe.intersection`                                                                                                                                                   | 可见性回调；自定义添加/移除钩子需自行管理观察状态。                                                                                               |
| 悬停项上的业务操作       | [`Plugins.shortcut({ selector, optionsGetter })`](Plugins/shortcut.zh.md#entry-shortcut)                                                                                        | 应用拥有操作逻辑与目标选择；插件拥有悬停浮层。必须为关键操作提供明确的键盘/触控路径。                                                             |
| 上下文网页搜索操作       | `plugin shortcut.search`                                                                                                                                                        | 悬停浮层操作，并非键盘快捷键注册；请查阅其搜索源与查询限制。                                                                                      |
| 组件级焦点隔离键盘快捷键 | [`interact.keyScope`](Styles/interact.zh.md#entry-interact-keyscope) + `bindKey`                                                                                                | 作用域容器负责焦点隔离与跨 Shadow DOM 的可编辑目标跳过；按钮/开关负责按键激活，无需 `window` 监听。                                               |

对于显示期间会动态增减的建议列表或选项，请先选用[带 `moreSteady` 的浮层边缘锚定](JAM-UI/popup.zh.md#dynamic-content-and-edge-anchoring)，而不是自行编写基于定时的定位修补。当前开发版的 flyout 配置已默认启用该能力；请阅读尺寸变更示例与定位要求。若组件本身已拥有 flyout，应直接配置该 flyout，而非再创建一个竞争浮层。

对于置顶（Pin）/归档（Archive）及类似命令：需要在悬停项上浮现操作时，选用[悬停快捷操作](Plugins/shortcut.zh.md#entry-shortcut)；需要显式触发入口时，优先选用 [`jam.openMenu()`](utils.zh.md#jamopenmenuanchor-items-options) + [`jaml.menu()`](JAML/component.zh.md#declarative-action-menus-jamlmenu)（或[下拉菜单中的原生操作按钮](utils.zh.md#contextual-action-buttons)）。记录的可用条件以及键盘/触控访问仍归应用所有。按具体呈现形态决定操作位置，仅在有明确需求时才添加第二个操作入口。

详见[浮层组合](Plugins/popup.zh.md)、[观察器](Plugins/observe.zh.md)、[通知内容与生命周期](JAM-UI/notify.zh.md#choose-the-notification-content)、[通知样式](Styles/notify-style.zh.md)与[快捷操作](Plugins/shortcut.zh.md)。优先使用原生浮层的生命周期，而非自行维护浮动 DOM。需要替换现有原生 `title` 时用 `popup.title`，需要显式提示内容时用 `popup.tip`；请查阅各自的目标匹配与恢复契约。务必保证必需的帮助信息可通过产品的键盘/焦点流触达。

## 确认与编辑对话框

<a id="confirmations-and-editing-dialogs"></a>

先确定[交互与呈现方式](JAML/purpose-and-composition.zh.md#choose-interaction-and-presentation)，再选择其归属方。常规局部编辑应留在行内或主体旁；模态打断必须有明确的任务理由。[重命名示例](JAML/purpose-and-composition.zh.md#rename-beside-the-conversation)完整演示了从保存、失败处理到焦点返回的决策链路。

| 用途                                          | 选用                                                                                                                                                 | 仍归应用负责的部分                                                                                    |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 在触发控件旁确认                              | [`jam.popupYesNo`](utils.zh.md#jampopupyesnotarget-prompt-onyes-onno-option)                                                                         | 操作逻辑及浮层周边所需的焦点/键盘流。                                                                 |
| 发起模态“是/否”询问                           | [`jam.modalYesNo`](utils.zh.md#jammodalyesnocontainer-prompt-onyes-onno-styles-option)                                                               | 操作逻辑、呈现宿主与焦点策略；辅助函数拥有关闭流程并确保决策只结算一次。                              |
| 自定义确认框定义                              | [`jaml.yesNoDialog`](utils.zh.md#jamlyesnodialogprompt-onyes-onno-styles-options)                                                                    | 通过浮层/模态归属方管理挂载、关闭与决策生命周期。                                                     |
| 带“保存/取消”编辑单值，且失败时保持对话框打开 | [`jaml.yesNoDialog`](utils.zh.md#jamlyesnodialogprompt-onyes-onno-styles-options) 配合原生 [`input`](JAM-UI/input.zh.md) 提示体与所选浮层/模态归属方 | 校验、待定/防重复提交门控、失败反馈、取消处理，以及当前实例成功后的关闭。构建器本身不负责挂载或关闭。 |
| 组合多步骤表单或编辑器                        | 在有意义的步骤/布局区域内组合原生字段/编辑器归属方；[`card`](JAM-UI/card.zh.md) 可负责标题与表面                                                     | 步骤状态、编辑器键盘行为、进度与生命周期。认定默认决策契约不适用前，先核查确认框构建器。              |
| 关闭卡片或其他可关闭视图                      | [`interact.closable`](Styles/interact.zh.md#entry-interact-closable)，搭配卡片原生的额外操作位                                                       | 默认关闭会移除可关闭宿主；如需状态变更或二次确认请提供回调，并保留卸载清理。                          |
| 提供可移动/可调整尺寸的卡片窗口               | [`card.modal`](Styles/card-style.zh.md)                                                                                                              | 窗口内容与业务操作；该样式不是“是/否”决策归属方。                                                     |

`jam.popupYesNo` 会在触发决策回调前请求关闭；`jam.modalYesNo` 会在回调前启动模态关闭。两者都不会等待异步保存完成。当校验失败或保存失败时宿主必须保持打开，请改用可编辑定义。请先比较[辅助函数入参与模型/生命周期归属](utils.zh.md#dialog-and-popup-ownership)，再明确[待定、重试、离开与后端并发处理](JAML/purpose-and-composition.zh.md#own-asynchronous-operations)；关闭对话框并不等同于取消请求。定义本身不提供模态行为，应复用消费端运行时的[模态焦点/背景归属方](utils.zh.md#modal-focus-and-background)，并核对旧版本产物的适配要求。可编辑配方及状态保留要求参见[操作归属](JAML/purpose-and-composition.zh.md#choose-the-whole-operation-before-its-parts)。

卡片本身已拥有标题与[额外操作插槽](JAM-UI/card.zh.md#slots)。结合原生部件、上下文操作与可关闭呈现的范例请参阅[文档组合示例](JAML/purpose-and-composition.zh.md#one-document-reuses-button-and-card-parts)。

`stylize: 'modal'` 仅标识语义表面；挂载、居中、背景阻塞与决策控制均归所选辅助函数所有。请阅读所选辅助函数的宿主、定位与生命周期契约。仅为明确的新职责添加结构，向既有元素补充内容则应使用原生插槽。

## 列表、待办清单与步骤

<a id="lists-checklists-and-steps"></a>

| 内容形态             | 选用                                         | 待查阅契约                                             |
| -------------------- | -------------------------------------------- | ------------------------------------------------------ |
| 扁平或分组条目       | `list`                                       | [列表](JAM-UI/list.zh.md#lists)                        |
| 按顺序遵循的操作指引 | 不带状态的 `steps`                           | [操作指引步骤](JAM-UI/steps.zh.md#how-to-instructions) |
| 带完成态的任务清单   | `list-todo`；保存结果时使用 `updateViaValue` | [待办清单](JAM-UI/list.zh.md#checklists)               |
| 流程进度与当前阶段   | 带状态的 `steps`                             | [进度步骤](JAM-UI/steps.zh.md#progress)                |
| 跨多字段对比的记录集 | `table`                                      | [table](JAM-UI/table.zh.md)                            |

这些元素自带条目角色、键盘交互与复选框。请用 `id` 作为记录键；步骤状态与完成数据归应用所有。

## 滚动、延迟渲染与表格

<a id="scrolling-deferred-rendering-and-tables"></a>

| 内容模型                               | 选用                                                 | 原因                                                                                                   |
| -------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 高度不固定的纵向组件内容               | `style layout.lazyload`                              | 渐进式构建内容并保留已访问组件的状态。                                                                 |
| 行高固定的规整组件网格                 | `style grid.virtualScroll`                           | 负责网格行分配及可见/缓冲单元格。                                                                      |
| 行高固定的原生表格/树行                | `style table.fixedrowheight`、`tree.fixednodeheight` | 直接利用元素的行提供者与表体视口。                                                                     |
| 自定义固定行高提供者                   | `style interact.virtualScroll`                       | 需要显式行提供者、定位与滚动范围；请检查其生命周期限制。                                               |
| 持续跟随增长内容，直到读者回看早期内容 | `Plugins.followScroll`                               | 在单个有界视口上负责自动跟随及读者控制的暂停/恢复；[阅读配置与生命周期](Plugins/follow-scroll.zh.md)。 |
| 发布滚动进度或当前章节                 | `plugin event.scrollProgress`                        | 通过消息系统发布，不自行渲染进度视图。                                                                 |
| 在原生表格内展示滚动进度               | `style table.showscrollprogress`                     | 将原生进度条与表体滚动归属方组合在一起。                                                               |

若希望原生表格/树初始只展示较短列表，可使用 [Plugins.showMore](Plugins/show-more.zh.md)：每次点击再展开一批逻辑叶节点行，全部展开后提供“收起（Show less）”。通过 `limit` 和 `step` 配置；已完全放下的分组无需显示控件。它可与原生固定高度虚拟滚动组合使用，并在筛选时跳过数量限制。它属于已加载条目的分批披露，而非几何上的 `overflow.*` 样式或数据拉取。

先定内容模型，再定视觉处理。负责子组件渲染的样式需要组件拥有的容器，且每个容器只能有一个渲染归属方。务必使用有界视口、核实实际的滚动目标，并在更新前后保持条目身份与状态。数据拉取仍归数据归属方所有。每个容器只用一种虚拟化策略，且固定行高计算仅适用于真正固定高度的行。

详见[布局](Styles/common/layout.zh.md)、[网格](Styles/common/grid.zh.md)、[滚动](Plugins/scroll.zh.md)、[表格样式](Styles/table-style.zh.md)与[树样式](Styles/tree-style.zh.md)。当应用希望由当前主题决定表格的呈现与配方行为时，使用 [`variant: 'standard'`](JAM-UI/table.zh.md#theme-style-variant)。若需应用自定义视觉处理，请先选定行归属方，再组合原生的 `table.stripy`、`table.gridline`、`table.bento`、`table.hoverhighlight` 或 `table.hovermarker`。选择态仍归表格自身。表头预设 `table.thead.accent`、`.tint` 与 `.elevated` 消费语义颜色；自定义表头属于 `table.thead`。`table.showpageinfo` 是保留空操作（no-op），分页状态应根据实际分页数据自行组合。

## 运行时与共享数据

<a id="runtime-and-shared-data"></a>

渲染器可以拥有响应式的 `dataUrl` 请求。当表格与图表共享同一份逻辑数据集时，优先使用带 `valueUrl` 和 `valueKey` 的隐藏 `data` 归属方；兼容的消费方可通过 `dataWatcher` 或绑定投影读取。请确保生产方与消费方位于预期的消息代理作用域内。详见[运行时请求](JAML/state-and-data.zh.md#private-runtime-data)与[共享数据](JAML/state-and-data.zh.md#shared-data-owner)。

独立拉取器依然受支持。请求 Promise 共享受条件约束，普通组件 URL 请求默认绕过共享。仅在关心重复请求或刷新策略时再查阅[请求共享](JAML/state-and-data.zh.md#request-sharing-and-cache-limits)。

## 图表与数据转换

<a id="charts-and-data-transformations"></a>

图表尺寸方面，请查阅[外层容器布局与画布自动调尺寸](JAM-UI/chart.zh.md#sizing-and-resize)。当前开发运行时会自动观察绘图容器；`redrawOnResize` 的作用是额外重建图表配置项，而非开启尺寸观察。

先从原生[图表元素与图表样式](Styles/chart-style.zh.md)入手，再查阅 [ECharts 家族](Styles/echarts.zh.md)及精确的 `style echarts` 路径。将以下三项决策分开处理：

[自动网格布局](Styles/echarts.zh.md#echartsgrid)会跟随生效的直角坐标系系列（包括混合图表）。请补全图表样式未提供的坐标轴；非直角坐标系图表应显式指定图例位置。依赖自动留白前，请先核查首网格/首图例及缩放限制。

1. **数据与图表类型：** 使用原生图表类型及其数据契约。`echarts.bar`、`echarts.line`、`echarts.pie` 和 `echarts.Radar` 是不同的系列家族，并非可互换的装饰样式。对于专用或非标准图形，请先检查 `jaml.chartRegistry` 中的[已注册自定义图表](JAM-UI/chart.zh.md#registered-custom-charts)（内置：`chart-bubble` 比例气泡图、`chart-duvalTriangle` IEC 60599 DGA 杜瓦尔三角形 1 型）或 [`chart-custom`](JAM-UI/chart.zh.md#custom-series-prepare-and-renderitem)（`prepare`/`renderItem`），而不要直接手写内联 SVG。
2. **配置项组合：** 坐标轴、图例、标题、网格、提示框、标签与视觉映射等辅助样式各自写入特定配置归属方。跨系列复用辅助样式前，请查询完整路径（包括大小写）。
3. **转换与专用配方：** 诸如 `echarts.bar.stackBar`、`echarts.pie.doubleCircle` 或地图层等预设可能会重写数据/系列或要求特定数据结构。务必查阅其精确前提条件与注意事项；效果出众的示例不等于通用的图表契约。

请提供可测量的宿主容器以及必需的图表集成。嵌套文本阴影、图形项阴影和图表级函数可能共用简短名称，却指向不同结构。遗留辅助样式的接线方式与配置键限制均有文档说明；当某辅助样式不适配时，改用受支持的配置项组合或有界扩展。请使用真实的空数据、动态变化数据与越界数据验证所选组合，相关场景下还应验证亮/暗两种主题模式。

## 装饰与动效

<a id="decoration-and-motion"></a>

按渲染内容选择[图层（layer）](Styles/layers/layer.zh.md)家族：[背景](Styles/layers/background.zh.md)、[边框](Styles/layers/border.zh.md)、[画布](Styles/layers/canvas.zh.md)、[飘带](Styles/layers/ribbon.zh.md)（包含 `medal`、`stamp`、`corner` 与 `dogear`，支持可选 `onclick` 回调）、[水印](Styles/layers/watermark.zh.md)、[眩光](Styles/layers/glare.zh.md)或[滚动条](Styles/layers/scroller.zh.md)。若需要背景 KPI 迷你趋势图或底图图表，优先在 `components`（`slot: 'layer'`）中放入真实的 `chart-*` 子元素并搭配 [`usage: 'sparkline'` 或 `usage: 'backdropChart'`](JAML/component.zh.md#jamlregisterusage--custom-usages)，而非已弃用的 [`layer.chart`](Styles/layers/chart.zh.md)。组合前请查询精确的 `style layer.*` 标识。

图层样式通常会创建独立的装饰性子元素，因此应通过该图层的参数或 CSS 配置其相关属性。背景填充、完整边框与仅设宽度的边框预设需要不同的配置方式，各 `combo.masked` 变体也都单独声明了自身的遮罩行为。涉及运动、指针跟随与滚动的效果前，请先检查激活前提条件。

框架进出动效或自定义关键帧请使用[动画样式](Styles/animation.zh.md)，并确认其挂载/卸载归属关系。入场、离场、指针效果与数值动画的触发条件各不相同。务必将有意义的状态与进度保留在装饰层之外，并单独验证产品的减弱动态效果（reduced-motion）表现。

## 主题、令牌与常见样式目标

<a id="theme-tokens-and-common-styling-targets"></a>

在进行局部外观覆盖之前，优先使用[主题角色](Theme/stylize.zh.md)与[令牌](Theme/tokens.zh.md)。布局负责外壳区域（在受支持处包含 `stylize: 'frame'` 与 `jam-frame-style` 类），主题配方负责其外观。角色通过 `stylize` 声明。

主题设置请遵循[主题面板组合与就绪条件](JAML/component.zh.md#theme-panel-composition-and-readiness)。样式放置位置请参考[样式归属与组合决策](Styles/styles.zh.md#style-ownership-and-composition)。共享语义表达请查阅原生的前景/背景/边框角色预设以及[颜色映射](Styles/common/color.zh.md)。仅当契合业务领域时，才使用 `color.stateMap` 表示离散状态强调色，或使用 `color.valueMap` 表示数值色阶。日/夜切换样式只改变其外观，仍需由应用将其值连接到主题控制器。业务色板应注册在现有的颜色注册表中。

编写普通 CSS 时，按目标层级配合 `styles`、`childStyles` 或 `descStyles` 使用 [css()](Styles/common/css.zh.md)。请查询完整的生成样式路径：宿主、插槽内容、插槽包装层与内部代理变量的消费对象各不相同，且诸如 `m` 之类的后缀在不同家族中可能分别表示间距、字号、边框宽度或阴影。反复使用的复杂视觉契约应封装为注册样式。将显式几何尺寸留在布局层，做纯外观调整时保持主题拥有的外壳结构不变。

## 应用服务与扩展

<a id="application-services-and-extensions"></a>

导航路径可使用内置[面包屑 CC](JAML/component.zh.md#breadcrumb-navigation)：路由模式读取现有路由归属；更新后的显式条目模式展示字面应用数据并返回稳定的操作键，适合无路由的页头。

若需同时高亮多个当前视口可见条目的紧凑有序总览，请使用[缩略导航（minimap）CC](JAML/component.zh.md#minimap-navigation)。调用方提供条目身份、可见性、预览内容与导航动作；导轨本身负责放大镜效果及其原生浮动提示。

使用 `plugin i18n` 通过现有本地化系统加载所需词典，并保留 `@tr` 表达式与语言环境配置。使用 `plugin router`/`subRouter` 管理导航归属，并在[路由](Plugins/router-plugins.zh.md)中核查父子生命周期与状态保留机制。`plugin composable.composable` 适用于带共享路由状态的配置驱动仪表盘。

当原生能力不足时，保留精确的缺失契约，并选择能承担该职责的[注册样式/插件、构建器、组件/CC、usage 或后缀](JAML/component.zh.md)。对于可复用的新增能力，按技能中的上游候选评估流程处理，并验证预期操作、失败路径与销毁清理。
