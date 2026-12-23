# common.filter

<!-- Generated from native authoring; do not edit. -->

[中文](filter.zh.md)

`Styles.filter.*` — CSS filter property.

---

## Variants

### `filter`

<a id="entry-filter"></a>

Filter

Apply visual filters to the target or its backdrop.

Sets filter and backdrop-filter independently.

Backdrop filtering needs visible content behind the target and a background that lets the effect show.

Choose the path for the intended host, slotted content, or slot wrapper; a slot wrapper and the content assigned to it are different targets.

Positional order: `filter` → `backdrop`.

| Argument | Type | Contract |
| --- | --- | --- |
| `filter` | `string` | Filter<br>Shorthand<br>`{"cssKey":"filter"}` |
| `backdrop` | `string` | Backdrop filter<br>Shorthand<br>`{"cssKey":"backdropFilter"}` |

Applies CSS filter and backdrop-filter effects. Accepts raw CSS filter function strings.

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Blurred',
        styles: ['filter(filter:blur(2px) grayscale(0.5))']
    }
];
```

## `filter.lens`

<a id="entry-filter-lens"></a>

Lens distortion

Give a wrapper and its contents a concave bend.

Captures the live wrapper in a canvas. The center compresses vertically, the sides keep their height, and extra background paint fills the top and bottom.

Use an in-flow wrapper with explicit inline CSS dimensions or one that fills a sized parent. The effect requires HTML-in-Canvas, WebGL 2, canvas geometry updates, and state-preserving DOM moves.

The canvas follows the dimensions set in the wrapper's inline styles. Hiding the wrapper with `showIf` removes the canvas from layout until reveal. Moving a connected wrapper releases the old renderer and creates one in the destination. Unmount and style removal release the renderer and its WebGL context.

Place any HUD or other content that should bend inside the wrapper.

The wrapper renders normally when capture is unavailable, the scale is invalid, the context is lost, or forced colors is active. Moving content can repaint the entire surface. Pointer coordinates are planar and may drift from painted pixels near the top and bottom.

Positional order: `centerScale`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `centerScale` | `number` | `0.94` | Vertical scale at the center. Use a finite number greater than 0 and at most 1. The default is 0.94. At 1 the wrapper renders flat. |

## `filter.glass`

<a id="entry-filter-glass"></a>

Glass diffusion

Refract and frost a canvas backdrop layer or host element through a fluted or grid glass SVG filter.

Generates static displacement, facet lighting, and feathered coverage maps sized to the host and applies an SVG `url(#...)` filter to each target. Maps rebuild only on resize, not on every animation frame.

Give the host measurable width and height. By default `target` is `'layers'`, which filters only direct `:scope > .jam-layer-canvas` children; on ordinary elements without a canvas layer child it is a silent no-op unless `target: 'self'` is specified.

Rebuilds filter maps on host resize and watches direct child additions or removals in `layers` mode. Unmount, destroy, or style removal removes the SVG filter definitions and restores each target's prior inline `filter`.

Combine with `layer.canvas.meshgradient` or `layer.canvas.particles` under the default `target: 'layers'` so foreground content stays sharp while the canvas layer refracts behind it; use `target: 'self'` to refract the element itself.

Defaults to `target: 'layers'`, so omitting `target` on an element without direct `.jam-layer-canvas` children produces no visible effect. Composes alongside existing inline filters using `var(--jam-filter, opacity(1))`.

Positional order: `target` → `pattern` → `spacing` → `angle` → `refraction` → `blur` → `shine` → `seed` → `randomness` → `areaCenter` → `areaSize` → `areaFeather`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `target` | `string` | `layers` | Filter target (`layers` filters direct `.jam-layer-canvas` children; `self` filters the host element)<br>Options: `layers`, `self` |
| `pattern` | `string` | `fluted` | Glass pattern<br>Options: `fluted`, `grid` |
| `spacing` | `number` | `40` | Pattern rib or cell spacing (px) |
| `angle` | `number` | `0` | Pattern angle (degrees) |
| `refraction` | `number` | `0.8` | Refraction strength |
| `blur` | `number` | `0.6` | Glass blur radius (px) |
| `shine` | `number` | `0.25` | Facet shading strength |
| `seed` | `number` | `1` | Random seed |
| `randomness` | `number` | `0` | Facet random variation |
| `areaCenter` | `array` | `[0.5,0.5]` | Glass region center (normalized coordinates) |
| `areaSize` | `array` | `[1,1]` | Glass region size (normalized coordinates) |
| `areaFeather` | `number` | `0.02` | Glass region edge feather |
