# common.border

<!-- Generated from native authoring; do not edit. -->

[中文](border.zh.md)

`Styles.border.*` — border styling.

---

## Variants

### `border`

<a id="entry-border"></a>

Border

Set border appearance and corner geometry.

Maps sides, widths, styles, colors, and radii to CSS border properties.

A width or color alone does not establish a visible border style; combine with a style or use a semantic border preset.

Choose the path for the intended host, slotted content, or slot wrapper; a slot wrapper and the content assigned to it are different targets.

Positional order: `width` → `topWidth` → `rightWidth` → `bottomWidth` → `leftWidth` → `style` → `topStyle` → `rightStyle` → `bottomStyle` → `leftStyle` → `radius` → `topLeftRadius` → `topRightRadius` → `bottomRightRadius` → `bottomLeftRadius` → `color` → `topColor` → `rightColor` → `bottomColor` → `leftColor` → `border` → `image` → `imageSource` → `imageSlice` → `imageWidth` → `imageOutset` → `imageRepeat`.

| Argument | Type | Contract |
| --- | --- | --- |
| `width` | `string` | Border width<br>`{"cssKey":"borderWidth"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `topWidth` | `string` | Top border width<br>`{"cssKey":"borderTopWidth"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `rightWidth` | `string` | Right border width<br>`{"cssKey":"borderRightWidth"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `bottomWidth` | `string` | Bottom border width<br>`{"cssKey":"borderBottomWidth"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `leftWidth` | `string` | Left border width<br>`{"cssKey":"borderLeftWidth"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `style` | `string` | Border style<br>Options: `none` — None, `solid` — Solid, `dashed` — Dashed, `dotted` — Dotted, `double` — Double, `groove` — 3D groove, `ridge` — 3D ridge, `inset` — 3D inset, `outset` — 3D outset<br>`{"cssKey":"borderStyle"}` |
| `topStyle` | `string` | Top border style<br>Options: `none` — None, `solid` — Solid, `dashed` — Dashed, `dotted` — Dotted, `double` — Double, `groove` — 3D groove, `ridge` — 3D ridge, `inset` — 3D inset, `outset` — 3D outset<br>`{"cssKey":"borderTopStyle"}` |
| `rightStyle` | `string` | Right border style<br>Options: `none` — None, `solid` — Solid, `dashed` — Dashed, `dotted` — Dotted, `double` — Double, `groove` — 3D groove, `ridge` — 3D ridge, `inset` — 3D inset, `outset` — 3D outset<br>`{"cssKey":"borderRightStyle"}` |
| `bottomStyle` | `string` | Bottom border style<br>Options: `none` — None, `solid` — Solid, `dashed` — Dashed, `dotted` — Dotted, `double` — Double, `groove` — 3D groove, `ridge` — 3D ridge, `inset` — 3D inset, `outset` — 3D outset<br>`{"cssKey":"borderBottomStyle"}` |
| `leftStyle` | `string` | Left border style<br>Options: `none` — None, `solid` — Solid, `dashed` — Dashed, `dotted` — Dotted, `double` — Double, `groove` — 3D groove, `ridge` — 3D ridge, `inset` — 3D inset, `outset` — 3D outset<br>`{"cssKey":"borderLeftStyle"}` |
| `radius` | `string` | Border radius<br>`{"cssKey":"borderRadius"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `topLeftRadius` | `string` | Top left radius<br>`{"cssKey":"borderTopLeftRadius"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `topRightRadius` | `string` | Top right radius<br>`{"cssKey":"borderTopRightRadius"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `bottomRightRadius` | `string` | Bottom right radius<br>`{"cssKey":"borderBottomRightRadius"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `bottomLeftRadius` | `string` | Bottom left radius<br>`{"cssKey":"borderBottomLeftRadius"}`<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `color` | `string` | Border color<br>`{"cssKey":"borderColor"}`<br>Editor hints (not runtime limits): `{"control":"color","tokenBucket":"sys","group":"paint"}` |
| `topColor` | `string` | Top border color<br>`{"cssKey":"borderTopColor"}`<br>Editor hints (not runtime limits): `{"control":"color","tokenBucket":"sys","group":"paint"}` |
| `rightColor` | `string` | Right border color<br>`{"cssKey":"borderRightColor"}`<br>Editor hints (not runtime limits): `{"control":"color","tokenBucket":"sys","group":"paint"}` |
| `bottomColor` | `string` | Bottom border color<br>`{"cssKey":"borderBottomColor"}`<br>Editor hints (not runtime limits): `{"control":"color","tokenBucket":"sys","group":"paint"}` |
| `leftColor` | `string` | Left border color<br>`{"cssKey":"borderLeftColor"}`<br>Editor hints (not runtime limits): `{"control":"color","tokenBucket":"sys","group":"paint"}` |
| `border` | `string` | Border<br>Shorthand<br>`{"cssKey":"border"}` |
| `image` | `string` | Border image |
| `imageSource` | `string` | Image source<br>`{"cssKey":"borderImageSource"}` |
| `imageSlice` | `string` | Image slice<br>`{"cssKey":"borderImageSlice"}` |
| `imageWidth` | `string` | Image width<br>`{"cssKey":"borderImageWidth"}` |
| `imageOutset` | `string` | Image outset<br>`{"cssKey":"borderImageOutset"}` |
| `imageRepeat` | `string` | Image repeat<br>`{"cssKey":"borderImageRepeat"}` |

Applies border width, style, color, and border-radius to an element.

```javascript jaml-playground
export default [
    {
        type: 'card',
        styles: ['border(width:0.125rem;style:solid;color:var(--jam-ac-color);radius:0.5rem)']
    }
];
```

The `radius` and `width` arguments accept the semantic scale names. They resolve through `--jam-border-radius-*` and `--jam-border-width-*` respectively.

```javascript jaml-playground
export default {
    type: 'card',
    cap: 'Theme geometry',
    styles: ['border(radius:l;width:s;style:solid;color:primary)']
};
```

### Semantic border presets

These no-argument presets apply a solid `--jam-border-width-xs` border whose color follows the active theme.

| Path                | Color token                     | Description                |
| ------------------- | ------------------------------- | -------------------------- |
| `border.highest`    | `--jam-color-surface-highest`   | Highest surface border     |
| `border.higher`     | `--jam-color-surface-higher`    | Higher surface border      |
| `border.default`    | `--jam-color-surface-default`   | Default surface border     |
| `border.lower`      | `--jam-color-surface-lower`     | Lower surface border       |
| `border.lowest`     | `--jam-color-surface-lowest`    | Lowest surface border      |
| `border.subtle`     | `--jam-color-outline-subtle`    | Subtle outline border      |
| `border.muted`      | `--jam-color-outline-muted`     | Muted outline border       |
| `border.faint`      | `--jam-color-outline-faint`     | Faint outline border       |
| `border.primary`    | `--jam-color-primary-subtle`    | Primary semantic border    |
| `border.secondary`  | `--jam-color-secondary-subtle`  | Secondary semantic border  |
| `border.tertiary`   | `--jam-color-tertiary-subtle`   | Tertiary semantic border   |
| `border.quaternary` | `--jam-color-quaternary-subtle` | Quaternary semantic border |

### Border-width presets

`border.xs`, `border.s`, `border.m`, `border.l`, and `border.xl` set only the border width from the matching `--jam-border-width-*` token. Apply one after a semantic border preset when both color and a wider stroke are needed.

```javascript jaml-playground
export default [
    {
        type: 'card',
        styles: ['border.primary', 'border.m'],
        components: [{ type: 'label', cap: 'Primary border' }]
    }
];
```

## `border.l`

<a id="entry-border-l"></a>

Large

border.l sets only border width.

Border-width-only presets require an existing visible border style.

## `border.m`

<a id="entry-border-m"></a>

Medium

border.m sets only border width.

Border-width-only presets require an existing visible border style.

## `border.s`

<a id="entry-border-s"></a>

Small

border.s sets only border width.

Border-width-only presets require an existing visible border style.

## `border.xl`

<a id="entry-border-xl"></a>

Extra large

border.xl sets only border width.

Border-width-only presets require an existing visible border style.

## `border.xs`

<a id="entry-border-xs"></a>

Extra small

border.xs sets only border width.

Border-width-only presets require an existing visible border style.

## `border.color`

<a id="entry-border-color"></a>

Border color

Sets `border-color` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Border color |

## `border.faint`

<a id="entry-border-faint"></a>

Small

border.faint and border.muted set solid outline-role borders with xs width.

## `border.image`

<a id="entry-border-image"></a>

Border image

Expose the border image argument through the generated atomic style.

The current border image argument has no cssKey, while the atom factory uses cssKey as the output property.

Do not rely on this atom to set border-image in this baseline. Use css with borderImage, or the mapped imageSource/imageSlice/imageWidth/imageOutset/imageRepeat atoms.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Border image |

## `border.lower`

<a id="entry-border-lower"></a>

Lower

background.lower selects the surface.lower fill token; border.lower adds a solid border using surface.lower and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.muted`

<a id="entry-border-muted"></a>

Small

border.faint and border.muted set solid outline-role borders with xs width.

## `border.style`

<a id="entry-border-style"></a>

Border style

Sets `border-style` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Border style |

## `border.width`

<a id="entry-border-width"></a>

Border width

Sets `border-width` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Border width<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |

## `border.higher`

<a id="entry-border-higher"></a>

Higher

background.higher selects the surface.higher fill token; border.higher adds a solid border using surface.higher and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.lowest`

<a id="entry-border-lowest"></a>

Lowest

background.lowest selects the surface.lowest fill token; border.lowest adds a solid border using surface.lowest and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.radius`

<a id="entry-border-radius"></a>

Border radius

Sets `border-radius` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Border radius<br>Editor hints (not runtime limits): `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |

## `border.subtle`

<a id="entry-border-subtle"></a>

Extra small

border.subtle sets a solid outline-subtle border with xs width.

## `border.default`

<a id="entry-border-default"></a>

Medium

border.default sets a solid surface-default border with xs width.

## `border.highest`

<a id="entry-border-highest"></a>

Highest

background.highest selects the surface.highest fill token; border.highest adds a solid border using surface.highest and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.primary`

<a id="entry-border-primary"></a>

Primary

background.primary selects the primary.default fill token; border.primary adds a solid border using primary.subtle and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.tertiary`

<a id="entry-border-tertiary"></a>

Tertiary

background.tertiary selects the tertiary.default fill token; border.tertiary adds a solid border using tertiary.subtle and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.topColor`

<a id="entry-border-topcolor"></a>

Top border color

Sets `border-top-color` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Top border color |

## `border.topStyle`

<a id="entry-border-topstyle"></a>

Top border style

Sets `border-top-style` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Top border style |

## `border.topWidth`

<a id="entry-border-topwidth"></a>

Top border width

Sets `border-top-width` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Top border width |

## `border.leftColor`

<a id="entry-border-leftcolor"></a>

Left border color

Sets `border-left-color` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Left border color |

## `border.leftStyle`

<a id="entry-border-leftstyle"></a>

Left border style

Sets `border-left-style` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Left border style |

## `border.leftWidth`

<a id="entry-border-leftwidth"></a>

Left border width

Sets `border-left-width` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Left border width |

## `border.secondary`

<a id="entry-border-secondary"></a>

Secondary

background.secondary selects the secondary.default fill token; border.secondary adds a solid border using secondary.subtle and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.imageSlice`

<a id="entry-border-imageslice"></a>

Image slice

Sets `border-image-slice` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Image slice |

## `border.imageWidth`

<a id="entry-border-imagewidth"></a>

Image width

Sets `border-image-width` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Image width |

## `border.quaternary`

<a id="entry-border-quaternary"></a>

Quaternary

background.quaternary selects the quaternary.default fill token; border.quaternary adds a solid border using quaternary.subtle and the xs border-width token.

Choose background for a fill or border for an edge; the two families do not have the same CSS effect.

## `border.rightColor`

<a id="entry-border-rightcolor"></a>

Right border color

Sets `border-right-color` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Right border color |

## `border.rightStyle`

<a id="entry-border-rightstyle"></a>

Right border style

Sets `border-right-style` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Right border style |

## `border.rightWidth`

<a id="entry-border-rightwidth"></a>

Right border width

Sets `border-right-width` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Right border width |

## `border.bottomColor`

<a id="entry-border-bottomcolor"></a>

Bottom border color

Sets `border-bottom-color` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Bottom border color |

## `border.bottomStyle`

<a id="entry-border-bottomstyle"></a>

Bottom border style

Sets `border-bottom-style` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Bottom border style |

## `border.bottomWidth`

<a id="entry-border-bottomwidth"></a>

Bottom border width

Sets `border-bottom-width` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Bottom border width |

## `border.imageOutset`

<a id="entry-border-imageoutset"></a>

Image outset

Sets `border-image-outset` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Image outset |

## `border.imageRepeat`

<a id="entry-border-imagerepeat"></a>

Image repeat

Sets `border-image-repeat` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Image repeat |

## `border.imageSource`

<a id="entry-border-imagesource"></a>

Image source

Sets `border-image-source` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Image source |

## `border.topLeftRadius`

<a id="entry-border-topleftradius"></a>

Top left radius

Sets `border-top-left-radius` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Top left radius |

## `border.topRightRadius`

<a id="entry-border-toprightradius"></a>

Top right radius

Sets `border-top-right-radius` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Top right radius |

## `border.bottomLeftRadius`

<a id="entry-border-bottomleftradius"></a>

Bottom left radius

Sets `border-bottom-left-radius` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Bottom left radius |

## `border.bottomRightRadius`

<a id="entry-border-bottomrightradius"></a>

Bottom right radius

Sets `border-bottom-right-radius` from `value`.

Use the broader border style when several related properties should be configured together.

Positional order: `value`.

| Argument | Type | Contract |
| --- | --- | --- |
| `value` | `string` | Bottom right radius |
