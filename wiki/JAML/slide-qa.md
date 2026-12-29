# Slide QA gate

Verify every `StarfruitStage` (`layout: 'deck'`) presentation in real Chromium across Dark and Light modes before handoff.

## 1. Deterministic runtime check (`jam.agent.inspectDeck()`)

Run `jam.agent.inspectDeck({ target: stage })` after mounting and settling the deck:

```javascript
const report = jam.agent.inspectDeck({ target: document.querySelector('jam-stage') });
// Require report.ok === true and report.anomalies.length === 0
```

`inspectDeck()` checks every `.jam-stage-slide` and flags:

| Anomaly code              | Threshold                                             | Meaning                                                                                                                  |
| :------------------------ | :---------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `slide_overflow_y`        | `scrollHeight - clientHeight > 2px`                   | Slide frame overflows vertically; split content or raise density compression.                                            |
| `slide_overflow_x`        | `scrollWidth - clientWidth > 2px`                     | Slide frame overflows horizontally (e.g. wide table or unclipped stamp).                                                 |
| `body_overflow_y`         | `body.scrollHeight - body.clientHeight > 2px`         | Slide body collides with header or footer takeaway bar.                                                                  |
| `table_clipped_x`         | `scroller.scrollWidth - scroller.clientWidth > 4px`   | Table cells clip horizontally inside their column.                                                                       |
| `table_rows_clipped`      | `scroller.scrollHeight - scroller.clientHeight > 4px` | Table internally clips vertical rows (raise height or tighten row padding).                                              |
| `sibling_overlap`         | `ox > 4px && oy > 4px`                                | Two visible direct children in `.jam-stage-slide-body` overlap.                                                          |
| `zero_size_chart`         | `width <= 0 \|\| height <= 0`                         | Embedded ECharts canvas failed to size.                                                                                  |
| `low_title_contrast`      | `titleContrast < 4.5`                                 | Slide headline contrast against its surface falls below WCAG AA.                                                         |
| `split_column_misaligned` | `top > 6px \|\| bottom > 6px`                         | Left and right columns of a `split` / `split-reverse` slide have staggered edges.                                        |
| `pill_text_protrusion`    | `Range` text rect protrudes `> 1.5px` outside pill    | Pill/badge text (e.g. CJK tag in `zestList` / `zestBands` / `zestTile` / `zestTable`) clips or drops outside its border. |

`inspectDeck()` also reports an advisory `warnings` array:

-   `tile_monotony_warning`: `> 45%` of slides in a `6+`-slide deck use bordered `card` `zestTile` boxes.
-   `background_master_drift`: a `6+`-slide deck mixes `> 3` distinct slide background templates instead of consolidating into `title` / `divider` / `content` stage masters.
-   `font_too_small`: enforces a `0.84375rem` (`13.5px`) floor on micro-badges, pills, and footnotes across all deck slides (`scope: 'micro'`), plus a separate `1.1875rem` (`19px`) room-scale floor on primary body copy (`subtitle`, card titles/descriptions, list/band prose, table cells) whenever `density: 'keynote'` (`scope: 'keynote_body'`).

Each stage report also includes `tileMonotonyRatio` and `feel`, and each slide metric includes `minFontSizePx` and `minBodyFontSizePx`.

## 2. Interaction and director checks

1. **Director validation (narrated/directed decks):** confirm `stage.jamllDirector.getValidationReport()` reports `ok: true`, `unresolvedRefs: []`, and `maxReflowDeltaPx: 0`.
2. **Manual deck ergonomics:** verify initial focus lands on Slide 1 (`activeBeatIndex === 0`), `Space` / `ArrowRight` / `ArrowLeft` / stage click step `buildStep` reveals and slides cleanly, `N` opens the Presenter Console (with notes, Up Next, timer, and pop-out), `O` / `G` opens the Spatial Light Table showing all `N` slides (`revealedCount === slideCount`), and `P` / `Shift+F` toggles Fullscreen with hairline progress bar intact.
3. **Interactive controls:** exercise every on-slide `input-number`, `input-range`, `switch`, `zestTabs`, or button to verify derived `zestKpi` / `zestVerdict` updates live without firing stage shortcuts.
4. **Vector artwork:** when slides contain custom `graph` SVGs, run `jam.agent.inspectSvg({ root: slide })` and resolve all clipping, duplicate `#id`, or low-contrast anomalies.
5. **Steps contrast caveat:** `steps` light-mode marker numerals and status tints measure `~3.2:1–3.8:1` by design ([`steps`](../JAM-UI/steps.md#limits)); run `>= 4.5:1` WCAG AA assertions against slide titles, subtitles, and primary body text.

## 3. Rendered screenshot review

Capture and visually inspect rendered PNGs at desktop (`90rem × 56.25rem` Dark and `80rem × 53.75rem` Light) covering Cover, Comparison, Chart/KPI Split, Table, Divider, and Light Table Overview:

-   Confirm `split` / `split-reverse` columns share matching top and bottom edges and `zestTable` headers align cleanly over their body columns.
-   Confirm macro-whitespace frames the outside margins cleanly with no hollow stretched card bottoms and varied surfaces (`hairline`, `rail`, `accent`, `zestFigure`, `zestList`, `zestBands`, `zestQuote`).
-   Confirm card titles sit cleanly alongside badges with zero single-character orphan wraps, and inspect zoomed pill/badge crops in Light mode (especially CJK tags) for vertical centering.
-   Confirm `zestTile` lead descriptions appear directly beneath the header and above nested `zestKv` / form controls.
-   Confirm zero console or uncaught page errors in both Light and Dark modes.
