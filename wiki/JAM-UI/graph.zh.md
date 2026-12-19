# graph

[English](graph.md)

**类型：** `"graph"`（`GuavaGraph`，`<jam-graph>`）与 `"graph-<tag>"` SVG 子元素

当需要在 JAML 中编写矢量插图、原理示意图、标注叠加层或逐笔绘制的动态图形时，使用 `graph`。与普通 HTML 包装容器不同，`GuavaGraph` 在浅层 DOM（light DOM）中托管 `<svg class="jam-graph-canvas">`，因此 `<defs>`、`<marker>`、`url(#id)` 引用、`getBBox()` 以及 Jam-UI 主题 CSS 变量均可在嵌套的 `graph-*` 子元素间正常工作，不受 Shadow DOM `<slot>` 限制。

## 参数

<a id="parameters"></a>

| 参数                  | 类型                  | 默认值    | 说明                                                                     |
| --------------------- | --------------------- | --------- | ------------------------------------------------------------------------ |
| `viewBox`             | `string`              | `""`      | SVG 坐标空间，例如 `"0 0 640 360"`。                                     |
| `preserveAspectRatio` | `string`              | `""`      | SVG 对齐与缩放策略，例如 `"xMidYMid meet"`。                             |
| `width`               | `string \| number`    | `""`      | 透传给 `<svg class="jam-graph-canvas">` 的显式宽度属性。                 |
| `height`              | `string \| number`    | `""`      | 透传给 `<svg class="jam-graph-canvas">` 的显式高度属性。                 |
| `look`                | `'crisp' \| 'sketch'` | `'crisp'` | 画布视觉风格（`'sketch'` 会在 `<defs>` 中注入细腻的手绘 SVG 置换滤镜）。 |

`GuavaGraph` 继承 `AbstractElement` 的全部通用参数（`id`、`class`、`style`、`styles`、`vars`、`showIf`、`attrs` 及生命周期回调）。

## SVG 子元素（`graph-<tag>`）

<a id="child-svg-elements-graph-tag"></a>

在 `graph`（或直接位于 [`stage-scene`](./stage.zh.md#zero-coordinate-storytelling-and-poc-primitives)）内部使用 `type: 'graph-<tag>'` 声明 SVG 节点。所有 `graph-*` 类型均严格在 SVG 命名空间（`http://www.w3.org/2000/svg`）中创建，并直接挂载到父级 SVG 画布（或父级 `<g>`/`<defs>`）内。

-   **白名单标签：** `svg`、`g`、`defs`、`symbol`、`use`、`path`、`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`text`、`tspan`、`textPath`、`marker`、`linearGradient`、`radialGradient`、`stop`、`clipPath`、`mask`、`pattern`、`filter`、`feGaussianBlur`、`feOffset`、`feDropShadow`、`feMerge`、`feMergeNode`、`feTurbulence`、`feDisplacementMap`、`title`、`desc`。`script`、`foreignObject`、`iframe`、`image`、`animate` 等非白名单标签会被拒绝并抛出 `TypeError`。
-   **属性与绑定：** SVG 表现属性既可直接写在顶层（支持驼峰或短横线形式，如 `strokeWidth`、`strokeDasharray`、`textAnchor`、`d`、`cx`、`cy`、`r`、`fill`、`stroke`），也可放在 `attrs` 中。区分大小写的 SVG 属性（`viewBox`、`preserveAspectRatio`、`refX`、`refY`、`markerWidth`、`gradientUnits`、`stdDeviation`、`baseFrequency`、`numOctaves`、`xChannelSelector`、`yChannelSelector` 等）会保留原始大小写；`textContent` 用于设置 `<text>`/`<tspan>` 文本；响应式 `'{{...}}'` 绑定会原地更新属性。
-   **URI 与事件安全：** 匹配 `^on[A-Za-z]` 的字符串属性会抛出 `TypeError`（函数值通过框架事件助手绑定，`null`/`undefined` 会被忽略）；`href`/`xlink:href` 在校验前先去除 ASCII 控制字符与空白，拒绝 `javascript:`、`vbscript:` 及非位图 `data:` URI，并将所有白名单 SVG 标签上的非空引用限定为本地 `#id` 片段。
-   **主题自适应配色、语义 `tone` 与分层涂色：** 优先使用 Jam-UI CSS 变量（`var(--jam-color-primary-default)`、`var(--jam-color-fg-default)`、`var(--jam-color-surface-default)`、`var(--jam-color-outline-default)`）、HSL 色彩或语义 `tone` 简写（`'primary'`、`'crimson'`/`'danger'`、`'forest'`/`'success'`、`'amber'`/`'warning'`、`'ocean'`/`'info'`、`'violet'`、`'warm'`、`'slate'`/`'neutral'`），避免硬编码十六进制色值，以确保亮/暗主题自然适配。在非文本图形上，`tone` 默认应用面向示意图的 `stroke-width: 2.5` 描边与半透明淡彩填充（`fill-opacity: 0.20`–`0.24`，`slate`/`neutral` 为 `0.9`）；绘制层次更丰富的插图时，可直接用显式 `fill`（含通过 `graph-defs` + `graph-linearGradient`/`graph-radialGradient` + `graph-stop` 定义的 `url(#grad-id)` 渐变）、更高 `fillOpacity`（`0.85`–`1`）、`stroke: 'none'`（背景与阴影可配 `pen: false`）以及有层次的 `strokeWidth` 覆盖默认样式。通过 `@set` 修改 `tone` 仅更新由 `tone` 托管的描边、填充与填充透明度，始终尊重作者显式覆盖的属性。

## 逐笔绘制入场动画（`enter: 'draw'`）

<a id="draw-in-animation-enter-draw"></a>

任意可绘制的 `graph-*` 子元素（`path`、`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`text` 或 `<g>` 分组）均支持描边绘制入场（位于 `<defs>`、`<marker>`、`<clipPath>`、`<mask>`、`<pattern>` 内的定义图形会自动跳过）：

| 选项            | 类型                                   | 默认值      | 说明                                                                                                       |
| --------------- | -------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `enter`         | `'draw'`                               | —           | 挂载时触发描边绘制入场（位于受导演编排的 [`stage`](./stage.zh.md) 内时会延迟至节拍触发）。                 |
| `drawMs`        | `number`                               | `550`       | 描边绘制时长（毫秒）；设为 `0` 时立即显现。                                                                |
| `drawDelay`     | `number`                               | `0`         | 开始绘制前的延迟（毫秒）。                                                                                 |
| `fillDelay`     | `number`                               | `0.45`      | 非 `none` 填充色开始渐显的归一化进度（`0..1`）。                                                           |
| `drawEasing`    | `'linear' \| 'easeInOut' \| 'easeOut'` | `'easeOut'` | 描边进度缓动曲线。                                                                                         |
| `drawDirection` | `'normal' \| 'reverse'`                | `'normal'`  | 设为 `'reverse'` 时反转绘制方向。                                                                          |
| `pen`           | `boolean`                              | `false`     | 在路径绘制笔尖显示瞬态发光火花（位于 `stage` 内时默认为 `true`，落定后自动移除，减弱动态偏好下自动关闭）。 |

在 `prefers-reduced-motion: reduce` 偏好下，绘制动画会立即落定并保持完整的最终描边与填充状态。

## 实例方法

<a id="instance-methods"></a>

| 成员                    | 签名                                                                                      | 说明                                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `svgCanvas`             | `readonly SVGSVGElement`                                                                  | 底层浅层 DOM `<svg class="jam-graph-canvas">` 元素。                                                                         |
| `draw(target, option?)` | `(target: SVGElement \| string, option?: SvgDrawOption) => SvgDrawPlayback \| null`       | 对 `svgCanvas` 内的单个 SVG 子元素或选择器执行描边绘制动画。                                                                 |
| `drawAll(option?)`      | `(option?: SvgDrawOption & { stagger?: number; selector?: string }) => SvgDrawPlayback[]` | 按文档顺序交错绘制可绘制子元素（默认 `stagger: 120`），自动跳过 `<defs>`/`<marker>`/`<clipPath>`/`<mask>`/`<pattern>` 子树。 |

返回的每个 `SvgDrawPlayback` 句柄均暴露 `state`（`'running' | 'paused' | 'finished' | 'cancelled'`）、`progress`、`finished: Promise<'finished' | 'cancelled'>`、`pause()`、`resume()`、`cancel()` 与 `finish()`。

## 示例

<a id="example"></a>

```javascript jaml-playground
export default {
    type: 'graph',
    viewBox: '0 0 320 140',
    styles: ['css(width:20rem;max-width:100%;height:auto;display:block)'],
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
