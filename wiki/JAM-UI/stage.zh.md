# stage

[English](stage.md)

**类型：** `"stage"`（`StarfruitStage`，`<jam-stage>`）与 `"stage-slide"` 空间幻灯片画框

`StarfruitStage` 是统一的聚焦视图舞台（Focus View Stage），在单一的 `PearPanNZoom`（`panMode: 'transform'`）世界容器中承载 JAML 卡片、`stage-slide` 画框、[`graph`](./graph.zh.md) 矢量画布以及 [Lychee](../Plugins/line.zh.md) 连接线。HUD 叠加层（右上角 **Re-follow Camera** 按钮以及 `slot="hud"` 中的演讲者字幕/进度条）位于世界变换之外，即使舞台内容仍在流式生成，HUD 控件依然保持可交互。对于无需镜头编排和平移缩放的简单矢量绘图，请直接使用独立 [`graph`](./graph.zh.md#choosing-standalone-graph-vs-stage) 而不必套用 `stage`；若仅需交互式平移缩放而不需要 HUD 控件，可在无节拍 `stage` 上设置 `hud: false`。

## 参数

<a id="parameters"></a>

| 参数           | 类型                                                              | 默认值                        | 说明                                                                                                                                                                                                                                        |
| -------------- | ----------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`                                                          | `""`                          | 可选的舞台标题，首行挂载即显示于左上角非缩放 HUD 胶囊（`.jam-stage-title-pill`）。                                                                                                                                                          |
| `layout`       | `'free' \| 'panorama' \| 'winding' \| 'grid' \| 'deck' \| 'flow'` | `'free'`                      | 为画框与流式节点提供确定性零重排自动布局（`'free'` 沿用显式 `x`/`y`；`'deck'` 按 16:9 `75rem × 42.1875rem` 排布 3 列灯箱网格；`'flow'` 按逻辑 `(col, row)` 或 `direction` 顺序自动推进排布架构/流程图卡片，并为 Lychee 连线预留充裕通道）。 |
| `direction`    | `'LR' \| 'TB'`                                                    | `'LR'`                        | `layout: 'flow'` 下节点省略 `(col, row)` 时的主推进方向。                                                                                                                                                                                   |
| `nodeWidth`    | `number`                                                          | `224`                         | `layout: 'flow'` 下节点的默认单元格宽度（px）。                                                                                                                                                                                             |
| `nodeHeight`   | `number`                                                          | `92`                          | `layout: 'flow'` 下节点的默认单元格高度（px）。                                                                                                                                                                                             |
| `colGap`       | `number`                                                          | `152`（`TB`：`72`）           | `layout: 'flow'` 下的水平列间距（px）。                                                                                                                                                                                                     |
| `rowGap`       | `number`                                                          | `72`（`TB`：`112`）           | `layout: 'flow'` 下的垂直行间距（px）。                                                                                                                                                                                                     |
| `choreography` | `readonly StageChoreographyBeat[]`                                | `[]`                          | 可选的声明式节拍数组（`{ say?, focus?, reveal?, overview?, scale? }`），用于在无行内 `@say`/`@cam` 提示的批量舞台上由 `JamllDirector` 自动编排演播。                                                                                        |
| `sceneWidth`   | `number`                                                          | `360`（`deck`：`75rem`）      | `layout !== 'free'` 时自动槽位的默认宽度（px）。                                                                                                                                                                                            |
| `sceneHeight`  | `number`                                                          | `268`（`deck`：`42.1875rem`） | `layout !== 'free'` 时自动槽位的默认高度（px）。                                                                                                                                                                                            |
| `sceneGap`     | `number`                                                          | `64`（`deck`：`88`）          | 相邻自动槽位之间的默认间距（px）。                                                                                                                                                                                                          |
| `autoFocus`    | `boolean`                                                         | `layout !== 'free'`           | 自动聚焦每个节拍的顶层画框（`stage-scene`、`stage-slide`、`stage-device`）或流式节点与活跃连线端点（无需手写 `@cam focus`），并在流式阶段提前开演。                                                                                         |
| `autoStagger`  | `number`                                                          | `autoFocus ? 110 : 0`         | 同一节拍内非画框子元素的自动顺序错峰延迟（毫秒，单拍累计上限 `600 ms`）。                                                                                                                                                                   |
| `defaultEnter` | `string`                                                          | `""`                          | 未显式声明 `enter` 的子元素默认入场动效（`'rise'`、`'pop'`、`'slide-left'`、`'fade'`；SVG 与覆盖层默认 `'draw'`）。                                                                                                                         |
| `look`         | `'crisp' \| 'sketch'`                                             | `'crisp'`                     | 透传至 `stage-scene` 画布的滤镜模式（`'sketch'` 启用 `feTurbulence` + `feDisplacementMap` 置换滤镜）。                                                                                                                                      |
| `camera`       | `'follow' \| 'manual'`                                            | `'follow'`                    | 初始镜头模式：自动跟随节拍聚焦，或保持手动控制。                                                                                                                                                                                            |
| `reveal`       | `'auto' \| 'manual'`                                              | `'auto'`                      | `'auto'` 挂载即显；`'manual'` 仅对顶层画框、`.jam-stage-slide-body` 直接子项、SVG 图形及显式带 `enter`/`ref` 的目标启用逐步揭晓，不误藏 `zest*` 内部子结构、泳道及 Lychee SVG/托管标签。                                                    |
| `ghost`        | `boolean`                                                         | `false`                       | 在 `reveal: 'manual'` 模式下，将未揭晓元素以淡显轮廓（`0.12` 透明度）展示，而非完全不可见。                                                                                                                                                 |
| `presenter`    | `boolean`                                                         | —                             | 显式开启或关闭 AI 演讲者字幕展示（收到 `@say` 提示时自动开启）。设为 `false` 仅隐藏字幕条，若存在节拍仍保留底部播控栏。                                                                                                                     |
| `hud`          | `boolean`                                                         | `true`                        | 控制是否挂载整个 `.jam-stage-presenter-hud`（字幕条与播控栏）。在无节拍的交互式平移缩放舞台上设为 `hud: false` 可彻底移除 HUD（`subtitleInset === 0`）。                                                                                    |
| `wheelPolicy`  | `'modifier' \| 'always' \| 'focused'`                             | `'modifier'`                  | 透传给 `PearPanNZoom` 的滚轮缩放策略。默认 `'modifier'` 需按住 `Ctrl`/`Cmd` 滚轮或触控板双指捏合才缩放，避免常规页面滚动劫持内联舞台（指针拖拽仍可直接平移）；`'always'` 直接响应滚轮缩放；`'focused'` 仅在舞台获焦时响应滚轮缩放。         |
| `spotlight`    | `boolean`                                                         | `true`                        | 节拍激活期间柔暗非当前已揭晓元素（`0.42` 透明度，同时通过 `jam-stage-endpoint` 保持连线源端点清晰可见），在灯箱总览或落定全局总览时自动恢复完全不透明。                                                                                     |
| `pen`          | `boolean`                                                         | `true`                        | 在 `graph-*`、`stage-edge`、`stage-trail`、`stage-mark`、`stage-callout` 与 Lychee `'draw'` 逐笔绘制时显示笔尖火花。                                                                                                                        |
| `connections`  | `readonly LycheeConnection[]`                                     | `[]`                          | 挂载于 `stageWorld` 内的声明式 Lychee 连接，使连线与平移缩放同步变换。                                                                                                                                                                      |
| `width`        | `number \| string`                                                | `""`                          | 世界画布宽度（数值按像素处理；字符串支持 `rem`/`%` 等 CSS 长度）。                                                                                                                                                                          |
| `height`       | `number \| string`                                                | `""`                          | 世界画布高度。                                                                                                                                                                                                                              |
| `viewBox`      | `string`                                                          | `""`                          | 可选的 `"minX minY width height"` 世界尺寸简写。                                                                                                                                                                                            |
| `minScale`     | `number`                                                          | `0.05`                        | 最小缩放比例（保证宽画布在窄移动端视口中也能完整总览）。                                                                                                                                                                                    |
| `maxScale`     | `number`                                                          | `2.5`                         | 最大缩放比例。                                                                                                                                                                                                                              |
| `fitMaxScale`  | `number`                                                          | `1.65`（`deck`：`2.5`）       | `focusRefs()` / `overview()` 自动取景的缩放上限。                                                                                                                                                                                           |

请勿在 `stage` 内部再附加额外的 `interact.panNZoom` 样式：`StarfruitStage` 为整个舞台世界独占单一平移缩放镜头。

## 空间幻灯片画框（`stage-slide`）

<a id="spatial-slide-frames-stage-slide"></a>

在 `stage` 内部使用 `type: 'stage-slide'` 放置定位后的演示画框（设置 `layout !== 'free'` 时自动排布）。画框自带 `container-type: inline-size` 与 `isolation: isolate`，当宽度达到 `@container (min-width: 48rem)` 时自动切换至 Keynote 级字号与留白，而 `< 48rem` 的紧凑卡片保持原有比例：

| 参数            | 类型                                                                                                                       | 说明                                                                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `x`、`y`        | `number \| string`                                                                                                         | 画框在 `stageWorld` 中的坐标（`left`、`top`；自动布局下可省）。                                                                                    |
| `w` / `width`   | `number \| string`                                                                                                         | 幻灯片宽度（`layout: 'deck'` 下默认 `75rem` / `1200px`）。                                                                                         |
| `h` / `height`  | `number \| string`                                                                                                         | 幻灯片高度（`layout: 'deck'` 下默认 `42.1875rem` / `675px`）。                                                                                     |
| `badge`         | `string`                                                                                                                   | 可选的顶部引题徽标（位于眉行左侧）。                                                                                                               |
| `meta`          | `string`                                                                                                                   | 可选的顶部眉行右侧元信息（如页码 `'02 / 06'`）。                                                                                                   |
| `title` / `cap` | `string`                                                                                                                   | 可选的幻灯片主标题。                                                                                                                               |
| `subtitle`      | `string`                                                                                                                   | 可选的副标题导语，展示于主标题下方。                                                                                                               |
| `takeaway`      | `string`                                                                                                                   | 可选的底部结论/出处栏（为空时自动折叠）。                                                                                                          |
| `preset`        | `'canvas' \| 'cover' \| 'hero' \| 'pillars' \| 'split' \| 'split-reverse' \| 'compare' \| 'bento' \| 'divider' \| 'quote'` | 纯几何排版预设（与内容块和背景皮肤正交）：`'cover'`/`'hero'` 将标题区置左列、主视觉置右列，并让 `attrs: { 'jam-slide-band': 'footer' }` 横跨底栏。 |
| `polarity`      | `'positive' \| 'negative' \| 'neutral'`                                                                                    | 可选的语义极性边框与徽标色调强调。                                                                                                                 |

缩进子节点或 `components` 会自动挂载到标题栏下方的 `.jam-stage-slide-body` 中。`stage-slide` 采用 `background-color` 而非 `background` 简写，可直接与 `background.crystal()`、`background.mesh()`、`background.dots()`、`background.grid()`、`background.gradient.corner()` 及 `layer.background.wave(variant:horizon|ribbon|topo)` 等主题自适应皮肤自由组合。每个 `stage-slide` 均作为原生容器元素挂载，声明式 `connections` 可直接通过选择器连接（如 `from: '#slide-1', to: '#slide-2'`）。

## 零坐标叙事、架构流演播与交互原型原语

<a id="zero-coordinate-storytelling-and-poc-primitives"></a>

搭配 `layout: 'winding' | 'panorama' | 'grid' | 'deck' | 'flow'` 与 `autoFocus: true`，无需手算全局像素坐标即可编排视觉故事、分步架构讲解、技术说明、Keynote 演示与可交互原型：

| 类型            | 关键参数                                                                                                                                                                                                                                                                                                                                                                                | 行为说明                                                                                                                                                                                                                                                                                                              |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stage-scene`   | `ref`、`badge`、`title` / `cap`、`tone`、`viewBox`（仅初始化时生效，默认 `"0 0 360 210"`）、`x`、`y`、`w`、`h`                                                                                                                                                                                                                                                                          | 带内边距（`0.75rem 0.875rem`）、圆角边框、阴影与底部引题/标题栏的卡片画框；内部浅层 DOM 裁切 `<svg>`（`preserveAspectRatio="xMidYMid meet"`）作为 `childMountTarget` 直接承载白名单 [`graph-*`](./graph.zh.md#child-svg-elements-graph-tag)（含 Lychee 驱动的 `graph-arrow`）。可选 `tone` 仅着色彩化卡片外框与徽标。 |
| `stage-device`  | `ref`、`device`（`'phone' \| 'browser' \| 'terminal'`）、`title` / `url` / `cap`、`tone`、`w`、`h`                                                                                                                                                                                                                                                                                      | 交互式 PoC 设备外框，在 `.jam-stage-device-screen` 内直接托管可交互的 JAML / `zest*` 控件，消息完成后自动解除只读态。                                                                                                                                                                                                 |
| `stage-edge`    | `ref`、`from`、`to`、`via`、`label`、`variant`（`'default' \| 'emphasis' \| 'security' \| 'error' \| 'dashed' \| 'return' \| 'success' \| 'warning'`）、`tone`、`lineType`、`path`（`'orthogonal' \| 'smooth' \| 'polyline'`）、`startAnchor`、`endAnchor`、`startSymbol`、`endSymbol`、`endSymbolSize`、`labelAt`、`labelOffsetX`、`labelOffsetY`、`enter`、`duration`、`delay`、`pen` | 原生 Lychee 驱动的流式架构连线，支持正交避障、端口分散、光晕悬浮标签、落笔同步箭头、`[from, to]` 自动取景以及 `@set` / `@replace` / `@remove` 实时修补。                                                                                                                                                              |
| `stage-trail`   | `ref`、`from`、`to`、`via`（`string[]`）、`tone`（默认 `'crimson'`）、`dashed`、`lineStyle`（`'solid' \| 'dashed' \| 'dotted'`）、`arrow`、`label`、`path`（默认 `'smooth'`）                                                                                                                                                                                                           | 由 Lychee 驱动的叙事曲线连线，支持单跳与 `via` 多跳接力，箭头与描边同步落笔并带笔尖火花。                                                                                                                                                                                                                             |
| `graph-arrow`   | `x1`、`y1`、`x2`、`y2` 或 `points`、`path`（`'smooth' \| 'orthogonal' \| 'polyline'`）、`cornerRadius`、`stubLength`、`tension`、`tone`、`stroke`、`strokeWidth`、`lineType`、`lineStyle`、`dashed`、`arrow`、`startSymbol`、`endSymbol`、`startSymbolSize`、`endSymbolSize`                                                                                                            | 面向 `stage-scene` 与 `graph` 的 Lychee 对齐 SVG 箭头元素，内置 `userSpaceOnUse` 标记、精确退让裁切与落笔同步显隐。                                                                                                                                                                                                   |
| `stage-mark`    | `ref`、`target` / `from`、`shape`（`'circle' \| 'underline' \| 'bracket' \| 'box'`）、`tone`（默认 `'crimson'`）                                                                                                                                                                                                                                                                        | 环绕目标引用外框的演讲圈注标记，支持逐笔绘制。                                                                                                                                                                                                                                                                        |
| `stage-callout` | `ref`、`target` / `from`、`text` / `note` / `cap`、`title`、`side`（`'top' \| 'bottom' \| 'left' \| 'right'`）、`dx`、`dy`、`tone`（默认 `'primary'`）                                                                                                                                                                                                                                  | 指向任意引用的定向曲线标注箭头与主题自适应批注卡片。                                                                                                                                                                                                                                                                  |

`stage-*` 与 `graph-*` 通用语义 `tone` 值：`'primary'`、`'crimson'`（`'danger'`）、`'forest'`（`'success'`）、`'amber'`（`'warning'`）、`'ocean'`（`'info'`）、`'violet'`、`'warm'`、`'slate'`（`'neutral'`）。所有 `tone` 文本色均与 `--jam-color-fg-default` 混色以适配亮/暗主题；`graph-*` 按标签的 `tone` 默认值与显式属性覆盖规则详见 [`graph`](./graph.zh.md#child-svg-elements-graph-tag)。

受导演编排的 `stage` 内，HTML 节点、场景、设备框与幻灯片支持 `enter: 'pop' | 'rise' | 'slide-left' | 'fade'` 入场预设，并可通过 `enterDelay`（毫秒）实现同节拍错峰显现。节拍激活期间，对应目标（含子 SVG 元素）会自动标记 `jam-stage-active="true"`（画框显示主色高光环，激活的 SVG 子元素带有柔和主色 `drop-shadow`），同时 `stageWorld` 会标记 `jam-stage-has-active="true"`（驱动 `spotlight` 柔暗非激活已揭晓目标），并在进入灯箱总览、落定总览或销毁时自动恢复。在 `stage` 上设置 `spotlight: false`、`pen: false` 或 `autoStagger: 0` 可按需关闭上述默认行为。

## 镜头行为、键盘快捷键与手动让权

<a id="camera-behavior-keyboard-controls-and-manual-yield"></a>

`StarfruitStage` 将镜头过渡委托给 `FocusCameraDirector`：

-   **流式首帧即刻开演（Focus-Ready）：** 在 JAMLL 文档仍在流式输出时，一旦当前节拍显式 `@cam focus` 的目标引用全部挂载，或在 `autoFocus: true` 模式下顶层画框（`stage-scene` / `stage-slide` / `stage-device`）及其首个子节点挂载完成（或经历 `160 ms` 静默窗口），`JamllDirector` 会立即启动首拍聚焦与逐笔绘制，后续同拍到达的子元素则实时续绘。
-   **空间灯箱与无损点击聚焦：** 调用 `overview()`（或在 `layout: 'deck'` 下按 `O` / `G`）会将 `isOverview` 置为 `true` 并以 100% 不透明度展示所有已揭晓画框。在总览中点击任意幻灯片可无损聚焦到该页且不隐藏后续已揭晓幻灯片（在非 `deck` 布局下，点击 `stage-device` 内的交互控件仍直接透传）。
-   **手势立即让权：** 指针拖拽、`Ctrl`/`Cmd` 配合滚轮（或在 `wheelPolicy: 'always'` / `'focused'` 下的直接滚轮）以及触控拖拽/双指捏合会立即将镜头切换为 `'manual'`、取消正在进行的镜头补间，并显示右上角 **Re-follow Camera** 按钮。由于 `wheelPolicy` 默认为 `'modifier'`，常规页面滚动不会误劫持内联舞台。交互式 `zest*` 控件（`jam-chart`、`jam-table`、`jam-options`、`jam-switch`、`jam-tags`、`[role="slider"]`、`[role="tab"]`、`[jam-stage-interactive]`）均与舞台拖拽手势隔离。
-   **恢复跟随：** 点击 **Re-follow Camera**（或调用 `stage.refollow()`）可恢复 `'follow'` 模式并重新聚焦到最近的目标。
-   **字幕安全边距、重放保留与逐词高亮：** 当 `slot="hud"` 中的演讲者字幕栏可见时（`hud !== false`），`focusRefs()` 与 `overview()` 会自动预留底部安全边距（`hud: false` 时 `subtitleInset === 0`）。字幕文本在实时 TTS 启用时随 `JamllAudioClock.onBoundary(charIndex)` 逐词高亮，未启用语音时按确定性字幕时钟平滑推进；在落定/总览重放中，若时间轴以静默 `@cam overview` 收尾，HUD 会保留最近一条带旁白节拍的字幕内容而非置空。
-   **作用域键盘快捷键：** 焦点位于 `<jam-stage>` 且不在 `<input>`、`<textarea>`、`<select>` 或 `contenteditable` 等可编辑控件内时，支持 `Space`（播放/暂停/重播；在无旁白的 `layout: 'deck'` 手动模式下直接切至下一页/下一拍）、`ArrowLeft` / `ArrowRight`（上一/下一节拍）、`O`（`deck` 下兼容 `G`，在灯箱总览与当前页之间切换）、`F`（恢复镜头跟随）与 `Shift+F`（全屏切换，亦可通过 HUD 按钮触发）。
-   **减弱动态效果：** 在 `prefers-reduced-motion: reduce` 偏好下，镜头取景会直接到位（`duration: 0`），不播放补间动画，同时自动隐藏笔尖火花。

## 实例方法

<a id="instance-methods"></a>

| 成员                               | 说明                                                                                     |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `stageWorld`                       | 承载世界变换的浅层 DOM 容器（`slot="world"`）。                                          |
| `cameraMode`                       | 当前 `FocusCameraMode`（`'follow' \| 'manual'`）。                                       |
| `isOverview`                       | 显式布尔状态，标识舞台当前是否处于总览/灯箱视图。                                        |
| `isFullscreen`                     | 标识 `<jam-stage>` 当前是否为浏览器全屏元素。                                            |
| `toggleFullscreen()`               | 切换 `<jam-stage>` 的浏览器全屏状态（受限环境下安全返回 `false`）。                      |
| `focusRefs(targets, options?)`     | 将一个或多个元素或 `#id` 引用居中取景（`'manual'` 模式下除非强制否则忽略）。             |
| `overview(options?)`               | 将所有已揭晓的世界内容完整取景至视口内并进入总览模式。                                   |
| `refollow(duration?)`              | 恢复 `'follow'` 模式并重新取景最近目标。                                                 |
| `checkFraming(targets, inset?)`    | 返回目标相对视口（扣除 HUD 边距）的 `{ inView, clippedEdges, scale, projectedBounds }`。 |
| `revealTargets(targets, options?)` | 揭晓隐藏/淡显元素或 Lychee 连接 ID，并播放其 `enter` / 绘制动画。                        |
| `hideTargets(targets)`             | 将元素或连接恢复至未揭晓状态（用于向回拖动进度条）。                                     |

## 事件

<a id="events"></a>

| 事件               | Detail                                          | 触发时机                                         |
| ------------------ | ----------------------------------------------- | ------------------------------------------------ |
| `cameramodechange` | `{ mode }`                                      | 镜头在 `'follow'` 与 `'manual'` 间切换。         |
| `stagebeat`        | `{ beatId, index, totalBeats, subtitle, refs }` | `JamllDirector` 在播放或拖动进度条激活节拍时。   |
| `stagesettled`     | `{ report }`                                    | `JamllDirector` 完成全部节拍队列并在流尾落定时。 |

## 示例

<a id="example"></a>

```javascript jaml-playground
export default {
    type: 'stage',
    camera: 'follow',
    reveal: 'manual',
    ghost: true,
    width: 960,
    height: 420,
    styles: ['css(width:100%;height:24rem)'],
    connections: [{ id: 'edge-1', from: '#ingest', to: '#index', path: 'orthogonal', endSymbol: 'arrow', enter: 'draw' }],
    components: [
        {
            type: 'card',
            id: 'ingest',
            cap: 'Ingest',
            styles: ['css(position:absolute;left:4rem;top:9rem;width:12rem)']
        },
        {
            type: 'card',
            id: 'index',
            cap: 'Index',
            styles: ['css(position:absolute;left:28rem;top:9rem;width:12rem)']
        }
    ]
};
```

如需流式编排、同步旁白、镜头节拍与确定性字幕校验，请参见 [JAMLL 导演提示](../Plugins/markdown.zh.md#jamll-director-cues)。
