# 主题

[English](theme.md)

JAML 主题结合了语义角色、令牌值与样式表配方。页面作者负责描述每个区域的职责；主题则依据角色、变体、父级上下文和状态选择其视觉表现。

```text
element type + stylize + variant + parent context + state
    -> native/theme recipe -> token values -> rendered appearance

authoring ref -> registered sys / cmpt / chart
    -> active Tokens and CSS variables; chart values cook per element
```

## 面向主题作者

<a id="for-theme-authors"></a>

本页将主题相关的各类问题路由到各自归属的参考文档。按任务需要打开对应页面即可：

| 问题                                               | 归属参考                                              |
| -------------------------------------------------- | ----------------------------------------------------- |
| 这个区域应使用哪种角色？变体如何工作？             | [样式角色（Stylize）](./stylize.zh.md)                |
| 各个角色在页面上位于何处？                         | [样式角色线框图](./stylize-wireframes.zh.md)          |
| 这是编写期原语、系统令牌、组件令牌，还是图表配方？ | [令牌](./tokens.zh.md)                                |
| 数值如何自适应明暗模式、强调色与背景？             | [主题色彩](./color.zh.md)、[色彩系统](../color.zh.md) |
| JavaScript 样式选择器与 SCSS 有何区别？            | [样式表](./stylesheets.zh.md)                         |
| 设计导入/导出应如何定位一条视觉声明？              | [配方](./recipe.zh.md)                                |
| 哪些选择器、部件与变量可以重新定制某个元素的样式？ | [样式剖析](./anatomy.zh.md)                           |
| 主题如何组织目录与注册？                           | [主题结构](./structure.zh.md)                         |
| 如何完整实现并评审一套主题？                       | [主题编写](./authoring.zh.md)                         |

## 文档导航

<a id="docs"></a>

上表为主题专题地图。主题编写之外的元素、绑定、样式与插件，请参阅 [JAML 参考总览](../index.zh.md)。

如需构建设置界面，请先阅读 [主题面板组合与就绪时机](../JAML/component.zh.md#theme-panel-composition-and-readiness)，再展开其工厂函数或挂载已注册面板。

## 主题自适应 JAML

<a id="theme-adaptive-jaml"></a>

先选择语义角色，再补充负责特定局部视觉处理的公开样式。下面这个面板使用了基于令牌的原生配方：

```json jaml-playground
{
    "type": "container",
    "stylize": "panel",
    "styles": ["border(radius:m)", "border.subtle", "border.s", "color.default", "with.elevation", "shadow.s"],
    "components": [{ "type": "label", "cap": "Theme-aware panel" }]
}
```

选择视觉处理方式前，请阅读[角色与样式插件组合](./stylize.zh.md#runtime-stylize-variant-and-style-plugins)。[令牌使用方式](./tokens.zh.md#consuming-tokens)涵盖 JavaScript、JAML CSS 与 SCSS。[自适应色彩 API](../color.zh.md)负责颜色构造与前景对比度规则。

组合语义边框与宽度预设时，应将语义边框放在前面，因为它会提供默认宽度。`with.elevation` 负责选择表面处理方式；`shadow.*` 负责增加景深阴影。

## 主题样式变体

<a id="theme-style-variants"></a>

`stylize: "list-legend"` 与 `stylize: "list", variant: "legend"` 都会选中同一个角色变体。运行时契约见[样式角色](./stylize.zh.md)，主题配方写法见[变体选择器](./stylesheets.zh.md#variant-selectors)。主题必须提供对应的替代配方，变体才会呈现独立外观。

使用[标准角色配方](./authoring.zh.md#standard-role-recipes)，即可为主题中的地图、表格、图表、日历和列表赋予标准视觉处理。

## 分层结构

<a id="layers"></a>

[令牌](./tokens.zh.md)负责定义分层模型与注册契约。`ref` 是编写期数据；`sys` 与精简的 `cmpt` 提供运行时数值；`chart` 则面向图表元素进行编译求值。[配方路径](./recipe.zh.md)是设计期地址，最终会编译为样式表声明。

## 当前模型

<a id="current-model"></a>

每个主题拥有独立的目录，仅在需要时导入共享的编写期基础模块。模块与色板组合请参阅[主题结构](./structure.zh.md)，明暗模式取值请参阅[模式覆盖](./tokens.zh.md#mode-specific-overrides)。

每个主题通过 `shellGutter?: boolean` 声明默认的外壳间距模式（默认为 `false`，即贴边外壳；设为 `true` 则默认采用留白悬浮面板），并借助 [`cmpt.shell` 令牌](./tokens.zh.md#cmpt)与[可切换外壳配方](./stylesheets.zh.md#switchable-flush-and-guttered-shells)同时支持两种模式。用户与应用均可在运行时通过 [`jam.shellGutter`](../utils.zh.md#shell-gutter-control) 覆盖该偏好。

## 设计规范采纳策略

<a id="design-spec-adoption-policy"></a>

将外部设计系统、Figma 资产清单和组件对照表用作词汇参考与覆盖度检查工具，将其中有价值的语义概念转译到对应的 JAML 分层中。它们不会取代 JAML 的角色语义，也不需要建立一套平行的运行时令牌树。导入/导出语法归属于[配方](./recipe.zh.md)。

## 样式角色与配方

<a id="stylize-and-recipes"></a>

[样式角色](./stylize.zh.md)定义角色含义、相近角色取舍以及父子职责划分。[样式表](./stylesheets.zh.md)定义选择器策略、上下文颜色、状态与视觉光学配方。新增替代主题时，请将这些定义维护在各自归属的文档页面中。

## 核心原则

<a id="prime-rules"></a>

请先遵循[四项核心编写规范](./authoring.zh.md#four-governing-rules)，再对照[主题完备性检查清单](./authoring.zh.md#theme-complete-checklist)逐项核验。设计契约与当前已实现的基础配方是两种不同的证据，[运行时角色覆盖范围](./stylize.zh.md#runtime-contract)明确界定了两者的边界。

## 决策规则

<a id="decision-rule"></a>

借助[令牌归属表](./tokens.zh.md)决定数值应放入哪一层，借助[样式表边界](./stylesheets.zh.md#static-css-vs-runtime-style-plugins)决定行为归属何处。应用状态应保留在 JAML 及其数据模型中。

在主题面板中切换强调色或色彩集时，会清除当前色板的选中标记；再次选择色板则会重新应用该色板的全部配置。关于持久化与 `System` 强调色选项，请参阅[系统主题集成](../color.zh.md#system-theme-and-saved-choices)。
