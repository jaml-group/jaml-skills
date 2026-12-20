# stage

[中文](stage.zh.md)

**Type:** `"stage"` (`StarfruitStage`, `<jam-stage>`) and `"stage-slide"` spatial slide frames

`StarfruitStage` is a unified Focus View stage that hosts JAML cards, `stage-slide` frames, [`graph`](./graph.md) vector canvases, and [Lychee](../Plugins/line.md) connections inside a single `PearPanNZoom` (`panMode: 'transform'`) world. HUD overlays (the **Re-follow Camera** pill and presenter subtitle/scrubber bar in `slot="hud"`) stay outside world transforms and remain interactive even while authored world content streams in.

## Parameters

| Param          | Type                                          | Default               | Description                                                                                                                                                             |
| -------------- | --------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`                                      | `""`                  | Optional stage title rendered immediately in a top-left unscaled HUD pill (`.jam-stage-title-pill`).                                                                    |
| `layout`       | `'free' \| 'panorama' \| 'winding' \| 'grid' \| 'deck'` | `'free'`              | Deterministic zero-reflow auto-layout for `stage-scene`, `stage-slide`, and `stage-device` children (`'free'` honors explicit `x`/`y`; `'deck'` allocates 16:9 `75rem × 42.1875rem` slides in a 3-column Light Table grid with tighter framing padding, raised `fitMaxScale`, and `autoOverviewOnEnd: false`). |
| `sceneWidth`   | `number`                                                | `360` (`deck`: `75rem`) | Default width (px) allocated to auto-laid-out scenes/slides when `layout !== 'free'`.                                                                                                                                                                                                                 |
| `sceneHeight`  | `number`                                                | `268` (`deck`: `42.1875rem`) | Default height (px) allocated to auto-laid-out scenes/slides when `layout !== 'free'`.                                                                                                                                                                                                           |
| `sceneGap`     | `number`                                                | `64` (`deck`: `88`)   | Default gap (px) between consecutive auto-laid-out slots.                                                                                                                                                                                                                                             |
| `autoFocus`    | `boolean`                                               | `layout !== 'free'`   | Automatically frames each beat's top-level `stage-scene`, `stage-slide`, or `stage-device` without manual `@cam focus` cues, and releases beats early during streaming.                                                                                                                               |
| `autoStagger`  | `number`                                                | `autoFocus ? 110 : 0` | Automatic intra-beat stagger delay (ms) applied sequentially to non-frame elements within each beat (capped at `600 ms` total delay).                                                                                                                                                                 |
| `defaultEnter` | `string`                                                | `""`                  | Default `enter` transition (`'rise'`, `'pop'`, `'slide-left'`, `'fade'`) applied to elements that omit `enter` (SVG/overlay elements default to `'draw'`).                                                                                                                                            |
| `look`         | `'crisp' \| 'sketch'`                                   | `'crisp'`             | Filter mode propagated to `stage-scene` canvases (`'sketch'` applies an `feTurbulence` + `feDisplacementMap` SVG displacement filter).                                                                                                                                                                |
| `camera`       | `'follow' \| 'manual'`                                  | `'follow'`            | Initial camera behavior: follow beats automatically or stay under manual user control.                                                                                                                                                                                                                |
| `reveal`       | `'auto' \| 'manual'`                                    | `'auto'`              | `'auto'` reveals elements on mount; `'manual'` hides top-level frames, direct `.jam-stage-slide-body` children, SVG shapes, and explicitly entered/ref'd targets until revealed (leaving nested `zest*` internals visible with their owner).                                                          |
| `ghost`        | `boolean`                                               | `false`               | When `reveal: 'manual'`, renders unrevealed elements at faint opacity (`0.12`) instead of invisible (`0`).                                                                                                                                                                                            |
| `presenter`    | `boolean`                                               | —                     | Explicitly enables or disables the AI Presenter subtitle/scrubber HUD (auto-enabled when `@say` cues arrive).                                                                                                                                                                                         |
| `spotlight`    | `boolean`                                               | `true`                | Softly dims non-active revealed elements (`0.42` opacity) while a beat is active, restoring full opacity in Overview Light Table and on Big Picture settle.                                                                                                                                           |
| `pen`          | `boolean`                                               | `true`                | Renders a transient glowing pen-tip spark tracking active `graph-*`, `stage-trail`, `stage-mark`, `stage-callout`, and Lychee `'draw'` strokes.                                                                                                                                                       |
| `connections`  | `readonly LycheeConnection[]`                           | `[]`                  | Declarative Lychee connections mounted inside `stageWorld` so edges transform with pan/zoom.                                                                                                                                                                                                          |
| `width`        | `number \| string`                                      | `""`                  | World canvas width (numbers convert to CSS pixel lengths; strings accept `rem`/`%`/CSS lengths).                                                                                                                                                                                                      |
| `height`       | `number \| string`                                      | `""`                  | World canvas height.                                                                                                                                                                                                                                                                                  |
| `viewBox`      | `string`                                                | `""`                  | Optional `"minX minY width height"` world dimension shorthand.                                                                                                                                                                                                                                        |
| `minScale`     | `number`                                                | `0.05`                | Minimum pan/zoom scale (allows wide worlds to fit narrow mobile viewports cleanly in overview).                                                                                                                                                                                                       |
| `maxScale`     | `number`                                                | `2.5`                 | Maximum pan/zoom scale.                                                                                                                                                                                                                                                                               |
| `fitMaxScale`  | `number`                                                | `1.65` (`deck`: `2.5`) | Upper scale clamp used by automatic `focusRefs()` / `overview()` camera framing.                                                                                                                                                                                                                     |

Do not attach a second `interact.panNZoom` style inside a `stage`: `StarfruitStage` owns the single pan/zoom camera for the entire world.

## Spatial slide frames (`stage-slide`)

Use `type: 'stage-slide'` inside a `stage` to place positioned (or auto-laid-out when `layout !== 'free'`) presentation frames on the spatial canvas. Each slide declares `container-type: inline-size` and `isolation: isolate`, stepping up automatically to Keynote-scale proportions and typography at `@container (min-width: 48rem)` while keeping compact `< 48rem` diagram cards concise:

| Param           | Type                                                                                                   | Description                                                                                                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `x`, `y`        | `number \| string`                                                                                     | Canvas coordinates (`left`, `top`) inside `stageWorld` (optional with layout).                                                                                                                                             |
| `w` / `width`   | `number \| string`                                                                                     | Slide width (defaults to `75rem` / `1200px` in `layout: 'deck'`).                                                                                                                                                          |
| `h` / `height`  | `number \| string`                                                                                     | Slide height (defaults to `42.1875rem` / `675px` in `layout: 'deck'`).                                                                                                                                                     |
| `badge`         | `string`                                                                                               | Optional kicker badge displayed on the left of the slide eyebrow row.                                                                                                                                                      |
| `meta`          | `string`                                                                                               | Optional top-right eyebrow metadata (e.g. slide counter `'02 / 06'`).                                                                                                                                                      |
| `title` / `cap` | `string`                                                                                               | Optional slide headline displayed in the slide header.                                                                                                                                                                     |
| `subtitle`      | `string`                                                                                               | Optional muted deck lead rendered directly beneath the slide title.                                                                                                                                                        |
| `takeaway`      | `string`                                                                                               | Optional bottom footer takeaway or citation strip (collapses cleanly when omitted).                                                                                                                                        |
| `preset`        | `'canvas' \| 'cover' \| 'hero' \| 'pillars' \| 'split' \| 'split-reverse' \| 'compare' \| 'bento' \| 'divider' \| 'quote'` | Pure-geometry layout preset (orthogonal to blocks and background skins): `'cover'`/`'hero'` places the header in column 1, visual in column 2, and any child with `attrs: { 'data-slide-band': 'footer' }` across `1 / -1`. |
| `polarity`      | `'positive' \| 'negative' \| 'neutral'`                                                                | Optional semantic tone polarity accent on the slide border and badge.                                                                                                                                                      |

Indented or `components` children mount inside `.jam-stage-slide-body` beneath the header. Each `stage-slide` mounts as a native container element (`AbstractElement`) using `background-color` (not `background` shorthand), so independent skins (`background.crystal()`, `background.mesh()`, `background.dots()`, `background.grid()`, `background.gradient.corner()`, and `layer.background.wave(variant:horizon|ribbon|topo)`) compose cleanly on any preset. Declarative `connections` can link slides directly by selector (`from: '#slide-1', to: '#slide-2'`).

## Zero-coordinate storytelling and PoC primitives

When pairing `layout: 'winding' | 'panorama' | 'grid' | 'deck'` and `autoFocus: true`, compose visual stories, technical explainers, live Keynote decks, and interactive PoCs without manual global coordinate math:

| Type            | Key params                                                                                                                                              | Behavior                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stage-scene`   | `ref`, `badge`, `title` / `cap`, `tone`, `viewBox` (`"0 0 360 210"` initial-only), `x`, `y`, `w`, `h`                                                   | Padded card frame (`0.75rem 0.875rem` padding, rounded border, shadow, bottom badge/title footer) exposing an internal light-DOM clipped `<svg>` (`preserveAspectRatio="xMidYMid meet"`) as `childMountTarget` so allowlisted [`graph-*`](./graph.md) children mount directly inside. Optional `tone` tints only the card chrome and badge (not child SVG shapes); omitting `tone` renders a neutral card. |
| `stage-device`  | `ref`, `device` (`'phone' \| 'browser' \| 'terminal'`), `title` / `url` / `cap`, `tone`, `w`, `h`                                                       | Interactive PoC device bezel hosting live JAML / `zest*` controls inside `.jam-stage-device-screen`. Controls activate cleanly when the message completes.                                                                                                                                                                                                                                                 |
| `stage-trail`   | `ref`, `from`, `to`, `via` (`string[]`), `tone` (default `'crimson'`), `dashed`, `lineStyle` (`'solid' \| 'dashed' \| 'dotted'`), `arrow`, `label`      | Self-routing edge-to-edge Bezier curve connecting scene, slide, or device refs with draw-in animation.                                                                                                                                                                                                                                                                                                     |
| `stage-mark`    | `ref`, `target` / `from`, `shape` (`'circle' \| 'underline' \| 'bracket' \| 'box'`), `tone` (default `'crimson'`)                                       | Presenter emphasis mark wrapping outside the target ref's bounds with draw-in animation.                                                                                                                                                                                                                                                                                                                   |
| `stage-callout` | `ref`, `target` / `from`, `text` / `note` / `cap`, `title`, `side` (`'top' \| 'bottom' \| 'left' \| 'right'`), `dx`, `dy`, `tone` (default `'primary'`) | Curved directional annotation pointer + themed note card anchored to any ref.                                                                                                                                                                                                                                                                                                                              |

Semantic `tone` values supported across `stage-*` and `graph-*`: `'primary'`, `'crimson'` (`'danger'`), `'forest'` (`'success'`), `'amber'` (`'warning'`), `'ocean'` (`'info'`), `'violet'`, `'warm'`, `'slate'` (`'neutral'`). All `tone` text colors blend with `--jam-color-fg-default` across Light and Dark modes; see [`graph`](./graph.md) for per-tag `graph-*` `tone` defaults and attribute override rules.

HTML nodes, scenes, devices, and slides inside a directed `stage` support `enter: 'pop' | 'rise' | 'slide-left' | 'fade'` with optional `enterDelay` (milliseconds) for intra-beat staggering. While a beat is active, its targets (including SVG children) receive `data-stage-active="true"` (applying a primary accent ring on frames and a soft primary `drop-shadow` on active SVG children) and `stageWorld` receives `data-stage-has-active="true"` (driving `spotlight` dimming on inactive revealed targets), both clearing automatically on Overview Light Table, Big Picture settle, or disposal. Set `spotlight: false`, `pen: false`, or `autoStagger: 0` on `stage` to disable those defaults.

## Camera behavior, keyboard controls & manual yield

`StarfruitStage` delegates camera transitions to `FocusCameraDirector`:

-   **Fast streaming first frame (Focus-Ready):** While a JAMLL document is still streaming, `JamllDirector` releases the open beat immediately once all explicit `@cam focus` target refs mount—or, under `autoFocus: true`, as soon as a top-level frame (`stage-scene` / `stage-slide` / `stage-device`) and its first child mount (or after a short `160 ms` quiet window)—while drawing any late-arriving siblings live mid-beat.
-   **Spatial Light Table & click-to-focus:** Calling `overview()` (or pressing `O` / `G` in `layout: 'deck'`) sets `isOverview: true` and renders every revealed frame at full opacity. Clicking any slide frame in Overview non-destructively focuses that slide without hiding later revealed slides (in non-deck layouts, clicks on interactive controls inside `stage-device` pass through cleanly).
-   **Yield on manual gesture:** Pointer drag, mouse wheel zoom, or touch drag/pinch immediately switches the camera to `'manual'`, cancels any active camera tween, and reveals the top-right **Re-follow Camera** pill. Interactive `zest*` controls (`jam-chart`, `jam-table`, `jam-options`, `jam-switch`, `jam-tags`, `[role="slider"]`, `[role="tab"]`, `[data-stage-interactive]`) are isolated from stage pan gestures.
-   **Re-follow:** Clicking **Re-follow Camera** (or calling `stage.refollow()`) returns to `'follow'` and frames the latest target.
-   **Subtitle inset & karaoke highlight:** When the presenter subtitle bar is visible in `slot="hud"`, `focusRefs()` and `overview()` reserve bottom padding automatically so framed targets stay clear of the HUD. Subtitle words highlight progressively in sync with `JamllAudioClock.onBoundary(charIndex)` when live TTS is active, or along the deterministic Subtitle Clock otherwise.
-   **Scoped keyboard shortcuts:** When focus is on `<jam-stage>` (and outside editable controls such as `<input>`, `<textarea>`, `<select>`, or `contenteditable`), `Space` toggles play/pause/replay (or advances to the next beat in non-narrated `layout: 'deck'` mode), `ArrowLeft` / `ArrowRight` step beats, `O` (and `G` in `layout: 'deck'`) toggles the Overview Light Table, `F` re-follows the camera, and `Shift+F` toggles Fullscreen (alongside the HUD Fullscreen button when enabled).
-   **Reduced motion:** Under `prefers-reduced-motion: reduce`, camera framing snaps cleanly (`duration: 0`) instead of animating and pen sparks are suppressed.

## Instance methods

| Member                             | Description                                                                                                       |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `stageWorld`                       | The transformed light-DOM world container (`slot="world"`).                                                       |
| `cameraMode`                       | Current `FocusCameraMode` (`'follow' \| 'manual'`).                                                               |
| `isOverview`                       | Explicit boolean indicating whether the stage is currently in Overview / Light Table view.                        |
| `isFullscreen`                     | Whether `<jam-stage>` is the active document fullscreen element.                                                  |
| `toggleFullscreen()`               | Toggle browser fullscreen on `<jam-stage>` (resolves `false` gracefully when disallowed).                         |
| `focusRefs(targets, options?)`     | Frame one or more elements / `#id` refs in the viewport (no-op while in `'manual'` unless forced).                |
| `overview(options?)`               | Frame all revealed world content cleanly inside the viewport and enter Overview mode.                             |
| `refollow(duration?)`              | Resume `'follow'` mode and re-frame the last target.                                                              |
| `checkFraming(targets, inset?)`    | Return `{ inView, clippedEdges, scale, projectedBounds }` against the live viewport minus HUD insets.             |
| `revealTargets(targets, options?)` | Reveal hidden/ghost elements or Lychee connection IDs and run their `enter` / draw-in animations.                 |
| `hideTargets(targets)`             | Return elements or connections to their unrevealed state (used when scrubbing backward).                          |

## Events

| Event              | Detail                                          | Fired when                                                     |
| ------------------ | ----------------------------------------------- | -------------------------------------------------------------- |
| `cameramodechange` | `{ mode }`                                      | Camera transitions between `'follow'` and `'manual'`.          |
| `stagebeat`        | `{ beatId, index, totalBeats, subtitle, refs }` | `JamllDirector` activates a beat during playback or scrubbing. |
| `stagesettled`     | `{ report }`                                    | `JamllDirector` finishes all queued beats and settles at EOF.  |

## Example

```javascript jaml-playground
export default {
    type: 'stage',
    camera: 'follow',
    reveal: 'manual',
    ghost: true,
    width: 960,
    height: 420,
    styles: ['css(width:100%;height:24rem)'],
    connections: [{ id: 'edge-1', from: '#ingest', to: '#index', path: 'orthogonal', endSymbol: 'arrow', enter: 'draw' }],
    components: [
        {
            type: 'card',
            id: 'ingest',
            cap: 'Ingest',
            styles: ['css(position:absolute;left:4rem;top:9rem;width:12rem)']
        },
        {
            type: 'card',
            id: 'index',
            cap: 'Index',
            styles: ['css(position:absolute;left:28rem;top:9rem;width:12rem)']
        }
    ]
};
```

For streaming choreography with synchronized narration, camera beats, and deterministic subtitle validation, see [JAMLL director cues](../Plugins/markdown.md#jamll-director-cues).
