# SatsumaSelectable — Spatial & Item Selection Plugin

[中文](selectable.zh.md)

Use [`interact.selectable`](../Styles/interact.md#entry-interact-selectable) to manage click selection, optional marquee box selection, group dragging, and group resizing on matching elements inside a container through native `AbstractElement.selected` (`.jam-selected`) state.

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['layout.flex(gap:0.75rem)', 'css(padding:1rem;min-height:8rem)', Styles.interact.selectable({ selector: '.item', marquee: true, toggle: true })],
    components: [
        { type: 'card', class: 'item', cap: 'Alpha', styles: ['css(width:8rem)'] },
        { type: 'card', class: 'item', cap: 'Beta', styles: ['css(width:8rem)'] },
        { type: 'card', class: 'item', cap: 'Gamma', styles: ['css(width:8rem)'] }
    ]
};
```

## Element selection state & events

Every `AbstractElement` exposes a boolean `selected` property (and `jam.toggleSelect(el, selected?)` works on any `Element`):

-   Setting `el.selected = true` / `false` toggles the `.jam-selected` class and dispatches a `selectedchange` event (`detail: { selected, oldSelected }`) on the element.
-   For elements with `role="treeitem"`, `role="option"`, or `role="gridcell"`, `selected` automatically synchronizes `aria-selected`.
-   When selection changes inside a `SatsumaSelectable` host, the host emits `selectionchange` (`detail: { selected, added, removed, originalEvent }`) and invokes the optional `change` callback.

### Themeable selection visuals

The default `.jam-selected` and `.jam-selected:focus-visible` outlines can be customized per surface using CSS custom properties without fighting selector specificity:

| Custom property                       | Default                                       | Purpose                                   |
| ------------------------------------- | --------------------------------------------- | ----------------------------------------- |
| `--jam-selected-outline`              | `0.125rem solid var(--jam-color-fg-strong)`   | Resting selection outline                 |
| `--jam-selected-outline-offset`       | `0.125rem`                                    | Resting outline offset                    |
| `--jam-selected-focus-outline`        | `0.1875rem double var(--jam-color-fg-strong)` | Focus-visible outline on selected element |
| `--jam-selected-focus-outline-offset` | `0.25rem`                                     | Focus-visible outline offset              |

Set `--jam-selected-outline: none` when a component renders its own branded border or glow ring on `.jam-selected`.

## Direct API

`new SatsumaSelectable(target, option?)` attaches selection immediately to `target`. `SatsumaSelectable.get(target)` returns the active controller for a container, and `SatsumaSelectable.closest(element)` locates the owning controller for a selectable item.

### Options (`SelectableOption`)

-   `enabled?: boolean` — Enable or disable gesture handling (default `true`).
-   `selector?: string` — CSS selector for selectable items (default `':scope > *'`).
-   `hit?: 'touch' | 'contain'` — Marquee intersection rule (default `'touch'`).
-   `marquee?: boolean | 'shift' | 'meta'` — Empty-canvas marquee drag policy (default `true`). Use `'shift'`, `'meta'`, or `false` on pan-first canvases (`PearPanNZoom`) so plain empty-canvas drags pan normally; when marquee claims a drag it calls `claimPanZoomEvent`. Setting `marquee: false` also stamps `jam-selectable-marquee="false"` so touch scrolling remains enabled.
-   `multiple?: boolean` — Allow multi-item selection (default `true`; set `false` for single-select).
-   `toggle?: boolean` — Plain-clicking the sole selected item clears selection (default `false`).
-   `avoid?: string` — CSS selector for nested interactive controls whose native clicks are preserved.
-   `acceptItem?: (element: HTMLElement, event: Event) => boolean` — Optional hit-test filter (for example, rejecting clicks in an invisible proximity halo so they deselect instead).
-   `syncAria?: boolean | 'aria-selected' | 'aria-pressed'` — Project selection state onto ARIA attributes (`true` chooses `aria-selected` for `treeitem`/`option`/`gridcell`/`row`/`tab` and `aria-pressed` for buttons; default `false`).
-   `rovingTabIndex?: boolean` — Maintain `tabIndex = 0` on the active/first selected item and `-1` on peers (default `false`).
-   `move?: boolean` — Dragging one selected item moves all other selected `interact.movable` or `DamsonDragNDrop.delegate` items together (default `true`).
-   `resize?: boolean | SelectionResizeOption` — Enables group bounds and 8-direction group resize handles when 2 or more items are selected (default `false`).
-   `change?: (event: SelectableChange) => void` — Selection commit callback.

### Group resize (`resize` & `SelectionResizeOption`)

When `resize` is `true` or a `SelectionResizeOption` object and **2 or more** items are selected, `SatsumaSelectable` renders a shared selection bounds box with 8-direction resize handles (`n`, `ne`, `e`, `se`, `s`, `sw`, `w`, `nw`):

-   **Default behavior:** Resizing redistributes selected HTML elements within the new group bounds while keeping each item's own width and height fixed. Hold `Shift` on a corner handle to preserve aspect ratio.
-   **Cancellation:** Pressing `Escape`, calling `controller.cancel()`, or losing window focus cancels an active group resize and restores prior positions.
-   **Custom geometry (`SelectionResizeOption`):**
    -   `bounds?: (targets: Element[]) => RectType` — Supply custom viewport-coordinate bounds for the selected items.
    -   `begin?: (targets: Element[], bounds: RectType) => SelectionResizeSession | false` — Start a custom resize session returning `{ update(bounds), commit(), cancel() }` so an editor retains model ownership, or return `false` to decline.
-   **Events:** The host emits `selectionresizestart` (`{ targets, bounds }`), `selectionresizing` (`{ targets, bounds, previousBounds }`), `selectionresizeend` (`{ targets, bounds, previousBounds }`), and `selectionresizecancel` (`{ targets, bounds }`).
-   **Keyboard:** Focused resize handles support Arrow-key stepping (with `Shift` for larger steps / proportional corner stepping) and `Escape` to cancel.

### Methods & keyboard behavior

-   `controller.selected` — Returns currently selected matching elements.
-   `controller.select(elements, originalEvent?)` — Replaces the current selection and emits `selectionchange`.
-   `controller.clear()` — Clears selection.
-   `controller.refresh()` — Recomputes group resize bounds after external layout changes.
-   `controller.cancel()` — Cancels an active marquee, group move, or group resize (`Escape` cancels automatically).
-   `controller.destroy()` — Cancels active gestures, tears down resize handles and listeners, and restores host attributes.
-   Focused `jam-button` items inside a `.jam-selectable` container preserve `Shift`, `Ctrl`, and `Meta` modifiers on `Enter` / `Space` activation so keyboard multi-select works natively.

## Choosing a selection owner

-   **`interact.selectable` + `selected`:** 2D canvases, diagrams, timelines, and multi-select element collections (~100–300 visible DOM items) needing marquee, group move, or group resize.
-   **`buttongroup-radio` / `buttongroup-ghostradio` + `check.accent`:** Segmented single-select tabs and filter strips.
-   **`tree-radio` / `table`:** Virtualized or large (1,000+ row) collections where off-DOM rows live in a data model.
-   **`switch` / `switch-button`:** Independent boolean on/off toggles.
