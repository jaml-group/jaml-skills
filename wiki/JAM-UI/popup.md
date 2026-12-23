# popup

[中文](popup.zh.md)

**Class:** `PapayaPopup` · **Type:** `"popup"` · **Extends:** `AbstractElement` · **Global:** `papaya`

`PapayaPopup` is a floating overlay element. It is **not** placed via JAML (`type: 'popup'` is not a valid JAML component entry). Instead it is triggered imperatively — via the `papaya` global singleton, or via the `element.popup()` helper available on every JAM-UI element.

---

## Root-bound flyouts

The current development runtime provides `jam.flyout(root, content, options)` and `jam.closeFlyout()` on the shared popup owner. `papaya.show(root, content, { type: "flyout" })` and a dedicated `new jam.PapayaPopup({ type: "flyout" })` select the same profile. Use a dedicated instance when independent owners must not close one another's presentation.

A flyout attaches to `top`, `bottom`, `left` or `right`, defaulting to `bottom`, zero gap and start alignment. Above/below, both popup and content are capped by the root's border-box width; left/right, by its height. Content can be smaller and overflow scrolls. `align` can choose the opposite cross-axis edge, `bias` sets the gap, and `autoFlip` responds to available space. In the current development runtime, automatic positioning observes popup size changes and refreshes placement after pending layout work. Target or custom geometry changes still need an appropriate position refresh. Flyouts enable `moreSteady` by default; see [dynamic content and edge anchoring](#dynamic-content-and-edge-anchoring).

Entry slides outward from the actual edge in 200ms and exit returns in 150ms. Set `showAnima: "none", hideAnima: "none"` for immediate appearance/dismissal. Profile changes release flyout sizing. Scaled, rotated or CSS-zoomed popup ancestors are outside this positioning contract.

```javascript
jam.flyout(composerElement, suggestionContent, {
    position: 'top',
    showAnima: 'none',
    hideAnima: 'none'
});
```

For custom geometry, `snapTo` also accepts a client-coordinate `{ left, top, width, height }` rectangle or resolver `(target, popup) => rectangle`. `destination` accepts `{ x, y }` or a resolver returning that coordinate or undefined; it sets the preferred destination before the first placement, retaining snap bounds and flip rules. Use `align: []` when the preferred cross-axis coordinate must remain unconstrained by alignment. `moveToTarget()` re-evaluates these resolvers. Keep resolver callbacks free of presentation mutations.

A bare flyout does not own menu semantics, keyboard navigation or focus management. [Compose input](input.md#compose-input-and-inline-tokens) already owns these for suggestions, including its own flyout; configure that owner instead of adding a second popup.

---

## Dynamic content and edge anchoring

Use `moreSteady` when an anchored popup changes size while visible, such as filtered suggestions or asynchronously populated options. It anchors the edge nearest the target so content grows away from it. For a popup above a composer, adding rows grows upward while the bottom edge stays attached. This avoids the transient downward growth that can produce page overflow before the next position measurement.

| Placement | Fixed popup edge | Growth direction |
| --------- | ---------------- | ---------------- |
| `top`     | Bottom           | Up               |
| `bottom`  | Top              | Down             |
| `left`    | Right            | Left             |
| `right`   | Left             | Right            |

This is CSS edge anchoring, not a debounce, delay or suppression of small movements. In the **current development runtime**, the `flyout` and `floatingTip` profiles enable it; the base popup default remains `false`. Explicit `moreSteady: false` opts out. Check the runtime bundled with an application before relying on the development flyout default; setting `moreSteady: true` explicitly makes the intended behavior clear.

### Resize example

This example uses the button's owned popup. Click the content to grow or shrink it. Reserve space above the trigger; `autoFlip: false` isolates growth on one side and is not a general overflow remedy.

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Open resizing flyout',
    style: { marginTop: '12rem', width: '18rem' },
    onclick: function () {
        const content = document.createElement('button');
        content.textContent = 'Click to grow / shrink';
        content.style.width = '16rem';
        content.style.height = '3rem';
        content.onclick = () => {
            content.style.height = content.style.height === '3rem' ? '8rem' : '3rem';
        };
        this.popup(content, {
            type: 'flyout',
            position: 'top',
            moreSteady: true,
            autoFlip: false,
            click2Hide: false,
            showAnima: 'none',
            hideAnima: 'none'
        });
    }
};
```

Use the existing popup owner and its close/disposal lifecycle; do not add another overlay or a timer just to compensate for size growth. The example deliberately leaves keyboard and focus behavior to the application; a flyout profile does not implement a menu or dialog.

### What still needs positioning

For a known application-owned content change, prefer manual positioning: prepare the settled data, apply the content change, then call `await popup.updatePosition()` once at that boundary. Avoid revealing loading placeholders and rebuilding/repositioning through every intermediate snapshot when the final content can be prepared first. `moreSteady` is not a substitute for this update ownership.

Edge anchoring does not replace measurement for viewport constraints, cross-axis alignment, moving targets, custom geometry or choosing another side. Automatic popup size observation still performs placement work. With `manuallyUpdatePos: true`, the caller remains responsible for position updates; `moreSteady` does not enable automatic positioning.

In the current development runtime, a live `moveToTarget()` update that flips to another side also switches the anchored edge and remeasures before committing placement. Subsequent growth therefore follows the new side. Older runtimes can retain the previous anchor after a live flip; verify the runtime bundled with the application. Edge anchoring does not guarantee that oversized content fits the viewport.

---

## `papaya` — global singleton

`papaya` is a globally available `PapayaPopup` instance created once at startup. Use it to show persistent or reused popups.

```javascript
// Show a popup anchored to a button
const btn = document.querySelector('#my-button');
papaya.show(btn, 'Hello from popup!');

// Hide it
papaya.hide();

// Hide after 500ms
papaya.hide(500);
```

---

## `papaya.show(target, content, option?)`

Show the popup anchored to `target`.

| Argument  | Type                        | Description                                                                              |
| --------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| `target`  | `HTMLElement \| MouseEvent` | Element to anchor to, or a mouse event (for cursor-relative positioning).                |
| `content` | `any \| Function`           | Content to display. Can be a string, DOM node, or `(target, popup) => content` function. |
| `option`  | `ShowPopupOption`           | Display options (see below).                                                             |

---

## `papaya.hide(delay?)`

Hide the popup after an optional delay (ms).

---

## `element.popup()` — helper on every JAM-UI element

Every JAM-UI element has a `popup()` and `closePopup()` method inherited from `AbstractElement`. These show a per-element popup without needing the global singleton.

```javascript
const input = model.ref.emailInput;
input.popup('Please enter a valid email address', {
    position: 'bottom',
    showDelay: 0
});

// Close it after 2 seconds
setTimeout(() => input.closePopup(200), 2000);
```

Inside an element hook (`onclick`, etc.) use `this` directly:

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Email',
    onvaluechange: function (value) {
        // this = the input element
        if (!value.includes('@')) {
            this.popup('Please enter a valid email address', { position: 'bottom' });
        } else {
            this.closePopup();
        }
    }
};
```

---

## `element.popup(message, option?)`

| Argument  | Type              | Description                                                                            |
| --------- | ----------------- | -------------------------------------------------------------------------------------- |
| `message` | `any`             | Content to show. HTML strings and DOM nodes are supported.                             |
| `option`  | `ShowPopupOption` | Display options (see below). Defaults to `unified: true`, `clickElsewhere2Hide: true`. |

## `element.closePopup(delay?)`

Hide the element's popup.

---

## Declarative: `tip` and `help` params

For common use cases, use the declarative `tip` and `help` params instead of calling `popup()` directly. The parent element must include the corresponding plugin in its `plugins` array: `'popup.tip'` for tip support, `'popup.helper'` for help support.

```json jaml-playground
{
    "type": "input",
    "cap": "Password",
    "plugins": ["popup.tip", "popup.helper"],
    "tip": "Hover to see requirements",
    "help": "Password must be at least 8 characters with one number."
}
```

-   `tip` — shows on hover after a delay, uses `PopupType.tip` profile. Requires `plugins: ['popup.tip']` on the element or a parent.
-   `help` — shows as a persistent help popup, uses `PopupType.help` profile. Requires `plugins: ['popup.helper']` on the element or a parent.

---

## Anchor spacing, container clearance and width

In runtimes supporting `edgePadding`, `bias` controls the gap from the anchor, while `edgePadding` independently controls clearance from the positioning container's edges. Omitted `edgePadding` retains `bias / 2`; explicit `0` allows flush placement. `allowOverflow: true` bypasses this edge clamp. Popup `edgePadding` accepts a CSS length such as `'0.5rem'`, or a numeric geometry value in pixels. CSS lengths are resolved again during subsequent position updates.

For example, an integration with an existing `anchor` and `content` can use:

```javascript
jam.dropDown(anchor, content, {
    container: document.body,
    edgePadding: '0.5rem',
    style: {
        width: 'auto',
        boxSizing: 'border-box',
        maxWidth: 'calc(100vw - 1rem)'
    }
});
```

Edge clearance constrains position; it does not automatically shrink oversized generic popup/dropdown content. The content owns its width and maximum width, and `option.style` applies to that content. The example's viewport bound matches its body container and twice the requested clearance. A custom container needs a matching content bound. Flyout cross-axis sizing remains a separate contract. For theme panel popups, use the supported [`popupEdgePadding` option](../JAML/component.md#theme-panel-composition-and-readiness).

## `ShowPopupOption` fields

| Field                  | Type                                 | Default                                                     | Description                                                                                                                                               |
| ---------------------- | ------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `edgePadding`          | `number \| string`                   | `bias / 2` when omitted                                     | Independent container edge clearance; CSS lengths supported, zero allows flush placement.                                                                 |
| `bias`                 | `number`                             | Profile-dependent                                           | Anchor gap in geometry pixels; also supplies the legacy edge fallback when `edgePadding` is omitted.                                                      |
| `position`             | `PositionString`                     | `'top'`                                                     | Popup placement: `'top'`, `'bottom'`, `'left'`, `'right'`, `'bottom-right'`, etc.                                                                         |
| `align`                | `MoveAlign \| MoveAlign[] \| string` | —                                                           | Alignment override passed to `MelonMove` for popup positioning.                                                                                           |
| `snapTo`               | `'cursor' \| 'target'`               | `'target'`                                                  | What the popup snaps to for positioning — the cursor or the target element.                                                                               |
| `triggerBy`            | `'click' \| 'hover' \| 'rightClick'` | `'click'`                                                   | What triggers the popup to show.                                                                                                                          |
| `showDelay`            | `number`                             | `0`                                                         | Delay in ms before showing.                                                                                                                               |
| `hideDelay`            | `number`                             | `0`                                                         | Delay in ms before hiding (auto-calculated for hover mode when not set).                                                                                  |
| `stay`                 | `boolean`                            | `true`                                                      | Keep showing when hovering over the popup itself.                                                                                                         |
| `exclusive`            | `boolean \| string`                  | `false`                                                     | Hide other popups of the same type when this shows.                                                                                                       |
| `unified`              | `boolean`                            | `false`                                                     | Use a single popup instance for the element (reuse across calls).                                                                                         |
| `dynamic`              | `boolean \| Function`                | `false`                                                     | Popup follows the cursor.                                                                                                                                 |
| `moreSteady`           | `boolean`                            | Base: `false`; development `flyout` / `floatingTip`: `true` | Anchors the appropriate edge so resizing grows away from the target. See [edge anchoring, defaults and limitations](#dynamic-content-and-edge-anchoring). |
| `click2Hide`           | `boolean`                            | `false`                                                     | Clicking the popup hides it.                                                                                                                              |
| `clickElsewhere2Hide`  | `boolean`                            | `true`                                                      | Clicking outside hides the popup (uses `composedPath()` so Shadow DOM descendants of the popup or anchor stay inside).                                    |
| `autoFlip`             | `boolean \| 'initial'`               | `true` (`floatingTip`: `'initial'`)                         | `true` flips whenever overflow occurs; `'initial'` flips only on first placement and locks that side; `false` never flips.                                |
| `fitViewport`          | `'flip' \| 'shrink' \| 'hide'`       | `'flip'`                                                    | Viewport-fit policy: `'flip'` repositions/flips, `'shrink'` constrains dimensions with scroll overflow, `'hide'` hides when it cannot fit.                |
| `initialFocus`         | `boolean \| string \| Function`      | `false`                                                     | Opt-in initial focus on show: `true` focuses first focusable descendant, string selector, or `(popup) => HTMLElement \| null`.                            |
| `restoreFocus`         | `boolean`                            | `false`                                                     | Opt-in focus restoration to the previously focused element on dismissal (skipped if focus moved elsewhere intentionally).                                 |
| `dismissOnEscape`      | `boolean`                            | `false`                                                     | Opt-in Escape key dismissal.                                                                                                                              |
| `dismissOnFocusOut`    | `boolean`                            | `false`                                                     | Opt-in dismissal when focus leaves the popup (and its anchor/submenus).                                                                                   |
| `syncAriaExpanded`     | `boolean`                            | `false`                                                     | Opt-in synchronization of `aria-expanded` and `aria-controls` on the anchor element while visible.                                                        |
| `role`                 | `'dialog' \| 'menu' \| 'listbox'`    | —                                                           | Optional ARIA role applied to the popup while shown and restored on hide.                                                                                 |
| `ariaLabel`            | `string`                             | —                                                           | Optional accessible `aria-label` applied to the popup while shown and restored on hide.                                                                   |
| `alignWithCursor`      | `boolean \| Function`                | `true`                                                      | Align arrow with cursor position.                                                                                                                         |
| `arrowAlignWithCursor` | `boolean`                            | `true`                                                      | Keep arrow pointing at cursor.                                                                                                                            |
| `allowOverflow`        | `boolean \| Function`                | `false`                                                     | Allow popup to overflow scroll container.                                                                                                                 |
| `showArrow`            | `boolean`                            | `true`                                                      | Show the directional arrow.                                                                                                                               |
| `showAnima`            | `string`                             | `'show-popup 300ms ease-out'`                               | CSS animation for show.                                                                                                                                   |
| `hideAnima`            | `string`                             | `'hide-popup 250ms ease-in-out forwards'`                   | CSS animation for hide.                                                                                                                                   |
| `container`            | `HTMLElement \| Function`            | `document.body`                                             | Container element to append the popup into.                                                                                                               |
| `manuallyUpdatePos`    | `boolean`                            | `false`                                                     | Disable automatic position updates. Set `true` when controlling position manually.                                                                        |
| `moveAlong`            | `boolean`                            | `false`                                                     | Popup follows the target element when it moves (e.g. during drag).                                                                                        |
| `moveAlongThrottle`    | `number`                             | `25`                                                        | Throttle interval for move-along behavior in ms.                                                                                                          |
| `moveDebug`            | `boolean \| number`                  | `false`                                                     | Enable debug mode for position calculation.                                                                                                               |
| `noFlash`              | `boolean`                            | `false`                                                     | Prevent flash animation when re-showing a previously visible popup.                                                                                       |
| `color`                | `ColorType`                          | —                                                           | Popup accent color.                                                                                                                                       |
| `style`                | `Dictionary \| string`               | —                                                           | Inline styles to apply to the popup content.                                                                                                              |

---

## Events

| Event           | Detail                                          | Description                                                                                                                                                        |
| --------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `showing`       | `{ target, content, container, popup }`         | Frozen presentation snapshot after content attachment and the show/positioning path. With manual positioning, the caller still needs its first `updatePosition()`. |
| `hidestart`     | Presentation snapshot, or `undefined`           | Closing starts, before the hide delay/exit animation. Detail is absent when no logical presentation was created.                                                   |
| `contentretire` | `{ target, content, container, popup, reason }` | Frozen snapshot retired exactly once, with reason `'replace'`, `'hide'` or `'destroy'`. Own final content cleanup here.                                            |
| `hiding`        | —                                               | Exit-completion notification before final hide/remove cleanup; this is not hide start.                                                                             |

---

### Helper content, focus and dismissal timing

A JAML definition passed to `jam.popup` / `jam.dropDown` is built directly as component content, without constructing a reactive `Model`. For content using model-owned vars, explicitly construct `new jam.Model(definition)`, seed runtime data through its vars proxy, and pass `model.build()` to the popup; see the [Rename integration](../JAML/purpose-and-composition.md#rename-beside-the-conversation). The presentation adapter retains and destroys that model when its owned content ends, including replacement and owner disposal. Direct definition conversion and `model.build()` do not run the normal model-render path; `onafterrender` is not a popup-visible readiness hook. Descendant render hooks and element mount/init hooks have their own lifetimes; none is a general visibility or focus guarantee.

For application-owned focus, register the `showing` listener on the shared `papaya` popup before calling the helper. Check `event.detail.target` against the owned trigger and identify the owned content through `event.detail.content`. After that signal, verify the intended control is connected, visible and eligible before focusing it. Any deferred focus must be cancellable and guarded against dismissal, replacement or owner disposal. `showing` is not a promise that future data, fonts or layout have settled. The popup's private current-target field is not the public ownership API.

With `manuallyUpdatePos: true`, the `showing` event identifies attached content, but the popup stays hidden awaiting the caller's first position update. Register an owned listener before opening; match both target and content, apply the prepared model data, then `await papaya.updatePosition()` before focusing. `updatePosition()` waits for the native pending-layout boundary before measuring and entering; do not add a guessed animation-frame or timeout delay. On the development runtime with conditional-layout readiness, this includes current `buildIf`/`showIf` work after scalar model-variable assignments, including rows not yet attached. Await its promise: even a no-work position update crosses the native notification microtask before measurement. This is not a general model-flush API for arbitrary nested collection publications or future asynchronous data. The caller must separately await its own asynchronous requests: native layout readiness cannot anticipate future Host/network results. Guard the continuation against close, replacement and disposal, and remove the owned listener with the presentation. For subsequent known updates, finish changing the content before explicitly updating position.

Use `hidestart` for immediate interaction cleanup: clear trigger `aria-expanded`, cancel pending focus and retire input callbacks/subscriptions. Retain rendered content throughout the exit animation. The read-only `showing` property changes later, when the hide delay expires; observing CSS classes is unnecessary for dismissal ownership.

Use `contentretire` to dispose the matching created presentation's model/content. It covers replacement, ordinary hide completion and destruction, including produced content cancelled before showing. Match the frozen target/content snapshot and keep cleanup idempotent, so an old presentation cannot clear its replacement. Queuing a replacement alone does not retire current content; direct `setContent`, `reapplyContent` and sub-tip swaps do not create a new logical presentation. The application still releases resources allocated before the content factory was invoked on its own cancellation/disposal paths.

Because `papaya` is shared, register listeners before opening and scope them to the owned presentation. Remove listeners with the adapter and restore focus only when appropriate. For plugin-owned popups, prefer the [presentation callbacks](../Plugins/popup.md): their hide-start callback only fires when a created presentation exists.

### Viewport fit, anchor observation, Shadow DOM clicks, and opt-in focus lifecycle

-   **`fitViewport` (`'flip' | 'shrink' | 'hide'`, default `'flip'`):** `'shrink'` constrains the popup within the positioning container's available space and enables scrolling when content exceeds viewport height/width; `'hide'` hides the popup when no non-overflowing fit exists.
-   **`autoFlip` (`boolean | 'initial'`):** `false` disables flipping even on first placement; `'initial'` (default on `floatingTip`) flips only on initial show and locks the side afterward to prevent jitter.
-   **Anchor `ResizeObserver` & `composedPath()` outside-click:** Active popups observe anchor element resizes alongside content resizes and re-place automatically. Outside-click detection checks `event.composedPath()`, so clicks inside Shadow DOM controls within the popup or its anchor do not prematurely trigger `clickElsewhere2Hide`.
-   **Opt-in focus lifecycle (`initialFocus`, `restoreFocus`, `dismissOnEscape`, `dismissOnFocusOut`, `syncAriaExpanded`, `role`, `ariaLabel`):** All disabled by default to preserve existing popup behavior. Enable them on interactive popovers/dialogs, or use [`jam.openMenu()`](../utils.md#jamopenmenuanchor-items-options) which configures the full WAI-ARIA menu lifecycle automatically.

---

## `PopupType` enum

Predefined type profiles with specific default options.

| Value                   | Trigger      | Exclusive       | Notes                                        |
| ----------------------- | ------------ | --------------- | -------------------------------------------- |
| `PopupType.default`     | `click`      | No              | General-purpose                              |
| `PopupType.tip`         | `hover`      | `'tip'`         | Tooltip — shows after 1000ms delay           |
| `PopupType.help`        | `click`      | `'help'`        | Help popup                                   |
| `PopupType.title`       | `hover`      | `'title'`       | Title tooltip — shows after 2000ms           |
| `PopupType.floatingTip` | `hover`      | `'floatingTip'` | Follows cursor, no arrow                     |
| `PopupType.contextMenu` | `rightClick` | `'contextMenu'` | Right-click menu, no arrow                   |
| `PopupType.shortcuts`   | `hover`      | `'shortcuts'`   | Shortcut overlay, no arrow                   |
| `PopupType.selector`    | `click`      | `'selector'`    | Selector dropdown                            |
| `PopupType.dropDown`    | `click`      | `'dropDown'`    | Dropdown menu with expand/collapse animation |

```javascript
import { PapayaPopup, PopupType } from 'jam-ui';

papaya.show(target, content, {
    ...getPopupProfile(PopupType.tip),
    showDelay: 500
});
// Shorthand for dropdown
jam.dropDown(target, content, { position: 'bottom' });
```

---

## Instance properties & methods

### Properties

| Property            | Type                      | Description                                                                                                                                    |
| ------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `popup.target`      | `Function \| HTMLElement` | Get/set the target element (or a function returning it) to anchor to.                                                                          |
| `popup.eventTarget` | `HTMLElement`             | Get/set the element that receives the trigger events.                                                                                          |
| `popup.showing`     | `boolean`                 | Read-only active-show state; becomes false before animated exit completes. See [dismissal timing](#helper-content-focus-and-dismissal-timing). |
| `popup.content`     | `any \| Function`         | Get/set the popup content.                                                                                                                     |

### Methods

| Method                           | Description                                                                                                                            |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `popup.setContent(content)`      | Update the popup content at runtime without re-showing.                                                                                |
| `popup.reapplyContent()`         | Re-apply the current content (useful when content is a function).                                                                      |
| `popup.updatePosition(noFlash?)` | Manually recalculate and apply the popup position.                                                                                     |
| `popup.moveToCursor()`           | Move the popup to the current cursor position.                                                                                         |
| `popup.moveToCoord(coord)`       | Move the popup to a specific `{ x, y }` coordinate.                                                                                    |
| `popup.moveToTarget()`           | Move the popup to follow the target element.                                                                                           |
| `popup.bindEvents()`             | Bind trigger events on `eventTarget`. Optional when the owner calls `show()` from its own event handlers; bind only once per instance. |
| `popup.destroy()`                | Clean up the popup instance.                                                                                                           |

### Static methods

| Method                             | Description                                                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `PapayaPopup.hideAllTips(filter?)` | Hide all popups, or only those accepted by `(popup) => boolean`. For example, `PapayaPopup.hideAllTips(popup => popup.type === 'tip')`. |

---

## Slots

| Slot             | Description                                       |
| ---------------- | ------------------------------------------------- |
| `rect` (default) | Main content area of the popup.                   |
| `arrow`          | Directional arrow element pointing at the target. |

---

## Creating a standalone popup

For a persistent or specially configured popup, create a `PapayaPopup` instance directly:

```javascript
import { PapayaPopup, PopupType } from 'jam-ui';

const myPopup = new PapayaPopup({
    type: PopupType.contextMenu,
    removeOnHiding: false
});

myPopup.bindEvents(); // if using eventTarget
myPopup.show(target, content, { position: 'bottom' });
```

---

## Examples

### Basic anchored popup

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Show Info',
    onfocus: function () {
        this.popup('This field accepts text input', {
            position: 'top',
            showDelay: 0
        });
    }
};
```

### Validation help with element.popup()

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'input',
            cap: 'Password',
            rules: { required: true, minLength: 8 },
            onvaluechange: function (value) {
                if (value && value.length < 8) {
                    this.popup('At least 8 characters required', {
                        position: 'bottom',
                        color: 'warn'
                    });
                } else {
                    this.closePopup();
                }
            }
        }
    ]
};
```

### Right-click context menu

Use the element-owned popup with the context-menu profile, so the trigger owns its popup lifetime. Changing an existing popup's `type` alone does not apply that profile's trigger or placement defaults.

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Right-click me',
    styles: ['css(padding:1rem;border:0.0625rem dashed currentColor)'],
    oncontextmenu(event) {
        event.preventDefault();
        event.stopPropagation();
        this.popup(
            {
                type: 'wrapper',
                styles: ['wrapper.buttonwrapper'],
                components: [
                    { type: 'button', cap: 'Edit', onclick: () => nutmeg.info('Edit selected') },
                    { type: 'button', cap: 'Copy', onclick: () => nutmeg.info('Copy selected') }
                ]
            },
            { type: 'contextMenu', click2Hide: true }
        );
    }
};
```

### Dynamic popup following the cursor

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Hover for details',
    onfocus: function () {
        this.popup('This popup follows your mouse', {
            dynamic: true,
            position: 'bottom-right',
            showArrow: false,
            showDelay: 0
        });
    }
};
```

### Tooltip-style with delay

```json jaml-playground
{
    "type": "input",
    "cap": "Submit",
    "plugins": ["popup.tip", "popup.helper"],
    "tip": "Save and continue to the next step",
    "help": "This action cannot be undone. Make sure all fields are correct."
}
```
