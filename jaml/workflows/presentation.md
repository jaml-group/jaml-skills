# Presentation

Use this for slide decks, keynotes, visual briefings and interactive stage presentations authored in JAML. Pair it with [Compose](compose.md) for element wiring and [Validate](validate.md) for final checks.

Treat every slide as a live Jam-UI canvas rather than a static document: real charts, reactive what-if controls, vector connectors via [Lychee](../references/Plugins/line.md) and sibling-reflowing FLIP builds via [`animation.flipchild`](../references/Styles/animation.md#entry-animation-flipchild) replace pasted screenshots and placeholder bullets.

## 1. Frame the narrative and density

Confirm the deck's thesis, audience and delivery context before laying out slides.

1. **Build a story spine.** Sequence beats around _tension → evidence → decision_ (problem, insight, proof, action) rather than a flat topic outline. Give every slide one claim reflected in its headline.
2. **Choose one density mode up front:**
    - **Speaker-led (live keynote):** one core idea per slide, large display typography, 1–3 visual anchors, scannable phrases instead of paragraphs. Split dense beats across slides or incremental builds.
    - **Reading-first (async briefing):** structured 2×2 or 3-column Bento grids, comparison matrices, annotated diagrams and self-explanatory captions (up to 4–6 items per slide).
3. **Enforce the zero-scroll 16:9 stage law.** Lock the stage to a uniform 16:9 aspect ratio (for example `75rem × 42.1875rem` auto-fitted by `StarfruitStage` `layout: 'deck'`). Every slide fits cleanly inside the frame with zero internal scrollbars; split overflowing material into a second slide or a progressive build instead of shrinking typography below legibility.

Done when each slide has a one-line headline claim, a chosen density mode and a beat count that fits 16:9 without scrolling.

## 2. Compose along three orthogonal axes on `StarfruitStage`

Prefer `type: 'stage'` with `layout: 'deck'` (`autoFocus: true`) as the unified slide deck engine—it gives you 16:9 `75rem × 42.1875rem` zero-reflow framing, an automatic 3-column Overview Light Table (`O` / `G`, click any slide to focus non-destructively), Fullscreen (`Shift+F`), live interactive controls, and optional `@say` TTS narration with zero custom stage boilerplate. See [`stage`](../references/JAM-UI/stage.md).

Compose every `stage-slide` independently along three orthogonal axes (never couple layout, content blocks, and background skins into rigid monoliths):

1. **Layout (regions via `stage-slide` `preset`):** Pure CSS geometry (`canvas`, `cover`/`hero`, `pillars`, `split`, `split-reverse`, `compare`, `bento`, `divider`, `quote`) plus optional `badge`, `meta`, `title`/`cap`, `subtitle`, and `takeaway`. Alternate layouts across adjacent slides so consecutive beats never feel repetitive.
2. **Block combo (shared with dashboards via `zest*`):** Reuse the exact same live dashboard components inside slides—`zestTile` (feature/pillar/mosaic card with tinted icon medallion, optional `badge`, `desc`, `tone`, `highlight`, and `watermark: true`), `zestKpi`, `zestDelta`, `zestVerdict`, `zestPick`, `zestTrend`, `zestBars`, `zestRank`, `zestRing`, `zestKv`, `zestTable`, `zestCallout`, `zestTabs`, `zestForm`, `steps`, `LycheeConnections`, and `graph`.
3. **Background skin (independent via `Styles.background.*` & `layer.background.*`):**

    - **Expressive skins** (`background.crystal()`, `background.mesh()`, `layer.background.wave(variant:ribbon|horizon|topo)`, `background.gradient.aurora()`, `background.bubbles()`) carry visual energy and suit low-density frames (`cover`, `divider`, `quote`).
    - **Quiet skins** (`background.default`, `background.lower`, `background.tint()`, `background.dots()`, `background.grid()`, `background.gradient.corner()`) protect legibility on dense analytical slides (`split`, `compare`, `bento`, tables, charts, interactive what-ifs).
    - All combinations remain valid and adapt automatically to the active Light/Dark theme via Jam-UI tokens.

4. **Favor dominance over equality.** Give one primary anchor 60–70% of visual weight (a bold hero stat, a live chart, a focal diagram or a headline), surrounded by generous whitespace. Keep secondary metadata quiet.

Done when no two consecutive slides share the same structure, expressive vs. quiet skins match each slide's density, and every color reads from theme tokens in both light and dark modes.

## 3. Map each beat to a slide archetype

Select the archetype that matches the beat's meaning, then compose it from `stage-slide` presets, shared `zest*` blocks, and independent skins.

### Editorial and hero

| Archetype         | When to use                                    | Jam-UI composition                                                                                                                                                       |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title-hero`      | Deck cover or act opener                       | `stage-slide` `preset: 'cover'` + `background.crystal()` or `background.mesh()`, 2×2 `zestTile` mosaic in col 2, optional 3-card `jam-slide-band="footer"` bottom strip. |
| `section-divider` | Act change or thesis reset                     | `stage-slide` `preset: 'divider'` + `background.mesh()` and/or `layer.background.wave(variant:horizon)`, centered `badge`, display `title`, 1-line `subtitle`.           |
| `quote-callout`   | Customer voice, principle or decisive takeaway | `stage-slide` `preset: 'quote'` for oversized focal quote + attribution, or full-width `zestCallout` / `zestVerdict`.                                                    |
| `key-stat`        | Single headline metric with context            | `stage-slide` `preset: 'split'` pairing `zestHero` or `zestKpi` + `zestDelta` with concise narrative `zestTile` or `zestKv`.                                             |
| `agenda`          | Talk roadmap or milestone outline              | `stage-slide` `preset: 'canvas'` hosting [`steps`](../references/JAM-UI/steps.md) with numbered markers and rails.                                                       |

### Structured comparison and Bento

| Archetype           | When to use                                    | Jam-UI composition                                                                                                                                           |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bento-grid`        | Modular feature overview or WWDC-style summary | `stage-slide` `preset: 'bento'` with 4 or 6 `zestTile` / `zestKpi` cards (tinted medallions, optional `watermark: true` and `badge`).                        |
| `three-columns`     | Three pillars, phases or value props           | `stage-slide` `preset: 'pillars'` hosting 3 balanced `zestTile` cards + optional `takeaway` footer bar.                                                      |
| `split-screen`      | Visual proof paired with executive metrics     | `stage-slide` `preset: 'split'` (`1.35fr 1fr`) or `'split-reverse'` pairing a live chart/diagram with stacked `zestKpi` / `zestDelta` / `zestVerdict` tiles. |
| `binary-comparison` | Before vs. after, option A vs. B               | `stage-slide` `preset: 'compare'` with two `zestTile` columns (`highlight: true` + contrasting `tone` on the recommended side) + nested `zestKv` fact rows.  |
| `comparison-matrix` | Multi-criteria evaluation across 3–5 options   | [`table`](../references/JAM-UI/table.md) (`zestTable`) with concise cell labels and semantic status badges.                                                  |

### Live data and interactive stage

| Archetype         | When to use                                | Jam-UI composition                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `live-data-story` | Metrics that change by segment or scenario | [`chart`](../references/JAM-UI/chart.md) (`chart-bar`, `chart-line`, `chart-pie`, `zestTrend`, `zestBars`) driven by `zestTabs` or `buttongroup-radio` updating bound `vars` and sibling `zestKpi` tiles.                           |
| `what-if-stage`   | Live Q&A sizing, ROI or capacity modeling  | `stage-slide` `preset: 'split-reverse'` with `zestForm` / `input-number` / `switch` / `button` controls on the left and live `zestKpi` + `zestPick` / `zestVerdict` on the right (isolated automatically from stage pan/shortcuts). |

### Connected diagrams and flows (Lychee-powered)

Prefer live native connectors over static diagram images so nodes stay sharp, theme-aware and animatable on stage. See [LycheeLine](../references/Plugins/line.md).

| Archetype                              | When to use                                                         | Jam-UI composition                                                                                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `linear-progression`                   | Sequential pipeline or lifecycle                                    | [`steps`](../references/JAM-UI/steps.md) or `steps.horizontal` (`cap` / `prose` / `status`, running comet on `process`, flowing rail into `current`).                                                          |
| `winding-roadmap`                      | Multi-stage timeline or product roadmap                             | `steps.winding` (vertical or `steps.horizontal` + `steps.winding`) alternating markers with automatic Lychee rails.                                                                                            |
| `architecture` / `hierarchical-layers` | System layers, service topologies, request paths                    | Layered `card` / `zestTile` nodes joined with declarative `connections` on `stage` or `lychee.connect(a, b, { container, path: 'orthogonal', cornerRadius: 12, endSymbol: 'arrow', animation: true, label })`. |
| `hub-spoke` / `circular-flow`          | Central platform + satellites, or flywheel loops                    | Positioned `card` / `zestTile` nodes joined with `lychee.connect(a, b, { container, path: 'smooth', startGap: 6, endGap: 6, endSymbol: 'arrow', label })` (or `path: 'catmullRom'`).                           |
| `bridge` / `annotated-callout`         | Connecting a problem to a solution, or calling out chart/UI details | Two focal cards or callout chips joined with `lychee.connect(a, b, { container, path: 'catmullRom', startSymbol: 'dot', endSymbol: 'arrow', label })`.                                                         |
| `funnel`                               | Conversion or filtering stages                                      | `chart-funnel`, or progressively narrower stacked cards connected top-to-bottom via `lychee.connect(..., { anchors: 'tb', endSymbol: 'arrow' })`.                                                              |

## 4. Choreograph builds, Lychee routes and stage controls

### Progressive builds inside slides

-   **Zero-reflow stage builds (default on `StarfruitStage`):** Use `reveal: 'manual'` or sequential `@say` / `@beat` cues with `enter: 'rise' | 'pop' | 'fade' | 'slide-left'` on direct slide-body children (`JamllDirector` keeps nested `zest*` internals visible with their parent block).
-   **Opt-in Append-and-FLIP builds:** When a standalone container wants peer cards to glide as items append or toggle, give the container `position: relative` and `animation.flipchild(duration:460;easing:velvet;fill:backwards)`, pair items with `animation.entry.*` / `animation.exit.fadeout`, keep peer widths fixed (`flex: 0 0 <width>`), and bypass FLIP under `prefers-reduced-motion: reduce`.

### Lychee connectors on slides

1. Inside `StarfruitStage`, prefer declarative `connections: [...]` on `stage` so edges scale with pan/zoom and animate via `enter: 'draw'`.
2. For imperative connections inside a slide wrapper, create them in `onmount` with `container` set to the diagram wrapper, call `line.redraw()` after layout settles, and release every connection via `line.remove()` in `onunmount`.

### Stage and presenter ergonomics

-   On `StarfruitStage` (`layout: 'deck'`), built-in scoped shortcuts handle `Space` (advance in manual decks / play-pause in narrated decks), `ArrowLeft` / `ArrowRight`, `O` / `G` (Overview Light Table toggle), `F` (Re-follow), and `Shift+F` (Fullscreen) while isolating editable controls and interactive `zest*` widgets automatically.
-   For custom standalone decks outside `StarfruitStage`, scope shortcuts inside [`interact.keyScope(autoFocus:true)`](../references/Styles/interact.md#entry-interact-keyscope) and close any `BroadcastChannel`, `ResizeObserver`, and timers in `onunmount`.

## 5. Streaming Focus View, live SVG drawing and AI Presenter

When authoring a streaming `text jamll-content` or `text jamll-artifact` walkthrough or live Keynote deck—zooming in on each beat, yielding immediately if the reader drags or zooms, and offering a spatial Overview Light Table—use [`stage`](../references/JAM-UI/stage.md) (`StarfruitStage`) together with [`graph`](../references/JAM-UI/graph.md) (`GuavaGraph`), [Lychee draw-in](../references/Plugins/line.md), and [JAMLL director cues](../references/Plugins/markdown.md#jamll-director-cues).

Choose the composition that matches the requested view:

| View                                      | Composition                                                                                                                                                                                                                                                                            | Director cues                                                                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Simple standalone drawing (no HUD)**    | `type: 'graph'` (`viewBox: '0 0 W H'`, optional `look: 'crisp' \| 'sketch'`, optional `enter: 'draw'`) directly in `text jamll-content` or `text jamll-artifact` — auto-sizes to full width via `--jam-graph-aspect` with zero stage or HUD chrome.                                    | None — omit `stage`, `@say`, `@cam`, and `@beat`.                                                                                                      |
| **Interactive pan/zoom canvas (no HUD)**  | `type: 'stage'` (`width`, `height`, `hud: false`, default `wheelPolicy: 'focused'`) wrapping `graph` or cards/edges when pan/zoom is wanted without subtitles or playback controls (`subtitleInset === 0`).                                                                            | None (use `presenter: false` instead of `hud: false` if beats exist and playback controls should stay visible without subtitles).                      |
| **16:9 Keynote Deck (`layout: 'deck'`)**  | `type: 'stage'` (`layout: 'deck'`, `autoFocus: true`, optional `title`, `presenter: true \| false`) with `stage-slide` (`preset`, `badge`, `meta`, `title`, `subtitle`, `takeaway`), shared `zest*`/`zestTile` blocks, and independent `background.*` / `layer.background.wave` skins. | `@say "..."` (narrated) or `@beat` (silent) before each slide; holds on finale by default (`autoOverviewOnEnd: false`), press `O`/`G` for Light Table. |
| **L2 Multi-Scene Stage (auto-laid-out)**  | `type: 'stage'` (`layout: 'winding' \| 'panorama' \| 'grid'`, `autoFocus: true`, optional `title`, `look: 'crisp' \| 'sketch'`) with `stage-scene` card frames hosting open `graph-*` SVG children, plus optional `stage-trail`, `stage-mark`, and `stage-callout`.                    | `@say "..."` before each scene (no manual `@cam focus` needed with `autoFocus: true`), `@cam overview` + closing `@say "..."` at EOF.                  |
| **L2 Interactive PoC Stage**              | `type: 'stage'` (`layout: 'panorama'`, `autoFocus: true`) pairing `stage-device` (`device: 'phone' \| 'browser' \| 'terminal'`, live JAML/`zest*` children) with `stage-scene` frames and `stage-trail`.                                                                               | `@say "..."` per beat, `@cam overview` at EOF; live PoC controls inside `stage-device` activate cleanly once the message completes.                    |
| **L1 Single-Canvas Mural (escape hatch)** | `type: 'stage'` (`layout: 'free'`) containing `type: 'graph'` (`viewBox`, optional `look: 'crisp' \| 'sketch'`) with allowlisted `graph-*` SVG children.                                                                                                                               | `@cam focus ref1,ref2,labelRef` before `@say "..."` (or `@beat b1 ms=1000 focus=#shape-id`), `@cam overview` at EOF.                                   |
| **Live flowchart (Presenter ON/OFF)**     | `type: 'stage'` with positioned JAML node cards and declarative `connections` using `enter: 'draw'` (avoid any inner `interact.panNZoom`).                                                                                                                                             | Use pre-declared coordinates or `reveal: 'manual'` (+ optional `ghost: true`) with `@reveal #node,edge-1` and `@beat` (silent) or `@say` (narrated).   |

Authoring rules for Focus View stages:

1. **Choose structural frames deliberately.** Use `layout: 'deck'` for 16:9 slide decks (`stage-slide` + `zest*` + independent skins) and `layout: 'winding' | 'panorama' | 'grid'` + `autoFocus: true` with `stage-scene` or `stage-device` for visual explainers and PoCs—all guarantee zero layout reflow (`maxReflowDeltaPx: 0`) and fast first-frame streaming. Drop to L1 `layout: 'free'` + explicit `width`/`height` + one global `graph` only when a single continuous borderless canvas is required.
2. **Keep one camera owner.** Never nest `interact.panNZoom` inside `type: 'stage'`; `StarfruitStage` owns the single pan/zoom camera (`wheelPolicy` defaults to `'focused'`—click/focus once for two-finger pan without hijacking page scroll, switching automatically to `'always'` in fullscreen and restoring on exit, with `overscroll-behavior: contain` preventing browser Back/Forward swipe navigation), yields to manual user gestures automatically, and exposes **Re-follow Camera** in the unscaled HUD.
3. **Leave visual style open; enforce only hard invariants.** `stage-slide`, `stage-scene`, and `graph` do not prescribe an art direction—any visual aesthetic, layout preset, block combo, or background skin that fits the request works with the documented contracts in [`graph`](../references/JAM-UI/graph.md) and [`stage`](../references/JAM-UI/stage.md). Enforce only these invariants:
    - **Document-unique `#id`s:** Prefix every `id` referenced via `url(#id)` or `href="#id"` (gradients, symbols, filters, markers, clipPaths, masks, patterns) per scene/artifact so light-DOM `<svg>` elements never collide.
    - **Light and Dark legibility:** Keep text, medallions, and captions legible across the active Light/Dark theme (`stage-slide`, `zestTile`, `background.mesh()`, `background.crystal()`, and `layer.background.wave()` adapt automatically via Jam-UI tokens).
    - **Lean streaming:** Omit `ref` on internal definition elements and non-focused decorative SVG leaves, and omit redundant default SVG attributes (`fillOpacity: 1`, `stopOpacity: 1`).
4. **Match beats, labels, and narration.** Keep each `@say "..."` beat concise and double-quoted. In L2 `stage-scene` and `stage-slide`, headers/footers stay clear of subtitles automatically; in L1 global `graph`, **include each beat's caption/text `ref` in `@cam focus ref1,ref2,labelRef`** so titles stay framed above the subtitle HUD. Finish with `@cam overview` when a closing full-canvas summary fits (`layout: 'deck'` holds on the closing slide by default).
5. **Respect block contracts on slides.** Only `zestTile` auto-applies `icon.solid` for bare Font Awesome icon names (`bolt`, `sun`, `shield`, `clock`, `microchip`, `chart-line`, `gauge`, `layer-group`); omit `icon` on `zestKpi` / `zestTrend` (unless explicitly adding `styles: ['icon.solid']`). Use `zestKpi-percent` for fractional ratios (`0.41` → `41%`), put full notice copy in `zestCallout`'s `cap` (not `desc`), and omit `itemWidth` on `zestKv` nested inside `zestTile` so key labels fill the card cleanly.
6. **Control stage defaults explicitly.** `StarfruitStage` defaults to `spotlight: true`, `pen: true`, and `autoStagger: 110` when `autoFocus: true`; disable any of them (`spotlight: false`, `pen: false`, `autoStagger: 0`) when the scene calls for it. When appending a new beat to a running stage via `jamll-patch`, emit `@cam` and `@say` **before** `@insert` so newly mounted elements attach directly to the new beat without resetting prior frames or reactive `vars`.
7. **Author a Cast Sheet (`@declare` motif factories) before Scene 1.** When an illustrated multi-scene `stage` or complex `graph` features recurring characters, props, or icons across scenes `s1..sN`, declare parameterized `@declare` SVG motif helper functions before Scene 1 returning `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }` (the explicit exception to the no-inline-`components` JAMLL rule). Prefer `@declare` motif factories over `<defs><symbol>` + `<use>` so every scene receives full drawable geometry that auto-staggers stroke-by-stroke on draw-in and reverse `rewind()`, accepts per-scene pose/transform/color parameters, and avoids late-scene primitive collapse.
8. **Artist Sketch → Inspect → Wipe/Redraw loop (when the host advertises live SVG inspection).** After streaming an illustrated `stage` or complex custom `graph` (`v=1`, outside voice mode), call `ui_verify_view({ artifactId: '<id>', includeSvg: true })` to inspect the deterministic `viewBox` motif/clipping/contrast manifest and (on vision-capable models) the settled multi-scene Contact-Sheet PNG. If a genuine visual or motif defect is found and the rewind budget remains (hard cap: **2 rewinds per turn**, up to `v=3`), note the refinement in one short sentence and stream `text jamll-artifact id=<id> v=2`—the dock automatically triggers `.rewind()` to wipe and redraw the stage cleanly. When the drawing is clean or no rewinds remain, finish naturally without rewriting.

## 6. Verify the deck

Before finishing, verify live in the rendered stage:

-   **Zero overflow:** every slide at Build 0 through its final build fits inside the 16:9 stage with clear footer margin and no internal scrollbars across desktop and narrow viewports.
-   **Balanced intermediate builds:** Build 0 and every partial build look centered and deliberate (no empty ghost columns).
-   **Clean connectors:** every `steps` rail and `lychee.connect` route meets its node edges accurately at scaled stage sizes, with no orphaned SVG layers after unmount.
-   **Focus View & subtitle contract (when using `stage`):** inspect `stage.jamllDirector.getValidationReport()`—confirm `ok: true`, `unresolvedRefs: []`, `maxReflowDeltaPx: 0`, every beat's `syncOk: true` and `framing.inView: true` across desktop and mobile viewports (accounting for subtitle HUD inset), manual drag/zoom yield + Re-follow recovery, reduced-motion instant settlement, and silent overview on historical `replay: true`. For illustrated `stage-scene` or `graph` artwork, also run `jam.agent.inspectSvg({ root, includeImage? })` to verify zero `motif_primitive_collapse`, `svg_clipped_outside_viewbox`, `svg_degenerate_element`, `svg_duplicate_def_id`, and `svg_low_text_contrast` anomalies.
-   **Interactive and accessible:** keyboard navigation works without hijacking form inputs, active Light/Dark theme keeps primary text and medallions legible, and zero console or runtime errors occur.
