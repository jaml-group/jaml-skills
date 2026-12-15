# button

[中文](button.zh.md)

**Class:** `BananaButton` · **Type:** `"button"` · **Extends:** `AbstractElement`

A standard click button with icon and cap slots. Supports keyboard binding, hold-to-repeat, and visual specializations. Use composite types such as `"button-cta"`, `"button-ghost"`, `"button-outline"`, `"button-fab"`, or `"button-link"`.

---

## JAML usage

```json jaml-playground
{
    "type": "button",
    "cap": "Submit",
    "icon": "✓",
    "color": "green"
}
```

---

## Params

Inherits all params from [AbstractElement](./JAM-UI.md). For a disclosure with different collapsed, expanded and hover/focus icons, see [pointer and focus presentation states](./JAM-UI.md#pointer-and-focus-presentation-states).

| Param         | Type                        | Default | Description                                                                                                                                                                                                                                                   |
| ------------- | --------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cap`         | `string \| Text \| Element` | —       | Fills the `cap` slot; strings can contain authored HTML. See [literal slot text](./JAM-UI.md#slot-content-and-literal-text).                                                                                                                                  |
| `icon`        | `string`                    | —       | Icon content. Fills the `icon` slot. Emoji or single symbols work directly; font-icon names (such as `'rotate-right'`) require a matching `icon.*` style such as `'icon.solid'` in `styles`—without `icon.*`, multi-character strings render as literal text. |
| `bindKey`     | `string`                    | —       | Keyboard shortcut. Pressing the key fires a `click` event. Scoped to the nearest [`interact.keyScope`](../Styles/interact.md#entry-interact-keyscope) ancestor when present; otherwise global while `document.body` has focus. |
| `repeat`      | `boolean \| number`         | `0`     | Hold-to-repeat interval in ms. `true` defaults to 50ms.                                                                                                                                                                                                       |
| `repeatDelay` | `number`                    | `500`   | Delay in ms before repeat starts.                                                                                                                                                                                                                             |

---

## Slots

| Slot            | Description                |
| --------------- | -------------------------- |
| `icon`          | Icon content (left of cap) |
| `cap` (default) | Button label text          |

---

## Events

| Event   | Description                                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `click` | Standard DOM click. When triggered via keyboard bind, event detail includes `code`, `key`, `shiftKey`, `ctrlKey`, `altKey`, `metaKey`. |

---

## Extra buttons

Use a direct child in a host that supports the `extra` slot. Set `slot: 'extra'` for placement and `class: 'jam-extra-btn'` for compact action styling. A regular `button` grows slightly on hover. Choose `type: 'button-ghost'` for an extra action that keeps its size. Give an icon-only action a name, such as `attrs: { 'aria-label': 'Pin note' }`.

For a secondary action that should appear when someone approaches the host, use `class: 'jam-extra-btn jam-silent'` on the ghost button. Its background, border and shadow stay clear. With a fine, hover-capable pointer, an enabled button keeps its space and tab stop while hidden at rest. Hovering the host reveals the glyph faintly. Direct hover, visible keyboard focus or `aria-expanded="true"` reveals it fully. On touch or other coarse or hoverless pointers it stays visible. Reduced motion removes the reveal transition.

Keep frequently used actions visible when someone needs to find them before hovering. For a More menu on matching children, the popup plugin supplies its own named silent trigger and maintains its expanded state. [More actions](../Plugins/popup.md#entry-popup-more)

## Focused keyboard activation

In the updated development runtime, a focused button host handles Enter on keydown and Space on release. It ignores browser key-repeat duplication, composition, and Alt/Ctrl/Meta combinations; `repeat` is the separate opt-in hold behavior. Disabled buttons do not activate. Key events originating from a nested input or another nested control are not treated as activation of the button host. Handlers reached before the framework's window-bubble listener can call `preventDefault()` to suppress activation. This is a listener fallback, not a browser-native post-dispatch default action; later window listeners cannot reliably cancel an already-fired click.

Key release clears held state and repetition even when an application handler stops subsequent `keyup` propagation. Blur, disabling or disconnection also clears held state and repetition.

In the current development runtime, native buttons and specializations such as `button-cta` default each missing attribute independently to `role="button"` and `tabindex="0"`. Authored roles and tab indexes are preserved for composite controls. Explicit `none`/`presentation` roles do not receive a default tab stop. Button-group choice wrappers retain button focus and activation because their backing native inputs may be hidden by the theme; this does not establish complete radio-group keyboard or ARIA behavior. `disabled` synchronizes `aria-disabled`, removes the button from sequential tab order and restores its previous index when enabled. The visible caption supplies an accessible name; give icon-only buttons an explicit name with `attrs: { 'aria-label': 'Close' }`. These defaults do not implement complete menu, group navigation or tablist behavior.

Explicit `bindKey` shortcuts are separate: their click is generated on keydown, while keyup removes active state (`.jam-active`) and ends repetition—giving native hold-and-release press feedback without manual `keydown` listeners. Ordinary focused activation is not a second shortcut registration. Outside any [`interact.keyScope`](../Styles/interact.md#entry-interact-keyscope) container, `bindKey` is a global `document.body`-focus shortcut; inside an `interact.keyScope` container, `bindKey` fires only while focus stays inside that scope (including buttons inside it), skips editable targets via `composedPath()`, and consumes the key on the scope before enclosing drawers or window button-activation listeners. Punctuation, operator symbols, and physical `e.code` names work directly in `bindKey`—including standalone `'+'`, `'-'`, `'*'`, `'/'`, `'.'`, `'='`, `'%'`, comma-separated aliases (`'Enter,='`, `'Escape,c'`, `'*,x'`), and `'comma'` for literal `,` (see [`jam.bindKey`](../utils.md#jambindkeyel-key-callback-event--jamunbindkeyel-key-event)). For momentary keys that expose a boolean held state and `keydown`/`keyup` events (such as a keyboard tester), use `type: 'switch-button'` with `holdingOn: true` and `bindKey`. Prefer `interact.keyScope` plus `bindKey` over manual `window` `keydown` listeners: native `jam-input` controls live inside open Shadow DOM, so `event.target.tagName` / `event.target.isContentEditable` checks on `window` miss retargeted `<jam-input>` events and leak keystrokes across widgets. Older 1.6.0 bundles may lack focused activation or `interact.keyScope`; verify the consuming runtime and the actual keyboard interaction.

---

## Examples

### Focus-scoped keypad with native `bindKey`

Put `interact.keyScope` on the widget card root and declare `bindKey` on each button. Clicking anywhere on the card activates the scope and shows the `:focus-within` ring; clicking outside releases it cleanly.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { display: '0' },
    styles: ['interact.keyScope', 'layout.flex(direction:column)', 'css(width:16rem;gap:s;padding:m;border-radius:m;background:var(--jam-color-surface-alter))'],
    components: [
        { type: 'label', cap: '{{display}}', styles: ['cap.text.mono', 'cap.text(size:1.5rem;align:right)'] },
        {
            type: 'container',
            styles: ['container.layout(display:grid)', 'container.grid(templateColumns:repeat(4,1fr))', 'css(gap:xs)'],
            components: [
                { type: 'button', cap: '7', bindKey: '7', onclick() { this.model.vars.display = this.model.vars.display === '0' ? '7' : this.model.vars.display + '7'; } },
                { type: 'button', cap: '+', bindKey: '+', onclick() { this.model.vars.display += '+'; } },
                { type: 'button', cap: '×', bindKey: '*,x', onclick() { this.model.vars.display += '×'; } },
                { type: 'button', cap: 'AC', bindKey: 'Escape,c', onclick() { this.model.vars.display = '0'; } },
                { type: 'button', cap: '⌫', bindKey: 'Backspace', onclick() { this.model.vars.display = this.model.vars.display.slice(0, -1) || '0'; } },
                { type: 'button', cap: '.', bindKey: '.,comma', onclick() { this.model.vars.display += '.'; } },
                { type: 'button', cap: '%', bindKey: '%', onclick() { this.model.vars.display += '%'; } },
                { type: 'button-cta', cap: '=', bindKey: 'Enter,=', onclick() { this.model.vars.display = 'OK'; } }
            ]
        }
    ]
};
```

### Sidebar icons and left-aligned captions

```javascript jaml-playground
export default {
    type: 'button-ghost',
    cap: 'Chat title',
    styles: ['icon.bar', 'icon.css(width:0.25em;height:1em;aspect-ratio:auto)', 'align(left-middle)', 'cap.text(align:left)', 'css(width:100%)']
};
```

[Native `icon.bar`](../Styles/common/icon.md#entry-icon-bar) supplies an icon-slot marker without external font assets. Leave `icon` unset when the bar should be the sole icon; the style appends its own content. Button recipes can frame icons as squares; the example's native `icon.css` targets the slot content to preserve a narrow bar. Host [alignment](../Styles/common/align.md) and caption [text alignment](../Styles/common/text.md) are different targets: `align(left-middle)` positions the content, while `cap.text(align:left)` aligns caption lines. Row width and selection state remain separate choices. Use literal slot text for external chat titles as described above.

For font icons, package matching CSS and webfonts in the application and load the CSS with [`jam.addResource`](../utils.md#jamaddresourceurl). Then use a bare icon name and the native variant:

```javascript
await jam.addResource('/assets/fontawesome/css/all.min.css');
const chatsButton = {
    type: 'button-ghost',
    icon: 'comment',
    cap: 'Chats',
    styles: ['icon.solid(color:currentColor;strokeWidth:0px)', 'align(left-middle)', 'cap.text(align:left)']
};
```

Choose icons available in the pinned asset version. Font Awesome Free includes Classic Solid/Regular subsets and Brands; Classic Light and Duotone require Pro assets. Preserve the CSS-to-webfont paths when packaging. See [official webfont setup](https://docs.fontawesome.com/web/setup/host-yourself/webfonts) and [package setup](https://docs.fontawesome.com/web/setup/packages). Native icon styles select classes and treatment; they do not download or register icon assets. An icon-name catalog is not a guarantee of Free availability. A loaded stylesheet alone does not prove a glyph rendered: verify the font request and visible icon in the consuming application.

For row commands, use separate native buttons and [contextual action popups](../utils.md#contextual-action-buttons); keep command activation independent of row selection.

### CTA button

```json jaml-playground
{
    "type": "button-cta",
    "cap": "Get Started",
    "icon": "→"
}
```

### Ghost and outline subtypes

```json jaml-playground
{
    "type": "wrapper",
    "styles": ["wrapper.buttonwrapper"],
    "components": [
        { "type": "button-ghost", "cap": "Ghost" },
        { "type": "button-outline", "cap": "Outline" },
        { "type": "button-link", "cap": "Link" },
        { "type": "button-fab", "icon": "✏️" }
    ]
}
```

### Button with keyboard shortcut

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Confirm',
    bindKey: 'Enter',
    onclick: () => console.log('Enter pressed or clicked')
};
```

### Disabled with message tooltip

```json jaml-playground
{
    "type": "button",
    "cap": "Delete",
    "disabled": "<b>Deletion is disabled</b> — you do not have permission"
}
```

### Auto-repeat button (hold to increment)

```javascript jaml-playground
export default {
    type: 'container',
    vars: { count: 0 },
    components: [
        { type: 'indicator', cap: 'Count', value: '{{count}}' },
        {
            type: 'button',
            icon: '+',
            repeat: 100,
            repeatDelay: 400,
            onclick: function () {
                this.model.vars.count++;
            }
        }
    ]
};
```

---

## Notes

-   When `disabled` is set to a string, a popup with that message appears on hover or click.
-   `bindKey` activates on keydown; keyup clears `jam-active` and stops repetition. See [focused activation](#focused-keyboard-activation) for the separate button-host behavior.
-   `repeat` + `repeatDelay` enable auto-repeat. Useful for increment/decrement buttons.
