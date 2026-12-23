# Choose native capabilities

[中文](choosing-native-capabilities.zh.md)

For an ambiguous intent, choose the relevant topic below, compare its candidates and no-fit conditions, then retrieve exact contracts. Known capabilities go straight to their contracts. Load this guide when a choice remains open; a resolved design or known capability needs no second selection pass. Record the result as `need → owner → parts → gap`. This guide supplies selection context; the linked family guides and curated owners supply current contracts.

Read the relevant section below, then follow its owning guide. Use the [style index](Styles/index.md) and [plugin index](Plugins/index.md) to locate a known capability directly.

## Selection and hover

| Need                                       | Start with                                                                       | Read next                                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| One boolean on/off setting                 | Native `switch`, or `switch-checkbox` for a checkbox appearance                  | [Boolean value and subtypes](JAM-UI/switch.md)                                                                                 |
| Retained tab/panel workspace               | `jaml.tabs`                                                                      | [Tab removal and retained panes](JAML/tabs.md)                                                                                 |
| A visibly selected value                   | Native `radio`, `buttongroup-radio`, or the appropriate checkbox subtype         | [Option ownership](JAM-UI/options.md), [button groups](JAM-UI/button-group.md)                                                 |
| Spatial/canvas or multi-item DOM selection | `style interact.selectable` + `AbstractElement.selected` (`.jam-selected`)       | [Selection plugin & options](Plugins/selectable.md), [interact.selectable](Styles/interact.md#entry-interact-selectable)       |
| An alternative checked-state treatment     | `style check.frame`, `check.shade`, `check.underscore`, `check.pipe`             | [Check styles and examples](Styles/check.md)                                                                                   |
| Temporary highlight of the hovered item    | `style hover.frame`, `hover.shade`, `hover.crosshair`                            | [Hover styles and shared-locator caveats](Styles/hover.md)                                                                     |
| Temporary highlight of a native table row  | `style table.hoverhighlight` or `table.hovermarker`                              | [Row highlight](Styles/table-style.md#entry-table-hoverhighlight), [row marker](Styles/table-style.md#entry-table-hovermarker) |
| Brackets that stay around one host         | `style layer.crosshair`                                                          | [Host decoration](Styles/layers/crosshair.md)                                                                                  |
| Decorative pointer motion                  | `style layer.follower.spotlight`, `layer.follower.edge`, `layer.follower.shadow` | [Follower examples](Styles/layers/follower.md) and their activation prerequisites                                              |

Keep selection state with the native option owner. Plain `buttongroup-radio` owns the selected value and checked state, and already presents checked state visually. Use a `check.*` style when a different checked-state treatment is desired. Choose `buttongroup-radio` explicitly for selection, since plain `buttongroup` has no selection mode. For a complete tabs interaction, use [native tabs](JAML/tabs.md), which own keyboard navigation, tab/panel semantics and retained switching.

```javascript jaml-playground
export default {
    type: 'buttongroup-radio',
    cap: 'View',
    defaultValue: 'overview',
    data: [
        { name: 'Overview', value: 'overview' },
        { name: 'Details', value: 'details' }
    ]
};
```

For value-driven view selection without tab/panel lifetime ownership, use `buttongroup-radio`; `check.underscore` is an optional visual treatment. Use `jaml.tabs` when the destination panels themselves must remain retained. Prefer publishing the selected value and letting content consume it through [state bindings and visibility](JAML/state-and-data.md#selection-and-content). Direct event-driven control remains supported. For multiple selection, preserve the checkbox owner's feedback: the generated check contract describes a single locator, not one marker for every selected item.

Choose the selection owner by collection model:

-   Use `interact.selectable` + `selected` (`.jam-selected`, `selectedchange`, `selectionchange`) for 2D canvases, diagrams, timelines, and multi-select element regions (~100–300 visible DOM nodes) needing click/marquee selection, group drag, or group resize (`resize?: boolean | SelectionResizeOption`; `marquee: 'shift' | 'meta' | false` on pan-first canvases; customize rings with `--jam-selected-*`).
-   Use `buttongroup-ghostradio` / `buttongroup-radio` + `check.accent` for segmented single-select filter strips and view switches.
-   Use `tree-radio` or `table` for virtualized or large (1,000+ row) collections where selection belongs to the row data model.
-   Use `switch` / `switch-button` for independent binary toggles.

## Decorative activity and actual progress

For a moving highlight on running-status text, choose [`text.shimmer`](Styles/common/text.md#shimmer), with `shimmer:true` and a contrasting base such as `color:faint`. Application activity state owns enabling and removal, and measured progress belongs to the progress element. It sweeps in one direction and renders plain text under reduced motion. Use a content-sized text element: percentage band width and travel follow the element background box, so short text in a full-width row receives only a brief part of the sweep. Avoid applying it to a surface with its own background/animation or text inside a shadow root.

For an ornamental ring, arc, orbit, repeated object or particle effect, inspect `style layer.spinner.background`, `.frets`, `.comet`, `.orbit`, `.object` or `.particles`. [Spinner styles](Styles/layers/spinner.md) describe variant behavior, sizing, animation prerequisites and composition examples.

Decide whether the requirement is decoration, unknown-duration activity or measured progress before choosing the visual. Use the [progress element](JAM-UI/progress.md) when a progress value is part of the contract. For the status of each stage in a sequence, use [`steps`](JAM-UI/steps.md#progress). Let application state control whether busy decoration is present, provide meaningful status text, and manage pending interaction in the application. Standalone spinner rotation requires `spin`; composite roulette, radar and reddit presets rotate when it is omitted. `spin:false` stops their rotation, while independent animation effects keep their own controls.

## Move, resize, reorder or transfer data

| Operation                  | Capability                                                | Composition owner                                              |
| -------------------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| Reposition a host          | `style interact.movable`                                  | Host geometry, containment and persistence                     |
| Resize a host              | `style interact.resizable`                                | Size constraints and application state                         |
| Reorder peer children      | `style interact.sortable`                                 | Container items and a `change` handler that updates data order |
| Transfer browser drag data | `plugin interact.draggable` + `plugin interact.droppable` | Payload producer, acceptance policy and receiving handler      |

Read [interaction styles](Styles/interact.md) and [drag/drop plugins](Plugins/interact-plugins.md) for examples. Give each drag handle one gesture owner. Consult the interaction guide's forwarding caveat for movable/resizable. Native data transfer and free positioning are separate operations, and durable order needs the model update. Preserve an alternate accessible operation when the product requires one.

For drop filtering, read `interact.droppable` in the [drag/drop guide](Plugins/interact-plugins.md): its `accept` input is a browser event, while `dataHandler` receives decoded data. Keep payload validation and backend authorization/persistence with their owners. A known server-side requirement is a structural no-fit for a visual plugin and belongs to the backend.

## Fold regions or reveal a side panel

| Need                                                                | Native owner                                          | Contract to read                                                                                                                                  |
| ------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Several independently foldable/resizable grid regions               | Parent `layout.accordion` + child `interact.foldable` | [Explicit-template parent](Styles/common/layout.md#entry-layout-accordion), [region API and lifetime](Styles/interact.md#entry-interact-foldable) |
| One panel expands into its adjacent sibling                         | `interact.expandable`                                 | [Paired interaction and accordion adapter](Styles/interact.md#entry-interact-expandable)                                                          |
| One retained edge panel, docked or overlaid according to host width | `jaml.drawer`                                         | [Drawer modes, sizing and lifetime](JAML/drawer-and-previewer.md#retained-drawers)                                                                |

Choose the layout owner first. Accordion requires explicit parent grid templates and one managed track per region (including a valid subgrid path); it retains each expanded preference and exposes `element.foldable.fold()`, `unfold()` and `toggle()` for external controls. Use an ordinary `fr` remainder for content that should absorb released space. The foldable owns min/max, threshold and state. Inside accordion, expandable only adapts the neighboring foldable operation: its legacy `default`, `saveState` and `resizeThreshold` do not govern the track.

Keep a persistent interactive rail in a separate track or sibling outside the folded navigation host. A nonzero `foldSize` preserves a visible strip, but the entire folded host is still inert and hidden from accessibility; putting the reopen button inside it makes that button unusable. The [accordion example](Styles/common/layout.md#entry-layout-accordion) keeps both external buttons usable while navigation and inspector fold independently.

Drawer serves one host-relative retained panel and selects docked/overlay modes, and its ordinary overlay is non-blocking. Accordion owns several independent grid folds. Native grid gaps, minima and hard maxima remain authored layout constraints; neither choice implies storage persistence or a breakpoint policy beyond its declared contract.

## Container layout and child placement

| Decision                                                    | Inspect these styles                |
| ----------------------------------------------------------- | ----------------------------------- |
| Content-led page or bounded application shell               | `layout.page`, `layout.application` |
| Switchable flush/guttered split shell (outside application) | `layout.gutter`                     |
| Responsive cards, metrics, bento panels or form rows        | `layout.autoalign`                  |
| Explicit rows and columns                                   | `layout.grid`                       |
| Repeated tracks driven by count or sizing                   | `layout.autogrid`                   |
| Row/column flow and alignment                               | `layout.flex`                       |
| Starting grid lines and spans for a child                   | `layout.gridpos`, `layout.gridsize` |
| Existing button-group overflow fallback                     | `layout.navigator`                  |
| Local clipping/scroll policy                                | `layout.overflow`                   |

Read [layout contracts and examples](Styles/common/layout.md) before combining these layers. Put container geometry on the container and grid placement on its children. Prefer `layout.autoalign` for responsive metric, card, bento or form rows so children wrap by their natural width and stretch cleanly across each row. Use `layout.autogrid` for size-driven CSS grid tracks: pass `minWidth` (with `repeat:auto-fit` when fewer items should stretch across the row) for flexible `minmax()` tracks, because `width` locks fixed-width columns that do not grow to `1fr` and a numeric `repeat` fixes the column count. For explicit placement, pair a grid parent with gridpos/gridsize children.

Keep the shell's regions and scroll ownership with its [layout-owned roles](Theme/stylize.md#layout-owned-stylize-profiles). `jaml.application` already owns switchable flush/guttered shell framing via its `gutter` option (`'auto'` by default; `true` or `false` to lock); reach for standalone `layout.gutter` (`'on'` by default, or `'auto'` / `'off'`) when a flex or grid split container outside `jaml.application` should share the same theme-responsive shell spacing, and use `stylize: 'main-surface'` on an unframed `main` pane when it should render as a bordered card rather than a transparent wrapper around nested tiles (see [switchable shell gutter layout](JAML/component.md#switchable-shell-gutter-layout) and [switchable flush and guttered shells](Theme/stylesheets.md#switchable-flush-and-guttered-shells)). The navigator helper requires an existing button group and owns overflow; `buttongroup.tilted` is an appearance style. If the verified owners do not meet the required interaction, retain the gap and choose an appropriate [extension](JAML/component.md).

For whole-row table highlighting from a cell value, use the table’s `descStyles` plus a class on `rowHolder`, initialized by `ontdbuild` and updated by the cell’s `onvaluechange`. Read [the recipe and hook limits](JAM-UI/table.md#whole-row-styling-from-a-cell-value): equal-value assignments do not provide a generic row-state event, and editable cells need an explicit writeback owner.

## Inputs, actions and metric presentation

| Intent                     | Candidate                                                                            | Decision to preserve                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Invoke an action           | Native button; `style button.pill`, `button.round`, `button.blended`                 | Button styles supply presentation; the handler owns the action. Use the native button type for type-specific variants. |
| Clear or reset an input    | `style interact.clearable`, `interact.resettable`                                    | Requires the host's clear/reset contract; the style does not define draft state or defaults.                           |
| Fit multiline text         | `style input.autoRows`                                                               | Requires a textarea agent. Use the existing code-input integration for an editor.                                      |
| Display a metric hierarchy | `style value.major`, `value.main`, `value.sub`, `value.minor`; `cap.main`, `cap.sub` | Typography uses theme tokens; value formatting and updates stay with the native element/model.                         |
| Animate a number           | `style indicator.tweening`, `indicator.tweening.dial`                                | Read formatter, update and cleanup caveats before choosing for frequently changing values.                             |
| Display time               | `style indicator.clock`, `indicator.datetime`                                        | Supply the correct value/type and an update source; a clock display does not create a timer.                           |
| Show icons                 | `style icon.solid`, `icon.regular`, `icon.emoji`, `icon.arrow`, `icon.bar`           | Check slot shape, font assets and whether state/value changes actually drive the chosen variant.                       |

For Markdown draft editing with application-defined inline/atomic tokens and autocomplete, choose [`input-compose`](JAM-UI/input.md#markdown-editing-and-keyboard-commands). It stores plain source, provides Tab/list indentation and bold/italic commands, and keeps newline/submission configurable. Deploy matching editor assets; use `compose.markdown: false` for plain token composition. Choose the Markdown plugin for rendered documents instead of rich editing.

For a transparent text composer, pair native `input-textarea` with the updated [`input.ghost` style](JAM-UI/input.md#ghost-textarea-and-shared-composer-focus). Keep shared geometry/focus with the wrapper and textarea growth with the native input.

For recorded unified-diff text, choose native `input-code` with `lang: 'diff'` and `readOnly: true` after checking the paired development runtime/editor prerequisites. Keep external text in runtime model data and retain original bytes in the host; the editor normalizes line endings. See [read-only diff composition](JAM-UI/input.md#read-only-unified-diff). Binary/oversized results need a literal status message, while diff computation and patch authorization belong to the host.

For a real interactive terminal, use the separately loaded [optional terminal surface](Plugins/terminal-surface.md) around the existing xterm engine, with native JAML controls. A code input is not a terminal emulator. The application owns explicit connection/input permission, process retention, transport acknowledgements and close; mounting the screen does not connect a process.

Read [inputs](JAM-UI/input.md), [indicator styles](Styles/indicator-style.md), [icon styles](Styles/common/icon.md) and [interaction styles](Styles/interact.md) for the relevant composition. Keep an element's slots distinct from the wrappers that distribute them: a caption, caption slot and internal input agent are different styling targets. Read the selected guide's behavior and caveats before adopting a style, including legacy markers.

For sidebar rows, see [native bar icons, font assets and caption alignment](JAM-UI/button.md#sidebar-icons-and-left-aligned-captions).

## Popups, notifications and observers

For size observation versus layout publication, read [the resize contract](JAM-UI/JAM-UI.md#resize-observation-and-layout-notification). A custom layout owner publishes `resize` to affected consumers, alongside any `passiveresize` observation.

For element size tracking, start with [shared `passiveresize`](JAM-UI/JAM-UI.md#shared-passive-resize): JAML `on.passiveresize` or paired `jam.bindEvent`/`jam.unbindEvent` subscriptions provide deferred content-box notifications and native measurements in `event.detail` on the updated runtime. Choose a directly owned `ResizeObserver` only when native timing, a different observed box, or native batching is required. Read the linked runtime and cleanup prerequisites before replacing an existing observer.

| Need                                          | Capability                                                                                                                                                                        | Ownership boundary                                                                                                                                                              |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Delegated hover explanation                   | `plugin popup.tip`, `popup.floatingTip`                                                                                                                                           | Annotated target/content and popup lifetime; inspect target-matching behavior.                                                                                                  |
| Help beside a native caption                  | `plugin popup.helper`                                                                                                                                                             | Choose caption activation or a separate focusable help label.                                                                                                                   |
| Report an operation outcome                   | Plain [`nutmeg.*` / `jam.notify`](JAM-UI/notify.md#choose-the-notification-content)                                                                                               | Nutmeg owns presentation and dismissal; the application owns the outcome, text and stable ID. A text-only notice does not need a container/label body.                          |
| Confirm beside the action control             | [`jam.popup`](utils.md#jampopuptarget-content-option-type) with [Papaya](JAM-UI/popup.md)                                                                                         | Choose anchoring and activation/dismissal policy; retain required information outside transient feedback.                                                                       |
| Notification with a recovery action or metric | [`nutmeg.*` with `actions?: NotifyAction[]`](JAM-UI/notify.md#native-action-buttons-and-pauseonfocus) or [structured content](JAM-UI/notify.md#structured-or-interactive-content) | Native `actions` keep level icons/titles and pause auto-dismiss on focus (`pauseOnFocus`); reserve custom JAML content for richer layouts. Business deadlines remain app-owned. |
| Dropdown or context action menu               | [`jam.openMenu()`](utils.md#jamopenmenuanchor-items-options) + [`jaml.menu()`](JAML/component.md#declarative-action-menus-jamlmenu)                                               | WAI-ARIA `role="menu"`, keyboard navigation, shortcuts, submenus, viewport shrink, opt-in focus restoration, and automatic `Model` cleanup on retire.                           |
| Notification emphasis                         | `style notify.bigicon`                                                                                                                                                            | Presentation only; delivery, lifetime and dismissal belong to the notification owner.                                                                                           |
| React to direct-child changes                 | `plugin observe.child`                                                                                                                                                            | Observe mutations; do not duplicate component construction ownership.                                                                                                           |
| React to child visibility                     | `plugin observe.intersection`                                                                                                                                                     | Visibility callbacks; custom adding/removing hooks must manage observation themselves.                                                                                          |
| Business actions on a hovered item            | [`Plugins.shortcut({ selector, optionsGetter })`](Plugins/shortcut.md#entry-shortcut)                                                                                             | Application-owned actions and target selection; the plugin owns the hover popup. Provide a deliberate keyboard/touch path for required actions.                                 |
| Contextual web-search actions                 | `plugin shortcut.search`                                                                                                                                                          | Hover popup actions, not keyboard-shortcut registration; inspect its provider and query limitations.                                                                            |
| Focus-scoped widget keyboard shortcuts        | [`interact.keyScope`](Styles/interact.md#entry-interact-keyscope) + `bindKey`                                                                                                     | Scope container owns focus isolation and Shadow-DOM-safe editable-target skipping; buttons/switches own key activation instead of `window` listeners.                           |

For suggestions or options that grow and shrink while visible, choose [popup edge anchoring with `moreSteady`](JAM-UI/popup.md#dynamic-content-and-edge-anchoring) before adding timing-based positioning repairs. The current development flyout profile enables it by default; read the resize example and positioning requirements. Configure an existing component-owned flyout rather than creating a competing popup.

For Pin/Archive and similar commands, choose [hover shortcuts](Plugins/shortcut.md#entry-shortcut) when actions should appear on a hovered item, or [`jam.openMenu()`](utils.md#jamopenmenuanchor-items-options) + [`jaml.menu()`](JAML/component.md#declarative-action-menus-jamlmenu) (or [lightweight dropdown buttons](utils.md#contextual-action-buttons)) for an explicit trigger. Keep record eligibility and keyboard/touch access application-owned. Decide action placement per presentation; add a second action surface only for an intentional requirement.

See [popup composition](Plugins/popup.md), [observers](Plugins/observe.md), [notification content and lifetime](JAM-UI/notify.md#choose-the-notification-content), [notification styles](Styles/notify-style.md) and [shortcuts](Plugins/shortcut.md). Prefer a native popup's lifecycle over independently managed floating DOM. Use `popup.title` to replace existing native titles, or `popup.tip` for explicit tip content; read their target-matching and restoration contracts. Keep required help reachable through the product's keyboard/focus flow.

## Confirmations and editing dialogs

First choose the [interaction and presentation](JAML/purpose-and-composition.md#choose-interaction-and-presentation), then its owner. Routine local edits stay inline or beside their subject; modal interruption requires a task-specific reason. The [Rename example](JAML/purpose-and-composition.md#rename-beside-the-conversation) carries that decision through saving, failure and return focus.

| Purpose                                                          | Choose                                                                                                                                                            | What remains with the application                                                                                                                            |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Confirm beside the triggering control                            | [`jam.popupYesNo`](utils.md#jampopupyesnotarget-prompt-onyes-onno-option)                                                                                         | The action and any required focus/keyboard flow around the popup.                                                                                            |
| Ask a modal Yes/No question                                      | [`jam.modalYesNo`](utils.md#jammodalyesnocontainer-prompt-onyes-onno-styles-option)                                                                               | The action, presentation host and focus policy; the helper owns dismissal and settles the decision once.                                                     |
| Customize the confirmation definition                            | [`jaml.yesNoDialog`](utils.md#jamlyesnodialogprompt-onyes-onno-styles-options)                                                                                    | Mounting, dismissal and decision lifetime through a popup/modal owner.                                                                                       |
| Edit one value with Save/Cancel, retaining the dialog on failure | [`jaml.yesNoDialog`](utils.md#jamlyesnodialogprompt-onyes-onno-styles-options) with a native [`input`](JAM-UI/input.md) prompt and the selected popup/modal owner | Validation, pending/duplicate-submit gate, failure feedback, cancellation and closing after current-instance success. The builder does not mount or dismiss. |
| Compose a multi-step form or editor                              | Native field/editor owners within meaningful step/layout regions; a [`card`](JAM-UI/card.md) can own a title/surface                                              | Step state, editor keyboard behavior, progress and lifecycle. Check the confirmation builder before deciding its default decision contract is unsuitable.    |
| Close a card or another closable view                            | [`interact.closable`](Styles/interact.md#entry-interact-closable), with the card's native extra control placement                                                 | Default close removes the closable host; supply a callback for state changes or confirmation and retain unmount cleanup.                                     |
| Provide a movable/resizable card window                          | [`card.modal`](Styles/card-style.md)                                                                                                                              | The window's content and business actions; this style is not a Yes/No decision owner.                                                                        |

`jam.popupYesNo` requests dismissal before its decision callback; `jam.modalYesNo` starts modal dismissal before its callback. Neither waits for an asynchronous save. Use the editable definition when the host must stay open on validation or save failure. Compare [helper inputs and model/lifetime ownership](utils.md#dialog-and-popup-ownership), then specify [pending, retry, departure and backend concurrency](JAML/purpose-and-composition.md#own-asynchronous-operations); dismissal is not request cancellation. The definition alone supplies no modal behavior; reuse the consuming runtime's [modal focus/background owner](utils.md#modal-focus-and-background) and verify any older-bundle adapter requirement. See [operation ownership](JAML/purpose-and-composition.md#choose-the-whole-operation-before-its-parts) for the editable recipe and preservation requirements.

A card already owns its title and [extra action slot](JAM-UI/card.md#slots). See the [document composition example](JAML/purpose-and-composition.md#one-document-reuses-button-and-card-parts) for native parts, contextual actions and closable presentation together.

`stylize: 'modal'` identifies a semantic surface; mounting, centering, background blocking and decisions belong to the selected helper. Read the selected helper's host, positioning and lifecycle contract. Add structure for a distinct purpose, and use native slots for additions to the existing element.

## Lists, checklists and steps

| Content                                | Choose                                          | Contract to read                                    |
| -------------------------------------- | ----------------------------------------------- | --------------------------------------------------- |
| Items, flat or grouped                 | `list`                                          | [Lists](JAM-UI/list.md#lists)                       |
| Instructions to follow in sequence     | `steps` without statuses                        | [How-to steps](JAM-UI/steps.md#how-to-instructions) |
| Tasks with completion                  | `list-todo`; `updateViaValue` for saved results | [Checklists](JAM-UI/list.md#checklists)             |
| Process progress and the current stage | `steps` with statuses                           | [Progress](JAM-UI/steps.md#progress)                |
| Records compared across several fields | `table`                                         | [table](JAM-UI/table.md)                            |

These own their item roles, keyboard and checkboxes. Key records by `id`; the application owns step status and completion data.

## Scrolling, deferred rendering and tables

| Content model                                                    | Choose                                               | Why                                                                                                                             |
| ---------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Variable-height vertical component content                       | `style layout.lazyload`                              | Progressively builds content and retains visited component state.                                                               |
| Regular component grid with fixed row height                     | `style grid.virtualScroll`                           | Owns grid row allocation and visible/buffered cells.                                                                            |
| Native table/tree rows with fixed height                         | `style table.fixedrowheight`, `tree.fixednodeheight` | Uses the element's row provider and body viewport.                                                                              |
| Custom fixed-height row providers                                | `style interact.virtualScroll`                       | Requires explicit row providers, positioning and scroll extent; inspect its lifecycle limits.                                   |
| Follow growing content until the reader inspects earlier content | `Plugins.followScroll`                               | Owns following and reader-controlled pause/resume on one bounded viewport; [read setup and lifetime](Plugins/follow-scroll.md). |
| Publish scrolling progress or current section                    | `plugin event.scrollProgress`                        | Publishes through the messenger; it does not render a progress view.                                                            |
| Show progress in a native table                                  | `style table.showscrollprogress`                     | Composes a native progress bar with the body scroll owner.                                                                      |

For a short initial native table/tree list, use [Plugins.showMore](Plugins/show-more.md): reveal another batch of logical leaf rows per click, then offer Show less when fully revealed. Configure `limit` and `step`; groups that already fit need no control. It composes with native fixed-height virtualization and bypasses limits while filtering. This is loaded-item disclosure, not geometric `overflow.*` styling or data fetching.

Choose the content model before the visual treatment. Component child-rendering styles require a component-owned container and one rendering owner per container. Use a bounded viewport, verify the actual scroll target, and preserve identity/state across updates. Data fetching stays with the data owner. Use one virtualization strategy per container, and reserve fixed-height row math for fixed-height rows.

See [layout](Styles/common/layout.md), [grid](Styles/common/grid.md), [scrolling](Plugins/scroll.md), [table styles](Styles/table-style.md) and [tree styles](Styles/tree-style.md). Use [`variant: 'standard'`](JAM-UI/table.md#theme-style-variant) when the application wants the active theme to choose the table's presentation and recipe behaviors. For an application-owned treatment, compose native `table.stripy`, `table.gridline`, `table.bento`, `table.hoverhighlight` or `table.hovermarker` after choosing the row owner. Selection stays with the table. Header presets `table.thead.accent`, `.tint` and `.elevated` consume semantic colors; custom headers belong to `table.thead`. `table.showpageinfo` is a reserved no-op, so compose page status from actual pagination state.

## Runtime and shared data

A renderer may own a reactive `dataUrl` request. When a table and chart share one logical dataset, prefer a hidden `data` owner with `valueUrl` and `valueKey`; compatible consumers use `dataWatcher` or a bound projection. Keep the producer and consumers in the intended broker scope. See [runtime requests](JAML/state-and-data.md#private-runtime-data) and [shared data](JAML/state-and-data.md#shared-data-owner).

Independent fetchers remain supported. Request-promise sharing is conditional, and ordinary component URL requests bypass it by default. Read [request sharing](JAML/state-and-data.md#request-sharing-and-cache-limits) only when request duplication or refresh matters.

## Charts and data transformations

For chart sizing, check [the containing layout and automatic canvas sizing](JAM-UI/chart.md#sizing-and-resize). The current development runtime observes the plotting container automatically; `redrawOnResize` additionally rebuilds chart options, rather than enabling observation.

Start with the native [chart element and chart styles](Styles/chart-style.md), then inspect the [ECharts family](Styles/echarts.md) and exact `style echarts` paths. Separate three decisions:

[Automatic grid layout](Styles/echarts.md#echartsgrid) follows effective Cartesian series, including mixed charts. Supply any axes not already provided by the chart style; use explicit legend positioning for non-Cartesian charts. Check the first-grid/first-legend and resize limits before relying on automatic spacing.

1. **Data and chart type:** use the native chart type and its data contract. `echarts.bar`, `echarts.line`, `echarts.pie` and `echarts.Radar` are different series families, not interchangeable decorations. For specialized or non-standard plots, check [registered custom charts](JAM-UI/chart.md#registered-custom-charts) in `jaml.chartRegistry` (built-in: `chart-bubble` for packed proportional bubbles, `chart-duvalTriangle` for IEC 60599 DGA Duval Triangle 1) or [`chart-custom`](JAM-UI/chart.md#custom-series-prepare-and-renderitem) (`prepare`/`renderItem`) before falling back to hand-authored inline SVG.
2. **Option composition:** axis, legend, title, grid, tooltip, label and visual-map helpers write to particular option owners. Query the full path, including case, before sharing a helper across series.
3. **Transformations and specialized recipes:** presets such as `echarts.bar.stackBar`, `echarts.pie.doubleCircle` or map layers may rewrite data/series or require specific shapes. Inspect their exact prerequisites and caveats; an attractive example is not a general-purpose chart contract.

Provide a measurable host and the required chart integration. A nested text shadow, item shadow and chart-level function can share a short name while targeting different structures. Legacy helper wiring and option-key limits are documented; when a helper does not fit, use a supported option composition or a bounded extension. Verify the chosen composition with realistic empty, changing and out-of-range data, and both theme modes when relevant.

## Decoration and motion

Choose [layer](Styles/layers/layer.md) families by what they render: [backgrounds](Styles/layers/background.md), [borders](Styles/layers/border.md), [canvas](Styles/layers/canvas.md), [ribbons](Styles/layers/ribbon.md) (including `medal`, `stamp`, `corner`, and `dogear`, with an optional `onclick` hook), [watermarks](Styles/layers/watermark.md), [glare](Styles/layers/glare.md) or [scrollers](Styles/layers/scroller.md). For background KPI sparklines or backdrop charts, prefer placing a real `chart-*` child in `components` (`slot: 'layer'`) with [`usage: 'sparkline'` or `usage: 'backdropChart'`](JAML/component.md#jamlregisterusage--custom-usages) instead of deprecated [`layer.chart`](Styles/layers/chart.md). Query the exact `style layer.*` identity before combining them.

A layer style generally creates its own decorative child, so configure one layer's related properties through that layer's arguments/CSS. Background fills, full borders and width-only border presets need different setup, and `combo.masked` variants each state their own mask behavior. Inspect activation prerequisites for movement, pointer following and scrolling.

Use [animation styles](Styles/animation.md) for framework entry/exit behavior or supplied keyframes, and inspect their mount/unmount ownership. Entry, exit, pointer effects and value animations have different triggers. Preserve meaningful state/progress outside decorative layers, and verify the product's reduced-motion behavior separately.

## Theme, tokens and common styling targets

Use [theme roles](Theme/stylize.md) and [tokens](Theme/tokens.md) before local cosmetic overrides. The layout owns its shell regions, including `stylize: 'frame'` and the `jam-frame-style` class where supported; theme recipes own their appearance. Roles are declared with `stylize`.

For theme settings, follow [theme-panel composition and readiness](JAML/component.md#theme-panel-composition-and-readiness). For styling placement, use the [style ownership decision](Styles/styles.md#style-ownership-and-composition). For shared semantic meaning, inspect native foreground/background/border role presets and [color mapping](Styles/common/color.md). Use `color.stateMap` for discrete state accents and `color.valueMap` for a numeric scale only when those mappings fit the domain. A day/night switch style changes its appearance, and the application connects its value to the theme controller. Business palettes belong in the existing color registry.

For plain CSS, use [css()](Styles/common/css.md) with `styles`, `childStyles` or `descStyles` according to the target. Query a full generated style path: host, slotted content, slot wrapper and agent variables have different consumers, and a suffix such as `m` can denote spacing, type size, border width or shadow in different families. Use a registered style for a repeated complex presentation contract. Keep explicit geometry with the layout, and leave theme-owned shell structure in place for cosmetic changes.

## Application services and extensions

Use the built-in [breadcrumb CC](JAML/component.md#breadcrumb-navigation) for a navigation path: router mode reads existing route ownership; updated explicit-item mode displays literal application data and returns stable action keys, which suits a header without routes.

Use the [minimap CC](JAML/component.md#minimap-navigation) for a compact ordered overview with several viewport-visible items highlighted at once. The caller supplies identity, visibility, preview content and navigation; the rail owns magnification and its native floating tip.

Use `plugin i18n` to load the required dictionaries through the existing localization system; retain `@tr` expressions and locale configuration. Use `plugin router`/`subRouter` for navigation ownership, checking parent/child lifetime and state retention in [routing](Plugins/router-plugins.md). `plugin composable.composable` serves a configuration-driven dashboard with shared routing state.

When a native capability is insufficient, retain the exact missing contract and choose a [registered style/plugin, builder, component/CC, usage or suffix](JAML/component.md) that owns it. Follow the skill's upstream-candidate assessment for reusable additions. Validate the intended operation, its failure path and teardown.
