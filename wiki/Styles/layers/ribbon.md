# layer.ribbon

<!-- Generated from native authoring; do not edit. -->

[中文](ribbon.zh.md)

`Styles.layer.ribbon.*` — corner ribbon decorations, status ornaments, and tooltip triggers.

All `layer.ribbon.*` variants are non-interactive (`pointer-events: none`) by default so host clicks pass through. Pass an optional `onclick(e, ribbonEl)` callback (with `this` bound to the host element) to opt in to click handling: the framework enables pointer events (sash-only on `layer.ribbon.corner`), adds `role="button"` and `tabindex="0"`, supports `Enter`/`Space` keyboard activation, stops propagation to the host, and cleans up on unplug.

---

## Variants

### `ribbon`

<a id="entry-layer-ribbon"></a>

Ribbon

Attach a small content ornament at the host corner.

Creates a ribbon layer whose content may be a Node, HTML-like content or a callback result; top/right/radius place it near the top-right corner.

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Use content for the ornament body; use layer.ribbon.bookmark for a clipped bookmark background or layer.ribbon.tiptrigger for an information marker.

This is an attached ornament, not a layout region. Ensure host overflow permits any part placed outside its bounds.

Positional order: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick`.

Common arguments: [layer.overlay](overlay.md#entry-layer-overlay).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `class` | `string` | Not supplied | Class |
| `content` | `functionOrAny` | `<jam-indicator styles="indicator.jaml">JAML®</jam-indicator>` | Content |
| `top` | `numberOrString` | Not supplied | Top |
| `right` | `numberOrString` | Not supplied | Right side |
| `radius` | `numberOrString` | Not supplied | Corner radius |
| `onclick` | `function` | Not supplied | Click handler (enables pointer events, button semantics, and Enter/Space activation; stops propagation to the host) |

Corner ribbon element. Displays a ribbon with content in the corner of an element.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Featured',
        styles: ['layer.ribbon(content:NEW;radius:0.5rem;top:0.5rem)']
    }
];
```

### `ribbon.tiptrigger`

<a id="entry-layer-ribbon-tiptrigger"></a>

Tip trigger

Trigger used by the jam-tip plugin

Attach a compact information-tip trigger to the host corner.

Creates an information-marker ribbon and places tip text in its jam-tip attribute for the framework tooltip handling.

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Use with the framework tooltip facility and concise tip text; the style sets the trigger attribute and does not create tooltip content itself.

This is an attached ornament, not a layout region. Ensure host overflow permits any part placed outside its bounds.

Positional order: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `tip`.

Common arguments: [layer.ribbon](#entry-layer-ribbon).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `<div class="jam-layer-tiptrigger-i">i</div>` | Content |
| `tip` | `string` | `` | Tip content |

Ribbon used as a tooltip trigger (used by the `jam-tip` plugin). Same args as `ribbon` plus a `tip` property.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Hover for info',
        styles: ['layer.ribbon.tiptrigger(tip:This is a helpful tip;radius:0.5rem)']
    }
];
```

### `ribbon.bookmark`

<a id="entry-layer-ribbon-bookmark"></a>

Bookmark

Attach a bookmark-shaped ornament to the host.

Adds a configurable bookmark silhouette: fishtail, pendant, slanted or flat. Its default entry slides in from above and exit reverses that motion.

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Use style and size to shape the bookmark, and content for its label or icon. Use layer.background.ribbon for a ribbon-shaped surface instead.

This is an attached ornament, not a layout region. Ensure host overflow permits any part placed outside its bounds.

Positional order: `width` → `minWidth` → `maxWidth` → `height` → `minHeight` → `maxHeight` → `size` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `style` → `indent` → `background`.

Common arguments: [layer.ribbon](#entry-layer-ribbon).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `width` | `string` | Not supplied | Width<br>`{"cssKey":"width"}` |
| `minWidth` | `string` | Not supplied | Minimum width<br>`{"cssKey":"minWidth"}` |
| `maxWidth` | `string` | Not supplied | Maximum width<br>`{"cssKey":"maxWidth"}` |
| `height` | `string` | Not supplied | Height<br>`{"cssKey":"height"}` |
| `minHeight` | `string` | Not supplied | Minimum height<br>`{"cssKey":"minHeight"}` |
| `maxHeight` | `string` | Not supplied | Maximum height<br>`{"cssKey":"maxHeight"}` |
| `size` | `string` | Not supplied | Dimensions<br>Shorthand |
| `content` | `functionOrAny` | Not supplied | Content |
| `entryAnimation` | `string` | `jam-from-top 250ms 400ms cubic-bezier(0.5,0.5,0.55,1.68) both` | Entry animation |
| `exitAnimation` | `string` | `jam-from-top 200ms ease-in reverse both` | Exit animation |
| `style` | `string` | `fishtail` | Position<br>Shorthand<br>Options: `fishtail`, `pendant`, `flat`, `slanted` |
| `indent` | `numberOrString` | Not supplied | Notch depth<br>Unit: `rem` |
| `background` | `string` | `var(--jam-ac-color) linear-gradient(to bottom, hsla(0,0%,100%,0.15), hsla(0,0%,0%,0.2))` | Background |

Bookmark-shaped ribbon with configurable style. Supports fishtail, pendant, flat, and slanted shapes.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Fishtail',
        styles: ['layer.ribbon.bookmark(style:fishtail;content:HOT;indent:20%)']
    },
    {
        type: 'card',
        cap: 'Slanted',
        styles: ['layer.ribbon.bookmark(style:slanted;content:SALE;background:gold)']
    },
    {
        type: 'card',
        cap: 'Pendant',
        styles: ['layer.ribbon.bookmark(style:pendant;content:TOP;indent:25%)']
    }
];
```

### `ribbon.medal`

<a id="entry-layer-ribbon-medal"></a>

Rank medal

Attach a tilted metallic rank medal with twin swallowtail ribbons to a card, tile or indicator.

Renders a faceted metallic coin with a recessed inner face, dotted ring, default rank emblem (1/2/3/★) and twin swallowtail ribbons harmonized to the active theme palette. Hovering the host straightens the tilt and gently enlarges the medal unless reduced motion is preferred.

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Use tier shorthand (gold, silver, bronze, accent) for podium ranks, size and tilt for scale/angle, ribbonColor for custom tails, and content to override the center emblem. Keep host overflow: visible so the tilted corner medal and ribbon tails are not clipped.

This is an attached ornament, not a layout region. Ensure host overflow permits any part placed outside its bounds.

Positional order: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `tier` → `size` → `tilt` → `ribbonColor` → `left`.

Common arguments: [layer.ribbon](#entry-layer-ribbon).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | Not supplied | Center rank label or node (defaults to 1, 2, 3, or ★ by tier) |
| `entryAnimation` | `string` | `jam-zoom 280ms 280ms cubic-bezier(0.5,0.5,0.55,1.68) both` | Entry animation |
| `exitAnimation` | `string` | `fade-out 180ms ease-in both` | Exit animation |
| `top` | `numberOrString` | `-0.375rem` | Top offset |
| `right` | `numberOrString` | `0.625rem` | Right offset |
| `tier` | `string` | `gold` | Medal finish tier<br>Shorthand<br>Options: `gold`, `silver`, `bronze`, `accent` |
| `size` | `numberOrString` | `2.125rem` | Medal diameter<br>Unit: `rem` |
| `tilt` | `numberOrString` | `12deg` | Resting tilt angle<br>Unit: `deg` |
| `ribbonColor` | `string` | Not supplied | Override color for the swallowtail ribbon tails |
| `left` | `numberOrString` | Not supplied | Left offset (switches anchor from right to left) |

Metallic rank medal with twin swallowtail ribbons that straightens and pops gently when hovering the host. Supports `gold`, `silver`, `bronze`, and theme-derived `accent` tiers with configurable `size`, `tilt`, `ribbonColor`, and corner offsets.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: '1st Place',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(gold)']
    },
    {
        type: 'card',
        cap: '2nd Place',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(silver)']
    },
    {
        type: 'card',
        cap: '3rd Place',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(bronze)']
    },
    {
        type: 'card',
        cap: 'Featured',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(tier:accent;tilt:-10deg)']
    }
];
```

### `ribbon.stamp`

<a id="entry-layer-ribbon-stamp"></a>

Ink stamp

Attach a tilted triple-ring rubber ink stamp ornament to a status, approval or review surface.

Renders three crisp concentric circular ink rings with a transparent-interior centered uppercase label banner and a subtle slap-in entry animation (suppressed under reduced motion). Follows the host semantic color by default.

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Pair with semantic host color (color: 'success', 'error', 'warn') or pass color directly; keep stamp text concise (1–2 words).

This is an attached ornament, not a layout region. Ensure host overflow permits any part placed outside its bounds.

Positional order: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `size` → `tilt` → `color` → `left`.

Common arguments: [layer.ribbon](#entry-layer-ribbon).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `APPROVED` | Stamp text or node (shorthand, defaults to APPROVED)<br>Shorthand |
| `entryAnimation` | `string` | `jam-stamp-slap 260ms 240ms cubic-bezier(0.22, 1, 0.36, 1) both` | Entry animation |
| `exitAnimation` | `string` | `fade-out 180ms ease-in both` | Exit animation |
| `top` | `numberOrString` | `0.625rem` | Top offset |
| `right` | `numberOrString` | `1rem` | Right offset |
| `size` | `numberOrString` | `5.5rem` | Stamp diameter<br>Unit: `rem` |
| `tilt` | `numberOrString` | `14deg` | Tilt angle<br>Unit: `deg` |
| `color` | `string` | Not supplied | Ink color override (defaults to the host semantic foreground accent) |
| `left` | `numberOrString` | Not supplied | Left offset (switches anchor from right to left) |

Tilted triple-ring ink stamp with a transparent banner interior for approval, QA, draft, or status cards. Inherits the host semantic color (`color: "success"`, `"error"`, `"warn"`) or accepts an explicit `color` override.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Release v2.0',
        color: 'success',
        styles: ['css(min-width:14rem;min-height:6rem)', 'layer.ribbon.stamp(APPROVED)']
    },
    {
        type: 'card',
        cap: 'Security review',
        color: 'error',
        styles: ['css(min-width:14rem;min-height:6rem)', 'layer.ribbon.stamp(content:BLOCKED;tilt:10deg)']
    }
];
```

### `ribbon.corner`

<a id="entry-layer-ribbon-corner"></a>

Corner sash

Attach a 45-degree diagonal corner ribbon sash with folded back-ear shadows.

Wraps a clipped diagonal ribbon across the top-right or top-left corner with small darker triangular fold tabs extending outside the host border.

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Keep host overflow: visible so the 3D folded back-ears remain visible outside the corner edge. Use short labels such as NEW, BETA or TOP PICK.

This is an attached ornament, not a layout region. Ensure host overflow permits any part placed outside its bounds.

Positional order: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `position` → `size` → `fold` → `background` → `color`.

Common arguments: [layer.ribbon](#entry-layer-ribbon).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `NEW` | Sash label or node (shorthand, defaults to NEW)<br>Shorthand |
| `entryAnimation` | `string` | `fade-in 220ms 160ms ease-out both` | Entry animation |
| `exitAnimation` | `string` | `fade-out 180ms ease-in both` | Exit animation |
| `top` | `numberOrString` | Not supplied | Top offset |
| `right` | `numberOrString` | Not supplied | Right offset |
| `onclick` | `function` | Not supplied | Click handler on the diagonal sash (enables pointer events on the sash only, button semantics, and Enter/Space activation; stops propagation to the host) |
| `position` | `string` | `top-right` | Corner side (top-right or top-left)<br>Options: `top-right`, `top-left` |
| `size` | `numberOrString` | `6rem` | Corner box size<br>Unit: `rem` |
| `fold` | `numberOrString` | `0.25rem` | Folded back-ear lip depth<br>Unit: `rem` |
| `background` | `string` | Not supplied | Sash background color override |
| `color` | `string` | Not supplied | Sash text color override |

Classic 45-degree diagonal corner sash with 3D folded back-ear shadows wrapping behind the host corner. Supports `top-right` and `top-left` placement.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Pro Plan',
        styles: ['css(min-width:14rem;min-height:6rem;overflow:visible)', 'layer.ribbon.corner(TOP PICK)']
    },
    {
        type: 'card',
        cap: 'Preview',
        styles: ['css(min-width:14rem;min-height:6rem;overflow:visible)', 'layer.ribbon.corner(content:BETA;position:top-left)']
    }
];
```

### `ribbon.dogear`

<a id="entry-layer-ribbon-dogear"></a>

Dog-ear corner

Attach an interactive folded-paper dog-ear corner that half-covers a glyph at rest and peels back on hover to reveal it.

Draws a curled corner flap matching the host surface over a soft tinted upper-right triangle holding a fixed-size glyph; at rest the diagonal fold edge hides the lower-left half of the glyph, and hovering the host smoothly peels the corner larger to reveal the full glyph (unless reduced motion is preferred).

Use a host with usable geometry and load the framework layer styles. Layer dimensions and stacking depend on the host and the chosen variant.

Creates a separate child layer; reverting its style ownership removes the created layer rather than the host.

Use host semantic color (for example color: 'success' or 'warn') or pass color to tint the revealed corner; set surface if the host uses a custom background fill.

This is an attached ornament, not a layout region. Keep content to a single icon or character so it fits cleanly inside the upper-right triangle.

Positional order: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `size` → `hoverSize` → `glyphSize` → `color` → `surface`.

Common arguments: [layer.ribbon](#entry-layer-ribbon).

Additions and overrides:

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `★` | Glyph or short mark tucked inside the revealed corner triangle<br>Shorthand |
| `entryAnimation` | `string` | `fade-in 200ms ease-out both` | Entry animation |
| `exitAnimation` | `string` | `fade-out 160ms ease-in both` | Exit animation |
| `top` | `numberOrString` | Not supplied | Top offset |
| `right` | `numberOrString` | Not supplied | Right offset |
| `onclick` | `function` | Not supplied | Click handler on the folded corner (enables pointer events, button semantics, and Enter/Space activation; stops propagation to the host) |
| `size` | `numberOrString` | `1.5rem` | Resting dog-ear size<br>Unit: `rem` |
| `hoverSize` | `numberOrString` | `2.625rem` | Expanded dog-ear size on host hover<br>Unit: `rem` |
| `glyphSize` | `numberOrString` | `1rem` | Fixed glyph font size inside the revealed corner (stays constant while the fold peels open to reveal it)<br>Unit: `rem` |
| `color` | `string` | Not supplied | Revealed triangle fill color override |
| `surface` | `string` | Not supplied | Folded flap surface color override |

Folded paper dog-ear corner that half-covers a fixed-size glyph at rest and peels back on host hover to reveal it. Pass `onclick` to turn the folded corner into a keyboard-accessible action trigger.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Pinned note',
        styles: ['css(min-width:14rem;min-height:6rem)', 'layer.ribbon.dogear(★)']
    },
    {
        type: 'card',
        cap: 'Quality A (click corner)',
        color: 'success',
        styles: [
            'css(min-width:14rem;min-height:6rem)',
            Styles.layer.ribbon.dogear({
                content: 'A',
                onclick() {
                    this.cap = 'Quality A — details opened';
                }
            })
        ]
    }
];
```
