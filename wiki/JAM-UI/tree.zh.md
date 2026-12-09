# tree

[English](tree.md)

**类：** `TamarilloTree` · **类型：** `"tree"` · **继承自：** `TomatoTable`

用于展示层级数据的树形视图元素，支持嵌套选项及节点的展开/折叠。接收标准 `ElementOption[]` 格式的数据，其中每个选项可通过 `children` 数组包含子节点。

树组件复用表格的渲染、选择、过滤和行详情 API，但隐藏表头并仅保留一个可见的节点列。节点默认处于折叠状态，点击箭头可展开子节点。`tree-radio` 支持单选节点，`tree-checkbox` 支持多选节点。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "tree",
    "cap": "File Browser",
    "data": [
        {
            "name": "Root",
            "value": "root",
            "children": [
                { "name": "Child A", "value": "a" },
                { "name": "Child B", "value": "b" }
            ]
        }
    ]
}
```

---

## 参数

<a id="params"></a>

继承自 [table 参数与行方法](./table.zh.md)。

| 参数          | 类型                | 说明                                           | 备注                                                                        |
| ------------- | ------------------- | ---------------------------------------------- | --------------------------------------------------------------------------- |
| `nodeDef`     | `Partial<ThOption>` | 可见节点列的定义，包含单元格样式与 `ontdbuild` | 默认值：`{}`。内置的展开箭头与复选框控件会被保留。                          |
| `click2Check` | `boolean`           | 点击整行以选中节点                             | 默认值：`true`                                                              |
| `data`        | `object[]`          | 带 `children` 数组的嵌套节点数据               | `name` 会回退到 `cap`；`id` 默认使用节点的索引路径；`value` 默认等于 `id`。 |

更新后的开发运行时还支持以下参数：

| 参数                 | 类型                                              | 默认值  | 契约                                                    |
| -------------------- | ------------------------------------------------- | ------- | ------------------------------------------------------- |
| `keyboardNavigation` | `boolean`                                         | `false` | 启用原生行级键盘导航。                                  |
| `checkParents`       | `boolean`                                         | `true`  | 允许对含子节点的父节点执行常规选中切换。                |
| `allowUncheck`       | `boolean`                                         | `true`  | 允许通过常规切换取消已选中节点的选中状态。              |
| `toggleIcons`        | `{ collapsed: string, expanded: string } \| null` | `null`  | 覆盖原生展开/折叠指示图标；设为 `null` 时保留默认图标。 |

启用键盘导航后，Up/Down 和 Home/End 可在可见行间移动；Right 用于展开或进入子节点，Left 用于折叠或移至父节点。Enter/Space 执行该行的选中操作。带修饰键、输入法组合中（composing）、已被处理（handled）、禁用及只读交互均保持其常规边界。上述选择限制仅约束常规切换操作；显式传入强制参数以及直接写入值仍具有最高优先级。该功能并不构成完整的复选框无障碍契约；在依赖此可选能力前，请先针对目标运行时验证键盘行为。

当数据可能重新排序时，请提供稳定且唯一的 `id` 值。若尚未设置值，节点初始的 `checked` 属性将作为初始选中状态。选择作用于单个节点；勾选父节点不会自动勾选其后代节点。

---

## 插槽

<a id="slots"></a>

| 插槽              | 说明                       |
| ----------------- | -------------------------- |
| `tbody`（默认）   | 生成的节点单元格与行详情。 |
| `thead`           | 隐藏的表头。               |
| `tneck` / `tfoot` | 继承自表格的插槽。         |

---

## 示例

<a id="examples"></a>

### 基础层级树

<a id="basic-hierarchical-tree"></a>

```json jaml-playground
{
    "type": "tree",
    "cap": "Documents",
    "data": [
        {
            "name": "Documents",
            "value": "docs",
            "children": [
                {
                    "name": "Work",
                    "value": "work",
                    "children": [
                        { "name": "Report.pdf", "value": "report" },
                        { "name": "Notes.txt", "value": "notes" }
                    ]
                },
                { "name": "Personal", "value": "personal" }
            ]
        }
    ]
}
```

### 带复选框选择模式的树

<a id="tree-with-checkbox-selection-mode"></a>

```json jaml-playground
{
    "type": "tree-checkbox",
    "cap": "Permissions",
    "data": [
        {
            "name": "User Management",
            "value": "users",
            "children": [
                { "name": "Create Users", "value": "create", "checked": true },
                { "name": "Edit Users", "value": "edit" },
                { "name": "Delete Users", "value": "delete" }
            ]
        }
    ]
}
```

### 自定义节点样式

<a id="styled-nodes"></a>

```json jaml-playground
{
    "type": "tree",
    "styles": ["tree.gridline", "tree.hoverhighlight"],
    "nodeDef": { "styles": ["css(font-weight:600)"] },
    "data": [
        {
            "id": "devices",
            "name": "Devices",
            "children": [
                { "id": "meter", "name": "Meter" },
                { "id": "sensor", "name": "Sensor" }
            ]
        }
    ]
}
```

### 配合值绑定使用

<a id="using-with-value-binding"></a>

```json jaml-playground
{
    "type": "tree-radio",
    "cap": "Select Category",
    "data": [
        { "name": "Technology", "value": "tech" },
        { "name": "Science", "value": "science" }
    ],
    "defaultValue": "tech"
}
```

---

## 说明

<a id="notes"></a>

可使用 `hasRowChildren(pKey)`、`getRowLevel(pKey)`、`isRowChildrenExpanded(pKey)` 和 `toggleRowChildren(pKey, force?)` 检查或变更展开状态。继承的 `rowchildrenchange` 事件会上报 `{ pKey, expanded }`。启用过滤时，会自动显示匹配的后代节点，并在过滤结束前保持其展开状态。

另见 [tree 样式](../Styles/tree-style.zh.md) 与 [表格行详情](./table.zh.md#row-details-and-nested-rows)。

### 展开前加载子节点

<a id="load-children-before-expansion"></a>

当应用需要在打开文件夹前准备子节点数据时，请使用原生展开准入机制：在加载期间保持该行折叠，待发布最终子节点数据后再允许原生展开。切勿仅为获得展开控件而插入可见的占位子节点。

在对象节点上设置 `hasChildren: true`，即可在 `children` 为空或尚未加载时将其标记为可展开的父节点。该标记同样遵循既有的父节点选择/复选框规则。对于即使为空也必须保持可展开语义的目录，请保持该标记为 `true`；对于叶节点，则省略或清除它。同时请使用稳定的 `id` 值。

继承的 `beforeExpandRowChildren({ pKey, signal })` 回调可返回 `false` 拒绝展开，或返回一个在应用发布已准备好的数据后才兑现的 Promise；其他任意成功结果均允许展开。树组件会在提交展开前等待挂起的原生布局/绑定完成，但本身不负责拉取、缓存或持有子节点数据。每次尝试展开都会调用该回调，因此当应用缓存已就绪时应立即返回，避免不必要的重复请求。

选项片段示例；`prepareChildren` 由调用方负责实现，且必须在 resolve 前发布子节点数据：

```javascript
{
    type: 'tree-radio',
    keyboardNavigation: true,
    data: '{{nodes}}',
    beforeExpandRowChildren({ pKey, signal }) {
        return prepareChildren(pKey, signal);
    }
}
```

`toggleRowChildren(pKey, force?)` 依然同步返回布尔值；新发起的待定展开会返回 `false`。`isRowChildrenLoading(pKey)` 用于查询挂起状态。原生展开控件在不改变行高的前提下显示加载中动效，且仍可交互以取消操作；`aria-busy` 用于标识挂起状态。重复的 `force-true`/ArrowRight 请求会复用当前挂起的操作；再次指针点击切换、`force-false` 或 ArrowLeft 则会取消该操作。启用 `keyboardNavigation` 即可使用原生树键盘交互。

`cancelRowChildrenExpansion(pKey?)` 可取消指定行的挂起展开，省略参数时则取消所有挂起行。如果不同数据源/会话间可能复用键值，请在切换数据源前先调用该方法。原生行移除、无键替换、清空、卸载及销毁都会自动取消挂起的展开；折叠祖先节点也会取消其后代的挂起展开。同键数据更新会保留展开准入，因为加载器本身可能需要借此发布新子节点。调用方也必须检查自身的数据源代次，并在发布迟到的数据前遵守传入的中止信号（`signal`）。

继承的事件包括：携带 `{ pKey, loading }` 的 `rowchildrenloading`、回调被拒绝时携带 `{ pKey, error }` 的 `rowchildrenloaderror`，以及仅在实际展开/折叠完成后触发的 `rowchildrenchange`。加载失败会使行保持折叠状态并允许重试；请在调用方自有的状态 UI 中展示错误信息，不要插入伪造的子节点。应用可以在已提交的 `rowchildrenchange` 回调中启动目录监听，并在折叠时回收监听。

### 清空树数据

<a id="clearing-tree-data"></a>

树组件继承表格的结构化 `clear(theadOnly?)` 操作：即使设置了 `clearable: false`，也会清空行、数据、表头、展开状态、过滤器和排序状态。传入 `true` 仅保留 `tneck` 和 `tfoot` 插槽内容，并不会保留树节点。详见 [table 方法](table.zh.md#data--display)。
