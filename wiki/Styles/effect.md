# effect

<!-- Generated from native authoring; do not edit. -->

[中文](effect.zh.md)

`Styles.effect` provides interactive visual effects mounted on a container host. Use `Styles.effect.spotlight` to focus one or more items and their related peers or Lychee connections while dimming the rest of the container.

## Spotlight

<a id="entry-effect-spotlight"></a>

Spotlight focal elements and related connections

Highlight one or more focal items and their related peers or connections while dimming unrelated siblings inside a container.

Marks host items with spotlight attributes, dims non-focal items and unrelated Lychee connections using the configured opacity, emphasizes related connections, and mounts pooled same-container locators over focal targets.

Provide selector, items, or resolveTarget so spotlight can identify candidate items inside the host container.

Unmounting or reverting the style removes pointer listeners, clears spotlight attributes and dim CSS custom properties, resets connection emphasis/dimming, and destroys all pooled locators.

Pairs with layout.connections and interact.panNZoom so diagram nodes, edge labels, and connections stay aligned during pan and zoom; retrieve the controller via Styles.effect.spotlight.get(host) or jam.getSpotlight(host) to call lock(), unlock(), or refresh().

Programmatic lock() takes precedence over hover until unlock() is called. When locator is frame or crosshair, pooled locators mount inside the host container so local-space transforms and zoom stay aligned.

Positional order: `selector` → `items` → `resolveTarget` → `related` → `connections` → `trigger` → `dim` → `locator` → `locatorOptions` → `canHover` → `onChange` → `badges`.

| Argument | Type | Default | Contract |
| --- | --- | --- | --- |
| `selector` | `string` | Not supplied | CSS selector matching spotlightable items inside the host |
| `items` | `function` | Not supplied | Function returning the full list of spotlightable elements inside the host |
| `resolveTarget` | `function` | Not supplied | Function resolving a pointer event target to a spotlightable host descendant |
| `related` | `function` | Not supplied | Function returning related elements and Lychee connections for the focal set |
| `connections` | `boolean` | `true` | Whether to dim unrelated Lychee connections and emphasize related ones |
| `trigger` | `string` | `hover` | Activation mode for spotlight interaction<br>Options: `hover` — Hover (automatic pointer hover with programmatic lock), `manual` — Manual (programmatic lock and unlock only) |
| `dim` | `number` | `0.16` | Opacity (0 to 1) applied to unrelated items and connections |
| `locator` | `string` | `frame` | Same-container locator presentation for focal elements<br>Options: `frame` — Frame (accent border box around focal targets), `crosshair` — Crosshair (crosshair guides on focal targets), `none` — None (dimming and relation emphasis without a locator) |
| `locatorOptions` | `dictionary` | Not supplied | Extra options forwarded to each pooled locator instance |
| `canHover` | `function` | Not supplied | Guard predicate controlling whether pointer hover may activate spotlight |
| `onChange` | `function` | Not supplied | Callback invoked when the spotlight mode or focal elements change |
| `badges` | `any` | Not supplied |  |

Attach `Styles.effect.spotlight` to a container that holds cards, nodes, or diagram elements. Hovering a matched item dims unrelated siblings and mounts a same-container locator frame on the focal element.

```javascript jaml-playground
export default {
    type: 'container',
    styles: [
        'layout.flex(gap:m)',
        Styles.effect.spotlight({
            selector: '[data-item]',
            dim: 0.2,
            locator: 'frame'
        })
    ],
    components: [
        { type: 'card', attrs: { 'data-item': 'ingest' }, cap: 'Ingest', styles: ['padding(m)'] },
        { type: 'card', attrs: { 'data-item': 'ledger' }, cap: 'Ledger', styles: ['padding(m)'] },
        { type: 'card', attrs: { 'data-item': 'notify' }, cap: 'Notify', styles: ['padding(m)'] }
    ]
};
```

For selection or guided walkthroughs, retrieve the live controller with `Styles.effect.spotlight.get(host)` (or `jam.getSpotlight(host)`) and call `lock(focalElements, related, overrides)` or `unlock()`. Programmatic locks stay active across pointer movement until unlocked, and `related` can return both sibling elements and Lychee line handles.
