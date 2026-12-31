# table

[中文](table.zh.md)

**Class:** `TomatoTable` · **Type:** `"table"` · **Extends:** `AbstractOptionElement`

A feature-rich data table with column headers, sorting, filtering, frozen columns, row selection (radio/checkbox), drag-to-select rows, hover indicators, and custom cell rendering.

| Type shorthand      | Selection behavior               |
| ------------------- | -------------------------------- |
| `"table"` (default) | No row selection                 |
| `"table-radio"`     | Single-row selection via radio   |
| `"table-checkbox"`  | Multi-row selection via checkbox |

---

## JAML usage

```json jaml-playground
{
    "type": "table",
    "cap": "Users",
    "data": [
        { "name": "Alice", "role": "Admin", "score": 98 },
        { "name": "Bob", "role": "User", "score": 72 },
        { "name": "Charlie", "role": "User", "score": 85 }
    ]
}
```

### Theme style variant

Set `variant: "standard"` when the application wants the active theme to define the table's presentation and recipe behaviors. It selects the theme's `table-standard` recipe. The built-in recipe supplies an accent header, pill row numbers, gridlines, alternating row fills, and hover highlighting. A theme can replace that recipe and choose which treatments to provide (for example elevated headers, plain row numbers, `neck: 'none'` gridlines, or a row `hovermarker`). Because `table-standard` owns those presentation plugins, do not also stack `table.stripy`, `table.gridline`, `table.thead.*`, `table.showrownum`, `table.hoverhighlight`, or `table.hovermarker` on a `variant: "standard"` table—doing so overrides the theme's choices and can collide with a theme's own hover marker. Keep only sizing or scrolling plugins such as `table.stretchrow`, `table.xscrollable`, or `table.fixedrowheight` when needed. The table's `type`, column definitions, and data still configure selection, sorting, filtering, and row identity.

For an application-owned recipe, start with the base table and compose the corresponding [table styles](../Styles/table-style.md) explicitly. Theme authors can compare [header, row-number, and neck treatments](../Theme/authoring.md#verify-native-recipes) when defining the recipe.

```json
{ "type": "table", "variant": "standard", "data": [{ "name": "Alice" }] }
```

See [Theme Style Variants](../Theme/theme.md#theme-style-variants).

---

## Params

Inherits all params from [AbstractOptionElement](./JAM-UI.md#section-3--abstractoptionelement).

| Param                            | Type                                           | Default                        | Description                                                                                                                                                  |
| -------------------------------- | ---------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `theads` / `dataDef` / `columns` | `ThOption[]`                                   | auto-detected                  | Column header definitions. Auto-detected from data keys if not provided. See column config below.                                                            |
| `click2Check`                    | `boolean`                                      | `false`                        | Clicking a row selects it (same as clicking the row's checkbox/radio).                                                                                       |
| `valueIndex`                     | `number`                                       | `-1`                           | Column index to use as the row value. `-1` uses the whole row.                                                                                               |
| `freezeLeft`                     | `number`                                       | `0`                            | Number of columns to freeze on the left (sticky positioning).                                                                                                |
| `freezeRight`                    | `number`                                       | `0`                            | Number of columns to freeze on the right (sticky positioning).                                                                                               |
| `cellMerges`                     | `TableCellMerge[]`                             | `[]`                           | Declared rectangular cell merges. See [worksheet geometry](#worksheet-geometry).                                                                             |
| `startRow`                       | `number`                                       | `1`                            | Starting row number for paginated display. Setting this auto-enables `paginated`.                                                                            |
| `hoveringRow`                    | `number`                                       | —                              | Get/set the currently hovered row index.                                                                                                                     |
| `hoveringCol`                    | `number`                                       | —                              | Get/set the currently hovered column index.                                                                                                                  |
| `rowHolder`                      | `HTMLElement \| string`                        | —                              | Custom element injected as a row background/holder.                                                                                                          |
| `colHolder`                      | `HTMLElement \| string`                        | —                              | Custom element injected as a column background/holder.                                                                                                       |
| `rowDecor`                       | `HTMLElement \| string`                        | —                              | Row decoration element (e.g. highlight bar).                                                                                                                 |
| `colDecor`                       | `HTMLElement \| string`                        | —                              | Column decoration element.                                                                                                                                   |
| `widthAdjustLimit`               | `number`                                       | `20`                           | Minimum column width (px) for user drag-to-resize.                                                                                                           |
| `selectAllLabel`                 | `string \| (() => string)`                     | Translated `options.selectAll` | Accessible label for the header select-all switch in `table-checkbox`.                                                                                       |
| `rowSelectLabel`                 | `string \| ((row, rowNumber, pKey) => string)` | Translated `table.selectRow`   | Accessible label for each row's selection switch in `table-checkbox` / `table-radio`.                                                                        |
| `deferRender`                    | `boolean`                                      | `false`                        | Opt in to viewport-deferred rendering until viewport approach, printing, `hydrate()`, or `prepareForPrint()`. See [deferred rendering](#deferred-rendering). |

Both label callbacks receive the table as `this`. The header callback takes no arguments. The row callback receives the row data, its displayed one-based row number (including the pagination offset), and its row key. An empty label uses the translated default.

Built-in column sort buttons expose localized accessible names combining the column caption and sort direction (for example `Model · Sort ascending`), and update automatically when the locale changes.

### Worksheet geometry

Use `table.fixedrowheight(height:2rem;freezeTop:1)` for a bounded worksheet viewport with its first data row pinned. Combine it with `table.xscrollable(freezeLeft:1)` to also pin the first visible column. Frozen rows are counted in displayed order. Frozen columns count only visible columns. A merge spanning both frozen column bands follows the left band.

Each `cellMerges` record specifies `{ row, column, rowSpan, columnSpan }`. `row` is the top-left source row's primary key, or its zero-based data index when the table has no key columns. Define a key column to keep row identity through data replacement and removal. `column` is its zero-based `dataDef` index. The spans count source rows and columns, including hidden columns. The table captures the source membership when a rectangle is first resolvable. A rectangle renders while its visible members stay contiguous and ordered with the original anchor first. Filtering interior members compresses the rectangle. Removing a keyed member or hiding its anchor retires the visible merge until the members are present in order again. Assign new declarations when loading a new sheet. If declarations overlap, the first eligible rectangle wins.

```json jaml-playground
{
    "type": "table",
    "style": { "height": "12rem" },
    "styles": ["table.gridline", "table.xscrollable(freezeLeft:1)", "table.fixedrowheight(height:2rem;freezeTop:1;animation:false)"],
    "dataDef": [
        { "cap": "A", "width": "6rem" },
        { "cap": "B", "width": "8rem" },
        { "cap": "C", "width": "8rem" }
    ],
    "data": [
        ["A1", "B1:C2", "C1"],
        ["A2", "B2", "C2"],
        ["A3", "B3", "C3"]
    ],
    "cellMerges": [{ "row": 0, "column": 1, "rowSpan": 2, "columnSpan": 2 }]
}
```

Use `locateTd` for the source value and `resolveCell` for the displayed cell. A covered coordinate resolves to its merge anchor. `await revealCell(row, column)` renders the anchor if the scroll window needs it and scrolls the table body around frozen tracks. It returns the visible cell, or `undefined` if the coordinate is unavailable. The worksheet owns cell selection and keyboard navigation and can use the returned cell's `rowspan` and `colspan` to advance past the merged area.

### Row hooks

| Hook          | Signature                                      | Description                                                            |
| ------------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| `ontdbuild`   | `(td: TomatoTd) => void`                       | Called when a cell DOM is built — use to customize cell content/style. |
| `ontdclick`   | `(td: TomatoTd) => void`                       | Called when any cell is clicked.                                       |
| `onrowclick`  | `(rowValue: any[]) => void`                    | Called when a row is clicked. Receives the row data array.             |
| `onsortclick` | `(th: TomatoTh, asc: boolean \| null) => void` | Called when a column sort header is clicked.                           |

---

## Column headers (`ThOption`)

Columns are defined via the `theads` param, or auto-detected from data keys when theads is not provided.

| Field         | Type                   | Default                                                                                         | Description                                                                                                                                                                   |
| ------------- | ---------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cap`         | `string`               | —                                                                                               | Column header label text.                                                                                                                                                     |
| `key`         | `string`               | —                                                                                               | Data key to read from each row object when data is an array of objects.                                                                                                       |
| `width`       | `string`               | —                                                                                               | Column width (CSS value, e.g. `'120px'`, `'2fr'`, `'minmax(80px, auto)'`).                                                                                                    |
| `align`       | `string`               | Unset (`number`/`percent`: `'right'`; `zestTable` text: `'left'`; raw `table` text: `'center'`) | Body cell alignment: `'left'`, `'center'`, `'right'`. Column headers stay centered across standard `table`, `zestTable`, and Markdown tables (`variant: 'presentation'` slide tables align headers with the column). See [Column alignment](#column-alignment). |
| `type`        | `string`               | `'text'`                                                                                        | Cell content type: `'text'`, `'number'`, `'datetime'`, or a JAM-UI element type for custom cell rendering.                                                                    |
| `sortable`    | `boolean`              | `true`                                                                                          | Show sort buttons in the column header.                                                                                                                                       |
| `sort`        | `string`               | `'none'`                                                                                        | Initial sort direction: `'none'`, `'ascend'`, `'descend'`.                                                                                                                    |
| `sortMethod`  | `Function`             | —                                                                                               | Custom sort comparator function.                                                                                                                                              |
| `filterable`  | `boolean`              | `false`                                                                                         | Enable filter dropdown in the column header. Its choices are the `menu` labels when present, otherwise the column's distinct cell values.                                     |
| `mergable`    | `boolean \| 'noLimit'` | `false`                                                                                         | Merge cells with identical consecutive values in this column.                                                                                                                 |
| `isKey`       | `boolean`              | `false`                                                                                         | Mark this column as the primary key (used for row identity tracking).                                                                                                         |
| `showAtWidth` | `number`               | —                                                                                               | Hide column when the table is narrower than this value (in px).                                                                                                               |
| `formatter`   | `Function`             | —                                                                                               | Transform cell value for display. Can return a string or a JAML element option object via `jame()` to render interactive components (e.g. `jame({ type: 'checkbox', ... })`). |
| `menu`        | `Dictionary`           | —                                                                                               | Map raw values to display labels (value-to-label mapping).                                                                                                                    |
| `hidden`      | `boolean`              | `false`                                                                                         | Hide the column entirely.                                                                                                                                                     |
| `hide`        | `boolean`              | `false`                                                                                         | Alias for hidden.                                                                                                                                                             |
| `order`       | `number`               | —                                                                                               | Column display order index.                                                                                                                                                   |

### Column alignment

Always align body cells by data semantics and set `align` explicitly on every `dataDef` column (column headers stay centered across standard `table`, `zestTable`, and Markdown tables; only `variant: 'presentation'` slide tables align `.jam-th` headers with column alignment):

| Column content                                                                         | `align`                                                   | Examples & notes                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text, names, identifiers, paths, CLI commands, code, descriptions, prose               | `'left'`                                                  | `Script`, `Command`, `Purpose`, `Store`, `Owner`, `Endpoint`. Never center multi-word or wrapping cells.                                                                                                                              |
| Quantities, currency, percentages, counts, durations, deltas                           | `'right'`                                                 | `Revenue`, `Orders`, `Share`, `Latency`, `Δ`. `number`, `indicator-number`, `percent`, and `indicator-percent` default to `'right'`; string-formatted metrics (`"$42k"`, `"184 ms"`, `"98.4%"`) must set `align: 'right'` explicitly. |
| Short uniform tokens, status pills/badges, icons, booleans/switches, single-char codes | `'center'`                                                | `Status`, `Tier`, `Active` switch, `US`/`EU`, `✓`/`—`. Use `'center'` only when values are short and uniform in width.                                                                                                                |
| Dates & timestamps                                                                     | `'left'` (or `'right'` for fixed-width tabular ISO/times) | Prose dates (`Oct 19, 2026`) → `'left'`; fixed-width ISO (`2026-12-14`) → `'left'` or `'right'`, never `'center'` when lengths vary.                                                                                                  |

`zestTable` defaults unset text columns to `'left'` so conversational tables stay scannable even when `align` is omitted, while raw `table` keeps its centered default for legacy compatibility. Tree-leading columns keep their own indented left presentation.

---

## dataDef as JAML

Each entry in `dataDef` (a `ThOption`) serves dual purpose: column header configuration and JAML cell construction options. The table separates control keys used for the column header from the remaining keys, which are forwarded as JAML element parameters to each cell in that column.

**Control keys** (extracted from `ThOption` and used for column header behavior):

`type`, `width`, `align`, `sort`, `sortable`, `sortPriority`, `mergable`, `filterable`, `filter`, `menu`, `key`, `colIdx`, `order`, `showAtWidth`, `ontdbuild`, `table`, `value`, `id`, `styles`

**Forwarded params** (everything else in the `ThOption` is passed to each cell's DOM element):

When `type` is a JAM-UI element type (e.g. `"indicator"`, `"switch"`, `"checkbox"`, `"button"`, `"progress"`), every cell in that column is constructed as that element type. The remaining keys from the `dataDef` entry are set as params on that element via `ElementFactory`. This enables rich interactive columns without custom rendering logic.

```javascript jaml-playground
export default {
    type: 'table',
    cap: 'Rich Columns',
    dataDef: [
        { cap: 'Name', key: 'name' },
        {
            cap: 'Active',
            key: 'active',
            type: 'switch',
            onvaluechange: function (value) {
                // each cell is a <jam-switch> element
                // `this` refers to the switch element
                console.log('Toggled:', value, 'at row:', this.jamtd.pKey);
            }
        },
        {
            cap: 'Status',
            key: 'status',
            type: 'indicator',
            styles: ['indicator.circle', 'color.stateMap({colors:{good:"green",bad:"red"}})'],
            valueStates: {
                good: (value) => value === 'good',
                bad: (value) => value === 'bad'
            }
        }
    ],
    data: [
        { name: 'Alice', active: true, status: 'good' },
        { name: 'Bob', active: false, status: 'bad' }
    ]
};
```

In the example above:

-   The `Active` column uses `type: 'switch'`, so each cell is a `<jam-switch>`. The `onvaluechange` handler and any other non-control params are forwarded to the switch element.
-   The `Status` column uses `type: 'indicator'`, so each cell is a `<jam-indicator>`. `valueStates` derives `good` or `bad` from the cell value, and the `color.stateMap` style maps that state to the indicator's accent color.

### formatter returning JAML elements

The `formatter` function in a `ThOption` can return not just a string label, but a full JAML element option object via `jame()`. This allows cell values to be rendered as interactive components dynamically.

```javascript jaml-playground
export default {
    type: 'table',
    cap: 'Actions',
    dataDef: [
        { cap: 'Name', key: 'name' },
        {
            cap: 'Actions',
            key: 'actions',
            formatter: function (value, rowData) {
                // Return a JAML element option, not just a string
                return jame({
                    type: 'checkbox',
                    cap: value,
                    onvaluechange: function () {
                        console.log('Row:', this.jamtd.pKey, 'Action:', value);
                    }
                });
            }
        }
    ],
    data: [
        { name: 'Alice', actions: 'Approve' },
        { name: 'Bob', actions: 'Review' }
    ]
};
```

### Reusing cell DOM elements in keyed formatters

In a keyed table (`isKey: true`), column `formatter(value)` runs with `this` bound to the cell element. When a formatter returns the exact same DOM `Element` already mounted in the cell's value slot, slot assignment preserves that node in place rather than detaching and recreating it. Keeping the same element preserves keyboard focus, pointer hover state, active tooltips, and nested child JAML views across row updates.

Store per-cell child views in a `WeakMap` keyed by `this` (the cell element), update the child model's `vars` in place when presentation fields change, and dispose the child model when it is replaced or when the cell is destroyed:

```javascript
const cellViews = new WeakMap();

const fileColumn = {
    key: 'item',
    cap: 'File',
    formatter(item) {
        const _existing = this && typeof this === 'object' ? cellViews.get(this) : undefined;
        if (_existing && _existing.id === item.id) {
            _existing.model.vars.label = item.label;
            _existing.model.vars.status = item.status;
            return _existing.model.element;
        }
        _existing?.dispose();
        let _disposed = false;
        let _model;
        const _dispose = () => {
            if (_disposed) {
                return;
            }
            _disposed = true;
            _model?.destroy();
        };
        _model = jaml(document.createElement('div'), {
            type: 'container',
            vars: { label: null, status: null },
            oninit() {
                this.vars.label = item.label;
                this.vars.status = item.status;
            },
            ondestroy() {
                _dispose();
            },
            components: [
                { type: 'label', cap: jaml.var('label', (text) => document.createTextNode(String(text ?? ''))) },
                { type: 'label', cap: jaml.var('status', (text) => document.createTextNode(String(text ?? ''))) }
            ]
        });
        if (this && typeof this === 'object') {
            cellViews.set(this, { id: item.id, model: _model, dispose: _dispose });
        }
        return _model.element;
    }
};
```

Keyed updates also skip re-applying unchanged retained cells whose value and descriptor parameters did not change, and swap outgoing and incoming row DOM atomically during redraw so nearby scroll containers and hovered tooltips remain stable.

### Using `ontdbuild` for custom cell setup

The column and table `ontdbuild(td)` callbacks run when a cell's DOM is first constructed; they do not rerun for retained cells on data updates. Read `td.value` for the incoming value and `td.dom` for the element with its row accessors. For initial and subsequent row highlighting, see [Whole-row styling from a cell value](#whole-row-styling-from-a-cell-value).

### Row holder and decor selectors

The table adds `.jam-row-holder` to each row holder it creates and `.jam-row-decor` to each row decor element. Use these classes in the table's `descStyles` to target the corresponding presentation layer. Configure `rowHolder: jaml.element()` when a holder is needed; a selector does not create one. Tree rows share these classes, so keep table-specific rules in that table's `descStyles` rather than a global stylesheet.

For a constant treatment on every holder, no status class or cell hook is needed:

```javascript
rowHolder: jaml.element(),
descStyles: {
    '.jam-row-holder': ['background.gradient.corner(deg:160)']
}
```

For status-dependent styling, toggle an app-owned class on the appropriate element and combine it with the framework class: `.jam-row-holder.row-alert` or `.jam-row-decor.row-alert`. The two classes must be on the same element; a space would select a descendant instead. `.jam-row-holder` and `.row-alert` each contribute one class to specificity; combining them contributes two, increasing specificity while identifying the intended layer. This does not guarantee precedence over every native or application rule.

Use the holder for row backgrounds. The decor also carries native presentation such as hover feedback and selection controls. Keep native selection state intact on both; use an app-owned class for business status. The following example demonstrates the qualified holder selector.

### Whole-row styling from a cell value

For a background or highlight spanning a whole row, put the reusable style in the table's `descStyles` and toggle a class on its `rowHolder`. Use the status column's `ontdbuild(td)` for initial presentation and its element's `onvaluechange(value, oldValue)` for later value changes. Selection and hover remain table-owned; the custom class can coexist with them.

This example applies [`background.gradient.corner`](../Styles/common/background.md#gradientcorner) to rows whose Status value is `alert`. A stable key retains existing cells when data changes. The buttons append a row and update an existing row without rebuilding its cells.

```javascript jaml-playground
let nextRow = 3;

function paintStatus(element, value) {
    element.rowHolder?.classList.toggle('row-alert', value === 'alert');
}

export default {
    type: 'container',
    styles: ['css(display:flex;flex-direction:column;gap:1rem)'],
    components: [
        {
            type: 'wrapper',
            styles: ['css(display:flex;flex-wrap:wrap;gap:0.5rem)'],
            components: [
                {
                    type: 'button',
                    cap: 'Add alert row',
                    onclick() {
                        const _id = `task-${nextRow++}`;
                        document.getElementById('row-status-table').addARow({ id: _id, name: _id, status: 'alert' });
                    }
                },
                {
                    type: 'button',
                    cap: 'Clear Alpha alert',
                    onclick() {
                        document.getElementById('row-status-table').setRow('alpha', { name: 'Alpha', status: 'normal' });
                    }
                },
                {
                    type: 'button',
                    cap: 'Alert Alpha',
                    onclick() {
                        document.getElementById('row-status-table').setRow('alpha', { name: 'Alpha', status: 'alert' });
                    }
                }
            ]
        },
        {
            type: 'table-checkbox',
            id: 'row-status-table',
            cap: 'Status highlights',
            valueIndex: 0,
            styles: ['css(width:100%;height:18rem)'],
            rowHolder: jaml.element(),
            descStyles: {
                '.jam-row-holder.row-alert': ['background.gradient.corner(deg:160)']
            },
            dataDef: [
                { key: 'id', cap: 'ID', isKey: true, hide: true },
                { key: 'name', cap: 'Name', type: 'text' },
                {
                    key: 'status',
                    cap: 'Status',
                    type: 'input',
                    readOnly: true,
                    ontdbuild(td) {
                        paintStatus(td.dom, td.value);
                    },
                    onvaluechange(value) {
                        paintStatus(this, value);
                    }
                }
            ],
            data: [
                { id: 'alpha', name: 'Alpha', status: 'alert' },
                { id: 'beta', name: 'Beta', status: 'normal' }
            ]
        }
    ]
};
```

#### Hook timing and limits

-   The column's `ontdbuild(td)` runs before the table's `ontdbuild(td)`. Both precede application of the initial row value. Read `td.value` in build hooks: the element's value may not have been applied yet. `td.dom.rowHolder` already exists when a configured holder is built before the cell, but may not yet be connected.
-   Inside `onvaluechange`, `this` is the cell element; use `this.jamtd`, `this.rowHolder` and `this.rowData`. Use a normal function/method when you need that receiver. `rowData` names follow column `cap || name || key`, so this example exposes `rowData.Status`, not `rowData.status`.
-   A same-key data update retains existing cells and does not repeat their build hooks. Changed effective values notify; equal values, changes to another column, and descriptor-only changes do not necessarily notify this cell. A class derived from the cell's value fits this pattern; a class intended to mirror every `rowProfile` transition does not.
-   Lazy cells receive the latest value when first built. Returning retained cells do not repeat build/value hooks merely because they re-enter the viewport. A hidden or never-built status cell cannot initialize a holder class through its own hook until it is built; choose a rendered column for this recipe. Sorting/filtering preserves keyed identity; unkeyed full replacement rebuilds it.
-   Avoid using the holder's `.state` for the business status: native selection writes `checked`/`default` there. A separate class preserves both presentations. `td.state` is the table's current row profile; it can report `checked` instead of `updated` for a selected row.
-   Keep the class toggle idempotent and handle both activation and removal. Do not accumulate styles or install a listener on every value notification. No extra listener cleanup is needed for the class-only recipe.

#### Editable cells: choose the writeback owner

Changing a cell element's value fires its handler but does **not** automatically update the table's cell model. For a cell-only edit, replace the example's Status column handler with the following and set `readOnly: false`:

```javascript
onvaluechange(value) {
    this.jamtd.value = value;
    this.rowHolder?.classList.toggle('row-alert', value === 'alert');
}
```

Assigning `td.value` updates the model and applies it back to the element; assigning the same effective value does not emit another value-change notification. This is cell writeback, not a table row transaction: it does not recompute the row profile or run table-level filtering/sorting/selection reconciliation. Use `table.setRow(pKey, row)` when those operations are required, passing the complete intended row values: omitted non-key cells are cleared. Application persistence remains separate.

For programmatic table updates, use `setRow` or `data` as in the first example. The value handler then observes incoming row data and reconciled selection. Do not treat every value notification as a user edit or an instruction to save remotely.

### Column-level `styles`

The `styles` property on a `ThOption` registers a scoped stylesheet class for that column. Cells in the column receive a `cid-{colIdx}` class. This is processed by `registerExternalStyles('childStyles', ...)` in the table constructor.

---

## `rowProfile` — row states

`table.rowProfile` is a `Map<PKey, RowState>` tracking transient data/selection state per row key. Data commits recompute change status; selection can replace it with `checked` or `indeterminate`. It is not an independent business-status store, and changing the map directly does not synchronize selection values, events or presentation. See the [value-driven row styling recipe](#whole-row-styling-from-a-cell-value).

| RowState          | Description                                               |
| ----------------- | --------------------------------------------------------- |
| `'default'`       | Normal, unmodified row                                    |
| `'new'`           | Row added during data update                              |
| `'expired'`       | Cell-state fallback when its row key is no longer present |
| `'updated'`       | Row value changed during data update                      |
| `'checked'`       | Row is selected (checkbox/radio)                          |
| `'indeterminate'` | Checkbox hierarchy is partially selected                  |

---

## Slots

| Slot    | Binder          | Description                                                                                                                                               |
| ------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label` | —               | Table title area (icon + cap) via `Templates.label`.                                                                                                      |
| `thead` | —               | Column header row. Auto-populated from `theads`.                                                                                                          |
| `tneck` | —               | Slot between thead and tbody (for custom filter rows, etc.). Styled by `table.gridline(neck:...)`.                                                        |
| `tbody` | default, binder | Table body. Auto-populated from `data`.                                                                                                                   |
| `tfoot` | —               | Table footer bar below tbody (e.g. summary counts or batch selection actions). With `table.gridline`, the join follows `neck` unless you specify `ankle`. |

---

## Instance methods

### Data & display

| Method                          | Description                                                                                                                                                                                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `table.redraw()`                | Rebuild thead and tbody from current data/theads. Coalesced per microtask; returns `Promise<void>` (no-op while deferred).                                                                                                                           |
| `table.clear(theadOnly?)`       | Clear rows, data, headers, expansion, filters and sort state. `true` retains only the `tneck` and `tfoot` slot contents; it still clears rows and data. This structural operation does not honor the inherited `clearable: false` value-reset guard. |
| `table.recalculateSize()`       | Coalesce and schedule native column sizing on the next paint frame. The returned promise is not a final-geometry barrier.                                                                                                                            |
| `table.adjustWidth(col, delta)` | Manually adjust a column's width by `delta` pixels.                                                                                                                                                                                                  |
| `table.hydrate()`               | Immediately hydrate a `deferRender` table, rendering headers and body and emitting `'hydrate'`. Returns `Promise<void>`.                                                                                                                             |
| `table.prepareForPrint()`       | Hydrate if deferred and await pending/in-flight redraws, column sizing, and scheduled `adjustWidth` / horizontal-scroll width writes before printing. Returns `Promise<void>`.                                                                       |

### Row/column access

| Method                            | Description                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `table.getRow(pKey)`              | Get all cells (`TomatoTd[]`) for a row by primary key.                            |
| `table.getDrawedRow(pKey)`        | Get only rendered cells for a row.                                                |
| `table.getColumn(colIdx)`         | Get all cells for a column by index.                                              |
| `table.getDrawedColumn(colIdx)`   | Get only rendered cells for a column.                                             |
| `table.locateTd(pKey, colIdx)`    | Find a specific cell element by row key and column index.                         |
| `table.resolveCell(pKey, colIdx)` | Find the displayed merge anchor or the ordinary source cell for that coordinate.  |
| `table.revealCell(pKey, colIdx)`  | Return a promise for the displayed cell after revealing it within the table body. |

### Selection

| Method                                             | Description                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `table.getCheckedRows()`                           | Get full row data for all checked rows.                                                                                                          |
| `table.getCheckedValue()`                          | Get the values of checked rows (based on `valueIndex`).                                                                                          |
| `table.setCheckedRows(pKeys)`                      | Programmatically set which rows are checked by primary key.                                                                                      |
| `table.toggleCheckRow(pKey, force?, updateValue?)` | Toggle check state of a specific row. `updateValue` defaults to `false`; pass `true` to synchronize the input value and its change notification. |

### Sorting & filtering

| Method                    | Description                                                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `table.sortTable(th?)`    | Sort by a column. If no `th` is passed, re-applies current sorters.                                                                                                                                                                  |
| `table.filter(condition)` | Apply a `(value, row) => boolean` callback. Without a column, `value` is `undefined` and `row` is the array of cell values. Use `filter(colIdx, condition)` to receive that column's value, or pass a `Map<number, FilterCallback>`. |
| `table.resetFilter()`     | Clear all active filters.                                                                                                                                                                                                            |

---

## Table cell API

### Accessors bound to cell DOM elements

When cells are built via `ElementFactory` based on the column `type`, the following accessors are bound to each cell's DOM element via `Object.defineProperties` (see `TomatoTh.bindMethods`, lines 391-436). Inside element callbacks (`onvaluechange`, `formatter`, `onclick`, etc.), these are accessible as `this.col(...)`, `this.rowData`, etc.

| Property           | Type          | Description                                                                                                                                         |
| ------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `this.jamtd`       | `TomatoTd`    | The current table cell data object. Provides access to `value`, `pKey`, `colIdx`, `th`, `table`, `row`, `col`, `dom`, and other cell properties.    |
| `this.col(colIdx)` | `function`    | Get the value from another column in the **same row** by column index. Example: `this.col(0)` returns the first column's value.                     |
| `this.row(pKey)`   | `function`    | Get the value from another row in the **same column** by primary key. Example: `this.row(2)` returns this column's value for the row with pKey `2`. |
| `this.params`      | `Dictionary`  | The column's full `ThOption` params (all keys from the `dataDef` entry excluding control keys).                                                     |
| `this.rowData`     | `Dictionary`  | The current row's cell values, named by column caption, otherwise name, otherwise key. These names may differ from input record keys.               |
| `this.colHolder`   | `HTMLElement` | The column holder element (background/styling element injected behind this column).                                                                 |
| `this.colDecor`    | `HTMLElement` | The column decor element (e.g. a highlight bar at the column edge).                                                                                 |
| `this.rowHolder`   | `HTMLElement` | The row holder element (background/styling element injected behind this row).                                                                       |
| `this.rowDecor`    | `HTMLElement` | The row decor element (e.g. a highlight bar at the row edge).                                                                                       |
| `this.cmpt`        | `Component`   | The JAML `Component` that built the table (useful for creating scoped stylesheets).                                                                 |
| `this.model`       | `Model`       | The root JAML `Model` instance.                                                                                                                     |

### TomatoTd properties

Each cell is a `TomatoTd` instance, accessible via `this.jamtd` or the return value of methods like `table.locateTd()`. Key properties:

| Property                | Type          | Description                                                                                                                           |
| ----------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `td.value`              | `any`         | Get or set the cell's displayed value. Setting triggers DOM update via `setParams()`.                                                 |
| `td.pKey` / `td.rowIdx` | `PKey`        | The row's primary key — a numeric index by default, or a composite string key when `isKey` columns are defined.                       |
| `td.colIdx`             | `number`      | The column's index in the original `dataDef` array.                                                                                   |
| `td.th`                 | `TomatoTh`    | The column header object for this cell's column.                                                                                      |
| `td.table`              | `TomatoTable` | The parent table instance.                                                                                                            |
| `td.checked`            | `boolean`     | Get or set whether the row is checked (for checkbox/radio tables).                                                                    |
| `td.row`                | `number`      | Visual row position (1-based, after filtering and sorting).                                                                           |
| `td.col`                | `number`      | Visual column position (1-based, after column reordering and hiding).                                                                 |
| `td.rowspan`            | `number`      | Row span for merged cells.                                                                                                            |
| `td.colspan`            | `number`      | Column span for merged cells.                                                                                                         |
| `td.dom`                | `HTMLElement` | The cell's DOM element.                                                                                                               |
| `td.dom.rowHolder`      | `HTMLElement` | The row holder element for this cell.                                                                                                 |
| `td.dom.rowDecor`       | `HTMLElement` | The row decor element for this cell.                                                                                                  |
| `td.state`              | `RowState`    | The row's current data/selection state from `table.rowProfile`, including `indeterminate`; see [row states](#rowprofile--row-states). |
| `td.mergedWithUpper`    | `boolean`     | Whether this cell is merged with the cell above it (used by `mergable`).                                                              |
| `td.upperTd`            | `TomatoTd`    | The cell directly above this one in the same column (for merge traversal).                                                            |
| `td.lowerTd`            | `TomatoTd`    | The cell directly below this one in the same column.                                                                                  |
| `td.leftTd`             | `TomatoTd`    | The cell to the left in the same row.                                                                                                 |
| `td.rightTd`            | `TomatoTd`    | The cell to the right in the same row.                                                                                                |
| `td.mergedWith`         | `TomatoTd[]`  | Array of all `TomatoTd` instances in the same merged block (includes this cell).                                                      |

### Additional table properties

| Property                 | Type         | Description                                                                                             |
| ------------------------ | ------------ | ------------------------------------------------------------------------------------------------------- |
| `table.rowTotal`         | `number`     | Total number of visible (non-filtered, non-excluded) rows.                                              |
| `table.sortedPKeys`      | `PKey[]`     | Array of all row primary keys in current sort order.                                                    |
| `table.pKeys2Draw`       | `PKey[]`     | Array of row keys currently visible after filtering and sort.                                           |
| `table.th2Draw`          | `TomatoTh[]` | Array of column headers currently visible (not hidden, sorted by `order`).                              |
| `table.colIndices2Draw`  | `number[]`   | Indices of currently visible columns in draw order.                                                     |
| `table.isRenderDeferred` | `boolean`    | Read-only flag: `true` while `deferRender` is holding header and cell DOM construction until hydration. |

---

## Examples

### Typed columns in a reply

`type: 'zestTable'` sets `type: 'table'`, `variant: 'standard'`, `width: '100%'` and `table.stretchrow` so the active theme owns table headers, row numbers, gridlines, striping and hover feedback. Give each column the element that fits its values: `menu` maps codes to labels, `indicator-number` adds a unit, and `progress` with `valueStates` and `color.stateMap` shows a rate with its state.

<!-- generated-reply-demo:table:start -->

````text
```text jamll-content
{ type: 'zestTable', cap: 'Delivery by region', dataDef: [{ key: 'region', cap: 'Region', align: 'left', sort: 'ascend' }, { key: 'tier', cap: 'Tier', align: 'center', filterable: true, menu: { 1: 'Priority', 2: 'Standard' } }, { key: 'orders', cap: 'Orders', align: 'right', type: 'indicator-number', unit: 'orders', styles: ['indicator.capslot.hide', 'indicator.unit.color.accent'] }, { key: 'onTime', cap: 'On time', align: 'right', type: 'progress', width: '8rem', valueStates: { good: 'value>=0.9', watch: 'value>=0.7', late: 'value<0.7' }, styles: ['color.stateMap(good:success;watch:warn;late:error)'] }] }
    | ["North",1,482,0.97]
    | ["Central",1,391,0.88]
    | ["South",2,256,0.64]
    | ["Coastal",2,155,0.92]
```
````

<!-- generated-reply-demo:table:end -->

### Column definitions with sorting and filtering

```javascript jaml-playground
export default {
    type: 'table',
    cap: 'Employees',
    theads: [
        { cap: 'Name', key: 'name', sortable: true },
        { cap: 'Role', key: 'role', filterable: true },
        { cap: 'Score', key: 'score', sortable: true, type: 'number' }
    ],
    data: [
        { name: 'Alice', role: 'Admin', score: 98 },
        { name: 'Bob', role: 'User', score: 72 },
        { name: 'Carol', role: 'Admin', score: 85 }
    ]
};
```

### Row selection with checkbox (drag-to-select)

```json jaml-playground
{
    "type": "table-checkbox",
    "cap": "Select Items",
    "click2Check": true,
    "theads": [
        { "cap": "ID", "key": "id", "isKey": true },
        { "cap": "Name", "key": "name" }
    ],
    "data": [
        { "id": 1, "name": "Alice" },
        { "id": 2, "name": "Bob" },
        { "id": 3, "name": "Carol" }
    ],
    "valueIndex": 0
}
```

### Frozen columns and custom cell styling (ontdbuild)

```javascript jaml-playground
export default {
    type: 'table',
    cap: 'Scoreboard',
    freezeLeft: 1,
    freezeRight: 1,
    theads: [
        { cap: '#', key: 'rank', width: '50px' },
        { cap: 'Name', key: 'name', width: '120px' },
        { cap: 'Score', key: 'score', width: '80px', align: 'right' },
        { cap: 'Status', key: 'status', width: '100px' },
        { cap: 'Actions', key: 'actions', width: '100px' }
    ],
    data: [
        { rank: 1, name: 'Alice', score: 98, status: 'Pass', actions: '...' },
        { rank: 2, name: 'Bob', score: 72, status: 'Retake', actions: '...' }
    ],
    ontdbuild: function (td) {
        if (td.colIdx === 2) {
            const score = td.value;
            if (score >= 90) td.dom.style.color = 'green';
            else if (score < 75) td.dom.style.color = 'red';
        }
    }
};
```

### Merged cells and pagination

```javascript jaml-playground
export default {
    type: 'table',
    cap: 'Orders',
    startRow: 1,
    theads: [
        { cap: 'Category', key: 'cat', mergable: true },
        { cap: 'Item', key: 'item' },
        { cap: 'Price', key: 'price', align: 'right' }
    ],
    data: [
        { cat: 'Electronics', item: 'Laptop', price: 1299 },
        { cat: 'Electronics', item: 'Mouse', price: 29 },
        { cat: 'Books', item: 'Novel', price: 15 },
        { cat: 'Books', item: 'Guide', price: 25 }
    ]
};
```

### Row click handler with custom data

```javascript jaml-playground
export default {
    type: 'table',
    cap: 'Inventory',
    data: [
        { name: 'Widget A', stock: 42, sku: 'W-001' },
        { name: 'Widget B', stock: 15, sku: 'W-002' }
    ],
    onrowclick: function (rowData) {
        console.log('Row clicked:', rowData);
        // rowData is the array of cell values for the clicked row
    }
};
```

---

## Notes

-   Primary keys (`pKeys`) are computed from row indices or from columns marked `isKey` in the theads definition.
-   The `checkAll` switch in the header toggles all visible rows. It appears in `indeterminate` state when a subset of rows is checked.
-   Sorting and filtering are applied cumulatively. Filters use `Map<number, FilterCallback>` by column index.
-   When `mergable` is set on a column, consecutive rows (after sorting) with the same value are visually merged into a single cell.
-   Column widths are user-adjustable via drag handles between headers. `widthAdjustLimit` sets the minimum width in px.
-   The `alternateDraw` hook (from `AbstractElement`) can be assigned for custom rendering strategies (e.g., virtual scrolling).

## Grouped headers

Set `group` on adjacent `dataDef` entries to place them under one shared header. Ungrouped columns span the header rows. Equal adjacent labels merge within each frozen or scrolling section; a frozen-column boundary splits a group.

```json jaml-playground
{
    "type": "table",
    "dataDef": [
        { "key": "name", "cap": "Name" },
        { "key": "load", "cap": "Load", "group": "Operation" },
        { "key": "status", "cap": "Status", "group": "Operation" }
    ],
    "data": [{ "name": "Station A", "load": 72, "status": "Online" }]
}
```

## Row details and nested rows

`onrowdetailbuild(container, pKey)` builds a detail panel on its first expansion. The panel is retained through folding so input state survives reopening, and released when the row is removed. The detail uses the free columns after any cells spanning from earlier rows.

```javascript jaml-playground
export default {
    type: 'table',
    styles: ['table.gridline'],
    dataDef: [
        { key: 'id', cap: 'ID', isKey: true },
        { key: 'name', cap: 'Name' },
        {
            key: 'detail',
            cap: 'Details',
            type: 'wrapper',
            components: [{ usage: 'toggleRowDetail' }]
        }
    ],
    data: [{ id: 'station-a', name: 'Station A' }],
    onrowdetailbuild(container, pKey) {
        jam.render(container, {
            type: 'input-textarea',
            cap: `Notes for ${pKey}`,
            rows: 3
        });
    }
};
```

Object rows can contain a `children` array. Define stable primary keys with `isKey`, and place a `toggleRowChildren` or `toggleRowChildrenIcon` usage in the node column. Sorting keeps descendants under their parents. Filtering reveals matching descendants with their ancestors; expansion is held while filters are active.

| Method / event                                                    | Description                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `canExpandRow(pKey)`                                              | Whether a visible row has a detail builder and free columns for its panel |
| `isRowExpanded(pKey)` / `toggleRowDetail(pKey, force?)`           | Inspect or change detail expansion; toggle returns the resulting state    |
| `getRowDetail(pKey)`                                              | Get the retained lazy detail object, if created                           |
| `hasExpandedRowDetails`                                           | Whether a visible detail panel is expanded                                |
| `hasRowChildren(pKey)` / `getRowLevel(pKey)`                      | Inspect the hierarchy; root level is zero                                 |
| `isRowChildrenExpanded(pKey)` / `toggleRowChildren(pKey, force?)` | Inspect or change descendant visibility                                   |
| `rowdetailchange` / `rowchildrenchange`                           | Events with `{ pKey, expanded }` in `event.detail`                        |
| `getCheckedOptions()`                                             | Selected rows as arrays of `{ name, value }` cell options                 |
| `getCheckedDoms()`                                                | Selected rows' rendered cell DOMs                                         |

`table.fixedrowheight` temporarily renders the full visible body while details are expanded, allowing panels to use their natural height. Virtual scrolling resumes when all visible detail panels are folded. It also refreshes `rem`-based row heights and tree row gaps live when root font size changes. Grid lines, stripes, and bento styling also apply to detail panels.

## Deferred rendering

Set `deferRender: true` to defer header and cell DOM construction on offscreen tables until they approach the viewport (Markdown tables enable this automatically outside `printMode`).

-   While deferred (`table.isRenderDeferred === true`, host class `jam-table-deferred`), `<jam-table>` keeps its DOM identity, `theads`, row model (`data`, `pKeys`, `addRows`, `setRow`), and an estimated minimum height (`--jam-deferred-height`), while skipping header/cell DOM creation, resize observation, and column sizing.
-   Hydration runs when the host approaches the document viewport (`IntersectionObserver` with `rootMargin: '600px 0px'`), on `beforeprint`, when `deferRender` is set to `false`, or when calling `await table.hydrate()` or `await table.prepareForPrint()`.
-   Hydration emits the `'hydrate'` event after headers and body finish rendering. `prepareForPrint()` awaits hydration, pending or in-flight redraws, column sizing, and scheduled column-width writes after `adjustWidth()` or horizontal-scroll `recalculateSize()` before resolving so immediately following print reads see the final column geometry.
