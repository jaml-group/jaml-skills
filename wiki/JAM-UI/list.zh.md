# list 与 list-todo

[English](list.md)

**类：** `LettuceList` · **类型：** `list`、`list-todo` · **继承自：** [`table`](./table.zh.md)

原生的记录集合。`list` 用于展示条目，`list-todo` 为每个条目增加完成状态复选框。它们拥有条目的呈现方式与角色；清单条目还拥有原生复选框的键盘交互能力。

| 内容类型                       | 选用元素                                              |
| ------------------------------ | ----------------------------------------------------- |
| 需要按顺序执行的步骤说明       | [操作指南 `steps`](./steps.zh.md#how-to-instructions) |
| 无序条目或分组条目             | `list`                                                |
| 读者可勾选完成的任务           | `list-todo`                                           |
| 流程进度：已完成、进行中、出错 | [`steps`](./steps.zh.md#progress)                     |
| 需跨多个字段横向对比的记录     | [`table`](./table.zh.md)                              |

---

## 记录

<a id="records"></a>

请为每条记录提供一个 `id`（字符串或数字）以及放在 `name`（或 `cap`）中的标题。`id` 用于在更新之间索引条目并关联已保存结果；其余字段会保留在记录对象上。ID 按字符串进行比较且必须在整个层级中保持唯一，因此 `7` 与 `"7"` 会发生冲突。记录及其 `children` 数组必须是无环结构。设置任务的 `finish` 状态时请传入布尔值；省略该字段时会显示为未完成，且不会主动将该字段写入记录对象。条目列结构固定，因此不接受 `dataDef` 和 `theads`；如需自定义条目单元格，请通过 `itemDef` 进行配置。

| 参数             | 类型           | 默认值  | 说明                                                                                                           |
| ---------------- | -------------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| `data`           | `ListRecord[]` | `[]`    | 记录数据。在 `list` 和 `list-todo` 中，带有非空 `children` 的记录会作为分组标题；`children: []` 视为叶子条目。 |
| `cap`            | `string`       | —       | 集合上方的标题。                                                                                               |
| `updateViaValue` | `boolean`      | `false` | `list-todo` 专用：`data` 作为目录清单，`value` 保存按 `id` 关联的完成结果。                                    |
| `itemDef`        | `object`       | —       | 条目单元格定义，支持通过 `ontdbuild(td)` 与 `onitemupdate(td, record)` 构建富内容项。                          |

---

## 列表

<a id="lists"></a>

`list` 默认在每个条目之前渲染项目符号；使用 `list.ordered` 则改为按序编号。

### 清单

<a id="checklists"></a>

`list-todo` 为每个条目提供一个复选框（`type: 'zestTodo'` 将 `list-todo` 与 [`options.disc`](../Styles/options-style.zh.md#entry-options-disc) 组合为圆形勾选框）；`finish: true` 表示该项已完成。其 `value` 是由所有叶子记录及其当前 `finish` 状态组成的扁平数组，因此同级组件可以像绑定普通输入值一样对其进行绑定。

<!-- generated-reply-demo:checklist:start -->

````text
```text jamll-content
{ type: 'zestTodo', cap: 'Launch checklist' }
    | {"id":"copy","name":"Final copy approved","finish":true}
    | {"id":"qa","name":"QA pass on mobile","finish":true}
    | {"id":"notes","name":"Release notes published"}
    | {"id":"announce","name":"Announcement scheduled"}
```
````

<!-- generated-reply-demo:checklist:end -->

使用 [`options.disc`](../Styles/options-style.zh.md#entry-options-disc) 可呈现圆形清单控件。

带有非空 `children` 的记录会成为不带复选框的分组标题；其下属叶子条目各自保留独立的完成状态，分组本身不会随子项自动标记完成。

```javascript jaml-playground
export default {
    type: 'list-todo',
    cap: 'Move house',
    data: [
        {
            id: 'pack',
            name: 'Pack',
            children: [
                { id: 'books', name: 'Books', finish: true },
                { id: 'kitchen', name: 'Kitchen' }
            ]
        },
        { id: 'utilities', name: 'Transfer utilities' }
    ]
};
```

### 已保存结果

<a id="saved-results"></a>

启用 `updateViaValue: true` 后，`data` 列出所有可完成的项目，而 `value` 保存按 `id` 匹配的已保存结果。切换勾选状态时，仅会更新对应结果的 `finish` 字段，或在缺失该记录时将其追加到结果中，并通过常规双向绑定向外发布。没有对应目录项的已保存结果会被原样保留。此模式下，每条目录记录都必须具有显式 ID。已保存的 `value` 条目为不含 `children` 的扁平记录。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { done: [{ id: 'site', finish: true }] },
    components: [
        {
            type: 'list-todo',
            cap: 'Builds',
            updateViaValue: true,
            value: '{{done}}',
            data: [
                { id: 'app', name: 'App build' },
                { id: 'site', name: 'Site build' }
            ]
        },
        { type: 'label', cap: "{{done.filter((record) => record.finish).length + ' of 2 done'}}" }
    ]
};
```

---

## 样式

<a id="styles"></a>

列表继承了表格的展示样式，同时这些样式也可以在 `list.*` 命名空间下使用。

| 样式             | 效果                                                     |
| ---------------- | -------------------------------------------------------- |
| `list.ordered`   | 按列表顺序为条目编号。                                   |
| `list.compact`   | 更紧凑的行高；任务行仍保持可操作性，且长标签会自动换行。 |
| `table.gridline` | 条目分隔线。                                             |
| `table.stripy`   | 交替条纹背景。                                           |

有关参数与前提条件，请参阅[列表样式参考](../Styles/list.zh.md)。

---

## 更新记录

<a id="updating-records"></a>

请在首次赋值 `data` 之前完成 `itemDef` 配置。如需追加或更新记录，请直接替换 `data`：继承自表格的 `addRows` 和 `setRow` 会被拒绝。如需转换记录，请在赋值前或读取后处理；设置 `modifier` 或 `accessor` 会被拒绝。继承的行选择功能保持禁用（`checkType: 'none'`）；可勾选任务请使用 `list-todo` 的完成状态机制。

## 富内容项

<a id="rich-items"></a>

使用 `itemDef.ontdbuild(td)` 可向条目添加持久内容，并将其放入 `extra` 等原生插槽中，以便在值更新时得以保留；使用 `itemDef.onitemupdate(td, record)` 可在记录字段变化时刷新这些内容。按 key 刷新会保留原有条目及其后代节点，因此仅在 `ontdbuild` 中设置的内容不会自动跟随后续数据更新。

---

## 限制

<a id="limits"></a>

屏幕阅读器验收以及 Chromium 之外的浏览器尚未经过验证。
