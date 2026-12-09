# tags

[English](tags.md)

**类：** `ToughpearTags` · **类型：** `"tags"` · **继承自：** `AbstractOptionElement`

将每个已选选项渲染为可视化标签/徽片（chip）的标签列表，支持新增、移除、清空以及保持插入顺序。其值为标签值组成的数组。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "tags",
    "cap": "Selected Items",
    "data": [
        { "name": "TypeScript", "value": "ts", "color": "blue" },
        { "name": "React", "value": "react", "color": "cyan" },
        { "name": "Node.js", "value": "node", "color": "green" }
    ],
    "removable": true
}
```

可移除标签会依据选项名称，为每个移除按钮赋予 `Remove {name}` 的本地化等效名称。原生按钮在创建时即持有该名称，并在语言环境切换时自动刷新；应用无需查询异步创建的按钮来手动标注。

---

## 参数

<a id="params"></a>

继承 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的全部参数。

| 参数             | 类型             | 默认值                | 说明                                                                                     |
| ---------------- | ---------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| `removable`      | `boolean`        | `false`               | 在每个标签上显示关闭/移除按钮，同时会自动设置 `clearable: true`。                        |
| `addable`        | `boolean`        | `false`               | 显示新增按钮（`+`），需配合 `onaddclick` 处理函数使用。赋值 `onaddclick` 时会自动启用。  |
| `showCount`      | `boolean`        | `true`                | 在全部清除按钮上显示标签数量徽标。                                                       |
| `placeholder`    | `string`         | 本地化的 `tags.empty` | 无标签时显示的空状态提示文案（英文为 `No items`，中文为 `没有任何内容`）。               |
| `keepOrder`      | `boolean`        | `false`               | 更新标签时保持插入顺序；为 `false` 时新标签会追加到末尾。                                |
| `updateViaValue` | `boolean`        | `false`               | 根据 `value` 数组而非 `data` 重新渲染标签，适用于值由另一元素驱动的场景。                |
| `onaddclick`     | `(e) => void`    | —                     | 点击新增按钮时触发的钩子。设置此参数同时会自动设置 `addable: true`。                     |
| `ontagremove`    | `(data) => void` | —                     | 移除标签时触发的钩子，接收被移除选项的数据。设置此参数同时会自动设置 `removable: true`。 |

---

## 插槽

<a id="slots"></a>

| 插槽          | 说明                                                                        |
| ------------- | --------------------------------------------------------------------------- |
| `label`       | 通过 `Templates.label` 渲染的标签标题区域（`icon` + `cap`）。               |
| `tag`（默认） | 标签内容区域。单个标签会在该插槽内渲染为 `<jam-label stylize="tag">` 元素。 |

---

## 事件

<a id="events"></a>

| 事件          | 详情                   | 说明                                                    |
| ------------- | ---------------------- | ------------------------------------------------------- |
| `tagremove`   | `{ data: OptionData }` | 移除标签时触发，详情包含被移除选项的数据。              |
| `valuechange` | `{ value, oldValue }`  | 继承自 `AbstractInputElement`，在标签值数组变化时触发。 |

---

## 示例

<a id="examples"></a>

### 基础可移除标签

<a id="basic-removable-tags"></a>

```json jaml-playground
{
    "type": "tags",
    "cap": "Languages",
    "removable": true,
    "data": [
        { "name": "JavaScript", "value": "js", "color": "yellow" },
        { "name": "Python", "value": "py", "color": "blue" },
        { "name": "Rust", "value": "rs", "color": "orange" }
    ]
}
```

### 带输入提示的可新增标签

<a id="addable-tags-with-prompt"></a>

```javascript jaml-playground
export default {
    type: 'tags',
    cap: 'Labels',
    removable: true,
    data: [],
    onaddclick: function (e) {
        const name = prompt('New tag name:');
        if (name) {
            this.data = [...this.data, { name, value: name.toLowerCase() }];
        }
    },
    ontagremove: function (data) {
        console.log('Removed:', data.name);
    }
};
```

### 值驱动的标签（与另一元素同步）

<a id="value-driven-tags-synced-with-another-element"></a>

负责管理选中状态的控件必须在同一作用域内发布 `targetChecked` 及其选项数据 `targetChecked-data`。

```json
{
    "type": "tags",
    "cap": "Your Selections",
    "updateViaValue": true,
    "valueWatcher": "targetChecked",
    "dataWatcher": "targetChecked-data"
}
```

### 显示全部清除按钮的标签

<a id="tags-with-purge-all-button-visible"></a>

```json jaml-playground
{
    "type": "tags",
    "cap": "Applied Filters",
    "removable": true,
    "showCount": true,
    "keepOrder": true,
    "data": [
        { "name": "Active", "value": "active", "color": "green" },
        { "name": "Premium", "value": "premium", "color": "gold" },
        { "name": "Beta Tester", "value": "beta", "color": "purple" }
    ]
}
```

### 带自定义占位文案的空状态

<a id="empty-state-with-custom-placeholder"></a>

```json jaml-playground
{
    "type": "tags",
    "cap": "Tags",
    "data": [],
    "placeholder": "No tags assigned yet",
    "addable": true,
    "onaddclick": "console.log('add clicked')"
}
```

---

## 实例方法

<a id="instance-methods"></a>

| 方法                       | 返回值            | 说明                                        |
| -------------------------- | ----------------- | ------------------------------------------- |
| `tags.getCheckedValue()`   | `any[]`           | 返回 `this.value` —— 当前已选中标签值的数组 |
| `tags.getCheckedOptions()` | `ElementOption[]` | 返回当前已选中标签对应的完整选项对象数组    |
| `tags.getCheckedDoms()`    | `HTMLElement[]`   | 返回当前已选中标签对应的 DOM 元素数组       |

---

## 说明

<a id="notes"></a>

-   每个标签均使用 `<jam-label stylize="tag">` 渲染，并读取选项数据中的 `icon`、`value`、`name` 和 `color`。
-   `purgeButt` 按钮（全部清除，显示在右上角）包含一个用于展示当前标签数量的 `count` `span`。
-   标签具备进入与退出动效：进入时按每个标签 30ms 的错峰延迟淡入，移除时通过 CSS 过渡滑出。
-   设置 `removable: true` 会同时设置 `clearable: true`，从而支持通过 `el.clear()` 一键移除所有标签。
-   当 `updateViaValue` 为 `true` 时，标签会依据 `this.value` 对可用选项进行过滤后渲染，而非直接由 `this.data` 渲染。
