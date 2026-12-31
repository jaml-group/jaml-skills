# table

[English](table.md)

**类：** `TomatoTable` · **类型：** `"table"` · **继承自：** `AbstractOptionElement`

功能丰富的数据表格，支持列头、排序、筛选、冻结列、行选择（单选/复选）、拖选行、悬停指示器以及自定义单元格渲染。

| 类型简写           | 选择行为             |
| ------------------ | -------------------- |
| `"table"`（默认）  | 不启用行选择         |
| `"table-radio"`    | 通过单选按钮单行选择 |
| `"table-checkbox"` | 通过复选框多行选择   |

---

## JAML 用法

<a id="jaml-usage"></a>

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

### 主题样式变体

<a id="theme-style-variant"></a>

当应用希望由当前激活主题来定义表格的视觉呈现与配方行为时，设置 `variant: "standard"`。它会选用主题的 `table-standard` 配方。内置配方提供强调色表头、胶囊样式行号、网格线、交替行填充和悬停高亮。主题可以替换该配方并自行决定提供哪些处理方式（例如抬升表头、普通行号、`neck: 'none'` 网格线，或行 `hovermarker`）。由于 `table-standard` 负责管理这些展示类插件，请勿在 `variant: "standard"` 表格上再叠加 `table.stripy`、`table.gridline`、`table.thead.*`、`table.showrownum`、`table.hoverhighlight` 或 `table.hovermarker`——这样做会覆盖主题的设定，并可能与主题自身的悬停标记冲突。仅在需要时保留尺寸或滚动类插件，例如 `table.stretchrow`、`table.xscrollable` 或 `table.fixedrowheight`。表格的 `type`、列定义和 `data` 仍用于配置选择、排序、筛选和行标识。

若要使用应用自定义配方，请从基础表格出发，显式组合对应的[表格样式](../Styles/table-style.zh.md)。主题作者在定义配方时可对比[表头、行号与连接颈部（neck）处理方式](../Theme/authoring.zh.md#verify-native-recipes)。

```json
{ "type": "table", "variant": "standard", "data": [{ "name": "Alice" }] }
```

参见[主题样式变体](../Theme/theme.zh.md#theme-style-variants)。

---

## 参数

<a id="params"></a>

继承自 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的所有参数。

| 参数                             | 类型                                           | 默认值                         | 说明                                                                                                                          |
| -------------------------------- | ---------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `theads` / `dataDef` / `columns` | `ThOption[]`                                   | 自动检测                       | 列头定义。未提供时根据数据键名自动检测。详见下方的列配置说明。                                                                |
| `click2Check`                    | `boolean`                                      | `false`                        | 点击行即可选中该行（效果等同于点击该行的复选框/单选按钮）。                                                                   |
| `valueIndex`                     | `number`                                       | `-1`                           | 用作行值的列索引。`-1` 表示使用整行数据。                                                                                     |
| `freezeLeft`                     | `number`                                       | `0`                            | 左侧冻结列数（粘性定位）。                                                                                                    |
| `freezeRight`                    | `number`                                       | `0`                            | 右侧冻结列数（粘性定位）。                                                                                                    |
| `cellMerges`                     | `TableCellMerge[]`                             | `[]`                           | 声明式矩形单元格合并。详见[工作表几何布局](#worksheet-geometry)。                                                             |
| `startRow`                       | `number`                                       | `1`                            | 分页显示时的起始行号。设置该参数会自动启用 `paginated`。                                                                      |
| `hoveringRow`                    | `number`                                       | —                              | 获取/设置当前悬停的行索引。                                                                                                   |
| `hoveringCol`                    | `number`                                       | —                              | 获取/设置当前悬停的列索引。                                                                                                   |
| `rowHolder`                      | `HTMLElement \| string`                        | —                              | 注入作为行背景/底层的自定义元素。                                                                                             |
| `colHolder`                      | `HTMLElement \| string`                        | —                              | 注入作为列背景/底层的自定义元素。                                                                                             |
| `rowDecor`                       | `HTMLElement \| string`                        | —                              | 行装饰元素（例如高亮条）。                                                                                                    |
| `colDecor`                       | `HTMLElement \| string`                        | —                              | 列装饰元素。                                                                                                                  |
| `widthAdjustLimit`               | `number`                                       | `20`                           | 用户拖拽调整列宽时的最小列宽（单位 px）。                                                                                     |
| `selectAllLabel`                 | `string \| (() => string)`                     | 已本地化的 `options.selectAll` | `table-checkbox` 中表头全选开关的无障碍标签。                                                                                 |
| `rowSelectLabel`                 | `string \| ((row, rowNumber, pKey) => string)` | 已本地化的 `table.selectRow`   | `table-checkbox` / `table-radio` 中每行选择开关的无障碍标签。                                                                 |
| `deferRender`                    | `boolean`                                      | `false`                        | 启用视口延迟渲染，直到接近视口、打印、调用 `hydrate()` 或 `prepareForPrint()` 时再渲染。详见[延迟渲染](#deferred-rendering)。 |

两个标签回调均以表格实例作为 `this`。表头回调不接收参数。行回调依次接收行数据、显示的从 1 开始的行号（包含分页偏移量）以及行键。若返回空标签，则使用本地化默认值。

内置列排序按钮会暴露结合列标题与排序方向的本地化无障碍名称（例如 `Model · Sort ascending`），并在区域设置（locale）变更时自动更新。

### 工作表几何布局

<a id="worksheet-geometry"></a>

使用 `table.fixedrowheight(height:2rem;freezeTop:1)` 可创建首行数据固定置顶的有界工作表视口。结合 `table.xscrollable(freezeLeft:1)` 还可同时固定首列可见列。冻结行按显示顺序计数。冻结列仅计入可见列。跨越左右两侧冻结列带的合并区域会归属左侧冻结带。

每条 `cellMerges` 记录指定 `{ row, column, rowSpan, columnSpan }`。`row` 为左上角源行的主键；当表格未定义键列时，为其从 0 开始的数据索引。定义键列可在数据替换和移除时保持行标识稳定。`column` 为其从 0 开始的 `dataDef` 索引。跨度计入源行和源列，包括隐藏列。表格会在矩形区域首次可解析时捕获源成员关系。只要可见成员保持连续且有序、且原始锚点仍位于首位，该矩形就会继续渲染。筛选掉内部成员会压缩矩形区域。移除带键成员或隐藏其锚点会暂时撤销可见合并，直到所有成员再次按顺序出现。加载新工作表时应重新赋予新的合并声明。若声明发生重叠，首个符合条件的矩形优先。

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

使用 `locateTd` 获取源值，使用 `resolveCell` 获取实际显示的单元格。被合并覆盖的坐标会解析到其合并锚点。`await revealCell(row, column)` 会在滚动窗口需要时渲染该锚点，并避开冻结轨道滚动表格主体。它返回可见单元格；若坐标不可用则返回 `undefined`。单元格选择与键盘导航由工作表自行管理，可借助返回单元格的 `rowspan` 和 `colspan` 越过合并区域。

### 行钩子

<a id="row-hooks"></a>

| 钩子          | 签名                                           | 说明                                                |
| ------------- | ---------------------------------------------- | --------------------------------------------------- |
| `ontdbuild`   | `(td: TomatoTd) => void`                       | 单元格 DOM 构建时调用——用于自定义单元格内容或样式。 |
| `ontdclick`   | `(td: TomatoTd) => void`                       | 点击任意单元格时调用。                              |
| `onrowclick`  | `(rowValue: any[]) => void`                    | 点击行时调用，接收该行的数据数组。                  |
| `onsortclick` | `(th: TomatoTh, asc: boolean \| null) => void` | 点击列排序表头时调用。                              |

---

## 列头（`ThOption`）

<a id="column-headers-thoption"></a>

列通过 `theads` 参数定义；未提供 `theads` 时，根据数据键名自动检测。

| 字段          | 类型                   | 默认值                                                                                             | 说明                                                                                                                                   |
| ------------- | ---------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `cap`         | `string`               | —                                                                                                  | 列头显示文本。                                                                                                                         |
| `key`         | `string`               | —                                                                                                  | 当数据为对象数组时，从每个行对象中读取的数据键名。                                                                                     |
| `width`       | `string`               | —                                                                                                  | 列宽（CSS 值，例如 `'120px'`、`'2fr'`、`'minmax(80px, auto)'`）。                                                                      |
| `align`       | `string`               | 未设置（`number`/`percent`：`'right'`；`zestTable` 文本：`'left'`；原生 `table` 文本：`'center'`） | 单元格的水平对齐方式：`'left'`、`'center'`、`'right'`。标准 `table`、`zestTable` 与 Markdown 表格的列头始终保持居中（仅演示幻灯片专用的 `variant: 'presentation'` 表头随列对齐）。详见[列对齐规范](#column-alignment)。 |
| `type`        | `string`               | `'text'`                                                                                           | 单元格内容类型：`'text'`、`'number'`、`'datetime'`，或用于自定义单元格渲染的 JAM-UI 元素类型。                                         |
| `sortable`    | `boolean`              | `true`                                                                                             | 在列头显示排序按钮。                                                                                                                   |
| `sort`        | `string`               | `'none'`                                                                                           | 初始排序方向：`'none'`、`'ascend'`、`'descend'`。                                                                                      |
| `sortMethod`  | `Function`             | —                                                                                                  | 自定义排序比较函数。                                                                                                                   |
| `filterable`  | `boolean`              | `false`                                                                                            | 在列头启用筛选下拉菜单。存在 `menu` 时选项为 `menu` 标签，否则为该列去重后的单元格值。                                                 |
| `mergable`    | `boolean \| 'noLimit'` | `false`                                                                                            | 合并该列中相邻且值相同的单元格。                                                                                                       |
| `isKey`       | `boolean`              | `false`                                                                                            | 将该列标记为主键（用于追踪行标识）。                                                                                                   |
| `showAtWidth` | `number`               | —                                                                                                  | 当表格宽度小于该值（单位 px）时隐藏此列。                                                                                              |
| `formatter`   | `Function`             | —                                                                                                  | 转换用于显示的单元格值。可返回字符串，或通过 `jame()` 返回 JAML 元素配置对象以渲染交互组件（例如 `jame({ type: 'checkbox', ... })`）。 |
| `menu`        | `Dictionary`           | —                                                                                                  | 将原始值映射为显示标签（值到标签的映射表）。                                                                                           |
| `hidden`      | `boolean`              | `false`                                                                                            | 完全隐藏该列。                                                                                                                         |
| `hide`        | `boolean`              | `false`                                                                                            | `hidden` 的别名。                                                                                                                      |
| `order`       | `number`               | —                                                                                                  | 列显示顺序索引。                                                                                                                       |

### 列对齐规范

<a id="column-alignment"></a>

按数据语义对齐各列单元格，并在每个 `dataDef` 列上显式声明 `align`（列头始终保持居中）：

| 列数据语义                                           | `align`                                   | 示例与说明                                                                                                                                                                                                       |
| ---------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 文本、名称、标识符、路径、CLI 命令、代码、说明与正文 | `'left'`                                  | `Script`、`Command`、`Purpose`、`Store`、`Owner`、`Endpoint`。切勿将多词或可换行单元格居中。                                                                                                                     |
| 数值、金额、百分比、计数、耗时、增减量               | `'right'`                                 | `Revenue`、`Orders`、`Share`、`Latency`、`Δ`。`number`、`indicator-number`、`percent` 与 `indicator-percent` 默认 `'right'`；字符串格式化指标（如 `"$42k"`、`"184 ms"`、`"98.4%"`）须显式设置 `align: 'right'`。 |
| 短且等宽的编码、状态徽章、图标、布尔开关、单字符等级 | `'center'`                                | `Status`、`Tier`、`Active` 开关、`US`/`EU`、`✓`/`—`。仅当单元格内容简短且宽度接近时使用 `'center'`。                                                                                                             |
| 日期与时间戳                                         | `'left'`（等宽 ISO/时间也可用 `'right'`） | 自然语言日期（`Oct 19, 2026`）用 `'left'`；等宽 ISO 日期（`2026-12-14`）用 `'left'` 或 `'right'`，长度不一时切勿居中。                                                                                           |

`zestTable` 对未设置 `align` 的文本列默认左对齐，使对话中的表格天然易于扫读；原生 `table` 仍保留原有的默认居中行为以兼容既有应用。树形首列保留其缩进左对齐呈现。

---

## 将 `dataDef` 用作 JAML

<a id="datadef-as-jaml"></a>

`dataDef` 中的每一项（即 `ThOption`）同时承担两种用途：列头配置与单元格的 JAML 构建选项。表格会分离出用于列头行为的控制键，并将剩余键作为 JAML 元素参数转发给该列的每个单元格。

**控制键**（从 `ThOption` 中提取并用于列头行为）：

`type`, `width`, `align`, `sort`, `sortable`, `sortPriority`, `mergable`, `filterable`, `filter`, `menu`, `key`, `colIdx`, `order`, `showAtWidth`, `ontdbuild`, `table`, `value`, `id`, `styles`

**转发参数**（`ThOption` 中的其余全部键都会传递给每个单元格的 DOM 元素）：

当 `type` 为某个 JAM-UI 元素类型（例如 `"indicator"`、`"switch"`、`"checkbox"`、`"button"`、`"progress"`）时，该列的每个单元格都会构建为该元素类型。`dataDef` 条目中的其余键会通过 `ElementFactory` 设置为该元素的参数。这样无需编写自定义渲染逻辑，即可构建丰富的交互列。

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

在上面的示例中：

-   `Active` 列使用了 `type: 'switch'`，因此每个单元格都是一个 `<jam-switch>`。`onvaluechange` 处理函数以及其他所有非控制参数都会转发给该开关元素。
-   `Status` 列使用了 `type: 'indicator'`，因此每个单元格都是一个 `<jam-indicator>`。`valueStates` 根据单元格值推导出 `good` 或 `bad`，而 `color.stateMap` 样式将该状态映射到指示器的强调色。

### 返回 JAML 元素的 `formatter`

<a id="formatter-returning-jaml-elements"></a>

`ThOption` 中的 `formatter` 函数不仅可以返回字符串标签，还可以通过 `jame()` 返回完整的 JAML 元素配置对象，从而将单元格值动态渲染为交互式组件。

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

### 在带键 `formatter` 中复用单元格 DOM 元素

<a id="reusing-cell-dom-elements-in-keyed-formatters"></a>

在带主键的表格（`isKey: true`）中，列 `formatter(value)` 执行时其 `this` 绑定到单元格元素。当 `formatter` 返回已经挂载在单元格值插槽中的同一个 DOM `Element` 时，插槽赋值会原地保留该节点，而不是将其卸载并重建。保留同一元素可以在行更新期间维持键盘焦点、指针悬停状态、激活中的工具提示以及嵌套的子 JAML 视图。

可以将每个单元格的子视图保存在以 `this`（单元格元素）为键的 `WeakMap` 中，在展示字段变更时原地更新子模型的 `vars`，并在子模型被替换或单元格销毁时释放该子模型：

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

带键更新还会跳过对值和描述符参数均未改变的保留单元格的重复应用，并在重绘时以原子方式交换旧行与新行 DOM，从而保持附近滚动容器和悬停工具提示的稳定。

### 使用 `ontdbuild` 自定义单元格初始化

<a id="using-ontdbuild-for-custom-cell-setup"></a>

列级和表级的 `ontdbuild(td)` 回调在单元格 DOM 首次构建时运行；数据更新时，已保留的单元格不会重新触发这些回调。读取 `td.value` 获取传入值，读取 `td.dom` 获取带有行访问器的元素。关于初始与后续更新时的整行高亮，参见[基于单元格值的整行样式](#whole-row-styling-from-a-cell-value)。

### 行底层容器与行装饰选择器

<a id="row-holder-and-decor-selectors"></a>

表格会为其创建的每个行底层容器（holder）添加 `.jam-row-holder`，并为每个行装饰（decor）元素添加 `.jam-row-decor`。请在表格的 `descStyles` 中使用这些类名来选中对应的呈现层。需要底层容器时请配置 `rowHolder: jaml.element()`；仅写选择器不会自动创建底层容器。树形行也共用这些类名，因此请将表格专用规则放在该表格的 `descStyles` 中，而不是全局样式表中。

若要为所有行底层容器应用固定外观，无需状态类或单元格钩子：

```javascript
rowHolder: jaml.element(),
descStyles: {
    '.jam-row-holder': ['background.gradient.corner(deg:160)']
}
```

若需要依赖状态的样式，请在对应元素上切换应用自定义类名，并与框架类名组合使用：`.jam-row-holder.row-alert` 或 `.jam-row-decor.row-alert`。两个类名必须位于同一元素上；中间加空格会改为匹配后代元素。`.jam-row-holder` 和 `.row-alert` 各贡献一个类优先级；组合后贡献两个类优先级，在明确目标层级的同时提高了选择器特异性。但这并不能保证覆盖所有原生或应用样式规则。

行背景应放在 holder 上。decor 还承担悬停反馈与选择控件等原生呈现。请在两者上保持原生选择状态完整，并使用应用自定义类表示业务状态。下方示例演示了限定后的 holder 选择器。

### 基于单元格值的整行样式

<a id="whole-row-styling-from-a-cell-value"></a>

要实现跨越整行的背景或高亮效果，可将可复用样式写入表格的 `descStyles`，并在对应的 `rowHolder` 上切换类名。使用状态列的 `ontdbuild(td)` 处理初始展示，使用该单元格元素的 `onvaluechange(value, oldValue)` 处理后续值变化。选择与悬停状态仍由表格托管，自定义类可以与其共存。

以下示例为 Status 值为 `alert` 的行应用 [`background.gradient.corner`](../Styles/common/background.zh.md#gradientcorner)。稳定的主键在数据变更时会保留现有单元格。按钮分别用于追加新行以及在不重建单元格的情况下更新现有行。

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

#### 钩子时机与限制

<a id="hook-timing-and-limits"></a>

-   列级 `ontdbuild(td)` 先于表级 `ontdbuild(td)` 运行，两者都早于初始行值的应用。在构建钩子中请读取 `td.value`：此时元素自身的值可能尚未应用。当已配置的 holder 在单元格之前构建时，`td.dom.rowHolder` 已经存在，但可能尚未连接到文档。
-   在 `onvaluechange` 内部，`this` 为单元格元素；可使用 `this.jamtd`、`this.rowHolder` 和 `this.rowData`。需要该接收者时请使用普通函数或方法语法。`rowData` 的键名遵循列的 `cap || name || key`，因此本例暴露的是 `rowData.Status`，而非 `rowData.status`。
-   相同主键的数据更新会保留现有单元格，且不会重复触发构建钩子。有效值发生变化时会发出通知；相等的值、其他列的变化以及仅描述符的变化不一定会通知该单元格。由单元格值推导出的类名适合此模式；若希望类名镜像每一次 `rowProfile` 转换，则不适合此模式。
-   延迟构建的单元格在首次构建时会收到最新值。已保留的单元格仅仅因为重新进入视口时不会重复触发构建或值变化钩子。隐藏或从未构建的状态列无法通过自身钩子初始化 holder 类，直到它被构建为止；请为该配方选择一个会渲染的列。排序/筛选会保留带键标识；无键的全量替换则会重建它。
-   避免使用 holder 的 `.state` 来表达业务状态：原生选择功能会向其中写入 `checked`/`default`。使用独立的类名可以同时保留两种视觉表现。`td.state` 表示表格当前的行概要状态（row profile）；对于已选中行，它可能报告 `checked` 而非 `updated`。
-   保持类名切换的幂等性，同时处理激活与移除。不要在每次值变更通知中不断叠加样式或重复注册监听器。仅切换类名的配方不需要额外的监听器清理。

#### 可编辑单元格：选择回写责任方

<a id="editable-cells-choose-the-writeback-owner"></a>

修改单元格元素的值会触发其处理函数，但**不会**自动更新表格的单元格数据模型。对于仅修改单元格的编辑场景，可将上例中 Status 列的处理函数替换为以下代码，并将 `readOnly` 设为 `false`：

```javascript
onvaluechange(value) {
    this.jamtd.value = value;
    this.rowHolder?.classList.toggle('row-alert', value === 'alert');
}
```

给 `td.value` 赋值会更新模型并将其重新应用回元素；赋予相同的有效值不会再次触发值变更通知。这属于单元格回写，而非表格行事务：它不会重新计算 `rowProfile`，也不会执行表级的筛选、排序或选择状态同步。需要这些操作时，请调用 `table.setRow(pKey, row)` 并传入完整的目标行值：未提供的非主键单元格将被清空。应用层的持久化保存仍需独立处理。

对于程序化表格更新，请像第一个示例那样使用 `setRow` 或 `data`。此时值变更处理函数会观测到传入的行数据及同步后的选择状态。切勿把每一次值通知都视为用户编辑或远程保存指令。

### 列级 `styles`

<a id="column-level-styles"></a>

`ThOption` 上的 `styles` 属性会为该列注册一个作用域样式表类。该列中的单元格会获得 `cid-{colIdx}` 类名。该机制由表格构造函数中的 `registerExternalStyles('childStyles', ...)` 处理。

---

## `rowProfile` — 行状态

<a id="rowprofile--row-states"></a>

`table.rowProfile` 是一个 `Map<PKey, RowState>`，按行主键追踪瞬态数据/选择状态。数据提交会重新计算变更状态；选择操作可将其替换为 `checked` 或 `indeterminate`。它不是独立的业务状态存储，直接修改该 Map 不会同步选择值、事件或视觉表现。参见[基于单元格值的整行样式配方](#whole-row-styling-from-a-cell-value)。

| RowState          | 说明                             |
| ----------------- | -------------------------------- |
| `'default'`       | 正常、未修改的行                 |
| `'new'`           | 数据更新期间新增的行             |
| `'expired'`       | 行键不再存在时的单元格状态回退值 |
| `'updated'`       | 数据更新期间值发生变化的行       |
| `'checked'`       | 行处于选中状态（复选框/单选框）  |
| `'indeterminate'` | 复选框层级处于部分选中状态       |

---

## 插槽

<a id="slots"></a>

| 插槽    | 绑定器          | 说明                                                                                                                           |
| ------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `label` | —               | 表格标题区域（图标 + `cap`），由 `Templates.label` 渲染。                                                                      |
| `thead` | —               | 列头行，根据 `theads` 自动填充。                                                                                               |
| `tneck` | —               | 位于 `thead` 与 `tbody` 之间的插槽（可用于自定义筛选行等）。由 `table.gridline(neck:...)` 设置样式。                           |
| `tbody` | default, binder | 表格主体，根据 `data` 自动填充。                                                                                               |
| `tfoot` | —               | 位于 `tbody` 下方的表尾栏（例如汇总计数或批量选择操作）。配合 `table.gridline` 时，除非指定 `ankle`，否则接合样式沿用 `neck`。 |

---

## 实例方法

<a id="instance-methods"></a>

### 数据与显示

<a id="data--display"></a>

| 方法                            | 说明                                                                                                                                                                       |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `table.redraw()`                | 根据当前 `data`/`theads` 重建 `thead` 与 `tbody`。按微任务合并执行；返回 `Promise<void>`（延迟渲染期间为空操作）。                                                         |
| `table.clear(theadOnly?)`       | 清除行、数据、表头、展开状态、筛选器和排序状态。传入 `true` 仅保留 `tneck` 和 `tfoot` 插槽内容，仍会清除行和数据。该结构性操作不遵循继承的 `clearable: false` 值重置保护。 |
| `table.recalculateSize()`       | 合并并调度在下一绘制帧执行原生列宽计算。返回的 Promise 不作为最终几何尺寸的同步屏障。                                                                                      |
| `table.adjustWidth(col, delta)` | 手动按 `delta` 像素调整指定列的宽度。                                                                                                                                      |
| `table.hydrate()`               | 立即激活（hydrate）处于 `deferRender` 状态的表格，渲染表头与主体并触发 `'hydrate'` 事件。返回 `Promise<void>`。                                                            |
| `table.prepareForPrint()`       | 若处于延迟渲染则先激活，并等待待执行或进行中的重绘、列宽计算以及已调度的 `adjustWidth` / 水平滚动列宽写入完成，以便打印。返回 `Promise<void>`。                            |

### 行/列访问

<a id="rowcolumn-access"></a>

| 方法                              | 说明                                                       |
| --------------------------------- | ---------------------------------------------------------- |
| `table.getRow(pKey)`              | 按主键获取某行的全部单元格（`TomatoTd[]`）。               |
| `table.getDrawedRow(pKey)`        | 仅获取某行已渲染的单元格。                                 |
| `table.getColumn(colIdx)`         | 按列索引获取某列的全部单元格。                             |
| `table.getDrawedColumn(colIdx)`   | 仅获取某列已渲染的单元格。                                 |
| `table.locateTd(pKey, colIdx)`    | 按行主键和列索引查找特定单元格元素。                       |
| `table.resolveCell(pKey, colIdx)` | 查找该坐标对应的已显示合并锚点或普通源单元格。             |
| `table.revealCell(pKey, colIdx)`  | 在表格主体内将其滚动至可见后，返回该显示单元格的 Promise。 |

### 选择

<a id="selection"></a>

| 方法                                               | 说明                                                                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `table.getCheckedRows()`                           | 获取所有已选中行的完整行数据。                                                             |
| `table.getCheckedValue()`                          | 获取已选中行的值（依据 `valueIndex`）。                                                    |
| `table.setCheckedRows(pKeys)`                      | 通过主键数组以编程方式设置选中行。                                                         |
| `table.toggleCheckRow(pKey, force?, updateValue?)` | 切换指定行的选中状态。`updateValue` 默认为 `false`；传入 `true` 可同步输入值及其变更通知。 |

### 排序与筛选

<a id="sorting--filtering"></a>

| 方法                      | 说明                                                                                                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `table.sortTable(th?)`    | 按指定列排序。未传入 `th` 时重新应用当前排序器。                                                                                                                                         |
| `table.filter(condition)` | 应用 `(value, row) => boolean` 回调。未指定列时，`value` 为 `undefined` 且 `row` 为单元格值数组。使用 `filter(colIdx, condition)` 可接收该列的值，或传入 `Map<number, FilterCallback>`。 |
| `table.resetFilter()`     | 清除所有已激活的筛选器。                                                                                                                                                                 |

---

## 表格单元格 API

<a id="table-cell-api"></a>

### 绑定到单元格 DOM 元素的访问器

<a id="accessors-bound-to-cell-dom-elements"></a>

当单元格根据列 `type` 通过 `ElementFactory` 构建时，以下访问器会通过 `Object.defineProperties` 绑定到每个单元格的 DOM 元素上（参见 `TomatoTh.bindMethods`，第 391-436 行）。在元素回调（`onvaluechange`、`formatter`、`onclick` 等）内部，可通过 `this.col(...)`、`this.rowData` 等方式访问。

| 属性               | 类型          | 说明                                                                                                        |
| ------------------ | ------------- | ----------------------------------------------------------------------------------------------------------- |
| `this.jamtd`       | `TomatoTd`    | 当前表格单元格数据对象，可访问 `value`、`pKey`、`colIdx`、`th`、`table`、`row`、`col`、`dom` 等单元格属性。 |
| `this.col(colIdx)` | `function`    | 按列索引获取**同一行**中另一列的值。例如：`this.col(0)` 返回第一列的值。                                    |
| `this.row(pKey)`   | `function`    | 按主键获取**同一列**中另一行的值。例如：`this.row(2)` 返回主键为 `2` 的行在本列中的值。                     |
| `this.params`      | `Dictionary`  | 该列完整的 `ThOption` 参数（`dataDef` 条目中排除控制键后的所有键）。                                        |
| `this.rowData`     | `Dictionary`  | 当前行的单元格值，键名依次取列标题（`cap`）、否则 `name`、否则 `key`。这些键名可能与输入记录的键名不同。    |
| `this.colHolder`   | `HTMLElement` | 列底层容器元素（注入在该列背后的背景/样式元素）。                                                           |
| `this.colDecor`    | `HTMLElement` | 列装饰元素（例如列边缘的高亮条）。                                                                          |
| `this.rowHolder`   | `HTMLElement` | 行底层容器元素（注入在该行背后的背景/样式元素）。                                                           |
| `this.rowDecor`    | `HTMLElement` | 行装饰元素（例如行边缘的高亮条）。                                                                          |
| `this.cmpt`        | `Component`   | 构建该表格的 JAML `Component`（可用于创建作用域样式表）。                                                   |
| `this.model`       | `Model`       | 根 JAML `Model` 实例。                                                                                      |

### `TomatoTd` 属性

<a id="tomatotd-properties"></a>

每个单元格都是一个 `TomatoTd` 实例，可通过 `this.jamtd` 或 `table.locateTd()` 等方法的返回值访问。关键属性如下：

| 属性                    | 类型          | 说明                                                                                                         |
| ----------------------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
| `td.value`              | `any`         | 获取或设置单元格的显示值。赋值会通过 `setParams()` 触发 DOM 更新。                                           |
| `td.pKey` / `td.rowIdx` | `PKey`        | 行的主键——默认为数字索引；当定义了 `isKey` 列时为复合字符串键。                                              |
| `td.colIdx`             | `number`      | 该列在原始 `dataDef` 数组中的索引。                                                                          |
| `td.th`                 | `TomatoTh`    | 该单元格所属列的列头对象。                                                                                   |
| `td.table`              | `TomatoTable` | 父级表格实例。                                                                                               |
| `td.checked`            | `boolean`     | 获取或设置该行是否被选中（用于复选框/单选框表格）。                                                          |
| `td.row`                | `number`      | 视觉行位置（从 1 开始，按筛选和排序后计算）。                                                                |
| `td.col`                | `number`      | 视觉列位置（从 1 开始，按列重排和隐藏后计算）。                                                              |
| `td.rowspan`            | `number`      | 合并单元格的行跨度。                                                                                         |
| `td.colspan`            | `number`      | 合并单元格的列跨度。                                                                                         |
| `td.dom`                | `HTMLElement` | 单元格的 DOM 元素。                                                                                          |
| `td.dom.rowHolder`      | `HTMLElement` | 该单元格对应的行底层容器元素。                                                                               |
| `td.dom.rowDecor`       | `HTMLElement` | 该单元格对应的行装饰元素。                                                                                   |
| `td.state`              | `RowState`    | 来自 `table.rowProfile` 的当前行数据/选择状态，包含 `indeterminate`；详见[行状态](#rowprofile--row-states)。 |
| `td.mergedWithUpper`    | `boolean`     | 该单元格是否与上方单元格合并（由 `mergable` 使用）。                                                         |
| `td.upperTd`            | `TomatoTd`    | 同一列中紧邻其上方的单元格（用于合并遍历）。                                                                 |
| `td.lowerTd`            | `TomatoTd`    | 同一列中紧邻其下方的单元格。                                                                                 |
| `td.leftTd`             | `TomatoTd`    | 同一行中左侧相邻的单元格。                                                                                   |
| `td.rightTd`            | `TomatoTd`    | 同一行中右侧相邻的单元格。                                                                                   |
| `td.mergedWith`         | `TomatoTd[]`  | 同一合并块内所有 `TomatoTd` 实例的数组（包含当前单元格）。                                                   |

### 其他表格属性

<a id="additional-table-properties"></a>

| 属性                     | 类型         | 说明                                                                                   |
| ------------------------ | ------------ | -------------------------------------------------------------------------------------- |
| `table.rowTotal`         | `number`     | 可见行（未被筛选、未被排除）的总数。                                                   |
| `table.sortedPKeys`      | `PKey[]`     | 按当前排序顺序排列的全部行主键数组。                                                   |
| `table.pKeys2Draw`       | `PKey[]`     | 经筛选和排序后当前可见的行主键数组。                                                   |
| `table.th2Draw`          | `TomatoTh[]` | 当前可见的列头数组（未隐藏，按 `order` 排序）。                                        |
| `table.colIndices2Draw`  | `number[]`   | 按绘制顺序排列的当前可见列索引数组。                                                   |
| `table.isRenderDeferred` | `boolean`    | 只读标志：当 `deferRender` 暂缓表头和单元格 DOM 构建直至激活（hydration）时为 `true`。 |

---

## 示例

<a id="examples"></a>

### 回复中的类型化列

<a id="typed-columns-in-a-reply"></a>

`type: 'zestTable'` 自动设置 `type: 'table'`、`variant: 'standard'`、`width: '100%'` 与 `table.stretchrow`，让当前激活主题托管表头、行号、网格线、斑马纹和悬停反馈。为每列配置与其值匹配的元素：`menu` 将编码映射为标签，`indicator-number` 添加单位，带 `valueStates` 与 `color.stateMap` 的 `progress` 则展示比率及其状态。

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

### 带排序和筛选的列定义

<a id="column-definitions-with-sorting-and-filtering"></a>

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

### 复选框行选择（拖选）

<a id="row-selection-with-checkbox-drag-to-select"></a>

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

### 冻结列与自定义单元格样式（`ontdbuild`）

<a id="frozen-columns-and-custom-cell-styling-ontdbuild"></a>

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

### 合并单元格与分页

<a id="merged-cells-and-pagination"></a>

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

### 带自定义数据的行点击处理函数

<a id="row-click-handler-with-custom-data"></a>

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

## 注意事项

<a id="notes"></a>

-   主键（`pKeys`）根据行索引计算，或根据 `theads` 定义中标记了 `isKey` 的列计算。
-   表头中的 `checkAll` 开关用于切换所有可见行的选中状态。当仅有部分行被选中时，它会显示为 `indeterminate` 状态。
-   排序和筛选会累积生效。筛选器按列索引存储在 `Map<number, FilterCallback>` 中。
-   为某列设置 `mergable` 后，排序后值相同的连续行会在视觉上合并为一个单元格。
-   用户可通过表头之间的拖拽手柄调整列宽。`widthAdjustLimit` 用于设置最小列宽（单位 px）。
-   可配置 `alternateDraw` 钩子（继承自 `AbstractElement`）以实现自定义渲染策略（例如虚拟滚动）。

## 分组表头

<a id="grouped-headers"></a>

在相邻的 `dataDef` 条目上设置 `group`，可将它们归入同一个共享表头之下。未分组的列会纵向跨越表头行。相同且相邻的分组标签会在各自的冻结区或滚动区内合并；冻结列边界会拆分分组。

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

## 行详情与嵌套行

<a id="row-details-and-nested-rows"></a>

`onrowdetailbuild(container, pKey)` 会在行详情首次展开时构建详情面板。折叠时会保留该面板，因此输入状态在重新展开后仍会保留，直到该行被移除时才释放。详情面板会使用先前行跨行单元格之后剩余的可用列。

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

对象行可包含 `children` 数组。使用 `isKey` 定义稳定的主键，并在节点列中放置 `toggleRowChildren` 或 `toggleRowChildrenIcon` usage。排序时后代行会保持在其父行之下。筛选会将匹配的后代行连同其祖先一起显现；筛选生效期间会保持展开状态。

| 方法 / 事件                                                       | 说明                                                 |
| ----------------------------------------------------------------- | ---------------------------------------------------- |
| `canExpandRow(pKey)`                                              | 可见行是否具有详情构建器以及用于详情面板的可用列     |
| `isRowExpanded(pKey)` / `toggleRowDetail(pKey, force?)`           | 检查或切换详情展开状态；切换方法返回最终状态         |
| `getRowDetail(pKey)`                                              | 获取已保留的延迟创建详情对象（若已创建）             |
| `hasExpandedRowDetails`                                           | 当前是否存在已展开的可见详情面板                     |
| `hasRowChildren(pKey)` / `getRowLevel(pKey)`                      | 检查层级结构；根层级为 0                             |
| `isRowChildrenExpanded(pKey)` / `toggleRowChildren(pKey, force?)` | 检查或切换后代行的可见性                             |
| `rowdetailchange` / `rowchildrenchange`                           | 在 `event.detail` 中携带 `{ pKey, expanded }` 的事件 |
| `getCheckedOptions()`                                             | 以 `{ name, value }` 单元格选项数组形式返回已选中行  |
| `getCheckedDoms()`                                                | 返回已选中行的已渲染单元格 DOM                       |

当存在已展开的详情面板时，`table.fixedrowheight` 会临时渲染完整的可见表格主体，使面板能按其自然高度展示。所有可见详情面板折叠后即恢复虚拟滚动。它还会在根字体大小变化时实时刷新基于 `rem` 的行高与树形行间距。网格线、斑马纹和 bento 样式同样适用于详情面板。

## 延迟渲染

<a id="deferred-rendering"></a>

设置 `deferRender: true` 可推迟离屏表格的表头和单元格 DOM 构建，直到表格接近视口（Markdown 表格在非 `printMode` 下会自动启用此选项）。

-   处于延迟状态时（`table.isRenderDeferred === true`，宿主类名为 `jam-table-deferred`），`<jam-table>` 会保留其 DOM 标识、`theads`、行模型（`data`、`pKeys`、`addRows`、`setRow`）以及估算的最小高度（`--jam-deferred-height`），同时跳过表头/单元格 DOM 创建、尺寸监听和列宽计算。
-   当宿主接近文档视口（`IntersectionObserver`，`rootMargin: '600px 0px'`）、触发 `beforeprint`、`deferRender` 被设为 `false`，或调用 `await table.hydrate()` / `await table.prepareForPrint()` 时，将执行激活（hydration）。
-   激活完成表头和主体渲染后会触发 `'hydrate'` 事件。`prepareForPrint()` 在 resolve 之前会等待激活、待执行或进行中的重绘、列宽计算，以及在 `adjustWidth()` 或水平滚动 `recalculateSize()` 之后已调度的列宽写入完成，从而保证紧随其后的打印读取能获取最终的列几何尺寸。
