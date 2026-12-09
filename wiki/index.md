# JAML reference map

[中文](index.zh.md)

Start here when writing, explaining, or diagnosing JAML. These documents are shared by people, the documentation viewer, and the `jaml` skill. Each contract has one owning page, and topic indexes point to it. Read progressively: this map, then the owning page, then the section the task needs.

For element contracts, follow the actual links in the [element catalog](JAM-UI/JAM-UI.md); the skill entry includes a compact map generated from that index. Documented specializations share their base element’s guide. Use an indexed link or a focused search result to reach a page. When the complete needed contract is already in context, no additional lookup is necessary.

For style/plugin contracts, use the [style index](Styles/index.md) or [plugin index](Plugins/index.md) and read the selected family guide directly. Each guide combines usage, prerequisites and examples with generated argument types, order, defaults and option values. Check the documented framework baseline against the target runtime; missing facts remain unknown.

For new UI or reusable modules, start with [Think in JAML: purpose and composition](JAML/purpose-and-composition.md). It shows how to choose a semantic owner, reuse its native parts and compose independent business modules before choosing their geometry.

For UI embedded in assistant replies, read [Choose UI for a reply](JAML/conversational-ui.md): prefer fitting modules, then registered CCs, then native JAML, using current host contracts.

For setup, Wiki linking, builds, a first runnable example or a page that fails to load, start with [Run and test JAML](running-and-testing.md).

For upgrading existing applications, read the [2.0 migration notes](migration-2.0.md). For retained inspectors and file viewing, see [drawers and previewers](JAML/drawer-and-previewer.md).

## What the layers do

| Concept                 | What it owns                                                       | Read when                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| JAML component          | A declarative tree, model, bindings, conditions, and lifecycle     | [JAML Format](./JAML/jaml-format.md) for structure; [Binders](./JAML/binder.md) for state; [Component API](./JAML/component.md) for JavaScript builders |
| Element `type`          | The concrete control, inherited parameters, slots, and events      | [Element catalog](./JAM-UI/JAM-UI.md), then the selected element page; [named-slot lifecycle](./JAM-UI/JAM-UI.md#named-slot-lifecycle) for slot updates |
| `stylize` and `variant` | Semantic presentation responsibility and an alternate theme recipe | [Roles](./Theme/stylize.md), including nearby role choices and parent context                                                                           |
| Singular `style`        | Local CSS declarations, with supported token shorthands            | [CSS](./Styles/common/css.md)                                                                                                                           |
| Plural `styles`         | Ordered, removable styles and the behavior they attach             | [Styles](./Styles/styles.md) and the selected style page                                                                                                |
| `plugins`               | Explicit behavior attached through the `Plugins` registry          | [Plugin selection and lifecycle](./Plugins/plugins.md)                                                                                                  |
| Theme tokens            | Values consumed by native and theme recipes                        | [Tokens](./Theme/tokens.md) for authoring, runtime paths, and modes                                                                                     |
| Theme stylesheet        | Selectors, layout, states, and visual recipes                      | [Theme](./Theme/theme.md), then [Stylesheets](./Theme/stylesheets.md)                                                                                   |
| `jam.*` APIs            | Imperative rendering, utilities, and runtime operations            | [Utilities](./utils.md); [Color System](./color.md) for color functions                                                                                 |

For controls, feedback, layout, scrolling, charts, decorative layers and shared behavior, use [Choose native capabilities](choosing-native-capabilities.md). It connects native state owners to conditional examples and the generated contracts.

For state ownership, private requests and shared datasets, see [State and data composition](JAML/state-and-data.md).

## Choose the owner before the API

1. Follow the [composition order](JAML/purpose-and-composition.md#decide-what-the-object-means) to select the element or module that owns the purpose. Reuse its native parts and check its inheritance, since each parameter belongs to the elements that declare or inherit it.
2. Give structural regions their [semantic roles](./Theme/stylize.md#common-choices). Use the active theme's `variant` only for a supported alternate recipe.
3. Use a public style when it already owns the requested appearance or interaction. For example, moving a card uses `interact.movable`; sorting children uses `interact.sortable`. See the [plugin decision table](./Plugins/plugins.md#choose-an-entry-point).
4. Use token-backed styles for theme decisions. [Tokens](./Theme/tokens.md#consuming-tokens) explains which paths work in JavaScript, JAML CSS, and SCSS.
5. Add an explicit plugin or imperative engine only when its lifecycle or application API is needed. Read its owning page before combining it with a style that installs the same behavior.

## Reading path

For a new dashboard, landing page, form or app, read [Building a JAML UI](./building-ui.md). Read [Tutorial](./tutorial.md) for syntax, then JAML Format and only the element/style/plugin pages the task needs. For theme work, start at [Theme](./Theme/theme.md). For a correction, follow the owning reference back to its implementation.

Verify examples in layers:

-   **Static syntax:** JSON/JavaScript must parse. A `jaml-playground`, `jaml-artifact` or `jaml-content` fence is a complete example; API signatures and partial dictionaries use ordinary fences.
-   **Static semantics:** use the current source registry to check types, inherited parameters, style paths, and arguments. Dynamic builders and open argument dictionaries can exceed static metadata; investigate a diagnostic before accepting or rejecting the code.
-   **Runtime:** check rendered structure and nonzero geometry, exercise the important interaction, then inspect resulting state and diagnostics. Visibility, resource loading and lifecycle need runtime evidence.

## Trust and application data

JAML definitions, authored `vars` initializers, props, handlers, binding expressions and external plugin modules are trusted application code. Populate external records through [runtime model-data writes](JAML/binder.md#runtime-data-and-authored-definitions); never concatenate them into executable definitions, expressions or module locations. For an HTML-capable display setter, use [Text nodes or `textContent`](JAM-UI/JAM-UI.md#slot-content-and-literal-text) for literal captions. `noBinder` and `jaml.pre()` do not sanitize content or sandbox executable code. Markdown dialect selection is not sanitization either. Use the explicit safe policy for untrusted Markdown and supply an execution hook only for intentionally enabled interactive blocks. See [Markdown policy and execution ownership](Plugins/markdown.md#content-policy-and-playground-ownership).

For external option names, use the shared [literal option-text policy](JAM-UI/JAM-UI.md#literal-external-labels); keep names as strings for native filtering and selection.

## Maintaining this corpus

Update the owning contract first. Related pages should link to it and keep only the examples needed for their own task. Search for repeated claims and obsolete API names after a correction. Report behavior against the installed runtime version; distinguish static validation from live evidence.

For browser-free mechanical checks, use [Static validation](validation.md): explicit JAMLL input, the skill launcher, structured diagnostics and coverage limits.
