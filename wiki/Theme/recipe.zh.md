# 配方

[English](recipe.md)

配方（recipe）是样式目标在设计时的寻址路径。

它让设计、工程、工具和智能体无需共享 CSS 选择器或 DOM 细节，即可指向主题中的同一目标位置。

```text
Figma variables
-> recipe paths
-> import/export tooling
-> theme stylesheets
-> runtime CSS
```

配方不是运行时令牌、CSS 变量，也不是新的样式引擎。它们会在进入运行时之前完成编译消除。

## 快速示例

<a id="quick-example"></a>

```text
button.default.hover.backgroundColor
```

含义如下：

-   查找目标 `button`
-   使用默认类型，即不带 `type` 属性
-   处于 `hover` 状态时
-   设置 `backgroundColor`

在导入阶段，该路径可编译为：

```scss
.jam-button-style:not([type]):hover {
    background-color: var(--jam-color-primary-film);
}
```

配方说明值应当归属何处。在设计交付中，该值可以指向运行时 `sys`/精简 `cmpt` 令牌，或由导入工具在进入运行时前解析的编写期 `ref` 路径。

## 路径结构

<a id="path-shape"></a>

配方路径使用点号分隔：

```text
node[.node-or-type-or-state*].cssProperty
node[.node-or-type-or-state*].compositeProperty.part
```

最终 CSS 属性或复合属性分部之前的每个分段，都会根据可枚举词表进行识别：

-   `node`：角色、元素或元素子级目标，可附带预定义的 `-[trait]`
-   `type`：元素的类型值
-   `state`：`CSSStates` 键
-   `cssProperty`：末尾的驼峰命名（camelCase）CSS 属性
-   `compositeProperty.part`：经批准的 Figma 拆分属性分部，例如 `gradient.color1` 或 `shadow.blur`

导入器依据可枚举词表决定每个分段的含义。如果某个分段在当前上下文中可能对应不止一种含义，校验必须直接失败，而不是猜测。

推荐写法：

```text
button.default.backgroundColor
button.backgroundColor
button-withacbg.backgroundColor
tile.table.td.lineHeight
tile.table-stripy.td-odd.backgroundColor
card.gradient.color1
card.shadow.blur
```

避免写法：

```text
button.default.background.color
button.bg
tile.table.tr:nth-child(odd).td.backgroundColor
button.withacbg.backgroundColor
```

配方是语义路径，不是 CSS 选择器。

## 节点

<a id="nodes"></a>

节点（node）是导入器能够识别的目标，来源于三类词表：

-   角色节点：包括 `app`、`main`、`sidebar`、`nav`、`panel`、`tile` 等，转换为 `.jam-[stylize]-style`
-   元素节点：去掉前缀 `jam-` 后的元素标签名
-   元素子级节点：元素内部的插槽（slot）、部件（part）或预定义子类名

```text
tile
sidebar
nav
indicator
cap
icon
td
```

节点会编译为对应的角色或元素选择器：

```text
tile -> .jam-tile-style
sidebar -> .jam-sidebar-style
indicator -> jam-indicator
```

元素节点在配方中使用去掉前缀 `jam-` 的标签名：

```text
indicator -> jam-indicator
table -> jam-table
```

当角色与元素同名时，以角色节点优先。这类名称目前包括 `button`、`card`、`wrapper` 和 `container`。例如，`button` 会编译为 `.jam-button-style`，而不是 `jam-button`。

元素子级节点在其父元素的上下文中解析。例如，indicator 的 `cap` 插槽会编译为 `[slot='cap']`：

```text
tile.indicator.cap.fontWeight
```

编译结果如下：

```scss
.jam-tile-style > jam-indicator > [slot='cap'] {
    font-weight: [resolved token];
}
```

节点可以通过 `-[trait]` 附带预定义特征（trait）。

```text
button-withacbg
indicator-withacshade
wrapper-withdivider
table-stripy
table-gridline
td-odd
td-even
```

特征不能单独作为路径分段：

```text
button.withacbg.backgroundColor
```

应将角色或元素与特征合并书写：

```text
button-withacbg.backgroundColor
tile.table-stripy.td-odd.backgroundColor
```

其编译结果如下：

```scss
.jam-button-style.jam-with-acbg {
    background-color: [resolved token];
}

.jam-tile-style > jam-table.jam-stripy > .jam-td[pos*='odd'] {
    background-color: [resolved token];
}
```

特征属于共享的设计/构建词表，而非任意字符串。

应保持特征简短且意图明确。如果路径开始膨胀成如下形式，通常说明模型需要更清晰的节点、类型、状态或样式表规则：

```text
button-withacbg-compact-interactive-bordered.backgroundColor
```

不带类型或状态的路径会广泛作用于该节点：

```text
button.backgroundColor
```

编译结果如下：

```scss
.jam-button-style {
    background-color: [resolved token];
}
```

这意味着除非有更具体的配方将其覆盖，否则它会同时影响默认、带类型及带特征的所有按钮。

## 类型

<a id="types"></a>

类型分段用于匹配元素的 `type` 属性。

```text
button.ghost.backgroundColor
```

编译结果如下：

```scss
.jam-button-style[type='ghost'] {
    background-color: [resolved token];
}
```

特殊类型 `default` 表示“不含 `type` 属性”：

```text
button.default.backgroundColor
```

编译结果如下：

```scss
.jam-button-style:not([type]) {
    background-color: [resolved token];
}
```

仅当设计明确只想针对默认类型时才书写 `default`。如果路径需要覆盖所有类型，请省略类型分段：

```text
button.backgroundColor
```

已知类型值可按元素枚举。示例如下：

```text
button.default
button.ghost
button.fab
button.outline
buttongroup.ghostradio
buttongroup.outlinecheckbox
option.radio
option.checkbox
input.number
input.code
input.color
input.range
```

## 状态

<a id="states"></a>

状态分段用于匹配受支持的 `CSSStates` 键。

```text
button.default.hover.backgroundColor
```

编译结果如下：

```scss
.jam-button-style:not([type]):hover {
    background-color: [resolved token];
}
```

受支持的状态：

```text
before
after
hover
active
focus
disabled
indeterminate
checked
```

不要记录或导入不受支持的状态，例如 `selected`、`open` 或 `loading`。

## 属性

<a id="properties"></a>

常规配方路径以驼峰命名（camelCase）的 CSS 属性结尾：

```text
backgroundColor
lineHeight
borderRadius
gridTemplateColumns
```

不要拆分或重命名 CSS 属性：

```text
background.color
bg
radius
```

### Figma 拆分的复合属性

<a id="figma-split-composite-properties"></a>

Figma 无法将部分 CSS 简写值表示为单个变量。对于这些值，配方采用固定的复合分部，而不是任意嵌套属性名。

渐变分部：

```text
gradient.type
gradient.color1
gradient.color2
```

`gradient.type` 接受 `linear` 或 `radial`。如果未提供类型，导入时默认视为 `linear`。

阴影分部：

```text
shadow.x
shadow.y
shadow.blur
shadow.spread
shadow.inset
```

`shadow.inset` 为类布尔值：`true` 表示内阴影；省略或 `false` 表示常规外阴影。

文本阴影分部：

```text
textShadow.x
textShadow.y
textShadow.blur
```

以上是唯一经批准的拆分属性组，仅供 Figma 导入/导出使用。导入器必须在进入运行时之前将它们重新组合成真实的生成 CSS。

生成的 CSS 会选择实际的声明目标，例如 `gradient` 对应 `background-image`，`shadow` 对应 `box-shadow`，`textShadow` 对应 `text-shadow`。

## 值引用

<a id="value-references"></a>

配方路径通常映射到运行时令牌引用或编写期引用路径。固定枚举或布尔分部（如 `gradient.type` 与 `shadow.inset`）可以直接使用其结构化值。阴影的 `x`/`y`/`blur` 分部使用绝对 `ref.shadow` 几何量；文本阴影分部使用 `relX`/`relY`/`relBlur`。尽管规范化的编写期引用不含 spread 标度，仅用于配方的 `shadow.spread` 仍是有效的导入数据。生成的样式表负责最终简写组合，并在进入运行时前解析所有 `ref` 路径。

```json
{
    "button.default.backgroundColor": "sys.color.surface.default",
    "button.default.hover.backgroundColor": "sys.color.primary.film",
    "button-withacbg.backgroundColor": "sys.color.primary.default",
    "card.gradient.type": "linear",
    "card.gradient.color1": "sys.color.surface.default",
    "card.gradient.color2": "sys.color.elevated.default",
    "card.shadow.x": "ref.shadow.x[5]",
    "card.shadow.y": "ref.shadow.y[5]",
    "card.shadow.blur": "ref.shadow.blur[0]",
    "card.shadow.spread": "0rem",
    "card.shadow.inset": false,
    "label.textShadow.x": "ref.shadow.relX[0]",
    "label.textShadow.y": "ref.shadow.relY[1]",
    "label.textShadow.blur": "ref.shadow.relBlur[2]"
}
```

可复用决策使用运行时令牌引用：

```text
sys.color.primary.film
sys.space.m
cmpt.input.borderRadius
```

稳定的源基础图元使用编写期引用路径：

```text
ref.border.radius[4]
ref.shadow.blur[0]
```

导入工具必须将这些 `ref` 路径替换为其解析后的值或生成声明；它们绝不会变成运行时的 `Tokens.ref` 条目或 `--jam-ref-*` 自定义属性。

设计交付不应将原始 CSS 字面量作为普通配方值。一次性机械样式应保留在生成的样式表 CSS 中，也不要将每个导入的配方值都变成 `cmpt` 或 `--jam-recipe-*`。`linear`、`radial`、`true`、`false` 等固定结构分部可保持直接值。`shadow.spread` 可以使用 `0rem` 等直接导入值；其余阴影与文本阴影几何分部在存在合适项时应使用规范化的 `ref.shadow` 基础图元。

## Figma 交付

<a id="figma-handoff"></a>

Figma 可以按设计团队偏好的方式组织变量，但导出时必须将每个设计值解析为唯一一条规范配方路径。

设计师可以像文件夹树一样阅读配方。这仅作为理解视图；真实配方路径仍然以点号分隔。

```text
button.default.hover.backgroundColor
```

可以理解为：

```text
button/
  backgroundColor
  default/
    hover/
      backgroundColor
  fab/
    backgroundColor
    hover/
      backgroundColor
  outline/
    backgroundColor
    hover/
      backgroundColor
```

`default` 是显式的类型目标，表示元素不带 `type` 属性。

以下差异至关重要：

| 配方                             | 含义                                                                   | 导入目标                            |
| -------------------------------- | ---------------------------------------------------------------------- | ----------------------------------- |
| `button.backgroundColor`         | 所有按钮，包括默认按钮、`fab`、`cta`、`outline` 以及其他任意带类型按钮 | `.jam-button-style`                 |
| `button.default.backgroundColor` | 仅限默认按钮，即不带 `type` 的按钮                                     | `.jam-button-style:not([type])`     |
| `button.fab.backgroundColor`     | 仅限 `fab` 按钮                                                        | `.jam-button-style[type='fab']`     |
| `button.outline.backgroundColor` | 仅限 `outline` 按钮                                                    | `.jam-button-style[type='outline']` |

| 配方                                   | 值                           | 说明                     |
| -------------------------------------- | ---------------------------- | ------------------------ |
| `button.default.backgroundColor`       | `sys.color.surface.default`  | 默认按钮背景             |
| `button.default.hover.backgroundColor` | `sys.color.primary.film`     | 默认按钮悬停背景         |
| `button.backgroundColor`               | `sys.color.surface.default`  | 所有按钮背景             |
| `button-withacbg.backgroundColor`      | `sys.color.primary.default`  | 带强调色背景辅助类的按钮 |
| `card.gradient.color1`                 | `sys.color.surface.default`  | 第一渐变色               |
| `card.gradient.color2`                 | `sys.color.elevated.default` | 第二渐变色               |
| `card.shadow.blur`                     | `ref.shadow.blur[0]`         | 阴影模糊分部             |

这使得工程侧无需解读截图或 Figma 分组结构即可导入数值。

## 导入/导出工具

<a id="importexport-tooling"></a>

选择器细节由导入/导出工具掌握，设计师与运行时均无需了解。

编译配方之前，导入器必须对照可枚举词表解析每个分段：

-   角色与元素
-   元素子级目标，如插槽、部件及预定义子类名
-   元素 `type` 值
-   `CSSStates`
-   附带预定义 `-[trait]` 的节点
-   CSS 属性
-   经批准的 `gradient`、`shadow` 与 `textShadow` 复合属性分部

导入器应当为这些类别使用显式识别器。只要词表能够识别该分段，就不要根据字符串形态推断含义。

运行时仅接收生成的样式表。

### 固定选择器规则

<a id="fixed-selector-rules"></a>

通用节点：

```text
button.backgroundColor -> .jam-button-style
```

默认类型：

```text
button.default.backgroundColor -> .jam-button-style:not([type])
```

具名类型：

```text
button.ghost.backgroundColor -> .jam-button-style[type='ghost']
input.range.backgroundColor -> jam-input[type='range']
```

状态：

```text
button.default.hover.backgroundColor -> .jam-button-style:not([type]):hover
```

基于类的特征：

```text
button-withacbg -> .jam-button-style.jam-with-acbg
button-withacshade -> .jam-button-style.jam-with-acshade
button-noicon.cap -> .jam-button-style.jam-no-icon > [slot='cap']
```

紧凑型 `with` / `no` 特征名在前缀后添加一个连字符：

```text
withbg -> .jam-with-bg
withacshade -> .jam-with-acshade
nobg -> .jam-no-bg
noicon -> .jam-no-icon
```

位置特征使用属性选择器：

```text
td-left -> .jam-td[pos*=left]
td-odd -> .jam-td[pos*=odd]
td-even -> .jam-td[pos*=even]
```

这些仅为导入/导出器规则。配方作者无需背诵选择器输出。

## 校验规则

<a id="validation-rules"></a>

遇到以下情况时必须明确报错：

-   未知的角色、元素、插槽、部件、特征、状态、类型或属性
-   单独作为路径分段的仅特征片段，例如 `button.withacbg.backgroundColor`
-   可被解读为多种类别的歧义分段
-   不受支持的值引用
-   未知的复合属性分部
-   重复路径
-   存在歧义的特征顺序
-   无法编译为真实选择器与声明的路径

配方的覆盖行为必须具有确定性。范围更广的路径优先于更具体的路径解析：

```text
button.backgroundColor
button.default.backgroundColor
button.default.hover.backgroundColor
```

## 命名稳定性

<a id="naming-stability"></a>

配方名称会成为共享语言。重命名节点、类型、状态或特征可能会影响 Figma 变量、配方文件、导入/导出映射、生成的样式表、文档以及智能体。

请将重命名视为迁移处理，必要时保留别名或迁移映射。

## 归属其他层的内容

<a id="belongs-elsewhere"></a>

仅将配方用于设计/构建交付的寻址路径。

运行时语义角色请使用 `stylize`：

```json
{
    "type": "container",
    "stylize": "sidebar"
}
```

主题/配色板决策使用 `sys`，稳定基础图元使用仅限编写期的 `ref`，可复用组件值使用精简 `cmpt`。在运行时注册前解析 `ref`。

选择器逻辑、布局、视觉配方、插槽、部件及 CSS 机制请放在主题样式表中。

## 成功标准

<a id="success-criteria"></a>

如果配方运作良好，应当满足：

-   设计师与工程师能够使用同一路径讨论主题目标。
-   导入与导出无需猜测视觉意图。
-   智能体能够通过查表查找路径，执行确定性的主题修改。
-   运行时完全不涉及配方解析，也不引入配方变量。
