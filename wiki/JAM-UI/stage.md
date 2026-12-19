# stage

[中文](stage.zh.md)

**Type:** `"stage"` (`StarfruitStage`, `<jam-stage>`) and `"stage-slide"` spatial slide frames

`StarfruitStage` is a unified Focus View stage that hosts JAML cards, `stage-slide` frames, [`graph`](./graph.md) vector canvases, and [Lychee](../Plugins/line.md) connections inside a single `PearPanNZoom` (`panMode: 'transform'`) world. HUD overlays (the **Re-follow Camera** pill and presenter subtitle/scrubber bar in `slot="hud"`) stay outside world transforms and remain interactive even while authored world content streams in.

## Parameters

| Param         | Type                          | Default    | Description                                                                                                                                        |
| ------------- | ----------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `camera`      | `'follow' \| 'manual'`        | `'follow'` | Initial camera behavior: follow beats automatically or stay under manual user control.                                                             |
| `reveal`      | `'auto' \| 'manual'`          | `'auto'`   | `'auto'` reveals elements on mount; `'manual'` hides authored children until revealed (Blueprint → Reveal).                                        |
| `ghost`       | `boolean`                     | `false`    | When `reveal: 'manual'`, renders unrevealed elements at faint opacity (`0.12`) instead of invisible (`0`).                                         |
| `presenter`   | `boolean`                     | —          | Explicitly enables or disables the AI Presenter subtitle/scrubber HUD (auto-enabled when `@say` cues arrive).                                      |
| `spotlight`   | `boolean`                     | `true`     | Softly dims non-active revealed elements (`0.42` opacity) while a beat is active, restoring full opacity on Big Picture overview.                  |
| `pen`         | `boolean`                     | `true`     | Renders a transient glowing pen-tip spark tracking active `graph-*` and Lychee `'draw'` strokes (disabled under `prefers-reduced-motion: reduce`). |
| `connections` | `readonly LycheeConnection[]` | `[]`       | Declarative Lychee connections mounted inside `stageWorld` so edges transform with pan/zoom.                                                       |
| `width`       | `number \| string`            | `""`       | World canvas width (numbers convert to CSS pixel lengths; strings accept `rem`/`%`/CSS lengths).                                                   |
| `height`      | `number \| string`            | `""`       | World canvas height.                                                                                                                               |
| `viewBox`     | `string`                      | `""`       | Optional `"minX minY width height"` world dimension shorthand.                                                                                     |
| `minScale`    | `number`                      | `0.05`     | Minimum pan/zoom scale (allows wide worlds to fit narrow mobile viewports cleanly in overview).                                                    |
| `maxScale`    | `number`                      | `2.5`      | Maximum pan/zoom scale.                                                                                                                            |
| `fitMaxScale` | `number`                      | `1.65`     | Upper scale clamp used by automatic `focusRefs()` / `overview()` camera framing.                                                                   |

Do not attach a second `interact.panNZoom` style inside a `stage`: `StarfruitStage` owns the single pan/zoom camera for the entire world.

## Spatial slide frames (`stage-slide`)

Use `type: 'stage-slide'` inside a `stage` to place positioned presentation frames on the spatial canvas:

| Param           | Type               | Description                                             |
| --------------- | ------------------ | ------------------------------------------------------- |
| `x`, `y`        | `number \| string` | Canvas coordinates (`left`, `top`) inside `stageWorld`. |
| `w` / `width`   | `number \| string` | Slide width.                                            |
| `h` / `height`  | `number \| string` | Slide height.                                           |
| `badge`         | `string`           | Optional kicker badge displayed in the slide header.    |
| `title` / `cap` | `string`           | Optional slide headline displayed in the slide header.  |

Indented or `components` children mount inside `.jam-stage-slide-body` beneath the header. Each `stage-slide` mounts as a native container element (`AbstractElement`), so declarative `connections` can link slides directly by selector (`from: '#slide-1', to: '#slide-2'`).

HTML nodes and slides inside a directed `stage` support `enter: 'pop' | 'rise' | 'slide-left' | 'fade'` with optional `enterDelay` (milliseconds) for intra-beat staggering. While a beat is active, its targets receive `data-stage-active="true"` and `stageWorld` receives `data-stage-has-active="true"` (driving subtle spotlight highlighting and optional Spotlight Dim), both clearing automatically on Big Picture settle or disposal.

## Camera behavior, keyboard controls & manual yield

`StarfruitStage` delegates camera transitions to `FocusCameraDirector`:

-   **Yield on manual gesture:** Pointer drag, mouse wheel zoom, or touch drag/pinch immediately switches the camera to `'manual'`, cancels any active camera tween, and reveals the top-right **Re-follow Camera** pill. Subsequent automatic camera cues will not fight the user.
-   **Re-follow:** Clicking **Re-follow Camera** (or calling `stage.refollow()`) returns to `'follow'` and frames the latest target.
-   **Subtitle inset & karaoke highlight:** When the presenter subtitle bar is visible in `slot="hud"`, `focusRefs()` and `overview()` reserve bottom padding automatically so framed targets stay clear of the HUD. Subtitle words highlight progressively in sync with `JamllAudioClock.onBoundary(charIndex)` when live TTS is active, or along the deterministic Subtitle Clock otherwise.
-   **Scoped keyboard shortcuts:** When focus is on `<jam-stage>` (and outside editable controls such as `<input>`, `<textarea>`, `<select>`, or `contenteditable`), `Space` toggles play/pause/replay, `ArrowLeft` / `ArrowRight` step beats, `O` frames the Big Picture overview, and `F` re-follows the camera.
-   **Reduced motion:** Under `prefers-reduced-motion: reduce`, camera framing snaps cleanly (`duration: 0`) instead of animating and pen sparks are suppressed.

## Instance methods

| Member                             | Description                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `stageWorld`                       | The transformed light-DOM world container (`slot="world"`).                                           |
| `cameraMode`                       | Current `FocusCameraMode` (`'follow' \| 'manual'`).                                                   |
| `focusRefs(targets, options?)`     | Frame one or more elements / `#id` refs in the viewport (no-op while in `'manual'` unless forced).    |
| `overview(options?)`               | Frame all revealed world content cleanly inside the viewport.                                         |
| `refollow(duration?)`              | Resume `'follow'` mode and re-frame the last target.                                                  |
| `checkFraming(targets, inset?)`    | Return `{ inView, clippedEdges, scale, projectedBounds }` against the live viewport minus HUD insets. |
| `revealTargets(targets, options?)` | Reveal hidden/ghost elements or Lychee connection IDs and run their `enter` / draw-in animations.     |
| `hideTargets(targets)`             | Return elements or connections to their unrevealed state (used when scrubbing backward).              |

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
