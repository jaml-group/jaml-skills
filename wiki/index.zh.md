# JAML 参考导览

[English](index.md)

编写、解释或诊断 JAML 时请从这里开始。这些文档由开发者、文档查看器以及 `jaml` 技能共同使用。每项契约都有唯一的归属页面，主题索引会指向对应页面。请按渐进顺序阅读：先看本导览，再读归属页面，最后定位到任务所需的具体章节。

查阅元素契约时，请遵循[元素目录](JAM-UI/JAM-UI.zh.md)中的实际链接；技能入口也包含基于该索引生成的精简导览。有文档记录的特化子类型与其基础元素共用指南。通过索引链接或定向搜索即可直达页面；当所需的完整契约已在上下文中时，无需重复查找。

查阅样式与插件契约时，请使用[样式索引](Styles/index.zh.md)或[插件索引](Plugins/index.zh.md)并直接阅读所选家族指南。每份指南都将用法、前提条件、示例与自动生成的参数类型、顺序、默认值及选项值结合在一起。请对照目标运行时核查文档标注的框架基线；缺失的事实应保持未知，切勿臆测。

构建新 UI 或可复用模块时，请先阅读[用 JAML 思考：意图与组合](JAML/purpose-and-composition.zh.md)。它展示了如何在决定几何布局之前，先选定语义归属方、复用其原生部件，并组合独立的业务模块。

构建嵌入在助手回复中的 UI 时，请阅读[为回复选择合适的 UI](JAML/conversational-ui.zh.md)：按当前宿主契约，优先选用契合的业务模块，其次是已注册的 CC，最后是原生 JAML。

如需环境配置、Wiki 链接、构建流程、首个可运行示例，或排查页面无法加载的问题，请先阅读[运行与测试 JAML](running-and-testing.zh.md)。

升级现有应用时，请阅读 [2.0 迁移说明](migration-2.0.zh.md)。涉及保留状态的检查器与文件查看器时，请参阅[抽屉与预览器](JAML/drawer-and-previewer.zh.md)。

## 各层职责

<a id="what-the-layers-do"></a>

| 概念                   | 负责内容                                 | 何时阅读                                                                                                                                 |
| ---------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| JAML 组件              | 声明式树、模型、绑定、条件渲染与生命周期 | 结构看 [JAML 格式](./JAML/jaml-format.zh.md)；状态看[绑定器](./JAML/binder.zh.md)；JavaScript 构建器看[组件 API](./JAML/component.zh.md) |
| 元素 `type`            | 具体控件、继承参数、插槽与事件           | 先看[元素目录](./JAM-UI/JAM-UI.zh.md)，再读对应元素页；插槽更新看[具名插槽生命周期](./JAM-UI/JAM-UI.zh.md#named-slot-lifecycle)          |
| `stylize` 与 `variant` | 语义化的呈现职责与备选主题配方           | [样式角色](./Theme/stylize.zh.md)，包含相近角色取舍与父级上下文                                                                          |
| 单数 `style`           | 局部 CSS 声明，支持受支持的令牌简写      | [CSS](./Styles/common/css.zh.md)                                                                                                         |
| 复数 `styles`          | 有序、可移除的样式及其附加行为           | [样式总览](./Styles/styles.zh.md)及对应样式页                                                                                            |
| `plugins`              | 通过 `Plugins` 注册表附加的显式行为      | [插件选型与生命周期](./Plugins/plugins.zh.md)                                                                                            |
| 主题令牌               | 供原生组件与主题配方消费的值             | [令牌](./Theme/tokens.zh.md)，涵盖编写方式、运行时路径与主题模式                                                                         |
| 主题样式表             | 选择器、布局、状态与视觉配方             | 先看[主题](./Theme/theme.zh.md)，再看[样式表](./Theme/stylesheets.zh.md)                                                                 |
| `jam.*` API            | 命令式渲染、工具函数与运行时操作         | [工具 API](./utils.zh.md)；颜色函数见[色彩系统](./color.zh.md)                                                                           |

涉及控件、反馈、布局、滚动、图表、装饰层与共享行为时，请使用[选择原生能力](choosing-native-capabilities.zh.md)。它将原生状态归属方与条件示例及生成的契约衔接起来。

涉及状态归属、私有请求与共享数据集时，请参阅[状态与数据组合](JAML/state-and-data.zh.md)。

## 先定归属，再选 API

<a id="choose-the-owner-before-the-api"></a>

1. 遵循[组合顺序](JAML/purpose-and-composition.zh.md#decide-what-the-object-means)，选出真正拥有该意图的元素或模块。复用其原生部件并核查其继承关系，因为每个参数仅属于声明或继承了它的元素。
2. 为结构区域赋予对应的[语义角色](./Theme/stylize.zh.md#common-choices)。仅在需要受支持的备选配方时才使用当前主题的 `variant`。
3. 当公开样式已经承担所需的外观或交互时，直接使用该样式。例如，移动卡片用 `interact.movable`，子元素排序用 `interact.sortable`。详见[插件决策表](./Plugins/plugins.zh.md#choose-an-entry-point)。
4. 主题决策应使用基于令牌的样式。[令牌消费方式](./Theme/tokens.zh.md#consuming-tokens)说明了哪些路径适用于 JavaScript、JAML CSS 和 SCSS。
5. 仅当确需插件自身的生命周期或应用 API 时，才显式添加插件或命令式引擎。在将其与安装了同类行为的样式组合之前，请先阅读其归属页面。

## 阅读路径

<a id="reading-path"></a>

构建新的仪表盘、落地页、表单或应用时，请阅读[构建 JAML UI](./building-ui.zh.md)。学习语法请阅读[快速入门](./tutorial.zh.md)，随后阅读 JAML 格式，并按需查阅具体元素/样式/插件页面。进行主题开发请从[主题](./Theme/theme.zh.md)开始。修正问题时，顺着归属参考页追溯到其实现。

分层验证示例：

-   **静态语法：** JSON/JavaScript 必须能够解析。`jaml-playground`、`jaml-artifact` 或 `jaml-content` 代码块表示完整示例；API 签名与局部字典使用普通代码块。
-   **静态语义：** 使用当前源码注册表核查类型、继承参数、样式路径与参数。动态构建器与开放参数字典可能会超出静态元数据范围；接受或拒绝代码前应先查明诊断信息。
-   **运行时：** 检查渲染后的结构与非零几何尺寸，操作关键交互，随后检查结果状态与诊断输出。可见性、资源加载与生命周期必须依赖运行时证据。

## 信任边界与应用数据

<a id="trust-and-application-data"></a>

JAML 定义、作者编写的 `vars` 初始化器、`props`、处理函数、绑定表达式与外部插件模块均属于受信任的应用代码。外部记录必须通过[运行时模型数据写入](JAML/binder.zh.md#runtime-data-and-authored-definitions)填充，绝不可拼接到可执行定义、表达式或模块路径中。面对支持 HTML 的显示设置器时，字面标题应使用 [Text 节点或 `textContent`](JAM-UI/JAM-UI.zh.md#slot-content-and-literal-text)。`noBinder` 与 `jaml.pre()` 不会对内容做消毒处理，也不会沙箱化可执行代码。选择 Markdown 方言同样不是消毒手段。处理不受信任的 Markdown 时，应使用显式安全策略，且仅在有意启用交互式代码块时提供执行钩子。详见[Markdown 策略与执行归属](Plugins/markdown.zh.md#content-policy-and-playground-ownership)。

对于外部选项名称，请遵循共享的[字面外部标签策略](JAM-UI/JAM-UI.zh.md#literal-external-labels)；保持名称为字符串以便原生筛选与选择正常工作。

## 维护本文档库

<a id="maintaining-this-corpus"></a>

先更新归属契约。相关页面应链接到归属页，并仅保留自身任务所需的示例。修正后应检索重复表述与废弃 API 名称。报告行为时需对照已安装的运行时版本，并区分静态验证与实时运行证据。

如需无浏览器的机械化检查，请使用[静态验证](validation.zh.md)：显式 JAMLL 输入、技能启动器、结构化诊断及覆盖范围限制。
