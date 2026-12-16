# Native scenarios and source checks

Use this reference when selecting a business scenario or validating workflow and sequence facts before browser inspection. The native helpers adapt the Archify v3.3.5 recipe catalog, schemas and renderer contracts; they do not consume upstream graph JSON.

## Select the question

`assets/scenario-recipes.mjs` packages all 17 bilingual scenario recipes across all 10 diagram types (including the 11 core flow/system recipes below plus ERD, class, tree, timeline, and waterfall recipes) with English and Chinese questions, required facts, suitable uses, mode boundaries and native JAML prompts. Its `listScenarioRecipes(locale)`, `getScenarioRecipe(id, locale)` and `recommendScenario(query, { locale })` are pure helpers. A recommendation is keyword guidance; confirm its question against the user's intent.

| Scenario ID | Type | Distinguishing question |
|---|---|---|
| `system-overview` | architecture | What exists, who owns it, and how does the primary path connect? |
| `deployment-ownership` | architecture | Where do actual workloads run, and what mechanisms cross boundaries? |
| `agent-tool-call` | workflow | How does planning pass policy/approval, execute tools, recover and report evidence? |
| `delivery-workflow` | workflow | How do people and CI move a change through checks, approvals and rollback? |
| `incident-runbook` | workflow | Who detects, triages, mitigates, escalates and verifies recovery? |
| `api-request` | sequence | Who calls whom, in which order, and what returns? |
| `async-roundtrip` | sequence | What occurs after acknowledgement, and when is completion observable? |
| `data-lineage` | dataflow | Which named data assets are transformed, governed, stored and consumed? |
| `event-stream` | dataflow | Which real events/topics/processors/groups own ordering, replay and failure paths? |
| `object-lifecycle` | lifecycle | Which durable states, transition events and terminal outcomes exist? |
| `deployment-lifecycle` | lifecycle | Which states can a deployment object enter, and which events permit each transition? |

Recipe `suggestions` preserve upstream preset/motion ideas. `defaults` remain classic, static and without a subtitle. A suggestion does not enable playback, invent a retry/DLQ/approval path, or override the user's style choice. Scope the graph to known facts; a recommended component count is not permission to omit required content. For repository diagrams, inspect code before using a recipe's repository prompt. For descriptions, use known user facts and the provided description starter where available.

## Run source validation

`assets/native-authoring.mjs` exports `inspectNativeAuthoring(diagram, options)`. Pass the same native `{ type, canvas, connections, chapters }` used by the viewer. The helper calls the semantic index over native annotations and actual Lychee connections; it creates no second graph source and changes no input.

Its receipt has `scope: 'native-authoring-only'`, `status: 'passed' | 'failed' | 'incomplete'`, `complete`, per-check results, diagnostics, derived facts and limits. `not-requested` means an optional domain assertion was absent. An unknown requested check returns `incomplete`. A source pass does not certify rendered layout, upstream showcase parity, source evidence, exports or business completeness. Continue with native `lychee.inspect`, actual browser interaction and perceptual review.

### Workflow

Supply only evidence-backed assertions:

```javascript
inspectNativeAuthoring(diagram, {
    workflow: {
        allowedRoots: ['request'],
        allowedTerminals: ['reply', 'audit'],
        requiredEdges: [{ from: 'dispatch', to: 'audit' }],
        requiredPaths: [{ from: 'request', to: 'reply' }],
        mainPath: ['request', 'dispatch', 'reply']
    }
});
```

IDs are existing semantic node IDs. Present root/terminal lists are complete allow-lists for nodes with zero incoming/outgoing relationships; extra allowed nodes need not currently be roots/terminals. Self-loops count as authored incoming and outgoing relationships. A required edge needs its exact authored direction; an indirect route only satisfies a required path. Main-path neighbors need direct directed edges. The helper does not map upstream logical columns onto JAML positions or certify the path's visual reading direction. Preserve semantic assertions while repairing layout.

Represent owner lanes as actual native containers with stable IDs, `attrs: { 'data-archify-lane': 'Owner name' }`, a direct native caption bearing that name, and native step descendants. Every semantic step must have exactly one lane ancestor, and every marked lane must contain steps. Missing lane annotations return `incomplete`; ownership is not guessed from proximity, styling or a component's role. Groups and phases remain native layout; their spans and layout need browser checks.

### Sequence

Participant headers keep their normal `archify` node facts. Actual message endpoints are native ports with `archify: { participant: 'semantic-participant-id' }`. Each connection retains its own ID, endpoints and label. Headers cannot substitute for time-row ports.

The source checker can read direct canvas children with absolute `left`, `top`, `width` and `height` in explicit CSS pixels. Nested layout, `calc()`, transforms, margins that shift coordinates, min/max constraints and content-box dimensions report incomplete measurements. Source checks cover row alignment, at least 28px vertical spacing for messages sharing horizontal space, placement below headers, and containment in an explicit canvas height. They are not measured text or path-clearance checks.

To compare known temporal truth with placement, supply `sequence: { expectedOrder: ['request-message', 'response-message'] }` containing every exact message ID once. This is a validation assertion, not a playback source or connection definition. Connection-array reordering does not change the result: time rows come from native ports. An absent expectation reports the displayed rows and returns incomplete temporal validation. Same-row messages cannot establish a strict before/after assertion; preserve concurrency rather than inventing an order.

Optional native activation bars use `attrs: { 'data-archify-activation-for': 'participant-id' }`; native segment frames use `attrs: { 'data-archify-segment': 'Segment label' }`. Marked frames require stable native IDs, valid participant/label identity and positive, contained pixel ranges. Unmarked decorative elements are not silently treated as semantic activations. Actual lifeline/activation/frame pass-through geometry must still be supplied to Lychee inspection by the renderer owner.

### Dataflow and lifecycle

Every data flow needs an actual native relationship label. Lifecycle transitions need authored event labels. The checker verifies presence, not whether the named payload/event is true. Source/file/report artifacts may omit a component kind; `database` remains reserved for actual database nodes. Recovery, retries, terminal completeness, ownership and delivery guarantees require source facts and explicit domain review.

Deployment ownership, commit-pinned evidence verification, brand capture and compatibility migration are separate features. Requesting an unimplemented check through this helper produces an incomplete result, never a successful substitute.
