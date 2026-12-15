# Native viewer contract

Full viewer behavior is the target, not an optional collection of future extras. Check [upstream-parity.md](upstream-parity.md) for actual implementation status. All interfaces described here are requirements unless linked to an existing native API; do not invent callable `jam.archify` or viewer methods from this prose.

## Layout and visual controls

Use a compact title and top-right theme/preset/motion/presentation/export toolbar. Place the chapter rail/director above the main diagram when curated views exist. The main diagram owns its legend; floating navigation exposes route/map/lens/finder/guide and zoom. Necessary supporting cards sit below. A drafting grid is presentation, never graph data. Use Jam tokens and native styles; the supplied artifact's exact palette is not required.

Classic is the initial preset unless explicitly requested otherwise. Signal-flow, blueprint and editorial remain available independently from light/dark mode. Switching either preserves IDs, geometry, semantic state and the other visual setting. Presentation reframes content and adjusts chrome, not authored topology. Narrow layouts contain content without pretending to be a separate mobile product.

Default reading depth is READ at 100%; FULL appears at 175%, MAP below 100%. Semantic focus, route, lens and story must expose the precise relevant facts regardless of depth. Hiding secondary copy at a reading depth cannot erase it from queries, details or canonical export.

Keyboard and pointer actions need equivalent visible controls, accessible names, focus feedback and status announcements. Menus support arrows/Home/End, Escape restores the trigger where appropriate, and outside activation/Tab close without trapping focus. Guard shortcuts while editing input. Diagram Guide describes only working actions: `/` finder, `R` route, `L` lens, `M` map, `P` story, `[`/`]` chapters, `F` presentation, `S` preset, `T` theme, `E` export, `+`/`-` zoom, `0` reset, `?` guide. Coordinate Escape priority across open modes rather than having multiple handlers clear unrelated state.

## Semantic exploration

Queries read validated native node facts and exact authored connection identities. Do not infer edges from visual proximity or shape intersection. Preserve parallel relationships and self-loops. Reject contradictory source/target/label/ID metadata rather than choosing convenient values.

- **Finder:** label, stable ID, type, full authored detail, brand and evidence path search; keyboard result navigation and explicit empty state. Route endpoint selection may restrict results to reachable targets with honest context. Choosing a result focuses the real node.
- **Intent trace:** temporary fine-pointer or keyboard-focus preview of incoming/outgoing/loop facts. It yields to committed exploration, panning, story, guide and other active modes. Preserve authored direction for incoming animations. Clear on appropriate leave/blur/outside interaction; reduced motion keeps static meaning. It is not pinned focus.
- **Passport:** focused node's identity, kind, label/detail/context/tag/brand/evidence and direct relationships. Explicit close, true outside activation and Escape, plus stable copyable link. In/out counts and self-loops do not double-count a logical edge. Separate direct relationships from transitive reach.
- **Relationship pin:** a unique current connection, including exact direction, label and authored stable ID. ID-based links survive array reordering. A relationship without a stable authored ID is local to that artifact; do not promise a durable link.
- **Reach:** cycle-safe upstream/downstream traversal over authored directed edges, preserving exact node/edge sets. Call it authored reachability, not impact, breakage, blast radius or proven runtime causality.
- **Lens:** one kind selects its nodes, touching relationships and direct peers; two kinds show direct cross-kind relationships and direction counts. Never substitute transitive reach. Legend hover/focus previews; activation commits. Closing the panel and clearing the selection are distinct actions. Pure visual legend keys are not semantic node categories.
- **Route:** exactly two endpoints; shortest directed path with deterministic source-order tie-breaking and exact edge IDs. Show reachable targets and an honest no-route result. Geometry cannot create connectivity. Journey inspection/play/pause/resume/replay follows this resolved ordered route and is finite. Validate the snapshot again before sharing.
- **Radar:** derive node outlines and viewport rectangle from native rendered bounds and Pear's snapshot. Clicking/dragging/keyboard navigation goes through Pear. Recompute on relevant resize/camera changes, show full-map fallback when appropriate, and keep it clear of legend, navigation and passport. It never becomes an independent layout or topology store.

## Chapters and story

At most five curated chapters; each has a stable ID, label, non-empty unique ordered list of existing semantic node IDs, and optional short note. This one list drives chapter rail, focus set, delta preview, beat chips, director, horizon/next cue, follow camera and shareable moment. An array of edge IDs used for a demo animation is not an equivalent chapter source.

Classify each adjacent pair of stops from exact authored relationships:

- Forward: actual edge from current to next.
- Reverse: actual edge points from next to current; state that direction explicitly.
- Multiple: more than one matching relationship; retain identity and distinguish ambiguity.
- Grouped: no direct relationship; say so. Do not synthesize a connecting edge, action verb or implied causality, even if a transitive path exists.

Chapter delta previews compare node-ID sets: retained, entering and leaving. Story controls include previous/next chapter, step selection, current progress/total, next-stop context, current-story and all-chapter finite playback, pause/resume and replay. Pausing retains elapsed progress; choosing a new chapter/beat invalidates older completions. Follow frames the current/next relevant facts; manual camera input pauses follow/play as designed instead of fighting the user.

## Motion ownership

Static is complete and default. Opt-in trace enables reader-controlled Live/Still, not endless autoplay. Lychee owns each effect and its finite playback handle. The native viewer owns coordination between ambient trace, intent preview, relationship, route and story. Preemption cancels/releases obsolete effects; two owners cannot animate competing facts indefinitely.

Pause or suppress motion for Still, system reduced motion, page hiding, print, embed and canonical export as appropriate. Preserve visible static focus and facts. Returning from background must not automatically resume an interrupted story. A destroyed/replaced diagram or invalidated edge cancels pending effects, and settled old promises must not advance the new state. New mount starts clean.

## Camera and state links

Pear owns pan/zoom, fit, recover and viewport coordinates. Touchpad scroll pans and pinch zooms; mouse grab/drag pans and wheel zooms according to the accepted native gesture contract. Keep edges and labels attached in both transform and scroll modes. Native API events use `pannzoom`; do not invent an alternate `panzoom` event.

Preserve stable source-level links equivalent to `#focus=<id>`, focus plus upstream/downstream reach, `#relation=<id>`, `#route=<source>~<target>`, `#lens=<kind>~<kind>`, and `#view=<id>` plus a story beat. Validate decoded IDs/modes against current source. A copied moment restores a position; it does not authorize automatic playback. Where native host routing already uses the hash, use a namespaced host-compatible encoding rather than replacing the host route.

State transitions must be explicit: hover versus committed focus, menu versus active selection, camera motion versus manual takeover, finished versus paused playback, current source revision versus stale export snapshot. No hidden global selection shared between diagrams.

## Export behavior

All canonical formats contain the complete authored static diagram, including semantic labels, intended legend and brand assets, at full bounds independent of camera/reading depth. Exclude guide, finder, passport, lens/route/story decoration, radar, controls, presentation framing, motion state, focus dimming and temporary overlays. Clean a private capture; never clear live state and restore it after taking a screenshot.

Offer full-diagram PNG download/copy, JPEG, WebP, dual-theme SVG and finite trace-enabled WebM when supported. Current-theme SVG is not dual-theme SVG. Probe MIME/clipboard/recording support, expose truthful disabled states, preserve user-gesture requirements for clipboard and release URLs/tracks/timers on completion or failure. Test actual encoding/decoding; a displayed menu is insufficient.

Share Card is 1200×630 PNG, current theme/preset, with the complete canonical diagram uncropped. Copy Card reuses that result where clipboard image writes work. It is a communication artifact, not validation proof.

Route/Reach cards use an already resolved, still-valid semantic snapshot. They add only static decoration to an isolated canonical clone, preserve full diagram context, and are marked noncanonical. Route preserves exact ordered directed edge IDs. Reach preserves its queried direction and exact set; it does not rerun a different traversal at export time. Missing/cleared/unreachable/conflicting/stale snapshots fail closed. These variants are download-only in the upstream contract.

For native capture limitations and delivery separation, read [delivery-contract.md](delivery-contract.md).
