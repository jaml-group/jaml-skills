# group

<!-- Generated from native authoring; do not edit. -->

[English](group.md)

`Styles.group.*` — 内容呈现与布局预设。

---

## 变体

<a id="variants"></a>

### `group.bento`

<a id="entry-group-bento"></a>

Bento 模块

为分组中的子项提供独立的块状表面。

添加 bento-group 类，并将内边距、边框、背景和阴影变量传给分组样式表。

可配合原生 grid 或 flex 布局；此样式提供表面外观，不提供数据或导航。

borderRadius 参数目前不会改变原生便当布局的圆角；请保留主题默认圆角。

位置参数顺序: `padding` → `borderStyle` → `borderColor` → `borderRadius` → `backgroundColor` → `backgroundImage` → `boxShadow`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `padding` | `numberOrString` | 内边距<br>单位: `rem` |
| `borderStyle` | `string` | 边框样式<br>选项: `solid`, `dashed`, `dotted` |
| `borderColor` | `string` | 边框颜色 |
| `borderRadius` | `numberOrString` | 边框圆角<br>单位: `rem` |
| `backgroundColor` | `string` | 背景颜色 |
| `backgroundImage` | `string` | 背景图片 |
| `boxShadow` | `string` | 阴影 |

Bento 网格布局。添加 `.jam-bento-group`，并依据当前活动主题的 `bento` 组件令牌为子项设置样式。显式传入的参数仅覆盖当前分组的对应值。

`borderRadius` 选项目前不会改变原生 bento 的圆角；请保留主题默认值。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['group.bento'],
        components: [
            { type: 'card', cap: 'Card 1' },
            { type: 'card', cap: 'Card 2' },
            { type: 'card', cap: 'Card 3' }
        ]
    }
];
```

### `group.gridline`

<a id="entry-group-gridline"></a>

网格线

在分组子项周围绘制相连的网格边框。

应用 gridline 变量，并在尺寸变化时重新计算用于内外边框的渲染位置标记。

子项需已完成布局；grid 或 flex 定位需另行选择。

位置参数顺序: `padding` → `width` → `style` → `rowStyle` → `rowWidth` → `colWidth` → `colStyle` → `color` → `radius` → `backgroundColor` → `outerWidth` → `outerColor` → `outerRadius` → `outerStyle`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `padding` | `numberOrString` | 内边距<br>单位: `rem` |
| `width` | `numberOrString` | 宽度<br>单位: `px` |
| `style` | `string` | 样式<br>选项: `solid`, `dashed`, `dotted` |
| `rowStyle` | `string` | 行样式<br>选项: `solid`, `dashed`, `dotted` |
| `rowWidth` | `numberOrString` | 行分隔线宽度<br>单位: `px` |
| `colWidth` | `numberOrString` | 列<br>单位: `px` |
| `colStyle` | `string` | 列样式<br>选项: `solid`, `dashed`, `dotted` |
| `color` | `string` | 颜色 |
| `radius` | `numberOrString` | 圆角<br>单位: `rem` |
| `backgroundColor` | `string` | 背景颜色 |
| `outerWidth` | `numberOrString` | 外框<br>单位: `px` |
| `outerColor` | `string` | 外框颜色 |
| `outerRadius` | `numberOrString` | 外框圆角<br>单位: `rem` |
| `outerStyle` | `string` | 外框样式<br>选项: `solid`, `dashed`, `dotted` |

子项之间的网格分隔线。添加 `.jam-gridline-group`，并在尺寸变化时重新计算子项位置。显式传入的参数仅覆盖当前分组所用的活动主题 `gridline` 组件令牌。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['group.gridline(color:var(--jam-color-primary-subtle);width:2)'],
        components: [
            { type: 'label', cap: 'Item A' },
            { type: 'label', cap: 'Item B' },
            { type: 'label', cap: 'Item C' }
        ]
    },
    {
        type: 'container',
        styles: ['group.gridline'],
        components: [
            { type: 'label', cap: 'Default color' },
            { type: 'label', cap: 'Item 2' }
        ]
    }
];
```

### `group.stripy`

<a id="entry-group-stripy"></a>

奇偶交替

在已渲染的分组中交替使用不同表面。

应用奇偶背景变量，并在尺寸变化时重新计算渲染位置标记。

表格单元格可使用 table.stripy；此预设装饰分组子项。

位置参数顺序: `padding` → `borderRadius` → `odd` → `even`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `padding` | `numberOrString` | 内边距<br>单位: `rem` |
| `borderRadius` | `numberOrString` | 边框圆角<br>单位: `rem` |
| `odd` | `string` | 奇数 |
| `even` | `string` | 偶数 |

奇偶交替的子项样式。添加 `.jam-stripy-group`，并在尺寸变化时重新计算奇偶位置。显式传入的参数仅覆盖当前分组所用的活动主题 `stripy` 组件令牌。

原生样式预设初始采用零间距，但未使用 `!important` 强制固定，因此调用方设置的间距可以覆盖该值。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['group.stripy'],
        components: [
            { type: 'label', cap: 'Row 1 (odd)' },
            { type: 'label', cap: 'Row 2 (even)' },
            { type: 'label', cap: 'Row 3 (odd)' },
            { type: 'label', cap: 'Row 4 (even)' }
        ]
    }
];
```

### `group.divider`

<a id="entry-group-divider"></a>

分割

使用原生分隔线分隔分组的直接子内容。

在符合条件的直接子项之前维护分隔线元素，随子项增删及方向变化同步更新。图层子项和分隔线子项被排除。

通过宿主上的共享所有权保留一组分隔线；最后一个所有者移除时，会断开观察并销毁所拥有的分隔线。

绘制单元格边框可使用 group.gridline；divider 会创建实际的子元素。

位置参数顺序: `padding` → `direction` → `length` → `width` → `color` → `opacity`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `padding` | `numberOrString` | 未提供 | 内边距<br>单位: `rem` |
| `direction` | `string` | `horizontal` | 方向<br>支持简写<br>选项: `horizontal`, `vertical`, `both` |
| `length` | `numberOrString` | 未提供 | 大小 |
| `width` | `numberOrString` | 未提供 | 宽度 |
| `color` | `string` | 未提供 | 颜色 |
| `opacity` | `number` | 未提供 | 透明度 |

在现有子项之间插入可见的分隔线元素，并在子项增删时保持同步。添加 `.jam-divider-group`。显式传入的视觉参数仅覆盖当前分组所用的活动主题 `divider` 组件令牌。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['flex(direction:row;gap:0.75rem)', 'group.divider(vertical)'],
        components: [
            { type: 'label', cap: 'Clean design' },
            { type: 'button', cap: 'Submit' }
        ]
    }
];
```

`group.divider` 同时替代了已移除的 `group.divided` 名称与已移除的 `flex.seperator` 变体。

## 内置 tile 配置

<a id="built-in-tile-profiles"></a>

Jam-UI 将分组样式绑定到两个编号的 tile/list 配置上。将 tile 的原生 `variant` 参数设为 `1` 可启用奇偶交替，设为 `2` 可启用分隔线。主题可将这两个精确选择器替换为其他分组样式；请参阅[主题样式表](../Theme/stylesheets.zh.md#variant-selectors)。

## 从 `Styles.stylize` 迁移

<a id="migration-from-stylesstylize"></a>

`Styles.stylize.*` 仍作为已弃用的兼容命名空间保留。新代码应使用以下映射：

| 已弃用               | 替代项           |
| -------------------- | ---------------- |
| `stylize.bento`      | `group.bento`    |
| `stylize.gridline`   | `group.gridline` |
| `stylize.oddeven`    | `group.stripy`   |
| `stylize.minimalism` | `group.divider`  |

Markdown 与 JSON 不再作为样式插件提供。其渲染器会设置运行时配置 `stylize: 'markdown'` 与 `stylize: 'json'`；请参阅[主题 Stylize](../Theme/stylize.zh.md#renderer-profiles)。

---

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['group.bento'],
    components: [
        { type: 'card', cap: 'Card 1' },
        { type: 'card', cap: 'Card 2' }
    ]
};
```
