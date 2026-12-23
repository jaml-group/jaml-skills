# options

[English](options.md)

**类：** `OliveOptions` · **类型：** `"radio"`、`"checkbox"` · **继承：** `AbstractOptionElement`

行内单选或复选选项列表。将每个选项渲染为带样式的 `<input>` 与标签组合。支持“全选”、选项分组与自动提示。有关内置输入行为，请参阅[生成选项监听器与 CSP 边界](./JAM-UI.zh.md#generated-options-and-csp)。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "radio",
    "cap": "Priority",
    "data": [
        { "name": "Low", "value": 1 },
        { "name": "Medium", "value": 2 },
        { "name": "High", "value": 3 }
    ],
    "defaultValue": 2,
    "valueKey": "priority"
}
```

---

## 参数

<a id="params"></a>

对于外部标签，请使用 `optionTextPolicy: 'literal'`，并在可用处保持 `autoTip` 关闭。关于文本模板作用域和受信任元数据限制，请参阅共享的[字面量外部标签契约](./JAM-UI.zh.md#literal-external-labels)。

继承自 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的全部参数，包括 `data`、`dataUrl`、`value`、`defaultValue`、`allKeys`、`perGroup`、`template` 和 `keyword`。

| 参数        | 类型                    | 默认值                | 说明                                                                                               |
| ----------- | ----------------------- | --------------------- | -------------------------------------------------------------------------------------------------- |
| `type`      | `'radio' \| 'checkbox'` | —                     | 选择模式。直接将 `"radio"` 或 `"checkbox"` 用作 JAML 类型。                                        |
| `chooseAll` | `boolean`               | 复选框省略时为 `true` | 在顶部显示“全选”选项。显式传入 `chooseAll: false` 可在复选框列表中隐藏全选；单选框默认为 `false`。 |
| `rootConf`  | `GroupConfig`           | 自动                  | 根分组配置。可通过覆盖此项自定义根分组。                                                           |
| `autoTip`   | `boolean`               | `false`               | 为每个选项自动生成包含名称与值的悬浮提示。                                                         |

---

## `rootConf` 字段

<a id="rootconf-fields"></a>

| 字段        | 类型                    | 说明           |
| ----------- | ----------------------- | -------------- |
| `id`        | `string`                | 根分组 ID      |
| `name`      | `string`                | “全选”选项名称 |
| `tip`       | `string`                | “全选”悬浮提示 |
| `hide`      | `boolean`               | 隐藏根分组选项 |
| `checkType` | `'radio' \| 'checkbox'` | 选择类型       |

---

## 选项分组

<a id="option-groups"></a>

为选项添加 `group` 字段即可创建可折叠的分组区域：

```json jaml-playground
{
    "type": "checkbox",
    "cap": "Permissions",
    "chooseAll": false,
    "data": [
        { "name": "Read", "value": "read", "group": "Data" },
        { "name": "Write", "value": "write", "group": "Data" },
        { "name": "Delete", "value": "delete", "group": "Data" },
        { "name": "Login", "value": "login", "group": "Auth" },
        { "name": "Logout", "value": "logout", "group": "Auth" }
    ],
    "valueKey": "permissions"
}
```

---

## 自定义分组控件

<a id="custom-grouped-controls"></a>

对于选项元素之外、由应用管理的分组，请参阅[选中状态与分组工具函数](../utils.zh.md#checked-state-and-group-helpers)，其中包括切换目标与同步已更新目标之间的区别。

标准选项渲染请使用 `data`。需要自定义控件时，将控件直接放置在 `radio` / `checkbox` 父元素内，并为每个子项设置 `usage: 'option'` 与 `props.option`。该 usage 会启用选中状态处理，在挂载时获取直属父元素的 `group`，并将选择操作委托给外层的 options 元素。该分组会读取每个子项的 `.option`，并将其 `value` 映射为选中值。

[`props`](../JAML/jaml-format.zh.md#props) 已通过常规构建生命周期在按钮上暴露了 `option`。这属于自定义数据绑定，无需为此编写 `onafterbuild` 钩子或手动定义属性描述符。请选择本身不存在冲突 `option` 成员的控件。

```javascript jaml-playground
export default {
    type: 'checkbox',
    group: 'wiki-custom-numbers',
    vars: { items: [1, 2, 3] },
    descStyles: {
        '.jam-checked': ['css(background-color:ac;color:onAc)']
    },
    components: [
        { type: 'button', cap: 'Select all', usage: 'checkAll' },
        {
            type: 'button',
            buildFor: 'item in items',
            cap: "{{ 'opt-' + item }}",
            usage: 'option',
            props: {
                option: { value: '{{item}}', name: "{{ 'opt-' + item }}" }
            }
        }
    ]
};
```

为互相独立的列表指定唯一的分组名，或省略它以让父元素提供自身的分组 ID。请将分组子项直接放在该父元素下：额外包裹布局容器会使 usage 从该布局容器而非父级读取 `group`。`checkAll` 仅适用于复选框分组。

如果 `choices` 已经包含 `{ value: 'read', name: 'Read' }` 这类记录，重复生成的子项可以改用单键别名。以下片段可替换上方的重复按钮，其中 `choices` 由父级的 `vars` 提供：

```javascript
{
  type: 'button',
  buildFor: 'choice in choices',
  key: 'value',
  cap: '{{choice.name}}',
  usage: 'option',
  props: { option: '{{choice}}' }
}
```

该属性桥接不保证在每次嵌套数据变更后都会重新同步选中状态。在依赖动态增删、值变更或替代控件自身的点击/选中状态行为前，请在目标运行时上进行验证。

---

## 示例

<a id="examples"></a>

### 带默认值的单选框

<a id="radio-with-default-value"></a>

```json jaml-playground
{
    "type": "radio",
    "cap": "Gender",
    "data": [
        { "name": "Male", "value": "m" },
        { "name": "Female", "value": "f" },
        { "name": "Other", "value": "x" }
    ],
    "defaultValue": "m",
    "valueKey": "gender"
}
```

### 带全选的复选框

<a id="checkbox-with-select-all"></a>

```json jaml-playground
{
    "type": "checkbox",
    "cap": "Work Days",
    "chooseAll": true,
    "data": [
        { "name": "Mon", "value": 1 },
        { "name": "Tue", "value": 2 },
        { "name": "Wed", "value": 3 },
        { "name": "Thu", "value": 4 },
        { "name": "Fri", "value": 5 }
    ],
    "defaultValue": [1, 2, 3, 4, 5],
    "valueKey": "workDays"
}
```

### 带对齐样式的选项

<a id="styled-options-with-alignment"></a>

```json jaml-playground
{
    "type": "checkbox",
    "cap": "Tech Stack",
    "styles": ["checkbox.alignoption(width:10rem)", "checkbox.checkmark"],
    "data": [
        { "name": "TypeScript", "value": "ts" },
        { "name": "React", "value": "react" },
        { "name": "Vue", "value": "vue" },
        { "name": "Svelte", "value": "svelte" }
    ],
    "valueKey": "techStack"
}
```

### 从远程 URL 加载选项

<a id="load-options-from-a-remote-url"></a>

```json jaml-playground
{
    "type": "radio",
    "cap": "Select User",
    "dataUrl": "/api/users",
    "valueKey": "userId"
}
```

假设 `/api/users` 返回：

```json
[
    { "name": "Alice Johnson", "value": 1 },
    { "name": "Bob Smith", "value": 2 },
    { "name": "Carol Davis", "value": 3 }
]
```

### 带关键字过滤的动态选项

<a id="dynamic-options-with-keyword-filtering"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: { search: '' },
    components: [
        {
            type: 'input',
            cap: 'Filter',
            valueKey: 'search',
            placeholder: 'Type to filter options...'
        },
        {
            type: 'checkbox',
            cap: 'Fruits',
            keyword: '{{search}}',
            data: [
                { name: 'Apple', value: 'apple' },
                { name: 'Banana', value: 'banana' },
                { name: 'Cherry', value: 'cherry' },
                { name: 'Grape', value: 'grape' },
                { name: 'Orange', value: 'orange' },
                { name: 'Strawberry', value: 'strawberry' }
            ],
            valueKey: 'selectedFruits'
        }
    ]
};
```

---

## 注意事项

<a id="notes"></a>

-   使用 [`options.disc`](../Styles/options-style.zh.md#entry-options-disc) 可呈现圆形复选框或单选框控件。
-   使用 `keyword` 参数按文本匹配实时过滤选项。
-   选项分组根据数据条目中的 `group` 字段构建。在复选框模式下分组可折叠。
-   `type` 键用于在 `"radio"`（单选）和 `"checkbox"`（多选）之间切换。

## 原生名称与禁用项

<a id="native-names-and-disabled-choices"></a>

在更新后的开发运行时中，普通选项标题使用原生标签。没有关联标签或显式无障碍名称的选项包装器会将选项名称作为原生输入的回退名称。字面量选项文本始终保持字面量形式，包括自定义构建器完成初始化之后。

宿主的 `disabled` 状态会在构造和数据替换后传播至原生选择输入。重新启用宿主时会保留单选项的 `disable` 状态以及模板自有的原生禁用状态。请通过现有的数据替换/重建契约更新选项元数据。该机制可阻止原生的键盘/指针激活；但并未重新设计编程式选中或全选行为，后两者仍可能修改被单独禁用的选项。
