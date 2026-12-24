# Native connections contract

## Runtime prerequisite

This skill requires a Jam-UI 2.0+ runtime build containing `Styles.layout.connections`, Lychee orthogonal routing (`path: 'orthogonal'`), `Styles.interact.panNZoom`, and `ArtifactExport`. Check `typeof Styles.layout.connections === 'function'` in the target host rather than relying on a version number alone; `assets/architecture.jaml.mjs` enforces an explicit capability guard.

## Container and coordinates

```javascript
{
    type: 'container',
    id: 'orders-canvas',
    style: { display: 'block', position: 'relative', width: '1000px', height: '560px' },
    styles: [Styles.layout.connections({
        connections: [{
            id: 'request', from: '#orders-client', to: '#orders-api',
            startAnchor: 'right', endAnchor: 'left',
            labelTarget: '#orders-request-label', labelAt: 'middle', labelOffsetY: -24
        }],
        lineOption: {
            path: 'orthogonal', cornerRadius: 12, stubLength: 28,
            color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8
        }
    })],
    components: [/* Native endpoint elements and direct-child labels. */]
}
```

This is a contract fragment; [architecture.jaml.mjs](../assets/architecture.jaml.mjs) is the runnable example.

Give a positioned canvas a real display box and dimensions. A `container` containing only absolute children can otherwise remain inline with a zero-size SVG viewport. The style does not choose a layout or size for the canvas. Endpoint nodes may be nested; labels attached by this style must be direct children of its container so their coordinates match the line geometry.

Use one positioned parent around a canvas with `interact.panNZoom`. The parent receives wheel events. Transform the common canvas containing nodes, lines, and labels together. `pear.recover(canvas)` restores the original view; it is not fit-to-content. Zero duration is supported by the current native implementation for immediate camera changes. `pear.fit(canvas, bounds?, { padding, duration })` fits content; `pear.getViewport(canvas)` reports scale, mode, position/scroll, content/visible bounds and viewport dimensions. The change event is `pannzoom`. Resolve the actual deployed runtime before relying on these additions.

## Style arguments and edge fields

`Styles.layout.connections({ connections, lineOption, routing })` applies defaults from `lineOption`, then each connection's overrides. Use a new style application when changing the connection definitions; arbitrary mutation of the options array is not a reactive update contract.

| Field                          | Contract                                                                                                                                                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `connections`                  | Array of edge definitions; an empty array is valid.                                                                                                                                                                                            |
| `lineOption`                   | Shared Lychee `LineOption` defaults. The style owns `container` and the underlying connection identity.                                                                                                                                        |
| `routing`                      | Enable with `{ spreadPorts: true, avoidNodes: true, nodes: ".diagram-node" }`. The selector adds unconnected obstacles; explicit endpoints are already known. Optional clearance, bounds and maxNodes are supported; use current source types. |
| `id`                           | Required nonempty string, unique within this style application. Preserve across edits.                                                                                                                                                         |
| `from`, `to`                   | Required CSS selectors for native Jam-UI endpoint elements inside this container. Choose selectors with one match; runtime lookup takes the first match.                                                                                       |
| `startAnchor`, `endAnchor`     | `top`, `right`, `bottom`, `left`, or coordinate strings such as `100% 30%` / `0% 30%`. Side percentages give distinct ports on an edge.                                                                                                        |
| `anchors`                      | Existing pair shorthand such as `rl` or `tb`; prefer explicit side names for mixed sides.                                                                                                                                                      |
| `path`                         | `orthogonal` for right-angle routing. Existing `polyline`, `smooth`, and `catmullRom` remain available.                                                                                                                                        |
| `cornerRadius`                 | Orthogonal corner radius in canvas pixels, default 12. Zero keeps sharp corners; actual radius is limited by adjoining segment lengths.                                                                                                        |
| `stubLength`                   | Orthogonal departure/arrival routing distance, default 24, reduced for short spans. It is not node-obstacle clearance.                                                                                                                         |
| `type`                         | `solid`, `dashed`, or `dotted`.                                                                                                                                                                                                                |
| `startSymbol`, `endSymbol`     | Use `arrow` for a directed message and `none` for no symbol; other existing Lychee symbols remain available.                                                                                                                                   |
| `startGap`, `endGap`           | Existing endpoint offsets in canvas units. Keep zero unless a visible gap is intentional.                                                                                                                                                      |
| `labelTarget`                  | Selector for one existing direct-child HTML/Jam-UI label. Each label has a single owning edge.                                                                                                                                                 |
| `labelAt`                      | Fraction from 0 to 1 along the line, default 0.5, or `middle` for a selected straight segment.                                                                                                                                                 |
| `labelOffsetX`, `labelOffsetY` | Canvas-axis offsets in pixels, inherited from `lineOption` when omitted on the connection.                                                                                                                                                     |
| `midpoints`                    | Existing relative Lychee waypoint hints, described below. They are not fixed absolute corners.                                                                                                                                                 |

All other supported `LineOption` fields follow Lychee. Keep motion opt-in. `label` is Lychee's SVG text-path label; use `labelTarget` for a normal horizontal JAML label with backgrounds, wrapping, and interaction. Leave `label` unset when using the latter unless two labels are deliberate.

## Labels and layering

A native label can use:

```javascript
{
    type: 'label', id: 'orders-request-label', cap: 'HTTPS request',
    styles: ['color.default', 'border(radius:s)'],
    style: { width: 'max-content', maxWidth: '160px', padding: '0.25rem 0.5rem', zIndex: 2 }
}
```

The connection style owns `position`, `left`, `top`, `translate`, and `visibility` while the attachment is active and restores their previous inline values on release. It centers the label with `translate: -50% -50%`; author backgrounds, width, padding, and stacking normally. The Lychee SVG uses a positive stacking level; keep opaque labels above it and verify their actual placement. A label cannot also be its edge's endpoint.

For horizontal LR edges with floating labels, pair `labelOffsetY: -24` with a horizontal column gap of at least `Math.max(140, maxLabelWidth + 56)` canvas pixels so the label pill and its `var(--jam-border-width-xs)` halo clear the arrow shaft, arrowhead, and both adjacent node borders. Workflow and flowchart nodes may combine architectural roles (`frontend`, `backend`, `database`, `cloud`, `security`, `messagebus`, `external`) with lifecycle roles (`start`, `active`, `waiting`, `decision`, `success`, `failure`, `neutral`) rather than collapsing lifecycle nodes to `backend`.

## Parallel edges, loops, and routing hints

-   Give request and response separate IDs and directions. Allocate different ports, for example right/left at 30% for request and 75% for response. Distinct IDs alone do not separate geometry.
-   For a self-loop, use the same endpoint selector twice with distinct sides, such as `startAnchor: 'top', endAnchor: 'right'`, leaving clear space around those sides. The style supplies a named identity, enabling Lychee self-connections.
-   An orthogonal route follows endpoint directions and waypoint hints. Enabled native routing spreads automatic ports and avoids supplied native node obstacles within a bounded search. Explicit ports/hints remain authored controls, and per-edge `routing: false` opts out. It does not automatically repair every label collision or establish full upstream showcase acceptance; inspect routing status and actual geometry.
-   `midpoints: [{ along, across }]` uses the actual start/end anchor frame before endpoint gaps. Given anchors S and E, D = E − S and unit normal N = (−D.y, D.x) / |D|, the hint is S + along × D + across × N. `along` is a fraction and `across` is signed canvas distance. To encode an absolute hint P, use along = dot(P − S, D) / |D|² and across = dot(P − S, N). Coincident anchors have no usable relative frame.
-   Endpoint movement changes that frame. The router rebuilds orthogonal legs through the resolved hints and rounds turns; a rounded turn need not pass exactly through its corner vertex. Use layout and ports first when they express the intent more clearly.

## Lifecycle and imperative compatibility

The style creates scoped edge instances, observes node movement/resize and DOM changes, hides orphaned labels, and releases owned lines/magnets on unmount, destruction, or style reversion. Separate and nested scopes keep their own SVG containers. Do not duplicate this setup with an `onmount` timer or a manual line-management loop.

For a deliberate imperative workflow, `lychee.connect(startOwner, endOwner, { id, ...options })` returns the line. An explicit ID distinguishes an ordered owner pair and permits a self-loop; repeat calls for that same pair and ID reuse the line. Omitted IDs retain legacy unordered owner-pair reuse and reject self-connections. Use the returned instance for named-edge updates/removal; legacy pair-based helpers do not select by ID. The container style also handles cleanup of its acquired magnets.

## Scoped queries, motion and diagnostics

Use `lychee.get(canvas, edgeId)` to resolve a current style-owned line in that exact connected container; missing/unmounted/stale identities do not authorize playback. `line.play({ effect: 'token', duration: 1200, direction: 'normal', signal })` starts one finite effect. Other effects are `trace` and `pulse`; direction can be `reverse`. The returned handle exposes `state`, `progress`, `finished`, `pause()`, `resume()`, `cancel()` and `finish()`. `finished` settles as `finished` or `cancelled`.

Compose route/story behavior from these handles. Never start a second line owner or draw copied paths for playback. Cancel superseded sessions and guard asynchronous completion against the current source/chapter generation. A line effect does not provide graph traversal, story classification or shared motion ownership by itself.

`lychee.diagnose(canvas)` reads current native node/label/path geometry. It reports missing/ambiguous endpoints or labels, blocked/limited routing, node/path/label overlap, empty paths and diagnostic limits. The current result is not a complete upstream quality receipt: unsupported geometry, sampled limits and missing gate coverage remain explicit limitations. Full viewer and delivery requirements live in the parity, viewer and delivery references.

## Camera completion and strict inspection

On Jam-UI 2.0+ runtimes with native diagram support, `pear.zoom`, `pear.locate`, `pear.recover` and `pear.fit` return `Promise<boolean>`: true on completion within native bounds/scale constraints, false on cancellation/supersession/unavailable target. Existing element locate remains supported. `pear.locate(canvasOrDescendant, { x, y }, scale?, duration?)` uses target-local, unzoomed CSS pixels from the canvas border-box origin; omitted scale preserves the current scale. `pear.cancel(el)` stops the current programmatic camera movement in place without disabling an accepted manual gesture. Do not infer manual takeover from arbitrary scroll events; use the existing accepted-input start callback and explicit viewer control origins.

`lychee.inspect(canvas, options?)` is the read-only strict geometry API. Its report contains `status` (`passed`, `failed`, `limited`, `unavailable`), `complete`, `checks`, `diagnostics`, and `units: 'canvas'`. A geometry pass requires BOTH `complete` and `status === 'passed'`; an empty legacy diagnose array is not equivalent.

Options bind existing native elements: `regions` is an array of `{ element, kind: 'boundary' | 'obstacle' }`; `connections` maps exact authored edge IDs to optional `startOwner`, `endOwner`, and edge-specific `passThrough` element arrays. Elements must be valid, visible and in the exact canvas scope with stable identity. Include unconnected obstacles through routing.nodes or explicit bindings. Equal semantic owners never exempt arbitrary crossings. Inspection consumes current geometry and never reroutes or applies suggested repairs.

Strict support covers absolute M/L and recognized rounded orthogonal C geometry with bounded approximation. Arbitrary smooth/Bezier paths, unsupported transforms, invalid bindings, unavailable geometry and exhausted budgets produce incomplete reports. Native graph semantics, viewer behavior, readable composition, artifact closure and delivery still need their separate gates.

Finite Lychee motion pauses on page hiding and requires explicit resume. Reduced-motion changes and beforeprint cancel; valid duration zero still completes statically. Hidden, invalid or replaced geometry cannot report a successful instant or resumed run. The viewer must retain static meaning and handle cancelled completion without advancing an obsolete route/story.
