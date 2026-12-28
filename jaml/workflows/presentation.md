# Presentation

Use this for 16:9 slide decks, keynotes, visual briefings, and interactive stage presentations authored in JAML. Pair it with [Compose](compose.md) for element wiring, [Slide presets and recipes](../references/JAML/slide-presets.md) for curated Theme + Skin aesthetic packs and slide-calibrated block/motion code, and [Slide QA](../references/JAML/slide-qa.md) for automated `jam.agent.inspectDeck()` pixel verification.

Treat every slide as a live Jam-UI canvas: real charts, reactive what-if controls, vector connectors via [Lychee](../references/Plugins/line.md), and stage-choreographed reveals replace static screenshots and flat bullet walls.

## 1. Frame the narrative, density mode, and delivery mode

Lock four decisions before authoring JAMLL:

1. **Build a story spine.** Sequence beats as _tension → evidence → decision_ (problem, insight, proof, action). Give every slide one concrete headline claim.
2. **Choose one `density` mode on `stage`** (`density: 'keynote' | 'balanced' | 'brief'`, calibrated for the `75rem × 42.1875rem` 16:9 frame):
    - **`keynote` (speaker-led live talk):** one core idea, `<= 3` visual anchors, room-scale `2.375rem 3.125rem 1.875rem` margins, `2.375rem–4.5rem` display headlines, `1.375rem` subtitles, `1.375rem–1.5rem` card titles, `1.1875rem–1.25rem` body copy, and `0.9375rem–1rem` badges/meta.
    - **`balanced` (default technical sharing / demo):** one dominant anchor (`60%–70%` visual weight) paired with `2–4` concise facts, `2.5rem 3.25rem 2rem` margins, and `2.125rem` headlines.
    - **`brief` (reading-first async deck):** structured `2×2` or `3×2` Bento grids, comparison tables, or annotated diagrams (`4–6` items max), `2rem 2.5rem 1.75rem` margins, and `1.875rem` headlines.
3. **Choose delivery mode and Play controls:**
    - **Live speaker-led (default):** set `presenter: false` on `stage` (optionally adding `transition: 'magic' | 'push' | 'dissolve' | 'scale'`, `timerBudgetMin`, and `polarityMode: 'auto' | 'sandwich' | 'dark' | 'light'`) and open each slide with a silent `@beat s01..sN` cue (or omit cues on declarative `layout: 'deck'` stages). Manual deck mode lands directly on Slide 1 (`1 / N`), renders a hairline bottom progress bar, supports click-stage-to-advance (ignoring interactive controls), steps builds and slides via `Space` / `ArrowRight` / `ArrowLeft`, opens the **Presenter Console** (`N`, docked speaker notes + Up Next + live timer + dual-screen pop-out window), cycles polarity (`T`), resets (`R`), opens the `O` / `G` Spatial Light Table, and toggles Fullscreen (`P` or `Shift+F`, auto-hiding HUD after idle).
    - **Narrated self-playing:** set `presenter: true` and open each slide with one concise double-quoted `@say "..."` cue.
4. **Lock a visual direction and 3-Master background budget.** Select one Theme + Skin aesthetic pack from [Slide presets](../references/JAML/slide-presets.md#curated-aesthetic-packs) and declare **at most 3 stage-level background masters** via `masters: { title, divider, content }` (1 overall title master, 1 cut-scene/divider master, 1 calm content master for all normal slides).

Done when every slide has a one-line headline claim, a single `density` mode, a chosen delivery mode, and a locked Theme + Skin aesthetic pack.

## 2. Compose along three orthogonal axes on `StarfruitStage`

Use `type: 'stage'` with `layout: 'deck'` (`autoFocus: true`) as the unified slide deck engine—it supplies 16:9 `75rem × 42.1875rem` zero-reflow framing, `density`-calibrated typography and margins, an automatic 3-column Spatial Light Table (`O` / `G`), Fullscreen (`Shift+F`), live interactive controls, and optional `@say` TTS narration. See [`stage`](../references/JAM-UI/stage.md).

Compose each `stage-slide` independently across three orthogonal axes, assigning a distinct `preset` to every adjacent slide pair:

1. **Layout (`stage-slide` `preset`):** Pure CSS geometry (`cover`/`hero`, `pillars`, `split`, `split-reverse`, `compare`, `bento` — auto-balancing 3, 5, and 6 visible children via `:not(.jam-hide)` or explicit `columns: 2 | 3 | 4`, `divider`, `quote`, `canvas`) plus optional `badge`, `meta`, `title`/`cap`, `subtitle`, `takeaway`, and `chrome: false` / `chromeless: true`.
2. **Block combo (shared with dashboards via `zest*`):** Mix flat editorial blocks with bordered cards so slides never collapse into repetitive box grids—use `zestTile` (`surface: 'card' | 'hairline' | 'rail' | 'accent'`, with icon medallion or native portrait `avatar` / `avatarSize: 'sm' | 'md' | 'lg'` / `<jam-image slot="icon">`, `badge`, `desc`, `tone`, `highlight`, `compact`, and `watermark: true`), `zestFigure` (top/left-rule display stat for hero strings and numbers), `zestQuote` (pull-quote with auto CJK/Latin mark or vertical rail, `author`, `source`), `zestList` (editorial `slash` / `dash` / `index` / `check` / `cross` lists plus `variant: 'fade' | 'compact'`), `zestBands` (graduated `stack` / `pyramid` / `funnel` tier bands), `zestTable` (`variant: 'presentation'` for horizontal-rule tables with aligned headers and `pill: true` semantic status columns), `stage-device` (`device: 'terminal' | 'browser' | 'phone' | 'window'`, optional `status` footer, monospace `pre-wrap` defaults in `'terminal'`, + `zestCode`), plus `zestKpi`, `zestDelta`, `zestVerdict`, `zestTrend` / `zestBars` (both supporting `dualAxis: true`, `leftUnit`, `rightUnit` via `echarts.axis.dual`), `zestRank` (`top: N` + `rankOrder: 'asc' | 'desc'`), `zestRing` + `zestLegend`, `zestKv`, `zestCallout`, `steps`, and `graph`. Direct slide charts auto-stretch to fill their column (`--jam-zest-chart-height: 100%`, `min-height: 20rem`).
3. **Anti-monotony and relationship-first selection:** Choose the block from the slide's underlying relationship (`order` → `zestBands`/`steps`, `contrast` → `compare` + `zestList` `cross`/`check`, `magnitude` → `zestFigure`/charts, `claim` → `zestQuote`/`divider`, `lookup` → `zestTable` `variant: 'presentation'`, `code/system` → `stage-device` + `zestCode` / `graph`). Keep bordered `card`-surface `zestTile` blocks to at most `2` consecutive slides and under `45%` of slides in a deck.
3. **Background skin — Three-Master Rule (`masters: { title, divider, content }` on `stage`):**
    - Limit every deck to **at most 3 background templates** (matching PowerPoint Slide Masters) declared once on `stage`: `title` (overall cover / closing), `divider` (cut scenes, act breaks, dramatic quotes), and `content` (one calm canvas shared across all normal slides).
    - Every `stage-slide` inherits its master automatically from `preset` (`cover` → `title`, `divider` / `quote` → `divider`, all other presets → `content`), with optional `master: 'title' | 'divider' | 'content'` override. Never rotate random `dots`/`grid`/`mesh`/`crystal`/`gradient.corner` skins across normal slides.
    - Use `theme: 'dark' | 'light'` on individual slides with `polarityMode: 'sandwich'` on `stage` when dramatic dark/light act pacing is desired (keeping semantic `polarity: 'positive' | 'negative'` independent).
    - Every skin adapts automatically across Light and Dark modes via Jam-UI tokens.
4. **Favor dominance over equality.** Give one focal anchor `60%–70%` of visual weight (a hero metric, a live chart, a focal diagram, or an oversized statement) surrounded by clean outer breathing room.

Done when every consecutive slide pair uses a distinct `preset`, expressive vs. quiet skins match slide density, and every color derives from theme tokens across Light and Dark modes.

## 3. Map each beat and apply editorial composition laws

Select the archetype that matches the beat's meaning (see [Slide presets and recipes](../references/JAML/slide-presets.md) for copy-paste JAMLL code):

| Beat purpose                             | `stage-slide` `preset`         | Jam-UI composition                                                                                                                                                                                                            |
| :--------------------------------------- | :----------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deck cover or act opener                 | `cover` / `hero`               | Left header + right 2×2 `zestTile` mosaic + optional hairline 3-item `jam-slide-band="footer"` strip.                                                                                                                         |
| Act divider or closing punchline         | `divider`                      | Centered `badge` + `meta`, oversized `title`, single quiet `subtitle`, paired with `background.mesh()` + `layer.background.wave(variant:horizon;opacity:0.32)`.                                                               |
| Principle or decisive verdict            | `quote` / `canvas`             | `zestQuote` (`mark: 'auto' \| 'rail'`, `author`, `source`) or oversized focal statement paired with `zestVerdict`.                                                                                                            |
| Before vs. after / option A vs. B        | `compare`                      | Two flat `zestList` (`cross` vs. `check`) or `zestTile` (`hairline` vs. `accent`) columns (automatically divided by a center hairline when borderless), or twin `zestTile` + `zestKv` cards.                                 |
| Three pillars, phases, or thesis points  | `pillars`                      | Three `zestTile` columns (`surface: 'hairline' \| 'rail' \| 'card'`, optional single `'accent'` payoff) + `takeaway` footer bar.                                                                                              |
| Four or six modular concepts / metrics   | `bento`                        | `zestFigure` top-rule display stats (`150K+`, `10×`, `59`) or `zestTile` tiles with distinct semantic `tone` and `watermark: true`.                                                                                           |
| Live chart / table / terminal + rail     | `split` (`1.35fr 1fr`)         | `zestBars` / `zestTrend` / `zestTable` (`variant: 'presentation'`) / `stage-device` (`device: 'terminal'`) paired with equal-height `zestFigure` / `zestList` / `zestKpi` / `zestTile` (`rail`) column.                      |
| Interactive what-if or focused spotlight | `split-reverse` (`1fr 1.35fr`) | `@vars`-bound `zestForm` / `input-number` / `input-range` / `switch` on the left, live derived `zestKpi` / `zestVerdict` / `zestPick` on the right (isolated automatically from stage pan and shortcuts).                     |
| Matrix, ladder, or horizontal pipeline   | `canvas`                       | `zestTable` (`variant: 'presentation'`, aligned headers, `pill: true` tags, explicit `style: { height: '...' }`), `zestBands` (`stack` / `pyramid` / `funnel`), or `steps` (`steps.horizontal`, `showStatus: false`).          |

Apply these spatial laws to every slide:

-   **Fit every slide cleanly inside `75rem × 42.1875rem`:** split dense beats across a second slide or progressive `@reveal` builds so zero internal scrollbars appear.
-   **Keep `split` / `split-reverse` edges aligned:** `layout: 'deck'` aligns left and right columns to matching top and bottom edges (`<= 0.375rem` delta); omit redundant `zestTable` `cap` inside `split` slides when the slide title already names the table so borders align flush.
-   **Keep macro-whitespace outside cards:** rely on `layout: 'deck'`'s centered body alignment so peer cards match each other's natural height without hollow stretched bottoms; set `compact: true` on `zestTile` for tight 3-card vertical stacks.
-   **Keep peer surfaces uniform and CJK-clean:** `layout: 'deck'` auto-detects CJK copy to remove tight Latin negative tracking and open line-height; avoid trailing `。` on display headlines and keep `zestTile` `cap` concise (`<= 12` CJK or `<= 28` Latin characters).
-   **Respect block contracts:** `zestList` and `zestBands` take native `list` JSON object rows (`| {"id":"1","name":"...","detail":"...","tag":"..."}`); `zestTable` semantic pill columns use `pill: true` in `dataDef` with `{"value":"...","color":"info|success|warn|error|primary"}`; `stage-device` uses `device: 'terminal' | 'browser' | 'phone' | 'window'` (optional `status` footer; flow-positioned automatically inside slide bodies; `'terminal'` applies monospace `pre-wrap` defaults to child labels); `zestTile` auto-applies `icon.solid` for bare Font Awesome icon names; omit bare FA `icon` names on `zestKpi` / `zestTrend`; use `zestKpi-percent` for fractional ratios (`0.936` → `93.6%`); place full notice copy in `zestCallout`'s `cap`.

Done when every slide fits `75rem × 42.1875rem` with zero overflow, uniform peer surfaces, readable single-line card titles, and concise lead-before-fact ordering.

## 4. Choreograph restrained, GPU-composited motion

Choose the motion primitive that matches the host lifecycle (full runnable recipes in [Slide presets and recipes](../references/JAML/slide-presets.md#animations-in-code)):

1. **Slide and element reveals on `StarfruitStage`:** set a deck-wide `feel: 'crisp' | 'editorial' | 'dramatic' | 'playful'` on `stage`, choose directional/editorial `enter: 'rise' | 'pop' | 'slide-left' | 'slide-right' | 'blur' | 'wipe' | 'fade'` (plus `'draw'` for SVG/Lychee strokes) with `autoStagger` / `enterDelay`, and pair `stage.reveal: 'manual'` (+ `ghost: true`) with separate `@beat bN focus=<slide>` + `@reveal <ref>` steps for click-to-reveal builds. For post-entrance attention redirects, combine `emphasis: 'lift' | 'glow' | 'pulse'` with `@beat bN focus=<childRef>` (deck mode keeps the 16:9 slide framed while spotlighting `<childRef>`). Stage `[jam-stage-revealable]` transitions enforce `prefers-reduced-motion: reduce` natively.
2. **Keynote transitions and zero-placeholder FLIP builds (`transition`, `magicId`, `buildStep`):** set `transition: 'magic' | 'push' | 'dissolve' | 'scale'` on `stage` for smooth in-place 16:9 slide transitions (matching `magicId: '<id>'` elements across adjacent slides FLIP-morph smoothly during `'magic'`). For click-to-reveal incremental builds inside a slide, set `buildStep: 1..N` on slide children (never `build`, which is reserved for `BaseComponent.buildFlag`) and optional `buildCues: [...]` on `stage-slide` — `StarfruitStage` hides unrevealed steps cleanly on the active slide, renders per-slide footer build dots, and auto-attaches `animation.flipchild` on the slide body so peers glide smoothly into place on `Space` / click without placeholder gaps.
3. **Lychee vector connectors and presenter marks:** mount `stage-edge`, `stage-trail`, `stage-mark`, and `stage-callout` as **direct children of `stage`** (2-space indent, targeting child `ref`s inside slides) with `enter: 'draw'` so coordinates resolve cleanly in `stageWorld` space and scale with pan/zoom.
4. **Restraint and one signature easing:** anchor deck motion to `velvet` or `quartOut` on GPU-composited `transform` and `opacity`, tying every transition to a narrative reveal or state update.

Done when every animated beat uses stage-owned `enter`/`@reveal` or reactive FLIP triggers, direct-child `stage-*` overlays resolve in `stageWorld` space, and reduced-motion snaps cleanly.

## 5. Streaming Focus View, live SVG drawing, and AI Presenter

When authoring a streaming `text jamll-content` or `text jamll-artifact` walkthrough—zooming into each beat, yielding on manual pan/zoom, and offering a spatial overview—use [`stage`](../references/JAM-UI/stage.md) together with [`graph`](../references/JAM-UI/graph.md), [Lychee draw-in](../references/Plugins/line.md), and [JAMLL director cues](../references/Plugins/markdown.md#jamll-director-cues).

| View                                      | Composition                                                                                                                                                                                                                             | Director cues                                                                                                                                             |
| :---------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Simple standalone drawing (no HUD)**    | `type: 'graph'` (`viewBox: '0 0 W H'`, optional `look: 'crisp' \| 'sketch'`, `enter: 'draw'`) directly in `text jamll-content` or `text jamll-artifact`.                                                                                | Omit `stage`, `@say`, `@cam`, and `@beat`.                                                                                                                |
| **Interactive pan/zoom canvas (no HUD)**  | `type: 'stage'` (`width`, `height`, `hud: false`, default `wheelPolicy: 'focused'`) wrapping `graph` or cards/edges.                                                                                                                    | None (`presenter: false` keeps playback controls when beats exist).                                                                                       |
| **16:9 Keynote Deck (`layout: 'deck'`)**  | `type: 'stage'` (`layout: 'deck'`, `density: 'keynote' \| 'balanced' \| 'brief'`, `autoFocus: true`, `presenter: false \| true`) with `stage-slide`, shared `zest*` blocks, and independent skins.                                      | Silent `@beat` (manual deck) or `@say "..."` (narrated); holds on Slide 1 in manual replay and on finale in narrated playback; `O`/`G` opens Light Table. |
| **L2 Multi-Scene Stage (auto-laid-out)**  | `type: 'stage'` (`layout: 'winding' \| 'panorama' \| 'grid'`, `autoFocus: true`, optional `look: 'crisp' \| 'sketch'`) with `stage-scene` frames hosting `graph-*` SVG children, plus `stage-trail`, `stage-mark`, and `stage-callout`. | `@say "..."` before each scene; `@cam overview` + closing `@say "..."` at EOF.                                                                            |
| **L2 Interactive PoC Stage**              | `type: 'stage'` (`layout: 'panorama'`, `autoFocus: true`) pairing `stage-device` (`device: 'phone' \| 'browser' \| 'terminal'`, live JAML/`zest*` children) with `stage-scene` and `stage-trail`.                                       | `@say "..."` per beat, `@cam overview` at EOF.                                                                                                            |
| **L1 Single-Canvas Mural (escape hatch)** | `type: 'stage'` (`layout: 'free'`) containing one global `type: 'graph'` (`viewBox`) with allowlisted `graph-*` children.                                                                                                               | `@cam focus ref1,ref2,labelRef` before `@say "..."`, `@cam overview` at EOF.                                                                              |

Focus View authoring invariants:

-   **One camera owner:** keep `StarfruitStage` as the sole pan/zoom camera (avoid nesting `interact.panNZoom` or a second `stage` inside `stage-slide`).
-   **Document-unique `#id`s:** prefix every SVG gradient, clipPath, filter, marker, symbol, and mask `#id` per scene/artifact so light-DOM `<svg>` elements stay isolated.
-   **Sketch drawings inside `stage-slide`:** embed `{ type: 'graph', look: 'sketch', viewBox: '...' }` inside a slide body (reserve `stage-scene` for `winding`/`panorama`/`grid` stages).
-   **Cast Sheets before Scene 1:** for recurring multi-scene SVG motifs, declare parameterized `@declare` factory functions returning `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }`.
-   **Live SVG inspection:** when the host advertises `ui_verify_view`, inspect the settled Contact-Sheet PNG and `viewBox` manifest (`<= 2` rewinds per turn via `text jamll-artifact id=<id> v=2`).

Done when camera framing, unique SVG `#id`s, and stage-level overlay placement match the chosen view mode.

## 6. Run the automated visual and pixel QA gate

Complete the verification workflow in [Slide QA](../references/JAML/slide-qa.md) in real Chromium across Dark and Light modes before handoff:

1. Call `jam.agent.inspectDeck({ target: stage })` and require `ok: true` (`anomalies: []`: zero vertical/horizontal slide overflow, zero body overflow, zero horizontal table clipping, zero sibling bounding-box overlaps, zero empty charts, and `>= 4.5:1` title contrast).
2. Verify `stage.jamllDirector.getValidationReport()` (`ok: true`, `unresolvedRefs: []`, `maxReflowDeltaPx: 0`) on narrated/directed stages, and `jam.agent.inspectSvg()` on custom vector artwork.
3. Verify keyboard stepping (`Space`, `ArrowRight`, `ArrowLeft`), full-deck `O` / `G` Light Table overview, live interactive controls isolated from shortcuts, and visually inspect rendered Dark and Light PNG screenshots.

Done when `jam.agent.inspectDeck()` returns `ok: true` with `0` console/page errors across Dark and Light modes and representative rendered screenshots have been visually inspected.

## 7. Package for offline delivery and 16:9 print

When exporting a `StarfruitStage` deck into a single self-contained offline HTML file:

1. **Keep `.jamll` source under `160 KB` with a raster `assets` sidecar:** pass portraits, product screenshots, and textures via the exporter's `assets` map (`{ [key]: 'data:image/{png,jpeg,webp,gif,avif};base64,...' }`, up to `8 MiB` total; `image/svg+xml` is rejected). Reference entries declaratively as `'asset://<key>'` (for example `avatar: 'asset://founder_01'` on `zestTile` or `src: 'asset://hero'` on `image`) or via `window.__JAM_STANDALONE_ASSETS__['<key>']`.
2. **Use native `fullBleed` and `deckPrint` shell options:** pass `fullBleed: true` for edge-to-edge `100dvh` viewport framing (defaults chrome to `'none'`; pass `chrome: 'minimal'` explicitly to keep a floating theme toggle) and `deckPrint: true` to emit 16:9 `@page` (`12.5in × 7.03125in`, zero margin) and `@media print` one-slide-per-page pagination without hand-patching `<head>`.

Done when the exported HTML opens offline with zero missing raster assets, fills the viewport cleanly in `fullBleed` mode, and paginates one 16:9 slide per page in print/PDF output.
