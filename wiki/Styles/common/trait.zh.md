# common.trait

<!-- Generated from native authoring; do not edit. -->

[English](trait.md)

元素作用域的 `*.is.*`，以及 `Styles.with.*`、`Styles.no(...)` 和 `Styles.on.*` — 供运行时样式与主题系统使用的语义类辅助工具。

特性（trait）代表具名的视觉或结构角色。当类名属于共享样式词汇表的一部分时使用特性，而不要将其当作一次性选择器。如需任意类名或自定义后代规则，请参阅 [common.clazz](./clazz.zh.md)。

---

## 变体

<a id="variants"></a>

### `is`

<a id="entry-is"></a>

应用类型类

为路径选中的目标应用指定名称的框架特征。

将路径中紧邻 is 之前的片段追加到 type 参数后，构建特征类。因此，嵌套路径会生成针对特定目标的类。

需要匹配的样式表实现最终的类。

根路径 is 没有前置片段，当前会生成 jam-{type}-undefined 类。若不需要针对特定目标的后缀，应使用 clazz 指定明确的类名。生成的类须有对应样式表实现；此样式不会创建组件行为。

位置参数顺序: `type`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `type` | `string` | 类型<br>支持简写 |

添加身份特性，请在元素或插槽样式命名空间下使用。`is(type)` 会将传入的 `type` 与父级样式路径组合，例如 `button.is(action)` 会添加 `jam-action-button`。

元素作用域预设路径：

| 路径               | 类名          |
| ------------------ | ------------- |
| `label.is.subgrid` | `jam-subgrid` |

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Grid item',
        styles: ['label.is.subgrid']
    }
];
```

### `with`

<a id="entry-with"></a>

应用 with-* 类

为选定目标应用指定的 with 特征。

根据 type 参数构建 jam-with- 类。

目标样式表必须实现该具体特征。

任意名称不会自行产生行为；具体外观或生命周期有要求时，使用专用预设。

位置参数顺序: `type`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `type` | `string` | 类型<br>支持简写 |

添加正向视觉处理特性。通用形式 `with(type)` 会添加 `jam-with-{type}`；预设路径则使用框架约定的处理类名。

| 路径             | 类名              |
| ---------------- | ----------------- |
| `with.accent`    | `jam-bg-accent`   |
| `with.tint`      | `jam-bg-tint`     |
| `with.elevation` | `jam-bg-elevated` |

```javascript jaml-playground
export default [
    {
        type: 'badge',
        cap: 'Live',
        content: 'Online',
        styles: ['with.accent']
    }
];
```

### `no`

<a id="entry-no"></a>

应用 no-* 类

为选中的目标应用指定名称的 no 特征。

根据 type 参数构建 jam-no- 类。

目标样式表必须实现该特定特征。

任意名称不会创建行为；关注具体外观或生命周期时，使用专门的预设。

位置参数顺序: `type`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `type` | `string` | 类型<br>支持简写 |

添加 `jam-no-{type}` 形式的负向特性。既可直接通过 `Styles.no(type)` 调用，也可在通用元素与插槽样式命名空间下调用，例如 `button.no(icon)` 或 `cap.no(wrap)`。

```javascript jaml-playground
export default [
    {
        type: 'button',
        cap: 'Text only',
        styles: ['button.no(icon)']
    }
];
```

### `on`

<a id="entry-on"></a>

应用 on-* 类

将命名的 on 特征应用到所选目标。

根据 type 参数构建 jam-on- 类。

目标样式表必须实现该特定特征。

任意名称不会创建行为；需要具体外观或生命周期时使用专用预设。

位置参数顺序: `type`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `type` | `string` | 类型<br>支持简写 |

声明元素所处的表面上下文。通用形式 `on(type)` 会添加 `jam-on-{type}`；预设路径则为常见上下文配置框架的前景色方案。

| 路径        | 类名            |
| ----------- | --------------- |
| `on.accent` | `jam-on-accent` |
| `on.light`  | `jam-on-light`  |
| `on.dark`   | `jam-on-dark`   |

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'On primary',
        styles: ['background(color:var(--jam-color-primary-default))', 'on.accent']
    }
];
```

---

## 主题配方特性

<a id="theme-recipe-traits"></a>

运行时特性辅助工具生成 `jam-*` 类名。主题配方特性沿用同一套词汇，但配方路径在节点上以 `-[trait]` 声明特性，例如 `button-withacbg.backgroundColor`。导入/导出语法请参阅[主题配方](../../Theme/recipe.zh.md#nodes)。

## `is.subgrid`

<a id="entry-is-subgrid"></a>

子网格

将子元素标记为框架子网格布局的参与项。

添加 jam-subgrid；layout-subgrid 样式表使其使用 grid 显示模式，并按配置的子网格列数设置跨列范围。

用于提供列数的 layout.subgrid 宿主之下。

此标记本身不建立父级网格，也不提供列数。
