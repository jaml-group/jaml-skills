# `Plugins.shortcut`

<!-- Generated from native authoring; do not edit. -->

[中文](shortcut.zh.md)

<a id="entry-shortcut"></a>

Action shortcuts

Offer application-defined actions on a hovered surface or from a button.

Pass an object to Plugins.shortcut({ selector, triggerSelector?, optionsGetter, container?, allowOverflow?, position?, align?, alignWithCursor?, dynamic?, autoFlip?, edgePadding?, class? }). selector matches the hovered surface. triggerSelector optionally matches a native or Jam-UI button whose activation opens the same popup. Placement options forward to both hover and trigger activation (trigger activation always uses click, alignWithCursor: false, dynamic: false). optionsGetter(target) receives the hovered surface or the activated button and returns the action ElementOption array. container resolves the popup host. Without an options provider no popup is created.

A direct trigger uses the button's native activation with mouse, Enter, Space or touch. Focus moves to the first enabled action. Escape or a completed command returns focus to the trigger when focus is still inside the popup and the trigger is available. Keep providers and actions application-owned and encode external query values. Unplug removes the owned listeners and popup.

Positional order: `selector` → `triggerSelector` → `optionsGetter` → `container` → `allowOverflow` → `position` → `align` → `alignWithCursor` → `dynamic` → `autoFlip` → `edgePadding` → `class`.

| Argument | Type | Contract |
| --- | --- | --- |
| `selector` | `string` | Selector matching hovered surfaces that open the shortcut popup. |
| `triggerSelector` | `string` | Optional selector matching a native or Jam-UI button whose activation opens the same shortcut popup. |
| `optionsGetter` | `function` | Provider receiving the hovered surface or activated trigger button and returning an ElementOption array. |
| `container` | `functionOrAny` | Popup container element, selector, or resolver function. |
| `allowOverflow` | `boolean` | Allow the popup to overflow container bounds. |
| `position` | `string` | Preferred popup placement side relative to the target (for example top, bottom, left, or right). |
| `align` | `arrayOrString` | Popup alignment along the cross axis (for example left, right, center, or an edge pair). |
| `alignWithCursor` | `boolean` | Anchor hover popups to the pointer position; set false to anchor directly to the matched surface. |
| `dynamic` | `boolean` | Track pointer movement while hovering over the matched surface. |
| `autoFlip` | `boolean` | Flip to the opposite side when the preferred side overflows the container. |
| `edgePadding` | `numberOrString` | Minimum clearance from container edges. |
| `class` | `string` | Additional CSS class applied to the shortcut popup. |

```javascript jaml-playground
export default {
    type: 'container',
    plugins: [
        Plugins.shortcut({
            selector: '.jam-option',
            optionsGetter: (target) => [
                {
                    name: 'Search DuckDuckGo',
                    onclick: () => window.open(`https://duckduckgo.com/?q=${encodeURIComponent(target.textContent ?? '')}`, '_blank', 'noopener,noreferrer')
                }
            ]
        })
    ],
    components: [
        {
            type: 'radio',
            cap: 'Search target',
            data: [
                { name: 'JAM-UI', value: 'jam-ui' },
                { name: 'JavaScript', value: 'js' }
            ]
        }
    ]
};
```

---

## `shortcut.selection`

<a id="entry-shortcut-selection"></a>

Selection actions

Offer actions for the currently selected text inside a container without building a manual popup or scroll tracker.

Listens to selectionchange, scroll, resize, and layout changes while text is selected, mounts one shared SafouShortcuts inside container, clips the range to visible container bounds, and repositions with moveToTarget without replaying the entry animation. Pointerdown on the popup preserves text selection; Tab focuses the first enabled action and Escape dismisses the current range.

Supply optionsGetter and plug onto the scrollable container or an ancestor of the selectable content.

Unmount hides the popup; unplug releases document/viewport listeners, ResizeObserver, animation frames, and destroys the popup.

Interactive controls, hidden elements, contenteditable regions, and jam-shortcuts are excluded by default. Call plugin.refresh() or plugin.dismiss() if external application state disables actions while a selection remains active.

Positional order: `selector` → `excludeSelector` → `optionsGetter` → `container` → `clipContainer` → `position` → `align` → `autoFlip` → `allowOverflow` → `bias` → `edgePadding` → `class` → `dismissOnAction`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `selector` | `string` | Not supplied | Optional selector for eligible selectable regions within the host; start and end must stay within one matched element. |
| `excludeSelector` | `string` | Not supplied | Additional CSS selector of elements excluded from selection extraction. |
| `optionsGetter` | `function` | Not supplied | Provider receiving { target, text, range, selection, rect, dismiss } and returning ElementOption[]; empty result hides the popup. |
| `container` | `functionOrAny` | Not supplied | Popup container element, selector, or resolver; defaults to the plugged host. |
| `clipContainer` | `functionOrAny` | Not supplied | Scroll/clip bounds container for the visible selection rect; defaults to container. |
| `position` | `string` | `top` | Preferred popup placement side relative to the visible selection rect. |
| `align` | `arrayOrString` | `right` | Popup alignment along the cross axis. |
| `autoFlip` | `boolean` | `true` | Flip to the opposite side when the preferred side overflows container. |
| `allowOverflow` | `boolean` | `false` | Allow the popup to overflow container bounds. |
| `bias` | `number` | `5` | Offset distance in pixels from the visible selection rect. |
| `edgePadding` | `numberOrString` | `0.5rem` | Container edge clearance. |
| `class` | `string` | Not supplied | Popup CSS class. |
| `dismissOnAction` | `boolean` | `true` | Dismiss the shortcut after an action button click completes. |

Shows a shared `<jam-shortcuts>` action bar anchored to the visible bounds of a non-collapsed text selection inside a scrollable container. During drag selection, scroll, or layout reflow, the popup repositions in place without replaying its entrance animation.

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['css(max-height:14rem;overflow:auto;padding:1rem;display:grid;gap:0.75rem)'],
    plugins: [
        Plugins.shortcut.selection({
            selector: '[data-quote-source]',
            optionsGetter: ({ text, dismiss, selection }) => [
                {
                    name: 'Quote',
                    icon: 'fas fa-quote-left',
                    onclick: () => {
                        dismiss();
                        selection.removeAllRanges();
                        jam.nutmeg.info(`Quoted: ${text.slice(0, 40)}`);
                    }
                }
            ]
        })
    ],
    components: [
        {
            type: 'container',
            attrs: { 'data-quote-source': 'msg-1' },
            components: [
                {
                    type: 'vanilla-p',
                    textContent: 'Select any part of this message to open the native selection shortcut above the visible range.'
                }
            ]
        }
    ]
};
```

---

## `shortcut.search`

<a id="entry-shortcut-search"></a>

Search

Offer web-search actions for hovered text.

On matching target mouseenter, shows built-in Baidu/Bing/Google options whose clicks open searches for the target text.

Provide selector and the referenced icon assets.

Unplug removes the host listener and destroys the popup.

The preset keeps its built-in search actions even when optionsGetter is supplied. Search text is interpolated without URL encoding; use Plugins.shortcut({ selector, optionsGetter }) for custom actions and encoded queries.

Positional order: `selector` → `optionsGetter` → `container` → `allowOverflow` → `class`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `selector` | `string` | Not supplied | Selector for elements that show search shortcuts. |
| `optionsGetter` | `function` | Not supplied | Declared for compatibility; cannot replace this preset’s built-in provider. Use Plugins.shortcut for custom actions. |
| `container` | `functionOrString` | Not supplied | Popup container resolver. |
| `allowOverflow` | `boolean` | `false` | Allow popup overflow. |
| `class` | `string` | Not supplied | Popup CSS class. |

Shows a search-engine shortcut popup when hovering over elements matching a selector. By default it provides Baidu, Bing, and Google search buttons that open the selected text in a new tab.

The shortcut provider contract is `optionsGetter(target) => ElementOption[]`. The current `shortcut.search` preset supplies its own provider, which takes precedence over a caller-provided `optionsGetter`; that option cannot currently replace the preset’s search entries.

```javascript jaml-playground
export default {
    type: 'container',
    plugins: ["shortcut.search({selector:'.jam-option'})"],
    components: [
        { type: 'label', cap: 'Select a scientist to search:' },
        {
            type: 'radio',
            cap: 'Scientists',
            data: [
                { name: 'Albert Einstein', value: 'einstein' },
                { name: 'Isaac Newton', value: 'newton' },
                { name: 'Niels Bohr', value: 'bohr' }
            ]
        }
    ]
};
```
