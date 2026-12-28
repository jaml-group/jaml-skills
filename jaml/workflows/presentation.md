# Presentation

Use this for 16:9 slide decks, keynotes, visual briefings, and interactive stage presentations authored in JAML. Pair it with [Compose](compose.md) for element wiring, [Slide presets and recipes](../references/JAML/slide-presets.md) for curated Theme + Skin aesthetic packs and slide-calibrated block/motion code, and [Slide QA](../references/JAML/slide-qa.md) for automated `jam.agent.inspectDeck()` pixel verification.

Treat every slide as a live Jam-UI canvas: real charts, reactive what-if controls, vector connectors via [Lychee](../references/Plugins/line.md), and stage-choreographed reveals replace static screenshots and flat bullet walls.

## 1. Frame the narrative, density mode, and delivery mode

Lock four decisions before authoring JAMLL:

1. **Build a story spine.** Sequence beats as _tension → evidence → decision_ (problem, insight, proof, action). Give every slide one concrete headline claim.
2. **Choose one `density` mode on `stage`** (`density: 'keynote' | 'balanced' | 'brief'`, calibrated for the `75rem × 42.1875rem` 16:9 frame):
    - **`keynote` (speaker-led live talk):** one core idea, `<= 3` visual anchors, generous `2.75rem 3.5rem 2.25rem` margins, `2.25rem–4.5rem` display headlines, and `1rem+` card copy.
    - **`balanced` (default technical sharing / demo):** one dominant anchor (`60%–70%` visual weight) paired with `2–4` concise facts, `2.5rem 3.25rem 2rem` margins, and `2.125rem` headlines.
    - **`brief` (reading-first async deck):** structured `2×2` or `3×2` Bento grids, comparison tables, or annotated diagrams (`4–6` items max), `2rem 2.5rem 1.75rem` margins, and `1.875rem` headlines.
3. **Choose delivery mode:**
    - **Live speaker-led (default):** set `presenter: false` on `stage` and open each slide with a silent `@beat s01..sN` cue. Manual deck mode lands directly on Slide 1 (`1 / N`), steps non-destructively via `Space` / `ArrowRight` / `ArrowLeft`, keeps all slides visible in the `O` / `G` Spatial Light Table, and toggles Fullscreen with `Shift+F`.
    - **Narrated self-playing:** set `presenter: true` and open each slide with one concise double-quoted `@say "..."` cue.
4. **Lock a visual direction.** When the visual direction is open, select one Theme + Skin aesthetic pack from [Slide presets](../references/JAML/slide-presets.md#curated-aesthetic-packs) (or render a quick 3-style preview of Slide 1 so the user picks visually).

Done when every slide has a one-line headline claim, a single `density` mode, a chosen delivery mode, and a locked Theme + Skin aesthetic pack.

## 2. Compose along three orthogonal axes on `StarfruitStage`

Use `type: 'stage'` with `layout: 'deck'` (`autoFocus: true`) as the unified slide deck engine—it supplies 16:9 `75rem × 42.1875rem` zero-reflow framing, `density`-calibrated typography and margins, an automatic 3-column Spatial Light Table (`O` / `G`), Fullscreen (`Shift+F`), live interactive controls, and optional `@say` TTS narration. See [`stage`](../references/JAM-UI/stage.md).

Compose each `stage-slide` independently across three orthogonal axes, assigning a distinct `preset` to every adjacent slide pair:

1. **Layout (`stage-slide` `preset`):** Pure CSS geometry (`cover`/`hero`, `pillars`, `split`, `split-reverse`, `compare`, `bento`, `divider`, `quote`, `canvas`) plus optional `badge`, `meta`, `title`/`cap`, `subtitle`, and `takeaway`.
2. **Block combo (shared with dashboards via `zest*`):** Reuse native live components—`zestTile` (with tinted icon medallion, optional `badge`, `desc`, `tone`, `highlight`, `compact`, and `watermark: true`), `zestKpi`, `zestKpi-percent`, `zestDelta`, `zestVerdict`, `zestPick`, `zestHero`, `zestTrend`, `zestBars`, `zestRank`, `zestRing` + `zestLegend`, `zestKv`, `zestTable`, `zestCallout`, `zestTabs`, `zestForm`, `steps`, and `graph`.
3. **Background skin (independent via `Styles.background.*` & `layer.background.*`):**
    - **Expressive skins** (`background.crystal()`, `background.mesh()`, `layer.background.wave(variant:horizon|ribbon|topo)`, `background.gradient.aurora()`, `background.bubbles()`) carry visual energy on low-density frames (`cover`, `divider`, `quote`).
    - **Quiet skins** (`background.default`, `background.lower`, `background.tint()`, `background.dots()`, `background.grid()`, `background.gradient.corner()`) protect contrast and legibility on dense analytical frames (`split`, `compare`, `bento`, `canvas`, charts, tables, and interactive controls).
    - Every skin adapts automatically across Light and Dark modes via Jam-UI tokens.
4. **Favor dominance over equality.** Give one focal anchor `60%–70%` of visual weight (a hero metric, a live chart, a focal diagram, or an oversized statement) surrounded by clean outer breathing room.

Done when every consecutive slide pair uses a distinct `preset`, expressive vs. quiet skins match slide density, and every color derives from theme tokens across Light and Dark modes.

## 3. Map each beat and apply editorial composition laws

Select the archetype that matches the beat's meaning (see [Slide presets and recipes](../references/JAML/slide-presets.md) for copy-paste JAMLL code):

| Beat purpose                             | `stage-slide` `preset`         | Jam-UI composition                                                                                                                                                                                                            |
| :--------------------------------------- | :----------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deck cover or act opener                 | `cover` / `hero`               | Left header + right 2×2 `zestTile` mosaic + optional hairline 3-item `jam-slide-band="footer"` strip.                                                                                                                         |
| Act divider or closing punchline         | `divider`                      | Centered `badge` + `meta`, oversized `title`, single quiet `subtitle`, paired with `background.mesh()` + `layer.background.wave(variant:horizon;opacity:0.32)`.                                                               |
| Principle or decisive verdict            | `quote`                        | Oversized focal statement paired with `zestVerdict` or `zestCallout`.                                                                                                                                                         |
| Before vs. after / option A vs. B        | `compare`                      | Two equal-height `zestTile` columns (`highlight: true` on the recommended side) + hairline-separated `zestKv` fact rows.                                                                                                      |
| Three pillars, phases, or thesis points  | `pillars`                      | Three balanced `zestTile` cards + optional `takeaway` footer bar.                                                                                                                                                             |
| Four or six modular concepts             | `bento`                        | Four or six `zestTile` / `zestKpi` tiles with distinct semantic `tone` and `watermark: true`.                                                                                                                                 |
| Live chart / diagram + metric rail       | `split` (`1.35fr 1fr`)         | `zestBars` / `zestTrend` / `zestRank` / `zestRing` paired with vertically centered framed `zestKpi` / `zestDelta` / `zestVerdict` / `zestCallout`.                                                                            |
| Interactive what-if or focused spotlight | `split-reverse` (`1fr 1.35fr`) | `@vars`-bound `zestForm` / `input-number` / `input-range` / `switch` on the left, live derived `zestKpi` / `zestVerdict` / `zestPick` on the right (isolated automatically from stage pan and shortcuts).                     |
| Matrix, comparison table, or pipeline    | `canvas`                       | `zestTable` (set an explicit `style: { height: '...' }` to engage its built-in `table.stretchrow` evenly across sparse 3–5 row tables) or `steps` (`steps.horizontal`, `showStatus: false` for compact or non-English flows). |

Apply these spatial laws to every slide:

-   **Fit every slide cleanly inside `75rem × 42.1875rem`:** split dense beats across a second slide or progressive `@reveal` builds so zero internal scrollbars appear.
-   **Keep macro-whitespace outside cards:** rely on `layout: 'deck'`'s centered body alignment so peer cards match each other's natural height without hollow stretched bottoms; set `compact: true` on `zestTile` for tight 3-card vertical stacks.
-   **Keep peer surfaces uniform:** `layout: 'deck'` frames standalone `zestKpi` and `zestVerdict` cards to match sibling `zestTile` and `zestCallout` surfaces; wrap vertical `steps` lists in a matching elevated container when paired beside cards.
-   **Keep card headlines crisp:** target `<= 12` CJK characters or `<= 28` Latin characters on `zestTile` `cap` so titles sit cleanly beside badges without single-character orphan wraps.
-   **Respect block contracts:** `zestTile` auto-applies `icon.solid` for bare Font Awesome icon names; omit bare FA `icon` names on `zestKpi` / `zestTrend` (use emoji, omit, or add `styles: ['icon.solid']`); use `zestKpi-percent` for fractional ratios (`0.936` → `93.6%`); place full notice copy in `zestCallout`'s `cap`; omit `itemWidth` on `zestKv` nested inside `zestTile`.

Done when every slide fits `75rem × 42.1875rem` with zero overflow, uniform peer surfaces, readable single-line card titles, and concise lead-before-fact ordering.

## 4. Choreograph restrained, GPU-composited motion

Choose the motion primitive that matches the host lifecycle (full runnable recipes in [Slide presets and recipes](../references/JAML/slide-presets.md#animations-in-code)):

1. **Slide and element reveals on `StarfruitStage`:** use stage-owned `enter: 'rise' | 'pop' | 'slide-left' | 'fade'` with `autoStagger` / `enterDelay`, and pair `reveal: 'manual'` (+ optional `ghost: true`) with `@beat` / `@reveal` for step-by-step single-slide builds. Stage `[jam-stage-revealable]` transitions enforce `prefers-reduced-motion: reduce` natively.
2. **Live reactive FLIP builds inside a slide (`animation.flipchild`):** reserve `Styles.animation.entry.*` / `Styles.animation.exit.*` + parent `animation.flipchild(duration:460;easing:velvet;fill:backwards)` for live interactive state mutations (`showIf: '{{step >= 2}}'` + an on-slide trigger button, or `@insert` patches). Keep peer widths fixed (`flex: 0 0 <width>`) during row reflow. (Avoid `animation.entry.*` for initial static `stage-slide` mounts because slides `2..N` connect off-camera before focus.)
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
