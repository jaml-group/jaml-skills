# showcase

<!-- Generated from native authoring; do not edit. -->

[中文](showcase.zh.md)

## `showcase.stage`

<a id="entry-showcase-stage"></a>

Attach a reusable stage, IBL environment, shadow, and control recipe to a 3D showcase element.

Positional order: `stage`.

| Argument | Type | Contract |
| --- | --- | --- |
| `stage` | `dictionary` | Stage settings including background, environment preset or environmentUrl, environmentIntensity, exposure, platform, shadows, highlight, and controls. |

## `showcase.callouts`

<a id="entry-showcase-callouts"></a>

Attach a reusable callout visibility policy to a 3D showcase element.

Positional order: `showCallouts`.

| Argument | Type | Contract |
| --- | --- | --- |
| `showCallouts` | `booleanOrString` | Callout visibility mode: 'always', 'auto', 'selected', 'exploded', 'never', or boolean (true -> 'always', false -> 'never'). |

## `showcase.lighting`

<a id="entry-showcase-lighting"></a>

Attach a reusable lighting recipe to a 3D showcase element.

Positional order: `lighting`.

| Argument | Type | Contract |
| --- | --- | --- |
| `lighting` | `dictionary` | Lighting settings including ambient, key intensity/color/position, shadows, and optional fill/rim lights. |

## `showcase.materials`

<a id="entry-showcase-materials"></a>

Attach a reusable per-part PBR material finish recipe to a 3D showcase element.

Positional order: `materials`.

| Argument | Type | Contract |
| --- | --- | --- |
| `materials` | `dictionary` | Per-part finish overrides keyed by part ID, supporting PBR parameters, maps, and per-primitive arrays. |
