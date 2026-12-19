# graph

[中文](graph.zh.md)

**Type:** `"graph"` (`GuavaGraph`, `<jam-graph>`) and `"graph-<tag>"` SVG child elements

Use `graph` when authoring vector illustrations, schematic diagrams, callout overlays, or stroke-animated drawings in JAML. Unlike ordinary HTML wrappers, `GuavaGraph` hosts a light-DOM `<svg class="jam-graph-canvas">` so SVG `<defs>`, `<marker>`, `url(#id)` paint servers, `getBBox()`, and Jam-UI theme CSS custom properties work across nested `graph-*` children without Shadow DOM `<slot>` barriers.

## Parameters

| Param                 | Type                                 | Default   | Description                                                                                      |
| --------------------- | ------------------------------------ | --------- | ------------------------------------------------------------------------------------------------ |
| `viewBox`             | `string`                             | `""`      | SVG coordinate space, e.g. `"0 0 640 360"`.                                                      |
| `preserveAspectRatio` | `string`                             | `""`      | SVG alignment and meet/slice policy, e.g. `"xMidYMid meet"`.                                     |
| `width`               | `string \| number`                   | `""`      | Explicit width attribute forwarded to `<svg class="jam-graph-canvas">`.                          |
| `height`              | `string \| number`                   | `""`      | Explicit height attribute forwarded to `<svg class="jam-graph-canvas">`.                         |
| `look`                | `'crisp' \| 'sketch' \| 'blueprint'` | `'crisp'` | Visual aesthetic (`'sketch'` injects a subtle hand-drawn SVG displacement filter into `<defs>`). |

`GuavaGraph` inherits standard `AbstractElement` params (`id`, `class`, `style`, `styles`, `vars`, `showIf`, `attrs`, lifecycle callbacks).

## Child SVG elements (`graph-<tag>`)

Author SVG nodes inside a `graph` (or directly inside a [`stage-scene`](./stage.md#zero-coordinate-storytelling-and-poc-primitives)) using `type: 'graph-<tag>'`. Elements are created in the SVG namespace (`http://www.w3.org/2000/svg`) and appended directly into the parent SVG canvas (or parent `<g>`/`<defs>`).

-   **Allowed tags:** `svg`, `g`, `defs`, `symbol`, `use`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `text`, `tspan`, `textPath`, `marker`, `linearGradient`, `radialGradient`, `stop`, `clipPath`, `mask`, `pattern`, `filter`, `feGaussianBlur`, `feOffset`, `feDropShadow`, `feMerge`, `feMergeNode`, `feTurbulence`, `feDisplacementMap`, `title`, `desc`. Disallowed tags such as `script`, `foreignObject`, `iframe`, `image`, or `animate` are rejected with a `TypeError`.
-   **Attributes & bindings:** Supply SVG presentation attributes either as top-level camelCase/kebab-case keys (`strokeWidth`, `strokeDasharray`, `textAnchor`, `d`, `cx`, `cy`, `r`, `fill`, `stroke`) or inside `attrs`. Case-sensitive SVG attributes (`viewBox`, `preserveAspectRatio`, `refX`, `refY`, `markerWidth`, `gradientUnits`, `stdDeviation`, `baseFrequency`, `numOctaves`, `xChannelSelector`, `yChannelSelector`, etc.) preserve exact casing; `textContent` sets `<text>`/`<tspan>` copy; reactive `'{{...}}'` bindings update attributes in place.
-   **URI & event safety:** String event attributes matching `^on[A-Za-z]` throw a `TypeError` (function values bind via the framework event helper; `null`/`undefined` are ignored). `href`/`xlink:href` normalizes ASCII control/whitespace characters before rejecting `javascript:`, `vbscript:`, and non-raster `data:` URIs (such as `data:text/html`, `data:application/xhtml+xml`, and `data:image/svg+xml`); `<use>` accepts only local `#id` fragment references.
-   **Theme-adaptive colors & semantic `tone`:** Prefer Jam-UI CSS tokens (`var(--jam-color-primary-default)`, `var(--jam-color-fg-default)`, `var(--jam-color-surface-default)`, `var(--jam-color-outline-default)`) or the semantic `tone` shorthand (`'primary'`, `'crimson'`/`'danger'`, `'forest'`/`'success'`, `'amber'`/`'warning'`, `'ocean'`/`'info'`, `'violet'`, `'warm'`, `'slate'`/`'neutral'`) over hardcoded hex so drawings adapt automatically to Light and Dark modes.

## Built-in vector motifs (`graph-motif`)

Use `type: 'graph-motif'` inside `stage-scene` or `graph` to drop multi-stroke illustrations that expand strictly into allowlisted SVG geometry and animate stroke-by-stroke with Pen Spark:

| Param            | Type                                                                                                                 | Description                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `name` / `motif` | `string`                                                                                                             | Built-in motif key (unknown names render a clean rounded fallback medallion).            |
| `at`             | `'left' \| 'center' \| 'right' \| 'top' \| 'bottom' \| 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | Semantic slot inside a `stage-scene` (`0 0 360 210` viewBox) with zero coordinates.      |
| `x`, `y`         | `number`                                                                                                             | Optional explicit SVG coordinates overriding `at`.                                       |
| `scale` / `size` | `number`                                                                                                             | Optional uniform scale factor (or target pixel size relative to the `120×120` artboard). |
| `tone`, `accent` | `string`                                                                                                             | Semantic stroke/fill tone and secondary accent tone.                                     |
| `label`          | `string`                                                                                                             | Optional caption rendered centered beneath the motif.                                    |

Built-in motif catalog (29 motifs): `cottage`, `cabin-oak`, `hooded-hero`, `wolf`, `woodsman`, `pine-cluster`, `oak`, `wildflowers`, `lantern-star`, `mountain`, `sun-moon`, `cloud`, `heart`, `basket`, `castle`, `path-sign`, `server`, `database`, `cloud-infra`, `browser-win`, `mobile-app`, `brain-ai`, `rocket`, `shield`, `user-avatar`, `queue`, `terminal-box`, `sparkline-card`, `sparkles`.

## Draw-in animation (`enter: 'draw'`)

Any drawable `graph-*` child (`path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `text`, `graph-motif`, or `<g>` group) supports stroke draw-in:

| Option          | Type                                   | Default     | Description                                                                                                                                                |
| --------------- | -------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enter`         | `'draw'`                               | —           | Triggers stroke draw-in on mount (deferred when staged inside a directed [`stage`](./stage.md)).                                                           |
| `drawMs`        | `number`                               | `550`       | Stroke draw-in duration in milliseconds (`0` reveals immediately).                                                                                         |
| `drawDelay`     | `number`                               | `0`         | Delay before draw-in begins, in milliseconds.                                                                                                              |
| `fillDelay`     | `number`                               | `0.45`      | Normalized progress (`0..1`) at which non-`none` fills begin fading in.                                                                                    |
| `drawEasing`    | `'linear' \| 'easeInOut' \| 'easeOut'` | `'easeOut'` | Easing curve for stroke progress.                                                                                                                          |
| `drawDirection` | `'normal' \| 'reverse'`                | `'normal'`  | Reverses stroke reveal direction when `'reverse'`.                                                                                                         |
| `pen`           | `boolean`                              | `false`     | Renders a transient glowing pen-tip spark tracking the drawing path head (default `true` inside `stage`, removed on settle, skipped under reduced motion). |

Under `prefers-reduced-motion: reduce`, draw-in completes immediately without motion while restoring final stroke/fill state cleanly.

## Instance methods

| Member                  | Signature                                                                                 | Description                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `svgCanvas`             | `readonly SVGSVGElement`                                                                  | Underlying light-DOM `<svg class="jam-graph-canvas">` element.                                                                                                |
| `draw(target, option?)` | `(target: SVGElement \| string, option?: SvgDrawOption) => SvgDrawPlayback \| null`       | Animate draw-in for one SVG child or selector within `svgCanvas`.                                                                                             |
| `drawAll(option?)`      | `(option?: SvgDrawOption & { stagger?: number; selector?: string }) => SvgDrawPlayback[]` | Stagger draw-in across drawable children in document order (`stagger: 120` default), skipping `<defs>`/`<marker>`/`<clipPath>`/`<mask>`/`<pattern>` subtrees. |

Each returned `SvgDrawPlayback` handle exposes `state` (`'running' | 'paused' | 'finished' | 'cancelled'`), `progress`, `finished: Promise<'finished' | 'cancelled'>`, `pause()`, `resume()`, `cancel()`, and `finish()`.

## Example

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

For animated camera framing and synchronized narration over vector drawings, pair `graph` with [`stage`](./stage.md) and [JAMLL director cues](../Plugins/markdown.md#jamll-director-cues).
