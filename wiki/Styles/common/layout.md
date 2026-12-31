# common.layout

<!-- Generated from native authoring; do not edit. -->

[中文](layout.zh.md)

`Styles.layout.*` — CSS layout properties and layout helpers.

---

## Variants

### `layout.accordion`

<a id="entry-layout-accordion"></a>

Independent folding grid

Own explicit grid tracks whose regions fold independently while retaining their expanded sizes.

Each registered region keeps its own folded state and preferred size. Open flexible tracks share remaining space. Resizing a flexible region preserves its fractional preference; minSize and maxSize bound its expanded share. Length preferences retain their CSS length. Folded tracks use foldSize. Content stays mounted; folding does not remove or rebuild children.

Apply layout.accordion to the grid owner and interact.foldable to each region. Supply at least one explicit template through cols/rows or the owner’s inline grid-template-columns/grid-template-rows. An axis without an authored template is not managed. Numeric repeat() and named lines are supported; auto-fill, auto-fit, implicit tracks and unresolved template variables are not. Bound the owner’s height when managing rows. When maxSize caps a fractional track, the constrained axis must use definite length/percentage tracks, fr, or minmax(length,fr); intrinsic/auto/fit-content/calc track definitions are rejected on that capped path rather than estimated. The uncapped CSS-native path is unchanged.

State and preferred sizes belong to the live accordion session. Moving a region between valid tracks preserves them; temporarily unsupported placement releases its track until valid placement returns. Removing/reinstalling the parent style ends the sizing session and starts from authored definitions. Removing child ownership releases its handle, listeners and owned presentation; content is retained. Mount order may be parent-first or child-first.

Use explicit single-track placement for each foldable region. A subgrid may relay that axis to an ancestor accordion; use definite numeric lines or numeric spans along the subgrid chain, and make each foldable region resolve to one ancestor track. An independent nested grid stops resolution. Regions sharing one ancestor track must declare identical fold constraints and share state. Keep an interactive rail or reopen button outside every folded host, even when foldSize leaves a visible strip. Apply foldable to the element that already owns the region. A titled group can use a wrapper or card with cap, icon and extra for its native heading and actions; the behavior does not require rebuilding those parts inside a generic container.

This is an independent grid-fold owner, not a hover accordion or overlay. Use interact.expandable for a legacy paired sibling interaction and jaml.drawer for lazy retained edge content with docked/overlay modes. Native grid gaps remain intentional. If the sum of expanded minima exceeds the host, the authored layout cannot fit; if every expanded track reaches its maximum, unused space can remain. No automatic breakpoint or persistence store is implied. Avoid an authored minimum larger than maxSize: as with CSS sizing, the effective minimum wins that impossible constraint.

Positional order: `cols` → `rows`.

| Argument | Type | Contract |
| --- | --- | --- |
| `cols` | `string` | Explicit authored column template; omit to read inline grid-template-columns. |
| `rows` | `string` | Explicit authored row template; omit to read inline grid-template-rows. |

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        { type: 'label', cap: 'The rail stays interactive while navigation and inspector fold independently.' },
        {
            type: 'container',
            id: 'folding-example',
            styles: [Styles.layout.accordion({ cols: '4rem 12rem minmax(12rem,1fr) 10rem', rows: 'minmax(0,1fr)' }), 'css(height:14rem;width:100%;gap:0.5rem)'],
            components: [
                {
                    type: 'container',
                    styles: ['css(grid-column:1;display:flex;flex-direction:column;gap:0.5rem;background:ac4)'],
                    components: [
                        {
                            type: 'button',
                            cap: 'Nav',
                            onclick() {
                                this.closest('#folding-example').querySelector('#folding-navigation').foldable.toggle();
                            }
                        },
                        {
                            type: 'button',
                            cap: 'Info',
                            onclick() {
                                this.closest('#folding-example').querySelector('#folding-inspector').foldable.toggle();
                            }
                        }
                    ]
                },
                {
                    type: 'wrapper-vertical',
                    id: 'folding-navigation',
                    cap: 'Navigation',
                    styles: ['css(grid-column:2;min-width:0;overflow:auto;background:ac1)', Styles.interact.foldable({ foldSize: '2rem', minSize: '6rem', maxSize: '20rem', resizeThreshold: '3rem' })],
                    components: [{ type: 'input', cap: 'Filter', value: 'Retained navigation value', styles: ['label.atTop', 'size.fullwidth'] }]
                },
                {
                    type: 'container',
                    styles: ['css(grid-column:3;min-width:0;overflow:auto;background:ac5)'],
                    components: [{ type: 'label', cap: 'Main content receives the remaining space. The visible folded strip is inert; use the rail to reopen it.' }]
                },
                {
                    type: 'wrapper-vertical',
                    id: 'folding-inspector',
                    cap: 'Inspector',
                    styles: ['css(grid-column:4;min-width:0;overflow:auto;background:ac3)', Styles.interact.foldable({ minSize: '6rem', maxSize: '16rem', resizeThreshold: '3rem' })],
                    components: [{ type: 'input', cap: 'Notes', value: 'Retained inspector value', styles: ['label.atTop', 'size.fullwidth'] }]
                }
            ]
        }
    ]
};
```

### `layout`

<a id="entry-layout"></a>

Layout

Adjust layout properties without switching to a specialized layout preset.

Sets display, position, order, overflow, gap, stacking, box sizing, transform, and transition when provided.

Use layout.grid or layout.flex for their specialized layout contracts; coordinate transform and overflow with motion or scroll owners.

Choose the path for the intended host, slotted content, or slot wrapper; a slot wrapper and the content assigned to it are different targets.

Positional order: `display` → `position` → `order` → `overflow` → `gap` → `zIndex` → `boxSizing` → `transform` → `transition`.

| Argument | Type | Contract |
| --- | --- | --- |
| `display` | `string` | Display mode |
| `position` | `string` | Position |
| `order` | `number` | Order<br>`{"cssKey":"order"}` |
| `overflow` | `string` | Overflow<br>`{"cssKey":"overflow"}` |
| `gap` | `numberOrString` | Gap |
| `zIndex` | `number` | Layer order<br>`{"cssKey":"zIndex"}` |
| `boxSizing` | `string` | Box sizing<br>`{"cssKey":"boxSizing"}` |
| `transform` | `string` | Transform<br>`{"cssKey":"transform"}` |
| `transition` | `string` | Transition<br>`{"cssKey":"transition"}` |

Base layout properties.

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['layout(display:flex;gap:1rem)']
    }
];
```

### `layout.basic`

<a id="entry-layout-basic"></a>

Basic

Apply the legacy basic layout marker.

Adds the layout class.

This entry does not implement measuring or layout logic. No dedicated native consumer for this marker was found; choose explicit layout/size styles, or label.atTop for label placement, rather than relying on the name.

Adds `jam-layout` CSS class for basic layout styling. No args.

### `layout.grid`

<a id="entry-layout-grid"></a>

Grid

Use an explicit equal-track grid for a known row/column arrangement.

Sets grid counts and track variables; size supplies rows then columns. withHeader reserves an automatic first row.

Load the framework stylesheet and distinguish the container layout from child placement.

Place gridpos or gridsize on child items. Use autogrid for size-driven wrapping and flex for a one-dimensional row or column.

It arranges supplied children; it does not create application regions or assign data positions.

Positional order: `rows` → `cols` → `columns` → `gap` → `padding` → `size` → `withHeader`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `rows` | `numberOrString` | Not supplied | Row count |
| `cols` | `numberOrString` | Not supplied | Column count |
| `columns` | `numberOrString` | Not supplied | Column count (alias of cols) |
| `gap` | `numberOrString` | Not supplied | Row/column spacing: CSS lengths or spacing tokens; numbers use rem. Two values set row then column gaps. Omission preserves existing spacing.<br>`{"cssKey":"gap"}` |
| `padding` | `numberOrString` | Not supplied | Inner spacing: CSS lengths or spacing tokens; numbers use rem. Accepts one to four side values. Omission preserves existing padding.<br>Unit: `rem` |
| `size` | `array` | Not supplied | Row/column counts<br>Row/column counts<br>Shorthand |
| `withHeader` | `boolean` | `false` | Include a header |

CSS grid with explicit row/column counts.

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['layout.grid(rows:2;cols:3;gap:0.5rem;padding:1rem)', 'css(width:min(100%,32rem);height:16rem)'],
        childStyles: ['indicator.centered', 'css(background:tint;padding:s;border-radius:s)'],
        components: [
            { type: 'indicator-number', cap: 'Open', value: 24 },
            { type: 'indicator-number', cap: 'Assigned', value: 18 },
            { type: 'indicator-number', cap: 'In review', value: 7 },
            { type: 'indicator-number', cap: 'Completed', value: 42 },
            { type: 'indicator-number', cap: 'Waiting', value: 3 },
            { type: 'indicator-number', cap: 'Blocked', value: 1 }
        ]
    }
];
```

### `layout.autogrid`

<a id="entry-layout-autogrid"></a>

Automatic grid

Use size-driven grid repetition for repeated cards or tiles.

Builds CSS repeat tracks from repeat and sizing arguments. Passing width fixes every column to that exact width. With a numeric repeat and no width, columns default to 1fr and ignore minWidth/maxWidth. With numeric repeat and no resolved height, implicit rows use 1fr; supplied height, minHeight and maxHeight still apply to direct children. With auto-fill (default, preserving empty tracks) or auto-fit (collapsing empty tracks) and no width, columns use minmax(minWidth, maxWidth) (defaulting to 10rem and 1fr).

Load the framework stylesheet and distinguish the container layout from child placement.

Use minWidth (with repeat:auto-fit when fewer items should stretch across the row) and omit width for flexible minmax() tracks, numeric repeat without width for a fixed count of 1fr columns, or width only for fixed-size tiles. For content-sized cards, metrics or forms that should wrap by natural width and stretch across each row, prefer layout.autoalign. Use layout.grid when explicit row/column coordinates are required.

This is CSS grid repetition, not masonry or content-aware packing. Fixed width tracks do not grow to 1fr and let wider children overflow into neighboring tracks; numeric repeat ignores minWidth/maxWidth for column tracks (while height/minHeight/maxHeight still apply to direct children). Verify track sizing against child content and available space.

Positional order: `repeat` → `withHeader` → `width` → `minWidth` → `maxWidth` → `height` → `minHeight` → `maxHeight` → `size`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `repeat` | `numberOrString` | `auto-fill` | Track repeat count |
| `withHeader` | `boolean` | `false` | Include a header |
| `width` | `string` | Not supplied | Fixed track width<br>`{"cssKey":"width"}` |
| `minWidth` | `string` | Not supplied | Minimum flexible track width (default 10rem; ignored with width or numeric repeat)<br>`{"cssKey":"minWidth"}` |
| `maxWidth` | `string` | Not supplied | Maximum flexible track width (default 1fr; ignored with width or numeric repeat)<br>`{"cssKey":"maxWidth"}` |
| `height` | `string` | Not supplied | Height<br>`{"cssKey":"height"}` |
| `minHeight` | `string` | Not supplied | Minimum height<br>`{"cssKey":"minHeight"}` |
| `maxHeight` | `string` | Not supplied | Maximum height<br>`{"cssKey":"maxHeight"}` |
| `size` | `string` | Not supplied | Dimensions<br>Shorthand |

Size-driven CSS grid repetition. With `repeat:auto-fill` (default) or `repeat:auto-fit` and no `width`, tracks use `minmax(minWidth, maxWidth)` (defaulting to `10rem` and `1fr`); `auto-fill` preserves empty tracks while `auto-fit` collapses them so fewer items stretch across the row. Passing `width` locks every column to that exact width instead of growing to `1fr`. A numeric `repeat` without `width` uses `1fr` per column and ignores `minWidth`/`maxWidth`. With numeric `repeat` and no resolved `height`, implicit rows use `1fr`; supplied `height`, `minHeight` and `maxHeight` still apply to direct children. Prefer `layout.autoalign` for content-sized card, metric or bento rows.

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['layout.autogrid(repeat:auto-fit;minWidth:12rem)']
    }
];
```

### `layout.gridpos`

<a id="entry-layout-gridpos"></a>

Grid position

Use explicit starting grid lines and spans for one child inside a grid.

Maps left/top to column/row starts and width/height to column/row spans.

Load the framework stylesheet and distinguish the container layout from child placement.

Apply to a child of layout.grid or another explicit CSS grid; use gridsize when only spans are needed.

The parent must provide grid layout. It does not position the parent or create tracks; supply meaningful start/span values.

Positional order: `left` → `top` → `width` → `height`.

| Argument | Type | Contract |
| --- | --- | --- |
| `left` | `numberOrString` | Left |
| `top` | `numberOrString` | Top |
| `width` | `numberOrString` | Column span |
| `height` | `numberOrString` | Row span |

Position a child within a parent grid.

### `layout.gridsize`

<a id="entry-layout-gridsize"></a>

Grid spans

Use row and column spans for a child while leaving its starting position to grid placement.

Sets grid-row-end and grid-column-end spans from height and width.

Load the framework stylesheet and distinguish the container layout from child placement.

Apply to a grid child; use gridpos when explicit start lines are also required.

It has no grid-placement effect without a grid parent and does not create tracks.

Positional order: `width` → `height`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `width` | `numberOrString` | `1` | Column span |
| `height` | `numberOrString` | `1` | Row span |

Set grid child size via row/column span.

### `layout.flex`

<a id="entry-layout-flex"></a>

Flex

Use a row or column flow with flexible alignment and wrapping.

Combines flex and alignment arguments on a flex container. Framework styles enable wrapping unless overridden.

Load the framework stylesheet and distinguish the container layout from child placement.

Use grid or autogrid when two-dimensional track relationships matter. Keep shell regions and scrolling with the chosen page/application layout.

It does not create children, semantic roles or route/content hosts.

Positional order: `flex` → `wrap` → `direction` → `gap` → `alignSelf` → `alignItems` → `alignContent` → `justifySelf` → `justifyItems` → `justifyContent` → `align`.

| Argument | Type | Contract |
| --- | --- | --- |
| `flex` | `string` | Flex<br>The flex property is shorthand for flex-grow, flex-shrink, and flex-basis. Its default is 0 1 auto; the last two properties are optional.<br>Shorthand<br>`{"cssKey":"flex"}` |
| `wrap` | `string` | Wrap<br>The flex-wrap property controls whether a flex container uses one or multiple lines and how those lines wrap.<br>Options: `nowrap` — No wrapping, `wrap` — Wrap, `wrap-reverse` — Reverse wrapping<br>`{"cssKey":"flexWrap"}` |
| `direction` | `string` | Direction<br>The flex-direction property determines the direction of the main axis, which controls how items are arranged.<br>Options: `row` — Horizontal, `row-reverse` — Reverse horizontal, `column` — Vertical, `column-reverse` — Reverse vertical<br>`{"cssKey":"flexDirection"}` |
| `gap` | `string` | Gap<br>The gap property sets the spacing between flex items.<br>`{"cssKey":"gap"}` |
| `alignSelf` | `string` | Self alignment on the cross axis<br>align-self overrides align-items for an individual item. In Grid, it aligns the item within its grid area; in Flexbox, it aligns the item on the cross axis, perpendicular to the flex direction.<br>Options: `stretch` — Stretch, `center` — Center, `baseline` — Baseline, `flex-end` — End, `flex-start` — Start<br>`{"cssKey":"alignSelf"}` |
| `alignItems` | `string` | Child alignment on the cross axis<br>align-items sets the default align-self for direct children as a group. In Flexbox, it controls cross-axis alignment; in Grid, it controls block-axis alignment within each grid area.<br>Options: `stretch` — Stretch, `center` — Center, `baseline` — Baseline, `flex-end` — End, `flex-start` — Start<br>`{"cssKey":"alignItems"}` |
| `alignContent` | `string` | Content distribution (align-content)<br>align-content distributes space between and around flex lines on the cross axis, or grid tracks on the block axis.<br>Options: `flex-start` — Start, `center` — Center, `flex-end` — End, `space-between` — Space between, `space-around` — Space around, `space-evenly` — Space evenly<br>`{"cssKey":"alignContent"}` |
| `justifySelf` | `string` | Self alignment on the main axis<br>justify-self aligns an individual box on the appropriate axis within its layout container.<br>Options: `stretch` — Stretch, `center` — Center, `baseline` — Baseline, `flex-end` — End, `flex-start` — Start<br>`{"cssKey":"justifySelf"}` |
| `justifyItems` | `string` | Child alignment on the main axis<br>justify-items sets the default justify-self for items, aligning them on the appropriate axis within their boxes.<br>Options: `stretch` — Stretch, `center` — Center, `baseline` — Baseline, `flex-end` — End, `flex-start` — Start<br>`{"cssKey":"justifyItems"}` |
| `justifyContent` | `string` | Main-axis content distribution<br>justify-content distributes space between and around items on a flex container's main axis or a grid container's inline axis.<br>Options: `flex-start` — Start, `center` — Center, `flex-end` — End, `space-between` — Space between, `space-around` — Space around, `space-evenly` — Space evenly<br>`{"cssKey":"justifyContent"}` |
| `align` | `string` | Alignment<br>align is shorthand for setting align-items and align-content together.<br>Shorthand<br>Options: `left-top` — Top left, `center-top` — Top center, `right-top` — Top right, `left-middle` — Middle left, `center-middle` — Center, `right-middle` — Middle right, `left-bottom` — Bottom left, `center-bottom` — Bottom center, `right-bottom` — Bottom right, `around-top` — Space around, top, `around-middle` — Space around, middle, `around-bottom` — Space around, bottom, `evenly-top` — Space evenly, top, `evenly-middle` — Space evenly, middle, `evenly-bottom` — Space evenly, bottom, `between-top` — Space between, top, `between-middle` — Space between, middle, `between-bottom` — Space between, bottom |

Flexbox container. Combines flex and align args.

Accepts all args from [flex](./flex.md) and [align](./align.md).

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layout.flex(direction:row;gap:1rem;alignItems:center)']
    }
];
```

### `layout.autoalign`

<a id="entry-layout-autoalign"></a>

Automatic alignment

Wrap content-sized cards, metrics or form fields by natural width and stretch each row across shared equal grid tracks.

Measures rendered rows after child insertion or removal and on resize. Commits shared column spans and optional proportional row tracks, then calls afterAlign. Enable incremental to allow independent entry during progressive insertion.

Requires measurable native children; use an explicit grid when deterministic authored tracks are preferable.

Positional order: `afterAlign` → `scaledRows` → `incremental`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `afterAlign` | `functionOrString` | Not supplied | After alignment<br>Shorthand |
| `scaledRows` | `boolean` | `true` | Scale rows |
| `incremental` | `boolean` | `false` | Let each new item enter independently of the alignment pass. |

Measures natural wrapped rows and assigns shared equal-width grid tracks—prefer this for responsive metric rows, bento cards and forms. Compose `layout.alignlabel` explicitly when field labels should align; use `layout.flex(direction:column)` for vertical stacking.

Use `afterAlign` for work that depends on completed alignment. Incremental mode calls it before the updated layout paints. The default mode calls it after repaint. For children that arrive in separate updates, use `layout.autoalign(incremental:true)` to let the incoming child run its entry independently of alignment. Live JAMLL handles sibling FLIP when the grid changes. Reduced motion still aligns the grid.

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        cap: 'Form',
        styles: ['layout.autoalign', 'layout.alignlabel'],
        components: [
            { type: 'input', cap: 'Name' },
            { type: 'input', cap: 'Email' }
        ]
    }
];
```

### `layout.alignlabel`

<a id="entry-layout-alignlabel"></a>

Align labels

Align native form labels to a shared measured width.

On resize, measures eligible child label slots and writes the maximum label width; top labels and overflowing children are skipped.

Use native child elements exposing label slots; measurement requires rendered layout.

Aligns labels with form inputs for consistent left edges. Listens to `resize` events and adjusts label widths.

No args.

> **Form pattern:** For forms, use `layout.autoalign` + `layout.alignlabel` together on the form wrapper. `autoalign` measures wrapped rows and assigns shared grid tracks; `alignlabel` aligns their labels. Choose `layout.flex` with an explicit column direction when vertical stacking is the requirement.

### `layout.autoheight`

<a id="entry-layout-autoheight"></a>

Automatic height

Return a resizable element to automatic height when a resize gesture ends.

Adds the jam-autoheight attribute. At resize completion, DamsonDragNDrop sets the resized element’s inline height to auto when the element or one of its descendants has this attribute.

This is a resize-end marker; it does not continuously measure content or control label placement.

Adds `jam-autoheight`. When a resize gesture ends, the native resize helper resets the resized element’s height to `auto` if the element or a descendant has this marker. It does not continuously measure content.

### `layout.takeupspace`

<a id="entry-layout-takeupspace"></a>

Fill remaining space

Apply the legacy remaining-space layout marker.

Adds the layout-takeupspace class.

This entry does not implement measuring or layout logic. No dedicated native consumer for this marker was found; choose explicit layout/size styles, or label.atTop for label placement, rather than relying on the name.

Adds the legacy `jam-layout-takeupspace` marker. It does not implement remaining-space sizing in this baseline; use explicit flex/grid sizing.

### `layout.odd`

<a id="entry-layout-odd"></a>

Odd

Color odd render positions in a layout.

Applies the alternating-color variable to descendants whose jam-pos marker matches the chosen parity.

Requires render-position markers from a compatible layout/group style; this does not compute positions itself.

Styles descendants whose existing `jam-pos` markers contain `odd`. It does not create those render-position markers.

### `layout.even`

<a id="entry-layout-even"></a>

Even

Color even render positions in a layout.

Applies the alternating-color variable to descendants whose jam-pos marker matches the chosen parity.

Requires render-position markers from a compatible layout/group style; this does not compute positions itself.

Styles descendants whose existing `jam-pos` markers contain `even`. It does not create those render-position markers.

### `layout.labelAtTop`

<a id="entry-layout-labelattop"></a>

Align labels at the top

Apply the legacy child labels above content marker.

Adds the child-label-atop class.

This entry does not implement measuring or layout logic. No dedicated native consumer for this marker was found; choose explicit layout/size styles, or label.atTop for label placement, rather than relying on the name.

Adds the legacy `jam-child-label-atop` marker without a native positioning consumer in this baseline. Apply `label.atTop` to the actual native field elements.

```javascript jaml-playground
export default [
    {
        type: 'input',
        cap: 'Name',
        styles: ['label.atTop']
    }
];
```

### `layout.able`

<a id="entry-layout-able"></a>

Composable layout editing

Position configured dashboard cards in a grid.

Reads config.size as columns/rows and config.gap, then applies configured card coordinates to matching child ids initially and on childadded.

Requires config with size and cards; each card must identify its child.

Prefer layout.grid with explicit child placement for ordinary authored layouts; this entry serves the composable configuration model.

Positional order: `config`.

| Argument | Type | Contract |
| --- | --- | --- |
| `config` | `any` | Composable layout configuration |

Configurable card layout via a config object.

### `layout.overflow`

<a id="entry-layout-overflow"></a>

Overflow and animation clipping

Choose overflow policy and optionally clip content around mount-triggered entry animations.

A truthy all overrides x/y. With truthy animaDelay, mount adds jam-no-overflow; bubbling animationend events restart a debounce that removes the marker after the delay only if it was absent when this style was applied.

Overflow is applied as CSS; temporary clipping hides content outside the host.

Use on a host that receives the expected mount and animationend events. Clipping is not immediately applied when attaching to an already-mounted host.

Teardown removes installed listeners and plugin data, and removes the temporary clipping marker only if it was absent before application. A marker that existed before application is preserved. Already-queued debounce work may still run, but its application-identity check makes it inert.

Compose with an entry animation that actually emits animationend. Specify all or per-axis policies; x and y default to auto.

The delay starts after animationend, not mount. Without an end event clipping can remain; descendant events are not filtered and animationcancel is not handled.

Positional order: `all` → `x` → `y` → `animaDelay`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `all` | `string` | Not supplied | Both axes; shorthand argument<br>Shorthand<br>Options: `auto`, `hidden`, `visible`, `scroll`, `clip` |
| `x` | `string` | `auto` | Horizontal overflow<br>Options: `auto`, `hidden`, `visible`, `scroll`, `clip` |
| `y` | `string` | `auto` | Vertical overflow<br>Options: `auto`, `hidden`, `visible`, `scroll`, `clip` |
| `animaDelay` | `number` | Not supplied | Animation clipping delay in milliseconds<br>The delay starts after animationend. Teardown removes listeners and the clipping marker added by this application, preserves a pre-existing marker, and makes an already-queued debounce inert without cancelling its timer. |

hosts: `HTMLElement`.

states: `mount`, `animationend`.

Developer examples require a matching Playground that serves these fixtures:

- `#/testground?jaml=intent-layout-overflow`

Overflow control with animation-aware delay.

`animaDelay` starts after a bubbling `animationend`, rather than measuring the animation from mount. Mount adds temporary clipping; each end event restarts the delay. Teardown removes its listeners and any clipping marker it introduced, preserves a pre-existing marker, and makes queued debounce work inert. Without an end event clipping can remain while the style is active.

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['layout.overflow(hidden)', 'layout.overflow(animaDelay:400)']
    }
];
```

### `layout.keep.size`

<a id="entry-layout-keep-size"></a>

Keep size

Keep a measured size stable after content settles.

Waits for awaiter or the configured delay, then captures size before repaint; removal releases the captured dimension constraint.

Choose an explicit awaiter when readiness is known. The deferred callback has no cancellation guard, so removing the style before it resolves can still apply the size lock.

Positional order: `delay` → `awaiter`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `delay` | `number` | `20` | Delay |
| `awaiter` | `promiseOrString` | Not supplied | Awaiter |

Persists element size across re-renders. Sub-variants:

-   **`layout.keep.height`** — persist height only
-   **`layout.keep.width`** — persist width only

No args.

### `layout.navigator`

<a id="entry-layout-navigator"></a>

Navigation

Use an overflow fallback for an existing button-group navigation strip.

On resize, checks vertical overflow and moves the first descendant button group between inline placement and a burger-triggered popup.

Provide a descendant jam-buttongroup and constrained host geometry. Use buttongroup-radio when the navigation needs one selected value.

Bind the selected value to routing or content switching separately. This helper changes presentation of the supplied group; it does not create routes.

The implementation assumes a button group exists and moves that node. It does not provide a complete accessible tabs contract or infer selection mode from navigation appearance.

Responsive navigation helper. When a child `jam-buttongroup` overflows vertically, it moves the group into a popup opened by a burger button. When space returns, the group is restored inline.

No args.

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layout.navigator', 'css(height:3rem;overflow:hidden)'],
        components: [
            {
                type: 'buttongroup-radio',
                data: [
                    { name: 'Overview', value: 'overview' },
                    { name: 'Reports', value: 'reports' },
                    { name: 'Settings', value: 'settings' }
                ]
            }
        ]
    }
];
```

### `layout.subgrid`

<a id="entry-layout-subgrid"></a>

Subgrid list

Align nested list rows to a common column grid.

Makes the host a grid; descendants with CSS class jam-subgrid span cols tracks and inherit the host column tracks through CSS subgrid.

Add the CSS class jam-subgrid to the intended nested row containers and use a browser with CSS subgrid support.

Positional order: `cols`.

| Argument | Type | Contract |
| --- | --- | --- |
| `cols` | `number` | Column count<br>Shorthand |

Marks a container as a subgrid list and sets the number of subgrid columns.

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layout.subgrid(3)'],
        components: [
            { type: 'label', cap: 'A' },
            { type: 'label', cap: 'B' },
            { type: 'label', cap: 'C' }
        ]
    }
];
```

---

## Usage

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Form',
    styles: ['layout.autoalign', 'layout.alignlabel'],
    components: [
        { type: 'input', cap: 'Name', defaultValue: '' },
        { type: 'input', cap: 'Email', defaultValue: '' },
        { type: 'button-cta', cap: 'Submit' }
    ]
};
```

## `layout.page`

<a id="entry-layout-page"></a>

Flowing page layout

Use for content-led document pages that should grow with their contents.

Adds the layout-page class: a relative column flex layout with full width, automatic height and visible overflow.

The layout arranges content; it does not choose a visual theme or create page regions.

Load the framework stylesheet and provide the page contents. The host should participate in document flow.

Uses the ordinary reversible class plugin; it has no observer or custom lifecycle callback.

Supply children yourself. Direct main-style or layout-content children remain auto-sized with visible overflow; avoid conflicting fixed-height or clipping rules.

It does not fill the viewport, build a shell or choose inner scroll owners. The application owns those decisions.

hosts: `HTMLElement`.

Developer examples require a matching Playground that serves these fixtures:

- `#/testground?jaml=intent-layout-page`

## `layout.gutter`

<a id="entry-layout-gutter"></a>

Shell gutter container

Opt a standalone split container outside jaml.application into switchable flush or guttered shell framing.

Adds the jam-layout-shell class and writes the jam-gutter attribute (auto, on, or off) so framework and theme shell rules control outer padding, interior seams, and island framing.

In guttered mode, applies --jam-shell-gutter outer padding and seams with --jam-shell-radius and theme borders/shadows on direct shell children; in flush mode, removes outer padding and margins for edge-to-edge hairlines.

Load the framework stylesheet and place direct shell-role children (sidebar, header, footer, frame, main-surface, or panel-inspector) inside the host.

Uses reversible class and attrs plugins (jam-layout-shell and jam-gutter); it does not construct, destroy, or observe children.

Use layout.application or jaml.application for full application shells; use layout.gutter('auto') on nested split containers (such as a route view inside a flush outer shell) and pair unframed main regions with stylize: 'main-surface' when main should render as a card.

Does not establish display mode or grid tracks itself; pair with layout.flex or layout.grid. Avoid nesting two auto-guttered shells without locking the outer shell to off.

Positional order: `mode`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `mode` | `string` | `on` | Gutter presentation mode<br>Shorthand<br>Options: `auto` — Follow active theme and user preference, `on` — Always guttered, `off` — Always flush |

hosts: `HTMLElement`.

## `layout.lazyload`

<a id="entry-layout-lazyload"></a>

Build children lazily by viewport while retaining their state

Build vertical component content as the viewport approaches it.

Uses LoquatLazyLoad to progressively build unseen children, park offscreen rendered DOM with measured spacers and preserve visited component state.

Requires a component-owned container and a scroll target that is the host or an ancestor. Only one child-rendering style may own a container.

Use for variable-height content with one natural-height row host inside a bounded scroll target. Prepend or append through the component owner; removeComponent destroys an evicted row, whereas parking retains it. Use grid.virtualScroll for regular fixed-height grid rows.

Defers rendering, not data fetching; retained children still consume memory. In ordinary prefix mode, unseen content builds forward and inserts into the visited prefix mount synchronously, so keep prepended pages bounded. For cold paging during semantic restoration, use the verified prepareScrollPosition loading phase to hold deferred construction before publishing pages; fetching remains application-owned. Parking preserves subscriptions, but hidden streaming/interactive rows retain their last measured placeholder height until restored. Focus and selection prevent parking; there is no active-stream pin option. Keep an active stream measurable or explicitly accept deferred measurement. The corrected development runtime preserves a measured visible row while neighboring rows are built or resized, accounting for observed user movement. Verify the updated runtime before relying on bidirectional compensation. It anchors row tops, not text positions within a changing row; scrollbar proportions may change. Input coalesced with a shrinking-extent clamp can be ambiguous. Pagination, stable IDs, data-window eviction and final semantic restoration remain application-owned. Do not combine independent scroll-restoration owners. The corrected development runtime temporarily sets overflow-anchor:none !important on both the host and its actual scroll target, coordinating all owners until the final one is removed. It then restores the original inline value and priority if that declaration still belongs to the style. A different inline declaration written while active is preserved; re-enabling browser anchoring breaks the compensation guarantee. An identical none!important write cannot be distinguished from the owned declaration. Root suppression also disables browser anchoring for other content in that scroll container; do not combine it with a competing root anchoring policy.

Positional order: `buffer` → `scrollTarget`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `buffer` | `number` | `400` | Preload distance beyond the viewport (px) |
| `scrollTarget` | `string` | Not supplied | Scroll target |

## `layout.application`

<a id="entry-layout-application"></a>

Bounded application layout

Use for a bounded workspace shell with author-supplied regions and an explicit scroll owner.

Adds a grid shell, classes for viewport, frame and scroll mode, and the jam-gutter attribute for switchable flush or guttered presentation. content makes the designated main/content region scroll; regions hides its overflow so the author can provide inner scrollers.

The default grid reserves sidebar, header, content and footer areas. frame switches to a row layout with a column frame region.

Provide a bounded-height parent unless viewport is true. Load the framework stylesheet and supply children carrying the expected role classes.

Uses reversible class and attrs plugins (writing jam-gutter); it does not construct, destroy or observe regions.

Direct children use jam-sidebar-style, jam-header-style, jam-main-style or jam-layout-content, and jam-footer-style. With frame true, place header/main/footer inside jam-frame-style. In regions mode explicitly size and enable scrolling on inner regions.

The style does not infer regions, create children or automatically make each region scroll. A tabs/navigation builder and application routing remain separate responsibilities.

Positional order: `viewport` → `scroll` → `frame` → `gutter`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `viewport` | `boolean` | `false` | Fill the viewport |
| `scroll` | `string` | `content` | Scrolling region policy<br>Options: `content` — Content scrolls, `regions` — Regions scroll independently |
| `frame` | `boolean` | `false` | Use a content frame |
| `gutter` | `string` | `auto` | Shell gutter mode<br>Options: `auto` — Follow active theme and user preference, `on` — Always guttered, `off` — Always flush |

hosts: `HTMLElement`.

Developer examples require a matching Playground that serves these fixtures:

- `#/testground?jaml=intent-layout-application`

## `layout.connections`

<a id="entry-layout-connections"></a>

Container connections

Declare native Lychee connections between descendant nodes inside a diagram or canvas container.

Mounts a LycheeConnections controller on the host, wires declarative edge definitions with optional shared line options and obstacle routing, and disposes all lines and observers on style teardown.

Requires a positioned container whose descendant endpoints match the selectors declared in connections.

Combine with interact.panNZoom for interactive diagrams; mark non-endpoint blockers with jam-lychee-obstacle when obstacle routing is enabled.

Positional order: `connections` → `lineOption` → `routing`.

| Argument | Type | Contract |
| --- | --- | --- |
| `connections` | `array` | Connection definitions connecting descendant elements<br>Shorthand |
| `lineOption` | `dictionary` | Default Lychee line options shared by connections |
| `routing` | `dictionaryOrBoolean` | Automatic port selection and obstacle-avoiding routing configuration |

## `layout.keep.width`

<a id="entry-layout-keep-width"></a>

Keep width

Keep a measured width stable after content settles.

Waits for awaiter or the configured delay, then captures width before repaint; removal releases the captured dimension constraint.

Choose an explicit awaiter when readiness is known. The deferred callback has no cancellation guard, so removing the style before it resolves can still apply the size lock.

Positional order: `delay` → `awaiter`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `delay` | `number` | `20` | Delay |
| `awaiter` | `promiseOrString` | Not supplied | Awaiter |

## `layout.keep.height`

<a id="entry-layout-keep-height"></a>

Keep height

Keep a measured height stable after content settles.

Waits for awaiter or the configured delay, then captures height before repaint; removal releases the captured dimension constraint.

Choose an explicit awaiter when readiness is known. The deferred callback has no cancellation guard, so removing the style before it resolves can still apply the size lock.

Positional order: `delay` → `awaiter`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `delay` | `number` | `20` | Delay |
| `awaiter` | `promiseOrString` | Not supplied | Awaiter |
