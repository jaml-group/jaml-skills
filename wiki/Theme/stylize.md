# Theme Stylize

[中文](stylize.zh.md)

JAML elements use the runtime `stylize` key to designate a presentation profile. Author-facing profiles include layout-owned shell roles and semantic content/interaction roles; framework renderers also use the specialized `markdown` and `json` profiles. Use `none` when an element must opt out of profile-class styling.

```json
{
    "type": "container",
    "stylize": "sidebar"
}
```

Runtime profiles are represented by a `jam-[stylize]-style` class and participate in external style lookup. `stylize: "none"` suppresses that profile class.

`stylize` expresses element identity, layout responsibility, semantic context, or a framework-owned renderer profile. Native `variant` selects an alternate theme recipe for that same identity or context. Ad hoc visual treatments belong in `styles`, not new `stylize` names.

Assign a semantic role when an element has a stable responsibility in app structure, content composition, or interaction. A role may also establish the stable selector boundary through which themes refine that responsibility. Mechanical layout can retain the element's normal identity and use local layout styles.

The compact form `stylize: "list-legend"` is equivalent to `stylize: "list"` plus `variant: "legend"`. Both are valid authoring forms: use the compact form when the role and alternate recipe read clearly together, and use separate keys when the variant is computed or bound independently. At runtime, both forms emit `class="jam-list-style"` and `jam-variant="legend"`. A stylize role name itself therefore cannot contain `-`; the first hyphen starts the variant value.

For a placement-based visual reference, see [Stylize Wireframes](./stylize-wireframes.md).

## Runtime Contract

A role selects a presentation profile for a layout or semantic responsibility. A hyphenated role also selects its variant through `jam-variant`. Registered theme selectors can match element types, roles and variants.

During connection, profile-class eligibility depends on the parent: direct children of the body, `container`, `card`, or `wrapper` can receive it; `button` and `tag` identities are eligible independently, and `item` is also supported directly beneath `map` and `calendar`. Use the normal JAML containers when composing role regions. A role is not a recursive instruction to rename its children.

The semantic vocabulary is broader than the current base layout coverage: for example, `section` is a valid role and selector hook without a dedicated base rule, while `group` currently supplies positioning rather than a complete layout. Choose a documented layout style where arrangement matters. Assigning `modal` or `tooltip` provides presentation identity; use the popup APIs for overlay behavior.

The ownership guidance below is the authoring contract. It does not promise that a role alone supplies every layout or spacing choice. The current base `.jam-field-style` also shares control padding; themes should place intentional region insets on their content owner and inspect inherited defaults when overriding them.

## Mental Model

There are three levels to keep separate:

```text
fallback identity  -> what the element is when no richer semantic role is provided
container context  -> where children live
child identity     -> what a child means inside that context
```

For example:

```text
section  -> cohesive content region inside a surface
group    -> related content or controls inside that region
form     -> one data-editing context
field    -> one labelled compound value inside the form
list     -> repeated peer collection
item     -> one collection peer or coordinate-owned child
```

Inherited/container stylize is context. Explicit child stylize is identity. Context should not overwrite a child's explicit identity.

## Recommended Values

Use a small vocabulary first. Element types normally supply their framework-owned fallback profile; layout and semantic roles describe the responsibility an element has in the composition. The layout-owned set and the availability of `frame` are defined under [Layout-owned stylize profiles](#layout-owned-stylize-profiles).

```text
app, frame, header, footer, sidebar, nav, main
panel, tooltip, modal, tile, section
toolbar, form, group, field, actions
list, item
title
```

Framework-owned fallback and renderer profiles include:

```text
element, container, wrapper, input, button, label, tag, card, popup, divider, none
markdown, json
```

## Large-Scale JAML Authoring

When suggesting or authoring JAML at app, surface, form, or list scale, assign runtime `stylize` roles to the structural nodes first. Preserve the selected layout's structure, geometry and scrolling. Let the active theme resolve compatible spacing, surfaces, density, color, and state recipes from those roles.

The JAML tree should expose a stable responsibility at each role boundary:

| Scale                       | Root role                       | Common child roles                                                                 |
| --------------------------- | ------------------------------- | ---------------------------------------------------------------------------------- |
| App shell                   | `app`                           | `sidebar`, optional `frame`, and layout-defined `header`, `main`, `footer` regions |
| Shared shell frame          | `frame`                         | the layout-defined header/work-area/footer grouping; see availability below        |
| Dashboard main              | `main`                          | direct `tile` children, with optional view-level `nav` or `toolbar`                |
| Content surface             | `tile`, `type: 'card'`, `panel` | `section`, `nav`, `toolbar`                                                        |
| Content region              | `section`                       | `group`, `list`, `form`, or direct content                                         |
| Form                        | `form`                          | `group`, `field`, direct inputs, `list`, `actions`                                 |
| Repeated collection         | `list`                          | direct `item` children                                                             |
| Coordinate-aware collection | `type: 'map'`                   | direct `item` children                                                             |
| Date-coordinate collection  | `type: 'calendar'`              | direct `item` children                                                             |

A normal application shell has one `app` and one `main`. Its primary `header`, `sidebar`, and `footer` each appear at most once at app-shell scope. In a dashboard `main`, tiles form a flat set of direct children. When a card is also a dashboard unit, one node can express both responsibilities with `type: 'card'` and `stylize: 'tile'`.

Keep parent-child role chains visible in the JAML tree:

```text
app > header > toolbar > button
app > sidebar > nav
app > main > tile > section > group
tile > section > list > item
panel > section > form > group > field
map > item
calendar > item
```

Themes can then target predictable contexts and automatically take effect when the active theme changes.

The Load Dispatch dashboard tile demonstrates the adopted content structure:

```javascript
const loadDispatch = {
    type: 'card',
    stylize: 'tile',
    components: [
        {
            type: 'wrapper-vertical',
            stylize: 'section',
            components: [
                {
                    type: 'wrapper',
                    stylize: 'group',
                    components: [
                        { type: 'select', cap: 'Plant' },
                        { type: 'button-fab', icon: '⚡' },
                        { type: 'select', cap: 'Mode' },
                        { type: 'indicator', value: '72.4', unit: 'MW' }
                    ]
                },
                {
                    type: 'wrapper',
                    stylize: 'list',
                    components: [
                        {
                            type: 'indicator',
                            stylize: 'item',
                            cap: 'Shedding plan',
                            value: '8.5',
                            unit: 'MW'
                        }
                    ]
                }
            ]
        }
    ]
};
```

## Fallback And Element Identity

These describe what an element is before richer page context is considered.

-   `element`: generic fallback for elements without a more specific semantic role.
-   `button`: command button identity.
-   `input`: input/control identity.
-   `label`: text/label identity.
-   `title`: prominent title text for app, header, sidebar, panel, card, tile, or section contexts.
-   `tag`: compact badge, chip, status, or tag identity. `badge`, `label-tag`, and tags children use this style identity.
-   `card`: card component identity.
-   `none`: explicit opt-out when an element must not receive a `jam-*-style` profile class.

Use these as base coverage. A theme should still look acceptable when page authors do not set custom `stylize` values.

Framework-owned fallback profiles such as `element`, `container`, `wrapper`, `input`, `button`, `tag`, `card`, `popup`, and `divider` are normally selected through the element `type`. When the same element carries a structural responsibility, set `stylize` to that semantic role. For example, `{ type: 'card', stylize: 'tile' }` is a card component that occupies one dashboard tile.

### Built-in fallback profiles

These elements select a built-in profile when the page does not provide one:

| Element                                                   | Fallback `stylize` |
| --------------------------------------------------------- | ------------------ |
| `datepicker`, `input`, `progress`, `select`, `timepicker` | `input`            |
| `locator`                                                 | `none`             |

An explicit author-supplied `stylize` remains the page/theme contract.

## Renderer Profiles

These profiles are assigned by framework renderers to their structured output roots:

-   `markdown`: Markdown document output produced by `jamd` or `jaml.md()`. It applies `.jam-markdown-style`.
-   `json`: recursive JSON visualization produced by `jaml.json()`. It applies `.jam-json-style`.

Call the renderer helper instead of applying these profiles to arbitrary content. The corresponding styles depend on the document or JSON component structure the helper creates.

## App Structure

### Layout-owned stylize profiles

**Layout-owned shell profiles: `app`, `frame`, `header`, `sidebar`, `main`, `footer`.** They use the existing `stylize` key and `jam-[stylize]-style` class convention. Ownership is a composition contract, not another JAML key or attribute. It applies to the shell regions managed by the selected layout; the role name alone does not create a layout builder or transfer an arbitrary node to one.

| Owner                      | Responsibility                                                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout or shell builder    | Shell hierarchy and placement, sizing constraints, responsive geometry, overflow and scroll ownership; any generated region boundaries                                  |
| Theme                      | Token-based surface, foreground, border, radius, elevation and state recipes on those boundaries; spacing and density that preserve the layout's structural constraints |
| Application/content author | Region content, navigation, local content composition and interactions through the layout's supported extension points                                                  |

Use `stylize: 'frame'`, with the class `.jam-frame-style`, for an optional shared shell boundary that groups the header, primary work area and optional footer for a common visual treatment. A layout can place the sidebar alongside it. `frame` describes that structural grouping; `main` remains the primary semantic work area inside it. A layout may omit `frame` when it has no such shared boundary.

**Availability:** The updated development runtime implements `frame` as a native container with `stylize: 'frame'` and `.jam-frame-style`. With `frame: { ... }`, `jaml.application(...)` groups optional header/footer regions around exactly one `main` or `content` host; an optional sidebar remains alongside the frame. A `content` host retains its authored role. The builder enables `layout.application` with `frame: true`; that layout owns frame sizing and scrolling, while themes supply visual recipes and compatible insets. This integration is unreleased and still carries package version `1.6.0`; that version alone does not establish support in an installed runtime. Verify the target runtime before using it. Broader theme-plugin lifecycle and application-integration verification remains separate.

Agents and authors should inspect which shell regions the chosen layout manages before changing them. Keep those nodes' identities, placement and scrolling under the layout's control; customize their appearance through theme recipes and the layout's supported options. Theme changes must preserve the route/content host and its lifecycle. A content role such as `nav`, `tile`, `section`, `group` or `form` keeps its own responsibility inside the shell; inheriting shell context does not relabel descendants.

A peer region absent from the selected layout can live beside one application layout inside an ordinary native container; see [composite application hosts](../JAML/component.md#composite-application-hosts). The host owns the outer arrangement without becoming a second `app` or transferring ownership of managed regions. Qualify selectors against the real host hierarchy: a nested application is not automatically equivalent to a direct-body shell.

### Shell role meanings

-   `app`: top-level application surface. A normal application has one `app` root.
-   `frame`: optional shared shell grouping and theme surface boundary; see the layout ownership and availability contract above.
-   `header`: primary app-level top structure, present zero or one time in a normal shell.
-   `footer`: primary app-level bottom structure, present zero or one time in a normal shell.
-   `sidebar`: primary persistent side area, present zero or one time in a normal shell.
-   `nav`: navigation list, tabs, menu, breadcrumb, route picker, or table-of-contents-like structure. It can live in `header`, `sidebar`, `panel`, `main`, or a local `tile`.
-   `main`: primary semantic document/work area. A normal application has one `main`. In guttered shell mode, an unframed `main` remains a transparent canvas (suitable for tile grids); use `stylize: 'main-surface'` (or wrap in `frame`) when `main` should render as a bordered, rounded surface panel alongside a guttered sidebar.

### Sidebar navigation composition

`sidebar` is the whole persistent side region. A simple sidebar may contain `header`, `nav` and `footer` directly. When a compact navigation rail accompanies contextual navigation, compose:

```text
sidebar
  nav-rail
    destination controls
    footer?                 supporting account or usage controls
  section
    header?
    nav-tree
    footer?
```

The `section` is a cohesive subdivision of the sidebar, not necessarily a separate auxiliary work surface. Themes can target `sidebar > section` for its visual treatment. `panel` remains appropriate when the content actually represents an auxiliary work surface; it is not required merely to obtain a theme selector.

`nav` describes navigation purpose, not a mandatory button group or wrapper. It may be applied directly to a navigation tree or to a container that includes navigation-related heading and supporting controls. Child support follows the chosen component's contract. A tree's logical groups and depths do not require matching nested JAML containers: indentation and node presentation can express hierarchy within one tree component.

`nav-rail` and `nav-tree` retain the `nav` role and select the `rail` and `tree` variants. They are presentation hooks, not new base roles or behaviors; they do not create a tree, navigation routing or selection. Theme-specific visual recipes may vary and these names alone do not guarantee a dedicated recipe in every theme. Use plain `nav` when no specialized presentation is needed. Layout owns sizing and scrolling; themes own surfaces, borders, elevation and compatible spacing.

Use the [sidebar builder](../JAML/component.md#sidebar-builder-and-application-integration) for simple and composite forms. Header/footer roles here are local to their containing region; the single-primary-header/footer rule applies at application-shell scope.

## Surface Stylize Values

These describe content and auxiliary surfaces:

-   `panel`: auxiliary work surface for a distinct task or context. It may be docked, slide-in, floating, movable, or resizable.
-   `popup`, normally selected by `type: 'popup'`: interaction-positioned floating surface, such as a context menu, hint, small confirm, or transient progress surface.
-   `tooltip`: compact informational or completion surface, separate from the richer popup element surface.
-   `modal`: semantic identity for a centered blocking overlay surface. The host/helper and layout own blocking and positioning; the role alone does not create or center an overlay. See [confirmation and editing choices](../choosing-native-capabilities.md#confirmations-and-editing-dialogs).
-   `card`, normally selected by `type: 'card'`: portable content object with its own internal structure.
-   `tile`: dashboard or bento grid unit. Tiles form a flat set of direct children in a dashboard `main`.

When a portable card also occupies a dashboard-grid position, use `type: 'card'` with `stylize: 'tile'`. A card placed inside a tile represents a distinct subordinate content object.

## Content Composition Values

These describe how content is organized within a surface:

-   `section`: cohesive content region inside a `tile`, `card`, `panel`, or `sidebar`. It may represent the surface's whole body or one of several regions, and may be named or unnamed.
-   `group`: related, same-purpose content or controls. Its children may use different element types, and the group may be named or unnamed.

`section` establishes a content boundary that themes can treat consistently. `group` owns local arrangement, alignment, wrapping, and `gap` within that content. Prefer a flat composition; nested sections, groups, or lists represent a corresponding content or data hierarchy.

## Workload Stylize Values

These describe common content and interaction responsibilities:

-   `toolbar`: dense command strip, especially for utility buttons in `header`, `panel`, `main`, or a local `tile`.
-   `form`: one data-editing workflow or data model. It may contain direct inputs, groups, compound fields, supporting indicators or lists, and optional actions.
-   `field`: one labelled compound logical value whose controls share label, help, error, validation, and value ownership.
-   `actions`: command row/area, often containing buttons such as reset, clear, cancel, submit, confirm, or delete.
-   `list`: repeated peer collection, typically generated with `buildFor`; static children are also valid.
-   `item`: collection-peer or coordinate-owned child role. Under a `list` it identifies one repeated record; under a `map` or `calendar` it identifies a child positioned by the parent's coordinate system. The child may be a concrete element or a wrapper containing multiple elements.

`group`, `field`, and `actions` own arrangement and `gap`. A normal Jam-UI input already owns its cap, icon, helper/error presentation, and control buttons. Use `field` when multiple controls jointly represent one logical input value.

```json
{
    "type": "wrapper",
    "stylize": "field",
    "components": [
        { "type": "label", "cap": "Active window" },
        { "type": "timepicker", "cap": "Start" },
        { "type": "timepicker", "cap": "End" }
    ]
}
```

`actions` is the command group that acts on the form or current task:

```json
{
    "type": "wrapper",
    "stylize": "actions",
    "components": [
        { "type": "button", "cap": "Reset", "usage": "reset" },
        { "type": "button", "cap": "Cancel", "usage": "cancel" },
        { "type": "button", "cap": "Confirm" }
    ]
}
```

On runtimes supporting stacked actions, direct `button-cta` children appear last in the default `actions` layout, including when the group wraps. Set `variant: 'stacked'` on the actions container for a single-column layout with CTAs first. Multiple CTAs retain their relative authored order. This changes visual placement only; author DOM order deliberately because keyboard and accessibility reading order are unchanged.

### Compact actions

On runtimes supporting the compact variant, `stylize: 'actions', variant: 'compact'` creates a content-sized, end-aligned command row. Its buttons use equal-width columns, with no fixed button count. This shared role works in forms, cards, panels and dialogs; it does not supply decision callbacks or focus management.

```javascript
{
    type: 'container',
    stylize: 'actions',
    variant: 'compact',
    components: [
        { type: 'button', cap: 'Cancel' },
        { type: 'button-cta', cap: 'Save' }
    ]
}
```

Use `variant: 'stacked'` for a full-width single-column group with CTAs first visually. Stacked takes precedence: `variant: 'compact stacked'` also stays full-width; compact sizing only applies to non-stacked groups. Variant composition here is specific to the supported actions tokens; arbitrary variants do not automatically compose. DOM, keyboard and reading order stay authored. [`jaml.yesNoDialog`](../utils.md#jamlyesnodialogprompt-onyes-onno-styles-options) selects `compact` when `options.actions` is supplied, and accepts `stacked` through that region override.

Assign `item` to each repeated list peer and every direct child positioned by its parent's coordinate system. List children represent repeated records; map and calendar children represent coordinate-owned labels, overlays, or marks. Parent context specializes the same item identity. A concrete element can carry the role directly; use a wrapper when one peer contains multiple elements.

```json
{
    "type": "container",
    "stylize": "list",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "cap": "Server A",
            "value": "Online"
        },
        {
            "type": "wrapper",
            "stylize": "item",
            "components": [
                { "type": "label", "cap": "Server B" },
                { "type": "button", "cap": "Open" }
            ]
        }
    ]
}
```

For coordinate-positioned children, keep the same role and provide the parent-specific coordinate on the child:

```json
{
    "type": "map",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "coord": "南京",
            "cap": "Nanjing"
        }
    ]
}
```

```json
{
    "type": "calendar",
    "showDate": "2024-03-01",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "coord": "2024-03-15",
            "cap": "Maintenance"
        }
    ]
}
```

## Stylize Coverage

Role names describe stable page structure, content composition, or interaction responsibility. Native `variant`, theme stylesheets, and style plugins express alternate visual recipes for those roles.

Theme authors should support both:

-   layout-owned and semantic `stylize` values for page structure and contextual recipes
-   element-type fallbacks for common elements when a page does not set custom `stylize`

For example, a theme can define a general button recipe and also a sidebar-specific button recipe:

```text
button
sidebar > button
```

Use `stylize` when the element carries a documented layout responsibility or semantic context. Otherwise, let its element-type fallback provide the base appearance.

## Parent-Child Context

Use parent-child context when a child changes because of where it lives:

```text
sidebar > button
toolbar > button
panel > section
section > group
form > field
modal > actions
main > tile
map > item
calendar > item
```

This can be described by a design-time recipe path when the design or importer needs an address for validation, import/export, or tooling:

```text
app.sidebar.nav.button.hover.icon.color
panel.section.form.field.focus.borderColor
modal.actions.button.default.backgroundColor
```

Those paths compile into full stylesheet CSS with selectors and values resolved to `sys`, minimal `cmpt`, literals derived from authoring `ref`, or literal recipe mechanics before runtime. They are not runtime tokens, and authoring `ref` does not survive as a runtime custom-property layer.

Traits map to known class-backed element behavior and are declared as `-[trait]` on a node, such as `button-withacbg.backgroundColor`. Larger visual treatment decisions belong in the stylesheet selected by role context.

## Common Choices

Use this when deciding between nearby values:

| Need                                                           | Use                                           |
| -------------------------------------------------------------- | --------------------------------------------- |
| Whole application shell                                        | `app`                                         |
| Layout-owned shared header/work-area/footer boundary           | `frame` (verify runtime/layout support above) |
| Primary document/work area                                     | `main`                                        |
| Navigation region                                              | `nav`                                         |
| Auxiliary work surface for a distinct task or context          | `panel`                                       |
| Anchored transient surface                                     | `type: "popup"`                               |
| Compact tooltip/completion surface                             | `tooltip`                                     |
| Blocking centered overlay                                      | `modal`                                       |
| Cohesive content region inside a tile, card, panel, or sidebar | `section`                                     |
| Related, same-purpose content or controls                      | `group`                                       |
| One data-editing workflow or model                             | `form`                                        |
| One labelled compound logical value                            | `field`                                       |
| Form/dialog button row                                         | `actions`                                     |
| Repeated peer collection                                       | `list`                                        |
| Collection peer or coordinate-positioned child                 | `item`                                        |
| Dashboard/bento grid unit                                      | `tile`                                        |
| App, section, panel, card, or tile title                       | `title`                                       |
| Compact badge/chip/status                                      | matching badge, tag, or tags element type     |
| Portable content object                                        | `type: "card"`                                |
| Rendered Markdown document root                                | `markdown` (assigned by `jamd` / `jaml.md()`) |
| Rendered JSON tree root                                        | `json` (assigned by `jaml.json()`)            |

`main` owns the application's primary work area. `section` owns a cohesive content region within a tile, card, panel, or sidebar.

## Runtime Stylize, Variant, And Style Plugins

Runtime `stylize` and `Styles.group.*` describe complementary parts of composition.

-   Runtime `stylize: "sidebar"` names an element's presentation role.
-   Runtime `stylize: "group"` identifies related, same-purpose content or controls. Its built-in `variant: "inset"` (`jam-variant="inset"`) frames a vertical stack of controls on a subtle lower surface with a rounded border and zero gap, pairing cleanly with `Styles.group.divider` to separate rows.
-   Runtime `stylize: "markdown"` and `stylize: "json"` identify framework-rendered content roots.
-   Runtime `stylize: "item"` identifies a peer child whose list, map, or calendar parent supplies its context.
-   Native `variant: "legend"` keeps the `list` role and selects an alternate recipe exposed through `jam-variant="legend"`; `stylize: "list-legend"` is its compact equivalent.
-   `Styles.group.bento`, `gridline`, `stripy`, and `divider` select child arrangement and presentation.

The `group` role and a `Styles.group.*` plugin can be used together: the role exposes responsibility, while the plugin selects an arrangement. Theme authors use variant selectors for alternate styles of the same role. A descriptive variant remains a role refinement. Group plugins may be selected directly by a page author or attached to role/variant selectors through the framework or theme `styles` map.
