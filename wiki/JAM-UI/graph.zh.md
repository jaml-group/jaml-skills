# graph

[English](graph.md)

**类型：** `"graph"`（`GuavaGraph`，`<jam-graph>`）与 `"graph-<tag>"` SVG 子元素

当需要在 JAML 中编写矢量插图、原理示意图、标注叠加层或逐笔绘制的动态图形时，使用 `graph`。与普通 HTML 包装容器不同，`GuavaGraph` 在浅层 DOM（light DOM）中托管 `<svg class="jam-graph-canvas">`，因此 `<defs>`、`<marker>`、`url(#id)` 引用、`getBBox()` 以及 Jam-UI 主题 CSS 变量均可在嵌套的 `graph-*` 子元素间正常工作，不受 Shadow DOM `<slot>` 限制。

## 参数

<a id="parameters"></a>

| 参数                  | 类型                                 | 默认值    | 说明                                                                     |
| --------------------- | ------------------------------------ | --------- | ------------------------------------------------------------------------ |
| `viewBox`             | `string`                             | `""`      | SVG 坐标空间，例如 `"0 0 640 360"`。                                     |
| `preserveAspectRatio` | `string`                             | `""`      | SVG 对齐与缩放策略，例如 `"xMidYMid meet"`。                             |
| `width`               | `string \| number`                   | `""`      | 透传给 `<svg class="jam-graph-canvas">` 的显式宽度属性。                 |
| `height`              | `string \| number`                   | `""`      | 透传给 `<svg class="jam-graph-canvas">` 的显式高度属性。                 |
| `look`                | `'crisp' \| 'sketch' \| 'blueprint'` | `'crisp'` | 画布视觉风格（`'sketch'` 会在 `<defs>` 中注入细腻的手绘 SVG 置换滤镜）。 |

`GuavaGraph` 继承 `AbstractElement` 的全部通用参数（`id`、`class`、`style`、`styles`、`vars`、`showIf`、`attrs` 及生命周期回调）。

## SVG 子元素（`graph-<tag>`）

<a id="child-svg-elements-graph-tag"></a>

在 `graph`（或直接位于 [`stage-scene`](./stage.zh.md#zero-coordinate-storytelling-and-poc-primitives)）内部使用 `type: 'graph-<tag>'` 声明 SVG 节点。元素会在 SVG 命名空间（`http://www.w3.org/2000/svg`）中创建，并直接挂载到父级 SVG 画布（或父级 `<g>`/`<defs>`）内。

-   **白名单标签：** `svg`、`g`、`defs`、`symbol`、`use`、`path`、`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`text`、`tspan`、`textPath`、`marker`、`linearGradient`、`radialGradient`、`stop`、`clipPath`、`mask`、`pattern`、`filter`、`feGaussianBlur`、`feOffset`、`feDropShadow`、`feMerge`、`feMergeNode`、`feTurbulence`、`feDisplacementMap`、`title`、`desc`。`script`、`foreignObject`、`iframe`、`image`、`animate` 等非白名单标签会被拒绝并抛出 `TypeError`。
-   **属性与绑定：** SVG 表现属性既可直接写在顶层（支持驼峰或短横线形式，如 `strokeWidth`、`strokeDasharray`、`textAnchor`、`d`、`cx`、`cy`、`r`、`fill`、`stroke`），也可放在 `attrs` 中。区分大小写的 SVG 属性（`viewBox`、`preserveAspectRatio`、`refX`、`refY`、`markerWidth`、`gradientUnits`、`stdDeviation`、`baseFrequency`、`numOctaves`、`xChannelSelector`、`yChannelSelector` 等）会保留原始大小写；`textContent` 用于设置 `<text>`/`<tspan>` 文本；响应式 `'{{...}}'` 绑定会原地更新属性。
-   **URI 与事件安全：** 匹配 `^on[A-Za-z]` 的字符串属性会抛出 `TypeError`（函数值通过框架事件助手绑定，`null`/`undefined` 会被忽略）；`href`/`xlink:href` 在校验前先去除 ASCII 控制字符与空白，拒绝 `javascript:`、`vbscript:` 及非位图 `data:` URI（如 `data:text/html`、`data:application/xhtml+xml`、`data:image/svg+xml`）；`<use>` 仅允许本地 `#id` 片段引用。
-   **主题自适应配色与语义 `tone`：** 优先使用 Jam-UI CSS 变量（`var(--jam-color-primary-default)`、`var(--jam-color-fg-default)`、`var(--jam-color-surface-default)`、`var(--jam-color-outline-default)`）或语义 `tone` 简写（`'primary'`、`'crimson'`/`'danger'`、`'forest'`/`'success'`、`'amber'`/`'warning'`、`'ocean'`/`'info'`、`'violet'`、`'warm'`、`'slate'`/`'neutral'`），避免硬编码十六进制色值，以确保亮/暗主题自动适配。

## 内置矢量插图母题（`graph-motif`）

<a id="built-in-vector-motifs-graph-motif"></a>

在 `stage-scene` 或 `graph` 中使用 `type: 'graph-motif'` 直接放置多笔画矢量插图；元素严格展开为白名单 SVG 几何图形，并支持配合笔尖火花逐笔绘制：

| 参数             | 类型                                                                                                                 | 说明                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `name` / `motif` | `string`                                                                                                             | 内置母题名称（未知名称会自动降级为圆角徽章而不报错）。      |
| `at`             | `'left' \| 'center' \| 'right' \| 'top' \| 'bottom' \| 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `stage-scene`（`0 0 360 210` 坐标系）内的零坐标语义槽位。   |
| `x`、`y`         | `number`                                                                                                             | 可选的显式 SVG 坐标（覆盖 `at`）。                          |
| `scale` / `size` | `number`                                                                                                             | 可选的等比缩放倍率（或相对 `120×120` 画板的目标像素尺寸）。 |
| `tone`、`accent` | `string`                                                                                                             | 语义主色调与辅助强调色调。                                  |
| `label`          | `string`                                                                                                             | 可选的底部居中说明文字。                                    |

内置 29 个矢量母题：`cottage`、`cabin-oak`、`hooded-hero`、`wolf`、`woodsman`、`pine-cluster`、`oak`、`wildflowers`、`lantern-star`、`mountain`、`sun-moon`、`cloud`、`heart`、`basket`、`castle`、`path-sign`、`server`、`database`、`cloud-infra`、`browser-win`、`mobile-app`、`brain-ai`、`rocket`、`shield`、`user-avatar`、`queue`、`terminal-box`、`sparkline-card`、`sparkles`。

## 逐笔绘制入场动画（`enter: 'draw'`）

<a id="draw-in-animation-enter-draw"></a>

任意可绘制的 `graph-*` 子元素（`path`、`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`text`、`graph-motif` 或 `<g>` 分组）均支持描边绘制入场：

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
