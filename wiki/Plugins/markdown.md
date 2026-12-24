# MandarinMarkdown — Markdown-to-JAML Renderer

[中文](markdown.zh.md)

`MandarinMarkdown` (exposed globally as `jamd`) is a markdown parser and JAML document renderer. It converts markdown text into `ModelOption` structures that can be rendered using `Model.render()`. It supports headers, paragraphs, lists, tables, code blocks (with syntax highlighting), playgrounds (editable + preview), blockquotes, math (KaTeX), Mermaid diagrams, native `mindnode` mind maps, footnotes, checkboxes, inline formatting, and table-of-contents generation.

The generated document root uses the runtime renderer profile `stylize: 'markdown'`, which applies `.jam-markdown-style`. Callers do not need a `Styles.stylize.markdown` entry.

Complete documents and streamed fragments share one parser. It supports indented and fenced code, nested lists and quotes, reference links, and explicit syntax profiles. Compatibility tests include all CommonMark 0.31.2 examples and the pinned GFM extension examples.

## Global API: `jamd`

```typescript signature
jamd(container: string | HTMLElement, markdown: string, option?: Partial<MarkdownOption>): Model
jamd(container: string | HTMLElement, components: ComponentOption, option?: Partial<MarkdownOption>): Model
```

The global `jamd` function is an alias for `MandarinMarkdown.render()`.

## MarkdownOption

| Option                 | Type                                           | Default      | Description                                                                                                                                       |
| ---------------------- | ---------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `margin`               | `string`                                       | `undefined`  | Document margin. When `buildToc` is false, defaults to `'12.5%'`. When true, defaults to `'4.4rem'`.                                              |
| `lineBefore`           | `string`                                       | `'0.5em'`    | Margin-top for each block element.                                                                                                                |
| `lineAfter`            | `string`                                       | `'0.5em'`    | Margin-bottom for each block element.                                                                                                             |
| `lineHeight`           | `number`                                       | `1.6`        | Line height for paragraph text (in `em`).                                                                                                         |
| `firstLine`            | `string`                                       | `''`         | Text indent for the first line of paragraphs.                                                                                                     |
| `buildToc`             | `boolean`                                      | `false`      | Enable table of contents, title bar, scroll progress bar, and "back to top" button.                                                               |
| `style`                | `Dictionary`                                   | `{}`         | Additional CSS styles applied to the root container.                                                                                              |
| `styles`               | `StyleOption[]`                                | `[]`         | Additional `StyleOption` entries.                                                                                                                 |
| `dialect`              | `'commonmark' \| 'gfm' \| 'mandarin'`          | `'mandarin'` | Select CommonMark, GFM extensions, or GFM plus Mandarin extensions.                                                                               |
| `contentPolicy`        | `'trusted' \| 'safe'`                          | `'trusted'`  | Restrict content originating in Markdown; see the policy contract below.                                                                          |
| `resolveImage`         | `(destination: string) => string \| undefined` | `undefined`  | Synchronously map parsed image destinations; see [host image resolution](#host-image-destination-resolution).                                     |
| `resolveReference`     | `(request) => target \| undefined`             | `undefined`  | Synchronous host reference lookup for trusted Markdown; requires `onReferenceActivate`. See [references](#host-reference-activation).             |
| `onReferenceActivate`  | `(reference, request) => void`                 | `undefined`  | Host-owned reference action.                                                                                                                      |
| `annotations`          | `MarkdownAnnotation[]`                         | `undefined`  | Exact source-range decorations in static safe Markdown; pass `[]` initially to enable later updates. See [annotations](#static-safe-annotations). |
| `onAnnotationActivate` | `(annotation) => void`                         | `undefined`  | Host action for an annotation explicitly marked `actionable: true`.                                                                               |
| `playground`           | `MarkdownPlayground`                           | `undefined`  | Application-owned executor and context for eligible playground fences.                                                                            |
| `eagerEditor`          | `boolean`                                      | `false`      | Request code editors immediately, including offscreen code.                                                                                       |
| `printMode`            | `boolean`                                      | `false`      | Enable eager code-editor and table rendering (`deferRender: false`) for print-oriented documents.                                                 |

## Host image destination resolution

Configure `resolveImage` on the host's `MarkdownOption` passed to `MandarinMarkdown.render()`, `MandarinMarkdown.stream()`, `MandarinMarkdown.parse()` or `jaml.md()`. Authored replies continue to use ordinary Markdown image syntax. The callback receives the parsed/decoded image destination synchronously, before the renderer's existing URL encoding and HTML attribute escaping. Return a replacement destination, or `undefined` to preserve the original; do not return a Promise.

Rendering can call the resolver repeatedly. Supply a deterministic mapping using resources already available to the host; keep resource acquisition and cleanup with the host rather than performing them per callback. The callback does not rewrite the Markdown source or its reference definitions.

The mapping applies to parsed images in static and streamed Markdown, including nested content and reference images. Native image preview uses the rendered image source. `contentPolicy: 'safe'` never invokes the resolver and continues to show literal alt text without fetching images. Ordinary link destinations, raw HTML and authored JAML widgets are unchanged.

## Host reference activation

For trusted Markdown, supply both `resolveReference(request)` and `onReferenceActivate(reference, request)`. The resolver receives `{ kind: 'link' | 'code', value: string }`: a parsed link destination or inline-code text outside a link. Return `{ id: string, label?: string, title?: string }` synchronously, or `undefined` to retain ordinary rendering. Invalid results and resolver exceptions also retain ordinary links/inert code. Raw HTML and image destinations do not participate; safe Markdown does not invoke these hooks.

The optional label replaces content as literal text; otherwise the existing formatting remains. The optional title is literal and the ID is opaque host data. Recognized references invoke the host callback on unmodified primary click, Enter or Space. The host owns authorization, navigation, resource identity and the meaning of each ID; the renderer performs no filesystem or skill discovery.

Static documents activate references as their content materializes. Streams defer reference activation until finalization: await `finish()`. Deferred content settles when materialized, and repeated finishing preserves existing widgets. The document releases activation listeners on disposal. Use a fresh callback closure/document when the source or session identity changes.

## Static safe annotations

Use host-authored annotations to decorate known source ranges in **static** `contentPolicy: 'safe'` Markdown rendered through `render`, `parse` or `jaml.md`. Trusted documents and streams ignore annotations. Each descriptor has this shape:

```typescript signature
type MarkdownAnnotation = {
    from: number;
    to: number;
    raw: string;
    id: string;
    label: string;
    icon?: string;
    actionable?: boolean;
};
```

`[from, to)` uses UTF-16 offsets into the original Markdown, with `raw === source.slice(from, to)`. A range must fit one eligible parsed text node. Headings, code, links/images, raw HTML tokens/blocks and fences are excluded; ordinary text between escaped inline HTML tags can remain eligible. Invalid, stale, overlapping or inexact ranges remain ordinary Markdown. Whole decoded/escaped atoms can be selected; partial atoms, surrogate halves and ranges crossing formatting boundaries cannot.

Labels, raw-text hover titles and icon class tokens are literal host presentation data. Activation requires both `actionable: true` and `onAnnotationActivate`; ordinary click, Enter and Space invoke that callback. The host retains business permissions and resource/session identity.

Pass `annotations: []` on initial rendering if updates will be needed. Call `MandarinMarkdown.updateAnnotations(model.element, nextDescriptors)` with the exact rendered document root, rather than its mounting host or a descendant. It returns `false` without an eligible mounted static owner. An update keeps the source and model, matching annotation identity by range and ID; unchanged label/icon retains the native label and eligible focus. Clearing a descriptor or making it inert removes activation. Changed source/session identity needs a new document owner. Destruction releases labels and listeners.

## Embedded documents in a parent scroll viewport

Use this composition when a transcript or feed owns vertical scrolling for all its Markdown fragments. The parent owns following, pause/resume and saved-position policy; each fragment grows naturally. Remove fixed/max-height caps and inner follow controllers from the fragment's wrappers. Keep document navigation disabled. Standalone documents that need their own viewport should retain the default layout.

There is currently no dedicated Markdown option for parent-owned scrolling. `style` targets the outer renderer container, so setting only its overflow does not change the inner document. The public `styles` extension can apply [scoped CSS](../Styles/common/css.md) to both. Register a reusable application style once, before rendering:

```javascript
Styles.registerPlugin('app.markdown-flow', {
    desc: 'Markdown flowing in its parent viewport',
    plugins: [
        Styles.css({ height: 'auto', overflow: 'visible' }),
        Styles.css({
            selector: '& > .jam-md-doc',
            height: 'auto',
            overflow: 'visible',
            scrollBehavior: 'auto'
        })
    ]
});

const markdownOptions = {
    contentPolicy: 'safe',
    buildToc: false,
    buildEof: false,
    keepScrollPosition: false,
    styles: ['app.markdown-flow']
};
```

Pass these options to either `MandarinMarkdown.render(target, source, markdownOptions)` or `MandarinMarkdown.stream(target, markdownOptions)`. The target must already be mounted in the application's parent viewport. Merge the style into existing option styles. Retain one stream per live fragment; finish it at completion and destroy it on teardown as described below. The application still owns the parent viewport's controller and its cleanup; this style creates no follow controller.

This is a generic style composition, **not a semantic Markdown scroll option**: `.jam-md-doc` is an internal renderer selector. Keep the override centralized and verify it when upgrading the runtime. Change only the outer container and its direct document child; do not set overflow on all descendants. Code, tables and editors retain their own horizontal scrolling. Setting only `overflowY: 'visible'` while leaving `overflowX: 'hidden'` is insufficient: that combination computes the vertical overflow to `auto`. The recipe sets both axes to `visible` on the document; it does not remove nested controls' own size or scroll policies.

Verify parent scroll growth during streaming, upward wheel over reasoning and answer content, paused reading during further growth, and document identity at completion. Also check wide code and tables in the target layout. An `overflowY: auto` computed value with equal client and scroll heights alone does not prove a wheel trap; inspect actual overflow and the input target when diagnosing intermittent behavior.

## Static Methods

| Method                                                          | Description                                                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `MandarinMarkdown.render(container, markdown, option?)`         | Parse markdown and render into the container.                                                                                        |
| `MandarinMarkdown.render(container, components, option?)`       | Render pre-built components into the container.                                                                                      |
| `MandarinMarkdown.parse(markdown, option?)`                     | Parse markdown into a `ModelOption` without rendering.                                                                               |
| `MandarinMarkdown.stream(container, option?)`                   | Mount a document and return a `MarkdownStream` session.                                                                              |
| `MandarinMarkdown.updateAnnotations(documentRoot, annotations)` | Replace descriptors on an eligible static safe document; returns `boolean`. See [static safe annotations](#static-safe-annotations). |
| `MandarinMarkdown.prepareForPrint(container)`                   | Publish queued fragments and await scoped code editors, deferred tables, and enhancements; returns `Promise<void>`.                  |

## Streaming

```ts
const reply = jam.MandarinMarkdown.stream('#answer', { buildToc: false });

for await (const fragment of decodedFragments) {
    reply.append(fragment);
}
await reply.finish();
```

Pass decoded strings. `append()` schedules a `requestAnimationFrame` render batch unless `{ immediate: true }` is passed; call `flush()` when the application needs to wait for the current content. Formatting remains provisional while syntax is incomplete. Later reference definitions can update earlier links. Completed blocks and unaffected inline elements retain their DOM; code inputs retain their editors and tables update existing rows.

| Member                                                      | Contract                                                                                                                                                                                                             |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `append(fragment, options?: { immediate?: boolean }): this` | Queue source and return the session. Batches via `requestAnimationFrame` by default, or publishes synchronously when `options.immediate` is `true`. Rejects non-strings and appends after completion or destruction. |
| `flush(): Promise<void>`                                    | Publish accepted fragments and await current rendering/enhancement work. Does not finish the document. Current rendering failures reject.                                                                            |
| `finish(): Promise<Model>`                                  | Seal the source immediately, resolve final syntax, and await rendering. Repeated calls return the same completion promise.                                                                                           |
| `completeMessage(): Promise<boolean>`                       | Finalize and enable valid JAMLL blocks after explicit host-confirmed whole-message success. Do not call for interruption.                                                                                            |
| `destroy(): void`                                           | Cancel publication and destroy the owned model. Releases waiting flushes; an unfinished completion promise rejects. Destroying `model` also stops the session.                                                       |
| `source: string`                                            | Exact accepted source, including queued fragments; remains readable after destruction.                                                                                                                               |
| `finished: boolean`                                         | Whether the session has been sealed and has not been destroyed. Rendering can still be pending; await `finish()` for readiness.                                                                                      |
| `model: Model`                                              | The session's mounted model.                                                                                                                                                                                         |

Use `finish()` to retain an interrupted answer as a complete document; use `destroy()` when removing it. Final syntax is independent of fragment boundaries. Plain static rendering through `jamd()` continues to use the one-shot rendering path.

The public `jam.MarkdownParser` is DOM-free: `new jam.MarkdownParser({ dialect })` exposes `append()`, `finish()`, and `document`; `jam.MarkdownParser.parse(source, option?)` parses a complete document. Results contain block/inline nodes and exact source. Treat returned nodes and reference maps as read-only. `parsedCharacters` and `parsedInlineCharacters` measure block and inline scanner input, not total processing work.

## JAMLL: progressive native elements

Use `text jamll-content` for content between paragraphs, `text jamll-artifact` for a panel, and `text jamll-playground` for editable records and a result pane. The first token identifies the source syntax. The second chooses the presentation. See the [exact fence pairs](#playground-presentation) and the [reply workflow](../JAML/conversational-ui.md#progressive-replies-with-jamll).

### Record grammar and composition

-   Each element record evaluates synchronously as one JavaScript expression yielding an element object. Single quotes, inline handlers and documented builder calls returning one element object are supported, including a builder call as the first record. Records are executable JAML, not JSONL or a static-only subset.
-   Emit an object per record, without `export default`, imports, bare `const`/`let`/`function` declarations, trailing record commas or semicolons. Prefer one complete expression per physical line for lowest streaming latency; balanced indented multi-line `{ ... }`, `[...]`, or `(...)` expressions (including `@set` and `@vars`) are also supported when every continuation line is indented strictly deeper than the opener (or matches the opener's indent on the closing delimiter line) and never starts at column one with `@`. An array, primitive, `null`, line-only comment or bare unclosed single/double-quoted string is not a valid element record. Indented `| ` JSON data rows always stay single-line. Visual editor wrapping does not add a record boundary.
-   Start the first nonblank record at column one. Indent with spaces: greater indentation makes a child of the preceding record, equal indentation makes a sibling, and a dedent returns to an existing ancestor level. No fixed indentation step is required. Tabs are rejected; blank lines and CRLF are accepted.
-   Element records evaluate independently, so share reactive UI state via `vars` on a parent before its dependent children, or via a top-of-fence column-one `@vars { ... }` before the first element (which initializes reactive state on the block's implicit root model so sibling micro-widget elements need no wrapper container), rather than bare JavaScript declarations. When multiple records or handlers in the same JAMLL block need shared synchronous constants or helper functions, declare them at column one with `@declare const <name> = <expr>`, `@declare let <name> = <expr>`, or `@declare [async] function <name>(...) { ... }` (single-line or balanced multiline). `@declare` evaluates synchronously (Promise values are rejected for `const`/`let`, and `function` declarations must evaluate to a function), rejects reserved/global identifiers (`agui`, `__jamll_scope`, `window`, `document`, `globalThis`, JS keywords), and exposes its bindings in the block's isolated lexical scope where `text jamll-patch` can hot-patch declarations and trigger reactive re-evaluation. Indentation spells the tree directly on regular UI element lines; as a focused exception for vector storytelling, `@declare` SVG motif factory functions may return `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }` (a Cast Sheet declared before Scene 1) so recurring characters, props, or icons stamp consistent multi-primitive `<g jam-motif>` groups across scenes and auto-stagger stroke-by-stroke. In an editable playground, a parent with both inline and indented children uses a static `components` array.
-   Multiple top-level records are supported. Each fence owns an independent model and releases it on destruction. Native elements still own data acquisition and cleanup; a record format supplies neither durable persistence nor cross-fence state.

The builder call is the first record here. Its returned wrapper owns the counter shared by both children; the indented records become its native children:

````text
```text jamll-content
jaml.wrapper({ cap: 'Counter', vars: { count: 7 } })
    { type: 'indicator-number', cap: 'Count', value: '{{count}}' }
    { type: 'button', cap: 'Increment', onclick() { this.model.vars.count++; } }
```
````

The builder must return one element object synchronously, not a function, array or Promise. A marked fence already selects the JAMLL renderer; this contract does not imply that an unlabelled playground source detector recognizes a builder call. Bare declarations on earlier lines remain disallowed; share reactive UI state through model `vars` (or top-of-fence `@vars`), and use column-1 `@declare` when records share synchronous helpers or constants.

For content and artifacts, complete lines mount progressively through native component insertion, retaining earlier elements and state. Already consumed source cannot be rewritten; repeated IDs do not update earlier records. This append-only source rule does not prevent ordinary model writes or reactive updates. Normal JAML capabilities remain available; initialize an owning model's shared state before its consuming children arrive. Data acquisition may stay on its native element. By default, a malformed record stops that block and retains its valid prefix; when an executor opts into `resilient: true` and at least one valid element is mounted, later line failures skip only the failed record's deeper-indented subtree, keep earlier and sibling elements visible under `jam-jamll-degraded`, invoke `onPartialError`, and keep `valid` false so host submission stays fail-closed. An unfinished line waits for more source, and a closing fence flushes a final record without a newline.

### JAMLL data lines

On a host with data-line support, use data lines by default for flat collections owned by the native elements below. Declare the element with its usual configuration (using a native `type`, a registered L2 CC such as `zestTrend`, `zestTable`, `zestChoices-checkbox`, `zestTabs`, `zestTodo`, `zestChips`, or `zestSparkline`, or a registered type-bearing `usage` preset such as `sparkline`) and omit `data`, `dataUrl`, and `dataWatcher` for that collection. Under the element, indent one `| ` followed by a strict JSON array or object per physical line. The immediately enclosing element owns the row. A row is a leaf record in the JAMLL tree (it cannot own indented child lines), and its values can be any strict JSON value (strings, finite numbers, booleans, `null`, arrays, or plain objects). Non-finite numbers and reserved prototype keys (`__proto__`, `constructor`, `prototype`) are rejected at any nesting depth.

| Native element                                                                                  | Row shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options`, `radio`, `checkbox`, `buttongroup`, `select`, `tags`                                 | `[name, value]` or `{"name":"Email","value":"email","checked":true,"disable":false,"color":"blue"}`. Selectable choices take their initial checked state from enabled rows with `"checked": true`. Plain option keys (`color`, `icon`, `tip`, `title`, `group`, `hide`, `class`, `styles`, etc.) pass through.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `table`                                                                                         | Tuple in the order of the declared `dataDef` columns. Cells may be scalars or literal cell objects (`value` plus safe presentation keys `color`, `icon`, `tip`, `title`, `unit`, `class`, `style`), including in key columns when `value` is a scalar key; keep `styles` and executable `formatter`/`modifier`/`accessor` hooks on authored `dataDef` columns.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `tree`, `list`, `list-todo`, `steps`                                                            | `{"id":"review","name":"Review"}` records. Built-in option fields are `value` on trees, `finish` on lists, and `status` on steps; additional plain-data keys (and nested `children` on trees/lists) pass through.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `chart`                                                                                         | First row of distinct dimension names, followed by a scalar category and numeric or null series cells on each row.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `map`                                                                                           | `[name, value]` or `{"name":"West","value":4}` with a numeric value and a region matching the map resource; additional plain-data keys (such as `itemStyle` or tooltip fields) pass through.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `calendar`                                                                                      | `[date, name]` or `{"date":"2026-11-19","name":"Ship","color":"green"}` using a valid `YYYY-MM-DD` date. Label presentation keys (`color`, `icon`, `tip`, `title`, `class`, `style`, `styles`) pass through to the rendered calendar mark.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `graph`, `stage-scene`, `graph-g`/`defs`/`clipPath`/`mask`/`symbol`/`pattern`/`marker`/`filter` | Strict-JSON positional tuples compiling into native `graph-*` SVG children: `["rect"\|"circle"\|"ellipse"\|"line"\|"path"\|"polygon"\|"polyline"\|"text"\|"use"\|"arrow", ..., paintOrOpts?]`, batch `dots`/`lines`, macros `diamond`/`diamonds`/`star`/`stars`/`scatter` (seeded Mulberry32, max 200)/`mirror`/`mirrorY` (or inline `mirrorX`/`mirrorY`), 1-line `clip`, compact `linearGradient`/`radialGradient` (with flat `"0%:color 100%:color"` stops)/`blur`, or allowlisted `["<tag>", paintOrOpts?]`. Supports compact `"fill[@op]\|stroke[@op]\|sw"` paint strings, short `opts` keys (`f`/`s`/`sw`/`p`/etc.), `ref`/`id`/`enter: "draw"`/`tone`, `@say`/`@cam` interleaving, `@data <ref> append\|replace`, and direct `\| [...]` tuples under `@replace` / `@insert` targeting graph containers. See [`graph` data lines](../JAM-UI/graph.md#compact-jamll-graph-data-lines). |
| `showcase`                                                                                      | Strict-JSON procedural 3D tuples (`kind: 'showcase'`) streamed directly into `<jam-showcase>` (omit `sceneRows`): `mat`, `group`, `box`, `cylinder`, `cone`, `sphere`, `ring`, `torus` (XY plane by default; pass `"rot": [90, 0, 0]` to lie horizontally), `capsule`, `extrude`, `lathe`, `tube`, `shot`, `callout`, `set`, and `remove`, plus `repeat`/`spacing`/`rotStep`/`mirror` macros and `@data <ref> append\|replace`. Enforces strict budgets (max 64 materials, 256 parts, 128 repeats/points, 96 segments). See [`showcase` procedural 3D](../JAM-UI/showcase.md#streamed-procedural-3d-jamll-data-lines).                                                                                                                                                                                                                                                                     |

````text
```text jamll-content
{ type: 'tags', showCount: false, styles: ['tags.chip', 'tags.wrapped'] }
    | {"name":"fast","value":"fast","color":"blue"}
    | {"name":"cite","value":"cite","color":"green"}
    | {"name":"trust","value":"trust","color":"yellow"}
```
````

#### Denied and unsupported data-line keys

To keep data lines strictly literal and prevent rows from injecting event handlers or clobbering internal element state, the following keys are **not** supported on data-line objects (including nested objects inside rows):

-   **All object rows and nested objects**: event keys matching `/^on/i` (such as `onclick`), `attrs`, `components`, `plugins`, `_`-prefixed keys, and `Object.prototype` keys.
-   **Choice elements** (`options`, `radio`, `checkbox`, `buttongroup`, `select`, `tags`): internal option/group fields and methods (`key`, `dom`, `input`, `optionGroup`, `rootGroup`, `inputName`, `autoGen`, `valueType`, `depth`, `checkType`, `indeterminate`, `target`, `autoExpand`, `click2Expand`, `children`, `bindChecked`, `bindIndeterminate`, `reset`, and internal group methods).
-   **Steps** (`steps`): `children` (steps accept a flat sequence).
-   **Table cell objects** (`table`): any key outside `value`, `color`, `icon`, `tip`, `title`, `unit`, `class`, and `style` (including `styles`, executable formatting setters such as `formatter`, `modifier`, and `accessor`, or incompatible presentation types).
-   **Calendar** (`calendar`): any key other than `date`, `name`, `color`, `icon`, `tip`, `title`, `class`, `style`, and `styles` (or values with an incompatible presentation type).
-   **Graph** (`graph`, `stage-scene`, SVG containers): `graph` tuple rows reject disallowed keys (`on*`, prototype/lifecycle keys, unknown namespaces), disallowed SVG tags, unsafe `href`/external `url(...)` values, wrong tuple arity, and non-finite or negative dimensions with a `JamllDataError` instead of stripping.
-   **Showcase** (`showcase`): `showcase` tuple rows strictly reject unknown opcodes, disallowed/unknown option keys (including `on*` and `url(...)` in colors), invalid dimensions/bounds, and budget overflows (> 64 materials, > 256 parts, > 128 repeats/points, > 96 segments) with a `JamllDataError` instead of stripping; elements using `| ` rows must omit `sceneRows`.

When a row includes a denied or unsupported key, the runtime **strips that key, logs a warning with the JAMLL line number, and continues rendering** rather than throwing a runtime error or halting the block. Structural and required-contract errors — malformed JSON, non-finite numbers, prototype keys, missing required fields (`name`, `value`, `id`, `date`), duplicate keys, wrong tuple length, or invalid built-in field types (`checked`, `disable`, `finish`, `status`, numeric `map`/`chart` values) — still stop the block (or degrade only that record/subtree when `resilient: true`).

Content and artifact owners mount empty and receive their rows as complete lines arrive. A chart header alone leaves the plot empty. The host enables host-bound actions after whole-message success. Editable previews and saved replay use the same rows. Data lines are literal JSON and bypass the host's JavaScript evaluator. Use the element's ordinary data contract for handlers, an existing data source, or hosts that support only element records.

### JAMLL director cues

Inside a `text jamll-content`, `text jamll-artifact`, or `text jamll-patch` block containing a [`stage`](../JAM-UI/stage.md) (`StarfruitStage`), four director cues orchestrate streaming camera framing, element/edge reveals, and synchronized narration without mutating patch counts or element indentation levels:

| Cue                                                                    | Purpose                                                                                             |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `@say "Narration text..."`                                             | Opens a presenter beat with subtitle text (spoken via `audioClock` when present; auto-enables HUD). |
| `@beat [id] [ms=<n>] [focus=<ref1,ref2>]`                              | Opens a silent or timed choreography beat (works identically with AI Presenter OFF).                |
| `@cam follow` / `@cam overview` / `@cam focus <ref1,ref2> [scale=<n>]` | Moves the stage camera when not yielded to manual user control.                                     |
| `@reveal <ref1,ref2,...>`                                              | Reveals hidden/ghost elements or declarative Lychee edge IDs and runs their draw/entry animations.  |

Cues are owned by the target `<jam-stage>`'s `JamllDirector` Beat Queue (which survives `complete()` and `resultMount` / external panel transfers). While a `<jam-stage>` streams without `liveInteract: true`, `JamllBlock` sets DOM `inert` on direct `HTMLElement` children of `stageWorld` (excluding `<jam-graph>`) and any authored `slot="hud"` children—leaving `stageWorld` pan/zoom, the native `JamllDirector` subtitle/scrubber HUD, and the Shadow DOM **Re-follow Camera** pill interactive during playback—and suppresses generic `jam-jamll-entry` / `ChildFlip` wrappers on Stage children so camera math sees zero layout drift.

-   **Simple drawings without beats:** When a vector drawing needs no beats, subtitles, or camera choreography, emit a standalone [`graph`](../JAM-UI/graph.md#choosing-standalone-graph-vs-stage) (`{ type: 'graph', viewBox: '0 0 W H' }`) directly in `text jamll-content` or `text jamll-artifact` (auto-sized via `--jam-graph-aspect`, zero HUD). When interactive pan/zoom is desired without controls or subtitles, use a beat-less `stage` with `hud: false` (`subtitleInset === 0`; `presenter: false` hides subtitles only while keeping playback controls if beats exist).
-   **Subtitle as Validation Contract & CJK karaoke:** When no external `audioClock` is supplied (or TTS is muted/unavailable), `JamllDirector` falls back to a deterministic CJK-weighted Subtitle Validation Clock (`Math.max(1200, Math.min(cjkCount > 0 ? 8000 : 6000, Math.round(cjkCount * 185 + otherCount * 48)))`, i.e. `185 ms/char` for CJK ideographs/kana/hangul and `48 ms/char` for non-CJK characters with a `1200 ms` floor and `8000 ms` CJK / `6000 ms` non-CJK cap, scaled by `stageSpeed` / `director.speed`). Karaoke word spans use native `Intl.Segmenter('zh', { granularity: 'word' })` (with a punctuation-merging fallback) for CJK text, and an `onBoundary` watchdog degrades stuck word-0 highlights cleanly to `spoken` when a TTS voice emits no boundary events. `director.getValidationReport()` returns `{ ok, totalBeats, completedBeats, cameraMode, presenter, settled, maxReflowDeltaPx, unresolvedRefs, beats }` with per-beat `{ beatId, subtitle, targetRefs, unresolvedRefs, animMs, beatMs, syncOk, framing, reflowDeltaPx }`.
-   **Scrubbing, timeline hydration & replay:** `director.jumpToBeat(index)` restores cumulative reveal state through beat `index` and cancels any active narration. `jamllToJaml` preserves stage cue timelines on parsed `stage` definitions so batch/static replay hydrates the full beat queue automatically. Historical `replay: true` sessions skip speech and beat playback, settle directly into overview with all authored content visible, and preserve the most recent narrated beat's subtitle (and ref chips when the final overview beat declares no targets) when the timeline ends on a silent `@cam overview`.

### Message outcome and host ownership

By default, progressive controls stay inactive until the **entire message succeeds** (trusted hosts may opt into `liveInteract: true` to unlock local DOM controls mid-stream while keeping host-bound submission gated by `request.canInteract()`). `finish()` alone does not enable host submission: it can also finalize an interrupted answer for display. After the host confirms successful whole-message completion, call `await reply.completeMessage()`. This finalizes the stream and returns `true` only if all progressive JAMLL blocks are closed and valid. Otherwise it returns `false`. An executor session's `finalize` failure invalidates its block, retains the inactive prefix and yields `false`; other stream-rendering failures may reject. One invalid or unclosed progressive block keeps host-bound `canInteract()` gated. Successful completion verifies the progressive source and lifecycle. This call belongs to the host adapter, not generated element records. For static replay, pass `messageComplete: true` only when the saved message succeeded. Omit it for interrupted/failed replay.

New streamed records default to child entry animation `animation.entry.zoom(scale:0.8;duration:240)`. Parent layout updates immediately without renderer-owned FLIP or scaling, and earlier elements retain identity. Static replay, print mode and reduced-motion preference skip the default entry animation; authored styles retain their normal override behavior.

JAMLL uses trusted native Mandarin rendering or an application executor that explicitly opts in with `playground.openJamll`. Safe Markdown without that opt-in, quoted fences, other dialects and executors without `openJamll` keep it literal. `jamll: 'literal'` also keeps failed/interrupted history literal without rerunning initialization. Advertise JAMLL to an authoring agent only when both rendering and whole-message outcome integration are available; otherwise use the host-supported complete-definition format. It does not automatically acquire a host's persistence, action-submission or admission API. Interaction gating covers the native subtree and anchored native popups; it is not an execution sandbox. Initialization, bindings, timers and requests retain normal execution/cleanup semantics. Hosts own any unrelated external surfaces.

### Application executor opt-in

Add `playground.openJamll(request)` alongside the existing complete-definition `render` callback. It may return a session directly or through a Promise; record evaluation waits for that session. Native Markdown retains record parsing, parent/child insertion, interaction gating and model destruction for content and artifact fences. The host supplies lexical APIs and its state/response boundary through the session. The same opt-in allows editable JAMLL, whose full preview revisions use the [render callback](#content-policy-and-playground-ownership).

The request contains `container`, native-owned `mount`, optional `resultMount`, `controller` (`{ applyPatch, listRefs }`), `blockId`, `generation`, `presentation`, `source`, `rawSource`, `closed`, `replay`, application `context`, lifetime `signal` and `canInteract()`. `generation` identifies this occurrence rather than each source append. `source` is Markdown-normalized evaluation text; `rawSource` preserves the original body bytes as decoded text, including indentation and line endings. Use the raw source for exact-source identity. `mount` can add native host controls with owned cleanup; it does not transfer ownership of the shared result container. When a host opts into `retainResultMounts`, `resultMount` provides portable DOM reparenting via `moveTo(target)` / `returnToOrigin()` (and live staging via session `target` / `stageTo`): transfers use `Element.prototype.moveBefore` when available and fall back cleanly to `appendChild` guarded by `isReparenting` lifecycle checks while restoring active focus and descendant scroll positions.

| Session member                                                            | Contract                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `evaluate(expression, { line, depth, kind, scope, evaluateWithGlobals })` | Synchronous evaluation of each element or `@declare` expression (`kind`: `'element' \| 'set' \| 'vars' \| 'declare'`), using `scope` / `evaluateWithGlobals` for the block's `@declare` bindings. Required for a new result. For element records, arrays, primitives, `null` and Promise results fail the record. |
| `retainedResult: true`                                                    | For a closed replay with `resultMount` whose exact occurrence and raw source already own a live result. The host provides its retained view. Native checks the source structure and completes the origin without evaluating expressions or mounting rows.                                                         |
| `resilient`                                                               | Optional boolean. When `true` and at least one valid element is already mounted, later line failures mark `jam-jamll-degraded`, preserve earlier and sibling elements, skip the failed parent's deeper-indented subtree, keep `valid` false, and report via `onPartialError`.                                     |
| `onPartialError(detail)`                                                  | Optional host-owned diagnostic UI hook called for degraded partial failures when `resilient` is `true` (distinct from fatal `onError` / `jam-jamll-error`).                                                                                                                                                       |
| `liveInteract`                                                            | Optional boolean. Unlocks local DOM interaction while streaming inside trusted live blocks (preserving mid-stream user edits on each `Model`'s `userDirtyVars`) while keeping `request.canInteract()` gated until whole-message completion.                                                                       |
| `audioClock`                                                              | Optional `JamllAudioClock` (`{ speak(beatId, text, callbacks), pause?(), resume?() }`) powering live `@say` narration on `<jam-stage>` blocks. Omitted or ignored when `replay: true`.                                                                                                                            |
| `stageSpeed`                                                              | Optional positive playback speed multiplier forwarded to `<jam-stage>`'s `JamllDirector` (useful for accelerated automated validation).                                                                                                                                                                           |
| `maxSourceBytes`                                                          | Optional nonnegative integer limiting UTF-8 raw body size before each evaluation batch, including blank-line growth.                                                                                                                                                                                              |
| `finalize({ source, rawSource, closed, valid })`                          | Optional completion of an explicitly closed block; may be asynchronous. Whole-message success waits for it; `valid` is `false` when the block degraded.                                                                                                                                                           |
| `complete()`                                                              | Optional notification after native enables all valid blocks for a successful whole message.                                                                                                                                                                                                                       |
| `dispose()`                                                               | Optional cleanup of session resources; it must tolerate retirement without completion.                                                                                                                                                                                                                            |

The host must guard programmatic proposals with `request.canInteract()`; DOM inert alone cannot prevent authored code from calling a lexical API. Fence closure and successful `finalize` do not independently grant response admission. The host owns successful-assistant proof, persistence, review and any outer Send action. Authored expressions remain trusted execution, including under a safe renderer with this explicit executor opt-in.

Destruction aborts `signal`, disables interaction and releases native models and session resources. A session returned after retirement is disposed; late asynchronous opening or finalization cannot enable a replacement. Cleanup must release only its own resources, without clearing the shared result container. Evaluation, source-limit or executor failures stop the block and keep its retained prefix inactive.

For historical stream replay, `jamllReplay: true` suppresses entry motion and streaming-space acquisition. The executor waits for a closed source before opening, so the host can restore state before evaluating records. Replay still requires the saved successful outcome. Use `messageComplete: true` only for a successful static replay, and `jamll: 'literal'` for failed/interrupted history. A source hash alone establishes neither successful execution nor permission to submit.

### Streaming space and scroll ownership

`MarkdownOption.onJamllStream?: (element: HTMLElement) => void | (() => void)` is an optional host callback. It receives the native JAMLL block element once when open content or an open artifact starts rendering in an incremental stream. Return a cleanup function to release that block's presentation resources. Markdown runs it once on fence closure, transport finish or disposal, including invalid or interrupted content. A callback that destroys its own stream has its returned cleanup released immediately. Cleanup errors are reported without aborting teardown.

The hook is not called for static replay, historical `jamllReplay`, print rendering or literal fences. A block already closed before its first rendering does not acquire a streaming lease. Transport finished before that first rendering also suppresses the hook, even for an unclosed fence. The hook follows the same JAMLL admission rules above: an application executor needs `openJamll`; adding this presentation callback alone does not enable it.

To leave room for incoming elements, return a lease from the viewport's **existing** [follow controller](../utils.md#reserving-space-for-streaming-content):

```javascript
// follow is the application's current viewport FollowScrollController.
const reply = jam.MandarinMarkdown.stream(answerElement, {
    dialect: 'mandarin',
    contentPolicy: 'trusted',
    onJamllStream() {
        return follow.reserveBottom(); // default 12rem
    }
});
// The host appends fragments and finalizes or destroys this stream normally.
```

This bridge is opt-in; Markdown does not find or create a follower. Configure its reserve content host according to the linked flow/retained-extent contract, retain the follower's normal update path, and resolve the current controller when each block starts. Dispose obsolete streams when their message or viewport owner is retired. Do not create a follower per block, force `resume()`, add application spacers or introduce another scroll writer. A paused reader stays paused. Release stops refilling but leaves the tail for later prose to consume. The callback manages presentation only: it does not signal message success or replace `completeMessage()`.

## Printing

```ts
await jam.MandarinMarkdown.prepareForPrint('#answer');
window.print();
```

Preparation initializes code editors, hydrates and settles deferred Markdown tables (via `table.prepareForPrint()`), and waits for current math/diagram work within the supplied container. It publishes queued stream fragments without finishing the stream. A missing container rejects. Calling it repeatedly retains editor identity and selection.

Outside `printMode`, offscreen Markdown tables opt into `deferRender: true` automatically and hydrate on viewport approach, `beforeprint`, or `prepareForPrint()`, settling host references and annotations when hydrated. Lazy code blocks observe against the document viewport (`root: null`), so offscreen code blocks — including streamed non-`autoFormat` blocks — stay deferred even in content-height embedded documents.

Ordinary browser Print also has a synchronous source fallback for deferred code editors. Browser print events cannot wait for asynchronous bundles: the fallback preserves all literal code while an editor loads, and `afterprint` removes it. Explicit preparation is the path to fully initialized editor and table output. `eagerEditor: true` or `printMode: true` requests early initialization but does not itself return a readiness promise.

## Syntax profiles and content ownership

-   `commonmark` uses standard Markdown rules, including four-column indented code and context-aware indentation inside lists and quotes.
-   `gfm` adds tables, task lists, strikethrough, and extended autolinks.
-   `mandarin` adds badges, emoji, highlighting/subscript/superscript, footnotes, math, Mermaid, native `mindnode` mind maps, navigation, and explicit style/playground directives. Code preserves literal source and is read-only when rendered from Markdown.

A syntax profile selects grammar, not trust. The default trusted policy preserves raw HTML, evaluated Mandarin styles and native playground execution. Select the safe policy explicitly for application-supplied untrusted Markdown.

## Content policy and playground ownership

`contentPolicy: 'safe'` applies to both static string rendering and `stream()`. It escapes raw HTML, permits relative links and `http:`, `https:` and `mailto:` links, rejects other schemes, protocol-relative links and control-character/backslash destinations, and replaces images with their literal alt text without fetching them. It suppresses evaluated document styles, inline auto-replacements, interactive badges/footnote tooltips, and math/Mermaid/`mindnode` enhancement. Ordinary formatting, lists, tables and literal code remain available. Options, pre-built component objects and callbacks are trusted application inputs; this policy does not sanitize arbitrary JAML objects.

Safe Markdown uses literal code unless the host supplies an executor for eligible [Mandarin fence pairs](#playground-presentation). The `render` hook handles complete JSON and JavaScript definitions. The [JAMLL opt-in](#application-executor-opt-in) handles streaming content and artifacts through `openJamll`, and admits editable JAMLL through `render` after whole-message success. Quoted fences stay outside these hooks. Keep tool output and example fences in a separate safe renderer without execution hooks.

The complete-definition hook requires an actual matching closing delimiter in static and streamed input. Parser `closed` records that delimiter separately from `open`: EOF and `finish()` can end an unclosed block without setting `closed`. Thus interrupted complete-definition source is not executed by the hook. JAMLL content and artifacts can render records before closure and stay gated until whole-message success. Editable JAMLL requires explicit closure and evaluates a complete preview revision. Trusted native `jaml-playground` rendering without a hook retains its existing EOF behavior; complete-definition artifact/content fences always require an explicit closing delimiter. Eligible results still activate through normal visibility or explicit print preparation; completion does not force invisible blocks to run.

```typescript signature
type MarkdownPlaygroundRequest = {
    container: HTMLElement;
    mount<T extends ModelOption | ModelOption[]>(content: T): (T extends ModelOption[] ? IModel[] : IModel) | undefined;
    source: string;
    language?: string;
    format?: 'json' | 'javascript' | 'jamll';
    rawSource?: string;
    blockId: string;
    revision: number;
    mode: 'source' | 'result';
    presentation: 'playground' | 'artifact' | 'content';
    context: unknown;
    signal: AbortSignal;
};
type MarkdownPlayground = {
    context?: unknown;
    render(request: MarkdownPlaygroundRequest): void | (() => void) | Promise<void | (() => void)>;
    openJamll?(request: MarkdownJamllRequest): MarkdownJamllSession | Promise<MarkdownJamllSession>;
};
```

Use `format` to select the source parser for an explicit fence. `language` carries the Markdown language token. `rawSource` is available for editable JAMLL while the revision matches the original source. It preserves the original body and line endings for exact-source checks. See [Application executor opt-in](#application-executor-opt-in) for the streaming session API.

`context` is passed by identity. `blockId` and monotonically increasing `revision` identify work within this document/block, not a durable application/session identifier. `container` is the actual native result pane, shared across revisions. Authored JAML roots mount directly under it, without an intermediate revision wrapper.

Use `request.mount(definition)` after asynchronous source preparation. It accepts a native JAML model definition or an array, returns the corresponding model or model array, and automatically owns their destruction. It returns `undefined` if the revision has retired, including retirement triggered synchronously by mounting. Multiple calls in one revision are allowed, such as adding response controls only when needed. Calling a returned model's `destroy()` early is supported; final cleanup tolerates that. The hook still returns `void` or a cleanup function, optionally through a promise; model arrays are returned by `mount`, not by the hook itself.

An edit or teardown aborts the previous signal and destroys its mounted models immediately, even if the hook's promise is still pending. A cleanup function returned after retirement still runs. Use that function for subscriptions and other resources not owned by `mount`. Cleanup must release only its own resources: never clear or remove the shared result container. Render failures follow Markdown's existing error/readiness path and retire the failed revision's owned mounts.

This direct-mount contract requires a runtime with `request.mount`. It replaces the older per-revision result wrapper. Existing hooks that use `container` directly must be reviewed: cached raw DOM references cannot prevent late writes into a newer revision. Check `signal.aborted` after asynchronous work, prefer `mount` for native JAML, and keep arbitrary DOM mutations and their cleanup within the active revision. The hook must cancel its own requests, subscriptions and external resources; the signal cannot cancel arbitrary JavaScript for it.

For a trusted, already-prepared definition, the integration shape is:

```javascript
async function renderPreparedView(request) {
    const definition = await loadTrustedDefinition(request.source);
    if (request.signal.aborted) return;
    const models = request.mount(definition);
    if (!models) return; // Retired during mounting.
    // The framework owns these models; return cleanup only for other resources.
}
```

`loadTrustedDefinition` is application-provided. `mount` executes native JAML; it does not make an untrusted definition safe.

The hook replaces the built-in executor. It is an ownership seam, not a sandbox or a state bridge. The application owns isolation, capability validation, named actions, state synchronization and persistence. Do not call same-page evaluation on untrusted source. The following integration requires an application-provided isolated renderer:

```javascript
const markdown = new jam.MandarinMarkdown({
    contentPolicy: 'safe',
    playground: {
        context: { conversationId, messageId },
        render: (request) => isolatedRenderer.mount(request)
    }
});
// Refuse an older runtime that does not implement this additive policy.
if (markdown.contentPolicy !== 'safe') {
    throw new Error('Safe Markdown runtime required');
}
const model = jaml(container, markdown.parse(source));
```

Destroy the owning model/session when removing the message. Source edits use the native playground's document broker; they do not automatically publish application actions or persist state.

### Playground presentation

Choose the actual source syntax with the first token and the presentation with the second.

| Source                 | Content between paragraphs | Distinct artifact panel    | Editable source and result   |
| ---------------------- | -------------------------- | -------------------------- | ---------------------------- |
| JAMLL records          | `text jamll-content`       | `text jamll-artifact`      | `text jamll-playground`      |
| Strict JSON definition | `json jaml-content`        | `json jaml-artifact`       | `json jaml-playground`       |
| JavaScript module      | `javascript jaml-content`  | `javascript jaml-artifact` | `javascript jaml-playground` |

JAMLL uses one synchronous expression per element line, with indented children and [data lines](#jamll-data-lines) for supported option elements. JSON parses a JAML definition object or flat array using strict JSON syntax. Author JavaScript as a module that default-exports a JAML definition or flat array. Bare, retired, encoded or mismatched fence markers display as ordinary code.

Content wraps at intrinsic sizes and aligns to the start of its block. Artifacts provide a distinct result surface. A playground shows the editor beside or above the result, depending on available width. The native owner manages mounting, lazy activation and revision cleanup. Each element retains its own styles and semantic parts. Charts require ECharts in the mounting runtime and an explicit nonzero height.

For complete-definition content, the optional third info token `layout=grid` selects equal responsive tracks with a 12rem minimum capped at the available width. Omission, `layout=wrap`, and unknown values use intrinsic wrapping. Other presentations ignore this layout hint. Grid keeps source order; a child can span the full row with `style: { gridColumn: '1 / -1' }`. Explicit child widths remain authoritative within the host's maximum width. Use a full-row span instead of an unconditional numeric span that might create extra columns on a narrow surface. See the [compact native selection and panel example](../JAML/conversational-ui.md#native-elements-without-an-outer-wrapper).

The public builder accepts `playground(code, indent?, presentation?, lang?, blockId?, layout?)`. `presentation` is `false` (default, editable playground), `true` or `'artifact'` (artifact), or `'content'`; `layout` is `'wrap'` (default) or `'grid'` and applies only to content. Boolean builder calls remain supported. The executor keeps `mode: 'source' | 'result'` and also receives the explicit `presentation`. Presentation/layout does not create a new executor, persistence mechanism or capability tier.

Saved `text jamll` and `jaml-playground-result` fences display as literal code and are ineligible for response admission. Preserve their original source. Fence edits can shift later block offsets and invalidate durable source proof, so a migration must account for those identities.

The renderer has no saved-source Show-source toggle. Editable previews retain their height cap; verify long controls remain reachable in the installed host. The executor may size its supplied result container and descendants but does not own the sibling editor. Existing state, cancellation, print and trust contracts apply to all three presentations.

## MindNode fences

In trusted `mandarin` mode, fenced code blocks with the `mindnode` language token render directly using Jam-UI's native mind-map renderer (no external Mermaid dependency). Streaming updates debounce cleanly while preserving the last valid diagram until a newer parse succeeds, and block replacement or disposal releases all connectors, pan/zoom listeners, and observers automatically.

Fence info tokens accept optional layout flags alongside `mindnode`:

-   **Direction:** `auto` (default for `mindnode` fences — measures node bounds against container width and height cap to choose `right` or `balanced`, never `left`), `right`, `left`, `balanced`, `down`, or `direction=<dir>`.
-   **Adaptive height:** `autoheight` / `auto-height` / `autoheight=true` (default for `mindnode` fences — sizes the canvas between `--jam-mindmap-min-height` and `--jam-mindmap-max-height`, default `16rem` to `clamp(24rem, 80vh, 56rem)`) or `fixedheight` / `fixed-height` / `autoheight=false` (falls back to `--jam-mindmap-height`, default `24rem`).
-   **Connector path:** `path=smooth` (default), `path=orthogonal`, `path=polyline`, or `path=catmullRom`.
-   **Level alignment:** `aligned` / `alignLevels=true` / `align=true` (default — aligns same-depth columns/rows across sibling branches) or `unaligned` / `alignLevels=false` / `align=false`.
-   **Toolbar reveal:** `toolbar=hover` / `hoverToolbar=true` (default — reveals the control bar on hover, keyboard focus, or touch devices) or `toolbar=always` / `hoverToolbar=false`.
-   **Background grid dots:** `grid` / `grid=true` (default) or `nogrid` / `no-grid` / `grid=false` (hides the canvas dot grid, useful inside hosts that already draw a dotted surface; hosts can also set `--jam-mindmap-grid-image: none`).
-   **Editability:** read-only interactive viewer by default (`readonly` / `editable=false`; pan/zoom, fit, anchored fold/expand, selection, drag/reset); pass `editable` / `editable=true` to allow inline node editing.

Fence bodies accept either **indented Markdown outlines** (`# Root`, `- `/`+`/`*` bullets or plain indentation, `Label: note` or `Label :: note`, `[collapsed]`, optional leading `@direction`, `@path`, `@alignLevels`, `@hoverToolbar`, `@grid`, `@autoHeight`, `@editable` directives) or **strict JSON** (legacy nested `{ Root: { Branch: { Leaf: "note" } } }`, structured `{ id, label, note, collapsed, color, side, children }`, or a wrapper `{ direction, path, alignLevels, hoverToolbar, grid, autoHeight, editable, root }`). Fence info flags take precedence over body directives.

````text
```mindnode path=smooth
# Product Launch
- Research
  - Interviews: 12 sessions
  - Benchmarks
- Delivery [collapsed]
  - Core Runtime
  - Docs
```
````

## Instance Builder Methods

These methods build `ComponentOption` objects for use inside a document.

| Method                                                               | Signature                                                                                                                                                           | Description                                                                                       |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `doc(components)`                                                    | `(components: ComponentOption[]) => ComponentOption`                                                                                                                | Wrap components in a document container.                                                          |
| `header(header, level?)`                                             | `(header: string, level?: number) => ComponentOption`                                                                                                               | Create a header (<h1>-<h6>). Custom IDs via `{#id}` syntax. Subtitles via `(subtitle)` syntax.    |
| `quote(quotes, indent?)`                                             | `(quotes: string \| ComponentOption[], indent?: number) => ComponentOption`                                                                                         | Create a blockquote container.                                                                    |
| `code(code, indent?, lang?)`                                         | `(code: string, indent?: number, lang?: string) => ComponentOption`                                                                                                 | Create a syntax-highlighted code block. Supports `'math'` (KaTeX), `'mermaid'`, and `'mindnode'`. |
| `playground(code, indent?, presentation?, lang?, blockId?, layout?)` | `(code: string, indent?: number, presentation?: boolean \| 'artifact' \| 'content', lang?: string, blockId?: string, layout?: 'wrap' \| 'grid') => ComponentOption` | Create an editable playground, artifact panel or lightweight content block.                       |
| `para(content, indent?)`                                             | `(content: string, indent?: number) => ComponentOption`                                                                                                             | Create a paragraph.                                                                               |
| `img(src, alt?, indent?)`                                            | `(src: string, alt?: string, indent?: number) => ComponentOption`                                                                                                   | Create an image.                                                                                  |
| `hr(indent?)`                                                        | `(indent?: number) => ComponentOption`                                                                                                                              | Create a horizontal rule.                                                                         |
| `newline(height?, eof?)`                                             | `(height?: string, eof?: boolean) => ComponentOption`                                                                                                               | Create an empty spacer line.                                                                      |
| `list(rows, indent?)`                                                | `(rows: string[], indent?: number) => ComponentOption[]`                                                                                                            | Create ordered/unordered/todo list items.                                                         |
| `table(rows, indent?)`                                               | `(rows: any[][], indent?: number) => ComponentOption`                                                                                                               | Create a table with optional striping and hover highlight.                                        |
| `vanilla(content)`                                                   | `(content: string) => ComponentOption[]`                                                                                                                            | Insert raw HTML content.                                                                          |
| `footnote(key, content)`                                             | `(key: string, content: string) => void`                                                                                                                            | Register a footnote definition.                                                                   |
| `eof()`                                                              | `() => ComponentOption`                                                                                                                                             | Create the end-of-document spacer.                                                                |
| `btt()`                                                              | `() => ComponentOption \| undefined`                                                                                                                                | Create a "back to top" button (if `buildToc`).                                                    |
| `titleBar()`                                                         | `() => ComponentOption \| undefined`                                                                                                                                | Create a sticky title bar (if `buildToc`).                                                        |
| `navigator()`                                                        | `() => ComponentOption \| undefined`                                                                                                                                | Create the table-of-contents navigator (if `buildToc`).                                           |
| `parseString(value)`                                                 | `(value: string) => string`                                                                                                                                         | Parse inline markdown formatting into HTML.                                                       |
| `escapeHtml(text)`                                                   | `(text: string) => string`                                                                                                                                          | Escape HTML special characters.                                                                   |
| `unescapeMd(value)`                                                  | `(value: string) => string`                                                                                                                                         | Unescape escaped markdown characters.                                                             |

## Inline Formatting

Within paragraphs and inline text, `parseString` supports:

| Syntax                  | Output                        |
| ----------------------- | ----------------------------- |
| `**bold**`              | `<strong>bold</strong>`       |
| `*italic*` / `_italic_` | `<em>italic</em>`             |
| `~~strike~~`            | `<del>strike</del>`           |
| `==highlight==`         | `<mark>highlight</mark>`      |
| `` `code` ``            | `<code>code</code>`           |
| `~subscript~`           | `<sub>subscript</sub>`        |
| `^superscript^`         | `<sup>superscript</sup>`      |
| `[link](url)`           | `<a href="url">link</a>`      |
| `![alt](src)`           | `<img src="src" alt="alt" />` |
| `[x]` / `[ ]`           | Disabled checkbox             |
| `[^key]`                | Footnote reference            |
| `【badge】`             | `<jam-badge>`                 |
| `:emoji_name:`          | Emoji character               |
| `$$math$$`              | KaTeX inline math             |
| `$math$`                | KaTeX inline math             |

## Examples

### Basic markdown rendering

```ts
jamd(
    '#app',
    `
# Hello World

This is a **paragraph** with *formatting*.

- Item 1
- Item 2
- Item 3
`
);
```

### Table of contents

```ts
jamd('#doc', markdownContent, {
    buildToc: true,
    lineBefore: '0.8em',
    lineHeight: 1.7
});
```

### Code block with playground

In the Mandarin dialect, the explicit `jaml-playground` modifier enables an editable playground with live preview. `jaml-artifact` creates a distinct result panel; `jaml-content` creates a lightweight between-paragraph result. Artifact/content require explicit closure. Unrecognized presentation markers remain code.

    ```javascript jaml-playground
    jaml('#preview', { type: 'text', value: 'Hello' });
    ```

### Programmatic document building

```ts
const md = new MandarinMarkdown({ buildToc: true, lineHeight: 1.8 });

const doc = md.doc([
    md.header('API Documentation', 1),
    md.para('This document describes the public API surface.'),
    md.header('Authentication', 2),
    md.para('All requests require a valid API key passed in the Authorization header.'),
    md.code(`curl -H "Authorization: Bearer <token>" https://api.example.com/v1/users`, 0, 'bash'),
    md.header('Endpoints', 2),
    md.table([
        ['Method', 'Path', 'Description'],
        ['GET', '/users', 'List all users'],
        ['POST', '/users', 'Create a user'],
        ['DELETE', '/users/:id', 'Delete a user']
    ])
]);

Model.render('#app', doc);
```

### Inline markdown in data

```ts
const md = new MandarinMarkdown();
const html = md.parseString('Visit the **docs** at [example.com](https://example.com) for :rocket: fast setup.');
// => 'Visit the <strong>docs</strong> at <a href="https://example.com">example.com</a> for 🚀 fast setup.'
```

### Footnotes

```ts
const md = new MandarinMarkdown();
md.footnote('src', 'See the official documentation at https://docs.example.com');

const rendered = md.parseString('This is a statement with a footnote[^src].');
```

### Math and diagrams

```ts
md.code('E = mc^2', 0, 'math');
md.code('graph TD; A-->B;', 0, 'mermaid');
```
