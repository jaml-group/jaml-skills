# select

[中文](select.zh.md)

**Class:** `SugarcaneSelect` · **Type:** `"select"` · **Extends:** `AbstractOptionElement`

A dropdown selector with `<optgroup>` support, a configurable placeholder entry, and single/multi-select modes. For a searchable single-choice dropdown, use the built-in [`combobox`](../JAML/component.md#built-in-registered-components) component.

| Type shorthand       | Behavior                                              |
| -------------------- | ----------------------------------------------------- |
| `"select"` (default) | Single selection                                      |
| `"select-checkbox"`  | Multi-selection; adds the native `multiple` attribute |

---

## JAML usage

```json jaml-playground
{
    "type": "select",
    "cap": "Country",
    "data": [
        { "name": "USA", "value": "us" },
        { "name": "China", "value": "cn" },
        { "name": "France", "value": "fr" }
    ],
    "defaultValue": "us"
}
```

---

## Params

For external labels, use `optionTextPolicy: 'literal'` and keep `autoTip` disabled where available. See the shared [literal-label contract](./JAM-UI.md#literal-external-labels) for text-template scope and trusted metadata limits.

Inherits all params from [AbstractOptionElement](./JAM-UI.md#section-3--abstractoptionelement).

| Param         | Type                | Default                         | Description                                                                                                                           |
| ------------- | ------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder` | `string \| boolean` | Translated `select.placeholder` | Placeholder option at the top of the dropdown (`Select an option` in English, `--请选择--` in Chinese). Pass `false` or `''` to hide. |

---

## Slots

Inherits all slots from `Templates.label` (`label`, `icon`, `cap`). No element-specific slots.

---

## Examples

### Options with groups

Use the `group` field on options to create `<optgroup>` sections:

```json jaml-playground
{
    "type": "select",
    "cap": "Location",
    "data": [
        { "name": "New York", "value": "ny", "group": "North America" },
        { "name": "Los Angeles", "value": "la", "group": "North America" },
        { "name": "Paris", "value": "par", "group": "Europe" },
        { "name": "London", "value": "lon", "group": "Europe" }
    ]
}
```

### Multi-select with checkboxes

```json jaml-playground
{
    "type": "select-checkbox",
    "cap": "Permissions",
    "data": [
        { "name": "Read", "value": "read" },
        { "name": "Write", "value": "write" },
        { "name": "Admin", "value": "admin" }
    ],
    "defaultValue": ["read"]
}
```

### Remote data source

Provide `assets/appTypes.json` containing the select option data before using this integration.

```json
{
    "type": "select",
    "cap": "App Type",
    "dataUrl": "assets/appTypes.json",
    "defaultValue": "1"
}
```

### Data watcher (reactive options)

The application must publish option data to `categoryList` in this component’s messenger scope.

```json
{
    "type": "select",
    "cap": "Category",
    "tip": "Loaded from messenger data",
    "dataWatcher": "categoryList"
}
```

### Disabled placeholder and custom styles

```json jaml-playground
{
    "type": "select",
    "cap": "Tags",
    "placeholder": false,
    "styles": ["size.fullwidth"],
    "data": [
        { "name": "Urgent", "value": "urgent", "color": "red" },
        { "name": "Normal", "value": "normal", "color": "blue" }
    ]
}
```

---

## Notes

For a select without a visible caption, provide an accessible name through host `attrs` in the updated development runtime. See [native-agent naming](JAM-UI.md#naming-native-input-agents) for the bounded forwarding contract and a direct `oninit` fallback for older bundles.

-   The `jam-has-value` CSS class is toggled when a choice is selected.
-   In multi-select mode (`"select-checkbox"`), the `<select>` element gets the native `multiple` attribute and the placeholder is automatically hidden.
