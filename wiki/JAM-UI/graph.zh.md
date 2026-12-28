# graph

[English](graph.md)

**类型：** `"graph"`（`GuavaGraph`，`<jam-graph>`）与 `"graph-<tag>"` SVG 子元素

当需要在 JAML 中编写矢量插图、原理示意图、标注叠加层或逐笔绘制的动态图形时，使用 `graph`。与普通 HTML 包装容器不同，`GuavaGraph` 在浅层 DOM（light DOM）中托管 `<svg class="jam-graph-canvas">`，因此 `<defs>`、`<marker>`、`url(#id)` 引用、`getBBox()` 以及 Jam-UI 主题 CSS 变量均可在嵌套的 `graph-*` 子元素间正常工作，不受 Shadow DOM `<slot>` 限制。

## 参数

<a id="parameters"></a>

| 参数                  | 类型                                            | 默认值      | 说明                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------- | ----------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `viewBox`             | `string`                                        | `""`        | SVG 坐标空间，例如 `"0 0 640 360"`。有效的四元数值会自动在 `<jam-graph>` 上写入 `--jam-graph-aspect: <w> / <h>`，使 `:host` 以 `display: block; width: 100%; aspect-ratio: var(--jam-graph-aspect, auto)` 自动按比例铺满容器宽度。                                                                                                                                                             |
| `preserveAspectRatio` | `string`                                        | `""`        | SVG 对齐与缩放策略，例如 `"xMidYMid meet"`。                                                                                                                                                                                                                                                                                                                                                   |
| `width`               | `string \| number`                              | `""`        | 显式覆盖宿主与 `<svg class="jam-graph-canvas">` 的宽度（CSS 长度或像素数值）。                                                                                                                                                                                                                                                                                                                 |
| `height`              | `string \| number`                              | `""`        | 显式覆盖宿主与 `<svg class="jam-graph-canvas">` 的高度（CSS 长度或像素数值）。                                                                                                                                                                                                                                                                                                                 |
| `look`                | `'crisp' \| 'sketch'`                           | `'crisp'`   | 滤镜模式（`'sketch'` 会在 `<defs>` 中注入 `feTurbulence` + `feDisplacementMap` 置换滤镜）。                                                                                                                                                                                                                                                                                                    |
| `panZoom`             | `boolean`                                       | `false`     | 可选交互式平移与缩放开关，由 `PearPanNZoom`（`panMode: 'transform'`）驱动。默认 `false`，保证小型内联图形保持静态且不裁切（`overflow: visible`）；设为 `true` 时以 `.jam-graph-world` 包裹 `<svg class="jam-graph-canvas">`（保持 `svgCanvas` 引用不变），暴露 `.pnz` 与 `.resetView(duration?)`，并设置 `overscroll-behavior-x: contain; overscroll-behavior-y: auto`（全屏时为 `contain`）。 |
| `wheelPolicy`         | `'focused' \| 'always' \| 'modifier' \| 'none'` | `'focused'` | 启用 `panZoom` 时的滚轮/触控板接管策略（与 `stage` 一致）。最近的祖先 `[jam-wheel-policy]` 会覆盖实例策略（例如对话流中的 `'modifier'`、独立停靠区中的 `'always'`），全屏始终强制为 `'always'`。                                                                                                                                                                                               |
| `wheelInput`          | `'auto' \| 'mouse' \| 'touchpad'`               | `'auto'`    | 启用 `panZoom` 时的滚轮识别模式（`'touchpad'` 为平移优先：无修饰键滚轮与双指滚动执行平移，捏合或 `Ctrl`/`Cmd`+滚轮缩放）。最近的祖先 `[jam-wheel-input]` 会覆盖实例配置。                                                                                                                                                                                                                      |
| `minScale`            | `number`                                        | `0.25`      | 启用 `panZoom` 时的最小缩放比例。                                                                                                                                                                                                                                                                                                                                                              |
| `maxScale`            | `number`                                        | `5`         | 启用 `panZoom` 时的最大缩放比例。                                                                                                                                                                                                                                                                                                                                                              |

`GuavaGraph` 继承 `AbstractElement` 的全部通用参数（`id`、`class`、`style`、`styles`、`vars`、`showIf`、`attrs` 及生命周期回调）。

## 独立 `graph` 与 `stage` 的选型

<a id="choosing-standalone-graph-vs-stage"></a>

按场景需求选择最轻量的呈现方式：

1. **独立 `graph`（静态或可选 `panZoom: true`）：** 直接在 `text jamll-artifact` 或 `text jamll-content` 中输出 `{ type: 'graph', viewBox: '0 0 W H' }`，无需套用 `stage` 或编写 `@say`/`@cam`/`@beat`。`viewBox` 会自动写入 `--jam-graph-aspect` 并通过 `:host { display: block; width: 100%; aspect-ratio: var(--jam-graph-aspect, auto); }` 按原比例自适应填满容器宽度、零 HUD 干扰，同时支持 `look: 'crisp' | 'sketch'`、可选 `enter: 'draw'` 以及显式 `width`/`height` 覆写。若大型独立矢量插图需要拖拽/捏合/双指平移缩放以检视细节，可直接开启 `panZoom: true`（默认 `false`，小图仍保持静态且不裁切；嵌套在 `stage` 内的 `graph` 不要再开启 `panZoom: true`，由 `stage` 统一接管相机）。
2. **无节拍 `stage` 配 `hud: false`（混排 HTML/SVG 平移缩放，零控制栏）：** 当需要平移与缩放包含卡片、连线与 `graph` 的多元素画布、但不需要字幕或播控条时，使用 `{ type: 'stage', width, height, hud: false }`（`wheelPolicy` 默认 `'focused'`，可由外层 `jam-wheel-policy` / `jam-wheel-input` 属性覆盖并在全屏自动切为 `'always'`，且非全屏设置 `overscroll-behavior-x: contain; overscroll-behavior-y: auto` 以保持纵向滚动链并避免横向轻扫触发浏览器前进/后退），彻底隐藏 `.jam-stage-presenter-hud`（`subtitleInset === 0`）。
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
-   **样式与可选语义 `tone`：** 可直接使用任意标准 SVG 样式——Jam-UI CSS 主题变量（`var(--jam-color-primary-default)`、`var(--jam-color-fg-default)`、`var(--jam-color-surface-default)`、`var(--jam-color-outline-subtle)`）与现代 CSS 颜色函数（`color-mix(...)`、`light-dark(...)`，经 URI 安全校验后自动路由至 `style.fill` / `style.stroke`）会自动适配亮/暗主题，`graph-text`/`graph-tspan` 同时接受 `textContent` 与 `text` 别名（`textContent` 优先），而字面 CSS 颜色（HSL、RGB、十六进制）在亮/暗模式下保持固定。可选的 `tone` 简写（`'primary'`、`'crimson'`/`'danger'`、`'forest'`/`'success'`、`'amber'`/`'warning'`、`'ocean'`/`'info'`、`'violet'`、`'warm'`、`'slate'`/`'neutral'`）按标签提供主题自适应默认值：`text`/`tspan` 仅设置 `fill`；`line`/`polyline` 设置 `stroke`（`stroke-width: 2.5`）与 `fill: 'none'`；其余几何图形设置 `stroke`（`stroke-width: 2.5`，圆头圆角连接）及半透明填充（`fill-opacity: 0.20`–`0.24`，`slate`/`neutral` 为 `0.9`）；任何显式指定的 `fill`、`fillOpacity`、`stroke` 或 `strokeWidth` 均优先生效（包括在 `@set` 修改 `tone` 时）。

## 紧凑 JAMLL 图形数据行

<a id="compact-jamll-graph-data-lines"></a>

在 JAMLL 围栏块（`text jamll-artifact`、`text jamll-content`、`text jamll-playground` 或 `text jamll-patch`）中，`graph`、`stage-scene` 及 SVG 容器父级（`graph-g`、`graph-defs`、`graph-clipPath`、`graph-mask`、`graph-symbol`、`graph-pattern`、`graph-marker`、`graph-filter`）——以及面向图形容器的 `@replace <ref>` 与 `@insert before|after|into <ref>` 补丁指令——均支持缩进的 `| ` 严格 JSON **位置元组数据行**，且可与常规元素记录及 `@say`/`@beat`/`@cam`/`@reveal` 导演提示自由混排。图形数据行直接作为字面 JSON 解析（绕过 JavaScript 求值），逐行流式挂载并展开为原生 `graph-*` SVG 子元素，完整支持 `ref`、`id`、`enter: 'draw'`、`tone`、`jamll-patch`（`@set`、`@replace`、`@insert`、`@data <ref> append|replace`）以及 `jam.agent.inspectSvg()`，可将矢量绘图 token 消耗压缩至低于同等原生 `<svg>`。

| 元组格式                                                                                 | 展开目标                                                                        | 说明                                                                                                                            |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `\| ["rect", x, y, width, height, paintOrOpts?]`                                         | `graph-rect`                                                                    | 有限数字；`width`/`height >= 0`。                                                                                               |
| `\| ["circle", cx, cy, r, paintOrOpts?]`                                                 | `graph-circle`                                                                  | 有限数字；`r >= 0`。                                                                                                            |
| `\| ["ellipse", cx, cy, rx, ry, paintOrOpts?]`                                           | `graph-ellipse`                                                                 | 有限数字；`rx`/`ry >= 0`。                                                                                                      |
| `\| ["line", x1, y1, x2, y2, paintOrOpts?]`                                              | `graph-line`                                                                    | 有限数字。                                                                                                                      |
| `\| ["path", d, paintOrOpts?]`                                                           | `graph-path`                                                                    | 非空 SVG 路径 `d` 字符串。                                                                                                      |
| `\| ["polygon", points, paintOrOpts?]` / `\| ["polyline", points, paintOrOpts?]`         | `graph-polygon` / `graph-polyline`                                              | 非空 `"x,y ..."` 字符串或 `[[x, y], ...]` 坐标对数组。                                                                          |
| `\| ["text", x, y, textContent, paintOrOpts?]`                                           | `graph-text`                                                                    | 字符串或有限数字 `textContent`。                                                                                                |
| `\| ["use", "#id", x?, y?, paintOrOpts?]`                                                | `graph-use`                                                                     | 仅限本地 `#id` 片段；支持 2–5 项（`["use", "#id", opts]` 或 `["use", "#id", x, y, paintOrOpts?]`）。                            |
| `\| ["arrow", x1, y1, x2, y2, paintOrOpts?]`                                             | `graph-arrow`                                                                   | 基于 Lychee 的 SVG 箭头，支持 `tone`、`stroke`、`enter: "draw"` 等。                                                            |
| `\| ["dots", [[cx, cy, r?, fillOpacity?], ...], paintOrOpts?]`                           | 多个 `graph-circle`（`opts` 含 `ref`/`id` 时包一层 `graph-g`）                  | 默认半径为 `opts.r ?? 2`；提供 `ref`/`id` 时整体作为可补丁分组挂载。                                                            |
| `\| ["lines", [[x1, y1, x2, y2], ...], paintOrOpts?]`                                    | 多个 `graph-line`（`opts` 含 `ref`/`id` 时包一层 `graph-g`）                    | 适合多条平行线段复用描边与裁切属性。                                                                                            |
| `\| ["diamond", cx, cy, rx, ry, paintOrOpts?]`                                           | `graph-polygon`                                                                 | 以 `(cx, cy)` 为中心、半轴为 `(rx, ry)` 的四顶点菱形。                                                                          |
| `\| ["diamonds", [[cx, cy, rx, ry?, opacity?], ...], paintOrOpts?]`                      | 多个 `graph-polygon`（`opts` 含 `ref`/`id` 时包一层 `graph-g`）                 | `ry` 默认等于 `rx`。                                                                                                            |
| `\| ["star", cx, cy, rOuter, rInner, points?, paintOrOpts?]`                             | `graph-polygon`                                                                 | 正星形多边形；`points` 默认为 `4`（支持 `3..32` 的整数）。                                                                      |
| `\| ["stars", [[cx, cy, rOuter, rInner, opacity?, points?], ...], paintOrOpts?]`         | 多个 `graph-polygon`（`opts` 含 `ref`/`id` 时包一层 `graph-g`）                 | 批量绘制星芒/闪光；`points` 默认为 `4`。                                                                                        |
| `\| ["scatter", "dots"\|"stars", seed, count, [x, y, w, h], [rMin, rMax], paintOrOpts?]` | `count` 个确定性圆点或四角星（含 `ref`/`id` 时包一层 `graph-g`）                | 基于 Mulberry32 确定性伪随机数（同种子输出完全一致）；`count` 上限 `1..200`。                                                   |
| `\| ["mirror", axisX, childOrList, paintOrOpts?]` / `["mirrorY", axisY, ...]`            | `graph-g` + 镜像 `graph-g`（`translate(2*axis 0) scale(-1 1)` / `scale(1 -1)`） | 只需编写单侧几何体，镜像副本自动剥离 `ref`/`id` 杜绝重名；亦支持在 `opts` 中内联 `mirrorX`/`mirrorY`。                          |
| `\| ["clip", id, childTuple, opts?]`                                                     | `graph-clipPath` + 子图元                                                       | 在 `graph-defs` 中单行声明 `<clipPath>`（如 `["clip", "bg", ["rect", 0, 0, 800, 500, {"rx": 18}]]`）。                          |
| `\| ["linearGradient", id, "x1 y1 x2 y2", stops, opts?]`                                 | `graph-linearGradient` + `graph-stop`                                           | `stops` 支持扁平色标串 `"0%:color 50%:color@0.5 100%:color"` 或 `[[offset, color, opacity?], ...]` 数组；坐标支持串或四元数组。 |
| `\| ["radialGradient", id, "cx cy r", stops, opts?]`                                     | `graph-radialGradient` + `graph-stop`                                           | 支持 3 项（`cx cy r`）或 5 项（`cx cy r fx fy`）坐标以及扁平色标串或数组。                                                      |
| `\| ["blur", id, stdDeviation, opts?]`                                                   | `graph-filter` + `graph-feGaussianBlur`                                         | `stdDeviation` 支持非负数值或 `"x y"` 双值字符串；`opts` 作用于 `<filter>`。                                                    |
| `\| ["<safeTag>", paintOrOpts?]`                                                         | `graph-<safeTag>`                                                               | 其余白名单 SVG 标签的通用写法（如 `feDropShadow`、`title`、`desc`、`stop`）。                                                   |

### 紧凑画笔串、短选项键与补丁直写元组

<a id="compact-paint-strings-short-option-keys-and-direct-patch-tuples"></a>

-   **紧凑画笔串（`"fill[@op]|stroke[@op]|sw"`）：** 凡支持尾部 `paintOrOpts` 的图形、宏或批量元组，均可直接传入 `"fill[@op]|stroke[@op]|sw"` 字符串（如 `"url(#gold)|hsl(40 67% 29%)|1"`，或仅描边 `"|hsl(0 0% 100%)@0.42|2"`），或在 `opts` 对象中通过 `"p"` 键与 `ref`、`rx`、`enter` 等共存。显式键优先于 `"p"`，且括号感知切分会完整保留 `hsl(...)` / `var(...)` 中的空格。
-   **短 `opts` 别名键：** 元组 `opts` 对象在兼容完整驼峰 SVG 属性名的同时支持以下短键：`f`（`fill`）、`fo`（`fillOpacity`）、`s`（`stroke`）、`so`（`strokeOpacity`）、`sw`（`strokeWidth`）、`op`（`opacity`）、`cap`（`strokeLinecap`）、`join`（`strokeLinejoin`）、`dash`（`strokeDasharray`）、`clip`（`clipPath`）、`tr`（`transform`）、`anchor`（`textAnchor`）、`fs`（`fontSize`）、`fw`（`fontWeight`）、`ls`（`letterSpacing`）、`ff`（`fontFamily`）及 `p`（画笔串）。
-   **`jamll-patch` 直写图形元组：** 当目标父级为 `graph`、`stage-scene` 或 SVG 容器时，`@replace <ref>`（结果须展开为单个元素，如单个图形、`mirror` 分组或带 `ref` 的批量分组）与 `@insert before|after|into <ref>` 可直接缩进书写 `| [...]` 图形元组，无需退回冗长的 `{ type: 'graph-...' }` 对象。`@replace` 会严格拒绝展开为多个元素的批量元组及非图形容器父级。

与选项/表格数据行剥离不支持键并打印警告不同，`graph` 数据行采用**严格校验**（抛出 `JamllDataError`）：拒绝非数组行、非白名单标签（`script`、`foreignObject`、`iframe`、`image`、`animate`）、任意 `on*` 事件属性、原型与生命周期键（`__proto__`、`innerHTML`、`components`、`vars`、`type`）、非本地 `href` 或外部 `url(...)` 引用（包括画笔串与扁平色标串内）、错误元组长度、越界透明度或 `scatter` 数量以及非有限或负尺寸数值。

### 紧凑绘图编写规范

<a id="compact-authoring-practices"></a>

将数据行与以下四条结构习惯配合使用，可同时压低首轮输出 token 并让后续局部修订更精准：

1. **在 `graph-g` 上提取共享样式并善用画笔串：** 将共用的 `fill`/`stroke`/`strokeWidth` 提升到外层 `{ type: 'graph-g', ... }`，单图元优先采用 `"fill[@op]|stroke[@op]|sw"` 与扁平渐变色标串。
2. **用对称与过程式宏替代手算坐标：** 对称结构只写一侧并交给 `mirror`/`mirrorY`（或内联 `mirrorX`/`mirrorY`）；菱形宝石用 `diamond`/`diamonds`，星芒用 `star`/`stars`，背景星尘用确定性种子 `scatter`（后续改种子只需一行 `@data <ref> replace`）。
3. **首版即为关键图层分配语义 `ref`：** 在首轮产物中为主要图形或分组标注清晰 `ref`（如 `blade`、`wings`、`sparkles`），后续改动即可直接在 `@replace`、`@insert`、`@set` 或 `@data <ref> replace` 中使用 `| [...]` 精准修补，无需整图重写。
4. **用 `@declare` 工厂复用多图元母题：** 多分镜故事中的重复角色、道具或图标通过 `@declare function ...` 返回 `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }` 统一复用。

```text jamll-artifact
{ type: 'graph', ref: 'badge-emblem', viewBox: '0 0 320 140' }
  { type: 'graph-defs' }
    | ["clip", "emblem-clip", ["rect", 16, 16, 288, 108, {"rx": 14}]]
    | ["linearGradient", "emblem-gold", "0% 0% 100% 100%", "0%:hsl(45 100% 89%) 100%:hsl(41 67% 34%)"]
    | ["blur", "emblem-shadow", 3]
  { type: 'graph-g', clipPath: 'url(#emblem-clip)' }
    | ["rect", 16, 16, 288, 108, "var(--jam-color-surface-higher)|var(--jam-color-outline-subtle)|1.5"]
    | ["mirror", 160, [["path", "M 160 28 L 256 70 L 160 112 Z"]], {"ref": "shield", "p": "url(#emblem-gold)|hsl(40 67% 29%)|1", "enter": "draw", "drawMs": 420}]
    | ["diamond", 160, 70, 14, 18, {"ref": "gem", "p": "hsl(0 66% 47%)|hsl(45 100% 89%)@0.7|1"}]
    | ["scatter", "stars", 42, 6, [32, 24, 256, 92], [4, 7], {"ref": "sparkles", "f": "hsl(43 88% 69%)"}]
```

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
