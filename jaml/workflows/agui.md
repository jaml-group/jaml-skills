# Interactive JAML in AGUI hosts

Load this guide when the host advertises the `agui` API for interactive assistant views, or when explaining its local state and response boundary. The host supplies `agui`; applications and stock playgrounds run without it. This guide covers that API. Treat another agent-UI protocol as a separate contract until the host declares how it maps to `agui`. jam-dsh is the current host, and its specifics are marked below.

## JAMLL availability

A JAMLL-enabled AGUI host advertises progressive rendering, whole-message-success gating and the same reviewed response boundary as complete-definition views. Once interactive JAML is chosen, default to `text jamll-content` for content between paragraphs or `text jamll-artifact` for a distinct panel. Honor explicit format requests and use Markdown when it is sufficient. Follow the installed host's capability declaration; a deployment without JAMLL uses its supported complete-definition formats. See [JAMLL records and fallback](../references/JAML/conversational-ui.md#progressive-replies-with-jamll).

## Author the view

1. Apply [reply selection](../references/JAML/conversational-ui.md): use Markdown when sufficient, otherwise choose a fitting ready module, registered CC or native JAML in one pass. Complete current contracts supplied by the host need no discovery call. Retrieve only unresolved inputs, prerequisites or behavior. For L1 composition, choose the native semantic owner before its style/theme presentation; use [literal option labels](../references/JAM-UI/JAM-UI.md#literal-external-labels) for external choices.
2. Use the [fence matrix](../references/Plugins/markdown.md#playground-presentation) to match source syntax and presentation. For JAMLL, write each element and its handlers on one physical line, with spaces for children. On hosts with [JAMLL data-line support](../references/Plugins/markdown.md#jamll-data-lines), default to indented data lines for supported flat collections. Use `text jamll-playground` when those records should be editable. Use strict JSON for complete declarative definitions and JAMLL or JavaScript for handlers that capture `agui`. A JavaScript module supports module-scope or asynchronous setup and default-exports one definition or a flat array. Close each fence and keep source at or below 160,000 UTF-8 bytes.
3. Use the runtime globals the host supplies, such as `jam`, `jaml`, `Styles` and `Plugins`, and compose with the installed native capabilities. The host supplies the runtime, theme and mounting lifecycle. Current jam-dsh mounts directly in the native result container and shares the page runtime and DOM, so treat the view as executable page code. Add network requests, external scripts or imports only when the deployment explicitly permits them. Keep local interactions in the view; use the bounded `agui` proposal API for the trusted outer response flow.
4. Keep authored defaults in `vars`, then seed saved `agui.state` through [runtime model-data writes](../references/JAML/binder.md#runtime-data-and-authored-definitions); saved strings must not become authored expressions. Update local model values through normal [bindings](../references/JAML/binder.md), and call `agui.setState` when the state worth retaining changes. Propose a response through an explicit generated control. Describe that action as preparing a response for review.
5. Verify the rendered view, local editing and intended proposal. For progressive JAMLL, verify that controls and programmatic proposals remain gated until the whole assistant message succeeds and all its progressive blocks are valid and closed. The trusted outer **Send response** control admits a proposal only after review. Check the actual embedded result width, a narrow viewport, content growth/shrinkage and remounting; the surrounding chat width is not the available form width. A stock playground can validate native composition; verify the response boundary in the host itself.

JAMLL content and artifact records render progressively. The host enables controls after whole-message success. Interrupted live replies may retain a gated prefix, and failed historical JAMLL stays literal. jam-dsh opens the editable JAMLL playground after whole-message success. Complete-definition views activate after their closing delimiter and normal visibility handling. Quoted examples stay literal. Native Markdown owns the editor and result layout, and source edits create a new preview revision. See the [JAMLL executor contract](../references/Plugins/markdown.md#application-executor-opt-in) when implementing another host.

## Chart runtime prerequisite

Native [chart elements](../references/JAM-UI/chart.md#runtime-prerequisite) require `globalThis.echarts` in the runtime that mounts them. Current jam-dsh loads its packaged ECharts bundle in the shared page before mounting native results. Other hosts advertise their own chart readiness, and that declaration is the evidence to rely on.

Use native `chart-*` definitions — including built-in registered custom charts such as `chart-bubble` and `chart-duvalTriangle` or custom ECharts graphics via `chart-custom` (see [registered custom charts](../references/JAM-UI/chart.md#registered-custom-charts)) — with bounded, nonzero dimensions and supplied data instead of hand-authored inline SVG/HTML diagrams. Static series prefer indented `| ` rows; reactive charts driven by local `vars` bind `data` directly to a `@declare` helper (e.g. `{ type: 'chart-line', ref: 'trend', data: '{{buildSeries(dau, growth)}}', styles: ['css(height:16rem;width:100%)', 'echarts.line(smooth:true)'] }`). Report an unavailable chart runtime to the host owner, and keep CDN loaders, unprovided packages and data fetches out of the view. Verify the actual instance and intended dataset, theme changes, resize and revision disposal; retained theme/size updates should not reset local state.

## Editorial and landing-page views

For product launches, editorial showcases, or pricing configurators, keep the layout in native patchable JAMLL sections (`container` with explicit `ref` per section, `zestHero`, `zestBento`, `zestPick`, `zestKv`, `zestPills-radio`, `zestTabs`, `button-cta` or `styles: ['button.solid(bg:primary)']`, and localized `{ type: 'vanilla', html: '<svg ...>...</svg>' }` artwork slots) instead of emitting one monolithic `vanilla` HTML+CSS blob. When a localized `vanilla` block is needed, give it explicit width (`style: { width: '100%' }`) so it fills its container cleanly across runtimes.

## Narrow embedded forms

Assign [native roles](../references/Theme/stylize.md#workload-stylize-values) by responsibility: `form` for the editing context and `actions` for its commands. Reserve `field` for multiple controls sharing one compound logical value; ordinary native inputs already own their labels and helper/error presentation. A role selects theme presentation; choose its layout separately. Use a vertical single-column composition at narrow widths.

Use `type: 'zestForm'` (or public `container.layout(display:grid)` and `container.grid(templateColumns:minmax(0,1fr))` on a `stylize: 'form'` root) for a single shrinkable column; `zestForm` also sets `childStyles: ['label.atTop', 'label.cap.text(align:left;whitespace:normal)']` automatically. When styling individual controls manually, [label.atTop](../references/Styles/label-style.md#entry-label-attop) places the label above the control, and `zestChoices` / `zestChoices-checkbox` (or [options.vertical](../references/Styles/options-style.md#entry-options-vertical) paired with `options.option.text(whitespace:normal)`) wraps long choice lists vertically without internal horizontal scrolling. Keep actions usable after text wraps and the result height changes (`zestPills` provides a wrapping pill-button row for quick actions).

Choose the fence mode when authoring a new view. The removed `jaml-playground-result` marker remains literal in saved messages and is rejected for response admission; no automatic source migration occurs. Preserve saved source, block coordinates and exact-source hashes when only changing its presentation. Native Markdown owns source/result presentation and available-width adaptation; see [playground presentation](../references/Plugins/markdown.md#playground-presentation). Verify long content and access to its final action in the installed renderer. Keep the saved fence marker in place, since rewriting it can shift later block identities, and style through public presentation APIs.

## State and response contract

| API                            | Meaning                                                                                                                                                                                   |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `agui.state`                   | A cloned snapshot of this view's current state, initially saved state or `null`. Mutating the returned object does not update stored state.                                               |
| `agui.setState(value)`         | Replaces the local state with a cloned JSON value and asks the outer host to retain it. It does not merge objects or update JAML bindings; update model variables separately when needed. |
| `agui.submit(action, payload)` | Proposes JSON for the host's review UI. It neither sends conversational input itself nor returns an admission Promise. Only the trusted outer **Send response** action admits user input. |

Use action names matching `/^[a-z][a-z0-9_-]{0,63}$/`. State and payload must be bounded JSON: null, strings, booleans, finite numbers, arrays and plain objects; no functions or other executable values. Each serialized state/payload is limited to 32,000 UTF-8 bytes, nesting depth 12, arrays of at most 2,048 entries and objects of at most 256 keys. Keys `__proto__`, `constructor` and `prototype` are rejected. The outer host ignores invalid state/proposals; do not depend on a synchronous validation exception or successful submission result from these methods.

Optional browser persistence belongs to the host and is keyed by session, completed saved-message sequence, native block ID and exact-source hash. State updates before message completion remain local to the current view and are not automatically flushed at completion. Storage availability, source changes and a new block/message can prevent restoration; essential conversation state must travel through an admitted response.

Local source edits may preview and propose a response. Server admission rejects a source hash that differs from the saved original assistant fence. Return to the saved source to submit its response; editing preview source does not rewrite the saved message. Never describe an edited preview as authorized host input.

## Example: workspace name

This native input and button composition adapts the jam-dsh host fixture, restoring saved names through a runtime model-data write. The captioned CTA uses native button accessibility. Changing the input replaces local state; **Continue** prepares the proposal, and the outer host exposes **Send response** for review and admission.

````text
```text jamll-artifact
{ type: 'container', stylize: 'form', vars: { name: 'Quiet workspace' }, onafterrender({ element }) { const saved = agui.state; if (typeof saved?.name === 'string') { element.model.vars.name = saved.name; } }, styles: ['container.layout(display:grid)', 'container.grid(templateColumns:minmax(0,1fr))'] }
    { type: 'input', cap: 'Workspace name', styles: ['label.atTop', 'label.cap.text(whitespace:normal)'], value: '{{name}}', onchange() { agui.setState({ name: this.value }); } }
    { type: 'button-cta', cap: 'Continue', onclick() { agui.submit('continue', { name: this.model.vars.name }); } }
```
````

When the user requests editable source, use the same records in a `text jamll-playground` fence. Keep labels/captions authored and incoming names in literal data sinks; see [content trust](../references/index.md#trust-and-application-data).

## Recorded diff presentation

For host-provided unified-diff text, follow the [native read-only diff contract](../references/JAM-UI/input.md#read-only-unified-diff) (`{ type: 'zestCode', lang: 'diff' }` expands to a full-width `readOnly: true` `input-code` with `lang: 'diff'`) and verify that both runtime and editor bundles include it. Use trusted authored defaults, assign external text through `model.vars` afterward, and let the host retain original bytes, enforce size/binary limits and authorize patch actions. The viewer supplies highlighting and selection/copy; it does not compute or apply patches.
