# graph

[English](graph.md)

**类型：** `"graph"`（`GuavaGraph`，`<jam-graph>`）与 `"graph-<tag>"` SVG 子元素

当需要在 JAML 中编写矢量插图、原理示意图、标注叠加层或逐笔绘制的动态图形时，使用 `graph`。与普通 HTML 包装容器不同，`GuavaGraph` 在浅层 DOM（light DOM）中托管 `<svg class="jam-graph-canvas">`，因此 `<defs>`、`<marker>`、`url(#id)` 引用、`getBBox()` 以及 Jam-UI 主题 CSS 变量均可在嵌套的 `graph-*` 子元素间正常工作，不受 Shadow DOM `<slot>` 限制。

## 参数

<a id="parameters"></a>

| 参数                  | 类型                  | 默认值    | 说明                                                                                                                                                                                                                               |
| --------------------- | --------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `viewBox`             | `string`              | `""`      | SVG 坐标空间，例如 `"0 0 640 360"`。有效的四元数值会自动在 `<jam-graph>` 上写入 `--jam-graph-aspect: <w> / <h>`，使 `:host` 以 `display: block; width: 100%; aspect-ratio: var(--jam-graph-aspect, auto)` 自动按比例铺满容器宽度。 |
| `preserveAspectRatio` | `string`              | `""`      | SVG 对齐与缩放策略，例如 `"xMidYMid meet"`。                                                                                                                                                                                       |
| `width`               | `string \| number`    | `""`      | 显式覆盖宿主与 `<svg class="jam-graph-canvas">` 的宽度（CSS 长度或像素数值）。                                                                                                                                                     |
| `height`              | `string \| number`    | `""`      | 显式覆盖宿主与 `<svg class="jam-graph-canvas">` 的高度（CSS 长度或像素数值）。                                                                                                                                                     |
| `look`                | `'crisp' \| 'sketch'` | `'crisp'` | 滤镜模式（`'sketch'` 会在 `<defs>` 中注入 `feTurbulence` + `feDisplacementMap` 置换滤镜）。                                                                                                                                        |

`GuavaGraph` 继承 `AbstractElement` 的全部通用参数（`id`、`class`、`style`、`styles`、`vars`、`showIf`、`attrs` 及生命周期回调）。

## 独立 `graph` 与 `stage` 的选型

<a id="choosing-standalone-graph-vs-stage"></a>

按场景需求选择最轻量的呈现方式：

1. **独立 `graph`（简单绘图，无需节拍与平移缩放）：** 直接在 `text jamll-artifact` 或 `text jamll-content` 中输出 `{ type: 'graph', viewBox: '0 0 W H' }`，无需套用 `stage` 或编写 `@say`/`@cam`/`@beat`。`viewBox` 会自动写入 `--jam-graph-aspect` 并通过 `:host { display: block; width: 100%; aspect-ratio: var(--jam-graph-aspect, auto); }` 按原比例自适应填满容器宽度、零 HUD 干扰，同时支持 `look: 'crisp' | 'sketch'`、可选 `enter: 'draw'` 以及显式 `width`/`height` 覆写。
2. **无节拍 `stage` 配 `hud: false`（可平移缩放，零控制栏）：** 当需要交互式平移与缩放、但不需要字幕或播控条时，使用 `{ type: 'stage', width, height, hud: false }`（`wheelPolicy` 默认 `'focused'`，可由外层 `jam-wheel-policy` / `jam-wheel-input` 属性覆盖并在全屏自动切为 `'always'`，且非全屏设置 `overscroll-behavior-x: contain; overscroll-behavior-y: auto` 以保持纵向滚动链并避免横向轻扫触发浏览器前进/后退），彻底隐藏 `.jam-stage-presenter-hud`（`subtitleInset === 0`）。
3. **导演编排 `stage`（`@say` / `@cam` / `@beat`）：** 当需要分步镜头聚焦、节奏化揭晓或同步旁白字幕时，再配合 [`stage`](./stage.zh.md) 与 [JAMLL 导演提示](../Plugins/markdown.zh.md#jamll-director-cues)。

## SVG 子元素（`graph-<tag>`）

<a id="child-svg-elements-graph-tag"></a>

在 `graph`（或直接位于 [`stage-scene`](./stage.zh.md#zero-coordinate-storytelling-and-poc-primitives)）内部使用 `type: 'graph-<tag>'` 声明 SVG 节点。所有 `graph-*` 类型均严格在 SVG 命名空间（`http://www.w3.org/2000/svg`）中创建，并直接挂载到父级 SVG 画布（或父级 `<g>`/`<defs>`）内。

-   **白名单标签（共 32 个）：** `svg`、`g`、`defs`、`symbol`、`use`、`path`、`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`text`、`tspan`、`textPath`、`marker`、`linearGradient`、`radialGradient`、`stop`、`clipPath`、`mask`、`pattern`、`filter`、`feGaussianBlur`、`feOffset`、`feDropShadow`、`feMerge`、`feMergeNode`、`feTurbulence`、`feDisplacementMap`、`title`、`desc`。`script`、`foreignObject`、`iframe`、`image`、`animate` 等非白名单标签会被拒绝并抛出 `TypeError`。
-   **属性与绑定：** SVG 表现属性既可直接写在顶层（支持驼峰或短横线形式，如 `strokeWidth`、`strokeDasharray`、`textAnchor`、`d`、`cx`、`cy`、`r`、`fill`、`stroke`），也可放在 `attrs` 中。区分大小写的 SVG 属性（`viewBox`、`preserveAspectRatio`、`refX`、`refY`、`markerWidth`、`gradientUnits`、`stdDeviation`、`baseFrequency`、`numOctaves`、`xChannelSelector`、`yChannelSelector` 等）会保留原始大小写；`textContent` 用于设置 `<text>`/`<tspan>` 文本；响应式 `'{{...}}'` 绑定会原地更新属性。
-   **URI 安全与文档全局唯一 `#id`：** 匹配 `^on[A-Za-z]` 的字符串属性会抛出 `TypeError`（函数值通过框架事件助手绑定，`null`/`undefined` 会被忽略）；`href`/`xlink:href` 在校验前先去除 ASCII 控制字符与空白，拒绝 `javascript:`、`vbscript:` 及非位图 `data:` URI，并将所有白名单 SVG 标签上的非空引用限定为 `#id` 片段引用。由于 `GuavaGraph` 与 `stage-scene` 渲染在浅层 DOM `<svg>` 中且不做 Shadow DOM ID 隔离，凡是通过 `url(#id)` 或 `href="#id"` 引用的 `id`（渐变、符号、滤镜、标记、裁切路径、遮罩、图案）必须在整个文档中保持全局唯一（例如使用 `s1-sky` 前缀，避免不同场景或同页产物间发生 `#sky` 冲突）。
-   **圆角背景与裁切（`graph-clipPath`）：** 当画布使用满幅圆角背景（带 `rx` 的 `graph-rect`）且后续图层延伸至画幅边缘或底边（`y = height`，如山丘、地平线、水面或贴边色块）时，需在 `graph-defs` 中定义与圆角矩形匹配的文档全局唯一 `graph-clipPath`，并用 `{ type: 'graph-g', clipPath: 'url(#<unique-id>)' }` 包裹这些图层；或者直接省略满幅圆角背景矩形、交由外层卡片表面承托画面。否则未裁切的直角底边图形会覆盖并抹平底部圆角：

    ```text jamll-artifact
    { type: 'graph', ref: 'drawing', viewBox: '0 0 800 500' }
      { type: 'graph-defs' }
        { type: 'graph-clipPath', id: 'scene-frame-clip' }
          { type: 'graph-rect', x: 0, y: 0, width: 800, height: 500, rx: 18 }
      { type: 'graph-g', clipPath: 'url(#scene-frame-clip)' }
        { type: 'graph-rect', x: 0, y: 0, width: 800, height: 500, fill: 'var(--jam-color-surface-higher)' }
        { type: 'graph-path', d: 'M 0 380 Q 220 260, 440 360 T 800 330 L 800 500 L 0 500 Z', fill: 'var(--jam-color-primary-subtle)' }
    ```

-   **可复用母题与自动交错分组（`jam-motif`、`jam-stage-draw-group`）：** 带有 `jam-motif="<name>"`、`jam-stage-draw-group="true"` 或包含任意可绘制 SVG 后代的 `<g>` 分组（除非显式设置 `jam-stage-draw-group="false"` 退出），均会自动以交错复合组方式逐笔绘制及反向回擦子描边。在多场景 [`stage-scene`](./stage.zh.md#zero-coordinate-storytelling-and-poc-primitives) 中复用角色、道具或图标时，优先使用 `@declare` 母题工厂函数返回 `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }`，而非 `<defs><symbol>` 配 `<use>`：每次调用都会展开真实可绘制几何体，支持逐笔落笔/回擦、按场景参数化姿态与配色，以及跨场景图元一致性校验，且不受 `<use>` Shadow DOM 隔离限制。
-   **样式与可选语义 `tone`：** 可直接使用任意标准 SVG 样式——Jam-UI CSS 主题变量（`var(--jam-color-primary-default)`、`var(--jam-color-fg-default)`、`var(--jam-color-surface-default)`、`var(--jam-color-outline-subtle)`）会自动适配亮/暗主题，而字面 CSS 颜色（HSL、RGB、十六进制）在亮/暗模式下保持固定。可选的 `tone` 简写（`'primary'`、`'crimson'`/`'danger'`、`'forest'`/`'success'`、`'amber'`/`'warning'`、`'ocean'`/`'info'`、`'violet'`、`'warm'`、`'slate'`/`'neutral'`）按标签提供主题自适应默认值：`text`/`tspan` 仅设置 `fill`；`line`/`polyline` 设置 `stroke`（`stroke-width: 2.5`）与 `fill: 'none'`；其余几何图形设置 `stroke`（`stroke-width: 2.5`，圆头圆角连接）及半透明填充（`fill-opacity: 0.20`–`0.24`，`slate`/`neutral` 为 `0.9`）；任何显式指定的 `fill`、`fillOpacity`、`stroke` 或 `strokeWidth` 均优先生效（包括在 `@set` 修改 `tone` 时）。

## 逐笔绘制入场动画（`enter: 'draw'`）

<a id="draw-in-animation-enter-draw"></a>

任意可绘制的 `graph-*` 子元素（`path`、`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`text` 或 `<g>` 分组）均支持绘制入场。非渲染定义子树（`<defs>`、`<marker>`、`<clipPath>`、`<mask>`、`<pattern>`、`<filter>`、`<symbol>`、`<title>`、`<desc>`）会被 `GuavaGraph.drawAll()` 与 `JamllDirector` 自动跳过。具备可见描边的图形沿 `stroke-dasharray` 逐笔绘制（可选笔尖火花），在 `progress <= 0.001` 时自动通过 `strokeOpacity: 0` 消除圆头线帽残留点，并在 `fillDelay` 后对非 `none` 填充（同时支持 `fill` 属性与内联 `style.fill`）平滑渐显或回褪；无可见描边的填充图形（`stroke: 'none'`、省略 `stroke` 或 `stroke-width: 0`）则直接通过 `opacity` 平滑渐显，不触发虚线扫描或笔尖火花。带 `jam-motif`、`jam-stage-draw-group="true"` 或可绘制子元素的 `<g>` 分组默认自动交错绘制（设置 `jam-stage-draw-group="false"` 可关闭）。

| 选项            | 类型                                   | 默认值      | 说明                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------- | -------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enter`         | `'draw'`                               | —           | 挂载时触发绘制入场（位于受导演编排的 [`stage`](./stage.zh.md) 内时会延迟至节拍触发）。                                                                                                                                                                                                                                                                                                                                    |
| `drawMs`        | `number`                               | `550`       | 绘制时长（毫秒）；设为 `0` 时立即显现。                                                                                                                                                                                                                                                                                                                                                                                   |
| `drawDelay`     | `number`                               | `0`         | 开始绘制前的延迟（毫秒）。                                                                                                                                                                                                                                                                                                                                                                                                |
| `fillDelay`     | `number`                               | `0.45`      | 有描边图形的非 `none` 填充色开始渐显的归一化进度（`0..1`）。                                                                                                                                                                                                                                                                                                                                                              |
| `drawEasing`    | `'linear' \| 'easeInOut' \| 'easeOut'` | `'easeOut'` | 绘制进度缓动曲线。                                                                                                                                                                                                                                                                                                                                                                                                        |
| `drawDirection` | `'normal' \| 'reverse'`                | `'normal'`  | 设为 `'reverse'` 时反转绘制方向。                                                                                                                                                                                                                                                                                                                                                                                         |
| `pen`           | `boolean`                              | `false`     | 在有描边图形的路径绘制笔尖显示瞬态发光火花（落定后自动移除，减弱动态偏好下跳过）。位于受导演编排的 [`stage`](./stage.zh.md) 内时会声明式透传（默认继承 `stage.pen`，即 `true`）；位于独立 `graph-*`（非受导演编排的 `stage` 之外）时，声明式 `enter: 'draw'` 仅透传 `drawMs`、`drawDelay`、`fillDelay`、`drawEasing` 与 `drawDirection`，不会透传 `pen`，如需独立笔尖火花请通过 `draw()` / `drawAll()` 传入 `pen: true`。 |

在 `prefers-reduced-motion: reduce` 偏好下，绘制动画会立即落定并保持完整的最终描边与填充状态。

## 实例方法与事件

<a id="instance-methods"></a>
<a id="instance-methods--events"></a>

| 成员                    | 签名                                                                                | 说明                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `svgCanvas`             | `readonly SVGSVGElement`                                                            | 底层浅层 DOM `<svg class="jam-graph-canvas">` 元素。                                                                                                                                                                                                                                                                                                                               |
| `drawableCount`         | `readonly number`                                                                   | `svgCanvas` 内可绘制非定义 SVG 目标数量（自动排除 `defs`、`marker`、`clipPath`、`mask`、`pattern`、`filter`、`symbol`）。                                                                                                                                                                                                                                                          |
| `drawProgress`          | `readonly number`                                                                   | 归一化整幅画布绘制/拖动进度（`0..1`）。                                                                                                                                                                                                                                                                                                                                            |
| `isDrawing`             | `readonly boolean`                                                                  | `play()` 或 `resume()` 正在播放绘制动画时为 `true`。                                                                                                                                                                                                                                                                                                                               |
| `draw(target, option?)` | `(target: SVGElement \| string, option?: SvgDrawOption) => SvgDrawPlayback \| null` | 对 `svgCanvas` 内的单个 SVG 子元素或选择器执行描边绘制动画。                                                                                                                                                                                                                                                                                                                       |
| `drawAll(option?)`      | `(option?: GraphScrubOptions) => SvgDrawPlayback[]`                                 | 按文档顺序交错绘制可绘制子元素（默认 `stagger: 120`），自动跳过 `defs`/`marker`/`clipPath`/`mask`/`pattern`/`filter`/`symbol` 子树。                                                                                                                                                                                                                                               |
| `seek(progress, opt?)`  | `(progress: number, option?: GraphScrubOptions) => number`                          | 无状态确定性地将全部可绘制描边拖动至 `progress`（`0..1`，不保留历史快照，停在 `1` 时仍可反向回拖）并派发 `graphprogress` 事件。                                                                                                                                                                                                                                                    |
| `rewind(options?)`      | `(options?: SvgRewindOptions) => SvgRewindHandle`                                   | 暂停活跃播放并执行 `easeInOut` 反向回擦（默认 `duration: 450`、`toProgress: 0.06`、`pen: true`），先褪去填充（`1.0 -> 0.45`）再按后进先出顺序回撤描边（`0.45 -> toProgress`）。在 `prefers-reduced-motion: reduce` 下立即 `0ms` 定位至 `toProgress ?? 0`；调用 `cancel()` 或中止 `AbortSignal` 会立即停止且不破坏 SVG DOM（随后可调用 `finish()` 或 `seek(1)` 无损恢复落定画面）。 |
| `play(option?)`         | `(option?: GraphScrubOptions) => SvgDrawPlayback[]`                                 | 从 `0` 重播整幅画布绘制（若暂停于拖动中途且未传参则平滑续播），并派发 `graphprogress` 事件。                                                                                                                                                                                                                                                                                       |
| `pause()`               | `() => void`                                                                        | 暂停正在进行的整幅画布绘制并派发 `graphprogress` 事件。                                                                                                                                                                                                                                                                                                                            |
| `resume()`              | `() => void`                                                                        | 从当前 `drawProgress` 恢复暂停的绘制（若已达 `1` 则从 `0` 重播）并派发 `graphprogress` 事件。                                                                                                                                                                                                                                                                                      |
| `finish()`              | `() => void`                                                                        | 立即完成全部活跃或拖动中的绘制、恢复原始内联 SVG 样式并派发 `graphprogress` 事件。                                                                                                                                                                                                                                                                                                 |

-   **事件 `graphprogress`：** 当 `seek()`、`rewind()`、`play()`、`pause()`、`resume()`、`finish()` 或播放帧推进整幅进度时，在 `<jam-graph>` 上派发冒泡 `CustomEvent`，`detail` 为 `{ progress, drawing, drawableCount }`。
-   **SVG 矢量自检（`jam.agent.inspectSvg`）：** 调用 `jam.agent.inspectSvg({ root, selector?, includeImage?, maxContactWidthPx?, maxPanels? })` 可同步返回基于精确 `viewBox` 坐标空间的体检清单（`{ sceneCount, scenes, motifs, anomalies }`），检测跨场景母题退化、画幅裁切、退化零尺寸分组、浅层 DOM 重复 `#id`、空间关系与文本 WCAG 对比度；传入 `includeImage: true` 时异步生成内联 `--jam-*` 令牌的纯 SVG 落定总览拼图 PNG（`contactSheet: { pngBase64, width, height, panelCount }`），全程不干扰实时 DOM。

命令式 `draw()`、`drawAll()`、`seek()` 与 `play()` 接收的 `SvgDrawOption` 键为 `{ duration?, delay?, fillDelay?, direction?, easing?, pen?, startPaused?, signal? }`（整幅助手额外支持 `{ stagger?, selector? }`），而非上表中的声明式 JAML 元素参数名（`drawMs`、`drawDelay`、`drawDirection`、`drawEasing`）。返回的每个 `SvgDrawPlayback` 句柄均暴露 `state`（`'running' | 'paused' | 'finished' | 'cancelled'`）、`progress`、`finished: Promise<'finished' | 'cancelled'>`、`pause()`、`resume()`、`seek(progress)`、`cancel()` 与 `finish()`。

## 示例

<a id="example"></a>

```javascript jaml-playground
export default {
    type: 'graph',
    viewBox: '0 0 320 140',
    styles: ['css(max-width:20rem)'],
    components: [
        {
            type: 'graph-rect',
            id: 'box',
            x: 20,
            y: 36,
            width: 112,
            height: 68,
            rx: 12,
            fill: 'var(--jam-color-surface-higher)',
            stroke: 'var(--jam-color-primary-default)',
            strokeWidth: 2,
            enter: 'draw',
            drawMs: 500
        },
        {
            type: 'graph-path',
            id: 'arc',
            d: 'M 132 70 C 176 70, 176 70, 212 70',
            fill: 'none',
            stroke: 'var(--jam-color-secondary-default)',
            strokeWidth: 2.5,
            enter: 'draw',
            drawMs: 420,
            drawDelay: 250
        },
        {
            type: 'graph-circle',
            id: 'target',
            cx: 248,
            cy: 70,
            r: 28,
            fill: 'var(--jam-color-primary-subtle)',
            stroke: 'var(--jam-color-primary-default)',
            strokeWidth: 2,
            enter: 'draw',
            drawMs: 420,
            drawDelay: 480
        }
    ]
};
```

若需要为矢量绘图叠加自动聚焦镜头与同步旁白字幕，请将 `graph` 置于 [`stage`](./stage.zh.md) 内并配合 [JAMLL 导演提示](../Plugins/markdown.zh.md#jamll-director-cues)使用。
