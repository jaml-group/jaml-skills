# Presentation

Use this for slide decks, keynotes, visual briefings and interactive stage presentations authored in JAML. Pair it with [Compose](compose.md) for element wiring and [Validate](validate.md) for final checks.

Treat every slide as a live Jam-UI canvas rather than a static document: real charts, reactive what-if controls, vector connectors via [Lychee](../references/Plugins/line.md) and sibling-reflowing FLIP builds via [`animation.flipchild`](../references/Styles/animation.md#entry-animation-flipchild) replace pasted screenshots and placeholder bullets.

## 1. Frame the narrative and density

Confirm the deck's thesis, audience and delivery context before laying out slides.

1. **Build a story spine.** Sequence beats around _tension → evidence → decision_ (problem, insight, proof, action) rather than a flat topic outline. Give every slide one claim reflected in its headline.
2. **Choose one density mode up front:**
    - **Speaker-led (live keynote):** one core idea per slide, large display typography, 1–3 visual anchors, scannable phrases instead of paragraphs. Split dense beats across slides or incremental builds.
    - **Reading-first (async briefing):** structured 2×2 or 3-column Bento grids, comparison matrices, annotated diagrams and self-explanatory captions (up to 4–6 items per slide).
3. **Enforce the zero-scroll 16:9 stage law.** Lock the stage to a uniform 16:9 aspect ratio (for example `75rem × 42.1875rem` scaled with `ResizeObserver`). Every slide fits cleanly inside the frame with zero internal scrollbars; split overflowing material into a second slide or a progressive build instead of shrinking typography below legibility.

Done when each slide has a one-line headline claim, a chosen density mode and a beat count that fits 16:9 without scrolling.

## 2. Set rhythm, polarity and visual craft

1. **Break monotony across adjacent slides.** Never place two identical layouts back-to-back. Alternate visual structures across beats: hero cover → 3-pillar Bento → split chart + KPIs → interactive stage → connected architecture → Bento finale.
2. **Use polarity as pacing.** Frame light content slides with dramatic dark cover, section-divider and finale slides using local [`Styles.theme.dark()` / `Styles.theme.light()`](../references/Styles/theme.md) applied declaratively on each slide surface via `styles: ['theme.dark']` / `['theme.light']` (or reverted in `onunmount` when toggled imperatively on a persistent stage).
3. **Favor dominance over equality.** Give one primary anchor 60–70% of visual weight (a bold hero stat, a live chart, a focal diagram or a headline), surrounded by generous whitespace. Keep secondary metadata quiet.
4. **Use icons and emoji as sculptural anchors.** Pair Jam-UI's four theme accent tokens (`--jam-color-primary-default`, `--jam-color-secondary-default`, `--jam-color-tertiary-default`, `--jam-color-quaternary-default` — see [Theme tokens](../references/Theme/tokens.md)) with frosted squircle medallions, low-opacity rotated corner watermark glyphs (`aria-hidden="true"`) and restrained expressive emoji. Use [icon styles](../references/Styles/common/icon.md) (`icon.solid`, `icon.regular`, `icon.emoji`, or `icon.duotone` / `icon.light` when the host bundles Font Awesome Pro) and keep chrome icons quiet so the stage carries the drama.

Done when no two consecutive slides share the same structure, polarity changes mark narrative transitions and every color reads from theme tokens in both light and dark modes.

## 3. Map each beat to a slide archetype

Select the archetype that matches the beat's meaning, then compose it from native Jam-UI capabilities.

### Editorial and hero

| Archetype         | When to use                                    | Jam-UI composition                                                                                                                                  |
| ----------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title-hero`      | Deck cover or act opener                       | `background.crystal()` + asymmetric 2-column hero (kicker pill, display title, 2×2 luminous icon mosaic or focal visual) + 3 compact feature cards. |
| `section-divider` | Act change or thesis reset                     | Local dark polarity, oversized index/icon mark, 1-line statement, generous whitespace.                                                              |
| `quote-callout`   | Customer voice, principle or decisive takeaway | Oversized focal quote + attribution or full-width `zestCallout` / `zestVerdict`.                                                                    |
| `key-stat`        | Single headline metric with context            | `zestHero` or oversized `zestKpi` + `zestDelta` on one side, concise narrative takeaway on the other.                                               |
| `agenda`          | Talk roadmap or milestone outline              | [`steps`](../references/JAM-UI/steps.md) with numbered markers and rails.                                                                           |

### Structured comparison and Bento

| Archetype           | When to use                                    | Jam-UI composition                                                                                                             |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `bento-grid`        | Modular feature overview or WWDC-style summary | 2×2 or asymmetric `card` grid (`zestBento`) with multi-accent icon medallions, subtle corner watermarks and micro-pill tags.   |
| `three-columns`     | Three pillars, phases or value props           | Centered flex row of equal-width `card` pillars + bottom `indicator` metric; ideal for append-and-FLIP builds.                 |
| `split-screen`      | Visual proof paired with executive metrics     | 2-column grid (`1.6fr 1fr`) pairing a live visual on the left with stacked `zestKpi` / `zestSub` / `zestCallout` on the right. |
| `binary-comparison` | Before vs. after, option A vs. B               | Two balanced `card` columns using contrasting accent medallions and `zestPick` / `zestVerdict` to name the winner.             |
| `comparison-matrix` | Multi-criteria evaluation across 3–5 options   | [`table`](../references/JAM-UI/table.md) (`zestTable`) with concise cell labels and semantic status badges.                    |

### Live data and interactive stage

| Archetype         | When to use                                | Jam-UI composition                                                                                                                                                                                                                          |
| ----------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `live-data-story` | Metrics that change by segment or scenario | [`chart`](../references/JAM-UI/chart.md) (`chart-bar`, `chart-line`, `chart-pie`, `zestTrend`, `zestBars`) driven by a `buttongroup-radio` scenario switcher updating bound `vars` and sibling `zestKpi` tiles.                             |
| `what-if-stage`   | Live Q&A sizing, ROI or capacity modeling  | `input-number` + `switch` + preset `button` controls on the left, live `zestKpi` + `progress` (`color.stateMap`) + `zestVerdict` on the right, isolated by [`interact.keyScope`](../references/Styles/interact.md#entry-interact-keyscope). |

### Connected diagrams and flows (Lychee-powered)

Prefer live native connectors over static diagram images so nodes stay sharp, theme-aware and animatable on stage. See [LycheeLine](../references/Plugins/line.md).

| Archetype                              | When to use                                                         | Jam-UI composition                                                                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `linear-progression`                   | Sequential pipeline or lifecycle                                    | [`steps`](../references/JAM-UI/steps.md) or `steps.horizontal` (`cap` / `prose` / `status`, running comet on `process`, flowing rail into `current`).                               |
| `winding-roadmap`                      | Multi-stage timeline or product roadmap                             | `steps.winding` (vertical or `steps.horizontal` + `steps.winding`) alternating markers with automatic Lychee rails.                                                                 |
| `architecture` / `hierarchical-layers` | System layers, service topologies, request paths                    | Layered `card` nodes joined with `lychee.connect(a, b, { container, path: 'orthogonal', cornerRadius: 12, endSymbol: 'arrow', animation: true, label })`.                           |
| `hub-spoke` / `circular-flow`          | Central platform + satellites, or flywheel loops                    | Positioned `card` / medallion nodes joined with `lychee.connect(a, b, { container, path: 'smooth', startGap: 6, endGap: 6, endSymbol: 'arrow', label })` (or `path: 'catmullRom'`). |
| `bridge` / `annotated-callout`         | Connecting a problem to a solution, or calling out chart/UI details | Two focal cards or callout chips joined with `lychee.connect(a, b, { container, path: 'catmullRom', startSymbol: 'dot', endSymbol: 'arrow', label })`.                              |
| `funnel`                               | Conversion or filtering stages                                      | `chart-funnel`, or progressively narrower stacked cards connected top-to-bottom via `lychee.connect(..., { anchors: 'tb', endSymbol: 'arrow' })`.                                   |

## 4. Choreograph FLIP builds, Lychee routes and stage controls

### Append-and-FLIP progressive builds

Replace hidden opacity placeholders with real layout entry so every build step looks intentionally composed:

1. Give each build container `position: relative` and `animation.flipchild(duration:460;easing:velvet;fill:backwards)`.
2. Give build items an entry and exit preset (`animation.entry.appear`, `animation.entry.fromright`, `animation.entry.frombottom` paired with `animation.exit.fadeout`).
3. Start unrevealed build items collapsed with the `.jam-hide` CSS class (`class: 'jam-hide'`), and reveal or retract them via native `el.show()` / `el.hide()` on step changes. `show()` / `hide()` emit the `beforechildshow` / `childshow` and `beforechildhide` / `childhiding` pairs that trigger `animation.flipchild` automatically.
4. Keep peer card dimensions fixed during horizontal or vertical FLIP (for example centered flex cards with fixed `flex: 0 0 <width>`) so peers glide by pure translation with zero typography distortion.
5. Bypass entry/exit and FLIP motion under `prefers-reduced-motion: reduce` by toggling the `.jam-hide` CSS class directly (`el.classList.toggle('jam-hide', hidden)`).

### Lychee connectors on slides

1. Create connections in `onmount` with `container` set to the slide or diagram wrapper so SVG overlays stay clipped and aligned inside the 16:9 stage, and store each returned `LycheeLine` instance in a slide-local array (for example `lines.push(lychee.connect(...))`).
2. When FLIP builds shift connected nodes, call `line.redraw()` on each tracked connection (or `lychee.redraw(nodeEl)` per connected endpoint owner) once layout settles, or connect newly revealed edges after `el.show()`.
3. Release every connection in `onunmount` via `line.remove()` on each tracked instance (or `lychee.remove(nodeEl)` per connected endpoint owner) so no SVG layers leak across slide transitions.

### Stage and presenter ergonomics

-   Scope deck shortcuts inside [`interact.keyScope(autoFocus:true)`](../references/Styles/interact.md#entry-interact-keyscope) on a standalone full-stage deck root (keep `autoFocus:false` when embedding a deck inside multi-pane or chat applications) using native `button` `bindKey` (`ArrowRight,Space,PageDown` for next, `ArrowLeft,PageUp` for previous, `g` for Light Table overview, `n` for Presenter Console, `t` for stage polarity, `f` for Fullscreen, `Escape` to exit overlay/fullscreen) so typing inside stage inputs never triggers slide advances.
-   Keep `Magic Move` slide transitions (an optional deck-authored WAAPI FLIP transition across matching application-owned `data-magic-id` attributes, never a framework-prefixed `jam-*` attribute) optional alongside `Push`, `Dissolve` and `Scale`, with reduced-motion fallback.
-   Sync pop-out presenter notes and timer over `BroadcastChannel` and close the channel plus `ResizeObserver` and timers in `onunmount`.

## 5. Streaming Focus View, live SVG drawing and AI Presenter

When authoring a streaming `text jamll-content` or `text jamll-artifact` walkthrough that draws step by step—zooming in on each beat, yielding immediately if the reader drags or zooms, and pulling out to the full overview at the end—use [`stage`](../references/JAM-UI/stage.md) (`StarfruitStage`) together with [`graph`](../references/JAM-UI/graph.md) (`GuavaGraph`), [Lychee draw-in](../references/Plugins/line.md), and [JAMLL director cues](../references/Plugins/markdown.md#jamll-director-cues).

Choose the composition that matches the requested view:

| View                                        | Composition                                                                                                                                                                                                                                                              | Director cues                                                                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L2 Visual Story / Explainer (preferred)** | `type: 'stage'` (`layout: 'winding' \| 'panorama' \| 'grid'`, `autoFocus: true`, `autoStagger: 100`, `look: 'sketch' \| 'crisp'`, `title`) with `stage-scene` hosting open `tone`-styled `graph-*` children, linked by `stage-trail`, `stage-mark`, and `stage-callout`. | `@say "..."` before each scene (no manual `@cam focus` needed with `autoFocus: true`), `@cam overview` + closing `@say "..."` at EOF.                |
| **L2 Interactive PoC Stage**                | `type: 'stage'` (`layout: 'panorama'`, `autoFocus: true`) pairing `stage-device` (`device: 'phone' \| 'browser' \| 'terminal'`, live JAML/`zest*` children) with `stage-scene` architecture nodes and `stage-trail`.                                                     | `@say "..."` per beat, `@cam overview` at EOF; live PoC controls inside `stage-device` activate cleanly once the message completes.                  |
| **AI Presenter (spatial slides)**           | `type: 'stage'` (`camera: 'follow'`, `presenter: true`) with `stage-slide` (`preset`, `polarity`) frames, native cards/charts, and optional `graph` overlays.                                                                                                            | `@say "..."`, `@cam focus #slide-id [scale=1.2]` (or `autoFocus: true` + `layout`), `@cam overview` at EOF.                                          |
| **L1 Single-Canvas Mural (escape hatch)**   | `type: 'stage'` (`layout: 'free'`) containing `type: 'graph'` (`viewBox`, optional `look: 'sketch'`) with allowlisted `graph-*` strokes using `enter: 'draw'`, semantic `tone`, and theme CSS tokens.                                                                    | `@cam focus ref1,ref2,labelRef` before `@say "..."` (or `@beat b1 ms=1000 focus=#shape-id`), `@cam overview` at EOF.                                 |
| **Live flowchart (Presenter ON/OFF)**       | `type: 'stage'` with positioned JAML node cards and declarative `connections` using `enter: 'draw'` (avoid any inner `interact.panNZoom`).                                                                                                                               | Use pre-declared coordinates or `reveal: 'manual'` (+ optional `ghost: true`) with `@reveal #node,edge-1` and `@beat` (silent) or `@say` (narrated). |

Authoring rules for Focus View stages:

1. **Keep cooked parts for decks/PoCs/flowcharts and SVG drawing open.** Set `layout: 'winding' | 'panorama' | 'grid'`, `autoFocus: true`, `autoStagger: 100`, and `title` on `stage`. Compose chapters with `stage-scene` (local `0 0 360 210` SVG viewBox for freehand `tone`-styled `graph-*` drawings), `stage-slide`, or live `stage-device` bezels, and connect them with `stage-trail` / `stage-mark` / `stage-callout` for guaranteed zero layout reflow (`maxReflowDeltaPx: 0`) and fast first-frame streaming. Drop to L1 `layout: 'free'` + explicit `width`/`height` + one global `graph` only when a single continuous mural is required.
2. **Keep one camera owner.** Never nest `interact.panNZoom` inside `type: 'stage'`; `StarfruitStage` owns the single pan/zoom camera, yields to manual user gestures automatically, and exposes **Re-follow Camera** in the unscaled HUD.
3. **Keep SVG drawings safe and theme-adaptive.** Use allowlisted `graph-*` tags only (reuse local shapes via `graph-defs` + `graph-symbol` + `graph-use` with local `#id` fragments), and style strokes/fills with semantic `tone` values or Jam-UI CSS tokens (`var(--jam-color-primary-default)`, `var(--jam-color-fg-default)`, `var(--jam-color-surface-default)`).
4. **Match beats, labels, and narration.** Keep each `@say "..."` beat concise and double-quoted. In L2 `stage-scene`, the built-in footer stays clear of subtitles automatically; in L1 global `graph`, **include each beat's caption/text `ref` in `@cam focus ref1,ref2,labelRef`** so titles stay framed above the subtitle HUD. Finish with `@cam overview` so the reader sees the complete big picture.
5. **Leverage Presenter cinematography & live patches.** `StarfruitStage` defaults to `spotlight: true` (softly dimming inactive revealed elements during focused beats) and `pen: true` (glowing pen-tip spark along drawing strokes), releases streaming beats early as soon as focus targets or a frame + first child mount, highlights subtitle words in sync with `JamllAudioClock.onBoundary(charIndex)` or the Subtitle Clock, and exposes scoped keyboard controls (`Space`, `ArrowLeft`/`ArrowRight`, `O`, `F`). When appending a new beat to a running stage via `jamll-patch`, emit `@cam` and `@say` **before** `@insert` so newly mounted elements attach directly to the new beat without resetting prior frames or reactive `vars`.

### Visual craft for illustrated SVG scenes

Avoid defaulting every drawing to flat uniform-stroke monoline wireframes. Match the visual register to the content:

-   **Technical diagrams, schematics, and quick explainers:** Semantic `tone` shorthand (`stroke-width: 2.5` with a ~`22%` translucent fill wash) paired with `look: 'crisp'` (or `'sketch'` for intentional whiteboard doodles) keeps nodes, arrows, and labels crisp and theme-adaptive.
-   **Storybooks, editorial illustrations, and rich scenes:** Prefer `look: 'crisp'` and compose each `stage-scene` (`0 0 360 210`) in **four depth layers (back → front)** using the full allowlisted SVG vocabulary:
    1. **Backdrop & atmosphere (`stroke: 'none'`, `pen: false`):** Define scene-scoped `graph-defs` with `graph-linearGradient` / `graph-radialGradient` (`graph-stop` using `offset`, `stopColor`, `stopOpacity`) for skies, meadows, or glowing halos, plus soft distant silhouettes (rolling hills, mist, clouds, sun/moon glow).
    2. **Midground setting:** Paint solid or rich-opacity forms (`fillOpacity: 0.85`–`1` or `url(#grad-id)`) with darker shadow planes and warm accent fills (layered pine tiers, lit cottage windows, shaded roofs) rather than hollow single-polygon outlines.
    3. **Foreground hero & character craft:** Combine bold painted silhouettes (`stroke: 'none'` or deep-hue contour `strokeWidth: 1.5`–`2.2`) with layered details (clothing folds, facial features, props) and delicate rim highlights (`fill: 'none'`, `strokeWidth: 1`–`1.4`, light translucent stroke).
    4. **Grounding & polish:** Add soft contact shadows (`graph-ellipse` with `stroke: 'none'`, `fillOpacity: 0.25`, `pen: false`), optional `graph-filter` + `graph-feDropShadow` for hero depth, and `graph-symbol` + `graph-use` (`href: '#id'`) for repeating scenery (trees, stars, blossoms). Keep explicit `strokeWidth` hierarchy (`none` for painted washes/shadows, `1`–`1.5` for fine texture, `2`–`3` for focal contours and trails), and keep captions legible (`>= 4.5:1`) in Light and Dark modes using `tone` or a subtle translucent backdrop pill behind light text.
    5. **Keep streaming lean:** Aim for ~14–20 high-impact layered shapes per `stage-scene`, omit SVG defaults (`fillOpacity: 1`, `stopOpacity: 1`), and omit `ref` on internal `graph-defs` / `graph-stop` / decorative leaves that will not be individually focused or patched.

## 6. Verify the deck

Before finishing, verify live in the rendered stage:

-   **Zero overflow:** every slide at Build 0 through its final build fits inside the 16:9 stage with clear footer margin and no internal scrollbars across desktop and narrow viewports.
-   **Balanced intermediate builds:** Build 0 and every partial build look centered and deliberate (no empty ghost columns).
-   **Clean connectors:** every `steps` rail and `lychee.connect` route meets its node edges accurately at scaled stage sizes, with no orphaned SVG layers after unmount.
-   **Focus View & subtitle contract (when using `stage`):** inspect `stage.jamllDirector.getValidationReport()`—confirm `ok: true`, `unresolvedRefs: []`, `maxReflowDeltaPx: 0`, every beat's `syncOk: true` and `framing.inView: true` across desktop and mobile viewports (accounting for subtitle HUD inset), manual drag/zoom yield + Re-follow recovery, reduced-motion instant settlement, and silent overview on historical `replay: true`.
-   **Interactive and accessible:** keyboard navigation works without hijacking form inputs, Light/Dark stage polarity keeps primary text and medallions legible, and zero console or runtime errors occur.
