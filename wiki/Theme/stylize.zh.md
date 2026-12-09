# 主题样式角色

[English](stylize.md)

JAML 元素通过运行时键 `stylize` 指定呈现配置（presentation profile）。面向作者的配置包括布局拥有的外壳角色以及语义化的内容/交互角色；框架渲染器也会使用专用的 `markdown` 与 `json` 配置。当元素需要退出配置类样式时，使用 `none`。

```json
{
    "type": "container",
    "stylize": "sidebar"
}
```

运行时配置通过 `jam-[stylize]-style` 类名表示，并参与外部样式查找。`stylize: "none"` 会抑制该配置类的添加。

`stylize` 表达的是元素身份、布局职责、语义上下文，或框架拥有的渲染器配置。原生 `variant` 则为同一身份或上下文选择替代主题配方。临时性的视觉处理属于 `styles`，而不是新增 `stylize` 名称。

当元素在应用结构、内容组合或交互中承担稳定职责时，应为其分配语义角色。角色同时也能建立稳定的选择器边界，方便主题围绕该职责进行细化。纯机械性的布局容器可以保留元素常规身份，并使用局部布局样式。

简写形式 `stylize: "list-legend"` 等价于 `stylize: "list"` 加上 `variant: "legend"`。两种写法均合法：当角色与替代配方连写更易读时可使用简写形式；当变体需要独立计算或绑定时应拆分为两个键。在运行时，两种写法都会输出 `class="jam-list-style"` 和 `jam-variant="legend"`。因此，样式角色名称本身不能包含 `-`，第一个连字符即开始变体值。

如需按位置分布查看视觉参考，请参阅 [样式角色线框图](./stylize-wireframes.zh.md)。

## 运行时契约

<a id="runtime-contract"></a>

角色为布局职责或语义职责选择对应的呈现配置。带连字符的角色同时会通过 `jam-variant` 选择变体。已注册的主题选择器可以匹配元素类型、角色以及变体。

连接（connection）期间，是否具备配置类资格取决于父节点：`body`、`container`、`card` 或 `wrapper` 的直接子元素可以获得配置类；`button` 与 `tag` 身份独立具备资格；`item` 也直接支持置于 `map` 与 `calendar` 之下。组合角色区域时请使用常规 JAML 容器。角色并不是递归重命名所有子元素的指令。

语义词表的覆盖范围大于当前基础布局规则的覆盖范围：例如，`section` 是合法的角色与选择器挂钩，但没有专用的基础规则，而 `group` 当前提供的是定位能力而非完整布局。在需要控制排列方式时，请选择文档化的布局样式。赋予 `modal` 或 `tooltip` 只提供呈现身份；浮层行为请使用弹窗 API。

下文的所有权指引构成编写契约，但并不保证仅靠角色本身就能提供全部布局或间距设置。当前基础 `.jam-field-style` 也会共享控件内边距；主题应将有意的区域内边距放在对应的内容所有者上，并在覆盖前检查继承的默认值。

## 心智模型

<a id="mental-model"></a>

需要区分三个独立层次：

```text
fallback identity  -> what the element is when no richer semantic role is provided
container context  -> where children live
child identity     -> what a child means inside that context
```

例如：

```text
section  -> cohesive content region inside a surface
group    -> related content or controls inside that region
form     -> one data-editing context
field    -> one labelled compound value inside the form
list     -> repeated peer collection
item     -> one collection peer or coordinate-owned child
```

继承自容器的 stylize 是上下文，显式写在子元素上的 stylize 是身份。上下文不应覆盖子元素的显式身份。

## 推荐值

<a id="recommended-values"></a>

优先使用精简词表。元素类型通常会提供框架拥有的回退配置；布局角色与语义角色则描述元素在组合中所承担的职责。布局拥有的角色集合以及 `frame` 的可用性定义于 [布局拥有的样式角色配置](#layout-owned-stylize-profiles)。

```text
app, frame, header, footer, sidebar, nav, main
panel, tooltip, modal, tile, section
toolbar, form, group, field, actions
list, item
title
```

框架拥有的回退与渲染器配置包括：

```text
element, container, wrapper, input, button, label, tag, card, popup, divider, none
markdown, json
```

## 大规模 JAML 编写

<a id="large-scale-jaml-authoring"></a>

在应用、表面、表单或列表级别建议或编写 JAML 时，应先为结构节点分配运行时 `stylize` 角色。保留所选布局的结构、几何形态与滚动行为，让当前激活的主题根据这些角色解析兼容的间距、表面、密度、颜色与状态配方。

JAML 树应当在每个角色边界上暴露稳定职责：

| 规模         | 根角色                          | 常见子角色                                                                |
| ------------ | ------------------------------- | ------------------------------------------------------------------------- |
| 应用外壳     | `app`                           | `sidebar`、可选的 `frame`，以及布局定义的 `header`、`main`、`footer` 区域 |
| 共享外壳框架 | `frame`                         | 布局定义的页眉/工作区/页脚分组；参见下文可用性说明                        |
| 仪表盘主区域 | `main`                          | 直接子级 `tile`，可选配视图级 `nav` 或 `toolbar`                          |
| 内容表面     | `tile`、`type: 'card'`、`panel` | `section`、`nav`、`toolbar`                                               |
| 内容区域     | `section`                       | `group`、`list`、`form` 或直接内容                                        |
| 表单         | `form`                          | `group`、`field`、直接输入框、`list`、`actions`                           |
| 重复集合     | `list`                          | 直接子级 `item`                                                           |
| 坐标感知集合 | `type: 'map'`                   | 直接子级 `item`                                                           |
| 日期坐标集合 | `type: 'calendar'`              | 直接子级 `item`                                                           |

常规应用外壳包含一个 `app` 和一个 `main`。主 `header`、`sidebar` 和 `footer` 在应用外壳作用域中最多各出现一次。在仪表盘 `main` 中，各磁贴（tile）以扁平的直接子元素集合存在。当卡片同时承担仪表盘单元职责时，单个节点可以通过 `type: 'card'` 配合 `stylize: 'tile'` 同时表达双重职责。

在 JAML 树中保持父子角色链清晰可见：

```text
app > header > toolbar > button
app > sidebar > nav
app > main > tile > section > group
tile > section > list > item
panel > section > form > group > field
map > item
calendar > item
```

这样主题便能命中可预测的上下文，并在切换激活主题时自动生效。

Load Dispatch 仪表盘磁贴示例展示了这套采用的内容结构：

```javascript
const loadDispatch = {
    type: 'card',
    stylize: 'tile',
    components: [
        {
            type: 'wrapper-vertical',
            stylize: 'section',
            components: [
                {
                    type: 'wrapper',
                    stylize: 'group',
                    components: [
                        { type: 'select', cap: 'Plant' },
                        { type: 'button-fab', icon: '⚡' },
                        { type: 'select', cap: 'Mode' },
                        { type: 'indicator', value: '72.4', unit: 'MW' }
                    ]
                },
                {
                    type: 'wrapper',
                    stylize: 'list',
                    components: [
                        {
                            type: 'indicator',
                            stylize: 'item',
                            cap: 'Shedding plan',
                            value: '8.5',
                            unit: 'MW'
                        }
                    ]
                }
            ]
        }
    ]
};
```

## 回退与元素身份

<a id="fallback-and-element-identity"></a>

这些值用于描述在引入更丰富页面上下文之前，元素本身是什么。

-   `element`：未指定更具体语义角色时的通用回退。
-   `button`：命令按钮身份。
-   `input`：输入/控件身份。
-   `label`：文本/标签身份。
-   `title`：用于 app、header、sidebar、panel、card、tile 或 section 上下文的醒目标题文本。
-   `tag`：紧凑徽章、芯片、状态或标签身份。`badge`、`label-tag` 以及 tags 的子项均使用此样式身份。
-   `card`：卡片组件身份。
-   `none`：显式退出项，用于禁止元素获得 `jam-*-style` 配置类。

请将这些作为基础覆盖范围。即使页面作者未设置自定义 `stylize` 值，主题也应呈现出合理外观。

框架拥有的回退配置（如 `element`、`container`、`wrapper`、`input`、`button`、`tag`、`card`、`popup` 和 `divider`）通常由元素 `type` 自动选中。当同一元素承担结构职责时，请将 `stylize` 设为对应的语义角色。例如，`{ type: 'card', stylize: 'tile' }` 表示占据单个仪表盘磁贴位置的卡片组件。

### 内置回退配置

<a id="built-in-fallback-profiles"></a>

当页面未提供配置时，以下元素会选用内置回退配置：

| 元素                                                      | 回退 `stylize` |
| --------------------------------------------------------- | -------------- |
| `datepicker`、`input`、`progress`、`select`、`timepicker` | `input`        |
| `locator`                                                 | `none`         |

作者显式传入的 `stylize` 始终作为页面/主题契约生效。

## 渲染器配置

<a id="renderer-profiles"></a>

以下配置由框架渲染器分配给其结构化输出根节点：

-   `markdown`：由 `jamd` 或 `jaml.md()` 生成的 Markdown 文档输出，应用 `.jam-markdown-style`。
-   `json`：由 `jaml.json()` 生成的递归 JSON 可视化输出，应用 `.jam-json-style`。

请调用对应的渲染器辅助函数，而不是将这些配置直接套用到任意内容上。相应样式依赖于辅助函数所构建的文档或 JSON 组件结构。

## 应用结构

<a id="app-structure"></a>

### 布局拥有的样式角色配置

<a id="layout-owned-stylize-profiles"></a>

**布局拥有的外壳配置：`app`、`frame`、`header`、`sidebar`、`main`、`footer`。** 它们沿用现有的 `stylize` 键与 `jam-[stylize]-style` 类名约定。所有权是一种组合契约，而不是新增的 JAML 键或属性。它作用于所选布局管理的外壳区域；仅有角色名本身并不会创建布局构建器，也不会把任意节点移交给布局构建器管理。

| 所有者           | 职责                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| 布局或外壳构建器 | 外壳层级与排布、尺寸约束、响应式几何形态、溢出与滚动所有权，以及生成的区域边界                         |
| 主题             | 在这些边界上提供基于令牌的表面、前景、边框、圆角、层级阴影与状态配方，以及保持布局结构约束的间距与密度 |
| 应用/内容作者    | 通过布局支持的扩展点编写区域内容、导航、局部内容组合与交互逻辑                                         |

使用 `stylize: 'frame'`（对应类名 `.jam-frame-style`）作为可选的共享外壳边界，将页眉、主工作区和可选页脚编组以获得统一的视觉处理。布局可以将侧边栏置于其旁侧。`frame` 描述的是这一结构分组；`main` 依然是其中的主语义工作区。若布局不存在此类共享边界，可以省略 `frame`。

**可用性：** 更新后的开发版运行时已将 `frame` 实现为带有 `stylize: 'frame'` 和 `.jam-frame-style` 的原生容器。传入 `frame: { ... }` 时，`jaml.application(...)` 会围绕恰好一个 `main` 或 `content` 宿主编组可选的页眉/页脚区域；可选的侧边栏仍位于 frame 旁侧。`content` 宿主保留其编写时声明的角色。构建器会以 `frame: true` 启用 `layout.application`；该布局拥有 frame 的尺寸与滚动控制权，主题则提供视觉配方及兼容内边距。此集成尚未发布，目前包版本仍为 `1.6.0`；仅凭该版本号不足以证明已安装运行时具备支持，使用前请先核实目标运行时。更广泛的主题插件生命周期与应用集成验证仍作为独立项推进。

智能体与作者在修改外壳区域前，应先检查所选布局实际管理了哪些区域。让这些节点的身份、排布和滚动保持在布局掌控之下；通过主题配方及布局支持的选项来定制外观。主题改动必须保留路由/内容宿主及其生命周期。`nav`、`tile`、`section`、`group`、`form` 等内容角色在外壳内部保留各自职责；继承外壳上下文不会重新标记后代节点。

所选布局中未包含的同级区域，可以与单个应用布局一同放入普通原生容器中并列存在；请参阅 [复合应用宿主](../JAML/component.zh.md#composite-application-hosts)。外层宿主负责外部排布，既不会成为第二个 `app`，也不会转移受管区域的所有权。编写选择器时请对照真实宿主层级进行限定：嵌套应用并不自动等同于直接挂载在 `body` 下的外壳。

### 外壳角色含义

<a id="shell-role-meanings"></a>

-   `app`：顶层应用表面。常规应用只有一个 `app` 根节点。
-   `frame`：可选的共享外壳分组与主题表面边界；参见上文布局所有权与可用性契约。
-   `header`：主应用级顶部结构，在常规外壳中出现零次或一次。
-   `footer`：主应用级底部结构，在常规外壳中出现零次或一次。
-   `sidebar`：主常驻侧边区域，在常规外壳中出现零次或一次。
-   `nav`：导航列表、标签页、菜单、面包屑、路由选择器或目录类结构。它可以位于 `header`、`sidebar`、`panel`、`main` 或局部 `tile` 内。
-   `main`：主语义文档/工作区。常规应用只有一个 `main`。在留白（guttered）外壳模式下，未包裹 `frame` 的 `main` 默认保持透明画布（适合平铺瓦片网格）；若希望 `main` 在留白侧边栏旁呈现为带边框和圆角的独立卡片表面，请使用 `stylize: 'main-surface'`（或包裹在 `frame` 中）。

### 侧边栏导航组合

<a id="sidebar-navigation-composition"></a>

`sidebar` 代表整个常驻侧边区域。简单侧边栏可以直接包含 `header`、`nav` 和 `footer`。当紧凑型导航栏（navigation rail）需要搭配上下文导航一起使用时，可按如下方式组合：

```text
sidebar
  nav-rail
    destination controls
    footer?                 supporting account or usage controls
  section
    header?
    nav-tree
    footer?
```

此处的 `section` 是侧边栏内的内聚分区，并不必然构成独立的辅助工作表面。主题可以针对 `sidebar > section` 施加视觉处理。只有当内容确实表示辅助工作表面时才应使用 `panel`；不需要仅仅为了获取主题选择器而使用 `panel`。

`nav` 描述的是导航用途，而非强制要求使用按钮组或包装器。它可以直接应用在导航树上，也可以应用在包含导航标题与辅助控件的容器上。子元素支持情况遵循所选组件的契约。树的逻辑分组与层级深度不需要对应嵌套多层 JAML 容器：单一树组件即可通过缩进与节点呈现表达层级关系。

`nav-rail` 和 `nav-tree` 保留 `nav` 角色，并分别选择 `rail` 与 `tree` 变体。它们是呈现挂钩，而非新的基础角色或行为；它们不会自动创建树结构、导航路由或选中态。各主题的具体视觉配方可能不同，仅凭这些名称本身不能保证每个主题都提供专用配方。无需专门呈现时，请使用普通 `nav`。布局拥有尺寸与滚动控制权；主题拥有表面、边框、层级阴影与兼容间距。

简单形式与复合形式请使用 [侧边栏构建器](../JAML/component.zh.md#sidebar-builder-and-application-integration)。此处的 header/footer 角色仅作用于各自所属容器内部；单一主 header/footer 规则适用于应用外壳作用域。

## 表面样式角色值

<a id="surface-stylize-values"></a>

这些值用于描述内容表面与辅助表面：

-   `panel`：用于独立任务或上下文的辅助工作表面。它可以停靠、滑入、浮动、移动或调整大小。
-   `popup`（通常由 `type: 'popup'` 自动选中）：按交互位置定位的浮动表面，例如上下文菜单、提示、小型确认框或瞬态进度表面。
-   `tooltip`：紧凑的信息说明或补全提示表面，与更丰富的 popup 元素表面区分开来。
-   `modal`：居中阻塞式浮层表面的语义身份。阻塞与定位由宿主/辅助函数及布局负责；仅凭角色本身不会创建或居中浮层。参见 [确认与编辑对话框选择](../choosing-native-capabilities.zh.md#confirmations-and-editing-dialogs)。
-   `card`（通常由 `type: 'card'` 自动选中）：自带内部结构的可移植内容对象。
-   `tile`：仪表盘或 Bento 网格单元。磁贴在仪表盘 `main` 中构成扁平的直接子元素集合。

当可移植卡片同时占据仪表盘网格位置时，请使用 `type: 'card'` 配合 `stylize: 'tile'`。放在磁贴内部的卡片则表示独立的下级内容对象。

## 内容组合值

<a id="content-composition-values"></a>

这些值用于描述内容在表面内部的组织方式：

-   `section`：位于 `tile`、`card`、`panel` 或 `sidebar` 内部的内聚内容区域。它可以代表表面的完整主体，也可以是多个分区之一，可具名也可匿名。
-   `group`：相关且同目的的内容或控件集合。其子元素可以使用不同元素类型，分组可具名也可匿名。

`section` 建立内容边界，便于主题做一致处理。`group` 负责该内容内部的局部排列、对齐、换行与 `gap`。优先采用扁平组合；嵌套的 section、group 或 list 应对应实际的内容或数据层级。

## 工作负载样式角色值

<a id="workload-stylize-values"></a>

这些值用于描述常见的内容与交互职责：

-   `toolbar`：紧凑命令条，尤其适用于 `header`、`panel`、`main` 或局部 `tile` 中的工具按钮。
-   `form`：单一数据编辑工作流或数据模型。它可以包含直接输入框、分组、复合字段、辅助指标或列表以及可选操作栏。
-   `field`：单个带标签的复合逻辑值，其内部控件共享标签、帮助文案、错误提示、校验及值所有权。
-   `actions`：命令按钮行/区，通常包含重置、清除、取消、提交、确认或删除等按钮。
-   `list`：重复同级项集合，通常通过 `buildFor` 生成；静态子元素同样合法。
-   `item`：集合同级项或由坐标定位的子元素角色。在 `list` 下标识单条重复记录；在 `map` 或 `calendar` 下标识按父级坐标系定位的子元素。该子元素可以是具体元素，也可以是包含多个元素的包装器。

`group`、`field` 和 `actions` 拥有排列与 `gap` 控制权。常规 Jam-UI 输入组件本身已自带标题（cap）、图标、辅助/错误提示和控制按钮。仅当多个控件共同表示同一个逻辑输入值时，才使用 `field`。

```json
{
    "type": "wrapper",
    "stylize": "field",
    "components": [
        { "type": "label", "cap": "Active window" },
        { "type": "timepicker", "cap": "Start" },
        { "type": "timepicker", "cap": "End" }
    ]
}
```

`actions` 是作用于当前表单或任务的命令组：

```json
{
    "type": "wrapper",
    "stylize": "actions",
    "components": [
        { "type": "button", "cap": "Reset", "usage": "reset" },
        { "type": "button", "cap": "Cancel", "usage": "cancel" },
        { "type": "button", "cap": "Confirm" }
    ]
}
```

在支持堆叠操作栏的运行时上，默认的 `actions` 布局会将直接子级 `button-cta` 排在末尾，包括按钮组换行时也是如此。在操作容器上设置 `variant: 'stacked'` 可切换为单列布局，并将 CTA 置于最前。多个 CTA 保持各自的编写顺序。该变体仅改变视觉排布；键盘焦点顺序与无障碍阅读顺序保持不变，因此请谨慎编写 DOM 顺序。

### 紧凑操作栏

<a id="compact-actions"></a>

在支持紧凑变体的运行时上，`stylize: 'actions', variant: 'compact'` 会创建一个按内容自适应宽度、末尾对齐的命令按钮行。其按钮采用等宽列布局，不限制按钮数量。这一共享角色适用于表单、卡片、面板与对话框；它本身不提供决策回调或焦点管理。

```javascript
{
    type: 'container',
    stylize: 'actions',
    variant: 'compact',
    components: [
        { type: 'button', cap: 'Cancel' },
        { type: 'button-cta', cap: 'Save' }
    ]
}
```

需要全宽单列且视觉上 CTA 置顶的按钮组时，请使用 `variant: 'stacked'`。堆叠布局优先级更高：`variant: 'compact stacked'` 依然保持全宽，紧凑尺寸仅适用于非堆叠分组。此处的变体组合仅针对受支持的 actions 令牌生效；任意变体之间不会自动组合。DOM、键盘与阅读顺序均保持编写时的顺序。当传入 `options.actions` 时，[`jaml.yesNoDialog`](../utils.zh.md#jamlyesnodialogprompt-onyes-onno-styles-options) 会选用 `compact`，并可通过该区域覆盖项接受 `stacked`。

请为列表中的每个重复同级项以及每个按父级坐标系定位的直接子元素分配 `item`。列表子项代表重复记录；地图和日历子项代表坐标归属的标签、叠加物或标记。父级上下文会特化同一 `item` 身份。具体元素可直接承担该角色；若单个同级项包含多个元素，请使用包装器。

```json
{
    "type": "container",
    "stylize": "list",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "cap": "Server A",
            "value": "Online"
        },
        {
            "type": "wrapper",
            "stylize": "item",
            "components": [
                { "type": "label", "cap": "Server B" },
                { "type": "button", "cap": "Open" }
            ]
        }
    ]
}
```

对于按坐标定位的子元素，保持同一角色并在子元素上提供父级对应的坐标属性：

```json
{
    "type": "map",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "coord": "南京",
            "cap": "Nanjing"
        }
    ]
}
```

```json
{
    "type": "calendar",
    "showDate": "2024-03-01",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "coord": "2024-03-15",
            "cap": "Maintenance"
        }
    ]
}
```

## 样式角色覆盖范围

<a id="stylize-coverage"></a>

角色名称描述稳定的页面结构、内容组合或交互职责。原生 `variant`、主题样式表和样式插件则为这些角色表达不同的视觉配方。

主题作者应同时支持：

-   用于页面结构与上下文配方的布局拥有及语义 `stylize` 值
-   当页面未设置自定义 `stylize` 时常见元素的元素类型回退

例如，主题既可以定义通用按钮配方，也可以定义侧边栏专用按钮配方：

```text
button
sidebar > button
```

当元素承担文档化的布局职责或语义上下文时，请使用 `stylize`。否则，交给元素类型回退提供基础外观即可。

## 父子上下文

<a id="parent-child-context"></a>

当子元素因所处位置不同而改变表现时，请使用父子上下文：

```text
sidebar > button
toolbar > button
panel > section
section > group
form > field
modal > actions
main > tile
map > item
calendar > item
```

当设计或导入器需要用于校验、导入/导出或工具链的寻址路径时，可以用设计时配方路径来描述上述关系：

```text
app.sidebar.nav.button.hover.icon.color
panel.section.form.field.focus.borderColor
modal.actions.button.default.backgroundColor
```

这些路径在进入运行时前会编译为完整的样式表 CSS，其选择器与值会解析为 `sys`、精简 `cmpt`、由编写期 `ref` 推导的字面量，或字面配方机制。它们不是运行时令牌，编写期 `ref` 也不会保留为运行时自定义属性层。

特征（trait）映射到已知的基于类的元素行为，并在节点上声明为 `-[trait]`，例如 `button-withacbg.backgroundColor`。更大范围的视觉处理决策应放在按角色上下文选中的样式表中。

## 常见选择

<a id="common-choices"></a>

在相近值之间做选择时可参考下表：

| 需求                                         | 使用                                       |
| -------------------------------------------- | ------------------------------------------ |
| 整个应用外壳                                 | `app`                                      |
| 布局拥有的共享页眉/工作区/页脚边界           | `frame`（请核实上文运行时/布局支持情况）   |
| 主文档/工作区                                | `main`                                     |
| 导航区域                                     | `nav`                                      |
| 面向独立任务或上下文的辅助工作表面           | `panel`                                    |
| 锚定式瞬态浮层表面                           | `type: "popup"`                            |
| 紧凑提示/补全表面                            | `tooltip`                                  |
| 居中阻塞式浮层                               | `modal`                                    |
| 位于磁贴、卡片、面板或侧边栏内的内聚内容区域 | `section`                                  |
| 相关、同目的的内容或控件                     | `group`                                    |
| 单一数据编辑工作流或模型                     | `form`                                     |
| 单个带标签的复合逻辑值                       | `field`                                    |
| 表单/对话框按钮行                            | `actions`                                  |
| 重复同级项集合                               | `list`                                     |
| 集合同级项或按坐标定位的子元素               | `item`                                     |
| 仪表盘/Bento 网格单元                        | `tile`                                     |
| 应用、分区、面板、卡片或磁贴标题             | `title`                                    |
| 紧凑徽章/芯片/状态                           | 对应的 badge、tag 或 tags 元素类型         |
| 可移植内容对象                               | `type: "card"`                             |
| 渲染后的 Markdown 文档根节点                 | `markdown`（由 `jamd` / `jaml.md()` 分配） |
| 渲染后的 JSON 树根节点                       | `json`（由 `jaml.json()` 分配）            |

`main` 拥有应用的主工作区。`section` 拥有磁贴、卡片、面板或侧边栏内的内聚内容区域。

## 运行时 Stylize、Variant 与样式插件

<a id="runtime-stylize-variant-and-style-plugins"></a>

运行时 `stylize` 与 `Styles.group.*` 描述了组合中的互补层面。

-   运行时 `stylize: "sidebar"` 命名元素的呈现角色。
-   运行时 `stylize: "group"` 标识相关、同目的的内容或控件。其内置的 `variant: "inset"`（`jam-variant="inset"`）会将垂直堆叠的控件框定在带有圆角边框、零间距的柔和下沉表面上，并与 `Styles.group.divider` 自然搭配以分隔各行。
-   运行时 `stylize: "markdown"` 和 `stylize: "json"` 标识框架渲染的内容根节点。
-   运行时 `stylize: "item"` 标识其上下文由 list、map 或 calendar 父级提供的同级子元素。
-   原生 `variant: "legend"` 保留 `list` 角色，并通过 `jam-variant="legend"` 选择替代配方；`stylize: "list-legend"` 是其简写等价形式。
-   `Styles.group.bento`、`gridline`、`stripy` 和 `divider` 用于选择子项排列与呈现方式。

`group` 角色可以与 `Styles.group.*` 插件组合使用：角色暴露职责，插件决定排布方式。主题作者则使用变体选择器为同一角色定义替代样式。描述性变体仍然属于对角色的细化。分组插件既可由页面作者直接选用，也可通过框架或主题的 `styles` 映射挂载到角色/变体选择器上。
