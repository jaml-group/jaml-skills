# graph

[中文](graph.zh.md)

**Type:** `"graph"` (`GuavaGraph`, `<jam-graph>`) and `"graph-<tag>"` SVG child elements

Use `graph` when authoring vector illustrations, schematic diagrams, callout overlays, or stroke-animated drawings in JAML. Unlike ordinary HTML wrappers, `GuavaGraph` hosts a light-DOM `<svg class="jam-graph-canvas">` so SVG `<defs>`, `<marker>`, `url(#id)` paint servers, `getBBox()`, and Jam-UI theme CSS custom properties work across nested `graph-*` children without Shadow DOM `<slot>` barriers.

## Parameters

| Param                 | Type                  | Default   | Description                                                                                                                                                                                                                              |
| --------------------- | --------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `viewBox`             | `string`              | `""`      | SVG coordinate space, e.g. `"0 0 640 360"`. Valid 4-number values set `--jam-graph-aspect: <w> / <h>` on `<jam-graph>`, which sizes `:host` to `display: block; width: 100%; aspect-ratio: var(--jam-graph-aspect, auto)` automatically. |
| `preserveAspectRatio` | `string`              | `""`      | SVG alignment and meet/slice policy, e.g. `"xMidYMid meet"`.                                                                                                                                                                             |
| `width`               | `string \| number`    | `""`      | Explicit host and `<svg class="jam-graph-canvas">` width override (CSS length or pixel number).                                                                                                                                          |
| `height`              | `string \| number`    | `""`      | Explicit host and `<svg class="jam-graph-canvas">` height override (CSS length or pixel number).                                                                                                                                         |
| `look`                | `'crisp' \| 'sketch'` | `'crisp'` | Visual filter mode (`'sketch'` injects an `feTurbulence` + `feDisplacementMap` displacement filter into `<defs>`).                                                                                                                       |

`GuavaGraph` inherits standard `AbstractElement` params (`id`, `class`, `style`, `styles`, `vars`, `showIf`, `attrs`, lifecycle callbacks).

## Choosing standalone `graph` vs. `stage`

Pick the lightest surface that fits the drawing:

1. **Standalone `graph` (simple drawing, no beats or pan/zoom):** Emit `{ type: 'graph', viewBox: '0 0 W H' }` directly inside `text jamll-artifact` or `text jamll-content` with no `stage` wrapper and no `@say`/`@cam`/`@beat` cues. Because `viewBox` populates `--jam-graph-aspect` on `:host` (`width: 100%; aspect-ratio: var(--jam-graph-aspect, auto)`), the drawing fills the container cleanly at its natural proportions with zero HUD chrome—supporting `look: 'crisp' | 'sketch'`, optional `enter: 'draw'`, and explicit `width`/`height` overrides when fixed dimensions are needed.
2. **Beat-less `stage` with `hud: false` (interactive pan/zoom, no chrome):** Wrap `graph` (or cards/connectors) in `{ type: 'stage', width, height, hud: false }` when the reader should pan and zoom (`wheelPolicy` defaults to `'focused'`, overridable by enclosing `jam-wheel-policy` / `jam-wheel-input` host attributes and switching to `'always'` in fullscreen, with `overscroll-behavior-x: contain; overscroll-behavior-y: auto` preserving vertical scroll chaining while blocking Back/Forward swipe navigation) without rendering `.jam-stage-presenter-hud` (`subtitleInset === 0`).
3. **Directed `stage` (`@say` / `@cam` / `@beat`):** Use [`stage`](./stage.md) with [JAMLL director cues](../Plugins/markdown.md#jamll-director-cues) when the drawing needs step-by-step camera focus, timed reveals, or presenter subtitles.

## Child SVG elements (`graph-<tag>`)

Author SVG nodes inside a `graph` (or directly inside a [`stage-scene`](./stage.md#zero-coordinate-storytelling-and-poc-primitives)) using `type: 'graph-<tag>'`. Every `graph-*` type is strictly an SVG element created in the SVG namespace (`http://www.w3.org/2000/svg`) and appended directly into the parent SVG canvas (or parent `<g>`/`<defs>`).

-   **Allowed tags (32):** `svg`, `g`, `defs`, `symbol`, `use`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `text`, `tspan`, `textPath`, `marker`, `linearGradient`, `radialGradient`, `stop`, `clipPath`, `mask`, `pattern`, `filter`, `feGaussianBlur`, `feOffset`, `feDropShadow`, `feMerge`, `feMergeNode`, `feTurbulence`, `feDisplacementMap`, `title`, `desc`. Disallowed tags such as `script`, `foreignObject`, `iframe`, `image`, or `animate` are rejected with a `TypeError`.
-   **Attributes & bindings:** Supply SVG presentation attributes either as top-level camelCase/kebab-case keys (`strokeWidth`, `strokeDasharray`, `textAnchor`, `d`, `cx`, `cy`, `r`, `fill`, `stroke`) or inside `attrs`. Case-sensitive SVG attributes (`viewBox`, `preserveAspectRatio`, `refX`, `refY`, `markerWidth`, `gradientUnits`, `stdDeviation`, `baseFrequency`, `numOctaves`, `xChannelSelector`, `yChannelSelector`, etc.) preserve exact casing; `textContent` sets `<text>`/`<tspan>` copy; reactive `'{{...}}'` bindings update attributes in place.
-   **URI safety & document-unique `#id` references:** String event attributes matching `^on[A-Za-z]` throw a `TypeError` (function values bind via the framework event helper; `null`/`undefined` are ignored). `href`/`xlink:href` normalizes ASCII control/whitespace characters, rejects `javascript:`, `vbscript:`, and non-raster `data:` URIs, and restricts non-empty references across allowlisted SVG tags to `#id` fragment references. Because `GuavaGraph` and `stage-scene` render light-DOM `<svg>` elements without Shadow DOM ID scoping, `id` attributes referenced via `url(#id)` or `href="#id"` (gradients, symbols, filters, markers, clipPaths, masks, patterns) must be **document-unique** across scenes and co-mounted artifacts (for example `s1-sky` rather than `#sky`).
-   **Rounded backdrops & clipping (`graph-clipPath`):** Whenever a drawing uses a full-frame rounded backdrop (`graph-rect` with `rx`) and any later layer reaches the frame edges or bottom (`y = height`, e.g. hills, ground bands, water, or edge-flush panels), wrap those layers in `{ type: 'graph-g', clipPath: 'url(#<unique-id>)' }` referencing a matching document-unique `graph-clipPath` inside `graph-defs`—or omit the full-frame rounded rect and let the host card surface frame the artwork. Otherwise, unclipped square-bottomed shapes paint over and erase the bottom rounded corners:

    ```text jamll-artifact
    { type: 'graph', ref: 'drawing', viewBox: '0 0 800 500' }
      { type: 'graph-defs' }
        { type: 'graph-clipPath', id: 'scene-frame-clip' }
          { type: 'graph-rect', x: 0, y: 0, width: 800, height: 500, rx: 18 }
      { type: 'graph-g', clipPath: 'url(#scene-frame-clip)' }
        { type: 'graph-rect', x: 0, y: 0, width: 800, height: 500, fill: 'var(--jam-color-surface-higher)' }
        { type: 'graph-path', d: 'M 0 380 Q 220 260, 440 360 T 800 330 L 800 500 L 0 500 Z', fill: 'var(--jam-color-primary-subtle)' }
    ```

-   **Reusable motifs & auto-staggered groups (`jam-motif`, `jam-stage-draw-group`):** `<g>` elements carrying `jam-motif="<name>"`, `jam-stage-draw-group="true"`, or any drawable SVG descendants (unless explicitly opted out with `jam-stage-draw-group="false"`) automatically animate and reverse-undraw their child strokes sequentially as a staggered composite draw group. For recurring multi-primitive characters, props, or icons across multiple [`stage-scene`](./stage.md#zero-coordinate-storytelling-and-poc-primitives)s, prefer a `@declare` motif factory returning `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }` over `<defs><symbol>` + `<use>`: each call stamps real drawable SVG geometry that supports stroke-by-stroke draw-in/rewind, per-scene pose/position/color parameters, and automated cross-scene motif consistency checks without `<use>` Shadow DOM barriers.
-   **Styling & optional semantic `tone`:** Any standard SVG styling works directly—Jam-UI CSS theme tokens (`var(--jam-color-primary-default)`, `var(--jam-color-fg-default)`, `var(--jam-color-surface-default)`, `var(--jam-color-outline-subtle)`) adapt automatically across Light and Dark modes, while literal CSS colors (HSL, RGB, hex) stay fixed across modes. The optional `tone` shorthand (`'primary'`, `'crimson'`/`'danger'`, `'forest'`/`'success'`, `'amber'`/`'warning'`, `'ocean'`/`'info'`, `'violet'`, `'warm'`, `'slate'`/`'neutral'`) applies theme-adaptive defaults per tag—`text`/`tspan` set `fill` only; `line`/`polyline` set `stroke` (`stroke-width: 2.5`) and `fill: 'none'`; other shapes set `stroke` (`stroke-width: 2.5`, round cap/join) and a translucent `fill` (`fill-opacity: 0.20`–`0.24`, or `0.9` for `slate`/`neutral`)—while yielding to any explicit `fill`, `fillOpacity`, `stroke`, or `strokeWidth` attribute (including across `@set` `tone` patches).

## Compact JAMLL graph data lines

Inside JAMLL fences (`text jamll-artifact`, `text jamll-content`, `text jamll-playground`, or `text jamll-patch`), `graph`, `stage-scene`, and SVG container parents (`graph-g`, `graph-defs`, `graph-clipPath`, `graph-mask`, `graph-symbol`, `graph-pattern`, `graph-marker`, `graph-filter`) accept indented `| ` strict-JSON **positional tuple data lines** alongside normal element records and `@say`/`@beat`/`@cam`/`@reveal` cues. Data lines parse as literal JSON without JavaScript evaluation, stream row-by-row, expand into native `graph-*` SVG children, and support `ref`, `id`, `enter: 'draw'`, `tone`, `jamll-patch` (`@set`, `@replace`, `@data <ref> append|replace`), and `jam.agent.inspectSvg()` identically to full object records while cutting payload tokens by ~30–43%.

| Tuple form                                                                          | Expands to                                                                  | Notes                                                                                                      |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `\| ["rect", x, y, width, height, opts?]`                                           | `graph-rect`                                                                | Finite numbers; `width`/`height >= 0`.                                                                     |
| `\| ["circle", cx, cy, r, opts?]`                                                   | `graph-circle`                                                              | Finite numbers; `r >= 0`.                                                                                  |
| `\| ["ellipse", cx, cy, rx, ry, opts?]`                                             | `graph-ellipse`                                                             | Finite numbers; `rx`/`ry >= 0`.                                                                            |
| `\| ["line", x1, y1, x2, y2, opts?]`                                                | `graph-line`                                                                | Finite numbers.                                                                                            |
| `\| ["path", d, opts?]`                                                             | `graph-path`                                                                | Non-empty SVG path `d` string.                                                                             |
| `\| ["polygon", points, opts?]` / `\| ["polyline", points, opts?]`                  | `graph-polygon` / `graph-polyline`                                          | Non-empty `"x,y ..."` string or `[[x, y], ...]` coordinate pairs.                                          |
| `\| ["text", x, y, textContent, opts?]`                                             | `graph-text`                                                                | String or finite number `textContent`.                                                                     |
| `\| ["use", "#id", x?, y?, opts?]`                                                  | `graph-use`                                                                 | Local `#id` fragment only; accepts 2–5 elements (`["use", "#id", opts]` or `["use", "#id", x, y, opts?]`). |
| `\| ["arrow", x1, y1, x2, y2, opts?]`                                               | `graph-arrow`                                                               | Lychee-backed SVG arrow with `tone`, `stroke`, `enter: "draw"`, etc.                                       |
| `\| ["dots", [[cx, cy, r?, fillOpacity?], ...], sharedOpts?]`                       | Multiple `graph-circle` (or `graph-g` when `sharedOpts` carries `ref`/`id`) | Default `r` is `sharedOpts.r ?? 2`. Setting `ref`/`id` wraps the batch in one patchable `graph-g`.         |
| `\| ["lines", [[x1, y1, x2, y2], ...], sharedOpts?]`                                | Multiple `graph-line` (or `graph-g` when `sharedOpts` carries `ref`/`id`)   | Shares stroke/clip attributes across parallel segments.                                                    |
| `\| ["linearGradient", id, "x1 y1 x2 y2", [[offset, color, opacity?], ...], opts?]` | `graph-linearGradient` + `graph-stop`s                                      | Coordinates also accept a 4-item array `[x1, y1, x2, y2]`.                                                 |
| `\| ["radialGradient", id, "cx cy r", [[offset, color, opacity?], ...], opts?]`     | `graph-radialGradient` + `graph-stop`s                                      | Supports 3 (`cx cy r`) or 5 (`cx cy r fx fy`) coordinates as string or array.                              |
| `\| ["blur", id, stdDeviation, opts?]`                                              | `graph-filter` + `graph-feGaussianBlur`                                     | `stdDeviation` accepts a non-negative number or `"x y"` pair; `opts` applies to `<filter>`.                |
| `\| ["<safeTag>", opts?]`                                                           | `graph-<safeTag>`                                                           | Generic escape hatch for other allowlisted SVG tags (e.g. `feDropShadow`, `title`, `desc`, `stop`).        |

Unlike option/table rows that strip unsupported keys with warnings, `graph` data rows **strictly reject** (throwing `JamllDataError`) non-array rows, disallowed SVG tags (`script`, `foreignObject`, `iframe`, `image`, `animate`), any `on*` event attribute, prototype/lifecycle keys (`__proto__`, `innerHTML`, `components`, `vars`, `type`), non-local `href` or external `url(...)` references, wrong tuple arity, and non-finite or negative dimensions.

### Compact authoring practices

Combine data lines with four structural habits to minimize initial output tokens and keep follow-up edits surgical:

1. **Factor shared styles onto `graph-g`:** Place shared `fill`, `stroke`, `strokeWidth`, and `strokeOpacity` on an enclosing `{ type: 'graph-g', ... }` instead of repeating presentation keys on every child primitive.
2. **Batch repeated geometry:** Use `| ["dots", ...]` and `| ["lines", ...]` (or merge parallel decorative strokes into one `| ["path", "M...L...M...L..."]`) whenever individual strokes do not need independent `ref`s or staggered draw-in.
3. **Assign semantic `ref`s upfront on major parts:** Tag primary shapes or groups (for example `ref: "blade"`, `ref: "guard"`, `ref: "wing-l"`) in the initial artifact so later revisions use targeted `text jamll-patch` directives (`@set`, `@replace`, `@data <ref> replace`) instead of regenerating the whole drawing.
4. **Use `@declare` factories for recurring motifs:** Define multi-primitive characters, props, or icons once with `@declare function ...` returning `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }` across multi-scene stories.

```text jamll-artifact
{ type: 'graph', ref: 'badge-emblem', viewBox: '0 0 320 140' }
  { type: 'graph-defs' }
    | ["linearGradient", "emblem-gold", "0% 0% 100% 100%", [["0%", "hsl(45 100% 89%)"], ["100%", "hsl(41 67% 34%)"]]]
    | ["blur", "emblem-shadow", 3]
  | ["rect", 16, 16, 288, 108, {"rx": 14, "fill": "var(--jam-color-surface-higher)", "stroke": "var(--jam-color-outline-subtle)", "strokeWidth": 1.5}]
  | ["path", "M 64 70 L 160 28 L 256 70 L 160 112 Z", {"ref": "shield", "fill": "url(#emblem-gold)", "enter": "draw", "drawMs": 420}]
  | ["dots", [[48, 36, 2.5, 0.8], [272, 36, 2.5, 0.8], [272, 104, 2, 0.7]], {"ref": "sparkles", "fill": "hsl(43 88% 69%)"}]
```

## Draw-in animation (`enter: 'draw'`)

Any drawable `graph-*` child (`path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `text`, or `<g>` group) supports draw-in animation. Non-rendered definition subtrees (`<defs>`, `<marker>`, `<clipPath>`, `<mask>`, `<pattern>`, `<filter>`, `<symbol>`, `<title>`, `<desc>`) are automatically skipped by both `GuavaGraph.drawAll()` and `JamllDirector`. Shapes with a visible stroke sweep via `stroke-dasharray` (with optional `pen` spark), suppress round-cap zero-length dots cleanly at `progress <= 0.001` (`strokeOpacity: 0`), and fade non-`none` fills (whether authored via `fill` attribute or inline `style.fill`) after `fillDelay`; shapes without a visible stroke (`stroke: 'none'`, omitted `stroke`, or `stroke-width: 0`) fade cleanly via `opacity` without animating a dasharray or pen spark. `<g>` groups with `jam-motif`, `jam-stage-draw-group="true"`, or drawable descendants auto-stagger child strokes unless `jam-stage-draw-group="false"` is set.

| Option          | Type                                   | Default     | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------- | -------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enter`         | `'draw'`                               | —           | Triggers stroke draw-in on mount (deferred when staged inside a directed [`stage`](./stage.md)).                                                                                                                                                                                                                                                                                                                                                                                                            |
| `drawMs`        | `number`                               | `550`       | Stroke draw-in duration in milliseconds (`0` reveals immediately).                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `drawDelay`     | `number`                               | `0`         | Delay before draw-in begins, in milliseconds.                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `fillDelay`     | `number`                               | `0.45`      | Normalized progress (`0..1`) at which non-`none` fills begin fading in on stroked shapes.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `drawEasing`    | `'linear' \| 'easeInOut' \| 'easeOut'` | `'easeOut'` | Easing curve for stroke progress.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `drawDirection` | `'normal' \| 'reverse'`                | `'normal'`  | Reverses stroke reveal direction when `'reverse'`.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `pen`           | `boolean`                              | `false`     | Renders a transient glowing pen-tip spark tracking the drawing path head on stroked shapes (removed on settle, skipped under reduced motion). Forwarded declaratively inside a directed [`stage`](./stage.md) (where it defaults to `stage.pen`, `true`); on standalone `graph-*` mounts outside a directed `stage`, declarative `enter: 'draw'` forwards `drawMs`, `drawDelay`, `fillDelay`, `drawEasing`, and `drawDirection` only—pass `pen: true` via `draw()` / `drawAll()` for standalone pen sparks. |

Under `prefers-reduced-motion: reduce`, draw-in completes immediately without motion while restoring final stroke/fill state cleanly.

## Instance methods & events

| Member                  | Signature                                                                           | Description                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `svgCanvas`             | `readonly SVGSVGElement`                                                            | Underlying light-DOM `<svg class="jam-graph-canvas">` element.                                                                                                                                                                                                                                                                                                                                                                |
| `drawableCount`         | `readonly number`                                                                   | Count of non-definition drawable SVG targets inside `svgCanvas` (excluding `defs`, `marker`, `clipPath`, `mask`, `pattern`, `filter`, `symbol`).                                                                                                                                                                                                                                                                              |
| `drawProgress`          | `readonly number`                                                                   | Normalized whole-canvas draw/scrub progress (`0..1`).                                                                                                                                                                                                                                                                                                                                                                         |
| `isDrawing`             | `readonly boolean`                                                                  | `true` while `play()` or `resume()` is actively drawing strokes.                                                                                                                                                                                                                                                                                                                                                              |
| `draw(target, option?)` | `(target: SVGElement \| string, option?: SvgDrawOption) => SvgDrawPlayback \| null` | Animate draw-in for one SVG child or selector within `svgCanvas`.                                                                                                                                                                                                                                                                                                                                                             |
| `drawAll(option?)`      | `(option?: GraphScrubOptions) => SvgDrawPlayback[]`                                 | Stagger draw-in across drawable children in document order (`stagger: 120` default), skipping `defs`/`marker`/`clipPath`/`mask`/`pattern`/`filter`/`symbol` subtrees.                                                                                                                                                                                                                                                         |
| `seek(progress, opt?)`  | `(progress: number, option?: GraphScrubOptions) => number`                          | Deterministically scrub all drawable SVG strokes to `progress` (`0..1`, stateless with zero history buffer), staying reversible at `1` and dispatching `graphprogress`.                                                                                                                                                                                                                                                       |
| `rewind(options?)`      | `(options?: SvgRewindOptions) => SvgRewindHandle`                                   | Pauses active playback and runs a theatrical `easeInOut` reverse un-draw (`duration: 450`, `toProgress: 0.06`, `pen: true`)—washing out fills (`1.0 -> 0.45`) and retracting strokes LIFO (`0.45 -> toProgress`). Snaps immediately to `toProgress ?? 0` under `prefers-reduced-motion: reduce`; `cancel()` / `AbortSignal` stops cleanly without mutating SVG DOM (call `finish()` or `seek(1)` to restore settled artwork). |
| `play(option?)`         | `(option?: GraphScrubOptions) => SvgDrawPlayback[]`                                 | Replay whole-canvas draw-in from `0` (or resume when paused mid-scrub without explicit options) and dispatch `graphprogress`.                                                                                                                                                                                                                                                                                                 |
| `pause()`               | `() => void`                                                                        | Pause active whole-canvas draw playbacks and dispatch `graphprogress`.                                                                                                                                                                                                                                                                                                                                                        |
| `resume()`              | `() => void`                                                                        | Resume paused playbacks from current `drawProgress` (or replay from `0` when already at `1`) and dispatch `graphprogress`.                                                                                                                                                                                                                                                                                                    |
| `finish()`              | `() => void`                                                                        | Settle all active/scrubbed draw playbacks immediately, restore original inline SVG styles, and dispatch `graphprogress`.                                                                                                                                                                                                                                                                                                      |

-   **Event `graphprogress`:** Bubbling `CustomEvent` dispatched on `<jam-graph>` with `{ detail: { progress, drawing, drawableCount } }` whenever `seek()`, `rewind()`, `play()`, `pause()`, `resume()`, `finish()`, or playback ticks change whole-canvas progress.
-   **SVG self-inspection (`jam.agent.inspectSvg`):** Call `jam.agent.inspectSvg({ root, selector?, includeImage?, maxContactWidthPx?, maxPanels? })` for a synchronous `viewBox`-space manifest (`{ sceneCount, scenes, motifs, anomalies }`) covering motif primitive-collapse, viewBox clipping, degenerate groups, duplicate light-DOM `#id`s, spatial relations, and WCAG text contrast—or pass `includeImage: true` for an async pure-SVG settled Contact-Sheet PNG (`contactSheet: { pngBase64, width, height, panelCount }`) with resolved `--jam-*` tokens and zero live-DOM disturbance.

Imperative `draw()`, `drawAll()`, `seek()`, and `play()` accept `SvgDrawOption` keys `{ duration?, delay?, fillDelay?, direction?, easing?, pen?, startPaused?, signal? }` (plus `{ stagger?, selector? }` on whole-canvas helpers)—not the declarative JAML element keys (`drawMs`, `drawDelay`, `drawDirection`, `drawEasing`) listed above. Each returned `SvgDrawPlayback` handle exposes `state` (`'running' | 'paused' | 'finished' | 'cancelled'`), `progress`, `finished: Promise<'finished' | 'cancelled'>`, `pause()`, `resume()`, `seek(progress)`, `cancel()`, and `finish()`.

## Example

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

For animated camera framing and synchronized narration over vector drawings, pair `graph` with [`stage`](./stage.md) and [JAMLL director cues](../Plugins/markdown.md#jamll-director-cues).
