# 样式角色线框图

[English](stylize-wireframes.md)

以下线框图展示了最常见的 `stylize` 放置位置。在编写主题样式表或令牌之前，可将其作为命名参考。

这些线框图刻意保持朴素。线框图只决定角色名称，视觉呈现由主题决定。

## 常见应用外壳

<a id="common-app-shell"></a>

推荐基线：`app` > `header`/`sidebar`/`main`/`footer`。`nav` 可以出现在 `header` 或 `sidebar` 中。

![常见应用外壳](./assets/stylize-app-shell.svg)

推荐基线：

```text
app
  header
    nav
    toolbar
  sidebar
    nav
  main
  footer
```

常规应用在外壳作用域下包含一个 `app`、一个 `main`，以及零个或一个主 `header`、`sidebar` 和 `footer`。

`main` 是主工作区。`nav` 可以位于 `header`、`sidebar`、`panel`、`main` 中，也可以在标签页切换局部瓷贴（tile）内容时位于局部瓷贴内。

在 `header` 中，搜索、筛选、布局切换、刷新或纯图标工具等实用控件应使用 `toolbar`。仅当控件组属于决策操作行（如“保存/取消”或“发布/放弃”）时，才使用 `actions`。

## 复合侧边栏

<a id="composite-sidebar"></a>

侧边栏可以同时包含一条紧凑导航轨（navigation rail）与一个上下文内容区块：

```text
sidebar
  nav-rail
    destination controls
    footer?
  section
    header?
    nav-tree
    footer?
```

导航树本身是单个导航组件；逻辑树节点并不意味着需要嵌套多个 `section` 容器。导航轨的页脚归属于导航轨本身，而区块的页脚归属于上下文导航。详见[侧边栏组合](./stylize.zh.md#sidebar-navigation-composition)与[构建器契约](../JAML/component.zh.md#sidebar-builder-and-application-integration)。

## 常见表面

<a id="common-surfaces"></a>

表面角色名称保持稳定。停靠、滑入、悬浮、可移动和可缩放属于行为或配方选择。

![常见表面](./assets/stylize-surfaces.svg)

推荐的表面名称：

-   `panel`：面向独立任务或上下文的辅助工作表面。可停靠、滑入、悬浮、移动或缩放。
-   `popup`（通常由 `type: 'popup'` 选中）：锚定式瞬态表面，常由按钮、指针、输入框或菜单项触发。
-   `modal`：阻塞式对话框目标/内容。

遮罩背景、焦点陷阱、缩放手柄、拖动手柄、滑入动画和定位行为均属于样式表、插件或运行时的职责，不会因此产生新的核心角色名称。

## 常见工作负载区块

<a id="common-workload-blocks"></a>

`section` 用于在瓷贴、卡片或面板内部组织内容。其余工作负载角色则用于在该区域或工作流内部组织相关、可编辑、重复出现或可执行操作的内容。

![常见工作负载区块](./assets/stylize-workload.svg)

推荐的工作负载名称：

-   `section`：瓷贴、卡片或面板内部具有内聚性的内容区域。它可以占据整个内容主体，可以具名也可以匿名。
-   `group`：相关且目的相同的一组内容或控件。其子项可使用不同元素类型，可以具名也可以匿名。
-   `form`：单个数据编辑工作流或数据模型。输入框旁可以搭配辅助指标和列表，`actions` 为可选项。
-   `field`：带有标签的单个复合逻辑值，其下属控件共享帮助说明、错误提示、校验规则与值归属。
-   `actions`：作用于当前表单、模态框、面板或卡片的命令操作行。
-   `toolbar`：紧凑的实用工具命令条。
-   `list`：重复内容的容器。
-   `item`：集合同级项或坐标系归属的子项角色。既可用于标识列表中的重复记录，也可用于标识地图或日历坐标系中定位的子项。该子项可以是具体元素，也可以是包裹容器。

`actions` 与 `toolbar` 都可以包含按钮，区别在于意图：`toolbar` 用于改变视图或工具状态；`actions` 用于提交、取消、删除、确认、递交或作出其他决策。

`group`、`field` 和 `actions` 负责局部排布与 `gap`。`section` 负责内聚的内容区域。优先采用扁平组合；仅当内容或数据本身具备层级关系时，才嵌套 `group` 或 `list`。

## 常见主工作区模式

<a id="common-main-patterns"></a>

使用 `main` 表示主工作区。在仪表盘类型的 `main` 中，多个瓷贴（tile）以扁平集合形式作为直接子项排列。

![常见主工作区模式](./assets/stylize-main-patterns.svg)

推荐的 `main` 子项：

-   `toolbar`：视图级控件。
-   `tile`：仪表盘/网格/便当盒（bento）的直接单元。
-   `type: 'card'`：自带内部结构的可移植内容对象。
-   `list` + `item`：重复的行、卡片或选项。

当节点承担仪表盘排布职责时使用 `tile`。如果一张可移植卡片同时也是仪表盘单元，可在同一节点上同时声明 `type: 'card'` 与 `stylize: 'tile'`。在瓷贴、卡片或面板内部，每个内聚的内容区域均使用 `section`。

## 更多组合方式

<a id="additional-compositions"></a>

以下组合覆盖常见的局部职责场景：

-   `header > actions`：页面级的保存/发布/取消操作。
-   `panel > nav`：检查器标签页、区块切换器或侧边面板路由选择器。
-   `panel > section`：面板内容主体或单个面板内容区域。
-   `modal > form > actions`：常见的确认/编辑对话框。
-   `popup > actions`：小型确认弹窗。
-   `main > nav`：主工作区内的局部标签页、面包屑、区块切换器或目录。
-   `card > actions`：单张卡片级命令。
-   `tile > nav`：切换当前瓷贴内容的局部标签页。
-   `tile > toolbar`：操作当前瓷贴内容的局部工具栏。
-   `tile > section > group`：瓷贴内容主体内的一组相关控件与指标。
-   `tile > section > list > item`：瓷贴内容主体内的重复内容列表。
-   `map > item`：地图中具备坐标感知能力的标签与覆盖层。
-   `calendar > item`：日历中按日期定位的标签、指标与标记。

角色名称表达职责与放置位置；样式表、插件、令牌以及原生 `variant` 则表达这些角色的行为与视觉配方。
