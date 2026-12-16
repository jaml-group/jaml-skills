# Native authoring contract

This adapts the upstream scope pinned in [upstream-parity.md](upstream-parity.md). These are required semantics, not a JSON input schema or a claim that all helpers already exist. Use [connections.md](connections.md) for actual native APIs and [diagram-patterns.md](diagram-patterns.md) for composition mechanics.

## Inputs and defaults

Accept plain descriptions, inspected repositories, existing JAML and Mermaid flowchart/graph, sequenceDiagram and stateDiagram input. Infer only the diagram type and routine presentation choices. Ask only about unknown facts that change meaning. Preserve product names, identifiers, protocols, API paths, commands and environment names exactly. Separate observed runtime behavior, proposed design and unknown facts.

Choose one main path with roughly 6–12 primary nodes before expanding. Dense maps are allowed when explicitly requested; do not omit required information to meet a node-count preference. Supporting cards explain conclusions, constraints and caveats without adding imaginary topology. A chapter is a curated lens over authored content; separate diagrams answer genuinely different questions.

Default to showcase quality, a static viewer, classic styling and no subtitle. A subtitle needs a user request and supporting information beyond the title. Presets and color mode are independent. A scenario's recommended motion/preset does not override these defaults or authorize automatic playback.

Choose the authored language from the user's explicit choice, otherwise the conversation. English and Chinese fixed viewer strings require their respective locales; other authored languages retain their text and disclose English viewer fallback until a supported locale exists. Localize controls, statuses, errors, accessibility text and document language together, not just button captions.

Use stable, selector-safe, diagram-prefixed node IDs and distinct relationship IDs. Preserve identities through edits and reordering. Native JAML owns component geometry and labels; semantic annotations describe those same components. Do not author a second node/edge schema to feed another renderer. Derived indexes are disposable runtime views of the original facts.

## Core type contracts

In addition to the five core flow/system types below, `assets/diagram-builders.mjs` and `assets/semantics.mjs` support five structural and temporal types: `erd`, `class`, `tree`, `timeline`, and `waterfall`.

| Type | Required meaning and placement | Conditional content |
|---|---|---|
| Architecture | Components, directed connections, real ownership/trust/region/security boundaries, one main request or control path | Source evidence, ownership engineering profile, comparison, branded products |
| Workflow | Named owner lanes, ordered process steps, branch conditions, joins, a clear main path; phases/groups only when meaningful | Exception lanes, approval waits, async/return/error branches, root/terminal and required-edge/path checks |
| Sequence | Participants across the top, time downward, ordered calls/returns, message labels and optional notes | Activations with valid ranges, segment frames, async messages, self-calls, fallback/error behavior |
| Dataflow | Sources, assets, transformations, stores and consumers arranged in stages/rows; every data flow labeled | Data classification, consent/custody boundaries, streaming/batch differences, replay/DLQ |
| Lifecycle | States and event-triggered transitions; main progression plus explicit waits, recovery and endings | Retry/cancel/timeout/failure only when real; recovery requires an actual directed transition |

Sequence messages attach to native ports at their time rows, not to participant headers. Ports retain an explicit participant identity for graph queries; intermediate lifelines, activations and segment frames are intentional pass-through regions. Preserve full participant labels; widen/spread columns before shortening meaningful names. Never collapse multiple messages into one edge. Native placement replaces upstream fixed/spread geometry, not message order or valid activation ranges.

Workflow lanes, phase/group spans, main-path adjacency and related-node spacing must be coherent. New diagrams follow readable placement; importing a legacy fixed-layout source must preserve its semantic topology rather than relabel its version. Optional `allowedRoots`/`allowedTerminals` represent complete allowed source/sink sets, `requiredEdges` requires exact direction, and `requiredPaths` requires directed reachability. Unknown domain constraints remain absent, not invented. Do not weaken semantic constraints to resolve a visual defect.

Lifecycle kinds are `start`, `active`, `waiting`, `decision`, `success`, `failure`, `neutral`, `external`. Keep main phases and event/terminal bands visibly distinct; upstream's main columns 0..4 and event columns 0..2 aligned under main columns 2..4 express that layout pattern, not new native API fields. A recoverable failure is a failure state plus a real transition back to active work.

## Roles, variants, legends and identity

Component kinds are `frontend`, `backend`, `database`, `cloud`, `security`, `messagebus`, `external`. Relationship variants are `default`, `emphasis`, `security`, `dashed`; sequence adds `return`. Styling never changes kind, direction, ownership or synchronous/asynchronous facts.

Legend behavior: auto uses present kinds, all shows the supported catalog, hidden removes the entire legend. Supported per-kind label/visibility overrides alter presentation only. Count actual semantic entities. Explicitly forcing an unused legend entry must not manufacture a count or enable a false semantic query. Validate unknown keys; make room for an intentional legend instead of silently clipping it.

| Type | Legend keys | Semantic lens interaction |
|---|---|---|
| Architecture / workflow | The seven component kinds | Exact native node kinds |
| Sequence | emphasis, return, security, dashed, default | Message-variant key only; not invented participant kinds |
| Dataflow | emphasis, security, dashed, database, default | Flow variants are visual keys; database is interactive only for actual database nodes |
| Lifecycle | The eight lifecycle kinds | Exact native state kinds |

A real brand identifies a product; a semantic kind explains its role. Use a canonical catalog ID when available. Otherwise capture only an explicitly supplied official HTTP(S) site through a bounded, digest-pinned asset workflow. Do not infer a vendor from “database” or invent a logo URL. Keep provenance and licensing. Capture rejects credentials, private/link-local destinations, unsafe redirects/content, unbounded sizes and timeouts. Validation/rendering never performs an unpinned fetch, and the delivered artifact embeds approved assets for offline display and every export format. An unavailable brand feature is an explicit gap, not permission to replace it with a similar-looking logo.

## Business scenarios

These eleven core scenario recipes (part of the 17 bilingual recipes in `assets/scenario-recipes.mjs`) guide the question and required facts, not a template for inventing systems.

| Scenario | Type | Question and facts to preserve |
|---|---|---|
| System overview | Architecture | What exists, who owns it, how it connects; primary path, external dependencies, genuine boundaries |
| Deployment ownership | Architecture | Where workloads/stores run; region/network/cluster/owner and named boundary crossings |
| Agent tool-call loop | Workflow | Request, planning, policy/approval, execution, exception recovery, evidence and final response |
| Delivery workflow | Workflow | Commit/build, blocking checks, environments, approvals, smoke verification and rollback ownership |
| Incident runbook | Workflow | Detection, triage, mitigation, escalation, communications, rollback and recovery proof |
| API request chain | Sequence | Callers/callees, authentication, cache hit/miss, persistence, returns and async side effects |
| Async roundtrip | Sequence | Initial acknowledgment, scheduling/enqueue, background work, callback/polling, retries/timeouts and observable completion |
| Data lineage | Dataflow | Named assets/transforms, classification/consent, custody, stores and downstream consumers |
| Event-stream topology | Dataflow | Real event/topic names, ordering, processors, consumer groups, state, replay and dead-letter path |
| Object lifecycle | Lifecycle | Durable state, transition events/guards, waits/retries/cancel and every real terminal outcome |
| Deployment lifecycle | Lifecycle | Deployment object's queued/building/verifying/approval/promoting/rollback states and endings |

Do not substitute a state diagram for a process just because both mention deployment. Do not show a runtime causal path merely because files depend on one another. Source-backed constraints and business exceptions matter as much as the primary flow.

Runnable scenario selection and native source validators are documented in [native-authoring-checks.md](native-authoring-checks.md). Source-evidence and comparison library APIs are listed in [native-viewer.md](native-viewer.md); their explicit limits remain part of the contract.

## Source evidence

Repository inspection is always required when representing actual code; embedding a source-evidence viewer is optional. Trace entrypoints, runtime composition, calls, transport, storage and relevant configuration. A package import or neighboring filename alone does not prove a runtime edge.

Upstream's embedded evidence contract is architecture-specific: one credential-free origin identity and a full 40-character commit SHA, with one to three source records per evidenced component. Source records contain repository-relative POSIX paths, optional valid line/end-line ranges and labels. Verify the matching local origin, commit object, blobs and lines at that exact commit. Ignore replacement refs including `GIT_REPLACE_REF_BASE` while reading; do not modify Git configuration or delete refs. A dirty working-tree snapshot can be described honestly as such but cannot masquerade as commit-pinned evidence.

GitHub and Gitee web providers produce pinned links only when provider and host agree. Internal/unsupported forges use local-only: retain SRC counts, paths, revision and line labels, but emit no guessed browse links. Local-only still requires origin identity verification. Never include credentials in author data or diagnostics. Public access is not proven by local verification.

Preserve upstream identity normalization rather than loosely stripping all transports/ports/suffixes: GitHub/Gitee support their tested HTTPS/SSH normalization; other hosts need the actual clone identity, including transport, port, path casing, namespace and relative-versus-absolute SSH path semantics. Do not guess SSH aliases or browse prefixes. Keep full verifier coverage before claiming evidence parity.

Evidence belongs in the passport/finder and the delivery receipt, outside canonical diagram exports. Generic supporting source notes are useful but do not replace verified evidence.

## Deployment ownership gate

Enable only for an explicit production topology, ownership handoff or fail-closed deployment review with known facts. Region/cluster/security wording alone does not activate it. Once enabled, do not disable it to obtain a pass.

- Every non-external component names an owner and belongs to exactly one region.
- Region and security-group boundaries both exist; every database belongs to a security group.
- Each security group contains components from one shared region.
- Every relationship crossing region or security-group membership names the real crossing mechanism.

This verifies authored facts, not a live deployment. Unknown owners or placements require evidence or explicit unresolved diagnostics.

## Geometry and repair

One readable main path, secondary branches close to their source, real containment, stable spacing and measured text are the priorities. Start with supported automatic Lychee routing/ports. Add one diagnosed route/label control at a time. Preserve meaningful edge wording: move the label, adjust corridor/spacing, then shorten without removing protocol/action/direction/async or boundary facts. Omit only genuinely redundant wording, with a semantic explanation.

Carry forward the quality goals: no unrelated opaque-node crossings, node/label overlap, label masks hiding other routes, ambiguous collinear corridors, tiny turns or routes along boundary borders. Endpoint segments must respect their named sides. Upstream showcase treats unrelated proper X crossings as errors, collinear overlap of at least 8px as ambiguous, route segments below 8px/interior turn segments below 16px as unreadable, and uses measured label-to-route clearance (8px). Shared endpoints, intentional boundary crossings, sequence lifelines and point touches need semantic exceptions, not blanket suppression.

The present native diagnostics are not identical to these gates. Do not declare upstream showcase parity from an empty `lychee.diagnose` result, especially when limits or unavailable geometry prevented inspection. Implement native checks against actual path/element measurements with stable subjects, evidence and supported fixes. Preserve finite corner radii and current native coordinate ownership instead of copying upstream path builders.
